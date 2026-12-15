'use strict';
// End-to-end in the headless clock and real game loop. Run node tests/jam.cjs [public directory].
const fs=require('node:fs'),assert=require('node:assert/strict');
const raw=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0];
const source=raw.includes("'jam'")?raw:raw.replace("'trafficflow',","'trafficflow','jam',");
const {createBrowser}=new Function('require',source+';return {createBrowser}')(require);
for(const id of ['cooke','east','square','fly','satellite']){
 const b=createBrowser(),a=b.a;
 a.setup(0,a.routes.find(r=>r.id===id).i,1,1,'jam');b.startLine();
 const g=a.state,t=g.jam.focus,q=t.queue;
 assert.equal(q.rows.length,g.route.lanes*2);assert.match(b.el('#jamCue').textContent,/Queue/);
 assert.ok(!g.rival);assert.ok(q.wait>=3&&q.wait<=5);
 b.key('KeyW');
 let held=false,waited=false,open=false;
 for(let i=0;i<420;i++){
   b.tick(50);
   const label=b.el('#jamCue').textContent;
   if(!q.green&&g.v<1&&g.dist>40)held=true;
   if(!waited&&label.startsWith('Hold')){
     waited=true;
     const wait=q.wait;b.key('KeyP');b.wait(500);assert.equal(q.wait,wait);b.key('KeyP');b.key('KeyW');
   }
   const lines=[t,...q.rows];
   for(let j=0;j<lines.length;j++)for(let k=0;k<j;k++){
     const u=lines[j],v=lines[k];
     assert.ok(Math.abs(u.x-v.x)>=2.35||Math.abs(u.z-v.z)>6,'overlap '+id);
   }
   if(q.green>=2.6){
     assert.match(label,/Go/);assert.equal(g.hits,0);
     assert.ok(q.rows.every(v=>v.x*q.side<g.route.lanes*1.825-3.5));
     open=true;break
   }
 }
 assert.ok(held&&waited&&open,id+' did not complete a stop and release');
 assert.ok(g.traffic.every((v,i)=>!i||v.z>=g.traffic[i-1].z));
 if(id==='square'||id==='east'){
   for(let i=0;i<16000&&a.mode==='drive';i++)b.tick(50);
   assert.equal(a.mode,'done',id+' jam did not finish');assert.ok(Number.isFinite(g.time));
 }
}
console.log('PASS 5 jam routes, 2/3 lanes, countdown, pause, stop assist, green gaps and 2 full drives');
