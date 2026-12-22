'use strict';
// Build a vertical video only after an explicit tap. Reuse the saved solo
// poses and world renderer. No screen capture, microphone or radio signal.
const reel1000=(()=>{
 let active;
 const width=720,height=1280,seconds=15;
 const codec=()=>typeof MediaRecorder==='function'&&
   ['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm']
   .find(type=>MediaRecorder.isTypeSupported?.(type));
 function available(run){
   return run&&!run.multi&&!run.roam&&!run.tharRun&&driveMemory.length(run)>=30&&
    typeof HTMLCanvasElement!=='undefined'&&HTMLCanvasElement.prototype.captureStream&&codec()
 }
 // Original score, with a continuously pitched motor following the replay.
 // The destination is the export stream only.
 function score(audio,duration){
   const out=audio.createMediaStreamDestination(),master=audio.createGain();
   master.gain.value=.68;master.connect(out);
   const start=audio.currentTime+.02;
   const tone=(hz,end,at,len,gain,type)=>{
     const oscillator=audio.createOscillator(),vol=audio.createGain();
     oscillator.type=type;oscillator.frequency.setValueAtTime(hz,at);
     oscillator.frequency.exponentialRampToValueAtTime(end,at+len);
     vol.gain.setValueAtTime(.001,at);vol.gain.exponentialRampToValueAtTime(gain,at+.009);
     vol.gain.exponentialRampToValueAtTime(.001,at+len);
     oscillator.connect(vol);vol.connect(master);oscillator.start(at);oscillator.stop(at+len)
   };
   const root=[55,65.41,49,43.65];
   for(let i=0;i*.125<duration-.12;i++){
     const at=start+i*.125,base=root[Math.floor(i/16)%4];
     if(i%4===0)tone(136,39,at,.21,.66,'sine');
     if(i%4===2)tone(3850,1940,at,.048,.047,'square');
     if(i%4===1||i%8===6)tone(base,base,at,.22,.42,'triangle');
     if([0,3,7,10,14].includes(i%16)){
       const note=base*[4,6,8,9,8][[0,3,7,10,14].indexOf(i%16)];
       tone(note,note,at,.29,.21,'triangle');tone(note*2,note*2,at+.12,.19,.066,'sine')
     }
   }
   const motor=audio.createOscillator(),volume=audio.createGain(),filter=audio.createBiquadFilter();
   motor.type='sawtooth';filter.frequency.value=510;volume.gain.value=.14;
   motor.connect(filter);filter.connect(volume);volume.connect(master);
   motor.start(start);motor.stop(start+duration);
   master.gain.setValueAtTime(.68,start+duration-.38);master.gain.linearRampToValueAtTime(0,start+duration);
   return {out,drive:v=>motor.frequency.setTargetAtTime(40+v*.31,audio.currentTime,.06)}
 }
 function overlay(c,f,t,duration){
   const lime='#d4ff42',white='#fffef4';
   const grad=c.createLinearGradient(0,0,0,height);
   for(const [stop,color] of [[0,'#031220f2'],[.34,'#06132100'],[.62,'#06132100'],[1,'#03111ffc']])grad.addColorStop(stop,color);
   c.fillStyle=grad;c.fillRect(0,0,width,height);
   function label(text,y,size,color=white,font='Race'){
     c.fillStyle=color;c.font='700 '+size+'px '+font+', sans-serif';c.textAlign='center';
     c.fillText(text,width/2,y,640)
   }
   const city=['Bengaluru','Delhi','Kolkata','Mumbai'].includes(f.route.city)?f.route.city:'India';
   label(city.toUpperCase()+'   /   INDIA',157,26,lime,'Body');
   label('HIGHWAY RUSH',236,81);
   const end=t>duration-2.55;
   label(end?'RACE THE DAILY CHALLENGE':Math.round(f.v)+' KM/H',1005,end?48:86,lime);
   label(end?'Play in your browser':'Highway Rush  •  Play in your browser',1053,28,white,'Body');
   c.fillStyle='#ffffff47';c.fillRect(92,1090,536,6);
   c.fillStyle=lime;c.fillRect(92,1090,536*Math.min(1,t/duration),6)
 }
 // Interpolate the ten-Hz pose buffer for fluid 30 Hz output. Never mutate
 // saved poses, advance physics or blend actors across a traffic despawn.
 function sample(run,n,position){
   const i=Math.max(0,Math.min(n-1,Math.floor(position))),u=position-i;
   const a=driveMemory.at(run,n-i),b=driveMemory.at(run,Math.max(1,n-i-1));
   const mix=(x,y,keys)=>{
     for(const key of keys)if(Number.isFinite(x[key])&&Number.isFinite(y[key]))x[key]+=(y[key]-x[key])*u
   };
   mix(a,b,['time','dist','v','x','vx','yaw','steer','bodyRoll','drift','lensTime']);
   if(a.rushRide&&b.rushRide)mix(a.rushRide,b.rushRide,['height','pitch']);
   for(let j=0;j<a.traffic.length;j++){
     const x=a.traffic[j],y=b.traffic[j];
     if(y&&x.kind===y.kind&&Math.abs(x.z-y.z)<8&&Math.abs(x.x-y.x)<1)mix(x,y,['x','z','yaw','v'])
   }
   for(const key of ['pursuit','rival'])if(a[key]&&b[key])mix(a[key],b[key],['x','z','yaw','v']);
   return a
 }
 function paint(s,t){
   const {canvas,run,car,sprite,n,duration}=s,c=canvas.getContext('2d'),p=Math.min(1,t/duration);
   const f=sample(run,n,p*(n-1));
   f.car=car;f.sprite=sprite;f.publicReel=true;
   if(typeof resizeWorld==='function'&&(world.width!==width||world.height!==height)){
     s.sized=true;resizeWorld(true)
   }
   const gl=world.dataset.renderer==='webgl2';
   const yaw=s.calm?0:27*Math.pow(1-p,4)-19*Math.pow(p,5);
   f.photo={gl,yaw,elevation:.21,zoom:Math.min(.98,.56*world.height/world.width)};
   const old=prefs.view;
   try{
     prefs.view='chase';drawFrame(f);
     const w=world.width,h=world.height,r=width/height;
     const sw=Math.min(w,h*r),sh=sw/r;
     function copy(layer){
       const factor=layer.width/w,ys=layer.height/h;
       c.drawImage(layer,(w-sw)*.5*factor,(h-sh)*.5*ys,sw*factor,sh*ys,0,0,width,height)
     }
     c.fillStyle='#08101b';c.fillRect(0,0,width,height);
     if(world.dataset.renderer==='webgl2'){copy($('#horizon3d'));copy($('#track3d'))}
     copy(world);
     overlay(c,f,t,duration);s.score?.drive(f.v)
   }finally{prefs.view=old}
 }
 function cancel(s){
   if(!s)return;
   s.cancelled=true;cancelAnimationFrame(s.id);
   s.reject?.(new Error('Video cancelled'));
   if(s.recorder?.state==='recording')s.recorder.stop();
   s.stream?.getTracks().forEach(track=>track.stop());
   s.audio?.close().catch(()=>{});
   if(s.sized){s.sized=false;resizeWorld()}
   if(active===s)active=null
 }
 function stop(){cancel(active)}
 async function record(run,progress=()=>{},withSound=true){
   if(!available(run)||active)throw Error('Video unavailable');
   const n=Math.min(driveMemory.length(run),seconds*10+1),duration=Math.min(seconds,(n-1)/10);
   const s=active={run,n,duration,canvas:document.createElement('canvas'),car:{...run.car,publicReel:true},
     sprite:art((run.car.sprite||run.car.id)+'-r'),calm:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
   const visibility=()=>{if(document.hidden)cancel(s)};
   document.addEventListener('visibilitychange',visibility);
   try{
     if(withSound){
       const Audio=window.AudioContext||window.webkitAudioContext;
       if(Audio){s.audio=new Audio();await s.audio.resume()}
     }
     if(!s.sprite.naturalWidth)await s.sprite.decode();
     if(s.cancelled)throw Error('Video cancelled');
     s.canvas.width=width;s.canvas.height=height;
     paint(s,0);
     s.stream=s.canvas.captureStream(30);
     if(s.audio){
       s.score=score(s.audio,duration);
       for(const track of s.score.out.stream.getAudioTracks())s.stream.addTrack(track)
     }
     const type=codec(),chunks=[];
     const recorder=s.recorder=new MediaRecorder(s.stream,{mimeType:type,videoBitsPerSecond:5500000});
     const blob=await new Promise((resolve,reject)=>{
       s.reject=reject;
       recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
       recorder.onerror=()=>reject(Error('Video encoder failed'));
       recorder.onstop=()=>chunks.length?resolve(new Blob(chunks,{type:type.split(';')[0]})):reject(Error('No frames recorded'));
       recorder.start();
       const start=performance.now();let last=-1;
       function tick(now){
         if(s.cancelled)return;
         try{
           const t=Math.max(0,(now-start)/1000),frame=Math.floor(t*30);
           if(frame!==last){paint(s,Math.max(0,t));last=frame;progress(Math.min(1,t/duration))}
           if(t>=duration)recorder.stop();else s.id=requestAnimationFrame(tick)
         }catch(error){reject(error)}
       }
       s.id=requestAnimationFrame(tick)
     });
     return blob
   }finally{
     document.removeEventListener('visibilitychange',visibility);
     cancel(s);
     if(g===run&&mode==='done')try{drawFrame({...run})}catch{}
   }
 }
 function mount(run,node,pause){
   if(!available(run))return;
   const wrap=document.createElement('div'),button=document.createElement('button'),hint=document.createElement('small');
   wrap.className='export1000';button.type='button';button.textContent='Make vertical video';
   hint.textContent='9:16 · Up to 15s · '+(sound.enabled?'Original audio':'Muted');
   wrap.append(button,hint);node.after(wrap);
   let blob;
   button.onclick=async e=>{
     e.stopPropagation();
     if(active){stop();return}
     if(blob){
       const ext=blob.type.includes('mp4')?'mp4':'webm',name='highway-rush.'+ext;
       if(typeof File==='function'&&navigator.share&&navigator.canShare){
         const files=[new File([blob],name,{type:blob.type})];
         try{if(navigator.canShare({files})){await navigator.share({files,title:'Highway Rush'});return}}
         catch(error){if(error.name==='AbortError')return}
       }
       const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);
       a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
     }
     pause();node.disabled=true;button.textContent='Cancel video';
     try{
       blob=await record(run,p=>hint.textContent='Making video · '+Math.round(p*100)+'%',sound.enabled);
       button.textContent='Save or share video';hint.textContent='Ready · '+(blob.size/1e6).toFixed(1)+' MB'
     }catch(error){
       button.textContent='Make vertical video';hint.textContent=error.message==='Video cancelled'?'Cancelled':'Video unavailable · Try the photo card'
     }finally{node.disabled=false}
   }
 }
 return {mount,stop,record}
})();
