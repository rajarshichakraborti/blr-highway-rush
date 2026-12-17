'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync((process.argv[2]||'public')+'/'+n+'.js','utf8');
const tile=(width,height,paint)=>{
 const grad=()=>({addColorStop(){}}),ctx=new Proxy({createRadialGradient:grad},{get:(o,k)=>o[k]??(()=>{})});
 paint(ctx);return {width,height}
};
const api=Function('makeTile','ramp',['data','routes','hazards','works'].map(src).join('\n;\n')+
 ';return {worksAdvice,worksItems,surfaceTick}')(tile,()=>0);
for(const side of [-1,1])for(const lanes of [2,3])for(const hz of [30,60,120]){
 const w={start:200,end:286,side},x=(lanes-1)*1.825*side;
 const g={route:{lanes,urban:true},car:{width:1.9},v:100,x,dist:125,half:lanes*1.825+.49,
    time:0,trafficFlow:{casual:true},traffic:[],works:[w],holes:[],workIndex:0,bump:0};
 assert.ok(api.worksAdvice(g,w).includes(side<0?'Keep right':'Keep left'));
 g.traffic=[{z:108,x:x-side*3.65,speed:40}];
 assert.match(api.worksAdvice(g,w),/Wait for gap/);
 g.traffic=[];const items=[];api.worksItems(g,0,350,items);
 const cones=items.filter(i=>i.w===.53);
 assert.equal(cones.length,20);
 for(let i=1;i<6;i++)assert.ok(side*cones[i].x<side*cones[i-1].x);
 assert.equal(items.filter(i=>i.art.width===310).length,2);
 g.dist=212;const tick=x=>{const car={...g,x};api.surfaceTick(car,211,1/hz);return car};
 assert.ok(tick(x).v<tick(-x).v);assert.ok(tick(x).bump>tick(-x).bump);
 g.trafficFlow.casual=false;assert.equal(tick(x).v,tick(-x).v);
 const race=[];api.worksItems(g,0,350,race);assert.equal(race.filter(i=>i.w===.53).length,15);
 g.dist=w.end;api.surfaceTick(g,285,1/hz);assert.equal(g.workIndex,1);assert.equal(g.rough,false)
}
console.log('PASS v84 signed diversions, approaching vehicle warning, cone tapers and graded surface at 30/60/120 Hz');
