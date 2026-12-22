'use strict';
// One fixed grid per Bengaluru calendar day. Old links keep the original grid.
// The ghost is a position trace in the fragment, so no replay server is needed.
const commute=(()=>{
 // A controller ran the public car through both junctions without a penalty.
 const paceCar='G1AOPkAAAAACkAAykHCKwODjIUFD0bGckiIU4vLU89OM5LQ85XTU5gTs9dS9BbTFFcT1NhUtRkVFVlVNVmVVRlU9NkUdNhUFJfTFJTPc9CNcVANzdEPbJQRzFZRjBPOq8-M649Mi48MS47Mq49My4-NC4_NK9ANjRCOD5FOslIPk5OPk9KPtFJOtFCNVE7NNFCO09NQs5QQU9NQNBOQUxOQUBPQ7NUTDBhVjBtX7B4ZjF8aLJ-aTJ_aTp-Zsh3YM5xWs9qVU9jT09bSdBURNFRQ1JRRNNVSFVYTFZbS1RaS0paS7pcTbNbSbFWRrBTRq9WSC5YSy1cTiteTytfT6xeSqxXRS1OPyxHOSxDNS0-NqxENas6LCwuIS0jF60WDS0JBC0FAy0FA60EAy0EAy0EAy0DAy0DCC0RFK0fH60tLC07N61KQy1WRi5RQbpNQMlQRE9USFJbUNRlWNRvYNN4ZdN8aNN-adJ_aVJ_ZlBmVUZlU7tjUrRlWTFwYbF4ZjF8aLF-abB-aLF7YzxzXctsV09kUc9fS89XRc5QQU5MPk5JPk5LPsxNQr5TR7JYRq9TQS9MPi9MQ7FUQzFNNbFNJu0M';
 const week=[
  ['hosur',7,10,0,4,10,0,61],['airport',9,14,7,6,6,0,67],
  ['double',0,3,1,2,18,1,60],['satellite',3,6,9,7,15,0,66],
  ['cooke',0,3,6,0,20,0,55],['east',3,9,8,5,17,1,61],['fly',3,6,2,3,23,0,64]
 ];
 let briefing=null,active=null,original=null,result=null;
 const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 const calendar=key=>{
   if(!/^20\d\d-\d\d-\d\d$/.test(key)||!Number.isFinite(Date.parse(key))||new Date(key).toISOString().slice(0,10)!==key)key=today();
   const n=Math.round((Date.parse(key)-Date.UTC(2026,11,15))/86400000);
   const [id,from,to,car,map,hour,rain,goal]=week[(n%7+7)%7];
   const i=routes.findIndex(r=>r.id===id);
   const section={route:i,from,to},route=runRoute(i,false,section);
   return {key,i,section,route,car,map,hour,rain,goal}
 };
 const title=d=>d.route.stops[0]+' → '+d.route.stops.at(-1);
 const bestKey=d=>'daily-'+d.key;
 const time=t=>raceTime(Math.round(t*100)/100+.00001);
 const previous=d=>storage.get(bestKey(d),null);
 const score=t=>Math.round(t*100)/100;
 function open(key,code='',fallback=0,link=false,pace=false){
   if(mode!=='home')return;
   const d=calendar(key||today()),saved=previous(d),friend=ghostTape.decode(code,d.route.length);
   const self=!link&&saved&&ghostTape.decode(saved.code,d.route.length);
   const validTime=Number.isFinite(fallback)&&fallback>=d.route.length/106&&fallback<=2400;
   d.tape=friend||self||null;
   const demo=friend&&pace;d.demo=!!demo;
   d.friend=!!friend&&!demo;d.sharedCode=friend?code:self?saved.code:'';
   d.target=score(d.tape?.total||(validTime?fallback:d.goal));
   d.label=demo?'Pace car':friend?'Friend’s ghost':self?'Personal best':validTime?'Friend’s time':'Daily target';
   briefing=d;panel='daily';
   const car=cars[d.car],build=car.builds[d.map],tuned=build.stage?'Stage '+build.stage+' · '+build.brand+(['code6','wolf'].includes(build.kind)?' sim':''):'Stock';
   const heading=demo?'Silk Board challenge':friend?'A friend challenged you':self?'Race your best run':validTime?'Beat your friend’s time':'Daily challenge';
   const context=demo?'Beat the ghost car to Silk Board. You can drive through the ghost.':friend?'Beat your friend’s time. Their ghost car can’t hit you.':self?'Race the ghost of your best run. Can you shave off a second?':link&&(code||validTime)?'The replay is missing. You can still race the clock.':'Set a time, then send your run to a friend to race.';
   const controls=typeof matchMedia!=='undefined'&&(matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:600px)').matches)?
     'Hold Accelerator. Drag the joystick to steer and brake before turns. Tap Speed Mode to boost.':'Hold ↑ or W to accelerate. Steer with ← →, brake with ↓ and boost with Space.';
   const hasBoard=typeof dailyBoard!=='undefined'&&dailyBoard.enabled&&d.key===today();
   const stamp=demo?'Ghost race':d.key===today()?'Today':d.key;
   sheet('Beat '+time(d.target),
     (typeof cityPassport!=='undefined'?cityPassport.summary():'')+'<div class="dailyMeta"><span>'+heading+'</span>'+(hasBoard?'<button data-cmd="leaderboard">'+icon('trophy')+' Leaderboard</button>':'<b>'+stamp+'</b>')+'</div>'+
     '<div class="dailyPhoto" style="background-image:linear-gradient(90deg,#06101bad,#06101b25),url(art/'+(d.hour>=19?'night':'sky0')+'.webp)"><img src="art/'+(car.sprite||car.id)+'.webp" alt="'+car.name+'"></div>'+
     '<div class="commuteRoute">'+title(d)+'</div>'+
     '<div class="dailySub">'+kmLabel(d.route.length/1000)+' · '+fmt(d.hour)+':00 · '+(d.rain?'Monsoon':'Dry')+' · '+car.year+' '+car.name+' · '+tuned+'</div>'+
     '<p class="intro">'+context+' <b>Each hit adds 3s. Running a red adds 5s.</b> Dodge potholes for 25 bonus points.</p>'+
     '<p class="howDaily">'+controls+'</p>'+
     btn('goDaily',icon('flag')+(demo?'Race the ghost':friend?'Race your friend':self?'Race your ghost':'Race now'),true)+
     '<div class="dailyExtras">'+btn('dailyCopy','Copy challenge link')+btn('freeCar','Change car · Free drive')+'</div>'+btn('online','Multiplayer · 1 vs 1 or 2 vs 2'))
 }
 function leaderboard(){
   if(mode!=='home'||typeof dailyBoard==='undefined')return;
   const d=calendar(today()),saved=previous(d);
   const time=saved&&Number.isFinite(saved.total)?Math.round(saved.total*100):0;
   const same=panel==='daily'&&briefing?.key===d.key;
   panel='leaderboard';
   sheet('Daily leaderboard','<div class="commuteRoute">'+title(d)+'</div>'+
    '<div class="dailySub">'+cars[d.car].name+' · '+kmLabel(d.route.length/1000)+' · '+(d.rain?'Monsoon':'Dry')+'</div>'+
    btn(same?'goDaily':'daily',icon('flag')+(same?'Race now':'Play today’s challenge'),true)+
    dailyBoard.markup(time,true));
   dailyBoard.mount(d.key,time,true)
 }
 function boot(fromSetup){
   if(!window.location?.href)return;
   const u=new URL(window.location.href),params=u.searchParams,hash=new URLSearchParams(u.hash.slice(1));
   if(params.get('play')==='leaderboard'){leaderboard();return}
   if(params.get('race')==='silk-board'){open('2026-12-15',paceCar,58.34,true,true);return}
   if(params.has('daily')||hash.has('daily')||hash.has('ghost')){
     const code=hash.get('ghost')||'',key=params.get('daily')||hash.get('daily');
     open(key,code,Number(params.get('beat'))/100,!!(code||params.has('beat')));
     return
   }
   if(!fromSetup&&!storage.get('welcomed',false)){
     storage.set('welcomed',true);open()
   }
 }
 function go(){
   if(!briefing||mode!=='home')return;
   original={ci,ri,tune,prefs:{...prefs},dealerPref};active=briefing;
   const d=active;
   ci=d.car;ri=d.i;tune=cars[ci].builds[d.map].stage;
   Object.assign(prefs,{hour:d.hour,density:'normal',light:'clock',section:d.section,rain:d.rain,
     longDrive:false,reverse:d.crew?d.reverse:false,opponent:'solo',drive:1,autoGas:0,tuner:cars[ci].builds[d.map].kind,job:null,view:'chase'});
   if(d.monsoon)Object.assign(prefs,{longDrive:d.longDrive,reverse:d.reverse});
   if(d.event)prefs.density=d.density||'normal';
   if(d.monsoon||d.quick||d.cup||d.event||d.arcade||d.crew)Object.assign(prefs,{weatherCycle:'off',weatherMode:'manual',clockZone:'IST',gearbox:'auto'});
   start()
 }
 function bind(g){
   $('#driveMode').hidden=!!active;
   if(!active)return;
   g.daily=active;
   if(active.quick||active.monsoon){g.quickStart=true;g.wait=.72}
   if(active.monsoon){
     g.wait=.86;g.v=64;g.peak=64;g.awaitThrottle=false;
     g.rainCruise=true
   }
   if(active.event&&active.fog){g.wetness=0;g.liveWeather=true;g.cityWeather={code:45,cloud:95,rain:0}}
   g.tape=active.tape;ghostTape.record(g)
 }
 function restore(){
   if(!original)return;
   ci=original.ci;ri=original.ri;tune=original.tune;dealerPref=original.dealerPref;
   if(active?.quick||active?.monsoon)for(const key of Object.keys(prefs))if(!(key in original.prefs))delete prefs[key];
   if(active?.cup||active?.event||active?.arcade||active?.crew)for(const key of ['weatherCycle','gearbox'])if(!(key in original.prefs))delete prefs[key];
   delete prefs.reverse;delete prefs.section;Object.assign(prefs,original.prefs);
   original=active=result=null;$('#driveMode').hidden=false;
   storage.set('welcomed',true);
   try{history.replaceState(null,'',window.location.pathname)}catch{}
 }
 function hud(g){
   const d=g.daily,tag=$('#position'),marker=$('#rivalMark'),delta=d.target-jobClock();
   if(d.monsoon){
     marker.hidden=true;tag.hidden=!g.rainCruise;tag.classList.remove('leading');
     $('#trackName').textContent='Monsoon · '+g.route.city;
     if(g.rainCruise){
       $('#position strong').textContent='Cruise';
       $('#position span').textContent='Auto throttle';
       $('#position b').textContent=window.matchMedia?.('(pointer:coarse)').matches?'Tap pedal to drive':'W to take over'
     }
     return
   }
   tag.hidden=false;marker.hidden=!g.rival;
   tag.classList.toggle('leading',delta>0);
   $('#position strong').textContent=time(d.target);
   $('#position span').textContent=d.quick||d.cup||g.rival?d.label:'Daily';
   const gap=g.rival?g.dist-g.rival.z:0;
   $('#position b').textContent=g.rival&&!g.awaitThrottle?(g.rival.finishTime?'Ghost finished':Math.abs(gap)<1?'Level':formatDistance(Math.abs(gap))+(gap>0?' ahead':' behind')):'Time to beat';
   if(g.rival)marker.style.left=g.rival.z/g.route.length*100+'%';
   $('#trackName').textContent=d.quick?'Sprint '+(d.slot+1)+'/3 · '+d.route.city:d.crew?'Ghost · '+d.route.name:d.cup?'City Cup · '+d.route.city:'Daily challenge'
 }
 function finish(g){
   if(g.daily?.monsoon)return quick1000.wetFinish(g);
   if(g.daily?.quick)return quick1000.finish(g);
   if(g.daily?.crew)return crew59.finish(g);
   if(g.daily?.arcade)return gateRush.finish(g);
   if(g.daily?.event)return festival.finish(g);
   if(g.daily?.cup)return cityCup.finish(g);
   const d=g.daily,code=ghostTape.encode(g),record=ghostTape.decode(code,g.route.length);
   const total=score(record?.total??jobClock()),diff=score(total-d.target);
   const saved=previous(d),best=!saved||total<saved.total;
   result={code:record?code:'',total};
   if(best)storage.set(bestKey(d),result);
   const showBoard=typeof dailyBoard!=='undefined'&&dailyBoard.enabled&&d.key===today();
   const centis=Math.round(total*100);
   const canRaceBest=best?!!record:!!ghostTape.decode(saved?.code,g.route.length);
   const verdict=diff===0?'Dead heat':diff<0?'You beat '+(d.demo?'the ghost':d.friend?'your friend':d.tape?'your ghost':'the target')+' by '+Math.abs(diff).toFixed(2)+'s':'Missed by '+diff.toFixed(2)+'s';
   sheet(diff<0?'You did it!':diff===0?'Photo finish':'Go again?',
     '<div class="region">'+title(d)+'</div><div class="bigtime">'+time(total)+'</div>'+
     '<p class="outcome">'+verdict+'</p>'+
     (typeof timeLog==='undefined'?'':timeLog.result(g,total,true,best))+
     (canRaceBest?btn('raceBest',icon('timer')+'Race my best ghost',true):'')+
     '<div class="resultRow"><span>Drive<strong>'+time(g.time)+'</strong></span><span>'+g.hits+' hit'+(g.hits===1?'':'s')+'<strong>+'+3*g.hits+'s</strong></span><span>'+g.reds+' red light'+(g.reds===1?'':'s')+'<strong>+'+5*g.reds+'s</strong></span></div>'+
     surfaceResult()+'<p class="note">'+(best?'New personal best':'Best '+time(saved.total))+' · '+d.label+' '+time(d.target)+'<br>'+(record?'Share your ghost. Friends get your car, route, traffic and weather.':'Share your time. This run has no replay.')+'</p>'+
     (showBoard?dailyBoard.markup(centis,false):'')+
     btn('dailySend',icon('linkIcon')+'Challenge a friend',!canRaceBest)+
     '<div class="dailyExtras">'+btn('start','Retry')+btn('dailyCopy','Copy link')+'</div>'+(typeof pitStop==='undefined'?'':btn('darshini','Darshini · Coffee & times'))+btn('quit','Back to garage'),false);
   if(showBoard)dailyBoard.mount(d.key,centis)
 }
 function invite(){
   const d=active||briefing,u=new URL(window.location.href);
   u.search='';u.hash='';u.searchParams.set('daily',d.key);
   const sent=active?result:null;
   if(!sent&&d.demo){u.search='?race=silk-board';return u.href}
   if(sent||d.tape||d.label==='Friend’s time'){
     u.searchParams.set('beat',Math.round((sent?sent.total:d.target)*100));
     const code=sent?sent.code:d.sharedCode;
     if(code)u.hash='ghost='+code
   }
   return u.href
 }
 async function share(native){
   const d=active||briefing,url=invite(),b=$('[data-cmd='+(native?'dailySend':'dailyCopy')+']');
   if(native&&typeof navigator.share==='function'){
    try{await navigator.share({title:'BLR Highway Rush',text:'Can you beat my '+time(result.total)+' from '+title(d)+'? Race my run in your browser.',url});return}
    catch(e){if(e.name==='AbortError')return}
   }
   try{await navigator.clipboard.writeText(url);b.textContent=native?'Link copied · send it to a friend':'Link copied!'}
   catch{
     let field=$('#manualCopy');
     if(!field){field=document.createElement('input');field.id='manualCopy';field.readOnly=true;field.setAttribute('aria-label','Copy challenge link');b.parentNode.after(field)}
     field.value=url;field.focus();field.select();b.textContent='Copy the selected link'
   }
 }
 function action(cmd){
   if(typeof quick1000!=='undefined'&&quick1000.action(cmd))return true;
   if(cmd==='leaderboard')leaderboard();
   else if(cmd==='daily')open();
   else if(cmd==='close'&&panel==='daily'){
     try{history.replaceState(null,'',window.location.pathname)}catch{}
     storage.set('welcomed',true);dismiss()
   }
   else if(cmd==='freeCar'&&panel==='daily'){
     action('close');
     Object.assign(prefs,{section:briefing.section,reverse:false,job:null,longDrive:false,density:'live'});
     showRoute(briefing.i);grid.pick()
   }
   else if(cmd==='goDaily')go();
   else if(cmd==='raceBest'&&active&&mode==='done'){
     const saved=previous(active),candidate=saved&&saved.total<=result.total?saved:result;
     const tape=ghostTape.decode(candidate?.code,active.route.length);
     // Keep the fixed daily grid and the player's pre-challenge garage intact.
     if(tape)active={...active,tape,sharedCode:candidate.code,target:score(tape.total),demo:false,friend:false,label:'Personal best'};
     start()
   }
   else if(cmd==='dailyCopy'||cmd==='dailySend')share(cmd==='dailySend');
   else if(cmd==='driveMode'&&g?.daily)message('Auto · fixed for this race','bonus',.9);
   else return false;
   return true
 }
 return {open,boot,action,bind,hud,finish,restore,calendar,invite,arcade:()=>!!active?.arcade,eventRoute:()=>active?.event?active.route:null,goCup:d=>{briefing=d;go()},loaner:()=>!!active}
})();
