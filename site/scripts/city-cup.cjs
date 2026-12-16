'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['data','routes','tuning','ghost','timelog','daily','city-cup']
 .map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n;\n');
const monday=Date.parse('2026-12-13T18:30:00Z'),week=7*86400000;
let now=monday;
class Clock extends Date{static now(){return now}}
function game(stored={},href='https://example.test/rush/'){
 const location=new URL(href);
 const api=Function('Date','stored','location',src+'\n;'+[
  "let g=null,ci=5,ri=8,tune=2,mode='home',panel='',dealerPref=1;",
  "const prefs={hour:12,drive:2,density:'light',rain:1,weatherMode:'live',clockZone:'device'},screen={},window={location};",
  "const history={replaceState(_,__,url){location.href=new URL(url,location).href}};",
  "const storage={get:(k,d)=>structuredClone(stored[k]??d),set:(k,v)=>stored[k]=structuredClone(v)};",
  "const $=()=>({focus(){}}),icon=()=>'',btn=(cmd,label)=>cmd+' '+label;",
  "function sheet(title,html){Object.assign(screen,{title,html})}",
  "function start(){mode='drive';panel='';g={route:runRoute(ri,prefs.reverse,prefs.section),dist:0,x:0,v:0,time:0,hits:0,reds:0};commute.bind(g)}",
  "function quit(){commute.restore();g=null;mode='home'}",
  "function jobClock(){return g.time+g.hits*3+g.reds*5}",
  "function finish(time,hits=0,reds=0){Object.assign(g,{time,hits,reds,dist:g.route.length});timeLog.step(g,0,time);ghostTape.record(g);mode='done';commute.finish(g)}",
  "return {cup:cityCup,commute,screen,routes,cars,stored,finish,garage:()=>[ci,ri,tune,prefs.hour,prefs.drive,prefs.density,prefs.rain,prefs.weatherMode,prefs.clockZone,prefs.weatherCycle,prefs.gearbox],get run(){return g}}"
 ].join('\n'))(Clock,stored,location);
 api.click=cmd=>assert.equal(api.cup.action(cmd),true,cmd);
 return api
}
const driver=game(),{cup,cars,routes,screen,stored,click,finish,garage}=driver;
assert.equal(cup.weekAt(monday-1),-1);
assert.equal(cup.weekAt(monday),0);
assert.equal(cup.weekAt(monday+week-1),0);
assert.equal(cup.weekAt(monday+week),1);
const grids=new Set();
for(let w=0;w<27;w++){
 const stages=cup.build(w);
 assert.deepEqual(stages.map(s=>s.route.city),['Bengaluru','Kolkata','Delhi']);
 const signature=grid=>JSON.stringify(grid.map(s=>[s.section,s.car,s.hour,s.rain]));
 grids.add(signature(stages));
 assert.equal(signature(stages),signature(cup.build(w-27)));
 for(const [i,s] of stages.entries()){
  const {route,from,to}=s.section;
  assert.equal(s.k,i);
  assert.equal(s.i,route);
  assert.ok(from>=0&&to>from&&to<routes[route].stops.length);
  assert.deepEqual(s.route.stops,routes[route].stops.slice(from,to+1));
  assert.ok(s.route.length>=1000&&s.route.length<=1500);
  assert.equal(cars[s.car].builds[s.map].stage,0);
  assert.ok(s.gold>0&&s.gold<s.silver)
 }
}
assert.equal(grids.size,27);
const initial=garage(),key='cup-v1-2026-12-14';
click('cup');
assert.equal(new URL(cup.challenge()).hash,'');
click('cupGo');
assert.equal(driver.run.daily.k,0);
assert.equal(driver.run.route.length,1451);
assert.equal(driver.run.daily.retry,false);
assert.deepEqual(garage().slice(-4),['manual','IST','off','auto']);
finish(50.25,1,1);
assert.match(screen.html,/\+3s/);
assert.match(screen.html,/\+5s/);
assert.match(screen.html,/Silver/);
assert.match(screen.html,/logSplits/);
const partial=cup.challenge();
assert.equal(stored[key][0].cs,5825);
assert.deepEqual(cup.parseLink(partial).rivals.map(r=>r.cs),[5825,0,0]);
click('cupRetry');
assert.equal(driver.run.tape.total,58.25);
assert.equal(driver.run.daily.retry,true);
finish(63);
assert.match(screen.html,/slower/);
assert.equal(cup.challenge(),partial);
click('cupRetry');
finish(49.25);
assert.equal(stored[key][0].cs,4925);
click('cupNext');
finish(50);
click('cupNext');
assert.equal(driver.run.daily.clincher,true);
finish(46);
assert.equal(screen.title,'Cup complete');
assert.match(screen.html,/Gold Cup · 02:25\.25/);
assert.ok(!Object.keys(stored).some(k=>k.startsWith('daily-')));
const link=cup.challenge(),url=new URL(link);
assert.equal(url.searchParams.get('play'),'cup');
assert.equal(url.searchParams.get('week'),'0');
assert.ok(cup.parseLink(link).rivals.every(r=>r.code));
click('cupView');
assert.deepEqual(garage(),initial);
const saved=game(stored);
saved.click('cup');
assert.equal(saved.cup.challenge(),link);
saved.click('cupPick1');
saved.click('cupGo');
assert.equal(saved.run.tape.total,50);
assert.equal(saved.run.daily.k,1);

// A fresh browser opening a prior week's challenge gets the original grid, not a PB.
now+=week;
const friend=game({},link);
friend.cup.open(true);
assert.match(friend.screen.html,/Friend ghost/);
friend.click('cupGo');
assert.equal(friend.run.daily.week,0);
assert.equal(friend.run.tape.total,49.25);
friend.finish(48);
assert.match(friend.screen.html,/1\.25s ahead vs friend/);
assert.deepEqual(friend.stored[key].map(r=>r.cs),[4800,0,0]);
const fresh=game(stored);
fresh.click('cup');
assert.equal(new URL(fresh.cup.challenge()).hash,'');
assert.match(fresh.screen.html,/Previous cups/);
fresh.click('cupPast1');
assert.equal(fresh.cup.challenge(),link);
fresh.click('cupCurrent');
assert.equal(new URL(fresh.cup.challenge()).hash,'');
const single=game({},'https://example.test/rush/?play=cup&week=0#times=0.5000.0');
single.cup.open(true);single.click('cupGo');
assert.equal(single.run.daily.k,1);
for(const bad of ['99999','-99999','x','', '0.1']){
 const u=new URL(link);u.searchParams.set('week',bad);
 const parsed=cup.parseLink(u.href);
 assert.equal(parsed.w,1);
 assert.ok(parsed.rivals.every(r=>!r.cs&&!r.code))
}
for(const bad of ['1.999999.NaN','4925.5000','1e4.-1.240001']){
 url.hash='times='+bad+'&runs=bad.bad.bad';
 assert.ok(cup.parseLink(url.href).rivals.every(r=>!r.cs&&!r.code))
}
// Missing and oversized traces still leave valid time targets.
url.hash='times=4925.5000.4600&runs=broken..';
const timed=game({},url.href);
timed.cup.open(true);
timed.click('cupGo');
assert.equal(timed.run.tape,null);
assert.equal(timed.run.daily.target,49.25);
timed.finish(400);
const longRun=timed.cup.parseLink(timed.cup.challenge());
assert.deepEqual(longRun.rivals[0],{cs:40000,code:''});
const mismatch=new URL(link);
mismatch.hash=mismatch.hash.replace('4925.5000.4600','4926.5000.4600');
const rivals=cup.parseLink(mismatch.href).rivals;
assert.deepEqual(rivals[0],{cs:4926,code:''});
assert.ok(rivals[1].code&&rivals[2].code);
console.log('City Cup passed: weekly grids, penalties, retries, best times and friend replays.');
