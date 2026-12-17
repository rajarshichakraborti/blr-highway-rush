// Painted at 2x once when the race loads. Each sprite's origin is top left.
function makeTraffic() {
  const cars = {};
  let g;
  function start(name,h) {
    const c=cars[name]=document.createElement('canvas');
    c.width=800; c.height=2*h;
    g=c.getContext('2d');
    g.scale(2,2);
    g.lineJoin='round'; g.lineCap='round';
  }
  function gradient(x,y,w,h,stops) {
    const fill=g.createLinearGradient(x,y,x+w,y+h);
    stops.forEach((s,i)=>fill.addColorStop(Array.isArray(s)?s[0]:i/(stops.length-1),Array.isArray(s)?s[1]:s));
    return fill;
  }
  const v=(y,h,...s)=>gradient(0,y,0,h,s);
  const u=(x,w,...s)=>gradient(x,0,w,0,s);
  const metal=()=>u(0,400,'#263444',[.08,'#c4cdce'],[.18,'#6b8291'],'#e6eee9',[.86,'#80929b'],[.965,'#e9c39c'],'#4c4245');
  const contour=()=>u(0,400,'#08101bcd',[.07,'#111e2c4b'],[.17,'#132b3c00'],[.73,'#ffffff00'],[.92,'#ffd08a3c'],'#241932a3');
  function draw(p,fill,edge,w) {
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(edge){g.strokeStyle=edge;g.lineWidth=w||1;g.stroke(p);}
  }
  const path=(d,...args)=>draw(new Path2D(d),...args);
  const line=(d,color,w=1)=>path(d,null,color,w);
  function box(x,y,w,h,r,...args) {
    const p=new Path2D(); p.roundRect(x,y,w,h,r);draw(p,...args);
  }
  function dot(x,y,r,...args) {
    const p=new Path2D();p.arc(x,y,r,0,2*Math.PI);draw(p,...args);
  }
  function word(t,x,y,size,c,w=350,bold=900) {
    g.font=bold+' '+size+'px Arial, sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(t,x,y,w);
  }
  function pair(fn) {
    fn();g.save();g.translate(400,0);g.scale(-1,1);fn();g.restore();
  }
  function clip(d,fn){g.save();g.clip(new Path2D(d));fn();g.restore();}
  function glass(d,y,h) {
    path(d,v(y,h,'#a8bdc5','#526378','#1d2b3d','#0a1826','#19273a'),'#0b1119',6);
    clip(d,()=>{
      path('M0 '+y+' h160 l-94 '+h+' H0Z M180 '+y+' h24 l-90 '+h+' H88Z','#cadaee12');
      path('M330 '+y+' h170 v'+h+' H230Z',v(y,h,'#ffe4b695','#ffab642a','#cb8c5e00'));
      box(0,y,400,3,0,'#fff8d492');
    });
  }
  // Paint the interior under the reflected sky. Cache the details in the
  // sprite, including the subtle, seeded grit thrown up by the rear tyres.
  function passenger(x,y,r,coat){
    box(x-r*.47,y+r*.42,.94*r,1.26*r,1,'#111a23');
    g.save();g.translate(x,y);g.scale(r,r);
    path('M-.97 .07C-.98 -.79 -.59 -1.07 .14 -1.08C.78 -1.04 .96 -.47 .88 -.14L1.02 .06L.94 .42L.8 .43Q.68 .97 .34 1.07L-.36 1.04L-.8 .49L-.92 .51L-1 .23Z','#0a111a');
    g.restore();
    g.save();g.translate(x,y);g.scale(r,r);
    path('M-1.89 4V2.2Q-1.85 1.74 -1.22 1.51L-.51 1.17Q-.12 1.42 .51 1.14L1.44 1.53Q1.85 1.71 1.92 2.45V4Z',coat);
    g.restore();
    line('M'+(x-r*.83)+' '+(y-r*.44)+'q'+(r*.53)+' '+(-r*.88)+' '+(r*1.27)+' '+(-r*.37),'#ffffff21',1.8)
  }
  function grit(y,h){
    g.save();g.globalCompositeOperation='source-atop';
    box(0,y,400,h,0,v(y,h,'#94683a00','#ad78441a','#d5ad8144'));
    let n=569;const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
    for(let i=0;i<370;i++){
      const px=rand()*400,py=y+h*(1-rand()**2);
      g.fillStyle=rand()>.46?'#59442d44':'#e5cea953';
      g.fillRect(px,py,.7+rand()*2.3,.4+rand()**4*3.6)
    }
    g.restore()
  }
  function tire(x,y,w,h) {
    box(x,y,w,h,8,u(x,w,'#242738','#070810','#131726','#0a0b10','#292937'),'#04070b',2);
    for(let i=1;i<5;i++)box(x+w*i/5,y+2,1.8,h-4,1,'#050509');
    for(let i=9;i<h-4;i+=8)line('M'+(x+3)+' '+(i+y)+' l'+(w/2-3)+' -5 l'+(w/2-3)+' 5','#00020967',2);
  }
  function base(x,y,w,h) {
    box(x+15,y+1,370-x*2,h*.66,15,'#0a0d14');
    box(x+10,y+h*.53,380-2*x,h*.16,4,v(y+h*.53,h*.16,'#2f3542','#080913'));
    pair(()=>tire(x,y,w,h));
  }
  function plate(x,y,w,t) {
    const h=.23*w;
    box(x-2,y-2,w+4,h+4,3,'#12151d','#858a88');
    box(x,y,w,h,2,v(y,h,'#d79413','#ffeb6d','#f7b722'));
    box(x+1,y+1,w*.055,h-2,1,'#254786');
    word(t,x+w*.527,y+.765*h,.74*h,'#191720',w*.87);
  }
  function lamp(x,y,w,h,paint='#ff1032'){
    box(x,y,w,h,Math.min(w,h)*.24,v(y,h,'#a61b2c',paint,'#ff3b35','#a00423'),'#330c1c',2);
    box(x+2,y+2,w-4,h*.18,1,'#ffddb98c');
    box(x+3,y+h*.47,w-6,h*.25,1,'#ff9a63');
  }
  const steel='#283342', black='#0b111a', white='#f2f5f4', gold='#ffd243';

  // Bengaluru green and yellow auto rickshaw
  start('auto',500);
  base(21,395,50,104);
  pair(()=>{
    box(11,352,65,68,26,'#243441',black,4);
    line('M16 410Q18 357 49 356','#606e74',4);
  });
  const canopy='M12 287 Q0 262 1 240 L7 63 Q10 18 43 13Q200 -11 357 13 Q390 18 393 63L399 240Q400 262 388 287Z';
  path(canopy,u(1,398,'#714216',[.06,'#e99c02'],[.18,'#ffbf03'],'#facc09',[.88,'#ffc819'],[.96,'#ffed89'],'#b27006'),steel,2);
  clip(canopy,()=>{
    box(0,0,400,247,0,v(0,247,'#fff4b3ab','#ffc20b00','#eba30b00','#ff8b0011','#ab510855'));
    pair(()=>{
      line('M58 11 Q41 40 41 87 L41 144 Q36 205 51 264','#7543097a',2);
      line('M62 11 Q45 40 45 87 L45 144 Q40 205 55 264','#ffe89795',2);
      path('M15 252L38 185L24 249L33 254L47 205L43 264Z','#9e490830');
    });
    line('M11 56 Q180 35 389 56','#bc710e',3);
    line('M11 53 Q180 32 389 53','#ffe278',3);
  });
  box(75,77,250,117,39,'#ca7803','#ffde83',3);
  glass('M117 87H283Q314 87 314 117V153Q314 182 283 182H117Q86 182 86 153V117Q86 87 117 87Z',87,95);
  clip('M117 87H283Q314 87 314 117V153Q314 182 283 182H117Q86 182 86 153V117Q86 87 117 87Z',()=>{
    path('M99 109L173 115L177 163H108Z M302 106L220 114L219 168H286Z',v(102,66,'#688b91','#b8b597','#524132'));
    line('M98 94L139 175M303 95L267 177M102 113H299','#131b1b',6);
    passenger(202,134,19,'#55473a');
    passenger(126,156,20,'#1b242e');
    path('M86 85H314V176L276 172L251 158L155 152L86 165Z',v(87,88,'#9daeb896','#34435a66','#13212c35'))
  });
  // Reflective strips along the hood and yellow commercial number panel.
  pair(()=>{
    path('M32 209H121L132 224H40Z','#de291f','#a94b14',2);
    line('M43 212H119','#ff847a',3);
  });
  box(156,203,88,32,5,'#fdd038','#7e4807',2);
  word('KA 05',200,227,22,black,76);
  box(19,249,362,177,27,u(20,360,'#064e44',[.1,'#009d65'],[.23,'#00a85f'],'#00a158',[.87,'#039656'],[.96,'#21b368'],'#075034'),black,3);
  box(7,245,386,19,7,v(245,19,'#8e5613','#463112','#1e1816','#0a100c'));
  for(let x=27;x<390;x+=25)dot(x,254,2.7,'#988671');
  box(76,279,248,122,12,v(280,120,'#0dbe70','#009852','#008a51','#007b50'),'#00523e',3);
  for(let j=0;j<4;j++) {
    const y=306+j*10;
    box(106,y,188,6,3,'#004235','#2ec478',1.5);
    box(106,y,188,3,1,'#00292a');
  }
  word('B A J A J',200,298,15,'#f8ffff');
  plate(136,357,128,'KA 05 R 2841');
  pair(()=>{
    box(29,297,37,91,12,black,'#858d84',2);
    lamp(34,301,27,29,'#ff8714');lamp(34,335,27,31);
    box(34,370,27,12,4,'#d2d1c5');
    box(85,410,18,28,3,steel,black,2);
  });
  box(25,413,350,18,8,v(413,18,'#0d1017','#444e57','#080b10','#0f0e10'),black,3);
  box(63,435,274,7,3,metal(),'#16171b',1.5);

  line('M85 252L84 205M320 249L321 201','#422e2240',2);
  grit(330,109);
  // Bengaluru BMTC. Keep the blue roof, waistband and large fleet lettering
  // visible at a distance so it reads differently from the yellow school coach.
  // Shared structure and lamps, distinct local paint, fleet markings and plates.
  for(const del of [false,true]){
  start(del?'delbus':'bus',485);
  base(46,404,52,80);
  box(2,2,396,445,31,del?v(2,445,'#ffd7b9','#e7342f','#862120','#a11d20'):v(2,445,'#499cff',[.08,'#1161d7'],[.46,'#0043b3'],[.59,'#1a7bf1'],[.85,'#0647ca'],'#022866'),steel,3);
  box(2,5,396,441,28,contour());
  line('M32 10Q200 4 368 10',del?'#ffcdad':'#86c2ff',4);
  box(17,19,366,222,19,'#0a1c33','#00276d',4);
  glass('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',75,152);
  box(93,27,214,37,3,'#110f12','#445260',2);
  word('CITY SERVICE',200,54,25,'#ffb838',192);
  for(let x=96;x<306;x+=4)box(x,30,1,31,0,'#15160955');
  for(let y=201;y<228;y+=10)box(33,y,334,4,1,'#02090e88');
  pair(()=>{
    lamp(22,26,37,14);
    line('M32 69L367 69','#4e6471',1);
    path('M30 82L146 119V157L30 191Z',v(83,108,'#9bb6c6','#596976','#9d9475'));
    line('M33 109L150 132 M67 90V185M112 101V177','#101c26',5);
    line('M78 221V81M107 79L158 118','#d1cb9b',3);
    line('M127 123V203','#4f5251',3);
    line('M82 100H49V185','#263442',5);
    box(45,167,80,40,10,'#152435');
    line('M47 175Q49 167 58 167H108','#42505e',2);

  });
  clip('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',()=>{
  path('M94 75H306L247 124H154Z',v(75,49,'#203040','#38414a','#262a31'));
  path('M121 75L161 110H167L143 75Z M263 75L229 110H235L282 75Z','#f8f4bb96');
  box(154,121,92,25,2,'#8494a2');
  passenger(232,143,12,'#2a3946');passenger(174,145,13,'#192537');
  passenger(99,156,23,'#383842');passenger(264,161,19,'#463a38');passenger(325,174,19,'#101a26');
  box(31,191,338,9,1,'#0d1520');
  line('M31 192H369','#9bacb54a',2);
  path('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',v(75,151,'#a4b8ce8a','#4b648668','#18203526','#08101a5a'));
  path('M32 75H164L69 213H32Z M208 75H244L173 222H143Z','#b2d8f826');
  line('M34 76H366','#fff4bfcc',2);
  });
  box(3,247,394,161,1,del?v(247,161,'#f75943','#d43130','#bd2526','#7c141a'):v(247,161,'#267df5','#0956e5','#0746cf','#03318a'));
  path('M3 252Q125 278 197 261T397 253V265Q280 255 197 273T3 264Z','#f4faff');
  box(3,248,394,160,0,contour());
  box(63,289,274,117,6,del?v(289,117,'#c42325','#9d1920','#71121a'):v(289,117,'#1464ec','#0348cc','#023599'),'#05286e',2);
  line('M70 292H330','#4b9aff',2);
  word(del?'DTC':'BMTC',200,343,48,'#ffffff',195);
  pair(()=>{
    box(75,315,15,3,1,metal());
    line('M11 283H389 M7 405H393','#012358',1.1);
    for(let y=0;y<3;y++)box(105,295+y*4,93,2.1,1,'#0f306a');
    box(21,274,56,5,1,'#f1f7ff94');
    box(27,49,28,7,3,'#d78b26');
    box(40,447,73,31,2,'#121318a1');
    line('M15 88V242 M17 266V293','#91c6ff63',2)
  });
  word(del?'DL 1P     •     1046':'KA 57     •     1046',200,284,11,'#e0eaff',96);
  box(243,401,33,4,1,steel);

  for(let y=360;y<400;y+=7)box(79,y,242,4,1,'#001d54','#4688ee',.8);
  box(2,410,396,35,10,v(410,35,'#3279ef','#063988','#03286e','#0f1625'),black,2);
  plate(147,414,106,del?'DL 1P C 1046':'KA 57 F 1046');
  pair(()=>{
    box(16,297,35,103,14,'#151925','#67788c',2);
    lamp(21,303,25,21,'#ff8a00');lamp(21,328,25,32);
    box(21,365,25,13,3,'#d5e0d9');lamp(21,383,25,11);
    box(23,419,95,10,2,'#dd3236',black,2);
    dot(75,328,3,metal());
  });

  grit(346,99);
  }
  // Kolkata blue-and-yellow city bus, with fictional destination boards.
  start('kolbus',485);
  base(46,404,52,80);
  box(2,2,396,445,31,v(2,445,'#ffdf81',[.08,'#d4a23a'],[.46,'#c59b38'],[.59,'#edc054'],[.85,'#d1a844'],'#765822'),steel,3);
  box(2,5,396,441,28,contour());
  line('M32 10Q200 4 368 10','#fff0b2',4);
  box(17,19,366,222,19,'#0a1c33','#00276d',4);
  glass('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',75,152);
  box(93,27,214,37,3,'#110f12','#445260',2);
  word('KOLKATA',200,54,25,'#ffb838',192);
  for(let x=96;x<306;x+=4)box(x,30,1,31,0,'#15160955');
  for(let y=201;y<228;y+=10)box(33,y,334,4,1,'#02090e88');
  pair(()=>{
    lamp(22,26,37,14);
    line('M32 69L367 69','#4e6471',1);
    path('M30 82L146 119V157L30 191Z',v(83,108,'#9bb6c6','#596976','#9d9475'));
    line('M33 109L150 132 M67 90V185M112 101V177','#101c26',5);
    line('M78 221V81M107 79L158 118','#d1cb9b',3);
    line('M127 123V203','#4f5251',3);
    line('M82 100H49V185','#263442',5);
    box(45,167,80,40,10,'#152435');
    line('M47 175Q49 167 58 167H108','#42505e',2);

  });
  clip('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',()=>{
  path('M94 75H306L247 124H154Z',v(75,49,'#203040','#38414a','#262a31'));
  path('M121 75L161 110H167L143 75Z M263 75L229 110H235L282 75Z','#f8f4bb96');
  box(154,121,92,25,2,'#8494a2');
  passenger(232,143,12,'#2a3946');passenger(174,145,13,'#192537');
  passenger(99,156,23,'#383842');passenger(264,161,19,'#463a38');passenger(325,174,19,'#101a26');
  box(31,191,338,9,1,'#0d1520');
  line('M31 192H369','#9bacb54a',2);
  path('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',v(75,151,'#a4b8ce8a','#4b648668','#18203526','#08101a5a'));
  path('M32 75H164L69 213H32Z M208 75H244L173 222H143Z','#b2d8f826');
  line('M34 76H366','#fff4bfcc',2);
  });
  box(3,247,394,161,1,v(247,161,'#2b6fa4','#1f5f98','#245b8b','#1d385b'));
  path('M3 252Q125 278 197 261T397 253V265Q280 255 197 273T3 264Z','#edc34b');
  box(3,248,394,160,0,contour());
  box(63,289,274,117,6,v(289,117,'#245e94','#194a78','#173a61'),'#05286e',2);
  line('M70 292H330','#7fa2c5',2);
  word('KOLKATA',200,343,33,'#ffffff',195);
  pair(()=>{
    box(75,315,15,3,1,metal());
    line('M11 283H389 M7 405H393','#012358',1.1);
    for(let y=0;y<3;y++)box(105,295+y*4,93,2.1,1,'#0f306a');
    box(21,274,56,5,1,'#f1f7ff94');
    box(27,49,28,7,3,'#d78b26');
    box(40,447,73,31,2,'#121318a1');
    line('M15 88V242 M17 266V293','#91c6ff63',2)
  });
  word('WB 04     •     1046',200,284,11,'#e0eaff',96);
  box(243,401,33,4,1,steel);

  for(let y=360;y<400;y+=7)box(79,y,242,4,1,'#001d54','#4688ee',.8);
  box(2,410,396,35,10,v(410,35,'#d3a547','#af7d23','#7a5119','#0f1625'),black,2);
  plate(147,414,106,'WB 04 F 1046');
  pair(()=>{
    box(16,297,35,103,14,'#151925','#67788c',2);
    lamp(21,303,25,21,'#ff8a00');lamp(21,328,25,32);
    box(21,365,25,13,3,'#d5e0d9');lamp(21,383,25,11);
    box(23,419,95,10,2,'#dd3236',black,2);
    dot(75,328,3,metal());
  });

  grit(346,99);
  // Local school coach with a split rear door, warning lamps and safety grille.
  start('school',508);
  base(40,428,55,79);
  const enamel=v(0,461,'#fff193',[.1,'#ffbd14'],[.35,'#ffdc28'],[.73,'#ffca07'],'#d57800');
  box(2,3,396,460,32,enamel,'#392913',4);
  box(3,6,394,452,31,contour());
  line('M34 11Q202 5 366 11','#fff9cd',5);
  box(71,20,258,53,6,'#ffe055','#372713',3);
  word('SCHOOL BUS',200,59,36,black,242);
  box(3,88,394,162,0,'#171e29');
  box(2,268,396,14,1,black);
  box(2,379,396,15,1,black);
  box(86,78,228,340,8,enamel,'#503713',3);
  pair(()=>{
    box(11,26,53,35,11,'#18171a','#775337',2);
    dot(26,43,11,'#ff322b','#470d14',3);
    dot(49,43,10,'#ff9c00','#713c13',2);
    line('M21 40L28 37M45 40L51 38','#fff4c6',3);
    glass('M14 105Q14 97 24 97H77V241H14Z',97,144);
    glass('M95 96Q95 89 104 89H196V241H95Z',89,152);
    box(18,184,52,47,8,'#101f32aa');
    box(102,177,72,48,10,'#101f32aa');
    for(let y=129;y<=222;y+=29){
      box(12,y,68,5,1,'#080e16');
      box(94,y,102,5,1,'#080e16');
      line('M96 '+y+'h98M14 '+y+'h62','#8d98a2',1);
    }
    for(let y=136;y<391;y+=200)box(76,y,19,32,3,steel,black,2);
    box(16,303,36,116,10,steel,black,3);
    lamp(21,310,26,25,'#ff901a');lamp(21,340,26,34);
    box(21,379,26,11,3,white);
    lamp(21,395,26,17);
    box(54,292,9,120,1,'#c62e1c');
  });
  box(109,250,182,23,1,'#932014');
  word('EMERGENCY EXIT',200,268,17,white,169);
  path('M155 280L213 374H98Z','#fff5d4','#be1d19',7);
  // School crossing pictogram.
  dot(150,313,7,black);dot(171,328,6,black);
  line('M149 325L143 343L130 358M143 343L154 348L156 363M135 332L149 325L163 341M171 338L168 349L163 362M168 349L180 362M161 341L172 338L181 345',black,6);
  box(231,292,62,18,6,'#362d22',black,2);
  box(237,295,51,6,2,metal());
  word('STOP',260,343,22,'#962012',82);
  word('FOR CHILDREN',261,362,13,black,87);
  box(96,389,208,11,2,'#d32c14');
  box(3,425,394,36,11,v(425,36,'#5a5b61','#1c232c','#11151e'),black,3);
  pair(()=>box(21,435,92,9,2,'#f3422a',black,2));
  plate(141,429,118,'KA 01 S 0261');

  // Decorated goods carrier
  start('truck',550);
  base(15,416,85,133);
  pair(()=>tire(54,417,39,132));
  dot(200,484,24,steel,black,4);
  path('M8 91 L17 37 L37 12 L108 4 L219 1 L363 10 L383 37L392 88L389 232H11Z',v(0,210,'#94a39c',[.19,'#344055'],'#202736','#3e4746','#0a111c'),black,2);
  pair(()=>{
    for(let i=0;i<5;i++)path('M'+(17+i*40)+' 27l13 34l-12 155h-15l11 -120Z','#0c111751');
    for(let i=0;i<3;i++)line('M'+(42+i*63)+' 16l-19 170','#adb6ae95',3);
    line('M13 44 L104 222L159 2','#d8b88f',2.5);
    line('M12 145L114 15L163 220','#c7a787',2.5);
  });
  box(4,155,392,268,5,'#84291a',black,3);
  for(let y=160;y<409;y+=30)box(8,y,384,29,1,v(y,29,'#ef8839','#bb4723','#b8481c','#ac3717','#872412'),'#562419',1);
  box(5,165,390,250,2,contour());
  box(32,181,336,78,2,'#0f6266','#fdbe2e',6);
  word('ALL   INDIA   PERMIT',200,232,32,'#ffeebc',297);
  pair(()=>{
    box(6,140,22,288,2,'#235561',black,2);
    box(10,142,4,282,1,gold);
    box(22,142,3,282,1,'#86b686');
    for(let y=164;y<413;y+=28)dot(18,y,4,'#dde5dd');
    for(let x=43;x<155;x+=32){
      path('M'+x+' 269l13 10l-13 10l-13 -10Z',gold);
      dot(x,279,4,'#184865');
    }
    box(35,354,96,11,1,'#fffceb');
    box(35,366,96,10,1,'#cd191c');
    for(let y=201;y<393;y+=165)box(5,y,36,11,2,'#5d4740',black,2);
    box(72,386,35,24,2,steel,black,2);
    box(83,373,12,36,3,metal(),black,2);
  });
  for(const [x,w,t] of [[98,108,'HORN'],[200,56,'OK'],[303,114,'PLEASE']]) {
    word(t,x+2,343,42,'#4c1518',w);word(t,x,339,42,x===200?gold:white,w);
  }
  box(6,417,388,49,6,'#182125',black,2);
  plate(141,428,118,'KA 01 T 1473');
  pair(()=>{
    lamp(11,425,43,28);lamp(58,425,28,28,'#ff7e13');
    box(28,459,119,43,4,'#12191c',black,3);
    dot(87,477,12,'#e59122'); dot(87,477,6,'#9c2818');
  });
  box(19,497,362,16,3,'#94331a',black,2);
  for(let x=21;x<378;x+=45)box(x,499,23,12,1,'#f8e2c8');

  function mirrors() {
    pair(()=>{
      path('M42 0Q20 -8 8 -3Q-3 2 3 16Q10 23 46 24L57 28V12Z',v(-4,31,'#e9eee9','#777f8a','#2d3d48','#1c242e'),black,2);
      line('M5 12L34 14','#fff2ca',3);
    });
  }
  function emblem(x,y) {
    g.save();g.translate(x,y);g.scale(.6,.6);
    path('M0 -15L17 -7L11 -2L-4 -9L18 5L0 15L-17 7L-11 2L4 9L-18 -5Z',v(-15,30,'#818b95','#ffffff','#5e6a76','#faffff'),steel,1.5);
    g.restore();
  }
  // Sedan taxi
  start('cab',292);
  base(31,218,42,73);
  g.save();g.translate(0,83);mirrors();g.restore();
  const body='M28 241Q15 231 21 185L23 143Q24 126 48 91L80 27Q89 10 110 8 Q200 -3 290 8Q311 10 320 27L352 91Q376 126 377 143L379 185Q385 231 372 241L337 254H63Z';
  path(body,v(1,255,'#fae7c6',[.1,'#fffffa'],[.4,'#d4e1ef'],[.49,'#fcf6e5'],[.56,'#a4b6c5'],[.71,'#d2d8db'],[.79,'#faf7e9'],[.94,'#acb7bc'],'#536675'),steel,2);
  path(body,contour());
  glass('M62 99L98 34Q103 24 119 24Q200 19 281 24Q297 24 302 34L338 99Q339 106 329 106H71Q61 106 62 99Z',21,88);
  clip('M62 99L98 34H302L338 99Z',()=>{
    path('M101 44L288 44L316 80L86 80Z',v(44,39,'#72929e','#bdc9c5','#76684c'));
    line('M134 35L116 86M258 32L283 93M112 45H294','#141f2b',8);
    box(186,48,28,8,3,'#16202c');
    passenger(248,65,14,'#353238');
    pair(()=>{
      box(92,70,52,31,11,'#202530');
      line('M97 77Q100 71 108 71H137','#526272',1.7)
    });
    path('M62 24H339V106H62Z',v(22,83,'#aabbccbf','#3c4e6188','#10213658','#09152487'));
    path('M99 21H269L194 78L84 94Z','#b8d7ea30');
    for(let y=41;y<102;y+=9)box(50,y,300,.9,0,'#b4846d60');
    pair(()=>box(92,78,62,35,15,'#111b2a'));
    box(169,90,62,11,3,'#571b26');
    box(173,93,54,3,1,'#ff5552');
  });
  box(163,1,74,20,6,v(1,20,'#ffff99','#ffc120'),'#202635',2);
  word('TAXI',200,17,17,black);
  line('M32 128Q200 117 368 128','#919da9',3);
  line('M45 124Q200 114 355 124',white,3);
  pair(()=>{
    line('M62 105L95 127L106 186Q107 195 125 195H200','#59636e',1.6);
    path('M27 133Q50 131 112 144L127 164L57 173Q25 173 26 164Z',v(133,40,'#9f112a','#fa1e37','#c50025','#730f29'),'#531a23',2);
    line('M34 144L104 151L112 160L55 164L39 158','#ff856a',5);
    path('M66 148L104 152L109 159L75 157Z','#ffe4d4');
    line('M91 141L98 168','#460a19',2);
    lamp(40,223,39,9);
  });
  path('M129 153H271L254 189H146Z',v(153,36,'#627080','#d4d9da'));
  box(128,149,144,6,3,metal(),'#66707c');
  emblem(200,137);
  plate(149,160,102,'KA 03 C 2648');
  path('M24 240L90 235L118 242H282L310 235L376 240L360 259L40 259Z',v(235,24,'#48545c','#152127','#0b0f14'),black,2);
  line('M42 238L88 237L117 244H283L312 237L358 238','#929ba0',2.5);
  box(295,245,40,14,7,'#111b27','#b6bcc2',2);

  pair(()=>{
    line('M37 141L74 144 M41 147L67 151 M54 169L81 165','#ffc4a4ac',1.5);
    line('M54 171L54 176L117 166','#20273075',2);
    line('M26 215Q130 201 199 207','#6d76865c',1.5);
    line('M75 195H90M77 199H90','#414546',1.4);
    dot(93,213,2.8,'#69707a')
  });
  grit(196,59);
  // Kolkata's rounded yellow taxi. The headroom, wide arches and chrome
  // bumper fit the cab's standard footprint and retain the common lamp anchors.
  start('kolcab',292);
  base(33,215,46,76);
  g.save();g.translate(0,76);mirrors();g.restore();
  const shell='M22 219L24 148Q26 119 55 105L74 54Q87 14 136 10Q200 5 264 10Q313 14 326 54L345 105Q374 119 376 148L378 219Q379 253 337 258H63Q21 253 22 219Z';
  path(shell,v(8,250,'#fff1a4','#ffcd35','#ec9c07','#ffd135','#dc870c','#814009'),steel,3);
  path(shell,contour());
  glass('M78 97L98 53Q105 32 132 32Q200 27 268 32Q295 32 302 53L322 97Q327 110 310 110H90Q73 110 78 97Z',33,77);
  passenger(155,72,16,'#374658');passenger(246,75,14,'#6e5741');
  path('M98 57Q106 31 143 33H272L202 79L77 102Z','#dbeefa32');
  box(152,1,96,23,5,'#192435','#ffd550',2);
  word('TAXI',200,19,20,'#ffdf54',78);
  line('M57 111Q200 122 343 111','#fffaca',3);
  path('M63 155Q85 123 149 122H251Q315 123 337 155L325 223Q302 241 98 241L75 223Z',v(122,118,'#ffec87','#eda20b','#ffc026','#e29102'),'#81520d',2);
  pair(()=>{
    path('M24 215Q11 118 61 111Q99 116 86 225Z',v(114,111,'#fff08c','#f2ba18','#de8b03','#944909'),'#87540b',2);
    line('M24 127Q48 113 80 135','#1e466a',9);
    box(37,139,32,72,14,metal(),steel,2);
    lamp(41,144,24,17,'#ff8b11');lamp(41,163,24,26);
    box(42,192,22,12,5,'#e8e9dd');
    box(84,200,26,9,4,'#ac2724',steel,1);
  });
  box(117,149,166,43,6,'#252929',metal(),3);
  plate(137,155,126,'WB 04 D 2876');
  box(166,136,68,6,3,metal(),steel,1);
  word('NO REFUSAL',200,214,15,'#20334b',136);
  box(20,227,360,29,12,v(227,29,'#eeeeda','#9baab2','#233242','#c2c7c0'),steel,2);
  pair(()=>box(79,218,19,44,6,metal(),steel,2));
  grit(205,57);
  // Silver compact van
  start('van',423);
  base(46,347,48,75);
  g.save();g.translate(0,133);mirrors();g.restore();
  const van='M28 352L25 193L45 36Q47 15 71 10Q200 -5 329 10Q353 15 355 36L375 193L372 352Q372 380 350 382H50Q28 380 28 352Z';
  path(van,v(0,382,'#f2f3ef',[.08,'#c1cbd3'],[.45,'#7c8b99'],[.57,'#d6e1e8'],[.6,'#f4ede3'],[.66,'#a7b3c1'],[.85,'#84929d'],[.9,'#7a8794'],'#334150'),steel,2);
  path(van,contour());
  glass('M65 52Q67 37 82 37Q200 31 318 37Q333 37 335 52L350 185Q352 201 335 201H65Q48 201 50 185Z',36,165);
  pair(()=>{
    box(99,132,72,55,14,'#09141faf');
    line('M57 17Q46 22 45 44L28 207M63 205V330Q63 344 76 344H200','#374552',2);
    box(30,217,27,118,6,black,steel,2);
    lamp(32,219,23,37,'#ff9209');lamp(32,258,23,39);
    box(32,299,23,17,2,'#c9d5d8');
    lamp(32,318,23,15);
  });
  line('M200 193L113 162M89 153L226 165','#0a1119',6);
  dot(200,193,5,black);
  lamp(163,15,74,12);
  emblem(200,223);
  box(112,248,176,63,6,v(248,63,'#49505a','#81909c','#a0a8ad'),'#637079');
  box(110,245,180,13,4,v(245,13,'#394650','#111b28','#0c1116'));
  plate(144,270,112,'KA 02 V 3012');
  word('EECO',89,256,9,steel,33);
  box(24,349,352,39,10,v(349,39,'#495766','#303a46','#17222c','#0f1519'),black,2);
  pair(()=>lamp(43,359,42,12));

  // A city scooter, seen over the rear wheel. With the mirrors included,
  // 400 by 840 drawing units project to 0.86 by 1.81 metres on the road.
  for (const kind of ['bike','swiggy','zomato','zepto','blinkit']) {
  start(kind,840);
  const delivery=kind!=='bike', orange=kind==='swiggy', purple=kind==='zepto', yellow=kind==='blinkit';
  const [dark,baseCoat,light,trim]=yellow
    ? ['#ab6911','#ffd51e','#fff178','#fff8b9']
    : purple
    ? ['#320361','#7816da','#af57ff','#ff5cb6']
    : orange
    ? ['#9a2e03','#ff6109','#ff9940','#ffca87']
    : ['#821223','#e91939','#ff4255','#ffa79f'];
  const rubber='#080c12', denim='#172439', shell='#13202e';
  const alloy=(x,w)=>u(x,w,'#38404a','#99a5ae','#ebebdf','#4a5359','#23282e');
  // Mirror stalks and grips sit in front of the rider, partly behind the arms.
  pair(()=>{
    line('M82 313L66 253L42 227',rubber,10);
    line('M80 307L64 254L43 228','#8e9398',3);
    path('M8 196Q4 199 4 217Q5 239 32 242L60 237Q73 227 65 210Q43 194 8 196Z',rubber,steel,3);
    path('M11 200Q8 224 19 233Q38 240 60 231Q66 219 59 211Q38 201 11 200Z',
      v(199,38,'#e8ebdc','#718496','#34495e','#172536'));
    line('M14 204Q29 204 42 209','#ecfbff',3);
    box(18,295,85,19,8,v(295,19,'#394354',rubber,'#343946'),rubber,3);
    box(18,295,9,19,4,alloy(17,11),rubber,2);
    path('M32 287Q44 276 61 285L82 299L81 331L60 328L37 310L31 304Z',v(282,42,'#55535b','#202631','#0b1016'),rubber,2);
  });
  // Delivery fleet uses battery scooters with compact hub motors and no exhaust.
  tire(166,634,68,204);
  if(delivery){
    pair(()=>{
      path('M172 637L147 623L132 671L141 734L167 761L178 748L164 713Z',
        u(132,38,'#202934','#697682','#222d38','#0b0e16'),rubber,4);
      line('M161 745L149 723L144 692','#98bcc6',3);
      dot(159,738,10,alloy(150,20),rubber,3);
      dot(159,738,4,rubber);
    });
  }else{
  path('M163 656L128 615L99 632L111 730L153 767L179 754Z',
    u(108,67,'#515866','#222a36','#111620'),rubber,5);
  box(117,669,37,67,9,v(670,68,'#58616e','#181f2a','#0c141f'),'#0d1520',4);
  for(let i=0;i<6;i++)line('M120 '+(679+8*i)+'l30 6','#111824',4);
  dot(152,750,10,alloy(142,20),rubber,3);
  dot(152,750,4,rubber);
  line('M257 643L251 736L225 748','#101720',17);
  path('M246 645Q283 620 303 654L298 725Q295 749 261 749Q238 738 240 709Z',
    alloy(240,62),rubber,5);
  box(249,657,45,72,18,u(249,43,'#141a21','#4a4d52','#242c37','#0b0f18'),rubber,3);
  dot(271,693,16,'#0e121a','#989896',4);dot(271,693,12,'#04060b');
  line('M255 649L293 647','#faf7e0',3);
  }
  pair(()=>{
    line('M154 598L147 712',rubber,15);
    for(let i=0;i<8;i++)line('M136 '+(620+i*9)+'l24 4','#85888a',4);
    line('M149 609L139 680','#c6cfcd90',2);
    box(56,624,100,18,7,v(625,17,'#646b70','#151c26','#080c13'),rubber,3);
  });
  // Folded jeans, cuffs and two shoes on the footboard.
  pair(()=>{
    path('M128 382Q74 382 61 434Q49 484 68 564L69 597L119 602L134 526Q151 457 194 450L200 404Z',
      u(55,91,'#141e31','#43536a','#27374d','#112037','#090f1b'),rubber,4);
    line('M71 422Q57 461 71 502L80 573','#88a1b3',2.5);
    line('M76 449L111 462 M65 493L102 478 M73 534L102 522 M70 549L103 555','#0e1623aa',6);
    line('M70 496L96 484 M73 537L92 531 M74 554L99 559','#708698aa',3);
    path('M70 576L118 568L116 598L67 602Z',denim,rubber,3);
    path('M70 585L110 582L120 609L114 631L50 629Q43 617 57 605Z',
      v(579,50,'#131825','#313746','#10151c'),rubber,4);
    line('M50 622Q82 628 113 624','#dddfd5',7);
    line('M69 603L83 600L99 608','#adb5b9',4);
  });
  // Ocean blue side covers, seat, the rear grab rail and a black mudguard.
  path('M137 539Q158 624 158 706L184 739H216L242 706Q242 624 263 539Z',
    u(142,116,'#1b2533','#444c54','#161c25','#2c3037','#0f1217'),rubber,4);
  path('M111 453Q75 508 113 605Q121 640 159 655H241Q279 640 287 605Q325 508 289 453Z',
    u(95,210,'#091828','#2b6e97','#407fac','#143653','#132538','#1d577c','#569ac3','#151f35'),rubber,5);
  pair(()=>{
    line('M101 520Q96 584 137 632','#72bad7',4);
    path('M107 566Q104 583 118 603L148 620L151 587Z','#09141f');
    path('M135 577L171 595L161 652Q143 625 135 577Z','#0d212d');
  });
  path('M107 427Q108 386 201 388Q292 386 293 427L289 466Q270 492 200 490Q130 492 111 466Z',
    v(396,85,'#444852','#12171d','#292e37','#10131a'),rubber,5);
  line('M111 446Q192 467 289 446','#65727b',3);
  line('M103 484L126 459Q200 473 274 459L297 484',rubber,20);
  line('M103 480L126 456Q200 470 274 456L297 480',metal(),12);
  line('M116 465L127 453Q207 467 274 454','#f3f1df',3);
  box(157,682,86,27,8,black,'#626b79',2);
  lamp(165,687,70,17);
  // Electric and conventional plates. Wraparound lights sit at the same height.
  box(135,579,130,91,7,rubber,'#616975',3);
  box(140,585,120,78,4,delivery?v(585,78,'#008851','#047545','#015037'):v(585,78,'#ced3d7','#fffff9','#eaeee8'));
  box(141,585,10,78,2,'#153b80');
  word('KA 03',206,617,31,delivery?white:black,94);
  word(delivery?(orange?'FD 82':purple?'EV 18':yellow?'EV 62':'FD 47'):'BLR 7',206,653,32,delivery?white:black,96);
  pair(()=>dot(157,624,2.5,'#565356'));
  if(delivery){
    path('M108 496Q198 479 292 496L281 540Q263 571 244 571H156Q131 568 119 540Z',
      v(485,83,'#101925','#3b4654','#0d1927','#152331'),rubber,4);
    pair(()=>{
      path('M96 503L134 503L126 529L101 524Z',v(503,22,'#fff2bb','#ff9b0c','#843c0b'),rubber,3);
      line('M119 527L137 556L153 561',light,5);
    });
    line('M145 519Q200 509 255 519','#950326',30);
    line('M145 519Q200 509 255 519','#ff1239',21);
    line('M145 517Q200 507 255 517','#fff2c7',8);
    path('M198 535L191 549H199L195 562L211 543H203L208 535Z','#8afbe0');
  }else{
  const lens='M108 501Q200 484 292 501L278 545L246 566H154L122 545Z';
  path(lens,v(488,79,'#790b22','#e60621','#ff1434','#70071a'),'#260915',7);
  pair(()=>{
    path('M108 502L137 501L153 552L124 538Z',v(501,50,'#ffc87f','#ff840e','#d02b06'),rubber,2);
    line('M114 509L132 510L141 532','#ffe4b6',4);
  });
  line('M146 510Q200 502 254 510L242 546H158Z','#ff5931',12);
  line('M146 508Q200 500 254 508L242 544H158Z','#ffedbe',5);
  for(let i=0;i<7;i++)dot(164+i*12,526,5,'#ff9774');
  line('M147 569H253','#aeb6b8',5);
  }
  // Riding jacket. The forearms bend in towards the grips.
  pair(()=>{
    path('M126 162Q86 162 71 193L42 278Q41 308 60 334L76 352Q92 360 105 344L132 285L146 198Z',
      delivery?u(41,103,dark,baseCoat,light,baseCoat,dark):u(41,103,'#332016','#af7046','#c29062','#5f3b27','#271815'),rubber,4);
    path('M46 276L65 235L103 249L93 282Z',v(237,46,'#34291e','#53321f','#281d19'));
    line('M61 244L76 252L98 256','#f2ead1',7);
    line('M54 266L81 272 M51 296L85 283 M51 308L71 316','#412b20aa',6);
    line('M80 190Q71 216 67 231 M57 313L71 322','#f1cb96',3);
  });
  path('M151 135Q200 122 249 135L298 167Q312 193 296 245L280 322L293 386Q288 422 259 433Q200 451 141 433Q112 422 107 386L120 322L104 245Q88 193 102 167Z',
    delivery?u(95,210,dark,light,baseCoat,light,dark):u(95,210,'#5a3526','#c69061','#a7724d','#926142','#633b28','#b88557','#77472d'),rubber,4);
  line('M103 213Q197 239 297 213','#432d20',15);
  line('M104 210Q196 236 296 210','#eedbc0',6);
  line('M117 330L202 347L275 325M112 367L189 386L285 365M113 390L218 410L284 387','#533222b0',7);
  line('M120 335L179 346M119 371L165 382M253 402L283 391','#e1ad7d',3);
  path('M112 395Q195 427 288 396L277 428Q193 451 123 428Z',v(395,43,'#281919','#584537','#241d19'),rubber,3);
  if(delivery){
    // Insulated carrier: rolled fabric edges, foil reflectors and two zippers.
    pair(()=>{
      line('M115 163L129 189L130 226',black,21);
      line('M115 163L129 189L130 226','#495261',9);
    });
    box(76,191,248,245,17,u(76,248,dark,baseCoat,light,baseCoat,dark),black,6);
    box(89,208,222,207,12,v(208,207,dark,light,baseCoat,baseCoat,dark),dark,4);
    box(71,185,258,48,13,v(185,48,trim,light,baseCoat,dark),black,5);
    line('M79 221H321',dark,6);
    line('M82 226H318','#292329',4);
    line('M262 219L263 246M269 219L278 242',steel,7);
    line('M262 220L263 241M269 220L277 238',white,2);
    pair(()=>{
      line('M87 240V408',dark,7);
      line('M92 240V404',trim,2);
      box(82,376,48,14,1,'#e8eadd',dark,2);
      box(80,410,50,13,3,steel,black,3);
    });
    box(138,376,124,14,1,'#e8eadd',dark,2);
    // Matte front panel and a reflective chevron below the wordmark.
    box(96,235,208,134,10,v(235,134,baseCoat,baseCoat,dark+'ef'));
    pair(()=>{
      line('M105 245V273',trim,4);
      line('M110 343L133 356H191',purple?'#ff66bd':trim,8);
    });
    if(yellow){
      box(97,261,206,73,6,'#ffdc23');
      g.font='900 69px Arial, sans-serif';
      g.textAlign='right';g.fillStyle='#141918';g.fillText('blink',249,321,146);
      g.textAlign='left';g.fillStyle='#097139';g.fillText('it',250,321,46);
      line('M103 205H297','#14753a',10);
      line('M115 343L135 354H265L285 343','#166132',9);
      pair(()=>box(80,390,13,18,3,'#15422e',dark,2));
    }else if(purple){
      path('M120 253H189L184 262H113Z M201 253H289L284 262H196Z','#ff64b2');
      word('zepto',200,320,76,white,196);
      line('M112 205H288','#ff63b3',12);
      pair(()=>box(80,390,13,18,3,'#fa3b99',dark,2));
    }else if(orange){
      word('SWIGGY',200,321,51,white,196);
      path('M190 242H211L202 254H215L192 274L198 260H184Z','#fff4dd');
    }else{
      g.font='italic 900 62px Arial, sans-serif';g.textAlign='center';
      g.fillStyle=white;g.fillText('zomato',200,320,196);
      line('M182 252H219',trim,9);
    }
  }else{
  // Small charcoal backpack, piping, shoulder straps, reflective pull tabs.
  pair(()=>{
    line('M113 159Q137 173 145 230M139 346L112 361',black,21);
    line('M113 159Q137 173 145 230M139 346L112 361','#445466',9);
  });
  path('M133 201Q146 178 200 179Q254 178 267 201L277 326Q277 369 252 376Q200 389 148 376Q123 369 123 326Z',
    u(122,155,'#111722','#526073','#283447','#172338','#08101b'),rubber,4);
  line('M132 274L141 214Q149 189 200 190Q253 189 259 215L268 274','#8896a1',3);
  box(141,261,118,100,18,v(262,97,'#47586b','#203041','#141f2f'),rubber,4);
  line('M149 285L253 285','#101720',7);
  line('M151 280L250 280','#cdd8d9',3);
  line('M233 285L236 307','#f9ad42',6);
  path('M181 231L200 212L219 231L200 249Z','#8796a4','#132334',3);
  line('M193 228L193 235M207 228L207 235','#17202a',4);
  }
  // The bright, vented full-face shell remains legible at distance.
  box(134,118,132,57,21,v(117,58,'#494951','#151a21','#2a2627'),rubber,4);
  const helmet='M129 78Q126 8 200 4Q274 8 271 78L263 124Q251 154 200 155Q149 154 137 124Z';
  path(helmet,delivery?u(128,144,dark,light,trim,baseCoat,dark):u(128,144,'#30421d','#9dc722','#e4fc51','#b8e625','#657d15'),black,5);
  clip(helmet,()=>{
    pair(()=>{
      path('M138 20L163 11L184 69L157 55L139 71L123 60Z',shell);
      path('M124 70L159 66L200 97L155 84L134 108Z','#0c1822');
      path('M124 94L162 105L200 123V160H137Z',v(94,62,'#4b5968','#0e1521','#151c22'));
      line('M136 90L170 95L190 108','#fafcef',6);
      line('M147 115L181 127',delivery?light:'#9fc838',5);
      line('M147 29Q154 14 173 11','#fff9d9b0',6);
    });
    if(delivery){
      line('M200 4V47',purple?'#ff46a4':yellow?'#167635':white,14);
      line('M144 112Q200 149 256 112',purple?'#ff73c0':yellow?baseCoat:white,6);
    }
    line('M132 135Q200 158 268 135','#000a12',6);
    line('M147 47Q185 16 250 33','#ffffff60',9);
    box(174,63,52,18,7,'#151924',delivery?trim:'#c4d642',2);
    line('M181 70H219','#657278',4);
    box(180,116,40,12,3,'#d2d6da','#050712',2);
    line('M187 122H213','#536775',3);
  });
  }
  return cars;
}

// Destination pairs informed by historical BMTC route directories (not a
// timetable). See github.com/openbangalore/bmtc, data/2014/routes_2014.csv
// and data/misc/bmtc_{big_10,vaayu_vajra}_routes_details_2012.csv.
function localTrafficSprite(art,city,type){
  if(city==='Kolkata'){
    if(type==='cab')return art.kolcab||art.cab;
    if(type==='bus')return art.kolbus||art.bus;
  }
  return city==='Delhi'&&type==='bus'?(art.delbus||art.bus):art[type]
}
function busDestination(r,z){
  const back=r.reverse;
  switch(r.id){
    case 'ring-del':return back?'DHAULA KUAN':'SARAI KALE KHAN';
    case 'outer-del':return back?'MUNIRKA':'MODI MILL';
    case 'kol-howrah':return back?'HOWRAH':'PARK STREET';
    case 'kol-north':return back?'SHOBHABAZAR':'ESPLANADE';
    case 'kol-newtown':return back?'SECTOR V':'NEW TOWN';
    case 'kol-south':return back?'EM BYPASS':'GARIAHAT';
    case 'kol-vip':return back?'ULTADANGA':'HALDIRAM';
    case 'kol-saltlake':return back?'STADIUM':'SECTOR V';
    case 'airport':case 'hebbal':return back?'8   E-CITY':'8   AIRPORT';
    case 'north':return back?'500D  HEBBAL':'500D  SILK BOARD';
    case 'east':return back?'500C  KR PURAM':'500C  SILK BOARD';
    case 'south':case 'west':case 'full':return '500  RING ROAD';
    case 'bridge':return back?'G12  SHANTINAGAR':'G12  HOSKOTE';
    case 'hosur':{
      // The drive begins well outside the Big 10 corridor. Only use G3
      // once the bus is on the Adugodi – Electronic City segment.
      const ix=r.stops.indexOf('Adugodi');
      if(ix<0?r.from>=8:back?z<=r.marks[ix]:z>=r.marks[ix])
        return back?'G3  BRIGADE RD':'G3  E-CITY';
    }
  }
  return 'CITY SERVICE'
}
function busLights(c,g,o,x,y,w){
  c.save();
  c.translate(x,y);
  c.transform(1,0,-(o.lean||0),1,0,0);
  c.scale(w/400,w/400);
  c.translate(-200,-485);
  if(w>45){
    c.fillStyle='#110f12';c.fillRect(82,25,236,41);
    c.font='bold 29px Cond,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffc354';c.fillText(busDestination(g.route,o.z),200,46,224)
  }
  const b=o.boarding,m=o.pullOut;
  const cue=typeof trafficIntent==='function'&&trafficIntent(g,o);
  let direction=0;
  if(b&&b.q-o.q<42)direction=b.left<.65?1:-1;
  else if(o.driver&&o.returnLane!=null&&o.returnLane>o.x+.02)direction=1;
  else if(cue)direction=cue.dir;
  else if(m&&m.elapsed>0)direction=Math.sign((m.elapsed>m.seconds+m.hold?m.home:m.to)-o.x);
  if(direction&&Math.floor(g.time*3)%2===0){
    const left=direction<0?20:354;
    c.fillStyle='#ffa014';c.fillRect(left-4,299,34,29);
    c.fillRect(left-4,43,35,16);
    c.fillStyle='#ffeb9f';c.fillRect(left-1,46,29,10);
    c.fillStyle='#ff901535';c.fillRect(left-9,294,44,39);
    c.fillStyle='#ffed96';c.fillRect(left,304,26,18)
  }
  c.restore()
}

// Near-lane coachwork. Each side projects from the matching rear sprite to
// a point farther along the same road, even on a bend or climbing a flyover.
// Work is proportional to visible vehicles. There are no per-frame textures.
function localTrafficSide(c,g,o,x,y,w,h,project){
 const bus=o.type==='bus',taxi=o.type==='cab',auto=o.type==='auto';
 if(!(bus||taxi||auto)||o.z-g.dist>62||o.opposing)return;
 const dir=x<W/2?1:-1, radius=bus?.478:taxi?.412:.443;
 if(Math.abs(x-W/2)<w*radius)return;
 const length=bus?10.7:taxi?3.98:2.56;
 const nose=project(o.z+length),s=nose.u*widths[o.type]/w;
 const a=x+dir*w*radius,b=nose.x+(o.x+dir*radius*widths[o.type])*nose.u;
 const delta=dir*(b-a);
 if(!(s>0&&s<1.01&&delta>1.2&&delta<w*2.8)||Math.min(a,b)>W||Math.max(a,b)<0)return;
 const height=nose.y-y;
 const t=q=>q/(s+(1-s)*q),scale=r=>1+(s-1)*r;
 function vertex(q,v,init=false){
   const r=t(q),bh=h*v*scale(r),xx=a+(b-a)*r+bh*(o.lean||0),yy=y+height*r-bh;
   if(init)c.moveTo(xx,yy);else c.lineTo(xx,yy)
 }
 function panel(paint,...p){
   c.beginPath();for(let j=0;j<p.length;j+=2)vertex(p[j],p[j+1],!j);
   c.closePath();c.fillStyle=paint;c.fill()
 }
 const band=(color,from,to,low,high)=>panel(color,from,low,to,low,to,high,from,high);
 c.save();
 c.globalAlpha*=Math.min(1,(delta-1.2)/4,(w-18)*.125,(62-o.z+g.dist)/14);
 // The roadway shows through below the sill, except beneath the tyres.
 panel('#10121c63',0,.008,1,.008,1,.077,0,.082);
 // The roof and underbody run across the full width. Their rear ends
 // disappear naturally behind the original rear sprite.
 const shade=g.night,kol=g.route?.city==='Kolkata',del=g.route?.city==='Delhi';
 const across=(p,q,v1,v2,rear,front,color)=>{
   c.fillStyle=color;c.beginPath();
   for(const [depth,high,edge] of [[p,v1,rear],[q,v2,front],[q,v2,1-front],[p,v1,1-rear]]){
     const r=t(depth),taper=scale(r);
     c.lineTo(a+(b-a)*r-dir*w*radius*2*edge*taper+h*high*taper*(o.lean||0),y+height*r-h*high*taper)
   }
   c.closePath();c.fill()
 };
 across(0,.997,.008,.016,.04,.05,'#10131a6a');
 across(0,.99,.104,.10,0,.02,'#141925');
 if(taxi){
   // Draw front-to-back so that a high camera sees the roof over the windscreen.
   across(.765,.975,.59,.524,.015,.055,kol?(shade?'#ad7320':'#e5a521'):shade?'#717f90':'#c2caca');
   across(.579,.765,.898,.59,.034,.02,'#556576');
   across(.25,.59,.921,.898,.007,.028,kol?(shade?'#ba8228':'#ffd849'):shade?'#a1aec7':'#ebece6');
   across(.25,.59,.921,.898,.053,.084,kol?(shade?'#cd9534':'#ffe179'):shade?'#9dacc2':'#f6f6f1');
   across(0,.29,.604,.92,.028,.006,kol?(shade?'#9b6320':'#e2a215'):shade?'#8896ab':'#b3bcca');
   across(.049,.262,.643,.9,.065,.062,shade?'#27374d':'#657789')
 }else if(bus)across(0,.954,.965,.97,.015,.016,kol?(shade?'#96722b':'#e1bc65'):del?(shade?'#b65b51':'#f18673'):(shade?'#254582':'#5186c8'));
 else across(0,.795,.953,.947,.045,.025,g.night?'#b99537':'#f1c34c');
 const trim=shade?'#556483':'#85949b';
 const dark='#101b29', pane=shade?'#232f4b':'#34485b';
 if(bus){
   panel(del?(shade?'#851819':'#cf2926'):shade?'#153975':'#1050a0',0,.092,.986,.092,1,.3,.997,.88,.954,.973,0,.966);
   band('#172235',0,1,.086,.148);
   band(del?'#841519':'#09336c',0,.994,.165,.291);
   band(kol?'#e6bb4a':shade?'#a6bbc9':'#e5e6d7',0,.99,.438,.472);
   band('#101924',0,.989,.49,.895);
   for(let i=0;i<8;i++){
      const q=i*.12+.011,u=q+.109;
      band(pane,q,u,.527,.87);
      band(trim,q,u,.821,.863);
      panel('#b4d4e833',q,.85,u,.87,q+.074,.74,q,.68);
      band(dark,q,u,.73,.75);
      band('#1c2a3a',q+.018,u-.023,.522,.602+(i%3)*.028);
      band('#17202a73',q,u,.317,.325)
   }
   band(kol?'#eec34f':del?'#e44135':'#6ba2cf',0,.954,.94,.966);
   for(const q of [.08,.48,.91])band('#ed9337',q,q+.022,.212,.242)
 }else if(taxi){
   panel(kol?(shade?'#af741b':'#efb115'):shade?'#8693a9':'#c6ccd0',-.02,.158,.977,.158,1,.452,.95,.535,.765,.594,.581,.894,.278,.92,.055,.617,-.01,.587);
   panel(pane,.105,.605,.301,.88,.56,.855,.724,.594);
   panel('#839bb2',.165,.685,.301,.88,.56,.855,.59,.797);
   panel(dark,.38,.606,.421,.871,.45,.868,.417,.596);
   band('#586370',0,.943,.167,.215);
   band(kol?'#16426b':'#73818e',.05,.941,kol?.504:.542,.56);
   band('#ffffffa6',0,.928,.56,.583);
   for(const q of [.22,.46])band('#65707c',q,q+.077,.48,.498);
   band('#394151',.644,.746,.603,.673)
 }else{
   panel('#036449',0,.16,.85,.178,1,.399,.97,.55,0,.55);
   panel('#101e21',0,.51,1,.506,.855,.868,0,.857);
   panel(shade?'#b58929':'#dea52d',0,.49,.235,.509,.303,.842,.91,.852,.794,.952,0,.953);
   band('#17191c',.162,.223,.516,.931);
   band('#7e8880',.734,.756,.512,.884);
   band('#acb4a9',.372,.676,.608,.79);
   band('#394444',.4,.618,.53,.702);
   band('#bc9c38',0,.904,.402,.433)
 }
 // The fore and aft hubs share the front/rear projection, so their lowest
 // points stay on the road surface as the vehicle pulls away from the camera.
 for(const q of (bus?[.223,.78]:taxi?[.19,.802]:[.24])){
   const r=t(q),ry=h*scale(r)*(bus?.145:taxi?.205:.13),rx=delta*(t(q+.05)-t(q-.05))*(bus?.49:taxi?.76:.87);
   if(rx<.8)continue;
   c.save();c.translate(a+(b-a)*r,y+height*r-ry);c.scale(rx,ry);
   c.fillStyle='#101219';c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();
   c.fillStyle=trim;c.beginPath();c.arc(0,0,.59,0,Math.PI*2);c.fill();
   c.fillStyle='#252f3b';c.beginPath();c.arc(0,0,.36,0,Math.PI*2);c.fill();
   if(rx>4){c.rotate(o.z/(bus?.46:.32));c.fillStyle='#b6bbc0';for(let j=0;j<5;j++){c.rotate(Math.PI*.4);c.fillRect(-.067,.112,.134,.371)}}
   c.restore()
 }
 c.restore()
}

// Reflections slide across the glass with travel, not elapsed time. Keep all
// motion signals visible when the player has switched the sound off.
function localTrafficDetail(c,g,o,x,y,w,h,img){
 const bus=o.type==='bus',auto=o.type==='auto',cab=o.type==='cab';
 const cue=typeof trafficIntent==='function'&&trafficIntent(g,o);
 const clock=g.trafficFlow?.time??g.time;
 const hazard=o.incidentUntil>clock||o.cautionUntil>clock;
 if(!(bus||cab||auto||cue||o.special||hazard))return;
 c.save();c.translate(x,y);c.transform(1,0,-(o.lean||0),1,0,0);
 c.scale(w/400,w/400);c.translate(-200,-img.height*200/img.width);
 if(o.special==='ambulance'){
   const pulse=Math.floor(clock*5)%2===0;
   c.fillStyle=pulse?'#5acaff':'#223256';c.fillRect(133,-15,66,17);
   c.fillStyle=pulse?'#532227':'#ff394a';c.fillRect(201,-15,66,17);
   c.fillStyle='#b11830';c.fillRect(83,113,234,33);
   c.fillStyle='white';c.font='900 22px Cond, sans-serif';c.textAlign='center';c.fillText('AMBULANCE',200,138);
 }else if(o.special==='electric'){
   c.fillStyle='#157e99';c.fillRect(124,96,152,32);
   c.fillStyle='white';c.font='bold 20px Cond, sans-serif';c.textAlign='center';c.fillText('E-RICKSHAW',200,119)
 }else if(o.special==='tanker'){
   c.fillStyle='#1874a8';c.fillRect(48,95,304,159);
   c.fillStyle='white';c.font='900 54px Cond, sans-serif';c.textAlign='center';c.fillText('WATER',200,195)
 }
 if(hazard&&Math.floor(clock*3)%2===0){
   const sy=img.height*298/img.width;
   c.fillStyle='#ffb933';c.fillRect(48,sy,33,17);c.fillRect(319,sy,33,17)
 }
 if((bus||auto||cab)&&w>45){
   c.save();c.globalAlpha*=Math.min((w-45)/16,1);
   const a=bus?42:auto?118:108,b=bus?82:auto?98:31;
   const span=400-2*a,phase=.5+.5*Math.sin(o.z*.071+(o.phase||0)+o.x*.19);
   const px=a+(.26+.54*phase)*span,base=b+(bus?122:auto?65:52);
   c.fillStyle=g.night?'#d7def923':'#dbe9ec2a';
   c.beginPath();c.moveTo(px,b);c.lineTo(px+span*.17,b);
   c.lineTo(px-span*.03,base);c.lineTo(px-span*.2,base);c.fill();c.restore()
 }
 if(cab&&o.pickup){
   // Flash only the turn lamp. The brake lamps stay on while boarding.
   const b=o.boarding,kol=g.route?.city==='Kolkata';
   const dir=b&&b.q-o.q<42?(b.left<.65?1:-1):o.returnLane!=null?1:0;
   if(dir&&Math.floor(g.time*3)%2===0){
     const x=200+dir*(kol?147:152);
     c.fillStyle='#ff961650';c.fillRect(x-23,136,46,32);
     c.fillStyle='#ffad22';c.fillRect(x-12,144,24,kol?17:10);
     c.fillStyle='#fff1a7';c.fillRect(x-9,147,18,5)
   }
   if(b&&o.speed<.5){
     c.fillStyle='#ff4d3d';
     if(kol){c.fillRect(41,163,24,26);c.fillRect(335,163,24,26)}
     else{c.fillRect(35,156,30,10);c.fillRect(335,156,30,10);c.fillRect(173,93,54,3)}
   }
 }
 if(cue&&cue.dir&&!cab&&!bus){
   if(o.type==='thar'||o.type==='creta'){
     if(Math.floor(g.time*4)%2===0){
       c.fillStyle='#ffb238';c.fillRect(182+cue.dir*133,164,36,14)
     }
     c.restore();return
   }
   c.translate(200,0);c.scale(cue.dir,1);
   if(!auto&&cue.check>.02){
     // A glimpse of visor as the rider looks towards the new lane.
     c.save();c.globalAlpha*=cue.check;
     c.translate(0,143);c.rotate(.21*cue.check);c.translate(-200,-143);
     c.drawImage(img,244,0,313,300,122,0,156.5,150);
     c.fillStyle='#102233';c.beginPath();c.moveTo(267,28);c.quadraticCurveTo(295,42,285,103);
     c.lineTo(237,111);c.lineTo(224,59);c.closePath();c.fill();
     c.fillStyle='#a0c6de';c.fillRect(230,57,53,7);
     c.restore()
   }
   if(Math.floor(g.time*4)%2===0){
     const ax=auto?152:87,ay=auto?315:515;
     c.fillStyle='#ff9e0954';c.beginPath();c.arc(ax,ay,auto?39:63,0,Math.PI*2);c.fill();
     c.fillStyle='#ffae17';c.fillRect(ax-24,ay-18,48,36);
     c.fillStyle='#fff097';c.fillRect(ax-17,ay-11,34,22)
   }
 }
 c.restore()
}
