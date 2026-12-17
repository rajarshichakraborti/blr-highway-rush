'use strict';
// No browser needed. Run analytical flights against the same ribbon vertices
// that Three and the canvas fallback consume.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const src=['data','routes','hazards','jump51'].map(read).join('\n;\n');
const {routes,runRoute,course,surfacePlan,jump}=Function(src+';return {routes,runRoute,course,surfacePlan,jump:rushJump}')();
function drive(r){
 const route=runRoute(r.i,false);
 const g={route,path:course(route),dist:0,time:4,v:108,x:0,traffic:[],rushRide:{}};
 surfacePlan(g);jump.setup(g);return g
}
let count=0,covered=0;
for(const r of routes){
 const g=drive(r),{ramps}=g.rushRide;
 if(ramps.length)covered++;
 for(const ramp of ramps){
   count++;
   assert.ok(ramp.z>=160&&ramp.z<g.route.length-140);
   assert.ok(Math.abs(ramp.x)+1.57<g.route.lanes*1.825);
   assert.ok(!g.holes.some(h=>h.z>=ramp.z-34&&h.z<=ramp.z+95));
   assert.ok(!g.works.some(w=>w.start<=ramp.z+95&&w.end>=ramp.z-34));
   assert.ok(ramp.panels.length>24);
   assert.ok(ramp.panels.every(f=>[f.x,f.X,f.a,f.b,f.w,f.y,f.Y].every(Number.isFinite)&&f.b>f.a))
 }
}
assert.ok(covered>=23);
assert.doesNotThrow(()=>{jump.setup({});jump.step({},1/60,0)});
const state=drive(routes.find(r=>r.id==='nice')),ramp=state.rushRide.ramps[0];
assert.equal(jump.support(state,ramp.z,ramp.x),.86);
assert.equal(jump.support(state,ramp.z+4,ramp.x),.43);
assert.equal(jump.support(state,ramp.z,ramp.x-3.65),0);
function flight(hz,v,opts={}){
 const g={...state,rushRide:{...state.rushRide},v,x:ramp.x,dist:ramp.z-14.13,...opts};
 let landed=0,peak=0;
 for(let i=0;i<hz*4;i++){
   const prev=g.dist;g.dist+=g.v/(3.6*hz);
   const next=g.dist;
   if(jump.step(g,1/hz,prev)?.landed)landed++;
   assert.equal(g.dist,next);assert.equal(g.time,4);assert.equal(g.v,v);
   assert.ok(Number.isFinite(g.rushRide.height)&&g.rushRide.height>=0);
   peak=Math.max(peak,g.rushRide.height)
 }
 assert.equal(g.rushRide.height,0);assert.equal(g.rushRide.airborne,false);
 return {landed,peak,range:g.rushRide.distance}
}
for(const hz of [30,60,120]){
 const slow=flight(hz,65),fast=flight(hz,140),boost=flight(hz,315);
 for(const f of [slow,fast,boost]){
   assert.equal(f.landed,1);assert.ok(f.peak>.86&&f.peak<2.44);
   assert.ok(f.range>7&&f.range<86)
 }
 assert.ok(fast.peak>slow.peak&&fast.range>slow.range);
 assert.ok(Math.abs(fast.peak-flight(240,140).peak)<.004);
 assert.equal(flight(hz,35).landed,0);
 assert.equal(flight(hz,110,{x:ramp.x+3.65}).peak,0);
 assert.equal(flight(hz,110,{brake:true}).landed,0);
 assert.equal(flight(hz,110,{traffic:[{x:ramp.x,z:ramp.z+21}]}).landed,0)
}
const project=z=>({x:500,y:300,u:56});
let draws=0;
const render=read('render');
Function('quad',render.slice(render.indexOf('function paintRamp('),render.indexOf('function drawClassic('))+';return paintRamp')(
 (...v)=>{draws++;assert.ok(v.slice(0,8).every(Number.isFinite))}
)(ramp,ramp.z-4.5,project);
assert.ok(draws>10);
const T=Function(read('three-r180')+';return THREE')();
const scene=new T.Scene(),road=read('roadmesh');
const deck=Function(road.slice(road.indexOf('function launchDeck('),road.indexOf('function build('))+';return launchDeck')()(T,state,scene);
state.dist=ramp.z-81;deck(state,(z,x,y)=>({x,y,z}),166);
const mesh=scene.getObjectByName('Jump ramp');
assert.ok(mesh.visible&&mesh.geometry.attributes.position.array.every(Number.isFinite));
assert.equal(mesh.geometry.index.count,ramp.panels.length*6);
state.dist=ramp.z+95;deck(state,project,166);assert.equal(mesh.visible,false);
console.log('PASS',count,'lane ramps across',covered,'routes, landing physics, lane bypass, obstruction checks, Three and canvas projection at 30/60/120 Hz');
