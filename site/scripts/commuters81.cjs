'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync((process.argv[2]||'public')+'/'+n+'.js','utf8');
const tile=(w,h,paint)=>{paint(new Proxy({},{get:()=>()=>{}}));return {w,h}};
const {streetItems,runRoute,routes}=Function('makeTile','ramp',['data','routes','crossings'].map(src).join('\n;\n')+';return {streetItems,runRoute,routes}')(tile,()=>0);
for(const id of ['cooke','ring-del','kol-north']){
 const route=runRoute(routes.find(v=>v.id===id).i,false);
 const t={type:'bus',x:-1.8,z:30,q:25,v:5,boarding:{q:30,left:1.33}};
 const g={route,traffic:[t],trafficFlow:{casual:true,street:true,road:{world:q=>q*1.2}},x:0,dist:20,time:0,streetUsers:[]};
 function view(){
   const items=[];streetItems(g,0,120,items);
   return items.map(i=>i.streetUser).filter(u=>u?.passenger)
 }
 const queue=view();assert.equal(queue.length,2);assert.equal(queue[0].z,38.35);
 t.boarding.left=.8;assert.deepEqual(view(),queue);
 t.v=0;t.q=30;t.z=36;
 const first=view();assert.ok(first[0].x>queue[0].x&&first[0].x<-route.lanes*1.825);
 assert.equal(first[1].x,queue[1].x);
 t.boarding.left=.4;assert.equal(view().length,1);
 t.boarding.left=.04;assert.equal(view().length,0);
 t.boarding.left=.83;t.type='auto';t.boarding.fare=true;
 const [fare]=view();assert.ok(fare.speed>0);
 g.dist=36;g.x=-route.lanes*1.825-.55;
 assert.ok(view()[0].x<g.x-1.25);
 assert.deepEqual(g.streetUsers,[]);
 t.hit=true;assert.equal(view().length,0);
 t.hit=false;t.type='bus';t.boarding.fare=false;g.trafficFlow.casual=false;
 assert.equal(view().length,0)
}
console.log('PASS v81 bus queues, fare pickups and pavement clearance in all three cities');
