'use strict';
// Run node tests/clean-run.cjs [public directory]. Use the real race loop with
// a synthetic clock, in-memory preferences, and no outbound requests.
const fs=require('node:fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
  .replace("'missions','game'","'missions','streak','game'")
  .replace('get state(){return g}','cleanRun,gamePoints,get state(){return g}');
const createBrowser=new Function('require',harness+';return createBrowser')(require);

function solo(store=new Map()){
 const b=createBrowser(store);
 b.a.prefs.opponent='solo';
 b.a.setup(0,2,0,1,'light');
 b.startLine();
 return b
}
const b=solo(),api=b.a.cleanRun;
const run=()=>({route:b.a.runRoute(2,false),dist:0,passes:0,hits:0,reds:0,potholes:0});
const r=run();
api.start(r);
const tick=(metres,changes={})=>{
 Object.assign(r,changes,{dist:r.dist+metres});
 const plain=()=>JSON.stringify({...r,streak:undefined});
 const before=plain();
 api.step(r,.1);api.hud(r);
 assert.equal(plain(),before,'challenge must not change simulation fields')
};
tick(30,{passes:1});
assert.equal(r.streak.passes,1);
assert.match(b.el('#streakLabel').textContent,/1 clean pass/);
assert.equal(b.a.storage.get(r.streak.key,0),0,'no writes per metre');
tick(70);
assert.equal(r.streak.goal,250);
assert.equal(b.a.storage.get(r.streak.key,0),100);
tick(150,{passes:3});
assert.equal(r.streak.goal,500);
tick(253);
assert.equal(r.streak.goal,1000);
assert.equal(r.streak.longest,503);
for(const bad of [{hits:1,passes:4},{reds:1},{potholes:1},{wall:true}]){
 tick(1,bad);assert.equal(r.streak.metres,0);assert.equal(r.streak.passes,0);
 assert.equal(r.streak.longest,503);assert.equal(r.streak.bestPasses,3);
 if(r.wall){tick(8);assert.equal(r.streak.metres,0,'no streak while scraping a wall')}
 tick(21,{wall:false});assert.equal(r.streak.metres,21)
}
tick(r.route.length-r.dist-43,{hits:2});assert.equal(r.streak.goal,43);
tick(44);
assert.equal(r.streak.metres,43,'clamp the last simulation tick to the finish');
assert.match(api.summary(r),/503 m · 3 passes/);
assert.match(api.summary(r),/Next run · 1 km/);
const resume={...run(),dist:1400,passes:10,hits:2};
api.start(resume);
assert.equal(resume.streak.prior,503);
api.step(resume,.1);
assert.equal(resume.streak.metres,0);assert.equal(resume.streak.passes,0);
const perfect=run();api.start(perfect);
perfect.dist=perfect.route.length;
api.step(perfect,.1);
assert.match(api.summary(perfect),/Repeat 4.2 km/);
b.a.prefs.density='normal';
const different=run();api.start(different);
assert.equal(different.streak.prior,0,'keep traffic categories separate');

for(const key of ['daily','multi','mission','tharRun','rival']){
 const excluded={...run(),[key]:true};
 api.start(excluded);api.step(excluded,.1);api.hud(excluded);
 assert.equal(excluded.streak,undefined);assert.equal(api.summary(excluded),'');
 assert.equal(b.el('#cleanStreak').hidden,true)
}

// Every full road and first section can be completed in either direction.
// Tiny custom sections may be shorter than the first 100 m target.
let completed=0;
for(const road of b.a.routes)for(const reverse of [false,true])for(const long of [false,true]){
 for(const section of [null,{route:road.i,from:0,to:1}]){
  const route=b.a.runRoute(road.i,long,section,reverse);
  const drive={...run(),route};
  api.start(drive);
  while(drive.dist<route.length){
   drive.dist+=17.3;
   api.step(drive,.33);
   assert.ok(drive.streak.metres<=drive.streak.goal&&drive.streak.goal<=route.length)
  }
  assert.equal(drive.streak.metres,route.length);
  assert.match(api.summary(drive),/Repeat /);completed++
 }
}
console.log('PASS',completed,'clean routes covering both directions, local sections, sprints and long drives');

// Verify the actual hooks, including the off switch and settings persistence.
const on=solo(),off=solo(new Map([['blrhr1-cleanChallenge','false']]));
for(const page of [on,off]){page.key('KeyW');page.wait(4000)}
const sample=page=>{
 const g=page.a.state;
 return [g.dist,g.x,g.v,g.hits,g.passes,g.time,g.charge,page.a.gamePoints(g)]
};
assert.deepEqual(sample(on),sample(off));
assert.ok(on.a.state.streak.metres>0);
assert.equal(off.a.state.streak,undefined);
assert.match(on.el('#streakLabel').textContent,/clean/i);
on.a.command('pause');
assert.match(on.el('#modalInner').innerHTML,/Next goal/);
on.a.command('settings');
assert.match(on.el('#modalInner').innerHTML,/streakOff/);
on.a.command('streakOff');
assert.equal(on.a.state.streak,undefined);assert.ok(on.el('#cleanStreak').hidden);
assert.equal(solo(on.store).a.state.streak,undefined);
on.a.command('streakOn');
assert.equal(on.a.state.streak.metres,0);
assert.ok(solo(on.store).a.state.streak.prior>0);
on.a.command('resume');
on.a.state.dist=on.a.state.route.length;
on.a.cleanRun.step(on.a.state,.01);on.a.finish();
assert.match(on.el('#modalInner').innerHTML,/Longest clean streak/);
console.log('PASS solo streak, milestones, resets, overtakes, saved best, exclusions, pause, results, settings and physics parity');
