'use strict';
// CPU-only road physics. Run with node scripts/road-feel.cjs public.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||'.';
const source=['data','tuning','drive','damage','instruments','handling'].map(f=>fs.readFileSync(path.join(root,f+'.js'),'utf8')).join('\n;\n');
const api=Function('document','prefs','message',source+';return {cars,specs,prefs,driveModes,handleCar,brakeForce,collisionDamage,powertrain,cornerAhead}')({addEventListener(){}},{drive:1,rain:false},()=>{});
const {prefs,driveModes,handleCar,brakeForce,collisionDamage:damage,powertrain,cornerAhead}=api;
function road(id,speed=100,radius=0,wet=false){
 const car=api.cars.find(c=>c.id===id),curve=new Float32Array(600).fill(radius?1/radius:0);
 const g={car,stats:api.specs(car,0),route:{urban:true},v:speed,x:0,vx:0,steer:0,under:0,over:0,
    yaw:0,slip:0,time:0,dist:0,path:{curve}};
 prefs.rain=wet;
 damage.setup(g);powertrain.setup(g);
 return g
}
function tick(g,hz,input=0,throttle=false){
 const dt=1/hz,ratio=g.v/g.stats.top;
 if(g.brake)g.v=Math.max(0,g.v-dt*brakeForce(g));
 handleCar(g,dt,driveModes[prefs.drive],ratio,input,throttle);
 g.time+=dt;g.dist+=g.v*dt/3.6;
 assert.ok(Number.isFinite(g.dist+g.x+g.yaw+g.bodyRoll));
}
function stop(id,hz,wet,radius){
 const g=road(id,100,radius,wet);
 g.brake=true;
 for(let n=0;n<hz*10&&g.v>0;n++)tick(g,hz);
 assert.equal(g.v,0);
 return g.dist
}
for(const {id} of api.cars){
 for(const hz of [30,60,120]){
   const dry=stop(id,hz,false),wet=stop(id,hz,true),bend=stop(id,hz,false,83);
   assert.ok(wet>dry&&bend>dry,id+' stops must be longer in rain and loaded turns');
   assert.ok(Math.abs(dry-stop(id,60,false))<.4,id+' refresh rate dependence');
   for(const [zone,sign] of [['left',-1],['right',1]]){
     const g=road(id,85);
     damage.add(g,{zone,loss:5,side:.4,mass:1000});
     assert.ok(g.damage[zone]>0);
     assert.equal(damage.power(g),1);
     assert.equal(damage.speed(g),1);
     assert.equal(g.wheelShock,0);
     damage.add(g,{zone,loss:45,side:5,mass:1600});
     assert.equal(g.wheelShock,sign);
     tick(g,hz);
     assert.ok(sign*g.steer>0);
     for(let n=0;n<3*hz;n++)tick(g,hz);
     assert.equal(g.wheelShock,0);
     assert.ok(Math.abs(g.x)<1.2,'temporary steering pull exceeded lane width');
   }
 }
}
function turn(id,wet=false){
 const g=road(id,120,83,wet);
 const cue=cornerAhead(g,0,g.v);
 assert.equal(cue.dir,1);
 for(let n=0;n<60;n++)tick(g,60,0,true);
 assert.ok(g.x<0,'too-fast turn must run wide');
 return {...g,target:cue.target}
}
const a=turn('a4'),q=turn('q7'),b=turn('bmw');
assert.ok(q.bodyRoll>a.bodyRoll&&a.bodyRoll>b.bodyRoll);
assert.ok(q.target<a.target&&a.target<b.target);
assert.ok(turn('a4',true).target<a.target);
assert.ok(a.under>a.over&&q.under>q.over&&b.over>b.under);
for(const g of [a,q,b]){
 const id=g.car.id;
 const metres=stop(id,60,false),rain=stop(id,60,true);
 console.log(id,'100–0 at 60 Hz',metres.toFixed(1)+' m dry',rain.toFixed(1)+' m wet','83 m bend cue',g.target+' km/h');
}
function cooling(zone){
 const g=road('a4');
 damage.add(g,{zone,loss:90,side:1,mass:5000});
 g.motorState.heat=.81;
 for(let i=0;i<60;i++)powertrain.step(g,1/60,false);
 assert.ok(g.motorState.heat<.81);
 assert.ok(damage.power(g)>.5&&damage.speed(g)>.5);
 return g.motorState.heat
}
assert.ok(cooling('front')>cooling('rear')+.05);
console.log('PASS combined grip, car-specific roll, heat loss, cosmetic scrapes and steering recovery');
// 100 m approach to 110 m of constant-radius corner. Coast at a set speed to
// isolate the tyre model and deliberately leave out barriers and traffic.
function approach(id,wet,brakeAt,speed=120){
 const g=road(id,speed,0,wet);
 g.path.curve.fill(1/83,100,210);
 const target=cornerAhead(g,100,g.v).target;
 let peak=0,wide=0,warning=0;
 while(g.dist<210&&g.time<15){
   const cue=cornerAhead(g,g.dist,g.v);
   if(!warning&&g.dist<100&&cue.best<g.v+4&&cue.target<g.v-1)warning=100-g.dist;
   g.brake=g.dist>=brakeAt&&g.v>target;
   tick(g,60,0,!g.brake);
   peak=Math.max(g.slip,peak);wide=Math.max(wide,Math.abs(g.x));
 }
 assert.ok(g.dist>=210);
 return {peak,wide,warning}
}
for(const id of ['a4','q7','bmw']){
 for(const wet of [true,false]){
   const early=approach(id,wet,30),late=approach(id,wet,100);
   assert.ok(early.peak<.1&&late.peak>.25&&early.wide<late.wide);
   assert.ok(approach(id,wet,Infinity,220).wide>4.8);
 }
 assert.ok(approach(id,true,100).warning>approach(id,false,100).warning);
}
console.log('PASS early brake, 120 km/h late brake, 220 km/h open entry and wet cues');
