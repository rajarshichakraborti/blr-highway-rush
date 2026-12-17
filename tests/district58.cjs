'use strict';
// Reuse the release's real Three graph and validation sink. Only presentation
// is replaced. Exercise cross streets and every labelled stop in both views.
const fs=require('node:fs');
let code=fs.readFileSync(require.resolve('./webgl-scene.cjs'),'utf8');
const start=code.indexOf('for(const route of routes)'),end=code.indexOf('return routes.length');
const scenario=`
for(const [i,id] of ['cooke','kol-saltlake','outer-del'].entries()){
 ri=routes.findIndex(r=>r.id===id);ci=i;const r=runRoute(ri,false),car=cars[ci],stats=specs(car,0);
 prefs.carLook='detail';prefs.light=['day','night','dusk'][i];prefs.rain=i%2;
 g={route:r,car,stats,index:ri,path:course(r),dist:0,traffic:[],time:0,x:0,vx:0,yaw:0,night:isNight(r),v:20,steer:0,brake:false,flash:0,bump:0,sprite:art('a4-r'),sky:art('sky0'),checkpoint:0,hits:0};
 const s=g.roam=roam58.create(i);s.fleet=[{x:3,z:58,type:'bus',v:12,speed:12,heading:0}];
 collisionDamage.setup(g);surfacePlan(g);planSignals(g);prepareWorld(g);
 innerWidth=i===1?390:1360;innerHeight=i===1?844:768;resizeWorld();
 const area=district58.build(THREE,s,g);
 assert.ok(area.models.some(b=>b.kind===['bungalow','stadium','arcade'][i]));
 assert.ok(area.models.some(b=>b.kind==='metro'));
 assert.ok(area.models.every(b=>b.kind==='metro'||!roam58.onRoad(s,b.x,b.z)),'clear lane');
 assert.ok(area.models.every(b=>b.kind==='metro'||s.stops.every(d=>Math.hypot(d.x-b.x,d.z-b.z)>8)),'clear bays');
 assert.ok(area.root.children.some(m=>m.name==='Streetlight pools')===!!(g.night||prefs.rain));
 const paving=area.root.getObjectByName('District shops and paving');
 assert.ok(paving.material.map.image.width===1024&&paving.material.map.image.height===512);
 assert.ok(paving.geometry.attributes.uv.array.every(n=>n>=0&&n<=1),'atlas coordinates');
 const stripes=area.root.getObjectByName('Painted road stripes');
 assert.ok(stripes.isInstancedMesh&&stripes.geometry.index.count===6&&stripes.count>1000);
 const triangles=area.root.children.reduce((n,b)=>n+(b.isInstancedMesh?b.count:1)*b.geometry.index.count/3,0);
 assert.ok(triangles<26000,'static district geometry budget');
 const pos=paving.geometry.attributes.position,norm=paving.geometry.attributes.normal;
 let tops=0;
 for(let k=0;k<pos.count;k+=4){
   if(Math.abs(pos.getY(k)-.16)>.0001)continue;
   assert.ok(norm.getY(k)>.99,'paving faces the camera from above');
   const x=(pos.getX(k)+pos.getX(k+2))/2,z=(pos.getZ(k)+pos.getZ(k+2))/2;
   assert.ok(!roam58.onRoad(s,x,z),'no paving through entrances or streets');
   tops++;
 }
 assert.ok(tops>500,'missing pavement strips');
 console.log(id,triangles,'static triangles across',area.root.children.length,'mesh batches');
 for(let j=0;j<10;j++){
   if(j>0){const d=s.stops[j-1];s.x=d.x;s.z=d.z;s.a=j*1.073}
   g.time+=.2;g.dist+=3;
   for(const view of ['chase','cockpit']){prefs.view=view;frame()}
 }
 roadWorld.release()
}
`;
code=code.slice(0,start)+scenario+code.slice(end,code.indexOf('assert.deepEqual([...styles]'))+
  "assert.equal(frame,60);console.log('PASS free roam district signs, crossroads, car, traffic, daylight, dusk, rain and both views, 60 Three frames')";
code=code.replace("'webgl','rewind'","'webgl','rewind','roam58','district58','cinema56','local54'");
Function('require','process',code)(require,process);
