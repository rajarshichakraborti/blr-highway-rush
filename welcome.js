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
