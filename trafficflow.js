'use strict';
// Traffic runs on a moving grid of slots, only keeping the ones around the
// player. Each slot has its own seed so a slow start or a stop cannot exhaust it.
function prepareTraffic(g, density='normal') {
  g.traffic=[];
  g.trafficFlow=null;
  if (density==='empty') return;

  const r=g.route, lanes=r.lanes;
  const country=r.theme==='country', local=r.theme==='local';
  const highway=r.deck==='airport'||r.deck==='elevated'||r.deck==='double';
  const speed=country?21:highway?19:local?10:15;
  // Keep even light traffic within the 265 m draw distance at matching speeds.
  const light=density==='light';
  const spacing=light?Math.min(228,r.traffic*1.85):r.traffic;
  const mix=country?['truck','truck','van','cab','truck','cab']:
    highway?['cab','van','cab','van','cab']:
    local||r.city==='Delhi'?['auto','cab','van','auto','cab']:
    ['auto','cab','bus','van','cab','auto','cab'];
  const seed=851+Math.imul(r.i+1,124953);
  // Each group of lanes is a shuffled cycle. The next cycle can start in
  // the same lane but there are never long runs of a single empty lane.
  function create(slot) {
    const group=Math.floor(slot/lanes), j=slot-group*lanes;
    const shuffle=generator(seed ^ Math.imul(group,0x9e3779b9));
    const lane=(Math.floor(shuffle()*lanes)+j*(shuffle()<.5?1:lanes-1))%lanes;
    const rng=generator(seed ^ Math.imul(slot,0x85ebca6b));
    const type=mix[Math.floor(rng()*mix.length)];
    const origin=76+slot*spacing+(slot?(rng()-.5)*(light?.07:.24)*spacing:0);
    return {slot,origin,x:(lane-(lanes-1)*.5)*3.65,type,phase:rng()*Math.PI*2,
      omega:.15+rng()*.13,z:0,speed,hit:false,scored:false,armed:false};
  }
  g.trafficFlow={spacing,create,speed,time:g.time||0};
  moveTraffic(g,0);
}

function moveTraffic(g,dt) {
  const f=g.trafficFlow;
  if (!f) return;
  f.time+=dt;
  const list=g.traffic, offset=f.speed*f.time, centre=g.dist-offset-76;
  const lo=Math.floor((centre-70)/f.spacing),hi=Math.ceil((centre+460)/f.spacing);
  // The range can advance in either direction as traffic catches a stopped car.
  while(list.length && list[0].slot<lo) list.shift();
  while(list.length && list[list.length-1].slot>hi) list.pop();
  if(!list.length) list.push(f.create(lo));
  while(list[0].slot>lo) list.unshift(f.create(list[0].slot-1));
  while(list[list.length-1].slot<hi) list.push(f.create(list[list.length-1].slot+1));

  for(const t of list) {
    // Smooth variation is bounded to 9 m either way. Even on the busiest
    // route the next vehicle is over 60 m away across *all* lanes.
    const wave=t.phase+f.time*t.omega;
    t.z=t.origin+offset+9*Math.sin(wave);
    t.speed=f.speed+9*t.omega*Math.cos(wave);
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
    if(t.armed && gap<4.25 && gap>-.6 && dx<width*.46 && !t.hit && !g.inv) {
      t.hit=true;
      impact(.49);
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
