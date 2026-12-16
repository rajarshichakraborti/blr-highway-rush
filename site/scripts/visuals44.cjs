'use strict';
// Validate projected surfaces and the real road mesh without requiring a GPU.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const T=Function(read('three-r180')+';return THREE')();
const src=['data','routes','cinema','render','monsoon','roadmesh'].map(read).join('\n;\n');
let allocations=0;
const draws=[],tiles=[],strokes=[];
function canvas(){
 allocations++;
 const tile={width:1,height:1};
 const stack=[];
 const gradient={addColorStop(t){assert.ok(t>=0&&t<=1)}};
 const c=new Proxy({canvas:tile,globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
   drawImage(img,...params){assert.ok(img&&params.every(Number.isFinite));assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);if(tile===screen)draws.push([img,params,this.globalAlpha])},
   moveTo(x,y){if(tile===screen)strokes.push([x,y,this.globalAlpha])},
   createLinearGradient(){return gradient},createRadialGradient(){return gradient},
   createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(4*w*h)}},
   putImageData(data){tile.pixels=data;tiles.push(tile)}
 },{get:(o,k)=>o[k]??(()=>{})});
 tile.getContext=()=>c;
 return tile
}
const screen=canvas(),ctx=screen.getContext(),document={querySelector:()=>screen,createElement:canvas};
const prefs={rain:0};
const art={width:410,height:265,naturalWidth:410,naturalHeight:265};
const api=Function('document','Image','prefs','rushFeel','art',src+`
 let visualStyle='cinematic'; W=1050;H=670;exposure={warm:art};trafficArt={cab:art};
 function localTrafficSprite(){return art}
 function themeAt(g,z){return g.route.theme}
 return {cinema,drawWetRoad,drawMonsoon,rushRoad,runRoute,course,routes,cars}
`)(document,class Image{},prefs,{lamp:(g,s)=>s===1?1:.4},art);
const {cinema,drawWetRoad,drawMonsoon,rushRoad,runRoute,routes,course,cars}=api;
const route=runRoute(routes.find(r=>r.id==='east').i,false);
const g={route,path:course(route),dist:200,x:0,v:161,car:cars[0],sprite:art,
 half:route.lanes*1.825+.49,time:4,steer:0,yaw:0,night:false,traffic:[{type:'cab',x:2,z:213,speed:0}]};
const project=z=>({z,u:630/(7+z-g.dist),x:525,y:260+1900/(7+z-g.dist)});
const paint=()=>cinema.contact(ctx,g,art,525,526,163,115,true,[],true);
paint();assert.equal(draws.length,2);
const first=allocations;
for(let j=0;j<25;j++)paint();
assert.equal(allocations,first);assert.equal(draws[0][0],draws[2][0]);
const patch=draws[1][0].pixels;
assert.ok(patch.data[(patch.width*32+96)*4+3]>180);assert.equal(patch.data[3],0);
const flow=(scale=1)=>{strokes.length=0;cinema.speed(ctx,g,1050,670,565,260,.85,.36,scale,1);return [...strokes]};
const rays=flow();
assert.equal(rays.length,26);assert.deepEqual(flow(),rays);
assert.equal(flow(.65).length,14);
g.dist++;assert.notDeepEqual(flow(),rays);g.dist--;
assert.ok(rays.every(p=>p.every(Number.isFinite)&&p[2]>=0&&p[2]<.32));
for(const wet of [0,1]){
 prefs.rain=wet;
 for(const night of [false,true]){
   g.night=night;const a=project(212),b=project(214);
   const road=()=>cinema.pavement(ctx,g,a,b,1050,670,0,0,1);
   draws.length=0;road();const light=draws.find(([t])=>t.height===208);
   assert.equal(!!light,night||!!wet);
   if(light){
     g.damage={total:51};draws.length=0;road();
     assert.ok(draws.find(([t])=>t.height===208)[2]<light[2]);g.damage=null
   }
   cinema.studs(ctx,g,a,project,g.half-.49,true,1);
   const scene=new T.Scene(),road3=rushRoad.build(T,g,scene);
   road3.update(g,rushRoad.local(g).pos,175);
   const mesh=scene.children[0];
   assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
   assert.equal(!!mesh.material.roughnessMap,!!wet);
   const lamp=scene.getObjectByName('Road low beams');
   assert.equal(!!lamp,!!wet||night);
   if(lamp){
     const base=allocations,pose=rushRoad.local(g).pos;
     const {position,color,uv}=lamp.geometry.attributes;
     assert.equal(color.itemSize,4);
     const original=position.getX(20);
     road3.update(g,pose,175,.08,.38,.9);
     assert.equal(allocations,base);assert.ok(position.getX(20)>original);
     assert.ok(Math.abs(color.getW(20)-.38)<.001);
     assert.ok(Math.abs(color.getW(22)-.9)<.001);
     // Clip to the actual slab, even at full lock against the barrier.
     for(const aim of [-.54,.54]){
       road3.update(g,pose,175,aim);
       assert.ok(position.array.every(Number.isFinite));assert.ok(uv.array.every(v=>v>=0&&v<=1));
       for(let i=0;i<position.count;i++){
         const p=pose(g.dist-position.getZ(i));
         assert.ok(Math.abs(p.x-position.getX(i))<=g.half+.0001);
         assert.ok(Math.abs(p.y+.022-position.getY(i))<.0001)
       }
     }
     assert.equal(allocations,base)
   }
   if(wet){
     const px=mesh.material.roughnessMap.image.pixels;
     assert.equal(px.width,256);assert.notEqual(px.data[1],px.data[41])
   }
 }
}
const rain=()=>{drawWetRoad(ctx,1050,670,g,project,260,7);drawMonsoon(ctx,1050,670,g,260,false)};
draws.length=0;rain();const initial=allocations;
const paused=draws.map(x=>x.slice(1));
draws.length=0;rain();assert.deepEqual(draws.map(x=>x.slice(1)),paused);
for(let j=0;j<40;j++){g.dist+=.02;rain()}
assert.equal(allocations,initial);
assert.equal(ctx.globalAlpha,1);
console.log('PASS road-clipped per-lamp lighting, bend-aligned speed cues, damped headlamps, fixed wheel occlusion, moving studs, bounded reflection caches, paused rain and WebGL road geometry and material')
// Run the actual WebGL scene builder with Three's geometry, lights and
// materials. Stub only the graphics device and unrelated game services.
let rendered;
class TestDriver{
  constructor(){this.shadowMap={};this.debug={}}
  setClearColor(){}
  setSize(w,h){Object.assign(track,{width:w,height:h})}
  render(scene,camera){
    assert.ok(camera.projectionMatrix.elements.every(Number.isFinite));
    scene.updateMatrixWorld();
    scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
    rendered=scene
  }
}
const track=canvas(),sky=canvas();
track.addEventListener=()=>{};
Object.assign(screen,{dataset:{},style:{}});
document.getElementById=id=>id==='track3d'?track:sky;
const draw=Function('THREE','document','Image','prefs','art','rushFeel',src+'\n;\n'+read('webgl')+`
 const window={},innerWidth=1050,visualStyle='3d';
 const cityScape={clear(){}},collisionDamage={cameraJolt:()=>0,sparks(){}};
 const rushCar={build:()=>({root:new THREE.Group(),update(){}})},roadCars3D={};
 function visibleItems(){return []}
 function lighting(){return 'day'}
 function drawHorizon(){}
 function themeAt(g,z){return g.route.theme}
 W=1050;H=670;raster=1;
 exposure={warm:art,contact:art,red:art};
 return roadWorld`)({...T,WebGLRenderer:TestDriver},document,class Image{},prefs,art,{
  lamp:(g,s)=>s===1?.96:.48,lens:()=>({gain:1,heave:0,pan:0,zoom:0,pitch:0}),tyre(){}
 });
Object.assign(g,{brake:true,bump:0,flash:0,vx:0,cityWeather:{code:45}});
prefs.carLook='detail';
for(const wet of [0,1]){
 prefs.rain=wet;
 for(const night of [true,false]){
  g.night=night;g.time+=.2;
  assert.ok(draw.draw(g));
  assert.equal(screen.dataset.renderer,'webgl2');
  assert.equal(rendered.fog.density,.016);
  const glow=rendered.getObjectByName('Road low beams');
  assert.equal(!!glow,!!wet||night);
  if(glow)assert.ok(glow.geometry.attributes.color.getW(0)<glow.geometry.attributes.color.getW(2));
  const model=rendered.children.find(m=>m.userData.carLook);
  assert.equal(model.userData.carLook,'detail');
  const original=rendered,allocated=allocations;
  assert.ok(draw.draw(g));assert.equal(rendered,original);assert.equal(allocations,allocated)
 }
}
draw.release();assert.equal(rendered.children.length,0);
console.log('PASS Detailed WebGL scene graph, fog, day/night, rain, lamp response, reuse and release with simulated graphics device');
