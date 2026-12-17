'use strict';
// Deterministic traffic and urban roadside events. Run from site root.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const src=['data','routes','trafficflow','crossings'].map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n;\n');
const prefs={},labels=[];
let hour=9;
const noop=()=>{};
function makeTile(width,height,draw){
 const context=new Proxy({fillText:t=>labels.push(t),createRadialGradient:()=>({addColorStop:noop})},
   {get:(o,k)=>o[k]??noop});
 draw(context);return {width,height}
}
const api=Function('gameHour','prefs','message','impact','makeTile','ramp',src+
 ';return {routes,cars,runRoute,course,prepareTraffic,moveTraffic,streetTick,streetItems,trafficIntent,cityPace,mergeCorridor}')(
 ()=>hour,prefs,noop,()=>assert.fail('through traffic struck the waiting driver'),makeTile,noop);
function drive(id='cooke',flags={},density='normal'){
 const r=api.routes.find(r=>r.id===id),route=api.runRoute(r.i,false);
 const g={car:api.cars[0],route,path:api.course(route),v:0,dist:0,x:route.lanes===2?-1.825:0,vx:0,time:0,
   passes:0,charge:1,hits:0,inv:0,works:[],holes:[],wetness:.8,...flags};
 api.prepareTraffic(g,density);return g
}
for(const id of ['kol-saltlake','cooke','bsf']){
 const g=drive(id);
 assert.deepEqual(g.streetZones,drive(id).streetZones);
 assert.deepEqual(g.streetZones.slice(0,3).map(s=>s.kind),['water','school','parked']);
 for(const s of g.streetZones){
   assert.ok(g.route.marks.every(z=>Math.abs(s.z-z)>=74));
   assert.ok(s.end-s.start===14)
 }
 for(const flags of [{multi:{}},{daily:{key:'2026-12-17'}},{mission:{}},{tharRun:true}]){
   const race=drive(id,flags);
   assert.equal(race.streetZones.length,0);
   assert.deepEqual(race.traffic,drive(id,{...flags,indicator:1,wetness:0}).traffic);
   assert.ok(race.traffic.every(t=>!t.duelling&&!t.rearSUV))
 }
 for(const density of ['empty','light','jam'])assert.equal(drive(id,{},density).streetZones.length,0);
 prefs.opponent='pro';assert.equal(drive(id).streetZones.length,0);delete prefs.opponent
}
hour=21;
assert.ok(drive('kol-saltlake',{wetness:0}).streetZones.every(s=>s.kind==='parked'));
hour=9;
{
 const g=drive('kol-saltlake'),[pool,school,van]=g.streetZones;
 const items=[];api.streetItems(g,0,van.end,items);
 assert.ok(items.some(o=>o.parked&&o.z===van.z&&o.speed===0));
 for(const label of ['SCHOOL','WATER','PARKING'])assert.ok(labels.includes(label));
 g.traffic=[];g.v=60;g.dist=pool.z;g.x=pool.x;g.wetness=0;
 api.streetTick(g,.1);assert.equal(g.v,60);
 g.wetness=.8;api.streetTick(g,.1);assert.ok(g.v<60);
 g.dist=school.z-66;api.streetTick(g,.1);
 assert.ok(g.streetUsers.some(u=>u.school&&u.z===school.z));
 g.dist=school.z-25;api.streetTick(g,.1);
 assert.ok(g.streetUsers.find(u=>u.school).elapsed>0);
 g.x=van.x+.93;g.dist=van.z-4;api.streetTick(g,.1);
 assert.equal(g.hits,1);
 g.inv=0;g.x=van.x+.95;api.streetTick(g,.1);assert.equal(g.hits,1)
}
for(const hz of [30,60,120]){
 const g=drive(),rear=g.traffic.find(t=>t.rearSUV);
 let flashes=0,lit=false;
 for(let n=0;n<hz*5;n++){
   const prior=rear.x;
   api.moveTraffic(g,1/hz);
   assert.ok(Math.abs(rear.x-prior)<=4.1/hz);
   if(!lit&&rear.flashUntil>g.trafficFlow.time)flashes++;
   lit=rear.flashUntil>g.trafficFlow.time
 }
 assert.equal(flashes,2);assert.ok(rear.passDone&&rear.z>g.dist&&rear.x===1.825);
 const follower={x:1.825,z:-11,q:-11,type:'cab'};
 g.indicator=1;
 assert.equal(api.mergeCorridor(g,{x:-1.825,z:-17,type:'auto'},1.825,.8),false);
 assert.equal(api.cityPace(g,follower,10),0);
 g.indicator=0;assert.equal(api.cityPace(g,follower,10),10)
}
{
 const g=drive('kol-north'),f=g.trafficFlow;
 const sample=Array.from({length:30},(_,i)=>f.create(i,0,i*133+35)).flat();
 const buses=sample.filter(t=>t.duelling),auto=sample.find(t=>t.type==='auto'&&t.boarding);
 assert.ok(buses.length>1&&buses.every(t=>t.type==='bus')&&auto);
 g.traffic=buses.slice(0,2);
 assert.ok(api.cityPace(g,buses[0],10)>10);
 assert.ok(auto.x<0&&auto.boarding.q>auto.q);
}
for(const type of ['auto','bus']){
 const g=drive(),f=g.trafficFlow;
 const t={...f.create(1,1,56)[0],type,x:-1.825,v:0,speed:0,merge:null,pullOut:null,rowdy:null};
 t.boarding={q:t.q,left:.8,home:-1.825};
 g.traffic=[t];assert.equal(api.trafficIntent(g,t).dir,-1);
 for(let n=0;n<58;n++)api.moveTraffic(g,1/60);
 assert.ok(!t.boarding&&t.departUntil>f.time&&t.speed>0);
 if(type==='bus')assert.ok(t.hornUntil>f.time);
 assert.equal(api.trafficIntent(g,t).dir,1)
}
{
 const g=drive('nice'),f=g.trafficFlow;
 const truck={...f.create(0,0,87)[0],type:'truck',v:0,speed:0,x:-3.65,rowdy:null};
 g.traffic=[truck];
 for(let n=0;n<60;n++)api.moveTraffic(g,1/60);
 assert.ok(truck.v>1&&truck.v<1.2)
}
console.log('PASS v48 urban incidents, protected races, school hours, wet roads, kerb contact, bus competition, departures, truck acceleration and signalled SUV passes at 30/60/120 Hz');
