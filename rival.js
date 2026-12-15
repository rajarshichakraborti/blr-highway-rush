'use strict';
// One non-contact opponent. The category is set on the starting grid, so
// changing drive mode during the race still affects the player's advantage.
function prepareRival(g){
  g.rival=null;
  if(g.daily){
    if(g.tape)g.rival={rival:true,ghost:true,road:true,art:g.sprite,car:g.car,w:g.car.width,x:g.x,z:0,v:0,finishTime:0};
    return
  }
  if(g.mission||g.route.longDrive||!['club','pro'].includes(prefs.opponent))return;
  const pro=prefs.opponent==='pro';
  const pool=['a6','q3','bmw','q5'].filter(id=>id!==g.car.id);
  const seed=g.route.i+g.route.from+(pro?2:0);
  const car=cars.find(c=>c.id===pool[seed%pool.length]);
  const edge=(g.route.lanes-1)*1.825;
  const x=g.route.lanes===2||seed%2===0?edge:-edge;
  const profile=driveModes[prefs.drive];
  g.rival={rival:true,road:true,car,art:art((car.sprite||car.id)+'-r'),w:car.width*1.03,
    x,z:0,v:0,lane:x,edge,finishTime:0,pro,level:prefs.opponent,
    launch:g.stats.accel*profile.response*(pro?1.22:1.13),
    top:g.stats.top*profile.top,phase:seed*1.7};
}

function moveRival(g,dt){
  const o=g.rival;
  if(!o||o.finishTime)return;
  if(o.ghost){ghostTape.step(g);return}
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
  const steer=clamp((o.lane-o.x)*6,-6.4,6.4);
  o.x+=steer*dt;
  if(red&&o.z+o.v*dt/3.6>=junction.z-2)o.v=0;
  o.z+=o.v*dt/3.6;
  if(o.z>=g.route.length){
    o.finishTime=g.time-(o.z-g.route.length)*3.6/o.v;
    o.z=g.route.length;o.v=0;
  }
}
