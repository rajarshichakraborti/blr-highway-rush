'use strict';
// Only count foreground driving frames, measured on the browser's animation
// timeline. Do not count watchdog ticks, simulations, the film or photo mode.
const framePace=(()=>{
 const target=58.2,states=new WeakMap();
 let display,element;
 const enabled=()=>display??=new URLSearchParams(window.location?.search||'').get('fps')==='1'||storage.get('fps53',false)===true;
 const fresh=()=>({last:null,ms:0,count:0,window:0,seen:0,stable:0,delay:0,sustained:0,hist:new Uint32Array(251)});
 function state(run){
   let s=states.get(run);
   if(!s){s=fresh();states.set(run,s)}
   return s
 }
 function paint(s){
   if(!element)element=document.getElementById('pace53');
   if(!element)return;
   element.hidden=!enabled();
   if(!element.hidden){
     const fps=s?.ms>=500?1000*s.count/s.ms:0;
     element.textContent=fps?fps.toFixed(1)+' avg FPS':'Measuring…';
     element.dataset.hit=fps>=target?'yes':'no'
   }
 }
 function resume(run){
   if(!run)return;
   const s=state(run);s.last=null;s.window=s.seen=s.stable=s.sustained=0;
   paint(s)
 }
 function sample(run,now,scale){
   const s=state(run);
   if(s.last===null){s.last=now;return scale}
   const ms=now-s.last;
   if(!Number.isFinite(ms)||ms<=0)return scale;
   s.last=now;s.ms+=ms;s.count++;s.hist[Math.min(250,Math.ceil(ms))]++;
   s.window+=ms;s.seen++;
   // One slow frame (shader load, app switch) is not sustained pressure.
   if(ms>1000/target+.01)s.sustained++;
   if(s.window<825)return scale;
   paint(s);
   const fps=1000*s.seen/s.window,late=s.sustained;
   s.stable=fps>=59&&late<2?s.stable+s.window:0;
   s.delay=Math.max(0,s.delay-s.window);
   s.window=s.seen=s.sustained=0;
   if(s.delay>0)return scale;
   // Quantised steps and asymmetric recovery keep the back buffer stable.
   // Reserve full resolution for text, the touch layer and the cockpit.
   if(fps<target&&late>=2&&scale>.64){
     s.delay=1200;s.stable=0;
     return Math.max(.64,Math.round((scale-(fps<42?.18:.09))*100)/100)
   }
   if(s.stable>=4800&&scale<1){
     s.stable=0;s.delay=1650;
     return Math.min(1,Math.round((scale+.06)*100)/100)
   }
   return scale
 }
 function read(run){
   const s=states.get(run);if(!s?.count)return null;
   let n=0,p95=0;
   for(;p95<250;p95++){n+=s.hist[p95];if(n>=.95*s.count)break}
   return {frames:s.count,ms:s.ms,average:s.count*1000/s.ms,p95}
 }
 function summary(run){
   const m=read(run);
   if(!m||m.ms<1000)return '';
   return '<div class="paceReport"><b>'+m.average.toFixed(1)+' avg FPS</b><span>'+Math.round(m.ms/100)/10+' s · 95th percentile '+(m.p95===250?'250+':m.p95)+' ms</span></div>'
 }
 function set(value,run){display=value==='on';storage.set('fps53',display);paint(run&&states.get(run))}
 function settings(){
   return '<div class="region">Frame rate</div>'+presets('pace53',[['off','Hidden'],['on','Show average FPS']],enabled()?'on':'off')+
   '<p class="note">Target '+target+' FPS. Resolution adjusts automatically. Pause to see your average since you started driving.</p>'
 }
 return {resume,sample,read,set,settings,summary,enabled,target}
})();
