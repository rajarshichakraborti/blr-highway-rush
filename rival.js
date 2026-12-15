'use strict';
// The category is set on the starting grid, so
// changing drive mode during the race still affects the player's advantage.
function prepareRival(g){
  g.rival=null;g.extraRivals=[];
  if(g.daily){
    if(g.tape)g.rival={rival:true,ghost:true,road:true,art:g.sprite,car:g.car,w:g.car.width,x:g.x,z:0,v:0,finishTime:0};
    return
  }
  if(g.mission||g.route.longDrive||!['club','pro'].includes(prefs.opponent))return;
  const pro=prefs.opponent==='pro';
  const pool=['a6','q3','bmw','q5'].filter(id=>id!==g.car.id);
  const seed=g.route.i+g.route.from+(pro?2:0);
  const edge=(g.route.lanes-1)*1.825;
  const x=g.route.lanes===2||seed%2===0?edge:-edge;
  const profile=driveModes[prefs.drive];
  const count=clamp(Math.trunc(Number(prefs.bots))||1,1,3);
  // Use a staggered grid and different pace profiles. Keep the primary
  // opponent's seed and performance unchanged for existing setup links.
  const grid=g.route.lanes===2?[[x,0],[-x,8],[x,15]]:[[x,0],[-x,0],[0,10]];
  for(let j=0;j<count;j++){
    const car=cars.find(c=>c.id===pool[(seed+j)%pool.length]);
    const [lane,z]=grid[j];
    const bot={rival:true,road:true,car,art:art((car.sprite||car.id)+'-r'),w:car.width*1.03,
      x:lane,z,v:0,vx:0,lane,edge,finishTime:0,pro,level:prefs.opponent,
      launch:g.stats.accel*profile.response*(pro?1.22:1.13)*[1,.95,1.025][j],
      top:g.stats.top*profile.top*[1,1.012,.955][j],phase:(seed+j)*1.7};
    if(j===0)g.rival=bot;
    else g.extraRivals.push(bot);
  }
  g.fieldSize=count+1;
}

function moveRival(g,dt){
  if(!g.rival)return;
  if(g.rival.ghost){if(!g.rival.finishTime)ghostTape.step(g);return}
  moveBot(g,g.rival,dt);
  for(const other of g.extraRivals)moveBot(g,other,dt);
}

// Car centres use metres. Resolve every overlap, even during a previous
// crash's screen flash. Only a fresh closing impact can score damage.
function rivalContact(g,o,dt){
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
  const v=g.v,vx=g.vx;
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
  if(typeof collisionDamage!=='undefined')collisionDamage.add(g,{zone,loss,side,mass,kind:'rival'});
  sound.tick(95,.24,'sawtooth',.38,28);
  message(o.car.name+' · Contact','hit',.72);
}

function moveBot(g,o,dt){
  if(o.finishTime)return;
  const left=g.route.length-o.z;
  const i=Math.floor(o.z);
  // Read the road ahead, lift into bends and carry speed down the straights.
  const bend=Math.min(1,Math.abs(g.path.curve[i+41])*140);
  const wave=Math.sin(o.phase+o.z/146);
  const clear=!g.trafficFlow,light=prefs.density==='light';
  // Without traffic there are no pass bonuses to recharge Speed Mode.
  const cruise=o.pro?(clear?1.05:light?1.067:1.047):(clear?1.037:light?.96:.917);
  const target=o.top*(cruise+.047*wave-bend*(o.pro?.089:.129));
  // A limited catch-up bonus on open stretches. It fades out before the line.
  const gap=g.dist-o.z;
  const draft=clamp((gap-20)/95,-1,1)*clamp((left-95)/270,0,1);
  const junction=signalState(g,lastPassed(g.route.marks,o.z)+1);
  const red=junction&&junction.color!=='green'&&junction.z-o.z<225;
  const stop=red?Math.sqrt(Math.max(0,junction.z-o.z-3)*2*10*12.96):999;
  const bendSpeed=cornerAhead(g,o.z,o.v).best;
  const flow=1-(g.trafficFlow?.pressure||0)*(o.pro?.09:.17);
  const speed=Math.max(0,Math.min(target*flow+draft*(o.pro?17:24),bendSpeed*(o.pro?1.01:.88),stop));
  const accel=o.launch*(1-.74*Math.pow(Math.min(1,o.v/o.top),1.65));
  o.v+=clamp(speed-o.v,-(red?45:32)*dt,accel*dt);
  // Each lane change spans one lane. Do not cut across the previous car.
  const range=clamp(o.v/3.6*1.07,23,72);
  for(const t of g.traffic){
    const dz=t.z-o.z;
    if(dz< -8)continue;
    if(dz>range||dz<=6||Math.abs(t.x-o.lane)>1)break;
    if(o.lane===0)o.lane=(g.path.curve[i+45]>0?1:-1)*3.65;
    else o.lane-=Math.sign(o.lane)*3.65;
    break;
  }
  // Pass a slower driver without steering into another occupied lane.
  const inFront=gap>0&&gap<22&&Math.abs(g.x-o.lane)<1.95;
  if(g.extraRivals.length||inFront){
    const field=[g.rival,...g.extraRivals];
    if(inFront||field.some(b=>!b.finishTime&&b.z>o.z&&b.z-o.z<22&&Math.abs(b.x-o.lane)<1.65)){
      for(const lane of [o.lane-3.65,o.lane+3.65]){
        if(Math.abs(gap)<22&&Math.abs(g.x-lane)<1.95)continue;
        if(Math.abs(lane)>o.edge||field.some(b=>b!==o&&!b.finishTime&&Math.abs(b.z-o.z)<11&&Math.abs(b.lane-lane)<1.65))continue;
        if(g.traffic.some(t=>Math.abs(t.z-o.z)<12&&Math.abs(t.x-lane)<1.7))continue;
        o.lane=lane;break;
      }
    }
  }
  let steer=clamp((o.lane-o.x)*6,-6.4,6.4);
  if(Math.abs(gap)<6&&steer*(g.x-o.x)>0&&Math.abs(g.x-o.x)<2.6)steer=0;
  o.vx+=(steer-o.vx)*(1-Math.exp(-14*dt));
  o.x=clamp(o.x+o.vx*dt,-o.edge,o.edge);
  if(Math.abs(o.x)===o.edge)o.vx=0;
  if(red&&o.z+o.v*dt/3.6>=junction.z-2)o.v=0;
  o.z+=o.v*dt/3.6;
  rivalContact(g,o,dt);
  if(typeof driverTalk!=='undefined'&&Math.abs(g.dist-o.z)<=9)driverTalk.observe(g,o,o.z-g.dist);
  if(o.z>=g.route.length){
    o.finishTime=g.time-Math.min(dt,(o.z-g.route.length)*3.6/Math.max(1,o.v));
    o.z=g.route.length;o.v=0;
  }
}
