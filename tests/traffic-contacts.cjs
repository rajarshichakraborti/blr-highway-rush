'use strict';
// Run node tests/traffic-contacts.cjs [public directory].
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','routes','trafficflow'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
const gameHour=()=>10,sound={tick(){}},collisionDamage={add(g,event){g.damageLog.push(event)}};
let current;
function message(){}
function impact(f){current.v*=f;current.hits++}
eval(source+`
function fixture(type,x=0){
 const g=current={car:cars[0],x,vx:0,dist:0,v:0,time:0,charge:1,route:runRoute(routes.find(r=>r.id==='cooke').i,false),
   damageLog:[],hits:0,passes:0,inv:1,steer:0,yaw:0,path:{features:[]}};
 prepareTraffic(g,'normal');
 const t=g.traffic.find(t=>t.slot===0);
 Object.assign(t,{x,type,merge:null,pullOut:null,rowdy:null,boarding:null,omega:0,speed:0,v:0});
 return {g,t}
}
function advance(g,dt){
 const prev=g.dist;
 g.dist+=g.v*dt/3.6;
 moveTraffic(g,dt);
 assert.ok(g.dist+1e-9>=prev,'time step reversed');
 assert.ok(Math.abs(g.x)<=g.route.lanes*1.825+.175-g.car.width*.5+1e-9);
}
for(const rate of [30,60,100,120])for(const [type,range] of [['bike',2.95],['cab',4.25],['bus',4.25]]){
 const {g,t}=fixture(type);
 g.dist=t.z-range-.01;g.v=260;
 for(let i=0;i<rate;++i){
   g.v+=30/rate;
   advance(g,1/rate);
   assert.ok(t.z-g.dist>=range-1e-8,'passed through '+type);
 }
 assert.equal(g.hits,1);
 assert.equal(g.damageLog.length,1);
 const event=g.damageLog[0];
 assert.equal(event.zone,'front');
 assert.equal(event.kind,'traffic');
 assert.ok(event.loss>0&&event.side>=0&&event.mass>0);
 // Drop back, then catch the same vehicle. Both hits count but the pass does not.
 g.v=0;
 for(let i=0;i<rate/2;i++)advance(g,1/rate);
 assert.ok(!t.contact);
 g.v=150;g.inv=1;
 for(let i=0;i<rate&&g.hits===1;++i)advance(g,1/rate);
 assert.equal(g.hits,2);
 assert.equal(g.damageLog.length,2);
 g.x=-2.5;g.v=150;
 for(let i=0;i<rate&&t.z>g.dist-3;++i)advance(g,1/rate);
 assert.ok(t.passed);
 assert.equal(g.passes,0);
}
for(const dir of [-1,1]){
 const {g,t}=fixture('bus',dir*1.25);
 const clearance=(g.car.width+widths.bus)*.46;
 g.dist=t.z-1;g.x=t.x+dir*(clearance-.09);g.v=15;
 const bound=g.route.lanes*1.825+.175-g.car.width*.5;
 g.x=clamp(g.x,-bound,bound);
 for(let i=0;i<30;++i){
   g.vx=-dir*3;g.x+=g.vx*.01;
   advance(g,.01);
   assert.ok(dir*(g.x-t.x)>=clearance-1e-8,'crossed a side panel');
 }
 assert.equal(g.hits,1);
 assert.equal(g.damageLog.length,1);
 assert.equal(g.damageLog[0].zone,dir>0?'left':'right');
 for(const daily of [false,true]){
   g.daily=daily;g.x=dir*bound;g.vx=dir*4;g.v=100;
   wallImpact(g);
   const event=g.damageLog.at(-1);
   assert.equal(event.zone,dir<0?'left':'right');
   assert.equal(event.kind,dir<0?'kerb':'barrier');
   assert.ok(event.loss>0&&event.side===4);
 }
 assert.equal(g.damageLog.length,3);
}
const {g,t}=fixture('cab');
g.dist=t.z-4.25;g.x=(g.car.width+widths.cab)*.46+.01;g.v=70;
for(let n=0;n<45;++n)advance(g,.01);
assert.equal(g.damageLog.length,0);
assert.equal(g.passes,1);
// A previously hit cab rejoining from the mirror must not snap back to
// its old lane while abreast of a stationary player.
Object.assign(t,{hit:true,deflect:.08,trackX:0,x:.08,v:8});
g.dist=t.z+.45;g.x=0;g.v=0;
for(let n=0;n<20;++n)advance(g,.01);
assert.ok(Math.abs(t.x-g.x)>=(g.car.width+widths.cab)*.46);
assert.equal(g.x,0);
assert.equal(g.damageLog.length,0);
console.log('PASS solid traffic at 30/60/100/120 Hz, sustained and repeat hits, both sides, divider and kerb, clean pass');
`);
