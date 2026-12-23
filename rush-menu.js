/* welcome.js */
'use strict';

// Handling is a personal control. Shared races and ranked runs decide
// separately whether the assist applies.
function selectedAssist(){return welcome.assisted()}
function setAssist(value){welcome.setAssisted(value)}

const welcome=(()=>{
 let screen,backButton,assist,quickPending=false;
 const cityStart={Bengaluru:'east',Delhi:'ring-del',Kolkata:'kol-howrah'};
 const quickRoad=city=>{
   const recent=storage.get('recent65',{})?.[city];
   return routes.find(r=>r.city===city&&r.id===recent&&!r.mission)||routes.find(r=>r.id===cityStart[city])||routes.find(r=>r.city===city)||routes[0]
 };
 function syncCityActions(city){
   if(typeof roam58==='undefined'||!roam58.summary)return;
   const d=roam58.summary(city);if(!d)return;
   const quick=screen.querySelector('#continue61');
   if(quick){
     quick.hidden=!d.canResume;
     quick.textContent='↗ Resume '+d.name+' · '+d.goal;
     screen.querySelector('#welcomeTip').hidden=!!d.canResume
   }
   const fill=(action,t)=>{const label=screen.querySelector('[data-launch="'+action+'"] small');if(label)label.textContent=t};
   if(typeof india100!=='undefined')fill('india100',india100.status());
   fill('roam58',d.name+' · '+d.seen+'/9');fill('garage57',cars[ci].name);
   if(typeof events60!=='undefined'&&d.index<3)fill('events60',events60.weekly(events60.weekAt())[d.index].name)
 }
 function paintCity(){if(!screen)return;const city=routes[ri]?.city||'Bengaluru',r=quickRoad(city);screen.dataset.city=city;syncCityActions(city);screen.querySelector('#rushCity').value=city;screen.querySelector('#quickRoute').textContent=r.stops[0]+' → '+r.stops.at(-1)+' · '+kmLabel(r.km).replace(/ /g,' ');}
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
       (typeof guest63!=='undefined'&&guest63.enabled()?'<button id="save64" data-cmd="cloud63" aria-label="Sign in and sync your progress">'+device64.state()+'</button>':'')+
       '<button class="driverEntry'+(typeof guest63!=='undefined'&&guest63.enabled()?' guest64':'')+'" data-cmd="driver" aria-label="Driver profile and sign-in"  title="Driver profile and rewards">'+icon('driverIcon')+'<span data-driver-level>Lv 1</span>'+(typeof rushCloud!=='undefined'?rushCloud.badge():'')+'</button>'+
       '<button data-launch="daily" aria-label="Daily challenge" title="Daily challenge">'+icon('timer')+'<span>Daily challenge</span></button>'+
       '<button data-cmd="help" aria-label="How to play" title="How to play">'+icon('gamepad')+'<span>Controls</span></button>'+
       '<button data-cmd="audio" aria-label="Sound"></button>'+
       '<button type="button" id="startSettings" data-cmd="settings" aria-label="Drive settings" title="Drive settings">'+icon('tuneIcon')+'<span>Drive settings</span></button>'+
     '</nav>'+
   '</div>'+
   '<div class="modeHead101"><button type="button" id="back101" data-launch="main101">'+icon('prev')+'Back</button><h2>All modes</h2></div>'+
   '<div class="launchGrid">'+
     '<h1 class="startBrand" id="startTitle"><span>Highway</span><em>Rush<i aria-hidden="true"></i></em></h1>'+
     '<div class="startMotor"><div><img alt="" draggable="false" fetchpriority="high"></div></div>'+
     '<div class="heroCarInfo">'+
       '<button data-launch="prevCar" aria-label="Previous car">'+icon('prev')+'</button>'+
       '<button class="openGarage" data-launch="garage" aria-label="Garage · Change car" title="Change car and route">'+garageIcon+'<span><strong id="heroCarName"></strong><small id="heroCarVariant"></small></span><b>Garage</b></button>'+
       '<button data-launch="nextCar" aria-label="Next car">'+icon('next')+'</button></div>'+
     '<section class="startRun" aria-label="Start a drive">'+
       '<div class="rainStart1000"><p id="welcomeTip"></p><button type="button" id="continue61" data-launch="continue61" hidden></button>'+
       '<button type="button" id="monsoon1000" data-launch="monsoon" title="Drive this car at night in heavy rain. Auto throttle until you use a pedal." aria-label="Monsoon night drive with automatic throttle">'+
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14a4 4 0 0 1 .5-8 6.2 6.2 0 0 1 11.8 1 3.6 3.6 0 0 1 1.2 7M9 12l-2 4m7-4l-3 6m7-2l-2 4M7 19l-1 2"/></svg>Monsoon</button></div>'+
       '<div class="driveNow"><button id="quickDrive" data-launch="quick" aria-label="Quick drive" aria-describedby="quickRoute" aria-keyshortcuts="Enter">'+icon('flag')+'<span><strong>Quick drive</strong><small id="quickRoute"></small></span></button>'+
       tile('online',friends,'Multiplayer','2–12 players')+'</div>'+
     '</section>'+
   '</div>'+
   '<nav class="launch101" aria-label="More ways to drive">'+
     '<button type="button" id="quickPlay1000" data-launch="quick1000">'+icon('bolt')+'<span>Quick Play<small>Daily trio</small></span></button>'+
     '<button type="button" data-launch="explore101">'+icon('pin')+'Free roam</button>'+
     '<button type="button" data-launch="story101">'+icon('flag')+'Story mode</button>'+
     '<button type="button" data-launch="modes101" id="modes101"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>All modes</button>'+
   '</nav>'+
   '<section class="driveBar" aria-label="Drive setup">'+
      '<button data-cmd="settings" class="driveSetup45" title="All driving preferences">'+icon('dial')+'<span id="startSettingsSummary"></span></button>'+
      '<div class="startOptions">'+choice('handling','Handling')+choice('traffic','Traffic')+choice('weather','Weather')+'</div>'+
      '<button type="button" class="quickGyro" id="quickGyro" data-cmd="gyroToggle" aria-pressed="false">'+icon('gamepad')+'Tilt steering</button>'+
      '<span class="quickGyroInfo" id="quickGyroInfo" role="status"></span>'+
   '</section>'+
   (typeof roam58==='undefined'?'':'<nav class="streets60" aria-label="Explore your city">'+
       (typeof india100!=='undefined'?'<button id="india100" data-launch="india100"><strong>V100</strong><span>After Hours<small>Seven city tour</small></span></button>':'')+
       '<button data-launch="roam58">'+icon('pin')+'<span>Free roam<small>Choose a stop</small></span></button>'+
       '<button data-launch="garage57">'+icon('dial')+'<span>Workshop<small>Customise car</small></span></button>'+
       '<button data-launch="crew59">'+icon('leagueIcon')+'<span>My crew<small>2–12 players</small></span></button>'+
       '<button data-launch="events60">'+icon('eventIcon')+'<span>This week<small>City challenges</small></span></button></nav>')+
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
 function menu(all,focus=true){
   screen.dataset.menu=all?'all':'main';
   screen.scrollTop=0;
   if(focus)screen.querySelector(all?'#back101':'#modes101')?.focus({preventScroll:true})
 }
 function show(focus=false){
  if(mode!=='home'||modal.open)return;
  menu(false,false);
  const tip=screen.querySelector('#welcomeTip');
  const hint=typeof encore!=='undefined'?encore.hint():'';
  const profile=typeof driverProfile!=='undefined'&&driverProfile.read?.();
  const returnHint=profile?.finishes?profile.name+' · '+(profile.lv===50?'Level 50':(100-profile.xp%100)+' XP to level '+(profile.lv+1)):'';
  tip.textContent=returnHint||hint||(window.matchMedia?.('(pointer: coarse)').matches?'Hold the pedal to drive. Drag the wheel to steer.':'Hold W to drive. Steer with A and D.');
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
  if(typeof quick1000!=='undefined')quick1000.sync();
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
  if(action==='monsoon')return quick1000.monsoon();
  if(action==='quick1000')return quick1000.startRace();
  if(action==='modes101'||action==='main101')return menu(action==='modes101');
  if(action==='explore101')action='roam58';
  if(action==='story101')action='jobs';
  if(action==='events60'&&typeof events60!=='undefined'&&typeof roam58!=='undefined'){
   const place=roam58.summary(routes[ri].city);
   if(place&&place.index<3){events60.open(events60.weekly(events60.weekAt())[place.index].id);return}
  }
  if(action==='continue61'){command(action);return}
  if(['india100','cup','events','league','arcade','roam58','garage57','events60','crew59'].includes(action)){command(action);return}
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
  if(screen.dataset.menu==='all'){
   // Let selects and buttons handle keyboard input without also driving the garage.
   if(event.code==='Escape'&&event.target?.tagName!=='SELECT'){
     event.preventDefault();if(!event.repeat)menu(false)
   }
   if(['Escape','Enter','ArrowLeft','ArrowRight'].includes(event.code))event.stopImmediatePropagation();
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
  const refresh=()=>{if(!document.hidden&&mode==='home'){if(!screen.hidden&&typeof quick1000!=='undefined')quick1000.sync();paintTime();if(typeof cityWeather!=='undefined')cityWeather.syncHome(routes[ri])}};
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
 const prompt=()=>touch()?'Hold pedal · Drag wheel':'Hold W · Steer with A / D';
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
   special:o.special,flashUntil:o.flashUntil,incidentUntil:o.incidentUntil,cautionUntil:o.cautionUntil,
   paint:o.paint,stripe:o.stripe,queued:o.queued,
   rival:o.rival,ghost:o.ghost,car:o.car,art:o.art,road:o.road,finishTime:o.finishTime,
   damage:damage(o.damage),merge:turn(o.merge),pullOut:turn(o.pullOut),
   boarding:o.boarding&&{q:o.boarding.q,left:o.boarding.left,fare:o.boarding.fare}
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
 const price=c=>prices[c.id]??(Number.isFinite(c.storyPrice)&&c.storyPrice>0?Math.round(c.storyPrice):
   Math.min(125000,Math.max(8500,Math.round(((c.hp?.[0]||165)-65)*3.1)*100)));
 // The same deterministic inspection follows an offer into the garage, even
 // when the player negotiates or buys it just before midnight in India.
 const number=(val,max=1e9)=>Math.max(0,Math.min(max,Math.floor(Number(val)||0)));
 function inspectStock(c,day=dayAt()){
   const seed=day+number(c.year)+Math.floor(number(c.km)/1000);
   const owners=1+seed%3,tyre=38+seed%54;
   return {owners,tyre,drive:61+(seed*13)%36,brake:55+(seed*7)%40,
     record:['Complete','One missing invoice','Two missing invoices'][owners-1]}
 }
 function acquire(d,c,paid,day){
   d.owned.push(c.id);d.cash-=paid;
   const stock=day==null?{owners:0,tyre:100,drive:100,brake:100}:inspectStock(c,day);
   d.custom['book-'+c.id]={...stock,paid,metres:0,services:0}
 }
 function book(c,d=read()){
   const row=d.custom['book-'+c.id]||{};
   return {gears:row.gears===true,guard:row.guard===true,owners:number(row.owners,3),paid:number(row.paid),drive:number(row.drive??100,100),
     brake:number(row.brake??100,100),tyre:number(row.tyre??100,100),metres:number(row.metres),services:number(row.services)}
 }
 function report(b){
   return '<div class="stock91">'+[['Engine',b.drive],['Brakes',b.brake],['Tyres',b.tyre]].map(([part,v])=>
     '<div><span>'+part+'</span><strong>'+v+'%</strong><meter aria-label="'+part+' life" max="100" low="60" high="82" optimum="100" value="'+v+'"></meter></div>').join('')+'</div>'
 }
 // Health never disables a car. Even an empty wallet can recover on an
 // easier contract. Only the private per-run copy receives the modifiers.
 const careParts={drive:['Engine service',13],brake:['Brake overhaul',9],tyre:['New tyres',8]};
 const hardware={gears:['Short gearing',2900,'+5% acceleration · −2% top speed'],guard:['Heavy-duty liners',2100,'Halve wear from impacts and distance']};
 function mechanical(g,d){
   const b=book(g.car,d),u=upgrades(g.car);
   const hp=(1-(100-b.drive)*.0008)*(b.gears?1.05:1);
   g.stats={...g.stats,accel:g.stats.accel*hp,top:g.stats.top*(b.gears?.98:1)};
   g.upgrades={...u,tyres:u.tyres-(100-b.tyre)*.02,brakes:u.brakes-(100-b.brake)*.02}
 }
 function wear(g,d){
   const b=book(g.car,d),distance=number(g.dist);
   b.metres+=distance;
   const loss=(km,hits)=>Math.ceil((distance/km+number(g.hits,12)*hits)*(b.guard?.5:1));
   if(distance){
     b.drive=Math.max(0,b.drive-loss(6500,1.5));b.tyre=Math.max(0,b.tyre-loss(2700,1));
     b.brake=Math.max(0,b.brake-loss(4000,1.25))
   }
   d.custom['book-'+g.car.id]=b;
   return Math.min(b.drive,b.brake,b.tyre)<50?'<p class="note">Parts below 50% · Visit the Story workshop to restore performance.</p>':''
 }
 const rate=(b,key)=>careParts[key]?(100-b[key])*careParts[key][1]:b[key]?0:hardware[key][1];
 function serviceItems(b,d){
   return '<p class="note">Engine, brakes and tyres wear with distance and contact. Servicing restores acceleration, braking and grip. No automatic charges.</p>'+
    Object.entries({...careParts,...hardware}).map(([k,[label,,effect]])=>{
      const cost=rate(b,k);
      return '<div class="lineItem"><span>'+label+'<small>'+(effect||b[k]+'% life')+'</small></span>'+
       '<button class="secondary" data-cmd="fit92-'+k+'" '+(!cost||d.cash<cost?'disabled':'')+'>'+
       (cost?money(cost):effect?'Installed':'Healthy')+'</button></div>'
    }).join('')+'<small>'+b.services+' services completed</small>'
 }
 function fit(key){
   const d=read(),c=cars[ci],b=book(c,d);
   if(!d.owned.includes(c.id)||!Object.hasOwn({...careParts,...hardware},key))return;
   const cost=rate(b,key);
   if(cost>0&&cost<=d.cash){
     if(careParts[key]){b[key]=100;b.services++}else b[key]=true;
     d.custom['book-'+c.id]=b;d.cash-=cost;save(d);refresh()
   }
   workshop()
 }
 function history(c,d){
   const b=book(c,d);
   return '<section class="log91"><b>'+number(number(c.km)+b.metres/1000).toLocaleString('en-IN')+' km · '+
    (b.paid?money(b.paid)+' paid':starters.includes(c.id)?'Starter car':'Owned')+'</b><small>'+
    (b.owners?b.owners+' prior owner'+(b.owners===1?'':'s')+' · ':'')+
    (b.metres/1000).toFixed(1)+' km with you</small>'+report(b)+'</section>'
 }
 function compare(){
   if(mode!=='home'||panel!=='market')return;
   const d=read();
   sheet('Compare used cars','<p class="note">Today’s Story stock, sorted by average part life. Prices and condition are simulated.</p>'+
    offers().map(o=>({...o,b:inspectStock(o.c,o.day)})).sort((a,b)=>(b.b.drive+b.b.brake+b.b.tyre)-(a.b.drive+a.b.brake+a.b.tyre)).map(({c,ask,b})=>
     '<section class="log91"><b>'+c.year+' '+c.name+' · '+money(ask)+'</b><small>'+b.record+' · '+b.owners+' previous owner'+(b.owners===1?'':'s')+'</small>'+report(b)+
     (d.owned.includes(c.id)?'<small>Already owned</small>':btn('offer-'+c.id,'Review offer'))+'</section>').join('')+btn('market','Back to offers'))
 }
 function read(){
   const d=storage.get('careerV1',null)||{};
   const valid=new Set(cars.map(c=>c.id));
   return {custom:d.custom&&typeof d.custom==='object'&&!Array.isArray(d.custom)?{...d.custom}:{},
    cash:Number.isFinite(d.cash)?Math.max(0,Math.floor(d.cash)):2500,
    owned:[...new Set([...starters.filter(id=>valid.has(id)),...(Array.isArray(d.owned)?d.owned.filter(id=>valid.has(id)):[])])],
    jobs:d.jobs&&typeof d.jobs==='object'&&!Array.isArray(d.jobs)?d.jobs:{},
    upgrades:d.upgrades&&typeof d.upgrades==='object'&&!Array.isArray(d.upgrades)?d.upgrades:{},
    races:Number.isFinite(d.races)?Math.max(0,Math.floor(d.races)):0};
 }
 const save=d=>storage.set('careerV1',d);
 const owns=c=>read().owned.includes(c.id);
 const payout=m=>m.campaign?m.pay:rewards[m.id]??3500;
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
   if(go){
     const route=selectedRoute(),job=missionOf(route),long=route.longDrive;
     const otherBuild=job?.budget&&campaign94.entry(d)?.id!==c.id;
     go.dataset.locked=story&&!own?'true':'false';
     go.dataset.cmd=otherBuild?'budget95':story&&!own?'careerUnlock':job||long&&!story?'grid':story?'jobs':'raceMode';
     go.innerHTML=icon('flag')+(otherBuild?'Choose budget build':story&&!own?'Unlock car':job?'Start mission':story?'Choose mission':long?'Start drive':'Race Mode')
   }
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
   acquire(d,c,cost);save(d);if(!owns(c))return unlock();dismiss();showCar(ci);showRoute(ri);refresh();
   panel='careerBought';sheet('Added to your garage',banner()+'<p>'+c.name+' is yours. Take it into Story Mode.</p>'+btn('jobs','Choose a mission',true)+btn('close','Back to garage'))
 }
 // Optional Story duels compare penalised mission clocks. Keep the driver's
 // target fixed at launch, even if a second tab later changes the record.
 const rivals=[
   {id:'isha',name:'Isha',home:'Cooke Town',factor:.84,rule:'No contacts',ready:'My coffee hasn’t spilled once.',lost:'How did you keep that steady?',won:'Try a softer turn at the next junction.'},
   {id:'tuhin',name:'Tuhin',home:'Salt Lake',factor:.78,rule:'No red lights',ready:'I know every signal on the way.',lost:'You read that last light perfectly.',won:'Watch the next signal, not my clock.'},
   {id:'kabir',name:'Kabir',home:'Munirka',factor:.69,rule:'Beat my time',ready:'I took the last shift. Try my time.',lost:'I’ll shave a second off that.',won:'My last split is still the one to beat.'}
 ];
 function record(d,r){
   const x=d.custom['duel-'+r.id]||{};
   return {wins:number(x.wins),losses:number(x.losses),last:x.last===true,margin:Math.max(-9999,Math.min(9999,Number(x.margin)||0))}
 }
 function opponent(m,d=read()){
   if(!m?.seconds)return;
   const r=rivals.find(p=>p.id===d.custom.opponent);
   if(!r)return;
   const s=record(d,r);
   const pace=r.factor-Math.max(-.04,Math.min(.08,.02*(s.wins-s.losses)));
   return {...r,seconds:Math.ceil(m.seconds*pace)}
 }
 function rivalBoard(){
   const d=read();
   panel='rivals93';
   sheet('Story rivals','<p>Choose a time rival for your contracts. Each one remembers your record and adjusts their pace. Beat their time and rule for 600 extra Story credits per win.</p>'+
    rivals.map(r=>{
      const s=record(d,r),active=d.custom.opponent===r.id;
      return '<section class="log91"><b>'+r.name+' · '+r.home+'</b><small>'+s.wins+' wins · '+s.losses+' losses · '+r.rule+'</small>'+
        '<p>“'+(s.wins+s.losses?s.last?r.lost:r.won:r.ready)+'”</p>'+
        (s.wins+s.losses?'<small>Last duel · '+(s.last?'Win':'Loss')+' · '+Math.abs(s.margin).toFixed(1)+' s '+(s.margin>0?'ahead':'behind')+'</small>':'')+
        btn('duel93-'+r.id,(active?'Keep ':'Challenge ')+r.name,active)+'</section>'
    }).join('')+btn('duel93-off','Drive without a rival')+btn('jobs','Back to Story'))
 }
 function settle(g,d,success){
   const r=g.clock93;if(!r)return '';
   const s=record(d,r),t=g.time+(g.reds||0)*5+(g.hits||0)*3+(g.arrival?.penalty||0);
   const fault=!success?'Complete the mission':r.id==='isha'&&g.hits?'Contact recorded':r.id==='tuhin'&&g.reds?'Red light recorded':'';
   s.margin=Math.round((r.seconds-t)*100)/100;
   s.last=!fault&&t<r.seconds;
   if(s.last){s.wins++;d.cash+=600}else s.losses++;
   d.custom['duel-'+r.id]=s;
   return '<section class="log91"><b>'+r.name+' · '+(s.last?'You win · +₹600':fault||'Rival wins')+'</b>'+
    '<small>'+t.toFixed(2)+' s vs '+r.seconds+' s · '+s.wins+' W / '+s.losses+' L</small><p>“'+(s.last?r.lost:r.won)+'”</p></section>'
 }
 function award(g,m,success){
   if(g.careerPaid)return g.careerReward||'';
   g.careerPaid=true;
   if(!m||g.daily||g.multi||g.tharRun||!owns(g.car))return '';
   const d=read();
   if(m.budget&&!g.series95)return '';
   const status=(m.budget?(success?campaign94.score(g,d):''):wear(g,d))+settle(g,d,success);
   if(!success){if(g.dist||g.clock93)save(d);return g.careerReward=status}
   let pay=0,bonus=0;
   if(m){const first=!d.jobs[m.id];pay=payout(m);bonus=first?1000:0;d.jobs[m.id]=(Number(d.jobs[m.id])||0)+1}
   else return '';
   d.cash+=pay+bonus;save(d);
   if(typeof driverProfile!=='undefined')driverProfile.delivered(g);
   g.careerReward='<div class="careerReward"><span>'+(m?'Delivery payment':'Race prize')+(bonus?' + '+(m?'first completion':'clean driving')+' bonus':'')+'</span><strong>+'+money(pay+bonus)+'</strong><small>Wallet '+money(d.cash)+'</small></div>'+status;
   return g.careerReward
 }
 function raceMode(){
   if(mode!=='home')return;
   setBrowse(false);clearJob();
   panel='careerRace';
   sheet('Race Mode','<p>Choose a race type. All '+cars.length+' cars are free to select. Career money and unlocks stay in Story Mode.</p>'+
      '<div class="careerModes">'+btn('careerBots','AI race · 1–3 rivals',true)+btn('careerOnline','Live multiplayer · 2–12 players')+btn('careerFree','Free drive · practise solo')+'</div>'+btn('close','Back to garage'))
 }
 const parts={tyres:['Sport tyres',2200],brakes:['Performance brakes',1800],suspension:['Suspension kit',2400]};
 function upgrades(c){const u=read().upgrades[c.id]||{};return Object.fromEntries(Object.keys(parts).map(k=>[k,Math.max(0,Math.min(2,Math.floor(Number(u[k])||0)))]))}
 function repairCost(d){return Math.ceil(Math.max(0,Number(d)||0)/5)*85}
 function charge(cost){const d=read(),paid=Math.min(d.cash,Math.max(0,Math.round(cost)));d.cash-=paid;save(d);return paid}
 function workshop(){
   const d=read(),c=cars[ci],u=upgrades(c);if(!owns(c))return unlock();
   panel='workshop';sheet(c.name+' · Workshop',banner()+history(c,d)+serviceItems(book(c,d),d)+'<p>Permanent upgrades for Story Mode. Other modes use stock cars.</p>'+
     Object.entries(parts).map(([k,[label,base]])=>'<div class="lineItem"><span>'+label+'<small>Level '+u[k]+' / 2</small></span><button class="secondary" data-cmd="upgrade-'+k+'" '+(u[k]===2||d.cash<base*(1+u[k])?'disabled':'')+'>'+(u[k]===2?'Maxed':money(base*(1+u[k])))+'</button></div>').join('')+
     (typeof garage57!=='undefined'?btn('g57-build','Tune, intake & repair crew')+btn('garage57','Paint, alloys & plate'):'')+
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
     (rows[0]?.perk?' Your reputation saves another '+rows[0].perk+'% on each car.':'')+'</p>'+btn('compare91','Compare condition')+'<div class="mkStock">'+cards+'</div>'+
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
     report(inspectStock(c,quote.day))+'<div class="mkBill"><span>Story price <s>'+money(price(c))+'</s></span><strong>'+money(ask)+'</strong></div>'+
     (typeof garage57!=='undefined'?btn('g57-deal-'+c.id+'-'+quote.day+'-'+ask,'Inspect & negotiate'):'')+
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
   acquire(d,c,ask,day);save(d);
   if(!owns(c))return market('Saving is unavailable. Check browser storage before buying.');
   setBrowse(true);dismiss();showCar(cars.indexOf(c),true);showRoute(ri);
   panel='careerBought';sheet('Added to your garage',banner()+
     '<p>'+c.name+' is ready for your next Story mission.</p>'+btn('jobs','Choose a mission',true)+btn('careerWorkshop','Open workshop')+btn('market','Back to offers'))
 }
 function action(cmd){
   if(cmd==='rivals93'&&mode==='home'){rivalBoard();return true}
   if(cmd.startsWith('duel93-')&&panel==='rivals93'&&mode==='home'){
     const d=read(),r=rivals.find(p=>p.id===cmd.slice(7));
     d.custom.opponent=r?.id||'';save(d);showRoute(ri);panel='jobs';openJobs();return true
   }
   if(cmd.startsWith('fit92-')&&mode==='home'&&panel==='workshop'){fit(cmd.slice(6));return true}
   if(cmd==='compare91'){compare();return true}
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
       d.owned=d.owned.filter(id=>id!==c.id);delete d.upgrades[c.id];delete d.custom['book-'+c.id];delete d.custom[c.id+'-intake'];d.cash+=Math.floor(price(c)*.65);save(d);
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
 return {opponent,mechanical,book,inspectStock,acquire,report,offers,market,active,setBrowse,read,owns,price,money,payout,upgrades,repairCost,charge,banner,refresh,unlock,award,raceMode,action}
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
   if(g.wiper){
     // Integrate the automatic blade, keeping its angle continuous even as
     // the rain eases. Manual FAST and OFF remain entirely driver-controlled.
     const auto=g.wiper===1&&prefs.rain&&typeof rainPocket==='function';
     const rate=auto?.52+rainPocket(g,true)*(1-.74*(g.tunnel56||0))+.29*clamp((g.v||0)/180,0,1):1;
     g.wipeClock+=dt*rate
   }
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
     g.police={police:true,type:'cab',z:Math.max(0,g.dist-28),x:g.x,v:g.v,stop:0,hidden:false,
       level:1,heat:0,lastTicket:count,call:0};
     message('Police pursuing · pull over and stop','hit',2.5)
   }
   const p=g.police;if(!p)return;
   // Pressure grows from continued speeding or another camera ticket.
   // Respecting the limit lets it subside. No additional fines or contact.
   const limit=g.speedChecks?.[Math.max(0,(g.checkIndex||1)-1)]?.limit||100;
   p.limit=limit;
   const over=g.v-limit;
   p.heat=clamp(p.heat+Math.max(0,count-p.lastTicket)*7+
     (over>0?Math.min(1.7,.4+over/70):g.v<8?0:-1.7)*dt,0,19);
   p.lastTicket=count;
   const level=p.heat>=14?3:p.heat>=6?2:1;
   if(level>p.level){
     message(level===3?'Close pursuit · stop safely':'Patrol closing in · ease off','hit',1.45);
     p.call=0
   }
   p.level=level;p.call-=dt;
   if(p.call<=0&&g.v>=8){
     if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx&&sound.tick){
       sound.tick(485+level*48,.36-level*.045,'triangle',.071,770+level*80);
       if(level===3)sound.tick(995,.33,'sine',.038,538)
     }
     p.call=level===3?4.3:level===2?7.4:12
   }
   const gap=level===3?7.7:level===2?9.8:12,gain=1.4+(level-1)*.78;
   p.v+=(Math.max(0,g.v+(g.dist-p.z-gap)*gain)-p.v)*Math.min(1,dt*(1.5+level*.5));
   p.z=Math.max(0,Math.min(g.dist-7,p.z+p.v*dt/3.6));p.x+=(g.x-p.x)*Math.min(1,dt*(.35+level*.4));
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
   const manual=g.motorState?.manual===true;
   if(controls.dataset&&controls.dataset.manual!==String(manual))controls.dataset.manual=String(manual);
   gear.textContent=g.motorState?.manual?'M'+g.motorState.gear:'AUTO';
   wiper.textContent=['WIPER OFF','WIPER AUTO','WIPER FAST'][g.wiper??1];
   for(const [cmd,d] of [['turnL',-1],['turnR',1]])controls.querySelector('[data-cmd='+cmd+']').setAttribute('aria-pressed',String(g.indicator===d));
   const police=$('#policeStatus');police.hidden=!g.police;
   if(g.police){
     const p=g.police;
     const cue=g.v<8?'Hold stop '+Math.ceil(3-p.stop)+'s':g.v>p.limit?'Slow to '+p.limit+' · stop safely':'Stop for 3s';
     const text='POLICE '+p.level+'/3 · '+cue;
     if(police.dataset&&police.dataset.level!==String(p.level))police.dataset.level=p.level;
     if(police.textContent!==text)police.textContent=text
   }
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
   if(typeof reel1000!=='undefined')reel1000.stop();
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
   if(typeof reel1000!=='undefined')reel1000.mount(run,node,()=>pause(s));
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
/* reel1000.js */
'use strict';
// Build a vertical video only after an explicit tap. Reuse the saved solo
// poses and world renderer. No screen capture, microphone or radio signal.
const reel1000=(()=>{
 let active;
 const width=720,height=1280,seconds=15;
 const codec=()=>typeof MediaRecorder==='function'&&
   ['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm']
   .find(type=>MediaRecorder.isTypeSupported?.(type));
 function available(run){
   return run&&!run.multi&&!run.roam&&!run.tharRun&&driveMemory.length(run)>=30&&
    typeof HTMLCanvasElement!=='undefined'&&HTMLCanvasElement.prototype.captureStream&&codec()
 }
 // Original score, with a continuously pitched motor following the replay.
 // The destination is the export stream only.
 function score(audio,duration){
   const out=audio.createMediaStreamDestination(),master=audio.createGain();
   master.gain.value=.68;master.connect(out);
   const start=audio.currentTime+.02;
   const tone=(hz,end,at,len,gain,type)=>{
     const oscillator=audio.createOscillator(),vol=audio.createGain();
     oscillator.type=type;oscillator.frequency.setValueAtTime(hz,at);
     oscillator.frequency.exponentialRampToValueAtTime(end,at+len);
     vol.gain.setValueAtTime(.001,at);vol.gain.exponentialRampToValueAtTime(gain,at+.009);
     vol.gain.exponentialRampToValueAtTime(.001,at+len);
     oscillator.connect(vol);vol.connect(master);oscillator.start(at);oscillator.stop(at+len)
   };
   const root=[55,65.41,49,43.65];
   for(let i=0;i*.125<duration-.12;i++){
     const at=start+i*.125,base=root[Math.floor(i/16)%4];
     if(i%4===0)tone(136,39,at,.21,.66,'sine');
     if(i%4===2)tone(3850,1940,at,.048,.047,'square');
     if(i%4===1||i%8===6)tone(base,base,at,.22,.42,'triangle');
     if([0,3,7,10,14].includes(i%16)){
       const note=base*[4,6,8,9,8][[0,3,7,10,14].indexOf(i%16)];
       tone(note,note,at,.29,.21,'triangle');tone(note*2,note*2,at+.12,.19,.066,'sine')
     }
   }
   const motor=audio.createOscillator(),volume=audio.createGain(),filter=audio.createBiquadFilter();
   motor.type='sawtooth';filter.frequency.value=510;volume.gain.value=.14;
   motor.connect(filter);filter.connect(volume);volume.connect(master);
   motor.start(start);motor.stop(start+duration);
   master.gain.setValueAtTime(.68,start+duration-.38);master.gain.linearRampToValueAtTime(0,start+duration);
   return {out,drive:v=>motor.frequency.setTargetAtTime(40+v*.31,audio.currentTime,.06)}
 }
 function overlay(c,f,t,duration){
   const lime='#d4ff42',white='#fffef4';
   const grad=c.createLinearGradient(0,0,0,height);
   for(const [stop,color] of [[0,'#031220f2'],[.34,'#06132100'],[.62,'#06132100'],[1,'#03111ffc']])grad.addColorStop(stop,color);
   c.fillStyle=grad;c.fillRect(0,0,width,height);
   function label(text,y,size,color=white,font='Race'){
     c.fillStyle=color;c.font='700 '+size+'px '+font+', sans-serif';c.textAlign='center';
     c.fillText(text,width/2,y,640)
   }
   const city=['Bengaluru','Delhi','Kolkata','Mumbai'].includes(f.route.city)?f.route.city:'India';
   label(city.toUpperCase()+'   /   INDIA',157,26,lime,'Body');
   label('HIGHWAY RUSH',236,81);
   const end=t>duration-2.55;
   label(end?'RACE THE DAILY CHALLENGE':Math.round(f.v)+' KM/H',1005,end?48:86,lime);
   label(end?'Play in your browser':'Highway Rush  •  Play in your browser',1053,28,white,'Body');
   c.fillStyle='#ffffff47';c.fillRect(92,1090,536,6);
   c.fillStyle=lime;c.fillRect(92,1090,536*Math.min(1,t/duration),6)
 }
 // Interpolate the ten-Hz pose buffer for fluid 30 Hz output. Never mutate
 // saved poses, advance physics or blend actors across a traffic despawn.
 function sample(run,n,position){
   const i=Math.max(0,Math.min(n-1,Math.floor(position))),u=position-i;
   const a=driveMemory.at(run,n-i),b=driveMemory.at(run,Math.max(1,n-i-1));
   const mix=(x,y,keys)=>{
     for(const key of keys)if(Number.isFinite(x[key])&&Number.isFinite(y[key]))x[key]+=(y[key]-x[key])*u
   };
   mix(a,b,['time','dist','v','x','vx','yaw','steer','bodyRoll','drift','lensTime']);
   if(a.rushRide&&b.rushRide)mix(a.rushRide,b.rushRide,['height','pitch']);
   for(let j=0;j<a.traffic.length;j++){
     const x=a.traffic[j],y=b.traffic[j];
     if(y&&x.kind===y.kind&&Math.abs(x.z-y.z)<8&&Math.abs(x.x-y.x)<1)mix(x,y,['x','z','yaw','v'])
   }
   for(const key of ['pursuit','rival'])if(a[key]&&b[key])mix(a[key],b[key],['x','z','yaw','v']);
   return a
 }
 function paint(s,t){
   const {canvas,run,car,sprite,n,duration}=s,c=canvas.getContext('2d'),p=Math.min(1,t/duration);
   const f=sample(run,n,p*(n-1));
   f.car=car;f.sprite=sprite;f.publicReel=true;
   if(typeof resizeWorld==='function'&&(world.width!==width||world.height!==height)){
     s.sized=true;resizeWorld(true)
   }
   const gl=world.dataset.renderer==='webgl2';
   const yaw=s.calm?0:27*Math.pow(1-p,4)-19*Math.pow(p,5);
   f.photo={gl,yaw,elevation:.21,zoom:Math.min(.98,.56*world.height/world.width)};
   const old=prefs.view;
   try{
     prefs.view='chase';drawFrame(f);
     const w=world.width,h=world.height,r=width/height;
     const sw=Math.min(w,h*r),sh=sw/r;
     function copy(layer){
       const factor=layer.width/w,ys=layer.height/h;
       c.drawImage(layer,(w-sw)*.5*factor,(h-sh)*.5*ys,sw*factor,sh*ys,0,0,width,height)
     }
     c.fillStyle='#08101b';c.fillRect(0,0,width,height);
     if(world.dataset.renderer==='webgl2'){copy($('#horizon3d'));copy($('#track3d'))}
     copy(world);
     overlay(c,f,t,duration);s.score?.drive(f.v)
   }finally{prefs.view=old}
 }
 function cancel(s){
   if(!s)return;
   s.cancelled=true;cancelAnimationFrame(s.id);
   s.reject?.(new Error('Video cancelled'));
   if(s.recorder?.state==='recording')s.recorder.stop();
   s.stream?.getTracks().forEach(track=>track.stop());
   s.audio?.close().catch(()=>{});
   if(s.sized){s.sized=false;resizeWorld()}
   if(active===s)active=null
 }
 function stop(){cancel(active)}
 async function record(run,progress=()=>{},withSound=true){
   if(!available(run)||active)throw Error('Video unavailable');
   const n=Math.min(driveMemory.length(run),seconds*10+1),duration=Math.min(seconds,(n-1)/10);
   const s=active={run,n,duration,canvas:document.createElement('canvas'),car:{...run.car,publicReel:true},
     sprite:art((run.car.sprite||run.car.id)+'-r'),calm:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
   const visibility=()=>{if(document.hidden)cancel(s)};
   document.addEventListener('visibilitychange',visibility);
   try{
     if(withSound){
       const Audio=window.AudioContext||window.webkitAudioContext;
       if(Audio){s.audio=new Audio();await s.audio.resume()}
     }
     if(!s.sprite.naturalWidth)await s.sprite.decode();
     if(s.cancelled)throw Error('Video cancelled');
     s.canvas.width=width;s.canvas.height=height;
     paint(s,0);
     s.stream=s.canvas.captureStream(30);
     if(s.audio){
       s.score=score(s.audio,duration);
       for(const track of s.score.out.stream.getAudioTracks())s.stream.addTrack(track)
     }
     const type=codec(),chunks=[];
     const recorder=s.recorder=new MediaRecorder(s.stream,{mimeType:type,videoBitsPerSecond:5500000});
     const blob=await new Promise((resolve,reject)=>{
       s.reject=reject;
       recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
       recorder.onerror=()=>reject(Error('Video encoder failed'));
       recorder.onstop=()=>chunks.length?resolve(new Blob(chunks,{type:type.split(';')[0]})):reject(Error('No frames recorded'));
       recorder.start();
       const start=performance.now();let last=-1;
       function tick(now){
         if(s.cancelled)return;
         try{
           const t=Math.max(0,(now-start)/1000),frame=Math.floor(t*30);
           if(frame!==last){paint(s,Math.max(0,t));last=frame;progress(Math.min(1,t/duration))}
           if(t>=duration)recorder.stop();else s.id=requestAnimationFrame(tick)
         }catch(error){reject(error)}
       }
       s.id=requestAnimationFrame(tick)
     });
     return blob
   }finally{
     document.removeEventListener('visibilitychange',visibility);
     cancel(s);
     if(g===run&&mode==='done')try{drawFrame({...run})}catch{}
   }
 }
 function mount(run,node,pause){
   if(!available(run))return;
   const wrap=document.createElement('div'),button=document.createElement('button'),hint=document.createElement('small');
   wrap.className='export1000';button.type='button';button.textContent='Make vertical video';
   hint.textContent='9:16 · Up to 15s · '+(sound.enabled?'Original audio':'Muted');
   wrap.append(button,hint);node.after(wrap);
   let blob;
   button.onclick=async e=>{
     e.stopPropagation();
     if(active){stop();return}
     if(blob){
       const ext=blob.type.includes('mp4')?'mp4':'webm',name='highway-rush.'+ext;
       if(typeof File==='function'&&navigator.share&&navigator.canShare){
         const files=[new File([blob],name,{type:blob.type})];
         try{if(navigator.canShare({files})){await navigator.share({files,title:'Highway Rush'});return}}
         catch(error){if(error.name==='AbortError')return}
       }
       const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);
       a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
     }
     pause();node.disabled=true;button.textContent='Cancel video';
     try{
       blob=await record(run,p=>hint.textContent='Making video · '+Math.round(p*100)+'%',sound.enabled);
       button.textContent='Save or share video';hint.textContent='Ready · '+(blob.size/1e6).toFixed(1)+' MB'
     }catch(error){
       button.textContent='Make vertical video';hint.textContent=error.message==='Video cancelled'?'Cancelled':'Video unavailable · Try the photo card'
     }finally{node.disabled=false}
   }
 }
 return {mount,stop,record}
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
   const quickBonus=run.daily?.quick?quick1000.complete(run)?.bonus||0:0;
   const xp=quickBonus+30+10*km+(clean?20:0)+(run.arcade?Math.min(30,2*run.arcade.hits+3*run.arcade.perfect):0);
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
    (typeof rushCloud!=='undefined'?rushCloud.panel():(typeof guest63!=='undefined'&&guest63.enabled()?guest63.panelLink()+'<p class="dpCopy">'+(device64.local()?'A new account can copy this device save. Existing cloud progress stays separate.':'Your latest changes are in this tab only. Free some browser storage before signing in.')+'</p>':'')+'<p class="dpCopy" role="status">'+(unsaved||typeof device64!=='undefined'&&!device64.local()?'Storage unavailable. Progress lasts until this tab closes.':saved?'Saved to this browser.':'Progress stays in this browser.')+'</p>')+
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
     const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,invite:member.invite,token:member.token,...extra}),cache:'no-store',credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'no-referrer',keepalive:op==='score'||op==='warScore',signal:ctl.signal});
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
 // Seasons use the persisted weekly bests. Replaying or resending a
 // stage cannot inflate points and a tie always earns the same bonus.
 function season(d,first){
   const roster=new Map(d.members.map(m=>[m.seat,{seat:m.seat,name:m.name,points:0,cities:0}]));
   for(let w=first;w<first+4&&w<=d.week;w++){
     for(const r of ranked(d,w)){
       const p=roster.get(r.seat),bonus=r.count===3?Math.max(0,4-r.rank):0;
       p.points+=r.count+bonus;p.cities+=r.count
     }
   }
   const rows=[...roster.values()].sort((a,b)=>b.points-a.points||a.seat-b.seat);
   rows.forEach((r,i)=>r.rank=rows[i-1]?.points===r.points?rows[i-1].rank:i+1);
   return rows
 }
 function seasonBoard(d){
   const first=Math.floor(d.week/4)*4,rows=season(d,first),me=rows.find(p=>p.seat===d.me);
   const target=rows.length*12,count=rows.reduce((n,p)=>n+p.cities,0);
   const prev=season(d,first-4).filter(p=>p.points&&p.rank===1);
   return '<div class="lgSeason"><div class="lgPair"><b>Week '+(d.week-first+1)+' of 4 · '+stamp(first)+' – '+stamp(first+27/7)+'</b><span>'+me.points+' pts · You</span></div>'+
     '<progress max="'+target+'" value="'+count+'" aria-label="Crew stage finishes"></progress>'+
     '<span>'+count+' / '+target+' crew stages · Weeks start Monday, 00:00 IST</span></div>'+
     '<p>Earn 1 point per city each week. Finish all three to earn 3, 2 or 1 bonus points for first, second or third. Ties share points.</p>'+
     rows.map(p=>'<div class="lgPair"><span>'+(p.points?'#'+p.rank:'–')+'</span><b>'+esc(p.name)+(p.seat===d.me?' · You':'')+'</b><span>'+p.cities+'/12 stages</span><strong>'+p.points+' pts</strong></div>').join('')+
     (prev.length?'<p>Last season · '+prev.map(p=>esc(p.name)).join(' &amp; ')+' · '+prev[0].points+' pts</p>':'')
 }
 // Fixed seeds distribute byes evenly. A pending matchup stays empty
 // until one of its drivers has a time. Never let an empty slot win.
 function bracket(d,cup){
   const roster=new Map(ranked(d,cup.week).map(p=>[p.seat,p]));
   let seeds=[0,1];
   while(seeds.length<cup.seats.length)seeds=seeds.flatMap(i=>[i,seeds.length*2-i-1]);
   let drivers=seeds.map(i=>roster.get(cup.seats[i]));
   const rounds=[];
   while(drivers.length>1){
     const n=drivers.length,stage=n===16?-1:(cup.final+4-Math.log2(n))%3;
     const cs=p=>!p?0:stage===-1?p.count===3?p.total:0:p.scores[stage];
     const matches=[],next=[];
     for(let j=0;j<n;j+=2){
       const a=drivers[j],b=drivers[j+1],ta=cs(a),tb=cs(b);
       const win=ta&&(!tb||ta<tb||ta===tb&&a.seat<b.seat)?a:tb?b:null;
       matches.push({a,b,ta,tb,win});next.push(win)
     }
     rounds.push({stage,title:({16:'Last 16',8:'Quarter-finals',4:'Semi-finals',2:'Final'})[n],matches});
     drivers=next
   }
   return {rounds,winner:drivers[0]}
 }
 function tournament(d){
   const current=d.cups?.find(c=>c.week===d.week),last=d.cups?.find(c=>c.week===d.week-1);
   const winner=last&&bracket(d,last).winner;
   const archive=winner?'<p>Last week’s cup · '+esc(winner.name)+'</p>':'';
   if(!current)return archive+'<p>One knockout per week for 2–16 drivers. Race on your own schedule using this week’s City Cup bests.</p>'+
     (d.members.length<2?'Invite another driver to open the grid.':d.me===d.captain?
       '<p>As captain, pick a final city. Starting locks the current roster until Monday.</p><div class="crewCities">'+cities.map((c,i)=>btn('lgPlan'+i,c)).join('')+'</div>':
       '<p>'+esc(d.members.find(p=>p.seat===d.captain)?.name)+' can open the bracket.</p>');
   const {rounds,winner:front}=bracket(d,current);
   const mine=d.members.find(p=>p.seat===d.me),scores=mine.weeks[d.week]||[0,0,0];
   const next=rounds.find(r=>r.matches.some(m=>m.a?.seat===d.me||m.b?.seat===d.me)&&
     (r.stage<0?scores.some(s=>!s):!scores[r.stage]));
   const k=next?.stage===-1?scores.findIndex(s=>!s):next?.stage;
   const slot=(p,t,win)=>'<span'+(p&&p===win?' class="lgAdvance"':'')+'>'+(p?esc(p.name)+(p.seat===d.me?' · You':''):'Open')+'<b>'+(t?time(t):'—')+'</b></span>';
   return '<p>'+(front?'Provisional winner · <b>'+esc(front.name)+'</b>':'Live bracket · '+current.seats.length+' drivers')+'</p>'+
     (k!=null?btn('lgChase'+k,'Race '+cities[k],true):!current.seats.includes(d.me)?'<p>Grid locked. Join the next bracket on Monday.</p>':'')+
     '<p class="note">Post a time to advance, even with a bye. Faster bests can change any round until Monday 00:00 IST. Earlier seeds win a tie.</p>'+
     rounds.map(r=>'<div class="region">'+r.title+' · '+(r.stage<0?'Three-city total':cities[r.stage])+'</div>'+
       r.matches.map(m=>'<div class="lgMatch">'+slot(m.a,m.ta,m.win)+'<small>vs</small>'+slot(m.b,m.tb,m.win)+'</div>').join('')).join('')+archive
 }
 function planCup(k){
   const d=lastBoard;
   if(!d||busy||d.captain!==d.me||d.cups?.some(c=>c.week===d.week))return;
   $('#leagueCup').innerHTML='<p>Lock '+d.members.length+' drivers into this week’s knockout? The final will be in '+cities[k]+'. No new entries until Monday.</p>'+
      '<div class="lgButtons">'+btn('lgRefresh','Cancel')+btn('lgStart'+k,'Lock grid',true)+'</div>'
 }
 async function startCup(m,k){
   if(!lastBoard||busy)return;
   const ticket=epoch;busy=true;status('Opening tournament…');
   try{
     const d=await call('cup',m,{week:lastBoard.week,final:k,revision:lastBoard.revision});
     if(ticket!==epoch||panel!=='league')return;
     refresh(d);status('Grid locked · '+cities[k]+' final')
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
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
 let lastBoard=null;
 function refresh(d){
   if(panel!=='league'||!$('#leagueScores'))return;
   if(lastBoard&&d.week===lastBoard.week&&d.revision<lastBoard.revision)return;
   lastBoard=d;
   const sig=d.week+'-'+d.revision;
   if($('#leagueScores').dataset.revision!==sig){
     $('#leagueScores').dataset.revision=sig;
     $('#leagueScores').innerHTML=standings(d);
     $('#leagueSeason').innerHTML=seasonBoard(d);
     $('#leagueCup').innerHTML=tournament(d);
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
     '<p class="note">Open the same invite while signed in to recover your crew and scores on another device. Leaving deletes your league results. You can save five groups. Only one shares new times at a time.</p>'+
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
     // Returning to an existing signed-in crew must never delete its scores on cancel.
     if(ticket!==epoch||panel!=='league'||read())return;
     storage.set(key,member);
     if(read()?.token!==member.token)return status('Enable browser storage and try the same invite again.');
     draft=null;invite='';clearLink();board(member,d)
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function board(m,data){
   stop();panel='league';lastBoard=null;
   const other=invite&&invite!==m.invite;
   sheet(esc(m.title),
     (other?'<p>You have an invite to another league.</p>'+btn('lgAdd','Save this group & open invite'):'')+
     '<div id="leagueScores"></div><div id="leagueStatus" role="status"></div>'+
     btn('lgRace',icon('flag')+'Race City Cup',true)+
     '<div class="lgButtons">'+btn('lgInvite',icon('linkIcon')+'Invite')+btn('lgLive','Live room')+'</div>'+
     '<input id="lgCopy" hidden readonly aria-label="League invite">'+
     '<p>Lowest three-city total wins on Monday at 00:00 IST. Green times lead each stage. Only the best run per city counts.</p>'+
     '<details><summary>Office tournament · Knockout</summary><div id="leagueCup"></div></details>'+
     '<details><summary>Crew season · Four weeks</summary><div id="leagueSeason"></div></details>'+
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
 // Team scores are separate from private leagues. Only a weekly city
 // choice is cached. Pending times stay in this tab and never include
 // replay data, credentials, nicknames or crew membership.
 const warKey='cityWars90',pendingWar=new Map();
 let warBoard=null,warMessage='',warSending=false;
 function warReport(text){
   warMessage=text;const el=$('#lgWarResult');if(el)el.textContent=text
 }
 async function flushWar(){
   if(warSending)return;
   warSending=true;
   try{
     for(let n=0;n<6&&pendingWar.size;n++){
       const [key,entry]=pendingWar.entries().next().value;
       if(entry.week!==cityCup.weekAt()){pendingWar.delete(key);continue}
       try{
         const {mine}=await call('warScore',{},entry);
         warReport(cities[mine.team]+' · Your City Wars score · '+mine.points+'/9 pts')
       }catch(e){
         if(![400,401,403,409].includes(e.status)){
           warReport('City Wars queued in this tab · Open standings to retry');return
         }
         warReport(error(e))
       }
       if(pendingWar.get(key)===entry)pendingWar.delete(key)
     }
   }finally{warSending=false}
 }
 function warFinish(score){
   const choice=storage.get(warKey,null);
   if(!choice||choice.week!==score.week||!cities[choice.team])return;
   const key=score.week+'-'+choice.team+'-'+score.stage,old=pendingWar.get(key);
   if(!old||score.cs<old.cs)pendingWar.set(key,{...score,team:choice.team});
   warReport('Updating City Wars…');void flushWar()
 }
 function warStandings(d){
   const rows=ago=>d.board.filter(r=>r.ago===ago).sort((a,b)=>b.points-a.points||a.team-b.team);
   const standings=rows(0),last=rows(1),mine=d.mine;
   const champs=last.filter(r=>r.points&&r.points===last[0].points);
   const selected=mine&&cities[mine.team];
   const scores=mine&&[mine.bengaluru,mine.kolkata,mine.delhi];
   let rank=1;
   return '<div class="lgBanner"><b>'+(selected?selected+' · '+mine.points+'/9 pts':'City Wars')+'</b><span>Week of '+stamp(d.week)+' · Ends Monday at 00:00 IST</span></div>'+
     '<p>Best 12 drivers per team count. Each City Cup stage awards 3 points for gold, 2 for silver or 1 for bronze. Only your fastest time counts.</p>'+
     standings.map((r,i)=>{
       if(i&&standings[i-1].points!==r.points)rank=i+1;
       return '<div class="lgDriver'+(mine?.team===r.team?' mine':'')+'"><div><strong>'+(r.points?'#'+rank:'–')+'</strong><b>'+cities[r.team]+'</b><em>'+r.points+' pts</em></div>'+
       '<progress max="108" value="'+r.points+'" aria-label="'+cities[r.team]+' score"></progress><small>'+r.scorers+'/12 scoring drivers</small></div>'
     }).join('')+
     (mine?'<p>Race for '+selected+' · Your times</p><div class="crewCities">'+cities.map((city,i)=>btn('lgWarRace'+i,city+'<br>'+(scores[i]?time(scores[i]):'Race'))).join('')+'</div>':
       '<p>Pick a team for the week. Your new City Cup times will contribute to its total. Open this board first if you switch devices.</p><div class="crewCities">'+cities.map((city,i)=>btn('lgWarPick'+i,city)).join('')+'</div>')+
     '<p class="note">Team totals are public to drivers. Only you see your times. Results are player-reported.</p>'+
     (champs.length?'<p>Last week · '+champs.map(c=>cities[c.team]).join(' &amp; ')+' · '+champs[0].points+' pts</p>':'')
 }
 async function warOpen(team){
   if(typeof team==='number'&&(busy||!warBoard||warBoard.mine))return;
   stop();panel='league';busy=true;const ticket=epoch;
   sheet('City Wars','<div id="lgWars"></div><p id="leagueStatus" role="status">Loading teams…</p>'+
     '<div class="lgButtons">'+btn('lgWars','Refresh')+btn('lgWarBack','Racing crew')+'</div>');
   try{
     if(pendingWar.size)await flushWar();
     if(ticket!==epoch||panel!=='league')return;
     const join=typeof team==='number';
     const d=join?await call('warJoin',{},{team,week:warBoard.week}):await call('war',{});
     if(ticket!==epoch||panel!=='league')return;
     warBoard=d;
     storage.set(warKey,d.mine?{week:d.week,team:d.mine.team}:null);
     $('#lgWars').innerHTML=warStandings(d);
     status(pendingWar.size?'Scores queued in this tab. Refresh when online.':d.mine&&storage.get(warKey,null)?.team!==d.mine.team?'Allow browser storage to share your times.':'')
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function finish(run){
   lastMessage='';warMessage='';
   const d=run.daily,m=read();
   if(!d?.cup||d.week!==cityCup.weekAt()||(!m&&!storage.get(warKey,null)))return;
   const encoded=ghostTape.encode(run),tape=ghostTape.decode(encoded,run.route.length);
   const cs=Math.round(100*(tape?.total??(run.time+run.hits*3+run.reds*5)));
   const score={stage:d.k,week:d.week,metres:run.route.length,cs,hits:run.hits,reds:run.reds};
   warFinish(score);
   if(!m)return;
   const pending=m.pending;
   const same=pending.find(s=>s.week===score.week&&s.stage===score.stage);
   m.pending=pending.filter(s=>s.week===score.week&&s.stage!==score.stage);
   m.pending.push(same&&same.cs<cs?same:score);storage.set(key,m);
   report('Updating league…');void flush()
 }
 function result(){
   return (warMessage?'<button class="lgResult" data-cmd="lgWars">'+icon('flag')+'<b id="lgWarResult">'+esc(warMessage)+'</b>'+icon('next')+'</button>':'')+
     (lastMessage?'<button class="lgResult" data-cmd="lgStandings">'+icon('trophy')+'<b id="lgResult">'+esc(lastMessage)+'</b>'+icon('next')+'</button>':'')
 }
 function action(cmd){
   if(cmd==='lgWars'&&(mode==='home'||panel==='cupResult')){
     if(panel==='cupResult')quit();
     void warOpen();return true
   }
   if(cmd==='league'){open();return true}
   if(cmd==='lgStandings'&&panel==='cupResult'){quit();open();return true}
   if(panel!=='league')return false;
   const m=read();
   if(cmd==='close')close();
   else if(cmd==='lgWarBack'){stop();dismiss();crew59.open()}
   else if(/^lgWarPick[0-2]$/.test(cmd)&&warBoard&&!warBoard.mine){
     const k=+cmd.at(-1);
     $('#lgWars').innerHTML='<p>Race for '+cities[k]+' until Monday? You cannot change teams this week. New City Cup bests count toward team points.</p>'+
       '<div class="lgButtons">'+btn('lgWars','Cancel')+btn('lgWarJoin'+k,'Join team',true)+'</div>'
   }
   else if(/^lgWarJoin[0-2]$/.test(cmd))void warOpen(+cmd.at(-1));
   else if(/^lgWarRace[0-2]$/.test(cmd)&&warBoard?.mine){
     stop();dismiss();cityCup.open();cityCup.action('cupPick'+cmd.at(-1))
   }
   else if(cmd==='lgAdd'&&m)switchGroup(null);
   else if(/^lgUse[0-4]$/.test(cmd)){const next=groups()[Number(cmd.at(-1))];if(next)switchGroup(next)}
   else if(cmd==='lgCode')landing(true);
   else if(cmd==='lgNew')landing();
   else if(cmd==='lgCreate'||cmd==='lgJoin')void enter(cmd==='lgJoin');
   else if(/^lgPlan[0-2]$/.test(cmd)&&m)planCup(+cmd.at(-1));
   else if(/^lgStart[0-2]$/.test(cmd)&&m)void startCup(m,+cmd.at(-1));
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
 if(typeof window!=='undefined')window.addEventListener('online',()=>{void flush();void flushWar()});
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
   if(typeof events60!=='undefined')events60.leave();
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
    (typeof events60==='undefined'?'':btn('events60','Weekly races & street food'))+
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
   if(run.daily?.weekly60&&typeof events60!=='undefined')return events60.step(run,prev)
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
   if(run.daily?.weekly60&&typeof events60!=='undefined')return events60.hud(run)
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
   if(run.daily?.weekly60&&typeof events60!=='undefined')return events60.finish(run)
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
   if(typeof events60!=='undefined')events60.leave();
   if(g?.daily?.event)quit();else dismiss();
   if(['events','weekly'].includes(new URL(location.href).searchParams.get('play')))history.replaceState(null,'',location.pathname);
   welcome.show(true)
 }
 function action(cmd){
   if(typeof events60!=='undefined'&&events60.action(cmd))return true;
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
     carry:0,catchTime:0,caught:false,passes:g.passes||0,hits:g.hits||0,chain:0,chainTime:0,tip:'',tipTime:0,airborne:false}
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
   // Hold power after the tap to carry a long bend. Easing the wheel
   // towards half lock uses less of the finite hold time than full lock.
   s.catchTime=Math.max(0,s.catchTime-dt);
   if(enter){s.slide=.58;s.carry=.45;s.caught=false;s.catchTime=0}
   else{
     const balance=1-Math.abs(turn-.55);
     const hold=g.wasDriving&&!g.brake&&s.slide>0?Math.min(s.carry,dt*.76*balance):0;
     s.carry-=hold;s.slide=Math.max(0,s.slide-dt+hold)
   }
   // A decisive correction while the tail is still out briefly damps
   // sideways momentum. Don't repeatedly award a held or oscillating input.
   if(clear&&counter&&turn>.25&&Math.abs(prev)>.32&&s.bank>=.018&&
      !s.caught&&!g.brake&&!g.boost&&g.v>40){
     s.caught=true;s.catchTime=.18
   }
   if(counter||!clear||turn<.14||g.v<37||g.boost){s.slide=0;s.carry=0}
   if(!clear||g.boost){s.caught=false;s.catchTime=0}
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
       const bonus=Math.round(s.bank*100)+(s.caught?4:0);
       award(g,bonus/100,(s.caught?'Catch +':'Drift +')+bonus+'%');
       s.kick=.17+.1*unit(s.bank/.16)
     }
     s.bank=0;s.caught=false
   }
   return amount
 }
 function progress(g){
   const s=g.rushRide,hits=g.hits||0,passes=g.passes||0;
   if(hits!==s.hits||g.wall||g.inv){
     s.hits=hits;s.chain=s.chainTime=s.kick=s.bank=s.surge=s.window=0;
     s.tipTime=s.catchTime=s.carry=0;s.caught=false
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

;
/* local54.js */
'use strict';
// Original street vignettes, measured from the named stops of the selected
// section. Transit is scenery on a segregated track, never a collision object.
const local54=(()=>{
 const pi=Math.PI,plans=new WeakMap(),white=0xffffff;
 const legends={
  Bengaluru:[
   ['ದರ್ಶಿನಿ','DARSHINI'],['ಫಿಲ್ಟರ್ ಕಾಫಿ','FILTER COFFEE'],['ಕುಕ್ ಟೌನ್','COOKE TOWN'],['ಹೂವಿನ ಮಾರುಕಟ್ಟೆ','FLOWER MARKET'],
   ['ತಂತ್ರಜ್ಞಾನ ಉದ್ಯಾನ','TECH PARK'],['ನಮ್ಮ ಮೆಟ್ರೋ','NAMMA METRO'],['ವಿಮಾನ ನಿಲ್ದಾಣ','AIRPORT'],['ದೀಪೋತ್ಸವ','FESTIVAL OF LIGHTS']],
  Kolkata:[
   ['ফুচকা','PHUCHKA'],['ভাঁড়ের চা','CHA  •  MISHTI'],['বাগুইআটি','BAGUIATI'],['সল্ট লেক','SALT LAKE'],
   ['বিধাননগর','BIDHANNAGAR'],['মেট্রো','KOLKATA METRO'],['এসপ্ল্যানেড','ESPLANADE'],['শুভ শারদীয়া','SHUBHO SHARODIYA']],
  Delhi:[
   ['ढाबा','PUNJABI DHABA'],['कुल्हड़ चाय','KULHAD CHAI'],['बाज़ार','BAZAAR'],['फूल मंडी','FLOWER MARKET'],
   ['नई दिल्ली','NEW DELHI'],['दिल्ली मेट्रो','DELHI METRO'],['सफ़र','SOUTH DELHI'],['शुभ विवाह','SHAADI MUBARAK']]
 };
 function atlas(T,city,night){
  return cityScape.surface(T,'streets54/'+city+'/'+night,()=>{
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
   const c=canvas.getContext('2d'),r=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
   const ink=['#c53318','#12665c','#316587','#d84a38','#28475a','#16427d','#3d5153','#ad2434'];
   c.textAlign='center';
   legends[city].forEach(([a,b],i)=>{
    const x=i%4*256,y=16+Math.floor(i/4)*98;
    r(x,y,256,98,'#f5deb2');r(x+3,y+3,250,92,ink[i]);
    c.fillStyle='#fff6d0';c.font='bold 39px Kannada, "Noto Sans Bengali", "Noto Sans Devanagari", sans-serif';
    c.fillText(a,x+128,y+47,236);
    c.fillStyle='#fff';c.font='bold 30px Cond, sans-serif';c.fillText(b,x+128,y+83,234)
   });
   // The dark aluminium frames, passenger silhouettes and warm interior
   // belong to the same atlas as the enamel destination plates.
   for(let i=0;i<4;i++){
    const x=i*256,g=c.createLinearGradient(0,216,0,351);
    g.addColorStop(0,night?'#fffad7':'#92c9d5');g.addColorStop(.22,night?'#ffcb86':'#577987');
    g.addColorStop(.9,night?'#775442':'#132832');g.addColorStop(1,'#1e3549');
    r(x,216,256,140,'#0b1720');r(x+5,221,246,130,g);r(x+8,226,240,4,'#eefbff');
    for(let j=0;j<3+(i%2);j++){
     const px=x+35+j*54,py=275+Math.sin(j*7+i)*14;
     c.beginPath();c.ellipse(px,py,13,16,0,0,2*pi);c.fillStyle='#202937';c.fill();
     r(px-19,py+16,38,334-py,'#273242')
    }
    r(x+123,216,6,140,'#0f2330');r(x,241,256,5,'#1d3548')
   }
   r(0,360,1024,152,'#ead1b4');
   // Terracotta dancers on the Baguiati underpass relief.
   for(let i=0;i<9;i++){
    c.save();c.translate(61+i*111,414+Math.cos(i)*5);c.rotate(.18*Math.sin(i*1.5));
    c.fillStyle='#775444';c.strokeStyle='#634741';c.lineWidth=8;c.lineJoin='round';
    c.beginPath();c.arc(0,-22,10,0,pi*2);c.fill();
    c.beginPath();c.moveTo(-8,-10);c.lineTo(8,-10);c.lineTo(22,38);c.lineTo(-25,38);c.closePath();c.fill();
    for(const s of [-1,1]){
     c.beginPath();c.moveTo(3*s,-7);c.lineTo(s*25,6);c.lineTo(19*s,-22);c.stroke();
     c.beginPath();c.moveTo(s*6,35);c.lineTo(s*(i%2?18:10),53);c.lineTo(6*s,70);c.stroke()
    }
    r(-10,8,20,3,'#e1ba7c');r(-18,30,37,3,'#e1ba7c');c.restore()
   }
   return c
  },night)
 }
 function plate(i){return [i%4*256+1,17+Math.floor(i/4)*98,254,96]}
 function pane(i){return [1+256*(i%4),217,254,138]}
 const icons={
  'Cooke Town':'bungalow','Frazer Town':'coffee','Trinity Circle':'metro','Koramangala 5th Block':'market',
  'Salt Lake Stadium':'stadium','Salt Lake Sector V':'office','Broadway':'block','Lake Town Clock Tower':'clock',
  'Karunamoyee':'metro','City Centre Salt Lake':'block','Baguiati':'relief','Gariahat':'market',
  'Shobhabazar':'heritage','Girish Park':'heritage','Burrabazar':'market','Howrah Station':'clock',
  'Electronic City':'office','Silk Board':'metro','KR Puram':'metro','Manyata Tech Park':'office',
  'KIA Terminal 2':'terminal','AIIMS':'metro','IIT Delhi':'metro','Munirka':'arcade','Ashram':'arcade'
 };
 const occasions={pujo:'pandal',baraat:'wedding',lights:'lights',market:'market',office:'office',coffee:'coffee',terminal:'terminal'};
 function schedule(g){
  const route=g.route,festival=g.daily?.festive||g.localFestival||(g.daily?.eventId==='puja'?'pujo':'');
  const special=g.daily?.eventId;
  const motif=['stadium','diya','q7','biryani'].includes(special)?special:festival||route.city;
  const existing=plans.get(route);
  if(existing&&existing.path===g.path&&existing.festival===festival&&existing.motif===motif)return existing;
  const city=route.city,L=route.length,slots=[],cells=new Map();
  const info={slots,cells,festival,motif,path:g.path,lights:[]};plans.set(route,info);
  if(!legends[city]||!route.marks||!route.stops||!g.path?.elev)return info;
  const near=z=>Math.abs(g.path.elev[Math.floor(z)]||0);
  function theme(z){
   const marks=route.marks;
   let i=0;while(i+1<marks.length&&z>(marks[i]+marks[i+1])*.5)i++;
   return g.path.landscape?.[i]?.theme||route.theme
  }
  function put(kind,z,side){
   if(z<11||z>L-27)return;
   if(side<0&&theme(z)==='lake')side=1;
   if(kind==='metro'&&slots.some(s=>s.kind==='metro'&&Math.abs(s.z-z)<360))return;
   if(kind==='tram'&&(z<61||z>L-61||side>0))return;
   // Keep all kiosks away from ramps, bridge decks and depressed tunnels.
   if(kind!=='metro'&&(near(z)>.22||near(z+6)>.22||near(z-6)>.22))return;
   if(kind==='metro'&&(near(z)>.4||route.deck==='double'||route.id==='bridge'))return;
   if(kind==='tram'&&Array.from({length:13},(_,i)=>near(z-60+i*10)).some(v=>v>.22))return;
   const r=kind==='tram'?62:kind==='stadium'?19:kind==='metro'?5:kind==='market'||kind==='coffee'?4:10;
   if(slots.some(a=>Math.abs(a.z-z)<a.r+r+5&&(side===a.side||!side||!a.side)))return;
   // Cross above an existing lengthwise tech-corridor viaduct. Its roof
   // and guard walls sit at 11.48 m, above an ordinary street crossing.
   const high=kind==='metro'&&!route.urban&&theme(z)==='tech'&&z%740<403;
   const slot={kind,z,side,r,high};slots.push(slot);
   for(let i=Math.floor((z-r-12)/32);i<=Math.floor((z+r+12)/32);i++){
    if(!cells.has(i))cells.set(i,[]);
    cells.get(i).push(slot)
   }
  }
  const n=route.marks.length,del=city==='Delhi',kol=city==='Kolkata';
  const tram=route.id==='kol-north'||route.id==='kol-howrah';
  if(tram)for(let i=0;i<n;i++){
   if(/Central Avenue|Esplanade|Girish Park|Bowbazar|Burrabazar|Allen Kitchen|B.B.D. Bagh/.test(route.stops[i]))
     put('tram',route.marks[i]+(i===n-1?-105:95),-1)
  }
  for(let i=0;i<n;i++){
   const name=route.stops[i],kind=icons[name],m=route.marks[i];
   let side=i%2?1:-1;
   if(kind==='stadium'||kind==='office'||kind==='relief')side=1;
   if(kind==='bungalow')side=-1;
   if(kind){
    const z=m+(i===n-1?-82:i===0?54:35);
    put(kind,z,kind==='metro'?0:side)
   }
   if(i===n-1)continue;
   const length=route.marks[i+1]-m;
   if(festival&&length>=118){
    const site=m+Math.min(109,Math.round(length*.58));
    const eventKind=motif==='stadium'?'supporters':motif==='diya'?'lanterns':occasions[festival]||'lights';
    put(eventKind,site,1)
   }
   if((route.id==='east'&&i===0||del&&i%3===0||route.id==='kol-newtown'&&i===0)&&length>155)
     put('metro',m+120,0);
   if(near(m+62)<.2&&kind!=='metro'&&length>135&&route.theme!=='country'&&route.theme!=='airport')
    put(i%2?'market':'coffee',m+62,-side);
   if(route.deck||route.theme==='country')continue;
   const mix=kol?(route.id==='kol-saltlake'?['block','coffee','market']:['heritage','market','coffee']):
    del?['arcade','market','coffee']:['coffee','market','office','villa'];
   const spacing=route.longDrive?410:199;
   for(let z=m+165,k=i;z<m+length-55;z+=spacing,k++){
    const kind=mix[k%mix.length];
    put(kind,z,route.id==='hosur'||route.id==='east'?-1:k%2?-1:1)
   }
  }
  slots.sort((a,b)=>a.z-b.z);
  // Near-field dressing is independent of each landmark. Lamps clamp onto
  // the barrier on flyovers, where stalls and other buildings cannot go.
  const stride=festival?112:route.longDrive?470:route.urban?157:217;
  for(let z=27;z<L-20;z+=stride){
   if(z>30&&route.marks.some(m=>m-z<55&&m-z>-11))continue;
   if(slots.some(a=>a.kind==='metro'&&Math.abs(z-a.z)<11))continue;
   info.lights.push({z,rail:near(z)>.22||!route.urban})
  }
  return info
 }
 function reserve(g,o){
  if(!o.art||o.landmark||o.banner||o.restaurant||o.streetUser||o.opposing||o.rival||o.type||!o.x||!Number.isFinite(o.z))return false;
  const slots=schedule(g).cells.get(Math.floor(o.z/32));
  if(!slots)return false;
  const side=Math.sign(o.x),edge=Math.abs(o.x)-g.half;
  for(const s of slots){
   if(s.side&&s.side!==side||Math.abs(s.z-o.z)>s.r+Math.min(11,(o.w||2)*.45))continue;
   if(s.kind==='tram'){if(edge<5.5)return true;continue}
   if(s.kind==='metro'){if(edge<5)return true;continue}
   if(edge>1.2&&edge<=(s.r<=4?5.1:17))return true
  }
  return false
 }
 function build(T,city,night,kind,half){
  const mat=atlas(T,city,night),{box,pole,quad,build}=cityScape.batch(T,mat);
  const kol=city==='Kolkata',del=city==='Delhi';
  const wall=night?0x494e63:0xe0caab,slate=night?0x1e2438:0x45576a,ink=night?0x101928:0x292f3a;
  const steel=night?0x626273:0xa4a5a2,brick=night?0x743f3b:0xb95941,trim=night?0x9c978d:0xf0ead3;
  const gold=0xffbd53,cool=0xaff4ff,lit=night?0xffdc8a:0xb5d6e8;
  const sign=(i,x,y,z,w,h)=>box(x,y,z,w,h,.13,white,plate(i));
  function person(x,y,z,tint,height=1.63){
   pole([x,y,z],[x,y+height*.5,z],.135,.105,ink,5);
   pole([x,y+height*.35,z],[x,y+height*.83,z],.15,.21,tint,6,true);
   pole([x,y+height*.82,z],[x,y+height*.96,z],.12,.136,0x925440,6,true);
   pole([x,y+height*.94,z],[x,y+height,z],.146,.097,ink,6,true)
  }
  function canopy(x,y,z,r){
   for(let i=0;i<10;i++){
    const point=k=>[x+Math.cos(k*pi/5)*r,y-.42,z+Math.sin(k*pi/5)*r],tip=[x,y,z];
    quad(point(i+1),point(i),tip,tip,i%2?trim:0xe74931)
   }
   pole([x,0,z],[x,y,z],.046,.036,steel,5,true)
  }
  function shop(){
   const tea=kind==='coffee',red=tea?0x05716b:0xb83024;
   box(0,-.15,-.5,3.65,2.92,1.8,slate);
   box(0,.8,.45,3.46,1.6,.1,white,pane(0));
   for(const s of [-1,1]){
    box(1.79*s,0,.54,.14,2.76,.28,trim);
    box(1.4*s,2.31,.86,.45,.065,.2,lit)
   }
   box(0,2.41,.51,4.25,.22,1.56,red);
   // Scalloped fabric over the counter, enamel trim and exposed bulbs.
   // These panels share the same mesh and draw call as the stall.
   const cream=night?0xf6cd8d:0xffefcf;
   for(let i=0;i<12;i++){
    const x=-2.1+i*.35,tint=i%2?red:cream;
    const l=[x,2.26,1.95],r=[x+.35,2.26,1.95],tip=[x+.175,2.07,1.951];
    quad(l,r,[x+.35,2.58,.91],[x,2.58,.91],tint);quad(l,tip,r,r,tint);
    if(i%3===0)box(x+.17,2.15,1.61,.11,.14,.11,0xffef81)
   }
   sign(tea?1:0,0,2.58,1.2,3.96,1.19);
   box(0,.08,1.21,3.8,.85,.66,red);
   box(0,.93,1.21,4,.096,.8,steel);
   for(let i=0;i<6;i++){
    const x=i*.57-1.735;
    quad([x,.15,1.55],[x+.52,.15,1.55],[x+.52,.82,1.55],[x,.82,1.55],i%2?brick:gold)
   }
   person(-.38,.13,.83,0xecd46c);person(1.91,.12,1.68,0x4793b6,1.77);
   if(tea){
    for(const x of [-1.41,-.91])pole([x,1,x+2.68],[x,1.58,x+2.68],.2,.185,trim,8,true);
    for(let j=0;j<6;j++)pole([.09+j*.21,1,1.39],[.09+j*.21,1.16,1.39],.048,.079,brick,5,true);
    box(-2,.15,2.21,1.65,.41,.58,0x764732)
   }else{
    canopy(-1.98,2.79,1.38,1.42);
    for(let i=0;i<5;i++)pole([i*.65-1.37,1.01,1.39],[i*.65-1.37,1.37,1.39],.29,.095,[gold,0xc73e20,0xe7c474,0xab6e2d,0x9ab844][i],7,true)
   }
  }
  function home(){
   const green=night?0x15413b:0x276647,heritage=kind==='heritage',villa=kind==='bungalow'||kind==='villa';
   const levels=villa?2:heritage?3:4;
   const body=heritage?(night?0x705445:0xebc57e):villa?wall:night?0x664e47:0xd7a275;
   box(0,-.87,-1,10.2,levels*3+.87,5.5,body);
   for(let j=0;j<levels;j++){
    const y=j*3;
    box(0,y+2.8,-1,10.84,.25,6.41,trim);
    for(let k=-1;k<=1;k++){
     const x=3.34*k,pale=heritage?green:slate;
     box(x,y+.38,1.78,2.24,2.22,.16,pale);
     box(x,y+.58,1.88,1.94,1.88,.12,white,pane(j+1+k));
     if(!heritage&&k===-1&&j===1){
      // Marigolds hanging down the shaded veranda.
      for(let i=0;i<16;i++){
       const u=i/15,a=x-1.56+u*3.12,b=y+2.63-.57*Math.sin(pi*u);
       quad([a-.12,b,2.84],[a,b-.14,2.84],[a+.12,b,2.84],[a,b+.14,2.84],i%3?gold:0xf8611c)
      }
     }
     if(heritage)for(const s of [-1,1]){
      box(x+s*.86,y+.42,1.99,.52,2,.21,green);
      for(let q=0;q<5;q++)box(x+s*.86,y+.57+q*.34,2.13,.49,.07,.06,0x42937a)
     }
     if(j===1&&k===1){
      // A wire strung between balcony columns with a line of drying fabric.
      box(x,y+2.38,2.79,3.31,.035,.038,ink);
      for(let i=0;i<4;i++){
       const p=x-1.46+i*.736,h=y+1.33+(i%2)*.28,c=[0xe68032,0x29879f,0xfcc745,0xb14751][i];
       quad([p+.1,h,2.9],[p+.67,h+.04,2.96],[p+.64,y+2.42,2.818],[p,y+2.42,2.818],c);
       quad([p+.1,h+.054,2.94],[p+.67,h+.095,3],[p+.67,h+.152,3],[p+.1,h+.11,2.94],trim)
      }
     }
     if(!villa&&j===0)continue;
     box(x,y+.09,2.28,3.26,.17,1.29,trim);box(x,y+1.02,2.85,3.26,.077,.08,pale);
     for(let q=-2;q<=2;q++)box(x+q*.707,y+.26,2.85,.064,.76,.065,pale)
    }
   }
   if(villa){
    for(const s of [-1,1]){
     const a=[-5.6,6,3.14*s],b=[5.6,6,3.14*s],c=[5.6,8.17,0],d=[-5.6,8.17,0];
     quad(...(s===1?[a,b,c,d]:[b,a,d,c]),brick);
     const end=[s*5.1,8.17,0];
     quad([s*5.1,6,3.14*s],[s*5.1,6,-3.14*s],end,end,wall);
     for(let i=-4;i<=4;i++)pole([i*1.2,6.06,3.13*s],[i*1.2,8.2,0],.047,.043,0x773729,4)
    }
    if(kind==='bungalow')sign(2,-2.72,.51,3.1,3.55,1.04)
   }else{
    pole([2,levels*3,-1],[2,levels*3+1.81,-1],1.15,1.15,ink,10,true);
    sign(heritage?1:3,0,1.39,2.06,5.4,1.23)
   }
  }
  function portico(){
   const red=del?brick:steel,pier=kind==='arcade',h=pier?8:6;
   box(0,-.83,-1.57,13,h+1.06,2.79,slate);
   for(let j=0;j<4;j++)box(3*j-4.5,.22,-.14,2.88,h-.42,.11,white,pane(j));
   for(let j=-2;j<=2;j++){
    const x=j*3.39;
    box(x,-.6,1,.55,h+.5,.64,red);
    box(x,-.46,1,.94,1.5,.94,red);box(x,h-1.66,1,.76,.27,.84,trim);
    if(pier&&j<2)for(let k=0;k<9;k++){
     const p=t=>[x+1.695-1.695*Math.cos(pi*t/9),h-2.02+1.58*Math.sin(pi*t/9),1];
     pole(p(k),p(k+1),.24,.24,red,4)
    }
   }
   box(0,h-.52,0,15,.48,4.8,red);box(0,h,.11,15.38,.16,4.93,trim);
   sign(kind==='terminal'?6:4,0,h-1.12,2.55,7.91,1.68);
   for(const s of [-1,1])box(s*5,h-.6,2.43,2,.14,.16,lit);
   box(-4,.26,2,3,1.9,1.5,wall);box(-4,1.17,2,3.1,1.04,1.57,white,pane(2));
   box(-4,2.21,2,3.2,.13,1.7,slate);person(-2,.14,2.22,0x578cce)
  }
  function stadium(){
   // Floodlit oval and the cantilevered outer lip of the canopy.
   for(let i=0;i<32;i++){
    const p=(k,r,h)=>[Math.cos(k*pi/16)*r*1.48,h,Math.sin(k*pi/16)*r];
    const span=(a,b,y,t,col,tex)=>quad(p(i+1,a,y),p(i,a,y),p(i,b,t),p(i+1,b,t),col,tex);
    span(8.2,9.9,-.8,6.6,i%2?slate:steel);
    span(9.92,10,6.6,9.1,white,pane(i));
    span(11,11,9.1,10.05,night?lit:trim);
    span(11,7,10.05,10.6,trim);
    span(9.9,11,9.1,9.1,steel);
    if(i%2===0)pole(p(i,8.7,0),p(i,11.1,9.6),.22,.22,trim,5)
   }
   for(const s of [-1,1]){
    box(8*s,0,-4,.24,21,.24,steel);box(8*s,20,-4,4.8,2,.3,slate);
    for(let row=0;row<2;row++)for(let i=-2;i<=2;i++)box(8*s+i*.92,20.17+row*.93,-3.78,.79,.65,.18,night?0xf9ffff:trim)
   }
   sign(3,0,2,10.5,6.2,1.77)
  }
  function clock(){
   box(0,-1,0,4.1,13,4.1,brick);
   for(const y of [1,6,10.5,12,16])box(0,y,0,4.65,.33,4.65,trim);
   for(const s of [-1,1])box(s*1.34,2,2.09,.34,9,.09,trim);
   box(0,12.3,0,4,3.7,4,slate);
   for(const x of [-1,1])pole([x*1.97,12,2],[x*1.97,16,2],.15,.15,trim,5);
   pole([0,14.23,2],[0,14.23,2.2],1.53,1.53,lit,24,true);
   for(let i=0;i<12;i++){
    const a=i*pi/6;box(1.26*Math.cos(a),14.19+1.26*Math.sin(a),2.25,.12,.13,.08,ink)
   }
   pole([0,14.23,2.28],[.84,14.78,2.28],.082,.059,ink,5);
   pole([0,14.23,2.28],[-.68,14.57,2.28],.086,.081,ink,5);
   pole([0,16.32,0],[0,21,0],3.02,.25,slate,4,true)
  }
  function celebration(){
   const wedding=kind==='wedding',match=kind==='supporters',diwali=kind==='lanterns';
   box(0,-.67,0,11,1,.99,brick);
   for(let k=-2;k<=2;k++){
    const x=2*k,h=6-Math.abs(k)*1.24;
    if(match||diwali){
     const club=k%2?0xde282a:0x178166;
     const hue=match?club:0xff922d;
     box(x,0,0,.085,h,.08,steel);
     if(match){
      box(x+.66,h-.91,0,1.35,.91,.07,hue);
      box(x+.66,h-.57,.06,1.36,.26,.06,trim);
      box(x,1.49,2.09,.59,.13,.086,hue)
     }else{
      pole([x,h-.85,0],[x,h,0],.36,.16,gold,8,true);
      pole([x,h-1.2,0],[x,h-.85,0],.09,.36,0xed6120,8,true);
      pole([x,1.78,2.21],[x,2.1,2.21],.18,.015,lit,6,true)
     }
    }else if(!wedding){
     pole([x,.26,0],[x,h,0],1.36,.68,k%2?gold:brick,8,true);
     pole([x,h,0],[x,h+2.17,0],1.36,.055,0xc54128,8,true);
     pole([x,h+1.88,0],[x,h+2.49,0],.18,.18,gold,8,true)
    }
    for(let n=0;n<7;n++)box(x-1+n*.29,4.43+.79*Math.cos(n*pi/3),1.1,.159,.16,.16,n%2?gold:cool);
    box(x,.2,1,.08,5.4,.08,steel);
    if(wedding)canopy(x,3.4,1.62,.87);
    person(x,.12,1.85,[0xfda538,0xffffff,0xdf343a,0x11aaac,0xfcca87][k+2]);
    if(wedding)pole([x,1.04,2.02],[x,1.04,2.38],.29,.31,trim,8,true)
   }
   box(0,5.46,1,10.3,.18,.23,gold);
   if(!diwali)sign(match?3:7,0,3.08,1.26,6.4,1.24)
  }
  function rail(){
   if(kind==='metro'||kind==='upper'){
    const extra=kind==='upper'?5.7:0;
    box(0,6.8,0,182,.81,4.67,steel);box(0,7.49,0,182,.31,4.83,trim);
    box(0,7.78,0,182,.11,2.8,slate);
    for(const s of [-1,1]){
     for(const x of [s*(half+2.14),s*32,s*58,s*82]){
      box(x,-1.8-extra,0,1.42,8.22+extra,2.02,steel);box(x,5.81,0,2.22,.99,3.03,steel);box(x,6.51,0,4.14,.3,4.1,trim)
     }
     box(0,7.88,s*.7,182,.11,.14,steel);
     for(let i=0;i<6;i++)box(s*(i*4+2),6.99,2.35,1.8,.22,.06,lit)
    }
    sign(5,0,6.64,2.53,5.9,1.38);
    return
   }
   const tram=kind==='tram',color=tram?0x248876:kol?0x2474b0:del?0xbe3436:0xa355c7;
   for(let j=0;j<(tram?1:3);j++){
    const x=tram?0:(j-1)*12.84,w=tram?10.2:12.54;
    box(x,.31,0,w,.37,2.06,ink);
    box(x,.6,0,w,2.68,2.48,tram?0xffcc79:trim);
    box(x,.66,0,w+.04,.33,2.52,color);
    box(x,2.96,0,w+.04,.22,2.52,color);
    box(x,3.26,0,w-.25,.13,2.47,steel);
    box(x,3.36,0,3.95,.29,1.71,slate);
    for(let k=-2;k<=2;k++)box(x+k*w*.19,1.5,0,w*.173,1.34,2.51,white,pane(k+2));
    for(const s of [-1,1]){
     box(x+s*(w*.5-.19),1.38,0,.5,1.49,2.19,ink);
     box(x+s*(w*.5+.04),.93,0,.16,.19,1.72,lit);
     box(x+s*w*.31,.01,0,1.75,.48,2.24,ink)
    }
    if(tram){
     sign(6,0,.78,1.31,3.1,.74);
     pole([0,3.55,0],[-2.66,4.58,0],.037,.036,ink,4)
    }
   }
  }
  if(kind==='metro'||kind==='upper'||kind==='train'||kind==='tram')rail();
  else if(kind==='bungalow'||kind==='villa'||kind==='heritage'||kind==='block')home();
  else if(kind==='coffee'||kind==='market')shop();
  else if(kind==='office'||kind==='terminal'||kind==='arcade')portico();
  else if(kind==='relief'){
   box(0,-.51,0,15,4,2.5,wall);box(0,3.49,0,15.6,.18,2.8,trim);
   box(0,.35,1.26,14.7,2.3,.16,white,[4,362,1016,146]);
   sign(2,3,3.21,1.12,5.4,1.29)
  }else if(kind==='stadium')stadium();
  else if(kind==='clock')clock();
  else celebration();
  const root=build();root.name='City · '+kind;root.castShadow=kind==='train'||kind==='tram'||kind==='metro'||kind==='upper';
  return {root}
 }
 // One rigid draw for both rails and the tram's contact wire. Samples are
 // fixed in path space. Apply the same frame transform as the road surface.
 function track(T,g,z){
  const {quad,pole,build}=cityScape.batch(T,new T.MeshBasicMaterial({vertexColors:true}));
  const x=-g.half-2.37;
  const p=(d,dx,h)=>[g.path.x[d]+x+dx,g.path.y[d]+h,-d];
  for(let i=z-60;i<z+60;i+=3){
   for(const s of [-.74,.74])quad(p(i,s-.081,.185),p(i,s+.081,.185),p(i+3,s+.081,.185),p(i+3,s-.081,.185),0x41404a);
   pole(p(i,0,4.58),p(i+3,0,4.58),.027,.026,0x25262b,4);
   if((i-z)%15===0){
    pole(p(i,-1.55,0),p(i,-1.55,4.77),.087,.061,0x38333b,5);
    pole(p(i,-1.55,4.59),p(i,0,4.59),.046,.046,0x38333b,4)
   }
  }
  const root=build();root.matrixAutoUpdate=false;root.name='City · tram rails';root.castShadow=false;
  return {root}
 }
 // One reusable streetside print per city or event. Banner art, metal
 // supports, illuminated garlands and the row of bulbs share a single mesh.
 const prints={
  Bengaluru:['ಬೆಂಗಳೂರು','BENGALURU','#19475b','#ffbc31','#db493c'],
  Kolkata:['কলকাতা','KOLKATA','#183e78','#ffe48c','#53d7f2'],
  Delhi:['दिल्ली','DELHI','#762b25','#ffca75','#29cab3'],
  market:['বাজার','BAZAAR','#90163a','#ffe27c','#fa631d'],
  coffee:['ಕಾಫಿ','FILTER COFFEE','#381c26','#ffd86c','#ff892f'],
  office:['ಬೆಂಗಳೂರು','TECH PARK','#112448','#50ffda','#41aafc'],
  terminal:['ಆಗಮನ','ARRIVALS','#132b50','#e6fbff','#32c1fa'],
  pujo:['শারদীয়া','PUJO','#ae1439','#ffe8ac','#ff9223'],
  baraat:['शुभ विवाह','BARAAT','#6c123b','#ffd75e','#ff529e'],
  diya:['दीपावली','DIWALI','#2c1446','#ffbf3c','#ff5d22'],
  stadium:['খেলা হবে','SALT LAKE','#103955','#eeffea','#ef4e4c'],
  q7:['कार बाज़ार','TEST DRIVE','#152434','#daf8ff','#37bfeb'],
  biryani:['বিরিয়ানি','BIRYANI','#672120','#ffdd68','#6eedb4'],
  lights:['उत्सव','LIGHTS','#501c54','#ffdb61','#ff6e42']
 };
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // Add silk petals and streamers to the *same* draw as the garland. The
 // wind is sampled in race time so a paused photo never advances a pose.
 function streamers(T,root,half,night){
   const {position,color}=root.geometry.attributes;
   // Tail of this batch comprises 24 sets of rope, pennant and lamp,
   // followed by one four-vertex streamer per lamp.
   const base=position.count-24*16;
   const rest=position.array.slice(base*3);
   const hue=color.array.slice(base*3);
   root.geometry.boundingSphere.radius+=2;
   position.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage);
   let last;
   return (time,z)=>{
     const t=(typeof rushFeel!=='undefined'?rushFeel.calm():still?.matches)?0:time||0;
     if(last===t+z*.07)return;
     last=t+z*.07;
     for(let i=0;i<24;i++){
       const k=i*12,wind=Math.sin(last*2.4+i*.53);
       position.setXYZ(base+k+5,rest[(k+5)*3]+wind*.12,rest[(k+5)*3+1]+wind*wind*.06,.08+wind*.26);
       const brightness=.77+.23*Math.cos(i*.48-last*1.85);
       for(let j=k+8;j<k+12;j++){
         const v=brightness*(night?1.5:1);
         color.setXYZ(base+j,hue[j*3]*v,hue[j*3+1]*v,hue[j*3+2]*v)
       }
       // Swirl down the outside of the posts, out of the sightline. Fade
       // the size to zero on both ends of each loop without transparency.
       const p=(last*(.21+.014*(i%4))+i*.382)%1;
       const phase=i*.78+last*3,size=Math.sin(pi*p);
       const x=(i%2?1:-1)*(half+.84+Math.sin(phase)*.82),y=7-5.69*p;
       const depth=.3+Math.cos(phase*.61)*.73;
       const j=base+288+i*4,a=.12*size*Math.sin(phase),b=.085*size*Math.cos(phase);
       position.setXYZ(j,x-a,y-b,depth);position.setXYZ(j+1,x+b*.63,y-a*.63,depth);
       position.setXYZ(j+2,x+a,y+b,depth+.04);position.setXYZ(j+3,x-b*.63,y+a*.63,depth+.04)
     }
     position.needsUpdate=true;color.needsUpdate=true
   }
 }
 function streetPrint(T,city,motif,night,half,rail,garland){
  const key=Object.hasOwn(prints,motif)?motif:city;
  const [title,caption,bg,a,b]=prints[key];
  const bright=new T.Color(a).getHex(),accent=new T.Color(b).getHex();
  const party=garland||['pujo','baraat','diya','lights','stadium'].includes(key);
  const mat=cityScape.surface(T,'localPrint/'+key,()=>{
   const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
   const c=canvas.getContext('2d');
   function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
   function path(col,...pts){
    c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill()
   }
   rect(0,0,256,512,bg);
   rect(12,17,232,480,a);rect(16,21,224,472,bg);
   const shade=c.createLinearGradient(0,32,0,250);
   shade.addColorStop(0,b);shade.addColorStop(1,bg);rect(20,25,216,226,shade);
   disc(128,149,88,bg);disc(128,149,83,a);disc(128,149,77,bg);
   if(key==='terminal'){
    path(a,128,76,139,100,139,130,195,166,195,180,138,161,135,190,152,205,151,213,128,206,105,213,104,205,121,190,118,161,61,180,61,166,117,130,117,100)
   }else if(key==='stadium'||key==='q7'){
    disc(128,149,59,a);disc(128,149,48,bg);
    for(let i=0;i<6;i++){
     c.save();c.translate(128,149);c.rotate(i*pi/3);
     path(a,-13,11,13,11,22,37,0,54,-22,37);c.restore()
    }
   }else if(key==='coffee'||key==='biryani'||key==='market'){
    for(let j=-1;j<=1;j++)path(a,120+j*23,144,125+j*23,123,121+j*23,103,136+j*23,121);
    path(b,65,149,191,149,162,189,94,189);rect(99,194,58,7,a)
   }else if(party&&!garland){
    for(let i=0;i<14;i++){
     c.save();c.translate(128,149);c.rotate(i*pi/7);
     path(i%2?b:a,-7,45,0,72,7,45,0,30);c.restore()
    }
    disc(128,149,23,b);path(a,128,113,144,157,128,170,112,157)
   }else if(key==='Delhi'){
    rect(78,136,100,67,a);rect(70,123,116,16,b);rect(89,104,78,19,a);
    disc(128,161,23,bg);rect(105,161,46,42,bg)
   }else if(key==='Kolkata'){
    rect(61,162,134,7,a);
    for(const s of [-1,1]){
     rect(124+s*36,99,8,96,b);
     path(a,128+36*s,99,128+66*s,162,128+59*s,162,128+36*s,118,128,152,128,145)
    }
   }else{
    for(let k=0;k<3;k++){
     const x=76+k*36,y=[131,94,115][k];
     rect(x,y,30,201-y,k===1?b:a);
     for(let j=y+6;j<195;j+=14)rect(x+6,j,19,6,bg)
    }
   }
   c.textAlign='center';
   c.font='bold 46px Kannada,"Noto Sans Bengali","Noto Sans Devanagari",sans-serif';
   c.fillStyle='#fff9ed';c.fillText(title,128,304,209);
   c.fillStyle=a;c.font='bold 38px Cond,sans-serif';c.fillText(caption,128,353,211);
   for(let j=0;j<3;j++)path(j%2?a:b,43,385+26*j,128,407+26*j,213,385+26*j,213,403+26*j,128,425+26*j,43,403+26*j);
   return c
  },true);
  const {box,quad,build}=cityScape.batch(T,mat),w=half+(rail?.36:1.35),steel=night?0x4e6279:0x64717b;
  const high=party?7.3:5.7,poster=[8,15,240,486];
  for(const s of [-1,1]){
   const x=s*w,centre=x+s*1.1;
   box(x,.04,0,.14,high,.15,steel);
   box(x,rail?.77:.14,0,.29,1.27,.25,bg);
   box(x,1.16,.16,.19,.18,.04,bright);
   box(centre,5.26,0,2.48,.12,.15,steel);
   box(centre,1.29,0,1.99,3.94,.05,white,poster);
   box(centre,1.24,0,2.04,.09,.15,accent);
   box(centre,5.15,.11,2.04,.1,.12,bright);
   if(!party)continue;
   // Keep the lanterns outside the traffic envelope, even on a two-lane road.
   for(let i=0;i<4;i++){
    const q=5.74+i*.46;
    quad([x-.2,q,.11],[x,q-.23,.11],[x+.2,q,.11],[x,q+.23,.11],i%2?bright:accent)
   }
  }
  if(party){
   const p=(i,dz=0)=>[(i/12-1)*w,high-1.16*Math.sin(i*pi/24)+dz,.06];
   for(let i=0;i<24;i++){
    const l=p(i),r=p(i+1),x=(l[0]+r[0])*.5,y=(l[1]+r[1])*.5;
    quad(l,r,p(i+1,.053),p(i,.053),bright);
    const tip=[x,y-(i%2?.38:.53),.08];
    quad(l,tip,r,r,i%2?accent:bright);
    quad([x-.075,y-.075,.11],[x+.075,y-.075,.11],[x+.075,y+.075,.11],[x-.075,y+.075,.11],0xffffd2)
   }
  }
  if(party){
   const petals=city==='Kolkata'?[0xfff3e9,0xe62a44,0xffa327]:
     city==='Delhi'?[0xff62ab,0xffd385,0xdc3d52]:[0xffb530,0xf85521,0xffe689];
   for(let i=0;i<24;i++){
    const x=i%2?w:-w;
    quad([x,6,.31],[x+.1,6,.31],[x+.1,6.2,.31],[x,6.2,.31],petals[i%3])
   }
  }
  const root=build();root.name='City · '+caption+' lanterns';root.castShadow=false;root.receiveShadow=false;
  return {root,animate:party?streamers(T,root,w,night):null}
 }
 function draw(T,g,get,pos,far){
  const {slots,lights,motif}=schedule(g);
  // Search by distance, including the rear view in photo mode.
  const near=g.dist-(g.photo?115:14);
  let lo=0,hi=lights.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(lights[mid].z<near)lo=mid+1;else hi=mid}
  for(let i=lo;i<lights.length&&lights[i].z<g.dist+Math.min(far,166);i++){
   const {z,rail}=lights[i],p=pos(z);
   // A few decorated gates on ordinary runs keep the city lettering.
   // Themed events dress the whole route in their own colours instead.
   const garland=motif===g.route.city&&i%4===1;
   const {root,animate}=get('street54/'+motif+'/'+rail+'/'+garland,()=>streetPrint(T,g.route.city,motif,!!g.night,g.half,rail,garland));
   if(animate)animate(g.time,z);
   root.position.set(p.x,p.y,p.z);root.rotation.y=p.yaw
  }
  const model=kind=>get('local54/'+kind,()=>build(T,g.route.city,!!g.night,kind,g.half)).root;
  for(const o of slots){
   const {kind,z,r,side}=o,m=z-g.dist;
   if(m-r>far)break;
   if(m+r<(g.photo?-115:-14))continue;
   if(kind==='tram'){
    if(!pos.basis)continue;
    const rails=get('local54/track/'+z,()=>track(T,g,z)).root;
    const {d,dir,slope,X,Y}=pos.basis;
    rails.matrix.set(1,0,dir,dir*d-X,0,1,slope,slope*d-Y,0,0,1,d,0,0,0,1);
    rails.matrixWorldNeedsUpdate=true;
    const t=z+53*Math.sin(g.time*.139+z*.013);
    const p=pos(t,-g.half-2.37,.18),tram=model('tram');
    tram.position.set(p.x,p.y,p.z);tram.rotation.set(0,p.yaw+pi/2,p.slope,'YZX');
    continue
   }
   const gap=kind==='stadium'?18.45:kind==='relief'?7.2:r<=4?4.99:9.05;
   const p=pos(z,side*(g.half+gap),o.high?5.7:0),root=model(o.high?'upper':kind);
   root.position.set(p.x,p.y,p.z);
   root.rotation.set(0,p.yaw-side*(kind==='stadium'?.86:r<=4?.6:1.08),0);
   if(kind==='metro'){
    const train=model('train');
    train.position.copy(root.position);train.rotation.copy(root.rotation);
    const phase=z<135?-35:z*.23;
    train.translateY(7.99);train.translateX((g.time*12.4+phase+68)%136-68)
   }
  }
 }
 return {draw,reserve,schedule,build}
})();

;
/* cinema56.js */
'use strict';
// V56. All effects use the game's metre scale, the current road tangent and
// drive time. Nothing here advances game physics, traffic or the race clock.
const cinema56=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x));
 function hazards(g){
   if(!g)return false;
   g.hazards56=!g.hazards56;
   if(g.hazards56){g.indicator=0;g.indicatorUntil=0}
   g.repaint=true;
   signals(g);
   return true
 }
 let lit=null;
 function signals(g){
   // A deliberate turn cancels the warning. Preserve the existing automatic
   // turn timeout. Never retain a drive object after leaving a session.
   if(g.hazards56&&g.indicator)g.hazards56=false;
   if(lit!==!!g.hazards56){
     lit=!!g.hazards56;
     const b=document.getElementById?.('hazard56');
     b?.setAttribute?.('aria-pressed',String(lit))
   }
 }
 // A procedural plume, long at the tyre contact and diffuse at its crown.
 // Data texture generation and GPU upload happen once per wet scene.
 function mist(T){
   const n=64,data=new Uint8Array(n*n*4);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const v=y/n,u=(x-n/2)/(n*(.165+.395*v)),h=v*.96;
     const noise=Math.sin(x*85+y*21)*342.76,j=noise-Math.floor(noise);
     const edge=sat(1-u*u-h*h);
     const opacity=edge*edge*sat(y*.45)*(.6+j*.6);
     const i=(y*n+x)*4;
     data[i]=data[i+1]=data[i+2]=255;
     data[i+3]=Math.round(255*(Math.min(1,opacity+(j>.965?edge*.49:0))))
   }
   const t=new T.DataTexture(data,n,n);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;
   return t
 }
 function batch(T,spray){
   const mat=spray?new T.MeshBasicMaterial({map:mist(T),transparent:true,depthWrite:false,
     opacity:.5,blending:T.AdditiveBlending,toneMapped:false}):new T.MeshBasicMaterial({toneMapped:false});
   const root=new T.InstancedMesh(spray?new T.PlaneGeometry():new T.BoxGeometry(),mat,spray?56:23);
   root.name=spray?'Road spray':'Impact fragments';root.count=0;
   root.instanceMatrix.setUsage(T.DynamicDrawUsage);root.frustumCulled=false;
   const node=new T.Object3D(),tint=new T.Color();
   function put(color,k){
     const i=root.count;if(i>=root.instanceMatrix.count)return;
     node.updateMatrix();
     root.setMatrixAt(i,node.matrix);root.setColorAt(i,tint.setHex(color).multiplyScalar(k));root.count++
   }
   function end(){
     root.visible=root.count>0;
     if(!root.visible)return;
     for(const attr of [root.instanceMatrix,root.instanceColor]){
       attr.clearUpdateRanges();attr.addUpdateRange(0,root.count*attr.itemSize);attr.needsUpdate=true
     }
   }
   return {root,node,put,end}
 }
 function spray(T,g,get,pos,items,camera,reduced){
   const wet=!!prefs.rain&&g.tunnel56<.75,drift=sat(Math.abs(g.drift||0)*1.45);
   const cell=wet&&typeof rainPocket==='function'?rainPocket(g,true):1;
   const leaving=g.onShoulder&&g.v>32&&!g.rushRide?.airborne;
   if(!wet&&!drift&&!leaving)return;
   const b=get('v56/spray',()=>batch(T,true)),node=b.node;
   b.root.count=0;
   const time=g.time||0,nearLimit=reduced?3:7;
   let seen=0;
   function tail(x,z,speed,width,player,braking=false){
     const strength=sat((Math.abs(speed)-15)/68);
     if(!strength)return;
     const tint=!wet?(leaving?0xd7a674:0xcad0d5):braking?0xf2c7bc:g.night?0x9cb6d2:0xbccfdf;
     // The existing water zones physically locate short deep-water plumes.
     let puddle=0;
     if(wet)for(const zone of g.streetZones||[]){
       if(zone.kind!=='water'||z<zone.start||z>zone.end||Math.abs(x-zone.x)>2.1)continue;
       puddle=Math.max(puddle,Math.min(1,(z-zone.start)*.4,(zone.end-z)*.4))
     }
     const amount=wet?strength*(.38+.62*cell+.72*puddle)*(1-.8*(g.tunnel56||0)):leaving?.81*strength:drift*.85;
     // The player plume sits low and spreads outwards below the bumper,
     // leaving the glass, instrument overlay and chase view unobscured.
     for(const side of [-1,1])for(let j=0;j<(reduced?1:3);j++){
       const age=(time*(1.42+strength*1.37)+side*.2+j/3+1)%1;
       const length=(player?1.8:3.6)*age*strength;
       const span=(.25+age*.67)*(.68+amount*.59);
       const p=pos(z-length,x+side*(width*.392+age*(.39+puddle*.57)*strength));
       const height=(player?.78:1.34)*span*(1+.54*puddle);
       node.position.set(p.x,p.y+height*.45+.03,p.z);
       node.scale.set(span*.93,height,1);
       node.quaternion.copy(camera.quaternion);
       node.rotateZ(-side*.24);
       b.put(tint,(player?.41:.52)*Math.sqrt(amount)*(1-age)*(reduced?1.36:1))
     }
   }
   if(wet)for(const o of items){
     if(seen>=nearLimit)break;
     const m=o.z-g.dist;
     if(m<4||m>58||o.rival&&o.ghost||o.hidden||o.parked||o.opposing||o.streetUser||
        !o.type||o.type==='person'||!Number.isFinite(o.x))continue;
     // AI speeds use m/s. Opposing spray would be hidden behind the body.
     if(!((o.v??o.speed)>4.3))continue;
     const length=typeof roadCars3D!=='undefined'?roadCars3D.length(o):4.6;
     tail(o.x,o.z-length*.48,3.6*(o.v??o.speed),o.w||1.84,false,o.brake);
     seen++
   }
   if(!g.rushRide?.airborne&&(g.photo||prefs.view!=='cockpit')){
     const rear=g.dist-(g.car?.length||4.7)*.47;
     tail(g.x-2.2*(g.yaw||0),rear,g.v,g.car?.width||1.84,true,g.brake)
   }
   b.end()
 }
 // Record the initial impact once. Fragments move in road space even when
 // the camera continues past them. The second arc simulates a damped bounce.
 const impacts=new WeakMap();
 function fragments(T,g,get,pos,reduced){
   const fx=g.crashFX,age=(g.time||0)-(fx?.t??-3);
   if(!fx?.metal||fx.force<.2||age<0||age>1.05)return;
   const side=fx.zone==='left'?-1:fx.zone==='right'?1:0,force=fx.force;
   let origin=impacts.get(fx);
   if(!origin){
     origin={x:g.x+side*(g.car?.width||1.8)*.5,z:g.dist+(fx.zone==='rear'?-2.23:fx.zone==='front'?2.23:0),v:g.v/3.6};
     impacts.set(fx,origin)
   }
   const b=get('v56/fragments',()=>batch(T,false)),node=b.node;
   b.root.count=0;
   const colors=[0xaec5d0,0x283039,0xff5e2b,0x9299a3,0x4a4e53];
   for(let i=0;i<(reduced?7:9+force*13);i++){
     const velocity=(.24+Math.abs(Math.sin(i*1.007))*2.34)*force;
     const hit=(velocity+Math.sqrt(velocity**2+11.38))/9.81,dt=age-hit;
     const y=dt<0?.58+age*(velocity-age*4.905):Math.max(0,dt*(1.45-dt*4.905));
     const x=origin.x+(side*(1.23+force)+Math.sin(i*3.72)*4.16*force)*age;
     const z=origin.z+age*(origin.v*(.43+.36*Math.sin(i*1.6))+Math.cos(i*5.1)*3.5);
     const p=pos(z,x),size=(.014+.059*force)*sat((1.05-age)*6.3);
     node.position.set(p.x,p.y+.042+y,p.z);
     node.rotation.set(i+age*11,i*.3+age*13,i*2+age*7);
     node.scale.set(size,.28*size,size*(i%3+1));
     b.put(colors[i%5],1)
   }
   b.end()
 }
 function draw(T,g,get,pos,items,dt,camera,reduced){
   signals(g);
   if(g.roam)return;
   g.tunnel56=typeof rushRoad!=='undefined'?rushRoad.cover?.(g)||0:0;
   spray(T,g,get,pos,items,camera,reduced);
   fragments(T,g,get,pos,reduced)
 }
 return {draw,hazards}
})();

;
/* garage57.js */
'use strict';
// Custom builds live in the driver's existing career save. Keep race physics
// independent from cosmetic choices and send only public colours to rivals.
const garage57=(()=>{
 const paints=[['Factory',null],['Ibis white',0xf5f1e9],['Rental yellow',0xffb605],['Lake blue',0x1660ac],['Chilli red',0xbc202b],['Tea green',0x075948],['Graphite',0x323745],['Copper',0xb05832]];
 const accents=[['None',null],['Ice',0xeceff6],['Black',0x0c121d],['Saffron',0xff8a21],['Lime',0xbaff27]];
 const alloys=[['Stock',null],['Bronze',0xc68f57],['Silver',0xd4e5ed],['Black',0x282a33]];
 const notes=['Factory','Deep','Sport'];
 const crews=[{name:'Standard bay',rate:1,time:1},{name:'Local mechanic',rate:.75,time:1.3},{name:'Express bay',rate:1.2,time:.65}];
 const filterCost=1450;
 const index=(n,list)=>Number.isInteger(n)&&n>=0&&n<list.length?n:0;
 const money=n=>career.money(n);
 const day=()=>Math.floor((Date.now()+19800000)/86400000);
 const color=n=>'#'+n.toString(16).padStart(6,'0');
 const notice=msg=>msg?'<div class="g57note" role="status">'+msg+'</div>':'';
 const fine=msg=>'<p class="g57fine">'+msg+'</p>';
 let offer=null;
 // A workshop trades a longer service slot for cheaper labour. An existing
 // customer can secure a larger reduction. Never discount the towing fee.
 function negotiated(d){
   const chosen=index(d.custom.crew,crews),base=crews[chosen];
   const discount=chosen&&[5,10,15].includes(d.custom.discount)?d.custom.discount:0;
   return {...base,rate:base.rate*(100-discount)/100,time:base.time*(1+discount*.02),discount}
 }
 function bargain(cut){
   const d=career.read(),crew=index(d.custom.crew,crews);
   if(!crew||![5,10,15].includes(cut))return;
   if(cut===15&&Object.keys(d.jobs).length<3)return build('The mechanic wants three different Story jobs on your record for 15% off. Try 10%.','ask-15');
   d.custom.discount=cut;
   build(store(d)?'Deal agreed. The new labour rate applies on your next Story drive.':'Could not save your quote.','ask-'+cut)
 }
 function plate(s){
  if(typeof s!=='string')return '';
  const match=/^([A-Z]{2})([0-9]{1,2})([A-Z]{1,2})([0-9]{4})$/.exec(s.toUpperCase().replace(/[ -]/g,''));
  return match?match.slice(1).join(' '):''
 }
 function style(id,d){
  const s=d.custom[id]||{};
  return {paint:index(s.paint,paints),stripe:index(s.stripe,accents),rims:index(s.rims,alloys),plate:plate(s.plate),voice:index(s.voice,notes)}
 }
 function look(car,d=career.read()){
  const s=style(car?.id||car,d);
  const kit={paint:paints[s.paint][1],stripe:accents[s.stripe][1],rims:alloys[s.rims][1],plate:car?.publicReel?'':s.plate,voice:s.voice};
  return typeof night98!=='undefined'?night98.paint(kit):kit
 }
 function store(d){
   storage.set('careerV1',d);
   const verify=career.read();
   return verify.cash===d.cash&&JSON.stringify(verify.custom)===JSON.stringify(d.custom)&&verify.owned.join()===d.owned.join()
 }
 function setup(g){
   if(g.kit57)return;
   const d=career.read(),id=g.car.id;
   const k=g.kit57=look(id,d);
   if(!g.mission||g.daily||g.multi||g.tharRun||!d.owned.includes(id))return;
   g.clock93=career.opponent(g.mission,d);
   if(g.mission.budget){campaign94.budgetSetup(g,d);return}
   career.mechanical(g,d);
   k.crew=negotiated(d);
   k.drop=.015*career.upgrades(g.car).suspension;
   k.intake=d.custom[id+'-intake']===true;
   // Simulated intake response. Never mutate a catalogue map or shared stats.
   if(k.intake)g.stats={...g.stats,accel:g.stats.accel*1.025}
 }
 function option(cmd,label,on,extra=''){
  return '<button type="button" data-cmd="g57-'+cmd+'" aria-pressed="'+!!on+'" '+extra+'>'+label+'</button>'
 }
 function swatches(k,label,list,n){
   return '<fieldset class="g57sw"><legend>'+label+' · <b>'+list[n][0]+'</b></legend>'+
    list.map(([name,tint],i)=>option(k+'-'+i,'<i class="'+(tint?'':'g57factory')+'"'+
      (tint?' style="background:'+color(tint)+'"':'')+'></i>',n===i,'aria-label="'+label+' · '+name+'" title="'+name+'"')).join('')+'</fieldset>'
 }
 // A tiny vector colour proof. No extra WebGL context in the garage.
 function proof(c,k){
   const body=color(k.paint??0x9eadbf),rim=color(k.rims??0xa6b0bc),suv=c.weight>1850||c.id.startsWith('compass');
   const wheel=x=>'<g transform="translate('+x+',113)"><circle r="29" fill="#0c1018" stroke="#424d5b" stroke-width="2"/><circle r="20" stroke="'+rim+'" stroke-width="3" fill="#141823"/>'+
     Array.from({length:10},(_,i)=>'<path d="M-3 0 L-1 -20 H3 L2 0" fill="'+rim+'" transform="rotate('+i*36+')"/>').join('')+
     '<circle r="5" stroke="#1f2932" fill="'+rim+'"/></g>';
   const shell=suv?'M17 101L24 70 42 31Q68 18 201 25L277 64 336 76 353 100 349 117H21Z':'M17 101L19 75 69 64Q129 22 204 36L267 71 336 80 353 102 349 117H21Z';
   return '<div class="g57proof"><svg viewBox="0 0 370 150" role="img" aria-label="Paint and alloy preview">'+
     '<defs><linearGradient id="sheen57" x2="0" y2="1"><stop stop-color="white" stop-opacity=".35"/><stop offset=".58" stop-color="white" stop-opacity="0"/><stop offset=".61" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>'+
     '<ellipse cx="183" cy="131" rx="178" ry="11" fill="#000" opacity=".45"/>'+
     '<path d="'+shell+'" fill="'+body+'"/><path d="'+shell+'" fill="url(#sheen57)"/>'+
     '<path d="'+(suv?'M39 62L49 36Q115 26 199 31L261 63Z':'M84 65Q143 29 201 42L253 69Z')+'" fill="#112334"/>'+
     '<path stroke="'+body+'" stroke-width="6" d="M162 28L161 68"/>'+
     (k.stripe?'<rect x="21" y="91" width="316" height="6" fill="'+color(k.stripe)+'"/>':'')+
     '<path d="M29 81L72 80M299 87L336 91" stroke="#d8efff" stroke-width="4"/><path d="M21 81L63 80" stroke="#ff2533" stroke-width="6"/>'+
     '<path d="M106 105H256" stroke="#0d1825" stroke-opacity=".65" stroke-width="2"/>'+wheel(74)+wheel(289)+'</svg>'+
     '<span class="g57plate">'+(k.plate||'IND · RUSH')+'</span></div>'
 }
 function chassis(c,d){
  return '<div class="g57vehicle"><button data-cmd="g57-prev" aria-label="Previous car">‹</button><div><b>'+c.name+'</b><small>'+c.year+' · '+c.engine+' · '+(d.owned.includes(c.id)?'Story owned':'Free outside Story')+'</small></div><button data-cmd="g57-next" aria-label="Next car">›</button></div>'
 }
 function page(tab,title,body,msg='',keep=''){
   const scroll=keep&&typeof modal!=='undefined'?modal.scrollTop:0;
   panel='garage57';
   sheet(title,'<div class="g57"><div class="g57tabs">'+[['style','Style'],['build','Tuning'],['meet','Weekend meet']].map(([k,label])=>option(k,label,tab===k)).join('')+'</div>'+notice(msg)+body+'</div>');
   if(keep&&typeof modal!=='undefined'){
     const button=modal.querySelector?.('[data-cmd="g57-'+keep+'"]');
     button?.focus?.({preventScroll:true});modal.scrollTop=scroll
   }
 }
 function open(msg='',keep=''){
   if(mode!=='home')return;
   const d=career.read(),c=cars[ci],s=style(c.id,d),k=look(c,d);
   page('style','Custom garage',chassis(c,d)+proof(c,k)+swatches('paint','Paint',paints,s.paint)+
     '<div class="g57pair">'+swatches('stripe','Stripe',accents,s.stripe)+swatches('rims','Alloys',alloys,s.rims)+'</div>'+
     '<label class="g57label" for="plate57">Fictional registration</label><div class="g57row"><input id="plate57" type="text" maxlength="13" autocapitalize="characters" autocomplete="off" placeholder="KA 01 HR 2014" value="'+s.plate+'"><button data-cmd="g57-plate">Apply</button></div>'+
     fine('Leave blank to restore the factory plate. Your plate stays private. Rivals see paint and stripes.')+
     (typeof collection96!=='undefined'?btn('collection96','Test 75 builds'):'')+'<button class="secondary" data-cmd="g57-reset">Restore factory look</button>'+btn('close','Done',true),msg,keep)
 }
 function build(msg='',keep=''){
   if(mode!=='home')return;
   const d=career.read(),c=cars[ci],s=style(c.id,d),installed=d.custom[c.id+'-intake']===true,crew=index(d.custom.crew,crews);
   const tuneGroup=typeof mapIndex==='function'?mapIndex():0;
   const map=c.builds[tuneGroup],base=map.kind==='code6'?4:map.kind==='wolf'?6:2;
   const modes=[0,base,base+1];
   const engine='<div class="g57label">'+tuneName()+' · '+map.hp+' '+map.unit+' · '+map.nm+' Nm</div><div class="g57row">'+
     modes.map(i=>option('map-'+i,i?'Stage '+c.builds[i].stage:'Stock',tuneGroup===i)).join('')+'</div>'+
     fine('Change your default map. Competitive events can supply a fixed setup.')+
     '<div class="g57label">Exhaust sound</div><div class="g57row">'+notes.map((n,i)=>option('voice-'+i,n,s.voice===i)).join('')+'</div>';
   const fee=negotiated(d);
   const quotes=crew?'<section class="g57card"><strong>'+fee.name+' · negotiate labour</strong>'+
    fine('A 40% repair would cost '+money(Math.ceil(career.repairCost(40)*fee.rate))+' credits and take '+(3.95*fee.time).toFixed(1)+' s.'+
       (fee.discount?' Agreed discount of '+fee.discount+'%.':' Trade a longer stop for a discount.'))+
    '<div class="g57row">'+[5,10,15].map(n=>option('ask-'+n,'Ask '+n+'% off',fee.discount===n)).join('')+'</div></section>':'';
   const upgrade=d.owned.includes(c.id)?
     '<section class="g57card"><strong>High-flow panel filter</strong>'+fine('Simulated cotton intake · 2.5% stronger acceleration in Story with a stronger intake note.')+
     '<button data-cmd="g57-filter-'+c.id+'" '+(installed||d.cash<filterCost?'disabled':'')+'>'+(installed?'Installed':(d.cash<filterCost?'Need '+money(filterCost-d.cash)+' more':'Install for '+money(filterCost)))+'</button></section>'+
     btn('g57-shop','Tyres, brakes & suspension'):
     fine('Trade for this car or unlock it in Story to install permanent upgrades.')+btn('market','Browse used cars');
   page('build','Custom garage',chassis(c,d)+engine+'<div class="g57label">Story wallet · '+money(d.cash)+' credits</div>'+upgrade+
    '<div class="g57label">Story service crew</div><div class="g57rows">'+crews.map((x,i)=>option('crew-'+i,'<b>'+x.name+'</b><small>'+['Standard time and cost','25% cheaper · 30% slower','20% extra · 35% faster'][i]+'</small>',crew===i)).join('')+'</div>'+
    quotes+fine('Choose one crew for all roadside repairs. Recovery trucks have fixed rates.')+
    btn('tuning','Compare all engine maps')+btn('close','Done',true),msg,keep)
 }
 // Pick a new meet every Monday in India. The same guest cars stay for
 // Saturday and Sunday, and only the first successful setup awards credits.
 function programme(today=day()){
  const week=Math.floor((today+3)/7),slot=week%3;
  const city=['Bengaluru · Cooke Town','Kolkata · Salt Lake','Delhi · South Ring'][slot];
  const guest=['Asha','Arjun','Meher'][slot],driver=cars[(week*7)%cars.length];
  const target=[0,4,5][(week*13+driver.year)%3];
  return {week,city,guest,driver,target,weekend:(today+3)%7>=5}
 }
 function meet(msg=''){
   const d=career.read(),event=programme(),{week,guest,driver,target,weekend}=event;
   const claimed=d.custom.meet>=week;
   const stage=i=>driver.builds[i].stage?'Stage '+driver.builds[i].stage:'Factory';
   const guests=[driver,cars[(week*7+4)%cars.length],cars[(week*7+8)%cars.length]];
   const challenge=claimed?notice('Weekend tune complete · 1,000 Story credits collected'):
    '<section class="g57card"><strong>'+guest+'’s dyno challenge</strong>'+
    fine('Set up the '+driver.name+' for '+driver.builds[target].nm+' Nm of torque. Pick a map to match the number.')+
    '<div class="g57row">'+[0,4,5].map(i=>option('answer-'+week+'-'+i,stage(i)+'<small>'+driver.builds[i].nm+' Nm</small>',false)).join('')+'</div></section>';
   page('meet','Cars & Coffee','<div class="g57label">'+event.city+'</div>'+
    fine(weekend?'Weekend meet · Win 1,000 Story credits once this weekend.':'Practice open · Come back Saturday or Sunday IST to win 1,000 Story credits.')+
    '<div class="g57guests">'+guests.map(c=>'<div><img src="art/'+(c.sprite||c.id)+'.webp" alt=""><b>'+c.name+'</b><small>'+c.year+'</small></div>').join('')+'</div>'+
    challenge+btn('g57-copy','Apply this week’s club colours')+
    (typeof events60!=='undefined'?btn('g57-sapa','Sunday SAPA Run',true):'')+
    (typeof foodTrail!=='undefined'?btn('g57-coffee','Bengaluru coffee guide'):'')+btn('close','Back'),msg)
 }
 function answer(week,i){
   const e=programme(),d=career.read();
   if(e.week!==week)return meet('New guest drivers have arrived.');
   if(d.custom.meet>=week)return meet();
   if(i!==e.target)return meet('Torque missed the target. Try another map.');
   if(!e.weekend)return meet('Matched! Saturday and Sunday runs earn credits.');
   d.custom.meet=week;d.cash+=1000;
   if(!store(d))return meet('Check your save before retrying.');
   career.refresh();meet()
 }
 // These condition reports describe fictional Story stock. A quote is bound
 // to the car, the local calendar day and the original reputation discount.
 function inspect(c,ask,special=false){
   if(mode!=='home'||!c)return;
   if(career.owns(c))return build('You already own this car.');
   const {owners,tyre,record}=career.inspectStock(c);
   const discount=special?9:2+owners*2+(tyre<55?2:0);
   const floor=Math.max(Math.ceil(career.price(c)*.67),Math.round(ask*(1-discount/100)));
   offer={id:c.id,day:day(),special,owners,tyre,record,ask,floor,balance:career.read().cash};
   review()
 }
 function q7(){
   const c=cars.find(c=>c.id==='q7old');
   if(c)inspect(c,Math.round(career.price(c)*.79),true)
 }
 function review(msg=''){
   const o=offer,c=cars.find(c=>c.id===o.id);
   panel='deal57';
   const tag=o.special?fine('Event challenge · The fictional seller asks ₹16.4 lakh. Bring the price down to ₹15 lakh. Payment uses Story credits only.'):'';
   const bid=[5,10,15].map(n=>Math.round(o.ask*(1-n/100)));
   const label=b=>o.special?'₹'+(16.4*b/o.ask).toFixed(1)+' L':money(b);
   const bill=o.price?'<div class="g57label">Final offer · '+money(o.price)+' credits</div>'+
    (o.balance<o.price?fine('Earn '+money(o.price-o.balance)+' more to close this deal.')+btn('jobs','Earn Story credits',true):btn('g57-buy','Buy for '+money(o.price)+' credits',true)):
    '<div class="g57label">Counter the seller</div><div class="g57row">'+bid.map((b,i)=>option('bid-'+i,label(b),false)).join('')+'</div>';
   sheet(c.name+' · Inspection','<div class="g57">'+tag+notice(msg)+
    '<div class="mkReview"><img src="art/'+(c.sprite||c.id)+'.webp" alt=""><b>'+c.year+' · '+c.engine+'</b><span>'+c.km.toLocaleString('en-IN')+' km · '+o.owners+' prior owner'+(o.owners===1?'':'s')+'</span></div>'+
    '<div class="g57card"><strong>Service history · '+o.record+'</strong>'+
     fine('Tyre life '+o.tyre+'% · '+(o.owners===1?'Original panels':'Repainted rear door')+'. '+(o.tyre<55?'Worn tyres give you bargaining power.':'Gaps in the history can lower the price.'))+
     '<strong>Asking '+money(o.ask)+' · Wallet '+money(o.balance)+'</strong></div>'+
     career.report(career.inspectStock(c,o.day))+bill+fine('Simulated inspection and Story credits. No real vehicle is for sale.')+
     btn('g57-back',o.special?'Leave deal':'Back to offers')+'</div>')
 }
 function trade(cmd){
   if(panel!=='deal57'||!offer)return;
   const o=offer,c=cars.find(c=>c.id===o.id),d=career.read();
   if(cmd==='back'){offer=null;if(o.special)dismiss();else career.market();return}
   if(o.day!==day()||d.cash!==o.balance||d.owned.includes(c.id)||
      (!o.special&&!career.offers().some(row=>row.c.id===o.id&&row.ask===o.ask))){
     offer=null;return career.market('The offer, garage or wallet changed. Inspect the car again.')
   }
   if(cmd.startsWith('bid-')){
     if(o.price)return;
     const amount=Math.round(o.ask*(1-[.05,.10,.15][Number(cmd.slice(-1))]));
     if(o.special&&amount>o.floor)return review('That bid exceeds the ₹15 lakh budget. Try a lower offer.');
     o.price=Math.max(amount,o.floor);
     const label=o.special?'₹'+(16.4*o.price/o.ask).toFixed(1)+' lakh':money(o.price)+' credits';
     return review((amount<o.floor?'Seller counters at ':'Seller accepts ')+label+'. You save '+money(o.ask-o.price)+' credits.')
   }
   if(!o.price||o.price>d.cash||o.price<o.floor||cmd!=='buy')return;
   offer=null;career.acquire(d,c,o.price,o.day);
   if(!store(d))return career.market('Unable to save your purchase. Check your connection.');
   career.setBrowse(true);selectCar(cars.indexOf(c));showRoute(ri);
   panel='careerBought';sheet('Deal closed',career.banner()+'<p>'+c.name+' joined your Story garage. You saved '+money(o.ask-o.price)+' credits.</p>'+
     btn('jobs','Choose a mission',true)+btn('g57-build','Tune this car')+btn('market','Back to offers'))
 }
 function selectCar(i){
   const onWelcome=typeof welcome!=='undefined'&&$('#welcome')?.hidden===false;
   dismiss();showCar(i,true);if(onWelcome)welcome.show()
 }
 function action(cmd){
   if(cmd!=='garage57'&&!cmd.startsWith('g57-'))return false;
   if(mode!=='home')return true;
   const a=cmd.slice(4),c=cars[ci],d=career.read();
   if(cmd==='garage57'||a==='style'){open();return true}
   if(a==='build'){build();return true}
   if(a==='meet'){meet();return true}
   if(/^deal-[a-z0-9_-]+-\d+-\d+$/.test(a)&&panel==='marketReview'){
     const [,id,date,ask]=a.match(/^deal-(.+)-(\d+)-(\d+)$/),o=career.offers().find(x=>x.c.id===id&&x.day===+date&&x.ask===+ask);
     if(o)inspect(o.c,o.ask);else career.market('The offers changed. Review today’s prices.');
     return true
   }
   if(/^(?:back|buy|bid-[012])$/.test(a)){trade(a);return true}
   if(panel!=='garage57')return true;
   const styleKey=style(c.id,d);
   const failure='Save failed. Check storage and try again.';
   const [,value]=a.split('-'),n=Number(value);
   if(a==='prev'||a==='next'){
    const tuning=!!$('#modal [data-cmd="g57-voice-0"]');selectCar(ci+(a==='prev'?-1:1));tuning?build():open()
   }else if(a==='shop'){career.setBrowse(true);career.action('careerWorkshop')}
   else if(a==='coffee'&&typeof foodTrail!=='undefined')foodTrail.openCoffee();
   else if(a==='sapa'&&typeof events60!=='undefined')events60.open('sapa');
   else if(/^answer-\d+-[045]$/.test(a))answer(n,Number(a.slice(-1)));
   else if(a==='copy'){
      const k=programme().week%3;d.custom[c.id]={...styleKey,paint:[3,2,6][k],stripe:[1,2,3][k],rims:[2,3,1][k]};
      open(store(d)?'Club colours saved for '+c.name+'.':failure)
   }else if(/^map-[0234567]$/.test(a)){selectMap(n);build('Map saved.',a)}
   else if(/^crew-[012]$/.test(a)){
      d.custom.crew=n;d.custom.discount=0;build(store(d)?'Story crew selected.':failure,a)
   }else if(/^ask-(5|10|15)$/.test(a))bargain(n);
   else if(a==='filter-'+c.id){
      const key=c.id+'-intake';
      if(!d.owned.includes(c.id)||d.cash<filterCost||d.custom[key]===true){build();return true}
      d.custom[key]=true;d.cash-=filterCost;
      const ok=store(d);career.refresh();build(ok?'Intake fitted for Story missions.':failure,a)
   }else if(a==='plate'||a==='reset'||/^(?:paint-[0-7]|stripe-[0-4]|rims-[0-3]|voice-[0-2])$/.test(a)){
      const field=$('#plate57'),draft=field?.value||'';
      if(a==='plate'){
         if(draft.trim()&&!plate(draft)){open('Use a fictional plate like WB 02 HR 1234.');const field=$('#plate57');if(field){field.value=draft;field.focus?.()}return true}
         styleKey.plate=plate(draft)
      }else if(a!=='reset')styleKey[a.split('-')[0]]=n;
      d.custom[c.id]=a==='reset'?{voice:styleKey.voice}:styleKey;
      const ok=store(d);
      if(a.startsWith('voice-'))build(ok?'Exhaust note saved.':failure,a);
      else{
        open(ok?(a==='plate'?'Plate saved.':''):failure,a);
        if(field&&a!=='plate'&&a!=='reset'&&$('#plate57'))$('#plate57').value=draft
      }
   }
   return true
 }
 return {open,setup,action,look,q7,programme}
})();

;
/* roam58.js */
'use strict';
// Independent street graph in metres. These small, playable districts are
// fictional compressions of each city, never geographic navigation data.
const roam58=(()=>{
 const places=[
  {city:'Bengaluru',name:'Cooke Town',id:'cooke',stops:['Bakery lane','Hutchins Road','Frazer Town','Wheeler Road','Ulsoor Lake','Market cross'],x:[-254,-116,0,108,262],z:[-216,-92,0,117,218],cut:1},
  {city:'Kolkata',name:'Salt Lake',id:'kol-saltlake',stops:['Broadway','Sector V','City Centre','Stadium gate','Karunamoyee','Central Park'],x:[-246,-111,0,138,249],z:[-259,-129,0,122,245],cut:2},
  {city:'Delhi',name:'South Delhi',id:'outer-del',stops:['Munirka','Hauz Khas','Panchsheel','Nehru Place','JNU Road','Outer Ring Road'],x:[-325,-145,0,155,321],z:[-198,-98,0,99,219],cut:3},
  {city:'Mumbai',name:'Bandra',id:'kol-saltlake',stops:['Carter Road','Bandra Fort','Hill Road','Linking Road','Bandstand','Pali Hill'],x:[-311,-167,0,95,223],z:[-208,-98,0,141,252],cut:0},
  {city:'Hyderabad',name:'Jubilee Hills',id:'outer-del',stops:['KBR Park','Film Nagar','Jubilee Check Post','Road No. 36','Durgam Cheruvu','Madhapur'],x:[-286,-101,0,133,290],z:[-250,-148,0,93,199],cut:2},
  {city:'Chennai',name:'Mylapore',id:'cooke',stops:['Luz Corner','Marina Beach','Santhome','Temple tank','Foreshore Estate','Music Academy'],x:[-218,-124,0,101,251],z:[-311,-152,0,110,289],cut:3},
  {city:'Pune',name:'Shivajinagar',id:'cooke',stops:['FC Road','JM Road','Model Colony','Deccan Gymkhana','University Road','Pataleshwar'],x:[-272,-152,0,156,251],z:[-222,-124,0,156,260],cut:1}
 ];
 const PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const slot='district58';
 let pending=null,choice=0;
 const neighbours=[
   ['Indiranagar','ಇಂದಿರಾನಗರ','100 Feet Road','CMH Road','HAL Stage II','Chinmaya Mission','Domlur','12th Main'],
   ['New Town','নিউ টাউন','Eco Park','Biswa Bangla Gate','Axis Mall','Nazrul Tirtha','City Square','Rabindra Tirtha'],
   ['Connaught Place','कनॉट प्लेस','Janpath','Central Park','Baba Kharak Singh Marg','Minto Road','Regal','Barakhamba Road'],
   ['Worli','वरळी','Sea Face','Love Grove','Fisheries Lane','Century Bazaar','Nehru Centre','Worli Fort'],
   ['HITEC City','హైటెక్ సిటీ','Cyber Towers','Shilparamam','Mindspace','Kondapur Road','Cyber Gateway','Raidurg'],
   ['Adyar','அடையாறு','Besant Nagar','Gandhi Nagar','Thiru Vi Ka Bridge','Indira Nagar','LB Road','Elliot’s Beach'],
   ['Koregaon Park','कोरेगाव पार्क','North Main Road','Lane 5','Bund Garden','South Main Road','Boat Club','German Bakery']
 ];
 const span=42;
 function create(i,zone=0){
  const base=places[i],other=neighbours[i];
  const p=zone?{...base,name:other[0],stops:other.slice(2),x:base.x.map(x=>-x).reverse(),
    z:base.z.map(z=>-z).reverse(),cut:(base.cut+1)%4}:base;
  const x=p.x,z=p.z,roads=[],nodes=[],crossings=[];
  // A narrower continuous shortcut crosses the middle three blocks.
  const cut=(z[p.cut]+z[p.cut+1])/2;
  // In the second district a frontage road crosses the full width. Its
  // junctions are part of the solver but unavailable to large AI vehicles.
  const service=zone?(p.cut===0?(z[3]+z[4])/2:(z[0]+z[1])/2):null;
  const flyIndex=p.cut===2?3:2;
  const fly=z[flyIndex]+(z[flyIndex+1]-z[flyIndex])*.64;
  const rows=[...z,cut,...(zone?[service]:[])].sort((a,b)=>a-b);
  const at=(a,b)=>nodes.find(t=>t.x===a&&t.z===b);
  function link(a,b,width){
    if(!a||!b)return;
    const length=dist(a,b);
    a.edges.push([b,length]);b.edges.push([a,length]);
    roads.push({a,b,width,length,h:a.z===b.z})
  }
  for(const v of rows)for(const u of x){
    if(v===cut&&(u===x[0]||u===x[4]))continue;
    const n={x:u,z:v,edges:[]};nodes.push(n);crossings.push(n);
    const left=x.indexOf(u)-1,up=rows.indexOf(v)-1;
    link(at(x[left],v),n,v===service?4:v===cut?4.5:v===0?10:8);
    link(at(u,rows[up])||(rows[up]===cut?at(u,rows[up-1]):null),n,u===0?10:8)
  }
  const stop=(name,u,v,type='visit')=>({name,x:x[u]-9,z:z[v]+25,type,node:at(x[u],z[v])});
  const stops=[stop(['Filter coffee','Chai & rolls','Paratha stop','Vada pav stall','Irani chai','Tiffin house','Misal corner'][i],2,2,'cafe'),stop('Petrol pump',1,1,'pump'),
   stop('Workshop',3,3,'work'),...[[1,3],[4,1],[0,2],[3,0],[4,3],[1,0]].map(([u,v],j)=>stop(p.stops[j],u,v))];
  // The connector has no AI traffic. Crossing the covered midpoint streams
  // the adjacent district while preserving lane, speed and heading.
  const node=at(0,zone?z[4]:z[0]),sign=zone?1:-1;
  const exit={x:0,z:node.z+sign*span,name:zone?base.name:other[0],node,sign};
  const gateRoad={a:zone?node:exit,b:zone?exit:node,width:10,length:span,h:false};
  return {p,i,roads,nodes,crossings,stops,cut,service,fly,zone,exit,link:gateRoad,localName:zone?other[1]:titles[i],x:-3,z:78,a:0,km:0,reverse:false,seen:[],bays:Array(9).fill(0),precision:false,goal:0,fleet:[],stamp:-1,hold:0}
 }
 function onRoad(s,x,z){
   if(Math.abs(x)<9.4&&z>=s.link.a.z-4&&z<=s.link.b.z+4)return true;
   for(const r of s.roads){
     const h=r.width-.6;
     if(x>=r.a.x-h&&x<=r.b.x+h&&z>=r.a.z-h&&z<=r.b.z+h)return true
   }
   return s.stops.some(p=>Math.abs(p.x-x)<4.8&&Math.abs(p.z-z)<12)
 }
 // Recalculate a path from either end of the nearest road rather than
 // prescribing turns. Miss a junction and the next one becomes usable.
 const destination=s=>s.travelling?s.exit:s.stops[s.goal];
 function guide(s){
   const dest=destination(s),apron={x:dest.node.x,z:dest.z};let nearest,score=Infinity;
   for(const r of s.roads){
    const d=Math.hypot(s.x-clamp(s.x,r.a.x,r.b.x),s.z-clamp(s.z,r.a.z,r.b.z));
    if(d<score){score=d;nearest=r}
   }
   if(s.travelling&&Math.abs(s.x)<10&&s.exit.sign*(s.z-s.exit.node.z)>=0)return [s,dest];
   if(!nearest.h&&nearest.a.x===dest.node.x&&dest.z>=nearest.a.z&&dest.z<=nearest.b.z)return [s,...(dist(s,dest)<13?[]:[apron]),dest];
   const open=new Set(s.nodes),cost=new Map(),parent=new Map();
   for(const n of [nearest.a,nearest.b])cost.set(n,dist(s,n));
   while(open.size){
    let n,low=Infinity;
    for(const v of open)if(cost.get(v)<low){n=v;low=cost.get(v)}
    if(!n)break;
    open.delete(n);
    for(const [v,d] of n.edges)if(open.has(v)&&low+d<(cost.get(v)??Infinity)){cost.set(v,low+d);parent.set(v,n)}
   }
   let n=dest.node;
   for(const [v] of n.edges)if(v.x===n.x&&v.z>dest.z&&cost.get(v)+dist(v,dest)<cost.get(n)+dist(n,dest))n=v;
   const path=[apron,dest];while(n){path.unshift(n);n=parent.get(n)}
   return [s,...path]
 }
 function load(i,zone,data=storage.get(slot,{})||{}){
   zone=zone??(data.active?.[i]===1?1:0);
   const s=create(i,zone),d=data[i+zone*places.length];
   if(Array.isArray(d?.seen))s.seen=[...new Set(d.seen.filter(k=>Number.isInteger(k)&&s.stops[k]))];
   if(Array.isArray(d?.bays))s.bays=s.bays.map((_,j)=>Number.isInteger(d.bays[j])?clamp(d.bays[j],0,3):0);
   s.precision=d?.precision===true;
   if(Number.isFinite(d?.km)&&d.km>0)s.km=d.km;
   if(Number.isInteger(d?.goal)&&s.stops[d.goal])s.goal=d.goal;
   if([d?.x,d?.z,d?.a].every(Number.isFinite)&&onRoad(s,d.x,d.z))Object.assign(s,{x:d.x,z:d.z,a:wrap(d.a)});
   return s
 }
 function save(g){
  const s=g.roam,data=storage.get(slot,{})||{};
  data.active={...data.active,[s.i]:s.zone};
  data[s.i+s.zone*places.length]={x:s.x,z:s.z,a:s.a,goal:s.goal,km:s.km,seen:s.seen,bays:s.bays,precision:s.precision};
  storage.set(slot,data)
 }
 // The street plan and buttons share a single coordinate transform. Use a
 // real button for every stop so that touch and keyboard give the same route.
 const titles=['ಕುಕ್ ಟೌನ್','সল্ট লেক','दक्षिण दिल्ली','वांद्रे','జూబ్లీ హిల్స్','மயிலாப்பூர்','शिवाजीनगर'];
 let planned=-1,selectedZone;
 const lengthOf=path=>path.slice(1).reduce((n,p,i)=>n+dist(path[i],p),0);
 function summary(city,data){
   const i=places.findIndex(p=>p.city===city);
   if(i<0)return;
   const s=load(i,undefined,data);
   return {city:s.p.city,name:s.p.name,index:i,goal:s.stops[s.goal].name,seen:s.seen.length,canResume:s.km>.005}
 }
 // Derive stamps from validated visits and stars from the best parking
 // attempts. Revisiting a stop can improve a score but never duplicates it.
 function passport(){
   const data=storage.get(slot,{})||{};
   return places.map(({city},i)=>{
     const districts=[0,1].map(zone=>{
       const s=load(i,zone,data);
       return {name:s.p.name,zone,visited:s.seen.length,stamped:s.seen.length===s.stops.length,
         stars:s.bays.reduce((n,v)=>n+v,0),next:s.stops.findIndex((_,j)=>!s.seen.includes(j))}
     });
     const [a,b]=districts;
     return {...summary(city,data),districts,visited:a.visited+b.visited,total:18,stars:a.stars+b.stars,
       stamps:districts.filter(d=>d.stamped).length}
   })
 }
 function passportPanel(){
   const book=passport(),sum=key=>book.reduce((count,city)=>count+city[key],0);
   return '<details class="passport80"><summary>District passport · '+sum('stamps')+'/14 stamps</summary>'+
     '<p>Visit all nine stops to earn a district stamp. Pick a neighbourhood to find its next stop.</p>'+
     '<p>'+sum('visited')+'/126 stops · '+sum('stars')+'/378 parking stars</p>'+
     book.map(p=>'<div><strong>'+p.city+'</strong>'+p.districts.map(d=>
       '<button data-cmd="stamp80-'+p.index+'-'+d.zone+'" data-stamped="'+d.stamped+'">'+d.name+
       '<small>'+(d.stamped?'✓ Stamped':d.visited+'/9 stops')+' · '+d.stars+' ★</small></button>').join('')+'</div>').join('')+'</details>'
 }
 function resumeCity(city){
   const info=summary(city);
   if(!info||mode!=='home')return false;
   choice=info.index;selectedZone=undefined;planned=-1;launch(false);return true
 }
 function projection(s,large){
   const w=large?768:286,h=large?502:244;
   const scale=Math.min(w/(s.p.x[4]-s.p.x[0]+100),h/(s.p.z[4]-s.p.z[0]+105));
   const cx=w*.5-(s.p.x[0]+s.p.x[4]-9)*.5*scale,cy=h*.5-(s.p.z[0]+s.p.z[4]+(s.zone?16:0))*.5*scale;
   return {w,h,cx,cy,scale}
 }
 function plot(s,atHome){
   const {w,h,cx,cy,scale}=projection(s,true);
   const visited=s.seen,tag=atHome?'preview61-':'stop58-';
   return '<div class="plan61"><canvas id="big58" width="'+w+'" height="'+h+'" aria-label="District roads and selected route"></canvas>'+
     '<span class="north61" aria-hidden="true">↑ N</span>'+
     s.stops.map((d,j)=>'<button type="button" class="marker61" data-cmd="'+tag+j+'" aria-pressed="'+(s.goal===j)+'" data-seen="'+visited.includes(j)+'" aria-label="'+(j+1)+' · '+d.name+(visited.includes(j)?' · Visited':'')+'" title="'+d.name+'" style="left:'+100*(cx+d.x*scale)/w+'%;top:'+100*(cy+d.z*scale)/h+'%">'+(j+1)+'</button>').join('')+'</div>'
 }
 function preview(s){
   const d=s.stops[s.goal],m=Math.ceil(lengthOf(guide(s)));
   return '<div class="next61" role="status"><span><small>'+(s.seen.includes(s.goal)?'Visited':d.type==='pump'||d.type==='work'?'Repair stop':'Next stop')+'</small><b>'+(s.goal+1)+' · '+d.name+'</b></span><strong>'+m+' m</strong></div>'
 }
 function parkingControl(s){
   return '<button class="park79" data-cmd="park79" aria-pressed="'+s.precision+'">Precision parking · '+(s.precision?'On':'Off')+' · '+s.bays.reduce((n,v)=>n+v,0)+'/27 ★</button>'+
    (s.precision?'<p class="note">Line up inside the bay in either direction and stop for one second. A straight, centred finish earns three stars.</p>':'')
 }
 function open(city,j=-1,zone){
   const idx=places.findIndex(p=>p.city.toLowerCase()===String(city||routes[ri].city).toLowerCase());
   choice=idx<0?0:idx;const s=load(choice,zone);selectedZone=s.zone;panel='roam58';
   planned=j>=0&&s.stops[j]?j:s.goal;s.goal=planned;
   const progress=s.seen.length;
   sheet('Free roam','<section class="district58 picker61"><div class="pick58">'+places.map((p,i)=>'<button data-cmd="district'+i+'" aria-pressed="'+(choice===i)+'">'+p.city+'</button>').join('')+'</div>'+
     '<div class="header61"><div><h4>'+s.p.name+'</h4><span>'+s.localName+'</span></div><b>'+progress+'/9 visited</b></div>'+
     '<button class="swap77" data-cmd="zone77">Switch to '+s.exit.name+' ↔</button>'+
     '<div class="grid61"><div>'+plot(s,true)+'</div><div class="tools61">'+preview(s)+
     '<p>Pick a pin. Follow the blue arrows and park inside the green '+(s.precision?'bay':'ring')+'.</p>'+parkingControl(s)+
     btn('explore58',s.km>0?'Continue exploring':'Start exploring',true)+
     (s.km>0?btn('reset58','Start at the central junction'):'')+
     '<small>'+cars[ci].name+' · '+s.km.toFixed(1)+' km · Solo</small></div></div>'+
     passportPanel()+'<p class="note">These streets are fictional. Stop at the pump or workshop for repairs. To reverse, slow below 7 km/h and tap R or press U.</p></section>');
   mapCanvas($('#big58'),s,true);
   if(j>=0)$('#modal [data-cmd="preview61-'+s.goal+'"]')?.focus?.({preventScroll:true})
 }
 function launch(fresh){
   const s=load(choice,selectedZone);if(fresh)Object.assign(s,{x:-3,z:78,a:0});
   if(s.stops[planned])s.goal=planned;planned=-1;
   if(typeof career!=='undefined')career.setBrowse(false);
   if(prefs.job)clearJob();
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo'});
   dismiss();welcome.garage();showRoute(routes.findIndex(r=>r.id===s.p.id));
   pending=s;try{start()}finally{pending=null}
 }
 function bind(g){
   const s=pending,nav=$('#roamNav');
   if(nav)nav.hidden=!s;
   $('#race')?.classList?.toggle('roaming',!!s);
   if(!s)return;
   g.roam=s;g.x=0;g.quickStart=true;g.wait=.72;
   g.mission=null;g.route.name=s.p.name;g.route.city=s.p.city;
   populate(s)
 }
 function populate(s){
   const n=prefs.density==='empty'?0:prefs.density==='light'?6:prefs.density==='jam'?24:14;
   const types=['cab','auto','creta','bike','bus','van','thar','swiggy'];
   for(let i=0;i<n;i++){
    const r=s.roads[(i*7+4)%s.roads.length];if(r.width<5)continue;
    s.fleet.push({r,t:.25+.46*(i%4)/4,dir:i%2?1:-1,v:6+i%6,speed:6+i%6,type:types[(i+s.i)%types.length],slot:i})
   }
   fleet(s,0);s.path=guide(s)
 }
 function transfer(g){
   const s=g.roam,{exit}=s;
   const over=exit.sign*(s.z-exit.z);
   if(over<0||Math.abs(s.x)>9.4)return false;
   // Saving either neighbourhood reopens it on the approach side of its gate.
   s.z=exit.z-exit.sign*4;save(g);
   const next=load(s.i,1-s.zone);
   Object.assign(next,{x:s.x,z:next.exit.z+exit.sign*(Math.max(.05,over)),a:s.a,reverse:s.reverse,precision:s.precision});
   g.roam=next;g.route.name=next.p.name;populate(next);save(g);
   if(typeof $==='function')$('#trackName').textContent=next.p.name;
   if(typeof message==='function')message(next.p.name+' · '+next.p.city,'bonus',2);
   return true
 }
 function leave(g){save(g);$('#roamNav').hidden=true;$('#race').classList.remove('roaming')}
 function paused(g){
   const s=g.roam;panel='pause';
   sheet('Free roam',framePace.summary(g)+'<section class="district58"><p>'+s.p.name+' · '+s.km.toFixed(1)+' km · '+s.seen.length+'/9 visited</p>'+
    btn('resume','Continue',true)+btn('map','Choose a stop')+btn('turn58','Turn car around')+(typeof india100!=='undefined'?btn('india100','India After Hours · '+india100.status()):'')+btn('settings','Drive settings')+btn('home45','Save and return home')+'</section>')
 }
 function choose(g){
   const s=g.roam;panel='choose58';
   sheet('Choose a stop','<section class="district58">'+plot(s,false)+parkingControl(s)+
    '<p class="note">Violet marks show the underpass.'+(s.zone?' Use the green service road to skip traffic.':'')+'</p>'+
    btn('cross77','Drive to '+s.exit.name+' · '+Math.ceil(lengthOf(guide({...s,travelling:true})))+' m')+'<div class="dest58">'+s.stops.map((d,j)=>
    '<button data-cmd="stop58-'+j+'" aria-pressed="'+(s.goal===j)+'">' +(j+1)+' · '+d.name+'<small>'+(s.bays[j]?'★'.repeat(s.bays[j])+' · ':s.seen.includes(j)?'Visited · ':'')+Math.ceil(lengthOf(guide({...s,travelling:false,goal:j})))+' m away</small></button>').join('')+'</div>'+btn('resume','Continue')+'</section>');
   mapCanvas($('#big58'),s,true)
 }
 function action(a){
   if(a==='roam58'&&mode==='home'){open();return true}
   if(a==='continue61'&&mode==='home'){
     const info=summary(routes[ri].city);
     if(info?.canResume){choice=info.index;selectedZone=undefined;planned=-1;launch(false)}else open();
     return true
   }
   if(panel==='roam58'&&mode==='home'){
    if(/^stamp80-[0-6]-[01]$/.test(a)){
      const i=+a.at(-3),zone=+a.at(-1),s=load(i,zone);
      open(s.p.city,s.stops.findIndex((_,j)=>!s.seen.includes(j)),zone);return true
    }
    if(a==='park79'){
      const s=load(choice,selectedZone);s.precision=!s.precision;save({roam:s});open(s.p.city,planned,s.zone);return true
    }
    if(a==='zone77'){open(places[choice].city,-1,1-selectedZone);return true}
    if(/^preview61-[0-8]$/.test(a)){open(places[choice].city,+a.at(-1),selectedZone);return true}
    if(/^district[0-6]$/.test(a)){open(places[+a.at(-1)].city);return true}
    if(['explore58','reset58'].includes(a)){launch(a==='reset58');return true}
    if(a==='close'){dismiss();welcome.show(true);return true}
   }
   if(!g?.roam)return false;
   const s=g.roam;
   if(a==='map'){if(mode==='drive'||mode==='count')pause();choose(g);return true}
   if(a==='turn58'&&mode==='paused'){s.a=wrap(s.a+PI);s.reverse=false;g.v=0;g.steer=0;resume();return true}
   if(a==='reverse58'){
    if(g.v>7)message('Slow below 7 km/h','bonus',1.1);
    else {g.v=0;s.reverse=!s.reverse;message(s.reverse?'Reverse · hold accelerator':'Drive','bonus',1)}
    return true
   }
   if(panel==='choose58'&&a==='park79'){
    s.precision=!s.precision;s.hold=0;s.docked=-1;s.stamp=-1;save(g);choose(g);return true
   }
   if(panel==='choose58'&&a==='cross77'){
    s.travelling=true;s.path=guide(s);s.stamp=-1;resume();return true
   }
   if(panel==='choose58'&&/^stop58-[0-8]$/.test(a)){
    s.travelling=false;s.goal=+a.at(-1);s.docked=-1;s.hold=0;s.path=guide(s);s.stamp=-1;save(g);resume();return true
   }
   return false
 }
 // Follow the left lane into a tangent quarter-circle through a junction.
 // All offsets and arc lengths are in metres. Carry extra travel over the seam.
 const lane=3.35;
 function courseAhead(s,t){
   const {r,dir}=t,node=dir>0?r.b:r.a;
   const exits=s.roads.filter(k=>k!==r&&k.width>=6&&(k.a===node||k.b===node));
   const next=exits[((t.slot||0)+(t.turn||0)+1)%exits.length];
   const out=next.a===node?1:-1;
   const bend=next.h===r.h?0:(r.h?1:-1)*dir*out;
   const approach=bend?(t.type==='bus'?12:10):0;
   const radius=approach+bend*lane;
   const ax=r.h?dir:0,az=r.h?0:dir;
   return {next,out,bend,approach,radius,length:radius*PI/2,
     x:node.x-ax*approach+az*lane,z:node.z-az*approach-ax*lane,
     heading:Math.atan2(ax,-az),limit:bend?Math.sqrt(radius*3.5):t.speed}
 }
 function cruise(s,t,ds){
   const c=t.corner||(t.corner=courseAhead(s,t));
   const remaining=t.r.length*(t.dir>0?1-t.t:t.t)-c.approach;
   const arc=ds-remaining;
   if(arc>=c.length){
    t.turn=(t.turn||0)+1;t.r=c.next;t.dir=c.out;t.corner=null;
    const part=(c.approach+arc-c.length)/t.r.length;
    t.t=t.dir>0?part:1-part
   }else{
    t.t+=ds*t.dir/t.r.length;
    if(arc>=0){
     const signed=c.radius*c.bend;
     t.heading=c.heading+arc/signed;
     t.x=c.x+signed*(Math.cos(c.heading)-Math.cos(t.heading));
     t.z=c.z+signed*(Math.sin(c.heading)-Math.sin(t.heading));
     return
    }
   }
   const {r,dir}=t;
   t.x=r.a.x+(r.h?r.length*t.t:dir*lane);
   t.z=r.a.z+(r.h?-dir*lane:r.length*t.t);
   t.heading=r.h?PI*.5*dir:dir<0?0:PI
 }
 function fleet(s,dt){
   let contact=null;
   for(const t of s.fleet)if(!t.corner)cruise(s,t,0);
   for(const t of s.fleet){
     const c=t.corner,r=t.r.length*(t.dir>0?1-t.t:t.t)-c.approach;
     const gap=t.type==='bus'?6.8:4.9;
     let target=Math.min(t.speed,Math.sqrt(c.limit*c.limit+8*Math.max(0,r)));
     // Only yield to a car ahead in this lane. A car parked beside the road
     // or already behind must never stop an entire block of traffic.
     const dx=s.x-t.x,dz=s.z-t.z,ax=Math.sin(t.heading),az=-Math.cos(t.heading);
     const ahead=dx*ax+dz*az;
     if(ahead>0&&ahead<24&&Math.abs(dx*az-dz*ax)<2.25)
       target=Math.min(target,Math.sqrt(10*Math.max(0,ahead-gap)));
     for(const u of s.fleet){
       if(t===u||u.r!==t.r||u.dir!==t.dir)continue;
       const d=(u.t-t.t)*t.dir*t.r.length;
       if(d>0&&d<27)target=Math.min(target,Math.sqrt(u.v*u.v+9*Math.max(0,d-gap-(u.type==='bus'?2.3:0))))
     }
     t.brake=target<t.v-.12||target<.5;
     t.v+=clamp(target-t.v,-6*dt,2.5*dt);
     const signal=c.bend&&(r<19)?c.bend:0;
     if(signal!==t.blink){
       t.blink=signal;t.autoMove=signal?{from:0,to:signal}:null
     }
   }
   for(const t of s.fleet){
     cruise(s,t,t.v*dt);
     if(dist(t,s)<(t.type==='bus'?4.5:2.7))contact=t
   }
   return contact
 }
 function advance(s,speed,steer,dt,wheel=2.72,grip=1,assist=false){
   const v=(s.reverse?-1:1)*speed/3.6;
   const rack=(.63+.07*clamp(1-speed/24,0,1))/(1+speed*speed*(assist?.00057:.00044));
   const turn=clamp(v*Math.tan(steer*rack)/wheel,-1.94*grip,1.94*grip);
   const prev=s.a;
   s.a=wrap(s.a+turn*dt);
   const snap=wrap(Math.round(s.a/(PI/2))*PI/2-s.a);
   if(assist&&Math.abs(steer)<.12&&Math.abs(snap)<.32&&speed>4)
    s.a=wrap(s.a+snap*(1-Math.exp(-dt*5.6)));
   const mid=prev+wrap(s.a-prev)*.5;
   let dx=Math.sin(mid)*v*dt,dz=-Math.cos(mid)*v*dt;
   s.scrape=false;
   if(!onRoad(s,s.x+dx,s.z+dz)){
    // A shallow scrape takes away the outward velocity only. A square
    // impact still stops and damages the vehicle, requiring reverse.
    const alongX=Math.abs(dx)>Math.abs(dz);
    if(Math.abs(snap)>(assist?.64:.46))return false;
    if(alongX)dz=0;else dx=0;
    if(!onRoad(s,s.x+dx,s.z+dz))return false;
    s.a=wrap(s.a+snap*(1-Math.exp(-dt*12)));
    s.scrape=true
   }
   s.x+=dx;s.z+=dz;s.km+=Math.hypot(dx,dz)*.001;return true
 }
 // Align with the north-south parking apron. Facing either way is legal.
 function parking(s,v){
   const d=s.stops[s.goal],dx=Math.abs(s.x-d.x),dz=Math.abs(s.z-d.z);
   const angle=Math.asin(Math.abs(Math.sin(s.a)))*180/PI;
   if(dx>1.1||dz>1.85)return {stars:0,label:'Centre in bay'};
   if(angle>15)return {stars:0,label:'Straighten up'};
   if(v>1)return {stars:0,label:'Brake to stop'};
   const stars=dx<.4&&dz<.65&&angle<5?3:dx<.8&&dz<1.25&&angle<10?2:1;
   return {stars,label:'Hold · '+Math.min(100,Math.floor(s.hold*100))+'%'}
 }
 function roadType(s){
   if(Math.abs(s.z-s.fly)<8)return 'Underpass';
   if(s.service!==null&&Math.abs(s.z-s.service)<4)return 'Service road';
   if(Math.abs(s.z-s.cut)<4.5&&s.x>=s.p.x[1]&&s.x<=s.p.x[3])return 'Shortcut';
   return 'Free roam'
 }
 function step(g,dt,input,entry){
   const s=g.roam;
   if(!g.counted&&g.v>0){g.counted=true;activity.send('plays',g.car.id)}
   const rate=Math.abs(input)<.04?18:input*g.steer<0?16:14-5*clamp(g.v/90,0,1);
   g.steer+=(input-g.steer)*(1-Math.exp(-dt*rate));
   g.v=Math.min(g.v,s.reverse?24:g.boost?137:102);
   g.longG=clamp((g.v-entry)/dt/35,-1,1);g.peak=Math.max(g.v,g.peak);
   const ok=advance(s,g.v,g.steer,dt,g.chassis?.wheelbase,(prefs.rain?.84:1)*collisionDamage.grip(g),g.assist);
   if(s.scrape){g.v*=Math.exp(-dt*.82);g.bump=Math.max(g.bump||0,.14)}
   if(transfer(g))return false;
   const hit=fleet(s,dt);
   if((!ok||hit)&&!g.inv&&g.v>10){
    const loss=g.v*.7;
    collisionDamage.add(g,{zone:s.reverse?'rear':'front',loss,mass:hit?1650:4200});
    if(hit)collisionDamage.vehicle(hit,'rear',loss,0,1700);
    impact(.26)
   }
   if(!ok){g.v=0;if(!s.blocked){message('Kerb · tap '+(s.reverse?'D':'R')+' to pull away','bonus',1.3);s.blocked=true}}
   else if(g.v>4)s.blocked=false;
   g.dist=(g.dist+g.v*dt/3.6)%Math.max(200,g.route.length-45);
   g.yaw=0;g.vx=0;g.bump=Math.max(0,(g.bump||0)-dt*2);
   const j=s.stops.findIndex(d=>dist(s,d)<6.7);
   const mark=s.precision&&!s.travelling&&j===s.goal?parking(s,g.v):null;
   if(j<0||g.v>=4||mark&&!mark.stars){s.hold=0;s.docked=-1}
   else if(j!==s.docked&&(s.hold+=dt)>=(mark?1:.55)){
    s.docked=j;const d=s.stops[j];
    const newVisit=!s.seen.includes(j);
    if(newVisit)s.seen.push(j);
    if(['work','pump'].includes(d.type))collisionDamage.repair(g);
    g.charge=1;
    const title=newVisit&&s.seen.length===9?s.p.name+' · Stamp earned':d.type==='pump'||d.type==='work'?'Repair complete':d.name+' · '+s.seen.length+'/9';
    if(mark)s.bays[j]=Math.max(s.bays[j],mark.stars);
    const tour=typeof india100!=='undefined'?india100.visit(s,j):'';
    message((tour||title)+(mark?' · '+'★'.repeat(mark.stars):''),'bonus',2.4);
    if(j===s.goal){
      let best=Infinity,next=-1;
      for(let k=0;k<s.stops.length;k++){
       if(s.seen.includes(k))continue;
       const remaining=lengthOf(guide({...s,travelling:false,goal:k}));
       if(remaining<best){next=k;best=remaining}
      }
      s.goal=next<0?(j+1)%9:next;
      s.stamp=-1;s.path=guide(s)
    }
    save(g)
   }
   if(g.time-s.savedAt>=12||s.savedAt==null){s.savedAt=g.time;save(g)}
   return false
 }
 function local(g){
   return {pos:(z,x=0,y=0)=>({x,y,z:g.dist-z,slope:0,yaw:0,elev:0}),dir:g.roam.a,slope:0}
 }
 // Report the next manoeuvre rather than the bearing of the final destination.
 // Distances include the last approach to the bay, even on the shortcut.
 function turn(s,path){
   const goal=destination(s),total=Math.ceil(lengthOf(path));
   if(dist(s,goal)<6.7)return {label:s.travelling?'↑ Continue':'Park here',metres:0,total};
   const link=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
   const side=t=>Math.abs(t)>2.35?'↶ U-turn':t>0?'↱ Right':'↰ Left';
   let last=s.a,along=0;
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],d=dist(a,b);
    if(d<.001)continue;
    if(i===1&&d<5&&i+1<path.length){along+=d;continue}
    const heading=link(a,b),delta=wrap(heading-last);
    if(Math.abs(delta)>.92&&(along>0||d>7)){
      const metres=along<9?0:Math.round(along);
      return {label:side(delta),metres,total}
    }
    along+=d;last=heading
   }
   return {label:'↑ Ahead',metres:total,total}
 }
 function mapCanvas(el,s,large,path=guide(s)){
   if(!el)return;
   const {w,h,cx,cy,scale}=projection(s,large);
   if(el.width!==w||el.height!==h){el.width=w;el.height=h}
   const c=el.getContext('2d');
   c.save();c.fillStyle='#091925';c.fillRect(0,0,w,h);c.translate(cx,cy);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
   function line(points,color,width){
    c.strokeStyle=color;c.lineWidth=width/scale;c.beginPath();for(const p of points)c.lineTo(p.x,p.z);c.stroke()
   }
   function disc(x,z,r,color){c.fillStyle=color;c.beginPath();c.arc(x,z,r/scale,0,Math.PI*2);c.fill()}
   const grid=s.p,cols=grid.x,rows=grid.z;
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const style=(i+j*3+s.i*4)%9;
    c.fillStyle=style===2?'#15443b':style===6?'#123a52':'#152a38';
    c.fillRect(cols[i]+6,rows[j]+6,cols[i+1]-cols[i]-12,rows[j+1]-rows[j]-12);
    if(large&&style!==2&&style!==6){
      c.fillStyle='#203646';
      for(let x=cols[i]+13;x<cols[i+1]-16;x+=18)for(let z=rows[j]+13;z<rows[j+1]-17;z+=21)c.fillRect(x,z,12,13)
    }
   }
   line([s.exit.node,s.exit],'#fac75b',large?9:6);
   for(const r of s.roads)line([r.a,r.b],r.width<6?'#506679':r.width>8?'#6a8493':'#425c72',r.width<6?3:large?10:6);
   if(s.service!==null)line([{x:cols[0],z:s.service},{x:cols[4],z:s.service}],'#5bc7af',large?4:3);
   for(const x of cols)line([{x:x-8,z:s.fly},{x:x+8,z:s.fly}],'#ac96d1',large?4:2);
   line(path,'#052a46',large?11:9);line(path,'#5eddfd',large?6:5);
   if(!large)for(const [j,d] of s.stops.entries()){
    const goal=j===s.goal;
    if(goal)disc(d.x,d.z,14,'#b7ff3f44');
    disc(d.x,d.z,goal?8:4,goal?'#d1ff30':s.seen.includes(j)?'#6cdcb0':'#cadce6')
   }
   for(const t of s.fleet)if(Number.isFinite(t.x)&&Number.isFinite(t.z)){
    disc(t.x,t.z,large?4.7:3.5,t.brake?'#ff635b':'#ffb774')
   }
   c.translate(s.x,s.z);c.rotate(s.a);c.fillStyle='#ff733d';c.strokeStyle='#fff';c.lineWidth=2/scale;
   c.beginPath();c.moveTo(0,-14/scale);c.lineTo(9/scale,10/scale);c.lineTo(0,6/scale);c.lineTo(-9/scale,10/scale);c.closePath();c.fill();c.stroke();
   c.restore()
 }
 function map(g,force){
   const s=g.roam;
   if(!force&&s.stamp>=0&&g.time-s.stamp<.14)return;
   s.stamp=g.time;s.path=guide(s);mapCanvas($('#miniMap'),s,false,s.path);
   const d=destination(s),n=turn(s,s.path);
   const label=s.precision&&!s.travelling&&dist(s,d)<6.7?parking(s,g.v).label:n.label+(n.metres?' · '+n.metres+' m':'');
   const nav=$('#nav58');nav.textContent=label;
   nav.setAttribute('aria-label',label+'. Choose a destination');
   $('#nextStop').textContent=d.name+' · '+n.total+' m';
   $('#left').textContent=s.seen.length+'/9 stops';
   $('#clock').textContent=s.km.toFixed(1)+' km'
 }
 // Keep the directional chevrons pinned to the street, 8 m apart, with
 // the final chevron pointing into the bay. No physics or extra lights.
 function arrows(T,g,get){
  const s=g.roam,path=s.path;
  if(!path||dist(s,s.stops[s.goal])<6.7||s.reverse||g.photo)return;
  const mesh=get('laneArrows61',()=>{
   const shape=new T.BufferGeometry();
   shape.setAttribute('position',new T.Float32BufferAttribute([-.92,0,.6,0,0,-.68,.92,0,.6,.92,0,1.22,0,0,-.06,-.92,0,1.22],3));
   shape.setIndex([0,1,4,0,4,5,1,2,3,1,3,4]);
   const mat=new T.MeshBasicMaterial({color:0x43daff,side:T.DoubleSide,transparent:true,opacity:.78,toneMapped:false,depthWrite:false});
   const root=new T.InstancedMesh(shape,mat,12);root.frustumCulled=false;root.name='City directions';
   root.instanceMatrix.setUsage(T.DynamicDrawUsage);
   return {root,pose:new T.Matrix4()}
  });
  const {root,pose}=mesh,c=Math.cos(s.a),v=Math.sin(s.a);
  let along=0,count=0;
  for(let i=1;i<path.length&&along<90&&count<12;i++){
    const a=path[i-1],b=path[i],d=dist(a,b);
    if(d<.001)continue;
    const heading=Math.atan2(b.x-a.x,a.z-b.z);
    for(let k=d-4;k>0&&count<12;k-=8){
      if(k+along<7||k+along>90)continue;
      const dx=a.x+(b.x-a.x)*k/d-s.x,dz=a.z+(b.z-a.z)*k/d-s.z;
      const x=c*dx+v*dz,z=-v*dx+c*dz;
      if(z>-.5)continue;
      pose.makeRotationY(s.a-heading);pose.setPosition(x,.087,z);
      root.setMatrixAt(count++,pose)
    }
    along+=d
  }
  root.count=count;root.visible=count>0;root.instanceMatrix.needsUpdate=true
 }
 function hud(g){
   const s=g.roam;
   if(Math.round(steeringInput()*100)!==lastStickPercent)paintStick();
   driveConditions(g);roadSim.hud(g);if(g.motorState)powertrain.hud(g);collisionDamage.hud(g);
   $('#speed').textContent=Math.round(g.v);$('#charge').style.width=g.charge*100+'%';
   $('#gear58').textContent=s.reverse?'D':'R';$('#gear58').setAttribute('aria-pressed',String(s.reverse));
   $('#driveFeedback').textContent=s.reverse?'Reverse':g.brake?'Braking':roadType(s);
   if(boostLabel)boostLabel.textContent='Boost';
   map(g,false)
 }
 function overhead(g,c,w,h){
   const s=g.roam;
   c.save();c.fillStyle='#263f37';c.fillRect(0,0,w,h);c.translate(w*.5,h*.64);c.scale(h/175,h/175);c.rotate(-s.a);c.translate(-s.x,-s.z);
   for(const r of [...s.roads,s.link]){
    c.strokeStyle='#485262';c.lineWidth=r.width*2;c.beginPath();c.moveTo(r.a.x,r.a.z);c.lineTo(r.b.x,r.b.z);c.stroke();
    c.strokeStyle='#f9dc67';c.lineWidth=.21;c.stroke()
   }
   for(const d of s.stops){c.fillStyle=d===s.stops[s.goal]?'#ceff39':'#fabb43';c.fillRect(d.x-3,d.z-4,6,8)}
   for(const t of [...s.fleet,s]){
    c.save();c.translate(t.x,t.z);c.rotate(t===s?s.a:t.heading);c.fillStyle=t===s?'#fff':'#eca038';c.fillRect(-1.25,-2.55,2.5,5.1);c.fillStyle='#122233';c.fillRect(-1,-1,2,1);c.restore()
   }
   c.restore()
 }
 return {open,bind,passport,parking,roadType,transfer,cities:()=>places.map(p=>p.city),resumeCity,summary,projection,turn,arrows,action,local,paused,step,hud,leave,save,map,overhead,create,guide,advance,onRoad}
})();

;
/* district58.js */
'use strict';
// Draw the neighbourhood in the driver's local coordinate system. Road
// surfaces, crossing paint and kerbs are immutable after creation.
const district58=(()=>{
 const pi=Math.PI;
 // Pool the soft light discs and road reflections in two instanced draws.
 // The luminous faces share a texture and never create per-light shadows.
 function lightingRig(T,root,lamps,wet){
   const tile=makeTile(96,96,c=>{
    const radial=c.createRadialGradient(48,48,0,48,48,48);
    ['#fff','#ffffffe0','#ffffff52','#ffffff18','#ffffff00'].forEach((v,i)=>radial.addColorStop([0,.055,.22,.6,1][i],v));
    c.fillStyle=radial;c.fillRect(0,0,96,96)
   });
   const tex=new T.CanvasTexture(tile),mat=new T.Matrix4();
   for(const surface of [true,false]){
    const material=new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,
      opacity:surface?(wet?.51:.29):.82,depthWrite:false,toneMapped:false,side:T.DoubleSide});
    const planes=new T.InstancedMesh(new T.PlaneGeometry(),material,lamps.length);
    planes.name=surface?'Streetlight pools':'Lantern halos';
    lamps.forEach(([x,y,z,h,shade],i)=>{
     const stretch=wet?22:13;
     if(surface)mat.makeRotationX(-pi/2).scale(new T.Vector3(h?stretch:10,h?10:stretch,1));
     else mat.makeRotationY(h?pi/2:0).scale(new T.Vector3(3.5,3.5,1));
     mat.setPosition(x,surface?.046:y,z);planes.setMatrixAt(i,mat);planes.setColorAt(i,new T.Color(shade))
    });
    planes.computeBoundingSphere();root.add(planes)
   }
 }
 // Preserve room for landmarks off the carriageway. Reuse the same atlas,
 // architectural models and train as on the corresponding race corridors.
 function streets(s){
  const k=s.i,models=[],rail=-26;
  function add(kind,x,z,yaw=0,r=8){models.push({kind,x,z,yaw,r})}
  if(k>2){
    add('metro',0,rail,0,91);
    // Reserve room for a landmark visible from the first parking bay.
    add('landmark',26,28,0,15);
    return {models,rail}
  }
  add(['bungalow','heritage','arcade'][k],17,25,-1.24);
  add(['market','coffee','market'][k],13.8,s.zone&&k===0?35:43,-1.15,4.5);
  add(['office','clock','arcade'][k],-17,-13,1.06,7);
  add(['villa','block','office'][k],18,-12,-1.24,8);
  add('metro',0,rail,0,91);
  const west=s.p.x[1],east=s.p.x[3],north=s.p.z[0],south=s.p.z[4];
  add(['office','relief','arcade'][k],west+15,s.p.z[2]+34,-pi/2);
  add(['bungalow','stadium','office'][k],east+30,north+34,-1.39,20);
  add(['villa','heritage','arcade'][k],west+18,north+25,-1.3);
  add('market',east+13,s.p.z[3]+24,-pi/2,4);
  add('coffee',west+13,s.p.z[1]+25,-pi/2,4);
  add(['market','block','arcade'][k],east+16,south+25,-1.15);
  add(['bungalow','office','market'][k],s.p.x[4]+16,s.p.z[1]+28,-1.15);
  add(['market','heritage','arcade'][k],s.p.x[0]+15,22,-1.2);
  return {models,rail}
 }
 // The corner shops and the pavement reuse one atlas. Paint the city
 // lettering once, including the sign facing an approaching driver.
 function neighbourhood(T,id,night,s){
   const base=['#197570','#a53a26','#a9522e','#285e90','#5a487b','#985a1e','#91542d'][id],shop=['ಫಿಲ್ಟರ್ ಕಾಫಿ','চা ও রোল','पराठा घर','वडा पाव','ఇరానీ చాయ్','இட்லி தோசை','मिसळ पाव'][id];
   const area=s.localName,label=s.p.name.toUpperCase();
   const road=['#144f35','#175494','#18594b','#246193','#196753','#1a4d7b','#336738'][id],letters=' Kannada,"Noto Sans Bengali","Noto Sans Devanagari","Noto Sans Tamil","Noto Sans Telugu",sans-serif';
   const mat=cityScape.surface(T,'district61/'+id+'/'+s.zone+'/'+night,()=>{
    const sheet=makeTile(1024,512,c=>{
     const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
     const word=(title,x,y,size,max,font=letters,col='#fff4cd')=>{
       c.font='bold '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.fillText(title,x,y,max)
     };
     // Eight metres of sidewalk, including joints, a tactile strip and
     // the alternating painted edge visible obliquely through the windscreen.
     const joint=night?'#282b3a':'#76716b',edge=id===1?'#2f77bd':'#333a40';
     const blocks=night?['#49434b','#484450','#524e55']:['#beac94','#a99b8a','#c4b194'];
     r(0,16,512,210,joint);
     for(let i=0;i<16;i++)for(let j=0;j<7;j++)r(i*32,17+j*24,31,23,blocks[(i*5+j+i*j)%3]);
     r(0,130,512,11,night?'#816035':'#d4ac4b');
     for(let i=0;i<128;i++)r(i*4,131,1,9,night?'#ac7f46':'#ebc567');
     for(let i=0;i<4;i++){
       r(i*128,187,128,38,i%2?edge:night?'#bcbdd1':'#f9f2df');
       r(i*128,187,128,2,'#ffffff65');r(i*128,188,1,37,'#11172766')
     }
     // Ground-floor shutters, tea glasses, menu and a warm service hatch.
     r(0,234,512,278,'#4a3229');r(5,239,502,268,base);
     r(9,243,494,260,'#ffcb79');r(13,247,486,252,'#271c29');
     r(17,251,478,76,base);word(shop,256,308,53,440);
     r(25,334,462,140,'#fdba58');r(30,339,452,129,'#624130');
     for(let i=0;i<5;i++){
       r(34+i*90,342,82,121,i===4?'#143b37':i%2?'#ffc468':'#ffdf91');
       r(34+i*90,343,82,7,'#fff8c3');
       if(i<4){
        r(34+i*90,405,82,6,'#a2512e');
        for(let k=0;k<5;k++)r(40+i*90+k*15,386+k%2*4,11,19-k%2*4,k%2?'#c96228':'#5d4540')
       }else for(let k=0;k<7;k++)r(403,360+12*k,42+k%3*7,4,'#e4d6aa')
     }
     r(10,475,492,9,'#f6c37e');r(10,484,492,19,base);
     // Shaded verandas with striped blinds, arched windows and railings.
     const wall=night?'#805443':['#e9bf89','#dfa566','#cb7856','#f2ddc1','#efbf92','#f2c26f','#bd745a'][id];
     r(520,0,504,320,wall);
     for(let x=585;x<1010;x+=126){
       r(x-54,101,108,164,base);r(x-39,101,78,164,'#382d36');
       c.fillStyle='#382d36';c.beginPath();c.arc(x,102,39,Math.PI,2*Math.PI);c.fill();
       const amber=night?'#ffcb73':'#66949f';
       c.fillStyle=amber;c.beginPath();c.arc(x,101,33,Math.PI,2*Math.PI);c.fill();
       for(const side of [-1,1]){
        r(x+side*16-14,108,28,124,amber);
        for(let j=0;j<14;j++)r(x+side*46-6,105+j*11,12,3,'#11262f78')
       }
       r(x-56,257,112,9,'#edcb96');r(x-35,173,70,6,'#41313a')
     }
     r(520,191,504,8,'#142432');r(520,249,504,6,'#15202b');
     for(let j=0;j<42;j++)r(520+12*j,199,4,50,'#26323a');
     for(let j=0;j<16;j++)r(520+32*j,5,32,26,j%2?base:'#f4d497');
     r(520,327,504,185,road);r(525,332,494,175,'#eff2e5');r(530,337,484,165,road);
     word(area,772,412,65,450);word(label,772,479,54,432,'Cond,sans-serif','#fff')
    });
    return sheet.getContext('2d')
   },night);
   return cityScape.batch(T,mat)
 }
 function build(T,s,g){
   const {models,rail}=streets(s),lamps=[],lit=g.night||prefs.rain;
   const tint=[0xffc179,0x8edfff,0xffae68,0xadd8ef,0xffca89,0xffce74,0xf0aedb][s.i];
   const root=new T.Group(),paint=[],lines=[],asphalt=[],blocks=[],signs=[],random=generator(811+s.i+s.zone*77);
   const street=neighbourhood(T,s.i,!!g.night,s);
   const enamel=[0x166758,0x18599a,0x18594b,0x246193,0x196753,0x1a4d7b,0x336738][s.i];
   root.name='District streets';
   function box(x,y,z,w,h,d,color){paint.push({x,y,z,w,h,d,color})}
   box(0,-.33,0,1400,.45,1300,g.night?0x182229:0x777963);
   // Compact visual cues made from shared street geometry. Each stands
   // beside the road, clear of the parking apron and the moving train.
   if(s.i===3){
     // Twin cable fans above the neighbourhood viaduct.
     for(const x of [31,67]){
       for(const z of [rail-3,rail+3]){
         box(x,15,z,1.35,30,.96,0xf4eee0);
         for(const side of [-1,1])for(let n=1;n<=5;n++)
           street.pole([x,24+n,z],[x+side*n*3.5,7.74,z],.065,.065,0xece8d7,4,true)
       }
       box(x,26,rail,1.8,1.5,7,0xf4eee0)
     }
   }else if(s.i===4){
     // Arched ochre pavilion, minarets and contrasting stone bands.
     for(const x of [20,32])for(const z of [22,34]){
       box(x,7,z,3,14,3,0xe4b47d);
       for(const y of [6,10,14])box(x,y,z,3.8,.55,3.8,0xffe4b8);
       street.pole([x,14.2,z],[x,17,z],1.7,.15,0x508c87,10,true)
     }
     box(26,8,28,12,3,12,0xe4b47d);box(26,10,28,12,.57,12,0xffe4b8)
   }else if(s.i===5){
     // A striped tower inspired by the city's seafront lighthouse.
     for(let n=0;n<7;n++)box(26,2+n*4,28,6-n*.36,4,6-n*.36,n%2?0xfff6df:0xc53722);
     box(26,28,28,7,.6,7,0x484e59);box(26,29.6,28,4,2.6,4,0xffe498);box(26,31,28,5,.42,5,0x444b55)
   }else if(s.i===6){
     // A fortified gateway with drum towers and brick battlements.
     for(const x of [19,33]){
       street.pole([x,0,28],[x,11,28],4.2,3.6,0xa85d40,12,true);
       street.pole([x,10,28],[x,10.6,28],3.84,3.84,0xefc899,12,true)
     }
     box(26,8,28,13,5,5,0xad6248);
     for(let n=0;n<12;n++)box(15+n*2,11,28,1.25,1.5,3,0xc67a55)
   }
   // Carry the central viaduct on through the view beyond the cross streets.
   // Outer spans clear every approach to the ring road.
   for(const side of [-1,1]){
    box(side*236,7.195,rail,290,.81,4.67,g.night?0x626273:0xa4a5a2);
    box(side*236,7.65,rail,290,.31,4.83,g.night?0x9c978d:0xf0ead3);
    for(let j=102;j<379;j+=25){
     const x=side*j;
     if(s.p.x.some(v=>Math.abs(v-x)<11))continue;
     box(x,3.26,rail,1.4,7.14,2.02,0x92928e);box(x,6.53,rail,3.28,.54,4.15,0xbab9a7)
    }
   }
   // The same portal appears on both sides of the district boundary.
   const gate=s.exit;
   for(const side of [-1,1]){
    box(side*10.5,5,gate.z,.8,10,30,enamel);
    for(let n=-12;n<=12;n+=6)box(side*10.04,2,gate.z+n,.08,.24,4,0xffc248)
   }
   box(0,10.1,gate.z,22,1,30,0x354148);
   for(let n=-12;n<=12;n+=6)box(0,9.52,gate.z+n,8,.1,.25,0xd6faf9);
   const direction=makeTile(512,128,c=>{
    c.fillStyle='#155753';c.fillRect(0,0,512,128);c.textAlign='center';c.fillStyle='#fff';
    c.font='bold 48px sans-serif';c.fillText('↑  '+gate.name,256,80,480)
   });
   signs.push({tile:direction,x:0,y:7.9,z:gate.z-gate.sign*15.1,a:s.zone?pi:0});
   // An east-west flyover carries traffic on a separate level. The
   // north-south streets beneath it remain fully drivable at ground level.
   const fly=s.fly;
   box(0,8.3,fly,800,.9,16,0x666b75);
   for(const sign of [-1,1]){
    box(0,9.1,fly+sign*7.9,800,.83,.35,0xc1b8a1);
    box(0,8.3,fly+sign*8.01,800,.35,.08,enamel)
   }
   box(0,8.79,fly,800,.13,.45,0xffbf42);
   for(let n=-360;n<=360;n+=42){
    if(s.p.x.some(x=>Math.abs(x-n)<25))continue;
    box(n,3.91,fly,2.65,7.91,5,0x83827c);
    box(n,7.5,fly,3.78,.74,14,0xaca48d)
   }
   for(const x of s.p.x){
    box(x,.015,fly,x===0?20:16,.006,16,0x343b45);
    for(const k of [-5,5])box(x,7.8,fly+k,11,.1,.25,0xffe0ac)
   }
   const network=[...s.roads,s.link];
   for(const r of network){
     const {a,b,h,length,width}=r,margin=width-.2;
     function ground(u,cross,y,w,d,H,color,batch=H<.03?lines:paint){
       batch.push({x:a.x+(h?u:cross),y,z:a.z+(h?cross:u),w:h?d:w,h:H,d:h?w:d,color})
     }
     ground(length/2,0,-.06+(h?.001:0),width*2,length+width*2,.12,0xffffff,asphalt);
     // Break both kerbs at intersections and leave the service apron open.
     for(const side of [-1,1]){
       // Two visible quads per run of kerb and paving. A trimmed UV span
       // avoids stretching the bricks next to a junction or parking bay.
       const entrances=side<0&&!h?s.stops.filter(p=>Math.abs(p.x+9-a.x)<1).map(p=>p.z-a.z):[];
       const point=(u,v,y)=>[a.x+(h?u:side*v),y,a.z+(h?side*v:u)];
       const forward=h?side===-1:side===1;
       for(let start=10.1;start<length-10.1;){
        const end=Math.min(start+8,length-10.1,...entrances.map(u=>u-12.2).filter(u=>u>start));
        const gap=entrances.find(u=>start>=u-12.2&&start<u+12.2);
        if(gap!==undefined){start=gap+12.2;continue}
        const u=forward?start:end,v=forward?end:start,dx=(end-start)*63.98;
        const rim=width+.02,out=width+2.88;
        street.quad(point(u,rim,.16),point(v,rim,.16),point(v,out,.16),point(u,out,.16),0xffffff,[0,17,dx,186]);
        street.quad(point(u,rim,-.1),point(v,rim,-.1),point(v,rim,.16),point(u,rim,.16),0xffffff,[0,205,dx,19]);
        start=end
       }
       if(width>=6){
         ground(length*.5,side*margin,.009,.105,length-21,.012,0xc8c8bf);
         for(let j=16;j<length-13;j+=7)ground(j,side*width*.49,.01,.105,3.1,.014,0xebebdf)
       }
     }
     ground(length/2,0,.008,.135,length-21,.012,0xe9bb44);
     if(width>6)for(const u of [12,length-12]){
       for(let v=-width+1;v<width-.5;v+=1.25)ground(u,v,.012,.62,2.5,.008,0xd3d5c7);
       ground(u===12?14.2:u-2.2,u===12?width/2:-width/2,.008,width-.8,.32,.011,0xe1e2d6)
     }
     if(width<6)continue;
     // Lamps alternate sides along each street. The warm and cool pools
     // trace the carriageway without competing with the green destination.
     for(let j=18,n=0;j<length-12;j+=31,n++){
       const side=n%2?-1:1,edge=side*(width+1.05);
       if(!h&&(Math.abs(a.z+j-rail)<4||Math.abs(a.z+j-fly)<10))continue;
       if(!h&&side<0&&s.stops.some(p=>Math.abs(p.x+9-a.x)<1&&Math.abs(p.z-a.z-j)<13))continue;
       ground(j,edge,3.67,.14,.14,7.49,0x39444d);
       ground(j,edge,.47,.35,.35,1.12,0x222b32);
       ground(j,edge-side*1.64,7.34,3.4,.16,.135,0x606567);
       ground(j,edge-side*3.16,7.25,1.23,.49,.21,0x364352);
       ground(j,edge-side*3.16,7.13,1.14,.42,.08,0xffebc7);
       if(!h&&a.x===0&&n===1){
         const x=a.x+edge,z=a.z+j;
         street.box(x,4.55,z,3.96,1.48,.17,0xffffff,[525,332,494,175]);
         street.box(x,.2,z,.24,1.1,.24,enamel)
       }
       if(lit)lamps.push([a.x+(h?j:edge-side*3.16),7.06,a.z+(h?edge-side*3.16:j),h,n%2?0xffe6bc:tint])
     }
     for(let j=16;j<length-12;j+=17)for(const sign of [-1,1]){
       const tree=random()<.4,extent=tree?width+2.8:width+13;
       const x=a.x+(h?j:sign*extent),z=a.z+(h?sign*extent:j);
       if(s.stops.some(d=>Math.abs(d.x-x)<20&&Math.abs(d.z-z)<18))continue;
       // Keep alleys, four-way junctions and entrances completely clear.
       if(network.some(l=>l.h!==h&&x>l.a.x-l.width-8&&x<l.b.x+l.width+8&&z>l.a.z-l.width-8&&z<l.b.z+l.width+8))continue;
       if(Math.abs(z-rail)<(tree?6:12)||Math.abs(z-fly)<(tree?12:20))continue;
       if(models.some(b=>b.kind!=='metro'&&Math.hypot(b.x-x,b.z-z)<b.r+(tree?3.5:10)))continue;
       if(blocks.some(b=>Math.hypot(b.x-x,b.z-z)<(tree||b.tree?6:16)))continue;
       const kind=tree?'trees':j<28?'shops':random()<.47?'housing':'tech',list=scenery[kind];
       const art=list[Math.floor(random()*list.length)],o={art,w:tree?10:18,x,z};
       const id=cityScape.key(o,g);if(id)blocks.push({o,id,tree,x,z,yaw:h?(sign===1?pi:0):-sign*pi/2})
     }
   }
   for(let j=0;j<s.stops.length;j++){
     const d=s.stops[j],pump=d.type==='pump',x=d.x,z=d.z;
     box(x-1,-.015,z,9.9,.068,23,0x666a65);
     box(x-1,.038,z-8,9.9,.065,.19,0xf0de77);
     box(x-1,.038,z+8,9.9,.065,.19,0xf0de77);
     box(x-11,2.95,z,10,6,18,pump?0xd9e0df:0xb68e6e);
     for(let k=-1;k<=1;k++){
       box(x-5.92,1.75,z+k*5.05,.18,3.5,4.7,g.night?0xe6b865:0x304a54);
       box(x-5.63,3.5,z+k*5.05,1.1,.22,5.08,pump?0x197eb4:0x295a57)
     }
     // Give the previously blank end walls an illuminated corner shop.
     // Keep signs, counters and verandas beyond the parking apron.
     const cafe=d.type==='cafe',face=0xffffff;
     if(!pump&&d.type!=='work'){
       const front=[524,3,495,296],upper=g.night?0x875d44:0xe5bb88;
       street.box(x-11,3.95,z,10.08,4.85,18.12,upper);
       street.box(x-11,8.8,z,10.48,.29,18.6,0xe6cfaa);
       street.box(x-11,4.15,z,10.33,.24,18.45,enamel);
       street.box(x-11,4.44,z,9.86,4.26,18.24,face,front);
       for(const sign of [-1,1])street.box(x-5.91,4.49,z+sign*4.5,.16,4.18,8.96,face,undefined,front);
       if(cafe){
        street.box(x-11,.13,z,9.88,3.94,18.22,face,[5,239,502,266]);
        street.box(x-11,3.92,z,10.29,.18,19.52,0xffb642);
        for(const sign of [-1,1]){
         for(let k=-4;k<=4;k++){
          street.box(x-11+k*.97,3.63,z+sign*9.47,.036,.27,.036,0x382925);
          street.box(x-11+k*.97,3.44,z+sign*9.47,.16,.2,.16,k%2?0xffcb5c:0xfff8cb)
         }
         if(lit)lamps.push([x-7.12,3.5,z+9.59*sign,true,0xffad40])
        }
        street.box(x-11,9.08,z,8.16,.42,1.24,enamel);
        street.box(x-11,9.49,z,7.8,2.74,.32,face,[525,332,494,175]);
       }else street.box(x-11,.06,z,9.92,3.85,18.21,face,front)
     }
     if(cafe){
       const colors=[0x198176,0xc53629,0xd97919,0x185697,0x56477a,0xb46312,0x993f29];
       for(let i=-8;i<=8;i++){
        box(x-5.03,3.42,z+i,2.04,.21,1,i%2?colors[s.i]:0xf7d397);
        box(x-4.12,3.21,z+i,.17,.27,1,i%2?colors[s.i]:0xf7d397)
       }
       for(const k of [-1,1]){
        box(x-5.16,1.15,z+5*k,1.56,.16,4.41,0xac7744);
        box(x-4.99,1.96,z+5*k,.12,1.39,.11,0x324352);
        box(x-5.32,5.94,z+5*k,1.44,.19,7.56,colors[s.i]);
        if(lit)lamps.push([x-4,2.9,z+5*k,false,0xffa34b])
       }
     }
     if(pump){
      box(x-1,5.35,z,10.6,.39,18,0xebc337);
      box(x-1,5.04,z,10.6,.23,18,0x2673a4);
      for(const k of [-6,6]){box(x-4,2.55,z+k,.38,5.1,.38,0xe3e3ee);box(x-4,.83,z+k,1.25,1.6,1.28,0x247995)}
     }
     const tile=makeTile(512,128,c=>{
       c.fillStyle=pump?'#15417c':'#123d3e';c.fillRect(0,0,512,128);
       c.fillStyle='#cefc45';c.fillRect(0,0,92,128);c.fillStyle='#102134';c.font='bold 61px sans-serif';c.textAlign='center';c.fillText(j+1,46,83);
       c.fillStyle='#fffcf1';c.font='bold 42px sans-serif';c.fillText(d.name,303,62,384);
       c.fillStyle='#b4d5d2';c.font='bold 23px sans-serif';c.fillText(pump||d.type==='work'?'SERVICE  /  REPAIR':'PARK TO CHECK IN',303,101,380)
     });
     signs.push({tile,x:x-5.75,z,y:3.68,a:pi/2});
     for(const k of [-1,1]){
       box(x-3.3,1.7,z+k*9,.13,3.4,.13,0x4d5354);
       signs.push({tile,x:x-3.3,z:z+k*9,y:2.7,a:k>0?0:pi})
     }
   }
   function batch(items,material){
     const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length),mat=new T.Matrix4();
     for(const [i,b] of items.entries()){
      mat.makeScale(b.w,b.h,b.d);mat.setPosition(b.x,b.y,b.z);mesh.setMatrixAt(i,mat);mesh.setColorAt(i,new T.Color(b.color))
     }
     mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh)
   }
   const tile=makeTile(256,256,c=>{
    c.fillStyle=g.night?'#555b67':'#717372';c.fillRect(0,0,256,256);
    const img=c.getImageData(0,0,256,256);
    for(let i=0;i<img.data.length;i+=4){const v=(random()-.5)*31;for(let j=0;j<3;j++)img.data[i+j]+=v}
    c.putImageData(img,0,0)
    // Worn tyre bands, patch repairs and tar cracks. Bake these once,
    // with the same grain carried through the translucent repairs.
    for(let x=0;x<256;x+=64){
      for(const offset of [13,47]){
       const stripe=c.createLinearGradient(x+offset-10,0,x+offset+10,0);
       stripe.addColorStop(0,'#14243100');stripe.addColorStop(.5,'#1424313c');stripe.addColorStop(1,'#14243100');
       c.fillStyle=stripe;c.fillRect(x+offset-10,0,20,256)
      }
    }
    for(let j=0;j<8;j++){
      const x=random()*200,y=random()*211;
      c.fillStyle=j%2?'#10172222':'#e8e2ca0d';c.fillRect(x,y,8+random()*47,12+random()*28);
      c.lineWidth=.7;c.strokeStyle='#14202c70';c.beginPath();c.moveTo(x,y);
      for(let k=0;k<8;k++)c.lineTo(x+4*k+random()*5,y+3*k+random()*5);
      c.stroke()
    }
   });
   const texture=new T.CanvasTexture(tile);texture.colorSpace=T.SRGBColorSpace;
   texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(3,4);texture.anisotropy=2;
   batch(asphalt,new T.MeshStandardMaterial({map:texture,roughness:prefs.rain?.37:.88,metalness:prefs.rain?.24:.025}));
   batch(paint,new T.MeshLambertMaterial());
   const markings=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-pi/2),new T.MeshLambertMaterial(),lines.length);
   const transform=new T.Matrix4();
   for(const [i,b] of lines.entries()){
    transform.makeScale(b.w,1,b.d);transform.setPosition(b.x,b.y+b.h*.5,b.z);
    markings.setMatrixAt(i,transform);markings.setColorAt(i,new T.Color(b.color))
   }
   markings.name='Painted road stripes';markings.receiveShadow=true;markings.computeBoundingSphere();root.add(markings);
   const front=street.build();front.name='District shops and paving';front.castShadow=false;root.add(front);
   if(lamps.length)lightingRig(T,root,lamps,prefs.rain);
   return {root,blocks,signs,models,rail}
 }
 function draw(T,g,get,board,shadowAt,far,dt){
   const s=g.roam,scene=get('freeDistrict/'+s.zone,()=>build(T,s,g));
   const c=Math.cos(s.a),v=Math.sin(s.a);
   function relative(p){const x=p.x-s.x,z=p.z-s.z;return {x:c*x+v*z,y:0,z:-v*x+c*z,yaw:s.a,slope:0}}
   function seen(p,w=14){return p.z<w&&p.z>-far-w&&Math.abs(p.x)<w+Math.max(0,10-p.z)*1.12}
   scene.root.rotation.y=s.a;scene.root.position.set(-c*s.x-v*s.z,0,v*s.x-c*s.z);
   if(typeof local54!=='undefined'&&local54.build){
     const place=(kind,p,y,yaw)=>{
       const m=get('borough/'+kind,()=>local54.build(T,['Bengaluru','Kolkata','Delhi','Kolkata','Delhi','Bengaluru','Bengaluru'][s.i],!!g.night,kind,10)).root;
       m.position.set(p.x,y,p.z);m.rotation.y=yaw+s.a
     };
     for(const b of scene.models){
       if(b.kind==='landmark')continue;
       const p=relative(b);
       if(seen(p,b.r+9))place(b.kind,p,0,b.yaw)
     }
     // Opposite-direction trains alternate. The wrap is outside the map.
     const phase=(g.time*13.7+360)%1440;
     const train=relative({x:360-Math.abs(phase-720),z:scene.rail});
     if(seen(train,23))place('train',train,7.99,0)
   }
   for(const b of scene.blocks){
    const p=relative(b);
    if(!seen(p,22))continue;
    const m=get('district/'+b.id,()=>({root:cityScape.make(T,b.o,g)})).root;
    m.position.set(p.x,0,p.z);m.rotation.y=b.yaw+s.a
   }
   for(const t of scene.signs){
    const p=relative(t);if(!seen(p)||p.z<-107)continue;
    p.y=t.y;const w=t.a===pi/2?8.3:4.9;
    board(t.tile,p,w,w/4,t.a)
   }
   const d=s.stops[s.goal],p=relative(d);
   if(seen(p)&&!s.travelling&&s.precision){
    const h=get('precision79',()=>{
      const root=new T.Group(),mat=new T.MeshBasicMaterial({color:0xc8ff37,toneMapped:false});
      const line=new T.BoxGeometry(1,.028,1);
      for(const side of [-1,1]){
       const a=new T.Mesh(line,mat),b=new T.Mesh(line,mat);
       a.position.set(side*2.1,.12,0);a.scale.set(.18,1,8.4);
       b.position.set(0,.12,side*4.2);b.scale.set(4.38,1,.18);root.add(a,b)
      }
      const center=new T.Mesh(line,mat);center.position.y=.12;center.scale.set(2,1,.12);root.add(center);
      return {root,mat}
    });
    h.root.position.set(p.x,0,p.z);h.root.rotation.y=s.a;
    h.mat.color.setHex(s.hold>0?0x43ffd1:0xc8ff37)
   }else if(seen(p)&&!s.travelling){
    const h=get('bay',()=>{
     const root=new T.Group(),mat=new T.MeshBasicMaterial({color:0xbdff32,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide});
     const ring=new T.Mesh(new T.RingGeometry(2.95,3.35,48),mat);ring.rotation.x=-pi/2;ring.position.y=.12;
     const pin=new T.Mesh(new T.ConeGeometry(.82,1.35,6),mat);pin.rotation.z=pi;
     root.add(ring,pin);return {root,pin}
    });h.root.position.set(p.x,0,p.z);h.pin.position.y=3.5+.23*Math.sin(g.time*2.6)
   }
   // Flyover vehicles deliberately stay out of the ground collision model.
   for(let j=0;j<8;j++){
    const dir=j%2?1:-1,speed=14+(j%3)*3;
    const p=relative({x:dir*((j*103+g.time*speed)%800-400),z:s.fly-dir*3.6});
    if(!seen(p)||p.z<-135)continue;
    const t={type:['cab','bus','creta','van'][j%4],v:speed,speed};
    const m=get('fly78/'+t.type,()=>roadCars3D.create(T,t,g,true));
    m.root.position.set(p.x,8.77,p.z);m.root.rotation.y=s.a-dir*pi/2;m.update(t,g,dt)
   }
   for(const t of s.fleet){
    const p=relative(t);if(!seen(p))continue;
    const distant=p.z<-64;
    const m=get('cross/'+t.type+'/'+distant,()=>roadCars3D.create(T,t,g,distant));
    p.yaw=s.a-t.heading;m.root.position.set(p.x,.013,p.z);m.root.rotation.y=p.yaw;m.update(t,g,dt);
    shadowAt(p,t.type==='bus'?2.6:t.type==='bike'||t.type==='swiggy'?.84:1.86,roadCars3D.length(t))
   }
 }
 return {draw,build}
})();

;
/* crew59.js */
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

;
/* events60.js */
'use strict';
// Weekly runs use event loaners. No shared ghosts, currency or changes to
// daily times. A local date is chosen at launch and stays fixed until finish.
const events60=(()=>{
 const day=86400000,base=Date.UTC(2026,11,14),key='rush-weekly-v60';
 const weekAt=(ms=Date.now())=>Math.floor((ms+19800000-base)/(7*day));
 const stamp=(week,i)=>new Date(base+(7*week+i)*day).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const cities=['Bengaluru','Kolkata','Delhi'];
 const order=(id,name,city,road,from,to,model,hour,target,festive,art,story,extra)=>({
   id,name,city,road,from,to,model,hour,target,festive,art,story,gates:[],...extra});
 // Gate positions are relative to the custom section, including the first
 // route point. Each handoff gets a 40 m window before its marker.
 const gate=(i,label,limit,side=0)=>({i,label,limit,side});
 const runs=[
   order('standup','9:59 AM Standup',0,'east',1,7,'octavia',9,132,'office','spot',
    'The team is waiting in Bellandur. Grab a visitor pass at Ecospace, then roll through the office gate before the call starts.',
    {gates:[gate(5,'Visitor pass',32)],arrival:28,clear:true}),
   order('pickup','Mira’s Airport Pickup',0,'airport',7,14,'compass',6,171,'terminal','arrivals',
    'Mira lands at Terminal 2. Collect the pickup slip before the toll, then reach arrivals at walking pace.',
    {gates:[gate(4,'Pickup slip',32)],arrival:15,density:'light'}),
   order('silk','Silk Board Survivor',0,'double',0,3,'a4',18,152,'office','monsoon',
    'The rain starts at Jayadeva. Get through the double decker without touching traffic or the barriers.',
    {rain:1,clean:true}),
   order('escape','Friday Office Escape',0,'east',0,11,'a4',17,221,'office','blr',
    'Beat three colleagues to Silk Board in a four-car sprint. Take the wheel yourself or set up a private race with friends.',
    {field:3,density:'light'}),
   order('sapa','Sunday SAPA Run',0,'sapa',0,13,'macan',6,460,'coffee','mysuru',
    'Coffee in Bidadi, a breakfast parcel in Maddur and a slow finish outside SAPA in Mysuru. This is the full sprint route.',
    {gates:[gate(4,'Filter coffee',40),gate(7,'Maddur vada',40)],arrival:34,density:'light',weekday:6}),
   order('pujo','Pujo Night Out',1,'kol-north',0,6,'octavia',20,246,'pujo','night',
    'Follow the illuminated diversions. Keep left at Shobhabazar and right at Bowbazar to visit both pandals.',
    {gates:[gate(1,'First pandal',36,-1),gate(4,'Second pandal',36,1)]}),
   order('biryani','The Last Biryani',1,'kol-south',1,6,'city',22,247,'market','kolkata-city',
    'Pick up the last takeaway at Gariahat. Keep the parcel intact on the way to Deshapriya Park.',
    {gates:[gate(3,'Biryani pickup',22)],clean:true,arrival:32,density:'light'}),
   order('stadium','After the Final Whistle',1,'kol-saltlake',0,5,'rapid',21,220,'lights','nightsky',
    'The stadium empties into Salt Lake. Meet the supporters at City Centre, then drop off the scarves at Sector V.',
    {gates:[gate(2,'Pick up scarves',25)],arrival:25,rain:1}),
   order('baraat','Baraat on Ring Road',2,'ring-del',1,8,'merc',19,230,'baraat','del',
    'The wedding party needs the garlands. Collect them at South Extension, then join the procession near Ashram.',
    {gates:[gate(2,'Garlands',28),gate(5,'Join the baraat',24)],arrival:25}),
   order('q7','The ₹15 Lakh Q7',2,'outer-del',0,6,'q7old',14,240,'market','delsky',
    'Take a used Q7 on a test drive. Stop for an inspection at Panchsheel Park and return it without a scratch to unlock a private negotiation.',
    {gates:[gate(3,'Inspection',12)],clean:true,density:'light',arrival:24}),
   order('diya','Diyas after Dark',2,'outer-del',2,8,'a6',20,236,'lights','night',
    'Deliver lamps along the Outer Ring Road. Cross both lit checkpoints with the lamps intact and wait at every red light.',
    {gates:[gate(2,'Diya drop',34),gate(4,'Lantern drop',34)],clear:true})
,
   order('bluehour','Last bus to Silk Board',0,'east',0,11,'bmw',23,214,'lights','blr',
    'The last bus has just crossed the flyover. Beat three club drivers to Silk Board before the depot shuts.',
    {night98:true,field:3,density:'light'}),
   order('trambell','Salt Lake rain line',1,'kol-saltlake',0,5,'a4',22,234,'lights','kolkata-city',
    'Wet paint and standing water. Pass the marshal on the left, then bring the car home without contact.',
    {night98:true,clean:true,rain:1,gates:[gate(2,'Marshal',46,-1)]}),
   order('yamuna','South Delhi blackout',2,'outer-del',2,8,'cayenne',23,252,'lights','delsky',
    'Watch the signals along the ring road. Cross the timing strip slowly, with no red lights on your record.',
    {night98:true,clear:true,arrival:40})
 ];
 // Short passenger and dispatcher lines appear on the briefing only.
 // Keep directions readable without expecting the driver to read at speed.
 const voices={
   bluehour:['ಬೇಗ ಬಾ!','Hurry up!'],
   trambell:['আস্তে, রাস্তা ভিজে!','Easy, the road is wet!'],
   yamuna:['लाल बत्ती पर रुकना।','Stop at the red light.'],
   standup:['ಬೇಗ ಬನ್ನಿ!','Hurry, the team is waiting!'],
   pickup:['ನಾನು ಹೊರಗೆ ಕಾಯುತ್ತಿದ್ದೇನೆ.','I’m waiting outside.'],
   silk:['ಮಳೆ ಜೋರು, ಹುಷಾರು!','Heavy rain, take care!'],
   escape:['ಇವತ್ತು ಬೇಗ ಹೋಗೋಣ!','Let’s leave early today!'],
   sapa:['ಒಂದು ಕಾಫಿ ಬೇಕು.','One coffee, please.'],
   pujo:['চলো, ঠাকুর দেখতে যাই!','Let’s go pandal hopping!'],
   biryani:['শেষ প্যাকেটটা তোমার!','The last parcel is yours!'],
   stadium:['ম্যাচ শেষ, কোথায় তুমি?','The match is over. Where are you?'],
   baraat:['बारात आ गई!','The wedding party is here!'],
   q7:['गाड़ी ध्यान से देख लेना।','Give the car a proper look.'],
   diya:['दीये संभालकर रखना।','Take care of the lamps.']
 };
 const find=id=>runs.find(e=>e.id===id);
 function weekly(w){
   return cities.map((_,i)=>{
     const pool=runs.filter(e=>!e.night98&&e.city===i);
     return pool[((w%pool.length)+pool.length)%pool.length]
   })
 }
 function build(e,w){
   const i=routes.findIndex(r=>r.id===e.road),car=cars.findIndex(c=>c.id===e.model);
   if(i<0||car<0)return null;
   const section={route:i,from:e.from,to:e.to},route=runRoute(i,false,section);
   const date=new Date(base+(7*w+(e.weekday??(e.id==='escape'?4:2)))*day).toISOString().slice(0,10);
   return {week:w,key:date,event:true,weekly60:true,eventId:e.id,label:e.name,hour:e.hour,target:e.target,
    rain:e.rain||0,density:e.density||'normal',festive:e.festive,field:e.field||0,car,map:0,i,section,route,tape:null}
 }
 function read(){
   const raw=storage.get(key,{}),s={times:{},wins:{},stamps:{}};
   for(const e of runs){
    const v=raw?.times?.[e.id];
    if(Number.isSafeInteger(v)&&v>0&&v<=100*e.target)s.times[e.id]=v
   }
   for(const n of ['wins','stamps']){
    for(const w of Object.keys(raw?.[n]||{}).filter(v=>/^-?\d{1,6}$/.test(v)).sort((a,b)=>+a-+b).slice(-52)){
     const v=raw[n][w];if(Number.isInteger(v)&&v>0&&v<=7)s[n][w]=v
    }
   }
   return s
 }
 function save(s){
   for(const field of ['wins','stamps']){
    const keys=Object.keys(s[field]).sort((a,b)=>+a-+b);
    for(const w of keys.slice(0,-52))delete s[field][w]
   }
   storage.set(key,s);
   return JSON.stringify(storage.get(key,null))===JSON.stringify(s)
 }
 const count=bits=>Number(!!(bits&1))+Number(!!(bits&2))+Number(!!(bits&4));
 const time=cs=>raceTime(cs/100+.00001);
 const lane=q=>q.side<0?'Left · ':q.side>0?'Right · ':'';
 const direction=q=>lane(q)+'≤ '+q.limit+' km/h';
 const inLane=(run,q)=>!q.side||run.x*q.side>.35;
 let selected=null;
 const leave=()=>{selected=null};
 // Original skyline illustrations. Shared static paths stay out of the
 // simulation, and all three tabs render without loading another image.
 const homeNames=['ಬೆಂಗಳೂರು','কলকাতা','दिल्ली'],locales=['kn','bn','hi'];
 const citiesArt=[
   // Vidhana Soudha domes and purple metro coaches above the trees.
   `<circle cx="48" cy="34" r="20" fill="#fff3b8"/>
   <path fill="#397482" d="M0 39h23v15h6V27h12v16h8v15h71V35h13v7h6V27h24v26h6V39h17V24h8V17h3v7h3v55H0z"/>
   <path fill="#133c53" d="M26 75V42h42V31h8c1-10 6-13 12-16V8h4v7c7 3 11 7 12 16h8v11h42v33z"/>
   <path fill="#ffdc91" d="M26 69V45h42V34h44v11h42v24zM74 31q2-11 16-15 14 4 16 15zM32 43q1-7 8-10 7 3 8 10zm101 0q1-7 8-10 7 3 8 10z"/>
   <path fill="#395567" d="M29 53h36v12H29zm86 0h36v12h-36zM71 45h38v21H71z"/>
   <path stroke="#fff0ba" stroke-width="4" stroke-dasharray="3 5" d="M31 59h35m51 0h35"/>
   <path stroke="#ffe5a1" stroke-width="19" stroke-dasharray="3 5" d="M73 55h36"/>
   <path fill="#0a494c" d="M0 59Q8 46 20 61q10-9 24 5h86q7-9 21-4 0-16 16-7 5-21 19-12 10-9 14 1v50H0z"/>
   <g transform="rotate(-5 100 80)">
    <path fill="#0a1f38" d="M-4 78h208v7H-4zM25 83h11v17H25zm126 0h11v17h-11z"/>
    <path fill="#dce8fa" d="M-5 64h96q11 0 15 13H-5z"/>
    <path fill="#a053dc" d="M-5 73h108l3 5H-5z"/>
    <path stroke="#253459" stroke-width="6" stroke-dasharray="9 3" stroke-linecap="butt" d="M-3 69h95"/>
    <path stroke="#344160" stroke-width="2" d="M43 64v12"/>
   </g>`,
   // Howrah Bridge above the Hooghly and a yellow taxi.
   `<circle cx="126" cy="33" r="22" fill="#fff1ac"/>
   <path fill="#854763" d="M0 56h17V40h9v18h45v-7h9V36h8v13h13v-6h7v10h44v-8h20V29h13v19h15v21H0z"/>
   <path fill="#394364" d="M0 63h200v31H0z"/>
   <path stroke="#ffa174" stroke-width="2" d="M78 67h38m10 2h31m-44 3h34m-57 4h41m11-2h18"/>
   <g stroke="#332845" stroke-width="3" stroke-linejoin="miter">
    <path d="M-1 40 40 13 76 29h48l36-16 41 27M0 45h200M0 50h200M40 13v51m120-51v51"/>
    <path stroke-width="2" d="m1 45 14-14 9 14 16-32 13 32 13-20 14 20 12-16 10 16 11-16 10 16 12-21 12 21 13-32 15 32 8-16 15 16M41 13l32 32h55l32-32"/>
   </g>
   <path fill="#171c34" d="M0 82h200v12H0zM33 63h14v6H33zm120 0h14v6h-14z"/>
   <g transform="translate(13 54)">
    <path fill="#ffbf12" d="m1 27 3-9 13-3 8-11 24-1q5 0 14 13l12 3 3 11H0z"/>
    <path fill="#162d49" d="M20 16 28 6h9v10zm20 0V6h9q4 1 10 10z"/>
    <path stroke="#235e83" stroke-width="3" d="M4 22h71"/>
    <path fill="#ffffca" d="M71 19h5v5h-5zM35 0h9v3h-9z"/>
    <g fill="#121c31" stroke="#d5d7da" stroke-width="2"><circle cx="16" cy="29" r="5"/><circle cx="63" cy="29" r="5"/></g>
   </g>`,
   // India Gate in warm sandstone, a filigree of trees and a green auto.
   `<circle cx="53" cy="37" r="22" fill="#fff4c4"/>
   <path fill="#905477" d="M0 51h31V36l4-20 4 20v21h83V46h19v8h13V34h20v9h26v46H0z"/>
   <path fill="#632e4b" d="M61 80V67h4V35h-5v-6h8V19h16v-6h7V9h18v4h7v6h16v10h8v6h-5v32h4v13h-23V56a16 16 0 0 0-32 0v24z"/>
   <path fill="#ffc27e" d="M65 78V67h4V33h61v34h5v11h-16V55a19 19 0 0 0-38 0v23zm0-47v-3h6v-7h58v7h6v3zm21-12v-4h28v4z"/>
   <path stroke="#aa5547" stroke-width="2" d="M77 26h46M68 63h13m38 0h13"/>
   <path fill="#2a2a4f" d="M0 58q12-17 26-1 15-9 23 6 9-4 23 8h67q6-12 20-6-1-11 10-12 11-18 31-3v44H0z"/>
   <path fill="#151b39" d="M0 81h200v13H0z"/>
   <g transform="translate(117 47)">
    <path fill="#ffc431" d="M4 19 6 9q1-6 9-6h22q7 0 11 7l6 11z"/>
    <path fill="#15c983" d="M4 18h49l5 11h-6l-2-3H37v10H4z"/>
    <path fill="#102439" d="M12 9h14v14H12zm18 0h10l6 10-9 2v6h-7z"/>
    <path stroke="#ffd05b" stroke-width="3" d="M42 8 54 30"/>
    <g fill="#161631" stroke="#bfd4c7" stroke-width="2"><circle cx="14" cy="35" r="6"/><circle cx="54" cy="35" r="6"/></g>
   </g>`
 ];
 function entry(e,s,w){
   const winner=s.wins[w]&(1<<e.city),feature=weekly(w).includes(e);
   const plate=feature?'<svg class="plate60" viewBox="0 0 200 94" stroke="none" aria-hidden="true" focusable="false">'+citiesArt[e.city]+'</svg>':'';
   return '<button type="button" data-city="'+e.city+'" data-cmd="ev60-'+e.id+'" aria-pressed="'+(selected===e)+'">'+plate+
    '<span>'+((feature?winner:s.times[e.id])?'✓ ':'')+cities[e.city]+'</span><b>'+e.name+'</b></button>'
 }
 function open(id){
   if(mode!=='home')return;
   const w=weekAt(),s=read(),list=weekly(w);
   const e=find(id)||list.find(c=>!(s.wins[w]&(1<<c.city)))||list[0],d=build(e,w);
   if(!d)return;
   selected=e;panel='festival';
   const r=d.route,best=s.times[e.id],active=list.includes(e);
   const goals=e.gates.map(q=>'<li><b>'+r.stops[q.i]+'</b> · '+q.label+' · '+direction(q)+'</li>');
   if(e.field)goals.push('<li>Finish first against three AI drivers</li>');
   if(e.clean)goals.push('<li>No collisions</li>');
   if(e.clear)goals.push('<li>No red lights</li>');
   if(e.arrival)goals.push('<li>Finish at '+e.arrival+' km/h or less</li>');
   const tag=e.night98?'Midnight Motor Club':active?(s.wins[w]&(1<<e.city)?'★ Won this week':'★ Weekly race'):'City run';
   sheet('This week',
    '<section class="runs60" data-city="'+e.city+'"><div class="wk60"><b>'+stamp(w,0)+' – '+stamp(w,6)+'</b><span>'+count(s.wins[w])+'/3 weekly wins</span></div>'+
    '<div class="picks60" role="group" aria-label="Weekly city races">'+list.map(c=>entry(c,s,w)).join('')+'</div>'+
    '<div class="brief60">'+
    '<div class="hero60" style="background-image:linear-gradient(90deg,#050c17ee,#050c1750),linear-gradient(0deg,#070f1a,transparent 80%),url(art/'+e.art+'.webp)">'+
    '<div class="tag60"><span>'+tag+'</span><span lang="'+locales[e.city]+'">'+homeNames[e.city]+'</span></div>'+
    '<div class="garage60"><div><strong>'+e.name+'</strong><small>'+cars[d.car].name+'</small></div>'+
    '<img alt="" decoding="async" src="art/'+(cars[d.car].sprite||cars[d.car].id)+'.webp"></div>'+
    '<div class="spec60"><span>'+fmt(e.hour)+':00'+(d.rain?' · Rain':'')+'</span><span>'+kmLabel(r.length/1000)+'</span><span>Beat '+time(e.target*100)+'</span></div></div>'+
    '<p class="trail60">'+r.stops[0]+' → '+r.stops.at(-1)+'</p><p>'+e.story+'</p><ul>'+goals.join('')+'</ul>'+
    btn('ev60Go',icon('flag')+(best?'Race again':'Start run'),true)+
    (e.field&&typeof crew59!=='undefined'?btn('ev60Crew','Race friends on ORR East'):'')+
    (e.id==='q7'&&best&&typeof garage57!=='undefined'?btn('ev60Dealer','Negotiate for the Q7'):'')+
    (best?'<p class="trail60">Personal best · '+time(best)+'</p>':'')+
    '</div><div class="more60"><p class="voice60"><span lang="'+locales[e.city]+'">'+voices[e.id][0]+'</span> '+voices[e.id][1]+'</p>'+
    '<small>Each hit adds 3s. Each red adds 5s. Loaners are free.</small>'+
    '<h4>More city runs · '+Object.keys(s.times).length+'/'+runs.length+' won</h4>'+
    '<div class="other60">'+runs.filter(c=>!list.includes(c)).map(c=>entry(c,s,w)).join('')+'</div>'+
    '<p class="meta60">Win all three weekly races for a ribbon. The line-up changes every Monday at midnight IST. You have '+Object.values(s.wins).filter(b=>b===7).length+' ribbons.</p>'+
    '<h4>Street food stamps · '+count(s.stamps[w])+'/3</h4><p class="meta60">In Solo, slow below 30 km/h at the marked food stops. Find one in each city every week.</p>'+
    '<div class="stamps60">'+cities.map((name,i)=>'<span>'+((s.stamps[w]&(1<<i))?'✓ ':'')+name+'</span>').join('')+'</div>'+
    (typeof night98!=='undefined'?btn('night98','Midnight Motor Club'):'')+(typeof season97!=='undefined'?btn('season97','Four-week championship'):'')+btn('events','Festival calendar')+'</div></section>');
 }
 function race(e){
   if(!e||mode!=='home')return;
   const d=build(e,weekAt());if(!d)return;
   selected=e;$('#welcome').hidden=true;sound.init();commute.goCup(d)
 }
 function action(cmd){
   if(cmd==='events60'){open();return true}
   if(cmd==='festivalExit'&&mode==='paused'&&g?.daily?.weekly60){
     const id=g.daily.eventId;quit();open(id);return true
   }
   const result=panel==='festivalResult'&&g?.daily?.weekly60;
   if(!selected||(!result&&panel!=='festival'))return false;
   const e=selected;
   if(cmd==='close'||cmd==='festHome')festival.home();
   else if(cmd==='ev60Dealer'&&e.id==='q7'&&read().times.q7&&typeof garage57!=='undefined'){
     if(result)quit();else dismiss();leave();garage57.q7()
   }else if(result){
     if(!['ev60Retry','ev60Browse','ev60Next'].includes(cmd))return false;
     quit();
     if(cmd==='ev60Retry')race(e);
     else open(cmd==='ev60Next'?null:e.id)
   }else if(cmd==='ev60Go')race(e);
   else if(cmd==='ev60Crew'&&e.field&&typeof crew59!=='undefined'){dismiss();leave();crew59.open('east')}
   else if(cmd.startsWith('ev60-'))open(cmd.slice(5));
   else return false;
   return true
 }
 function init(run){
   return run.city60??={e:find(run.daily.eventId),passed:0,called:-1,missed:null,spark:-40}
 }
 function chime(e,n){
   if(typeof sound==='undefined'||!sound.tick)return;
   const low=['pujo','baraat'].includes(e.festive);
   if(low)sound.tick(n%2?158:212,.18,'triangle',.29,69);
   else sound.tick(455+n*66,.18,'sine',.21,815)
 }
 function step(run,prev){
   const s=init(run),e=s.e;
   if(s.missed)return;
   const q=e.gates[s.passed];if(!q)return;
   const z=run.route.marks[q.i],left=z-run.dist;
   if(left<=180&&left>40&&s.called!==q.i){
     s.called=q.i;chime(e,s.passed);message(q.label+' · '+direction(q),'bonus',1.6)
   }
   if(left>40||prev>=z)return;
   if(run.v<=q.limit&&inLane(run,q)){
     s.passed++;s.spark=run.time;
     message(q.label+' ✓  '+s.passed+'/'+e.gates.length,'bonus',1.25);chime(e,s.passed)
   }else if(left<=0){
     s.missed=q;message('Missed · '+q.label,'hit',1.4)
   }
 }
 function place(run){
   return 1+[run.rival,...(run.extraRivals||[])].filter(b=>b&&(b.finishTime||b.z>run.dist)).length
 }
 function problems(run,cs){
   const {e,passed}=init(run),reasons=[];
   if(cs>e.target*100)reasons.push('Over time by '+((cs-e.target*100)/100).toFixed(2)+'s.');
   if(e.gates[passed]){
     const q=e.gates[passed];
     reasons.push('At '+run.route.stops[q.i]+', '+(q.side<0?'keep left and ':q.side>0?'keep right and ':'')+'slow to '+q.limit+' km/h in the last 40 metres.')
   }
   if(e.arrival&&run.v>e.arrival)reasons.push('Brake to '+e.arrival+' km/h before the finish.');
   if(e.clean&&run.hits)reasons.push('Keep the car clear of traffic and barriers.');
   if(e.clear&&run.reds)reasons.push('Stop for red signals.');
   if(e.field&&(!run.rival||place(run)!==1))reasons.push('Finish ahead of all three colleagues.');
   return reasons
 }
 function hud(run){
   const s=init(run),e=s.e,q=e.gates[s.passed],left=e.target-jobClock();
   const missed=s.missed||(e.clean&&run.hits)||(e.clear&&run.reds);
   const gap=q?Math.ceil(run.route.marks[q.i]-run.dist):0;
   const status=missed?'Retry for win':q?(gap>40?gap+' m · ':'')+direction(q):e.field?'Place '+place(run)+'/4':
    e.arrival&&run.route.length-run.dist<340?'Finish ≤ '+e.arrival+' km/h':e.clean?'No hits':e.clear?'No reds':'To finish';
   $('#position strong').textContent=left<=0?'Time up':time(Math.ceil(left)*100).slice(0,5);
   $('#position span').textContent='Time left';
   $('#position b').textContent=status;
   $('#position').classList.toggle('leading',left>0&&!missed);
   $('#trackName').textContent=e.name
 }
 function finish(run){
   const e=init(run).e,w=run.daily.week,s=read(),bit=1<<e.city;
   selected=e;
   const cs=Math.max(1,Math.round((run.time+run.reds*5+run.hits*3)*100)),issues=problems(run,cs),ok=!issues.length;
   const best=s.times[e.id],personal=ok&&(!best||cs<best),newWin=ok&&weekly(w).includes(e)&&!(s.wins[w]&bit);
   if(personal)s.times[e.id]=cs;
   if(newWin)s.wins[w]=(s.wins[w]||0)|bit;
   const saved=!(personal||newWin)||save(s);
   panel='festivalResult';
   const title=!ok?'Try again':newWin&&s.wins[w]===7?'Weekly ribbon earned':newWin?'Weekly win':personal?'New best':'Run complete';
   sheet(title,'<section class="runs60"><div class="wk60"><b>'+cities[e.city]+'</b><span>'+count(s.wins[w])+'/3 weekly wins</span></div>'+
    '<div class="finish60"><small>'+e.name+'</small><strong>'+time(cs)+'</strong>Target '+time(e.target*100)+'</div>'+
    '<p>Driving '+time(Math.round(run.time*100))+' · Hits +'+run.hits*3+'s · Reds +'+run.reds*5+'s</p>'+
    '<p>'+(ok?(e.field?'You beat all three colleagues. ':e.gates.length?e.gates.length+' stops cleared. ':'')+'Personal best '+time(s.times[e.id])+'.':issues.join(' '))+'</p>'+
    (!saved?'<p>Save failed. Please check your connection and try again.</p>':'')+
    (ok&&saved&&e.id==='q7'&&typeof garage57!=='undefined'?btn('ev60Dealer','Inspect & negotiate',true):'')+
    (ok&&s.wins[w]!==7?btn('ev60Next','Next weekly race',true):'')+
    (e.night98?btn('night98',ok?'View club colours':'Back to club'):'')+btn('ev60Retry','Race again',!ok)+btn('ev60Browse','City runs')+btn('festHome','Main menu')+'</section>',false)
 }
 // Optional roadside discoveries only in ordinary solo. No simulation or
 // leaderboard advantage, no preparation allocations in competitive modes.
 const dishes=[
   ['Filter coffee','Benne dose','Maddur vada'],
   ['Phuchka','Kathi roll','Mishti doi'],
   ['Matar kulcha','Aloo tikki','Chole bhature']
 ];
 function ambient(run,prev){
   if(run.daily||run.multi||run.roam||run.mission||run.rival||run.jam||run.tharRun||run.arcade||run.photo||run.awaitThrottle)return;
   if(run.food60===undefined){
     const city=cities.indexOf(run.route.city),w=weekAt(),marks=run.route.marks;
     if(city<0||!marks||marks.length<3||read().stamps[w]&(1<<city)){run.food60=null;return}
     const i=1+Math.abs(w+(run.route.i||0))%(marks.length-2);
     const hour=typeof gameHour==='function'?gameHour():12;
     const dailyMenu=hour<11?0:hour<17?1:2;
     const z=marks[i]-95;
     run.food60=z<200||run.dist>=z?null:{city,w,z,label:dishes[city][dailyMenu],spark:-40}
   }
   const f=run.food60;
   if(!f||f.done)return;
   if(run.dist>=f.z-155&&!f.warned){
     f.warned=true;message(f.label+' · Slow below 30 for a stamp','bonus',1.8)
   }
   if(prev<f.z&&run.dist>=f.z-40&&run.v<30){
     f.done=true;const s=read();s.stamps[f.w]=(s.stamps[f.w]||0)|(1<<f.city);
     if(save(s)){f.spark=run.time;message('Street food · '+count(s.stamps[f.w])+'/3 cities','bonus',1.8);chime(f,f.city)}
     else message('Stamp could not be saved','hit',1.4)
   }else if(run.dist>=f.z)f.done=true
 }
 function banner(T,q,colour){
   const tile=makeTile(512,192,c=>{
     c.fillStyle='#071225';c.fillRect(0,0,512,192);
     c.lineWidth=9;c.strokeStyle=colour;c.strokeRect(6,6,500,180);
     c.fillStyle=colour;c.fillRect(8,10,496,76);c.fillStyle='#020c1d';
     c.textAlign='center';c.font='bold 45px sans-serif';c.fillText(q.label.toUpperCase(),256,64,450);
     c.fillStyle='#fff';c.font='bold 56px sans-serif';
     c.fillText((q.side<0?'← ':q.side>0?'→ ':'')+q.limit+' km/h',256,157)
   });
   const texture=new T.CanvasTexture(tile);texture.colorSpace=T.SRGBColorSpace;
   const root=new T.Group(),mat=new T.MeshBasicMaterial({map:texture,toneMapped:false});
   const sign=new T.Mesh(new T.PlaneGeometry(3.4,1.275),mat);sign.position.y=2.65;
   const pole=new T.Mesh(new T.BoxGeometry(.12,2.1,.12),new T.MeshStandardMaterial({color:0x687585}));pole.position.y=1.05;
   root.add(sign,pole);return {root}
 }
 // One pooled draw for a strip of road paint and one for the petals.
 function petals(T){
   const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(3*60),3);
   const rgb=[];
   const colours=[0xffc051,0xff7047,0xfe2f81,0x77edff,0xffedbc];
   for(let i=0;i<60;i++)rgb.push(...new T.Color(colours[i%5]).toArray());
   geo.setAttribute('position',xyz);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   const root=new T.Points(geo,new T.PointsMaterial({size:.16,vertexColors:true,toneMapped:false,depthWrite:false}));
   root.frustumCulled=false;
   return {root,xyz}
 }
 function draw(T,run,get,pos,far){
   if(run.photo)return;
   const event=run.daily?.weekly60;
   const s=event?init(run):run.food60;
   if(!s)return;
   const age=run.time-s.spark;
   if(age>=0&&age<1.25){
     const {root,xyz}=get('week60/petals',()=>petals(T));root.position.set(run.x,0,0);
     for(let i=0;i<60;i++)xyz.setXYZ(i,Math.cos(i*3.4)*(1.5+4*age),
      1.2+(i%9)*.3+age*2.6-3.7*age*age,-6+(i%8)+age*5);
     xyz.needsUpdate=true
   }
   if(s.done||s.missed)return;
   const q=event?s.e.gates[s.passed]:{label:s.label,limit:29,side:0};
   if(!q)return;
   const z=event?run.route.marks[q.i]:s.z;
   if(z-run.dist>Math.min(far,155)||z<run.dist)return;
   const colour=event?'#ffbf54':'#9bf1ed',edge=run.half||run.route.lanes*1.825;
   const p=pos(z-15,(q.side||-1)*(edge+.55));
   const sign=get('week60/sign/'+q.label,()=>banner(T,q,colour)).root;
   sign.position.set(p.x,p.y,p.z);sign.rotation.y=p.yaw-(q.side||-1)*.18;
   const centre=q.side*(edge*.5+.16);
   for(const dz of [7,38]){
     const r=pos(z-dz,centre),line=get('week60/stripe',()=>({root:new T.Mesh(
       new T.PlaneGeometry(1,.38).rotateX(-Math.PI/2),
       new T.MeshBasicMaterial({color:colour,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}))})).root;
     line.position.set(r.x,r.y+.053,r.z);line.rotation.set(r.slope,r.yaw,0,'YXZ');
     line.scale.x=edge*(q.side?.89:1.88)
   }
 }
 return {open,leave,action,build,weekly,weekAt,runs,read,step,ambient,draw,hud,finish,problems}
})();

;
/* insights62.js */
'use strict';
// Only coarse counters leave the page. Device dates are never uploaded.
const insights62=(()=>{
 const endpoint='/api/insights',day=()=>Math.floor((Date.now()+19800000)/86400000);
 function send(metric){
  if(!location.hostname.endsWith('.chatgpt.site')||new URLSearchParams(location.search).get('qa')==='1')return;
  fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',referrerPolicy:'no-referrer',body:JSON.stringify({metric}),keepalive:true}).catch(()=>{})
 }
 function visit(){
  send('visit');
  try{
   const d=day(),key='hr-day62',first=localStorage.getItem(key);
   if(!first){localStorage.setItem(key,''+d);send('first')}
   else if(d-Number(first)===7&&!localStorage.getItem('hr-week62')){localStorage.setItem('hr-week62','1');send('d7')}
  }catch{}
  let error=false;
  function flag(){if(!error){error=true;send('error')}}
  window.addEventListener('error',flag);window.addEventListener('unhandledrejection',flag)
 }
 function event(e,r){
  if(e==='plays'&&r){send(r.roam?'roam'+r.roam.i:'road-'+r.route.id);if(r.multi)send('online');r.tracked62=true}
  if(e==='finishes'&&r){send('finish');r.done62=true}
  if(e==='impact'&&r?.tracked62&&!r.contact62){r.contact62=true;send('contact')}
  if(e==='exit'&&r?.tracked62&&!r.done62&&!r.roam){r.done62=true;send('abandon')}
 }
 function view({rows,day:d}){
  const last=rows.filter(r=>r.day>d-7);
  const count=(test,group)=>group.filter(r=>test(r)).reduce((x,r)=>x+r.total,0);
  const n=m=>count(r=>r.metric===m,last),drive=r=>/^(road-|roam)/.test(r.metric);
  const trips=count(drive,last),guest=count(r=>drive(r)&&r.channel==='guest',last);
  const cohort=count(r=>r.metric==='first'&&r.day<=d-7,rows);
  const tile=(k,x)=>'<span>'+k+'<b>'+x+'</b></span>';
  const ranked=[...new Set(last.filter(drive).map(r=>r.metric))].map(m=>[m,n(m)]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const label=m=>m.startsWith('roam')?['Cooke Town','Salt Lake','South Delhi','Bandra','Jubilee Hills','Mylapore','Shivajinagar'][+m.slice(-1)]:routes.find(r=>r.id===m.slice(5))?.name;
  return '<section class="stats62"><b>Last 7 days · IST</b><div>'+tile('Visits',n('visit'))+tile('Drives',trips)+tile('Finishes',n('finish'))+tile('Guest starts',guest)+tile('Signed in',trips-guest)+tile('Online starts',n('online'))+tile('Drives with contact',n('contact'))+tile('Early exits',n('abandon'))+tile('Page errors',n('error'))+'</div><b>Most driven</b>'+
    (ranked.map(([m,x])=>'<p>'+label(m)+'<strong>'+x+'</strong><i style="width:'+x*100/ranked[0][1]+'%"></i></p>').join('')||'<p>No drives recorded this week.</p>')+
    '<p>Day 7 returns · '+(cohort?n('d7')+' of '+cohort+' new browsers from the previous week':'Waiting for the first seven days')+'</p><small>Counts include repeats. Return estimates use a date saved in this browser. Early exits count unfinished races left via the menu. Page errors count visits with a script error.</small></section>'
 }
 async function open(){
  panel='insights62';sheet('Road report','<div id="stats62">Loading activity…</div>'+btn('activity','Lifetime totals')+btn('insights62','Refresh')+btn('close','Close',true));
  const box=$('#stats62');
  try{const r=await fetch(endpoint,{cache:'no-store'});if(!r.ok)throw Error();box.innerHTML=view(await r.json())}
  catch{box.textContent='The report is offline. Try again in a moment.'}
 }
 return {visit,event,open,view}
})();

;
/* guest63.js */
'use strict';
const guest63=(()=>{
 const enabled=()=>typeof rushCloud==='undefined'&&typeof location!=='undefined'&&location.hostname?.endsWith('.chatgpt.site');
 const targets={careerOnline:'online',lgWars:'wars',league:'league',online:'online',cloud63:'driver',rank63:'leaderboard',newRoom:'online',repeatRoom:'online',crew63:'crew'};
 function panelLink(action='cloud63',label='Sign in to save'){
  const ok=device64.local();
  return (ok?'':'<p role="alert">Some progress is only in this tab. Keep it open. A new tab can only import data already saved to this browser.</p>')+
   '<a class="login63" rel="noopener" target="'+(ok?'_top':'_blank')+'" href="/signin-with-chatgpt?return_to='+encodeURIComponent('/?play='+(targets[action]||'driver'))+'">'+label+'</a>'
 }
 function prompt(action){
  if(!enabled()||!Object.hasOwn(targets,action))return false;
  panel='guest63';
  sheet(action==='cloud63'?'Keep your progress':'Race with an account',
   '<p class="dpCopy">Sign in once to sync your garage, join a private grid and compete on the leaderboard. Your first time here, you can copy this browser’s progress into an empty account.</p>'+
   panelLink(action,'Sign in or sign up')+btn('backMenu','Keep playing as guest'));
  return true
 }
 if(typeof document!=='undefined')document.addEventListener?.('click',e=>{
  if(e.target.closest?.('a.login63[target="_top"]'))try{sessionStorage.setItem('rush-return52',String(Date.now()))}catch{}
 },true);
 return {enabled,prompt,panelLink}
})();
// Storage can disappear mid-session on a full or private device. Read the
// unsaved value back until that same key is written successfully.
const device64=(()=>{
 const dirty=new Map(),key=k=>'blrhr1-'+k;
 const get=(k,d)=>{
   try{return JSON.parse(dirty.has(k)?dirty.get(k):localStorage.getItem(key(k)))??d}catch{return d}
 };
 function set(k,v){
   const value=JSON.stringify(k==='prefs'&&typeof cityStories!=='undefined'?cityStories.saved(v):v);
   try{localStorage.setItem(key(k),value);dirty.delete(k)}
   catch{dirty.set(k,value)}
   if(typeof document!=='undefined'){
    const label=document.getElementById?.('save64');
    if(label)label.textContent=state();
    const profile=document.querySelector?.('.driverEntry.guest64');
    if(profile)profile.dataset.failed=String(dirty.size>0)
   }
 }
 const state=()=>dirty.size?'Unsaved · keep tab open':'Device save · Sign in';
 return {get,set,state,local:()=>dirty.size===0}
})();

;
/* campaign94.js */
'use strict';
// Every chapter follows one authored route. Two crews can unlock the main
// ending independently. Complete both jobs to see the district's encore.
const campaign94=(()=>{
 const chapters=[
   ['cooke','Cooke Town','Bakery relay','bread baskets','the night baker','The ovens failed during the first batch. Three cafés need their breakfast orders before opening.'],
   ['east','Bellandur','Lake watch','water samples','the field researcher','A lake survey needs samples from both banks before the next shower.'],
   ['north','Manyata','Prototype day','sensor boards','the lab technician','The demo unit stopped responding just as the guests arrived.'],
   ['south','JP Nagar','Curtain call','costume trunks','the stage manager','A touring company left half its wardrobe on the wrong side of town.'],
   ['west','Kanteerava','Second take','camera lenses','the focus puller','The film crew has one evening of street permits left.'],
   ['fly','Electronic City','Server rescue','backup drives','the network engineer','A failed power supply has taken the ticket desk offline.'],
   ['bridge','KR Puram','Signal check','radio sets','the sound engineer','The bridge broadcast has gone silent. Help the mobile studio get back on air.'],
   ['hebbal','Jakkur','Flight school','headsets','the instructor','The new trainees have arrived early for their first lesson.'],
   ['airport','Devanahalli','Lost luggage','tagged suitcases','the baggage clerk','Two families have identical suitcases and a flight to catch.'],
   ['nice','NICE Road','Pit lane','wheel sets','the rally mechanic','The service truck missed the exit. Your crew has one chance to finish scrutineering.'],
   ['bsf','Lavelle Road','Vinyl night','vinyl crates','the guest DJ','Tonight’s DJ brought a record player but the records went to the old venue.'],
   ['sapa','Mysuru','Sourdough club','starter jars','the pastry chef','A school baking workshop needs live starter from a kitchen across town.'],
   ['kol-saltlake','Salt Lake','Under floodlights','team jerseys','the kit manager','The stadium lockers are empty and the team bus is already outside.'],
   ['kol-vip','Baguiati','Paper skies','kite frames','the kite maker','A gust scattered the workshop’s display just before the festival.'],
   ['kol-howrah','Howrah','Platform seven','film reels','the projectionist','The last train brought a restored film. The projector is waiting downtown.'],
   ['kol-north','Shobhabazar','Print run','fresh proofs','the illustrator','An old press has a single slot for the neighbourhood magazine.'],
   ['kol-newtown','New Town','Garden show','orchid trays','the horticulturist','The fair opens this evening and a burst pipe flooded the main exhibit.'],
   ['kol-south','Gariahat','Sound check','brass instruments','the bandleader','The second set starts soon. Half the band’s equipment is still in rehearsal.'],
   ['ring-del','Lajpat Nagar','Marigold trail','flower garlands','the decorator','A wedding party has moved venues after a sudden change of weather.'],
   ['outer-del','Nehru Place','Open circuit','robot kits','the team captain','The college robotics final starts tonight. The team needs a new controller.']
 ];
 const voices={
   Kolkata:['bn','দাদা, সময় আছে তো?','Do we have enough time?'],
   Bengaluru:['kn','ಸಮಯಕ್ಕೆ ತಲುಪುತ್ತೇವಾ?','Will we make it on time?'],
   Delhi:['hi','समय पर पहुँचेंगे?','Will we be there on time?']
 };
 const edges=[[],[0],[0],[1],[2],[3,4],[5],[3,4,6]];
 const captions=['First call','Local · Passenger','Express · Sprint','Local · Collection','Express · Detour','Last handoff','Final shift','Encore'];
 function chain([route,district,title,cargo,contact,intro],i){
   const r=routes.find(r=>r.id===route);
   if(!r)return null;
   const n=r.stops.length-1,a=Math.max(1,Math.round(n*.28)),b=Math.min(n-1,Math.round(n*.72)),middle=Math.round(n*.50);
   const side=i%2?-1:1,slow=30+i%4*5,limit=35+i%5*5,comfort=70+i%4*5;
   const passes=Math.max(1,Math.floor(r.km*.75)),city=r.city;
   const zone=(j,speed,side=0,hold=0)=>[j,r.stops[j],speed,side,hold];
   const [language,radio,translation]=voices[city]||voices.Bengaluru;
   const scenes=[
     [6,57,'Start at '+r.stops[0]+' and collect the first '+cargo+'.',[zone(middle,slow+15)],{limit:limit+15}],
     [10,68,'Pick up '+contact+' and keep the ride smooth.',[zone(a,0,-1,1+i%2)],{comfort}],
     [13,46,'Bring the spare keys. The second van leaves soon.',[zone(b,0,side)],{passes}],
     [16,70,'Collect the rest of the '+cargo+' from two stops in the rain.',[zone(a,0,-1,1),zone(b,0,-1,2)],{limit,rain:1}],
     [18,53,'Road works ahead. Follow the lane markers without clipping traffic.',[zone(a,0,side),zone(b,slow+15,-side)],{maxHits:i%2}],
     [19,61,'Meet '+contact+' at '+r.stops[middle]+'. Keep the delivery dry.',[zone(middle,0,side,2),zone(b,slow,-side)],{rain:1,comfort:comfort-5}],
     [22,52,'Take the last '+cargo+' through the night shift.',[zone(a,slow,side),zone(b,slow+10,-side)],{redFree:true,limit, maxHits:1}],
     [5,50,'Both crews are on board. Make one last run before sunrise.',[zone(a,0,-1,1),zone(middle,slow,1),zone(b,0,-1)],{comfort,passes,maxHits:1,rain:i%2}]
   ];
   const jobs=scenes.map(([hour,pace,story,zones,rules],j)=>{
     // A short route may place two tasks at the same mark. Keep one physical
     // stop per mark and order by the direction of travel.
     zones=zones.filter(([mark],k)=>!k||mark>zones[k-1][0]);
     const steps=zones.map(([,name,v,side,hold])=>name+' · '+(side===1?'right ':side===-1?'left ':'')+
       (hold?'stop '+hold+' s':v?'≤ '+v+' km/h':'lane'));
     const tests=[rules.passes&&rules.passes+' clean passes',rules.comfort&&rules.comfort+'% comfort',
       rules.maxHits!=null&&(rules.maxHits?'max 1 hit':'no contact'),rules.redFree&&'no red lights',
       rules.limit&&'finish ≤ '+rules.limit+' km/h'].filter(Boolean);
     const name=title+' · '+(j+1),seconds=Math.ceil(r.km*pace+zones.length*7+12);
     return {id:'chapter'+i+'x'+j,chapter:i,index:j,name,special:true,campaign:true,stamp:name,route,
       district,venue:r.stops[n],seconds,hour,story,zones,...rules,language,radio,translation,
       goal:steps.concat(tests).join(' · '),brief:tests.join(' · '),win:j===7?district+' mastered':j===6?title+' complete':'Shift complete',
       news:district+' dispatch · '+title,reply:'Heading to '+r.stops[n]+'.',
       pay:2600+Math.round(r.km*4)*100+j*350+(j===6?1500:j===7?2800:0)}
   });
   return {route,district,title,intro,city,jobs,i}
 }
 const districts=chapters.map(chain).filter(Boolean),jobs=districts.flatMap(c=>c.jobs);
 const table=new Map(jobs.map(m=>[m.id,m]));
 function available(m,d){
   const done=j=>!!d.jobs['chapter'+m.chapter+'x'+j];
   return m.index===5?edges[m.index].some(done):edges[m.index].every(done)
 }
 function byId(id){
   const trial=trials.find(t=>t.id===id);
   if(trial&&entry(career.read()))return trial;
   const m=table.get(id);
   return m&&available(m,career.read())?m:undefined
 }
 const count=(list,d)=>list.filter(m=>d.jobs[m.id]).length;
 function shelf(){
   const d=career.read();
   return '<button class="storyShelf51" data-cmd="district94"><span><b>District campaign</b><small>'+districts.length+' stories · Local or Express</small></span><strong>'+count(jobs,d)+' / '+jobs.length+' ›</strong></button>'+btn('budget95',(d.custom.trophy95?'★ ':'')+'₹15 lakh garage · 3 tests')
 }
 function open(){
   panel='district94';
   const d=career.read(),cleared=count(jobs,d);
   const cities=[...new Set(districts.map(c=>c.city))];
   sheet('District campaign','<div class="progressText"><span>Contracts cleared</span><strong>'+cleared+' / '+jobs.length+'</strong></div>'+
    '<progress class="progress94" max="'+jobs.length+'" value="'+cleared+'"></progress>'+
    '<p>Choose a district. Take the Local or Express path to the finale. Complete both to play the encore.</p>'+
    cities.map(city=>'<div class="region">'+city+'</div><div class="grid94">'+
      districts.filter(c=>c.city===city).map(c=>{
        const n=count(c.jobs,d);
        return '<button data-cmd="story94-'+c.i+'"><small>'+c.district+' · '+n+' / 8</small><b>'+c.title+'</b><span>'+
          (n===8?'★ Mastered':d.jobs[c.jobs[6].id]?'Finale complete':n?'Continue ›':'Start ›')+'</span></button>'
      }).join('')+'</div>').join('')+btn('jobs','Back to Story'))
 }
 function chapter(i){
   const c=districts.find(x=>x.i===i);if(!c)return open();
   panel='chapter94';
   const d=career.read(),best=storage.get('missionTimes',{}),cleared=count(c.jobs,d);
   const rows=c.jobs.map((m,k)=>{
     const enabled=available(m,d),done=d.jobs[m.id];
     const need=k===5?'Complete 4 or 5':k===7?'Complete both paths and the finale':'Complete '+(edges[k][0]+1);
     return '<button class="job94" '+(enabled?'data-job="'+m.id+'"':'disabled')+'>'+
      '<b>'+(k+1)+' · '+captions[k]+'</b><small>'+(done?'✓ '+(best[m.id]?raceTime(best[m.id]):'Cleared'):enabled?career.money(m.pay+1000)+' first clear':need)+'</small>'+
      (enabled?'<span>'+m.story+'</span><small>'+String(m.hour).padStart(2,'0')+':00'+(m.rain?' · Rain':'')+' · '+raceTime(m.seconds).slice(0,5)+' · '+m.goal+'</small>':'')+'</button>'
   });
   sheet(c.title,'<div class="region">'+c.district+' · '+cleared+' / 8</div><p>'+c.intro+'</p>'+
    '<p class="note">Each contact adds 3 s and each red adds 5 s. Tap an open shift to choose a car.</p>'+
    rows[0]+'<div class="grid94">'+[1,2,3,4].map(k=>rows[k]).join('')+'</div>'+rows.slice(5).join('')+btn('district94','All districts')+btn('jobs','Back to Story'))
 }
 // Build a series entry with a separate event allowance. Compute the total
 // from the roster and bits on every read. Never trust a saved price or total.
 const cap=1500000;
 const options=[
   ['Wet tyres',85000,'+7% grip'],
   ['Competition pads',55000,'+9% braking'],
   ['Short gearbox',130000,'+7% acceleration · −2% top speed']
 ];
 const trials=[
   {route:'kol-saltlake',name:'Monsoon test',hour:17,seconds:235,zones:[[1,'Broadway',40,-1],[3,'Central Park',35,1]],rain:1,maxHits:1,brief:'Two wet turns · Max 1 hit',goal:'Cross Broadway on the left at 40 km/h or less and Central Park on the right at 35 or less. One contact allowed.'},
   {route:'ring-del',name:'Brake test',hour:8,seconds:230,zones:[[3,'South Extension',0,-1,2]],comfort:80,limit:35,brief:'80% comfort · Finish ≤ 35',goal:'Stop left at South Extension for two seconds. Keep 80% comfort and arrive at 35 km/h or less.'},
   {route:'nice',name:'NICE Road showdown',hour:20,seconds:265,zones:[[3,'NICE Cloverleaf',0,1]],passes:4,maxHits:1,brief:'4 passes · Max 1 hit',goal:'Make four clean passes, keep right at the cloverleaf and finish with at most one contact.'}
 ].map((m,i)=>{
   const r=routes.find(r=>r.id===m.route),[language,radio,translation]=voices[r.city];
   return {...m,id:'budget95x'+i,trial:i,budget:true,special:true,stamp:m.name,venue:r.stops.at(-1),
     language,radio,translation,news:'Budget series · '+m.name,reply:'The build is holding up.',win:'Test passed'}
 });
 const sticker=c=>Math.round(Number(c.price)*100000);
 const eligible=(c,d)=>d.owned.includes(c.id)&&sticker(c)>0&&sticker(c)<=cap;
 function entry(d,plan=d.custom.plan95){
   const car=cars.find(c=>c.id===plan?.id),bits=plan?.bits;
   if(!car||!eligible(car,d)||!Number.isInteger(bits)||bits<0||bits>=1<<options.length)return;
   const cost=options.reduce((n,[,price],i)=>n+((bits>>i)&1?price:0),sticker(car));
   if(cost>cap)return;
   const key='series95-'+car.id+'-'+bits;
   return {id:car.id,car,bits,cost,key,mask:(Number(d.custom[key])||0)&7}
 }
 function budgetSetup(g,d){
   const b=entry(d);
   if(!b||b.id!==g.car.id)return;
   g.series95=b;
   const spec=specs(g.car,0),short=b.bits&4;
   g.stats={...spec,accel:spec.accel*(short?1.07:1),top:spec.top*(short?.98:1)};
   g.clubTune=false;
   g.upgrades={tyres:b.bits&1?2:0,brakes:b.bits&2?2:0,suspension:0}
 }
 function score(g,d){
   const b=g.series95,won=((Number(d.custom[b.key])||0)&7)|(1<<g.mission.trial);
   d.custom[b.key]=won;
   const first=won===7&&!d.custom.trophy95;
   if(first){d.custom.trophy95=true;d.cash+=5000}
   return '<section class="log91"><b>'+b.car.name+' · '+career.money(b.cost)+'</b><small>'+
     (won===7?'★ Budget champion'+(first?' · +₹5,000 first series bonus':''):trials.filter(t=>won&(1<<t.trial)).length+' of 3 tests passed on this build')+'</small></section>'
 }
 let draft;
 function garage(msg=''){
   const d=career.read(),choices=cars.filter(c=>eligible(c,d));
   const b=entry(d,draft)||entry(d)||entry(d,{id:choices[0]?.id,bits:0});
   if(!b)return sheet('Budget garage','<p>Own a car worth up to ₹15 lakh to enter.</p>'+btn('jobs','Back to Story'));
   panel='garage95';draft={id:b.id,bits:b.bits};
   const cash=career.money;
   sheet('₹15 lakh garage','<p>Pass all three tests with one build. The first championship pays ₹5,000 extra. Each combination saves its own results.</p>'+
    (msg?'<p role="status" class="mkNotice">'+msg+'</p>':'')+
    '<div class="mkReview"><img alt="" src="art/'+(b.car.sprite||b.car.id)+'.webp"><b>'+b.car.name+' · '+cash(sticker(b.car))+'</b>'+
    '<span>'+cash(b.cost)+' built · '+cash(cap-b.cost)+' left</span></div>'+
    '<progress class="progress94" max="'+cap+'" value="'+b.cost+'"></progress>'+
    '<p class="note">Only owned cars within the cap appear. Values use the game’s classifieds. Event parts are temporary and use a separate allowance. Roadside repairs still cost Story credits.</p>'+
    '<div class="grid94">'+choices.map(c=>'<button data-cmd="car95-'+c.id+'" aria-pressed="'+(b.id===c.id)+'"><b>'+c.year+' '+c.name+'</b><small>'+cash(sticker(c))+'</small></button>').join('')+'</div>'+
    '<div class="region">Choose parts · factory map</div><div class="grid94">'+options.map(([name,cost,benefit],i)=>{
       const active=!!(b.bits&(1<<i)),over=!active&&cost+b.cost>cap;
       return '<button data-cmd="part95-'+i+'" aria-pressed="'+active+'" '+(over?'disabled':'')+'><b>'+
         name+'</b><small>'+benefit+'</small><span>'+(active?'Remove':over?'Over cap':'Fit')+' · '+cash(cost)+'</span></button>'
    }).join('')+'</div><div class="region">Series tests</div>'+
    trials.map(t=>'<button class="job94" data-cmd="test95-'+t.trial+'"><b>'+((b.mask>>t.trial)&1?'✓ ':'')+t.name+' · '+t.seconds+' s</b><small>'+t.goal+'</small></button>').join('')+
    btn('market','Find more used cars')+btn('jobs','Back to Story'))
 }
 function challenge(cmd){
   if(cmd!=='budget95'&&panel!=='garage95')return false;
   const d=career.read();
   if(cmd==='budget95'){draft=d.custom.plan95;garage();return true}
   if(panel!=='garage95')return false;
   if(cmd.startsWith('car95-')){
     if(cmd.slice(6)!==draft.id)draft={id:cmd.slice(6),bits:0};
     garage();return true
   }
   if(/^part95-[012]$/.test(cmd)){
     const candidate={...draft,bits:draft.bits^(1<<Number(cmd.slice(-1)))};
     if(!entry(d,candidate))garage('That setup would exceed ₹15 lakh.');
     else{draft=candidate;garage()}
     return true
   }
   if(/^test95-[012]$/.test(cmd)){
     const b=entry(d,draft);
     if(!b){garage('This car or setup is unavailable.');return true}
     d.custom.plan95={id:b.id,bits:b.bits};storage.set('careerV1',d);
     if(entry(career.read())?.key!==b.key){garage('Could not save this build. Try again.');return true}
     showCar(cars.indexOf(b.car));setJob(trials[Number(cmd.slice(-1))].id);return true
   }
   return false
 }
 function action(cmd){
   if(cmd==='resume95'&&mode==='done'&&g?.mission?.budget){quit();return challenge('budget95')}
   if(cmd==='continue94'&&mode==='done'&&g?.mission?.campaign){
     const i=g.mission.chapter;quit();chapter(i);return true
   }
   if(mode!=='home')return false;
   if(challenge(cmd))return true;
   if(cmd==='district94'){open();return true}
   if(/^story94-\d+$/.test(cmd)){chapter(+cmd.slice(8));return true}
   return false
 }
 return {entry,budgetSetup,score,trials,districts,jobs,available,byId,shelf,open,chapter,action}
})();

;
/* collection96.js */
'use strict';
// The dealer combines 15 existing bodies with five setups. Only a dedicated
// test drive or a saved Free roam build receives a private copy of a car.
const collection96=(()=>{
 const slot='collection96',looks=new WeakMap();
 const trims=[
  {code:'OE',name:'Stock',map:0,ratio:1,pull:1,grip:1,brake:0,spring:0,
    paint:null,stripe:null,rims:null,voice:0,finish:'Factory finish',desc:'Original gearing, brakes and suspension.'},
  {code:'CT',name:'City',map:2,ratio:.95,pull:1.09,grip:1.02,brake:1,spring:0,
    paint:0xf7a21c,stripe:0x183755,rims:0x292f38,voice:1,finish:'Mango · graphite wheels',desc:'Short gearing for quick starts. Gives up speed on the straights.'},
  {code:'WX',name:'Rain',map:4,ratio:.97,pull:.95,grip:1.085,brake:2,spring:0,
    paint:0x086b71,stripe:0xcaffe0,rims:0xcbdce0,voice:0,finish:'Lagoon · silver wheels',desc:'Progressive throttle, extra tyre grip and stronger brakes.'},
  {code:'RS',name:'Apex',map:5,ratio:.99,pull:1.035,grip:1.06,brake:1,spring:2,
    paint:0xdb294c,stripe:0x181b21,rims:0xffd8a2,voice:2,finish:'Chilli · champagne wheels',desc:'Lower, stiffer suspension for fast changes of direction.'},
  {code:'GT',name:'Touring',map:7,ratio:1.045,pull:.97,grip:1.01,brake:0,spring:1,
    paint:0x3737ae,stripe:0xf8cc69,rims:0xb07540,voice:1,finish:'Indigo · bronze wheels',desc:'Long gearing trades launch response for higher top speed.'}
 ];
 const circuits=[['nice','Bengaluru · NICE Road'],['kol-saltlake','Kolkata · Salt Lake'],['outer-del','Delhi · Outer Ring Road']];
 const valid=n=>Number.isInteger(n)&&n>=0&&n<trims.length;
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 let model=0,variant=0,road=0,pending=null;
 function read(){
   const raw=storage.get(slot,{})||{},builds={};
   for(const c of cars)if(valid(raw.builds?.[c.id]))builds[c.id]=raw.builds[c.id];
   return {selected:cars.some(c=>c.id===raw.selected)?raw.selected:'',builds}
 }
 function save(){
   const d=read(),id=cars[model].id;
   d.selected=id;d.builds[id]=variant;storage.set(slot,d);
   const check=read();return check.selected===id&&check.builds[id]===variant
 }
 function toggle(){
   const id=cars[model].id,d=read();
   const failure='Could not save. Check your storage.';
   if(d.builds[id]!==variant)return save()?'Saved for '+cars[model].name+' in free roam.':failure;
   delete d.builds[id];
   storage.set(slot,d);
   return read().builds[id]===undefined?'Your workshop settings apply to this car again.':failure
 }
 function build(car,n){
   const t=trims[n],stats=specs(car,t.map);
   const kit={paint:t.paint,stripe:t.stripe,rims:t.rims,drop:t.spring*.014,
     voice:t.voice,plate:n?'HR 96 '+t.code+' '+car.year:'',intake:n===3};
   return {kit,stats:{...stats,top:Math.round(stats.top*t.ratio),accel:stats.accel*t.pull},
     car:{...car,grip:car.grip*t.grip,top:car.top*t.ratio},trim:t}
 }
 function setup(run){
   if(run.build96||!run.car||!run.roadSim||run.multi||run.mission||run.daily||run.tharRun||run.jam||
      run.rival||run.challenge||run.tape||run.pursuit||run.arcade||run.ranked||run.job||run.route?.ranked||
      run.route?.longDrive||run.extraRivals?.length)return;
   const test=!run.roam&&pending&&run.car.id===pending.car&&run.route?.id===pending.route&&prefs.opponent==='solo';
   const n=test?pending.trim:run.roam?read().builds[run.car.id]:null;
   if(!valid(n))return;
   const b=build(run.car,n);
   run.car=b.car;run.stats=b.stats;run.kit57=b.kit;
   // The 3D renderer requests the look by car identity. Rivals, previews
   // and the player's workshop retain the original catalogue references.
   looks.set(run.car,b.kit);
   run.upgrades={...run.upgrades,brakes:b.trim.brake,suspension:b.trim.spring};
   run.build96={name:b.trim.name,code:b.trim.code,index:n};
   if(test)run.practice96=true;
   const header=$('#trackName');
   if(header)header.textContent=b.trim.code+' · '+run.route.name
 }
 const oldSetup=garage57.setup,oldLook=garage57.look,oldAction=garage57.action;
 garage57.setup=run=>{oldSetup(run);setup(run)};
 garage57.look=(car,...args)=>looks.get(car)||oldLook(car,...args);
 garage57.action=cmd=>action(cmd)||oldAction(cmd);
 function open(){
   if(mode!=='home')return;
   const d=read(),index=cars.findIndex(c=>c.id===d.selected);
   model=index<0?ci:index;variant=d.builds[cars[model].id]??0;
   road=Math.max(0,circuits.findIndex(([id])=>routes[ri].city===routes.find(r=>r.id===id)?.city));
   render()
 }
 function choose(i){
   model=(i+cars.length)%cars.length;variant=read().builds[cars[model].id]??0;
   render('','#model96')
 }
 function render(notice='',focus=''){
   const car=cars[model],{trim:t,stats}=build(car,variant),saved=read().builds[car.id];
   const scroll=focus?modal.scrollTop:0;
   const count=cars.length*trims.length;
   const paint=t.paint==null?'#b8c7d8':hex(t.paint),rim=t.rims==null?'#c5cbd2':hex(t.rims);
   panel='collection96';
   sheet('Test garage','<section class="dealer96">'+
    '<div class="d96head"><span>'+cars.length+' cars × '+trims.length+' setups</span><b>'+String(model*trims.length+variant+1).padStart(2,'0')+' / '+count+'</b></div>'+
    '<div class="d96row"><button data-cmd="d96-prev" aria-label="Previous car">‹</button>'+
    '<select id="model96" aria-label="Car model">'+cars.map((c,i)=>'<option value="'+i+'" '+(i===model?'selected':'')+'>'+c.name+' · '+c.year+(c.id.startsWith('compass')?' · '+c.engine:'')+'</option>').join('')+
    '</select><button data-cmd="d96-next" aria-label="Next car">›</button></div>'+
    '<div class="d96proof" style="--paint96:'+paint+';--stripe96:'+hex(t.stripe??0x485569)+';--rim96:'+rim+'">'+
      '<img src="art/'+(car.sprite||car.id)+'.webp" alt="'+car.name+' in factory paint">'+
      '<div><b>'+t.code+'</b><strong>'+t.name+'</strong><i aria-hidden="true"></i><small>'+t.finish+'</small></div></div>'+
    '<div class="d96trims" role="group" aria-label="Build">'+trims.map((v,i)=>'<button data-cmd="d96-kit-'+i+'" aria-pressed="'+(variant===i)+'"><span style="background:'+hex(v.paint??0xb8c7d8)+'"></span>'+v.name+'</button>').join('')+'</div>'+
    '<div class="d96spec">'+[[stats.hp,stats.map.unit],[stats.nm,'Nm'],[stats.top,'km/h'],[Math.round((t.grip-1)*100)+'%','extra grip']].map(([value,label])=>'<div><b>'+value+'</b><small>'+label+'</small></div>').join('')+'</div>'+
    '<div class="d96text" aria-live="polite">'+t.desc+'</div>'+
    '<select id="circuit96" aria-label="Test road">'+circuits.map((r,i)=>'<option value="'+i+'" '+(i===road?'selected':'')+'>'+r[1]+'</option>').join('')+'</select>'+
    btn('d96-drive','Test drive · '+t.name,true)+
    '<div class="d96buttons">'+btn('d96-save',saved===variant?'Restore workshop':'Save for free roam')+btn('d96-roam','Explore city')+'</div>'+
    '<div class="d96note" role="status">'+(notice||'Test drives are unscored. Explore city saves your build for free roam. Race and Story setups stay separate.')+'</div></section>');
   $('#model96')?.addEventListener('change',e=>choose(e.target.selectedIndex));
   $('#circuit96')?.addEventListener('change',e=>{road=e.target.selectedIndex});
   if(focus){modal.scrollTop=scroll;modal.querySelector?.(focus)?.focus?.({preventScroll:true})}
 }
 function drive(roam){
   const route=routes.findIndex(r=>r.id===circuits[road][0]);
   if(route<0)return render('This road is unavailable. Choose another city.');
   if(roam&&!save())return render('Could not save this setup. Check your storage or use Test drive.');
   showCar(model);
   if(roam)return roam58.open(routes[route].city);
   if(typeof career!=='undefined')career.setBrowse(false);
   if(prefs.job)clearJob();
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo'});
   if(prefs.density==='jam')prefs.density='live';
   dismiss();welcome.garage();showRoute(route);
   pending={car:cars[model].id,trim:variant,route:routes[route].id};
   try{start()}finally{pending=null}
 }
 function finish(run){
   if(!run?.practice96)return false;
   mode='done';release();sound.drive();panel='test96';
   sheet('Test complete','<section class="dealer96"><div class="d96head"><span>'+run.car.name+'</span><b>'+run.build96.name+'</b></div>'+
     '<div class="d96text">'+run.route.name+' · '+raceTime(run.time)+' · Peak '+Math.round(run.peak)+' km/h</div>'+
     '<div class="d96note">Practice only. This result stays off the leaderboard.</div>'+
     btn('d96-again','Test again',true)+btn('d96-return','Compare setups')+btn('close','Garage')+'</section>');
   return true
 }
 function action(cmd){
   if(cmd==='collection96'){open();return true}
   if(!cmd?.startsWith('d96-'))return false;
   const key=cmd.slice(4);
   if(mode==='done'&&panel==='test96'&&(key==='again'||key==='return')){
     quit();if(key==='again')drive(false);else render();return true
   }
   if(mode!=='home'||panel!=='collection96')return true;
   if(key==='next'||key==='prev')choose(model+(key==='next'?1:-1));
   else if(/^kit-[0-4]$/.test(key)){
     variant=Number(key.slice(-1));render('','[data-cmd="'+cmd+'"]')
   }else if(key==='drive'||key==='roam')drive(key==='roam');
   else if(key==='save')render(toggle(),'[data-cmd="d96-save"]');
   return true
 }
 return {open,finish,read}
})();

;
/* season97.js */
'use strict';
// Weekly victories and food stamps are already saved. Derive the championship
// from those records so retries, reconnects and two tabs cannot add points.
const season97=(()=>{
 const cities=['Bengaluru','Kolkata','Delhi'];
 const themes=['Monsoon circuit','Market lights','Dawn patrol','Midnight express'];
 const pop=m=>((m&1)>0)+((m&2)>0)+((m&4)>0);
 function standings(w,record){
  const first=4*Math.floor(w/4);
  const rows=Array.from({length:4},(_,i)=>{
   const week=first+i,mask=week>w?0:record.wins[week]&7,food=week>w?0:record.stamps[week]&7;
   return {week,mask,food,points:10*pop(mask)+2*pop(food)+(mask===7?4:0)}
  });
  const score=rows.reduce((n,r)=>n+r.points,0);
  const badge=score>=140?'Platinum':score>=100?'Gold':score>=60?'Silver':score>=30?'Bronze':'Contender';
  return {rows,score,badge,first,name:themes[((first/4)%4+4)%4]}
 }
 function open(){
  const week=events60.weekAt(),history=events60.read(),board=standings(week,history);
  const current=board.rows[week-board.first],old=standings(board.first-1,history);
  panel='season97';
  const until=new Date(Date.UTC(2026,11,14)+604800000*(week+1)-86400000).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
  sheet('Four-week championship','<section class="s97"><div class="mast100"><span>'+board.name+' · Week '+(week-board.first+1)+'</span><strong>'+board.score+' / 160</strong><b>'+board.badge+'</b><progress aria-label="Season points" value="'+board.score+'" max="160"></progress></div>'+
   '<p>Win each weekly race for 10 points. Sweep all three for 4 extra. Each city’s street food stamp is worth 2. The next round opens Monday at midnight IST.</p>'+
   '<div class="weeks97">'+board.rows.map((r,i)=>'<div class="'+(r===current?'now':'')+'">W'+(i+1)+'<b>'+(r.week>week?'—':r.points)+'</b></div>').join('')+'</div>'+
   '<h4>Round ends '+until+'</h4>'+events60.weekly(week).map((e,i)=>'<button class="s97row" data-cmd="s97-'+i+'"><span><small>'+cities[i]+(current.food&(1<<i)?' · Food stamp ✓':'')+'</small>'+e.name+'</span><b>'+(current.mask&(1<<i)?'Won ✓':'Race →')+'</b></button>').join('')+
   '<p>Bronze 30 · Silver 60 · Gold 100 · Platinum 140</p>'+
   (old.score?'<p>Previous season · '+old.name+' · '+old.score+' pts · '+old.badge+'</p>':'')+
   btn('events60','All city runs')+btn('backMenu','Main menu')+'</section>')
 }
 function action(cmd){
   if(mode!=='home')return false;
   if(cmd==='season97'){open();return true}
   if(panel==='season97'&&/^s97-[0-2]$/.test(cmd)){events60.open(events60.weekly(events60.weekAt())[+cmd.at(-1)].id);return true}
   return false
 }
 return {standings,open,action}
})();

;
/* night98.js */
'use strict';
const night98=(()=>{
 const emblems=[
  ['Flyover','Bengaluru',0x142955,0x54ebfb,0x7788aa],
  ['Tramline','Kolkata',0x6b122c,0xffb944,0xdca66d],
  ['Sundial','Delhi',0x22232b,0xd6ff40,0xbfcade]
 ];
 function cabinet(){
   const r=events60.read(),p=driverProfile.read(),book=roam58.passport();
   const awards=[
    ['First flag','Finish a drive',p.finishes>0],
    ['Feather touch','Complete three clean runs',p.clean>=3],
    ['Night shift','Win all three club races',series().every(e=>r.times[e.id])],
    ['Tiffin trail','Find food in three cities in a week',Object.values(r.stamps).includes(7)],
    ['Hat trick','Sweep a weekly round',Object.values(r.wins).includes(7)],
    ['City explorer','Park at a stop in every city',book.every(b=>b.visited)],
    ['Valet','Earn 30 parking stars',book.reduce((n,b)=>n+b.stars,0)>=30],
    ['Collector','Earn all 14 district stamps',book.every(b=>b.stamps===2)]
   ];
   return {awards,won:awards.filter(a=>a[2]).length}
 }
 const series=()=>events60.runs.filter(e=>e.night98);
 const pick=()=>storage.get('night98',{})?.skin;
 function paint(style){
   const i=pick(),e=series()[i],c=emblems[i];
   if(!Number.isInteger(i)||!e||!c||!events60.read().times[e.id])return style;
   return {...style,paint:c[2],stripe:c[3],rims:c[4]}
 }
 function open(){
   const list=series(),{awards,won}=cabinet(),t=events60.read().times;
   panel='night98';
   sheet('Midnight Motor Club','<section class="s97"><div class="mast100"><span>Night series · Three cities</span><strong>'+list.filter(e=>t[e.id]).length+' / 3</strong>Win a race to unlock its club colours.</div>'+
    list.map((e,i)=>'<button class="s97row" data-cmd="race98-'+i+'"><span><small>'+emblems[i][1]+' · '+e.hour+':00</small>'+e.name+'</span><b>'+(t[e.id]?raceTime(t[e.id]/100):'Race →')+'</b></button>'+
     (t[e.id]?'<button class="swatch98" aria-pressed="'+(pick()===i)+'" data-cmd="kit98-'+i+'"><i style="background:#'+emblems[i][3].toString(16).padStart(6,'0')+'"></i>'+(pick()===i?'Equipped · ':'Apply · ')+emblems[i][0]+'</button>':'')).join('')+
    (Number.isInteger(pick())?btn('stock98','Restore workshop colours'):'')+
    '<p>Club paint follows you across stock cars. A selected test build keeps its own finish.</p><h4>Driver badges · '+won+' / '+awards.length+'</h4>'+
    awards.map(([label,goal,ok])=>'<div class="medal98"><b>'+(ok?'★ ':'○ ')+label+'</b><small>'+goal+'</small></div>').join('')+btn('backMenu','Main menu')+'</section>')
 }
 function action(cmd){
   if(cmd==='night98'&&panel==='festivalResult'){quit();open();return true}
   if(mode!=='home')return false;
   if(cmd==='night98'){open();return true}
   if(panel!=='night98')return false;
   const i=+cmd.at(-1),e=series()[i];
   if(/^race98-[012]$/.test(cmd))events60.open(e.id);
   else if(cmd==='stock98'||(/^kit98-[012]$/.test(cmd)&&events60.read().times[e.id])){
     storage.set('night98',cmd==='stock98'?{}:{skin:i});open()
   }else return false;
   return true
 }
 return {action,cabinet,open,paint}
})();

;
/* highlight99.js */
'use strict';
// Generate the poster only after it is opened. Use catalogue art and race
// measurements. Never capture the screen, a profile, a custom plate or a room.
const highlight99=(()=>{
 const cityArt={
   Bengaluru:['blr','#ccff48','#0e3644'],
   Kolkata:['kolkata-city','#ffcb55','#472454'],
   Delhi:['del','#71e6ff','#122b56']
 };
 const allowed=new Set(['result','cupResult','arcadeResult','festivalResult']);
 function eligible(run,panel){
   return allowed.has(panel)&&run&&!run.multi&&!run.roam&&!run.tharRun&&run.time>0&&
     Number.isFinite(run.time)&&run.route?.length>0&&run.dist>=run.route.length-.01&&!!run.car
 }
 function summary(run){
   const d=run.daily,r=run.route,car=cars.find(c=>c.id===run.car.id);
   if(!car||!r.stops?.length||!Object.hasOwn(cityArt,r.city))return null;
   const arcade=run.arcade&&d?.arcade?gateRush.result(run):null;
   const cup=!!d?.cup,crew=!!d?.crew,daily=d&&!crew&&!cup&&!d.event&&!arcade;
   const label=arcade?'Gate Rush':crew?'Ghost race':cup?'City Cup':d?.event?'City event':daily?'Beat My Commute':run.mission?'Career':run.rival?'Race':'Solo';
   // The regular results screen has already added the red-light penalty.
   const penalty=d||run.mission?run.hits*3+run.reds*5+(run.arrival?.penalty||0):0;
   let seconds=run.time+penalty,trace='';
   if(daily||cup){
     const raw=ghostTape.encode(run),tape=ghostTape.decode(raw,r.length);
     if(tape){seconds=tape.total;trace=raw}
   }
   const cs=arcade?arcade.drive:Math.round(seconds*100);
   const clock=raceTime(d&&!crew?cs/100+.00001:seconds);
   const score=arcade?.score;
   const metric=arcade?score.toLocaleString('en-IN')+' pts':clock;
   const facts=arcade?[['Gates',run.arcade.hits+'/12'],['Perfect',run.arcade.perfect],['Time',clock]]:
     [['Peak speed',Number.isFinite(run.peak)?Math.round(run.peak)+' km/h':null],['Overtakes',run.passes],['Contacts',run.hits]];
   const [sky,accent,ink]=cityArt[r.city];
   return {clock,cs,score,metric,label,trace,sky,accent,ink,daily,cup,crew,
     name:car.name,art:car.sprite||car.id,city:r.city,road:r.name,
     start:r.stops[0],end:r.stops.at(-1),distance:(r.length/1000).toFixed(2)+' km',
     facts:facts.filter(([,v])=>typeof v==='string'||Number.isFinite(v))}
 }
 function challenge(run,card){
   // Do not retain the current query, fragment, account or invitation fields.
   const base=new URL(location.href);
   if(!/^https?:$/.test(base.protocol))return {};
   const u=new URL(base.origin);u.pathname=base.pathname;
   const d=run.daily,r=run.route;
   if(card.daily){
     // Reuse the game's daily key and current finish, never a received ghost.
     const original=new URL(commute.invite());
     if(original.searchParams.get('daily')!==d.key||Number(original.searchParams.get('beat'))!==card.cs)return {};
     u.searchParams.set('daily',d.key);u.searchParams.set('beat',card.cs);
     const link=u.href;
     if(card.trace&&original.hash==='#ghost='+card.trace)u.hash='ghost='+card.trace;
     return {link,ghost:u.hash?u.href:null}
   }
   if(card.cup){
     const values=[0,0,0],traces=['','',''];
     values[d.k]=card.cs;traces[d.k]=card.trace;
     u.search=new URLSearchParams({play:'cup',week:d.week});
     u.hash='times='+values.join('.');
     const link=u.href;
     if(card.trace&&card.trace.length<=3300)u.hash+='&runs='+traces.join('.');
     return {link,ghost:u.href===link?null:u.href}
   }
   if(card.crew){
     const code=ghostTape.encodeCrew(run,{track:d.i,car:d.car,hour:d.hour,rain:d.rain,reverse:d.reverse});
     if(!ghostTape.decodeCrew(code))return {};
     u.search='?play=crew';u.hash='lap='+code;
     return {ghost:u.href}
   }
   if(card.score!=null){
     const a=new URL(gateRush.shareURL(d,card.score));
     u.search=new URLSearchParams({play:'arcade',city:a.searchParams.get('city'),car:run.car.id,score:card.score});
     return {link:u.href}
   }
   if(d)return {};
   // A story drive or normal race has a playable setup, not a ghost tape.
   const cfg=new URLSearchParams(new URL(setupUrl()).hash.slice(1));
   const options=new URLSearchParams({route:r.id,from:r.from,to:r.to,car:run.car.id,km:r.longDrive?'long':'sprint'});
   for(const key of ['hour','job','tune','drive','traffic','light','view','rain','bots','opponent']){
     if(cfg.has(key))options.set(key,cfg.get(key))
   }
   if(r.reverse)options.set('reverse',1);
   u.hash=options;return {link:u.href,setup:true}
 }
 function paint(canvas,card,sky,car){
   canvas.width=1080;canvas.height=1350;
   const c=canvas.getContext('2d',{alpha:false});
   const white='#f7faff',muted='#bfd0e0',dark='#07121e',accent=card.accent;
   function block(x,y,w,h,colour){c.fillStyle=colour;c.fillRect(x,y,w,h)}
   function text(s,x,y,size,width,colour=white,font='Body',align='left'){
     c.font='700 '+size+'px '+font+', Arial, sans-serif';
     c.fillStyle=colour;c.textAlign=align;c.fillText(String(s),x,y,width)
   }
   function dot(x,y,r,colour){
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=colour;c.fill()
   }
   block(0,0,1080,1350,dark);
   const backdrop=c.createLinearGradient(0,0,1080,780);
   backdrop.addColorStop(0,card.ink);backdrop.addColorStop(1,'#526887');
   block(0,0,1080,840,backdrop);
   if(sky){
     const scale=Math.max(1080/sky.width,820/sky.height);
     c.globalAlpha=.82;c.drawImage(sky,(1080-sky.width*scale)/2,0,sky.width*scale,sky.height*scale);c.globalAlpha=1
   }
   const fade=c.createLinearGradient(0,0,0,830);
   for(const [stop,col] of [[0,'#04101aec'],[.35,'#04101a99'],[.62,'#04101a18'],[1,dark]])fade.addColorStop(stop,col);
   block(0,0,1080,841,fade);
   for(let k=0;k<3;k++){
     c.save();c.translate(63+k*25,52);c.transform(1,0,-.32,1,0,0);
     block(0,0,15,38,accent);c.restore()
   }
   text('HIGHWAY RUSH',142,90,48,460,white,'Race');
   text(card.label.toUpperCase(),1020,88,31,440,accent,'Cond','right');
   block(60,120,960,2,'#ffffff4d');
   text(card.metric,53,329,204,960,white,'Race');
   text(card.city.toUpperCase()+'   /   '+card.distance,64,392,39,941,accent,'Body');
   // Draw product art on the street horizon with a grounded contact shadow.
   if(car){
     const scale=Math.min(948/car.width,421/car.height),w=scale*car.width,h=scale*car.height;
     c.save();c.translate(540,791);c.scale(1,.14);
     const s=c.createRadialGradient(0,0,10,0,0,510);
     s.addColorStop(0,'#000000ef');s.addColorStop(1,'#00000000');
     block(-510,-510,1020,1020,s);c.restore();
     c.drawImage(car,(1080-w)/2,835-h,w,h)
   }else text(card.name.toUpperCase(),60,685,124,950,white,'Race');
   text(card.name,60,912,58,950,white,'Cond');
   text(card.road,60,969,37,950,muted);
   block(75,1024,930,5,'#556270');
   dot(75,1026,14,accent);dot(75,1026,6,dark);
   for(let j=0;j<4;j++)for(let k=0;k<4;k++)if((j+k)%2===0)block(983+j*9,1008+k*9,9,9,white);
   text(card.start,60,1095,33,453);text(card.end,1020,1095,33,453,white,'Body','right');
   block(60,1145,960,2,'#ffffff40');
   const width=960/Math.max(1,card.facts.length);
   card.facts.forEach(([title,value],i)=>{
     const x=60+i*width;text(title.toUpperCase(),x,1212,25,width-16,muted);
     text(value,x,1285,62,width-12,accent,'Cond')
   });
   block(0,1338,1080,12,accent)
 }
 function art(name){
   return new Promise(resolve=>{
     if(!/^[a-z0-9-]+$/.test(name))return resolve(null);
     const img=new Image();
     img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src='art/'+name+'.webp'
   })
 }
 async function prepare(box,run){
   const el=selector=>box.querySelector(selector);
   const status=el('output'),canvas=el('canvas');
   try{
     const card=summary(run);
     if(!card)throw Error();
     let links={};
     try{links=challenge(run,card)}catch{}
     const check=el('input'),copy=el('.copy99'),share=el('.share99'),save=el('.save99'),manual=el('textarea');
     const url=()=>check.checked?links.ghost:links.link;
     check.checked=false;check.parentElement.hidden=!links.ghost;
     copy.hidden=!links.link;
     function update(){
       manual.hidden=true;copy.hidden=!url();
       copy.textContent=check.checked?'Copy ghost link':links.setup?'Copy setup link':'Copy challenge';
       status.textContent=check.checked?'The link includes your driving line, speed and time.':
        links.setup?'The link opens the same drive settings.':links.link?'The link shares your result and this challenge.':'Only the card will be shared.'
     }
     check.onchange=update;
     copy.onclick=async()=>{
       const value=url();if(!value)return;
       try{await navigator.clipboard.writeText(value);status.textContent='Link copied.'}
       catch{manual.hidden=false;manual.value=value;manual.focus();manual.select();status.textContent='Copy the selected link.'}
     };
     const [sky,car]=await Promise.all([art(card.sky),art(card.art)]);
     if(!box.isConnected)return;
     paint(canvas,card,sky,car);canvas.hidden=false;
     canvas.setAttribute('aria-label',card.road+' · '+card.name+' · '+card.metric);
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(!blob||!box.isConnected)throw Error();
     const name='highway-rush-'+card.city.toLowerCase()+'.png';
     save.onclick=()=>{
       const anchor=document.createElement('a'),href=URL.createObjectURL(blob);
       anchor.href=href;anchor.download=name;anchor.click();
       setTimeout(()=>URL.revokeObjectURL(href),30000);
       status.textContent='PNG download requested.'
     };
     save.hidden=false;update();
     if(typeof File==='function'&&navigator.share&&navigator.canShare){
       const files=[new File([blob],name,{type:'image/png'})];
       let usable=false;
       try{usable=navigator.canShare({files})}catch{}
       if(usable){
         share.hidden=false;
         share.onclick=async()=>{
           const link=url();
           const data={files,title:'Highway Rush',text:card.road+' · '+card.name+' · '+card.metric};
           if(link)data.url=link;
           try{await navigator.share(data);status.textContent='Shared.'}
           catch(e){status.textContent=e.name==='AbortError'?'Sharing cancelled.':'Save the image and copy the link separately.'}
         }
       }
     }
   }catch{
     if(box.isConnected)status.textContent='Card unavailable. Your race result is unchanged.'
   }
 }
 function mount(run,panel){
   if(!eligible(run,panel)||typeof document==='undefined')return;
   const root=document.querySelector?.('#modalInner');
   if(!root||root.querySelector('.card99'))return;
   const score=root.querySelector('.rushReel')||root.querySelector('.bigtime,.cupFinish,.arRecap,.festResult,.finish60');
   if(!score)return;
   const box=document.createElement('details');
   box.className='card99';
   box.innerHTML='<summary>Share race card</summary><canvas hidden role="img"></canvas>'+
    '<label hidden><input type="checkbox"> Include my ghost in the link</label>'+
    '<div><button type="button" class="share99" hidden>Share card</button><button type="button" class="save99" hidden>Save PNG</button><button type="button" class="copy99" hidden>Copy challenge</button></div>'+
    '<textarea readonly hidden aria-label="Race link"></textarea><output role="status">Preparing your card…</output>';
   box.addEventListener('click',e=>e.stopPropagation());
   box.addEventListener('toggle',()=>{if(box.open&&!box.dataset.ready){box.dataset.ready='1';void prepare(box,run)}});
   score.after(box)
 }
 return {mount}
})();

;
/* india100.js */
'use strict';
// One destination per city, with a new itinerary every Monday in India.
// The pin is the actual departure picker pin. Only the parking handler awards it.
const india100=(()=>{
 const key='india100',week=()=>events60.weekAt(),mod=(n,k)=>(n%k+k)%k;
 const code=['BLR','CCU','DEL','BOM','HYD','MAA','PNQ'];
 function target(w,i){return {zone:mod(w+i+Math.floor(w/6),2),pin:3+mod(w+i*5,6)}}
 function history(){
   const raw=storage.get(key,{}),rows={};
   for(const id of Object.keys(raw||{}).filter(x=>/^-?\d{1,6}$/.test(x)).sort((a,b)=>a-b).slice(-52)){
     const m=raw[id];if(Number.isInteger(m)&&m>0&&m<=127)rows[id]=m
   }
   return rows
 }
 const tally=mask=>code.reduce((n,_,i)=>n+!!(mask&(1<<i)),0);
 function visit(s,j){
   const w=week(),rows=history(),i=s.i;
   if(!Number.isInteger(i)||i<0||i>=7)return '';
   const p=target(w,i),bit=1<<i;
   if(s.zone!==p.zone||j!==p.pin||(rows[w]&bit))return '';
   rows[w]=(rows[w]||0)|bit;
   const old=Object.keys(rows).sort((a,b)=>a-b);
   while(old.length>52)delete rows[old.shift()];
   storage.set(key,rows);
   const n=tally(rows[w]);
   return n===7?'India After Hours · Tour complete!':code[i]+' · '+n+'/7 cities · Pause for next stop'
 }
 function status(){return tally(history()[week()])+'/7 cities'}
 function plan(){
   const w=week(),mask=history()[w]||0;
   return roam58.cities().map((city,i)=>{
    const t=target(w,i),s=roam58.create(i,t.zone);
    return {...t,i,city,district:s.p.name,stop:s.stops[t.pin].name,done:!!(mask&(1<<i))}
   })
 }
 function open(){
   if(mode!=='home')return;
   const p=plan(),wins=Object.values(history()).filter(m=>m===127).length,d=driverProfile.read();
   const c=night98.cabinet(),season=season97.standings(week(),events60.read());
   panel='india100';
   const next=p.find(x=>!x.done);
   sheet('India After Hours','<section class="hub100">'+
    '<div class="mast100"><div class="id100"><b>RUSH / 100</b><span>Lv '+d.lv+' · '+c.won+' badges · '+(typeof rushCloud!=='undefined'?'Account':'Guest')+'</span></div>'+
    '<h4>'+(next?'Seven city tour':'Tour complete')+'</h4><div class="legs100">'+p.map(x=>'<i class="'+(x.done?'won':'')+'">'+code[x.i]+'</i>').join('')+'</div>'+
    '<p>'+status()+' · '+wins+' completed tour'+(wins===1?'':'s')+' in the last 52 entries</p></div>'+
    '<p>Park at one marked stop per city in any order. Follow the blue arrows and stop in the green ring. Pause to switch cities. New stops every Monday at midnight IST.</p>'+
    (next?btn('tour100-'+next.i,'Next · '+next.city+' → '+next.stop,true):btn('night98','Race the night series',true))+
    '<div class="features100">'+[
      ['night98','Midnight Motor Club','3 night races'],
      ['season97','Championship',season.badge+' · '+season.score+' pts'],
      ['district94','Story districts','160 contracts'],
      ['budget95','₹15 lakh build','3-city challenge'],
      ['collection96','Test garage','15 cars · 75 setups'],
      ['lgWars','City Wars','Choose a team']
    ].map(([cmd,title,tag])=>'<button data-cmd="'+cmd+'"><b>'+title+'</b><small>'+tag+'</small></button>').join('')+'</div>'+
    '<h5>Pick a city</h5><div class="tour100">'+p.map(x=>'<button data-cmd="tour100-'+x.i+'"><b>'+x.city+'</b><small>'+x.district+' · '+x.stop+'</small><em>'+(x.done?'✓':'→')+'</em></button>').join('')+'</div>'+
    btn('driver','Driver profile & saves')+btn('backMenu','Main menu')+'</section>')
 }
 function action(cmd){
   if(cmd==='india100'&&mode==='paused'&&g?.roam){quit();welcome.show();open();return true}
   if(mode!=='home')return false;
   if(cmd==='india100'){open();return true}
   if(panel==='india100'&&/^tour100-[0-6]$/.test(cmd)){
    const t=plan()[+cmd.at(-1)];roam58.open(t.city,t.pin,t.zone);return true
   }
   return false
 }
 return {plan,open,visit,status,action,target,history}
})();

;
/* quick1000.js */
'use strict';
// These are game-map sections on the same routes as Race Mode. Keep daily
// scores and replays off the full-route and weekly City Cup records.
const quick1000=(()=>{
 const key='hr-quick-1000',ist=19800000,dayMs=86400000;
 const today=()=>Math.floor((Date.now()+ist)/dayMs);
 const stages=[
  [['nice',1,3],['east',3,6],['bridge',0,3],['airport',6,9],['double',1,3],['fly',1,3]],
  [['kol-howrah',0,2],['kol-north',1,3],['kol-saltlake',2,4],['kol-vip',0,2],['kol-howrah',2,5]],
  [['ring-del',2,5],['outer-del',1,3],['ring-del',4,7],['outer-del',4,6],['ring-del',0,2]]
 ];
 const models=['a4','bmw','octavia','macan','merc','a6','q5','cayenne'];
 const fmt=cs=>raceTime(cs/100+.00001);
 let ram=null;
 function read(day){
   let data=ram;
   if(!data)try{data=JSON.parse(localStorage.getItem(key))}catch{}
   const last=Number.isInteger(data?.day)?data.day:-1;
   const streak=last>=day-1&&Number.isSafeInteger(data?.streak)&&data.streak>0?data.streak:0;
   const bests=[0,1,2].map(i=>{
     const row=data?.bests?.[i];
     return last===day&&Number.isSafeInteger(row?.cs)&&row.cs>0&&row.cs<8640000
       ?{cs:row.cs,code:typeof row.code==='string'&&row.code.length<=12018?row.code:''}:null
   });
   return {last,streak,bests}
 }
 function stage(day,slot){
   const pool=stages[(day+slot)%3];
   const [id,from,to]=pool[(Math.floor(day/3)+slot)%pool.length];
   const i=routes.findIndex(r=>r.id===id),section={route:i,from,to};
   const route=runRoute(i,false,section);
   const car=cars.findIndex(c=>c.id===models[(day+slot*3)%models.length]);
   const lighting=(Math.floor(day/2)+slot)%3;
   const hour=[8,18,15][lighting],rain=Number(lighting===2);
   return {quick:true,key:new Date(day*dayMs).toISOString().slice(0,10),day,slot,route,section,i,car,map:0,hour,rain,
     target:Math.ceil(6+route.length/31),label:'Sprint '+(slot+1)+'/3'}
 }
 function pick(slot,day=today()){
   const {bests}=read(day);
   if(![0,1,2].includes(slot))slot=Math.max(0,bests.indexOf(null));
   const d=stage(day,slot),prior=bests[slot];
   if(prior){
     const tape=ghostTape.decode(prior.code,d.route.length);
     if(tape&&Math.round(tape.total*100)===prior.cs)d.tape=tape;
     d.target=prior.cs/100;d.label=d.tape?'Your ghost':'Your best'
   }
   return d
 }
 function sync(){
   const b=$('#quickPlay1000');if(!b)return;
   const day=today(),{bests,streak}=read(day);
   const count=bests.filter(Boolean).length,d=stage(day,count%3);
   b.querySelector('small').textContent=count===3?'✓ '+streak+'d streak':d.route.city+' · '+(count+1)+'/3';
   b.title='Quick Play · '+d.route.stops[0]+' → '+d.route.stops.at(-1)+' · '+cars[d.car].name+
     ' · '+(streak?streak+'-day streak':'Finish to start a streak')+' · New races at midnight IST';
   b.setAttribute('aria-label',b.title);
   b.dataset.done=String(count===3)
 }
 // The night run borrows the selected setup without altering the garage
 // or adding a weather-assisted time to any competitive record.
 function monsoon(){
   if(mode!=='home')return;
   const welcomeScreen=$('#welcome');
   if(welcomeScreen)welcomeScreen.hidden=true;
   const route=selectedRoute();
   const map=mapIndex();
   commute.goCup({monsoon:true,key:new Date(today()*dayMs).toISOString().slice(0,10),route,
     i:ri,car:ci,map:cars[ci].builds[map]?map:0,hour:21,rain:1,
     section:prefs.section,longDrive:!!prefs.longDrive,reverse:!!route.reverse})
 }
 // Rain Line observes resolved physics. Its distance, style score and toggle
 // belong to this drive only, separate from race times, XP and saved trips.
 const sectionMetres=80, style=[0,100,300,600], goal=sectionMetres*(style.length-1);
 function rainStep(run,prev){
   if(!run.daily?.monsoon||run.rainCruise||run.rainLineOff)return;
   const s=run.rainLine??={metres:0,best:0,points:0,hits:run.hits,reds:run.reds,resetUntil:0};
   if(s.metres===goal)return;
   // Match the integer speedometer at both edges of the band.
   const speed=Math.round(run.v);
   const fault=run.hits!==s.hits||run.wall?'Contact':run.reds!==s.reds?'Red light':
     speed<70?'Speed up':speed>100?'Ease off':'';
   s.hits=run.hits;s.reds=run.reds;
   if(fault){
     if(s.metres>0){s.resetUntil=run.time+1;s.reason=fault}
     s.metres=s.points=0;
     return
   }
   const travelled=Math.max(0,Math.min(run.dist,run.route.length)-prev);
   s.metres=Math.min(goal,s.metres+travelled);
   s.points=style[Math.floor(s.metres/sectionMetres)];
   s.best=Math.max(s.best,s.metres)
 }
 function rainHUD(run,tag){
   const s=run.rainLine;
   const won=s?.metres===goal;
   tag.hidden=!!run.rainLineOff&&!run.rainCruise;
   tag.classList.toggle('leading',!!won);
   if(tag.hidden)return;
   // Compact layouts hide the middle span. Keep both instructions and
   // progress in the two visible fields.
   const set=(part,value)=>{
     const el=$('#position '+part);
     if(el.textContent!==value)el.textContent=value
   };
   if(run.rainCruise){
     set('strong','Cruise');
     set('span',run.rainLineOff?'Auto throttle':'Rain Line · '+goal+' m');
     set('b',window.matchMedia?.('(pointer:coarse)').matches?'Tap pedal to drive':'W to take over');
     return
   }
   const speed=Math.round(run.v),reset=s&&run.time<s.resetUntil;
   const hint=reset?s.reason+' · Reset':speed<70?'Speed up':speed>100?'Ease off':'70–100 km/h';
   set('strong',won?'Rain Line ✓':hint);
   set('span',won?'All three sections':'Rain Line · '+(s?.points||0)+' pts');
   set('b',won?s.points+' pts':reset||speed<70||speed>100?'70–100 km/h':Math.floor(s?.metres||0)+' / '+goal+' m')
 }
 function rainSummary(run,paused){
   if(run.rainLineOff)return paused?btn('rainLineToggle','Start Rain Line'):'';
   if(!paused&&!run.rainLine)return '';
   const best=run.rainLine?.best||0;
   const score=style[Math.floor(best/sectionMetres)];
   const title=best===goal?'Rain Line complete':'Rain Line · best streak';
   return '<section class="cleanRecap"><div><strong>'+title+'</strong><b>'+score+' pts</b></div>'+
     '<div>'+Math.floor(best)+' / '+goal+' m · Hold 70–100 km/h</div></section>'+
     (paused?'<p class="note">Take over from cruise. Each clean 80 m earns 100, then 200, then 300 points. Contact, a red light violation or leaving the speed band resets the streak.</p>'+
      btn('rainLineToggle','Turn off Rain Line for this drive'):'')
 }
 function wetFinish(run){
   panel='result';
   const seconds=run.time+run.hits*3+run.reds*5;
   sheet('Monsoon finish',
    '<div class="trioFinish"><p>'+run.route.city+' · '+run.car.name+'</p><strong>'+fmt(Math.round(seconds*100))+'</strong>'+
    '<p>'+run.route.stops[0]+' → '+run.route.stops.at(-1)+'</p></div>'+
    '<div class="trioBoard"><span>Distance<b>'+(run.dist/1000).toFixed(1)+' km</b></span><span>Top speed<b>'+Math.round(run.peak)+' km/h</b></span><span>Penalties<b>+'+(run.hits*3+run.reds*5)+'s</b></span></div>'+
    rainSummary(run,false)+
    '<p class="trioDetails">Night drive · 21:00 IST</p>'+
    btn('monsoonRetry',icon('flag')+' Drive again',true)+
    '<div class="trioActions">'+btn('monsoonTrio','Quick Play')+btn('monsoonHome','Main menu')+'</div>')
 }
 function startRace(slot){
   if(mode==='done'&&g?.daily?.quick)quit();
   if(mode!=='home')return;
   const next=pick(slot),welcomeScreen=$('#welcome');
   if(welcomeScreen)welcomeScreen.hidden=true;
   commute.goCup(next)
 }
 // Called once by the normal driver XP transaction. Completing all three
 // adds one level in total, with no extra bonus for repeating the same stage.
 function complete(run){
   if(run.quickScore)return run.quickScore;
   const d=run.daily;
   if(!d?.quick||run.dist<run.route.length||!(run.time>0))return null;
   const {day,slot}=d,{last,streak,bests}=read(day);
   const code=ghostTape.encode(run),tape=ghostTape.decode(code,d.route.length);
   const score=run.time+run.hits*3+run.reds*5+(run.arrival?.penalty||0);
   const cs=Math.round((tape?.total??score)*100),prior=bests[slot]?.cs||0;
   const record=!prior||cs<prior;
   if(record)bests[slot]={cs,code:tape?code:''};
   const count=bests.filter(Boolean).length,days=streak+Number(day>last);
   const bonus=prior||day<last?0:count===3?60:20;
   if(last<=day&&record){
     const data={day,streak:days,bests};
     try{localStorage.setItem(key,JSON.stringify(data));ram=null}catch{ram=data}
   }
   const next=count<3?bests.indexOf(null):(slot+1)%3;
   return run.quickScore={prior,cs,count,record,days,bests,bonus,next}
 }
 function finish(run){
   const d=run.daily,s=complete(run);
   if(!s){quit();welcome.show();return}
   const rollover=today()!==d.day,full=s.count===3;
   const next=rollover?pick():stage(d.day,s.next);
   const tomorrow=stage(today()+1,0);
   const carsToday=[0,1,2].map(slot=>{
     const city=stage(d.day,slot).route.city,row=s.bests[slot];
     return '<span'+(slot===d.slot?' class="current"':'')+'>'+city+'<b>'+(row?fmt(row.cs):'—')+'</b></span>'
   }).join('');
   const penalty=run.hits*3+run.reds*5;
   const change=s.prior&&s.record?' · '+((s.prior-s.cs)/100).toFixed(2)+'s faster':'';
   const total=full?'Combined best '+fmt(s.bests.reduce((n,r)=>n+r.cs,0)):'Finish all three for 100 bonus XP';
   const reward=s.bonus?' · '+s.bonus+' bonus XP included':'';
   panel='result';
   sheet(rollover?'Sprint complete':s.record&&s.prior?'Personal best':full?'Daily trio complete':'Sprint '+(d.slot+1)+' of 3',
    '<div class="trioFinish"><p>'+d.route.stops[0]+' → '+d.route.stops.at(-1)+'</p><strong>'+fmt(s.cs)+'</strong>'+
    '<p>'+cars[d.car].name+' · '+(penalty?'Includes '+penalty+'s penalty':'Clean finish')+change+'</p></div>'+
    '<div class="trioBoard">'+carsToday+'</div>'+
    '<p class="trioDetails">'+s.days+'-day streak · '+total+reward+'</p>'+
    btn('trioNext',icon('flag')+(rollover?'Today · ':full?'Replay · ':'Next · ')+next.route.city,true)+
    '<div class="trioActions">'+(!rollover?btn('trioRetry',s.bests[d.slot].code?'Race my ghost':'Retry'):'')+btn('trioHome','Main menu')+'</div>'+
    '<p class="trioDetails">Tomorrow · '+tomorrow.route.city+' in a '+cars[tomorrow.car].name+' · Midnight IST'+
     (ram?' · Times saved for this session':'')+'</p>')
 }
 function action(cmd){
   if(cmd==='rainLineToggle'){
     if(mode==='paused'&&panel==='pause'&&g?.daily?.monsoon){
       g.rainLineOff=!g.rainLineOff;
       delete g.rainLine;
       openPage('pause')
     }
     return true
   }
   if(['monsoonRetry','monsoonHome','monsoonTrio'].includes(cmd)){
     if(mode==='done'&&g?.daily?.monsoon){
       if(cmd==='monsoonRetry')start();
       else{quit();if(cmd==='monsoonTrio')startRace();else welcome.show(true)}
     }
     return true
   }
   if(!['trioNext','trioRetry','trioHome'].includes(cmd))return false;
   if(mode!=='done'||!g?.daily?.quick||!g.quickScore)return true;
   if(cmd==='trioHome'){quit();welcome.show(true);return true}
   const slot=cmd==='trioRetry'?g.daily.slot:g.quickScore.next;
   startRace(g.daily.day===today()?slot:undefined);
   return true
 }
 return {startRace,pick,complete,finish,sync,action,today,monsoon,wetFinish,rainStep,rainHUD,rainSummary}
})();
