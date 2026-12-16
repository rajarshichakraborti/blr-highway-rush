// Run node tests/motorbank.cjs [public directory]. Uses the actual WAVs and
// mixer. A virtual Web Audio clock tracks channel routing and target gains,
// without pretending to simulate browser EQ or device speaker performance.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const read=file=>fs.readFileSync(path.join(process.argv[2]||'.',file));
const source=read('motorbank.js')+'\n;\n'+read('engine.js');
const samples={
 turbos:[3,5,'42cfb005be41ce9a5deeaca19517964611328d8959b9d948ab0ead9bb7a88d34'],
 gt3rs:[7,7,'0baf016eb3f7ac3db16aac3a80b6eca3e8696ce43596ac528e1a57c46f908ec8'],
 sto:[5,0,'83cd8e70aa8f709974a9d0d3a95793c40fcebc74a6cf23488bc856ff5bbcbac9']
};
const packPath=id=>'audio/'+id+'.wav';
const response=data=>({ok:true,arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)});
const local=async file=>response(read(file));
function factory(fetch=local){
 return new Function('fetch',source+'\nreturn {engineBanks,createDriveAudio}')(fetch);
}
const settle=()=>new Promise(done=>setImmediate(done));
function param(value=0){
 return {value,cancelScheduledValues(){},setTargetAtTime(v,t,lag){
   assert.ok(Number.isFinite(v)&&Number.isFinite(t)&&lag>0);this.value=v;
 }};
}
class Context {
 constructor(){
  this.state='running';this.currentTime=0;this.destination={};this.nodes=[];this.sources=[];
  this.master=this.createGain();this.master.gain.value=.26;this.master.connect(this.destination);
 }
 node(fields){
  const node={...fields,connect(a){this.out=a},disconnect(){this.out=null}};
  this.nodes.push(node);return node;
 }
 createBuffer(n,length,sampleRate){
  const channels=Array.from({length:n},()=>new Float32Array(length));
  return {length,sampleRate,numberOfChannels:n,getChannelData(i){return channels[i]}};
 }
 async decodeAudioData(bytes){
  const b=Buffer.from(bytes);
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.readUInt16LE(20),1);assert.equal(b.readUInt16LE(22),1);
  assert.equal(b.readUInt16LE(34),16);assert.equal(b.readUInt32LE(24),24000);
  const data=b.indexOf('data',36);assert.ok(data>=36);
  const count=b.readUInt32LE(data+4)/2,clip=this.createBuffer(1,count,24000);
  const channel=clip.getChannelData(0);
  for(let i=0;i<count;i++)channel[i]=b.readInt16LE(data+8+i*2)/32768;
  assert.ok(channel.some(v=>Math.abs(v)>.02));
  clip.idle=true;return clip
 }
 createGain(){return this.node({gain:param(1)})}
 createBiquadFilter(){return this.node({frequency:param(),Q:param()})}
 createBufferSource(){
  const source=this.node({playbackRate:param(1),until:Infinity,
   start(at){assert.ok(!this.started&&this.buffer);this.started=true;this.at=at},
   stop(at){assert.ok(this.started&&!this.done&&this.until===Infinity);this.until=at}
  });
  this.sources.push(source);return source;
 }
 tick(step=.05){
  this.currentTime+=step;
  for(const s of this.sources)if(!s.done&&s.until<=this.currentTime){s.done=true;s.onended?.()}
 }
 level(s){
  if(!s.started||s.done||s.at>this.currentTime)return 0;
  let v=1,n=s;
  for(;n&&n!==this.destination;n=n.out)if(n.gain)v*=n.gain.value;
  return n?v:0;
 }
 active(){return this.sources.filter(s=>this.level(s)>0)}
 clean(){
  this.tick(1);
  assert.ok(this.sources.every(s=>s.done&&!s.out),'leaked voice');
  assert.deepEqual(this.nodes.filter(n=>n.out),[this.master],'leaked graph');
 }
}
const clips=bank=>[...bank.on,...bank.off].map(c=>c.buffer);
function inspect(bytes,bank,id){
 const [on,off,hash]=samples[id];
 assert.equal(createHash('sha256').update(bytes).digest('hex'),hash,id+' WAV differs from the verified bank');
 assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
 assert.equal(bytes.readUInt32LE(40)+44,bytes.length);
 assert.equal(bank.on.length,on);assert.equal(bank.off.length,off);
 let frames=0;
 for(const group of [bank.on,bank.off]){
  let prev=0;
  for(const {rpm,buffer:b} of group){
   assert.ok(rpm>prev);prev=rpm;
   assert.equal(b.numberOfChannels,1);assert.equal(b.sampleRate,24000);
   const data=b.getChannelData(0);frames+=data.length;
   let peak=0,sum=0,power=0;
   for(const v of data){peak=Math.max(peak,Math.abs(v));sum+=v;power+=v*v}
   const rms=Math.sqrt(power/data.length);
   assert.ok(peak<1&&rms>.03&&rms<.25&&Math.abs(sum/data.length)<.01,id+' bad PCM at '+rpm);
   assert.ok(Math.abs(data[0]-data.at(-1))<.12,id+' loop discontinuity at '+rpm);
  }
 }
 assert.equal(44+2*frames,bytes.length);
}
async function checkBanks(){
 const seen=[];
 const {engineBanks:b}=factory(file=>{seen.push(file);return local(file)});
 assert.ok(read('audio/CREDITS.txt').includes('creativecommons.org/licenses/by/3.0/'));
 for(const id of ['factory','unknown','constructor','../x'])assert.equal(await b.load(new Context(),id),null);
 assert.equal(seen.length,0);
 for(const id of Object.keys(samples)){
  const ctx=new Context(),pending=b.load(ctx,id);
  assert.equal(b.load(ctx,id),pending);
  const bank=await pending;
  assert.ok(bank);inspect(read(packPath(id)),bank,id);
  assert.equal(seen.filter(f=>f===packPath(id)).length,1);
  const mix=b.attach(ctx,ctx.master,bank);
  for(const rpm of [850,2000,2500,4500,5750,6300,8000])for(const load of [0,.51,1]){
   ctx.tick(.1);mix.update(rpm,load,1,false);
   const active=ctx.active();
   assert.ok(active.length>=1&&active.length<=4);
   for(const s of active){
    assert.ok(s.loop&&clips(bank).includes(s.buffer));
    assert.ok(s.playbackRate.value>=.24&&s.playbackRate.value<=1.8);
    assert.ok(ctx.level(s)<=.30);
    if(load===0&&bank.off.length)assert.ok(bank.off.some(c=>c.buffer===s.buffer));
    if(load===1&&rpm>=4500)assert.ok(bank.on.some(c=>c.buffer===s.buffer));
   }
   if(rpm===4500&&load===.51)assert.equal(active.length,bank.off.length?4:2);
  }
  const filter=ctx.active()[0].out.out,open=filter.frequency.value;
  mix.update(8000,1,1,true);assert.ok(filter.frequency.value<open);
  mix.update(8000,1,0,false);assert.equal(ctx.active().length,0);
  ctx.tick(.3);mix.update(8000,1,0,false);ctx.tick(.1);
  assert.ok(ctx.sources.every(s=>s.done));
  mix.close();mix.close();mix.update(3000,1,1,false);ctx.clean();
 }
}
function driver(api){
 const ctx=new Context(),motor=api.createDriveAudio(ctx,ctx.master);
 const car={car:{id:'a4'},v:95,stats:{top:242},motorState:{rpm:4500,rev:.75,gear:3,spool:.6}};
 function update(pack,gas=true,cabin=false,rain=false){
   ctx.tick();motor.update(car,gas,rain,{engine:1},pack,cabin);
 }
 return {ctx,motor,update,car};
}
async function checkFailures(){
 const good=read(packPath('gt3rs')),wrong=Buffer.from(good);
 wrong.writeUInt32LE(44100,24);
 const attempts=[()=>({ok:false}),()=>response(good.subarray(0,-4)),()=>response(wrong),()=>response(Buffer.from('<html>not audio</html>')),()=>{throw Error('offline')}];
 const {engineBanks:b}=factory(async()=>attempts.length?attempts.shift()():response(good));
 const ctx=new Context();
 while(attempts.length)assert.equal(await b.load(ctx,'gt3rs'),null);
 assert.ok(await b.load(ctx,'gt3rs'),'failed request poisoned cache');
 const drive=driver(factory(async()=>({ok:false})));
 drive.update('gt3rs');await settle();drive.update('gt3rs');
 assert.ok(drive.ctx.active().some(s=>s.buffer.numberOfChannels===1&&drive.ctx.level(s)>.03),'no factory fallback');
 drive.motor.stop();drive.ctx.clean();
}
async function checkChanges(){
 const pending=new Map(),seen=[];
 const api=factory(file=>new Promise(resolve=>{seen.push(file);pending.set(file,()=>resolve(response(read(file))))}));
 const {update,ctx,motor,car}=driver(api);
 const audible=bank=>ctx.active().filter(s=>clips(bank).includes(s.buffer));
 update('factory');
 const idle=['diesel-idle','bus-idle','petrol-idle'].map(packPath);
 assert.deepEqual(seen,idle);
 for(const path of idle)pending.get(path)();
 await settle();update('factory');
 assert.equal(ctx.active().filter(s=>s.buffer.idle).length,1,'A4 mixes its diesel recording');
 update('turbos');update('gt3rs');update('sto');
 assert.deepEqual(seen,[...idle,...Object.keys(samples).map(packPath)]);
 pending.get(packPath('sto'))();await settle();update('sto');
 const sto=await api.engineBanks.load(ctx,'sto');
 assert.equal(audible(sto).length,2);
 for(const id of ['gt3rs','turbos']){
   pending.get(packPath(id))();await settle();update('sto');
   assert.equal(audible(await api.engineBanks.load(ctx,id)).length,0,'stale load became audible');
   assert.equal(audible(sto).length,2);
 }
 for(let i=0;i<16;i++){
  const id=Object.keys(samples)[i%3];car.motorState.rpm=4200+i*47;car.motorState.gear=i%5+1;
  update(id);await settle();update(id,!!(i%2),!!(i%3),i%4===0);
  assert.ok(audible(await api.engineBanks.load(ctx,id)).length>0);
  assert.ok(ctx.active().length<=9);
 }
 assert.deepEqual(seen,[...idle,...Object.keys(samples).map(packPath)]);
 ctx.master.gain.value=0;assert.equal(ctx.active().length,0,'mute bypass');
 motor.stop();motor.stop();ctx.clean();ctx.master.gain.value=.26;
 car.car.id='macan';update('factory');await settle();update('factory');assert.equal(ctx.active().filter(s=>s.buffer.idle).length,1);assert.equal(seen.length,6);motor.stop();ctx.clean();
 ctx.state='closed';update('turbos');assert.equal(ctx.active().length,0);
}
(async()=>{
 await checkBanks();await checkFailures();await checkChanges();
 console.log('PASS 3 WAV banks, 27 RPM loops, gain/overrun/cabin, mute, failed loads, cache retry, out-of-order switching and voice cleanup');
})().catch(err=>{console.error(err);process.exitCode=1});
