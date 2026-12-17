'use strict';
// Independent street graph in metres. These small, playable districts are
// fictional compressions of each city, never geographic navigation data.
const roam58=(()=>{
 const places=[
  {city:'Bengaluru',name:'Cooke Town',id:'cooke',stops:['Bakery lane','Hutchins Road','Frazer Town','Wheeler Road','Ulsoor Lake','Market cross'],x:[-254,-116,0,108,262],z:[-216,-92,0,117,218],cut:1},
  {city:'Kolkata',name:'Salt Lake',id:'kol-saltlake',stops:['Broadway','Sector V','City Centre','Stadium gate','Karunamoyee','Central Park'],x:[-246,-111,0,138,249],z:[-259,-129,0,122,245],cut:2},
  {city:'Delhi',name:'South Delhi',id:'outer-del',stops:['Munirka','Hauz Khas','Panchsheel','Nehru Place','JNU Road','Outer Ring Road'],x:[-325,-145,0,155,321],z:[-198,-98,0,99,219],cut:3}
 ];
 const PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const slot='district58';
 let pending=null,choice=0;
 function create(i){
  const p=places[i],x=p.x,z=p.z,roads=[],nodes=[],crossings=[];
  // A narrower continuous shortcut crosses the middle three blocks.
  const cut=(z[p.cut]+z[p.cut+1])/2;
  const rows=[...z,cut].sort((a,b)=>a-b);
  const at=(a,b)=>nodes.find(t=>t.x===a&&t.z===b);
  function link(a,b,width){
    if(!a||!b)return;
    const length=dist(a,b);
    a.edges.push([b,length]);b.edges.push([a,length]);
    roads.push({a,b,width,length,h:a.z===b.z})
  }
  for(const v of rows)for(const u of x){
    if(v===cut&&(u===x[0]||u===x[4]))continue;
    const n={x:u,z:v,edges:[]};nodes.push(n);crossings.push(n);
    const left=x.indexOf(u)-1,up=rows.indexOf(v)-1;
    link(at(x[left],v),n,v===cut?4.5:v===0?10:8);
    link(at(u,rows[up])||(rows[up]===cut?at(u,rows[up-1]):null),n,u===0?10:8)
  }
  const stop=(name,u,v,type='visit')=>({name,x:x[u]-9,z:z[v]+25,type,node:at(x[u],z[v])});
  const stops=[stop(['Filter coffee','Chai & rolls','Paratha stop'][i],2,2,'cafe'),stop('Petrol pump',1,1,'pump'),
   stop('Workshop',3,3,'work'),...[[1,3],[4,1],[0,2],[3,0],[4,3],[1,0]].map(([u,v],j)=>stop(p.stops[j],u,v))];
  return {p,i,roads,nodes,crossings,stops,cut,x:-3,z:78,a:0,km:0,reverse:false,seen:[],goal:0,fleet:[],stamp:-1,hold:0}
 }
 function onRoad(s,x,z){
   for(const r of s.roads){
     const h=r.width-.6;
     if(x>=r.a.x-h&&x<=r.b.x+h&&z>=r.a.z-h&&z<=r.b.z+h)return true
   }
   return s.stops.some(p=>Math.abs(p.x-x)<4.8&&Math.abs(p.z-z)<12)
 }
 // Recalculate a path from either end of the nearest road rather than
 // prescribing turns. Miss a junction and the next one becomes usable.
 function guide(s){
   const dest=s.stops[s.goal],apron={x:dest.node.x,z:dest.z};let nearest,score=Infinity;
   for(const r of s.roads){
    const d=Math.hypot(s.x-clamp(s.x,r.a.x,r.b.x),s.z-clamp(s.z,r.a.z,r.b.z));
    if(d<score){score=d;nearest=r}
   }
   if(!nearest.h&&nearest.a.x===dest.node.x&&dest.z>=nearest.a.z&&dest.z<=nearest.b.z)return [s,...(dist(s,dest)<13?[]:[apron]),dest];
   const open=new Set(s.nodes),cost=new Map(),parent=new Map();
   for(const n of [nearest.a,nearest.b])cost.set(n,dist(s,n));
   while(open.size){
    let n,low=Infinity;
    for(const v of open)if(cost.get(v)<low){n=v;low=cost.get(v)}
    if(!n)break;
    open.delete(n);
    for(const [v,d] of n.edges)if(open.has(v)&&low+d<(cost.get(v)??Infinity)){cost.set(v,low+d);parent.set(v,n)}
   }
   let n=dest.node;
   for(const [v] of n.edges)if(v.x===n.x&&v.z>dest.z&&cost.get(v)+dist(v,dest)<cost.get(n)+dist(n,dest))n=v;
   const path=[apron,dest];while(n){path.unshift(n);n=parent.get(n)}
   return [s,...path]
 }
 function load(i){
   const s=create(i),d=storage.get(slot,{})?.[i];
   if(Array.isArray(d?.seen))s.seen=[...new Set(d.seen.filter(k=>Number.isInteger(k)&&s.stops[k]))];
   if(Number.isFinite(d?.km)&&d.km>0)s.km=d.km;
   if(Number.isInteger(d?.goal)&&s.stops[d.goal])s.goal=d.goal;
   if([d?.x,d?.z,d?.a].every(Number.isFinite)&&onRoad(s,d.x,d.z))Object.assign(s,{x:d.x,z:d.z,a:wrap(d.a)});
   return s
 }
 function save(g){
  const s=g.roam,data=storage.get(slot,{})||{};
  data[s.i]={x:s.x,z:s.z,a:s.a,goal:s.goal,km:s.km,seen:s.seen};
  storage.set(slot,data)
 }
 function open(city){
   const idx=places.findIndex(p=>p.city.toLowerCase()===String(city||routes[ri].city).toLowerCase());
   choice=idx<0?0:idx;const s=load(choice);panel='roam58';
   sheet('Free roam','<section class="district58"><div class="pick58">'+places.map((p,i)=>'<button data-cmd="district'+i+'" aria-pressed="'+(choice===i)+'">'+p.city+'</button>').join('')+'</div>'+
    '<h4>'+s.p.name+'</h4><p>'+s.seen.length+' of 9 stops visited · '+s.km.toFixed(1)+' km · '+cars[ci].name+'</p>'+
    '<canvas id="big58" width="720" height="364" aria-label="District street map"></canvas>'+
    '<p>Take any turn. Stop in a marked bay to check in or repair. Tap the map to change destination. Slow down and press U or tap R to reverse.</p>'+
    btn('explore58',s.km>0?'Continue exploring':'Start exploring',true)+
    (s.km>0?btn('reset58','Start at the central junction'):'')+
    '<p class="note">Solo · Fictional street layouts inspired by each city. No race clock or entry cost.</p></section>');
   mapCanvas($('#big58'),s,true)
 }
 function launch(fresh){
   const s=load(choice);if(fresh)Object.assign(s,{x:-3,z:78,a:0,goal:0});
   if(typeof career!=='undefined')career.setBrowse(false);
   if(prefs.job)clearJob();
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo'});
   dismiss();welcome.garage();showRoute(routes.findIndex(r=>r.id===s.p.id));
   pending=s;try{start()}finally{pending=null}
 }
 function bind(g){
   const s=pending,nav=$('#roamNav');
   if(nav)nav.hidden=!s;
   $('#race')?.classList?.toggle('roaming',!!s);
   if(!s)return;
   g.roam=s;g.x=0;g.quickStart=true;g.wait=.72;
   g.mission=null;g.route.name=s.p.name;
   const n=prefs.density==='empty'?0:prefs.density==='light'?6:prefs.density==='jam'?24:14;
   const types=['cab','auto','creta','bike','bus','van','thar','swiggy'];
   for(let i=0;i<n;i++){
    const r=s.roads[(i*7+4)%s.roads.length];if(r.width<5)continue;
    s.fleet.push({r,t:.25+.46*(i%4)/4,dir:i%2?1:-1,v:6+i%6,speed:6+i%6,type:types[(i+s.i)%types.length],slot:i})
   }
   fleet(s,0);s.path=guide(s)
 }
 function leave(g){save(g);$('#roamNav').hidden=true;$('#race').classList.remove('roaming')}
 function paused(g){
   const s=g.roam;panel='pause';
   sheet('Free roam',framePace.summary(g)+'<section class="district58"><p>'+s.p.name+' · '+s.km.toFixed(1)+' km · '+s.seen.length+'/9 visited</p>'+
    btn('resume','Continue',true)+btn('map','Choose a stop')+btn('turn58','Turn car around')+btn('settings','Drive settings')+btn('home45','Save and return home')+'</section>')
 }
 function choose(g){
   const s=g.roam;panel='choose58';
   sheet('Choose a stop','<section class="district58"><canvas id="big58" width="720" height="364" aria-label="Streets and stops"></canvas><div class="dest58">'+s.stops.map((d,j)=>
    '<button data-cmd="stop58-'+j+'" aria-pressed="'+(s.goal===j)+'">'+(j+1)+' · '+d.name+'<small>'+(s.seen.includes(j)?'Visited · ':'')+Math.round(dist(d,s))+' m away</small></button>').join('')+'</div>'+btn('resume','Continue')+'</section>');
   mapCanvas($('#big58'),s,true)
 }
 function action(a){
   if(a==='roam58'&&mode==='home'){open();return true}
   if(panel==='roam58'&&mode==='home'){
    if(/^district[0-2]$/.test(a)){open(places[+a.at(-1)].city);return true}
    if(['explore58','reset58'].includes(a)){launch(a==='reset58');return true}
    if(a==='close'){dismiss();welcome.show(true);return true}
   }
   if(!g?.roam)return false;
   const s=g.roam;
   if(a==='map'){if(mode==='drive'||mode==='count')pause();choose(g);return true}
   if(a==='turn58'&&mode==='paused'){s.a=wrap(s.a+PI);s.reverse=false;g.v=0;g.steer=0;resume();return true}
   if(a==='reverse58'){
    if(g.v>7)message('Slow below 7 km/h','bonus',1.1);
    else {g.v=0;s.reverse=!s.reverse;message(s.reverse?'Reverse · hold accelerator':'Drive','bonus',1)}
    return true
   }
   if(panel==='choose58'&&/^stop58-[0-8]$/.test(a)){
    s.goal=+a.at(-1);s.hold=0;s.path=guide(s);s.stamp=-1;save(g);resume();return true
   }
   return false
 }
 function fleet(s,dt){
   let contact=null;
   for(const t of s.fleet){
     const {r}=t,near=dist(s,t)<12;
     t.brake=near;t.v+=(near?0-t.v:t.speed-t.v)*Math.min(1,dt*4);
     t.t+=t.v*t.dir*dt/r.length;
     if(t.t>1||t.t<0){
      const node=t.t>1?r.b:r.a,next=s.roads.filter(k=>k!==r&&k.width>=6&&(k.a===node||k.b===node));
      t.turn=(t.turn||0)+1;t.r=next[(t.slot+t.turn)%next.length]||r;
      t.dir=t.r.a===node?1:-1;t.t=t.dir===1?0:1
     }
     const road=t.r;
     t.x=road.a.x+((road.b.x-road.a.x)*t.t)+(road.h?0:t.dir*3.35);
     t.z=road.a.z+((road.b.z-road.a.z)*t.t)-(road.h?t.dir*3.35:0);
     t.heading=road.h?PI*.5*t.dir:t.dir<0?0:PI;
     if(Math.hypot(t.x-s.x,t.z-s.z)<(t.type==='bus'?4.5:2.7))contact=t
   }
   return contact
 }
 function advance(s,speed,steer,dt,wheel=2.72,grip=1,assist=false){
   const v=(s.reverse?-1:1)*speed/3.6;
   const rack=.62/(1+speed*speed*.00044);
   const turn=clamp(v*Math.tan(steer*rack)/wheel,-1.94*grip,1.94*grip);
   s.a=wrap(s.a+turn*dt);
   const snap=wrap(Math.round(s.a/(PI/2))*PI/2-s.a);
   if(assist&&Math.abs(steer)<.09&&Math.abs(snap)<.23&&speed>4)s.a+=snap*Math.min(1,dt*3.6);
   const dx=Math.sin(s.a)*v*dt,dz=-Math.cos(s.a)*v*dt;
   if(!onRoad(s,s.x+dx,s.z+dz))return false;
   s.x+=dx;s.z+=dz;s.km+=Math.abs(v)*dt*.001;return true
 }
 function step(g,dt,input,entry){
   const s=g.roam;
   if(!g.counted&&g.v>0){g.counted=true;activity.send('plays',g.car.id)}
   g.steer+=(input-g.steer)*(1-Math.exp(-dt*10));
   g.v=Math.min(g.v,s.reverse?24:g.boost?137:102);
   g.longG=clamp((g.v-entry)/dt/35,-1,1);g.peak=Math.max(g.v,g.peak);
   const ok=advance(s,g.v,g.steer,dt,g.chassis?.wheelbase,(prefs.rain?.84:1)*collisionDamage.grip(g),g.assist);
   const hit=fleet(s,dt);
   if((!ok||hit)&&!g.inv&&g.v>10){
    const loss=g.v*.7;
    collisionDamage.add(g,{zone:s.reverse?'rear':'front',loss,mass:hit?1650:4200});
    if(hit)collisionDamage.vehicle(hit,'rear',loss,0,1700);
    impact(.26)
   }
   if(!ok){g.v=0;if(!s.blocked){message('Kerb · tap '+(s.reverse?'D':'R')+' to pull away','bonus',1.3);s.blocked=true}}
   else if(g.v>4)s.blocked=false;
   g.dist=(g.dist+g.v*dt/3.6)%Math.max(200,g.route.length-45);
   g.yaw=0;g.vx=0;g.bump=0;
   const j=s.stops.findIndex(d=>dist(s,d)<6.7);
   if(j<0||g.v>=4){s.hold=0;s.docked=-1}
   else if(j!==s.docked&&(s.hold+=dt)>.55){
    s.docked=j;const d=s.stops[j];
    if(!s.seen.includes(j))s.seen.push(j);
    if(['work','pump'].includes(d.type))collisionDamage.repair(g);
    g.charge=1;
    message(d.type==='pump'||d.type==='work'?'Repair complete':d.name+' · '+s.seen.length+'/9','bonus',2.4);
    if(j===s.goal){const n=s.stops.findIndex((d,k)=>!s.seen.includes(k));s.goal=n<0?(j+1)%9:n}
    save(g)
   }
   if(g.time-s.savedAt>=12||s.savedAt==null){s.savedAt=g.time;save(g)}
   return false
 }
 function local(g){
   return {pos:(z,x=0,y=0)=>({x,y,z:g.dist-z,slope:0,yaw:0,elev:0}),dir:g.roam.a,slope:0}
 }
 function mapCanvas(el,s,large){
   if(!el)return;
   const w=el.width=large?720:260,h=el.height=large?364:230,c=el.getContext('2d');
   const scale=Math.min(w/(s.p.x[4]-s.p.x[0]+100),h/(s.p.z[4]-s.p.z[0]+90));
   c.fillStyle='#091625';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
   function line(points,color,width){
    c.strokeStyle=color;c.lineWidth=width/scale;c.beginPath();for(const p of points)c.lineTo(p.x,p.z);c.stroke()
   }
   for(const r of s.roads)line([r.a,r.b],r.width<6?'#55778c':'#39586e',r.width<6?2:large?8:5);
   line(guide(s),'#70e0fc',large?4:3);
   for(const [j,d] of s.stops.entries()){
    c.fillStyle=j===s.goal?'#d1ff30':s.seen.includes(j)?'#72dfb1':'#e6edf5';c.beginPath();c.arc(d.x,d.z,(large?13:j===s.goal?7:4)/scale,0,2*PI);c.fill();
    if(large){c.fillStyle='#152332';c.font='bold '+15/scale+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(j+1,d.x,d.z)}
   }
   c.translate(s.x,s.z);c.rotate(s.a);c.fillStyle='#ff8145';c.strokeStyle='#fff';c.lineWidth=2/scale;
   c.beginPath();c.moveTo(0,-13/scale);c.lineTo(9/scale,10/scale);c.lineTo(0,6/scale);c.lineTo(-9/scale,10/scale);c.closePath();c.fill();c.stroke()
 }
 function map(g,force){
   const s=g.roam;
   if(!force&&s.stamp>=0&&g.time-s.stamp<.15)return;
   s.stamp=g.time;mapCanvas($('#miniMap'),s,false);s.path=guide(s);
   const d=s.stops[s.goal],near=dist(s,d)<11;
   let n=s.path[1];if(dist(s,n)<10)n=s.path[2]||d;
   const a=wrap(Math.atan2(n.x-s.x,s.z-n.z)-s.a);
   const cue=Math.abs(a)>2.39?'↶':a>.49?'→':a<-.49?'←':'↑';
   const length=s.path.slice(1).reduce((v,n,i)=>v+dist(s.path[i],n),0);
   $('#nav58').textContent=near?'Stop in bay':cue+'  '+Math.ceil(length)+' m';
   $('#nextStop').textContent=(s.goal+1)+' · '+d.name;
   $('#left').textContent=s.seen.length+'/9 stops';
   $('#clock').textContent=s.km.toFixed(1)+' km'
 }
 function hud(g){
   const s=g.roam;
   if(Math.round(steeringInput()*100)!==lastStickPercent)paintStick();
   driveConditions(g);roadSim.hud(g);if(g.motorState)powertrain.hud(g);collisionDamage.hud(g);
   $('#speed').textContent=Math.round(g.v);$('#charge').style.width=g.charge*100+'%';
   $('#gear58').textContent=s.reverse?'D':'R';$('#gear58').setAttribute('aria-pressed',String(s.reverse));
   $('#driveFeedback').textContent=s.reverse?'Reverse':g.brake?'Braking':'Free roam';
   if(boostLabel)boostLabel.textContent='Boost';
   map(g,false)
 }
 function overhead(g,c,w,h){
   const s=g.roam;
   c.save();c.fillStyle='#263f37';c.fillRect(0,0,w,h);c.translate(w*.5,h*.64);c.scale(h/175,h/175);c.rotate(-s.a);c.translate(-s.x,-s.z);
   for(const r of s.roads){
    c.strokeStyle='#485262';c.lineWidth=r.width*2;c.beginPath();c.moveTo(r.a.x,r.a.z);c.lineTo(r.b.x,r.b.z);c.stroke();
    c.strokeStyle='#f9dc67';c.lineWidth=.21;c.stroke()
   }
   for(const d of s.stops){c.fillStyle=d===s.stops[s.goal]?'#ceff39':'#fabb43';c.fillRect(d.x-3,d.z-4,6,8)}
   for(const t of [...s.fleet,s]){
    c.save();c.translate(t.x,t.z);c.rotate(t===s?s.a:t.heading);c.fillStyle=t===s?'#fff':'#eca038';c.fillRect(-1.25,-2.55,2.5,5.1);c.fillStyle='#122233';c.fillRect(-1,-1,2,1);c.restore()
   }
   c.restore()
 }
 return {open,bind,action,local,paused,step,hud,leave,save,map,overhead,create,guide,advance,onRoad}
})();
