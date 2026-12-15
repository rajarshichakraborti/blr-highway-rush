'use strict';
// node tests/other-damage.cjs [public directory]
const fs=require('node:fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
  .replace('lastPassed,recordKey','moveRival,trafficRange,collisionDamage,lastPassed,recordKey')
  .replace('function prepareWorld()','const ghostTape={step:g=>g.replayed=true};function prepareWorld()');
const {createBrowser}=new Function('require',harness+';return {createBrowser}')(require);
function setup(n=0,traffic='normal'){
  const b=createBrowser(),a=b.a;
  a.prefs.opponent=n?'pro':'solo';a.prefs.bots=n;
  a.setup(0,a.routes.find(r=>r.id==='east').i,0,1,traffic);b.startLine();
  const g=a.state;
  Object.assign(g,{x:0,vx:0,dist:0,v:160,inv:1});
  const t=g.traffic.find(t=>t.slot===0);
  if(t)Object.assign(t,{type:'cab',x:0,merge:null,pullOut:null,boarding:null,rowdy:null,v:0,speed:0,omega:0});
  return {a,g,t,o:g.rival,extra:g.extraRivals?.[0]}
}
function tick(a,g,dt){
  const prev=g.dist;
  g.dist+=g.v*dt/3.6;
  a.moveTraffic(g,dt);a.moveRival(g,dt,prev);
  assert.ok(g.dist>=prev-1e-7,'odometer reversed')
}
function clean(a,o,t){
  const w=t.rival?(o.car.width+t.car.width)/2:(o.car.width+a.widths[t.type])*.46;
  assert.ok(Math.abs(o.x-t.x)>=w-1e-6||Math.abs((o.z??o.dist)-t.z)>=a.trafficRange(t.type)-1e-6,
    'body overlap: '+(o.car?.id||'player')+' vs '+(t.type||t.car.id))
}
for(const hz of [30,60,100,120])for(const [type,range] of [['bike',3.225],['cab',4.35],['truck',5.9],['school',6.5],['bus',7.4]]){
  const {a,g,t}=setup();t.type=type;
  assert.equal(a.trafficRange(type),range);
  g.dist=t.z-range-.01;g.v=255;
  tick(a,g,1/hz);
  assert.ok(g.damage.front>0&&t.damage.rear>0&&t.damage.front===0);
  const wear=t.damage.total;
  for(let j=0;j<hz;j++){
    g.v+=15/hz;tick(a,g,1/hz);
    clean(a,g,t);assert.ok(t.z>g.dist)
  }
  assert.equal(g.hits,1);assert.equal(t.damage.total,wear);
  assert.ok(g.traffic.every(u=>u===t||!u.damage),'shared wear on untouched cars')
}
for(const sign of [-1,1]){
  const {a,g,t}=setup();
  // Side panels remain solid even after a vehicle drops out of the
  // forward view and the pass counter has advanced.
  g.dist=t.z+2.3;t.passed=true;
  g.x=sign*((g.car.width+a.widths[t.type])*.46+.005);g.vx=-sign*4;
  g.x+=g.vx*.01;tick(a,g,.01);clean(a,g,t);
  assert.ok(t.damage[sign>0?'right':'left']>0);
  assert.ok(g.damage[sign>0?'left':'right']>0)
}
{
  const {a,g,t}=setup();
  g.dist=t.z+18;g.v=0;t.passed=true;t.v=12;
  for(let j=0;j<400;j++){
    tick(a,g,.01);clean(a,g,t);assert.equal(t.x,0);assert.equal(t.type,'cab')
  }
  assert.ok(t.z<g.dist&&t.speed<.1);assert.equal(g.hits,0)
}
for(const sign of [-1,1]){
  const {a,g,o}=setup(1,'empty');
  g.dist=110;g.v=sign>0?180:40;
  Object.assign(o,{z:g.dist+sign*4.65,x:0,lane:0,v:sign>0?40:180});
  tick(a,g,.01);clean(a,g,o);
  assert.ok(o.damage[sign>0?'rear':'front']>0);
  assert.ok(g.damage[sign>0?'front':'rear']>0);
  assert.ok(a.collisionDamage.speed(o)<1&&!o.car.damage);
  const otherWear=o.damage.total;
  g.pursuit={type:'thar'};
  a.collisionDamage.add(g,{zone:'right',loss:4,side:2,mass:1850,kind:'thar'});
  assert.ok(g.pursuit.damage.left>0&&g.pursuit.damage.right===0);
  assert.equal(o.damage.total,otherWear,'a different encounter changed this rival')
}
for(const hz of [30,60,100,120])for(const road of [true,false]){
  const {a,g,o,extra,t}=setup(2,road?'normal':'empty'),lead=road?t:extra;
  g.v=0;g.x=3.65;
  if(!road)Object.assign(lead,{z:80,x:0,lane:0,v:10});
  else Object.assign(extra,{x:-3.65,lane:-3.65,z:170});
  Object.assign(o,{z:lead.z-a.trafficRange(lead.type)-.01,x:0,lane:0,v:215});
  tick(a,g,1/hz);clean(a,o,lead);
  assert.ok(o.damage.front>0&&lead.damage.rear>0);
  const wear=lead.damage.total;
  for(let j=0;j<hz;j++){
    tick(a,g,1/hz);clean(a,o,lead)
  }
  assert.equal(lead.damage.total,wear);
  assert.equal(g.hits,0);assert.equal(g.damage.total,0);
  assert.ok(!lead.hit,'an AI collision must not disqualify the player’s overtake')
}
{
  // A stopped cab, a competitor just behind it and the player arriving
  // at race speed. The second impact happens in the same simulation tick.
  const {a,g,o,t}=setup(1);
  Object.assign(o,{z:t.z-a.trafficRange(t.type),x:0,lane:0,v:0});
  g.dist=o.z-4.8;g.v=200;
  tick(a,g,1/30);
  clean(a,g,o);clean(a,o,t);
  assert.equal(g.hits,1);
  assert.ok(g.damage.front>0&&o.damage.rear>0&&o.damage.front>0&&t.damage.rear>0);
  assert.ok(g.v<=o.v&&o.v<=t.speed*3.6)
}
for(const multi of [true,false]){
  const {g,a,o}=setup(1,'empty');g.multi=multi;o.ghost=!multi;
  Object.assign(o,{x:0,z:0,v:0});
  a.moveRival(g,.01);
  assert.equal(!!g.replayed,!multi);assert.equal(g.hits,0);
  assert.equal(g.damage.total,0);assert.equal(o.damage,undefined);
  assert.equal(o.z,0);assert.equal(o.x,0)
}
console.log('PASS per-car damage, long bodies, rear quarters, queue braking, rival impacts, AI pileups, ghosts and network isolation');
