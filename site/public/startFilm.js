'use strict';
// Two moving cameras and the final cut all use the selected route and car.
// The start clock, physics and traffic remain parked throughout the sequence.
const startFilm=(()=>{
 let take;
 function ignition(){
  const c=sound.ctx;
  if(!sound.enabled||!c?.createBiquadFilter||!sound.master)return;
  const t=c.currentTime,v=c.createGain(),filter=c.createBiquadFilter();
  filter.type='lowpass';filter.frequency.value=230;
  filter.frequency.exponentialRampToValueAtTime(1050,t+1.83);
  filter.frequency.exponentialRampToValueAtTime(290,t+2.4);
  filter.connect(v);v.connect(sound.master);
  const gain=v.gain;gain.value=.001;
  for(const [s,n] of [[.09,.19],[.28,.08],[.85,.17],[1.08,.09],[1.81,.23],[2.25,.06],[2.6,.0001]])gain.exponentialRampToValueAtTime(n,t+s);
  for(const k of [1,2.01,3.02]){
   const o=c.createOscillator();o.type=k===1?'sawtooth':'triangle';o.frequency.value=31*k;
   for(const [s,hz] of [[.14,63],[.35,43],[.90,103],[1.08,60],[1.82,154],[2.34,51]])o.frequency.exponentialRampToValueAtTime(k*hz,t+s);
   o.connect(filter);o.start();o.stop(t+2.61)
  }
  return ()=>{gain.cancelScheduledValues(c.currentTime);gain.setTargetAtTime(.0001,c.currentTime,.018)}
 }
 function end(){
  if(!take)return;
  const {run,el,stop}=take;take=null;
  delete run.photo;run.repaint=true;
  el.hidden=true;$('#race').classList.remove('rolling51');stop?.()
 }
 function begin(run,resuming){
  end();
  if(!run||resuming||run.multi||run.daily||run.tharRun||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const el=$('#film51');if(!el)return;
  $('#filmCar').textContent=run.car.name;
  $('#filmRoad').textContent=run.route.name;
  $('#filmCity').textContent=run.route.city;
  $('#filmStill').src='art/'+(run.car.sprite||run.car.id)+'.webp';
  el.dataset.still=String($('#world').dataset.renderer!=='webgl2');
  el.dataset.cut='0';el.hidden=false;$('#race').classList.add('rolling51');
  $('#filmSkip').onclick=end;
  take={run,el,at:performance.now(),last:-1,stop:ignition()}
 }
 function frame(run){
  if(!take||take.run!==run)return false;
  const {el,at}=take,t=(performance.now()-at)*.001;
  if(t>=2.65||held('gas')){end();return false}
  const cut=t<.94?0:t<2.03?1:2;
  if(t-take.last<.046&&String(cut)===el.dataset.cut)return true;
  take.last=t;el.dataset.cut=String(cut);
  if(cut===2)delete run.photo;
  else if(el.dataset.still==='false'){
   const u=cut?(t-.94)/1.09:t/.94;
   run.photo=cut?{gl:true,yaw:-49+34*u,elevation:.13-.09*u,zoom:1.11-.15*u}:
     {gl:true,yaw:142+23*u,elevation:-.045+.055*u,zoom:1.64-.39*u}
  }
  run.repaint=true;
  return true
 }
 function key(code){
  if(!take||!['Space','Enter','KeyW','ArrowUp','Escape'].includes(code))return false;
  end();return code!=='KeyW'&&code!=='ArrowUp'
 }
 return {begin,frame,end,key}
})();
