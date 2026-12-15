// A4 road dynamics and motion-control behavior. No browser or sensor required.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(base,n),'utf8');
const physics=new Function(`
 const prefs={drive:1,rain:false},driveModes=[{}, {steering:1}];
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 ${read('handling.js')}
 return {prefs,a4Traction,brakeCeiling,a4Ride};
`)();
const car={id:'a4',grip:.94,weight:1610,axle:'FWD'};
const g={a4Sim:true,car,v:0,steer:0,dist:0,route:{urban:true},path:{curve:[0]}};
const dry=physics.a4Traction(g,26);
assert.ok(dry>10&&dry<26&&g.a4TractionLoss>0);
physics.prefs.rain=true;
const wet=physics.a4Traction(g,26);
assert.ok(wet<dry&&wet>0);
physics.prefs.rain=false;g.v=85;g.steer=.9;
assert.ok(physics.a4Traction(g,26)<dry);
assert.ok(physics.brakeCeiling(g)<40);
g.a4Sim=false;assert.equal(physics.a4Traction(g,26),26);assert.ok(physics.brakeCeiling(g)>40);
g.a4Sim=true;g.longG=-.9;g.bodyRoll=.03;
for(let i=0;i<200;i++)physics.a4Ride(g,.01);
assert.ok(g.a4Ride.pitch<-.02&&g.a4Ride.roll>.025);
g.longG=g.bodyRoll=0;
for(let i=0;i<200;i++)physics.a4Ride(g,.01);
assert.ok(Math.abs(g.a4Ride.pitch)+Math.abs(g.a4Ride.roll)<.001);
const src=read('game.js'),controls=src.slice(src.indexOf("const pad=$('#steering')"),src.indexOf('function highlight()'));
let now=1000,held=new Set(),saved=new Map(),mode='drive';
const time={now:()=>now},handlers={},pad={style:{},setAttribute(){},classList:{toggle(){}},addEventListener(){},getBoundingClientRect(){return {left:0,width:120}},setPointerCapture(){}};
const window={screen:{orientation:{angle:0}},DeviceOrientationEvent:{requestPermission:async()=> 'granted'},addEventListener(k,fn){handlers[k]=fn}};
const ctrl=new Function('$','window','Date','held','storage',`
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),panel='',modal={open:false};
 let mode='drive',g;
 ${controls}
 return {gyroSteering,steeringInput,dropStick};
`)(()=>pad,window,time,k=>held.has(k),{get:(k,d)=>saved.get(k)??d,set:(k,v)=>saved.set(k,v)});
(async()=>{
 const {gyroSteering:gyro,steeringInput}=ctrl;
 assert.equal(steeringInput(),0);
 assert.equal(await gyro.enable(),true);
 const sensor=(beta,gamma)=>{now+=50;handlers.deviceorientation({beta,gamma})};
 sensor(0,0);
 for(let i=0;i<10;i++)sensor(0,20);
 assert.ok(steeringInput()>.55&&steeringInput()<=1);
 held.add('left');assert.equal(steeringInput(),-1);held.clear();
 gyro.calibrate();sensor(0,20);assert.equal(steeringInput(),0);
 window.screen.orientation.angle=90;sensor(0,0);
 for(let i=0;i<10;i++)sensor(-20,0);
 assert.ok(steeringInput()<-.55);
 gyro.setSensitivity(1.4);assert.equal(saved.get('gyroSensitivity'),1.4);
 now+=1000;assert.equal(steeringInput(),0);
 gyro.disable();window.DeviceOrientationEvent.requestPermission=async()=> 'denied';
 assert.equal(await gyro.enable(),false);
 assert.equal(steeringInput(),0);
 console.log('PASS A4 front-drive traction, wet grip, braking, ride settling and motion permission/calibration/override/fail-safe');
})().catch(e=>{console.error(e);process.exitCode=1});
