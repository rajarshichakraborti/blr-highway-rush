'use strict';
const assert=require('node:assert/strict');
function context(canvas={}){
  const gradient=()=>({addColorStop(){}});
  return new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})});
}
const doc={createElement(){const el={};el.getContext=()=>context(el);return el}};
const {drawMonsoon}=Function('document',require('node:fs').readFileSync(__dirname+'/../public/monsoon.js','utf8')+';return {drawMonsoon}') (doc);
function frame(w,h,wiper,wetness,phase,cabin=true){
  const result={beads:0,red:0,halos:0,arcs:0};
  const c=context();
  c.arc=(...args)=>{assert(args.slice(0,5).every(Number.isFinite));result.arcs++};
  c.drawImage=(img,...coords)=>{
    assert(coords.every(Number.isFinite));
    if(img.width===16)result.beads+=c.globalAlpha;
    else {result.halos++;if(img.width===96)result.red++}
  };
  drawMonsoon(c,w,h,{night:true,time:15,v:72,dist:0,x:0,traffic:[{x:0,z:5,brake:true}],wiper,wetness,wipeClock:(phase+.155)*(wiper===2?.75:1.55)},h*.42,cabin);
  assert(result.halos<=12);return result;
}
for(const [w,h,n] of [[390,844,1],[1024,640,2]]){
  const slow=frame(w,h,1,1,.42),fast=frame(w,h,2,1,.42),off=frame(w,h,0,1,.42);
  assert.equal(slow.arcs,n*8);assert.equal(off.arcs,0);
  assert(fast.beads<slow.beads&&slow.beads<off.beads);
  assert(frame(w,h,1,.12,.42).beads<slow.beads);
  assert(off.red>0);
  assert.deepEqual(frame(w,h,1,1,.42),slow);
  assert.equal(frame(w,h,1,1,.42,false).arcs,0);
}
console.log('PASS swept rain film, portrait and landscape wipers, brake refraction, deterministic replay and flare budget');
