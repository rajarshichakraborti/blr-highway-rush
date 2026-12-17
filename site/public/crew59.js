'use strict';
// Ghost links contain the driving line only. Live room credentials and player
// names never enter a ghost or the synced personal racing record.
const crew59=(()=>{
 const key='crew59v1',local='crew59Tapes',week=()=>Math.floor((Date.now()-Date.UTC(2026,11,13,18,30))/604800000);
 let selected='',latest='',shelf=[];
 const records=()=>{
   const list=storage.get(key,{})?.records;
   return Array.isArray(list)?list.filter(r=>r&&Number.isInteger(r.i)&&routes[r.i]&&Number.isInteger(r.car)&&cars[r.car]&&
     Number.isInteger(r.w)&&Number.isInteger(r.rank)&&r.rank>0&&r.rank<=12&&Number.isFinite(r.time)&&r.time>0).slice(0,64):[]
 };
 function library(){
   const entries=storage.get(local,[]);
   return Array.isArray(entries)?entries.slice(0,8).map(code=>({code,run:ghostTape.decodeCrew(code)})).filter(r=>r.run):[]
 }
 function keep(code){
   const lap=ghostTape.decodeCrew(code);if(!lap)return;
   const other=library(),same=a=>['track','car','hour','rain','reverse'].every(k=>a.run[k]===lap[k]);
   const best=other.find(same);
   if(best&&best.run.tape.total<=lap.tape.total)return;
   storage.set(local,[code,...other.filter(a=>!same(a)).map(a=>a.code)].slice(0,8))
 }
 function capture(state,d){
   ghostTape.record(state);
   const code=ghostTape.encodeCrew(state,{track:d.track,car:d.self.car??d.car,hour:d.hour,rain:d.rain,reverse:d.reverse});
   return ghostTape.decodeCrew(code)?code:''
 }
 function save(board,code){
   const rank=board.results.findIndex(p=>p.me)+1,me=board.results[rank-1];
   if(!me||!Number.isFinite(me.seconds))return;
   const entry={w:week(),i:board.setup.track,car:board.setup.car,rank,time:Math.round(me.seconds*100)/100};
   storage.set(key,{records:[entry,...records()].slice(0,64)});if(code)keep(code)
 }
 function open(road){
   if(mode!=='home')return;
   if(road){
     if(typeof guest63!=='undefined'&&guest63.prompt('online'))return;
     const idx=routes.findIndex(r=>r.id===road);
     if(idx!==-1){if(prefs.job)clearJob();showRoute(idx)}
     grid.show(true);return
   }
   panel='crew59';shelf=library();
   const all=records(),current=all.filter(r=>r.w===week()),cities=new Set(current.map(r=>routes[r.i].city));
   const leads=new Map();
   for(const r of all)if(!leads.has(r.i)||leads.get(r.i).time>r.time)leads.set(r.i,r);
   const laps=shelf.map(({run},j)=>'<button data-cmd="crewLap'+j+'" class="crewLap"><span>'+run.route.name+'<small>'+cars[run.car].name+' · '+(run.reverse?'Reverse':'Forward')+' · '+(run.rain?'Rain':'Dry')+'</small></span><b>'+raceTime(run.tape.total)+'</b>'+icon('next')+'</button>').join('');
   sheet('Racing crew',
     '<div class="crew59hero"><small>WEEKLY CHALLENGE · MONDAY RESET</small><b>'+(cities.size===3?'Three cities complete':cities.size+' / 3 cities')+'</b><p>Finish a live race in Bengaluru, Kolkata and Delhi. Pick a city below to host.</p><div class="crewCities">'+
     ['Bengaluru','Kolkata','Delhi'].map((city,j)=>btn('crewCity'+j,(cities.has(city)?'✓ ':'')+city)).join('')+'</div></div>'+
     '<div class="crewStats"><span><b>'+current.length+'</b>Finishes</span><span><b>'+current.filter(r=>r.rank===1).length+'</b>First places</span><span><b>'+current.filter(r=>r.rank<=3).length+'</b>Top three</span></div>'+
     btn('league','Office league · Crew season',true)+btn('lgWars','City Wars · Pick a team')+
     '<div class="region">Your best ghosts</div>'+(laps||'<p>Finish a multiplayer race to record your first ghost. Send it to a friend or race it here.</p>')+
     '<p class="note">Up to eight recent setups on this device. Ghost times use driving time plus penalties. Live standings use the server clock.</p>'+
     '<label class="roomCarSelect">Race a friend’s ghost<input type="text" id="crewPaste" autocomplete="off" maxlength="1800" placeholder="Paste a shared ghost link"></label>'+
     '<p id="crewError" class="note" role="alert"></p>'+btn('crewLoad','Preview ghost')+
     (leads.size?'<details class="raceMoments"><summary>Personal route records · Last 64 finishes</summary>'+Array.from(leads.values(),r=>'<div class="lineItem"><span>'+routes[r.i].name+'<small>'+cars[r.car].name+'</small></span><b>'+raceTime(r.time)+'</b></div>').join('')+'</details>':'')+
     btn('multiHistory','Race results and rivalries')+btn('online','Back to multiplayer'))
 }
 function unpack(input){
   try{return new URLSearchParams(new URL(input).hash.slice(1)).get('lap')||''}catch{return ''}
 }
 function boot(){
   const code=unpack(location.href);
   if(!code)open();else preview(code)
 }
 function preview(code){
   const r=ghostTape.decodeCrew(code);
   if(!r){
     if(!$('#crewError'))open();
     $('#crewError').textContent='This replay is incomplete. Copy the full link and try again.';return
   }
   panel='crewGhost';selected=code;
   const route=r.route,tape=r.tape,peak=tape.frames.reduce((a,f)=>Math.max(a,f.v),0);
   sheet('Ghost challenge',
     '<div class="region">'+route.city+' · '+route.name+'</div><div class="bigtime">'+raceTime(tape.total)+'</div>'+
     '<div class="routeDiagram"><canvas data-live="true" id="crewMap" aria-label="Drive replay"></canvas></div>'+
     '<div class="crewProgress"><strong id="crewClock"></strong><span id="crewSpeed"></span></div>'+
     '<input id="crewSeek" type="range" aria-label="Replay position" min="0" max="1000" value="0">'+
     '<div class="crewStats"><span><b>'+peak+'</b>Peak km/h</span><span><b>'+tape.hits+'</b>Hits</span><span><b>'+tape.reds+'</b>Red lights</span></div>'+
     '<p>'+route.stops[0]+' → '+route.stops.at(-1)+'<br>'+cars[r.car].name+' · '+fmt(r.hour)+':00 · '+(r.rain?'Monsoon':'Dry')+'</p>'+
     '<p class="note">Unranked replay. Same car, route and weather. Contact with the ghost is off. Hits add 3s and red lights add 5s.</p>'+
     btn('crewGo','Race this ghost',true)+btn('crewRelay','Share this replay')+btn('crew59','Back to racing crew'));
   const map=$('#crewMap'),seek=$('#crewSeek'),start=performance.now();
   let scrub=false;
   const paint=f=>{
     const seconds=f*tape.time,p=ghostTape.pose(tape,seconds);
     $('#crewClock').textContent=raceTime(seconds)+' / '+raceTime(tape.time);
     $('#crewSpeed').textContent=Math.round(p.v)+' km/h';
     drawRouteMap(map,route,p.z/route.length,false,-1)
   };
   seek.oninput=()=>{scrub=true;paint(+seek.value/1000)};
   const tick=()=>{
     if(scrub||panel!=='crewGhost'||map!==$('#crewMap'))return;
     const f=Math.min(1,(performance.now()-start)/10000);
     seek.value=String(Math.round(1000*f));paint(f);
     if(f<1&&!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches)setTimeout(tick,75)
   };
   tick()
 }
 function race(){
   const d=ghostTape.decodeCrew(selected);if(!d||mode!=='home')return;
   $('#welcome').hidden=true;sound.init();
   commute.goCup({...d,crew:true,i:d.track,map:0,section:null,label:'Ghost',key:'crew59',target:d.tape.total})
 }
 function finish(state){
   latest=capture(state,{track:state.daily.i,self:{car:state.daily.car},...state.daily});
   if(latest)keep(latest);
   const total=jobClock(),delta=total-state.daily.target;
   sheet(Math.abs(delta)<.005?'Dead heat':delta<0?'Ghost beaten':'Try again',
     '<div class="region">'+state.route.name+'</div><div class="bigtime">'+raceTime(total)+'</div><p>'+Math.abs(delta).toFixed(2)+'s '+(delta>0?'behind':'ahead')+' · '+state.hits+' hits · '+state.reds+' red lights</p>'+
     btn('start','Race again',true)+(latest?btn('crewSend','Share my ghost'):'')+btn('quit','Back to garage'),false)
 }
 async function share(code){
   const d=ghostTape.decodeCrew(code);if(!d)return;
   const url=new URL(location.href);url.search='?play=crew';url.hash='lap='+code;
   const text='Highway Rush · '+d.route.name+' · Beat my '+raceTime(d.tape.total)+' in the '+cars[d.car].name+'.';
   if(navigator.share)try{await navigator.share({title:'Highway Rush',text,url:url.href});return}catch(e){if(e.name==='AbortError')return}
   const b=$('[data-cmd="crewRelay"],[data-cmd="crewSend"],[data-cmd="crewShare"]');
   try{await navigator.clipboard.writeText(url.href);if(b)b.textContent='Ghost link copied ✓'}
   catch{if(!b)return;let el=$('#crewCopy');if(!el){el=document.createElement('textarea');el.id='crewCopy';el.className='roomLink';el.readOnly=true;b.after(el)}el.value=url.href;el.focus();el.select()}
 }
 function action(cmd){
   if(cmd==='crew59')open();
   else if(cmd==='crewSend'&&mode==='done'&&g?.daily?.crew)void share(latest);
   else if(cmd==='crewRelay'&&panel==='crewGhost')void share(selected);
   else if(cmd==='crewGo'&&panel==='crewGhost')race();
   else if(cmd==='crewLoad'&&panel==='crew59')preview(unpack($('#crewPaste').value));
   else if(/^crewLap[0-7]$/.test(cmd)&&panel==='crew59')preview(shelf[+cmd.at(-1)]?.code);
   else if(/^crewCity[0-2]$/.test(cmd)&&panel==='crew59')open(['east','kol-saltlake','outer-del'][+cmd.at(-1)]);
   else return false;
   return true
 }
 return {action,open,boot,save,share,capture,finish}
})();
