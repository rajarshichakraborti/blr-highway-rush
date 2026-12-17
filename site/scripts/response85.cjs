'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync((process.argv[2]||'public')+'/'+n+'.js','utf8');
const api=Function('gameHour','sound','message','impact','streetReaction',['data','routes','trafficflow','hazards'].map(src).join('\n;\n')+
 ';return {runRoute,routes,cars,course,prepareTraffic,moveTraffic,streetDriver,trafficImpact,incidentAdvice}')(
 ()=>9,{enabled:false,tick(){}},()=>{},()=>{},()=>{});
function fixture(hz,blocked=false){
 const route=api.runRoute(api.routes.find(v=>v.id==='cooke').i,false);
 const g={route,car:api.cars[0],time:0,path:api.course(route),v:95,x:1.825,vx:0,dist:0,passes:0,hits:0,inv:0,charge:1,holes:[],works:[]};
 api.prepareTraffic(g);
 const f=g.trafficFlow,home=-(route.lanes-1)*1.825;
 const actor=q=>({type:'cab',phase:1.4,omega:.21,driver:api.streetDriver({type:'cab',phase:1.4},route.city),
   q,z:f.road.world(q),x:home,v:0,speed:0,packet:0});
 const t=actor(82);
 g.traffic=[actor(26),actor(40),actor(54),actor(68),t];
 if(blocked)g.works=[{start:67,end:170,side:-1}];
 api.trafficImpact(g,t,4,0,3.84,4.35);g.v=0;
 const [fourth,third,second,first]=g.traffic;
 api.moveTraffic(g,1/hz);
 assert.equal(first.cautionDepth,1);assert.equal(second.cautionDepth,2);assert.equal(third.cautionDepth,3);
 assert.equal(third.cautionUntil,t.incidentUntil);assert.equal(fourth.cautionDepth,undefined);
 const world=g.dist;g.dist=t.z-19;assert.match(api.incidentAdvice(g),/Crash left/);
 g.dist=t.z-3;assert.match(api.incidentAdvice(g),/Give space/);g.dist=world;
 f.casual=false;assert.equal(api.incidentAdvice(g),'');f.casual=true;
 let pulled=false;
 for(let i=0;i<8*hz;i++){
   api.moveTraffic(g,1/hz);
   if(t.recovery?.moved)pulled=true;
   assert.ok(first.q+13<=t.q+1e-6);
   assert.ok(Math.abs(t.x)<route.lanes*1.825-.8)
 }
 assert.equal(pulled,!blocked);assert.equal(t.recovery,null);
 assert.ok(Math.abs(t.x-home)<.01);assert.ok(third.cautionUntil<f.time);assert.equal(api.incidentAdvice(g),'')
}
for(const hz of [30,60,120]){fixture(hz);fixture(hz,true)}
console.log('PASS v85 bounded warning wave, hazard cue expiry, recovery, clearances and return at 30/60/120 Hz');
