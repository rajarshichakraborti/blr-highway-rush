'use strict';

// Recent photo poses only. A drive owns its history through a weak key, so
// replacing the live race releases the whole buffer without a teardown hook.
const driveMemory=(()=>{
 const history=new WeakMap(),limit=300,period=.1;
 // Reserve one slot for a sample at the live instant. Scrubbing one step
 // back must always show a strictly earlier moment.
 const capacity=limit+1;

 const damage=d=>d&&({front:d.front,rear:d.rear,left:d.left,right:d.right,total:d.total});
 const turn=m=>m&&({elapsed:m.elapsed,seconds:m.seconds,home:m.home,to:m.to,hold:m.hold});
 function actor(o){
  if(!o)return o;
  return {
   type:o.type,kind:o.kind,w:o.w,x:o.x,z:o.z,prevX:o.prevX,prevZ:o.prevZ,
   v:o.v,vx:o.vx,speed:o.speed,lean:o.lean,yaw:o.yaw,brake:o.brake,
   side:o.side,elapsed:o.elapsed,phase:o.phase,passed:o.passed,hit:o.hit,
   hidden:o.hidden,hornUntil:o.hornUntil,slot:o.slot,q:o.q,
   special:o.special,flashUntil:o.flashUntil,incidentUntil:o.incidentUntil,cautionUntil:o.cautionUntil,
   paint:o.paint,stripe:o.stripe,queued:o.queued,
   rival:o.rival,ghost:o.ghost,car:o.car,art:o.art,road:o.road,finishTime:o.finishTime,
   damage:damage(o.damage),merge:turn(o.merge),pullOut:turn(o.pullOut),
   boarding:o.boarding&&{q:o.boarding.q,left:o.boarding.left,fare:o.boarding.fare}
  }
 }
 function traffic(list,dist){
  // Cover the orbit camera behind us and the furthest classic draw ahead.
  // The traffic solver already flattens jam rows into this list.
  const seen=[];
  for(const o of list){
   if(o.z<dist-120||o.z>dist+270)continue;
   seen.push(actor(o));
   if(seen.length===64)break
  }
  return seen
 }
 function pose(g){
  const m=g.motorState,f=g.service;
  return {
   rushRide:g.rushRide?{...g.rushRide}:null,time:g.time,dist:g.dist,charge:g.charge,v:g.v,x:g.x,vx:g.vx,yaw:g.yaw,steer:g.steer,bodyRoll:g.bodyRoll,
   longG:g.longG,drift:g.drift,boost:g.boost,brake:g.brake,assistBraking:g.assistBraking,
   wall:g.wall,rough:g.rough,flash:g.flash,bump:g.bump,surge:g.surge,lensTime:g.time,
   checkpoint:g.checkpoint,hpIndex:g.hpIndex,checkIndex:g.checkIndex,workIndex:g.workIndex,
   feel:g.feel&&{...g.feel},
   hits:g.hits,passes:g.passes,damage:damage(g.damage),wiper:g.wiper,wipeClock:g.wipeClock,indicator:g.indicator,
   motorState:m&&{manual:m.manual,heat:m.heat,gear:m.gear,rpm:m.rpm,rev:m.rev,cvt:m.cvt},
   service:f&&{next:f.next,stations:f.stations},
   trafficFlow:g.trafficFlow&&{time:g.trafficFlow.time},
   traffic:traffic(g.traffic||[],g.dist),streetUsers:g.streetUsers?.map(actor),
   pursuit:actor(g.pursuit),rival:actor(g.rival),extraRivals:g.extraRivals?.map(actor),
   skids:g.skids?.map(p=>({x:p.x,z:p.z,strength:p.strength}))
  }
 }
 function step(g){
  if(!g||g.multi||g.awaitThrottle||!Number.isFinite(g.time))return;
  const now=g.time;
  let h=history.get(g);
  if(!h||now<h.last){
   h={frames:new Array(capacity),head:0,count:0,last:now,due:now};
   history.set(g,h)
  }
  h.last=now;
  if(!(g.v>0)||now+1e-7<h.due)return;
  h.frames[h.head]=pose(g);
  h.head=(h.head+1)%capacity;
  if(h.count<capacity)h.count++;
  // Keep fractional steps on cadence, but don't backfill an idle period.
  h.due=(now-h.due>=period?now:h.due)+period
 }
 function skip(h,g){return h.frames[(h.head+limit)%capacity].time>=g.time?1:0}
 function length(g){
  const h=g&&!g.multi&&history.get(g);
  return h?.count?Math.min(limit,h.count-skip(h,g)):0
 }
 function at(g,k){
  const index=Math.min(Math.trunc(k),length(g));
  if(!(index>0))return g;
  const h=history.get(g);
  const saved=h.frames[(h.head-index-skip(h,g)+capacity)%capacity];
  return view(g,saved)
 }
 // Clip references are immutable snapshots already in the ring. Keep at most
 // 36 of them per saved moment, even after the next 30 s overwrite the ring.
 function clip(g,from,to){
  const h=g&&!g.multi&&history.get(g);
  if(!h?.count)return null;
  const frames=[];
  for(let n=1;n<=h.count&&frames.length<36;n++){
   const f=h.frames[(h.head-n+capacity)%capacity];
   if(f.time<from)break;
   if(f.time<=to)frames.push(f)
  }
  if(frames.length<7)return null;
  frames.reverse();
  return {length:frames.length,at:(run,n)=>view(run,frames[n])}
 }
 function view(g,saved){
  // Give renderers a fresh pose even when revisiting the same frame. Never
  // retain scene data, user input, GPS, network identities or a full game.
  const frame=pose(saved);
  frame.route=g.route;frame.path=g.path;frame.blocks=g.blocks;frame.photo=g.photo;
  frame.car=g.car;frame.stats=g.stats;frame.index=g.index;frame.half=g.half;
  frame.night=g.night;frame.sky=g.sky;frame.sprite=g.sprite;frame.street=g.street;
  frame.views=g.views;frame.districts=g.districts;frame.gates=g.gates;
  frame.lights=g.lights;frame.holes=g.holes;frame.works=g.works;frame.speedChecks=g.speedChecks;
  return frame
 }
 return {step,length,at,clip}
})();
