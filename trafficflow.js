'use strict';
// A marker denotes a busy crossing/merge in this game. Elevated decks and
// rural approaches use the same pressure model without extra street signals.
const crowdedJunctions = new Set([
  'Hebbal','Manyata Tech Park','Nagawara','Hennur','Kalyan Nagar','Banaswadi',
  'Tin Factory','KR Puram','KR Puram Bridge','Mahadevapura','Marathahalli',
  'Kadubeesanahalli','Ecospace','Bellandur','Iblur','HSR Layout','Silk Board',
  'BTM Layout','Jayadeva','Sarakki','Kathriguppe','Nayandahalli','Sumanahalli',
  'Goraguntepalya','BEL Circle','Esteem Mall','Jakkur Cross','Yelahanka',
  'Sadahalli Toll','Trumpet Interchange','Airport City','Bommanahalli','Hosa Road',
  'Electronic City','Madiwala','Adugodi','Kudlu Gate','Bakery Corner','Market Street','Frazer Town','Trinity Circle',
  'Ejipura','Sony World','Koramangala 5th Block','Shivajinagar','Cubbon Road',
  'Lavelle Road','Domlur Flyover','Embassy GolfLinks','Dhaula Kuan','AIIMS',
  'South Extension','Ashram','Sarai Kale Khan','Munirka','Nehru Place','Modi Mill'
]);
function trafficHotspot(route,i) {
  return crowdedJunctions.has(route.stops[i]) || route.points[i]?.[3]==='toll';
}

// Integrate a travel-time axis q. Travelling one unit of q covers less road
// at a junction. Approaching vehicles slow and bunch together; the queue
// naturally opens up again as they leave it, with no mid-screen spawning.
function trafficRoad(route,light) {
  const step=16, n=light?2:Math.ceil((route.length+860)/(.8*step))+2;
  const z=new Float64Array(n), pressure=new Float32Array(n);
  const stops=[];
  for(let i=0;i<route.marks.length;i++){
    if(trafficHotspot(route,i))stops.push(route.marks[i])
  }
  const urban=!!route.urban,local=route.theme==='local',rural=route.theme==='country';
  let cursor=0;
  for(let j=0;j<n;j++){
    const at=z[j];
    while(cursor<stops.length && stops[cursor]<=at)cursor++;
    const since=cursor?at-stops[cursor-1]:Infinity;
    const until=cursor<stops.length?stops[cursor]-at:Infinity;
    // Heavy approaches and a longer downstream platoon from the signal.
    const queue=light?0:Math.max(0,Math.min(1,(330-since)/200),.74*Math.min(1,(235-until)/170));
    const progression=light?0:Math.min(1,cursor/5)*(urban?1:local?.45:rural?.1:.3);
    pressure[j]=.48*queue+.21*progression;
    if(j<n-1)z[j+1]=at+step*(1-.16*queue-.04*progression);
  }
  const last=n-1;
  function index(q){return Math.max(0,Math.min(last-1,Math.floor(q/step)))}
  function world(q){
    const i=index(q);
    return z[i]+(q/step-i)*(z[i+1]-z[i]);
  }
  function scale(q){
    const i=index(q);
    return (z[i+1]-z[i])/step;
  }
  function coordinate(at){
    let lo=0,hi=last;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(z[mid]<=at)lo=mid;else hi=mid;
    }
    return step*(lo+(at-z[lo])/(z[lo+1]-z[lo]))
  }
  return {world,scale,coordinate,heat:q=>pressure[index(q)]}
}

function prepareTraffic(g,density='normal'){
  g.traffic=[];
  g.trafficFlow=null;
  if(density==='empty')return;
  const r=g.route, lanes=r.lanes;
  const live=density==='live',light=density==='light';
  const country=r.theme==='country',local=r.theme==='local';
  const highway=r.deck==='airport'||r.deck==='elevated'||r.deck==='double';
  const base=country?21:highway?19:local?10:r.urban?12:15;
  const spacing=light?Math.min(228,r.traffic*1.85):Math.max(140,r.traffic+12);
  const h=gameHour(),school=(h>=7&&h<=10)||(h>=14&&h<=17);
  const mix=country?['truck','truck','van','cab','truck','cab']:
    highway?['cab','van','cab','van','bus']:
    r.urban?['auto','cab','swiggy','cab','bike','zomato',school?'school':'bus','bus','cab']:
    local||r.city==='Delhi'?['auto','cab','van','auto','cab']:
    ['auto','cab','bus','van','cab',school?'school':'bus','cab','swiggy','zomato','bus'];
  const seed=851+Math.imul(r.i+1,124953);
  const road=trafficRoad(r,light);
  const f=g.trafficFlow={road,live,light,spacing,base,speed:base,
    time:g.time||0,pressure:0};
  // All vehicles in a packet share an escape lane. On three-lane roads an
  // outer pair can leave the middle open; a middle packet leaves both edges
  // clear. Thus at most one lane change is required between adjacent packs.
  f.create=function(packet,slot,at,back=false){
    const group=Math.floor(packet/lanes), j=packet-group*lanes;
    const shuffle=generator(seed^Math.imul(group,0x9e3779b9));
    const lane=(Math.floor(shuffle()*lanes)+j*(shuffle()<.5?1:lanes-1))%lanes;
    const rng=generator(seed^Math.imul(packet,0x85ebca6b));
    const origin=at+(packet?(rng()-.5)*(light?.07*spacing:6):0);
    const traffic=clamp(f.load+road.heat(origin),0,1);
    // Fix the size once the pack enters the simulation, beyond draw range.
    // Even sustained congestion never seals a full row at the same distance.
    const count=light||packet===-1?1:1+Math.floor(traffic*2.95+rng());
    if(back)slot-=count-1;
    const vehicles=[];
    for(let i=0;i<count;i++){
      const other=lanes===3&&lane!==1&&i%2&&rng()<.85;
      const x=((other?2-lane:lane)-(lanes-1)*.5)*3.65;
      const type=mix[Math.floor(rng()*mix.length)];
      const q=origin+i*15;
      vehicles.push({slot:slot+i,packet,q,x,type,
        phase:rng()*Math.PI*2,omega:.15+rng()*.13,z:road.world(q),v:f.speed,speed:f.speed*road.scale(q),
        hit:false,scored:false,armed:false})
    }
    return vehicles
  };
  moveTraffic(g,0);
}

function moveTraffic(g,dt){
  const f=g.trafficFlow;
  if(!f)return;
  const r=g.route,reading=g.reading;
  const congestion=f.live&&Number.isFinite(reading?.congestion)?clamp(reading.congestion,0,1):.3;
  const observed=f.live&&reading?.live&&reading.speed>0;
  const slow=observed?clamp((24-reading.speed)/23,0,1):congestion;
  const district=r.urban?.065:r.theme==='country'?-.09:0;
  f.load=f.light?0:f.live?clamp(.025+district+.78*congestion+.29*slow,0,1):.20+district;
  const estimate=f.base*(1.14-.82*congestion);
  // Speeds on the feed include bus stops. Blend this proxy with the road's
  // own free-flow speed rather than driving every vehicle at bus speed.
  const desired=f.live?Math.max(3.6,observed?.42*estimate+.58*reading.speed/3.6:estimate):f.base;
  if(!g.traffic.length)f.speed=desired;
  else f.speed+=clamp(desired-f.speed,-2.2*dt,1.6*dt);
  f.time+=dt;
  const list=g.traffic,road=f.road;
  const q=road.coordinate(g.dist);
  f.pressure=clamp(f.load+road.heat(q),0,1);
  // Add and remove whole packs beyond the 265 m view and the 90 m mirror.
  const near=q-140,far=q+352;
  while(list.length&&list[0].q<near-290) {
    const packet=list[0].packet;
    while(list.length&&list[0].packet===packet)list.shift();
  }
  while(list.length&&list[list.length-1].q>far+310) {
    const packet=list[list.length-1].packet;
    while(list.length&&list[list.length-1].packet===packet)list.pop();
  }
  if(!list.length)list.push(...f.create(0,0,road.coordinate(g.dist+76)));
  while(list[0].q>near)list.unshift(...f.create(list[0].packet-1,list[0].slot-1,list[0].q-f.spacing,true));
  while(list[list.length-1].q<far){
    const last=list[list.length-1];
    let j=list.length-1;
    while(j>0&&list[j-1].packet===last.packet)j--;
    list.push(...f.create(last.packet+1,last.slot+1,Math.max(list[j].q+f.spacing,last.q+89)))
  }
  // Resolve leaders first. Even if a red light splits a pack, between
  // different packets the 85-unit headway leaves at least 68 m to steer.
  const lights=[];
  if(typeof signalState==='function'){
    for(let i=1;i<r.marks.length-1;i++){
      if(r.marks[i]<list[0].z)continue;
      if(r.marks[i]>list[list.length-1].z+110)break;
      const light=signalState(g,i);
      if(light&&light.color!=='green')lights.push(light);
    }
  }
  for(let i=list.length-1;i>=0;i--){
    const t=list[i],lead=list[i+1];
    if(t.deflect){
      t.deflect*=Math.exp(-dt*2.2);
      t.x=t.trackX+t.deflect;
    }
    const wave=t.phase+f.time*t.omega;
    let desired=f.speed+(f.light?9:2)*t.omega*Math.cos(wave);
    let limit=Infinity;
    let brakes=0;
    if(lead){
      limit=lead.q-(lead.packet===t.packet?13:85);
      brakes=lead.v;
    }
    for(const light of lights){
      if(light.z<=t.z)continue;
      const stop=road.coordinate(light.z-4);
      if(light.color==='amber'&&stop-t.q<t.v*t.v/9+.4)break;
      if(stop<limit){
        limit=Math.max(t.q,stop);
        brakes=0;
      }
      break;
    }
    // Brake in advance, then accelerate away smoothly as the queue moves.
    const gap=Math.max(0,limit-t.q);
    desired=Math.min(desired,Math.sqrt(brakes*brakes+9*gap));
    t.v+=clamp(desired-t.v,-6*dt,2.4*dt);
    const shift=Math.min(t.v*dt,gap);
    if(dt>0&&shift<t.v*dt)t.v=shift/dt;
    t.q+=shift;
    t.z=road.world(t.q);
    t.speed=t.v*road.scale(t.q);
  }
  for(const t of list){
    const gap=t.z-g.dist;
    if(t.passed===undefined) {
      t.passed=gap<9;
      t.armed=!t.passed;
    }
    if(t.passed) {
      if(gap<-.5) continue;
      // Re-enter view alongside, never on top of a slow or stationary player.
      // When stopped astride a two-lane centre line only a narrow car fits.
      if(Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46+.08) {
        t.x=(g.x>0?-1:1)*(g.route.lanes-1)*3.65*.5;
        if(Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46) t.type='van';
      }
      t.passed=false;
      t.armed=false;
    }
    if(gap>=9) t.armed=true;
    const dx=Math.abs(t.x-g.x), width=g.car.width+widths[t.type];
    const range=['bike','swiggy','zomato'].includes(t.type)?2.95:t.type==='auto'?3.45:4.25;
    if(t.armed && gap<range && gap>-.6 && dx<width*.46){
      if(!t.hit&&!g.inv)trafficImpact(g,t,gap,dx,width,range);
      // Once a car has been caught, keep it in front until the player changes lanes.
      if(t.hit&&gap>range*.58&&dx<width*.41){
        g.dist=Math.max(g.dist-g.v*dt/3.6,Math.min(g.dist,t.z-range*.68));
        g.v=Math.min(g.v,Math.max(0,t.speed*3.6+(gap-range*.68)*11));
        if(g.v<21&&Math.abs(g.steer)>.15){
          const wall=g.route.lanes*1.825+.175-g.car.width/2;
          g.x=clamp(g.x+g.steer*1.8*dt,-wall,wall)
        }
      }
    }
    if(gap<-2) {
      t.passed=true;
      if(t.armed && !t.hit && !t.scored) {
        t.scored=true;
        g.passes++;
        const close=dx<width*.5+.6;
        if(sound.enabled)sound.motor?.pass(close);
        g.charge=Math.min(1,g.charge+(close?.25:.09));
        if(close && !g.inv) {
          message('Near miss  +25%','bonus',.65);
          sound.tick(650,.2,'sine',.16,1120);
        }
      }
    }
  }
}


// Resolve contact along the road and across it independently. A glancing touch
// transfers lateral momentum, a square hit closes the speed gap with the lead car.
function trafficImpact(g,t,gap,dx,width,range){
 const closing=Math.max(0,g.v-t.speed*3.6),side=clamp(dx/(width*.46),0,1);
 const other=({auto:510,cab:1280,van:1610,bike:245,zomato:250,swiggy:250,school:7300,bus:9800,truck:12600})[t.type]||1450;
 const mass=other/(other+g.car.weight),angle=gap<range*.62?1:side*side;
 const dir=Math.sign(g.x-t.x)||-Math.sign(t.x)||1;
 const kick=clamp((.45+.024*closing+Math.abs(g.vx)*.73)*(.29+angle)*(.6+mass),.2,6.5);
 const loss=Math.min(g.v,closing*(.37+.61*mass)*(1-.8*angle)+Math.abs(g.vx)*2.4);
 t.hit=true;
 const speed=g.v;
 impact(1-loss/Math.max(.1,speed));
 g.v=Math.max(0,speed-loss);
 g.charge=Math.max(0,g.charge-Math.min(.42,.04+loss/340));
 g.vx=dir*kick;
 g.yaw=dir*kick*.043;
 g.transfer=Math.min(1,kick*.17);
 g.flash=clamp(.05+loss/300+kick/65,.07,.41);
 g.inv=.48;
 t.trackX=t.x;
 t.deflect=-dir*Math.min(.61,kick*.19*(1-mass));
 t.x+=t.deflect;
 // The queue solver still caps the other vehicle's motion at the next stop.
 t.v+=Math.min(6,closing/3.6*(1-mass)*.67*(1-angle));
 message((angle>.57?'Sideswipe':'Rear impact')+(g.mission||g.daily?'  +3 s':''),'hit',.78)
}
