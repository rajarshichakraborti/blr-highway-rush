'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('public/'+f+'.js','utf8');
const src=['data','routes','trafficflow','traffic','banter','roadcars','original'].map(read).join('\n;\n');
const prints=[];
function canvas(){
 const ctx=new Proxy({
   fillText(value){prints.push(value)},createLinearGradient(){return {addColorStop(){}}}
 },{get:(o,k)=>o[k]??(()=>{})});
 return {getContext(){return ctx}}
}
class Path{roundRect(){}arc(){}}
const store={get:(_,fallback)=>fallback,set(){}};
const {routes,runRoute,prepareTraffic,moveTraffic,driverTalk,localTrafficSprite,makeTraffic,busDestination,models}=
Function('document','Path2D','storage','gameHour',src+
 ';return {routes,runRoute,prepareTraffic,moveTraffic,driverTalk,localTrafficSprite,makeTraffic,busDestination,models:[roadCars3D,originalGarage.traffic]}')({createElement:canvas},Path,store,()=>9);
function drive(id,flags={},density='normal'){
 const route=runRoute(routes.find(r=>r.id===id).i,false);
 const g={route,time:0,x:0,dist:0,v:0,car:{width:1.9},...flags};
 prepareTraffic(g,density);return g
}
const sprites=makeTraffic();
assert.ok(prints.includes('DTC')&&prints.includes('WB 04 D 2876'));
assert.equal(localTrafficSprite(sprites,'Kolkata','cab'),sprites.kolcab);
assert.equal(localTrafficSprite(sprites,'Bengaluru','cab'),sprites.cab);
assert.equal(localTrafficSprite(sprites,'Delhi','bus'),sprites.delbus);
assert.equal(busDestination({id:'ring-del',reverse:true},0),'DHAULA KUAN');
assert.equal(busDestination({id:'outer-del'},0),'MODI MILL');
const T=Function(read('three-r180')+';return THREE')();
for(const lib of models){
 for(const [id,type,reg] of [['kol-howrah','cab','WB 04 D'],['ring-del','bus','DL 1P'],['east','bus','KA 57']]){
   const game=drive(id),o={type,z:10,v:16,slot:5};
   prints.length=0;
   const model=lib.create(T,o,game);
   model.update(o,game,1/60);
   assert.ok(prints.some(p=>p.startsWith(reg)),id);
   model.root.traverse(mesh=>{if(mesh.geometry)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))});
 }
}
for(const route of routes.filter(r=>r.city==='Kolkata')){
 const g=drive(route.id);
 assert.ok(g.traffic.some(t=>t.packet===0&&t.type==='cab'));
 assert.deepEqual(g.traffic,drive(route.id).traffic);
}
for(const id of ['east','ring-del','kol-howrah']){
 for(const flags of [{daily:{key:'2026-12-14'}},{multi:{}},{mission:{}}]){
   assert.equal(drive(id,flags).trafficFlow.region,'');
 }
 assert.equal(drive(id,{},'jam').trafficFlow.region,'');
 assert.equal(drive(id,{},'empty').trafficFlow,null);
}
const kol=drive('kol-howrah'),f=kol.trafficFlow;
const packs=Array.from({length:20},(_,k)=>f.create(k,k*4,76+k*153)).flat();
const pickups=packs.filter(t=>t.pickup);
assert.ok(pickups.length);
for(const t of pickups){
 assert.ok(t.x<0&&t.type==='cab'&&!t.pullOut&&!t.merge);
 assert.ok(kol.route.marks.every(z=>Math.abs(z-f.road.world(t.boarding.q))>=55))
}
const del=drive('ring-del'),blr=drive('east');
assert.ok(del.trafficFlow.base>drive('ring-del',{daily:{key:'2026-12-14'}}).trafficFlow.base);
assert.ok(del.traffic.some(t=>t.type==='bus'));
assert.ok(blr.traffic.some(t=>t.pullOut&&t.pullOut.wait>=56));
for(const g of [kol,del,blr]){
 for(let i=0;i<360;i++){
   g.time+=1/60;moveTraffic(g,1/60);
   for(const [j,t] of g.traffic.entries()){
     assert.ok(Number.isFinite(t.z)&&Number.isFinite(t.x)&&t.speed>=0);
     if(j){const prev=g.traffic[j-1];assert.ok(t.q-prev.q>=(prev.packet===t.packet?13:85)-1e-6)}
   }
 }
}
for(const [game,lang,type,name] of [[kol,'bn','cab','Taxi'],[del,'hi','bus','DTC'],[blr,'kn','bus','BMTC']]){
 driverTalk.set(lang);game.traffic=[{type,z:2}];driverTalk.trigger(game);
 const s=driverTalk.state(game);assert.equal(s.live.label,name);assert.equal(s.live.lang,lang);
 const prior=s.live.first;game.time+=4;driverTalk.trigger(game);assert.notEqual(prior,s.live.first);
 game.time+=13;driverTalk.step(game,false);assert.equal(s.meter,0);
}
console.log('PASS local fleets and signs in 2D and both 3D libraries, packet spacing, fixed grids, pickups, banter and cooldown');
