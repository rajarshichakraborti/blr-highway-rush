'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync('public/'+f+'.js','utf8');
const src=['data','routes','tuning','ghost','conditions','drive','rival','daily','festival','events60'].map(source).join('\n;\n');
const T=Function(source('three-r180')+';return THREE')();
const mon=Date.parse('2026-12-13T18:30:00Z');
let now=mon;
class Clock extends Date {static now(){return now}}
const db={};
function app(blocked=false){
 return Function('Date','data','blocked','const document={addEventListener(){}};'+src+';'+`
 let ci=3,ri=4,tune=0,dealerPref=7,mode='home',panel='',g=null;
 const prefs={drive:1,hour:20,rain:0,light:'night',opponent:'pro',job:null,density:'normal',autoGas:1,tuner:'catalogue',view:'chase',longDrive:false,clockZone:'IST',weatherMode:'manual'};
 const screen={},nodes={},window={location:new URL('https://game.test/?play=weekly')},location=window.location;
 const history={replaceState(){}},storage={get:(k,f)=>structuredClone(data[k]??f),set:(k,v)=>{if(!blocked)data[k]=structuredClone(v)}};
 const $=id=>nodes[id]??={classList:{toggle(){}},focus(){},addEventListener(){}};
 const sheet=(title,html)=>Object.assign(screen,{title,html}),icon=()=>'',btn=(cmd,text)=>cmd+' '+text;
 const sound={init(){},tick(){}},message=()=>{},welcome={show(){screen.title='Home'}},dismiss=()=>panel='';
 const garage57={q7(){screen.title='Q7'}},crew59={open(road){screen.title=road}};
 const makeTile=(w,h,draw)=>{draw({fillRect(){},strokeRect(){},fillText(){}});return {width:w,height:h}};
 const art=()=>({});
 function start(){
   const route=commute.eventRoute();
   g={route,path:course(route),car:cars[ci],stats:specs(cars[ci],0),time:0,v:0,dist:0,x:0,hits:0,passes:0,reds:0};
   commute.bind(g);prepareRival(g);panel='';mode='drive'
 }
 function quit(){commute.restore();g=null;mode='home';panel=''}
 const jobClock=()=>g.time+3*g.hits+5*g.reds;
 function finish(values){Object.assign(g,{dist:g.route.length},values);mode='done';commute.finish(g)}
 return {f:festival,w:events60,nodes,screen,finish,get run(){return g},settings:()=>[ci,ri,tune,dealerPref,prefs.opponent,prefs.hour],
   pause(){mode='paused';panel='pause'},click(c){return festival.action(c)}}
 `)(Clock,db,blocked)
}
const ui=app(),a=ui.w,settings=ui.settings();
assert.equal(a.weekAt(mon-1),-1);assert.equal(a.weekAt(mon),0);
assert.equal(a.runs.length,14);
assert.equal(new Set(Array.from({length:10},(_,i)=>a.weekly(i)).flat()).size,11);
ui.click('events60');assert.match(ui.screen.html,/Street food/);
assert.equal((ui.screen.html.match(/class="plate60"/g)||[]).length,3);
for(const i of [0,1,2])assert.ok(ui.screen.html.includes('data-city="'+i+'"'));
const pos=(z,x=0)=>({x,y:0,z:-z,yaw:0,slope:.01}),nodes=[];
const get=(k,create)=>{const item=create();nodes.push(item.root);return item};
for(const e of a.runs){
 ui.click('ev60-'+e.id);assert.ok(ui.screen.html.includes(e.name));
 assert.ok(ui.screen.html.includes(['ಬೆಂಗಳೂರು','কলকাতা','दिल्ली'][e.city]));
 const preview=ui.screen.html.match(/<img[^>]+src="(art\/[\w-]+\.webp)"/);
 assert.ok(preview&&fs.existsSync('public/'+preview[1]),'garage preview '+e.id);
 ui.click('ev60Go');
 const g=ui.run,d=g.daily;
 assert.equal(d.eventId,e.id);assert.equal(d.weekly60,true);
 assert.ok(g.route.length>1000&&g.path.x.every(Number.isFinite));
 assert.ok(e.target>g.route.length*3.6/g.stats.top);
 if(e.field){assert.equal(g.extraRivals.length,2);assert.equal(g.fieldSize,4);assert.equal(g.rival.pro,false)}
 else assert.equal(g.rival,null);
 if(e.gates.length)assert.ok(a.problems(g,5000).length);
 for(const q of e.gates){
   const z=g.route.marks[q.i];assert.ok(Number.isFinite(z));
   g.dist=z-70;g.time+=1;ui.f.step(g,g.dist-1);
   const before=nodes.length;a.draw(T,g,get,pos,120);assert.ok(nodes.length>=before+3);
   g.dist=z-25;g.v=q.limit;g.x=q.side*1.8;
   ui.f.step(g,g.dist-1);ui.f.step(g,g.dist-1);
   a.draw(T,g,get,pos,120);assert.ok(nodes.at(-1).isPoints);
   ui.f.hud(g)
 }
 g.v=0;g.dist=g.route.length;
 assert.equal(a.problems(g,d.target*100).length,0);
 assert.ok(a.problems(g,d.target*100+1).length);
 ui.finish({time:d.target-3});
 assert.equal(a.read().times[e.id],(e.target-3)*100);
 ui.click('ev60Browse');assert.deepEqual(ui.settings(),settings)
}
assert.equal(a.read().wins[0],7);
assert.equal(Object.keys(a.read().times).length,14);
ui.click('ev60-q7');ui.click('ev60Dealer');assert.equal(ui.screen.title,'Q7');
a.open('escape');ui.click('ev60Crew');assert.equal(ui.screen.title,'east');
a.open('pujo');ui.click('ev60Go');const g=ui.run;
g.v=25;g.x=1.82;g.dist=g.route.marks[1];
ui.f.step(g,g.dist-.15);assert.ok(g.city60.missed);
ui.finish({time:100});assert.equal(ui.screen.title,'Try again');assert.match(ui.screen.html,/keep left/);
ui.click('ev60Retry');ui.pause();ui.click('festivalExit');assert.deepEqual(ui.settings(),settings);
ui.click('events');assert.match(ui.screen.html,/Festival|Events|badges/);
now=mon+7*86400000;
const copy=app();copy.w.open('standup');assert.match(copy.screen.html,/0\/3 weekly wins/);
for(const e of a.weekly(1)){
 const r=a.build(e,1).route,run={route:r,v:12,time:1,dist:1};
 a.ambient(run,0);
 assert.ok(run.food60);
 run.dist=run.food60.z-14;a.ambient(run,run.dist-1);assert.ok(run.food60.done)
}
assert.equal(a.read().stamps[1],7);
for(const name of ['daily','mission','multi','roam','rival','photo','tharRun']){
 const run={[name]:true};a.ambient(run,0);assert.equal(run.food60,undefined)
}
const b=app(true);b.w.open('silk');b.click('ev60Go');b.finish({time:100});assert.match(b.screen.html,/Save failed/);
console.log('PASS 11 rotating and 3 night events, three AI rivals, weekly rotation, gate directions, food stamps, Three markers, penalties, retry, Q7 and crew handoffs');
