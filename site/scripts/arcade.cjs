'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['data','routes','tuning','ghost','daily','arcade']
 .map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n;\n');

// Exercise the same order as start(), simulate() and finish() with a tiny DOM.
const fixture=Function('assert','stored','href',src+`\n;
 let g=null,ci=0,ri=0,tune=2,mode='home',panel='',dealerPref=1;
 const prefs={weatherMode:'live',density:'light',drive:2,clockZone:'device',hour:-1,light:'clock',rain:1,longDrive:false,opponent:'club',autoGas:1,tuner:'catalogue',job:null,view:'chase'};
 const location=new URL(href),window={location},history={replaceState(_,__,u){location.href=new URL(u,location).href}};
 const storage={get:(k,d)=>stored[k]??d,set:(k,v)=>stored[k]=v};
 const screen={},icon=()=>'',btn=(cmd,label)=>cmd+' '+label;
 const sheet=(title,html)=>Object.assign(screen,{title,html});
 const el={addEventListener(ev,f){this[ev]=f},focus(){},classList:{remove(){}}};
 const $=()=>el,welcome={show(){}};
 function dismiss(){panel=''}
 function start(){
  mode='drive';dismiss();
  g={route:runRoute(ri,prefs.reverse,prefs.section),time:0,x:0,dist:0,v:0,hits:0,reds:0,passes:0};
  commute.bind(g);
  if(g.daily?.arcade)gateRush.bind(g)
 }
 function quit(){gateRush.stop();commute.restore();dismiss();mode='home';g=null}
 function finish(time){g.dist=g.route.length;g.time=time;mode='done';commute.finish(g)}
 function click(cmd){assert.equal(gateRush.action(cmd),true,cmd)}
 return {ar:gateRush,cars,routes,screen,stored,click,finish,prefs,commute,get run(){return g},
  changeCar:i=>el.change({target:{value:String(i)}}),pause:()=>mode='paused',
  open:()=>gateRush.open(location.searchParams),garage:()=>[ci,ri,tune,{...prefs}]}
`);
const game=(stored={},href='https://example.test/rush/?private=1#old')=>fixture(assert,stored,href);
const {ar,cars,routes}=game();
function cross(r,offset=0){
 const gate=r.arcade.gates[r.arcade.next];
 r.x=gate.x+offset;r.dist=gate.z;
 ar.step(r,r.dist-1,.02)
}
for(const [k,city] of ['Bengaluru','Kolkata','Delhi'].entries()){
 const demo=game();
 demo.click('arcade');demo.click('arCity'+k);demo.click('arGo');
 const r=demo.run,a=r.arcade,d=r.daily;
 assert.equal(r.route.city,city);
 assert.equal(r.route.lanes,3);
 assert.equal(r.route.length,d.route.length);
 assert.deepEqual(r.route.stops,routes[d.i].stops.slice(d.section.from,d.section.to+1));
 assert.equal(a.gates.length,12);
 assert.deepEqual([...new Set(a.gates.map(g=>g.lane))].sort(),[0,1,2]);
 for(const [i,g] of a.gates.entries()){
  assert.equal(g.x,(g.lane-1)*3.65);
  assert.ok(g.w>0&&g.w<=3.65);
  assert.ok(g.z>(a.gates[i-1]?.z||0)+100&&g.z<r.route.length-100);
  r.dist=g.z-.01;ar.step(r,r.dist-1,.02);
  assert.equal(a.next,i);
  const prev=a.points;
  cross(r);
  assert.equal(a.points-prev,120*Math.min(5,1+Math.floor((i+1)/2)));
  ar.step(r,r.dist,.02);
  assert.equal(a.hits,i+1)
 }
 assert.equal(a.longest,12);
 assert.equal(ar.result(r).tier,'Silver')
}
const test=game();
test.click('arcade');test.click('arGo');
const r=test.run,a=r.arcade;
cross(r,a.gates[0].w/2);
assert.equal(a.hits,1);
assert.equal(a.window,1.35);
assert.ok(ar.boost(r,true));
assert.equal(a.perfect,1);
assert.equal(a.points,300);
ar.step(r,r.dist,2);
cross(r);
assert.equal(ar.boost(r,true),false);
assert.equal(a.perfect,1);
ar.boost(r,false);assert.ok(ar.boost(r,true));
assert.equal(a.perfect,2);
r.brake=true;assert.equal(ar.boost(r,false),false);
cross(r);assert.equal(ar.boost(r,true),false);
r.brake=false;ar.boost(r,false);ar.step(r,r.dist,1.36);
assert.equal(ar.boost(r,true),false);
ar.boost(r,false);cross(r);cross(r,1.56);
assert.equal(a.next,5);
assert.equal(a.hits,4);
assert.equal(a.chain,0);
assert.equal(a.window,0);
assert.match(a.notice,/miss/i);
r.wall=true;cross(r);r.wall=false;
assert.equal(a.hits,4);
for(const cause of ['hits','reds']){
 cross(r);ar.boost(r,true);ar.boost(r,false);
 const before=a.points;
 r[cause]++;r.passes++;ar.step(r,r.dist,.02);
 assert.equal(a.points,before);
 assert.equal(a.chain+a.burst+a.window,0)
}
const before=a.points;
r.passes++;ar.step(r,r.dist,.02);
assert.equal(a.points-before,60);
function drift(m){
 r.v=75;r.drift=-.25;r.dist+=m;ar.step(r,r.dist-m,.02);
 r.drift=0;ar.step(r,r.dist,.02)
}
drift(5);assert.equal(a.drifts,0);
drift(7);drift(7);assert.equal(a.drifts,1);
assert.equal(a.points-before,60+220);
ar.step(r,r.dist,2);drift(6);assert.equal(a.drifts,2);
r.time=75;
assert.equal(ar.result(r).drive,8300);
assert.equal(ar.result(r).bonus,140);

// A run past the time-bonus cutoff still finishes. A retry can set a PB.
const player=game(),{click,stored,screen,finish}=player,garage=player.garage();
click('arcade');player.changeCar(1);click('arGo');
assert.ok(player.commute.arcade());
assert.equal(player.run.daily.car,1);
const key='arcade-v1-0-'+cars[1].id;
for(let i=0;i<12;i++)cross(player.run,2);
finish(110);
assert.match(screen.html,/Finish/);
assert.equal(ar.result(player.run).score,0);
assert.ok(!stored[key]);
click('arGo');
const sprint=player.run;
assert.equal(sprint.arcade.next,0);
for(let i=0;i<12;i++){
 cross(sprint);
 if(i<2){ar.boost(sprint,true);ar.boost(sprint,false)}
 if(i===5)assert.equal(ar.result(sprint).tier,'Bronze')
}
finish(70);
const result=ar.result(sprint);
assert.equal(result.tier,'Gold');
assert.equal(result.bonus,400);
assert.equal(stored[key],result.score);
assert.match(screen.html,/Gold/);
const external=game();
const url=external.ar.shareURL(sprint.daily,result.score);
assert.equal(url,'https://example.test/rush/?play=arcade&city=0&car='+cars[1].id+'&score='+result.score);
click('arGo');finish(100);
assert.equal(stored[key],result.score);
click('arNext');click('arGo');
assert.equal(player.run.route.city,'Kolkata');
assert.equal(player.run.daily.car,1);
player.pause();click('arExit');click('arGo');finish(60);
assert.equal(stored['arcade-v1-1-'+cars[1].id],600);
click('arMenu');
assert.deepEqual(player.garage(),garage);
assert.ok(!Object.keys(stored).some(k=>k.startsWith('daily-')));
const restored=game(stored);
restored.click('arcade');assert.match(restored.screen.html,/Hit 6 gates/);
restored.changeCar(1);assert.match(restored.screen.html,/Best /);
const friend=game({},url);
friend.open();friend.click('arGo');
assert.equal(friend.run.daily.car,1);
assert.equal(friend.run.daily.challenge,result.score);
friend.finish(95);assert.match(friend.screen.html,/behind vs friend/);
for(const [param,value] of [['score','-1'],['score','1000000'],['score','NaN'],['score','3.5'],['city','55'],['car','<svg>']]){
 const u=new URL(url);u.searchParams.set(param,value);
 const bad=game({},u.href);
 bad.open();bad.click('arGo');assert.equal(bad.run.daily.challenge,0)
}
console.log('Gate Rush passed: three tracks, gates, boosts, drifts, scoring, retries and share links.');
