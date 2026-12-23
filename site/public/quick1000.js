'use strict';
// These are game-map sections on the same routes as Race Mode. Keep daily
// scores and replays off the full-route and weekly City Cup records.
const quick1000=(()=>{
 const key='hr-quick-1000',ist=19800000,dayMs=86400000;
 const today=()=>Math.floor((Date.now()+ist)/dayMs);
 const stages=[
  [['nice',1,3],['east',3,6],['bridge',0,3],['airport',6,9],['double',1,3],['fly',1,3]],
  [['kol-howrah',0,2],['kol-north',1,3],['kol-saltlake',2,4],['kol-vip',0,2],['kol-howrah',2,5]],
  [['ring-del',2,5],['outer-del',1,3],['ring-del',4,7],['outer-del',4,6],['ring-del',0,2]]
 ];
 const models=['a4','bmw','octavia','macan','merc','a6','q5','cayenne'];
 const fmt=cs=>raceTime(cs/100+.00001);
 let ram=null;
 function read(day){
   let data=ram;
   if(!data)try{data=JSON.parse(localStorage.getItem(key))}catch{}
   const last=Number.isInteger(data?.day)?data.day:-1;
   const streak=last>=day-1&&Number.isSafeInteger(data?.streak)&&data.streak>0?data.streak:0;
   const bests=[0,1,2].map(i=>{
     const row=data?.bests?.[i];
     return last===day&&Number.isSafeInteger(row?.cs)&&row.cs>0&&row.cs<8640000
       ?{cs:row.cs,code:typeof row.code==='string'&&row.code.length<=12018?row.code:''}:null
   });
   return {last,streak,bests}
 }
 function stage(day,slot){
   const pool=stages[(day+slot)%3];
   const [id,from,to]=pool[(Math.floor(day/3)+slot)%pool.length];
   const i=routes.findIndex(r=>r.id===id),section={route:i,from,to};
   const route=runRoute(i,false,section);
   const car=cars.findIndex(c=>c.id===models[(day+slot*3)%models.length]);
   const lighting=(Math.floor(day/2)+slot)%3;
   const hour=[8,18,15][lighting],rain=Number(lighting===2);
   return {quick:true,key:new Date(day*dayMs).toISOString().slice(0,10),day,slot,route,section,i,car,map:0,hour,rain,
     target:Math.ceil(6+route.length/31),label:'Sprint '+(slot+1)+'/3'}
 }
 function pick(slot,day=today()){
   const {bests}=read(day);
   if(![0,1,2].includes(slot))slot=Math.max(0,bests.indexOf(null));
   const d=stage(day,slot),prior=bests[slot];
   if(prior){
     const tape=ghostTape.decode(prior.code,d.route.length);
     if(tape&&Math.round(tape.total*100)===prior.cs)d.tape=tape;
     d.target=prior.cs/100;d.label=d.tape?'Your ghost':'Your best'
   }
   return d
 }
 function sync(){
   const b=$('#quickPlay1000');if(!b)return;
   const day=today(),{bests,streak}=read(day);
   const count=bests.filter(Boolean).length,d=stage(day,count%3);
   b.querySelector('small').textContent=count===3?'✓ '+streak+'d streak':d.route.city+' · '+(count+1)+'/3';
   b.title='Quick Play · '+d.route.stops[0]+' → '+d.route.stops.at(-1)+' · '+cars[d.car].name+
     ' · '+(streak?streak+'-day streak':'Finish to start a streak')+' · New races at midnight IST';
   b.setAttribute('aria-label',b.title);
   b.dataset.done=String(count===3)
 }
 // The night run borrows the selected setup without altering the garage
 // or adding a weather-assisted time to any competitive record.
 function monsoon(){
   if(mode!=='home')return;
   const welcomeScreen=$('#welcome');
   if(welcomeScreen)welcomeScreen.hidden=true;
   const route=selectedRoute();
   const map=mapIndex();
   commute.goCup({monsoon:true,key:new Date(today()*dayMs).toISOString().slice(0,10),route,
     i:ri,car:ci,map:cars[ci].builds[map]?map:0,hour:21,rain:1,
     section:prefs.section,longDrive:!!prefs.longDrive,reverse:!!route.reverse})
 }
 // Rain Line observes resolved physics. Its distance, style score and toggle
 // belong to this drive only, separate from race times, XP and saved trips.
 const sectionMetres=80, style=[0,100,300,600], goal=sectionMetres*(style.length-1);
 function rainStep(run,prev){
   if(!run.daily?.monsoon||run.rainCruise||run.rainLineOff)return;
   const s=run.rainLine??={metres:0,best:0,points:0,hits:run.hits,reds:run.reds,resetUntil:0};
   if(s.metres===goal)return;
   // Match the integer speedometer at both edges of the band.
   const speed=Math.round(run.v);
   const fault=run.hits!==s.hits||run.wall?'Contact':run.reds!==s.reds?'Red light':
     speed<70?'Speed up':speed>100?'Ease off':'';
   s.hits=run.hits;s.reds=run.reds;
   if(fault){
     if(s.metres>0){s.resetUntil=run.time+1;s.reason=fault}
     s.metres=s.points=0;
     return
   }
   const travelled=Math.max(0,Math.min(run.dist,run.route.length)-prev);
   s.metres=Math.min(goal,s.metres+travelled);
   s.points=style[Math.floor(s.metres/sectionMetres)];
   s.best=Math.max(s.best,s.metres)
 }
 function rainHUD(run,tag){
   const s=run.rainLine;
   const won=s?.metres===goal;
   tag.hidden=!!run.rainLineOff&&!run.rainCruise;
   tag.classList.toggle('leading',!!won);
   if(tag.hidden)return;
   // Compact layouts hide the middle span. Keep both instructions and
   // progress in the two visible fields.
   const set=(part,value)=>{
     const el=$('#position '+part);
     if(el.textContent!==value)el.textContent=value
   };
   if(run.rainCruise){
     set('strong','Cruise');
     set('span',run.rainLineOff?'Auto throttle':'Rain Line · '+goal+' m');
     set('b',window.matchMedia?.('(pointer:coarse)').matches?'Tap pedal to drive':'W to take over');
     return
   }
   const speed=Math.round(run.v),reset=s&&run.time<s.resetUntil;
   const hint=reset?s.reason+' · Reset':speed<70?'Speed up':speed>100?'Ease off':'70–100 km/h';
   set('strong',won?'Rain Line ✓':hint);
   set('span',won?'All three sections':'Rain Line · '+(s?.points||0)+' pts');
   set('b',won?s.points+' pts':reset||speed<70||speed>100?'70–100 km/h':Math.floor(s?.metres||0)+' / '+goal+' m')
 }
 function rainSummary(run,paused){
   if(run.rainLineOff)return paused?btn('rainLineToggle','Start Rain Line'):'';
   if(!paused&&!run.rainLine)return '';
   const best=run.rainLine?.best||0;
   const score=style[Math.floor(best/sectionMetres)];
   const title=best===goal?'Rain Line complete':'Rain Line · best streak';
   return '<section class="cleanRecap"><div><strong>'+title+'</strong><b>'+score+' pts</b></div>'+
     '<div>'+Math.floor(best)+' / '+goal+' m · Hold 70–100 km/h</div></section>'+
     (paused?'<p class="note">Take over from cruise. Each clean 80 m earns 100, then 200, then 300 points. Contact, a red light violation or leaving the speed band resets the streak.</p>'+
      btn('rainLineToggle','Turn off Rain Line for this drive'):'')
 }
 function wetFinish(run){
   panel='result';
   const seconds=run.time+run.hits*3+run.reds*5;
   sheet('Monsoon finish',
    '<div class="trioFinish"><p>'+run.route.city+' · '+run.car.name+'</p><strong>'+fmt(Math.round(seconds*100))+'</strong>'+
    '<p>'+run.route.stops[0]+' → '+run.route.stops.at(-1)+'</p></div>'+
    '<div class="trioBoard"><span>Distance<b>'+(run.dist/1000).toFixed(1)+' km</b></span><span>Top speed<b>'+Math.round(run.peak)+' km/h</b></span><span>Penalties<b>+'+(run.hits*3+run.reds*5)+'s</b></span></div>'+
    rainSummary(run,false)+
    '<p class="trioDetails">Night drive · 21:00 IST</p>'+
    btn('monsoonRetry',icon('flag')+' Drive again',true)+
    '<div class="trioActions">'+btn('monsoonTrio','Quick Play')+btn('monsoonHome','Main menu')+'</div>')
 }
 function startRace(slot){
   if(mode==='done'&&g?.daily?.quick)quit();
   if(mode!=='home')return;
   const next=pick(slot),welcomeScreen=$('#welcome');
   if(welcomeScreen)welcomeScreen.hidden=true;
   commute.goCup(next)
 }
 // Called once by the normal driver XP transaction. Completing all three
 // adds one level in total, with no extra bonus for repeating the same stage.
 function complete(run){
   if(run.quickScore)return run.quickScore;
   const d=run.daily;
   if(!d?.quick||run.dist<run.route.length||!(run.time>0))return null;
   const {day,slot}=d,{last,streak,bests}=read(day);
   const code=ghostTape.encode(run),tape=ghostTape.decode(code,d.route.length);
   const score=run.time+run.hits*3+run.reds*5+(run.arrival?.penalty||0);
   const cs=Math.round((tape?.total??score)*100),prior=bests[slot]?.cs||0;
   const record=!prior||cs<prior;
   if(record)bests[slot]={cs,code:tape?code:''};
   const count=bests.filter(Boolean).length,days=streak+Number(day>last);
   const bonus=prior||day<last?0:count===3?60:20;
   if(last<=day&&record){
     const data={day,streak:days,bests};
     try{localStorage.setItem(key,JSON.stringify(data));ram=null}catch{ram=data}
   }
   const next=count<3?bests.indexOf(null):(slot+1)%3;
   return run.quickScore={prior,cs,count,record,days,bests,bonus,next}
 }
 function finish(run){
   const d=run.daily,s=complete(run);
   if(!s){quit();welcome.show();return}
   const rollover=today()!==d.day,full=s.count===3;
   const next=rollover?pick():stage(d.day,s.next);
   const tomorrow=stage(today()+1,0);
   const carsToday=[0,1,2].map(slot=>{
     const city=stage(d.day,slot).route.city,row=s.bests[slot];
     return '<span'+(slot===d.slot?' class="current"':'')+'>'+city+'<b>'+(row?fmt(row.cs):'—')+'</b></span>'
   }).join('');
   const penalty=run.hits*3+run.reds*5;
   const change=s.prior&&s.record?' · '+((s.prior-s.cs)/100).toFixed(2)+'s faster':'';
   const total=full?'Combined best '+fmt(s.bests.reduce((n,r)=>n+r.cs,0)):'Finish all three for 100 bonus XP';
   const reward=s.bonus?' · '+s.bonus+' bonus XP included':'';
   panel='result';
   sheet(rollover?'Sprint complete':s.record&&s.prior?'Personal best':full?'Daily trio complete':'Sprint '+(d.slot+1)+' of 3',
    '<div class="trioFinish"><p>'+d.route.stops[0]+' → '+d.route.stops.at(-1)+'</p><strong>'+fmt(s.cs)+'</strong>'+
    '<p>'+cars[d.car].name+' · '+(penalty?'Includes '+penalty+'s penalty':'Clean finish')+change+'</p></div>'+
    '<div class="trioBoard">'+carsToday+'</div>'+
    '<p class="trioDetails">'+s.days+'-day streak · '+total+reward+'</p>'+
    btn('trioNext',icon('flag')+(rollover?'Today · ':full?'Replay · ':'Next · ')+next.route.city,true)+
    '<div class="trioActions">'+(!rollover?btn('trioRetry',s.bests[d.slot].code?'Race my ghost':'Retry'):'')+btn('trioHome','Main menu')+'</div>'+
    '<p class="trioDetails">Tomorrow · '+tomorrow.route.city+' in a '+cars[tomorrow.car].name+' · Midnight IST'+
     (ram?' · Times saved for this session':'')+'</p>')
 }
 function action(cmd){
   if(cmd==='rainLineToggle'){
     if(mode==='paused'&&panel==='pause'&&g?.daily?.monsoon){
       g.rainLineOff=!g.rainLineOff;
       delete g.rainLine;
       openPage('pause')
     }
     return true
   }
   if(['monsoonRetry','monsoonHome','monsoonTrio'].includes(cmd)){
     if(mode==='done'&&g?.daily?.monsoon){
       if(cmd==='monsoonRetry')start();
       else{quit();if(cmd==='monsoonTrio')startRace();else welcome.show(true)}
     }
     return true
   }
   if(!['trioNext','trioRetry','trioHome'].includes(cmd))return false;
   if(mode!=='done'||!g?.daily?.quick||!g.quickScore)return true;
   if(cmd==='trioHome'){quit();welcome.show(true);return true}
   const slot=cmd==='trioRetry'?g.daily.slot:g.quickScore.next;
   startRace(g.daily.day===today()?slot:undefined);
   return true
 }
 return {startRace,pick,complete,finish,sync,action,today,monsoon,wetFinish,rainStep,rainHUD,rainSummary}
})();
