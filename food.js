'use strict';
// The route is an illustration. Fractions belong to the leg between two
// junctions, so every section, length and direction gets its own mileposts.
const foodTrail=(()=>{
 const base='https://sahilk.in/blog/';
 const guide='bangalore-food-recommendations';
 const places=[
  ['Cooke Town','Frazer Town',.72,'Sharief Bhai','Mosque Road','Mutton biryani'],
  ['Frazer Town','Ulsoor Lake',.73,'Maverick & Farmer','Ulsoor','Turkish eggs'],
  ['Ulsoor Lake','Trinity Circle',.73,'Wabi Sabi','The Oberoi, MG Road','Peking duck'],
  ['Trinity Circle','Victoria Layout',.28,'LUPA','MG Road','Tiramisu'],
  ['Ejipura','Sony World',.75,'Blue Tokai','Koramangala','Iced light-roast pour-over'],
  ['Sony World','Koramangala 5th Block',.29,'Kebapci','Koramangala','Chicken mandi rice'],
  ['Sony World','Koramangala 5th Block',.74,'Empire','Koramangala 5th Block','Local landmark',null],
  ['Koramangala 5th Block','Adugodi',.74,'Sour House','Koramangala','Passion fruit cruffin'],
  ['Frazer Town','Shivajinagar',.58,'KP Bakery','Shivajinagar','Khoya naan'],
  ['Cubbon Road','Lavelle Road',.72,'Go Native','Lavelle Road','Raw mango rasam vada'],
  ['Indiranagar','Domlur Flyover',.15,'Jsan','Indiranagar','Kurume tonkotsu ramen','jsan-indiranagar'],
  ['Indiranagar','Domlur Flyover',.45,'Kuchina','Indiranagar','Chilli focaccia & brown butter','kuchina-indiranagar-preview'],
  ['Indiranagar','Domlur Flyover',.83,'Nāvu Kitchen','Domlur','Cauliflower brûlée'],
  ['Sony World','SOL55',.57,'Tenzin Kitchen','Koramangala','Pork momos'],
  ['Agara Lake','HSR Layout',.71,'Shades of Coffee','HSR Layout','Flat white'],
  ['JP Nagar','Puttenahalli',.35,'Benki Coffee','JP Nagar','Takeaway coffee'],
  ['Hennur','Kalyan Nagar',.75,'Arirang','Kammanahalli','Korean fried chicken'],
  ['Kogilu Cross','Bagalur Cross',.73,'Farmlore','Bagalur turn-off','Seasonal tasting menu']
 ];
 const mapped=new WeakMap();
 function list(r){
  if(!r?.marks||!r.stops||r.group===4)return [];
  if(mapped.has(r))return mapped.get(r);
  const out=[];
  places.forEach(([from,to,t,name,area,dish,article=guide],i)=>{
   const a=r.stops.indexOf(from),b=r.stops.indexOf(to);
   if(a<0||b<0||Math.abs(b-a)!==1)return;
   const span=Math.abs(r.marks[b]-r.marks[a]),offset=Math.round(span*t);
   const z=r.marks[a]+(b>a?offset:-offset);
   out.push({i,name,area,dish,z,local:!article,source:article?base+article:null,
    leg:Math.min(a,b),side:((i%2)?1:-1)*(b>a?1:-1)})
  });
  out.sort((a,b)=>a.z-b.z);mapped.set(r,out);return out
 }
 // A small enamel marker in the large atlas only. The driving HUD stays clear.
 function pins(c,r,line){
  for(const p of list(r)){
   const a=p.leg,u=(p.z-r.marks[a])/(r.marks[a+1]-r.marks[a])*8,k=a*8+Math.floor(u);
   const f=u%1,x=line[k][0]*(1-f)+line[k+1][0]*f,y=line[k][1]*(1-f)+line[k+1][1]*f;
   c.beginPath();c.arc(x,y,3.8,0,Math.PI*2);c.fillStyle=p.local?'#edf3fa':'#ffb152';c.fill();
   c.strokeStyle='#2b160c';c.lineWidth=1.6;c.stroke()
  }
 }
 const planned=new WeakMap(),tiles=new Map();
 function plan(g){
  const prev=planned.get(g);
  if(prev&&prev.route===g.route&&prev.works===g.works&&prev.fuel===g.fuel)return prev.spots;
  const spots=[];
  for(const spot of list(g.route)){
   // Keep other façades and service areas visible. If roadworks cover the
   // frontage, move the shop inside the same leg or keep only its atlas entry.
   for(const d of [0,21,-21,44,-44,72,-72,102,-102,140,-140]){
    const z=spot.z+d;
    if(z<g.route.marks[spot.leg]+25||z>g.route.marks[spot.leg+1]-25||
       g.works?.some(w=>z>=w.start-20&&z<=w.end+20)||
       g.fuel?.stations?.some(s=>Math.abs(s-z)<56)||g.gates?.some(s=>Math.abs(s.z-z)<20))continue;
    const neighbours=[...cityPosts.inRange(g,z-80,z+80),...cityLandmarks.inRange(g,z-75,z+75),
      ...spots.filter(s=>Math.abs(s.z-z)<90)];
    const side=[spot.side,-spot.side].find(n=>neighbours.every(s=>s.side!==n));
    if(!side)continue;
    spots.push({...spot,z,side});break
   }
  }
  planned.set(g,{spots,route:g.route,works:g.works,fuel:g.fuel});return spots
 }
 // Signs are part of the building. The photo panels show the two city
 // scenes in the game, independent of the restaurants' real architecture.
 function facade(p,night,wet){
  const photo=night||wet?'monsoon':'canopy';
  const key=p.i+'/'+night+'/'+photo;
  if(tiles.has(key))return tiles.get(key);
  const tile=document.createElement('canvas');tile.width=720;tile.height=548;
  const c=tile.getContext('2d'),h=tile.height;
  const [brand,trim]=[['#84331c','#ffc15d'],['#094544','#91efca'],['#612832','#ffc0a5'],['#232e4c','#95cfff']][p.i%4];
  const rect=(t,x,y,w,h)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  const label=(text,y,size,col,family='Cond')=>{
   c.fillStyle=col;c.font='700 '+size+'px '+family+',sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,360,y,652)
  };
  rect(night?'#282329':'#9a806d',8,0,704,h);
  rect('#202328',19,10,682,166);
  const image=art(photo);
  function mural(){
   if(!image.naturalWidth)return;
   c.drawImage(image,0,photo==='monsoon'?270:362,600,145,24,14,672,157);
   rect('#0003',24,14,672,157);
   for(let i=1;i<4;i++)rect('#1f2932',21+i*168,14,6,157)
  }
  if(image.complete)mural();else image.addEventListener?.('load',mural,{once:true});
  rect('#0b111b',0,178,720,183);rect(brand,7,185,706,168);
  rect(trim,8,185,704,5);rect(trim,8,348,704,5);
  label(p.local?'BENGALURU   /   LOCAL LANDMARK':'SAHIL KHAN    /    sahilk.in',213,31,trim);
  c.shadowColor=night?trim:'#0006';c.shadowBlur=night?9:2;
  label(p.name.toUpperCase(),267,76,'#fff9e8');
  c.shadowBlur=0;label(p.local?p.area:p.dish,324,34,'#fff1d6');
  rect('#231d1b',16,364,688,177);
  for(let x=26;x<680;x+=84){
   const glass=c.createLinearGradient(0,383,0,532);
   glass.addColorStop(0,night?'#ffb558':'#465969');glass.addColorStop(1,night?'#422211':'#202e3a');
   rect(glass,x,387,79,144);rect('#281b14',x+38,386,3,142);
   for(let j=0;j<3;j++)rect('#120e0c77',x,445+j*26,79,5);
   rect('#30251d',x+37,395,3,21);rect('#ffe1a0',x+23,411,31,7);
   rect('#fff1d0',x+31,418,15,4)
  }
  for(let k=0;k<24;k++){
   rect(k%2?brand:'#ffe3b2',k*30,360,30,36);
   rect('#130c2155',k*30,384,30,12)
  }
  rect('#c5aa8e',4,h-12,712,10);
  if(tiles.size>=6)tiles.delete(tiles.keys().next().value);
  tiles.set(key,tile);return tile
 }
 function add(g,k,block){
  const start=k*120;
  for(const p of plan(g)){
   const {z,side}=p;
   if(z<start-20||z>start+180)continue;
   for(let j=block.length-1;j>=0;j--){
    const v=block[j];
    if(!v.art||v.x*side<=g.half||v.z<z-55||v.z>z+16)continue;
    if(!v.road||v.art===g.street?.stop||(typeof lamps!=='undefined'&&lamps.includes(v.art)))block.splice(j,1)
   }
   if(z>=start&&z<start+120){
    const w=18;
    block.push({restaurant:p.name,art:facade(p,g.night,typeof prefs!=='undefined'&&prefs.rain),z,
     x:side*(g.half+w*.5+1.55),w,road:true,rise:.12})
   }
  }
  return block
 }
 function button(r){
  const n=list(r).filter(p=>!p.local).length;
  if(!n)return '';
  return '<button class="foodLink" data-cmd="food"><i></i>Sahil’s food picks <b>'+n+'</b>'+icon('next')+'</button>'
 }
 let parent='',original,route,wet=false;
 function open(r){
  parent=panel;original=r;
  route=r||runRoute(routes.findIndex(v=>v.id==='cooke'),false);
  wet=!!(prefs.rain||isNight(route));
  panel='food';paint()
 }
 function photo(){
  return '<img src="art/'+(wet?'monsoon':'canopy')+'.webp" alt="'+(wet?'Rain on a Bengaluru flyover at night':'Bengaluru street shaded by trees')+'">'+
   '<span>ಬೆಂಗಳೂರು <small>BENGALURU</small></span><b>'+(wet?'Night rain':'Daylight')+' &nbsp; ⇄</b>'
 }
 function paint(){
  const live=mode==='paused',stops=list(route),n=stops.filter(p=>!p.local).length;
  const options=live?'':[...routes].sort((a,b)=>Number(!!b.urban)-Number(!!a.urban)).map(v=>{
   const r=v.i===original?.i?original:runRoute(v.i,false);
   return list(r).length?'<option value="'+v.i+'"'+(v.i===route.i?' selected':'')+'>'+r.name+(r.custom?' · Section':'')+'</option>':''
  }).join('');
  const head=live?'<h4>'+route.name+'</h4>':'<select id="foodRoute" aria-label="Food route">'+options+'</select>';
  const items=stops.map(p=>{
   const done=live&&g.dist>=p.z;
   const label=done?'Passed':formatDistance(p.z-(live?g.dist:0));
   const body='<span><strong>'+p.name+'</strong><small>'+p.area+' · '+p.dish+'</small></span><b>'+label+'</b>';
   return '<li class="'+(done?'foodPassed ':'')+(p.local?'foodLocal':'')+'">'+(p.local?'<div>'+body+'</div>':
    '<a href="'+p.source+'" target="_blank" rel="noopener noreferrer">'+body+'<em aria-label="Read Sahil’s post">↗</em></a>')+'</li>'
  }).join('');
  sheet('Sahil’s food picks','<a class="foodCredit" href="https://sahilk.in/blog" target="_blank" rel="noopener noreferrer">From Sahil Khan’s blog <span>sahilk.in ↗</span></a>'+
   '<div class="foodGuide"><button class="cityPhoto'+(wet?' wet':'')+'" data-cmd="foodPhoto" aria-label="Switch Bengaluru photo">'+photo()+'</button>'+
   head+'<div class="foodMeta"><span>'+n+(n===1?' pick':' picks')+' · '+kmLabel(route.length/1000)+'</span><span>'+(live?'Distance ahead':'From '+route.stops[0])+'</span></div>'+
   btn(live?'resume':'foodGo',icon('flag')+(live?'Resume drive':parent==='grid'&&route===original?'Back to race setup':'Drive this route'),true)+
   '<p>Orange dots mark food stops. Watch for the shop signs or tap a pick to read the original post.</p>'+
   '<ol>'+items+'</ol><p class="note">Game distances are approximate. Picks come from Sahil’s 2023 guide and 2026 reviews. Restaurant menus and locations may have changed.</p>'+
   btn('close',live?'Back to map':parent==='routes'?'Back to routes':parent==='stops'?'Back to checkpoints':parent==='grid'?'Back to race setup':'Back to garage')+'</div>');
  if(!live)$('#foodRoute').onchange=e=>{
   const i=Number(e.target.value);route=original?.i===i?original:runRoute(i,false);
   paint();$('#foodRoute').focus({preventScroll:true})
  }
 }
 function back(){
  panel=parent;
  if(panel==='routes')restorePicker();
  else if(panel==='grid')grid.paint();
  else if(panel==='stops'||panel==='map')stopSheet();
  else dismiss()
 }
 function action(cmd){
  if(cmd==='food'){
   open(mode==='paused'?g.route:panel==='grid'?grid.currentRoute():previewRoute());
   return true
  }
  if(panel!=='food')return false;
  if(cmd==='foodPhoto'){
   wet=!wet;
   const b=$('.cityPhoto');b.classList.toggle('wet',wet);b.innerHTML=photo();
   return true
  }
  if(cmd!=='foodGo'||mode!=='home')return false;
  if(parent==='grid'&&route===original){back();return true}
  mapRoute=route.i;mapReverse=route.reverse;mapLong=route.longDrive;
  mapSection=route.custom?{route:route.i,from:route.from,to:route.to}:null;
  setRoute();grid.show();return true
 }
 return {list,plan,add,pins,button,action,open,back}
})();
