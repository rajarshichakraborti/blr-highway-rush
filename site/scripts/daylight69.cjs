'use strict';
const assert=require('node:assert/strict');
const src=n=>require('node:fs').readFileSync(__dirname+'/../public/'+n+'.js','utf8');
const T=Function(src('three-r180')+';return THREE')();
const light=Function(src('webgl').split('const roadWorld=')[0]+';return daylight69')();
function init(hour,reverse=false){
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff2de,2.35),rim=new T.DirectionalLight(0xfff1df,.82);
 const ao={},body={},driver={toneMappingExposure:1.14};
 const g={route:{reverse},cityWeather:{sunrise:'2026-06-11T05:01',sunset:'2026-06-11T18:30',cloud:0}};
 const frame=light(g,true,false,hour,scene,sun,rim,ao,body,driver);frame(0,false);
 return {sun,rim,ao,body,scene,g,frame,driver};
}
const {sun,g,frame,ao,driver}=init(7),base=sun.position.clone(),strength=sun.shadow.intensity;
assert(base.x>0&&init(17).sun.position.x<0);
assert(base.y<init(12).sun.position.y);
assert(Math.abs(base.x+init(7,true).sun.position.x)<1e-6);
frame(Math.PI,false);assert(Math.abs(base.x+sun.position.x)<1e-6);
g.cityWeather.cloud=95;frame(0,false);
assert(sun.shadow.intensity<strength&&ao.opacity<.92&&sun.intensity<2.35);
g.tunnel56=1;frame(0,true);assert(sun.intensity<.4&&driver.toneMappingExposure>1.25);
g.tunnel56=0;g.cityWeather.cloud=0;frame(0,false);
assert(sun.position.equals(base));assert.equal(sun.intensity,2.35);assert.equal(sun.shadow.intensity,strength);
console.log('PASS sun travel, reverse routes, district rotation, cloud diffusion, tunnel lighting, exposure recovery');
