const $=sel=>document.querySelector(sel);
const city=$('#city'), ctx=city.getContext('2d'), scenes=Array.from({length:5},(_,i)=>$('#scene'+i)), bg=scenes[2],mini=$('#mini').getContext('2d');
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const districts=['Chinatown','Stadium','Siam & Chula','Ratchaprasong','Lumphini'];
const zoneX=z=>(z-2)*1536;
const zoneForX=x=>clamp(Math.floor(x/1536)+2,0,4);
const placeZone=i=>i<10?2:i<15?0:i<20?1:i<25?3:4;
const districtName=i=>districts[placeZone(i)];
const places=['BTS Siam','Siam Paragon','Siam Square','Bangkok Art and Culture Centre','MBK Center','Chulalongkorn University','Chula Centenary Park','Samyan Mitrtown','Siam Center','Sam Yan Market',
 'Chinatown Gate','Yaowarat Road','Wat Traimit','Sampeng Market','Song Wat Road',
 'National Stadium','Sports Museum','Stadium Station','Banthat Thong','Rama I Road',
 'CentralWorld','Erawan Shrine','Gaysorn','Chit Lom Station','Ratchadamri Road',
 'Lumphini Park','Boat Pier','Garden Pavilion','Wireless Road','Park Library'];
const shortPlace=places.slice();shortPlace[3]='BACC';shortPlace[5]='Chulalongkorn';shortPlace[6]='Centenary Park';
const locationArt=['train','mall','mall','school','mall','school','tree','mall','mall','mall','school','mall','school','mall','mall','flag','school','train','mall','pin','mall','school','mall','train','pin','tree','tree','school','pin','school'];
locationArt[15]='school';
const colors=Array.from({length:30},(_,i)=>['#6cd9ff','#ffe27b','#ff92c9','#ad9dff','#62d9fd','#ff95be','#7deda4','#ffcd6d','#ac9eff','#ffb16e'][i%10]);
const siamStops=[[663,346],[758,254],[1057,420],[324,395],[170,504],[915,951],[365,800],[1220,544],[442,258],[1367,546],
 [731,533],[634,429],[819,425],[466,520],[570,602],[742,620],[918,550],[989,508],[299,468],[409,430],[522,452],[753,334],[901,357],[1217,488],[486,654],[397,753],[506,916],[451,1009],[692,968],[824,963],[1030,976],[1113,562],[569,332],[735,400],[554,550],[832,611],[881,486],[592,485],[889,439],[1061,604],[250,772],[610,990],[693,465],[789,485],[732,574],[512,520],[827,550],[487,418],[344,274]];
const siamRoads=[[3,18,4],[18,19,20,11,33,12,38,2,23,9],[0,33],[0,21,1],[12,22],[0,32,8,48,3],[19,3],[20,13,45,34,14,24,25,6,40],[6,26,27,41,28,29,5,30],[7,31,17,16,35,15,14],[17,38],[31,39],[7,23],[11,37,45],[37,42,43,36,38],[36,16],[34,10,46,16],[10,44,15],[35,46],[42,33],[43,12],[42,10,43],[37,10],[19,47,11],[22,21]];
const stops=siamStops.slice(0,10).concat(Array(20).fill(null),siamStops.slice(10));
const roads=siamRoads.map(r=>r.map(n=>n>=10?n+20:n));
const hubs=[0,0,30,0,0], roaming=[[],[],[57,63,55,54,32,62,36,39,58,31,53,64,37,40,65,66,33],[],[]];
const links=[];
function node(zone,x,y){return stops.push([zoneX(zone)+x,y])-1}
function district(zone,first,landmarks,nodes,routes){
  landmarks.forEach(([x,y],k)=>stops[first+k]=[zoneX(zone)+x,y]);
  const indexes=nodes.map(([x,y])=>node(zone,x,y));
  hubs[zone]=indexes[0];roaming[zone]=indexes.slice(0,9);
  for(const r of routes)roads.push(r.map(n=>n<0?first-n-1:indexes[n]));
  links[zone]=[indexes[1],indexes[2]];
}
// In a side district, -1 through -5 are the five destination addresses.
// The outer ends of each promenade lead directly onto the next bridge.
district(0,10,[[200,527],[613,325],[1249,258],[1130,845],[374,884]],
 [[760,516],[88,532],[1417,557],[545,521],[978,529],[625,422],[873,425],[643,610],[851,616],[547,384],[972,407],[1097,343],[985,659],[1034,763],[622,721],[503,767],[393,529],[1208,533]],
 [[1,-1,16,3,0,4,17,2],[3,5,9,-2],[5,0,6,10,11,-3],[4,6],[0,8,12,13,-4],[0,7,14,15,-5],[3,7],[4,8],[5,6],[7,8]]);
district(1,15,[[404,369],[1161,356],[480,711],[971,702],[726,318]],
 [[751,499],[96,499],[1449,493],[545,488],[977,489],[637,409],[854,406],[631,589],[849,590],[535,437],[988,422],[588,646],[885,643],[305,489],[1227,495]],
 [[1,13,3,0,4,14,2],[3,9,-1],[4,10,-2],[0,5,9],[0,6,10],[5,-5,6],[0,7,11,-3],[0,8,12,-4],[7,8],[3,7],[4,8]]);
district(3,20,[[415,393],[1176,965],[1172,286],[492,847],[878,207]],
 [[774,503],[94,505],[1451,501],[548,501],[1012,500],[653,407],[870,413],[648,606],[879,607],[532,439],[1021,418],[643,693],[860,702],[962,842],[1112,952],[769,309],[341,501],[1254,501]],
 [[1,16,3,0,4,17,2],[3,9,-1],[4,10,-3],[0,5,9],[0,6,10],[5,15,6],[15,-5],[0,7,11,-4],[0,8,12,13,14,-2],[7,8],[3,7],[4,8]]);
district(4,25,[[754,396],[276,299],[1291,281],[347,925],[1251,842]],
 [[755,531],[100,531],[1440,529],[550,527],[985,528],[644,462],[861,461],[660,591],[866,596],[544,456],[982,459],[614,633],[879,636],[530,734],[1050,772],[1120,843],[291,533],[1215,530]],
 [[1,16,3,0,4,17,2],[3,9,-2],[4,10,-3],[0,5,9],[0,6,10],[5,-1,6],[0,7,11,13,-4],[0,8,12,14,15,-5],[7,8],[3,7],[4,8]]);
links[2]=[4,9];
for(let z=1;z<=4;z++){
  const west=node(z,-62,516),east=node(z,62,516);
  roads.push([links[z-1][1],west,east,links[z][0]]);
}
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),adj=stops.map(()=>[]);
for(const road of roads)for(let i=1;i<road.length;i++){adj[road[i]].push(road[i-1]);adj[road[i-1]].push(road[i])}
const paths=new Map();
function path(a,b){
  const key=a+':'+b;if(paths.has(key))return paths.get(key);
  const d=stops.map(()=>Infinity),prev=[],done=[];d[a]=0;
  while(true){
    let u=-1; for(let k=0;k<d.length;k++)if(!done[k] && (u<0||d[k]<d[u]))u=k;
    if(u<0||u===b)break;done[u]=true;
    for(const v of adj[u]){const n=d[u]+len(stops[u],stops[v]);if(n<d[v]){d[v]=n;prev[v]=u}}
  }
  const nodes=[];for(let k=b;k!=null;k=prev[k])nodes.unshift(k);
  const p={nodes,dist:nodes.map(n=>d[n]),total:d[b]};paths.set(key,p);return p;
}
function along(p,t){
  const distance=p.total*clamp(t,0,1);
  let i=1;while(i<p.nodes.length-1&&distance>p.dist[i])i++;
  const a=stops[p.nodes[i-1]],b=stops[p.nodes[i]]||a;
  const frac=(distance-p.dist[i-1])/(p.dist[i]-p.dist[i-1]||1);
  return {x:mix(a[0],b[0],frac),y:mix(a[1],b[1],frac),face:b[0]>a[0]?1:-1,walk:t>0&&t<1&&a!==b,i};
}
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],seasons=['Summer','Rainy','Winter','Spring','Autumn'],weatherIcons=['sun','cloud','snow','flower','fall'];
const readPref=(name,def)=>{try{return JSON.parse(localStorage.getItem('siam.2.'+name))??def}catch{return def}};
const savePref=(name,value)=>{try{localStorage.setItem('siam.2.'+name,JSON.stringify(value))}catch{}};
let timeBase=readPref('time',9),baseT=performance.now(), speed=readPref('speed',1),seasonOffset=readPref('season',0), day=0,hour=9,season=0,night=0,dt=0;
function timeNow(){return timeBase+(performance.now()-baseT)*speed/12500}
function shiftTime(value,newSeason,newSpeed=speed){
  timeBase=value;baseT=performance.now();speed=newSpeed;
  seasonOffset=(newSeason-Math.floor(value/24)%5+5)%5;
  savePref('speed',speed);savePref('season',seasonOffset);savePref('time',value);updateTime();
}
function updateTime(){
  const v=timeNow();day=Math.floor(v/24);hour=v%24;season=(day+seasonOffset)%5;
  night=clamp((Math.abs(hour-12.5)-5)/2.2,0,1);
}
window.addEventListener('pagehide',()=>savePref('time',timeNow()));
const initialZoom=1.105;
let W=0,H=0,scale=1,zoom=initialZoom,ox=0,oy=0,cx=731,cy=516,follow=true,pan=null,freeWalk=null,home=30,hero={x:731,y:533},hits=[],lastTick=0;
let npcDay=-1,schedules=[],cast=[];
let active=null,peers=[],delta=0,markers=true,particles=true;
const serverClock=()=>Date.now()+delta;
const elapsed=a=>Math.max(0,(serverClock()-a.start)/1000);
function roundIndex(a){
  let remaining=elapsed(a);
  for(let i=0;i<4;i++){if(remaining<a.seconds[i])return i;remaining-=a.seconds[i]}
  return 4;
}
const point=(x,y)=>[ox+x*scale,oy+y*scale];
const pad=n=>String(n).padStart(2,'0');
const timeText=()=>pad(Math.floor(hour))+':'+pad(Math.floor(hour%1*60));
function layout(){
  if(W&&((W>850)!==(city.clientWidth>850)))manualCollapse=null;
  W=city.clientWidth;H=city.clientHeight;const ratio=Math.min(2,devicePixelRatio||1);
  city.width=Math.round(W*ratio);city.height=Math.round(H*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
  adjust();
}
function viewport(){return W>850&&!$('#panel').classList.contains('compact')?W-Math.min(355,W*.31):W}
function adjust(){
  scale=Math.max(W/1536,H/1024)*zoom;
  let px=W*(W<851?.50:.475),py=H*(W<=850?.425:.50);
  ox=clamp(px-cx*scale,W-4608*scale,3072*scale);oy=clamp(py-cy*scale,H-1024*scale,0);
  cx=(px-ox)/scale;cy=(py-oy)/scale;
}
function zoomBy(f,x=W/2,y=H/2){
  const wx=(x-ox)/scale,wy=(y-oy)/scale;zoom=clamp(zoom*f,1,2.7);adjust();
  cx+=(ox+wx*scale-x)/scale;cy+=(oy+wy*scale-y)/scale;adjust();
}
function centerAt(x,y,z=zoom){follow=false;zoom=z;cx=x;cy=y;adjust()}
function centerHero(){follow=true;cx=hero.x;cy=hero.y;adjust()}
// Manual movement uses the same street network as automatic travel. The wide
// promenades join the four bridges. Sidewalk edges let the player slide along them.
const corridors=roads.flatMap(road=>road.slice(1).map((end,i)=>{
  const [x,y]=stops[road[i]], [ex,ey]=stops[end], dx=ex-x,dy=ey-y;
  const radius=zoneForX(x)!==zoneForX(ex)?28:33;
  return {x,y,dx,dy,mag:dx*dx+dy*dy||1,radius};
}));
const plazas=[[756,513,287,212],[755,507,285,240],[736,515,282,152],[768,507,316,253],[755,526,278,156]];
function pavement(x,y){
  x=clamp(x,zoneX(0)+90,zoneX(5)-96);y=clamp(y,90,1003);
  const z=zoneForX(x),[mx,my,rx,ry]=plazas[z];
  if(Math.abs(x-zoneX(z)-mx)/rx+Math.abs(y-my)/ry<=1)return [x,y];
  if(y>=497&&y<=540)return [x,y];
  let outX=x,outY=clamp(y,497,540),min=Math.abs(outY-y);
  for(const c of corridors){
    if(Math.abs(x-c.x)>Math.abs(c.dx)+c.radius+min)continue;
    const t=clamp(((x-c.x)*c.dx+(y-c.y)*c.dy)/c.mag,0,1);
    const vx=c.x+c.dx*t-x,vy=c.y+c.dy*t-y,d=Math.hypot(vx,vy);
    if(d<=c.radius)return [x,y];
    if(d-c.radius<min){
      min=d-c.radius;outX=x+vx*min/d;outY=y+vy*min/d;
    }
  }
  // Never jump to a disconnected walkway when emerging from the open squares.
  if(min>0){
    const u=Math.abs(x-zoneX(z)-mx)/rx+Math.abs(y-my)/ry;
    const px=mx+zoneX(z)+(x-zoneX(z)-mx)/u,py=my+(y-my)/u;
    if(Math.hypot(x-px,y-py)<min)return [px,py];
  }
  return [outX,outY];
}
const arrows=new Set(),stepsPending=new Set(),fingers=new Map();
let joystick=null,manual=null;
function stopInput(){
  arrows.clear();stepsPending.clear();joystick=null;pan=null;fingers.clear();
  if(manual)manual.walk=false;
}
function dropControl(){stopInput();manual=null}
function manualStep(seconds){
  if(active||modal.open||document.hidden){
    stopInput();if(active)manual=null;
    return manual;
  }
  const down=key=>Number(arrows.has(key)||stepsPending.has(key));
  let vx=down('ArrowRight')-down('ArrowLeft'),vy=down('ArrowDown')-down('ArrowUp');
  const tap=stepsPending.size>0&&!arrows.size;
  stepsPending.clear();
  if(joystick?.moved){vx+=joystick.dx;vy+=joystick.dy}
  const norm=Math.hypot(vx,vy);
  if(!norm){if(manual)manual.walk=false;return manual}
  if(!manual)manual={x:hero.x,y:hero.y,face:hero.face||1,walk:false};
  follow=true;freeWalk=null;
  const travel=clamp(tap?Math.max(seconds,.05):seconds,0,.2)*232/Math.max(1,norm);
  const steps=Math.max(1,Math.ceil(travel/5));
  const oldX=manual.x,oldY=manual.y;
  for(let k=0;k<steps;k++){
    [manual.x,manual.y]=pavement(manual.x+vx*travel/steps,manual.y+vy*travel/steps);
  }
  if(Math.abs(vx)>.05)manual.face=Math.sign(vx);
  manual.walk=Math.hypot(manual.x-oldX,manual.y-oldY)>.1;
  return manual;
}
document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey||modal.open||active||document.hidden)return;
  if(e.target?.matches?.('input, textarea, select, [contenteditable]'))return;
  e.preventDefault();
  if(!arrows.has(e.key))stepsPending.add(e.key);
  arrows.add(e.key);
});
document.addEventListener('keyup',e=>arrows.delete(e.key));
window.addEventListener('blur',stopInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopInput()});

function idle(){
  const direct=manualStep(dt);
  if(direct)return direct;
  if(freeWalk){
    const q=freeWalk,t=(performance.now()-q.start)/q.duration;
    if(t<1){
      const travelled=t*(q.lead+q.path.total);
      if(travelled<q.lead){
        const f=travelled/q.lead,[x,y]=stops[q.path.nodes[0]];
        return {x:mix(q.x,x,f),y:mix(q.y,y,f),face:x>q.x?1:-1,walk:true}
      }
      return along(q.path,(travelled-q.lead)/(q.path.total||1));
    }
    home=q.end;freeWalk=null;
  }
  return {x:stops[home][0],y:stops[home][1],face:1,walk:false};
}
function go(i){
  const {x,y}=hero,a=nearest(x,y),p=path(a,i),lead=len([x,y],stops[a]);
  dropControl();
  freeWalk={x,y,lead,start:performance.now(),duration:Math.max(350,Math.min(16500,(p.total+lead)*6)),path:p,end:i};
  centerHero();
}
function nearest(x,y){
  let m=Infinity,k=30;for(let i=0;i<stops.length;i++){const dist=len([x,y],stops[i]);if(dist<m){k=i;m=dist}}return k;
}
function progress(a){
  const index=roundIndex(a),limit=a.seconds[index],t=clamp(elapsed(a)-totals(a.seconds.slice(0,index)),0,limit);
  const j=jobs[a.ids[index]],origin=index?jobs[a.ids[index-1]].to:30;
  const r1=path(origin,j.from),r2=path(j.from,j.to),budget=limit-2.1;
  const pickup=r1.total?clamp(budget*r1.total/(r1.total+r2.total),budget*.15,budget*.7):0;
  const leg=t<pickup+.75?1:2;
  const p=leg===1?r1:r2,u=leg===1?(pickup?t/pickup:1):(t-pickup-.75)/(budget-pickup);
  const action=t<pickup?'To '+shortPlace[j.from]:leg===1?'Picking up':t<limit-1.35?'To '+shortPlace[j.to]:a.modes[index]===2?j.bonus:j.action;
  return {...along(p,u),p,u,index,j,t,limit,action,leg};
}
function populate(t){
  if(npcDay!==day){schedules=residents.map((_,i)=>routine(i,day));npcDay=day}
  cast=residents.map((_,id)=>{
    const s=schedules[id];let i=s.findLastIndex(e=>hour>=e.hour);if(i<0)i=0;
    const ev=s[i],from=s[Math.max(0,i-1)].place;
    const travel=path(from,ev.place),dur=clamp(travel.total/750,.28,.95),u=(hour-ev.hour)/dur;
    let pos;
    if(i&&u<1&&travel.total){pos=along(travel,u)}
    else{
      const plaza=roaming[placeZone(ev.place)];
      const detour=plaza[(id+day*3)%plaza.length];
      const wander=path(ev.place,detour);
      // Out-and-back excursions begin after arrival and end at the scheduled stop.
      const windowStart=ev.hour+(i&&travel.total?dur:0);
      const length=(s[i+1]?.hour??24)-windowStart;
      const phase=(Math.max(0,hour-windowStart)/length*Math.max(1,Math.round(length/(1.7+(id%6)*.25))))%1;
      const fraction=phase<.45?phase/.45:phase<.62?1:(1-phase)/.38;
      const hold=hour<6||hour>22;
      const reach=hold?0:(id%4===2?.5:1);
      pos=along(wander,fraction*reach);
      if(phase>.62)pos.face*=-1;
      if(phase>=.45&&phase<=.62||hold)pos.walk=false;
    }
    return {...pos,id,slot:i,ev,x:pos.x+Math.sin(id*7)*16,y:pos.y+Math.cos(id*5)*9};
  });
  const bodies=cast.concat(hero);
  for(let k=0;k<3;k++)for(const a of cast)for(const b of bodies){
    if(a===b||Math.abs(a.x-b.x)>70)continue;
    const dx=a.x-b.x,dy=a.y-b.y,dist=Math.hypot(dx,dy*1.4)||1,threshold=b===hero?58:35;
    if(dist<threshold){const f=(threshold-dist)/dist*(b===hero?.88:.43);a.x+=dx*f;a.y+=dy*f}
  }
}
const pointsOfInterest=[[590,211],[1004,153],[1021,361],[292,302],[176,380],[886,815],[372,791],[1199,625],[415,206],[1370,466]];
for(let i=10;i<30;i++){
  const [x,y]=stops[i];pointsOfInterest.push([x,y-80]);
}
function buildMarkers(){
  $('#markers').innerHTML=places.map((v,i)=>'<button id="place'+i+'" data-act="place" data-i="'+i+'" class="pin" style="--p:'+colors[i]+'">'+ico(locationArt[i],17)+shortPlace[i]+'</button>').join('');
}
function showMarkers(){
  let prior=[];
  for(const i of [0,2,4,5,6,1,3,7,8,9,...Array.from({length:20},(_,j)=>10+j)]){
    const el=$('#place'+i),[x,y]=point(...pointsOfInterest[i]);
    const show=markers&&(i>=10||zoom>=1.3||[0,2,4,5,6].includes(i))&&y>(W>850?133:120)&&y<H-(W<851?177:83)&&x>85&&x<viewport()-75&&!prior.some(p=>Math.abs(p[0]-x)<185&&Math.abs(p[1]-y)<52)&&Math.hypot(x-hero.sx,y-hero.sy+64)>100;
    el.hidden=!show;
    if(show){el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';prior.push([x,y])}
  }
}
const lamps=[[660,346],[807,347],[524,529],[946,529],[464,386],[345,357],[347,427],[128,538],[998,390],[1147,427],[1445,536],[408,216],[494,264],[903,316],[299,767],[737,981]];
function light(x,y,r,c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
const nightMaps=[];
function illumination(z){
  if(nightMaps[z])return nightMaps[z];
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1024;
  const c=canvas.getContext('2d');c.drawImage(scenes[z],0,0,1536,1024);
  const data=c.getImageData(0,0,1536,1024),arr=data.data;
  for(let p=0;p<arr.length;p+=4){
    const x=p/4%1536,y=Math.floor(p/6144),r=arr[p],g=arr[p+1],b=arr[p+2];
    const shop=z===2?(x>1015&&y>x*.32-135&&y<x*.35+55)||(x<228&&y>434-x*.37&&y<551-x*.34)||(x>690&&x<1200&&y<170&&y>30)||(x>664&&x<1138&&y>818&&y<920):((y<380||y>690)&& (x<590||x>960));
    const lit=shop&&(r>177&&r>g*1.16||g>190&&b>210&&r<134||r>236&&g>220&&b<161);
    const sign=z===3?(x>253&&x<461&&y>182-x*.21&&y<344-x*.28):z===2&&(x>1030&&x<1168&&y>228+(x-1030)*.31&&y<313+(x-1030)*.31);
    const bright=lit||sign||y<110&&r>234&&g>190&&b<148;
    arr[p]=bright?r:r*.27+b*.06;arr[p+1]=bright?g:g*.33+b*.06;arr[p+2]=bright?b:b*.55+41;
  }
  c.putImageData(data,0,0);return nightMaps[z]=canvas;
}
const allLamps=[
 [[389,438],[567,357],[944,354],[1113,436],[384,555],[1170,554],[556,636],[960,635],[844,287],[904,782],[231,941],[1086,781]],
 [[208,326],[639,180],[902,204],[1367,330],[433,545],[1104,548],[838,781],[653,773]],
 lamps,
 [[118,396],[291,372],[516,302],[614,223],[744,133],[1200,400],[1500,385],[328,612],[533,719],[951,818],[1381,847],[1084,912]],
 [[159,179],[371,123],[384,285],[486,315],[1041,319],[1168,267],[1210,194],[1235,417],[1386,273],[318,417],[500,591],[1001,627],[1084,861],[539,819],[186,737]]
];
function lighting(t,z){
  ctx.save();ctx.translate(ox+zoneX(z)*scale,oy);ctx.scale(scale,scale);
  ctx.beginPath();ctx.rect(0,0,1536,1024);ctx.clip();
  ctx.drawImage(scenes[z],0,0,1536,1024);
  if(night>0){
    ctx.globalAlpha=night;ctx.drawImage(illumination(z),0,0);ctx.globalCompositeOperation='lighter';
    for(const [x,y] of allLamps[z]){
      light(x,y,38,'#ffad47aa');light(x,y,10,'#fff6b2');light(x,y+48,52,'#ffba524f');
      ctx.fillStyle='#fff5ac';ctx.fillRect(x-3,y-5,6,9)
    }
    if(z===2)for(const [x,y,c] of [[1290,460,'#ffa25c60'],[1115,320,'#ff59d37f'],[1082,453,'#ff873458'],[65,444,'#7acca785'],[156,439,'#ffb56180'],[870,147,'#ffad6177'],[983,160,'#ffb84a75'],[920,911,'#ff9a4b5f'],[739,505,'#94a6ff2e'],[750,241,'#7cbcff4f']])light(x,y,152,c);
    ctx.globalCompositeOperation='source-over';
  }
  const sunset=Math.max(0,1-Math.abs(Math.abs(hour-12.5)-5.7)/1.8);
  if(sunset){ctx.globalAlpha=sunset*.32;ctx.fillStyle='#ff813d';ctx.fillRect(0,0,1536,1024);ctx.globalAlpha=sunset*.55;light(140,62,917,'#ffc354')}
  ctx.globalAlpha=[0,.25,.12,.065,.18][season];ctx.fillStyle=['#fff','#0b2862','#6cb1ff','#ff68c5','#ff8c22'][season];ctx.fillRect(0,0,1536,1024);
  ctx.globalAlpha=.8;ctx.fillStyle='#fff9cf';
  if(z===2||z===4)for(let i=0;i<20;i++){const y=(z===4?110:882)+(i*31)%75,x=(z===4?524:125)+(i*83)%(z===4?511:246);const v=Math.max(0,Math.sin(i+t*2.4));ctx.fillRect(x+v*5,y,9*v,2);ctx.fillRect(x+v*5+3,y-v*3,2,7*v)}
  ctx.restore();
}
// A pedestrian bridge over the canal separates adjacent neighborhood tiles.
function canal(z,t){
  const x=zoneX(z);
  ctx.save();ctx.translate(ox+x*scale,oy);ctx.scale(scale,scale);
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  r(-51,0,102,1024,'#4f4663');r(-47,0,94,1024,'#c5b2ad');r(-40,0,80,1024,'#18637a');r(-32,0,64,1024,'#249aab');
  for(let i=0;i<122;i++){
    const xx=(i*33.4+Math.sin(t+i)*3)%49-28,yy=(i*87+t*17)%1024;
    r(xx,yy,6+i%7,2,i%3===0?'#8ae1d3':'#41b5c5')
  }
  r(-69,482,138,85,'#221d494d');r(-62,478,124,79,'#6e4564');
  for(let i=0;i<15;i++)r(-60+i*8,482,7,69,i%3?'#e5a46f':'#f1bc84');
  for(const y of [478,550]){
    r(-68,y,136,6,'#efdfba');r(-68,y+5,136,3,'#8b6481');
    for(let k=-64;k<=64;k+=32){r(k-4,y-7,9,14,'#9f7069');r(k-4,y-9,9,5,'#fff2c9')}
  }
  r(-52,0,104,1024,'rgba(9,17,72,'+(night*.56)+')');
  ctx.restore();
}
function ambience(t){
  if(!particles)return;
  ctx.save();
  const rain=season===1;
  ctx.lineWidth=1.4;ctx.strokeStyle='#d7edffaa';ctx.beginPath();
  for(let i=1;i<=(rain?190:season===0?35:69);i++){
    const x=((i*767.1+i*i*.731+t*(rain?-160:12)+Math.sin(t*1.3+i)*13)%(W+50)+W+50)%(W+50)-20;
    const y=(i*227.67+i*i*1.529+t*(rain?620:season===0?-12:34+i%18))%(H+42)-20;
    if(rain){ctx.moveTo(x,y);ctx.lineTo(x-5,y+22);continue}
    ctx.globalAlpha=.56+.33*Math.sin(i+t*1.63);
    ctx.fillStyle=['#ffffc1','','#eeffff',i%2?'#ffb4d1':'#fff1fb',i%2?'#ff8e13':'#ffe533'][season];
    if(season>2){ctx.save();ctx.translate(x,y);ctx.rotate(t+i);ctx.fillRect(-4,-1,8,3);ctx.fillRect(-2,-3,4,3);ctx.restore()}
    else{ctx.fillRect(x,y,3,3);if(i%5===0)ctx.fillRect(x+1,y-2,1,7)}
  }
  if(rain)ctx.stroke();ctx.restore();
}
function ellipse(x,y,a,b,fill){ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill()}
function route(q,t){
  if(!q||!q.p)return;
  const p=q.p;
  ctx.save();ctx.beginPath();ctx.moveTo(...point(q.x,q.y));
  for(let k=q.i;k<p.nodes.length;k++)ctx.lineTo(...point(...stops[p.nodes[k]]));
  ctx.strokeStyle='#161631a0';ctx.lineWidth=7;ctx.lineJoin='round';ctx.stroke();
  ctx.lineWidth=4;ctx.setLineDash([9,7]);ctx.lineDashOffset=-t*18;ctx.strokeStyle='#ffdf23';ctx.stroke();ctx.restore();
  if(q.u>=1)return;
  const [x,y]=point(...stops[p.nodes.at(-1)]);
  light(x,y,55,'#fffb60aa');ellipse(x,y,21,8,'#ffde3988');ctx.strokeStyle='#fff68e';ctx.lineWidth=3;ctx.stroke();
  tag(x,y-23+Math.sin(t*4)*3,'!',true);
}
function bubbleBox(x,y,w,h,c){
  ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(Math.round(x-w/2),Math.round(y-h),w,h,6);ctx.fill()
}
function tag(x,y,v,hot=false){
  ctx.font='600 14px Kanit, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const maxText=Math.min(W*.62,236);
  const w=Math.ceil(Math.min(ctx.measureText(v).width,maxText))+22;
  bubbleBox(x,y,w,27,'#101329');bubbleBox(x,y-2,w-4,23,hot?'#ffda35':'#242940');
  ctx.fillStyle=hot?'#16192d':'white';ctx.fillText(v,x,y-13,maxText);
  ctx.fillStyle='#101329';ctx.beginPath();ctx.moveTo(x-8,y-1);ctx.lineTo(x,y+9);ctx.lineTo(x+8,y-1);ctx.fill();
  ctx.fillStyle=hot?'#ffda35':'#fff';ctx.beginPath();ctx.moveTo(x-5,y-2);ctx.lineTo(x,y+5);ctx.lineTo(x+5,y-2);ctx.fill()
}
function actors(t){
  hits=[];
  const group=[...cast,...peers.filter(p=>elapsed(p)<duration(p)).map(p=>({...progress(p),id:playerSprite(p.id),peer:p.id})),hero];
  group.sort((a,b)=>a.y-b.y);
  for(const a of group){
    const [x,y]=point(a.x,a.y);if(x< -60||x>W+60||y<0||y>H+95)continue;
    const me=a===hero,s=clamp(scale,.8,1.85),h=Math.round(s*(me?62:a.peer?48:40+10*(a.y/1024)));
    const shade=a.y>673&&a.y<765&&a.x>405&&a.x<513;
    if(shade&&!me)continue;
    ellipse(x,y,h*.36,h*.115,'#19153460');
    if(me){
      const b=Math.sin(t*3)*2;
      ellipse(x,y+1,h*.52+b,h*.20,'#ffd32338');ctx.strokeStyle='#563118b5';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#ffe42e';ctx.lineWidth=3;ctx.stroke();
      light(x,y-h/2,h*.7,'#fff79266');
    }
    drawActor(ctx,a.id,x,y,h,t+a.id*.09,a.walk,a.face);
    if(me){
      tag(x,y-h-12+Math.sin(t*3)*2,playerName||'You',true);
      hero.sx=x;hero.sy=y;
    }else if(a.peer)tag(x,y-h-6,'#'+a.peer);
    else if((a.id===2||a.id===8||a.id===11||a.id===5||(a.id>=17&&a.id%5===0))&&a.y>300&&Math.hypot(a.x-hero.x,a.y-hero.y)>110){
      const by=y-h-6+Math.sin(t*2+a.id)*1.5;
      bubbleBox(x,by,30,20,'#272241');bubbleBox(x,by-2,26,16,'#fffef1');
      ctx.fillStyle='#272241';for(let i=-1;i<=1;i++)ctx.fillRect(x+i*6-1.5,by-12,3,4);ctx.fillRect(x-5,by,6,3)
    }
    hits.push({x,y,h,a});
  }
}
function radar(){
  const c=mini;c.setTransform(1,0,0,1,0,0);c.fillStyle='#263954';c.fillRect(0,0,320,320);
  c.translate(160,160);c.scale(.32,.32);c.translate(-hero.x,-hero.y);

  function line(coords,color,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  c.fillStyle='#285d50';c.beginPath();c.moveTo(30,760);c.lineTo(612,620);c.lineTo(801,1196);c.lineTo(-20,1230);c.fill();
  c.fillStyle='#247198';c.beginPath();c.ellipse(277,941,184,82,-.3,0,7);c.fill();
  for(const road of roads)line(road.map(n=>stops[n]),'#8195ad',14);
  for(const street of [[[0,664],[402,532]],[[882,618],[1222,804]],[[20,59],[557,408]],[[964,446],[1570,713]],[[1011,336],[854,411]],[[553,614],[436,695]]])line(street,'#b6c8d8',29);
  c.fillStyle='#748ba8';c.beginPath();c.ellipse(733,507,172,93,0,0,7);c.fill();
  line([[-500,-80],[1880,387]],'#16253a',27);line([[-500,-80],[1880,387]],'#67d4fc',10);
  for(let i=0;i<places.length;i++){c.beginPath();c.arc(...stops[i],24,0,7);c.fillStyle=colors[i];c.fill();c.strokeStyle='#172234';c.lineWidth=9;c.stroke()}
  if(active){const q=progress(active);line(q.p.nodes.map(n=>stops[n]),'#ffdb36',12)}
  c.setTransform(1,0,0,1,0,0);c.translate(160,160);c.rotate(hero.face===-1?-.55:.55);
  c.beginPath();c.moveTo(0,-25);c.lineTo(20,17);c.lineTo(0,9);c.lineTo(-20,17);c.closePath();c.fillStyle='#ffe03a';c.fill();c.strokeStyle='#111428';c.lineWidth=5;c.stroke()
}
function clearSight(){
  const [x,y]=point(hero.x,hero.y);
  const questPanel=$('#panel');
  const overlapsPanel=x>questPanel.offsetLeft-20 && x<questPanel.offsetLeft+questPanel.offsetWidth+20
    && y>questPanel.offsetTop && y<questPanel.offsetTop+questPanel.offsetHeight+50;
  questPanel.classList.toggle('behind',overlapsPanel);
  $('#menu').classList.toggle('behind',y>H-96&&Math.abs(x-W/2)<240);
  $('#radar').classList.toggle('behind',y>H-230&&x<245);
}
function frame(ms){
  requestAnimationFrame(frame);if(ms-lastTick<1000/37||!bg.naturalWidth)return;
  dt=Math.min(.2,(ms-lastTick)/1000);lastTick=ms;
  const t=ms/1000;updateTime();hero=active?progress(active):idle();hero.id=playerSprite(player?.id);
  populate(t);
  if(follow&&!pan){
    // A soft camera boundary keeps small manual steps visible.
    const dx=manual?W*.12/scale:0,dy=manual?H*.09/scale:0;
    const targetY=hero.y-(W>850&&!active&&!freeWalk&&!manual&&home===30?46:0);
    cx=mix(cx,clamp(cx,hero.x-dx,hero.x+dx),Math.min(1,dt*12));
    cy=mix(cy,clamp(cy,targetY-dy,targetY+dy),Math.min(1,dt*7));adjust()
  }
  ctx.imageSmoothingEnabled=true;
  const first=zoneForX(-ox/scale),last=zoneForX((W-ox)/scale);
  for(let z=first;z<=last;z++)if(scenes[z].naturalWidth)lighting(t,z);
  for(let z=1;z<=4;z++){const px=zoneX(z)*scale+ox;if(px>-70*scale&&px<W+70*scale)canal(z,t)}
  route(active&&hero,t);actors(t);ambience(t);showMarkers();radar();clearSight();
}
function touchCenter(){
  const pts=[...fingers.values()];
  return {x:pts.reduce((s,p)=>s+p.x,0)/pts.length,y:pts.reduce((s,p)=>s+p.y,0)/pts.length};
}
city.addEventListener('pointerdown',e=>{
  if(e.button!==0||modal.open)return;
  city.setPointerCapture(e.pointerId);
  const p={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
  if(e.pointerType==='touch'){
    fingers.set(e.pointerId,p);
    if(fingers.size>=2){
      joystick=null;pan={...touchCenter(),cx,cy,multi:true,moved:true};return;
    }
    if(!active){joystick={...p,dx:0,dy:0};return}
  }
  pan={...p,cx,cy};
});
city.addEventListener('pointermove',e=>{
  let x=e.clientX,y=e.clientY;
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x,y});
  if(joystick&&joystick.id===e.pointerId){
    const j=joystick,dx=x-j.x,dy=y-j.y,d=Math.hypot(dx,dy);
    if(d>7)j.moved=true;
    const power=clamp((d-7)/43,0,1)/(d||1);
    j.dx=dx*power;j.dy=dy*power;
    // At the edge of the virtual stick, let the neutral point follow the thumb.
    if(d>64){j.x=x-64*dx/d;j.y=y-64*dy/d}
    return;
  }
  if(pan?.multi&&fingers.has(e.pointerId))({x,y}=touchCenter());
  else if(!pan||e.pointerId!==pan.id){
    if(e.pointerType!=='touch')city.style.cursor=hits.some(h=>Math.abs(h.x-x)<h.h*.5&&Math.abs(h.y-h.h/2-y)<h.h*.75)?'pointer':'grab';
    return;
  }
  const dx=x-pan.x,dy=y-pan.y;
  if(Math.abs(dx)+Math.abs(dy)>5)pan.moved=true;
  if(pan.moved){follow=false;cx=pan.cx-dx/scale;cy=pan.cy-dy/scale;adjust();city.style.cursor='grabbing'}
});
function releasePointer(e){
  fingers.delete(e.pointerId);
  if(joystick?.id===e.pointerId)joystick=null;
  if(pan?.multi||pan?.id===e.pointerId)pan=null;
}
city.addEventListener('pointercancel',releasePointer);
city.addEventListener('lostpointercapture',releasePointer);
city.addEventListener('pointerup',e=>{
  const start=joystick||pan;
  releasePointer(e);
  if(!start||start.id!==e.pointerId||start.moved||modal.open)return;
  const x=e.clientX,y=e.clientY;
  const hit=hits.findLast(h=>Math.abs(h.x-x)<Math.max(22,h.h*.5)&&y>h.y-h.h-26&&y<h.y+7);
  if(hit){if(hit.a===hero)walletPage();else if(hit.a.peer)boardPage();else bioPage(hit.a.id);return}
  const dest=nearest((x-ox)/scale,(y-oy)/scale);
  if(!active)go(dest);else centerHero();
});
city.addEventListener('wheel',e=>{e.preventDefault();follow=false;zoomBy(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
window.addEventListener('resize',layout);
