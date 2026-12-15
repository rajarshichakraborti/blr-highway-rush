'use strict';
// Damage belongs to the player's run. Never change the shared showroom / traffic
// sprites. Bake stable marks in the same 300-unit space as the lamp anchors.
const damageArt=(()=>{
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let paint,last={},puff,glass;
 const level=(v,low,high)=>clamp((v-low)/(high-low),0,1);
 const corner=(d,n)=>(n<0?d.left:d.right)+d.rear*(n<0?.72:.58);
 const lamp=(d,n)=>1-.89*level(corner(d,n),10,44);

 // Tempered lens / laminated glass. A dark bevel and a fine white edge keep
 // the fissures visible against both midday skies and unlit night streets.
 function fracture(b,x,y,radius,seed,rays){
   const rnd=generator(seed);
   b.save();b.translate(x,y);b.beginPath();
   for(let i=0;i<rays;i++){
     const a=(i+rnd()*.54)*2*Math.PI/rays,r=radius*(.46+rnd()*.54);
     b.moveTo(0,0);
     for(let j=1;j<=6;j++){
       const t=a+(rnd()-.5)*.23,px=Math.cos(t)*r*j/6,py=Math.sin(t)*r*j/6;
       b.lineTo(px,py);
       if(j===2||j===4){
         const u=t+(rnd()<.5?-1:1)*.75;
         b.lineTo(px+Math.cos(u)*r*.21,py+Math.sin(u)*r*.21);b.moveTo(px,py)
       }
     }
   }
   b.lineWidth=2.1;b.strokeStyle='#071522a1';b.stroke();
   b.translate(.5,-.5);b.lineWidth=1;b.strokeStyle='#dbf7ffdd';b.stroke();b.restore()
 }

 function crease(b,x,y,width,depth,angle,seed){
   const rnd=generator(seed);
   b.save();b.translate(x,y);b.rotate(angle);b.scale(width,depth);
   // Crushed panel catches a highlight below the recessed metal.
   const shade=b.createRadialGradient(-.26,-.16,.04,0,0,1);
   shade.addColorStop(0,'#030919b8');shade.addColorStop(.47,'#11182569');shade.addColorStop(1,'#18223200');
   b.fillStyle=shade;b.fillRect(-1,-1,2,2);
   b.fillStyle=ramp(b,0,-.5,0,.6,['#101b2b00','#0a0e1d99','#f4faff68','#b6d7ef00']);
   b.beginPath();b.moveTo(-1,0);b.lineTo(-.48,-.6);b.lineTo(.9,-.13);
   b.lineTo(.37,.2);b.lineTo(-.22,.63);b.fill();b.restore();
   b.save();b.translate(x,y);b.rotate(angle);b.lineCap='round';
   for(let j=0;j<13;j++){
     const px=-width*(.16+rnd()*.84),py=(rnd()-.5)*depth*1.15;
     const len=width*(j===0?1.5:.16+rnd()*.74),thick=j<3?2.7:.55+rnd();
     b.beginPath();b.moveTo(px,py);b.lineTo(px+len*.43,py+.8);b.lineTo(px+len,py-1.4*rnd());
     b.lineWidth=thick;b.strokeStyle='#131823c9';b.stroke();
     b.save();b.translate(.6,thick*.62);b.lineWidth=thick*.49;b.strokeStyle='#e0edfae0';b.stroke();b.restore()
   }
   b.restore()
 }

 function panel(b,g,anchors){
   const d=g.damage,y=300*(1-anchors[1]),x=300*(.5-anchors[0]);
   for(const n of [-1,1]){
     const hit=corner(d,n);
     if(hit<=0)continue;
     b.save();
     if(n>0){b.translate(300,0);b.scale(-1,1)}
     const k=level(hit,0,50);
     b.globalAlpha=.52+.48*level(hit,0,14);
     crease(b,22+11*k,201+n*6,22+37*k,11+18*k,n*.14,109+n);
     if(hit>9){
       b.globalAlpha=level(hit,9,24);
       crease(b,20,y+33,26+17*k,11+13*k,-.32,217+n)
     }
     if(hit>10){
       b.globalAlpha=level(hit,10,25);
       b.translate(x,y);b.scale(1,.52);
       b.beginPath();b.ellipse(0,0,12+13*k,15+10*k,0,0,Math.PI*2);b.clip();
       b.fillStyle='#170d19bc';b.fillRect(-26,-26,52,52);
       fracture(b,-3,1,27,341+n,8)
     }
     b.restore()
   }
   if(d.rear>0){
     b.save();b.globalAlpha=.5+.5*level(d.rear,0,17);
     crease(b,142,219,35+57*level(d.rear,0,60),13+level(d.rear,0,45)*12,.05,361);
     if(d.rear>23){
       const [top,sill,upper,base]=rearGlass[g.car.sprite||g.car.id]||rearGlass.a4;
       b.beginPath();b.moveTo(upper,top);b.lineTo(300-upper,top);b.lineTo(300-base,sill);b.lineTo(base,sill);b.clip();
       b.globalAlpha=level(d.rear,23,41);fracture(b,base+38,sill-10,40+level(d.rear,23,60)*52,783,11)
     }
     b.restore()
   }
   b.globalCompositeOperation='destination-in';b.drawImage(g.sprite,0,0,300,300)
 }

 function body(c,g,cw,ch,anchors){
   const d=g.damage;
   if(!d.left&&!d.right&&!d.rear)return;
   if(!paint)paint=makeTile(480,480,b=>b.scale(1.6,1.6)).getContext('2d');
   if(last.sprite!==g.sprite||last.left!==d.left||last.right!==d.right||last.rear!==d.rear){
     paint.clearRect(0,0,300,300);
     paint.save();panel(paint,g,anchors);paint.restore();
     last={sprite:g.sprite,left:d.left,right:d.right,rear:d.rear}
   }
   c.drawImage(paint.canvas,-cw/2,-ch,cw,ch)
 }

 // The bonnet is hidden in chase view. Steam escapes from the front corner,
 // behind the roofline, instead of painting a front impact on the rear bumper.
 function steam(c,g,cw,ch){
   const d=g.damage;
   if(d.front<4)return;
   if(!puff)puff=makeTile(96,96,b=>{
     const grad=b.createRadialGradient(48,48,0,48,48,48);
     grad.addColorStop(0,'#e2edfa');grad.addColorStop(.43,'#a2acbbaa');grad.addColorStop(1,'#33445b00');
     b.fillStyle=grad;b.fillRect(0,0,96,96)
   });
   const k=level(d.front,4,55),n=d.right>d.left?1:-1,time=reduced?.matches?0:g.time;
   c.save();
   for(let i=0;i<7;i++){
     const t=(i/7+time*(.82+.38*k))%1,r=cw*(.16+t*(.16+.26*k));
     const x=n*cw*(.39+t*.13+.035*Math.sin(i*2+time*3)),y=-ch*(.54+t*(.56+.27*k));
     c.globalAlpha=(.25+.42*k)*Math.sin(Math.PI*t);
     c.drawImage(puff,x-r*.5,y-r*.5,r,r)
   }
   c.restore()
 }

 function windscreen(c,g,w,h){
   const d=g.damage;
   for(const n of [-1,1]){
     const strength=d.front*(n<0?1:.65)+(n<0?d.left:d.right)*.75;
     if(strength<18)continue;
     const size=Math.min(w*.32,h*.44)*(.54+.46*level(strength,18,55));
     // Cache one common fracture texture, flipped with different elevations.
     if(!glass)glass=makeTile(400,400,b=>fracture(b,200,200,196,538,13));
     c.save();c.translate(n<0?0:w,h*(n<0?.48:.31));c.scale(-n,1);
     c.globalAlpha=.54+.4*level(strength,18,45);
     c.drawImage(glass,-size*.31,-size*.5,size,size);c.restore()
   }
 }
 return {body,steam,lamp,windscreen}
})();
