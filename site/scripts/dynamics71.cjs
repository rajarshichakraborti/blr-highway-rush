'use strict';
// Run node scripts/dynamics71.cjs public from site/. Exercise production
// setup and control paths at display cadences including low-end phones.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||'public';
const src=['data','tuning','drive','damage','handling','simulation','rushRide','instruments'].map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
const {cars,driveModes,prefs,specs,roadSim,rushRide,handleCar,a4Ride,powertrain}=Function('document',src+`
 const prefs={drive:1,rain:0,opponent:'solo'},$=()=>({});
 return {cars,driveModes,prefs,specs,roadSim,rushRide,handleCar,a4Ride,powertrain}
`)({addEventListener(){}});
function make(id='a4',extra={}){
 const car=cars.find(c=>c.id===id);
 const g={car,stats:specs(car,0),route:{urban:true,length:2000},v:110,x:0,vx:0,steer:0,under:0,over:0,
   yaw:0,slip:0,time:0,dist:0,path:{curve:new Float32Array(2001)},charge:.19,...extra};
 roadSim.setup(g);rushRide.setup(g);
 return g
}
function run(hz,time,fn){for(let i=0;i<Math.round(hz*time);i++)fn(1/hz)}
function turn(g,hz,time,axis,gas=true){
 run(hz,time,dt=>{
   const speed=g.v;
   handleCar(g,dt,driveModes[prefs.drive],speed/g.stats.top,axis,gas);
   g.v=speed;g.time+=dt
 })
}
function near(a,b,tolerance=.00001){assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)}
for(const hz of [30,60,120]){
 const right=make(),left=make(),stock=make('a4',{ranked:true}),assisted=make('a4',{assist:true});
 for(const g of [right,left,stock,assisted])turn(g,hz,1,g===left?-1:1);
 const w=right.chassis.wheelLoads;
 near(w.fl+w.fr+w.rl+w.rr,1);near(w.fl,left.chassis.wheelLoads.fr);
 near(right.vx,-left.vx);
 assert.ok(w.fl>w.fr&&w.rl>w.rr&&w.fr>0&&w.rr>0);
 assert.ok(w.frontGrip<.97&&w.frontGrip<assisted.chassis.wheelLoads.frontGrip);
 assert.equal(stock.chassis.wheelLoads,undefined);
 assert.ok(right.under>stock.under||right.over>stock.over||right.vx<stock.vx);
 right.longG=-.6;turn(right,hz,1,0);
 near(w.fl,w.fr,.0001);near(w.frontGrip,1);assert.ok(w.fl+w.fr>right.chassis.front);
 right.longG=.5;turn(right,hz,.5,-1);
 assert.ok(w.fl<w.fr&&w.fl+w.fr<right.chassis.front);
}
console.log('V71 OK - four tyre loads, opposite lock, assist and ranked isolation');
for(const hz of [30,60,120]){
 const g=make('a4',{v:36,bump:1});
 const tick=dt=>{g.dist+=g.v/3.6*dt;a4Ride(g,dt)};
 run(hz,.1,tick);
 const s=g.a4Ride,a=s.axles;
 assert.ok(a.front<-.02&&s.pitch<-.007&&s.heave<-.011);near(a.rear,0);
 const end=g.dist+g.chassis.wheelbase;
 g.v=0;run(hz,.6,tick);near(a.rear,0);
 g.v=36;while(g.dist<end)tick(1/hz);
 assert.ok(a.rear<-.016&&s.pitch>.004);
 run(hz,1.6,tick);near(s.heave,0,.0001);near(s.pitch,0,.0001);
 g.rushRide.airborne=true;tick(1/hz);
 g.rushRide.airborne=false;run(hz,.1,tick);
 assert.ok(s.heave<-.02&&s.heave>=-.046);
 g.rough=true;
 run(hz,1.5,dt=>{tick(dt);assert.ok(Math.abs(s.heave)<=.046&&Math.abs(s.pitch)<=.019)});
 g.rough=false;run(hz,1.5,tick);near(s.heave,0,.0001);
 const event=make('a4',{ranked:true,bump:1});a4Ride(event,.01);assert.equal(event.a4Ride.axles,undefined);
}
console.log('V72 OK - distance-gated rear impulse, bounded landing and suspension settling');
for(const hz of [30,60,120]){
 function initiate(axis=1){
   const g=make('bmw',{brake:true});turn(g,hz,.2,axis);
   g.brake=false;turn(g,hz,.2,axis);return g
 }
 const balanced=initiate(),coast=initiate();
 turn(balanced,hz,.5,.55);turn(coast,hz,.5,.55,false);
 assert.ok(balanced.drift>.53&&coast.drift<.19);
 turn(balanced,hz,1,.55);assert.equal(balanced.drift,0);
 for(const direction of [1,-1]){
   const catchCar=initiate(direction),uncaught=initiate(direction),wall=initiate(direction);
   uncaught.rushRide.bank=0;wall.wall=true;
   for(const car of [catchCar,uncaught,wall])turn(car,hz,.1,-direction);
   assert.ok(catchCar.rushRide.catchTime>0&&Math.abs(catchCar.vx)<Math.abs(uncaught.vx));
   assert.match(catchCar.rushRide.tip,/^Catch \+/);assert.ok(catchCar.charge>=.25);
   near(wall.charge,.19);assert.equal(wall.rushRide.catchTime,0);
   const paid=catchCar.charge;turn(catchCar,hz,.4,-direction);
   near(catchCar.charge,paid);assert.equal(catchCar.rushRide.catchTime,0);
   assert.ok(catchCar.vx*direction<0)
 }
}
console.log('V73 OK - throttle carry, bounded countersteer catch, one reward and wall cancellation');
const retip=[];
for(const hz of [30,60,120]){
 function step(g,seconds,gas){
   run(hz,seconds,dt=>{
     powertrain.step(g,dt,gas);
     assert.ok(g.motorState.spool>=0&&g.motorState.spool<=1&&Number.isFinite(powertrain.power(g)))
   })
 }
 function motor(id,extra){const g=make(id,extra);powertrain.setup(g);return g}
 const g=motor('compasspetrol'),hard=motor('compasspetrol'),cold=motor('compasspetrol');
 for(const car of [g,hard]){step(car,2,true);assert.ok(car.motorState.spool>.99)}
 hard.brake=true;step(hard,.3,true);step(g,.3,false);
 const s=g.motorState;
 assert.ok(s.rotor>s.spool&&s.spool>hard.motorState.spool&&s.rotor>hard.motorState.rotor);
 // Equal manifold pressure isolates residual shaft energy on re-opening.
 cold.motorState.spool=s.spool;step(cold,.2,true);step(g,.2,true);
 assert.ok(s.spool>cold.motorState.spool+.07&&powertrain.power(g)>powertrain.power(cold)+.02);
 retip.push(s.spool);
 const shift=motor('compass');step(shift,1,true);
 assert.ok(powertrain.shift(shift,1));step(shift,.1,true);
 assert.ok(shift.motorState.shift>0&&shift.motorState.rotor>.91&&shift.motorState.spool>.88);
 assert.ok(powertrain.power(shift)<.75);
 step(g,4,false);assert.ok(s.rotor<.005&&s.spool<.001);
 const na=motor('city');step(na,.4,true);assert.equal(na.motorState.rotor,undefined);near(na.motorState.spool,0);
 for(const flag of ['ranked','multi','mission','daily','rival','roam']){
   const event=motor('bmw',{[flag]:true});step(event,.5,true);assert.equal(event.motorState.rotor,undefined)
 }
}
near(Math.max(...retip),Math.min(...retip),.003);
console.log('V74 OK - residual turbo speed, throttle response, braking, naturally aspirated and competition isolation');
// AudioParam mocks measure the live Web Audio graph, including detach on stop.
const createDriveAudio=Function(fs.readFileSync(path.join(base,'engine.js'),'utf8')+';return createDriveAudio')();
function trace(id){
 const filters=[],sources=[];
 const parameter=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(value,t,lag){
   assert.ok(Number.isFinite(value)&&lag>0);this.value=value
 }});
 const node=()=>({connect(to){this.out=to},disconnect(){this.out=null},gain:parameter(),
   frequency:parameter(),Q:parameter(),playbackRate:parameter(),start(){},stop(){this.onended?.()}});
 const ctx={currentTime:0,createGain:node,createBuffer(ch,n){return {getChannelData(){return new Float32Array(n)}}},
   createBufferSource(){const s=node();sources.push(s);return s},
   createBiquadFilter(){const f=node();filters.push(f);return f}};
 const audio=createDriveAudio(ctx,node()),g=make(id);
 g.motorState={gear:3,rpm:3900,rev:.65,spool:.7,rotor:.7};
 function update(throttle,cabin=false){
   ctx.currentTime+=.05;audio.update(g,throttle,false,{engine:1},'offline',cabin);
   const f=filters.find(f=>f.Q.value===1.42);
   return {gain:f.out.gain.value,hz:f.frequency.value,whine:filters.find(f=>f.Q.value===4.7).frequency.value}
 }
 const normal=update(true),lift=update(false);
 for(let n=0;n<24;n++)update(false);
 const quiet=update(false),cabin=update(true,true);
 assert.ok(lift.hz>normal.hz&&lift.gain>quiet.gain*2);
 near(quiet.hz,normal.hz,1);assert.ok(cabin.gain<normal.gain);
 g.motorState.rotor=.9;const whine=update(true).whine;
 if(g.car.na)near(whine,normal.whine);else assert.ok(whine>normal.whine);
 g.kit57={voice:1};const deep=update(true);g.kit57.voice=2;const sport=update(true);
 assert.ok(deep.hz<normal.hz&&normal.hz<sport.hz);
 g.motorState.rpm=1900;assert.ok(update(true).hz<sport.hz*.65);
 assert.equal(sources.length,4);
 audio.stop();assert.ok(filters.every(f=>f.out===null)&&sources.every(s=>s.out===null));
 return normal
}
const notes=new Set(cars.map(c=>trace(c.id).hz));
assert.equal(notes.size,cars.length);
console.log('V75 OK - distinct car voicing, lift, tuning, cabin, turbine pitch, steady voice count and cleanup');
