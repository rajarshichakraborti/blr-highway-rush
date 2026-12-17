'use strict';
const assert=require('node:assert/strict');
const game=require('./career91.cjs');
const {story,campaign,ctx,setup,career,routes,runRoute,mode,select,prefs}=game(['missions','campaign94']);
const action=story.cityStories.action;
story.openJobs();assert.match(ctx.html,/budget95/);
assert.ok(!campaign.entry(career.read(),{id:'octavia',bits:0}));
assert.ok(!campaign.entry(career.read(),{id:'rapid',bits:0}));
assert.ok(!campaign.entry(career.read(),{id:'a4',bits:7}));
action('budget95');action('part95-0');action('part95-1');action('part95-2');assert.match(ctx.html,/exceed/);
ctx.blocked=true;action('test95-0');assert.match(ctx.html,/Could not save/);assert.ok(!prefs.job);ctx.blocked=false;
function complete(i,fail=false){
 action('test95-'+i);
 const mission=story.findJob(prefs.job),route=runRoute(routes.findIndex(r=>r.id===mission.route),false);
 assert.equal(mission,campaign.trials[i]);assert.equal(story.missionOf(route),mission);
 const run=setup({mission,route,dist:0,v:0,x:0,passes:6,time:62,reds:0,hits:fail?3:0});
 assert.equal(run.series95.cost,1435000);
 assert.deepEqual(run.upgrades,{tyres:2,brakes:2,suspension:0});
 story.missionStep(run,.01,0);
 for(const z of run.arrival.list){
   run.dist=z.start+1;run.x=z.side;
   for(let k=0;k<Math.max(1,z.hold*60);k++)story.missionStep(run,1/60,run.dist)
 }
 run.dist=route.length;
 story.finishMission();story.finishMission();
 mode('done');assert.ok(action('resume95'))
}
const initial=career.read().cash;
complete(0,true);assert.equal(career.read().cash,initial);assert.equal(campaign.entry(career.read()).mask,0);
complete(0);complete(1);assert.equal(campaign.entry(career.read()).mask,3);
action('car95-compass');action('part95-2');action('test95-2');
assert.equal(campaign.entry(career.read()).mask,0);
assert.ok(setup({mission:campaign.trials[2]}).stats.accel>setup().stats.accel);
select(0);const wrong=setup({mission:campaign.trials[2]});
assert.match(story.cityStories.issue(wrong),/saved build/);
assert.equal(career.award(wrong,wrong.mission,true),'');
action('budget95');action('car95-a4');action('part95-0');action('part95-1');
complete(2);assert.equal(campaign.entry(career.read()).mask,7);assert.equal(career.read().custom.trophy95,true);
assert.equal(career.read().cash,initial+3*4500+5000);
complete(2);assert.equal(career.read().cash,initial+3*4500+5000+3500);
assert.equal(career.book(wrong.car).drive,100);
console.log('PASS V95 cap, blocked writes, ownership, three playable tests, independent builds, swap protection and one-time championship bonus');
