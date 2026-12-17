'use strict';
// Real Three meshes and route solver. Canvas text is recorded in lieu of a GPU.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync('public/'+p+'.js','utf8');
const T=Function(read('three-r180')+';return THREE')();
const state={},storage={get:(k,v)=>structuredClone(state[k]??v),set:(k,v)=>state[k]=structuredClone(v)};
const words=new Set(),canvas=()=>{
 const el={},c=new Proxy({canvas:el,getImageData:()=>({data:new Uint8ClampedArray(16)}),fillText:t=>words.add(t),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},
   {get:(o,k)=>o[k]??(()=>{})});
 el.getContext=()=>c;return el
};
const {r,d}=Function('document','Image','prefs','storage',
 ['data','routes','render','roadmesh','cityscape','local54','roam58','district58'].map(read).join('\n;\n')+
 '\nlamps=[];scenery={trees:[1],shops:[2],housing:[3],tech:[4],shrubs:[],facades:[]};return {r:roam58,d:district58}')(
 {querySelector:canvas,createElement:canvas},class Image{},{rain:false},storage);
const cities=['Bengaluru','Kolkata','Delhi','Mumbai','Hyderabad','Chennai','Pune'];
assert.deepEqual(r.cities(),cities);
const layouts=new Set();
for(const [i,city] of cities.entries()){
 const s=r.create(i),g={roam:s,route:{city},night:i%2===1,lightAt:'day'};
 assert.equal(s.p.city,city);assert.equal(s.stops.length,9);
 layouts.add(JSON.stringify([s.p.x,s.p.z,s.p.cut]));
 const area=d.build(T,s,g);
 assert.ok(area.models.some(b=>b.kind==='metro'));
 assert.ok(area.models.every(b=>b.kind==='metro'||!r.onRoad(s,b.x,b.z)));
 for(const m of area.root.children){
  assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
  if(m.instanceMatrix)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
 }
 for(const [j,stop] of s.stops.entries()){
   assert.ok(words.has(stop.name),stop.name);
   for(const n of s.nodes){
     Object.assign(s,{x:n.x,z:n.z,goal:j});
     const path=r.guide(s);
     assert.equal(path.at(-1),stop);
     for(let k=1;k<path.length;k++)for(let a=0;a<=1;a+=.125){
      const p=path[k-1],q=path[k];
      assert.ok(r.onRoad(s,p.x+(q.x-p.x)*a,p.z+(q.z-p.z)*a))
     }
   }
 }
 Object.assign(s,{seen:[i],goal:i,km:i+1});r.save(g)
}
assert.equal(layouts.size,7);
for(const [i,city] of cities.entries()){
 const info=r.summary(city);
 assert.equal(info.goal,r.create(i).stops[i].name);assert.equal(info.seen,1);
 assert.equal(info.index,i);assert.ok(info.canResume)
}
console.log('PASS 7 city layouts, local signs, Three meshes, 1,764 routes and independent resume slots');
