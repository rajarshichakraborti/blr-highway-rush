// Local tests of scheduled audio targets and the cached art used in both rendering paths.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||(fs.existsSync('public/data.js')?'public':'.');
const read=f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8');
const src=['data','routes','cityart','streetscape','engine'].map(read).join('\n;\n');
let support=true,allocations=0;
function canvas(){
 allocations++;
 const el={texts:[]},ramp=()=>({addColorStop(){}});
 const c=new Proxy({canvas:el,globalAlpha:1,createLinearGradient:ramp,createRadialGradient:ramp,
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   fillText:t=>el.texts.push(t),measureText:t=>({width:support?t.codePointAt(0)%33:20})},
   {get:(o,k)=>o[k]??(()=>{})});
 el.getContext=()=>c;return el
}
const render=read('render');
assert.ok(render.includes('cityArt.verge'));
const theme=render.slice(render.indexOf('function themeAt'),render.indexOf('function terminalDistance'));
const api=Function('document','fetch',src+'\n'+theme+
 ';let scenery;return {routes,course,runRoute,createDriveAudio,verge:cityArt.verge,palette:(city,night)=>scenery=makeStreetscape(night,city)}')(
 {createElement:canvas},()=>assert.fail('no network'));
for(const [id,main,local,second,english] of [
 ['east','FILTER KAAPI','ಫಿಲ್ಟರ್ ಕಾಫಿ','MASALA DOSA','FRESH BREW'],
 ['kol-howrah','BHARER CHA','ভাঁড়ের চা','PHUCHKA','CLAY CUPS'],
 ['ring-del','NIMBU PANI','नींबू पानी','CHOLE KULCHE','FRESH LIME']]){
 const route=api.runRoute(api.routes.find(r=>r.id===id).i,false);
 const g={route,path:api.course(route),half:route.lanes*1.825+.49};
 for(const night of [false,true]){
   support=!night;
   const {carts}=api.palette(route.city,night);
   assert.equal(carts.length,2);assert.ok(carts[0].texts.includes(main)&&carts[1].texts.includes(second));
   assert.ok(carts[0].texts.includes(support?local:english));
   const used=new Set(),before=allocations;
   for(let k=0;k*120<route.length;k++){
     const a=[],b=[];api.verge(g,k,a);api.verge(g,k,b);
     assert.ok(a.length<=1);assert.deepEqual(a,b);
     for(const o of a){
       assert.ok(carts.includes(o.art));used.add(o.art);
       assert.ok(Math.abs(o.x)-o.w/2>g.half+1);
       assert.ok(o.z>=k*120&&o.z<(k+1)*120&&o.z<route.length);
       assert.ok(Math.abs(g.path.elev[o.z])<.14);
       assert.ok(!g.path.features.some(f=>o.z>=f.from&&o.z<=f.to));
     }
   }
   assert.equal(allocations,before);assert.equal(used.size,2,id)
 }
}
const param=()=>{
 const o={value:0};
 for(const key of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime']){
   o[key]=(v,t)=>{assert.ok(Number.isFinite(v)&&Number.isFinite(t));o.value=v}
 }
 return {...o,get value(){return o.value},set value(v){o.value=v},cancelScheduledValues(){}}
};
const sources=[],filters=[],pans=[];
const node=props=>({...props,connect(n){this.out=n},disconnect(){this.out=null}});
const ctx={
 currentTime:0,createGain:()=>node({gain:param()}),
 createStereoPanner(){const n=node({pan:param()});pans.push(n);return n},
 createBiquadFilter(){const n=node({frequency:param(),Q:param()});filters.push(n);return n},
 createBufferSource(){const n=node({playbackRate:param(),start(){},stop(at){this.end=at}});sources.push(n);return n},
 createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})
};
const audio=api.createDriveAudio(ctx,node({gain:param()}));
const g={v:129,car:{id:'a4'},stats:{top:228},dist:15,motorState:{gear:4,rpm:3000,rev:.65,spool:.82}};
function update(throttle=true,cabin=false){ctx.currentTime+=.05;audio.update(g,throttle,false,{engine:1},'test',cabin)}
update();const [,intake,wind,tyres,turbo]=filters;
const steady=intake.out.gain.value,base=tyres.out.gain.value,baseHz=tyres.frequency.value;
g.motorState.spool=0;update(false);
const lift=turbo.out.gain.value;assert.ok(lift>.2);
for(let i=0;i<12;i++)update(false);
assert.ok(turbo.out.gain.value<lift*.1);
g.motorState.spool=.82;update();assert.ok(intake.out.gain.value>steady);
g.bump=1;update();
assert.ok(tyres.out.gain.value>base*2&&tyres.frequency.value<baseHz);
g.bump=0;g.onShoulder=true;update();assert.ok(tyres.out.gain.value>base);
const open=wind.frequency.value;update(true,true);assert.ok(wind.frequency.value<open);
assert.equal(sources.length,4,'load changes do not allocate new continuous voices');
audio.pass(true,'bus',-2);const bus=sources.at(-1).end-ctx.currentTime;
assert.ok(pans.at(-1).pan.value<0);audio.pass(true,'auto',2);assert.equal(sources.length,5);
ctx.currentTime+=1;audio.pass(true,'bike',2);
assert.ok(pans.at(-1).pan.value>0);assert.ok(sources.at(-1).end-ctx.currentTime<bus);
audio.stop();audio.pass(true,'bus',2);assert.equal(sources.length,6);
assert.ok(sources.every(s=>Number.isFinite(s.end)));
console.log('PASS city cart placement, both palettes, script fallback, cache reuse, throttle lift, kerb rumble, passing sound and stereo direction');
