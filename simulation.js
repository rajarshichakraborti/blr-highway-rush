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
