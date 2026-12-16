'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const prefix=fs.existsSync('public/rewind.js')?'public/':'';
const js=['rewind','highlights'].map(f=>fs.readFileSync(prefix+f+'.js','utf8')).join('\n;\n');
let g,now=0,id=0,button,calm=false,failed=false;
const raf=new Map(),renders=[],copies=[];
const frame=t=>{for(const [key,fn] of Array.from(raf)){raf.delete(key);fn(t)}};
const element=()=>({textContent:'',style:{},setAttribute(k,v){this[k]=v}});
const canvas={getContext:()=>({drawImage:(...args)=>copies.push(args)})};
const doc={hidden:false,createElement(){
 const children={canvas};
 return {...element(),clientWidth:410,clientHeight:180,isConnected:true,
   querySelector:key=>children[key]??=element(),remove(){this.isConnected=false},
   addEventListener(key,handler){this[key]=handler}}
},addEventListener(key,f){this[key]=f},removeEventListener(key,f){if(this[key]===f)delete this[key]}};
const modal={open:true,classList:new Set()};modal.classList.remove=modal.classList.delete.bind(modal.classList);
const $=selector=>selector==='#modalInner'?{querySelector:()=>({after:b=>{button=b}})}:selector;
const prefs={view:'cockpit'},world={width:1365,height:960,dataset:{renderer:'classic'}};
const init=Function('document','$','world','prefs','modal','requestAnimationFrame','cancelAnimationFrame','rushFeel','drawFrame',js+
 '\nlet g,mode="done";return {h:rushHighlights,m:driveMemory,set:run=>{g=run}}');
const {m,h,set}=init(doc,$,world,prefs,modal,fn=>{raf.set(++id,fn);return id},k=>raf.delete(k),{calm:()=>calm},f=>{
 if(failed)throw Error('Renderer unavailable');
 renders.push(f)
});
function start(){
 now=0;g={time:0,v:111,dist:0,x:0,passes:0,hits:0,reds:0,route:{length:3000},feel:{pan:0},traffic:[{type:'auto',x:2,z:50}]};
 set(g)
}
function drive(ticks){
 for(let i=0;i<ticks;i++){
   now++;g.time=now/100;g.dist=now*.3;g.traffic[0].z=g.dist+2;g.feel.pan=now;
   m.step(g);h.step(g)
 }
}
start();
drive(500);
g.passes++;h.pass(g,g.traffic[0],.14);
drive(4000);
assert.equal(m.length(g),300);
assert.ok(m.at(g,300).time>=14.99);
assert.equal(h.select(g).label,'Close pass');
const clip=h.select(g).clip;
assert.ok(clip.length>18&&clip.length<=36);
const pose=clip.at(g,0);
assert.ok(pose.time<5);
pose.traffic[0].x=999;pose.feel.pan=999;
assert.equal(clip.at(g,0).traffic[0].x,2);
assert.notEqual(clip.at(g,0).feel.pan,999);
g.route.length=g.dist;
h.mount(g,'cupResult');
assert.equal(raf.size,1);
frame(0);frame(180);
assert.equal(copies.length,2);assert.equal(prefs.view,'cockpit');
assert.ok(renders[0].time<5);
button.click({stopPropagation(){}});assert.equal(raf.size,0);
button.click({stopPropagation(){}});frame(300);frame(4800);assert.equal(raf.size,0);
assert.equal(button.querySelector('.reelControl').textContent,'Replay');
button.click({stopPropagation(){}});frame(5100);doc.hidden=true;doc.visibilitychange();
assert.equal(raf.size,0);doc.hidden=false;
h.stop();assert.equal(modal.classList.size,0);assert.equal(doc.visibilitychange,undefined);
assert.equal(g.time,45);assert.equal(g.feel.pan,4500);
g.rival={z:g.dist-6,v:86,x:-2};
assert.equal(h.select(g).label,'Photo finish');
world.dataset.renderer='webgl2';copies.length=0;
h.mount(g,'result');frame(0);
assert.deepEqual(copies.map(c=>c[0]),['#horizon3d','#track3d',world]);
h.stop();assert.equal(raf.size,0);
calm=true;h.mount(g,'result');
assert.equal(raf.size,0);assert.equal(button.querySelector('.reelControl').textContent,'Play');
h.stop();
failed=true;h.mount(g,'result');
assert.equal(button.isConnected,false);assert.equal(prefs.view,'cockpit');
failed=calm=false;
start();drive(400);h.pass(g,g.traffic[0],.05);g.hits++;drive(155);
assert.equal(h.select(g),undefined);
g.daily={target:g.time+3.07};g.route.length=g.dist;
assert.equal(h.select(g).label,'Against the clock');
start();g.multi=true;drive(450);h.pass(g,g.traffic[0],.25);
g.route.length=g.dist;
h.mount(g,'result');
assert.equal(m.length(g),0);assert.equal(h.select(g),null);assert.equal(raf.size,0);
console.log('PASS bounded local highlights, long-run retention, close finishes, WebGL layers, reduced motion, replay controls, render failure and multiplayer exclusion');
