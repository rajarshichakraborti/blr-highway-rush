'use strict';
// Solo ramps share one lane and one metric profile across physics and both
// renderers. Horizontal progress, score and timing remain owned by the drive.
const rushJump=(()=>{
 const rise=.86,length=10,gravity=9.81;
 const unit=t=>Math.min(1,Math.max(0,t));
 const deck=t=>rise*t*(.28+.72*t);
 const grade=t=>rise*(.28+1.44*t)/length;
 function clear(g,z){
   const a=z-34,b=z+95,p=g.path;
   if(g.route.marks?.some(q=>q>=a&&q<=b))return false;
   for(const group of [g.holes,g.gates,g.lights,g.speedChecks,g.crossings,g.service?.stations])
    if(group?.some(row=>{const q=row?.z??row;return q>=a&&q<=b}))return false;
   for(const group of [g.works,g.streetZones])
    if(group?.some(s=>s.start<=b&&s.end>=a))return false;
   if(p.features.some(f=>f.from<=b&&f.to>=a&&f.kind!=='elevated'))return false;
   // A small heading change is acceptable, a bend or crest at takeoff isn't.
   for(let m=-26;m<=69;m+=3){
     const i=z+m;
     if(Math.abs(p.heading[i]-p.heading[z])>.20||Math.abs(p.curve[i])>.0052||
        Math.abs(p.y[i+1]-p.y[i])>.035)return false
   }
   return true
 }
 // Build the deck once. Each ribbon stores its two cross sections in road
 // metres. A shallow return gives slow and obstructed cars a way down.
 function shape(r){
   const panels=r.panels=[],edge=1.57;
   function strip(z0,z1,x0,x1,w,y0,y1,color,wall=false){
     panels.push({wall,a:r.z+z0,b:r.z+z1,x:r.x+x0,X:r.x+x1,w,y:y0,Y:y1,color,css:'#'+color.toString(16).padStart(6,'0')})
   }
   const lime=0xc5ff45,white=0xf7ffe6,dark=0x122839;
   for(let i=0;i<5;i++){
     const z=i*2-length,h=deck(i/5),H=deck((i+1)/5);
     strip(z,z+2,0,0,2*edge,h+.012,H+.012,i%2?dark:0x20405a);
     for(const side of [-1,1]){
       const x=side*(edge-.11);
       strip(z,z+2,side*edge,side*edge,.02,h+.012,H+.012,i%2?0x284456:0x16252c,true);
       strip(z,z+2,x,x,.22,h+.042,H+.042,i%2?white:0xffbc1f);
       strip(z,z+1.45,side*.98,0,.54,h+.034,h+.034+(H-h)*.725,i%2?white:lime)
     }
   }
   strip(0,8,0,0,2*edge,rise+.012,.012,dark);
   for(const side of [-1,1]){
     const x=side*(edge-.11);
     strip(0,8,side*edge,side*edge,.02,rise+.012,.012,0x142431,true);
     strip(0,8,x,x,.22,rise+.04,.04,0xffbc1f);
     for(let i=0;i<3;i++){
       const z=-19-i*7;
       strip(z,z+2,side*.97,0,.45,.029,.029,lime)
     }
     strip(-.12,0,x,x,.18,rise,rise+1.22,0xffb41e);
     strip(-.08,0,x,x,.23,rise+1.22,rise+1.43,white)
   }
 }
 function setup(g){
   const s=g.rushRide;
   if(!s)return;
   Object.assign(s,{ramps:[],height:0,pitch:0,airborne:false,next:0});
   const lanes=g.route.lanes;
   if(lanes<2)return;
   for(let z=170;z<g.route.length-145;z+=10){
     if(!clear(g,z))continue;
     const i=s.ramps.length,lane=(Math.floor((lanes-1)*.5)+i)%lanes;
     const r={z,x:3.65*(lane-(lanes-1)*.5)};
     shape(r);s.ramps.push(r);z+=690
   }
 }
 // Ambient traffic follows the solid surface without participating in jumps.
 function support(g,z,x){
   for(const r of g.rushRide.ramps){
     if(z<r.z-length)break;
     if(z<=r.z+8)return unit((1.58-Math.abs(x-r.x))/.53)*
       (z<r.z?deck(1+(z-r.z)/length):rise*unit(1-(z-r.z)/8))
   }
   return 0
 }
 function canFly(g,r,speed){
   if(speed<15||g.wall||g.brake||g.service?.duration||Math.abs(g.vx||0)>4)return false;
   for(const group of [g.crossings,g.streetUsers]){
     if(group?.some(c=>c.z>r.z-8&&c.z<r.z+112))return false
   }
   // Do not launch into a queue. Reserve the estimated landing corridor.
   const stop=r.z+speed*1.33+8;
   return !g.traffic?.some(o=>o.z>r.z-6&&o.z<stop&&Math.abs(o.x-r.x)<2.12)
 }
 function step(g,dt,prev){
   const s=g.rushRide;
   if(!s?.ramps||dt<=0)return;
   const z=g.dist;
   if(s.airborne){
     s.elapsed+=dt
   }else{
     s.height=0;s.pitch=0;
     while(s.next<s.ramps.length&&s.ramps[s.next].z+8<prev)s.next++;
     const r=s.ramps[s.next];
     if(!r||z<r.z-length)return;
     const offset=Math.abs(g.x-r.x),overlap=unit((1.58-offset)/.53);
     if(!overlap)return;
     const speed=Math.max(0,g.v/3.6);
     if(prev<r.z&&z>=r.z&&offset<=1.05&&canFly(g,r,speed)){
       s.airborne=true;s.origin=r.z;s.elapsed=dt*(z-r.z)/(z-prev);
       // Bound the flight to the checked landing area even on boosted runs.
       const duration=82/speed;
       s.vertical=Math.min(5.55,speed*grade(1),.5*gravity*duration-rise/duration);
       s.launchSpeed=speed;s.next++
     }else{
       // Cars braking, crossing the edge or missing the speed threshold stay
       // supported by the ramp and get no landing reward.
       const t=unit(1+(z-r.z)/length);
       s.height=overlap*(z<r.z?deck(t):rise*unit(1-(z-r.z)/8));
       s.pitch=s.height>0?overlap*Math.atan(z<r.z?grade(t):-rise/8):0;
       return
     }
   }
   const t=s.elapsed,up=s.vertical-gravity*t;
   s.height=rise+s.vertical*t-.5*gravity*t*t;
   s.pitch=Math.atan2(up,s.launchSpeed)*unit(s.height/.72);
   if(s.height<=0){
     s.height=0;s.pitch=0;s.airborne=false;
     s.distance=Math.max(0,z-s.origin);
     return {landed:true}
   }
 }
 return {setup,step,support}
})();
