'use strict';
// Gate Rush is a local arcade sprint. Its boost rules and scores never enter
// live rooms, the daily board, Office League or the player's career wallet.
const gateRush=(()=>{
 const roads=[['nice',0,2,17,'blr','NICE Road'],['kol-newtown',0,3,20,'night','Sector V'],['ring-del',0,5,6,'del','Ring Road']];
 const patterns=[[1,0,1,2,1,0,1,2,2,1,0,1],[0,1,2,1,0,0,1,2,1,0,1,2],[2,1,0,1,2,1,1,0,1,2,1,0]];
 const names=['Left','Middle','Right'],fmtScore=n=>n.toLocaleString('en-IN');
 const record=d=>'arcade-v1-'+d.k+'-'+cars[d.car].id;
 const clean=v=>Number.isInteger(v)&&v>0&&v<1000000?v:0;
 const best=d=>clean(storage.get(record(d),0));
 let raceData=null;
 function build(k,car,challenge=0){
  const [id,from,to,hour,photo,title]=roads[k];
  const i=routes.findIndex(r=>r.id===id),section={route:i,from,to},route=runRoute(i,false,section);
  return {arcade:true,key:'2026-12-21',section,i,route,photo,title,hour,k,car,map:0,rain:0,label:'Gate Rush',target:75,challenge:clean(challenge)}
 }
 function open(params){
   if(mode!=='home')return;
   const city=routes[ri].city;
   let k=city==='Kolkata'?1:city==='Delhi'?2:0,model=ci,goal=0;
   if(params){
    const index=cars.findIndex(c=>c.id===params.get('car'));
    if(/^[012]$/.test(params.get('city'))&&index>=0){k=+params.get('city');model=index;goal=clean(Number(params.get('score')))}
   }
   select(build(k,model,goal))
 }
 function select(d){
   raceData=d;panel='arcade';
   const car=cars[d.car],pb=best(d);
   const tabs=['Bengaluru','Kolkata','Delhi'].map((s,k)=>'<button class="arTab" data-cmd="arCity'+k+'" aria-pressed="'+(k===d.k)+'">'+s+'</button>').join('');
   const mobile=globalThis.matchMedia?.('(pointer:coarse)').matches;
   sheet('Gate Rush',
    '<div class="arTabs">'+tabs+'</div>'+
    '<div class="arHero" style="--sky:url(art/'+d.photo+'.webp)"><div><small>'+kmLabel(d.route.length/1000)+' · 12 gates</small><strong>'+d.title+'</strong><span>'+car.name+' · Stock</span></div><img alt="" src="art/'+(car.sprite||car.id)+'.webp"></div>'+
    '<div class="arGoal"><b>'+(d.challenge?'Beat '+fmtScore(d.challenge):pb?'Best '+fmtScore(pb):'Hit 6 gates')+'</b><span>Gold · 10 gates + 2 perfect boosts</span></div>'+
    '<div class="arHow"><p><i>1</i><span>'+(mobile?'Tap Accelerator once':'Tap ↑ or W once')+' for auto acceleration. Use the brake to slow down.</span></p>'+
    '<p><i>2</i><span>Steer through the <b>cyan gates</b>. Chain gates, clean passes and drifts for up to 5× points.</span></p>'+
    '<p><i>3</i><span>When a gate lights up <b>Perfect</b>, tap '+(mobile?'Boost':'Space')+' for an extra surge. Release before the next gate.</span></p></div>'+
    btn('arGo',icon('bolt')+'Start sprint',true)+
    '<label class="arSelect">Choose car<select id="arCar">'+cars.map((c,i)=>'<option value="'+i+'"'+(i===d.car?' selected':'')+'>'+c.year+' '+c.name+' · '+c.engine+'</option>').join('')+'</select></label>'+
    '<p class="arNote">Each hit adds 3s. Red lights add 5s. Both break your streak. Best scores stay on this device.</p>');
   $('#arCar').addEventListener('change',e=>{const i=Number(e.target.value);if(Number.isInteger(i)&&cars[i]){select(build(d.k,i));$('#arCar').focus({preventScroll:true})}})
 }
 function launch(){
   if(mode==='done'&&g?.arcade)quit();
   if(mode!=='home'||!raceData)return;
   $('#welcome').hidden=true;commute.goCup(raceData)
 }
 function bind(r){
   const d=r.daily,len=r.route.length;
   const gates=patterns[d.k].map((lane,index)=>({index,lane,x:(lane-1)*3.65,z:Math.round(165+(len-280)*index/11),w:3.1}));
   r.arcade={gates,next:0,points:0,hits:0,perfect:0,chain:0,longest:0,flash:0,burst:0,window:0,passes:r.passes||0,damage:0,reds:0,drift:0,drifts:0,waitDrift:0,held:false,notice:'',ttl:0};
   r.charge=.5;
 }
 function cue(r,type){if(typeof rushTrack!=='undefined')rushTrack.cue(r,type)}
 function announce(a,text,secs=.8){a.notice=text;a.ttl=secs}
 function gain(a,n){const paid=n*Math.min(5,1+Math.floor(a.chain/2));a.points+=paid;return paid}
 function chain(a){a.chain=Math.min(99,a.chain+1);a.longest=Math.max(a.longest,a.chain)}
 function boost(r,pressed){
   const a=r.arcade;
   if(pressed&&!a.held&&a.window>0&&!r.brake&&!r.motorState?.hot){
     a.burst=1.5;a.perfect++;a.window=0;
     r.empty=false;r.charge=Math.max(.35,r.charge);
     announce(a,'Perfect +'+gain(a,180),1.2);cue(r,'perfect');
     if(typeof rushFeel!=='undefined')rushFeel.pulse('tap');
   }
   a.held=pressed;
   if(r.brake||r.motorState?.hot)a.burst=0;
   return a.burst>0
 }
 function step(r,prev,dt){
   const a=r.arcade;
   for(const k of ['flash','window','burst','waitDrift','ttl'])if(a[k]>0)a[k]=Math.max(0,a[k]-dt);
   const struck=r.hits>a.damage||r.reds>a.reds;
   if(struck){a.chain=0;a.burst=a.window=0;a.drift=0;a.ttl=0}
   a.damage=r.hits;a.reds=r.reds;
   if(!struck&&r.passes>a.passes){
     chain(a);const pts=gain(a,60*(r.passes-a.passes));
     if(!a.window&&!a.burst){announce(a,'Pass +'+pts);cue(r,'pass')}
   }
   a.passes=r.passes;
   if(Math.abs(r.drift||0)>.18&&r.v>45&&!r.wall&&!struck)a.drift+=Math.max(0,r.dist-prev);
   else{
     if(a.drift>=6&&!a.waitDrift&&!struck&&!r.wall){
       a.drifts++;chain(a);const pts=gain(a,110);a.waitDrift=2;r.charge=Math.min(1,r.charge+.16);
       if(!a.window&&!a.burst){announce(a,'Drift +'+pts);cue(r,'drift')}
     }
     a.drift=0
   }
   const gate=a.gates[a.next];
   if(gate&&r.dist>=gate.z){
     a.next++;
     if(!struck&&!r.wall&&Math.abs(r.x-gate.x)<=gate.w/2){
       a.hits++;a.flash=.55;a.window=1.35;chain(a);
       r.charge=Math.min(1,r.charge+.24);
       announce(a,'Gate +'+gain(a,120),1.3);cue(r,'gate')
     }else{
       a.chain=0;a.window=0;announce(a,'Gate missed',.7);cue(r,'miss')
     }
   }
   if(typeof rushTrack!=='undefined')rushTrack.step(r,dt)
 }
 function hud(r){
   const a=r.arcade,gate=a.gates[a.next],tag=$('#position');
   $('#trackName').textContent='Gate Rush · '+r.route.city;
   tag.hidden=false;tag.classList.add('arcadePoints');
   tag.classList.toggle('leading',a.window>0||a.burst>0);
   $('#position strong').textContent=fmtScore(a.points)+'  ×'+Math.min(5,1+Math.floor(a.chain/2));
   $('#position span').textContent=a.hits+' / 12';
   $('#position b').textContent=a.ttl>0?a.notice:gate?names[gate.lane]+' · '+Math.max(0,Math.ceil(gate.z-r.dist))+' m':'Finish!';
   const perfect=a.window>0,burst=a.burst>0;
   const control=$('#controls [data-control=boost]'),text=perfect?(a.held?'Release':'Perfect!'):burst?'Surge!':'Boost';
   control.classList.toggle('perfectReady',perfect);control.classList.toggle('perfectBurst',burst);
   if((perfect||burst||!r.empty)&&!r.motorState?.hot){control.querySelector('span').textContent=text;control.setAttribute('aria-label',text)}
   if(r.awaitThrottle&&r.wait<=0&&r.message<=.31&&$('#callout').textContent!=='GO!'){
     $('#callout').textContent='Tap accelerator to launch'
   }
 }
 function stop(){
   $('#position').classList.remove('arcadePoints');
   $('#controls [data-control=boost]').classList.remove('perfectReady','perfectBurst');
   if(typeof rushTrack!=='undefined')rushTrack.stop()
 }
 function result(r){
   const a=r.arcade,drive=Math.round((r.time+r.hits*3+r.reds*5)*100);
   const bonus=Math.max(0,Math.round((9000-drive)/5));
   const score=a.points+bonus;
   const tier=a.hits>=10&&a.perfect>=2?'Gold':a.hits>=8?'Silver':a.hits>=6?'Bronze':'Finish';
   return {drive,score,bonus,tier}
 }
 function finish(r){
   const a=r.arcade,d=r.daily,{score,drive,tier,bonus}=result(r),pb=best(d),beat=score>pb;
   if(beat)storage.set(record(d),score);
   const target=d.challenge||pb,delta=score-target;
   const goal=tier==='Gold'?'Gold earned. Beat your score or challenge a friend.':a.hits<6?'Hit '+(6-a.hits)+' more gates for bronze.':a.hits<8?'Hit '+(8-a.hits)+' more gates for silver.':a.hits<10?'Hit 10 gates and time 2 perfect boosts for gold.':'Time 2 perfect boosts for gold.';
   const text=target?(!delta?'Tied':fmtScore(Math.abs(delta))+(delta>0?' ahead':' behind'))+(d.challenge?' vs friend':' vs best'):'First sprint';
   panel='arcadeResult';stop();cue(r,'finish');
   sheet(beat&&pb?'New high score':'Gate Rush',
    '<div class="arRecap"><div><small>'+d.route.city+' · '+tier+'</small><b>'+fmtScore(score)+' pts</b></div><span>'+text+'</span></div>'+
    '<div class="arMetrics"><span><b>'+a.hits+'/12</b>Gates</span><span><b>'+a.perfect+'</b>Perfect</span><span><b>'+a.longest+'</b>Best chain</span><span><b>'+a.drifts+'</b>Drifts</span></div>'+
    '<p class="arNote">'+raceTime((drive+.0001)/100)+' with penalties · +'+bonus+' time bonus · Best '+fmtScore(Math.max(pb,score))+'</p>'+
    '<p class="arGoalText">'+goal+'</p>'+btn('arGo',icon('bolt')+'Retry '+d.route.city,true)+
    '<div class="arActions">'+btn('arShare',icon('linkIcon')+'Challenge')+btn('arNext','Next city')+'</div>'+btn('arMenu','Main menu'),false)
 }
 function shareURL(d,score){
   const url=new URL(location.pathname,location.href);
   url.search=new URLSearchParams({play:'arcade',city:d.k,car:cars[d.car].id,score});
   return url.href
 }
 async function share(){
   const score=result(g).score,url=shareURL(raceData,score),el=$('[data-cmd=arShare]');
   if(navigator.share)try{await navigator.share({title:'Gate Rush',text:'Can you beat my '+fmtScore(score)+' in '+raceData.route.city+'?',url});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);el.textContent='Link copied'}
   catch{if(!el.isConnected)return;let f=$('#arLink');if(!f){f=document.createElement('input');f.id='arLink';f.readOnly=true;f.setAttribute('aria-label','Challenge link');el.parentElement.after(f)}f.value=url;f.focus();f.select()}
 }
 function home(){
   if(g?.arcade)quit();else dismiss();
   if(new URL(location.href).searchParams.get('play')==='arcade')history.replaceState(null,'',location.pathname);
   welcome.show(true)
 }
 function action(cmd){
   if(cmd==='arcade'){open();return true}
   if(cmd==='arExit'&&mode==='paused'&&g?.arcade){quit();select(raceData);return true}
   if(!['arcade','arcadeResult'].includes(panel))return false;
   if(cmd==='arGo')launch();
   else if(cmd==='arMenu'||cmd==='close')home();
   else if(cmd==='arShare')void share();
   else if(cmd==='arNext'){quit();select(build((raceData.k+1)%3,raceData.car))}
   else if(/^arCity[0-2]$/.test(cmd)){select(build(+cmd.at(-1),raceData.car));$('[data-cmd='+cmd+']').focus({preventScroll:true})}
   else return false;
   return true
 }
 return {open,build,bind,boost,step,hud,finish,stop,home,result,action,shareURL}
})();
