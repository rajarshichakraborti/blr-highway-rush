'use strict';
// Test world-space placement across 8 m upload boundaries. Uses the real
// Three object and buffer implementations without a browser or GPU.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const T=Function(read('three-r180')+';return THREE')();
const gradient=()=>({addColorStop(){}});
const canvas=()=>({getContext:()=>new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})})});
const prefs={rain:false};
const app=Function('document','Image','prefs',['data','routes','render','roadmesh'].map(read).join('\n;\n')+
 '\nreturn {rushRoad,runRoute,routes,course,cars}')({querySelector:canvas,createElement:canvas},class Image{},prefs);
const {rushRoad,runRoute,routes,course,cars}=app;
function fixture(id,wet){
 prefs.rain=wet;
 const route=runRoute(routes.find(r=>r.id===id).i,false);
 const g={route,path:course(route),dist:200,x:0,v:100,car:cars[0],a4Sim:true,
  half:route.lanes*1.825+.49,time:4,steer:0,yaw:0,night:wet,streetZones:[],works:[]};
 const scene=new T.Scene(),road=rushRoad.build(T,g,scene);
 return {g,scene,road}
}
function measure(wet){
 const {g,road,scene}=fixture('east',wet),slab=scene.children[0],rail=scene.children[1];
 const initial=slab.geometry.attributes.position.version;
 const n=1200;
 const start=performance.now();
 for(let i=0;i<n;i++){
   g.dist=200+i*100/3.6/60;
   const {pos}=rushRoad.local(g,Math.sin(i*.03)*.035);
   road.update(g,pos,191);
 }
 return {frames:n,uploads:slab.geometry.attributes.position.version-initial,
  railUploads:rail.instanceMatrix.version,ms:+(performance.now()-start).toFixed(2)}
}
for(const wet of [false,true]){
 const stats=measure(wet);
 assert.equal(stats.uploads,stats.railUploads);
 assert.equal(stats.uploads,70);
 const {g,scene,road}=fixture('east',wet);
 const [slab,edge,bridge]=scene.children,attr=slab.geometry.attributes,pt=new T.Vector3();
 assert.ok(slab.material.normalMap&&!!slab.material.roughnessMap===wet);
 for(const d of [0,2.19,7.99,8,9,202,207.94,801.125,807,800,704,709,2501,2503]){
  g.dist=d;
  const {pos}=rushRoad.local(g,Math.sin(d)*.068);
  road.update(g,pos,191);scene.updateMatrixWorld();
  for(const mesh of [edge,bridge]){
   assert.ok(mesh.count<=mesh.instanceMatrix.count);
   if(mesh.count)assert.equal(mesh.instanceMatrix.updateRanges[0].count,mesh.count*16)
  }
  for(let i=0;i<=slab.geometry.drawRange.count/6;i++){
   pt.fromBufferAttribute(attr.position,i*2).applyMatrix4(slab.matrixWorld);
   const z=g.dist-pt.z;
   const target=pos(z,-g.half);
   assert.ok(Math.abs(pt.x-target.x)<.00008&&Math.abs(pt.y-target.y)<.00008,'rebased lane '+d);
   assert.ok(Math.abs(Math.hypot(attr.normal.getY(2*i),attr.normal.getZ(2*i))-1)<1e-6)
  }
 }
 const rev=attr.position.version;
 g.streetZones.push({kind:'school',z:g.dist+20});
 road.update(g,rushRoad.local(g).pos,191);assert.equal(attr.position.version,rev+1);
 g.photo={gl:true};road.update(g,rushRoad.local(g).pos,175);assert.equal(attr.position.version,rev+2);
 console.log('PASS',wet?'wet':'dry',stats.uploads,'static road updates for',stats.frames,'frames at 100 km/h and 60 Hz, curved and graded world alignment, rewind and photo mode')
}
