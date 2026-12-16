'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['data','routes','tuning','ghost','cityweather','handling','conditions','trafficflow','daily','festival']
 .map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n;\n');
const mon=Date.parse('2026-12-13T18:30:00Z'),week=604800000;
let now=mon;
class Clock extends Date{static now(){return now}}
// All feature scripts execute before game.js declares storage, sound and $.
function browser(data={},blocked=false){
 const app=Function('Date','data','blocked','const document={addEventListener(){}};'+src+'\n;'+`
 let ci=1,ri=2,tune=1,dealerPref=3,g=null,mode='home',panel='';
 const prefs={weatherMode:'live',clockZone:'IST',job:'drop',drive:2,view:'cockpit',density:'live',rain:0,hour:-1,gearbox:'manual',light:'day',longDrive:false,opponent:'pro',autoGas:1,tuner:'catalogue'};
 const screen={},nodes={},window={location:new URL('https://example.test/?play=events')},location=window.location;
 const history={replaceState(a,b,path){location.href=new URL(path,location).href}};
 const storage={get:(key,d)=>structuredClone(data[key]??d),set:(key,v)=>{if(!blocked)data[key]=structuredClone(v)}};
 const $=sel=>nodes[sel]??={focus(){},classList:{toggle(){}},addEventListener(k,fn){this[k]=fn}};
 const sheet=(title,html)=>Object.assign(screen,{title,html}),icon=()=>'',btn=(cmd,text)=>cmd+' '+text;
 const sound={init(){}},message=()=>{},welcome={show(){screen.title='Home'}},dismiss=()=>panel='';
 function start(){
   const route=commute.eventRoute();
   g={route,path:course(route),car:cars[ci],time:0,v:0,dist:0,x:0,hits:0,passes:0,reds:0};
   commute.bind(g);cityWeather.step(g,1/60);if(!Number.isFinite(gripLimit(g)))throw Error('Missing grip '+g.daily.label); planSignals(g);prepareTraffic(g,prefs.density);panel='';mode='drive'
 }
 function quit(){commute.restore();g=null;panel='';mode='home'}
 function jobClock(){return g.time+3*g.hits+5*g.reds}
 function finish(values){Object.assign(g,values,{dist:g.route.length});mode='done';commute.finish(g)}
 return {festival,nodes,screen,cars,finish,get run(){return g},garage:()=>[ci,ri,tune,dealerPref,JSON.stringify(prefs)],
   pause(){mode='paused';panel='pause'},click(c){return festival.action(c)}}
 `)(Clock,data,blocked);
 app.festival.sync();app.click('events');
 return app
}
const save={},ui=browser(save),f=ui.festival,initial=ui.garage();
const key='rush-events-v1';
assert.equal(f.weekAt(mon-1),-1);assert.equal(f.weekAt(mon),0);
assert.equal(new Set(Array.from({length:5},(_,i)=>f.feature(i).id)).size,5);
assert.equal(f.feature(5).id,f.feature(0).id);
assert.equal(f.catalog.length,14);
assert.deepEqual(f.catalog.map(x=>x.city).filter(Boolean),[1,1,1,2,2,2,3,3,3]);
for(const e of f.catalog){
 ui.click('festChoose-'+e.id);
 assert.ok(ui.screen.html.includes(e.name),e.id);
 if(e.id==='budget'){
   assert.equal(f.build(e,0,'q5',0),null);
   assert.equal(f.build(e,0,'bogus',0),null);
   assert.deepEqual(ui.cars.filter(c=>ui.screen.html.includes('value="'+c.id+'"')).map(c=>c.id),ui.cars.filter(c=>+c.price<=15).map(c=>c.id));
   ui.nodes['#festCar'].change({target:{value:'rapid'}})
 }
 if(e.id==='roadtrip')ui.click('festLeg2');
 ui.click('festGo');
 for(let k=0;k<e.legs.length;k++){
   const run=ui.run,d=run.daily;
   assert.equal(d.leg,k);assert.equal(d.eventId,e.id);
   assert.equal(d.cup,undefined);assert.equal(run.route, d.route);
   assert.ok(run.route.length>800);
   assert.equal(run.route.marks.at(-1),run.route.length);
   assert.ok(run.path.x.every(Number.isFinite));
   assert.equal(run.path.x.length,run.route.length+600);
   assert.equal(run.route.stops.length,run.route.marks.length);
   assert.equal(run.car.id,e.id==='budget'?'rapid':e.legs[k].model);
   if(e.id==='fog')assert.equal(run.cityWeather.code,45);
   if(e.id==='express')assert.equal(run.route.deck,'elevated');
   if(e.id==='monsoon')assert.equal(d.rain,1);
   if(e.id==='sunday')assert.equal(new Date(d.key).getUTCDay(),0);
   if(d.gates){
     assert.ok(f.evaluate(run,5000).length);
     for(const marker of d.gates){
       run.dist=run.route.marks[marker]-10;run.v=d.speed;
       f.step(run,run.dist-1);f.step(run,run.dist-1)
     }
     assert.deepEqual(run.eventGates,d.gates)
   }
   if(d.arrival){run.v=d.arrival+1;assert.ok(f.evaluate(run,5000).length);run.v=d.arrival}
   if(d.passes){assert.ok(f.evaluate(run,5000).length);run.passes=d.passes}
   if(d.hits!==undefined){run.hits=d.hits+1;assert.ok(f.evaluate(run,5000).length);run.hits=0}
   assert.ok(f.evaluate(run,d.target*100+1).length);
   f.hud(run);
   ui.finish({time:d.target-5,reds:1});
   assert.equal(save[key].times[e.id][k],d.target*100);
   if(k+1<e.legs.length)ui.click('festNext')
 }
 assert.equal(ui.screen.title,'Badge earned',e.id);
 ui.click('festBrowse');assert.deepEqual(ui.garage(),initial)
}
assert.deepEqual(save[key].ribbons,[0]);
assert.equal(Object.keys(save).filter(k=>k.startsWith('daily-')).length,0);
const reload=browser(save);assert.match(reload.screen.html,/14 \/ 14/);
reload.click('festGo');reload.finish({time:68.25,hits:1,reds:1});
assert.equal(save[key].times.monsoon[0],7625);
reload.click('festRetry');reload.finish({time:200});
assert.equal(save[key].times.monsoon[0],7625);
reload.click('festRetry');reload.pause();reload.click('festivalExit');
assert.deepEqual(reload.garage(),initial);
const failure=browser({},true);failure.click('festGo');failure.finish({time:80});
assert.match(failure.screen.html,/could not save/);
failure.click('festHome');assert.equal(failure.screen.title,'Home');
now+=week*4;
const legs={};let road=browser(legs);
for(let k=0;k<3;k++){
 road.click('festGo');assert.equal(road.run.daily.leg,k);
 road.finish({time:90});road=browser(legs);
}
assert.deepEqual(legs[key].ribbons,[4]);
console.log('PASS startup, 14 events, 16 playable legs, road geometry, gates, weekly rotation, finish, retry, persistence, loaners, limits, fog and garage restoration')
