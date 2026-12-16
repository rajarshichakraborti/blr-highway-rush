'use strict';
// Edge-to-edge walls, ten pixels per metre. The slab, parapet, lobby and
// window heads line up across the corner of each building.
const facades=(()=>{
 const sizes=[[280,440,210,10],[380,290,240,6],[240,480,190,11],[320,360,230,8]];
 const cache=new Map();
 const glass={
   day:[
    ['#436e94','#7eb0d0','#afc9cf','#739198','#355361'],
    ['#35717b','#74a9a5','#a3c5b8','#648787','#325054'],
    ['#516d84','#859aa8','#d1beaa','#a48069','#4b4845'],
    ['#324459','#54778f','#91afc0','#4c6a7d','#273a50']
   ],
   dusk:[
    ['#24436a','#6c779c','#de9982','#98594f','#303855'],
    ['#235163','#687d8c','#d7a184','#6d6563','#243444'],
    ['#454768','#9f7078','#ffc280','#c26c46','#413449'],
    ['#263350','#605873','#d5947d','#674453','#191e33']
   ],
   night:[
    ['#0a1c36','#102d50','#284668','#17334f','#071321'],
    ['#07222e','#113844','#24525b','#102e38','#091921'],
    ['#131d37','#222f48','#53424c','#392e37','#100f21'],
    ['#09101c','#0e2336','#1a3852','#112a3e','#070f1a']
   ]
 };
 function wall(style,light,face){
   const side=face==='side',id=style+light+face;
   if(cache.has(id))return cache.get(id);
   const [width,h,depth,floors]=sizes[style],w=side?depth:width;
   const image=document.createElement('canvas');image.width=w;image.height=h;
   const c=image.getContext('2d',{alpha:false});
   let seed=76173+1177*style+(side?751:0);
   const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   const night=light==='night',day=light==='day',top=21,base=h-49;
   const pitch=(base-top)/floors,bays=Math.round(w/16),unit=w/bays;
   const shade=night?'#080f1e':'#192935',metal=night?'#425366':day?'#dfdfd5':'#bcaa9f';
   const trim=night?'#6e8391':day?'#fbf9ed':'#f5cfaf',accent=['#95e8ff','#ffc07f','#ff9949','#40d5f2'][style];
   function box(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
   function grad(x,y,a,b,colors){
     const g=c.createLinearGradient(x,y,a,b);
     for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);
     return g
   }
   function stripe(x,y,a,b,width,color){
     c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   function led(x,y,a,b,color){
     if(!day){
       c.save();c.globalAlpha=night?.15:.08;box(x-1,y-3,a+2,b+6,color);
       box(x-3,y-6,a+6,b+12,color);c.restore()
     }
     box(x,y,a,b,day?trim:color)
   }
   function slab(y,t){
     box(0,y,w,t+8,grad(0,y+t,0,y+t+8,['#010817ac','#01081700']));
     box(0,y,w,t,metal);box(0,y,w,1,trim);box(0,y+t-1,w,2,shade)
   }
   function pier(x,y,b,t){
     box(x,y,t+6,b,grad(x+t,y,x+t+6,y,['#09102199','#09102100']));
     box(x,y,t,b,metal);box(x,y,1,b,trim);box(x+t-2,y,2,b,'#0f243876')
   }
   // Sky and dark tower reflections run across the whole curtain wall.
   box(0,0,w,h,grad(0,0,0,h,glass[light][style]));
   const horizon=h*(side?.41:.54);
   for(let x=-30;x<w;){
     const ww=23+rnd()*53,y=horizon+(rnd()-.5)*h*.39;
     box(x,y,ww,h-y,'#05183435');box(x+ww*.75,y,ww*.25,h-y,'#0a142a3b');
     box(x+5,y-6,ww*.44,6,'#08172e33');
     for(let v=y+6;v<h;v+=10)box(x,v,ww,2,'#13334821');
     x+=ww+1
   }
   box(0,top,w,base-top,grad(-w*.24,0,w,h*.38,['#d9f8ff00','#f6ffff24','#e7f6ff00','#fff2d429','#101a3200']));
   for(let j=0;j<3;j++){
     const x=w*(.65+j*.13);
     stripe(x,top,x-w*.46,base,unit*(j===0?2:1),night?'#c0ecff06':'#fffff419')
   }
   const warm=grad(0,0,0,pitch,['#ffdda7','#b47449','#503834']);
   const cool=grad(0,0,0,pitch,['#b2d5e2','#527889','#243652']);
   // Lighting is per suite, spanning a few adjoining panes. Office blinds,
   // ceiling lights and monitor silhouettes sit behind the glass.
   for(let i=0;i<floors;i++){
     const y=Math.round(top+pitch*i),height=Math.round(top+pitch*(i+1))-y;
     const active=rnd()*(night?.57:day?.07:.42)+.04;
     c.save();c.translate(0,y);
     for(let col=0;col<bays;){
       const suite=Math.min(bays-col,1+Math.floor(rnd()*4)),on=rnd()<active;
       const x=Math.round(col*unit),a=Math.round((col+suite)*unit)-x;
       if(on){
         c.globalAlpha=day?.38:night?.82:.65;box(x,0,a,height,rnd()<.58?warm:cool);
         c.globalAlpha=1;box(x+3,4,a-6,1.7,'#fffbe4da');
         for(let desk=x+3;desk<x+a-10;desk+=18){
           box(desk,height*.64,11,6,'#08141e91');box(desk+2,height*.47,7,5,'#091123c7')
         }
       }
       if(rnd()<.22){
         const drop=Math.round(height*(.25+rnd()*.5));
         box(x,0,a,drop,on?'#24344762':'#c0c4c334');
         for(let v=3;v<drop;v+=3)box(x,v,a,1,on?'#13263d47':'#d7e9ee34');
         box(x,drop,a,1,'#04183166')
       }
       col+=suite
     }
     for(let k=0;k<bays;k++){
       const x=Math.round(k*unit);
       box(x,0,unit,height,rnd()>.5?'#020d2116':'#f8f9ee10');
       box(x,0,1,height,night?'#020716c0':'#1e303ca3');
       if(k%3===0)box(x+1,0,1,height,'#f9ffff38');
       // Adjacent panels pick up the same sliver of reflected sky with
       // small shifts from pane to pane. Leave lit suites visible at night.
       if(!night){
         const band=(x*.46+i*3+k%3*2)%height;
         stripe(x+1,band,x+unit-1,Math.min(height-2,band+6),2.5,'#dffaff20')
       }
     }
     box(0,0,w,4,grad(0,0,0,4,['#0411286e','#03132600']));
     box(0,height-7,w,7,night?'#040e1eaf':'#0d253e7a');
     box(0,height-8,w,1,'#050e1d97');box(0,height-2,w,1,'#fcfff748');
     c.restore()
   }
   // The lower storeys reflect the darker street and trees.
   box(0,base-pitch*2,w,2*pitch,grad(0,base-pitch*2,0,base,['#06132b00','#05172662']));
   if(style===0){
     // Silver fins, a recessed service spine and a luminous crown.
     for(let j=0;j<=4;j++)pier(Math.round((w-4)*j/4),top,base-top,4);
     for(const i of [3,7])slab(Math.round(top+i*pitch)-5,5);
     const x=side?w-36:27;
     box(x,top,22,base-top,shade);
     for(let i=0;i<4;i++)pier(x+i*5,top,base-top,3)
   }else if(style===1){
     // Paired floors and open planted loggias.
     for(let j=0;j<4;j++)pier(Math.round((w-7)*j/3),top,base-top,7);
     for(let i=2;i<=floors;i+=2){
       const y=Math.round(top+i*pitch),x=Math.round((i===4?0:1)*w/3)+7;
       box(x,y-19,w/3-7,13,'#112629ca');
       for(let j=x;j<x+w/3-10;j+=4){
         const a=5+Math.floor(rnd()*9);
         box(j,y-7-a,6,a,night?'#152d28':j%3?'#395937':'#667b43')
       }
       box(x,y-10,w/3-7,4,shade);slab(y-6,7)
     }
   }else if(style===2){
     // Bronze sun breakers, with a recessed two-storey atrium.
     const brass=night?'#93604c':'#cf8550';
     for(let j=0;j<=bays;j+=2){
       const x=Math.floor(j*unit);
       box(x,top,5,base-top,'#100e1d65');box(x,top,2,base-top,brass)
     }
     const x=side?Math.round(w*.6):Math.round(w*.2),a=Math.round(w*.25);
     box(x,top,a,base-top,'#180c1b6b');
     for(let j=0;j<3;j++)box(x+j*4,top,2,base-top,brass);
     for(let j=4;j<=8;j+=4){
       const y=top+j*pitch;
       box(0,y-9,w,12,shade);led(0,y-7,w,1.5,accent)
     }
   }else{
     // Gunmetal exoskeleton outside blue glazing.
     for(let i=0;i<4;i++){
       const x=Math.round(i*(w-9)/3);
       box(x,top,9,base-top,shade);box(x+2,top,3,base-top,night?'#364760':'#637680')
     }
     for(let i=0;i<4;i++){
       const y=top+i*2*pitch;
       for(const j of [0,2]){
         const x1=4+j*(w-9)/3,x2=4+(j+1)*(w-9)/3;
         stripe(i%2?x2:x1,y,i%2?x1:x2,y+pitch*2,7,shade);
         stripe(i%2?x2:x1,y,i%2?x1:x2,y+pitch*2,3,night?'#596876':'#b5c7cf')
       }
       box(0,y,w,4,shade);if(i===2)led(0,y,w,1.5,accent)
     }
   }
   // Screened rooftop plant, aligned corner profiles and small wayfinding.
   box(0,0,w,top,shade);
   for(let i=2;i<top-3;i+=4)box(0,i,w,1.5,night?'#203348':'#566873');
   for(let i=0;i<w;i+=29)box(i,0,3,top,shade);
   box(0,0,w,2,metal);led(0,top-2,w,2,accent);
   if(!side&&(style===0||style===2)){
     const x=w-90;
     box(x,2,90,top-4,shade);
     for(let j=0;j<3;j++)stripe(x+3+j*4,15,x+7+j*4,5,2,accent);
     c.fillStyle='#f6f2dc';c.font='bold 12px Arial,sans-serif';
     c.fillText(style===0?'NILAVU':'ARC 08',x+23,15,57)
   }
   // Double-height lobby, doors, downlights and a projecting entry canopy.
   box(0,base,w,49,grad(0,base,0,h,day?['#354651','#668181','#152830']:['#946439','#ffd082','#563736']));
   for(let j=0;j<bays;j++){
     const x=Math.floor(j*unit);
     box(x,base+4,2,45,shade);box(x,base+28,unit,2,'#cfecd752');
     if(j%3===0)pier(x,base,49,6);
     if(!day)box(x+5,base+7,unit-8,2,'#fffceb')
   }
   box(0,base+16,w,2,shade);slab(base-4,7);
   const door=Math.round(w*.5)-29;
   box(door,base+15,58,34,'#101c25a6');
   for(let j=0;j<=4;j++)box(door+j*14,base+15,2,34,metal);
   box(door-12,base+10,82,6,shade);led(door-12,base+13,82,1.8,'#ffcd89');
   box(0,h-4,w,4,shade);
   if(side)box(0,0,w,h,night?'#02091f42':day?'#061a3561':'#0c1c3a64');
   cache.set(id,image);
   return image
 }
 // An independent, road-facing elevation. Keep the bilingual storefront at
 // street level only, even on shops with different numbers of upper floors.
 function streetWall(c,x,night,city,i,levels,shops){
   const kol=city==='Kolkata',del=city==='Delhi',height=levels*48;
   const base=shops?80:24,w=256;
   const lime=night?'#334356':kol?['#d9b075','#c6c9ac','#e2b092'][i]:
     del?['#cf9477','#dac1a5','#c98764'][i]:['#dbceb4','#bfd3c8','#dfaf85'][i];
   const shutter=night?'#13202f':kol?'#24564e':del?'#773f30':'#4b656d';
   const rail=night?'#111b2a':'#353332',edge=night?'#536275':'#eee0c9';
   let seed=94525+828*i+levels;
   const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   function rect(a,b,u,v,color){c.fillStyle=color;c.fillRect(a,b,u,v)}
   function shadow(y,len){
     const ramp=c.createLinearGradient(0,y,0,y+len);
     ramp.addColorStop(0,'#0e162581');ramp.addColorStop(1,'#1c253500');
     rect(0,y,w,len,ramp)
   }
   c.save();c.translate(x,0);
   rect(0,0,w,height+base,lime);
   // Monsoon stains follow slab joints and rainwater stacks.
   for(let f=0;f<levels;f++){
     const y=f*48;
     shadow(y,11);
     for(let j=0;j<35;j++)rect(Math.floor(rnd()*w),y,1+rnd()*2,rnd()*19,'#2e262217');
     for(let k=0;k<5;k++){
       const sx=10+49*k,sy=y+11,lit=night&&rnd()<.33;
       rect(sx-1,sy-1,34,27,'#31251c56');
       rect(sx,sy,32,25,rail);
       const glass=c.createLinearGradient(0,sy,0,sy+25);
       glass.addColorStop(0,lit?'#ffe6ae':night?'#233749':'#293037');
       glass.addColorStop(1,lit?'#885443':night?'#111b29':'#73909a');
       rect(sx+2,sy+2,28,21,glass);
       if(k===2&&del){
         // Perforated brick screens let light through at the stair landing.
         for(let row=0;row<6;row++)for(let col=0;col<6;col++)
           rect(sx+1+col*5+row%2,sy+1+4*row,4,3,shutter)
       }else if(kol){
         for(const dx of [1,22]){
           rect(sx+dx,sy+1,9,23,shutter);
           for(let t=3;t<23;t+=3)rect(sx+dx+1,sy+t,7,1,'#bfdec367')
         }
       }else{
         for(let dx=4;dx<32;dx+=4)rect(sx+dx,sy,1,25,rail);
         for(let dy=6;dy<25;dy+=8)rect(sx,sy+dy,32,1,rail)
       }
       rect(sx+15,sy,2,25,shutter);
       rect(sx-2,sy+25,36,5,'#281a184d');rect(sx-2,sy+25,36,2,edge);
       rect(sx-2,sy-2,36,2,edge);
       if((f+k+i)%4===0){
         rect(sx+22,sy+20,7,5,night?'#703e2c':'#b6603c');
         for(let j=0;j<5;j++)rect(sx+19+2*j,sy+15-rnd()*4,4,6,night?'#202b30':'#4c733b')
       }
     }
     rect(0,y+45,w,3,'#2d1a233a');rect(0,y+46,w,1,edge)
   }
   for(const sx of [6,97,193,248]){
     rect(sx,0,6,height,'#3723314a');rect(sx,0,2,height,edge);
     for(let y=7;y<height;y+=24)rect(sx-1,y,4,2,shutter)
   }
   if(shops)c.drawImage(shops,12,188,597,116,0,height,w,base);
   else{
     rect(0,height,w,base,shutter);
     for(let k=2;k<base;k+=4)rect(0,height+k,w,1,'#f2ddbd62');
     for(let k=0;k<=5;k++)rect(k*50,height,6,base,lime);
     shadow(height,8)
   }
   const dirt=c.createLinearGradient(0,height-18,0,height+base);
   dirt.addColorStop(0,'#17131f00');dirt.addColorStop(1,'#0d162769');
   rect(0,height-18,w,base+18,dirt);
   // One split AC condenser swatch for the protruding service units.
   const y=height+base+4;
   rect(0,y,48,28,edge);rect(1,y+1,46,26,night?'#405060':'#b8b4a9');
   for(let j=3;j<26;j+=3)rect(30,y+j,14,1,rail);
   for(let j=10;j>0;j-=2){
     c.beginPath();c.arc(15,y+14,j,0,Math.PI*2);
     c.strokeStyle=rail;c.lineWidth=1.3;c.stroke()
   }
   rect(14,y+4,2,20,rail);rect(5,y+13,20,2,rail);
   c.restore()
 }
 return {wall,streetWall}
})();
