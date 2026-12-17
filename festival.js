'use strict';
// A weekly featured event and three permanent city chapters. Event loaners
// share the challenge road physics but never submit to the daily leaderboard.
const festival=(()=>{
 const groups=['Season','Bengaluru','Kolkata','Delhi'];
 const card=(id,name,city,photo,story,legs)=>({id,name,city,photo,story,legs});
 const leg=(road,from,to,model,hour,target,extra={})=>({road,from,to,model,hour,target,rain:0,density:'normal',...extra});
 const catalog=[
  card('monsoon','Monsoon Madness',0,'monsoon','Take the KR Puram crossing in the rain. Leave room to brake on the wet approach.',[
   leg('bridge',0,4,'q5',17,123,{rain:1,hits:1})]),
  card('budget','₹15 Lakh Garage',0,'blr','Pick any loaner up to ₹15 lakh at its in-game price. Beat the clock on ORR South. Your wallet stays untouched.',[
   leg('south',0,5,'a4',15,112)]),
  card('airport','Airport Emergency',0,'departures','Your passenger is late for a flight. Clear the toll and brake before the Terminal 2 drop-off.',[
   leg('airport',9,14,'merc',10,107,{arrival:50})]),
  card('sunday','Sunday Morning Runs',0,'mysuru','Meet the group on Nandi Hills Road at sunrise. Keep the Porsche free of scratches.',[
   leg('satellite',2,5,'macan',6,125,{hits:0,density:'light'})]),
  card('roadtrip','The Great Indian Road Trip',0,'night','One Jeep. Three cities. Finish each stage to open the next city. Come back between legs without losing your place.',[
   leg('cooke',0,4,'compass',7,130,{density:'light'}),
   leg('kol-newtown',0,3,'compass',16,158,{rain:1}),
   leg('ring-del',3,8,'compass',21,122,{hits:1})]),
  card('silk','Silk Board Survival',1,'blr','Keep the morning commute clean from Bellandur to Silk Board. Watch for vehicles pulling into your lane.',[
   leg('east',7,11,'rapid',9,95,{hits:0})]),
  card('nice','NICE Road Sprint',1,'sky2','Pass three vehicles cleanly on the three-lane bypass. A car you hit will not count.',[
   leg('nice',0,3,'bmw',17,119,{passes:3})]),
  card('tech','Tech Park Pickup',1,'spot','Collect your colleagues at Manyata Tech Park, then make the Hennur morning shift.',[
   leg('north',0,6,'city',8,139,{gates:[3],speed:30,arrival:45})]),
  card('howrah','Howrah Bridge Dash',2,'kolkata-city','Beat the morning rush from Howrah Station to B.B.D. Bagh. Find space between the taxis and buses.',[
   leg('kol-howrah',0,4,'octavia',8,110,{hits:1})]),
  card('salt','Salt Lake Dispatch',2,'sky1','Deliver two parcels on the way to Sector V. Slow at City Centre and Karunamoyee to hand them over.',[
   leg('kol-saltlake',1,5,'compasspetrol',15,168,{gates:[1,3],speed:35})]),
  card('puja','Durga Puja Express',2,'night','Bring flowers to the Shobhabazar and Girish Park pandals before the evening aarti. Finish on Central Avenue.',[
   leg('kol-north',0,3,'a4',20,117,{gates:[1,2],speed:30})]),
  card('express','Delhi Expressway',3,'del','Find a gap and pass three vehicles cleanly on this fictional elevated expressway across Delhi.',[
   leg('outer-del',0,4,'a6',7,102,{passes:3,express:true})]),
  card('ring','Ring Road After Dark',3,'night','Race the last stretch to Sarai Kale Khan in the BMW. The turns tighten after Moolchand.',[
   leg('ring-del',2,8,'bmw',23,126,{hits:1})]),
  card('fog','Winter Fog',3,'delsky','Guide the Audi through mist on Outer Ring Road. Keep clear of slower traffic and arrive without contact.',[
   leg('outer-del',2,6,'q7old',7,165,{fog:true,hits:0,density:'light'})])
 ];
 const seasons=catalog.filter(e=>!e.city);
 const day=86400000,base=Date.UTC(2026,11,14);
 const weekAt=(ms=Date.now())=>Math.floor((ms+19800000-base)/(7*day));
 const feature=w=>seasons[((w%seasons.length)+seasons.length)%seasons.length];
 const stamp=(w,j=0)=>new Date(base+(7*w+j)*day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
 const localKey='rush-events-v1';
 const clock=cs=>raceTime((cs+.0001)/100);
 const eligible=car=>Number(car?.price)>0&&Number(car.price)<=15;
 let current=null,index=0,carChoice='a4',week=0,unsaved=false;
 let book=null;
 function readBook(){
   const saved=storage.get(localKey,{});
   const out={times:{},ribbons:[],tourWeek:Number.isSafeInteger(saved?.tourWeek)?saved.tourWeek:null,tour:Number.isSafeInteger(saved?.tour)?saved.tour&7:0};
   for(const e of catalog)out.times[e.id]=e.legs.map((_,i)=>{
     const v=saved?.times?.[e.id]?.[i];
     return Number.isSafeInteger(v)&&v>0&&v<=e.legs[i].target*100?v:0
   });
   if(Array.isArray(saved?.ribbons))out.ribbons=saved.ribbons.filter(Number.isSafeInteger).slice(-52);
   return out
 }
 const complete=e=>book.times[e.id].every(Boolean);
 const tally=()=>catalog.filter(complete).length;
 const next=e=>Math.max(0,book.times[e.id].findIndex(v=>!v));
 const sum=e=>book.times[e.id].reduce((a,b)=>a+b,0);
 function sync(){
   if(!unsaved)book=readBook();
   const el=$('#start-events');
   if(el)el.textContent=tally()?tally()+' of '+catalog.length+' badges':feature(weekAt()).name
 }
 // Keep the fictional expressway separate from city navigation and real
 // multiplayer roads. Its own geometry, spacing, traffic and signs are local.
 function expressway(r){
   const points=[['West Gate',-9,1],['Skyway Ramp',-5,.6],['Metro Crossing',0,-1],['East Viaduct',5,-1.3],['River Exit',10,0]];
   const marks=[0,450,1190,1950,2600],length=marks.at(-1);
   return {...r,id:'festival-express',name:'Delhi Expressway',tag:'Skyway',theme:'city',traffic:144,turns:.62,
    lanes:3,deck:'elevated',urban:false,custom:false,concept:true,points,stops:points.map(p=>p[0]),
    at:marks.map(m=>m/length),marks,length,km:length/1000,longKm:length/1000}
 }
 function build(e,k,model,week){
   const spec=e.legs[k],i=routes.findIndex(r=>r.id===spec.road);
   const section={route:i,from:spec.from,to:spec.to},r=runRoute(i,false,section);
   const route=spec.express?expressway(r):r;
   const car=cars.findIndex(c=>c.id===(e.id==='budget'?model:spec.model));
   if(car<0||e.id==='budget'&&!eligible(cars[car]))return null;
   const key=new Date(base+(7*week+(e.id==='sunday'?6:1))*day).toISOString().slice(0,10);
   return {...spec,event:true,eventId:e.id,leg:k,week,key,section,route,i,car,map:0,label:e.name,tape:null}
 }
 function rules(d){
   const list=['Finish in '+clock(d.target*100)];
   if(d.gates)list.push('Pass '+d.gates.map(i=>d.route.stops[i]).join(' and ')+' at '+d.speed+' km/h or less');
   if(d.arrival)list.push('Arrive at '+d.arrival+' km/h or less');
   if(d.passes)list.push(d.passes+' clean passes');
   if(d.hits!==undefined)list.push(d.hits===0?'No hits':'At most one hit');
   return list
 }
 function select(e,k=next(e),focus=''){
   if(!e||!e.legs[k]||mode!=='home'||k>0&&!book.times[e.id][k-1])return;
   if(typeof events60!=='undefined')events60.leave();
   current=e;index=k;
   const d=build(e,k,carChoice,week),r=d.route,car=cars[d.car],times=book.times[e.id],best=times[k];
   const featured=feature(week),season=e===featured;
   const nav=groups.map((city,j)=>'<button data-cmd="festGroup'+j+'" aria-pressed="'+(j===e.city)+'">'+city+'</button>').join('');
   const list=catalog.filter(x=>x.city===e.city).map(x=>{
    const mark=complete(x)?'✓ ':x===featured?'★ ':'';
    return '<button data-cmd="festChoose-'+x.id+'" aria-pressed="'+(x===e)+'">'+mark+x.name+'</button>'
   }).join('');
   const road='<div class="festRoute" style="--scene:url(art/'+(e.id==='roadtrip'?['blr','kolkata-city','del'][k]:e.photo)+'.webp)">'+
    '<div><small>'+r.city+' · '+fmt(d.hour)+':00 · '+(d.rain?'Rain':d.fog?'Fog':d.hour>=19?'Night':d.hour===6?'Dawn':'Dry')+'</small>'+
    '<b>'+e.name+'</b><span>'+car.name+' · '+kmLabel(r.length/1000)+'</span></div>'+
    '<img src="art/'+(car.sprite||car.id)+'.webp" alt=""></div>';
   const legs=e.legs.length<2?'':'<div class="festLegs">'+e.legs.map((leg,j)=>{
     const locked=j>0&&!times[j-1];
     return '<button data-cmd="festLeg'+j+'" aria-pressed="'+(k===j)+'" '+(locked?'disabled':'')+'>'+groups[j+1]+'<small>'+(locked?'Locked':times[j]?(season&&book.tourWeek===week&&book.tour&(1<<j)?'★ ':'')+clock(times[j]):'Leg '+(j+1))+'</small></button>'
   }).join('')+'</div>';
   const garage=e.id!=='budget'?'':'<label class="festGarage">Loaner<select id="festCar">'+cars.filter(eligible).map(c=>
     '<option value="'+c.id+'" '+(c.id===car.id?'selected':'')+'>'+c.year+' '+c.name+' '+c.engine+' · ₹'+c.price+'L</option>').join('')+'</select></label>';
   panel='festival';
   sheet('Events',
    '<div class="festRecord"><b>'+icon('trophy')+tally()+' / '+catalog.length+' badges</b><span>'+book.ribbons.length+' weekly win'+(book.ribbons.length===1?'':'s')+'</span></div>'+
    '<div class="festTabs" role="group" aria-label="Event category">'+nav+'</div>'+
    '<div class="festPicks" role="group" aria-label="Choose an event">'+list+'</div>'+
    road+legs+garage+
    '<div class="festPath">'+r.stops[0]+' → '+r.stops.at(-1)+'</div>'+
    '<p class="festStory">'+e.story+'</p>'+
    '<div class="festRules">'+rules(d).map(v=>'<span>'+v+'</span>').join('')+'</div>'+
    btn('festGo',icon('flag')+(best?'Replay':'Start')+(e.legs.length>1?' leg '+(k+1):' event'),true)+
    (best?'<div class="festBest">Personal best · '+clock(best)+(complete(e)&&e.legs.length>1?' · Total '+clock(sum(e)):'')+'</div>':'')+
    (typeof events60==='undefined'?'':btn('events60','Weekly races & street food'))+
    (typeof cityStories==='undefined'?'':cityStories.shelf())+
    '<p class="festMeta">'+(season?'<b>★ '+stamp(week)+' – '+stamp(week,6)+'</b> · '+(book.ribbons.includes(week)?'Weekly win earned.':e.legs.length>1?'Finish all three legs this week for a weekly win.':'Finish this event to earn a weekly win.')+' ':'')+
    'Each hit adds 3s and each red adds 5s. The featured event rotates on Mondays at 00:00 IST. Badges are saved automatically.</p>');
   if(garage)$('#festCar').addEventListener('change',ev=>{
     const id=ev.target.value;
     if(eligible(cars.find(c=>c.id===id))){carChoice=id;select(e,k,'car')}
   });
   if(focus)(focus==='car'?$('#festCar'):$('[data-cmd="'+focus+'"]'))?.focus({preventScroll:true})
 }
 function open(){
   if(mode!=='home')return;
   week=weekAt();
   if(!unsaved)book=readBook();
   if(eligible(cars[ci]))carChoice=cars[ci].id;
   select(feature(week))
 }
 function race(e,k){
   if(mode==='done'&&g?.daily?.event)quit();
   if(mode!=='home'||!e?.legs[k]||(k>0&&!book.times[e.id][k-1]))return;
   const d=build(e,k,carChoice,week);
   if(!d)return;
   current=e;index=k;
   $('#welcome').hidden=true;
   sound.init();commute.goCup(d)
 }
 // A gate is crossed once, in the physics loop. The final 30 metres are
 // available to slow down, even if the device draws frames intermittently.
 function step(run,prev){
   if(run.daily?.weekly60&&typeof events60!=='undefined')return events60.step(run,prev)
   const d=run.daily;if(!d.gates)return;
   const passed=run.eventGates??=[];
   for(const i of d.gates){
     const z=run.route.marks[i];
     if(prev>=z||run.dist<z-30||passed.includes(i))continue;
     if(run.v<=d.speed){
       passed.push(i);
       message((d.eventId==='puja'?'Flowers delivered':d.eventId==='tech'?'Picked up':'Delivered')+' · '+passed.length+'/'+d.gates.length,'bonus',1.2)
     }else if(run.dist>=z&&!run.missedGate){
       run.missedGate=run.route.stops[i];
       message('Too fast · '+run.missedGate,'hit',1.35)
     }
   }
 }
 function hud(run){
   if(run.daily?.weekly60&&typeof events60!=='undefined')return events60.hud(run)
   const d=run.daily,left=d.target-jobClock();
   let status='To finish';
   if(d.gates){
     const i=d.gates.find(i=>!run.eventGates?.includes(i));
     status=run.missedGate?'Stop missed':i===undefined?'Stops complete':Math.max(0,Math.ceil(run.route.marks[i]-run.dist))+' m · ≤'+d.speed+' km/h'
   }
   if(d.hits!==undefined)status=(run.hits>d.hits?'Too many hits':d.hits?run.hits+' / 1 hit':'No hits');
   if(d.passes)status=Math.min(run.passes,d.passes)+' / '+d.passes+' passes';
   if(d.arrival&&run.route.length-run.dist<320)status='Finish ≤'+d.arrival+' km/h';
   $('#position strong').textContent=left<=0?'Time up':clock(Math.ceil(left)*100).slice(0,5);
   $('#position span').textContent='Time left';
   $('#position b').textContent=status;
   $('#position').classList.toggle('leading',left>0&&!run.missedGate&&!(d.hits!==undefined&&run.hits>d.hits)&&!(d.arrival&&run.route.length-run.dist<120&&run.v>d.arrival));
   $('#trackName').textContent=d.eventId==='roadtrip'?'Road trip · '+(d.leg+1)+'/3':d.label;
   if(d.fog)$('#roadTime').textContent=fmt(d.hour)+':00 · Winter fog'
 }
 function evaluate(run,cs){
   const d=run.daily,issues=[];
   if(cs>d.target*100)issues.push(((cs-d.target*100)/100).toFixed(2)+'s over time.');
   if(d.hits!==undefined&&run.hits>d.hits)issues.push(d.hits?'Keep to one hit or less.':'Avoid contact on this run.');
   if(d.passes&&run.passes<d.passes)issues.push('Make '+(d.passes-run.passes)+' more clean pass'+(d.passes-run.passes===1?'':'es')+'.');
   if(d.gates){
     const missed=d.gates.find(i=>!run.eventGates?.includes(i));
     if(missed!==undefined)issues.push('Slow to '+d.speed+' km/h before '+d.route.stops[missed]+'.')
   }
   if(d.arrival&&run.v>d.arrival)issues.push('Arrived at '+Math.ceil(run.v)+' km/h. Brake to '+d.arrival+' km/h before the line.');
   return issues
 }
 function finish(run){
   if(run.daily?.weekly60&&typeof events60!=='undefined')return events60.finish(run)
   const d=run.daily,e=current,k=d.leg;
   const cs=Math.round((run.time+run.hits*3+run.reds*5)*100);
   const issues=evaluate(run,cs),ok=!issues.length;
   if(!unsaved)book=readBook();
   const times=book.times[e.id],prior=times[k],had=complete(e),best=ok&&(!prior||cs<prior);
   const featured=e===feature(d.week);
   if(best)times[k]=cs;
   const won=ok&&complete(e)&&!had;
   if(ok&&featured&&e.legs.length>1){
     if(book.tourWeek!==d.week){book.tourWeek=d.week;book.tour=0}
     book.tour|=1<<k
   }
   const weekly=ok&&featured&&(e.legs.length===1||book.tour===7)&&!book.ribbons.includes(d.week);
   if(weekly)book.ribbons=[...book.ribbons,d.week].slice(-52);
   if(ok){
     storage.set(localKey,book);
     unsaved=JSON.stringify(storage.get(localKey,null))!==JSON.stringify(book)
   }
   const multi=e.legs.length>1;
   const title=won?'Badge earned':ok?(weekly?'Weekly win':best?'New best':'Stage clear'):'Try again';
   const messageText=!ok?issues.join(' '):multi&&complete(e)?'Three cities complete. Best total '+clock(sum(e))+'.':
     multi?'Stage clear. Your next city is '+groups[k+2]+'.':best?(prior?'Faster by '+((prior-cs)/100).toFixed(2)+'s.':'You beat the clock.'):'Your faster time of '+clock(prior)+' still counts.';
   const goNext=ok&&k+1<e.legs.length;
   panel='festivalResult';
   sheet(title,
    '<div class="festRecord"><b>'+icon('trophy')+tally()+' / '+catalog.length+' badges</b><span>'+(weekly?'★ Weekly win':d.route.city)+'</span></div>'+
    '<div class="festResult"><span>'+e.name+(multi?' · Leg '+(k+1):'')+'</span><strong>'+clock(cs)+'</strong><small>Target '+clock(d.target*100)+'</small></div>'+
    '<div class="festCosts"><span>Drive '+clock(Math.round(run.time*100))+'</span><span>Hits +'+3*run.hits+'s</span><span>Reds +'+5*run.reds+'s</span></div>'+
    '<p class="festOutcome">'+messageText+'</p>'+
    (goNext?btn('festNext',icon('flag')+'Drive '+groups[k+2],true):btn('festRetry',icon('flag')+'Retry '+d.route.city,true))+
    '<div class="festActions">'+(goNext?btn('festRetry','Retry this leg'):'')+btn('festBrowse','More events')+btn('festHome','Main menu')+'</div>'+
    (unsaved?'<p class="festMeta">Your browser could not save this result. Keep this tab open to keep your progress.</p>':''),false)
 }
 function home(){
   if(typeof events60!=='undefined')events60.leave();
   if(g?.daily?.event)quit();else dismiss();
   if(['events','weekly'].includes(new URL(location.href).searchParams.get('play')))history.replaceState(null,'',location.pathname);
   welcome.show(true)
 }
 function action(cmd){
   if(typeof events60!=='undefined'&&events60.action(cmd))return true;
   if(cmd==='events'){open();return true}
   if(cmd==='festivalExit'&&mode==='paused'&&g?.daily?.event){quit();select(current,index);return true}
   if(!current||!['festival','festivalResult'].includes(panel))return false;
   if(cmd==='close'||cmd==='festHome')home();
   else if(cmd==='festBrowse'){quit();select(current,index)}
   else if(/^festGroup[0-3]$/.test(cmd)){
     const j=+cmd.at(-1),e=j?catalog.find(x=>x.city===j&&!complete(x))||catalog.find(x=>x.city===j):feature(week);
     select(e,next(e),cmd)
   }
   else if(cmd.startsWith('festChoose-')){
     const e=catalog.find(x=>x.id===cmd.slice(11));
     if(e)select(e,next(e),cmd)
   }
   else if(/^festLeg[0-2]$/.test(cmd))select(current,+cmd.at(-1),cmd);
   else if(cmd==='festGo'||cmd==='festRetry')race(current,index);
   else if(cmd==='festNext')race(current,index+1);
   else return false;
   return true
 }
 return {open,sync,step,hud,finish,action,home,catalog,weekAt,feature,build,evaluate}
})();
