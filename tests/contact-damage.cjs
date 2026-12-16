// Bumper, corner and door contact must still be resolved after a cut-in ends.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=['data','damage','pursuit'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
let g;
const {pursuit:p,collisionDamage:d,widths}=Function('impact',source+'\nreturn {pursuit,collisionDamage,widths}')(()=>{g.hits++;g.inv=1});
function build(o={}){
 g={route:{length:12000,i:4,lanes:3},car:{width:1.84,weight:1650},dist:100,v:125,vx:0,x:0,time:0,hits:0,inv:0,...o};
 d.setup(g);p.start(g);
 Object.assign(g.pursuit,{phase:'recover',x:0,z:g.dist+4.36,speed:12,lastGap:4.36,lastLat:0});
 return g.pursuit
}
function tick(dt){
 g.dist+=g.v*dt/3.6;g.time+=dt;g.inv=Math.max(0,g.inv-dt);
 p.tick(g,dt);
 const t=g.pursuit;
 assert.ok(Number.isFinite(g.v)&&Number.isFinite(g.x)&&Number.isFinite(t.speed));
 assert.ok(Math.abs(t.z-g.dist)>=4.35-1e-6||Math.abs(g.x-t.x)>=(g.car.width+widths.thar)*.48-1e-6,'interpenetration')
}
for(const hz of [30,60,100,120])for(const phase of ['approach','cut','recover']){
 const t=build({v:260});
 Object.assign(t,{phase,from:-3.65,target:0,elapsed:1.3,cruise:t.speed});
 tick(1/hz);
 assert.equal(g.hits,1);assert.equal(t.hits,1);assert.ok(g.v<180&&t.speed>30);
 assert.ok(g.damage.front>0&&g.damage.rear===0&&g.damage.total>0);
 const mark=g.damage.total;
 for(let i=0;i<hz;i++)tick(1/hz);
 assert.equal(g.hits,1);assert.equal(g.damage.total,mark);
}
build({inv:.43});tick(.01);assert.equal(g.hits,1);assert.ok(g.v<125&&g.damage.total>0);
build({v:0});Object.assign(g.pursuit,{z:104.3,lastGap:4.3,speed:0});tick(.01);
assert.equal(g.hits,0);assert.equal(g.damage.total,0);
for(const side of [-1,1]){
 const t=build({vx:side*4,v:90});
 Object.assign(t,{side:-side,z:101,lastGap:1,lastLat:side*1.91,x:side*1.91,speed:25});
 g.x+=g.vx*.01;tick(.01);
 assert.equal(g.hits,1);assert.ok(g.v>80&&g.v<90);assert.ok(g.vx*side<3);
 assert.ok(g.damage[side>0?'right':'left']>0);assert.equal(g.damage.front,0);
}
const behind=build({v:78});
Object.assign(behind,{z:95.64,lastGap:-4.36,speed:36});
tick(.01);assert.equal(g.hits,1);assert.ok(g.damage.rear>0&&g.v>78);
const clear=build();Object.assign(clear,{x:2.12,lastLat:2.12});
tick(.01);assert.equal(g.hits,0);assert.equal(g.v,125);
function hit(v,kg){
 build({v,car:{width:1.84,weight:kg}});tick(.01);return g.damage.total
}
assert.ok(hit(190,1500)>hit(90,1500));
assert.ok(hit(130,1500)>hit(130,2350));
d.setup(g,{damage:{total:-4,left:405,right:'NaN',front:NaN}});
assert.deepEqual(g.damage,{total:0,left:100,right:0,front:0,rear:0,tyre:0,alignment:0});
d.add(g,{zone:'right',loss:60,side:3,mass:1800});
assert.ok(g.damage.tyre>0&&g.damage.alignment>0&&g.wheelShock>0);
const grip=d.grip(g);
assert.ok(grip<1&&grip>=.68);
const wear={...g.damage};
d.setup(g,{damage:wear});
assert.deepEqual(g.damage,wear);
assert.equal(d.grip(g),grip);assert.equal(g.wheelShock,0);
assert.equal(d.repair(g),wear.total);
assert.equal(d.grip(g),1);assert.equal(g.damage.tyre,0);assert.equal(g.damage.alignment,0);
for(let i=0;i<15;i++)d.add(g,{zone:'rear',loss:95,mass:2200});
assert.equal(g.damage.total,100);assert.equal(g.damage.rear,100);
assert.ok(d.power(g)>.5&&d.power(g)<.8&&d.speed(g)>.5&&d.speed(g)<.8);
d.setup(g);assert.equal(d.power(g),1);assert.equal(d.speed(g),1);
console.log('PASS contact phases, recovery after impact, speed, mass, both sides, rear impact, near miss, bounded wear and reset');
