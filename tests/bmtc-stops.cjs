// Run node tests/bmtc-stops.cjs [public directory].
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','routes','trafficflow','traffic'].map(f=>fs.readFileSync(path.join(process.argv[2]||'.',f+'.js'),'utf8')).join('\n;\n');
const sound={enabled:false};
const {cars,routes,runRoute,course,prepareTraffic,moveTraffic,busDestination,busLights}=new Function('gameHour','sound',source+';return {cars,routes,runRoute,course,prepareTraffic,moveTraffic,busDestination,busLights}')(()=>10,sound);
function build(id='cooke',mode='normal',reverse=false,options={}){
  const route=runRoute(routes.find(r=>r.id===id).i,false,null,reverse);
  const g={car:cars[0],route,path:course(route),dist:0,v:0,x:0,vx:0,passes:0,time:0,inv:1,...options};
  prepareTraffic(g,mode);
  return g
}
const zStops=g=>g.trafficFlow.stops.map(q=>Math.round(g.trafficFlow.road.world(q)));
const forward=build(),back=build('cooke','normal',true);
assert.ok(zStops(forward).length>2);
assert.deepEqual(zStops(forward),zStops(back).reverse().map(z=>back.route.length-z));
const obstructed=build('cooke','normal',false,{works:[{start:230,end:245}],holes:[{z:696}]});
assert.equal(zStops(obstructed).includes(232),false);assert.equal(zStops(obstructed).includes(696),false);
assert.ok(zStops(forward).includes(232)&&zStops(forward).includes(696));
for(const id of ['full','north','east','south','west','bridge','hosur']){
  const g=build(id,'live');
  for(const z of zStops(g)){
    assert.ok(!g.path.features.some(f=>f.from<=z&&z<=f.to));
    assert.ok(!g.route.marks.some(m=>Math.abs(z-m)<80))
  }
}
for(const id of ['airport','fly','double','ring-del','satellite','square'])assert.deepEqual(zStops(build(id)),[]);
for(const mode of ['light','jam'])assert.deepEqual(zStops(build('cooke',mode)),[]);
for(const flags of [{mission:{}},{daily:{key:'2026-12-20'}},{multi:true}])
  assert.deepEqual(zStops(build('cooke','live',false,flags)),[]);
for(const [id,z,f,b] of [['north',0,'500D  SILK BOARD','500D  HEBBAL'],['east',0,'500C  SILK BOARD','500C  KR PURAM'],['airport',0,'8   AIRPORT','8   E-CITY'],['bridge',0,'G12  HOSKOTE','G12  SHANTINAGAR'],['hosur',9600,'G3  E-CITY','G3  BRIGADE RD']]){
  const route=build(id).route;
  assert.equal(busDestination(route,z),f);
  assert.equal(busDestination(build(id,'normal',true).route,route.length-z),b);
}
assert.equal(busDestination(build('hosur').route,25),'CITY SERVICE');
for(const hz of [30,60,120]){
  const g=build(),f=g.trafficFlow;
  // Place a real seeded service on its final approach, followed by a cab.
  const bus=f.create(4,0,f.road.coordinate(636)).find(t=>t.boarding);
  assert.ok(bus&&bus.x<0);
  const stop=bus.boarding.q,dwell=bus.boarding.left;
  bus.q=stop-40;bus.z=f.road.world(bus.q);
  const cab={...bus,boarding:null,type:'cab',q:bus.q-15,z:f.road.world(bus.q-15)};
  g.traffic=[cab,bus];g.dist=bus.z-40;
  let still=0,slow=false;
  for(let k=0;k<12*hz;k++){
    g.time+=1/hz;
    const speed=bus.v;
    moveTraffic(g,1/hz);
    assert.ok(cab.q<=bus.q-13+1e-6);
    if(bus.v<speed)slow=true;
    if(bus.boarding)assert.ok(bus.q<=stop);
    if(bus.v===0&&Math.abs(stop-bus.q)<.02)still+=1/hz
  }
  assert.ok(slow&&Math.abs(still-dwell)<.08&&bus.q>stop+5&&bus.v>2);
  assert.equal(bus.boarding,null)
}
let indicators=[];
const ctx={save(){},restore(){},translate(){},transform(){},scale(){},fillText(){},fillRect(x,y){if(y===299)indicators.push(x)}};
for(const left of [2,.3])busLights(ctx,forward,{z:20,q:20,boarding:{q:30,left}},20,40,110);
assert.deepEqual(indicators,[16,350]);
console.log('PASS BMTC destination boards, stop spacing, exclusions, indicators, braking, queue gap and departure at 30/60/120 Hz');
