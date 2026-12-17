'use strict';
const assert=require('node:assert/strict');
const read=n=>require('node:fs').readFileSync(__dirname+'/../public/'+n+'.js','utf8');
const T=Function(read('three-r180')+';return THREE')();
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
const {root,update}=Function('document',read('a4model')+';return rushCar.build')({createElement:()=>({getContext:()=>ctx})})(T,{id:'a4'});
const scene=new T.Scene();scene.add(root);scene.environment=new T.Texture();
let left,right;
for(const name of ['Pearl lacquer','Heated glass','Privacy glass','Polished aluminium']){
  const material=root.getObjectByName(name).material;
  const shader={...T.ShaderLib.physical,uniforms:{}};
  material.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/rushPoint = position/);
  assert.match(shader.fragmentShader,/glow.rgb/);
  if(left)assert.equal(left,shader.uniforms.rushLeft.value);
  left=shader.uniforms.rushLeft.value;right=shader.uniforms.rushRight.value;
}
const t={x:-3,z:104,brake:true},g={night:true,x:0,dist:100,traffic:[t]};
update(g);assert(left.x>left.y*10&&left.w<0&&right.x===0);
const power=left.x;g.wetness=1;update(g);assert(left.x>power);
t.z=95;t.x=3;update(g);assert(right.z>right.x&&right.w>0&&left.x===0);
t.hidden=true;update(g);assert.equal(right.z,0);
g.roam={x:10,z:10,a:Math.PI/2,fleet:[{x:13,z:7,type:'cab'}]};
update(g);assert(left.x>left.y&&left.y>left.z&&left.w<0&&right.x===0);
g.roam.fleet=[];update(g);assert.equal(left.length(),0);
console.log('PASS moving paint and glass reflections, rain, rear lamps, district rotation, culled traffic');
