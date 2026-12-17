'use strict';
// Race presentation only. This module never changes the simulation, the input
// axis, the race clock, opponent positions, or the recorded path.
const rushFeel=(()=>{
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let options;
 function settingsValue(){
   // game.js initializes storage after this script loads.
   if(!options){
     const saved=typeof storage==='undefined'?{}:storage.get('raceFeedback',{});
     options={motion:['auto','cinema','steady'].includes(saved?.motion)?saved.motion:'auto',haptics:saved?.haptics==='off'?'off':'on'}
   }
   return options
 }
 function calm(){const v=settingsValue().motion;return v==='steady'||(v==='auto'&&!!media?.matches)}
 const supported=()=>typeof globalThis.navigator?.vibrate==='function';
 function settings(){
  const v=settingsValue();
  return '<div class="region">Camera motion</div>'+presets('rushMotion',[['auto','Auto'],['cinema','Sport'],['steady','Steady']],v.motion)+
    '<p class="note feelHelp">Auto follows your device’s reduced motion setting. Sport increases acceleration, bump and close-pass effects. Steady keeps the lens fixed.</p>'+
    (supported()?'<div class="region">Vibration</div>'+presets('rushPulse',[['on','Road feedback'],['off','Off']],v.haptics):'')
 }
 function set(name,value){
   const v=settingsValue();
   if(name==='rushMotion'&&['auto','cinema','steady'].includes(value))v.motion=value;
   else if(name==='rushPulse'&&['on','off'].includes(value))v.haptics=value;
   else return;
   storage.set('raceFeedback',v);
   if(name==='rushPulse'&&supported()){
     if(value==='off'){try{globalThis.navigator.vibrate(0)}catch{}}
     else pulse('tap')
   }
   if(panel==='settings')settingsSheet()
 }
 let mutedUntil=0,lastImpact=-Infinity;
 const patterns={abs:[9,46,7,46,7],tap:10,impact:[26,25,40],hole:[16,34,12],shift:9,kerb:15,pass:11,grip:19};
 function pulse(event,severity=1){
   if(!supported()||settingsValue().haptics==='off'||!Object.hasOwn(patterns,event))return;
   if(globalThis.document?.hidden)return;
   const now=performance.now();
   if(event==='impact'){
     if(now-lastImpact<85)return;
     lastImpact=now
   }else if(now<mutedUntil)return;
   mutedUntil=now+(event==='impact'?350:event==='tap'?64:210);
   const pattern=event!=='impact'||severity>.63?patterns[event]:severity>.24?[14,23,16]:10;
   try{globalThis.navigator.vibrate(pattern)}catch{}
 }
 const unit=n=>Math.max(0,Math.min(1,n));
 function state(g){
   return g.feel??={lastGear:g.motorState?.gear||1,gearHit:0,sliding:false,holes:g.potholes||0,
     lastBump:0,absTimer:0,load:0,heave:0,vertical:0,secondAxle:0,kick:0,pitch:0,pitchRate:0,smoke:0,
     cutTime:-10,cutDir:0,cutPower:0,pan:0,stretch:0,finish:0}
 }
 function pass(g,t){
   if(g.v<65||g.inv||t.hit||!Number.isFinite(t.x))return;
   const s=state(g);
   if(g.time-s.cutTime<1)return;
   s.cutTime=g.time;s.cutDir=Math.sign(t.x-g.x);
   s.cutPower=.45+.55*unit((g.v-65)/110);
   pulse('pass')
 }
 function step(g,dt){
   if(!dt||dt<0)return;
   const s=state(g),v=g.v,speed=v/3.6,gear=g.motorState?.gear;
   s.absTimer=Math.max(0,s.absTimer-dt);
   if(g.chassis?.abs>.35&&!s.absTimer){pulse('abs');s.absTimer=.32}
   if(gear&&s.lastGear!==gear){
     if(gear>s.lastGear&&!g.motorState.cvt&&v>30&&!g.brake){
       s.gearHit=1;
       if((g.motorState.rev||0)>.45||g.boost)pulse('shift')
     }
     s.lastGear=gear
   }
   s.gearHit*=Math.exp(-dt*13);
   const brake=g.brake||g.assistBraking;
   const slide=Math.max(Math.abs(g.drift||0),g.slip||0);
   if(!s.sliding&&slide>.52&&v>42){s.sliding=true;pulse('grip')}
   if(slide<.19)s.sliding=false;
   const intensity=unit(Math.max(0,slide-.16)*1.45+(brake?unit((v-87)/98)*.67:0)+(g.a4TractionLoss||0)*.23);
   s.smoke+=(unit((v-16)/45)*intensity-s.smoke)*(1-Math.exp(-dt*(intensity>s.smoke?14:4)));
   // Wheel impacts excite the front axle first. The back wheels reach the
   // same bump after the wheelbase has travelled through the contact patch.
   const bump=g.bump||0,hole=(g.potholes||0)>s.holes;
   if(hole||bump>s.lastBump+.12){
     const magnitude=unit(bump)*(.4+.6*unit(v/95));
     s.vertical+=magnitude*.87;s.pitchRate-=magnitude*.18;
     s.kick=magnitude;s.secondAxle=g.dist+(g.chassis?.wheelbase||((g.car.weight||1500)>1900?2.96:2.72));
     if(hole)pulse('hole');else if(g.onShoulder||g.rough)pulse('kerb')
   }
   s.holes=g.potholes||0;s.lastBump=bump;
   if(s.kick&&g.dist>=s.secondAxle){
     s.vertical+=s.kick*.63;s.pitchRate+=s.kick*.13;s.kick=0
   }
   const mass=g.car.weight||1600;
   const stiffness=(1700/mass)*(1+.13*(g.upgrades?.suspension||0));
   const road=g.rough?.008*Math.sin(g.dist*1.75)*unit(speed/11):0;
   s.vertical+=dt*(144*stiffness*(road-s.heave)-13*s.vertical);
   s.heave+=dt*s.vertical;
   const load=Math.max(-1,Math.min(.85,g.longG||0))-.13*s.gearHit;
   // A small transient on pedal changes settles back to the steady pitch.
   const change=load-s.load;
   s.load+=change*(1-Math.exp(-dt*11));
   const cycle=g.chassis?.abs ? .0012*g.chassis.abs*Math.sin(2*Math.PI*g.chassis.absPhase) : 0;
   s.pitchRate+=dt*(95*stiffness*(load*.025+change*.011-s.pitch)-14*s.pitchRate);
   s.pedalPulse=cycle;
   s.pitch+=dt*s.pitchRate;
   // A photo finish opens the lens briefly to keep the other car visible.
   // A plain finish or distant opponent has no camera cut.
   const left=g.route.length-g.dist;
   let rival=null;
   if(left<72&&v>22){
     const consider=o=>{if(o&&!o.hidden&&Number.isFinite(o.x)&&Math.abs(o.z-g.dist)<11&&(!rival||Math.abs(o.z-g.dist)<Math.abs(rival.z-g.dist)))rival=o};
     consider(g.rival);for(const other of g.extraRivals||[])consider(other)
   }
   const chase=rival?unit((72-left)/45)*unit((11-Math.abs(rival.z-g.dist))/6):0;
   s.finish+=(chase-s.finish)*(1-Math.exp(-dt*9));
   const age=(g.time-s.cutTime)/.76;
   const fly=age>0&&age<1?Math.sin(Math.PI*age)**2*s.cutPower:0;
   const side=rival?Math.max(-.34,Math.min(.34,(rival.x-g.x)*.093))*s.finish:0;
   s.pan+=(side+s.cutDir*.14*fly-s.pan)*(1-Math.exp(-dt*13));
   s.stretch=.036*fly+.071*s.finish
 }
 const still={gain:0,pitch:0,heave:0,pan:0,zoom:0};
 function lens(g,cabin){
   if(calm()||g.photo?.gl)return still;
   const s=g.feel;
   if(!s||!Number.isFinite(s.stretch))return {gain:1,pitch:0,heave:0,pan:0,zoom:0};
   const gain=(settingsValue().motion==='cinema'?1.38:1)*(cabin?.76:1);
   return {gain:1,pitch:s.pitch*gain,heave:(s.heave+(s.pedalPulse||0))*gain,pan:s.pan*gain*(cabin?.45:1),
     zoom:Math.max(-.038,Math.min(.12,(s.pitch*1.38+s.stretch)*gain))}
 }
 // Lamp condition is coupled to existing cosmetic damage; no permanent
 // changes to the car, and a service instantly restores both reflectors.
 function lamp(g,side){
   const d=g.damage;if(!d)return 1;
   return 1-.69*unit(((d.front||0)*.68+((side<0?d.left:d.right)||0)*.64-12)/54)
 }
 let cloud,glint;
 function tyre(c,g,x,y,width,wet,detail){
   const state=g.feel;
   if(!state||calm()||width<8)return;
   const mix=wet?unit((g.v-24)/145)*.55+state.smoke*.35:state.smoke;
   if(mix<.045)return;
   if(!cloud)cloud=makeTile(80,80,b=>{
     const r=b.createRadialGradient(40,40,0,40,40,40);
     r.addColorStop(0,'#d1dbe3');r.addColorStop(.54,'#bac9d585');r.addColorStop(1,'#a6bac400');
     b.fillStyle=r;b.fillRect(0,0,80,80)
   });
   c.save();
   const n=detail?7:3;
   for(const side of [-1,1])for(let j=0;j<n;j++){
     const t=(j/n+g.time*1.66+.13*side+1)%1;
     const spread=.19+.62*t,size=spread*width;
     const px=x+width*(side*(.39+t*.21+.08*t*Math.sin(4.72*j+side))-.053*(g.vx||0)*t);
     const py=y+width*(t*(wet?.49:.36)-.042-(wet?.12:.30)*t*t);
     c.globalAlpha=unit(.39*mix*(1-t));
     c.drawImage(cloud,px-size/2,py-size*.45,size,size*(wet?.64:.9))
   }
   c.restore()
 }
 // Broken reflections from headlamps stretch toward the driver as the
 // road gets closer. Glints use world distance to stay put when stopped.
 function beams(c,g,project){
   if(!prefs.rain&&!g.night)return;
   if(!glint)glint=makeTile(56,144,b=>{
     const r=b.createLinearGradient(0,0,0,144);
     r.addColorStop(0,'#97b8dd00');r.addColorStop(.48,'#d7eeff');r.addColorStop(1,'#adc2e400');
     b.fillStyle=r;
     const rand=generator(937);
     for(let j=0;j<175;j++){const w=3+rand()*30;b.globalAlpha=.27+rand()*.45;b.fillRect(28-w/2+(rand()-.5)*16,rand()*144,w,.8+rand()*2.6)}
   });
   c.save();c.globalCompositeOperation='screen';
   const aim=(g.yaw||0)*.58+(g.steer||0)*.039;
   for(const side of [-1,1]){
     const power=lamp(g,side)*(prefs.rain?(g.night?.42:.23):.096);
     for(let k=Math.ceil((g.dist+4)/4);k<=(g.dist+27)/4;k++){
       const m=k*4-g.dist,a=project(k*4),b=project(k*4+4);
       const x=g.x+side*(.62+.033*m)+aim*m;
       if(Math.abs(x)>g.half-.35)continue;
       const w=(.84+m*.084)*a.u;
       c.globalAlpha=power*unit((27-m)/15)*unit((m-4)/5);
       c.drawImage(glint,a.x+x*a.u-w/2,b.y,w,Math.max(1,a.y-b.y))
     }
   }
   c.restore()
 }
 return {settings,set,calm,step,pass,lens,tyre,lamp,beams,pulse}
})();
