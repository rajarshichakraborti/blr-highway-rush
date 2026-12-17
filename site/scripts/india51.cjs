'use strict';
// Run from site with node scripts/india51.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const modules=['routes','missions','banter','career'].map(file=>fs.readFileSync('public/'+file+'.js','utf8')).join('\n;\n');
function harness(lang='mix'){
 const data={banter:lang};
 const s=Function('data',modules+`
 let panel='',mode='home',ri=0,g=null,dialog='',result='',chimes=0;
 const storage={get:(k,d)=>data[k]??d,set:(k,v)=>data[k]=structuredClone(v)};
 const cars=[{id:'a4'},{id:'compass'},{id:'octavia'}];
 const prefs={weatherMode:'live',hour:-1,density:'light',light:'night',rain:0};
 const sheet=(title,html)=>{dialog=html;result=title},btn=cmd=>'<button data-cmd="'+cmd+'"></button>';
 const sound={tick(){chimes++}};
 const raceTime=String,dismiss=()=>{},message=()=>{},surfaceResult=()=>'',showRoute=i=>ri=i;
 function start(id){
   setJob(id);
   const route=runRoute(ri,false);
   prepareMissionRoute(route);
   g={route,car:cars[0],mission:missionOf(route),time:4,dist:0,hits:0,reds:0,x:0,v:0,passes:0};
   missionStep(g,.01,0);
   return g
 }
 return {get dialog(){return dialog},get chimes(){return chimes},start,openJobs,prefs,errands,cityStories,career,
   step:dt=>missionStep(g,dt,g.dist),goal:()=>jobGoal(g),finish(){finishMission();return result},talk:()=>driverTalk.step(g,false)};
 `)(data);
 return {s,data}
}
const ids=['airportpanic','silksurvivor','pujorush','wedding','friday','standup','mayhem'];
{
 const {s}=harness();
 s.openJobs();
 assert.equal(s.errands.length,15);
 assert.equal(s.dialog.match(/data-job=/g).length,15);
 assert.match(s.dialog,/data-cmd="market"/);
 assert.match(s.dialog,/data-cmd="stories"/);
 assert.ok(s.cityStories.action('stories'));
 assert.deepEqual(s.cityStories.jobs.map(m=>m.id),ids);
 assert.equal(s.dialog.match(/data-job=/g).length,7);
 for(const m of s.cityStories.jobs)assert.ok(fs.existsSync('public/art/'+m.photo+'.webp'),m.photo);
}
for(const id of ids)for(const fps of [30,60,120]){
 const {s,data}=harness(),before={...s.prefs},run=s.start(id),m=run.mission;
 assert.equal(m.id,id);
 assert.equal(s.prefs.hour,m.hour);
 assert.equal(s.prefs.rain,id==='mayhem'?1:0);
 assert.equal(s.cityStories.saved(s.prefs).hour,-1);
 assert.equal(s.talk().first,m.radio);
 for(const z of run.arrival.list){
   assert.ok(z.start>run.dist&&z.end<run.route.length);
   run.dist=z.start+5;
   if(z.side){
     run.x=-z.side;
     for(let n=0;n<fps*3;n++)s.step(1/fps);
     assert.equal(run.arrival.zone,z);
   }
   run.x=z.side;
   if(z.speed){
     run.v=z.speed+1;s.step(1/fps);
     assert.equal(run.arrival.zone,z)
   }
   if(z.hold){
     run.v=0;
     for(let n=1;n<fps*z.hold;n++)s.step(1/fps);
     assert.match(s.goal(),/Hold/);
     run.v=2;s.step(1/fps);
     assert.equal(run.arrival.hold,0)
   }
   run.v=z.speed;
   for(let n=0;n<(z.hold*fps||1);n++)assert.equal(s.step(1/fps),false);
   assert.notEqual(run.arrival.zone,z);
 }
 run.dist=run.route.length;run.v=m.limit||45;run.time=m.seconds;
 const wallet=s.career.read().cash,pay=s.career.payout(m);
 assert.ok(pay>3500);
 assert.equal(s.finish(),m.win,id);
 assert.equal(data.careerV1.cash,wallet+pay+1000);
 assert.equal(data.careerV1.jobs[id],1);
 assert.equal(data.missionTimes[id],m.seconds);
 run.time=m.seconds-1;
 if(m.limit)run.v=m.limit+1;
 else if(m.comfort)run.ride={value:m.comfort-1};
 else if(m.redFree){run.reds=1;run.time-=5}
 else if(m.maxHits){run.hits=m.maxHits+1;run.time-=3*run.hits}
 else run.time=m.seconds+.1;
 assert.equal(s.finish(),'Try again');
 assert.equal(data.missionTimes[id],m.seconds);
 const retry=s.start(id);
 if(retry.arrival.zone){
   retry.dist=retry.arrival.zone.end;
   assert.equal(s.step(1/fps),true);
   assert.match(retry.arrival.missed,/Missed/);
   assert.equal(s.finish(),'Try again')
 }
 assert.equal(data.careerV1.cash,wallet+pay+1000);
 s.cityStories.restore();
 for(const key in before)assert.equal(s.prefs[key],before[key]);
 assert.equal('weatherCycle' in s.prefs,false)
}
for(const lang of ['off','mix','en']){
 const {s}=harness(lang),run=s.start('pujorush');
 assert.equal(s.talk()?.first,lang==='off'?undefined:lang==='mix'?run.mission.radio:run.mission.translation);
 run.time=90;run.dist=run.route.length*.45;run.arrival.zone=run.arrival.list[1];
 assert.equal(s.talk()?.first,lang==='off'?undefined:run.mission.news);
 run.time+=5;s.talk();assert.equal(s.chimes,lang==='off'?0:1)
}
console.log('PASS seven City stories, cues, rewards, failure, retries, preference restoration, 30/60/120 Hz and 15 original jobs');
