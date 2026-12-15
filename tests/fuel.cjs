'use strict';
// node tests/fuel.cjs [public directory]
// Uses real controls, saves and simulation. Rendering is covered separately.
const fs=require('node:fs'),assert=require('node:assert/strict');
let harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0];
if(!harness.includes("'fuel'"))harness=harness.replace("'trafficflow',","'trafficflow','fuel',");
if(!harness.includes("'jam'"))harness=harness.replace("'trafficflow',","'trafficflow','jam',");
if(!harness.includes("'instruments'"))harness=harness.replace("'trafficflow',","'trafficflow','instruments',");
harness=harness.replace('return {get state(){return g}', 'return {fuel,get state(){return g}');
const {createBrowser}=new Function('require',harness+';return {createBrowser}')(require);
const b=createBrowser(),a=b.a,{fuel}=a;
const route=id=>a.routes.find(r=>r.id===id).i,car=id=>a.cars.findIndex(c=>c.id===id);
let selections=0;
for(let ci=0;ci<a.cars.length;ci++){
 const c=a.cars[ci],kind=['bmw','macan','compasspetrol','rapid','city'].includes(c.id)?'Petrol':'Diesel';
 for(const r of a.routes)for(const reverse of [true,false]){
   const g={car:c,route:a.runRoute(r.i,true,null,reverse),dist:0,v:100,stats:a.specs(c,0)};
   fuel.setup(g);
   assert.equal(g.fuel.kind,kind);assert.ok(g.fuel.stations.length);
   let prev=0;
   for(const z of g.fuel.stations){
     assert.ok(z>prev&&z<g.route.length);prev=z
   }
   const level=fuel.level(g);fuel.step(g,10);assert.equal(fuel.level(g),level,'parked');
   g.dist=100;fuel.step(g,1);const normal=level-fuel.level(g);assert.ok(normal>0);
   const before=fuel.level(g);g.boost=true;g.dist+=100;fuel.step(g,1);assert.ok(before-fuel.level(g)>normal);
   g.dist=g.route.length;fuel.step(g,1);assert.ok(fuel.level(g)>=0&&fuel.level(g)<=1);
   g.route.longDrive=false;fuel.setup(g);assert.equal(fuel.power(g),1);assert.equal(fuel.limit(g),Infinity);assert.deepEqual(fuel.save(g),{});assert.equal(fuel.level(g),1);
   selections++
 }
}
console.log('PASS',selections,'long drives in both directions, fuel type, economy, no idle drain and no sprint penalty');
a.setup(0,route('east'),1,1,'empty',true);b.startLine();b.key('KeyW');b.wait(1800);const g=a.state;
const panel=b.el('#fuelGauge');
assert.equal(panel.hidden,false);b.key('KeyF');assert.ok(!g.fuel.queued);
const station=g.fuel.stations[0];
g.dist=station-380;g.v=227;b.tick(20);assert.equal(panel.dataset.state,'pump');
const initial=fuel.level(g);assert.ok(initial<.82);b.key('KeyF');assert.ok(g.fuel.queued);
b.key('KeyP');assert.equal(a.savedTrip().fuel.queued,true);b.wait(3000);assert.equal(fuel.level(g),initial);b.key('KeyP');b.key('KeyW');
for(let i=0;i<600&&g.fuel.duration===0;i++)b.tick(50);
assert.ok(g.fuel.duration>0);assert.equal(g.fuel.stops,1);assert.equal(g.v,0);assert.ok(g.dist<station&&g.dist>station-55);
const bay=g.dist;b.wait(760);assert.equal(g.dist,bay);assert.ok(fuel.level(g)>initial);
b.key('KeyP');const snapshot=a.savedTrip();assert.ok(snapshot.fuel.elapsed>0);b.wait(2000);assert.equal(fuel.level(g),snapshot.fuel.level);
a.command('quit');
const reloaded=createBrowser(b.store),a2=reloaded.a;
a2.command('continue');reloaded.startLine();reloaded.wait(1200);const g2=a2.state;
assert.equal(fuel.level(g2),snapshot.fuel.level);assert.equal(g2.fuel.elapsed,snapshot.fuel.elapsed);
reloaded.key('KeyW');reloaded.wait(3000);assert.ok(fuel.level(g2)>.99);assert.equal(g2.fuel.duration,0);assert.ok(g2.v>0);
reloaded.key('KeyF');assert.equal(g2.fuel.queued,false);
a2.setup(0,route('east'),0,1,'empty',false);assert.equal(reloaded.el('#fuelGauge').hidden,true);
console.log('PASS F in range, stop and refill, pause, quit, reload while filling, drive away, sprint HUD reset');
a.setup(car('bmw'),route('satellite'),0,1,'empty',true);b.startLine();const p=a.state;
b.key('KeyW');p.dist=p.fuel.stations[0]+39;p.v=122;b.tick(40);assert.equal(p.fuel.next,1);
p.fuel.level=.00001;b.wait(6000);assert.equal(fuel.level(p),0);assert.ok(p.v>30&&p.v<=63);
assert.equal(panel.dataset.state,'empty');const old=p.dist;panel.emit('pointerdown',{button:0});panel.emit('click');assert.ok(p.fuel.duration);assert.equal(p.fuel.goal,.36);b.wait(7200);assert.ok(fuel.level(p)>.35);assert.ok(p.dist>old);
p.dist=p.fuel.stations[1]-55;p.v=95;b.tick(35);panel.emit('click');assert.ok(p.fuel.queued);
b.wait(6500);assert.ok(fuel.level(p)>.96);assert.equal(p.fuel.stops,1);
console.log('PASS skipped pump, mobile reserve power, touch delivery, second pump and petrol');
for(const [id,traffic,carId] of [['square','empty','a4'],['cooke','live','compasspetrol'],['fly','jam','cayenne']]){
 a.setup(car(carId),route(id),0,1,traffic,true);b.startLine();b.key('KeyW');const d=a.state;
 for(let i=0;i<70000&&a.mode==='drive';i++){
  if(panel.dataset.state==='pump')b.key('KeyF');
  b.tick(50);assert.ok(fuel.level(d)>=0&&fuel.level(d)<=1&&Number.isFinite(d.v+d.dist));
 }
 assert.equal(a.mode,'done',id+' timed out at '+d.dist);assert.equal(d.fuel.stops,d.fuel.stations.length);assert.equal(a.savedTrip(),null)
}
console.log('PASS end-to-end auto stops and completion in clear, live and jam traffic');
