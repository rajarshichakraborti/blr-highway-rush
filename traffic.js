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

  // City bus
  start('bus',485);
  base(46,404,52,80);
  box(2,2,396,445,31,v(2,445,'#fcfffc',[.18,'#b7ceda'],[.57,'#e7eff2'],[.6,'#ffffff'],[.78,'#cbd8db'],'#829aae'),steel,3);
  box(2,5,396,441,28,contour());
  box(17,19,366,222,19,'#0a1c33','#818da1',3);
  glass('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',75,152);
  box(93,27,214,37,3,'#110f12','#445260',2);
  word('500D   K R PURAM',200,54,25,'#ffb838',192);
  for(let x=96;x<306;x+=4)box(x,30,1,31,0,'#15160955');
  for(let y=201;y<228;y+=10)box(33,y,334,4,1,'#02090e88');
  pair(()=>{
    lamp(22,26,37,14);
    line('M32 69L367 69','#4e6471',1);
    box(52,155,81,40,11,'#101f32aa');
    box(79,175,31,39,6,'#101e3088');
  });
  path('M2 225Q69 312 201 270T398 254V418H2Z',v(250,170,'#28bfe0','#108fc6','#0b60aa','#134884'));
  path('M2 242Q89 327 226 278T398 264V282Q329 260 221 301 T2 274Z','#e9f5fc');
  path('M2 275Q73 334 228 299T398 281V433H2Z',v(276,150,'#1674ce','#1c65b5','#143985'));
  box(2,248,396,176,0,contour());
  box(64,318,272,93,4,'#1b63ac','#132d54',2);
  word('B M T C',200,348,26,white,140);
  for(let y=359;y<397;y+=7)box(79,y,242,4,1,'#0c315e','#4d90d4',.8);
  box(2,410,396,35,10,v(410,35,'#5e96bd','#20385c','#122242','#0f1625'),black,2);
  plate(147,414,106,'KA 57 F 1046');
  pair(()=>{
    box(16,297,35,103,14,'#151925','#67788c',2);
    lamp(21,303,25,21,'#ff8a00');lamp(21,328,25,32);
    box(21,365,25,13,3,'#d5e0d9');lamp(21,383,25,11);
    box(23,419,95,10,2,'#dd3236',black,2);
    dot(75,328,3,metal());
  });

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
  return cars;
}
