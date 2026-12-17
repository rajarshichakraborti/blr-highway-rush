'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||'public';
const scripts=['data','handling','rushRide','webgl'].map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8')).join('\n;\n');
const {boom,rack,rushRide,feel}=Function('document',scripts+`
 const prefs={density:'normal',opponent:'solo'};
 let steeringFeel='responsive';
 return {boom:routeChase61,rack,rushRide,feel:v=>steeringFeel=v}`)({querySelector(){}});
const straight={look:0,sway:0,rise:0,pull:0};
const camera=(g,cabin=false,gain=1,portrait=true,nitro=0)=>boom.follow(g,cabin,{gain},portrait,nitro);
const base={v:95,dist:15.75,bodyRoll:.021,vx:2.3,longG:.4,path:{heading:new Float32Array(120),x:new Float32Array(120)}};
const zero={...base,v:0};
assert.deepEqual(camera(zero),straight);
for(const v of [{roam:{}},{photo:{gl:true}}])assert.deepEqual(camera({...base,...v}),straight);
assert.deepEqual(camera(base,true),straight);
assert.deepEqual(camera(base,false,0),straight);
const slow=camera(base),fast=camera({...base,v:184}),burst=camera({...base,v:184},false,1,true,1);
const braking=camera({...base,longG:-.9});
assert.ok(slow.rise>fast.rise&&slow.pull<fast.pull&&fast.pull<burst.pull);
assert.ok(braking.rise>slow.rise&&braking.pull<slow.pull);
assert.ok(slow.look>0&&slow.sway>0);
const opposite=camera({...base,bodyRoll:-base.bodyRoll,vx:-base.vx});
assert.equal(opposite.look,-slow.look);
assert.equal(opposite.sway,-slow.sway);
const curve={...base,v:162,bodyRoll:0,vx:0,path:{x:Float32Array.from({length:120},(_,i)=>i**2*.001),heading:Float32Array.from({length:120},(_,i)=>i*.002)}};
const before=JSON.stringify(curve);
assert.ok(camera(curve).look>.01);
assert.ok(camera(curve).look>camera(curve,false,1,false).look);
assert.equal(camera({...curve,dist:119}).look,0);
assert.deepEqual(camera(curve),camera(curve));
assert.equal(JSON.stringify(curve),before);
for(let n=0;n<=200;n++){
 const x=n*.02;
 assert.equal(boom.frame(-x,-.1,.7),-boom.frame(x,.1,.7));
 assert.ok(Math.abs(boom.frame(x,.1,.7)-.1)<=.7+1e-9);
 if(x<.5)assert.equal(boom.frame(x,.1,.7),x)
}
function response(axis,hz,params={},speed=82,initial=0){
 const g={v:speed,vx:initial*2,steer:initial,chassis:{inertia:1,height:.6,wheelbase:2.8,transfer:0,centre:0,reversal:0},...params};
 rushRide.setup(g);
 for(let i=0;i<hz/10;i++)rack(g,1/hz,axis,12);
 return g.steer
}
const solo=response(.38,60),stock=response(.38,60,{daily:{}});
assert.ok(solo>stock);
assert.ok(response(-.38,60,{},82,.4)<response(-.38,60,{daily:{}},82,.4));
for(const hz of [30,60,120]){
 assert.ok(Math.abs(response(-.38,hz)+solo)<1e-12);
 for(const key of ['mission','rival','daily','multi','arcade','challenge','ranked','tharRun','jam','tape']){
   assert.ok(Math.abs(response(.38,hz,{[key]:true})-stock)<1e-12,key)
 }
}
assert.equal(response(1,60),response(1,60,{multi:true}));
assert.equal(response(.38,60,{},164),response(.38,60,{multi:true},164));
feel('classic');assert.equal(response(.38,60),response(.38,60,{multi:true}));
console.log('PASS bend preview, brake lift, speed and boost framing, portrait containment, steady and photo isolation, 30–120 Hz solo correction, unchanged competitive response');
