import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import jsQR from 'jsqr';
import app from '../dist/server/index.js';

const live = process.argv.includes('--relay');
const config = process.argv.indexOf('--config');
const project = config >= 0 ? JSON.parse(readFileSync(process.argv[config+1])).vars.WALLETCONNECT_PROJECT_ID :
    (process.env.WALLETCONNECT_PROJECT_ID || (live ? '' : 'a'.repeat(32)));
const origin = 'https://siam-shift-testnet.beneficialcustard64.chatgpt.site';
const load = url => app.fetch(new Request(origin + url), {WALLETCONNECT_PROJECT_ID:project});
const response = await load('/walletconnect.js');
assert.match(response.headers.get('content-type'), /javascript/);
const page = await load('/');
assert.match(page.headers.get('content-security-policy'),/wss:\/\/relay.walletconnect.org/);
assert.match(await page.text(), /class="wallet-code"/);
const moduleBody = await response.text();
const wc = await import('data:text/javascript;base64,' + Buffer.from(moduleBody).toString('base64'));
assert.ok(project && wc.projectId === project, 'A WalletConnect project ID is required');
function checkCode(uri) {
  const canvas = {
    getContext() {
      this.pixels = new Uint8ClampedArray(this.width*this.height*4);
      const canvas = this;
      return {fillRect(x,y,w,h) {
        for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++) {
          const off=4*(j*canvas.width+i);
          canvas.pixels.fill(this.fillStyle==='#fff'?255:9,off,off+3);
          canvas.pixels[off+3]=255;
        }
      }};
    }
  };
  wc.drawQR(canvas,uri);
  for (const size of [218, 256]) {
    const resized = new Uint8ClampedArray(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
      const idx=4*(Math.floor(y*canvas.height/size)*canvas.width+Math.floor(x*canvas.width/size));
      resized.set(canvas.pixels.subarray(idx,idx+4),4*(y*size+x));
    }
    assert.ok(jsQR(resized,size,size)?.data === uri, 'QR must decode to the exact local URI');
  }
}
if (!live) {
  checkCode('wc:'+'d'.repeat(64)+'@2?expiryTimestamp=1822000000&relay-protocol=irn&symKey='+'3'.repeat(64));
  console.log('PASS: served module and CSP, QR decoded at 218 and 256 pixels.');
} else {
  // Pair two disposable clients using an inert test address. Do not print any pairing material.
  globalThis.location = new URL(origin);
  const timeout = setTimeout(()=>{console.error('WalletConnect relay timed out');process.exit(1)},45000);
  const {SignClient} = await import('@walletconnect/sign-client');
  const mem = new Map();
  const storage = {
    async getItem(k){return mem.get(k)},async setItem(k,v){mem.set(k,v)},
    async removeItem(k){mem.delete(k)},async getKeys(){return [...mem.keys()]},async getEntries(){return [...mem]}
  };
  const fail = err => {
    console.error('WalletConnect integration failed',String(err?.message||'').replace(/wc:[^ ]+|[0-9a-f]{32,}|wss?:[^ ]+/gi,'[redacted]').slice(0,190));
    process.exit(1);
  };
  process.on('unhandledRejection', fail);
  process.on('uncaughtException', fail);
  try {
    const peer = await SignClient.init({projectId:project,storage,customStoragePrefix:'qa-peer',telemetryEnabled:false,logger:'silent',
      metadata:{name:'Agent Quests QA',url:origin,icons:[],description:'Temporary read-only test peer'}});
    const sol=process.argv.includes('--solana');
    const address=sol?'1'.repeat(32):'0x'+'0'.repeat(40);
    const chain=sol?'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1':'eip155:25925';
    const family=sol?'solana':'eip155';
    peer.on('session_proposal',async ({id,params})=>{
      const ns=params.optionalNamespaces[family];
      assert.deepEqual(ns.chains,[chain]);
      assert.deepEqual(ns.methods,[]);
      const {acknowledged}=await peer.approve({id,namespaces:{[family]:{...ns,accounts:[chain+':'+address]}}});
      await acknowledged();
    });
    const remote=await wc.pair({projectId:wc.projectId,signal:new AbortController().signal,
      rpc:'https://rpc-testnet.bitkubchain.io',network:sol?'solana':'kub',validateSol:a=>a===address,
      display(uri,expiry){
        assert.ok(uri.startsWith('wc:') && expiry>Date.now());
        checkCode(uri);
        console.log('PASS: generated a fresh pairing URI and decoded the actual QR at both sizes.');
        peer.pair({uri}).catch(fail);
      }});
    assert.equal(remote.address,address);
    if (!sol) {
      assert.equal(await remote.provider.request({method:'eth_chainId'}),'0x6545');
      const balance=await remote.provider.request({method:'eth_getBalance'});
      assert.match(balance,/^0x[0-9a-f]+$/i);
    }
    await assert.rejects(remote.provider.request({method:'personal_sign'}));
    console.log('PASS: live relay with simulated phone for '+family+'. No signing methods requested.');
    peer.once('session_delete',()=>{clearTimeout(timeout);console.log('PASS: remote disconnect.');process.exit(0)});
    remote.release();
  } catch(e) {fail(e)}
}
