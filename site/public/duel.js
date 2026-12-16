'use strict';
// Ephemeral, invite-only time trials. Each browser owns one car. Remote cars
// are non-contact and dead reckoned over short gaps between server updates.
const duel=(()=>{
 const endpoint=(location.hostname==='rajarshichakraborti.github.io'?'https://ring-rush-india.raj-chakraborti.chatgpt.site':'')+'/api/room';
 const team=d=>d.format==='team'||(!d.format&&d.size===4);
 const name=(i,d)=>d.players[i]?.alias|| (team(d)?(i%2?'Red ':'Blue ')+(1+(i>>1)):'Driver '+(i+1));
 const colours=['#55d8ff','#ff846c','#b4f16b','#e2a1ff'];
 const lane=(state,i)=>((i%state.route.lanes)-(state.route.lanes-1)*.5)*3.65;
 const carOf=(p,d)=>cars[p?.car??d.car]||cars[d.car];
 const label=d=>team(d)?'2 vs 2 · Team race':d.size===2?'1 vs 1 · Live race':d.size+'-player · Free-for-all';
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
   return '<div class="liveBoardHeading"><b>Live standings</b><span>Time incl. penalties</span></div>'+ranked(d,state).map(({p,i},k)=>{
     if(!p)return '';
     const t=p.left&&!p.done?'DNF':p.done?raceTime(total(p)):clockShort(d.start?elapsed(d,p,now):0);
     return '<div class="liveBoardRow '+(i===d.me?'isMe':'')+'" style="--driver:'+(team(d)?i%2?'#ff7781':'#5aeaff':colours[i])+'"><b>'+ (k+1)+'</b><i></i><span>'+esc(name(i,d))+(i===d.me?' · You':'')+'</span><em>'+t+'</em></div>'
   }).join('')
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
   return {track:d.track,car:d.self.car??d.car,reverse:!!d.reverse,hour:d.hour,rain:!!d.rain,contact:!!d.contact,size:d.size,format:team(d)?'team':'individual'}
 }
 function validSetup(t){
   return t&&Number.isInteger(t.track)&&routes[t.track]&&Number.isInteger(t.car)&&cars[t.car]&&Number.isInteger(t.hour)&&t.hour>=0&&t.hour<24&&
     [2,3,4].includes(t.size)&&(t.format==='individual'||t.size===4&&t.format==='team')&&['rain','reverse','contact'].every(k=>typeof t[k]==='boolean')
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
   const results=ranked(d).filter(({p})=>p).map(({p,i})=>({name:name(i,d),car:carOf(p,d).name,seconds:p.done?total(p):null,bot:!!p.bot,me:i===d.me}));
   const seconds=results.find(p=>p.me)?.seconds;
   const comparison=compare(bestTime(setup,records),seconds);
   s.board={id,date:Date.now(),route:routes[d.track]?.name||'Race',city:routes[d.track]?.city||'',round:d.round||1,setup,results,comparison};
   storage.set(historyKey,[s.board,...records].slice(0,12))
 }
 function lastSetup(){
   const t=recent().find(r=>validSetup(r.setup))?.setup;
   return t&&{track:t.track,car:t.car,reverse:t.reverse,hour:t.hour,rain:t.rain,contact:t.contact,size:t.size,format:t.format}
 }
 function lastButton(){
   const t=lastSetup();if(!t)return '';
   return '<button class="lastRoom" data-cmd="repeatRoom"><span>Host last setup<small>'+esc(routes[t.track].name)+' · '+(team(t)?'2 vs 2':t.size+' drivers')+' · '+(t.contact?'Contact on':'Ghost')+'</small></span>'+icon('next')+'</button>'
 }
 function pastRaces(){
   const records=recent();
   panel='multiHistory';
   sheet('Multiplayer race results',lastButton()+(records.length?records.map(r=>'<div class="historyRace"><div class="region">'+esc(r.city)+' · Round '+Number(r.round||1)+'</div><b>'+esc(r.route)+'</b>'+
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
 function seriesHTML(d){return '<div class="region">Office cup · Round '+(d.round||1)+'</div>'+series(d).map(({i,score})=>'<div class="lineItem"><span>'+esc(name(i,d))+'</span><b>'+score+' pts</b></div>').join('')}

 function boot(id){
   if(!/^[a-f0-9]{32}$/.test(id))return failed('This invite looks incomplete.');
   invite=id;panel='invite';
   sheet('Race your friends','<div class="region">Invite only · Live multiplayer</div><p>Join to see the route, team and car. The countdown starts when everyone taps Ready.</p><p class="note">Your game position, score and race time are shared with this room. No account or GPS required.</p>'+btn('joinRace','Join race',true)+btn('watchRace','Watch live · spectator')+btn('close','Back to garage'))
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
     const res=await fetch(endpoint,{method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:keep,body:JSON.stringify(body),signal:controller.signal});
     const data=await res.json();
     if(!res.ok)throw Object.assign(new Error(data.error||'Could not open this race.'),{permanent:res.status<500&&res.status!==429});
     if(!data.players||(body.op!=='watch'&&!data.self)||!routes[data.track]||!cars[data.car])throw Error('Room not available.');
     return data
   }finally{clearTimeout(timer)}
 }
 function create(size,reverse,format){return enter({op:'create',size,format,reverse,car:ci,track:ri,hour:gameHour(),rain:!!prefs.rain,contact:prefs.roomContact==='on'})}
 async function enter(body){
   const ticket=++requestNo;
   clearURL();
   panel='waiting';sheet('Connecting…','<p>Setting up the starting grid.</p>'+btn('close','Cancel'));
   const at=clock();
   try{
     const d=await call(body);
     if(ticket!==requestNo){call({op:'leave',room:d.room,token:d.token},true).catch(()=>{});return}
     const lastCar=body.op==='join'?storage.get('roomLastCar',null):null;
     const s=session={room:d.room,token:d.token,ready:false,alias:d.self.alias||aliasOf(storage.get('roomAlias','')),carChoice:Number.isInteger(lastCar)&&cars[lastCar]?lastCar:d.self.car??d.car,d,net:clock(),offset:d.now-(at+clock())/2,peers:[],busy:false};
     const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('room',d.room);s.url=u.href;s.ping=clock()-at;
     lobby(s);schedule(s,550)
   }catch(e){if(ticket===requestNo)failed(e.permanent?e.message:'Cannot reach the race server. Try the public game link again.',body.op==='join'&&e.permanent)}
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
     '<div id="seats"></div>'+btn('ready','Ready',true)+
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
   return list.map(({p,i},k)=>'<div class="pitRow '+(team(d)?i%2?'red':'blue':'individual')+'"><em>'+(finish?(k+1)+'. ':'')+esc(name(i,d))+(i===d.me?' · You':'')+'</em><span>'+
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
   const cup=$('#cupLobby');if(cup&&d.round>1)cup.innerHTML=seriesHTML(d);
   const waiting=d.players.filter(p=>p&&!p.pending&&!p.ready).length;
   const tip=n&&d.rematch?'Waiting for '+n+' to accept the rematch.':n?(d.size-n)+'/'+d.size+' joined · invite '+n+' more '+(n===1?'driver':'drivers'):s.ready?(waiting?'Waiting for '+waiting+' to tap Ready…':'Starting together…'):'Grid full · pick your car and tap Ready';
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
     const d=await call({op:'sync',room:s.room,token:s.token,ready:s.ready,alias:s.alias,chat,car:s.carChoice,...(go?{
       z:done?g.route.length:Math.floor(g.dist*100)/100,x:+g.x.toFixed(3),v:+g.v.toFixed(1),penalty:penalty(g),points:gamePoints(g),damage:Math.round(g.damage?.total||0),done
     }:{})});
     if(session!==s)return;
     const rtt=clock()-at;s.ping=s.ping==null?rtt:s.ping*.72+rtt*.28;
     if(!s.started&&(!s.rtt||rtt<s.rtt)){s.offset=d.now-at-rtt*.5;s.rtt=rtt}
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
       if(d.left){leave();failed('A driver left the grid. Invite your friends to a new race.');return}
       if(d.start&&d.joined&&s.ready)launch(s);
       else drawLobby(s)
     }else if(s.done&&d.self.done)result(s)
   }catch(e){
     if(session!==s)return;
     if(e.permanent){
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
   storage.set('roomLastCar',d.self.car??d.car);
   s.started=true;ci=d.self.car??d.car;ri=d.track;tune=0;
   Object.assign(prefs,{hour:d.hour,light:'clock',density:'normal',job:null,rain:+d.rain,drive:1,longDrive:false,autoGas:0,section:null,reverse:d.reverse,opponent:'solo'});
   start()
 }
 function bind(state){
   if(!session?.started)return;
   const s=session,d=s.d;
   state.multi=true;state.contactMode=!!d.contact;state.x=lane(state,d.me);$('#quickChat').hidden=false;$('#roomChat').hidden=true;state.wait=Math.max(.01,delay());
   $('#driveMode').hidden=true;
   s.peers=d.players.map((_,i)=>i===d.me?null:{i,tag:name(i,d).toUpperCase()+' · '+carOf(d.players[i],d).name.toUpperCase(),colour:team(d)?(i%2?'#ff7781':'#5aeaff'):colours[i],rival:true,road:true,car:carOf(d.players[i],d),art:art((carOf(d.players[i],d).sprite||carOf(d.players[i],d).id)+'-r'),w:carOf(d.players[i],d).width,x:lane(state,i),z:4.9+i*.9,v:0,finishTime:0,hidden:false}).filter(Boolean);
   state.rival=s.peers[0];state.extraRivals=s.peers.slice(1);$('#liveRivals').hidden=false;$('#race').classList.add('multiRace')
 }
 function delay(){return (session.d.start-clock()-session.offset)/1000}
 function step(state,dt){
   const s=session;
   for(const o of s.peers){
     const p=s.d.players[o.i],age=(clock()+s.offset-p.at)/1000;
     const wear=Math.max(0,Math.min(100,p.damage||0));o.damage={total:wear,front:0,left:0,right:0,rear:wear*.65};
     o.hidden=p.left||age>4||p.done;
     o.finishTime=p.finish;
     if(o.hidden)continue;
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
   $('#position span').textContent=name(d.me,d);
   const lead=others.sort((a,b)=>d.players[b.i].z-d.players[a.i].z)[0];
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
   const rematch=s.complete&&!d.left;
   const comparison=s.board?.comparison||'';
   const standings=seats(d,true)+(comparison?'<p class="recentGap">'+esc(comparison)+'</p>':'')+seriesHTML(d);
   if(s.resultShown){
     $('#rematchPanel').hidden=!rematch;
     $('#modalTitle').textContent=title;$('#roomInfo').textContent=summary;$('#standings').innerHTML=standings;return
   }
   s.resultShown=true;
   sheet(esc(title),'<div id="standings">'+standings+'</div><p id="roomInfo" class="connect" role="status">'+esc(summary)+'</p><p>Your race · '+raceTime(d.self.finish)+' + '+d.self.penalty+'s penalties. '+d.self.points+' arcade points.</p>'+surfaceResult()+
     '<div id="rematchPanel"'+(rematch?'':' hidden')+'>'+btn('rematch','Rematch · Round '+((d.round||1)+1),true)+'<p class="note">Everyone taps Rematch. Keep your points and change cars before Ready.</p></div>'+
     btn('quit','Back to garage'),false)
 }
 function finish(){
   session.done=true;panel='result';
   sheet('Finish line','<p id="roomInfo">Checking race times…</p>'+btn('quit','Back to garage'),false);
   schedule(session,0)
 }
 function leave(){
   requestNo++;clearURL();stopWatch();$('#quickChat').hidden=true;$('#roomChat').hidden=true;
   const s=session;session=null;
   if(!s)return;
   clearTimeout(s.timer);
   if(!s.done)call({op:'leave',room:s.room,token:s.token},true).catch(()=>{});
   if(s.original){
     const o=s.original;ri=o.ri;ci=o.ci;tune=o.tune;dealerPref=o.dealerPref;
     for(const k of Object.keys(prefs))delete prefs[k];
     Object.assign(prefs,o.prefs);$('#driveMode').hidden=false;$('#liveRivals').hidden=true;$('#race').classList.remove('multiRace');
   }
 }
 async function share(native){
   const s=session;if(!s)return;
   if(native&&navigator.share)try{await navigator.share({title:'Highway Rush',text:(s.d.joined?'Watch':'Join')+' my '+routes[s.d.track].city+' race · '+label(s.d)+'. '+(s.d.joined?'Choose Watch live.':'Choose your car and tap Ready.'),url:s.url});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(s.url);if(session===s&&panel==='waiting')$('[data-cmd=copyRoom]').textContent='Link copied ✓'}
   catch{if(session!==s)return;const field=$('#inviteUrl');if(field){field.hidden=false;field.focus();field.select()}}
 }
 function stopWatch(){if(spectator){clearTimeout(spectator.timer);spectator=null}}
 async function watch(){
   stopWatch();clearURL();
   const w=spectator={room:invite};panel='spectate';
   sheet('Live spectator','<div class="routeDiagram"><canvas id="spectatorMap" aria-label="Rival locations on route"></canvas></div><div id="spectatorRows"></div><p id="spectatorInfo" class="note">Connecting…</p>'+btn('close','Back to garage'));
   async function update(){
     if(spectator!==w||panel!=='spectate')return;
     try{
       const d=await call({op:'watch',room:w.room});
       if(spectator!==w||panel!=='spectate')return;
       $('#spectatorRows').innerHTML=d.players.some(p=>!p)?seats(d):seats(d,true)+seriesHTML(d);
       $('#spectatorInfo').textContent=d.start?'Round '+(d.round||1)+' · Live standings':'Waiting for the starting grid';
       const r=runRoute(d.track,false,null,d.reverse);
       drawRouteMap($('#spectatorMap'),r,0,false,-1,d.players.map((p,i)=>p?{fraction:p.z/d.metres,colour:colours[i],label:String(i+1)}:null).filter(Boolean));
     }catch(e){if(spectator===w&&$('#spectatorInfo'))$('#spectatorInfo').textContent=e.message}
     if(spectator===w)w.timer=setTimeout(update,1200)
   }
   update()
 }
 async function fillBots(){
   const s=session;if(!s||s.d.me!==0||s.d.start)return;
   try{s.d=await call({op:'fill',room:s.room,token:s.token});if(session===s){drawLobby(s);schedule(s,0)}}catch(e){if($('#roomInfo'))$('#roomInfo').textContent=e.message}
 }
 function action(cmd){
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

   if(cmd==='rematch'&&session?.complete&&!session.d.left&&mode==='done'){
     const {room,token}=session;
     quit();
     enter({op:'rematch',room,token})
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
