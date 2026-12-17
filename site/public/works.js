'use strict';
// Paint once per lighting palette. Block positions and the visible traffic
// control line use the same metres as the simulated roadworks.
const worksItems=(()=>{
 let cache;
 function workshop(night){
  let c;
  const ink='#161b21',yellow='#ffbb17',pale='#fff2c5',amber='#e67716';
  function box(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function path(p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
  function line(col,width,...p){path(p);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  function poly(col,...p){path(p);c.closePath();c.fillStyle=col;c.fill()}
  function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=col;c.fill()}
  function word(t,x,y,size,width,col){
   c.fillStyle=col;c.font='900 '+size+'px Cond,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,width)
  }
  function gleam(x,y){
   if(night){
    const g=c.createRadialGradient(x,y,2,x,y,36);
    g.addColorStop(0,'#ffb713ea');g.addColorStop(1,'#ff7d0e00');box(x-36,y-36,72,72,g)
   }
   oval(x,y,7,7,'#ff9e0b');oval(x,y,4,4,'#fffcbb')
  }
  function tile(w,h,paint,tint=true){
   return makeTile(w,h,s=>{
    c=s;c.lineJoin='round';paint();
    if(night&&tint){c.globalCompositeOperation='source-atop';box(0,0,w,h,'#07152a61')}
   })
  }
  const loader=tile(632,417,()=>{
   function wheel(x,y,r){
    oval(x,y,r,r,'#101219');oval(x,y,r*.84,r*.84,'#282b2e');
    c.save();c.translate(x,y);
    for(let j=0;j<23;j++){c.rotate(Math.PI*2/23);box(-5,-r-2,10,11,'#303238')}
    c.restore();
    oval(x,y,.61*r,.61*r,'#101119');oval(x,y,r*.54,r*.54,yellow);
    oval(x,y,.42*r,.42*r,'#bc7119');oval(x,y,.34*r,.34*r,'#e89a13');
    for(let k=0;k<6;k++)oval(x+.245*r*Math.cos(k*1.047),y+.245*r*Math.sin(k*1.047),3,3,ink);
    oval(x,y,.15*r,.15*r,'#633e1d')
   }
   // Raised rear digging arm, pinned hydraulic ram and hanging steel bucket.
   line(ink,22,183,308,110,64,41,225);
   poly('#bc6c15',158,303,76,67,110,31,139,58,182,235,206,272,187,310);
   poly(yellow,168,278,88,68,112,40,132,61,180,257);
   line('#53514b',11,156,129,181,229);line('#cbc7b7',5,130,50,161,152);
   poly(yellow,109,43,123,57,49,232,26,226,72,68);
   line('#c3c4b8',5,60,72,18,192);line('#4f4a42',9,30,158,15,219);
   for(const [x,y] of [[108,55],[43,214],[177,267]]){oval(x,y,9,9,ink);oval(x,y,5,5,'#c1bba7')}
   poly(ink,3,221,52,214,68,261,105,285,19,279,7,262);
   poly('#555456',11,228,49,222,52,248,84,278,24,270);
   c.save();c.translate(136,156);c.rotate(1.30);box(-43,-14,86,28,ink);word('JCB',0,0,30,72,pale);c.restore();
   // Cab, sloping windscreen, steps, counterweight and engine grille.
   poly(ink,199,244,210,104,344,104,392,252);
   poly(ramp(c,220,110,290,245,['#b3d8dd','#547789','#182734']),211,235,221,117,338,117,378,238);
   poly('#b9dce13f',215,175,226,117,303,117,222,208);
   box(272,114,9,127,ink);box(202,97,154,15,ink);box(196,91,164,9,yellow);
   box(230,70,17,21,'#d97312');box(222,87,33,4,ink);gleam(238,76);
   line(ink,9,365,166,389,133,403,132);box(399,126,13,36,ink);
   box(410,156,11,85,ink);box(407,144,17,35,'#46494c');
   box(158,244,245,88,'#373431');box(295,304,78,40,ink);
   for(let j=0;j<3;j++)box(302,316+j*12,67,4,'#b8ac92');
   poly(yellow,149,268,190,228,350,230,480,247,505,283,469,311,297,297,252,257);
   line(ink,11,151,279,202,241,256,243,297,285);
   box(293,243,104,45,ink);word('JCB',345,266,48,87,'#fff9db');
   for(let j=0;j<6;j++)box(439+j*7,253,4,26,ink);
   line(ink,13,373,306,566,349);line('#bcb9ab',6,451,323,562,345);
   line('#c47411',35,402,252,477,293,545,379);
   line(yellow,22,400,247,476,287,554,373);
   poly(ink,517,326,542,303,580,374,627,402,521,402,505,380);
   poly('#524f4a',519,333,539,316,574,377,606,392,531,392,515,377);
   wheel(221,341,72);wheel(429,360,53);
   box(477,239,21,12,ink);box(481,241,15,8,'#fffbe0');
   line('#e4a027',13,175,301,137,389);box(112,386,44,10,ink)
  });
  const pillar=tile(270,490,()=>{
   const concrete=ramp(c,85,0,184,0,['#757776','#c8c3b8','#9b978f','#686966']);
   for(let i=0;i<15;i++){const x=74+i*9;box(x,8+i%3*8,4,134,'#6c3f2f')}
   for(let y=40;y<117;y+=16)box(71,y,136,4,'#744635');
   poly(concrete,76,490,76,235,33,184,33,108,237,108,237,184,194,235,194,490);
   box(44,135,181,5,'#55545380');
   for(let y=215;y<490;y+=52){
    box(77,y,117,2,'#63666b91');
    for(let x=87;x<194;x+=42)oval(x,y+6,2,2,'#545458')
   }
   for(const x of [10,226]){
    for(let y=94;y<491;y+=78){
     line('#90432d',4,x,y,x+32,y+78);line('#a66c40',4,x+32,y,x,y+78);
     box(x,y,32,4,'#613726')
    }
    box(x,67,5,427,'#a65a3c');box(x+30,67,5,427,'#854329')
   }
   for(const y of [65,91,180])box(5,y,261,y===91?11:4,'#c96c29');
   box(4,177,263,11,'#723a26');box(0,173,270,4,'#efbe76')
  });
  const board=tile(378,263,()=>{
   for(const x of [25,340]){box(x,29,12,234,'#3d4146');box(x-17,248,46,15,ink)}
   box(4,21,370,166,ink);box(9,26,360,156,'#ffad18');box(19,98,340,73,ink);
   word('FLYOVER WORK',189,61,57,324,ink);word('SLOW',189,134,73,227,pale);
   gleam(31,17);gleam(346,17)
  },false);
  // Illuminated arrow board faces away from the work shoulder. Both
  // frames retain the full outline, so no phase obscures the direction.
  const arrow=lit=>tile(310,225,()=>{
   for(const x of [34,263]){box(x,91,14,134,ink);box(x-18,209,50,16,amber)}
   box(3,8,304,148,yellow);box(9,14,292,136,ink);
   for(let i=0;i<3;i++){
     const x=38+i*81;
     line(i===lit?pale:yellow,19,x,34,x+49,82,x,129)
   }
   gleam(15,10);gleam(295,10)
  },false);
  const barricade=tile(290,163,()=>{
   for(const x of [20,250]){box(x,28,15,132,ink);box(x-13,148,41,14,'#302f32')}
   box(4,22,282,98,'#282732');box(9,27,272,88,'#ffc124');
   for(let i=0;i<5;i++){
    const x=16+i*51;poly(ink,x,31,x+24,31,x+48,70,x+24,111,x,111,x+23,70)
   }
   gleam(23,18);gleam(260,18)
  },false);
  const cone=tile(84,143,()=>{
   box(0,127,84,16,ink);poly('#ff5818',5,129,36,5,48,5,79,129);
   poly('#f9f5df',27,42,57,42,62,64,22,64);poly('#fff8db',16,87,68,87,73,108,11,108);
   poly('#5c260938',48,6,79,129,53,129)
  },false);
  const burger=tile(640,497,()=>{
   for(const x of [112,511]){box(x,253,23,244,ink);box(x,253,6,244,'#565658')}
   box(3,6,634,294,ink);box(10,12,620,280,'#fbdd9f');box(16,18,608,268,'#9f2a18');
   word('BURGER',436,102,95,305,'#fff2ce');word('KING',436,192,106,261,'#fff2ce');
   box(306,249,260,5,'#ef9a36');
   oval(151,223,112,26,'#d07726');box(39,202,224,25,'#f2a435');
   oval(151,195,121,30,'#4a2013');oval(151,183,121,21,'#762819');
   poly('#fec930',36,166,271,161,193,205,121,169,56,183);
   for(let i=0;i<9;i++)oval(47+i*26,156+(i%2)*6,24,13,'#77a127');
   oval(151,137,121,19,'#e34f1d');
   c.beginPath();c.ellipse(151,121,118,82,0,Math.PI,Math.PI*2);c.fillStyle=ramp(c,0,39,0,121,['#ffbf53','#de7721']);c.fill();
   for(let j=0;j<17;j++)oval(91+j*73%133,60+j*41%45,4,2,'#ffe09b')
  },false);
  return {night,loader,pillar,board,barricade,cone,burger,arrow0:arrow(0),arrow1:arrow(1),arrow2:arrow(2)}
 }
 return function worksItems(g,near,far,items){
  const R=g.half;
  function add(key,z,x,w,flip=false){
   if(z<=near||z>=far)return;
   if(!cache||cache.night!==g.night)cache=workshop(g.night);
   let art=cache[key];
   if(flip){
    const k=key+'Back';
    if(!cache[k])cache[k]=makeTile(art.width,art.height,c=>{c.translate(art.width,0);c.scale(-1,1);c.drawImage(art,0,0)});
    art=cache[k]
   }
   items.push({art,z,x,w,road:true})
  }
  for(const {start,end,side} of g.works||[]){
   const detour=g.trafficFlow?.casual&&g.route.lanes>1;
   if(end+5<=near||start-(detour?63:24)>=far)continue;
   if(detour){
    const frame=typeof rushFeel!=='undefined'&&rushFeel.calm()?1:Math.floor((g.time||0)*3)%3;
    for(const z of [start-63,start-7])add('arrow'+frame,z,side*(R+1.81),3.48,side>0);
    // Mark a gradual taper without introducing collision objects.
    for(let i=5;i>=1;i--)add('cone',start-6*i,side*(R-.84+.14*i),.53)
   }
   add('board',start-24,side*(R+2.1),4.55);
   for(let z=start+6;z<end;z+=31)add('pillar',z,side*(R+5.1),5.8);
   add('loader',start+26,side*(R+3.39),7);
   add('loader',end-8,side*(R+3.51),6.8);
   for(let z=start;z<end;z+=6){
    const inset=detour?.28+.56*Math.min(1,(end-z)/21):.58;
    add('cone',z,side*(R-inset),.53)
   }
   for(const z of [start+1,start+43,end])add('barricade',z,side*(R+.9),2.54,side>0)
  }
  if(!g.route.urban&&g.route.theme!=='local'&&g.route.group!==4){
   const first=280,period=2350;
   for(let z=first+Math.max(0,Math.ceil((near-first)/period))*period;z<far&&z<g.route.length;z+=period){
    const work=g.works?.find(area=>z>=area.start-75&&z<area.end+32);
    const side=work?-work.side:g.route.deck==='elevated'?1:-1;
    add('burger',z,side*(R+5.36),9.8)
   }
  }
 }
})();
