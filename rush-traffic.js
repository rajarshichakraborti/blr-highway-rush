/* grid.js */
'use strict';
// Every driver starts a free drive by picking a direction. Fixed missions,
// replays and saved trips retain their original grid.
const grid=(()=>{
 let direction=false,bots=1,density;
 function show(online=false,jam=false){
  if(mode!=='home')return;
  if(!online&&missionOf(selectedRoute()))return start();
  if(typeof career!=='undefined'){career.setBrowse(false);if(prefs.job)clearJob();career.refresh()}
  direction=!!prefs.reverse;
  density=jam?'jam':prefs.density;
  bots=prefs.opponent==='solo'?0:prefs.bots||1;
  panel=online?'online':'grid';
  paint()
 }
 let carReturn='grid';
 function pick(from=panel){
   if(mode!=='home')return;
   if(!['grid','online'].includes(from)){
     direction=!!prefs.reverse;
     density=prefs.density;bots=prefs.opponent==='solo'?0:prefs.bots||1;
     if(prefs.job)prefs.job=null;if(typeof career!=='undefined')career.setBrowse(false)
   }
   carReturn=from==='online'?'online':'grid';panel='pickCar';
   sheet('Choose your car','<div class="region">'+cars.length+' used cars · '+(carReturn==='online'?'Choose host car':'Tap a car to continue')+'</div><div class="carGrid">'+
    cars.map((c,i)=>'<button data-cmd="pick-'+i+'" aria-pressed="'+(ci===i)+'"><img alt="" src="art/'+(c.sprite||c.id)+'.webp"><strong>'+c.name+'</strong><span>'+c.year+' · '+c.engine+'</span><span class="careerJobPay">'+('OLX ₹'+c.price+' L · Free to drive')+'</span></button>').join('')+
    '</div>'+btn('returnGrid','Back to race setup'))
 }
 function paint(){
  const online=panel==='online',r=runRoute(ri,online?false:prefs.longDrive,online?null:prefs.section,direction);
  const dir=(rev)=>'<button data-cmd="dir'+Number(rev)+'" aria-pressed="'+(direction===rev)+'"><span>'+(rev?'↶':'↗')+'</span>'+directionLabel(r,rev)+'</button>';
  const cpu='<div class="region">AI rivals</div><div class="presets racers">'+[0,1,2,3].map(n=>'<button data-cmd="cpu'+n+'" aria-pressed="'+(n===bots)+'">'+(n?n+' AI':'Solo')+'</button>').join('')+'</div>';
  sheet(online?'Live multiplayer':'Race setup',
   (online?btn('quickMatch',icon('flag')+'Quick Match · 1 vs 1',true)+'<p class="note">Race another driver on a rotating route. Same stock car. No invite needed.</p>':'')+
   (online?'<div class="teamModes liveActions">'+btn('pasteRoom',icon('linkIcon')+'Join with link')+btn('multiHistory',icon('trophy')+'Race results')+'</div>'+(typeof duel!=='undefined'&&duel.lastButton?duel.lastButton():''):'')+
   (online&&typeof crew59!=='undefined'?'<button class="officeLaunch" data-cmd="crew59">'+icon('flag')+'<span>Racing crew<small>Weekly goals · race a friend’s ghost</small></span>'+icon('next')+'</button>':'')+
   (online&&typeof officeLeague!=='undefined'?'<button class="officeLaunch" data-cmd="lgWars">'+icon('flag')+'<span>City Wars<small>Represent your city · Weekly team scores</small></span>'+icon('next')+'</button>':'')+
   (online&&typeof officeLeague!=='undefined'?'<button class="officeLaunch" data-cmd="league">'+icon('leagueIcon')+'<span>Office League<small>Crew seasons · office tournaments</small></span>'+icon('next')+'</button>':'')+
   '<div class="gridline"><b>'+r.name+'</b><span>'+kmLabel(r.length/1000)+'</span></div>'+
   '<button class="gridCar" data-cmd="pickCar"><img alt="" src="art/'+(cars[ci].sprite||cars[ci].id)+'.webp"><b>'+cars[ci].name+'<small>'+cars[ci].engine+'</small></b><strong>Change car</strong></button>'+
   (typeof engineRoom==='undefined'?'':engineRoom.button())+
   '<div class="routeDiagram"><canvas id="gridRoute" aria-label="Selected route"></canvas></div>'+
   '<p class="goPlaces">'+r.stops[0]+' → '+(r.loop?'via '+r.stops[1]:r.stops.at(-1))+'</p>'+
   '<div class="presets gridDirs">'+dir(false)+dir(true)+'</div>'+
   (online?'<p class="note">Choose a format to create a private room. Share one link. Everyone picks a car and taps Ready.</p>'+
     '<div class="region">Rival collisions</div>'+presets('roomContact',[['off','Ghost · no contact'],['on','Contact · experimental']],prefs.roomContact||'off')+'<div class="multiplayerChoices">'+btn('make2','<b>1 vs 1</b><small>2 drivers</small>',true)+btn('make3','<b>Free-for-all</b><small>3 drivers</small>')+btn('make4free','<b>Free-for-all</b><small>4 drivers</small>',true)+btn('make4','<b>2 vs 2</b><small>4 drivers · teams</small>')+'</div>'+
     '<div class="region">Larger grid · free-for-all</div><div class="crewSeats">'+[5,6,7,8,9,10,11,12].map(n=>btn('make'+n,n+' drivers')).join('')+'</div>'+
     btn('make4cup','Knockout · 4 drivers')+
     '<p class="note">Knockout runs two pairs together in ghost mode. Pair winners race the final. Eliminated drivers can watch.</p>'+
     '<p class="note">Everyone gets the same weather and traffic. Teams combine times. Hits +3s · red lights +5s.</p>'+
     btn('practice','Practise with AI')+btn('backMenu','Back to main menu'):
     (density==='jam'?'<p class="matchTip">Solo traffic jam · Brake for the queue. Watch for the gap when traffic moves.</p>':prefs.longDrive?'<p class="note">Long drives are solo and save as you go.</p>':cpu)+
     (density==='empty'&&!bots?'<p class="matchTip">Practise a drift. Build speed, steer and tap Brake. Release it and steer the other way to catch the slide.</p>':'')+
     btn('gridGo',icon('flag')+(density==='jam'?'Drive in traffic':prefs.longDrive?'Start drive':'Start race'),true)+
     '<div class="teamModes">'+btn('online','Multiplayer')+btn('nearby',icon('pin')+'Use my location')+'</div>'+btn('jam',density==='jam'?'Switch to adaptive traffic':'Try a traffic jam'))+
   (online||typeof foodTrail==='undefined'?'':foodTrail.button(r))+
   '<button class="mapOther" data-cmd="routes">Change route '+icon('next')+'</button>');
  drawRouteMap($('#gridRoute'),r,0,false,0)
 }
 function action(cmd){
  if(cmd==='pickCar'){pick();return true}
  if(panel==='pickCar'&&(cmd==='returnGrid'||/^pick-[0-9]+$/.test(cmd))){
   if(cmd!=='returnGrid'){showCar(Number(cmd.slice(5)));}
   panel=carReturn;paint();return true
  }
  if(cmd==='grid'){show();return true}
  if(cmd==='online'){show(true);return true}
  if(cmd==='nearby'){nearbySheet();return true}
  if(!['online','grid'].includes(panel))return false;
  if(/^dir[01]$/.test(cmd)){direction=cmd==='dir1';paint()}
  else if(/^cpu[0-3]$/.test(cmd)){bots=+cmd.slice(-1);paint()}
  else if(cmd==='practice'){panel='grid';paint()}
  else if(cmd==='make4cup')duel.create(4,direction,'knockout');
  else if(/^make(?:[2-9]|1[0-2]|4free)$/.test(cmd))duel.create(parseInt(cmd.slice(4),10),direction,cmd==='make4'?'team':'individual');
  else if(cmd==='jam'){density=density==='jam'?'live':'jam';paint()}
  else if(cmd==='gridGo'){
    prefs.reverse=direction;
    prefs.density=density;
    if(!prefs.longDrive&&prefs.density!=='jam'){
      prefs.opponent=!bots?'solo':prefs.opponent==='pro'?'pro':'club';
      prefs.bots=bots||1
    }
    storage.set('prefs',prefs);showRoute(ri);start()
  }else return false;
  return true
 }
 return {show,action,paint,pick,currentRoute:()=>runRoute(ri,prefs.longDrive,prefs.section,direction)}
})();
// Short, non-graphic callouts remain readable without audio.
function streetReaction(kind){
 if(kind==='person'&&typeof issueChallan==='function')issueChallan(g,'pedestrian');
 const lines={
   person:['Ayyo, nodi!','Arre, dekh ke!','Swalpa slow, guru!','Bhai, sambhal!'],
   bus:['Guru, bus-u!','Arre, bus hai!'],
   suv:['En guru idu?','Bhai, side de!'],
   bike:['Swalpa jaaga kodi!','Arre, aaram se!'],
   auto:['Auto, maga!','Bhai, indicator?'],
   car:['Enappa idu?','Arre yaar!']
 };
 const phrases=lines[kind]||lines.car;
 message(phrases[(g.hits+g.checkpoint)%phrases.length],'hit',1.12);
 if(kind==='person'||kind==='suv'||kind==='bike')sound.tick(195,.14,'triangle',.18,115)
}

;
/* duel.js */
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

;
/* jam.js */
'use strict';
// Every second traffic packet is a queue. One lead vehicle stays in the
// normal road solver so the entire queue respects lights and other traffic.
var {prepareJam,jamTick,jamHUD}=(()=>{
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 function prepareJam(g){
   if(!g.trafficFlow||g.daily||g.multi||g.mission)return;
   const f=g.trafficFlow,create=f.create,lanes=g.route.lanes,edge=(lanes-1)*1.825;
   const jam=g.jam={core:[],view:[],base:Math.min(13,f.base),focus:null};
   f.spacing=182;f.speed=f.base=6;
   f.create=(packet,slot,q,back)=>{
     if(packet===0)q=f.road.coordinate(g.dist+Math.min(127,g.route.length-g.dist-6));
     const pack=create(packet,slot,q,back);
     if(packet<0||packet%2||back||pack[0].z<g.dist+68||pack[0].z>g.route.length-4)return pack;
     const t=pack[0],side=(packet/2+g.route.i)%2?1:-1;
     Object.assign(t,{x:-side*edge,type:'cab',omega:0,merge:null,pullOut:null});
     const queue=t.queue={side,wait:3+(packet/2+g.route.i)%3,green:0,rows:[]};
     for(let row=1;row<=2;row++){
       for(let l=0;l<lanes;l++){
         const x=(l-(lanes-1)*.5)*3.65,opens=x===side*edge;
         const mix=['van','cab','auto','cab','bus'];
         queue.rows.push({row,x,home:x,opens,packet,type:opens?'cab':mix[(l+row+packet)%mix.length],hit:false,passed:false});
       }
     }
     return [t];
   };
   jamTick(g,0)
 }
 function jamTick(g,dt){
   const j=g.jam,f=g.trafficFlow,prev=g.dist-g.v*dt/3.6;
   // Brake assist only for queue vehicles. A driver can wait safely behind
   // a shrinking gap, steer out at crawling speed, or take the open lane.
   for(const t of j.view){
     if(!(t.queue||t.row)||t.passed||t.z<prev||Math.abs(g.x-t.x)>(g.car.width+widths[t.type])*.47)continue;
     const gap=t.z-prev,range=trafficRange(t.type);
     const room=Math.max(0,gap-Math.max(6,range+1.4));
     if(gap<range+.15)continue;
     const limit=t.speed+Math.min(Math.sqrt(22*room),room*1.8);
     if(g.v>limit*3.6){
       g.v=limit<.12?0:limit*3.6;g.dist=prev+g.v*dt/3.6;g.brake=true;g.boost=false;
     }
   }
   const head=j.core.find(t=>t.queue&&t.z>=g.dist&&t.z-40<=g.dist+162);
   const distance=head?head.z-40-g.dist:Infinity,queue=head?.queue;
   if(queue&&!queue.green&&distance<=35){
     queue.wait=Math.max(0,queue.wait-dt);
     if(!queue.wait)queue.green=.001;
   }
   const holding=queue&&!queue.green;
   f.base=holding?clamp((distance-37)*.13,0,j.base):j.base;
   if(holding){
     // Propagate the braking wave upstream of the stopped lead car.
     f.speed=Math.min(f.speed,f.base);
     for(const t of j.core){
       if(t.z>head.z)break;
       t.v=Math.min(t.v,f.speed);
       if(!f.speed)t.omega=0;
     }
   }
   g.traffic=j.core;
   moveTraffic(g,dt);
   const view=j.view;view.length=0;
   j.focus=null;
   for(const t of j.core){
     const q=t.queue;
     if(q){
       if(q.green)q.green+=dt;
       // The departing lane pulls forward into two deliberate 20 m gaps.
       // Its cars only shift sideways after gaining a full car length.
       for(const v of q.rows){
         const p=q.green-(v.row-1)*.34,drift=ease(p/1.55);
         const z=t.z-v.row*20+10*drift*Number(v.opens);
         v.speed=dt&&v.z!=null?Math.max(0,(z-v.z)/dt):t.speed;
         v.prevZ=v.z;v.prevX=v.x;
         v.z=z;v.x=v.home-(v.opens?q.side*3.65*ease((p-1.15)/1.1):0);
         v.deflect=(v.deflect||0)*Math.exp(-dt*2.2);
         v.x+=v.deflect;
         // Steering can still bring a bumper or door across a queue after
         // brake assist has run. Keep the scripted car solid until clear.
         const gap=v.z-g.dist,dx=Math.abs(v.x-g.x),range=trafficRange(v.type);
         const width=g.car.width+widths[v.type];
         if(Math.abs(gap)>range+.16||dx>width*.46+.12)v.contact=null;
         if(Math.abs(gap)<range&&dx<width*.46)
           resolveTrafficContact(g,v,dt,prev,gap,dx,width,range);
         if(!v.passed&&v.z<g.dist-2){v.passed=true;if(!v.hit)g.passes++}
         view.push(v)
       }
       if(!j.focus&&t.z>=g.dist&&t.z-40-g.dist<=162)j.focus=t;
     }
     view.push(t)
   }
   g.traffic=view.sort((a,b)=>a.z-b.z);
 }
 function jamHUD(g){
   const el=$('#jamCue'),t=g.jam.focus;
   if(!el)return;
   el.hidden=!t;
   if(!t)return;
   const q=t.queue,d=Math.ceil(t.z-40-g.dist),lane=q.side<0?'left':'right';
   const label=q.green?(q.green<2.6?'Opening '+lane+' lane':'Go · Keep '+lane):
     d>35?'Queue · '+d+' m · '+(g.v<25?'Roll up':'Brake'):'Hold · '+Math.ceil(q.wait)+' s · '+lane+' gap';
   if(el.textContent!==label)el.textContent=label;
 }
 return {prepareJam,jamTick,jamHUD}
})();

;
/* crossings.js */
'use strict';
// Crossing paths and art share a ground anchor. These are local encounters,
// separate from through traffic. There is never a pass or near-miss reward.
var {streetTick,streetItems,roadSUV}=(()=>{
 const types=['ebike','person','thar','cycle','creta','scooter'];
 const widths={ebike:.87,person:.98,thar:2.09,cycle:1.91,creta:2.04,scooter:1.98};
 const kindOf=type=>type==='person'?'person':type==='thar'||type==='creta'?'suv':'bike';
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 function plan(g){
   g.streetUsers=[];
   const r=g.route,slots=[];
   if(g.mission||g.daily||!g.trafficFlow||g.trafficFlow.light||r.deck||r.city!=='Bengaluru'||!(r.urban||r.theme==='local'))return slots;
   const rng=generator(348159^Math.imul(r.i+11,17921)^r.origin^(r.reverse?171:0));
   // Shuffle the six encounters then rotate through them before repeating.
   const order=types.slice();
   for(let i=5;i>0;i--){const j=Math.floor((i+1)*rng());[order[i],order[j]]=[order[j],order[i]]}
   // An early two-wheeler fits before the first pothole on the Cooke Town run.
   if(kindOf(order[0])==='suv'){const j=order.indexOf('ebike');[order[0],order[j]]=[order[j],order[0]]}
   for(let z=116;z<r.length-40;z+=170+Math.floor(rng()*90)){
     const type=order[slots.length%6],kind=kindOf(type);
     const pre=type==='ebike'?58:21,post=kind==='suv'?91:23;
     // Never cross an elevated section, work site, light or pothole.
     if(g.streetZones?.some(s=>s.z>=z-pre-18&&s.z<=z+post+17)||
        g.path.features.some(f=>f.from<=z+post&&f.to>=z-pre)||
        r.marks.slice(1,-1).some(m=>m>z-pre-14&&m<z+post+10)||
        g.works.some(a=>a.start<=z+post&&a.end>=z-pre)||
        g.holes.some(p=>p.z>=z-pre&&p.z<=z+post))continue;
     const side=rng()<.5?-1:1,pace=.91+.18*rng();
     const speed=({person:2.22,cycle:3.8,scooter:5.2,ebike:-5.5,thar:12.4,creta:14.1})[type]*pace;
     slots.push({z,x:side*(r.lanes*1.825+widths[type]*.5+.12),type,kind,side,w:widths[type],speed,elapsed:0});
   }
   return slots
 }
 function position(u,t){
   if(u.kind==='suv'){
     // Dart one lane out, then peel back into a frontage road.
     const dt=Math.min(t,5.25);
     u.z=u.origin+u.speed*(dt-.4+.4*Math.exp(-dt/.4));
     const inLane=ease((dt-.21)/.83)-ease((dt-4.05)/1.2);
     u.x=u.side*(u.edge-(u.edge-1.58)*inLane);
     u.lean=-u.side*.061*Math.sin(Math.PI*2*clamp((dt-.21)/.83,0,1));
     return t>=5.25
   }
   if(u.type==='ebike'){
     u.z=u.origin+t*u.speed;
     const drift=ease(t/.82)-ease((t-4.6)/1.25);
     u.x=u.side*(u.edge-(u.edge-2.05)*drift);
     u.lean=-u.side*.12*Math.sin(Math.PI*2*clamp(t/.82,0,1));
     return t>=5.85
   }
   u.x=u.side*(u.edge-t*u.speed);
   return t*u.speed>2*u.edge
 }
 function alert(g,u){
   if(typeof message!=='function'||g.message>0)return;
   const name={person:'Pedestrian crossing',ebike:'Wrong-way e-bike',cycle:'Cyclist crossing',scooter:'Scooter crossing',thar:'Thar merging',creta:'Creta merging'};
   message((u.side<0?'→ ':'← ')+name[u.type],'hit',.88)
 }
 function zoneTick(g,dt){
   for(const s of g.streetZones){
     const gap=s.z-g.dist;
     if(gap>105||gap<-10||s.kind==='water'&&!wetStreet(g))continue;
     if(s.kind==='school'&&!s.arrived&&gap>34&&!g.streetUsers.some(u=>u.elapsed)){
       s.arrived=true;
       g.streetUsers.push({z:s.z,x:-(g.route.lanes*1.825+.62),type:'person',kind:'person',side:-1,
         w:widths.person,speed:2.08,elapsed:0,school:true})
     }
     if(!s.warned&&gap>12&&!(g.message>0)&&typeof message==='function'){
       const label={school:'School crossing · slow down',water:'Standing water · keep right',parked:'Parked van · keep clear'};
       message(label[s.kind],'hit',1.32);s.warned=true
     }
     if(dt<=0)continue;
     if(s.kind==='water'&&Math.abs(gap)<=7&&Math.abs(g.x-s.x)<1.4+g.car.width*.4){
       // A shallow puddle adds resistance without yanking the steering.
       g.v*=Math.exp(-.31*dt);g.boost=false
     }
     if(s.kind!=='parked'||Math.abs(gap)>4.35)continue;
     const edge=s.x+(g.car.width+1.88)*.47;
     if(g.x>=edge)continue;
     // Glance off the parked van once and slide back onto the roadway.
     if(!s.hit&&g.v>4&&!g.inv){
       const loss=g.v*.41;
       g.hits++;g.inv=.62;g.flash=.24;g.v-=loss;g.boost=false;
       if(typeof collisionDamage!=='undefined')
         collisionDamage.add(g,{zone:'left',loss,side:Math.abs(g.vx),mass:1550,kind:'traffic'})
     }
     s.hit=true;g.x=edge;g.vx=Math.max(0,g.vx)
   }
 }
 function zoneItems(g,near,far,items){
   for(const s of g.streetZones){
     if(s.kind==='water'&&!wetStreet(g))continue;
     if(s.kind==='parked'&&s.z>near&&s.z<far)
       items.push({type:'van',road:true,parked:true,x:s.x,z:s.z,w:1.88,speed:0,v:0,phase:0});
     const z=s.start-24;
     if(z<=near||z>=far)continue;
     const key='warning.'+s.kind;
     if(!cache.has(key))cache.set(key,makeTile(256,390,c=>{
       const labels={school:['SCHOOL','SLOW'],water:['WATER','AHEAD'],parked:['PARKING','KEEP RIGHT']};
       const [top,bottom]=labels[s.kind];
       c.fillStyle='#596370';c.fillRect(119,126,18,264);
       c.fillStyle='#e4ecf1';c.fillRect(122,126,5,264);
       c.fillStyle='#121927';c.fillRect(0,0,256,144);
       c.fillStyle='#ffcd44';c.fillRect(5,5,246,134);
       c.fillStyle='#121927';c.fillRect(10,10,236,124);
       c.fillStyle='#ffcd44';c.fillRect(13,13,230,118);
       c.fillStyle='#141720';c.textAlign='center';
       c.font='900 53px Cond,Arial,sans-serif';c.fillText(top,128,65,204);
       c.font='bold 42px Cond,Arial,sans-serif';c.fillText(bottom,128,113,204)
     }));
     items.push({x:-g.route.lanes*1.825-1.28,z,w:2.22,road:true,art:cache.get(key)})
   }
 }
 // In stop-and-go traffic, a pedestrian steps between two stationary
 // vehicles. Pick a real, open interval and hold the queue until clear.
 function queueWalk(g,dt){
   const f=g.trafficFlow,r=g.route;
   if(!dt||!f?.street||!f.casual||r.deck||!(r.urban||r.theme==='local'||r.city==='Delhi')||
      g.v>35||g.streetUsers.length||f.nextWalk>f.time)return;
   f.nextWalk=f.time+.28;
   for(let i=1;i<g.traffic.length;i++){
     const a=g.traffic[i-1],b=g.traffic[i];
     if(b.z-g.dist>71)break;
     if(a.z-g.dist<10||a.speed>.35||b.speed>.35||a.hit||b.hit||b.z-a.z>22||
        b.z-a.z<12||a.special==='ambulance'||b.special==='ambulance')continue;
     const z=(a.z+b.z)*.5;
     if(g.path?.features?.some(p=>z>p.from-17&&z<p.to+17)||
        g.works?.some(w=>z>w.start-16&&z<w.end+16)||
        g.streetZones?.some(s=>Math.abs(z-s.z)<15)||
        g.traffic.some(t=>Math.abs(t.z-z)<trafficRange(t.type)+.45))continue;
     const side=a.x>0?1:-1,edge=r.lanes*1.825+.61;
     const user={type:'person',kind:'person',queued:true,z,x:edge*side,side,w:widths.person,
       elapsed:0,edge,origin:z,speed:2.26,wait:.68};
     g.streetUsers.push(user);f.nextWalk=f.time+29;alert(g,user);break
   }
 }
 function streetTick(g,dt){
   if(!g.crossings)g.crossings=plan(g);
   if(g.streetZones?.length)zoneTick(g,dt);
   const slots=g.crossings,users=g.streetUsers;
   while(slots.length&&slots[0].z<g.dist+175){
     const u=slots.shift();
     if(u.z-g.dist>34)users.push(u)
   }
   queueWalk(g,dt);
   for(let i=users.length-1;i>=0;i--){
     const u=users[i],suv=u.kind==='suv',wrong=u.type==='ebike',gap=u.z-g.dist;
     if(gap<-.5){users.splice(i,1);continue}
     if(u.queued){
       if(u.wait>0){u.wait=Math.max(0,u.wait-dt);continue}
     }else if(!u.elapsed){
       // Wait at the kerb until there's time to react. If a queue hides
       // the approach or the player comes alongside, skip this crossing.
       const closing=Math.max(0,g.v/3.6-(wrong?u.speed:0));
       if(gap>Math.max(suv?31:24,closing*(wrong?2.18:suv?1.75:u.type==='person'?2.05:1.61)))continue;
       if(dt<=0||gap<Math.max(13,closing*1.3)||g.v<7)continue;
       const blocked=g.traffic.some(t=>{
         if(t.passed)return false;
         const dz=t.z-u.z,relative=t.speed-(wrong||suv?u.speed:0);
         if((suv||wrong)&&t.x*u.side<-.6&&!t.merge)return false;
         const window=suv?4:wrong?2.4:Math.min(3.8,Math.abs(2*u.x/u.speed));
         return Math.abs(dz)<8||Math.abs(dz+relative*window)<8||dz*(dz+relative*window)<0
       });
       if(blocked)continue;
       u.origin=u.z;u.edge=Math.abs(u.x);alert(g,u)
     }
     if(suv&&!u.hit&&!g.multi&&typeof rowdyToot==='function'){
       const n=u.toots||0;
       if(n<3&&u.elapsed>=[0,.27,.57][n]){rowdyToot(g,u,u.type,n);u.toots=n+1}
     }
     u.elapsed+=dt;
     if(position(u,u.elapsed)){users.splice(i,1);continue}
     const range=suv?4.4:wrong?3.1:2.75;
     const dx=Math.abs(g.x-u.x),width=(g.car.width+(u.kind==='person'?.52:u.w))*.47;
     if(u.z-g.dist>range||dx>=width)continue;
     if(!u.hit){
       // A stationary driver who yielded has made no contact.
       if(g.v>4&&!g.inv){
         g.hits++;g.inv=.62;g.flash=.24;g.charge=Math.max(0,g.charge-.23);
         streetReaction(u.kind);
         if(u.kind!=='person'&&typeof collisionDamage!=='undefined'){
           collisionDamage.add(g,{zone:suv&&dx<width*.64?'front':u.x<g.x?'left':'right',
             loss:suv?Math.max(0,g.v-u.speed*3.6*.88):Math.min(45,g.v),
             side:Math.abs(g.vx),mass:suv?(u.type==='thar'?1850:1375):245,kind:'traffic'})
         }
         if(suv){
           const kick=(Math.sign(g.x-u.x)||-u.side)*Math.min(4,Math.max(.35,(g.v-u.speed*3.6)*.042));
           g.vx=kick;g.yaw=.045*kick;g.transfer=Math.abs(kick)*.14
         }
       }
       u.hit=true
     }
     g.boost=false;g.brake=true;
     // Emergency stop until the crossing clears. Oncoming riders pull
     // off toward their original kerb rather than riding through the car.
     if(!suv){
       g.v=0;g.vx=0;
       if(wrong){u.elapsed=Math.max(u.elapsed,4.6);u.speed=0;u.origin=u.z}
     }else g.v=Math.min(g.v,u.speed*3.6*.88)
   }
 }
 const cache=new Map();
 // People step back when a player cuts onto the pavement. A continuous
 // approach envelope also keeps mirror and paused photo views consistent.
 function curbSpace(g,side,z){
   const depth=side*(g.x||0)+(g.car?.width||2)*.5-g.route.lanes*1.825;
   if(depth<-.6)return 0;
   const gap=z-g.dist,reach=gap<0?9:10+(g.v||0)*.12;
   return (depth+.75)*(1-ease((Math.abs(gap)-3)/reach))
 }
 function streetItems(g,near,far,items){
   const r=g.route;
   if(g.streetZones?.length)zoneItems(g,near,far,items);
   // The queue is tied to the vehicle's scheduled stop in road coordinates.
   // A standstill upstream must never start the boarding animation.
   for(const t of g.traffic||[]){
     const b=t.boarding;
     if(!b||t.hit||t.x>=0||b.q-t.q>48||b.q<t.q-.1)continue;
     const bus=t.type==='bus',f=g.trafficFlow;
     if(!b.fare&&!(f?.casual&&f.street&&(bus||t.pickup||t.special==='courier')))continue;
     const stop=f?.road?.world?.(b.q)??t.z+(b.q-t.q);
     if(stop<near-3||stop>far+3||g.path?.features?.some(a=>stop>a.from-4&&stop<a.to+4))continue;
     const waiting=b.q-t.q>=.02||t.v>=.2;
     // Two riders board the bus in sequence. A recipient stays on the
     // pavement after the handoff. Walkers never occupy a traffic lane.
     for(let i=0;i<(bus?2:1);i++){
       const courier=t.special==='courier';
       const progress=waiting?0:clamp(((bus?1.25:1.16)-i*.49-b.left)/(bus?.64:.92),0,1);
       if(progress===1&&!courier)continue;
       const door=bus?2.35:.24,z=stop+door-(1-progress)*i*.81;
       if(z<=near||z>=far)continue;
       const edge=r.lanes*1.825;
       const space=curbSpace(g,-1,z);
       const x=-edge-Math.max(space,.41+(.91+i*.44)*(1-progress));
       const elapsed=progress*(bus?.64:.92);
       const u={type:'person',kind:'person',passenger:true,z,x,w:.84,elapsed,speed:progress>0&&progress<1?1.5:0,side:-1};
       const frame=Math.floor(elapsed*10)%8,key=['person',-1,frame,!!g.night].join('.');
       if(!cache.has(key))cache.set(key,paint(u,frame,g.night));
       items.push({streetUser:u,x,z,w:u.w,art:cache.get(key),road:true})
     }
   }
   // Sidewalk walkers are scenery only. Parallel walking is separate from
   // the crossing collision solver and is also visible in multiplayer.
   if((r.urban||r.theme==='local')&&!r.deck){
     for(const side of [-1,1]){
       const spacing=94,travel=(g.time||0)*1.25*side,offset=side<0?17:59;
       const start=Math.floor((near-travel-offset)/spacing);
       for(let i=start;i<start+7;i++){
         const z=i*spacing+travel+offset;
         if(z<=near||z>=far||z<2||z>r.length||r.marks.some(m=>Math.abs(z-m)<18)||
            g.path?.features?.some(f=>z>f.from-15&&z<f.to+15)||g.works?.some(w=>z>w.start-10&&z<w.end+10))continue;
         const u={type:'person',kind:'person',side,sidewalk:true,direction:side,x:side*(r.lanes*1.825+Math.max(1.9,curbSpace(g,side,z))),z,w:.84,elapsed:(g.time||0)+i*.53,speed:1.25};
         const frame=((Math.floor(u.elapsed*10)%8)+8)%8,key=['person',side,frame,!!g.night].join('.');
         if(!cache.has(key))cache.set(key,paint(u,frame,g.night));
         items.push({streetUser:u,x:u.x,z,w:u.w,art:cache.get(key),road:true})
       }
     }
   }
   for(const u of g.streetUsers||[]){
     if(u.z<=near||u.z>=far||u.z<g.dist-.35)continue;
     const frame=u.type==='person'||u.type==='cycle'?Math.floor(u.elapsed*10)%8:0;
     const key=[u.type,u.side,frame,!!g.night].join('.');
     if(!cache.has(key))cache.set(key,paint(u,frame,g.night));
     items.push({streetUser:u,x:u.x,z:u.z,w:u.w,art:cache.get(key),lean:u.lean,road:true,hornUntil:u.hornUntil,calling:u.type})
   }
 }
 // Cache eight walk/pedal poses. Rear SUV profiles and the oncoming electric
 // rider always face the camera. Side profiles follow the crossing direction.
 function paint(u,frame,night){
   const type=u.type,person=type==='person',suv=u.kind==='suv',oncoming=type==='ebike';
   const W=person?108:oncoming?104:suv?288:224,H=person?202:oncoming?205:suv?(type==='thar'?255:229):198;
   const tau=Math.PI*2,phase=frame*tau/8,ink='#121726',skin='#bf7950',chrome='#ced5dc',snow='#fff8ec',red='#ff313c';
   return makeTile(W*2,H*2,c=>{
     c.scale(2,2);c.lineCap='round';c.lineJoin='round';
     if(!suv&&!oncoming&&u.side===1){c.translate(W,0);c.scale(-1,1)}
     function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
     function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(r&&c.roundRect){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
     function path(pts){c.beginPath();c.moveTo(...pts.slice(0,2));for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])}
     function line(col,w,...pts){path(pts);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
     function poly(col,...pts){path(pts);c.fillStyle=col;c.closePath();c.fill()}
     function grad(y,h,...colors){return ramp(c,0,y,0,y+h,colors)}
     function logo(text,x,y,size,max,color){c.font='900 '+size+'px Cond,Arial,sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(text,x,y,max)}
     function twice(fn){for(const flip of [0,1]){c.save();if(flip){c.translate(W,0);c.scale(-1,1)}fn();c.restore()}}
     function head(x,y,helmet){
       oval(x,y,12,16,skin);poly(skin,x+9,y-3,x+16,y+4,x+7,y+5);
       oval(x+7,y,1.6,1.2,ink);line('#542c26',1.5,x+6,y+9,x+10,y+8);
       oval(x-2,y-9,14,9,ink);oval(x-9,y-2,6,10,ink);
       if(helmet){
         oval(x-1,y-6,17,15,helmet);
         line(snow,2,x-13,y-10,x-7,y-16,x+3,y-18);
         rect(x+1,y-9,16,10,'#143344',4);line('#88d7f9',2,x+5,y-7,x+13,y-7)
       }
     }
     if(person){
       const stride=Math.sin(phase),drop=3*Math.cos(phase*2);
       function leg(s){
         const lift=Math.max(0,-s*Math.cos(phase))*15,x=54+s*stride*33,y=191-lift;
         line(s>0?'#253550':'#192033',16,50,105+drop,56+s*stride*12+lift,151,x,y);
         line(ink,11,x,y,x+11,y+3);line(snow,3,x-3,y+7,x+15,y+7)
       }
       leg(-1);leg(1);
       c.save();c.translate(0,drop);
       line(skin,10,54,51,65+stride*14,77,72+stride*30,93);
       rect(46,29,13,24,skin,5);head(54,24,false);
       poly(grad(39,79,'#ffca38','#f08d18','#a74c17'),35,47,50,38,62,45,72,69,65,111,31,111);
       rect(15,47,25,60,'#203144',10);rect(14,71,16,32,'#385574',6);
       line('#243148',7,29,52,44,42,53,54,52,83,33,99);
       line('#d7ecf4',3,18,81,26,81);
       line(skin,11,48,56,48-stride*17,86,60-stride*32,106);oval(60-stride*32,109,6,8,skin);
       line('#ffb626',17,48,55,48-stride*11,74);c.restore()
     }else if(oncoming){
       // Upright electric rental, vivid cyan fork and cool white front lamp.
       rect(42,133,20,71,ink,10);rect(46,143,12,59,'#384153',6);
       for(let i=0;i<8;i++)line(ink,2,47,154+6*i,52,158+6*i,57,154+6*i);
       twice(()=>{
         line(ink,19,39,104,27,119,30,165);line('#3d5871',11,34,103,27,117,28,155);
         rect(18,155,20,15,ink,5);rect(18,167,20,4,snow,2)
       });
       rect(30,46,44,63,grad(46,63,'#fc8931','#b23616'),10);
       line('#302943',6,36,51,64,104);
       twice(()=>{
         line('#e66d23',15,34,54,14,79,17,93);line(skin,10,15,78,16,93);
         line(ink,3,14,88,7,64);oval(8,62,8,5,ink);oval(8,61,6,3,chrome)
       });
       oval(52,31,17,21,skin);oval(52,23,20,21,'#151e32');rect(35,19,34,17,'#3a5d72',8);
       line('#83d8f9',3,40,24,50,21,61,21);rect(45,4,14,4,'#ebff4f',2);
       line('#1c2536',7,9,92,34,94,52,102,70,94,95,92);
       twice(()=>oval(17,92,7,6,skin));
       rect(34,102,36,53,'#04b5df',12);rect(40,113,24,34,'#046491',7);
       line('#78edff',4,44,121,52,129,60,121);line('#78edff',4,52,129,52,137);
       rect(38,142,28,19,'#0ab4cd',8);oval(52,103,16,13,ink);oval(52,103,12,9,'#a5f0ff');oval(52,103,9,7,'#ffffff')
     }else if(!suv){
       const bike=type==='cycle',r=bike?37:28,y=197-r;
       for(const x of [40,184]){
         oval(x,y,r,r,ink);oval(x,y,r-6,r-6,chrome);
         if(bike){
           c.save();c.globalCompositeOperation='destination-out';oval(x,y,r-8,r-8,ink);c.restore()}
         for(let i=0;i<12;i++){
           const a=tau*i/12+phase;line(bike?'#85939f':ink,bike?1.4:4,x,y,x+(r-7)*Math.cos(a),y+(r-7)*Math.sin(a))
         }
         oval(x,y,8,8,ink);oval(x,y,4,4,chrome)
       }
       if(bike){
         line('#f2b921',6,40,160,103,160,151,103,81,114,40,160);
         line(ink,6,103,160,73,95);line('#f2b921',5,100,154,81,108);
         line('#1a2942',6,184,160,144,81,160,77);
         line(ink,8,57,95,89,95);oval(104,160,14,14,'#233146');oval(104,160,8,8,chrome)
       }else{
         line(ink,9,184,169,161,112);line(chrome,4,184,169,161,112);
         poly(grad(95,68,'#effeff','#91aabe','#485273'),10,120,52,98,104,105,121,145,151,145,145,83,167,83,187,135,171,163,92,163,74,132,12,145);
         rect(24,96,91,15,ink,7);rect(8,119,20,12,red,3);rect(143,76,32,14,ink,5);
         oval(171,83,7,7,snow);line(ink,4,49,153,86,160);
         line(chrome,4,19,125,71,117,99,133);line(ink,3,147,80,156,61);oval(156,58,9,6,ink)
       }
       const fx=bike?104+17*Math.cos(phase):130,fy=bike?160+17*Math.sin(phase):138;
       line('#202b40',17,83,92,122,102+(fy-145)*.6,fx,fy-5);line(ink,9,fx-4,fy,fx+12,fy);line(snow,3,fx-6,fy+5,fx+14,fy+5);
       const a=bike?110:94;
       line(skin,11,a,37,a-4,55);head(a,28,bike?'#dc3b23':'#151a2e');
       poly(bike?'#72b930':'#cf3764',58,87,a-15,45,a+5,48,a+9,71,94,99,63,96);
       line(skin,10,a+1,58,125,81,151,80);line(bike?'#b5f252':'#f06890',16,a,57,116,73);
       oval(151,80,7,6,skin);line('#263546',13,a-20,55,64,79)
     }else{
       const thar=type==='thar';
       const glass=grad(14,90,'#395369','#142639','#111825');
       const body=thar?grad(89,113,'#fd5747','#b51a23','#710f22','#c52d25'):grad(85,108,'#ffffff','#bbcbd4','#f7efe0','#c5c5c3','#5f6872');
       rect(30,H-73,228,48,ink,12);
       twice(()=>{
         rect(21,H-73,38,72,'#0b0f16',9);rect(28,H-58,24,56,'#191f26',4);
         for(let i=0;i<5;i++)line('#080e17',2,24,H-12-i*9,51,H-16-i*9);
         line(ink,8,10,88,30,98);rect(1,77,23,19,'#151c25',6);rect(3,79,16,6,'#516071',3)
       });
       const rear=thar?210:187;
       rect(19,89,250,rear-89,body,18);
       poly(thar?'#262a30':body,19,105,33,14,48,6,240,6,255,14,269,105);
       rect(34,18,220,81,glass,10);
       poly('#d6e9fa39',39,23,124,23,58,90,39,90);
       twice(()=>{rect(65,65,38,31,'#08111b',8);line('#535e68',3,30,34,22,93)});
       for(let i=0;i<7;i++)line('#edaf7f46',.9,41,33+8*i,247,33+8*i);
       rect(32,3,224,14,'#131822',6);
       rect(116,12,56,5,red,3);rect(122,13,44,2,'#ffb395');
       line(ink,5,148,91,217,72);line('#040708',4,161,80,231,72);
       if(thar){
         twice(()=>{
           rect(33,116,34,51,'#301622',6);rect(37,120,26,42,red,4);
           rect(42,125,16,32,'#850b17',4);rect(38,140,23,8,'#fff8ce',2);
           rect(11,183,54,32,'#252631',5);rect(15,190,41,7,red,2);
           line('#ff9581',2,30,104,90,104);line('#4c1523',3,75,104,75,175)
         });
         rect(20,180,248,38,grad(180,38,'#39414a','#11151c','#292f36'),8);
         oval(144,125,66,66,'#0c1016');
         for(let j=0;j<36;j++){
           const a=j*tau/36;
           line('#252933',6,144+51*Math.cos(a),125+51*Math.sin(a),144+64*Math.cos(a+.03),125+64*Math.sin(a+.03))
         }
         oval(144,125,49,49,'#141924');oval(144,125,42,42,'#737e87');oval(144,125,38,38,ink);
         for(let j=0;j<5;j++){
           const a=j*tau/5;
           for(const n of [-1,1])line(chrome,5,144+10*Math.cos(a),125+10*Math.sin(a),144+36*Math.cos(a+n*.24),125+36*Math.sin(a+n*.24))
         }
         oval(144,125,14,14,'#4b535c');oval(144,125,10,10,ink);
         logo('THAR',229,177,12,43,snow)
       }else{
         twice(()=>{
           rect(41,8,34,6,chrome,3);poly(ink,18,112,80,110,98,125,83,133,24,136);
           line('#ff2940',7,25,131,25,115,69,115,81,125,108,125);
           line('#ffb290',2,27,131,27,114,68,114,79,124,107,124);
           rect(29,142,35,6,chrome,2);rect(26,167,34,8,'#bb0a1c',3)
         });
         line('#313844',5,82,126,206,126);
         rect(23,178,242,22,'#202632',7);rect(54,186,180,14,chrome,5);
         logo('C R E T A',144,116,13,89,ink);
         line('#737f86',2,76,136,97,139,190,139,212,136)
       }
       const py=thar?192:148;
       rect(96,py,96,22,ink,4);rect(99,py+2,90,18,snow,2);
       logo(thar?'KA 01 BLR':'KA 03 BLR',144,py+16,16,82,ink);
       if(night)for(const x of [46,242]){
         const bloom=c.createRadialGradient(x,py-35,1,x,py-35,51);
         bloom.addColorStop(0,'#ff8050bb');bloom.addColorStop(1,'#ff242100');oval(x,py-35,51,51,bloom)
       }
     }
     if(night){c.globalCompositeOperation='source-atop';rect(0,0,W,H,'#06112b38')}
   })
 }
 function roadSUV(type,night){
   const key=type+'.road.'+!!night;
   if(!cache.has(key))cache.set(key,paint({type,kind:'suv',side:1},0,night));
   return cache.get(key)
 }
 return {streetTick,streetItems,roadSUV}
})();

;
/* boards.js */
'use strict';
// Both official hosts share a small text-only feed. A failed request leaves the
// last good set in place. No X scripts, sign-in, or requests to the authors.
const streetQuotes=[];
const cityPosts=(()=>{
 const bundled=[
  {
    "handle": "sahilk",
    "text": "More good ramen in Bangalore — Jsan opened on Sunday.",
    "id": "2123304003312422922"
  },
  {
    "handle": "lightroastguy",
    "text": "Ordered the same, do try fraction 9 coffee roasters too",
    "id": "2028041143431364879"
  },
  {
    "handle": "sahilk",
    "text": "Landlords are asking for 1L rent in Cooke Town for a 3bhk. Have people lost their minds?"
  },
  {
    "handle": "lightroastguy",
    "text": "If anyone can help me with house hunting brokers and owners in the following area's of Bangalore it would be very much appreciated!"
  },
  {
    "handle": "sahilk",
    "text": "I’d any day live in Bangalore over Pune…"
  },
  {
    "handle": "lightroastguy",
    "text": "Thank you IG reels for introducing me to Terumasa Hino's music. Absolute legend…"
  },
  {
    "handle": "lightroastguy",
    "text": "Coffee adoption is here. Coffee maturity is still loading.",
    "id": "2007716154694087006"
  },
  {
    "handle": "sahilk",
    "text": "When you’re in HSR, you make a pit stop at Louie Bakeshop.",
    "id": "2126916144758215162"
  },
  {
    "handle": "lightroastguy",
    "text": "Wife’s advice on 1st day of 2026: Don’t make work your entire personality, there is life beyond work.",
    "id": "2006790364745839109"
  },
  {
    "handle": "sahilk",
    "text": "How's your Friday night going?",
    "id": "2126355522689597572"
  },
  {
    "handle": "lightroastguy",
    "text": "Same, main toh coffee shop jaake setup cost calculate karta hoon…",
    "id": "2007449723771191459"
  },
  {
    "handle": "sahilk",
    "text": "Cubbon Park is 300 acres.",
    "id": "2004220186128535729"
  },
  {
    "handle": "lightroastguy",
    "text": "Building a business changes you year after year.",
    "id": "2028755760180818196"
  },
  {
    "handle": "sahilk",
    "text": "Kuchina, a pasta bar by the Soka guys, opens on Sunday. Crack focaccia.",
    "id": "2120862401302335762"
  },
  {
    "handle": "lightroastguy",
    "text": "Last cup before heading back to BLR",
    "id": "2007804280061984835"
  },
  {
    "handle": "sahilk",
    "text": "Out of 208 places, 65 make the cut for my regulars/favorites.",
    "id": "1720420098245050685"
  },
  {
    "handle": "lightroastguy",
    "text": "I’m all in on the protein/healthy eating hype.",
    "id": "2027405412614668322"
  },
  {
    "handle": "sahilk",
    "text": "Crispy pork belly on black sesame veg curry is absolutely gorgeous.",
    "id": "2121456440900812959"
  },
  {
    "handle": "lightroastguy",
    "text": "More people need to open single-outlet specialty coffee shops."
  },
  {
    "handle": "lightroastguy",
    "text": "I worked at Uber and was closely involved during multiple driver strikes in Bangalore.",
    "id": "2007088446612152492"
  },
  {
    "handle": "lightroastguy",
    "text": "I can't wait to go to QBF in delhi and drink the best goddamn cortado. Looking forward!",
    "id": "1995137530493374568"
  },
  {
    "handle": "sahilk",
    "text": "Alright. Guess me cooking for the cookbook potlucks since 2016 is the experience I needed for the pivot.",
    "id": "2132712990348898509"
  },
  {
    "handle": "lightroastguy",
    "text": "Extremely poor milk frothing on the cortado, too thin and watery. They should work on it."
  },
  {
    "handle": "lightroastguy",
    "text": "Though I drink extremely light coffees so take this advice with a pinch of salt :)",
    "id": "2006722832085168284"
  }
];
 // Same approved, sourced text as the signs. No fetched content goes into HTML.
 streetQuotes.push(...bundled.slice(0,2));
 const cache=new Map(),plans=new WeakMap();
 function wrap(text){
  const lines=[''];
  for(const word of text.split(/\s+/)){
    const j=lines.length-1;
    if(lines[j]&&lines[j].length+1+word.length>34)lines.push(word);
    else lines[j]+=(lines[j]?' ':'')+word
  }
  return lines
 }
 function parse(rows){
  if(!Array.isArray(rows)||!rows.length||rows.length>2000)return null;
  const unique=new Set(),set=[];
  for(const row of rows){
   if(!row||!['sahilk','lightroastguy'].includes(row.handle)||typeof row.text!=='string')return null;
   const text=row.text.trim();
   if(!text||text.length>136||/[<>\u0000-\u001f\u202a-\u202e]|https?:\/\//i.test(text))return null;
   const lines=wrap(text);
   if(lines.length>4||lines.some(l=>l.length>34))return null;
   const key=row.handle+':'+text;
   if(unique.has(key))continue;
   const id=typeof row.id==='string'&&/^[0-9]{16,20}$/.test(row.id)?row.id:'';
   unique.add(key);set.push({id,handle:row.handle,lines,key,color:row.handle==='sahilk'?'#d0ff4e':'#ffbc80'})
  }
  return set.length&&new Set(set.map(r=>r.handle)).size===2?set:null
 }
 let posts=parse(bundled),lastAttempt=0;
 const day=()=>Math.floor((Date.now()+19800000)/86400000);
 async function refresh(){
  if(typeof window==='undefined'||typeof fetch!=='function')return;
  const host=window.location?.hostname;
  if(!['ring-rush-india.raj-chakraborti.chatgpt.site','rajarshichakraborti.github.io'].includes(host))return;
  if(Date.now()-lastAttempt<3600000)return;
  lastAttempt=Date.now();
  try{
   const r=await fetch('https://rajarshichakraborti.github.io/blr-highway-rush/billboards.json?d='+day(),{credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer'});
   if(!r.ok)return;
   const body=await r.text();
   if(body.length>720000)return;
   const next=parse(JSON.parse(body));
   if(next)posts=next
  }catch{}
 }
 refresh();
 function paint(c,post){
  const food=/coffee|roasters|bakeshop|ramen|focaccia|cortado|still where/i.test(post.lines.join(' '));
  c.fillStyle=post.handle==='sahilk'?'#071d1c':'#271510';c.fillRect(0,0,840,386);
  c.fillStyle=post.color;c.fillRect(0,0,840,10);
  c.textBaseline='middle';c.textAlign='left';
  c.font='bold 42px Arial';c.fillText('@'+post.handle,36,66,540);
  c.textAlign='right';c.font='bold 29px Arial';c.fillText(food?'FOOD TRAIL   /   X':'POST ON X',802,66,294);
  c.fillStyle='#384456';c.fillRect(36,108,768,2);
  c.fillStyle='#fff';c.textAlign='left';
  const n=post.lines.length;
  c.font='bold '+(n===1?77:n===2?54:n===3?49:44)+'px Cond,Arial,sans-serif';
  post.lines.forEach((text,i)=>c.fillText(text,36,244+(i-(n-1)/2)*55,768))
 }
 // Bake each banner directly onto one of three windowed building facades.
 // The wall, banner and doors are always projected as a single object.
 function building(index,night,post){
  const key=post.key+':'+index%3+':'+Number(night);
  if(cache.has(key))return cache.get(key);
  const style=index%3,base=scenery.facades[style];
  const b=document.createElement('canvas');b.width=base.width*2;b.height=base.height*2;
  const c=b.getContext('2d');c.drawImage(base,0,0,b.width,b.height);
  const width=b.width*.94,x=(b.width-width)*.5,y=b.height-171-width*386/840;
  c.translate(x,y);c.scale(width/840,width/840);
  c.fillStyle='#05081088';c.fillRect(-8,3,859,406);
  c.fillStyle=night?'#a1acbc':'#354353';c.fillRect(-6,-6,852,398);
  paint(c,post);
  if(cache.size>=6)cache.delete(cache.keys().next().value);
  cache.set(key,b);return b
 }

 function plan(g){
  const route=g.route,prior=plans.get(g);
  if(prior&&prior.works===g.works&&prior.service===g.service&&prior.route===route&&prior.group===route.group)return prior;
  const rows=posts.slice(),dayKey=day(),edition=rows[0].key;
  const prev=typeof storage==='undefined'?null:storage.get('nextBanner',null);
  // A new edition always leads. Between editions, short runs carry on
  // from the last building passed, even when the day rolls over.
  const first=route.group===4&&edition===bundled[0].handle+':'+bundled[0].text?1:0;
  const offset=prev?.edition===edition&&Number.isSafeInteger(prev.next)&&prev.next>=0?prev.next%rows.length:first;
  // Alternate authors at the entrance to a drive. Do not mutate the live
  // feed or replace already-planned building textures in an active race.
  if(route.city==='Bengaluru'&&route.theme!=='country'){
    const second=(offset+1)%rows.length;
    const swap=(a,b)=>{if(b>=0)[rows[a],rows[b]]=[rows[b],rows[a]]};
    if(route.id==='sol55'){
      swap(offset,rows.findIndex(p=>p.id==='2123304003312422922'));
      swap(second,rows.findIndex(p=>p.id==='2028041143431364879'))
    }
    if(rows[offset].handle===rows[second].handle){
      for(let j=2;j<rows.length;j++){
        const i=(offset+j)%rows.length;
        if(rows[i].handle!==rows[offset].handle){swap(second,i);break}
      }
    }
  }
  const p={rows,route,group:route.group,works:g.works,service:g.service,spots:[],cursor:0,edition,day:dayKey};
  plans.set(g,p);
  if(route.theme==='country'||route.city!=='Bengaluru')return p;
  const step=route.group===3||route.group===4?165:285;
  for(let base=63;base<route.length;base+=step){
   for(const delta of [0,38,-34,71,-50,96]){
    const z=base+delta;
    // Preserve the open approach to the airport canopy and Hebbal Lake.
    if(route.id==='airport'&&typeof terminalDistance==='function'&&
       (terminalDistance(route,z)<680||route.stops?.[0]==='Hebbal'&&z<330||
       route.stops?.at(-1)==='Hebbal'&&route.length-z<330))continue;
    if(z<48||z>route.length-14||z-(p.spots.at(-1)?.z??-200)<100||
       g.works?.some(w=>z>=w.start-18&&z<=w.end+18)||
       g.service?.stations?.some(s=>Math.abs(z-s)<55)||
       g.gates?.some(s=>Math.abs(z-s.z)<16))continue;
    const n=p.spots.length,index=(n+offset)%rows.length;
    const side=n%2&&route.id!=='hosur'?1:-1;
    p.spots.push({index,z,side});
    break
   }
  }
  return p
 }
 function inRange(g,near,far){
  const p=plan(g);
  return p.spots.filter(o=>o.z>=near&&o.z<=far)
 }
 function add(g,k,block){
  const start=120*k,p=plan(g);
  let latest;
  while(p.cursor<p.spots.length&&p.spots[p.cursor].z<g.dist+8)latest=p.spots[p.cursor++];
  if(latest&&typeof storage!=='undefined')storage.set('nextBanner',{day:p.day,edition:p.edition,next:(latest.index+1)%p.rows.length});
  for(const {z,index,side} of inRange(g,start-22,start+214)){
   for(let j=block.length-1;j>=0;j--){
    const sprite=block[j];
    const foreground=sprite.z>=z-90&&sprite.z<=z+18&&sprite.x*side>g.half;
    if(!foreground||!sprite.art)continue;
    const lamp=typeof lamps!=='undefined'&&lamps.includes(sprite.art);
    const canopy=scenery.trees?.includes(sprite.art);
    // Leave a clear read of the post for the final 46 m. Before that, a
    // player should still pass through Hosur Road's continuous rain trees.
    if(canopy&&sprite.squash&&sprite.z<z-46&&typeof visualStyle!=='undefined'&&visualStyle==='cinematic')continue;
    if(lamp||canopy||(!sprite.road&&sprite.z>=z-46))block.splice(j,1)
   }
   if(z<start||z>=start+120)continue;
   block.push({art:building(index,g.night,p.rows[index]),banner:true,z,x:side*(g.half+10.5),w:18,road:true})
  }
  return block
 }
 return {add,inRange,refresh}
})();

// Stylised landmarks keyed to adjacent stops. Reverse journeys mirror the street.
const cityLandmarks=(()=>{
 const sites=[
  ['Cooke Town','Frazer Town',.27,1,"THOM’S BAKERY",'& SUPERMARKET','bakery','#93262c'],
  ['Frazer Town','Shivajinagar',.88,-1,'RUSSELL MARKET','SHIVAJINAGAR','market','#804534'],
  ['Koramangala 5th Block','Adugodi',.37,-1,'NEXUS','KORAMANGALA MALL','mall','#843768'],
  ['Hebbal','Esteem Mall',.77,-1,'ESTEEM MALL','HEBBAL','mall','#145874'],
  ['Veerannapalya','Manyata Tech Park',.79,1,'EMBASSY MANYATA','BUSINESS PARK','tower','#16584d'],
  ['Devarabisanahalli','Ecospace',.77,-1,'RMZ ECOSPACE','BELLANDUR','tower','#164166'],
  ['Moti Bagh','AIIMS',.89,1,'AIIMS','NEW DELHI','hospital','#144576'],
  ['AIIMS','South Extension',.87,-1,'SOUTH EXTENSION','MARKET','shops','#90422b'],
  ['JNU','IIT Delhi',.77,1,'IIT DELHI','HAUZ KHAS','college','#77362a'],
  ['Nehru Place','Kalkaji',.7,-1,'LOTUS TEMPLE','KALKAJI','lotus','#225962']
 ];
 const cache=new Map();
 function facade(i,night){
  const key=i*2+Number(!!night);
  if(cache.has(key))return cache.get(key);
  const [,,,,name,caption,kind,brand]=sites[i],tower=kind==='tower'||kind==='hospital'||kind==='college',bakery=kind==='bakery',market=kind==='market';
  const tile=document.createElement('canvas');tile.width=720;tile.height=tower?818:bakery?446:566;
  const c=tile.getContext('2d'),h=tile.height;
  const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const oval=(col,x,y,w,h)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()};
  const label=(s,y,px,family='Arial')=>{c.font='bold '+px+'px '+family;c.textAlign='center';c.fillStyle='#fff7dc';c.fillText(s,360,y,650)};
  const edge=night?'#3b4048':'#9e8469',stone=night?'#555560':'#edd4ae',dark=night?'#111824':'#23303d';
  if(kind==='lotus'){
   // The nine-sided temple seen beyond the trees. Layered curved marble shells.
   for(const d of [0,-1,1,-2,2,-3,3]){
    const tip=360+d*110,y=12+Math.abs(d)**2*30,x=360+d*41;
    c.beginPath();c.moveTo(x-96,429);
    c.quadraticCurveTo(x-122,y+82,tip,y);
    c.quadraticCurveTo(x+122,y+82,x+96,429);
    c.fillStyle=night?'#9eb4cf':'#fff9ec';c.fill();
    c.beginPath();c.moveTo(x,429);c.lineTo(tip,y);
    c.quadraticCurveTo(x+122,y+82,x+96,429);
    c.fillStyle=night?'#546b85':'#b7c5cc';c.fill();
   }
   rect(dark,68,422,584,52);
   for(let x=82;x<656;x+=50)rect(stone,x,416,8,60);
   for(let j=0;j<14;j++)oval(night?'#1e372d':'#336445',30+50*j,469,30,45+(j%3)*15);
   rect(brand,33,448,654,118);rect('#f6d593',34,448,652,5);
   label(name,523,69);label(caption,557,29);
   if(cache.size>=5)cache.delete(cache.keys().next().value);
   cache.set(key,tile);return tile
  }
  rect(dark,18,84,684,h-84);
  rect(stone,12,68,696,h-93);
  if(market){
   // Domed turrets, recessed arches and flower stalls.
   for(const x of [72,648]){
    oval(edge,x,63,48,52);rect('#bca77e',x-3,0,6,14);
    rect(edge,x-54,61,108,181);
    rect(stone,x-46,69,92,169);
    oval(dark,x,128,26,42);rect(dark,x-26,124,52,91);
    rect(edge,x-5,80,10,138)
   }
   oval(edge,360,118,169,103);oval(stone,360,122,152,89);
   rect(stone,163,121,394,102);
   oval(edge,360,116,63,63);oval(dark,360,116,51,51);
   for(let j=0;j<16;j++){
    const r=Math.PI*j/8;oval('#edc898',360+39*Math.cos(r),116+39*Math.sin(r),3,3)
   }
   rect('#eacea3',357,83,6,35);rect('#eacea3',357,113,26,6);
   for(let x=150;x<600;x+=420){oval(dark,x,150,28,36);rect(dark,x-28,150,56,75)}
  }else{
   const floors=tower?8:bakery?1:3,top=tower?44:bakery?38:55;
   rect(edge,25,top-8,668,h-294-top);
   rect(stone,18,top-12,684,13);
   for(let j=0;j<floors;j++){
    const step=(h-301-top)/floors,y=top+j*step;
    rect(dark,38,y,644,step-5);
    for(let u=0;u<15;u++){
     const x=43+u*42;
     const glass=night?((j*23+u*17)%9<3?'#eac281':'#192b43'):['#426279','#6488a2','#7a9cb2','#6488a2'][Math.floor((u+j*.47)%4)];
     rect(glass,x,y+3,39,step-11);
     rect('#dbf3ff35',x+2,y+3,4,step-14);
     rect('#172e3e77',x,y+step*.59,40,3)
    }
   }
   if(bakery){
    rect(dark,45,top-29,126,20);
    rect(stone,20,top+75,680,6);
    for(let x=20;x<700;x+=19)rect(edge,x,top+76,3,47)
   }else for(let x=42;x<=660;x+=206){
    rect(edge,x,top-21,24,h-top-275);rect(stone,x,top-21,14,h-top-275)
   }
  }
  if(kind==='college'){
   for(let x=31;x<680;x+=83){
    rect(night?'#68352a':'#ad5839',x,19,28,499);
    for(let y=24;y<488;y+=17)rect('#44211670',x,y,28,2)
   }
   rect('#caa774',20,12,676,14)
  }
  if(kind==='hospital'){
   for(let y=40;y<510;y+=59)rect(stone,16,y,688,16);
   rect(dark,22,9,674,37);rect(stone,24,9,670,5)
  }
  if(kind==='shops')for(let j=0;j<6;j++){
   const x=31+110*j;
   rect(['#93683b','#6a2344','#19314e'][j%3],x,70,101,164);
   rect('#f4be81',x+6,83,90,4);
   oval('#f8d7ae',x+52,115,11,13);rect('#e4bb85',x+47,126,10,15);
   rect(['#ffe995','#ff775d','#86ccfa'][j%3],x+28,135,47,72);
   rect('#f4be81',x+6,212,90,4)
  }
  // Recessed glazing, warm shelf lights and inset double doors.
  rect(dark,22,h-210,676,197);
  for(let j=0;j<8;j++){
   const x=33+j*82,door=j===3||j===4;
   rect(door?'#2a3b4b':night?'#754a30':'#674c3c',x,h-156,77,139);
   if(!door){
    rect('#ffe9a0',x+6,h-146,65,6);
    for(let q=0;q<3;q++){
     const y=h-112+q*35;
     rect('#342938',x,y+8,77,7);
     for(let u=0;u<5;u++)oval((bakery?['#f3b861','#f0d09a','#da9151']:['#ce6652','#ebbb6b','#85ae89'])[(j+u+q)%3],x+8+u*15,y,7,5+u%2*2)
    }
   }else rect('#ecdeb1',x+(j===3?65:8),h-100,4,38);
   rect('#d2f2ff24',x+6,h-155,15,138)
  }
  rect('#15162177',0,h-304,720,168);rect(dark,4,h-311,712,142);
  rect(brand,8,h-307,704,133);rect('#ffdf89',10,h-304,700,4);
  if(night){c.shadowBlur=10;c.shadowColor='#ffd581'}
  label(name,h-222,77,bakery||market?'Georgia,serif':'Arial');label(caption,h-182,34);
  c.shadowBlur=0;
  for(let j=0;j<24;j++){
   const x=12+j*29;
   rect((bakery||market)&&j%2===0?'#f7deb2':brand,x,h-172,29,19);
   rect('#190c2555',x,h-160,29,10)
  }
  rect(edge,12,h-15,696,13);rect(stone,16,h-16,688,5);
  for(const x of [42,676]){
   rect('#a26349',x-21,h-52,42,45);rect('#db9163',x-24,h-52,48,8);
   for(let j=-1;j<=1;j++)oval(j?'#2c6041':'#508449',x+16*j,h-73+10*Math.abs(j),16,29)
  }
  if(cache.size>=5)cache.delete(cache.keys().next().value);
  cache.set(key,tile);return tile
 }
 function inRange(g,near,far){
  const r=g.route,out=[];
  if(!r.stops||!r.marks)return out;
  sites.forEach(([from,to,t,side,name],index)=>{
   const a=r.stops.indexOf(from),b=r.stops.indexOf(to);
   if(a<0||b<0||Math.abs(a-b)!==1)return;
   const z=Math.round(r.marks[a]+t*(r.marks[b]-r.marks[a]));
   if(z<near||z>far||g.works?.some(w=>z>=w.start-14&&z<=w.end+14)||
     g.service?.stations?.some(p=>Math.abs(z-p)<50))return;
   const board=cityPosts.inRange(g,z-65,z+65)[0];
   if(board)side=-board.side;
   else if(a>b)side*=-1;
   out.push({name,index,z,side})
  });
  return out
 }
 function add(g,k,block){
  const start=k*120;
  for(const {z,side,index,name} of inRange(g,start-22,start+179)){
   for(let j=block.length-1;j>=0;j--){
    const v=block[j];
    if(!v.art||v.x*side<=g.half||v.z<z-53||v.z>z+15)continue;
    if(!v.road||v.art===g.street?.stop||(typeof lamps!=='undefined'&&lamps.includes(v.art)))block.splice(j,1)
   }
   if(z>=start&&z<start+120){
    const w=index===0?18:index<3?21:25;
    block.push({landmark:name,art:facade(index,g.night),z,x:side*(g.half+w*.5+1.65),w,road:true,rise:.11})
   }
  }
  return block
 }
 return {add,inRange}
})();

// These are in-game excerpts of two previously sourced food posts.
// Links never load a social widget and only open on a deliberate click.
const localPicks=(()=>{
 const names=['Jsan · ramen','Fraction 9 · coffee'];
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const cards=(detail)=>streetQuotes.map((r,i)=>{
   const label=detail?'Read @'+r.handle+' on X':names[i];
   const text='<b>@'+r.handle+'</b><span>'+esc(r.text)+'</span>';
   if(detail)return '<a class="post51" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" href="https://x.com/'+r.handle+'/status/'+r.id+'">'+text+'<small>'+names[i]+' ↗</small></a>';
   return '<span class="post51" title="'+esc(r.text)+'">'+text+'</span>'
 }).join('');
 function banner(){
   return '<button class="headlines51" data-cmd="foodPosts" aria-label="Food trail · Sahil and Light Roast"><strong>Food trail ↗</strong>'+cards(false)+'</button>'
 }
 function trail(stops,dist){
   const next=stops.find(p=>p.z>=dist);
   const label=next?'<p class="pick51"><strong>'+(dist?'Up ahead':'First stop')+' · '+esc(next.name)+'</strong><span>'+esc(next.dish)+' · '+formatDistance(next.z-dist)+'</span></p>':'';
   return '<div class="tips51"><div>'+cards(true)+'</div>'+label+'</div>'
 }
 return {banner,trail}
})();

;
/* food.js */
'use strict';
// The route is an illustration. Fractions belong to the leg between two
// junctions, so every section, length and direction gets its own mileposts.
const foodTrail=(()=>{
 const base='https://sahilk.in/blog/';
 const guide='bangalore-food-recommendations';
 // Community stops use the same junctions and direction handling as food picks.
 // The street addresses are for Google Maps only. The race is schematic.
 const cafes=[
  {name:'Still Coffee',area:'Kodihalli',street:'4121, 19th Main, 6th Cross Road, HAL 2nd Stage',pin:'560008',
   leg:['Indiranagar','Domlur Flyover',.64],route:'sol55'},
  {name:'Lucid Dreams Coffee',area:'Koramangala',street:'3rd Cross Road, KHB Colony, 5th Block',pin:'560095',
   leg:['Sony World','Koramangala 5th Block',.51],route:'cooke'},
  {name:'Calm Coffee',area:'Jayanagar',street:'1881, Ground Floor, 11th Main, 39th Cross Road, 4th T Block East',pin:'560041',
   leg:['Jayadeva','JP Nagar',.28],route:'south',turnoff:'Jayanagar turn-off at Jayadeva'},
  {name:'Juno Coffee Club',area:'HSR Layout',street:'385, Ground Floor, 28th Main, 10th Cross Road, Sector 1',pin:'560102',
   leg:['Agara Lake','HSR Layout',.34],route:'east'}
 ];
 const bakery={name:'SAPA Sourdough & Pastry',area:'Gokulam',city:'Mysuru',pin:'570002',
  street:'3037, 1st Main Road, Gokulam 1st Stage',leg:['Gokulam','SAPA',.7],route:'sapa'};
 function mapsLink(cafe){
  const q=[cafe.name,cafe.street,cafe.area,(cafe.city||'Bengaluru')+', Karnataka '+cafe.pin,'India'].join(', ');
  return 'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(q)
 }
 const places=[
  ['Cooke Town','Frazer Town',.72,'Sharief Bhai','Mosque Road','Mutton biryani'],
  ['Frazer Town','Ulsoor Lake',.73,'Maverick & Farmer','Ulsoor','Turkish eggs'],
  ['Ulsoor Lake','Trinity Circle',.73,'Wabi Sabi','The Oberoi, MG Road','Peking duck'],
  ['Trinity Circle','Victoria Layout',.28,'LUPA','MG Road','Tiramisu'],
  ['Ejipura','Sony World',.75,'Blue Tokai','Koramangala','Iced light-roast pour-over'],
  ['Sony World','Koramangala 5th Block',.29,'Kebapci','Koramangala','Chicken mandi rice'],
  ['Sony World','Koramangala 5th Block',.74,'Empire','Koramangala 5th Block','Local landmark',null],
  ['Koramangala 5th Block','Adugodi',.74,'Sour House','Koramangala','Passion fruit cruffin'],
  ['Frazer Town','Shivajinagar',.58,'KP Bakery','Shivajinagar','Khoya naan'],
  ['Cubbon Road','Lavelle Road',.72,'Go Native','Lavelle Road','Raw mango rasam vada'],
  ['Indiranagar','Domlur Flyover',.15,'Jsan','Indiranagar','Kurume tonkotsu ramen','jsan-indiranagar'],
  ['Indiranagar','Domlur Flyover',.45,'Kuchina','Indiranagar','Chilli focaccia & brown butter','kuchina-indiranagar-preview'],
  ['Indiranagar','Domlur Flyover',.83,'Nāvu Kitchen','Domlur','Cauliflower brûlée'],
  ['Sony World','SOL55',.57,'Tenzin Kitchen','Koramangala','Pork momos'],
  ['Agara Lake','HSR Layout',.71,'Shades of Coffee','HSR Layout','Flat white'],
  ['JP Nagar','Puttenahalli',.35,'Benki Coffee','JP Nagar','Takeaway coffee'],
  ['Hennur','Kalyan Nagar',.75,'Arirang','Kammanahalli','Korean fried chicken'],
  ['Kogilu Cross','Bagalur Cross',.73,'Farmlore','Bagalur turn-off','Seasonal tasting menu'],
  ...cafes.concat(bakery).map(c=>[...c.leg,c.name,c.area,c===bakery?'Bakery':'Coffee stop',null,c])
 ];
 const mapped=new WeakMap();
 function list(r){
  if(!r?.marks||!r.stops||r.group===4)return [];
  if(mapped.has(r))return mapped.get(r);
  const out=[];
  places.forEach(([from,to,t,name,area,dish,article=guide,venue],i)=>{
   const a=r.stops.indexOf(from),b=r.stops.indexOf(to);
   if(a<0||b<0||Math.abs(b-a)!==1)return;
   const span=Math.abs(r.marks[b]-r.marks[a]),offset=Math.round(span*t);
   const z=r.marks[a]+(b>a?offset:-offset);
   out.push({i,name,area,dish,z,venue,local:!article,source:article?base+article:null,
    leg:Math.min(a,b),side:((i%2)?1:-1)*(b>a?1:-1)})
  });
  out.sort((a,b)=>a.z-b.z);mapped.set(r,out);return out
 }
 // A small enamel marker in the large atlas only. The driving HUD stays clear.
 function pins(c,r,line,layout){
  for(const p of list(r)){
   const a=p.leg,u=(p.z-r.marks[a])/(r.marks[a+1]-r.marks[a])*8,k=a*8+Math.floor(u);
   const f=u%1,x=line[k][0]*(1-f)+line[k+1][0]*f,y=line[k][1]*(1-f)+line[k+1][1]*f;
   if(p.venue){
    const isBakery=p.venue===bakery,color=isBakery?'#ffc2dc':'#79efda';
    // Offset the cup from the racing line so nearby food dots stay visible.
    const angle=Math.atan2(line[k+1][1]-line[k][1],line[k+1][0]-line[k][0]);
    let best=Infinity,X=x,Y=y;
    for(const radius of [15,23,31])for(const turn of [2,-2,1,-1,3,-3,0,4]){
     const dir=angle+turn*Math.PI/4,px=x+Math.cos(dir)*radius,py=y+Math.sin(dir)*radius;
     if(layout&&(px<10||py<10||px>layout.w-10||py>layout.h-10))continue;
     const blocked=layout?.boxes.some(([l,t,r,b])=>px>l-10&&px<r+10&&py>t-10&&py<b+10);
     const hits=line.some(([a,b])=>Math.hypot(a-px,b-py)<12);
     const score=(blocked?100:0)+(hits?50:0)+radius;
     if(score<best){best=score;X=px;Y=py}
    }
    layout?.boxes.push([X-9,Y-9,X+9,Y+9]);
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=1.6;c.stroke();
    c.beginPath();c.arc(X,Y,8.5,0,Math.PI*2);c.fillStyle=color;c.fill();
    c.strokeStyle='#092932';c.stroke();
    if(isBakery){
     // A loaf with three slashes for the Mysuru bakery.
     c.fillStyle='#092932';c.beginPath();c.roundRect(X-5.7,Y-3.5,11.4,7,3.5);c.fill();
     c.strokeStyle=color;c.lineWidth=1.1;
     for(const dx of [-2.5,0,2.5]){c.beginPath();c.moveTo(X+dx+1,Y-3.5);c.lineTo(X+dx,Y-.6);c.stroke()}
     continue
    }
    c.beginPath();c.arc(X+2,Y-.5,2,0,Math.PI*2);c.stroke();
    c.fillStyle='#092932';c.fillRect(X-4,Y-3,6.5,5);c.fillRect(X-4,Y+3,8,1);
    continue
   }
   c.beginPath();c.arc(x,y,3.8,0,Math.PI*2);c.fillStyle=p.local?'#edf3fa':'#ffb152';c.fill();
   c.strokeStyle='#2b160c';c.lineWidth=1.6;c.stroke()
  }
 }
 const planned=new WeakMap(),tiles=new Map();
 function plan(g){
  const prev=planned.get(g);
  if(prev&&prev.route===g.route&&prev.works===g.works&&prev.service===g.service)return prev.spots;
  const spots=[];
  // Plan existing storefronts first so adding coffee cannot displace one.
  const stops=list(g.route);
  for(const spot of [...stops.filter(p=>!p.venue),...stops.filter(p=>p.venue)]){
   // Keep other façades and service areas visible. If roadworks cover the
   // frontage, move the shop inside the same leg or keep only its atlas entry.
   for(const d of [0,21,-21,44,-44,72,-72,102,-102,140,-140,84,-84]){
    const z=spot.z+d;
    if(z<g.route.marks[spot.leg]+25||z>g.route.marks[spot.leg+1]-25||
       g.works?.some(w=>z>=w.start-20&&z<=w.end+20)||
       g.service?.stations?.some(s=>Math.abs(s-z)<56)||g.gates?.some(s=>Math.abs(s.z-z)<20))continue;
    const neighbours=[...cityPosts.inRange(g,z-80,z+80),...cityLandmarks.inRange(g,z-75,z+75),
      ...spots.filter(s=>Math.abs(s.z-z)<90)];
    const side=[spot.side,-spot.side].find(n=>neighbours.every(s=>s.side!==n));
    if(!side)continue;
    spots.push({...spot,z,side});break
   }
  }
  spots.sort((a,b)=>a.z-b.z);
  planned.set(g,{spots,route:g.route,works:g.works,service:g.service});return spots
 }
 // Signs are part of the building. The photo panels show the two city
 // scenes in the game, independent of the restaurants' real architecture.
 function facade(p,night,wet){
  const photo=night||wet?'monsoon':'canopy';
  const key=p.i+'/'+night+'/'+photo;
  if(tiles.has(key))return tiles.get(key);
  const tile=document.createElement('canvas');tile.width=720;tile.height=548;
  const c=tile.getContext('2d'),h=tile.height;
  const [brand,trim]=p.venue===bakery?['#591d3a','#ffc2dc']:p.venue?['#13403e','#79efda']:[['#84331c','#ffc15d'],['#094544','#91efca'],['#612832','#ffc0a5'],['#232e4c','#95cfff']][p.i%4];
  const rect=(t,x,y,w,h)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  const label=(text,y,size,col,family='Cond')=>{
   c.fillStyle=col;c.font='700 '+size+'px '+family+',sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,360,y,652)
  };
  rect(night?'#282329':'#9a806d',8,0,704,h);
  rect('#202328',19,10,682,166);
  const image=art(photo);
  function mural(){
   if(!image.naturalWidth)return;
   c.drawImage(image,0,photo==='monsoon'?270:362,600,145,24,14,672,157);
   rect('#0003',24,14,672,157);
   for(let i=1;i<4;i++)rect('#1f2932',21+i*168,14,6,157)
  }
  if(image.complete)mural();else image.addEventListener?.('load',mural,{once:true});
  rect('#0b111b',0,178,720,183);rect(brand,7,185,706,168);
  rect(trim,8,185,704,5);rect(trim,8,348,704,5);
  label(p.venue===bakery?'MYSURU   /   BAKERY':p.venue?'BENGALURU   /   COFFEE STOP':p.local?'BENGALURU   /   LOCAL LANDMARK':'SAHIL KHAN    /    sahilk.in',213,31,trim);
  c.shadowColor=night?trim:'#0006';c.shadowBlur=night?9:2;
  label(p.name.toUpperCase(),267,76,'#fff9e8');
  c.shadowBlur=0;label(p.venue?.turnoff||(p.local?p.area:p.dish),324,34,'#fff1d6');
  rect('#231d1b',16,364,688,177);
  for(let x=26;x<680;x+=84){
   const glass=c.createLinearGradient(0,383,0,532);
   glass.addColorStop(0,night?'#ffb558':'#465969');glass.addColorStop(1,night?'#422211':'#202e3a');
   rect(glass,x,387,79,144);rect('#281b14',x+38,386,3,142);
   for(let j=0;j<3;j++)rect('#120e0c77',x,445+j*26,79,5);
   rect('#30251d',x+37,395,3,21);rect('#ffe1a0',x+23,411,31,7);
   rect('#fff1d0',x+31,418,15,4)
  }
  for(let k=0;k<24;k++){
   rect(k%2?brand:'#ffe3b2',k*30,360,30,36);
   rect('#130c2155',k*30,384,30,12)
  }
  rect('#c5aa8e',4,h-12,712,10);
  if(tiles.size>=6)tiles.delete(tiles.keys().next().value);
  tiles.set(key,tile);return tile
 }
 function add(g,k,block){
  const start=k*120;
  for(const p of plan(g)){
   const {z,side}=p;
   if(z<start-20||z>start+180)continue;
   for(let j=block.length-1;j>=0;j--){
    const v=block[j];
    if(!v.art||v.x*side<=g.half||v.z<z-55||v.z>z+16)continue;
    if(!v.road||v.art===g.street?.stop||(typeof lamps!=='undefined'&&lamps.includes(v.art)))block.splice(j,1)
   }
   if(z>=start&&z<start+120){
    const w=18;
    block.push({restaurant:p.name,art:facade(p,g.night,typeof prefs!=='undefined'&&prefs.rain),z,
     x:side*(g.half+w*.5+1.55),w,road:true,rise:.12})
   }
  }
  return block
 }
 function button(r){
  const n=list(r).length;
  if(!n)return '';
  return '<button class="foodLink" data-cmd="food"><i></i>Food trail'+(r.id==='sapa'?' · SAPA':' &amp; coffee')+' <b>'+n+'</b>'+icon('next')+'</button>'
 }
 let parent='',original,route,wet=false;
 function open(r,coffee=false){
  parent=panel;original=r;
  route=r||runRoute(routes.findIndex(v=>v.id==='cooke'),false);
  wet=!!(prefs.rain||isNight(route));
  panel='food';coffee?paintCoffee():paint()
 }
 function openCoffee(){open(null,true)}
 function venueRoute(cafe){
  // Keep the player's section and direction if the stop is already on it.
  if(list(route).some(p=>p.venue===cafe))return route;
  if(original&&list(original).some(p=>p.venue===cafe))return original;
  return runRoute(routes.find(v=>v.id===cafe.route).i,false)
 }
 function paintCoffee(){
  const live=mode==='paused';
  const cards=cafes.map((cafe,i)=>{
   const r=venueRoute(cafe),here=r===route;
   const name='<strong>'+cafe.name+'</strong><small>'+(cafe.turnoff||cafe.area)+'</small>';
   const journey='<span>'+r.name+'</span>';
   const main=live&&!here?'<div>'+name+journey+'</div>':
    '<button data-cmd="cafe'+i+'">'+name+journey+icon('next')+'</button>';
   return '<li>'+main+'<a href="'+mapsLink(cafe)+'" target="_blank" rel="noopener noreferrer" aria-label="'+cafe.name+' on Google Maps">Maps ↗</a></li>'
  }).join('');
  sheet('Coffee stops','<div class="coffeeGuide"><p>Raj’s community picks · Bengaluru</p>'+
   '<p>'+(live?'Resume your drive to follow the mint cup on your route.':'Tap a café to see its driving route. Look for the mint cup on the route map.')+'</p>'+
   '<ul>'+cards+'</ul><p>Game locations are approximate. Maps opens the street address in Google Maps.</p>'+
   btn('foodList','Back to food trail')+'</div>')
 }
 function photo(){
  return '<img src="art/'+(wet?'monsoon':'canopy')+'.webp" alt="'+(wet?'Rain on a Bengaluru flyover at night':'Bengaluru street shaded by trees')+'">'+
   '<span>ಬೆಂಗಳೂರು <small>BENGALURU</small></span><b>'+(wet?'Night rain':'Daylight')+' &nbsp; ⇄</b>'
 }
 function paint(selected){
  const live=mode==='paused',stops=list(route),n=stops.filter(p=>!p.local).length;
  const options=live?'':[...routes].sort((a,b)=>Number(!!b.urban)-Number(!!a.urban)).map(v=>{
   const r=v.i===route.i?route:v.i===original?.i?original:runRoute(v.i,false);
   return list(r).length?'<option value="'+v.i+'"'+(v.i===route.i?' selected':'')+'>'+r.name+(r.custom?' · Section':'')+'</option>':''
  }).join('');
  const head=live?'<h4>'+route.name+'</h4>':'<select id="foodRoute" aria-label="Food route">'+options+'</select>';
  const items=stops.map(p=>{
   const done=live&&g.dist>=p.z;
   const label=done?'Passed':formatDistance(p.z-(live?g.dist:0));
   if(p.venue){
    return '<li class="'+(p.venue===bakery?'foodBakery':'foodCoffee')+(done?' foodPassed':'')+'"><a href="'+mapsLink(p.venue)+'" target="_blank" rel="noopener noreferrer">'+
     '<span><strong>'+p.name+'</strong><small>'+(p.venue.turnoff||p.area)+' · Google Maps ↗</small></span><b>'+label+'</b></a></li>'
   }
   const body='<span><strong>'+p.name+'</strong><small>'+p.area+' · '+p.dish+'</small></span><b>'+label+'</b>';
   return '<li class="'+(done?'foodPassed ':'')+(p.local?'foodLocal':'')+'">'+(p.local?'<div>'+body+'</div>':
    '<a href="'+p.source+'" target="_blank" rel="noopener noreferrer">'+body+'<em aria-label="Read Sahil’s post">↗</em></a>')+'</li>'
  }).join('');
  const sapa=stops.some(p=>p.venue===bakery);
  const coffee=stops.find(p=>p.venue&&p.venue!==bakery&&(!selected||p.venue===selected));
  const bakeryLink=live?'':sapa?
   '<button class="foodTrip" data-job="sapa">SAPA challenge · Bengaluru → Mysuru '+icon('next')+'</button>':
   '<button class="foodTrip" data-cmd="sapaFood">Mysuru road trip · SAPA bakery '+icon('next')+'</button>';
  const feature=coffee?'<div class="coffeeFeature"><span>'+coffee.name+' · '+formatDistance(coffee.z)+' from start</span>'+
   (coffee.venue.turnoff?'<small>'+coffee.venue.turnoff+'</small>':'')+'</div>':'';
  sheet('Food trail','<div class="foodTabs">'+
   '<a class="foodCredit" href="https://sahilk.in/blog" target="_blank" rel="noopener noreferrer">Sahil Khan’s picks <span>↗</span></a>'+
   '<button data-cmd="coffeeList">Coffee stops · '+cafes.length+' '+icon('next')+'</button></div>'+
   (typeof localPicks!=='undefined'?localPicks.trail(stops,live?g.dist:0):'')+bakeryLink+'<div class="foodGuide">'+(sapa?'<div class="cityPhoto"><img src="art/mysuru.webp" alt="Illustrated bakery in Gokulam"><span>ಮೈಸೂರು <small>MYSURU</small></span></div>':'<button class="cityPhoto'+(wet?' wet':'')+'" data-cmd="foodPhoto" aria-label="Switch Bengaluru photo">'+photo()+'</button>')+
   head+(selected?feature:'')+'<div class="foodMeta"><span>'+stops.length+(stops.length===1?' stop':' stops')+' · '+kmLabel(route.length/1000)+'</span><span>'+(live?'Distance ahead':'From '+route.stops[0])+'</span></div>'+
   btn(live?'resume':'foodGo',icon('flag')+(live?'Resume drive':parent==='grid'&&route===original?'Back to race setup':'Drive this route'),true)+
   '<p>'+(sapa?'The pink loaf marks <a href="https://www.sapabakery.com/" target="_blank" rel="noopener noreferrer">SAPA bakery ↗</a> in Gokulam, Mysuru. ':'')+(n?'Orange dots mark Sahil’s picks. Tap one to read his post. ':'')+(coffee?'Mint cups mark Raj’s coffee stops. Tap a café for Google Maps.':'')+'</p>'+
   '<ol>'+items+'</ol><p class="note">Game distances are approximate. '+(n?'Sahil Khan’s picks come from his 2023 guide and 2026 reviews. ':'')+'Restaurant menus and locations may change.</p>'+
   btn('close',live?'Back to map':parent==='routes'?'Back to routes':parent==='stops'?'Back to checkpoints':parent==='grid'?'Back to race setup':'Back to garage')+'</div>');
  if(!live)$('#foodRoute').onchange=e=>{
   const i=Number(e.target.value);route=original?.i===i?original:runRoute(i,false);
   paint();$('#foodRoute').focus({preventScroll:true})
  }
 }
 function back(){
  panel=parent;
  if(panel==='routes')restorePicker();
  else if(panel==='grid')grid.paint();
  else if(panel==='stops'||panel==='map')stopSheet();
  else dismiss()
 }
 function action(cmd){
  if(cmd==='foodPosts'&&mode==='home'){
    if(typeof career!=='undefined')career.setBrowse(false);
    if(typeof welcome!=='undefined'&&!$('#welcome')?.hidden)welcome.garage?.();
    const i=routes.findIndex(r=>r.id==='sol55');
    open(runRoute(i,false));return true
  }
  if(cmd==='food'){
   open(mode==='paused'?g.route:panel==='grid'?grid.currentRoute():previewRoute());
   return true
  }
  if(panel!=='food')return false;
  if(cmd==='sapaFood'&&mode==='home'){
   route=venueRoute(bakery);paint();return true
  }
  if(cmd==='coffeeList'){paintCoffee();return true}
  if(cmd==='foodList'){paint();return true}
  if(/^cafe[0-9]+$/.test(cmd)){
   const cafe=cafes[Number(cmd.slice(4))];
   if(!cafe)return false;
   const r=venueRoute(cafe);
   if(mode==='paused'&&r!==route)return false;
   route=r;paint(cafe);return true
  }
  if(cmd==='foodPhoto'){
   wet=!wet;
   const b=$('.cityPhoto');b.classList.toggle('wet',wet);b.innerHTML=photo();
   return true
  }
  if(cmd!=='foodGo'||mode!=='home')return false;
  if(parent==='grid'&&route===original){back();return true}
  mapRoute=route.i;mapReverse=route.reverse;mapLong=route.longDrive;
  mapSection=route.custom?{route:route.i,from:route.from,to:route.to}:null;
  setRoute();grid.show();return true
 }
 return {list,plan,add,pins,button,action,open,openCoffee,back}
})();

;
/* instruments.js */
'use strict';
// The needle, engine audio and wheel force share a single drivetrain clock.
// Torque bands are informed by road tests. Spool, shift time, ratios and heat
// are game parameters, not measurements of the individual cars for sale.
const powertrain=(()=>{
 // Fraction of reference top speed at each nominal upshift. Physical gearing
 // stays fixed under remaps. Shorter steps near top gear drop fewer revs.
 const manualFive={
  rapid:[0,.26,.47,.71,.90,1.12],
  city: [0,.28,.51,.73,.95,1.17]
 };
 const seven=[0,.17,.32,.50,.675,.845,1.01,1.22];
 const eight=[0,.145,.258,.397,.53,.66,.805,.965,1.18];
 const six=[0,.19,.36,.55,.745,.935,1.13];
 // idle, torque onset, upshift rpm, spool seconds, shift seconds, torque cut,
 // off-boost response. The MultiJet pulls from low down, the 1.4 wakes later.
 const profiles={
  a4:           [840,1750,4350,.27,.145,.27,.72],
  q5:           [830,1750,4370,.25,.095,.20,.72],
  a6:           [830,1750,4320,.25,.095,.20,.72],
  q3:           [840,1800,4450,.26,.095,.20,.70],
  q7:           [780,1500,4250,.20,.16,.23,.79],
  q7old:        [790,1750,4240,.30,.21,.28,.72],
  merc:         [800,1450,4180,.23,.18,.24,.78],
  bmw:          [780,1550,6440,.19,.115,.22,.76],
  macan:        [810,1600,6390,.20,.082,.16,.76],
  cayenne:      [790,1750,4220,.25,.15,.23,.76],
  compasspetrol:[850,2100,6140,.41,.19,.33,.57],
  rapid:        [820,3750,5800,0,.27,.62,.85],
  city:         [800,4600,6650,0,.27,.62,.79],
  octavia:      [830,1750,4230,.24,.092,.20,.74],
  compass:      [950,1750,4290,.19,.34,.77,.82]
 };
 function setup(g,saved){
  const id=g.car.id,na=!!g.car.na,petrol=na||['bmw','macan','compasspetrol'].includes(id);
  const heat=Number.isFinite(saved?.heat)?clamp(saved.heat,0,1):0;
  const count=typeof transmission!=='undefined'?transmission[id]?.[2]:undefined;
  const [idle,onset,change,lag,duration,cut,floor]=profiles[id]||profiles.a4;
  g.motorState={manual:!g.multi&&!g.daily&&!!(typeof prefs!=='undefined'&&prefs.gearbox==='manual'),heat,hot:!!saved?.hot&&heat>.27,petrol,na,gear:1,rpm:idle,rev:0,
    idle,onset,change,lag,duration,cut,floor,fill:0,spool:0,shift:0,loaded:false,coast:0,cvt:false,
    gears:na?manualFive[id]:count===6||id==='compass'||id==='octavia'?six:count===8||['a4','q7','q7old','cayenne','bmw'].includes(id)?eight:seven};
  read(g);
 }
 function read(g,dt=0){
  const s=g.motorState,up=s.gears,ratio=g.v/(g.car.top||g.stats.top);
  const sport=prefs.drive===2||g.boost,comfort=prefs.drive===0;
  const scale=s.petrol?8000:6000;
  let rpm;
  const wasCVT=s.cvt;
  s.cvt=g.car.id==='a4'&&!sport&&!s.manual;
  if(s.cvt){
   // Multitronic D follows the pedal instead of pretending to change gear.
   // Hold a power band as road speed rises, then lengthen the ratio on lift.
   s.shift=0;s.gear=1;
   const cruise=Math.max(s.idle,900+g.v*8.2,g.v*16.8);
   const demand=Math.min(s.idle+g.v*146,comfort?2850+ratio*580:3700+ratio*495);
   const target=Math.max(cruise,s.loaded?demand:0);
   rpm=s.rpm+(target-s.rpm)*(1-Math.exp(-dt*(target>s.rpm?6:4)));
   if(g.v<1)rpm=s.idle
  }else{
   // A4 S uses the simulated steps. Use different up/down thresholds so
   // holding a gear near a crest doesn't produce repeated false shifts.
   const point=(sport?1.065:comfort?.87:1)*(s.coast>.55?.72:1);
   let gear=s.gear;
   if(!s.manual){
     while(gear<up.length-1&&ratio>up[gear]*point)gear++;
     while(gear>1&&ratio<up[gear-1]*point*.86)gear--;
   }
   if(gear!==s.gear&&!wasCVT&&s.loaded&&s.rpm>s.idle&&Math.abs(gear-s.gear)===1){
    s.shift=1;s.from=s.rpm;
   }else if(gear!==s.gear||wasCVT)s.shift=0;
   s.gear=gear;
   // Wheels and crank stay linked except for the launch clutch or a shift.
   rpm=Math.max(s.idle,s.change*ratio/up[gear]);
   if(gear===1&&s.loaded)rpm=Math.max(rpm,s.idle+Math.min(600,g.v*90));
   if(s.shift){
    // Synchronise the clutch smoothly. A downshift gets a short throttle
    // blip to match the higher wheel-driven rpm before drive re-engages.
    const t=s.shift,diff=rpm-s.from;
    const blend=g.roadSim?t*t*(3-2*t):t*t;
    rpm-=diff*blend;
    if(g.roadSim&&diff>0)rpm+=Math.min(195,diff*.19)*Math.sin(Math.PI*t);
   }
   if(g.v<1){s.shift=0;rpm=s.idle}
  }
  s.rpm=Math.round(clamp(rpm,s.idle,scale*.93));
  s.rev=s.rpm/scale;
 }
 function step(g,dt,pedal){
  const s=g.motorState;
  s.loaded=!!pedal&&!g.brake;
  s.coast=s.loaded?0:s.coast+dt;
  s.shift=Math.max(0,s.shift-dt/s.duration);
  read(g,dt);
  // Make a brief lift different from re-opening the throttle after braking.
  const band=clamp((s.rpm-s.idle)/(s.onset-s.idle),0,1);
  // The MPI and i-VTEC engines fill directly with rpm, without turbo lag.
  if(s.na)s.fill=band*(2-band);
  else{
   const pressure=s.loaded?(.28+.72*band)*(1-s.shift*s.cut):0;
   const lag=s.lag*(prefs.drive===2?.73:1)*(g.stats.map?.stage===2?.90:1);
   // A brief lift retains shaft speed. Hard braking vents pressure sooner.
   // Keep boost through clutch handover, especially with fast gearsets.
   const build=g.roadSim?lag*(1+.38*(1-band)):lag;
   const vent=!g.roadSim?.34:g.brake?.14:s.loaded&&s.shift?.48:s.petrol?.26:.38;
   if(g.rushRide&&g.roadSim&&!g.roam){
     // Manifold pressure vents quickly. The turbine keeps spinning after
     // lift and through a shift, so a quick reapplication spools sooner.
     // Sample halfway through the interval to avoid cadence-dependent lag.
     const energy=s.loaded?(.2+.8*band)*(1-.26*s.shift*s.cut):0;
     const rotor=s.rotor||0;
     const time=energy>rotor?lag*1.35:g.brake?.23:s.loaded?.52:s.petrol?.66:.79;
     const half=Math.exp(-dt/(2*time));
     const middle=energy+(rotor-energy)*half;
     s.rotor=energy+(middle-energy)*half;
     const fill=build*(1.42-.99*middle);
     const release=s.loaded&&s.shift?.72:g.brake?.105:s.petrol?.19:.25;
     s.spool+=(pressure-s.spool)*(1-Math.exp(-dt/(pressure>s.spool?fill:release)))
   }else s.spool+=(pressure-s.spool)*(1-Math.exp(-dt/(pressure>s.spool?build:vent)));
  }
  if(g.daily||g.multi||g.mission)return;
  // Heat rises under sustained throttle. Short shifts cool between gears.
  const heatPoint=s.na?s.change*.8:4000;
  const load=pedal&&!g.brake&&s.rpm>=heatPoint;
  const severity=clamp((s.rpm-heatPoint)/1000,0,1);
  const rise=(.067+.135*severity)*(s.petrol?.66:1)*(g.boost?1.46:1);
  // Front-end damage reduces heat rejection. Lifting off always cools the engine.
  const cooling=g.damage&&typeof collisionDamage!=='undefined'?collisionDamage.cooling?.(g)??1:1;
  const cool=(pedal&&!g.brake?.105:.21)*cooling;
  s.heat=clamp(s.heat+dt*(load?rise:-cool),0,1);
  if(!s.hot&&s.heat>=.92){
    s.hot=true;message('Engine hot · Lift off','hit',1.65)
  }else if(s.hot&&s.heat<=.27){
    s.hot=false;message('Power restored','bonus',1)
  }
 }
 function hud(g){
  const s=g.motorState,el=$('#tach');
  const text=(s.manual||s.na?'M':prefs.drive===2||g.boost?'S':'D')+(s.cvt?'':s.gear)+' · '+Math.round(s.rpm/50)*50+' RPM';
  if(el.textContent!==text)el.textContent=text;
  const status=s.hot?'hot':s.heat>.51?'warm':'';
  const wrap=$('#powerInfo');
  if(wrap.className!==status)wrap.className=status;
  $('#heatLine').style.width=(100*s.heat).toFixed(1)+'%';
  const warning=s.hot?'Hot · Lift off':status?'Heat '+Math.round(100*s.heat)+'%':'';
  if($('#temperature').textContent!==warning)$('#temperature').textContent=warning
 }
 function power(g){
  const s=g.motorState;
  // Keep existing competitive event pacing and ghost times comparable.
  if(g.daily||g.multi||g.mission)return 1;
  if(s.hot)return .47;
  const thermal=1-clamp((s.heat-.55)*.5,0,.2);
  if(!s.loaded)return thermal;
  const torque=s.floor+(1-s.floor)*(s.na?s.fill:s.spool);
  const fall=1-.095*clamp((s.rpm/s.change-.83)/.23,0,1);
  // Comfort uses road-paced acceleration. Auto and Dynamic retain sprint
  // pacing. Speed mode overrides the comfort map while the pedal is held.
  const road=prefs.drive===0&&!g.boost?.73:1;
  // Short first and second gears help the small petrol saloons off the line.
  const leverage=s.na&&s.gear<3?1.06:1;
  const envelope=typeof engineEnvelope==='function'?engineEnvelope(g.car,s.rpm):1;
  const limiter=s.manual&&g.v/(g.car.top||g.stats.top)>s.gears[s.gear]*1.08?.13:s.manual&&s.rpm<s.onset*.72?.55:1;
  return limiter*thermal*torque*leverage*fall*(1-s.cut*s.shift)*road*envelope
 }
 function shift(g,dir){
    const s=g.motorState;if(!s||g.multi||g.daily)return false;
    const ratio=g.v/(g.car.top||g.stats.top);
    let current=s.gear;
    // CVT Drive shows no numbered gear. Start from a speed-matched step
    // rather than dropping from highway speed into second on the first tap.
    if(g.roadSim&&s.cvt)while(current<s.gears.length-1&&ratio>s.gears[current])current++;
    const target=clamp(current+dir,1,s.gears.length-1);
    if(dir<0&&ratio>s.gears[target]*(g.roadSim?1.08:1.19))return false;
    s.manual=true;s.cvt=false;
    if(target!==s.gear){s.from=s.rpm;s.shift=1;s.gear=target}
    return true
 }
 return {setup,step,hud,read,power,shift}
})();

// A horn is an explicit sound request even when the continuous engine
// track is off. Each short note releases its oscillators on the audio clock.
const horn=(()=>{
 let context,heldBy=null,repeat=0;
 function play(large){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   try{
    const c=context??=sound.ctx||new Audio();
    if(c.state==='suspended')c.resume().catch(()=>{});
    const t=c.currentTime,bus=c.createGain();
    bus.connect(c.destination);
    bus.gain.setValueAtTime(.0001,t);bus.gain.linearRampToValueAtTime(.052,t+.015);
    bus.gain.setValueAtTime(.047,t+.173);bus.gain.exponentialRampToValueAtTime(.0001,t+.24);
    const style=prefs.hornStyle||'city';
    const frequencies=style==='truck'?[252,315]:style==='sport'?[500,630]:large?[340,425]:[410,510];
    for(const freq of frequencies){
     const o=c.createOscillator();o.type='sawtooth';
     o.frequency.setValueAtTime(freq*.957,t);o.frequency.linearRampToValueAtTime(freq,t+.02);
     o.connect(bus);o.start(t);o.stop(t+.25)
    }
   }catch{}
 }
 const reactions=['Horn beda, guru!','Bhai, bas kar!','Swalpa shaanti, maga!','Horn se udega kya?'];
 function toot(){
   if(mode!=='drive'||!g||modal.open)return;
   const now=performance.now(),h=g.honks??={at:-Infinity,times:[],n:0,reply:-Infinity};
   if(now-h.at<210)return;
   h.at=now;h.times=h.times.filter(t=>now-t<3000);h.times.push(now);
   play(g.car.width>1.89);
   const yielding=h.times.length<3&&typeof hornYield==='function'&&hornYield(g);
   const burst=h.times.length>=3&&now-h.reply>=1450;
   const slang=burst&&(typeof driverTalk!=='undefined'?driverTalk.hornReply(g):reactions[h.n++%reactions.length]);
   if(burst)h.times=[];
   if(slang)h.reply=now;
   const el=$('#hornReply');
   if(slang||now-h.reply>=1450){
    el.textContent=slang||(yielding?'Making room':'Beep!');
    el.className=slang?'chat':'';el.hidden=false;
    clearTimeout(h.hide);h.hide=setTimeout(()=>{if(g?.honks===h)el.hidden=true},slang?1450:yielding?900:320)
   }
 }
 function stop(id){
   if(id!==undefined&&heldBy!==id)return;
   if(heldBy!==null)$('#honk').classList.remove('active');
   heldBy=null;clearInterval(repeat);repeat=0
 }
 function start(id){
   if(mode!=='drive'||heldBy!==null||modal.open)return;
   heldBy=id;$('#honk').classList.add('active');toot();
   repeat=setInterval(toot,460)
 }
 function settings(){return '<div class="region">Horn sound</div>'+presets('hornStyle',[['city','City'],['sport','Sport'],['truck','Deep']],prefs.hornStyle||'city')}
 function bind(){
   const b=$('#honk');
   b.addEventListener('pointerdown',e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);start(e.pointerId)
   });
   for(const type of ['pointercancel','pointerup','lostpointercapture'])b.addEventListener(type,e=>stop(e.pointerId));
   b.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)toot()});
   b.oncontextmenu=e=>e.preventDefault();
   window.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)start('key')});
   window.addEventListener('keyup',e=>{if(e.code==='KeyH')stop('key')})
 }
 return {bind,stop,toot,settings}
})();

;
/* service.js */
'use strict';
// Optional roadside repairs. No consumption, tank range, reserve power or refuelling.
const repairService=(()=>{
 const APPROACH=420,GRACE=32,BAY=29,MAX_BRAKE=63;
 const clip=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const distance=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.max(0,Math.round(d))+' m';
 const palettes=new Map();
 let ui;
 const damaged=g=>Math.max(0,Number(g.damage?.total)||0);
 // Keep forecourts off signal lines and works. Derive the same sequence for
 // each driver on the same route, including a reversed or shortened section.
 function plan(g){
  const n=g.route.length,places=[];
  if(n<1100)return places;
  const count=Math.max(1,Math.floor(n/8800)+1),gap=n/(count+1);
  for(let i=1;i<=count;i++){
   const centre=Math.round(i*gap);
   let best=centre,score=Infinity;
   for(let j=0;j<=Math.min(560,gap*.21);j+=20){
    for(const z of [centre+j,centre-j]){
     const weight=j+
      (g.works?.some(w=>z>w.start-90&&z<w.end+135)?2200:0)+
      (g.route.marks?.some(m=>Math.abs(z-m)<125||Math.abs(z-m+260)<36)?1200:0)+
      (g.path?.features?.some(f=>!['double','elevated'].includes(f.kind)&&z>f.from-45&&z<f.to+75)?900:0)+
      (g.holes?.some(h=>Math.abs(h.z-z)<55)?660:0);
     if(weight<score){score=weight;best=z}
    }
    if(score===0)break
   }
   places.push(best)
  }
  return places
 }

 function setup(g,saved,challenge=false){
  if(!g.route||g.daily||g.multi||challenge){g.service=null;if(ui)ui.button.hidden=true;return}
  const stations=plan(g),prior=saved?.service||saved?.fuel;
  const first=stations.findIndex(z=>z>=g.dist-GRACE), next=first===-1?stations.length:first;
  const f=g.service={stations,next,queued:false,duration:0,elapsed:0,notice:0,stops:0,repairing:false,repaired:0,paid:0,towing:false};
  // A saved fuel stop without damage is discarded; a saved repair still completes.
  if(!prior||!damaged(g))return;
  if(Number.isInteger(prior.next))f.next=clip(prior.next,next,stations.length);
  f.queued=!!prior.queued&&stations[f.next]-g.dist<=APPROACH;
  f.stops=Number.isInteger(prior.stops)?Math.max(0,prior.stops):0;
  if(prior.repairing&&prior.duration>0&&prior.duration<=14&&Number.isFinite(prior.elapsed)){
    f.duration=prior.duration;f.elapsed=clip(prior.elapsed,0,prior.duration);
    f.repairing=true;f.towing=!!prior.towing;f.queued=false
  }
 }
 function save(g){
  if(!g.service)return {};
  const {next,queued,duration,elapsed,stops,repairing,towing}=g.service;
  return {service:{next,queued,duration,elapsed,stops,repairing,towing}}
 }
 function gap(g){return (g.service.stations[g.service.next]??Infinity)-g.dist}
 function eligible(g){return damaged(g)>0&&gap(g)<=APPROACH&&gap(g)>=-GRACE}
 function limit(g){
  const f=g.service;if(!f)return Infinity;
  if(f.duration)return 0;
  return f.queued?Math.sqrt(7.2*MAX_BRAKE*Math.max(0,gap(g)-BAY)):Infinity
 }
 function power(g){return g.service?.duration?0:1}
 function tone(hz){if(typeof sound!=='undefined')sound.tick(hz,.14,'sine',.13,hz*1.19)}
 // Recovery trucks keep their own fixed dispatch charge and duration.
 function bill(g,amount,tow=false){
   const fee=career.repairCost(amount);
   return tow?fee+900:Math.ceil(fee*(g.kit57?.crew?.rate||1))
 }
 function begin(g){
  const f=g.service;
  if(!damaged(g)){f.queued=false;return}
  f.repairing=true;f.repaired=0;
  f.duration=(2.15+Math.min(3.9,damaged(g)*.045))*(g.kit57?.crew?.time||1);f.elapsed=0;
  f.next++;f.stops++;f.queued=false;g.v=0;g.brake=true;g.boost=false;tone(520)
 }
 function use(){
  if(typeof mode==='undefined'||mode!=='drive'||!g?.service||g.dist>=g.route.length)return;
  const f=g.service;if(f.duration||f.queued||!eligible(g))return;
  f.queued=true;tone(740);hud(g)
 }
 function step(g,dt){
  const f=g.service;if(!f)return;
  if(f.notice>0)f.notice=Math.max(0,f.notice-dt);
  if(f.duration){
    g.v=0;g.brake=true;g.boost=false;g.inv=Math.max(.28,g.inv||0);
    f.elapsed=Math.min(f.duration,f.elapsed+dt);
    if(f.elapsed>=f.duration){
      f.duration=0;f.elapsed=0;f.notice=2.25;
      if(f.repairing&&typeof collisionDamage!=='undefined'){
        f.repaired=collisionDamage.repair(g);
        f.paid=g.mission&&typeof career!=='undefined'?career.charge(bill(g,f.repaired,f.towing)):0;
        if(g.motorState){g.motorState.heat=0;g.motorState.hot=false}
        if(f.repaired&&typeof message==='function')message('Repaired · '+(f.paid?'₹'+f.paid+' paid':'ready to drive'),'bonus',1.8)
      }
      f.towing=false;f.repairing=false;tone(990)
    }
    return
  }
  if(f.queued){
    const d=gap(g);
    if(d<=BAY+.25||(d<52&&g.v<8)){begin(g);return}
    if(g.v>limit(g)){g.v=limit(g);g.brake=true;g.boost=false}
  }else while(gap(g)<-GRACE)f.next++
 }
 function mount(){
  const button=document.createElement('button');
  button.type='button';button.id='repairPrompt';button.setAttribute('aria-keyshortcuts','F');
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5a6 6 0 0 1-8 8L5 21a2.1 2.1 0 0 1-3-3l8-8a6 6 0 0 1 8-8l-4 4 4 4z"/></svg><span id="repairTitle"></span><span id="repairHint"></span><kbd>F</kbd>';
  const live=document.createElement('span');live.id='repairLive';live.setAttribute('role','status');
  const get=id=>document.querySelector('#'+id);
  get('race').append(button);get('race').append(live);
  ui={button,live,value:get('repairTitle'),hint:get('repairHint')};
  button.addEventListener('click',e=>{e.stopPropagation?.();use()});
  button.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();use()});
 }
 if(typeof window!=='undefined')window.addEventListener('keydown',e=>{
   if(e.code!=='KeyF'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||typeof mode==='undefined'||mode!=='drive'||!g?.service||!eligible(g))return;
   e.preventDefault();use()
 });
 function hud(g){
  const f=g.service;
  // The repair prompt stays entirely hidden on an undamaged car.
  if(!f||!(f.duration||f.queued||f.notice||eligible(g))){if(ui){ui.button.hidden=true;ui.key='';ui.live.textContent=''}return}
  if(!ui)mount();
  const d=gap(g),key=f.duration?'repair':f.queued?'queue':f.notice?'ready':'available';
  const can=key==='available';
  const title=key==='repair'?(f.towing?'Recovery truck':'Repairing'):key==='queue'?'Service stop':key==='ready'?'Car repaired':g.kit57?.crew?.name||'Repair available';
  const hint=key==='repair'?Math.ceil(f.duration-f.elapsed)+' s remaining':key==='queue'?'Stop in '+distance(d-BAY):key==='ready'?(f.paid?'₹'+f.paid+' paid':'Ready to drive'):(g.mission&&typeof career!=='undefined'?career.money(bill(g,damaged(g)))+' game credits · ':'')+distance(d)+' ahead';
  const stamp=title+'|'+hint+'|'+key;
  if(ui.stamp===stamp&&!ui.button.hidden)return;
  ui.stamp=stamp;ui.button.hidden=false;
  ui.button.dataset.state=key;ui.button.setAttribute('aria-disabled',String(!can));
  ui.button.setAttribute('aria-label',title+'. '+hint+(can?'. Tap or press F.':''));
  ui.button.title=can?'Tap or press F to stop for repairs':title;
  ui.value.textContent=title;ui.hint.textContent=hint;
  if(ui.key!==key){ui.key=key;ui.live.textContent=title+'. '+hint}
 }
 // Cache service workshop artwork for day and night. The road renderer
 // projects these tiles with the same depth sorting as trees and vehicles.
 function paint(night){
  const tint='#127ed0',dark=night?'#101c2a':'#23384c',hi=night?'#d4e5ed':'#f6f9f9',gold='#ffca27';
  function sign(c,x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   c.strokeStyle='#fff';c.fillStyle='#fff';c.lineCap='round';c.lineWidth=7;
   c.beginPath();c.moveTo(12,39);c.lineTo(35,15);c.stroke();
   c.lineWidth=5;c.beginPath();c.arc(36,10,10,.14,Math.PI*1.16);c.stroke();
   c.beginPath();c.arc(10,42,6,0,Math.PI*2);c.fill();
   c.restore()
  }
  const station=makeTile(680,370,c=>{
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const line=(x,y,w,h,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(w,h);c.strokeStyle=col;c.lineWidth=4;c.stroke()};
    box(12,347,656,22,dark);box(26,338,628,14,'#8f9eaa');
    for(let i=0;i<17;i++)box(20+38*i,352,19,12,gold);
    // Lit service shop, canopy trusses and canopy fascia.
    box(88,128,505,209,night?'#6a7587':'#bcc6cb');box(91,157,495,165,dark);
    for(let i=0;i<8;i++){
      const x=94+i*61;
      box(x,162,57,155,night?'#ffd495':'#6892a7');
      box(x,169,57,43,night?'#fff0ac':'#9fc7cf');
      line(x,259,x+56,259,dark);line(x,289,x+56,289,dark)
    }
    box(16,81,648,20,dark);box(57,101,565,18,night?'#a1a6ac':'#778b98');
    for(const x of [78,565]){box(x,100,30,238,hi);box(x+22,100,8,238,'#8595a3');box(x,280,30,58,tint)}
    for(const x of [131,310,482]){box(x,102,66,7,'#fffcd1');box(x-5,98,76,17,'#ffffbe4d')}
    // Three open repair bays, lift posts, tool cabinets and wheel stacks.
    for(const x of [140,309,478]){
      box(x-26,179,127,159,'#19242f');box(x-23,185,121,149,night?'#343e47':'#586775');
      box(x-20,192,10,145,tint);box(x+83,192,10,145,tint);
      box(x-20,301,112,9,'#ffca27');box(x-8,314,95,12,'#99aab6');
      box(x+45,244,34,64,'#ae3635');for(let y=252;y<295;y+=12)box(x+49,y,26,2,'#e5e5e5');
      for(let y=301;y>263;y-=13){box(x+3,y,32,12,'#101820');box(x+7,y+3,24,2,'#64727e')}
      box(x-11,184,95,6,'#f5f3dd');
    }
    box(0,5,680,80,dark);box(3,8,674,72,tint);box(3,70,674,10,gold);box(3,72,674,2,'#ffe59a');
    sign(c,162,15,1);c.font='700 68px Cond,Arial,sans-serif';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('AUTO SERVICE',219,33,310);c.font='700 24px Arial';c.fillText('REPAIRS · TYRES · RECOVERY',219,61,310);
    for(let j=0;j<3;j++){
      c.fillStyle=gold;c.beginPath();c.moveTo(547+j*24,19);c.lineTo(562+j*24,19);c.lineTo(542+j*24,56);c.lineTo(527+j*24,56);c.fill()
    }
  });
  const board=makeTile(210,330,c=>{
    c.fillStyle=dark;c.fillRect(92,166,26,164);c.fillStyle='#91a3b2';c.fillRect(95,166,7,163);
    c.fillStyle=dark;c.fillRect(0,0,210,214);c.fillStyle=hi;c.fillRect(5,5,200,204);c.fillStyle=tint;c.fillRect(11,11,188,141);
    sign(c,54,23,2.38);c.fillStyle=dark;c.textAlign='center';c.font='700 51px Cond,Arial,sans-serif';c.fillText('REPAIR',105,196,180)
  });
  return {station,board}
 }
 function items(g,near,far,list){
  const f=g.service;if(!f)return;
  const side=g.route.deck==='elevated'?1:-1,R=g.half||g.route.lanes*1.825+.49;
  for(let i=Math.max(0,f.next-1);i<f.stations.length;i++){
    const z=f.stations[i];if(z<=near)continue;if(z-164>=far)break;
    const k=!!g.night;
    if(!palettes.has(k))palettes.set(k,paint(g.night));
    const art=palettes.get(k);
    // Clear nearby shrub/advert sprites from the forecourt only.
    for(let j=list.length-1;j>=0;j--){
      const o=list[j];
      if(o.art&&!o.road&&side*o.x>R&&side*o.x<R+16&&Math.abs(o.z-z)<24)list.splice(j,1)
    }
    if(z<far)list.push({z,x:side*(R+6.5),w:12.6,art:art.station,road:true});
    for(const p of [z-164,z-64])if(p>near&&p<far)list.push({z:p,x:side*(R+1.86),w:3.1,art:art.board,road:true})
  }
 }

 function tow(g){
   if(!g?.service||g.service.duration||damaged(g)<45)return false;
   const f=g.service;f.duration=10+Math.min(4,damaged(g)/30);
   f.elapsed=0;f.repairing=true;f.towing=true;f.queued=false;g.v=0;g.brake=true;g.boost=false;g.awaitThrottle=false;return true
 }
 return {setup,step,hud,save,power,limit,items,tow}
})();

;
/* pursuit.js */
'use strict';
// A player-triggered encounter on any route. The Thar has its own trajectory,
// never occupies a network seat and cannot farm passes, charge or points.
const pursuit=(()=>{
 const edge=g=>(g.route.lanes-1)*1.825;
 const flank=(g,p)=>g.x>.5?-edge(g):g.x<-.5?edge(g):p.side*edge(g);
 const cue=(text,kind='hit')=>{if(typeof message==='function')message(text,kind,1.05)};
 function blocked(g,z,x,to=x){
   const lo=Math.min(x,to),hi=Math.max(x,to);
   const obstacle=o=>o&&!o.finishTime&&!o.ghost&&!o.hidden&&Math.abs(o.z-z)<(o.type==="bus"||o.type==="truck"||o.type==="school"?9:6.5)&&o.x>lo-2.35&&o.x<hi+2.35;
   if(g.traffic?.some(obstacle)||g.streetUsers?.some(obstacle)||obstacle(g.rival)||g.extraRivals?.some(obstacle))return true;
   if(g.works?.some(w=>z>w.start-12&&z<w.end+10)||g.holes?.some(h=>Math.abs(h.z-z)<9&&h.x>lo-2&&h.x<hi+2))return true;
   return g.lights?.some((l,i)=>l&&l.z>=z-3&&l.z<z+17&&typeof signalState==='function'&&signalState(g,i)?.color!=='green')
 }
 function spawn(g,p){
   const side=flank(g,p);
   // Queue gaps and short custom sections may need a closer entry.
   // The warning window still applies, even metres before the finish.
   for(const gap of [54,65,45,70,38,29,21,14,9])for(const x of [side,-side]){
     const z=g.dist+gap;
     if(z>=g.route.length-2||blocked(g,z,x)||blocked(g,z+10,x))continue;
     const speed=g.v/3.6;
     Object.assign(p,{phase:'approach',x,z,home:x,lastGap:gap,lastLat:x-g.x,speed:Math.max(0,speed-Math.min(15,speed*.55))});
     return true
   }
   return false
 }
 function spawnChase(g){
   if(g.pursuit||g.dist>=g.route.length)return false;
   const side=(g.route.i+g.hits+Math.floor(g.time||0))%2?1:-1;
   const p=g.pursuit={type:'thar',side,phase:'waiting',left:22,
     attempts:0,hits:0,cooldown:0,lean:0,road:true};
   spawn(g,p);
   return true
 }
 function warn(g,p){
   if(!g.trafficFlow&&typeof sound!=='undefined'&&sound.enabled)sound.tick(299,.18,'triangle',.26,294);
   if(g.trafficFlow&&typeof rowdyToot==='function')rowdyToot(g,p,p.type,0);
   cue('Thar cutting in · Brake or steer')
 }
 function recover(g,p){
   p.phase='recover';p.cooldown=2.25;
   p.home=flank(g,p);
 }
 // Resolve the first face crossed in road space. Contact is continuous even
 // when the controller changes state or the damage latch is still active.
 function contact(g,p,dt,dx){
   const gap=p.z-g.dist,lat=p.x-g.x;
   const length=4.35,width=(g.car.width+widths[p.type])*.48;
   const pace=g.v/3.6,vx=g.vx||0;
   const oldGap=p.lastGap??gap-(p.speed-pace)*dt;
   const oldLat=p.lastLat??lat-dx+vx*dt;
   if(Math.abs(gap)>=length||Math.abs(lat)>=width){
     if(Math.abs(gap)>length+.35||Math.abs(lat)>width+.22)p.touch=null;
     return
   }
   // Use time of entry at a corner, not the centre of the overlap.
   const zEntry=(Math.abs(oldGap)-length)/Math.max(1e-6,Math.abs(oldGap)-Math.abs(gap));
   const xEntry=(Math.abs(oldLat)-width)/Math.max(1e-6,Math.abs(oldLat)-Math.abs(lat));
   const along=Math.max(zEntry,xEntry)>=0?zEntry>=xEntry:
     p.touch?p.touch==='front'||p.touch==='rear':length-Math.abs(gap)<width-Math.abs(lat);
   const end=Math.sign(oldGap)||Math.sign(gap)||1,side=Math.sign(oldLat)||Math.sign(lat)||p.side||1;
   const zone=along?(end>0?'front':'rear'):(side>0?'right':'left');
   const mass=1850,share=mass/(mass+(g.car.weight||1650));
   const closing=along?(pace-p.speed)*end:(vx-dx/dt)*side;
   const fresh=!p.touch;
   p.touch=zone;
   const impulse=Math.max(0,closing)*(fresh?1.12:1);
   let kick=0,change=0;
   if(along){
     // Preserve the player's travelled distance and separate the bumpers.
     p.z=g.dist+end*length;
     change=-end*impulse*share;
     p.speed=Math.max(0,p.speed+end*impulse*(1-share));
     kick=-clamp(lat/width,-1,1)*Math.min(3.8,Math.abs(change)*.56);
   }else{
     const wall=g.route.lanes*1.825+.175-g.car.width/2;
     g.x=clamp(p.x-side*width,-wall,wall);
     p.x=g.x+side*width;
     kick=-side*impulse*share;
     // Scrubbing doors costs much less forward speed than a bumper hit.
     change=-Math.min(pace,impulse*share*.39+Math.abs(pace-p.speed)*.065);
   }
   const next=Math.max(0,pace+change)*3.6;
   g.vx=clamp(vx+kick,-7,7);
   if(fresh&&closing>.28&&!g.service?.duration){
     impact(Math.min(1,next/Math.max(.01,g.v)),true);
     p.hits++;
     const force=clamp(Math.hypot(change,kick)/11,.08,1);
     g.bump=Math.max(g.bump||0,force*.73);
     g.flash=force*.38;
     g.transfer=Math.max(g.transfer||0,force*.85);
     g.yaw=clamp((g.yaw||0)+kick*.045*(gap>=0?1:-1),-.31,.31);
     g.charge=Math.max(0,(g.charge??1)-force*.36);
     if(typeof collisionDamage!=='undefined')collisionDamage.add(g,{
       zone,loss:Math.abs(change)*3.6,side:Math.abs(kick),mass,kind:'thar'
     });
     if(typeof sound!=='undefined'&&sound.enabled)sound.tick(along?126:290,.14+.28*force,'sawtooth',.15+force*.42,along?29:65);
     cue((along?end>0?'Thar · Front impact':'Thar · Rear impact':'Thar · Sideswipe')+(g.multi||g.mission||g.daily?'  +3 s':''))
   }
   g.v=next;
   if(p.phase!=='recover')recover(g,p)
 }
 function tick(g,dt){
   const p=g.pursuit;
   if(!p||dt<=0)return;
   p.left-=dt;
   if(p.left<=1e-8){
     if(g.tharRun)g.chaseResult={hits:p.hits,attempts:p.attempts};
     g.pursuit=null;
     cue(p.hits?'Chase over':'Clean escape','bonus');
     return
   }
   if(p.phase==='waiting'&&!spawn(g,p))return;
   p.cooldown=Math.max(0,p.cooldown-dt);
   const gap=p.z-g.dist,pace=g.v/3.6,closing=pace-p.speed;
   const near=Math.max(10,1.1*closing+5);
   const yielding=!!g.service?.duration||g.v<18||blocked(g,p.z,p.x);
   if(p.phase==='approach'&&!yielding&&gap>=near&&gap<=Math.max(20,1.65*closing+6)&&
       !g.inv&&!blocked(g,p.z,p.x,g.x)&&!blocked(g,p.z+pace*.55,p.x,g.x)){
     // Commit to the player's OLD line and speed. A reaction must work:
     // the driver cannot follow a dodge or brake harder to force a hit.
     p.phase='cut';p.attempts++;p.elapsed=0;p.from=p.x;
     p.target=clamp(g.x,-edge(g),edge(g));
     p.cruise=Math.max(1,pace-Math.max(8,(gap-3)/1.4));
     warn(g,p)
   }
   if(p.phase==='approach'&&gap<near)recover(g,p);
   // Once braking has opened a safe gap, clear the lane promptly.
   // Slower SUVs otherwise re-accelerate into a Thar still crawling ahead.
   if(p.phase==='cut'&&(yielding||g.inv||blocked(g,p.z,p.x,p.target)||
      (p.elapsed>1.15&&g.brake&&closing<3.5&&gap>7)))recover(g,p);
   let desired=Math.max(0,pace-clamp(gap*.42,6,15)),lane=p.home;
   if(p.phase==='cut'){
     p.elapsed+=dt;
     const s=clamp((p.elapsed-.34)/.82,0,1);
     lane=p.from+(p.target-p.from)*s*s*(3-2*s);
     desired=p.cruise;
   }else if(p.phase==='recover'){
     // Move clear, then accelerate past in a different lane. The same car
     // must earn the next approach by opening a fresh gap, even after a miss.
     desired=Math.max(0,pace+clamp((36-gap)*.68,-9,17));
     if(gap>24&&p.cooldown===0&&Math.abs(p.x-g.x)>1.95&&!yielding)p.phase='approach'
   }
   // A two-lane road only has 1.825 m per side from the centre.
   // Swing wide during recovery and let the Thar take an open passing lane.
   const outside=edge(g)+(g.route.lanes===2&&Math.abs(g.x)<.45?.62:0);
   if(p.phase==='recover'){
     const side=Math.sign(flank(g,p))||1;
     lane=p.home=outside*side;
     const next=p.z+Math.max(8,p.speed*.5);
     if(gap < -8 || gap > 9){
       for(const candidate of [side*outside,-side*outside,0]){
         if(Math.abs(candidate-g.x)<2.15||blocked(g,p.z,candidate)||blocked(g,next,candidate))continue;
         if(!blocked(g,p.z,p.x,candidate)){lane=p.home=candidate;break}
       }
     }
   }
   let dx=clamp(lane-p.x,-5.4*dt,5.4*dt);
   if((gap>=-8&&blocked(g,p.z,p.x,p.x+dx))||
      (p.phase!=='cut'&&Math.abs(gap)<7&&Math.abs(p.x+dx-g.x)<Math.min(2.35,Math.abs(p.x-g.x))))dx=0;
   p.x+=dx;p.lean=dx/dt*.009;
   if(g.v<18||g.service?.duration)desired=0;
   if(gap<0&&Math.abs(g.x-p.x)<2.25)desired=Math.min(desired,pace);
   // Keep ordinary vehicles, crossings and stop lines authoritative.
   // Behind the camera use a catch-up pace, then wait for real
   // longitudinal clearance before re-entering the visible road.
   const tail=gap < -8 && p.phase==='recover';
   if(!tail&&blocked(g,p.z+Math.max(7,p.speed*.42),p.x))desired=0;
   p.speed+=clamp(desired-p.speed,-13*dt,11*dt);
   if((!tail||gap+p.speed*dt>=-8)&&blocked(g,p.z+p.speed*dt,p.x))p.speed=0;
   p.z+=p.speed*dt;
   contact(g,p,dt,dx);
   p.lastGap=p.z-g.dist;p.lastLat=p.x-g.x;
   if(p.phase==='cut'&&(p.lastGap<-.5||p.elapsed>2.65||p.lastGap>37))recover(g,p)
 }
 function items(g,near,far,list){
   const p=g.pursuit;
   if(p&&p.phase!=='waiting'&&p.z>near&&p.z<far&&p.z>g.dist-.4&&p.z<g.route.length)list.push(p)
 }
 // Challenge runs have a separate finish and never replace a route record.
 let saved;
 function challenge(){
   if(mode!=='home'&&!g?.tharRun)return;
   if(!saved)saved={route:ri,job:prefs.job,section:prefs.section,longDrive:prefs.longDrive,
     density:prefs.density,opponent:prefs.opponent,reverse:prefs.reverse};
   Object.assign(prefs,{job:null,section:null,longDrive:false,density:'empty',opponent:'solo',reverse:false});
   ri=routes.findIndex(r=>r.id==='airport');
   start(null,true)
 }
 function restore(){
   if(!saved)return;
   const {route,...old}=saved;
   ri=route;Object.assign(prefs,old);saved=null
 }
 function results(game){
   panel='tharResult';
   const {hits,attempts}=game.chaseResult;
   const met=game.dist>=400,won=met&&hits===0;
   const title=won?'Clean escape!':hits?'The Thar got you!':'Too slow!';
   const hint=won?'You made it through 22 seconds without a Thar hit.':hits?'Brake or change lanes when the Thar cuts in.':'Cover 400 metres before time runs out.';
   sheet(title,'<div class="region">Airport Road · '+game.car.name+'</div><div class="bigtime">'+Math.floor(game.dist)+' m</div>'+
    '<p>'+hint+'</p><div class="resultRow"><span>Cut-ins<strong>'+attempts+'</strong></span><span>Thar hits<strong>'+hits+'</strong></span><span>Peak speed<strong>'+Math.round(game.peak)+' km/h</strong></span></div>'+
    (typeof collisionDamage==='undefined'?'':collisionDamage.summary(game))+btn('tharRun','Try again',true)+btn('quit','Back to garage'),false)
 }
 return {start:spawnChase,tick,items,challenge,restore,results}
})();

;
/* banter.js */
'use strict';
// Scripted exchanges only. No network, driver names, microphones or chat.
const driverTalk=(()=>{
 const modes=[['mix','Mix'],['kn','Kannada'],['hi','Hinglish'],['bn','Bangla'],['en','English'],['ta','Tamil'],['off','Off']];
 const lines={
  kn:{
   auto:[['Guru, meter haakthira?','Ninge one and half!'],['Anna, side kodi!','Meter mele eshtu?']],
   bus:[['Anna, ella lane nimda?','Pass ideya, guru?'],['Bus aa, train aa?','Hinde innu eradu ide!']],
   suv:[['Horn ge EMI ideya?','Free aagi banthu, guru!'],['En guru, road nim appanda?','Illa, lease ge togondidini!']],
   bike:[['Maga, gap ellide?','Nanage ishte saaku!'],['Parcel aa, rocket aa?','Nin dose thannagutte!']],
   car:[['Guru, indicator elli?','Surprise, maga!'],['En guru, nidde na?','Ninna kaaytha idde!'],['Side kodappa, late aaythu!','Ninne barbekittu!'],['Maga, race maadona?','Signal alli sigona!']],
   incoming:[['En maga, parking aa?','Ninage daari bitte!'],['Tata, guru!','Munde signal ide, maga!'],['Innu first gear aa?','Petrol rate nodidya?']]
  },
  hi:{
   auto:[['Bhai, meter se chaloge?','Tere liye double!'],['Arre, seedha chala!','Pehle seedhi sadak la!']],
   bus:[['Bhai, saari lane teri?','Pass dikha pehle!'],['Bus hai ya baaraat?','Naachna hai toh chadh!']],
   suv:[['Abe, horn pe baitha hai?','EMI isi ki bhar raha hoon!'],['Road tere baap ki hai?','Nahi, rent pe li hai!']],
   bike:[['Bhai, gap kidhar tha?','Abhi banaya!'],['Rocket hai kya?','Tera order late hai!']],
   car:[['Indicator Diwali pe jalega?','Tu patakhe la!'],['Bhai, so gaya kya?','Tera wait kar raha tha!'],['Abe, chal na!','Dhakka de na!'],['Gaadi hai ya bailgaadi?','Phir bhi tu peeche tha!']],
   incoming:[['Bhai, picnic pe hai?','Tu jaa, signal pe mil!'],['Gaadi dhakka maang rahi?','Tu utar, laga de!'],['Race karega, hero?','Pehle EMI bhar le!']]
  },
  bn:{
   auto:[['দাদা, মিটারে যাবেন?','না দাদা, ডবল লাগবে!'],['একটু সাইড দিন না!','আগে ভাড়া বলুন!']],
   bus:[['দাদা, পুরো রাস্তাটা কি আপনার?','টিকিটটা দেখান!'],['বাস না লোকাল ট্রেন?','পিছনে আরও দুটো আসছে!']],
   suv:[['কি দাদা, হর্নটা কি গিফট পেয়েছেন?','ফ্রি ছিল, তাই বাজাচ্ছি!'],['রাস্তাটা কেনা নাকি?','না, ভাড়া নিয়েছি!']],
   bike:[['ও দাদা, গ্যাপটা কোথায়?','এই তো বানিয়ে নিলাম!'],['রকেট নাকি?','তোমার খাবার ঠান্ডা হয়ে যাবে!']],
   car:[['ইন্ডিকেটরটা পুজোয় জ্বালাবেন?','সারপ্রাইজ, দাদা!'],['কি রে, ঘুমিয়ে পড়ছিস?','তোর জন্যই দাঁড়িয়ে আছি!'],['দাদা, একটু সাইড দিন!','কাল বেরোলেই হতো!'],['রেস করবি নাকি?','সিগন্যালে দেখা হবে!']],
   incoming:[['ও দাদা, পিকনিক করছেন নাকি?','সিগন্যালে দেখা হবে!'],['গাড়িটা ঠেলা লাগবে?','তুমি নেমে ঠেলো!'],['কি রে, এখনও ফার্স্ট গিয়ার?','পেট্রোলের দাম দেখেছিস?']]
  },
  ta:{
   auto:[['Anna, meter poduveengala?','Unakku double, pa!'],['Anna, konjam vazhi!','Extra ambadhu kudu!']],
   bus:[['Anna, ella lane-um ungalukka?','Ticket eduthiya, thambi?'],['Bus ah, train ah?','Pinnaadi innum rendu irukku!']],
   suv:[['Dei, horn mela ukkaandhiya?','Summa sound check, machi!'],['Road unga appa veeda?','Illa, vaadagai veedu!']],
   bike:[['Dei, enga da gap irukku?','Enakku idhuve podhum!'],['Enna machi, rocket ah?','Un dosa aaridum da!']],
   car:[['Indicator enna, alagukka?','Surprise da, machi!'],['Enna machi, thookkama?','Unakkaaga kaathirundhen!'],['Konjam vazhi vidu pa!','Nee mudhala vandiya edu!'],['Enna da, race ah?','Signal-la paakkalaam!']],
   incoming:[['Dei, inga parking ah?','Unakku vazhi vitten da!'],['Varatta, machi?','Adutha signal-la paaru!'],['Innum first gear ah?','Petrol vilai theriyuma?']]
  },
  en:{
   auto:[['Is that meter decorative?','So is your indicator!'],['Any chance of a gap?','Fifty extra, boss!']],
   bus:[['How many lanes do you need?','How many have you got?'],['Is this your private road?','Public transport, boss!']],
   suv:[['Did you marry the horn?','We just clicked.'],['Nice tank. Lost your convoy?','You were holding it up!']],
   bike:[['That gap was imaginary!','So was your indicator!'],['Who ordered a rocket?','You ordered hot dosas!']],
   car:[['Saving that blinker for Diwali?','Saving it for you!'],['Wake up, sleeping beauty!','You were in my blind spot.'],['Is that thing pedal powered?','Still made you work for it!'],['Nice parking, genius.','Thanks. Yours is next!']],
   incoming:[['Need a push, boss?','See you at the next red!'],['Did you leave the brake on?','Just admiring the view!'],['Enjoying the walking tour?','You missed your turn!']]
  }
 };
 // Place-specific replies are deliberately short enough for a passing car.
 const local={
  Bengaluru:{
   kn:{
    incoming:[['En guru, slow motion aa?','Ninna reel ge, maga!'],['Maga, catch maadu!','Signal alli sigtiya!']],
    bike:[['Maga, parcel yaarige?','Nim manege, guru!'],['Ee gap alli bike aa?','Swalpa adjust maadi!']],
    suv:[['Guru, horn saaku!','Sari, concert mugithu!']],
    cab:[['Anna, OTP helbekaa?','Modlu location kalisi!']],
    bus:[['Anna, Silk Board ge?','Traffic bittre hogona!'],['Guru, swalpa side!','Next stop alli, maga!']],
    auto:[['Indiranagar ge barthira?','Return khaali, guru!'],['Meter haaki, anna!','Meter ge break, saar!']],
    car:[['Silk Board daatbitra?','Innu alle iddini!']]
   },
   ta:{bike:[['Gap enga, machi?','Oru cycle alavu podhum!']],car:[['Machi, signal maariyacha?','Rendu birthday aachu!']]},
   hi:{auto:[['Bhaiya, meter chalega?','Meter bhi WFH pe hai!']],car:[['Office kitna door hai?','Bas teen stand-up aur!']]},
   en:{incoming:[['Late for stand-up?','I joined at the last red!']],bike:[['Ten-minute delivery?','I live at the signal.']],bus:[['Does this go to Silk Board?','Eventually.']],auto:[['Straight to Koramangala?','Via three shortcuts, boss!']]}
  },
  Kolkata:{
   bn:{
    incoming:[['কী রে, আড্ডা দিচ্ছিস?','তোকে নিয়েই তো!'],['চললাম দাদা!','পরের মোড়ে চা হবে!']],
    bike:[['কী রে, এত তাড়া?','রোলটা ঠান্ডা হবে যে!']],
    suv:[['দাদা, হর্ন না ঢাক?','পুজোর রিহার্সাল!']],
    cab:[['দাদা, হাওড়া যাবেন?','ব্রিজ পেরোলেই তো!'],['মিটারে যাবেন তো?','আগে জ্যামটা কাটুক!'],['দাদা, সল্টলেক যাবেন?','কোন ব্লক বলুন!']],
    bus:[['দাদা, নামব কোথায়?','ধর্মতলায় নামিয়ে দেব!'],['বাসটা একটু থামবে?','আস্তে, লেডিস নামবে!']],
    auto:[['করুণাময়ী যাবেন?','আর একজন হলেই ছাড়ব!']],
    car:[['পুজোর ভিড় নাকি?','এ তো রোজকার জ্যাম!']]
   },
   hi:{cab:[['Dada, Park Street?','Pehle ek cha ho jaaye!']]},
   en:{incoming:[['Still waiting, dada?','For the tea to cool!']],cab:[['Howrah before my train?','Depends on the bridge!']],bus:[['Room for one more?','Move inside, dada!']]}
  },
  Delhi:{
   hi:{
    incoming:[['Kya scene hai, bhai?','Teri entry late thi!'],['Oye, paidal aa ja!','Parking tu dhoondh lena!']],
    bike:[['Bhai, itni jaldi?','Chole garam hain yaar!']],
    cab:[['Bhaiya, AC chalega?','Gaadi chalne de pehle!']],
    bus:[['Bhai, AIIMS kab aayega?','Pehle jam toh khulega!'],['DTC hai ya express?','Ticket toh le, boss!']],
    auto:[['Bhaiya, Munirka chaloge?','U-turn ka extra lagega!']],
    car:[['Ring Road pe race?','Ashram pe milte hain!'],['Flyover se chalein?','Neeche bhi jam hai!']],
    suv:[['Bhai, dikh raha hai!','High beam band karun?']]
   },
   en:{incoming:[['Got a shortcut, boss?','Yes. The Metro.']],bus:[['Does this stop at AIIMS?','At every red on the way!']],car:[['Another flyover?','Welcome to Ring Road!']]}
  }
 };
 // A local passenger comments on the current stretch, never a real player.
 // Index by the last stop passed so reversed and partial routes work too.
 const corners={
  Bengaluru:{
   'Cooke Town':[['Thom’s alli en beku, maga?','Egg puff. Eradu!'],['Cooke Town alli yen scene?','Bakery munde queue, guru!']],
   'Frazer Town':[['Maga, biryani smell!','Window muchbeda!']],
   'Ulsoor Lake':[['Guru, lake yavdu?','Idu pothole, maga!']],
   'Indiranagar':[['100 Feet Road, maga!','Parking ge 2 feet illa!']],
   'Ejipura':[['Flyover ready aa, guru?','Nanna retirement ge!']],
   'Sony World':[['Sony World ge bandya?','Signal nanna bidtilla!']],
   'BTM Layout':[['Tavarekere PG rent eshtu?','Deposit keli nodu, maga!']],
   'Silk Board':[['Silk Board daatbitvi?','Screenshot togondya?']],
   'Ragigudda':[['Mele Metro, kelage naavu!','Race beda guru, adu gellutte!']],
   'Hebbal':[['Hebbal alli free aa?','Lake maatra, maga!']],
   'Manyata Tech Park':[['Office ge bandya, guru?','Gate inda innu ondu km!']],
   'Marathahalli':[['Stand-up mugitha, maga?','Bridge mugililla!']],
   'KR Puram':[['Train sigutta, guru?','Window inda nodu!']],
   'Tin Factory':[['Bridge alli photo aa?','Traffic camera ide, guru!']],
   'Bidadi':[['Ondu tatte idli?','Ondu yaarige saaku!']],
   'Maddur':[['Vade thagolona, maga?','Parcel eradu, guru!']]
  },
  Kolkata:{
   'Howrah Station':[['দাদা, ট্রেনটা পাব তো?','ফেরারটা পেয়ে যাবেন!']],
   'Howrah Bridge':[['ওই যে গঙ্গা!','আর এদিকে গাড়ির ঢল!']],
   'Burrabazar':[['দাদা, ফাঁক আছে?','পাইকারি নেবেন নাকি?']],
   'Allen Kitchen':[['কী রে, চিংড়ির কাটলেট?','একটা তোর, দুটো আমার!']],
   'Shobhabazar':[['এক ভাঁড় চা হবে?','আড্ডাটা কে দেবে?']],
   'Gariahat':[['দাদা, একটু কম হবে?','ভাড়া না হর্ন?']],
   'Salt Lake Sector V':[['আজও অফিস, ভাই?','লগ আউট করতেই এসেছি!']],
   'Ultadanga':[['ভিআইপি রোড তো?','জ্যামটাও ভিআইপি!']],
   'Karunamoyee':[['সেক্টর ফাইভ যাবেন?','আর একজন হলেই ছাড়ব!']]
  },
  Delhi:{
   'Dhaula Kuan':[['Bhai, kaunsa flyover?','Jo miss ho gaya!']],
   'Munirka':[['Munirka mein parking?','Bhai, sapne free hain!']],
   'AIIMS':[['Bhai, Dilli ka haal?','Pulse theek, traffic slow.']],
   'Moolchand':[['Paranthe ka kya scene?','Makhan double, bhai!']],
   'Lajpat Nagar':[['Bhai, final kitna?','Meter pe bhi bargaining?']],
   'Ashram':[['Ashram tak kitna time?','Ek podcast aur, bhai!']],
   'Nehru Place':[['Bhai, laptop slow hai!','Road pe bhi virus hai kya?']],
   'Chirag Dilli':[['Bhai, shortcut bata!','Metro ka gate le le!']]
  }
 };
 const rain={
  kn:[['En maga, male shuru!','Bajji elli sigutte?'],['Wiper nodu, guru!','Sakkath dance, maga!']],
  hi:[['Bhai, naav laaya hai?','EMI toh car ki hai!'],['Baarish ka kya plan hai?','Chai, pakode aur jam!']],
  bn:[['দাদা, ছাতা এনেছেন?','গাড়ির মাথায় ধরব?'],['ঝমঝম বৃষ্টি, ভাই!','খিচুড়ি আর ডিমভাজা!']],
  en:[['Did we pack an umbrella?','For the car?'],['Those wipers have rhythm.','Better than my playlist!']],
  ta:[['Machi, mazhai da!','Bajji saapdalaama?'],['Boat eduthuttu vandhiya?','Car EMI mudiyattum!']]
 };
 const victory={
  kn:[['Sakkath control, guru!','Coffee nindu, maga!']],
  hi:[['Kya control hai, bhai!','Ab chai teri taraf se!']],
  bn:[['কী চালালি রে ভাই!','এবার চা তোর তরফে!']],
  en:[['Clean through the rain!','Tea’s on you, then.']],
  ta:[['Semma control, machi!','Tea un selavu da!']]
 };
 const horns={
  kn:['Horn beda, guru!','Swalpa shaanti, maga!','Concert aa, boss?','Signal kivi kelalla!','Saaku, pressure cooker!'],
  hi:['Bhai, bas kar!','Horn se udega kya?','Baraat kidhar hai?','DJ wale bhaiya, bas!','Jam hai, jagran nahi!'],
  bn:['কী দাদা, ঢাক বাজাচ্ছেন?','হর্নে জ্যাম গলবে?','বাসনটা নামান দাদা!','উফ্‌, কানের দফারফা!'],
  en:['Horn on a subscription?','Save it for the wedding!','Red lights can’t hear!','Still stuck, boss!'],
  ta:['Podhum, machi!','Kalyana band ah?','Horn adicha parakkuma?','Kaadhu valikkudhu da!']
 };
 const native={Bengaluru:'kn',Kolkata:'bn',Delhi:'hi'};
 // Only script text rotates. No random draws or changes to the saved drive.
 const turns=new Map();
 function pick(key,menu){
  const i=turns.get(key)||0;
  turns.set(key,(i+1)%menu.length);
  return menu[i%menu.length]
 }
 function hornReply(game){
  if(language()==='off')return '';
  const lang=choice==='mix'?native[game.route.city]||'en':choice;
  return pick('horn/'+lang,horns[lang])
 }
 function corner(game,lang){
  const route=game.route,stop=route.stops?.[game.checkpoint??0];
  if(lang!==native[route.city])return;
  const menu=corners[route.city]?.[stop];
  const s=state(game);
  if(!menu||s.lastStop===stop)return;
  s.lastStop=stop;
  return pick('stop/'+stop,menu)
 }
 const names={auto:'Auto',bus:'BMTC',school:'Bus',van:'Van',truck:'Truck',cab:'Cab',bike:'Bike',thar:'Thar',creta:'Creta',swiggy:'Swiggy',blinkit:'Blinkit',zepto:'Zepto',zomato:'Zomato'};
 const states=new WeakMap(),behind=new WeakSet(),ahead=new WeakSet();
 let choice;
 function language(){
  if(choice==null){
   const saved=storage.get('banter','mix');
   choice=modes.some(([id])=>id===saved)?saved:'mix'
  }
  return choice
 }
 function set(v){
  if(!modes.some(([id])=>id===v))return;
  choice=v;storage.set('banter',v);
  if(typeof g!=='undefined'&&g){const s=state(g);s.next=null;s.live=null;hud(g)}
 }
 function state(game){
  if(!states.has(game))states.set(game,{meter:0,cool:0,decay:0,next:null,live:null,shown:null,serial:0});
  return states.get(game)
 }
 function dialogue(game,t,incoming){
  const kind=t.rival?'rival':t.type;
  const city=game.route.city;
  const label=t.rival?'AI rival':kind==='bus'&&city==='Kolkata'?'City bus':kind==='bus'&&city==='Delhi'?'DTC':kind==='cab'&&city==='Kolkata'?'Taxi':names[kind]||'Driver';
  const group=incoming?'incoming':kind==='auto'?'auto':['bus','school'].includes(kind)?'bus':['thar','creta'].includes(kind)?'suv':
    ['swiggy','blinkit','zomato','zepto','bike'].includes(kind)?'bike':'car';
  const s=state(game);
  const cycle=city==='Kolkata'?['bn','bn','hi','en']:city==='Delhi'?['hi','hi','en']:['kn','kn','hi','en','ta'];
  const lang=language()==='mix'?cycle[s.serial++%cycle.length]:choice;
  const speaker=kind==='cab'&&!incoming?'cab':group;
  const extra=local[city]?.[lang]?.[speaker];
  const menu=extra?extra.concat(lines[lang][group]):lines[lang][group];
  // Passing drivers speak first. Keep their retort distinct from your taunt.
  const here=!incoming&&corner(game,lang);
  const [first,second]=here||pick([city,lang,speaker].join('/'),menu);
  return {label,lang,first,second,otherFirst:incoming}
 }
 function clear(game,t){
  return game.v>=16&&!game.inv&&!game.wall&&!game.pursuit&&!t.hit&&!t.ghost&&!t.hidden&&
    !(game.multi&&t.rival)&&!t.finishTime&&Math.abs(game.x-t.x)<5.6&&game.route.length-game.dist>38
 }
 function queue(game,t,incoming){
  if(language()==='off'||!clear(game,t))return;
  const s=state(game);
  if(game.time<s.cool||s.next||s.live?.until>game.time)return;
  s.next={t,incoming,at:game.time,hits:game.hits}
 }
 function pass(game,t){queue(game,t,false)}
 function observe(game,t,gap){
  if(language()==='off'||t.ghost||t.hit||game.multi&&t.rival)return;
  if(gap<=-4){
   if(t.rival&&ahead.delete(t))pass(game,t);
   behind.add(t)
  }else if(gap>=4){
   if(behind.delete(t)&&(t.rival?t.v:t.speed*3.6)>game.v)queue(game,t,true);
   if(t.rival)ahead.add(t)
  }
 }
 function canChase(game){
  return game.dist<game.route.length
 }
 // Only intentional button presses fill the meter. Automatic lines never
 // penalise clean overtakes or consume any gameplay RNG.
 function clearMeter(game){
  states.delete(game)
 }
 function reset(game){
  clearMeter(game);
  if(!game.tharRun)game.pursuit=null;
  hud(game)
 }
 function trigger(game){
  if(!game||game.wait>0||language()==='off'||game.pursuit)return;
  const s=state(game),now=game.time;
  cool(s,now);
  let target,nearest=120;
  for(const t of game.traffic||[]){
   const d=Math.abs(t.z-game.dist);
   if(!t.hit&&!t.ghost&&!t.hidden&&d<nearest){target=t;nearest=d}
  }
  const msg=dialogue(game,target||{type:'car'},false);
  s.next=null;s.live={...msg,manual:true,until:now+3.15};s.cool=now+7;
  if(canChase(game)){
   s.meter=Math.min(4,s.meter+1);s.decay=now+12;
   if(s.meter===4&&typeof pursuit!=='undefined'&&pursuit.start(game)){
    s.meter=0;s.live=null;
    if(typeof message==='function'&&game.message<=0)message('Thar chase · Dodge for 22s','hit',1.5)
   }
  }
 }
 function cool(s,now){
  if(s.meter&&now>=s.decay){s.meter=0;s.live=null;s.next=null;}
 }
 // Limit the passenger to a short opening and one Rain Line celebration.
 // Leave room for game cues and real passes. Never queue a stale reaction.
 const opened=new WeakSet(),won=new WeakSet();
 function passenger(game,s,now){
  if(!(game.daily?.monsoon||game.daily?.quick)||game.multi||game.mission||
    game.inv||game.wall||game.wait>0||game.v<16||game.route.length-game.dist<80)return;
  const complete=game.rainLine?.points===600;
  if(complete?won.has(game)||now-s.winAt>6:opened.has(game)||now<1.8||now>6)return;
  const city=game.route.city,lang=language()==='mix'?native[city]||'en':choice;
  const here=!complete&&corner(game,lang);
  if(!here&&!complete&&!game.daily.monsoon){opened.add(game);return}
  const [first,second]=here||pick((complete?'win/':'wet/')+lang,(complete?victory:rain)[lang]);
  opened.add(game);
  if(complete)won.add(game);
  s.live={label:'Rider',lang,first,second,otherFirst:true,until:now+3.15};
  s.cool=now+7.5;
  return s.live
 }
 function step(game,blocked){
  const s=state(game),now=game.time;
  cool(s,now);
  if(!canChase(game))s.meter=0;
  if(game.rainLine?.points===600)s.winAt??=now;
  if(language()==='off'||game.pursuit||(!s.live?.manual&&game.streetUsers?.some(u=>u.elapsed>0))){
   s.next=s.live=null;return null
  }
  if(s.live&&(s.live.until<=now||(!s.live.manual&&(game.inv||game.wall))))s.live=null;
  // Keep story captions out of the way of the next checkpoint, horn
  // exchanges and road warnings. They do not consume dialogue rotation.
  if(s.live?.broadcast)return null;
  const m=game.mission;
  if(m?.special&&!blocked&&!s.live&&!game.inv&&!game.wall&&now>1.5){
   const progress=game.dist/game.route.length,z=game.arrival?.zone;
   const greeting=!s.greeted&&progress<.2;
   const bulletin=!s.tuned&&progress>=.30&&progress<=.72;
   if((greeting||bulletin)&&(!z||z.start-game.dist>260)){
    const local=greeting&&(language()==='mix'||language()===m.language);
    s.live={broadcast:true,otherFirst:true,label:greeting?'Rider':'Rush FM',
     first:bulletin?m.news:local?m.radio:m.translation,
     second:local?m.translation:bulletin?m.reply:m.brief,
     caption:local?'English':greeting?'Goal':'You',until:now+4};
    s.next=null;s.cool=now+8;
    if(greeting)s.greeted=true;
    else{
     s.tuned=true;
     if(typeof rushRadio!=='undefined')rushRadio.duck?.(1.3);
     if(typeof sound!=='undefined')sound.tick?.(725,.16,'triangle',.14,968)
    }
    return s.live
   }
  }
  if(s.next){
   const {t,incoming,at,hits}=s.next;
   if(now-at>1.3||game.hits!==hits||!clear(game,t))s.next=null;
   else if(!blocked){
    s.live={...dialogue(game,t,incoming),until:now+3.15};s.cool=now+7.5;s.next=null;
    return s.live
   }
  }
  if(!blocked&&!s.live&&!s.next&&now>=s.cool)return passenger(game,s,now)||null;
  return null
 }
 function settings(preview=false){
  return (preview?'':'<div class="region">Driver banter</div>')+'<div class="talkModes">'+presets('banter',modes,language())+'</div>'+
    '<p class="note">Mix starts in the local language. Tap Slang or press B four times to trigger a 22-second Thar chase. Brake or change lanes to dodge. The meter resets after 12 seconds without Slang. Tap Reset or press X to end a chase. Damage stays until your next drive. In the timed challenge, X exits the run. Only you see the banter and the Thar.</p>'+(typeof mode!=='undefined'&&mode==='home'&&!preview?btn('sampleBanter','Try the Thar challenge'):'')
 }
 const previewCar={route:{}};
 function sample(){
  const city=typeof routes!=='undefined'&&typeof ri!=='undefined'?routes[ri]?.city:'Bengaluru';
  previewCar.route=typeof routes!=='undefined'&&typeof ri!=='undefined'&&routes[ri]||{city};
  const text=language()==='off'?null:dialogue(previewCar,{type:city==='Kolkata'?'cab':'bus'},false);
  return text?'<div class="talkSample"><p><b>You</b>'+text.first+'</p><p><b>'+text.label+'</b>'+text.second+'</p></div>':'<p>Driver banter and the Slang button are off.</p>'
 }
 function open(){
  panel='banter';
  sheet('Driver banter',settings(true)+sample()+(choice==='off'?'':btn('sampleBanter','Next exchange'))+
    '<div class="region">Thar challenge · Airport Road</div><p class="note">Start with a full meter. Cover 400 m in 22 seconds without a Thar hit.</p>'+
    btn('tharRun',icon('flag')+'Dodge the Thar',true)+btn('banterDrive','Set up free drive'))
 }
 function hud(game){
  const button=$('#slang'),box=$('#driverTalk');
  if(!box||!button)return;
  const s=state(game),p=game.pursuit;
  const cue=$('#warnings > span:not([hidden])');
  const blocked=(!!cue&&!s.live?.manual)||(game.message>0&&!game.awaitThrottle)||game.wait>0;
  step(game,blocked);
  const enabled=language()!=='off',available=canChase(game);
  const status=p?'chase':available?'meter':'talk';
  const key=[status,enabled,s.meter,p?Math.ceil(p.left):0,game.wait>0].join('/');
  if(s.draw!==key){
   s.draw=key;
   const resetButton=$('#resetSlang');
   if(resetButton){
    resetButton.hidden=!p&&!(s.meter&&enabled);
    resetButton.textContent=game.tharRun?'Exit':'Reset';
    resetButton.setAttribute('aria-label',game.tharRun?'Exit Thar challenge':'Reset Slang');
    resetButton.title=game.tharRun?'Exit Thar challenge (X)':p?'End Thar chase (X)':'Reset Slang (X)'
   }
   button.hidden=!enabled&&!p;button.disabled=!!p||game.wait>0;
   button.dataset.phase=status;button.dataset.level=String(p?4:s.meter);
   $('#slangWord').textContent=p?'Thar '+Math.ceil(p.left)+'s':'Slang';
   $('#slangBars').hidden=!available&&!p;
   button.setAttribute('aria-label',p?'Thar chase · '+Math.ceil(p.left)+' seconds':'Slang'+(available?' · '+s.meter+' of 4'+(s.meter===3?' · Next tap starts a Thar chase':''):''))
  }
  const msg=s.live;
  if(!enabled||!msg||blocked){
   if(!box.hidden)box.hidden=true;
   return
  }
  box.classList.toggle('belowCue',!!cue);
  if(s.shown!==msg||box.hidden){
   s.shown=msg;box.hidden=false;
   $('#speakerOne').textContent=msg.otherFirst?msg.label:'You';
   $('#speakerTwo').textContent=msg.caption||(msg.otherFirst?'You':msg.label);
   $('#lineOne').textContent=msg.first;$('#lineTwo').textContent=msg.second;
   box.classList.toggle('otherFirst',msg.otherFirst)
  }
 }
 return {reset,clearMeter,set,pass,observe,step,trigger,settings,hud,open,state,hornReply}
})();
