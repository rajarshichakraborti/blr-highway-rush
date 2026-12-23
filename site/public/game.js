'use strict';
if(typeof rushPagesMoved!=='undefined'&&rushPagesMoved)throw new Error('Continuing to secure sign-in');
const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const storage=typeof rushCloud!=='undefined'?rushCloud.storage:typeof device64!=="undefined"?device64:{get(k,d){try{return JSON.parse(localStorage.getItem('blrhr1-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('blrhr1-'+k,JSON.stringify(k==='prefs'&&typeof cityStories!=='undefined'?cityStories.saved(v):v))}catch{}}};
// Keep personal controls independent of shared setups and race restores.
// All entry points use the detailed car and road. GPU fallback is automatic.
const visualStyle='3d';
let hudStyle=storage.get('hudStyle','immersive');
if(!['full','immersive'].includes(hudStyle))hudStyle='full';
let steeringFeel=storage.get('steeringFeel','responsive');
if(!['classic','responsive','quick'].includes(steeringFeel))steeringFeel='responsive';
const storedPrefs=storage.get('prefs',{});
const prefs={weatherMode:'live',clockZone:'IST',drive:1,view:'chase',light:'clock',density:'live',autoGas:0,rain:0,opponent:'club',longDrive:false,hour:-1,job:null,tuner:'catalogue',...storedPrefs};
// Default existing automatic weather to the selected city's actual clock.
if(!Object.hasOwn(storedPrefs,'weatherMode')){
 prefs.weatherMode=prefs.hour<0&&prefs.light==='clock'&&!prefs.rain&&prefs.weatherCycle!=='on'?'live':'manual';
 if(prefs.weatherMode==='live')prefs.clockZone='IST';
 storage.set('prefs',prefs)
}
// A shared race or a resumed trip must never change another driver's default.
Object.defineProperty(prefs,'carLook',{value:'detail',enumerable:false});
if(!('hour' in storedPrefs)){
 if(prefs.light==='route')prefs.light='clock';
 if(prefs.density==='normal')prefs.density='live';
 if(storage.get('dealerPref',true)===false)prefs.tuner='sport';
 storage.set('prefs',prefs)
}
let ci=clamp(storage.get('car',0),0,cars.length-1),ri=clamp(storage.get('route',16),0,routes.length-1),tune=clamp(Number(storage.get('stage',1))||0,0,2);
let dealerPref=storage.get('dealerPref',false);
const records=storage.get('records',{}),modal=$('#modal');
let mode='home',panel='',g=null,frame=0,previous=0;
const sound={
 enabled:storage.get('sound',true),ctx:null,pack:typeof engineRoom!=='undefined'?engineRoom.selected():'factory',
 init(){
   if(!this.enabled)return;
   if(!this.ctx){
     const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
     try{this.ctx=new Audio()}catch{return}
     const c=this.ctx;this.master=c.createGain();this.master.gain.value=.26;this.master.connect(c.destination);
     this.motor=createDriveAudio(c,this.master);
   }
   if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
   this.master.gain.value=.26;
 },
 tick(freq=660,len=.065,type='sine',vol=.24,end=freq){
   if(!this.enabled||!this.ctx)return;
   const c=this.ctx,t=c.currentTime,o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,t+len);
   v.gain.value=vol;v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v);v.connect(this.master);o.start(t);o.stop(t+len);
 },
 drive(){
   if(!this.motor)return;
   if(!this.enabled||mode!=='drive'){this.motor.stop();return}
   this.motor.update(g,!!(held('gas')||prefs.autoGas&&g.time||g.boost),!!prefs.rain,driveModes[prefs.drive],this.pack,prefs.view==='cockpit')
 },
 toggle(){this.enabled=!this.enabled;storage.set('sound',this.enabled);if(this.enabled){this.init();this.tick(840,.15)}else if(this.ctx){this.master.gain.value=0;this.motor?.stop()}this.sync()},
 sync(){for(let el of $$('[data-cmd=audio]')){el.innerHTML=icon(this.enabled?'sound':'mute');el.title=this.enabled?'Mute engine & traffic':'Enable engine & traffic';el.setAttribute('aria-label',el.title)}}
};
const images={};
function art(k){if(!images[k]){const im=new Image();im.onload=()=>{if(g)g.repaint=true};im.src='art/'+k+'.webp';images[k]=im}return images[k]}
function buildCars(){
 $('#cars').innerHTML=cars.map((c,i)=>'<button class="car" data-car="'+i+'" aria-label="'+c.year+' '+c.name+(c.tile?' '+c.engine:'')+'"><img src="art/'+(c.sprite||c.id)+'.webp" draggable="false" alt=""><span>'+(c.tile||c.name)+'<small'+(c.name==='Audi Q7'?' class=showyear':'')+'>'+c.year+'</small></span><div class="tick">'+icon('check')+'</div><span class="careerStatus"></span></button>').join('');
}
function showCar(i,animate=false){
 ci=(i+cars.length)%cars.length;const c=cars[ci],perf=specs(c,tune?mapIndex():0);
 $('#variant').textContent=c.year+' / '+c.engine+(tune?' / '+(perf.map.kind==='wolf'?'Wolf':perf.map.brand==='BR-Performance'?'BR':perf.map.brand==='Motortech'?'MT':perf.map.brand)+(['wolf','code6'].includes(perf.map.kind)||perf.map.kind==='catalogue'&&c.na?' sim':''):'');
 $('#name').textContent=c.name;$('#name').classList.toggle('long',c.name.length>8);
 $('#price').textContent='OLX ₹'+c.price+' L';$('#km').textContent=c.km.toLocaleString('en-IN')+' km';
 const car=$('#heroCar');car.src='art/'+(c.sprite||c.id)+'.webp';car.classList.toggle('tall',c.id==='cayenne'||c.id==='macan'||c.id.startsWith('compass'));car.alt=c.year+' '+c.name+(c.tile?' '+c.engine:'');art((c.sprite||c.id)+'-r');
 if(animate){car.classList.remove('swap');void car.offsetWidth;car.classList.add('swap')}
 $('#index').innerHTML='<b>'+fmt(ci+1)+'</b> / '+fmt(cars.length);
 $('#performance').innerHTML=[['Top speed',perf.top,290,'km/h'],['Power',perf.hp,341,perf.map.unit],['Torque',perf.nm,740,'Nm']].map(([n,v,max,u])=>'<div class="stat"><span>'+n+'</span><div class="meter"><i style="width:'+Math.min(100,100*v/max)+'%"></i></div><b>'+v+' '+u+'</b></div>').join('');
 for(let el of $$('[data-tune]'))el.setAttribute('aria-pressed',+el.dataset.tune===tune);
 for(let el of $$('.car'))el.setAttribute('aria-pressed',+el.dataset.car===ci);
 revealCar(animate);storage.set('car',ci);storage.set('stage',tune);if(typeof career!=='undefined')career.refresh();
 if(typeof driverProfile!=='undefined')driverProfile.sync()
}
function revealCar(smooth=false){
 const rail=$('#cars'),cell=rail.children[ci];if(!cell||!rail.clientWidth)return;
 const count=+getComputedStyle(rail).getPropertyValue('--count'),stride=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
 const left=ci*stride,right=left+cell.offsetWidth;
 if(left<rail.scrollLeft-2||right>rail.scrollLeft+rail.clientWidth+2)
 rail.scrollTo({left:clamp(ci-Math.floor((count-1)/2),0,cars.length-count)*stride,behavior:smooth?'smooth':'instant'});
}
function routePhoto(r){
 if(r.city==='Kolkata')return 'kolkata-city';
 if(r.id==='sapa')return 'mysuru';
 if(r.id==='airport')return r.reverse?'arrivals':'departures';
 if(r.id==='hebbal')return 'arrivals';
 return ''
}
function scene(i){
 const r=routes[i],image=routePhoto(r);
 if(image)return '<div class="scene" style="background-image:url(art/'+image+'.webp)"></div>';
 if(r.urban){
  const wet=prefs.rain||isNight(r);
  return '<div class="scene" style="background-image:url(art/'+(wet?'monsoon':'canopy')+'.webp);background-position:center '+(wet?44:56)+'%"></div>'
 }
 return '<div class="scene" style="background-image:url(art/'+skyName(r)+'.webp);background-position:'+(r.group===4?'80%':'52%')+' center"></div>'}
function showRoute(i){
 ri=i;const r=selectedRoute(i);document.title='Highway Rush · '+r.city;art(skyName(r));$('#setting').classList.toggle('delhi',r.group===4);$('#setting').classList.toggle('moon',isNight(r));
 const backdrop=routePhoto(r);
 $('#setting').style.backgroundImage=backdrop?'url(art/'+backdrop+'.webp)':'';
 $('#route').innerHTML=(backdrop?'<div class="scene" style="background-image:url(art/'+backdrop+'.webp)"></div>':scene(i))+'<span class="routeText"><strong>'+r.name+'</strong><small>'+(prefs.density==='jam'?'Traffic jam':r.reverse?directionLabel(r,true):r.custom?'Custom':prefs.longDrive?r.city:prefs.opponent==='solo'?'Solo':prefs.opponent==='pro'?'Pro rival':prefs.bots>1?prefs.bots+' AI rivals':'Club rival')+' &nbsp; • &nbsp; '+kmLabel(r.length/1000)+'</small></span><span class="mapCta">'+icon('mapIcon')+'Maps</span>';
 $('#route').setAttribute('aria-label','Route maps, '+r.name+', '+r.city);storage.set('route',i);syncTools();
 $('#raceoptions .primary').innerHTML=icon('flag')+(prefs.longDrive?'Start drive':prefs.opponent==='solo'?'Solo sprint':'Start race');
 annotateJobRoute(r);watchGarage(r);if(typeof cityWeather!=='undefined')cityWeather.syncHome(r);
 if(typeof career!=='undefined')career.refresh();
 const old=$('#continueTrip');if(old)old.remove();
 const saved=savedTrip();
 if(saved){
  const b=document.createElement('button');b.id='continueTrip';b.dataset.cmd='continue';
  b.textContent='Resume · '+routes.find(r=>r.id===saved.id).name+' · '+kmLabel(saved.dist/1000);$('#home').append(b)
 }
}
const btn=(cmd,label,primary=false)=>'<button class="'+(primary?'primary':'secondary')+'" data-cmd="'+cmd+'">'+label+'</button>';
function sheet(title,html,close=true){
 // Re-rendering an active preference should not jump back to the beginning.
 const updating=modal.open&&panel==='settings'&&modal.dataset.panel===panel;
 const scroll=updating?modal.scrollTop:0;
 const active=updating&&document.activeElement?.closest?.('#modal button');
 const pref=active?.dataset?.pref,cmd=active?.dataset?.cmd;
 modal.dataset.panel=panel;
 if(mode==='done'&&g&&['result','cupResult','festivalResult','arcadeResult','tharResult'].includes(panel)&&typeof driverProfile!=='undefined')html=driverProfile.result(g)+html;
 $('#modalInner').innerHTML='<div class="sheet-head"><h3 id="modalTitle">'+title+'</h3>'+(close?'<button class="close" aria-label="Close" data-cmd="close">'+icon('close')+'</button>':'')+'</div>'+html;
 if(!modal.open)modal.showModal();
 if(updating&&(pref||cmd)){
  const replacement=Array.from(modal.querySelectorAll('button')).find(b=>pref?b.dataset.pref===pref&&b.getAttribute('aria-pressed')==='true':b.dataset.cmd===cmd);
  replacement?.focus({preventScroll:true})
 }
 modal.scrollTop=scroll;
 if(mode==='done'&&typeof rushHighlights!=='undefined')rushHighlights.mount(g,panel)
 if(mode==='done'&&typeof highlight99!=='undefined')highlight99.mount(g,panel)
}
function openPage(p){
 panel=p;
 if(p==='daily')return commute.open();
 if(p==='jobs')return openJobs();
 if(p==='activity')return activity.open();
 if(p==='sponsor')return sponsorSheet();
 if(p==='tuning')return tuningSheet();
 if(p==='routes')return routePicker();
 if(p==='stops'||p==='map')return stopSheet();
 if(p==='settings')return settingsSheet();
 if(p==='radio')return radioSheet();
 if(p==='help'){
  const touch=window.matchMedia?.('(pointer: coarse)').matches;
  const keys=(a,b)=>'<div class="lineItem"><span>'+a+'</span><strong>'+b+'</strong></div>';
  sheet('How to play','<div class="region">First drive</div>'+
    '<p>Tap <b>Quick Play</b> for three daily sprints with loaner cars. Race all three for 100 bonus XP. For your own car, choose a city and tap <b>Quick drive</b>. Your first target is 100 metres without a bump or a red light.</p>'+
    keys('Accelerate',touch?'Hold the right pedal':'Hold W or ↑')+
    keys('Steer',touch?'Drag the wheel or tilt':'A / D or ← / →')+
    keys('Brake',touch?'Brake pedal':'S or ↓')+
    keys('Boost',touch?'Hold Speed mode':'Space or Shift')+
    keys('Camera',touch?'Camera icon':'C')+keys('Horn',touch?'Horn button':'H')+
    (touch?'':keys('Pause','P or Esc')+keys('Paddles','Q / E')+keys('Repairs near a station','F'))+
    '<p>Easy handling helps you slow for traffic, bends and red lights. Boost overrides the assist. Release boost above 22 km/h to recharge.</p>'+
    '<details open><summary>Quick Drive and solo sprints</summary><p>Tap Nitro twice while the cyan strip is lit, or double-tap Space. Above 43 km/h, turn and tap the brake, then straighten to collect charge. Take a clear lime ramp at 54 km/h or faster for a jump. Land for 18% charge.</p><p>Press Y to switch the chase mirror or change it in Settings.</p></details>'+
    '<details><summary>Races and rewards</summary><p>In Gate Rush, tap the accelerator once. Pass a cyan gate and tap Boost or Space when Perfect appears. Brake as you turn and straighten to finish a drift.</p><p>Try Story for deliveries and car unlocks. Race friends live in Multiplayer or compare weekly City Cup runs in Office League. Your level badge shows your next reward.</p><p>Three clean solo overtakes recharge 35% of your boost. Save a time at Darshini, or pause a solo drive to replay a moment in Photo mode.</p></details>'+
    '<p class="note">Highway Rush · v53</p>'+btn('close','Got it',true))
 }else if(p==='records'){
  sheet('Best times',(typeof timeLog==='undefined'?'':timeLog.history())+'<p>Personal bests · '+(prefs.longDrive?'Long drive':'Sprint')+' · '+({normal:'Regular',light:'Light',empty:'No',live:'Adaptive',jam:'Jam'})[prefs.density]+' traffic</p>'+routes.map((r,i)=>{
    const key=recordKey(selectedRoute(i)),best=records[key],win=storage.get('wins',{})[key];return '<div class="lineItem"><span>'+r.name+'<small>'+r.city+(selectedRoute(i).custom?' · Custom':'')+(best?' · '+best.car+' · '+best.tune:'')+'</small></span><strong>'+(win?win+' win · ':'')+(best?raceTime(best.time):'—')+'</strong></div>'}).join('')+'<p class="note">Your best times are saved separately by route, distance and traffic setting.</p>'+btn('leaderboard','Daily leaderboard')+btn('close','Back to garage',true))
 }else if(p==='detail'){
  return usedDetails()
 }else if(p==='pause'){
  if(g.roam)return roam58.paused(g);
  sheet('Drive paused',(typeof framePace!=='undefined'?framePace.summary(g):'')+'<p class="note">'+(g.assist?'Easy handling':'Standard handling')+'</p>'+(g.tharRun?'<p>Thar challenge · Avoid contact and cover 400 m in 22s.</p>':g.mission?'<p>'+g.mission.name+' · '+g.mission.goal+'</p>':'')+'<p>'+g.route.name+' · '+formatDistance(g.route.length-g.dist)+' left<br>'+g.car.name+' · '+tuneName()+' · '+driveModes[prefs.drive].name+'</p>'+(typeof collisionDamage==='undefined'?'':collisionDamage.summary(g))+(typeof cleanRun==='undefined'?'':cleanRun.summary(g))+btn('resume','Resume',true)+
   (g.daily?.monsoon?quick1000.rainSummary(g,true):'')+
   (g.multi||typeof drivePhoto==='undefined'?'':btn('photo',icon('camera')+' Photo mode'))+(g.service&&g.damage?.total>=45?btn('tow','Call recovery truck'+(g.mission?' · '+career.money(career.repairCost(g.damage.total)+900):'')):'')+
   '<div class="aux">'+btn('map',icon('mapIcon')+'Map')+btn('radio',icon('radioIcon')+'Radio')+btn('settings','Drive settings')+btn('audio',sound.enabled?'Mute engine & traffic':'Enable engine & traffic')+'</div>'+
   (typeof driverTalk==='undefined'||g.tharRun?'':btn('resetSlang',g.pursuit?'Reset Slang · End chase':'Reset Slang'))+
   (g.multi?'<p class="note">Your race clock keeps running. Leaving ends your run.</p>':btn(g.tharRun?'tharRun':'start','Restart'))+(g.arcade?btn('arExit','Back to Gate Rush'):g.daily?.event?btn('festivalExit','Back to events'):g.daily?.cup?btn('cupExit','Back to City Cup'):g.quickStart?btn('home45','Main menu'):btn('quit',g.route.longDrive&&g.dist>=40?'Save & return to garage':'Back to garage')),false)
 }else if(p==='result'){
  sheet(g.rival?(g.victory?'You won!':g.fieldSize>2?'P'+g.rank+' / '+g.fieldSize:'Second place'):g.record?'New best time':'Finish line','<div class="region">'+g.route.city+' · '+g.route.name+'</div><div class="bigtime">'+raceTime(g.time)+'</div><p>'+g.car.name+' · '+(tuneName())+' · '+(g.route.length/1000).toFixed(1)+' km</p>'+
  (typeof framePace!=='undefined'?framePace.summary(g):'')+(typeof encore==='undefined'?btn('start',g.rival?'Rematch':'Drive again',true):encore.retry(g))+
  (typeof career==='undefined'?'':career.award(g,null,true))+(typeof timeLog==='undefined'?'':timeLog.result(g,g.time))+rivalResult()+surfaceResult()+(typeof cleanRun==='undefined'?'':cleanRun.summary(g))+(typeof collisionDamage==='undefined'?'':collisionDamage.summary(g))+(g.reds?'<p class="note">Red lights · '+g.reds+' (+'+g.reds*5+' s included)</p>':'')+'<div class="resultRow"><span>Peak speed<strong>'+Math.round(g.peak)+' km/h</strong></span><span>Overtakes<strong>'+g.passes+'</strong></span><span>Contacts<strong>'+g.hits+'</strong></span></div>'+
  btn('photo','Photo & recent race replay')+(typeof pitStop==='undefined'?'':btn('darshini','Darshini · Coffee & times'))+btn('share',icon('linkIcon')+' Copy setup link')+btn('nextRun','Next route · '+routes[(ri+1)%routes.length].name)+btn('quit','Back to garage')+(g.quickStart?btn('home45','Main menu'):''),false)
 }
}
function dismiss(){if(typeof rushHighlights!=='undefined')rushHighlights.stop();if(panel==='engine')engineRoom.stop();if(modal.open)modal.close();panel='';if(typeof welcome!=='undefined')welcome.syncOptions()}
function back(){
 if(['india100','season97','night98'].includes(panel)){dismiss();welcome.show(true);return}
 if(panel==='passport'){driverProfile.open();return}
 if(panel==='marketReview'){career.market();return}
 if(panel==='market'){openPage('jobs');return}
 if(panel==='driver'){
   if(new URL(window.location.href).searchParams.get('play')==='driver')history.replaceState(null,'',location.pathname);
   dismiss();welcome.show(true);return
 }
 if(panel==='arcade'||panel==='arcadeResult')return gateRush.home();
 if(panel==='league')return officeLeague.close();
 if(panel==='festival'||panel==='festivalResult')return festival.home();
 if(panel==='cityCup'||panel==='cupResult')return cityCup.home();if(panel==='spectate'){duel.stopWatch();dismiss();return}if(panel==='food')return foodTrail.back();if(panel==='engine')return engineRoom.returnPage();if(panel==='waiting'||panel==='invite')duel.leave();if(panel==='stops'||panel==='routeInfo')restorePicker();else if(mode==='paused')resume();else if(mode==='done')quit();else dismiss()}
modal.addEventListener('cancel',e=>{e.preventDefault();back()});
modal.addEventListener('click',e=>{if(e.target===modal&&mode==='home')back()});
function command(action){
 if(action==='display101'){
   if(g&&['drive','count'].includes(mode)&&!modal.open)changePref('hudStyle',hudStyle==='full'?'immersive':'full');
   return
 }
 if(typeof guest63!=='undefined'&&guest63.prompt(action))return;
 if(typeof india100!=='undefined'&&india100.action(action))return;
 if(typeof night98!=='undefined'&&night98.action(action))return;
 if(typeof season97!=='undefined'&&season97.action(action))return;
 if(action==='insights62')return insights62.open();
 if(action==='hazards'&&g&&typeof cinema56!=='undefined')return cinema56.hazards(g);
 if(typeof roam58!=='undefined'&&roam58.action(action))return;
 if(typeof garage57!=='undefined'&&garage57.action(action))return;
 if(typeof crew59!=='undefined'&&crew59.action(action))return;
 if(action==='backMenu'){if(panel==='waiting'||panel==='invite')duel.leave();dismiss();welcome.show(true);return}
 if(typeof gateRush!=='undefined'&&gateRush.action(action))return;
 if(typeof driverProfile!=='undefined'&&driverProfile.action(action))return;
 if(typeof officeLeague!=='undefined'&&officeLeague.action(action))return;
 if(typeof festival!=='undefined'&&festival.action(action))return;
 if(typeof cityStories!=='undefined'&&cityStories.action(action))return;
 if(typeof cityPassport!=='undefined'&&cityPassport.action(action))return;
 if(typeof career!=='undefined'&&career.action(action))return;
 if(typeof roadSim!=='undefined'&&roadSim.action(action))return;
 if(action==='radioToggle'){rushRadio.control('play');return}
 if(action==='radioNext'){rushRadio.control('next');return}
 if(action==='gyroToggle'){if(gyroSteering.isEnabled())gyroSteering.disable();else void gyroSteering.enable();return}
 if(action==='gyroEnable'){void gyroSteering.enable();return}
 if(action==='gyroDisable'){gyroSteering.disable();return}
 if(action==='gyroCalibrate'){gyroSteering.calibrate();return}
 if(typeof timeLog!=='undefined'&&timeLog.action(action))return;
 if(typeof pitStop!=='undefined'&&pitStop.action(action))return;
 if(action==='photo'&&typeof drivePhoto!=='undefined')return drivePhoto.open();
 if(action==='resetSlang'){
   if(!g||!['paused','count','drive'].includes(mode))return;
   if(g.tharRun){quit();return}
   driverTalk.reset(g);
   if(mode==='paused')resume();
   if(mode==='drive')message('Slang reset','bonus',.8);
   return
 }
 if(action==='slang'){if(mode==='drive'&&!modal.open){driverTalk.trigger(g);driverTalk.hud(g)}return}
 if(action==='tharRun'){pursuit.challenge();return}
 if(action==='sampleBanter'){driverTalk.open();return}
 if(action==='banterDrive'){
   Object.assign(prefs,{job:null,longDrive:false,section:null,density:'normal',reverse:false});
   showRoute(routes.findIndex(r=>r.id==='cooke'));grid.show();return
 }
 if(typeof foodTrail!=='undefined'&&foodTrail.action(action))return;
 if(typeof engineRoom!=='undefined'&&engineRoom.action(action))return;
 if(action!=='audio'){sound.init();sound.tick(640,.09,'sine',.19,910)}
 if(typeof cityCup!=='undefined'&&cityCup.action(action))return;
 if(typeof cleanRun!=='undefined'&&cleanRun.action(action))return;
 if(typeof duel!=='undefined'&&duel.action(action))return;
 if(typeof grid!=='undefined'&&grid.action(action))return;
 if(typeof commute!=='undefined'&&commute.action(action))return;
 switch(action){
 case 'settings':case 'map':case 'radio':case 'stops':
  if(['drive','count'].includes(mode))pause(action);else openPage(action);break;
 case 'resetSection':mapSection=null;showPreview(mapRoute);break;
 case 'useRoute':setRoute();break;
 case 'routeInfo':routeCheck.open();break;
 case 'backToMap':restorePicker();break;
 case 'driveMode':changePref('drive',(prefs.drive+1)%3);if(mode==='drive'&&g.time)message(driveModes[prefs.drive].name,'bonus',.85);break;
 case 'camera':changePref('view',prefs.view==='chase'?'cockpit':'chase');break;
 case 'continue':loadTrip();break;
 case 'prev':showCar(ci-1,true);break;
 case 'next':showCar(ci+1,true);break;
 case 'free':clearJob();break;
 case 'sponsor':openPage('sponsor');break;
 case 'boardRun':
   if(mode==='home'){
    Object.assign(prefs,{job:null,section:null,reverse:false,longDrive:false,light:'day',rain:0,opponent:'solo',view:'chase'});
    showRoute(routes.findIndex(r=>r.id==='east'));start()
   }
   break;
 case 'otherJobs':quit();openPage('jobs');break;
 case 'jobs':case 'activity':case 'tuning':case 'help':case 'records':case 'routes':case 'detail':openPage(action);break;
 case 'close':back();break;
 case 'audio':sound.toggle();if(panel==='pause'||panel==='settings')openPage(panel);break;
 case 'full':if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>{});break;
 case 'share':copySetup();break;
 case 'start':start();break;
 case 'pause':pause();break;case 'resume':resume();break;
 case 'home45':quit();if(typeof welcome!=='undefined')welcome.show(true);break;
 case 'quit':quit();break;
 case 'nextRun':showRoute((ri+1)%routes.length);start();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.job)return setJob(d.job);
 if(d.cmd)return command(d.cmd);
 if(d.control||d.fm!==undefined||b.closest?.('#fmDeck')?.id==='fmDeck'||driveActions(d))return;
 sound.init();sound.tick(530,.1,'sine',.24,940);
 if(d.map!==undefined){selectMap(+d.map);tuningSheet();return}
 if(d.car!==undefined)showCar(+d.car,true);
 if(d.track!==undefined){showRoute(+d.track);dismiss()}
 if(d.tune!==undefined){tune=+d.tune;if(tune===2&&prefs.tuner==='sport'){prefs.tuner='catalogue';storage.set('prefs',prefs)}showCar(ci);sound.tick(125,.32,'triangle',.24,tune?390:75)}
});
document.addEventListener('fullscreenchange',()=>{$('[data-cmd=full]').innerHTML=icon(document.fullscreenElement?'shrink':'expand')});
if(!document.fullscreenEnabled)$('[data-cmd=full]').hidden=true;
const keymap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'brake',KeyW:'gas',KeyS:'brake',KeyA:'left',KeyD:'right',Space:'boost',ShiftLeft:'boost',ShiftRight:'boost'};
const pressed=new Set(),fingers=new Map();
function held(k){for(const key of pressed)if(keymap[key]===k||key===k)return true;for(const v of fingers.values())if(v===k)return true;return false}
// One horizontal axis. The pedals and boost keep their own pointer IDs.
const pad=$('#steering'),thumb=$('#stickThumb');
let stickId=null,stickAxis=0,stickCentre=0,stickRadius=1;
// Gyro is opt-in per browser session. Never request sensor permission on
// page load. The keyboard and joystick always override a tilt input.
const gyroSteering=(()=>{
 let enabled=false,listening=false,neutral=null,axis=0,last=0,angle=null,status='';
 let sensitivity=Number(storage.get('gyroSensitivity',1));
 if(![.7,1,1.4].includes(sensitivity))sensitivity=1;
 const orientation=()=>((Number(window.screen?.orientation?.angle??window.orientation??0)%360)+360)%360;
 const clock=()=>Date.now();
 function reset(){neutral=null;axis=0;last=0;angle=null}
 function sample(e){
   if(!enabled||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
   const a=orientation(),r=a*Math.PI/180;
   const tilt=e.gamma*Math.cos(r)+e.beta*Math.sin(r);
   if(neutral===null||angle!==a){neutral=tilt;angle=a;axis=0;last=clock();return}
   if(typeof tiltResponse==='function'){
     const point=tiltResponse(tilt,neutral,axis,sensitivity,(clock()-last)/1000);
     neutral=point.neutral;axis=point.axis;last=clock();return
   }
   const delta=((tilt-neutral+540)%360)-180;
   const magnitude=Math.max(0,(Math.abs(delta)-2)/(26/sensitivity));
   const next=Math.sign(delta)*clamp(magnitude,0,1);
   const interval=clamp((clock()-last)/1000,0,.1);
   axis+=(next-axis)*(1-Math.exp(-Math.max(.008,interval)*16));
   last=clock();
 }
 function redraw(){
   if(typeof welcome!=='undefined')welcome.syncOptions();
   if(typeof settingsSheet==='function'&&panel==='settings'){
     const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll
   }
 }
 async function enable(){
   const sensor=window.DeviceOrientationEvent;
   if(!sensor){status='Tilt steering is unavailable on this device. Use the joystick.';redraw();return false}
   try{
     if(typeof sensor.requestPermission==='function'&&await sensor.requestPermission()!=='granted'){
       status='Motion permission denied. Use the joystick or allow motion access in your browser.';redraw();return false
     }
     if(!listening){window.addEventListener('deviceorientation',sample);listening=true}
     reset();enabled=true;status='Hold your phone comfortably to centre the wheel.';redraw();return true
   }catch{status='Motion permission unavailable. The joystick is still active.';redraw();return false}
 }
 function value(){return enabled&&last&&clock()-last<750&&['count','drive'].includes(mode)?axis:0}
 return {enable,sample,value,reset,isEnabled:()=>enabled,info:()=>status,
   disable(){enabled=false;status='';reset();if(listening&&typeof window.removeEventListener==='function'){window.removeEventListener('deviceorientation',sample);listening=false}redraw()},
   calibrate(){reset();status='Hold your phone steady to set straight ahead.';redraw()},
   setSensitivity(v){const n=Number(v);if([.7,1,1.4].includes(n)){sensitivity=n;storage.set('gyroSensitivity',n)}redraw()},
   settings(){return '<div class="region">Tilt steering</div>'+
     (enabled?btn('gyroCalibrate','Re-centre tilt steering')+btn('gyroDisable','Turn off tilt steering'):
       btn('gyroEnable','Enable tilt steering'))+
     presets('gyroSensitivity',[[.7,'Soft'],[1,'Normal'],[1.4,'Fast']],sensitivity)+
     '<p class="note">'+(status||'Optional motion steering. Hold the phone naturally, centre it, then tilt left or right. Touch and keyboard remain available.')+'</p>'}
 }
})();
function steeringInput(){
 if(stickId===null){const right=held('right'),left=held('left');return right||left?Number(right)-Number(left):gyroSteering.value()}
 if(!stickAxis)return 0;
 // Re-evaluate while the stick is held as speed changes. Small taps get
 // more bite but the centre dead zone and full-lock positions stay fixed.
 const t=Math.abs(stickAxis);
 const gain=typeof steeringGain==='function'?steeringGain(g):0;
 return stickAxis*(.88+.12*t+.10*gain*(1-t))
}
let lastStickPercent=null;
function paintStick(){
 const axis=steeringInput(),amount=Math.round(axis*100);
 lastStickPercent=amount;
 pad.classList.toggle('engaged',stickId!==null||!!axis);
 thumb.style.transform='translateX('+(axis*61)+'%)';
 pad.setAttribute('aria-valuenow',String(amount));
 pad.setAttribute('aria-valuetext',amount?Math.abs(amount)+'% '+(amount<0?'left':'right'):'Straight')
}
function moveStick(e){
 if(e.pointerId!==stickId||!Number.isFinite(e.clientX))return;
 const x=clamp((e.clientX-stickCentre)/stickRadius,-1,1);
 // A central dead zone absorbs thumb jitter. Ease in before full lock.
 const t=Math.max(0,(Math.abs(x)-.06)/.94);
 stickAxis=t?Math.sign(x)*t*(.66+.34*t):0;
 paintStick()
}
function dropStick(){
 const id=stickId;
 stickId=null;stickAxis=0;
 if(id!==null&&pad.hasPointerCapture?.(id))pad.releasePointerCapture(id);
 paintStick()
}
pad.addEventListener('pointerdown',e=>{
 if(stickId!==null||modal.open||(mode!=='drive'&&mode!=='count')||(e.pointerType==='mouse'&&e.button!==0))return;
 const rect=pad.getBoundingClientRect();
 if(!rect.width)return;
 e.preventDefault();
 pad.setPointerCapture(e.pointerId);
 stickCentre=rect.left+rect.width/2;stickRadius=rect.width*.35;
 stickId=e.pointerId;moveStick(e)
});
pad.addEventListener('pointermove',moveStick);
for(const kind of ['pointercancel','pointerup','lostpointercapture'])pad.addEventListener(kind,e=>{
 if(e.pointerId===stickId)dropStick()
});
pad.oncontextmenu=e=>e.preventDefault();
window.addEventListener('resize',()=>{if(stickId!==null)dropStick()});
function highlight(){for(const b of $$('[data-control]'))b.classList.toggle('active',held(b.dataset.control));paintStick()}
if(typeof horn!=='undefined')horn.bind();
function release(){gyroSteering.reset();if(typeof horn!=='undefined'){horn.stop();$('#hornReply').hidden=true}pressed.clear();fingers.clear();dropStick();highlight()}
window.addEventListener('keydown',e=>{
 if(typeof drivePhoto!=='undefined'&&drivePhoto.active())return;
 if(e.metaKey||e.ctrlKey||e.altKey||e.target?.matches?.('input, textarea, [contenteditable=true]'))return;
 if((!modal.open||panel==='radio')&&['KeyJ','KeyK','KeyN'].includes(e.code)&&typeof rushRadio!=='undefined'){
   e.preventDefault();
   if(!e.repeat)rushRadio.control(({KeyJ:'prev',KeyK:'play',KeyN:'next'})[e.code]);
   return
 }
 const key=e.code;
 if(!modal.open&&typeof startFilm!=='undefined'&&startFilm.key(key)){e.preventDefault();return}
 if(key==='KeyX'&&g&&(!modal.open||panel==='pause')&&typeof driverTalk!=='undefined'){
   e.preventDefault();if(!e.repeat)command('resetSlang');return
 }
 if(modal.open){
   if(panel==='daily'&&key==='Enter'&&!e.repeat&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();command('goDaily');return}
   if(key==='KeyR'&&panel==='radio'&&!e.repeat){e.preventDefault();back();return}
   if(key==='KeyP'&&mode==='paused'&&!e.repeat)resume();return}
 if(key==='KeyR'){if(!e.repeat)command('radio');return}
 if(mode==='home'){
   if(e.repeat)return;
   if(key==='ArrowLeft'||key==='ArrowRight'){e.preventDefault();command(key==='ArrowLeft'?'prev':'next')}
   if(key==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();command(typeof grid==='undefined'?'start':'grid')}
   return
 }
 if(mode!=='drive'&&mode!=='count')return;
 if(key==='KeyI'){e.preventDefault();if(!e.repeat)command('display101');return}
 if(key==='KeyG'||key==='KeyU'&&g?.roam){e.preventDefault();if(!e.repeat)command(key==='KeyG'?'hazards':'reverse58');return}
 if(key==='F3'&&typeof framePace!=='undefined'){e.preventDefault();if(!e.repeat)framePace.set(framePace.enabled()?'off':'on',g);return}
 if(key==='KeyY'&&typeof chaseMirror!=='undefined'){e.preventDefault();if(!e.repeat)chaseMirror.cycle();return}
 if(['KeyQ','KeyE','KeyV','KeyZ','KeyT'].includes(key)){e.preventDefault();if(!e.repeat)command(({KeyQ:'gearDown',KeyE:'gearUp',KeyV:'wipers',KeyZ:'turnL',KeyT:'turnR'})[key]);return}
 if(['KeyM','KeyC','Tab'].includes(key)){e.preventDefault();if(!e.repeat)command(({KeyM:'driveMode',KeyC:'camera',Tab:'map'})[key]);return}
 if(key==='KeyB'){e.preventDefault();if(!e.repeat&&typeof driverTalk!=='undefined')command('slang');return}
 if(key==='Escape'||key==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
 if(keymap[key]){e.preventDefault();if(g?.arcade&&keymap[key]==='gas')g.arcade.launch=true;pressed.add(key);highlight()}
});
window.addEventListener('keyup',e=>{if(keymap[e.code]){pressed.delete(e.code);highlight()}});
for(const b of $$('[data-control]')){
 b.addEventListener('pointerdown',e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);fingers.set(e.pointerId,b.dataset.control);if(g?.arcade&&b.dataset.control==='gas')g.arcade.launch=true;highlight();if(e.pointerType==='touch'&&typeof rushFeel!=='undefined')rushFeel.pulse('tap');if(sound.enabled)sound.init()
 });
 for(const evt of ['lostpointercapture','pointercancel','pointerup'])b.addEventListener(evt,e=>{fingers.delete(e.pointerId);highlight()});
 b.oncontextmenu=e=>e.preventDefault()
}
// Toolbars, permission sheets and virtual keyboards can briefly take focus
// without hiding the page. Release inputs immediately, pause only on real loss.
let focusGrace1000,scale1000=null;
function focusBack1000(){clearTimeout(focusGrace1000)}
window.addEventListener('focus',focusBack1000);
document.addEventListener('visibilitychange',()=>{
 focusBack1000();
 if(document.hidden)pause()
});
window.addEventListener('blur',()=>{
 focusBack1000();
 if(!['drive','count'].includes(mode))return;
 release();
 const race=g;
 focusGrace1000=setTimeout(()=>{
   if(g===race&&['drive','count'].includes(mode)&&document.hasFocus?.()===false)pause()
 },750)
});
window.addEventListener('resize',()=>{if(mode==='home'){revealCar();if(['grid','online'].includes(panel))grid.paint()}else if(g){resizeWorld();if(typeof drivePhoto!=='undefined'&&drivePhoto.active())drivePhoto.paint();else drawFrame(g);syncMap(true)}if(modal.open)paintAtlas()});
function start(saved=null,tharRun=false){
 const skipFilm=!!saved||!!g&&mode!=='home';
 if(typeof startFilm!=='undefined')startFilm.end();
 const quick=typeof welcome!=='undefined'&&welcome.consumeQuick?.();
 if(typeof roadSim!=='undefined')roadSim.restore(g);
 if(typeof career!=='undefined'&&missionOf(selectedRoute())&&!career.owns(cars[ci])&&!commute.loaner?.()&&!duel.loaner?.()){mode='home';career.unlock();return}
 if(typeof rushRadio!=='undefined'&&!(typeof commute!=='undefined'&&commute.arcade?.()))rushRadio.drive();
 dismiss();document.activeElement?.blur();release();stopLoop();
 const route=(typeof commute!=='undefined'&&commute.eventRoute?.())||selectedRoute(),car=cars[ci],stats=specs(car,tune?mapIndex():0);
 if(typeof prepareMissionRoute==='function')prepareMissionRoute(route);
 g={route,car,stats,index:ri,path:course(route),dist:0,v:0,x:route.lanes===2?-1.825:0,vx:0,time:0,peak:0,hits:0,passes:0,traffic:[],awaitThrottle:true,boost:false,charge:1,empty:false,brake:false,flash:0,inv:0,steer:0,step:0,wait:2.4,wall:false,friction:0,night:isNight(route),sky:art(skyName(route)),sprite:art((car.sprite||car.id)+'-r'),message:0,checkpoint:0};
 if(saved){for(const key of ['dist','x','time','hits','passes','peak','charge'])g[key]=saved[key];g.checkpoint=lastPassed(route.marks,g.dist)}
 g.lastSave=g.dist;
 g.quickStart=!!quick&&!saved&&!tharRun;
 if(g.quickStart)g.wait=.72;
 if(typeof collisionDamage!=='undefined')collisionDamage.setup(g,saved);
 Object.assign(g,{mission:missionOf(route),yaw:0,under:0,over:0,slip:0,reds:saved?.reds||0});
 if(typeof roam58!=='undefined')roam58.bind(g);
 if(typeof commute!=='undefined')commute.bind(g);
 if(g.daily?.arcade)gateRush.bind(g);
 if(typeof duel!=='undefined')duel.bind(g);
 $('#race').classList.toggle('fog101',!!g.daily?.fog);
 if(typeof driverProfile!=='undefined')driverProfile.bind(g);
 if(typeof powertrain!=='undefined')powertrain.setup(g,saved);
 if(typeof cityWeather!=='undefined')cityWeather.prepare(g,tharRun);
 if(typeof roadSim!=='undefined')roadSim.setup(g,saved,tharRun);
 surfacePlan(g,saved);planSignals(g);
 if(!g.roam&&typeof repairService!=='undefined')repairService.setup(g,saved,tharRun);
 driveConditions(g,true);
 if(!g.roam){prepareTraffic(g,prefs.density);if(prefs.density==='jam'&&typeof prepareJam==='function')prepareJam(g);if(!g.multi&&!g.jam)prepareRival(g)}g.counted=!!saved;
 $('#home').hidden=true;$('#race').hidden=false;$('#trackName').textContent=route.name;
 $('#nextStop').textContent=route.stops[g.checkpoint]+'  ·  '+route.city;
 $('#callout').className='count';$('#callout').textContent=g.quickStart?'Ready':'3';
 $('#race').classList.toggle('ready45',g.quickStart);
 if(typeof firstDrive!=='undefined')firstDrive.start(g);$('#callout').hidden=false;
 for(const el of $$('.marker'))el.remove();
 route.stops.slice(1,-1).forEach((n,i)=>{const m=document.createElement('i');m.className='marker';m.style.left=route.at[i+1]*100+'%';$('#line').append(m)});
 g.assist=!g.multi&&!g.daily&&!tharRun&&typeof selectedAssist==='function'&&selectedAssist();
 if(tharRun){g.tharRun=true;pursuit.start(g)}
 // The enhanced A4 road model never changes ranked/daily/multiplayer or mission physics.
 g.a4Sim=car.id==='a4'&&!g.daily&&!g.multi&&!g.mission&&!g.tharRun;
 g.physicsCarry=0;
 if(typeof garage57!=='undefined')garage57.setup(g);
 if(!g.roam){
 if(!saved&&!tharRun&&!prefs.job&&!prefs.longDrive&&!prefs.section&&!route.mission&&
    !g.roam&&!g.multi&&!g.daily&&!g.practice96&&routes.some(r=>r.id===route.id&&r.city===route.city)&&['Bengaluru','Delhi','Kolkata'].includes(route.city)){
   storage.set('recent65',{...storage.get('recent65',{}),[route.city]:route.id})
 }
 if(!g.practice96&&typeof cleanRun!=='undefined')cleanRun.start(g);
 if(typeof encore!=='undefined')encore.start(g,saved);
 if(typeof rushRide!=='undefined')rushRide.setup(g);
 if(g.rushRide&&typeof rushJump!=='undefined')rushJump.setup(g);
 }
 if(scale1000!==null&&typeof renderScale!=='undefined'){renderScale=scale1000;scale1000=null}
 prepareWorld(g);resizeWorld();syncTools();mode='count';sound.init();if(sound.enabled&&sound.ctx&&sound.pack!=='factory')engineBanks.load(sound.ctx,sound.pack);sound.tick(430,.21);drawFrame(g);updateHUD();
 if(typeof startFilm!=='undefined')startFilm.begin(g,skipFilm);
 requestLoop()
}
let timerFrame=0;
// A visible embedded browser may deliver animation frames at a very low rate.
// While focused, a watchdog keeps controls and physics advancing in that case.
function stopLoop(){cancelAnimationFrame(frame);clearTimeout(timerFrame)}
function requestLoop(){stopLoop();if(typeof framePace!=='undefined')framePace.resume(g);previous=performance.now();queueLoop()}
function queueLoop(watchdog=false){
  // Keep one real animation request pending even on slow embedded browsers.
  if(!watchdog)frame=requestAnimationFrame(loop);
  if(typeof window.setTimeout==='function')timerFrame=window.setTimeout(()=>{
    if(document.hidden)pause();else loop(performance.now(),true)
  },120)
}
function pause(next='pause'){
 if(typeof startFilm!=='undefined')startFilm.end();
 if(g?.arcade&&typeof rushTrack!=='undefined')rushTrack.stop();
 release();if(!['drive','count'].includes(mode))return;
 stopLoop();saveTrip();mode='paused';sound.drive();openPage(next)
}
function resume(){dismiss();if(g)g.readAt=-Infinity;document.activeElement?.blur();mode=g.wait>0?'count':'drive';requestLoop()}
function quit(){if(typeof insights62!=='undefined')insights62.event('exit',g);if(g?.roam)roam58.leave(g);if(typeof startFilm!=='undefined')startFilm.end();if(g?.arcade)gateRush.stop();if(typeof cityWeather!=='undefined')cityWeather.stop();if(typeof cityStories!=='undefined')cityStories.restore();if(typeof roadSim!=='undefined')roadSim.restore(g);if(g?.tharRun)pursuit.restore();if(g?.multi)duel.leave();if(g?.daily)commute.restore();if(mode==='paused')saveTrip();release();dismiss();stopLoop();mode='home';if(typeof roadWorld!=='undefined')roadWorld.release();sound.drive();$('#home').hidden=false;$('#race').hidden=true;showRoute(ri);revealCar();g=null}
function finish(){
 if(typeof collection96!=='undefined'&&collection96.finish(g))return;
 mode='done';
 if(typeof driverProfile!=='undefined'&&!g.rainCruise)driverProfile.finish(g);
 if(g.daily?.cup&&typeof officeLeague!=='undefined')officeLeague.finish(g);
 activity.send('finishes',null,g.daily?.cup?(g.daily.clincher?'complete':'finish'):'');
 if(g.tharRun){release();sound.drive();pursuit.results(g);return}
 if(g.multi){release();sound.drive();sound.tick(524,.22);duel.finish();return}
 if(g.daily){release();sound.drive();sound.tick(524,.22);panel='result';commute.finish(g);return}
 if(g.mission){release();sound.drive();sound.tick(524,.22);panel='result';finishMission();return}
 g.time+=g.reds*5;const key=recordKey(g.route);g.record=!records[key]||records[key].time>g.time;
 if(g.route.longDrive&&savedTrip()?.id===g.route.id)storage.set('trip',null);
 if(g.record){records[key]={time:g.time,car:g.car.year+' '+g.car.name,tune:tuneName()};storage.set('records',records)}
 release();sound.drive();sound.tick(524,.22);setTimeout(()=>sound.tick(657,.2),120);setTimeout(()=>sound.tick(785,.45),240);openPage('result')
}
function message(s,style='',duration=1.05){
 const el=$('#callout');el.textContent=s;el.hidden=false;el.className=style;g.message=duration
}
function impact(f,quiet=false){
 if(typeof insights62!=='undefined')insights62.event('impact',g);
 if(typeof rushRadio!=='undefined')rushRadio.duck?.();
 g.flash=.34;g.inv=1;g.hits++;if(window.matchMedia?.('(pointer: coarse)').matches&&typeof rushFeel!=='undefined')rushFeel.pulse('impact',Math.min(1,Math.max(0,g.v*(1-f)/65)));g.v=Math.max(5,g.v*f);g.boost=false;
 if(!quiet)sound.tick(110,.34,'sawtooth',.5,22);message(g.mission||g.daily||g.multi?'Contact  +3 s':'Contact','hit',.68)
}
const boostRules={rechargeSpeed:22,perSecond:.024,restart:.13};
function simulate(dt){
 const p=g.stats,entrySpeed=g.v;
 if(g.multi&&g.awaitThrottle)duel.step(g,dt);
 if(g.awaitThrottle&&!g.arcade?.launch&&!held('gas')&&!held('boost')&&!prefs.autoGas){
   g.message-=dt;
   if(g.message<=0)message(g.quickStart&&typeof firstDrive!=='undefined'?firstDrive.prompt():'Hold Accelerator to start','bonus launchHint',.3);
   return false
 }
 if(g.awaitThrottle&&(g.quickStart||$('#callout').textContent==='Hold Accelerator to start'))message('GO!','count go',.36);
 g.awaitThrottle=false;g.time+=dt;if(typeof roadSim!=='undefined')roadSim.step(g,dt);g.flash=Math.max(0,g.flash-dt);g.inv=Math.max(0,g.inv-dt);g.message-=dt;
 if(g.message<=0)$('#callout').hidden=true;
 g.brake=held('brake');
 const ride=!!g.rushRide&&typeof rushRide!=='undefined';
 const surge=ride&&rushRide.nitro(g,dt,held('boost'));
 const perfect=surge||!!g.arcade&&gateRush.boost(g,held('boost'));
 const boost=(held('boost')||perfect)&&!g.service?.duration&&!g.motorState?.hot&&!g.brake&&(surge||!g.empty&&g.charge>0);
 if(boost&&!g.boost)sound.tick(115,.38,'triangle',.4,790);
 g.boost=boost;
 if(g.boost&&!perfect){g.charge=Math.max(0,g.charge-dt*.225);if(!g.charge)g.empty=true}
 else if(!surge&&g.v>boostRules.rechargeSpeed)g.charge=Math.min(1,g.charge+dt*boostRules.perSecond);
 if(!held('boost')&&g.charge>boostRules.restart)g.empty=false;
 const profile=driveModes[prefs.drive],ratio=g.v/p.top;
 // Cruise supplies only the throttle, and yields permanently to a pedal.
 if(g.rainCruise&&(held('gas')||held('boost')||g.brake))g.rainCruise=false;
 const pedal=held('gas')||boost||prefs.autoGas||!!g.arcade||!!g.rainCruise;
 if(g.motorState)powertrain.step(g,dt,pedal);
 const target=Math.min(g.rainCruise?96:Infinity,(boost?p.top+(perfect?68:51):p.top*profile.top)*(g.damage?collisionDamage.speed(g):1),g.motorState?.hot?p.top*.76:Infinity,g.service?repairService.limit(g):Infinity,g.onShoulder?38:Infinity);
 let accel=0;
 if(g.brake)accel=typeof brakeForce==='function'?-brakeForce(g):-52*g.car.grip*(prefs.rain?.78:1);
 else if(g.v>target)accel=-29;
 else if(pedal)accel=(p.accel*tunedForce(g,ratio)*profile.response*(1-.75*Math.pow(Math.min(1,ratio),1.65))+(perfect?46:boost?28:0))*
   (g.motorState?powertrain.power(g):1)*(g.service?repairService.power(g):1)*(g.damage?collisionDamage.power(g):1);
 else accel=-6.1-g.v*.022;
 if((g.a4Sim||g.roadSim)&&typeof a4Traction==='function')accel=a4Traction(g,accel,dt);
 const grade=g.roam?0:g.path.y[Math.floor(g.dist)+1]-g.path.y[Math.floor(g.dist)];
 if(!g.brake&&g.v>5)accel-=grade*26;
 // A short traction kick rewards a clean drift exit or landing. Driver
 // braking, assistance, service limits and normal speed caps take priority.
 if(ride&&g.rushRide.kick>0&&!boost&&!g.brake&&!g.service?.duration&&g.v<target)
   accel+=22*Math.min(1,g.rushRide.kick/.13);
 if(g.assist&&!g.roam&&!g.brake&&!boost)accel=assistDriver(g,accel);
 else g.assistBraking=false;
 g.v=clamp(g.v+accel*dt,0,Math.max(g.v>target?g.v:target,0));
 const input=steeringInput();
 if(g.roam)return roam58.step(g,dt,input,entrySpeed);
 handleCar(g,dt,profile,ratio,input,!!pedal);
 const laneEdge=g.route.lanes*1.825+.175-g.car.width/2;
 // A shallow left-side paved shoulder on city streets: mount the low
 // kerb at slow speed without entering the pedestrian walking corridor.
 const shoulder=cityShoulder(g);
 const wall=laneEdge+(g.x<0?shoulder:0);
 const onShoulder=shoulder>0&&g.x<-laneEdge;
 if(onShoulder){
   if(!g.onShoulder)g.bump=Math.max(g.bump||0,.20);
   g.v=Math.max(0,g.v-dt*(g.v>38?42:3));
   if(g.boost)g.boost=false;
 }
 g.onShoulder=onShoulder;
 if(Math.abs(g.x)>wall){
  if(!g.wall&&g.v>30){if(typeof wallImpact==='function')wallImpact(g);else impact(.72)}
  g.wall=true;g.drift=0;g.x=Math.sign(g.x)*wall;g.vx=0;g.v=Math.max(0,g.v-dt*Math.min(37,g.v*.23))
 }else if(Math.abs(g.x)<wall-.09)g.wall=false;
 if(!g.counted&&g.v>0){g.counted=true;activity.send('plays',g.car.id,g.daily?.cup?(g.daily.retry?'retry':'start'):'')}
 const prev=g.dist;g.peak=Math.max(g.peak,g.v);g.dist+=g.v*dt/3.6;
 if(ride&&typeof rushJump!=='undefined'&&rushJump.step(g,dt,prev)?.landed)rushRide.landing(g);
 if(g.jam)jamTick(g,dt);else moveTraffic(g,dt);if(!g.jam&&typeof streetTick==='function')streetTick(g,dt);surfaceTick(g,prev,dt);if(g.multi)duel.step(g,dt);else moveRival(g,dt,prev);checkLight(g,prev);
 if(typeof timeLog!=='undefined')timeLog.step(g,prev,dt);
 if(g.daily?.monsoon)quick1000.rainStep(g,prev);
 if(g.daily?.event)festival.step(g,prev);
 else if(typeof events60!=='undefined')events60.ambient(g,prev);
 if(g.arcade)gateRush.step(g,prev,dt);
 if(ride)rushRide.progress(g);
 if(typeof passChain!=='undefined')passChain.step(g);
 if(g.pursuit)pursuit.tick(g,dt);
 if(typeof cleanRun!=='undefined')cleanRun.step(g,dt);
 if(typeof encore!=='undefined')encore.step(g);
 if(g.tharRun&&!g.pursuit)return true;
 if(g.service)repairService.step(g,dt);
 // Sample the tyre paths by distance so marks cannot grow while stopped.
 if(!g.rushRide?.airborne&&Math.abs(g.drift)>.16&&g.dist-prev>0){
   const marks=g.skids??=[],last=marks.at(-1);
   if(!last||g.dist-last.z>.31){
     marks.push({z:g.dist,x:g.x-.66*g.yaw,strength:Math.abs(g.drift)});
     if(marks.length>28)marks.shift()
   }
 }else if(g.skids&&g.dist-g.skids.at(-1).z>7)g.skids=null;
 if(g.motorState)powertrain.read(g);
 if(g.route.longDrive&&g.dist-g.lastSave>=220){saveTrip();g.lastSave=g.dist}
 // Change in actual road speed, including brake, slope and contact.
 const force=clamp((g.v-entrySpeed)/(dt*3.6),-16,10);
 g.longG=(g.longG||0)+(force/9.81-(g.longG||0))*(1-Math.exp(-dt*13));
 if(g.v<.01)g.longG=0;
 if((g.a4Sim||g.roadSim)&&typeof a4Ride==='function')a4Ride(g,dt);
 if(typeof rushFeel!=='undefined')rushFeel.step(g,dt);
 if(g.mission?.comfort)monitorRide(g,dt,g.dist-prev);
 if(g.mission&&typeof missionStep==='function'&&missionStep(g,dt,prev))return true;
 const cp=lastPassed(g.route.marks,g.dist);
 if(cp!==g.checkpoint&&cp<g.route.stops.length-1){
   g.checkpoint=cp;if(!g.lights[cp]||g.message<=0){message(g.route.stops[cp],'bonus',1);sound.tick(730,.18,'triangle',.18,1070)}
 }
 if(typeof driveMemory!=='undefined')driveMemory.step(g);
 if(typeof rushHighlights!=='undefined')rushHighlights.step(g);
 if(g.dist>=g.route.length){
   if(!g.daily&&!g.multi)finishRival(g,dt);
   g.dist=g.route.length;if(g.daily)ghostTape.record(g);return true
 }
 if(g.daily)ghostTape.record(g);
 return false
}
const boostButton=$('#controls [data-control=boost]'),boostLabel=$('#controls [data-control=boost] span');
function updateHUD(){
 if(g.roam)return roam58.hud(g);
 if(typeof firstDrive!=='undefined')firstDrive.sync(g);
 if(typeof chaseMirror!=='undefined')chaseMirror.hud(g);
 if(Math.round(steeringInput()*100)!==lastStickPercent)paintStick();
 driveConditions(g);if(g.daily){commute.hud(g);if(g.daily.event)festival.hud(g)}else if(!g.multi)rivalHUD(g);missionHUD();if(typeof cleanRun!=='undefined')cleanRun.hud(g);signalHUD(g);gripHUD(g);surfaceHUD(g);if(g.jam)jamHUD(g);else if($('#jamCue'))$('#jamCue').hidden=true;
 if(typeof driverTalk!=='undefined')driverTalk.hud(g);
 if(g.motorState)powertrain.hud(g);
 if(typeof roadSim!=='undefined')roadSim.hud(g);
 if(typeof repairService!=='undefined')repairService.hud(g);
 if(g.damage)collisionDamage.hud(g);
 const speed=$('#speed'),reading=Math.round(g.v);if(speed.textContent!==String(reading))speed.textContent=reading;
 const feedback=$('#driveFeedback');if(feedback){const state=g.brake||g.assistBraking?'braking':g.v<.5?'stopped':g.longG>.035?'accelerating':g.longG<-.035?'slowing':'cruising';if(feedback.dataset.state!==state){feedback.dataset.state=state;feedback.textContent=state}}
 const motion=$('#motion');
 if(motion){const a=g.longG||0;motion.style.width=Math.min(50,Math.abs(a)*64)+'%';motion.className=a<0?'slowing':'gaining'}
 $('#clock').textContent=raceTime(g.mission||g.daily?jobClock():g.time+g.reds*5);
 if(g.multi)duel.hud(g);
 const dist=g.route.length-g.dist;$('#left').textContent=dist>=1000?(dist/1000).toFixed(2)+' km':Math.ceil(dist)+' m';
 $('#travel').style.width=100*g.dist/g.route.length+'%';$('#charge').style.width=g.charge*100+'%';
 $('#race').classList.toggle('boosting',g.boost);
 // Use the boost button itself so the hint never masks a hazard or a signal.
 const requesting=held('boost');
 let hint='';
 if(g.service?.duration)hint='Repairing';
 else if(g.motorState?.hot)hint='Engine hot\nEase off';
 else if(requesting&&g.brake)hint='Release brake';
 else if(g.empty||g.charge<=0){
   if(g.charge>boostRules.restart&&requesting)hint=pressed.has('Space')?'Release Space\nthen retry':'Release boost\nthen retry';
   else if(g.v<=boostRules.rechargeSpeed)hint=pressed.has('Space')||pressed.has('ShiftLeft')||pressed.has('ShiftRight')?'Hold W or ↑\nto recharge':'Accelerate\nto recharge';
   else hint='Recharging\n'+Math.max(1,Math.ceil((boostRules.restart-g.charge)/boostRules.perSecond))+' s';
 }
 if(boostLabel&&boostButton&&boostLabel.textContent!==(hint||'Speed mode')){
   boostLabel.textContent=hint||'Speed mode';
   boostButton.classList.toggle('waiting',!!hint);
   boostButton.setAttribute('aria-label',hint?'Speed mode · '+hint.replace('\n',' '):'Speed mode')
 }
 if(typeof rushRide!=='undefined')rushRide.hud(g);
 if(g.wait<=0){
  const j=g.checkpoint+1;
  const hits=g.pursuit?.hits??g.chaseResult?.hits??0;
  $('#nextStop').textContent=g.tharRun?Math.floor(g.dist)+' / 400 m · '+hits+(hits===1?' hit':' hits'):g.route.stops[j]+' · '+formatDistance(Math.max(0,g.route.marks[j]-g.dist))
 }
 if(g.arcade)gateRush.hud(g);
 syncMap()
}
function loop(t,watchdog=false){
 clearTimeout(timerFrame);
 const browserTime=t;
 t=Math.max(t,previous);
 let dt=clamp((t-previous)/1000,0,.6);previous=t;
 if(mode==='drive'&&!g.awaitThrottle&&!watchdog&&typeof framePace!=='undefined'&&typeof renderScale!=='undefined'){
   if(document.hidden)framePace.resume(g);
   else {
     // Resize before the next grid. Resizing an active WebGL backing store
     // erases the previous frame and causes an expensive texture rebuild.
     scale1000=framePace.sample(g,browserTime,scale1000??renderScale);
   }
 }
 if(!['count','drive'].includes(mode))return;
 // Redistribute isolated solo stalls over subsequent frames. Preserve all
 // elapsed simulation time and leave synchronised/ranked clocks untouched.
 if(mode==='drive'&&!g.multi&&!g.daily&&!g.mission&&!g.awaitThrottle&&!watchdog){
   const total=dt+(g.frameDebt1000||0);
   // Treat a continuous 20 FPS stream as normal play. Only smooth longer
   // stalls, paying back at most 6 ms per frame and carrying at most 150 ms.
   dt=dt<=.050001 ? Math.min(total,dt+.006)
      : Math.min(total,Math.max(1/24,dt*.5,total-.15),dt+.006);
   g.frameDebt1000=total-dt
 }
 let done=false;
 if(mode==='count'){
   const filming=typeof startFilm!=='undefined'&&startFilm.frame(g);
   const old=Math.ceil(g.wait/.8);if(!filming&&g.sprite.naturalWidth&&g.sky.naturalWidth)g.wait=g.multi?duel.delay():g.wait-dt;
   if(g.wait<=0){$('#race').classList.remove('ready45');mode='drive';g.repaint=true;message('GO!','count go',.52);sound.tick(880,.38);if(g.arcade)rushTrack.cue(g,'start')}
   else if(g.multi){$('#callout').textContent=Math.ceil(g.wait)}
   else if(old!==Math.ceil(g.wait/.8)){$('#callout').textContent=Math.ceil(g.wait/.8);sound.tick(430,.2)}
   if(!g.sprite.naturalWidth&&g.sprite.complete||!g.sky.naturalWidth&&g.sky.complete){quit();sheet('Car art unavailable','<p>Check your connection, then reload the game.</p>'+btn('close','Back',true));return}
 }else{
   if(g.a4Sim){
     const step=.01;g.physicsCarry=(g.physicsCarry||0)+dt;
     while(g.physicsCarry+1e-9>=step&&!done){done=simulate(step);g.physicsCarry=Math.max(0,g.physicsCarry-step)}
   }else while(dt>0&&!done){const step=Math.min(dt,1/100);done=simulate(step);dt-=step}
 }
 if((!watchdog||!g.loaded)&&(g.multi||!g.awaitThrottle||g.repaint||mode==='count'&&(!g.loaded||!g.sky.naturalWidth||!g.sprite.naturalWidth))){
   drawFrame(g);g.repaint=false;g.loaded=g.sky.naturalWidth&&g.sprite.naturalWidth
 }
 // Keep telemetry and layout work below 30 Hz. Physics, audio and
 // camera movement follow every frame, including high-refresh displays.
 if(!g.lastHud||t-g.lastHud>=32||done||mode==='count'){updateHUD();g.lastHud=t}
 sound.drive();
 if(done){finish();return}
 queueLoop(watchdog)
}
window.addEventListener('pagehide',()=>{if(g)saveTrip()});
document.fonts?.load('700 32px Kannada','ಬೆಂಗಳೂರು').catch(()=>{});
if(!Number.isInteger(ci))ci=0;if(!Number.isInteger(ri))ri=0;
if(![0,1,2].includes(prefs.drive))prefs.drive=1;
if(!['empty','light','normal','live','jam'].includes(prefs.density))prefs.density='live';
if(window.location?.hostname?.endsWith('.chatgpt.site'))document.documentElement.classList.add('hosted');
const fromSetup=!!window.location?.hash?.includes('route=');
openChallenge();buildCars();showCar(ci);showRoute(ri);sound.sync();activity.launch();
if(typeof window.setInterval==='function')window.setInterval(()=>{if(!document.hidden&&mode==='home')watchGarage(selectedRoute())},60000);
if(typeof commute!=='undefined'){
 const launch=new URL(window.location.href).searchParams;
 const requested=['3d','banter'].includes(launch.get('play'))?launch.get('car'):launch.get('play');
 if(!fromSetup&&!launch.has('room')&&['octavia','rapid','city'].includes(requested)){
   const index=cars.findIndex(c=>c.id===requested);
   if(index>=0){tune=0;showCar(index)}
 }
 if(launch.has('room')&&typeof duel!=='undefined')duel.boot(launch.get('room'));
 else if(launch.has('league')&&typeof officeLeague!=='undefined')officeLeague.boot(launch);
 else if(launch.get('play')==='crew'&&typeof crew59!=='undefined')crew59.boot();
 else if(launch.get('play')==='weekly'&&typeof events60!=='undefined')events60.open(launch.get('race'));
 else if(launch.get('play')==='workshop'&&typeof garage57!=='undefined')garage57.open();
 else if(launch.get('play')==='roam'&&typeof roam58!=='undefined')roam58.open(launch.get('city'));
 else if(launch.get('play')==='wars')command('lgWars');
 else if(launch.get('play')==='league'&&typeof officeLeague!=='undefined')officeLeague.open();
 else if(launch.get('play')==='arcade'&&typeof gateRush!=='undefined')gateRush.open(launch);
 else if(launch.get('play')==='events'&&typeof festival!=='undefined')festival.open();
 else if(launch.get('play')==='campaign')command('district94');
 else if(launch.get('play')==='budget')command('budget95');
 else if(launch.get('play')==='collection')command('collection96');
 else if(launch.get('play')==='club')command('night98');
 else if(launch.get('play')==='afterhours')command('india100');
 else if(launch.get('play')==='season')command('season97');
 else if(launch.get('play')==='driver'&&typeof driverProfile!=='undefined')driverProfile.open();
 else if(launch.get('play')==='monsoon'&&typeof quick1000!=='undefined')quick1000.monsoon();
 else if(launch.get('play')==='quick'&&typeof quick1000!=='undefined')quick1000.startRace();
 else if(launch.get('play')==='cup'&&typeof cityCup!=='undefined')cityCup.open(true);
 else if(['banter','thar'].includes(launch.get('play'))&&typeof driverTalk!=='undefined')driverTalk.open();
 else if(!fromSetup&&['drop','pickup','sapa','breakfast','bar','friend','concert'].includes(launch.get('play')))setJob(launch.get('play'));
 else if(launch.get('play')==='darshini'&&typeof pitStop!=='undefined')pitStop.open();
 else if(launch.get('play')==='stories'&&typeof cityStories!=='undefined')cityStories.open();
 else if(launch.get('play')==='market'&&typeof career!=='undefined')career.market();
 else if(launch.get('play')==='passport'&&typeof cityPassport!=='undefined')cityPassport.open();
 else if(launch.get('play')==='bites'&&typeof foodTrail!=='undefined')foodTrail.open(runRoute(routes.findIndex(r=>r.id==='sol55'),false));
 else if(launch.get('play')==='missions')openPage('jobs');
 else if(launch.get('play')==='coffee'&&typeof foodTrail!=='undefined')foodTrail.openCoffee();
 else if(launch.get('play')==='food'&&typeof foodTrail!=='undefined')foodTrail.open();
 else if(launch.get('play')==='insights')insights62.open();
 else if(launch.get('play')==='stats')openPage('activity');
 else if(launch.get('play')==='sound')engineRoom.open();
 else if(launch.get('play')==='steering')openPage('settings');
 else if(launch.get('play')==='rowdy'&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,view:'chase',density:'normal',light:'dusk',rain:0});
   if(storage.get('sound',null)===null){sound.enabled=true;sound.sync()}
   showRoute(routes.findIndex(r=>r.id==='airport'));grid.show()
 }
 else if(launch.get('play')==='drift'&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,view:'chase',rain:0,light:'dusk',drive:2,density:'empty',opponent:'solo',autoGas:0});
   tune=0;showCar(cars.findIndex(c=>c.id==='bmw'));
   showRoute(routes.findIndex(r=>r.id==='east'));grid.show()
 }
 else if(['webgl','3d'].includes(launch.get('play'))&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,view:'chase',rain:0,light:'dusk',density:'normal',opponent:'club',bots:2});
   if(launch.get('play')==='webgl'){
     prefs.density='light';prefs.opponent='solo';
     const model=cars.findIndex(c=>c.id===(launch.get('car')||'a4'));
     if(model>=0)showCar(model);
     if(cars[ci]?.id==='a4'){
       tune=1;showCar(ci);
       prefs.view=launch.get('view')==='chase'?'chase':'cockpit';
       hudStyle=launch.get('hud')==='full'?'full':storage.get('hudStyle','immersive')==='full'?'full':'immersive';syncTools()
     }
   }
   showRoute(routes.findIndex(r=>r.id==='east'));grid.show()
 }
 else if(launch.get('play')==='cinematic'&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,view:'chase',rain:0,light:'clock',hour:-1,clockZone:'IST',weatherMode:'live',density:'live',opponent:'solo'});
   showRoute(routes.findIndex(r=>r.id==='hosur'));grid.show()
 }
 else if(launch.get('play')==='sunset'&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,view:'chase',rain:0,light:'dusk'});
   showRoute(routes.findIndex(r=>r.id==='airport'));grid.show()
 }
 else if(launch.get('play')==='online'&&typeof grid!=='undefined')grid.show(true);
 else if(['boards','delhi'].includes(launch.get('play'))&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,density:'live',view:'cockpit'});
   showRoute(routes.findIndex(r=>r.id===(launch.get('play')==='delhi'?'outer-del':'cooke')));grid.show()
 }
 else if(launch.get('play')==='long'&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:true,reverse:false,density:'live'});
   showRoute(routes.findIndex(r=>r.id==='airport'));grid.show()
 }
 else if(launch.get('play')==='cars'&&typeof grid!=='undefined')grid.pick();
 else if(launch.get('play')==='jam'&&typeof grid!=='undefined'){
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false});
   showRoute(routes.findIndex(r=>r.id==='east'));grid.show(false,true)
 }
 else if(launch.get('play')==='drive'&&typeof grid!=='undefined')grid.show();
 else if(['espresso','ap','songs','mix','playlist'].includes(launch.get('fm'))){openPage('radio')}
 else if(launch.get('fm')==='kannada'&&typeof rushRadio!=='undefined'){panel='radio';rushRadio.kannada()}
 else if(launch.has('sponsor'))openPage('sponsor');
 else commute.boot(fromSetup||typeof welcome!=='undefined');
 window.addEventListener('hashchange',()=>{if(mode==='home'&&window.location.hash.includes('ghost='))commute.boot(false)})
}

if(typeof welcome!=='undefined')welcome.boot();
if(typeof pitStop!=='undefined')pitStop.boot();
document.getElementById?.('ignition')?.remove?.();
