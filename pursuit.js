'use strict';
// A player-triggered encounter on any route. The Thar has its own trajectory,
// never occupies a network seat and cannot farm passes, charge or points.
const pursuit=(()=>{
 const edge=g=>(g.route.lanes-1)*1.825;
 const flank=(g,p)=>g.x>.5?-edge(g):g.x<-.5?edge(g):p.side*edge(g);
 const cue=(text,kind='hit')=>{if(typeof message==='function')message(text,kind,1.05)};
 function blocked(g,z,x,to=x){
   const lo=Math.min(x,to),hi=Math.max(x,to);
   const obstacle=o=>o&&!o.finishTime&&!o.ghost&&!o.hidden&&Math.abs(o.z-z)<(o.type==="bus"||o.type==="truck"||o.type==="school"?9:6.5)&&o.x>lo-2.35&&o.x<hi+2.35;
   if(g.traffic?.some(obstacle)||g.streetUsers?.some(obstacle)||obstacle(g.rival)||g.extraRivals?.some(obstacle))return true;
   if(g.works?.some(w=>z>w.start-12&&z<w.end+10)||g.holes?.some(h=>Math.abs(h.z-z)<9&&h.x>lo-2&&h.x<hi+2))return true;
   return g.lights?.some((l,i)=>l&&l.z>=z-3&&l.z<z+17&&typeof signalState==='function'&&signalState(g,i)?.color!=='green')
 }
 function spawn(g,p){
   const side=flank(g,p);
   // Queue gaps and short custom sections may need a closer entry.
   // The warning window still applies, even metres before the finish.
   for(const gap of [54,65,45,70,38,29,21,14,9])for(const x of [side,-side]){
     const z=g.dist+gap;
     if(z>=g.route.length-2||blocked(g,z,x)||blocked(g,z+10,x))continue;
     const speed=g.v/3.6;
     Object.assign(p,{phase:'approach',x,z,home:x,lastGap:gap,lastLat:x-g.x,speed:Math.max(0,speed-Math.min(15,speed*.55))});
     return true
   }
   return false
 }
 function spawnChase(g){
   if(g.pursuit||g.dist>=g.route.length)return false;
   const side=(g.route.i+g.hits+Math.floor(g.time||0))%2?1:-1;
   const p=g.pursuit={type:'thar',side,phase:'waiting',left:22,
     attempts:0,hits:0,cooldown:0,lean:0,road:true};
   spawn(g,p);
   return true
 }
 function warn(g,p){
   if(!g.trafficFlow&&typeof sound!=='undefined'&&sound.enabled)sound.tick(299,.18,'triangle',.26,294);
   if(g.trafficFlow&&typeof rowdyToot==='function')rowdyToot(g,p,p.type,0);
   cue('Thar cutting in · Brake or steer')
 }
 function recover(g,p){
   p.phase='recover';p.cooldown=2.25;
   p.home=flank(g,p);
 }
 // Resolve the first face crossed in road space. Contact is continuous even
 // when the controller changes state or the damage latch is still active.
 function contact(g,p,dt,dx){
   const gap=p.z-g.dist,lat=p.x-g.x;
   const length=4.35,width=(g.car.width+widths[p.type])*.48;
   const pace=g.v/3.6,vx=g.vx||0;
   const oldGap=p.lastGap??gap-(p.speed-pace)*dt;
   const oldLat=p.lastLat??lat-dx+vx*dt;
   if(Math.abs(gap)>=length||Math.abs(lat)>=width){
     if(Math.abs(gap)>length+.35||Math.abs(lat)>width+.22)p.touch=null;
     return
   }
   // Use time of entry at a corner, not the centre of the overlap.
   const zEntry=(Math.abs(oldGap)-length)/Math.max(1e-6,Math.abs(oldGap)-Math.abs(gap));
   const xEntry=(Math.abs(oldLat)-width)/Math.max(1e-6,Math.abs(oldLat)-Math.abs(lat));
   const along=Math.max(zEntry,xEntry)>=0?zEntry>=xEntry:
     p.touch?p.touch==='front'||p.touch==='rear':length-Math.abs(gap)<width-Math.abs(lat);
   const end=Math.sign(oldGap)||Math.sign(gap)||1,side=Math.sign(oldLat)||Math.sign(lat)||p.side||1;
   const zone=along?(end>0?'front':'rear'):(side>0?'right':'left');
   const mass=1850,share=mass/(mass+(g.car.weight||1650));
   const closing=along?(pace-p.speed)*end:(vx-dx/dt)*side;
   const fresh=!p.touch;
   p.touch=zone;
   const impulse=Math.max(0,closing)*(fresh?1.12:1);
   let kick=0,change=0;
   if(along){
     // Preserve the player's travelled distance and separate the bumpers.
     p.z=g.dist+end*length;
     change=-end*impulse*share;
     p.speed=Math.max(0,p.speed+end*impulse*(1-share));
     kick=-clamp(lat/width,-1,1)*Math.min(3.8,Math.abs(change)*.56);
   }else{
     const wall=g.route.lanes*1.825+.175-g.car.width/2;
     g.x=clamp(p.x-side*width,-wall,wall);
     p.x=g.x+side*width;
     kick=-side*impulse*share;
     // Scrubbing doors costs much less forward speed than a bumper hit.
     change=-Math.min(pace,impulse*share*.39+Math.abs(pace-p.speed)*.065);
   }
   const next=Math.max(0,pace+change)*3.6;
   g.vx=clamp(vx+kick,-7,7);
   if(fresh&&closing>.28&&!g.service?.duration){
     impact(Math.min(1,next/Math.max(.01,g.v)),true);
     p.hits++;
     const force=clamp(Math.hypot(change,kick)/11,.08,1);
     g.bump=Math.max(g.bump||0,force*.73);
     g.flash=force*.38;
     g.transfer=Math.max(g.transfer||0,force*.85);
     g.yaw=clamp((g.yaw||0)+kick*.045*(gap>=0?1:-1),-.31,.31);
     g.charge=Math.max(0,(g.charge??1)-force*.36);
     if(typeof collisionDamage!=='undefined')collisionDamage.add(g,{
       zone,loss:Math.abs(change)*3.6,side:Math.abs(kick),mass,kind:'thar'
     });
     if(typeof sound!=='undefined'&&sound.enabled)sound.tick(along?126:290,.14+.28*force,'sawtooth',.15+force*.42,along?29:65);
     cue((along?end>0?'Thar · Front impact':'Thar · Rear impact':'Thar · Sideswipe')+(g.multi||g.mission||g.daily?'  +3 s':''))
   }
   g.v=next;
   if(p.phase!=='recover')recover(g,p)
 }
 function tick(g,dt){
   const p=g.pursuit;
   if(!p||dt<=0)return;
   p.left-=dt;
   if(p.left<=1e-8){
     if(g.tharRun)g.chaseResult={hits:p.hits,attempts:p.attempts};
     g.pursuit=null;
     cue(p.hits?'Chase over':'Clean escape','bonus');
     return
   }
   if(p.phase==='waiting'&&!spawn(g,p))return;
   p.cooldown=Math.max(0,p.cooldown-dt);
   const gap=p.z-g.dist,pace=g.v/3.6,closing=pace-p.speed;
   const near=Math.max(10,1.1*closing+5);
   const yielding=!!g.service?.duration||g.v<18||blocked(g,p.z,p.x);
   if(p.phase==='approach'&&!yielding&&gap>=near&&gap<=Math.max(20,1.65*closing+6)&&
       !g.inv&&!blocked(g,p.z,p.x,g.x)&&!blocked(g,p.z+pace*.55,p.x,g.x)){
     // Commit to the player's OLD line and speed. A reaction must work:
     // the driver cannot follow a dodge or brake harder to force a hit.
     p.phase='cut';p.attempts++;p.elapsed=0;p.from=p.x;
     p.target=clamp(g.x,-edge(g),edge(g));
     p.cruise=Math.max(1,pace-Math.max(8,(gap-3)/1.4));
     warn(g,p)
   }
   if(p.phase==='approach'&&gap<near)recover(g,p);
   // Once braking has opened a safe gap, clear the lane promptly.
   // Slower SUVs otherwise re-accelerate into a Thar still crawling ahead.
   if(p.phase==='cut'&&(yielding||g.inv||blocked(g,p.z,p.x,p.target)||
      (p.elapsed>1.15&&g.brake&&closing<3.5&&gap>7)))recover(g,p);
   let desired=Math.max(0,pace-clamp(gap*.42,6,15)),lane=p.home;
   if(p.phase==='cut'){
     p.elapsed+=dt;
     const s=clamp((p.elapsed-.34)/.82,0,1);
     lane=p.from+(p.target-p.from)*s*s*(3-2*s);
     desired=p.cruise;
   }else if(p.phase==='recover'){
     // Move clear, then accelerate past in a different lane. The same car
     // must earn the next approach by opening a fresh gap, even after a miss.
     desired=Math.max(0,pace+clamp((36-gap)*.68,-9,17));
     if(gap>24&&p.cooldown===0&&Math.abs(p.x-g.x)>1.95&&!yielding)p.phase='approach'
   }
   // A two-lane road only has 1.825 m per side from the centre.
   // Swing wide during recovery and let the Thar take an open passing lane.
   const outside=edge(g)+(g.route.lanes===2&&Math.abs(g.x)<.45?.62:0);
   if(p.phase==='recover'){
     const side=Math.sign(flank(g,p))||1;
     lane=p.home=outside*side;
     const next=p.z+Math.max(8,p.speed*.5);
     if(gap < -8 || gap > 9){
       for(const candidate of [side*outside,-side*outside,0]){
         if(Math.abs(candidate-g.x)<2.15||blocked(g,p.z,candidate)||blocked(g,next,candidate))continue;
         if(!blocked(g,p.z,p.x,candidate)){lane=p.home=candidate;break}
       }
     }
   }
   let dx=clamp(lane-p.x,-5.4*dt,5.4*dt);
   if((gap>=-8&&blocked(g,p.z,p.x,p.x+dx))||
      (p.phase!=='cut'&&Math.abs(gap)<7&&Math.abs(p.x+dx-g.x)<Math.min(2.35,Math.abs(p.x-g.x))))dx=0;
   p.x+=dx;p.lean=dx/dt*.009;
   if(g.v<18||g.service?.duration)desired=0;
   if(gap<0&&Math.abs(g.x-p.x)<2.25)desired=Math.min(desired,pace);
   // Keep ordinary vehicles, crossings and stop lines authoritative.
   // Behind the camera use a catch-up pace, then wait for real
   // longitudinal clearance before re-entering the visible road.
   const tail=gap < -8 && p.phase==='recover';
   if(!tail&&blocked(g,p.z+Math.max(7,p.speed*.42),p.x))desired=0;
   p.speed+=clamp(desired-p.speed,-13*dt,11*dt);
   if((!tail||gap+p.speed*dt>=-8)&&blocked(g,p.z+p.speed*dt,p.x))p.speed=0;
   p.z+=p.speed*dt;
   contact(g,p,dt,dx);
   p.lastGap=p.z-g.dist;p.lastLat=p.x-g.x;
   if(p.phase==='cut'&&(p.lastGap<-.5||p.elapsed>2.65||p.lastGap>37))recover(g,p)
 }
 function items(g,near,far,list){
   const p=g.pursuit;
   if(p&&p.phase!=='waiting'&&p.z>near&&p.z<far&&p.z>g.dist-.4&&p.z<g.route.length)list.push(p)
 }
 // Challenge runs have a separate finish and never replace a route record.
 let saved;
 function challenge(){
   if(mode!=='home'&&!g?.tharRun)return;
   if(!saved)saved={route:ri,job:prefs.job,section:prefs.section,longDrive:prefs.longDrive,
     density:prefs.density,opponent:prefs.opponent,reverse:prefs.reverse};
   Object.assign(prefs,{job:null,section:null,longDrive:false,density:'empty',opponent:'solo',reverse:false});
   ri=routes.findIndex(r=>r.id==='airport');
   start(null,true)
 }
 function restore(){
   if(!saved)return;
   const {route,...old}=saved;
   ri=route;Object.assign(prefs,old);saved=null
 }
 function results(game){
   panel='tharResult';
   const {hits,attempts}=game.chaseResult;
   const met=game.dist>=400,won=met&&hits===0;
   const title=won?'Clean escape!':hits?'The Thar got you!':'Too slow!';
   const hint=won?'You made it through 22 seconds without a Thar hit.':hits?'Brake or change lanes when the Thar cuts in.':'Cover 400 metres before time runs out.';
   sheet(title,'<div class="region">Airport Road · '+game.car.name+'</div><div class="bigtime">'+Math.floor(game.dist)+' m</div>'+
    '<p>'+hint+'</p><div class="resultRow"><span>Cut-ins<strong>'+attempts+'</strong></span><span>Thar hits<strong>'+hits+'</strong></span><span>Peak speed<strong>'+Math.round(game.peak)+' km/h</strong></span></div>'+
    (typeof collisionDamage==='undefined'?'':collisionDamage.summary(game))+btn('tharRun','Try again',true)+btn('quit','Back to garage'),false)
 }
 return {start:spawnChase,tick,items,challenge,restore,results}
})();
