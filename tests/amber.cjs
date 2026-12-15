'use strict';
// Check the game clock at every bonus boundary using actual scoring and saves.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=process.argv[2]||path.resolve('.');
const code=['data','routes','drive','conditions','hazards'].map(name=>fs.readFileSync(path.join(base,name+'.js'),'utf8')).join('\n;\n');
const prefs={hour:10},ci=0,tune=0,dealerPref=false,mode='drive',document={addEventListener(){}};
const sound={tick(){}},nodes={},$=key=>nodes[key]??={hidden:true};
let g,saved,announcement;
const storage={set(k,val){assert.equal(k,'trip');saved=JSON.parse(JSON.stringify(val))}};
function message(text){announcement=text}
let depth=0,stars=0;
const ctx=new Proxy({save(){depth++},restore(){depth--},createRadialGradient(){return {addColorStop(){}}},lineTo(){stars++}},{get:(o,k)=>o[k]||(()=>{})});
const {runRoute,routes,planSignals,signalState,checkLight,signalHUD,signalArt,surfacePlan,surfaceHUD,surfaceResult,gamePoints,saveTrip,issueChallan,speedCheckItems,speedCheckArt,surfaceTick}=
 eval(code+'\n;({runRoute,routes,planSignals,signalState,checkLight,signalHUD,signalArt,surfacePlan,surfaceHUD,surfaceResult,gamePoints,saveTrip,issueChallan,speedCheckItems,speedCheckArt,surfaceTick})');
const index=routes.findIndex(r=>r.id==='cooke');
function init(old,reverse=false,section=null){
 g={route:runRoute(index,true,section,reverse),dist:200,v:100,boost:true,charge:.6,passes:3,time:0,
   hits:0,x:0,peak:100,half:4,checkpoint:0,reds:0};
 surfacePlan(g,old);planSignals(g)
}
init();
assert(g.lights.some(l=>l?.officer));assert(g.lights.some(l=>l&&!l.officer));
const positions=g.lights.map(l=>l?.officer);
init(null,true);assert.deepEqual(g.lights.map(l=>l?.officer),positions.slice().reverse());
init(null,true,{route:index,from:1,to:5});assert.deepEqual(g.lights.slice(1,-1).map(l=>l?.officer),positions.slice(2,5).reverse());
init();
function cross(phase,officer){
 const light=g.lights[1];
 Object.assign(light,{period:10,amber:1.65,red:3,z:300,seed:0,officer});
 g.time=phase;g.dist=290;g.v=100;g.boost=true;g.charge=.6;announcement='';
 signalHUD(g);assert.equal($('#signalCue').hidden,false);
 assert.equal($('#signalCue').textContent.includes('★ Cop'),officer);
 stars=0;signalArt(g,1,{x:200,y:150,u:30});assert.equal(depth,0);assert.equal(stars>0,officer);
 const old=gamePoints(g);
 checkLight(g,289);assert.equal(gamePoints(g),old);
 g.dist=300;checkLight(g,299);const points=gamePoints(g);
 checkLight(g,300);assert.equal(gamePoints(g),points);
 return points-old
}
assert.equal(cross(8.999,false),0);
assert.equal(cross(9,true),50);assert.equal(g.v,100);assert.equal(g.charge,.6);
assert.equal(cross(9.999,false),50);assert.match(announcement,/50 pts/);
assert.equal(cross(10,false),15);assert.match(announcement,/15 pts.*5 s/);
assert.equal(g.v,61);assert.equal(g.boost,false);assert(Math.abs(g.charge-.4)<1e-8);
assert.equal(cross(10.01,true),0);assert.equal(g.reds,2);assert.equal(g.v,61);
assert.equal(cross(13,false),0);assert.equal(g.reds,2);
assert.equal(g.lateAmbers,2);assert.equal(g.unstaffedReds,1);
g.dodges=2;assert.equal(gamePoints(g),165);
surfaceHUD(g);assert.equal($('#potholePoints').textContent,'165 pts');
assert.match(surfaceResult(),/2 × 50.*1 × 15.*165 pts/);
g.multi=true;assert.equal(gamePoints(g),195);surfaceHUD(g);assert.equal($('#potholePoints').textContent,'195 pts');
assert.match(surfaceResult(),/3 × 10.*195 pts/);
g.multi=false;saveTrip();init(saved);assert.equal(gamePoints(g),165);
init({dodges:1});assert.equal(gamePoints(g),25);
console.log('Amber passed. Timing boundaries, officer art, red penalties, reverse and custom drives, point totals, multiplayer and legacy saves.');
// Fictional fines are a separate ledger. They cannot change points or timing.
init();
assert.equal(cross(10,false),15);assert.equal(g.challans.red,0);
assert.equal(cross(10,true),0);assert.equal(g.challans.red,1);
surfaceHUD(g);assert.match($('#challanTag').textContent,/Signal challan.*₹500/);
assert.match(surfaceResult(),/Staffed red light × 1 · ₹500/);
const before=gamePoints(g);
assert(g.speedChecks.length>=3);
g.holes=[];g.works=[];g.time+=3;
function gate(speed){
  const c=g.speedChecks[g.checkIndex];g.dist=c.z-361;g.time+=5;
  surfaceHUD(g);assert($('#challanTag').hidden);
  g.dist=c.z-360;surfaceHUD(g);
  assert(!$('#challanTag').hidden);assert.match($('#challanTag').textContent,/Check 80 km\/h · 360 m/);
  const items=[];speedCheckItems(g,c.z-1,c.z+1,items);assert.equal(items[0],c);
  speedCheckArt(g,c,{x:200,y:140,u:15});assert.equal(depth,0);
  g.v=speed;g.dist=c.z;
  const time=g.time;
  surfaceTick(g,c.z-1,.01);surfaceTick(g,c.z,.01);surfaceHUD(g);
  assert.equal(g.time,time);assert.equal(g.v,speed);assert.equal(gamePoints(g),before);
}
gate(80);assert.equal(g.challans.speed,0);assert($('#challanTag').hidden);
gate(81);assert.equal(g.challans.speed,1);assert.match($('#challanTag').textContent,/₹1,000/);
gate(140);assert.equal(g.challans.repeat,1);assert.match($('#challanTag').textContent,/₹1,500/);
issueChallan(g,'pedestrian');assert.equal(g.challans.pedestrian,1);assert.match(surfaceResult(),/Game challans · ₹5,000/);
saveTrip();g.dist=saved.dist;surfacePlan(g,saved);assert.equal(g.challans.speed,1);assert.equal(g.challans.repeat,1);
assert(g.speedChecks.every(c=>c.z>saved.dist));assert.match(surfaceResult(),/Game challans · ₹5,000/);
g.daily={};surfacePlan(g);assert.equal(g.speedChecks.length,0);issueChallan(g,'red');assert.doesNotMatch(surfaceResult(),/challan/);
console.log('Challans passed. Staffed red, warnings, speeding, repeat speed check, pedestrian contact, save, daily exclusions and score isolation.');
