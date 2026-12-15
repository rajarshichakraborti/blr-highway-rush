// Rendering must not use the overtake-scoring flag as a camera cutoff.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(process.argv[2]||'.','render.js'),'utf8');
const start=source.indexOf('function visibleItems('),stop=source.indexOf('function drawGate(',start);
assert.ok(start>0&&stop>start);
const visible=Function('widths','worksItems',source.slice(start,stop)+';return visibleItems')({cab:1.94,bus:2.55},()=>{});
const g={dist:350,x:0,car:{width:1.83},blocks:new Map([[2,[]],[3,[]]]),path:{features:[]},holes:[],gates:[]};
for(const type of ['cab','bus'])for(const x of [-3.65,3.65])for(const gap of [-.39,-.41,-1,-2.1,-4.9]){
 const t={x,z:g.dist+gap,type,passed:gap< -2};g.traffic=[t];
 const check=(depth,chase)=>visible(g,345,365,depth,chase).includes(t);
 assert.ok(check(false,true),type+' popped during pass at '+gap);
 assert.ok(check(true,false),type+' missing from 3D pass');
 assert.equal(check(false,false),gap>-.4,'cockpit exclusion');
 t.x=0;
 if(gap<-.4)assert.ok(!check(false,true),'trailing car masks player');
 t.x=x;t.z=344.9;
 assert.ok(!check(false,true),'behind camera');
 assert.equal(t.passed,gap< -2,'rendering must not affect scoring')
}
console.log('PASS adjacent traffic enters and leaves both sides of chase view independently of points');
