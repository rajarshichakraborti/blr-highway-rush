// Run node tests/city-missions21.cjs [public directory] alongside qa-city.cjs.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
 .replace("const fetch=undefined,navigator=", "const tones=[],rushRadio={drive(){},stinger:name=>tones.push(name)},fetch=undefined,navigator=")
 .replace('lastPassed,recordKey','missionStep,prepareMissionRoute,missionStamps,missionSigns,missionRoadPaint,jobGoal,tones,lastPassed,recordKey');
const createBrowser=new Function('require',source+';return createBrowser')(require);
function begin(id,store){
 const b=createBrowser(store),{a}=b;
 b.select({job:id});a.command('start');b.startLine();const g=a.state;
 assert.equal(g.mission.id,id);assert.ok(!g.rival);
 assert.equal(a.missionStep(g,.01,0),false);
 return {b,a,g}
}
{
 const b=createBrowser(),{a}=b;
 a.command('jobs');
 const menu=b.el('#modalInner').innerHTML;
 assert.equal(a.errands.length,10);assert.equal(menu.match(/data-job="/g).length,10);
 assert.match(menu,/City stamps/);
 for(const m of a.errands)assert.ok(menu.includes(m.name))
}
for(const id of ['bar','friend','concert'])for(const hz of [30,60,120]){
 const {a,g}=begin(id);
 const m=g.mission, s=g.arrival;
 if(id==='friend'){
   assert.equal(g.route.stops[0],'Koramangala 5th Block');
   assert.equal(g.route.stops.at(-1),'Gate 2 · Cooke Town');
   assert.equal(a.routes[g.route.i].stops[0],'Cooke Town')
 }
 if(id==='concert'){
   assert.equal(g.route.length,6750);assert.equal(a.routes[g.route.i].km,6.4);
   assert.equal(g.route.stops.at(-1),'BIEC parking');
   g.x=1.5;g.dist=6400;a.missionStep(g,1/hz,6399.99);
   assert.equal(a.jobClock(),8);a.missionStep(g,1/hz,6400);assert.equal(a.jobClock(),8)
 }
 g.dist=g.route.length-48;g.x=-m.side*1.6;g.v=0;
 for(let j=0;j<3*hz;j++)assert.equal(a.missionStep(g,1/hz,g.dist),false);
 assert.equal(s.hold,0);
 g.x=m.side*1.6;
 for(let j=0;j<Math.floor(.5*hz);j++)a.missionStep(g,1/hz,g.dist);
 assert.ok(s.hold>=.49);
 g.v=3;a.missionStep(g,1/hz,g.dist);assert.equal(s.hold,0);
 g.v=0;
 for(let j=1;j<m.hold*hz;j++)assert.equal(a.missionStep(g,1/hz,g.dist),false);
 assert.equal(a.missionStep(g,1/hz,g.dist),true);
 assert.equal(s.parked,true)
}
for(const id of ['bar','friend','concert','breakfast']){
 const {a,b,g}=begin(id);
 g.time=70;g.dist=g.arrival.zone.end;
 assert.equal(a.missionStep(g,.01,g.dist-.1),true);
 a.finish();assert.match(b.el('#modalInner').innerHTML,/Try again/);
 assert.deepEqual(a.storage.get('missionTimes',{}),{});assert.deepEqual(a.tones,[])
}
{
 const store=new Map();
 for(const retry of [false,true]){
   const {a,b,g}=begin('breakfast',store),s=g.arrival;
   for(const n of [0,1]){
     const start=s.zone.start;
     g.dist=start+.1;g.v=30.1;
     a.missionStep(g,.01,start);assert.equal(s.items,n);
     g.v=30;a.missionStep(g,.01,start);assert.equal(s.items,n+1)
   }
   assert.equal(s.zone,null);
   g.time=150;g.v=65;g.longG=-.9;g.brake=true;
   for(let n=0;n<120;n++)a.missionStep(g,1/60,g.dist);
   assert.equal(s.penalty,4);assert.equal(a.jobClock(),154);
   g.brake=false;a.missionStep(g,.1,g.dist);
   g.hits++;a.missionStep(g,.1,g.dist);
   assert.equal(a.jobClock(),161);
   g.dist=g.route.length;a.finish();
   assert.equal(a.storage.get('missionTimes',{}).breakfast,161);
   assert.deepEqual(a.tones,retry?[]:['stamp']);
   const stampNode={};a.missionStamps(g.route,{querySelector:()=>({after:obj=>stampNode.html=obj.innerHTML})});
   assert.match(stampNode.html,/data-job="breakfast"/);
   assert.doesNotMatch(stampNode.html,/data-job="friend"/);
   assert.doesNotMatch(b.el('#modalInner').innerHTML,/Perfect delivery/)
 }
}
{
 const {a,b,g}=begin('bar');
 g.dist=g.route.length-35;g.v=0;g.x=-1.9;g.awaitThrottle=false;
 b.key('KeyS');b.wait(900);
 const held=g.arrival.hold;
 a.command('pause');b.wait(3500);assert.equal(g.arrival.hold,held);
 a.command('resume');b.key('KeyS');b.wait(850);assert.equal(a.mode,'drive');
 b.wait(350);assert.equal(a.mode,'done');
 assert.match(b.el('#modalInner').innerHTML,/Found your friend/)
}
console.log('PASS 10 mission cards, stop side/hold/reset at 30/60/120 Hz, queue, two pickups, spills, map stamps, pause and retries.');
