// Run the game loop with the actual Octavia, controls and timed Thar challenge.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
 .replace("'trafficflow',","'trafficflow','jam','instruments','banter','pursuit',")
 .replace("const el=s=>{","const el=s=>{if(s.includes('warnings > span'))return null;");
const {createBrowser}=new Function('require',harness+';return {createBrowser}')(require);
const b=createBrowser(),{a,key,el}=b;
const index=a.cars.findIndex(c=>c.id==='octavia');
assert.equal(index,12);
const oct=a.cars[index];
assert.equal(oct.builds.length,8);
assert.equal(oct.hp[0],143);assert.equal(oct.nm[0],320);assert.equal(oct.axle,'FWD');
assert.equal(oct.km,50000);assert.equal(oct.price,'22.75');
assert.match(oct.ad,/kr-puram-bengaluru-iid-1861134538$/);
a.showCar(index);a.command('detail');
assert.match(el('#modalInner').innerHTML,/6-speed DSG/);
assert.match(el('#modalInner').innerHTML,/https:\/\/www.olx.in\/item\/cars-c84-used-skoda-octavia-in-kr-puram-bengaluru-iid-1861134538/);
a.command('close');
const previous={route:a.route,opponent:a.prefs.opponent,density:a.prefs.density},records=JSON.stringify(a.records);
function begin(){
 a.command('tharRun');b.startLine();
 const g=a.state;
 assert.equal(g.car.id,'octavia');assert.equal(g.motorState.gears.length,7);
 assert.ok(g.tharRun);assert.equal(g.route.id,'airport');
 assert.equal(g.pursuit.type,'thar');assert.ok(!g.rival);assert.equal(g.traffic.length,0);
 b.wait(450);assert.equal(g.pursuit.left,22);
 return g
}
let g=begin();
key('KeyW');b.wait(1700);a.command('pause');const left=g.pursuit.left;b.wait(1500);
assert.equal(left,g.pursuit.left);assert.equal(a.mode,'paused');
g=begin();key('KeyW');b.wait(22100);key('KeyW',false);
assert.equal(a.mode,'done');assert.equal(a.panel,'tharResult');
assert.ok(g.chaseResult.attempts>=2&&g.chaseResult.hits>=2,JSON.stringify(g.chaseResult));
assert.match(el('#modalInner').innerHTML,/Thar got you/);
g=begin();key('KeyW');b.wait(140);key('KeyW',false);b.wait(22000);
assert.equal(a.mode,'done');assert.match(el('#modalInner').innerHTML,/Too slow/);
g=begin();key('KeyW');
for(let i=0;i<560&&a.mode==='drive';i++){
 key('KeyS',g.pursuit?.phase==='cut'&&g.pursuit.elapsed>.16&&g.pursuit.elapsed<1.6);
 b.tick(40)
}
key('KeyW',false);key('KeyS',false);
assert.equal(a.mode,'done');
console.log('Brake response',Math.floor(g.dist),'m',g.chaseResult);
assert.equal(g.chaseResult.hits,0);assert.ok(g.dist>=400);assert.match(el('#modalInner').innerHTML,/Clean escape/);
a.command('quit');assert.equal(a.mode,'home');
assert.deepEqual({route:a.route,opponent:a.prefs.opponent,density:a.prefs.density},previous);
assert.equal(a.car,index);assert.equal(JSON.stringify(a.records),records);
for(let i=0;i<a.cars.length;i++){
 a.showCar(i);a.prefs.drive=1;
 a.command('tharRun');b.startLine();const run=a.state;
 key('KeyW');
 for(let f=0;f<560&&a.mode==='drive';f++){
  const p=run.pursuit;
  // Start braking earlier at expressway speeds. Keep the distance,
  // contact and repeated-attempt checks identical for the entire garage.
  const reaction=run.v>130?.10:.16;
  key('KeyS',p?.phase==='cut'&&p.elapsed>reaction&&p.elapsed<1.6);
  b.tick(40)
 }
 key('KeyW',false);key('KeyS',false);
 assert.equal(a.mode,'done');assert.equal(run.chaseResult.hits,0,run.car.id);
 assert.ok(run.dist>=400&&run.chaseResult.attempts>=2,run.car.id);
 a.command('quit')
}
console.log('PASS OLX Octavia, 22-second Thar run, pause, rematch, contact, stall, escape and preference restoration');

// All routes and both directions are eligible, including long drives and
// traffic jams. Check game input and the actual HUD, not just the chase unit.
for(const route of a.routes)for(const reverse of [false,true])for(const long of [false,true]){
 a.prefs.reverse=reverse;
 a.setup(index,route.i,0,1,'normal',long);
 b.startLine();
 const run=a.state;
 assert.equal(run.route.reverse,reverse);
 key('KeyB');key('KeyB',false);
 b.window.emit('keydown',{code:'KeyB',repeat:true});
 assert.equal(el('#slang').dataset.level,'1');
 b.select({cmd:'slang'});b.select({cmd:'slang'});
 assert.equal(el('#slang').dataset.level,'3');
 assert.ok(!run.pursuit);
 b.select({cmd:'slang'});
 assert.equal(run.pursuit.type,'thar');
 assert.equal(el('#slang').dataset.phase,'chase');
 key('KeyW');b.wait(1000);key('KeyW',false);
 assert.ok(run.pursuit.left<22&&run.pursuit.left>20);
 a.command('pause');a.command('quit')
}
assert.ok(a.routes.length>=27);
console.log('PASS Slang keyboard and touch on all '+a.routes.length+' routes, both directions, long drives and sprints');
for(const density of ['jam','normal']){
 a.prefs.job=density==='normal'?'cooke':null;
 a.setup(index,a.routes.find(r=>r.id==='cooke').i,0,1,density);
 b.startLine();const run=a.state;
 assert.ok(density==='jam'?run.jam:run.mission);
 for(let i=0;i<4;i++)b.select({cmd:'slang'});
 assert.equal(run.pursuit.type,'thar');
 key('KeyW');b.wait(22400);key('KeyW',false);
 assert.equal(run.pursuit,null);assert.equal(a.mode,'drive');
 assert.ok(Number.isFinite(run.dist)&&run.dist>0);
 a.command('pause');a.command('quit')
}
console.log('PASS full Thar encounters during a jam and timed mission');

// Slang can be reset mid-drive or while paused. It never repairs the car,
// awards a clean finish, or wipes the recorded contacts on a long trip.
a.prefs.job=null;a.prefs.opponent='solo';a.prefs.reverse=false;
a.setup(index,a.routes.find(r=>r.id==='airport').i,0,1,'empty',true);
b.startLine();g=a.state;
const talk=n=>{for(let i=0;i<n;i++)b.select({cmd:'slang'})};
talk(3);assert.equal(el('#resetSlang').hidden,false);
key('KeyX');key('KeyX',false);assert.equal(el('#slang').dataset.level,'0');
assert.equal(el('#resetSlang').hidden,true);
talk(4);key('KeyW');b.wait(6500);key('KeyW',false);
assert.ok(g.pursuit&&g.hits>0&&g.damage.total>0);
assert.equal(el('#damage').hidden,false);
const before=JSON.stringify(g.damage),count=g.hits;
b.select({cmd:'resetSlang'});assert.equal(g.pursuit,null);
assert.equal(el('#slang').dataset.level,'0');
assert.equal(g.hits,count);assert.equal(JSON.stringify(g.damage),before);
talk(4);assert.ok(g.pursuit);a.command('pause');
assert.match(el('#modalInner').innerHTML,/Reset Slang/);
assert.match(el('#modalInner').innerHTML,/Damage/);
a.command('resetSlang');assert.equal(a.mode,'drive');assert.equal(g.pursuit,null);
a.command('pause');a.command('quit');a.loadTrip();b.startLine();
assert.deepEqual(a.state.damage,g.damage);assert.equal(a.state.hits,count);
a.command('pause');a.command('quit');
g=begin();assert.equal(g.damage.total,0);assert.equal(el('#damage').hidden,true);
a.command('resetSlang');assert.equal(a.mode,'home');assert.equal(JSON.stringify(a.records),records);
console.log('PASS Slang reset via X, in-drive tap and pause, long trip reload, fresh garage and timed challenge exit');
