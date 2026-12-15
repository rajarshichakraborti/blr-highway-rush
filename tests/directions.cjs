// Run node tests/directions.cjs [public directory] with no online services.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','routes','drive','tuning','conditions','missions'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
const window={location:new URL('https://game.test/')},document={addEventListener(){}};
const store=new Map(),storage={set(k,v){store.set(k,JSON.parse(JSON.stringify(v)))},get(k){return store.get(k)}};
let panel='result',prefs={drive:1,density:'live',hour:-1,light:'clock',view:'chase',tuner:'catalogue',opponent:'solo',rain:0,job:null};
let ci=0,ri=0,tune=0,dealerPref=false,g,mode='drive',resumed;
function start(saved){resumed=saved}
function showCar(i){ci=i}
function showRoute(i){ri=i}
eval(source+`
let count=0,geometries=0;
for(const r of routes)for(const long of [true,false]){
 const normal=runRoute(r.i,long),path=course(normal);
 for(let from=0;from<r.stops.length-1;from++)for(let to=from+1;to<r.stops.length;to++){
   const section={route:r.i,from,to};
   const a=runRoute(r.i,long,section,false),b=runRoute(r.i,long,section,true);
   assert.notEqual(recordKey(a),recordKey(b));
   assert.equal(b.length,a.length);
   assert.deepEqual(b.stops,[...a.stops].reverse());
   assert.deepEqual(b.points,[...a.points].reverse());
   assert.deepEqual(b.marks,[...a.marks].reverse().map(m=>a.length-m));
   assert.equal(b.at[0],0);assert.equal(b.at.at(-1),1);
   assert.equal(directionLabel(b,true),b.loop?'Anticlockwise':'To '+r.stops[from]);
   assert.equal(directionLabel(a,false),a.loop?'Clockwise':'To '+r.stops[to]);
   const form=endpoints(b);
   assert.ok(form.indexOf('data-end="to"')<form.indexOf('data-end="from"'));
   assert.ok(form.includes('value="'+to+'" selected'));assert.ok(form.includes('value="'+from+'" selected'));
   ri=r.i;Object.assign(prefs,{reverse:true,section,longDrive:long});
   const url=setupUrl();prefs.reverse=false;ri=-1;
   window.location.hash=new URL(url).hash;openChallenge();
   assert.equal(selectedRoute().reverse,true);assert.deepEqual(selectedRoute().marks,b.marks);
   const state={route:b};planSignals(state);
   state.lights.forEach((signal,j)=>{if(signal)assert.equal(signal.z,b.marks[j])});
   if(!b.custom||to===from+1&&from%4===0){
     const back=course(b),end=normal.marks[to];
     assert.equal(back.x.length,b.length+600);
     assert.deepEqual(back.landscape.map(f=>f.z),b.marks);
     for(let j=1;j<=b.length;j+=17){
       assert.equal(back.elev[j],path.elev[end-j]);
       assert.equal(back.y[j],path.y[end-j]);
       assert.equal(back.curve[j],Math.fround(path.heading[end-j]-path.heading[end-j+1]));
       assert.ok(Number.isFinite(back.x[j]));
     }
     for(const f of back.features)assert.ok(path.features.some(q=>q.from===end-f.to&&q.to===end-f.from&&q.title===f.title));
     geometries++
   }
   count++
 }
}
ri=16;Object.assign(prefs,{reverse:true,longDrive:true,section:null});
g={route:selectedRoute(),dist:74};saveTrip();prefs.reverse=false;loadTrip();
assert.ok(selectedRoute().reverse);assert.equal(resumed.dist,74);
prefs.job='cooke';assert.equal(selectedRoute().reverse,false);
window.location.hash='#route=cooke&job=cooke&reverse=1';openChallenge();assert.equal(selectedRoute().reverse,false);
window.location.hash='#route=cooke';prefs.reverse=true;openChallenge();assert.equal(selectedRoute().reverse,false);
console.log(count+' reversed route links and '+geometries+' mirrored landscapes passed. Checked saved trips, missions and legacy links.');
`);
