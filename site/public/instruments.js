'use strict';
// The needle, engine audio and wheel force share a single drivetrain clock.
// Torque bands are informed by road tests. Spool, shift time, ratios and heat
// are game parameters, not measurements of the individual cars for sale.
const powertrain=(()=>{
 // Fraction of reference top speed at each nominal upshift. Physical gearing
 // stays fixed under remaps. Shorter steps near top gear drop fewer revs.
 const manualFive={
  rapid:[0,.26,.47,.71,.90,1.12],
  city: [0,.28,.51,.73,.95,1.17]
 };
 const seven=[0,.17,.32,.50,.675,.845,1.01,1.22];
 const eight=[0,.145,.258,.397,.53,.66,.805,.965,1.18];
 const six=[0,.19,.36,.55,.745,.935,1.13];
 // idle, torque onset, upshift rpm, spool seconds, shift seconds, torque cut,
 // off-boost response. The MultiJet pulls from low down, the 1.4 wakes later.
 const profiles={
  a4:           [840,1750,4350,.27,.145,.27,.72],
  q5:           [830,1750,4370,.25,.095,.20,.72],
  a6:           [830,1750,4320,.25,.095,.20,.72],
  q3:           [840,1800,4450,.26,.095,.20,.70],
  q7:           [780,1500,4250,.20,.16,.23,.79],
  q7old:        [790,1750,4240,.30,.21,.28,.72],
  merc:         [800,1450,4180,.23,.18,.24,.78],
  bmw:          [780,1550,6440,.19,.115,.22,.76],
  macan:        [810,1600,6390,.20,.082,.16,.76],
  cayenne:      [790,1750,4220,.25,.15,.23,.76],
  compasspetrol:[850,2100,6140,.41,.19,.33,.57],
  rapid:        [820,3750,5800,0,.27,.62,.85],
  city:         [800,4600,6650,0,.27,.62,.79],
  octavia:      [830,1750,4230,.24,.092,.20,.74],
  compass:      [950,1750,4290,.19,.34,.77,.82]
 };
 function setup(g,saved){
  const id=g.car.id,na=!!g.car.na,petrol=na||['bmw','macan','compasspetrol'].includes(id);
  const heat=Number.isFinite(saved?.heat)?clamp(saved.heat,0,1):0;
  const count=typeof transmission!=='undefined'?transmission[id]?.[2]:undefined;
  const [idle,onset,change,lag,duration,cut,floor]=profiles[id]||profiles.a4;
  g.motorState={manual:!g.multi&&!g.daily&&!!(typeof prefs!=='undefined'&&prefs.gearbox==='manual'),heat,hot:!!saved?.hot&&heat>.27,petrol,na,gear:1,rpm:idle,rev:0,
    idle,onset,change,lag,duration,cut,floor,fill:0,spool:0,shift:0,loaded:false,coast:0,cvt:false,
    gears:na?manualFive[id]:count===6||id==='compass'||id==='octavia'?six:count===8||['a4','q7','q7old','cayenne','bmw'].includes(id)?eight:seven};
  read(g);
 }
 function read(g,dt=0){
  const s=g.motorState,up=s.gears,ratio=g.v/(g.car.top||g.stats.top);
  const sport=prefs.drive===2||g.boost,comfort=prefs.drive===0;
  const scale=s.petrol?8000:6000;
  let rpm;
  const wasCVT=s.cvt;
  s.cvt=g.car.id==='a4'&&!sport&&!s.manual;
  if(s.cvt){
   // Multitronic D follows the pedal instead of pretending to change gear.
   // Hold a power band as road speed rises, then lengthen the ratio on lift.
   s.shift=0;s.gear=1;
   const cruise=Math.max(s.idle,900+g.v*8.2,g.v*16.8);
   const demand=Math.min(s.idle+g.v*146,comfort?2850+ratio*580:3700+ratio*495);
   const target=Math.max(cruise,s.loaded?demand:0);
   rpm=s.rpm+(target-s.rpm)*(1-Math.exp(-dt*(target>s.rpm?6:4)));
   if(g.v<1)rpm=s.idle
  }else{
   // A4 S uses the simulated steps. Use different up/down thresholds so
   // holding a gear near a crest doesn't produce repeated false shifts.
   const point=(sport?1.065:comfort?.87:1)*(s.coast>.55?.72:1);
   let gear=s.gear;
   if(!s.manual){
     while(gear<up.length-1&&ratio>up[gear]*point)gear++;
     while(gear>1&&ratio<up[gear-1]*point*.86)gear--;
   }
   if(gear!==s.gear&&!wasCVT&&s.loaded&&s.rpm>s.idle&&Math.abs(gear-s.gear)===1){
    s.shift=1;s.from=s.rpm;
   }else if(gear!==s.gear||wasCVT)s.shift=0;
   s.gear=gear;
   // Wheels and crank stay linked except for the launch clutch or a shift.
   rpm=Math.max(s.idle,s.change*ratio/up[gear]);
   if(gear===1&&s.loaded)rpm=Math.max(rpm,s.idle+Math.min(600,g.v*90));
   if(s.shift){
    // Synchronise the clutch smoothly. A downshift gets a short throttle
    // blip to match the higher wheel-driven rpm before drive re-engages.
    const t=s.shift,diff=rpm-s.from;
    const blend=g.roadSim?t*t*(3-2*t):t*t;
    rpm-=diff*blend;
    if(g.roadSim&&diff>0)rpm+=Math.min(195,diff*.19)*Math.sin(Math.PI*t);
   }
   if(g.v<1){s.shift=0;rpm=s.idle}
  }
  s.rpm=Math.round(clamp(rpm,s.idle,scale*.93));
  s.rev=s.rpm/scale;
 }
 function step(g,dt,pedal){
  const s=g.motorState;
  s.loaded=!!pedal&&!g.brake;
  s.coast=s.loaded?0:s.coast+dt;
  s.shift=Math.max(0,s.shift-dt/s.duration);
  read(g,dt);
  // Make a brief lift different from re-opening the throttle after braking.
  const band=clamp((s.rpm-s.idle)/(s.onset-s.idle),0,1);
  // The MPI and i-VTEC engines fill directly with rpm, without turbo lag.
  if(s.na)s.fill=band*(2-band);
  else{
   const pressure=s.loaded?(.28+.72*band)*(1-s.shift*s.cut):0;
   const lag=s.lag*(prefs.drive===2?.73:1)*(g.stats.map?.stage===2?.90:1);
   // A brief lift retains shaft speed. Hard braking vents pressure sooner.
   // Keep boost through clutch handover, especially with fast gearsets.
   const build=g.roadSim?lag*(1+.38*(1-band)):lag;
   const vent=!g.roadSim?.34:g.brake?.14:s.loaded&&s.shift?.48:s.petrol?.26:.38;
   if(g.rushRide&&g.roadSim&&!g.roam){
     // Manifold pressure vents quickly. The turbine keeps spinning after
     // lift and through a shift, so a quick reapplication spools sooner.
     // Sample halfway through the interval to avoid cadence-dependent lag.
     const energy=s.loaded?(.2+.8*band)*(1-.26*s.shift*s.cut):0;
     const rotor=s.rotor||0;
     const time=energy>rotor?lag*1.35:g.brake?.23:s.loaded?.52:s.petrol?.66:.79;
     const half=Math.exp(-dt/(2*time));
     const middle=energy+(rotor-energy)*half;
     s.rotor=energy+(middle-energy)*half;
     const fill=build*(1.42-.99*middle);
     const release=s.loaded&&s.shift?.72:g.brake?.105:s.petrol?.19:.25;
     s.spool+=(pressure-s.spool)*(1-Math.exp(-dt/(pressure>s.spool?fill:release)))
   }else s.spool+=(pressure-s.spool)*(1-Math.exp(-dt/(pressure>s.spool?build:vent)));
  }
  if(g.daily||g.multi||g.mission)return;
  // Heat rises under sustained throttle. Short shifts cool between gears.
  const heatPoint=s.na?s.change*.8:4000;
  const load=pedal&&!g.brake&&s.rpm>=heatPoint;
  const severity=clamp((s.rpm-heatPoint)/1000,0,1);
  const rise=(.067+.135*severity)*(s.petrol?.66:1)*(g.boost?1.46:1);
  // Front-end damage reduces heat rejection. Lifting off always cools the engine.
  const cooling=g.damage&&typeof collisionDamage!=='undefined'?collisionDamage.cooling?.(g)??1:1;
  const cool=(pedal&&!g.brake?.105:.21)*cooling;
  s.heat=clamp(s.heat+dt*(load?rise:-cool),0,1);
  if(!s.hot&&s.heat>=.92){
    s.hot=true;message('Engine hot · Lift off','hit',1.65)
  }else if(s.hot&&s.heat<=.27){
    s.hot=false;message('Power restored','bonus',1)
  }
 }
 function hud(g){
  const s=g.motorState,el=$('#tach');
  const text=(s.manual||s.na?'M':prefs.drive===2||g.boost?'S':'D')+(s.cvt?'':s.gear)+' · '+Math.round(s.rpm/50)*50+' RPM';
  if(el.textContent!==text)el.textContent=text;
  const status=s.hot?'hot':s.heat>.51?'warm':'';
  const wrap=$('#powerInfo');
  if(wrap.className!==status)wrap.className=status;
  $('#heatLine').style.width=(100*s.heat).toFixed(1)+'%';
  const warning=s.hot?'Hot · Lift off':status?'Heat '+Math.round(100*s.heat)+'%':'';
  if($('#temperature').textContent!==warning)$('#temperature').textContent=warning
 }
 function power(g){
  const s=g.motorState;
  // Keep existing competitive event pacing and ghost times comparable.
  if(g.daily||g.multi||g.mission)return 1;
  if(s.hot)return .47;
  const thermal=1-clamp((s.heat-.55)*.5,0,.2);
  if(!s.loaded)return thermal;
  const torque=s.floor+(1-s.floor)*(s.na?s.fill:s.spool);
  const fall=1-.095*clamp((s.rpm/s.change-.83)/.23,0,1);
  // Comfort uses road-paced acceleration. Auto and Dynamic retain sprint
  // pacing. Speed mode overrides the comfort map while the pedal is held.
  const road=prefs.drive===0&&!g.boost?.73:1;
  // Short first and second gears help the small petrol saloons off the line.
  const leverage=s.na&&s.gear<3?1.06:1;
  const envelope=typeof engineEnvelope==='function'?engineEnvelope(g.car,s.rpm):1;
  const limiter=s.manual&&g.v/(g.car.top||g.stats.top)>s.gears[s.gear]*1.08?.13:s.manual&&s.rpm<s.onset*.72?.55:1;
  return limiter*thermal*torque*leverage*fall*(1-s.cut*s.shift)*road*envelope
 }
 function shift(g,dir){
    const s=g.motorState;if(!s||g.multi||g.daily)return false;
    const ratio=g.v/(g.car.top||g.stats.top);
    let current=s.gear;
    // CVT Drive shows no numbered gear. Start from a speed-matched step
    // rather than dropping from highway speed into second on the first tap.
    if(g.roadSim&&s.cvt)while(current<s.gears.length-1&&ratio>s.gears[current])current++;
    const target=clamp(current+dir,1,s.gears.length-1);
    if(dir<0&&ratio>s.gears[target]*(g.roadSim?1.08:1.19))return false;
    s.manual=true;s.cvt=false;
    if(target!==s.gear){s.from=s.rpm;s.shift=1;s.gear=target}
    return true
 }
 return {setup,step,hud,read,power,shift}
})();

// A horn is an explicit sound request even when the continuous engine
// track is off. Each short note releases its oscillators on the audio clock.
const horn=(()=>{
 let context,heldBy=null,repeat=0;
 function play(large){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   try{
    const c=context??=sound.ctx||new Audio();
    if(c.state==='suspended')c.resume().catch(()=>{});
    const t=c.currentTime,bus=c.createGain();
    bus.connect(c.destination);
    bus.gain.setValueAtTime(.0001,t);bus.gain.linearRampToValueAtTime(.052,t+.015);
    bus.gain.setValueAtTime(.047,t+.173);bus.gain.exponentialRampToValueAtTime(.0001,t+.24);
    const style=prefs.hornStyle||'city';
    const frequencies=style==='truck'?[252,315]:style==='sport'?[500,630]:large?[340,425]:[410,510];
    for(const freq of frequencies){
     const o=c.createOscillator();o.type='sawtooth';
     o.frequency.setValueAtTime(freq*.957,t);o.frequency.linearRampToValueAtTime(freq,t+.02);
     o.connect(bus);o.start(t);o.stop(t+.25)
    }
   }catch{}
 }
 const reactions=['Horn beda, guru!','Bhai, bas kar!','Swalpa shaanti, maga!','Horn se udega kya?'];
 function toot(){
   if(mode!=='drive'||!g||modal.open)return;
   const now=performance.now(),h=g.honks??={at:-Infinity,times:[],n:0,reply:-Infinity};
   if(now-h.at<210)return;
   h.at=now;h.times=h.times.filter(t=>now-t<3000);h.times.push(now);
   play(g.car.width>1.89);
   const yielding=h.times.length<3&&typeof hornYield==='function'&&hornYield(g);
   const burst=h.times.length>=3&&now-h.reply>=1450;
   const slang=burst&&(typeof driverTalk!=='undefined'?driverTalk.hornReply(g):reactions[h.n++%reactions.length]);
   if(burst)h.times=[];
   if(slang)h.reply=now;
   const el=$('#hornReply');
   if(slang||now-h.reply>=1450){
    el.textContent=slang||(yielding?'Making room':'Beep!');
    el.className=slang?'chat':'';el.hidden=false;
    clearTimeout(h.hide);h.hide=setTimeout(()=>{if(g?.honks===h)el.hidden=true},slang?1450:yielding?900:320)
   }
 }
 function stop(id){
   if(id!==undefined&&heldBy!==id)return;
   if(heldBy!==null)$('#honk').classList.remove('active');
   heldBy=null;clearInterval(repeat);repeat=0
 }
 function start(id){
   if(mode!=='drive'||heldBy!==null||modal.open)return;
   heldBy=id;$('#honk').classList.add('active');toot();
   repeat=setInterval(toot,460)
 }
 function settings(){return '<div class="region">Horn sound</div>'+presets('hornStyle',[['city','City'],['sport','Sport'],['truck','Deep']],prefs.hornStyle||'city')}
 function bind(){
   const b=$('#honk');
   b.addEventListener('pointerdown',e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);start(e.pointerId)
   });
   for(const type of ['pointercancel','pointerup','lostpointercapture'])b.addEventListener(type,e=>stop(e.pointerId));
   b.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)toot()});
   b.oncontextmenu=e=>e.preventDefault();
   window.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)start('key')});
   window.addEventListener('keyup',e=>{if(e.code==='KeyH')stop('key')})
 }
 return {bind,stop,toot,settings}
})();
