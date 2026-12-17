'use strict';
// Original street vignettes, measured from the named stops of the selected
// section. Transit is scenery on a segregated track, never a collision object.
const local54=(()=>{
 const pi=Math.PI,plans=new WeakMap(),white=0xffffff;
 const legends={
  Bengaluru:[
   ['ದರ್ಶಿನಿ','DARSHINI'],['ಫಿಲ್ಟರ್ ಕಾಫಿ','FILTER COFFEE'],['ಕುಕ್ ಟೌನ್','COOKE TOWN'],['ಹೂವಿನ ಮಾರುಕಟ್ಟೆ','FLOWER MARKET'],
   ['ತಂತ್ರಜ್ಞಾನ ಉದ್ಯಾನ','TECH PARK'],['ನಮ್ಮ ಮೆಟ್ರೋ','NAMMA METRO'],['ವಿಮಾನ ನಿಲ್ದಾಣ','AIRPORT'],['ದೀಪೋತ್ಸವ','FESTIVAL OF LIGHTS']],
  Kolkata:[
   ['ফুচকা','PHUCHKA'],['ভাঁড়ের চা','CHA  •  MISHTI'],['বাগুইআটি','BAGUIATI'],['সল্ট লেক','SALT LAKE'],
   ['বিধাননগর','BIDHANNAGAR'],['মেট্রো','KOLKATA METRO'],['এসপ্ল্যানেড','ESPLANADE'],['শুভ শারদীয়া','SHUBHO SHARODIYA']],
  Delhi:[
   ['ढाबा','PUNJABI DHABA'],['कुल्हड़ चाय','KULHAD CHAI'],['बाज़ार','BAZAAR'],['फूल मंडी','FLOWER MARKET'],
   ['नई दिल्ली','NEW DELHI'],['दिल्ली मेट्रो','DELHI METRO'],['सफ़र','SOUTH DELHI'],['शुभ विवाह','SHAADI MUBARAK']]
 };
 function atlas(T,city,night){
  return cityScape.surface(T,'streets54/'+city+'/'+night,()=>{
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
   const c=canvas.getContext('2d'),r=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
   const ink=['#c53318','#12665c','#316587','#d84a38','#28475a','#16427d','#3d5153','#ad2434'];
   c.textAlign='center';
   legends[city].forEach(([a,b],i)=>{
    const x=i%4*256,y=16+Math.floor(i/4)*98;
    r(x,y,256,98,'#f5deb2');r(x+3,y+3,250,92,ink[i]);
    c.fillStyle='#fff6d0';c.font='bold 39px Kannada, "Noto Sans Bengali", "Noto Sans Devanagari", sans-serif';
    c.fillText(a,x+128,y+47,236);
    c.fillStyle='#fff';c.font='bold 30px Cond, sans-serif';c.fillText(b,x+128,y+83,234)
   });
   // The dark aluminium frames, passenger silhouettes and warm interior
   // belong to the same atlas as the enamel destination plates.
   for(let i=0;i<4;i++){
    const x=i*256,g=c.createLinearGradient(0,216,0,351);
    g.addColorStop(0,night?'#fffad7':'#92c9d5');g.addColorStop(.22,night?'#ffcb86':'#577987');
    g.addColorStop(.9,night?'#775442':'#132832');g.addColorStop(1,'#1e3549');
    r(x,216,256,140,'#0b1720');r(x+5,221,246,130,g);r(x+8,226,240,4,'#eefbff');
    for(let j=0;j<3+(i%2);j++){
     const px=x+35+j*54,py=275+Math.sin(j*7+i)*14;
     c.beginPath();c.ellipse(px,py,13,16,0,0,2*pi);c.fillStyle='#202937';c.fill();
     r(px-19,py+16,38,334-py,'#273242')
    }
    r(x+123,216,6,140,'#0f2330');r(x,241,256,5,'#1d3548')
   }
   r(0,360,1024,152,'#ead1b4');
   // Terracotta dancers on the Baguiati underpass relief.
   for(let i=0;i<9;i++){
    c.save();c.translate(61+i*111,414+Math.cos(i)*5);c.rotate(.18*Math.sin(i*1.5));
    c.fillStyle='#775444';c.strokeStyle='#634741';c.lineWidth=8;c.lineJoin='round';
    c.beginPath();c.arc(0,-22,10,0,pi*2);c.fill();
    c.beginPath();c.moveTo(-8,-10);c.lineTo(8,-10);c.lineTo(22,38);c.lineTo(-25,38);c.closePath();c.fill();
    for(const s of [-1,1]){
     c.beginPath();c.moveTo(3*s,-7);c.lineTo(s*25,6);c.lineTo(19*s,-22);c.stroke();
     c.beginPath();c.moveTo(s*6,35);c.lineTo(s*(i%2?18:10),53);c.lineTo(6*s,70);c.stroke()
    }
    r(-10,8,20,3,'#e1ba7c');r(-18,30,37,3,'#e1ba7c');c.restore()
   }
   return c
  },night)
 }
 function plate(i){return [i%4*256+1,17+Math.floor(i/4)*98,254,96]}
 function pane(i){return [1+256*(i%4),217,254,138]}
 const icons={
  'Cooke Town':'bungalow','Frazer Town':'coffee','Trinity Circle':'metro','Koramangala 5th Block':'market',
  'Salt Lake Stadium':'stadium','Salt Lake Sector V':'office','Broadway':'block','Lake Town Clock Tower':'clock',
  'Karunamoyee':'metro','City Centre Salt Lake':'block','Baguiati':'relief','Gariahat':'market',
  'Shobhabazar':'heritage','Girish Park':'heritage','Burrabazar':'market','Howrah Station':'clock',
  'Electronic City':'office','Silk Board':'metro','KR Puram':'metro','Manyata Tech Park':'office',
  'KIA Terminal 2':'terminal','AIIMS':'metro','IIT Delhi':'metro','Munirka':'arcade','Ashram':'arcade'
 };
 const occasions={pujo:'pandal',baraat:'wedding',lights:'lights',market:'market',office:'office',coffee:'coffee',terminal:'terminal'};
 function schedule(g){
  const route=g.route,festival=g.daily?.festive||g.localFestival||(g.daily?.eventId==='puja'?'pujo':'');
  const existing=plans.get(route);
  if(existing&&existing.path===g.path&&existing.festival===festival)return existing;
  const city=route.city,L=route.length,slots=[],cells=new Map();
  const info={slots,cells,festival,path:g.path};plans.set(route,info);
  if(!legends[city]||!route.marks||!route.stops||!g.path?.elev)return info;
  const near=z=>Math.abs(g.path.elev[Math.floor(z)]||0);
  function theme(z){
   const marks=route.marks;
   let i=0;while(i+1<marks.length&&z>(marks[i]+marks[i+1])*.5)i++;
   return g.path.landscape?.[i]?.theme||route.theme
  }
  function put(kind,z,side){
   if(z<11||z>L-27)return;
   if(side<0&&theme(z)==='lake')side=1;
   if(kind==='metro'&&slots.some(s=>s.kind==='metro'&&Math.abs(s.z-z)<360))return;
   if(kind==='tram'&&(z<61||z>L-61||side>0))return;
   // Keep all kiosks away from ramps, bridge decks and depressed tunnels.
   if(kind!=='metro'&&(near(z)>.22||near(z+6)>.22||near(z-6)>.22))return;
   if(kind==='metro'&&(near(z)>.4||route.deck==='double'||route.id==='bridge'))return;
   if(kind==='tram'&&Array.from({length:13},(_,i)=>near(z-60+i*10)).some(v=>v>.22))return;
   const r=kind==='tram'?62:kind==='stadium'?19:kind==='metro'?5:kind==='market'||kind==='coffee'?4:10;
   if(slots.some(a=>Math.abs(a.z-z)<a.r+r+5&&(side===a.side||!side||!a.side)))return;
   // Cross above an existing lengthwise tech-corridor viaduct. Its roof
   // and guard walls sit at 11.48 m, above an ordinary street crossing.
   const high=kind==='metro'&&!route.urban&&theme(z)==='tech'&&z%740<403;
   const slot={kind,z,side,r,high};slots.push(slot);
   for(let i=Math.floor((z-r-12)/32);i<=Math.floor((z+r+12)/32);i++){
    if(!cells.has(i))cells.set(i,[]);
    cells.get(i).push(slot)
   }
  }
  const n=route.marks.length,del=city==='Delhi',kol=city==='Kolkata';
  const tram=route.id==='kol-north'||route.id==='kol-howrah';
  if(tram)for(let i=0;i<n;i++){
   if(/Central Avenue|Esplanade|Girish Park|Bowbazar|Burrabazar|Allen Kitchen|B.B.D. Bagh/.test(route.stops[i]))
     put('tram',route.marks[i]+(i===n-1?-105:95),-1)
  }
  for(let i=0;i<n;i++){
   const name=route.stops[i],kind=icons[name],m=route.marks[i];
   let side=i%2?1:-1;
   if(kind==='stadium'||kind==='office'||kind==='relief')side=1;
   if(kind==='bungalow')side=-1;
   if(kind){
    const z=m+(i===n-1?-82:i===0?54:35);
    put(kind,z,kind==='metro'?0:side)
   }
   if(i===n-1)continue;
   const length=route.marks[i+1]-m;
   if(festival&&length>=118)put(occasions[festival]||'lights',m+Math.min(109,Math.round(length*.58)),1);
   if((route.id==='east'&&i===0||del&&i%3===0||route.id==='kol-newtown'&&i===0)&&length>155)
     put('metro',m+120,0);
   if(near(m+62)<.2&&kind!=='metro'&&length>135&&route.theme!=='country'&&route.theme!=='airport')
    put(i%2?'market':'coffee',m+62,-side);
   if(route.deck||route.theme==='country')continue;
   const mix=kol?(route.id==='kol-saltlake'?['block','coffee','market']:['heritage','market','coffee']):
    del?['arcade','market','coffee']:['coffee','market','office','villa'];
   const spacing=route.longDrive?410:199;
   for(let z=m+165,k=i;z<m+length-55;z+=spacing,k++){
    const kind=mix[k%mix.length];
    put(kind,z,route.id==='hosur'||route.id==='east'?-1:k%2?-1:1)
   }
  }
  slots.sort((a,b)=>a.z-b.z);
  return info
 }
 function reserve(g,o){
  if(!o.art||o.landmark||o.banner||o.restaurant||o.streetUser||o.opposing||o.rival||o.type||!o.x||!Number.isFinite(o.z))return false;
  const slots=schedule(g).cells.get(Math.floor(o.z/32));
  if(!slots)return false;
  const side=Math.sign(o.x),edge=Math.abs(o.x)-g.half;
  for(const s of slots){
   if(s.side&&s.side!==side||Math.abs(s.z-o.z)>s.r+Math.min(11,(o.w||2)*.45))continue;
   if(s.kind==='tram'){if(edge<5.5)return true;continue}
   if(s.kind==='metro'){if(edge<5)return true;continue}
   if(edge>1.2&&edge<=(s.r<=4?5.1:17))return true
  }
  return false
 }
 function build(T,city,night,kind,half){
  const mat=atlas(T,city,night),{box,pole,quad,build}=cityScape.batch(T,mat);
  const kol=city==='Kolkata',del=city==='Delhi';
  const wall=night?0x494e63:0xe0caab,slate=night?0x1e2438:0x45576a,ink=night?0x101928:0x292f3a;
  const steel=night?0x626273:0xa4a5a2,brick=night?0x743f3b:0xb95941,trim=night?0x9c978d:0xf0ead3;
  const gold=0xffbd53,cool=0xaff4ff,lit=night?0xffdc8a:0xb5d6e8;
  const sign=(i,x,y,z,w,h)=>box(x,y,z,w,h,.13,white,plate(i));
  function person(x,y,z,tint,height=1.63){
   pole([x,y,z],[x,y+height*.5,z],.135,.105,ink,5);
   pole([x,y+height*.35,z],[x,y+height*.83,z],.15,.21,tint,6,true);
   pole([x,y+height*.82,z],[x,y+height*.96,z],.12,.136,0x925440,6,true);
   pole([x,y+height*.94,z],[x,y+height,z],.146,.097,ink,6,true)
  }
  function canopy(x,y,z,r){
   for(let i=0;i<10;i++){
    const point=k=>[x+Math.cos(k*pi/5)*r,y-.42,z+Math.sin(k*pi/5)*r],tip=[x,y,z];
    quad(point(i+1),point(i),tip,tip,i%2?trim:0xe74931)
   }
   pole([x,0,z],[x,y,z],.046,.036,steel,5,true)
  }
  function shop(){
   const tea=kind==='coffee',red=tea?0x05716b:0xb83024;
   box(0,-.15,-.5,3.65,2.92,1.8,slate);
   box(0,.8,.45,3.46,1.6,.1,white,pane(0));
   for(const s of [-1,1]){
    box(1.79*s,0,.54,.14,2.76,.28,trim);
    box(1.4*s,2.31,.86,.45,.065,.2,lit)
   }
   box(0,2.41,.51,4.25,.22,1.56,red);
   sign(tea?1:0,0,2.58,1.2,3.96,1.19);
   box(0,.08,1.21,3.8,.85,.66,red);
   box(0,.93,1.21,4,.096,.8,steel);
   person(-.38,.13,.83,0xecd46c);person(1.91,.12,1.68,0x4793b6,1.77);
   if(tea){
    for(const x of [-1.41,-.91])pole([x,1,x+2.68],[x,1.58,x+2.68],.2,.185,trim,8,true);
    for(let j=0;j<6;j++)pole([.09+j*.21,1,1.39],[.09+j*.21,1.16,1.39],.048,.079,brick,5,true);
    box(-2,.15,2.21,1.65,.41,.58,0x764732)
   }else{
    canopy(-1.98,2.79,1.38,1.42);
    for(let i=0;i<5;i++)pole([i*.65-1.37,1.01,1.39],[i*.65-1.37,1.37,1.39],.29,.095,[gold,0xc73e20,0xe7c474,0xab6e2d,0x9ab844][i],7,true)
   }
  }
  function home(){
   const green=night?0x15413b:0x276647,heritage=kind==='heritage',villa=kind==='bungalow'||kind==='villa';
   const levels=villa?2:heritage?3:4;
   const body=heritage?(night?0x705445:0xebc57e):villa?wall:night?0x664e47:0xd7a275;
   box(0,-.87,-1,10.2,levels*3+.87,5.5,body);
   for(let j=0;j<levels;j++){
    const y=j*3;
    box(0,y+2.8,-1,10.84,.25,6.41,trim);
    for(let k=-1;k<=1;k++){
     const x=3.34*k,pale=heritage?green:slate;
     box(x,y+.38,1.78,2.24,2.22,.16,pale);
     box(x,y+.58,1.88,1.94,1.88,.12,white,pane(j+1+k));
     if(heritage)for(const s of [-1,1]){
      box(x+s*.86,y+.42,1.99,.52,2,.21,green);
      for(let q=0;q<5;q++)box(x+s*.86,y+.57+q*.34,2.13,.49,.07,.06,0x42937a)
     }
     if(!villa&&j===0)continue;
     box(x,y+.09,2.28,3.26,.17,1.29,trim);box(x,y+1.02,2.85,3.26,.077,.08,pale);
     for(let q=-2;q<=2;q++)box(x+q*.707,y+.26,2.85,.064,.76,.065,pale)
    }
   }
   if(villa){
    for(const s of [-1,1]){
     const a=[-5.6,6,3.14*s],b=[5.6,6,3.14*s],c=[5.6,8.17,0],d=[-5.6,8.17,0];
     quad(...(s===1?[a,b,c,d]:[b,a,d,c]),brick);
     const end=[s*5.1,8.17,0];
     quad([s*5.1,6,3.14*s],[s*5.1,6,-3.14*s],end,end,wall);
     for(let i=-4;i<=4;i++)pole([i*1.2,6.06,3.13*s],[i*1.2,8.2,0],.047,.043,0x773729,4)
    }
    if(kind==='bungalow')sign(2,-2.72,.51,3.1,3.55,1.04)
   }else{
    pole([2,levels*3,-1],[2,levels*3+1.81,-1],1.15,1.15,ink,10,true);
    sign(heritage?1:3,0,1.39,2.06,5.4,1.23)
   }
  }
  function portico(){
   const red=del?brick:steel,pier=kind==='arcade',h=pier?8:6;
   box(0,-.83,-1.57,13,h+1.06,2.79,slate);
   for(let j=0;j<4;j++)box(3*j-4.5,.22,-.14,2.88,h-.42,.11,white,pane(j));
   for(let j=-2;j<=2;j++){
    const x=j*3.39;
    box(x,-.6,1,.55,h+.5,.64,red);
    box(x,-.46,1,.94,1.5,.94,red);box(x,h-1.66,1,.76,.27,.84,trim);
    if(pier&&j<2)for(let k=0;k<9;k++){
     const p=t=>[x+1.695-1.695*Math.cos(pi*t/9),h-2.02+1.58*Math.sin(pi*t/9),1];
     pole(p(k),p(k+1),.24,.24,red,4)
    }
   }
   box(0,h-.52,0,15,.48,4.8,red);box(0,h,.11,15.38,.16,4.93,trim);
   sign(kind==='terminal'?6:4,0,h-1.12,2.55,7.91,1.68);
   for(const s of [-1,1])box(s*5,h-.6,2.43,2,.14,.16,lit);
   box(-4,.26,2,3,1.9,1.5,wall);box(-4,1.17,2,3.1,1.04,1.57,white,pane(2));
   box(-4,2.21,2,3.2,.13,1.7,slate);person(-2,.14,2.22,0x578cce)
  }
  function stadium(){
   // Floodlit oval and the cantilevered outer lip of the canopy.
   for(let i=0;i<32;i++){
    const p=(k,r,h)=>[Math.cos(k*pi/16)*r*1.48,h,Math.sin(k*pi/16)*r];
    const span=(a,b,y,t,col,tex)=>quad(p(i+1,a,y),p(i,a,y),p(i,b,t),p(i+1,b,t),col,tex);
    span(8.2,9.9,-.8,6.6,i%2?slate:steel);
    span(9.92,10,6.6,9.1,white,pane(i));
    span(11,11,9.1,10.05,night?lit:trim);
    span(11,7,10.05,10.6,trim);
    span(9.9,11,9.1,9.1,steel);
    if(i%2===0)pole(p(i,8.7,0),p(i,11.1,9.6),.22,.22,trim,5)
   }
   for(const s of [-1,1]){
    box(8*s,0,-4,.24,21,.24,steel);box(8*s,20,-4,4.8,2,.3,slate);
    for(let row=0;row<2;row++)for(let i=-2;i<=2;i++)box(8*s+i*.92,20.17+row*.93,-3.78,.79,.65,.18,night?0xf9ffff:trim)
   }
   sign(3,0,2,10.5,6.2,1.77)
  }
  function clock(){
   box(0,-1,0,4.1,13,4.1,brick);
   for(const y of [1,6,10.5,12,16])box(0,y,0,4.65,.33,4.65,trim);
   for(const s of [-1,1])box(s*1.34,2,2.09,.34,9,.09,trim);
   box(0,12.3,0,4,3.7,4,slate);
   for(const x of [-1,1])pole([x*1.97,12,2],[x*1.97,16,2],.15,.15,trim,5);
   pole([0,14.23,2],[0,14.23,2.2],1.53,1.53,lit,24,true);
   for(let i=0;i<12;i++){
    const a=i*pi/6;box(1.26*Math.cos(a),14.19+1.26*Math.sin(a),2.25,.12,.13,.08,ink)
   }
   pole([0,14.23,2.28],[.84,14.78,2.28],.082,.059,ink,5);
   pole([0,14.23,2.28],[-.68,14.57,2.28],.086,.081,ink,5);
   pole([0,16.32,0],[0,21,0],3.02,.25,slate,4,true)
  }
  function celebration(){
   const wedding=kind==='wedding';
   box(0,-.67,0,11,1,.99,brick);
   for(let k=-2;k<=2;k++){
    const x=2*k,h=6-Math.abs(k)*1.24;
    if(!wedding){
     pole([x,.26,0],[x,h,0],1.36,.68,k%2?gold:brick,8,true);
     pole([x,h,0],[x,h+2.17,0],1.36,.055,0xc54128,8,true);
     pole([x,h+1.88,0],[x,h+2.49,0],.18,.18,gold,8,true)
    }
    for(let n=0;n<7;n++)box(x-1+n*.29,4.43+.79*Math.cos(n*pi/3),1.1,.159,.16,.16,n%2?gold:cool);
    box(x,.2,1,.08,5.4,.08,steel);
    if(wedding)canopy(x,3.4,1.62,.87);
    person(x,.12,1.85,[0xfda538,0xffffff,0xdf343a,0x11aaac,0xfcca87][k+2]);
    if(wedding)pole([x,1.04,2.02],[x,1.04,2.38],.29,.31,trim,8,true)
   }
   box(0,5.46,1,10.3,.18,.23,gold);sign(7,0,3.08,1.26,6.4,1.24)
  }
  function rail(){
   if(kind==='metro'||kind==='upper'){
    const extra=kind==='upper'?5.7:0;
    box(0,6.8,0,182,.81,4.67,steel);box(0,7.49,0,182,.31,4.83,trim);
    box(0,7.78,0,182,.11,2.8,slate);
    for(const s of [-1,1]){
     for(const x of [s*(half+2.14),s*32,s*58,s*82]){
      box(x,-1.8-extra,0,1.42,8.22+extra,2.02,steel);box(x,5.81,0,2.22,.99,3.03,steel);box(x,6.51,0,4.14,.3,4.1,trim)
     }
     box(0,7.88,s*.7,182,.11,.14,steel);
     for(let i=0;i<6;i++)box(s*(i*4+2),6.99,2.35,1.8,.22,.06,lit)
    }
    sign(5,0,6.64,2.53,5.9,1.38);
    return
   }
   const tram=kind==='tram',color=tram?0x248876:kol?0x2474b0:del?0xbe3436:0xa355c7;
   for(let j=0;j<(tram?1:3);j++){
    const x=tram?0:(j-1)*12.84,w=tram?10.2:12.54;
    box(x,.31,0,w,.37,2.06,ink);
    box(x,.6,0,w,2.68,2.48,tram?0xffcc79:trim);
    box(x,.66,0,w+.04,.33,2.52,color);
    box(x,2.96,0,w+.04,.22,2.52,color);
    box(x,3.26,0,w-.25,.13,2.47,steel);
    box(x,3.36,0,3.95,.29,1.71,slate);
    for(let k=-2;k<=2;k++)box(x+k*w*.19,1.5,0,w*.173,1.34,2.51,white,pane(k+2));
    for(const s of [-1,1]){
     box(x+s*(w*.5-.19),1.38,0,.5,1.49,2.19,ink);
     box(x+s*(w*.5+.04),.93,0,.16,.19,1.72,lit);
     box(x+s*w*.31,.01,0,1.75,.48,2.24,ink)
    }
    if(tram){
     sign(6,0,.78,1.31,3.1,.74);
     pole([0,3.55,0],[-2.66,4.58,0],.037,.036,ink,4)
    }
   }
  }
  if(kind==='metro'||kind==='upper'||kind==='train'||kind==='tram')rail();
  else if(kind==='bungalow'||kind==='villa'||kind==='heritage'||kind==='block')home();
  else if(kind==='coffee'||kind==='market')shop();
  else if(kind==='office'||kind==='terminal'||kind==='arcade')portico();
  else if(kind==='relief'){
   box(0,-.51,0,15,4,2.5,wall);box(0,3.49,0,15.6,.18,2.8,trim);
   box(0,.35,1.26,14.7,2.3,.16,white,[4,362,1016,146]);
   sign(2,3,3.21,1.12,5.4,1.29)
  }else if(kind==='stadium')stadium();
  else if(kind==='clock')clock();
  else celebration();
  const root=build();root.name='City · '+kind;root.castShadow=kind==='train'||kind==='tram'||kind==='metro'||kind==='upper';
  return {root}
 }
 // One rigid draw for both rails and the tram's contact wire. Samples are
 // fixed in path space. Apply the same frame transform as the road surface.
 function track(T,g,z){
  const {quad,pole,build}=cityScape.batch(T,new T.MeshBasicMaterial({vertexColors:true}));
  const x=-g.half-2.37;
  const p=(d,dx,h)=>[g.path.x[d]+x+dx,g.path.y[d]+h,-d];
  for(let i=z-60;i<z+60;i+=3){
   for(const s of [-.74,.74])quad(p(i,s-.081,.185),p(i,s+.081,.185),p(i+3,s+.081,.185),p(i+3,s-.081,.185),0x41404a);
   pole(p(i,0,4.58),p(i+3,0,4.58),.027,.026,0x25262b,4);
   if((i-z)%15===0){
    pole(p(i,-1.55,0),p(i,-1.55,4.77),.087,.061,0x38333b,5);
    pole(p(i,-1.55,4.59),p(i,0,4.59),.046,.046,0x38333b,4)
   }
  }
  const root=build();root.matrixAutoUpdate=false;root.name='City · tram rails';root.castShadow=false;
  return {root}
 }
 function draw(T,g,get,pos,far){
  const {slots}=schedule(g);
  const model=kind=>get('local54/'+kind,()=>build(T,g.route.city,!!g.night,kind,g.half)).root;
  for(const o of slots){
   const {kind,z,r,side}=o,m=z-g.dist;
   if(m-r>far)break;
   if(m+r<(g.photo?-115:-14))continue;
   if(kind==='tram'){
    if(!pos.basis)continue;
    const rails=get('local54/track/'+z,()=>track(T,g,z)).root;
    const {d,dir,slope,X,Y}=pos.basis;
    rails.matrix.set(1,0,dir,dir*d-X,0,1,slope,slope*d-Y,0,0,1,d,0,0,0,1);
    rails.matrixWorldNeedsUpdate=true;
    const t=z+53*Math.sin(g.time*.139+z*.013);
    const p=pos(t,-g.half-2.37,.18),tram=model('tram');
    tram.position.set(p.x,p.y,p.z);tram.rotation.set(0,p.yaw+pi/2,p.slope,'YZX');
    continue
   }
   const gap=kind==='stadium'?18.45:kind==='relief'?7.2:r<=4?4.99:9.05;
   const p=pos(z,side*(g.half+gap),o.high?5.7:0),root=model(o.high?'upper':kind);
   root.position.set(p.x,p.y,p.z);
   root.rotation.set(0,p.yaw-side*(kind==='stadium'?.86:r<=4?.6:1.08),0);
   if(kind==='metro'){
    const train=model('train');
    train.position.copy(root.position);train.rotation.copy(root.rotation);
    const phase=z<135?-35:z*.23;
    train.translateY(7.99);train.translateX((g.time*12.4+phase+68)%136-68)
   }
  }
 }
 return {draw,reserve,schedule}
})();
