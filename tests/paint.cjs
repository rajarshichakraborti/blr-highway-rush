// Run node tests/paint.cjs [public directory] with Node.js, no browser needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['data','render'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
let depth=0,resizes=0,draws=0,clips=0;
const sky={naturalWidth:1536,naturalHeight:338},glass={},town={},pans=[];
const canvas={width:1,height:1},gradient={addColorStop(){}};
const ctx={canvas,save(){depth++},restore(){assert.ok(--depth>=0)},setTransform(){resizes++},
 createLinearGradient(){return gradient},createRadialGradient(){return gradient},
 drawImage(image,...args){assert.ok(image);assert.ok(args.every(Number.isFinite));draws++;if(image===glass||image===town)pans.push([image,args[0]])},
 beginPath(){},moveTo(){},quadraticCurveTo(){},closePath(){},clip(){clips++},
 translate(){},transform(){},fillRect(){},clearRect(){}};
canvas.getContext=()=>ctx;
const prefs={rain:false};
const env=new Function('document','prefs','glass','town',src+`
 let visualStyle;
 function lighting(){return prefs.light}
 function lastPassed(){return 0}
 for(const light of ['day','night','dusk']){
   horizonTiles.set('glass'+light+false,glass);horizonTiles.set('town'+light+false,town)
 }
 exposure={paint:ctx,red:{},contact:{}};glow={};
 return {cars,rearLamps,bodyLight,contactLight,rearLight,style(s){visualStyle=s}}`)({querySelector:()=>canvas},prefs,glass,town);
assert.equal(env.cars.length,13);
for(const [i,car] of env.cars.entries()){
 const lamps=env.rearLamps[car.sprite||car.id];
 assert.ok(lamps&&lamps[0]<.45&&lamps[0]>.25&&lamps[1]<lamps[2]&&lamps[2]<1,car.id);
 const sprite={naturalWidth:540+i,naturalHeight:390+i};
 const g={car,x:0,vx:.1,steer:.2,dist:12,route:{urban:true,origin:0,i:2,marks:[0,24]},sky,path:{heading:{12:.23}},districts:['glass','town']};
 for(const style of ['classic','cinematic'])for(const light of ['day','dusk','night'])for(const brake of [false,true])for(const rain of [false,true]){
  const night=light==='night';prefs.light=light;prefs.rain=rain;g.night=night;g.brake=brake;
  env.style(style);const old=clips;pans.length=0;g.yaw=0;
  env.contactLight(ctx,g,220,170,lamps[0]);
  env.bodyLight(ctx,g,sprite,220,170);
  if(style==='cinematic'){
   assert.equal(clips,old+1);
   for(const tile of [glass,town])assert.ok(pans.some(([im])=>im===tile));
   const start=pans[0][1];pans.length=0;
   env.bodyLight(ctx,g,sprite,220,170);assert.equal(pans[0][1],start);
   g.yaw=.15;pans.length=0;env.bodyLight(ctx,g,sprite,220,170);
   assert.notEqual(pans[0][1],start)
  }else{assert.equal(clips,old);assert.equal(pans.length,0)}
  if(night||brake)env.rearLight(ctx,g,220,170,.82,lamps);
  assert.equal(canvas.width,sprite.naturalWidth);assert.equal(canvas.height,sprite.naturalHeight);
  assert.equal(resizes,i+1);assert.equal(depth,0)
 }
}
assert.ok(draws>96);
console.log('13 cars × 2 visual styles × 3 lighting presets × braking/coasting × wet/dry, buffer reuse, lamp placement and moving reflections passed.');
