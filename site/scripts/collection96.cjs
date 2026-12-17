'use strict';
// Drive all dealer combinations through the garage entry point. Work with
// isolated saves so no test can write to a player's account or the network.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||'public';
const scripts=['data','tuning','drive','career','garage57','simulation','handling','collection96']
 .map(name=>fs.readFileSync(path.join(base,name+'.js'),'utf8')).join('\n;\n');
const ctx={data:{},handlers:{}};
const app=Function('ctx','document',`
 let mode='home',ci=0,ri=0,tune=0,panel='',run=null;
 const routes=[{id:'nice',city:'Bengaluru'},{id:'kol-saltlake',city:'Kolkata'},{id:'outer-del',city:'Delhi'}];
 const prefs={opponent:'club',drive:1,rain:false},modal={scrollTop:0},welcome={garage(){}},sound={drive(){}},release=()=>{};
 const storage={get:(k,d)=>structuredClone(ctx.data[k]??d),set:(k,v)=>{if(!ctx.blocked)ctx.data[k]=structuredClone(v)}};
 const $=id=>({addEventListener(k,f){ctx.handlers[id]=f}}),$$=()=>[],btn=(k,s)=>'<button data-cmd="'+k+'">'+s+'</button>';
 const sheet=(title,html)=>Object.assign(ctx,{title,html}),dismiss=()=>panel='',showRoute=i=>ri=i,showCar=i=>ci=i;
 function construct(extra={}){
   const car=cars[ci],r={route:routes[ri],car,stats:specs(car,1),v:0,...extra};
   roadSim.setup(r);garage57.setup(r);return r
 }
 function start(){run=construct();mode='drive'}
 function quit(){mode='home';run=null;panel=''}
 const roam58={open:city=>ctx.city=city};
 ${scripts}
 return {cars,collection96,garage57,cmd:garage57.action,construct,quit,state:()=>run,brakeCeiling}
`)(ctx,{addEventListener(){}});
const {cars,collection96,garage57,cmd,construct}=app;
const catalogue=JSON.stringify(cars),unique=new Set(),paints=new Set(),wheels=new Set();
for(let i=0;i<cars.length;i++){
 const car=cars[i],stats=new Set();
 for(let n=0;n<5;n++){
   cmd('collection96');ctx.handlers['#model96']({target:{selectedIndex:i}});
   ctx.handlers['#circuit96']({target:{selectedIndex:n%3}});
   cmd('d96-kit-'+n);assert.ok(ctx.html.includes(car.name)&&ctx.html.includes('/ 75'));
   cmd('d96-save');assert.equal(collection96.read().builds[car.id],n);
   cmd('d96-drive');const g=app.state();
   assert.equal(g.practice96,true);assert.equal(g.build96.index,n);assert.equal(g.car.id,car.id);
   assert.equal(g.route.id,['nice','kol-saltlake','outer-del'][n%3]);
   assert.equal(garage57.look(g.car),g.kit57);assert.equal(garage57.look(car).paint,null);
   assert.notEqual(g.car,car);assert.ok(Number.isFinite(g.stats.top+g.stats.accel+g.stats.nm+g.car.grip));
   paints.add(g.kit57.paint);wheels.add(g.kit57.rims);unique.add(g.car.id+'-'+g.build96.code);
   stats.add([g.stats.top,g.stats.accel,app.brakeCeiling(g)].join());
   const snapshot=JSON.stringify(g);garage57.setup(g);assert.equal(JSON.stringify(g),snapshot);
   g.time=60;g.peak=110;assert.ok(collection96.finish(g));assert.match(ctx.html,/leaderboard/);
   if(n===2){cmd('d96-again');assert.equal(app.state().build96.index,n)}
   app.quit();
   const roam=construct({roam:{}});assert.equal(roam.build96.index,n);assert.ok(!roam.practice96);
   const plain=construct();assert.equal(plain.car,car);assert.equal(plain.build96,undefined);
   assert.equal(collection96.finish(plain),false);
 }
 assert.equal(stats.size,5);
}
assert.equal(unique.size,75);assert.equal(paints.size,5);assert.equal(wheels.size,5);
assert.equal(Object.keys(collection96.read().builds).length,15);
for(const flag of ['multi','mission','daily','ranked','tharRun','jam','rival','arcade','tape','pursuit','challenge','job']){
 const event=construct({roam:{},[flag]:true});assert.equal(event.build96,undefined,flag)
}
assert.equal(JSON.stringify(cars),catalogue);
cmd('collection96');cmd('d96-kit-3');ctx.blocked=true;cmd('d96-save');assert.match(ctx.html,/Could not save/);
ctx.blocked=false;cmd('d96-roam');assert.equal(ctx.city,'Kolkata');
cmd('d96-save');assert.equal(collection96.read().builds.city,undefined);
ctx.data.collection96={selected:'<script>',builds:{a4:-1,bmw:9,city:'3',q5:null,merc:2}};
assert.deepEqual(collection96.read(),{selected:'',builds:{merc:2}});
console.log('PASS 75 dealer combinations, trim-specific physics and finishes, city launch, retries, save validation, event and catalogue isolation');
