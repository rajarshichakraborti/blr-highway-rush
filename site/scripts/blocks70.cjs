'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync(__dirname+'/../public/'+n+'.js','utf8');
const T=Function(src('three-r180')+';return THREE')();
const visible=new Set();
function createElement(){
 const canvas={},noop=()=>{},gradient=()=>({addColorStop:noop});
 const c=new Proxy({canvas,measureText:t=>({width:t.length*8}),
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   createLinearGradient:gradient,createRadialGradient:gradient,
   fillRect(x,y,w,h){if(!x&&!y&&w===96&&h===28)visible.add(this.fillStyle)}},
   {get:(t,k)=>t[k]??noop});
 canvas.getContext=()=>c;return canvas
}
const scene=Function('document',['data','streetscape','facades','cityscape'].map(src).join('\n;\n')+
  ';const lamps=[];let scenery;return {...cityScape,palette:city=>scenery=makeStreetscape(false,city)}')({createElement});
for(const city of ['Bengaluru','Delhi','Kolkata']){
 const palette=scene.palette(city),g={route:{city},night:false,lightAt:'day'};
 for(let i=0;i<3;i++){
   const building=(family)=>scene.make(T,{art:palette[family][i],w:21,z:0},g);
   const house=building('housing'),shop=building('shops');
   const uv=house.geometry.attributes.uv,map=house.material.map.image;
   const x=palette.housing[i].width+30+65,y=[4,7,3][i]*48+24+5;
   let count=0;
   for(let k=0;k<uv.count;k++){
      if(Math.abs(uv.getX(k)*map.width-x)<.05&&Math.abs((1-uv.getY(k))*map.height-y)<.05)count++;
   }
   assert(count>=4);
   const p=shop.geometry.attributes.position;
   let lips=0;
   for(let k=0;k<p.count;k++)if(Math.abs(p.getY(k)-2.16)<.001&&p.getZ(k)>9.7)lips++;
   assert.equal(lips,15);
   assert.equal(shop.geometry,building('shops').geometry);
   assert.equal(shop.children.length,0);
 }
}
for(const colour of ['#13423e','#873c30','#505e69'])assert(visible.has(colour));
console.log('PASS local balcony trim, projected canvas canopies, cached geometry and a single mesh per block');
