'use strict';
// Shared between the garage, the HUD and the pause screen.
const driveModes=[
 {name:'Comfort', response:.78, steering:.86, engine:.76, top:.89, note:'Softer inputs and a lower cruising speed.'},
 {name:'Auto', response:1, steering:1, engine:1, top:1, note:'Balanced throttle and steering for traffic.'},
 {name:'Dynamic', response:1.25, steering:1.16, engine:1.19, top:1, note:'S mode · Faster launch, higher revs and sharper turn-in. Watch the heat.'}
];
let mapRoute=0, mapLong=false, mapFocus=-1,mapSection=null,mapReverse=false;
const selectedRoute=(i=ri)=>runRoute(i,prefs.longDrive,prefs.section,!prefs.job&&prefs.reverse);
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
function settingsSheet(){
 const inRun=mode==='paused';
 if(inRun&&(g.daily||g.multi))return sheet('Challenge settings','<p>Everyone gets the same car, drive mode, time, traffic and weather.</p>'+
 '<div class="region">Camera</div>'+presets('view',[['chase','Chase'],['cockpit','Cockpit']],prefs.view)+
 btn('audio',sound.enabled?'Mute engine':'Enable engine')+btn('help','How to play')+btn('close','Resume drive',true));
 sheet('Drive settings','<div class="region">Drive mode</div>'+
  presets('drive',driveModes.map((m,i)=>[i,m.name]),prefs.drive)+
  '<p class="note">'+driveModes[prefs.drive].note+'</p><div class="region">Camera</div>'+
  presets('view',[['chase','Chase'],['cockpit','Cockpit']],prefs.view)+
  '<div class="region">Weather</div>'+presets('rain',[[0,'Dry'],[1,'Monsoon']],prefs.rain)+
  (inRun||missionOf(selectedRoute())?'':'<div class="region">Sprint rival</div>'+presets('opponent',[['solo','Solo'],['club','Club'],['pro','Pro']],prefs.opponent)+
   '<p class="note">Beat the marked car to the finish. You can pass through it. Missions and long drives are solo.</p>')+
  (inRun?'':btn('nearby',icon('pin')+' Use my location'))+conditionsPanel(inRun)+
  '<div class="region">Throttle</div>'+presets('autoGas',[[0,'Hold accelerator'],[1,'Auto accelerate']],prefs.autoGas)+
  '<p class="note">Auto accelerate takes over after your first press of the accelerator. Hold the brake to slow down.</p>'+
  '<div class="aux">'+btn('audio',sound.enabled?'Mute engine':'Enable engine')+btn(inRun?'help':'records',inRun?'Controls':'Best times')+'</div>'+
  (inRun?'':btn('help','How to play'))+
  btn('close',inRun?'Resume drive':'Done',true))
 updateReport(inRun?g.reading:garageRead);
}
function changePref(name,value){
 if((g?.daily||g?.multi)&&name!=='view')return;

 prefs[name]=['drive','autoGas','rain'].includes(name)?Number(value):value;if(!g?.daily&&!g?.multi)storage.set('prefs',prefs);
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
 $('#driveMode').classList.toggle('dynamic',prefs.drive===2);
 $('#race [data-cmd=camera]').classList.toggle('dynamic',prefs.view==='cockpit')
}
function routePicker(){
 pickRoute(ri,prefs.section,!prefs.job&&prefs.reverse)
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
  '<div class="presets directions" role="group" aria-label="Which direction?">'+[false,true].map(rev=>'<button data-direction="'+Number(rev)+'" aria-pressed="'+(rev===mapReverse)+'"><span aria-hidden="true">'+(r.loop?(rev?'↺':'↻'):(rev?'←':'→'))+'</span> '+directionLabel(r,rev)+'</button>').join('')+'</div>'+
  endpoints(r)+
 '<div class="presets lengths">'+[[0,'Sprint',r.km],[1,'Long drive',r.longKm]].map(([v,t,k])=>'<button data-long="'+v+'" aria-pressed="'+(mapLong==v)+'">'+t+' · '+kmLabel(k)+'</button>').join('')+'</div>'+
 '<div class="goRow">'+btn('useRoute',icon('mapIcon')+'Select route',true)+'<button data-cmd="share" title="Copy setup link" aria-label="Copy setup link">'+icon('linkIcon')+'Copy link</button></div><p class="note">Illustrated routes and simulated distances for gameplay.</p>';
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
 drawRouteMap(canvas,live?g.route:previewRoute(),li                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               