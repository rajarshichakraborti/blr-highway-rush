'use strict';
// Run node scripts/rushRide.cjs public from site/. The sibling city fixture,
// when present, also exercises the live input listeners and drive loop.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||'public',prefs={opponent:'solo',drive:1};
const ride=Function('prefs',fs.readFileSync(path.join(base,'rushRide.js'),'utf8')+';return rushRide')(prefs);
function make(extra={}){
 const g={route:{},car:{axle:'FWD',weight:1610},v:95,charge:.31,hits:0,passes:0,steer:.78,...extra};
 ride.setup(g);return g
}
for(const flag of ['daily','multi','mission','tharRun','jam','ranked','rival','pursuit','challenge','arcade','tape'])
 assert.equal(make({[flag]:true}).rushRide,undefined,flag);
assert.equal(make({route:{longDrive:true}}).rushRide,undefined);
for(const [name,value] of [['job','work'],['density','jam'],['opponent','club'],['opponent','pro']]){
 const prev=prefs[name];prefs[name]=value;
 assert.equal(make().rushRide,undefined);prefs[name]=prev
}
assert.ok(make({quickStart:true}).rushRide);
function slide(hz,dir,extra={}){
 const g=make({steer:dir,...extra}),s=g.rushRide;
 g.brake=true;
 for(let i=0;i<hz*.2;i++)ride.slide(g,1/hz,dir,dir*12);
 g.brake=false;
 for(let i=0;i<hz*.2;i++)ride.slide(g,1/hz,dir,dir*12);
 const peak=g.drift;
 for(let i=0;i<hz*.8;i++)ride.slide(g,1/hz,0,0);
 assert.equal(g.drift,0);
 return {peak,charge:g.charge,kick:s.kick}
}
for(const hz of [30,60,120]){
 const left=slide(hz,-1),right=slide(hz,1);
 assert.ok(right.peak>.7&&right.peak<=1&&right.kick>0&&right.charge>.34);
 assert.equal(left.peak,-right.peak);assert.equal(left.charge,right.charge);
 assert.equal(slide(hz,1,{v:32}).peak,0);
 assert.equal(slide(hz,1,{inv:1}).peak,0);
 const g=make(),s=g.rushRide;
 for(let i=0;i<hz/10;i++)ride.nitro(g,1/hz,true);
 for(let i=0;i<hz/5;i++)ride.nitro(g,1/hz,false);
 assert.ok(s.window>0&&ride.nitro(g,1/hz,true));
 assert.ok(Math.abs(g.charge-.1)<1e-8);
 for(let i=0;i<hz;i++)assert.ok(ride.nitro(g,1/hz,false));
 for(let i=0;i<hz/4;i++)ride.nitro(g,1/hz,false);
 assert.equal(s.surge,0);
}
for(const issue of [{brake:true},{inv:.5},{service:{duration:1}},{motorState:{hot:true}},{charge:.17},{wall:true}]){
 const g=make();
 ride.nitro(g,.1,true);ride.nitro(g,.1,false);Object.assign(g,issue);
 assert.ok(!ride.nitro(g,.1,true))
}
const g=make();
ride.nitro(g,.1,true);ride.nitro(g,.1,false);
for(let i=0;i<8;i++)ride.nitro(g,.1,false);
assert.equal(ride.nitro(g,.1,true),false);
g.rushRide.airborne=true;g.brake=true;
for(let i=0;i<30;i++)ride.slide(g,.01,1,14);
assert.equal(g.drift,0);
g.rushRide.airborne=false;g.brake=false;
g.passes++;ride.progress(g);assert.equal(g.charge,.31);
g.passes++;ride.progress(g);assert.equal(g.charge,.37);
g.hits++;g.passes++;ride.progress(g);assert.equal(g.charge,.37);assert.equal(g.rushRide.chain,0);
ride.landing(g);assert.equal(g.charge,.55);assert.ok(g.rushRide.kick>0);
console.log('PASS solo eligibility, 30/60/120 Hz slide and release, paid nitro, lockouts, overtakes and landing');
const fixture=path.join(__dirname,'../../tests/qa-city.cjs');
if(fs.existsSync(fixture)&&process.argv[2]){
 const env=fs.readFileSync(fixture,'utf8').split('const problems=[]')[0];
 const launch=Function('require',env+`
 const active=files.slice();
 active.splice(active.indexOf('game.js'),0,'simulation.js','instruments.js','rushRide.js','jump51.js');
 const engine=compileBrowser(active);
 return ()=>createBrowser(new Map(),10,false,engine)
 `)(require);
 function sprint(id,opponent='solo'){
   const b=launch(),{a}=b;a.prefs.opponent=opponent;
   a.setup(a.cars.findIndex(c=>c.id===id),a.routes.findIndex(r=>r.id==='nice'),0,1,'empty');
   b.startLine();return b
 }
 assert.equal(sprint('a4','club').a.state.rushRide,undefined);
 for(const touch of [false,true]){
   const b=sprint('a4'),g=b.a.state,button=b.el('#controls [data-control=boost]');
   const boost=down=>touch?b.pointer('boost',6,down?'pointerdown':'pointerup'):b.key('Space',down);
   boost(true);b.wait(120);assert.ok(g.boost);assert.equal(button.dataset.ride,'prime');
   boost(false);b.wait(180);assert.equal(button.dataset.ride,'ready');
   const charge=g.charge;
   boost(true);b.wait(50);boost(false);b.wait(350);
   assert.ok(g.boost&&g.v>0);assert.equal(button.dataset.ride,'surge');
   assert.ok(Math.abs(g.charge-charge+.21)<1e-6);
   b.key('KeyS');b.wait(100);assert.ok(!g.boost&&g.rushRide.surge===0)
 }
 {
   const b=sprint('a4'),g=b.a.state,s=g.rushRide,r=s.ramps[0];
   assert.ok(r,'at least one clear launch lane on NICE Road');
   g.dist=r.z-12;g.v=112;g.x=r.x;g.charge=.25;g.traffic=[];g.streetUsers=[];g.crossings=[];
   g.path.curve.fill(0);g.path.y.fill(0);b.key('KeyW');
   b.wait(500);assert.ok(s.airborne&&s.height>0);
   const start=g.skids?.length||0;
   b.wait(300);assert.equal(g.skids?.length||0,start);
   b.wait(1000);assert.ok(!s.airborne&&s.distance>8&&g.charge>=.43);
   assert.equal(s.tip,'Landing +18%')
 }
 for(const {id} of launch().a.cars){
   const b=sprint(id),g=b.a.state;
   g.v=112;g.path.curve.fill(0);g.path.y.fill(0);g.x=0;g.charge=.25;
   b.key('KeyW');b.wait(20);b.key('KeyS');b.key('KeyD');b.wait(180);
   b.key('KeyS',false);b.wait(220);
   assert.ok(g.drift>.5&&g.skids?.length>0,id);
   b.key('KeyD',false);b.wait(250);
   assert.ok(g.rushRide.kick>0&&g.charge>.29,id);
   b.wait(600);assert.ok(!g.hits&&g.drift===0,id)
 }
 console.log('PASS integrated touch and Space, HUD, jump, landing, sprint isolation, all cars drift and recover')
}
