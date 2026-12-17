'use strict';
// Run from site with node scripts/driving61.cjs. Use the actual district
// graph, steering and fleet code without starting a renderer.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('public/roam58.js','utf8').replace(' function fleet(s,dt){',' inspect.fleet=fleet; function fleet(s,dt){');
const inspect={};
const r=Function('clamp','inspect','collisionDamage','prefs',source+';return roam58')(
  (x,a,b)=>Math.max(a,Math.min(x,b)),inspect,{grip:()=>1},{rain:false});
function traffic(s,road,t,v,dir=1){
 const car={type:'cab',slot:s.fleet.length,r:road,t,v,speed:v,dir};
 s.fleet.push(car);return car
}
for(let i=0;i<3;i++){
 const s=r.create(i);
 for(let j=0;j<24;j++){
  const road=s.roads[(j*7+4)%s.roads.length];if(road.width<5)continue;
  const t=traffic(s,road,.25+.46*(j%4)/4,6+j%6,j%2?1:-1);
  if(j%5===2)t.type='bus'
 }
 inspect.fleet(s,0);
 let left=0,right=0;
 for(let step=0;step<2100;step++){
  for(const t of s.fleet){t.px=t.x;t.pz=t.z;t.ph=t.heading}
  assert.equal(inspect.fleet(s,1/30),null,'a stationary player is visible');
  for(const t of s.fleet){
   assert.ok(r.onRoad(s,t.x,t.z),'traffic stays on asphalt');
   assert.ok(Math.hypot(t.x-t.px,t.z-t.pz)<=t.v/30+1e-7,'continuous road to arc position');
   assert.ok(Math.cos(t.heading-t.ph)>.996,'no snapped heading on exit');
   if(t.autoMove?.to<0)left++;if(t.autoMove?.to>0)right++
  }
 }
 assert.ok(left>100&&right>100,'both turn indicators');
 const south=s.roads.find(t=>!t.h&&!t.a.x&&t.a.z===0);
 s.fleet=[];const t=traffic(s,south,.12,9);
 s.x=3.35;s.z=t.t*south.length+17;
 for(let n=0;n<400;n++)inspect.fleet(s,.01);
 assert.ok(t.v<.1&&t.brake&&s.z-t.z>4,'brake for stopped car');
 s.x=-3.35;
 for(let n=0;n<200;n++)inspect.fleet(s,.01);
 assert.ok(t.v>4&&!t.brake,'pass adjacent driver');
 s.x=3.35;s.z=t.z-2;
 for(let n=0;n<100;n++)inspect.fleet(s,.01);
 assert.ok(t.v>6&&!t.brake,'a driver behind cannot block the lane');
 Object.assign(s,{x:9.39,z:28,a:.25});
 assert.ok(r.advance(s,35,0,.01)&&s.z<28&&s.scrape,'slide along kerb');
 assert.ok(r.onRoad(s,s.x,s.z));
 s.a=Math.PI/2;assert.equal(r.advance(s,35,0,.01),false,'direct hit stops car');
 s.reverse=true;assert.ok(r.advance(s,6,0,.01)&&s.x<9.39,'reverse away');
}
function settle(hz,assist){
 const s=r.create(0);s.a=.235;
 const g={roam:s,assist,v:32,time:0,counted:true,dist:0,peak:0,route:{length:500},steer:0};
 s.savedAt=0;
 for(let j=0;j<hz;j++){g.time+=1/hz;r.step(g,1/hz,j<hz/10?.18:0,g.v)}
 assert.ok(Math.abs(g.steer)<.001,'steering self-centres');
 return s
}
const low=settle(30,true),high=settle(120,true);
assert.ok(Math.abs(low.a)<.01&&Math.abs(high.a)<.01&&Math.abs(low.x-high.x)<.06);
assert.ok(settle(60,false).a>.235,'standard handling leaves the heading alone');
console.log('PASS 3 district fleets, tangent turns and indicators, lane-aware braking, kerb glances, reversing, 30/120 Hz steering and easy handling');
