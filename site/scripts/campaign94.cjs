'use strict';
const assert=require('node:assert/strict');
const {story,campaign,ctx,setup,career,routes,runRoute,mode}=require('./career91.cjs')(['missions','campaign94']);
const {districts,jobs}=campaign;
assert.equal(districts.length,20);assert.equal(jobs.length,160);
for(const key of ['name','id','goal'])assert.equal(new Set(jobs.map(m=>m[key])).size,160,key);
story.openJobs();assert.match(ctx.html,/District campaign/);
story.cityStories.action('district94');assert.match(ctx.html,/0 \/ 160/);
function simulate(m,fail=false){
 story.setJob(m.id);
 const r=runRoute(routes.findIndex(route=>route.id===m.route),false);
 assert.equal(story.missionOf(r),m);
 const run=setup({mission:m,route:r,time:30,dist:0,v:0,hits:0,reds:0,x:0,passes:10});
 const old=career.read().cash;
 story.missionStep(run,.01,0);
 for(const z of run.arrival.list){
   assert.ok(z.start>run.dist&&z.end<r.length,'playable zone '+m.name);
   run.dist=z.start+1;run.x=z.side;run.v=0;
   for(let i=0;i<Math.max(1,z.hold*60);i++)story.missionStep(run,1/60,run.dist);
 }
 assert.equal(run.arrival.items,m.zones.length);
 run.dist=r.length;
 if(fail)run.time=m.seconds+1;
 story.finishMission();
 if(fail){assert.equal(career.read().cash,old);assert.equal(career.read().jobs[m.id],undefined);return}
 assert.equal(career.read().cash,old+m.pay+1000,m.name);
 story.finishMission();
 assert.equal(career.read().jobs[m.id],1);
 mode('done');assert.ok(story.cityStories.action('continue94'));
}
for(const c of districts){
 const [intro,local,express,collection,detour,merge,finale,encore]=c.jobs;
 story.cityStories.action('story94-'+c.i);assert.equal(ctx.title,c.title);
 assert.ok(!story.findJob(finale.id));
 simulate(intro,true);assert.ok(!story.findJob(local.id));simulate(intro);
 const first=c.i%2?[local,collection]:[express,detour],second=c.i%2?[express,detour]:[local,collection];
 simulate(first[0]);assert.ok(!story.findJob(merge.id));
 simulate(first[1]);simulate(merge);simulate(finale);
 assert.ok(!story.findJob(encore.id));
 simulate(second[0]);simulate(second[1]);simulate(encore);
}
story.cityStories.action('district94');assert.match(ctx.html,/160 \/ 160/);
assert.ok(JSON.stringify(ctx.data).length<50000);
console.log('PASS V94 160 contracts on 20 routes, all zone sequences, replay protection, both branches, gates, failure, save size and rewards');
