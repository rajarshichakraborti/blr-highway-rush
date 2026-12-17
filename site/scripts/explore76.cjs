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
for(const [i,city] of cities.entries()){
 const s=r.create(i),g={roam:s,route:{city},night:false,lightAt:'day'};
 s.travelling=true;
 assert.equal(r.guide(s).at(-1),s.exit);
 Object.assign(s,{x:-3,z:s.exit.z+.1,km:2,seen:[0,1]});
 assert.ok(r.advance(s,36,0,.02));
 assert.ok(r.transfer(g));
 const next=g.roam;
 assert.equal(next.zone,1);assert.equal(next.p.name,s.exit.name);assert.equal(next.x,-3);
 assert.equal(r.summary(city).name,next.p.name);
 assert.ok(r.onRoad(next,next.x,next.z));
 assert.ok(!r.transfer(g));
 assert.ok(d.build(T,next,g).root.children.length>=4);
 Object.assign(next,{x:3,z:next.exit.z-.1,a:Math.PI,seen:[2],km:3});
 assert.ok(r.advance(next,36,0,.02));assert.ok(r.transfer(g));
 assert.equal(g.roam.zone,0);assert.deepEqual(g.roam.seen,[0,1]);assert.equal(g.roam.x,3)
}
console.log('PASS 14 neighbourhoods, linked driving, both directions, independent district history');
for(let i=0;i<7;i++)for(let z=0;z<=1;z++){
 const s=r.create(i,z);
 for(const x of s.p.x){
  Object.assign(s,{x,z:s.fly+10,a:0});
  for(let j=0;j<40;j++){assert.ok(r.advance(s,36,0,.05));if(j===19)assert.equal(r.roadType(s),'Underpass')}
 }
 if(z){
  Object.assign(s,{x:s.p.x[0],z:s.service,a:Math.PI/2});
  assert.equal(r.roadType(s),'Service road');
  const nodes=s.nodes.filter(n=>n.z===s.service);
  assert.equal(nodes.length,5);assert.ok(nodes.every(n=>n.edges.length>=3));
  while(s.x<s.p.x[4])assert.ok(r.advance(s,36,0,.05));
  assert.ok(r.guide(s).every(p=>r.onRoad(s,p.x,p.z)))
 }
}
console.log('PASS 70 underpass approaches and 7 connected end-to-end service roads');
for(let i=0;i<7;i++)for(let zone=0;zone<2;zone++){
 const s=r.create(i,zone);s.precision=true;
 for(let goal=0;goal<9;goal++){
  const d=s.stops[goal];
  Object.assign(s,{goal,x:d.x,z:d.z,a:Math.PI});
  assert.equal(r.parking(s,0).stars,3);assert.equal(r.parking(s,4).stars,0);
  s.x+=.65;assert.equal(r.parking(s,0).stars,2);
  s.x+=.35;assert.equal(r.parking(s,0).stars,1);
  s.a=.5;assert.equal(r.parking(s,0).stars,0);
  s.a=0;s.z+=2.5;assert.equal(r.parking(s,0).stars,0)
 }
}
console.log('PASS 126 precision bays, forward and reverse, speed, alignment and scoring');
