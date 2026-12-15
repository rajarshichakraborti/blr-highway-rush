'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
 .replace('function prepareWorld()','const selectedAssist=()=>true; function prepareWorld()');
const {createBrowser}=new Function('require',harness+';return {createBrowser}')(require);
function init(){
 const b=createBrowser(),a=b.a;
 a.prefs.opponent='solo';a.prefs.rain=0;
 a.setup(0,a.routes.find(x=>x.id==='east').i,0,1,'empty');b.startLine();
 const g=a.state;assert.ok(g.assist);b.key('KeyW');g.path.curve.fill(0);
 return {b,a,g}
}
{
 const {a,b,g}=init();g.v=90;g.trafficFlow=null;
 g.traffic=[{x:g.x,z:58,v:0,speed:0,type:'bus',passed:false}];
 for(let i=0;i<700;i++)a.simulate(.01);
 assert.ok(g.dist>40&&g.dist<50.6&&g.v<.1,'brake before a stopped bus');
 b.key('Space');for(let i=0;i<24;i++)a.simulate(.01);
 assert.ok(g.v>3&&g.boost,'boost should override assist')
}
{
 const {g,a}=init();g.v=96;
 g.lights=[];g.lights[1]={z:76,period:100,red:68,seed:0,amber:2};
 for(let i=0;i<650;i++)a.simulate(.01);
 assert.ok(g.v<1&&g.dist<72&&g.dist>63,'stop by the signal');
 g.lights[1].seed=67;
 for(let i=0;i<120;i++)a.simulate(.01);
 assert.ok(g.v>8&&g.dist>71,'pull away at green')
}
{
 const {a,g}=init();g.v=118;g.path.curve.fill(.018,55,112);
 let slowed=false;
 for(let i=0;i<400;i++){a.simulate(.01);slowed||=g.assistBraking}
 assert.ok(slowed&&g.v<100&&Math.abs(g.x)<1.35,'assist with a tight bend')
}
console.log('PASS Easy handling, bus clearance, override, red, green, bend');
