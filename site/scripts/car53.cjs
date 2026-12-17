'use strict';
// Production THREE geometry only. These are submission counts in the main
// scene, not GPU timings or frame rates. A real camera drives the cut-offs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||path.join(__dirname,'../public');
const source=id=>fs.readFileSync(path.join(base,id+'.js'),'utf8');
const T=Function(source('three-r180')+';return THREE')();
const cars=Function(source('data').split('const widths')[0]+';return cars')();
const pen=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
const build=Function('document',source('a4model')+';return rushCar.build')({createElement:()=>({getContext:()=>pen})});
function submitted(root){
  const out={triangles:0,meshes:0,rims:0,beams:0};
  root.traverseVisible(m=>{
    if(!m.isMesh||!m.material.visible)return;
    const n=Math.min(m.geometry.drawRange.count,m.geometry.index.count);
    assert(n>0&&n%3===0);
    out.triangles+=n/3;out.meshes++;
    if(m.name==='Rolling assembly')out.rims++;
    if(m.name==='Running lights')out.beams++
  });
  return out
}
let ct=0,cd=0,ft=0;
for(const car of cars){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),{root,update}=build(T,car);
  scene.environment=new T.Texture();scene.add(root);
  const pose={night:true,dist:213,v:105,time:7};
  camera.position.set(0,2.32,8.31);
  const draw=()=>{update(pose,1/60,camera);return submitted(root)};
  const straight=draw();
  ct+=straight.triangles;cd+=straight.meshes;
  assert.equal(straight.beams,0);assert.equal(straight.rims,0);
  assert(straight.triangles<42000&&straight.meshes<=27,car.id);
  for(const s of [-1,1]){
    camera.position.x=2*s;
    assert.equal(draw().rims,2,'restore facing rims for '+car.id);
    camera.position.x=0;
    root.rotation.y=.49*s;
    assert.equal(draw().rims,2);
    assert.equal(draw().beams,2);
    root.rotation.y=0
  }
  pose.photo={gl:true};
  const orbit=draw();ft+=orbit.triangles;
  assert(orbit.triangles>straight.triangles&&orbit.triangles<54000);
  assert.equal(orbit.beams,2);assert.equal(orbit.rims,4);
  delete pose.photo;assert.deepEqual(draw(),straight);
  pose.rushRide={airborne:true};assert.deepEqual(draw(),orbit);
  delete pose.rushRide;
  const lights=root.children[0].children[0].children.filter(m=>m.name==='Brake aura').map(m=>m.material);
  assert.equal(lights.length,2);assert.equal(lights[0].map,lights[1].map);
  assert(lights.every(m=>m.depthTest&&!m.depthWrite&&m.forceSinglePass&&m.blending===T.AdditiveBlending));
  const normal=lights[0].opacity;pose.brake=true;draw();assert(lights[0].opacity>normal);
  pose.damage={right:91};draw();assert(lights[0].visible&&!lights[1].visible);
  pose.damage=null;draw();assert(lights.every(m=>m.visible));
  pose.brake=false;pose.night=false;draw();assert(lights[0].opacity<normal);
}
console.log('PASS',cars.length,'models. Centred chase',ct,'triangles and',cd,'mesh submissions total. Full orbit',ft,'triangles. Rims, drift, jump, depth-tested rear glow, damage and repair.');
