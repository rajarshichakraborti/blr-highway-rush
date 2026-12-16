'use strict';
// Shared between the garage, the HUD and the pause screen.
const driveModes=[
 {name:'Comfort', response:.78, steering:.86, engine:.76, top:.89, note:'Road-paced acceleration and softer turn-in. The A4 uses its CVT in D.'},
 {name:'Auto', response:1, steering:1, engine:1, top:1, note:'Balanced throttle and steering for traffic.'},
 {name:'Dynamic', response:1.25, steering:1.16, engine:1.19, top:1, note:'S mode · Faster launch, higher revs and sharper turn-in. Watch the heat.'}
];
let mapRoute=0, mapLong=false, mapFocus=-1,mapSection=null,mapReverse=false;
const selectedRoute=(i=ri)=>runRoute(i,prefs.longDrive,prefs.section,(prefs.job?['pickup','friend'].includes(prefs.job):prefs.reverse));
const previewRoute=()=>runRoute(mapRoute,mapLong,mapSection,mapReverse);
function directionLabel(r,reverse){
 if(r.loop)return reverse?'Anticlockwise':'Clockwise';
 return 'To '+routes[r.i].stops[reverse?r.from:r.to]
}
function isNight(route){return lighting()==='night'||(prefs.light==='route'&&route.theme==='local')}
function skyName(route){return isNight(route)?'nightsky':lighting()==='dusk'?'sky0':lighting()==='day'||route.theme==='local'?(route.theme==='country'?'sky2':route.theme==='airport'?'sky1':'sky2'):route.art}
function recordKey(route){return [route.id+(route.custom?'_'+route.from+'_'+route.to:'')+(route.reverse?'_reverse':''),route.longDrive?'long':'short',prefs.density+(prefs.density==='live'&&replayHour()!==null?'@'+replayHour():'')].join('-')}
function presets(name,choices,active){
 return '<div class="presets">'+choices.map(([v,t])=>'<button data-pref="'+name+'" data-value="'+v+'" aria-pressed="'+(String(active)===String(v))+'">'+t+'</button>').join('')+'</div>'
}
function steeringSettings(){
 return '<div class="region">Steering sensitivity</div>'+
   presets('steeringFeel',[['classic','Classic'],['responsive','Responsive'],['quick','Quick']],steeringFeel)+
   '<p class="note">Quick reacts fastest to lane changes. Classic keeps the original feel. Extra sensitivity fades at high speed.</p>'+
   (typeof gyroSteering==='undefined'?'':gyroSteering.settings())
}
function usesCarMesh(){
 return visualStyle==='3d'&&typeof roadWorld!=='undefined'&&!roadWorld.unavailable()
}
function activeCarLook(){
 return prefs.carLook==='detail'?'detail':prefs.carLook==='legacy'&&usesCarMesh()?'legacy':'original'
}
function graphicsSettings(){
 const mesh=usesCarMesh(),look=activeCarLook();
 const looks=[['original','Original'],['detail','Detailed']];
 if(mesh)looks.splice(1,0,['legacy','Early 3D']);
 const note=look==='legacy'?'The first 3D models and original traffic.':
   look==='original'?(mesh?'Original car artwork on 3D bodywork.':'Original car artwork and traffic.'):
   mesh?'Sculpted bodywork, custom wheels and reflections.':'Enhanced glass, mirrors and brake lights.';
 return '<div class="region">Car style</div>'+presets('carLook',looks,look)+
   '<p class="note">'+note+' Switch graphics below to change the camera framing.</p>'+
   '<div class="region">Graphics</div>'+
   presets('visualStyle',[['cinematic','Cinematic'],['3d','WebGL 3D'],['standard','Standard']],visualStyle)+
   '<p class="note">'+(visualStyle==='3d'&&typeof roadWorld!=='undefined'&&roadWorld.unavailable()?'WebGL 2 unavailable. Using Classic 3D for this session.':'Cinematic shows more of the road. WebGL 3D brings the camera closer. Standard saves power.')+'</p>'+
   (typeof rushFeel!=='undefined'?rushFeel.settings():'')+
   (typeof hudStyle==='undefined'?'':'<div class="region">Driving display</div>'+presets('hudStyle',[['immersive','Immersive'],['full','Full controls']],hudStyle)+'<p class="note">Immersive clears the expanded radio and idle banter controls. Full controls brings them back; your driving controls, speed, map, warnings and camera remain available.</p>')
}
function handlingOptions(inRun){
 if(typeof selectedAssist!=='function'||(inRun&&g.tharRun))return '';
 return '<div class="region">Handling</div>'+presets('assist',[['easy','Easy'],['normal','Standard']],(inRun?g.assist:selectedAssist())?'easy':'normal')+
  '<p class="note">Easy helps you brake for bends, red lights and slower traffic. Hold boost to override it. Daily and online races use Standard.</p>'
}
function settingsSheet(){
 const inRun=mode==='paused';
 if(inRun&&(g.daily||g.multi))return sheet('Challenge settings','<p>Everyone gets the same car, drive mode, time, traffic and weather.</p>'+steeringSettings()+
 '<div class="region">Camera</div>'+presets('view',[['chase','Chase'],['cockpit','Cockpit']],prefs.view)+graphicsSettings()+(typeof horn==='undefined'?'':horn.settings())+(typeof driverTalk==='undefined'?'':driverTalk.settings())+(typeof engineRoom==='undefined'?'':engineRoom.button())+
 btn('audio',sound.enabled?'Mute engine & traffic':'Enable engine & traffic')+btn('help','How to play')+btn('close','Resume drive',true));
 sheet('Drive settings',handlingOptions(inRun)+(typeof cleanRun==='undefined'?'':cleanRun.settings())+'<div class="region">Drive mode</div>'+
  presets('drive',driveModes.map((m,i)=>[i,m.name]),prefs.drive)+
  '<p class="note">'+driveModes[prefs.drive].note+'</p>'+steeringSettings()+'<div class="region">Camera</div>'+
  presets('view',[['chase','Chase'],['cockpit','Cockpit']],prefs.view)+graphicsSettings()+(typeof horn==='undefined'?'':horn.settings())+(typeof driverTalk==='undefined'?'':driverTalk.settings())+(typeof engineRoom==='undefined'?'':engineRoom.button())+
  (inRun?'':'<div class="region">City weather</div>'+presets('weatherMode',[['live','Live city'],['manual','Manual']],prefs.weatherMode||'manual')+
   '<p class="note"><span id="weatherInfo">'+(typeof cityWeather!=='undefined'?cityWeather.status(cityWeather.cityOf(routes[ri])):'Local weather')+'</span> · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Weather data by Open-Meteo</a></p>')+
  '<div class="region">Weather</div>'+presets('rain',[[0,'Dry'],[1,'Monsoon']],prefs.rain)+(!inRun?'<div class="region">Dynamic weather</div>'+presets('weatherCycle',[['off','Fixed'],['on','Changing showers']],prefs.weatherCycle||'off'):'')+'<div class="region">Transmission</div>'+presets('gearbox',[['auto','Automatic'],['manual','Manual / paddles']],prefs.gearbox||'auto')+
  (inRun||missionOf(selectedRoute())?'':'<div class="region">Sprint rival</div>'+presets('opponent',[['solo','Solo'],['club','Club'],['pro','Pro']],prefs.opponent)+
   '<p class="note">Beat the marked car to the finish. Avoid contact. A hit costs speed and can damage your car. Missions and long drives are solo.</p>')+
  (inRun?'':btn('nearby',icon('pin')+' Use my location'))+conditionsPanel(inRun)+
  '<div class="region">Throttle</div>'+presets('autoGas',[[0,'Hold accelerator'],[1,'Auto accelerate']],prefs.autoGas)+
  '<p class="note">Auto accelerate takes over after your first press of the accelerator. Hold the brake to slow down.</p>'+
  '<div class="aux">'+btn('audio',sound.enabled?'Mute engine & traffic':'Enable engine & traffic')+btn(inRun?'help':'records',inRun?'Controls':'Best times')+'</div>'+
  (inRun?'':btn('help','How to play'))+
  btn('close',inRun?'Resume drive':'Done',true))
 updateReport(inRun?g.reading:garageRead);
}
function changePref(name,value){
 if((name==='rushMotion'||name==='rushPulse')&&typeof rushFeel!=='undefined')return rushFeel.set(name,value);
 if(name==='weatherMode'&&mode==='home'&&typeof cityWeather!=='undefined'){
  cityWeather.setMode(value);showRoute(ri);
  if(panel==='settings'){const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll}return
 }

 if(name==='roomContact'){prefs.roomContact=value==='on'?'on':'off';storage.set('prefs',prefs);if(panel==='online')grid.paint();return}
 if(name==='hornStyle'){if(['city','sport','truck'].includes(value)){prefs.hornStyle=value;storage.set('prefs',prefs);if(panel==='settings')settingsSheet()}return}
 if(name==='gyroSensitivity'&&typeof gyroSteering!=='undefined'){gyroSteering.setSensitivity(value);return}
 if(name==='hudStyle'&&typeof hudStyle!=='undefined'){
   if(!['full','immersive'].includes(value))return;
   hudStyle=value;storage.set('hudStyle',value);syncTools();
   if(panel==='settings'){const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll}return
 }
 if(name==='assist'&&typeof setAssist==='function'){
   if(g?.daily||g?.multi||g?.tharRun)return;
   setAssist(value==='easy');
   if(g)g.assist=selectedAssist();
   if(panel==='settings')settingsSheet();
   return
 }
 if(name==='banter'&&typeof driverTalk!=='undefined'){
   driverTalk.set(value);
   if(panel==='banter')driverTalk.open();
   else if(panel==='settings'){
    const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll
   }
   $('[data-pref=banter][aria-pressed=true]')?.focus({preventScroll:true});return
 }
 if(name==='steeringFeel'||name==='visualStyle'||name==='carLook'){
  if(name==='carLook'){
   if(!['original','legacy','detail'].includes(value))return;
   prefs.carLook=value;
   if(mode==='paused'&&g){g.repaint=true;drawFrame(g)}
  }else if(name==='steeringFeel'){
   if(!['classic','responsive','quick'].includes(value))return;
   steeringFeel=value
  }else{
   if(!['3d','cinematic','standard'].includes(value))return;
   visualStyle=value;
   if(mode==='paused'&&g){g.repaint=true;drawFrame(g)}
  }
  storage.set(name,value);
  if(panel==='settings'){
   const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll;
   $('[data-pref='+name+'][aria-pressed=true]')?.focus({preventScroll:true})
  }
  return
 }
 if((g?.daily||g?.multi)&&name!=='view')return;

 if(['rain','light','hour','weatherCycle'].includes(name)){
  prefs.weatherMode='manual';
  if(g?.liveWeather){g.liveWeather=false;delete g.wetness}
 }
 if(name==='rain'&&g?.weather){g.weather=null;delete g.wetness}
 if(name==='gearbox'&&g?.motorState)g.motorState.manual=value==='manual';
 prefs[name]=['drive','autoGas','rain'].includes(name)?Number(value):value;if(!g?.daily&&!g?.multi&&!g?.tharRun)storage.set('prefs',g?.weather?{...prefs,rain:g.weather.base}:prefs);
 if(mode==='home')showRoute(ri);
 else if(g){
  if(name==='light'){g.night=isNight(g.route);g.sky=art(skyName(g.route));prepareWorld(g)}
  syncTools();drawFrame(g)
 }
 if(panel==='settings'){const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll}
}
function syncTools(){
 const title=driveModes[prefs.drive].name;
 $('#driveMode').textContent=title;
 $('#driveLabel').textContent=prefs.rain?'Monsoon':'Drive settings';
 $('#race').classList.toggle('cockpit',prefs.view==='cockpit');
 if(typeof hudStyle!=='undefined')$('#race').classList.toggle('immersive',hudStyle==='immersive');
 $('#driveMode').classList.toggle('dynamic',prefs.drive===2);
 $('#race [data-cmd=camera]').classList.toggle('dynamic',prefs.view==='cockpit')
}
function routePicker(){
 pickRoute(ri,prefs.section,(prefs.job?['pickup','friend'].includes(prefs.job):prefs.reverse))
}
function pickRoute(i,section=null,reverse=section?.reverse??false,long=prefs.longDrive){
 panel='routes';mapRoute=i;mapLong=long;mapSection=section;mapFocus=-1;mapReverse=!!reverse;
 sheet('Route maps','<div class="filters">'+groups.map((n,i)=>'<button data-group="'+i+'">'+n+'</button>').join('')+
 '</div><div id="browser"><div id="choices"></div><div id="preview"></div></div>');
 selectGroup(routes[i].group,i)
}
function selectGroup(group,selection){
 for(const b of $$('[data-group]'))b.setAttribute('aria-pressed',Number(b.dataset.group)===group);
 const subset=routes.filter(r=>r.group===group);
 $('#choices').innerHTML=subset.map(r=>'<button data-choose="'+r.i+'">'+scene(r.i)+'<span><strong>'+r.name+'</strong><small>'+r.stops[0]+(r.loop?' · Loop':' → '+r.stops.at(-1))+'</small></span>'+icon('check')+'</button>').join('');
 showPreview(selection??subset[0].i)
}
function showPreview(i){
 if(mapRoute!==i){mapSection=null;mapReverse=false}
 mapRoute=i;mapFocus=-1;
 const r=previewRoute(),box=$('#preview');
 for(const b of $$('[data-choose]'))b.setAttribute('aria-pressed',Number(b.dataset.choose)===i);
 const chosen=$('[data-choose][aria-pressed=true]'),list=$('#choices');
 if(chosen.offsetLeft<list.scrollLeft||chosen.offsetLeft+chosen.offsetWidth>list.scrollLeft+list.offsetWidth)list.scrollLeft=chosen.offsetLeft-8;
 if(chosen.offsetTop<list.scrollTop||chosen.offsetTop+chosen.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=chosen.offsetTop-5;
 box.innerHTML='<div class="mapBox"><canvas id="atlas" aria-label="Map of '+r.name+'"></canvas></div><div class="mapWords"><h4>'+r.name+'</h4><button data-cmd="stops">'+r.points.length+' stops '+icon('next')+'</button></div><p>'+(r.custom?'Custom section · '+r.stops[0]+' → '+r.stops.at(-1)+(r.concept?' · Fictional route':''):r.about)+'</p>'+
  (typeof foodTrail==='undefined'?'':foodTrail.button(r))+
  '<div class="presets directions" role="group" aria-label="Which direction?">'+[false,true].map(rev=>'<button data-direction="'+Number(rev)+'" aria-pressed="'+(rev===mapReverse)+'"><span aria-hidden="true">'+(r.loop?(rev?'↺':'↻'):(rev?'←':'→'))+'</span> '+directionLabel(r,rev)+'</button>').join('')+'</div>'+
  endpoints(r)+
 '<div class="presets lengths">'+[[0,'Sprint',r.km],[1,'Long drive',r.longKm]].map(([v,t,k])=>'<button data-long="'+v+'" aria-pressed="'+(mapLong==v)+'">'+t+' · '+kmLabel(k)+'</button>').join('')+'</div>'+
 '<div class="goRow">'+btn('useRoute',icon('mapIcon')+'Select route',true)+'<button data-cmd="share" title="Copy setup link" aria-label="Copy setup link">'+icon('linkIcon')+'Copy link</button></div><p class="note">Illustrated routes and simulated distances for gameplay.</p>';
 if(typeof missionStamps==='function')missionStamps(r,box);
 if(typeof routeCheck!=='undefined')routeCheck.attach(r,box);
 paintAtlas()
}
function endpoints(r){
 const stops=routes[r.i].stops;
 function select(which,caption){
   const isStart=which==='from';
   const options=stops.map((n,j)=>(isStart?j<stops.length-1:j>0)?
    '<option value="'+j+'"'+(r[which]===j?' selected':'')+'>'+fmt(r.reverse?stops.length-j:j+1)+' · '+n+'</option>':'');
   return '<label>'+caption+'<select aria-label="'+caption+'" data-end="'+which+'">'+(r.reverse?options.reverse():options).join('')+'</select></label>'
 }
 return '<div class="endpoints">'+select(r.reverse?'to':'from','From')+select(r.reverse?'from':'to','To')+'<button data-cmd="resetSection" title="Full route" aria-label="Full route" '+(r.custom?'':'disabled')+'>↺</button></div>'
}
document.addEventListener('change',e=>{
 const side=e.target.dataset?.end;if(!side)return;
 const r=previewRoute(),s={route:mapRoute,from:r.from,to:r.to};
 s[side]=+e.target.value;
 if(s.from>=s.to){if(side==='from')s.to=routes[mapRoute].points.length-1;else s.from=0}
 mapSection=s;showPreview(mapRoute);$('[data-end='+side+']').focus({preventScroll:true})
});
function paintAtlas(){
 const canvas=$('#atlas');if(!canvas||!modal.open)return;
 const live=mode==='paused';
 canvas.dataset.live=String(live);
 drawRouteMap(canvas,live?g.route:previewRoute(),live?g.dist/g.route.length:0,false,mapFocus,live&&g.multi?duel.mapPeers():[]);if(live)window.drawTraffic?.($('#flowAtlas'),g)
}
function stopSheet(){
 const live=mode==='paused',r=live?g.route:previewRoute();
 mapFocus=live?g.checkpoint+1:-1;
 const title=live?'Route map':'Checkpoints';
 sheet(title,'<div id="routeDetails"><div><div class="mapBox'+(live?' trafficSplit':'')+'">'+(live?'<canvas id="flowAtlas" aria-label="Traffic for the next 150 metres"></canvas>':'')+'<canvas id="atlas" aria-label="Route map"></canvas></div>'+
 '<div class="mapWords"><h4>'+r.name+'</h4><b>'+kmLabel(r.length/1000)+'</b></div>'+
 '<p id="mapNote">'+(live?'Next · '+r.stops[mapFocus]+' in '+formatDistance(r.marks[mapFocus]-g.dist):r.custom?r.stops[0]+' → '+r.stops.at(-1):r.about)+'</p>'+(live?'<div class="flowLegend">150 m ahead · White arrow = you · <strong>Rivals</strong> · <b>Moving</b> · <i>Slow or crossing</i><br>Dots are riders. Diamonds are potholes.</div>':'')+'</div>'+
 '<div class="stopList">'+r.points.map(([name,,,type],i)=>'<button data-stop="'+i+'" class="'+(live&&i<=g.checkpoint?'past':'')+'" aria-pressed="'+(mapFocus===i)+'"><b>'+fmt(i+1)+'</b><span>'+name+(type?'<small>'+featureNames[type]+'</small>':'')+'</span><small>'+kmLabel(r.marks[i]/1000)+'</small></button>').join('')+'</div></div>'+
 (typeof foodTrail==='undefined'?'':foodTrail.button(r))+
 btn(live?'resume':'backToMap',live?'Resume drive':'Back to routes',true));
 const list=$('.stopList'),active=$('[data-stop][aria-pressed=true]');
 if(active)list.scrollTop=active.offsetTop-list.clientHeight*.36;
 paintAtlas()
}
function driveActions(d){
 if(d.direction!==undefined){
   mapReverse=d.direction==='1';showPreview(mapRoute);
   $('[data-direction="'+d.direction+'"]').focus({preventScroll:true});return true
 }
 if(d.pref!==undefined){changePref(d.pref,d.value);return true}
 if(d.choose!==undefined){showPreview(+d.choose);return true}
 if(d.group!==undefined){selectGroup(+d.group);return true}
 if(d.long!==undefined){mapLong=!!+d.long;for(const b of $$('[data-long]'))b.setAttribute('aria-pressed',b.dataset.long===d.long);return true}
 if(d.stop!==undefined){
   mapFocus=+d.stop;
   const live=mode==='paused',r=live?g.route:previewRoute();
   const metres=r.marks[mapFocus]-(live?g.dist:0);
   $('#mapNote').textContent=r.stops[mapFocus]+' · '+(metres<0?'Passed':formatDistance(metres)+(live?' ahead':' from start'));
   for(const b of $$('[data-stop]'))b.setAttribute('aria-pressed',b.dataset.stop===d.stop);
   paintAtlas();return true
 }
 return false
}
function restorePicker(){
 pickRoute(mapRoute,mapSection,mapReverse,mapLong)
}
function setRoute(){
 const r=previewRoute();
 prefs.job=null;prefs.section=r.custom?{route:r.i,from:r.from,to:r.to}:null;prefs.reverse=mapReverse;
 prefs.longDrive=mapLong;storage.set('prefs',prefs);showRoute(mapRoute);dismiss()
}
function syncMap(force=false){
 const now=performance.now();
 if(force||!g.mapUpdate||now-g.mapUpdate>=90){drawRouteMap($('#miniMap'),g.route,g.dist/g.route.length,true,-1,g.multi?duel.mapPeers():[]);window.drawTraffic?.($('#flowMap'),g);g.mapUpdate=now}
}
function saveTrip(){
 if(!g?.route.longDrive||g.dist<40||g.dist>=g.route.length||mode==='home')return;
 storage.set('trip',{...(g.service?repairService.save(g):{}),heat:g.motorState?.heat,hot:g.motorState?.hot,weather:g.weather?{base:g.weather.base}:null,id:g.route.id,ci,tune,dealerPref,prefs:g.weather?{...prefs,rain:g.weather.base}:prefs,dist:g.dist,time:g.time,reds:g.reds,dodges:g.dodges,potholes:g.potholes,lateAmbers:g.lateAmbers,unstaffedReds:g.unstaffedReds,challans:g.challans,x:g.x,hits:g.hits,damage:g.damage,passes:g.passes,peak:g.peak,charge:g.charge})
}
function savedTrip(){
 const trip=storage.get('trip',null);
 return trip&&routes.some(r=>r.id===trip.id)&&cars[trip.ci]?trip:null
}
function loadTrip(){
 const t=savedTrip();if(!t)return;
 Object.assign(prefs,{reverse:false},t.prefs,{longDrive:true,job:null});storage.set('prefs',prefs);tune=t.tune;dealerPref=t.dealerPref;storage.set('dealerPref',dealerPref);
 showCar(t.ci);showRoute(routes.findIndex(r=>r.id===t.id));start(t)
}
// A portable challenge contains only playable options. Music files, records and saved trips never leave this browser.
function setupUrl(){
 const r=panel==='routes'?previewRoute():selectedRoute(),url=new URL(window.location.href);
 url.search='';url.hash=new URLSearchParams({route:r.id,hour:prefs.hour,job:panel==='routes'?'':missionOf(r)?.id||'',from:r.from,to:r.to,km:r.longDrive?'long':'sprint',car:cars[ci].id,tune:tune?mapIndex():0,drive:prefs.drive,traffic:prefs.density,light:prefs.light,view:prefs.view,rain:prefs.rain,bots:prefs.bots||1,opponent:prefs.opponent}).toString();
 if(r.reverse)url.hash+='&reverse=1';
 return url.toString()
}
function openChallenge(){
 if(!window.location?.hash)return;
 const q=new URLSearchParams(window.location.hash.slice(1)),i=routes.findIndex(r=>r.id===q.get('route'));if(i<0)return;
 const car=cars.findIndex(c=>c.id===q.get('car'));
 if(car>=0)ci=car;ri=i;
 if(q.has('tune')){
   const n=Number(q.get('tune')),m=cars[ci].builds[n]||cars[ci].builds[0];
   tune=m.stage;if(n&&m.stage){prefs.tuner=m.kind;dealerPref=n===2;storage.set('dealerPref',dealerPref)}
 }
 if(q.has('hour')){const h=Number(q.get('hour'));prefs.hour=Number.isInteger(h)&&h>=0&&h<24?h:-1}
 const task=jobForRoute(q.get('job'),routes[i].id);
 prefs.job=task?.id||null;
 prefs.reverse=task?!!task.reverse:q.get('reverse')==='1';
 prefs.longDrive=q.get('km')==='long';
 prefs.section={route:i,from:Number(q.get('from')),to:Number(q.get('to'))};
 if(['0','1','2'].includes(q.get('drive')))prefs.drive=Number(q.get('drive'));
 if(['clock','route','night','day','dusk'].includes(q.get('light')))prefs.light=q.get('light');
 if(['chase','cockpit'].includes(q.get('view')))prefs.view=q.get('view');
 if(['0','1'].includes(q.get('rain'))){prefs.rain=Number(q.get('rain'));prefs.weatherMode='manual'}
 prefs.bots=clamp(Math.floor(+q.get('bots'))||1,1,3);
 if(['solo','club','pro'].includes(q.get('opponent')))prefs.opponent=q.get('opponent');
 if(['live','normal','light','empty','jam'].includes(q.get('traffic')))prefs.density=q.get('traffic');
 if(prefs.job){prefs.longDrive=false;prefs.section=null;if(['empty','light','jam'].includes(prefs.density))prefs.density='live'}
 storage.set('prefs',prefs);
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
async function copySetup(){
 const b=$('#modal [data-cmd=share]'),url=setupUrl();if(!b)return;
 const prev=b.innerHTML;
 try{
   await navigator.clipboard.writeText(url);
   b.innerHTML=icon('check')+'Copied';b.title='Setup link copied';setTimeout(()=>{b.innerHTML=prev;b.title='Copy setup link'},2000)
 }catch{
   let field=$('#manualCopy');
   if(!field){field=document.createElement('input');field.id='manualCopy';field.readOnly=true;field.setAttribute('aria-label','Copy this setup link');b.parentNode.after(field)}
   field.value=url;field.focus();field.select();field.setSelectionRange(0,url.length)
 }
}
