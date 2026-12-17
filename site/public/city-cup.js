'use strict';
// Three independent weekly sprints. No account, wallet or room is required.
// A shared replay/time is a friendly target, never a trusted public score.
const cityCup=(()=>{
 const day=86400000,epoch=Date.UTC(2026,11,14),offset=19800000;
 const weekAt=(ms=Date.now())=>Math.floor((ms+offset-epoch)/(7*day));
 const dateOf=w=>new Date(epoch+7*day*w).toISOString().slice(0,10);
 const catalog=[
  [['double',1,3,'a4',17,0,55],['nice',2,4,'bmw',6,0,48],['bridge',0,3,'octavia',18,0,52]],
  [['kol-howrah',0,2,'octavia',8,1,50],['kol-saltlake',3,5,'compass',16,1,57],['kol-north',4,6,'merc',21,0,49]],
  [['ring-del',0,2,'bmw',21,0,46],['outer-del',2,4,'macan',20,0,50],['ring-del',4,7,'a6',7,1,55]]
 ];
 const medals=['','Bronze','Silver','Gold'];
 const fmtTime=cs=>raceTime(cs/100+.00001);
 const grade=(cs,s)=>!cs?0:cs<=s.gold?3:cs<=s.silver?2:1;
 const cleanTime=(v,s)=>Number.isSafeInteger(v)&&v>=Math.ceil(s.route.length/106*100)&&v<=240000?v:0;
 const total=rows=>rows.every(r=>r.cs)?rows.reduce((n,r)=>n+r.cs,0):0;
 const count=rows=>rows.filter(r=>r.cs).length;
 function build(w){
  // Pin all settings to the Monday, including replays opened in a later week.
  return catalog.map((choices,k)=>{
   const n=((w%27)+27)%27;
   const [id,from,to,model,hour,rain,goal]=choices[(n+Math.floor(n/[27,3,9][k]))%3];
   const i=routes.findIndex(r=>r.id===id),car=cars.findIndex(c=>c.id===model);
   const section={route:i,from,to},route=runRoute(i,false,section);
   return {key:dateOf(w),cup:true,week:w,k,section,i,route,car,map:0,hour,rain,gold:goal*100,silver:(goal+14)*100}
  })
 }
 const recordKey=w=>'cup-v1-'+dateOf(w);
 const memory=new Map();
 function read(w,stages){
  const data=memory.get(w)||storage.get(recordKey(w),[]);
  return stages.map((s,k)=>{
   const row=data?.[k],cs=cleanTime(row?.cs,s);
   return {cs,code:cs&&typeof row.code==='string'&&row.code.length<=12018?row.code:''}
  })
 }
 function replay(row,s){
  if(!row?.cs||!row.code)return null;
  const tape=ghostTape.decode(row.code,s.route.length);
  return tape&&Math.round(tape.total*100)===row.cs?tape:null
 }
 function parseLink(url){
  const u=new URL(url),current=weekAt(),weekParam=u.searchParams.get('week');
  const n=Number(weekParam);
  const w=weekParam!==null&&/^-?\d{1,5}$/.test(weekParam)&&Number.isSafeInteger(n)&&n<=current+1&&n>=current-104?n:current;
  const stages=build(w),p=new URLSearchParams(u.hash.slice(1,4300));
  const times=(p.get('times')||'').split('.'),traces=(p.get('runs')||'').split('.');
  const valid=String(w)===weekParam&&times.length===3;
  const rivals=stages.map((s,k)=>{
    const v=times[k],cs=valid&&/^\d{1,6}$/.test(v)?cleanTime(+v,s):0;
    const row={cs,code:traces[k]||''};
    if(!replay(row,s))row.code='';
    return row
  });
  return {w,stages,rivals}
 }
 let cup=null;
 function load(url){
  const {w,stages,rivals}=parseLink(url);
  cup={w,stages,rivals,bests:read(w,stages),saved:true,selected:0};
  cup.selected=nextIndex();
 }
 function nextIndex(){
   const friend=cup.bests.findIndex((r,k)=>!r.cs&&cup.rivals[k].cs);
   if(friend>=0)return friend;
   const next=cup.bests.findIndex(r=>!r.cs);
   if(next>=0)return next;
   // Recommend the largest opportunity to improve, without locking stages.
   const gaps=cup.bests.map((r,k)=>r.cs-(cup.rivals[k].cs||cup.stages[k].gold));
   return gaps.indexOf(Math.max(...gaps))
 }
 function sync(){
  const el=$('#start-cup');if(!el)return;
  const w=weekAt(),stages=build(w),best=read(w,stages),done=count(best);
  el.textContent=done===3?'Best · '+fmtTime(total(best)):done?done+' of 3 cities complete':'3 weekly sprints';
  el.closest('button').dataset.medal=award(best,stages)
 }
 const award=(rows,stages)=>medals[Math.min(...rows.map((r,i)=>grade(r.cs,stages[i])))];
 const label=s=>s.route.stops[0]+' → '+s.route.stops.at(-1);
 const gap=d=>d===0?'Tied':(Math.abs(d)/100).toFixed(2)+'s '+(d<0?'ahead':'behind');
 function chart(){
   const {bests,stages,rivals,w}=cup,cs=total(bests),other=total(rivals),done=count(bests);
   const trophy=award(bests,stages);
   const week=new Date(epoch+w*7*day).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
   return '<div class="cupScore" data-medal="'+trophy+'"><div>'+icon('trophy')+
     '<b>'+(cs?trophy+' Cup · '+fmtTime(cs):done+' / 3 cities')+'</b></div><span>'+
     (other?(cs?gap(cs-other)+' · ':'')+'Friend '+fmtTime(other):'Week of '+week+' · IST')+'</span></div>'+
     '<div class="cupProgress">'+stages.map((s,k)=>'<i data-medal="'+medals[grade(bests[k].cs,s)]+'"></i>').join('')+'</div>'
 }
 function target(s){
   const theirs=cup.rivals[s.k],own=cup.bests[s.k];
   if(theirs.cs&&(!own.cs||own.cs>=theirs.cs))return {row:theirs,label:'Friend'};
   if(own.cs)return {row:own,label:'Best'};
   return {row:{cs:s.gold,code:''},label:'Gold'}
 }
 function archive(){
   const rows=[];
   for(let n=1;n<=8;n++){
     const w=weekAt()-n;
     if(w===cup.w||(!memory.has(w)&&!storage.get(recordKey(w),null)))continue;
     const stages=build(w),bests=read(w,stages);
     if(!count(bests))continue;
     const stamp=new Date(epoch+w*7*day).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
     const trophy=award(bests,stages);
     rows.push('<button data-cmd="cupPast'+n+'" data-medal="'+trophy+'"><b>'+stamp+'</b><span>'+(trophy?trophy+' · '+fmtTime(total(bests)):count(bests)+' / 3 cities')+'</span>'+icon('next')+'</button>')
   }
   return rows.length?'<details class="cupArchive"><summary>Previous cups · '+rows.length+'</summary>'+rows.join('')+'</details>':''
 }
 function choose(k){
   if(!cup||mode!=='home'||!cup.stages[k])return;
   cup.selected=k;
   const {w,stages,bests,rivals}=cup,s=stages[k],t=target(s),complete=total(bests);
   const cards=stages.map((a,i)=>{
    const car=cars[a.car],r=bests[i],earned=medals[grade(r.cs,a)];
    return '<button class="cupStage" data-cmd="cupPick'+i+'" aria-pressed="'+(k===i)+'"><span class="cupArt" data-city="'+i+'"><img alt="" src="art/'+(car.sprite||car.id)+'.webp"></span>'+
     '<span class="cupRoad"><b>'+a.route.city+'</b><span>'+label(a)+'</span><small>'+car.name+' · '+kmLabel(a.route.length/1000)+' · '+(a.rain?'Rain':a.hour>=19?'Night':a.hour>=17?'Dusk':'Day')+'</small></span>'+
     '<span class="cupBest" data-medal="'+earned+'">'+(earned||'Gold target')+'<b>'+fmtTime(r.cs||a.gold)+'</b></span></button>'
   }).join('');
   panel='cityCup';
   sheet('City Cup',chart()+'<div class="cupCards">'+cards+'</div>'+
    '<p class="cupAim">'+(t.label!=='Gold'?'<b>'+t.label+(replay(t.row,s)?' ghost':' time')+' '+fmtTime(t.row.cs)+'</b> · ':'')+'Gold '+fmtTime(s.gold)+' · Silver '+fmtTime(s.silver)+'</p>'+
    btn('cupGo',icon('flag')+(bests[k].cs?'Retry ':'Race ')+s.route.city,true)+
    '<div class="cupActions">'+btn('cupShare',icon('linkIcon')+(count(bests)?'Challenge a friend':'Share this cup'))+
    (w!==weekAt()?btn('cupCurrent','This week’s cup'):'')+'</div>'+
    '<p class="cupNote">'+(complete?'Improve any city to lower your total. Your lowest medal sets the cup colour.':'Finish all three for a trophy. Your best time in each city counts. A new cup starts Monday, 00:00 IST.')+' Each hit adds 3s and each red light adds 5s.</p>'+
    (count(rivals)?'<p class="cupNote">Friend targets come from the link. Race at your own pace, even if your friend has left.</p>':'')+
    archive()+'<p class="cupNote">Your best times are saved automatically. Shared links include times and available replays.</p>');
 }
 function open(link=false){
   if(mode!=='home')return;
   load(link?location.href:new URL(location.pathname,location.href).href);
   choose(cup.selected)
 }
 function race(k){
   if(!cup||!cup.stages[k])return;
   if(mode==='done'&&g?.daily?.cup)quit();
   if(mode!=='home')return;
   cup.selected=k;
   const s=cup.stages[k],t=target(s),tape=replay(t.row,s);
   $('#welcome').hidden=true;
   const retry=!!cup.bests[k].cs,clincher=!retry&&count(cup.bests)===2;
   commute.goCup({...s,label:t.label,target:t.row.cs/100,tape,retry,clincher})
 }
 function finish(run){
   const s=run.daily,k=s.k,code=ghostTape.encode(run),decoded=ghostTape.decode(code,s.route.length);
   const cs=Math.round((decoded?.total??jobClock())*100);
   const prior=cup.bests[k].cs;
   const debrief=typeof timeLog!=='undefined'?timeLog.cupDebrief(run,replay(cup.bests[k],s)):'';
   const better=!prior||cs<prior;
   if(better){
    cup.bests[k]={cs,code:decoded?code:''};
    memory.set(cup.w,cup.bests);
    storage.set(recordKey(cup.w),cup.bests);
    cup.saved=storage.get(recordKey(cup.w),null)?.[k]?.cs===cs;
   }
   const medal=medals[grade(cs,s)],next=nextIndex(),full=total(cup.bests),newCup=full&&!prior;
   const friend=cup.rivals[k].cs,ref=friend||prior;
   const improvement=ref?gap(cs-ref)+(friend?' vs friend':' vs best'):cs<=s.gold?'Gold target beaten':((cs-s.gold)/100).toFixed(2)+'s to gold';
   const penalties=run.hits*3+run.reds*5;
   const aim=cs>s.silver?s.silver:s.gold;
   const coach=cs>aim&&cs-penalties*100<=aim?'A clean run at this pace earns '+(aim===s.gold?'gold':'silver')+'.':
     cs>aim?'Trim '+((cs-aim)/100).toFixed(2)+'s to reach '+(aim===s.gold?'gold':'silver')+'.':
     (better?'New city best saved for this cup.':'Your faster time still counts.');
   panel='cupResult';
   sheet(newCup?'Cup complete':s.route.city+' finish',chart()+
     '<div class="cupFinish" data-medal="'+medal+'"><b>'+medal+' · '+fmtTime(cs)+'</b><span>'+improvement+'</span></div>'+
     '<div class="cupPenalties"><span>Drive <b>'+fmtTime(Math.round(run.time*100))+'</b></span><span>Hits <b>+'+3*run.hits+'s</b></span><span>Reds <b>+'+5*run.reds+'s</b></span></div>'+
     '<p class="cupAim">'+coach+'</p>'+
     (full?btn('cupShare',icon('linkIcon')+'Challenge a friend',true):btn('cupNext',icon('flag')+'Race '+cup.stages[next].route.city,true))+
     '<div class="cupActions">'+btn('cupRetry','Retry '+s.route.city)+btn('cupView','All cities')+'</div>'+
     (!full?btn('cupShare',icon('linkIcon')+'Share my run'):'')+
     (typeof officeLeague==='undefined'?'':officeLeague.result())+debrief+
     '<p class="cupNote">'+(cup.saved?'Your best times are saved automatically.':'Storage unavailable. Keep this tab open to preserve your results.')+' Shared links include times and available replays.</p>'+btn('cupHome','Main menu'),false)
 }
 function challenge(){
   const url=new URL(location.pathname,location.href);
   url.searchParams.set('play','cup');url.searchParams.set('week',cup.w);
   const rows=cup.bests;
   if(count(rows)){
     const params=new URLSearchParams({times:rows.map(r=>r.cs).join('.')});
     const codes=rows.map((r,k)=>replay(r,cup.stages[k])?r.code:'');
     while(codes.join('.').length>3300)codes[codes.indexOf(codes.reduce((a,b)=>b.length>a.length?b:a,''))]='';
     if(codes.some(Boolean))params.set('runs',codes.join('.'));
     url.hash=params
   }
   return url.href
 }
 async function share(){
   const url=challenge(),cs=total(cup.bests),button=$('[data-cmd=cupShare]');
   if(navigator.share)try{
     await navigator.share({title:'Highway Rush · City Cup',text:cs?'My three-city time is '+fmtTime(cs)+'. Can you beat it?':'Race the same three cities as me in Highway Rush.',url});return
   }catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);button.textContent='Challenge link copied'}
   catch{
     if(!button.isConnected)return;
     let field=$('#cupLink');
     if(!field){field=document.createElement('input');field.id='cupLink';field.readOnly=true;field.setAttribute('aria-label','Copy cup link');button.parentElement.after(field)}
     field.value=url;field.focus();field.select();button.textContent='Copy selected link'
   }
 }
 function home(){
   if(g?.daily?.cup)quit();else dismiss();
   if(new URL(location.href).searchParams.get('play')==='cup')history.replaceState(null,'',location.pathname);
   welcome.show(true)
 }
 function action(cmd){
   if(cmd==='cup'){open();return true}
   if(cmd==='cupExit'&&g?.daily?.cup&&mode==='paused'){quit();choose(cup.selected);return true}
   if(!cup||!['cityCup','cupResult'].includes(panel))return false;
   if(/^cupPick[0-2]$/.test(cmd)){choose(+cmd.at(-1));$('[data-cmd='+cmd+']')?.focus({preventScroll:true})}
   else if(cmd==='cupGo'||cmd==='cupRetry')race(cup.selected);
   else if(cmd==='cupNext')race(nextIndex());
   else if(cmd==='cupView'){quit();choose(nextIndex())}
   else if(cmd==='cupCurrent')open();
   else if(/^cupPast[1-8]$/.test(cmd)){
     const url=new URL(location.pathname,location.href);
     url.searchParams.set('week',weekAt()-Number(cmd.at(-1)));load(url.href);choose(cup.selected)
   }
   else if(cmd==='cupShare')void share();
   else if(cmd==='close'||cmd==='cupHome')home();
   else return false;
   return true
 }
 return {open,action,finish,sync,home,weekAt,build,parseLink,challenge}
})();
