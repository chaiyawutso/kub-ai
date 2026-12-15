'use strict';
const modal=$('#modal'),panel=$('#panel');
const local=location.protocol==='file:';
const money=n=>'<span class="money">'+item('coin',21)+n.toLocaleString('en-US')+'</span>';
const nameOf=id=>'Agent #'+String(id).padStart(3,'0');
let playerName=readPref('playerName',null);
if(typeof playerName!=='string')playerName=null;
const displayName=id=>playerName||nameOf(id);
const escapeName=name=>name.replace(/[&<>]/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[char]);
const modeNames=['Standard','Express','Bonus'];
const totals=arr=>arr.reduce((v,a)=>v+a,0);
const quote=(ids,modes)=>({ids,modes,seconds:ids.map((i,k)=>jobTerms(i,modes[k]).seconds),amounts:ids.map((i,k)=>jobTerms(i,modes[k]).amount)});
const validModes=m=>Array.isArray(m)&&m.length===5&&m.every(n=>[0,1,2].includes(n))&&totals(m)<=6;
const playerSprite=id=>-1-((id||1)-1)%8;
let modes=readPref('modes',[0,0,0,0,0]),plans=[],editing=0,draftMap=2;
if(!validModes(modes))modes=Array(5).fill(0);
const bolt='<svg width="15" height="18" viewBox="0 0 14 18" aria-hidden="true"><path fill="#65e8fc" d="M6 1H13L9 7H13L4 17L5 10H1Z"/></svg>';
const stamp=s=>Math.floor(s/60)+':'+pad(Math.ceil(s)%60);
const duration=a=>totals(a.seconds);
let selected=readPref('selected',[0,1,2,3,4]),draft=[],busy=false,player=null,board={online:0,peers:[],top:[]},connected=false,noticeTimer=0,editor=false;
if(!Array.isArray(selected)||selected.length!==5||new Set(selected).size!==5||selected.some(i=>!jobs[i]))selected=[0,1,2,3,4];
let sound=readPref('sound',false),audioContext=null,finishAfter=0,receipt=null,seq=0;
particles=readPref('particles',true);markers=readPref('markers',true);
let offline=readPref('offline',{id:1,tokens:0,rounds:0,rank:0,active:null,entries:[]});
if(offline.active&&!offline.active.seconds)Object.assign(offline.active,{modes:Array(5).fill(0),seconds:Array(5).fill(12),amounts:offline.active.ids.map(i=>rewards[i])});
function localApi(cmd,payload){
  if(cmd==='board')return {online:1,total:1,peers:[],top:offline.rounds?[{...offline}]:[]};
  if(cmd==='ledger')return offline;
  if(cmd==='start'&&!offline.active)offline.active={...quote(payload.ids,payload.modes),key:crypto.randomUUID(),start:Date.now()};
  if(cmd==='cancel')offline.active=null;
  if(cmd==='finish'&&offline.active&&payload.key===offline.active.key&&Date.now()>=offline.active.start+duration(offline.active)*1000){
    const r=offline.active,amount=totals(r.amounts);offline.tokens+=amount;offline.rounds++;offline.rank=1;
    offline.entries.unshift({...r,finish:Date.now(),amount});offline.active=null;
  }
  savePref('offline',offline);return {...offline,total:1,online:1,now:Date.now()};
}
async function call(cmd,payload){
  if(local)return localApi(cmd,payload);
  const response=await fetch('/api/'+cmd,{...(payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{}),cache:'no-store',signal:AbortSignal.timeout(12500)});
  const result=await response.json();
  if(!response.ok) {
    const error = new Error(result.error || 'Connection failed');
    error.code = result.code;
    throw error;
  }
  return result;
}
function toast(msg,delay=2800){
  const el=$('#notice');el.textContent=msg;el.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),delay);
}
function fail(e){const msg=e.name==='Error'?e.message:'Connection lost. Retrying…';toast(msg);return msg}
function beep(f=560,t=.08,wait=0){
  if(!sound)return;
  try{
    audioContext??=new AudioContext();if(audioContext.state==='suspended')audioContext.resume();
    const at=audioContext.currentTime+wait,o=audioContext.createOscillator(),g=audioContext.createGain();
    o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.022,at);g.gain.exponentialRampToValueAtTime(.0001,at+t);
    o.connect(g);g.connect(audioContext.destination);o.start(at);o.stop(at+t+.01);
  }catch{}
}
function chime(){[523,659,784,1046].forEach((f,i)=>beep(f,.19,i*.09))}
function updateState(p){
  delta=p.now-Date.now();connected=true;player=p;
  const changed=active?.key!==p.active?.key;active=p.active;
  if(active){selected=active.ids;modes=active.modes} board.total=p.total;board.online=p.online;
  if(changed){dropControl();freeWalk=null;home=30;centerHero();if(editor)closeDialog()}
  paintPanel();hud(true);
}
async function refresh(){
  if(busy)return;
  const before=seq;
  try{const p=await call('state');if(before===seq&&!busy)updateState(p)}
  catch(e){if(!connected)fail(e);connected=false;paintPanel();hud(true)}
}
async function readBoard(){
  if(!connected)return;
  try{board=await call('board');peers=board.peers;hud(true)}
  catch{peers=[]}
}
async function change(cmd){
  if(busy)return;
  if(cmd==='start'&&!connected){await refresh();if(!connected||active)return}
  if(cmd!=='start'&&!active)return;
  busy=true;seq++;paintPanel();
  try{
    const prior=active;
    const p=await call(cmd,cmd==='start'?{ids:selected,modes}:{key:prior.key});
    updateState(p);
    if(cmd==='finish'&&!p.active){
      chime();receipt={prize:totals(prior.amounts),rank:p.rank,tokens:p.tokens};
      if(!modal.open)showReceipt();else toast('Run complete! +'+totals(prior.amounts)+' tokens');
      readBoard()
    }
    if(cmd==='start'){closeDialog();beep(780,.13,.06);centerHero()}
    if(cmd==='cancel'){closeDialog();toast('Run canceled')}
  }catch(e){
    fail(e);finishAfter=Date.now()+4500;
    try{updateState(await call('state'))}catch{connected=false}
  }finally{busy=false;paintPanel()}
}
let cachedHud='',cachePanel='',oldIndex=0;
const avatar=id=>'<span class="avatar" style="--t:'+colors[(id+11)%10]+'"><img alt="" src="'+portrait(id,96)+'"></span>';
function hud(force=false){
  const here=zoneForX(cx);
  const key=[timeText(),day,season,night>.5,here].join('-');if(!force&&key===cachedHud)return;cachedHud=key;
  $('#clock').innerHTML=`${item(night>.5?'moon':weatherIcons[season],34)}<strong>${timeText()}</strong><span class="bar"></span><span class="date"><b>${days[day%7]}</b><small>Week ${1+Math.floor(day/7)}</small></span><span class="weather">${seasons[season]}</span>`;
  if($('#brand').dataset.here!==String(here)){$('#brand').dataset.here=String(here);$('#brand').innerHTML=logo()+'<button class="presence" data-act="map">'+ico('pin',15)+districts[here]+'</button>'}
  if(force){
    $('#wallet').innerHTML=item('coin',29)+'<b>'+(player?.tokens||0).toLocaleString('en-US')+'</b>';
    $('#sound').innerHTML=ico(sound?'audio':'mute',23);$('#sound').setAttribute('aria-pressed',String(sound));
    $('#gear').innerHTML=ico('settings',23);$('#follow').innerHTML=ico('target',20);
    const count=board.total?.toLocaleString('en-US')??'–';
    $('#profile').innerHTML=`<span class="text"><b>${playerName?escapeName(playerName):player?nameOf(player.id):'Connecting…'}</b><small><i class="dot ${connected?'':'down'}"></i>${local?'Offline':connected?board.online+' online':'Reconnecting'}<span>·</span>${count} total ${board.total===1?'player':'players'}</small></span>${avatar(playerSprite(player?.id))}`;
  }
}
function jobIcon(i,size=33){return '<span class="tile '+jobs[i].icon+'">'+item(jobs[i].icon,size)+'</span>'}
function panelRow(i,k,index){
  const j=jobs[i],done=active&&k>=0&&index>k,current=active&&k>=0&&index===k;
  const m=k>=0?modes[k]:0;
  const {seconds,amount}=k>=0&&active?{seconds:active.seconds[k],amount:active.amounts[k]}:jobTerms(i,m);
  const hint=current?'<span id="action">On the way</span>':done?'Complete':`<span class="secs">${ico('clock',13)}${seconds}s</span><span> · ${m?modeNames[m]:shortPlace[j.to]}</span>`;
  return `<button class="job ${done?'done':current?'now':''}" data-act="detail" data-i="${i}">${jobIcon(i)}<span class="text"><b>${j.name}</b><small>${hint}</small></span>${done?ico('check'):money(amount)}</button>`;
}
function summary(q){
  return `<span class="energy">${bolt} ${totals(q.modes)}/6 <span>energy</span></span><span>${ico('clock',16)} ${stamp(duration(q))}</span>${money(totals(q.amounts))}`
}
let manualCollapse=null;
function paintPanel(){
  const index=active?roundIndex(active):0;
  const compact=manualCollapse??(W<=850||H<555);
  const key=[selected.join(),modes.join(),active?.key,index,compact,busy,connected].join('-');
  if(cachePanel!==key){
    if(active&&oldIndex!==index){beep(850,.16);beep(1080,.14,.13)}
    oldIndex=index;cachePanel=key;
    panel.classList.toggle('compact',compact);panel.classList.toggle('live',!!active);
    const head=`<div class="head"><button class="fold" data-act="fold">${item('clipboard',29)}<b>${active?'On a run':'Quest queue'}</b><span class="count">${active?index+1:5}/5</span></button><button data-act="fold" class="quiet" title="${compact?'Expand':'Minimize'} quests">${ico(compact?'more':'compress',18)}</button></div>`;
    const rows=selected.map((id,k)=>panelRow(id,k,index)).join('');
    panel.innerHTML=head+(!compact?'<div class="rows">'+rows+'</div>':'')+
      (active?`<div class="missionLine"><span>${jobs[selected[index]].name}</span><b id="eta"></b></div><div class="gauge"><i></i></div><div class="pair"><button data-act="follow" class="soft">${ico('target',18)} Follow</button><button class="soft" data-act="cancel">Cancel</button></div>`:
      `<div class="summary">${summary(quote(selected,modes))}</div><div class="controls"><button class="edit" data-act="choose">${ico('pencil',16)} Plan quests</button><button class="primary" data-act="start" ${busy?'disabled':''}>${play}${busy?'Wait…':connected?'Start run':'Retry'}</button></div>`);
    adjust();
  }
  if(active){
    const q=progress(active);if($('#action'))$('#action').textContent=q.action;
    $('#eta').textContent=Math.ceil(q.limit-q.t)+'s · '+stamp(Math.ceil(Math.max(0,duration(active)-elapsed(active))))+' left';
    $('.gauge i').style.width=Math.min(100,100*q.t/q.limit)+'%';
  }
}
function tick(){
  hud();paintPanel();if(active&&elapsed(active)>=duration(active)+.08&&!busy&&Date.now()>finishAfter)change('finish');
}
function show(title,body,wide=false,icon=''){
  if(typeof kubWallet !== 'undefined') kubWallet.closePanel();
  stopInput();editor=false;modal.className='hud '+(wide?'wide':'');modal.innerHTML='<div class="title">'+icon+'<h2 id="dialogtitle">'+title+'</h2><button class="quiet" data-act="close" aria-label="Close">'+ico('close')+'</button></div>'+body;
  if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function closeDialog(){
  if(typeof kubWallet !== 'undefined') kubWallet.closePanel();
  if(playerName===null && $('#player-name-form'))savePlayerName('');
  editor=false;modal.close();if(receipt)showReceipt()
}

function savePlayerName(name){
  playerName=name;
  savePref('playerName',playerName);
  hud(true);
}

function playerNamePage(){
  const firstTime=playerName===null;
  show(firstTime?'Name your agent':'Change player name', `
    <form id="player-name-form">
      <div class="scroll player-name-fields">
        <label for="player-name">Player name</label>
        <input id="player-name" name="playerName" type="text" dir="auto" autocomplete="nickname"
          placeholder="Your name" aria-describedby="player-name-hint" maxlength="96" required autofocus>
        <small id="player-name-hint">Up to 24 characters. Saved in this browser.</small>
      </div>
      <div class="foot">
        <button type="button" class="soft" data-act="close">${firstTime?'Use agent ID':'Cancel'}</button>
        <button type="submit" class="primary">${firstTime?'Enter city':'Save name'}</button>
      </div>
    </form>`,false,item('people',29));
  const input=$('#player-name');
  input.value=playerName||'';
  input.addEventListener('input',()=>input.setCustomValidity(''));
  $('#player-name-form').addEventListener('submit',event=>{
    event.preventDefault();
    const name=input.value.normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim();
    const length=typeof Intl.Segmenter==='function'
      ? [...new Intl.Segmenter().segment(name)].length
      : [...name].length;
    if(!name || length>24){
      input.setCustomValidity(!name?'Enter a player name.':'Use 24 characters or fewer.');
      input.reportValidity();
      return;
    }
    savePlayerName(name);
    closeDialog();
  });
}
function showReceipt(){
  const {prize,rank,tokens}=receipt;receipt=null;
  show('Run complete',`<div class="scroll center"><div class="prize">${item('trophy',78)}</div><h3>All five quests complete</h3><div class="big">+${money(prize)}</div><p>${tokens} total tokens · Rank #${rank}</p></div><div class="foot"><button data-act="board" class="soft">Leaderboard</button><button data-act="choose" class="primary">Plan next run</button></div>`);
}
function choosePage(reset=true){
  if(active)return;
  if(reset){draft=[...selected];plans=Array(20).fill(0);draft.forEach((id,k)=>plans[id]=modes[k])}
  show('Choose 5 quests',`<div class="selector"><strong id="counter"></strong><button class="link" data-act="random">${ico('random',18)} Shuffle</button><button class="link" data-act="clear">Clear</button></div><small class="hint">Choose from 20 quests in play order. A sixth pick replaces your first.</small><div class="scroll grid" id="options">${jobs.map((j,i)=>`<button class="option" data-act="toggle" data-i="${i}">${jobIcon(i,29)}<span class="text"><b>${j.name}</b><small>${districtName(j.to)} · ${durations[i]}s</small></span>${money(rewards[i])}<span class="check"></span></button>`).join('')}</div><div class="foot"><span class="total"></span><button data-act="strategy" class="primary">Set strategy</button></div>`,true,item('clipboard',31));editor=true;updateOptions();
}
function updateOptions(){
  $('#counter').textContent=draft.length+' / 5';$('.total').innerHTML='Base '+stamp(totals(draft.map(i=>durations[i])))+' · '+money(totals(draft.map(i=>rewards[i])));
  modal.querySelectorAll('.option').forEach((el,i)=>{
    const k=draft.indexOf(i);
    el.setAttribute('aria-pressed',String(k>=0));el.querySelector('.check').textContent=k>=0?k+1:'';
  });
  $('[data-act="strategy"]').disabled=draft.length!==5;
}
const tactic=(job,n)=>[job.desc,job.express,job.bonus][n];
function strategyPage(single=-1){
  if(active||draft.length!==5)return;
  editing=single;
  const ids=single>=0?[single]:draft;
  const intro=single>=0?`<div class="person">${avatar(jobs[single].npc)}<div><h3>${residents[jobs[single].npc].name}</h3><small>${residents[jobs[single].npc].role}</small></div></div><p>${jobs[single].desc}</p>`:'';
  const rows=ids.map(id=>{
    const j=jobs[id];
    const options=modeNames.map((m,n)=>{
      const term=jobTerms(id,n);
      return `<button class="mode" data-act="mode" data-i="${id}" data-mode="${n}" title="${tactic(j,n)}"><b>${m}</b><span>${term.seconds}s · ${money(term.amount)}</span><small>${bolt} ${n} energy</small></button>`;
    }).join('');
    return `<div class="strategyRow"><div class="person">${jobIcon(id,28)}<span class="text"><b>${j.name}</b><small>${shortPlace[j.from]} to ${shortPlace[j.to]}</small></span></div><div class="modes">${options}</div><small class="objective" id="obj${id}"></small></div>`
  }).join('');
  show(single>=0?'Quest strategy':'Plan your run',`<div class="summary planSum"></div><div class="scroll">${intro}<div class="advice">Spend up to 6 energy per run. Express saves time. Bonus pays 40% more for an extra task.</div>${rows}</div><div class="foot"><button data-act="${single>=0?'bio':'reselect'}" data-i="${single>=0?jobs[single].npc:0}" class="soft">${single>=0?'Meet resident':'Edit queue'}</button><button class="primary" data-act="apply">Save plan</button></div>`,false,item('clipboard',30));
  editor=true;syncPlan();
}
function syncPlan(){
  const plan=quote(draft,draft.map(i=>plans[i]));
  const energy=totals(plan.modes);
  $('.planSum').innerHTML=summary(plan);
  for(const el of modal.querySelectorAll('.mode')){
    const id=Number(el.dataset.i),n=Number(el.dataset.mode);
    el.setAttribute('aria-pressed',String(plans[id]===n));
    el.disabled=energy-plans[id]+n>6;
    $('#obj'+id).textContent=tactic(jobs[id],plans[id]);
  }
}
function detailPage(i){
  if(!active&&selected.includes(i)){
    draft=selected.slice();plans=Array(20).fill(0);draft.forEach((id,k)=>plans[id]=modes[k]);return strategyPage(i)
  }
  const j=jobs[i],k=active?.ids.indexOf(i)??-1;const mode=k>=0?active.modes[k]:0;
  show(j.name,`<div class="scroll"><div class="person">${avatar(j.npc)}<div><h3>${residents[j.npc].name}</h3><span class="sub">${residents[j.npc].role}</span></div></div><p>${j.desc}</p>${mode?'<p>'+tactic(j,mode)+'</p>':''}<div class="details">${[['Start',shortPlace[j.from]],['Goal',shortPlace[j.to]],['Mode',modeNames[mode]],['Duration',(k>=0?active.seconds[k]:durations[i])+'s'],['Reward',money(k>=0?active.amounts[k]:rewards[i])]].map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')}</div></div><div class="foot"><button class="soft" data-act="bio" data-i="${j.npc}">Meet resident</button><button class="primary" data-act="${active?'follow':'choose'}">${active?'Follow agent':'Plan quests'}</button></div>`,false,item(j.icon,32))
}
function peoplePage(filter=-1){
  const list=residents.map((p,i)=>({p,i,z:placeZone(routine(i,day)[0].place)})).filter(r=>filter<0||r.z===filter);
  show('Residents · '+list.length,`<div class="intro"><select aria-label="Filter by district" id="filter"><option value="-1">All districts</option>${districts.map((s,z)=>'<option value="'+z+'" '+(filter===z?'selected':'')+'>'+s+'</option>').join('')}</select><small>Schedules change weekly</small></div><div class="scroll grid residents">${list.map(({p,i,z})=>`<button class="person option" data-act="bio" data-i="${i}">${avatar(i)}<span class="text"><b>${p.name}</b><small>${p.role} · ${districts[z]}</small></span></button>`).join('')}</div>`,true,item('people',33));
  $('#filter').onchange=e=>peoplePage(Number(e.target.value))
}
function bioPage(i,d=day){
  const n=residents[i],s=routine(i,d),slot=d===day?s.findLastIndex(e=>e.hour<=hour):-1;
  show(n.name+' · '+n.role,`<div class="scroll"><div class="person">${avatar(i)}<b>“${n.quote}”</b></div><p>${n.bio}</p><div class="calendar"><b>Week ${1+Math.floor(d/7)} · ${days[d%7]}</b><button data-act="plan" data-i="${i}" data-day="${d===day?day+7:day}" class="link">${d===day?'Next week':'Today'}</button></div><div class="agenda">${s.map((e,k)=>`<div class="${k===slot?'current':''}"><time>${pad(e.hour)}:00</time><span>${e.action}</span><small>${shortPlace[e.place]}</small></div>`).join('')}</div></div><div class="foot"><button class="soft" data-act="people">Residents</button><button data-act="find" data-i="${i}" class="primary">${ico('target',19)} Locate</button></div>`)
}
function placePage(i){
  draftMap=placeZone(i);
  const ids=jobs.map((j,k)=>j.to===i||j.from===i?k:-1).filter(k=>k>=0);
  show(places[i],`<div class="scroll"><div class="sub">${districtName(i)} · ${ids.length?'Local quests':'City landmark'}</div>${ids.map(k=>panelRow(k,selected.indexOf(k),-1)).join('')}<a class="link external" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(places[i]+' Bangkok Thailand')}" target="_blank" rel="noopener noreferrer">${ico('pin',18)} View in Google Maps</a></div><div class="foot"><button data-act="district" data-i="${draftMap}" class="soft">Map</button><button data-act="visit" data-i="${i}" class="primary">${active?'View location':'Walk here'}</button></div>`,false,ico(locationArt[i],28))
}
function mapPage(z=zoneForX(cx)){
  draftMap=z;
  const ids=places.map((_,i)=>i).filter(i=>placeZone(i)===z);
  show('Bangkok · City map',`<div class="scroll"><div class="neighborhoods">${districts.map((name,i)=>`<button data-act="district" data-i="${i}" aria-pressed="${z===i}"><img alt="" src="${scenes[i].src}"><span>${name}</span></button>`).join('')}</div><div class="mapView"><img alt="${districts[z]} map" src="${scenes[z].src}">${ids.map((i,k)=>`<button data-act="place" data-i="${i}" class="mapNumber" title="${places[i]}" style="left:${(stops[i][0]-zoneX(z))/15.36}%;top:${stops[i][1]/10.24}%;background:${colors[i]}">${k+1}</button>`).join('')}</div><div class="grid placeList">${ids.map((i,k)=>`<button data-act="place" data-i="${i}"><b style="color:${colors[i]}">${k+1}</b>${places[i]}</button>`).join('')}</div><small>Stylized city with compressed distances. Siam references include <a class="link" target="_blank" rel="noopener noreferrer" href="https://www.chula.ac.th/resources/A-Quick-Tour-of-Chulalongkorn-University-Updated-May-2023-20230719.pdf#page=56">Chula</a> and <a class="link" target="_blank" rel="noopener noreferrer" href="https://www.bacc.or.th/en/plan-your-visit/">BACC</a>.</small></div><div class="foot"><button class="soft" data-act="locals" data-i="${z}">Residents</button><button class="primary" data-act="travel" data-i="${z}">${active?'View district':'Travel here'}</button></div>`,true,item('map',33));
}
async function boardPage(){
  show(local?'Offline ranking':'Leaderboard','<div class="scroll" id="ranking">Loading scores…</div>',false,item('trophy',32));
  await refresh();await readBoard();if(!$('#ranking'))return;
  const self=player||{id:0,tokens:0,rank:0,rounds:0};
  const row=p=>`<div class="rank ${p.id===self.id?'mine':''}"><strong>${p.rank||'–'}</strong>${avatar(playerSprite(p.id))}<span>${p.id===self.id?escapeName(displayName(p.id))+' · You':nameOf(p.id)}</span><small>${p.rounds} ${p.rounds===1?'run':'runs'}</small>${money(p.tokens)}</div>`;
  $('#ranking').innerHTML=row(self)+'<div class="calendar"><b>Top players</b><small>'+(local?'This browser':board.online+' online · '+board.total+' total players')+'</small></div>'+(!connected?'<p>Unable to sync scores.</p>':board.top.length?board.top.map(row).join(''):'<p>Complete a run to claim the first spot.</p>')+'<small>Ranked by lifetime tokens. Earlier joiners win ties. Each guest profile counts as one player.</small>';
}
function kubWalletPage() {
  show('Connect wallet', `<div class="scroll wallet-panel">
    <div class="wallet-intro">
      <div class="chain-picker" role="group" aria-label="Test network">
        <button type="button" data-act="wallet-kub" aria-pressed="true">KUB Testnet</button>
        <button type="button" data-act="wallet-sol" aria-pressed="false">Solana Devnet</button>
      </div>
      <section class="wallet-qr" aria-label="WalletConnect" hidden>
        <h3 class="wallet-scan-title">Scan with KUB Wallet</h3>
        <p class="wallet-scan-guide">Open the scanner in your wallet and approve KUB Testnet.</p>
        <canvas class="wallet-code" role="img" aria-label="WalletConnect pairing QR code" hidden></canvas>
        <p class="wallet-qr-status" role="status"></p>
        <div class="wallet-qr-tools">
          <a class="link wallet-open" hidden>Open wallet on this device</a>
          <button type="button" data-act="kub-qr" class="soft" hidden>New QR code</button>
        </div>
      </section>
      <small class="wallet-online" hidden>For QR pairing, <a class="link" href="https://siam-shift-testnet.beneficialcustard64.chatgpt.site/" target="_blank" rel="noopener noreferrer">open the online game</a>.</small>
    </div>
    <div class="wallet-account" hidden>
      <div class="wallet-details"><strong class="wallet-name"></strong><span class="wallet-network"></span></div>
      <code class="wallet-address"></code>
      <div class="wallet-balance" hidden>
        <strong class="wallet-amount" aria-live="polite"></strong>
        <button type="button" data-act="kub-refresh" class="link">Refresh</button>
      </div>
      <small class="wallet-source" hidden></small>
      <div class="wallet-actions">
        <button type="button" data-act="kub-switch" class="primary">Switch to KUB Testnet</button>
        <button type="button" data-act="kub-disconnect" class="soft">Disconnect</button>
      </div>
    </div>
    <div class="wallet-status" role="status" hidden></div>
    <div class="wallet-choices wallet-actions"></div>
    <div class="wallet-guide" hidden>
      <p>You can also use a browser wallet extension with KUB Testnet support.</p>
      <a class="link" href="https://www.kubwallet.com/" target="_blank" rel="noopener noreferrer">Get KUB Wallet</a>
    </div>
    <details class="wallet-settings">
      <summary>KUB Testnet settings</summary>
      <div class="details">
        <div><span>Network</span><b>${kubTestnet.chainName}</b></div>
        <div><span>Chain ID</span><b>${Number(kubTestnet.chainId)}</b></div>
        <div><span>Currency</span><b>${kubTestnet.nativeCurrency.symbol}</b></div>
        <div><span>RPC URL</span><code>${kubTestnet.rpcUrls[0]}</code></div>
        <div><span>Explorer</span><code>${kubTestnet.blockExplorerUrls[0]}</code></div>
      </div>
    </details>
    <div class="wallet-links">
      <a class="link wallet-explorer" target="_blank" rel="noopener noreferrer" hidden>View on KUB Scan</a>
      <a class="link wallet-faucet" href="https://faucet.kubchain.com/" target="_blank" rel="noopener noreferrer">Get test tKUB</a>
    </div>
    <small class="wallet-privacy">Read-only access to your address and balance. Quest rewards stay in the game.</small>
    ${local?'':'<small class="wallet-notices"><a href="/wallet-notices" target="_blank" rel="noopener noreferrer">WalletConnect notices</a></small>'}
  </div><div class="foot"><button type="button" data-act="wallet" class="soft">Game rewards</button><button type="button" data-act="close" class="primary">Done</button></div>`, false, ico('wallet', 27));
  kubWallet.setPanel($('.wallet-panel'));
}

async function walletPage(){
  if(!player){await refresh();if(!player)return}
  show('My tokens',`<div class="scroll"><div class="person">${avatar(playerSprite(player.id))}<div><h3 class="player-display-name">${escapeName(displayName(player.id))}</h3><span class="sub">${player.rounds} runs · Rank ${player.rank||'–'}</span></div></div><div class="balance">${money(player.tokens)} tokens</div><p>${local?'Offline progress is saved in this browser only.':'Your score is saved online and linked to this browser’s cookie.'} Clearing site data can remove access to your balance.</p><small>These game points have no cash value. No transfers occur on Bitkub Chain. The JSON export is for future integration and cannot authorize a payout.</small><button class="setting inline-wallet" data-act="kub-wallet">${ico('wallet',20)} Connect wallet</button><h3 class="section">Recent rewards</h3><div id="ledger">Loading…</div></div><div class="foot"><button data-act="export" class="soft">${ico('download',17)} Export JSON</button><button data-act="board" class="primary">Leaderboard</button></div>`,false,item('coin',31));
  try{const data=await call('ledger');if($('#ledger'))$('#ledger').innerHTML=data.entries.slice(0,10).map(r=>'<div class="record"><span>'+new Date(r.finish).toLocaleString('en-GB')+'</span>'+money(r.amount)+'</div>').join('')||'<small>No rewards yet.</small>'}
  catch(e){if($('#ledger'))$('#ledger').textContent=fail(e)}
}
async function exportLedger(el){
  el.disabled=true;
  try{
    const data=await call('ledger');
    while(data.next){const more=await call('ledger?before='+data.next);data.entries.push(...more.entries);data.next=more.next}
    const content={schema:'siam-shift/rewards/2',source:local?'offline':location.origin,asset:'Agent Quests game points',onChain:false,signed:false,generatedAt:new Date().toISOString(),...data};
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(content,null,2)],{type:'application/json'}));link.download='agent-quests-'+data.id+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
  }catch(e){el.textContent=fail(e)}finally{el.disabled=false}
}
function weatherPage(){
  show('Time and seasons',`<div class="scroll"><div class="calendar"><b>${days[day%7]} · Week ${Math.floor(day/7)+1}</b><b>${timeText()}</b></div><div class="seasons">${seasons.map((s,i)=>`<button class="choice ${season===i?'on':''}" data-act="season" data-i="${i}">${item(weatherIcons[i],32)}${s}</button>`).join('')}</div><h3>Time of day</h3><div class="seasons">${['Morning','Noon','Dusk','Night'].map((s,i)=>`<button class="choice" data-act="hour" data-i="${[8,12,18,21][i]}">${s}</button>`).join('')}</div><h3>City clock speed</h3><div class="seasons">${[1,3,8].map(i=>`<button class="choice ${speed===i?'on':''}" data-act="speed" data-i="${i}">${i}×</button>`).join('')}</div><small>At 1×, a city day lasts five minutes. Seasons change daily. Your clock affects local scenery and schedules. Quests use real seconds.</small></div><div class="foot"><button class="soft" data-act="week">Skip a week</button><button class="primary" data-act="close">Done</button></div>`,false,item(weatherIcons[season],31))
}
function settingsPage(){
  const opt=(key,text,yes)=>'<button class="setting" data-act="'+key+'">'+text+'<span class="switch '+(yes?'on':'')+'">'+(yes?'On':'Off')+'</span></button>';
  show('Settings',`<div class="scroll"><button class="setting" data-act="player-name">Change player name ${ico('pencil',20)}</button>${opt('sound','Sound',sound)}${opt('markers','Place labels',markers)}${opt('particles','Weather effects',particles)}<button class="setting" data-act="weather">Time and seasons ${item(weatherIcons[season],26)}</button><button class="setting" data-act="full">Full screen ${ico('max')}</button><h3 class="section">How to play</h3><p>Pick five quests in order. Spend your six energy on faster routes or higher payouts. Tap any quest in the queue to change its strategy, then start the run. Your agent travels automatically. Complete all five to earn tokens.</p><p>Use the arrow keys or drag one finger to walk between runs. Drag with a mouse or two fingers to pan. Tap a resident to see their schedule. Open Map to travel between districts.</p><small>${local?'Your offline score stays in this browser.':'Other players see your agent number, score and current route. One browser profile counts as one player.'}</small></div><div class="foot"><button class="primary" data-act="close">Back to city</button></div>`,false,ico('settings',26))
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
  const cmd=el.dataset.act,i=Number(el.dataset.i);
  if(cmd!=='sound')beep();
  switch(cmd){
    case 'close':closeDialog();break;
    case 'fold':manualCollapse=!panel.classList.contains('compact');paintPanel();break;
    case 'in':zoomBy(1.25);break;
    case 'out':zoomBy(.8);break;
    case 'follow':if(modal.open)closeDialog();zoom=initialZoom;centerHero();break;
    case 'sound':sound=!sound;savePref('sound',sound);beep();hud(true);if(modal.open)settingsPage();break;
    case 'markers':markers=!markers;savePref('markers',markers);settingsPage();break;
    case 'particles':particles=!particles;savePref('particles',particles);settingsPage();break;
    case 'full':if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>el.textContent='Full screen unavailable');else el.textContent='Full screen unavailable';break;
    case 'settings':settingsPage();break;
    case 'player-name':playerNamePage();break;
    case 'wallet':walletPage();break;
    case 'kub-wallet':kubWalletPage();break;
    case 'wallet-sol':kubWallet.selectNetwork(true);break;
    case 'wallet-kub':kubWallet.selectNetwork(false);break;
    case 'kub-connect':kubWallet.connect(i);break;
    case 'kub-qr':kubWallet.startQR();break;
    case 'kub-switch':kubWallet.switchToKub();break;
    case 'kub-refresh':kubWallet.refresh();break;
    case 'kub-disconnect':kubWallet.disconnect();break;
    case 'export':exportLedger(el);break;
    case 'weather':weatherPage();break;
    case 'season':shiftTime(timeNow(),i);closeDialog();break;
    case 'hour':shiftTime(day*24+i,season);closeDialog();break;
    case 'speed':shiftTime(timeNow(),season,i);weatherPage();break;
    case 'week':shiftTime(timeNow()+168,(season+7)%5);closeDialog();toast('Week '+(Math.floor(day/7)+1)+' · New schedules ready');break;
    case 'board':boardPage();break;
    case 'map':mapPage();break;
    case 'district':mapPage(i);break;
    case 'locals':peoplePage(i);break;
    case 'travel':closeDialog();if(active)centerAt(...stops[hubs[i]],1);else {dropControl();home=hubs[i];freeWalk=null;hero=idle();zoom=initialZoom;centerHero()}break;
    case 'place':placePage(i);break;
    case 'visit':closeDialog();if(active)centerAt(...stops[i],1.35);else go(i);break;
    case 'people':peoplePage();break;
    case 'bio':bioPage(i);break;
    case 'plan':bioPage(i,Number(el.dataset.day));break;
    case 'find':closeDialog();if(cast[i]){centerAt(cast[i].x,cast[i].y,1.7);toast(residents[i].name+' · '+cast[i].ev.action)}break;
    case 'detail':detailPage(i);break;
    case 'choose':choosePage();break;
    case 'clear':draft=[];plans.fill(0);updateOptions();break;
    case 'random':{const all=jobs.map((_,id)=>id);draft=[];plans.fill(0);while(draft.length<5)draft.push(all.splice(Math.floor(Math.random()*all.length),1)[0]);updateOptions();break}
    case 'toggle':if(draft.includes(i)){draft=draft.filter(k=>i!==k);plans[i]=0}else if(draft.length<5)draft.push(i);else{plans[draft.shift()]=0;draft.push(i)}updateOptions();break;
    case 'strategy':strategyPage();break;
    case 'reselect':choosePage(false);break;
    case 'mode':plans[i]=Number(el.dataset.mode);syncPlan();break;
    case 'apply':if(draft.length===5&&!active&&validModes(draft.map(k=>plans[k]))){selected=draft.slice();modes=selected.map(k=>plans[k]);savePref('selected',selected);savePref('modes',modes);closeDialog();paintPanel()}break;
    case 'start':if(W<=850||H<525)manualCollapse=true;change('start');break;
    case 'cancel':show('Cancel this run?','<div class="scroll">Your agent will stop and earn no tokens for this run.</div><div class="foot"><button class="soft" data-act="abandon">Cancel run</button><button class="primary" data-act="close">Keep going</button></div>');break;
    case 'abandon':change('cancel');break;
  }
});
modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}});
document.addEventListener('keydown',e=>{
  if(modal.open)return;
  if(e.key==='+'||e.key==='=')zoomBy(1.2);if(e.key==='-')zoomBy(.83);if(e.key==='m')mapPage();if(e.key==='c')peoplePage();if(e.key==='Escape')centerHero()
});
$('#menu').innerHTML=[['map','Map','map'],['people','Residents','people'],['board','Ranks','trophy']].map(([cmd,text,icon])=>'<button class="hud" data-act="'+cmd+'">'+item(icon,30)+'<b>'+text+'</b></button>').join('');
$('#kub-wallet-button').insertAdjacentHTML('afterbegin', ico('wallet', 17));
layout();buildMarkers();updateTime();hud(true);paintPanel();requestAnimationFrame(frame);
if(playerName===null)playerNamePage();
refresh().then(readBoard);setInterval(tick,200);
setInterval(()=>{if(!document.hidden){if(!active||!connected)refresh();readBoard()}},15000);
setInterval(()=>savePref('time',timeNow()),6000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh().then(readBoard)});
