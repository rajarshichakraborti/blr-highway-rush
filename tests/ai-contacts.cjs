'use strict';
// node tests/ai-contacts.cjs [public directory]
const fs=require('node:fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
 .replace('lastPassed,recordKey','moveRival,prepareRival,rivalContact,collisionDamage,lastPassed,recordKey')
 .replace('function prepareWorld()','const ghostTape={step:g=>g.replayed=true};function prepareWorld()');
const {createBrowser}=new Function('require',harness+';return {createBrowser}')(require);
function race(count=1){
  const b=createBrowser(),a=b.a;
  a.prefs.opponent='pro';a.prefs.bots=count;
  a.setup(0,a.routes.find(r=>r.id==='east').i,0,1,'empty');b.startLine();
  const g=a.state;
  Object.assign(g,{x:0,dist:100,v:135,inv:1,damageLog:[]});
  const add=a.collisionDamage.add;
  a.collisionDamage.add=(g,d)=>{g.damageLog.push(d);add(g,d)};
  return {a,g,o:g.rival};
}
function clear(g,o){
  assert.ok(Math.abs(g.dist-o.z)>=4.6-1e-6||Math.abs(g.x-o.x)>=(g.car.width+o.car.width)/2-1e-6,
    'player still inside '+o.car.name);
  assert.ok(Math.abs(o.x)<=o.edge);
  assert.ok(Math.abs(g.x)<=g.route.lanes*1.825+.175-g.car.width/2+1e-6);
}
for(const ahead of [true,false]){
  const {a,g,o}=race(),s=ahead?1:-1;
  g.v=ahead?140:60;
  Object.assign(o,{lane:0,x:0,z:g.dist+s*4.1,v:ahead?60:140});
  const v=g.v,momentum=g.car.weight*v+o.car.weight*o.v;
  a.moveRival(g,.01);clear(g,o);
  assert.equal(g.dist,100);
  assert.ok((g.v-v)*s<0);
  assert.ok((o.v-g.v)*s>0);
  assert.ok(Math.abs(momentum-g.car.weight*g.v-o.car.weight*o.v)<o.car.weight);
  assert.equal(g.hits,1);
  assert.deepEqual(g.damageLog,[{zone:ahead?'front':'rear',loss:Math.abs(g.v-v),side:0,mass:o.car.weight,kind:'rival'}]);
  const wear=g.damage.total;
  assert.ok(wear>0&&g.damage[ahead?'front':'rear']>0);
  // A sustained bumper push must continue separating, even during invincibility.
  for(let i=0;i<140;i++){
    o.z=g.dist+s*4.56;g.v=70;o.v=g.v-s*10;a.rivalContact(g,o,.01);clear(g,o);
  }
  assert.equal(g.hits,1);assert.equal(g.damageLog.length,1);assert.equal(g.damage.total,wear);
  o.z=g.dist+s*7;
  for(let i=0;i<30;i++)a.rivalContact(g,o,.01);
  o.z=g.dist+s*4.5;g.v=120;o.v=g.v-s*30;a.rivalContact(g,o,.01);
  assert.equal(g.hits,2);assert.equal(g.damageLog.length,2);assert.ok(g.damage.total>wear);
}
for(const s of [-1,1]){
  const {a,g,o}=race(3),bot=g.extraRivals[1];
  o.z=230;g.extraRivals[0].z=260;
  bot.lane=bot.x=s*o.edge;bot.z=g.dist;bot.v=115;
  g.x=bot.x-s*((g.car.width+bot.car.width)/2-.035);g.vx=s*5.5;
  a.moveRival(g,.01);clear(g,bot);
  assert.equal(g.hits,1);assert.equal(g.damageLog.length,1);
  const d=g.damageLog[0];
  assert.equal(d.zone,s===1?'right':'left');assert.ok(d.side>2&&d.loss>0&&d.loss<10);
  assert.ok(g.damage[d.zone]>0);
  assert.ok(g.vx*s<bot.vx*s);
}
{
  const {g,o,a}=race();
  // A straight, offset bumper clip must not slide past without registering.
  o.x=(o.car.width+g.car.width)/2-.04;o.z=g.dist+4.45;o.v=50;
  a.rivalContact(g,o,.01);clear(g,o);
  assert.equal(g.damageLog[0].zone,'front');
}
{
  const {g,o,a}=race();
  o.x=o.lane=o.edge;o.z=g.dist+5;o.v=50;
  for(let j=0;j<42;j++){
    g.dist+=g.v*.01/3.6;a.moveRival(g,.01);clear(g,o);
  }
  assert.ok(o.z<g.dist);assert.equal(g.damage.total,0);assert.equal(g.hits,0);
}
{
  const {g,o,a}=race();
  // Directly catching an AI car at maximum speed used to drive through it.
  g.v=g.stats.top+51;o.x=o.lane=0;o.z=g.dist+5;o.v=5;
  for(let j=0;j<160;j++){
    g.dist+=g.v*.01/3.6;a.moveRival(g,.01);clear(g,o);
    assert.ok(o.z>g.dist);
  }
  assert.equal(g.hits,1);assert.equal(g.damageLog.length,1);
}
{
  const {g,a}=race();
  g.daily=true;g.tape=[];a.prepareRival(g);
  Object.assign(g.rival,{x:g.x,z:g.dist,v:0});a.moveRival(g,.01);
  assert.equal(g.replayed,true);assert.equal(g.hits,0);assert.equal(g.v,135);
  assert.equal(g.damageLog.length,0);
}
console.log('PASS AI front, rear, both sides, momentum, wall spacing, sustained contact, rearming, extra opponents, maximum closing speed and daily replay');
