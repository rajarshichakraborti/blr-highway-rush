'use strict';
// Hand-painted city sprites, cached per light palette. All placements are in
// metres relative to the road, so the street scrolls with the driving surface.
const cityArt = (() => {
  let cache;
  function prepare(g){
    const kol=g.route.city==='Kolkata';
    if(!cache||cache.night!==g.night||cache.kol!==kol)cache=paletteFor(g.night,kol);
    const venue=g.mission?.venue;
    g.street={...cache,signs:new Map(),venue:venue?cache.stage(String(venue).toUpperCase(),true):null,
      marquee:venue?cache.marquee(String(venue).toUpperCase()):null};
    if(g.route.id==='hosur'){
      // A selected stretch can start anywhere along Hosur Road, or end
      // before we join it. Use the section's own marks, not the full course.
      const {stops,marks}=g.route;
      const first=stops.indexOf('Koramangala 5th Block');
      const after=['Adugodi','Madiwala','Silk Board','Bommanahalli','Kudlu Gate','Hosa Road','Electronic City'];
      if(after.includes(stops[0])||after.includes(stops.at(-1))){
        g.street.hosur=first>=0&&!g.route.reverse?marks[first]:-Infinity;
        g.street.hosurEnd=first>=0&&g.route.reverse?marks[first]:Infinity;
        if(!cache.opposing){
          cache.opposing=cache.fleet();
          cache.shade=cache.dapple()
        }
        g.street.opposing=cache.opposing;g.street.shade=cache.shade
      }
    }
    art('scooter');art('villa');
  }
  function paletteFor(night,kol=false){
    let c,random;
    const tone=(day,dark)=>night?dark:day;
    function tile(w,h,seed,paint){
      return makeTile(w,h,ctx=>{c=ctx;random=generator(seed);paint()})
    }
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function path(pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])}
    function line(col,w,...pts){path(pts);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    function poly(col,...pts){path(pts);c.fillStyle=col;c.closePath();c.fill()}
    function ellipse(x,y,w,h,fill,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
    function halo(x,y,w,h,col,alpha){
      c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha=alpha;
      const glow=c.createRadialGradient(0,0,.02,0,0,1);
      glow.addColorStop(0,col);glow.addColorStop(1,col+'00');rect(-1,-1,2,2,glow);c.restore()
    }
    function text(label,x,y,size,width,fill='#fff6db',font='Cond,Arial,sans-serif'){
      c.font='700 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=fill;
      c.fillText(label,x,y,width)
    }
    function gradient(y,h,...stops){return ramp(c,0,y,0,y+h,stops)}
    function pot(x,y,size){
      c.save();c.translate(x,y);c.scale(size,size);
      poly('#462c22',-13,-21,13,-21,10,0,-9,0);poly(tone('#bd683e','#8c4231'),-11,-21,4,-21,3,0,-9,0);
      rect(-14,-23,28,5,tone('#d69868','#82523b'));
      for(let i=0;i<22;i++){
        const t=(random()-.5)*2.9,h=7+random()*19;
        ellipse(Math.sin(t)*h,-20-Math.cos(t)*h,1.7+random()*2.5,h,i%3?tone('#476b34','#183730'):tone('#859544','#397354'),t)
      }
      c.restore()
    }
    function ivy(x,y,w){
      for(let i=0;i<w;i+=3){
        const h=5+11*Math.pow(Math.sin(i*.04)+1,2)*random()+random()*10;
        line('#233929',1.3,x+i,y,x+i-3,y+h);
        for(let j=0;j<h;j+=4){
          const u=x+i+random()*7-4,v=y+j;
          ellipse(u,v,2.9,5,random()<.68?tone('#345b31','#173e32'):tone('#749542','#38704b'),(random()-.5)*2.7)
        }
      }
    }
    function cottage(id){
      return tile(460,322,140+id,()=>{
        const wall=['#e8b966','#d89673','#e3dabc'][id],trim='#f3e2c0',dark='#593724';
        const gableX=[138,306,219][id];
        // Tiled hipped roof, porch with cream arches and a small dormer.
        rect(38,99,384,221,gradient(99,203,wall,'#bd8d68',wall));
        rect(50,116,367,108,'#1710174a');
        for(let j=0;j<7;j++){
          const yy=43+j*12,left=87-j*9,right=368+j*10;
          poly('#883927',left,yy,right,yy,right+11,yy+13,left-10,yy+13);
          for(let x=left;x<right;x+=9){
            line(random()>.5?'#b74a2f':'#c05e3e',7,x,yy,x-5,yy+10);
            line('#e28b66',1,x+2,yy,x-3,yy+10)
          }
        }
        rect(22,127,416,8,trim);rect(22,135,416,5,dark);
        poly(wall,gableX-78,141,gableX-78,83,gableX,20,gableX+78,83,gableX+78,141);
        line(dark,13,gableX-91,90,gableX,13,gableX+91,90);
        line(trim,7,gableX-91,91,gableX,15,gableX+91,91);
        ellipse(gableX,83,26,26,trim);ellipse(gableX,83,20,20,'#354043');
        for(let i=-2;i<=2;i++)rect(gableX-14,81+i*6,28,2.5,'#787564');
        for(let i=0;i<4;i++){
          const x=95+i*90;
          c.beginPath();c.arc(x,199,38,Math.PI,Math.PI*2);c.lineTo(x+38,275);c.lineTo(x-38,275);c.closePath();
          c.fillStyle=gradient(165,110,'#231e24','#886450','#453534');c.fill();c.lineWidth=8;c.strokeStyle=trim;c.stroke();
          rect(x-22,194,44,72,dark);rect(x-19,197,38,52,i%2?'#58646b':'#cea273');
          for(let j=0;j<7;j++)rect(x-19,199+7*j,38,1.5,'#332521');
          rect(x-2,194,4,55,'#231718');
          for(const u of [-42,36]){rect(x+u,196,9,79,trim);rect(x+u-3,195,15,6,'#fceacf')}
          if(i%2===0)pot(x+24,263,.76)
        }
        rect(5,257,450,65,gradient(257,66,trim,'#bda789','#8a7968'));
        rect(0,254,460,8,trim);rect(0,262,460,4,'#57452e88');
        for(let x=12;x<452;x+=95){rect(x,239,20,83,wall);rect(x-2,236,24,7,trim)}
        rect(123,241,142,81,'#312623');
        for(let i=0;i<14;i++)rect(127+10*i,244,6,77,'#81503b');
        rect(192,240,5,82,'#1b191e');rect(330,271,54,28,'#653d27');
        text(['19','112','65'][id],357,286,23,45);
        if(night){c.globalCompositeOperation='source-atop';rect(0,0,460,322,'#06162eb0');c.globalCompositeOperation='source-over'}
        for(const x of [95,275]){
          if(night){
            rect(x-19,197,38,52,gradient(197,52,'#ffe4a9','#e99248'));
            for(let j=1;j<4;j++)rect(x-19,197+13*j,38,2,dark);
            rect(x-2,194,4,55,dark);halo(x,218,83,84,'#fac558',.34);
          }
        }
        ivy(34,133,104);ivy(340,130,79);
        for(const x of [118,275]){
          rect(x-5,221,12,16,'#292c29');rect(x-3,224,8,9,'#fff7bc');
          if(night)halo(x,227,37,45,'#ffe9a3',.65)
        }
      })
    }
    function festoon(){
      return tile(560,441,18,()=>{
        for(const x of [6,552]){
          rect(x-3,6,7,435,'#2e343c');rect(x-1,6,1,435,'#817c72');
          rect(x-6,342,12,99,'#21232e');
        }
        for(let n=0;n<2;n++){
          const ypos=t=>12+Math.sin(t*Math.PI)*(n?74:38);
          for(let j=1;j<=26;j++){
            const t=j/26,x=6+546*t,y=ypos(t),color=n?'#ffbe65':'#ffe6a3';
            line('#191920',1.6,x-21,ypos(t-1/26),x,y,x,y+5);
            if(night)halo(x,y+8,17,18,color,.72);
            ellipse(x,y+8,2.8,3.8,night?'#ffffe3':color)
          }
        }
      })
    }
    function stage(title,special=false,variant=0){
      return tile(600,395,45+variant,()=>{
        const neon=special?'#bfff30':variant?'#4ce9fd':'#ff5286',warm=special?'#ffaceb':variant?'#fee795':'#6de2ff';
        const base=tone('#363338','#151325');
        // Layered music venue with warm glazing and a backlit marquee.
        rect(14,81,572,314,base);rect(40,44,520,52,tone('#655550','#292334'));
        for(let x=41;x<555;x+=9)rect(x,46,4,48,'#1e20297a');
        rect(73,17,15,36,'#3a3439');rect(509,17,15,36,'#3a3439');
        rect(60,11,480,40,'#131222');
        text(special?'TONIGHT   •   GUEST LIST':variant?'VINYL   /   LIVE SETS':'LIVE MUSIC   •   ROOFTOP',300,32,25,422,warm);
        for(let x=22;x<580;x+=9)rect(x,83,3,298,tone('#534641','#32243b'));
        for(let j=0;j<8;j++){
          const x=34+j*67;
          rect(x,91,62,113,gradient(91,110,'#532338',night?'#df8054':'#a57759','#2c2532'));
          for(let u=0;u<5;u++){
            rect(x+4+u*12,93,3,111,'#18162349');
            rect(x+5+u*12,97,1,91,'#efc89329')
          }
          line('#1d1821',2,x+31,89,x+31,118);
          poly('#472538',x+21,130,x+41,130,x+35,117,x+27,117);
          ellipse(x+31,130,10,2,'#ffe7ad');halo(x+31,134,30,36,'#ffbc69',.45);
          rect(x+1,143,60,4,'#1e1620');rect(x+47,92,3,112,'#191825')
        }
        rect(8,83,584,8,base);rect(8,84,584,3,warm);rect(13,136,574,8,'#191620');
        for(let x=17;x<583;x+=11)rect(x,137,3,51,'#292032');
        for(let j=0;j<5;j++){
          const x=37+108*j;
          rect(x,228,98,151,gradient(228,150,'#321a2e',j%2?'#462a42':'#aa5b42','#201523'));
          for(let i=0;i<5;i++){
            const y=256+i*21;
            if(j===2)break;
            for(let k=0;k<10;k++){
              const a=x+4+k*9,h=6+Math.floor(random()*12);
              rect(a,y-h,6,h,random()>.5?'#f3bf8155':'#e5858d88');
              rect(a+1,y-h-4,3,6,'#d98a7b9e')
            }
            rect(x,y,98,3,'#392934')
          }
          rect(x,230,98,143,gradient(230,143,'#1c2d4385','#af75af2a','#170b2b62'));
          rect(x+47,230,5,151,'#24182b');rect(x+44,302,3,25,warm);
          if(j===2){rect(x-4,232,4,145,neon);rect(x+99,232,4,145,neon)}
        }
        rect(7,164,586,74,'#090f20');rect(9,169,582,3,neon);rect(9,231,582,2,neon);
        if(night)halo(300,202,265,61,neon,.23);
        c.save();if(night){c.shadowBlur=12;c.shadowColor=neon}
        text(title,300,201,53,442,night?'#fff7df':neon);
        for(const x of [46,548])for(let i=0;i<5;i++){
          const half=[8,15,20,10,6][i];rect(x+(i-2)*6,201-half,3.7,half*2,neon)
        }
        c.restore();rect(7,381,586,14,'#241d27');rect(16,378,568,4,warm);
        for(const x of [22,127,463,571])pot(x,381,1.72);
        ivy(28,85,109);ivy(372,84,194);
        if(night){
          halo(292,345,142,54,warm,.24);
          for(const x of [94,510])halo(x,256,139,166,neon,.14)
        }
      })
    }
    function shelter(){
      return tile(415,234,31,()=>{
        const steel=ramp(c,30,0,355,0,['#444350','#dce0dc','#606671','#788891','#939999','#31333e']);
        rect(20,63,375,156,gradient(63,168,tone('#426a7fd4','#15233bea'),tone('#4d64739b','#4d4b6789')));
        for(const x of [21,90,200,276,387]){
          rect(x,51,8,183,'#353742');rect(x+1,53,3,181,'#949692')
        }
        rect(24,92,249,8,steel);rect(24,143,249,5,steel);
        for(const x of [39,114,189]){
          rect(x,176,64,8,'#8a999e');rect(x+9,183,5,50,steel);rect(x+55,183,5,50,steel)
        }
        rect(283,64,103,152,gradient(64,136,'#176183','#468fa4','#eeac70'));
        ellipse(333,153,31,31,'#ffcd83');
        for(let i=0;i<12;i++)rect(284+i*8,164-random()*21,10,46,'#203754');
        rect(283,189,103,27,'#0f2338');
        text(kol?'CITY':'NAMMA',335,92,24,87);text(kol?'KOL':'BLR',335,118,33,88);text(kol?'KOLKATA':'ಬೆಂಗಳೂರು',335,202,16,88,'white',kol?'Arial':'Kannada,Arial');
        rect(4,4,408,58,'#0d273d');rect(0,1,415,9,steel);rect(1,54,413,6,'#b6b8bd');
        rect(17,16,78,33,'#bc3e2c');text(kol?'KOL':'BMTC',56,33,25,70);
        text('BUS STOP',223,33,37,204,'#fffcef');text(kol?'CITY':'201',367,33,28,47,'#ffc355');
        if(night){rect(21,61,372,5,'#fff5dc');halo(219,67,206,91,'#9ddeff',.35)}
      })
    }
    // Roadside show bill doubles as a 200-metre arrival cue on longer missions.
    function marquee(title){
      return tile(520,342,104,()=>{
        for(const x of [68,440]){
          rect(x,141,13,201,'#232530');rect(x+2,142,3,200,'#646478');
          rect(x-5,301,23,41,'#171924')
        }
        rect(3,3,514,170,'#222932');rect(8,8,504,158,gradient(8,158,'#251535','#1f2044','#0e1a2a'));
        rect(12,12,495,3,'#baef64');rect(12,157,495,3,'#baef64');
        for(let x=23;x<500;x+=8){
          const y=(Math.sin(x*.097)+Math.cos(x*.055))*7+24*random()+17;
          rect(x,123-y,5,y*1.28,'#b3c0ff1f')
        }
        text('NEXT STOP',140,46,27,217,'#bfff30','Body,Arial');
        rect(328,28,148,36,'#bfff30');text('200 m',402,47,31,130,'#172738');
        text(title,260,108,50,454,'#fffaf1');
        if(night)halo(270,94,230,96,'#fa7efd',.13)
      })
    }
    function sign(name){
      return tile(410,365,8,()=>{
        rect(196,100,15,265,'#354047');rect(199,101,5,264,tone('#ded8d1','#7e8490'));
        rect(4,6,402,120,'#131a24');rect(6,5,398,114,'#173c77');
        c.strokeStyle='#e4efee';c.lineWidth=4;c.strokeRect(11,10,388,104);
        const kan=kannada[name]||{'Cooke Town':'ಕುಕ್ ಟೌನ್','Koramangala':'ಕೋರಮಂಗಲ','Frazer Town':'ಫ್ರೇಜರ್ ಟೌನ್','Ulsoor':'ಹಲಸೂರು','Indiranagar':'ಇಂದಿರಾನಗರ','MG Road':'ಎಂ ಜಿ ರಸ್ತೆ'}[name];
        text(kol?'KOLKATA':kan||'BENGALURU',205,38,kan&&!kol?30:25,363,'#c1e0ff',kan&&!kol?'Kannada,Arial':'Body,Arial');
        text(name.toUpperCase(),205,82,50,367,'#ffffff');
        if(night)halo(214,24,245,135,'#86c6ff',.22);
      })
    }
    // Front views for the opposite carriageway. None enter the player's lanes.
    function opposing(truck,colour){
      return tile(300,truck?360:203,17,()=>{
        const dark='#101521',chrome=gradient(128,60,'#e6ecff','#86949e','#20272e');
        function pair(draw){
          draw();c.save();c.translate(300,0);c.scale(-1,1);draw();c.restore()
        }
        const y=truck?300:146;
        pair(()=>{
          rect(39,y+6,truck?46:35,truck?53:49,'#11121a');
          rect(43,y+4,6,truck?50:46,'#292931');
          line(dark,6,40,y-57,13,y-65,13,y-78);
          rect(4,y-85,truck?16:27,truck?32:14,dark)
        });
        if(truck){
          rect(23,1,254,320,'#233945');
          rect(27,3,246,45,gradient(3,45,'#2c4f6b','#101d2e'));
          for(let x=29;x<277;x+=14)rect(x,3,3,45,'#ffffff19');
          rect(18,39,264,276,colour);
          rect(16,38,268,43,'#004a5f');rect(17,39,266,5,'#ffd14e');
          text('GOODS   •   CARRIER',150,61,24,212,'#ffe7a6');
          rect(25,82,250,108,dark);rect(32,91,236,91,gradient(90,92,'#7697aa','#34434a','#07141f'));
          poly('#edf7ff33',33,91,149,91,69,153,33,162);
          rect(145,88,10,96,dark);
          pair(()=>{
            line('#0b101d',3,58,186,87,162,127,158);
            rect(27,210,27,16,'#eb8f26');rect(25,235,32,4,'#eacd7a');
            rect(29,249,27,17,dark)
          });
          rect(17,195,266,5,'#ffe38d');rect(67,206,166,76,dark);
          for(let i=0;i<5;i++)rect(70,210+i*13,160,4,'#83969c');
          rect(123,215,54,18,'#131a25');text('KA',150,224,15,40);
          rect(15,283,270,43,'#202630');rect(19,284,262,5,'#efd482');
          for(let i=0;i<12;i++)poly(i%2?'#c37033':'#1d2934',20+i*21,330,30+i*21,320,51+i*21,320,41+i*21,330)
        }else{
          poly(colour,22,160,26,99,43,78,75,19,97,10,209,10,228,19,255,78,274,99,278,160,263,178,35,178);
          poly(dark,49,80,78,20,98,14,205,14,224,20,251,80);
          poly(gradient(16,60,'#899fae','#485363','#192330'),56,75,83,23,106,18,201,18,218,23,243,75);
          poly('#f7ffff36',60,74,84,23,177,20,100,70);
          poly('#fcfffc55',42,87,258,87,231,96,76,106);
          poly(dark,81,117,219,117,203,143,96,143);
          line('#d0dee1',4,78,118,152,132,222,118);
          poly(dark,34,148,265,148,261,166,40,166);
          pair(()=>{
            poly(dark,25,106,84,118,95,136,31,128);
            poly('#e4f4ff',29,110,80,121,86,128,35,124);
            rect(46,152,22,8,chrome)
          })
        }
        if(night){c.globalCompositeOperation='source-atop';rect(0,0,300,360,'#0910249b');c.globalCompositeOperation='source-over'}
        rect(119,y+4,62,15,truck?'#ffc53c':'#edf1ef');
        text(truck?'KA 01 BLR':'KA 05 BLR',150,y+12,12,51,dark);
        pair(()=>{
          const h=truck?300:121,x=truck?47:54;
          rect(x-14,h-4,29,truck?16:8,night?'#fffedb':'#e8eff6');
          if(night)halo(x,h,48,36,'#ffefb4',.84)
        })
      })
    }
    const fleet=()=>[opposing(false,'#ece4d9'),opposing(false,'#65798b'),opposing(true,'#c75829'),opposing(true,'#197589')];
    function dapple(){
      return tile(512,80,718,()=>{
        halo(256,40,251,39,'#091425',.64);
        for(let i=0;i<400;i++){
          const angle=random()*Math.PI*2,d=Math.sqrt(random());
          ellipse(256+Math.cos(angle)*d*224,40+Math.sin(angle)*d*31,5+random()*24,1+random()*5,'#040e1a13')
        }
        c.globalCompositeOperation='destination-out';
        for(let j=0;j<260;j++)ellipse(random()*512,random()*80,2+random()*4,1.5,'#00000085')
      })
    }
    return {night,kol,cottages:[0,1,2].map(cottage),stage,marquee,venues:[stage('BLUE HOUR'),stage('STEREO',false,1)],string:festoon(),stop:shelter(),sign,fleet,dapple}
  }
  // Props are planted only while building a 120 m world block, on both
  // rendering paths. Reuse the two small food-cart canvases for the city.
  function verge(g,k,list){
    const r=g.route;
    if(typeof scenery==='undefined'||!scenery?.carts||k<0||k%3===2||
       r.theme==='country'||r.theme==='airport'||r.deck==='double'||r.deck==='elevated')return;
    const n=Math.floor(k/3)*2+k%3;
    for(const offset of (k%2?[95,62,34]:[34,62,95])){
      const z=120*k+offset;
      if(z>r.length-52||Math.abs(g.path.elev[z]||0)>.14)continue;
      if(r.marks.some(m=>Math.abs(m-z)<21)||g.path.features.some(f=>z>f.from-5&&z<f.to+5))continue;
      const theme=themeAt(g,z);
      if(theme==='lake'||theme==='country'||theme==='airport')continue;
      const side=onHosur(g,z)||n%4===0||n%4===3?-1:1;
      if(g.service?.stations?.some(at=>Math.abs(z-at)<44)||
        list.some(it=>it.road&&it.x*side>0&&Math.abs(it.z-z)<7))continue;
      // Leave the service lane free beyond the 3.52 m verge. On narrower
      // urban roads the cart can sit farther back among the shop fronts.
      const serviceRoad=!r.urban&&theme!=='local';
      const w=serviceRoad?2.38:3.65,offsetX=serviceRoad?2.27:3.3;
      list.push({art:scenery.carts[n%2],z,x:side*(g.half+offsetX),w,road:true,roadDetail:true,rise:.13});
      return
    }
  }
  return {prepare,verge};
})();
function prepareCity(g){cityArt.prepare(g)}
function onHosur(g,z){return z>=g.street?.hosur&&z<g.street.hosurEnd}

function cityPavement(a,b,R,seq,night){
  const tile=night?seq&1?'#464352':'#454250':seq&1?'#a47c68':'#aa816e';
  for(const side of [-1,1]){
    const x=side*R;
    strip(a,b,x,x+side*7.2,night?'#343340':'#8c7a72',.12);
    strip(a,b,x+side*.21,x+side*3.55,tile,.13);
    strip(a,b,x+side*2.66,x+side*2.86,night?'#686054':'#d8ab5a',.14);
    if(b.u>10){
      strip(a,b,x+side*.27,x+side*.38,'#24222a52',.143);
      if(seq%9===3)strip(a,b,x-side*.29,x-side*.05,night?'#151823':'#292927');
      if(b.u>27){
        // Stagger the joints in the bigger footpath slabs nearest the camera.
        strip(a,b,x+side*1.36,x+side*1.38,'#19191c38',.145);
        strip(a,b,x+side*2.02,x+side*2.04,'#19191c38',.145);
        const q={x:a.x*.98+b.x*.02,u:a.u*.98+b.u*.02,y:a.y*.98+b.y*.02};
        strip(a,q,x+side*.38,x+side*3.55,'#20172947',.145)
      }
    }
  }
  // One narrow crosswalk at a time. Its paint follows the bends.
  if((seq+35)%91===0){
    const r=R-.66;
    for(let i=-r;i<r-.48;i+=.84)strip(a,b,i,i+.42,night?'#b6bfce91':'#f4f0d7bf')
  }
}

// Both carriageways share the same projection and road profile. The painted
// wall sits behind the footpath, while the median hides oncoming tyres.
function hosurSurface(a,b,R,seq,night,street,road,paint){
  strip(a,b,R,R+8.35,road);
  if(a.u>4){
    if(seq%5<2)strip(a,b,R+4.37,R+4.48,paint);
    strip(a,b,R+7.96,R+8.09,paint);
    strip(a,b,R+.82,R+.93,paint)
  }
  if(!street)return;
  strip(a,b,R+8.35,R+12.5,night?'#3a3846':'#a49d8b',.13);
  strip(a,b,-R-3.4,-R,night?'#4a4853':seq%2?'#cbc9bd':'#d3d0c4',.14);
  if(a.u>14){
    strip(a,b,-R-2.8,-R-2.72,'#34364073',.14);
    strip(a,b,-R-.31,-R-.24,'#31283370',.14)
  }
}
function hosurRails(a,b,R,seq,night,street){
  const black=night?'#151b27':'#252727',gold=night?'#b88a42':'#f1bc36';
  strip(a,b,R,R+.56,night?'#6d6c68':'#b0aca2',.88);
  side(a,b,R,0,.86,seq%2?black:gold);
  side(a,b,R,0,.12,'#222128');
  side(a,b,R,.77,.85,'#161b2435');
  const photo=typeof visualStyle!=='undefined'&&visualStyle==='cinematic';
  if(photo&&a.u>10)kerbWear(a,b,R,.86,seq);
  if(a.u>8&&seq%4===0){
    ctx.fillStyle='#fff1a2';
    ctx.fillRect(a.x+(R-.05)*a.u,a.y-.69*a.u,.09*a.u,.09*a.u)
  }
  if(!street){
    for(const x of [-R,R+8.35])side(a,b,x,0,.83,seq%2?black:gold);
    return
  }
  side(a,b,-R,0,.2,night?'#929098':'#f5f3e7');
  side(a,b,R+8.35,0,.2,'#928e88');
  const x=-R-3.16;
  const blue=night?'#284678':seq%3?'#26689e':'#295e90';
  const white=night?'#888fa6':photo?seq%5?'#d6d6ce':'#c8c9c4':seq%5?'#ecebdc':'#dcded8';
  side(a,b,x,0,2.13,blue);
  if(a.u<3)return;
  const ax=a.x+x*a.u,bx=b.x+x*b.u,mx=(ax+bx)*.5,my=(a.y+b.y)*.5;
  quad(ax,a.y-1.87*a.u,bx,b.y-1.87*b.u,mx,my-.175*(a.u+b.u),mx,my-.175*(a.u+b.u),white);
  side(a,b,x,.2,.31,white);
  side(a,b,x,1.84,2.04,white);
  side(a,b,x,.12,.2,'#242433a5');
  if(a.u>11){
    strip(a,b,x-.15,x,night?'#6e7380':'#b9b5a0',2.13);
    if(photo){
      side(a,b,x,.24,.43,'#58443448');
      side(a,b,x,1.98,2.1,'#2117082c');
      const u=a.u;
      ctx.fillStyle='#433b3441';
      ctx.fillRect(ax-.09*u,a.y-2.04*u,.12*u,(seq%3*.17+.42)*u);
      ctx.fillStyle='#413d3430';
      ctx.fillRect(ax+.05*u,a.y-1.97*u,.08*u,(seq%4*.12+.25)*u);
      if(seq%7===0){
        const end={x:a.x*.67+b.x*.33,y:a.y*.67+b.y*.33,u:a.u*.67+b.u*.33};
        strip(a,end,-R-.51,-R-.08,'#4d4943',.149);
        for(let k=0;k<4;k++)strip(a,end,-R-.46+k*.09,-R-.414+k*.09,'#131620',.151)
      }
    }
    if(seq%3===0){
      ctx.fillStyle=night?'#363e4f':'#90938d';
      ctx.fillRect(ax-.025*a.u,a.y-2.17*a.u,.07*a.u,2.05*a.u)
    }
  }
}
function hosurTraffic(g,near,far,items){
  if(prefs.density==='empty')return;
  const light=prefs.density==='light',start=Math.max(near,g.street.hosur);
  far=Math.min(far,g.street.hosurEnd);
  for(let lane=0;lane<2;lane++){
    const gap=(lane?89:66)*(light?1.8:1);
    const offset=(lane?17:35)-(lane?11.4:15.2)*g.time;
    for(let slot=Math.ceil((start-offset)/gap);slot*gap+offset<far;slot++){
      const rnd=generator(521321+lane*9367+slot*74531),z=slot*gap+offset;
      const truck=rnd()<(lane?.54:.22);
      const image=g.street.opposing[(truck?2:0)+(rnd()<.5?0:1)];
      items.push({art:image,z,x:g.half+(lane?6.25:2.64),w:truck?2.7:2.02,road:true,opposing:true})
    }
  }
}

function cityBlock(g,k){
  const street=g.street,route=g.route,R=g.half,list=[];
  const rnd=generator((k+159)*33149+g.index*4701);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  function add(img,z,x,w,road=false,rise=.12){list.push({art:img,z,x,w,road,rise})}
  function sign(name,z,side){
    if(!street.signs.has(name))street.signs.set(name,street.sign(name));
    add(street.signs.get(name),z,onHosur(g,z)?-R-1.87:side*(R+2.02),3.4,true)
  }
  const base=120*k;
  const club=!!street.venue,goal=route.length;
  const inside=z=>z>=base&&z<base+120;
  if(club){
    if(inside(goal+4))add(street.venue,goal+4,-R-8.3,15.2,true);
    if(inside(goal-11))add(street.string,goal-11,0,2*(R+.87),true,0);
    if(goal>310&&inside(goal-200))add(street.marquee,goal-200,R+4.3,7.2,true)
  }
  for(let i=0;i<route.stops.length;i++){
    const z=i===0?21:route.marks[i]-9;
    if(inside(z))sign(route.stops[i],z,i===0||i===route.stops.length-1||i%2?1:-1)
  }
  for(let j=0;j<10;j++){
    const z=base+12*j,b=k*10+j;
    if(onHosur(g,z)){
      const level=Math.abs(g.path.elev[z]||0)<.24;
      // Long, low crowns of rain trees on both sides reach across the lanes.
      const tree=(at,x,w,lean)=>{
        // On ramps the road climbs through canopy height. Keep the trees
        // planted at street level and outside the full width of the deck.
        const lift=Math.min(1,Math.abs(g.path.elev[at]||0)*.58);
        const cinemaMode=typeof visualStyle!=='undefined'&&visualStyle==='cinematic';
        const salt=(at*37)%23,shape=cinemaMode?.59+salt*.0045:.61;
        const scale=cinemaMode&&x>0&&salt<15?1.13:1;
        const tilt=cinemaMode?lean*(1.1+salt*.014):lean;
        list.push({art:scenery.trees[pick([0,0,0,1,3])],z:at,x:x+Math.sign(x)*lift*8,
          w:w*(1-lift*.28)*scale,lean:tilt*(1-lift),squash:shape,rise:x<0&&!lift?.87:0})
      };
      if(b%7!==5)tree(z+7,-R-4.5-rnd(),22+rnd()*6,.3+rnd()*.21);
      if(b%3!==2)tree(z+3,R+10+rnd(),23+rnd()*8,-.36);
      if(b%3===0){
        add(pick(scenery.tech),z+6,R+23,21);
        add(pick(scenery.housing),z+10,-R-17,18)
      }
      if(b%2===1)add(pick(scenery.shrubs),z+6,R+12.1,7);
      if(b%13===3)add(pick(scenery.billboards),z+2,R+13.4,9.5);
      if(b%19===4)add(pick(scenery.billboards),z+5,-R-8,9);
      if(b%4===0)add(lamps[1],z+1,R-.56,2.45,true,0);
      if(!level)continue;
      // Keep the back of the verge green where large crowns give way to
      // the building banners. This planting uses a separate fixed sequence.
      if(typeof visualStyle!=='undefined'&&visualStyle==='cinematic'&&Math.abs(g.path.elev[z+6]||0)<.24){
        add(scenery.shrubs[b%3],z+5,-R-10.9,10.3);
        add(scenery.shrubs[(b+1)%3],z+4,R+14.3,12.6);
        if(b%4===1)add(scenery.trees[b%3===2?3:1],z+1,R+17,13.6)
      }
      if(b%5===0)add(lamps[0],z+3,-R-1.24,2.2,true,0);
      if(b%17===7)add(art('scooter'),z+4,-R-1.34,1.18,true,.14);
      continue
    }
    const idx=lastPassed(route.marks,z);
    const name=route.stops[idx],next=route.stops[idx+1];
    const district=z>(route.marks[idx]+route.marks[idx+1])*.5?next:name;
    const leafy=/cooke|fraser|frazer|richard|langford|defence|hutchins|wheeler|cox town|richmond town/i.test(district);
    const leisure=(club&&z>goal-275)||/koramangala|indiranagar|church street|brigade|12th main|80 feet|100 feet/i.test(district);
    const lake=/lake|ulsoor|halasuru|garden|park/i.test(district);
    const elev=g.path.elev[z]||0,level=Math.abs(elev)<.24;
    const special=club&&z>goal-48&&z<goal+19;
    if(level&&leisure&&!special&&b%10===5&&(g.night||club)){
      add(street.string,z+9,0,2*(R+.87),true,0)
    }
    for(const n of [-1,1]){
      const slot=b+(n>0?3:0);
      const tucked=(special&&n<0)||(club&&goal>310&&n>0&&z>goal-231&&z<goal-198);
      const shop=slot%2===0;
      if(!tucked&&(!lake||n>0)&&shop){
        let img,w;
        if(leafy){
          img=slot%8===2?art('villa'):pick(street.cottages);
          w=14+rnd()*4;
        }else if(leisure&&slot%6===2){
          img=pick(street.venues);w=13.5;
        }else if(slot%8===4){
          img=pick(scenery.housing);w=16;
        }else{
          img=pick(scenery.shops);w=18.5;
        }
        add(img,z+1+rnd()*2,n*(R+w*.5+(leisure?2.1:leafy?3.6:2.9)+rnd()*1.5),w)
      }
      if(!leafy&&!lake&&slot%7===3){
        const w=18+rnd()*6;
        add(pick(scenery.tech),z+4,n*(R+w*.5+9+rnd()*6),w)
      }
      if(!tucked&&!special&&(!shop||leafy||lake)&&rnd()<(leafy?.84:lake?.88:.68)){
        const tree=lake&&slot%4===0?2:pick([0,0,1,3]);
        const w=tree===2?8:leafy?12+rnd()*4:9+rnd()*3;
        // The low trunks stay on the pavement while the crowns hang overhead.
        add(scenery.trees[tree],z+6+rnd()*3,n*(R+(leafy?2.5:3.7)+rnd()*1.1),w)
      }
      if(!tucked&&(leafy||lake)&&rnd()<.82)add(pick(scenery.shrubs),z+3,n*(R+6.7),7.6);
      if(!level||tucked)continue;
      if(slot%17===6&&n<0)add(street.stop,z+4,n*(R+3.51),5.5,true);
      else if(slot%6===5){
        // Only parked vehicles. No traffic collision object occupies this lane.
        const parked=pick(['scooter','scooter','auto','cab']);
        const w=parked==='scooter'?1.28:parked==='auto'?1.48:1.79;
        add(parked==='scooter'?art('scooter'):trafficArt[parked],z+7,n*(R+w*.5+.42),w,true)
      }
      if(slot%4===0)add(lamps[n>0?1:0],z+2,n*(R+1.04),2.2,true,0)
    }
  }
  return list
}
