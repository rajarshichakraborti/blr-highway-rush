'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync((process.argv[2]||'public')+'/'+n+'.js','utf8');
const api=Function('gameHour','sound','message','impact',['data','routes','trafficflow'].map(src).join('\n;\n')+
 ';return {runRoute,routes,cars,course,prepareTraffic,moveTraffic,streetDriver,approachPace}')(
 ()=>9,{enabled:false},()=>{},()=>assert.fail('impact'));
const g={wetness:0,trafficFlow:{time:1}},car={type:'cab',driver:{headway:1},x:1.825,v:14,q:12};
const bus={type:'bus',q:33,x:-1.825,v:8,departUntil:2};
const pace=()=>api.approachPace(g,car,bus,null,14);
assert.equal(pace(),14);bus.returnLane=1.825;assert.ok(pace()<14);
bus.departUntil=0;assert.equal(pace(),14);bus.autoMove={to:1.825};assert.ok(pace()<14);
bus.autoMove=null;g.wetness=.7;assert.ok(pace()<10);
g.wetness=0;assert.ok(api.approachPace(g,car,bus,{v:0,q:46},14)<10);
for(const hz of [30,60,120]){
 const route=api.runRoute(api.routes.find(v=>v.id==='cooke').i,false);
 function run(wetness,live){
   const drive={route,car:api.cars[0],path:api.course(route),v:0,x:0,dist:0,time:0,wetness};
   api.prepareTraffic(drive);
   const f=drive.trafficFlow;f.casual=live;
   const actor=(q,v)=>({type:'cab',phase:0,omega:.1,z:f.road.world(q),packet:0,x:1.825,v,q,speed:v*f.road.scale(q),driver:api.streetDriver({type:'cab',phase:0},route.city)});
   const t=actor(50,9),lead=actor(72,6);drive.traffic=[t,lead];
   for(let i=0;i<hz;i++){
     api.moveTraffic(drive,1/hz);
     assert.ok(lead.q-t.q>=13-1e-6);
   }
   return t.q
 }
 assert.ok(run(.8,true)<run(0,true));assert.equal(run(.8,false),run(0,false))
}
console.log('PASS v82 anticipatory braking, merge buffer and wet headways at 30/60/120 Hz');
