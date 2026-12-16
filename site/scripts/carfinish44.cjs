'use strict';
// Real Three geometry and materials, no GPU required. Canvas records the
// drawing commands when the game switches to the detailed sprite renderer.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||path.join(__dirname,'../public');
const read=file=>fs.readFileSync(path.join(base,file+'.js'),'utf8');
const THREE=Function(read('three-r180')+';return THREE')();
const cars=Function(read('data').split('const widths')[0]+';return cars')();
const prefs={rain:0},fill=[],strokes=[],images=[];
function canvas(){
 const tile={width:1,height:1},stack=[];
 const ctx=new Proxy({canvas:tile,globalAlpha:1,
   createLinearGradient(...args){
     assert(args.every(Number.isFinite));fill.push(args);
     return {addColorStop(t,col){assert(t>=0&&t<=1&&col)}}
   },
   drawImage(img,...coords){assert(img&&coords.every(Number.isFinite));images.push([img,coords])},
   save(){stack.push(this.globalAlpha)},
   restore(){assert(stack.length);this.globalAlpha=stack.pop()},
   stroke(path){strokes.push([path,this.globalAlpha])},
   balanced(){assert.equal(stack.length,0)}
 },{get:(o,k)=>o[k]??(()=>{})});
 tile.getContext=()=>ctx;return tile
}
const build=Function('document','prefs',read('a4model')+';return rushCar.build')({createElement:canvas},prefs);
const src=read('render'),shapes=src.slice(src.indexOf('const rearLamps='),src.indexOf('function glassReflection('));
const exposure={paint:canvas().getContext(),contact:canvas(),red:canvas()};
const ctx=canvas().getContext(),seen=new Set();
const rear=Function('exposure','prefs','Path2D',shapes+read('carprofile')+`
 let visualStyle='3d';
 function ramp(c,x,y,u,v){return c.createLinearGradient(x,y,u,v)}
 function tyreWake(){}
 function glassReflection(){seenCount++}
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));let seenCount=0;
 return (c,g,detail)=>{
   seenCount=0;
   carProfile.rear(c,g,{naturalWidth:590,naturalHeight:515},227,196,!g.night,.2,
     rearLamps[g.car.sprite||g.car.id],detail,2.3);
   return seenCount
 }`) (exposure,prefs,class Path2D{constructor(d){this.d=d}});
let maxTris=0;
for(const car of cars){
 const {root,update}=build(THREE,car),scene=new THREE.Scene();
 scene.add(root);scene.environment=new THREE.Texture();
 const coated=root.getObjectByName('Pearl lacquer').material;
 const glass=root.getObjectByName('Heated glass').material;
 const lamps=[],tyres=[];
 let tris=0;
 root.traverse(node=>{
   if(!node.isMesh)return;
   tris+=node.geometry.index.count/3;
   if(node.name==='Tail LEDs')lamps.push(node.material);
   if(node.name==='Tyres')tyres.push(node)
 });
 maxTris=Math.max(maxTris,tris);assert(tris<65000);
 assert.equal(tyres.length,4);assert.equal(lamps.length,2);
 const g={car,x:.4,dist:100,steer:0,yaw:0,vx:0,brake:false,v:70,wetness:0};
 update(g,1/60);
 const yaw=glass.envMapRotation.y,rough=coated.clearcoatRoughness;
 assert.equal(glass.envMap,scene.environment);assert.equal(coated.envMap,scene.environment);
 assert(tyres.every(t=>t.material.roughness>.7));
 root.updateMatrixWorld(true);
 for(const t of tyres){
   const a=new THREE.Box3().setFromObject(t,true);
   assert(Math.abs(a.min.y)<.003,car.id+' floating tyre');
   assert(Math.max(Math.abs(a.min.x),Math.abs(a.max.x))<car.width*.51);
 }
 g.dist+=13;g.wetness=1;g.damage={left:65};g.brake=true;
 update(g,1/60);
 assert.notEqual(glass.envMapRotation.y,yaw);assert(coated.clearcoatRoughness<rough);
 assert(lamps[0].color.r<lamps[1].color.r*.25);
 g.damage=null;update(g,1/60);assert(lamps[0].color.equals(lamps[1].color));
 for(const detail of [true,false])for(const night of [true,false]){
   prefs.rain=night?1:0;g.night=night;g.brake=false;
   strokes.length=fill.length=images.length=0;
   assert.equal(rear(ctx,g,detail),+detail);
   const line=strokes.find(([path])=>path?.d);assert(line);
   seen.add(line[0].d);
   // One underbody shadow, one patch per rear tyre, optional sun cast.
   assert.equal(images.filter(([img])=>img===exposure.contact).length,night?3:4);
   const gradients=fill.slice();g.dist+=13;g.brake=true;
   strokes.length=fill.length=0;
   rear(ctx,g,detail);
   assert.notDeepEqual(gradients,fill);
   assert(strokes.find(([path])=>path?.d)[1]>line[1]);
   ctx.balanced();exposure.paint.balanced()
 }
}
assert.equal(seen.size,14); // Compass petrol and diesel share a lamp mould.
console.log('PASS',cars.length,'player cars, independent lamp damage, wet reflections, tyre stance,',maxTris,'peak triangles, detailed fallback in day/night at both quality levels');
