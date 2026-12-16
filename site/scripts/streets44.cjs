'use strict';
// Exercise the shipped vertex buffers, material atlas bounds and instancing budget.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const src=f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8');
const T=Function(src('three-r180')+';return THREE')();
const native=process.env.REALCANVAS?require('@napi-rs/canvas'):null;
const noop=()=>{};
function canvas(){
 if(native)return native.createCanvas(1,1);
 const el={},gradient=()=>({addColorStop:noop});
 const c=new Proxy({canvas:el,createLinearGradient:gradient,createRadialGradient:gradient,
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   measureText:s=>({width:s.length*11})},{get:(o,k)=>o[k]??noop});
 el.getContext=()=>c;return el
}
const api=Function('document',['data','streetscape','facades','cityscape'].map(src).join('\n;\n')+
  ';const lamps=[];let scenery;return {...cityScape,palette:(city,night)=>scenery=makeStreetscape(night,city)}')({createElement:canvas});
const cities=['Kolkata','Delhi','Bengaluru'],trims=new Set(),walls=new Set(),pixels=new Set();
let max=0,n=0;
for(const city of cities){
 for(const deck of [7.35,10.5])for(const elev of [-2,0,8]){
   const blocks=[];
   api.pier((b,p,x,y,z,w,h,d,col)=>b.push({x,y,z,w,h,d,col}),blocks,{elev},6,deck,city);
   assert.equal(blocks.length,12);trims.add(blocks[4].col);
   for(const {x,y,z,w,h,d} of blocks){
     assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
     if(y-h/2<5)assert.ok(w<=1.25,'pier extends into a lane');
     assert.ok(y+h/2<deck)
   }
 }
 for(const light of ['day','night','dusk']){
   const g={route:{city},lightAt:light,night:light==='night'};
   const art=api.palette(city,g.night);
   for(const type of ['housing','shops','tech','facades']){
     for(let i=0;i<(type==='tech'?4:3);i++)for(const w of [16,21,32]){
       const o={art:art[type][i%3],w,z:i===3?60:0};
       const mesh=api.make(T,o,g),copy=api.make(T,o,g);
       assert.equal(mesh.geometry,copy.geometry);assert.equal(mesh.material,copy.material);
       assert.equal(mesh.children.length,0);assert.ok(mesh.isMesh&&mesh.castShadow);
       const geo=mesh.geometry,atlas=mesh.material.map.image;
       const triangles=geo.index.count/3;
       max=Math.max(max,triangles);n++;
       assert.ok(triangles<1700,'geometry budget '+mesh.name);
       assert.ok(atlas.width<1024&&atlas.height<768);
       for(const a of ['position','normal','color','uv'])
         assert.ok(geo.getAttribute(a).array.every(Number.isFinite),a);
       assert.ok(geo.getAttribute('uv').array.every(x=>x>=0&&x<=1),'atlas spill '+mesh.name);
       if(type==='housing'&&i===0&&w===16&&light==='day'){
         walls.add(mesh.material);
         if(native){
           const data=atlas.getContext('2d').getImageData(o.art.width+30,0,256,192).data;
           pixels.add(require('node:crypto').createHash('sha256').update(data).digest('hex'))
         }
       }
     }
   }
 }
}
assert.equal(walls.size,cities.length);assert.equal(trims.size,cities.length);
if(native)assert.equal(pixels.size,cities.length);
assert.ok(src('roadmesh').includes('cityScape.pier('));
console.log('PASS',n,'building variants, max',max,'triangles per single mesh, three cities, pier clearance and atlas bounds');
