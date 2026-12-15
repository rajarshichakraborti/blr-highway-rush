// Run node tests/horn-traffic.cjs [public directory]. Exercises the real traffic solver.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','routes','conditions','trafficflow'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
const document={addEventListener(){}},prefs={hour:10},sound={enabled:false,tick(){}},message=()=>{};
eval(source+`
function build(type='cab',offset=.24,id='cooke'){
 const route=runRoute(routes.find(r=>r.id===id).i,false);
 const g={car:cars[0],route,v:52,dist:0,time:0};
 prepareTraffic(g,'normal');
 const t=g.traffic.find(t=>t.slot===0);
 t.merge=null;t.type=type;t.x=-(route.lanes-1)*1.825;
 g.dist=t.z-24;g.x=t.x+offset;
 return {g,t}
}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' != '+y);
function step(g,t,frames=1,gap=24){
 for(let i=0;i<frames;i++){
   g.time+=.02;g.dist=t.z-gap;const x=t.x;
   moveTraffic(g,.02);
   assert.ok(Math.abs(x-t.x)<=.02101,'lateral jump')
 }
}
const shifts={};
for(const type of Object.keys(widths)){
 for(const sign of [-1,1]){
   const {g,t}=build(type,sign*.24);
   const before=t.x,z=t.z,speed=t.speed;
   assert.equal(hornYield(g),true,type);
   assert.equal(g.traffic.filter(t=>t.yielding).length,1);
   assert.equal(hornYield(g),false,'repeated horn');
   near(t.x,before);near(t.z,z);near(t.speed,speed);
   step(g,t,60);
   const shift=sign*(before-t.x);
   assert.ok(shift>.2&&shift+widths[type]*.5<1.825,type+' '+shift);
   shifts[type]=shift;
   const out=t.x;
   step(g,t,100,9);near(t.x,out); // cannot return across a close follower
   step(g,t,110,24);near(t.x,before);assert.equal(t.yielding,null)
 }
}
assert.ok(shifts.blinkit>shifts.auto&&shifts.auto>shifts.cab&&shifts.cab>shifts.bus);
for(const flag of ['jam','mission','daily','multi']){
 const {g}=build();g[flag]={};assert.equal(hornYield(g),false)
}
for(const patch of [{passed:true},{hit:true},{speed:0},{queue:{}},{row:1},{deflect:.2},{merge:{}},{pullOut:{}},{returnLane:0},{rival:true},{ghost:true},{type:'person'},{type:'ebike'}]){
 const {g,t}=build();Object.assign(t,patch);
 g.traffic=[t];assert.equal(hornYield(g),false,JSON.stringify(patch))
}
for(const gap of [4,43,-7]){
 const {g,t}=build();g.dist=t.z-gap;g.traffic=[t];assert.equal(hornYield(g),false)
}
{
 const {g,t}=build();t.x=-2.5;g.x=t.x+.2;
 assert.equal(hornYield(g),false,'no room left in lane')
}
for(const which of ['traffic','streetUsers','rival','extraRivals']){
 const {g,t}=build('swiggy');
 const obj={x:t.x-1.61,z:t.z+1,w:1.1,type:'auto'};
 if(which==='traffic')g.traffic.push(obj);else g[which]=which==='rival'?obj:[obj];
 assert.equal(hornYield(g),false,which);assert.deepEqual(obj,{x:t.x-1.61,z:t.z+1,w:1.1,type:'auto'})
}
{
 const {g,t}=build();
 const light={period:14,red:4,amber:1.5,z:t.z+12,seed:0};
 g.route.marks[1]=light.z;g.lights=[null,light];
 assert.equal(hornYield(g),false,'red light');
 light.seed=13;assert.equal(hornYield(g),false,'amber light');
 light.seed=6;assert.ok(hornYield(g));step(g,t,8);
 const x=t.x;light.seed=0;step(g,t,20);near(t.x,x)
}
{
 const {g,t}=build();assert.ok(hornYield(g));
 step(g,t,6);const x=t.x;
 g.streetUsers=[{type:'person',x:t.x-.6,z:t.z+2,w:.98}];step(g,t,15);near(t.x,x);
 t.hit=true;step(g,t);assert.equal(t.yielding,null)
}
// Verify natural traffic packs too. The horn must not alter braking, the
// spacing solver, any other car's path, or the escapable adjacent lane.
let accepted=0;
for(const r of routes){
 const base={route:runRoute(r.i,false),car:cars[0],x:0,v:44,time:0,dist:0,passes:0,charge:0,inv:1};
 for(const mode of ['normal','live']){
   const g={...base},control={...base};
   for(const game of [g,control])prepareTraffic(game,mode);
   const t=g.traffic.find(v=>v.slot>=0&&!v.merge&&!v.pullOut);
   for(const game of [g,control]){game.dist=t.z-25;game.x=t.x}
   if(!hornYield(g))continue;
   accepted++;
   for(let i=0;i<65;i++){
     for(const game of [g,control]){game.dist+=.02*game.v/3.6;game.time+=.02;moveTraffic(game,.02)}
     assert.equal(g.traffic.length,control.traffic.length);
     g.traffic.forEach((v,j)=>{
       const other=control.traffic[j];near(v.z,other.z);near(v.speed,other.speed);
       if(v!==t)near(v.x,other.x);
       else assert.ok(Math.abs(v.x-other.x)+widths[v.type]/2<1.825)
     })
   }
 }
}
assert.ok(accepted>=routes.length);
console.log('PASS single-vehicle horn reaction, lane bounds, no sweeps through nearby traffic, rivals or people, no shift at signals or in locked modes',Object.keys(shifts).length,'vehicle types,',accepted,'real traffic packs');
`);
