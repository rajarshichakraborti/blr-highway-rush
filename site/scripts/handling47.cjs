'use strict';
// Run with node scripts/handling47.cjs [public directory].
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||'public',pulses=[];
const src=['data','tuning','drive','damage','handling','simulation','instruments','drama','engine']
 .map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
let tick=0;
const env={navigator:{vibrate:p=>pulses.push(p)},document:{hidden:false}};
const {cars,specs,roadSim,powertrain,a4Traction,brakeForce,gripHUD,cue,tiltResponse,rushFeel,createDriveAudio}=
 Function('document','globalThis','performance','storage','message',src+`
 const panel=null,prefs={drive:1,rain:0},cue={},$=()=>cue;
 return {cars,specs,roadSim,powertrain,a4Traction,brakeForce,gripHUD,cue,tiltResponse,rushFeel,createDriveAudio}
 `)({addEventListener(){}},env,{now:()=>tick},{get:(k,v)=>v,set(){}},()=>{});
function make(id,extra={}){
 const car=cars.find(c=>c.id===id);
 const g={car,stats:specs(car,0),route:{urban:true,length:2000},v:100,x:0,vx:0,steer:0,time:0,dist:0,
    path:{curve:new Float32Array(500)},...extra};
 powertrain.setup(g);roadSim.setup(g,null,g.tharRun);
 return g
}
function stop(id,hz,wet){
 const g=make(id,{wetness:wet,brake:true,a4Sim:id==='a4'});
 let cycling=false;
 for(let i=0;g.v>0&&i<6*hz;i++){
   const v=g.v,a=a4Traction(g,-brakeForce(g),1/hz);
   assert.ok(a<0&&g.chassis.abs>=0&&g.chassis.abs<=1);
   if(g.chassis.abs>.75){cycling=true;gripHUD(g);assert.equal(cue.textContent,'ABS active')}
   if(v<9)assert.equal(g.chassis.abs,0);
   g.v=Math.max(0,v+a/hz);g.dist+=(g.v+v)/7.2/hz
 }
 assert.ok(cycling&&g.v===0&&g.chassis.abs===0);
 return g.dist
}
for(const {id} of cars){
 const dry=stop(id,60,0);
 assert.ok(stop(id,60,1)>dry*1.25);
 for(const hz of [30,120])assert.ok(Math.abs(stop(id,hz,0)-dry)<.35,id);
 for(const mode of ['daily','multi','tharRun']){
   const g=make(id,{[mode]:true});
   assert.equal(g.chassis,null);assert.equal(g.roadSim,false);
   assert.equal(a4Traction(g,-36,.01),-36);
   if(mode!=='tharRun')assert.equal(powertrain.shift(g,1),false)
 }
}
assert.ok(make('q7old').chassis.inertia>make('city').chassis.inertia);
assert.ok(make('macan').chassis.rollGain<make('compass').chassis.rollGain);
for(const hz of [30,60,120]){
 let point={axis:0,neutral:0};
 function sample(degrees,n,sensitivity=1){
   for(let i=0;i<n;i++)point=tiltResponse(degrees,point.neutral,point.axis,sensitivity,1/hz);
   return point.axis
 }
 assert.equal(sample(1,hz),0);assert.ok(point.neutral>0&&point.neutral<1);
 assert.ok(sample(30,hz/2)>.995);assert.ok(sample(-30,hz/10)<-.6);
 assert.equal(sample(0,hz/2),0);
 assert.equal(tiltResponse(-179.5,179.5,0,1,.01).axis,0);
 assert.deepEqual(tiltResponse(12,0,1,1,.5),{neutral:12,axis:0})
}
function lift(id,brake){
 const g=make(id);
 for(let i=0;i<220;i++)powertrain.step(g,.01,true);
 g.brake=brake;
 for(let i=0;i<15;i++)powertrain.step(g,.01,false);
 return g.motorState.spool
}
assert.ok(lift('q5',false)>lift('q5',true)+.2);
assert.equal(lift('city',false),0);
const car=make('a4',{v:135});
powertrain.step(car,.01,true);
assert.ok(car.motorState.cvt&&powertrain.shift(car,1));
assert.ok(car.motorState.gear>=5&&car.motorState.manual);
assert.ok(powertrain.shift(car,-1));
assert.equal(powertrain.shift(car,-1),false);
const g=make('bmw',{brake:true,longG:-.8});
for(let i=0;i<50;i++){
 tick+=10;g.time+=.01;
 a4Traction(g,-brakeForce(g),.01);rushFeel.step(g,.01)
}
assert.equal(pulses.length,2);
assert.ok(pulses.every(p=>p.length===5));
assert.ok(rushFeel.lens(g,false).pitch<0);
rushFeel.set('rushMotion','steady');assert.equal(rushFeel.lens(g,false).heave,0);
rushFeel.pulse('impact',.1);assert.equal(pulses.at(-1),10);
tick+=100;rushFeel.pulse('impact',1);assert.deepEqual(pulses.at(-1),[26,25,40]);
const count=pulses.length;rushFeel.pulse('impact',1);assert.equal(pulses.length,count);
g.brake=false;a4Traction(g,10,.01);assert.equal(g.chassis.abs,0);
// Scrub should sound sharper on dry tarmac using the same pooled filter.
const filters=[];
const param=()=>({value:0,setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v},cancelScheduledValues(){}});
const node=()=>({connect(){},disconnect(){},start(){},stop(){},gain:param(),frequency:param(),Q:param(),playbackRate:param()});
const ctx={currentTime:0,createGain:node,createBiquadFilter(){const n=node();filters.push(n);return n},
 createBufferSource:node,createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)})};
const audio=createDriveAudio(ctx,node());
function sound(slip,wetness){ctx.currentTime+=.1;audio.update({...g,slip,wetness},true,false,{},'test')}
sound(0,0);
const tread=filters.find(f=>f.Q.value===.88);
sound(1,0);const dry=tread.Q.value;
sound(1,1);assert.ok(dry>tread.Q.value&&tread.Q.value>.88);
audio.stop();
console.log('PASS v47 braking at 30/60/120 Hz across '+cars.length+' cars, race isolation, tilt, boost retention, CVT handover, ABS, haptics and tyre scrub');
