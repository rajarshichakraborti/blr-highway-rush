'use strict';
// Optional roadside repairs. No consumption, tank range, reserve power or refuelling.
const repairService=(()=>{
 const APPROACH=420,GRACE=32,BAY=29,MAX_BRAKE=63;
 const clip=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const distance=d=>d>=1000?(d/1000).toFixed(1)+' km':Math.max(0,Math.round(d))+' m';
 const palettes=new Map();
 let ui;
 const damaged=g=>Math.max(0,Number(g.damage?.total)||0);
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

 function setup(g,saved,challenge=false){
  if(!g.route||g.daily||g.multi||challenge){g.service=null;if(ui)ui.button.hidden=true;return}
  const stations=plan(g),prior=saved?.service||saved?.fuel;
  const first=stations.findIndex(z=>z>=g.dist-GRACE), next=first===-1?stations.length:first;
  const f=g.service={stations,next,queued:false,duration:0,elapsed:0,notice:0,stops:0,repairing:false,repaired:0,paid:0,towing:false};
  // A saved fuel stop without damage is discarded; a saved repair still completes.
  if(!prior||!damaged(g))return;
  if(Number.isInteger(prior.next))f.next=clip(prior.next,next,stations.length);
  f.queued=!!prior.queued&&stations[f.next]-g.dist<=APPROACH;
  f.stops=Number.isInteger(prior.stops)?Math.max(0,prior.stops):0;
  if(prior.repairing&&prior.duration>0&&prior.duration<=14&&Number.isFinite(prior.elapsed)){
    f.duration=prior.duration;f.elapsed=clip(prior.elapsed,0,prior.duration);
    f.repairing=true;f.towing=!!prior.towing;f.queued=false
  }
 }
 function save(g){
  if(!g.service)return {};
  const {next,queued,duration,elapsed,stops,repairing,towing}=g.service;
  return {service:{next,queued,duration,elapsed,stops,repairing,towing}}
 }
 function gap(g){return (g.service.stations[g.service.next]??Infinity)-g.dist}
 function eligible(g){return damaged(g)>0&&gap(g)<=APPROACH&&gap(g)>=-GRACE}
 function limit(g){
  const f=g.service;if(!f)return Infinity;
  if(f.duration)return 0;
  return f.queued?Math.sqrt(7.2*MAX_BRAKE*Math.max(0,gap(g)-BAY)):Infinity
 }
 function power(g){return g.service?.duration?0:1}
 function tone(hz){if(typeof sound!=='undefined')sound.tick(hz,.14,'sine',.13,hz*1.19)}
 // Recovery trucks keep their own fixed dispatch charge and duration.
 function bill(g,amount,tow=false){
   const fee=career.repairCost(amount);
   return tow?fee+900:Math.ceil(fee*(g.kit57?.crew?.rate||1))
 }
 function begin(g){
  const f=g.service;
  if(!damaged(g)){f.queued=false;return}
  f.repairing=true;f.repaired=0;
  f.duration=(2.15+Math.min(3.9,damaged(g)*.045))*(g.kit57?.crew?.time||1);f.elapsed=0;
  f.next++;f.stops++;f.queued=false;g.v=0;g.brake=true;g.boost=false;tone(520)
 }
 function use(){
  if(typeof mode==='undefined'||mode!=='drive'||!g?.service||g.dist>=g.route.length)return;
  const f=g.service;if(f.duration||f.queued||!eligible(g))return;
  f.queued=true;tone(740);hud(g)
 }
 function step(g,dt){
  const f=g.service;if(!f)return;
  if(f.notice>0)f.notice=Math.max(0,f.notice-dt);
  if(f.duration){
    g.v=0;g.brake=true;g.boost=false;g.inv=Math.max(.28,g.inv||0);
    f.elapsed=Math.min(f.duration,f.elapsed+dt);
    if(f.elapsed>=f.duration){
      f.duration=0;f.elapsed=0;f.notice=2.25;
      if(f.repairing&&typeof collisionDamage!=='undefined'){
        f.repaired=collisionDamage.repair(g);
        f.paid=g.mission&&typeof career!=='undefined'?career.charge(bill(g,f.repaired,f.towing)):0;
        if(g.motorState){g.motorState.heat=0;g.motorState.hot=false}
        if(f.repaired&&typeof message==='function')message('Repaired · '+(f.paid?'₹'+f.paid+' paid':'ready to drive'),'bonus',1.8)
      }
      f.towing=false;f.repairing=false;tone(990)
    }
    return
  }
  if(f.queued){
    const d=gap(g);
    if(d<=BAY+.25||(d<52&&g.v<8)){begin(g);return}
    if(g.v>limit(g)){g.v=limit(g);g.brake=true;g.boost=false}
  }else while(gap(g)<-GRACE)f.next++
 }
 function mount(){
  const button=document.createElement('button');
  button.type='button';button.id='repairPrompt';button.setAttribute('aria-keyshortcuts','F');
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5a6 6 0 0 1-8 8L5 21a2.1 2.1 0 0 1-3-3l8-8a6 6 0 0 1 8-8l-4 4 4 4z"/></svg><span id="repairTitle"></span><span id="repairHint"></span><kbd>F</kbd>';
  const live=document.createElement('span');live.id='repairLive';live.setAttribute('role','status');
  const get=id=>document.querySelector('#'+id);
  get('race').append(button);get('race').append(live);
  ui={button,live,value:get('repairTitle'),hint:get('repairHint')};
  button.addEventListener('click',e=>{e.stopPropagation?.();use()});
  button.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();use()});
 }
 if(typeof window!=='undefined')window.addEventListener('keydown',e=>{
   if(e.code!=='KeyF'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||typeof mode==='undefined'||mode!=='drive'||!g?.service||!eligible(g))return;
   e.preventDefault();use()
 });
 function hud(g){
  const f=g.service;
  // The repair prompt stays entirely hidden on an undamaged car.
  if(!f||!(f.duration||f.queued||f.notice||eligible(g))){if(ui){ui.button.hidden=true;ui.key='';ui.live.textContent=''}return}
  if(!ui)mount();
  const d=gap(g),key=f.duration?'repair':f.queued?'queue':f.notice?'ready':'available';
  const can=key==='available';
  const title=key==='repair'?(f.towing?'Recovery truck':'Repairing'):key==='queue'?'Service stop':key==='ready'?'Car repaired':g.kit57?.crew?.name||'Repair available';
  const hint=key==='repair'?Math.ceil(f.duration-f.elapsed)+' s remaining':key==='queue'?'Stop in '+distance(d-BAY):key==='ready'?(f.paid?'₹'+f.paid+' paid':'Ready to drive'):(g.mission&&typeof career!=='undefined'?career.money(bill(g,damaged(g)))+' game credits · ':'')+distance(d)+' ahead';
  const stamp=title+'|'+hint+'|'+key;
  if(ui.stamp===stamp&&!ui.button.hidden)return;
  ui.stamp=stamp;ui.button.hidden=false;
  ui.button.dataset.state=key;ui.button.setAttribute('aria-disabled',String(!can));
  ui.button.setAttribute('aria-label',title+'. '+hint+(can?'. Tap or press F.':''));
  ui.button.title=can?'Tap or press F to stop for repairs':title;
  ui.value.textContent=title;ui.hint.textContent=hint;
  if(ui.key!==key){ui.key=key;ui.live.textContent=title+'. '+hint}
 }
 // Cache service workshop artwork for day and night. The road renderer
 // projects these tiles with the same depth sorting as trees and vehicles.
 function paint(night){
  const tint='#127ed0',dark=night?'#101c2a':'#23384c',hi=night?'#d4e5ed':'#f6f9f9',gold='#ffca27';
  function sign(c,x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   c.strokeStyle='#fff';c.fillStyle='#fff';c.lineCap='round';c.lineWidth=7;
   c.beginPath();c.moveTo(12,39);c.lineTo(35,15);c.stroke();
   c.lineWidth=5;c.beginPath();c.arc(36,10,10,.14,Math.PI*1.16);c.stroke();
   c.beginPath();c.arc(10,42,6,0,Math.PI*2);c.fill();
   c.restore()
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
    // Three open repair bays, lift posts, tool cabinets and wheel stacks.
    for(const x of [140,309,478]){
      box(x-26,179,127,159,'#19242f');box(x-23,185,121,149,night?'#343e47':'#586775');
      box(x-20,192,10,145,tint);box(x+83,192,10,145,tint);
      box(x-20,301,112,9,'#ffca27');box(x-8,314,95,12,'#99aab6');
      box(x+45,244,34,64,'#ae3635');for(let y=252;y<295;y+=12)box(x+49,y,26,2,'#e5e5e5');
      for(let y=301;y>263;y-=13){box(x+3,y,32,12,'#101820');box(x+7,y+3,24,2,'#64727e')}
      box(x-11,184,95,6,'#f5f3dd');
    }
    box(0,5,680,80,dark);box(3,8,674,72,tint);box(3,70,674,10,gold);box(3,72,674,2,'#ffe59a');
    sign(c,162,15,1);c.font='700 68px Cond,Arial,sans-serif';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('AUTO SERVICE',219,33,310);c.font='700 24px Arial';c.fillText('REPAIRS · TYRES · RECOVERY',219,61,310);
    for(let j=0;j<3;j++){
      c.fillStyle=gold;c.beginPath();c.moveTo(547+j*24,19);c.lineTo(562+j*24,19);c.lineTo(542+j*24,56);c.lineTo(527+j*24,56);c.fill()
    }
  });
  const board=makeTile(210,330,c=>{
    c.fillStyle=dark;c.fillRect(92,166,26,164);c.fillStyle='#91a3b2';c.fillRect(95,166,7,163);
    c.fillStyle=dark;c.fillRect(0,0,210,214);c.fillStyle=hi;c.fillRect(5,5,200,204);c.fillStyle=tint;c.fillRect(11,11,188,141);
    sign(c,54,23,2.38);c.fillStyle=dark;c.textAlign='center';c.font='700 51px Cond,Arial,sans-serif';c.fillText('REPAIR',105,196,180)
  });
  return {station,board}
 }
 function items(g,near,far,list){
  const f=g.service;if(!f)return;
  const side=g.route.deck==='elevated'?1:-1,R=g.half||g.route.lanes*1.825+.49;
  for(let i=Math.max(0,f.next-1);i<f.stations.length;i++){
    const z=f.stations[i];if(z<=near)continue;if(z-164>=far)break;
    const k=!!g.night;
    if(!palettes.has(k))palettes.set(k,paint(g.night));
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

 function tow(g){
   if(!g?.service||g.service.duration||damaged(g)<45)return false;
   const f=g.service;f.duration=10+Math.min(4,damaged(g)/30);
   f.elapsed=0;f.repairing=true;f.towing=true;f.queued=false;g.v=0;g.brake=true;g.boost=false;g.awaitThrottle=false;return true
 }
 return {setup,step,hud,save,power,limit,items,tow}
})();
