'use strict';
// Best times already live in the game save. A log entry, its splits and the
// car setup are kept only on explicit Save. Public posts are handled separately.
const timeLog=(()=>{
 const states=new WeakMap(),book='driveLog',reminder='driveReminder',limit=24;
 const html=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const valid=n=>Number.isSafeInteger(n)&&n>0&&n<86400000;
 const read=()=>{
  const list=storage.get(book,[]);
  return Array.isArray(list)?list.filter(r=>r&&valid(r.cs)&&typeof r.key==='string'&&typeof r.name==='string'&&typeof r.car==='string'&&Number.isFinite(new Date(r.ts).getTime())).slice(0,limit):[]
 };
 const clock=cs=>raceTime((cs+.0001)/100);
 const delta=n=>n===0?'Matched your best':(Math.abs(n)/100).toFixed(2)+' s '+(n<0?'quicker':'off your best');
 const date=n=>new Date(n).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
 const button=(cmd,label)=>'<button type="button" data-cmd="'+cmd+'">'+label+'</button>';
 let offer=null,skipped=null;
 // Interpolate at each junction, including the Adugodi and Madiwala
 // marks. A resumed long drive has no earlier split data, so skip its chart.
 function step(run,prev,dt){
  if(run.multi||run.tharRun)return;
  let s=states.get(run);
  const {dist,route,time,hits,reds}=run;
  if(!s){
   s={next:1,marks:[0],hits:prev>0?hits:0,reds:prev>0?reds:0,resumed:prev>.01};
   states.set(run,s)
  }
  if(reds>s.reds||hits>s.hits){
   const red=reds>s.reds;
   if(!s.event||red&&!s.event.red){
    const i=Math.max(0,lastPassed(route.marks,dist));
    s.event={red,where:i,metres:Math.max(0,Math.round(dist-route.marks[i]))}
   }
  }
  s.hits=hits;s.reds=reds;
  const marks=route.marks;
  while(s.next<marks.length-1&&dist>=marks[s.next]){
   const part=dist>prev?Math.min(1,Math.max(0,(dist-marks[s.next])/(dist-prev))):0;
   s.marks.push(Math.round((time-dt*part)*100));s.next++
  }
 }
 function note(run,s,splits,prior){
  const ev=s?.event,stops=run.route.stops;
  if(ev){
   const penalty=ev.red?5:(run.mission||run.daily?3:0);
   const near=ev.metres<8?'at '+html(stops[ev.where]):ev.metres+' m after '+html(stops[ev.where]);
   return (ev.red?'Red light ':'Contact ')+near+(penalty?' cost '+penalty+' s':'')+'. '+(ev.red?'Brake before the line.':'Leave space before changing lanes.')
  }
  if(run.reds)return 'Keep the next junction clear. Each red adds 5 s.';
  if(run.hits)return 'Look a lane ahead to avoid contact on the next run.';
  if(!splits.length)return '';
  let i=-1,gap=0;
  if(Array.isArray(prior?.splits)&&prior.splits.length===splits.length)
   splits.forEach((v,j)=>{const b=prior.splits[j];if(valid(b)&&v-b>gap){gap=v-b;i=j}});
  if(i>=0&&gap>=10)return 'You lost '+(gap/100).toFixed(2)+' s between '+html(stops[i])+' and '+html(stops[i+1])+'. Try a smoother exit.';
  return 'Clean drive. Use these splits to beat your time.'
 }
 const splitTable=(run,splits,prior)=>{
  if(!splits.length)return '';
  return '<details class="logSplits"><summary>'+splits.length+' sector'+(splits.length===1?'':'s')+' · driving time</summary>'+
   splits.map((v,i)=>{
    const past=prior?.splits?.[i],diff=valid(past)?v-past:0;
    return '<div><span>To '+html(run.route.stops[i+1])+'</span><b>'+clock(v)+'</b>'+
     (diff?'<small class="'+(diff<0?'faster':'slower')+'">'+(diff<0?'−':'+')+(Math.abs(diff)/100).toFixed(2)+' s</small>':'')+'</div>'
   }).join('')+'</details>'
 };
 // Compare against the existing replay in memory. No drive-log entry is created.
 function cupDebrief(run,tape){
  const s=states.get(run),marks=run.route.marks;
  if(!s||s.marks.length!==marks.length-1)return '';
  const raw=Math.round(run.time*100);
  const splits=s.marks.map((a,i)=>(s.marks[i+1]??raw)-a);
  let prior;
  if(tape?.frames?.length){
   const frames=tape.frames;
   let i=1;
   const times=marks.map((z,k)=>{
    if(!k)return 0;
    if(k===marks.length-1)return Math.round(tape.time*100);
    while(i<frames.length-1&&frames[i].z<z)i++;
    const a=frames[i-1],b=frames[i],part=(z-a.z)/(b.z-a.z||1);
    return Math.round(100*(a.t+part*(b.t-a.t)))
   });
   prior={splits:times.slice(1).map((t,j)=>t-times[j])}
  }
  return '<section class="logCoach">'+note(run,s,splits,prior)+splitTable(run,splits,prior)+'</section>'
 }
 function prompt(entry,home=false,spot=false){
  const context=home||spot?'<span>'+html(entry.name)+' · '+clock(entry.cs)+'</span>':'';
  const publicOption=home&&entry.daily&&entry.daily===today()&&typeof dailyBoard!=='undefined'&&dailyBoard.enabled;
  // A leaderboard link routes through the garage so a new daily cannot start behind the home screen.
  return '<div class="logAsk" id="'+(spot?'spotLogAsk':home?'homeLogAsk':'raceLogAsk')+'" aria-live="polite">'+
   '<b>Nice drive. Save your time?</b>'+context+
   '<div class="logActions">'+button('timeSave',typeof rushCloud==='undefined'?'Save on this device':'Save to account')+button('timeLater','Not now')+'</div>'+
   (publicOption?'<button type="button" data-launch="leaderboard">Daily leaderboard '+icon('next')+'</button>':'')+'</div>'
 }
 const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 function result(run,total,won=true,best=run.record){
  const s=states.get(run),r=run.route,daily=run.daily?.key,job=run.mission?.id;
  const raw=Math.round((run.time-(!job&&!daily?run.reds*5:0))*100);
  const splits=s&&!s.resumed&&s.marks.length===r.marks.length-1?s.marks.map((a,i)=>(s.marks[i+1]??raw)-a):[];
  const name=run.mission?.name||(daily?'Daily · ':'')+(r.custom?r.stops[0]+' → '+r.stops.at(-1):r.name);
  const key=daily?'daily-'+daily:[job||'race',recordKey(r),run.assist?'easy':'standard',prefs.rain?'rain':'dry',run.car.id,tuneName()].join('/');
  const entry={key,name,daily,car:run.car.name,ts:Date.now(),cs:Math.floor(total*100+.000001),splits};
  const prior=read().filter(rec=>rec.key===key).sort((a,b)=>a.cs-b.cs)[0];
  const coach=note(run,s,splits,prior);
  const diff=prior&&won?'<strong>'+delta(entry.cs-prior.cs)+' in your log</strong>':'';
  const detail=coach||diff?'<section class="logCoach">'+diff+coach+splitTable(run,splits,prior)+'</section>':'';
  if(!won||!valid(entry.cs))return detail;
  offer=entry;skipped=null;
  // On return, point to an existing personal best. Never save the time, GPS,
  // split telemetry or a name to the log on an unattended finish.
  const record=job?storage.get('missionTimes',{})[job]===total:best;
  if(record){
   const pointer={ts:entry.ts,key,name,car:entry.car,daily,job};
   if(!job&&!daily)pointer.route=recordKey(r);
   storage.set(reminder,pointer)
  }
  return prompt(entry)+detail
 }
 // Existing saves can predate the reminder feature. Offer one previous
 // result using the old local record, respecting an explicit dismissal.
 function earlier(){
  for(let i=0;i<7;i++){
   const day=new Date(Date.now()+19800000-i*86400000).toISOString().slice(0,10);
   const time=storage.get('daily-'+day,null)?.total;
   if(typeof commute==='undefined'||!Number.isFinite(time))continue;
   const d=commute.calendar(day);
   return {ts:Date.now(),daily:day,key:'daily-'+day,name:'Daily · '+d.route.stops[0]+' → '+d.route.stops.at(-1),car:cars[d.car].name}
  }
  const old=storage.get('records',{});
  for(const k of Object.keys(old).reverse()){
   const r=routes.find(route=>k.startsWith(route.id+'-short-')||k.startsWith(route.id+'-long-'));
   if(r&&Number.isFinite(old[k]?.time))return {ts:Date.now(),key:'classic-'+k,name:r.name,car:old[k].car||'Previous drive',route:k}
  }
  const times=storage.get('missionTimes',{});
  for(const m of errands)if(Number.isFinite(times[m.id]))return {ts:Date.now(),key:'classic-'+m.id,name:m.name,car:'Mission',job:m.id}
 }
 function pending(includeSkipped=false){
  const saved=storage.get(reminder,null),p=saved===null?earlier():saved;
  if(!p||p.skipped&&!includeSkipped||typeof p.key!=='string'||typeof p.name!=='string'||typeof p.car!=='string'||!Number.isSafeInteger(p.ts)||Date.now()-p.ts>7*86400000)return;
  const total=p.daily?storage.get('daily-'+p.daily,null)?.total:p.job?storage.get('missionTimes',{})[p.job]:storage.get('records',{})[p.route]?.time;
  const cs=Math.floor(total*100+.000001);
  if(valid(cs))return {ts:p.ts,key:p.key,name:p.name,car:p.car,daily:p.daily,cs}
 }
 function welcome(screen){
  screen.querySelector('#homeLogAsk')?.remove();
  const target=screen.querySelector('.startStage');
  if(!target)return;
  const saved=pending();
  if(!saved)return;
  if(offer&&(offer.key!==saved.key||offer.cs!==saved.cs))return;
  offer??=saved;
  target.insertAdjacentHTML('beforeend',prompt(offer,true))
 }
 function darshini(){
  // Reuse the in-memory finish if the player took a detour to the garage.
  offer??=skipped||pending(true);
  if(offer)return prompt(offer,false,true);
  const last=read()[0];
  return '<div class="logAsk" id="spotLogAsk" aria-live="polite">'+(last?
   '<b>Last saved · '+clock(last.cs)+'</b><span>'+html(last.name)+' · '+html(last.car)+'</span>':
   '<b>Bring your time here</b><span>Finish a drive, then save it here or at the finish line.</span>')+'</div>'
 }
 function updateLog(){
  if(panel==='darshini'){
   const list=$('#darshiniHistory'),box=$('#spotLogAsk');
   if(list)list.innerHTML=history();
   if(box)box.outerHTML=darshini();
  }else if(panel==='records')openPage('records')
 }
 function history(){
  const list=read();
  if(!list.length)return '';
  const rows=list.map((e,i)=>{
   const older=list.slice(i+1).filter(r=>r.key===e.key);
   const gain=older.length?Math.min(...older.map(r=>r.cs))-e.cs:0;
   const caption=html(date(e.ts))+' · '+html(e.car)+(gain>0?' · '+(gain/100).toFixed(2)+' s quicker':'');
   return '<div class="lineItem"><span>'+html(e.name)+'<small>'+caption+'</small></span><strong>'+clock(e.cs)+'</strong></div>'
  });
  return '<section id="driveLog"><b>My driving log</b><span>'+(typeof rushCloud==='undefined'?'Saved on this device':'Account history')+' · '+list.length+' of '+limit+' slots used</span>'+
   rows.slice(0,3).join('')+
   (rows.length>3?'<details><summary>Earlier drives ('+(rows.length-3)+')</summary>'+rows.slice(3).join('')+'</details>':'')+
   '<div class="logActions">'+button('timeClear','Clear driving log')+'</div></section>'
 }
 function action(cmd){
  if(cmd==='timeClear'||cmd==='timeConfirm'||cmd==='timeKeep'){
   const host=$('#driveLog');
   if(!host)return true;
   if(cmd==='timeClear')host.querySelector('.logActions').innerHTML=button('timeKeep','Keep drives')+button('timeConfirm','Delete all logged drives');
   else {if(cmd==='timeConfirm')storage.set(book,[]);updateLog()}
   return true
  }
  if(cmd!=='timeSave'&&cmd!=='timeLater')return false;
  const spot=panel==='darshini',home=mode==='home'&&!spot,host=$(spot?'#spotLogAsk':home?'#homeLogAsk':'#raceLogAsk');
  if(!host||!offer)return true;
  if(cmd==='timeSave'){
   const list=read().filter(r=>r.ts!==offer.ts||r.key!==offer.key||r.cs!==offer.cs);
   storage.set(book,[offer,...list].slice(0,limit));
   if(!read().some(r=>r.ts===offer.ts&&r.key===offer.key&&r.cs===offer.cs)){
    host.innerHTML='<span>Can’t save here. Check browser storage and try again.</span><div class="logActions">'+button('timeSave','Retry')+button('timeLater','Dismiss')+'</div>';
    return true
   }
   host.innerHTML='<b>Saved · '+clock(offer.cs)+'</b><span>Open Darshini in your garage to see your log.</span>'
  }else if(!spot)host.remove();
  const lastPrompt=storage.get(reminder,null);
  skipped=cmd==='timeLater'?offer:null;
  if(!lastPrompt||lastPrompt.ts===offer.ts){
   // Retain a link to the prior local best at Darshini, never a second record.
   storage.set(reminder,skipped&&lastPrompt?{...lastPrompt,skipped:true}:false)
  }
  offer=null;
  if(spot){
   $('#homeLogAsk')?.remove();
   if(skipped)host.innerHTML='<b>Time skipped</b><span>You can still add it on your next visit.</span>';
   else updateLog()
  }
  if(home)$('#quickDrive')?.focus({preventScroll:true});
  return true
 }
 return {step,result,welcome,darshini,history,action,cupDebrief}
})();
