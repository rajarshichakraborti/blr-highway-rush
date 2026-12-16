'use strict';
// Per-drive wear. Speeds in km/h, side impulses in m/s and mass in kg.
// Effects are bounded so even a badly damaged car can finish the route.
const collisionDamage=(()=>{
 const zones=['front','rear','left','right'];
 const percent=n=>Number.isFinite(n)?clamp(n,0,100):0;
 function setup(g,saved){
   g.damage={};g.wheelShock=0;
   for(const key of ['total','tyre','alignment',...zones])g.damage[key]=percent(saved?.damage?.[key]);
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
   if(zone==='left'||zone==='right'||kind==='kerb'){
     d.tyre=percent((d.tyre||0)+amount*(kind==='kerb'?1.35:.9));
     d.alignment=percent((d.alignment||0)+amount*.63);
   }
   return true
 }
 // The shared car catalogue and sprite cache must remain pristine. Attach
 // wear only to this driver's instance, for its lifetime on the road.
 const opposite={front:'rear',rear:'front',left:'right',right:'left'};
 function vehicle(o,zone,loss,side,mass,reverse=false){
   if(!o||o.hidden||o.ghost||o.finishTime)return;
   wear(o,{zone:reverse?opposite[zone]:zone,loss,side,mass})
 }
 function repair(g){if(!g.damage)return 0;const before=g.damage.total;setup(g);return before}
 function add(g,event){
   if(!wear(g,event))return;
   const energy=Math.hypot(event.loss||0,(event.side||0)*4.8),force=clamp(energy/65,.08,1);
   g.crashFX={t:g.time||0,force,zone:event.zone,metal:(event.mass||1600)>300};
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
 function grip(g){return 1-.23*percent(g.damage?.tyre)/100-.09*percent(g.damage?.alignment)/100}
 function summary(g){
   if(!g.damage?.total)return '';
   let details=wearLoad(g)?' · Acceleration −'+Math.round((1-power(g))*100)+'% · Top speed −'+Math.round((1-speed(g))*100)+'%':' · Cosmetic only';
   if(hotRisk(g))details+=' · Cooling −'+Math.round((1-cooling(g))*100)+'%';
   if(g.damage.tyre>3)details+=' · Tyres '+Math.round(g.damage.tyre)+'% worn';
   if(g.damage.alignment>3)details+=' · Alignment '+Math.round(g.damage.alignment)+'% off';
   if(Math.abs(g.wheelShock||0)>.1)details+=' · Steering recovering';
   return '<p class="wearNote">Damage '+Math.round(g.damage.total)+'%'+details+'</p>'
 }
 // Short-lived deterministic impact particles, in both 3D and classic.
 // No extra physics impulses; the actual collision solver remains authoritative.
 function sparks(c,g,w,h,cabin){
   const fx=g.crashFX;if(!fx)return;
   const age=g.time-fx.t;
   if(age<0||age>.72)return;
   const a=1-age/.72,side=fx.zone==='left'?-1:fx.zone==='right'?1:0;
   const x=w*(.5+side*(cabin?.28:.13)),y=h*(cabin?.64:fx.zone==='rear'?.79:.62);
   const scale=Math.min(w,h)*(.11+.22*fx.force);
   c.save();c.globalCompositeOperation='screen';
   for(let i=0;i<Math.ceil(5+24*fx.force);i++){
     const theta=i*2.39996,reach=.35+(i%7)*.11;
     const vx=Math.cos(theta)*reach+side*.35,vy=Math.sin(theta)*reach*.62-.18;
     const px=x+vx*scale*age*2.7,py=y+vy*scale*age*2.7+age*age*scale*.78;
     c.globalAlpha=a*(1-i%5*.11);
     c.strokeStyle=fx.metal?(i%3?'#ffbd55':'#fff3c4'):'#c3c4bb';c.lineWidth=Math.max(1,scale*.01);
     c.beginPath();c.moveTo(px-vx*scale*.10*a,py-vy*scale*.1*a);c.lineTo(px,py);c.stroke()
   }
   c.restore()
 }
 function cameraJolt(g){const f=g.crashFX,age=f?g.time-f.t:1;return f&&age>=0&&age<.56?f.force*Math.exp(-age*5)*Math.sin(age*43)*.021:0}
 function hud(g){
   const meter=$('#damage');
   if(!meter)return;
   const value=Math.round(g.damage.total);
   const label=Math.abs(g.wheelShock||0)>.1?'Wheel hit':hotRisk(g)?'Radiator hit':g.damage.tyre>18?'Tyre wear':'Damage';
   const key=label+value;
   if(meter.dataset.value===key)return;
   meter.dataset.value=key;
   meter.hidden=!value;
   meter.classList.toggle('severe',value>=60);
   meter.textContent=value+'% · '+label
 }
 return {setup,repair,add,vehicle,power,speed,cooling,grip,summary,hud,sparks,cameraJolt}
})();
