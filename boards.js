'use strict';
// Both official hosts share a small text-only feed. A failed request leaves the
// last good set in place. No X scripts, sign-in, or requests to the authors.
const streetQuotes=[];
const cityPosts=(()=>{
 const bundled=[
  {
    "handle": "sahilk",
    "text": "More good ramen in Bangalore — Jsan opened on Sunday.",
    "id": "2123304003312422922"
  },
  {
    "handle": "lightroastguy",
    "text": "Ordered the same, do try fraction 9 coffee roasters too",
    "id": "2028041143431364879"
  },
  {
    "handle": "sahilk",
    "text": "Landlords are asking for 1L rent in Cooke Town for a 3bhk. Have people lost their minds?"
  },
  {
    "handle": "lightroastguy",
    "text": "If anyone can help me with house hunting brokers and owners in the following area's of Bangalore it would be very much appreciated!"
  },
  {
    "handle": "sahilk",
    "text": "I’d any day live in Bangalore over Pune…"
  },
  {
    "handle": "lightroastguy",
    "text": "Thank you IG reels for introducing me to Terumasa Hino's music. Absolute legend…"
  },
  {
    "handle": "lightroastguy",
    "text": "Coffee adoption is here. Coffee maturity is still loading.",
    "id": "2007716154694087006"
  },
  {
    "handle": "sahilk",
    "text": "When you’re in HSR, you make a pit stop at Louie Bakeshop.",
    "id": "2126916144758215162"
  },
  {
    "handle": "lightroastguy",
    "text": "Wife’s advice on 1st day of 2026: Don’t make work your entire personality, there is life beyond work.",
    "id": "2006790364745839109"
  },
  {
    "handle": "sahilk",
    "text": "How's your Friday night going?",
    "id": "2126355522689597572"
  },
  {
    "handle": "lightroastguy",
    "text": "Same, main toh coffee shop jaake setup cost calculate karta hoon…",
    "id": "2007449723771191459"
  },
  {
    "handle": "sahilk",
    "text": "Cubbon Park is 300 acres.",
    "id": "2004220186128535729"
  },
  {
    "handle": "lightroastguy",
    "text": "Building a business changes you year after year.",
    "id": "2028755760180818196"
  },
  {
    "handle": "sahilk",
    "text": "Kuchina, a pasta bar by the Soka guys, opens on Sunday. Crack focaccia.",
    "id": "2120862401302335762"
  },
  {
    "handle": "lightroastguy",
    "text": "Last cup before heading back to BLR",
    "id": "2007804280061984835"
  },
  {
    "handle": "sahilk",
    "text": "Out of 208 places, 65 make the cut for my regulars/favorites.",
    "id": "1720420098245050685"
  },
  {
    "handle": "lightroastguy",
    "text": "I’m all in on the protein/healthy eating hype.",
    "id": "2027405412614668322"
  },
  {
    "handle": "sahilk",
    "text": "Crispy pork belly on black sesame veg curry is absolutely gorgeous.",
    "id": "2121456440900812959"
  },
  {
    "handle": "lightroastguy",
    "text": "More people need to open single-outlet specialty coffee shops."
  },
  {
    "handle": "lightroastguy",
    "text": "I worked at Uber and was closely involved during multiple driver strikes in Bangalore.",
    "id": "2007088446612152492"
  },
  {
    "handle": "lightroastguy",
    "text": "I can't wait to go to QBF in delhi and drink the best goddamn cortado. Looking forward!",
    "id": "1995137530493374568"
  },
  {
    "handle": "sahilk",
    "text": "Alright. Guess me cooking for the cookbook potlucks since 2016 is the experience I needed for the pivot.",
    "id": "2132712990348898509"
  },
  {
    "handle": "lightroastguy",
    "text": "Extremely poor milk frothing on the cortado, too thin and watery. They should work on it."
  },
  {
    "handle": "lightroastguy",
    "text": "Though I drink extremely light coffees so take this advice with a pinch of salt :)",
    "id": "2006722832085168284"
  }
];
 // Same approved, sourced text as the signs. No fetched content goes into HTML.
 streetQuotes.push(...bundled.slice(0,2));
 const cache=new Map(),plans=new WeakMap();
 function wrap(text){
  const lines=[''];
  for(const word of text.split(/\s+/)){
    const j=lines.length-1;
    if(lines[j]&&lines[j].length+1+word.length>34)lines.push(word);
    else lines[j]+=(lines[j]?' ':'')+word
  }
  return lines
 }
 function parse(rows){
  if(!Array.isArray(rows)||!rows.length||rows.length>2000)return null;
  const unique=new Set(),set=[];
  for(const row of rows){
   if(!row||!['sahilk','lightroastguy'].includes(row.handle)||typeof row.text!=='string')return null;
   const text=row.text.trim();
   if(!text||text.length>136||/[<>\u0000-\u001f\u202a-\u202e]|https?:\/\//i.test(text))return null;
   const lines=wrap(text);
   if(lines.length>4||lines.some(l=>l.length>34))return null;
   const key=row.handle+':'+text;
   if(unique.has(key))continue;
   const id=typeof row.id==='string'&&/^[0-9]{16,20}$/.test(row.id)?row.id:'';
   unique.add(key);set.push({id,handle:row.handle,lines,key,color:row.handle==='sahilk'?'#d0ff4e':'#ffbc80'})
  }
  return set.length&&new Set(set.map(r=>r.handle)).size===2?set:null
 }
 let posts=parse(bundled),lastAttempt=0;
 const day=()=>Math.floor((Date.now()+19800000)/86400000);
 async function refresh(){
  if(typeof window==='undefined'||typeof fetch!=='function')return;
  const host=window.location?.hostname;
  if(!['ring-rush-india.raj-chakraborti.chatgpt.site','rajarshichakraborti.github.io'].includes(host))return;
  if(Date.now()-lastAttempt<3600000)return;
  lastAttempt=Date.now();
  try{
   const r=await fetch('https://rajarshichakraborti.github.io/blr-highway-rush/billboards.json?d='+day(),{credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer'});
   if(!r.ok)return;
   const body=await r.text();
   if(body.length>720000)return;
   const next=parse(JSON.parse(body));
   if(next)posts=next
  }catch{}
 }
 refresh();
 function paint(c,post){
  const food=/coffee|roasters|bakeshop|ramen|focaccia|cortado|still where/i.test(post.lines.join(' '));
  c.fillStyle=post.handle==='sahilk'?'#071d1c':'#271510';c.fillRect(0,0,840,386);
  c.fillStyle=post.color;c.fillRect(0,0,840,10);
  c.textBaseline='middle';c.textAlign='left';
  c.font='bold 42px Arial';c.fillText('@'+post.handle,36,66,540);
  c.textAlign='right';c.font='bold 29px Arial';c.fillText(food?'FOOD TRAIL   /   X':'POST ON X',802,66,294);
  c.fillStyle='#384456';c.fillRect(36,108,768,2);
  c.fillStyle='#fff';c.textAlign='left';
  const n=post.lines.length;
  c.font='bold '+(n===1?77:n===2?54:n===3?49:44)+'px Cond,Arial,sans-serif';
  post.lines.forEach((text,i)=>c.fillText(text,36,244+(i-(n-1)/2)*55,768))
 }
 // Bake each banner directly onto one of three windowed building facades.
 // The wall, banner and doors are always projected as a single object.
 function building(index,night,post){
  const key=post.key+':'+index%3+':'+Number(night);
  if(cache.has(key))return cache.get(key);
  const style=index%3,base=scenery.facades[style];
  const b=document.createElement('canvas');b.width=base.width*2;b.height=base.height*2;
  const c=b.getContext('2d');c.drawImage(base,0,0,b.width,b.height);
  const width=b.width*.94,x=(b.width-width)*.5,y=b.height-171-width*386/840;
  c.translate(x,y);c.scale(width/840,width/840);
  c.fillStyle='#05081088';c.fillRect(-8,3,859,406);
  c.fillStyle=night?'#a1acbc':'#354353';c.fillRect(-6,-6,852,398);
  paint(c,post);
  if(cache.size>=6)cache.delete(cache.keys().next().value);
  cache.set(key,b);return b
 }

 function plan(g){
  const route=g.route,prior=plans.get(g);
  if(prior&&prior.works===g.works&&prior.service===g.service&&prior.route===route&&prior.group===route.group)return prior;
  const rows=posts.slice(),dayKey=day(),edition=rows[0].key;
  const prev=typeof storage==='undefined'?null:storage.get('nextBanner',null);
  // A new edition always leads. Between editions, short runs carry on
  // from the last building passed, even when the day rolls over.
  const first=route.group===4&&edition===bundled[0].handle+':'+bundled[0].text?1:0;
  const offset=prev?.edition===edition&&Number.isSafeInteger(prev.next)&&prev.next>=0?prev.next%rows.length:first;
  // Alternate authors at the entrance to a drive. Do not mutate the live
  // feed or replace already-planned building textures in an active race.
  if(route.city==='Bengaluru'&&route.theme!=='country'){
    const second=(offset+1)%rows.length;
    const swap=(a,b)=>{if(b>=0)[rows[a],rows[b]]=[rows[b],rows[a]]};
    if(route.id==='sol55'){
      swap(offset,rows.findIndex(p=>p.id==='2123304003312422922'));
      swap(second,rows.findIndex(p=>p.id==='2028041143431364879'))
    }
    if(rows[offset].handle===rows[second].handle){
      for(let j=2;j<rows.length;j++){
        const i=(offset+j)%rows.length;
        if(rows[i].handle!==rows[offset].handle){swap(second,i);break}
      }
    }
  }
  const p={rows,route,group:route.group,works:g.works,service:g.service,spots:[],cursor:0,edition,day:dayKey};
  plans.set(g,p);
  if(route.theme==='country'||route.city!=='Bengaluru')return p;
  const step=route.group===3||route.group===4?165:285;
  for(let base=63;base<route.length;base+=step){
   for(const delta of [0,38,-34,71,-50,96]){
    const z=base+delta;
    // Preserve the open approach to the airport canopy and Hebbal Lake.
    if(route.id==='airport'&&typeof terminalDistance==='function'&&
       (terminalDistance(route,z)<680||route.stops?.[0]==='Hebbal'&&z<330||
       route.stops?.at(-1)==='Hebbal'&&route.length-z<330))continue;
    if(z<48||z>route.length-14||z-(p.spots.at(-1)?.z??-200)<100||
       g.works?.some(w=>z>=w.start-18&&z<=w.end+18)||
       g.service?.stations?.some(s=>Math.abs(z-s)<55)||
       g.gates?.some(s=>Math.abs(z-s.z)<16))continue;
    const n=p.spots.length,index=(n+offset)%rows.length;
    const side=n%2&&route.id!=='hosur'?1:-1;
    p.spots.push({index,z,side});
    break
   }
  }
  return p
 }
 function inRange(g,near,far){
  const p=plan(g);
  return p.spots.filter(o=>o.z>=near&&o.z<=far)
 }
 function add(g,k,block){
  const start=120*k,p=plan(g);
  let latest;
  while(p.cursor<p.spots.length&&p.spots[p.cursor].z<g.dist+8)latest=p.spots[p.cursor++];
  if(latest&&typeof storage!=='undefined')storage.set('nextBanner',{day:p.day,edition:p.edition,next:(latest.index+1)%p.rows.length});
  for(const {z,index,side} of inRange(g,start-22,start+214)){
   for(let j=block.length-1;j>=0;j--){
    const sprite=block[j];
    const foreground=sprite.z>=z-90&&sprite.z<=z+18&&sprite.x*side>g.half;
    if(!foreground||!sprite.art)continue;
    const lamp=typeof lamps!=='undefined'&&lamps.includes(sprite.art);
    const canopy=scenery.trees?.includes(sprite.art);
    // Leave a clear read of the post for the final 46 m. Before that, a
    // player should still pass through Hosur Road's continuous rain trees.
    if(canopy&&sprite.squash&&sprite.z<z-46&&typeof visualStyle!=='undefined'&&visualStyle==='cinematic')continue;
    if(lamp||canopy||(!sprite.road&&sprite.z>=z-46))block.splice(j,1)
   }
   if(z<start||z>=start+120)continue;
   block.push({art:building(index,g.night,p.rows[index]),banner:true,z,x:side*(g.half+10.5),w:18,road:true})
  }
  return block
 }
 return {add,inRange,refresh}
})();

// Stylised landmarks keyed to adjacent stops. Reverse journeys mirror the street.
const cityLandmarks=(()=>{
 const sites=[
  ['Cooke Town','Frazer Town',.27,1,"THOM’S BAKERY",'& SUPERMARKET','bakery','#93262c'],
  ['Frazer Town','Shivajinagar',.88,-1,'RUSSELL MARKET','SHIVAJINAGAR','market','#804534'],
  ['Koramangala 5th Block','Adugodi',.37,-1,'NEXUS','KORAMANGALA MALL','mall','#843768'],
  ['Hebbal','Esteem Mall',.77,-1,'ESTEEM MALL','HEBBAL','mall','#145874'],
  ['Veerannapalya','Manyata Tech Park',.79,1,'EMBASSY MANYATA','BUSINESS PARK','tower','#16584d'],
  ['Devarabisanahalli','Ecospace',.77,-1,'RMZ ECOSPACE','BELLANDUR','tower','#164166'],
  ['Moti Bagh','AIIMS',.89,1,'AIIMS','NEW DELHI','hospital','#144576'],
  ['AIIMS','South Extension',.87,-1,'SOUTH EXTENSION','MARKET','shops','#90422b'],
  ['JNU','IIT Delhi',.77,1,'IIT DELHI','HAUZ KHAS','college','#77362a'],
  ['Nehru Place','Kalkaji',.7,-1,'LOTUS TEMPLE','KALKAJI','lotus','#225962']
 ];
 const cache=new Map();
 function facade(i,night){
  const key=i*2+Number(!!night);
  if(cache.has(key))return cache.get(key);
  const [,,,,name,caption,kind,brand]=sites[i],tower=kind==='tower'||kind==='hospital'||kind==='college',bakery=kind==='bakery',market=kind==='market';
  const tile=document.createElement('canvas');tile.width=720;tile.height=tower?818:bakery?446:566;
  const c=tile.getContext('2d'),h=tile.height;
  const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const oval=(col,x,y,w,h)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()};
  const label=(s,y,px,family='Arial')=>{c.font='bold '+px+'px '+family;c.textAlign='center';c.fillStyle='#fff7dc';c.fillText(s,360,y,650)};
  const edge=night?'#3b4048':'#9e8469',stone=night?'#555560':'#edd4ae',dark=night?'#111824':'#23303d';
  if(kind==='lotus'){
   // The nine-sided temple seen beyond the trees. Layered curved marble shells.
   for(const d of [0,-1,1,-2,2,-3,3]){
    const tip=360+d*110,y=12+Math.abs(d)**2*30,x=360+d*41;
    c.beginPath();c.moveTo(x-96,429);
    c.quadraticCurveTo(x-122,y+82,tip,y);
    c.quadraticCurveTo(x+122,y+82,x+96,429);
    c.fillStyle=night?'#9eb4cf':'#fff9ec';c.fill();
    c.beginPath();c.moveTo(x,429);c.lineTo(tip,y);
    c.quadraticCurveTo(x+122,y+82,x+96,429);
    c.fillStyle=night?'#546b85':'#b7c5cc';c.fill();
   }
   rect(dark,68,422,584,52);
   for(let x=82;x<656;x+=50)rect(stone,x,416,8,60);
   for(let j=0;j<14;j++)oval(night?'#1e372d':'#336445',30+50*j,469,30,45+(j%3)*15);
   rect(brand,33,448,654,118);rect('#f6d593',34,448,652,5);
   label(name,523,69);label(caption,557,29);
   if(cache.size>=5)cache.delete(cache.keys().next().value);
   cache.set(key,tile);return tile
  }
  rect(dark,18,84,684,h-84);
  rect(stone,12,68,696,h-93);
  if(market){
   // Domed turrets, recessed arches and flower stalls.
   for(const x of [72,648]){
    oval(edge,x,63,48,52);rect('#bca77e',x-3,0,6,14);
    rect(edge,x-54,61,108,181);
    rect(stone,x-46,69,92,169);
    oval(dark,x,128,26,42);rect(dark,x-26,124,52,91);
    rect(edge,x-5,80,10,138)
   }
   oval(edge,360,118,169,103);oval(stone,360,122,152,89);
   rect(stone,163,121,394,102);
   oval(edge,360,116,63,63);oval(dark,360,116,51,51);
   for(let j=0;j<16;j++){
    const r=Math.PI*j/8;oval('#edc898',360+39*Math.cos(r),116+39*Math.sin(r),3,3)
   }
   rect('#eacea3',357,83,6,35);rect('#eacea3',357,113,26,6);
   for(let x=150;x<600;x+=420){oval(dark,x,150,28,36);rect(dark,x-28,150,56,75)}
  }else{
   const floors=tower?8:bakery?1:3,top=tower?44:bakery?38:55;
   rect(edge,25,top-8,668,h-294-top);
   rect(stone,18,top-12,684,13);
   for(let j=0;j<floors;j++){
    const step=(h-301-top)/floors,y=top+j*step;
    rect(dark,38,y,644,step-5);
    for(let u=0;u<15;u++){
     const x=43+u*42;
     const glass=night?((j*23+u*17)%9<3?'#eac281':'#192b43'):['#426279','#6488a2','#7a9cb2','#6488a2'][Math.floor((u+j*.47)%4)];
     rect(glass,x,y+3,39,step-11);
     rect('#dbf3ff35',x+2,y+3,4,step-14);
     rect('#172e3e77',x,y+step*.59,40,3)
    }
   }
   if(bakery){
    rect(dark,45,top-29,126,20);
    rect(stone,20,top+75,680,6);
    for(let x=20;x<700;x+=19)rect(edge,x,top+76,3,47)
   }else for(let x=42;x<=660;x+=206){
    rect(edge,x,top-21,24,h-top-275);rect(stone,x,top-21,14,h-top-275)
   }
  }
  if(kind==='college'){
   for(let x=31;x<680;x+=83){
    rect(night?'#68352a':'#ad5839',x,19,28,499);
    for(let y=24;y<488;y+=17)rect('#44211670',x,y,28,2)
   }
   rect('#caa774',20,12,676,14)
  }
  if(kind==='hospital'){
   for(let y=40;y<510;y+=59)rect(stone,16,y,688,16);
   rect(dark,22,9,674,37);rect(stone,24,9,670,5)
  }
  if(kind==='shops')for(let j=0;j<6;j++){
   const x=31+110*j;
   rect(['#93683b','#6a2344','#19314e'][j%3],x,70,101,164);
   rect('#f4be81',x+6,83,90,4);
   oval('#f8d7ae',x+52,115,11,13);rect('#e4bb85',x+47,126,10,15);
   rect(['#ffe995','#ff775d','#86ccfa'][j%3],x+28,135,47,72);
   rect('#f4be81',x+6,212,90,4)
  }
  // Recessed glazing, warm shelf lights and inset double doors.
  rect(dark,22,h-210,676,197);
  for(let j=0;j<8;j++){
   const x=33+j*82,door=j===3||j===4;
   rect(door?'#2a3b4b':night?'#754a30':'#674c3c',x,h-156,77,139);
   if(!door){
    rect('#ffe9a0',x+6,h-146,65,6);
    for(let q=0;q<3;q++){
     const y=h-112+q*35;
     rect('#342938',x,y+8,77,7);
     for(let u=0;u<5;u++)oval((bakery?['#f3b861','#f0d09a','#da9151']:['#ce6652','#ebbb6b','#85ae89'])[(j+u+q)%3],x+8+u*15,y,7,5+u%2*2)
    }
   }else rect('#ecdeb1',x+(j===3?65:8),h-100,4,38);
   rect('#d2f2ff24',x+6,h-155,15,138)
  }
  rect('#15162177',0,h-304,720,168);rect(dark,4,h-311,712,142);
  rect(brand,8,h-307,704,133);rect('#ffdf89',10,h-304,700,4);
  if(night){c.shadowBlur=10;c.shadowColor='#ffd581'}
  label(name,h-222,77,bakery||market?'Georgia,serif':'Arial');label(caption,h-182,34);
  c.shadowBlur=0;
  for(let j=0;j<24;j++){
   const x=12+j*29;
   rect((bakery||market)&&j%2===0?'#f7deb2':brand,x,h-172,29,19);
   rect('#190c2555',x,h-160,29,10)
  }
  rect(edge,12,h-15,696,13);rect(stone,16,h-16,688,5);
  for(const x of [42,676]){
   rect('#a26349',x-21,h-52,42,45);rect('#db9163',x-24,h-52,48,8);
   for(let j=-1;j<=1;j++)oval(j?'#2c6041':'#508449',x+16*j,h-73+10*Math.abs(j),16,29)
  }
  if(cache.size>=5)cache.delete(cache.keys().next().value);
  cache.set(key,tile);return tile
 }
 function inRange(g,near,far){
  const r=g.route,out=[];
  if(!r.stops||!r.marks)return out;
  sites.forEach(([from,to,t,side,name],index)=>{
   const a=r.stops.indexOf(from),b=r.stops.indexOf(to);
   if(a<0||b<0||Math.abs(a-b)!==1)return;
   const z=Math.round(r.marks[a]+t*(r.marks[b]-r.marks[a]));
   if(z<near||z>far||g.works?.some(w=>z>=w.start-14&&z<=w.end+14)||
     g.service?.stations?.some(p=>Math.abs(z-p)<50))return;
   const board=cityPosts.inRange(g,z-65,z+65)[0];
   if(board)side=-board.side;
   else if(a>b)side*=-1;
   out.push({name,index,z,side})
  });
  return out
 }
 function add(g,k,block){
  const start=k*120;
  for(const {z,side,index,name} of inRange(g,start-22,start+179)){
   for(let j=block.length-1;j>=0;j--){
    const v=block[j];
    if(!v.art||v.x*side<=g.half||v.z<z-53||v.z>z+15)continue;
    if(!v.road||v.art===g.street?.stop||(typeof lamps!=='undefined'&&lamps.includes(v.art)))block.splice(j,1)
   }
   if(z>=start&&z<start+120){
    const w=index===0?18:index<3?21:25;
    block.push({landmark:name,art:facade(index,g.night),z,x:side*(g.half+w*.5+1.65),w,road:true,rise:.11})
   }
  }
  return block
 }
 return {add,inRange}
})();

// These are in-game excerpts of two previously sourced food posts.
// Links never load a social widget and only open on a deliberate click.
const localPicks=(()=>{
 const names=['Jsan · ramen','Fraction 9 · coffee'];
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const cards=(detail)=>streetQuotes.map((r,i)=>{
   const label=detail?'Read @'+r.handle+' on X':names[i];
   const text='<b>@'+r.handle+'</b><span>'+esc(r.text)+'</span>';
   if(detail)return '<a class="post51" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" href="https://x.com/'+r.handle+'/status/'+r.id+'">'+text+'<small>'+names[i]+' ↗</small></a>';
   return '<span class="post51" title="'+esc(r.text)+'">'+text+'</span>'
 }).join('');
 function banner(){
   return '<button class="headlines51" data-cmd="foodPosts" aria-label="Food trail · Sahil and Light Roast"><strong>Food trail ↗</strong>'+cards(false)+'</button>'
 }
 function trail(stops,dist){
   const next=stops.find(p=>p.z>=dist);
   const label=next?'<p class="pick51"><strong>'+(dist?'Up ahead':'First stop')+' · '+esc(next.name)+'</strong><span>'+esc(next.dish)+' · '+formatDistance(next.z-dist)+'</span></p>':'';
   return '<div class="tips51"><div>'+cards(true)+'</div>'+label+'</div>'
 }
 return {banner,trail}
})();
