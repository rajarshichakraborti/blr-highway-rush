/* welcome.js */
'use strict';

// Handling is a personal control. Shared races and ranked runs decide
// separately whether the assist applies.
function selectedAssist(){return welcome.assisted()}
function setAssist(value){welcome.setAssisted(value)}

const welcome=(()=>{
 let screen,backButton,assist,quickPending=false;
 const cityStart={Bengaluru:'east',Delhi:'ring-del',Kolkata:'kol-howrah'};
 const quickRoad=city=>routes.find(r=>r.id===cityStart[city])||routes.find(r=>r.city===city)||routes[0];
 function paintCity(){if(!screen)return;const city=routes[ri]?.city||'Bengaluru',r=quickRoad(city);screen.dataset.city=city;screen.querySelector('#rushCity').value=city;screen.querySelector('#quickRoute').textContent=r.stops[0]+' → '+r.stops.at(-1)+' · '+kmLabel(r.km).replace(/ /g,' ');}
 const preferences={
  handling:[['easy','Easy'],['standard','Standard']],
  traffic:[['empty','Clear'],['light','Light'],['normal','Regular'],['live','Adaptive'],['jam','Jam']],
  weather:[['live','Live city'],['clock','By time'],['route','Route'],['dusk','Sunset'],['day','Day'],['night','Night'],['rain','Monsoon']]
 };
 const assisted=()=>assist??=storage.get('assist',true)!==false;
 function setAssisted(value){
  assist=!!value;
  storage.set('assist',assist);
  if(screen)screen.querySelector('#quickHandling').value=assist?'easy':'standard'
 }
 function choice(name,label){
  return '<label>'+(name==='weather'?'<span id="dayLabel">Lighting</span>':label)+'<select id="quick'+label+'" name="'+name+'" aria-label="'+label+'">'+
    preferences[name].map(([id,text])=>'<option value="'+id+'">'+text+'</option>').join('')+
    '</select>'+icon('down')+'</label>'
 }
 function tile(action,symbol,label,caption){
  return '<button type="button" data-launch="'+action+'" aria-label="'+label+'" aria-describedby="start-'+action+'">'+
   symbol+'<span><strong>'+label+'</strong><small id="start-'+action+'">'+caption+'</small></span></button>'
 }
 function draw(){
  const garageIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20V8l10-5 10 5v12M6 19v-4l1.6-4.2h8.8L18 15v4H6zm0-4h12M7 20v1m10-1v1"/></svg>';
  const friends='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2M16 4a4 4 0 0 1 0 8m2 3q4 1 4 5"/></svg>';
  return '<div class="startStage">'+
   '<div class="startTools" role="banner">'+
     '<div class="cityStrip"><label class="startMark">'+icon('pin')+'<select id="rushCity" name="city" aria-label="Select city"><option>Bengaluru</option><option>Kolkata</option><option>Delhi</option></select>'+icon('down')+'</label>'+
     '<div class="heroWeather"><b id="heroClock"></b><span id="cityWeatherStatus" aria-live="polite"></span></div></div>'+
     '<nav aria-label="Game options">'+
       '<button class="driverEntry" data-cmd="driver" aria-label="Driver profile" title="Driver profile and rewards">'+icon('driverIcon')+'<span data-driver-level>Lv 1</span></button>'+
       '<button data-launch="daily" aria-label="Daily challenge" title="Daily challenge">'+icon('timer')+'<span>Daily challenge</span></button>'+
       '<button data-cmd="help" aria-label="How to play" title="How to play">'+icon('gamepad')+'<span>Controls</span></button>'+
       '<button data-cmd="audio" aria-label="Sound"></button>'+
       '<button type="button" id="startSettings" data-cmd="settings" aria-label="Drive settings" title="Drive settings">'+icon('tuneIcon')+'<span>Drive settings</span></button>'+
     '</nav>'+
   '</div>'+
   '<div class="launchGrid">'+
     '<h1 class="startBrand" id="startTitle"><span>Highway</span><em>Rush<i aria-hidden="true"></i></em></h1>'+
     '<div class="startMotor"><div><img alt="" draggable="false" fetchpriority="high"></div></div>'+
     '<div class="heroCarInfo">'+
       '<button data-launch="prevCar" aria-label="Previous car">'+icon('prev')+'</button>'+
       '<button class="openGarage" data-launch="garage" aria-label="Garage · Change car" title="Change car and route">'+garageIcon+'<span><strong id="heroCarName"></strong><small id="heroCarVariant"></small></span><b>Garage</b></button>'+
       '<button data-launch="nextCar" aria-label="Next car">'+icon('next')+'</button></div>'+
     '<section class="startRun" aria-label="Start a drive">'+
       '<p id="welcomeTip"></p>'+
       '<div class="driveNow"><button id="quickDrive" data-launch="quick" aria-label="Quick drive" aria-describedby="quickRoute" aria-keyshortcuts="Enter">'+icon('flag')+'<span><strong>Quick drive</strong><small id="quickRoute"></small></span></button>'+
       tile('online',friends,'Multiplayer','2–4 players')+'</div>'+
     '</section>'+
   '</div>'+
   '<section class="driveBar" aria-label="Drive setup">'+
      '<button data-cmd="settings" class="driveSetup45" title="All driving preferences">'+icon('dial')+'<span id="startSettingsSummary"></span></button>'+
      '<div class="startOptions">'+choice('handling','Handling')+choice('traffic','Traffic')+choice('weather','Weather')+'</div>'+
      '<button type="button" class="quickGyro" id="quickGyro" data-cmd="gyroToggle" aria-pressed="false">'+icon('gamepad')+'Tilt steering</button>'+
      '<span class="quickGyroInfo" id="quickGyroInfo" role="status"></span>'+
   '</section>'+
   '<section class="startModes" aria-label="Game modes">'+
      tile('arcade',icon('bolt'),'Gate Rush','12 gates · timed boost')+
      tile('raceMode',icon('flag'),'Race Mode','Solo or AI rivals')+
      tile('jobs',icon('pin'),'Story Mode','City stories & garage')+
      tile('cup',icon('trophy'),'City Cup','3 weekly sprints')+
      tile('league',icon('leagueIcon'),'Office League','Weekly standings')+
      tile('events',icon('eventIcon'),'Events','Seasonal challenges')+
   '</section>'+
   '<footer class="startBottom"><div id="startRadio" class="startRadio"><button data-cmd="radio" aria-label="Open radio">'+icon('radioIcon')+'<span><small>Highway FM</small><b id="startRadioTrack">Choose a station</b></span></button>'+
   '<button data-cmd="radioToggle" id="startRadioPlay" aria-label="Play music">'+icon('pause')+'</button><button data-cmd="radioNext" aria-label="Next music track"><svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M4 5v14l11-7zM17 5h3v14h-3z"/></svg></button></div>'+ (typeof localPicks!=='undefined'?localPicks.banner():'') +'<button data-cmd="multiHistory" class="startLeader" aria-label="Recent multiplayer standings" title="Recent multiplayer standings">'+icon('trophy')+'<span>Race results</span></button></footer>'+
  '</div>'
 }
 function show(focus=false){
  if(mode!=='home'||modal.open)return;
  const tip=screen.querySelector('#welcomeTip');
  const hint=typeof encore!=='undefined'?encore.hint():'';
  tip.textContent=hint||(window.matchMedia?.('(pointer: coarse)').matches?'Hold the pedal to drive. Drag the wheel to steer.':'Hold W to drive. Steer with A and D.');
  const car=cars[ci],hero=screen.querySelector('.startMotor img');
  hero.src='art/'+(car.sprite||car.id)+'.webp';
  hero.alt=car.year+' '+car.name+' '+car.engine;
  screen.querySelector('#heroCarName').textContent=car.name;
  screen.dataset.longName=String(car.name.length>10);
  screen.querySelector('#heroCarVariant').innerHTML=car.year+' · '+car.engine+'<span class="sticker45"> · OLX ₹'+car.price+' L</span>';
  $('#home').hidden=true;
  sound.sync();
  screen.hidden=false;
  if(typeof timeLog!=='undefined')timeLog.welcome(screen);
  if(typeof cityCup!=='undefined')cityCup.sync();
  if(typeof driverProfile!=='undefined')driverProfile.sync();
  if(typeof festival!=='undefined')festival.sync?.();
  paintCity();syncOptions();if(typeof rushRadio!=='undefined')rushRadio.syncWelcome?.();
  screen.scrollTop=0;
  if(focus)screen.querySelector('#quickDrive').focus({preventScroll:true})
 }
 // The welcome controls and the full settings panel share one set of
 // preferences, so opening the garage or a race never resets them.
 function syncOptions(){
  if(!screen||screen.hidden)return;
  $('#quickTraffic').value=preferences.traffic.some(([id])=>id===prefs.density)?prefs.density:'live';
  $('#quickWeather').value=(typeof cityWeather!=='undefined'&&cityWeather.live())?'live':prefs.rain?'rain':preferences.weather.some(([id])=>id===prefs.light)?prefs.light:'clock';
  $('#quickHandling').value=assisted()?'easy':'standard';
  $('#startSettingsSummary').textContent=driveModes[prefs.drive].name+' · '+(prefs.view==='cockpit'?'Cockpit':'Chase');
  if(typeof gyroSteering!=='undefined'){const el=$('#quickGyro'),info=$('#quickGyroInfo');if(el){el.setAttribute('aria-pressed',String(gyroSteering.isEnabled()));el.setAttribute('aria-label','Tilt steering · '+(gyroSteering.isEnabled()?'on':'off'))}if(info)info.textContent=gyroSteering.info()}
  paintTime();
 }
 function paintTime(){
  if(!screen||screen.hidden)return;
  const weather=$('#quickWeather').value,tag=$('#dayLabel');
  if(tag)tag.textContent='Weather';
  const time=$('#heroClock');if(time)time.textContent=localClock()+(typeof indiaClock==='function'&&indiaClock()?' IST':'');
  screen.dataset.sky=prefs.rain?'rain':lighting();
  const status=$('#cityWeatherStatus');
  if(status&&typeof cityWeather!=='undefined')status.textContent=cityWeather.status(cityWeather.cityOf(routes[ri]))

 }
 function applyQuick(name,value){
  if(name==='handling')setAssisted(value==='easy');
  else if(name==='traffic')changePref('density',value);
  else if(name==='weather'){
   // The combined shortcut is intentional; independent lighting, time
   // and rain remain available in Drive settings.
   if(value==='live'&&typeof cityWeather!=='undefined')cityWeather.setMode('live');
   else {prefs.weatherMode='manual';prefs.rain=Number(value==='rain');prefs.light=value==='rain'?'day':value}
   storage.set('prefs',prefs);
   showRoute(ri);
  }
  syncOptions();
 }
 function garage(){
  screen.hidden=true;
  $('#home').hidden=false;
  revealCar();
  backButton.focus({preventScroll:true})
 }
 function launch(action){
  if(mode!=='home'||modal.open||screen.hidden)return;
  if(['cup','events','league','arcade'].includes(action)){command(action);return}
  if(action==='nextCar'||action==='prevCar'){
    showCar(ci+(action==='nextCar'?1:-1));show();return
  }
  garage();
  if(action!=='jobs'&&typeof career!=='undefined'){career.setBrowse(false);if(prefs.job)clearJob();career.refresh()}
  if(action==='quick'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo'});
   storage.set('prefs',prefs);
   showRoute(routes.indexOf(quickRoad($('#rushCity').value)));
   quickPending=true;try{command('start')}finally{quickPending=false}
  }else if(action!=='garage')command(action)
 }
 function keydown(event){
  if(mode!=='home'||modal.open||event.metaKey||event.ctrlKey||event.altKey)return;
  if(screen.hidden){
   if(event.code==='Escape'&&!event.repeat)show(true);
   return
  }
  // Preserve the browser's native keyboard / iOS picker behavior.
  if(event.target?.tagName==='SELECT'){
   event.stopImmediatePropagation();return
  }
  if(event.code==='ArrowLeft'||event.code==='ArrowRight'){
   event.stopImmediatePropagation();event.preventDefault();
   if(!event.repeat)launch(event.code==='ArrowLeft'?'prevCar':'nextCar');return
  }
  if(event.code==='Enter'&&event.target?.tagName!=='BUTTON'){
   event.stopImmediatePropagation();event.preventDefault();
   if(!event.repeat)launch('quick')
  }
 }
 function boot(){
  if(screen)return;
  const brand=$('#home .brand');
  backButton=document.createElement('button');
  backButton.id='mainMenu';
  backButton.innerHTML=icon('prev')+'Main menu';
  backButton.addEventListener('click',event=>{event.stopPropagation();show(true)});
  brand.before(backButton);
  screen=document.createElement('main');
  screen.id='welcome';
  screen.hidden=true;
  screen.setAttribute('aria-labelledby','startTitle');
  screen.innerHTML=draw();
  $('#home').after(screen);
  screen.addEventListener('click',event=>{
   const button=event.target.closest('[data-launch]');
   if(button){event.stopPropagation();launch(button.dataset.launch)}
  });
  screen.addEventListener('change',event=>{
   if(event.target.name==='city'){if(typeof career!=='undefined')career.setBrowse(false);Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false});showRoute(routes.indexOf(quickRoad(event.target.value)));paintCity();syncOptions();return}
   if(preferences[event.target.name])applyQuick(event.target.name,event.target.value)
  });
  window.addEventListener('keydown',keydown,true);
  window.addEventListener('hashchange',()=>{
   if(!screen.hidden&&/ghost=|daily=/.test(window.location.hash))garage()
  });
  const refresh=()=>{if(!document.hidden&&mode==='home'){paintTime();if(typeof cityWeather!=='undefined')cityWeather.syncHome(routes[ri])}};
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  if(typeof window.setInterval==='function')window.setInterval(refresh,10000);
  const url=new URL(window.location.href);
  if(!fromSetup&&!['play','car','fm','sponsor','room','league','daily','race'].some(key=>url.searchParams.has(key))
   &&!/ghost=|daily=|route=/.test(url.hash)){
   // Import the old separate quick-drive choices once for existing users.
   if(!storage.get('unifiedDrivePrefs',false)){
    const quick=storage.get('quickDrive',{});
    if(preferences.traffic.some(([id])=>id===quick.traffic))prefs.density=quick.traffic;
    if(preferences.weather.some(([id])=>id===quick.weather)&&quick.weather!=='clock'&&quick.weather!=='live'){
     prefs.weatherMode='manual';prefs.rain=Number(quick.weather==='rain');prefs.light=quick.weather==='rain'?'day':quick.weather
    }
    storage.set('prefs',prefs);storage.set('unifiedDrivePrefs',true);showRoute(ri)
   }
   show()
  }
 }
 return {boot,garage,assisted,setAssisted,show,syncOptions,consumeQuick(){const value=quickPending;quickPending=false;return value}}
})();

// Keep instructions off the road. Briefly light up the control the driver
// needs next. The first clean 100 m is already tracked by cleanRun.
const firstDrive=(()=>{
 const touch=()=>!!window.matchMedia?.('(pointer: coarse)').matches;
 const prompt=()=>touch()?'Hold Accelerator to start':'Hold W or ↑ to drive';
 let race,learnt,step;
 function start(run){
   race=$('#race');step='';race.dataset.teach='';
   learnt=!run.quickStart||!!storage.get('driven45',false);
 }
 function sync(run){
   if(!race||!run.quickStart||learnt)return;
   let target='';
   if(run.awaitThrottle)target='gas';
   else if(run.time<6&&!run.brake&&run.dist<105&&Math.abs(run.steer)<.05&&!run.foundWheel)target='wheel';
   if(Math.abs(run.steer)>.08)run.foundWheel=true;
   if(run.dist>=100){learnt=true;storage.set('driven45',true)}
   if(step!==target){step=target;race.dataset.teach=step}
 }
 return {start,sync,prompt}
})();

;
/* rewind.js */
'use strict';

// Recent photo poses only. A drive owns its history through a weak key, so
// replacing the live race releases the whole buffer without a teardown hook.
const driveMemory=(()=>{
 const history=new WeakMap(),limit=300,period=.1;
 // Reserve one slot for a sample at the live instant. Scrubbing one step
 // back must always show a strictly earlier moment.
 const capacity=limit+1;

 const damage=d=>d&&({front:d.front,rear:d.rear,left:d.left,right:d.right,total:d.total});
 const turn=m=>m&&({elapsed:m.elapsed,seconds:m.seconds,home:m.home,to:m.to,hold:m.hold});
 function actor(o){
  if(!o)return o;
  return {
   type:o.type,kind:o.kind,w:o.w,x:o.x,z:o.z,prevX:o.prevX,prevZ:o.prevZ,
   v:o.v,vx:o.vx,speed:o.speed,lean:o.lean,yaw:o.yaw,brake:o.brake,
   side:o.side,elapsed:o.elapsed,phase:o.phase,passed:o.passed,hit:o.hit,
   hidden:o.hidden,hornUntil:o.hornUntil,slot:o.slot,q:o.q,
   rival:o.rival,ghost:o.ghost,car:o.car,art:o.art,road:o.road,finishTime:o.finishTime,
   damage:damage(o.damage),merge:turn(o.merge),pullOut:turn(o.pullOut),
   boarding:o.boarding&&{q:o.boarding.q,left:o.boarding.left}
  }
 }
 function traffic(list,dist){
  // Cover the orbit camera behind us and the furthest classic draw ahead.
  // The traffic solver already flattens jam rows into this list.
  const seen=[];
  for(const o of list){
   if(o.z<dist-120||o.z>dist+270)continue;
   seen.push(actor(o));
   if(seen.length===64)break
  }
  return seen
 }
 function pose(g){
  const m=g.motorState,f=g.service;
  return {
   rushRide:g.rushRide?{...g.rushRide}:null,time:g.time,dist:g.dist,charge:g.charge,v:g.v,x:g.x,vx:g.vx,yaw:g.yaw,steer:g.steer,bodyRoll:g.bodyRoll,
   longG:g.longG,drift:g.drift,boost:g.boost,brake:g.brake,assistBraking:g.assistBraking,
   wall:g.wall,rough:g.rough,flash:g.flash,bump:g.bump,surge:g.surge,lensTime:g.time,
   checkpoint:g.checkpoint,hpIndex:g.hpIndex,checkIndex:g.checkIndex,workIndex:g.workIndex,
   feel:g.feel&&{...g.feel},
   hits:g.hits,passes:g.passes,damage:damage(g.damage),wiper:g.wiper,wipeClock:g.wipeClock,indicator:g.indicator,
   motorState:m&&{manual:m.manual,heat:m.heat,gear:m.gear,rpm:m.rpm,rev:m.rev,cvt:m.cvt},
   service:f&&{next:f.next,stations:f.stations},
   trafficFlow:g.trafficFlow&&{time:g.trafficFlow.time},
   traffic:traffic(g.traffic||[],g.dist),streetUsers:g.streetUsers?.map(actor),
   pursuit:actor(g.pursuit),rival:actor(g.rival),extraRivals:g.extraRivals?.map(actor),
   skids:g.skids?.map(p=>({x:p.x,z:p.z,strength:p.strength}))
  }
 }
 function step(g){
  if(!g||g.multi||g.awaitThrottle||!Number.isFinite(g.time))return;
  const now=g.time;
  let h=history.get(g);
  if(!h||now<h.last){
   h={frames:new Array(capacity),head:0,count:0,last:now,due:now};
   history.set(g,h)
  }
  h.last=now;
  if(!(g.v>0)||now+1e-7<h.due)return;
  h.frames[h.head]=pose(g);
  h.head=(h.head+1)%capacity;
  if(h.count<capacity)h.count++;
  // Keep fractional steps on cadence, but don't backfill an idle period.
  h.due=(now-h.due>=period?now:h.due)+period
 }
 function skip(h,g){return h.frames[(h.head+limit)%capacity].time>=g.time?1:0}
 function length(g){
  const h=g&&!g.multi&&history.get(g);
  return h?.count?Math.min(limit,h.count-skip(h,g)):0
 }
 function at(g,k){
  const index=Math.min(Math.trunc(k),length(g));
  if(!(index>0))return g;
  const h=history.get(g);
  const saved=h.frames[(h.head-index-skip(h,g)+capacity)%capacity];
  return view(g,saved)
 }
 // Clip references are immutable snapshots already in the ring. Keep at most
 // 36 of them per saved moment, even after the next 30 s overwrite the ring.
 function clip(g,from,to){
  const h=g&&!g.multi&&history.get(g);
  if(!h?.count)return null;
  const frames=[];
  for(let n=1;n<=h.count&&frames.length<36;n++){
   const f=h.frames[(h.head-n+capacity)%capacity];
   if(f.time<from)break;
   if(f.time<=to)frames.push(f)
  }
  if(frames.length<7)return null;
  frames.reverse();
  return {length:frames.length,at:(run,n)=>view(run,frames[n])}
 }
 function view(g,saved){
  // Give renderers a fresh pose even when revisiting the same frame. Never
  // retain scene data, user input, GPS, network identities or a full game.
  const frame=pose(saved);
  frame.route=g.route;frame.path=g.path;frame.blocks=g.blocks;frame.photo=g.photo;
  frame.car=g.car;frame.stats=g.stats;frame.index=g.index;frame.half=g.half;
  frame.night=g.night;frame.sky=g.sky;frame.sprite=g.sprite;frame.street=g.street;
  frame.views=g.views;frame.districts=g.districts;frame.gates=g.gates;
  frame.lights=g.lights;frame.holes=g.holes;frame.works=g.works;frame.speedChecks=g.speedChecks;
  return frame
 }
 return {step,length,at,clip}
})();

;
/* photo.js */
'use strict';
// Photo mode freezes only a local run. Compositing is synchronous with
// the WebGL draw, so normal driving doesn't need preserveDrawingBuffer.
const drivePhoto=(()=>{
 let sheetNode,gesture,session,redraw=0,playFrame=0;
 function stopReplay(){
   if(playFrame)cancelAnimationFrame(playFrame);
   playFrame=0;
   sheetNode.querySelector('[data-photo=replay]').textContent='Replay'
 }
 function replay(){
   if(playFrame)return stopReplay();
   if(!session?.frames)return;
   if(!session.offset)session.offset=session.frames;
   const button=sheetNode.querySelector('[data-photo=replay]');
   button.textContent='Stop';
   paint();
   let start;
   const next=t=>{
    if(!session)return;
    start??=t;
    if(t-start>=98){
     start=t;session.offset--;paint()
    }
    if(session.offset>0&&!document.hidden)playFrame=requestAnimationFrame(next);
    else stopReplay()
   };
   playFrame=requestAnimationFrame(next)
 }
 function flush(){
   if(!session)return;
   const gl=world.dataset.renderer==='webgl2';
   if(session.gl&&!gl){
     session.gl=false;session.zoom=1;session.cockpit=false;
     sheetNode.querySelector('.orbitOptions').hidden=true;
     sheetNode.querySelector('.classicOptions').hidden=false;
     sheetNode.querySelector('#zoomLens').value='100'
   }
   world.style.transformOrigin=session.cockpit?'50% 50%':'50% 65%';
   world.style.transform=gl?'':'scale('+session.zoom+')';
   sheetNode.querySelector('#scaleText').textContent=session.zoom.toFixed(1)+'×';
   sheetNode.querySelector('.imageStamp').hidden=!session.stamp;
   for(const el of sheetNode.querySelectorAll('[data-angle]'))
     el.setAttribute('aria-pressed',String(Math.abs(session.yaw-Number(el.dataset.angle))<.1));
   for(const el of sheetNode.querySelectorAll('[data-seat]'))
     el.setAttribute('aria-pressed',String(session.cockpit===(el.dataset.seat==='inside')))
 }
 function paint(){
   if(!session||!g)return;
   if(!session.gl)prefs.view=session.cockpit?'cockpit':'chase';
   const pose=session.offset?driveMemory.at(g,session.offset):g;
   session.metres=Math.round(pose.dist);
   session.caption=pose.car.year+' '+pose.car.name+'   /   '+pose.route.name+'   /   '+Math.round(pose.v)+' km/h';
   sheetNode.querySelector('.imageStamp span').textContent=session.caption;
   const stamp=session.offset?'−'+Math.max(.1,g.time-pose.time).toFixed(1)+' s':'Now';
   const slider=sheetNode.querySelector('#reviewLens');
   slider.value=String(session.frames-session.offset);
   slider.setAttribute('aria-valuetext',stamp);
   sheetNode.querySelector('#momentText').textContent=stamp;
   try{drawFrame(pose);flush()}finally{prefs.view=session.oldView}
 }
 function schedule(){
   if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;paint()})
 }
 function close(){
   if(!session)return;
   if(redraw)cancelAnimationFrame(redraw);
   redraw=0;gesture=null;stopReplay();
   sheetNode.close();$('#race').classList.remove('framing');
   prefs.view=session.oldView;
   world.style.transform='';world.style.transformOrigin='';const page=session.returnPage;delete g.photo;session=null;
   drawFrame(g);openPage(page)
 }
 function capture(){
   if(!session)return;
   const notice=sheetNode.querySelector('[role=status]');
   const job=session;
   try{
    stopReplay();paint();
    const filename='BLR-Rush-'+g.route.id+'-'+g.car.id+'-'+job.metres+'m.jpg';
    const photo=makeTile(W,H,c=>{
      if(job.gl){
        c.drawImage($('#horizon3d'),0,0,W,H);c.drawImage($('#track3d'),0,0,W,H)
      }
      const z=job.gl?1:job.zoom;
      c.drawImage(world,(1-z)*W/2,(1-z)*H*(job.cockpit?.5:.65),W*z,H*z);
      if(job.stamp){
       const unit=Math.min(H,W);
       c.fillStyle=ramp(c,0,0,0,unit*.18,['#080e19ad','#080e1900']);c.fillRect(0,0,W,unit*.18);
       c.font='700 '+Math.round(unit*.049)+'px Race, sans-serif';
       c.fillStyle='#c1ff29';c.fillText('BLR HIGHWAY RUSH',unit*.04,unit*.075);
       c.fillStyle='#fff';c.font='700 '+Math.round(unit*.023)+'px Body, sans-serif';
       c.fillText(job.caption,unit*.04,unit*.114,W-unit*.08)
      }
    });
    notice.textContent='Preparing photo…';
    photo.toBlob(blob=>{
      if(session!==job)return;
      if(!blob){notice.textContent='Couldn’t create photo. Try again.';return}
      const a=document.createElement('a'),url=URL.createObjectURL(blob);
      a.href=url;a.download=filename;
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      notice.textContent='Photo ready · Check downloads'
    },'image/jpeg',.965)
   }catch{notice.textContent='Your browser could not export this photo.'}
 }
 function controls(){
   const d=document.createElement('dialog');
   d.id='photoStudio';d.setAttribute('aria-label','Photo mode');
   d.innerHTML='<div class="lensFrame" aria-hidden="true"></div>'+
    '<div class="imageStamp"><b>BLR HIGHWAY RUSH</b><span></span></div>'+
    '<button class="photoBack" data-photo="close">Back to pause</button>'+
    '<div class="memoryBar"><button data-photo="replay">Replay</button>'+
    '<input type="range" id="reviewLens" aria-label="Recent drive" min="0" max="80" step="1" value="80">'+
    '<span id="momentText">Now</span></div>'+
    '<div class="lensTools"><div class="orbitOptions"><small>Drag the scene to orbit</small>'+
    '<div><button data-angle="0">Rear</button><button data-angle="90">Side</button><button data-angle="145">Front</button></div></div>'+
    '<div class="classicOptions"><small>Camera</small><div><button data-seat="outside">Chase</button><button data-seat="inside">Cockpit</button></div></div>'+
    '<label class="zoomLine"><span>Zoom <output id="scaleText"></output></span><input type="range" value="100" min="100" max="180" step="5" id="zoomLens"></label>'+
    '<div class="printOptions"><button data-photo="stamp" aria-pressed="true">Caption</button><button data-photo="save">'+icon('camera')+' Save photo</button></div></div>'+
    '<p role="status"></p>';
   document.body.append(d);
   d.addEventListener('cancel',e=>{e.preventDefault();close()});
   d.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||!session)return;
    const cmd=b.dataset.photo;
    e.stopPropagation();
    if(cmd==='close')return close();
    if(cmd==='replay')return replay();
    if(cmd==='save')return capture();
    if(cmd==='stamp'){session.stamp=!session.stamp;b.setAttribute('aria-pressed',String(session.stamp))}
    if(b.hasAttribute('data-angle')){session.yaw=Number(b.dataset.angle);session.elevation=.18}
    if(b.hasAttribute('data-seat'))session.cockpit=b.dataset.seat==='inside';
    paint()
   });
   d.addEventListener('input',e=>{
     if(!session)return;
     if(e.target.id==='reviewLens'){
      stopReplay();session.offset=clamp(session.frames-Number(e.target.value),0,session.frames)
     }else session.zoom=Number(e.target.value)/100;
     schedule()
   });
   document.addEventListener('visibilitychange',()=>{if(session&&document.hidden)stopReplay()});
   d.addEventListener('pointerdown',e=>{
    if(!session?.gl||!e.target.closest('.lensFrame'))return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:session.yaw,elevation:session.elevation};
    d.setPointerCapture(e.pointerId)
   });
   d.addEventListener('pointermove',e=>{
    if(!session||gesture?.id!==e.pointerId)return;
    session.yaw=(gesture.yaw+(gesture.x-e.clientX)/innerWidth*310+360)%360;
    session.elevation=clamp(gesture.elevation+(e.clientY-gesture.y)/innerHeight*1.22,-.036,.84);
    schedule()
   });
   d.addEventListener('lostpointercapture',()=>{gesture=null});
   d.addEventListener('keydown',e=>{
    if(!session||e.target.tagName==='INPUT'||!session.gl)return;
    if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault();session.yaw=(session.yaw+(e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0)+360)%360;
     session.elevation=clamp(session.elevation+(e.key==='ArrowUp'?.03:e.key==='ArrowDown'?-.03:0),-.036,.84);schedule()
    }
   });
   return d
 }
 function open(){
   if(!['paused','done'].includes(mode)||!g||g.multi||session)return;
   dismiss();panel='photo';
   sheetNode??=controls();
   session=g.photo={returnPage:mode==='done'?'result':'pause',gl:world.dataset.renderer==='webgl2',yaw:325,elevation:.19,zoom:1,
    cockpit:prefs.view==='cockpit',oldView:prefs.view,stamp:true,
    frames:typeof driveMemory!=='undefined'?driveMemory.length(g):0,offset:0};
   sheetNode.querySelector('.memoryBar').hidden=!session.frames;
   sheetNode.querySelector('#reviewLens').max=String(session.frames);
   sheetNode.querySelector('.orbitOptions').hidden=!session.gl;
   sheetNode.querySelector('.classicOptions').hidden=session.gl;
   sheetNode.querySelector('[data-photo=stamp]').setAttribute('aria-pressed','true');
   sheetNode.querySelector('[role=status]').textContent='';
   sheetNode.querySelector('#zoomLens').value='100';
   $('#race').classList.add('framing');
   sheetNode.showModal();paint()
 }
 return {open,close,paint,active:()=>!!session}
})();

;
/* streak.js */
'use strict';

// A personal challenge on solo drives. Observe the game's resolved distance
// and overtake counters without changing a race, a vehicle or its score.
const cleanRun=(()=>{
 const gates=[100,250,500,1000,2000,3500,5000,7500,10000,15000,20000,30000,50000,75000,100000,150000,200000,250000];
 const next=(metres,length)=>Math.min(length,gates.find(m=>m>metres)??length);
 const distance=m=>m>=1000&&m%100===0?m/1000+' km':m+' m';
 const passes=(n,clean=false)=>n+(clean?' clean':'')+' pass'+(n===1?'':'es');
 const eligible=run=>!!run&&!run.daily&&!run.multi&&!run.mission&&!run.tharRun&&!run.rival;
 let visible,widget,caption,passCount,bar;
 const enabled=()=>visible??=storage.get('cleanChallenge',true)!==false;
 function bestAt(key,length){
  const n=storage.get(key,0);
  return Number.isSafeInteger(n)&&n>0&&n<=length?n:0
 }
 function target(metres,remaining){
  // After a late reset make the finish line itself the last attainable goal.
  return next(metres,Math.max(1,Math.floor(remaining)))
 }

 function start(run){
  if(widget)widget.hidden=true;
  if(!eligible(run)||!enabled())return;
  const key='cleanBest-'+recordKey(run.route);
  const end=run.route.length,prior=bestAt(key,end);
  // A resumed drive starts at the saved odometer and overtake count.
  run.streak={
   key,prior,end,saved:prior,origin:run.dist,offset:run.passes,hits:run.hits,reds:run.reds,holes:run.potholes,
   metres:0,passes:0,lastGate:0,longest:0,bestPasses:0,goal:target(0,end-run.dist),
   notice:'',status:'',ttl:0,drawn:-1
  }
 }
 function save(s){
  // Checkpoints, breaks and summaries only. Never write every frame.
  if(s.longest<=s.saved)return;
  const current=bestAt(s.key,s.end);
  if(current<s.longest)storage.set(s.key,s.longest);
  s.saved=Math.max(current,s.longest)
 }
 function flash(s,text,seconds,status=''){
  s.notice=text;s.ttl=seconds;s.status=status;s.drawn=-1
 }
 function step(run,dt){
  const s=run.streak;
  if(!s||run.awaitThrottle||!eligible(run))return;
  if(s.ttl>0&&(s.ttl-=dt)<=0)flash(s,'',0);
  const end=run.route.length,at=Math.min(end,run.dist);
  if(run.wall||run.hits!==s.hits||run.reds!==s.reds||run.potholes!==s.holes){
   if(s.metres||s.passes){
    const reason=run.reds!==s.reds?'Red light':run.potholes!==s.holes?'Pothole':'Contact';
    save(s);flash(s,reason+' · Reset',1,'reset')
   }
   s.origin=at;s.offset=run.passes;s.metres=s.passes=s.lastGate=0;
   s.hits=run.hits;s.reds=run.reds;s.holes=run.potholes;
   s.goal=target(0,end-at);return
  }
  const count=Math.max(0,run.passes-s.offset);
  const advanced=count>s.passes;
  s.metres=Math.max(0,Math.floor(at-s.origin));
  s.passes=count;
  if(s.metres>s.longest||s.metres===s.longest&&count>s.bestPasses){
   s.longest=s.metres;s.bestPasses=count
  }
  if(s.metres>=s.goal&&s.metres>s.lastGate){
   flash(s,distance(s.goal)+' clean ✓',1.25,'level');
   s.lastGate=s.goal;
   s.goal=target(s.metres,end-s.origin);save(s)
  }else if(advanced&&s.status!=='level')flash(s,passes(count,true),.8,'pass')
 }
 function mount(){
  widget=document.createElement('div');
  widget.id='cleanStreak';
  widget.setAttribute('role','group');
  widget.setAttribute('aria-label','Clean driving streak');
  widget.innerHTML='<span id="streakLabel"></span><b id="streakPasses"></b><i id="streakBar" aria-hidden="true"></i>';
  $('#progress').append(widget);
  caption=$('#streakLabel');passCount=$('#streakPasses');bar=$('#streakBar')
 }
 function hud(run){
  const s=run.streak;
  if(!s||!eligible(run)||run.awaitThrottle){
   if(widget&&!widget.hidden)widget.hidden=true;
   return
  }
  if(!widget)mount();
  if(widget.hidden)widget.hidden=false;
  if(s.drawn===s.metres)return;
  s.drawn=s.metres;
  const km=s.goal>=1000&&s.goal%10===0;
  const goal=km?s.goal/1000+' km':s.goal+' m',value=km?Math.floor(s.metres/10)/100:s.metres;
  caption.textContent=s.notice||'Clean '+value+' / '+goal;
  passCount.textContent=s.passes&&!s.notice?passes(s.passes):'';
  widget.dataset.status=s.status;
  bar.style.transform='scaleX('+Math.min(1,s.metres/s.goal)+')'
 }
 function summary(run){
  const s=run.streak;
  if(!s||!eligible(run))return '';
  save(s);
  const end=run.route.length,finished=run.dist>=end;
  const metres=finished?s.longest:s.metres,count=finished?s.bestPasses:s.passes;
  const goal=finished?next(metres,end):s.goal;
  const title=finished?'Longest clean streak':'Clean streak';
  const best=s.longest>s.prior&&s.longest===s.saved?'New best':'Personal best';
  return '<section class="cleanRecap" aria-label="Clean driving challenge">'+
    '<div><strong>'+title+'</strong><b>'+distance(metres)+' · '+passes(count)+'</b></div>'+
    '<div>'+best+' '+(s.saved?distance(s.saved):'—')+'<span>'+(metres>=end?'Repeat ':finished?'Next run · ':'Next goal · ')+distance(goal)+'</span></div>'+
    '</section>'
 }
 function settings(){
  if(g&&!eligible(g))return '';
  const on=enabled();
  return '<div class="region">Clean streak</div><div class="presets" role="group" aria-label="Clean streak">'+
   '<button data-cmd="streakOn" aria-pressed="'+on+'">On</button>'+
   '<button data-cmd="streakOff" aria-pressed="'+!on+'">Off</button></div>'+
   '<p class="note">Drive solo without hitting traffic, barriers or potholes. Stop at red lights. This device saves your best streak for each route and traffic level.</p>'
 }
 function action(cmd){
  if(cmd!=='streakOn'&&cmd!=='streakOff')return false;
  const on=cmd==='streakOn';
  if(panel!=='settings'||g&&!eligible(g)||on===enabled())return true;
  storage.set('cleanChallenge',on);visible=on;
  if(g){
   if(on)start(g);
   else{delete g.streak;if(widget)widget.hidden=true}
  }
  for(const name of ['streakOn','streakOff'])$('[data-cmd='+name+']')?.setAttribute('aria-pressed',String(cmd===name));
  return true
 }
 return {start,step,hud,summary,settings,action}
})();

;
/* weekend.js */
'use strict';

// A charge bonus belongs to solo arcade runs. A daily event, online match
// or passenger job should play identically with or without these assists.
const passChain=(()=>{
 function step(run){
   if(run.multi||run.mission||run.daily||run.tharRun||run.rival)return;
   const p=run.chain??={passes:run.passes,hits:run.hits,reds:run.reds,count:0,rewards:0};
   if(run.hits!==p.hits||run.reds!==p.reds){
     p.count=0;p.hits=run.hits;p.reds=run.reds;p.passes=run.passes;
   }
   if(run.passes<=p.passes)return;
   p.count+=run.passes-p.passes;p.passes=run.passes;
   if(p.count<3)return;
   p.count%=3;p.rewards++;
   const full=run.charge>=.999;
   run.charge=Math.min(1,run.charge+.35);
   // Preserve the button-release requirement and heat lockout on a spent boost.
   if(!run.inv&&run.flash<=0){
     message(full?'3 clean passes · Boost full':'3 clean passes · Boost topped up','bonus',1.15);
     sound.tick(530,.16,'triangle',.15,840)
   }
 }
 return {step}
})();

const pitStop=(()=>{
 function boot(){
   const garage=document.querySelector('#home header [data-cmd=darshini]');
   if(garage){
     garage.classList.add('coffeeTab');
     garage.innerHTML=icon('kaapi')+'<span>Darshini</span>';
   }
 }
 function open(){
   if(mode==='done')quit();
   if(mode!=='home')return;
   panel='darshini';
   const now=new Date(),hour=now.getHours();
   const line=hour<5?'One last coffee?':hour<12?'Good morning, Bengaluru.':hour<17?'Time for a coffee break.':'Evening filter coffee.';
   sheet('Darshini','<div class="coffeeWindow"><div><small lang="kn">ದರ್ಶಿನಿ</small><h4>'+line+'</h4><span>Filter coffee · Driving log</span></div>'+
     '<svg viewBox="0 0 105 102" aria-hidden="true"><defs><linearGradient id="steel"><stop stop-color="#784328"/><stop offset=".25" stop-color="#fcb96b"/><stop offset=".32" stop-color="#ffe7ab"/><stop offset=".6" stop-color="#a85c2c"/><stop offset=".88" stop-color="#ffdb8f"/><stop offset="1" stop-color="#8c3b19"/></linearGradient></defs>'+
     '<ellipse cx="54" cy="92" rx="50" ry="6" fill="#190f11" opacity=".6"/><path d="M5 70Q10 99 92 88L99 70" fill="url(#steel)"/><ellipse cx="52" cy="70" rx="47" ry="10" fill="#733f24" stroke="#ffdc93" stroke-width="2"/><path d="M20 32L26 73Q52 81 78 73L85 32Z" fill="url(#steel)"/><ellipse cx="52.5" cy="32" rx="32.5" ry="7" fill="#411c11" stroke="#ffe3a4" stroke-width="2.5"/><ellipse cx="52" cy="34" rx="27" ry="4" fill="#e29542"/><path d="M43 23Q48 20 43 14T45 3M55 20Q63 16 57 11T60 2M65 25Q70 21 66 14" stroke="#ffe7bd" stroke-linecap="round" opacity=".75" fill="none" stroke-width="2"/></svg></div>'+
     (typeof timeLog==='undefined'?'':timeLog.darshini())+
     '<div class="coffeeLinks">'+btn('records',icon('trophy')+' Best times')+btn('coffeeDrive',icon('pin')+' Food run')+'</div>'+
     '<div id="darshiniHistory">'+(typeof timeLog==='undefined'?'':timeLog.history())+'</div>'+
     btn('close','Return to garage',true))
 }
 function action(cmd){
   if(cmd==='darshini'){open();return true}
   if(cmd==='coffeeDrive'){setJob('breakfast');return true}
   return false
 }
 return {open,action,boot}
})();

// Keep real directions outside the racing map. Only catalogue
// landmarks are sent to Maps. The player's location never goes in this URL.
const routeCheck=(()=>{
 let active;
 function directions(r){
   if(!r||r.concept||r.id==='square'||r.stops.length<2)return null;
   const road=r.id==='nice',city=r.city==='Delhi'?'Delhi':'Bengaluru';
   const place=name=>{
     if(/^-?[0-9.]+,-?[0-9.]+$/.test(name))return name;
     if(name==='SAPA')return 'SAPA Sourdough and Pastry, Gokulam, Mysuru';
     if(name==='BIEC parking')return 'Bangalore International Exhibition Centre, Madavara, Bengaluru';
     return (road?'NICE Road, ':'')+name+', '+city+', India'
   };
   const stops=r.stops.map((name,i)=>{
     if(road&&typeof niceRoad!=='undefined')
       return niceRoad.anchors[r.reverse?(r.to??niceRoad.anchors.length-1)-i:(r.from??0)+i]?.join(',')||name;
     if(name==='SAPA'||typeof roadFeed==='undefined')return name;
     const index=r.reverse?(r.to??r.stops.length-1)-i:(r.from??0)+i;
     const point=roadFeed.startPoint({...r,reverse:false,from:index});
     return point?point.lat+','+point.lon:name
   }),link=new URL('https://www.google.com/maps/dir/');
   link.searchParams.set('api','1');
   link.searchParams.set('origin',place(stops[0]));
   link.searchParams.set('destination',place(stops.at(-1)));
   link.searchParams.set('travelmode','driving');
   const n=stops.length-1;
   const points=[...new Set([.25,.5,.75].map(x=>Math.round(x*n)))].filter(i=>i>0&&i<n&&!/cloverleaf/i.test(stops[i]));
   if(points.length)link.searchParams.set('waypoints',points.map(i=>place(stops[i])).join('|'));
   return link.href
 }
 function attach(r,box){
   const url=directions(r);
   if(!url||!box.insertAdjacentHTML)return;
   active={url,nice:r.id==='nice'&&!r.reverse&&!r.custom};
   if(r.id==='nice')box.insertAdjacentHTML('beforeend','<p class="mapCredit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a> · <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM</a> · <a href="nice-road.json" target="_blank" rel="noopener noreferrer">Road data (ODbL)</a></p>');
   box.insertAdjacentHTML('beforeend','<button type="button" data-cmd="routeInfo" class="realTrip">'+icon('mapIcon')+' Check real-world directions '+icon('next')+'</button>')
 }
 async function open(){
   if(!active||panel!=='routes')return;
   const {url,nice}=active;
   panel='routeInfo';
   sheet('Real-world drive','<p>Check the road and current traffic in Google Maps. The game uses shorter distances, simulated vehicles and timed signals.</p>'+
     '<a class="tripOut" target="_blank" rel="noopener noreferrer" href="'+url.replaceAll('&','&amp;')+'">Open Google Maps ↗</a>'+
     (nice?'<div id="tripReadout" role="status"></div>':'')+
     '<p class="note">This opens approximate checkpoints without sharing your GPS position. Directions may vary.</p>'+btn('backToMap','Back to routes'));
   if(!nice)return;
   const slot=$('#tripReadout');
   const host=location.hostname==='rajarshichakraborti.github.io'?'https://ring-rush-india.raj-chakraborti.chatgpt.site':'';
   const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),5500);
   try{
     const response=await fetch(host+'/api/nice-preview',{method:'POST',body:'NICE',cache:'no-store',signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
     if(!response.ok||response.status===204)return;
     const data=await response.json();
     if(panel!=='routeInfo'||!slot.isConnected||!Number.isFinite(data.minutes)||!Number.isFinite(data.km)||!Array.isArray(data.legs))return;
     const labels={NORMAL:'Normal',SLOW:'Slow',TRAFFIC_JAM:'Traffic jam',UNKNOWN:'No reading'};
     const names=['Hosur Rd to Kanakapura Rd','Kanakapura Rd to Magadi Rd','Magadi Rd to Tumakuru Rd'];
     slot.innerHTML='<article><small>Google Maps</small><h4>'+data.minutes+' min · '+data.km+' km</h4>'+
       data.legs.slice(0,names.length).map((x,i)=>'<p>'+names[i]+' · <b>'+(Object.hasOwn(labels,x)?labels[x]:labels.UNKNOWN)+'</b></p>').join('')+
       '<p>Slowest reported traffic by section at '+clockText(Date.now(),true)+' IST</p></article>';
   }catch{}finally{clearTimeout(limit)}
 }
 return {attach,directions,open}
})();

;
/* timelog.js */
'use strict';
// Best times already live in the game save. A log entry, its splits and the
// car setup are kept only on explicit Save. Public posts are handled separately.
const timeLog=(()=>{
 const states=new WeakMap(),book='driveLog',reminder='driveReminder',limit=24;
 const html=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const valid=n=>Number.isSafeInteger(n)&&n>0&&n<86400000;
 const read=()=>{
  const list=storage.get(book,[]);
  return Array.isArray(list)?list.filter(r=>r&&valid(r.cs)&&typeof r.key==='string'&&typeof r.name==='string'&&typeof r.car==='string'&&Number.isFinite(new Date(r.ts).getTime())).slice(0,limit):[]
 };
 const clock=cs=>raceTime((cs+.0001)/100);
 const delta=n=>n===0?'Matched your best':(Math.abs(n)/100).toFixed(2)+' s '+(n<0?'quicker':'off your best');
 const date=n=>new Date(n).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
 const button=(cmd,label)=>'<button type="button" data-cmd="'+cmd+'">'+label+'</button>';
 let offer=null,skipped=null;
 // Interpolate at each junction, including the Adugodi and Madiwala
 // marks. A resumed long drive has no earlier split data, so skip its chart.
 function step(run,prev,dt){
  if(run.multi||run.tharRun)return;
  let s=states.get(run);
  const {dist,route,time,hits,reds}=run;
  if(!s){
   s={next:1,marks:[0],hits:prev>0?hits:0,reds:prev>0?reds:0,resumed:prev>.01};
   states.set(run,s)
  }
  if(reds>s.reds||hits>s.hits){
   const red=reds>s.reds;
   if(!s.event||red&&!s.event.red){
    const i=Math.max(0,lastPassed(route.marks,dist));
    s.event={red,where:i,metres:Math.max(0,Math.round(dist-route.marks[i]))}
   }
  }
  s.hits=hits;s.reds=reds;
  const marks=route.marks;
  while(s.next<marks.length-1&&dist>=marks[s.next]){
   const part=dist>prev?Math.min(1,Math.max(0,(dist-marks[s.next])/(dist-prev))):0;
   s.marks.push(Math.round((time-dt*part)*100));s.next++
  }
 }
 function note(run,s,splits,prior){
  const ev=s?.event,stops=run.route.stops;
  if(ev){
   const penalty=ev.red?5:(run.mission||run.daily?3:0);
   const near=ev.metres<8?'at '+html(stops[ev.where]):ev.metres+' m after '+html(stops[ev.where]);
   return (ev.red?'Red light ':'Contact ')+near+(penalty?' cost '+penalty+' s':'')+'. '+(ev.red?'Brake before the line.':'Leave space before changing lanes.')
  }
  if(run.reds)return 'Keep the next junction clear. Each red adds 5 s.';
  if(run.hits)return 'Look a lane ahead to avoid contact on the next run.';
  if(!splits.length)return '';
  let i=-1,gap=0;
  if(Array.isArray(prior?.splits)&&prior.splits.length===splits.length)
   splits.forEach((v,j)=>{const b=prior.splits[j];if(valid(b)&&v-b>gap){gap=v-b;i=j}});
  if(i>=0&&gap>=10)return 'You lost '+(gap/100).toFixed(2)+' s between '+html(stops[i])+' and '+html(stops[i+1])+'. Try a smoother exit.';
  return 'Clean drive. Use these splits to beat your time.'
 }
 const splitTable=(run,splits,prior)=>{
  if(!splits.length)return '';
  return '<details class="logSplits"><summary>'+splits.length+' sector'+(splits.length===1?'':'s')+' · driving time</summary>'+
   splits.map((v,i)=>{
    const past=prior?.splits?.[i],diff=valid(past)?v-past:0;
    return '<div><span>To '+html(run.route.stops[i+1])+'</span><b>'+clock(v)+'</b>'+
     (diff?'<small class="'+(diff<0?'faster':'slower')+'">'+(diff<0?'−':'+')+(Math.abs(diff)/100).toFixed(2)+' s</small>':'')+'</div>'
   }).join('')+'</details>'
 };
 // Compare against the existing replay in memory. No drive-log entry is created.
 function cupDebrief(run,tape){
  const s=states.get(run),marks=run.route.marks;
  if(!s||s.marks.length!==marks.length-1)return '';
  const raw=Math.round(run.time*100);
  const splits=s.marks.map((a,i)=>(s.marks[i+1]??raw)-a);
  let prior;
  if(tape?.frames?.length){
   const frames=tape.frames;
   let i=1;
   const times=marks.map((z,k)=>{
    if(!k)return 0;
    if(k===marks.length-1)return Math.round(tape.time*100);
    while(i<frames.length-1&&frames[i].z<z)i++;
    const a=frames[i-1],b=frames[i],part=(z-a.z)/(b.z-a.z||1);
    return Math.round(100*(a.t+part*(b.t-a.t)))
   });
   prior={splits:times.slice(1).map((t,j)=>t-times[j])}
  }
  return '<section class="logCoach">'+note(run,s,splits,prior)+splitTable(run,splits,prior)+'</section>'
 }
 function prompt(entry,home=false,spot=false){
  const context=home||spot?'<span>'+html(entry.name)+' · '+clock(entry.cs)+'</span>':'';
  const publicOption=home&&entry.daily&&entry.daily===today()&&typeof dailyBoard!=='undefined'&&dailyBoard.enabled;
  // A leaderboard link routes through the garage so a new daily cannot start behind the home screen.
  return '<div class="logAsk" id="'+(spot?'spotLogAsk':home?'homeLogAsk':'raceLogAsk')+'" aria-live="polite">'+
   '<b>Nice drive. Save your time?</b>'+context+
   '<div class="logActions">'+button('timeSave',typeof rushCloud==='undefined'?'Save on this device':'Save to account')+button('timeLater','Not now')+'</div>'+
   (publicOption?'<button type="button" data-launch="leaderboard">Daily leaderboard '+icon('next')+'</button>':'')+'</div>'
 }
 const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 function result(run,total,won=true,best=run.record){
  const s=states.get(run),r=run.route,daily=run.daily?.key,job=run.mission?.id;
  const raw=Math.round((run.time-(!job&&!daily?run.reds*5:0))*100);
  const splits=s&&!s.resumed&&s.marks.length===r.marks.length-1?s.marks.map((a,i)=>(s.marks[i+1]??raw)-a):[];
  const name=run.mission?.name||(daily?'Daily · ':'')+(r.custom?r.stops[0]+' → '+r.stops.at(-1):r.name);
  const key=daily?'daily-'+daily:[job||'race',recordKey(r),run.assist?'easy':'standard',prefs.rain?'rain':'dry',run.car.id,tuneName()].join('/');
  const entry={key,name,daily,car:run.car.name,ts:Date.now(),cs:Math.floor(total*100+.000001),splits};
  const prior=read().filter(rec=>rec.key===key).sort((a,b)=>a.cs-b.cs)[0];
  const coach=note(run,s,splits,prior);
  const diff=prior&&won?'<strong>'+delta(entry.cs-prior.cs)+' in your log</strong>':'';
  const detail=coach||diff?'<section class="logCoach">'+diff+coach+splitTable(run,splits,prior)+'</section>':'';
  if(!won||!valid(entry.cs))return detail;
  offer=entry;skipped=null;
  // On return, point to an existing personal best. Never save the time, GPS,
  // split telemetry or a name to the log on an unattended finish.
  const record=job?storage.get('missionTimes',{})[job]===total:best;
  if(record){
   const pointer={ts:entry.ts,key,name,car:entry.car,daily,job};
   if(!job&&!daily)pointer.route=recordKey(r);
   storage.set(reminder,pointer)
  }
  return prompt(entry)+detail
 }
 // Existing saves can predate the reminder feature. Offer one previous
 // result using the old local record, respecting an explicit dismissal.
 function earlier(){
  for(let i=0;i<7;i++){
   const day=new Date(Date.now()+19800000-i*86400000).toISOString().slice(0,10);
   const time=storage.get('daily-'+day,null)?.total;
   if(typeof commute==='undefined'||!Number.isFinite(time))continue;
   const d=commute.calendar(day);
   return {ts:Date.now(),daily:day,key:'daily-'+day,name:'Daily · '+d.route.stops[0]+' → '+d.route.stops.at(-1),car:cars[d.car].name}
  }
  const old=storage.get('records',{});
  for(const k of Object.keys(old).reverse()){
   const r=routes.find(route=>k.startsWith(route.id+'-short-')||k.startsWith(route.id+'-long-'));
   if(r&&Number.isFinite(old[k]?.time))return {ts:Date.now(),key:'classic-'+k,name:r.name,car:old[k].car||'Previous drive',route:k}
  }
  const times=storage.get('missionTimes',{});
  for(const m of errands)if(Number.isFinite(times[m.id]))return {ts:Date.now(),key:'classic-'+m.id,name:m.name,car:'Mission',job:m.id}
 }
 function pending(includeSkipped=false){
  const saved=storage.get(reminder,null),p=saved===null?earlier():saved;
  if(!p||p.skipped&&!includeSkipped||typeof p.key!=='string'||typeof p.name!=='string'||typeof p.car!=='string'||!Number.isSafeInteger(p.ts)||Date.now()-p.ts>7*86400000)return;
  const total=p.daily?storage.get('daily-'+p.daily,null)?.total:p.job?storage.get('missionTimes',{})[p.job]:storage.get('records',{})[p.route]?.time;
  const cs=Math.floor(total*100+.000001);
  if(valid(cs))return {ts:p.ts,key:p.key,name:p.name,car:p.car,daily:p.daily,cs}
 }
 function welcome(screen){
  screen.querySelector('#homeLogAsk')?.remove();
  const target=screen.querySelector('.startStage');
  if(!target)return;
  const saved=pending();
  if(!saved)return;
  if(offer&&(offer.key!==saved.key||offer.cs!==saved.cs))return;
  offer??=saved;
  target.insertAdjacentHTML('beforeend',prompt(offer,true))
 }
 function darshini(){
  // Reuse the in-memory finish if the player took a detour to the garage.
  offer??=skipped||pending(true);
  if(offer)return prompt(offer,false,true);
  const last=read()[0];
  return '<div class="logAsk" id="spotLogAsk" aria-live="polite">'+(last?
   '<b>Last saved · '+clock(last.cs)+'</b><span>'+html(last.name)+' · '+html(last.car)+'</span>':
   '<b>Bring your time here</b><span>Finish a drive, then save it here or at the finish line.</span>')+'</div>'
 }
 function updateLog(){
  if(panel==='darshini'){
   const list=$('#darshiniHistory'),box=$('#spotLogAsk');
   if(list)list.innerHTML=history();
   if(box)box.outerHTML=darshini();
  }else if(panel==='records')openPage('records')
 }
 function history(){
  const list=read();
  if(!list.length)return '';
  const rows=list.map((e,i)=>{
   const older=list.slice(i+1).filter(r=>r.key===e.key);
   const gain=older.length?Math.min(...older.map(r=>r.cs))-e.cs:0;
   const caption=html(date(e.ts))+' · '+html(e.car)+(gain>0?' · '+(gain/100).toFixed(2)+' s quicker':'');
   return '<div class="lineItem"><span>'+html(e.name)+'<small>'+caption+'</small></span><strong>'+clock(e.cs)+'</strong></div>'
  });
  return '<section id="driveLog"><b>My driving log</b><span>'+(typeof rushCloud==='undefined'?'Saved on this device':'Account history')+' · '+list.length+' of '+limit+' slots used</span>'+
   rows.slice(0,3).join('')+
   (rows.length>3?'<details><summary>Earlier drives ('+(rows.length-3)+')</summary>'+rows.slice(3).join('')+'</details>':'')+
   '<div class="logActions">'+button('timeClear','Clear driving log')+'</div></section>'
 }
 function action(cmd){
  if(cmd==='timeClear'||cmd==='timeConfirm'||cmd==='timeKeep'){
   const host=$('#driveLog');
   if(!host)return true;
   if(cmd==='timeClear')host.querySelector('.logActions').innerHTML=button('timeKeep','Keep drives')+button('timeConfirm','Delete all logged drives');
   else {if(cmd==='timeConfirm')storage.set(book,[]);updateLog()}
   return true
  }
  if(cmd!=='timeSave'&&cmd!=='timeLater')return false;
  const spot=panel==='darshini',home=mode==='home'&&!spot,host=$(spot?'#spotLogAsk':home?'#homeLogAsk':'#raceLogAsk');
  if(!host||!offer)return true;
  if(cmd==='timeSave'){
   const list=read().filter(r=>r.ts!==offer.ts||r.key!==offer.key||r.cs!==offer.cs);
   storage.set(book,[offer,...list].slice(0,limit));
   if(!read().some(r=>r.ts===offer.ts&&r.key===offer.key&&r.cs===offer.cs)){
    host.innerHTML='<span>Can’t save here. Check browser storage and try again.</span><div class="logActions">'+button('timeSave','Retry')+button('timeLater','Dismiss')+'</div>';
    return true
   }
   host.innerHTML='<b>Saved · '+clock(offer.cs)+'</b><span>Open Darshini in your garage to see your log.</span>'
  }else if(!spot)host.remove();
  const lastPrompt=storage.get(reminder,null);
  skipped=cmd==='timeLater'?offer:null;
  if(!lastPrompt||lastPrompt.ts===offer.ts){
   // Retain a link to the prior local best at Darshini, never a second record.
   storage.set(reminder,skipped&&lastPrompt?{...lastPrompt,skipped:true}:false)
  }
  offer=null;
  if(spot){
   $('#homeLogAsk')?.remove();
   if(skipped)host.innerHTML='<b>Time skipped</b><span>You can still add it on your next visit.</span>';
   else updateLog()
  }
  if(home)$('#quickDrive')?.focus({preventScroll:true});
  return true
 }
 return {step,result,welcome,darshini,history,action,cupDebrief}
})();

;
/* career.js */
'use strict';
// Device-local progression. Prices are fictional gameplay credits, not vehicle listing prices.
// The starter car is always owned; fixed-spec daily and invite races are temporary loaners.
const career=(()=>{
 const starters=['a4','compass','octavia'];
 let browse=false;
 const active=()=>browse||(typeof selectedRoute==='function'&&typeof missionOf==='function'&&!!missionOf(selectedRoute()));
 function setBrowse(v){browse=!!v}
 const prices={a4:0,rapid:9000,city:10500,compasspetrol:14500,compass:0,q3:22000,a6:26000,q7old:31000,octavia:0,merc:40000,q5:48000,bmw:55000,q7:59000,macan:75000,cayenne:85000};
 const rewards={airportpanic:7100,silksurvivor:6800,pujorush:7300,wedding:7700,friday:7600,standup:7200,mayhem:7900,courier:3200,documents:4300,kolkatafood:5800,kolkataart:6400,kolkatajazz:6800,breakfast:4600,bar:5200,friend:5500,concert:7300,drop:6200,pickup:6500,sapa:8000,bsf:3900,cooke:4200,sol55:4800};
 const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
 const price=c=>prices[c.id]??60000;
 function read(){
   const d=storage.get('careerV1',null)||{};
   const valid=new Set(cars.map(c=>c.id));
   return {cash:Number.isFinite(d.cash)?Math.max(0,Math.floor(d.cash)):2500,
    owned:[...new Set([...starters.filter(id=>valid.has(id)),...(Array.isArray(d.owned)?d.owned.filter(id=>valid.has(id)):[])])],
    jobs:d.jobs&&typeof d.jobs==='object'&&!Array.isArray(d.jobs)?d.jobs:{},
    upgrades:d.upgrades&&typeof d.upgrades==='object'&&!Array.isArray(d.upgrades)?d.upgrades:{},
    races:Number.isFinite(d.races)?Math.max(0,Math.floor(d.races)):0};
 }
 const save=d=>storage.set('careerV1',d);
 const owns=c=>read().owned.includes(c.id);
 const payout=m=>rewards[m.id]??3500;
 const chapter=d=>Object.keys(d.jobs).length>=6?'Veteran':Object.keys(d.jobs).length>=3?'Trusted driver':'New driver';
 function banner(){
   const d=read();
   return '<div class="careerSummary"><div><span>Wallet · game money</span><strong>'+money(d.cash)+'</strong></div><div><span>Garage</span><strong>'+d.owned.length+' / '+cars.length+'</strong></div><div><span>Career</span><strong>'+chapter(d)+'</strong></div></div>';
 }
 function refresh(){
   const d=read(),c=cars[ci],story=active(),own=d.owned.includes(c.id),el=$('#careerWallet');
   if(el){el.hidden=!story;el.textContent=money(d.cash)+' · '+d.owned.length+' owned'}
   const purchase=$('#careerPurchase');
   if(purchase){purchase.hidden=!story||own;purchase.textContent='Unlock · '+money(price(c));}
   const workshop=$('#careerWorkshop');if(workshop)workshop.hidden=!story||!own;
   for(const tile of $$('.car')){
     const v=cars[+tile.dataset.car];if(!v)continue;
     const locked=story&&!d.owned.includes(v.id);tile.classList.toggle('lockedCar',locked);
     const label=tile.querySelector?.('.careerStatus');if(label){label.hidden=!story;label.textContent=locked?money(price(v)):starters.includes(v.id)?'STARTER':'OWNED'}
   }
   const go=$('#raceoptions .primary');
   if(go){const route=selectedRoute(),job=!!missionOf(route),long=route.longDrive;go.dataset.locked=story&&!own?'true':'false';go.dataset.cmd=story&&!own?'careerUnlock':job||long&&!story?'grid':story?'jobs':'raceMode';go.innerHTML=icon('flag')+(story&&!own?'Unlock car':job?'Start mission':story?'Choose mission':long?'Start drive':'Race Mode');}
   const l=$('#careerCarState');if(l){l.hidden=!story;l.textContent=own?(starters.includes(c.id)?'STORY · STARTER CAR':'STORY · OWNED'):'STORY · LOCKED · '+money(price(c))+' game credits';
     if(story&&own&&typeof driverProfile!=='undefined'&&driverProfile.read().club&&typeof tune!=='undefined'&&tune!==2)l.textContent+=' · Club Stage 1'
   }
 }
 function unlock(){
   const c=cars[ci],d=read(),cost=price(c);
   if(d.owned.includes(c.id)){dismiss();refresh();return true}
   panel='careerUnlock';
   sheet('Unlock '+c.name,banner()+'<div class="careerUnlock"><img alt="" src="art/'+(c.sprite||c.id)+'.webp"><strong>'+money(cost)+'</strong><span>Permanent garage unlock</span></div>'+
    (d.cash>=cost?btn('careerBuy','Buy for '+money(cost),true):'<p>Earn '+money(cost-d.cash)+' more by completing story missions.</p>'+btn('jobs','Earn money in Story Mode',true))+
    btn('market','Check today’s used cars')+btn('careerOwned','Choose an owned car')+btn('close','Back to garage'));
   return false
 }
 function buy(){
   const d=read(),c=cars[ci],cost=price(c);
   if(d.owned.includes(c.id)||d.cash<cost)return unlock();
   d.cash-=cost;d.owned.push(c.id);save(d);dismiss();showCar(ci);showRoute(ri);refresh();
   panel='careerBought';sheet('Added to your garage',banner()+'<p>'+c.name+' is yours. Take it into Story Mode.</p>'+btn('jobs','Choose a mission',true)+btn('close','Back to garage'))
 }
 function award(g,m,success){
   if(g.careerPaid)return g.careerReward||'';
   g.careerPaid=true;
   if(!m||!success||g.daily||g.multi||g.tharRun||!owns(g.car))return '';
   const d=read();
   let pay=0,bonus=0;
   if(m){const first=!d.jobs[m.id];pay=payout(m);bonus=first?1000:0;d.jobs[m.id]=(Number(d.jobs[m.id])||0)+1}
   else return '';
   d.cash+=pay+bonus;save(d);
   if(typeof driverProfile!=='undefined')driverProfile.delivered(g);
   g.careerReward='<div class="careerReward"><span>'+(m?'Delivery payment':'Race prize')+(bonus?' + '+(m?'first completion':'clean driving')+' bonus':'')+'</span><strong>+'+money(pay+bonus)+'</strong><small>Wallet '+money(d.cash)+'</small></div>';
   return g.careerReward
 }
 function raceMode(){
   if(mode!=='home')return;
   setBrowse(false);clearJob();
   panel='careerRace';
   sheet('Race Mode','<p>Choose a race type. All '+cars.length+' cars are free to select. Career money and unlocks stay in Story Mode.</p>'+
      '<div class="careerModes">'+btn('careerBots','AI race · 1–3 rivals',true)+btn('careerOnline','Live multiplayer · 2–4 players')+btn('careerFree','Free drive · practise solo')+'</div>'+btn('close','Back to garage'))
 }
 const parts={tyres:['Sport tyres',2200],brakes:['Performance brakes',1800],suspension:['Suspension kit',2400]};
 function upgrades(c){const u=read().upgrades[c.id]||{};return Object.fromEntries(Object.keys(parts).map(k=>[k,Math.max(0,Math.min(2,Math.floor(Number(u[k])||0)))]))}
 function repairCost(d){return Math.ceil(Math.max(0,Number(d)||0)/5)*85}
 function charge(cost){const d=read(),paid=Math.min(d.cash,Math.max(0,Math.round(cost)));d.cash-=paid;save(d);return paid}
 function workshop(){
   const d=read(),c=cars[ci],u=upgrades(c);if(!owns(c))return unlock();
   panel='workshop';sheet(c.name+' · Workshop',banner()+'<p>Permanent upgrades for Story Mode. Other modes use stock cars.</p>'+
     Object.entries(parts).map(([k,[label,base]])=>'<div class="lineItem"><span>'+label+'<small>Level '+u[k]+' / 2</small></span><button class="secondary" data-cmd="upgrade-'+k+'" '+(u[k]===2||d.cash<base*(1+u[k])?'disabled':'')+'>'+(u[k]===2?'Maxed':money(base*(1+u[k])))+'</button></div>').join('')+
     (starters.includes(c.id)?'<p class="note">Your starter cars cannot be sold.</p>':btn('resell','Sell car · '+money(Math.floor(price(c)*.65))))+btn('market','Used-car market')+btn('close','Back to garage',true));
 }
 // The four tiers change on the same calendar as the daily challenge.
 // Even the best offer stays above the workshop trade-in value.
 const dayAt=(now=Date.now())=>Math.floor((now+19800000)/86400000);
 let quote=null;
 function offers(day=dayAt()){
   const list=cars.filter(c=>!starters.includes(c.id)).sort((a,b)=>price(a)-price(b));
   const perk=typeof cityPassport!=='undefined'?cityPassport.perk():0;
   const count=Math.min(4,list.length);
   return Array.from({length:count},(_,tier)=>{
     const begin=Math.floor(tier*list.length/count),end=Math.floor((tier+1)*list.length/count);
     const c=list[begin+((day+tier*7)%(end-begin)+(end-begin))%(end-begin)];
     const pct=8+((day*7+tier*5)%15+15)%15+perk;
     const ask=Math.round(price(c)*(100-pct)/100);
     return {c,day,ask,pct,perk}
   })
 }
 function market(note=''){
   if(mode!=='home')return;
   panel='market';quote=null;
   const d=read(),rows=offers();
   const cards=rows.map(({c,ask,pct})=>{
     const own=d.owned.includes(c.id);
     return '<button class="mkCar" data-cmd="offer-'+c.id+'" '+(own?'disabled':'')+'>'+
       '<img src="art/'+(c.sprite||c.id)+'.webp" alt=""><span><b>'+c.name+'</b><small>'+c.year+' · '+c.km.toLocaleString('en-IN')+' km</small>'+
       '<small>'+(own?'In your garage':pct+'% off · was '+money(price(c)))+'</small></span>'+
       '<span><strong>'+(own?'Owned':money(ask))+'</strong>'+(!own&&ask>d.cash?'<small>Need '+money(ask-d.cash)+'</small>':'')+'</span></button>'
   }).join('');
   sheet('Used-car market',banner()+
     (note?'<p class="mkNotice" role="status">'+note+'</p>':'')+
     '<p class="dpCopy">Four Story offers change at midnight IST. Prices use game credits.'+
     (rows[0]?.perk?' Your reputation saves another '+rows[0].perk+'% on each car.':'')+'</p><div class="mkStock">'+cards+'</div>'+
     '<div class="aux">'+btn('jobs','Story missions')+btn('careerGarage','My garage')+'</div>')
 }
 function inspect(id){
   if(mode!=='home'||panel!=='market')return;
   quote=offers().find(x=>x.c.id===id);
   if(!quote||owns(quote.c))return market('That offer is unavailable.');
   const {c,ask}=quote,d=read();
   panel='marketReview';
   sheet(c.name,banner()+'<div class="mkReview"><img src="art/'+(c.sprite||c.id)+'.webp" alt="'+c.name+'">'+
     '<b>'+c.year+' · '+c.engine+'</b><span>'+c.km.toLocaleString('en-IN')+' km · '+c.hp[0]+' hp</span></div>'+
     '<div class="mkBill"><span>Story price <s>'+money(price(c))+'</s></span><strong>'+money(ask)+'</strong></div>'+
     (ask<=d.cash?'<p class="dpCopy">You’ll have '+money(d.cash-ask)+' in game credits left. You can sell this car in the Story workshop.</p>'+btn('marketBuy','Buy for '+money(ask),true):
      '<p class="dpCopy">Earn another '+money(ask-d.cash)+' in Story missions to buy this car.</p>'+btn('jobs','Find a mission',true))+
     btn('market','Back to offers'))
 }
 function accept(){
   if(mode!=='home'||panel!=='marketReview'||!quote)return;
   const {c,ask,day}=quote;quote=null;
   const row=offers().find(o=>o.c.id===c.id),d=read();
   if(!row||row.day!==day||ask!==row.ask)return market('The offers changed. Review today’s prices.');
   if(d.owned.includes(c.id)||d.cash<ask)return market('Your wallet or garage changed. Review the offers again.');
   d.owned.push(c.id);d.cash-=ask;save(d);
   if(!owns(c))return market('Saving is unavailable. Check browser storage before buying.');
   setBrowse(true);dismiss();showCar(cars.indexOf(c),true);showRoute(ri);
   panel='careerBought';sheet('Added to your garage',banner()+
     '<p>'+c.name+' is ready for your next Story mission.</p>'+btn('jobs','Choose a mission',true)+btn('careerWorkshop','Open workshop')+btn('market','Back to offers'))
 }
 function action(cmd){
   if(cmd==='market'){market();return true}
   if(cmd.startsWith('offer-')){inspect(cmd.slice(6));return true}
   if(cmd==='marketBuy'){accept();return true}
   if(cmd==='careerGarage'){setBrowse(true);dismiss();showCar(ci);showRoute(ri);return true}
   if(cmd==='careerWorkshop'){if(active())workshop();return true}
   if(cmd.startsWith('upgrade-')&&panel==='workshop'){
     const k=cmd.slice(8),c=cars[ci],d=read();if(!parts[k]||!owns(c))return true;
     const u=upgrades(c),cost=parts[k][1]*(1+u[k]);
     if(u[k]<2&&d.cash>=cost){d.cash-=cost;u[k]++;d.upgrades[c.id]=u;save(d)}workshop();return true
   }
   if(cmd==='resell'&&panel==='workshop'&&!starters.includes(cars[ci].id)){
     panel='sellConfirm';sheet('Sell '+cars[ci].name+'?', '<p>Receive '+money(Math.floor(price(cars[ci])*.65))+' in game money. Installed upgrades are not refunded.</p>'+btn('sellConfirm','Confirm sale',true)+btn('careerWorkshop','Keep car'));return true
   }
   if(cmd==='sellConfirm'&&panel==='sellConfirm'){
     const c=cars[ci],d=read();if(!starters.includes(c.id)&&d.owned.includes(c.id)){
       d.owned=d.owned.filter(id=>id!==c.id);delete d.upgrades[c.id];d.cash+=Math.floor(price(c)*.65);save(d);
       dismiss();showCar(cars.findIndex(c=>c.id==='a4'));showRoute(ri);refresh()
     }return true
   }
   if(cmd==='careerBuy'){buy();return true}
   if(cmd==='careerUnlock'){if(active())unlock();return true}
   if(cmd==='careerOwned'){
     const d=read();dismiss();showCar(cars.findIndex(c=>d.owned.includes(c.id)));showRoute(ri);return true
   }
   if(cmd==='raceMode'){raceMode();return true}
   if(cmd==='careerBots'||cmd==='careerOnline'||cmd==='careerFree'){
     setBrowse(false);prefs.job=null;if(cmd!=='careerFree'){prefs.longDrive=false;prefs.section=null;}
     prefs.opponent=cmd==='careerFree'?'solo':'club';prefs.bots=cmd==='careerFree'?1:3;
     if(cmd!=='careerFree'&&prefs.density==='jam')prefs.density='live';storage.set('prefs',prefs);showRoute(ri);
     grid.show(cmd==='careerOnline');return true
   }
   return false
 }
 return {offers,market,active,setBrowse,read,owns,price,money,payout,upgrades,repairCost,charge,banner,refresh,unlock,award,raceMode,action}
})();

;
/* simulation.js */
'use strict';
// Simulation enhancements are opt-in for weather and stock for ranked races.
const roadSim=(()=>{
 // Game tuning in metres (wheelbase, effective weight transfer height) and
 // relative suspension response. These are model estimates, not measurements.
 const geometry={
   a4:[2.81,.54,1],a6:[2.91,.55,1],q3:[2.60,.63,.96],q5:[2.81,.67,.97],
   q7:[2.99,.71,.98],q7old:[3.00,.73,.91],merc:[2.87,.55,1.02],bmw:[2.81,.51,1.09],
   macan:[2.81,.60,1.11],cayenne:[2.90,.66,1.07],compass:[2.64,.68,.93],
   compasspetrol:[2.64,.66,.93],octavia:[2.69,.52,1.02],rapid:[2.55,.53,.97],city:[2.60,.52,.96]
 };
 function setup(g,saved,challenge){
   g.roadSim=!g.daily&&!g.multi&&!g.mission&&!challenge;
   // Keep race timing, ghost lines and live rivals on their original controls.
   // The steering rack also benefits story missions without enabling free-drive
   // weather changes, pursuits, or a different engine map in those missions.
   const car=g.car||{},mass=car.weight||1650;
   const [wheelbase,height,spring]=geometry[car.id]||[2.79,.55,1];
   g.chassis=g.daily||g.multi||challenge?null:{
      front:car.axle==='RWD'?.505:(car.axle==='AWD'||car.axle==='4×4')?.54:.59,
      height,wheelbase,
      inertia:clamp(Math.sqrt(mass/1610)*(wheelbase/2.81)/spring,.88,1.18),
      rollGain:clamp(height/(.54*spring),.83,1.32),abs:0,absPhase:0,
      transfer:0,brake:0,throttle:0,centre:0,reversal:0,usage:0,gripTime:0
   };
   g.upgrades=g.mission&&typeof career!=='undefined'?career.upgrades(g.car):{};
   g.wiper=1;g.wipeClock=0;g.indicator=0;
   if(g.roadSim&&!g.liveWeather&&prefs.weatherCycle==='on'){
     g.weather={base:saved?.weather?.base??prefs.rain,wet:!!prefs.rain};g.wetness=prefs.rain?1:0
   }
   g.police=null;g.policeCleared=0;
 }
 function restore(g){if(g?.weather){prefs.rain=g.weather.base;g.weather=null}}
 function step(g,dt){
   if(g.wiper)g.wipeClock+=dt;
   if(typeof cityWeather!=='undefined')cityWeather.step(g,dt);
   if(g.indicator&&g.time>g.indicatorUntil)g.indicator=0;
   if(g.weather){
     // Predictable alternating dry and wet periods, with gradually changing adhesion.
     const phase=(g.time+g.route.length%17)%77,wet=phase>=24&&phase<55;
     const desired=wet?1:0;
     g.wetness+=(desired-g.wetness)*(1-Math.exp(-dt*.12));
     if(wet!==g.weather.wet){g.weather.wet=wet;prefs.rain=+wet;message(wet?'Rain arriving · grip falling':'Showers clearing · road drying','bonus',2)}
   }
   // Police response is a fictional local pursuit after repeated speed checks.
   // It follows at a safe distance, never rams or interferes with multiplayer.
   if(!g.roadSim||g.tharRun)return;
   const count=g.challans?.repeat||0;
   if(!g.police&&count>g.policeCleared){
     g.police={police:true,type:'cab',z:Math.max(0,g.dist-28),x:g.x,v:g.v,stop:0,hidden:false};
     message('Police pursuing · pull over and stop','hit',2.5)
   }
   const p=g.police;if(!p)return;
   p.v+=(Math.max(0,g.v+(g.dist-p.z-12)*1.4)-p.v)*Math.min(1,dt*2);
   p.z=Math.max(0,Math.min(g.dist-7,p.z+p.v*dt/3.6));p.x+=(g.x-p.x)*Math.min(1,dt*.75);
   p.stop=g.v<8?p.stop+dt:0;
   if(p.stop>=3){
     const paid=g.mission?career.charge(750):0;g.policeCleared=count;g.police=null;
     message('Police stop complete · '+(paid?'₹'+paid+' game fine':'fine waived'),'bonus',2);
   }
 }
 function hud(g){
   const controls=$('#simControls');if(!controls)return;
   controls.hidden=false;
   const lock=g.multi||g.daily;
   for(const k of ['gearUp','gearDown','gearAuto'])controls.querySelector('[data-cmd='+k+']').hidden=!!lock;
   const gear=$('#gearState'),wiper=$('#wiperState');
   gear.textContent=g.motorState?.manual?'M'+g.motorState.gear:'AUTO';
   wiper.textContent=['WIPER OFF','WIPER AUTO','WIPER FAST'][g.wiper??1];
   for(const [cmd,d] of [['turnL',-1],['turnR',1]])controls.querySelector('[data-cmd='+cmd+']').setAttribute('aria-pressed',String(g.indicator===d));
   const police=$('#policeStatus');police.hidden=!g.police;
   if(g.police)police.textContent='🚨 POLICE · '+(g.v<8?'Hold stop '+Math.ceil(3-g.police.stop)+'s':'Stop safely');
 }
 function action(cmd){
   if(!['gearDown','gearUp','gearAuto','wipers','turnL','turnR','tow'].includes(cmd))return false;
   if(!g)return true;
   if(cmd==='tow'){if(mode==='paused'&&repairService.tow(g)){resume();message('Recovery truck · repairing car','bonus',2)}return true}
   if(!['drive','count'].includes(mode)||modal.open)return true;
   if(cmd==='wipers'){g.wiper=((g.wiper??1)+1)%3;g.wipeClock=0}
   if(cmd==='turnL'||cmd==='turnR'){const d=cmd==='turnL'?-1:1;g.indicator=g.indicator===d?0:d;g.indicatorUntil=g.time+12}
   if(cmd==='gearAuto'&&!g.multi&&!g.daily){g.motorState.manual=!g.motorState.manual}
   if(cmd==='gearUp'||cmd==='gearDown'){if(!powertrain.shift(g,cmd==='gearUp'?1:-1)&&!g.multi&&!g.daily)message('Downshift blocked · RPM too high','hit',.8)}
   hud(g);return true
 }
 return {setup,restore,step,hud,action}
})();

;
/* drama.js */
'use strict';
// Race presentation only. This module never changes the simulation, the input
// axis, the race clock, opponent positions, or the recorded path.
const rushFeel=(()=>{
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let options;
 function settingsValue(){
   // game.js initializes storage after this script loads.
   if(!options){
     const saved=typeof storage==='undefined'?{}:storage.get('raceFeedback',{});
     options={motion:['auto','cinema','steady'].includes(saved?.motion)?saved.motion:'auto',haptics:saved?.haptics==='off'?'off':'on'}
   }
   return options
 }
 function calm(){const v=settingsValue().motion;return v==='steady'||(v==='auto'&&!!media?.matches)}
 const supported=()=>typeof globalThis.navigator?.vibrate==='function';
 function settings(){
  const v=settingsValue();
  return '<div class="region">Camera motion</div>'+presets('rushMotion',[['auto','Auto'],['cinema','Sport'],['steady','Steady']],v.motion)+
    '<p class="note feelHelp">Auto follows your device’s reduced motion setting. Sport increases acceleration, bump and close-pass effects. Steady keeps the lens fixed.</p>'+
    (supported()?'<div class="region">Vibration</div>'+presets('rushPulse',[['on','Road feedback'],['off','Off']],v.haptics):'')
 }
 function set(name,value){
   const v=settingsValue();
   if(name==='rushMotion'&&['auto','cinema','steady'].includes(value))v.motion=value;
   else if(name==='rushPulse'&&['on','off'].includes(value))v.haptics=value;
   else return;
   storage.set('raceFeedback',v);
   if(name==='rushPulse'&&supported()){
     if(value==='off'){try{globalThis.navigator.vibrate(0)}catch{}}
     else pulse('tap')
   }
   if(panel==='settings')settingsSheet()
 }
 let mutedUntil=0,lastImpact=-Infinity;
 const patterns={abs:[9,46,7,46,7],tap:10,impact:[26,25,40],hole:[16,34,12],shift:9,kerb:15,pass:11,grip:19};
 function pulse(event,severity=1){
   if(!supported()||settingsValue().haptics==='off'||!Object.hasOwn(patterns,event))return;
   if(globalThis.document?.hidden)return;
   const now=performance.now();
   if(event==='impact'){
     if(now-lastImpact<85)return;
     lastImpact=now
   }else if(now<mutedUntil)return;
   mutedUntil=now+(event==='impact'?350:event==='tap'?64:210);
   const pattern=event!=='impact'||severity>.63?patterns[event]:severity>.24?[14,23,16]:10;
   try{globalThis.navigator.vibrate(pattern)}catch{}
 }
 const unit=n=>Math.max(0,Math.min(1,n));
 function state(g){
   return g.feel??={lastGear:g.motorState?.gear||1,gearHit:0,sliding:false,holes:g.potholes||0,
     lastBump:0,absTimer:0,load:0,heave:0,vertical:0,secondAxle:0,kick:0,pitch:0,pitchRate:0,smoke:0,
     cutTime:-10,cutDir:0,cutPower:0,pan:0,stretch:0,finish:0}
 }
 function pass(g,t){
   if(g.v<65||g.inv||t.hit||!Number.isFinite(t.x))return;
   const s=state(g);
   if(g.time-s.cutTime<1)return;
   s.cutTime=g.time;s.cutDir=Math.sign(t.x-g.x);
   s.cutPower=.45+.55*unit((g.v-65)/110);
   pulse('pass')
 }
 function step(g,dt){
   if(!dt||dt<0)return;
   const s=state(g),v=g.v,speed=v/3.6,gear=g.motorState?.gear;
   s.absTimer=Math.max(0,s.absTimer-dt);
   if(g.chassis?.abs>.35&&!s.absTimer){pulse('abs');s.absTimer=.32}
   if(gear&&s.lastGear!==gear){
     if(gear>s.lastGear&&!g.motorState.cvt&&v>30&&!g.brake){
       s.gearHit=1;
       if((g.motorState.rev||0)>.45||g.boost)pulse('shift')
     }
     s.lastGear=gear
   }
   s.gearHit*=Math.exp(-dt*13);
   const brake=g.brake||g.assistBraking;
   const slide=Math.max(Math.abs(g.drift||0),g.slip||0);
   if(!s.sliding&&slide>.52&&v>42){s.sliding=true;pulse('grip')}
   if(slide<.19)s.sliding=false;
   const intensity=unit(Math.max(0,slide-.16)*1.45+(brake?unit((v-87)/98)*.67:0)+(g.a4TractionLoss||0)*.23);
   s.smoke+=(unit((v-16)/45)*intensity-s.smoke)*(1-Math.exp(-dt*(intensity>s.smoke?14:4)));
   // Wheel impacts excite the front axle first. The back wheels reach the
   // same bump after the wheelbase has travelled through the contact patch.
   const bump=g.bump||0,hole=(g.potholes||0)>s.holes;
   if(hole||bump>s.lastBump+.12){
     const magnitude=unit(bump)*(.4+.6*unit(v/95));
     s.vertical+=magnitude*.87;s.pitchRate-=magnitude*.18;
     s.kick=magnitude;s.secondAxle=g.dist+(g.chassis?.wheelbase||((g.car.weight||1500)>1900?2.96:2.72));
     if(hole)pulse('hole');else if(g.onShoulder||g.rough)pulse('kerb')
   }
   s.holes=g.potholes||0;s.lastBump=bump;
   if(s.kick&&g.dist>=s.secondAxle){
     s.vertical+=s.kick*.63;s.pitchRate+=s.kick*.13;s.kick=0
   }
   const mass=g.car.weight||1600;
   const stiffness=(1700/mass)*(1+.13*(g.upgrades?.suspension||0));
   const road=g.rough?.008*Math.sin(g.dist*1.75)*unit(speed/11):0;
   s.vertical+=dt*(144*stiffness*(road-s.heave)-13*s.vertical);
   s.heave+=dt*s.vertical;
   const load=Math.max(-1,Math.min(.85,g.longG||0))-.13*s.gearHit;
   // A small transient on pedal changes settles back to the steady pitch.
   const change=load-s.load;
   s.load+=change*(1-Math.exp(-dt*11));
   const cycle=g.chassis?.abs ? .0012*g.chassis.abs*Math.sin(2*Math.PI*g.chassis.absPhase) : 0;
   s.pitchRate+=dt*(95*stiffness*(load*.025+change*.011-s.pitch)-14*s.pitchRate);
   s.pedalPulse=cycle;
   s.pitch+=dt*s.pitchRate;
   // A photo finish opens the lens briefly to keep the other car visible.
   // A plain finish or distant opponent has no camera cut.
   const left=g.route.length-g.dist;
   let rival=null;
   if(left<72&&v>22){
     const consider=o=>{if(o&&!o.hidden&&Number.isFinite(o.x)&&Math.abs(o.z-g.dist)<11&&(!rival||Math.abs(o.z-g.dist)<Math.abs(rival.z-g.dist)))rival=o};
     consider(g.rival);for(const other of g.extraRivals||[])consider(other)
   }
   const chase=rival?unit((72-left)/45)*unit((11-Math.abs(rival.z-g.dist))/6):0;
   s.finish+=(chase-s.finish)*(1-Math.exp(-dt*9));
   const age=(g.time-s.cutTime)/.76;
   const fly=age>0&&age<1?Math.sin(Math.PI*age)**2*s.cutPower:0;
   const side=rival?Math.max(-.34,Math.min(.34,(rival.x-g.x)*.093))*s.finish:0;
   s.pan+=(side+s.cutDir*.14*fly-s.pan)*(1-Math.exp(-dt*13));
   s.stretch=.036*fly+.071*s.finish
 }
 const still={gain:0,pitch:0,heave:0,pan:0,zoom:0};
 function lens(g,cabin){
   if(calm()||g.photo?.gl)return still;
   const s=g.feel;
   if(!s||!Number.isFinite(s.stretch))return {gain:1,pitch:0,heave:0,pan:0,zoom:0};
   const gain=(settingsValue().motion==='cinema'?1.38:1)*(cabin?.76:1);
   return {gain:1,pitch:s.pitch*gain,heave:(s.heave+(s.pedalPulse||0))*gain,pan:s.pan*gain*(cabin?.45:1),
     zoom:Math.max(-.038,Math.min(.12,(s.pitch*1.38+s.stretch)*gain))}
 }
 // Lamp condition is coupled to existing cosmetic damage; no permanent
 // changes to the car, and a service instantly restores both reflectors.
 function lamp(g,side){
   const d=g.damage;if(!d)return 1;
   return 1-.69*unit(((d.front||0)*.68+((side<0?d.left:d.right)||0)*.64-12)/54)
 }
 let cloud,glint;
 function tyre(c,g,x,y,width,wet,detail){
   const state=g.feel;
   if(!state||calm()||width<8)return;
   const mix=wet?unit((g.v-24)/145)*.55+state.smoke*.35:state.smoke;
   if(mix<.045)return;
   if(!cloud)cloud=makeTile(80,80,b=>{
     const r=b.createRadialGradient(40,40,0,40,40,40);
     r.addColorStop(0,'#d1dbe3');r.addColorStop(.54,'#bac9d585');r.addColorStop(1,'#a6bac400');
     b.fillStyle=r;b.fillRect(0,0,80,80)
   });
   c.save();
   const n=detail?7:3;
   for(const side of [-1,1])for(let j=0;j<n;j++){
     const t=(j/n+g.time*1.66+.13*side+1)%1;
     const spread=.19+.62*t,size=spread*width;
     const px=x+width*(side*(.39+t*.21+.08*t*Math.sin(4.72*j+side))-.053*(g.vx||0)*t);
     const py=y+width*(t*(wet?.49:.36)-.042-(wet?.12:.30)*t*t);
     c.globalAlpha=unit(.39*mix*(1-t));
     c.drawImage(cloud,px-size/2,py-size*.45,size,size*(wet?.64:.9))
   }
   c.restore()
 }
 // Broken reflections from headlamps stretch toward the driver as the
 // road gets closer. Glints use world distance to stay put when stopped.
 function beams(c,g,project){
   if(!prefs.rain&&!g.night)return;
   if(!glint)glint=makeTile(56,144,b=>{
     const r=b.createLinearGradient(0,0,0,144);
     r.addColorStop(0,'#97b8dd00');r.addColorStop(.48,'#d7eeff');r.addColorStop(1,'#adc2e400');
     b.fillStyle=r;
     const rand=generator(937);
     for(let j=0;j<175;j++){const w=3+rand()*30;b.globalAlpha=.27+rand()*.45;b.fillRect(28-w/2+(rand()-.5)*16,rand()*144,w,.8+rand()*2.6)}
   });
   c.save();c.globalCompositeOperation='screen';
   const aim=(g.yaw||0)*.58+(g.steer||0)*.039;
   for(const side of [-1,1]){
     const power=lamp(g,side)*(prefs.rain?(g.night?.42:.23):.096);
     for(let k=Math.ceil((g.dist+4)/4);k<=(g.dist+27)/4;k++){
       const m=k*4-g.dist,a=project(k*4),b=project(k*4+4);
       const x=g.x+side*(.62+.033*m)+aim*m;
       if(Math.abs(x)>g.half-.35)continue;
       const w=(.84+m*.084)*a.u;
       c.globalAlpha=power*unit((27-m)/15)*unit((m-4)/5);
       c.drawImage(glint,a.x+x*a.u-w/2,b.y,w,Math.max(1,a.y-b.y))
     }
   }
   c.restore()
 }
 return {settings,set,calm,step,pass,lens,tyre,lamp,beams,pulse}
})();

;
/* highlights.js */
'use strict';
// Save a single short moment per local drive. Use the photo history, never
// capture pixels during the race and never record multiplayer participants.
const rushHighlights=(()=>{
 const runs=new WeakMap();
 let active=null;
 function state(run){
   let s=runs.get(run);
   if(!s){
     s={hits:run.hits,passes:run.passes,last:run.time,dist:run.dist};
     runs.set(run,s)
   }
   return s
 }
 function offer(run,s,label,score,side){
   if(run.inv||run.v<50||run.dist<36||score<=(s.best?.score||0)||score<=(s.pending?.score||0))return;
   s.pending={label,score,time:run.time,hits:run.hits,side:Math.sign(side)||1,speed:run.v}
 }
 function pass(run,other,clearance){
   if(run.multi||other.hit||run.v<65)return;
   offer(run,state(run),'Close pass',400+run.v-Math.max(0,clearance)*60,other.x-run.x)
 }
 function save(run,s,end){
   const p=s.pending;
   s.pending=null;
   if(!p||p.hits!==run.hits)return;
   const clip=driveMemory.clip(run,p.time-1.9,Math.min(end,p.time+1.05));
   if(clip)s.best={...p,clip}
 }
 function step(run){
   if(!run||run.multi||run.awaitThrottle||typeof driveMemory==='undefined')return;
   const s=state(run);
   if(s.pending?.hits!==run.hits)s.pending=null;
   if(run.hits>s.hits&&run.dist>36&&run.crashFX&&run.time-run.crashFX.t<.4){
     const score=720+run.crashFX.force*90;
     if(score>(s.best?.score||0))s.pending={label:'Impact replay',score,time:run.time,hits:run.hits,side:run.crashFX.zone==='left'?-1:1,speed:run.v}
   }
   s.hits=run.hits;
   if(run.passes>s.passes&&run.v>=80)offer(run,s,'Fast overtake',run.v,run.x>0?-1:1);
   if(run.rival&&!run.rival.ghost){
     const crossed=r=>!r.hidden&&!r.finishTime&&r.prevZ>s.dist&&r.z<=run.dist;
     const other=crossed(run.rival)?run.rival:run.extraRivals?.find(crossed);
     if(other)offer(run,s,'Rival overtake',280+run.v,other.x-run.x)
   }
   if(s.pending&&run.time>=s.pending.time+1.05)save(run,s,run.time);
   s.passes=run.passes;s.last=run.time;s.dist=run.dist
 }
 function select(run){
   if(!run||run.multi||typeof driveMemory==='undefined')return null;
   const s=runs.get(run);if(!s)return null;
   if(s.pending)save(run,s,s.last);
   if(run.dist<run.route.length-.01)return s.best;
   // Compare crossing positions, not adjusted finishing order. Red-light
   // penalties are applied to the score only, after the physical finish.
   const close=r=>r&&!r.hidden&&(r.finishTime?Math.abs(r.finishTime-s.last)<=.65:
     r.z>=run.route.length-12&&r.v>25);
   const rival=close(run.rival)?run.rival:run.extraRivals?.find(close);
   const delta=Number.isFinite(run.daily?.target)?Math.abs(s.last+run.hits*3+run.reds*5-run.daily.target):Infinity;
   if(!rival&&delta>.75&&s.best)return s.best;
   const clip=driveMemory.clip(run,s.last-2.75,s.last);
   if(!clip)return s.best;
   return {clip,label:rival?'Photo finish':delta<=.75?'Against the clock':'Finish line',
     speed:run.v,side:rival?Math.sign(rival.x-run.x)||1:1}
 }
 // Replay after the race using the existing renderer, with no second scene
 // or GPU context. Only the small results canvas is visible during playback.
 function paint(session,index){
   const {run,moment,canvas,bar}=session,source=moment.clip;
   const frame=source.at(run,index),p=index/(source.length-1);
   const gl=world.dataset.renderer==='webgl2',view=prefs.view;
   const ease=p*p*(3-2*p);
   frame.photo={gl,yaw:moment.side*(8+42*ease),elevation:.24-.11*ease,zoom:.81+.05*ease};
   try{
     prefs.view='chase';
     drawFrame(frame);
     const w=world.width,h=world.height,ctx=canvas.getContext('2d');
     const ratio=canvas.width/canvas.height;
     const orbit=world.dataset.renderer==='webgl2';
     const scale=orbit||session.calm?1:1+.08*ease;
     const sw=Math.min(w,h*ratio)/scale,sh=sw/ratio;
     // Keep the car and the lane alongside it visible in a portrait replay.
     const sx=(w-sw)*.5,sy=Math.min(h-sh,Math.max(0,h*(orbit?.52:.60)-sh/2));
     const copy=c=>ctx.drawImage(c,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
     if(orbit){copy($('#horizon3d'));copy($('#track3d'))}
     copy(world);
     bar.style.transform='scaleX('+p+')';
     session.index=index
   }finally{prefs.view=view}
 }
 function pause(s){
   if(s.id)cancelAnimationFrame(s.id);
   s.id=0;
   s.control.textContent=s.index===s.moment.clip.length-1?'Replay':s.index?'Resume':'Play';
   s.node.setAttribute('aria-label',s.control.textContent+' highlight · '+s.moment.label)
 }
 function stop(){
   const s=active;if(!s)return;
   active=null;pause(s);
   modal.classList.remove('showingReel');
   document.removeEventListener('visibilitychange',s.visibility);
   if(s.index>=0&&mode==='done'&&g===s.run&&!s.run.photo){
     // Put the finished view back for photo mode without stepping physics.
     try{drawFrame({...s.run})}catch{}
   }
 }
 function play(s){
   if(active!==s||s.id||document.hidden)return;
   const count=s.moment.clip.length;
   const offset=s.index<0||s.index===count-1?0:s.index;
   s.control.textContent='Pause';s.node.setAttribute('aria-label','Pause highlight · '+s.moment.label);
   let start;
   const next=now=>{
     if(active!==s)return;
     if(!s.node.isConnected||!modal.open||mode!=='done'||g!==s.run)return stop();
     if(document.hidden)return pause(s);
     start??=now;
     const index=Math.min(count-1,offset+Math.floor((now-start)/100));
     try{
       if(index!==s.index)paint(s,index)
     }catch{
       s.node.remove();stop();return
     }
     if(index===count-1)pause(s);
     else s.id=requestAnimationFrame(next)
   };
   s.id=requestAnimationFrame(next)
 }
 function mount(run,panel){
   stop();
   if(!/result$/i.test(panel)||!run||run.multi||typeof document==='undefined')return;
   const moment=select(run);if(!moment)return;
   const root=$('#modalInner'),score=root.querySelector('.cupFinish,.bigtime,.festResult,.arRecap')||root.querySelector('.sheet-head');
   if(!score)return;
   const node=document.createElement('button');
   node.className='rushReel';node.type='button';
   node.innerHTML='<canvas aria-hidden="true"></canvas><span class="reelTitle"></span><span class="reelSpeed"></span><span class="reelControl"></span><i></i>';
   // Race time and medal stay above the replay. Never steal keyboard focus.
   score.after(node);
   const canvas=node.querySelector('canvas');
   canvas.width=Math.min(900,Math.max(320,Math.round(node.clientWidth*1.65)));
   canvas.height=Math.max(140,Math.round(node.clientHeight*canvas.width/Math.max(1,node.clientWidth)));
   node.querySelector('.reelTitle').textContent=moment.label;
   node.querySelector('.reelSpeed').textContent=Math.round(moment.speed)+' km/h';
   const calm=typeof rushFeel!=='undefined'?rushFeel.calm():!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   const s=active={run,node,canvas,moment,calm,index:-1,control:node.querySelector('.reelControl'),bar:node.querySelector('i'),id:0};
   modal.classList.add('showingReel');
   node.addEventListener('click',e=>{e.stopPropagation();if(s.id)pause(s);else play(s)});
   s.visibility=()=>{if(document.hidden)pause(s)};
   document.addEventListener('visibilitychange',s.visibility);
   if(calm||document.hidden){
     try{paint(s,0);pause(s)}catch{node.remove();stop()}
   }else play(s)
 }
 return {pass,step,mount,stop,select}
})();

;
/* driver.js */
'use strict';
// Driver rewards use the selected save store.
const driverProfile=(()=>{
 const key='driver-v1',level=xp=>Math.min(50,1+Math.floor(xp/100));
 const num=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const nameOf=v=>typeof v==='string'?v.replace(/[^\p{L}\p{N}\p{M} ._-]/gu,'').trim().slice(0,18):'';
 const tagOf=v=>typeof v==='string'?v.toUpperCase().replace(/[^A-Z0-9 -]/g,'').trim().slice(0,10):'';
 const rewards=[[1,'Story garage','Audi A4, Jeep Compass diesel and Škoda Octavia'],[5,'Custom plates','Add a personal number plate'],[10,'Alloy wheels','Fit bronze or graphite alloys'],[15,'Club Stage 1','Unlock a quicker launch in Story Mode'],[20,'Garage studio','Change the garage lighting and interior'],[30,'Race liveries','Fit a signature racing stripe kit'],[50,'City Legend','Earn the gold driver badge']];
 const wheels=['Factory','Bronze','Graphite'],studios=['City','Ice blue','Sunset'],liveries=['Factory','Indigo','Citrus'];
 const colours=[null,['#172975','#36daf1','#e1fbff'],['#16221d','#d6ff32','#fc7750']];
 let unsaved=null;
 function read(){
   const d=unsaved||storage.get(key,{})||{},xp=num(d.xp),lv=level(xp);
   const preset=(v,min)=>lv>=min&&[1,2].includes(v)?v:0;
   return {name:nameOf(d.name)||'Driver',xp,lv,finishes:num(d.finishes),metres:num(d.metres),clean:num(d.clean),
     plate:lv>=5?tagOf(d.plate):'',rim:preset(d.rim,10),club:lv>=15&&d.club===true,studio:preset(d.studio,20),wrap:preset(d.wrap,30)}
 }
 function save(d){
   d.lv=level(d.xp);
   storage.set(key,d);
   const copy=storage.get(key,null);
   unsaved=copy&&JSON.stringify(copy)===JSON.stringify(d)?null:d;
 }
 function finish(run){
   if(run.driverGain||!Number.isFinite(run.time)||run.time<=0||!Number.isFinite(run.route?.length)||run.route.length<1)return;
   const d=read(),km=Math.min(4,Math.floor(run.route.length/1000)),clean=!run.hits&&!run.reds;
   const xp=30+10*km+(clean?20:0)+(run.arcade?Math.min(30,2*run.arcade.hits+3*run.arcade.perfect):0);
   run.driverGain={before:d.lv,xp,clean};
   if(typeof cityPassport!=='undefined'){
     run.passportRain=typeof prefs!=='undefined'&&!!prefs.rain;
     cityPassport.finish(run)
   }
   d.xp+=xp;d.finishes++;d.metres+=Math.round(run.route.length);if(clean)d.clean++;
   save(d)
 }
 function delivered(run){
   const gain=run.driverGain;
   if(!gain||gain.delivered||!run.mission||run.multi||run.daily||run.tharRun)return;
   gain.delivered=true;gain.xp+=30;
   const d=read();d.xp+=30;save(d)
 }
 function result(run){
   const gain=run?.driverGain;if(!gain)return '';
   const d=read(),unlock=rewards.find(([n])=>gain.before<n&&d.lv>=n);
   const award=unlock?'Unlocked · '+unlock[1]:d.lv>gain.before?'Level up':d.lv===50?'City Legend':(100-d.xp%100)+' XP to level '+(d.lv+1);
   return (run.passportNotice||'')+'<div class="dpAward"><b>+'+gain.xp+' XP</b><span>Lv '+d.lv+' · '+award+'</span></div>'
 }
 function sync(){
   if(typeof document==='undefined')return;
   const d=read();
   for(const e of document.querySelectorAll('[data-driver-level]')){
     e.textContent=d.lv===50?'★ Lv 50':'Lv '+d.lv;
     e.title=d.name+' · '+(d.lv===50?'City Legend':d.xp+' XP');
     e.classList.toggle('dpLegend',d.lv===50)
   }
   document.documentElement.dataset.studio=String(d.studio);
   // Garage and welcome use different sizes and object-fit boxes.
   for(const img of document.querySelectorAll('#heroCar,.startMotor img'))skinFront(img,d)
 }
 const identity=d=>d.lv===50?'City Legend':d.lv>=30?'Street ace':d.lv>=15?'Club driver':d.lv>=5?'City regular':'Rookie';
 function card(d){
   const next=rewards.find(([n])=>n>d.lv);
   return '<section class="dpCard '+(d.lv===50?'dpLegend':'')+'"><div class="dpRank"><b>'+d.lv+'</b><small>LEVEL</small></div>'+
    '<div class="dpMeter"><strong>'+d.name+'</strong><div>'+identity(d)+' · '+d.xp.toLocaleString('en-IN')+' XP</div>'+
    '<div class="dpBar"><i style="width:'+(d.lv===50?100:d.xp%100)+'%"></i></div><div>'+(next?(100-d.xp%100)+' XP to level '+(d.lv+1)+' · '+next[1]+' at '+next[0]:'All rewards unlocked')+'</div></div></section>'
 }
 function progress(d){
   return '<div class="dpStats">'+[['Finishes',d.finishes],['Clean runs',d.clean],['Kilometres',Math.round(d.metres/100)/10]].map(([label,n])=>'<span><b>'+n.toLocaleString('en-IN')+'</b>'+label+'</span>').join('')+'</div>'+
     '<p class="dpCopy">Earn 30 XP per finish, 10 per full kilometre up to 40, 20 for no hits or red lights, and 30 for a successful delivery. Gate Rush adds 2 XP per gate and 3 per perfect boost, up to 30 extra XP.</p>'+
     '<ol class="dpRoad">'+rewards.map(([n,title,desc])=>'<li class="'+(d.lv>=n?'earned':'')+'"><span>'+n+'</span><div><b>'+title+'</b><small>'+desc+'</small></div><em>'+(d.lv>=n?'✓':((n-1)*100-d.xp).toLocaleString('en-IN')+' XP')+'</em></li>').join('')+'</ol>'
 }
 function field(d,n,title,body){
   return '<div class="dpField"><strong>'+title+'</strong>'+(d.lv>=n?body:'<span>Level '+n+'</span>')+'</div>'
 }
 function select(name,options,value){
   return '<select id="dp'+name+'" aria-label="'+name+'">'+options.map((option,i)=>'<option value="'+i+'"'+(i===value?' selected':'')+'>'+option+'</option>').join('')+'</select>'
 }
 function editor(d){
   const c=cars[ci];
   return '<div id="dpPreview"><img id="dpCar" src="art/'+(c.sprite||c.id)+'.webp" alt="'+c.name+' preview"></div>'+
    field(d,1,'Driver name','<input aria-label="Driver name" autocomplete="off" id="dpName" maxlength="18" value="'+d.name+'">')+
    field(d,5,'Plate','<input aria-label="Custom number plate" autocomplete="off" id="dpPlate" maxlength="10" placeholder="Factory" value="'+d.plate+'">')+
    field(d,10,'Wheels',select('Wheels',wheels,d.rim))+
    field(d,15,'Story tune',select('Tune',['Garage setup','Club Stage 1'],+d.club))+
    field(d,20,'Garage',select('Garage',studios,d.studio))+
    field(d,30,'Livery',select('Livery',liveries,d.wrap))+
    (d.lv>=15?'<p class="dpCopy">Club Stage 1 uses the Sport map with 4% more acceleration in Story Mode. Stage 2 and competitive setups stay unchanged.</p>':'')+
    '<p class="dpCopy">Your look applies to all cars. Use a fictional plate with letters, numbers, spaces or dashes. Clear it to restore the factory plate.</p>'+
    btn('driverSave','Save changes',true)
 }
 function form(d){
   const val=id=>$('#dp'+id)?.value;
   d.name=nameOf(val('Name'))||'Driver';
   if(d.lv>=5)d.plate=tagOf(val('Plate'));
   const pick=id=>[1,2].includes(+val(id))?+val(id):0;
   if(d.lv>=10)d.rim=pick('Wheels');
   if(d.lv>=15)d.club=pick('Tune')===1;
   if(d.lv>=20)d.studio=pick('Garage');
   if(d.lv>=30)d.wrap=pick('Livery');
   return d
 }
 function open(edit=false,saved=false){
   if(mode!=='home')return;
   const d=read();
   panel='driver';
   sheet('Driver profile',card(d)+
    '<div class="dpTabs"><button data-cmd="driver" aria-pressed="'+!edit+'">Progress</button><button data-cmd="driverEdit" aria-pressed="'+edit+'">Customise</button></div>'+
    (typeof rushCloud!=='undefined'?rushCloud.panel():'<p class="dpCopy" role="status">'+(unsaved?'Storage unavailable. Progress lasts until this tab closes.':saved?'Saved to this browser.':'Progress stays in this browser.')+'</p>')+
    (edit?editor(d):(typeof cityPassport!=='undefined'?cityPassport.summary():'')+progress(d))+btn('close',edit?'Cancel':'Done'));
   if(edit){
     const preview=()=>{
       const now=form(read());
       $('#dpPreview').dataset.studio=now.studio;
       skinFront($('#dpCar'),now)
     };
     $('#modalInner').querySelectorAll('.dpField input,.dpField select').forEach(el=>el.addEventListener('input',preview));
     preview()
   }
 }
 function action(cmd){
   if(cmd==='driver'){open();return true}
   if(panel!=='driver'||mode!=='home')return false;
   if(cmd==='driverEdit'){open(true);return true}
   if(cmd==='driverSave'&&$('#dpName')){save(form(read()));sync();open(false,true);return true}
   return false
 }
 // Pixel landmarks for each local car asset. Separate plate, wheel and door
 // coordinates preserve the perspective and badge positions of each model.
 // Front plate x/y/w/h, front and rear wheel cx/cy/rx/ry, door y, rear plate, rear glass sill.
 const fit={
   a4:[[70,227,106,40],[428,278,38,80],[718,253,21,61],221,[203,204,179,40],108],
   a6:[[70,225,100,45],[467,266,44,78],[812,244,24,59],221,[220,251,168,40],142],
   q3:[[71,265,98,48],[447,319,42,78],[792,298,28,64],259,[215,267,175,44],178],
   q5:[[76,260,102,46],[466,304,43,81],[801,282,26,65],254,[214,269,162,40],174],
   q7:[[79,322,127,43],[560,385,51,87],[1022,355,34,69],304,[207,233,171,39],151],
   q7old:[[68,247,95,40],[461,324,50,84],[867,308,29,64],263,[192,196,143,33],133],
   bmw:[[63,208,101,33],[414,249,43,77],[712,231,21,57],191,[231,243,153,46],145],
   merc:[[74,262,112,35],[453,284,48,81],[872,270,31,68],227,[188,164,147,32],99],
   compass:[[75,348,137,50],[538,445,54,90],[937,376,34,73],308,[207,239,181,46],173],
   octavia:[[86,314,149,43],[561,372,55,95],[942,325,30,75],282,[195,211,200,46],129],
   rapid:[[75,392,161,50],[574,459,52,88],[926,375,24,62],345,[194,245,204,49],157],
   city:[[80,362,125,46],[523,420,51,86],[918,353,27,65],302,[210,226,175,50],129],
   macan:[[112,364,148,43],[583,406,50,98],[939,362,29,81],279,[201,317,186,46],133],
   cayenne:[[111,389,151,44],[589,420,60,95],[956,387,29,73],280,[203,225,186,46],139]
 };
 function plate(c,label,[x,y,w,h]){
   c.save();c.translate(x,y);c.fillStyle='#101722';c.fillRect(0,0,w,h);
   c.fillStyle='#edf2f4';c.fillRect(w*.017,h*.068,w*.966,h*.864);
   c.fillStyle='#1458a1';c.fillRect(w*.017,h*.068,w*.08,h*.864);
   c.fillStyle='#141825';c.font='900 '+h*.69+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText(label,w*.54,h*.55,w*.84);c.restore()
 }
 function alloy(c,finish,[x,y,w,h]){
   c.save();c.translate(x,y);c.scale(w/100,h/100);
   const tone=c.createLinearGradient(0,-95,0,95);
   const metal=finish===1?['#ffdb92','#8a5824','#cf975a','#f7d389']:['#bac9df','#343a40','#647489','#18202b'];
   metal.forEach((hex,i)=>tone.addColorStop(i/3,hex));
   function ring(r,sh){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=sh;c.fill()}
   c.globalAlpha=.96;ring(100,tone);ring(94,'#101319');ring(65,'#3e4041');ring(53,'#242930');
   c.fillStyle='#ac1e13';c.fillRect(38,-31,25,58);
   const n=finish===1?6:9;
   c.fillStyle=tone;
   for(let i=0;i<n;i++){
     c.rotate(Math.PI*2/n);c.beginPath();c.moveTo(-9,7);c.lineTo(-13,94);
     c.lineTo(1,97);c.lineTo(10,6);c.fill()
   }
   ring(19,tone);ring(12,'#111820');ring(5,tone);c.restore()
 }
 function stripe(c,wrap,x,y,width,height,skew){
   c.save();c.translate(x,y);c.transform(1,skew,0,1,0,0);c.globalAlpha=.9;
   const [base,accent,trim]=colours[wrap];
   c.fillStyle=base;c.fillRect(0,0,width,height);
   c.fillStyle=accent;c.fillRect(0,height*.18,width,height*.36);
   c.fillStyle=trim;c.fillRect(0,height*.68,width,height*.1);
   c.restore()
 }
 function skinFront(img,d){
   const matches=img.getAttribute('src')?.match(/art\/([a-z0-9]+)\.webp/);
   const k=matches?.[1],spec=fit[k],target=img.parentElement;
   if(!target)return;
   const old=target.querySelector('.dpPaint');
   const id=[k,d.plate,d.rim,d.wrap].join('/');
   if(img._driverKey===id&&old)return;
   img._driverKey=id;
   old?.remove();
   if(!spec||(!d.plate&&!d.rim&&!d.wrap))return;
   const paint=()=>{
     if(!img.isConnected||img._driverKey!==id||!img.naturalWidth||target.querySelector('.dpPaint'))return;
     const canvas=document.createElement('canvas');
     canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
     canvas.className='dpPaint';canvas.setAttribute('aria-hidden','true');
     const c=canvas.getContext('2d');if(!c)return;
     const [box,a,b,y]=spec;
     if(d.plate)plate(c,d.plate,box);
     if(d.rim){alloy(c,d.rim,a);alloy(c,d.rim,b)}
     if(d.wrap){
       const l=a[0]+a[2]*1.53,r=b[0]-b[2]*1.87;
       stripe(c,d.wrap,l,y,r-l,canvas.height*.081,-.151);
     }
     img.after(canvas)
   };
   if(img.complete)paint();else img.addEventListener('load',paint,{once:true})
 }
 // Make a private rear texture once at the start, leaving the common asset
 // untouched for AI cars, other players, garage thumbnails and future races.
 function rear(run,d){
   const k=run.car.sprite||run.car.id,s=fit[k],img=run.sprite;
   if(!s||!img||(!d.plate&&!d.wrap))return;
   const paint=()=>{
     if(!img.naturalWidth||run.sprite!==img)return;
     const canvas=document.createElement('canvas');
     canvas.width=canvas.naturalWidth=img.naturalWidth;
     canvas.height=canvas.naturalHeight=img.naturalHeight;canvas.complete=true;
     const c=canvas.getContext('2d');if(!c)return;
     c.drawImage(img,0,0);
     const [,,,,box,glass]=s;
     if(d.wrap){
       // A pair of asymmetric stripes across the boot, inset from the rear light units.
       const w=canvas.width,h=canvas.height;
       c.save();c.globalCompositeOperation='source-atop';
       c.translate(.62*w,glass+2);c.rotate(Math.PI*.5);
       stripe(c,d.wrap,0,0,box[1]-glass-3,.068*w,0);c.restore();
       stripe(c,d.wrap,w*.29,box[1]+box[3]+h*.02,w*.42,h*.026,0)
     }
     if(d.plate)plate(c,d.plate,box);
     run.sprite=canvas;run.repaint=true
   };
   if(img.naturalWidth)paint();else img.addEventListener('load',paint,{once:true})
 }
 function bind(run){
   const d=read();
   if(d.club&&run.mission&&!run.daily&&!run.multi&&!run.tharRun&&run.stats?.map?.stage!==2&&
     typeof career!=='undefined'&&career.owns(run.car)){
     const sport=specs(run.car,1);
     run.stats={...sport,accel:sport.accel*1.04,map:{...sport.map,brand:'Club',kind:'club'}};
     run.clubTune=true
   }
   if(typeof cityPassport!=='undefined'){
     const trim=cityPassport.read().plate;
     if(trim!=='factory'){
       run.vanity=trim;
       run.vanityBox=fit[run.car.sprite||run.car.id]?.[4]
     }
   }
   rear(run,d)
 }
 function model(root){
   const d=read();if(!d.rim&&!d.wrap&&!d.plate)return;
   const seen=new Set();
   root.traverse(node=>{
     const m=node.material;if(!m||seen.has(m))return;
     seen.add(m);
     if(d.plate&&m.name==='Registration'&&m.map?.image?.getContext){
       const img=m.map.image,c=img.getContext('2d');
       if(c){plate(c,d.plate,[0,0,img.width,img.height]);m.map.needsUpdate=true}
     }
     if(d.wrap&&m.name==='Pearl lacquer')m.color.set(colours[d.wrap][1]);
     if(d.rim&&m.name==='Rolling assembly'){
       const attr=node.geometry?.attributes,vertices=attr?.position,tint=attr?.color;
       if(!vertices||!tint)return;
       const rgb=d.rim===1?[.93,.46,.16]:[.14,.18,.26];
       for(let i=0;i<vertices.count;i++){
         const r=Math.hypot(vertices.getY(i),vertices.getZ(i));
         if(r<.23&&r>.034&&vertices.getX(i)>.105)tint.setXYZ(i,...rgb)
       }
       tint.needsUpdate=true
     }
   })
 }
 return {open,read,action,finish,delivered,result,sync,bind,model}
})();

;
/* leagues.js */
'use strict';
// Joining consents to sharing subsequent City Cup results with the active
// league only. Neither existing bests nor private ghost recordings are sent.
const officeLeague=(()=>{
 const key='officeLeague1',cities=['Bengaluru','Kolkata','Delhi'];
 const endpoint=(location.hostname==='rajarshichakraborti.github.io'?'https://ring-rush-india.raj-chakraborti.chatgpt.site':'')+'/api/leagues';
 const hex=v=>typeof v==='string'&&/^[0-9a-f]{32}$/.test(v);
 const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const stamp=w=>new Date(Date.UTC(2026,11,14)+w*604800000).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
 const time=cs=>raceTime(cs/100+.00001);
 const validated=d=>{
   if(!d||!hex(d.invite)||!hex(d.token))return null;
   const pending=Array.isArray(d.pending)?d.pending.slice(0,3).filter(s=>s&&Number.isInteger(s.week)&&[0,1,2].includes(s.stage)&&Number.isSafeInteger(s.cs)&&s.cs>0).map(({stage,week,metres,cs,hits,reds})=>({stage,week,metres,cs,hits,reds})):[];
   return {...d,pending}
 };
 const read=()=>validated(storage.get(key,null));
 // Only the active membership is used by finish()/flush(). Inactive groups
 // retain their own unsent scores, never those of another membership.
 const groupKey='officeLeagueGroups1';
 function groups(){
   const active=read(),saved=storage.get(groupKey,[]);
   const list=Array.isArray(saved)?saved.map(validated).filter(Boolean):[];
   return list.filter((m,i)=>m.invite!==active?.invite&&list.findIndex(g=>g.invite===m.invite)===i).slice(0,5)
 }
 function shortcuts(){
   const list=groups();
   if(!list.length)return '';
   return '<div class="leagueGroups"><b>My groups</b>'+list.map((g,i)=>btn('lgUse'+i,esc(g.title)+' · '+esc(g.name))).join('')+
     '<p>Switch to share future City Cup times with that group only. Each group keeps its own standings.</p></div>'
 }
 function switchGroup(next){
   if(busy)return;
   const m=read(),saved=groups();
   if(m){
     if(!next&&saved.length>=4)return status('Five groups saved. Leave one to add a new group.');
     storage.set(groupKey,[m,...saved]);
     const copy=storage.get(groupKey,null);
     if(!Array.isArray(copy)||copy[0]?.token!==m.token)return status('Allow browser storage before switching groups.');
   }
   storage.set(key,next);
   if((read()?.token||null)!==(next?.token||null))return status('Could not switch groups. Check browser storage.');
   if(next)storage.set(groupKey,groups());
   draft=null;lastMessage='';
   if(next){invite='';clearLink();board(next)}
   else{if(invite===m?.invite)invite='';landing(!!invite)}
 }
 let epoch=0,poll=null,invite='',draft=null,busy=false,lastMessage='',flushing=false;
 function status(text){const node=$('#leagueStatus');if(node)node.textContent=text}
 function stop(){clearTimeout(poll);epoch++;busy=false}
 function clearLink(){
   const q=new URL(location.href).searchParams;
   if(q.has('league')||q.get('play')==='league')history.replaceState(null,'',location.pathname)
 }
 function close(){stop();clearLink();invite='';draft=null;dismiss();welcome.show(true)}
 async function call(op,member,extra={}){
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8500);
   try{
     const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,invite:member.invite,token:member.token,...extra}),cache:'no-store',credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'no-referrer',keepalive:op==='score',signal:ctl.signal});
     const body=await res.json();
     if(!res.ok)throw Object.assign(Error(body.error||'Please try again shortly.'),{status:res.status});
     return body
   }finally{clearTimeout(timer)}
 }
 const error=e=>e.status?e.message:'Connection interrupted. Try again when online.';
 // Most cities finished first, then lowest combined time. Equal totals share rank.
 function ranked(d,w){
   const rows=d.members.map(p=>{
     const scores=p.weeks[w]||[0,0,0];
     return {...p,scores,count:scores.filter(Boolean).length,total:scores.reduce((a,b)=>a+b,0)}
   }).sort((a,b)=>b.count-a.count||a.total-b.total||a.seat-b.seat);
   rows.forEach((r,i)=>{const prev=rows[i-1];r.rank=prev&&r.total===prev.total&&r.count===prev.count?prev.rank:i+1});
   return rows
 }
 function champions(d){
   const list=[];
   for(let n=1;n<=8;n++){
     const winners=ranked(d,d.week-n).filter(p=>p.count===3&&p.rank===1);
     if(winners.length)list.push('<div class="lgPair"><span>'+stamp(d.week-n)+'</span><b>'+winners.map(p=>esc(p.name)).join(' &amp; ')+'</b><span>'+time(winners[0].total)+'</span></div>')
   }
   return list.join('')||'<p>Winners appear here on Monday. Finish all three cities to qualify.</p>'
 }
 function rivals(d){
   const me=d.members.find(p=>p.seat===d.me);
   const rows=d.members.filter(p=>p!==me).map(p=>{
     let wins=0,losses=0,ties=0;
     for(let w=d.week-8;w<=d.week;w++){
       const mine=me.weeks[w],theirs=p.weeks[w];
       if(mine&&theirs)mine.forEach((v,i)=>{if(v&&theirs[i]){if(v<theirs[i])wins++;else if(v===theirs[i])ties++;else losses++}})
     }
     return '<div class="lgPair"><b>'+esc(p.name)+'</b><span>'+wins+' W · '+losses+' L · '+ties+' D</span></div>'
   });
   return rows.length?'<p>Your stage wins, losses and draws on cities both of you finished this week and in the previous eight weeks.</p>'+rows.join(''):'<p>Invite a colleague to start a rivalry.</p>'
 }
 // Suggest the next unfinished city first, then the narrowest gap to
 // another driver. Only a city index crosses into the public Cup.
 function challenge(rows,me){
   const choices=cities.map((city,i)=>{
     const my=me.scores[i],opponents=rows.filter(p=>p.seat!==me.seat&&p.scores[i]&&(!my||p.scores[i]<=my));
     if(!opponents.length)return null;
     const rival=opponents.sort((a,b)=>my?b.scores[i]-a.scores[i]:a.scores[i]-b.scores[i])[0];
     return {city,i,rival,my,target:rival.scores[i]}
   }).filter(Boolean);
   const next=choices.find(c=>!c.my)||(me.count===3&&choices.sort((a,b)=>(a.my-a.target)-(b.my-b.target))[0]);
   if(!next)return '';
   const {city,i,rival,my,target}=next;
   const gap=!my?'Time to beat':my===target?'Tied':((my-target)/100).toFixed(2)+'s behind';
   return '<button class="lgChase" data-cmd="lgChase'+i+'"><span><b>Chase '+esc(rival.name)+' · '+city+'</b><small>'+gap+' · '+time(target)+'</small></span>'+icon('next')+'</button>'
 }
 function standings(d){
   const rows=ranked(d,d.week),me=rows.find(r=>r.seat===d.me);
   const leaders=cities.map((_,i)=>Math.min(...rows.map(r=>r.scores[i]||Infinity)));
   const title=me.count?me.count===3?'#'+me.rank+' · '+time(me.total):me.count+' of 3 complete':'Set your first time';
   return '<div class="lgHero">'+icon('trophy')+'<div><small>Week of '+stamp(d.week)+' · '+rows.length+' / 16 drivers</small><b>'+title+'</b></div></div>'+
     challenge(rows,me)+'<div class="lgStanding" aria-label="Weekly standings">'+rows.map(r=>
       '<div class="lgDriver'+(r.seat===d.me?' mine':'')+'"><div><strong>'+(r.count?'#'+r.rank:'–')+'</strong><b>'+esc(r.name)+(r.seat===d.me?' · You':'')+'</b><em>'+(r.count===3?time(r.total):r.count+' / 3')+'</em></div>'+
       '<div class="lgTimes">'+r.scores.map((t,i)=>'<span'+(leaders[i]===t?' class="lgFast"':'')+'>'+cities[i]+'<b>'+(t?time(t):'—')+'</b></span>').join('')+'</div></div>').join('')+'</div>'
 }
 function refresh(d){
   if(panel!=='league'||!$('#leagueScores'))return;
   const sig=d.week+'-'+d.revision;
   if($('#leagueScores').dataset.revision!==sig){
     $('#leagueScores').dataset.revision=sig;
     $('#leagueScores').innerHTML=standings(d);
     $('#leagueRivals').innerHTML=rivals(d);
     $('#leagueTitles').innerHTML=champions(d)
   }
 }
 function landing(join=false){
   stop();panel='league';
   const m=read();
   if(m)return board(m);
   sheet(join?'Join league':'Office league',
     '<div class="lgBanner"><b>Three cities. One champion.</b><span>Race your colleagues on your own schedule.</span></div>'+
     shortcuts()+
     (join?'<label class="lgField">Invite link or code<input id="leagueInvite" autocomplete="off" maxlength="512" spellcheck="false" placeholder="Paste the private link" value="'+esc(invite)+'"></label>':
       '<label class="lgField">League name<input id="leagueTitle" maxlength="28" placeholder="Friday Drivers" autocomplete="off"></label>')+
     '<label class="lgField">Your nickname<input id="leagueAlias" maxlength="18" placeholder="Driver name" autocomplete="off"></label>'+
     '<p>Anyone with the link can join. Up to 16 drivers can see your nickname and future City Cup bests. No live location or replays are shared.</p>'+
     '<p class="note">Your membership is saved in this browser. Leaving deletes your league results. You can save five groups. Only one shares new times at a time.</p>'+
     '<div role="status" id="leagueStatus"></div>'+
     btn(join?'lgJoin':'lgCreate',join?'Join & share future times':'Create & share future times',true)+
     btn(join?'lgNew':'lgCode',join?'Create a league':'I have an invite'))
 }
 function parse(v){
   if(hex(v))return v;
   try{const s=new URL(v).searchParams.get('league');return hex(s)?s:''}catch{return ''}
 }
 async function enter(join){
   if(busy||read())return;
   const name=$('#leagueAlias').value.trim(),title=join?'':$('#leagueTitle').value.trim();
   const id=join?parse($('#leagueInvite').value.trim()):'';
   if(join&&!id)return status('Paste the full invitation link or code.');
   const existing=groups().find(g=>g.invite===id);
   if(existing)return switchGroup(existing);
   if(groups().length>=5)return status('Switch to a group and leave it before adding a sixth.');
   if(!name||(!join&&!title))return status('Fill in both fields to continue.');
   // A retried request reuses the same secrets in case the reply was lost.
   if(!draft||draft.id!==id)draft={id,invite:id||secret(),token:secret()};
   const check=Date.now();storage.set('leagueWriteCheck',check);
   if(storage.get('leagueWriteCheck','')!==check)return status('Allow browser storage to save your league membership.');
   const joining=draft,ticket=epoch;busy=true;status('Connecting…');
   try{
     const d=await call(join?'join':'create',joining,{name,title});
     const member={invite:joining.invite,token:joining.token,title:d.title,name:d.members.find(p=>p.seat===d.me).name,pending:[]};
     if(ticket!==epoch||panel!=='league'||read()){void call('leave',member).catch(()=>{});return}
     storage.set(key,member);
     if(read()?.token!==member.token){void call('leave',member).catch(()=>{});return status('Enable browser storage and try again.')}
     draft=null;invite='';clearLink();board(member,d)
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function board(m,data){
   stop();panel='league';
   const other=invite&&invite!==m.invite;
   sheet(esc(m.title),
     (other?'<p>You have an invite to another league.</p>'+btn('lgAdd','Save this group & open invite'):'')+
     '<div id="leagueScores"></div><div id="leagueStatus" role="status"></div>'+
     btn('lgRace',icon('flag')+'Race City Cup',true)+
     '<div class="lgButtons">'+btn('lgInvite',icon('linkIcon')+'Invite')+btn('lgLive','Live room')+'</div>'+
     '<input id="lgCopy" hidden readonly aria-label="League invite">'+
     '<p>Lowest three-city total wins on Monday at 00:00 IST. Green times lead each stage. Only the best run per city counts.</p>'+
     '<details><summary>Switch or add a group</summary>'+shortcuts()+
       (other?'':btn('lgAdd','Save & add another group'))+'<p class="note">Adding a group pauses sharing here. You can switch back on this device.</p></details>'+
     '<details><summary>Head-to-head</summary><div id="leagueRivals"></div></details>'+
     '<details><summary>Weekly champions</summary><div id="leagueTitles"></div></details>'+
     '<p class="note">New City Cup times sync automatically. Live races are separate. Boards show this week and eight previous weeks. Times are player-reported.</p>'+
     '<div class="lgButtons">'+btn('lgRefresh','Refresh')+btn('lgLeave','Leave league')+'</div>');
   const ticket=epoch;
   async function update(first){
     if(ticket!==epoch||panel!=='league'||read()?.token!==m.token)return;
     if(!document.hidden){
       try{
         const d=first||await call('read',m);
         if(ticket!==epoch||panel!=='league')return;
         refresh(d);status(read()?.pending?.length?'Time queued · retrying…':'Live standings · refreshes every 12s');
         void flush()
       }catch(e){if(ticket===epoch)status(error(e))}
     }
     if(ticket===epoch&&panel==='league')poll=setTimeout(()=>update(),12000)
   }
   status('Loading standings…');void update(data)
 }
 function open(){
   if(mode!=='home')return;
   const m=read();
   if(m)board(m);else landing(!!invite)
 }
 function boot(params){
   invite=parse(params.get('league')||'');
   if(!invite){landing(true);status('Incomplete link. Paste the private invitation.');return}
   open()
 }
 async function share(m){
   const url=new URL(location.pathname,location.href);url.searchParams.set('league',m.invite);
   if(navigator.share)try{await navigator.share({title:'Highway Rush · Office league',text:'Race in my private City Cup league.',url:url.href});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url.href);status('Private link copied. Anyone with the link can join.')}
   catch{const field=$('#lgCopy');if(!field)return;field.hidden=false;field.value=url.href;field.focus();field.select();status('Copy the selected invitation link.')}
 }
 function leavePrompt(m){
   stop();
   sheet('Leave league?', '<p>Delete your nickname and all your scores from '+esc(m.title)+'? Other drivers will no longer see your entries. You’ll need an invite to rejoin.</p><div role="status" id="leagueStatus"></div>'+btn('lgRefresh','Stay in league',true)+btn('lgDelete','Leave & delete my scores'))
 }
 async function leave(m){
   if(busy)return;busy=true;const ticket=epoch;
   try{
     try{await call('leave',m)}catch(e){if(e.status!==403&&e.status!==404)throw e}
     storage.set(groupKey,groups().filter(g=>g.token!==m.token));
     if(read()?.token===m.token)storage.set(key,null);
     if(ticket!==epoch||panel!=='league')return;
     if(invite===m.invite)invite='';
     clearLink();open()
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function report(msg){
   lastMessage=msg;
   const note=$('#lgResult');if(note)note.textContent=msg
 }
 // Keep at most one best pending score per stage. A slower retry cannot
 // erase a faster result, even if the network replies arrive out of order.
 async function flush(){
   if(flushing)return;
   flushing=true;
   try{
     for(let i=0;i<6;i++){
       const m=read(),score=m?.pending?.[0];if(!score)return;
       let data;
       try{
         data=await call('score',m,score);
       }catch(e){
         if(![400,403,404,409].includes(e.status)){report('League time queued · open League to retry');return}
         report(error(e))
       }
       const latest=read();
       if(latest?.token!==m.token)return;
       latest.pending=latest.pending.filter(s=>s.week!==score.week||s.stage!==score.stage||s.cs<score.cs);
       storage.set(key,latest);
       if(data){
         const me=ranked(data,data.week).find(p=>p.seat===data.me);
         report(data.title+' · #'+me.rank+' of '+data.members.length+' · '+me.count+'/3 cities');
         refresh(data);if(panel==='league'&&!latest.pending.length)status('Live standings · refreshes every 12s')
       }
     }
   }finally{flushing=false}
 }
 function finish(run){
   lastMessage='';
   const d=run.daily,m=read();
   if(!m||!d?.cup||d.week!==cityCup.weekAt())return;
   const encoded=ghostTape.encode(run),tape=ghostTape.decode(encoded,run.route.length);
   const cs=Math.round(100*(tape?.total??(run.time+run.hits*3+run.reds*5)));
   const score={stage:d.k,week:d.week,metres:run.route.length,cs,hits:run.hits,reds:run.reds};
   const pending=m.pending;
   const same=pending.find(s=>s.week===score.week&&s.stage===score.stage);
   m.pending=pending.filter(s=>s.week===score.week&&s.stage!==score.stage);
   m.pending.push(same&&same.cs<cs?same:score);storage.set(key,m);
   report('Updating league…');void flush()
 }
 function result(){
   return lastMessage?'<button class="lgResult" data-cmd="lgStandings">'+icon('trophy')+'<b id="lgResult">'+esc(lastMessage)+'</b>'+icon('next')+'</button>':''
 }
 function action(cmd){
   if(cmd==='league'){open();return true}
   if(cmd==='lgStandings'&&panel==='cupResult'){quit();open();return true}
   if(panel!=='league')return false;
   const m=read();
   if(cmd==='close')close();
   else if(cmd==='lgAdd'&&m)switchGroup(null);
   else if(/^lgUse[0-4]$/.test(cmd)){const next=groups()[Number(cmd.at(-1))];if(next)switchGroup(next)}
   else if(cmd==='lgCode')landing(true);
   else if(cmd==='lgNew')landing();
   else if(cmd==='lgCreate'||cmd==='lgJoin')void enter(cmd==='lgJoin');
   else if(cmd==='lgRefresh')open();
   else if(cmd==='lgInvite'&&m)void share(m);
   else if(cmd==='lgLeave'&&m)leavePrompt(m);
   else if(cmd==='lgDelete'&&m)void leave(m);
   else if(cmd==='lgRace'||cmd==='lgLive'||/^lgChase[0-2]$/.test(cmd)){
     stop();clearLink();invite='';dismiss();
     if(cmd!=='lgLive'){cityCup.open();if(cmd.startsWith('lgChase'))cityCup.action('cupPick'+cmd.at(-1))}
     else{$('#welcome').hidden=true;$('#home').hidden=false;grid.show(true)}
   }else return false;
   return true
 }
 if(typeof window!=='undefined')window.addEventListener('online',()=>void flush());
 return {open,action,finish,result,boot,close}
})();

;
/* festival.js */
'use strict';
// A weekly featured event and three permanent city chapters. Event loaners
// share the challenge road physics but never submit to the daily leaderboard.
const festival=(()=>{
 const groups=['Season','Bengaluru','Kolkata','Delhi'];
 const card=(id,name,city,photo,story,legs)=>({id,name,city,photo,story,legs});
 const leg=(road,from,to,model,hour,target,extra={})=>({road,from,to,model,hour,target,rain:0,density:'normal',...extra});
 const catalog=[
  card('monsoon','Monsoon Madness',0,'monsoon','Take the KR Puram crossing in the rain. Leave room to brake on the wet approach.',[
   leg('bridge',0,4,'q5',17,123,{rain:1,hits:1})]),
  card('budget','₹15 Lakh Garage',0,'blr','Pick any loaner up to ₹15 lakh at its in-game price. Beat the clock on ORR South. Your wallet stays untouched.',[
   leg('south',0,5,'a4',15,112)]),
  card('airport','Airport Emergency',0,'departures','Your passenger is late for a flight. Clear the toll and brake before the Terminal 2 drop-off.',[
   leg('airport',9,14,'merc',10,107,{arrival:50})]),
  card('sunday','Sunday Morning Runs',0,'mysuru','Meet the group on Nandi Hills Road at sunrise. Keep the Porsche free of scratches.',[
   leg('satellite',2,5,'macan',6,125,{hits:0,density:'light'})]),
  card('roadtrip','The Great Indian Road Trip',0,'night','One Jeep. Three cities. Finish each stage to open the next city. Come back between legs without losing your place.',[
   leg('cooke',0,4,'compass',7,130,{density:'light'}),
   leg('kol-newtown',0,3,'compass',16,158,{rain:1}),
   leg('ring-del',3,8,'compass',21,122,{hits:1})]),
  card('silk','Silk Board Survival',1,'blr','Keep the morning commute clean from Bellandur to Silk Board. Watch for vehicles pulling into your lane.',[
   leg('east',7,11,'rapid',9,95,{hits:0})]),
  card('nice','NICE Road Sprint',1,'sky2','Pass three vehicles cleanly on the three-lane bypass. A car you hit will not count.',[
   leg('nice',0,3,'bmw',17,119,{passes:3})]),
  card('tech','Tech Park Pickup',1,'spot','Collect your colleagues at Manyata Tech Park, then make the Hennur morning shift.',[
   leg('north',0,6,'city',8,139,{gates:[3],speed:30,arrival:45})]),
  card('howrah','Howrah Bridge Dash',2,'kolkata-city','Beat the morning rush from Howrah Station to B.B.D. Bagh. Find space between the taxis and buses.',[
   leg('kol-howrah',0,4,'octavia',8,110,{hits:1})]),
  card('salt','Salt Lake Dispatch',2,'sky1','Deliver two parcels on the way to Sector V. Slow at City Centre and Karunamoyee to hand them over.',[
   leg('kol-saltlake',1,5,'compasspetrol',15,168,{gates:[1,3],speed:35})]),
  card('puja','Durga Puja Express',2,'night','Bring flowers to the Shobhabazar and Girish Park pandals before the evening aarti. Finish on Central Avenue.',[
   leg('kol-north',0,3,'a4',20,117,{gates:[1,2],speed:30})]),
  card('express','Delhi Expressway',3,'del','Find a gap and pass three vehicles cleanly on this fictional elevated expressway across Delhi.',[
   leg('outer-del',0,4,'a6',7,102,{passes:3,express:true})]),
  card('ring','Ring Road After Dark',3,'night','Race the last stretch to Sarai Kale Khan in the BMW. The turns tighten after Moolchand.',[
   leg('ring-del',2,8,'bmw',23,126,{hits:1})]),
  card('fog','Winter Fog',3,'delsky','Guide the Audi through mist on Outer Ring Road. Keep clear of slower traffic and arrive without contact.',[
   leg('outer-del',2,6,'q7old',7,165,{fog:true,hits:0,density:'light'})])
 ];
 const seasons=catalog.filter(e=>!e.city);
 const day=86400000,base=Date.UTC(2026,11,14);
 const weekAt=(ms=Date.now())=>Math.floor((ms+19800000-base)/(7*day));
 const feature=w=>seasons[((w%seasons.length)+seasons.length)%seasons.length];
 const stamp=(w,j=0)=>new Date(base+(7*w+j)*day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
 const localKey='rush-events-v1';
 const clock=cs=>raceTime((cs+.0001)/100);
 const eligible=car=>Number(car?.price)>0&&Number(car.price)<=15;
 let current=null,index=0,carChoice='a4',week=0,unsaved=false;
 let book=null;
 function readBook(){
   const saved=storage.get(localKey,{});
   const out={times:{},ribbons:[],tourWeek:Number.isSafeInteger(saved?.tourWeek)?saved.tourWeek:null,tour:Number.isSafeInteger(saved?.tour)?saved.tour&7:0};
   for(const e of catalog)out.times[e.id]=e.legs.map((_,i)=>{
     const v=saved?.times?.[e.id]?.[i];
     return Number.isSafeInteger(v)&&v>0&&v<=e.legs[i].target*100?v:0
   });
   if(Array.isArray(saved?.ribbons))out.ribbons=saved.ribbons.filter(Number.isSafeInteger).slice(-52);
   return out
 }
 const complete=e=>book.times[e.id].every(Boolean);
 const tally=()=>catalog.filter(complete).length;
 const next=e=>Math.max(0,book.times[e.id].findIndex(v=>!v));
 const sum=e=>book.times[e.id].reduce((a,b)=>a+b,0);
 function sync(){
   if(!unsaved)book=readBook();
   const el=$('#start-events');
   if(el)el.textContent=tally()?tally()+' of '+catalog.length+' badges':feature(weekAt()).name
 }
 // Keep the fictional expressway separate from city navigation and real
 // multiplayer roads. Its own geometry, spacing, traffic and signs are local.
 function expressway(r){
   const points=[['West Gate',-9,1],['Skyway Ramp',-5,.6],['Metro Crossing',0,-1],['East Viaduct',5,-1.3],['River Exit',10,0]];
   const marks=[0,450,1190,1950,2600],length=marks.at(-1);
   return {...r,id:'festival-express',name:'Delhi Expressway',tag:'Skyway',theme:'city',traffic:144,turns:.62,
    lanes:3,deck:'elevated',urban:false,custom:false,concept:true,points,stops:points.map(p=>p[0]),
    at:marks.map(m=>m/length),marks,length,km:length/1000,longKm:length/1000}
 }
 function build(e,k,model,week){
   const spec=e.legs[k],i=routes.findIndex(r=>r.id===spec.road);
   const section={route:i,from:spec.from,to:spec.to},r=runRoute(i,false,section);
   const route=spec.express?expressway(r):r;
   const car=cars.findIndex(c=>c.id===(e.id==='budget'?model:spec.model));
   if(car<0||e.id==='budget'&&!eligible(cars[car]))return null;
   const key=new Date(base+(7*week+(e.id==='sunday'?6:1))*day).toISOString().slice(0,10);
   return {...spec,event:true,eventId:e.id,leg:k,week,key,section,route,i,car,map:0,label:e.name,tape:null}
 }
 function rules(d){
   const list=['Finish in '+clock(d.target*100)];
   if(d.gates)list.push('Pass '+d.gates.map(i=>d.route.stops[i]).join(' and ')+' at '+d.speed+' km/h or less');
   if(d.arrival)list.push('Arrive at '+d.arrival+' km/h or less');
   if(d.passes)list.push(d.passes+' clean passes');
   if(d.hits!==undefined)list.push(d.hits===0?'No hits':'At most one hit');
   return list
 }
 function select(e,k=next(e),focus=''){
   if(!e||!e.legs[k]||mode!=='home'||k>0&&!book.times[e.id][k-1])return;
   current=e;index=k;
   const d=build(e,k,carChoice,week),r=d.route,car=cars[d.car],times=book.times[e.id],best=times[k];
   const featured=feature(week),season=e===featured;
   const nav=groups.map((city,j)=>'<button data-cmd="festGroup'+j+'" aria-pressed="'+(j===e.city)+'">'+city+'</button>').join('');
   const list=catalog.filter(x=>x.city===e.city).map(x=>{
    const mark=complete(x)?'✓ ':x===featured?'★ ':'';
    return '<button data-cmd="festChoose-'+x.id+'" aria-pressed="'+(x===e)+'">'+mark+x.name+'</button>'
   }).join('');
   const road='<div class="festRoute" style="--scene:url(art/'+(e.id==='roadtrip'?['blr','kolkata-city','del'][k]:e.photo)+'.webp)">'+
    '<div><small>'+r.city+' · '+fmt(d.hour)+':00 · '+(d.rain?'Rain':d.fog?'Fog':d.hour>=19?'Night':d.hour===6?'Dawn':'Dry')+'</small>'+
    '<b>'+e.name+'</b><span>'+car.name+' · '+kmLabel(r.length/1000)+'</span></div>'+
    '<img src="art/'+(car.sprite||car.id)+'.webp" alt=""></div>';
   const legs=e.legs.length<2?'':'<div class="festLegs">'+e.legs.map((leg,j)=>{
     const locked=j>0&&!times[j-1];
     return '<button data-cmd="festLeg'+j+'" aria-pressed="'+(k===j)+'" '+(locked?'disabled':'')+'>'+groups[j+1]+'<small>'+(locked?'Locked':times[j]?(season&&book.tourWeek===week&&book.tour&(1<<j)?'★ ':'')+clock(times[j]):'Leg '+(j+1))+'</small></button>'
   }).join('')+'</div>';
   const garage=e.id!=='budget'?'':'<label class="festGarage">Loaner<select id="festCar">'+cars.filter(eligible).map(c=>
     '<option value="'+c.id+'" '+(c.id===car.id?'selected':'')+'>'+c.year+' '+c.name+' '+c.engine+' · ₹'+c.price+'L</option>').join('')+'</select></label>';
   panel='festival';
   sheet('Events',
    '<div class="festRecord"><b>'+icon('trophy')+tally()+' / '+catalog.length+' badges</b><span>'+book.ribbons.length+' weekly win'+(book.ribbons.length===1?'':'s')+'</span></div>'+
    '<div class="festTabs" role="group" aria-label="Event category">'+nav+'</div>'+
    '<div class="festPicks" role="group" aria-label="Choose an event">'+list+'</div>'+
    road+legs+garage+
    '<div class="festPath">'+r.stops[0]+' → '+r.stops.at(-1)+'</div>'+
    '<p class="festStory">'+e.story+'</p>'+
    '<div class="festRules">'+rules(d).map(v=>'<span>'+v+'</span>').join('')+'</div>'+
    btn('festGo',icon('flag')+(best?'Replay':'Start')+(e.legs.length>1?' leg '+(k+1):' event'),true)+
    (best?'<div class="festBest">Personal best · '+clock(best)+(complete(e)&&e.legs.length>1?' · Total '+clock(sum(e)):'')+'</div>':'')+
    (typeof cityStories==='undefined'?'':cityStories.shelf())+
    '<p class="festMeta">'+(season?'<b>★ '+stamp(week)+' – '+stamp(week,6)+'</b> · '+(book.ribbons.includes(week)?'Weekly win earned.':e.legs.length>1?'Finish all three legs this week for a weekly win.':'Finish this event to earn a weekly win.')+' ':'')+
    'Each hit adds 3s and each red adds 5s. The featured event rotates on Mondays at 00:00 IST. Badges are saved automatically.</p>');
   if(garage)$('#festCar').addEventListener('change',ev=>{
     const id=ev.target.value;
     if(eligible(cars.find(c=>c.id===id))){carChoice=id;select(e,k,'car')}
   });
   if(focus)(focus==='car'?$('#festCar'):$('[data-cmd="'+focus+'"]'))?.focus({preventScroll:true})
 }
 function open(){
   if(mode!=='home')return;
   week=weekAt();
   if(!unsaved)book=readBook();
   if(eligible(cars[ci]))carChoice=cars[ci].id;
   select(feature(week))
 }
 function race(e,k){
   if(mode==='done'&&g?.daily?.event)quit();
   if(mode!=='home'||!e?.legs[k]||(k>0&&!book.times[e.id][k-1]))return;
   const d=build(e,k,carChoice,week);
   if(!d)return;
   current=e;index=k;
   $('#welcome').hidden=true;
   sound.init();commute.goCup(d)
 }
 // A gate is crossed once, in the physics loop. The final 30 metres are
 // available to slow down, even if the device draws frames intermittently.
 function step(run,prev){
   const d=run.daily;if(!d.gates)return;
   const passed=run.eventGates??=[];
   for(const i of d.gates){
     const z=run.route.marks[i];
     if(prev>=z||run.dist<z-30||passed.includes(i))continue;
     if(run.v<=d.speed){
       passed.push(i);
       message((d.eventId==='puja'?'Flowers delivered':d.eventId==='tech'?'Picked up':'Delivered')+' · '+passed.length+'/'+d.gates.length,'bonus',1.2)
     }else if(run.dist>=z&&!run.missedGate){
       run.missedGate=run.route.stops[i];
       message('Too fast · '+run.missedGate,'hit',1.35)
     }
   }
 }
 function hud(run){
   const d=run.daily,left=d.target-jobClock();
   let status='To finish';
   if(d.gates){
     const i=d.gates.find(i=>!run.eventGates?.includes(i));
     status=run.missedGate?'Stop missed':i===undefined?'Stops complete':Math.max(0,Math.ceil(run.route.marks[i]-run.dist))+' m · ≤'+d.speed+' km/h'
   }
   if(d.hits!==undefined)status=(run.hits>d.hits?'Too many hits':d.hits?run.hits+' / 1 hit':'No hits');
   if(d.passes)status=Math.min(run.passes,d.passes)+' / '+d.passes+' passes';
   if(d.arrival&&run.route.length-run.dist<320)status='Finish ≤'+d.arrival+' km/h';
   $('#position strong').textContent=left<=0?'Time up':clock(Math.ceil(left)*100).slice(0,5);
   $('#position span').textContent='Time left';
   $('#position b').textContent=status;
   $('#position').classList.toggle('leading',left>0&&!run.missedGate&&!(d.hits!==undefined&&run.hits>d.hits)&&!(d.arrival&&run.route.length-run.dist<120&&run.v>d.arrival));
   $('#trackName').textContent=d.eventId==='roadtrip'?'Road trip · '+(d.leg+1)+'/3':d.label;
   if(d.fog)$('#roadTime').textContent=fmt(d.hour)+':00 · Winter fog'
 }
 function evaluate(run,cs){
   const d=run.daily,issues=[];
   if(cs>d.target*100)issues.push(((cs-d.target*100)/100).toFixed(2)+'s over time.');
   if(d.hits!==undefined&&run.hits>d.hits)issues.push(d.hits?'Keep to one hit or less.':'Avoid contact on this run.');
   if(d.passes&&run.passes<d.passes)issues.push('Make '+(d.passes-run.passes)+' more clean pass'+(d.passes-run.passes===1?'':'es')+'.');
   if(d.gates){
     const missed=d.gates.find(i=>!run.eventGates?.includes(i));
     if(missed!==undefined)issues.push('Slow to '+d.speed+' km/h before '+d.route.stops[missed]+'.')
   }
   if(d.arrival&&run.v>d.arrival)issues.push('Arrived at '+Math.ceil(run.v)+' km/h. Brake to '+d.arrival+' km/h before the line.');
   return issues
 }
 function finish(run){
   const d=run.daily,e=current,k=d.leg;
   const cs=Math.round((run.time+run.hits*3+run.reds*5)*100);
   const issues=evaluate(run,cs),ok=!issues.length;
   if(!unsaved)book=readBook();
   const times=book.times[e.id],prior=times[k],had=complete(e),best=ok&&(!prior||cs<prior);
   const featured=e===feature(d.week);
   if(best)times[k]=cs;
   const won=ok&&complete(e)&&!had;
   if(ok&&featured&&e.legs.length>1){
     if(book.tourWeek!==d.week){book.tourWeek=d.week;book.tour=0}
     book.tour|=1<<k
   }
   const weekly=ok&&featured&&(e.legs.length===1||book.tour===7)&&!book.ribbons.includes(d.week);
   if(weekly)book.ribbons=[...book.ribbons,d.week].slice(-52);
   if(ok){
     storage.set(localKey,book);
     unsaved=JSON.stringify(storage.get(localKey,null))!==JSON.stringify(book)
   }
   const multi=e.legs.length>1;
   const title=won?'Badge earned':ok?(weekly?'Weekly win':best?'New best':'Stage clear'):'Try again';
   const messageText=!ok?issues.join(' '):multi&&complete(e)?'Three cities complete. Best total '+clock(sum(e))+'.':
     multi?'Stage clear. Your next city is '+groups[k+2]+'.':best?(prior?'Faster by '+((prior-cs)/100).toFixed(2)+'s.':'You beat the clock.'):'Your faster time of '+clock(prior)+' still counts.';
   const goNext=ok&&k+1<e.legs.length;
   panel='festivalResult';
   sheet(title,
    '<div class="festRecord"><b>'+icon('trophy')+tally()+' / '+catalog.length+' badges</b><span>'+(weekly?'★ Weekly win':d.route.city)+'</span></div>'+
    '<div class="festResult"><span>'+e.name+(multi?' · Leg '+(k+1):'')+'</span><strong>'+clock(cs)+'</strong><small>Target '+clock(d.target*100)+'</small></div>'+
    '<div class="festCosts"><span>Drive '+clock(Math.round(run.time*100))+'</span><span>Hits +'+3*run.hits+'s</span><span>Reds +'+5*run.reds+'s</span></div>'+
    '<p class="festOutcome">'+messageText+'</p>'+
    (goNext?btn('festNext',icon('flag')+'Drive '+groups[k+2],true):btn('festRetry',icon('flag')+'Retry '+d.route.city,true))+
    '<div class="festActions">'+(goNext?btn('festRetry','Retry this leg'):'')+btn('festBrowse','More events')+btn('festHome','Main menu')+'</div>'+
    (unsaved?'<p class="festMeta">Your browser could not save this result. Keep this tab open to keep your progress.</p>':''),false)
 }
 function home(){
   if(g?.daily?.event)quit();else dismiss();
   if(new URL(location.href).searchParams.get('play')==='events')history.replaceState(null,'',location.pathname);
   welcome.show(true)
 }
 function action(cmd){
   if(cmd==='events'){open();return true}
   if(cmd==='festivalExit'&&mode==='paused'&&g?.daily?.event){quit();select(current,index);return true}
   if(!current||!['festival','festivalResult'].includes(panel))return false;
   if(cmd==='close'||cmd==='festHome')home();
   else if(cmd==='festBrowse'){quit();select(current,index)}
   else if(/^festGroup[0-3]$/.test(cmd)){
     const j=+cmd.at(-1),e=j?catalog.find(x=>x.city===j&&!complete(x))||catalog.find(x=>x.city===j):feature(week);
     select(e,next(e),cmd)
   }
   else if(cmd.startsWith('festChoose-')){
     const e=catalog.find(x=>x.id===cmd.slice(11));
     if(e)select(e,next(e),cmd)
   }
   else if(/^festLeg[0-2]$/.test(cmd))select(current,+cmd.at(-1),cmd);
   else if(cmd==='festGo'||cmd==='festRetry')race(current,index);
   else if(cmd==='festNext')race(current,index+1);
   else return false;
   return true
 }
 return {open,sync,step,hud,finish,action,home,catalog,weekAt,feature,build,evaluate}
})();

;
/* arcade-sound.js */
'use strict';
// Original D minor pulse for arcade runs. The simulation drives a short Web
// Audio lookahead. Pausing a run never leaves a transport timer running.
const rushTrack=(()=>{
 const bass=[38,38,34,36,38,41,36,33];
 const motif=[62,69,72,67,65,69,74,72,65,69,72,74,67,65,64,69];
 const hz=n=>440*2**((n-69)/12);
 const unit=v=>Math.max(0,Math.min(1,v||0));
 const radio=()=>typeof rushRadio!=='undefined'&&!!rushRadio.title();
 const allowed=run=>run?.arcade&&typeof sound!=='undefined'&&sound.enabled&&sound.master&&
   sound.ctx&&sound.ctx.state!=='closed'&&!globalThis.document?.hidden;
 const cooldown={drift:.48,pass:.13,gate:.09,miss:.18,perfect:.12,start:.5,finish:.5};
 const noiseCache=new WeakMap();
 let current=null;
 function hiss(c){
   let b=noiseCache.get(c);if(b)return b;
   b=c.createBuffer(1,Math.ceil(c.sampleRate*.095),c.sampleRate);
   const data=b.getChannelData(0);
   // Difference successive samples for a short, bright shaker sound.
   let seed=371,prev=0;
   for(let i=0;i<data.length;i++){
     seed=seed*16807%2147483647;
     const x=seed/2147483647;
     data[i]=x-prev;prev=x
   }
   noiseCache.set(c,b);return b
 }
 function group(c){
   const out=c.createGain();
   out.connect(sound.master);
   return {c,out,voices:new Set(),closed:false}
 }
 function release(group){
   if(!group||group.closed)return;
   group.closed=true;
   const {c,out,voices}=group,t=c.currentTime;
   out.gain.setTargetAtTime(0,t,.004);
   for(const src of voices)try{src.stop(t+.018)}catch{}
   if(!voices.size)out.disconnect()
 }
 function stop(){
   const old=current;current=null;
   if(old){release(old.music);release(old.fx)}
 }
 function session(run){
   const c=sound.ctx;
   if(current?.key!==run.arcade||current?.c!==c){
     stop();
     current={key:run.arcade,c,at:c.currentTime,n:0,bpm:106,last:Object.create(null)}
   }
   return current
 }
 function hit(group,t,type,freq,volume,len,end=freq){
   const {c,out,voices}=group;
   if(voices.size>=24)return;
   const noise=type==='hiss',src=noise?c.createBufferSource():c.createOscillator();
   if(noise)src.buffer=hiss(c);
   else{
     src.type=type;src.frequency.setValueAtTime(freq,t);
     if(end!==freq)src.frequency.exponentialRampToValueAtTime(end,t+len*.84)
   }
   const env=c.createGain(),a=env.gain;
   a.setValueAtTime(.0001,t);
   a.linearRampToValueAtTime(volume,t+(noise?.001:.005));
   a.exponentialRampToValueAtTime(.0001,t+len);
   src.connect(env);env.connect(out);voices.add(src);
   src.onended=()=>{
     src.disconnect();env.disconnect();voices.delete(src);
     if((group.closed||group.tail)&&!voices.size){
       out.disconnect();
       if(group.tail&&current?.fx===group)current=null
     }
   };
   src.start(t);src.stop(t+len+.005)
 }
 function pulse(s,speed,chain,flare){
   const bus=s.music,t=s.at,j=s.n%16,bar=Math.floor(s.n/16)%8;
   const key=bass[bar],lift=chain>=3||speed>.55;
   if(j%4===0||j===11&&flare)hit(bus,t,'sine',146,.31,.156,42);
   if(j===4||j===12){
     hit(bus,t,'hiss',0,.13,.083);
     hit(bus,t,'triangle',224,.075,.1,143)
   }
   if(j%4===2||j%2&&lift)hit(bus,t,'hiss',0,j%2?.05:.105,j%2?.023:.046);
   if(j===0||j===3||j===6||j===10||j===14||j===15&&chain>5){
     const note=key+(j===14?7:j===3||j===10?12:0);
     hit(bus,t+.012,'triangle',hz(note),.165+.058*speed,.225)
   }
   if(j===2||j===9||j===14&&lift||j===6&&chain>=4||flare&&j%4===3){
     const note=motif[(bar*2+(j>>2))%motif.length]+(flare&&j%2?12:0);
     hit(bus,t,'triangle',hz(note),.048+chain*.005,.23);
     if(chain>=6||flare)hit(bus,t+.078,'sine',hz(note+12),.028,.2)
   }
 }
 function step(run,dt){
   if(!allowed(run)){if(current)stop();return}
   try{
     const s=session(run),now=s.c.currentTime;
     if(radio()||run.awaitThrottle){
       if(s.music){release(s.music);s.music=null}
       return
     }
     const speed=unit(run.v/205),chain=Math.round(unit(run.arcade.chain/9)*9);
     const burst=unit(run.arcade.burst/1.5);
     s.bpm+=(104+speed*34+chain*1.2+burst*7-s.bpm)*unit(dt*3);
     if(!s.music){s.music=group(s.c);s.at=now+.008}
     // Discard missed ticks after a slow frame instead of playing a burst.
     if(s.at<now-.03)s.at=now+.006;
     while(s.at<now+.075){
       pulse(s,speed,chain,burst>0);
       s.at+=15/s.bpm;s.n++
     }
   }catch{stop()}
 }
 function cue(run,type){
   if(!run?.arcade||!Object.hasOwn(cooldown,type))return;
   if(type==='finish')stop();
   if(!allowed(run)){stop();return}
   try{
     const s=session(run),t=s.c.currentTime;
     if(t-(s.last[type]??-1)<cooldown[type])return;
     s.last[type]=t;
     const onAir=radio();
     if(onAir&&s.music){release(s.music);s.music=null}
     const bus=s.fx??=group(s.c);
     const degree=[62,65,67,69,72,74,77,79,81,84][Math.round(unit(run.arcade.chain/9)*9)];
     // Keep a single quiet confirmation under a driver-selected station.
     if(onAir)hit(bus,t,'sine',type==='miss'?193:hz(degree),.072,.08);
     else if(type==='miss')hit(bus,t,'triangle',258,.19,.21,97);
     else if(type==='drift')hit(bus,t,'sine',hz(57),.1,.19,hz(69));
     else{
       const notes=type==='finish'?[62,65,69,74,81]:type==='start'?[50,57,62]:
         type==='perfect'?[degree,degree+7,degree+12]:type==='pass'?[69]:[degree,degree+7];
       const interval=type==='finish'?.085:type==='start'?.066:.038;
       notes.forEach((n,i)=>hit(bus,t+i*interval,i?'sine':'triangle',hz(n),
         (type==='pass'?.12:.195)-i*.017,type==='finish'?.46:.205))
     }
     if(type==='finish'){
       // The last note owns its tail. Do not keep the completed run alive.
       bus.tail=true
     }
   }catch{stop()}
 }
 return {step,cue,stop}
})();

;
/* arches.js */
'use strict';
// Both renderers use the same lane-centred cross section and chevron footprint.
// The gate is a hologram, not a collision object. It never enters traffic AI.
const rushArches=(()=>{
 const unit=v=>Math.min(1,Math.max(0,v));
 const reduced=()=>typeof rushFeel!=='undefined'?rushFeel.calm():!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const height=3.92,margin=.19,flatHeight=height+.40;
 const frame=[[-.5,0],[-.5,height-.48],[-.35,height],[.35,height],[.5,height-.48],[.5,0]];
 const pad=[[-.43,-.4],[0,.38],[.43,-.4],[.43,.04],[0,.90],[-.43,.04]];
 const count=5;
 function objects(g,list,near,far){
   const arcade=g.arcade;
   if(!arcade?.gates?.length)return;
   // Markers share the actual road's depth ordering in classic mode. WebGL
   // reuses the list but uses its depth buffer for cars, bridges and railings.
   const end=Math.min(far,g.dist+145);
   for(const gate of arcade.gates){
     if(gate.z>end)break;
     if(gate.z<g.dist||gate.z<=near||gate.index<arcade.next)continue;
     list.push({arch:gate,x:gate.x,z:gate.z});
     for(let i=0;i<count;i++){
       const z=gate.z-1.3-i*2.18;
       if(z>near+.55)list.push({arch:gate,x:gate.x,z,strip:i})
     }
   }
 }
 function fade(g,o){
   const distance=o.arch.z-g.dist;
   const alpha=unit((145-distance)/36)*(o.arch.index===g.arcade.next?1:.56);
   if(o.strip===undefined)return alpha*(.6+.4*unit(distance/3));
   const pulse=reduced()?1:.82+.18*Math.cos(g.time*7+o.strip*1.2);
   return alpha*pulse*(1-.119*o.strip)
 }
 let artwork;
 function face(){
   if(artwork)return artwork;
   // Bake the halo and light tubes once in high resolution. The same map is
   // used on top of the physical arch in WebGL, with a transparent interior.
   artwork=makeTile(512,512,(c,w,h)=>{
     const sx=w/(1+2*margin),sy=h/flatHeight;
     c.lineJoin='bevel';c.lineCap='butt';
     c.beginPath();
     for(const [x,y] of frame)c.lineTo(w/2+x*sx,h-y*sy);
     c.shadowColor='#06efff';c.shadowBlur=25;
     for(const [line,color] of [[37,'#00c7fe54'],[23,'#031e37'],[17,'#0db8ea'],[11,'#53ffff'],[4,'#f6ffff']]){
       c.lineWidth=line;c.strokeStyle=color;c.stroke();c.shadowBlur=line>20?14:0
     }
     for(const side of [-1,1]){
       const x=w/2+side*sx*.5;
       c.fillStyle='#072442';c.fillRect(x-13,h-36,26,36);
       c.fillStyle='#72ffff';c.fillRect(x-10,h-29,20,6);
       c.fillStyle='#e4ffff';c.fillRect(x-10,h-18,20,6);
       for(let j=0;j<4;j++){
         const y=h-64-j*78;
         c.strokeStyle='#31fcff';c.lineWidth=4;
         c.beginPath();c.moveTo(x+side*24,y);c.lineTo(x+side*24,y-37);c.stroke()
       }
     }
     // Twin forward chevrons on the crown keep the lane legible at distance.
     c.translate(w/2,h-height*sy);
     c.fillStyle='#04273d';c.beginPath();c.moveTo(-61,-16);c.lineTo(-43,31);
     c.lineTo(43,31);c.lineTo(61,-16);c.closePath();c.fill();
     c.strokeStyle='#6affff';c.lineWidth=3;c.stroke();
     for(const x of [-25,0,25]){
       c.beginPath();c.moveTo(x-10,15);c.lineTo(x,0);c.lineTo(x+10,15);
       c.lineWidth=7;c.strokeStyle=x?'#37f4ff':'#faffff';c.stroke()
     }
   });
   return artwork
 }
 function classic(c,g,o,p,project){
   const f=fade(g,o);if(!f)return;
   const w=o.arch.w;
   c.save();c.globalAlpha=f;
   if(o.strip===undefined){
     const a=(1+margin*2)*w*p.u,h=flatHeight*p.u;
     c.drawImage(face(),p.x+o.x*p.u-.5*a,p.y-h,a,h)
   }else{
     c.beginPath();
     for(const [x,z] of pad){
       const q=project(o.z+z);
       c.lineTo(q.x+(o.x+x*w)*q.u,q.y-.047*q.u)
     }
     c.closePath();c.lineJoin='round';c.lineWidth=Math.max(.8,p.u*.11);
     c.strokeStyle='#012341';c.stroke();c.fillStyle='#13ecf7';c.fill();
     c.lineWidth=Math.max(.45,p.u*.034);c.strokeStyle='#defeff';c.stroke()
   }
   c.restore()
 }
 function mesh(T){
   const root=new T.Group();
   // A real extruded arch, with angled shoulders and a continuous luminous
   // fascia. One pooled geometry per visible gate, no per-frame tessellation.
   const s=new T.Shape();
   s.moveTo(-.527,0);s.lineTo(-.527,height-.46);s.lineTo(-.363,height+.085);
   s.lineTo(.363,height+.085);s.lineTo(.527,height-.46);s.lineTo(.527,0);
   s.lineTo(.476,0);s.lineTo(.476,height-.52);s.lineTo(.337,height-.075);
   s.lineTo(-.337,height-.075);s.lineTo(-.476,height-.52);s.lineTo(-.476,0);s.closePath();
   const body=new T.MeshBasicMaterial({color:0x049abf,transparent:true,toneMapped:false,fog:false});
   const rim=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:false}),body);
   rim.position.z=-.11;root.add(rim);
   const tex=new T.CanvasTexture(face());tex.colorSpace=T.SRGBColorSpace;
   const glass=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,fog:false});
   const front=new T.Mesh(new T.PlaneGeometry(1+margin*2,flatHeight),glass);
   front.position.set(0,flatHeight*.5,.122);
   front.renderOrder=2;root.add(front);
   return {root,body,glass}
 }
 function roadPad(T){
   const shape=new T.Shape();
   for(const [i,[x,y]] of pad.entries())i?shape.lineTo(x,y):shape.moveTo(x,y);
   shape.closePath();
   const body=new T.MeshBasicMaterial({color:0x2df9ff,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,fog:false});
   const root=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),body);
   return {root,body}
 }
 function webgl(T,get,g,o,p){
   const gate=o.strip===undefined;
   const part=gate?get('rush/arch',()=>mesh(T)):get('rush/pad',()=>roadPad(T));
   part.root.position.set(p.x,p.y+(gate?.012:.047),p.z);
   part.root.rotation.set(gate?0:p.slope,p.yaw,0,'YXZ');
   part.root.scale.set(o.arch.w,1,1);
   part.body.opacity=fade(g,o);
   if(part.glass)part.glass.opacity=part.body.opacity
 }
 function burst(c,g,w,h,horizon){
   if(!g.arcade||reduced())return;
   const surge=unit((g.arcade.burst||0)/.75),spark=unit((g.arcade.flash||0)/.6);
   if(!surge&&!spark)return;
   c.save();
   const strength=Math.max(surge,spark);
   const edge=c.createLinearGradient(0,0,w,0);
   edge.addColorStop(0,'#00e6ff5a');edge.addColorStop(.18,'#00aefa00');
   edge.addColorStop(.82,'#00aefa00');edge.addColorStop(1,'#00e6ff5a');
   c.globalAlpha=strength; c.fillStyle=edge;c.fillRect(0,0,w,h);
   const n=typeof renderScale==='undefined'||renderScale>.72?24:12;
   for(let j=0;j<n;j++){
     const side=j%2?-1:1,dy=h*((j*.6173)%1-.41);
     const phase=(g.time*1.7+j*.5837)%1;
     const r=.61+.47*phase*phase,k=r+.026+.13*phase;
     const dx=side*w*.5;
     c.globalAlpha=(.29*surge+.53*spark)*Math.sin(phase*Math.PI);
     c.strokeStyle=j%3?'#43f4ff':'#f7ffff';
     c.lineWidth=Math.max(1,h*.002)*(j%4?.8:1.8);
     c.beginPath();c.moveTo(w*.5+dx*r,horizon+dy*r);c.lineTo(w*.5+dx*k,horizon+dy*k);c.stroke()
   }
   c.restore()
 }
 return {objects,classic,webgl,burst}
})();

;
/* arcade.js */
'use strict';
// Gate Rush is a local arcade sprint. Its boost rules and scores never enter
// live rooms, the daily board, Office League or the player's career wallet.
const gateRush=(()=>{
 const roads=[['nice',0,2,17,'blr','NICE Road'],['kol-newtown',0,3,20,'night','Sector V'],['ring-del',0,5,6,'del','Ring Road']];
 const patterns=[[1,0,1,2,1,0,1,2,2,1,0,1],[0,1,2,1,0,0,1,2,1,0,1,2],[2,1,0,1,2,1,1,0,1,2,1,0]];
 const names=['Left','Middle','Right'],fmtScore=n=>n.toLocaleString('en-IN');
 const record=d=>'arcade-v1-'+d.k+'-'+cars[d.car].id;
 const clean=v=>Number.isInteger(v)&&v>0&&v<1000000?v:0;
 const best=d=>clean(storage.get(record(d),0));
 let raceData=null;
 function build(k,car,challenge=0){
  const [id,from,to,hour,photo,title]=roads[k];
  const i=routes.findIndex(r=>r.id===id),section={route:i,from,to},route=runRoute(i,false,section);
  return {arcade:true,key:'2026-12-21',section,i,route,photo,title,hour,k,car,map:0,rain:0,label:'Gate Rush',target:75,challenge:clean(challenge)}
 }
 function open(params){
   if(mode!=='home')return;
   const city=routes[ri].city;
   let k=city==='Kolkata'?1:city==='Delhi'?2:0,model=ci,goal=0;
   if(params){
    const index=cars.findIndex(c=>c.id===params.get('car'));
    if(/^[012]$/.test(params.get('city'))&&index>=0){k=+params.get('city');model=index;goal=clean(Number(params.get('score')))}
   }
   select(build(k,model,goal))
 }
 function select(d){
   raceData=d;panel='arcade';
   const car=cars[d.car],pb=best(d);
   const tabs=['Bengaluru','Kolkata','Delhi'].map((s,k)=>'<button class="arTab" data-cmd="arCity'+k+'" aria-pressed="'+(k===d.k)+'">'+s+'</button>').join('');
   const mobile=globalThis.matchMedia?.('(pointer:coarse)').matches;
   sheet('Gate Rush',
    '<div class="arTabs">'+tabs+'</div>'+
    '<div class="arHero" style="--sky:url(art/'+d.photo+'.webp)"><div><small>'+kmLabel(d.route.length/1000)+' · 12 gates</small><strong>'+d.title+'</strong><span>'+car.name+' · Stock</span></div><img alt="" src="art/'+(car.sprite||car.id)+'.webp"></div>'+
    '<div class="arGoal"><b>'+(d.challenge?'Beat '+fmtScore(d.challenge):pb?'Best '+fmtScore(pb):'Hit 6 gates')+'</b><span>Gold · 10 gates + 2 perfect boosts</span></div>'+
    '<div class="arHow"><p><i>1</i><span>'+(mobile?'Tap Accelerator once':'Tap ↑ or W once')+' for auto acceleration. Use the brake to slow down.</span></p>'+
    '<p><i>2</i><span>Steer through the <b>cyan gates</b>. Chain gates, clean passes and drifts for up to 5× points.</span></p>'+
    '<p><i>3</i><span>When a gate lights up <b>Perfect</b>, tap '+(mobile?'Boost':'Space')+' for an extra surge. Release before the next gate.</span></p></div>'+
    btn('arGo',icon('bolt')+'Start sprint',true)+
    '<label class="arSelect">Choose car<select id="arCar">'+cars.map((c,i)=>'<option value="'+i+'"'+(i===d.car?' selected':'')+'>'+c.year+' '+c.name+' · '+c.engine+'</option>').join('')+'</select></label>'+
    '<p class="arNote">Each hit adds 3s. Red lights add 5s. Both break your streak. Best scores stay on this device.</p>');
   $('#arCar').addEventListener('change',e=>{const i=Number(e.target.value);if(Number.isInteger(i)&&cars[i]){select(build(d.k,i));$('#arCar').focus({preventScroll:true})}})
 }
 function launch(){
   if(mode==='done'&&g?.arcade)quit();
   if(mode!=='home'||!raceData)return;
   $('#welcome').hidden=true;commute.goCup(raceData)
 }
 function bind(r){
   const d=r.daily,len=r.route.length;
   const gates=patterns[d.k].map((lane,index)=>({index,lane,x:(lane-1)*3.65,z:Math.round(165+(len-280)*index/11),w:3.1}));
   r.arcade={gates,next:0,points:0,hits:0,perfect:0,chain:0,longest:0,flash:0,burst:0,window:0,passes:r.passes||0,damage:0,reds:0,drift:0,drifts:0,waitDrift:0,held:false,notice:'',ttl:0};
   r.charge=.5;
 }
 function cue(r,type){if(typeof rushTrack!=='undefined')rushTrack.cue(r,type)}
 function announce(a,text,secs=.8){a.notice=text;a.ttl=secs}
 function gain(a,n){const paid=n*Math.min(5,1+Math.floor(a.chain/2));a.points+=paid;return paid}
 function chain(a){a.chain=Math.min(99,a.chain+1);a.longest=Math.max(a.longest,a.chain)}
 function boost(r,pressed){
   const a=r.arcade;
   if(pressed&&!a.held&&a.window>0&&!r.brake&&!r.motorState?.hot){
     a.burst=1.5;a.perfect++;a.window=0;
     r.empty=false;r.charge=Math.max(.35,r.charge);
     announce(a,'Perfect +'+gain(a,180),1.2);cue(r,'perfect');
     if(typeof rushFeel!=='undefined')rushFeel.pulse('tap');
   }
   a.held=pressed;
   if(r.brake||r.motorState?.hot)a.burst=0;
   return a.burst>0
 }
 function step(r,prev,dt){
   const a=r.arcade;
   for(const k of ['flash','window','burst','waitDrift','ttl'])if(a[k]>0)a[k]=Math.max(0,a[k]-dt);
   const struck=r.hits>a.damage||r.reds>a.reds;
   if(struck){a.chain=0;a.burst=a.window=0;a.drift=0;a.ttl=0}
   a.damage=r.hits;a.reds=r.reds;
   if(!struck&&r.passes>a.passes){
     chain(a);const pts=gain(a,60*(r.passes-a.passes));
     if(!a.window&&!a.burst){announce(a,'Pass +'+pts);cue(r,'pass')}
   }
   a.passes=r.passes;
   if(Math.abs(r.drift||0)>.18&&r.v>45&&!r.wall&&!struck)a.drift+=Math.max(0,r.dist-prev);
   else{
     if(a.drift>=6&&!a.waitDrift&&!struck&&!r.wall){
       a.drifts++;chain(a);const pts=gain(a,110);a.waitDrift=2;r.charge=Math.min(1,r.charge+.16);
       if(!a.window&&!a.burst){announce(a,'Drift +'+pts);cue(r,'drift')}
     }
     a.drift=0
   }
   const gate=a.gates[a.next];
   if(gate&&r.dist>=gate.z){
     a.next++;
     if(!struck&&!r.wall&&Math.abs(r.x-gate.x)<=gate.w/2){
       a.hits++;a.flash=.55;a.window=1.35;chain(a);
       r.charge=Math.min(1,r.charge+.24);
       announce(a,'Gate +'+gain(a,120),1.3);cue(r,'gate')
     }else{
       a.chain=0;a.window=0;announce(a,'Gate missed',.7);cue(r,'miss')
     }
   }
   if(typeof rushTrack!=='undefined')rushTrack.step(r,dt)
 }
 function hud(r){
   const a=r.arcade,gate=a.gates[a.next],tag=$('#position');
   $('#trackName').textContent='Gate Rush · '+r.route.city;
   tag.hidden=false;tag.classList.add('arcadePoints');
   tag.classList.toggle('leading',a.window>0||a.burst>0);
   $('#position strong').textContent=fmtScore(a.points)+'  ×'+Math.min(5,1+Math.floor(a.chain/2));
   $('#position span').textContent=a.hits+' / 12';
   $('#position b').textContent=a.ttl>0?a.notice:gate?names[gate.lane]+' · '+Math.max(0,Math.ceil(gate.z-r.dist))+' m':'Finish!';
   const perfect=a.window>0,burst=a.burst>0;
   const control=$('#controls [data-control=boost]'),text=perfect?(a.held?'Release':'Perfect!'):burst?'Surge!':'Boost';
   control.classList.toggle('perfectReady',perfect);control.classList.toggle('perfectBurst',burst);
   if((perfect||burst||!r.empty)&&!r.motorState?.hot){control.querySelector('span').textContent=text;control.setAttribute('aria-label',text)}
   if(r.awaitThrottle&&r.wait<=0&&r.message<=.31&&$('#callout').textContent!=='GO!'){
     $('#callout').textContent='Tap accelerator to launch'
   }
 }
 function stop(){
   $('#position').classList.remove('arcadePoints');
   $('#controls [data-control=boost]').classList.remove('perfectReady','perfectBurst');
   if(typeof rushTrack!=='undefined')rushTrack.stop()
 }
 function result(r){
   const a=r.arcade,drive=Math.round((r.time+r.hits*3+r.reds*5)*100);
   const bonus=Math.max(0,Math.round((9000-drive)/5));
   const score=a.points+bonus;
   const tier=a.hits>=10&&a.perfect>=2?'Gold':a.hits>=8?'Silver':a.hits>=6?'Bronze':'Finish';
   return {drive,score,bonus,tier}
 }
 function finish(r){
   const a=r.arcade,d=r.daily,{score,drive,tier,bonus}=result(r),pb=best(d),beat=score>pb;
   if(beat)storage.set(record(d),score);
   const target=d.challenge||pb,delta=score-target;
   const goal=tier==='Gold'?'Gold earned. Beat your score or challenge a friend.':a.hits<6?'Hit '+(6-a.hits)+' more gates for bronze.':a.hits<8?'Hit '+(8-a.hits)+' more gates for silver.':a.hits<10?'Hit 10 gates and time 2 perfect boosts for gold.':'Time 2 perfect boosts for gold.';
   const text=target?(!delta?'Tied':fmtScore(Math.abs(delta))+(delta>0?' ahead':' behind'))+(d.challenge?' vs friend':' vs best'):'First sprint';
   panel='arcadeResult';stop();cue(r,'finish');
   sheet(beat&&pb?'New high score':'Gate Rush',
    '<div class="arRecap"><div><small>'+d.route.city+' · '+tier+'</small><b>'+fmtScore(score)+' pts</b></div><span>'+text+'</span></div>'+
    '<div class="arMetrics"><span><b>'+a.hits+'/12</b>Gates</span><span><b>'+a.perfect+'</b>Perfect</span><span><b>'+a.longest+'</b>Best chain</span><span><b>'+a.drifts+'</b>Drifts</span></div>'+
    '<p class="arNote">'+raceTime((drive+.0001)/100)+' with penalties · +'+bonus+' time bonus · Best '+fmtScore(Math.max(pb,score))+'</p>'+
    '<p class="arGoalText">'+goal+'</p>'+btn('arGo',icon('bolt')+'Retry '+d.route.city,true)+
    '<div class="arActions">'+btn('arShare',icon('linkIcon')+'Challenge')+btn('arNext','Next city')+'</div>'+btn('arMenu','Main menu'),false)
 }
 function shareURL(d,score){
   const url=new URL(location.pathname,location.href);
   url.search=new URLSearchParams({play:'arcade',city:d.k,car:cars[d.car].id,score});
   return url.href
 }
 async function share(){
   const score=result(g).score,url=shareURL(raceData,score),el=$('[data-cmd=arShare]');
   if(navigator.share)try{await navigator.share({title:'Gate Rush',text:'Can you beat my '+fmtScore(score)+' in '+raceData.route.city+'?',url});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);el.textContent='Link copied'}
   catch{if(!el.isConnected)return;let f=$('#arLink');if(!f){f=document.createElement('input');f.id='arLink';f.readOnly=true;f.setAttribute('aria-label','Challenge link');el.parentElement.after(f)}f.value=url;f.focus();f.select()}
 }
 function home(){
   if(g?.arcade)quit();else dismiss();
   if(new URL(location.href).searchParams.get('play')==='arcade')history.replaceState(null,'',location.pathname);
   welcome.show(true)
 }
 function action(cmd){
   if(cmd==='arcade'){open();return true}
   if(cmd==='arExit'&&mode==='paused'&&g?.arcade){quit();select(raceData);return true}
   if(!['arcade','arcadeResult'].includes(panel))return false;
   if(cmd==='arGo')launch();
   else if(cmd==='arMenu'||cmd==='close')home();
   else if(cmd==='arShare')void share();
   else if(cmd==='arNext'){quit();select(build((raceData.k+1)%3,raceData.car))}
   else if(/^arCity[0-2]$/.test(cmd)){select(build(+cmd.at(-1),raceData.car));$('[data-cmd='+cmd+']').focus({preventScroll:true})}
   else return false;
   return true
 }
 return {open,build,bind,boost,step,hud,finish,stop,home,result,action,shareURL}
})();

;
/* encore.js */
'use strict';
// One target on the existing retry button. A consecutive clean-finish count
// stays on this device. Setup times stay in this tab, separate from Save time.
const encore=(()=>{
 const runs=new WeakMap(),bests=new Map(),key='solo-clean-v1';
 let pending;
 function count(){
  const n=pending??storage.get(key,null);
  return Number.isSafeInteger(n)&&n>=0&&n<=999999?n:null
 }
 function hint(){
  const n=count();
  if(n===null)return '';
  if(!n)return 'Clean solo finish · 20 extra XP';
  return n===1?'One clean solo finish · Go for two':n+' clean solo finishes in a row'
 }
 function eligible(r){
  return r&&prefs.opponent==='solo'&&!prefs.job&&!r.route.longDrive&&!r.daily&&!r.arcade&&!r.mission&&!r.multi&&
   !r.rival&&!r.extraRivals?.length&&!r.tharRun&&!r.pursuit&&!r.jam
 }
 function fixed(r){
  return !r.liveWeather&&!r.weather&&!r.trafficFlow?.live&&
   (prefs.density==='normal'||prefs.density==='light'||prefs.density==='empty')
 }
 // A clock-driven junction can change phase between retries even on the
 // same route. Include the actual lights, not just the traffic preset.
 function signature(r){
  const t=r.route,p=r.stats.map;
  return JSON.stringify([t.id,t.from,t.to,!!t.reverse,t.length,r.car.id,p?.i,p?.kind,p?.stage,
   r.stats.hp,r.stats.nm,r.stats.top,!!r.a4Sim,!!r.roadSim,!!r.assist,!!r.motorState?.manual,
   prefs.autoGas,prefs.drive,prefs.density,prefs.rain,prefs.hour,gameHour(),r.lightAt,r.night,
   r.lights?.map(s=>s&&[s.z,s.seed,s.period,s.red,s.amber])])
 }
 function start(r,saved){
  if(saved||!eligible(r)||r.dist!==0)return;
  runs.set(r,{id:fixed(r)?signature(r):'',density:prefs.density,drive:prefs.drive,
   rain:prefs.rain,auto:prefs.autoGas,hour:prefs.hour,light:r.lightAt,assist:r.assist,manual:r.motorState?.manual})
 }
 function step(r){
  const s=runs.get(r);
  if(!s||s.html)return;
  if(!eligible(r)){runs.delete(r);return}
  // A mid-run preference change disqualifies a time comparison even if the
  // player switches back before the finish. Avoid building keys per frame.
  if(s.id&&(!fixed(r)||s.density!==prefs.density||s.drive!==prefs.drive||s.auto!==prefs.autoGas||
     s.rain!==prefs.rain||s.hour!==prefs.hour||s.light!==r.lightAt||s.assist!==r.assist||s.manual!==r.motorState?.manual))s.id=''
 }
 function retry(r){
  const s=runs.get(r);
  if(!s||!eligible(r)||!Number.isFinite(r.dist)||r.dist<r.route.length||!Number.isFinite(r.time)||r.time<=0)
   return btn('start',r.rival?'Rematch':'Drive again',true);
  if(s.html)return s.html;
  // Match the driver profile's existing clean-finish bonus. Never grant XP
  // here, and never count an opened result twice (e.g. after Photo mode).
  const clean=r.hits===0&&r.reds===0;
  const n=clean?Math.min(999999,(count()||0)+1):0;
  storage.set(key,n);
  pending=storage.get(key,null)===n?undefined:n;
  let title=clean?'Retry · Go for '+(n+1):'Retry · Go clean';
  let note=clean?(n===1?'One clean finish':n+' clean finishes')+' · No hits or red lights':
    'No hits or red lights for 20 extra XP';
  if(s.id&&fixed(r)&&s.id===signature(r)){
   // finish() has already added each red-light penalty to r.time.
   const cs=Math.floor(r.time*100),prior=bests.get(s.id),best=prior?Math.min(prior,cs):cs;
   bests.delete(s.id);bests.set(s.id,best);
   if(bests.size>12)bests.delete(bests.keys().next().value);
   if(prior||clean){
    title='Retry · Beat '+raceTime((best+.0001)/100);
    note=!prior?'Your time for this setup':cs===prior?'Matched your best for this setup':
      (Math.abs(cs-prior)/100).toFixed(2)+' s '+(cs<prior?'faster than your best':'off your best')+' for this setup'
   }
  }
  s.html=btn('start','<span class="encoreTarget">'+icon('flag')+'<span><b>'+title+'</b><small>'+
   note+'</small></span>'+icon('next')+'</span>',true);
  return s.html
 }
 return {start,step,retry,hint}
})();

;
/* mirror47.js */
'use strict';
// Reuse the cockpit projection. The instrument draws at up to 15 Hz.
const chaseMirror=(()=>{
 const states=['auto','on','off'];
 let choice,run,last=-Infinity,until=-1,pane,ctx;
 function setting(){
   if(!choice){const saved=storage.get('mirror47','auto');choice=states.includes(saved)?saved:'auto'}
   return choice
 }
 function interested(r){
   if(r.indicator)return true;
   const near=t=>t&&!t.hidden&&!t.finishTime&&!t.opposing&&t.z>r.dist-54&&t.z<=r.dist+1;
   if(near(r.rival)||r.extraRivals?.some(near))return true;
   return !!r.traffic?.some(t=>!t.ghost&&near(t))
 }
 function hud(r){
   if(!pane)pane=$('#rearGlass');
   if(!pane||!r)return;
   if(run!==r||r.time<last){run=r;last=-Infinity;until=-1;pane.hidden=true}
   const pref=setting();
   if(prefs.view==='cockpit'||pref==='off'||r.photo||r.arcade||typeof drawCockpit!=='function'||!drawCockpit.rearPane){
     pane.hidden=true;last=-Infinity;return
   }
   if(r.time-last<.065)return;
   last=r.time;
   if(pref==='auto'&&interested(r))until=r.time+1.4;
   if(pref==='auto'&&until<r.time){pane.hidden=true;return}
   ctx=ctx||pane.getContext?.('2d');if(!ctx)return;
   pane.hidden=false;
   drawCockpit.rearPane(ctx,pane.width,pane.height,r)
 }
 function set(value){
   if(!states.includes(value))return;
   choice=value;storage.set('mirror47',value);last=-Infinity;until=-1;
   if(typeof g!=='undefined'&&g)hud(g)
 }
 function cycle(){
   const next=states[(states.indexOf(setting())+1)%states.length];
   set(next);message('Chase mirror · '+({on:'Always',auto:'Auto',off:'Off'})[next],'bonus',.75)
 }
 const settings=()=>'<div class="region">Chase mirror</div>'+presets('rearGlass',[['auto','Auto'],['on','Always'],['off','Off']],setting())+
   '<p class="note">Auto shows traffic behind you and opens when you signal. Amber marks a car beside you. Press Y to switch or Z and T to signal.</p>';
 return {hud,set,cycle,settings,interested}
})();

;
/* passport50.js */
'use strict';
// This score is only for this device. It cannot affect times or a ranked setup.
const cityPassport=(()=>{
 const key='rush-passport-1',offset=19800000,day=86400000;
 const cities=['Bengaluru','Kolkata','Delhi'];
 const plates=['factory','bronze','silver','gold'],cost=[0,5,24,60];
 const num=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 const date=(now=Date.now())=>Math.floor((now+offset)/day);
 const week=(now=Date.now())=>Math.floor((now+offset-Date.UTC(2026,11,14))/(7*day));
 let transient;
 function read(now=Date.now()){
   const raw=transient||storage.get(key,null)||{},today=date(now),w=week(now);
   const stats=cities.map((city,i)=>{
     const entry=raw.stats?.[i];
     return {city,drives:num(entry?.drives),passes:num(entry?.passes),clean:num(entry?.clean),km:num(entry?.km),peak:num(entry?.peak)}
   });
   const rep=num(raw.rep),p=plates.indexOf(raw.plate);
   return {rep,stats,day:today,week:w,cups:num(raw.cups),bits:raw.week===w?num(raw.bits)&7:0,
     done:raw.day===today?num(raw.done)&7:0,goals:num(raw.goals),plate:rep>=cost[p]?plates[p]:'factory'}
 }
 function save(d){
   storage.set(key,d);
   transient=JSON.stringify(storage.get(key,{}))===JSON.stringify(d)?null:d
 }
 function targets(n){
   const city=cities[n%3],passes=2+n%4,metres=2000+500*(n%4);
   return [[ 'Finish a drive in '+city, r=>r.route.city===city ],
     n%2?['Pass '+passes+' vehicles in one drive',r=>r.passes>=passes]:['Finish a '+(metres/1000)+' km or longer drive',r=>r.route.length>=metres],
     [['Finish without contact or red lights',r=>!r.hits&&!r.reds],['Finish a drive in the rain',r=>!!(r.wetness>.1||r.weather?.rain||r.passportRain)],['Finish after dark',r=>!!r.night],['Complete a City Cup stage',r=>!!r.daily?.cup]][n%4]]
 }
 function finish(r,now=Date.now()){
   if(!r||r.passportPaid||!r.route?.length||r.dist<r.route.length||!Number.isFinite(r.dist)||!(r.time>0))return;
   const d=read(now),s=d.stats.find(x=>x.city===r.route.city);
   if(!s)return;
   r.passportPaid=true;
   const clean=!r.hits&&!r.reds,rep=d.rep;
   s.drives++;s.clean+=Number(clean);s.passes+=num(r.passes);s.km+=Math.round(r.route.length);
   s.peak=Math.max(s.peak,num(Math.round(r.peak)));
   const gained=[];
   if(clean)d.rep++;
   targets(d.day).forEach(([name,met],i)=>{
     if((d.done&(1<<i))||!met(r))return;
     d.done|=1<<i;d.goals++;d.rep+=4;gained.push(name)
   });
   const stage=r.daily;
   if(stage?.cup&&stage.week===d.week&&[0,1,2].includes(stage.k)&&d.bits!==7){
     d.bits|=1<<stage.k;
     if(d.bits===7){d.cups++;d.rep+=12;gained.push('Weekly City Cup')}
   }
   const prize=cost.findLastIndex(n=>n>rep&&n<=d.rep);
   if(prize>0){d.plate=plates[prize];gained.push(plates[prize]+' plate fitted')}
   if(d.rep>rep)r.passportNotice='<div class="rep51"><strong>+'+(d.rep-rep)+' reputation</strong><span>'+(gained.join(' · ')||'Clean finish')+'</span></div>';
   save(d)
 }
 const perk=()=>Math.max(0,cost.findLastIndex(t=>read().rep>=t));
 function summary(){
   const d=read();
   return '<button class="pass51Link" data-cmd="passport"><b>City passport</b><span>'+d.rep+' reputation · '+[1,2,4].filter(b=>b&d.done).length+'/3 daily goals →</span></button>'
 }
 function open(){
   if(mode!=='home')return;
   const d=read();panel='passport';
   const tasks=targets(d.day).map(([label],i)=>'<div class="pass51Row"><span>'+label+'</span><b>'+((d.done&(1<<i))?'✓ Done':'+4')+'</b></div>').join('');
   const rows=d.stats.map((s,i)=>'<div class="pass51City"><div><b>'+s.city+'</b> <em>'+((d.bits&(1<<i))?'✓ CUP':'')+'</em></div><span>'+s.drives+' finishes · '+s.clean+' clean · '+s.passes+' passes</span><span>'+(s.km/1000).toFixed(1)+' km · '+s.peak+' km/h peak</span></div>').join('');
   const garage=plates.map((p,i)=>'<button data-cmd="vanity-'+p+'" aria-pressed="'+(p===d.plate)+'" '+(cost[i]>d.rep?'disabled':'')+'>'+p+(d.rep<cost[i]?'<small>'+cost[i]+' rep</small>':'')+'</button>').join('');
   sheet('City passport','<div class="pass51Head"><b>'+d.rep+' reputation</b><span>'+d.goals+' goals · '+d.cups+' cups</span></div>'+
     '<div class="region">Today · resets at midnight IST</div>'+tasks+'<p class="dpCopy">Each goal pays once a day. Get one extra point for every clean finish and 12 for completing all three City Cup stages this week.</p>'+
     '<div class="region">Your cities</div><div class="pass51Cities">'+rows+'</div>'+
     '<div class="region">Plate surround</div><div class="pass51Garage">'+garage+'</div>'+
     '<p class="dpCopy">New surrounds fit automatically. Each tier saves another 1% on used cars in Story Mode. Stats start with v50. '+(transient?'Storage unavailable. This tab only.':typeof rushCloud==='undefined'?'Saved on this device.':'Progress syncs with your account.')+'</p>'+
     '<div class="aux">'+btn('cup','City Cup')+btn('market','Used cars')+'</div>'+btn('driver','Driver profile'))
 }
 function action(a){
   if(a==='passport'){open();return true}
   if(panel!=='passport'||!a.startsWith('vanity-'))return false;
   const d=read(),i=plates.indexOf(a.slice(7));
   if(i>=0&&d.rep>=cost[i]){d.plate=plates[i];save(d);open()}
   return true
 }
 return {read,targets,action,open,summary,finish,perk}
})();

;
/* startFilm.js */
'use strict';
// Two moving cameras and the final cut all use the selected route and car.
// The start clock, physics and traffic remain parked throughout the sequence.
const startFilm=(()=>{
 let take;
 function ignition(){
  const c=sound.ctx;
  if(!sound.enabled||!c?.createBiquadFilter||!sound.master)return;
  const t=c.currentTime,v=c.createGain(),filter=c.createBiquadFilter();
  filter.type='lowpass';filter.frequency.value=230;
  filter.frequency.exponentialRampToValueAtTime(1050,t+1.83);
  filter.frequency.exponentialRampToValueAtTime(290,t+2.4);
  filter.connect(v);v.connect(sound.master);
  const gain=v.gain;gain.value=.001;
  for(const [s,n] of [[.09,.19],[.28,.08],[.85,.17],[1.08,.09],[1.81,.23],[2.25,.06],[2.6,.0001]])gain.exponentialRampToValueAtTime(n,t+s);
  for(const k of [1,2.01,3.02]){
   const o=c.createOscillator();o.type=k===1?'sawtooth':'triangle';o.frequency.value=31*k;
   for(const [s,hz] of [[.14,63],[.35,43],[.90,103],[1.08,60],[1.82,154],[2.34,51]])o.frequency.exponentialRampToValueAtTime(k*hz,t+s);
   o.connect(filter);o.start();o.stop(t+2.61)
  }
  return ()=>{gain.cancelScheduledValues(c.currentTime);gain.setTargetAtTime(.0001,c.currentTime,.018)}
 }
 function end(){
  if(!take)return;
  const {run,el,stop}=take;take=null;
  delete run.photo;run.repaint=true;
  el.hidden=true;$('#race').classList.remove('rolling51');stop?.()
 }
 function begin(run,resuming){
  end();
  if(!run||resuming||run.multi||run.daily||run.tharRun||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const el=$('#film51');if(!el)return;
  $('#filmCar').textContent=run.car.name;
  $('#filmRoad').textContent=run.route.name;
  $('#filmCity').textContent=run.route.city;
  $('#filmStill').src='art/'+(run.car.sprite||run.car.id)+'.webp';
  el.dataset.still=String($('#world').dataset.renderer!=='webgl2');
  el.dataset.cut='0';el.hidden=false;$('#race').classList.add('rolling51');
  $('#filmSkip').onclick=end;
  take={run,el,at:performance.now(),last:-1,stop:ignition()}
 }
 function frame(run){
  if(!take||take.run!==run)return false;
  const {el,at}=take,t=(performance.now()-at)*.001;
  if(t>=2.65||held('gas')){end();return false}
  const cut=t<.94?0:t<2.03?1:2;
  if(t-take.last<.046&&String(cut)===el.dataset.cut)return true;
  take.last=t;el.dataset.cut=String(cut);
  if(cut===2)delete run.photo;
  else if(el.dataset.still==='false'){
   const u=cut?(t-.94)/1.09:t/.94;
   run.photo=cut?{gl:true,yaw:-49+34*u,elevation:.13-.09*u,zoom:1.11-.15*u}:
     {gl:true,yaw:142+23*u,elevation:-.045+.055*u,zoom:1.64-.39*u}
  }
  run.repaint=true;
  return true
 }
 function key(code){
  if(!take||!['Space','Enter','KeyW','ArrowUp','Escape'].includes(code))return false;
  end();return code!=='KeyW'&&code!=='ArrowUp'
 }
 return {begin,frame,end,key}
})();

;
/* rushRide.js */
'use strict';
// A solo sprint modifier. No changes to leaderboard, mission or rival runs.
// All windows advance in simulation time so a pause cannot spend a charge.
const rushRide=(()=>{
 const unit=x=>Math.min(1,Math.max(0,x));
 const windowTime=.66,duration=1.18,cost=.21;
 function setup(g){
   const p=typeof prefs==='undefined'?{}:prefs;
   if(g.mission||g.job||g.multi||g.daily||g.arcade||g.ranked||g.challenge||g.tharRun||g.pursuit||
      g.jam||g.rival||g.route?.longDrive||g.route?.ranked||g.tape||p.density==='jam'||p.job||
      (!g.quickStart&&p.opponent&&p.opponent!=='solo'))return;
   g.rushRide={held:false,press:0,window:0,surge:0,kick:0,slide:0,turn:0,bank:0,
     passes:g.passes||0,hits:g.hits||0,chain:0,chainTime:0,tip:'',tipTime:0,airborne:false}
 }
 function award(g,amount,tip){
   const s=g.rushRide;
   g.charge=unit(g.charge+amount);
   s.tip=tip;s.tipTime=.87
 }
 function landing(g){
   const s=g.rushRide;
   if(!s||g.wall||g.inv||g.service?.duration)return;
   award(g,.18,'Landing +18%');
   s.kick=.2;
   if(typeof rushFeel!=='undefined')rushFeel.pulse('kerb')
 }
 function blocked(g){
   return g.wall||g.onShoulder||g.service?.duration||g.motorState?.hot||g.inv||g.empty||g.brake
 }
 // One normal press still works as before. Releasing a short first press
 // arms the cyan strip. The second press buys one burst, even if tapped.
 function nitro(g,dt,down){
   const s=g.rushRide;
   s.window=Math.max(0,s.window-dt);
   s.surge=Math.max(0,s.surge-dt);
   s.kick=Math.max(0,s.kick-dt);
   s.tipTime=Math.max(0,s.tipTime-dt);
   s.chainTime=Math.max(0,s.chainTime-dt);
   if(blocked(g)){
     s.press=s.window=s.surge=s.kick=0
   }else if(!s.surge){
     if(down&&!s.held&&s.window>0&&g.charge>=cost){
       s.press=s.window=0;s.surge=duration;s.kick=0;
       g.charge=unit(g.charge-cost);
       if(typeof rushFeel!=='undefined')rushFeel.pulse('pass');
       if(typeof sound!=='undefined'&&sound.enabled)sound.tick(510,.23,'triangle',.21,1150)
     }else if(down){
       if(!s.held||s.press>0)s.press+=dt
     }else if(s.held){
       if(s.press>0&&s.press<=1.15&&g.charge>=cost)s.window=windowTime;
       s.press=0
     }
   }
   s.held=down;
   return s.surge>0
 }
 // Rear slip is the input to the existing two-axle tyre model. Holding a
 // turn after a brake tap carries the slide. Opposite lock catches it early.
 function slide(g,dt,input,desired){
   const s=g.rushRide,prev=g.drift||0,turn=Math.abs(input);
   const clear=!s.airborne&&!g.inv&&!g.wall&&!g.onShoulder&&!g.service?.duration;
   const counter=input*prev<-.02;
   s.turn=clear&&g.brake&&turn>.34&&g.v>43&&!counter?s.turn+dt:0;
   const enter=s.turn>=.055&&input*g.steer>.085&&desired*input>0;
   if(enter)s.slide=.58;
   else s.slide=Math.max(0,s.slide-dt);
   if(counter||!clear||turn<.14||g.v<37||g.boost)s.slide=0;
   const power=g.car.axle==='RWD'?1:g.car.axle==='FWD'?.79:.9;
   const ease=typeof prefs!=='undefined'&&prefs.drive===0?.83:1;
   const grip=power*ease*(g.car.weight>2000?.92:1);
   const goal=s.slide?Math.sign(input)*(.48+.52*turn)*grip*unit((g.v-37)/29)*unit(s.slide/.28):0;
   const rate=counter?23:goal?13:8.2;
   g.drift=clear&&g.v>=25?goal+(prev-goal)*Math.exp(-rate*dt):0;
   if(Math.abs(g.drift)<.006)g.drift=0;
   const amount=Math.abs(g.drift);
   if(!clear)s.bank=0;
   else if(amount>.19){
     g.driftTime=(g.driftTime||0)+dt;
     g.driftPeak=Math.max(g.driftPeak||0,amount);
     if(s.slide)s.bank=Math.min(.23,s.bank+dt*amount*.23)
   }else if(s.bank){
     // Reward a clean exit. A wall strike or an airborne wheel never pays.
     if(s.bank>=.018&&!g.brake){
       const bonus=Math.round(s.bank*100);
       award(g,bonus/100,'Drift +'+bonus+'%');
       s.kick=.17+.1*unit(s.bank/.16)
     }
     s.bank=0
   }
   return amount
 }
 function progress(g){
   const s=g.rushRide,hits=g.hits||0,passes=g.passes||0;
   if(hits!==s.hits||g.wall||g.inv){
     s.hits=hits;s.chain=s.chainTime=s.kick=s.bank=s.surge=s.window=0;
     s.tipTime=0
   }else if(passes>s.passes&&!s.airborne){
     // trafficflow already awards each clean overtake. Only an unbroken
     // sequence within four seconds earns this extra charge.
     s.chain=(s.chainTime?s.chain:0)+passes-s.passes;
     s.chainTime=4;
     if(s.chain>=2)award(g,.06,'Pass ×'+s.chain+' +6%');
     else{s.tip='Clean pass';s.tipTime=.73}
   }
   s.passes=passes
 }
 function hud(g){
   const s=g.rushRide;
   if(typeof boostButton==='undefined'||!boostButton||!boostLabel)return;
   const waiting=boostButton.classList.contains('waiting');
   let line='',phase='',fraction=0;
   if(s&&(!waiting||s.surge)){
     if(s.surge){line='Surge';phase='surge';fraction=s.surge/duration}
     else if(s.window){line='Tap again';phase='ready';fraction=s.window/windowTime}
     else if(s.press>0&&s.press<=1.15&&g.charge>=cost){line='Release';phase='prime';fraction=1-s.press/1.15}
     else if(s.airborne){line='Airborne';phase='air'}
     else if(s.bank>.01){line='Drift '+Math.round(s.bank*100)+'%';phase='drift'}
     else if(s.tipTime){line=s.tip;phase='reward'}
     else if(g.charge>=cost&&!g.brake){line='Nitro ×2';phase='idle'}
   }
   // Retain the original recharge, engine and service warnings. These
   // attributes style the existing control without adding a HUD overlay.
   if(boostButton.dataset.ride!==phase){
     boostButton.dataset.ride=phase;
     boostButton.title=phase?'Tap twice for a surge · Space or Nitro':'';
     if(!waiting)boostButton.setAttribute('aria-label',phase?'Nitro · tap twice or press Space twice':'Speed mode')
   }
   if(boostLabel.dataset.rideHint!==line)boostLabel.dataset.rideHint=line;
   const pct=Math.round(fraction*100)+'%';
   if(boostButton.dataset.rideTime!==pct){
     boostButton.dataset.rideTime=pct;
     boostButton.style.setProperty?.('--rideTime',pct)
   }
 }
 return {setup,nitro,slide,progress,landing,hud}
})();

;
/* jump51.js */
'use strict';
// Solo ramps share one lane and one metric profile across physics and both
// renderers. Horizontal progress, score and timing remain owned by the drive.
const rushJump=(()=>{
 const rise=.86,length=10,gravity=9.81;
 const unit=t=>Math.min(1,Math.max(0,t));
 const deck=t=>rise*t*(.28+.72*t);
 const grade=t=>rise*(.28+1.44*t)/length;
 function clear(g,z){
   const a=z-34,b=z+95,p=g.path;
   if(g.route.marks?.some(q=>q>=a&&q<=b))return false;
   for(const group of [g.holes,g.gates,g.lights,g.speedChecks,g.crossings,g.service?.stations])
    if(group?.some(row=>{const q=row?.z??row;return q>=a&&q<=b}))return false;
   for(const group of [g.works,g.streetZones])
    if(group?.some(s=>s.start<=b&&s.end>=a))return false;
   if(p.features.some(f=>f.from<=b&&f.to>=a&&f.kind!=='elevated'))return false;
   // A small heading change is acceptable, a bend or crest at takeoff isn't.
   for(let m=-26;m<=69;m+=3){
     const i=z+m;
     if(Math.abs(p.heading[i]-p.heading[z])>.20||Math.abs(p.curve[i])>.0052||
        Math.abs(p.y[i+1]-p.y[i])>.035)return false
   }
   return true
 }
 // Build the deck once. Each ribbon stores its two cross sections in road
 // metres. A shallow return gives slow and obstructed cars a way down.
 function shape(r){
   const panels=r.panels=[],edge=1.57;
   function strip(z0,z1,x0,x1,w,y0,y1,color,wall=false){
     panels.push({wall,a:r.z+z0,b:r.z+z1,x:r.x+x0,X:r.x+x1,w,y:y0,Y:y1,color,css:'#'+color.toString(16).padStart(6,'0')})
   }
   const lime=0xc5ff45,white=0xf7ffe6,dark=0x122839;
   for(let i=0;i<5;i++){
     const z=i*2-length,h=deck(i/5),H=deck((i+1)/5);
     strip(z,z+2,0,0,2*edge,h+.012,H+.012,i%2?dark:0x20405a);
     for(const side of [-1,1]){
       const x=side*(edge-.11);
       strip(z,z+2,side*edge,side*edge,.02,h+.012,H+.012,i%2?0x284456:0x16252c,true);
       strip(z,z+2,x,x,.22,h+.042,H+.042,i%2?white:0xffbc1f);
       strip(z,z+1.45,side*.98,0,.54,h+.034,h+.034+(H-h)*.725,i%2?white:lime)
     }
   }
   strip(0,8,0,0,2*edge,rise+.012,.012,dark);
   for(const side of [-1,1]){
     const x=side*(edge-.11);
     strip(0,8,side*edge,side*edge,.02,rise+.012,.012,0x142431,true);
     strip(0,8,x,x,.22,rise+.04,.04,0xffbc1f);
     for(let i=0;i<3;i++){
       const z=-19-i*7;
       strip(z,z+2,side*.97,0,.45,.029,.029,lime)
     }
     strip(-.12,0,x,x,.18,rise,rise+1.22,0xffb41e);
     strip(-.08,0,x,x,.23,rise+1.22,rise+1.43,white)
   }
 }
 function setup(g){
   const s=g.rushRide;
   if(!s)return;
   Object.assign(s,{ramps:[],height:0,pitch:0,airborne:false,next:0});
   const lanes=g.route.lanes;
   if(lanes<2)return;
   for(let z=170;z<g.route.length-145;z+=10){
     if(!clear(g,z))continue;
     const i=s.ramps.length,lane=(Math.floor((lanes-1)*.5)+i)%lanes;
     const r={z,x:3.65*(lane-(lanes-1)*.5)};
     shape(r);s.ramps.push(r);z+=690
   }
 }
 // Ambient traffic follows the solid surface without participating in jumps.
 function support(g,z,x){
   for(const r of g.rushRide.ramps){
     if(z<r.z-length)break;
     if(z<=r.z+8)return unit((1.58-Math.abs(x-r.x))/.53)*
       (z<r.z?deck(1+(z-r.z)/length):rise*unit(1-(z-r.z)/8))
   }
   return 0
 }
 function canFly(g,r,speed){
   if(speed<15||g.wall||g.brake||g.service?.duration||Math.abs(g.vx||0)>4)return false;
   for(const group of [g.crossings,g.streetUsers]){
     if(group?.some(c=>c.z>r.z-8&&c.z<r.z+112))return false
   }
   // Do not launch into a queue. Reserve the estimated landing corridor.
   const stop=r.z+speed*1.33+8;
   return !g.traffic?.some(o=>o.z>r.z-6&&o.z<stop&&Math.abs(o.x-r.x)<2.12)
 }
 function step(g,dt,prev){
   const s=g.rushRide;
   if(!s?.ramps||dt<=0)return;
   const z=g.dist;
   if(s.airborne){
     s.elapsed+=dt
   }else{
     s.height=0;s.pitch=0;
     while(s.next<s.ramps.length&&s.ramps[s.next].z+8<prev)s.next++;
     const r=s.ramps[s.next];
     if(!r||z<r.z-length)return;
     const offset=Math.abs(g.x-r.x),overlap=unit((1.58-offset)/.53);
     if(!overlap)return;
     const speed=Math.max(0,g.v/3.6);
     if(prev<r.z&&z>=r.z&&offset<=1.05&&canFly(g,r,speed)){
       s.airborne=true;s.origin=r.z;s.elapsed=dt*(z-r.z)/(z-prev);
       // Bound the flight to the checked landing area even on boosted runs.
       const duration=82/speed;
       s.vertical=Math.min(5.55,speed*grade(1),.5*gravity*duration-rise/duration);
       s.launchSpeed=speed;s.next++
     }else{
       // Cars braking, crossing the edge or missing the speed threshold stay
       // supported by the ramp and get no landing reward.
       const t=unit(1+(z-r.z)/length);
       s.height=overlap*(z<r.z?deck(t):rise*unit(1-(z-r.z)/8));
       s.pitch=s.height>0?overlap*Math.atan(z<r.z?grade(t):-rise/8):0;
       return
     }
   }
   const t=s.elapsed,up=s.vertical-gravity*t;
   s.height=rise+s.vertical*t-.5*gravity*t*t;
   s.pitch=Math.atan2(up,s.launchSpeed)*unit(s.height/.72);
   if(s.height<=0){
     s.height=0;s.pitch=0;s.airborne=false;
     s.distance=Math.max(0,z-s.origin);
     return {landed:true}
   }
 }
 return {setup,step,support}
})();

;
/* pace53.js */
'use strict';
// Only count foreground driving frames, measured on the browser's animation
// timeline. Do not count watchdog ticks, simulations, the film or photo mode.
const framePace=(()=>{
 const target=58.2,states=new WeakMap();
 let display,element;
 const enabled=()=>display??=new URLSearchParams(window.location?.search||'').get('fps')==='1'||storage.get('fps53',false)===true;
 const fresh=()=>({last:null,ms:0,count:0,window:0,seen:0,stable:0,delay:0,sustained:0,hist:new Uint32Array(251)});
 function state(run){
   let s=states.get(run);
   if(!s){s=fresh();states.set(run,s)}
   return s
 }
 function paint(s){
   if(!element)element=document.getElementById('pace53');
   if(!element)return;
   element.hidden=!enabled();
   if(!element.hidden){
     const fps=s?.ms>=500?1000*s.count/s.ms:0;
     element.textContent=fps?fps.toFixed(1)+' avg FPS':'Measuring…';
     element.dataset.hit=fps>=target?'yes':'no'
   }
 }
 function resume(run){
   if(!run)return;
   const s=state(run);s.last=null;s.window=s.seen=s.stable=s.sustained=0;
   paint(s)
 }
 function sample(run,now,scale){
   const s=state(run);
   if(s.last===null){s.last=now;return scale}
   const ms=now-s.last;
   if(!Number.isFinite(ms)||ms<=0)return scale;
   s.last=now;s.ms+=ms;s.count++;s.hist[Math.min(250,Math.ceil(ms))]++;
   s.window+=ms;s.seen++;
   // One slow frame (shader load, app switch) is not sustained pressure.
   if(ms>1000/target+.01)s.sustained++;
   if(s.window<825)return scale;
   paint(s);
   const fps=1000*s.seen/s.window,late=s.sustained;
   s.stable=fps>=59&&late<2?s.stable+s.window:0;
   s.delay=Math.max(0,s.delay-s.window);
   s.window=s.seen=s.sustained=0;
   if(s.delay>0)return scale;
   // Quantised steps and asymmetric recovery keep the back buffer stable.
   // Reserve full resolution for text, the touch layer and the cockpit.
   if(fps<target&&late>=2&&scale>.64){
     s.delay=1200;s.stable=0;
     return Math.max(.64,Math.round((scale-(fps<42?.18:.09))*100)/100)
   }
   if(s.stable>=4800&&scale<1){
     s.stable=0;s.delay=1650;
     return Math.min(1,Math.round((scale+.06)*100)/100)
   }
   return scale
 }
 function read(run){
   const s=states.get(run);if(!s?.count)return null;
   let n=0,p95=0;
   for(;p95<250;p95++){n+=s.hist[p95];if(n>=.95*s.count)break}
   return {frames:s.count,ms:s.ms,average:s.count*1000/s.ms,p95}
 }
 function summary(run){
   const m=read(run);
   if(!m||m.ms<1000)return '';
   return '<div class="paceReport"><b>'+m.average.toFixed(1)+' avg FPS</b><span>'+Math.round(m.ms/100)/10+' s · 95th percentile '+(m.p95===250?'250+':m.p95)+' ms</span></div>'
 }
 function set(value,run){display=value==='on';storage.set('fps53',display);paint(run&&states.get(run))}
 function settings(){
   return '<div class="region">Frame rate</div>'+presets('pace53',[['off','Hidden'],['on','Show average FPS']],enabled()?'on':'off')+
   '<p class="note">Target '+target+' FPS. Resolution adjusts automatically. Pause to see your average since you started driving.</p>'
 }
 return {resume,sample,read,set,settings,summary,enabled,target}
})();
