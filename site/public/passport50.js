'use strict';
// This score is only for this device. It cannot affect times or a ranked setup.
const cityPassport=(()=>{
 const key='rush-passport-1',offset=19800000,day=86400000;
 const cities=['Bengaluru','Kolkata','Delhi'];
 const plates=['factory','bronze','silver','gold'],cost=[0,5,24,60];
 const num=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 const date=(now=Date.now())=>Math.floor((now+offset)/day);
 const week=(now=Date.now())=>Math.floor((now+offset-Date.UTC(2026,11,14))/(7*day));
 let transient;
 function read(now=Date.now()){
   const raw=transient||storage.get(key,null)||{},today=date(now),w=week(now);
   const stats=cities.map((city,i)=>{
     const entry=raw.stats?.[i];
     return {city,drives:num(entry?.drives),passes:num(entry?.passes),clean:num(entry?.clean),km:num(entry?.km),peak:num(entry?.peak)}
   });
   const rep=num(raw.rep),p=plates.indexOf(raw.plate);
   return {rep,stats,day:today,week:w,cups:num(raw.cups),bits:raw.week===w?num(raw.bits)&7:0,
     done:raw.day===today?num(raw.done)&7:0,goals:num(raw.goals),plate:rep>=cost[p]?plates[p]:'factory'}
 }
 function save(d){
   storage.set(key,d);
   transient=JSON.stringify(storage.get(key,{}))===JSON.stringify(d)?null:d
 }
 function targets(n){
   const city=cities[n%3],passes=2+n%4,metres=2000+500*(n%4);
   return [[ 'Finish a drive in '+city, r=>r.route.city===city ],
     n%2?['Pass '+passes+' vehicles in one drive',r=>r.passes>=passes]:['Finish a '+(metres/1000)+' km or longer drive',r=>r.route.length>=metres],
     [['Finish without contact or red lights',r=>!r.hits&&!r.reds],['Finish a drive in the rain',r=>!!(r.wetness>.1||r.weather?.rain||r.passportRain)],['Finish after dark',r=>!!r.night],['Complete a City Cup stage',r=>!!r.daily?.cup]][n%4]]
 }
 function finish(r,now=Date.now()){
   if(!r||r.passportPaid||!r.route?.length||r.dist<r.route.length||!Number.isFinite(r.dist)||!(r.time>0))return;
   const d=read(now),s=d.stats.find(x=>x.city===r.route.city);
   if(!s)return;
   r.passportPaid=true;
   const clean=!r.hits&&!r.reds,rep=d.rep;
   s.drives++;s.clean+=Number(clean);s.passes+=num(r.passes);s.km+=Math.round(r.route.length);
   s.peak=Math.max(s.peak,num(Math.round(r.peak)));
   const gained=[];
   if(clean)d.rep++;
   targets(d.day).forEach(([name,met],i)=>{
     if((d.done&(1<<i))||!met(r))return;
     d.done|=1<<i;d.goals++;d.rep+=4;gained.push(name)
   });
   const stage=r.daily;
   if(stage?.cup&&stage.week===d.week&&[0,1,2].includes(stage.k)&&d.bits!==7){
     d.bits|=1<<stage.k;
     if(d.bits===7){d.cups++;d.rep+=12;gained.push('Weekly City Cup')}
   }
   const prize=cost.findLastIndex(n=>n>rep&&n<=d.rep);
   if(prize>0){d.plate=plates[prize];gained.push(plates[prize]+' plate fitted')}
   if(d.rep>rep)r.passportNotice='<div class="rep51"><strong>+'+(d.rep-rep)+' reputation</strong><span>'+(gained.join(' · ')||'Clean finish')+'</span></div>';
   save(d)
 }
 const perk=()=>Math.max(0,cost.findLastIndex(t=>read().rep>=t));
 function summary(){
   const d=read();
   return '<button class="pass51Link" data-cmd="passport"><b>City passport</b><span>'+d.rep+' reputation · '+[1,2,4].filter(b=>b&d.done).length+'/3 daily goals →</span></button>'
 }
 function open(){
   if(mode!=='home')return;
   const d=read();panel='passport';
   const tasks=targets(d.day).map(([label],i)=>'<div class="pass51Row"><span>'+label+'</span><b>'+((d.done&(1<<i))?'✓ Done':'+4')+'</b></div>').join('');
   const rows=d.stats.map((s,i)=>'<div class="pass51City"><div><b>'+s.city+'</b> <em>'+((d.bits&(1<<i))?'✓ CUP':'')+'</em></div><span>'+s.drives+' finishes · '+s.clean+' clean · '+s.passes+' passes</span><span>'+(s.km/1000).toFixed(1)+' km · '+s.peak+' km/h peak</span></div>').join('');
   const garage=plates.map((p,i)=>'<button data-cmd="vanity-'+p+'" aria-pressed="'+(p===d.plate)+'" '+(cost[i]>d.rep?'disabled':'')+'>'+p+(d.rep<cost[i]?'<small>'+cost[i]+' rep</small>':'')+'</button>').join('');
   sheet('City passport','<div class="pass51Head"><b>'+d.rep+' reputation</b><span>'+d.goals+' goals · '+d.cups+' cups</span></div>'+
     '<div class="region">Today · resets at midnight IST</div>'+tasks+'<p class="dpCopy">Each goal pays once a day. Get one extra point for every clean finish and 12 for completing all three City Cup stages this week.</p>'+
     '<div class="region">Your cities</div><div class="pass51Cities">'+rows+'</div>'+
     '<div class="region">Plate surround</div><div class="pass51Garage">'+garage+'</div>'+
     '<p class="dpCopy">New surrounds fit automatically. Each tier saves another 1% on used cars in Story Mode. Stats start with v50. '+(transient?'Storage unavailable. This tab only.':typeof rushCloud==='undefined'?'Saved on this device.':'Progress syncs with your account.')+'</p>'+
     '<div class="aux">'+btn('cup','City Cup')+btn('market','Used cars')+'</div>'+btn('driver','Driver profile'))
 }
 function action(a){
   if(a==='passport'){open();return true}
   if(panel!=='passport'||!a.startsWith('vanity-'))return false;
   const d=read(),i=plates.indexOf(a.slice(7));
   if(i>=0&&d.rep>=cost[i]){d.plate=plates[i];save(d);open()}
   return true
 }
 return {read,targets,action,open,summary,finish,perk}
})();
