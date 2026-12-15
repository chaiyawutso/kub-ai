import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {EventEmitter} from 'node:events';
import {setImmediate as settle} from 'node:timers/promises';

function node() {
  return {
    hidden: false, isConnected: true, textContent: '', children: [], dataset: {},
    classList: {toggle() {}}, nodes: {},
    querySelector(name) {return this.nodes[name] ??= node()},
    removeAttribute(name) {delete this[name]}, setAttribute(name,val) {this[name]=val},
    replaceChildren() {this.children = []},
    append(child) {this.children.push(child)}
  };
}

const events = new EventTarget(), button = node(), panel = node();
const document = {querySelector: () => button, createElement: node};
const source = ['rules','kub-wallet'].map(file=>readFileSync(new URL('../worker/'+file+'.js',import.meta.url),'utf8')).join('\n');
const solAddress='11111111111111111111111111111111';
let solCalls=0;
let publicFallback=false, heliusFault=false, directCalls=0;
const wallet = runInNewContext(source + '\nkubWallet', {document, window: events, Event,local:false,
  async call(cmd,{address}) {
    assert.equal(cmd,'solana');
    assert.equal(address,solAddress);
    solCalls++;
    if(publicFallback) throw Object.assign(new Error('RPC unavailable'),{code:'SOLANA_PUBLIC_RPC_UNAVAILABLE'});
    if(heliusFault) throw new Error('Helius unavailable');
    return {network:'devnet',provider:'Helius',lamports:1000000037};
  },
  AbortSignal, async fetch(url, options) {
    assert.equal(url,'https://api.devnet.solana.com/');
    assert.equal(options.credentials,'omit');
    assert.equal(JSON.parse(options.body).params[0],solAddress);
    directCalls++;
    return Response.json({result:{value:23}});
  }
});
const ui = name => panel.querySelector('.wallet-' + name);
wallet.setPanel(panel);
assert.equal(ui('guide').hidden, false);
const requests = [];
const account = '0x' + '1'.repeat(40), next = '0x' + '2'.repeat(40);
const provider = Object.assign(new EventEmitter(), {
  added: false, chain: '0x60', reject: true, balance: '0x4563918244F40000',
  async request({method, params}) {
    requests.push({method, params});
    switch (method) {
      case 'eth_requestAccounts':
        if (this.reject) throw {code: 4001};
        return [account];
      case 'eth_chainId': return this.chain;
      case 'wallet_switchEthereumChain':
        if (this.rejectSwitch) throw {code: 4001};
        if (!this.added) throw {data:{originalError:{code:4902}}};
        this.chain = params[0].chainId;
        this.emit('chainChanged', this.chain);
        return null;
      case 'wallet_addEthereumChain': this.added = true; return null;
      case 'eth_getBalance': return this.balance;
      default: throw new Error(method);
    }
  }
});
events.ethereum = {isMetaMask: true,request(){throw Error('Wrong wallet')}};
events.addEventListener('eip6963:requestProvider', () => events.dispatchEvent(
  new CustomEvent('eip6963:announceProvider', {detail:{info:{name:'Wallet',rdns:'com.kubwallet'},provider}})
));
wallet.setPanel(panel);
assert.deepEqual(ui('choices').children.map(n => n.textContent), ['Connect KUB Wallet','Connect MetaMask']);
assert.deepEqual(requests, []);
const index = Number(ui('choices').children[0].dataset.i);
await wallet.connect(index);
assert.match(ui('status').textContent, /declined/);
assert.equal(ui('account').hidden, true);
provider.reject = false;
await wallet.connect(index);
assert.equal(ui('address').textContent, account);
assert.equal(ui('network').textContent, 'KUB Mainnet');
assert.equal(ui('balance').hidden, true);
assert.equal(ui('explorer').href, undefined);
assert.ok(!requests.some(r => r.method === 'eth_getBalance'));
provider.rejectSwitch = true;
await wallet.switchToKub();
assert.match(ui('status').textContent, /declined/);
assert.equal(provider.added, false);
provider.rejectSwitch = false;
await wallet.switchToKub();
const add = requests.find(r=>r.method==='wallet_addEthereumChain').params[0];
assert.equal(add.chainId,'0x6545');
assert.equal(add.chainName,'KUB Testnet');
assert.equal(add.nativeCurrency.symbol,'tKUB');
assert.equal(add.nativeCurrency.decimals,18);
assert.equal(add.rpcUrls[0],'https://rpc-testnet.bitkubchain.io');
assert.equal(add.blockExplorerUrls[0],'https://testnet.kubscan.com');
assert.equal(ui('network').textContent, 'KUB Testnet');
assert.equal(ui('explorer').href, 'https://testnet.kubscan.com/address/' + account);
assert.equal(ui('amount').textContent,'5 tKUB');
assert.equal(button.querySelector('.wallet-label').textContent, 'KUB Testnet connected');
let release;
provider.balance = new Promise(resolve => {release = resolve});
const stale = wallet.refresh();
await settle();
provider.balance = '0x1';
provider.emit('accountsChanged', [next]);
await settle();
release('0x0');
await stale;
assert.equal(ui('address').textContent, next);
assert.equal(ui('amount').textContent,'0.000000000000000001 tKUB');
assert.equal(requests.findLast(r=>r.method==='eth_getBalance').params[0],next);
provider.balance = null;
await wallet.refresh();
assert.equal(ui('amount').textContent,'Balance unavailable');
provider.chain = '0x1';
provider.emit('chainChanged',provider.chain);
await settle();
assert.equal(ui('amount').textContent,'');
assert.equal(ui('balance').hidden, true);
assert.equal(ui('explorer').href, undefined);
provider.emit('accountsChanged', []);
assert.equal(ui('account').hidden, true);
assert.equal(provider.listenerCount('accountsChanged'), 0);
provider.chain = '0x06545';
provider.balance = '0x0';
await wallet.connect(index);
assert.equal(ui('amount').textContent,'0 tKUB');
wallet.disconnect();
assert.equal(ui('address').textContent,'');
assert.equal(button.querySelector('.wallet-label').textContent,'Connect wallet');
assert.equal(provider.listenerCount('chainChanged'),0);
for (const {method,params} of requests) {
  assert.ok(['eth_requestAccounts','eth_chainId','eth_getBalance','wallet_switchEthereumChain','wallet_addEthereumChain'].includes(method));
  if (method.startsWith('wallet_')) assert.equal(params[0].chainId,'0x6545');
}
const solProvider = Object.assign(new EventEmitter(), {isPhantom:true, async connect(){return {publicKey:solAddress}}});
events.phantom = {solana:solProvider};
wallet.selectNetwork(true);
assert.equal(ui('choices').children[0].textContent,'Connect Phantom');
assert.equal(solCalls,0);
await wallet.connect(0);
assert.equal(ui('network').textContent,'Solana Devnet');
assert.equal(ui('amount').textContent,'1.000000037 SOL');
assert.equal(ui('source').textContent,'Balance via Helius');
assert.ok(ui('explorer').href.endsWith(solAddress+'?cluster=devnet'));
assert.equal(solCalls,1);
publicFallback=true;
await wallet.refresh();
assert.equal(ui('amount').textContent,'0.000000023 SOL');
assert.equal(ui('source').textContent,'Balance via Solana public RPC');
assert.equal(directCalls,1);
publicFallback=false;
heliusFault=true;
await wallet.refresh();
assert.equal(ui('amount').textContent,'Balance unavailable');
assert.equal(directCalls,1);
solProvider.emit('accountChanged',null);
assert.equal(ui('account').hidden,true);
assert.equal(solProvider.listenerCount('accountChanged'),0);
wallet.selectNetwork(false);
assert.equal(ui('choices').children[0].textContent,'Connect KUB Wallet');
console.log('PASS: KUB and Solana wallet discovery, explicit approval, network selection, balance precision, stale responses and disconnect.');
