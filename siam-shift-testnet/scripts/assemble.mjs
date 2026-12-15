import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {Script} from 'node:vm';
import {build} from 'esbuild';
const read=file=>readFileSync('worker/'+file,'utf8'), blob=file=>readFileSync('worker/'+file).toString('base64');
const server=read('index.js'), rewards=read('rules.js');
const game=[rewards,...['content','sprites','items','icons','world','kub-wallet','app'].map(file=>read(file+'.js'))].join('\n');
new Script(game);
const style=read('game.css').replace('__REG__',blob('kanit.ttf')).replace('__BOLD__',blob('kanit-bold.ttf'));
const maps=['chinatown','stadium','siam','ratcha','park'].map((n,i)=>'<img id="scene'+i+'" alt="" hidden src="data:image/webp;base64,'+blob(n+'.webp')+'">').join('');
const icon = read('agent-quests.svg');
const html=read('game.html').replace('__APP_ICON__',encodeURIComponent(icon)).replace('__STYLE__',()=>style).replace('__NEIGHBORHOODS__',()=>maps).replace('__LICENSE__',()=>read('OFL.txt')).replace('__SCRIPT__',()=>game);
const wc = (await build({ entryPoints:['worker/walletconnect.js'], write:false, bundle:true,
  platform:'browser', format:'esm', target:'es2022', minify:true, legalComments:'eof'
})).outputFiles[0].text;
const license = 'Portions © 2025 Reown, Inc. All Rights Reserved\n' +
  readFileSync('node_modules/@walletconnect/sign-client/LICENSE.md','utf8') +
  '\n\nQR Code Generator © 2009 Kazuhiko Arase, released under the MIT license.\nhttps://opensource.org/license/mit/';
const worker=server.replace("'__WC__'",()=>JSON.stringify(wc))
  .replace("'__APP_ICON__'",()=>JSON.stringify(icon))
  .replace("'__LICENSES__'",()=>JSON.stringify(license));
const moduleCode=rewards+'\n'+worker.replace("'__GAME__'",()=>JSON.stringify(html))+'\n'+read('api.js');
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js',moduleCode);
if(process.argv.includes('--standalone'))writeFileSync('../Agent-Quests.html',html);
if(process.argv.includes('--cloudflare')){
  mkdirSync('../cloudflare/public',{recursive:true});
  mkdirSync('../cloudflare/drizzle',{recursive:true});
  writeFileSync('../cloudflare/public/game.html',html);
  writeFileSync('../cloudflare/index.js',rewards+'\n'+worker.replace("const page = '__GAME__';","")
    .replace("request.method==='HEAD'?null:page","request.method==='HEAD'?null:(await env.ASSETS.fetch(new URL('/game.html',request.url))).body")+'\n'+read('api.js'));
  writeFileSync('../cloudflare/drizzle/0000_players.sql',readFileSync('drizzle/0000_players.sql'));
}
console.log('Built '+Buffer.byteLength(moduleCode)+' byte single file');
