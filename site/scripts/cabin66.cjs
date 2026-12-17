'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('public/cockpit.js','utf8');
const events=[],labels=[],colours=[],moves=[];
const ctx=()=>{let c;const gradient=()=>({addColorStop(){}});
 c=new Proxy({canvas:{},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:gradient,createRadialGradient:gradient,
  fillText:t=>labels.push(t),translate:(x,y)=>moves.push([x,y]),fill:()=>colours.push(c.fillStyle),
  save:()=>events.push(1),restore:()=>assert.ok(events.pop())},{get:(o,k)=>o[k]??(()=>{})});
 return c};
const path=class{constructor(){return new Proxy({},{get:()=>()=>{}})}};
const cabin=Function('document','Path2D','prefs',source+';return drawCockpit')({createElement:()=>({getContext:()=>ctx()})},path,{drive:1,rain:0});
const g={car:{id:'a4'},dist:10,x:0,v:15,time:1,steer:.2,route:{lanes:3,stops:['A','B'],marks:[0,110],name:'Salt Lake'},
 motorState:{rpm:4900,change:4800,rev:.85,gear:1,heat:.2},roam:{x:3,z:7,a:0,goal:0,stops:[{name:'Chai & rolls'}],path:[{x:3,z:7},{x:3,z:-43}],fleet:[{x:3,z:11,type:'bus'}]}};
cabin(ctx(),1360,768,g);
assert.ok(labels.includes('Chai & rolls')&&labels.includes('50 m'));
assert.ok(colours.includes('#ff4338'));g.roam.reverse=true;
for(const id of ['a4','macan']){
 g.car.id=id;labels.length=0;colours.length=0;moves.length=0;
 cabin(ctx(),390,844,g);assert.ok(moves.some(([x,y])=>Math.abs(x-390/844*500)<.01&&y===125));
 assert.ok(labels.includes('R'));assert.ok(colours.includes('#ff4338'));
 g.roam.fleet[0].z=2;colours.length=0;cabin(ctx(),390,844,g);assert.ok(!colours.includes('#ff4338'));g.roam.fleet[0].z=11;
}
assert.equal(events.length,0);
console.log('PASS live shift lamps, portrait mirror, district route, reverse readout and rear parking proximity');
