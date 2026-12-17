'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
function game(extra=[]){
 const ctx={data:{},time:Date.parse('2026-12-19T08:00:00+05:30')};
 class Clock extends Date{static now(){return ctx.time}}
 const source=['data','tuning','routes','career','garage57',...extra].map(name=>fs.readFileSync('public/'+name+'.js','utf8'));
 const app=Function('ctx','Date',`
   'use strict';
   const storage={get:(k,v)=>structuredClone(ctx.data[k]??v),set:(k,v)=>{if(!ctx.blocked)ctx.data[k]=structuredClone(v)}};
   let mode='home',ci=0,panel='',ri=0,tune=0,g;
   const prefs={},showCar=i=>ci=i,showRoute=i=>ri=i,dismiss=()=>panel='',quit=()=>mode='home';
   const $=()=>null,$$=()=>[],sheet=(title,html)=>Object.assign(ctx,{title,html});
   const btn=(cmd,label)=>'<button data-cmd="'+cmd+'">'+label+'</button>';
   const message=()=>{},surfaceResult=()=>'';
   ${source.join('\n;\n')}
   return {cars,career,prefs,routes,runRoute,cmd:cmd=>garage57.action(cmd)||career.action(cmd),
     setup:(extra={})=>{g={car:cars[ci],stats:specs(cars[ci],mapIndex()),...extra};garage57.setup(g);return g},
     mode:v=>mode=v,select:showCar,panel:()=>panel,
     story:typeof cityStories==='undefined'?null:{cityStories,findJob,setJob,missionOf,finishMission,missionStep,openJobs},
     campaign:typeof campaign94==='undefined'?null:campaign94}
 `)(ctx,Clock);
 return {...app,ctx}
}
module.exports=game;
if(require.main===module){
 const {career,cmd,ctx,setup}=game();
 ctx.data.careerV1={cash:100000};
 const {c,ask,day}=career.offers()[0],b=career.inspectStock(c,day);
 cmd('market');cmd('compare91');assert.match(ctx.html,/average part life/);
 cmd('offer-'+c.id);assert.ok(ctx.html.includes(b.drive+'%'));
 cmd('marketBuy');cmd('marketBuy');assert.equal(career.read().cash,100000-ask);
 const run=setup({mission:{id:'courier'},dist:1540});career.award(run,run.mission,true);career.award(run,run.mission,true);
 ctx.time+=86400000;
 assert.deepEqual(career.book(c),{guard:false,gears:false,metres:1540,services:0,paid:ask,owners:b.owners,drive:b.drive-1,tyre:b.tyre-1,brake:b.brake-1});
 cmd('careerWorkshop');assert.match(ctx.html,/1.5 km with you/);cmd('resell');cmd('sellConfirm');
 assert.ok(!career.owns(c));assert.equal(career.book(c).metres,0);
 console.log('PASS V91 stock comparison, daily inspection, ownership history, one payment, resale');
}
