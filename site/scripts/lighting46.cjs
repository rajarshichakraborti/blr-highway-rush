'use strict';
// Exercise Three buffers and scene reuse. Only the GPU and unrelated car art
// are stubbed, so this runs in the same Node job as the other visual checks.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const T=Function(read('three-r180')+';return THREE')();
let scene,allocations=0;
function canvas(){
 allocations++;
 const node={width:1,height:1,style:{},dataset:{},addEventListener(){}};
 const gradient=()=>({addColorStop(){}});
 const c=new Proxy({canvas:node,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});
 node.getContext=()=>c;
 return node
}
const hud=canvas(),track=canvas(),sky=canvas();
const doc={querySelector:()=>hud,createElement:canvas,getElementById:id=>id==='track3d'?track:sky};
class Driver{
 constructor(){this.debug={};this.shadowMap={}}
 setClearColor(){}
 setSize(w,h){Object.assign(track,{width:w,height:h})}
 render(s){scene=s;s.updateMatrixWorld()}
}
const prefs={rain:true,carLook:'detail'},front=[.24,.94],rear=[.16,.92],items=[];
const app=Function('THREE','document','Image','prefs','front','rear','items',
 ['data','routes','cinema','render','monsoon','roadmesh','webgl'].map(read).join('\n;\n')+`
 const window={},innerWidth=1160,visualStyle='3d';
 const cityScape={clear(){},key:()=>null},collisionDamage={cameraJolt:()=>0,sparks(){}};
 const emptyCar=()=>({root:new THREE.Group(),update(){},frontLevels:front,rearLevels:rear});
 const rushCar={build:emptyCar},roadCars3D={create:emptyCar,length:()=>4,key:()=>1};
 function visibleItems(){return items}
 function lighting(){return 'day'}
 function drawHorizon(){}
 function themeAt(g,z){return g.route.theme}
 W=1160;H=670;raster=1;
 exposure={warm:{},contact:{},red:{}};
 const route=runRoute(routes.find(r=>r.id==='east').i,false);
 const state={route,path:course(route),dist:200,x:0,v:45,vx:0,car:cars[0],brake:true,bump:0,flash:0,
 half:route.lanes*1.825+.49,time:4,steer:0,yaw:0,night:true,traffic:[],cityWeather:{code:45}};
 return {state,draw:roadWorld.draw,release:roadWorld.release,scale:n=>renderScale=n}
`)({...T,WebGLRenderer:Driver},doc,class Image{},prefs,front,rear,items);
const g=app.state;
const school={kind:'school',z:240,start:233,end:247,x:0};
g.streetZones=[{kind:'water',z:218,start:211,end:225,x:-1.825}];
for(let i=0;i<8;i++)items.push({type:'cab',w:1.84,x:i%2?-1.8:1.8,z:208+i*4,opposing:i%2===1});
const art={width:840,height:386};
items.push({banner:true,road:true,art,x:17,z:245,w:18},{restaurant:'Cafe',road:true,art,x:-17,z:225,w:18});
const render=()=>assert.ok(app.draw(g));
render();
const first=scene,allocated=allocations,light=name=>scene.getObjectByName(name);
const road=scene.children.find(o=>o.isInstancedMesh),withoutStripe=road.count;
const pool=light('Standing water'),geo=pool.geometry,pos=geo.attributes.position;
assert.ok(pool.visible&&geo.drawRange.count>0);
assert.equal(pos.getZ(0),-11);assert.equal(pos.getZ(29),-25);
assert.ok(pos.getX(15)-pos.getX(14)>2);
assert.ok(pos.array.every(Number.isFinite));
assert.equal(scene.fog.density,.016);
assert.ok(light('Right low beam').intensity>light('Left low beam').intensity);
const signs=scene.children.filter(o=>o.material?.map?.image===art);
assert.equal(signs.length,2);assert.ok(signs[0].rotation.y*signs[1].rotation.y<0);
const beamCount=()=>scene.children.filter(o=>o.visible&&o.material?.map?.image?.width===64&&o.material?.map?.image?.height===128).length;
assert.equal(beamCount(),6);
const glows=scene.children.filter(o=>o.visible&&o.material?.color?.getHex()===0xff6655);
assert.equal(glows.length,2);assert.ok(glows[0].material.opacity<glows[1].material.opacity);
g.streetZones.push(school);g.cityWeather.code=1;front.reverse();rear.reverse();app.scale(.67);
render();assert.ok(road.count>withoutStripe);assert.equal(beamCount(),2);
assert.ok(light('Right low beam').intensity<light('Left low beam').intensity);
assert.ok(glows[0].material.opacity>glows[1].material.opacity);
assert.ok(scene.fog.density<.016);
app.scale(.82);render();assert.equal(beamCount(),2);
app.scale(1);render();assert.equal(beamCount(),6);
assert.equal(scene,first);assert.equal(allocations,allocated);
prefs.rain=false;render();assert.equal(light('Standing water').visible,false);
g.wetness=.3;render();assert.equal(light('Standing water').visible,true);
app.release();assert.equal(scene.children.length,0);
console.log('PASS independent headlamps and rear reflections, live fog, traffic lighting budget, school markings, road water, restaurant and banner orientation');
