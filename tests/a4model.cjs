'use strict';
// node tests/a4model.cjs [public directory]
// Geometry and kinematic checks use the actual shipped runtime. Only the
// font rasteriser is stubbed, so this needs neither a browser nor npm.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = process.argv[2] || '.';
const read = name => fs.readFileSync(path.join(base,name+'.js'),'utf8');
const THREE = Function(read('three-r180')+'\n;return THREE;')();
const cars = Function(read('data').split('const widths')[0]+'\n;return cars;')();
const document = {createElement() {
  const gradient = {addColorStop(){}};
  const ctx = {save(){},restore(){},scale(){},translate(){},drawImage(){},clearRect(){},rect(){},clip(){},fillRect(){},strokeRect(){},beginPath(){},roundRect(){},arc(){},
    fill(){},fillText(){},lineTo(){},moveTo(){},createLinearGradient(){return gradient;}};
  return {getContext:()=>ctx};
}};
const {build} = Function('document',read('a4model')+'\n;return rushCar;')(document);
assert.ok(cars.length >= 15,'Garage lost a car');
let maxTriangles=0,maxCalls=0;
for(const car of cars){
  const {root,update,length,height} = build(THREE,car);
  assert.ok(root.isGroup,car.id);
  const bounds = new THREE.Box3().setFromObject(root);
  const size = bounds.getSize(new THREE.Vector3());
  assert.ok(Math.abs(bounds.min.y)<.003,car.id+' wheels must meet the road');
  assert.ok(size.x>1.65 && size.x<2.4 && size.y>1.25 && size.y<1.9,car.id+' size');
  assert.ok(size.z>4.2 && size.z<5.25,car.id+' length');
  assert.ok(Math.abs(length-size.z)<.18,car.id+' chase distance must fit the body');
  assert.ok(Math.abs(height-size.y)<.14,car.id+' chase height must fit the roof');
  const rest = new Map();
  let calls=0,triangles=0;
  root.traverse(node=>{
    if(!node.isMesh)return;
    calls++;
    const geo=node.geometry, count=geo.attributes.position.count;
    triangles+=geo.index.count/3;
    if(rest.has(geo))return;
    for(const attr of Object.values(geo.attributes)){
      assert.equal(attr.count,count);
      assert.ok(attr.array.every(Number.isFinite),car.id+' invalid attribute');
    }
    assert.ok(geo.index.array.every(i=>i<count),car.id+' invalid index');
    rest.set(geo,geo.attributes.position.array.slice());
  });
  assert.ok(calls>0 && calls<=95,car.id+' draw call budget');
  assert.ok(triangles>0 && triangles<=65000,car.id+' triangle budget');
  maxTriangles=Math.max(maxTriangles,triangles);
  maxCalls=Math.max(maxCalls,calls);
  const g = {v:115,brake:true,steer:-.98,longG:-.75,damage:{front:93,rear:62,left:31,right:37}};
  update(g,1/60);
  let changed=0;
  for(const [geo,original] of rest) {
    const a = geo.attributes.position.array;
    assert.ok(a.every(Number.isFinite));
    if (original.some((v,i)=>a[i]!==v))changed++;
  }
  assert.ok(changed>0,car.id+' collision should deform panels');
  for(let i=0;i<60;i++)update(g,1/60);
  root.updateMatrixWorld(true);
  root.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
  update({v:0,damage:{}},.016);
  for(const [geo,original] of rest)
    assert.deepEqual(geo.attributes.position.array,original,car.id+' repair must restore its mesh');
}
console.log(cars.length+' garage models, peak '+maxTriangles+' triangles, '+maxCalls+' visible meshes.');
