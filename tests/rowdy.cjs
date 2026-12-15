// Run node tests/rowdy.cjs [public directory]. Uses the game's seeded
// packets and traffic solver. Horn events are captured before audio synthesis.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','routes','trafficflow'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
let now=0;
const tones=[];
const sound={enabled:true,tick(hz){tones.push({time:now,hz})}};
const {cars,routes,runRoute,widths,prepareTraffic,moveTraffic,rowdyStep,hornYield}=
 new Function('gameHour','sound','message','impact',source+'\n;return {cars,routes,runRoute,widths,prepareTraffic,moveTraffic,rowdyStep,hornYield}')(
  ()=>10,sound,()=>{},()=>assert.fail('contact before reaching the SUV'));
const types=['thar','creta'];
const isSUV=t=>types.includes(t.type);
function build(mode='normal',options={},route='airport'){
 const r=runRoute(routes.find(q=>q.id===route).i,false);
 const g={car:cars[0],route:r,x:0,vx:0,yaw:0,v:120,time:0,dist:0,hits:0,passes:0,inv:0,charge:1,steer:0,...options};
 prepareTraffic(g,mode);
 return g;
}
function fixture(type){
 const g=build(),packet=types.indexOf(type);
 const pair=g.traffic.filter(t=>t.packet===packet&&isSUV(t));
 assert.equal(pair.length,1,'one through-traffic SUV in airport pack '+packet);
 const t=pair[0];assert.equal(t.type,type);assert.ok(t.rowdy);
 assert.ok(Number.isFinite(widths[type])&&widths[type]>1.5);
 return {g,t};
}

// Check preloaded packs and later packets generated during the same drive.
for(const route of routes){
 for(const [mode,flags] of [['empty',{}],['light',{}],['jam',{}],['normal',{mission:{}}],
   ['normal',{daily:{key:'2026-12-15'}}],['normal',{multi:{}}],['live',{multi:{}}]]){
   const g=build(mode,flags,route.id);
   const untouched=pack=>assert.ok(!pack.some(t=>isSUV(t)||t.rowdy),[route.id,mode,...Object.keys(flags)].join(' '));
   untouched(g.traffic);
   if(!g.trafficFlow){assert.equal(mode,'empty');continue}
   for(let n=0;n<12;n++)untouched(g.trafficFlow.create(n,0,76+n*160));
 }
}
const fresh=build(),again=build();
assert.deepEqual(fresh.traffic,again.traffic);
for(const mode of ['normal','live']){
 const f=build(mode).trafficFlow;
 for(let n=0;n<50;n++){
   const at=76+n*160,a=f.create(n,0,at),b=f.create(n,0,at);
   assert.deepEqual(a,b,'seeded pack '+n);
   for(const [i,t] of a.entries())if(isSUV(t)){
     assert.ok(t.rowdy);assert.notEqual(t.rowdy,b[i].rowdy,'mutable driver state shared across runs');
   }
 }
}
function player(g){return [g.x,g.vx,g.v,g.yaw,g.dist,g.steer,g.hits]}
function approach(type,enabled,dt,v){
 const {g,t}=fixture(type);
 const start=t.x;
 g.v=v;g.dist=Math.max(0,t.z-(v===220?100:70));
 // Starting near the second pack skips the first. Vehicles already behind
 // at fixture setup can't score a near miss on the first solver tick.
 for(const other of g.traffic)if(other.z<g.dist)other.passed=true;
 let firstMove;
 g.x=start===0?3.65:0;
 sound.enabled=enabled;tones.length=0;
 const trajectory=[];
 for(let i=0;i<12/dt && t.z-g.dist>7;i++){
   const x=t.x;
   g.time+=dt;now=g.time;g.dist+=dt*g.v/3.6;
   const expected=player(g);
   moveTraffic(g,dt);
   assert.deepEqual(player(g),expected,'cut-in moved the player');
   assert.ok(Number.isFinite(t.x)&&Math.abs(t.x-x)<=dt*7,'instantaneous lane jump');
   assert.ok(Math.abs(t.x)+widths[type]/2<=g.route.lanes*1.825,'vehicle outside road');
   if(firstMove===undefined&&Math.abs(t.x-start)>.01)firstMove=g.time;
   trajectory.push(t.x);
 }
 assert.ok(t.z-g.dist<=7,v+' km/h approach did not reach the SUV');
 assert.ok(Math.abs(t.x-g.x)<.01,'no complete cut-in by '+type);
 if(enabled){
   assert.ok(tones.every(note=>note.hz>0),'invalid horn');
   assert.ok(firstMove-tones[0]?.time>.35,'cut-in without a warning');
   assert.ok(tones.some(note=>note.hz===(type==='thar'?299:409)),'wrong SUV horn');
   assert.ok(new Set(tones.map(note=>note.time)).size>=2,'missing repeated honks for '+type);
 }else assert.equal(tones.length,0,'horn triggered while muted');
 return {trajectory,tones:tones.slice()};
}
function guarded(type,reason){
 const {g,t}=fixture(type);
 const start=t.x;
 g.x=start===0?3.65:0;
 g.dist=t.z-(reason==='alongside'?0:42);
 if(reason==='stopped')t.speed=t.v=0;
 if(reason==='player stopped')g.v=0;
 if(reason==='roadworks')g.works=[{start:t.z+3,end:t.z+17}];
 if(reason==='pothole')g.holes=[{z:t.z+10}];
 if(reason==='pedestrian')g.streetUsers=[{x:t.x,z:t.z+2,type:'person'}];
 if(reason==='rival')g.rival={x:g.x,z:t.z+4};
 if(reason==='same speed')g.v=t.speed*3.6;
 const lights=reason==='red'?[{color:'red',z:t.z+7}]:[];
 sound.enabled=true;tones.length=0;
 const expected=player(g);
 for(let i=0;i<240&&t.rowdy;i++){
   g.time+=1/60;g.trafficFlow.time+=1/60;now=g.time;
   rowdyStep(g,t,1/60,lights);
   assert.equal(t.x,start,'moved when '+reason);
   assert.deepEqual(player(g),expected);
 }
 assert.equal(tones.length,0,'honked when '+reason);
}
for(const type of types){
 {
   // A horn request is accepted before the SUV begins its own warning.
   const {g,t}=fixture(type);
   g.dist=t.z-37;g.x=t.x;
   assert.equal(hornYield(g),true,'uncommitted SUV should yield');
 }
 {
   const {g,t}=fixture(type);
   g.dist=t.z-37;g.x=t.x;
   rowdyStep(g,t,1/60,[]);
   assert.ok(t.rowdy.warned&&!t.rowdy.done);
   assert.equal(hornYield(g),false,'driver yielded mid-cut');
   // While turning, the SUV must freeze if the player boosts up alongside.
   for(let k=0;k<48;k++){
     g.trafficFlow.time+=1/60;g.dist+=.22;
     rowdyStep(g,t,1/60,[]);
   }
   const x=t.x;
   assert.ok(Math.abs(x-g.x)>.1&&Math.abs(x-g.x)<3.6);
   g.dist=t.z-3;
   for(let k=0;k<80;k++)rowdyStep(g,t,1/60,[]);
   assert.equal(t.x,x,'continued sweeping across player');
 }
 for(const v of [120,220])for(const hz of [30,60,120]){
   const shot=approach(type,true,1/hz,v);
   assert.deepEqual(approach(type,true,1/hz,v),shot,'non-reproducible approach');
   assert.deepEqual(approach(type,false,1/hz,v).trajectory,shot.trajectory,'mute changed the trajectory');
 }
 for(const reason of ['alongside','stopped','red','player stopped','same speed','roadworks','pothole','pedestrian','rival'])guarded(type,reason);
}
assert.deepEqual(fresh.traffic,build().traffic,'driver state leaked into a fresh drive');
console.log('PASS seeded Thar and Creta approaches at 120 and 220 km/h, 30/60/120 Hz, repeat honks, mute, smooth motion, close and stopped traffic, red lights and protected modes.');
