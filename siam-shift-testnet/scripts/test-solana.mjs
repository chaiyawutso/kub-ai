import assert from 'node:assert/strict';
import {createTestDB} from './test-api.mjs';
import app from '../dist/server/index.js';

const env={DB:createTestDB()};
const origin='https://example.test';
const read=path=>app.fetch(new Request(origin+path),env);
const cookie=(await read('/api/state')).headers.get('set-cookie').split(';')[0];
const address='11111111111111111111111111111111';
const post=(body, headers={})=>app.fetch(new Request(origin+'/api/solana',{
  method:'POST',headers:{origin,cookie,'Content-Type':'application/json',...headers},body:JSON.stringify(body)
}),env);
let calls=0;
let publicUnavailable=false;
const network=globalThis.fetch;
globalThis.fetch=async(url,opts)=>{
  calls++;
  assert.deepEqual(JSON.parse(opts.body),{jsonrpc:'2.0',id:1,method:'getBalance',params:[address,{commitment:'confirmed'}]});
  assert.equal(opts.redirect,'error');
  assert.equal(opts.headers['X-Api-Key'],env.HELIUS_API_KEY);
  assert.equal(url,env.HELIUS_API_KEY?'https://devnet.helius-rpc.com/':env.HELIUS_DEVNET_URL||'https://api.devnet.solana.com/');
  if (env.HELIUS_API_KEY==='bad') return Response.json({error:'sensitive provider details'},{status:401});
  if (publicUnavailable && url==='https://api.devnet.solana.com/') return new Response(null,{status:403});
  return Response.json({result:{value:3000000013}});
};
try {
  assert.equal((await post({address},{cookie:''})).status,401);
  assert.equal((await post({address},{origin:'https://other.test'})).status,403);
  assert.equal((await post({address:'a'.repeat(44)})).status,400);
  assert.equal((await post({address,method:'sendTransaction'})).status,400);
  assert.equal(calls,0);
  assert.equal((await (await post({address})).json()).provider,'Solana public RPC');
  publicUnavailable=true;
  const publicFailure = await post({address});
  assert.equal(publicFailure.status,502);
  assert.equal((await publicFailure.json()).code,'SOLANA_PUBLIC_RPC_UNAVAILABLE');
  publicUnavailable=false;
  env.HELIUS_DEVNET_URL='https://user-devnet.helius-rpc.com/';
  assert.equal((await (await post({address})).json()).provider,'Helius');
  env.HELIUS_DEVNET_URL='https://user-devnet.helius-rpc.com.other.test/';
  assert.equal((await post({address})).status,503);
  env.HELIUS_API_KEY='test-credential-never-disclose';
  assert.deepEqual(await (await post({address})).json(),{network:'devnet',provider:'Helius',lamports:3000000013});
  for(const path of ['/','/walletconnect.js']) assert.ok(!(await (await read(path)).text()).includes(env.HELIUS_API_KEY));
  env.HELIUS_API_KEY='bad';
  const failed=await post({address});
  assert.equal(failed.status,502);
  assert.doesNotMatch(await failed.text(),/sensitive provider details/);
  assert.equal(calls,5);
  for(let i=0;i<14;i++) await post({address});
  assert.equal((await post({address})).status,429);
  console.log('PASS: Devnet only, read-only RPC, Helius header and masked URL, public RPC, rate limit, no key disclosure.');
} finally {
  env.DB.close();
  globalThis.fetch=network;
}
