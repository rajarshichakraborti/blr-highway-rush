'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const prefix=fs.existsSync('public/encore.js')?'public/':'';
const source=['data','routes','tuning','conditions','driver','encore']
 .map(f=>fs.readFileSync(prefix+f+'.js','utf8')).join('\n;\n');

function game(state={},write=true){
 const storage={
  get:(key,d)=>structuredClone(state[key]??d),
  set:(key,value)=>{if(write)state[key]=structuredClone(value)}
 };
 const prefs={opponent:'solo',density:'normal',hour:10,rain:0,drive:1,autoGas:0};
 const btn=(cmd,text,primary)=>'<button data-cmd="'+cmd+'" class="'+(primary?'primary':'')+'">'+text+'</button>';
 const app=Function('storage','prefs','document','btn','icon',source+
   '\n;return {encore,driverProfile,cars,routes,runRoute,specs,planSignals}')(storage,prefs,{addEventListener(){}},btn,()=>'<svg aria-hidden="true"></svg>');
 const {encore,cars,routes,runRoute,specs,planSignals}=app;
 function create(opts={}){
  const {id='cooke',reverse=false,section,car=0,map=0,long=false,saved=null,...rest}=opts;
  const i=routes.findIndex(r=>r.id===id);
  const route=runRoute(i,long,section?{route:i,...section}:null,reverse);
  const r={route,car:cars[car],stats:specs(cars[car],map),time:0,dist:0,hits:0,reds:0,
   lightAt:'day',night:false,assist:false,motorState:{manual:false},roadSim:true,...rest};
  planSignals(r);
  if(opts.seed!=null)r.lights.find(Boolean).seed+=opts.seed;
  encore.start(r,saved);
  return r
 }
 function finish(r,seconds=80){
  r.dist=r.route.length;
  r.time=seconds;
  encore.step(r);
  r.time+=r.reds*5;
  const html=encore.retry(r);
  assert.equal(html.match(/data-cmd="start"/g)?.length,1);
  assert.equal(html.match(/<button/g)?.length,1);
  assert.match(html,/class="primary"/);
  return html
 }
 return {...app,state,prefs,create,finish}
}
const a=game(),{encore,create,finish}=a;
assert.equal(encore.hint(),'');
const first=create(),initial=finish(first,80.75);
assert.match(initial,/Beat 01:20\.75/);
assert.equal(encore.retry(first),initial);
assert.match(encore.hint(),/^One clean/);
const improved=finish(create(),80.50);
assert.match(improved,/0\.25 s faster/);
assert.match(improved,/Beat 01:20\.50/);
assert.match(encore.hint(),/^2 clean/);
assert.match(finish(create(),80.50),/Matched your best/);
assert.match(finish(create({reds:1}),76),/0\.50 s off/);
assert.match(encore.hint(),/20 extra XP/);
assert.match(finish(create(),81),/Beat 01:20\.50/);
assert.deepEqual(a.state,{'solo-clean-v1':1});
const reload=game(a.state);
assert.match(reload.encore.hint(),/^One clean/);
assert.match(reload.finish(reload.create(),85),/Beat 01:25\.00/);

// Different hardware, route, section, signal, or drive settings never share a best.
const other=[
 {id:'kol-saltlake'},{id:'ring-del'},{reverse:true},{section:{from:1,to:4}},
 {car:3},{map:2},{map:4},{assist:true},{motorState:{manual:true}},
 {a4Sim:true},{lightAt:'night',night:true},{seed:.1}
];
for(const opts of other)assert.match(finish(create(opts),101),/Your time for this setup/,JSON.stringify(opts));
for(const [key,value] of Object.entries({rain:1,hour:18,drive:2,density:'light',autoGas:1})){
 const b=game(),old=b.prefs[key];
 b.finish(b.create());b.prefs[key]=value;
 assert.match(b.finish(b.create()),/Your time for this setup/);
 b.prefs[key]=old;
 const run=b.create();
 b.prefs[key]=value;b.encore.step(run);b.prefs[key]=old;
 assert.doesNotMatch(b.finish(run,72),/Beat /);
}
const changing=game();
changing.finish(changing.create());
const switched=changing.create();
switched.motorState.manual=true;changing.encore.step(switched);switched.motorState.manual=false;
assert.doesNotMatch(changing.finish(switched,73),/Beat /);
assert.match(changing.finish(changing.create(),81),/1\.00 s off/);

// Live conditions use the actual driver bonus, never a time comparison.
const live=game();
live.prefs.density='live';
const hit=live.create({hits:1,liveWeather:true});
assert.match(live.finish(hit),/20 extra XP/);
live.driverProfile.finish(hit);
const clean=live.create({liveWeather:true});
assert.match(live.finish(clean),/Go for 2/);
live.driverProfile.finish(clean);
assert.equal(clean.driverGain.xp-hit.driverGain.xp,20);
assert.match(live.finish(live.create()),/Go for 3/);
for(const opts of [{liveWeather:true},{weather:{wet:true}},{trafficFlow:{live:true}}]){
 assert.doesNotMatch(finish(create(opts)),/Beat /)
}

// Challenges and incomplete drives may use their own original action, but
// they must not record an attempt, clear a streak, or touch the career wallet.
const isolated=game({wallet:4000,'solo-clean-v1':3});
for(const opts of [{daily:{cup:true}},{daily:{event:true}},{daily:{arcade:true}},{multi:{}},
 {mission:{id:'bar'}},{rival:{}},{extraRivals:[{}]},{tharRun:true},{saved:{}},{long:true},{jam:{}}]){
 const text=isolated.finish(isolated.create(opts));
 assert.doesNotMatch(text,/encoreTarget/);
 if(opts.rival)assert.match(text,/Rematch/)
}
const chase=isolated.create();
chase.pursuit={};isolated.encore.step(chase);chase.pursuit=null;
assert.doesNotMatch(isolated.finish(chase),/encoreTarget/);
const partial=isolated.create();partial.time=40;partial.dist=30;
assert.doesNotMatch(isolated.encore.retry(partial),/encoreTarget/);
assert.deepEqual(isolated.state,{wallet:4000,'solo-clean-v1':3});
const blocked=game({'solo-clean-v1':'<svg onload=alert(1)>'},false);
assert.equal(blocked.encore.hint(),'');
blocked.finish(blocked.create());
assert.match(blocked.encore.hint(),/^One clean/);
console.log('PASS solo replay goals, matched setups, transient controls, local streak, XP, retry and mode isolation.');
