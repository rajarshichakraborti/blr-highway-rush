'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync('public/'+p+'.js','utf8');
const T=Function(read('three-r180')+';return THREE')();
const state={},storage={get:(k,v)=>structuredClone(state[k]??v),set:(k,v)=>state[k]=structuredClone(v)};
const r=Function('clamp','storage',read('roam58')+'; return roam58')((x,a,b)=>Math.max(a,Math.min(x,b)),storage);
let guides=0;
for(let i=0;i<3;i++){
 const s=r.create(i),g={roam:s};
 assert.ok(!r.summary(s.p.city).canResume);
 const {w,h,cx,cy,scale}=r.projection(s,true);
 for(const d of s.stops){
  const x=cx+scale*d.x,y=cy+scale*d.z;
  assert.ok(x>32&&x<w-32&&y>32&&y<h-32);
  for(const k of s.stops)if(k!==d)assert.ok(Math.hypot(k.x-d.x,k.z-d.z)*scale>74);
 }
 const pool={};function get(key,make){return pool[key]??=make()}
 for(const n of s.nodes)for(let j=0;j<s.stops.length;j++){
   Object.assign(s,{x:n.x,z:n.z,a:0,goal:j});
   s.path=r.guide(s);
   const info=r.turn(s,s.path);
   assert.ok(info.metres>=0&&info.metres<=info.total&&info.total>0);
   assert.ok(info.label);r.arrows(T,g,get);
   const m=pool.laneArrows61.root;
   assert.ok(m.count<=12&&m.instanceMatrix.array.every(Number.isFinite));
   guides++
 }
 assert.equal(Object.keys(pool).length,1);
 const origin={x:0,z:0},north={x:0,z:-47};
 Object.assign(s,origin,{goal:0});
 const cue=end=>r.turn(s,[s,north,end]);
 assert.match(cue({x:38,z:-47}).label,/Right/);
 assert.match(cue({x:-38,z:-47}).label,/Left/);
 assert.equal(cue({x:-38,z:-47}).metres,47);
 s.a=Math.PI;assert.match(cue({x:-38,z:-47}).label,/U-turn/);
 Object.assign(s,{x:s.stops[0].x,z:s.stops[0].z,seen:[1,2],km:.7});
 assert.equal(r.turn(s,r.guide(s)).label,'Park here');
 r.save(g);const info=r.summary(s.p.city);
 assert.equal(info.goal,s.stops[0].name);assert.equal(info.seen,2);assert.ok(info.canResume)
}
console.log('PASS',guides,'routes, map markers, approach distances, turns, U-turns, parking, stored district, pooled 3D chevrons')
