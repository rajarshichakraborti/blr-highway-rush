'use strict';
// Run with node scripts/vehicle46.cjs. Uses the shipped Three runtime.
// Only lettering needs canvas. No browser or GPU is required.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||path.join(__dirname,'../public');
const read=id=>fs.readFileSync(path.join(base,id+'.js'),'utf8');
const T=Function(read('three-r180')+';return THREE')();
const cars=Function(read('data').split('const widths')[0]+';return cars')();
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
const document={createElement:()=>({getContext:()=>ctx})};
const build=Function('document',read('a4model')+';return rushCar.build')(document);
let peak=0;
for(const car of cars){
  const {root,update,rearLevels,frontLevels}=build(T,car);
  const scene=new T.Scene();scene.environment=new T.Texture();scene.add(root);
  const [body,lf,lr,rf,rr]=root.children[0].children;
  const materials=name=>body.children.filter(o=>o.name===name).map(o=>o.material);
  const signals=materials('Amber repeater'),cracks=materials('Broken lens');
  assert.equal(signals.length,2);assert.equal(cracks.length,2);
  const chips=materials('Damaged projector');assert.equal(chips.length,2);
  const [frame]=materials('Plate surround'),[paint]=materials('Pearl lacquer');
  const geometry=root.getObjectByName('Pearl lacquer').geometry;
  const vertices=geometry.attributes.position.array,initial=vertices.slice();
  let count=0;
  root.traverse(node=>{if(node.isMesh)count+=node.geometry.index.count/3});
  peak=Math.max(peak,count);assert(count<=65000,car.id);
  const g={time:1.1,v:41,dist:18,steer:1,rough:true,indicator:1,vanity:'gold',wetness:0};
  update(g,.02);
  assert.equal(frame.color.getHex(),0xffbe36);
  assert.deepEqual(signals.map(m=>m.visible),[false,true]);
  assert(Math.abs(lf.rotation.y-Math.PI)<Math.abs(rf.rotation.y));
  const spin=knuckle=>Math.abs(knuckle.children[0].rotation.x);
  assert(spin(lf)>spin(rf)&&spin(lr)>spin(rr)&&spin(rf)>spin(rr));
  const y=body.position.y,dry=paint.envMapIntensity;
  Object.assign(g,{time:1.7,dist:19,wetness:1,vanity:'silver'});
  update(g,.02);
  assert.notEqual(body.position.y,y);assert(paint.envMapIntensity>dry);
  assert.equal(frame.color.getHex(),0xe2efff);
  assert(signals.every(m=>!m.visible));
  Object.assign(g,{time:2.1,crashFX:{t:2,force:.7},damage:{left:70},vanity:'bronze'});
  update(g,.02);
  assert.equal(frame.color.getHex(),0xd27b45);
  assert(signals.every(m=>m.visible));assert.deepEqual(cracks.map(m=>m.visible),[true,false]);
  assert.deepEqual(chips.map(m=>m.visible),[true,false]);
  assert(rearLevels[0]<.2&&frontLevels[0]<.2&&rearLevels[1]===1&&frontLevels[1]===1);
  assert(vertices.some((v,i)=>i%3===1&&initial[i]<.46&&initial[i+1]>2&&v<initial[i]-.01));
  Object.assign(g,{time:5,indicator:0,damage:null,vanity:null});
  update(g,.02);
  assert(signals.every(m=>!m.visible));assert(cracks.every(m=>!m.visible));
  assert(chips.every(m=>!m.visible));
  assert.deepEqual(rearLevels,[1,1]);assert.deepEqual(frontLevels,[1,1]);
  assert.equal(frame.color.getHex(),0x414750);
  assert.deepEqual(vertices,initial);
  const before=spin(lf);
  update({...g,photo:true,dist:135},.02);update(g,0);
  assert.equal(spin(lf),before,'Preview must not advance live wheel spin');
}
// Canvas recovery path uses the original sprite's plate box at both resolutions.
const renderer=read('render');
const anchors=renderer.slice(renderer.indexOf('const rearLamps='),renderer.indexOf('function glassReflection('));
const surrounds=[],amber=[];
const pen=new Proxy({canvas:{width:1,height:1},
  createLinearGradient:()=>({addColorStop(){}}),
  strokeRect(...args){if(this.strokeStyle==='#ffbe36')surrounds.push(args)},
  fillRect(...args){if(this.fillStyle==='#ffac18')amber.push(args)}
},{get:(o,k)=>o[k]??(()=>{})});
const rear=Function('exposure','prefs','Path2D',anchors+read('carprofile')+`
 const visualStyle='3d',clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 function ramp(c){return c.createLinearGradient()}
 function tyreWake(){}
 function glassReflection(){}
 return (c,g,detail)=>carProfile.rear(c,g,{naturalWidth:590,naturalHeight:515},227,196,true,.2,
   rearLamps[g.car.sprite||g.car.id],detail,0)
`)({paint:pen,red:{},contact:{}},{rain:0},class Path2D{});
for(const car of cars)for(const detail of [true,false]){
  surrounds.length=amber.length=0;
  rear(pen,{car,time:.2,x:0,v:12,dist:13,indicator:-1,vanity:'gold',vanityBox:[203,204,179,40]},detail);
  assert.deepEqual(surrounds,[[200,201,185,46]]);
  assert.equal(amber.length,3);
}
console.log('PASS',cars.length,'cars,',peak,'peak triangles, indicators, hazards, wheel arcs, suspension, damage, repair and plate surrounds');
