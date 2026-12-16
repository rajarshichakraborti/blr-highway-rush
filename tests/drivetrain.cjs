// Run node tests/drivetrain.cjs [public directory]. Test the real accelerator,
// gear changes, power cuts and road-speed integration on an empty level road.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
let harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0];
if(!harness.includes("'instruments'"))harness=harness.replace("'trafficflow',","'trafficflow','instruments',");
const {createBrowser}=new Function('require',harness+';return {createBrowser}')(require);
const b=createBrowser(),{a,key}=b,route=a.routes.find(r=>r.id==='nice').i;
a.prefs.opponent='solo';
function level(id,mode,tune=0){
 a.setup(a.cars.findIndex(c=>c.id===id),route,tune,mode,'empty');b.startLine();
 const g=a.state;
 g.path.curve.fill(0);g.path.y.fill(0);g.holes=[];g.works=[];
 key('KeyW');return g
}
function launch(id,mode,rate,tune){
 const g=level(id,mode,tune),s=g.motorState;
 let shifts=0,maxDip=0,prev=0,cut=0,first=0;
 for(let i=0;g.v<100&&i<rate*15;i++){
  const v=g.v;
  a.simulate(1/rate);
  const accel=(g.v-v)*rate;
  if(i===0)first=accel;
  if(s.shift>0){
   if(!prev)shifts++;
   if(shifts===1)cut+=1/rate;
   maxDip=Math.max(maxDip,1-accel/g.stats.accel);
  }
  prev=s.shift;
  assert.ok(s.spool>=0&&s.spool<=1&&s.rpm>0&&s.rev<1&&g.v>=v&&g.hits===0,id);
 }
 assert.ok(g.v>=100,id+' stalled');
 return {time:g.time,shifts,cut,maxDip,first}
}
for(const {id} of a.cars){
 const runs=[0,1,2].map(mode=>[30,60,120].map(rate=>launch(id,mode,rate,0)));
 for(const set of runs){
  const times=set.map(r=>r.time);
  assert.ok(Math.max(...times)-Math.min(...times)<.12,id+' frame sensitivity '+times);
 }
 const [comfort,auto,sport]=runs.map(set=>set[1]);
 assert.ok(sport.time<auto.time&&auto.time<comfort.time,id);
 assert.ok(launch(id,1,60,3).time<auto.time,id+' tune should improve 0–100');
 if(id==='a4'){
  // Benchmarks are for the simulated power curve and throttle profiles,
  // independent of the manufacturer brochure or real-world test figures.
  for(const [name,actual,expected] of [['Comfort',comfort,8.23],['Auto',auto,5.08],['Dynamic',sport,4.15]]){
    assert.ok(Math.abs(actual.time-expected)<.10,name+' 0–100 '+actual.time);
  }
  assert.equal(comfort.shifts+auto.shifts,0);assert.ok(sport.shifts>=2);
  console.log('PASS A4 0–100 Comfort',comfort.time.toFixed(2),'s, D continuous, S stepped');
 }else assert.ok(auto.shifts>=1);
}
const manual=launch('compass',1,120,0),ddct=launch('compasspetrol',1,120,0),pdk=launch('macan',1,120,0);
assert.ok(manual.first>ddct.first,'2.0 should pull harder off idle');
assert.ok(manual.cut>ddct.cut&&ddct.cut>pdk.cut);
assert.ok(manual.maxDip>ddct.maxDip&&ddct.maxDip>pdk.maxDip);
const g=level('a4',1),s=g.motorState;
b.wait(3600);const loaded=s.rpm;
assert.ok(loaded>3500&&s.spool>.95);
key('KeyW',false);b.wait(1000);
assert.ok(s.rpm<2100&&s.spool<.1);
key('KeyW');b.wait(100);assert.ok(s.spool<.5);
b.wait(1000);assert.ok(s.spool>.95&&s.rpm>3500);
key('KeyS');b.wait(4000);assert.equal(g.v,0);assert.equal(s.rpm,840);
console.log('PASS 15 cars at 30/60/120 Hz, all drive modes, torque interruption, throttle lift, turbo recovery, idle and stage 2');
