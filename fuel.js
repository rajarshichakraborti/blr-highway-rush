'use strict';
// Long-drive arcade fuel. Distances compress tank range for play and do not
// represent real-world consumption, or the locations of real filling stations.
const fuel=(()=>{
 const APPROACH=420,GRACE=32,BAY=29,RESERVE=62,MAX_BRAKE=63;
 const clip=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const levels=g=>g?.fuel;
 const level=g=>levels(g)?.level??1;
 const distance=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.max(0,Math.round(d))+' m';
 const palettes=new Map();
 let ui;

 // Keep forecourts off signal lines and works. Derive the same sequence for
 // each driver on the same route, including a reversed or shortened section.
 function plan(g){
  const n=g.route.length,places=[];
  if(n<1100)return places;
  const count=Math.max(1,Math.floor(n/8800)+1),gap=n/(count+1);
  for(let i=1;i<=count;i++){
   const centre=Math.round(i*gap);
   let best=centre,score=Infinity;
   for(let j=0;j<=Math.min(560,gap*.21);j+=20){
    for(const z of [centre+j,centre-j]){
     const weight=j+
      (g.works?.some(w=>z>w.start-90&&z<w.end+135)?2200:0)+
      (g.route.marks?.some(m=>Math.abs(z-m)<125||Math.abs(z-m+260)<36)?1200:0)+
      (g.path?.features?.some(f=>!['double','elevated'].includes(f.kind)&&z>f.from-45&&z<f.to+75)?900:0)+
      (g.holes?.some(h=>Math.abs(h.z-z)<55)?660:0);
     if(weight<score){score=weight;best=z}
    }
    if(score===0)break
   }
   places.push(best)
  }
  return places
 }
 function setup(g,saved){
  if(!g.route?.longDrive){g.fuel=null;if(ui)ui.button.hidden=true;return}
  const car=g.car,petrol=car.fuel?/petrol|gasoline/i.test(car.fuel):
    /petrol|tfsi|tsi|gasoline/i.test(car.engine)||['macan','bmw','compasspetrol'].includes(car.id);
  const stations=plan(g),prior=saved?.fuel;
  const first=stations.findIndex(z=>z>=g.dist-GRACE);
  const next=first===-1?stations.length:first;
  const f=g.fuel={
    kind:petrol?'Petrol':'Diesel',level:.82,stations,next,last:g.dist,queued:false,
    range:clip(g.route.length*1.40,4600,35000)*clip(1.07-(car.weight-1550)*.00022,.84,1.12)*(petrol?.88:1),
    duration:0,elapsed:0,from:0,goal:1,notice:0,stops:0
  };
  if(!prior||!Number.isFinite(prior.level))return;
  f.level=clip(prior.level,0,1);
  if(Number.isInteger(prior.next))f.next=clip(prior.next,next,stations.length);
  f.queued=!!prior.queued&&stations[f.next]-g.dist<=APPROACH;
  f.stops=Number.isInteger(prior.stops)?Math.max(0,prior.stops):0;
  if(prior.duration>0&&prior.duration<=8&&Number.isFinite(prior.elapsed)&&Number.isFinite(prior.from)&&Number.isFinite(prior.goal)){
    f.duration=prior.duration;f.elapsed=clip(prior.elapsed,0,prior.duration);
    f.from=clip(prior.from,0,1);f.goal=clip(prior.goal,f.from,1)
  }
 }
 function save(g){
  if(!g.fuel)return {};
  const {level,next,queued,duration,elapsed,from,goal,stops}=g.fuel;
  return {fuel:{level,next,queued,duration,elapsed,from,goal,stops}}
 }
 function gap(g){return (g.fuel.stations[g.fuel.next]??Infinity)-g.dist}
 function eligible(g){return gap(g)<=APPROACH&&gap(g)>=-GRACE}
 function limit(g){
  const f=g.fuel;
  if(!f)return Infinity;
  if(f.duration)return 0;
  const max=f.level>0?Infinity:RESERVE;
  // Braking from km/h at MAX_BRAKE km/h/s, stopping just before the pumps.
  return f.queued?Math.min(max,Math.sqrt(7.2*MAX_BRAKE*Math.max(0,gap(g)-BAY))):max
 }
 function power(g){
  const f=g.fuel;
  return !f?1:f.duration?0:f.level>0?1:.59
 }
 function tone(hz){if(typeof sound!=='undefined')sound.tick(hz,.14,'sine',.13,hz*1.19)}
 function begin(g,van){
  const f=g.fuel;
  f.from=f.level;f.goal=van?.36:1;f.duration=van?7:1.45+(1-f.from)*1.65;f.elapsed=0;
  if(!van){f.next++;f.stops++}
  f.queued=false;g.v=0;g.brake=true;g.boost=false;tone(520)
 }
 function use(){
  if(typeof mode==='undefined'||mode!=='drive'||!g?.fuel||g.dist>=g.route.length)return;
  const f=g.fuel;
  if(f.duration||f.queued)return;
  if(eligible(g)){
    f.queued=true;tone(740)
  }else if(f.level===0)begin(g,true);
  else return;
  hud(g)
 }
 function step(g,dt){
  const f=g.fuel;if(!f)return;
  const travel=Math.max(0,g.dist-f.last);f.last=g.dist;
  if(f.notice>0)f.notice=Math.max(0,f.notice-dt);
  if(f.duration){
   g.v=0;g.brake=true;g.boost=false;g.inv=Math.max(.28,g.inv||0);
   f.elapsed=Math.min(f.duration,f.elapsed+dt);
   f.level=f.from+(f.goal-f.from)*f.elapsed/f.duration;
   if(f.elapsed>=f.duration){
    f.level=f.goal;f.duration=0;f.elapsed=0;f.notice=2.25;tone(990)
   }
   return
  }
  // Idling and waiting in queues cost nothing. Speed, boost, hard launches
  // and engine tunes affect the amount used for each metre actually driven.
  const v=g.v/170,mod=(g.stats?.hp||g.car.hp[0])/g.car.hp[0];
  const rate=(.79+.29*v*v+(g.boost?.65:0)+.26*Math.max(0,g.longG||0))*(1+.19*(mod-1));
  f.level=Math.max(0,f.level-travel*rate/f.range);
  if(f.queued){
   const d=gap(g);
   if(d<=BAY+.25||(d<52&&g.v<8)){begin(g,false);return}
   if(g.v>limit(g)){g.v=limit(g);g.brake=true;g.boost=false}
  }else while(gap(g)<-GRACE)f.next++
 }
 function mount(){
  const button=document.createElement('button');
  button.type='button';button.id='fuelGauge';button.setAttribute('aria-keyshortcuts','F');
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V4q0-2 2-2h8q2 0 2 2v17M1 21h16M6 5h6v5H6zM15 12h1q2 0 2 2v3a2 2 0 0 0 4 0V8l-4-4m4 4h-3v3h3"/></svg><span id="fuelReadout"></span><i><b id="fuelBar"></b></i><span id="fuelHint"></span><kbd>F</kbd>';
  const live=document.createElement('span');live.id='fuelLive';live.setAttribute('role','status');
  const get=id=>document.querySelector('#'+id);
  get('race').append(button);get('race').append(live);
  ui={button,live,value:get('fuelReadout'),bar:get('fuelBar'),hint:get('fuelHint')};
  button.addEventListener('click',e=>{e.stopPropagation?.();use()});
  // A second finger can tap while the first finger holds gas. Pointer down
  // avoids mobile browsers suppressing the synthetic click for multi-touch.
  button.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();use()});
 }
 if(typeof window!=='undefined')window.addEventListener('keydown',e=>{
   if(e.code!=='KeyF'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||typeof mode==='undefined'||mode!=='drive'||!g?.fuel)return;
   e.preventDefault();use()
 });
 function hud(g){
  const f=g.fuel;
  if(!f){if(ui)ui.button.hidden=true;return}
  if(!ui)mount();
  const d=gap(g),remaining=g.route.length-g.dist,available=eligible(g),empty=!f.level;
  const key=f.duration?'fill':f.queued?'queue':available?'pump':empty?'empty':f.notice?'ready':f.level<.22?'low':'drive';
  const pct=Math.ceil(f.level*100),t=key==='fill'?Math.ceil(f.duration-f.elapsed):0;
  const can=key==='pump'||key==='empty';
  let hint;
  if(key==='fill')hint=g.awaitThrottle?'Accelerate':(f.goal===1?'Filling':'Fuel van')+' · '+t+' s';
  else if(key==='queue')hint=(g.v<3?'Drive':'Stop')+' in '+distance(d-BAY);
  else if(key==='pump')hint='Tap to fill';
  else if(key==='empty')hint='Call fuel van';
  else if(key==='ready')hint='Accelerate';
  else hint=Number.isFinite(d)?'Pump · '+distance(d):'Finish · '+distance(remaining);
  const title=key==='empty'?'Reserve · '+RESERVE:f.kind+' '+pct+'%';
  const stamp=title+'|'+hint+'|'+key;
  if(ui.stamp===stamp&&!ui.button.hidden)return;
  ui.stamp=stamp;ui.button.hidden=false;
  ui.button.dataset.state=key;ui.button.setAttribute('aria-disabled',String(!can));
  ui.button.setAttribute('aria-label',f.kind+' '+pct+'%. '+(key==='pump'?'Refuel at this pump':hint)+(can?'. Tap or press F.':''));
  ui.button.title=key==='empty'?'Reserve power · F for a 7 second fuel delivery':'Tap or press F within 420 m to stop for '+f.kind.toLowerCase();
  ui.value.textContent=title;ui.hint.textContent=hint;ui.bar.style.width=pct+'%';
  if(ui.key!==key){
   ui.key=key;
   ui.live.textContent=({pump:f.kind+' pump ahead. Tap to fill or press F.',queue:'Stopping for fuel.',fill:'Refuelling.',ready:'Fuel added. Accelerate to leave.',low:'Low fuel. '+hint,empty:'Reserve power. Press F for the fuel van.'})[key]||''
  }
 }
 // Cache the two pump palettes and their night variants. The road renderer
 // projects these tiles with the same depth sorting as trees and vehicles.
 function paint(kind,night){
  const tint=kind==='Petrol'?'#00a979':'#127ed0',dark=night?'#101c2a':'#23384c',hi=night?'#d4e5ed':'#f6f9f9',gold='#ffca27';
  function sign(c,x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fff';
   c.fillRect(0,0,26,48);c.fillRect(-4,45,34,5);c.fillStyle=tint;c.fillRect(4,5,18,14);
   c.beginPath();c.moveTo(25,24);c.bezierCurveTo(37,24,24,41,35,41);c.lineTo(38,39);c.lineTo(38,13);c.lineTo(31,6);c.strokeStyle='#fff';c.lineWidth=4;c.stroke();c.restore()
  }
  const station=makeTile(680,370,c=>{
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const line=(x,y,w,h,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(w,h);c.strokeStyle=col;c.lineWidth=4;c.stroke()};
    box(12,347,656,22,dark);box(26,338,628,14,'#8f9eaa');
    for(let i=0;i<17;i++)box(20+38*i,352,19,12,gold);
    // Lit service shop, canopy trusses and canopy fascia.
    box(88,128,505,209,night?'#6a7587':'#bcc6cb');box(91,157,495,165,dark);
    for(let i=0;i<8;i++){
      const x=94+i*61;
      box(x,162,57,155,night?'#ffd495':'#6892a7');
      box(x,169,57,43,night?'#fff0ac':'#9fc7cf');
      line(x,259,x+56,259,dark);line(x,289,x+56,289,dark)
    }
    box(16,81,648,20,dark);box(57,101,565,18,night?'#a1a6ac':'#778b98');
    for(const x of [78,565]){box(x,100,30,238,hi);box(x+22,100,8,238,'#8595a3');box(x,280,30,58,tint)}
    for(const x of [131,310,482]){box(x,102,66,7,'#fffcd1');box(x-5,98,76,17,'#ffffbe4d')}
    for(const x of [140,309,478]){
      box(x-17,325,111,13,hi);box(x,229,71,96,dark);box(x+3,232,65,90,hi);
      box(x,202,71,27,tint);box(x+8,242,54,31,dark);box(x+13,246,43,11,'#99f7ce');
      box(x+12,262,10,6,gold);box(x+26,262,10,6,'#ceebf4');box(x,282,71,41,tint);
      sign(c,x+24,288,.55);c.beginPath();c.moveTo(x+67,258);c.bezierCurveTo(x+93,266,x+88,382,x+74,241);
      c.strokeStyle='#101e28';c.lineWidth=5;c.stroke();line(x+71,237,x+78,255,gold)
    }
    box(0,5,680,80,dark);box(3,8,674,72,tint);box(3,70,674,10,gold);box(3,72,674,2,'#ffe59a');
    sign(c,162,15,1);c.font='700 68px Cond,Arial,sans-serif';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(kind.toUpperCase(),228,33,301);
    for(let j=0;j<3;j++){
      c.fillStyle=gold;c.beginPath();c.moveTo(547+j*24,19);c.lineTo(562+j*24,19);c.lineTo(542+j*24,56);c.lineTo(527+j*24,56);c.fill()
    }
  });
  const board=makeTile(210,330,c=>{
    c.fillStyle=dark;c.fillRect(92,166,26,164);c.fillStyle='#91a3b2';c.fillRect(95,166,7,163);
    c.fillStyle=dark;c.fillRect(0,0,210,214);c.fillStyle=hi;c.fillRect(5,5,200,204);c.fillStyle=tint;c.fillRect(11,11,188,141);
    sign(c,54,23,2.38);c.fillStyle=dark;c.textAlign='center';c.font='700 51px Cond,Arial,sans-serif';c.fillText(kind.toUpperCase(),105,196,180)
  });
  return {station,board}
 }
 function items(g,near,far,list){
  const f=g.fuel;if(!f)return;
  const side=g.route.deck==='elevated'?1:-1,R=g.half||g.route.lanes*1.825+.49;
  for(let i=Math.max(0,f.next-1);i<f.stations.length;i++){
    const z=f.stations[i];if(z<=near)continue;if(z-164>=far)break;
    const k=f.kind+g.night;
    if(!palettes.has(k))palettes.set(k,paint(f.kind,g.night));
    const art=palettes.get(k);
    // Clear nearby shrub/advert sprites from the forecourt only.
    for(let j=list.length-1;j>=0;j--){
      const o=list[j];
      if(o.art&&!o.road&&side*o.x>R&&side*o.x<R+16&&Math.abs(o.z-z)<24)list.splice(j,1)
    }
    if(z<far)list.push({z,x:side*(R+6.5),w:12.6,art:art.station,road:true});
    for(const p of [z-164,z-64])if(p>near&&p<far)list.push({z:p,x:side*(R+1.86),w:3.1,art:art.board,road:true})
  }
 }
 return {setup,step,hud,save,level,power,limit,items}
})();
