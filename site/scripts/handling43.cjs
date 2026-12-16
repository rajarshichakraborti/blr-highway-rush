'use strict';
// Fixed-speed rack comparisons isolate steering from throttle. Run from either
// checkout with node scripts/handling43.cjs [public directory].
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||(fs.existsSync('public/handling.js')?'public':'.');
const src=['data','tuning','drive','damage','handling','simulation'].map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
const {cars,driveModes,prefs,specs,roadSim,handleCar,a4Traction,brakeForce,gripLimit,feel,gripHUD,cue}=Function('document',src+`
 const prefs={drive:1,rain:0},cue={},$=()=>cue;
 let steeringFeel='responsive';
 return {cars,driveModes,prefs,specs,roadSim,handleCar,a4Traction,brakeForce,gripLimit,feel:v=>steeringFeel=v,gripHUD,cue}
`)({addEventListener(){}});
function car(id='a4',speed=80,extra={}){
 const car=cars.find(c=>c.id===id);
 const g={car,stats:specs(car,0),route:{urban:true,length:2000},v:speed,x:0,vx:0,steer:0,under:0,over:0,
  yaw:0,slip:0,time:0,dist:0,path:{curve:new Float32Array(600)},...extra};
 roadSim.setup(g,null,g.tharRun);
 return g
}
function step(g,value,dt=.01,legacy=false){
 const v=g.v;
 if(legacy){
   g.axis=(g.axis||0)+(value-(g.axis||0))*(1-Math.exp(-24*dt));
   value=g.axis
 }
 handleCar(g,dt,driveModes[prefs.drive],g.v/g.stats.top,value,true);
 g.v=v;g.time+=dt;
 assert.ok(Number.isFinite(g.x+g.vx+g.steer+g.slip+g.bodyRoll));
 assert.ok(Math.abs(g.steer)<=1&&Math.abs(g.vx)<=8)
}
function trial(id,dt=.01,legacy=false,side=1,assist=false){
 const g=car(id,80,{assist});
 if(legacy)g.chassis=null;
 const run=(value,seconds)=>{for(let i=0;i<Math.round(seconds/dt);i++)step(g,value,dt,legacy)};
 run(.76*side,.1);
 const bite=g.steer*side;
 run(.76*side,.4);
 const x=g.x;
 let reverse=0;
 while(side*g.vx>0&&reverse<1){run(-.76*side,dt);reverse+=dt}
 assert.ok(reverse<1,'did not reverse');
 run(-.76*side,.4);
 const last=g.x;
 run(0,1.5);
 return {bite,x,reverse,tail:Math.abs(g.x-last),settled:g.steer,side:g.vx}
}
for(const id of cars.map(c=>c.id))for(const mode of [0,1,2])for(const assist of [false,true]){
 prefs.drive=mode;
 const current=trial(id,.01,false,1,assist),past=trial(id,.01,true,1,assist);
 const left=trial(id,.01,false,-1,assist);
 assert.ok(current.bite>past.bite*1.23&&current.bite<.9);
 assert.ok(current.reverse<past.reverse&&current.reverse<=.36,id+' direction change');
 assert.ok(current.tail<past.tail&&current.tail<.67,id+' release');
 assert.ok(Math.abs(left.x+current.x)<1e-9&&left.reverse===current.reverse);
 assert.equal(current.settled,0);
 assert.ok(Math.abs(current.side)<.002);
 for(const hz of [30,60,120]){
  const other=trial(id,1/hz,false,1,assist);
  assert.ok(Math.abs(other.x-current.x)<.085&&Math.abs(other.tail-current.tail)<.10)
 }
}
prefs.drive=1;
for(const speed of [30,80,125,210]){
 const axes=['classic','responsive','quick'].map(v=>{
   feel(v);const g=car('a4',speed);
   for(let i=0;i<10;i++)step(g,.5);return g.steer
 });
 if(speed<155)assert.ok(axes[0]<axes[1]&&axes[1]<axes[2]);
 else assert.deepEqual(axes,[axes[0],axes[0],axes[0]]);
}
feel('responsive');
const start=car(),dynamic=car(),wet=car();
const first=a4Traction(start,12,.01);let last=first;
for(let i=0;i<35;i++){
 const f=a4Traction(start,12,.01);assert.ok(f>=last&&f<=12);last=f
}
assert.ok(first>7&&first<11&&last>11.9);
assert.equal(a4Traction(start,-6,.01),-6);
start.brake=true;
const bite=-a4Traction(start,-brakeForce(start),.01);
let full;
for(let i=0;i<25;i++)full=-a4Traction(start,-brakeForce(start),.01);
assert.ok(bite>full*.7&&bite<full*.9);
dynamic.longG=.61;wet.longG=-.63;
for(let i=0;i<40;i++){step(dynamic,0);step(wet,0)}
assert.ok(dynamic.chassis.transfer>0&&wet.chassis.transfer<0);
assert.ok(a4Traction(dynamic,33,.01)<a4Traction(wet,33,.01));
wet.wetness=1;
assert.ok(gripLimit(wet)<gripLimit(dynamic));
for(const [wetness,axis,label] of [[0,.61,'Grip limit'],[1,.44,'Wet road']]){
 const g=car('a4',118,{wetness});
 for(let i=0;i<12;i++)step(g,axis);
 gripHUD(g);assert.equal(cue.hidden,true);
 for(let i=0;i<68;i++)step(g,axis);
 assert.ok(g.chassis.gripTime>.25);
 gripHUD(g);assert.equal(cue.hidden,false);assert.equal(cue.textContent,label+' · ease off');
 for(let i=0;i<160;i++)step(g,0);
 gripHUD(g);assert.equal(cue.hidden,true)
}
for(const settings of [{daily:{cup:true}},{multi:true},{tharRun:true}]){
 const g=car('a4',100,settings);
 assert.equal(g.chassis,null);
 assert.equal(g.roadSim,false);
 assert.equal(a4Traction(g,30,.01),30)
}
assert.ok(car('bmw',80,{mission:{id:'pickup'}}).chassis);
const current=trial('a4'),past=trial('a4',.01,true);
console.log('PASS road steering at 30–120 Hz across all cars, drive modes and assists, pedal travel, grip, race isolation');
console.log('A4 switched direction in',current.reverse.toFixed(2),'s vs',past.reverse.toFixed(2),'s. Lateral travel on release',current.tail.toFixed(2),'m vs',past.tail.toFixed(2),'m.');
