import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const read = n => readFileSync(new URL('../worker/'+n,import.meta.url),'utf8');
for(const n of ['game.html','app.js','world.js','content.js','api.js','rules.js','game.css']){
  assert.doesNotMatch(read(n),/[\u0E00-\u0E7F]/u,'Unexpected Thai text in '+n);
}
const clock={now:()=>0};
const ctx={Date:clock,performance:clock,window:{addEventListener(){}},document:{addEventListener(){},querySelector(){return {getContext(){return {}},addEventListener(){}}}},location:{protocol:'file:'}};
const raw=['rules','content','world','app'].map(n=>read(n+'.js')).join('\n').split("document.addEventListener('click'")[0];
const game=runInNewContext(raw+'\n;({hubs,zoneX,zoneForX,path,stops,places,placeZone,districts,jobs,residents,quote,progress,duration,routine})',ctx);
assert.equal(game.residents.length,50);
assert.equal(game.places.length,30);
assert.equal(game.jobs.length,20);
assert.equal(game.zoneX(5)-game.zoneX(0),7680);
for(let i=0;i<game.stops.length;i++){
  assert.ok(Number.isFinite(game.path(30,i).total),'Isolated node '+i);
  if(i<30)assert.equal(game.zoneForX(game.stops[i][0]),game.placeZone(i));
}
for(let i=0;i<50;i++){
  const seen=new Set();
  for(let day=0;day<364;day++){
    const plan=game.routine(i,day);
    assert.equal(new Set(plan.map(e=>game.placeZone(e.place))).size,1);
    seen.add(JSON.stringify(plan));
    for(const e of plan)assert.ok(game.places[e.place]);
  }
  assert.ok(seen.size>7);
}
for(let i=0;i<20;i++){
  const ids=Array.from({length:5},(_,k)=>(i+k*3)%20);
  const q={...game.quote(ids,[0,1,2,1,2]),start:0};
  let before=0;
  for(let k=0;k<5;k++){
    clock.now=()=>before*1000;
    assert.equal(game.progress(q).index,k);
    before+=q.seconds[k];
    clock.now=()=>before*1000-1;
    const p=game.progress(q),goal=game.stops[game.jobs[ids[k]].to];
    assert.equal(p.index,k);
    assert.ok(Math.abs(goal[0]-p.x)<0.01&&Math.abs(goal[1]-p.y)<0.01);
  }
}
console.log('PASS: English UI, 5 connected districts, 30 places, 50 residents, 18,200 daily schedules and 100 quest transitions.');
