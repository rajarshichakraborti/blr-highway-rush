'use strict';
// Per-drive wear. Speeds in km/h, side impulses in m/s and mass in kg.
// Effects are bounded so even a badly damaged car can finish the route.
const collisionDamage=(()=>{
 const zones=['front','rear','left','right'];
 const percent=n=>Number.isFinite(n)?clamp(n,0,100):0;
 function setup(g,saved){
   g.damage={};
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
   if(event.kind==='thar'&&g.pursuit){
     const kg=g.car.weight||1650,ratio=kg/event.mass;
     vehicle(g.pursuit,event.zone,event.loss*ratio,event.side*ratio,kg,true)
   }
   if(typeof driverTalk!=='undefined')driverTalk.clearMeter(g)
 }
 function power(g){return 1-.0028*g.damage.total}
 function speed(g){return 1-.0022*g.damage.total}
 function summary(g){
   if(!g.damage?.total)return '';
   return '<p class="wearNote">Damage '+Math.round(g.damage.total)+'% · Acceleration −'+Math.round((1-power(g))*100)+'% · Top speed −'+Math.round((1-speed(g))*100)+'%</p>'
 }
 function hud(g){
   const meter=$('#damage');
   if(!meter)return;
   const value=Math.round(g.damage.total);
   if(meter.dataset.value===String(value))return;
   meter.dataset.value=String(value);
   meter.hidden=!value;
   meter.classList.toggle('severe',value>=60);
   meter.textContent='Damage '+value+'%'
 }
 return {setup,add,vehicle,power,speed,summary,hud}
})();
