'use strict';
// From the game root: node tests/rivals.cjs [public directory]
const fs=require('node:fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
 .replace('lastPassed,recordKey','moveRival,prepareRival,rivalHUD,rivalResult,finishRival,rivalTag,lastPassed,recordKey')
 .replace('function prepareWorld()','const W=750,H=520,raster=1;function prepareWorld()');
const {createBrowser}=new Function('require',harness+';return {createBrowser}')(require);
function grid(n=3,level='club',id='cooke',ci=0,long=false){
 const b=createBrowser(),{a}=b;
 a.prefs.opponent=level;a.prefs.bots=n;
 a.setup(ci,a.routes.find(r=>r.id===id).i,0,1,'normal',long);b.startLine();
 return b;
}
const bots=g=>[g.rival,...g.extraRivals];
for(const level of ['club','pro'])for(const id of ['cooke','east'])for(const count of [1,2,3]){
 const b=grid(count,level,id,2),{a}=b,g=a.state;
 assert.equal(bots(g).length,count);assert.equal(g.fieldSize,count+1);
 assert.equal(new Set([g.car,...bots(g).map(o=>o.car)]).size,count+1);
 assert.equal(new Set([g,...bots(g)].map(o=>[o.x,o.z||0].join(','))).size,count+1);
 if(count>1)assert.equal(b.el('#position b').textContent,count+' AI');
 b.key('KeyW');b.wait(4500);
 assert.ok(bots(g).every(o=>o.z>35&&o.v>0&&o.pro===(level==='pro')));
 if(count>1){
   assert.equal(g.rank,1+bots(g).filter(o=>o.z>g.dist).length);
   assert.equal(b.el('#position strong').textContent,'P'+g.rank+' / '+(count+1));
   assert.equal(new Set(['P'+g.rank,...bots(g).map(o=>o.tag)]).size,count+1);
 }
 b.key('KeyP');const positions=bots(g).map(o=>o.z);b.wait(1500);
 assert.deepEqual(bots(g).map(o=>o.z),positions);
 b.key('KeyP');b.key('KeyW');b.wait(500);
 assert.ok(bots(g).every((o,i)=>o.z>positions[i]));
}
for(const [level,count,id,steer] of [['club',2,'square',false],['club',2,'square',true],['pro',3,'east',true]]){
 const b=grid(count,level,id),{a}=b,g=a.state;
 b.key('KeyW');
 // Actually steer around slower traffic. A gas-only driver can spend the
 // entire 300 s time limit following one bus with no chance to overtake.
 for(let j=0;j<6000&&a.mode==='drive';j++){
   if(!steer){b.tick(50);continue}
   const lane=(g.route.lanes-1)*1.825;
   const lead=g.traffic.find(t=>t.z>=g.dist-1&&t.z<g.dist+100);
   const target=(lead?(lead.x>=0?-1:1):(g.x<=0?-1:1))*lane;
   const dx=g.x+g.vx*.18-target;
   b.key('KeyA',dx>.32);b.key('KeyD',dx<-.32);
   b.tick(50)
 }
 assert.equal(g.dist,g.route.length);
 if(steer)assert.ok(g.passes>0);
 assert.equal(a.mode,'done');
 assert.ok(g.rank>=1&&g.rank<=count+1);
 assert.ok(b.el('#modalInner').innerHTML.includes('P'+g.rank+' / '+(count+1)));
 assert.ok(bots(g).every(o=>o.z>0&&o.z<=g.route.length&&Math.abs(o.x)<=o.edge));
}
for(const [level,long] of [['solo',false],['pro',true]]){
 const b=grid(3,level,'east',0,long);assert.equal(b.a.state.rival,null);assert.deepEqual(b.a.state.extraRivals,[]);
}
for(const count of [2,3])for(let position=1;position<=count+1;position++){
 const b=grid(count),a=b.a,g=a.state;
 g.dist=g.route.length;g.awaitThrottle=false;g.time=100;g.v=150;
 // Put the primary opponent last, keeping the best time on an extra car.
 bots(g).reverse().forEach((o,j)=>{
   const done=j<position-1;
   o.v=done?0:90;o.z=g.dist-(done?0:30+j*10);o.finishTime=done?96+j:0;
 });
 a.finishRival(g,.01);a.updateHUD();
 assert.equal(g.rank,position);assert.equal(g.victory,position===1);
 assert.equal(g.bestBot,g.extraRivals.at(-1));
 assert.ok(a.rivalResult().includes('P'+position+' / '+(count+1)));
 assert.ok(a.rivalResult().includes(g.bestBot.car.name));
}
{
 const b=grid(),a=b.a,g=a.state;
 g.dist=g.route.length;g.time=100;g.v=100;g.reds=1;g.awaitThrottle=false;
 bots(g).forEach((o,j)=>{o.z=g.dist-[110,7,22][j];o.v=36});
 a.finishRival(g,.01);a.updateHUD();
 assert.equal(g.rank,3);assert.equal(g.margin,'4.30 s');
}
{
 const b=grid(),a=b.a,g=a.state;
 g.rival.finishTime=22;g.rival.z=g.route.length;
 const z=g.extraRivals[0].z;
 for(let j=0;j<100;j++){g.time+=.01;a.moveRival(g,.01)}
 assert.ok(g.extraRivals[0].z>z);assert.equal(g.rival.finishTime,22);
 const tags=[],noop=()=>{};
 const ctx={save:noop,restore:noop,translate:noop,beginPath:noop,closePath:noop,moveTo:noop,lineTo:noop,
   fill:noop,stroke:noop,roundRect:noop,measureText:()=>({width:42}),fillText:s=>tags.push(s)};
 for(const tag of ['BLUE 2','RED 1'])a.rivalTag(ctx,g,{z:g.dist+10,tag},100,150,60);
 assert.deepEqual(tags,['BLUE 2','RED 1']);
}
console.log('PASS Club and Pro grids, 1–3 AI, pause/resume, every finish position, penalties and team tags');
