'use strict';
// A repeatable geometry workload. This inspects the actual Three scene with
// a frustum, NOT a GPU or a measure of frames per second.
const fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync(require.resolve('./webgl-scene.cjs'),'utf8');
const sums={};
let frames=0;
function inspect(T,scene,camera){
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 frames++;
 for(const m of scene.children){
   let name=m.name.split('/')[0].split(' ')[0]||'other';
   if(m.isInstancedMesh)name='instances';
   m.traverseVisible(node=>{
    if(!node.isMesh&&!node.isSprite)return;
    if(node.frustumCulled&&!(node.isSprite?frustum.intersectsSprite(node):frustum.intersectsObject(node)))return;
    const geo=node.geometry;
    const n=Math.min(geo.drawRange.count,geo.index?.count??geo.attributes.position.count)/3*(node.isInstancedMesh?node.count:1);
    const s=sums[name]??={draws:0,triangles:0};
    s.draws+=Array.isArray(node.material)?geo.groups.length:1;s.triangles+=n
   })
 }
}
const setup=code.slice(0,code.indexOf('   assert.ok(camera.projectionMatrix'));
const init=code.slice(code.indexOf('const doc='),code.indexOf('for(const route of routes)'));
const scenario=`
for(const id of ['east','nice','ring-del','kol-saltlake','kol-howrah','bridge']){
 const route=routes.find(r=>r.id===id);ri=route.i;ci=0;
 prefs.carLook='detail';prefs.light=id==='east'||id==='kol-saltlake'?'night':id==='bridge'?'dusk':'day';prefs.rain=Number(id==='kol-saltlake');
 const r=runRoute(ri,false,null,false),car=cars[ci],stats=specs(car,0);
 g={route:r,car,stats,index:ri,path:course(r),dist:0,traffic:[],time:0,x:0,vx:0,yaw:0,night:isNight(r),v:100,steer:0,brake:false,flash:0,bump:0,sprite:art('a4-r'),sky:art('sky0'),checkpoint:0,hits:0,a4Sim:true};
 collisionDamage.setup(g);surfacePlan(g);planSignals(g);prepareWorld(g);
 innerWidth=1280;innerHeight=720;resizeWorld();prefs.view='chase';
 const lanes=r.lanes||3;
 for(let k=0;k<12;k++){
   g.dist=87+k*13;g.time+=.468;
   g.traffic=['cab','auto','bus','bike','thar','creta','cab','truck','auto','bus','scooter','cab','van','auto','bike','school'].map((type,i)=>({x:3.65*(i%lanes-(lanes-1)/2),z:g.dist+9+i*12,type,v:11,speed:11,slot:i,brake:!!(i%3)}));
   frame();
 }
}
roadWorld.release();
`;
const end=code.slice(code.indexOf('const pathClass='),code.indexOf('assert.deepEqual([...styles]'));
globalThis.sceneStats53=inspect;
try{Function('require','process',setup+'globalThis.sceneStats53(T,scene,camera)}}\n'+init+scenario+'\n`);\n'+end)(require,process)}
finally{delete globalThis.sceneStats53}
assert.equal(frames,72);
const total={draws:0,triangles:0};
for(const s of Object.values(sums))for(const k in total){s[k]=Math.round(s[k]/frames*10)/10;total[k]+=s[k]}
assert.ok(total.draws>5&&total.triangles>1000);
console.log('72 chase views · six routes · frustum-visible geometry (excludes shadow passes)');
console.table({...sums,total:{draws:Math.round(total.draws),triangles:Math.round(total.triangles)}});
