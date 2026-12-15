'use strict';

// Handling is a personal control. Shared races and ranked runs decide
// separately whether the assist applies.
function selectedAssist(){return welcome.assisted()}
function setAssist(value){welcome.setAssisted(value)}

const welcome=(()=>{
 let screen,backButton,assist;
 const preferences={
  handling:[['easy','Easy'],['standard','Standard']],
  traffic:[['empty','Clear'],['light','Light'],['normal','Regular'],['live','Adaptive'],['jam','Jam']],
  weather:[['clock','Auto'],['dusk','Sunset'],['day','Day'],['night','Night'],['rain','Monsoon']]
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
  return '<button type="button" data-launch="'+action+'" aria-label="'+label+'" aria-describedby="start-'+action+'">'+symbol+
   '<span><strong>'+label+'</strong><small id="start-'+action+'">'+caption+'</small></span>'+icon('next')+'</button>'
 }
 function draw(){
  const road=routes.find(r=>r.id==='east');
  const garageIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20V8l10-5 10 5v12M6 19v-4l1.6-4.2h8.8L18 15v4H6zm0-4h12M7 20v1m10-1v1"/></svg>';
  const locateIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg>';
  return '<div class="startStage">'+
   '<div class="startTools">'+
     '<div class="startMark"><i class="stripes"></i>Bengaluru<span lang="kn">ಬೆಂಗಳೂರು</span></div>'+
     '<nav aria-label="Game options">'+
       '<button data-launch="daily" aria-label="Daily challenge">'+icon('timer')+'Daily<span> challenge</span></button>'+
       '<button data-cmd="radio" title="Choose music" aria-label="Choose music">'+icon('radioIcon')+'<span>Radio</span></button>'+
       '<button data-cmd="help" aria-label="How to play" title="How to play">'+icon('gamepad')+'<span>How to play</span></button>'+
       '<button data-cmd="audio" aria-label="Sound"></button>'+
     '</nav>'+
   '</div>'+
   '<h1 id="startTitle" aria-label="BLR Highway Rush"><span>BLR</span> <span>Highway</span> <span>Rush</span></h1>'+
   '<div class="startMotor"><div><img alt="" draggable="false" fetchpriority="high"></div></div>'+
   '<section class="startRun" aria-label="Quick drive setup">'+
     '<button id="quickDrive" data-launch="quick" aria-label="Quick drive" aria-describedby="quickRoute" aria-keyshortcuts="Enter">'+icon('flag')+
       '<span><strong>Quick drive</strong><small id="quickRoute">'+road.stops[0]+' → '+road.stops.at(-1)+' · '+kmLabel(road.km)+'</small></span>'+
       '<svg viewBox="0 0 26 24" aria-hidden="true"><path d="M4 5l7 7-7 7m10-14 7 7-7 7" stroke-width="3"/></svg>'+
     '</button>'+
     '<div class="startOptions">'+choice('handling','Handling')+choice('traffic','Traffic')+choice('weather','Weather')+'</div>'+
   '</section>'+
   '<section class="startModes" aria-label="More ways to play">'+
      tile('jobs',icon('timer'),'Missions',errands.length+' timed challenges')+
      tile('nearby',locateIcon,'Use my location','Weather & nearby routes')+
      tile('garage',garageIcon,'Garage',cars.length+' cars · '+routes.length+' routes · Darshini')+
   '</section>'+
  '</div>'
 }
 function show(focus=false){
  if(mode!=='home'||modal.open)return;
  const car=cars[ci],hero=screen.querySelector('.startMotor img');
  hero.src='art/'+(car.sprite||car.id)+'.webp';
  hero.alt=car.year+' '+car.name+' '+car.engine;
  const quick=storage.get('quickDrive',{});
  for(const name of ['traffic','weather']){
   const input=screen.querySelector('[name='+name+']');
   input.value=preferences[name].some(([id])=>id===quick[name])?quick[name]:name==='traffic'?'live':'clock'
  }
  screen.querySelector('#quickHandling').value=assisted()?'easy':'standard';
  $('#home').hidden=true;
  sound.sync();
  screen.hidden=false;
  if(typeof timeLog!=='undefined')timeLog.welcome(screen);
  paintTime();
  screen.scrollTop=0;
  if(focus)screen.querySelector('#quickDrive').focus({preventScroll:true})
 }
 function paintTime(){
  if(!screen||screen.hidden)return;
  const weather=$('#quickWeather').value,now=new Date(),h=now.getHours();
  const clock=String(h).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  const tag=$('#dayLabel');
  if(tag)tag.textContent=weather==='clock'?'Sky · '+clock:'Sky';
  screen.dataset.sky=weather==='clock'?(h>=19||h<6?'night':h>=17||h===6?'dusk':'day'):weather
 }
 function garage(){
  screen.hidden=true;
  $('#home').hidden=false;
  revealCar();
  backButton.focus({preventScroll:true})
 }
 function launch(action){
  if(mode!=='home'||modal.open||screen.hidden)return;
  garage();
  if(action==='quick'){
   const weather=$('#quickWeather').value;
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo',
    density:$('#quickTraffic').value,hour:-1,clockZone:'device',light:weather==='rain'?'day':weather,rain:Number(weather==='rain')});
   storage.set('prefs',prefs);
   showRoute(routes.findIndex(r=>r.id==='east'));
   command('start')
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
  if(event.code==='ArrowLeft'||event.code==='ArrowRight')event.stopImmediatePropagation();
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
   paintTime();
   if(event.target.name==='handling')setAssisted(event.target.value==='easy');
   else storage.set('quickDrive',{traffic:$('#quickTraffic').value,weather:$('#quickWeather').value})
  });
  window.addEventListener('keydown',keydown,true);
  window.addEventListener('hashchange',()=>{
   if(!screen.hidden&&/ghost=|daily=/.test(window.location.hash))garage()
  });
  const refresh=()=>{if(!document.hidden&&mode==='home')paintTime()};
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  if(typeof window.setInterval==='function')window.setInterval(refresh,10000);
  const url=new URL(window.location.href);
  if(!fromSetup&&!['play','car','fm','sponsor','room','daily','race'].some(key=>url.searchParams.has(key))
   &&!/ghost=|daily=|route=/.test(url.hash))show()
 }
 return {boot,assisted,setAssisted}
})();
