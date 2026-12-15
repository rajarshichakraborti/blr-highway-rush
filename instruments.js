'use strict';
// The cabin needle, gear indicator, engine audio and load calculation use
// the same automatic gearbox. RPM and heat are gameplay parameters.
const powertrain=(()=>{
 const automatic=[0,.132,.243,.392,.535,.695,.847,1.08];
 const eight=[0,.112,.203,.326,.449,.585,.725,.863,1.08];
 const six=[0,.164,.302,.486,.664,.833,1.08];
 function setup(g,saved){
  const id=g.car.id,petrol=['bmw','macan','compasspetrol'].includes(id);
  const heat=Number.isFinite(saved?.heat)?clamp(saved.heat,0,1):0;
  const count=typeof transmission!=='undefined'?transmission[id]?.[2]:undefined;
  g.motorState={heat,hot:!!saved?.hot&&heat>.27,petrol,gear:1,rpm:0,rev:0,
    gears:count===6||id==='compass'?six:count===8||['a4','q7','q7old','cayenne','bmw'].includes(id)?eight:automatic};
  read(g);
 }
 function read(g){
  const s=g.motorState,up=s.gears,ratio=g.v/g.stats.top;
  let gear=1;
  while(gear<up.length-1&&ratio>up[gear])gear++;
  const low=gear===1?(s.petrol?.103:.14):.418;
  const part=(ratio-up[gear-1])/(up[gear]-up[gear-1]);
  s.gear=gear;
  const sport=prefs.drive===2;
  s.rev=clamp(low+(.763-low)*part+(g.boost?.065:0)+(sport?.047*Math.min(g.v/60,1):0),0,.98);
  s.rpm=Math.round((s.petrol?8000:6000)*s.rev)
 }
 function step(g,dt,pedal){
  read(g);
  const s=g.motorState;
  if(g.daily||g.multi||g.mission)return;
  // Heat rises under sustained throttle. Short shifts cool between gears.
  const load=pedal&&!g.brake&&s.rpm>=4000;
  const severity=clamp((s.rpm-4000)/1000,0,1);
  const rise=(.067+.135*severity)*(s.petrol?.66:1)*(g.boost?1.46:1);
  const cool=pedal&&!g.brake?.105:.21;
  s.heat=clamp(s.heat+dt*(load?rise:-cool),0,1);
  if(!s.hot&&s.heat>=.92){
    s.hot=true;message('Engine hot · Lift off','hit',1.65)
  }else if(s.hot&&s.heat<=.27){
    s.hot=false;message('Power restored','bonus',1)
  }
 }
 function hud(g){
  const s=g.motorState,el=$('#tach');
  const text=(prefs.drive===2||g.boost?'S':'D')+s.gear+' · '+Math.round(s.rpm/50)*50+' RPM';
  if(el.textContent!==text)el.textContent=text;
  const status=s.hot?'hot':s.heat>.51?'warm':'';
  const wrap=$('#powerInfo');
  if(wrap.className!==status)wrap.className=status;
  $('#heatLine').style.width=(100*s.heat).toFixed(1)+'%';
  const warning=s.hot?'Hot · Lift off':status?'Heat '+Math.round(100*s.heat)+'%':'';
  if($('#temperature').textContent!==warning)$('#temperature').textContent=warning
 }
 return {setup,step,hud,read,power:g=>g.motorState.hot?.47:1-clamp((g.motorState.heat-.55)*.5,0,.2)}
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
    for(const freq of (large?[340,425]:[410,510])){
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
   const slang=h.times.length>=3&&now-h.reply>=1450;
   if(slang){h.reply=now;h.times=[]}
   const el=$('#hornReply');
   if(slang||now-h.reply>=1450){
    el.textContent=slang?reactions[h.n++%reactions.length]:yielding?'Making room':'Beep!';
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
 return {bind,stop,toot}
})();
