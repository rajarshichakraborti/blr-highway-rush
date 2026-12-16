// Original RPM mixer. Recording provenance, edits and attribution in audio/CREDITS.txt.
// Sample offsets are in mono frames at 24 kHz, independent of the device rate.
const engineBanks=(()=>{
 const index={"turbos":{"on":[[4000,74056,9120],[5000,83176,25344],[6000,108520,33760]],"off":[[2000,0,5280],[3000,5280,14880],[4000,20160,25320],[5000,45480,11136],[6000,56616,17440]]},"gt3rs":{"on":[[2000,116653,33600],[3000,150253,7360],[4000,157613,6240],[5000,163853,23424],[6000,187277,25280],[7000,212557,25303],[8000,237860,33780]],"off":[[2000,0,18720],[3000,18720,9120],[4000,27840,4320],[5000,32160,5376],[6000,37536,27680],[7000,65216,27977],[8000,93193,23460]]},"sto":{"on":[[2000,0,5616],[3000,5616,17088],[4000,22704,7128],[6000,29832,29856],[7000,59688,25879]],"off":[]}};
 const names={factory:'Factory',turbos:'911 Turbo',gt3rs:'911 GT3 RS',sto:'Huracán'};
 const memory=new Map();
 function load(ctx,id){
  if(!Object.hasOwn(index,id))return Promise.resolve(null);
  if(memory.has(id))return memory.get(id);
  const pending=(async()=>{
    const response=await fetch('audio/'+id+'.wav');
    if(!response.ok)throw Error('Missing sound');
    const bytes=await response.arrayBuffer(),v=new DataView(bytes);
    // Reject an HTML error response, partial bank, or incompatible WAV. Keeping
    // each loop separate prevents interpolation into the next RPM band.
    const frames=[...index[id].on,...index[id].off].reduce((acc,row)=>acc+row[2],0);
    if(bytes.byteLength!==44+frames*2||v.getUint32(0)!==0x52494646||v.getUint32(8)!==0x57415645||
       v.getUint32(36)!==0x64617461||v.getUint16(20,true)!==1||v.getUint16(22,true)!==1||
       v.getUint32(24,true)!==24000||v.getUint16(34,true)!==16)throw Error('Bad sound');
    function clip([rpm,start,len]){
     const buffer=ctx.createBuffer(1,len,24000),dst=buffer.getChannelData(0);
     for(let i=0;i<len;i++)dst[i]=v.getInt16(44+2*(i+start),true)/32768;
     return {rpm,buffer}
    }
    return {on:index[id].on.map(clip),off:index[id].off.map(clip)}
  })().catch(()=>{memory.delete(id);return null});
  memory.set(id,pending);return pending
 }
 function attach(ctx,out,bank){
   const live=new Map(),filter=ctx.createBiquadFilter();
   filter.type='lowpass';filter.frequency.value=3500;filter.Q.value=-2;
   filter.connect(out);
   let count=0,closed=false;
   function stop(clip,voice){
    live.delete(clip);voice.source.stop(ctx.currentTime+.085);
   }
   function voice(clip,value,rpm,t){
    if(value<.001)return;
    let slot=live.get(clip);
    const rate=Math.min(1.8,Math.max(.24,rpm/clip.rpm));
    if(!slot){
     const source=ctx.createBufferSource(),level=ctx.createGain();
     slot={source,level};live.set(clip,slot);count++;
     source.buffer=clip.buffer;source.loop=true;source.playbackRate.value=rate;
     level.gain.value=0;source.connect(level);level.connect(filter);
     source.onended=()=>{source.disconnect();level.disconnect();if(--count===0&&closed)filter.disconnect()};
     source.start(t);
    }
    slot.source.playbackRate.setTargetAtTime(rate,t,.035);slot.weight=value;slot.last=t
   }
   function blend(clips,power,rpm,t){
    if(!clips.length||power<.001)return;
    let hi=0;
    while(hi<clips.length&&clips[hi].rpm<rpm)hi++;
    if(!hi||hi===clips.length)return voice(clips[hi?hi-1:0],power,rpm,t);
    const a=clips[hi-1],b=clips[hi],x=(rpm-a.rpm)/(b.rpm-a.rpm)*Math.PI/2;
    voice(a,Math.cos(x)*power,rpm,t);voice(b,Math.sin(x)*power,rpm,t)
   }
   return {
    update(rpm,load,gain,cabin){
     if(closed)return;
     const t=ctx.currentTime;
     filter.frequency.setTargetAtTime((cabin?.56:1)*(1150+load*3900+rpm*.42),t,.065);
     for(const v of live.values())v.weight=0;
     // The Turbo pack starts its on-throttle layer at 4000 RPM. Use
     // overrun at low revs so the idle is not pitched down two octaves.
     const x=load*Math.max(0,Math.min(1,(rpm-bank.on[0].rpm*.32)/(bank.on[0].rpm*.54)));
     if(bank.off.length){
      blend(bank.on,Math.sin(x*Math.PI/2)*gain,rpm,t);
      blend(bank.off,Math.cos(x*Math.PI/2)*gain*(.82+.32*load),rpm,t)
     }else blend(bank.on,(.54+.46*load)*gain,rpm,t);
     for(const [clip,v] of live){
      v.level.gain.setTargetAtTime(v.weight,t,.031);
      if(!v.weight&&t-v.last>.155)stop(clip,v)
     }
    },
    close(){
     if(closed)return;
     closed=true;
     for(const [clip,v] of live){v.level.gain.setTargetAtTime(0,ctx.currentTime,.012);stop(clip,v)}
     if(!count)filter.disconnect()
    }
   }
 }
 return {load,attach,names}
})();

// Sound choice stays on this browser. Auditioning a recording never writes
// a preference or changes a car's gearing or engine limits.
const engineRoom=(()=>{
 const known=key=>Object.hasOwn(engineBanks.names,key);
 const notes={turbos:'Turbocharged flat-six',gt3rs:'Naturally aspirated flat-six',sto:'Performante · V10'};
 let choice='factory',previousPage='',sampleCtx,preview,animation,serial=0,previewGain;
 function selected(){
   const key=storage.get('enginePack','factory');
   return known(key)?key:'factory'
 }
 function stop(){
   serial++;if(animation)cancelAnimationFrame(animation);
   animation=0;preview?.stop()
 }
 function open(){
   previousPage=panel;panel='engine';choice=selected();
   const c=mode==='paused'?g.car:cars[ci];
   sheet('Engine sound',
    '<div class="revMeter"><div><b id="revName">'+engineBanks.names[choice]+'</b><span><strong id="revNumber">0</strong> RPM</span></div><div class="revTrack"><i id="revBar"></i></div></div>'+
    '<p id="engineStatus" aria-live="polite">Tap a sound to hear it rev.</p>'+
    Object.entries(engineBanks.names).map(([key,title])=>
     '<button type="button" class="voicePick" data-cmd="listen-'+key+'" aria-pressed="'+(key===choice)+'">'+
     '<span class="listenIcon" aria-hidden="true"></span><span><b>'+(key==='factory'?c.name+' · '+c.engine:title)+'</b><small>'+
       (key==='factory'?'Real engine-family recording + RPM model':notes[key])+'</small></span><em>'+(key==='factory'?'Hybrid':'Recorded')+'</em></button>').join('')+
    '<p class="note">Recordings replace the exhaust note at your car’s RPM. Power and handling stay the same. <a href="audio/CREDITS.txt" target="_blank" rel="noopener">Audio credits</a></p>'+
    btn('useEngine','Use this sound',true))
 }
 function returnPage(){
   stop();
   const last=previousPage;
   if(last==='grid'||last==='online'){panel=last;grid.paint()}
   else if(last==='settings'||last==='detail'||last==='pause')openPage(last);
   else if(mode==='paused')resume();
   else dismiss()
 }
 function meter(rpm,max){
   $('#revNumber').textContent=String(Math.round(rpm/50)*50);
   $('#revBar').style.transform='scaleX('+Math.min(1,rpm/max)+')'
 }
 async function play(key){
   stop();const seq=serial;
   choice=key;
   const title=engineBanks.names[key],status=$('#engineStatus'),apply=$('[data-cmd=useEngine]');
   $('#revName').textContent=title;
   for(const b of $$('.voicePick'))b.setAttribute('aria-pressed',String(b.dataset.cmd==='listen-'+key));
   apply.disabled=true;meter(0,1);status.textContent='Loading '+title+'…';
   const Audio=window.AudioContext||window.webkitAudioContext;
   try{
    if(!sampleCtx){
     sampleCtx=sound.ctx||new Audio();
     previewGain=sampleCtx.createGain();previewGain.gain.value=.35;
     previewGain.connect(sampleCtx.destination);
     preview=createDriveAudio(sampleCtx,previewGain);
    }
    if(sampleCtx.state==='suspended')await sampleCtx.resume();
    if(seq!==serial)return;
    if(key!=='factory'&&!await engineBanks.load(sampleCtx,key))throw Error('Missing recording');
    if(seq!==serial||panel!=='engine')return;
    const car=mode==='paused'?g.car:cars[ci],demo={car,v:0,stats:{top:car.top}};
    powertrain.setup(demo);
    const s=demo.motorState,peak=key==='factory'?s.change:key==='turbos'?6000:key==='sto'?7000:8000;
    const start=sampleCtx.currentTime;
    apply.disabled=false;status.textContent=key==='factory'?'Modelled engine · '+car.name:'Recording · '+title;
    function frame(){
     if(seq!==serial||panel!=='engine'||document.hidden){stop();return}
     const age=sampleCtx.currentTime-start;
     const gas=age>.18&&age<1.96;
     const x=age<=.18?0:age<1.96?Math.sin((age-.18)/1.78*1.56):Math.exp(-(age-1.96)*2.5);
     s.rpm=s.idle+(peak-s.idle)*x;s.rev=s.rpm/(key==='factory'&&!s.petrol?6000:8000);s.spool=x;
     preview.update(demo,gas,false,{engine:1},key,false);meter(s.rpm,peak);
     if(age>3.4){stop();meter(0,1);status.textContent='Tap again to replay or use this sound.';return}
     animation=requestAnimationFrame(frame)
    }
    frame()
   }catch{
    if(seq!==serial)return;
    status.textContent=Audio?'Sound unavailable. Try again or select Factory.':'Audio is unavailable in this browser.';
    apply.disabled=key!=='factory'
   }
 }
 function action(cmd){
   if(cmd==='engine'){open();return true}
   if(panel!=='engine')return false;
   if(cmd.startsWith('listen-')&&known(cmd.slice(7)))play(cmd.slice(7));
   else if(cmd==='useEngine'){
    stop();storage.set('enginePack',choice);sound.pack=choice;
    if(!sound.enabled)sound.toggle();else sound.init();
    returnPage()
   }else if(cmd==='close')returnPage();
   else return false;
   return true
 }
 function button(){
   return '<button class="engineChoice" data-cmd="engine">'+icon('sound')+'Engine sound <b>'+engineBanks.names[sound.pack||'factory']+'</b>'+icon('next')+'</button>'
 }
 return {open,stop,selected,action,returnPage,button}
})();
