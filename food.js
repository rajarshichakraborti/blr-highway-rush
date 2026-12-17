'use strict';
// The route is an illustration. Fractions belong to the leg between two
// junctions, so every section, length and direction gets its own mileposts.
const foodTrail=(()=>{
 const base='https://sahilk.in/blog/';
 const guide='bangalore-food-recommendations';
 // Community stops use the same junctions and direction handling as food picks.
 // The street addresses are for Google Maps only. The race is schematic.
 const cafes=[
  {name:'Still Coffee',area:'Kodihalli',street:'4121, 19th Main, 6th Cross Road, HAL 2nd Stage',pin:'560008',
   leg:['Indiranagar','Domlur Flyover',.64],route:'sol55'},
  {name:'Lucid Dreams Coffee',area:'Koramangala',street:'3rd Cross Road, KHB Colony, 5th Block',pin:'560095',
   leg:['Sony World','Koramangala 5th Block',.51],route:'cooke'},
  {name:'Calm Coffee',area:'Jayanagar',street:'1881, Ground Floor, 11th Main, 39th Cross Road, 4th T Block East',pin:'560041',
   leg:['Jayadeva','JP Nagar',.28],route:'south',turnoff:'Jayanagar turn-off at Jayadeva'},
  {name:'Juno Coffee Club',area:'HSR Layout',street:'385, Ground Floor, 28th Main, 10th Cross Road, Sector 1',pin:'560102',
   leg:['Agara Lake','HSR Layout',.34],route:'east'}
 ];
 const bakery={name:'SAPA Sourdough & Pastry',area:'Gokulam',city:'Mysuru',pin:'570002',
  street:'3037, 1st Main Road, Gokulam 1st Stage',leg:['Gokulam','SAPA',.7],route:'sapa'};
 function mapsLink(cafe){
  const q=[cafe.name,cafe.street,cafe.area,(cafe.city||'Bengaluru')+', Karnataka '+cafe.pin,'India'].join(', ');
  return 'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(q)
 }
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
  ['Kogilu Cross','Bagalur Cross',.73,'Farmlore','Bagalur turn-off','Seasonal tasting menu'],
  ...cafes.concat(bakery).map(c=>[...c.leg,c.name,c.area,c===bakery?'Bakery':'Coffee stop',null,c])
 ];
 const mapped=new WeakMap();
 function list(r){
  if(!r?.marks||!r.stops||r.group===4)return [];
  if(mapped.has(r))return mapped.get(r);
  const out=[];
  places.forEach(([from,to,t,name,area,dish,article=guide,venue],i)=>{
   const a=r.stops.indexOf(from),b=r.stops.indexOf(to);
   if(a<0||b<0||Math.abs(b-a)!==1)return;
   const span=Math.abs(r.marks[b]-r.marks[a]),offset=Math.round(span*t);
   const z=r.marks[a]+(b>a?offset:-offset);
   out.push({i,name,area,dish,z,venue,local:!article,source:article?base+article:null,
    leg:Math.min(a,b),side:((i%2)?1:-1)*(b>a?1:-1)})
  });
  out.sort((a,b)=>a.z-b.z);mapped.set(r,out);return out
 }
 // A small enamel marker in the large atlas only. The driving HUD stays clear.
 function pins(c,r,line,layout){
  for(const p of list(r)){
   const a=p.leg,u=(p.z-r.marks[a])/(r.marks[a+1]-r.marks[a])*8,k=a*8+Math.floor(u);
   const f=u%1,x=line[k][0]*(1-f)+line[k+1][0]*f,y=line[k][1]*(1-f)+line[k+1][1]*f;
   if(p.venue){
    const isBakery=p.venue===bakery,color=isBakery?'#ffc2dc':'#79efda';
    // Offset the cup from the racing line so nearby food dots stay visible.
    const angle=Math.atan2(line[k+1][1]-line[k][1],line[k+1][0]-line[k][0]);
    let best=Infinity,X=x,Y=y;
    for(const radius of [15,23,31])for(const turn of [2,-2,1,-1,3,-3,0,4]){
     const dir=angle+turn*Math.PI/4,px=x+Math.cos(dir)*radius,py=y+Math.sin(dir)*radius;
     if(layout&&(px<10||py<10||px>layout.w-10||py>layout.h-10))continue;
     const blocked=layout?.boxes.some(([l,t,r,b])=>px>l-10&&px<r+10&&py>t-10&&py<b+10);
     const hits=line.some(([a,b])=>Math.hypot(a-px,b-py)<12);
     const score=(blocked?100:0)+(hits?50:0)+radius;
     if(score<best){best=score;X=px;Y=py}
    }
    layout?.boxes.push([X-9,Y-9,X+9,Y+9]);
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=1.6;c.stroke();
    c.beginPath();c.arc(X,Y,8.5,0,Math.PI*2);c.fillStyle=color;c.fill();
    c.strokeStyle='#092932';c.stroke();
    if(isBakery){
     // A loaf with three slashes for the Mysuru bakery.
     c.fillStyle='#092932';c.beginPath();c.roundRect(X-5.7,Y-3.5,11.4,7,3.5);c.fill();
     c.strokeStyle=color;c.lineWidth=1.1;
     for(const dx of [-2.5,0,2.5]){c.beginPath();c.moveTo(X+dx+1,Y-3.5);c.lineTo(X+dx,Y-.6);c.stroke()}
     continue
    }
    c.beginPath();c.arc(X+2,Y-.5,2,0,Math.PI*2);c.stroke();
    c.fillStyle='#092932';c.fillRect(X-4,Y-3,6.5,5);c.fillRect(X-4,Y+3,8,1);
    continue
   }
   c.beginPath();c.arc(x,y,3.8,0,Math.PI*2);c.fillStyle=p.local?'#edf3fa':'#ffb152';c.fill();
   c.strokeStyle='#2b160c';c.lineWidth=1.6;c.stroke()
  }
 }
 const planned=new WeakMap(),tiles=new Map();
 function plan(g){
  const prev=planned.get(g);
  if(prev&&prev.route===g.route&&prev.works===g.works&&prev.service===g.service)return prev.spots;
  const spots=[];
  // Plan existing storefronts first so adding coffee cannot displace one.
  const stops=list(g.route);
  for(const spot of [...stops.filter(p=>!p.venue),...stops.filter(p=>p.venue)]){
   // Keep other façades and service areas visible. If roadworks cover the
   // frontage, move the shop inside the same leg or keep only its atlas entry.
   for(const d of [0,21,-21,44,-44,72,-72,102,-102,140,-140,84,-84]){
    const z=spot.z+d;
    if(z<g.route.marks[spot.leg]+25||z>g.route.marks[spot.leg+1]-25||
       g.works?.some(w=>z>=w.start-20&&z<=w.end+20)||
       g.service?.stations?.some(s=>Math.abs(s-z)<56)||g.gates?.some(s=>Math.abs(s.z-z)<20))continue;
    const neighbours=[...cityPosts.inRange(g,z-80,z+80),...cityLandmarks.inRange(g,z-75,z+75),
      ...spots.filter(s=>Math.abs(s.z-z)<90)];
    const side=[spot.side,-spot.side].find(n=>neighbours.every(s=>s.side!==n));
    if(!side)continue;
    spots.push({...spot,z,side});break
   }
  }
  spots.sort((a,b)=>a.z-b.z);
  planned.set(g,{spots,route:g.route,works:g.works,service:g.service});return spots
 }
 // Signs are part of the building. The photo panels show the two city
 // scenes in the game, independent of the restaurants' real architecture.
 function facade(p,night,wet){
  const photo=night||wet?'monsoon':'canopy';
  const key=p.i+'/'+night+'/'+photo;
  if(tiles.has(key))return tiles.get(key);
  const tile=document.createElement('canvas');tile.width=720;tile.height=548;
  const c=tile.getContext('2d'),h=tile.height;
  const [brand,trim]=p.venue===bakery?['#591d3a','#ffc2dc']:p.venue?['#13403e','#79efda']:[['#84331c','#ffc15d'],['#094544','#91efca'],['#612832','#ffc0a5'],['#232e4c','#95cfff']][p.i%4];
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
  label(p.venue===bakery?'MYSURU   /   BAKERY':p.venue?'BENGALURU   /   COFFEE STOP':p.local?'BENGALURU   /   LOCAL LANDMARK':'SAHIL KHAN    /    sahilk.in',213,31,trim);
  c.shadowColor=night?trim:'#0006';c.shadowBlur=night?9:2;
  label(p.name.toUpperCase(),267,76,'#fff9e8');
  c.shadowBlur=0;label(p.venue?.turnoff||(p.local?p.area:p.dish),324,34,'#fff1d6');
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
  const n=list(r).length;
  if(!n)return '';
  return '<button class="foodLink" data-cmd="food"><i></i>Food trail'+(r.id==='sapa'?' · SAPA':' &amp; coffee')+' <b>'+n+'</b>'+icon('next')+'</button>'
 }
 let parent='',original,route,wet=false;
 function open(r,coffee=false){
  parent=panel;original=r;
  route=r||runRoute(routes.findIndex(v=>v.id==='cooke'),false);
  wet=!!(prefs.rain||isNight(route));
  panel='food';coffee?paintCoffee():paint()
 }
 function openCoffee(){open(null,true)}
 function venueRoute(cafe){
  // Keep the player's section and direction if the stop is already on it.
  if(list(route).some(p=>p.venue===cafe))return route;
  if(original&&list(original).some(p=>p.venue===cafe))return original;
  return runRoute(routes.find(v=>v.id===cafe.route).i,false)
 }
 function paintCoffee(){
  const live=mode==='paused';
  const cards=cafes.map((cafe,i)=>{
   const r=venueRoute(cafe),here=r===route;
   const name='<strong>'+cafe.name+'</strong><small>'+(cafe.turnoff||cafe.area)+'</small>';
   const journey='<span>'+r.name+'</span>';
   const main=live&&!here?'<div>'+name+journey+'</div>':
    '<button data-cmd="cafe'+i+'">'+name+journey+icon('next')+'</button>';
   return '<li>'+main+'<a href="'+mapsLink(cafe)+'" target="_blank" rel="noopener noreferrer" aria-label="'+cafe.name+' on Google Maps">Maps ↗</a></li>'
  }).join('');
  sheet('Coffee stops','<div class="coffeeGuide"><p>Raj’s community picks · Bengaluru</p>'+
   '<p>'+(live?'Resume your drive to follow the mint cup on your route.':'Tap a café to see its driving route. Look for the mint cup on the route map.')+'</p>'+
   '<ul>'+cards+'</ul><p>Game locations are approximate. Maps opens the street address in Google Maps.</p>'+
   btn('foodList','Back to food trail')+'</div>')
 }
 function photo(){
  return '<img src="art/'+(wet?'monsoon':'canopy')+'.webp" alt="'+(wet?'Rain on a Bengaluru flyover at night':'Bengaluru street shaded by trees')+'">'+
   '<span>ಬೆಂಗಳೂರು <small>BENGALURU</small></span><b>'+(wet?'Night rain':'Daylight')+' &nbsp; ⇄</b>'
 }
 function paint(selected){
  const live=mode==='paused',stops=list(route),n=stops.filter(p=>!p.local).length;
  const options=live?'':[...routes].sort((a,b)=>Number(!!b.urban)-Number(!!a.urban)).map(v=>{
   const r=v.i===route.i?route:v.i===original?.i?original:runRoute(v.i,false);
   return list(r).length?'<option value="'+v.i+'"'+(v.i===route.i?' selected':'')+'>'+r.name+(r.custom?' · Section':'')+'</option>':''
  }).join('');
  const head=live?'<h4>'+route.name+'</h4>':'<select id="foodRoute" aria-label="Food route">'+options+'</select>';
  const items=stops.map(p=>{
   const done=live&&g.dist>=p.z;
   const label=done?'Passed':formatDistance(p.z-(live?g.dist:0));
   if(p.venue){
    return '<li class="'+(p.venue===bakery?'foodBakery':'foodCoffee')+(done?' foodPassed':'')+'"><a href="'+mapsLink(p.venue)+'" target="_blank" rel="noopener noreferrer">'+
     '<span><strong>'+p.name+'</strong><small>'+(p.venue.turnoff||p.area)+' · Google Maps ↗</small></span><b>'+label+'</b></a></li>'
   }
   const body='<span><strong>'+p.name+'</strong><small>'+p.area+' · '+p.dish+'</small></span><b>'+label+'</b>';
   return '<li class="'+(done?'foodPassed ':'')+(p.local?'foodLocal':'')+'">'+(p.local?'<div>'+body+'</div>':
    '<a href="'+p.source+'" target="_blank" rel="noopener noreferrer">'+body+'<em aria-label="Read Sahil’s post">↗</em></a>')+'</li>'
  }).join('');
  const sapa=stops.some(p=>p.venue===bakery);
  const coffee=stops.find(p=>p.venue&&p.venue!==bakery&&(!selected||p.venue===selected));
  const bakeryLink=live?'':sapa?
   '<button class="foodTrip" data-job="sapa">SAPA challenge · Bengaluru → Mysuru '+icon('next')+'</button>':
   '<button class="foodTrip" data-cmd="sapaFood">Mysuru road trip · SAPA bakery '+icon('next')+'</button>';
  const feature=coffee?'<div class="coffeeFeature"><span>'+coffee.name+' · '+formatDistance(coffee.z)+' from start</span>'+
   (coffee.venue.turnoff?'<small>'+coffee.venue.turnoff+'</small>':'')+'</div>':'';
  sheet('Food trail','<div class="foodTabs">'+
   '<a class="foodCredit" href="https://sahilk.in/blog" target="_blank" rel="noopener noreferrer">Sahil Khan’s picks <span>↗</span></a>'+
   '<button data-cmd="coffeeList">Coffee stops · '+cafes.length+' '+icon('next')+'</button></div>'+
   (typeof localPicks!=='undefined'?localPicks.trail(stops,live?g.dist:0):'')+bakeryLink+'<div class="foodGuide">'+(sapa?'<div class="cityPhoto"><img src="art/mysuru.webp" alt="Illustrated bakery in Gokulam"><span>ಮೈಸೂರು <small>MYSURU</small></span></div>':'<button class="cityPhoto'+(wet?' wet':'')+'" data-cmd="foodPhoto" aria-label="Switch Bengaluru photo">'+photo()+'</button>')+
   head+(selected?feature:'')+'<div class="foodMeta"><span>'+stops.length+(stops.length===1?' stop':' stops')+' · '+kmLabel(route.length/1000)+'</span><span>'+(live?'Distance ahead':'From '+route.stops[0])+'</span></div>'+
   btn(live?'resume':'foodGo',icon('flag')+(live?'Resume drive':parent==='grid'&&route===original?'Back to race setup':'Drive this route'),true)+
   '<p>'+(sapa?'The pink loaf marks <a href="https://www.sapabakery.com/" target="_blank" rel="noopener noreferrer">SAPA bakery ↗</a> in Gokulam, Mysuru. ':'')+(n?'Orange dots mark Sahil’s picks. Tap one to read his post. ':'')+(coffee?'Mint cups mark Raj’s coffee stops. Tap a café for Google Maps.':'')+'</p>'+
   '<ol>'+items+'</ol><p class="note">Game distances are approximate. '+(n?'Sahil Khan’s picks come from his 2023 guide and 2026 reviews. ':'')+'Restaurant menus and locations may change.</p>'+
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
  if(cmd==='foodPosts'&&mode==='home'){
    if(typeof career!=='undefined')career.setBrowse(false);
    if(typeof welcome!=='undefined'&&!$('#welcome')?.hidden)welcome.garage?.();
    const i=routes.findIndex(r=>r.id==='sol55');
    open(runRoute(i,false));return true
  }
  if(cmd==='food'){
   open(mode==='paused'?g.route:panel==='grid'?grid.currentRoute():previewRoute());
   return true
  }
  if(panel!=='food')return false;
  if(cmd==='sapaFood'&&mode==='home'){
   route=venueRoute(bakery);paint();return true
  }
  if(cmd==='coffeeList'){paintCoffee();return true}
  if(cmd==='foodList'){paint();return true}
  if(/^cafe[0-9]+$/.test(cmd)){
   const cafe=cafes[Number(cmd.slice(4))];
   if(!cafe)return false;
   const r=venueRoute(cafe);
   if(mode==='paused'&&r!==route)return false;
   route=r;paint(cafe);return true
  }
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
 return {list,plan,add,pins,button,action,open,openCoffee,back}
})();
