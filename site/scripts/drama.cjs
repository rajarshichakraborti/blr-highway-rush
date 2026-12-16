'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=name=>fs.readFileSync('public/'+name+'.js','utf8');
const media={matches:false},saved={},pulses=[];
let tick=0;
const env={matchMedia:()=>media,navigator:{vibrate:n=>pulses.push(n)}};
const storage={get:(key,fallback)=>saved[key]??fallback,set:(key,v)=>saved[key]=v};
const feel=Function('globalThis','performance','storage','panel','presets',src('drama')+'; return rushFeel')(
 env,{now:()=>tick},storage,null,name=>name);
assert.ok(feel.settings().includes('rushMotion'));
const car={id:'a4',weight:1610},g={time:0,v:108,dist:12,x:0,vx:0,longG:.64,car,route:{length:1500},motorState:{gear:2,rev:.55}};
function drive(n){
 for(let i=0;i<n;i++){g.time+=.01;tick+=10;g.dist+=g.v/360;feel.step(g,.01)}
}
drive(60);
assert.ok(feel.lens(g,false).zoom>.016);
assert.ok(feel.lens(g,true).zoom<feel.lens(g,false).zoom);
g.longG=-.95;g.brake=true;drive(65);
assert.ok(feel.lens(g,false).zoom<-.022);
assert.ok(g.feel.smoke>.08);
g.brake=false;g.longG=0;g.bump=1;g.potholes=1;drive(3);
assert.ok(feel.lens(g,false).heave>.015);
assert.deepEqual(pulses.at(-1),[16,34,12]);
g.bump=0;drive(150);
assert.ok(Math.abs(feel.lens(g,false).heave)<.0001);
assert.ok(g.feel.smoke<.004);
const before=g.dist;
feel.pass(g,{x:-2});drive(38);
assert.ok(feel.lens(g,false).pan<0);
assert.ok(feel.lens(g,false).zoom>.01);
assert.ok(Math.abs(g.dist-before-11.4)<1e-6);
drive(90);
assert.ok(Math.abs(feel.lens(g,false).pan)<.001);
g.dist=1470;g.rival={x:3,z:1480};drive(45);
assert.ok(feel.lens(g,false).zoom>.035);
assert.ok(feel.lens(g,false).pan>.08);
assert.equal(feel.lamp(g,-1),1);
g.damage={left:84,right:0,front:8};
assert.ok(feel.lamp(g,-1)<.5);
assert.equal(feel.lamp(g,1),1);
media.matches=true;
assert.equal(feel.lens(g,false).gain,0);
feel.set('rushMotion','cinema');assert.equal(feel.lens(g,false).gain,1);
feel.set('rushMotion','steady');assert.equal(saved.raceFeedback.motion,'steady');
assert.equal(feel.lens(g,false).zoom,0);
feel.set('rushPulse','off');const count=pulses.length;feel.pulse('impact');assert.equal(count,pulses.length);
assert.ok(Object.values(g.feel).every(v=>typeof v==='boolean'||Number.isFinite(v)));
const {cars,createDriveAudio}=Function(src('data')+'\n'+src('engine')+';return {cars,createDriveAudio}')();
const param=()=>({value:0,setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v},cancelScheduledValues(){}});
const node=()=>({connect(){},disconnect(){},start(){},stop(){},gain:param(),frequency:param(),Q:param(),playbackRate:param()});
const filters=[];
const ctx={currentTime:0,createGain:node,createBiquadFilter(){const n=node();filters.push(n);return n},
 createBufferSource:node,createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)})};
const audio=createDriveAudio(ctx,node()),frequencies=new Set();
for(const item of cars){
 ctx.currentTime+=1;
 audio.update({...g,car:item,motorState:{rpm:3300,rev:.63,gear:3}},true,false,{},'test');
 const intake=filters.filter(f=>f.Q.value===1.8).at(-1);
 frequencies.add(intake.frequency.value)
}
audio.stop();
assert.equal(frequencies.size,cars.length);
console.log('PASS braking, acceleration, suspension settling, smoke, near-pass and finish lens, feedback settings, damage lamps and 15 intake profiles');
