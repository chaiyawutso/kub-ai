// Loaded only when the player opens the wallet. Keep pairing keys in this tab.
import {SignClient} from '@walletconnect/sign-client';
import {qrcode} from 'qrcode-generator';

const chains = {kub:'eip155:25925', solana:'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1'};
const reason = {code: 6000, message: 'User disconnected.'};
let clientPromise;

function tabStorage() {
  const data = new Map();
  return {
    async getKeys() { return [...data.keys()] },
    async getEntries() { return [...data.entries()] },
    async getItem(key) { return structuredClone(data.get(key)) },
    async setItem(key, value) { data.set(key, structuredClone(value)) },
    async removeItem(key) { data.delete(key) }
  };
}

function getClient(projectId) {
  if (!clientPromise) {
    const url = location.origin;
    clientPromise = SignClient.init({
      projectId, storage: tabStorage(), telemetryEnabled: false, logger: 'silent',
      metadata: {
        name: 'Agent Quests',
        description: 'Check your balance on KUB Testnet or Solana Devnet.',
        url, icons: [url + '/agent-quests.svg']
      }
    }).catch(error => { clientPromise = null; throw error });
  }
  return clientPromise;
}

// The QR contains a private, short-lived pairing URI. Never send it to an image service.
export function drawQR(canvas, uri) {
  const qr = qrcode(0, 'M');
  qr.addData(uri, 'Byte');
  qr.make();
  const n = qr.getModuleCount(), cell = 8;
  const size = (n + 8) * cell;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#091024';
  for (let y=0; y<n; y++) for (let x=0; x<n; x++) {
    if (qr.isDark(y,x)) ctx.fillRect((x + 4)*cell, (y + 4)*cell, cell, cell);
  }
}

function addressOf(namespaces, chain) {
  const accounts = namespaces?.[chain]?.accounts ?? namespaces?.[chain.split(':')[0]]?.accounts ?? [];
  return accounts.find(a => typeof a === 'string' && a.startsWith(chain + ':'))?.slice(chain.length+1);
}

async function balance(rpc, address) {
  const res = await fetch(rpc, {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
    headers: {'Content-Type':'application/json'}, signal: AbortSignal.timeout(12000),
    body: JSON.stringify([
      {jsonrpc:'2.0', id:1, method:'eth_chainId', params:[]},
      {jsonrpc:'2.0', id:2, method:'eth_getBalance', params:[address,'latest']}
    ])
  });
  if (!res.ok) throw Error('RPC unavailable');
  const data = await res.json();
  if (Number(data.find(r=>r.id===1)?.result) !== 25925) throw Error('Unexpected network');
  return data.find(r=>r.id===2)?.result;
}

function linkedWallet(client, session, address, rpc, chain, validate) {
  const {topic} = session;
  const callbacks = new Map();
  let closed = false;
  function close(remote = false) {
    if (closed) return;
    closed = true;
    for (const [name, fn] of Object.entries(handlers)) client.off(name, fn);
    if (remote) callbacks.get('disconnect')?.();
    else client.disconnect({topic, reason}).catch(()=>{});
    callbacks.clear();
  }
  function update(next) {
    if (!validate(next)) {
      callbacks.get('disconnect')?.();
      close();
      return;
    }
    address = next;
    callbacks.get('accountsChanged')?.([address]);
  }
  const handlers = {
    session_delete: e => { if (e.topic === topic) close(true) },
    session_expire: e => { if (e.topic === topic) close(true) },
    session_update: e => { if (e.topic === topic) update(addressOf(e.params.namespaces,chain)) },
    session_event(e) {
      if (e.topic !== topic) return;
      const {event, chainId} = e.params;
      if (event.name === 'chainChanged' && event.data !== chain &&
          (chain === chains.kub ? Number(event.data) !== 25925 : event.data !== chain.split(':')[1])) update(null);
      if (event.name === 'accountsChanged' && chainId === chain) update(event.data?.[0]);
    }
  };
  for (const [name,fn] of Object.entries(handlers)) client.on(name,fn);
  // The session grants account visibility only. No signing or transaction methods.
  return {
    name: 'WalletConnect', address, release: () => close(),
    provider: {
      on: (event,fn) => callbacks.set(event,fn),
      removeListener: event => callbacks.delete(event),
      async request({method}) {
        if (closed || chain !== chains.kub) throw Error('Unsupported request');
        if (method === 'eth_chainId') return '0x6545';
        if (method === 'eth_getBalance') return balance(rpc, address);
        throw Error('Unsupported request');
      }
    }
  };
}

export async function pair({projectId, rpc, signal, display, network='kub', validateSol}) {
  if (!/^[0-9a-f]{32}$/i.test(projectId)) throw Error('Missing project ID');
  const chain = chains[network];
  const validate = network === 'solana' ? validateSol : a => /^0x[a-f0-9]{40}$/i.test(a);
  const client = await getClient(projectId);
  signal.throwIfAborted();
  const {uri, approval} = await client.connect({
    optionalNamespaces: {[chain.split(':')[0]]: {chains:[chain], methods:[], events:['accountsChanged','chainChanged']}}
  });
  const approved = approval();
  const topic = uri?.match(/^wc:([a-f0-9]{64})@2\?/i)?.[1];
  const cancel = () => {
    if (topic) client.core.pairing.disconnect({topic}).catch(()=>{});
  };
  signal.addEventListener('abort', cancel, {once:true});
  try {
    if (!topic || signal.aborted) {
      cancel();
      approved.then(session => client.disconnect({topic:session.topic,reason})).catch(()=>{});
      throw Error('Pairing cancelled');
    }
    try {
      const params = new URLSearchParams(uri.split('?')[1]);
      const deadline = Number(params.get('expiryTimestamp')) * 1000 || Date.now() + 300000;
      display(uri, deadline);
    } catch (error) {
      cancel();
      approved.catch(()=>{});
      throw error;
    }
    const session = await approved;
    const address = addressOf(session.namespaces,chain);
    if (signal.aborted || !validate(address) || !(session.expiry * 1000 > Date.now())) {
      client.disconnect({topic:session.topic, reason}).catch(()=>{});
      throw Error('Wrong network or expired session');
    }
    return linkedWallet(client,session,address,rpc,chain,validate);
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}
