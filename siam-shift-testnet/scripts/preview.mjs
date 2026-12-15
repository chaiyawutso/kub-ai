import {createServer} from 'node:http';
import {createTestDB} from './test-api.mjs';
import {statSync} from 'node:fs';
const env={DB:createTestDB(),WALLETCONNECT_PROJECT_ID:process.env.WALLETCONNECT_PROJECT_ID,
  HELIUS_API_KEY:process.env.HELIUS_API_KEY,HELIUS_DEVNET_URL:process.env.HELIUS_DEVNET_URL};
createServer(async(req,res)=>{
  try{
    const app=(await import('../dist/server/index.js?v='+statSync('dist/server/index.js').mtimeMs)).default;
    const data=[];for await(const chunk of req)data.push(chunk);
    const request=new Request('http://'+req.headers.host+req.url,{headers:req.headers,method:req.method,body:data.length?Buffer.concat(data):null});
    const reply=await app.fetch(request,env);
    res.writeHead(reply.status,Object.fromEntries(reply.headers));
    res.end(Buffer.from(await reply.arrayBuffer()));
  }catch(err){console.error(err);res.writeHead(500);res.end('Error')}
}).listen(4176,'127.0.0.1',()=>console.log('Local http://127.0.0.1:4176/'));
