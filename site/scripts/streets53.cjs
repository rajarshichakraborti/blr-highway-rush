'use strict';
// Real Three.js buffers, with a recorder for atlas work rather than a GPU.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const src=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const T=Function(src('three-r180')+';return THREE')();
let leaves=0;
function createElement(){
 const canvas={},noop=()=>{},gradient=()=>({addColorStop:noop});
 const c=new Proxy({canvas,measureText:t=>({width:t.length*8}),
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   createLinearGradient:gradient,createRadialGradient:gradient,ellipse:()=>leaves++},
   {get:(t,k)=>t[k]??noop});
 canvas.getContext=()=>c;return canvas
}
const scene=Function('document',['data','streetscape','facades','cityscape'].map(src).join('\n;\n')+
  ';const lamps=[];let scenery;return {...cityScape,palette:()=>scenery=makeStreetscape(true,"Bengaluru")}')({createElement});
const palette=scene.palette(),g={route:{city:'Bengaluru'},night:true,lightAt:'night'};
let total=0;
const make=(family,i)=>scene.make(T,{art:palette[family][i],w:family==='trees'?12:22,z:0},g);
for(const family of ['shops','housing','tech','trees','shrubs']){
 for(let i=0;i<(family==='trees'?4:3);i++){
   const a=make(family,i),b=make(family,i);
   assert.equal(a.children.length,0);
   assert.equal(a.geometry,b.geometry);
   assert.equal(a.material,b.material);
   total+=a.geometry.index.count/3;
   if(family==='shops'){
     const t=a.material.map.image,uv=a.geometry.getAttribute('uv');
     let blade=false;
     for(let k=0;k<uv.count;k++){
       if(uv.getX(k)*t.width>710 && (1-uv.getY(k))*t.height>270){blade=true;break}
     }
     assert.ok(blade,'missing projecting storefront sign')
   }
 }
}
assert.ok(total<=10100,'v52 used 11046 triangles for this sample');
const first=make('trees',0),ellipses=leaves;
scene.clear();
const next=make('trees',0);
assert.notEqual(next.material,first.material);
assert.equal(next.material.map.image,first.material.map.image);
assert.equal(ellipses,leaves,'repainted foliage on restart');
console.log('PASS one-mesh street art, shared foliage bitmap, fresh GPU materials, shop sign UVs and',total,'triangles for the sample set')
