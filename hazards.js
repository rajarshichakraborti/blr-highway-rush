'use strict';
// Seed the course, never the frame. A replay, rematch and resumed trip get the
// same patches. Points reward dodges separately from the timed classification.
function surfacePlan(g,saved){
 const r=g.route,rand=generator(91327*r.i+71*r.from+2026);
 g.works=[];g.holes=[];g.rough=false;g.bump=0;
 g.dodges=saved?.dodges||0;g.potholes=saved?.potholes||0;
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
 g.workIndex=g.works.findIndex(w=>w.end>g.dist);if(g.workIndex<0)g.workIndex=g.works.length
}
function surfaceTick(g,prev,dt){
 const work=g.works[g.workIndex];
 if(work&&g.dist>=work.end)g.workIndex++;
 g.rough=!!work&&g.dist>=work.start&&g.dist<work.end;
 g.bump=Math.max(0,g.bump-dt*2.4);
 if(g.rough){
   g.v=Math.max(0,g.v-dt*(Math.max(0,g.v-73)*.19+g.v*.024));
   g.bump=Math.max(g.bump,Math.min(.32,g.v/440))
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
function surfaceHUD(g){
 const w=g.works[g.workIndex],p=g.holes[g.hpIndex],cue=$('#damageCue');
 let msg='';
 if(w&&g.dist>w.start-145&&g.dist<w.end)msg=g.rough?'Rough road · Low grip':'Roadworks · '+Math.ceil(w.start-g.dist)+' m';
 if(p&&p.z-g.dist<125)msg='Pothole '+(p.lane===0?'left':p.lane===g.route.lanes-1?'right':'centre')+' · '+Math.ceil(p.z-g.dist)+' m';
 cue.hidden=!msg||!$('#signalCue').hidden||!$('#gripCue').hidden;
 if(cue.textContent!==msg)cue.textContent=msg
 const total=$('#potholePoints');
 total.hidden=g.dodges===0;total.textContent=g.dodges*25+' pts'
}
function surfaceResult(){
 if(!g.dodges&&!g.potholes)return '';
 return '<p class="note roadResult">Potholes · '+g.dodges+' avoided · '+g.potholes+' hit <b>+'+g.dodges*25+' pts</b></p>'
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
