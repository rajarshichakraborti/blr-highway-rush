'use strict';
// Crossing paths and art share a ground anchor. These are local encounters,
// separate from through traffic. There is never a pass or near-miss reward.
var {streetTick,streetItems,roadSUV}=(()=>{
 const types=['ebike','person','thar','cycle','creta','scooter'];
 const widths={ebike:.87,person:.98,thar:2.09,cycle:1.91,creta:2.04,scooter:1.98};
 const kindOf=type=>type==='person'?'person':type==='thar'||type==='creta'?'suv':'bike';
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 function plan(g){
   g.streetUsers=[];
   const r=g.route,slots=[];
   if(g.mission||g.daily||!g.trafficFlow||g.trafficFlow.light||r.deck||r.city!=='Bengaluru'||!(r.urban||r.theme==='local'))return slots;
   const rng=generator(348159^Math.imul(r.i+11,17921)^r.origin^(r.reverse?171:0));
   // Shuffle the six encounters then rotate through them before repeating.
   const order=types.slice();
   for(let i=5;i>0;i--){const j=Math.floor((i+1)*rng());[order[i],order[j]]=[order[j],order[i]]}
   // An early two-wheeler fits before the first pothole on the Cooke Town run.
   if(kindOf(order[0])==='suv'){const j=order.indexOf('ebike');[order[0],order[j]]=[order[j],order[0]]}
   for(let z=116;z<r.length-40;z+=170+Math.floor(rng()*90)){
     const type=order[slots.length%6],kind=kindOf(type);
     const pre=type==='ebike'?58:21,post=kind==='suv'?91:23;
     // Never cross an elevated section, work site, light or pothole.
     if(g.streetZones?.some(s=>s.z>=z-pre-18&&s.z<=z+post+17)||
        g.path.features.some(f=>f.from<=z+post&&f.to>=z-pre)||
        r.marks.slice(1,-1).some(m=>m>z-pre-14&&m<z+post+10)||
        g.works.some(a=>a.start<=z+post&&a.end>=z-pre)||
        g.holes.some(p=>p.z>=z-pre&&p.z<=z+post))continue;
     const side=rng()<.5?-1:1,pace=.91+.18*rng();
     const speed=({person:2.22,cycle:3.8,scooter:5.2,ebike:-5.5,thar:12.4,creta:14.1})[type]*pace;
     slots.push({z,x:side*(r.lanes*1.825+widths[type]*.5+.12),type,kind,side,w:widths[type],speed,elapsed:0});
   }
   return slots
 }
 function position(u,t){
   if(u.kind==='suv'){
     // Dart one lane out, then peel back into a frontage road.
     const dt=Math.min(t,5.25);
     u.z=u.origin+u.speed*(dt-.4+.4*Math.exp(-dt/.4));
     const inLane=ease((dt-.21)/.83)-ease((dt-4.05)/1.2);
     u.x=u.side*(u.edge-(u.edge-1.58)*inLane);
     u.lean=-u.side*.061*Math.sin(Math.PI*2*clamp((dt-.21)/.83,0,1));
     return t>=5.25
   }
   if(u.type==='ebike'){
     u.z=u.origin+t*u.speed;
     const drift=ease(t/.82)-ease((t-4.6)/1.25);
     u.x=u.side*(u.edge-(u.edge-2.05)*drift);
     u.lean=-u.side*.12*Math.sin(Math.PI*2*clamp(t/.82,0,1));
     return t>=5.85
   }
   u.x=u.side*(u.edge-t*u.speed);
   return t*u.speed>2*u.edge
 }
 function alert(g,u){
   if(typeof message!=='function'||g.message>0)return;
   const name={person:'Pedestrian crossing',ebike:'Wrong-way e-bike',cycle:'Cyclist crossing',scooter:'Scooter crossing',thar:'Thar merging',creta:'Creta merging'};
   message((u.side<0?'→ ':'← ')+name[u.type],'hit',.88)
 }
 function zoneTick(g,dt){
   for(const s of g.streetZones){
     const gap=s.z-g.dist;
     if(gap>105||gap<-10||s.kind==='water'&&!wetStreet(g))continue;
     if(s.kind==='school'&&!s.arrived&&gap>34&&!g.streetUsers.some(u=>u.elapsed)){
       s.arrived=true;
       g.streetUsers.push({z:s.z,x:-(g.route.lanes*1.825+.62),type:'person',kind:'person',side:-1,
         w:widths.person,speed:2.08,elapsed:0,school:true})
     }
     if(!s.warned&&gap>12&&!(g.message>0)&&typeof message==='function'){
       const label={school:'School crossing · slow down',water:'Standing water · keep right',parked:'Parked van · keep clear'};
       message(label[s.kind],'hit',1.32);s.warned=true
     }
     if(dt<=0)continue;
     if(s.kind==='water'&&Math.abs(gap)<=7&&Math.abs(g.x-s.x)<1.4+g.car.width*.4){
       // A shallow puddle adds resistance without yanking the steering.
       g.v*=Math.exp(-.31*dt);g.boost=false
     }
     if(s.kind!=='parked'||Math.abs(gap)>4.35)continue;
     const edge=s.x+(g.car.width+1.88)*.47;
     if(g.x>=edge)continue;
     // Glance off the parked van once and slide back onto the roadway.
     if(!s.hit&&g.v>4&&!g.inv){
       const loss=g.v*.41;
       g.hits++;g.inv=.62;g.flash=.24;g.v-=loss;g.boost=false;
       if(typeof collisionDamage!=='undefined')
         collisionDamage.add(g,{zone:'left',loss,side:Math.abs(g.vx),mass:1550,kind:'traffic'})
     }
     s.hit=true;g.x=edge;g.vx=Math.max(0,g.vx)
   }
 }
 function zoneItems(g,near,far,items){
   for(const s of g.streetZones){
     if(s.kind==='water'&&!wetStreet(g))continue;
     if(s.kind==='parked'&&s.z>near&&s.z<far)
       items.push({type:'van',road:true,parked:true,x:s.x,z:s.z,w:1.88,speed:0,v:0,phase:0});
     const z=s.start-24;
     if(z<=near||z>=far)continue;
     const key='warning.'+s.kind;
     if(!cache.has(key))cache.set(key,makeTile(256,390,c=>{
       const labels={school:['SCHOOL','SLOW'],water:['WATER','AHEAD'],parked:['PARKING','KEEP RIGHT']};
       const [top,bottom]=labels[s.kind];
       c.fillStyle='#596370';c.fillRect(119,126,18,264);
       c.fillStyle='#e4ecf1';c.fillRect(122,126,5,264);
       c.fillStyle='#121927';c.fillRect(0,0,256,144);
       c.fillStyle='#ffcd44';c.fillRect(5,5,246,134);
       c.fillStyle='#121927';c.fillRect(10,10,236,124);
       c.fillStyle='#ffcd44';c.fillRect(13,13,230,118);
       c.fillStyle='#141720';c.textAlign='center';
       c.font='900 53px Cond,Arial,sans-serif';c.fillText(top,128,65,204);
       c.font='bold 42px Cond,Arial,sans-serif';c.fillText(bottom,128,113,204)
     }));
     items.push({x:-g.route.lanes*1.825-1.28,z,w:2.22,road:true,art:cache.get(key)})
   }
 }
 // In stop-and-go traffic, a pedestrian steps between two stationary
 // vehicles. Pick a real, open interval and hold the queue until clear.
 function queueWalk(g,dt){
   const f=g.trafficFlow,r=g.route;
   if(!dt||!f?.street||!f.casual||r.deck||!(r.urban||r.theme==='local'||r.city==='Delhi')||
      g.v>35||g.streetUsers.length||f.nextWalk>f.time)return;
   f.nextWalk=f.time+.28;
   for(let i=1;i<g.traffic.length;i++){
     const a=g.traffic[i-1],b=g.traffic[i];
     if(b.z-g.dist>71)break;
     if(a.z-g.dist<10||a.speed>.35||b.speed>.35||a.hit||b.hit||b.z-a.z>22||
        b.z-a.z<12||a.special==='ambulance'||b.special==='ambulance')continue;
     const z=(a.z+b.z)*.5;
     if(g.path?.features?.some(p=>z>p.from-17&&z<p.to+17)||
        g.works?.some(w=>z>w.start-16&&z<w.end+16)||
        g.streetZones?.some(s=>Math.abs(z-s.z)<15)||
        g.traffic.some(t=>Math.abs(t.z-z)<trafficRange(t.type)+.45))continue;
     const side=a.x>0?1:-1,edge=r.lanes*1.825+.61;
     const user={type:'person',kind:'person',queued:true,z,x:edge*side,side,w:widths.person,
       elapsed:0,edge,origin:z,speed:2.26,wait:.68};
     g.streetUsers.push(user);f.nextWalk=f.time+29;alert(g,user);break
   }
 }
 function streetTick(g,dt){
   if(!g.crossings)g.crossings=plan(g);
   if(g.streetZones?.length)zoneTick(g,dt);
   const slots=g.crossings,users=g.streetUsers;
   while(slots.length&&slots[0].z<g.dist+175){
     const u=slots.shift();
     if(u.z-g.dist>34)users.push(u)
   }
   queueWalk(g,dt);
   for(let i=users.length-1;i>=0;i--){
     const u=users[i],suv=u.kind==='suv',wrong=u.type==='ebike',gap=u.z-g.dist;
     if(gap<-.5){users.splice(i,1);continue}
     if(u.queued){
       if(u.wait>0){u.wait=Math.max(0,u.wait-dt);continue}
     }else if(!u.elapsed){
       // Wait at the kerb until there's time to react. If a queue hides
       // the approach or the player comes alongside, skip this crossing.
       const closing=Math.max(0,g.v/3.6-(wrong?u.speed:0));
       if(gap>Math.max(suv?31:24,closing*(wrong?2.18:suv?1.75:u.type==='person'?2.05:1.61)))continue;
       if(dt<=0||gap<Math.max(13,closing*1.3)||g.v<7)continue;
       const blocked=g.traffic.some(t=>{
         if(t.passed)return false;
         const dz=t.z-u.z,relative=t.speed-(wrong||suv?u.speed:0);
         if((suv||wrong)&&t.x*u.side<-.6&&!t.merge)return false;
         const window=suv?4:wrong?2.4:Math.min(3.8,Math.abs(2*u.x/u.speed));
         return Math.abs(dz)<8||Math.abs(dz+relative*window)<8||dz*(dz+relative*window)<0
       });
       if(blocked)continue;
       u.origin=u.z;u.edge=Math.abs(u.x);alert(g,u)
     }
     if(suv&&!u.hit&&!g.multi&&typeof rowdyToot==='function'){
       const n=u.toots||0;
       if(n<3&&u.elapsed>=[0,.27,.57][n]){rowdyToot(g,u,u.type,n);u.toots=n+1}
     }
     u.elapsed+=dt;
     if(position(u,u.elapsed)){users.splice(i,1);continue}
     const range=suv?4.4:wrong?3.1:2.75;
     const dx=Math.abs(g.x-u.x),width=(g.car.width+(u.kind==='person'?.52:u.w))*.47;
     if(u.z-g.dist>range||dx>=width)continue;
     if(!u.hit){
       // A stationary driver who yielded has made no contact.
       if(g.v>4&&!g.inv){
         g.hits++;g.inv=.62;g.flash=.24;g.charge=Math.max(0,g.charge-.23);
         streetReaction(u.kind);
         if(u.kind!=='person'&&typeof collisionDamage!=='undefined'){
           collisionDamage.add(g,{zone:suv&&dx<width*.64?'front':u.x<g.x?'left':'right',
             loss:suv?Math.max(0,g.v-u.speed*3.6*.88):Math.min(45,g.v),
             side:Math.abs(g.vx),mass:suv?(u.type==='thar'?1850:1375):245,kind:'traffic'})
         }
         if(suv){
           const kick=(Math.sign(g.x-u.x)||-u.side)*Math.min(4,Math.max(.35,(g.v-u.speed*3.6)*.042));
           g.vx=kick;g.yaw=.045*kick;g.transfer=Math.abs(kick)*.14
         }
       }
       u.hit=true
     }
     g.boost=false;g.brake=true;
     // Emergency stop until the crossing clears. Oncoming riders pull
     // off toward their original kerb rather than riding through the car.
     if(!suv){
       g.v=0;g.vx=0;
       if(wrong){u.elapsed=Math.max(u.elapsed,4.6);u.speed=0;u.origin=u.z}
     }else g.v=Math.min(g.v,u.speed*3.6*.88)
   }
 }
 const cache=new Map();
 // People step back when a player cuts onto the pavement. A continuous
 // approach envelope also keeps mirror and paused photo views consistent.
 function curbSpace(g,side,z){
   const depth=side*(g.x||0)+(g.car?.width||2)*.5-g.route.lanes*1.825;
   if(depth<-.6)return 0;
   const gap=z-g.dist,reach=gap<0?9:10+(g.v||0)*.12;
   return (depth+.75)*(1-ease((Math.abs(gap)-3)/reach))
 }
 function streetItems(g,near,far,items){
   const r=g.route;
   if(g.streetZones?.length)zoneItems(g,near,far,items);
   // The queue is tied to the vehicle's scheduled stop in road coordinates.
   // A standstill upstream must never start the boarding animation.
   for(const t of g.traffic||[]){
     const b=t.boarding;
     if(!b||t.hit||t.x>=0||b.q-t.q>48||b.q<t.q-.1)continue;
     const bus=t.type==='bus',f=g.trafficFlow;
     if(!b.fare&&!(f?.casual&&f.street&&(bus||t.pickup||t.special==='courier')))continue;
     const stop=f?.road?.world?.(b.q)??t.z+(b.q-t.q);
     if(stop<near-3||stop>far+3||g.path?.features?.some(a=>stop>a.from-4&&stop<a.to+4))continue;
     const waiting=b.q-t.q>=.02||t.v>=.2;
     // Two riders board the bus in sequence. A recipient stays on the
     // pavement after the handoff. Walkers never occupy a traffic lane.
     for(let i=0;i<(bus?2:1);i++){
       const courier=t.special==='courier';
       const progress=waiting?0:clamp(((bus?1.25:1.16)-i*.49-b.left)/(bus?.64:.92),0,1);
       if(progress===1&&!courier)continue;
       const door=bus?2.35:.24,z=stop+door-(1-progress)*i*.81;
       if(z<=near||z>=far)continue;
       const edge=r.lanes*1.825;
       const space=curbSpace(g,-1,z);
       const x=-edge-Math.max(space,.41+(.91+i*.44)*(1-progress));
       const elapsed=progress*(bus?.64:.92);
       const u={type:'person',kind:'person',passenger:true,z,x,w:.84,elapsed,speed:progress>0&&progress<1?1.5:0,side:-1};
       const frame=Math.floor(elapsed*10)%8,key=['person',-1,frame,!!g.night].join('.');
       if(!cache.has(key))cache.set(key,paint(u,frame,g.night));
       items.push({streetUser:u,x,z,w:u.w,art:cache.get(key),road:true})
     }
   }
   // Sidewalk walkers are scenery only. Parallel walking is separate from
   // the crossing collision solver and is also visible in multiplayer.
   if((r.urban||r.theme==='local')&&!r.deck){
     for(const side of [-1,1]){
       const spacing=94,travel=(g.time||0)*1.25*side,offset=side<0?17:59;
       const start=Math.floor((near-travel-offset)/spacing);
       for(let i=start;i<start+7;i++){
         const z=i*spacing+travel+offset;
         if(z<=near||z>=far||z<2||z>r.length||r.marks.some(m=>Math.abs(z-m)<18)||
            g.path?.features?.some(f=>z>f.from-15&&z<f.to+15)||g.works?.some(w=>z>w.start-10&&z<w.end+10))continue;
         const u={type:'person',kind:'person',side,sidewalk:true,direction:side,x:side*(r.lanes*1.825+Math.max(1.9,curbSpace(g,side,z))),z,w:.84,elapsed:(g.time||0)+i*.53,speed:1.25};
         const frame=((Math.floor(u.elapsed*10)%8)+8)%8,key=['person',side,frame,!!g.night].join('.');
         if(!cache.has(key))cache.set(key,paint(u,frame,g.night));
         items.push({streetUser:u,x:u.x,z,w:u.w,art:cache.get(key),road:true})
       }
     }
   }
   for(const u of g.streetUsers||[]){
     if(u.z<=near||u.z>=far||u.z<g.dist-.35)continue;
     const frame=u.type==='person'||u.type==='cycle'?Math.floor(u.elapsed*10)%8:0;
     const key=[u.type,u.side,frame,!!g.night].join('.');
     if(!cache.has(key))cache.set(key,paint(u,frame,g.night));
     items.push({streetUser:u,x:u.x,z:u.z,w:u.w,art:cache.get(key),lean:u.lean,road:true,hornUntil:u.hornUntil,calling:u.type})
   }
 }
 // Cache eight walk/pedal poses. Rear SUV profiles and the oncoming electric
 // rider always face the camera. Side profiles follow the crossing direction.
 function paint(u,frame,night){
   const type=u.type,person=type==='person',suv=u.kind==='suv',oncoming=type==='ebike';
   const W=person?108:oncoming?104:suv?288:224,H=person?202:oncoming?205:suv?(type==='thar'?255:229):198;
   const tau=Math.PI*2,phase=frame*tau/8,ink='#121726',skin='#bf7950',chrome='#ced5dc',snow='#fff8ec',red='#ff313c';
   return makeTile(W*2,H*2,c=>{
     c.scale(2,2);c.lineCap='round';c.lineJoin='round';
     if(!suv&&!oncoming&&u.side===1){c.translate(W,0);c.scale(-1,1)}
     function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
     function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(r&&c.roundRect){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
     function path(pts){c.beginPath();c.moveTo(...pts.slice(0,2));for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])}
     function line(col,w,...pts){path(pts);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
     function poly(col,...pts){path(pts);c.fillStyle=col;c.closePath();c.fill()}
     function grad(y,h,...colors){return ramp(c,0,y,0,y+h,colors)}
     function logo(text,x,y,size,max,color){c.font='900 '+size+'px Cond,Arial,sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(text,x,y,max)}
     function twice(fn){for(const flip of [0,1]){c.save();if(flip){c.translate(W,0);c.scale(-1,1)}fn();c.restore()}}
     function head(x,y,helmet){
       oval(x,y,12,16,skin);poly(skin,x+9,y-3,x+16,y+4,x+7,y+5);
       oval(x+7,y,1.6,1.2,ink);line('#542c26',1.5,x+6,y+9,x+10,y+8);
       oval(x-2,y-9,14,9,ink);oval(x-9,y-2,6,10,ink);
       if(helmet){
         oval(x-1,y-6,17,15,helmet);
         line(snow,2,x-13,y-10,x-7,y-16,x+3,y-18);
         rect(x+1,y-9,16,10,'#143344',4);line('#88d7f9',2,x+5,y-7,x+13,y-7)
       }
     }
     if(person){
       const stride=Math.sin(phase),drop=3*Math.cos(phase*2);
       function leg(s){
         const lift=Math.max(0,-s*Math.cos(phase))*15,x=54+s*stride*33,y=191-lift;
         line(s>0?'#253550':'#192033',16,50,105+drop,56+s*stride*12+lift,151,x,y);
         line(ink,11,x,y,x+11,y+3);line(snow,3,x-3,y+7,x+15,y+7)
       }
       leg(-1);leg(1);
       c.save();c.translate(0,drop);
       line(skin,10,54,51,65+stride*14,77,72+stride*30,93);
       rect(46,29,13,24,skin,5);head(54,24,false);
       poly(grad(39,79,'#ffca38','#f08d18','#a74c17'),35,47,50,38,62,45,72,69,65,111,31,111);
       rect(15,47,25,60,'#203144',10);rect(14,71,16,32,'#385574',6);
       line('#243148',7,29,52,44,42,53,54,52,83,33,99);
       line('#d7ecf4',3,18,81,26,81);
       line(skin,11,48,56,48-stride*17,86,60-stride*32,106);oval(60-stride*32,109,6,8,skin);
       line('#ffb626',17,48,55,48-stride*11,74);c.restore()
     }else if(oncoming){
       // Upright electric rental, vivid cyan fork and cool white front lamp.
       rect(42,133,20,71,ink,10);rect(46,143,12,59,'#384153',6);
       for(let i=0;i<8;i++)line(ink,2,47,154+6*i,52,158+6*i,57,154+6*i);
       twice(()=>{
         line(ink,19,39,104,27,119,30,165);line('#3d5871',11,34,103,27,117,28,155);
         rect(18,155,20,15,ink,5);rect(18,167,20,4,snow,2)
       });
       rect(30,46,44,63,grad(46,63,'#fc8931','#b23616'),10);
       line('#302943',6,36,51,64,104);
       twice(()=>{
         line('#e66d23',15,34,54,14,79,17,93);line(skin,10,15,78,16,93);
         line(ink,3,14,88,7,64);oval(8,62,8,5,ink);oval(8,61,6,3,chrome)
       });
       oval(52,31,17,21,skin);oval(52,23,20,21,'#151e32');rect(35,19,34,17,'#3a5d72',8);
       line('#83d8f9',3,40,24,50,21,61,21);rect(45,4,14,4,'#ebff4f',2);
       line('#1c2536',7,9,92,34,94,52,102,70,94,95,92);
       twice(()=>oval(17,92,7,6,skin));
       rect(34,102,36,53,'#04b5df',12);rect(40,113,24,34,'#046491',7);
       line('#78edff',4,44,121,52,129,60,121);line('#78edff',4,52,129,52,137);
       rect(38,142,28,19,'#0ab4cd',8);oval(52,103,16,13,ink);oval(52,103,12,9,'#a5f0ff');oval(52,103,9,7,'#ffffff')
     }else if(!suv){
       const bike=type==='cycle',r=bike?37:28,y=197-r;
       for(const x of [40,184]){
         oval(x,y,r,r,ink);oval(x,y,r-6,r-6,chrome);
         if(bike){
           c.save();c.globalCompositeOperation='destination-out';oval(x,y,r-8,r-8,ink);c.restore()}
         for(let i=0;i<12;i++){
           const a=tau*i/12+phase;line(bike?'#85939f':ink,bike?1.4:4,x,y,x+(r-7)*Math.cos(a),y+(r-7)*Math.sin(a))
         }
         oval(x,y,8,8,ink);oval(x,y,4,4,chrome)
       }
       if(bike){
         line('#f2b921',6,40,160,103,160,151,103,81,114,40,160);
         line(ink,6,103,160,73,95);line('#f2b921',5,100,154,81,108);
         line('#1a2942',6,184,160,144,81,160,77);
         line(ink,8,57,95,89,95);oval(104,160,14,14,'#233146');oval(104,160,8,8,chrome)
       }else{
         line(ink,9,184,169,161,112);line(chrome,4,184,169,161,112);
         poly(grad(95,68,'#effeff','#91aabe','#485273'),10,120,52,98,104,105,121,145,151,145,145,83,167,83,187,135,171,163,92,163,74,132,12,145);
         rect(24,96,91,15,ink,7);rect(8,119,20,12,red,3);rect(143,76,32,14,ink,5);
         oval(171,83,7,7,snow);line(ink,4,49,153,86,160);
         line(chrome,4,19,125,71,117,99,133);line(ink,3,147,80,156,61);oval(156,58,9,6,ink)
       }
       const fx=bike?104+17*Math.cos(phase):130,fy=bike?160+17*Math.sin(phase):138;
       line('#202b40',17,83,92,122,102+(fy-145)*.6,fx,fy-5);line(ink,9,fx-4,fy,fx+12,fy);line(snow,3,fx-6,fy+5,fx+14,fy+5);
       const a=bike?110:94;
       line(skin,11,a,37,a-4,55);head(a,28,bike?'#dc3b23':'#151a2e');
       poly(bike?'#72b930':'#cf3764',58,87,a-15,45,a+5,48,a+9,71,94,99,63,96);
       line(skin,10,a+1,58,125,81,151,80);line(bike?'#b5f252':'#f06890',16,a,57,116,73);
       oval(151,80,7,6,skin);line('#263546',13,a-20,55,64,79)
     }else{
       const thar=type==='thar';
       const glass=grad(14,90,'#395369','#142639','#111825');
       const body=thar?grad(89,113,'#fd5747','#b51a23','#710f22','#c52d25'):grad(85,108,'#ffffff','#bbcbd4','#f7efe0','#c5c5c3','#5f6872');
       rect(30,H-73,228,48,ink,12);
       twice(()=>{
         rect(21,H-73,38,72,'#0b0f16',9);rect(28,H-58,24,56,'#191f26',4);
         for(let i=0;i<5;i++)line('#080e17',2,24,H-12-i*9,51,H-16-i*9);
         line(ink,8,10,88,30,98);rect(1,77,23,19,'#151c25',6);rect(3,79,16,6,'#516071',3)
       });
       const rear=thar?210:187;
       rect(19,89,250,rear-89,body,18);
       poly(thar?'#262a30':body,19,105,33,14,48,6,240,6,255,14,269,105);
       rect(34,18,220,81,glass,10);
       poly('#d6e9fa39',39,23,124,23,58,90,39,90);
       twice(()=>{rect(65,65,38,31,'#08111b',8);line('#535e68',3,30,34,22,93)});
       for(let i=0;i<7;i++)line('#edaf7f46',.9,41,33+8*i,247,33+8*i);
       rect(32,3,224,14,'#131822',6);
       rect(116,12,56,5,red,3);rect(122,13,44,2,'#ffb395');
       line(ink,5,148,91,217,72);line('#040708',4,161,80,231,72);
       if(thar){
         twice(()=>{
           rect(33,116,34,51,'#301622',6);rect(37,120,26,42,red,4);
           rect(42,125,16,32,'#850b17',4);rect(38,140,23,8,'#fff8ce',2);
           rect(11,183,54,32,'#252631',5);rect(15,190,41,7,red,2);
           line('#ff9581',2,30,104,90,104);line('#4c1523',3,75,104,75,175)
         });
         rect(20,180,248,38,grad(180,38,'#39414a','#11151c','#292f36'),8);
         oval(144,125,66,66,'#0c1016');
         for(let j=0;j<36;j++){
           const a=j*tau/36;
           line('#252933',6,144+51*Math.cos(a),125+51*Math.sin(a),144+64*Math.cos(a+.03),125+64*Math.sin(a+.03))
         }
         oval(144,125,49,49,'#141924');oval(144,125,42,42,'#737e87');oval(144,125,38,38,ink);
         for(let j=0;j<5;j++){
           const a=j*tau/5;
           for(const n of [-1,1])line(chrome,5,144+10*Math.cos(a),125+10*Math.sin(a),144+36*Math.cos(a+n*.24),125+36*Math.sin(a+n*.24))
         }
         oval(144,125,14,14,'#4b535c');oval(144,125,10,10,ink);
         logo('THAR',229,177,12,43,snow)
       }else{
         twice(()=>{
           rect(41,8,34,6,chrome,3);poly(ink,18,112,80,110,98,125,83,133,24,136);
           line('#ff2940',7,25,131,25,115,69,115,81,125,108,125);
           line('#ffb290',2,27,131,27,114,68,114,79,124,107,124);
           rect(29,142,35,6,chrome,2);rect(26,167,34,8,'#bb0a1c',3)
         });
         line('#313844',5,82,126,206,126);
         rect(23,178,242,22,'#202632',7);rect(54,186,180,14,chrome,5);
         logo('C R E T A',144,116,13,89,ink);
         line('#737f86',2,76,136,97,139,190,139,212,136)
       }
       const py=thar?192:148;
       rect(96,py,96,22,ink,4);rect(99,py+2,90,18,snow,2);
       logo(thar?'KA 01 BLR':'KA 03 BLR',144,py+16,16,82,ink);
       if(night)for(const x of [46,242]){
         const bloom=c.createRadialGradient(x,py-35,1,x,py-35,51);
         bloom.addColorStop(0,'#ff8050bb');bloom.addColorStop(1,'#ff242100');oval(x,py-35,51,51,bloom)
       }
     }
     if(night){c.globalCompositeOperation='source-atop';rect(0,0,W,H,'#06112b38')}
   })
 }
 function roadSUV(type,night){
   const key=type+'.road.'+!!night;
   if(!cache.has(key))cache.set(key,paint({type,kind:'suv',side:1},0,night));
   return cache.get(key)
 }
 return {streetTick,streetItems,roadSUV}
})();
