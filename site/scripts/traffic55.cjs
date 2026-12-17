'use strict';
// Verify city events against the real traffic clock and two-batch geometry.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync((process.argv[2]||'public')+'/'+n+'.js','utf8');
const noop=()=>{},notes=[],messages=[],sound={enabled:true,ctx:{},tick:(...args)=>notes.push(args)},prefs={};
const api=Function('gameHour','prefs','message','sound','impact','streetReaction',
 ['data','routes','trafficflow','crossings','roadcars'].map(src).join('\n;\n')+
 ';return {runRoute,routes,cars,course,prepareTraffic,moveTraffic,citySignals,streetDriver,trafficImpact,streetTick,emergencyLane,hornYield,pickupAhead,roadCars3D}')(
 ()=>9,prefs,s=>messages.push(s),sound,noop,noop);
const T=Function(src('three-r180')+';return THREE')();
function drive(id='cooke',flags={}){
 const route=api.runRoute(api.routes.find(v=>v.id===id).i,false);
 const g={route,car:api.cars[0],time:0,path:api.course(route),v:0,x:-1.825,vx:0,dist:0,passes:0,hits:0,inv:0,charge:1,holes:[],works:[],...flags};
 api.prepareTraffic(g);return g
}
function group(g){
 return Array.from({length:30},(_,i)=>g.trafficFlow.create(i,0,85+i*138)).flat()
}
const g=drive(),props=group(g);
assert.deepEqual(props,group(drive()));
for(const flags of [{multi:true},{mission:{}},{daily:{}},{tharRun:true},{jam:{}},{roam:{light:true}}])
 assert.ok(group(drive('cooke',flags)).every(t=>!t.special&&!t.boarding?.fare));
assert.ok(props.some(t=>t.boarding?.fare));
assert.ok(props.some(t=>t.special==='courier'));
assert.ok(props.some(t=>t.special==='tanker'));
assert.ok(group(drive('ring-del')).some(t=>t.special==='electric'));
assert.ok(group(drive('kol-north')).some(t=>t.duelling));
const driver=type=>api.streetDriver({type,phase:2},'Bengaluru');
function actor(game,type,z){
 const x=-(game.route.lanes-1)*1.825;
 return {type,packet:0,z,x,q:game.trafficFlow.road.coordinate(z),speed:0,v:0,phase:2,omega:.18,driver:driver(type)}
}
for(const hz of [30,60,120]){
 const city=drive(),f=city.trafficFlow;
 const unit=actor(city,'van',21),cab=actor(city,'cab',38);
 unit.special='ambulance';
 city.traffic=[unit,cab];
 api.emergencyLane(city,cab,unit,[{z:55}]);assert.ok(!cab.yielding);
 api.emergencyLane(city,cab,unit,[]);assert.ok(cab.yielding);
 const calls=notes.length;
 api.citySignals(city,unit,1/hz);api.citySignals(city,unit,1/hz);
 assert.equal(notes.length,calls+1);assert.ok(unit.flashUntil>0);
 const queued=drive(),a=actor(queued,'cab',23),b=actor(queued,'cab',40);
 queued.traffic=[a,b];queued.crossings=[];queued.streetUsers=[];
 api.streetTick(queued,1/hz);
 const u=queued.streetUsers.find(v=>v.queued);
 assert.ok(u&&u.z>a.z&&u.z<b.z);
 for(let i=0;i<hz*5;i++){
   api.moveTraffic(queued,1/hz);api.streetTick(queued,1/hz);
   if(queued.streetUsers.includes(u))assert.ok(a.z<u.z-4.35)
 }
 assert.ok(!queued.streetUsers.includes(u));assert.equal(queued.hits,0);
 const bump=drive(),t=actor(bump,'cab',24),rear=actor(bump,'cab',10);
 bump.v=91;bump.traffic=[rear,t];
 api.trafficImpact(bump,t,4,0,3.82,4.35);
 assert.ok(t.incidentUntil>1);api.moveTraffic(bump,1/hz);
 assert.equal(rear.cautionUntil,t.incidentUntil);
}
const horn=[];
for(const style of ['city','sport','truck']){
 const city=drive(),driver=actor(city,'cab',21);
 driver.speed=10;city.traffic=[driver];prefs.hornStyle=style;
 assert.ok(api.hornYield(city));horn.push(driver.yielding.delay)
}
assert.ok(horn[2]<horn[0]&&horn[0]<horn[1]);
const geometry=api.roadCars3D;
for(const [type,special] of [['van','ambulance'],['truck','tanker'],['auto','electric'],['swiggy','courier']]){
 const t={type,special,slot:2,speed:0,z:0};
 assert.notEqual(geometry.key(t),geometry.key({type}));
 for(const far of [true,false]){
   const m=geometry.create(T,t,g,far),parts=m.root.children;
   assert.equal(parts.length,2);
   const lamps=parts[1].geometry.attributes.color.array.slice();
   g.trafficFlow.time=.22;t.incidentUntil=.66;
   m.update(t,g,.02);g.trafficFlow.time=0;
   if(special==='ambulance')assert.notDeepEqual(parts[1].geometry.attributes.color.array,lamps);
   for(const p of parts)assert.ok(p.geometry.attributes.position.array.every(Number.isFinite));
 }
}
const rival={rival:true,car:{id:'a4'},v:63,z:0},painted={...rival,paint:0xff0000,stripe:0x123456};
assert.notEqual(geometry.key(rival),geometry.key(painted));
const mesh=o=>geometry.create(T,o,g).root.children[0].geometry;
assert.ok(mesh(painted).attributes.position.count>mesh(rival).attributes.position.count);
console.log('PASS v55 seeded city fleet, three horn responses, ambulance yielding, congestion crossings and collision queues at 30/60/120 Hz, pooled models and rival paint');
