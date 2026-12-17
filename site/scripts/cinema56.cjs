'use strict';
// Metre-space effects against the shipped Three runtime. Only canvas drawing
// is replaced. Tests can run in CI without a graphics context.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'../public',name+'.js'),'utf8');
const T=Function(read('three-r180')+';return THREE')();
let toggle,letters=[];
const gradient=()=>({addColorStop(){}});
const canvas=()=>({getContext:()=>new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 fillText:s=>letters.push(s),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})})});
const prefs={rain:false,view:'chase'},kit={paint:0xabc0ef,rims:0xc22a10,plate:'WB 02 AB 9213',stripe:0xce771a};
const app=Function('document','Image','prefs','garage57',['data','routes','render','a4model','roadmesh','cinema56'].map(read).join('\n;\n')+
 '\nreturn {rushRoad,runRoute,routes,course,cars,cinema56,rushCar}')(
 {querySelector:canvas,createElement:canvas,getElementById:id=>id==='hazard56'?{setAttribute:(k,v)=>toggle=v}:null},
 class Image{},prefs,{look:()=>kit});
const {rushRoad,runRoute,routes,course,cars,cinema56,rushCar}=app;
const route=runRoute(routes.find(r=>r.id==='east').i,false);
const g={route,path:course(route),dist:20,x:0,v:165,car:cars[0],time:0,brake:false,
 half:route.lanes*1.825+.49,night:false,streetZones:[],works:[]};
const scene=new T.Scene(),sun=new T.DirectionalLight(0xfffabc,2);
scene.add(sun);
const road=rushRoad.build(T,g,scene),camera=new T.PerspectiveCamera(),pool=new Map();
const get=(key,create)=>{
 if(!pool.has(key)){const entry=create();pool.set(key,entry);scene.add(entry.root)}
 return pool.get(key)
};
const traffic=Array.from({length:54},(_,i)=>({type:'cab',v:21,x:3.65,z:g.dist+8+i}));
function frame(reduced=false){
 const {pos}=rushRoad.local(g);
 cinema56.draw(T,g,get,pos,traffic,1/60,camera,reduced);
 road.update(g,pos,187);
 for(const obj of scene.children.filter(o=>o.isInstancedMesh)){
   assert.ok(obj.count<obj.instanceMatrix.count,obj.name+' exhausted instance budget');
   assert.ok(obj.instanceMatrix.array.subarray(0,obj.count*16).every(Number.isFinite))
 }
}
frame();assert.equal(g.tunnel56,0);assert.equal(sun.intensity,2);assert.equal(pool.size,0);
const tunnel=g.path.features.find(f=>f.kind==='underpass');
g.dist=tunnel.mid;
frame();assert.equal(g.tunnel56,1);
const head=scene.getObjectByName('Road low beams');
assert.ok(head.visible&&head.material.opacity>.2&&sun.intensity<.7);
g.dist=tunnel.to+12;frame();assert.equal(sun.intensity,2);assert.equal(head.visible,false);
prefs.rain=true;g.dist=20;frame();
const rain=scene.getObjectByName('Road spray');assert.ok(rain.count>6);
const old=rain.instanceMatrix.array.slice();frame();assert.deepEqual(old,rain.instanceMatrix.array);
g.time=.3;frame();assert.notDeepEqual(old,rain.instanceMatrix.array);
frame(true);assert.ok(rain.count<=8);
g.crashFX={t:.2,force:.93,metal:true,zone:'left'};frame();
const debris=scene.getObjectByName('Impact fragments');assert.ok(debris.count>=12);
const positions=debris.instanceMatrix.array.slice();g.time=.75;frame();assert.notDeepEqual(positions,debris.instanceMatrix.array);
assert.equal(pool.size,2);
delete g.crashFX;
cinema56.hazards(g);assert.equal(toggle,'true');
const vehicle=rushCar.build(T,g.car);scene.add(vehicle.root);
const mat=name=>vehicle.root.getObjectByName(name).material;
assert.equal(mat('Pearl lacquer').color.getHex(),kit.paint);assert.equal(mat('Touring stripes').color.getHex(),kit.stripe);
assert.ok(letters.filter(x=>x.length===1).join('').includes('WWBB0022AABB99221133'));
const signals=vehicle.root.children[0].children[0].children.filter(m=>m.name==='Amber repeater');
g.time=1.21;vehicle.update(g,1/60);assert.ok(signals.every(m=>m.material.visible));
g.indicator=-1;frame();assert.equal(toggle,'false');assert.equal(g.hazards56,false);
assert.equal(mat('Hot rotor').visible,false);
g.brake=true;g.longG=-.89;g.bump=.8;
for(let i=0;i<90;i++)vehicle.update(g,1/60);
assert.ok(mat('Hot rotor').visible&&mat('Hot rotor').opacity>.5);
const body=vehicle.root.children[0].children[0],level=body.position.y;
assert.ok(level>.025);g.kit57={drop:.03};vehicle.update(g,0);assert.ok(body.position.y<level-.028);
g.brake=false;g.bump=0;
for(let i=0;i<160;i++)vehicle.update(g,.1);
assert.equal(mat('Hot rotor').visible,false);
console.log('PASS underpass cover, automatic beams, pooled spray and debris, indicators, livery, brake heating and chassis response');
