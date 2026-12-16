'use strict';
const fs=require('fs'),assert=require('assert/strict');
const prefix=fs.existsSync('public/data.js')?'public/':'';
const code=['data','routes','adaptive','conditions','weekend'].map(k=>fs.readFileSync(prefix+k+'.js','utf8')).join('\n;\n');
let now;
class Clock extends Date{
 constructor(...a){super(...(a.length?a:[now]))}
 static now(){return now}
}
const prefs={hour:-1,light:'clock',clockZone:'device'};
const {passChain,routeCheck,niceRoad,runRoute,routes,lighting,localClock,course}=Function('document','Date','prefs',code+';return {passChain,routeCheck,niceRoad,runRoute,routes,lighting,localClock,course}')({addEventListener(){}},Clock,prefs);
for(const [hour,sky] of [[10,'day'],[17,'dusk'],[22,'night']]){
 now=new Date(2026,11,15,hour,32).getTime();
 assert.equal(lighting(),sky);assert.equal(localClock(),hour+':32')
}
const base=routes.find(r=>r.id==='nice');
for(const r of routes)if(!r.concept&&r.id!=='square')assert(routeCheck.directions(r).startsWith('https://www.google.com/maps/dir/'));
assert(niceRoad.outline(base).flat().every(Number.isFinite));
for(const reverse of [false,true])for(const long of [true,false])for(const section of [null,{route:base.i,from:1,to:5}]){
 const r=runRoute(base.i,long,section,reverse);assert.equal(r.lanes,3);
 const line=niceRoad.outline(r),url=new URL(routeCheck.directions(r));
 assert(line.flat().every(Number.isFinite));assert.equal(line.length,(r.points.length-1)*32+1);
 assert(url.searchParams.get('origin')===niceRoad.anchors[reverse?r.to:r.from].join(','));
 assert(url.searchParams.get('destination')===niceRoad.anchors[reverse?r.from:r.to].join(','));
 const path=course(r);assert(path.heading.every(Number.isFinite));assert(path.curve.some(x=>Math.abs(x)>.0001));
 for(let j=0;j<r.points.length;j++)for(let n=0;n<2;n++)assert(Math.abs(line[j*32][n]-r.points[j][n+1])<1e-5)
}
const s={passes:0,reds:0,hits:0,inv:1,charge:0};passChain.step(s);
for(const fault of ['hits','reds']){
 s.passes+=2;passChain.step(s);s[fault]++;passChain.step(s);assert.equal(s.chain.count,0)
}
s.passes+=3;passChain.step(s);assert.equal(s.charge,.35);passChain.step(s);assert.equal(s.charge,.35);
s.daily=true;s.passes+=3;passChain.step(s);assert.equal(s.charge,.35);
console.log('PASS device clock, day/dusk/night, directions, 8 NICE route combinations, clean passes and resets');
