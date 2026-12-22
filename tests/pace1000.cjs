const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const game=fs.readFileSync(__dirname+'/../game.js','utf8');
const chunk=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)));
const focus=chunk('let focusGrace1000',"window.addEventListener('resize'"),loop=chunk('function loop(t,watchdog',"window.addEventListener('pagehide'");
let cleared=0,paused=0,sec=0,delay=null;
const callbacks={},doc={addEventListener:(k,f)=>callbacks[k]=f,hasFocus:()=>false};
const state={document:doc,window:doc,mode:'drive',g:{sky:{naturalWidth:200},sprite:{naturalWidth:320}},release:()=>cleared++,pause:()=>paused++,
 clearTimeout:()=>delay=null,setTimeout:(f,ms)=>{assert.equal(ms,750);delay=f},timerFrame:0,previous:0,clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),
 drawFrame(){},updateHUD(){},queueLoop(){},sound:{drive(){}},framePace:{sample:()=>.7},renderScale:1,simulate:dt=>{sec+=dt;return false}};
vm.createContext(state);vm.runInContext(focus+loop,state);
callbacks.blur();assert.equal(cleared,1);callbacks.focus();assert.equal(paused,0);assert.equal(delay,null);
callbacks.blur();delay();assert.equal(paused,1);doc.hidden=true;callbacks.visibilitychange();assert.equal(paused,2);
doc.hidden=false;state.loop(120);assert(sec>.059&&sec<.061);
for(let i=1;i<=30;i++)state.loop(120+16*i);
assert(Math.abs(sec-.6)<1e-5);assert.equal(state.renderScale,1);
for(let i=1;i<=120;i++)state.loop(600+100*i);
assert(state.g.frameDebt1000<.151);assert(Math.abs(sec+state.g.frameDebt1000-12.6)<1e-5);
for(const kind of ['multi','daily','mission']){
 state.g[kind]=true;state.previous=0;sec=0;state.loop(220);
 assert(Math.abs(sec-.22)<1e-6);state.g[kind]=null
}
console.log('PASS blur grace, release, hidden tab, stalled frame recovery, low FPS debt bound, unchanged competitive clocks and stable render scale');
