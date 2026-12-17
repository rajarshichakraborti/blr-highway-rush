'use strict';
// Seed the course, never the frame. A replay, rematch and resumed trip get the
// same patches. Arcade points stay separate from the timed classification.
function surfacePlan(g,saved){
 const r=g.route,rand=generator(91327*r.i+71*r.from+2026);
 g.works=[];g.holes=[];g.rough=false;g.bump=0;
 g.dodges=saved?.dodges||0;g.potholes=saved?.potholes||0;
 g.lateAmbers=saved?.lateAmbers||0;g.unstaffedReds=saved?.unstaffedReds||0;
 const city=r.urban||r.theme==='local',space=city?435:r.theme==='country'?1560:905;
 for(let z=city?334:615;z<r.length-147;z+=Math.floor((city?1510:2450)+rand()*880)){
   let start=z,clash;
   do{
     clash=r.marks.find(m=>m>start-70&&m<start+145);
     if(clash!==undefined)start=clash+89;
   }while(clash!==undefined);
   if(start<r.length-150)g.works.push({start,end:start+86,side:r.id==='hosur'?-1:rand()>.5?1:-1})
 }
 for(let z=city?165:369;z<r.length-60;z+=Math.floor(space*(.78+rand()*.48))){
   if(r.marks.some(m=>Math.abs(m-z)<84)||g.works.some(a=>z>a.start-100&&z<a.end+64))continue;
   const lane=Math.floor(rand()*r.lanes);
   const x=(lane-(r.lanes-1)*.5)*3.65+(rand()-.5)*.4;
   g.holes.push({z,x,lane,hole:true,seed:Math.floor(rand()*1000)})
 }
 g.hpIndex=g.holes.findIndex(p=>p.z>g.dist);if(g.hpIndex<0)g.hpIndex=g.holes.length;
 g.workIndex=g.works.findIndex(w=>w.end>g.dist);if(g.workIndex<0)g.workIndex=g.works.length;
 planChallans(g,saved)
}
// Fictional arcade fines. No connection to real enforcement, payments,
// location data, ranking, the race timer or the points tally.
const ticketTypes={
 red:['Staffed red light',500],speed:['Speeding',1000],
 repeat:['Repeat speeding',1500],pedestrian:['Pedestrian contact',2000]
};
const rupees=n=>'₹'+n.toLocaleString('en-IN');
function planChallans(g,saved){
 g.challans={};g.challanNotice=null;g.speedChecks=[];g.checkIndex=0;
 if(g.daily)return;
 for(const key of Object.keys(ticketTypes)){
   const n=saved?.challans?.[key];
   g.challans[key]=Number.isSafeInteger(n)&&n>0?n:0
 }
 const r=g.route;
 const limit=(r.urban||r.theme==='local')?80:r.theme==='country'||r.deck?120:100;
 // Keep the sign clear of road works, junctions and pothole warnings.
 for(let z=480;z<r.length-90;z+=r.theme==='country'?1850:1150){
   while(z<r.length-90&&(r.marks.some(m=>Math.abs(m-z)<65)||
     g.works.some(w=>z>=w.start-60&&z<=w.end+60)||
     g.holes.some(p=>Math.abs(p.z-z)<65)))z+=25;
   if(z<r.length-90&&z>g.dist)g.speedChecks.push({z,limit,speedCheck:true,x:0})
 }
}
function issueChallan(g,kind){
 if(g.daily||!g.challans||!Object.hasOwn(ticketTypes,kind))return;
 if(kind==='speed'&&g.challans.speed)kind='repeat';
 g.challans[kind]++;
 const label=kind==='red'?'Signal':kind==='pedestrian'?'Crossing':'Speed';
 g.challanNotice={text:label+' challan · '+rupees(ticketTypes[kind][1]),until:g.time+2.4}
}
function ticketBill(g){
 if(g.daily||!g.challans)return '';
 let total=0;
 const lines=[];
 for(const [kind,[label,rate]] of Object.entries(ticketTypes)){
   const count=g.challans[kind];
   if(!count)continue;
   total+=count*rate;
   lines.push(label+' × '+count+' · '+rupees(count*rate))
 }
 return total?'<p class="note roadResult"><b>Game challans · '+rupees(total)+'</b><br>'+
   lines.join('<br>')+'<br>Fictional fines only. No extra time or points penalty.</p>':''
}
function speedCheckItems(g,near,far,items){
 const check=g.speedChecks?.[g.checkIndex];
 if(check&&check.z>near&&check.z<far)items.push(check)
}
function speedCheckArt(g,check,p,c=ctx){
 for(const side of [-1,1]){
   c.save();c.translate(p.x+side*(g.half+.68)*p.u,p.y);c.scale(p.u/100,p.u/100);
   c.fillStyle='#626b74';c.fillRect(-5.5,-298,11,298);
   c.fillStyle='#fff';c.strokeStyle='#dd2f39';c.lineWidth=12;
   c.beginPath();c.arc(0,-304,62,0,Math.PI*2);c.fill();c.stroke();
   c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#111726';c.font='700 51px Cond, sans-serif';c.fillText(check.limit,0,-300,94);
   c.fillStyle='#ffcf48';c.fillRect(-75,-228,150,47);
   c.fillStyle='#0e1221';c.font='700 32px Cond, sans-serif';c.fillText('CHECK',0,-203,136);
   c.restore()
 }
}
const portraitHUD=typeof matchMedia==='function'?matchMedia('(max-aspect-ratio:1/1)'):null;
function challanHUD(g){
 const check=g.speedChecks?.[g.checkIndex],left=check?Math.ceil(check.z-g.dist):Infinity;
 const ticket=g.challanNotice?.until>g.time;
 const active=ticket||(left>0&&left<=360);
 // Attach to the speedometer so the sign never hides a signal or bend cue.
 let badge=$('#challanTag');
 if(!badge&&active){
   badge=document.createElement('span');badge.id='challanTag';$('#rush').append(badge);
   badge.style.cssText='position:absolute;right:0;pointer-events:none;text-shadow:none;font:700 clamp(12px,1vw,16px)/1.15 Cond,Arial,sans-serif;padding:.38em .58em;border-radius:5px';
 }
 if(!badge)return;
 badge.hidden=!active;if(!active)return;
 const portrait=portraitHUD?.matches;
 const fast=ticket||Math.round(g.v)>check.limit;
 const text=ticket?g.challanNotice.text:'Check '+check.limit+' km/h · '+left+' m';
 if(badge.style){
   badge.style.bottom=portrait?'auto':'calc(100% + 5px)';
   badge.style.top=portrait?'calc(100% + 4px)':'auto';
   badge.style.color=fast?'#fff':'#111927';
   badge.style.background=ticket?'#ac2633':fast?'#bd391e':'#ffda68';
 }
 if(badge.textContent!==text)badge.textContent=text;
 return portrait
}
// The crew leaves a graded path on the far side. Only casual traffic
// uses the detour. Standard event and multiplayer surface timings stay fixed.
function detourWidth(g,w){
 if(!g.trafficFlow?.casual||g.route.lanes<2)return 0;
 const boundary=(g.route.lanes-2)*1.825;
 return clamp(.5+(boundary-g.x*w.side)/Math.max(.6,g.car.width),0,1)
}
function worksAdvice(g,w){
 const label=w.side<0?'Keep right':'Keep left';
 const ahead=g.dist<w.start,remaining=Math.ceil((ahead?w.start:w.end)-g.dist);
 if(!g.trafficFlow?.casual||g.route.lanes<2)return ahead?'Roadworks · '+remaining+' m':'Rough road · Low grip';
 if(detourWidth(g,w)>.96)return ahead?'Works · '+remaining+' m':'Detour · '+remaining+' m';
 // Don't recommend a lane change into approaching traffic. Include the
 // adjacent car's one-second projection as well as its current position.
 const blocked=t=>{
   if(!t||t.hidden||t.ghost||t.finishTime||!Number.isFinite(t.z)||Math.abs(t.x-g.x)>5.6||
      w.side*(t.x-g.x)>-1.25)return false;
   const gap=t.z-g.dist,soon=gap+(t.speed??(t.v||0)/3.6)-g.v/3.6;
   return Math.min(gap,soon)<12&&Math.max(gap,soon)>-10
 };
 if(g.traffic?.some(blocked)||blocked(g.rival)||g.extraRivals?.some(blocked))return 'Works · Wait for gap';
 return (ahead?'Works · ':'')+label+' · '+remaining+' m'
}
function surfaceTick(g,prev,dt){
 const check=g.speedChecks?.[g.checkIndex];
 if(check&&g.dist>=check.z){
   g.checkIndex++;
   if(prev<check.z&&Math.round(g.v)>check.limit)issueChallan(g,'speed')
 }
 const work=g.works[g.workIndex];
 if(work&&g.dist>=work.end)g.workIndex++;
 g.rough=!!work&&g.dist>=work.start&&g.dist<work.end;
 g.bump=Math.max(0,g.bump-dt*2.4);
 if(g.rough){
   const drag=1-.79*detourWidth(g,work);
   g.v=Math.max(0,g.v-dt*drag*(Math.max(0,g.v-73)*.19+g.v*.024));
   g.bump=Math.max(g.bump,drag*Math.min(.32,g.v/440))
 }
 const p=g.holes[g.hpIndex];
 if(!p||g.dist<p.z)return;
 g.hpIndex++;
 if(prev>=p.z)return;
 if(Math.abs(g.x-p.x)<g.car.width*.5+.34){
   g.potholes++;g.bump=1;
   g.v*=g.v>95?.81:.91;g.vx+=Math.sign(g.x-p.x)*Math.min(1.8,g.v/94);
   g.charge=Math.max(0,g.charge-.07);
   message('Pothole','hit',.58);sound.tick(86,.18,'triangle',.4,34)
 }else{
   g.dodges++;message('Pothole dodged  +25 pts','bonus',.75)
 }
}
// Reuse the road cue, yielding to nearer hazards and the signal HUD.
function incidentAdvice(g){
 const f=g.trafficFlow;
 if(!f?.casual||!f.street)return '';
 for(const t of g.traffic||[]){
   const gap=t.z-g.dist;
   if(gap<-.5||gap>73||t.hidden||t.ghost||!(t.incidentUntil>f.time))continue;
   const lane=t.x<-1?'left':t.x>1?'right':'centre';
   return gap<9?'Crash · Give space':'Crash '+lane+' · '+Math.ceil(gap)+' m'
 }
 return ''
}
function surfaceHUD(g){
 const w=g.works[g.workIndex],p=g.holes[g.hpIndex],cue=$('#damageCue');
 let msg='';
 if(w&&g.dist>w.start-Math.max(145,Math.min(235,g.v*.94))&&g.dist<w.end)msg=worksAdvice(g,w);
 if(p&&p.z-g.dist<125)msg='Pothole '+(p.lane===0?'left':p.lane===g.route.lanes-1?'right':'centre')+' · '+Math.ceil(p.z-g.dist)+' m';
 if(!msg)msg=incidentAdvice(g);
 cue.hidden=!msg||!$('#signalCue').hidden||!$('#gripCue').hidden;
 if(cue.textContent!==msg)cue.textContent=msg
 const total=$('#potholePoints'),points=gamePoints(g);
 total.hidden=points===0;total.textContent=points+' pts';
 const offset=challanHUD(g);
 if(total.style)total.style.right=offset?'148px':''
}
function gamePoints(g){
 return (g.dodges||0)*25+(g.lateAmbers||0)*50+(g.unstaffedReds||0)*15+(g.multi?(g.passes||0)*10:0)
}
function surfaceResult(){
 const rows=[];
 if(g.dodges||g.potholes)rows.push('Potholes · '+g.dodges+' avoided · '+g.potholes+' hit');
 if(g.lateAmbers)rows.push('Last-second amber · '+g.lateAmbers+' × 50');
 if(g.unstaffedReds)rows.push('Red without a cop · '+g.unstaffedReds+' × 15');
 if(g.multi&&g.passes)rows.push('Clean overtakes · '+g.passes+' × 10');
 return (rows.length?'<p class="note roadResult">'+rows.join('<br>')+'<br><b>Total · '+gamePoints(g)+' pts</b></p>':'')+ticketBill(g)
}
function gravel(c,a,b,R,seq,night){
 strip(a,b,-R,R,night?(seq&1?'#524335':'#544636'):(seq&1?'#a28768':'#a98d6c'));
 const rand=generator(seq*3147);
 if(a.u<5)return;
 for(let i=0;i<54;i++){
   const t=rand(),u=a.u+(b.u-a.u)*t;
   c.fillStyle=i%3?'#412e2755':'#ffe8c757';
   c.fillRect(a.x+(b.x-a.x)*t+u*(rand()*2-1)*R,a.y+(b.y-a.y)*t,Math.max(.8,u*rand()*.105),Math.max(.7,u*rand()*.036))
 }
 for(let j=-R+1.85;j<R;j+=3.65)for(const n of [-.78,.78])strip(a,b,j+n-.15,j+n+.15,'#3a291921')
}
function paintHole(c,p,o){
 const rand=generator(o.seed),x=p.x+p.u*o.x;
 c.save();c.translate(x,p.y);c.scale(p.u,p.u*clamp(p.u*.005,.19,.7));
 const points=Array.from({length:19},(_,i)=>[Math.cos(i*.3307)*(.61+rand()*.26),Math.sin(i*.3307)*(.91+rand()*.36)]);
 function ring(k,col,dy=0){
  c.fillStyle=col;c.beginPath();for(const [a,b] of points)c.lineTo(a*k,b*k+dy);c.closePath();c.fill()
 }
 ring(1.22,'#c5ab80');ring(1.1,'#3e3633');ring(.91,'#171922');ring(.69,prefs.rain?'#778d9f':'#292726',.13);
 for(let i=0;i<22;i++){c.fillStyle=i%2?'#c8b597':'#25221f';const [a,b]=points[i%19];c.fillRect(a*1.35,b*1.4,.055+rand()*.1,.09)}
 c.restore()
}
