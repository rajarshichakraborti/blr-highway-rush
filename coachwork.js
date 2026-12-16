'use strict';
// Side materials for the traffic meshes. 100 texture pixels per metre,
// local rear axle toward x=0, and y=height is the tyre contact plane.
const coachwork=(()=>{
 const sizes={bus:[1050,297],school:[800,311],truck:[800,351],auto:[270,166],
   thar:[400,185],creta:[430,162],van:[435,186],cab:[440,142]};
 const cache=new Map();
 function side(type,night,delhi,facingRight,kol=false){
   if(!Object.hasOwn(sizes,type))return null;
   const key=type+(night?'n':'d')+(kol&&type==='bus'?'K':delhi&&type==='bus'?'D':'B')+(facingRight?'R':'L');
   if(cache.has(key))return cache.get(key);
   const [w,h]=sizes[type];
   const panel=document.createElement('canvas');
   panel.width=w;panel.height=h;
   const c=panel.getContext('2d');
   if(!facingRight){c.translate(w,0);c.scale(-1,1)}
   c.lineCap='round';c.lineJoin='round';
   const black='#0d1522',silver='#cbd7e0',white='#fffaf1';
   function paint(p,fill,stroke,width=1){
     if(fill){c.fillStyle=fill;c.fill(p)}
     if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
   }
   const path=(d,...args)=>paint(new Path2D(d),...args);
   const line=(d,col,width)=>path(d,null,col,width);
   function rect(x,y,dx,dy,color,r=0){
     if(r&&c.roundRect){
       c.beginPath();c.roundRect(x,y,dx,dy,r);c.fillStyle=color;c.fill()
     }else{c.fillStyle=color;c.fillRect(x,y,dx,dy)}
   }
   function circle(x,y,r,fill){
     c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill()
   }
   function grad(y,height,...palette){
     const g=c.createLinearGradient(0,y,0,y+height);
     palette.forEach((color,i)=>g.addColorStop(i/(palette.length-1),color));return g
   }
   function text(s,x,y,size,max,color){
     c.save();c.translate(x,y);if(!facingRight)c.scale(-1,1);
     c.font='900 '+size+'px Cond,Arial,sans-serif';c.textAlign='center';c.fillStyle=color;
     c.fillText(s,0,0,max);c.restore()
   }
   function marker(x,y,length,color='#ffba38'){
     rect(x-1,y-1,length+2,6,black,2);
     rect(x,y,length,4,color,2);rect(x+1,y+1,length-2,1,white);
     if(night){
       const r=length*1.4,g=c.createRadialGradient(x+length/2,y+2,0,x+length/2,y+2,r);
       g.addColorStop(0,color+'a0');g.addColorStop(1,color+'00');
       circle(x+length/2,y+2,r,g)
     }
   }
   // Paint the wheel well into the rocker, leaving daylight below the chassis.
   function wheel(x,r,trim=3,alloy=false){
     const y=h-r;
     c.save();c.translate(x,y);
     c.beginPath();c.arc(0,0,r+3+trim,Math.PI,2*Math.PI);
     c.strokeStyle=grad(-r-10,r+10,'#636975','#263043','#111925');c.lineWidth=2*trim;c.stroke();
     c.beginPath();c.arc(0,0,r+3,Math.PI,2*Math.PI);c.fillStyle='#03060c';c.fill();
     circle(0,0,r,grad(-r,2*r,'#040913','#212832','#161921','#060911'));
     circle(0,0,r*.86,'#10151e');circle(0,0,r*.78,'#272e39');circle(0,0,r*.74,'#101720');
     circle(0,0,r*.62,grad(-r*.65,1.3*r,'#eaf5ff','#75828d','#323d4c',silver));
     circle(0,0,r*.54,alloy?'#1b2130':'#505b64');
     for(let j=0;j<(alloy?5:8);j++){
       if(alloy){
         const k=r*.01;
         c.save();c.scale(k,k);
         path('M-12 -10L-22 -52L-15 -54L0 -28L15 -54L22 -52L12 -10Z',silver);
         c.restore()
       }else circle(0,-r*.41,r*.078,'#18202a');
       circle(0,-r*.21,r*.035,'#ebf1f4');c.rotate(Math.PI*2/(alloy?5:8))
     }
     circle(0,0,r*.19,grad(-r*.15,r*.33,silver,'#566370','#28323e'));
     circle(0,0,r*.099,'#303543');c.restore()
   }
   function driver(x,y,s){
     c.save();c.translate(x,y);c.scale(s,s);
     rect(-21,4,17,61,'#0d1822',5);
     path('M-9 43Q-12 1 2 6Q13 5 14 22L32 24L34 31L13 29L15 43Z','#202d3c');
     path('M-3 13L-6 2Q-5 -11 3 -11L10 -6L13 1L10 2L9 8L5 8L5 14Z','#805442');
     path('M-6 4Q-16 -14 3 -13Q10 -13 11 -7L1 -5L-3 4Z','#091221');
     if(type!=='auto'){
       path('M48 32L53 20L91 17V53H54Z','#0d1521');
       line('M45 16L34 39M40 27L58 37','#080f1b',4);
       line('M44 16L39 25','#91aabe',1)
     }
     line('M5 18L16 31L38 26','#815643',5);line('M4 16L13 26','#3d5060',10);
     circle(40,25,3.2,'#916348');c.restore()
   }
   function glass(d,start,height,interior){
     const p=new Path2D(d);
     paint(p,grad(start,height,night?'#273751':'#49677e','#213343','#0a1421'),black,3);
     c.save();c.clip(p);
     if(interior)interior();
     // One continuous reflection across separate panes.
     c.transform(1,0,-.55,1,0,0);
     for(let x=30;x<w+h;x+=118){
       rect(x,0,24,h,'#dbecff10');rect(x+31,0,4,h,'#c7e5ff1a')
     }
     rect(0,start,2*w,height*.18,'#b5ddff15');
     rect(0,start+height-3,2*w,3,'#020813a6');
     c.restore()
   }
   const alloy=grad(0,h,'#fcfdff','#98a9b2','#f8f7ed','#5c6c7b','#b4bcc3','#343f50');
   function handle(x,y){
     rect(x,y,17,5,'#1c2434ba',2);rect(x+1,y,15,2,silver,1)
   }
   function mirror(x,y){
     line('M'+x+' '+y+'l-8 -5',black,4);
     rect(x-18,y-12,17,10,black,4);rect(x-16,y-11,12,4,'#778b9c',2);
     rect(x-8,y-6,5,1,'#ffe1b3')
   }
   function bus(school){
     const body=school?grad(0,281,'#fff59a','#ffba14','#ffdb25','#ffca0a','#d47802'):
       kol?grad(0,275,'#e9c05a','#d0a13b','#326b9d','#245e94','#1e426a'):grad(0,275,'#5daaff','#0c61d9','#1c80ff','#0953dc','#023698');
     const low=h-34,top=school?52:31,sill=school?155:148;
     rect(0,1,w,low-1,body,15);rect(17,3,w-34,3,'#ffffff8c');
     rect(1,low-15,w-2,17,grad(low-15,17,school?'#50545e':'#2758ab','#192333',black),6);
     rect(3,top-5,w-6,sill-top+11,'#081421',5);
     if(!school){
       rect(38,12,w-76,9,'#0b4398',4);
       rect(46,14,w-92,2,'#b8d9f8');
       path('M0 156Q230 171 465 157T1050 157V166Q690 153 465 166T0 164Z',white);
       rect(0,170,w,2,'#70c7fa')
     }else{
       rect(0,164,w,8,black);rect(0,232,w,8,black);
       text('S C H O O L   B U S',w*.5,34,22,242,black)
     }
     const count=school?7:9;
     const interval=(w-20)/count;
     for(let i=0;i<count;i++){
       const a=10+interval*i,b=a+interval-7,front=i===count-1;
       if(!facingRight&&(front||!school&&i===3)){
         rect(a-3,top,b-a+6,low-top-2,black,4);
         for(const x of [a+2,(a+b)/2+3]){
           rect(x,top+4,interval/2-11,low-top-27,grad(top,low-top,'#42607a','#162333','#293749'),4);
           rect(x+6,top+50,3,low-top-89,'#dfaf43')
         }
         rect(a,low-11,b-a,4,'#f2cc44');continue
       }
       glass('M'+a+' '+top+'H'+b+'V'+sill+'H'+a+'Z',top,sill-top,()=>{
         if(front)driver(a+35,sill-48,1.42);
         else{
           for(let j=0;j<2;j++){
             const x=a+17+j*39;
             rect(x-10,sill-33,29,52,'#0d1b2b',9);
             if((i+j)%3!==0){
               const y=sill-34-(i*9+j*5)%14;
               rect(x-6,y,28,49,'#162235',11);circle(x+10,y-8,11,'#101e2c')
             }
           }
         }
       });
       rect(a,top+21,b-a,4,black);
       if(!front)rect((a+b)/2,top+24,3,sill-top-24,black);
       if(school&&!front)for(let j=0;j<3;j++)rect(a,sill-13-j*17,b-a,3,'#131922');
       if(night)rect(a,top+1,b-a,4,'#ffdc8db0');
       rect(b+2,sill+25,1,low-sill-40,'#08102948')
     }
     if(!school){
       rect(26,177,98,47,'#062d6c',4);
       for(let y=180;y<222;y+=6)rect(31,y,88,2,'#4077b8');
       text(kol?'KOLKATA':delhi?'DTC':'BMTC',595,216,kol?34:47,205,white);
       text(kol?'KOLKATA CITY SERVICE':delhi?'DELHI TRANSPORT':'BENGALURU CITY SERVICE',595,235,13,214,white)
     }else text('SCHOOL BUS',430,219,33,190,'#201a20');
     for(const x of [w*.23,w*.795])wheel(x,school?42:45,4);
     rect(0,sill+27,8,49,'#82101c',3);rect(1,sill+30,5,26,'#ff2831',2);
     for(const x of [17,w*.42,w*.65,w-28])marker(x,low-27,10);
     marker(14,11,12,'#ff422a');marker(w-24,11,12);
     rect(w-10,low-56,10,27,white,3);
     rect(w-16,top+22,15,35,black,5);rect(w-14,top+24,10,22,'#56687d',3)
   }
   function freight(){
     // Tarpaulin and crossed ropes, teak side boards and painted steel struts.
     path('M6 121L10 37L26 13L110 5L384 2L566 10L583 36L587 124Z',
       grad(0,125,'#96a29a','#3d495a','#243141','#101827'),black,2);
     for(let x=18;x<557;x+=68){
       path('M'+x+' 22l9 49l-10 42h23l-4 -45l16 -48Z','#070c1c42');
       line('M'+x+' 117l64 -101l-7 101l-52 -101','#b5a793',2)
     }
     rect(4,110,586,159,'#7b2a1b');
     for(let y=111;y<264;y+=19)rect(5,y,585,18,grad(y,18,'#ed873c','#b54a22','#8b2914'));
     for(let x=7;x<=581;x+=96){
       rect(x,99,13,173,'#113d4d');rect(x+2,103,3,159,'#ffcf40');
       for(let y=116;y<258;y+=24)circle(x+9,y,1.7,silver)
     }
     rect(148,142,306,55,'#ffc344',3);rect(152,146,298,47,'#125866',2);
     text('ALL INDIA PERMIT',301,179,26,270,'#ffeeb3');
     rect(6,251,581,6,'#f4dcb7');
     rect(0,267,780,29,'#172331');rect(300,277,163,44,grad(277,44,'#1f2b38','#86919a','#242c34'),8);
     for(const x of [328,424])rect(x,277,9,45,black);
     path('M603 259V92Q602 70 622 70H747Q768 70 774 89L796 177V299H603Z',
       grad(70,222,'#ffc26c','#df5c26','#b43618','#cf6027','#84291b'),black,3);
     glass('M629 99H761L779 178H629Z',99,79,()=>driver(697,133,1.4));
     rect(686,100,6,79,black);rect(612,186,182,10,'#f4cb55');
     rect(600,80,189,8,'#027783',3);rect(590,99,9,172,black);
     handle(632,204);rect(765,133,18,35,black,3);
     rect(785,249,15,22,white,3);rect(753,280,47,19,black,4);
     for(const x of [119,221,682])wheel(x,49,4);
     for(const x of [9,274,566,766])marker(x,251,12);
     marker(0,275,17,'#ff3944')
   }
   function rickshaw(){
     const green=grad(61,86,'#19bd72','#00a865','#00864a','#005333');
     const gold=grad(0,88,'#fff484','#ffce13','#ffb810','#dfa000');
     rect(4,57,200,83,black,9);
     // Passenger bench and exposed controls.
     rect(31,60,91,46,grad(61,44,'#161920','#474745','#080f19'),9);
     rect(49,76,69,16,'#56442b',7);
     path('M3 85L10 19Q11 5 28 4Q101 -3 184 5L193 24L163 27L155 82H130V24H54L53 85Z',gold,'#673914',2);
     line('M10 19Q80 11 186 18','#925410',1);
     rect(26,25,19,39,'#26363a',5);line('M44 23V64','#ffe883',2);
     path('M185 16L204 17Q224 43 228 65L239 104L230 119H210L208 63Z',green,black,2);
     path('M186 18H200L220 61H204Z',grad(18,43,'#93b0bc','#213341'),black,2);
     path('M191 19H203L207 27H194Z',gold);
     line('M202 63L189 71L185 89',black,4);
     driver(155,52,.94);
     line('M154 88H176L183 112H192','#2e3540',9);
     line('M54 29L52 107M123 23L124 111M191 29L212 116','#d8d7bd',3);
     path('M2 83H53L62 95H113L116 111H219L211 142H4Z',green,black,2);
     path('M0 79H52V89H0Z',black);
     rect(6,91,34,16,'#fac324',2);text('KA 05',23,102,9,31,black);
     for(let y=109;y<126;y+=5)rect(6,y,23,2,'#00392d');
     rect(92,133,112,9,'#181b22',2);rect(97,135,100,2,silver);
     line('M119 114H218','#aadd7d',2);line('M210 76L243 146',black,5);
     wheel(61,22,4);wheel(243,22,3);
     path('M212 128Q238 96 269 134L245 124L217 134Z',green,black,1.5);
     marker(1,103,6,'#ff2934');marker(223,83,9,'#fffbd3');
     rect(209,53,15,6,black,3)
   }
   function thar(){
     const scarlet=grad(73,90,'#ff6653','#b81c26','#741024','#bd2431','#4c111d');
     rect(0,47,20,86,grad(46,85,black,'#313842','#0d141d'),7);
     for(let y=54;y<122;y+=6)rect(0,y,8,3,black);
     path('M19 88L25 12Q26 4 35 3H242Q254 4 260 19L282 82Z',
       grad(0,80,'#49515b','#272c33','#141921','#2f3540'),black,2);
     glass('M44 17H138V71H40Z',17,54,()=>rect(59,57,16,25,black,6));
     glass('M161 17H239L263 70H161Z',17,54,()=>driver(193,43,.9));
     line('M152 76V10H245L274 77','#a5312d',5);
     path('M18 73H271L374 76Q389 77 391 95V146H18Z',scarlet,black,2);
     line('M26 76H270L378 80','#ff9480',2);
     line('M154 76V139H265L267 76M280 94L389 93','#570f1b',2);
     line('M157 133H261','#da4140',2);
     rect(276,99,31,7,black,2);
     for(let i=0;i<4;i++)rect(280+i*7,100,1,5,silver);
     for(let y=89;y<136;y+=26)rect(259,y,15,6,'#55111f',1);
     handle(170,84);mirror(267,72);text('THAR',293,90,7,26,white);
     rect(4,135,390,17,grad(135,17,'#3b4554','#1c2230','#0b1118'),4);
     rect(125,150,136,5,'#54606e',2);
     for(const x of [79,332])wheel(x,38,7,true);
     rect(14,88,11,35,'#3a141e',2);rect(15,91,7,29,'#ff302d',2);
     rect(384,95,8,23,white,3);rect(379,134,21,13,black,4);
     marker(360,88,10);marker(5,138,13,'#ff2428')
   }
   function compact(creta){
     const body=grad(0,140,'#edf3fc','#fdfcfa','#c5d3de','#f7f7f6','#adbecb','#c6ced7','#929da9','#6c7c8c');
     if(creta){
       path('M9 119L5 67L29 12L20 5Q146 -3 248 5Q277 9 332 61L402 70Q422 72 426 96L426 132H9Z',body,black,2);
       line('M32 61L53 9H236Q259 12 280 30','#27323f',4);
       line('M42 6Q122 1 245 5','#49566a',5);line('M44 5Q135 1 239 4',silver,2);
       glass('M29 54L47 16H139V59L69 58Z',16,43,()=>rect(66,42,18,22,black,4));
       glass('M149 16H238Q260 16 311 66L149 60Z',16,48,()=>driver(217,42,.79));
       line('M73 17L60 57M257 20L302 64',black,5);
       line('M33 57L319 69','#dee8eb',2);
       line('M71 60L86 90L128 125L277 129L299 67M157 64V125','#677582',1.4);
       line('M8 77L105 76L329 83L410 74','#eef6ff',3);
       rect(6,122,421,15,black,4);rect(119,127,173,5,alloy,2);
       path('M2 69L55 71L47 83L4 87Z','#aa1126',black,1);
       line('M4 73L46 74L35 81','#ff2b3e',4);
       path('M380 79L420 75L424 102L409 102L407 88Z',black);
       line('M383 80L415 78L416 97',white,3);
       handle(93,70);handle(178,72);mirror(294,66);
       for(const x of [80,342])wheel(x,33,5,true)
     }else{
       path('M5 106L8 51L51 46L104 13Q128 2 233 7Q260 8 323 57L408 65Q432 69 437 89V115H18Z',body,black,2);
       glass('M73 48L116 19Q135 13 175 13L175 51Z',13,39,()=>rect(116,36,17,24,black,5));
       glass('M184 13H235Q252 15 304 56L184 51Z',13,43,()=>driver(226,35,.74));
       line('M110 23L98 48M278 38L291 56',black,3);
       line('M82 52L114 90L121 106L299 108L293 58M184 55L186 106','#637180',1.4);
       line('M8 60L322 65L407 69','#fff',2);
       rect(172,0,41,11,'#ffbf26',3);text('TAXI',192,9,9,37,black);
       rect(6,76,425,5,'#eba414');rect(6,82,425,2,'#e89c22');
       rect(9,109,425,8,'#2b3445',4);
       path('M5 58L47 60L36 75L5 78Z','#bb1424','#431e2a');
       line('M7 61L42 63L32 68','#ff5944',3);
       path('M382 68L419 71L432 82L397 80Z','#f3faff','#49586a',1.5);
       handle(99,61);handle(198,63);mirror(303,57);
       for(const x of [81,351])wheel(x,30,2,true)
     }
     marker(w-21,100,11,'#ffefbe');
     marker(12,h-48,9,'#ff3b2a')
   }
   function van(){
     path('M3 157L8 24Q10 3 27 3Q194 -1 300 5Q326 6 347 36L385 102L421 109L432 155Z',
       grad(2,153,'#eff5fa','#c0ccd6','#78899a','#e0e4e5','#a7b2bc','#677581'),black,2);
     line('M16 11L308 11','#f9f7ea',2);
     for(let i=0;i<2;i++){
       const x=23+i*107;
       glass('M'+x+' 23h99v63h-99Z',23,63,()=>rect(x+35,67,19,23,black,4));
       rect(x+49,22,3,64,black)
     }
     glass('M240 23H322L365 90L240 86Z',23,67,()=>driver(286,55,1.1));
     line('M14 100H372','#edf6ff',2);line('M27 109H121','#4f606d',3);
     line('M125 17V151H229V17M234 18V151H311L357 99','#45505f',1.4);
     rect(2,152,432,14,grad(152,14,'#525c68','#131a26'),4);
     handle(194,105);handle(245,105);mirror(365,90);
     for(const x of [84,361])wheel(x,31,3);
     rect(1,91,9,53,black,2);rect(2,93,6,34,'#ef202e');rect(2,128,6,6,white);
     rect(416,113,13,16,white,2);marker(411,133,12)
   }
   if(type==='bus'||type==='school')bus(type==='school');
   else if(type==='truck')freight();
   else if(type==='auto')rickshaw();
   else if(type==='thar')thar();
   else if(type==='van')van();
   else compact(type==='creta');
   // Darken only the painted pixels. Keep the alpha outside the silhouette.
   if(night){
     c.globalCompositeOperation='source-atop';
     rect(0,0,w,h,grad(0,h,'#08122a24','#111f3f33','#090e263f'));
   }
   cache.set(key,panel);
   return panel
 }
 return {side}
})();
