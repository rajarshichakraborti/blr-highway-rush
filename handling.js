'use strict';
// Two-axle grip model in road-relative coordinates. The chase camera follows the
// centreline. Steering requests lateral acceleration in addition to bend demand.
// Grip is shared with braking/drive, and slip carries across input changes.
function gripLimit(g){
 return 9.81*(g.rough?.71:1)*(g.car.grip||1)*(prefs.rain?.73:1)*(g.car.weight>2000?.94:1)
}
function cornerDemand(g,i){
 // Arcade roads compress the highway distances. Account for that compression
 // while retaining the full curvature of short urban turns.
 return g.path.curve[i]*(g.route.urban||g.route.theme==='local'?1:g.route.theme==='country'?.54:.67)
}
function tunedForce(g,ratio){
 const map=g.stats.map;
 let gain=1;
 if(map?.kind==='code6')gain=1+.145*Math.exp(-(((ratio-.49)/.18)**2))-.067*Math.max(0,1-ratio*4);
 else if(map?.kind==='wolf')gain=1+.095*ratio-.056*Math.exp(-(((ratio-.32)/.22)**2));
 if(map?.stage===2)gain*=1+.06*ratio;
 return gain
}
// Local control sensitivity. Blend out the extra response on fast roads.
// This leaves the maximum steering force and both tyre limits untouched.
function steeringGain(g){
 const feel=typeof steeringFeel==='undefined'?'responsive':steeringFeel;
 const city=clamp((155-(g?.v||0))/55,0,1);
 return city*(feel==='classic'?0:feel==='quick'?1.8:1)
}
function handleCar(g,dt,profile,ratio,input,throttle){
 const speed=g.v/3.6, i=Math.floor(g.dist), limit=gripLimit(g);
 const push=g.car.axle==='FWD', rear=g.car.axle==='RWD', heavy=g.car.weight>=2000;
 const drive=throttle&&!g.brake, gain=g.boost?1.38:drive?1:0;
 const load=clamp((speed-11)/22,0,1),power=clamp(g.stats.nm/460,.75,1.4);
 // Road tyres have grip to spare in a normal lane change. Ease front
 // saturation on lighter FWD saloons without changing high-speed corner demand.
 const saloon=!g.daily&&['a4','a6','octavia'].includes(g.car.id);
 const bite=saloon?1-clamp((g.v-100)/65,0,1):0;
 const demand=cornerDemand(g,i)*speed*speed;
 const rate=clamp(g.v/45,0,1),sensitivity=profile.steering*(heavy?.92:1);
 // Take up opposite lock promptly when the player changes direction.
 const reversing=input*g.steer<0;
 const response=(8.5+1.6*bite)/(1+ratio*.85)*(heavy?.85:1)*
   (1+steeringGain(g)*(reversing?.38:input?.20:.17));
 g.steer+=(input-g.steer)*(1-Math.exp(-(input?response:response*1.45)*dt));
 const assist=prefs.drive===0?.7:prefs.drive===1?.87:1;
 const steerRequest=g.steer*sensitivity*rate*(7.5+5.5*load);
 // Abrupt reversal and lift off transfer weight to the front axle.
 const lifting=(!drive&&g.wasDriving&&load>.4);
 g.transfer=clamp((g.transfer||0)*Math.exp(-dt*3)+(lifting?.38:0),0,1);
 g.wasDriving=drive;
 const brake=g.brake?.68:0;
 const frontUse=clamp(brake+(.55-.135*bite)*gain*(push?1:rear?.15:.48)*load*power,0,.86);
 const rearUse=clamp(.83*brake+.66*gain*(rear?1:push?.08:.57)*load*power,0,.9);
 const capF=limit*(1+.076*bite)*(push?.93:rear?1.04:heavy?.93:.99)*Math.sqrt(1-frontUse*frontUse);
 const capR=limit*(rear?.93:push?1.14:1.025)*Math.sqrt(1-rearUse*rearUse)*(1-.29*g.transfer-.12*brake);
 const desired=demand+steerRequest;
 const front=clamp(desired,-capF,capF), back=clamp(desired,-capR,capR);
 const excess=Math.max(0,Math.abs(desired)/Math.min(capF,capR)-1);
 const slip=load*clamp(excess*.89,0,1);
 const over=capR<capF*.955;
 const underTarget=over?0:slip*(1-.31*bite);
 const overTarget=over?slip*assist:0;
 const counter=input*g.yaw<0;
 g.under+=(underTarget-g.under)*(1-Math.exp(-dt*(underTarget>g.under?7:4.3)));
 g.over+=(overTarget-g.over)*(1-Math.exp(-dt*(counter?11:overTarget>g.over?7:2.6)));
 const turn=Math.sign(desired);
 const yawTarget=turn*g.over*(.15+.13*assist);
 g.yaw+=(yawTarget-g.yaw)*(1-Math.exp(-dt*(counter?13:5)));
 // The difference between the road's turn and the actual available lateral
 // acceleration pushes the car outwards, even at full steering lock.
 const actual=.59*front+.41*back;
 const force=clamp(actual-demand,-15,15);
 const resistance=(input?1.66:4.85)*(1-.46*g.over);
 const slipSide=g.yaw*load*22;
 const drift=clamp(demand,-14,14)*.105*load*(1-.47*bite);
 g.vx+=dt*((force+slipSide-drift)-resistance*g.vx);
 if(speed<4)g.vx*=Math.exp(-(4-speed)*dt*2.8);
 g.vx=clamp(g.vx,-8,8);g.x+=g.vx*dt;
 g.v=Math.max(0,g.v-dt*(g.under*24+g.over*29+Math.max(0,Math.abs(demand)-limit)*2.4));
 g.slip=Math.max(g.under,g.over);
 if(g.slip>.23&&g.v>54&&!g.wall){g.slipType=g.over>g.under?'Oversteer':'Understeer';g.slipUntil=g.time+.44}
 const curvature=Math.abs(cornerDemand(g,i));
 g.bendSpeed=curvature<.0001?999:Math.round(3.6*Math.sqrt(limit*.91/curvature));
}
function cornerAhead(g,from,v){
 const span=clamp(v*.79,40,185),cap=gripLimit(g);
 let best=999,dir=0,distance=0;
 for(let k=10;k<=span;k+=9){
   const curve=cornerDemand(g,Math.floor(from+k));
   if(Math.abs(curve)<.001)continue;
   const corner=3.6*Math.sqrt(cap*.84/Math.abs(curve));
   const suggested=Math.sqrt(corner*corner+Math.max(0,k-12)*2*7*12.96);
   if(suggested<best){best=suggested;dir=Math.sign(curve);distance=k}
 }
 return {best,dir,distance}
}
function gripHUD(g){
 const el=$('#gripCue');
 let s='',kind='';
 if(g.time>0&&!g.wall&&g.v>50){
  const next=cornerAhead(g,g.dist,g.v);
  if(g.slipUntil>g.time){
   s=g.slipType;kind='slip'
  }else if(next.best<g.v+4){
   s=(next.dir<0?'Left bend':'Right bend')+' · Brake';kind='caution'
  }
 }
 if(el.textContent!==s)el.textContent=s;
 el.hidden=!s;el.className=kind
}
