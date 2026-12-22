const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8');
const prefs={rain:0,weatherCycle:'off'},messages=[],bells=[];
const {roadSim,rainPocket}=Function('prefs','message','sound',read('monsoon')+';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));'+read('simulation')+';return {roadSim,rainPocket}')(prefs,t=>messages.push(t),{enabled:true,ctx:{},tick:(...args)=>bells.push(args)});
const run=extra=>{
 const g={dist:2400,v:180,x:0,car:{id:'a4'},route:{city:'Bengaluru',i:0},time:0,challans:{repeat:1},speedChecks:[{limit:80}],checkIndex:1,...extra};
 roadSim.setup(g);return g
};
function seconds(g,s){
  for(let n=0;n<Math.round(s*60);n++){
    g.time+=1/60;g.dist+=g.v/216;roadSim.step(g,1/60);
    if(g.police){assert(g.dist-g.police.z>=7);assert(Number.isFinite(g.police.x+g.police.v))}
  }
}
for(const extra of [{daily:true},{multi:true},{mission:true},{tharRun:true}]){
 const g=run(extra);seconds(g,20);assert(!g.police)
}
const g=run();seconds(g,1);assert.equal(g.police.level,1);seconds(g,4);assert.equal(g.police.level,2);seconds(g,6);assert.equal(g.police.level,3);
assert.equal(g.v,180);assert.equal(g.challans.repeat,1);assert(bells.length>=3);
g.v=65;seconds(g,9);assert.equal(g.police.level,1);
g.challans.repeat++;seconds(g,1/60);assert.equal(g.police.level,2);
g.v=0;seconds(g,2.9);assert(g.police);seconds(g,.2);assert(!g.police);
seconds(g,15);assert(!g.police);
assert.equal(g.policeCleared,2);
const fresh=run({challans:{repeat:0}});
prefs.rain=1;let hi=0,lo=1;
for(const city of ['Bengaluru','Kolkata','Delhi']){
  fresh.route.city=city;
  for(let d=0;d<5000;d++){
    fresh.dist=d;
    const x=rainPocket(fresh,true);assert(x>=.3&&x<=1);assert.equal(x,rainPocket(fresh,true));hi=Math.max(hi,x);lo=Math.min(lo,x)
  }
}
assert(hi-lo>.55);assert.equal(rainPocket(fresh,false),0);
fresh.wiper=0;seconds(fresh,1);assert.equal(fresh.wipeClock,0);
fresh.wiper=1;seconds(fresh,3);const fast=fresh.wipeClock;fresh.tunnel56=1;seconds(fresh,3);assert(fast>fresh.wipeClock-fast);
fresh.wiper=2;const manual=fresh.wipeClock;seconds(fresh,1);assert(Math.abs(fresh.wipeClock-manual-1)<1e-5);
console.log('PASS three pursuit levels, ticket escalation, de-escalation, safe separation, stop, mode isolation, weather field and wipers');
