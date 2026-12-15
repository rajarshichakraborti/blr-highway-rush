'use strict';
const errands=[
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
const jobForRoute=(id,route)=>errands.find(m=>m.id===id&&(m.route||m.id)===route);
function missionOf(r){
 if(!r||r.custom||r.longDrive)return null;
 const m=jobForRoute(prefs.job,r.id);
 return m&&!!r.reverse===!!m.reverse?m:null
}
function openJobs(){
 const best=storage.get('missionTimes',{}),cleared=errands.filter(m=>best[m.id]).length;
 sheet('Missions','<div class="progressText"><span>Choose a challenge</span><strong>'+cleared+' / '+errands.length+' cleared</strong></div>'+
 errands.map((m,i)=>{
  const r=routes.find(r=>r.id===(m.route||m.id));
  const picture={drop:'departures',pickup:'arrivals',sapa:'mysuru'}[m.id];
  return '<button class="venueCard v'+i%3+(picture?' photoCard '+picture:'')+'" data-job="'+m.id+'"><span class="venueLine"><b>'+m.name+'</b><em>'+raceTime(m.seconds).slice(0,5)+'</em></span><strong>'+m.venue+'</strong><span>'+(m.reverse?r.stops.at(-1):r.stops[0])+' → '+m.district+' · '+kmLabel(r.km)+'</span><small>'+m.story+' '+m.goal+'</small>'+(best[m.id]?'<b class="missionBest">Best time · '+raceTime(best[m.id])+'</b>':'')+'</button>'
 }).join('')+
 '<p class="note">Choose a mission, then pick your car. Each contact adds 3 seconds. Passing a red light adds 5. The venues are real and the missions are fictional.</p>'+
 (prefs.job?btn('free','Return to free drive'):'')+btn('close','Back to garage',true))
}
function setJob(id){
 const m=errands.find(m=>m.id===id);if(!m)return;
 const i=routes.findIndex(r=>r.id===(m.route||m.id));if(i<0)return;
 Object.assign(prefs,{job:id,reverse:!!m.reverse,longDrive:false,section:null});
 if(['empty','light','jam'].includes(prefs.density))prefs.density='live';
 storage.set('prefs',prefs);dismiss();showRoute(i)
}
function jobClock(){
 return g.time+g.reds*5+g.hits*3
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
function jobGoal(g){
 const m=g.mission;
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
 $('#position span').textContent=m.name;
 $('#position b').textContent=jobGoal(g);
 if(m.limit&&g.route.length-g.dist<255&&!g.curbCue&&g.v>m.limit){
    g.curbCue=true;message('Brake · '+m.limit+' km/h','bonus',1.5)
 }
}
function finishMission(){
 const m=g.mission,t=jobClock(),best=storage.get('missionTimes',{});
 const issue=t>m.seconds?'Over time by '+(t-m.seconds).toFixed(1)+' s':m.limit&&g.v>m.limit?'Arrival speed exceeded '+m.limit+' km/h':m.comfort&&(g.ride?.value??100)<m.comfort?'You needed '+m.comfort+'% comfort':m.id==='cooke'&&g.hits>2?'Too many contacts':m.passes&&g.passes<m.passes?'You needed '+m.passes+' clean passes':'';
 if(!issue){best[m.id]=Math.min(t,best[m.id]||Infinity);storage.set('missionTimes',best)}
 sheet(issue?'Try again':m.win||'Delivered!', '<div class="region">'+m.name+' · '+m.venue+'</div><div class="bigtime">'+raceTime(t)+'</div>'+
  '<p>'+(issue||'On time · '+(m.seconds-t).toFixed(1)+' seconds to spare')+'</p>'+
  '<p class="note">Driving '+raceTime(g.time)+' · Contacts +'+g.hits*3+' s · Signals +'+g.reds*5+' s</p>'+
  '<div class="resultRow"><span>Arrival<strong>'+Math.round(g.v)+' km/h</strong></span><span>Passes<strong>'+g.passes+'</strong></span><span>Contacts<strong>'+g.hits+'</strong></span></div>'+
  (m.comfort?'<p>Passenger comfort · '+(g.ride?.value??100)+'% / '+m.comfort+'% needed</p>':'')+
  surfaceResult()+btn('start','Run again',true)+btn('otherJobs','More missions')+btn('share','Copy mission link')+btn('quit','Back to garage'),false)
}
function annotateJobRoute(r){
 const m=missionOf(r);
 $('#jobStart').hidden=!m;
 $('#home').classList.toggle('onJob',!!m);
 if(!m)return;
 $('#jobStart').textContent=m.name+' · '+raceTime(m.seconds).slice(0,5)+' · '+m.brief;
 $('#raceoptions .primary').innerHTML=icon('flag')+'Start mission';
 $('#route .routeText strong').textContent=m.venue;
 $('#route .routeText small').textContent=kmLabel(r.km)+' · '+raceTime(m.seconds).slice(0,5)+' target'
}
function clearJob(){
 prefs.job=null;storage.set('prefs',prefs);dismiss();showRoute(ri)
}
