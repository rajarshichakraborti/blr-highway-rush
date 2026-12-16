'use strict';
// Run node tests/rewind.cjs [public directory]. No browser or network access.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||'.',src=fs.readFileSync(path.join(base,'rewind.js'),'utf8');
function denied(){throw new Error('Photo memory must not perform I/O')}
const forbidden=new Proxy(denied,{get:denied,set:denied});
const mem=new Function('fetch','localStorage','indexedDB','navigator','document','window',src+';return driveMemory')(...Array(6).fill(forbidden));
const player=()=>({time:0,dist:0,x:1,v:72,traffic:[]});
function verifyOrder(g){
 let stamp=g.time;
 for(let i=1;i<=mem.length(g);i++){
  const frame=mem.at(g,i);
  assert.ok(frame.time<stamp,'every prior frame must be earlier');
  stamp=frame.time
 }
}
for(const hz of [30,60,90,100,120,144,240]){
 const g=player();
 for(let i=0;i<=hz*39;i++){
  g.time=i/hz;g.dist=g.time*20;mem.step(g);
  assert.ok(mem.length(g)<=300)
 }
 assert.equal(mem.length(g),300);
 assert.equal(mem.at(g,0),g);
 assert.ok(Math.abs(mem.at(g,1).time-38.9)<1/hz+1e-6);
 assert.ok(Math.abs(mem.at(g,300).time-9)<1/hz+1e-6);
 assert.equal(mem.at(g,999).time,mem.at(g,300).time);
 verifyOrder(g);
 g.v=0;
 for(let i=0;i<250;i++){g.time+=.1;mem.step(g)}
 assert.equal(mem.length(g),300);
 assert.ok(mem.at(g,1).time<=39);
 verifyOrder(g);
 g.v=60;g.time+=.02;mem.step(g);g.time+=.001;mem.step(g);
 assert.ok(mem.at(g,1).time>64);assert.ok(mem.at(g,2).time<=39);
 verifyOrder(g);
 g.time=0;mem.step(g);
 assert.equal(mem.length(g),0,'a restarted clock drops previous pictures')
}
for(const key of ['multi','awaitThrottle']){
 const g=player();g[key]=true;
 for(let i=0;i<200;i++){g.time=i*.05;mem.step(g)}
 assert.equal(mem.length(g),0);assert.equal(mem.at(g,1),g)
}
const stopped=player();stopped.v=0;
for(let i=1;i<40;i++){stopped.time=i*.1;mem.step(stopped)}
assert.equal(mem.length(stopped),0);

const member={name:'private driver',account:'private identifier'};
const bus={type:'bus',x:-1,z:45,prevX:-.9,prevZ:44,lean:.02,speed:12,slot:6,
 boarding:{q:500,left:1},pullOut:{elapsed:.3,to:1},merge:{elapsed:.1,to:-1},
 damage:{total:8,rear:15},driver:member,queue:{rows:[]}};
const bike={type:'cycle',z:24,x:2,elapsed:.8,kind:'bike'};
const g={...player(),time:1,dist:20,x:1.5,vx:2,yaw:.06,flash:.15,hits:1,charge:.7,
 damage:{front:30,total:12},skids:[{x:.5,z:17,strength:.9}],streetUsers:[bike],
 traffic:[{type:'truck',z:-200},bus,{type:'cab',z:290},{type:'van',z:291}],
 rival:{x:-1,z:40,rival:true,damage:{total:1}},extraRivals:[{z:38,x:1}],
 pursuit:{type:'thar',z:27,phase:'cut'},motorState:{gear:2,rpm:3333},
 service:{next:2,stations:[5,14,75]},feel:{pan:.55},trafficFlow:{time:9,road:forbidden},
 hpIndex:5,workIndex:2,checkIndex:3,holes:[{z:44}],lights:[null],works:[],
 route:{id:'east'},path:forbidden,blocks:forbidden,sky:{},sprite:{},
 gps:{lat:13,lon:77},reading:forbidden,tape:forbidden,driver:member};
bus.queue.rows.push(bus);
const keys=Object.keys(g);
mem.step(g);assert.deepEqual(Object.keys(g),keys);
assert.equal(mem.at(g,1),g,'no duplicate of the current pose');
g.time+=.13;g.dist+=5;g.x=0;g.vx=0;g.yaw=0;g.flash=0;
bus.x=4;bus.prevX=3;bus.damage.total=49;bus.boarding.left=0;bus.merge.to=9;bus.pullOut.elapsed=2;
bike.elapsed=6;g.damage.total=70;g.pursuit=null;g.extraRivals[0].x=3;g.rival.damage.total=22;
g.skids[0].x=5;g.hpIndex++;g.trafficFlow.time++;g.motorState.gear++;g.service.next=3;g.feel.pan=0;
mem.step(g);g.photo={zoom:1.2,yaw:25};
const frame=mem.at(g,1);
assert.notEqual(frame,g);
for(const key of ['route','path','blocks','photo','sky','sprite','holes','lights','works'])assert.equal(frame[key],g[key]);
assert.deepEqual([frame.time,frame.dist,frame.x,frame.vx,frame.yaw,frame.flash],[1,20,1.5,2,.06,.15]);
assert.deepEqual(frame.traffic.map(t=>t.type),['bus','cab']);
const old=frame.traffic[0];
assert.deepEqual([old.x,old.prevX,old.damage.total,old.boarding.left,old.merge.to,old.pullOut.elapsed],[-1,-.9,8,1,-1,.3]);
assert.deepEqual([frame.streetUsers[0].elapsed,frame.damage.total,frame.skids[0].x,frame.hpIndex],[.8,12,.5,5]);
assert.deepEqual([frame.pursuit.phase,frame.rival.damage.total,frame.extraRivals[0].x],['cut',1,1]);
assert.deepEqual([frame.trafficFlow.time,frame.feel.pan,frame.service.next,frame.motorState.gear],[9,.55,2,2]);
for(const key of ['gps','tape','driver','reading'])assert.equal(key in frame,false);
assert.equal('driver' in old||'queue' in old||'road' in frame.trafficFlow,false);
frame.surge=1;frame.damage.total=80;old.merge.to=400;frame.traffic.length=0;
assert.equal(g.damage.total,70);assert.equal(g.traffic.length,4);assert.equal(bus.merge.to,9);
assert.equal(mem.at(g,1).damage.total,12);assert.equal(mem.at(g,1).traffic[0].merge.to,-1);
assert.equal(mem.length(player()),0);
console.log('PASS rewind cadence, wrap, idle/resume, exclusion, frozen traffic, damage, skid marks, service points, camera motion, independent renders and no I/O');

// Check the integration in the same simulation harness as the physics suite.
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
 .replace("'missions','game'","'missions','rewind','game'")
 .replace('get state(){return g}', 'driveMemory,get state(){return g}');
const createBrowser=new Function('require',harness+';return createBrowser')(require);
const a=createBrowser(),b=createBrowser();
for(const page of [a,b]){
 page.a.setup(0,2,0,1,'normal');page.startLine();
 assert.equal(page.a.driveMemory.length(page.a.state),0);
 page.key('KeyW');page.wait(32500);page.key('KeyW',false);page.a.command('pause')
}
const live=a.a.state,api=a.a.driveMemory;
assert.equal(api.length(live),300);
for(let k=300;k>0;k--){
 const shot=api.at(live,k);
 assert.equal(shot.path,live.path);assert.ok(shot.time<live.time);
 if(shot.traffic.length)shot.traffic[0].z=-200;
 shot.surge=1;shot.x=22
}
const signature=page=>{
 const s=page.a.state;
 return [s.time,s.dist,s.v,s.x,s.hits,s.passes,s.charge,s.traffic.map(o=>[o.x,o.z,o.speed])]
};
assert.equal(a.a.state,live);
assert.deepEqual(signature(a),signature(b));
for(const page of [a,b]){
 page.a.command('resume');page.key('KeyW');page.wait(4000)
}
assert.deepEqual(signature(a),signature(b));
a.a.command('pause');a.a.command('start');assert.equal(api.length(a.a.state),0);
console.log('PASS game rewind sampling, pointer identity, resume physics parity and restart isolation');
