'use strict';
// Original D minor pulse for arcade runs. The simulation drives a short Web
// Audio lookahead. Pausing a run never leaves a transport timer running.
const rushTrack=(()=>{
 const bass=[38,38,34,36,38,41,36,33];
 const motif=[62,69,72,67,65,69,74,72,65,69,72,74,67,65,64,69];
 const hz=n=>440*2**((n-69)/12);
 const unit=v=>Math.max(0,Math.min(1,v||0));
 const radio=()=>typeof rushRadio!=='undefined'&&!!rushRadio.title();
 const allowed=run=>run?.arcade&&typeof sound!=='undefined'&&sound.enabled&&sound.master&&
   sound.ctx&&sound.ctx.state!=='closed'&&!globalThis.document?.hidden;
 const cooldown={drift:.48,pass:.13,gate:.09,miss:.18,perfect:.12,start:.5,finish:.5};
 const noiseCache=new WeakMap();
 let current=null;
 function hiss(c){
   let b=noiseCache.get(c);if(b)return b;
   b=c.createBuffer(1,Math.ceil(c.sampleRate*.095),c.sampleRate);
   const data=b.getChannelData(0);
   // Difference successive samples for a short, bright shaker sound.
   let seed=371,prev=0;
   for(let i=0;i<data.length;i++){
     seed=seed*16807%2147483647;
     const x=seed/2147483647;
     data[i]=x-prev;prev=x
   }
   noiseCache.set(c,b);return b
 }
 function group(c){
   const out=c.createGain();
   out.connect(sound.master);
   return {c,out,voices:new Set(),closed:false}
 }
 function release(group){
   if(!group||group.closed)return;
   group.closed=true;
   const {c,out,voices}=group,t=c.currentTime;
   out.gain.setTargetAtTime(0,t,.004);
   for(const src of voices)try{src.stop(t+.018)}catch{}
   if(!voices.size)out.disconnect()
 }
 function stop(){
   const old=current;current=null;
   if(old){release(old.music);release(old.fx)}
 }
 function session(run){
   const c=sound.ctx;
   if(current?.key!==run.arcade||current?.c!==c){
     stop();
     current={key:run.arcade,c,at:c.currentTime,n:0,bpm:106,last:Object.create(null)}
   }
   return current
 }
 function hit(group,t,type,freq,volume,len,end=freq){
   const {c,out,voices}=group;
   if(voices.size>=24)return;
   const noise=type==='hiss',src=noise?c.createBufferSource():c.createOscillator();
   if(noise)src.buffer=hiss(c);
   else{
     src.type=type;src.frequency.setValueAtTime(freq,t);
     if(end!==freq)src.frequency.exponentialRampToValueAtTime(end,t+len*.84)
   }
   const env=c.createGain(),a=env.gain;
   a.setValueAtTime(.0001,t);
   a.linearRampToValueAtTime(volume,t+(noise?.001:.005));
   a.exponentialRampToValueAtTime(.0001,t+len);
   src.connect(env);env.connect(out);voices.add(src);
   src.onended=()=>{
     src.disconnect();env.disconnect();voices.delete(src);
     if((group.closed||group.tail)&&!voices.size){
       out.disconnect();
       if(group.tail&&current?.fx===group)current=null
     }
   };
   src.start(t);src.stop(t+len+.005)
 }
 function pulse(s,speed,chain,flare){
   const bus=s.music,t=s.at,j=s.n%16,bar=Math.floor(s.n/16)%8;
   const key=bass[bar],lift=chain>=3||speed>.55;
   if(j%4===0||j===11&&flare)hit(bus,t,'sine',146,.31,.156,42);
   if(j===4||j===12){
     hit(bus,t,'hiss',0,.13,.083);
     hit(bus,t,'triangle',224,.075,.1,143)
   }
   if(j%4===2||j%2&&lift)hit(bus,t,'hiss',0,j%2?.05:.105,j%2?.023:.046);
   if(j===0||j===3||j===6||j===10||j===14||j===15&&chain>5){
     const note=key+(j===14?7:j===3||j===10?12:0);
     hit(bus,t+.012,'triangle',hz(note),.165+.058*speed,.225)
   }
   if(j===2||j===9||j===14&&lift||j===6&&chain>=4||flare&&j%4===3){
     const note=motif[(bar*2+(j>>2))%motif.length]+(flare&&j%2?12:0);
     hit(bus,t,'triangle',hz(note),.048+chain*.005,.23);
     if(chain>=6||flare)hit(bus,t+.078,'sine',hz(note+12),.028,.2)
   }
 }
 function step(run,dt){
   if(!allowed(run)){if(current)stop();return}
   try{
     const s=session(run),now=s.c.currentTime;
     if(radio()||run.awaitThrottle){
       if(s.music){release(s.music);s.music=null}
       return
     }
     const speed=unit(run.v/205),chain=Math.round(unit(run.arcade.chain/9)*9);
     const burst=unit(run.arcade.burst/1.5);
     s.bpm+=(104+speed*34+chain*1.2+burst*7-s.bpm)*unit(dt*3);
     if(!s.music){s.music=group(s.c);s.at=now+.008}
     // Discard missed ticks after a slow frame instead of playing a burst.
     if(s.at<now-.03)s.at=now+.006;
     while(s.at<now+.075){
       pulse(s,speed,chain,burst>0);
       s.at+=15/s.bpm;s.n++
     }
   }catch{stop()}
 }
 function cue(run,type){
   if(!run?.arcade||!Object.hasOwn(cooldown,type))return;
   if(type==='finish')stop();
   if(!allowed(run)){stop();return}
   try{
     const s=session(run),t=s.c.currentTime;
     if(t-(s.last[type]??-1)<cooldown[type])return;
     s.last[type]=t;
     const onAir=radio();
     if(onAir&&s.music){release(s.music);s.music=null}
     const bus=s.fx??=group(s.c);
     const degree=[62,65,67,69,72,74,77,79,81,84][Math.round(unit(run.arcade.chain/9)*9)];
     // Keep a single quiet confirmation under a driver-selected station.
     if(onAir)hit(bus,t,'sine',type==='miss'?193:hz(degree),.072,.08);
     else if(type==='miss')hit(bus,t,'triangle',258,.19,.21,97);
     else if(type==='drift')hit(bus,t,'sine',hz(57),.1,.19,hz(69));
     else{
       const notes=type==='finish'?[62,65,69,74,81]:type==='start'?[50,57,62]:
         type==='perfect'?[degree,degree+7,degree+12]:type==='pass'?[69]:[degree,degree+7];
       const interval=type==='finish'?.085:type==='start'?.066:.038;
       notes.forEach((n,i)=>hit(bus,t+i*interval,i?'sine':'triangle',hz(n),
         (type==='pass'?.12:.195)-i*.017,type==='finish'?.46:.205))
     }
     if(type==='finish'){
       // The last note owns its tail. Do not keep the completed run alive.
       bus.tail=true
     }
   }catch{stop()}
 }
 return {step,cue,stop}
})();
