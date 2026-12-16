'use strict';
// Every second traffic packet is a queue. One lead vehicle stays in the
// normal road solver so the entire queue respects lights and other traffic.
var {prepareJam,jamTick,jamHUD}=(()=>{
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 function prepareJam(g){
   if(!g.trafficFlow||g.daily||g.multi||g.mission)return;
   const f=g.trafficFlow,create=f.create,lanes=g.route.lanes,edge=(lanes-1)*1.825;
   const jam=g.jam={core:[],view:[],base:Math.min(13,f.base),focus:null};
   f.spacing=182;f.speed=f.base=6;
   f.create=(packet,slot,q,back)=>{
     if(packet===0)q=f.road.coordinate(g.dist+Math.min(127,g.route.length-g.dist-6));
     const pack=create(packet,slot,q,back);
     if(packet<0||packet%2||back||pack[0].z<g.dist+68||pack[0].z>g.route.length-4)return pack;
     const t=pack[0],side=(packet/2+g.route.i)%2?1:-1;
     Object.assign(t,{x:-side*edge,type:'cab',omega:0,merge:null,pullOut:null});
     const queue=t.queue={side,wait:3+(packet/2+g.route.i)%3,green:0,rows:[]};
     for(let row=1;row<=2;row++){
       for(let l=0;l<lanes;l++){
         const x=(l-(lanes-1)*.5)*3.65,opens=x===side*edge;
         const mix=['van','cab','auto','cab','bus'];
         queue.rows.push({row,x,home:x,opens,packet,type:opens?'cab':mix[(l+row+packet)%mix.length],hit:false,passed:false});
       }
     }
     return [t];
   };
   jamTick(g,0)
 }
 function jamTick(g,dt){
   const j=g.jam,f=g.trafficFlow,prev=g.dist-g.v*dt/3.6;
   // Brake assist only for queue vehicles. A driver can wait safely behind
   // a shrinking gap, steer out at crawling speed, or take the open lane.
   for(const t of j.view){
     if(!(t.queue||t.row)||t.passed||t.z<prev||Math.abs(g.x-t.x)>(g.car.width+widths[t.type])*.47)continue;
     const gap=t.z-prev,range=trafficRange(t.type);
     const room=Math.max(0,gap-Math.max(6,range+1.4));
     if(gap<range+.15)continue;
     const limit=t.speed+Math.min(Math.sqrt(22*room),room*1.8);
     if(g.v>limit*3.6){
       g.v=limit<.12?0:limit*3.6;g.dist=prev+g.v*dt/3.6;g.brake=true;g.boost=false;
     }
   }
   const head=j.core.find(t=>t.queue&&t.z>=g.dist&&t.z-40<=g.dist+162);
   const distance=head?head.z-40-g.dist:Infinity,queue=head?.queue;
   if(queue&&!queue.green&&distance<=35){
     queue.wait=Math.max(0,queue.wait-dt);
     if(!queue.wait)queue.green=.001;
   }
   const holding=queue&&!queue.green;
   f.base=holding?clamp((distance-37)*.13,0,j.base):j.base;
   if(holding){
     // Propagate the braking wave upstream of the stopped lead car.
     f.speed=Math.min(f.speed,f.base);
     for(const t of j.core){
       if(t.z>head.z)break;
       t.v=Math.min(t.v,f.speed);
       if(!f.speed)t.omega=0;
     }
   }
   g.traffic=j.core;
   moveTraffic(g,dt);
   const view=j.view;view.length=0;
   j.focus=null;
   for(const t of j.core){
     const q=t.queue;
     if(q){
       if(q.green)q.green+=dt;
       // The departing lane pulls forward into two deliberate 20 m gaps.
       // Its cars only shift sideways after gaining a full car length.
       for(const v of q.rows){
         const p=q.green-(v.row-1)*.34,drift=ease(p/1.55);
         const z=t.z-v.row*20+10*drift*Number(v.opens);
         v.speed=dt&&v.z!=null?Math.max(0,(z-v.z)/dt):t.speed;
         v.prevZ=v.z;v.prevX=v.x;
         v.z=z;v.x=v.home-(v.opens?q.side*3.65*ease((p-1.15)/1.1):0);
         v.deflect=(v.deflect||0)*Math.exp(-dt*2.2);
         v.x+=v.deflect;
         // Steering can still bring a bumper or door across a queue after
         // brake assist has run. Keep the scripted car solid until clear.
         const gap=v.z-g.dist,dx=Math.abs(v.x-g.x),range=trafficRange(v.type);
         const width=g.car.width+widths[v.type];
         if(Math.abs(gap)>range+.16||dx>width*.46+.12)v.contact=null;
         if(Math.abs(gap)<range&&dx<width*.46)
           resolveTrafficContact(g,v,dt,prev,gap,dx,width,range);
         if(!v.passed&&v.z<g.dist-2){v.passed=true;if(!v.hit)g.passes++}
         view.push(v)
       }
       if(!j.focus&&t.z>=g.dist&&t.z-40-g.dist<=162)j.focus=t;
     }
     view.push(t)
   }
   g.traffic=view.sort((a,b)=>a.z-b.z);
 }
 function jamHUD(g){
   const el=$('#jamCue'),t=g.jam.focus;
   if(!el)return;
   el.hidden=!t;
   if(!t)return;
   const q=t.queue,d=Math.ceil(t.z-40-g.dist),lane=q.side<0?'left':'right';
   const label=q.green?(q.green<2.6?'Opening '+lane+' lane':'Go · Keep '+lane):
     d>35?'Queue · '+d+' m · '+(g.v<25?'Roll up':'Brake'):'Hold · '+Math.ceil(q.wait)+' s · '+lane+' gap';
   if(el.textContent!==label)el.textContent=label;
 }
 return {prepareJam,jamTick,jamHUD}
})();
