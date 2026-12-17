'use strict';
const errands=[
 {id:'kolkatafood',route:'kol-north',name:'Kolkata Food Express',venue:'Park Street',district:'Central Kolkata',seconds:240,photo:'kolkata-city',stamp:'Kolkata food',story:'A fictional takeaway delivery from Allen Kitchen to Park Street near Olypub.',goal:'Deliver before the timer runs out.',brief:'Deliver on time',win:'Order delivered!'},
 {id:'kolkataart',route:'kol-south',name:'Art Courier',venue:'Deshapriya Park',district:'South Kolkata',seconds:285,photo:'kolkata-city',stamp:'Kolkata art',story:'Pick up a fictional artwork parcel near Kolkata Centre for Creativity and deliver it across town.',goal:'Finish on time with at least 75% passenger comfort.',comfort:75,brief:'Smooth ride ≥ 75%',win:'Artwork delivered!'},
 {id:'kolkatajazz',route:'kol-south',name:'Jazz Night Drop',venue:'Skinny Mo’s Jazz Club / Deshapriya Park',district:'South Kolkata',seconds:300,photo:'kolkata-city',stamp:'Kolkata jazz',story:'Take a fictional jazz-night passenger via Gariahat and Skinny Mo’s toward Deshapriya Park.',goal:'Finish the ride at 50 km/h or less.',limit:50,brief:'Finish ≤ 50 km/h',win:'Ready for jazz!'},
 {id:'courier',route:'east',name:'First Delivery',venue:'Silk Board',district:'Silk Board',seconds:280,photo:'canopy',stamp:'Courier',story:'Your first courier job. Deliver the parcel from the flyover pickup to Silk Board.',goal:'Reach the finish before the deadline.',brief:'Deliver on time',win:'First delivery complete!'},
 {id:'documents',route:'cooke',name:'Office Express',venue:'Koramangala',district:'Koramangala',seconds:265,photo:'city',stamp:'Office',story:'A local office needs an urgent document. Drop it at reception.',goal:'Reach the destination before the deadline.',brief:'Deliver on time',win:'Documents delivered!'},
 {id:'breakfast',route:'cooke',name:'Breakfast Run',venue:'Koramangala 5th Block',district:'Koramangala',seconds:214,photo:'canopy',stamp:'Breakfast',pickups:true,
  story:'Collect pastries at Thom’s and coffee at Lucid Dreams.',goal:'Slow to 30 km/h in each pickup zone. Spills cost 4 s.',brief:'2 pickups ≤ 30 km/h',win:'Breakfast is here!'},
 {id:'bar',route:'bsf',name:'Bar Pickup',venue:'Bar Spirit Forward',district:'Lavelle Road',seconds:144,photo:'night',stamp:'Lavelle',side:-1,hold:2,
  story:'“I’m outside. Can you see my phone?”',goal:'Stop in the left pickup bay for two seconds before the line.',brief:'Stop left for 2 s',win:'Found your friend!'},
 {id:'friend',route:'cooke',name:'Friend Drop',venue:'Gate 2 · Cooke Town',district:'Cooke Town',seconds:222,photo:'villa',stamp:'Cooke',side:1,hold:1,comfort:80,reverse:true,
  story:'Your friend dozed off. Keep comfort at 80% or higher.',goal:'Stop at Gate 2 on the right for one second.',brief:'80% comfort · Stop right',win:'Home safe!'},
 {id:'concert',route:'nice',name:'First Song',venue:'BIEC · Concert parking',district:'Madavara',seconds:262,photo:'nightsky',stamp:'First Song',side:-1,hold:1,
  story:'Take NICE Road to a gig near BIEC before the opening song.',goal:'Keep left at the exit to skip the queue. Park left for one second.',brief:'Exit left · Park left',win:'You made the opening song!'},
 {id:'drop',route:'airport',name:'Airport Drop',venue:'KIA Terminal 2',district:'Departures',seconds:215,limit:50,
  story:'Your friend’s flight is boarding. Get from Hebbal to the departures lane.',goal:'Beat the clock and finish at 50 km/h or less.',brief:'Finish ≤ 50 km/h',win:'Made the flight!'},
 {id:'pickup',route:'airport',reverse:true,name:'Airport Pickup',venue:'Hebbal',district:'Hebbal',seconds:270,comfort:75,
  story:'Your passenger is asleep. Hard braking, skids and bumps cost comfort. A steady ride earns it back.',goal:'Finish on time with at least 75% comfort.',brief:'Comfort ≥ 75%',win:'Smooth ride!'},
 {id:'sapa',name:'SAPA Run',venue:'SAPA Sourdough & Pastry',district:'Gokulam, Mysuru',seconds:310,passes:8,
  story:'Get to Mysuru before the last tray of pastries sells out.',goal:'Beat the clock with eight clean overtakes.',brief:'8 clean overtakes',win:'Just in time for brunch!',link:'https://www.sapabakery.com/' },
 {id:'bsf',limit:60,brief:'Finish ≤ 60 km/h',name:'Guest list',venue:'Bar Spirit Forward',district:'Lavelle Road',seconds:96,story:'Pick up the guest list in Cooke Town and deliver it to the host at BSF.',goal:'Beat the clock. Cross the last line at 60 km/h or less.',link:'https://barspiritforward.com/'},
 {id:'cooke',brief:'Max 2 contacts',name:'Vinyl express',venue:'The Reservoire',district:'Koramangala 5th Block',seconds:139,story:'The DJ left the record case in Cooke Town. Get it to the booth before the first set.',goal:'Make it on time with no more than two contacts.',link:'https://www.thereservoire.com/'},
 {id:'sol55',passes:5,brief:'5 clean overtakes',name:'Opening set',venue:'SOL55',district:'Koramangala 4th Block',seconds:110,story:'Carry the replacement mixer from Indiranagar across Domlur Flyover to SOL55.',goal:'Beat the timer and make five clean overtakes.',link:'https://unsobered.com/cocktail-bars-you-must-visit-in-bengaluru'}
];
// These contracts have a separate shelf and stamp page. The original job list
// and its progress count stay stable for returning drivers.
const cityStories=(()=>{
 const jobs=[
  {id:'airportpanic',route:'airport',name:'Airport Panic',venue:'KIA Terminal 2',seconds:240,hour:6,limit:40,photo:'departures',
   story:'The boarding call came early. Your passenger still has a suitcase and a very optimistic ETA.',
   goal:'Slow to 55 km/h at Sadahalli, then enter departures at 40 km/h or less.',brief:'Toll 55 · Arrive ≤ 40',win:'Check-in made!',
   zones:[[11,'Sadahalli toll',55]],language:'kn',radio:'ಬೇಗ ಬನ್ನಿ, ಫ್ಲೈಟ್ ಹೊರಡುತ್ತೆ!',translation:'Hurry, the plane is leaving!',reply:'FASTag, don’t fail me now.',news:'Toll ahead. Keep the change ready.'},
  {id:'silksurvivor',route:'double',name:'Silk Board Survivor',venue:'Silk Board',seconds:170,hour:18,maxHits:1,photo:'blr',
   story:'Your passenger has a bus to catch on the far side of the double-decker.',
   goal:'Take the right lane at Jayadeva and the left at BTM. One contact allowed.',brief:'Max 1 hit',win:'Beat the bottleneck!',
   zones:[[1,'Jayadeva',0,1],[2,'BTM Layout',0,-1]],language:'kn',radio:'ಸಿಲ್ಕ್ ಬೋರ್ಡ್ ದಾಟಿದ್ರಾ?',translation:'Made it past Silk Board yet?',reply:'Left it is. Hold on to that ticket.',news:'BTM exit open on the left.'},
  {id:'pujorush',route:'kol-south',name:'Kolkata Pujo Rush',venue:'Deshapriya Park',seconds:280,hour:20,photo:'kolkata-city',
   story:'The dhaak players are on the way to the pandal. Volunteers are directing traffic through two diversions.',
   goal:'Pass Ruby on the left and Gariahat on the right, both at 40 km/h or less.',brief:'Two diversions ≤ 40',win:'Just in time for the dhaak!',
   zones:[[2,'Ruby',40,-1],[4,'Gariahat',40,1]],language:'bn',radio:'দাদা, পুজোর ভিড়! আস্তে চলুন।',translation:'Pujo crowds ahead. Go slowly!',reply:'Right at Gariahat. Got it.',news:'Gariahat diversion. Keep right.'},
  {id:'wedding',route:'ring-del',name:'Wedding Pickup',venue:'Sarai Kale Khan',seconds:275,hour:19,comfort:70,photo:'del',
   story:'The baraat is waiting. Collect the groom at South Extension and bring him to the venue.',
   goal:'Stop on the left for two seconds at South Extension. Keep passenger comfort at 70% or higher.',brief:'Left pickup · 70% comfort',win:'The groom has arrived!',
   zones:[[3,'South Extension',0,-1,2]],language:'hi',radio:'बारात आ गई, दूल्हा कहाँ है?',translation:'The procession is here. Where’s the groom?',reply:'Tell them to play one more.',news:'The band is on its third encore.'},
  {id:'friday',route:'sol55',name:'Friday Night Indiranagar',venue:'SOL55',seconds:240,hour:22,photo:'night',
   story:'You’re the designated driver. Two friends are waiting between Indiranagar and Koramangala.',
   goal:'Stop on the left for one second each at Domlur and Ejipura.',brief:'Pick up both friends',win:'Everyone made it!',
   zones:[[1,'Domlur',0,-1,1],[3,'Ejipura',0,-1,1]],language:'kn',radio:'ಮಗಾ, ಎಲ್ಲಿ ಇದ್ದೀಯ?',translation:'Maga, where are you?',reply:'Hope they’re at the kerb this time.',news:'One more friend is waiting in Ejipura.'},
  {id:'standup',route:'fly',name:'9 AM Stand-up',venue:'Electronic City',seconds:180,hour:8,redFree:true,photo:'blr',
   story:'Your daily meeting starts in three minutes. Your manager is already in the call.',
   goal:'Reach Electronic City within three minutes without running a red light.',brief:'No red lights',win:'You’re off mute!',
   zones:[],language:'kn',radio:'ಮೀಟಿಂಗ್ ಶುರುವಾಯ್ತಾ?',translation:'Has the meeting started?',reply:'Keep my camera off for a minute.',news:'The first agenda item is punctuality.'},
  {id:'mayhem',route:'kol-saltlake',name:'Monsoon Mayhem',venue:'Salt Lake Sector V',seconds:260,hour:17,rain:1,comfort:75,photo:'monsoon',
   story:'A fragile cake is going from the stadium to Sector V in a downpour.',
   goal:'Cross two flooded stretches at 35 km/h or less. Keep the cake at 75% comfort.',brief:'Floods ≤ 35 · 75% comfort',win:'Cake delivered intact!',
   zones:[[1,'Broadway',35],[3,'Central Park',35]],language:'bn',radio:'কেকটা সামলে, দাদা!',translation:'Mind the cake, dada!',reply:'Slow and steady. Save the icing.',news:'Water on the road at Central Park.'}
 ].map(m=>({...m,special:true,stamp:m.name}));
 const byId=id=>jobs.find(m=>m.id===id);
 let original=null;
 const stampCount=best=>jobs.filter(m=>best[m.id]).length;
 function shelf(){
   const n=stampCount(storage.get('missionTimes',{})||{});
   return '<button class="storyShelf51" data-cmd="stories"><span><b>City stories</b><small>'+jobs.length+' missions · 3 cities</small></span><strong>'+n+' / '+jobs.length+'  ›</strong></button>'
 }
 function open(){
   if(mode!=='home')return;
   const best=storage.get('missionTimes',{})||{};
   panel='stories';
   const cards=jobs.map(m=>{
     const r=routes.find(r=>r.id===m.route);
     return '<button class="venueCard photoCard tourCard story51" style="--view:url(art/'+m.photo+'.webp)" data-job="'+m.id+'">'+
      '<span class="venueLine"><b>'+r.city+' · '+String(m.hour).padStart(2,'0')+':00'+(m.rain?' · Rain':'')+'</b><em>'+raceTime(m.seconds).slice(0,5)+'</em></span>'+
      '<strong>'+m.name+'</strong><span>'+r.stops[0]+' → '+m.venue+' · '+kmLabel(r.km)+'</span><small>'+m.story+'</small>'+
      '<small class="storyGoal51">'+m.goal+'</small>'+
      (typeof career==='undefined'?'':'<b class="careerJobPay">'+career.money(career.payout(m))+' game credits'+(!career.read().jobs[m.id]?' · ₹1,000 first win':'')+'</b>')+
      (best[m.id]?'<b class="missionBest">✓ Best time '+raceTime(best[m.id])+'</b>':'')+'</button>'
   });
   sheet('City stories','<div class="progressText"><span>Story stamps</span><strong>'+stampCount(best)+' / '+jobs.length+'</strong></div>'+
     '<p class="note">Choose a story and take an owned car. Each contact adds 3 seconds and each red adds 5. The game sets the time, traffic and weather.</p>'+
     cards.join('')+btn('jobs','All Story missions')+btn('events','Browse events'))
 }
 function action(cmd){
   if(typeof campaign94!=='undefined'&&campaign94.action(cmd))return true;
   if(cmd==='stories'){open();return true}
   if(cmd==='nextStory'&&mode==='done'&&g?.mission?.special){quit();open();return true}
   return false
 }
 // The garage stores the player's weather preferences, never a mission's.
 function prepare(m){
   if(!m?.special)return;
   const fixed={weatherMode:'manual',light:'clock',hour:m.hour,density:'normal',rain:m.rain||0,weatherCycle:'off'};
   if(!original)original=Object.fromEntries(Object.keys(fixed).map(k=>[k,prefs[k]]));
   Object.assign(prefs,fixed)
 }
 function saved(v){return original?{...v,...original}:v}
 function restore(){
   if(!original)return;
   for(const [key,value] of Object.entries(original)){
     if(value===undefined)delete prefs[key];else prefs[key]=value
   }
   original=null
 }
 function zones(r,m){
   return m.zones.map(([i,name,speed,side=0,hold=0])=>{
     const at=r.marks[i];
     const instruction=(side<0?'Left':side>0?'Right':'')+
       (hold?' · Stop '+hold+' s':speed?(side?' · ':'')+'≤ '+speed+' km/h':'');
     return {name,speed,side,hold,start:at-70,end:at+50,instruction}
   })
 }
 function step(run,dt){
   const m=run.mission;
   if(!run.arrival){
     const list=zones(run.route,m);
     run.arrival={items:0,penalty:0,hold:0,list,zone:list[0]}
   }
   const s=run.arrival,z=s.zone;
   if(!z)return false;
   const left=z.start-run.dist;
   if(left<=250&&!z.warned){
     z.warned=true;message(z.name+' · '+z.instruction,'bonus',1.8)
   }
   if(left>0)return false;
   if(run.dist>=z.end){
     s.missed='Missed '+z.name+'. '+z.instruction+' inside the marked zone.';
     return true
   }
   if(!z.entered){z.entered=true;message(z.instruction,'bonus',1.35)}
   const aligned=!z.side||run.x*z.side>=.35;
   let done=aligned&&(!z.speed||run.v<=z.speed);
   if(z.hold){
     s.hold=aligned&&run.v<=.15?s.hold+dt:0;
     done=s.hold+1e-7>=z.hold
   }
   if(done){
     s.zone=s.list[++s.items];s.hold=0;
     message(z.hold&&!m.campaign?'Passenger aboard':z.name+' clear','bonus',1.35)
   }
   return false
 }
 function issue(run){
   const m=run.mission,s=run.arrival;
   if(m.budget&&!run.series95)return 'Select the saved build in the ₹15 lakh garage.';
   if(s?.missed)return s.missed;
   if((s?.items||0)<m.zones.length)return 'Complete every marked stop.';
   if(m.maxHits!=null&&run.hits>m.maxHits)return m.campaign||m.budget?(m.maxHits?'Only one contact allowed.':'Keep this run contact-free.'):'More than one contact at Silk Board.';
   if(m.redFree&&run.reds)return 'Wait for green at every signal.';
   return ''
 }
 function goal(run){
   const m=run.mission,s=run.arrival,z=s?.zone;
   if(z){
     if(s.hold>0)return 'Hold '+(z.hold-s.hold).toFixed(1)+' s';
     return z.instruction+(run.dist<z.start?' · '+Math.ceil(z.start-run.dist)+' m':'')
   }
   if(m.passes&&run.passes<m.passes)return run.passes+' / '+m.passes+' passes';
   if(m.comfort)return (run.ride?.value??100)+'% · Need '+m.comfort+'%';
   if(m.redFree)return run.reds?'Red light missed':'No reds';
   if(m.maxHits!=null)return run.hits+' / '+m.maxHits+' hits';
   return m.limit?'Finish ≤ '+m.limit:'Finish'
 }
 return {open,shelf,byId,action,prepare,saved,restore,step,zones,issue,goal,jobs}
})();

const findJob=id=>errands.find(m=>m.id===id)||cityStories.byId(id)||(typeof campaign94==='undefined'?undefined:campaign94.byId(id));
const jobForRoute=(id,route)=>{
 const m=findJob(id);return m&&(m.route||m.id)===route?m:undefined
};
function missionOf(r){
 if(!r||r.custom||r.longDrive)return null;
 const m=jobForRoute(prefs.job,r.id);
 return m&&!!r.reverse===!!m.reverse?m:null
}
const missionKm=(m,r)=>r.km+(m.id==='concert'?.35:0);
function openJobs(){
 const best=storage.get('missionTimes',{}),cleared=errands.filter(m=>best[m.id]).length;
 const progress=errands.map(m=>'<i class="'+(best[m.id]?'earned':'')+'"></i>').join('');
 const duel=typeof career!=='undefined'&&career.opponent?.({seconds:1});
 sheet('Story Mode',(typeof career==='undefined'?'':career.banner()+btn('rivals93',duel?'Rival · '+duel.name+' · '+duel.rule:'Choose a time rival'))+(typeof campaign94==='undefined'?'':campaign94.shelf())+cityStories.shelf()+'<p>Start with the Audi A4, Jeep Compass diesel and Škoda Octavia. Complete contracts to buy more with game credits.</p><div class="aux">'+btn('careerGarage','Open Story garage')+btn('market','Used-car market')+'</div>'+'<div class="progressText"><span>City stamps</span><strong>'+cleared+' / '+errands.length+' earned</strong></div><div class="stampProgress" aria-hidden="true">'+progress+'</div>'+
 errands.map((m,i)=>{
  const r=routes.find(r=>r.id===(m.route||m.id));
  const picture=m.photo||{drop:'departures',pickup:'arrivals',sapa:'mysuru',bsf:'court',cooke:'sky0',sol55:'city'}[m.id];
  return (i===3?'<div class="region">Bengaluru missions</div>':'')+
  '<button class="venueCard photoCard tourCard '+picture+'" data-job="'+m.id+'"><span class="venueLine"><b>'+m.name+'</b><em>'+raceTime(m.seconds).slice(0,5)+'</em></span><strong>'+m.venue+'</strong><span>'+(m.reverse?r.stops.at(-1):r.stops[0])+' → '+m.district+' · '+kmLabel(missionKm(m,r))+'</span><small>'+m.story+' '+m.goal+'</small>'+(typeof career==='undefined'?'':'<b class="careerJobPay">+'+career.money(career.payout(m))+' · '+(!career.read().jobs[m.id]?'₹1,000 first-clear bonus':'Replayable')+'</b>')+(best[m.id]?'<b class="missionBest">✓ Stamp earned · '+raceTime(best[m.id])+'</b>':'')+'</button>'
 }).join('')+
 '<p class="note">Choose a mission, then pick your car. Each contact adds 3 seconds. Passing a red light adds 5. Stops and distances are simplified. All events are fictional.</p>'+
 (prefs.job?btn('free','Return to free drive'):'')+btn('close','Back to garage',true))
}
function missionStamps(r,box){
 const best=storage.get('missionTimes',{});
 const won=errands.concat(cityStories.jobs).filter(m=>(m.route||m.id)===r.id&&best[m.id]);
 const line=box.querySelector?.('.mapWords');
 if(!line||!won.length)return;
 const tray=document.createElement('div');tray.className='routeStamps';
 tray.innerHTML=won.map(m=>'<button data-job="'+m.id+'" title="Replay '+m.name+'">✓ '+(m.stamp||m.name)+'</button>').join('');
 line.after(tray)
}
// Keep catalogue indices and shared setup links unchanged. Only the active
// sprint gets the café pickups, home gate or simulated BIEC approach.
function prepareMissionRoute(r){
 const m=missionOf(r);
 cityStories.prepare(m);
 if(!m||(!m.pickups&&!m.hold))return;
 r.stops=r.stops.slice();r.points=r.points.map(p=>p.slice());
 const rename=(i,name)=>{r.stops[i]=name;r.points[i][0]=name};
 if(m.pickups){
   rename(1,'Thom’s Bakery');rename(r.stops.length-2,'Lucid Dreams');
 }else if(m.id==='concert'){
   r.name='NICE Road to BIEC';r.biecApproach=true;
   r.length+=350;r.km=r.length/1000;
   r.marks=r.marks.concat(r.length);r.at=r.marks.map(z=>z/r.length);
   r.stops.push('BIEC parking');r.points.push(['BIEC parking',-12.63,-8.48,'','city']);
   r.finishLabel='PARK LEFT';
 }else if(m.id==='friend'){
   rename(r.stops.length-1,'Gate 2 · Cooke Town');r.finishLabel='GATE 2  →';
 }else r.finishLabel='←  PICKUP';
}
function setJob(id){
 const m=findJob(id);if(!m)return;
 const i=routes.findIndex(r=>r.id===(m.route||m.id));if(i<0)return;
 Object.assign(prefs,{job:id,reverse:!!m.reverse,longDrive:false,section:null});
 if(m.special&&typeof document!=='undefined'){
   const screen=$('#welcome');if(screen)screen.hidden=true;
   const home=$('#home');if(home)home.hidden=false
 }
 if(!m.special&&['empty','light','jam'].includes(prefs.density))prefs.density='live';
 if(typeof career!=='undefined')career.setBrowse(true);storage.set('prefs',prefs);dismiss();showRoute(i)
}
function jobClock(){
 return g.time+g.reds*5+g.hits*3+(g.arrival?.penalty||0)
}
// Passenger comfort uses elapsed simulation time. One continuous braking
// or skid event must not charge once per frame. Smooth distance restores it.
function monitorRide(g,dt,progress){
 const ride=g.ride??={value:100,hits:0,rough:0,stable:0,latched:false,recovery:0};
 const impact=g.hits>ride.hits;
 const skid=g.v>65&&g.slip>.32;
 const abrupt=g.brake&&g.v>50&&g.longG<-.84;
 let reason='';
 if(impact){
   ride.value-=8*(g.hits-ride.hits);ride.hits=g.hits;reason='Contact  −8%';ride.latched=true
 }
 if(abrupt||skid||impact){
   ride.rough+=dt;ride.stable=0;ride.recovery=0;
   if(ride.rough>=.50&&!ride.latched){
     ride.value-=4;ride.latched=true;reason=skid?'Skid  −4%':'Hard braking  −4%'
   }
 }else{
   ride.stable+=dt;
   if(ride.stable>.12)ride.rough=0;
   if(ride.stable>.65)ride.latched=false;
   if(ride.stable>2&&ride.value<100){
     ride.recovery+=progress;
     if(ride.recovery>=300){ride.value++;ride.recovery-=300}
   }
 }
 ride.value=Math.max(0,ride.value);
 if(reason)message(reason,'hit',1.1)
}
// Distances are measured in game metres. A stop must be continuous in
// simulation time. The pause menu, frame rate and button repeats cannot
// advance a pickup. Total comfort still comes from the passenger model.
function nextZone(g,state){
 const r=g.route;
 if(g.mission.pickups){
   if(state.items===2)return null;
   const i=state.items?r.stops.length-2:1;
   return {start:r.marks[i]-48,end:r.marks[i]+44,side:0,name:r.stops[i]}
 }
 return {start:r.length-65,end:r.length,side:g.mission.side,name:g.mission.side>0?'Gate 2':'Left bay'}
}
function missionStep(g,dt,prev){
 const m=g.mission;
 if(m.special)return cityStories.step(g,dt);
 if(!m.hold&&!m.pickups)return false;
 if(!g.arrival){
   g.arrival={items:0,hold:0,penalty:0,spills:0};
   g.arrival.zone=nextZone(g,g.arrival)
 }
 const s=g.arrival,z=s.zone;
 if(m.id==='concert'){
   const exit=g.route.length-350;
   if(!s.approach&&g.dist>=exit-190){
     s.approach=true;message('BIEC exit · Keep left','bonus',1.7)
   }
   if(prev<exit&&g.dist>=exit){
     s.queue=g.x>=0;
     if(s.queue)s.penalty+=8;
     message(s.queue?'Queue  +8 s · Park left':'BIEC · Left parking',s.queue?'hit':'bonus',1.7)
   }
 }
 if(m.pickups&&s.items===2){
   const impact=g.hits>s.hits;
   s.hits=g.hits;
   const abrupt=g.brake&&g.longG<-.82&&g.v>40;
   s.rough=abrupt?s.rough+dt:0;
   if((impact||s.rough>=.27)&&!s.spilling){
     s.spills++;s.penalty+=4;s.spilling=true;
     message('Coffee spill  +4 s','hit',1.25)
   }
   if(!g.brake&&!impact)s.spilling=false
 }
 if(!z)return false;
 const before=z.start-g.dist;
 if(before<185&&!z.warned){
   z.warned=true;
   message(m.pickups?z.name+' · Slow to 30':m.id==='friend'?'Gate 2 · Keep right':m.id==='bar'?'Phone light · Left bay':'Parking · Keep left','bonus',1.55)
 }
 if(before>0)return false;
 if(g.dist>=z.end){
   s.missed=m.pickups?'Missed '+z.name+'. Slow to 30 km/h inside the marked zone.':'Passed the bay. Stop in the '+(z.side>0?'right':'left')+' lane before the line.';
   return true
 }
 if(!z.entered){
   z.entered=true;
   message(m.pickups?'Pickup zone · 30 km/h':(z.side>0?'Stop right':'Stop left')+' · Hold '+m.hold+' s','bonus',1.3)
 }
 if(m.pickups){
   if(g.v<=30){
     s.items++;s.hits=g.hits;s.rough=0;
     message(s.items===1?'Pastries collected':'Coffee onboard · Brake gently','bonus',1.65);
     s.zone=nextZone(g,s)
   }
 }else{
   const aligned=g.x*z.side>=.35;
   s.hold=aligned&&g.v<=.15?s.hold+dt:0;
   if(s.hold+1e-7>=m.hold){
     s.parked=true;
     return true
   }
 }
 return false
}
// The same world-space bounds drive both parking paint and stop detection.
function missionRoadPaint(g,a,b,seq){
 const z=g.arrival.zone;
 if(!z||a.z<z.start||a.z>=z.end)return;
 const l=z.side>0?.20:-3.38,r=z.side<0?-.20:3.38;
 const edge=z.side?'#cdff5a':'#ffe195';
 strip(a,b,l,r,z.side?'#abef3828':'#febe442b');
 strip(a,b,l,l+.11,edge);strip(a,b,r-.11,r,edge);
 if(a.z<z.start+2||b.z>=z.end)strip(a,b,l,r,edge);
 else if(seq%3===0){strip(a,b,l,l+.4,edge);strip(a,b,r-.4,r,edge)}
}
function jobGoal(g){
 const m=g.mission;
 if(m.special)return cityStories.goal(g);
 const s=g.arrival,z=s?.zone;
 if(z&&g.dist>=z.start-185){
   if(g.dist<z.start)return (m.pickups?'30 km/h':z.side>0?'Right':'Left')+' · '+Math.ceil(z.start-g.dist)+' m';
   if(m.pickups)return 'Slow to 30';
   if(s.hold>0)return 'Hold '+Math.max(0,m.hold-s.hold).toFixed(1)+' s';
   return z.side>0?'Stop right':'Stop left'
 }
 if(m.pickups)return s?.items===2?(s.spills?'Spills · '+s.spills:'No spills'):(s?.items||0)+' / 2 pickups';
 if(m.id==='concert')return s?.approach?'Keep left':'Exit left';
 if(m.id==='bar')return 'Stop left · 2 s';
 if(m.id==='cooke')return g.hits+' / 2 contacts';
 if(m.passes)return Math.min(m.passes,g.passes)+' / '+m.passes+' passes';
 if(m.comfort)return (g.ride?.value??100)+'% · Need '+m.comfort+'%';
 return m.brief
}
function missionHUD(){
 const m=g.mission;
 if(!m)return;
 const left=m.seconds-jobClock();
 const badge=$('#position');badge.hidden=false;
 badge.classList.toggle('leading',left>15&&(!m.comfort||g.ride?.value>=m.comfort));
 $('#position strong').textContent=left<=0?'Time up':raceTime(left).slice(0,5);
 $('#position span').textContent=g.clock93?g.clock93.name+' · '+(g.clock93.seconds-jobClock()).toFixed(1)+' s':m.name;
 $('#position b').textContent=jobGoal(g);
 if(m.limit&&g.route.length-g.dist<255&&!g.curbCue&&g.v>m.limit){
    g.curbCue=true;message('Brake · '+m.limit+' km/h','bonus',1.5)
 }
}
function finishMission(){
 const m=g.mission,t=jobClock(),best=storage.get('missionTimes',{});
 const trip=g.arrival;
 const missed=m.special?cityStories.issue(g):trip?.missed||(m.pickups&&trip?.items!==2?'Collect both orders':m.hold&&!trip?.parked?'Stop inside the marked bay':'');
 const issue=t>m.seconds?'Over time by '+(t-m.seconds).toFixed(1)+' s':missed?missed:m.limit&&g.v>m.limit?'Arrival speed exceeded '+m.limit+' km/h':m.comfort&&(g.ride?.value??100)<m.comfort?'You needed '+m.comfort+'% comfort':m.id==='cooke'&&g.hits>2?'Too many contacts':m.passes&&g.passes<m.passes?'You needed '+m.passes+' clean passes':'';
 const earned=!issue&&!best[m.id];
 if(!issue){
   best[m.id]=Math.min(t,best[m.id]||Infinity);storage.set('missionTimes',best);
   if(typeof rushRadio!=='undefined'&&(earned||m.id==='concert'))rushRadio.stinger?.(m.id==='concert'?'concert':'stamp')
 }
 const extras=trip?.penalty?' · '+(m.pickups?'Spills':'Queue')+' +'+trip.penalty+' s':'';
 sheet(issue?'Try again':m.win||'Delivered!', '<div class="region">'+m.name+' · '+m.venue+'</div><div class="bigtime">'+raceTime(t)+'</div>'+
  '<p>'+(issue||'On time · '+(m.seconds-t).toFixed(1)+' seconds to spare')+'</p>'+
  (typeof career==='undefined'?'':career.award(g,m,!issue))+(earned?'<span class="missionStamp">✓ New stamp · '+(m.stamp||m.name)+'</span>':'')+
  (!issue&&m.pickups&&!trip?.spills?'<span class="missionStamp">Perfect delivery</span>':'')+
  (!issue&&m.id==='concert'&&!g.hits&&!g.reds&&!trip?.queue?'<span class="missionStamp">Clean arrival</span>':'')+
  (typeof timeLog==='undefined'?'':timeLog.result(g,t,!issue))+
  '<p class="note">Driving '+raceTime(g.time)+' · Contacts +'+g.hits*3+' s · Signals +'+g.reds*5+' s'+extras+'</p>'+
  '<div class="resultRow"><span>Arrival<strong>'+Math.round(g.v)+' km/h</strong></span><span>Passes<strong>'+g.passes+'</strong></span><span>Contacts<strong>'+g.hits+'</strong></span></div>'+
  (m.comfort?'<p>Passenger comfort · '+(g.ride?.value??100)+'% / '+m.comfort+'% needed</p>':'')+
  surfaceResult()+btn('start','Run again',true)+(typeof pitStop==='undefined'?'':btn('darshini','Darshini · Coffee &amp; times'))+(m.budget?btn('resume95','Continue budget series'):m.campaign?btn('continue94','Continue district'):m.special?btn('nextStory','More city stories'):btn('otherJobs','Continue story'))+btn('share','Copy mission link')+btn('quit','Back to garage'),false)
}
function annotateJobRoute(r){
 const m=missionOf(r);
 $('#jobStart').hidden=!m;
 $('#home').classList.toggle('onJob',!!m);
 if(!m)return;
 const duel=typeof career!=='undefined'&&career.opponent?.(m);
 $('#jobStart').textContent=m.name+' · '+raceTime(m.seconds).slice(0,5)+' · '+m.brief+(duel?' · '+duel.name+' '+duel.seconds+' s · '+duel.rule:'');
 $('#raceoptions .primary').innerHTML=icon('flag')+'Start mission';
 $('#route .routeText strong').textContent=m.venue;
 $('#route .routeText small').textContent=kmLabel(missionKm(m,r))+' · '+raceTime(m.seconds).slice(0,5)+' target'
}
function clearJob(){
 prefs.job=null;if(typeof career!=='undefined')career.setBrowse(false);storage.set('prefs',prefs);dismiss();showRoute(ri)
}

// Roadside clues use local artwork on the same scene list as the traffic.
// Cache the two phone-light frames instead of uploading a texture each tick.
const missionSigns=(()=>{
 const art=new Map();
 function board(title,sub,accent){
   return makeTile(460,386,c=>{
     for(const x of [63,378]){
       c.fillStyle='#384044';c.fillRect(x,86,17,300);c.fillStyle='#8b938d';c.fillRect(x,86,5,300);
       c.fillStyle='#191f2c';c.fillRect(x-10,351,37,35)
     }
     c.fillStyle='#10181e';c.fillRect(0,8,460,202);
     c.fillStyle=accent;c.fillRect(0,154,460,49);c.fillRect(0,2,460,7);
     c.strokeStyle='#f7f3df';c.lineWidth=2;c.strokeRect(8,17,444,129);
     c.textAlign='center';c.fillStyle='#fff8e4';
     c.font='bold 77px Cond,Arial';c.fillText(title,230,107,421);
     c.fillStyle='#10181e';c.font='bold 33px Body,Arial';c.fillText(sub,230,192,440)
   })
 }
 function phone(lit){
   return makeTile(180,252,c=>{
     const stroke=(color,w,...pts)=>{
       c.beginPath();c.lineCap='round';c.strokeStyle=color;c.lineWidth=w;c.moveTo(pts[0],pts[1]);
       for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
     };
     stroke('#282e45',18,64,133,58,230);stroke('#192239',18,77,133,89,229);
     for(const offset of [0,30])stroke('#e7e1d4',11,53+offset,238,66+offset,238);
     c.fillStyle='#bd7f55';c.beginPath();c.ellipse(69,57,16,22,0,0,Math.PI*2);c.fill();
     stroke('#20181a',12,54,55,57,39,75,36,85,48);
     stroke('#b77853',10,48,99,40,122,44,146);stroke('#bf8054',10,87,97,107,106,124,59);
     stroke('#dfad47',18,55,89,47,106);stroke('#cd8833',18,84,90,99,100);
     stroke('#e0a13e',43,69,101,69,121);stroke('#f1c166',3,65,80,68,138);
     c.fillStyle='#1c253d';c.fillRect(117,39,17,30);c.fillStyle=lit?'#fff':'#55bacc';c.fillRect(119,42,13,23);
     if(lit){
       const glow=c.createRadialGradient(126,49,3,126,49,47);
       glow.addColorStop(0,'#fff');glow.addColorStop(.2,'#d6ffffda');glow.addColorStop(1,'#56eaff00');
       c.fillStyle=glow;c.fillRect(78,2,97,95)
     }
   })
 }
 return function(g,items,near,far){
   const m=g.mission;
   if(!m.special&&!m.pickups&&!m.hold)return;
   const end=g.route.length,R=g.half;
   function add(z,x,w,title,sub,lamp=false){
     if(z<=near||z>=far)return;
     const key=lamp?'phone-'+title:title+'|'+sub;
     if(!art.has(key))art.set(key,lamp?phone(title):board(title,sub,m.pickups?'#ffca6b':'#c7fa53'));
     items.push({z,x,w,road:true,rise:.15,art:art.get(key)})
   }
   if(m.special){
     for(const z of g.arrival?.list||[]){
       const side=z.side||-1;
       add(z.start,side*(R+2.1),4,z.name.toUpperCase(),z.instruction.toUpperCase());
       add(z.start-120,side*(R+2.1),4,z.name.toUpperCase(),'120 M · '+z.instruction.toUpperCase());
       if(z.hold)add(z.start+50,side*(R+1.1),1.52,Math.cos(g.time*5)>.1,'',true)
     }
   }else if(m.pickups){
     add(g.route.marks[1]-38,-R-1.96,3.8,'THOM’S','PASTRIES   /   30 km/h');
     add(g.route.marks.at(-2)-38,-R-1.96,3.8,'LUCID DREAMS','COFFEE   /   30 km/h')
   }else if(m.id==='concert'){
     add(end-396,-R-2.23,4.4,'BIEC','LEFT    /    FAST ENTRY');
     add(end-56,-R-1.91,3.7,'FIRST SONG','PARK LEFT   /   1 s')
   }else if(m.id==='friend'){
     add(end-88,-R-1.9,3.7,'GATE 1','VISITORS');
     add(end-55,R+1.91,3.7,'GATE 2','STOP RIGHT   /   1 s')
   }else{
     add(end-58,-R-1.91,3.7,'PICKUP','STOP LEFT   /   2 s');
     add(end-36,-R-.94,1.52,Math.cos(g.time*5)>.1,'',true)
   }
 }
})();
