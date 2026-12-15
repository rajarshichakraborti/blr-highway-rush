'use strict';
const errands=[
 {id:'bsf',name:'Guest list',venue:'Bar Spirit Forward',district:'Lavelle Road',seconds:96,story:'Pick up the guest list in Cooke Town and deliver it to the host at BSF.',goal:'Beat the clock. Cross the last line at 60 km/h or less.',link:'https://barspiritforward.com/'},
 {id:'cooke',name:'Vinyl express',venue:'The Reservoire',district:'Koramangala 5th Block',seconds:139,story:'The DJ left the record case in Cooke Town. Get it to the booth before the first set.',goal:'Make it on time with no more than two contacts.',link:'https://www.thereservoire.com/'},
 {id:'sol55',name:'Opening set',venue:'SOL55',district:'Koramangala 4th Block',seconds:110,story:'Carry the replacement mixer from Indiranagar across Domlur Flyover to SOL55.',goal:'Beat the timer and make five clean overtakes.',link:'https://unsobered.com/cocktail-bars-you-must-visit-in-bengaluru'}
];
const missionOf=r=>r&&!r.custom&&!r.longDrive&&r.id===prefs.job?errands.find(m=>m.id===r.id):null;
function openJobs(){
 const best=storage.get('missionTimes',{}),cleared=errands.filter(m=>best[m.id]).length;
 sheet('City missions','<div class="progressText"><span>Bengaluru · Venue runs</span><strong>'+cleared+' / 3 cleared</strong></div>'+
 errands.map((m,i)=>{
  const r=routes.find(r=>r.id===m.id);
  return '<button class="venueCard v'+i+'" data-job="'+m.id+'"><span class="venueLine"><b>'+m.name+'</b><em>'+raceTime(m.seconds).slice(0,5)+'</em></span><strong>'+m.venue+'</strong><span>'+r.stops[0]+' → '+m.district+' · '+kmLabel(r.km)+'</span><small>'+m.story+' '+m.goal+'</small>'+(best[m.id]?'<b class="missionBest">Best time · '+raceTime(best[m.id])+'</b>':'')+'</button>'
 }).join('')+
 '<p class="note">Choose a mission, then pick your car. Each contact adds 3 seconds. Passing a red light adds 5. The venues are real and the missions are fictional.</p>'+
 (prefs.job?btn('free','Return to free drive'):'')+btn('close','Back to garage',true))
}
function setJob(id){
 const i=routes.findIndex(r=>r.id===id);
 if(i<0||!errands.some(m=>m.id===id))return;
 Object.assign(prefs,{job:id,reverse:false,longDrive:false,section:null});
 if(['empty','light','jam'].includes(prefs.density))prefs.density='live';
 storage.set('prefs',prefs);dismiss();showRoute(i)
}
function jobClock(){
 return g.time+g.reds*5+g.hits*3
}
function jobGoal(g){
 const m=g.mission;
 if(m.id==='cooke')return g.hits+' / 2 contacts';
 if(m.id==='sol55')return Math.min(5,g.passes)+' / 5 passes';
 return 'Finish ≤ 60 km/h'
}
function missionHUD(){
 const m=g.mission;
 if(!m)return;
 const left=m.seconds-jobClock();
 const badge=$('#position');badge.hidden=false;
 badge.classList.toggle('leading',left>15);
 $('#position strong').textContent=left<=0?'Time up':raceTime(left).slice(0,5);
 $('#position span').textContent=m.name;
 $('#position b').textContent=jobGoal(g);
 if(m.id==='bsf'&&g.route.length-g.dist<205&&!g.curbCue&&g.v>60){
    g.curbCue=true;message('Brake · 60 km/h','bonus',1.5)
 }
}
function finishMission(){
 const m=g.mission,t=jobClock(),best=storage.get('missionTimes',{});
 const issue=t>m.seconds?'Over time by '+(t-m.seconds).toFixed(1)+' s':m.id==='bsf'&&g.v>60?'Arrival speed exceeded 60 km/h':m.id==='cooke'&&g.hits>2?'Too many contacts':m.id==='sol55'&&g.passes<5?'You needed five clean passes':'';
 if(!issue){best[m.id]=Math.min(t,best[m.id]||Infinity);storage.set('missionTimes',best)}
 sheet(issue?'Try again':'Delivered!', '<div class="region">'+m.name+' · '+m.venue+'</div><div class="bigtime">'+raceTime(t)+'</div>'+
  '<p>'+(issue||'On time · '+(m.seconds-t).toFixed(1)+' seconds to spare')+'</p>'+
  '<p class="note">Driving '+raceTime(g.time)+' · Contacts +'+g.hits*3+' s · Signals +'+g.reds*5+' s</p>'+
  '<div class="resultRow"><span>Arrival<strong>'+Math.round(g.v)+' km/h</strong></span><span>Passes<strong>'+g.passes+'</strong></span><span>Contacts<strong>'+g.hits+'</strong></span></div>'+
  surfaceResult()+btn('start','Run again',true)+btn('otherJobs','More missions')+btn('share','Copy mission link')+btn('quit','Back to garage'),false)
}
function annotateJobRoute(r){
 const m=missionOf(r);
 $('#jobStart').hidden=!m;
 $('#home').classList.toggle('onJob',!!m);
 if(!m)return;
 $('#jobStart').textContent=m.name+' · '+raceTime(m.seconds).slice(0,5)+' · '+(m.id==='bsf'?'Finish at 60 km/h or less':m.id==='cooke'?'Max 2 contacts':'5 clean overtakes');
 $('#raceoptions .primary').innerHTML=icon('flag')+'Start mission';
 $('#route .routeText strong').textContent=m.venue;
 $('#route .routeText small').textContent=kmLabel(r.km)+' · '+raceTime(m.seconds).slice(0,5)+' target'
}
function clearJob(){
 prefs.job=null;storage.set('prefs',prefs);dismiss();showRoute(ri)
}
