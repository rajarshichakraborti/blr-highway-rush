// Run node tests/buses.cjs [public directory]. No browser or network needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','routes','trafficflow'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
const gameHour=()=>10;
const reactions=[],tones=[];
const sound={tick(hz){tones.push(hz)}};
function streetReaction(kind){reactions.push(kind)}
let current;
function message(){}
function impact(f){if(current){current.v*=f;current.hits++}}
eval(source+`
function build(id='cooke',mode='normal',options={}){
 const g={car:cars[0],x:0,vx:0,dist:0,v:65,time:0,charge:1,route:runRoute(routes.find(r=>r.id===id).i,false),...options};
 prepareTraffic(g,mode);return g
}
const widest=Math.max(...cars.map(c=>c.width));
let packets=0,moves=0,dense=0,base=0;
for(const id of ['cooke','hosur','east','north','square','bridge'])for(const mode of ['normal','live']){
 const g=build(id,mode,{reading:{live:true,speed:12,congestion:.78}});
 const legacy=build(id,mode,{mission:{},reading:g.reading});
 const L=g.route.lanes;
 for(let n=0;n<64;n++){
   const at=76+140*n,pack=g.trafficFlow.create(n,0,at);packets++;
   assert.deepEqual(pack,g.trafficFlow.create(n,0,at));
   const old=legacy.trafficFlow.create(n,0,at);
   dense+=pack.length;base+=old.length;
   assert.ok(!old.some(v=>v.pullOut));
   const laneCenters=Array.from({length:L},(_,i)=>(i-(L-1)*.5)*3.65);
   const clear=laneCenters.some(x=>pack.every(v=>{
     const pos=[v.x,v.merge?.to??v.x,v.pullOut?.to??v.x,v.pullOut?.home??v.x];
     const radius=.46*(widest+widths[v.type]);
     return x<Math.min(...pos)-radius||x>Math.max(...pos)+radius;
   }));
   assert.ok(clear,'blocked '+id+' #'+n);
   const bus=pack.find(v=>v.pullOut);
   if(!bus)continue;
   assert.equal(bus.type,'bus');moves++;
   const m=bus.pullOut;
   assert.ok(Math.abs(m.to-m.home)+widths.bus/2>3.65/2);
   // The test generates this packet separately. Never collide with the
   // unrelated cars from prepareTraffic when checking its lateral clearance.
   const view={...g,traffic:pack,dist:bus.z-40};
   const blocker={x:m.to,z:bus.z+2,type:'cab'};
   busPullOut({...view,traffic:[...pack,blocker]},bus,.01);
   assert.equal(m.elapsed,0,'bus moved through a blocked lane');
   let maxTravel=0;
   for(let k=0;k<580&&bus.pullOut;k++){
      const x=bus.x;busPullOut(view,bus,.01);
      assert.ok(Math.abs(x-bus.x)<.034);
      maxTravel=Math.max(maxTravel,Math.abs(bus.x-m.home));
   }
   assert.ok(maxTravel>1.05);assert.ok(Math.abs(bus.x-m.home)<1e-8);
   assert.equal(bus.pullOut,null);
 }
}
assert.ok(moves>180&&dense>base*1.2);
for(const options of [{mission:{}},{daily:{key:'2026-12-15'}},{daily:{key:'2026-12-22'}}]){
 const g=build('cooke','normal',options);assert.ok(!g.traffic.some(v=>v.pullOut));
}
for(const id of ['fly','airport','satellite','ring-del','double'])assert.ok(!build(id).traffic.some(v=>v.pullOut));
for(const mode of ['light','empty'])assert.ok(!build('hosur',mode).traffic.some(v=>v.pullOut));
for(const v of [65,120,220]){
 const g=build('cooke','normal',{v});
 const bus=g.traffic.find(t=>t.pullOut);assert.ok(bus);
 g.dist=bus.z-6;const x=bus.x;busPullOut(g,bus,.01);
 assert.equal(bus.pullOut,null);assert.equal(bus.x,x);
}
{
 const g=build(),bus=g.traffic.find(v=>v.pullOut),home=bus.pullOut.home;
 bus.x=bus.pullOut.to;
 const at=bus.x;g.dist=bus.z;
 busPullOut(g,bus,.01);
 for(let k=0;k<150;k++)busReturn(g,bus,.01);
 assert.equal(bus.x,at,'changed lane alongside the car');
 g.dist=bus.z-3;
 for(let k=0;k<150&&bus.returnLane!==undefined;k++)busReturn(g,bus,.01);
 assert.equal(bus.x,home,'bus stayed on the dividing line indefinitely')
}
for(const [type,kind] of Object.entries({cab:'car',van:'suv',auto:'auto',swiggy:'bike',zomato:'bike',zepto:'bike',blinkit:'bike',bike:'bike',bus:'bus',school:'bus'})){
 const g=build(),t=g.traffic.find(t=>t.slot===0);
 t.type=type;trafficImpact(g,t,3,0,g.car.width+widths[type],4.25);
 assert.equal(reactions.pop(),kind);
 for(const flag of ['daily','mission','multi']){
   trafficImpact({...g,[flag]:{}},t,3,0,g.car.width+widths[type],4.25);assert.equal(reactions.length,0)
 }
}
function crash(type,v=140,lateral=0){
 const g=build('cooke','normal',{v,hits:0});
 const t=g.traffic.find(t=>t.slot===0);
 current=g;
 t.type=type;t.speed=t.v=10;t.merge=null;t.x=0;
 g.dist=t.z-(type==='bike'?2.9:4.2);g.x=lateral;
 moveTraffic(g,0);
 current=null;
 assert.equal(g.hits,1);
 return {v:g.v,kick:Math.abs(g.vx),drain:1-g.charge,tone:tones.at(-1),flash:g.flash}
}
const bike=crash('bike'),bus=crash('bus'),cab=crash('cab'),swipe=crash('bus',140,1.84);
assert.ok(bus.v<cab.v-15&&cab.v<bike.v-10);
assert.ok(bus.flash>cab.flash&&cab.flash>bike.flash&&bike.kick>cab.kick);
assert.ok(swipe.v>bus.v+25&&swipe.kick>bus.kick);
assert.ok(bus.drain>cab.drain&&cab.drain>bike.drain);
assert.equal(new Set([bus.tone,bike.tone,cab.tone]).size,3);
function edge(x,vx){
 const g=build('cooke','normal',{x,vx,v:140,hits:0,yaw:0,path:{features:[]}});
 current=g;wallImpact(g);current=null;
 assert.equal(g.hits,1);assert.ok(g.yaw*x<0);
 return {v:g.v,bump:g.bump,tone:tones.at(-1)}
}
const kerb=edge(-2.9,-6),wall=edge(2.9,6),scrape=edge(2.9,.18);
assert.ok(wall.v<kerb.v-10&&scrape.v>wall.v+18);
assert.ok(kerb.bump>wall.bump&&kerb.tone!==wall.tone);
console.log('Retained km/h after 140 km/h contact',Object.fromEntries(Object.entries({bike,cab,bus,swipe,kerb,wall,scrape}).map(([k,t])=>[k,Math.round(t.v)])));
console.log(packets+' packs with an escape lane, '+moves+' bus moves, '+dense+' city vehicles vs '+base+' on mission grids. Impact types and close cancellations passed.');
`);
