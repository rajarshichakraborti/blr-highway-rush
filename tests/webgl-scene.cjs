'use strict';
// Tests use the shipped Three scene graph; a validation sink replaces only
// GPU presentation. Native canvas is optional for higher fidelity local QA.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||'.';
const src=name=>fs.readFileSync(path.join(base,name+'.js'),'utf8');
const T=Function(src('three-r180')+';return THREE')();
const bindings=process.env.REALCANVAS?require('@napi-rs/canvas'):null;
const empty=()=>{};
function canvas(){
 let el;
 if(bindings){
  el=bindings.createCanvas(16,16);
  const raw=el.getContext.bind(el);
  el.getContext=(t)=>t==='webgl2'?{}:raw('2d')
 }else{
  el={width:1,height:1};
  const c=new Proxy({canvas:el,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   measureText:s=>({width:String(s).length*12}),createLinearGradient:()=>({addColorStop:empty}),
   createRadialGradient:()=>({addColorStop:empty}),createPattern:()=>({setTransform:empty})
  },{get:(t,p)=>t[p]??empty});
  el.getContext=()=>c
 }
 return Object.assign(el,{dataset:{},style:{},events:{},addEventListener(k,fn){this.events[k]=fn}})
}
const canvases={};
const query=s=>canvases[s]??=canvas();
const artwork=new Set(), styles=new Set();
let framed=0,frame=0,calls=0,cast=0,verges=0,orbits=0;const scenes=new Set();
class Sink{
 constructor({canvas}){this.canvas=canvas;this.shadowMap={};this.debug={}}
 setSize(w,h){this.canvas.width=w;this.canvas.height=h}
 setClearColor(){}
 dispose(){}
 render(scene,camera){
   scene.updateMatrixWorld();camera.updateMatrixWorld();frame++;scenes.add(scene.uuid);
   assert.ok(camera.projectionMatrix.elements.every(Number.isFinite),'finite projection');
   let count=0;
   // Project the body, including the real tail overhang. Avoid a tiny model
   // in the distance, cropped tail lamps or a roof that hides the road.
   const car=scene.children.find(m=>m.name.startsWith('Rush • '));
   if(car?.visible&&camera.view?.enabled){
     styles.add(car.userData.carLook);
     const panel=(()=>{let panel;car.traverse(m=>{if(m.material?.name==='Original rear finish')panel=m});return panel})();
     if(car.userData.carLook==='original'){
       assert.ok(panel?.material.map.image?.naturalWidth,'missing car artwork '+car.name);
       const uv=panel.geometry.getAttribute('uv');
       assert.ok(uv.count>1000&&uv.array.every(x=>Number.isFinite(x)&&x>=0&&x<=1),'mapped rear finish');
       artwork.add(car.userData.carId)
     }else assert.ok(!panel,'appearance leaked between styles');
     const bounds=new T.Box3().setFromObject(car,true);
     const low=new T.Vector3(bounds.min.x,bounds.min.y,bounds.max.z).project(camera);
     const high=new T.Vector3(bounds.max.x,bounds.max.y,bounds.max.z).project(camera);
     const fraction=(high.x-low.x)/2;
     assert.ok(fraction>(camera.aspect<1?.38:.19)&&fraction<.83,car.name+' framing '+fraction);
     assert.ok(low.y>-.89&&low.y<-.33&&high.y<.3,car.name+' vertical framing');
     assert.ok(bounds.min.y>-.08&&bounds.min.y<.06,car.name+' at road height '+bounds.min.y);
     assert.ok(Number.isFinite(scene.environmentRotation.y));
     framed++
   }
   if(camera.view&&!camera.view.enabled){
     orbits++;assert.ok(Math.abs(camera.position.length()-6.4)<1,'orbit radius')
   }
   scene.traverseVisible(m=>{
     assert.ok(m.matrixWorld.elements.every(Number.isFinite),m.name+' transforms');
     if(m.isInstancedMesh){
       assert.ok(m.count<=m.instanceMatrix.count);
       const a=m.instanceMatrix.array;
       for(let k=0;k<m.count*16;k+=16){
         if(Math.hypot(a[k],a[k+1],a[k+2])>66){
           // Sloped or curving road segments must never roll a verge over the lanes.
           verges++;
           assert.equal(a[k+1],0,'banked verge');
           assert.equal(a[k+2],0,'rotated verge');
           assert.ok(a[k]>0&&a[k+5]>0&&a[k+10]>0,'inverted surface');
         }
       }
       assert.ok(m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite))
     }
     if(m.isMesh){count++;if(m.castShadow)cast++}
   });
   assert.ok(count>10,'3D scene is empty');
   calls=Math.max(calls,count);
   if(globalThis.inspectScene)globalThis.inspectScene(scene,camera,canvases,frame)
 }
}
const doc={addEventListener:empty,createElement:canvas,querySelector:query,getElementById:id=>query('#'+id)};
const scripts=['data','damage','routes','traffic','trafficflow','streetscape','maps','cockpit','cinema','damageart','bare3d','carprofile','coachwork','facades','street3d','render','drive','rival','tuning','handling','adaptive','conditions','missions','cityart','hazards','works','crossings','boards','food','instruments','service','pursuit','jam','monsoon','original','a4model','cityscape','roadcars','roadmesh','webgl','rewind'];
const run=Function('THREE','document','Path2D','Image','assert',`
const prefs={view:'chase',light:'dusk',density:'light',drive:1,hour:-1,tuner:'catalogue',rain:0,opponent:'club',bots:3};
const storage={get:(k,d)=>d,set:()=>{}},$=document.querySelector,window={addEventListener:()=>{},devicePixelRatio:1,location:new URL('https://game.test/')};
const navigator={onLine:false},fetch=undefined,location=window.location;
let visualStyle='3d',mode='drive',ci=0,ri=0,tune=0,innerWidth=1280,innerHeight=720,g;
const art=()=>{const a=document.createElement('canvas');a.width=300;a.height=220;a.naturalWidth=300;a.naturalHeight=220;return a};
`+scripts.map(src).join('\n;\n')+`
cityPosts.refresh=()=>{};
function frame(){
 drawFrame(g);assert.equal(world.dataset.renderer,'webgl2','renderer fell back on '+g.route.id);
}
for(const route of routes){
 ri=route.i;ci=ri%cars.length;
 prefs.carLook=ri<cars.length?'original':ri%2?'legacy':'detail';
 prefs.light=['day','dusk','night'][ri%3];prefs.rain=Number(ri%4===0);
 const r=runRoute(ri,false,null,ri%2===1),car=cars[ci],stats=specs(car,0);
 g={route:r,car,stats,index:ri,path:course(r),dist:0,traffic:[],time:0,x:0,vx:0,yaw:0,night:isNight(r),v:0,steer:0,brake:false,flash:0,bump:0,sprite:art((car.sprite||car.id)+'-r'),sky:art('sky0'),checkpoint:0,hits:0};
 collisionDamage.setup(g);surfacePlan(g);planSignals(g);prepareWorld(g);
 innerWidth=ri%2?390:1360;innerHeight=ri%2?844:768;resizeWorld();
 prefs.view='chase';frame();
 g.traffic=Object.keys(widths).map((type,k)=>({x:3.5*(k%3-1),z:11+12*k,type,speed:4,v:4,damage:{rear:44,total:38}}));
 g.v=104;g.time=.17;g.steer=-.72;g.yaw=-.12;g.brake=true;g.damage.rear=52;g.damage.total=40;frame();driveMemory.step(g);
 g.traffic=[];g.v=54;g.brake=false;
 for(const z of [r.length*.27,r.length*.84,...g.path.features.slice(0,3).map(f=>Math.max(f.mid-23,0))]){
  g.dist=z;g.time+=.25;g.checkpoint=lastPassed(r.marks,z);frame()
 }
 g.dist=Math.min(350,r.length-30);g.time+=.64;
 for(const yaw of [325,90,145]){
  g.photo={gl:true,yaw,elevation:yaw===90?.45:.19,zoom:yaw===145?1.8:1};frame()
 }
 const snapshot=driveMemory.at(g,1);
 assert.ok(snapshot.dist<g.dist);assert.equal(snapshot.blocks,g.blocks);
 drawFrame(snapshot);assert.equal(world.dataset.renderer,'webgl2');
 delete g.photo;
 g.dist=r.length-8;g.time+=.64;frame();
}
const before=g.dist;
const events=document.getElementById('track3d').events;
events.webglcontextlost({preventDefault(){}});
drawFrame(g);
assert.ok(roadWorld.unavailable());assert.equal(world.dataset.renderer,'classic');
assert.equal(g.dist,before);
events.webglcontextrestored();
frame();assert.equal(g.dist,before);assert.ok(!roadWorld.unavailable());
visualStyle='standard';drawFrame(g);assert.equal(world.dataset.renderer,'standard');
assert.equal(g.dist,before);roadWorld.release();
return routes.length
`);
const pathClass=bindings?.Path2D||class{constructor(){return new Proxy({},{get:()=>empty})}};
const number=run({...T,WebGLRenderer:Sink},doc,pathClass,class{},assert);
assert.deepEqual([...styles].sort(),['detail','legacy','original']);
assert.equal(artwork.size,15,'exercise all garage choices');
assert.ok(framed>=number*4);assert.ok(cast>0&&verges>5000);assert.equal(orbits,number*4);assert.equal(scenes.size,number+1);
console.log('PASS',number,'routes,',frame,'scene frames. Peak visible meshes',calls,'(GPU presentation stubbed)');
