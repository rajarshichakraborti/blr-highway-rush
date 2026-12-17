'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const text=fs.readFileSync('public/pace53.js','utf8');
const el={dataset:{}},storage=new Map();
const pace=Function('window','document','storage','presets',text+';return framePace')(
 {location:{search:'?fps=1'}},{getElementById:id=>id==='pace53'?el:null},storage,()=>'<button/>');
let g={},scale=1,t=0;
function frames(n,rate){
 for(let i=0;i<n;i++)scale=pace.sample(g,t+=1000/rate,scale)
}
function start(){pace.resume(g);pace.sample(g,t,scale)}
start();
assert.equal(el.hidden,false);
assert.equal(pace.read(g),null);assert.equal(pace.summary(g),'');
frames(600,60);assert.equal(scale,1);
assert.ok(Math.abs(pace.read(g).average-60)<.001);
assert.equal(pace.read(g).p95,17);
assert.equal(el.textContent,'60.0 avg FPS');
const before=pace.read(g);
t+=1e5;start();assert.deepEqual(pace.read(g),before);
frames(300,30);assert.ok(Math.abs(pace.read(g).average-45)<.001);
assert.equal(pace.read(g).p95,34);assert.equal(scale,.64);
assert.match(pace.summary(g),/45.0 avg FPS/);
frames(240,60);assert.equal(scale,.64);
frames(2000,60);assert.equal(scale,1);
g={};start();frames(582,58.2);assert.equal(scale,1);assert.match(pace.summary(g),/58.2 avg FPS/);
frames(1,2);frames(61,60);assert.equal(scale,1);
g={};start();frames(108,54);assert.ok(scale<1);
pace.set('off',g);assert.ok(el.hidden);assert.equal(storage.get('fps53'),false);
assert.match(pace.settings(),/Frame rate/);
console.log('PASS drive-only elapsed-time FPS, percentiles, slow-frame budget, recovery and visibility');
