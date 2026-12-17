'use strict';
// Apply the same curve at different sensor rates. Only track neutral drift
// inside the dead band, where an intentional turn cannot be lost.
function tiltResponse(tilt,neutral,axis,sensitivity,dt){
 const delta=((tilt-neutral+540)%360)-180;
 if(dt>.45)return {neutral:tilt,axis:0};
 const interval=clamp(dt,0,.1);
 if(Math.abs(delta)<1.2&&Math.abs(axis)<.03)neutral+=delta*(1-Math.exp(-interval*.6));
 const turn=clamp((Math.abs(delta)-1.75)*sensitivity/26,0,1);
 const aim=Math.sign(delta)*turn*(.74+.26*turn);
 const rate=aim*axis<0?31:Math.abs(aim)<Math.abs(axis)?27:17;
 axis+=(aim-axis)*(1-Math.exp(-rate*interval));
 return {neutral,axis:!turn&&Math.abs(axis)<.004?0:axis}
}
// Two-axle grip model in road-relative coordinates. The chase camera follows the
// centreline. Steering requests lateral acceleration in addition to bend demand.
// Grip is shared with braking/drive, and slip carries across input changes.
function gripLimit(g){
 return 9.81*(g.rough?.71:1)*(g.car.grip||1)*(g.wetness!=null?1-.27*g.wetness:prefs.rain?.73:1)*(g.car.weight>2000?.94:1)*(typeof collisionDamage!=='undefined'&&g.damage?collisionDamage.grip(g):1)*(1+.035*(g.upgrades?.tyres||0))
}
function cornerDemand(g,i){
 // Arcade roads compress the highway distances. Account for that compression
 // while retaining the full curvature of short urban turns.
 return g.path.curve[i]*(g.route.urban||g.route.theme==='local'?1:g.route.theme==='country'?.54:.67)
}
// Arcade scaling retains short straight stops on the compressed courses.
// Full braking and full cornering draw from the same grip ellipse. Asking
// for more lock reserves lateral grip at the cost of stopping distance.
function brakeCeiling(g){return gripLimit(g)*(g.a4Sim?3.6*1.05:52/9.81)*(1+.045*(g.upgrades?.brakes||0))}
function steeringDemand(g,speed,profile){
 const load=clamp((speed-11)/22,0,1);
 return g.steer*profile.steering*(g.car.weight>=2000?.92:1)*clamp(g.v/45,0,1)*(7.5+5.5*load)
}
function brakeAllocation(g){
 const speed=g.v/3.6,limit=gripLimit(g);
 const lateral=cornerDemand(g,Math.floor(g.dist))*speed*speed+steeringDemand(g,speed,driveModes[prefs.drive]);
 // Keep some lateral grip available for the next input even on a straight.
 const reserve=clamp(.14+.94*Math.abs(lateral)/limit,.14,g.assist&&!g.brake?.85:.75);
 return Math.sqrt(1-reserve*reserve)
}
function brakeForce(g){
 // Remember exactly how much was applied before speed and steering change.
 g.brakeUse=brakeAllocation(g);
 return brakeCeiling(g)*g.brakeUse
}
// A4 road mode: front tyres share lateral and longitudinal demand. A
// longitudinal load transfer calculation puts less weight on the driven axle
// on launch, unlike an AWD car. Existing competition rules use the legacy map.
// Hydraulic brakes have immediate bite, then build to the existing tyre
// limit. Letting either pedal go cuts the command immediately. Boost, brake
// assist and service-stop limits retain their priority over pedal smoothing.
function pedalForce(g,requested,dt){
 const s=g.chassis;
 if(!s||!dt)return requested;
 const gas=requested>0&&!g.brake&&!g.boost;
 s.throttle=gas?1-(1-s.throttle)*Math.exp(-dt*(prefs.drive===0?17:prefs.drive===2?36:24)):0;
 s.brake=g.brake?1-(1-s.brake)*Math.exp(-dt*38):0;
 // ABS only cycles when the pedal requests nearly all available grip.
 // Share the pressure waveform with tyre sound and camera feedback.
 const wet=g.wetness??(prefs.rain?1:0);
 const demand=(g.brakeUse||0)*s.brake;
 s.abs=g.brake&&requested<0?clamp((demand-.925+.055*wet)*19,0,1)*clamp((g.v-9)/14,0,1):0;
 s.absPhase=s.abs?((s.absPhase||0)+dt*9)%1:0;
 if(g.brake&&requested<0){
   const release=.5-.5*Math.cos(s.absPhase*2*Math.PI);
   const bite=(.69+.31*s.brake)*(1-(.036+.024*wet)*s.abs*release);
   if(g.brakeUse!=null)g.brakeUse*=bite;
   return requested*bite
 }
 return gas?requested*(.66+.34*s.throttle):requested
}
function a4Traction(g,requested,dt){
 if(!g.a4Sim&&!g.roadSim)return requested;
 requested=pedalForce(g,requested,dt);
 if(requested<=0||g.boost){g.a4TractionLoss=0;return requested;}
 const gravity=9.81,mu=gripLimit(g)/gravity;
 const s=g.chassis,wheelbase=s?.wheelbase??2.808,cg=s?.height??(g.car.weight>2000?.69:.54);
 const allDriven=g.car.axle==='AWD'||g.car.axle==='4×4';
 const staticFront=s?.front??(g.car.axle==='RWD'?.50:allDriven?.54:.59);
 const target=requested/3.6;
 const frontLoad=clamp(staticFront-(s?.transfer??(cg/wheelbase*target/gravity)),.38,.73);
 const lateral=Math.abs(cornerDemand(g,Math.floor(g.dist))*(g.v/3.6)**2+
   steeringDemand(g,g.v/3.6,driveModes[prefs.drive]))*(allDriven?1:g.car.axle==='RWD'?1-staticFront:staticFront);
 const driven=allDriven?1:g.car.axle==='RWD'?1-frontLoad:frontLoad;
 const combined=mu*gravity*driven;
 const available=Math.sqrt(Math.max(combined*combined-lateral*lateral,0));
 // The small floor models controlled wheelspin/trailing throttle rather than
 // an abrupt cut at the friction limit. Only unranked road drives use this.
 const capped=Math.min(target,Math.max(.24,available));
 g.a4TractionLoss=clamp(1-capped/Math.max(.01,target),0,1);
 return capped*3.6
}
// Drive both suspension ends from the same strip of road. The second
// impact follows distance travelled, so braking stretches the axle delay.
// Keep these offsets in the body pose, out of steering and tyre forces.
function suspensionTravel(g,dt,body,stiffness){
 const base=g.chassis.wheelbase;
 const a=body.axles??={front:0,rear:0,fv:0,rv:0,bump:0,impact:0,air:false};
 const z=g.dist,air=g.rushRide.airborne;
 if(air)a.impact=0;
 if(a.air&&!air){a.fv-=.79;a.rv-=.67}
 a.air=air;
 const bump=clamp(g.bump||0,0,1);
 if(!air&&bump-a.bump>.09&&g.v>2){
   a.impact=(bump-a.bump)*.69;
   a.fv-=a.impact;a.next=z+base
 }
 a.bump=bump;
 if(a.impact&&z>=a.next){a.rv-=a.impact;a.impact=0}
 const rough=air?0:(g.rough?.022:g.onShoulder?.011:0)*clamp(g.v/20,0,1);
 const front=rough*Math.sin(z*1.34),rear=rough*Math.sin((z-base)*1.34);
 const spring=145*stiffness/g.chassis.inertia,damping=1.05*Math.sqrt(spring);
 for(let left=Math.min(dt,.1);left>0;left-=.008){
   const h=Math.min(.008,left);
   a.fv+=h*(spring*(front-a.front)-damping*a.fv);
   a.rv+=h*(spring*(rear-a.rear)-damping*a.rv);
   a.front+=h*a.fv;a.rear+=h*a.rv
 }
 a.pitch=clamp((a.front-a.rear)/base,-.019,.019);
 a.lift=clamp((a.front+a.rear)*.5,-.046,.046)
}
// Damped sprung-body motion in engine time, shared by chase and cockpit.
// Pitch follows longitudinal load; roll follows actual axle grip, then settles.
function a4Ride(g,dt){
 if(!g.a4Sim&&!g.roadSim)return;
 const s=g.a4Ride??={pitch:0,roll:0,pitchV:0,rollV:0,heave:0};
 const step=(name,target,k,damping)=>{
   const v=name+'V';
   s[v]+=dt*(k*(target-s[name])-damping*s[v]);
   s[name]+=dt*s[v]
 };
 const stiffness=(g.car?clamp(1+(1700-g.car.weight)/3000,.8,1.25):1)+.17*(g.upgrades?.suspension||0);
 // Remove the last pose offsets before integrating the slow body springs.
 if(s.axles){s.pitch-=s.axles.pitch;s.heave-=s.axles.lift}
 step('pitch',clamp((g.longG||0)*.033/stiffness,-.039,.034),83*stiffness,13);
 step('roll',clamp((g.bodyRoll||0)*1.24/stiffness,-.047,.047),74*stiffness,11.5);
 if(g.rushRide&&g.chassis&&!g.roam){
   suspensionTravel(g,dt,s,stiffness);
   s.pitch+=s.axles.pitch;s.heave=s.axles.lift;
   return
 }
 const rough=g.rough?Math.min(.015,(g.v/3.6)*.0008)*Math.sin(g.dist*2.8):0;
 const bump=(g.bump||0)*.012*Math.sin(g.dist*5.2);
 s.heave+=(rough+bump-s.heave)*(1-Math.exp(-dt*18));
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
function cityShoulder(g){
 const r=g.route;if(!r||g.daily||g.tharRun||r.deck||!(r.urban||r.theme==='local'))return 0;
 // Narrow the shoulder before a bridge or works instead of snapping a
 // driver on the kerb back into traffic when the paved strip disappears.
 let clearance=16;
 for(const f of g.path?.features||[])clearance=Math.min(clearance,Math.max(f.from-g.dist,g.dist-f.to)-8);
 for(const w of g.works||[])clearance=Math.min(clearance,Math.max(w.start-g.dist,g.dist-w.end)-10);
 return .86*Math.max(0,clearance)/16;
}
function steeringGain(g){
 const feel=typeof steeringFeel==='undefined'?'responsive':steeringFeel;
 const city=clamp((155-(g?.v||0))/55,0,1);
 return city*(feel==='classic'?0:feel==='quick'?1.8:1)
}
// Brake-induced rear slip. Positive yaw points the nose to the right,
// so the rear moves left relative to the car's direction of travel.
// The speed-sensitive input and 60 Hz damping below adapt STREET-RACER's
// sim-endurance.js (QSOLKCB, 03c038c, Apache 2.0, bare3d-license.txt).
// Here they filter a rear steering moment in seconds, not lane position.
function brakeSlide(g,dt,input,desired,cap,assist){
 if(g.rushRide&&typeof rushRide!=='undefined')return rushRide.slide(g,dt,input,desired);
 const rear=g.car.axle==='RWD',front=g.car.axle==='FWD';
 const current=g.drift||0,contra=current*input<-.025;
 const brakeTurn=g.brake&&!g.wall&&Math.abs(input)>.46&&input*g.steer>.24&&desired*input>0;
 // A short corrective tap in Comfort mode should not kick the tail out.
 g.brakeLoad=g.brake?Math.min(.32,(g.brakeLoad||0)+dt):0;
 const active=brakeTurn&&g.v>48&&!contra&&g.brakeLoad>=(prefs.drive===0?.18:prefs.drive===1?.105:.07);
 const v=g.v/3.6;
 // The rear unloads under braking. Beyond peak slip the tyre retains
 // part of its force, so it can hook up again when the wheel unwinds.
 const bias=rear?1.23:front?.78:.94;
 const weight=g.car.weight>=2000?.88:1;
 const lack=clamp((Math.abs(desired)/cap-.76)*1.38,0,1);
 const steer=(380+v*2.8)/465*g.steer;
 const goal=active?clamp(steer*bias*weight*assist*clamp((g.v-48)/26,0,1)*lack,-1,1):0;
 const retention=active?.80:contra?.74:g.v<36||g.wall?.70:rear?.963:front?.933:.95;
 let slide=goal+(current-goal)*Math.pow(retention,dt*60);
 if(g.v<15||Math.abs(slide)<.006)slide=0;
 g.drift=slide;
 if(Math.abs(slide)>.19){
   g.driftTime=(g.driftTime||0)+dt;
   g.driftPeak=Math.max(g.driftPeak||0,Math.abs(slide))
 }
 return Math.abs(slide)
}
// A single, speed-sensitive steering rack. Countersteering first unwinds
// the previous lock, then eases into the new direction. Releasing a stick
// must produce zero, not a tiny residual input that defeats tyre damping.
function rack(g,dt,input,response){
 const s=g.chassis,turn=Math.abs(input),opposite=input*g.steer<0;
 const city=clamp((170-g.v)/95,0,1);
 const feel=steeringGain(g);
 const target=input*(1+.095*feel*(1-turn));
 const unwind=opposite?1.72:turn<.001?1.93:1;
 // Mass and wheelbase affect turn-in, never delay a corrective input.
 const inertia=turn>.001&&!opposite&&input*g.vx>=0?(s.inertia||1):1;
 // Let a short analogue correction take up steering slack sooner. This
 // changes response time only. Leave full lock, classic controls, high
 // speeds and competitively timed challenges on their established rack.
 // rushRide is assigned only to eligible casual solo sprints.
 const takeup=g.rushRide&&turn>.001?Math.min(1,feel)*(1-turn)*(opposite?.32:.19):0;
 const rate=response*unwind*(1+.135*city+.10*feel*(1-turn)+takeup)/inertia;
 g.steer+=(target-g.steer)*(1-Math.exp(-rate*dt));
 if(!turn&&Math.abs(g.steer)<.0003)g.steer=0;
 // Acceleration moves weight off the front wheels, braking loads them.
 // Clamp collision spikes and use the damped load for both powered axles.
 const tilt=clamp((g.longG||0)*s.height/s.wheelbase,-.185,.14);
 s.transfer+=(tilt-s.transfer)*(1-Math.exp(-dt*14));
 const coast=clamp(1-turn/.12,0,1);
 s.centre+=(coast-s.centre)*(1-Math.exp(-dt*(coast>s.centre?32:48)));
 const correction=input*g.vx<0?Math.min(1,turn*2.3):0;
 s.reversal+=(correction-s.reversal)*(1-Math.exp(-dt*30))
}
// Normal loads as fractions of total weight. A right turn loads the left
// tyres. Roll takes time to build and crosses neutral on a direction change.
// Track width is an estimate. Keep both inside tyres on the ground.
function wheelTransfer(g,dt,lateral,limit){
 const s=g.chassis,w=s.wheelLoads??={roll:0};
 const front=clamp(s.front-s.transfer,.34,.76),rear=1-front;
 const track=g.car.weight>=2000?1.69:1.56;
 const target=clamp(lateral,-limit,limit)/9.81*s.height/track;
 w.roll+=(target-w.roll)*(1-Math.exp(-dt*10/s.inertia));
 const share=clamp(s.front+(g.car.axle==='FWD'?.04:g.car.axle==='RWD'?-.045:0),.42,.65);
 const f=clamp(w.roll*share,-.46*front,.46*front);
 const r=clamp(w.roll*(1-share),-.46*rear,.46*rear);
 w.fl=front*.5+f;w.fr=front*.5-f;
 w.rl=rear*.5+r;w.rr=rear*.5-r;
 // The outside tyre gains less grip than its inside partner loses. Bias
 // towards stability for the assisted driver. The straight-line map stays flat.
 const loss=g.assist?.075:.143;
 w.frontGrip=1-loss*((w.fl-w.fr)/front)**2;
 w.rearGrip=1-loss*((w.rl-w.rr)/rear)**2;
 return w
}
function handleCar(g,dt,profile,ratio,input,throttle){
 const speed=g.v/3.6, i=Math.floor(g.dist), limit=gripLimit(g);
 const push=g.car.axle==='FWD', rear=g.car.axle==='RWD', heavy=g.car.weight>=2000;
 const drive=throttle&&!g.brake&&!g.assistBraking, gain=g.boost?1.38:drive?1:0;
 const load=clamp((speed-11)/22,0,1),power=clamp(g.stats.nm/460,.75,1.4);
 // Road tyres have grip to spare in a normal lane change. Ease front
 // saturation on lighter FWD saloons without changing high-speed corner demand.
 const saloon=!g.daily&&['a4','a6','octavia','rapid','city'].includes(g.car.id);
 const bite=saloon?1-clamp((g.v-100)/65,0,1):0;
 const demand=cornerDemand(g,i)*speed*speed;
 // A heavy SUV takes a little longer to settle. An impact deflects the
 // steering briefly with a capped pull that the player can counter at once.
 if(g.wheelShock){
   const recovery=clamp(g.v/48,0,1)*(g.assist?.48:1);
   input=clamp(input+g.wheelShock*.145*recovery,-1,1);
   g.wheelShock*=Math.exp(-dt*1.52);
   if(Math.abs(g.wheelShock)<.035)g.wheelShock=0
 }
 // Take up opposite lock promptly when the player changes direction.
 const reversing=input*g.steer<0;
 const response=(9.6+2.1*bite)/(1+ratio*.93)*(heavy?.89:1)*
   (1+steeringGain(g)*(reversing?.48:input?.24:.23));
 const chassis=g.chassis;
 if(chassis)rack(g,dt,input,response);
 else g.steer+=(input-g.steer)*(1-Math.exp(-(input?response:response*1.62)*dt));
 const assist=prefs.drive===0?.7:prefs.drive===1?.87:1;
 const steerRequest=steeringDemand(g,speed,profile);
 // Abrupt reversal and lift off transfer weight to the front axle.
 const lifting=(!drive&&g.wasDriving&&load>.4);
 g.transfer=clamp((g.transfer||0)*Math.exp(-dt*3)+(lifting?.38:0),0,1);
 g.wasDriving=drive;
 // Matching the brake allocation also keeps Easy from applying all of the
 // throttle force while it is braking into a corner.
 const brake=g.brake?(g.brakeUse??brakeAllocation(g)):g.assistBraking?g.assistBrakeUse||0:0;
 g.brakeUse=null;
 const frontUse=clamp(brake+(.55-.135*bite)*gain*(push?1:rear?.15:.48)*load*power,0,brake?.99:.86);
 const rearUse=clamp(.83*brake+.66*gain*(rear?1:push?.08:.57)*load*power,0,.9);
 // Use a modest fraction of the longitudinal weight shift. At full
 // braking the ellipse already accounts for most of the available grip.
 const shift=chassis?chassis.transfer*(1-.65*brake):0;
 const wheels=g.rushRide&&chassis&&!g.roam?wheelTransfer(g,dt,demand+steerRequest,limit):null;
 const capF=limit*(wheels?.frontGrip??1)*(1-.63*shift)*(1+.076*bite)*(push?.93:rear?1.04:heavy?.93:.99)*Math.sqrt(1-frontUse*frontUse);
 const capR=limit*(wheels?.rearGrip??1)*(1+.63*shift)*(rear?.93:push?1.14:1.025)*Math.sqrt(1-rearUse*rearUse)*(1-.29*g.transfer-.12*brake);
 // As the rear-drive car comes off power, the loaded front axle briefly
 // tightens the line. This only acts while the driver is turning into a bend.
 const trail=rear&&!drive&&input*demand>0?g.transfer*.22:0;
 const desired=demand+steerRequest*(1+trail);
 const slide=brakeSlide(g,dt,input,desired,capR,assist);
 const rearLimit=capR*(1-.48*slide);
 const front=clamp(desired,-capF,capF), back=clamp(desired,-rearLimit,rearLimit);
 const excess=Math.max(0,Math.abs(desired)/Math.min(capF,capR)-1);
 const slip=load*clamp(excess*.89,0,1);
 const over=capR<capF*.955;
 const underTarget=over?0:slip*(1-.31*bite)*(1-slide);
 const overTarget=Math.max(over?slip*assist:0,slide*.83);
 const counter=input*g.yaw<0;
 g.under+=(underTarget-g.under)*(1-Math.exp(-dt*(underTarget>g.under?7:4.3)));
 g.over+=(overTarget-g.over)*(1-Math.exp(-dt*(counter?11:overTarget>g.over?7:2.6)));
 const turn=Math.sign(desired);
 const yawTarget=turn*g.over*(.15+.13*assist)*(1-slide)+g.drift*.42;
 g.yaw+=(yawTarget-g.yaw)*(1-Math.exp(-dt*(counter?13:5+slide*6)));
 // The difference between the road's turn and the actual available lateral
 // acceleration pushes the car outwards, even at full steering lock.
 const actual=.59*front+.41*back;
 // The sprung body rolls with corner acceleration even if the player is
 // following the centreline with the stick released. Use seconds, not frames.
 const lean=clamp(actual/limit,-1,1)*(heavy?.054:rear?.022:.031)*(chassis?.rollGain||1);
 const settle=(heavy?4.7:rear?10.5:8.1)/(chassis?.inertia||1);
 g.bodyRoll=lean+((g.bodyRoll||0)-lean)*Math.exp(-settle*dt);
 const force=clamp(actual-demand,-15,15);
 const settleGrip=(1-.46*g.over)*(1-.26*slide);
 // Opposite lock arrests an established drift briefly. Fade out before
 // reversing direction so an intentional lane change can still take over.
 const recovery=(g.rushRide?.catchTime||0)/.18;
 const resistance=chassis?
   ((g.assist?1.85:1.66)+(g.assist?6.05:4.38)*chassis.centre+3.86*chassis.reversal)*settleGrip+7.4*recovery:
   (g.assist?(input?1.85:7.3):input?1.66:4.85)*settleGrip;
 const slipSide=g.yaw*load*22*(1-.78*slide);
 const drift=clamp(demand,-14,14)*(g.assist?.037:.105)*load*(1-.47*bite);
 // Integrate linear tyre resistance in seconds. Distinct return damping
 // arrests the old lateral velocity before a rapid lane change reverses it.
 const lateralStep=chassis?-Math.expm1(-resistance*dt)/resistance:dt;
 g.vx+=lateralStep*((force+slipSide-drift)-resistance*g.vx);
 if(chassis){
   const frontLoad=Math.hypot(front/limit,frontUse),rearLoad=Math.hypot(back/limit,rearUse);
   const usage=Math.max(frontLoad,rearLoad);
   chassis.usage+=(usage-chassis.usage)*(1-Math.exp(-dt*13));
   const pressed=g.v>48&&Math.abs(g.steer)>.19&&chassis.usage>.93;
   chassis.gripTime=clamp(chassis.gripTime+(pressed?dt:-dt*1.5),0,.44);
 }
 if(speed<4)g.vx*=Math.exp(-(4-speed)*dt*2.8);
 g.vx=clamp(g.vx,-8,8);g.x+=g.vx*dt;
 g.v=Math.max(0,g.v-dt*(g.under*24+g.over*29+Math.max(0,Math.abs(demand)-limit)*2.4));
 g.slip=Math.max(g.under,g.over,slide);
 if(slide>.19&&!g.wall){g.slipType='Drift · '+Math.round(Math.abs(g.yaw)*180/Math.PI)+'°';g.slipUntil=g.time+.24}
 else if(g.slip>.23&&g.v>54&&!g.wall){g.slipType=g.over>g.under?'Oversteer':'Understeer';g.slipUntil=g.time+.44}
 const curvature=Math.abs(cornerDemand(g,i));
 g.bendSpeed=curvature<.0001?999:Math.round(3.6*Math.sqrt(limit*.91/curvature));
}
function cornerAhead(g,from,v){
 const cap=gripLimit(g);
 // Allow the driver time to react and assume some tyre grip has to be
 // reserved during turn-in. Preview further on wet roads and in heavy cars.
 const decel=brakeCeiling(g)/3.6*.59;
 const margin=clamp(v/3.6*.42,8,30);
 const span=clamp(margin+(v/3.6)**2/(2*decel),42,365);
 let best=999,dir=0,distance=0,target=999;
 for(let k=4;k<=span&&from+k<g.path.curve.length;k+=6){
   const curve=cornerDemand(g,Math.floor(from+k));
   if(Math.abs(curve)<.001)continue;
   const corner=3.6*Math.sqrt(cap*.84/Math.abs(curve));
   const suggested=Math.sqrt(corner*corner+Math.max(0,k-margin)*2*decel*12.96);
   if(suggested<best){best=suggested;dir=Math.sign(curve);distance=k;target=Math.round(corner)}
 }
 return {best,dir,distance,target}
}
function gripHUD(g){
 const el=$('#gripCue');
 let s='',kind='';
 if(g.assistBraking&&g.v>4){s='Brake assist';kind='caution'}
 else if(g.time>0&&!g.wall&&g.v>50){
  const next=cornerAhead(g,g.dist,g.v);
  if(g.slipUntil>g.time){
   s=g.slipType;kind='slip'
  }else if(g.a4Sim&&g.a4TractionLoss>.24){
   s='Front traction limited';kind='slip'
  }else if(next.best<g.v+4&&next.target<g.v-1){
   s=(next.dir<0?'Left':'Right')+' · Brake to '+next.target;kind='caution'
  }else if(g.chassis?.gripTime>.25&&!g.brake){
   s=g.wetness>.5||prefs.rain?'Wet road · ease off':'Grip limit · ease off';kind='caution'
  }
 }
 // Keep a more urgent corner or slip warning visible while ABS is active.
 if(!s&&g.chassis?.abs>.2){s='ABS active';kind='caution'}
 if(el.textContent!==s)el.textContent=s;
 el.hidden=!s;el.className=kind
}

// Speed is in km/h, positions in metres, traffic velocity in m/s. Solve
// v² = u² + 2as for each approaching obstacle; never warp the car or give
// it more grip. Deliberate boost and manual braking have priority.
function assistDriver(g,accel){
 let cap=cornerAhead(g,g.dist,g.v).best*.935;
 const slowing=brakeCeiling(g)/3.6*.56;
 const follow=(gap,speed,clearance)=>{
   if(gap<=0||gap>210)return;
   const safe=Math.sqrt(speed*speed+2*slowing*Math.max(0,gap-clearance))*3.6;
   cap=Math.min(cap,safe)
 };
 if(!g.jam){
   for(const t of g.traffic){
     if(t.passed||t.z<=g.dist||t.z-g.dist>210)continue;
     const speed=Math.max(0,t.speed??t.v??0);
     const project=clamp((t.z-g.dist)/Math.max(1,g.v/3.6),0,.36);
     const lateral=Math.abs(t.x-g.x-project*g.vx);
     if(lateral>(g.car.width+(widths[t.type]||1.8))*.47+.08)continue;
     follow(t.z-g.dist,speed,trafficRange(t.type,!!g.mission)+1.6+speed*.43)
   }
 }
 const light=typeof signalState==='function'&&signalState(g,g.checkpoint+1);
 if(light&&light.color==='red')follow(light.z-g.dist,0,5.9);
 const limit=clamp((cap-g.v)*5,-brakeForce(g),44);
 g.assistBrakeUse=clamp(-limit/brakeCeiling(g),0,.99);
 g.assistBraking=limit<-2&&limit<accel;
 return Math.min(accel,limit)
}
