'use strict';
// Per-drive wear. Speeds in km/h, side impulses in m/s and mass in kg.
// Effects are bounded so even a badly damaged car can finish the route.
const collisionDamage=(()=>{
 const zones=['front','rear','left','right'];
 const percent=n=>Number.isFinite(n)?clamp(n,0,100):0;
 function setup(g,saved){
   g.damage={};g.wheelShock=0;
   for(const key of ['total',...zones])g.damage[key]=percent(saved?.damage?.[key]);
 }
 function wear(g,{zone,loss=0,side=0,mass=1600,kind}){
   if(!zones.includes(zone))return;
   const change=Math.hypot(Math.max(0,loss),Math.abs(side)*4.8);
   if(!Number.isFinite(change)||change<.2)return;
   if(!g.damage)setup(g);
   const d=g.damage;
   // A barrier has little give. A light bike triggers avoidance braking,
   // which should not be counted as a full transfer of crash energy.
   const scale=kind==='kerb'?.54:mass<350?.31:mass<800?.68:mass>5000?1.18:1;
   const amount=clamp((.65+change*.25+change*change*.0036)*scale,.5,49);
   d.total=percent(d.total+amount);
   d[zone]=percent(d[zone]+amount*2.25);
   return true
 }
 // The shared car catalogue and sprite cache must remain pristine. Attach
 // wear only to this driver's instance, for its lifetime on the road.
 const opposite={front:'rear',rear:'front',left:'right',right:'left'};
 function vehicle(o,zone,loss,side,mass,reverse=false){
   if(!o||o.hidden||o.ghost||o.finishTime)return;
   wear(o,{zone:reverse?opposite[zone]:zone,loss,side,mass})
 }
 function add(g,event){
   if(!wear(g,event))return;
   // A side impact can kick the wheels out of alignment for a moment. An
   // ordinary brush or a bike contact should leave only panel marks.
   if((event.zone==='left'||event.zone==='right')&&(event.mass??1600)>=800){
     const impulse=Math.hypot(event.loss||0,(event.side||0)*4.8);
     const strength=clamp((impulse-17)/30,0,1);
     if(strength>Math.abs(g.wheelShock||0))g.wheelShock=(event.zone==='left'?-1:1)*strength
   }
   if(event.kind==='thar'&&g.pursuit){
     const kg=g.car.weight||1650,ratio=kg/event.mass;
     vehicle(g.pursuit,event.zone,event.loss*ratio,event.side*ratio,kg,true)
   }
   if(typeof driverTalk!=='undefined')driverTalk.clearMeter(g)
 }
 // An intact radiator and drivetrain shrug off a few parking scrapes.
 // Scale mechanical loss above that band to keep the original worst case.
 const wearLoad=g=>clamp((g.damage.total-6)/94,0,1);
 function power(g){return 1-.28*wearLoad(g)}
 function speed(g){return 1-.22*wearLoad(g)}
 function cooling(g){return 1-.48*clamp((percent(g.damage.front)-24)/76,0,1)}
 function hotRisk(g){return !g.daily&&!g.mission&&!g.multi&&cooling(g)<.96}
 function summary(g){
   if(!g.damage?.total)return '';
   let details=wearLoad(g)?' · Acceleration −'+Math.round((1-power(g))*100)+'% · Top speed −'+Math.round((1-speed(g))*100)+'%':' · Cosmetic only';
   if(hotRisk(g))details+=' · Cooling −'+Math.round((1-cooling(g))*100)+'%';
   if(Math.abs(g.wheelShock||0)>.1)details+=' · Steering recovering';
   return '<p class="wearNote">Damage '+Math.round(g.damage.total)+'%'+details+'</p>'
 }
 function hud(g){
   const meter=$('#damage');
   if(!meter)return;
   const value=Math.round(g.damage.total);
   const label=Math.abs(g.wheelShock||0)>.1?'Wheel hit':hotRisk(g)?'Radiator hit':'Damage';
   const key=label+value;
   if(meter.dataset.value===key)return;
   meter.dataset.value=key;
   meter.hidden=!value;
   meter.classList.toggle('severe',value>=60);
   meter.textContent=value+'% · '+label
 }
 return {setup,add,vehicle,power,speed,cooling,summary,hud}
})();
