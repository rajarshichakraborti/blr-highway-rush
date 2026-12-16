'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['data','tuning','career','driver'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n;\n');
function setup(xp=0,write=true){
 const state={'driver-v1':{xp,name:'Sam',plate:'KA01RUSH',studio:1,rim:2,wrap:2,club:true}};
 const storage={get:(k,d)=>structuredClone(state[k]??d),set:(k,v)=>{if(write)state[k]=structuredClone(v)}};
 const screen={},fields={};
 const game=Function('storage','screen','fields','document',src+`
 let ci=0,mode='home',panel='';
 const sheet=(title,html)=>Object.assign(screen,{title,html}),btn=(n,l)=>n+' '+l,$=id=>fields[id]||null;
 return {driverProfile,career,cars,specs}`)(storage,screen,fields,{
   createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})}),
   documentElement:{dataset:{}},querySelectorAll:()=>[]
 });
 const run=(opts={})=>({time:85,hits:0,reds:0,route:{length:1020},car:game.cars[0],stats:game.specs(game.cars[0],0),...opts});
 return {...game,run,state,screen,fields}
}
const {driverProfile:p,career,run,state,screen}=setup();
assert.equal(p.read().lv,1); assert.equal(p.read().plate,''); assert.equal(p.read().club,false);
assert.equal(p.action('driver'),true);assert.match(screen.html,/Custom plates/);
let first=run({mission:{id:'courier'}});
p.finish(first);p.finish(first);
assert.equal(p.read().xp,60);assert.equal(p.read().finishes,1);
career.award(first,first.mission,true);career.award(first,first.mission,true);
assert.equal(p.read().xp,90);
assert.equal(career.read().cash,6700);
const second=run({mission:{id:'courier'},hits:1,reds:1});
p.finish(second);career.award(second,second.mission,false);
assert.equal(p.read().xp,130);
assert.equal(p.read().clean,1);assert.equal(p.read().metres,2040);
assert.match(p.result(second),/Level up/);
assert.equal(career.read().cash,6700);
const r=run({daily:{cup:true}});p.finish(r);assert.equal(p.read().xp,190);
p.finish(run({time:0}));assert.equal(p.read().xp,190);
for(const [n,k,value] of [[5,'plate','KA01RUSH'],[10,'rim',2],[15,'club',true],[20,'studio',1],[30,'wrap',2]]){
 const xp=100*(n-1);
 assert.notEqual(setup(xp-1).driverProfile.read()[k],value);
 assert.equal(setup(xp).driverProfile.read()[k],value)
}
const game=setup(4900),pro=game.driverProfile;
pro.open();assert.match(game.screen.html,/City Legend/);
const tuned=game.run({mission:{}});
pro.bind(tuned);assert.equal(tuned.clubTune,true);
assert.equal(tuned.stats.accel,game.specs(tuned.car,1).accel*1.04);
for(const flags of [{},{daily:{}},{multi:{}},{mission:{},multi:{}},{mission:{},daily:{}},{mission:{},tharRun:true},{mission:{},stats:game.specs(game.cars[0],3)},{mission:{},car:game.cars[1]}]){
 const ordinary=game.run(flags);pro.bind(ordinary);assert.equal(ordinary.clubTune,undefined)
}
for(const car of game.cars){
 const sprite={naturalWidth:620,naturalHeight:520};
 const race=game.run({sprite,car});pro.bind(race);
 assert.notEqual(race.sprite,sprite);assert.equal(race.sprite.naturalWidth,620)
}
// WebGL traversal must change wheel metal without tinting the rubber.
let painted='',spokes=[],lettering='';
const material={name:'Registration',map:{image:{width:640,height:144,getContext:()=>({save(){},translate(){},fillRect(){},fillText(v){lettering=v},restore(){}})}}};
const spoke={material:{name:'Rolling assembly'},geometry:{attributes:{position:{count:2,getX:()=>.12,getY:i=>i?.3:.17,getZ:()=>0},color:{setXYZ:i=>spokes.push(i)}}}};
pro.model({traverse(fn){fn({material});fn({material:{name:'Pearl lacquer',color:{set:v=>painted=v}}});fn(spoke);fn(spoke)}});
assert.equal(material.map.needsUpdate,true);assert.equal(lettering,'KA01RUSH');
assert.ok(painted);assert.deepEqual(spokes,[0]);
const profile=game.state['driver-v1'];
Object.assign(profile,{name:'<script>alert(1)</script>',plate:'<b>BAD</b>'});pro.open();
assert.doesNotMatch(game.screen.html,/<script>/);assert.equal(pro.read().plate,'BBADB');
const blocked=setup(0,false);blocked.driverProfile.finish(blocked.run());blocked.driverProfile.open();
assert.equal(blocked.driverProfile.read().xp,60);assert.match(blocked.screen.html,/Storage unavailable/);
console.log('PASS driver progression, clean and career bonus, unlocks, Club Stage 1 isolation, private player sprites, safe inputs and storage fallback');
