// Run node scripts/traffic43.cjs [public directory] without a browser.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const src=['data','routes','trafficflow','traffic','adaptive','handling'].map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n;\n');
const api=Function('gameHour','sound','message','impact',src+
 ';return {routes,cars,runRoute,course,prepareTraffic,moveTraffic,mergeFromKerb,autoStep,bikeFilter,streetDriver,roadFeed,localTrafficDetail,cityShoulder}')(
 ()=>9,{enabled:false,tick(){}},()=>{},()=>assert.fail('stationary driver struck by through traffic'));
function drive(id,flags={},density='normal'){
 const r=api.routes.find(r=>r.id===id),route=api.runRoute(r.i,false);
 const g={car:api.cars[0],route,path:api.course(route),v:0,dist:0,x:0,vx:0,time:0,passes:0,charge:1,hits:0,inv:0,...flags};
 api.prepareTraffic(g,density);return g
}
const style=type=>api.streetDriver({type,phase:1.63},'Bengaluru');
assert.ok(style('bike').launch>style('auto').launch&&style('auto').launch>style('bus').launch);
assert.ok(style('bus').headway>style('cab').headway&&style('cab').headway>style('bike').headway);
assert.ok(style('auto').speedCap<style('bike').speedCap);
for(const id of ['east','cooke','ring-del','kol-howrah','kol-saltlake']){
 const g=drive(id);
 assert.deepEqual(g.traffic,drive(id).traffic);
 assert.ok(g.traffic.every(t=>t.driver));
 for(const flags of [{daily:{key:'2026-12-15'}},{daily:{cup:true,key:'2026-12-14'}},{multi:{}},{mission:{}}]){
   const race=drive(id,flags);
   assert.ok(!race.trafficFlow.street&&race.traffic.every(t=>!t.driver));
 }
 for(const density of ['jam','light'])assert.ok(!drive(id,{},density).trafficFlow.street);
 const estimate=api.roadFeed.read(g.route,0,9,true);
 assert.equal(estimate.live,false);assert.ok(estimate.congestion>api.roadFeed.read(g.route,0,2,true).congestion)
}
// Follow a bus and cab all the way to their left-hand bays and back into
// traffic. A stop must end by itself, and no follower may cross its bumper.
for(const hz of [30,60,120])for(const type of ['bus','cab']){
 const g=drive(type==='bus'?'cooke':'kol-howrah'),f=g.trafficFlow;
 const home=-(g.route.lanes-1)*1.825;
 const lead={...f.create(0,0,85)[0],type,x:home,driver:style(type),pickup:type==='cab',v:11,speed:11,
   boarding:{q:124,left:1.85},merge:null,pullOut:null,rowdy:null};
 const rear={...lead,type:'auto',slot:-1,driver:style('auto'),q:70,z:f.road.world(70),boarding:null,pickup:false};
 g.traffic=[rear,lead];
 let low=home,still=0,slowestRear=Infinity;
 for(let n=0;n<14*hz;n++){
   const prior=lead.x;
   g.time+=1/hz;api.moveTraffic(g,1/hz);
   low=Math.min(low,lead.x);
   assert.ok(Math.abs(lead.x-prior)<=1.351/hz);
   assert.ok(rear.q<=lead.q-13+1e-6);
   if(lead.v<.1&&lead.boarding)still+=1/hz;
   slowestRear=Math.min(slowestRear,rear.v);
 }
 assert.ok(low<home-(type==='bus'?.25:.5));
 assert.ok(lead.q>142&&lead.x===home&&!lead.boarding&&rear.v>2);
 assert.ok(still>1.7&&still<2.1);
 assert.ok(slowestRear<2.5,'rear car slowed for passenger stop')
}
// A tightly packed queue starts a fraction of a second after the leader.
for(const hz of [30,60,120]){
 const g=drive('cooke'),f=g.trafficFlow;
 const lead={...f.create(0,0,100)[0],type:'bus',x:-1.825,driver:style('bus'),v:0,speed:0,boarding:{q:100,left:.5},merge:null,pullOut:null,rowdy:null};
 const rear={...lead,slot:-1,q:87,z:f.road.world(87),boarding:null,driver:style('cab'),type:'cab'};
 g.traffic=[rear,lead];
 let lag=0;
 for(let n=0;n<2*hz;n++){
   g.time+=1/hz;api.moveTraffic(g,1/hz);
   if(lead.v>.02&&rear.v<.001)lag+=1/hz
 }
 assert.ok(lag>=rear.driver.delay-.06&&lag<=rear.driver.delay+.16);
 assert.ok(rear.v>1&&rear.q>=87)
}
// Holding the gas behind a slow vehicle must not recycle its whole fleet
// when the back of a stretched packet exits the simulation.
{
 const g=drive('full'),f=g.trafficFlow;
 g.dist=1150;
 const q=f.road.coordinate(g.dist);
 const make=q=>({...f.create(0,0,q)[0],q,z:f.road.world(q),x:3.65,type:'cab',merge:null,pullOut:null,boarding:null,rowdy:null});
 const back=make(q-460),visible=make(q+40),front=make(q+690);
 g.traffic=[back,visible,front];api.moveTraffic(g,1/60);
 assert.ok(g.traffic.includes(visible),'vehicle disappeared while still in view');
 assert.equal(g.x,0)
}
// A driver already on the shoulder should ease back onto the road before
// a barrier, including at high speeds and with overlapping exclusions.
{
 const g={route:{urban:true},path:{features:[{from:40,to:65}]},works:[{start:92,end:112}],dist:0};
 let last=api.cityShoulder(g);
 assert.equal(last,.86);
 for(g.dist=1;g.dist<=145;g.dist++){
   const room=api.cityShoulder(g);
   assert.ok(room>=0&&room<=.86&&Math.abs(room-last)<.054);
   if(g.dist>=32&&g.dist<=73||g.dist>=82&&g.dist<=122)assert.equal(room,0);
   last=room;
 }
 assert.equal(last,.86);
 for(const flags of [{daily:{}},{tharRun:{}},{route:{urban:true,deck:'airport'}}]){
   assert.equal(api.cityShoulder({...g,...flags}),0)
 }
}
// A rider waits for a faster rival approaching from behind. An interrupted
// merge may never become a surprise lane change alongside the player.
{
 const g=drive('east'),rider=g.traffic.find(t=>t.merge);
 g.dist=rider.z-30;g.v=75;
 const from=rider.x,target=rider.merge.to;
 g.rival={z:rider.z-15,x:target,v:160};
 api.mergeFromKerb(g,rider,.03);
 assert.equal(rider.x,from);assert.equal(rider.merge.elapsed,0);
 g.rival.ghost=true;api.mergeFromKerb(g,rider,.03);
 assert.ok(rider.merge.elapsed>0);
 const current=rider.x;g.dist=rider.z-3;
 api.mergeFromKerb(g,rider,.03);
 assert.equal(rider.x,current);assert.equal(rider.merge,null)
}
{
 const g=drive('east'),rider={z:50,x:-3.65,speed:7,driver:style('bike'),slot:1,type:'bike'};
 g.traffic=[rider];g.v=40;
 for(let i=0;i<130;i++)api.bikeFilter(g,rider,.02,[]);
 assert.ok(rider.x>-2.8&&rider.x<-2.5);
 g.dist=43;api.bikeFilter(g,rider,.02,[]);
 assert.equal(rider.returnLane,-3.65);assert.equal(rider.lean,0)
}
{
 const g=drive('kol-howrah'),cab={type:'cab',q:20,speed:0,pickup:true,boarding:{q:20,left:1.2}};
 const lamps=[];
 const c={save(){},restore(){},translate(){},transform(){},scale(){},fillRect(){lamps.push(this.fillStyle)}};
 for(const time of [0,.4]){
   g.time=time;
   api.localTrafficDetail(c,g,cab,0,0,38,26,{height:584,width:800})
 }
 assert.equal(lamps.filter(x=>x==='#ff4d3d').length,4);
 assert.equal(lamps.filter(x=>x==='#ffad22').length,1);
}
console.log('PASS seeded driver styles, fixed race grids, kerb stops, restart delays, shoulder taper, bike filtering, merge anticipation and taxi lights');
