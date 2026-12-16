'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(process.argv[2]||'.',file),'utf8');
const text=[],c={fillRect(){},ellipse(){},moveTo(){},lineTo(){},quadraticCurveTo(){},fill(){},beginPath(){},fillText(str){text.push(str)}};
const {cityLandmarks:land,routes,runRoute}=Function('document',read('routes.js')+'\n'+read('boards.js')+';return {cityLandmarks,routes,runRoute}')({createElement:()=>({getContext:()=>c})});
const all=new Set();let total=0;
for(const r of routes)for(const long of [false,true]){
 const forward=runRoute(r.i,long),reverse=runRoute(r.i,long,null,true);
 const list=route=>land.inRange({route},0,route.length);
 assert.deepEqual(list(forward).map(o=>o.z),list(reverse).map(o=>reverse.length-o.z));
 for(const route of [forward,reverse]){
  const g={route,half:5,night:route.reverse},spots=list(route);
  for(const spot of spots){
   const block=Math.floor(spot.z/120);
   const items=[-1,0,1].flatMap(d=>land.add(g,block+d,[])).filter(it=>it.landmark===spot.name);
   assert.equal(items.length,1);const o=items[0];
   assert.ok(Math.abs(o.x)-o.w/2>g.half&&o.art.height>400&&o.art.width===720);
   assert.equal(o.z,spot.z);all.add(o.landmark);total++;
  }
  if(route.id==='cooke'&&!long&&!route.reverse){
   assert.match(spots[0].name,/THOM.S BAKERY/);assert.equal(spots[0].z,142);
   assert.equal(land.add({...g,service:{stations:[151]}},1,[]).length,0);
   assert.equal(land.add({...g,works:[{start:110,end:210}]},1,[]).length,0);
   assert.equal(list(runRoute(r.i,false,{route:r.i,from:2,to:6})).length,0)
  }
 }
}
assert.equal(all.size,10);
for(const name of all)assert.ok(text.includes(name));
console.log('PASS',total,'landmark placements across both directions and lengths, ten facades, route sections and hazard clearance');
