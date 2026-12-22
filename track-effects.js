/* ElevenLabs free sports car sound library, credited in the audio panel.
   Network or decode failure leaves the procedural engine and effects intact. */
(()=>{
  'use strict';
  const banks=new WeakMap();
  const sounds=['engine','drift','nitro'];
  function warm(ctx){
    if(!ctx||banks.has(ctx)||!ctx.decodeAudioData||typeof fetch!=='function')return;
    const bank=Object.create(null);
    banks.set(ctx,bank);
    for(const name of sounds)fetch('/el-'+name+'.mp3',{credentials:'omit',redirect:'error'})
      .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
      .then(b=>ctx.decodeAudioData(b)).then(audio=>{if(audio&&audio.duration<3)bank[name]=audio})
      .catch(()=>{})
  }
  function drive(ctx,bus,scene,boost,drift,rev,cabin=false){
    const bank=banks.get(ctx);
    if(!bank||ctx.state!=='running'||document.hidden||!bus)return;
    const time=ctx.currentTime;
    function play(name,level,rate,duration){
      const audio=bank[name];
      if(!audio)return false;
      try{
        const node=ctx.createBufferSource(),out=ctx.createGain(),len=Math.min(duration,audio.duration/rate);
        const peak=level*(cabin?.62:1);
        node.buffer=audio;node.playbackRate.value=rate;
        out.gain.setValueAtTime(0,time);out.gain.linearRampToValueAtTime(peak,time+.028);
        out.gain.setValueAtTime(peak,time+len*.56);out.gain.linearRampToValueAtTime(0,time+len);
        node.connect(out);out.connect(bus);
        node.onended=()=>{node.disconnect();out.disconnect()};
        node.start(time);node.stop(time+len);return true
      }catch{return false}
    }
    if(!scene.sampleStart)scene.sampleStart=time+.001;
    if(rev&&!scene.revTake&&time-scene.sampleStart<1.56)scene.revTake=play('engine',.15,.94,1.95);
    if(boost&&!scene.surgeTake)scene.surgeTake=play('nitro',.52,1.05,.98);
    if(!boost)scene.surgeTake=false;
    if(drift>.56&&time>=(scene.sampleSlide||0)){
      scene.sampleSlide=time+1.44;
      play('drift',.109,.87+Math.min(1,drift)*.21,.81)
    }
  }
  window.TrackEffects={warm,drive}
})();
