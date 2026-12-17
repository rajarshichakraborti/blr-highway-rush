'use strict';
// The category is set on the starting grid, so
// changing drive mode during the race still affects the player's advantage.
function prepareRival(g){
  g.rival=null;g.extraRivals=[];
  const office=g.daily?.weekly60&&g.daily.field===3;
  if(g.daily&&!office){
    if(g.tape)g.rival={rival:true,ghost:true,road:true,art:g.sprite,car:g.car,w:g.car.width,x:g.x,z:0,v:0,finishTime:0};
    return
  }
  if(g.mission||g.route.longDrive||(!office&&!['club','pro'].includes(prefs.opponent)))return;
  const pro=!office&&prefs.opponent==='pro';
  const pool=['a6','q3','bmw','q5'].filter(id=>id!==g.car.id);
  const seed=g.route.i+g.route.from+(pro?2:0);
  const edge=(g.route.lanes-1)*1.825;
  const x=g.route.lanes===2||seed%2===0?edge:-edge;
  const profile=driveModes[prefs.drive];
  const count=office?3:clamp(Math.trunc(Number(prefs.bots))||1,1,3);
  // Use a staggered grid and different pace profiles. Keep the primary
  // opponent's seed and performance unchanged for existing setup links.
  const grid=g.route.lanes===2?[[x,0],[-x,8],[x,15]]:[[x,0],[-x,0],[0,10]];
  for(let j=0;j<count;j++){
    const car=cars.find(c=>c.id===pool[(seed+j)%pool.length]);
    const [lane,z]=grid[j];
    const bot={rival:true,road:true,car,art:art((car.sprite||car.id)+'-r'),w:car.width*1.03,
      x:lane,z,v:0,vx:0,lane,edge,finishTime:0,pro,level:office?'club':prefs.opponent,
      launch:g.stats.accel*profile.response*(pro?1.22:1.13)*[1,.95,1.025][j],
      top:g.stats.top*profile.top*[1,1.012,.955][j],phase:(seed+j)*1.7};
    if(j===0)g.rival=bot;
    else g.extraRivals.push(bot);
  }
  g.fieldSize=count+1;
}

function moveRival(g,dt,prev=g.dist){
  if(!g.rival||g.multi)return;
  if(g.rival.ghost){if(!g.rival.finishTime)ghostTape.step(g);return}
  const field=[g.rival,...g.extraRivals].filter(o=>!o.finishTime&&!o.hidden&&!o.ghost);
  for(const o of field){o.prevZ=o.z;o.prevX=o.x}
  for(const o of field)moveBot(g,o,dt,field);
  // Keep order stable through a crash. Resolve from the leader back so
  // a whole queue can stop within this step, even at low frame rates.
  field.sort((a,b)=>b.prevZ-a.prevZ);
  for(const o of field)rivalContact(g,o,dt);
  for(let pass=0;pass<5;pass++){
    let moved=false;
    for(let j=0;j<field.length;j++){
      const o=field[j];
      for(const t of g.traffic){
        if(t.z<o.z-9||t.hidden||t.ghost)continue;
        if(t.z>o.z+9)break;
        if(fieldContact(g,o,t,dt))moved=true
      }
      for(let k=0;k<j;k++)if(fieldContact(g,o,field[k],dt))moved=true;
      if(Math.abs(o.z-g.dist)>=4.6-1e-7||Math.abs(o.x-g.x)>=(o.car.width+g.car.width)/2-1e-7)continue;
      // A following car can only push as far as the next bumper. Clip
      // this tick's movement, never distance covered in previous ticks.
      if(o.prevZ-prev>=4.6-1e-6&&o.z>g.dist&&prev<g.dist){
        g.dist=Math.max(prev,o.z-4.6);
        g.v=Math.min(g.v,o.v)
      }
      rivalContact(g,o,0);
      moved=true
    }
    if(!moved)break
  }
  for(const o of field){
    if(typeof driverTalk!=='undefined'&&Math.abs(g.dist-o.z)<=9)driverTalk.observe(g,o,o.z-g.dist);
    if(o.z>=g.route.length){
      o.finishTime=g.time-Math.min(dt,(o.z-g.route.length)*3.6/Math.max(1,o.v));
      o.z=g.route.length;o.v=0;
    }
  }
}

// Car centres use metres. Resolve every overlap, even during a previous
// crash's screen flash. Only a fresh closing impact can score damage.
function rivalContact(g,o,dt){
  if(g.multi||o.ghost||o.hidden||o.finishTime)return;
  const dx=o.x-g.x,dz=o.z-g.dist,width=(g.car.width+o.car.width)/2,length=4.6;
  const px=width-Math.abs(dx),pz=length-Math.abs(dz);
  if(px<=0||pz<=0){
    if(o.contact&&(px<-.23||pz<-.9)){
      o.contact-=dt;
      if(o.contact<=0)o.contact=0;
    }
    return;
  }
  const mass=o.car.weight,share=mass/(mass+g.car.weight);
  const sx=Math.sign(dx)||1,sz=Math.sign(dz)||1;
  const closingX=(g.vx-o.vx)*sx,closingZ=(g.v-o.v)*sz/3.6;
  // At a corner use whichever axis entered last. Prevent a slight
  // side scrape at speed from turning into a full rear-end impact.
  const enteredX=closingX>0&&px<=closingX*dt+.0001;
  const enteredZ=closingZ>0&&pz<=closingZ*dt+.0001;
  let lateral=px<pz;
  if(enteredX||enteredZ)lateral=enteredX&&(!enteredZ||px*closingZ<pz*closingX);
  const v=g.v,vx=g.vx,otherV=o.v,otherX=o.vx;
  if(lateral){
    const wall=g.route.lanes*1.825+.175-g.car.width/2;
    g.x=clamp(g.x-sx*px*share,-wall,wall);
    o.x=clamp(g.x+sx*width,-o.edge,o.edge);
    g.x=o.x-sx*width;
    const impulse=Math.max(0,closingX)*1.13;
    g.vx=clamp(g.vx-sx*impulse*share,-8,8);
    o.vx=clamp(o.vx+sx*impulse*(1-share),-8,8);
    // Tangential friction transfers a small part of the speed difference.
    const drag=clamp(g.v-o.v,-impulse*1.7,impulse*1.7);
    g.v-=drag*share;o.v+=drag*(1-share);
  }else{
    // Correct grid spacing on the bot only. Never roll back the driver's
    // odometer, signal crossings, or checkpoints.
    o.z=Math.max(0,g.dist+sz*length);
    const impulse=Math.max(0,closingZ)*3.6*1.12;
    g.v-=sz*impulse*share;o.v+=sz*impulse*(1-share);
  }
  g.v=clamp(g.v,0,g.stats.top+51);g.peak=Math.max(g.peak,g.v);
  o.v=Math.max(0,o.v);
  const loss=Math.abs(g.v-v),side=Math.abs(g.vx-vx);
  if(o.contact){o.contact=.22;return}
  if(Math.hypot(loss/3.6,side)<.35)return;
  o.contact=.22;
  const zone=lateral?(sx>0?'right':'left'):(sz>0?'front':'rear');
  g.hits++;g.flash=.32;g.boost=false;
  g.yaw=clamp(g.yaw+(g.vx-vx)*.04,-.42,.42);
  if(typeof collisionDamage!=='undefined'){
    collisionDamage.add(g,{zone,loss,side,mass,kind:'rival'});
    collisionDamage.vehicle?.(o,zone,Math.abs(o.v-otherV),Math.abs(o.vx-otherX),g.car.weight,true)
  }
  sound.tick(95,.24,'sawtooth',.38,28);
  message(o.car.name+' · Contact','hit',.72);
}

// Resolve AI against other AI and against through traffic. A road vehicle's
// q coordinate belongs to the queue solver. Exchange velocity but correct
// longitudinal penetration on the racer only, keeping the queue sorted.
function fieldContact(g,o,t,dt){
  const road=!t.rival,dx=t.x-o.x,dz=t.z-o.z;
  const length=road?trafficRange(t.type):4.6;
  const width=road?(o.car.width+widths[t.type])*.46:(o.car.width+t.car.width)*.5;
  const px=width-Math.abs(dx),pz=length-Math.abs(dz);
  if(px<1e-7||pz<1e-7){
    if(px<-.14||pz<-.45)o.contacts?.delete(t);
    return false
  }
  const oldX=(t.prevX??t.x)-o.prevX,oldZ=(t.prevZ??t.z)-o.prevZ;
  const sx=Math.sign(oldX)||Math.sign(dx)||1,sz=Math.sign(oldZ)||Math.sign(dz)||1;
  const intoX=Math.abs(oldX)-width,intoZ=Math.abs(oldZ)-length;
  const side=Math.max(intoX,intoZ)>=-1e-6?intoX*pz>intoZ*px:px<pz;
  const mass=road?trafficMass[t.type]:t.car.weight;
  const share=mass/(mass+o.car.weight);
  const fresh=!o.contacts?.has(t);
  const speed=road?t.speed*3.6:t.v;
  const vx=road?(dt?clamp((t.x-(t.prevX??t.x))/dt,-8,8):0):t.vx;
  const closing=side?(o.vx-vx)*sx:(o.v-speed)*sz/3.6;
  const impulse=Math.max(0,closing)*(fresh?1.09:1);
  if(side){
    o.x=clamp(t.x-sx*width,-o.edge,o.edge);
    if(sx*(t.x-o.x)<width-1e-7){
      if(road){
        t.trackX=t.x-(t.deflect||0);
        t.x=o.x+sx*width;t.deflect=t.x-t.trackX
      }else t.x=o.x+sx*width
    }
    o.vx=clamp(o.vx-sx*impulse*(road?1:share),-8,8);
    if(!road)t.vx=clamp(t.vx+sx*impulse*(1-share),-8,8)
  }else{
    o.z=Math.max(0,t.z-sz*length);
    o.v=Math.max(0,o.v-sz*impulse*3.6*share);
    if(road){
      t.v=Math.max(0,t.v+sz*Math.min(6,impulse*(1-share)));
      t.speed=t.v*g.trafficFlow.road.scale(t.q);
      o.v=sz>0?Math.min(o.v,t.speed*3.6):Math.max(o.v,t.speed*3.6)
    }else t.v=Math.max(0,t.v+sz*impulse*3.6*(1-share))
  }
  if(fresh&&closing>.5){
    (o.contacts??=new WeakSet()).add(t);
    if(typeof collisionDamage!=='undefined'){
      const zone=side?(sx>0?'right':'left'):(sz>0?'front':'rear');
      const loss=side?0:impulse*3.6,kick=side?impulse:0;
      collisionDamage.vehicle?.(o,zone,loss*share,kick*share,mass);
      collisionDamage.vehicle?.(t,zone,loss*(1-share),kick*(1-share),o.car.weight,true)
    }
  }
  return true
}

function moveBot(g,o,dt,field){
  if(o.finishTime)return;
  const wear=o.damage?.total||0;
  const left=g.route.length-o.z;
  const i=Math.floor(o.z);
  // Read the road ahead, lift into bends and carry speed down the straights.
  const bend=Math.min(1,Math.abs(g.path.curve[i+41])*140);
  const wave=Math.sin(o.phase+o.z/146);
  const clear=!g.trafficFlow,light=prefs.density==='light';
  // Without traffic there are no pass bonuses to recharge Speed Mode.
  const cruise=o.pro?(clear?1.05:light?1.067:1.047):(clear?1.037:light?.96:.917);
  const target=o.top*(cruise+.047*wave-bend*(o.pro?.089:.129))*(o.damage?collisionDamage.speed(o):1);
  // A limited catch-up bonus on open stretches. It fades out before the line.
  const gap=g.dist-o.z;
  const draft=clamp((gap-20)/95,-1,1)*clamp((left-95)/270,0,1);
  const junction=signalState(g,lastPassed(g.route.marks,o.z)+1);
  const red=junction&&junction.color!=='green'&&junction.z-o.z<225;
  const stop=red?Math.sqrt(Math.max(0,junction.z-o.z-3)*2*10*12.96):999;
  const bendSpeed=cornerAhead(g,o.z,o.v).best;
  const flow=(1-(g.trafficFlow?.pressure||0)*(o.pro?.09:.17))*(wear>=60?.85:1);
  let speed=Math.max(0,Math.min(target*flow+draft*(o.pro?17:24),bendSpeed*(o.pro?1.01:.88),stop));
  const accel=o.launch*(1-.74*Math.pow(Math.min(1,o.v/o.top),1.65))*(o.damage?collisionDamage.power(o):1)*(wear>=60?.84:1);
  // Scan past adjacent cars. Choose an open lane before braking, then
  // respect the leader's stopping distance until physically clear of it.
  const range=clamp(o.v/3.6*1.3,23,88);
  let blocked=false;
  function follow(x,dz,w,length,v){
    if(dz<=0||dz>range)return;
    const space=(w+o.car.width)/2+.08;
    if(Math.abs(x-o.lane)<space&&v<speed-2)blocked=true;
    if(Math.abs(x-o.x)<space)
      speed=Math.min(speed,Math.sqrt(v*v+2*9*12.96*Math.max(0,dz-length-1.25)))
  }
  follow(g.x,gap,g.car.width,4.6,g.v);
  for(const b of field)if(b!==o)follow(b.x,b.z-o.z,b.car.width,4.6,b.v);
  for(const t of g.traffic){
    if(t.z>o.z+range)break;
    if(t.z>o.z&&!t.ghost&&!t.hidden)follow(t.x,t.z-o.z,widths[t.type],trafficRange(t.type),t.speed*3.6)
  }
  if(blocked&&Math.abs(o.x-o.lane)<.8){
    for(const lane of [o.lane-3.65,o.lane+3.65]){
      if(Math.abs(lane)>o.edge||Math.abs(gap)<22&&Math.abs(g.x-lane)<2.05)continue;
      if(field.some(b=>b!==o&&Math.abs(b.z-o.z)<15&&Math.min(Math.abs(b.x-lane),Math.abs(b.lane-lane))<2.05))continue;
      if(g.traffic.some(t=>!t.ghost&&!t.hidden&&t.z>o.z-9&&t.z<o.z+range*.8&&Math.abs(t.x-lane)<(o.car.width+widths[t.type])*.5+.15))continue;
      o.lane=lane;break
    }
  }
  o.v+=clamp(speed-o.v,-(red?45:32)*dt,accel*dt);
  let steer=clamp((o.lane-o.x)*6,-6.4,6.4);
  if(Math.abs(gap)<6&&steer*(g.x-o.x)>0&&Math.abs(g.x-o.x)<2.6)steer=0;
  o.vx+=(steer-o.vx)*(1-Math.exp(-14*dt));
  o.x=clamp(o.x+o.vx*dt,-o.edge,o.edge);
  if(Math.abs(o.x)===o.edge)o.vx=0;
  if(red&&o.z+o.v*dt/3.6>=junction.z-2)o.v=0;
  o.z+=o.v*dt/3.6;
}
