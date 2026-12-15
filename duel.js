'use strict';
// Ephemeral, invite-only time trials. Each browser owns one car. Remote cars
// are non-contact and dead reckoned over short gaps between server updates.
const duel=(()=>{
 const endpoint=(location.hostname==='rajarshichakraborti.github.io'?'https://ring-rush-india.raj-chakraborti.chatgpt.site':'')+'/api/room';
 const name=i=>(i%2?'Red ':'Blue ')+(1+(i>>1));
 const clock=()=>Date.now();
 const errorText='Lost the connection. Retrying…';
 let session=null,requestNo=0,invite='';
 function boot(id){
   if(!/^[a-f0-9]{32}$/.test(id))return failed('This invite looks incomplete.');
   invite=id;panel='invite';
   sheet('Race your friends','<div class="region">Invite only · Live multiplayer</div><p>Join to see the route, team and car. The countdown starts when everyone taps Ready.</p><p class="note">Your game position, score and race time are shared with this room. No account or GPS required.</p>'+btn('joinRace','Join race',true)+btn('close','Back to garage'))
 }
 function clearURL(){
   if(new URL(location.href).searchParams.has('room'))history.replaceState(null,'',location.pathname)
 }
 function failed(reason){
   panel='invite';sheet('Race unavailable','<p id="roomError"></p>'+btn('online','Create another race',true)+btn('close','Back to garage'));$('#roomError').textContent=reason
 }
 async function call(body,keep=false){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
   try{
     const res=await fetch(endpoint,{method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:keep,body:JSON.stringify(body),signal:controller.signal});
     const data=await res.json();
     if(!res.ok)throw Object.assign(new Error(data.error||'Could not open this race.'),{permanent:res.status<500});
     if(!data.players||!data.self||!routes[data.track]||!cars[data.car])throw Error('Room not available.');
     return data
   }finally{clearTimeout(timer)}
 }
 function create(size,reverse){return enter({op:'create',size,reverse,car:ci,track:ri,hour:gameHour(),rain:!!prefs.rain})}
 async function enter(body){
   const ticket=++requestNo;
   panel='waiting';sheet('Connecting…','<p>Setting up the starting grid.</p>'+btn('close','Cancel'));
   const at=clock();
   try{
     const d=await call(body);
     if(ticket!==requestNo){call({op:'leave',room:d.room,token:d.token},true).catch(()=>{});return}
     clearURL();
     const s=session={room:d.room,token:d.token,ready:false,d,net:clock(),offset:d.now-(at+clock())/2,peers:[],busy:false};
     const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('room',d.room);s.url=u.href;
     lobby(s);schedule(s,550)
   }catch(e){if(ticket===requestNo)failed(e.permanent?e.message:'Cannot reach the race server. Try the public game link again.')}
 }
 function lobby(s){
   const d=s.d,r=runRoute(d.track,false,null,d.reverse),c=cars[d.car];
   panel='waiting';
   sheet(d.rematch?'Rematch · Same teams':d.size===4?'2 vs 2 · Team race':'1 vs 1 · Live race',
     '<div class="inviteSummary"><img src="art/'+(c.sprite||c.id)+'.webp" alt=""><div><b>'+r.stops[0]+' → '+(r.loop?r.stops[1]:r.stops.at(-1))+'</b><small>'+c.name+' · Stock · '+kmLabel(r.km)+'<br>'+fmt(d.hour)+':00 · '+(d.rain?'Monsoon':'Dry')+' · '+directionLabel(r,d.reverse)+'</small></div></div>'+
     '<div id="seats"></div><div id="sharing"><input type="text" id="inviteUrl" class="roomLink" readonly aria-label="Room link">'+
     '<div class="teamModes">'+btn('copyRoom','Copy link')+btn('sendRoom','Share invite')+'</div></div>'+
     '<p class="connect" role="status" id="roomInfo"></p><p class="matchTip">Hold Accelerator or ↑ at GO. Drag the joystick or use ← → to steer. Race through the other players. The clock keeps running if you pause. Each hit adds 3s, each red adds 5s. Lowest total time wins. Points are for bragging rights.</p>'+
     btn('ready','Ready',true)+btn('close','Leave room'),false);
   $('#inviteUrl').value=s.url;
   drawLobby(s)
 }
 function seats(d,finish=false){
   return d.players.map((p,i)=>'<div class="pitRow '+(i%2?'red':'blue')+'"><em>'+name(i)+(i===d.me?' · You':'')+'</em><span>'+
    (!p?'Open seat':p.pending?'Awaiting reply':p.left&&!p.done?'Left':finish?p.points+' pts · +'+p.penalty+'s':p.ready?'Ready':'Joined')+'</span><b>'+
    (finish?(p.done?raceTime(total(p)):p.left?'DNF':Math.floor(100*p.z/d.metres)+'%'):(p?.ready?'✓':'–'))+'</b></div>').join('')
 }
 function drawLobby(s){
   const d=s.d;
   if(!$('#seats')||panel!=='waiting')return;
   const list=seats(d);if(s.list!==list){$('#seats').innerHTML=list;s.list=list}
   $('#sharing').hidden=d.joined;
   const n=d.players.filter(p=>!p||p.pending).length;
   $('#roomInfo').textContent=n&&d.rematch?'Waiting for '+n+' to choose Rematch. Same teams and conditions.':n?'Send this link to '+n+' more '+(n===1?'driver':'drivers')+'.':s.ready?'Waiting for everyone to tap Ready…':'Everyone is here. Tap Ready.';
   const b=$('[data-cmd=ready]');b.disabled=s.ready;b.textContent=s.ready?'Ready ✓':'Ready'
 }
 function schedule(s,ms){
   if(session!==s||s.complete)return;
   clearTimeout(s.timer);s.timer=setTimeout(()=>sync(s),ms)
 }
 const penalty=state=>state.hits*3+state.reds*5;
 async function sync(s){
   if(session!==s||s.busy||s.complete)return;
   s.busy=true;
   const at=clock(),go=s.started&&g?.multi,done=!!s.done;
   try{
     const d=await call({op:'sync',room:s.room,token:s.token,ready:s.ready,...(go?{
       z:done?g.route.length:Math.floor(g.dist*100)/100,x:+g.x.toFixed(3),v:+g.v.toFixed(1),penalty:penalty(g),points:gamePoints(g),done
     }:{})});
     if(session!==s)return;
     const rtt=clock()-at;
     if(!s.started&&(!s.rtt||rtt<s.rtt)){s.offset=d.now-at-rtt*.5;s.rtt=rtt}
     s.d=d;s.net=clock();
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
     schedule(s,s.done&&!done?0:clock()-s.net>3500?2200:s.done||!s.started?1050:Math.max(170,365-(clock()-at)))
   }
 }
 function launch(s){
   const d=s.d;
   s.original={ri,ci,tune,dealerPref,prefs:{...prefs}};
   s.started=true;ci=d.car;ri=d.track;tune=0;
   Object.assign(prefs,{hour:d.hour,light:'clock',density:'normal',job:null,rain:+d.rain,drive:1,longDrive:false,autoGas:0,section:null,reverse:d.reverse,opponent:'solo'});
   start()
 }
 function bind(state){
   if(!session?.started)return;
   const s=session,d=s.d;
   state.multi=true;state.wait=Math.max(.01,delay());
   $('#driveMode').hidden=true;
   s.peers=d.players.map((_,i)=>i===d.me?null:{i,tag:name(i).toUpperCase(),rival:true,road:true,car:state.car,art:state.sprite,w:state.car.width,x:state.x,z:0,v:0,finishTime:0,hidden:true}).filter(Boolean);
   state.rival=s.peers[0];state.extraRivals=s.peers.slice(1)
 }
 function delay(){return (session.d.start-clock()-session.offset)/1000}
 function step(state,dt){
   const s=session;
   for(const o of s.peers){
     const p=s.d.players[o.i],age=(clock()+s.offset-p.at)/1000;
     o.hidden=p.left||age>4||p.done||!p.z;
     o.finishTime=p.finish;
     if(o.hidden)continue;
     const target=Math.min(state.route.length-.01,p.z+p.v/3.6*clamp(age,0,.48));
     const t=Math.abs(target-o.z)>20?1:1-Math.exp(-12*dt);
     o.z+=(target-o.z)*t;o.x+=(p.x-o.x)*t;o.v=p.v
   }
 }
 function hud(state){
   const s=session,d=s.d,tag=$('#position'),mark=$('#rivalMark');
   tag.hidden=false;
   const others=s.peers.filter(o=>!d.players[o.i].left||d.players[o.i].done);
   const n=1+others.filter(o=>o.finishTime||o.z>state.dist).length;
   tag.classList.toggle('leading',n===1);
   $('#position strong').textContent=n+' / '+d.size;
   $('#position span').textContent=name(d.me);
   const lead=others.sort((a,b)=>b.z-a.z)[0];
   $('#position b').textContent=clock()-s.net>3500?'Reconnecting':d.left?'Driver left':!lead?'Solo':lead.finishTime?'Rival finished':formatDistance(Math.abs(state.dist-lead.z))+(state.dist>=lead.z?' ahead':' back');
   mark.hidden=!lead;if(lead)mark.style.left=clamp(lead.z/d.metres*100,0,100)+'%';
   $('#clock').textContent=raceTime(Math.max(0,-delay())+penalty(state))
 }
 const total=p=>Math.max(0,p.finish+p.penalty);
 function result(s){
   const d=s.d;
   const sums=[0,0],missing=[false,false];
   d.players.forEach((p,i)=>{sums[i%2]+=total(p);if(!p.done)missing[i%2]=true});
   s.complete=d.players.every(p=>p.done||p.left);
   const margin=sums[0]-sums[1];
   const title=!s.complete?'Across the line':missing.some(Boolean)?'Race incomplete':Math.abs(margin)<.01?'Dead heat':(margin<0?'Blue':'Red')+' wins!';
   const summary=!s.complete?'Waiting for the remaining drivers…':missing.some(Boolean)?'A driver left before finishing.':d.size===4?'Combined time · Blue '+raceTime(sums[0])+' / Red '+raceTime(sums[1]):'Margin · '+Math.abs(margin).toFixed(2)+'s';
   const rematch=s.complete&&!d.left;
   if(s.resultShown){
     $('#rematchPanel').hidden=!rematch;
     $('#modalTitle').textContent=title;$('#roomInfo').textContent=summary;$('#standings').innerHTML=seats(d,true);return
   }
   s.resultShown=true;
   sheet(title,'<div id="standings">'+seats(d,true)+'</div><p id="roomInfo" class="connect" role="status">'+summary+'</p><p>Your race · '+raceTime(d.self.finish)+' + '+d.self.penalty+'s penalties. '+d.self.points+' arcade points.</p>'+surfaceResult()+
     '<div id="rematchPanel"'+(rematch?'':' hidden')+'>'+btn('rematch','Rematch',true)+'<p class="matchTip">Same car, same teams. Everyone taps Rematch, then Ready.</p></div>'+
     btn('quit','Back to garage'),false)
 }
 function finish(){
   session.done=true;panel='result';
   sheet('Finish line','<p id="roomInfo">Checking race times…</p>'+btn('quit','Back to garage'),false);
   schedule(session,0)
 }
 function leave(){
   requestNo++;clearURL();
   const s=session;session=null;
   if(!s)return;
   clearTimeout(s.timer);
   if(!s.done)call({op:'leave',room:s.room,token:s.token},true).catch(()=>{});
   if(s.original){
     const o=s.original;ri=o.ri;ci=o.ci;tune=o.tune;dealerPref=o.dealerPref;
     for(const k of Object.keys(prefs))delete prefs[k];
     Object.assign(prefs,o.prefs);$('#driveMode').hidden=false;
   }
 }
 async function share(native){
   const s=session;if(!s)return;
   if(native&&navigator.share)try{await navigator.share({title:'BLR Highway Rush',text:'Join my Bengaluru race!',url:s.url});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(s.url);$('[data-cmd=copyRoom]').textContent='Copied!'}
   catch{const field=$('#inviteUrl');field?.focus();field?.select()}
 }
 function action(cmd){
   if(cmd==='rematch'&&session?.complete&&!session.d.left&&mode==='done'){
     const {room,token}=session;
     quit();
     enter({op:'rematch',room,token})
   }
   else if(cmd==='joinRace')enter({op:'join',room:invite});
   else if(cmd==='copyRoom'||cmd==='sendRoom')share(cmd==='sendRoom');
   else if(cmd==='ready'&&session){rushRadio.drive();sound.init();session.ready=true;drawLobby(session);schedule(session,0)}
   else if(g?.multi&&cmd==='driveMode')message('Auto · fixed for this race','bonus',.9);
   else return false;
   return true
 }
 window.addEventListener('pagehide',()=>{if(session&&!session.done){if(g?.multi)quit();else{leave();dismiss()}}});
 return {create,action,boot,bind,delay,step,hud,finish,leave}
})();
