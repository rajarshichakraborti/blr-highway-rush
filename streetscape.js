'use strict';
// House creative only. No third-party logos, beacons or clickable overlays.
function paintHoarding(c,x,y,w,h,index,night,city='Bengaluru'){
 c.save();c.translate(x,y);c.scale(w/480,h/140);
 c.fillStyle='#08131d88';c.fillRect(-6,-3,498,158);
 c.fillStyle='#121b27';c.fillRect(-6,-6,492,152);
 const labels=city==='Kolkata'?[['#12343a','#fcfcf4','#ffe09a','KOLKATA','CITY OF JOY'],['#642650','#fff6dd','#ffae68','KOL RADIO','CITY LO-FI'],['#153043','#ffffff','#61eeed','SALT LAKE','DRIVE THE CITY']]:city==='Delhi'?[['#12343a','#fcfcf4','#ffe09a','DELHI','CAPITAL REGION'],['#642650','#fff6dd','#ffae68','DELHI RADIO','CITY LO-FI'],['#153043','#ffffff','#61eeed','RING ROAD','DRIVE THE CITY']]:null;
 const [base,ink,accent,head,foot]=(labels||[
  ['#12343a','#fcfcf4','#ffe09a','ಬೆಂಗಳೂರು','BENGALURU    /    560 001'],
  ['#642650','#fff6dd','#ffae68','BLR RADIO','KANNADA LO-FI   /   76 BPM'],
  ['#153043','#ffffff','#61eeed','SILK BOARD','BEAT   00:58.34']
 ])[index];
 c.fillStyle=base;c.fillRect(0,0,480,140);
 c.beginPath();c.rect(0,0,480,140);c.clip();
 c.strokeStyle=accent;c.lineWidth=6;
 if(index===1){
   c.fillStyle='#231936';c.beginPath();c.arc(420,75,79,0,7);c.fill();
   for(let j=32;j<84;j+=12){c.lineWidth=2;c.beginPath();c.arc(420,75,j,0,7);c.stroke()}
   c.fillStyle=accent;c.beginPath();c.arc(420,75,19,0,7);c.fill()
 }else{
   for(let i=0;i<3;i++){
     c.fillStyle=i===0?ink:accent;c.beginPath();const a=356+46*i;
     c.moveTo(a,-1);c.lineTo(a+35,-1);c.lineTo(a+74,70);c.lineTo(a+35,141);c.lineTo(a,141);c.lineTo(a+39,70);c.fill()
   }
 }
 c.fillStyle=ink;c.font=index===0&&city==='Bengaluru'?'700 51px Kannada,Arial':'italic 900 54px Arial,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(head,20,53,310);
 c.fillStyle=accent;c.font='bold 22px Arial,sans-serif';c.fillText(foot,23,104,294);
 c.fillStyle='#fff3';c.fillRect(0,0,480,3);
 if(night){c.fillStyle='#fff1';c.fillRect(0,0,480,140)}
 c.restore()
}
function sponsorSheet(){
 sheet('Tech park hoardings',
  '<canvas id="sponsorView" width="900" height="418" style="width:100%;border-radius:10px" aria-label="Sample Bengaluru hoarding on a tech park building"></canvas>'+
  '<div class="region">ORR East · Bengaluru</div><p>See your brand on a tech park as players drive from KR Puram towards Mahadevapura. The sample hoardings stay on the buildings and leave the road clear.</p>'+
  btn('boardRun',icon('flag')+'Drive ORR East',true)+
  '<p class="note">Interested in a pilot? Reply to your invitation or <a target="_blank" rel="noopener noreferrer" href="https://github.com/rajarshichakraborti/blr-highway-rush/issues/new?title=Tech%20park%20hoarding%20enquiry">start a public enquiry on GitHub</a>. Keep private details out of public posts.</p>');
 const c=$('#sponsorView').getContext('2d');
 const draw=()=>{
   const sky=c.createLinearGradient(0,0,0,418);sky.addColorStop(0,'#6598bb');sky.addColorStop(1,'#ffd39b');
   c.fillStyle=sky;c.fillRect(0,0,900,418);
   const a=scenery||makeStreetscape(false);
   c.drawImage(a.tech[2],-44,15,280,550);c.drawImage(a.tech[1],558,57,520,465);
   c.drawImage(a.tech[0],135,-118,913,1388);
   c.drawImage(a.trees[0],-116,196,371,315);c.drawImage(a.trees[1],727,180,327,323)
 };
 draw()
}
/* City roadside art. Draw once on a palette change, then use as billboard sprites. */
function makeStreetscape(night=false,city='Bengaluru'){
  const kol=city==='Kolkata',blr=city==='Bengaluru';
  let ctx,state;
  const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const num=(a,b)=>a+(b-a)*rand(), int=n=>Math.floor(rand()*n), pick=xs=>xs[int(xs.length)];
  const tone=(a,b)=>night?b:a;
  function canvas(w,h){const s=document.createElement('canvas');s.width=w;s.height=h;return s}
  const grain=canvas(128,128),g=grain.getContext('2d'),n=g.createImageData(128,128);
  state=5361;
  for(let i=0;i<n.data.length;i+=4){const v=int(255);n.data[i]=v;n.data[i+1]=v;n.data[i+2]=v;n.data[i+3]=int(night?11:22)}
  g.putImageData(n,0,0);
  function sprite(w,h,seed,fn,noise=true){
    const prev=ctx,s=canvas(w,h);ctx=s.getContext('2d');state=seed;
    fn(w,h);
    if(noise){ctx.globalCompositeOperation='source-atop';rect(0,0,w,h,ctx.createPattern(grain,'repeat'))}
    ctx=prev;return s
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function path(xy){ctx.beginPath();ctx.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1])}
  function poly(c,...xy){path(xy);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
  function line(c,wt,...xy){path(xy);ctx.lineWidth=wt;ctx.strokeStyle=c;ctx.stroke()}
  function curve(c,wt,x,y,cx,cy,bx,by){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,bx,by);ctx.lineWidth=wt;ctx.strokeStyle=c;ctx.stroke()}
  function oval(x,y,w,h,c,a=0){ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,TAU);ctx.fillStyle=c;ctx.fill()}
  function grad(x,y,w,h,...stops){
    const ramp=ctx.createLinearGradient(x,y,x+w,y+h);
    stops.forEach((c,i)=>ramp.addColorStop(i/(stops.length-1),c));return ramp
  }
  const vgrad=(y,h,...stops)=>grad(0,y,0,h,...stops);
  function glow(x,y,rx,ry,color,alpha=1){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalAlpha*=alpha;
    const r=ctx.createRadialGradient(0,0,0,0,0,1);
    r.addColorStop(0,color+'ff');r.addColorStop(.35,color+'65');r.addColorStop(1,color+'00');rect(-1,-1,2,2,r);ctx.restore()
  }
  const textFont='Cond, "Barlow Condensed","Arial Narrow",Arial,sans-serif';
  function label(str,x,y,size,color,max,font=textFont,align='center'){
    ctx.font='700 '+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,x,y,max)
  }
  function transform(x,y,sx,sy,fn){ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);fn();ctx.restore()}
  function tint(x,y,w,h,a=.65){if(night){ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha*=a;rect(x,y,w,h,'#03142b');ctx.restore()}}
  function bulb(x,y,w,h,c='#fff5be',power=1){
    if(night)glow(x,y,w*2+10,h*7+12,c,.5*power);
    rect(x-w/2,y-h/2,w,h,c)
  }

  // Irregular leaf sprays are stamped at many sizes to keep mobile startup inexpensive.
  const palettes=[
    ['#102c24','#18392b','#254830','#3f5833','#61713b','#9a9a45'],
    ['#172f23','#263f25','#455529','#607137','#8b9846','#c9bc70'],
    ['#0c2421','#15372b','#284936','#3b6647','#5a844d','#a4ab57'],
    ['#171e21','#253526','#334426','#4b612a','#9f6629','#e09236'],
    ['#5c4211','#99631d','#c0841f','#e3a22f','#ffc03d','#ffea83'],
    ['#64202e','#922040','#b62756','#d9395f','#f05772','#ff927d']
  ];
  const sprays=palettes.map((colors,i)=>sprite(96,90,42+i,(w,h)=>{
    // Dense shaded middle, a broken fringe of individually picked-out leaves.
    for(let j=0;j<43;j++){
      const t=rand()*TAU,r=Math.sqrt(rand()),x=47+cos(t)*25*r,y=48+sin(t)*25*r;
      oval(x,y,num(7,13),num(6,10),colors[y<33?2:y<48?1:0],t)
    }
    for(let j=0;j<375;j++){
      const t=rand()*TAU,r=Math.sqrt(rand()),x=48+cos(t)*41*r,y=44+sin(t)*37*r;
      const luminance=Math.min(5,Math.max(0,Math.floor((88-y-x*.12)*.052+num(-1.44,1.4))));
      oval(x,y,num(1.6,5.9),num(.65,2.8),colors[luminance],t+num(-1.3,1.3))
    }
    tint(0,0,w,h,.58)
  },false));
  function spray(x,y,w,h,i=0){ctx.drawImage(sprays[i],x-w/2,y-h/2,w,h)}
  function foliage(x,y,rx,ry,color,bloom=-1) {
    const clouds=[];
    for(let i=0;i<29;i++){
      const a=num(0,TAU),d=Math.sqrt(rand()),px=x+rx*d*cos(a)*.88,py=y+ry*d*sin(a)*.84;
      clouds.push([px,py,num(.32,.61)*rx,num(.42,.68)*ry])
    }
    oval(x,y,rx*.71,ry*.65,tone('#1c3b25','#0b1920'));
    clouds.sort((a,b)=>b[1]-a[1]);
    for(const [cx,cy,w,h] of clouds){
      spray(cx,cy,w,h,cy>y+ry*.23?0:color);
      if(bloom>=0&&cy<y+ry*.4&&rand()<.30)spray(cx-w*.08,cy-h*.11,w*num(.25,.73),h*.48,bloom)
    }
  }
  function branch(x,y,bx,by,width,depth){
    const bend=num(-.36,.34)*(by-y),mx=(x+bx)/2+bend,my=(y+by)/2;
    curve(tone('#433a2f','#171b22'),width,x,y,mx,my,bx,by);
    curve(tone('#a08154','#4c4234'),width*.24,x-width*.29,y,mx-width*.23,my,bx,by);
    if(depth>0)for(const dir of [-1,1]){
      const dx=num(10,24)*dir;
      branch(bx,by,bx+dx,by-num(15,44),width*.47,depth-1)
    }
  }
  function broadleaf(i){
    const dims=[[448,377],[382,407],[0,0],[418,392]][i];
    return sprite(...dims,276+i,(w,h)=>{
      const x=w*.5,fy=h*[.46,.53,.5,.495][i],top=h*.44,spread=w*.418;
      const trunk=grad(x-17,h,34,0,'#342a22','#766450','#4e4538','#2a2825');
      ctx.lineCap='round';
      const b=i===0?21:14;
      poly(trunk,x-b-8,h,x-b*.48,h-62,x-12,fy,x+18,fy-16,x+b*.45,h-57,x+b+9,h);
      for(let k=0;k<24;k++){
        const bias=num(-1,1)*b*.4;
        curve(pick(['#160f0d5b','#f0c89442','#19171290']),num(.3,1.8),x+bias*2.1,h,x+bias*.56,h-55,x+bias,fy)
      }
      const crowns=[];
      for(let j=0;j<11;j++){
        const u=(j-5)/5,bx=x+spread*u*.76,by=fy-10+u*u*35+num(-13,12);
        branch(x+num(-7,7),h-num(99,141),bx,by,num(3,10),2);
        crowns.push([bx,by-31,num(38,62),num(63,87)])
      }
      tint(0,0,w,h,.5);
      const bloom=i===1?4:i===3?5:-1;
      for(let j=0;j<10;j++){
        const bx=x+num(-.32,.32)*w,by=fy+num(-66,52);
        branch(x+num(-9,8),h-num(79,125),bx,by,num(2.5,7),1);
        spray(bx,by,num(46,96),num(58,97),0)
      }
      for(const [bx,by,rx,ry] of crowns)foliage(bx,by,rx,ry,i===0?2:1,bloom);
      foliage(x,top*.64,w*.336,top*.524,i===0?1:2,bloom);
      for(let j=0;j<16;j++){
        const dx=num(-.26,.26)*w;
        spray(x+dx,top*.34+dx*dx*.0022+num(-8,8),num(42,70),num(41,67),i===1?1:2)
      }
      for(let j=0;j<36;j++){
        const t=rand()*TAU;
        spray(x+cos(t)*w*.35,fy-38+sin(t)*70,num(38,85),num(41,79),pick([0,1,2]))
      }
      for(let j=0;j<12;j++)spray(x+num(-31,31),h-num(0,5),num(11,24),num(5,16),0);
      if(night)glow(x,fy+67,80,99,'#ffc261',.085)
    })
  }
  function palms(){
    return sprite(362,527,1584,(w,h)=>{
      for(const [x,y,s,start] of [[248,240,.69,230],[150,94,1,181]]){
        curve('#3a322a',11*s,start,h,x+31,h*.63,x,y);
        curve('#b8a07a',4*s,start-2,h,x+28,h*.63,x-2,y);
        for(let i=1;i<47;i++){
          const t=i/47,u=1-t,tx=u*u*start+2*t*u*(x+31)+t*t*x,ty=u*u*h+2*t*u*h*.63+t*t*y;
          line('#221815a6',.9,tx-5*s,ty,tx+5*s,ty+1.8)
        }
        for(let k=0;k<34;k++){
          const dx=num(36,146)*s*(k%2?-1:1),dy=num(-64,145)*s;
          const midX=x+dx*.68,midY=y-num(21,104)*s;
          const deep=pick(['#16321e','#294823','#293b19','#294927']);
          curve(deep,2.4*s,x,y,midX,midY,x+dx,y+dy);
          const count=39;
          for(let k=1;k<count;k++){
            const t=k/count,u=1-t,px=x+2*u*t*(midX-x)+t*t*dx,py=y+2*u*t*(midY-y)+t*t*dy;
            const len=(sin(t*PI)*.8+.2)*s*num(16,56);
            const tipX=px+dx*.04+(t-.4)*len*.53*Math.sign(dx),tipY=py+len;
            poly(k%4===0?'#808445':deep,px,py,px+dx*.051,py+len*.15,tipX,tipY)
          }
        }
        for(let k=0;k<6;k++)oval(x+num(-8,8),y+num(-3,10),4*s,6*s,'#51401c')
      }
      tint(0,0,w,h,.55)
    })
  }
  function shrubs(i){
    return sprite(434,i===1?143:109,12511+i,(w,h)=>{
      rect(0,h-43,w,43,tone('#17321e','#081420'));
      for(let k=0;k<17;k++){
        const px=22+k*24,py=num(42,69);
        foliage(px,py,32,num(27,45),i===2?1:2,i===1?5:i===2?4:-1);
        for(let j=0;j<7;j++)spray(px+num(-14,14),py+num(9,43),num(16,39),num(22,44),pick([0,1,2]))
      }
      if(i===1){
        rect(0,h-42,w,42,tone('#c3b6a1','#424256'));
        for(let k=0;k<250;k++)rect(rand()*w,h-41+int(36),num(1,4),num(1,18),'#241e180f');
        rect(0,h-37,w,37,vgrad(h-37,37,'#0f1118aa','#33261a07','#110e1399'));
        for(let j=0;j<4;j++)rect(18+131*j,h-44,13,44,tone('#b8aa8d','#514f52'));
        rect(0,h-44,w,4,tone('#cec2af','#585c69'))
      }
      for(let j=0;j<275;j++){
        const x=rand()*w,y=h-num(3,i===1?12:28);
        poly(pick(night?['#182422','#273728']:['#818037','#696531','#49411f','#31351b']),x,h,x+num(-12,12),y,x+2,h)
      }
    })
  }
  // Textured plaster, grilled windows and shared rooftop details.
  function stucco(x,y,w,h,tone0,wear=1){
    rect(x,y,w,h,tone0);
    rect(x,y,w,h,grad(x,y,w*.6,h,'#fff7d824','#c9ae7500','#4a342835'));
    const count=Math.round(w*h/275*wear);
    for(let j=0;j<count;j++){
      const dx=x+num(0,w-7),dy=y+num(0,h-8);
      rect(dx,dy,num(.7,7),num(1,8),pick(['#55332910','#fff3c31c','#34261f1c','#f9ecd30c']))
    }
    for(let j=0;j<w/4*wear;j++){
      const dy=num(4,h*.21);
      rect(x+num(0,w-3),y,num(.5,3),dy,vgrad(y,dy,'#322e224a','#25180e00'))
    }
  }
  function sill(x,y,w,s=1){
    rect(x,y,w,7*s,'#c8b6a2');
    rect(x,y,w,2*s,'#eee3c9');rect(x,y+5*s,w,2*s,'#746358');
    rect(x,y+7*s,w,12*s,vgrad(y+7*s,12*s,'#17151788','#20181d00'))
  }
  function opening(x,y,w,h,grill=false){
    const lit=rand()<.32;
    rect(x-2,y-2,w+4,h+5,'#e1ceaf');
    rect(x,y,w,h,'#282d31');
    rect(x+3,y+3,w-5,h-5,lit?grad(x,y,w,h,'#9d8171','#c8a07c','#625140'):vgrad(y,h,'#697679','#373d42','#22232a'));
    const k=1+Math.round(w/22);
    for(let i=0;i<k;i++){
      const lx=x+w*i/k;
      rect(lx+2,y+2,num(3,6),h-4,pick(['#fff3cf14','#14100b55','#091b243c']));
      rect(lx,y,2,h,'#25252a')
    }
    rect(x,y+h*.31,w,1.8,'#282b2b');
    if(grill){
      for(let i=4;i<h;i+=4)rect(x,y+i,w,.9,'#191a1bcc');
      for(let i=5;i<w;i+=10)rect(x+i,y,1,h,'#303636');
      sill(x-3,y+h,w+7,.55)
    }
    if(night&&lit)lights.push(()=>{rect(x+3,y+3,w-6,h-6,vgrad(y,h,'#ffe8a0a0','#ffae6677','#ffc8792a'));glow(x+w/2,y+h*.41,w*.83,h,'#ffc362',.27)})
  }
  function aircon(x,y,s=1){
    transform(x,y,s,s,()=>{
      rect(2,5,30,20,'#1a192672');
      rect(0,0,30,20,'#e1dac7');rect(1,2,28,17,'#bebcad');
      oval(11,10,8,8,'#41454a');oval(11,10,4,4,'#6f7171');
      for(let j=0;j<6;j++)rect(4,4+j*2,14,.8,'#a8a59b');
      rect(21,5,6,3,'#9d3d27');
      line('#666050',1,29,15,33,16,35,31)
    })
  }
  function pot(x,y,s=1){
    transform(x,y,s,s,()=>{
      poly('#a85238',-8,0,8,0,6,14,-5,14);rect(-9,-1,18,4,'#c7693b');
      spray(0,-9,26,29,pick([1,2]));spray(7,-3,13,13,0)
    })
  }
  function rails(x,y,w,h){
    rect(x,y,w,h,'#18202636');
    for(let i=3;i<w;i+=7)rect(x+i,y,1.4,h,'#242933');
    rect(x,y,w,2.8,'#22272c');rect(x,y,w,.7,'#b39b80');
    rect(x,y+h*.69,w,1.4,'#272d31')
  }
  function rooftop(x,y,s=1,white=false){
    transform(x,y,s,s,()=>{
      rect(1,-3,46,3,'#675846');
      rect(6,-37,35,34,grad(6,0,35,0,...(white?['#adad9b','#fcf0cb','#c6c7b5','#696c68']:['#1f2529','#43464a','#282a2b','#131a21'])));
      for(let i=0;i<6;i++){
        rect(6,-7-i*5,35,1.5,'#00000075');rect(6,-9-i*5,35,1,'#ffffff23')
      }
      rect(9,-40,29,3,white?'#bdbfb0':'#30343c');
      rect(15,-43,17,3,'#31363c');
      line('#80796d',2,22,-43,22,-49,0,-49,0,10)
    })
  }
  function pole(x,y,h,w){
    rect(x-4,y,8,h,grad(x-4,0,8,0,'#523f31','#a69980','#5a5147'));
    for(let i=0;i<3;i++){
      rect(x-15,y+9+i*11,31,3,'#29262a');
      for(let j=0;j<3;j++)rect(x-12+j*11,y+4+i*11,3,6,'#382f29')
    }
    const side=x<w/2?1:-1;
    for(let i=0;i<6;i++){
      const ty=y+5+i*9,toY=ty+num(17,38),end=side===1?w-14:14;
      curve('#191919df',num(.75,1.8),x,ty,x+side*w*.4,ty+num(24,108),end,toY);
      curve('#191919df',num(.68,1.5),x,ty,x-side*19,ty+num(14,32),side===1?14:w-14,toY+8)
    }
    for(const u of [14,w-14])rect(u,y+14,2,Math.min(h-14,90),'#373336');
    rect(x-9,y+h*.59,18,25,'#e9bd45');rect(x-7,y+h*.61,14,3,'#9c3820');
    rect(x-7,y+h*.64,12,4,'#443d33')
  }
  let lights=[];
  function finishWall(w,h){
    tint(0,0,w,h,.72);
    if(night)for(const work of lights)work();
    lights=[]
  }
  function housing(i){
    const [w,h,stories]=[[370,366,4],[395,512,7],[402,303,3]][i];
    return sprite(w,h,1353+i,(w,h)=>{
      const primary=['#dbbf98','#dfdbcc','#ceb092'][i],accent=['#9c573c','#647e77','#d9934c'][i];
      const top=54,fh=(h-top-27)/stories;
      rect(7,top-20,w-84,h,'#b09f89');
      rect(22,top-30,w*.34,25,'#988676');
      rooftop(w*.65,top-18,.71);rooftop(w*.74,top-18,.69,i===2);
      rect(4,top-23,w-80,4,'#e4d6bc');
      line('#313339',1.4,31,2,31,top,31,14,58,14);
      for(let j=0;j<4;j++)rect(31+j*7,8,1,12,'#373538');
      stucco(6,top,w-15,h-top,primary);
      for(let j=0;j<stories;j++){
        const y=top+j*fh;
        for(let k=0;k<4;k++){
          const cw=(w-24)/4,x=11+k*cw,deck=((k+i)%3===0||i===0&&k===1);
          if(deck){
            rect(x,y+3,cw,fh-2,vgrad(y,fh,'#2e2a28','#847164','#655c50'));
            opening(x+10,y+fh*.2,cw*.37,fh*.75);
            opening(x+cw*.58,y+fh*.21,cw*.32,fh*.5,true);
            if(rand()<.52)pot(x+cw*.65,y+fh-14,.94);
            if(rand()<.34){
              line('#262834',1,x+5,y+fh*.58,x+cw-8,y+fh*.62);
              for(let p=0;p<3;p++)rect(x+8+p*14,y+fh*.58+p,11,num(9,21),pick(['#bd5445','#ddc598','#8796ab','#446387']))
            }
            rails(x+1,y+fh*.65,cw-2,fh*.35);
            sill(x-2,y+fh-1,cw+6,.85)
          }else{
            rect(x,y,cw,fh,vgrad(y,fh,'#442d1700','#d1c4ad31','#301b1e11'));
            opening(x+cw*.21,y+fh*.23,cw*.59,fh*.53,true);
            if(rand()<.54)aircon(x+cw*.62,y+fh*.66,.65);
            rect(x-1,y,5,fh,accent);rect(x+4,y,2,fh,'#6b473e8a')
          }
        }
        sill(1,y,w-4,.81)
      }
      rect(13,top,8,h-top,accent);rect(w-25,top,10,h-top,accent);
      rect(w*.496,top+1,11,h-top,accent);
      rect(w*.49,top+6,2,h-top,'#61462e');
      sill(0,top-4,w,1.36);
      for(const x of [3,w-76])spray(x+38,h-18,82,63,2);
      rect(0,h-28,w,28,'#a59178');
      rails(0,h-38,w,14);
      for(let k=0;k<7;k++)rect(5+k*(w-20)/6,h-39,9,39,'#dacbb8');
      rect(123,h-47,116,48,'#302f2d');
      for(let j=0;j<9;j++)rect(126,h-45+5*j,110,3,'#71513b');
      rect(179,h-47,3,47,'#241d19');
      sill(120,h-49,123,.65);
      if(i!==1)pole(i===0?w-46:50,43,h-43,w);
      finishWall(w,h);
      if(night)for(const x of [127,232])bulb(x,h-47,6,4)
    })
  }

  // A Latin line is always available. If the host lacks the local script,
  // show the English descriptor in its place, never missing-glyph boxes.
  const localFont=kol?'"Noto Sans Bengali","Bangla Sangam MN","Nirmala UI",sans-serif':
    blr?'"Kannada","Noto Sans Kannada","Nirmala UI",sans-serif':'"Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif';
  g.font='700 22px '+localFont;
  const glyphs=kol?['ক','আ','ম']:blr?['ರ','ಶ','ಅ']:['क','प','आ'];
  const hasLocal=new Set(glyphs.map(ch=>g.measureText(ch).width)).size>1;
  const shopsData=kol?[
    [['TEA STALL','চায়ের দোকান','TEA & SNACKS','#a13421','#ffe486'],['SWEET SHOP','মিষ্টি','FRESH SWEETS','#15665f','#fff2cd'],['BAKERY','বেকারি','FRESH BREAD','#dc9a2d','#452314']],
    [['FRUITS','ফল','FRESH DAILY','#456226','#f2efa6'],['GROCERY','মুদি দোকান','OPEN DAILY','#154677','#fff1c5'],['PHARMACY','ওষুধের দোকান','MEDICINES','#087767','#ffffff']],
    [['HOTEL','ভাতের হোটেল','RICE & CURRY','#822624','#ffd87b'],['CHA','চা','MILK TEA','#492c26','#ffe5ae'],['GARAGE','গ্যারেজ','SERVICE & TYRES','#184275','#ffe38b']]
  ]:!blr?[
    [['KULCHA','कुलचा','CHOLE KULCHE','#a7351d','#ffecc7'],['CHAI','चाय','ADRAK CHAI','#086560','#fff6e2'],['BAKERY','बेकरी','RUSK & BREAD','#e8ab36','#482324']],
    [['FRUIT MART','फल भंडार','SEASONAL FRUIT','#416529','#fff3bc'],['KIRANA','किराना','PROVISIONS','#163d72','#fff4d0'],['CHEMIST','दवाइयाँ','MEDICINES','#0b6853','#ffffff']],
    [['DHABA','ढाबा','DAL & ROTI','#91261e','#ffed98'],['CHAAT','चाट','ALOO TIKKI','#6f2853','#ffe5ae'],['TYRE SHOP','टायर','SERVICE & TYRES','#153775','#ffe38b']]
  ]:[
    [['DARSHINI','ದರ್ಶಿನಿ','PURE VEG','#a13421','#ffe486'],['CHAI','ಚಹಾ','TEA & SNACKS','#15665f','#fff2cd'],['BAKERY','ಬೇಕರಿ','FRESH BREAD','#dc9a2d','#452314']],
    [['FRUITS','ಹಣ್ಣುಗಳು','FRESH DAILY','#456226','#f2efa6'],['SUPERMARKET','ಸೂಪರ್ ಮಾರ್ಕೆಟ್','OPEN DAILY','#154677','#fff1c5'],['PHARMACY','ಔಷಧಿ','24 HOURS','#087767','#ffffff']],
    [['TIFFIN ROOM','ತಿಂಡಿ ಮನೆ','SOUTH INDIAN','#822624','#ffd87b'],['COFFEE','ಕಾಫಿ','FILTER KAAPI','#492c26','#ffe5ae'],['GARAGE','ಗ್ಯಾರೇಜ್','SERVICE & TYRES','#184275','#ffe38b']]
  ];
  function shopBay(x,y,w,h,data,type){
    const [name,local,english,bg,fg]=data;
    const top=y+47;
    // Recessed shop front, grilles, shelves and aluminium framing.
    rect(x,top-3,w,h-42,vgrad(top,h,'#28201f','#7d6246','#211d18'));
    for(let j=0;j<5;j++){
      for(let k=0;k<14;k++){
        rect(x+3+k*(w-6)/14,top+j*13+num(2,5),num(3,10),8,
          pick(['#c49853','#6e534a','#ce6555','#eac67c','#7e814e','#b5b3b1','#bb783d']))
      }
      rect(x,top+10+j*13,w,3,'#312d27')
    }
    for(const p of [.04,.32,.67,.96]){
      rect(x+w*p-4,top,7,h-46,'#c3aea0');rect(x+w*p,top,3,h-46,'#544c43')
    }
    rect(x+w*.34,top+4,w*.3,h-46,vgrad(top,h-46,'#16191f','#302e29','#70604c'));
    rect(x+4,top+4,w*.91,h-48,'#23475a26');
    if(type!==2){
      rect(x+w*.03,top+43,w*.48,22,'#af8365');
      rect(x+w*.03,top+40,w*.48,4,'#e4d3bd');
      for(let k=0;k<6;k++){
        rect(x+w*.045+11*k,top+num(31,34),9,8,k%2===0?'#c0803b':'#d2ac79');
        rect(x+w*.045+11*k,top+31,9,2,'#554f49')
      }
    }else{
      rect(x+w*.36,top+1,w*.64,64,'#81827e');
      for(let k=0;k<22;k++)rect(x+w*.36,top+2+k*3,w*.64,1.3,'#40434a');
      rect(x+w*.36,top,w*.64,64,grad(x+w*.36,0,w*.64,0,'#11141588','#f1d2b422','#13131672'))
    }
    rect(x-1,top-2,w+2,24,vgrad(top,24,'#11121ada','#11121a00'));
    if(type===1){
      for(let k=0;k<14;k++){
        const left=x+(w*k/14),dw=w/14;
        poly(k%2===0?'#f1dfab':bg,left,top-4,left+dw,top-4,left+dw-4,top+8,left-4,top+8);
        rect(left-4,top+8,dw+1,4,k%2===0?'#c7af8a':'#623228')
      }
    }
    if(night)lights.push(()=>{
      rect(x+2,top+5,w-4,58,vgrad(top,60,'#ffe7926c','#ffc1761a','#ffc17600'));
      bulb(x+w*.5,top+14,w*.33,1.7,'#ffe3ae',.6);glow(x+w*.44,top+42,w*.52,56,'#ffbd5d',.21)
    });
    const sign=()=>{
      rect(x-2,y-1,w+4,47,'#34343a');
      rect(x,y,w,43,bg);rect(x,y,w,43,vgrad(y,43,'#ffedc92a','#ffedc900','#150c193a'));
      rect(x,y,w,1,'#f9eac0');rect(x,y+42,w,1,'#f4d0a7');
      label(hasLocal?local:english,x+w/2,y+11,hasLocal?16:13,fg,w-9,hasLocal?localFont:textFont);
      label(name,x+w/2,y+30,24,fg,w-11);
      if(night)glow(x+w/2,y+22,w*.9,38,fg,.15)
    };
    if(night)lights.push(sign);else sign()
  }
  function shops(i){
    return sprite(620,305,71871+i,(w,h)=>{
      const widths=[[224,170,203],[158,260,179],[219,159,219]][i];
      let x=12;
      for(let j=0;j<3;j++){
        const sw=widths[j],levels=(j+i)%2===0?2:1,sy=h-121+num(-3,5),upper=sy-levels*63;
        const col=pick(['#dec9ac','#c1b495','#efd2af','#cfa58e','#c5c9ad','#d1ab88']);
        if(levels===2){rooftop(x+sw*.65,upper-5,.88);rect(x+16,upper-19,67,20,'#b29778')}
        else rooftop(x+14,upper-4,.71,true);
        stucco(x,upper,sw,h-upper,col,1.6);
        rect(x+sw-9,upper,9,h-upper,'#41353660');
        for(let k=0;k<levels;k++){
          const yy=upper+k*63;
          const balcony=j===1||k===1&&rand()<.65;
          if(balcony){
            rect(x+9,yy+7,sw-19,54,'#78685a');
            opening(x+sw*.32,yy+13,sw*.27,48);opening(x+sw*.68,yy+16,sw*.18,29,true);
            pot(x+26,yy+45,1.2);pot(x+45,yy+51,.7);
            rails(x+3,yy+38,sw-7,25)
          }else{
            for(let col=0;col<3;col++){
              opening(x+sw*(.08+col*.31),yy+17,sw*.2,31,true)
            }
          }
          sill(x-3,yy,sw+6,.8);
          if(rand()<.77)aircon(x+sw*.71,yy+36,.79)
        }
        shopBay(x+4,sy,sw-10,h-sy,shopsData[i][j],j);
        x+=sw
      }
      rect(4,h-12,w-8,12,'#80766b');sill(4,h-14,w-8,.64);
      for(let k=0;k<5;k++){
        const x=pick([19,182,405,570])+num(-4,15);pot(x,h-26,num(.8,1.25))
      }
      const sx=83+147*i;
      poly('#2a2d2e',sx,h-40,sx+22,h-40,sx+28,h-3,sx-4,h-3);
      rect(sx+1,h-37,21,29,'#d6ae5a');label(i===2?'99':'OPEN',sx+11,h-27,10,'#481c13',18);
      rect(sx+4,h-18,14,2,'#693527');
      pole(i===0?42:w-47,23,h-23,w);
      finishWall(w,h)
    })
  }
  function officeBlock(x,top,width,h,floors,style,side=1){
    const edge=Math.round(width*[.21,.15,.24][style]);
    const fw=width-edge,fx=x+(side===1?0:edge),fh=(h-top)/floors;
    const glass=[
      [['#60869f','#a1c3ce','#6b96a3','#cbb598','#4c5e68','#203343'],['#112539','#133342','#334459','#243444','#203243','#101827']],
      [['#5a7b83','#99beb5','#8fb6b7','#56787a','#546c6e','#212d3d'],['#142736','#0d2530','#203941','#38434a','#203847','#0b1625']],
      [['#a2b6bf','#718e9f','#acb8be','#d7aa8e','#a77861','#403e40'],['#0c2234','#1a2a3e','#1f3038','#354057','#4d4451','#12222e']]
    ][style][night?1:0];
    const rim=tone('#ccd1cf','#626578'),seam=tone('#243748','#091124'),lit=tone('#ffe3b6','#ffe599');
    function glassWall(x0,ww,flank){
      const count=Math.max(4,Math.round(ww/(fh*(flank?.32:.48)))),cw=ww/count;
      rect(x0,top,ww,h-top,vgrad(top,h-top,...glass));
      for(let row=0;row<floors;row++){
        const y=top+fh*row;
        const shade=rand();
        for(let col=0;col<count;col++){
          const px=x0+col*cw;
          const mid=rand();
          if(mid<(night?.16+shade*.28:.045)){
            rect(px,y+1,cw,fh*.76,pick(night?['#ffd79670','#90ccdfad','#ff9f466e','#bac7d78c']:['#debd9996','#e1ddbe67']));
            rect(px+.17*cw,y+fh*.16,cw*.64,1.4,rand()<.54?lit:'#effaffcc');
            if(rand()<.4)rect(px+.12*cw,y+.49*fh,cw*.6,fh*.29,'#15263278')
          }else rect(px,y,cw,fh*.83,pick(['#04192d24','#efffff09','#20304416','#ffffff19','#0212230a']));
          if(shade>.66)rect(px,y+1,cw,fh*.26,'#10203840')
        }
        rect(x0,y+fh*.775,ww,fh*.225,night?'#071c2c':'#243b4b9b');
        rect(x0,y+fh*.78,ww,1.8,seam);
        rect(x0,y+fh*.9,ww,1,'#faffe95b')
      }
      for(let k=0;k<count;k++){
        rect(x0+k*cw,top,1,h-top,seam);rect(x0+1+k*cw,top,.8,h-top,'#ffffff63')
      }
      if(flank)rect(x0,top,ww,h-top,'#00071965');
      else{
        rect(x0,top,ww,h-top,grad(x0,top,ww*.56,ww*.14,'#1f414522','#fff7d720','#dcf8ff22','#ffffff00'));
        for(let j=0;j<3;j++){
          const px=x0+ww*(.5+j*.1);
          poly(night?'#81acb809':'#ecfbff21',px,top,px+cw,top,px-ww*.36+cw,h,px-ww*.36,h)
        }
        for(let k=0;k<=count;k+=style===0?6:8)rect(x0+cw*k,top,style===2?3:1.7,h-top,rim)
      }
      rect(x0,top-5,ww,7,seam);rect(x0,top-5,ww,2,rim);
      if(night)rect(x0,top+1,ww,2,['#53ddf6','#b4e3c8','#e79872'][style])
    }
    // Slight convergence on the return wall and recessed mechanical roof.
    rect(fx+15,top-18,fw*.65,17,tone('#58636a','#222a38'));
    rect(fx+31,top-25,fw*.25,13,tone('#849299','#344052'));
    for(let j=0;j<5;j++)rect(fx+15,top-16+2.4*j,fw*.65,1,seam);
    const mastX=fx+fw*.4;
    line(seam,1.6,mastX,top-22,mastX,top-37);
    if(night)bulb(mastX,top-37,2.5,2.5,'#ff5a30');
    glassWall(fx,fw,false);
    ctx.save();ctx.translate(fx+(side===1?fw:0),top);ctx.transform(side,.19,0,1,0,-top);glassWall(0,edge,true);ctx.restore();
    if(style===0){
      rect(fx+11,top-6,24,h-top+9,seam);
      for(let j=0;j<4;j++)rect(fx+13+5*j,top-6,2.6,h-top,rim);
      for(let k=3;k<floors;k+=4){
        rect(fx,top+fh*k-6,fw+2,7,rim);rect(fx,top+fh*k+1,fw+2,4,'#091927ad')
      }
    }else if(style===1){
      for(let k=0;k<=floors;k+=2){
        const y=top+fh*k;
        rect(fx-4,y-5,fw+8,7,rim);rect(fx-4,y+2,fw+8,4,'#061620b4');
        rect(fx-4,y-4,fw+8,1,night?'#8cceb8':'#ffffff')
      }
    }else{
      for(let k=0;k<5;k++){
        const xx=fx+k*(fw-5)/4;
        rect(xx,top-10,6,h-top+10,seam);rect(xx,top-10,3,h-top+10,rim)
      }
      for(let j=3;j<floors;j+=5){
        rect(fx+1,top+fh*j-3,fw-2,4,rim);
        if(night)rect(fx+1,top+fh*j,fw-2,1.5,'#ffa44c')
      }
    }
  }
  function tech(i,bare=false){
    const dims=[[363,552],[456,410],[338,657]][i];
    return sprite(...dims,84504+i,(w,h)=>{
      if(i===0){
        officeBlock(179,142,177,h,13,2);
        officeBlock(6,43,284,h,16,0)
      }else if(i===1){
        officeBlock(187,43,258,h,12,1,-1);
        officeBlock(4,109,233,h,10,1,1)
      }else{
        officeBlock(126,47,207,h,22,2,1);
        officeBlock(6,185,202,h,16,2,-1)
      }
      const pw=w-42;
      rect(21,h-75,pw,75,tone('#3e484c','#202b3a'));
      rect(22,h-49,pw-2,49,tone('#28313a','#131725'));
      for(let k=28;k<w-47;k+=19){
        rect(k,h-48,17,43,vgrad(h-47,43,...(night?['#cfab72','#a98d5c','#514537']:['#94b0b9','#515b61','#2f3741'])));
        rect(k,h-24,17,8,'#ffffff45');
        rect(k+10,h-38,4,29,'#1e2b3849')
      }
      rect(12,h-84,w-24,11,tone('#ccc8b4','#575968'));rect(16,h-75,w-32,4,tone('#978577','#292d39'));
      if(night)rect(18,h-71,w-36,2,'#ffdb92');
      for(const k of [36,w/2-68,w/2+64,w-38])rect(k,h-71,7,71,tone('#d8d1c4','#595760'));
      rect(w/2-47,h-46,94,47,tone('#5d6264','#9a8464'));
      for(let j=0;j<4;j++)rect(w/2-43+22*j,h-43,20,41,'#18293588');
      rect(w/2-59,h-52,118,6,tone('#bbb9ae','#ba9f7c'));
      label(['TECH PARK','IT CAMPUS','BLOCK C'][i],w/2,h-62,15,'#f7f3e3',115,'Arial,sans-serif');
      rect(0,h-4,w,4,tone('#756b58','#15182a'));
      for(const x of [w*.12,w*.26,w*.79,w*.92]){
        spray(x,h-20,73,48,1);spray(x-19,h-20,62,40,2);
        rect(x-28,h-10,56,9,tone('#a7a4a1','#444150'))
      }
      if(night)glow(w/2,h-22,101,48,'#f4b263',.32)
      const [bx,by,bw]=[[26,119,197],[15,151,177],[16,263,178]][i];
      if(!bare)paintHoarding(ctx,bx,by,bw,bw*140/480,i,night,city)
    })
  }

  // The same two static stall textures serve every street block in a
  // palette. Their narrow footprint and high fascia keep the road visible.
  function foodCart(i){
    const [name,native,tag,paint,edge]=(
      kol?[['BHARER CHA','ভাঁড়ের চা','CLAY CUPS','#174c74','#63daef'],['PHUCHKA','ফুচকা','TAMARIND WATER','#8d281e','#ffac38']]:
      blr?[['FILTER KAAPI','ಫಿಲ್ಟರ್ ಕಾಫಿ','FRESH BREW','#7e3422','#ffb340'],['MASALA DOSA','ಮಸಾಲೆ ದೋಸೆ','HOT TIFFIN','#125340','#ccea71']]:
      [['NIMBU PANI','नींबू पानी','FRESH LIME','#095454','#e6f548'],['CHOLE KULCHE','छोले कुलचे','HOT KULCHE','#832435','#fbbc3f']]
    )[i];
    return sprite(288,232,3110+i,()=>{
      const post=tone('#4c4b4f','#272731'),ivory=tone('#fff1cd','#e7bd8c');
      const steel=grad(0,0,47,0,'#5f6265','#f3f4e2','#59616a','#d2cec2');
      oval(143,224,136,8,'#0b101967');
      for(const x of [60,226]){
        oval(x,198,32,32,'#17202a');oval(x,198,26,26,'#86837e');
        oval(x,198,23,23,'#19212d');
        for(let j=0;j<12;j++)line('#a09987',1.5,x,198,x+23*cos(j*PI/6),198+23*sin(j*PI/6));
        oval(x,198,5,5,ivory)
      }
      rect(22,53,244,94,tone('#332730','#201824'));
      rect(25,67,238,81,vgrad(67,81,'#251e25','#a96432','#502833'));
      for(const x of [24,258]){rect(x,53,7,118,post);rect(x+1,53,2,108,'#b8ac9c')}
      for(let j=0;j<8;j++){
        const x=40+j*29;line('#281719',2,x,59,x,84+(j%2)*4);
        if(night)glow(x,85,28,25,'#ffb03f',.68);
        oval(x,84+(j%2)*4,4,5,night?'#ffedaf':'#f4ce83')
      }
      // Steel urn, curved handle and ladle. Lime carts carry a sugarcane
      // green jug instead, and Kolkata tea stalls stack small clay cups.
      transform(49,98,1,1,()=>{
        const urn=!blr&&!kol&&!i?'#92b847':steel;
        line('#b0aaaa',5,4,12,-5,12,-5,25,5,25);
        rect(0,5,47,40,urn);oval(23,5,24,6,'#c9c7be');
        oval(23,1,5,4,'#64616b');rect(36,29,15,4,'#47403b');rect(48,30,4,7,ivory)
      });
      if(i){
        if(kol){
          for(let row=0;row<4;row++)for(let j=0;j<7-row;j++){
            const x=127+16*j+row*8,y=137-row*10;
            oval(x,y,9,8,'#d97924');oval(x-2,y-2,7,5,'#ffbf52')
          }
        }else{
          for(let j=0;j<4;j++)oval(177,139-j*7,52-j*3,7,j===3?'#f8cf78':'#b0602b');
          if(blr)poly('#f2a432',139,130,164,93,198,130)
        }
      }else for(let j=0;j<6;j++){
        const x=121+j*20;
        if(!blr&&!kol){oval(x,121,10,11,j%2?'#c5db56':'#f3de4f');oval(x-4,135,10,11,'#a9c84b')}
        else{
          const cup=kol?'#d77946':'#ddd9c4';
          poly(cup,x-7,123,x+7,123,x+5,142,x-5,142);
          oval(x,123,8,3,ivory);oval(x,123,6,2,'#5c2d16');
          if(j%2===1)curve('#fff6da95',2,x,116,x-8,110,x+2,99)
        }
      }
      rect(19,146,250,46,paint);rect(12,142,264,6,ivory);
      rect(22,187,244,4,edge);rect(22,192,244,5,post);
      label(hasLocal?native:tag,144,167,hasLocal?28:24,'#fff7db',225,hasLocal?localFont:textFont);
      rect(8,5,272,53,paint);rect(8,5,272,4,edge);
      label(name,144,33,41,'#fff9dc',250);
      for(let j=0;j<14;j++){
        const x=4+j*20,colour=j%2?ivory:edge;
        rect(x,56,20,10,colour);oval(x+10,65,10,8,colour)
      }
      if(night){bulb(144,54,244,2,'#fff7d2',.21);glow(136,129,134,54,'#ffc366',.24)}
    })
  }
  function billboard(i){
    return sprite(456,366,75842+i,(w,h)=>{
      // Galvanized monopole, lattice frame and top-mounted downlights.
      const steel=tone('#383b3f','#14192a');
      rect(215,182,27,184,grad(215,0,27,0,steel,tone('#a2a299','#484352'),steel));
      rect(193,h-10,69,10,steel);
      for(let j=0;j<7;j++)line(steel,3,83+j*41,203,105+j*41,221,125+j*41,204);
      rect(83,218,285,4,steel);rect(98,200,259,4,steel);
      for(let y=223;y<h-8;y+=9)line(steel,1.3,243,y,250,y);
      rect(249,217,2,h-217,steel);
      rect(4,18,448,186,'#212729');rect(1,17,454,4,'#b1afa3');
      ctx.save();ctx.beginPath();ctx.rect(8,21,440,178);ctx.clip();
      if(i===0){
        rect(8,21,440,178,grad(8,21,440,160,'#772219','#aa4824','#da6b2f'));
        oval(373,138,108,114,'#f5b342');
        for(let k=0;k<23;k++){
          const a=TAU*k/23;line('#faefe064',1.5,386,146,386+cos(a)*110,146+sin(a)*110)
        }
        label(city.toUpperCase(),31,57,21,'#ffd28f',204,'Arial,sans-serif','left');
        label(blr?'FILTER KAAPI':'FRESH CHAI',27,114,63,'#fff0c9',238,textFont,'left');
        label('Brewed fresh daily',33,163,17,'#ffdc9c',221,'Arial,sans-serif','left');
        const metal=grad(287,0,143,0,'#4f352a','#c6a36c','#fbdfaa','#98744b','#efdc9d','#8b5b35','#452c24');
        oval(360,184,79,13,'#55251364');
        rect(293,139,135,30,metal);oval(360,166,68,19,metal);oval(360,138,68,20,'#f7e7b7');
        oval(360,138,62,16,'#754529');
        poly(metal,315,78,405,78,390,150,330,150);
        oval(360,79,46,14,'#fbdda2');oval(360,79,42,10,'#6c2c1b');
        for(let k=0;k<94;k++)oval(360+num(-32,32),79+num(-5,6),num(1,3),1,'#e0a357');
        for(let k=0;k<3;k++)curve('#fff4d1a6',3,344+k*15,61,329+k*15,46,348+k*15,29)
      }else if(i===1){
        rect(8,21,440,178,vgrad(21,178,'#185970','#74b4ae','#ffce84'));
        oval(347,104,55,55,'#ffda8d');
        for(let j=0;j<4;j++){
          ctx.beginPath();ctx.moveTo(0,211);
          for(let k=0;k<66;k++){
            const t=k*7.2;
            ctx.lineTo(t,148+j*18+sin(t/44+j*.96)*21+sin(t/18)*5+num(-3,3)-.09*t)
          }
          ctx.lineTo(463,211);ctx.closePath();ctx.fillStyle=['#778f80','#376764','#1f4950','#102e3b'][j];ctx.fill()
        }
        label('WEEKEND ESCAPE',32,52,18,'#fffbd9',220,'Arial,sans-serif','left');
        label(blr?'NANDI HILLS':kol?'ECO PARK':'INDIA GATE',28,93,52,'#ffffff',235,textFont,'left');
        for(const [x,y] of [[280,56],[306,72],[267,69]])line('#112f40',2,x-7,y-3,x,y,x+8,y-4)
      }else{
        rect(8,21,440,178,grad(0,0,440,180,'#121127','#331c54','#c43e66'));
        for(let k=0;k<37;k++){
          const x=269+k*4.6,len=(61+19*sin(k*.37))*num(.13,1);
          rect(x,110-len,2.8,len*2,k<18?'#ff749e':'#ffc2ad')
        }
        label(blr?'BLR':kol?'KOL':'DEL',27,93,105,'#cdff24',170,textFont,'left');
        label('RADIO',32,158,48,'#ffffff',185,'Arial,sans-serif','left');
        line('#d1f678',2,206,69,206,126)
      }
      if(night){
        rect(6,20,446,179,'#05122b48');
        for(const x of [78,228,378])glow(x,36,118,181,'#ffe7b2',.27)
      }
      ctx.restore();
      for(const x of [78,228,378]){
        rect(x-2,4,4,16,steel);rect(x-19,1,38,10,'#33353b');rect(x-19,1,38,2,'#746e61');
        if(night)bulb(x,10,29,2,'#fff0d3',.67)
      }
    })
  }
  const three=fn=>[0,1,2].map(fn);
  return {
    carts:[foodCart(0),foodCart(1)],shops:three(shops),tech:three(i=>tech(i)),facades:three(i=>tech(i,true)),housing:three(housing),
    trees:[broadleaf(0),broadleaf(1),palms(),broadleaf(3)],shrubs:three(shrubs),billboards:three(billboard)
  };
}
