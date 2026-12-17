'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync((process.argv[2]||'public')+'/'+n+'.js','utf8');
const T=Function(src('three-r180')+';return THREE')();
let calm=false;
const canvas=()=>({getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})})});
const api=Function('document','Image','prefs','rushFeel',['data','routes','render','roadmesh','cityscape','local54'].map(src).join('\n;\n')+
 ';return {runRoute,routes,course,local54,rushRoad,cityScape}')({querySelector:canvas,createElement:canvas},class Image{},{},{calm:()=>calm});
function gate(g,z){
 g.dist=z-12;
 let gate;
 api.local54.draw(T,g,(k,make)=>{
   const model=make();if(k.startsWith('street54/')&&model.animate)gate=model;
   return model
 },api.rushRoad.local(g,.1).pos,40);
 return gate
}
let count=0;
for(const r of api.routes){
 const route=api.runRoute(r.i,false);
 const g={route,path:api.course(route),time:2,half:1.825*route.lanes+.49};
 const z=api.local54.schedule(g).lights[1]?.z;
 if(!z)continue;
 const {root,animate}=gate(g,z),p=root.geometry.attributes.position;
 const snapshot=p.array.slice(),v=p.version;
 assert.ok(root.geometry.index.count<3*390);
 animate(2,z);assert.equal(p.version,v);
 animate(3,z);assert.notDeepEqual(p.array,snapshot);assert.ok(p.array.every(Number.isFinite));
 animate(2,z);assert.deepEqual(p.array,snapshot);
 calm=true;animate(7,z);const paused=p.array.slice();animate(9,z);
 assert.deepEqual(p.array,paused);calm=false;count++;
 api.cityScape.clear()
}
for(const [city,event] of [['Bengaluru','lights'],['Kolkata','pujo'],['Delhi','baraat']]){
 const route=api.runRoute(api.routes.find(r=>r.city===city).i,false);
 const g={route,night:true,path:api.course(route),time:2,half:1.825*route.lanes+.49,localFestival:event};
 assert.equal(typeof gate(g,27).animate,'function')
}
assert.ok(count>=24);console.log('PASS v83 animated garlands on',count,'routes and three festivals, pooled buffers, pause and reduced motion');
