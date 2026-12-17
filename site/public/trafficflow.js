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
const kolkataQueues=new Set(['Howrah Station','Burrabazar','Esplanade','Gariahat','Ruby Crossing','Baguiati','Karunamoyee','Salt Lake Sector V','Ultadanga']);
function trafficRoad(route,light,city='') {
  const step=16, n=light?2:Math.ceil((route.length+860)/(.8*step))+2;
  const z=new Float64Array(n), pressure=new Float32Array(n);
  const stops=[];
  for(let i=0;i<route.marks.length;i++){
    if(trafficHotspot(route,i)||city==='Kolkata'&&kolkataQueues.has(route.stops[i]))stops.push(route.marks[i])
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

// Only an interval is inferred, not exact stop positions or live timings.
// Median of the 27 consecutive distance_on_station gaps on the 210-N up
// sample, rounded to metres. https://github.com/traffic-kowshik/traffic-data-bengaluru/blob/main/data/bmtc/samples/06_route_details.json
// Keep stops anchored to the route when a section is selected or reversed.
// Inspired by github.com/venkanna37/Drives (signals and divided roads),
// exclude junctions and elevated sections from the game stop plan.
function busStops(g,road){
  const r=g.route,points=[],step=464;
  const offset=r.origin||0;
  for(let z=step/2+step*Math.ceil((offset-step/2)/step)-offset;z<r.length;z+=step){
    const pos=r.reverse?r.length-z:z;
    if(pos<80||pos>r.length-80||r.marks.some(mark=>Math.abs(pos-mark)<80))continue;
    if(g.path?.features?.some(f=>pos>f.from-25&&pos<f.to+25)||
       g.works?.some(w=>pos>w.start-55&&pos<w.end+50)||
       g.holes?.some(h=>Math.abs(pos-h.z)<38))continue;
    points.push(road.coordinate(pos))
  }
  return r.reverse?points.reverse():points
}

// Street traffic uses each vehicle's existing seeded phase. This never draws
// from the route RNG or consults wall time, even during a long-drive resume.
function streetDriver(t,city){
 const style=.5+.5*Math.sin(t.phase*3.17),bus=t.type==='bus',auto=t.type==='auto';
 const rider=widths[t.type]<1,cab=t.type==='cab';
 const heavy=bus||t.type==='school'||t.type==='truck';
 // Shorter gaps for filtering riders, a longer roll-off for a loaded bus.
 const pace=auto?.78+.10*style:rider?1.02+.15*style:cab?.96+.15*style:heavy?.91+.10*style:.98+.07*style;
 const launch=(auto?1.95:rider?3.1:cab?2.5:heavy?1.48:2.2)+style*.33;
 const delay=(rider?.08:auto?.19:heavy?.37:.21)+style*.15;
 const headway=(rider?.62:heavy?1.26:auto?.84:.94)+style*.14;
 const speedCap=auto?15.2:rider?21.5:bus?city==='Bengaluru'?22:20:Infinity;
 const patience=1.85+4.9*(.5+.5*Math.sin(t.phase*4.9+.39));
 const aggression=clamp(.66*style+.34*Math.cos(t.phase*2.78)**2,0,1);
 return {pace,launch,delay,headway,speedCap,waiting:0,patience,aggression,held:0}
}

// As the bay approaches, signal first and ease toward the left kerb. The
// lateral motion stays inside the lane, regardless of traffic on the right.
function pullToKerb(g,t,b,dt){
 if(dt<=0||t.hit||t.deflect||t.yielding||t.pullOut||t.x>=0||b.q-t.q>32)return;
 const home=b.home??t.x,edge=-g.route.lanes*1.825+widths[t.type]*.5+.17;
 const bus=t.type==='bus',reach=Math.min(bus?.34:.61,home-edge);
 if(reach<=0)return;
 const turn=clamp((32-(b.q-t.q))/22,0,1);
 const dest=home-reach*turn*turn*(3-2*turn),gap=t.z-g.dist;
 if(!yieldClear(g,t,dest)||gap>-12&&gap<Math.max(16,(g.v/3.6-t.speed)*1.25)&&g.x<t.x)return;
 b.home=home;
 const limit=(bus?.32:.62)*dt;
 t.x+=clamp(dest-t.x,-limit,limit)
}

// Check the path a rider or rickshaw will occupy, including a fast rival
// catching up from behind. A ghost is transparent to traffic.
function mergeCorridor(g,t,to,seconds){
 if(requestedLane(g,t,to))return false;
 const lo=Math.min(t.x,to),hi=Math.max(t.x,to);
 const crosses=o=>{
   if(!o||o.ghost||o.hidden||o.finishTime||!Number.isFinite(o.z))return false;
   const margin=(widths[t.type]+(o.w||o.car?.width||widths[o.type]||1.95))*.5+.36;
   if(o.x<lo-margin||o.x>hi+margin)return false;
   const z=o.z-t.z,next=z+((o.v!=null?o.v/3.6:o.speed||0)-t.speed)*seconds;
   return Math.min(z,next)<7&&Math.max(z,next)>-7
 };
 return !crosses(g.rival)&&!g.extraRivals?.some(crosses)&&!g.streetUsers?.some(crosses)&&
   !g.works?.some(w=>w.start<t.z+Math.max(10,t.speed*seconds)&&w.end>t.z-2)
}

// Reserve the lane the driver has signalled into. A car already ahead
// continues through, while a follower lifts off to leave a usable gap.
function requestedLane(g,t,to=t.x){
 if(!g.indicator||!g.trafficFlow?.casual||t.z<g.dist-34||t.z>g.dist+28)return false;
 const lane=g.x+Math.sign(g.indicator)*3.65;
 return lane>Math.min(t.x,to)-1.95&&lane<Math.max(t.x,to)+1.95
}

// The first SUV approaching from behind gives a short pair of flashes.
// It remains subject to queue, light and bumper limits throughout the pass.
function rearPass(g,t,dt,lights){
 const f=g.trafficFlow,gap=g.dist-t.z;
 if(!dt||t.passDone)return;
 if(t.hit||t.deflect||t.yielding||gap<trafficRange(t.type)||gap>70){
   if(t.overtake){t.overtake=null;t.passDone=true;t.lean=0}
   return
 }
 if(!t.overtake){
   if(gap>48||Math.abs(g.x-t.x)>1.7||g.v/3.6>t.speed+.2)return;
   const edge=(g.route.lanes-1)*1.825;
   const dest=t.x+(t.x+3.65<=edge?3.65:-3.65);
   if(Math.abs(dest)>edge||Math.abs(dest-g.x)<2.3||
      !rowdyCanMove(g,t,dest,lights)||!mergeCorridor(g,t,dest,2))return;
   t.overtake={from:t.x,to:dest,elapsed:0,pulse:0}
 }
 const m=t.overtake;
 if(!rowdyCanMove(g,t,m.to,lights)||!mergeCorridor(g,t,m.to,1.6)||
    Math.abs(m.to-g.x)<2.25){
   t.lean=0;return
 }
 m.elapsed+=dt;
 if(m.pulse<2&&m.elapsed>=m.pulse*.37){
   t.flashUntil=f.time+.19;
   rowdyToot(g,t,t.type,m.pulse++)
 }
 const p=clamp((m.elapsed-.48)/1.35,0,1);
 t.x=m.from+(m.to-m.from)*p*p*(3-2*p);
 t.lean=(m.to-m.from)*.013*Math.sin(2*Math.PI*p);
 if(p===1){t.overtake=null;t.passDone=true;t.lean=0}
}

function wetStreet(g){
 return g.wetness>.25||typeof prefs!=='undefined'&&prefs.rain
}

function streetZones(g,school,wet){
 const r=g.route,zones=[],kinds=[];
 if(wet)kinds.push('water');
 if(school)kinds.push('school');
 kinds.push('parked');
 for(let z=185;z<r.length-93;z+=29){
   if(r.marks.some(m=>Math.abs(m-z)<74)||g.path?.features?.some(f=>z>f.from-48&&z<f.to+50)||
      g.service?.stations?.some(m=>Math.abs(m-z)<110)||g.works?.some(w=>z>w.start-54&&z<w.end+57)||
      g.holes?.some(h=>Math.abs(h.z-z)<46)||g.trafficFlow.stops.some(q=>Math.abs(g.trafficFlow.road.world(q)-z)<65))continue;
   const kind=kinds[zones.length%kinds.length];
   const x=kind==='school'?0:kind==='water'?-(r.lanes-1)*1.825:-r.lanes*1.825-.58;
   zones.push({kind,z,x,start:z-7,end:z+7});
   z+=390
 }
 return zones
}

function cityPace(g,t,desired){
 const f=g.trafficFlow,scale=f.road.scale(t.q);
 if(t.rearSUV&&t.z<g.dist+26)desired*=1.2;
 if(t.departUntil>f.time&&t.type==='bus')desired*=1.16;
 if(t.duelling&&!t.pullOut?.elapsed&&!t.boarding){
   // A Kolkata service tries to close the gap to the next bus. The
   // ordinary leader solver still has the final say on spacing.
   const ahead=g.traffic.find(o=>o.type==='bus'&&o.z>t.z&&o.z-t.z<116);
   if(ahead){
     desired*=1+.26*clamp((ahead.z-t.z-10)/17,0,1);
     if(!t.challenged&&ahead.z-t.z<25&&t.z>g.dist&&t.z-g.dist<72&&t.speed>3){
       t.challenged=true;t.hornUntil=f.time+.39;
       if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx){
         sound.tick(232,.28,'triangle',.17,225);sound.tick(293,.21,'sawtooth',.09,288)
       }
     }
   }
 }
 if(t.z<g.dist&&requestedLane(g,t))
   desired=Math.min(desired,Math.max(0,g.v/3.6+(g.dist-t.z-12)*.46)/scale);
 for(const s of g.streetZones){
   if(t.z<s.start-45||t.z>s.end)continue;
   if(s.kind==='school'||s.kind==='water'&&wetStreet(g)&&Math.abs(t.x-s.x)<2){
     const cap=s.kind==='school'?7.4:6;
     desired=Math.min(desired,Math.sqrt(cap*cap+6*Math.max(0,s.start-t.z))/scale)
   }
 }
 return desired
}

// A few special vehicles replace ordinary through traffic. They inherit
// the same slot and lane, so no extra cars or RNG draws enter the grid.
function cityFleet(g,vehicles,packet,road,traffic){
 const f=g.trafficFlow,r=g.route;
 const through=t=>!t.merge&&!t.pullOut&&!t.boarding&&!t.rowdy&&!t.duelling&&!t.special&&t.type!=='school';
 if(packet>0&&packet%7===2){
   const unit=vehicles.find(through);
   if(unit){unit.type='van';unit.special='ambulance'}
 }
 if(f.region==='Bengaluru'&&packet%6===3){
   const tanker=vehicles.find(t=>through(t)&&t.type!=='bus');
   if(tanker){tanker.type='truck';tanker.special='tanker'}
 }
 // A rider eases up to an address and checks the next delivery at rest.
 // Keep shoulders clear at bridges, signals and active work sites.
 if(!vehicles.some(t=>t.boarding)&&packet%3===1){
   const courier=vehicles.find(t=>through(t)&&t.x<0&&widths[t.type]<1)||
     vehicles.find(t=>through(t)&&t.x<0&&t.type==='cab');
   if(courier){
     const q=courier.q+59,z=road.world(q);
     if(z<r.length-75&&!r.marks.some(m=>Math.abs(m-z)<65)&&
        !g.path?.features?.some(a=>z>a.from-35&&z<a.to+28)&&
        !g.works?.some(w=>z>w.start-46&&z<w.end+55)&&
        !g.streetZones.some(s=>Math.abs(s.z-z)<46)){
       if(widths[courier.type]>1||courier.type==='bike')courier.type=packet%2?'swiggy':'zomato';
       courier.special='courier';courier.boarding={q,left:2.1+traffic*.85}
     }
   }
 }
 for(const t of vehicles){
   if(t.type==='auto'){
     if(f.region==='Delhi')t.special='electric';
     if(t.boarding){t.boarding.fare=true;t.boarding.left+=.78+1.3*Math.abs(Math.sin(t.phase))}
   }
 }
 if(f.region==='Bengaluru'){
   const first=vehicles.find(t=>t.type==='bus'&&t.pullOut);
   if(first&&vehicles.some(t=>t!==first&&t.type==='bus'))first.duelling=true
 }
}

// Dispatch sound in simulation time. Per-driver patience changes when an
// impatient driver asks for space. A city-wide cooldown stops horn storms.
function citySignals(g,t,dt){
 const f=g.trafficFlow,d=t.driver,gap=t.z-g.dist;
 if(!dt||!d||Math.abs(gap)>86||t.hit)return;
 if(t.special==='ambulance'){
   if(!(t.sirenAt>f.time)){
     const high=t.highTone=!t.highTone;
     t.sirenAt=f.time+.55;t.flashUntil=f.time+.23;
     if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx)
       sound.tick(high?732:492,.54,'triangle',.09*clamp(1-Math.abs(gap)/98,.12,1),high?503:732);
     if(!t.announced&&Math.abs(gap)<62&&typeof message==='function'&&!(g.message>0)){
       t.announced=true;message(gap<0?'Ambulance behind · give way':'Ambulance · leave space','hit',1.3)
     }
   }
   return
 }
 if(t.boarding||t.rearSUV||t.pullOut||t.rowdy||t.yielding)return;
 const tail=gap<-7&&gap>-35&&Math.abs(t.x-g.x)<1.54&&g.v/3.6<t.speed+.8;
 d.held=tail||t.speed<1?d.held+dt:Math.max(0,d.held-3*dt);
 if(d.held<d.patience*(tail?.48:1)||d.aggression<.3||
    d.nextCall>f.time||f.nextCall>f.time||Math.abs(gap)>40)return;
 d.held=0;f.nextCall=f.time+3.6;d.nextCall=f.time+10;
 t.flashUntil=f.time+.24;t.hornUntil=f.time+.47;
 if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx){
   const hz=t.type==='bus'||t.type==='truck'?259:t.type==='auto'?472:365;
   sound.tick(hz,.11+d.aggression*.14,'triangle',.093,hz*.99)
 }
}

// Keep the emergency vehicle in the ordered queue. Drivers ahead signal,
// make lateral room and accelerate into the gap if road conditions allow.
// They never run a red, change lanes blindly or ignore a bumper limit.
function emergencyLane(g,t,unit,lights){
 const gap=t.z-unit.z;
 if(t===unit||t.hit||t.boarding||t.special==='ambulance'||t.yielding||t.deflect||
    t.returnLane!==undefined||t.pullOut||t.merge||t.rowdy||t.autoMove||t.filterMove||
    gap<8||gap>62||t.z-g.dist<12||Math.abs(t.x-unit.x)>2.45||
    lights.some(l=>l.z>=t.z&&l.z-t.z<32))return;
 if(t.clearUntil>g.trafficFlow.time)return;
 const edge=(g.route.lanes-1)*1.825,centre=Math.round((t.x+edge)/3.65)*3.65-edge;
 const side=Math.sign(t.x-unit.x)||Math.sign(t.x)||-1;
 const target=centre+side*Math.min(.83,1.825-widths[t.type]*.5-.18);
 if(side*(target-t.x)<.18||!yieldClear(g,t,target)||!mergeCorridor(g,t,target,1.3))return;
 t.yielding={home:t.x,target,elapsed:0,delay:.32,hold:3.8};
 t.clearUntil=g.trafficFlow.time+6.3
}

// Some left-edge riders are finishing a job before they merge. Schedule
// the stop once the driver can watch the approach and the whole departure.
function pickupAhead(g,t){
 const f=g.trafficFlow,gap=t.z-g.dist;
 if(!t.merge||t.merge.elapsed||t.packet<=0||t.x>=0||t.pickupChecked||
    t.hit||t.boarding||g.v>115||gap>102||gap<74||f.nextPickup>f.time)return;
 t.pickupChecked=true;
 const q=t.q+Math.max(21,t.v*t.v/8+6),z=f.road.world(q);
 if(z>g.route.length-98||g.route.marks.some(m=>Math.abs(z-m)<56)||
    g.path?.features?.some(a=>z>a.from-28&&z<a.to+31)||
    g.works?.some(w=>z>w.start-55&&z<w.end+47)||
    g.streetZones.some(s=>Math.abs(s.z-z)<39)||
    g.traffic.some(b=>b.boarding&&Math.abs(b.boarding.q-q)<65))return;
 const fare=t.type==='auto';
 t.boarding={q,left:(fare?2.62:1.89)+.81*Math.abs(Math.sin(t.phase)),fare};
 if(!fare)t.special='courier';
 f.nextPickup=f.time+11
}

function prepareTraffic(g,density='normal'){
  g.traffic=[];g.streetZones=[];
  g.trafficFlow=null;
  if(density==='empty')return;
  if(g.roam&&density==='normal'&&g.roam.light) density='light';
  const r=g.route, lanes=r.lanes;
  const live=density==='live',light=density==='light';
  // Keep the replay, network, jam, and mission clocks on their original grids.
  // Keep shared multiplayer, timed Cup and daily replay traffic consistent.
  const region=(!g.daily||g.daily.event||g.daily.arcade)&&!g.multi&&!g.mission&&!g.tharRun&&(live||density==='normal')?r.city:'';
  const del=region==='Delhi',kol=region==='Kolkata',blr=region==='Bengaluru';
  const country=r.theme==='country',local=r.theme==='local';
  const highway=r.deck==='airport'||r.deck==='elevated'||r.deck==='double';
  // Preserve the original timed Silk Board replay. Other city routes have
  // scooters filtering out from the kerb and autos leaving pickup points.
  const merging=!country&&!highway&&!light&&r.city!=='Delhi'&&!(g.daily?.key<='2026-12-15');
  // Replay and mission timings rely on their original grids.
  const cityFlow=merging&&!g.daily&&!g.mission;
  const riders=cityFlow?['swiggy','zomato','zepto','auto','blinkit']:['swiggy','zomato','zepto','auto'];
  const base=country?21:highway?19:local?10:r.urban?12:del?19:15;
  const spacing=light?Math.min(228,r.traffic*1.85):cityFlow?Math.max(123,r.traffic):Math.max(140,r.traffic+12);
  const h=gameHour(),school=(h>=7&&h<=10)||(h>=14&&h<=17);
  const mix=country?['truck','truck','van','cab','truck','cab']:
    highway?['cab','van','cab','van','bus']:
    del?['cab','van','cab','bus','cab','auto','bike','van','cab','bus']:
    kol?['cab','auto','cab','bike','bus','cab','swiggy','cab','bus',school?'school':'auto']:
    r.urban?['auto','cab','swiggy','cab','bike','zomato',school?'school':'bus','bus','cab']:
    local||r.city==='Delhi'?['auto','cab','van','auto','cab']:
    ['auto','cab','bus','van','cab',school?'school':'bus','cab','swiggy','zomato','bus'];
  const seed=851+Math.imul(r.i+1,124953);
  const road=trafficRoad(r,light,region);
  const stops=cityFlow&&!g.multi&&r.theme!=='local'&&(live||density==='normal')?busStops(g,road):[];
  const street=!!region&&!g.daily&&!country&&!highway;
  const f=g.trafficFlow={road,region,street,live,light,spacing,base,speed:base,cityFlow,stops,
    time:g.time||0,pressure:0};
  const settings=typeof prefs==='undefined'?{}:prefs;
  f.casual=!g.daily&&!g.multi&&!g.mission&&!g.tharRun&&!g.jam&&!light&&density!=='jam'&&
    (r.longDrive||!['club','pro'].includes(settings.opponent));
  if(f.casual&&street&&!r.deck&&(r.urban||local))
    g.streetZones=streetZones(g,school,wetStreet(g));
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
    const curb=generator(seed^Math.imul(packet+17,0x34afe629));
    const joins=merging&&packet>=0&&(packet===0||curb()<(r.urban||local?.68:.43)+traffic*.2);
    // At junctions grow the queue within a pack, preserving the gap
    // between groups where the player can safely switch lanes.
    const urban=cityFlow&&packet>=0;
    const demand=live?clamp((f.load-.1)*2.2,.2,1):1;
    const extra=urban?demand*(.42+traffic*.65+Math.min(.92,road.heat(origin)*1.65)):0;
    const count=(light||packet===-1?1:1+Math.floor(traffic*2.95+extra+rng()))+Number(joins);
    const depot=generator(seed^Math.imul(packet+23,0xd1b54a35));
    const service=urban&&count>1&&(packet===1||depot()<(blr?.56:.39)+.33*traffic);
    if(back)slot-=count-1;
    const vehicles=[];
    for(let i=0;i<count;i++){
      const other=lanes===3&&lane!==1&&i%2&&rng()<.85;
      let x=((other?2-lane:lane)-(lanes-1)*.5)*3.65;
      let type=mix[Math.floor(rng()*mix.length)],merge=null;
      if(merging&&type==='bike')type='zepto';
      if(joins&&i===0){
        type=riders[(packet+r.i+Math.floor(curb()*3))%riders.length];
        const side=Math.sign(x)||(curb()>.5?-1:1);
        const target=x;
        // Start against the shoulder or at the outside of the adjoining
        // lane. Keep the centre of the road available during two-lane merges.
        x=side*(lanes*1.825-widths[type]*.54);
        const intoLane=target-side*(target===0?0:curb()*(type==='auto'?.25:.52));
        merge={from:x,to:intoLane,wait:33+curb()*18,seconds:type==='auto'?1.02:.66,elapsed:0};
      }
      let pullOut;
      if(service&&i===1){
        // A BMTC service moves off the shoulder and hangs over the line.
        // Keep the widest SUV clear on the next lane centre. If the packet
        // runs down the middle, leave the edge opposite its rider open.
        type='bus';
        const home=x,side=Math.sign(x)||Math.sign(vehicles[0].x)||(depot()<.5?-1:1);
        if(home)x=side*(lanes*1.825-widths.bus*.55);
        pullOut={home,from:x,to:home?home-side*(1.06+depot()*.27):side*(1.65+depot()*.53),
          wait:46+depot()*23,seconds:1.08+depot()*.46,hold:.85+depot()*1.65,elapsed:0};
        // Give the player an earlier turn signal before the quicker BMTC sweep.
        if(blr){pullOut.wait+=10;pullOut.seconds=Math.max(.98,pullOut.seconds-.12)}
      }
      const q=origin+i*15;
      vehicles.push({slot:slot+i,packet,q,x,type,merge,
        ...(pullOut?{pullOut}:{}),
        phase:rng()*Math.PI*2,omega:.15+rng()*.13,z:road.world(q),v:f.speed,speed:f.speed*road.scale(q),
        hit:false,scored:false,armed:false})
    }
    // One kerb-lane service at most per packet. Other buses remain express
    // or keep their existing lateral manoeuvre. No new RNG draws for stops.
    if(stops.length&&!back){
      const bus=vehicles.find(t=>t.type==='bus'&&!t.pullOut&&t.x<0);
      if(bus){
        const q=stops.find(pos=>pos>bus.q+46);
        if(q!==undefined)bus.boarding={q,left:1.35+traffic*1.45}
      }
    }
    // Preserve vehicle order, spacing and RNG for replays, rider merges
    // and bus manoeuvres. Swap one ordinary cab/van in two of three packs.
    if(!back&&packet>=0&&packet%3!==2&& !light&&density!=='jam'&&!g.jam&&!g.daily&&!g.multi&&!g.mission){
      const suv=vehicles.find(t=>!t.merge&&!t.pullOut&&(t.type==='van'||t.type==='cab'));
      if(suv){
        suv.type=packet%3===0?'thar':'creta';
        suv.rowdy={side:(packet+r.i)%2?1:-1}
      }
    }
    // A yellow cab in the first ordinary pack. Keep the merge slots intact.
    if(kol&&packet===0&&!back&&!vehicles.some(t=>t.type==='cab')){
      const localCab=vehicles.find(t=>!t.merge&&!t.pullOut&&!t.boarding);
      if(localCab){localCab.type='cab';delete localCab.rowdy}
    }
    if(kol&&!back&&packet>=0&&packet%2===0){
      // Passenger pickup on the left, never on a flyover, signal or bridge.
      // Stop once, in the same lane. The normal queue solver brakes followers.
      const taxi=vehicles.find(t=>t.type==='cab'&&!t.merge&&t.x<0);
      if(taxi){
        const stop=taxi.q+78,z=road.world(stop);
        if(z<r.length-100&&!r.marks.some(m=>Math.abs(m-z)<55)&&
           !g.path?.features?.some(f=>z>f.from-20&&z<f.to+20)&&
           !g.works?.some(w=>z>w.start-40&&z<w.end+45)){
          taxi.boarding={q:stop,left:1.75+.85*traffic};taxi.pickup=true
        }
      }
    }else if(!kol&&!back&&!g.daily&&!g.multi&&!g.mission&&(r.urban||r.theme==='local')&&packet%4===1){
      const taxi=vehicles.find(t=>t.type==='cab'&&!t.merge&&t.x<0);
      if(taxi){taxi.boarding={q:taxi.q+65,left:2.4};taxi.pickup=true}
    }
    if(street&&f.casual){
      if(back&&packet===-1){
        const rear=vehicles[0];
        rear.type=r.i%2?'creta':'thar';rear.rearSUV=true
      }
      if(kol&&packet>0){
        const bus=vehicles.find(t=>t.pullOut);
        const other=vehicles.find(t=>!t.merge&&!t.pullOut&&!t.boarding&&!t.rowdy&&t.type!=='school');
        if(bus&&other&&packet%3!==0){
          other.type='bus';bus.duelling=other.duelling=true;
          bus.pullOut.hold*=.61
        }
      }
      const auto=vehicles.find(t=>t.type==='auto'&&!t.merge&&t.x<0);
      if(auto&&!back&&!vehicles.some(t=>t.boarding)&&packet%3!==2){
        const q=auto.q+54,z=road.world(q);
        if(z<r.length-75&&!r.marks.some(m=>Math.abs(m-z)<54)&&
           !g.path?.features?.some(a=>z>a.from-20&&z<a.to+20)&&
           !g.works?.some(w=>z>w.start-40&&z<w.end+45)&&!g.streetZones.some(s=>Math.abs(s.z-z)<44))
          auto.boarding={q,left:1.18+.6*traffic}
      }
    }
    if(street&&f.casual&&!back&&packet>=0)cityFleet(g,vehicles,packet,road,traffic);
    if(street)for(const t of vehicles)t.driver=streetDriver(t,region);
    return vehicles
  };
  moveTraffic(g,0);
}

// Centre-to-centre bumper distances in metres. A racer is 4.6 m long.
// Daily tapes, missions and network races keep their original grid rules.
const trafficRanges={bus:7.4,school:6.5,truck:5.9,auto:3.625,creta:4.4,cab:4.35,van:4.35,thar:4.35};
const trafficMass={thar:1850,creta:1375,auto:510,cab:1280,van:1610,bike:245,zomato:250,swiggy:250,zepto:245,blinkit:245,school:7300,bus:9800,truck:12600};
function trafficRange(type,original=false){
  if(original)return widths[type]<1?2.95:type==='auto'?3.45:4.25;
  return trafficRanges[type]??(widths[type]<1?3.225:4.6)
}

// Look through the vehicle ahead. Lift before the bus finishes pulling
// away, or when a queue two cars up begins to slow. Keep the existing
// packet solver as the hard safety limit and use only its q coordinates.
function approachPace(g,t,lead,next,desired){
 if(!lead||t.v<2||t.hit||t.special==='ambulance'||lead.q-t.q>68)return desired;
 const wet=wetStreet(g),braking=wet?4.8:6.6;
 const reserve=wet?Math.max(15,6+t.v*(t.driver.headway+.54)):13;
 const room=Math.max(0,lead.q-t.q-reserve);
 if(wet)desired=Math.min(desired,Math.sqrt(lead.v*lead.v+braking*room));
 if(!lead.hit){
   const merge=lead.autoMove?.to!=null&&!lead.autoMove.done?lead.autoMove:
     lead.pullOut?.elapsed?lead.pullOut:lead.merge?.elapsed?lead.merge:null;
   const opening=lead.boarding&&lead.boarding.q-lead.q<2&&lead.boarding.left<1||
     lead.departUntil>g.trafficFlow.time;
   const target=opening?lead.returnLane??lead.boarding?.home??lead.x:merge?.to;
   if(target!=null&&Math.abs(target-t.x)<2.25){
     const buffer=lead.type==='bus'?6:3;
     desired=Math.min(desired,Math.max(2,lead.v+(room-buffer)*.5))
   }
 }
 if(next&&next.q-t.q<72&&next.v+1<lead.v&&t.v>next.v){
   const clear=Math.max(0,next.q-t.q-reserve-13);
   desired=Math.min(desired,Math.sqrt(next.v*next.v+braking*clear))
 }
 return desired
}

// A damaged vehicle on an outer lane can make space within its lane.
// Never drag the player, cross a divider, cut through a work zone or
// force a return. The standard mirror and merge checks own re-entry.
function recoverVehicle(g,t,dt){
 const f=g.trafficFlow,m=t.recovery;
 if(!m||dt<=0)return;
 if(t.incidentUntil<=f.time){
   if(m.moved&&t.returnLane===undefined)t.returnLane=m.home;
   t.recovery=null;
   return
 }
 if(m.wait>f.time||t.contact||Math.abs(t.deflect||0)>.08||t.pullOut||t.merge||
    t.returnLane!==undefined||t.speed<.65||t.speed>12)return;
 const dz=t.z-g.dist,side=Math.sign(m.home),edge=g.route.lanes*1.825;
 if(Math.abs(m.home)<edge-2.18||!side)return;
 const dest=side*Math.min(edge-widths[t.type]*.5-.23,Math.abs(m.home)+.69);
 if(side*(dest-t.x)<=0||!yieldClear(g,t,dest))return;
 if(dz>-13&&dz<Math.max(22,(g.v/3.6-t.speed)*2.3)&&side*(g.x-t.x)>-.28)return;
 const delta=clamp(dest-t.x,-dt*.63,dt*.63);
 t.x+=delta;t.trackX+=delta;m.moved=true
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
  const list=g.traffic,road=f.road,prev=Math.max(0,g.dist-g.v*dt/3.6);
  const original=g.daily||g.mission||g.multi;
  const q=road.coordinate(g.dist);
  f.pressure=clamp(f.load+road.heat(q),0,1);
  // Add and remove whole packs beyond the 265 m view and the 90 m mirror.
  const near=q-140,far=q+352;
  while(list.length&&list[0].q<near-290) {
    const packet=list[0].packet;
    // A service stop can split a group across the camera. Keep the group
    // until its last vehicle has left the mirror, or it could be recreated
    // on top of a driver still following its leading vehicle.
    if(f.street){
      let end=0;
      while(list[end+1]?.packet===packet)end++;
      if(list[end].q>=near-290)break
    }
    while(list.length&&list[0].packet===packet)list.shift();
  }
  while(list.length&&list[list.length-1].q>far+310) {
    const packet=list[list.length-1].packet;
    if(f.street){
      let start=list.length-1;
      while(list[start-1]?.packet===packet)start--;
      if(list[start].q<=far+310)break
    }
    while(list.length&&list[list.length-1].packet===packet)list.pop();
  }
  if(!list.length)list.push(...f.create(0,0,road.coordinate(g.dist+76)));
  while(list[0].q>near)list.unshift(...f.create(list[0].packet-1,list[0].slot-1,list[0].q-f.spacing,true));
  while(list[list.length-1].q<far){
    const last=list[list.length-1];
    let j=list.length-1;
    while(j>0&&list[j-1].packet===last.packet)j--;
    const spacing=f.cityFlow&&f.live?f.spacing*(1+clamp((.45-f.load)*2,0,.36)):f.spacing;
    list.push(...f.create(last.packet+1,last.slot+1,Math.max(list[j].q+spacing,last.q+89)))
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
  const local=f.street&&f.casual;
  const priority=local&&list.find(t=>t.special==='ambulance'&&!t.hit&&Math.abs(t.z-g.dist)<104);
  // A walker released between queued cars keeps the gap until clear.
  const crossing=local&&g.streetUsers?.find(u=>u.queued);
  for(let i=list.length-1;i>=0;i--){
    const t=list[i],lead=list[i+1];
    t.prevX=t.x;t.prevZ=t.z;
    if(t.deflect){
      t.deflect*=Math.exp(-dt*2.2);
      if(t.driver&&Math.abs(t.deflect)<.0001)t.deflect=0;
      t.x=t.trackX+t.deflect;
    }
    const wave=t.phase+f.time*t.omega;
    let desired=f.speed+(f.light?9:2)*t.omega*Math.cos(wave);
    // The right-hand lane picks up speed on open stretches of Delhi's ring
    // roads. Blend back to the pack at junctions and during live congestion.
    if(f.region==='Delhi'&&t.x>1&&t.type!=='auto'&&t.type!=='bus'){
      desired*=1+.19*clamp(1-road.heat(t.q)*1.8-f.load*.7,0,1)
    }
    if(t.driver){
      const d=t.driver;
      // Taxis surge into open gaps, delivery scooters dart away from
      // signals, and autos cruise at a lower ceiling even on wide streets.
      const open=1-clamp(f.load+road.heat(t.q),0,1);
      const surge=t.type==='cab'?.11*open*Math.sin(wave*1.47):0;
      desired=Math.min(d.speedCap,desired*(d.pace+surge))
    }
    if(!original&&t.damage)desired*=1-t.damage.total*.0014;
    // Express buses surge between stops, then brake distinctly as they
    // prepare to swing out. Still obey the queue solver and avoid contact.
    if(t.type==='bus'&&!g.daily){
      const pulse=.5+.5*Math.sin(wave*2.35);
      desired*=t.pullOut?(t.pullOut.elapsed>0?.73:.89):f.region==='Bengaluru'?.82+.36*pulse:.84+.22*pulse;
    }
    if(!original&&!g.jam&&['bike','swiggy','zomato','zepto','blinkit'].includes(t.type))bikeFilter(g,t,dt,lights);
    if(t.type==='auto'&&!g.daily&&!g.jam&&!(t.driver&&t.boarding)){
      if(!t.driver||t.returnLane===undefined)autoStep(g,t,dt,lights);
      desired*=autoSpeed(t);
    }
    if(t.driver){
      // Keep moving traffic playable on compressed urban stretches. Red
      // lights, service stops, other vehicles and contacts always overrule
      // the open-road pace. Pull stragglers back into their own group.
      desired=Math.max(desired,5.55);
      if(lead&&lead.packet===t.packet&&!t.hit){
        const stretch=clamp((lead.q-t.q-28)/37,0,1);
        desired+=Math.max(0,Math.min(t.driver.speedCap,lead.v+1.2)-desired)*stretch
      }
    }
    if(f.casual){
      // On the working side, ease off over the approach. A close follower
      // gets room to react. The taper never forces traffic into another lane.
      if(g.works?.length&&r.lanes>1&&!t.hit&&!t.special&&
         (t.z<g.dist||t.z-g.dist>Math.max(19,(g.v/3.6-t.speed)*1.9+7))){
        for(let k=Math.max(0,(g.workIndex||0)-1);k<g.works.length;k++){
          const w=g.works[k];
          if(w.start>t.z+80)break;
          if(t.z<w.end&&t.x*w.side>(r.lanes-2)*1.825){
            const cap=Math.max(6.8,f.base*.69);
            desired=Math.min(desired,Math.sqrt(cap*cap+4*Math.max(0,w.start-t.z)))
          }
        }
      }
      if(t.rearSUV)rearPass(g,t,dt,lights);
      if(t.driver){
        desired=cityPace(g,t,desired);
        if(local){
          desired=approachPace(g,t,lead,list[i+2],desired);
          if(t.merge&&dt)pickupAhead(g,t);
          citySignals(g,t,dt);
          if(priority&&dt>0)emergencyLane(g,t,priority,lights);
          const d=t.driver;
          if(t.special==='ambulance')desired*=1.22;
          if(t.clearUntil>f.time)desired=Math.min(d.speedCap,desired*1.09);
          if(t.special==='electric')desired=Math.min(desired,10);
          // A struck vehicle lifts off and flashes hazards while the
          // queue solver propagates braking back through the following pack.
          if(t.incidentUntil>f.time){
            // Let the struck vehicle clear a still-coupled front bumper
            // before braking. Otherwise it rebounds into the same driver
            // and charges a second hit for one collision.
            const trapped=t.z>=g.dist&&t.z-g.dist<trafficRange(t.type)+1.5&&
              Math.abs(t.x-g.x)<(widths[t.type]+g.car.width)*.5+.16;
            if(!trapped)desired=Math.min(desired,2.8)
          }
          // A short chain of warning lights follows the brake wave.
          // Expire the entire chain with the original impact, including
          // when the lead car has already moved out of the visible pack.
          if(lead&&lead.z-t.z<38){
            const direct=lead.incidentUntil>f.time;
            if(direct||lead.cautionUntil>f.time&&lead.cautionDepth<3){
              const depth=direct?1:lead.cautionDepth+1;
              const until=direct?lead.incidentUntil:lead.cautionUntil;
              if(!(t.cautionUntil>until)){
                t.cautionUntil=until;t.cautionDepth=depth
              }
              desired=Math.min(desired,lead.v+Math.max(0,lead.z-t.z-18+2*depth)*.46)
            }
          }
        }
      }
      if(t.type==='truck'){
        const y=g.path?.y,i=Math.floor(t.z);
        const slope=y&&i>=0&&i+16<y.length?(y[i+16]-y[i])/16:0;
        desired*=clamp(.91-2.8*slope,.68,.99)
      }
    }
    let limit=Infinity;
    let brakes=0;
    if(lead){
      limit=lead.q-(lead.packet===t.packet?13:85);
      brakes=lead.v;
      if(t.driver&&lead.packet===t.packet){
        // Track a moving target, with the original hard minimum still
        // enforced by the queue solver. Avoid synchronised stop/start waves.
        const target=Math.max(13,4.5+t.v*t.driver.headway);
        const room=lead.q-t.q-target;
        desired=Math.min(desired,Math.max(0,lead.v+room*.67))
      }
    }
    // A slower driver in the mirror is a leader for this lane. Brake while
    // there is still room, instead of changing lane or vehicle on re-entry.
    if(!original&&t.z<prev&&prev-t.z<95&&Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46+.03){
      const range=trafficRange(t.type);
      if(t.rearSUV&&prev-t.z<32)
        desired=Math.min(desired,Math.max(0,g.v/3.6+(prev-t.z-9)*.83)/road.scale(t.q));
      if(prev-t.z>=range-1e-6){
        const tail=road.coordinate(g.dist-range-.09);
        if(tail<limit){
          limit=tail;
          brakes=g.v/3.6/road.scale(t.q)
        }
      }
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
    if(crossing&&crossing.z>t.z){
      const stop=road.coordinate(crossing.z-trafficRange(t.type)-.45);
      if(stop<limit){limit=Math.max(t.q,stop);brakes=0}
    }
    // Use the light/leader solver for braking. Followers see the bus slow
    // down on the same tick. Dwell starts on arrival, not in an upstream jam.
    const b=t.boarding;
    if(b){
      if(t.hit||(!['bus','cab','auto'].includes(t.type)&&t.special!=='courier')||t.x>=0)t.boarding=null;
      else if(b.q<=limit){
        if(t.driver)pullToKerb(g,t,b,dt);
        if(b.q-t.q<.02&&t.v<.2){
          b.left=Math.max(0,b.left-dt);
          if(!b.announced&&local&&(b.fare||t.special==='courier')&&
             t.z-g.dist>5&&t.z-g.dist<46&&typeof message==='function'&&!(g.message>0)){
            b.announced=true;message(b.fare?'Auto · agreeing a fare':'Delivery rider · checking address','bonus',1)
          }
        }
        if(b.left>0){limit=b.q;brakes=0}
        else {
          if(b.home!=null&&!t.merge)t.returnLane=b.home;
          if(t.driver&&f.casual){
            t.departUntil=f.time+2.7;
            if(t.type==='bus'&&f.region==='Bengaluru'&&Math.abs(t.z-g.dist)<72){
              t.hornUntil=f.time+.32;
              if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx)sound.tick(270,.23,'triangle',.17,244)
            }
          }
          t.boarding=null
        }
      }
    }
    // Brake in advance, then accelerate away smoothly as the queue moves.
    const gap=Math.max(0,limit-t.q);
    desired=Math.min(desired,Math.sqrt(brakes*brakes+9*gap));
    if(t.driver){
      const d=t.driver;
      // A stationary queue restarts one driver at a time. Passenger dwell
      // already includes a pause, so never charge a second wait for a stop.
      if(t.v<.15&&gap<.12&&brakes<.15&&!b)d.waiting=d.delay;
      if(d.waiting>0){
        d.waiting=Math.max(0,d.waiting-dt);
        desired=0
      }
    }
    let launch=t.driver?.launch??2.4;
    if(f.casual&&t.type==='truck')launch=1.17;
    if(t.departUntil>f.time&&t.type==='bus'&&f.region==='Bengaluru')launch*=1.42;
    t.v+=clamp(desired-t.v,-6*dt,launch*dt);
    const shift=Math.min(t.v*dt,gap);
    if(dt>0&&shift<t.v*dt)t.v=shift/dt;
    t.q+=shift;
    t.z=road.world(t.q);
    t.speed=t.v*road.scale(t.q);
    if(t.hit)finishInterruptedMerge(g,t,lights);
    if(local&&t.recovery)recoverVehicle(g,t,dt);
    if(t.type==='bus'||t.merge)trafficSoundCue(g,t);

    if(t.merge&&!t.boarding)mergeFromKerb(g,t,dt);
    if(t.pullOut){
      busPullOut(g,t,dt);
      if(!g.daily&&t.pullOut?.elapsed>0&&t.z-g.dist<65&&!t.hit){
        const m=t.pullOut,n=m.toots||0;
        if(n<3&&m.elapsed>=[.02,.38,.75][n]){
          m.toots=n+1;t.hornUntil=f.time+.27;
          if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx){sound.tick(270,.19,'triangle',.21,244);sound.tick(330,.17,'sawtooth',.09,295)}
        }
      }
    }
    else if(t.returnLane!==undefined)busReturn(g,t,dt);
    if(t.rowdy)rowdyStep(g,t,dt,lights);
    if(t.yielding)moveAside(g,t,dt,lights);
  }
  for(const t of list){
    const gap=t.z-g.dist;
    if(t.ghost||t.hidden)continue;
    if(typeof driverTalk!=='undefined'&&Math.abs(gap)<=8)driverTalk.observe(g,t,gap);
    if(t.passed===undefined) {
      t.passed=gap<9;
      t.armed=!t.passed;
    }
    if(t.passed) {
      if(gap<-.5&&original)continue;
      // Re-enter view alongside, never on top of a slow or stationary player.
      // When stopped astride a two-lane centre line only a narrow car fits.
      if(original&&Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46+.08) {
        t.x=(g.x>0?-1:1)*(g.route.lanes-1)*3.65*.5;
        // A previous impact must not pull the returning car back on top
        // of the player when its rebound decays on the next frame.
        t.deflect=0;
        if(Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46) t.type='van';
      }
      if(gap>=-.5){t.passed=false;t.armed=false}
    }
    if(gap>=9) t.armed=true;
    const dx=Math.abs(t.x-g.x), width=g.car.width+widths[t.type];
    const range=trafficRange(t.type,original);
    if(t.contact&&(gap>range+.16||gap<-(original?2:range+.16)||dx>width*.46+.12))t.contact=null;
    // A car returning from behind is visible before it earns overtake points.
    // Resolve the contact even while another impact's effects are playing.
    if(!g.rushRide?.airborne&&gap<range&&gap>=(original?(t.contact?-2:-.4):-range)&&dx<width*.46)
      resolveTrafficContact(g,t,dt,prev,gap,dx,width,range);
    if(!t.passed&&gap<-2) {
      t.passed=true;
      if(t.armed && !t.hit && !t.scored) {
        t.scored=true;
        g.passes++;
        if(typeof driverTalk!=='undefined')driverTalk.pass(g,t);
        const close=dx<width*.5+.6;
        if(sound.enabled)sound.motor?.pass(close,t.type,t.x-g.x);
        g.charge=Math.min(1,g.charge+(close?.25:.09));
        if(close && !g.inv) {
          if(typeof rushFeel!=='undefined')rushFeel.pass(g,t);
          if(typeof rushHighlights!=='undefined')rushHighlights.pass(g,t,dx-width*.5);
          message('Near miss  +25%','bonus',.65);
          sound.tick(650,.2,'sine',.16,1120);
        }
      }
    }
  }
}

// Latch the contact normal until the two cars have actually separated. The
// longer-lived hit flag suppresses overtake bonuses and further cut-ins.
function resolveTrafficContact(g,t,dt,prev,gap,dx,width,range){
 const wall=g.route.lanes*1.825+.175-g.car.width/2,clearance=width*.46;
 const dir=Math.sign(g.x-t.x)||-Math.sign(t.x)||1;
 const fresh=!t.contact,original=g.daily||g.mission||g.multi;
 const returning=!original&&g.v<1&&Math.abs(g.vx)<.25&&(gap<0||t.contact==='left'||t.contact==='right');
 const startGap=original?t.z-t.speed*dt-prev:(t.prevZ??t.z)-prev;
 if(fresh){
   const front=startGap>=range-.01||(original?gap>range*.72:startGap>range*.52)&&dx<clearance*.85;
   t.contact=front?'front':dir>0?'left':'right';
   // A stationary queue may already be touching at the start of a tick.
   const drift=original||!dt||t.prevX==null?0:clamp((t.x-t.prevX)/dt,-6,6);
   if(!returning&&(g.v-t.speed*3.6>1||dir*(drift-g.vx)>.25))
     trafficImpact(g,t,gap,dx,width,range,drift);
 }else if(!original&&t.contact==='front'&&startGap<range-1e-5&&dx>=clearance*.8){
   // The driver slipped around the corner. A rebounding panel can make
   // contact again before the impact latch resets, this time on the side.
   t.contact=dir>0?'left':'right';
 }
 if(t.contact==='front'){
   // Clip just the current substep. Preserve the mass-dependent initial
   // impulse, then match the leader while the bumpers remain in contact.
   g.dist=Math.max(prev,Math.min(g.dist,t.z-range));
   if(!fresh)g.v=Math.min(g.v,t.speed*3.6);
   if(g.v<21&&Math.abs(g.steer)>.15)
     g.x=clamp(g.x+g.steer*1.8*dt,-wall,wall);
 }else{
   const normal=t.contact==='left'?1:-1;
   if(normal*(g.x-t.x)<clearance){
     if(!returning)g.x=clamp(t.x+normal*clearance,-wall,wall);
     if(normal*g.vx<0)g.vx=0;
     // If pinned against the divider, move the other car the remainder.
     if(normal*(g.x-t.x)<clearance-1e-6){
       t.trackX=t.x-(t.deflect||0);
       const edge=g.route.lanes*1.825+.175-widths[t.type]/2;
       t.x=clamp(g.x-normal*clearance,-edge,edge);
       g.x=t.x+normal*clearance;
       t.deflect=t.x-t.trackX;
     }
   }
 }
}

// Predict the same distance threshold the solver uses. These cues are
// cosmetic only. No RNG draws, changes to positions or replay clock events.
function trafficIntent(g,t){
 if(!t.hit&&g.trafficFlow?.casual){
   if(t.yielding)return {dir:Math.sign(t.yielding.target-t.yielding.home)*(t.yielding.elapsed>(t.yielding.hold||2.2)?-1:1),check:1,until:0};
   if(t.overtake)return {dir:Math.sign(t.overtake.to-t.overtake.from),check:1,until:.48-t.overtake.elapsed};
   if(t.departUntil>g.trafficFlow.time)return {dir:1,check:1,until:0};
   if(t.boarding&&t.boarding.q-t.q<40)return {dir:t.boarding.left<.65?1:-1,check:1,until:0}
 }
 const a=t.autoMove;
 if(a?.to!=null&&!t.hit&&!t.passed&&!a.done)return {dir:Math.sign(a.to-a.from),check:1,until:.85-a.elapsed};
 const m=t.pullOut||t.merge;
 if(!m||t.hit||t.passed||t.speed<1)return;
 const bus=!!t.pullOut,closing=Math.max(0,g.v/3.6-t.speed);
 const trigger=Math.max(m.wait,closing*(m.seconds+(bus?1:.82)));
 const gap=t.z-g.dist,returnAt=m.seconds+m.hold;
 if(!m.elapsed&&(closing<.1||gap>trigger+closing*.95))return;
 const returning=bus&&m.elapsed>=returnAt-.62;
 if(bus&&!returning&&m.elapsed>m.seconds)return;
 const dir=Math.sign(returning?m.home-m.to:m.to-m.from);
 const until=returning?returnAt-m.elapsed:m.elapsed?-m.elapsed:(gap-trigger)/Math.max(closing,.1);
 const check=clamp((.95-until)*2.4,0,1)*clamp((until+.22)*3.6,0,1);
 return {dir,check,until}
}
const trafficAudioState=new WeakMap();
function trafficSoundCue(g,t){
 if(typeof sound==='undefined'||!sound.enabled||!sound.ctx||typeof sound.tick!=='function'||t.hit)return;
 const gap=t.z-g.dist;
 if(gap>110||gap<0)return;
 let state=trafficAudioState.get(t)||0;
 const bus=t.type==='bus';
 if(bus&&gap<12&&!(state&2)&&g.v>35&&g.v/3.6>t.speed+2&&Math.abs(g.x-t.x)<6){
   // A short falling pair of engine harmonics as the bus draws alongside.
   sound.tick(112,.95,'triangle',.2,76);
   sound.tick(168,.81,'sawtooth',.055,114);
   state|=2
 }
 if(!(state&1)){
   const cue=trafficIntent(g,t);
   if(cue&&cue.until>0&&cue.until<=.82){
     // One brief audible warning. Lights and shoulder checks work on mute.
     const hz=bus?287:t.type==='auto'?453:542;
     const gain=clamp(1-gap/143,.24,.7);
     sound.tick(hz,.16,'triangle',gain*.27,hz*.96);
     sound.tick(hz*1.26,.13,'sawtooth',gain*.073,hz*1.21);
     if(typeof rushRadio!=='undefined')rushRadio.duck?.();
     state|=1
   }
 }
 if(state)trafficAudioState.set(t,state)
}

// Rowdy SUVs use the same longitudinal queue as other traffic. Their horns
// are clocked in simulation time, so pausing a drive also pauses the pattern.
function rowdyToot(g,t,type,pulse){
 const loud=type==='thar',last=pulse===2;
 t.hornUntil=g.trafficFlow.time+(last?.37:.23);
 if(typeof sound==='undefined'||!sound.enabled||typeof sound.tick!=='function')return;
 if(typeof rushRadio!=='undefined')rushRadio.duck?.();
 const pitch=loud?299:409,near=clamp(1-(t.z-g.dist)/118,.32,1);
 const len=last?(loud?.31:.21):loud?.145:.098;
 sound.tick(pitch,len,'triangle',.32*near,pitch*.987);
 sound.tick(pitch*1.245,len*.96,'sawtooth',.105*near,pitch*1.222)
}
function rowdyCanMove(g,t,dest,lights,recovering=false){
 if(requestedLane(g,t,dest))return false;
 const block=o=>o&&o!==t&&!o.finishTime&&Math.abs(o.z-t.z)<9&&
   !(recovering&&o.rival&&t.z-o.z>=trafficRange(t.type)-1e-6&&o.v/3.6<=t.speed+.4)&&
   Math.abs(o.x-clamp(o.x,Math.min(t.x,dest),Math.max(t.x,dest)))<2.52;
 return !lights.some(l=>l.z>t.z-2&&l.z<t.z+52)&&
   !g.works?.some(w=>w.start<t.z+42&&w.end>t.z-7)&&
   !g.holes?.some(h=>h.z>t.z-4&&h.z<t.z+32)&&
   !g.traffic.some(block)&&!g.streetUsers?.some(block)&&
   !block(g.rival)&&!g.extraRivals?.some(block)
}
// Autorickshaws sometimes ease off to scan for passengers, then make a
// signalled lane change only when the swept lane and the player are clear.
// Two-wheelers bias toward an available lane edge in slow city traffic.
// Their longitudinal leader solver remains unchanged.
function bikeFilter(g,t,dt,lights){
 if(dt<=0||t.hit||t.merge||t.pullOut||t.yielding||t.deflect||t.boarding)return;
 if(!t.driver&&!(g.route.urban||g.route.theme==='local'))return;
 const gap=t.z-g.dist;
 if(t.driver&&t.filterMove&&(t.passed||gap<18||gap>90||t.speed>17)){
   t.lean=0;
   if(Math.abs(t.x-t.filterMove.home)>.01)t.returnLane=t.filterMove.home;
   t.filterMove=null;return
 }
 const delivery=g.trafficFlow?.casual&&t.driver&&t.type!=='bike'&&(g.trafficFlow.pressure>.45||t.filterMove);
 if(gap<18||gap>82||t.speed>16||!delivery&&Math.abs(t.slot||0)%3!==1||t.returnLane!==undefined)return;
 const f=t.filterMove??={home:t.x,side:t.x>=0?-1:1,elapsed:0};
 if(f.elapsed>5.5){
   if(t.driver){
     t.lean=0;
     if(Math.abs(t.x-f.home)>.01)t.returnLane=f.home
   }
   return
 }
 f.elapsed+=dt;
 const packed=delivery&&t.speed<5.5&&g.traffic.some(o=>o!==t&&o.z>t.z&&o.z-t.z<23&&o.speed<6);
 const envelope=Math.sin(Math.PI*clamp(f.elapsed/5.5,0,1)),target=f.home+f.side*(packed?1.58:1.05)*envelope;
 if(!rowdyCanMove(g,t,target,lights)||Math.abs(gap)<Math.max(12,(g.v/3.6-t.speed)*1.4)||
    t.driver&&!mergeCorridor(g,t,target,.7)){
   if(t.driver)t.lean=0;
   return
 }
 t.x+=(target-t.x)*Math.min(1,dt*2.6);t.lean=(target-t.x)*.1;
}
function autoSpeed(t){
 const a=t.autoMove;if(!a||a.done)return 1;
 return a.elapsed<4.7?.63+.10*Math.sin(a.elapsed*1.1):1;
}
function autoStep(g,t,dt,lights){
 if(dt<=0||t.hit||t.passed||t.merge||t.pullOut||t.yielding||t.deflect)return;
 const gap=t.z-g.dist;
 if(!t.autoMove){
   if(Math.abs(t.slot||0)%3===2||gap<24||gap>86||t.speed<3)return;
   const local=g.trafficFlow?.region==='Bengaluru';
   t.autoMove={elapsed:0,from:t.x,to:null,done:false,scan:local?.95:1.25,sweep:local?1.16:1.35};
 }
 const a=t.autoMove;if(a.done)return;
 a.elapsed+=dt;
 if(a.elapsed>5.8){a.done=true;t.lean=0;return}
 const edge=(g.route.lanes-1)*1.825;
 const clear=dest=>rowdyCanMove(g,t,dest,lights)&&
   (!t.driver||mergeCorridor(g,t,dest,Math.max(.35,.85+a.sweep-(a.to==null?0:a.elapsed))))&&
   !(Math.abs(gap)<Math.max(18,(g.v/3.6-t.speed)*1.8+12)&&Math.abs(g.x-clamp(g.x,Math.min(t.x,dest),Math.max(t.x,dest)))<(g.car.width+widths.auto)*.5+.7);
 if(a.to==null&&a.elapsed>a.scan&&a.elapsed<3.6){
   const lane=Math.round((t.x+edge)/3.65)*3.65-edge;
   const options=[lane-3.65,lane+3.65].filter(x=>x>=-edge-.01&&x<=edge+.01);
   const dest=options.find(clear);
   if(dest!=null){a.from=t.x;a.to=dest;a.elapsed=0;}
 }
 if(a.to!=null){
   if(!clear(a.to)){
     t.lean=0;a.done=true;
     // The overtaking car controls the gap. Wait clear of it, then settle
     // on the nearest lane centre instead of lingering astride the paint.
     if(t.driver&&Math.abs(t.x-a.from)>.005){
       t.returnLane=Math.abs(t.x-a.from)<Math.abs(t.x-a.to)?a.from:a.to
     }
     return
   }
   const p=clamp((a.elapsed-.85)/a.sweep,0,1);
   t.x=a.from+(a.to-a.from)*p*p*(3-2*p);
   t.lean=(a.to-a.from)*.035*Math.sin(p*Math.PI);
   if(p===1){t.lean=0;a.done=true}
 }
}
function rowdyStep(g,t,dt,lights){
 const m=t.rowdy;
 if(!m||m.done||dt<=0)return;
 const gap=t.z-g.dist,closing=g.v/3.6-t.speed;
 const end=()=>{m.done=true;t.lean=0};
 if(t.hit||t.passed||t.deflect||t.yielding||gap<8){end();return}
 if(t.speed<2.6||g.v<12||g.jam||g.multi||g.mission||g.daily){
   if(m.warned)end();return
 }
 if(!m.warned){
   if(closing<1.5||gap>Math.max(36,2.34*closing+9))return;
   if(gap<Math.max(13,closing*1.45+5)){end();return}
   const edge=(g.route.lanes-1)*1.825;
   const side=Math.abs(t.x)>.6?-Math.sign(t.x):Math.sign(g.x)||m.side;
   m.from=t.x;
   // Never close the only escape lane in a dense group. A short swerve
   // still crosses the paint, leaving room on the next lane centre.
   const otherLanes=g.traffic.filter(o=>o!==t&&o.packet===t.packet&&!o.passed);
   const spare=[-edge,edge].some(x=>Math.abs(x-clamp(x,Math.min(t.x,t.x+side*3.65),Math.max(t.x,t.x+side*3.65)))>2.17&&
     otherLanes.every(o=>[o.x,o.merge?.to,o.pullOut?.to,o.pullOut?.home].every(pos=>pos==null||Math.abs(x-pos)>2.17)));
   const vacate=otherLanes.every(o=>[o.x,o.merge?.to,o.pullOut?.to,o.pullOut?.home].every(pos=>pos==null||Math.abs(t.x-pos)>2.17));
   m.full=spare||vacate;
   m.to=clamp(t.x+side*(m.full?3.65:1.26),-edge,edge);
   if(!rowdyCanMove(g,t,m.to,lights))return;
   m.warned=true;m.elapsed=0;m.pulse=0;m.turn=0;
 }
 if(!rowdyCanMove(g,t,m.to,lights)){end();return}
 m.elapsed+=dt;
 const cue=t.type==='thar'?[0,.29,.72,1.66,1.98]:[0,.21,.48,1.4,1.63];
 if(m.pulse<cue.length&&m.elapsed>=cue[m.pulse]){
   rowdyToot(g,t,t.type,m.pulse++);
 }
 if(!m.turn){
   if(closing<1.5||m.elapsed<.47||gap>Math.max(18,closing*1.48+5))return;
   if(gap<Math.max(11,closing*1.12+4)){end();return}
 }
 // Abort the remaining sweep if a boost brings the player alongside.
 if(gap<Math.max(8,closing*.42)){end();return}
 m.turn+=dt;
 const p=clamp(m.turn/(m.full?(t.type==='thar'?.96:.84):.63),0,1);
 t.x=m.from+(m.to-m.from)*p*p*(3-2*p);
 t.lean=(m.to-m.from)*.017*Math.sin(2*Math.PI*p);
 if(p===1)end()
}

// Only through traffic responds. A horn never clears a stopped queue,
// changes a timed challenge, or moves a crossing user or another racer.
function hornYield(g){
 if(!g?.trafficFlow||g.jam||g.multi||g.mission||g.daily)return false;
 // The solver orders traffic by distance. Only the nearest vehicle in
 // the driver's path can hear the request, even on repeated taps.
 for(const t of g.traffic){
   const gap=t.z-g.dist,w=widths[t.type];
   if(gap>42)break;
   if(!w||gap<=0||t.passed||Math.abs(t.x-g.x)>(g.car.width+w)*.5+.24)continue;
   if(t.hit||t.deflect||t.merge||t.pullOut||(t.rowdy?.warned&&!t.rowdy.done)||t.returnLane!==undefined||t.yielding||
      t.queue||t.row||t.rival||t.ghost||t.speed<2.5||gap<Math.max(7,(g.v/3.6-t.speed)*.65))return false;
   const side=Math.sign(t.x-g.x)||-1;
   const edge=(g.route.lanes-1)*1.825;
   const centre=Math.round((t.x+edge)/3.65)*3.65-edge;
   const room=1.825-w*.5-.16-side*(t.x-centre);
   const reach=Math.min(room,w<1?.97:w<1.5?.78:w<2?.52:.28);
   const target=t.x+side*reach;
   if(reach<.2||!yieldClear(g,t,target))return false;
   if(g.lights?.some((l,i)=>l&&l.z>=t.z&&l.z-t.z<35&&signalState(g,i)?.color!=='green'))return false;
   if(t.special==='ambulance'||t.boarding?.fare||t.special==='courier'&&t.boarding)return false;
   const d=t.driver,horn=typeof prefs==='undefined'?'city':prefs.hornStyle;
   const delay=d?.aggression==null?0:.14+d.aggression*.16+(horn==='sport'?.05:horn==='truck'?-.09:0);
   const hold=horn==='truck'?2.7:horn==='sport'?1.9:2.2;
   t.yielding={home:t.x,target,elapsed:0,delay,hold};
   if(d&&horn==='sport'&&d.aggression>.54){
     t.hornUntil=g.trafficFlow.time+.47;
     if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx)sound.tick(382,.12,'triangle',.077,369)
   }
   return true
 }
 return false
}
function yieldClear(g,t,target){
 if(requestedLane(g,t,target)||g.streetZones?.some(s=>s.kind==='parked'&&Math.abs(s.z-t.z)<19&&
    target<t.x&&target-s.x<widths[t.type]*.5+1.1))return false;
 const blocked=u=>u&&u!==t&&!u.finishTime&&Math.abs(u.z-t.z)<9&&
   Math.abs(u.x-clamp(u.x,Math.min(t.x,target),Math.max(t.x,target)))<
     (widths[t.type]+(u.w||widths[u.type]||2))*.5+.35;
 return !g.traffic?.some(blocked)&&!blocked(g.rival)&&!g.extraRivals?.some(blocked)&&
   !g.streetUsers?.some(blocked)&&!g.works?.some(w=>w.start<t.z+14&&w.end>t.z)
}
function moveAside(g,t,dt,lights){
 const m=t.yielding,gap=t.z-g.dist;
 if(t.hit||t.passed||t.deflect){t.yielding=null;return}
 m.elapsed+=dt;
 if(t.speed<2.5||lights.some(l=>l.z>=t.z&&l.z-t.z<35))return;
 if(m.elapsed<m.delay)return;
 const back=m.elapsed>(m.hold||2.2),target=back?m.home:m.target;
 // Never sweep back across an approaching car. Stop easing out, too,
 // if the driver has switched to the other side in the meantime.
 if(gap<(back?Math.max(12,(g.v/3.6-t.speed)*1.55):5)||
    (!back&&(m.target-m.home)*(t.x-g.x)<0)||!yieldClear(g,t,target))return;
 const step=dt*(back?.64:widths[t.type]<1.5?1.05:.58);
 t.x+=clamp(target-t.x,-step,step);
 if(back&&t.x===target)t.yielding=null
}

// An interrupted cut-in may already be over the paint at contact. If a
// following driver is in the original lane, turning back would pin the two
// vehicles to the divider. Ease into the nearer outer lane once it is clear.
// Resume the regular solver for queues and whenever a player is alongside.
function finishInterruptedMerge(g,t,lights){
 if(g.daily||g.multi||g.mission||g.jam||g.route.lanes!==3||
    (!t.rowdy&&t.returnLane!==0)||!t.hit||t.speed<2.5||Math.abs(t.deflect||0)>.01)return;
 const ahead=t.z-g.dist,side=Math.sign(t.x),dest=side*3.65;
 if(ahead<=2||ahead>trafficRange(t.type)+.5||Math.abs(t.x)<=1.825||
    side*(t.x-g.x)<=.5||side*(t.x-g.x)>=(g.car.width+widths[t.type])*.41)return;
 if(rowdyCanMove(g,t,dest,lights,true))t.returnLane=dest;
}

// A passing car may interrupt the move. Resume only when the bus can
// safely return to its lane, never by cutting across a car alongside it.
function busReturn(g,t,dt){
 const gap=t.z-g.dist,away=t.returnLane-t.x;
 const separating=gap>2&&away*(t.x-g.x)>0;
 if(t.speed<1||Math.abs(t.deflect||0)>.01)return;
 if(!g.multi&&!g.daily&&!g.mission&&!yieldClear(g,t,t.returnLane))return;
 if(!separating&&gap>-12&&gap<Math.max(12,(g.v/3.6-t.speed)*1.4))return;
 t.deflect=0;
 t.x+=clamp(away,-dt*1.35,dt*1.35);
 if(Math.abs(away)<=dt*1.35)t.returnLane=undefined
}
function busPullOut(g,t,dt){
 const m=t.pullOut,gap=t.z-g.dist,closing=Math.max(0,g.v/3.6-t.speed);
 // Freeze the lateral move before drawing level. Don't sweep the rear of
 // the bus across a player who is already passing it or stuck behind it.
 if(t.hit||t.passed||gap<Math.max(10,closing*(m.elapsed?.56:1.3))){
   t.returnLane=m.home;
   t.pullOut=null;t.lean=0;return
 }
 if(!m.elapsed&&gap>Math.max(m.wait,closing*(m.seconds+1)))return;
 if(t.speed<1){t.lean=0;return}
 m.elapsed+=dt;
 const returning=m.elapsed>m.seconds+m.hold;
 if(!g.daily&&!g.multi&&!g.mission&&!yieldClear(g,t,returning?m.home:m.to)){m.elapsed-=dt;t.lean=0;return}
 const p=clamp((m.elapsed-(returning?m.seconds+m.hold:0))/m.seconds,0,1);
 const a=returning?m.to:m.from,b=returning?m.home:m.to;
 t.x=a+(b-a)*p*p*(3-2*p);
 t.lean=(b-a)*.015*Math.sin(2*Math.PI*p);
 if(returning&&p===1){t.pullOut=null;t.lean=0}
}

// A seeded, short lateral move. Leave a reaction window at high speed.
// Cancel an unstarted manoeuvre if the car arrives alongside the rider.
function mergeFromKerb(g,t,dt){
 const m=t.merge,gap=t.z-g.dist,closing=Math.max(0,g.v/3.6-t.speed);
 if(t.hit||t.passed||gap<Math.max(6,closing*.48)){
   t.merge=null;t.lean=0;return
 }
 if(!m.elapsed&&(gap>Math.max(m.wait,closing*(m.seconds+.82))||t.speed<1))return;
 if(t.driver){
   const remaining=Math.max(0,m.seconds-m.elapsed);
   // A delay for a crossing or another racer cannot turn into a last-second
   // cut-in. The rider stays on the kerb until they have been passed.
   if(gap<Math.max(7,closing*(remaining+.54))){
     t.merge=null;t.lean=0;return
   }
   if(!mergeCorridor(g,t,m.to,remaining+.28)||!yieldClear(g,t,m.to)){
     t.lean=0;return
   }
 }
 m.elapsed+=dt;
 const p=Math.min(1,m.elapsed/m.seconds);
 t.x=m.from+(m.to-m.from)*p*p*(3-2*p);
 t.lean=Math.sign(m.to-m.from)*Math.sin(Math.PI*2*p)*(t.type==='auto'?.036:.168);
 if(p===1){t.merge=null;t.lean=0}
}

// The wheel hits a low kerb on the left in town. A concrete divider
// resists more of the sideways momentum and scrubs speed off the car.
function wallImpact(g){
 const dir=Math.sign(g.x),speed=g.v/3.6;
 const kerb=g.route.theme==='local'||(g.route.urban&&dir<0&&!featureAt(g.path,g.dist)?.high);
 const original=g.daily||g.mission;
 const normal=Math.max(0,dir*g.vx)+Math.max(0,dir*g.yaw)*speed*.6;
 const angle=Math.atan2(normal,speed),severity=clamp(.08+normal/12+angle*.78,0,1);
 const heavy=clamp(g.car.weight/1700,.85,1.4);
 const loss=clamp((kerb?.025:.04)+(kerb?.19:.39)*severity/Math.sqrt(heavy),.025,.5);
 if(original)impact(.72);else impact(1-loss,true);
 if(typeof collisionDamage!=='undefined')collisionDamage.add(g,{
   zone:dir<0?'left':'right',loss:Math.max(0,speed*3.6-g.v),side:Math.abs(g.vx),mass:kerb?2400:18000,kind:kerb?'kerb':'barrier'
 });
 if(original)return;
 g.yaw=-dir*severity*(kerb?.065:.14);
 g.transfer=severity*(kerb?.47:.89);
 g.bump=(kerb?.93:.33)*severity;
 g.flash=severity*(kerb?.15:.32);
 g.charge=Math.max(0,g.charge-loss*.55);
 if(kerb)sound.tick(143,.17,'triangle',.25+.46*severity,44);
 else sound.tick(322,.18+.26*severity,'sawtooth',.12+.23*severity,64);
 message((kerb?'Kerb strike':severity<.45?'Barrier scrape':'Barrier hit')+(g.multi?'  +3 s':''),'hit',.75)
}

// Resolve contact along the road and across it independently. A glancing touch
// transfers lateral momentum, a square hit closes the speed gap with the lead car.
function trafficImpact(g,t,gap,dx,width,range,drift=0){
 const closing=Math.max(0,g.v-t.speed*3.6),side=clamp(dx/(width*.46),0,1);
 const other=trafficMass[t.type]||1450;
 const mass=other/(other+g.car.weight);
 const angle=gap<range*.62&&(t.contact!=='front'||g.daily||g.multi||g.mission)?1:side*side;
 const dir=Math.sign(g.x-t.x)||-Math.sign(t.x)||1;
 const bike=other<300,bus=other>6000,original=g.daily||g.mission;
 const vx=g.vx,lateral=Math.abs(vx-drift);
 // A bike triggers a braking and avoidance input. A heavy vehicle
 // absorbs most closing speed and produces a much stronger lateral kick.
 const avoid=bike?Math.min(2.65,closing*.032)*(1-angle):0;
 const kick=original?clamp((.45+.024*closing+lateral*.73)*(.29+angle)*(.6+mass),.2,6.5)
   :clamp((.2+.026*closing+lateral*.74)*(.26+angle)*(.4+mass*1.2)+avoid,.08,6.8);
 const loss=original?Math.min(g.v,closing*(.37+.61*mass)*(1-.8*angle)+lateral*2.4)
   :Math.min(g.v,closing*(.12+mass*1.04+(bike?.08:0))*(1-.86*angle)+lateral*(.7+mass*3));
 t.hit=true;
 if(g.trafficFlow?.street&&g.trafficFlow.casual&&loss>8){
   t.incidentUntil=g.trafficFlow.time+clamp(.92+loss*.043,1.45,4.4);
   if(loss>18&&!t.recovery)t.recovery={home:t.x-(t.deflect||0),wait:g.trafficFlow.time+.42};
   t.hornUntil=0
 }
 const speed=g.v;
 impact(1-loss/Math.max(.1,speed),!original);
 g.v=Math.max(0,speed-loss);
 const drain=original?Math.min(.42,.04+loss/340):Math.min(.57,.02+loss/310+mass*.12);
 g.charge=Math.max(0,g.charge-drain);
 g.vx=dir*kick;
 if(typeof collisionDamage!=='undefined'){
   const zone=t.contact||(gap>=range*.62?'front':dir>0?'left':'right');
   const lateralChange=Math.abs(g.vx-vx);
   collisionDamage.add(g,{zone,loss,side:lateralChange,mass:other,kind:'traffic'});
   collisionDamage.vehicle?.(t,zone,closing*(1-mass)*(1-angle*.86),lateralChange*(1-mass),g.car.weight,true)
 }
 g.yaw=dir*kick*.043;
 g.transfer=Math.min(1,kick*.17);
 g.flash=clamp(.05+loss/300+kick/65,.07,.41);
 g.inv=.48;
 if(!original){
   const force=clamp((closing/115)*(1-angle*.67)+lateral*.095,0,1);
   g.flash=clamp(.045+force*(.06+.43*mass),.045,.46);
   g.bump=Math.max(g.bump||0,force*(bus?.96:bike?.12:.39));
   g.transfer=Math.max(g.transfer,force*(bus?.92:bike?.57:.4));
   if(bus){sound.tick(81,.56,'sawtooth',.18+force*.42,23);sound.tick(128,.28,'triangle',force*.63,45)}
   else if(bike)sound.tick(610,.29,'triangle',.09+force*.23,260);
   else sound.tick(t.type==='auto'?228:153,.23,'sawtooth',.12+force*.29,48)
 }
 const edge=g.route.lanes*1.825+.175-widths[t.type]/2;
 t.trackX=t.x-(t.deflect||0);
 t.x=clamp(t.x-dir*Math.min(.61,kick*.19*(1-mass)),-edge,edge);
 t.deflect=t.x-t.trackX;
 // The queue solver still caps the other vehicle's motion at the next stop.
 if(!t.row){
   t.v+=Math.min(6,closing/3.6*(1-mass)*.67*(1-angle));
   if(!original)t.speed=t.v*g.trafficFlow.road.scale(t.q);
 }
 if(!g.daily&&!g.mission&&!g.multi&&typeof streetReaction==='function'){
   const kind=({bus:'bus',school:'bus',van:'suv',thar:'suv',creta:'suv',auto:'auto',bike:'bike',swiggy:'bike',zomato:'bike',zepto:'bike',blinkit:'bike'})[t.type]||'car';
   streetReaction(kind)
 }else message((angle>.57?'Sideswipe':bike?'Emergency brake':bus?'Heavy impact':'Rear impact')+(g.mission||g.daily||g.multi?'  +3 s':''),'hit',.78)
}
