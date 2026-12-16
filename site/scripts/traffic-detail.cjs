// node scripts/traffic-detail.cjs public
// Exercise exactly the same cue thresholds used in the drive loop.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const src=['data','routes','trafficflow','traffic'].map(k=>fs.readFileSync(path.join(dir,k+'.js'),'utf8')).join('\n;\n');
let horns=0,ducked=0;
const audio={enabled:true,ctx:{},tick(){horns++}},radio={duck(){ducked++}};
const {trafficIntent:cue,trafficSoundCue:warn,busPullOut,mergeFromKerb,localTrafficSide,localTrafficDetail,busLights,widths}=
Function('sound','rushRadio','W',src+';return {trafficIntent,trafficSoundCue,busPullOut,mergeFromKerb,localTrafficSide,localTrafficDetail,busLights,widths}')(audio,radio,1080);
let lines=0,depth=0,turns=0,blinks=0;
const ctx=new Proxy({globalAlpha:1,save(){depth++},restore(){depth--},
 lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));lines++},
 fillRect(x,y){if(y===299)blinks++},drawImage(){turns++}
},{get(o,k){return o[k]||(()=>{})}});
let cases=0;
for(const speed of [50,80,120])for(const hz of [30,60,120])for(const side of [-1,1]){
 for(const type of ['bus','swiggy','zomato','blinkit','zepto','auto']){
   const bus=type==='bus';
   const m={from:side*4.1,to:side*2.75,home:side*3.65,elapsed:0,wait:bus?46:36,hold:1.2,seconds:bus?1.2:type==='auto'?1.02:.66};
   const t={type,z:105,speed:9,x:m.from,[bus?'pullOut':'merge']:m};
   const g={time:0,dist:0,v:speed,x:0,route:{id:'east'}};
   const beforeHorns=horns,beforeDucks=ducked,blinkBefore=blinks,turnBefore=turns;
   let checkTime;
   for(let i=0;i<hz*24&&!m.elapsed;i++){
     g.time+=1/hz;g.dist+=speed/3.6/hz;t.z+=t.speed/hz;
     const intent=cue(g,t);
     if(intent&&intent.check>.35){
       checkTime??=g.time;
       assert.equal(intent.dir,-side);
       assert.equal(t.x,m.from);
       audio.enabled=false;
       const beforeMute=horns;warn(g,{...t});assert.equal(horns,beforeMute);
       if(bus)busLights(ctx,g,t,220,310,110);
       else localTrafficDetail(ctx,g,t,220,310,55,110,{width:800,height:type==='auto'?1000:1680});
       audio.enabled=true;
     }
     warn(g,t);
     (bus?busPullOut:mergeFromKerb)(g,t,1/hz);
     assert.equal(depth,0);
   }
   assert.ok(m.elapsed>0&&g.time-checkTime>.7);
   assert.equal(horns-beforeHorns,2);assert.equal(ducked-beforeDucks,1);
   if(bus)assert.ok(blinks>blinkBefore);
   else if(type!=='auto')assert.ok(turns>turnBefore);
   audio.enabled=false;warn(g,{...t});audio.enabled=true;
   assert.equal(horns-beforeHorns,2);cases++
 }
 for(const type of ['bus','cab','auto']){
   const g={dist:0},t={type,x:side*3.65,z:8};
   const project=z=>({x:540,y:275+2400/(8+z),u:800/(8+z)});
   const p=project(t.z),w=p.u*widths[type],start=lines;
   localTrafficSide(ctx,g,t,p.x+t.x*p.u,p.y,w,w,project);
   assert.ok(lines>start);assert.equal(depth,0)
 }
}
console.log('PASS',cases,'merge cues at 50, 80 and 120 km/h in both directions at 30/60/120 Hz. Projected bus, auto and cab sides, one audio warning per manoeuvre and silent visual warnings.');
