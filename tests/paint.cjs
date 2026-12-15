// Run node tests/paint.cjs [public directory] with Node.js, no browser needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['data','render'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
let depth=0,resizes=0,draws=0;
const canvas={width:1,height:1},gradient={addColorStop(){}};
const ctx={canvas,save(){depth++},restore(){assert.ok(--depth>=0)},setTransform(){resizes++},
 createLinearGradient(){return gradient},createRadialGradient(){return gradient},
 drawImage(image,...args){assert.ok(image);assert.ok(args.every(Number.isFinite));draws++},
 translate(){},transform(){},fillRect(){},clearRect(){}};
canvas.getContext=()=>ctx;
const prefs={rain:false};
const env=new Function('document','prefs',src+`
 exposure={paint:ctx,red:{},contact:{}};glow={};
 return {cars,rearLamps,bodyLight,contactLight,rearLight}`)({querySelector:()=>canvas},prefs);
assert.equal(env.cars.length,12);
for(const [i,car] of env.cars.entries()){
 const lamps=env.rearLamps[car.sprite||car.id];
 assert.ok(lamps&&lamps[0]<.45&&lamps[0]>.25&&lamps[1]<lamps[2]&&lamps[2]<1,car.id);
 const sprite={naturalWidth:540+i,naturalHeight:390+i};
 const g={car,x:0,vx:.1,steer:.2,dist:12,route:{urban:true}};
 for(const night of [false,true])for(const brake of [false,true])for(const rain of [false,true]){
  prefs.rain=rain;g.night=night;g.brake=brake;
  env.contactLight(ctx,g,220,170,lamps[0]);
  env.bodyLight(ctx,g,sprite,220,170);
  if(night||brake)env.rearLight(ctx,g,220,170,.82,lamps);
  assert.equal(canvas.width,sprite.naturalWidth);assert.equal(canvas.height,sprite.naturalHeight);
  assert.equal(resizes,i+1);assert.equal(depth,0)
 }
}
assert.ok(draws>96);
console.log('12 cars × day/night × braking/coasting × wet/dry, buffer reuse and lamp placement passed.');
