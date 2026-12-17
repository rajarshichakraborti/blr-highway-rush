'use strict';
// A solo sprint modifier. No changes to leaderboard, mission or rival runs.
// All windows advance in simulation time so a pause cannot spend a charge.
const rushRide=(()=>{
 const unit=x=>Math.min(1,Math.max(0,x));
 const windowTime=.66,duration=1.18,cost=.21;
 function setup(g){
   const p=typeof prefs==='undefined'?{}:prefs;
   if(g.mission||g.job||g.multi||g.daily||g.arcade||g.ranked||g.challenge||g.tharRun||g.pursuit||
      g.jam||g.rival||g.route?.longDrive||g.route?.ranked||g.tape||p.density==='jam'||p.job||
      (!g.quickStart&&p.opponent&&p.opponent!=='solo'))return;
   g.rushRide={held:false,press:0,window:0,surge:0,kick:0,slide:0,turn:0,bank:0,
     carry:0,catchTime:0,caught:false,passes:g.passes||0,hits:g.hits||0,chain:0,chainTime:0,tip:'',tipTime:0,airborne:false}
 }
 function award(g,amount,tip){
   const s=g.rushRide;
   g.charge=unit(g.charge+amount);
   s.tip=tip;s.tipTime=.87
 }
 function landing(g){
   const s=g.rushRide;
   if(!s||g.wall||g.inv||g.service?.duration)return;
   award(g,.18,'Landing +18%');
   s.kick=.2;
   if(typeof rushFeel!=='undefined')rushFeel.pulse('kerb')
 }
 function blocked(g){
   return g.wall||g.onShoulder||g.service?.duration||g.motorState?.hot||g.inv||g.empty||g.brake
 }
 // One normal press still works as before. Releasing a short first press
 // arms the cyan strip. The second press buys one burst, even if tapped.
 function nitro(g,dt,down){
   const s=g.rushRide;
   s.window=Math.max(0,s.window-dt);
   s.surge=Math.max(0,s.surge-dt);
   s.kick=Math.max(0,s.kick-dt);
   s.tipTime=Math.max(0,s.tipTime-dt);
   s.chainTime=Math.max(0,s.chainTime-dt);
   if(blocked(g)){
     s.press=s.window=s.surge=s.kick=0
   }else if(!s.surge){
     if(down&&!s.held&&s.window>0&&g.charge>=cost){
       s.press=s.window=0;s.surge=duration;s.kick=0;
       g.charge=unit(g.charge-cost);
       if(typeof rushFeel!=='undefined')rushFeel.pulse('pass');
       if(typeof sound!=='undefined'&&sound.enabled)sound.tick(510,.23,'triangle',.21,1150)
     }else if(down){
       if(!s.held||s.press>0)s.press+=dt
     }else if(s.held){
       if(s.press>0&&s.press<=1.15&&g.charge>=cost)s.window=windowTime;
       s.press=0
     }
   }
   s.held=down;
   return s.surge>0
 }
 // Rear slip is the input to the existing two-axle tyre model. Holding a
 // turn after a brake tap carries the slide. Opposite lock catches it early.
 function slide(g,dt,input,desired){
   const s=g.rushRide,prev=g.drift||0,turn=Math.abs(input);
   const clear=!s.airborne&&!g.inv&&!g.wall&&!g.onShoulder&&!g.service?.duration;
   const counter=input*prev<-.02;
   s.turn=clear&&g.brake&&turn>.34&&g.v>43&&!counter?s.turn+dt:0;
   const enter=s.turn>=.055&&input*g.steer>.085&&desired*input>0;
   // Hold power after the tap to carry a long bend. Easing the wheel
   // towards half lock uses less of the finite hold time than full lock.
   s.catchTime=Math.max(0,s.catchTime-dt);
   if(enter){s.slide=.58;s.carry=.45;s.caught=false;s.catchTime=0}
   else{
     const balance=1-Math.abs(turn-.55);
     const hold=g.wasDriving&&!g.brake&&s.slide>0?Math.min(s.carry,dt*.76*balance):0;
     s.carry-=hold;s.slide=Math.max(0,s.slide-dt+hold)
   }
   // A decisive correction while the tail is still out briefly damps
   // sideways momentum. Don't repeatedly award a held or oscillating input.
   if(clear&&counter&&turn>.25&&Math.abs(prev)>.32&&s.bank>=.018&&
      !s.caught&&!g.brake&&!g.boost&&g.v>40){
     s.caught=true;s.catchTime=.18
   }
   if(counter||!clear||turn<.14||g.v<37||g.boost){s.slide=0;s.carry=0}
   if(!clear||g.boost){s.caught=false;s.catchTime=0}
   const power=g.car.axle==='RWD'?1:g.car.axle==='FWD'?.79:.9;
   const ease=typeof prefs!=='undefined'&&prefs.drive===0?.83:1;
   const grip=power*ease*(g.car.weight>2000?.92:1);
   const goal=s.slide?Math.sign(input)*(.48+.52*turn)*grip*unit((g.v-37)/29)*unit(s.slide/.28):0;
   const rate=counter?23:goal?13:8.2;
   g.drift=clear&&g.v>=25?goal+(prev-goal)*Math.exp(-rate*dt):0;
   if(Math.abs(g.drift)<.006)g.drift=0;
   const amount=Math.abs(g.drift);
   if(!clear)s.bank=0;
   else if(amount>.19){
     g.driftTime=(g.driftTime||0)+dt;
     g.driftPeak=Math.max(g.driftPeak||0,amount);
     if(s.slide)s.bank=Math.min(.23,s.bank+dt*amount*.23)
   }else if(s.bank){
     // Reward a clean exit. A wall strike or an airborne wheel never pays.
     if(s.bank>=.018&&!g.brake){
       const bonus=Math.round(s.bank*100)+(s.caught?4:0);
       award(g,bonus/100,(s.caught?'Catch +':'Drift +')+bonus+'%');
       s.kick=.17+.1*unit(s.bank/.16)
     }
     s.bank=0;s.caught=false
   }
   return amount
 }
 function progress(g){
   const s=g.rushRide,hits=g.hits||0,passes=g.passes||0;
   if(hits!==s.hits||g.wall||g.inv){
     s.hits=hits;s.chain=s.chainTime=s.kick=s.bank=s.surge=s.window=0;
     s.tipTime=s.catchTime=s.carry=0;s.caught=false
   }else if(passes>s.passes&&!s.airborne){
     // trafficflow already awards each clean overtake. Only an unbroken
     // sequence within four seconds earns this extra charge.
     s.chain=(s.chainTime?s.chain:0)+passes-s.passes;
     s.chainTime=4;
     if(s.chain>=2)award(g,.06,'Pass ×'+s.chain+' +6%');
     else{s.tip='Clean pass';s.tipTime=.73}
   }
   s.passes=passes
 }
 function hud(g){
   const s=g.rushRide;
   if(typeof boostButton==='undefined'||!boostButton||!boostLabel)return;
   const waiting=boostButton.classList.contains('waiting');
   let line='',phase='',fraction=0;
   if(s&&(!waiting||s.surge)){
     if(s.surge){line='Surge';phase='surge';fraction=s.surge/duration}
     else if(s.window){line='Tap again';phase='ready';fraction=s.window/windowTime}
     else if(s.press>0&&s.press<=1.15&&g.charge>=cost){line='Release';phase='prime';fraction=1-s.press/1.15}
     else if(s.airborne){line='Airborne';phase='air'}
     else if(s.bank>.01){line='Drift '+Math.round(s.bank*100)+'%';phase='drift'}
     else if(s.tipTime){line=s.tip;phase='reward'}
     else if(g.charge>=cost&&!g.brake){line='Nitro ×2';phase='idle'}
   }
   // Retain the original recharge, engine and service warnings. These
   // attributes style the existing control without adding a HUD overlay.
   if(boostButton.dataset.ride!==phase){
     boostButton.dataset.ride=phase;
     boostButton.title=phase?'Tap twice for a surge · Space or Nitro':'';
     if(!waiting)boostButton.setAttribute('aria-label',phase?'Nitro · tap twice or press Space twice':'Speed mode')
   }
   if(boostLabel.dataset.rideHint!==line)boostLabel.dataset.rideHint=line;
   const pct=Math.round(fraction*100)+'%';
   if(boostButton.dataset.rideTime!==pct){
     boostButton.dataset.rideTime=pct;
     boostButton.style.setProperty?.('--rideTime',pct)
   }
 }
 return {setup,nitro,slide,progress,landing,hud}
})();
