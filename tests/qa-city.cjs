// Physics integration test, CPU only. Evaluates the real game startup and input
// event listeners against a fake clock, minimal DOM, and real game state.
// Run: node qa-city.cjs [public directory]; EXTRA=1 adds all drive profiles.
// To cover all sprint and density combinations and probe resuming and keys,
// use EXTRA=1 EDGE=1 ALL_TRAFFIC=1 node qa-city.cjs
// SWEEP=0 LONG=0 runs focused checks. SWEEP=all runs 3,240 sprints. Default sweep covers all 27 routes with a tuned Audi A4.
// Files in the checkout are read only. Audio, drawing, map canvas, and radio
// presentation are out of scope. No browser, network, or filesystem storage.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const base=process.argv[2]||path.resolve('.');
const required=['data','damage','routes','trafficflow','drive','rival','challenge','counter','tuning','handling','adaptive','conditions','hazards','missions','game'].map(x=>x+'.js');
const html=['game.html','../game.html','index.html'].map(name=>path.join(base,name)).find(f=>fs.existsSync(f));
const files=html?[...fs.readFileSync(html,'utf8').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1].replace(/^\.?\//,'')).filter(f=>required.includes(f)):required;
assert.deepEqual([...files].sort(),[...required].sort(),'missing script in game entrypoint');
function compileBrowser(files){
const source=files.map(name=>fs.readFileSync(path.join(base,name),'utf8')+(name==='adaptive.js'?'\nroadFeed.load=async()=>{};':'')).join('\n;\n');
console.log('build',crypto.createHash('sha256').update(source).digest('hex').slice(0,12),files.join(', '));
return new Function('env',`'use strict';
const {document,window,Image,localStorage,requestAnimationFrame,cancelAnimationFrame,performance,setTimeout,Date}=env;
const fetch=undefined,navigator={onLine:false};
function prepareWorld(){}function resizeWorld(){}function drawFrame(){}function drawRouteMap(){}
function radioNext(){}function radioSheet(){}
`+source+`
return {get state(){return g},get mode(){return mode},get car(){return ci},get route(){return ri},get panel(){return panel},
cars,routes,widths,driveModes,dealerTunes,prefs,specs,start,simulate,updateHUD,moveTraffic,impact,finish,savedTrip,saveTrip,loadTrip,
lastPassed,recordKey,cornerAhead,mapIndex,signalState,checkLight,signalHUD,gameHour,localClock,lighting,driveConditions,roadFeed,errands,jobClock,setJob,missionOf,prepareTraffic,handleCar,records,held,release,command,changePref,tuneName,showCar,showRoute,runRoute,storage,raceTime,
steeringInput:()=>steeringInput(),
setup(car,route,map=0,profile=1,traffic='live',long=false,auto=0){
 Object.assign(prefs,{drive:profile,autoGas:auto,density:traffic,longDrive:long});ci=car;ri=route;const build=cars[car].builds[map];tune=build.stage;prefs.tuner=build.kind;dealerPref=map===2;
 start();
}
}
`);
}
const baseEngine=compileBrowser(files);
const noop=()=>{};
function createBrowser(store=new Map(),hour=10,india=false,load=baseEngine) {
 let ms=0,index=0;
 const midnight=india?Date.UTC(2026,11,14,18,35):new Date(2026,11,15,0,5,0,0).getTime();
 class LocalDate extends Date {
    static now(){return midnight+3600000*hour+ms}
    constructor(...args){super(...(args.length?args:[LocalDate.now()]))}
 }
 const frames=new Map(),nodes=new Map();
 const node=()=>{const events={},classes=new Set(),captured=new Set();return {dataset:{},style:{},children:[],tagName:'BUTTON',offsetTop:0,offsetLeft:0,clientWidth:0,clientHeight:0,scrollTop:0,scrollLeft:0,open:false,
  addEventListener(key,callback){(events[key]??=[]).push(callback)},emit(key,data={}){for(const fn of events[key]||[])fn({preventDefault:noop,repeat:false,target:this,...data})},
  closest(){return this},classList:{add(k){classes.add(k)},remove(k){classes.delete(k)},toggle(k,b){if(b)classes.add(k);else classes.delete(k)},contains(k){return classes.has(k)}},
  focus:noop,blur:noop,setAttribute(key,v){this[key]=String(v)},getAttribute(key){return this[key]??null},append(c){if(c.id)nodes.set('#'+c.id,c)},remove(){if(this.id)nodes.delete('#'+this.id)},
  setPointerCapture(id){captured.add(id)},hasPointerCapture(id){return captured.has(id)},releasePointerCapture(id){captured.delete(id)},
  showModal(){this.open=true},close(){this.open=false}}};
 const el=s=>{if(s==='#continueTrip'&&!nodes.has(s))return null;if(!nodes.has(s))nodes.set(s,node());return nodes.get(s)};
 const buttons=['gas','brake','boost'].map(control=>{const b=node();b.dataset.control=control;return b});
 const slider=Object.assign(el('#steering'),{id:'steering',tagName:'DIV',role:'slider',clientWidth:120,clientHeight:120,
   getBoundingClientRect(){return {left:29,top:478,width:120,height:120,right:149,bottom:598}}});
 const document=Object.assign(node(),{activeElement:Object.assign(node(),{tagName:'BODY'}),createElement:node,querySelector:el,querySelectorAll:s=>s==='[data-control]'?buttons:[]});
 const window=Object.assign(node(),{location:new URL('https://game.test/')}),env={document,window,Date:LocalDate,performance:{now:()=>ms},requestAnimationFrame(fn){frames.set(++index,fn);return index},cancelAnimationFrame(id){frames.delete(id)},setTimeout:noop,
 localStorage:{getItem(k){return store.get(k)??null},setItem(k,v){store.set(k,v)}},Image:class{constructor(){this.complete=true;this.naturalWidth=300}}};
 if(load!==baseEngine)el('#simControls').querySelector=el;
 const a=load(env);
 function tick(dt){ms+=dt;let f=[...frames.values()];frames.clear();assert.ok(f.length<=1,'duplicated animation callbacks');f.forEach(fn=>fn(ms))}
 function wait(n){while(n>0){const dt=Math.min(n,50);tick(dt);n-=dt}}
 function startLine(){assert.equal(a.mode,'count');for(let n=0;n<60&&a.mode==='count';n++)tick(50);assert.equal(a.mode,'drive');}
 function key(code,down=true){window.emit(down?'keydown':'keyup',{code})}
 function pointer(ctrl,id,kind='pointerdown'){buttons.find(b=>b.dataset.control===ctrl).emit(kind,{pointerId:id})}
 function stick(id,kind='pointerdown',x=0,y=0){
   const rect=slider.getBoundingClientRect();
   slider.emit(kind,{pointerId:id,pointerType:'touch',button:0,buttons:kind==='pointerup'?0:1,
    clientX:rect.left+rect.width*(1+x)/2,clientY:rect.top+rect.height*(1+y)/2});
   if(['pointerup','pointercancel','lostpointercapture'].includes(kind))slider.releasePointerCapture(id)
 }
 function select(data){document.emit('click',{target:Object.assign(node(),{dataset:data})})}
 return {a,el,window,document,key,pointer,tick,wait,startLine,select,store,frames,stick,advanceHour(h){hour=h},advance(dt){ms+=dt}}
}
const problems=[],warnings=new Set();
// Other suites import the isolated fixture above. For the road handling
// tests, load the production chassis, weight transfer and pedal response.
const roadFiles=files.slice();
roadFiles.splice(roadFiles.indexOf('game.js'),0,'simulation.js');
const roadEngine=compileBrowser(roadFiles);
const roadBrowser=()=>createBrowser(new Map(),10,false,roadEngine);
function test(label,fn){try{fn();console.log('PASS',label)}catch(e){console.error('FAIL',label,e.stack);problems.push(label)}}
function near(a,b,eps=.00001){assert.ok(Math.abs(a-b)<=eps,`${a} differs from ${b}`)}
const wall=g=>g.route.lanes*1.825+.175-g.car.width/2;
// Only the left kerb is mountable. Check the shoulder flag from the physics
// frame, since moving forward can change the clearance at works and bridges.
function insideRoad(g,edge){
 if(g.x>=-edge)return g.x<=edge+.000001;
 return !!g.onShoulder&&!g.route.deck&&(g.route.urban||g.route.theme==='local')&&g.x>=-edge-.860001
}
const one=createBrowser().a;
const maps=one.cars.flatMap((c,i)=>c.hp.map((_,j)=>[i,j]));
const routes=one.routes;
assert.equal(routes.length,27);assert.equal(one.cars.length,15);assert.equal(maps.length,120);
const indexOfRoute=id=>routes.find(r=>r.id===id).i;
function run(browser,limit=1600,assist=false,checkAll=true) {
 const {a,key}=browser,g=a.state;
 const bound=wall(g),cap=g.stats.top+51;
 const t0=g.time,start=g.dist,threshold=limit*100;
 let consecutive=0,maxWall=0,wallCount=0,stopped=0,low=0,xPrev=g.x,dPrev=g.dist,timePrev=g.time,checkPrev=g.checkpoint;
 key('KeyW');
 for(let i=1;i<=threshold;i++){
   if(assist&&i%5===0){
     // The centreline of a two-lane road is not a passing lane. The old
     // driver could follow one straddling BMTC bus for an entire trip.
     // Look ahead, steer into the opposite lane, then hold it until clear.
     const two=g.route.lanes===2;
     const lead=g.traffic.find(t=>t.z>=g.dist-1&&t.z<g.dist+100);
     const target=two?(lead?(lead.x>=0?-1:1):(g.x<=0?-1:1))*1.825:lead&&Math.abs(lead.x)<2.3?(lead.x>=0?-3.5:3.5):0;
     const x=g.x+g.vx*.18-target;
     key('KeyA',x>.32);key('KeyD',x<-.32)
   }
   browser.advance(10);if(i%100===0)a.driveConditions(g);const done=a.simulate(.01);
   if(checkAll || i%10===0 || done){
    if(!(g.v>=0&&g.v<=cap+.0001&&g.charge>=0&&g.charge<=1&&g.peak>=g.v&&insideRoad(g,bound)&&Number.isFinite(g.vx+g.steer+g.time+g.peak+g.inv+g.flash)&&g.dist>=dPrev&&g.dist<=g.route.length&&g.checkpoint>=checkPrev&&g.checkpoint<g.route.marks.length-1&&g.time>timePrev))
      throw Error('bounds '+JSON.stringify({i,d:g.dist,v:g.v,x:g.x,charge:g.charge,cap,bound,peak:g.peak}));
    if(checkAll&&Math.abs(g.x-xPrev)>.18)throw Error('lateral jump');
    timePrev=g.time;xPrev=g.x;dPrev=g.dist;checkPrev=g.checkpoint;
    for(let j=1;j<g.traffic.length;j++)if(g.traffic[j-1].z>=g.traffic[j].z)throw Error('unsorted traffic');
    for(const t of g.traffic)if(!Number.isFinite(t.x+t.z+t.speed)||t.speed<0||Math.abs(t.x)>g.route.lanes*1.825)throw Error('traffic bounds');
   }
   if(g.wall){wallCount++;maxWall=Math.max(maxWall,++consecutive)}else consecutive=0;
   if(i>1200&&g.v<15){stopped++;low++}else stopped=0;
   if(stopped===1500)throw Error('stuck '+g.route.id+' x='+g.x+' d='+g.dist+' v='+g.v+' wall='+g.wall);
   if(done){
    near(g.time-t0,i*.01,.000005);assert.equal(g.dist,g.route.length);
    assert.equal(g.checkpoint,g.route.marks.length-2);
    const result={id:g.route.id,car:g.car.id,setup:a.tuneName(),sec:g.time-t0,avg:(g.dist-start)*3.6/(g.time-t0),end:g.v,peak:g.peak,wallSec:wallCount/100,maxWall:maxWall/100,lowSec:low/100,hits:g.hits,passes:g.passes,dist:g.dist};
    a.updateHUD();a.finish();
    assert.equal(a.mode,'done');assert.equal(a.panel,'result');
    assert.ok(a.records[a.recordKey(g.route)].time<=g.time);
    return result;
   }
 }
 throw Error('timeout '+g.route.id+' '+g.car.id+' '+g.dist+'/'+g.route.length+' m @'+g.v);
}
function sweep(profile=1,density='live',assist=false,all=process.env.SWEEP==='all'){
 const b=createBrowser(),a=b.a,results=[];
 for(const r of a.routes)for(const [i,t] of all?maps:[[0,1]]){
    try{
     a.setup(i,r.i,t,profile,density);b.startLine();
     // With persistent traffic contacts an unsteered car follows the bus
     // ahead at its actual speed. Budget 15 km/h in live city traffic.
     const o=run(b,100+r.km*(density==='live'&&!assist?240:120),assist);
     if(density==='empty')assert.equal(o.passes,0);
     results.push(o);
    }catch(e){problems.push([r.id,i,t,e.message]);if(problems.length<=10)console.log('FAIL',r.id,i,t,e.message)}
 }
 console.log('Sweep',a.driveModes[profile].name,density,assist?'assisted':'gas only',results.length+'/'+a.routes.length*(all?maps.length:1),'completed');
 if(results.length){
  for(const f of ['avg','peak','wallSec','maxWall','lowSec','hits','passes']){
    const data=results.map(o=>o[f]);
    console.log(f,'min/mean/max',Math.min(...data).toFixed(1),(data.reduce((a,b)=>a+b,0)/data.length).toFixed(1),Math.max(...data).toFixed(1));
  }
  console.log('slowest',JSON.stringify(results.toSorted((a,b)=>a.avg-b.avg)[0]));
 }
 return results;
}
const perf=()=>performance.now();
const started=perf();
test('one detailed look survives a saved drive and ignores retired graphics switches',()=>{
 const b=createBrowser(),{a,key,wait,select}=b;
 assert.equal(a.prefs.carLook,'detail');
 select({car:'4'});a.command('routes');select({choose:'13'});select({long:'1'});a.command('useRoute');
 a.changePref('density','light');a.command('start');b.startLine();key('KeyW');wait(4200);
 assert.ok(a.state.dist>=40);a.command('pause');a.command('quit');
 a.changePref('carLook','legacy');assert.equal(a.prefs.carLook,'detail');
 a.changePref('visualStyle','standard');assert.equal(a.prefs.visualStyle,undefined);
 a.changePref('carLook','detail');a.changePref('carLook','unknown');assert.equal(a.prefs.carLook,'detail');
 const restored=createBrowser(b.store);
 assert.equal(restored.a.prefs.carLook,'detail');
 restored.a.command('continue');restored.startLine();
 assert.equal(restored.a.car,4);assert.equal(restored.a.prefs.carLook,'detail');
});
test('adaptive traffic defaults, local clock, 10 am vs 10 pm, and time replay',()=>{
 const am=createBrowser(new Map(),10,true),pm=createBrowser(new Map(),22,true),cooke=indexOfRoute('cooke');
 const count=g=>g.traffic.filter(t=>t.z>0&&t.z<265).length;
 for(const [b,hour] of [[am,10],[pm,22]]){
   const {a}=b;assert.equal(a.prefs.density,'live');assert.equal(a.prefs.light,'clock');assert.equal(a.prefs.clockZone,'IST');assert.equal(a.gameHour(),hour);
   a.showRoute(cooke);a.command('start');b.startLine();
   const g=a.state;
   assert.equal(g.night,hour===22);assert.equal(g.reading.live,false);assert.equal(g.reading.typical,false);
   assert.equal(g.trafficFlow.live,true);assert.match(b.el('#roadTime').textContent,new RegExp(hour+':05'));
   assert.ok(g.lights[1]);assert.ok(!g.lights[0]&&!g.lights.at(-1))
 }
 const day=am.a.state,night=pm.a.state;
 console.log('Cooke Town estimated traffic, 10 am vs 10 pm', [day,night].map(g=>[g.reading.congestion.toFixed(3), count(g)+' cars visible']));
 assert.ok(day.reading.congestion>night.reading.congestion);assert.ok(day.trafficFlow.speed<night.trafficFlow.speed);
 assert.ok(count(day)>count(night));assert.ok(day.lights[1].red>night.lights[1].red);
 const b=createBrowser(),{a}=b;
 a.command('settings');b.document.emit('change',{target:{id:'timeSelect',value:'22',dataset:{}}});
 assert.equal(a.gameHour(),22);assert.equal(a.lighting(),'night');assert.equal(a.localClock(),'22:00');
 a.command('close');a.showRoute(cooke);a.command('start');b.startLine();
 assert.ok(a.state.night);near(a.state.reading.congestion,a.roadFeed.read(a.state.route,0,22).congestion);
 am.advanceHour(22);am.key('KeyW');am.wait(1300);assert.ok(day.night);assert.match(am.el('#roadTime').textContent,/22:05/);

});
test('traffic signal phases, crossing penalties, waiting bonus and neutral amber',()=>{
 for(const color of ['red','green','amber']){
  const b=createBrowser(),{a}=b;
  a.setup(0,indexOfRoute('cooke'),0,1,'empty');b.startLine();b.key('KeyW');
  const g=a.state,l=g.lights[1];assert.ok(l);
  const setColor=target=>{g.time=2*l.period-l.seed+(target==='red'?.1:target==='green'?l.red+.1:l.period-.5);assert.equal(a.signalState(g,1).color,target)};
  assert.equal(a.signalState(g,0),null);assert.equal(a.signalState(g,g.route.marks.length-1),null);
  if(color==='green'){
    g.dist=l.z-14;g.v=0;setColor('red');a.updateHUD();assert.equal(g.signalWait,1);assert.equal(b.el('#signalCue').hidden,false)
  }
  setColor(color);g.v=80;g.dist=l.z-.08;g.charge=.45;g.boost=false;
  a.simulate(.01);assert.equal(g.checkpoint,1);assert.equal(g.reds,color==='red'?1:0);
  if(color==='red'){assert.ok(g.v<50&&g.charge<.26);a.simulate(.01);assert.equal(g.reds,1)}
  else if(color==='green')assert.ok(g.charge>.70);
  else near(g.charge,.45,.001)
 }
});
test('AI queues upstream on red and accelerates on green without overlap',()=>{
 const b=createBrowser(),{a}=b;a.setup(0,indexOfRoute('cooke'));b.startLine();
 const g=a.state,l=g.lights[1];
 g.dist=l.z-96;g.time=2*l.period-l.seed+.01;a.prepareTraffic(g,'live');
 const t=g.traffic.findLast(t=>t.z<=l.z-4);
 assert.ok(t.z<l.z&&t.z>l.z-40);
 let stopped=false,released=false;
 for(let i=0;i<1400;i++){
   const red=a.signalState(g,1).color==='red';
   if(red&&g.time<2*l.period-l.seed+l.red&&t.z>l.z)throw Error('crossed on red');
   if(t.speed<.01&&red&&Math.abs(t.z-(l.z-4))<.1)stopped=true;
   if(stopped&&t.z>l.z&&t.speed>1)released=true;
   if(released)break;
   g.time+=.01;a.moveTraffic(g,.01);
   for(let j=1;j<g.traffic.length;j++)assert.ok(g.traffic[j].z-g.traffic[j-1].z>10)
 }
 assert.ok(stopped&&released)
});
test('all fifteen missions score a win, a missed goal and late delivery',()=>{
 for(const m of one.errands)for(const outcome of ['win','goal','late']){
  const b=createBrowser(),{a}=b;
  a.changePref('density','empty');b.select({job:m.id});assert.equal(a.prefs.job,m.id);
  a.command('settings');assert.doesNotMatch(b.el('#modalInner').innerHTML,/data-pref="density" data-value="(?:empty|light)"/);a.command('close');
  assert.equal(a.prefs.density,'live');a.command('start');b.startLine();
  const g=a.state;assert.equal(g.mission.id,m.id);assert.ok(!g.rival);
  g.dist=g.route.length-.06;g.v=m.limit&&outcome==='goal'?70:42;
  if(m.comfort)g.ride={value:outcome==='goal'?m.comfort-1:m.comfort,hits:1,rough:0,stable:0,latched:false,recovery:0};
  assert.equal(!!g.route.reverse,!!m.reverse);assert.equal(g.route.id,m.route||m.id);
  g.hits=m.id==='cooke'&&outcome==='goal'?3:1;g.passes=m.passes&&outcome==='goal'?m.passes-1:m.passes||5;
  // Simple courier jobs have only a deadline. Penalties can turn
  // an otherwise on-time delivery into a missed goal.
  const timedOnly=['kolkatafood','courier','documents'].includes(m.id);
  g.reds=timedOnly&&outcome==='goal'?4:1;g.time=m.seconds-(outcome==='late'?6:19);
  if(m.pickups&&outcome!=='goal')g.arrival={items:2,hits:g.hits,penalty:0,rough:0,spills:0};
  const stop=m.hold&&outcome!=='goal';
  if(stop){g.dist=g.route.length-24;g.v=0;g.x=m.side*1.65;g.awaitThrottle=false;b.key('KeyS')}
  near(a.jobClock(),g.time+5*g.reds+3*g.hits);
  if(stop)b.wait(1000*m.hold+40);else{b.key('KeyW');b.tick(20)}
  assert.equal(a.mode,'done');const html=b.el('#modalInner').innerHTML;
  const times=a.storage.get('missionTimes',{});
  if(outcome==='win'){assert.ok(html.includes(m.win||'Delivered!'));near(times[m.id],a.jobClock())}
  else {assert.match(html,/Try again/);assert.ok(!times[m.id]);if(outcome==='late'||timedOnly)assert.match(html,/Over time/)}
 }
});
test('A4 at 220 on an 83 m radius bend versus braking on the approach',()=>{
 // With road tyres the A4 needs about 160 m to drop from 220 to 95 km/h.
 // Run both directions, including the mountable left shoulder on Cooke.
 function corner(brake,direction){
  const b=roadBrowser(),{a,key}=b;a.prefs.opponent='solo';
  a.setup(0,indexOfRoute('cooke'),3,2,'empty');b.startLine();
  const g=a.state;assert.ok(g.a4Sim&&g.roadSim&&g.chassis);
  g.v=220;g.x=0;g.path.curve.fill(0);g.path.y.fill(0);
  const approach=160,end=approach+84;
  g.path.curve.fill(direction/83,approach,end);
  key('KeyW');let slip=0,entry=0,drift=0;
  for(let i=0;i<1800&&g.dist<end;i++){
   key('KeyS',brake&&g.v>74);
   if(g.dist>=approach&&!entry)entry=g.v;
   a.simulate(.01);slip=Math.max(slip,g.under);drift=Math.max(drift,Math.abs(g.x))
  }
  assert.ok(g.dist>=end);
  return {hits:g.hits,slip,entry,drift,wall:wall(g)}
 }
 for(const direction of [-1,1]){
  const fast=corner(false,direction),slow=corner(true,direction);
  console.log('Bend results',JSON.stringify({direction,fast,slow}));
  assert.ok(fast.entry>=220&&fast.slip>.9);
  if(direction<0)assert.ok(fast.hits>0);
  else assert.ok(fast.drift>fast.wall&&fast.drift<=fast.wall+.86);
  assert.ok(slow.entry<100&&slow.hits===0&&slow.drift<.25&&slow.slip<.1);
 }
});
test('Compass and A4 hit potholes, dodge once for points and lose grip over gravel',()=>{
 for(const car of [0,10,11,12])for(const avoid of [false,true]){
   const b=createBrowser(),{a}=b;
   a.setup(car,16,3,2,'empty');b.startLine();b.key('KeyW');
   const g=a.state,p=g.holes[0];g.x=avoid?(p.x<0?1.55:-1.55):p.x;g.dist=p.z-.05;g.v=120;
   a.simulate(.01);a.simulate(.01);assert.equal(g.potholes,avoid?0:1);assert.equal(g.dodges,avoid?1:0);assert.ok(avoid?g.v>115:g.v<105);
   g.dist=g.works[0].start+1;a.simulate(.01);assert.ok(g.rough);g.dist=g.works[0].end+1;a.simulate(.01);assert.ok(!g.rough)
 }
});
test('seeded delivery scooters and autos leave an open lane throughout each cut-in',()=>{
 const {a}=createBrowser(),widest=Math.max(...a.cars.map(c=>c.width));
 for(const id of ['cooke','east'])for(const density of ['normal','live']){
   a.setup(0,indexOfRoute(id),0,1,density);
   const g=a.state,f=g.trafficFlow,lanes=g.route.lanes;
   const centers=Array.from({length:lanes},(_,i)=>(i-(lanes-1)/2)*3.65);
   const types=new Set();let count=0;
   for(let n=0;n<72;n++){
     const at=76+n*f.spacing,pack=f.create(n,0,at);
     assert.deepEqual(pack,f.create(n,0,at),'restart changed the pack');
     const joins=pack.filter(v=>v.merge);
     assert.ok(joins.length<=1);
     if(!joins.length)continue;
     count++;types.add(joins[0].type);
     assert.ok(centers.some(x=>pack.every(v=>{
       const to=v.merge?.to??v.x,clearance=(widest+a.widths[v.type])*.46;
       return x<Math.min(v.x,to)-clearance||x>Math.max(v.x,to)+clearance;
     })),id+' packet '+n+' blocks every lane');
   }
   assert.deepEqual([...types].sort(),['auto','blinkit','swiggy','zepto','zomato']);
   assert.ok(count>=(id==='cooke'?36:18),'too few cut-ins');
 }
 for(const id of ['airport','satellite','double','fly','ring-del','cooke']){
   a.setup(0,indexOfRoute(id),0,1,id==='cooke'?'light':'normal');
   assert.ok(a.state.traffic.every(v=>!v.merge),id);
 }
});
test('cut-ins animate at city and highway speeds and abort before moving alongside',()=>{
 for(const id of ['cooke','sol55','north','east'])for(const speed of [65,220]){
   const b=createBrowser(),{a}=b;a.setup(0,indexOfRoute(id),0,1,'normal');b.startLine();
   const g=a.state;g.dist=100;a.prepareTraffic(g,'normal');
   const t=g.traffic.find(v=>v.slot===0),m=t.merge;assert.ok(m);g.v=speed;
   const closing=speed/3.6-t.speed;
   g.dist=t.z-Math.max(m.wait,closing*(m.seconds+.82))-1;
   a.moveTraffic(g,.01);near(t.x,m.from);near(m.elapsed,0);
   let leaned=false;
   for(let i=0;i<150&&t.merge;i++){
     g.dist+=speed/360;a.moveTraffic(g,.01);
     if(m.elapsed>0&&m.elapsed<=.011)assert.ok(t.z-g.dist>closing*(m.seconds+.72));
     if(Math.abs(t.lean)>.02)leaned=true;
     assert.ok(t.z-g.dist>6);
   }
   assert.ok(leaned);assert.equal(t.merge,null);near(t.x,m.to);near(t.lean,0);
   a.prepareTraffic(g,'normal');const next=g.traffic.find(v=>v.slot===0);
   const from=next.x;g.dist=next.z-(speed===65?5:18);a.moveTraffic(g,.01);
   assert.equal(next.merge,null);near(next.x,from);near(next.lean,0);
 }
});
test('Silk Board ghost retains original 10 am traffic while later grids use cut-ins',()=>{
 const b=createBrowser(),{a}=b,i=indexOfRoute('hosur');a.setup(0,i,4,1,'normal');
 const g=a.state;g.route=a.runRoute(i,false,{route:i,from:7,to:10});g.daily={key:'2026-12-15'};
 a.prepareTraffic(g,'normal');
 const pack=n=>g.trafficFlow.create(n,0,76+n*140);
 assert.deepEqual(Array.from({length:5},(_,n)=>pack(n).map(v=>v.type+(v.x>0?'+':'-')).join(' ')),
   ['zomato- school- bike-','auto+ cab+ school+','cab- swiggy-','zomato+ school+ swiggy+','cab- auto- zomato-']);
 assert.ok(g.traffic.every(v=>!v.merge));
 g.daily.key='2026-12-22';a.prepareTraffic(g,'normal');assert.ok(pack(0)[0].merge);
});
test('hard turns at 120 km/h produce understeer or oversteer by axle; steering has inertia',()=>{
 for(const [idx,slip] of [[0,'under'],[7,'over']]){
   const b=createBrowser(),{a}=b;
   a.setup(idx,0,7,2,'empty');b.startLine();const g=a.state;
   g.path.curve.fill(0);g.path.y.fill(0);g.v=120;
   b.key('KeyW');b.key('KeyD');b.wait(250);assert.ok(g.x<.6);b.wait(420);assert.ok(g[slip]>.25,slip+' '+g[slip]);assert.ok(g.slip>.25);
   const at=g.x;b.key('KeyD',false);b.wait(50);assert.ok(g.x>at);b.wait(1700);assert.ok(g[slip]<.04)
 }
});
// Deterministic driver uses only the same buttons, input events and animation
// frames as a player. Looks at the nearest traffic and advisory corner speed.
function pilot(id,h,car,profile,tune,k,speed){
 const b=createBrowser(new Map(),h,true),{a,key}=b;
 b.select({job:id});a.setup(car,a.route,tune,profile);b.startLine();
 const g=a.state;key('KeyW');let aim=0,last=0;
 for(let j=0;j<11500;j++){
    const t=g.traffic.find(v=>v.z>g.dist-.8);
    const delta=t?t.z-g.dist:1e4, lane=t?-Math.sign(t.x):0;
    if(g.route.lanes===3&&t&&delta<115&&Math.abs(aim-t.x)<2.25){
      aim=Math.abs(t.x)>1.8?0:t.x>0?-3.16:3.16;
    }
    const bay=g.mission.hold&&g.route.length-g.dist<185;
    const target=bay?g.mission.side*1.65:g.route.lanes===3?aim:lane*1.5, center=target-g.x;
    const steer=center-g.vx*.265-g.steer*.28;
    key('KeyD',steer>.08);key('KeyA',steer<-.08);
    const bend=a.cornerAhead(g,g.dist,g.v);
    let v=Math.min(speed,bend.best*k);
    if(g.mission.limit)v=Math.min(v,Math.sqrt((g.mission.limit-11)**2+2*11*(g.route.length-g.dist)*12.96));
    if(g.route.lanes===3&&t&&delta<83&&Math.abs(g.x-t.x)<2.15)v=Math.min(v,Math.max(24,3.6*(t.speed+(delta-6)/1.28)));
    else if(g.route.lanes===2&&t&&center*lane>1.25&&delta<82)v=Math.min(v,Math.max(50,3.6*(t.speed+(delta-6)/(.6+center*lane*.32))));
    const l=a.signalState(g,g.checkpoint+1);
    if(l&&l.color==='red'&&l.timeLeft>1){
      const z=l.z-g.dist;const threshold=g.v*g.v/12.96/2/11;
      if(z>threshold&&z<135&&z<g.v/3.6*l.timeLeft)v=Math.min(v,Math.max(6,(z-8)/l.timeLeft*3.6));
    }
    let park=false;
    if(g.mission.pickups&&g.arrival?.zone){
      const toZone=g.arrival.zone.start-g.dist;
      v=Math.min(v,Math.sqrt(24**2+2*10*Math.max(0,toZone)*12.96))
    }
    if(bay){
      const toBay=g.route.length-g.dist-44;
      v=Math.min(v,Math.sqrt(12**2+2*8*Math.max(0,toBay)*12.96));
      park=toBay<=0
    }
    key('KeyS',park||g.v>v+3);key('Space',!bay&&!g.mission.comfort&&!g.empty&&g.charge>.025&&g.v<v-16);
    b.tick(40);
    if(g.checkpoint!==last){
      assert.equal(g.checkpoint,last+1);last=g.checkpoint
    }
    if(a.mode==='done'){
      assert.equal(last,g.route.stops.length-2);
      const info=[id,h,g.time.toFixed(1),g.hits,g.reds,Math.round(g.v),a.jobClock().toFixed(1),g.passes,g.ride?.value].join(' ');
      assert.ok(b.el('#modalInner').innerHTML.includes(g.mission.win||'Delivered!'),info);console.log('Drive',info);return
    }
 }
 throw Error('Mission pilot timed out '+id+' '+[g.time,g.dist,g.hits,g.passes,g.v,g.ride?.value,a.mode])
}

if(process.env.PILOT!=='0')test('all fifteen missions are winnable in actual drives at 10 am and 10 pm',()=>{
 console.log('Drive columns: mission, hour, elapsed seconds, hits, reds, arrival km/h, final score, passes, comfort');
 for(const h of [10,22])for(const {id,comfort} of one.errands)if(comfort)pilot(id,h,7,0,0,.97,id==='friend'?75:95);else pilot(id,h,7,2,7,.98,170)
});
if(process.env.SWEEP!=='0'){
 const results=sweep();
 if(results.length===routes.length*maps.length)console.log('Sprints km',results.reduce((s,v)=>s+v.dist,0)/1000);
 if(process.env.EXTRA){for(let mode of [0,2])sweep(mode)}
}
console.log('Sweep took',((perf()-started)/1000).toFixed(2),'s');
test('countdown, stopped timer, no movement from steering alone, HUD, pause and resume',()=>{
 const b=roadBrowser(),{a,key,wait,el,window,document}=b;
 a.command('start');assert.equal(a.mode,'count');assert.equal(el('#callout').textContent,'3');
 key('ArrowUp');wait(900);assert.equal(a.state.time,0);assert.equal(a.state.dist,0);key('ArrowUp',false);
 a.command('pause');wait(6000);assert.equal(a.mode,'paused');key('KeyP');b.startLine();key('KeyA');wait(2500);
 assert.equal(a.state.time,0);assert.equal(a.state.dist,0);assert.equal(el('#callout').textContent,'Hold Accelerator to start');key('KeyA',false);
 key('ArrowUp');wait(2000);near(a.state.time,2);assert.ok(a.state.v>30&&a.state.v<35);assert.ok(a.state.dist>0);
 wait(600);near(a.state.time,2.6);assert.ok(a.state.v>35);
 const t=a.state.time,dist=a.state.dist;key('Escape');assert.equal(a.mode,'paused');assert.equal(a.held('gas'),false);wait(10000);near(a.state.time,t);
 a.command('resume');wait(400);near(a.state.time,t+.4);assert.ok(a.state.dist>dist);assert.equal(el('#speed').textContent,Math.round(a.state.v));
 key('ArrowRight');window.emit('blur');assert.equal(a.mode,'drive');assert.equal(a.held('right'),false);
 b.document.hidden=true;b.document.emit('visibilitychange');assert.equal(a.mode,'paused');
 b.document.hidden=false;b.document.emit('visibilitychange');key('KeyP');wait(100);assert.equal(a.mode,'drive');
 document.hidden=true;document.emit('visibilitychange');assert.equal(a.mode,'paused');assert.equal(b.frames.size,0);
});
test('all keyboard mappings, multi-touch, brake priority, recovery, held-input cleanup',()=>{
 const b=roadBrowser(),{a,key,wait,pointer}=b;a.setup(0,0,1,1,'empty');b.startLine();
 for(let [code,name] of Object.entries({KeyW:'gas',ArrowUp:'gas',KeyS:'brake',ArrowDown:'brake',ArrowLeft:'left',KeyA:'left',KeyD:'right',ArrowRight:'right',Space:'boost',ShiftLeft:'boost',ShiftRight:'boost'})){
    key(code);assert.ok(a.held(name));key(code,false);assert.ok(!a.held(name))
 }
 key('KeyW');key('ArrowUp');key('KeyW',false);assert.ok(a.held('gas'),'W release cleared held ArrowUp');key('ArrowUp',false);
 pointer('gas',2);wait(3000);const g=a.state;assert.ok(g.v>44&&g.v<52&&g.a4TractionLoss>0);
 wait(1500);assert.ok(g.v>60);
 b.stick(3,'pointerdown',-1);wait(620);assert.ok(g.x< -.5,g.x);b.stick(3,'pointercancel');assert.ok(a.held('gas'));near(a.steeringInput(),0);
 b.stick(5,'pointerdown',1);wait(1650);assert.ok(g.x>0,g.x);b.stick(5,'lostpointercapture');near(a.steeringInput(),0);
 const v=g.v;pointer('brake',7);pointer('boost',8);wait(50);assert.ok(g.v<v&&!g.boost,'brake immediately after full-lock steering');
 wait(500);assert.ok(g.v<v-17);assert.ok(!g.boost);assert.equal(g.charge,1);
 pointer('gas',2,'pointerup');pointer('boost',8,'pointerup');wait(2000);assert.equal(g.v,0);
 pointer('brake',7,'pointerup');wait(500);assert.equal(g.v,0);
 key('Space');wait(700);assert.ok(g.v>26&&g.charge<1);a.command('pause');
 assert.ok(!a.held('boost'));a.command('resume');wait(200);assert.equal(g.boost,false);
});
test('analog steering dead zone, fractional lock, capture, independent gas and pause cleanup',()=>{
 if(html){
   const page=fs.readFileSync(html,'utf8'),sliders=page.match(/<[^>]*\bid="steering"[^>]*>/g)||[];
   assert.equal(sliders.length,1);assert.match(sliders[0],/\brole="slider"/);
   assert.match(page,/\bid="stickThumb"/);
   assert.doesNotMatch(page,/data-control="(?:left|right)"/)
 }
 const b=createBrowser(),{a,key,stick,pointer,wait}=b,slider=b.el('#steering');
 a.setup(0,0,1,1,'empty');b.startLine();pointer('gas',1);wait(1800);
 stick(2);assert.ok(slider.hasPointerCapture(2));near(a.steeringInput(),0);
 stick(2,'pointermove',.02,.8);near(a.steeringInput(),0);
 stick(2,'pointermove',.3);const partial=a.steeringInput();assert.ok(partial>0&&partial<1);
 assert.equal(slider.getAttribute('aria-valuenow'),String(Math.round(100*partial)));
 wait(260);assert.ok(a.state.steer>0&&a.state.steer<=partial+.00001);
 stick(3,'pointerdown',-1);stick(3,'pointermove',-.85);near(a.steeringInput(),partial);
 stick(3,'pointerup');near(a.steeringInput(),partial);
 stick(2,'pointermove',-.3);near(a.steeringInput(),-partial);
 stick(2,'pointermove',-.66);assert.ok(a.steeringInput()<-.9&&a.steeringInput()>-1);
 stick(2,'pointermove',-.70);near(a.steeringInput(),-1);assert.equal(slider.getAttribute('aria-valuetext'),'100% left');
 pointer('gas',1,'pointerup');near(a.steeringInput(),-1);assert.ok(!a.held('gas'));
 stick(2,'pointermove',2);near(a.steeringInput(),1);
 pointer('gas',4);stick(2,'pointerup');near(a.steeringInput(),0);assert.ok(a.held('gas'));
 assert.equal(slider.getAttribute('aria-valuetext'),'Straight');assert.equal(b.el('#stickThumb').style.transform,'translateX(0%)');
 for(const end of ['pointercancel','lostpointercapture']){
   stick(5,'pointerdown',-1);near(a.steeringInput(),-1);stick(5,end);near(a.steeringInput(),0);
   stick(5,'pointermove',1);near(a.steeringInput(),0);assert.ok(a.held('gas'))
 }
 stick(6,'pointerdown',1);near(a.steeringInput(),1);a.command('pause');near(a.steeringInput(),0);assert.ok(!a.held('gas'));
 assert.ok(!slider.hasPointerCapture(6));stick(8,'pointerdown',-1);near(a.steeringInput(),0);
 a.command('resume');stick(6,'pointermove',-1);near(a.steeringInput(),0);
 stick(7,'pointerdown',-1);near(a.steeringInput(),-1);b.window.emit('resize');near(a.steeringInput(),0);assert.ok(!slider.hasPointerCapture(7));
 for(const [code,lock] of [['ArrowLeft',-1],['ArrowRight',1],['KeyA',-1],['KeyD',1]]){
   key(code);near(a.steeringInput(),lock);key(code,false);near(a.steeringInput(),0)
 }
});
test('speed mode discharge, lockout, coasting, release-to-rearm, recharge, HUD',()=>{
 const b=createBrowser(),{a,key,wait}=b;
 a.setup(0,0,1,1,'empty');b.startLine();const g=a.state;
 key('Space');wait(4000);assert.ok(g.boost);near(g.charge,.1,.001);assert.ok(g.v>150);
 wait(600);assert.ok(g.empty&&!g.boost&&g.charge<.02);
 key('KeyW');wait(7500);assert.ok(g.empty&&!g.boost&&g.charge>.13);
 key('Space',false);wait(30);assert.equal(g.empty,false);key('ShiftLeft');wait(40);assert.equal(g.boost,true);
 near(parseFloat(b.el('#charge').style.width),g.charge*100);assert.equal(b.el('#race').classList.contains('boosting'),true);
});
test('traffic hit, ghost protection, rewarded close and wide overtakes',()=>{
 const b=createBrowser(),{a}=b;a.setup(0,0,1,1,'normal');b.startLine();const g=a.state;g.v=100;g.charge=.1;
 const t=g.traffic.find(t=>t.slot===0);g.x=t.x;t.type='cab';g.dist=t.z-4;a.moveTraffic(g,0);assert.equal(g.hits,1);assert.ok(g.v<100&&g.v>0);assert.ok(g.charge<.1);a.moveTraffic(g,.01);assert.equal(g.hits,1);g.charge=.1;
 g.dist=t.z+4;a.moveTraffic(g,0);assert.equal(g.passes,0);
 for(const [i,dx,expected] of [[1,2.25,.35],[2,3.65,.44]]){
    const v=g.traffic.find(t=>t.slot===i);g.x=v.x+(v.x>0?-dx:dx);g.dist=v.z+3;g.inv=0;a.moveTraffic(g,0);assert.equal(g.passes,i);near(g.charge,expected);
    a.moveTraffic(g,0);assert.equal(g.passes,i)
 }
});
test('traffic contact responds to mass, approach angle and momentum',()=>{
 function hit(car,type,side=0){
  const b=createBrowser(),{a}=b;a.setup(car,0,0,1,'normal');b.startLine();
  const g=a.state,t=g.traffic.find(t=>t.slot===0);t.type=type;g.v=140;g.x=t.x+side;g.dist=t.z-(side?2:3.2);
  a.moveTraffic(g,0);assert.equal(g.hits,1);assert.ok(g.v<140&&g.v>=0&&g.charge<1&&t.hit);return g
 }
 const auto=hit(0,'auto'),truck=hit(0,'truck'),suv=hit(5,'truck');
 const left=hit(0,'truck',-1.4),right=hit(0,'truck',1.4);
 assert.ok(suv.v>truck.v||suv.charge>truck.charge);
 assert.ok(auto.v>truck.v||auto.charge>truck.charge);assert.ok(left.v>truck.v);
 assert.ok(left.vx<0&&right.vx>0&&Math.abs(left.vx)>Math.abs(truck.vx));
 near(left.v,right.v);near(left.vx,-right.vx)
});
test('low-speed queue escape stays inside the road on both sides',()=>{
  for(const dir of [-1,1]){
    const b=createBrowser(),a=b.a;a.setup(0,indexOfRoute('cooke'));b.startLine();const g=a.state,t=g.traffic.find(v=>v.slot===0);
    g.x=dir*wall(g);g.v=10;g.steer=dir;t.x=dir*1.825;t.type='truck';t.v=0;t.hit=true;g.dist=t.z-3.2;
    b.key(dir>0?'KeyD':'KeyA');b.key('KeyW');a.simulate(.01);
    assert.ok(Math.abs(g.x)<=wall(g)+1e-8,g.x+' exceeds road boundary of '+wall(g))
  }
});
test('preference menu, mode cycle, camera, night, automatic throttle, traffic settings',()=>{
 const b=createBrowser(),{a,key,wait,select}=b;
 a.command('settings');select({pref:'autoGas',value:'1'});select({pref:'drive',value:'0'});select({pref:'density',value:'empty'});select({pref:'light',value:'night'});a.command('close');a.command('start');b.startLine();
 const g=a.state;assert.ok(g.night);assert.equal(g.traffic.length,0);wait(800);near(g.time,.8);assert.ok(g.v>0&&!g.awaitThrottle);
 key('ArrowUp');wait(80);key('ArrowUp',false);wait(800);assert.ok(g.v>20);key('KeyS');wait(900);assert.equal(g.v,0);key('KeyS',false);wait(500);assert.ok(g.v>0);
 for(const i of [1,2,0]){key('KeyM');assert.equal(a.prefs.drive,i)}
 key('KeyC');assert.equal(a.prefs.view,'cockpit');assert.equal(a.storage.get('prefs').view,'cockpit');
 key('Tab');assert.equal(a.mode,'paused');assert.equal(a.panel,'map');a.command('resume');
 a.command('settings');select({pref:'light',value:'day'});assert.ok(!g.night);a.command('close');assert.equal(a.mode,'drive');
 const newPage=createBrowser(b.store);assert.deepEqual(newPage.a.prefs,a.prefs);
});
test('three drive profiles, acceleration, top speed cap and steering for all setups',()=>{
 const b=roadBrowser(),{a,key,wait}=b;
 for(const [i,t] of maps){
  const v=[],x=[],loss=[];
  for(let mode=0;mode<3;mode++){
   // Isolate boost from the speed penalty at a Kalyan Nagar red light.
   a.setup(i,indexOfRoute('nice'),t,mode,'empty');b.startLine();const g=a.state;g.path.curve.fill(0);g.path.y.fill(0);
   assert.ok(!g.lights.some(Boolean));g.holes=[];g.works=[];
   assert.ok(g.roadSim&&g.chassis);
   key('KeyW');wait(2000);v.push(g.v);loss.push(g.a4TractionLoss);
   key('KeyD');wait(400);x.push(g.x);key('KeyD',false);wait(26000);
   near(g.v,g.stats.top*a.driveModes[mode].top,.01);
   key('Space');wait(3200);assert.ok(g.v>g.stats.top*a.driveModes[mode].top);assert.ok(g.v<=g.stats.top+51+.001)
  }
  for(let mode=1;mode<3;mode++){
   // At the grip ceiling a higher demand increases traction loss instead
   // of speed. Require the increased demand in either case.
   assert.ok(v[mode]>v[mode-1]||v[mode]===v[mode-1]&&loss[mode]>loss[mode-1]&&loss[mode-1]>0);
   assert.ok(x[mode]>x[mode-1])
  }
  if(t){const stock=a.specs(a.cars[i],0);assert.ok(a.state.stats.accel>stock.accel);assert.ok(a.state.stats.top>stock.top)}
 }
});
test('barrier hit only once, steering away recovers even after extended contact',()=>{
 const b=createBrowser(),{a,key,wait}=b;
 let minimum=Infinity;
 for(let profile=0;profile<3;profile++)for(let m of [1,-1])for(let car of [0,5,7]){
  a.setup(car,0,0,profile,'empty');b.startLine();
  const g=a.state;g.path.curve.fill(0);const dir=m===1?'KeyD':'KeyA',opp=m===1?'KeyA':'KeyD';
  key('KeyW');wait(5500);key(dir);wait(2300);near(g.x,m*wall(g));assert.ok(g.wall);assert.equal(g.hits,1);
  wait(9000);minimum=Math.min(minimum,g.v);assert.equal(g.hits,1);key(dir,false);key(opp);wait(950);
  if(g.wall||Math.abs(g.x-m*wall(g))<.7)warnings.add('Sluggish wall exit car='+car+' profile='+profile+' x='+g.x.toFixed(2));
  wait(500);assert.ok(Math.abs(g.x-m*wall(g))>1.25)
 }
 console.log('Lowest wall-hold speed (km/h)',minimum.toFixed(1));
 if(minimum<8)warnings.add('Gas against wall drops below 8 km/h');
});
test('fresh page restores trip, route/car/tune, progress and presets, terminal records',()=>{
 const b=createBrowser(),{a,key,wait,select}=b;
 select({car:'2'});select({map:'2'});a.command('routes');select({choose:'13'});select({long:'1'});a.command('useRoute');
 a.changePref('density','light');a.changePref('drive',2);a.command('start');b.startLine();key('KeyW');wait(1200);a.saveTrip();assert.equal(a.savedTrip(),null);
 wait(21000);assert.ok(a.savedTrip().dist>=220);assert.ok(a.state.dist-a.savedTrip().dist<221);key('Space');wait(150);a.command('pause');const saved=a.savedTrip();
 for(const p of ['dist','x','time','hits','passes','peak','charge'])assert.equal(a.state[p],saved[p]);assert.equal(saved.id,'square');assert.ok(saved.dealerPref);
 a.command('quit');select({car:'7'});a.changePref('density','normal');a.showRoute(0);
 const nb=createBrowser(b.store);assert.equal(nb.a.car,7);assert.equal(nb.a.route,0);
 nb.a.command('continue');nb.startLine();const ng=nb.a.state;
 for(const p of ['dist','x','time','hits','passes','peak','charge'])assert.equal(ng[p],saved[p]);assert.equal(ng.route.id,'square');assert.equal(ng.v,0);assert.equal(nb.a.car,2);assert.equal(ng.stats.hp,a.cars[2].hp[2]);assert.equal(nb.a.prefs.density,'light');
 assert.equal(ng.checkpoint,nb.a.lastPassed(ng.route.marks,ng.dist));
 nb.wait(2200);assert.equal(ng.time,saved.time);assert.equal(ng.dist,saved.dist);assert.equal(nb.el('#callout').textContent,'Hold Accelerator to start');
 run(nb,170,true);assert.equal(nb.a.savedTrip(),null);assert.ok(nb.a.records['square-long-light']);
 const again=createBrowser(nb.store);assert.deepEqual(again.a.records,nb.a.records);assert.equal(again.a.savedTrip(),null);
});
test('best record retention and partition by traffic and length; finish and next route actions',()=>{
 const b=createBrowser(),{a,key,tick}=b;
 for(const density of ['empty','light','normal','live'])for(const long of [false,true]){
   for(const t of [62,67,51]){
    a.setup(1,13,1,1,density,long);b.startLine();const g=a.state;g.dist=g.route.length-.10;g.v=100;g.time=t;key('KeyW');tick(50);
    assert.equal(a.mode,'done');assert.equal(g.record,t!==67);assert.match(b.el('#modalInner').innerHTML,t===67?(long?/Finish line/:/You won!/):/New best time/);
    near(a.records[a.recordKey(g.route)].time,(t===67?62:t)+.01)
   }
 }
 assert.equal(Object.keys(a.records).length,8);a.command('nextRun');assert.equal(a.route,14);b.startLine();assert.equal(a.state.time,0);assert.equal(a.state.dist,0);
 assert.deepEqual(createBrowser(b.store).a.records,a.records);
});
if(process.env.LONG!=='0')test('all full-length routes with sampled car, map, drive mode and traffic; clean test driver',()=>{
 const b=createBrowser(),{a}=b;let total=0,sec=0,results=[];
 for(const r of routes){const ci=r.i%a.cars.length,t=r.i%a.cars[ci].hp.length;a.setup(ci,r.i,t,r.i%3,['normal','empty','light','live'][r.i%4],true);b.startLine();
  const o=run(b,r.longKm*90+120,true,false);assert.equal(a.savedTrip(),null);total+=o.dist;sec+=o.sec;results.push(o)
 }
 console.log('Long routes',results.length,'km',total/1000,'simulated seconds',sec.toFixed(1),'max time',Math.max(...results.map(x=>x.sec)).toFixed(1));
});
if(process.env.EXTRA&&!process.env.ALL_TRAFFIC){sweep(1,'empty',false,false);sweep(1,'light',false,false)}
if(process.env.EDGE){
 test('long drive unassisted gas-only, 2012 Q7 Comfort and regular traffic',()=>{
  const b=createBrowser(),{a}=b;
  let speed=[];
  for(const r of routes){
    a.setup(5,r.i,0,0,'normal',true);b.startLine();
    speed.push(run(b,r.longKm*120+120,false,false).avg)
  }
  console.log('Long, gas only km/h',Math.min(...speed).toFixed(1),Math.max(...speed).toFixed(1));
 });
 const b=createBrowser(),{a,key,wait}=b;
 a.setup(0,0,0,1,'empty',true);b.startLine();
 key('ArrowUp');key('KeyW');wait(1000);key('KeyW',false);
 if(!a.held('gas'))console.log('EDGE keyboard alias ArrowUp + W: releasing just W clears gas');
 key('KeyW');wait(4500);a.command('pause');a.command('quit');
 const b2=createBrowser(b.store);b2.a.command('continue');b2.startLine();
 const g=b2.a.state,t=g.time,d=g.dist;
 b2.wait(2200);
 console.log('EDGE reloaded trip speed',g.v,'metres',g.dist-d,'timer change',g.time-t,'callout',b2.el('#callout').hidden?'hidden':b2.el('#callout').textContent);
 a.setup(0,0,1,1,'normal');b.startLine();key('ArrowUp');wait(4000);key('ArrowUp',false);key('KeyS');wait(40000);
 console.log('EDGE after stop brake',a.state.v,a.state.hits);
 for (const [k,v] of [['records','bad-json'],['prefs','bad-json'],['prefs','{"drive":4}'],['car','"bad"']]){
  try{createBrowser(new Map([['blrhr1-'+k,v]]))}catch(e){console.log('EDGE local storage invalid',k,v,e.message)}
 }
}
if(process.env.ALL_TRAFFIC) {
 for(const profile of [0,1,2])for(const d of ['empty','light','normal','live'])sweep(profile,d,false,true);
}
test('route and saved setup labels, length and checkpoint consistency for every route',()=>{
 const b=createBrowser(),{a,select,el}=b;
 // Here we jump instantly to 2 cm before each checkpoint. Isolate label
 // changes from collisions with cars occupying the teleport destination.
 a.changePref('density','empty');
 assert.equal(new Set(routes.map(r=>r.id)).size,routes.length);
 for (const route of routes)for (const long of [true,false]) {
   a.command('routes');select({group:String(route.group)});select({choose:String(route.i)});select({long:long?'1':'0'});a.command('useRoute');a.command('start');
   const g=a.state,r=g.route;
   assert.equal(r.id,route.id);assert.equal(r.longDrive,long);assert.equal(r.length,Math.round((long?r.longKm:r.km)*1000));
   assert.equal(r.marks[0],0);assert.equal(r.marks.at(-1),r.length);assert.equal(r.marks.length,r.stops.length);assert.ok(r.marks.every((m,i)=>!i||m>r.marks[i-1]));
   assert.equal(g.path.curve.length,g.path.x.length);assert.ok(g.path.curve.length>r.length+265);
   assert.ok(g.path.features.every(f=>f.from>=0&&f.to>f.from&&f.to<g.path.curve.length));
   b.startLine();b.key('ArrowUp');
   for(let j=1;j<r.marks.length-1;j++){
     g.dist=r.marks[j]-.02;g.v=60;assert.equal(a.simulate(.01),false);
     a.updateHUD();assert.equal(g.checkpoint,j,JSON.stringify([r.id,r.longDrive,g.dist,g.v,g.x,g.hits,g.checkpoint,r.marks[j],j]));assert.ok(el('#nextStop').textContent.includes(r.stops[j+1]));
   }
   a.command('pause');a.command('quit')
 }
});
test('all garage selectors for cars and tuning, including persistence across reload and links',()=>{
 const b=createBrowser(),{a,select,el}=b;
 for(const [car,map] of maps){
  const c=a.cars[car];select({car:String(car)});a.command('tuning');select({map:String(map)});
  assert.equal(a.car,car);assert.equal(el('#name').textContent,c.name);
  a.command('detail');assert.ok(el('#modalInner').innerHTML.includes(c.ad));
  a.command('close');a.command('start');assert.equal(a.state.stats.hp,c.hp[map]);assert.equal(a.state.stats.nm,c.nm[map]);
  const refreshed=createBrowser(b.store);refreshed.a.command('start');assert.equal(refreshed.a.state.stats.hp,c.hp[map]);assert.equal(refreshed.a.tuneName(),a.tuneName());
  a.command('pause');a.command('quit')
 }
});
test('logical time and acceleration independent of ordinary refresh rate',()=>{
 const results=[];
 for(let fps of [20,30,60,90,120,144]){
   const b=createBrowser(),{a,key,tick}=b;a.setup(0,0,1,1,'empty');b.startLine();key('KeyW');
   for(let i=0;i<4*fps;i++)tick(1000/fps);
   near(a.state.time,4);results.push([a.state.v,a.state.dist]);
 }
 for(const [v,d] of results){near(v,results[0][0],.09);near(d,results[0][1],.14)}
});
test('seeded input changes during variable-rate frames with all cars and routes',()=>{
 const b=createBrowser(),{a,key,tick}=b;
 let state=123456789;const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 for(const r of routes){
   const i=r.i%a.cars.length;a.setup(i,r.i,r.i%a.cars[i].hp.length,r.i%3,['normal','light','empty','live'][r.i%4]);b.startLine();
   const g=a.state,bound=wall(g);key('KeyW');tick(20);
   for(let j=0;j<3900&&a.mode==='drive';j++){
    if(j%13===0){
      const steer=random();key('KeyA',steer<.35);key('KeyD',steer>.65);key('Space',random()<.28);
      key('KeyW',random()<.92);key('KeyS',random()<.11);
      if(random()<.04)key('KeyM');if(random()<.02)key('KeyC');
    }
    let d=g.dist,t=g.time;
    tick(6+random()*55);
    assert.ok(g.dist>=d&&g.dist<=g.route.length&&g.v>=0&&g.v<=g.stats.top+51+.001&&g.time>=t,JSON.stringify({route:r.id,j,dist:g.dist,d,v:g.v,t,time:g.time}));
    assert.ok(insideRoad(g,bound)&&g.charge>=0&&g.charge<=1&&!(g.brake&&g.boost),JSON.stringify({route:r.id,j,x:g.x,bound,charge:g.charge,brake:g.brake,boost:g.boost}));
   }
 }
});
for(const w of warnings)console.log('WARN',w);
if(problems.length)console.log(problems.slice(0,12));
console.log('Overall failures',problems.length,'Warnings',warnings.size,'Time',((perf()-started)/1000).toFixed(2)+'s');
if(problems.length)process.exitCode=1;
