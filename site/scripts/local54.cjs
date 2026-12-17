'use strict';
// Exercise the shipping Three geometry and route samplers without a GPU.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const T=Function(read('three-r180')+';return THREE')();
const words=new Set(),canvas=()=>{
 const el={},c=new Proxy({canvas:el,fillText:t=>words.add(t),createLinearGradient:()=>({addColorStop(){}})},
  {get:(o,k)=>o[k]??(()=>{})});
 el.getContext=()=>c;return el
};
const {rushRoad,runRoute,routes,course,local54,cityScape}=Function('document','Image','prefs',
 ['data','routes','render','roadmesh','cityscape','local54'].map(read).join('\n;\n')+
 '\nreturn {rushRoad,runRoute,routes,course,local54,cityScape}')({querySelector:canvas,createElement:canvas},class Image{},{rain:false});
const seen=new Set();
let peak=0,maxMeshes=0,animated=0;
function fixture(id,reverse,festive,eventId,section){
 const i=routes.find(r=>r.id===id).i;
 const route=runRoute(i,false,section?{route:i,from:section[0],to:section[1]}:null,reverse);
 const g={route,path:course(route),dist:0,half:route.lanes*1.825+.49,time:3,night:reverse,daily:{festive,eventId}};
 const slots=local54.schedule(g).slots;
 assert.equal(local54.schedule(g).slots,slots);
 const cache=new Map(),frame=()=>{
  const counts={},active=[];
  function get(k,create){
   const key=k+'/'+(counts[k]=(counts[k]||0)+1);
   if(!cache.has(key))cache.set(key,create());
   const x=cache.get(key);
   active.push(x.root);return x
  }
  const pos=rushRoad.local(g,.11).pos;
  local54.draw(T,g,get,pos,200);
  let budget=0;
  for(const o of active){
   o.updateMatrixWorld();assert(o.matrixWorld.elements.every(Number.isFinite));
   assert(o.geometry.attributes.position.array.every(Number.isFinite));
   budget+=o.geometry.index.count/3
  }
  maxMeshes=Math.max(maxMeshes,active.length);
  peak=Math.max(peak,budget);
  return active
 };
 // Weekly starts must be recognisable before a throttle input, including
 // routes with an elevated start. Replaying the frame reuses every buffer.
 const opening=frame();
 const signs=opening.filter(x=>x.name.endsWith(' lanterns'));
 assert(signs.length>0,id+' opening');
 const front=signs[0];assert.equal(front.position.z,-27);
 assert.equal(frame().find(x=>x.name.endsWith(' lanterns')),front);
 assert(front.geometry.index.count/3<390);
 if(process.env.PROFILE54)console.log(id,reverse,festive,slots.map(s=>s.kind+'@'+s.z).join(' '));
 for(const s of slots){
  seen.add(s.kind);g.dist=Math.max(0,s.z-35);
  const first=frame(),count=cache.size;
  const second=frame();assert.equal(count,cache.size);
  assert.deepEqual(first.map(m=>m.uuid),second.map(m=>m.uuid));
  assert(!local54.reserve(g,{z:s.z,x:10,art:{},banner:true}));
  if(s.kind==='metro'||s.kind==='tram'){
   const target=first.find(m=>m.name==='City · '+(s.kind==='metro'?'train':'tram'));
   const start=target.position.clone();
   g.time+=.5;frame();
   assert(start.distanceTo(target.position)>.0001);
   g.time-=.5;frame();assert(start.distanceTo(target.position)<.00001);animated++;
   if(s.kind==='tram'){
    const rails=first.find(m=>m.name==='City · tram rails');
    const lane=-g.half-2.37-.74-.081;
    const pos=rushRoad.local(g,.11).pos(s.z-60,lane,.185);
    const pt=new T.Vector3().fromBufferAttribute(rails.geometry.attributes.position,0).applyMatrix4(rails.matrixWorld);
    assert(Math.abs(pt.x-pos.x)<.0001&&Math.abs(pt.y-pos.y)<.0001&&Math.abs(pt.z-pos.z)<.0001)
   }
  }
 }
 cityScape.clear()
}
for(const id of ['cooke','kol-vip','kol-north','kol-saltlake','east','ring-del','outer-del','kol-newtown','airport'])
 for(const dir of [false,true])fixture(id,dir);
for(const [id,theme] of [['kol-north','pujo'],['ring-del','baraat'],['east','lights']])fixture(id,true,theme);
for(const a of [['kol-saltlake','lights','stadium',[0,5]],['outer-del','lights','diya',[2,8]],['outer-del','market','q7',[0,6]],
 ['kol-south','market','biryani',[1,6]],['double','office','silk',[0,3]],['east','office','standup',[1,7]],
 ['sapa','coffee','sapa',[0,13]],['airport','terminal','pickup',[7,14]],['ring-del','baraat','baraat',[1,8]]])
 fixture(a[0],false,a[1],a[2],a[3]);
for(const label of ['BENGALURU','KOLKATA','DELHI','SALT LAKE','PUJO','BARAAT','DIWALI','TEST DRIVE','BIRYANI','ARRIVALS','TECH PARK'])assert(words.has(label),label);
for(const key of ['clock','bungalow','relief','stadium','block','arcade','metro','tram','heritage','pandal','wedding','lights','office','terminal','coffee','market'])assert(seen.has(key),key);
for(const text of ['ಕುಕ್ ಟೌನ್','বাগুইআটি','ढाबा'])assert(words.has(text));
console.log('PASS',seen.size,'city assets,',animated,'transit passes, both directions, pooled meshes, pausing, tram alignment, peak',peak,'triangles across',maxMeshes,'draws');
assert(peak<=9000&&maxMeshes<=11);
