'use strict';
// Every driver starts a free drive by picking a direction. Fixed missions,
// replays and saved trips retain their original grid.
const grid=(()=>{
 let direction=false,bots=1,density;
 function show(online=false,jam=false){
  if(mode!=='home')return;
  if(!online&&missionOf(selectedRoute()))return start();
  direction=!!prefs.reverse;
  density=jam?'jam':prefs.density;
  bots=prefs.opponent==='solo'?0:prefs.bots||1;
  panel=online?'online':'grid';
  paint()
 }
 let carReturn='grid';
 function pick(from=panel){
   if(mode!=='home')return;
   if(!['grid','online'].includes(from)){
     direction=!!prefs.reverse;
     density=prefs.density;bots=prefs.opponent==='solo'?0:prefs.bots||1;
     if(prefs.job)prefs.job=null
   }
   carReturn=from==='online'?'online':'grid';panel='pickCar';
   sheet('Choose your car','<div class="region">'+cars.length+' used cars · '+(carReturn==='online'?'Everyone races your choice':'Tap a car to continue')+'</div><div class="carGrid">'+
    cars.map((c,i)=>'<button data-cmd="pick-'+i+'" aria-pressed="'+(ci===i)+'"><img alt="" src="art/'+(c.sprite||c.id)+'.webp"><strong>'+c.name+'</strong><span>'+c.year+' · '+c.engine+'</span></button>').join('')+
    '</div>'+btn('returnGrid','Back to race setup'))
 }
 function paint(){
  const online=panel==='online',r=runRoute(ri,online?false:prefs.longDrive,online?null:prefs.section,direction);
  const dir=(rev)=>'<button data-cmd="dir'+Number(rev)+'" aria-pressed="'+(direction===rev)+'"><span>'+(rev?'↶':'↗')+'</span>'+directionLabel(r,rev)+'</button>';
  const cpu='<div class="region">AI rivals</div><div class="presets racers">'+[0,1,2,3].map(n=>'<button data-cmd="cpu'+n+'" aria-pressed="'+(n===bots)+'">'+(n?n+' AI':'Solo')+'</button>').join('')+'</div>';
  sheet(online?'Multiplayer':'Which direction?',
   '<div class="gridline"><b>'+r.name+(typeof visualStyle!=='undefined'&&visualStyle==='3d'?' · 3D':'')+'</b><span>'+kmLabel(r.length/1000)+'</span></div>'+
   '<button class="gridCar" data-cmd="pickCar"><img alt="" src="art/'+(cars[ci].sprite||cars[ci].id)+'.webp"><b>'+cars[ci].name+'<small>'+cars[ci].engine+'</small></b><strong>Change car</strong></button>'+
   (typeof engineRoom==='undefined'?'':engineRoom.button())+
   '<div class="routeDiagram"><canvas id="gridRoute" aria-label="Selected route"></canvas></div>'+
   '<p class="goPlaces">'+r.stops[0]+' → '+(r.loop?'via '+r.stops[1]:r.stops.at(-1))+'</p>'+
   '<div class="presets gridDirs">'+dir(false)+dir(true)+'</div>'+
   (online?'<p>Invite friends to race the full sprint. Everyone gets the same stock '+cars[ci].name+', time and weather. All players tap Ready to start together.</p>'+
     '<div class="teamModes">'+btn('make2','1 vs 1',true)+btn('make4','2 vs 2',true)+'</div>'+
     '<p class="note">Teams alternate by join order. Lowest combined time wins. Each hit adds 3s and each red adds 5s. Every 100 points cuts 1s, up to 15s. A clean pass earns 10 points.</p>'+
     btn('practice','Practise with AI'):
     (density==='jam'?'<p class="matchTip">Solo traffic jam · Brake for the queue. Watch for the gap when traffic moves.</p>':prefs.longDrive?'<p class="note">Long drives are solo and save as you go.</p>':cpu)+
     (density==='empty'&&!bots?'<p class="matchTip">Practise a drift. Build speed, steer and tap Brake. Release it and steer the other way to catch the slide.</p>':'')+
     btn('gridGo',icon('flag')+(density==='jam'?'Drive in traffic':prefs.longDrive?'Start drive':'Start race'),true)+
     '<div class="teamModes">'+btn('online','Multiplayer')+btn('nearby',icon('pin')+'Use my location')+'</div>'+btn('jam',density==='jam'?'Switch to adaptive traffic':'Try a traffic jam'))+
   (online||typeof foodTrail==='undefined'?'':foodTrail.button(r))+
   '<button class="mapOther" data-cmd="routes">Change route '+icon('next')+'</button>');
  drawRouteMap($('#gridRoute'),r,0,false,0)
 }
 function action(cmd){
  if(cmd==='pickCar'){pick();return true}
  if(panel==='pickCar'&&(cmd==='returnGrid'||/^pick-[0-9]+$/.test(cmd))){
   if(cmd!=='returnGrid')showCar(Number(cmd.slice(5)));
   panel=carReturn;paint();return true
  }
  if(cmd==='grid'){show();return true}
  if(cmd==='online'){show(true);return true}
  if(cmd==='nearby'){nearbySheet();return true}
  if(!['online','grid'].includes(panel))return false;
  if(/^dir[01]$/.test(cmd)){direction=cmd==='dir1';paint()}
  else if(/^cpu[0-3]$/.test(cmd)){bots=+cmd.slice(-1);paint()}
  else if(cmd==='practice'){panel='grid';paint()}
  else if(cmd==='make2'||cmd==='make4')duel.create(+cmd.slice(-1),direction);
  else if(cmd==='jam'){density=density==='jam'?'live':'jam';paint()}
  else if(cmd==='gridGo'){
    prefs.reverse=direction;
    prefs.density=density;
    if(!prefs.longDrive&&prefs.density!=='jam'){
      prefs.opponent=!bots?'solo':prefs.opponent==='pro'?'pro':'club';
      prefs.bots=bots||1
    }
    storage.set('prefs',prefs);showRoute(ri);start()
  }else return false;
  return true
 }
 return {show,action,paint,pick,currentRoute:()=>runRoute(ri,prefs.longDrive,prefs.section,direction)}
})();
// Short, non-graphic callouts remain readable without audio.
function streetReaction(kind){
 if(kind==='person'&&typeof issueChallan==='function')issueChallan(g,'pedestrian');
 const lines={
   person:['Ayyo, nodi!','Arre, dekh ke!','Swalpa slow, guru!','Bhai, sambhal!'],
   bus:['Guru, bus-u!','Arre, bus hai!'],
   suv:['En guru idu?','Bhai, side de!'],
   bike:['Swalpa jaaga kodi!','Arre, aaram se!'],
   auto:['Auto, maga!','Bhai, indicator?'],
   car:['Enappa idu?','Arre yaar!']
 };
 const phrases=lines[kind]||lines.car;
 message(phrases[(g.hits+g.checkpoint)%phrases.length],'hit',1.12);
 if(kind==='person'||kind==='suv'||kind==='bike')sound.tick(195,.14,'triangle',.18,115)
}
