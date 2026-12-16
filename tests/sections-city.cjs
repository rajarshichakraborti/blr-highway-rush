'use strict';
// node sections-city.cjs [public dir] — no browser, fetch or persisted writes.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=process.argv[2]||path.resolve('.');
const source=['data','routes','drive','tuning','conditions','missions','adaptive','trafficflow'].map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
const document={addEventListener(){}},window={location:new URL('https://game.test/')},storage={set(){}};
let prefs={drive:1,density:'live',light:'clock',hour:-1,view:'chase',tuner:'catalogue',opponent:'solo',rain:0,job:null},ri=0,ci=0,panel='routes',dealerPref=false,tune=1;
const fetch=undefined,navigator={onLine:false};
eval(source+`
roadFeed.load=async()=>{};
assert.equal(routes.length,27);assert.equal(cars.length,15);
let choices=0,paths=0,signalCount=0;
function roundTrip(r,map,car,hour,traffic='live',job=null){
  ci=car;ri=r.i;const build=cars[car].builds[map];tune=build.stage;dealerPref=map===2;
  const wanted={tuner:build.kind,hour,density:traffic,light:'clock',job,drive:car%3,rain:map%2,opponent:['solo','club','pro'][map%3],view:car%2?'cockpit':'chase'};
  Object.assign(prefs,wanted);
  const key=recordKey(r);
  const hash=new URL(setupUrl()).hash;
  const options=new URLSearchParams(hash.slice(1));
  assert.equal(options.get('job'),job||'');assert.equal(options.get('tune'),String(map));
  ci=ri=tune=0;dealerPref=false;
  Object.assign(prefs,{tuner:'sport',density:'empty',light:'route',hour:7,view:'chase',job:null,drive:0,rain:0,opponent:'pro',section:null,longDrive:false});
  window.location.hash=hash;openChallenge();
  assert.equal(ri,r.i);assert.equal(ci,car);assert.equal(mapIndex(),map);assert.equal(tune,build.stage);
  for(const [key,value] of Object.entries(wanted))if(key!=='tuner'||map)assert.equal(prefs[key],value,key);
  const v=selectedRoute();
  assert.equal(v.length,r.length);assert.equal(v.from,r.from);assert.equal(v.to,r.to);
  assert.equal(v.longDrive,r.longDrive);assert.equal(recordKey(v),key);
  assert.equal(missionOf(v)?.id||null,job);
}
for (const r of routes) {
 for(const long of [false,true]){
  const orig=runRoute(r.i,long),q=course(orig);
  for(let from=0;from<r.stops.length-1;from++){
   for(let to=from+1;to<r.stops.length;to++){
    const sect={route:r.i,from,to},sub=runRoute(r.i,long,sect);
    assert.equal(sub.length,orig.marks[to]-orig.marks[from]);assert.equal(sub.at[0],0);assert.equal(sub.at.at(-1),1);assert.equal(sub.marks.at(-1),sub.length);
    assert.equal(sub.stops[0],r.stops[from]);assert.equal(sub.stops.at(-1),r.stops[to]);assert(sub.length>75);
    mapSection=sect;mapLong=long;mapRoute=r.i;
    roundTrip(sub,choices%8,Math.floor(choices/8)%cars.length,choices%25-1,['live','normal','light','empty'][from%4]);
    const g={route:sub,time:0};planSignals(g);
    assert.equal(g.lights[0],null);assert.equal(g.lights.at(-1),null);assert.equal(g.lights.length,sub.marks.length);
    for(let j=1;j<sub.marks.length-1;j++){
      const sig=signalState(g,j);if(!sig)continue;
      assert.equal(sig.z,sub.marks[j]);assert.ok(sig.timeLeft>0);signalCount++
    }
    if((to-from===1||to===from+2)&&from%3===0){
     const p=course(sub);assert.equal(p.x.length,sub.length+600);
     assert.equal(p.y[0],q.y[sub.origin]);assert.equal(p.elev[sub.length],q.elev[sub.origin+sub.length]);
     assert.equal(p.landscape.length,sub.stops.length);
     for(const d of [0,sub.length/2,sub.length]){
       const reading=roadFeed.read(sub,d,10);
       assert.ok(sub.stops.includes(reading.name));assert.ok(reading.congestion>=0&&reading.congestion<=1)
     }
     paths++
    }
    choices++;
   }
  }
 }
}
panel='result';
let jobs=0;
for(const m of errands)for(let c=0;c<cars.length;c++)for(let map=0;map<8;map++){
  const r=runRoute(routes.find(r=>r.id===(m.route||m.id)).i,false,null,!!m.reverse);
  Object.assign(prefs,{section:null,longDrive:false});roundTrip(r,map,c,[10,22,-1][jobs%3],'live',m.id);jobs++;
}
console.log(choices+' start/end links, '+paths+' detailed subroutes, '+signalCount+' valid signal placements and '+jobs+' mission links passed');
`)
