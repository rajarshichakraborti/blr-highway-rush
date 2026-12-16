'use strict';
// One target on the existing retry button. A consecutive clean-finish count
// stays on this device. Setup times stay in this tab, separate from Save time.
const encore=(()=>{
 const runs=new WeakMap(),bests=new Map(),key='solo-clean-v1';
 let pending;
 function count(){
  const n=pending??storage.get(key,null);
  return Number.isSafeInteger(n)&&n>=0&&n<=999999?n:null
 }
 function hint(){
  const n=count();
  if(n===null)return '';
  if(!n)return 'Clean solo finish · 20 extra XP';
  return n===1?'One clean solo finish · Go for two':n+' clean solo finishes in a row'
 }
 function eligible(r){
  return r&&prefs.opponent==='solo'&&!prefs.job&&!r.route.longDrive&&!r.daily&&!r.arcade&&!r.mission&&!r.multi&&
   !r.rival&&!r.extraRivals?.length&&!r.tharRun&&!r.pursuit&&!r.jam
 }
 function fixed(r){
  return !r.liveWeather&&!r.weather&&!r.trafficFlow?.live&&
   (prefs.density==='normal'||prefs.density==='light'||prefs.density==='empty')
 }
 // A clock-driven junction can change phase between retries even on the
 // same route. Include the actual lights, not just the traffic preset.
 function signature(r){
  const t=r.route,p=r.stats.map;
  return JSON.stringify([t.id,t.from,t.to,!!t.reverse,t.length,r.car.id,p?.i,p?.kind,p?.stage,
   r.stats.hp,r.stats.nm,r.stats.top,!!r.a4Sim,!!r.roadSim,!!r.assist,!!r.motorState?.manual,
   prefs.autoGas,prefs.drive,prefs.density,prefs.rain,prefs.hour,gameHour(),r.lightAt,r.night,
   r.lights?.map(s=>s&&[s.z,s.seed,s.period,s.red,s.amber])])
 }
 function start(r,saved){
  if(saved||!eligible(r)||r.dist!==0)return;
  runs.set(r,{id:fixed(r)?signature(r):'',density:prefs.density,drive:prefs.drive,
   rain:prefs.rain,auto:prefs.autoGas,hour:prefs.hour,light:r.lightAt,assist:r.assist,manual:r.motorState?.manual})
 }
 function step(r){
  const s=runs.get(r);
  if(!s||s.html)return;
  if(!eligible(r)){runs.delete(r);return}
  // A mid-run preference change disqualifies a time comparison even if the
  // player switches back before the finish. Avoid building keys per frame.
  if(s.id&&(!fixed(r)||s.density!==prefs.density||s.drive!==prefs.drive||s.auto!==prefs.autoGas||
     s.rain!==prefs.rain||s.hour!==prefs.hour||s.light!==r.lightAt||s.assist!==r.assist||s.manual!==r.motorState?.manual))s.id=''
 }
 function retry(r){
  const s=runs.get(r);
  if(!s||!eligible(r)||!Number.isFinite(r.dist)||r.dist<r.route.length||!Number.isFinite(r.time)||r.time<=0)
   return btn('start',r.rival?'Rematch':'Drive again',true);
  if(s.html)return s.html;
  // Match the driver profile's existing clean-finish bonus. Never grant XP
  // here, and never count an opened result twice (e.g. after Photo mode).
  const clean=r.hits===0&&r.reds===0;
  const n=clean?Math.min(999999,(count()||0)+1):0;
  storage.set(key,n);
  pending=storage.get(key,null)===n?undefined:n;
  let title=clean?'Retry · Go for '+(n+1):'Retry · Go clean';
  let note=clean?(n===1?'One clean finish':n+' clean finishes')+' · No hits or red lights':
    'No hits or red lights for 20 extra XP';
  if(s.id&&fixed(r)&&s.id===signature(r)){
   // finish() has already added each red-light penalty to r.time.
   const cs=Math.floor(r.time*100),prior=bests.get(s.id),best=prior?Math.min(prior,cs):cs;
   bests.delete(s.id);bests.set(s.id,best);
   if(bests.size>12)bests.delete(bests.keys().next().value);
   if(prior||clean){
    title='Retry · Beat '+raceTime((best+.0001)/100);
    note=!prior?'Your time for this setup':cs===prior?'Matched your best for this setup':
      (Math.abs(cs-prior)/100).toFixed(2)+' s '+(cs<prior?'faster than your best':'off your best')+' for this setup'
   }
  }
  s.html=btn('start','<span class="encoreTarget">'+icon('flag')+'<span><b>'+title+'</b><small>'+
   note+'</small></span>'+icon('next')+'</span>',true);
  return s.html
 }
 return {start,step,retry,hint}
})();
