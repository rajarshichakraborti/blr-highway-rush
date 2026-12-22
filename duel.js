'use strict';
// Private invites and opt-in Quick Match. Each browser owns one car. Remote cars
// are non-contact and dead reckoned over short gaps between server updates.
const duel=(()=>{
 const endpoint=(location.hostname==='rajarshichakraborti.github.io'?'https://ring-rush-india.raj-chakraborti.chatgpt.site':'')+'/api/room';
 const team=d=>d.format==='team'||(!d.format&&d.size===4);
 const name=(i,d)=>d.players[i]?.alias|| (team(d)?(i%2?'Red ':'Blue ')+(1+(i>>1)):'Driver '+(i+1));
 const colours=['#55d8ff','#ff846c','#b4f16b','#e2a1ff','#ffdc62','#78ffde','#ffa1cd','#b1b9ff','#ffae69','#acd9b2','#f05890','#c4e4ff'];
 const lane=(state,i)=>((i%state.route.lanes)-(state.route.lanes-1)*.5)*3.65;
 const carOf=(p,d)=>cars[p?.car??d.car]||cars[d.car];
 const semi=d=>d.format==='knockout',final=d=>d.format==='final';
 const label=d=>d.quick?'Quick Match · 1 vs 1':semi(d)?'Knockout · Semi-finals':final(d)?'Knockout · Final':team(d)?'2 vs 2 · Team race':d.size===2?'1 vs 1 · Live race':d.size+'-player · Free-for-all';
 const clock=()=>Date.now();
 const errorText='Lost the connection. Retrying…';
 let session=null,requestNo=0,invite='',spectator=null;
 const chats=['','Nice pass!','Sorry!','Good race!','On your left!'];
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 // Live race rank: finishers by penalty-adjusted time, active drivers by
 // distance, then DNFs/open seats. Use the same order on every screen.
 function ranked(d,state=null){
   return d.players.map((p,i)=>({i,p:p&&state&&i===d.me&&!p.done?{...p,z:state.dist,penalty:state.hits*3+state.reds*5}:p})).sort((a,b)=>{
     const group=q=>q.p?.done?0:q.p&&!q.p.left?1:q.p?2:3;
     const diff=group(a)-group(b);if(diff)return diff;
     return a.p?.done&&b.p?.done?total(a.p)-total(b.p)||a.i-b.i:(b.p?.z||0)-(a.p?.z||0)||a.i-b.i
   })
 }
 function clockShort(seconds){const n=Math.max(0,Math.floor(seconds));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 function elapsed(d,p,now){return Math.max(0,(now-d.start)/1000)+(Number(p.penalty)||0)}
 function compactBoard(d,state,now){
   // For a crowded mobile HUD pin the leader and the cars either side
   // of you. All positions are still available on the live map.
   const compact=d.size>8||d.size>4&&typeof innerHeight==='number'&&(innerHeight<850||innerWidth<650);
   const order=ranked(d,state),self=order.findIndex(row=>row.i===d.me);
   return '<div class="liveBoardHeading"><b>Live standings</b><span>Time incl. penalties</span></div>'+order.map(({p,i},k)=>{
     if(compact&&k&&Math.abs(k-self)>1)return '';
     if(!p)return '';
     const t=p.left&&!p.done?'DNF':p.done?raceTime(total(p)):clockShort(d.start?elapsed(d,p,now):0);
     return '<div class="liveBoardRow '+(i===d.me?'isMe':'')+'" style="--driver:'+(team(d)?i%2?'#ff7781':'#5aeaff':colours[i])+'"><b>'+ (k+1)+'</b><i></i><span>'+esc(name(i,d))+(i===d.me?' · You':'')+'</span><em>'+t+'</em></div>'
   }).join('')
 }
 // Equal adjusted times break in starting order, as on the server.
 function winner(d,i){
   const a=d.players[i],b=d.players[i+1];
   if(!(a?.done||a?.left)||!(b?.done||b?.left)||(!a.done&&!b.done))return -1;
   return !b.done||a.done&&total(a)<=total(b)?i:i+1
 }
 function bracket(d){
   const names=(i)=>esc(d.players[i]?name(i,d):'Seat '+(i+1));
   return '<div class="cupPairs"><div class="region">'+(final(d)?'Final':'Semi-finals · winners advance')+'</div>'+
     (final(d)?[0]:[0,2]).map(i=>{
       const w=winner(d,i);
       return '<div>'+names(i)+' vs '+names(i+1)+(w<0?'':'<b>'+ (final(d)?'Champion · ':'Through · ')+names(w)+'</b>')+'</div>'
     }).join('')+'<small>Lowest adjusted time wins. Exact ties go to the earlier grid slot.</small></div>'
 }
 function awards(d){
   const finishers=ranked(d).filter(({p})=>p?.done);
   if(!finishers.length)return [];
   const list=[],add=(title,row)=>list.push({title,name:name(row.i,d)});
   const most=key=>finishers.reduce((best,r)=>(r.p[key]||0)>(best.p[key]||0)?r:best);
   const clean=finishers.find(({p})=>!p.damage&&!p.penalty);
   if(final(d))add('Knockout champion',finishers[0]);
   else add('Office Schumacher',finishers[0]);
   if(clean)add('Cleanest driver',clean);
   const dents=most('damage'),reds=most('reds');
   if(dents.p.damage>0)add('Most expensive accident',dents);
   const survivor=finishers.find(({p})=>p.busHit);
   if(survivor){
     const city=routes[d.track]?.city;
     add(city==='Bengaluru'?'BMTC survivor':city==='Delhi'?'DTC survivor':'City bus survivor',survivor)
   }
   if(reds.p.reds>0)add('Signal jumper',reds);
   return list
 }
 function socialHTML(board,replay){
   if(!board)return '';
   return '<div class="rushAwards">'+board.awards.map(a=>'<div><span>'+esc(a.title)+'</span><b>'+esc(a.name)+'</b></div>').join('')+'</div>'+
     (board.highlights.length?'<details class="raceMoments"><summary>Your race highlights</summary>'+board.highlights.map(h=>'<p>'+esc(h)+'</p>').join('')+'</details>':'')+
     (replay?btn('crewShare','Share my ghost race')+'<p class="note">Friends can race a replay of your driving line. Names, plates and private invites stay out of the link.</p>':'')+
     btn('shareBoard','Share result')+'<textarea id="boardCopy" class="roomLink" rows="6" aria-label="Race result" hidden readonly></textarea>'
 }
 function summaryText(b){
   return ['Highway Rush · '+b.city+' · '+b.route,b.outcome,...b.results.map((p,i)=>(i+1)+'. '+p.name+' · '+p.car+' · '+(Number.isFinite(p.seconds)?raceTime(p.seconds):'DNF')),
     ...b.awards.map(a=>a.title+' · '+a.name),...b.highlights].filter(Boolean).join('\n')
 }
 async function shareBoard(s){
   const text=summaryText(s.board);
   if(navigator.share)try{await navigator.share({title:'Highway Rush',text});return}catch(e){if(e.name==='AbortError')return}
   if(session!==s)return;
   try{await navigator.clipboard.writeText(text);if(session===s)$('[data-cmd=shareBoard]').textContent='Result copied ✓'}
   catch{const node=$('#boardCopy');if(session===s&&node){node.value=text;node.hidden=false;node.focus();node.select()}}
 }
 function rivalries(records){
   const rivals=new Map();
   for(const r of records){
     const me=r.results.find(p=>p.me);
     if(!Number.isFinite(me?.seconds)||r.setup?.format==='team')continue;
     for(const p of r.results){
       if(p.me||p.bot||!Number.isFinite(p.seconds)||!p.name||/^Driver (?:[1-9]|1[0-2])$/.test(p.name)||p.name===me.name)continue;
       if(semi(r.setup||{})&&p.slot!==(me.slot^1))continue;
       const q=rivals.get(p.name)||{wins:0,losses:0,ties:0};
       q[me.seconds===p.seconds?'ties':me.seconds<p.seconds?'wins':'losses']++;
       rivals.set(p.name,q)
     }
   }
   if(!rivals.size)return '';
   return '<details class="raceMoments"><summary>Recent rivalries · '+rivals.size+'</summary><p class="note">Individual finishes by nickname on this device. Identical nicknames count together.</p>'+
     Array.from(rivals,([n,q])=>'<div class="lineItem"><span>'+esc(n)+'</span><b>'+q.wins+' W · '+q.losses+' L · '+q.ties+' D</b></div>').join('')+'</details>'
 }
 const historyKey='multiplayerBoardsV1';
 // Keep only public race settings, the local driver's slot and displayed
 // standings. A repeat creates a fresh room. Neither the old invite nor the
 // player's credential ever enters the saved result or shared summary.
 function recent(){
   const list=storage.get(historyKey,[]);
   return Array.isArray(list)?list.filter(v=>v&&Array.isArray(v.results)).slice(0,12):[]
 }
 function setupOf(d){
   return {track:d.track,car:d.self.car??d.car,reverse:!!d.reverse,hour:d.hour,rain:!!d.rain,contact:!!d.contact,size:d.size,format:semi(d)?'knockout':final(d)?'final':team(d)?'team':'individual'}
 }
 function validSetup(t){
   return t&&Number.isInteger(t.track)&&routes[t.track]&&Number.isInteger(t.car)&&cars[t.car]&&Number.isInteger(t.hour)&&t.hour>=0&&t.hour<24&&
     Number.isInteger(t.size)&&t.size>=2&&t.size<=12&&(t.format==='individual'||t.size===4&&(t.format==='team'||semi(t)))&&['rain','reverse','contact'].every(k=>typeof t[k]==='boolean')
 }
 function bestTime(setup,records){
   const times=records.filter(r=>r.setup&&Object.keys(setup).every(k=>r.setup[k]===setup[k])).map(r=>r.results.find(p=>p.me)?.seconds).filter(t=>Number.isFinite(t)&&t>0);
   return times.length?Math.min(...times):null
 }
 function compare(previous,seconds){
   if(!Number.isFinite(seconds))return '';
   if(!previous)return 'First time on this setup';
   const gap=Math.round(seconds*100)-Math.round(previous*100);
   return !gap?'Matched your recent best':(Math.abs(gap)/100).toFixed(2)+'s '+(gap<0?'faster than':'off')+' your recent best'
 }
 function rememberBoard(s){
   const d=s.d;if(!s.complete||s.savedBoard)return;s.savedBoard=true;
   const id=d.start+'-'+(d.round||1),records=recent().filter(x=>x.id!==id),setup=setupOf(d);
   const results=ranked(d).filter(({p})=>p).map(({p,i})=>({slot:i,name:name(i,d),car:carOf(p,d).name,seconds:p.done?total(p):null,bot:!!p.bot,me:i===d.me}));
   const seconds=results.find(p=>p.me)?.seconds;
   const comparison=compare(bestTime(setup,records),seconds);
   const highlights=(s.moments||[]).slice(-4);
   const close=results.filter(p=>!p.me&&Number.isFinite(p.seconds)&&(!semi(d)||p.slot===(d.me^1))).sort((a,b)=>Math.abs(a.seconds-seconds)-Math.abs(b.seconds-seconds))[0];
   if(close&&Number.isFinite(seconds)&&Math.abs(seconds-close.seconds)<1)highlights.push('Photo finish · '+Math.abs(seconds-close.seconds).toFixed(2)+'s gap to '+close.name);
   const outcome=semi(d)?'Finalists · '+[0,2].map(i=>winner(d,i)<0?'No finisher':name(winner(d,i),d)).join(' / '):final(d)?'Champion · '+name(winner(d,0),d):team(d)?'Teams · '+['Blue','Red'].map((t,i)=>{
     const pair=results.filter(p=>p.slot%2===i);
     return t+' '+(pair.every(p=>Number.isFinite(p.seconds))?raceTime(pair[0].seconds+pair[1].seconds):'DNF')
   }).join(' / '):'Round '+(d.round||1);
   s.board={id,highlights,outcome,awards:awards(d),date:Date.now(),route:routes[d.track]?.name||'Race',city:routes[d.track]?.city||'',round:d.round||1,setup,results,comparison};
   storage.set(historyKey,[s.board,...records].slice(0,12));
   if(typeof crew59!=='undefined')crew59.save(s.board,s.replay)
 }
 function lastSetup(){
   const t=recent().find(r=>validSetup(r.setup))?.setup;
   return t&&{track:t.track,car:t.car,reverse:t.reverse,hour:t.hour,rain:t.rain,contact:t.contact,size:t.size,format:t.format}
 }
 function lastButton(){
   const t=lastSetup();if(!t)return '';
   return '<button class="lastRoom" data-cmd="repeatRoom"><span>Host last setup<small>'+esc(routes[t.track].name)+' · '+(semi(t)?'Knockout':team(t)?'2 vs 2':t.size+' drivers')+' · '+(t.contact?'Contact on':'Ghost')+'</small></span>'+icon('next')+'</button>'
 }
 function pastRaces(){
   const records=recent();
   panel='multiHistory';
   sheet('Multiplayer race results',lastButton()+rivalries(records)+(records.length?records.map(r=>'<div class="historyRace"><div class="region">'+esc(r.city)+' · Round '+Number(r.round||1)+'</div><b>'+esc(r.route)+'</b>'+
     (r.outcome?'<small class="recentGap">'+esc(r.outcome)+'</small>':'')+
     (r.comparison?'<small class="recentGap">'+esc(r.comparison)+'</small>':'')+
     r.results.map((p,i)=>'<div class="lineItem"><span>'+String(i+1)+'. '+esc(p.name)+(p.me?' · You':p.bot?' · Bot':'')+'<small>'+esc(p.car)+'</small></span><strong>'+(Number.isFinite(p.seconds)?raceTime(p.seconds):'DNF')+'</strong></div>').join('')+'</div>').join(''):'<p>Finish a live race to see your standings and compare runs on the same setup.</p>')+
     '<p class="note">The last 12 races stay on this device. Comparisons use the same route, direction, car, conditions and race format.</p>'+btn('newRoom','New multiplayer race',true)+btn('close','Done'))
 }
 function parseInvite(value){
   let id=String(value||'').trim();
   if(!/^[a-f0-9]{32}$/i.test(id)){
     try{const url=new URL(id);if(!['http:','https:'].includes(url.protocol))return '';id=url.searchParams.get('room')||''}catch{return ''}
   }
   return /^[a-f0-9]{32}$/i.test(id)?id.toLowerCase():''
 }
 function pasteInvite(){
   panel='invite';
   sheet('Join a race','<label class="roomCarSelect">Private room link or code<input id="pasteRoom" maxlength="512" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste your friend’s invite"></label><p class="note" id="pasteInfo" role="status">Check the invite before joining. You can also watch without taking a seat.</p>'+btn('openInvite','Continue',true)+btn('online','Back to multiplayer'))
   const input=$('#pasteRoom');input.focus();
   input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();action('openInvite')}})
 }
 const aliasOf=v=>String(v||'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,18);
 const series=d=>d.players.map((p,i)=>({i,score:(d.series?.[i]||0)+(p?.done&&d.players.every(q=>q?.done)?d.size-d.players.filter(q=>q&&total(q)<total(p)).length:0)})).sort((a,b)=>b.score-a.score);
 function seriesHTML(d){if(semi(d)||final(d))return bracket(d);return '<div class="region">Office cup · Round '+(d.round||1)+'</div>'+series(d).map(({i,score})=>'<div class="lineItem"><span>'+esc(name(i,d))+'</span><b>'+score+' pts</b></div>').join('')}

 function boot(id){
   if(!/^[a-f0-9]{32}$/.test(id))return failed('This invite looks incomplete.');
   invite=id;panel='invite';
   sheet('Race your friends','<div class="region">Invite only · Live multiplayer</div><p>Join to see the route, team and car. The countdown starts when everyone taps Ready.</p><p class="note">Your game position, score and race time are shared with this room. Your car colours and nickname are visible. Your account and number plate stay private.</p>'+btn('joinRace','Join race',true)+btn('watchRace','Watch live · spectator')+btn('close','Back to garage'))
 }
 function clearURL(){
   if(new URL(location.href).searchParams.has('room'))window.history.replaceState(null,'',location.pathname)
 }
 function failed(reason,canWatch=false){
   panel='invite';sheet('Race unavailable','<p id="roomError"></p>'+(canWatch?btn('watchRace','Watch as spectator'):'')+btn('online','Create another race',true)+btn('close','Back to garage'));$('#roomError').textContent=reason
 }
 async function call(body,keep=false){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
   try{
     const res=await fetch(endpoint,{method:'POST',cache:'no-store',credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'no-referrer',keepalive:keep,body:JSON.stringify(body),signal:controller.signal});
     const data=await res.json();
     if(!res.ok)throw Object.assign(new Error(data.error||'Could not open this race.'),{permanent:res.status<500&&res.status!==429});
     if(!data.players||(body.op!=='watch'&&!(body.op==='advance'&&data.me===-1)&&!data.self)||!routes[data.track]||!cars[data.car])throw Error('Room not available.');
     return data
   }finally{clearTimeout(timer)}
 }
 function quickPrompt(){
   panel='invite';
   sheet('Quick Match','<div class="region">1 vs 1 · Live online</div>'+
     '<p>Race the next available driver. The route and stock car rotate every 15 minutes. No contact between cars.</p>'+
     '<p class="note">Your rival sees your position, time, penalties and score. Your account, nickname, plate and custom paint stay private. No spectators or chat.</p>'+
     '<p class="matchTip">The countdown starts automatically. Hold ↑ or Accelerator at GO.</p>'+
     btn('findRival','Find a rival',true)+btn('online','Back to multiplayer'))
 }
 function quickFallback(message){
   panel='invite';
   sheet('Quick Match','<p id="quickStatus" role="status"></p>'+
     btn('quickMatch','Search again',true)+btn('quickSolo','Solo race setup')+btn('online','Private rooms'));
   $('#quickStatus').textContent=message
 }
 function quickLobby(s){
   const d=s.d,r=runRoute(d.track,false,null,d.reverse),c=cars[d.car];
   panel='waiting';
   sheet('Quick Match','<div class="inviteSummary"><img alt="" src="art/'+(c.sprite||c.id)+'.webp"><div><b>'+esc(r.name)+'</b>'+
     '<small>'+esc(c.name)+' · Stock · '+kmLabel(d.metres/1000)+'</small></div></div>'+
     '<p class="connect" role="status" id="roomInfo"></p>'+
     '<p class="matchTip">Hold ↑ or Accelerator at GO. Use ← → or drag to steer. Hits add 3s and red lights add 5s.</p>'+
     btn('backLobby','Cancel search')+btn('quickSolo','Solo race setup'),false);
   const tick=()=>{
     if(session!==s||s.started)return;
     if(document.hidden){leave();quickFallback('Search cancelled when you left the game.');return}
     const left=Math.ceil(((s.d.joined?s.matchedUntil:s.d.queueUntil)-clock()-s.offset)/1000);
     if(left<=0){leave();quickFallback(s.d.joined?'The other driver didn’t reach the grid.':'No driver joined this time.');return}
     const status=$('#roomInfo');
     if(status)status.textContent=s.d.joined?'Rival found · Connecting to the grid…':'Finding a live rival… '+Math.min(26,left)+'s';
   };
   s.clock=setInterval(tick,500);tick()
 }
 function create(size,reverse,format){return enter({op:'create',size,format,reverse,car:ci,track:ri,hour:gameHour(),rain:!!prefs.rain,contact:prefs.roomContact==='on'})}
 async function enter(body,instant=false,received=null){
   const ticket=++requestNo;
   clearURL();
   panel='waiting';sheet('Connecting…','<p>Setting up the starting grid.</p>'+btn('close','Cancel'));
   const at=clock();
   try{
     const d=received||await call(body);
     if(ticket!==requestNo){call({op:'leave',room:d.room,token:d.token},true).catch(()=>{});return}
     const lastCar=body.op==='join'?storage.get('roomLastCar',null):null;
     const s=session={room:d.room,token:d.token,ready:instant,moments:[],alias:d.quick?'':d.self.alias||aliasOf(storage.get('roomAlias','')),carChoice:Number.isInteger(lastCar)&&cars[lastCar]?lastCar:d.self.car??d.car,d,net:clock(),offset:d.now-(at+clock())/2,peers:[],busy:false};
     if(d.quick){
       s.matchedUntil=d.now+18000;
       quickLobby(s);schedule(s,0);return
     }
     const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('room',d.room);s.url=u.href;s.ping=clock()-at;
     lobby(s);schedule(s,instant?0:550)
   }catch(e){
     if(ticket!==requestNo)return;
     if(body.op==='quick'){if(session?.d.quick)leave();quickFallback(e.permanent?e.message:'Could not reach the live queue. Try again in a moment.');return}
     failed(e.permanent?e.message:'Cannot reach the race server. Try the public game link again.',body.op==='join'&&e.permanent)
   }
 }
 function lobby(s){
   const d=s.d,r=runRoute(d.track,false,null,d.reverse),c=cars[s.carChoice];
   const options=cars.map((v,i)=>({v,i}));
   panel='waiting';
   sheet('Round '+(d.round||1)+' · '+label(d),
     '<div class="inviteSummary"><img id="roomCarImage" src="art/'+(c.sprite||c.id)+'.webp" alt=""><div><b>'+r.stops[0]+' → '+(r.loop?r.stops[1]:r.stops.at(-1))+'</b><small><span id="roomCarName">'+c.name+'</span> · Stock · '+kmLabel(r.km)+'<br>'+fmt(d.hour)+':00 · '+(d.rain?'Monsoon':'Dry')+' · '+directionLabel(r,d.reverse)+'</small></div></div>'+
     '<div id="sharing"><div class="teamModes">'+btn('copyRoom','Copy room link')+btn('sendRoom','Share invite')+'</div><input type="text" id="inviteUrl" class="roomLink" readonly hidden aria-label="Room link"></div>'+
     '<p class="connect" role="status" id="roomInfo"></p>'+
     '<div class="pitOptions"><label class="roomCarSelect">Driver name<input id="roomAlias" maxlength="18" autocomplete="nickname" placeholder="Your display name"></label><label class="roomCarSelect">Your race car<select id="roomCar" aria-label="Your race car">'+options.map(({v,i})=>'<option value="'+i+'"'+(s.carChoice===i?' selected':'')+'>'+v.name+' · '+v.engine+'</option>').join('')+'</select></label></div>'+
     '<div id="seats"'+(d.size>8?' class="largeGrid" tabindex="0" aria-label="Driver list"':'')+'></div>'+btn('ready','Ready',true)+
     (d.me===0?'<button class="secondary" data-cmd="fillBots" id="fillBots">Fill vacant seats with pace bots</button>':'')+
     '<div id="cupLobby"></div><div class="raceLinkStatus"><span id="raceLinkLabel">Network</span><strong id="racePing">Connecting</strong></div>'+
     '<details class="roomRules"><summary>'+(d.contact?'Contact on':'Ghost racing')+' · How to race</summary><p class="matchTip">Choose any stock car for free, then tap Ready. At GO, hold Accelerator or ↑. Drag the joystick or use ← → to steer. '+(d.contact?'Contact can damage both cars.':'Rival cars can pass through each other.')+' Traffic can damage your car. The clock keeps running during pauses. Hits add 3s and red lights add 5s. Lowest '+(team(d)?'combined team ':'')+'time wins. Arcade points are separate.</p></details>'+
     btn('backLobby','Leave room · Back'),false);
   $('#inviteUrl').value=s.url;
   $('#roomAlias').value=s.alias;$('#roomAlias').addEventListener('input',e=>{s.alias=aliasOf(e.target.value);storage.set('roomAlias',s.alias);schedule(s,0)});
   $('#roomCar').addEventListener('change',e=>{if(s.ready)return;s.carChoice=Number(e.target.value);const v=cars[s.carChoice];$('#roomCarImage').src='art/'+(v.sprite||v.id)+'.webp';$('#roomCarName').textContent=v.name;schedule(s,0)});
   drawLobby(s)
 }
 function seats(d,finish=false){
   const list=finish?ranked(d):d.players.map((p,i)=>({p,i}));
   return list.map(({p,i},k)=>'<div class="pitRow '+(team(d)?i%2?'red':'blue':'individual')+'"><em>'+(finish?(k+1)+'. ':'')+(Number.isInteger(p?.paint)?'<i class="crewSwatch" style="background:#'+p.paint.toString(16).padStart(6,'0')+'"></i>':'')+esc(name(i,d))+(i===d.me?' · You':'')+'</em><span>'+
    (!p?'Open seat':p.pending?'Awaiting reply':p.left&&!p.done?'Left':finish?esc(carOf(p,d).name)+' · +'+p.penalty+'s · '+(p.damage||0)+'% damage':esc(carOf(p,d).name)+' · '+(p.ready?'Ready':'Joined'))+'</span><b>'+
    (finish?(p?.done?raceTime(total(p)):p?.left?'DNF':p?clockShort(elapsed(d,p,d.now))+' · '+Math.floor(100*p.z/d.metres)+'%':'–'):(p?.ready?'✓':'–'))+'</b></div>').join('')
 }
 function drawLobby(s){
   const d=s.d;
   if(!$('#seats')||panel!=='waiting')return;
   const list=seats(d);if(s.list!==list){$('#seats').innerHTML=list;s.list=list}
   $('#sharing').hidden=false;const ping=$('#racePing');if(ping)ping.textContent=s.ping>800?'High latency · '+Math.round(s.ping)+' ms':Math.round(s.ping||0)+' ms · Connected';
   const n=d.players.filter(p=>!p||p.pending).length;
   const fill=$('#fillBots');if(fill)fill.hidden=d.joined||d.rematch;
   const cup=$('#cupLobby');if(cup&&(d.round>1||semi(d)))cup.innerHTML=seriesHTML(d);
   const waiting=d.players.filter(p=>p&&!p.pending&&!p.ready).length;
   const tip=n&&final(d)?'Waiting for the other finalist…':n&&d.rematch?'Waiting for '+n+' to accept the rematch.':n?(d.size-n)+'/'+d.size+' joined · invite '+n+' more '+(n===1?'driver':'drivers'):s.ready?(waiting?'Waiting for '+waiting+' to tap Ready…':'Starting together…'):'Grid full · pick your car and tap Ready';
   if($('#roomInfo').textContent!==tip)$('#roomInfo').textContent=tip;
   $('[data-cmd=sendRoom]').textContent=n&&!d.rematch?'Share invite':'Invite spectators';
   const b=$('[data-cmd=ready]');b.disabled=s.ready;$('#roomAlias').disabled=s.ready;const choose=$('#roomCar');if(choose)choose.disabled=s.ready;b.textContent=s.ready?'Ready ✓':'Ready'
 }
 function schedule(s,ms){
   if(session!==s||s.complete)return;
   clearTimeout(s.timer);s.timer=setTimeout(()=>sync(s),ms)
 }
 const penalty=state=>state.hits*3+state.reds*5;
 async function sync(s){
   if(session!==s||s.busy||s.complete)return;
   s.busy=true;
   const at=clock(),go=s.started&&g?.multi,done=!!s.done,chat=s.chat||0;
   try{
     // Paint and stripe are the only cosmetic data shared with the grid.
     const look=!s.d.quick&&!go&&typeof garage57!=='undefined'?garage57.look(cars[s.carChoice]):null;
     const d=await call({op:'sync',...(look?{paint:look.paint,stripe:look.stripe}:{}),room:s.room,token:s.token,ready:s.ready&&(!s.d.quick||s.d.joined),...(s.d.quick?{}:{alias:s.alias,chat,car:s.carChoice}),...(go?{
       z:done?g.route.length:Math.floor(g.dist*100)/100,x:+g.x.toFixed(3),v:+g.v.toFixed(1),penalty:penalty(g),reds:g.reds,busHit:!!s.busHit,points:gamePoints(g),damage:Math.round(g.damage?.total||0),done
     }:{})});
     if(session!==s)return;
     const rtt=clock()-at;s.ping=s.ping==null?rtt:s.ping*.72+rtt*.28;
     if(!s.started&&(!s.rtt||rtt<s.rtt)){s.offset=d.now-at-rtt*.5;s.rtt=rtt}
     if(d.quick&&d.joined&&!s.d.joined)s.matchedUntil=d.now+18000;
     s.d=d;s.net=clock();if(s.chat===chat)s.chat=0;
     if(go&&!done&&d.self.impact>(s.impact||0)){
       s.impact=d.self.impact;
       const loss=d.self.impactLoss||0;
       const old=g.damage.total;
       g.v=Math.max(0,g.v-loss);g.hits++;g.inv=.5;g.flash=.65;g.charge=Math.max(0,g.charge-.15);
       collisionDamage.add(g,{zone:'front',loss,mass:1600});
       g.damage.total=Math.max(old,g.damage.total,d.self.damage);
       message('Rival contact · shared damage','hit',1.5);sound.tick(110,.25,'triangle',.25,70);
     }
     if(go&&!done&&g.damage.total<d.self.damage)g.damage.total=d.self.damage;

     if(!s.started){
       if(d.left){leave();if(d.quick){quickFallback('The other driver left the grid.');return}failed('A driver left the grid. Invite your friends to a new race.');return}
       if(d.start&&d.joined&&s.ready)launch(s);
       else if(!d.quick)drawLobby(s)
     }else if(s.done&&d.self.done)result(s)
   }catch(e){
     if(session!==s)return;
     if(e.permanent){
       if(!s.started&&s.d.quick){leave();quickFallback('The live grid closed. Try another match.');return}
       if(s.started){stopLoop();release();quit()}else leave();
       failed(e.message);return
     }
     const info=$('#roomInfo');if(info)info.textContent=errorText
   }finally{
     s.busy=false;
     schedule(s,s.done&&!done?0:clock()-s.net>3500?2200:s.done||!s.started?1050:Math.max(160,Math.max(280,Math.min(620,s.ping*1.15))-(clock()-at)))
   }
 }
 function launch(s){
   const d=s.d;
   s.original={ri,ci,tune,dealerPref,prefs:{...prefs}};
   clearInterval(s.clock);
   if(!d.quick)storage.set('roomLastCar',d.self.car??d.car);
   s.started=true;ci=d.self.car??d.car;ri=d.track;tune=0;
   Object.assign(prefs,{hour:d.hour,light:'clock',density:'normal',job:null,rain:+d.rain,drive:1,longDrive:false,autoGas:0,section:null,reverse:d.reverse,opponent:'solo'});
   start()
 }
 function bind(state){
   if(!session?.started)return;
   const s=session,d=s.d;
   state.multi=true;state.contactMode=!!d.contact;state.x=lane(state,d.me);$('#quickChat').hidden=!!d.quick;$('#roomChat').hidden=true;state.wait=Math.max(.01,delay());
   $('#driveMode').hidden=true;
   s.peers=d.players.map((_,i)=>i===d.me?null:{i,tag:name(i,d).toUpperCase()+' · '+carOf(d.players[i],d).name.toUpperCase(),paint:d.players[i].paint??null,stripe:d.players[i].stripe??null,colour:team(d)?(i%2?'#ff7781':'#5aeaff'):colours[i],rival:true,road:true,car:carOf(d.players[i],d),art:art((carOf(d.players[i],d).sprite||carOf(d.players[i],d).id)+'-r'),w:carOf(d.players[i],d).width,x:lane(state,i),z:4.9+i*.9,v:0,finishTime:0,hidden:false}).filter(Boolean);
   if(typeof ghostTape!=='undefined')ghostTape.record(state);
   state.rival=s.peers[0];state.extraRivals=s.peers.slice(1);$('#liveRivals').hidden=false;$('#race').classList.add('multiRace')
 }
 function delay(){return (session.d.start-clock()-session.offset)/1000}
 function step(state,dt){
   if(typeof ghostTape!=='undefined'&&!state.awaitThrottle)ghostTape.record(state);
   const s=session;
   const note=text=>{
     s.moments.push(clockShort(state.time)+' · '+text);
     if(s.moments.length>4)s.moments.shift()
   };
   if(state.hits>(s.hits||0)){
     const bus=state.traffic?.some(t=>t.type==='bus'&&t.hit&&Math.abs(t.z-state.dist)<12);
     if(bus)s.busHit=true;
     note(bus?'Bus impact · +3s':'Impact · +3s')
   }
   s.hits=state.hits;
   for(const o of s.peers){
     const p=s.d.players[o.i],age=(clock()+s.offset-p.at)/1000;
     const wear=Math.max(0,Math.min(100,p.damage||0));o.damage={total:wear,front:0,left:0,right:0,rear:wear*.65};
     o.hidden=p.left||age>4||p.done;
     o.finishTime=p.finish;
     if(o.hidden)continue;
     const gap=p.z-state.dist;
     if(gap>6)o.wasAhead=true;
     if(o.wasAhead&&gap<-4&&state.dist>40){note('Passed '+name(o.i,s.d)+' at '+Math.round(state.v)+' km/h');o.wasAhead=false}
     o.realZ=p.z;
     const real=Math.min(state.route.length-.01,p.z+p.v/3.6*clamp(age,0,.65));
     // Display the starting grid even before the first packet has speed.
     // Ghosts sharing a lane near the player get a small visual-only offset.
     const px=p.bot?lane(state,o.i):p.z>0?p.x:lane(state,o.i);
     const launchOffset=Math.max(0,1-p.z/30)*(5+o.i*1.15);
     const overlap=Math.abs(px-state.x)<state.car.width*.84&&Math.abs(real-state.dist)<5;
     const target=Math.min(state.route.length-.01,overlap&&(!s.d.contact||p.bot)?Math.max(real+launchOffset,state.dist+5.2+o.i*.7):real+launchOffset);
     const t=Math.abs(target-o.z)>36?1:1-Math.exp(-9*dt);
     o.z+=(target-o.z)*t;o.x+=(px-o.x)*(1-Math.exp(-11*dt));o.v+=(p.v-o.v)*(1-Math.exp(-8*dt))
   }
 }
 function hud(state){
   const s=session,d=s.d,tag=$('#position'),mark=$('#rivalMark');
   tag.hidden=false;
   const others=s.peers.filter(o=>!d.players[o.i].left||d.players[o.i].done);
   const n=ranked(d,state).findIndex(x=>x.i===d.me)+1;
   tag.classList.toggle('leading',n===1);
   $('#position strong').textContent=n+' / '+d.size;
   $('#position span').textContent=semi(d)?'vs '+name(d.me^1,d):name(d.me,d);
   const lead=semi(d)?others.find(o=>o.i===(d.me^1)):others.sort((a,b)=>d.players[b.i].z-d.players[a.i].z)[0];
   const now=clock()+s.offset,live=$('#liveRivals'),ribbon=compactBoard(d,state,now);
   if(live.dataset.stamp!==ribbon){live.dataset.stamp=ribbon;live.innerHTML=ribbon}

   $('#position b').textContent=clock()-s.net>3500?'Reconnecting':d.left?'Driver left':!lead?'Solo':lead.finishTime?'Rival finished':formatDistance(Math.abs(state.dist-d.players[lead.i].z))+(state.dist>=d.players[lead.i].z?' ahead':' back');
   mark.hidden=!lead;if(lead)mark.style.left=clamp(d.players[lead.i].z/d.metres*100,0,100)+'%';
   const latest=d.players.map((p,i)=>({p,i})).filter(({p,i})=>p&&i!==d.me&&p.chat&&d.now-p.chatAt<3500).sort((a,b)=>b.p.chatAt-a.p.chatAt)[0];
   const bubble=$('#roomChat');bubble.hidden=!latest;if(latest)bubble.textContent=name(latest.i,d)+': '+chats[latest.p.chat];
   $('#clock').textContent=raceTime(Math.max(0,-delay())+penalty(state))
 }
 const total=p=>Math.max(0,p.finish+p.penalty);
 function result(s){
   const d=s.d;
   const sums=[0,0],missing=[false,false];
   d.players.forEach((p,i)=>{sums[i%2]+=total(p);if(!p.done)missing[i%2]=true});
   s.complete=d.players.every(p=>p.done||p.left);if(s.complete)rememberBoard(s);
   const margin=sums[0]-sums[1];
   let title=!s.complete?'Across the line':missing.some(Boolean)?'Race incomplete':Math.abs(margin)<.01?'Dead heat':(margin<0?'Blue':'Red')+' wins!';
   let summary=!s.complete?'Waiting for the remaining drivers…':missing.some(Boolean)?'A driver left before finishing.':d.size===4?'Combined time · Blue '+raceTime(sums[0])+' / Red '+raceTime(sums[1]):'Margin · '+Math.abs(margin).toFixed(2)+'s';
   if(!team(d)&&s.complete){
     const ranked=d.players.map((p,i)=>({p,i})).filter(({p})=>p.done).sort((a,b)=>total(a.p)-total(b.p));
     const tied=ranked.length>1&&total(ranked[0].p)===total(ranked[1].p);
     title=tied?'Dead heat':ranked.length?(ranked[0].i===d.me?'You win!':name(ranked[0].i,d)+' wins!'):'Race incomplete';
     const closest=ranked.find(q=>q.i!==d.me);
     const gap=closest?total(d.self)-total(closest.p):0;
     summary=!closest?'Only finisher':gap===0?'Level with '+name(closest.i,d):Math.abs(gap).toFixed(2)+'s '+(gap<0?'ahead of ':'behind ')+name(closest.i,d);
   }
   const through=semi(d)&&[0,2].every(i=>winner(d,i)>=0);
   if(semi(d)&&s.complete){
     title=!through?'Bracket incomplete':winner(d,d.me&2)===d.me?'You made the final!':'Eliminated · Semi-final';
     summary=through?s.board.outcome:'Both pairs need a finisher.'
   }
   if(final(d)&&s.complete)title=winner(d,0)===d.me?'Knockout champion!':name(winner(d,0),d)+' wins the cup!';
   const rematch=s.complete&&(semi(d)?through:!d.left&&!final(d));
   const comparison=s.board?.comparison||'';
   const standings=seats(d,true)+(comparison?'<p class="recentGap">'+esc(comparison)+'</p>':'')+seriesHTML(d)+socialHTML(s.board,s.replay);
   if(s.resultShown){
     $('#rematchPanel').hidden=!rematch;
     $('#modalTitle').textContent=title;$('#roomInfo').textContent=summary;$('#standings').innerHTML=standings;return
   }
   s.resultShown=true;
   sheet(esc(title),'<div id="standings">'+standings+'</div><p id="roomInfo" class="connect" role="status">'+esc(summary)+'</p><p>Your race · '+raceTime(d.self.finish)+' + '+d.self.penalty+'s penalties. '+d.self.points+' arcade points.</p>'+surfaceResult()+
     '<div id="rematchPanel"'+(rematch?'':' hidden')+'>'+(d.quick?btn('newRival','Find another rival',true):semi(d)?btn('rematch','Continue to final · Race or watch',true):
       btn('quickAgain','Rematch & ready',true)+btn('rematch','Rematch · Round '+((d.round||1)+1))+'<p class="note">Everyone opts in. Rematch &amp; ready keeps your car. Choose a round to change it.</p>')+'</div>'+
     btn('quit','Back to garage'),false)
 }
 function finish(){
   if(!session.d.quick&&typeof crew59!=='undefined')session.replay=crew59.capture(g,session.d);
   session.done=true;panel='result';
   sheet('Finish line','<p id="roomInfo">Checking race times…</p>'+btn('quit','Back to garage'),false);
   schedule(session,0)
 }
 function leave(){
   requestNo++;clearURL();stopWatch();$('#quickChat').hidden=true;$('#roomChat').hidden=true;
   const s=session;session=null;
   if(!s)return;
   clearTimeout(s.timer);clearInterval(s.clock);
   if(!s.done)call({op:'leave',room:s.room,token:s.token},true).catch(()=>{});
   if(s.original){
     const o=s.original;ri=o.ri;ci=o.ci;tune=o.tune;dealerPref=o.dealerPref;
     for(const k of Object.keys(prefs))delete prefs[k];
     Object.assign(prefs,o.prefs);$('#driveMode').hidden=false;$('#liveRivals').hidden=true;$('#race').classList.remove('multiRace');
   }
 }
 async function share(native){
   const s=session;if(!s||s.d.quick)return;
   if(native&&navigator.share)try{await navigator.share({title:'Highway Rush',text:(s.d.joined?'Watch':'Join')+' my '+routes[s.d.track].city+' race · '+label(s.d)+'. '+(s.d.joined?'Choose Watch live.':'Choose your car and tap Ready.'),url:s.url});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(s.url);if(session===s&&panel==='waiting')$('[data-cmd=copyRoom]').textContent='Link copied ✓'}
   catch{if(session!==s)return;const field=$('#inviteUrl');if(field){field.hidden=false;field.focus();field.select()}}
 }
 function stopWatch(){if(spectator){clearTimeout(spectator.timer);spectator=null}}
 function watchFrame(w,d){
   const order=ranked(d).filter(({p})=>p),leader=order[0];
   const ended=!!d.start&&d.players.every(p=>p?.done||p?.left);
   const live=d.start&&d.now>=d.start;
   const note=text=>w.events.unshift(clockShort((d.now-d.start)/1000)+' · '+text);
   if(live&&w.last?.start){
     if(leader&&leader.i!==w.leader&&!leader.p.left)note(name(leader.i,d)+' takes the lead');
     for(const {p,i} of order){
       const prev=w.last.players[i];
       if(!prev||prev.done||prev.left)continue;
       if(p.done)note(name(i,d)+' finishes in '+raceTime(total(p)));
       else if(p.left)note(name(i,d)+' retired');
       else if(p.damage>prev.damage)note(name(i,d)+' · '+Math.round(p.damage)+'% damage');
     }
     w.events.length=Math.min(4,w.events.length)
   }
   w.leader=leader?.i;w.last=d;
   const options='<option value="-1">Follow leader</option>'+d.players.map((p,i)=>p?
     '<option value="'+i+'">Car '+(i+1)+' · '+esc(name(i,d))+'</option>':'').join('');
   const select=$('#spectatorSelect');
   if(w.options!==options){
     w.options=options;select.innerHTML=options;select.value=String(w.focus)
   }
   $('#spectatorRows').innerHTML=d.players.some(p=>!p)?seats(d):seats(d,true)+seriesHTML(d);
   $('#spectatorEvents').innerHTML=w.events.map(e=>'<div>'+esc(e)+'</div>').join('');
   const state=ended?'Final standings':!d.start?'Waiting for drivers':!live?'Starts in '+Math.ceil((d.start-d.now)/1000)+'s':'Live · '+clockShort((d.now-d.start)/1000);
   $('#spectatorInfo').textContent=routes[d.track].name+' · Round '+(d.round||1)+' · '+state;
   showFocus(w);
   return ended
 }
 function showFocus(w){
   const d=w.last;if(!d)return;
   const order=ranked(d),rank=Math.max(0,order.findIndex(row=>row.i===w.focus));
   const {i,p}=order[rank],front=order[0].p;
   if(!p)return;
   const gap=p.left&&!p.done?'Retired':!d.start||d.now<d.start?p.ready?'Ready':'Grid':!rank?(p.done?'P1 · '+raceTime(total(p)):'Leading'):
     p.done?'+'+(total(p)-total(front)).toFixed(2)+'s':Math.round(Math.max(0,front.z-p.z))+' m back';
   $('#spectatorFocus').innerHTML='<div><b>P'+(rank+1)+' · '+esc(name(i,d))+'</b><strong>'+gap+'</strong></div>'+
     '<div><span>'+esc(carOf(p,d).name)+'</span><span>'+Math.round(p.done||p.left?0:p.v)+' km/h</span></div>'+
     '<progress max="'+d.metres+'" value="'+p.z+'" aria-label="Race progress"></progress><div><span>'+Math.min(100,Math.floor(p.z*100/d.metres))+'% raced</span><span>+'+p.penalty+'s · '+Math.round(p.damage||0)+'% damage</span></div>';
   w.route??=runRoute(d.track,false,null,d.reverse);
   drawRouteMap($('#spectatorMap'),w.route,p.z/d.metres,false,-1,d.players.map((r,k)=>r&&k!==i&&!r.left?
     {fraction:r.z/d.metres,colour:colours[k],label:String(k+1)}:null).filter(Boolean))
 }
 async function watch(){
   stopWatch();clearURL();
   const w=spectator={room:invite,focus:-1,events:[]};panel='spectate';
   sheet('Live spectator','<p id="spectatorInfo" class="note">Connecting…</p>'+
     '<div class="routeDiagram"><canvas data-live="true" id="spectatorMap" aria-label="White arrow follows the selected driver. Numbers identify other cars."></canvas></div>'+
     '<label class="roomCarSelect">Follow on map<select id="spectatorSelect"></select></label>'+
     '<div id="spectatorFocus"></div><div id="spectatorEvents"></div><div id="spectatorRows"></div>'+btn('close','Back to garage'));
   $('#spectatorSelect').onchange=e=>{if(spectator===w){w.focus=Number(e.target.value);showFocus(w)}};
   async function update(){
     if(spectator!==w||panel!=='spectate')return;
     if(document.hidden){w.timer=setTimeout(update,2000);return}
     try{
       const d=await call({op:'watch',room:w.room});
       if(spectator!==w||panel!=='spectate')return;
       if(watchFrame(w,d))return
     }catch(e){
       if(spectator===w&&$('#spectatorInfo'))$('#spectatorInfo').textContent=e.message;
       if(e.permanent)return
     }
     if(spectator===w)w.timer=setTimeout(update,1200)
   }
   update()
 }
 async function fillBots(){
   const s=session;if(!s||s.d.quick||s.d.me!==0||s.d.start)return;
   try{s.d=await call({op:'fill',room:s.room,token:s.token});if(session===s){drawLobby(s);schedule(s,0)}}catch(e){if($('#roomInfo'))$('#roomInfo').textContent=e.message}
 }
 async function nextRound(s,instant){
   if(s.d.quick||s.restarting||final(s.d))return;
   s.restarting=true;
   const body={op:semi(s.d)?'advance':'rematch',room:s.room,token:s.token};
   try{
     const d=await call(body);
     if(session!==s)return;
     quit();
     if(d.me===-1){invite=d.room;watch();return}
     enter(body,instant,d)
   }catch(e){
     if(session===s){s.restarting=false;$('#roomInfo').textContent=e.permanent?e.message:'Connection interrupted. Tap again to retry.'}
   }
 }
 function action(cmd){
   if(cmd==='quickMatch'&&mode==='home'&&!session){quickPrompt();return true}
   if(cmd==='findRival'&&mode==='home'&&panel==='invite'&&!session){
     rushRadio.drive();sound.init();enter({op:'quick'},true);return true
   }
   if(cmd==='quickSolo'&&mode==='home'){leave();dismiss();grid.show(false);return true}
   if(cmd==='newRival'&&mode==='done'&&session?.d.quick){quit();quickPrompt();return true}
   if(session?.d.quick&&['ready','toggleChat','say1','say2','say3','say4'].includes(cmd))return true;
   if(cmd==='crewShare'&&session?.replay&&typeof crew59!=='undefined'){void crew59.share(session.replay);return true}
   if(cmd==='multiHistory'){pastRaces();return true}
   if(cmd==='pasteRoom'&&panel==='online'){pasteInvite();return true}
   if(cmd==='openInvite'&&panel==='invite'){
     const id=parseInvite($('#pasteRoom').value);
     if(id)boot(id);else $('#pasteInfo').textContent='Paste the full race invite or a 32-character room code.';
     return true
   }
   if((cmd==='repeatRoom'||cmd==='newRoom')&&mode==='home'&&['multiHistory','online'].includes(panel)){
     $('#welcome').hidden=true;$('#home').hidden=false;
     const setup=cmd==='repeatRoom'&&lastSetup();
     if(setup)enter({op:'create',...setup});else grid.show(true);
     return true
   }
   if(cmd==='watchRace'){watch();return true}
   if(cmd==='fillBots'){fillBots();return true}
   if(cmd==='toggleChat'&&g?.multi){const menu=$('#chatMenu');menu.hidden=!menu.hidden;return true}
   if(/^say[1-4]$/.test(cmd)&&g?.multi&&session){session.chat=Number(cmd.slice(-1));$('#chatMenu').hidden=true;schedule(session,0);return true}

   if(cmd==='shareBoard'&&session?.board){void shareBoard(session);return true}
   if((cmd==='rematch'||cmd==='quickAgain')&&session?.complete&&mode==='done'){
     if(cmd==='quickAgain'){rushRadio.drive();sound.init()}
     void nextRound(session,cmd==='quickAgain')
   }
   else if(cmd==='backLobby'){leave();dismiss();grid.show(true)}
   else if(cmd==='joinRace')enter({op:'join',room:invite});
   else if(cmd==='copyRoom'||cmd==='sendRoom')share(cmd==='sendRoom');
   else if(cmd==='ready'&&session){rushRadio.drive();sound.init();session.ready=true;drawLobby(session);schedule(session,0)}
   else if(g?.multi&&cmd==='driveMode')message('Auto · fixed for this race','bonus',.9);
   else return false;
   return true
 }
 window.addEventListener('pagehide',()=>{if(session&&!session.done){if(g?.multi)quit();else{leave();dismiss()}}});
 function mapPeers(){return session?.started?session.d.players.map((p,i)=>({p,i})).filter(({p,i})=>p&&i!==session.d.me&&!p.left).map(({p,i})=>({fraction:p.z/session.d.metres,colour:team(session.d)?i%2?'#ff7781':'#5aeaff':colours[i],label:String(i+1)})):[];}
 return {create,action,boot,lastButton,bind,delay,step,hud,finish,leave,stopWatch,mapPeers,loaner:()=>!!session?.started}
})();
