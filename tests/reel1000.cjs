const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const dir=__dirname+'/../';
const read=n=>fs.readFileSync(dir+n+'.js','utf8');
const poses=[],labels=[],copies=[],pending=new Map(),events={};
let seq=0,time=0,audio=0,videos=0;
const frame=t=>{time=t;for(const [id,f] of Array.from(pending.entries())){pending.delete(id);f(t)}};
const context={createLinearGradient:()=>({addColorStop(){}}),fillText:s=>labels.push(s),fillRect(){},drawImage:x=>copies.push(x)};
class Canvas{
 getContext(){return context}
 captureStream(){return {addTrack(){audio++},getTracks:()=>[{stop(){}}]}}
}
class Recorder{
 static isTypeSupported=t=>t==='video/webm';
 start(){this.state='recording';videos++}
 stop(){this.state='inactive';this.ondataavailable({data:new Blob(['encoded video'])});this.onstop()}
}
const param={setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};
const unit=()=>({gain:param,frequency:param,connect(){},start(){},stop(){}});
class Audio{
 constructor(){this.currentTime=0;this.createGain=unit;this.createOscillator=unit;this.createBiquadFilter=unit}
 createMediaStreamDestination(){return {stream:{getAudioTracks:()=>['score']}}}
 async resume(){}async close(){}
}
const env={window:{AudioContext:Audio},document:{createElement:()=>new Canvas(),addEventListener:(k,f)=>events[k]=f,removeEventListener:k=>delete events[k]},
 HTMLCanvasElement:Canvas,MediaRecorder:Recorder,Blob,performance:{now:()=>time},requestAnimationFrame:f=>{pending.set(++seq,f);return seq},cancelAnimationFrame:k=>pending.delete(k),
 resizeWorld(portrait){Object.assign(env.world,portrait?{width:720,height:1280}:{width:1280,height:720})},
 mode:'done',world:{width:1280,height:720,dataset:{renderer:'webgl2'}},prefs:{view:'cockpit'},art:()=>({naturalWidth:120}),
 drawFrame:x=>{if(x.publicReel){assert.equal(env.world.width,720);assert.equal(env.world.height,1280);poses.push(x)}},$:k=>({width:1280,height:720,k})};
vm.createContext(env);vm.runInContext(read('rewind')+';'+read('reel1000')+';this.reel=reel1000;this.tape=driveMemory',env);
const run=env.g={route:{city:'Bengaluru'},car:{id:'bmw'},sprite:{value:'private plate'},profile:'private profile',traffic:[]};
for(let i=0;i<=200;i++){Object.assign(run,{time:i/10,v:80+i/2,dist:i*4,x:.3});env.tape.step(run)}
(async()=>{
 assert.equal(env.tape.length(run),200);
 await assert.rejects(env.reel.record({...run,multi:true}));assert.equal(videos,0);
 const capture=env.reel.record(run);await new Promise(setImmediate);
 for(let i=0;i<=910;i++)frame(i*1000/60);
 const result=await capture;assert.equal(result.type,'video/webm');assert(result.size);assert.equal(audio,1);
 assert(poses.length>=400);assert(poses.every(x=>x.car.publicReel&&x.sprite!==run.sprite&&!x.profile));
 assert.equal(copies.length,poses.length*3);
 assert(!labels.join(' ').includes('private'));assert(labels.includes('RACE THE DAILY CHALLENGE'));
 assert.equal(env.world.width,1280);assert.equal(env.prefs.view,'cockpit');assert.equal(env.g,run);assert.equal(run.time,20);
 const cancel=env.reel.record(run);await new Promise(setImmediate);env.document.hidden=true;events.visibilitychange();
 await assert.rejects(cancel,/cancelled/);assert.equal(pending.size,0);assert.equal(env.world.width,1280);
 console.log('PASS 15 second portrait clip',poses.length,'rendered frames, all three canvas layers, anonymous metadata, isolated soundtrack, cancellation, no physics or view changes')
})()
