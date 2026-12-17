'use strict';
// Weekly runs use event loaners. No shared ghosts, currency or changes to
// daily times. A local date is chosen at launch and stays fixed until finish.
const events60=(()=>{
 const day=86400000,base=Date.UTC(2026,11,14),key='rush-weekly-v60';
 const weekAt=(ms=Date.now())=>Math.floor((ms+19800000-base)/(7*day));
 const stamp=(week,i)=>new Date(base+(7*week+i)*day).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const cities=['Bengaluru','Kolkata','Delhi'];
 const order=(id,name,city,road,from,to,model,hour,target,festive,art,story,extra)=>({
   id,name,city,road,from,to,model,hour,target,festive,art,story,gates:[],...extra});
 // Gate positions are relative to the custom section, including the first
 // route point. Each handoff gets a 40 m window before its marker.
 const gate=(i,label,limit,side=0)=>({i,label,limit,side});
 const runs=[
   order('standup','9:59 AM Standup',0,'east',1,7,'octavia',9,132,'office','spot',
    'The team is waiting in Bellandur. Grab a visitor pass at Ecospace, then roll through the office gate before the call starts.',
    {gates:[gate(5,'Visitor pass',32)],arrival:28,clear:true}),
   order('pickup','Mira’s Airport Pickup',0,'airport',7,14,'compass',6,171,'terminal','arrivals',
    'Mira lands at Terminal 2. Collect the pickup slip before the toll, then reach arrivals at walking pace.',
    {gates:[gate(4,'Pickup slip',32)],arrival:15,density:'light'}),
   order('silk','Silk Board Survivor',0,'double',0,3,'a4',18,152,'office','monsoon',
    'The rain starts at Jayadeva. Get through the double decker without touching traffic or the barriers.',
    {rain:1,clean:true}),
   order('escape','Friday Office Escape',0,'east',0,11,'a4',17,221,'office','blr',
    'Beat three colleagues to Silk Board in a four-car sprint. Take the wheel yourself or set up a private race with friends.',
    {field:3,density:'light'}),
   order('sapa','Sunday SAPA Run',0,'sapa',0,13,'macan',6,460,'coffee','mysuru',
    'Coffee in Bidadi, a breakfast parcel in Maddur and a slow finish outside SAPA in Mysuru. This is the full sprint route.',
    {gates:[gate(4,'Filter coffee',40),gate(7,'Maddur vada',40)],arrival:34,density:'light',weekday:6}),
   order('pujo','Pujo Night Out',1,'kol-north',0,6,'octavia',20,246,'pujo','night',
    'Follow the illuminated diversions. Keep left at Shobhabazar and right at Bowbazar to visit both pandals.',
    {gates:[gate(1,'First pandal',36,-1),gate(4,'Second pandal',36,1)]}),
   order('biryani','The Last Biryani',1,'kol-south',1,6,'city',22,247,'market','kolkata-city',
    'Pick up the last takeaway at Gariahat. Keep the parcel intact on the way to Deshapriya Park.',
    {gates:[gate(3,'Biryani pickup',22)],clean:true,arrival:32,density:'light'}),
   order('stadium','After the Final Whistle',1,'kol-saltlake',0,5,'rapid',21,220,'lights','nightsky',
    'The stadium empties into Salt Lake. Meet the supporters at City Centre, then drop off the scarves at Sector V.',
    {gates:[gate(2,'Pick up scarves',25)],arrival:25,rain:1}),
   order('baraat','Baraat on Ring Road',2,'ring-del',1,8,'merc',19,230,'baraat','del',
    'The wedding party needs the garlands. Collect them at South Extension, then join the procession near Ashram.',
    {gates:[gate(2,'Garlands',28),gate(5,'Join the baraat',24)],arrival:25}),
   order('q7','The ₹15 Lakh Q7',2,'outer-del',0,6,'q7old',14,240,'market','delsky',
    'Take a used Q7 on a test drive. Stop for an inspection at Panchsheel Park and return it without a scratch to unlock a private negotiation.',
    {gates:[gate(3,'Inspection',12)],clean:true,density:'light',arrival:24}),
   order('diya','Diyas after Dark',2,'outer-del',2,8,'a6',20,236,'lights','night',
    'Deliver lamps along the Outer Ring Road. Cross both lit checkpoints with the lamps intact and wait at every red light.',
    {gates:[gate(2,'Diya drop',34),gate(4,'Lantern drop',34)],clear:true})
,
   order('bluehour','Last bus to Silk Board',0,'east',0,11,'bmw',23,214,'lights','blr',
    'The last bus has just crossed the flyover. Beat three club drivers to Silk Board before the depot shuts.',
    {night98:true,field:3,density:'light'}),
   order('trambell','Salt Lake rain line',1,'kol-saltlake',0,5,'a4',22,234,'lights','kolkata-city',
    'Wet paint and standing water. Pass the marshal on the left, then bring the car home without contact.',
    {night98:true,clean:true,rain:1,gates:[gate(2,'Marshal',46,-1)]}),
   order('yamuna','South Delhi blackout',2,'outer-del',2,8,'cayenne',23,252,'lights','delsky',
    'Watch the signals along the ring road. Cross the timing strip slowly, with no red lights on your record.',
    {night98:true,clear:true,arrival:40})
 ];
 // Short passenger and dispatcher lines appear on the briefing only.
 // Keep directions readable without expecting the driver to read at speed.
 const voices={
   bluehour:['ಬೇಗ ಬಾ!','Hurry up!'],
   trambell:['আস্তে, রাস্তা ভিজে!','Easy, the road is wet!'],
   yamuna:['लाल बत्ती पर रुकना।','Stop at the red light.'],
   standup:['ಬೇಗ ಬನ್ನಿ!','Hurry, the team is waiting!'],
   pickup:['ನಾನು ಹೊರಗೆ ಕಾಯುತ್ತಿದ್ದೇನೆ.','I’m waiting outside.'],
   silk:['ಮಳೆ ಜೋರು, ಹುಷಾರು!','Heavy rain, take care!'],
   escape:['ಇವತ್ತು ಬೇಗ ಹೋಗೋಣ!','Let’s leave early today!'],
   sapa:['ಒಂದು ಕಾಫಿ ಬೇಕು.','One coffee, please.'],
   pujo:['চলো, ঠাকুর দেখতে যাই!','Let’s go pandal hopping!'],
   biryani:['শেষ প্যাকেটটা তোমার!','The last parcel is yours!'],
   stadium:['ম্যাচ শেষ, কোথায় তুমি?','The match is over. Where are you?'],
   baraat:['बारात आ गई!','The wedding party is here!'],
   q7:['गाड़ी ध्यान से देख लेना।','Give the car a proper look.'],
   diya:['दीये संभालकर रखना।','Take care of the lamps.']
 };
 const find=id=>runs.find(e=>e.id===id);
 function weekly(w){
   return cities.map((_,i)=>{
     const pool=runs.filter(e=>!e.night98&&e.city===i);
     return pool[((w%pool.length)+pool.length)%pool.length]
   })
 }
 function build(e,w){
   const i=routes.findIndex(r=>r.id===e.road),car=cars.findIndex(c=>c.id===e.model);
   if(i<0||car<0)return null;
   const section={route:i,from:e.from,to:e.to},route=runRoute(i,false,section);
   const date=new Date(base+(7*w+(e.weekday??(e.id==='escape'?4:2)))*day).toISOString().slice(0,10);
   return {week:w,key:date,event:true,weekly60:true,eventId:e.id,label:e.name,hour:e.hour,target:e.target,
    rain:e.rain||0,density:e.density||'normal',festive:e.festive,field:e.field||0,car,map:0,i,section,route,tape:null}
 }
 function read(){
   const raw=storage.get(key,{}),s={times:{},wins:{},stamps:{}};
   for(const e of runs){
    const v=raw?.times?.[e.id];
    if(Number.isSafeInteger(v)&&v>0&&v<=100*e.target)s.times[e.id]=v
   }
   for(const n of ['wins','stamps']){
    for(const w of Object.keys(raw?.[n]||{}).filter(v=>/^-?\d{1,6}$/.test(v)).sort((a,b)=>+a-+b).slice(-52)){
     const v=raw[n][w];if(Number.isInteger(v)&&v>0&&v<=7)s[n][w]=v
    }
   }
   return s
 }
 function save(s){
   for(const field of ['wins','stamps']){
    const keys=Object.keys(s[field]).sort((a,b)=>+a-+b);
    for(const w of keys.slice(0,-52))delete s[field][w]
   }
   storage.set(key,s);
   return JSON.stringify(storage.get(key,null))===JSON.stringify(s)
 }
 const count=bits=>Number(!!(bits&1))+Number(!!(bits&2))+Number(!!(bits&4));
 const time=cs=>raceTime(cs/100+.00001);
 const lane=q=>q.side<0?'Left · ':q.side>0?'Right · ':'';
 const direction=q=>lane(q)+'≤ '+q.limit+' km/h';
 const inLane=(run,q)=>!q.side||run.x*q.side>.35;
 let selected=null;
 const leave=()=>{selected=null};
 // Original skyline illustrations. Shared static paths stay out of the
 // simulation, and all three tabs render without loading another image.
 const homeNames=['ಬೆಂಗಳೂರು','কলকাতা','दिल्ली'],locales=['kn','bn','hi'];
 const citiesArt=[
   // Vidhana Soudha domes and purple metro coaches above the trees.
   `<circle cx="48" cy="34" r="20" fill="#fff3b8"/>
   <path fill="#397482" d="M0 39h23v15h6V27h12v16h8v15h71V35h13v7h6V27h24v26h6V39h17V24h8V17h3v7h3v55H0z"/>
   <path fill="#133c53" d="M26 75V42h42V31h8c1-10 6-13 12-16V8h4v7c7 3 11 7 12 16h8v11h42v33z"/>
   <path fill="#ffdc91" d="M26 69V45h42V34h44v11h42v24zM74 31q2-11 16-15 14 4 16 15zM32 43q1-7 8-10 7 3 8 10zm101 0q1-7 8-10 7 3 8 10z"/>
   <path fill="#395567" d="M29 53h36v12H29zm86 0h36v12h-36zM71 45h38v21H71z"/>
   <path stroke="#fff0ba" stroke-width="4" stroke-dasharray="3 5" d="M31 59h35m51 0h35"/>
   <path stroke="#ffe5a1" stroke-width="19" stroke-dasharray="3 5" d="M73 55h36"/>
   <path fill="#0a494c" d="M0 59Q8 46 20 61q10-9 24 5h86q7-9 21-4 0-16 16-7 5-21 19-12 10-9 14 1v50H0z"/>
   <g transform="rotate(-5 100 80)">
    <path fill="#0a1f38" d="M-4 78h208v7H-4zM25 83h11v17H25zm126 0h11v17h-11z"/>
    <path fill="#dce8fa" d="M-5 64h96q11 0 15 13H-5z"/>
    <path fill="#a053dc" d="M-5 73h108l3 5H-5z"/>
    <path stroke="#253459" stroke-width="6" stroke-dasharray="9 3" stroke-linecap="butt" d="M-3 69h95"/>
    <path stroke="#344160" stroke-width="2" d="M43 64v12"/>
   </g>`,
   // Howrah Bridge above the Hooghly and a yellow taxi.
   `<circle cx="126" cy="33" r="22" fill="#fff1ac"/>
   <path fill="#854763" d="M0 56h17V40h9v18h45v-7h9V36h8v13h13v-6h7v10h44v-8h20V29h13v19h15v21H0z"/>
   <path fill="#394364" d="M0 63h200v31H0z"/>
   <path stroke="#ffa174" stroke-width="2" d="M78 67h38m10 2h31m-44 3h34m-57 4h41m11-2h18"/>
   <g stroke="#332845" stroke-width="3" stroke-linejoin="miter">
    <path d="M-1 40 40 13 76 29h48l36-16 41 27M0 45h200M0 50h200M40 13v51m120-51v51"/>
    <path stroke-width="2" d="m1 45 14-14 9 14 16-32 13 32 13-20 14 20 12-16 10 16 11-16 10 16 12-21 12 21 13-32 15 32 8-16 15 16M41 13l32 32h55l32-32"/>
   </g>
   <path fill="#171c34" d="M0 82h200v12H0zM33 63h14v6H33zm120 0h14v6h-14z"/>
   <g transform="translate(13 54)">
    <path fill="#ffbf12" d="m1 27 3-9 13-3 8-11 24-1q5 0 14 13l12 3 3 11H0z"/>
    <path fill="#162d49" d="M20 16 28 6h9v10zm20 0V6h9q4 1 10 10z"/>
    <path stroke="#235e83" stroke-width="3" d="M4 22h71"/>
    <path fill="#ffffca" d="M71 19h5v5h-5zM35 0h9v3h-9z"/>
    <g fill="#121c31" stroke="#d5d7da" stroke-width="2"><circle cx="16" cy="29" r="5"/><circle cx="63" cy="29" r="5"/></g>
   </g>`,
   // India Gate in warm sandstone, a filigree of trees and a green auto.
   `<circle cx="53" cy="37" r="22" fill="#fff4c4"/>
   <path fill="#905477" d="M0 51h31V36l4-20 4 20v21h83V46h19v8h13V34h20v9h26v46H0z"/>
   <path fill="#632e4b" d="M61 80V67h4V35h-5v-6h8V19h16v-6h7V9h18v4h7v6h16v10h8v6h-5v32h4v13h-23V56a16 16 0 0 0-32 0v24z"/>
   <path fill="#ffc27e" d="M65 78V67h4V33h61v34h5v11h-16V55a19 19 0 0 0-38 0v23zm0-47v-3h6v-7h58v7h6v3zm21-12v-4h28v4z"/>
   <path stroke="#aa5547" stroke-width="2" d="M77 26h46M68 63h13m38 0h13"/>
   <path fill="#2a2a4f" d="M0 58q12-17 26-1 15-9 23 6 9-4 23 8h67q6-12 20-6-1-11 10-12 11-18 31-3v44H0z"/>
   <path fill="#151b39" d="M0 81h200v13H0z"/>
   <g transform="translate(117 47)">
    <path fill="#ffc431" d="M4 19 6 9q1-6 9-6h22q7 0 11 7l6 11z"/>
    <path fill="#15c983" d="M4 18h49l5 11h-6l-2-3H37v10H4z"/>
    <path fill="#102439" d="M12 9h14v14H12zm18 0h10l6 10-9 2v6h-7z"/>
    <path stroke="#ffd05b" stroke-width="3" d="M42 8 54 30"/>
    <g fill="#161631" stroke="#bfd4c7" stroke-width="2"><circle cx="14" cy="35" r="6"/><circle cx="54" cy="35" r="6"/></g>
   </g>`
 ];
 function entry(e,s,w){
   const winner=s.wins[w]&(1<<e.city),feature=weekly(w).includes(e);
   const plate=feature?'<svg class="plate60" viewBox="0 0 200 94" stroke="none" aria-hidden="true" focusable="false">'+citiesArt[e.city]+'</svg>':'';
   return '<button type="button" data-city="'+e.city+'" data-cmd="ev60-'+e.id+'" aria-pressed="'+(selected===e)+'">'+plate+
    '<span>'+((feature?winner:s.times[e.id])?'✓ ':'')+cities[e.city]+'</span><b>'+e.name+'</b></button>'
 }
 function open(id){
   if(mode!=='home')return;
   const w=weekAt(),s=read(),list=weekly(w);
   const e=find(id)||list.find(c=>!(s.wins[w]&(1<<c.city)))||list[0],d=build(e,w);
   if(!d)return;
   selected=e;panel='festival';
   const r=d.route,best=s.times[e.id],active=list.includes(e);
   const goals=e.gates.map(q=>'<li><b>'+r.stops[q.i]+'</b> · '+q.label+' · '+direction(q)+'</li>');
   if(e.field)goals.push('<li>Finish first against three AI drivers</li>');
   if(e.clean)goals.push('<li>No collisions</li>');
   if(e.clear)goals.push('<li>No red lights</li>');
   if(e.arrival)goals.push('<li>Finish at '+e.arrival+' km/h or less</li>');
   const tag=e.night98?'Midnight Motor Club':active?(s.wins[w]&(1<<e.city)?'★ Won this week':'★ Weekly race'):'City run';
   sheet('This week',
    '<section class="runs60" data-city="'+e.city+'"><div class="wk60"><b>'+stamp(w,0)+' – '+stamp(w,6)+'</b><span>'+count(s.wins[w])+'/3 weekly wins</span></div>'+
    '<div class="picks60" role="group" aria-label="Weekly city races">'+list.map(c=>entry(c,s,w)).join('')+'</div>'+
    '<div class="brief60">'+
    '<div class="hero60" style="background-image:linear-gradient(90deg,#050c17ee,#050c1750),linear-gradient(0deg,#070f1a,transparent 80%),url(art/'+e.art+'.webp)">'+
    '<div class="tag60"><span>'+tag+'</span><span lang="'+locales[e.city]+'">'+homeNames[e.city]+'</span></div>'+
    '<div class="garage60"><div><strong>'+e.name+'</strong><small>'+cars[d.car].name+'</small></div>'+
    '<img alt="" decoding="async" src="art/'+(cars[d.car].sprite||cars[d.car].id)+'.webp"></div>'+
    '<div class="spec60"><span>'+fmt(e.hour)+':00'+(d.rain?' · Rain':'')+'</span><span>'+kmLabel(r.length/1000)+'</span><span>Beat '+time(e.target*100)+'</span></div></div>'+
    '<p class="trail60">'+r.stops[0]+' → '+r.stops.at(-1)+'</p><p>'+e.story+'</p><ul>'+goals.join('')+'</ul>'+
    btn('ev60Go',icon('flag')+(best?'Race again':'Start run'),true)+
    (e.field&&typeof crew59!=='undefined'?btn('ev60Crew','Race friends on ORR East'):'')+
    (e.id==='q7'&&best&&typeof garage57!=='undefined'?btn('ev60Dealer','Negotiate for the Q7'):'')+
    (best?'<p class="trail60">Personal best · '+time(best)+'</p>':'')+
    '</div><div class="more60"><p class="voice60"><span lang="'+locales[e.city]+'">'+voices[e.id][0]+'</span> '+voices[e.id][1]+'</p>'+
    '<small>Each hit adds 3s. Each red adds 5s. Loaners are free.</small>'+
    '<h4>More city runs · '+Object.keys(s.times).length+'/'+runs.length+' won</h4>'+
    '<div class="other60">'+runs.filter(c=>!list.includes(c)).map(c=>entry(c,s,w)).join('')+'</div>'+
    '<p class="meta60">Win all three weekly races for a ribbon. The line-up changes every Monday at midnight IST. You have '+Object.values(s.wins).filter(b=>b===7).length+' ribbons.</p>'+
    '<h4>Street food stamps · '+count(s.stamps[w])+'/3</h4><p class="meta60">In Solo, slow below 30 km/h at the marked food stops. Find one in each city every week.</p>'+
    '<div class="stamps60">'+cities.map((name,i)=>'<span>'+((s.stamps[w]&(1<<i))?'✓ ':'')+name+'</span>').join('')+'</div>'+
    (typeof night98!=='undefined'?btn('night98','Midnight Motor Club'):'')+(typeof season97!=='undefined'?btn('season97','Four-week championship'):'')+btn('events','Festival calendar')+'</div></section>');
 }
 function race(e){
   if(!e||mode!=='home')return;
   const d=build(e,weekAt());if(!d)return;
   selected=e;$('#welcome').hidden=true;sound.init();commute.goCup(d)
 }
 function action(cmd){
   if(cmd==='events60'){open();return true}
   if(cmd==='festivalExit'&&mode==='paused'&&g?.daily?.weekly60){
     const id=g.daily.eventId;quit();open(id);return true
   }
   const result=panel==='festivalResult'&&g?.daily?.weekly60;
   if(!selected||(!result&&panel!=='festival'))return false;
   const e=selected;
   if(cmd==='close'||cmd==='festHome')festival.home();
   else if(cmd==='ev60Dealer'&&e.id==='q7'&&read().times.q7&&typeof garage57!=='undefined'){
     if(result)quit();else dismiss();leave();garage57.q7()
   }else if(result){
     if(!['ev60Retry','ev60Browse','ev60Next'].includes(cmd))return false;
     quit();
     if(cmd==='ev60Retry')race(e);
     else open(cmd==='ev60Next'?null:e.id)
   }else if(cmd==='ev60Go')race(e);
   else if(cmd==='ev60Crew'&&e.field&&typeof crew59!=='undefined'){dismiss();leave();crew59.open('east')}
   else if(cmd.startsWith('ev60-'))open(cmd.slice(5));
   else return false;
   return true
 }
 function init(run){
   return run.city60??={e:find(run.daily.eventId),passed:0,called:-1,missed:null,spark:-40}
 }
 function chime(e,n){
   if(typeof sound==='undefined'||!sound.tick)return;
   const low=['pujo','baraat'].includes(e.festive);
   if(low)sound.tick(n%2?158:212,.18,'triangle',.29,69);
   else sound.tick(455+n*66,.18,'sine',.21,815)
 }
 function step(run,prev){
   const s=init(run),e=s.e;
   if(s.missed)return;
   const q=e.gates[s.passed];if(!q)return;
   const z=run.route.marks[q.i],left=z-run.dist;
   if(left<=180&&left>40&&s.called!==q.i){
     s.called=q.i;chime(e,s.passed);message(q.label+' · '+direction(q),'bonus',1.6)
   }
   if(left>40||prev>=z)return;
   if(run.v<=q.limit&&inLane(run,q)){
     s.passed++;s.spark=run.time;
     message(q.label+' ✓  '+s.passed+'/'+e.gates.length,'bonus',1.25);chime(e,s.passed)
   }else if(left<=0){
     s.missed=q;message('Missed · '+q.label,'hit',1.4)
   }
 }
 function place(run){
   return 1+[run.rival,...(run.extraRivals||[])].filter(b=>b&&(b.finishTime||b.z>run.dist)).length
 }
 function problems(run,cs){
   const {e,passed}=init(run),reasons=[];
   if(cs>e.target*100)reasons.push('Over time by '+((cs-e.target*100)/100).toFixed(2)+'s.');
   if(e.gates[passed]){
     const q=e.gates[passed];
     reasons.push('At '+run.route.stops[q.i]+', '+(q.side<0?'keep left and ':q.side>0?'keep right and ':'')+'slow to '+q.limit+' km/h in the last 40 metres.')
   }
   if(e.arrival&&run.v>e.arrival)reasons.push('Brake to '+e.arrival+' km/h before the finish.');
   if(e.clean&&run.hits)reasons.push('Keep the car clear of traffic and barriers.');
   if(e.clear&&run.reds)reasons.push('Stop for red signals.');
   if(e.field&&(!run.rival||place(run)!==1))reasons.push('Finish ahead of all three colleagues.');
   return reasons
 }
 function hud(run){
   const s=init(run),e=s.e,q=e.gates[s.passed],left=e.target-jobClock();
   const missed=s.missed||(e.clean&&run.hits)||(e.clear&&run.reds);
   const gap=q?Math.ceil(run.route.marks[q.i]-run.dist):0;
   const status=missed?'Retry for win':q?(gap>40?gap+' m · ':'')+direction(q):e.field?'Place '+place(run)+'/4':
    e.arrival&&run.route.length-run.dist<340?'Finish ≤ '+e.arrival+' km/h':e.clean?'No hits':e.clear?'No reds':'To finish';
   $('#position strong').textContent=left<=0?'Time up':time(Math.ceil(left)*100).slice(0,5);
   $('#position span').textContent='Time left';
   $('#position b').textContent=status;
   $('#position').classList.toggle('leading',left>0&&!missed);
   $('#trackName').textContent=e.name
 }
 function finish(run){
   const e=init(run).e,w=run.daily.week,s=read(),bit=1<<e.city;
   selected=e;
   const cs=Math.max(1,Math.round((run.time+run.reds*5+run.hits*3)*100)),issues=problems(run,cs),ok=!issues.length;
   const best=s.times[e.id],personal=ok&&(!best||cs<best),newWin=ok&&weekly(w).includes(e)&&!(s.wins[w]&bit);
   if(personal)s.times[e.id]=cs;
   if(newWin)s.wins[w]=(s.wins[w]||0)|bit;
   const saved=!(personal||newWin)||save(s);
   panel='festivalResult';
   const title=!ok?'Try again':newWin&&s.wins[w]===7?'Weekly ribbon earned':newWin?'Weekly win':personal?'New best':'Run complete';
   sheet(title,'<section class="runs60"><div class="wk60"><b>'+cities[e.city]+'</b><span>'+count(s.wins[w])+'/3 weekly wins</span></div>'+
    '<div class="finish60"><small>'+e.name+'</small><strong>'+time(cs)+'</strong>Target '+time(e.target*100)+'</div>'+
    '<p>Driving '+time(Math.round(run.time*100))+' · Hits +'+run.hits*3+'s · Reds +'+run.reds*5+'s</p>'+
    '<p>'+(ok?(e.field?'You beat all three colleagues. ':e.gates.length?e.gates.length+' stops cleared. ':'')+'Personal best '+time(s.times[e.id])+'.':issues.join(' '))+'</p>'+
    (!saved?'<p>Save failed. Please check your connection and try again.</p>':'')+
    (ok&&saved&&e.id==='q7'&&typeof garage57!=='undefined'?btn('ev60Dealer','Inspect & negotiate',true):'')+
    (ok&&s.wins[w]!==7?btn('ev60Next','Next weekly race',true):'')+
    (e.night98?btn('night98',ok?'View club colours':'Back to club'):'')+btn('ev60Retry','Race again',!ok)+btn('ev60Browse','City runs')+btn('festHome','Main menu')+'</section>',false)
 }
 // Optional roadside discoveries only in ordinary solo. No simulation or
 // leaderboard advantage, no preparation allocations in competitive modes.
 const dishes=[
   ['Filter coffee','Benne dose','Maddur vada'],
   ['Phuchka','Kathi roll','Mishti doi'],
   ['Matar kulcha','Aloo tikki','Chole bhature']
 ];
 function ambient(run,prev){
   if(run.daily||run.multi||run.roam||run.mission||run.rival||run.jam||run.tharRun||run.arcade||run.photo||run.awaitThrottle)return;
   if(run.food60===undefined){
     const city=cities.indexOf(run.route.city),w=weekAt(),marks=run.route.marks;
     if(city<0||!marks||marks.length<3||read().stamps[w]&(1<<city)){run.food60=null;return}
     const i=1+Math.abs(w+(run.route.i||0))%(marks.length-2);
     const hour=typeof gameHour==='function'?gameHour():12;
     const dailyMenu=hour<11?0:hour<17?1:2;
     const z=marks[i]-95;
     run.food60=z<200||run.dist>=z?null:{city,w,z,label:dishes[city][dailyMenu],spark:-40}
   }
   const f=run.food60;
   if(!f||f.done)return;
   if(run.dist>=f.z-155&&!f.warned){
     f.warned=true;message(f.label+' · Slow below 30 for a stamp','bonus',1.8)
   }
   if(prev<f.z&&run.dist>=f.z-40&&run.v<30){
     f.done=true;const s=read();s.stamps[f.w]=(s.stamps[f.w]||0)|(1<<f.city);
     if(save(s)){f.spark=run.time;message('Street food · '+count(s.stamps[f.w])+'/3 cities','bonus',1.8);chime(f,f.city)}
     else message('Stamp could not be saved','hit',1.4)
   }else if(run.dist>=f.z)f.done=true
 }
 function banner(T,q,colour){
   const tile=makeTile(512,192,c=>{
     c.fillStyle='#071225';c.fillRect(0,0,512,192);
     c.lineWidth=9;c.strokeStyle=colour;c.strokeRect(6,6,500,180);
     c.fillStyle=colour;c.fillRect(8,10,496,76);c.fillStyle='#020c1d';
     c.textAlign='center';c.font='bold 45px sans-serif';c.fillText(q.label.toUpperCase(),256,64,450);
     c.fillStyle='#fff';c.font='bold 56px sans-serif';
     c.fillText((q.side<0?'← ':q.side>0?'→ ':'')+q.limit+' km/h',256,157)
   });
   const texture=new T.CanvasTexture(tile);texture.colorSpace=T.SRGBColorSpace;
   const root=new T.Group(),mat=new T.MeshBasicMaterial({map:texture,toneMapped:false});
   const sign=new T.Mesh(new T.PlaneGeometry(3.4,1.275),mat);sign.position.y=2.65;
   const pole=new T.Mesh(new T.BoxGeometry(.12,2.1,.12),new T.MeshStandardMaterial({color:0x687585}));pole.position.y=1.05;
   root.add(sign,pole);return {root}
 }
 // One pooled draw for a strip of road paint and one for the petals.
 function petals(T){
   const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(3*60),3);
   const rgb=[];
   const colours=[0xffc051,0xff7047,0xfe2f81,0x77edff,0xffedbc];
   for(let i=0;i<60;i++)rgb.push(...new T.Color(colours[i%5]).toArray());
   geo.setAttribute('position',xyz);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   const root=new T.Points(geo,new T.PointsMaterial({size:.16,vertexColors:true,toneMapped:false,depthWrite:false}));
   root.frustumCulled=false;
   return {root,xyz}
 }
 function draw(T,run,get,pos,far){
   if(run.photo)return;
   const event=run.daily?.weekly60;
   const s=event?init(run):run.food60;
   if(!s)return;
   const age=run.time-s.spark;
   if(age>=0&&age<1.25){
     const {root,xyz}=get('week60/petals',()=>petals(T));root.position.set(run.x,0,0);
     for(let i=0;i<60;i++)xyz.setXYZ(i,Math.cos(i*3.4)*(1.5+4*age),
      1.2+(i%9)*.3+age*2.6-3.7*age*age,-6+(i%8)+age*5);
     xyz.needsUpdate=true
   }
   if(s.done||s.missed)return;
   const q=event?s.e.gates[s.passed]:{label:s.label,limit:29,side:0};
   if(!q)return;
   const z=event?run.route.marks[q.i]:s.z;
   if(z-run.dist>Math.min(far,155)||z<run.dist)return;
   const colour=event?'#ffbf54':'#9bf1ed',edge=run.half||run.route.lanes*1.825;
   const p=pos(z-15,(q.side||-1)*(edge+.55));
   const sign=get('week60/sign/'+q.label,()=>banner(T,q,colour)).root;
   sign.position.set(p.x,p.y,p.z);sign.rotation.y=p.yaw-(q.side||-1)*.18;
   const centre=q.side*(edge*.5+.16);
   for(const dz of [7,38]){
     const r=pos(z-dz,centre),line=get('week60/stripe',()=>({root:new T.Mesh(
       new T.PlaneGeometry(1,.38).rotateX(-Math.PI/2),
       new T.MeshBasicMaterial({color:colour,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}))})).root;
     line.position.set(r.x,r.y+.053,r.z);line.rotation.set(r.slope,r.yaw,0,'YXZ');
     line.scale.x=edge*(q.side?.89:1.88)
   }
 }
 return {open,leave,action,build,weekly,weekAt,runs,read,step,ambient,draw,hud,finish,problems}
})();
