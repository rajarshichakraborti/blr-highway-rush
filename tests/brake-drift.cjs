// Closed-course runs using the same 10 ms input loop as the browser.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const tester=fs.readFileSync(path.join(__dirname,'qa-city.cjs'),'utf8').split('const problems=[]')[0];
const {createBrowser}=new Function('require',tester+';return {createBrowser}')(require);
function turn(id,options={}){
 const {speed=116,steer=1,mode=2,catchIt=false,brake=true,rain=false,folder='east',n=34}=options;
 const {a,key,startLine}=createBrowser();
 a.prefs.opponent='solo';a.prefs.rain=+rain;
 const car=a.cars.findIndex(c=>c.id===id);
 a.setup(car,a.routes.findIndex(r=>r.id===folder),0,mode,'empty',false,0);
 startLine();
 const g=a.state;
 g.v=speed;g.path.curve.fill(0);g.path.y.fill(0);g.x=0;
 const dir=steer>0?'KeyD':'KeyA',opposite=steer>0?'KeyA':'KeyD';
 function run(num){
  for(let t=0;t<num;t++){
   a.simulate(.01);
   assert.ok(Number.isFinite(g.v+g.x+g.yaw+g.vx+g.drift));
   assert.ok(Math.abs(g.drift)<=1);
   assert.ok(!g.skids||g.skids.length<=28);
  }
 }
 key('KeyW');run(1);key('KeyW',false);
 if(steer)key(dir);
 if(brake)key('KeyS');
 run(n);
 const data={id,side:g.drift,yaw:g.yaw,velocity:g.vx,v:g.v,tracks:g.skids?.length||0};
 key('KeyS',false);if(steer)key(dir,false);if(catchIt)key(opposite);
 run(18);data.recovery=Math.abs(g.drift);data.angle=Math.abs(g.yaw);
 key(opposite,false);run(220);data.final=Math.abs(g.drift);data.hits=g.hits;
 return data;
}
const bmw=turn('bmw'),fwd=turn('city'),awd=turn('q5'),comfort=turn('bmw',{mode:0}),caught=turn('bmw',{catchIt:true});
console.table([bmw,fwd,awd,comfort,caught,turn('bmw',{brake:false}),turn('city',{rain:true})]);
assert.ok(bmw.side>fwd.side&&bmw.side>awd.side&&bmw.side>comfort.side);
assert.ok(bmw.tracks>0&&bmw.v<turn('bmw',{brake:false}).v);
assert.ok(caught.recovery<bmw.recovery*.4&&caught.angle<bmw.angle);
for(const {id} of createBrowser().a.cars){
 for(const args of [{speed:32},{steer:0},{brake:false},{n:3}]){
   const control=turn(id,args);assert.equal(control.tracks,0,id);assert.equal(control.side,0,id)
 }
 const a=turn(id),b=turn(id,{steer:-1});
 assert.ok(a.side>.15&&a.yaw>0&&a.tracks>0,id+' brake turn');
 assert.ok(Math.abs(a.side+b.side)<1e-7&&Math.abs(a.yaw+b.yaw)<1e-7,id+' symmetry');
 assert.equal(a.final,0);
}
console.log('Brake drift, straight braking, opposite lock, low speed, rain and recovery passed on all models');
