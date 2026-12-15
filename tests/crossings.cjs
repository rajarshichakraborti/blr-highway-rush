'use strict';
// Node-only test against the game scripts, without a DOM or private assets.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=process.argv[2]||path.join(__dirname,'..');
const src=['data','routes','trafficflow','hazards','crossings'].map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
const calls=[];
const api=new Function('streetReaction','gameHour','sound',src+';return {streetTick,course,runRoute,surfacePlan,routes,prepareTraffic,moveTraffic}')(
 kind=>calls.push(kind),()=>10,{enabled:false}
);
function start(id,density='normal',options={}){
 const route=api.runRoute(api.routes.find(r=>r.id===id).i,false);
 const g={route,path:api.course(route),dist:0,v:76,x:-1.825,vx:0,car:{width:1.85},traffic:[],charge:1,hits:0,passes:0,inv:0,...options};
 api.surfacePlan(g);api.prepareTraffic(g,density);api.streetTick(g,0);
 return g
}
const all=g=>[...g.streetUsers,...g.crossings];
const scenarios=['square','bsf','cooke','hosur','sol55'];
for(const r of api.routes){
 const g=start(r.id),list=all(g);
 if(!scenarios.includes(r.id)){assert.equal(list.length,0,r.name);continue}
 assert.ok(list.length>0,r.name);assert.deepEqual(list,all(start(r.id)));
 for(const item of list)assert.ok(!g.path.features.some(f=>item.z>=f.from&&item.z<=f.to));
 for(const disabled of [start(r.id,'empty'),start(r.id,'light'),start(r.id,'live',{daily:{}}),start(r.id,'normal',{mission:{}})])assert.deepEqual(all(disabled),[])
}
const g=start('hosur'),pool=all(g);
const types=[...new Set(pool.map(o=>o.type))];
assert.equal(types.length,6);
for(const type of types){
 const sample=pool.find(o=>o.type===type);
 const init=()=>({...g,traffic:[],crossings:[],streetUsers:[{...sample}],v:108,dist:sample.z-89});
 const blocked=init();blocked.traffic=[{z:sample.z,x:0,speed:0}];
 api.streetTick(blocked,.01);assert.equal(blocked.streetUsers[0].elapsed,0);
 const a=init(),u=a.streetUsers[0],count=calls.length;
 for(let j=0;j<1000;j++){
   // Follow a convergent path, including persistent contact attempts.
   if(!a.streetUsers.length)break;
   a.x=u.x;a.dist+=a.v*.01/3.6;
   api.streetTick(a,.01);
   assert(Number.isFinite(u.x+u.z));assert(a.v>=0);
   if(!u.hit&&u.type==='ebike'&&u.elapsed>0)assert(u.z<sample.z);
 }
 assert.equal(a.hits,1,type);assert.equal(calls.length,count+1,type);assert.equal(calls[count],u.kind);
 assert.equal(a.passes,0);assert(a.charge<1);assert(!a.streetUsers.length,type);
 const b=init();while(!b.streetUsers[0].elapsed&&b.dist<sample.z-10){b.dist+=.3;api.streetTick(b,.01)}b.v=0;
 for(let i=0;i<680;i++)api.streetTick(b,.01);
 assert.equal(b.hits,0,type);assert.equal(b.streetUsers.length,0,type)
}
console.log('PASS: city crossings, all 20 routes, 6 kinds, queue suppression, contacts, yielding, no pass rewards');
