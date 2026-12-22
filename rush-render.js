/* carprofile.js */
'use strict';
// Normalised side panels for the garage cars. The same texture coordinates
// run from rear bumper to nose, and from the roof rails to the road surface.
const carProfile=(()=>{
 const styles={
   // height/length, rear and front axles, tyre radius, spoke pairs, paint
   a4:     [.305,.222,.82,.069,5,'#f7fbff','#d1d5dc','#717a8c','#2f3645'],
   a6:     [.298,.217,.817,.068,7,'#ff6744','#b41426','#660319','#2d0615'],
   bmw:    [.305,.217,.829,.073,5,'#579aff','#155bda','#032573','#020e2a'],
   merc:   [.307,.212,.827,.071,6,'#e1e4ed','#bcbcc6','#636776','#2c2f39'],
   octavia:[.313,.226,.806,.07,5,'#679588','#15584a','#082f26','#031b15'],
   rapid:  [.334,.223,.799,.071,6,'#fffcf0','#e5e5de','#858b98','#444755'],
   city:   [.336,.217,.803,.07,5,'#eb514d','#9d141e','#50060e','#290b10'],
   macan:  [.346,.198,.797,.077,5,'#89b8f8','#1b62ca','#032a7b','#031534'],
   cayenne:[.35,.2,.796,.079,5,'#fc5651','#ac0917','#640215','#200616'],
   compass:[.371,.205,.807,.081,5,'#858551','#414929','#202912','#0b1412'],
   q3:     [.361,.197,.784,.08,5,'#ffdf7e','#f6a815','#b45406','#5c290e'],
   q5:     [.353,.206,.805,.078,5,'#599ffc','#1058cb','#0c237c','#071136'],
   q7:     [.342,.213,.8,.075,6,'#f6faff','#d8dae0','#85899d','#353c4b'],
   q7old:  [.34,.205,.8,.075,7,'#53637e','#182337','#080e1b','#030610']
 };
 const panels=new Map();
 function side(id,night,facingRight=true){
   if(id==='compasspetrol')id='compass';
   if(!Object.hasOwn(styles,id))id='a4';
   const key=id+(night?'N':'D')+(facingRight?'R':'L');
   let cv=panels.get(key);
   if(cv)return cv;
   const [ratio,r,f,radius,count,light,paint,shade,deep]=styles[id];
   cv=document.createElement('canvas');
   cv.width=768;cv.height=Math.round(768*ratio);
   const c=cv.getContext('2d');
   // Source units are 1000 by 320. Wheels are scaled separately to be circular.
   if(!facingRight){
     c.translate(cv.width,0);c.scale(-1,1);
     c.drawImage(side(id,night,true),0,0);
     if(panels.size>=12)panels.delete(panels.keys().next().value);
     panels.set(key,cv);
     return cv
   }
   c.scale(cv.width/1000,cv.height/320);
   c.lineJoin=c.lineCap='round';
   const city=id==='city',rapid=id==='rapid';
   const suv=ratio>.325&&!city&&!rapid,jeep=id==='compass',sport=id==='macan'||id==='cayenne';
   const q7=id==='q7'||id==='q7old',chunky=jeep||id==='q3';
   const rear=r*1000,front=f*1000,wr=radius*1000,wy=radius*320/ratio,y=320-wy;
   const belt=suv?121:117,rocker=suv?273:281;
   const roof=suv?(sport?id==='macan'?230:140:q7||jeep?80:110):320;
   const screen=q7?610:suv?590:city?552:rapid?581:570;
   const arch=chunky?14:7;
   const fill=(d,col,line,width=1)=>{
     const path=new Path2D(d);
     if(col){c.fillStyle=col;c.fill(path)}
     if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(path)}
     return path
   };
   const stroke=(d,col,width=1)=>fill(d,null,col,width);
   function grad(x1,y1,x2,y2,...stops){
     const g=c.createLinearGradient(x1,y1,x2,y2);
     for(const [t,col] of stops)g.addColorStop(t,col);
     return g
   }
   function oval(x,y,rx,ry,col){
     c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()
   }
   const alloy=grad(0,0,0,260,[0,'#f7fcff'],[.17,'#657180'],[.37,'#eef5f8'],[.55,'#495162'],[1,'#9197a8']);
   const rail=suv?(q7?10:8):2;
   const body=(
     suv?('M 3 167 Q 3 129 19 110 '+(id==='macan'?
       'Q 70 72 117 35 L 107 27 Q 151 11 230 8':
       'L '+(roof-40)+' 23 L '+(roof-61)+' 15 Q '+(roof-36)+' 9 '+roof+' '+rail)):
     'M 3 172 L 6 120 Q 7 109 18 108 L 108 95 '+(id==='octavia'?'L 260 17 ':rapid?'L 251 16 Q 277 6 298 5 ':city?'Q 183 24 271 9 ':'Q 234 15 277 8 ')+'Q 293 4 320 3'
   )+' Q '+(screen-86)+' -3 '+screen+' 13 Q '+(screen+51)+' 22 756 112 '+
     (sport?'Q 902 115 946 146 Q 990 162 997 204':'Q 909 124 977 152 L 999 196')+
     ' L 999 244 L 982 '+rocker+' L '+(front+wr+arch)+' '+rocker+
     ' L '+(front+wr+arch)+' '+y+' A '+(wr+arch)+' '+(wy+arch)+' 0 0 0 '+(front-wr-arch)+' '+y+
     ' L '+(front-wr-arch)+' '+rocker+' H '+(rear+wr+arch)+' V '+y+
     ' A '+(wr+arch)+' '+(wy+arch)+' 0 0 0 '+(rear-wr-arch)+' '+y+
     ' V '+rocker+' L 39 '+(rocker-6)+' L 1 238 Z';
   // Wheel wells sit under the painted arch, with a dark gap above the tyre.
   for(const x of [rear,front]){
     c.beginPath();c.ellipse(x,y,wr+arch+3,wy+arch+3,0,Math.PI,2*Math.PI);
     c.fillStyle='#090b0f';c.fill();
     c.fillRect(x-wr-arch-2,y-10,2*(wr+arch+2),rocker-y+8)
   }
   const coat=grad(0,0,0,rocker,[0,light],[.09,paint],[.23,shade],[.34,paint],[.43,light],[.47,paint],[.52,shade],[.58,paint],[.75,paint],[.91,shade],[1,deep]);
   const silhouette=fill(body,coat,deep,2);
   c.save();c.clip(silhouette);
   const landscape=grad(0,109,0,260,[0,'#ffffffff'],[.13,'#b1daf622'],[.53,'#00132a55'],[.75,'#04091477'],[1,'#dde5fe55']);
   fill('M 0 114 Q 290 96 1000 142 L 1000 259 Q 640 202 278 246 L 0 263Z',landscape);
   fill('M 198 233 Q 398 209 765 221 L 754 240 Q 536 215 227 250Z','#0c16234b');
   stroke('M 224 247 Q 526 211 785 233','#e7f7ff61',2);
   for(const [x,w] of [[3,42],[89,9],[266,42],[463,18],[567,47],[695,7],[879,41]]){
     const glint=grad(x,0,x+w,0,[0,'#d7eaff00'],[.84,'#d7eaff32'],[1,'#d7eaff0a']);
     c.save();c.transform(1,0,-.19,1,32,0);c.fillStyle=glint;c.fillRect(x,0,w,260);c.restore()
   }
   // Fold above the handles and a reflective lower skirt.
   stroke('M 16 113 Q 516 120 961 143','#f3ffffa1',2.5);
   stroke('M 18 116 Q 516 123 961 146','#0c152743',2);
   if(city){
     // The rising crease wraps the rear lamp and cuts across the door skins.
     fill('M 71 123 Q 381 129 806 185 Q 603 151 362 124 Q 241 113 71 123Z','#fcada06b');
     stroke('M 72 123 Q 396 130 811 186','#40091b97',2.4);
     stroke('M 216 248 L 750 199','#f683926f',2.8)
   }else if(rapid){
     stroke('M 7 108 Q 333 113 965 145','#fbfbffdf',3);
     stroke('M 130 233 L 817 234','#717482a6',2)
   }
   const low=rocker-(suv?27:14);
   fill('M -8 '+(low-26)+' Q 212 '+(low+10)+' 996 '+low+' L 1020 294 H 0Z',suv?'#121822':deep);
   stroke('M 33 '+(low-13)+' Q 274 '+(low+13)+' 966 '+(low+3),suv?alloy:'#deebff6e',suv?4:1.7);
   for(const x of [rear,front]){
     const arc='M '+(x-wr-arch)+' 281 V '+y+' A '+(wr+arch)+' '+(wy+arch)+' 0 0 1 '+(x+wr+arch)+' '+y+' V 281';
     stroke(arc,chunky?'#1a2029':deep,chunky?23:8);
     stroke('M '+(x-wr-arch-9)+' '+y+' A '+(wr+arch+9)+' '+(wy+arch+9)+' 0 0 1 '+(x+wr+arch+9)+' '+y,'#dce9fa70',2)
   }
   if(jeep)fill('M 32 0 H 737 V 120 H 30Z','#171d20');
   const base=suv?(sport?id==='macan'?94:66:jeep?69:54):city?157:rapid?186:174;
   const glass='M '+base+' 98 Q '+(roof-21)+' 21 '+(roof+40)+' 17 Q 423 7 '+(screen-16)+' 23 Q '+(screen+26)+' 28 721 112 Q 345 114 '+(base+5)+' 103Z';
   stroke(glass,deep,12);
   stroke(glass,jeep?'#d9e6f6':alloy,7);
   const windows=fill(glass,grad(0,6,0,117,[0,'#73889f'],[.19,'#354558'],[.4,'#18273b'],[.79,'#0b151e'],[1,'#17232e']),'#091019',2);
   c.save();c.clip(windows);
   fill('M 36 72 Q 160 130 364 77 L 395 80 L 453 63 L 490 80 L 620 55 L 656 73 L 720 45 L 731 117 H 2Z','#050b17b3');
   fill('M 31 12 H 680 Q 390 42 217 100 L 100 111Z','#b4d4ee24');
   for(const x of [118,231,280,443,576,657])fill('M '+x+' 7 h 32 l -101 125 h -32 Z','#c7eaff0b');
   for(const x of [suv?rear+7:rear+34,452]){
     const top=x+(x<400?25:9);
     stroke('M '+top+' 0 L '+x+' 119','#090e18',x<400?12:23);
     stroke('M '+(top+6)+' 0 L '+(x+6)+' 119','#c5dfff4d',1.5)
   }
   c.restore();
   const split=suv?rear+12:rear+36;
   const doors='M '+split+' 108 L '+(split+10)+' 147 Q '+(rear+95)+' 178 '+(rear+99)+' 250 L 688 250 Q 702 176 701 117 M 453 111 Q 442 193 453 251';
   stroke(doors,'#030b17d9',2);
   c.save();c.translate(2,0);stroke(doors,'#e4efff6b',1);c.restore();
   for(const x of [315,515]){
     oval(x,142,23,7,'#04112270');
     const handle='M '+(x-20)+' 141 h 40';
     stroke(handle,deep,7);stroke(handle,city||rapid?'#dce5ed':light,4);stroke(handle,'#e0edfc8f',1.5)
   }
   const lampY=suv?123:id==='a6'?139:132;
   const tail='M 0 '+(lampY-12)+' L '+(sport?85:106)+' '+(lampY-4)+' L 78 '+(lampY+19)+' L 0 '+(lampY+14)+'Z';
   fill(tail,grad(0,lampY-12,0,lampY+19,[0,'#380913'],[.5,'#cd141b'],[1,'#500119']),'#180b13',2);
   const led='M 0 '+lampY+' L 81 '+(lampY+4)+' L 70 '+(lampY+11)+' L 0 '+(lampY+8);
   stroke(led,'#ff2519',7);stroke(led,'#ffc8a6',2);
   if(rapid){
     stroke('M 9 121 L 83 125 L 68 143 L 9 141','#ffd4ae',2.8)
   }else if(city){
     stroke('M 11 124 Q 65 120 110 129 L 88 138','#fff0ce',3)
   }
   stroke('M 0 215 L 54 222','#a00510',6);
   fill('M 895 146 L 983 156 L 997 179 L 932 171Z','#10182a','#8a959e',2);
   stroke('M 911 151 L 939 166 L 995 172','#f6faff',5);
   stroke('M 961 215 H 999','#172130',16);
   stroke('M 965 216 H 995','#bbc6d8',3);
   c.restore();
   // Side mirror, rail, tyre sidewalls, brake discs and polished alloys.
   fill('M 680 116 L 666 91 L 641 90 Q 631 103 649 111 L 668 117Z','#07101a');
   fill('M 634 99 Q 633 80 662 86 Q 671 90 671 101Z',light,deep,1.6);
   stroke('M 640 101 H 668','#e9f3ff',2);
   if(suv&&id!=='macan'){
     stroke('M '+(roof+25)+' 8 L '+(roof+42)+' 3 Q 352 0 541 7 L 551 13',deep,5);
     stroke('M '+(roof+26)+' 7 L '+(roof+43)+' 2 Q 352 0 541 6',alloy,2)
   }
   for(const x of [rear,front]){
     c.save();c.translate(x,y);c.scale(wr/100,wy/100);
     const rubber=c.createRadialGradient(0,0,70,0,0,100);
     for(const [t,col] of [[0,'#12161c'],[.5,'#232934'],[.55,'#12151a'],[.85,'#282d34'],[1,'#090b0f']])rubber.addColorStop(t,col);
     oval(0,0,100,100,rubber);
     const rim=grad(-50,-65,40,75,[0,'#e6f4ff'],[.27,'#748394'],[.54,'#c1cfe2'],[.78,'#647286'],[1,'#ccd5e2']);
     const sc=chunky?.915:sport?1.06:1;c.scale(sc,sc);
     oval(0,0,75,75,rim);oval(0,0,70,70,'#070c12');oval(0,0,56,56,'#414952');oval(0,0,33,33,'#202934');
     fill('M -51 -24 L -33 -18 L -35 28 L -50 34Z',sport||id==='bmw'?'#cc3422':'#656d7c');
     for(let k=0;k<count;k++){
       c.rotate(Math.PI*2/count);
       fill('M -10 0 L -15 -33 L -28 -67 L -17 -71 L 0 -37 L 11 -71 H 24 L 11 -29 L 9 0Z',rim,'#111822',2);
       stroke('M -7 -16 L -11 -35 L -23 -68','#f7fbffbd',2);
       stroke('M 9 -22 L 15 -67','#303a49',3)
     }
     oval(0,0,21,21,rim);oval(0,0,13,13,'#141b23');oval(0,0,6,6,alloy);
     c.restore()
   }
   if(night){
     c.globalCompositeOperation='source-atop';
     c.fillStyle=grad(0,0,0,306,[0,'#507bb338'],[.4,'#07142a50'],[1,'#0208198b']);c.fillRect(0,0,1000,320);
     c.fillStyle=grad(0,0,900,0,[0,'#f64f322d'],[.28,'#618ada12'],[.6,'#030f201d'],[.9,'#fcb45c31'],[1,'#7398d640']);c.fillRect(0,0,1000,320);
     stroke(led,'#ff392d',8);stroke(led,'#ffe7d3',3);stroke('M 914 152 L 942 165 L 991 172','#dcfaff',6)
   }
   // Only a handful of cars share the projected scene at any one time.
   if(panels.size>=12)panels.delete(panels.keys().next().value);
   panels.set(key,cv);
   return cv
 }
 // The rear art is a different exposure for each vehicle. Keep its badges,
 // panel creases, dark tyres and headrests visible in the moving reflections.
 const pillarCut={
   a6:[46,47,33,75],bmw:[38,70,29,94],q3:[49,47,38,73],q5:[45,49,36,77],
   merc:[40,70,31,94],octavia:[36,66,26,94],city:[33,73,23,98],rapid:[39,66,31,88]
 };
 // Stations traced in the same normalised space as the body artwork.
 // Deck roll, bumper fold, half track and tyre half-width.
 const contours={
   a4:[91,193,124,22],a6:[101,197,123,22],q3:[108,205,126,21],
   q5:[112,201,123,23],q7:[100,200,122,22],q7old:[102,204,123,23],
   bmw:[101,191,124,22],merc:[89,190,124,24],octavia:[91,193,125,20],
   rapid:[97,195,126,19],city:[91,200,124,19],compass:[113,192,123,21],
   macan:[96,195,122,24],cayenne:[94,196,122,24]
 };
 function highlights(b,g,profile,day,wet){
   const [deck,bumper]=profile,night=g.night;
   // Nearby reflections cross the bumper faster than the distant sky.
   // Follow the curved sheet metal, leaving the number plate and badges dry.
   const yaw=(g.yaw||0)+(g.vx||0)*.016;
   const center=150+Math.sin(g.dist*.043+yaw*1.6)*119;
   const glint=night?'#ffcf92':day?'#f3ffff':'#ffc18a';
   b.save();
   for(let i=0;i<2;i++){
     const y=i?bumper:deck, x=i?300-center:center;
     b.beginPath();b.moveTo(13,y+5);b.quadraticCurveTo(150,y-6,287,y+5);
     b.strokeStyle=ramp(b,x-95,0,x+97,0,['#b8eaff00',glint,'#bbeaff00']);
     b.globalAlpha=wet?.34:night?.29:.19;b.lineWidth=i?8:6;b.stroke();
     b.globalAlpha=wet?.76:night?.72:.54;b.lineWidth=1.7;b.stroke()
   }
   b.restore()
 }
 const surrounds={bronze:'#d27b45',silver:'#e2efff',gold:'#ffbe36'};
 function coat(c,g,car,w,h,day,detail,anchors,offset,belt){
   const b=exposure.paint,night=g.night,wet=prefs.rain,id=g.car.sprite||g.car.id;
   const width=detail?car.naturalWidth:300,height=detail?car.naturalHeight:Math.round(300*h/w);
   if(b.canvas.width!==width||b.canvas.height!==height){
     b.canvas.width=width;b.canvas.height=height;
     b.setTransform(width/300,0,0,height/300,0,0)
   }
   b.clearRect(0,0,300,300);
   b.drawImage(car,0,0,300,300);
   b.save();b.globalCompositeOperation='source-atop';
   const shape=rearGlass[id];
   if(shape){
       if(detail)glassReflection(b,g);
       const [top,sill,inset,base]=shape;
       b.save();b.beginPath();b.moveTo(inset,top+4);
       b.quadraticCurveTo(150,top-3,300-inset,top+4);
       b.quadraticCurveTo(307-inset,top+9,300-base,sill);
       b.quadraticCurveTo(150,sill-4,base,sill);
       b.quadraticCurveTo(inset-7,top+9,inset,top+4);b.clip();
       // Restore some transmitted light from inside the cabin over the
       // reflected skyline. The windscreen never behaves as a solid mirror.
       if(detail){
         b.globalAlpha=night?.38:day?.4:.5;
         b.drawImage(car,0,0,300,300);b.globalAlpha=1
       }else{
         // Reduced resolution keeps a polarised horizon without requesting
         // district textures or rendering an extra full-size car.
         const x=150+112*Math.sin(g.dist*.051+(g.yaw||0)*2.3);
         b.fillStyle=ramp(b,x-89,top,x+81,sill,['#c2eaff00',night?'#ffce8b62':'#bce9ff70','#e8fdff00']);
         b.fillRect(0,top,300,sill-top)
       }
       b.fillStyle=ramp(b,0,top,0,sill,[night?'#4c86cb55':'#6eafe44c','#0a142210','#040c1b7a']);
       b.fillRect(0,top,300,sill-top);b.restore()
   }
   const phase=g.dist/38+.02*g.x;
   const pool=Math.pow(.5+.5*Math.cos(phase*2*Math.PI),3);
   // Key light strikes the shoulder, while the vertical boot face and
   // underside see less sky. Shade the base first, then add rim light.
   b.fillStyle=night?'#02092a91':wet?'#0c203847':day?'#1124420b':'#140d2931';
   b.fillRect(0,0,300,300);
   b.fillStyle=ramp(b,0,0,0,294,[night?'#6083d341':day?'#b1dfff1a':'#ffb97c2e',
     '#10182604','#07132226','#10182808','#00041099']);
   b.fillRect(0,0,300,300);
   const edge=b.createLinearGradient(0,0,300,0);
   edge.addColorStop(0,night?'#5d9bff84':'#6490bd51');edge.addColorStop(.075,'#1b2d433e');
   edge.addColorStop(.2,'#10192700');edge.addColorStop(.78,'#39253e00');
   edge.addColorStop(.936,'#2b162632');edge.addColorStop(1,day?'#f8f6e745':'#ff9d5458');
   b.fillStyle=edge;b.fillRect(0,0,300,242);
   if(detail){
     b.globalAlpha=night?.065+.28*pool:.028+.054*pool;
     const x=(phase-Math.floor(phase))*630-107+(g.yaw||0)*90;
     b.fillStyle=ramp(b,x-70,0,x+38,67,['#feffff00',night?'#ffd39a':'#f4fbff','#ffffff00']);
     b.fillRect(0,0,300,210)
   }
   highlights(b,g,contours[id]||contours.a4,day,wet);
   const trim=surrounds[g.vanity];
   if(typeof trim==='string'&&g.vanityBox&&car.naturalWidth&&car.naturalHeight){
     // The garage records landmarks in the original sprite coordinates.
     const [x,y,pw,ph]=g.vanityBox;
     b.save();b.scale(300/car.naturalWidth,300/car.naturalHeight);
     b.strokeStyle=trim;b.lineWidth=6;b.strokeRect(x-3,y-3,pw+6,ph+6);
     b.strokeStyle='#fffbd1bf';b.lineWidth=1;b.strokeRect(x-5,y-5,pw+10,ph+10);
     b.restore()
   }
   b.restore();
   if(g.damage?.total>0){
     b.save();b.translate(150,300);damageArt.body(b,g,300,300,anchors);b.restore()
   }
   // When the flank rolls into view, its own mirror replaces the near
   // one in the rear projection. Clip the latter against the C-pillar.
   const cut=pillarCut[g.car.sprite||g.car.id];
   if(cut&&Math.abs(offset)>w*.012){
     const [topX,top,bottomX,bottom]=cut;
     b.save();b.translate(offset>0?300:0,0);b.scale(offset>0?-1:1,300/284);
     b.globalAlpha=clamp((Math.abs(offset)/w-.012)*52,0,1);
     b.globalCompositeOperation='destination-out';b.fillStyle='#000';
     b.beginPath();b.moveTo(0,top);b.lineTo(topX,top);b.lineTo(bottomX,bottom);
     b.lineTo(0,bottom);b.fill();b.restore()
   }
   if(Math.abs(offset)<.6){
     c.drawImage(b.canvas,-w/2,-h,w,h)
   }else{
     const y=height*belt,base=h*(belt-1);
     c.drawImage(b.canvas,0,y,width,height-y,-w/2,base,w,-base);
     c.save();c.translate(0,base);c.transform(1,0,-offset/(h*belt),1,0,0);
     c.drawImage(b.canvas,0,0,width,y,-w/2,-h*belt,w,h*belt+.35);
     c.restore()
   }
 }
 // Extra mirrors only where the original rear view lacks visible housings.
 const mirrorY={a4:66,macan:70,cayenne:65,q7:74,q7old:76,compass:71};
 function mirrors(c,g,id,w,h){
   if(!mirrorY[id])return;
   const [, , , , ,coat]=styles[id];
   for(const n of [-1,1]){
     // The flank drawn by street3D already includes the near mirror.
     const turn=(g.yaw||0)*.8+g.vx*.022+g.steer*.098*clamp(g.v/50,0,1);
     const reveal=visualStyle==='3d'?clamp(1.38-Math.abs(turn)*12,0,1):1;
     c.save();c.scale(-n*w/300,h/284);c.translate(-151,mirrorY[id]-284);
     c.translate(n*turn*44,0);c.globalAlpha*=reveal;
     c.fillStyle='#0a0d14';c.beginPath();c.moveTo(36,20);c.lineTo(15,17);
     c.quadraticCurveTo(1,16,1,8);c.quadraticCurveTo(1,-3,19,0);
     c.lineTo(29,4);c.lineTo(31,13);c.lineTo(39,13);c.fill();
     c.fillStyle=ramp(c,0,1,0,16,[g.night?'#5e7294':coat,'#222933','#0f161c']);
     c.beginPath();c.moveTo(27,5);c.quadraticCurveTo(0,-4,3,10);
     c.quadraticCurveTo(3,15,24,14);c.fill();c.restore()
   }
 }
 function contact(c,g,w,h,day,spacing,braking){
   c.save();
   // Project a soft cast shadow away from the sun plus a much narrower,
   // darker contact patch directly under each tyre, even at full steering.
   const sun=g.night||prefs.rain?0:day?.15:.24;
   const [,,track,half]=contours[g.car.sprite||g.car.id]||contours.a4;
   if(sun){
     c.globalAlpha=.48;
     c.drawImage(exposure.contact,-w*(.86+sun),-w*.34,w*1.72,w*.5)
   }
   c.globalAlpha=.96;
   c.drawImage(exposure.contact,-w*.744,-w*.19,w*1.488,w*.269);
   for(const n of [-1,1]){
     const x=n*w*track/300,patch=w*half/300;
     c.drawImage(exposure.contact,x-patch*1.92,-w*.033,patch*3.84,w*.055);
     if(!braking&&!g.night)continue;
     c.save();c.globalCompositeOperation='lighter';
     c.globalAlpha=(braking?g.night?.41:.16:.095)*(g.damage?.total?damageArt.lamp(g.damage,n):1);
     c.translate(n*spacing*w,0);c.transform(1,0,.13*n-.04*g.vx,1,0,0);
     c.drawImage(exposure.red,-w*.26,-h*.14,w*.52,h*.282);
     if(prefs.rain){
       c.drawImage(exposure.red,-w*.109,-h*.16,w*.218,h*.95);
       c.drawImage(exposure.red,-w*.034,-h*.12,w*.068,h*1.21)
     }
     c.restore()
   }
   c.restore()
 }
 // Left-hand lamp centre lines traced over each silhouette, in a 300x284
 // reference rectangle. Mirror them about the plate for the right-hand side.
 const signatures={
   a4:'M16 111 L17 118 Q21 121 30 120 L57 120 L83 115',
   a6:'M24 123 L25 137 L89 137 L94 130 M25 146 L26 141 L89 141',
   bmw:'M23 118 L24 130 Q24 133 33 134 L92 138',
   merc:'M24 106 Q45 109 50 117 L22 113 M21 120 L52 125 L57 134 L24 129',
   q3:'M22 116 L22 130 L85 130 M22 131 L22 137 L41 137',
   q5:'M23 139 L31 132 L89 132 L82 122',
   q7:'M24 106 L24 116 L79 116 M22 123 L25 120 L77 120 M48 106 L49 116',
   q7old:'M24 108 L25 122 Q26 128 37 128 L56 127 L68 118 L82 118',
   compass:'M17 109 L17 123 Q20 130 42 123 M48 121 L69 121 L76 111',
   octavia:'M45 112 L18 113 L18 132 L46 136',
   rapid:'M43 121 L22 122 Q18 123 18 130 L18 148 Q19 152 50 152',
   city:'M14 112 L72 118 M14 117 L14 130 L44 132',
   cayenne:'M19 107 L39 107 M46 108 L68 108',
   macan:'M15 109 L70 109 M15 117 L74 117'
 };
 const lenses=new Map();
 function lamps(c,g,id,w,h,anchors,braking,offset,belt){
   const [spacing,level,stop]=anchors;
   if(!lenses.has(id))lenses.set(id,new Path2D(signatures[id]||signatures.a4));
   c.save();c.globalCompositeOperation='lighter';
   if(braking){
     const y=-h*stop,x=offset*Math.max(0,1-(1-stop)/belt);
     c.globalAlpha=.68;
     c.drawImage(exposure.red,x-w*.17,y-w*.029,w*.34,w*.058);
     c.fillStyle='#ff4420';c.fillRect(x-w*.081,y-w*.004,w*.162,Math.max(1,w*.008))
   }
   const time=g.time||0,impact=g.crashFX,age=time-(impact?.t??-10);
   const hazard=impact?.force>.45&&age>=0&&age<2.5;
   const on=Math.floor(time*2)%2===0;
   for(const n of [-1,1]){
     c.save();
     const brightness=g.damage?.total?damageArt.lamp(g.damage,n):1;
     c.globalAlpha=brightness*(braking?.64:g.night?.24:prefs.rain?.13:.052);
     c.drawImage(exposure.red,n*spacing*w-w*.194,-h*level-w*.084,w*.388,w*.168);
     c.scale(-n*w/300,h/284);c.translate(-150,-284);
     c.lineJoin='round';c.lineCap='round';
     c.strokeStyle='#ff1808';c.lineWidth=9;c.globalAlpha*=.59;c.stroke(lenses.get(id));
     c.lineWidth=braking?3.75:2.2;
     c.globalAlpha=brightness*(braking?.98:g.night?.72:prefs.rain?.43:.28);
     c.strokeStyle=braking?'#ff8062':'#ff250d';c.stroke(lenses.get(id));
     c.restore()
     if(on&&(hazard||g.indicator===n)){
       c.save();c.globalAlpha=brightness;c.globalCompositeOperation='source-over';
       c.fillStyle='#ffac18';
       for(let j=-1;j<=1;j++)c.fillRect(n*spacing*w+(j*.035-.014)*w,-h*level+.014*h,.029*w,Math.max(2,h*.017));
       c.restore()
     }
   }
   c.restore()
 }
 function rear(c,g,car,w,h,day,speed,anchors,detail,offset=0){
   const id=g.car.sprite||g.car.id,brake=!!(g.brake||g.assistBraking);
   const belt=((rearGlass[id]||rearGlass.a4)[1]+3)/300;
   contact(c,g,w,h,day,anchors[0],brake);
   // Boost is conveyed by the chase camera. Retain spray, dirt and sparks
   // while avoiding synthetic jet trails under the rear wheels.
   tyreWake(c,g.boost?{rough:g.rough,wall:g.wall,flash:g.flash,v:g.v,x:g.x,time:g.time,
     drift:g.drift,brake:g.brake,vx:g.vx,dist:g.dist}:g,w,h,speed);
   if(g.damage?.total>0)damageArt.steam(c,g,w,h);
   mirrors(c,g,id,w,h);
   coat(c,g,car,w,h,day,detail,anchors,offset,belt);
   lamps(c,g,id,w,h,anchors,brake,offset,belt)
 }
 return {side,rear}
})();

;
/* coachwork.js */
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

;
/* facades.js */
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

;
/* street3d.js */
'use strict';
// Units are road metres. +Z goes down the road, +Y down the screen.
// Use the track camera for every mesh so the old brake, wheel and contact
// anchors stay registered to the same coordinates used by the simulation.
const street3D=(()=>{
 const {Vector,rotateXYZmatrix,getWorldWrtCameraMatrix,multiply4x4matrix}=bare3D;
 const deg=180/Math.PI;
 const frame={};
 function begin(w,h,focal,horizon,day,heading,scale){
   Object.assign(frame,{w,h,focal,horizon,day,heading,scale});
 }
 function model(x,y,u,angle,limit=Infinity){
   const F=frame.focal,horizon=Math.max(frame.horizon,y-u*limit);
   const view=getWorldWrtCameraMatrix({x:(frame.w/2-x)/u,y:(horizon-y)/u,z:-F/u},{x:0,y:0,z:0});
   const pose=multiply4x4matrix(view,rotateXYZmatrix({x:0,y:angle*deg,z:0}));
   const centre=frame.w/2-x,axis=horizon-y;
   return (a,b,d)=>{
     const v=new Vector(a,-b,d).transform(pose);
     // Clip the near end of architecture as the camera passes its corner.
     if(v.z<.45)v.z=.45;
     const p=v.project(F);
     p.x+=centre;p.y+=axis;p.z=v.z;
     return p
   }
 }
 function polygon(c,fill,...vs){
   c.beginPath();c.moveTo(vs[0].x,vs[0].y);
   for(let i=1;i<vs.length;i++)c.lineTo(vs[i].x,vs[i].y);
   c.closePath();c.fillStyle=fill;c.fill()
 }
 // A vertical face has a straight vertical axis even after a yaw rotation.
 // Inverse-depth interpolation along its screen width keeps window spacing,
 // tyres and door pillars correct. Only near faces need more than a few strips.
 function wall(c,tex,a,b,h1,h2,offset,hard,taper=0){
   if(b.x-a.x<.55||a.x+offset>=frame.w||b.x+offset<=0)return;
   const width=b.x-a.x;
   const left=Math.max(0,-(a.x+offset)/width),right=Math.min(1,(frame.w-offset-a.x)/width);
   const span=width*(right-left),delta=Math.abs(h2-h1)*(right-left);
   const close=!hard&&Math.max(h1,h2)>115;
   const n=Math.max(1,Math.min(frame.scale<.72?10:close?36:26,
     Math.ceil(span/(hard?21:close?2.2:9)),Math.ceil(delta/(hard?12:close?1.5:3.4))));
   const texX=t=>tex.width*t*a.z/(b.z+(a.z-b.z)*t);
   const dy=b.y-a.y,slope=(dy-(h2-h1)*.5)/width;
   c.save();
   if(hard){
     c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(b.x,b.y-h2);c.lineTo(a.x,a.y-h1);c.closePath();c.clip()
   }
   for(let i=0;i<n;i++){
     const t=left+i*(right-left)/n,s=left+(i+1)*(right-left)/n;
     const base=a.y+t*dy+(s-t)*(h2-h1)*.25,H=h1+(h2-h1)*(t+s)*.5;
     const u=texX(t),du=texX(s)-u;
     if(!(du>0&&H>0))continue;
     c.save();c.transform(1,slope,0,1,a.x+width*t,base);
     const strip=width*(s-t)+.56;
     if(taper){
       // Above the beltline the greenhouse narrows towards the roof.
       // Follow the projected pillar instead of standing the windows upright.
       const belt=.39;
       c.drawImage(tex,u,belt*tex.height,du,(1-belt)*tex.height,0,(belt-1)*H,strip,(1-belt)*H);
       c.restore();c.save();
       const sillSlope=clamp((dy-(h2-h1)*(1-belt*.5))/width,-1.3,1.3);
       c.transform(1,sillSlope,-taper/belt,1,a.x+width*t+taper*(belt-1)*H/belt,
         a.y+t*dy+(s-t)*(h2-h1)*(1-belt*.5)*.5);
       c.drawImage(tex,u,0,du,belt*tex.height,0,-H,strip,belt*H+.35)
     }else c.drawImage(tex,u,0,du,tex.height,0,-H,strip,H);
     c.restore()
   }
   c.restore()
 }
 const blocks=[[28,44,21],[38,29,24],[24,48,19],[32,36,23]];
 const fronts=new Map();
 function office(c,g,o,p,x,y,index){
   const key=Math.abs(Math.floor(o.z/30)+g.index*5+(o.x>0?1:0));
   const style=key%4,light=g.night?'night':frame.day?'day':'dusk';
   const [w,h,l]=blocks[style],width=o.w,height=o.banner?o.art.height*width/o.art.width:h*width/w,depth=Math.min(26,l*width/w);
   // Keep buildings rigid on bends, anchored to the road tangent at their base.
   const turn=clamp((g.path.heading[Math.floor(o.z)]||0)-frame.heading,-.22,.22);
   const point=model(x,y,p.u,turn),a=-width*.5,b=width*.5,near=o.banner?0:-depth*.84,far=near+depth;
   const lb=point(a,0,near),rb=point(b,0,near),lf=point(a,0,far),rf=point(b,0,far);
   const left=Math.min(lb.x,lf.x),right=Math.max(rb.x,rf.x);
   if(x+right<0||x+left>frame.w)return;
   const F=frame.focal*height;
   c.save();c.translate(x,y);
   if(lf.x<lb.x-.5)wall(c,facades.wall(style,light,'side'),lf,lb,F/lf.z,F/lb.z,x,true);
   if(rf.x>rb.x+.5)wall(c,facades.wall(style,light,'side'),rb,rf,F/rb.z,F/rf.z,x,true);
   if(rb.x>lb.x&&lb.x+x<frame.w&&rb.x+x>0){
     if(o.banner){
       wall(c,o.art,lb,rb,F/lb.z,F/rb.z,x,true);
       c.restore();return
     }
     const id=style+'/'+light+'/'+index+'/'+g.route.city;
     if(!fronts.has(id)){
       const image=facades.wall(style,light,'front');
       // The original hoardings remain on the new buildings.
       const art=makeTile(image.width,image.height,b=>{
         b.drawImage(image,0,0);
         const pw=image.width*.61;
         paintHoarding(b,(image.width-pw)*.5,image.height*.53,pw,pw*140/480,index,g.night,g.route.city)
       });
       if(fronts.size>=12)fronts.delete(fronts.keys().next().value);
       fronts.set(id,art)
     }
     wall(c,fronts.get(id),lb,rb,F/lb.z,F/rb.z,x,true)
   }
   c.restore()
 }
 // length, longitudinal roof start/end, half roof width, side shoulder,
 // body paint. The rear art and side paint share the same bumper height.
 const traffic={
   bus:[10.5,.01,.99,.48,.49,'#4297e2'],
   school:[8,.01,.99,.48,.49,'#ecad25'],
   truck:[8,.02,.72,.465,.48,'#486171'],
   auto:[2.7,.04,.70,.435,.47,'#ffc72f'],
   thar:[4,.075,.632,.372,.429,'#292d36'],
   creta:[4.3,.085,.615,.36,.426,'#d2d9df'],
   cab:[4.4,.255,.575,.32,.435,'#e8e9e7'],
   van:[4.35,.05,.745,.39,.43,'#c8d3dc']
 };
 const player={
   a4:[4.70,.32,.57,.365,.469,'#d6d9e2'],a6:[4.93,.32,.57,.365,.463,'#bd3933'],
   q3:[4.39,.11,.59,.385,.46,'#ffb123'],q5:[4.66,.11,.59,.385,.46,'#1656bb'],
   q7:[5.05,.08,.61,.395,.46,'#dbe1e2'],q7old:[5.09,.08,.61,.395,.46,'#142036'],
   bmw:[4.71,.32,.57,.365,.46,'#155acd'],merc:[4.92,.32,.57,.365,.46,'#c6c6c6'],
   macan:[4.7,.23,.56,.37,.46,'#0751bc'],cayenne:[4.9,.14,.59,.385,.46,'#902129'],
   compass:[4.4,.08,.59,.395,.46,'#2a3630'],octavia:[4.67,.32,.57,.365,.46,'#20533f'],
   rapid:[4.41,.32,.57,.365,.46,'#d6d9e2'],city:[4.44,.32,.57,.365,.46,'#a31225']
 };
 function shell(c,g,id,spec,car,x,y,w,h,u,angle){
   const [len,start,end,cap,shoulder,paint]=spec;
   const width=w/u,height=h/u*(car?.934:1),L=len*start,R=len*end,K=width*(car?cap-.043:cap),S=width*shoulder;
   const point=model(x,y,u,angle,height+(car?.25:1.05));
   const a=point(-S,0,0),b=point(S,0,0),d=point(-S,0,len),e=point(S,0,len);
   
   const l=point(-K,height,L),r=point(K,height,L),s=point(-K*.96,height,R),t=point(K*.96,height,R);
   const side=d.x<a.x? -1:e.x>b.x?1:0;
   const show=side<0?a.x-d.x:e.x-b.x;
   const coach=id==='bus'||id==='school',box=coach||id==='truck';
   const active=g.night?'#111c3883':frame.day?'#ecffff20':'#ff8c4312';
   const lit=n=>n<0?'#9ccdff':'#ffc985';
   const high=1/Math.max(.6,frame.scale);
   c.save();
   polygon(c,'#070a1294',a,b,e,d);
   // Taper the greenhouse towards the roof, with a dark windshield ahead.
   const windshield=z=>point(z*S*.93,height*.59,Math.min(.91,end+.16)*len);
   const lip=box?K:Math.min(K,width*.322);
   if(!box){
     const u1=windshield(-1),u2=windshield(1);
     if(u1.y<s.y||u2.y<t.y)polygon(c,'#213342',s,t,u2,u1);
     for(const n of [-1,1]){
       if(car&&side!==n)continue;
       const near=n<0?l:r,far=n<0?s:t;
       const edge=point(n*S*.92,height*.62,L*.63);
       const pillar=point(n*lip,height*.953,0);
       polygon(c,'#1b2836',pillar,near,far,windshield(n),edge);
       const foot=point(n*width*.25,height*.79,0);
       if(car){
         // A full pillar, seen in perspective. The legacy near-edge strip
         // folded over the side glass at large yaw and flashed solid white.
         const tint=c.createLinearGradient(near.x,near.y,edge.x,edge.y);
         tint.addColorStop(0,g.night?'#304260':'#63839b');
         tint.addColorStop(.42,g.night?'#101829':'#263748');tint.addColorStop(1,'#0c1420');
         polygon(c,tint,pillar,near,far,windshield(n),edge,foot);
         const sill=point(n*S,height*.591,L*.36);
         polygon(c,paint,pillar,near,sill,foot);
         polygon(c,g.night?'#08142bcc':'#18263e66',pillar,near,sill,foot)
       }else polygon(c,paint,pillar,near,point(n*K*.94,height*.96,L),edge,foot)
     }
   }
   if(side&&show>.75){
     const tex=car?carProfile.side(id,g.night,side>0):coachwork.side(id,g.night,g.route.city==='Delhi',side>0,g.route.city==='Kolkata');
     const A=side<0?d:b,B=side<0?a:e;
     wall(c,tex,A,B,height*frame.focal/A.z,height*frame.focal/B.z,x,false,car?-side*(S-K)/height:0);
   }
   // The rear photo already contains the backlight. Bridge its crown to
   // the roof, then place the glass insert on the sloping roof plane.
   const lb=point(-lip,height*.953,car?L*.76:0),rb=point(lip,height*.953,car?L*.76:0);
   const back=c.createLinearGradient(lb.x,lb.y,r.x,r.y);
   for(const [q,col] of [[0,'#445469'],[.06,paint],[.35,paint],[.84,paint],[.97,paint],[1,'#657789']])back.addColorStop(q,col);
   polygon(c,back,lb,rb,r,l);
   polygon(c,active,lb,rb,r,l);
   if(s.y<l.y||t.y<r.y){
     const coat=c.createLinearGradient(l.x,l.y,r.x,r.y);
     for(const [q,k] of [[0,'#253246'],[.065,paint],[.16,paint],[.53,paint],[.89,paint],[.96,paint],[1,'#363d4e']])coat.addColorStop(q,k);
     polygon(c,coat,l,r,t,s);
     const glass=c.createLinearGradient(l.x,l.y,t.x,t.y);
     glass.addColorStop(0,g.night?'#111a33cf':'#63758f89');glass.addColorStop(.34,g.night?'#29436b88':'#edfaff56');
     glass.addColorStop(.71,active);glass.addColorStop(1,g.night?'#7276a988':'#fff3d87d');
     polygon(c,glass,l,r,t,s);
     const patch=(start,end,width,colour)=>{
       const q=K*width,z=L+(R-L)*start,Z=L+(R-L)*end;
       polygon(c,colour,point(-q,height,z),point(q,height,z),point(q*.98,height,Z),point(-q*.98,height,Z))
     };
     if(coach){
       patch(.18,.32,.6,'#a6b3c4');patch(.19,.29,.54,'#58677a');
       patch(.67,.76,.53,'#8596aa')
     }else if(id==='truck'){
       for(let i=1;i<7;i++)patch(i/7,i/7+.016,.94,'#111e3166')
     }else if(car||id==='creta'){
       patch(.22,.91,.84,'#1a2533');
       patch(.28,.88,.81,g.night?'#223048':'#435667');
       patch(.31,.41,.806,g.night?'#6681a846':'#aac5dd38')
     }
     if(w>44*high){
       for(let n of [-1,1]){
         const edge=n<0?l:r,tip=n<0?s:t;
         c.lineWidth=Math.max(.6,w*.006);c.strokeStyle=lit(n)+'a5';
         c.beginPath();c.moveTo(edge.x,edge.y);c.lineTo(tip.x,tip.y);c.stroke()
       }
     }
   }
   c.restore()
 }
 function vehicle(c,g,o,x,y,w,h,u){
   const car=!!o.rival,id=car?o.car?.sprite||o.car?.id:o.type;
   const spec=car?player[id]:traffic[id];
   if(!spec||o.opposing||o.ghost||o.type==='person'||w<8||o.z-g.dist>(frame.scale<.72?50:105))return;
   const tangent=(g.path.heading[Math.floor(o.z)]||0)-frame.heading;
   const pose=clamp(tangent+(o.lean||0)*2.3+(o.vx||0)*.02,-.41,.41);
   c.save();c.translate(x,y);
   shell(c,g,id,spec,car,x,y,w,h,u,pose);
   c.restore()
 }
 function chase(c,g,x,y,w,h,u){
   const id=g.car.sprite||g.car.id,spec=player[id];
   if(!spec)return;
   const steer=g.steer*clamp(g.v/50,0,1);
   const angle=clamp(steer*.098+g.vx*.022+(g.yaw||0)*.8,-.33,.33);
   // At this low angle the rear art already covers the whole silhouette
   // straight ahead. Fade in only once there is a visible flank.
   const turn=Math.abs(angle+(x-frame.w/2)/frame.focal);
   if(turn>.025){
     c.save();c.globalAlpha*=clamp((turn-.025)/.052,0,1);
     shell(c,g,id,spec,true,x,y,w,h,u,angle);
     c.restore()
   }
   // Rear bumper is the anchor for damage, lamp flares and tyre spray.
   c.transform(Math.cos(angle),Math.sin(angle)*Math.min(y-frame.horizon,h*.934+.25*u)/frame.focal,0,1,0,0);
   // Project the centre of the roof's trailing edge separately from the
   // tailgate. A sloping rear window moves much further than a vertical one.
   const depth=spec[0]*spec[1]*u;
   return clamp(depth*(Math.sin(angle)-(x-frame.w/2)/frame.focal)/
     (1+depth*Math.cos(angle)/frame.focal),-.153*w,.153*w)
 }
 return {begin,office,vehicle,chase}
})();

;
/* scenic1000.js */
/* Highway Rush photographic layers. Local signs and addresses are authored
   by the route. These plates supply masonry, foliage and the distant skyline. */
(()=>{
 'use strict';
 const images=Object.create(null),flatViews=new WeakMap(),drives=new WeakMap();
 const cityIndex={Bengaluru:0,Kolkata:1,Mumbai:2,Delhi:3};
 const clamp=x=>Math.max(0,Math.min(1,x));
 const atlas=city=>images[city==='Kolkata'||city==='Mumbai'?'port':'fronts'];
 function canvas(w,h){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   return cv.getContext('2d')
 }
 // If a slow connection finishes after launch, switch only lots which
 // were outside the sight line at that instant. Passing a stop, reversing
 // or switching camera never retextures the block in front of the player.
 function active(g,o,tree){
   const source=tree?images.grove:atlas(g.route.city);
   if(!source)return false;
   if(g.publicReel)return true;
   let drive=drives.get(g);
   if(!drive){drive={};drives.set(g,drive)}
   const key=tree?'grove':'street';
   if(drive[key]===undefined)drive[key]=g.time>.45&&g.dist>4?g.dist+260:-Infinity;
   return o.z>=drive[key]
 }
 function paintBlock(c,art,shop,city,i,night,offset=0){
   const image=atlas(city);
   if(!image)return;
   const slice=image.width*.25,H=image.height;
   const cols=city==='Kolkata'?[0,1,3,0]:city==='Mumbai'?[2,3,0,1]:city==='Delhi'?[2,0,3,1]:[1,3,2,0];
   const variant=n=>cols[(i+n)%4];
   c.save();
   function panel(n,y0,y1,x,y,w,h){
     c.globalAlpha=night?.36:1;
     c.drawImage(image,variant(n)*slice+3,y0*H,slice-6,(y1-y0)*H,x,y,w,h);
     if(night){
       c.globalAlpha=.22;c.fillStyle='#05142f';c.fillRect(x,y,w,h)
     }
   }
   if(shop){
     let x=12;
     for(const [j,w] of [[224,170,203],[158,260,179],[219,159,219]][i].entries()){
       const levels=2-(j+i)%2,top=190-levels*63;
       panel(j,levels===1?.343:.006,.68,x+20,top,w,187-top);
       // The shopkeeper's bilingual nameboard and scalloped canopy stay
       // intact. Put glazed doors and shelving behind the actual awning.
       panel(j,.754,.991,x+20,242,w,49);
       x+=w
     }
   }else{
     const floors=[4,7,3][i],y=55,step=(art.height-55)/floors;
     for(let k=0;k<floors;k++)for(let bay=0;bay<2;bay++){
       const w=(art.width-16)/2;
       const row=k===floors-1?2:k%2;
       panel(bay,row===2?.667:row*.333+.008,row===2?.994:(row+1)*.333,27+bay*w,y+k*step,w+.6,step+.5)
     }
   }
   // Returns face the road. Recesses and rain streaks continue around
   // the physical balconies and air-conditioner cages in the 3D model.
   if(offset){
     const floors=shop?2:[4,7,3][i];
     for(let row=0;row<floors;row++)for(let j=0;j<2;j++){
       panel(j+1,row%2?.344:.008,row%2?.658:.339,offset+j*128,row*48,128,48);
       c.globalAlpha=1;c.fillStyle='#2a211b47';c.fillRect(offset+j*128,row*48,128,4)
     }
   }
   c.restore()
 }
 // Reuse the game's existing leaf and bark material. The first two clusters
 // are photographic, the tabebuia blooms, hedges and bark still use the
 // original texture coordinates. Entire crowns occupy a separate lower row.
 function foliage(original){
   const g=canvas(1024,896),image=images.grove;
   g.drawImage(original.canvas,0,0);
   const cuts=[0,.389,.607,1];
   for(let j=0;j<3;j++){
     const x=Math.round(cuts[j]*image.width),w=Math.round(cuts[j+1]*image.width)-x;
     g.drawImage(image,x,0,w,image.height,2+j*340,515,337,378);
     if(j===1)continue;
     const left=j?256:0;
     g.clearRect(left,0,256,256);
     g.drawImage(image,x,0,w,image.height*.65,left+2,1,252,248);
     // Feather the cut under each branch to avoid visible rectangular edges.
     g.save();g.globalCompositeOperation='destination-in';
     const fade=g.createLinearGradient(0,156,0,250);
     fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
     g.fillStyle=fade;g.fillRect(left,156,256,98);g.restore()
   }
   return g
 }
 function flat(g,o,art,scene){
   if(!scene||!art||o.type||o.banner||o.restaurant)return art;
   const tree=scene.trees.indexOf(art),shop=scene.shops.indexOf(art),home=scene.housing.indexOf(art);
   if(tree<0&&shop<0&&home<0||!active(g,o,tree>=0))return art;
   if(flatViews.has(art))return flatViews.get(art);
   const c=canvas(tree>=0?art.width:art.width+20,art.height);
   if(tree>=0){
     const source=images.grove,n=tree===2?1:tree===0?0:2;
     const cuts=[0,.389,.607,1];
     c.drawImage(source,source.width*cuts[n],0,source.width*(cuts[n+1]-cuts[n]),source.height,0,0,c.canvas.width,art.height);
     if(g.night){c.globalCompositeOperation='source-atop';c.fillStyle='#071827af';c.fillRect(0,0,c.canvas.width,art.height)}
   }else{
     c.drawImage(art,20,0);paintBlock(c,art,shop>=0,g.route.city,Math.max(shop,home),g.night);
     const out=canvas(art.width,art.height);out.drawImage(c.canvas,-20,0);flatViews.set(art,out.canvas);return out.canvas
   }
   flatViews.set(art,c.canvas);return c.canvas
 }
 function sky(c,g,w,h,bottom,angle,day,weight,offset,rain){
   const image=images.panorama;
   if(!image||g.night||!(bottom>0)||!Number.isFinite(offset))return 0;
   const urban=clamp(1-weight('ridge')-weight('runway')-weight('fields'));
   if(urban<.01)return 0;
   const region=cityIndex[g.route.city]??0,sh=image.height*.25-4,sw=image.width;
   const width=Math.max(w*1.12,bottom*sw/sh),height=width*sh/sw;
   // Heading and the route origin determine the far layer. Nearby districts
   // move several times faster and the painted skyline retraces in reverse.
   const bearing=g.roam?Math.sin(angle):Math.atan(angle);
   const centre=[.42,.50,.67,.43][region];
   const pan=clamp(centre+.245*bearing+.077*Math.sin(offset*.00018+g.route.i*.73));
   const strength=urban*(day?.98:.77)*(1-.33*rain);
   c.save();c.globalAlpha=strength;
   c.drawImage(image,0,region*image.height*.25+2,sw,sh,(w-width)*pan,bottom-height+1,width,height);
   c.globalAlpha=1;
   if(!day||rain>.01){
     const grad=c.createLinearGradient(0,0,0,bottom);
     const wet=rain>.15;
     grad.addColorStop(0,wet?'#2b415f':'#373255');
     grad.addColorStop(.65,wet?'#91a2b6':'#d88869');
     grad.addColorStop(1,wet?'#c8d4d8':'#ffbd80');
     c.globalAlpha=urban*(day?.61*rain:.61);c.globalCompositeOperation='multiply';
     c.fillStyle=grad;c.fillRect(0,0,w,bottom);
     c.globalCompositeOperation='source-over';c.globalAlpha=urban*(day?.35*rain:.23);
     c.fillRect(0,0,w,bottom)
   }
   c.restore();return strength
 }
 const api=window.HighwayScenic={active,paintBlock,foliage,flat,sky};
 async function load(name){
   const img=new Image();img.decoding='async';
   await new Promise((resolve,reject)=>{
     img.onload=resolve;img.onerror=reject;img.src='gr-'+name+'.webp'
   });
   if(img.decode)await img.decode();
   images[name]=img
 }
 api.ready=typeof Image==='undefined'?Promise.resolve():Promise.allSettled(['panorama','grove','fronts','port'].map(load))
})();

;
/* render.js */
'use strict';
// Perspective road surface, sampled in world space. Scenery is prerendered once.
const world=document.querySelector('#world'),ctx=world.getContext('2d',{alpha:true});
let W,H,raster,renderScale=1,trafficArt,lamps,glow,shade,roadNoise,signs,scenery,palette;
function resizeWorld(portrait=false){
 const mobile=window.matchMedia?.('(pointer: coarse)').matches;
 const gpu=typeof roadWorld!=='undefined'&&typeof visualStyle!=='undefined'&&visualStyle==='3d'&&!roadWorld.unavailable?.();
 raster=Math.min(window.devicePixelRatio||1,mobile?1.5:2,1920/innerWidth,Math.sqrt((mobile?1000000:1650000)/innerWidth/innerHeight))*(gpu?1:renderScale);
 // Reframe the physical scene for a portrait export, never CSS-stretch
 // a landscape framebuffer. All ordinary callers use the device viewport.
 if(portrait===true)raster=1;
 const w=portrait===true?720:Math.round(innerWidth*raster),h=portrait===true?1280:Math.round(innerHeight*raster);
 if(shade&&W===w&&H===h&&world.width===w&&world.height===h)return;
 W=world.width=w;H=world.height=h;
 ctx.imageSmoothingEnabled=true;
 shade=ctx.createRadialGradient(W*.51,H*.44,H*.23,W*.5,H*.43,Math.hypot(W*.57,H*.68));
 shade.addColorStop(0,'rgba(2,5,11,0)');shade.addColorStop(.7,'rgba(2,4,11,.14)');shade.addColorStop(1,'rgba(1,4,10,.65)')
}
function makeTile(w,h,fn){const s=document.createElement('canvas');s.width=w;s.height=h;fn(s.getContext('2d'),w,h);return s}
function ramp(c,a,b,x,y,colors){const g=c.createLinearGradient(a,b,x,y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function lamp(dir){
 return makeTile(180,610,(c)=>{
   if(dir>0){c.translate(180,0);c.scale(-1,1)}
   c.lineWidth=7;c.lineCap='round';c.strokeStyle='#30343b';c.beginPath();c.moveTo(28,610);c.lineTo(28,108);c.quadraticCurveTo(28,65,62,59);c.lineTo(129,41);c.stroke();
   c.fillStyle='#212931';c.fillRect(21,517,14,100);c.fillRect(102,36,49,12);
   c.fillStyle='#fff6c2';c.fillRect(105,47,44,6);
   const light=c.createRadialGradient(127,50,1,127,50,47);light.addColorStop(0,'#fff8daba');light.addColorStop(.38,'#ffbd5c55');light.addColorStop(1,'#ffb45300');c.fillStyle=light;c.fillRect(80,0,100,100)
 })
}
function signTile(name,route,idx){
 const finish=idx===route.stops.length-1;
 return makeTile(900,168,(c,w,h)=>{
  c.fillStyle='#2c333a';c.fillRect(0,7,w,h-7);
  c.fillStyle=finish?'#0c1119':route.tag==='NH 44'?'#0a508f':'#006354';c.fillRect(0,0,w,158);
  c.strokeStyle='white';c.lineWidth=4;c.strokeRect(6,6,w-12,146);
  c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center';c.font='700 74px Cond,Arial';
  if(finish){
   for(const off of [6,750])for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)c.fillRect(off+i*36,7+j*36,36,36);
   c.fillStyle='#c1ff29';c.fillText(route.finishLabel||'FINISH',450,61,550);c.font='700 40px Body,Arial';c.fillStyle='white';c.fillText(name,450,121,550)
  }else{
   if(kannada[name]&&route.group!==4){
    c.font='700 55px Kannada,Arial';c.fillText(kannada[name],451,52,540);
    c.font='700 61px Cond,Arial';c.fillText(name,451,113,540)
   }else c.fillText(name,450,80,555);
   c.fillStyle='#ffd24b';c.fillRect(29,38,123,82);c.fillStyle='#1c2023';c.font='700 43px Cond,Arial';c.fillText(route.tag,90,80,112);
   c.strokeStyle='white';c.lineWidth=11;c.beginPath();c.moveTo(805,124);c.lineTo(805,38);c.moveTo(773,74);c.lineTo(805,38);c.lineTo(837,74);c.stroke()
  }
 })
}
function quad(x1,y1,x2,y2,x3,y3,x4,y4,col){
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.lineTo(x4,y4);ctx.closePath();ctx.fill()
}
function strip(a,b,x1,x2,c,up=0){
 // Align every flat surface, from the verge to the centreline, with the
 // projected lighting pass. Leave the sides' horizontal perspective intact.
 if(up===0&&(visualStyle==='cinematic'||visualStyle==='3d')){
  const y=Math.round(a.y),z=Math.round(b.y);
  if(y!==z)quad(a.x+a.u*x1,y,b.x+b.u*x1,z,b.x+b.u*x2,z,a.x+a.u*x2,y,c);
  return
 }
 quad(a.x+a.u*x1,a.y-up*a.u+.7,b.x+b.u*x1,b.y-up*b.u,b.x+b.u*x2,b.y-up*b.u,a.x+a.u*x2,a.y-up*a.u+.7,c)
}
function side(a,b,x,lo,hi,color){
 quad(a.x+x*a.u,a.y-lo*a.u+1,b.x+x*b.u,b.y-lo*b.u,b.x+x*b.u,b.y-hi*b.u-.6,a.x+x*a.u,a.y-hi*a.u-.6,color)
}
function shadow(x,y,w){
 ctx.fillStyle='#080909af';ctx.beginPath();ctx.ellipse(x,y,w*.56,w*.088,0,0,Math.PI*2);ctx.fill()
}
const brakeHistory=new WeakMap();
// Normalised to sprite width. Offset, height and optional high stop lamp.
const vehicleOptics={
 cab:[.325,.35,.49],van:[.391,.364,1],auto:[.38,.375],truck:[.419,.278],
 bus:[.416,.352],school:[.414,.378],thar:[.326,.395,.835],creta:[.33,.389,.744]
};
function trafficLamps(c,g,o,x,y,sw){
 const pair=vehicleOptics[o.type];
 const [offset,height,centre]=pair||[0,.36];
 const v=o.v??o.speed,now=g.time;
 // Hold the light through the braking pulse and through a stopped queue.
 // Observe motion without adding state to any shared traffic objects.
 let prev=brakeHistory.get(o);
 if(!prev){prev={v,time:now,until:-1};brakeHistory.set(o,prev)}
 const dt=now-prev.time;
 if(dt>0){
  if(dt<.34&&prev.v-v>dt*1.18)prev.until=now+.31;
  prev.v=v;prev.time=now
 }
 const braking=v<.48||now<prev.until;
 if(!braking&&!g.night)return;
 const base=g.night?.45:0;
 const hot=base+(braking?(g.night?.46:.76):0)*clamp((103-o.z+g.dist)/30,0,1);
 const cy=y-height*sw,cx=x+height*sw*(o.lean||0);
 c.save();c.globalCompositeOperation='lighter';
 c.globalAlpha*=hot;
 if(braking&&centre){
   c.drawImage(exposure.red,cx-sw*.146,y-centre*sw-sw*.04,sw*.292,sw*.08)
 }
 const size=Math.max(5,sw*(pair?.39:.58));
 for(let n=pair?-1:0;n<=1;n+=2){
  const left=cx+n*offset*sw;
  c.drawImage(glow,left-size/2,cy-size/2,size,size);
  if(braking){
   c.drawImage(exposure.red,left-size*.34,cy-size*.073,size*.68,size*.146);
   if(sw>30)c.drawImage(exposure.red,left-size*.55,y-sw*.054,size*1.1,sw*.115)
  }
 }
 c.restore()
}
// Small, reusable exposure layers. Their coordinates are tied to metres travelled,
// so stopping the car also stops the reflections, dust and canopy shadows.
let exposure;
function roadTextures(){
 const rnd=generator(31269);
 const pool=(colour)=>makeTile(120,120,c=>{
   const tint=c.createRadialGradient(60,60,0,60,60,60);
   tint.addColorStop(0,colour);tint.addColorStop(.43,colour+'73');tint.addColorStop(1,colour+'00');
   c.fillStyle=tint;c.fillRect(0,0,120,120)
 });
 const branch=makeTile(384,132,c=>{
   for(let i=0;i<58;i++){
     const x=rnd()*336+24,y=66+(rnd()-.5)*72;
     c.fillStyle='#0c1b29aa';
     for(let k=0;k<29;k++){
       c.beginPath();c.ellipse(x+(rnd()-.5)*45,y+(rnd()-.5)*40,2+12*rnd(),2+6*rnd(),rnd()*2,0,Math.PI*2);c.fill()
     }
   }
   c.globalCompositeOperation='destination-in';
   c.drawImage(pool('#FFFFFF'),0,0,384,132)
 });
 const plume=makeTile(128,160,c=>{
   for(let i=0;i<420;i++){
     const t=rnd(),s=1+t*6;
     c.fillStyle=i%5?'#ccddf222':'#ffffff77';c.globalAlpha=1-t*t;
     c.beginPath();c.ellipse(64+(rnd()-.5)*(11+t*112),6+t*140,s*rnd(),s*1.6,.3-rnd()*.6,0,Math.PI*2);c.fill()
   }
 });
 return {branch,plume,warm:pool('#ffdd96'),blue:pool('#4fd2ff'),smoke:pool('#be9d76'),red:pool('#ef1808'),contact:pool('#020409'),paint:makeTile(1,1,()=>{}).getContext('2d')}
}
// Rear lamp anchors measured in each car's own silhouette. Values are half
// spacing, elevation above the tyres, and centre stop lamp elevation.
const rearLamps={
 octavia:[.395,.602,.761],rapid:[.394,.516,.72],city:[.379,.570,.75],
 a4:[.345,.592,.75],q5:[.333,.555,.883],a6:[.316,.531,.711],
 q3:[.356,.562,.891],q7:[.342,.583,.899],q7old:[.33,.581,.913],
 merc:[.373,.571,.735],bmw:[.349,.535,.735],macan:[.351,.606,.937],
 cayenne:[.351,.617,.934],compass:[.374,.589,.883]
};
function contactLight(c,g,cw,ch,spacing){
 c.save();
 // Tight tyre contact inside the much broader chassis shadow.
 for(const n of [-1,1]){
   const x=cw*n*.407;
   c.drawImage(exposure.contact,x-cw*.157,-ch*.069,cw*.314,ch*.122);
   if(!g.brake&&!g.night)continue;
   c.save();c.globalCompositeOperation='lighter';
   c.globalAlpha=g.brake?(g.night?.38:.18):.095;
   if(g.damage?.total>0)c.globalAlpha*=damageArt.lamp(g.damage,n);
   c.translate(cw*n*spacing,-ch*.026);
   c.transform(1,0,n*.29-g.vx*.038,1,0,0);
   c.drawImage(exposure.red,-cw*.31,-ch*.185,cw*.62,ch*.465);
   if(prefs.rain)c.drawImage(exposure.red,-cw*.095,-ch*.39,cw*.19,ch*1.11);
   c.restore()
 }
 c.restore()
}
// Rear glass in the same 300-unit space as the paint layer. The two left
// insets follow the pillars. Keep the spoiler, stop lamp and boot unmasked.
// Each entry is [top, sill, upper inset, lower inset].
const rearGlass={
 octavia:[22,77,63,45],rapid:[36,83,63,42],city:[25,75,62,43],
 a4:[17,72,64,47],q5:[53,97,64,44],a6:[30,87,72,47],
 q3:[51,93,67,46],q7:[43,88,60,40],q7old:[42,91,62,52],
 merc:[23,73,71,51],bmw:[31,82,66,49],macan:[43,82,60,51],
 cayenne:[42,79,52,52],compass:[54,89,56,41]
};
function glassReflection(b,g){
 const shape=rearGlass[g.car.sprite||g.car.id];
 if(!shape||!g.sky?.naturalWidth||!g.districts)return;
 const [top,sill,inset,base]=shape,depth=sill-top;
 const {route,night,sky,dist}=g,wet=prefs.rain;
 const light=lighting(),day=!night&&(light==='day'||light==='route'&&(route.art==='sky1'||route.art==='sky2'));
 const palette=night?'night':day?'day':'dusk';
 const bearing=(g.path.heading[Math.floor(dist)]||0)+(g.yaw||0)*1.6;
 const travel=route.origin+(route.reverse?route.length-dist:dist);
 const j=lastPassed(route.marks,dist);
 const t=clamp(((dist-route.marks[j])/(route.marks[j+1]-route.marks[j])-.18)/.64,0,1);
 const mix=g.districts[j]===g.districts[j+1]?0:t*t*(3-2*t);
 b.save();
 b.beginPath();b.moveTo(inset,top+4);
 b.quadraticCurveTo(150,top-3,300-inset,top+4);
 b.quadraticCurveTo(307-inset,top+9,300-base,sill);
 b.quadraticCurveTo(150,sill-4,base,sill);
 b.quadraticCurveTo(inset-7,top+9,inset,top+4);b.closePath();b.clip();
 // Sample only the cloud band. A rearward reflection pans in opposition to
 // the camera, with much stronger parallax on the nearby building faces.
 const cloud=clamp(.48+.24*bearing+.13*Math.sin(travel*.0021+route.i),0,1);
 b.globalAlpha=wet?.49:night?.58:.42;
 b.drawImage(sky,sky.naturalWidth*(night?.17:day&&route.theme==='airport'?.15:0),0,
   sky.naturalWidth*(night?.45:day&&route.theme==='airport'?.64:1),sky.naturalHeight*(night?.59:day?.37:.6),
   -340*cloud,top,640,depth);
 b.fillStyle=ramp(b,0,top,0,sill,[night?'#173d71':'#1d3046',night?'#4a79a9':day?'#9ad6ef':'#f99763','#071827']);
 b.globalAlpha=wet?.46:.32;b.fillRect(0,top,300,depth);
 const shift=travel*.64+bearing*158+route.i*61+g.x*4;
 const offset=((shift%480)+480)%480;
 b.save();b.translate(0,sill);b.transform(1,0,clamp(.32*bearing,-.21,.21),1,0,0);b.translate(0,-sill);
 for(let k=0;k<=(mix?1:0);k++){
   const weight=k?mix:1-mix;
   if(weight<.002)continue;
   // Reuse the route renderer's bounded tile cache. No per-frame readbacks
   // or intermediate framebuffers, even while crossing between districts.
   const tile=horizonTile(g.districts[j+k],palette,false);
   b.globalAlpha=weight*(night?.56:wet?.54:.44);
   for(let x=offset-480;x<300-base+16;x+=480){
     if(x+480>base-16)b.drawImage(tile,x,sill-depth*1.14,480,depth*1.31)
   }
 }
 b.restore();
 // Glazing is darker at the lower edge, where the wiper sits.
 b.globalAlpha=1;b.fillStyle=ramp(b,0,top,0,sill,['#00112840','#0c1f3100','#02132488']);b.fillRect(0,top,300,depth);
 const gleam=150+Math.sin(dist*.087+bearing*2.3)*113;
 b.globalAlpha=night?.52:wet?.47:.31;
 b.fillStyle=ramp(b,gleam-35,top,gleam+26,sill,[ '#ecf8ff00',night?'#ffcf96':day?'#e8fcff':'#ffda97','#eef8ff00']);
 b.fillRect(0,top,300,depth);b.restore();
 // Narrow clear-coat glint across the sill, with the strongest highlight
 // tracking the reflected street light rather than the centre of the car.
 b.save();b.globalAlpha=wet?.81:night?.68:.47;
 b.fillStyle=ramp(b,gleam-56,0,gleam+56,0,['#fff8e000',night?'#8fdfff':day?'#f1ffff':'#ffe0ae','#fff8e000']);
 b.fillRect(base,sill+1,300-base*2,1.65);b.restore()
}
function bodyLight(c,g,car,cw,ch,cast){
 const b=exposure.paint,d=g.dist,night=g.night;
 const cinematic=typeof visualStyle!=='undefined'&&(visualStyle==='cinematic'||visualStyle==='3d');
 const fall=.5+.5*Math.sin(.168*d+.6*g.x);
 // Preserve every source pixel. Resize this single shared buffer only when
 // the selected model changes, keeping all material coordinates normalized.
 if(b.canvas.width!==car.naturalWidth||b.canvas.height!==car.naturalHeight){
   b.canvas.width=car.naturalWidth;b.canvas.height=car.naturalHeight;
   b.setTransform(car.naturalWidth/300,0,0,car.naturalHeight/300,0,0)
 }
 b.clearRect(0,0,300,300);b.drawImage(car,0,0,300,300);
 b.globalCompositeOperation='source-atop';
 if(night||prefs.rain){
   b.fillStyle=night?'#0b193c54':'#33476235';b.fillRect(0,0,300,300)
 }
 // Pass bands of warm street light and cool sky across the glass and paint.
 b.fillStyle=ramp(b,0,0,0,300,[night?'#9fcfff42':'#e2f2ff26','#bad8fa00','#00051100','#02081859']);b.fillRect(0,0,300,300);
 b.fillStyle=ramp(b,0,0,300,0,[night?'#72cbff5a':'#ccf3ff35','#e3f5ff00','#b3e2ff00','#ffe4bd00',night?'#ffba6842':'#ffdb9925']);
 b.fillRect(0,0,300,cinematic?300:240);
 b.save();b.translate((d%47)/47*650-150+g.steer*17,0);b.transform(1,0,-.38,1,0,0);
 b.globalAlpha=night?.37:.16;
 b.fillStyle=ramp(b,-80,0,80,0,['#e4eeff00',night?'#ffe4ac':'#f2faff','#ddf6ff00']);
 b.fillRect(-80,0,160,237);b.fillStyle='#fffae76b';b.fillRect(4,0,7,176);
 b.restore();
 b.fillStyle=night?'#b5d9ff':'#132235';b.globalAlpha=night?.03+fall*.06:(g.route.urban?.19:.07)*fall;b.fillRect(0,0,300,300);
 b.globalAlpha=1;
 if(cinematic)glassReflection(b,g);
 if(cast&&typeof cinema!=='undefined'&&visualStyle==='cinematic')cinema.bodyShade(b,g,cast);
 b.globalCompositeOperation='source-over';
 c.drawImage(b.canvas,-cw/2,-ch,cw,ch)
}
function rearLight(c,g,cw,ch,speed,anchors){
 const [spacing,level,stop]=anchors;
 c.save();c.globalCompositeOperation='lighter';
 if(g.brake){
   const y=-ch*stop;
   c.drawImage(exposure.red,-cw*.162,y-cw*.026,cw*.324,cw*.052);
   c.fillStyle='#ff4826';c.fillRect(-cw*.083,y-cw*.003,cw*.166,Math.max(1,cw*.007))
 }
 for(const n of [-1,1]){
   c.globalAlpha=(g.brake?.72:.31)*(g.damage?.total>0?damageArt.lamp(g.damage,n):1);
   const lampX=cw*n*spacing,lampY=-ch*level;
   c.drawImage(glow,lampX-cw*.18,lampY-cw*.15,cw*.36,cw*.30);
   c.drawImage(exposure.red,lampX-cw*.146,lampY-cw*.032,cw*.292,cw*.064);
   c.drawImage(glow,lampX-cw*.37,lampY-cw*.009,cw*.74,cw*.018);
   if(speed>.58){
     c.save();c.translate(lampX,lampY);c.transform(1,0,n*.84-g.vx*.055,1,0,0);
     c.globalAlpha*=.27;
     c.drawImage(exposure.red,-cw*.08,-cw*.21*speed,cw*.16,cw*.65*speed);c.restore()
   }
 }
 c.restore()
}
function drawSkids(c,g,project,near){
 const marks=g.skids;
 if(!marks||marks.length<2||prefs.rain||g.rough)return;
 c.save();c.strokeStyle='#16151a';c.lineCap='round';
 for(let i=1;i<marks.length;i++){
   const a=marks[i-1],b=marks[i];
   if(a.z<near||b.z-a.z>1.36||b.z<=a.z)continue;
   const A=project(a.z),B=project(b.z);
   if(B.y>H||A.y<B.y)continue;
   c.globalAlpha=.18+.43*b.strength;c.lineWidth=B.u*.137;
   for(const n of [-1,1]){
     const x=n*g.car.width*.402;
     c.beginPath();c.moveTo(A.x+(a.x+x)*A.u,A.y);
     c.lineTo(B.x+(b.x+x)*B.u,B.y);c.stroke()
   }
 }
 c.restore()
}
function tyreWake(c,g,cw,ch,speed){
 const dirt=g.rough,wet=prefs.rain;
 if(g.wall&&g.flash>0&&g.v>30){
   c.save();c.translate(cw*Math.sign(g.x)*.52,-ch*.2);
   c.globalCompositeOperation='lighter';c.strokeStyle='#ffa32c';
   c.globalAlpha=clamp(g.flash*3,0,1);c.lineWidth=Math.max(1,cw*.009);
   c.beginPath();
   for(let j=0;j<14;j++){
     const dt=(j*.184+g.time*4)%1;
     const dx=Math.sign(g.x)*(.12+.3*Math.sin(j*8.1))*cw,dy=ch*(.32+.35*Math.cos(j*12.96));
     c.moveTo(dx*dt,dy*dt);c.lineTo(dx*(dt+.14),dy*(dt+.14))
   }
   c.stroke();c.restore()
 }
 const slide=Math.abs(g.drift||0);
 if(!wet&&!dirt&&!g.boost&&!(g.brake&&g.v>95)&&slide<.14)return;
 c.save();
 for(const n of [-1,1]){
   const x=cw*.41*n;
   const t=clamp(speed+.72*slide,0,1.18);
   c.save();c.translate(x,-ch*.075);
   c.transform(1,0,n*.32-g.vx*.075,1,0,0);
   if(wet||dirt||g.brake||slide>.14){
     c.globalAlpha=Math.min(.46,t*.49);
     c.drawImage(dirt||(!wet&&slide>.14)?exposure.smoke:exposure.plume,-cw*.28,-cw*.05,cw*.56,cw*t*.91);
     c.globalAlpha*=.8;
     c.drawImage(exposure.plume,-cw*.21,-cw*.06,cw*.42,cw*t*(.67+.15*Math.sin(.52*g.dist+n)));
   }
   if(g.boost){
     c.globalCompositeOperation='lighter';c.globalAlpha=.54;
     c.drawImage(exposure.blue,-cw*.33,-cw*.18,cw*.58,cw*.94)
   }
   c.restore()
 }
 c.restore()
}
// Clip the ground light pass to the road. Drawing a beam inside the sprite
// pass would leave a straight cut where the next road strip covers its foot.
function surfaceLights(c,g,items,rows,project){
 if(!g.night&&(prefs.rain||visualStyle==='cinematic'))return;
 c.save();c.beginPath();
 let i=0;
 for(;i<rows.length&&rows[i].z<g.dist+96;i++){
   const p=rows[i];c.lineTo(p.x-g.half*p.u,p.y)
 }
 while(i>0){const p=rows[--i];c.lineTo(p.x+g.half*p.u,p.y)}
 c.closePath();c.clip();
 for(const o of items){
   if(o.z>=g.dist+68)break;
   if(!o.art||!(g.night?lamps:scenery.trees).includes(o.art))continue;
   const p=project(o.z);
   if(p.y<=0||p.y>1.42*H||(!g.night&&Math.abs(p.elev)>.45))continue;
   const span=(g.night?9:Math.min(18,o.w*1.26))*p.u;
   const depth=span*clamp(p.u/H*2,.075,.53);
   const centre=p.x+(o.x-Math.sign(o.x)*(g.night?1.7:5.8))*p.u;
   c.globalAlpha=(g.night?.14:o.squash?.24:.47)*clamp((68-o.z+g.dist)/28,0,1);
   c.drawImage(g.night?exposure.warm:exposure.branch,centre-span/2,p.y-depth/2,span,depth)
 }
 c.restore()
}
function prepareWorld(g){
 if(typeof cityPosts!=="undefined")cityPosts.refresh();
 if(!trafficArt){
  exposure=roadTextures();
  trafficArt=makeTraffic();
  lamps=[lamp(-1),lamp(1)];
  glow=makeTile(180,180,c=>{const r=c.createRadialGradient(90,90,0,90,90,90);r.addColorStop(0,'#ff602a');r.addColorStop(.18,'#ff1903d2');r.addColorStop(1,'#f8000000');c.fillStyle=r;c.fillRect(0,0,180,180)});
  const rng=generator(987);
  roadNoise=makeTile(420,420,c=>{
    const im=c.createImageData(420,420);
    for(let i=0;i<im.data.length;i+=4){let n=rng()*190;im.data[i]=im.data[i+1]=im.data[i+2]=n;im.data[i+3]=35*rng()}
    c.putImageData(im,0,0)
  })
 }
 const cityPalette=g.route.city+':'+g.night;
 if(palette!==cityPalette){scenery=makeStreetscape(g.night,g.route.city);palette=cityPalette}
 if(g.route.theme==='local'||g.route.id==='sapa')for(const k of ['tan','spot','villa','scooter','court'])art(k);
 signs=new Map();g.blocks=new Map();
 // Distant photographic layers sit behind the track, independently of
 // local geometry and contact positions. Only load art used on this route.
 g.views=[];
 if(g.route.city==='Kolkata'&&!['kol-newtown','kol-vip','kol-saltlake'].includes(g.route.id)){const at=g.route.marks.length-1;g.views.push({z:g.route.marks[at],image:art('kolkata-city'),evening:false,full:true})}
 if(g.route.id==='airport'||g.route.id==='sapa'||g.route.id==='hebbal'){
   for(const [point,image] of [['Hebbal','arrivals'],['KIA Terminal 2','departures'],['SAPA','mysuru']]){
     const at=g.route.stops.indexOf(point);
     if(at>=0)g.views.push({z:g.route.marks[at],image:art(image),evening:image==='arrivals'})
   }
 }
 g.districts=g.route.stops.map((name,i)=>districtProfile(g.route,name,g.path.landscape[i].theme));
 g.half=g.route.lanes*1.825+.49;
 if(g.route.urban)prepareCity(g);
 g.gates=[];
 for(let j=1;j<g.route.stops.length;j++){
   const z=g.route.marks[j],last=j===g.route.stops.length-1,prev=g.route.marks[j-1];
   let at=last?z:prev+Math.min(57,(z-prev)*.31);
   if(!last&&(g.route.theme==='local'||g.route.urban))continue;
   g.gates.push({z:at,gate:j,x:0});
   if(z-prev>1150)g.gates.push({z:z-260,gate:j,x:0})
 }
}
function themeAt(g,z){
 const j=lastPassed(g.route.marks,z);
 return g.path.landscape[z>(g.route.marks[j]+g.route.marks[j+1])*.5?j+1:j].theme
}
function terminalDistance(route,z){
 if(route.id!=='airport')return Infinity;
 if(route.stops[0]==='KIA Terminal 2')return z;
 return route.stops.at(-1)==='KIA Terminal 2'?route.length-z:Infinity
}
// Keep scenery in a moving window even on the 288 km concept loop.
function makeBlock(g,k){
 if(g.route.urban)return cityBlock(g,k);
 const items=[],R=g.half,r=generator((k+364)*135711+g.index*5519),pick=n=>Math.floor(r()*n);
 for(let j=0;j<12;j++){
  const z=k*120+j*10,b=k*12+j,theme=themeAt(g,z);
  const local=theme==='local',lake=theme==='lake',rural=theme==='country',ramp=g.route.deck==='double',airport=theme==='airport';
  const terminal=terminalDistance(g.route,z)<740;
  for(const n of [-1,1]){
   function sprite(a,x,w,offset=0,road=false,rise=0){
    items.push({art:a,z:z+offset,x:x*n,w,road,rise})
   }
   const waterside=lake&&n<0;
   const service=typeof visualStyle!=='undefined'&&visualStyle!=='standard'&&!local&&!rural&&!lake&&g.route.theme!=='airport'&&g.path.elev[z]<.05;
   const highrise=theme==='tech'||airport&&r()>.65;
   const urban=!(rural||waterside||airport&&!highrise||terminal);
   if(urban&&b%3===0){
    let variant=pick(3);
    if(highrise&&theme==='tech'&&b%15===6&&n===1)variant=0;
    const style=highrise?'tech':local&&b%6===0?'shops':r()>.45?'shops':'housing';
    const width=({tech:[26,32,22],housing:[18,21,19],shops:[21,22,19]})[style][variant];
    const plain=style==='tech'&&scenery.facades&&typeof visualStyle!=='undefined'&&visualStyle==='cinematic'&&((b+(n>0?5:0))%11<6);
    sprite(scenery[plain?'facades':style][variant],R+width*.54+(local?2:highrise?7:4)+r()*5,width,r()*7)
   }
   if(!waterside&&r()<(terminal?.09:local?.85:airport?.66:rural?.43:.54)){
    const index=r()<(local?.09:g.route.group===4?.025:.24)?2:[0,1,3][pick(3)];
    const width=[13,10,9,12][index]*(.69+r()*.45);
    const treeX=R+width*(local?.28:.46)+1+r()*4;
    sprite(scenery.trees[index],service?Math.max(R+9.7,treeX):treeX,width,r()*7)
   }
   if(!local&&!waterside&&r()<(terminal?.9:.62))sprite(scenery.shrubs[pick(3)],R+(service?1.9:4.6)+r()*(service?.5:3),(service?2.3:6)+r()*(service?.4:2),r()*4);
   if(g.route.group!==4&&!terminal&&b%17===(n===1?8:3)&&!waterside&&!local)sprite(scenery.billboards[pick(3)],R+(service?9.86:7.5),9.5,3);
   if(b%(rural?8:local?3:4)===0&&!ramp)sprite(lamps[n>0?1:0],R+1.22,local?2:2.65,0,true);
   if(local){
    if(b%5===2&&n===1)sprite(art('scooter'),R+1.05,1.17,3,true,.13);
    if(b%8===4&&n<0)sprite(art('villa'),R+7,13,1);
    if(b%14===0&&n<0){
     sprite(art('court'),R+4,7.6,13,true,.08);
     sprite(art('tan'),R+.85,.9,9.3,true,.13)
    }
    if(b%13===1&&n>0)sprite(art('spot'),R+1,1.5,3.9,true,.13)
   }
  }
 }
 return items
}
// Mobile geometry/texture budgeting: reuse four small textures across all
// roadside blocks, with distance LOD and no new per-frame canvas allocations.
const laneLife=(()=>{
 const cache=new Map();
 function tile(kind,night){
  const key=kind+night;if(cache.has(key))return cache.get(key);
  const isWall=kind==='baguiati',isShop=kind==='saltshop',isPole=kind==='utility';
  const img=makeTile(isWall?480:isShop?220:160,isWall?155:isShop?310:200,(c,w,h)=>{
   const shade=night?'#5a6879':'#b5b4a9',dark=night?'#293843':'#454b4e';
   if(isWall){
    // Original relief-wall scenery inspired by the Baguiati reference; no source photo or identifiable people.
    const stone=night?'#777980':'#d4c6b4',light=night?'#a9a5a0':'#f3e6d2';
    c.fillStyle=stone;c.beginPath();c.moveTo(0,155);c.lineTo(0,19);c.lineTo(130,19);c.lineTo(208,72);c.lineTo(269,140);c.lineTo(305,85);c.lineTo(387,85);c.lineTo(456,44);c.lineTo(480,155);c.closePath();c.fill();
    c.fillStyle=light;c.fillRect(0,18,130,12);c.fillRect(10,31,18,124);
    c.fillStyle=dark;c.fillRect(31,33,72,112);
    const rng=generator(814);for(let i=0;i<800;i++){const x=rng()*w,y=rng()*h;if(y>95||x<130&&y>20){c.fillStyle=i%2?'#8e7d6644':'#ffffff38';c.fillRect(x,y,1,1)}}
    c.fillStyle=night?'#655a49':'#77624b';
    for(const [x,y,sc] of [[136,101,1.12],[180,116,.8],[225,130,.54],[354,128,.58],[404,109,.76],[450,99,1.04]]){c.save();c.translate(x,y);c.scale(sc,sc);c.beginPath();c.arc(0,-27,7,0,Math.PI*2);c.fill();c.lineWidth=8;c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(0,-20);c.lineTo(-2,7);c.lineTo(-10,23);c.moveTo(-2,7);c.lineTo(11,23);c.moveTo(0,-14);c.lineTo(-10,0);c.moveTo(0,-14);c.lineTo(12,-6);c.stroke();c.restore()}
   }else if(isShop){
    const face=night?'#635544':'#d5b873';c.fillStyle=face;c.fillRect(5,5,208,305);
    c.fillStyle=night?'#716951':'#e6cc8f';for(let i=0;i<5;i++){const y=18+i*43;c.fillRect(0,y,220,6);for(let j=0;j<4;j++){c.fillStyle='#324047';c.fillRect(17+j*49,y+10,26,21);c.fillStyle=face;}}
    c.fillStyle='#33342f';c.fillRect(7,240,206,70);c.fillStyle='#47756c';c.fillRect(7,229,206,16);c.fillStyle='#eee9cf';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('LOCAL STORES',110,242);
    c.fillStyle='#665d43';for(let i=0;i<3;i++){c.fillRect(10+i*70,252,61,58);c.fillStyle='#272c28';for(let y=257;y<306;y+=7)c.fillRect(13+i*70,y,53,2);c.fillStyle='#665d43'}
   }else if(isPole){
    c.fillStyle='#414549';c.fillRect(77,10,8,190);c.fillRect(49,22,62,7);c.fillRect(58,42,45,5);
    c.strokeStyle='#292d30';c.lineWidth=2;c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(55,26,82,24);c.quadraticCurveTo(123,22,160,1);c.moveTo(0,32);c.quadraticCurveTo(65,50,82,45);c.quadraticCurveTo(127,39,160,23);c.stroke();
   }else if(kind==='bus'){
    c.fillStyle=dark;c.fillRect(12,36,7,164);c.fillRect(141,36,7,164);
    c.fillStyle=shade;c.fillRect(11,35,138,12);c.fillStyle=night?'#263548':'#becbd1';c.fillRect(18,52,122,96);
    c.fillStyle='#25516e';c.fillRect(15,24,130,32);c.fillStyle='#fff';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('BUS STOP',80,46);
    c.fillStyle=dark;c.fillRect(27,145,105,9);c.fillRect(32,154,7,33);c.fillRect(121,154,7,33);
   }else if(kind==='kiosk'){
    c.fillStyle=dark;c.fillRect(15,50,132,148);c.fillStyle=night?'#aa744f':'#c58851';c.fillRect(20,58,122,40);
    c.fillStyle='#ededbd';c.font='bold 23px sans-serif';c.textAlign='center';c.fillText('TEA',80,86);
    c.fillStyle='#25282c';c.fillRect(24,105,111,63);c.fillStyle='#a6b6bd';c.fillRect(28,149,104,8);
    c.fillStyle='#c4b68b';for(let x=40;x<130;x+=18)c.fillRect(x,137,9,13);
   }else if(kind==='work'){
    c.fillStyle=dark;c.fillRect(4,180,152,20);
    c.fillStyle='#f98f31';c.beginPath();c.moveTo(42,185);c.lineTo(80,24);c.lineTo(118,185);c.closePath();c.fill();
    c.save();c.clip();c.fillStyle='#e7e8d9';c.fillRect(35,88,90,26);c.fillRect(30,144,99,24);c.restore();
   }else{
    c.fillStyle=dark;c.fillRect(76,72,8,128);c.fillStyle='#276448';c.fillRect(10,15,140,75);c.strokeStyle='#f0eee0';c.lineWidth=3;c.strokeRect(13,18,134,69);
    c.fillStyle='#ffffff';c.textAlign='center';c.font='bold 20px sans-serif';c.fillText('KOLKATA',80,45);c.font='bold 18px sans-serif';c.fillText('CITY',80,70);
   }
  });cache.set(key,img);return img
 }
 function add(g,k,list){
  const base=k*120,urban=g.route.urban||g.route.theme==='local',kol=g.route.city==='Kolkata';
  for(const [offset,side,kind,w] of [[18,-1,urban?'bus':'work',urban?3.2:.8],[76,1,urban?'kiosk':'work',urban?2.8:.8],[44,1,kol?'kol':'work',kol?2.15:.72]]){
    const z=base+offset;if(z>=g.route.length||Math.abs(g.path.elev[Math.floor(z)]||0)>.7||themeAt(g,z)==='lake'&&side<0)continue;
    if(kind==='work'&&k%3!==0||kind==='bus'&&k%2!==0||kind==='kiosk'&&k%3!==1)continue;
    list.push({art:tile(kind,g.night),z,x:side*(g.half+(kind==='work'?1.2:3.5)),w,road:true,roadDetail:true})
  }
  const r=g.route;
  if(r.id==='kol-vip'){
    const i=r.stops.indexOf('Baguiati'),at=i<0?-1:r.marks[i]-12;
    if(at>=base&&at<base+120)list.push({art:tile('baguiati',g.night),z:at,x:g.half+10,w:19,road:true,roadDetail:true})
  }
  if(r.id==='kol-vip'||r.id==='kol-saltlake'||r.id==='kol-newtown'){
    const z=base+52;if(z<r.length&&Math.abs(g.path.elev[Math.floor(z)]||0)<.7){
      if(k%2===0)list.push({art:tile('saltshop',g.night),z,x:g.half+10,w:9,road:true,roadDetail:true});
      list.push({art:tile('utility',g.night),z:z+8,x:-g.half-3.8,w:5.4,road:true,roadDetail:true})
    }
  }
  return list
 }
 return {add}
})();
function visibleItems(g,near,far,depth=false,chase=false){
 let items=[];
 if(!depth&&g.rushRide?.ramps)for(const r of g.rushRide.ramps)
   if(r.z+8>near&&r.z-33<far)items.push({jump:r,z:Math.max(near+.01,r.z-33),x:r.x});
 for(const k of g.blocks.keys())if(k<Math.floor(near/120)||k>Math.floor(far/120))g.blocks.delete(k);
 for(let k=Math.max(0,Math.floor(near/120));k<=Math.floor(far/120);k++){
  if(!g.blocks.has(k)){
   const block=cityLandmarks.add(g,k,cityPosts.add(g,k,makeBlock(g,k)));
   const local=typeof foodTrail==='undefined'?block:foodTrail.add(g,k,block);
   if(typeof cityArt!=='undefined')cityArt.verge?.(g,k,local);
   g.blocks.set(k,laneLife.add(g,k,local))
  }
  for(const it of g.blocks.get(k))if(it.z>near&&it.z<far&&(!it.roadDetail||it.z-g.dist<(renderScale<.8?76:125)))items.push(it)
 }
 if(g.mission&&typeof missionSigns==='function')missionSigns(g,items,near,far);
 if(g.arcade&&typeof rushArches!=='undefined')rushArches.objects(g,items,near,far);
 for(const gate of g.gates)if(gate.z>near&&gate.z<far)items.push(gate);
 for(const f of g.path.features){
   if(f.mid>near&&f.mid<far&&['toll','crossing','interchange','underpass'].includes(f.kind))items.push({structure:f,z:f.mid,x:0})
 }
 // Keep the paint in the same depth ordering as traffic on the approach.
 for(let i=1;i<g.lights?.length;i++){
   const light=g.lights[i];
   if(!light||light.z<=near||light.z>=far)continue;
   items.push({signal:i,z:light.z,x:0});
   if(light.z-2.5>near)items.push({stopLine:true,z:light.z-2.5})
 }
 worksItems(g,near,far,items);
 if(g.service)repairService.items(g,near,far,items);
 if(typeof speedCheckItems==='function')speedCheckItems(g,near,far,items);
 if(typeof streetItems==='function')streetItems(g,near,far,items);
 for(let i=Math.max(0,g.hpIndex-1);i<g.holes.length&&g.holes[i].z<far;i++)if(g.holes[i].z>near)items.push(g.holes[i]);
 if(far>g.street?.hosur)hosurTraffic(g,near,far,items);
 // The scorekeeper may mark an overtake before the cab has left the frame.
 for(const t of g.traffic){
   if(t.z>=far)continue;
   const beside=chase&&t.z<=g.dist&&t.z>near&&Math.abs(t.x-g.x)>(g.car.width+(t.w||widths[t.type]||2))*.46;
   if(depth?t.z>near:beside||!t.passed&&t.z>g.dist-.4)items.push(t)
 }
 if(g.pursuit)pursuit.items(g,near,far,items);
 if(depth&&g.police&&g.police.z>near&&g.police.z<far)items.push(g.police);
 if(g.rival&&!g.rival.hidden&&g.rival.z<far&&g.rival.z>=(depth?near:g.dist-.35)&&!g.rival.finishTime)items.push(g.rival);
 for(const o of g.extraRivals||[])if(!o.hidden&&!o.finishTime&&o.z<far&&o.z>=(depth?near:g.dist-.35))items.push(o);
 return items.sort((a,b)=>a.z-b.z)
}
function drawGate(g,o,p){
 const c=ctx,s=p.u,R=g.half,x=p.x;
 let tile=signs.get(o.gate);
 if(!tile){
  if(signs.size>=5)signs.delete(signs.keys().next().value);
  tile=signTile(g.route.stops[o.gate],g.route,o.gate);signs.set(o.gate,tile)
 }
 const height=5.12*s,bw=Math.min(9,R*1.72)*s,bh=bw*.187;
 c.fillStyle='#242d37';c.fillRect(x-s*(R+.3),p.y-height-bh*.66,s*(2*R+.6),s*.22);
 for(let n of [-1,1]){
  c.fillStyle='#30353b';c.fillRect(x+s*(R+.18)*n-s*.11,p.y-height-bh*.7,s*.22,height+bh*.7);
  c.fillStyle='#978b79';c.fillRect(x+s*(R+.18)*n-s*.06,p.y-height-bh*.7,s*.057,height+bh*.7)
 }
 c.drawImage(tile,x-bw/2,p.y-height-bh,bw,bh)
}
// Two concrete pours, shared by the overhead flyovers and the metro piers.
// Texture is baked once per palette, never regenerated at an individual pier.
let concrete;
function monolith(night){
 if(concrete?.night===night)return concrete;
 const rng=generator(52854);
 const pier=makeTile(96,728,(b,w,h)=>{
  const colours=night?['#262c3c','#535870','#3b4459','#353c4f','#252e43','#181f2b']:
   ['#665f57','#bbb09e','#aea693','#938f82','#797369','#504d49'];
  b.fillStyle=ramp(b,0,0,w,0,colours);b.fillRect(0,0,w,h);
  b.fillStyle=ramp(b,0,0,0,h,['#151727a8','#343a4608','#d7c6ad00','#29261d0e','#231f1b96']);
  b.fillRect(0,0,w,h);
  for(let j=0;j<12;j++){
   const y=j*64+4;
   b.fillStyle='#15171d66';b.fillRect(0,y,w,1.15);
   b.fillStyle='#fff8d529';b.fillRect(0,y+1,w,1.3);
   for(const x of [14,47,81]){
    b.fillStyle='#1e1c1a79';b.fillRect(x,y+11,2.6,2.5);
    b.fillStyle='#f6e2bf47';b.fillRect(x,y+13.5,2.6,1.2)
   }
  }
  for(let j=0;j<94;j++){
   const x=rng()*w,y=rng()*h,len=18+rng()*166;
   b.fillStyle=ramp(b,0,y,0,y+len,[j%3?'#47342321':'#e3d9c425','#46372d00']);
   b.fillRect(x,y,1+rng()*4,len)
  }
  for(let j=0;j<1460;j++){
   b.fillStyle=j%3?'#180f052a':'#ffffec22';
   b.fillRect(w*rng(),h*rng(),rng()*2,rng()*4)
  }
  // Reflective bands around the base, faded by tyre spray.
  b.fillStyle='#10131bc4';b.fillRect(0,616,w,75);
  b.fillStyle=night?'#a08a4f':'#d9b35c';
  for(let x=-54;x<w+38;x+=42){
   b.beginPath();b.moveTo(x,670);b.lineTo(x+23,630);b.lineTo(x+43,630);b.lineTo(x+20,670);b.fill()
  }
  b.fillStyle=ramp(b,0,624,w,624,['#1c1c1c28','#ffffdd23','#07081055']);b.fillRect(0,616,w,75);
  b.fillStyle='#293a52';b.fillRect(23,385,51,29);b.fillStyle='#d7d7bd';b.fillRect(27,391,43,3);
  b.fillStyle='#e6f5e9';b.font='bold 13px Cond,Arial';b.textAlign='center';b.fillText('BLR',48,409,42)
 });
 const cap=makeTile(236,122,(b,w,h)=>{
  b.beginPath();b.moveTo(0,0);b.lineTo(w,0);b.lineTo(w,42);b.lineTo(166,h);b.lineTo(70,h);b.lineTo(0,42);b.closePath();b.clip();
  b.fillStyle=ramp(b,0,0,0,h,night?['#171e2d','#424757','#191d27','#202636']:['#342f2b','#938a7e','#59524c','#454341']);b.fillRect(0,0,w,h);
  b.fillStyle='#181c275e';b.fillRect(0,39,w,7);
  for(let j=0;j<130;j++){
   b.fillStyle=j%4?'#1c1b1c19':'#ffffca19';b.fillRect(rng()*w,rng()*h,2+rng()*4,1+rng()*33)
  }
 });
 return concrete={pier,cap,night}
}
function paintPier(c,x,y,w,h,night){
 const p=monolith(night),foot=y+h;
 c.drawImage(p.pier,x-.5*w,y,w,h);
 c.drawImage(p.cap,x-w*1.21,y,2.42*w,w*1.08);
 c.fillStyle=night?'#202538':'#6c6559';c.fillRect(x-w*.6,foot-w*.23,w*1.2,w*.25)
}
function drawStructure(g,p,f,c=ctx){
 const s=p.u,x=p.x,R=g.half;
 c.save();c.translate(x,p.y);c.scale(s,s);
 if(f.kind==='toll'){
  const roof=R+1.7;
  c.fillStyle='#313b46';c.fillRect(-roof,-6,2*roof,1);
  c.fillStyle='#277486';c.fillRect(-roof,-6.75,2*roof,.89);
  c.fillStyle='#f5bb32';c.fillRect(-roof,-6.75,2*roof,.1);
  for(let j=0;j<=g.route.lanes;j++){
   const px=(j-g.route.lanes*.5)*3.65;
   c.fillStyle='#4b5764';c.fillRect(px-.18,-5.1,.36,5.1);
   c.fillStyle='#e3cb92';c.fillRect(px-.38,-2.4,.76,2.4);
   c.fillStyle='#1a3842';c.fillRect(px-.34,-2.26,.68,1);
   if(j<g.route.lanes){
    c.fillStyle='#001824';c.fillRect(px+1.3,-5.83,1.08,.72);
    c.fillStyle='#68ff84';c.beginPath();c.moveTo(px+1.5,-5.65);c.lineTo(px+2.2,-5.65);c.lineTo(px+1.83,-5.23);c.fill()
   }
  }
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 28px Cond,Arial';c.scale(.025,.025);c.fillText(f.title.toUpperCase()+'    •    FASTag',0,-242)
 }else{
  const dark=g.night;
  const y=f.kind==='underpass'?5.5:f.kind==='interchange'?7.9:6.7;
  c.transform(1,f.kind==='interchange'?-.05:0,0,1,0,0);
  for(let n of [-1,1]){
    for(let k=1;k<=5;k++){
      const col=n*(R+1.4+k*18);
      c.fillStyle=dark?'#252938':'#716865';c.fillRect(col-1.05,-y,2.1,36);
      c.fillStyle=dark?'#3a4150':'#ab998c';c.fillRect(col-.86,-y,.75,36);
      c.fillStyle=dark?'#272732':'#443f38';c.fillRect(col-2,-y,4,1.4)
    }
    const post=n*(R+1.4)+(n>0&&onHosur(g,p.z)?8.35:0);
    c.fillStyle=dark?'#27262e':'#807972';c.fillRect(post-.65,-y,1.3,y+11);
    c.fillStyle=dark?'#44434b':'#aa9784';c.fillRect(post-.58,-y,.32,y+11);
    c.fillStyle=dark?'#30313d':'#786d63';c.fillRect(post-1.22,-y,2.44,1.2);
    if(visualStyle!=='standard'&&s>8)paintPier(c,post,-y,1.3,y,dark)
  }
  c.fillStyle=dark?'#141922':'#443e3b';c.fillRect(-230,-y-1.3,460,1.35);
  c.fillStyle=dark?'#383c48':'#988678';c.fillRect(-230,-y-1.73,460,1.09);
  c.fillStyle=dark?'#626470':'#c0af93';c.fillRect(-230,-y-1.85,460,.18);
  for(let j=-132;j<133;j++){
    c.fillStyle=j%2?'#242633':dark?'#ba8a3b':'#e0a23f';c.fillRect(j*1.75,-y-2.38,1.75,.61)
  }
  for(let n of [-1,1]){c.fillStyle='#ffefba';c.fillRect(n*2.6-.48,-y,.96,.1)}
 }
 c.restore()
}
function place(g,o,p,project){
 const c=ctx,x=p.x+p.u*o.x;
 if(o.speedCheck)return speedCheckArt(g,o,p);
 if(o.signal)return signalArt(g,o.signal,p);
 if(o.gate)return drawGate(g,o,p);
 if(o.structure)return drawStructure(g,p,o.structure);
 if(visualStyle==='3d'&&o.art&&!o.rival){
   const office=scenery.tech.indexOf(o.art);
   if(o.banner||office!==-1)return street3D.office(c,g,o,p,x,(o.road?p.y:p.ground)-(o.rise||0)*p.u,office)
 }
 const img=o.type==='thar'||o.type==='creta'?roadSUV(o.type,g.night):o.type?(localTrafficSprite(trafficArt,o.police?'':g.route.city,o.type)):
   (visualStyle!=='standard'&&globalThis.HighwayScenic?globalThis.HighwayScenic.flat(g,o,o.art,scenery):o.art);
 if(!img?.width)return;
 const sw=(o.w||widths[o.type])*p.u,sh=sw*img.height/img.width*(o.squash||1);
 let y=(o.type||o.road?p.y:p.ground)-(o.rise||0)*p.u;
 if(o.type&&g.rushRide?.ramps?.length)y-=rushJump.support(g,o.z,o.x)*p.u;
 const extent=sw*.5+sh*Math.abs(o.lean||0);
 if(y<0)return;
 // A long vehicle may still fill the outer edge once the rear moves offscreen.
 if(visualStyle==='cinematic'&&project&&o.type&&sw>18&&typeof localTrafficSide==='function')localTrafficSide(c,g,o,x,y,sw,sh,project);
 if(y-sh>H||x+extent<0||x-extent>W){
   if(visualStyle==='3d'&&(o.type||o.rival)&&Math.abs(x-W*.5)<W*.5+extent+p.u*11)
     street3D.vehicle(c,g,o,x,y,sw,sh,p.u);
   return
 }
 if(o.rival&&(o.ghost||g.multi)){
  if(o.ghost)c.globalAlpha*=.55;
  const gap=o.z-g.dist;
  if(prefs.view==='cockpit')c.globalAlpha*=clamp((gap-1)/3,0,1);
  else if(Math.abs(o.x-g.x)<g.car.width)c.globalAlpha*=clamp(.28+gap*.13,.2,1);
  if(gap<0)c.globalAlpha*=clamp((gap+.35)/.35,0,1)
 }
 const film=(visualStyle==='cinematic'||visualStyle==='3d')&&renderScale>.72;
 if(film&&(o.type||o.rival||o.opposing)&&sw>10){
   // Diffuse chassis shade with a longer, directional cast on sunlit roads.
   const offset=g.night||prefs.rain?0:(g.route.reverse?1:-1)*.18;
   c.drawImage(exposure.contact,x+sw*(offset-.88),y-sw*.24,sw*1.76,sw*.36);
   c.drawImage(exposure.contact,x-sw*.65,y-sw*.105,sw*1.3,sw*.17)
   if(visualStyle==='cinematic'&&sw>19){
    const axle=o.type==='truck'?.335:o.type==='bus'||o.type==='van'?.329:.373;
    const bike=/^(bike|swiggy|zomato|zepto|blinkit|yulu)$/.test(o.type);
    if(bike)c.drawImage(exposure.contact,x-sw*.26,y-sw*.091,sw*.52,sw*.165);
    else for(const n of [-1,1])c.drawImage(exposure.contact,x+sw*(n*axle-.135),y-sw*.063,sw*.27,sw*.093)
   }
 }else if(o.type||o.rival||o.opposing||o.w<2)shadow(x,y,sw);
 else if(o.squash&&o.z<g.dist+94){
  if(!film||visualStyle!=='cinematic'||g.night)c.drawImage(g.street.shade,x-sw*.57,p.ground-sw*.06,sw*1.14,sw*.12)
 }else if(o.w>4&&o.z<g.dist+94){
  c.fillStyle='#10131c56';c.beginPath();c.ellipse(x,y,sw*.57,sw*.048,0,0,Math.PI*2);c.fill()
 }
 if(visualStyle==='3d'&&(o.type||o.rival))street3D.vehicle(c,g,o,x,y,sw,sh,p.u);
 if(o.lean){
  c.save();c.transform(1,0,-o.lean,1,x,y);
  c.drawImage(img,-sw/2,-sh,sw,sh);
  c.restore()
 }else c.drawImage(img,x-sw/2,y-sh,sw,sh);
 if(visualStyle==='cinematic'&&o.type&&sw>9&&typeof localTrafficDetail==='function')localTrafficDetail(c,g,o,x,y,sw,sh,img);
 if(o.damage?.total>0){
   const strike=o.damage, left=strike.left>strike.right;
   c.save();c.translate(x,y);c.scale(left?-sw:sw,sw);
   c.globalAlpha=Math.min(.92,.45+strike.total/130);c.strokeStyle='#192030';c.lineWidth=.015;
   for(let i=0;i<Math.min(8,2+strike.total/9);i++){
     c.beginPath();c.moveTo(.4,-.15-i*.021);c.lineTo(.34,-.135-i*.023);c.lineTo(.27,-.16-i*.019);c.stroke()
   }
   c.restore()
 }
 if(o.type==='bus'&&sw>18)busLights(c,g,o,x,y,sw);
 if(g.night&&lamps.includes(img)){
   const x0=x-Math.sign(o.x)*sw*.206,y0=y-sh*.918;
   const tail=sw*(.52+g.v*.005);
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.68;
   c.drawImage(exposure.warm,x0-tail*.5,y0-sw*.038,tail,sw*.076);
   c.restore()
 }
 vehicleTag(c,g,o,x,y-sh,sw);
 if(film&&o.type&&o.z-g.dist<103)trafficLamps(c,g,o,x,y,sw);
 else if((o.type||o.rival)&&g.night){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.56;
  if(['bike','swiggy','zomato','zepto','blinkit'].includes(o.type))c.drawImage(glow,x-sw*.28,y-sw*.365-sw*.28,sw*.56,sw*.56);
  else for(const n of [-1,1])c.drawImage(glow,x+sw*n*.34-sw*.19,y-sw*.41-sw*.19,sw*.38,sw*.38);
  c.restore()
 }
}
function vehicleTag(c,g,o,x,y,sw){
 const sh=0,chasing=o===g.pursuit;
 if((chasing||o.hornUntil>g.trafficFlow?.time)&&o.z-g.dist>4){
   // Localise the short horn call to its actual source even with sound off.
   const thar=(o.calling||o.type)==='thar',bus=o.type==='bus',r=clamp(H*.016,10,16);
   c.save();c.translate(x,y-sh-r*1.4);c.scale(r/12,r/12);
   c.fillStyle=chasing?'#ac2030f7':'#10141dec';if(c.roundRect){c.beginPath();c.roundRect(-35,-11,70,22,6);c.fill()}else c.fillRect(-35,-11,70,22);
   c.fillStyle=chasing?'#fff':'#ffcf56';c.font='700 15px Cond,Arial';c.textAlign='center';c.textBaseline='middle';
   const who=bus?(g.route.city==='Bengaluru'?'BMTC':g.route.city==='Delhi'?'DTC':'BUS'):thar?'THAR':
     ({auto:'AUTO',cab:'CAB',creta:'CRETA',truck:'TRUCK',van:'VAN',school:'BUS'})[o.type]||'BIKE';
   c.fillText(who,7,1,51);
   if(chasing){
     c.fillText('!',-22,1);
     c.fillStyle='#ac2030';c.beginPath();c.moveTo(-6,10);c.lineTo(6,10);c.lineTo(0,16);c.fill()
   }else{
     c.strokeStyle='#ffcf56';c.lineWidth=1.8;
     for(const radius of [5,9]){c.beginPath();c.arc(-29,0,radius,-.8,.8);c.stroke()}
   }
   c.restore()
 }
 if(o.rival)rivalTag(c,g,o,x,y-sh,sw);
}
function kerbWear(a,b,x,h,seq){
 // Rain streaks cut through the alternating yellow and black parapets.
 side(a,b,x,.1,h*.24,'#45362957');
 side(a,b,x,h-.08,h-.04,'#100d1647');
 const u=a.u,L=a.x+x*u;
 ctx.fillStyle='#130f1663';ctx.fillRect(L-.009*u,a.y-h*u,.019*u,h*u);
 if(seq%4===0){
  ctx.fillStyle='#63544042';ctx.fillRect(L-.06*u,a.y-(h-.1)*u,.11*u,.31*u);
  ctx.fillStyle='#d8cfaa75';ctx.fillRect(L-.041*u,a.y-.3*u,.078*u,.042*u)
 }
}
function deck(a,b,R,seq,night,covered){
 const c=ctx,top=covered?7.2:8.1;
 const far=covered?R+.79:-R-5.66,near=covered?-R-.79:-R-.48;
 if(covered)strip(a,b,-R,R,'#07132635');
 else strip(a,b,-R,-R+1.81,'#15152422');
 strip(a,b,far,near,night?'#171d2a':'#393743',top);
 for(const x of covered?[near,far]:[near]){
  side(a,b,x,top,top+1.28,night?'#3a3e53':'#75685c');
  side(a,b,x,top+.32,top+.45,night?'#525062':'#bc9b79');
  side(a,b,x,top+1.15,top+1.43,covered?'#eabe2a':night?'#555567':'#baa48b')
 }
 if(visualStyle!=='standard'&&a.u>7){
  for(const x of covered?[near,far]:[near]){
   side(a,b,x,top+.82,top+.91,'#28211930');
   if(seq%3===0){
    const u=a.u,L=a.x+u*x,U=a.y-u*top;
    c.fillStyle='#251c1a75';c.fillRect(L,U-u*1.23,.042*u,1.2*u);
    c.fillStyle='#3327222e';c.fillRect(L-.17*u,U-1.08*u,.21*u,.62*u)
   }
  }
 }
 if(covered){
  for(const n of [-1,1]){
   strip(a,b,n*1.48,n*1.85,night?'#272d36':'#635b55',top-.27);
   if(seq%5===0)strip(a,b,n*2.98,n*3.16,'#fff6ce',top-.16)
  }
 }
 if(seq%12===0){
  for(let x of covered?[-R-.48,R+.48]:[-R-2.72]){
    c.fillStyle=night?'#2f313f':'#5c5856';c.fillRect(a.x+(x-.45)*a.u,a.y-a.u*top,a.u*.95,a.u*(top+(covered?0:7)));
    c.fillStyle=night?'#464558':'#8c7866';c.fillRect(a.x+(x-.43)*a.u,a.y-a.u*top,a.u*.29,a.u*(top+(covered?0:7)));
    c.fillStyle=night?'#535463':'#a98a73';c.fillRect(a.x+(x-1.15)*a.u,a.y-a.u*top,a.u*2.3,a.u*.52);
    if(visualStyle!=='standard'&&a.u>7)
     paintPier(c,a.x+x*a.u,a.y-a.u*top,a.u,top*a.u,night)
  }
 }
}
function cableBridge(a,b,R,f,project,d,back,night){
 const c=ctx,mid=f.mid;
 if(mid-d+back<.5||a.z>mid+f.span||b.z<mid-f.span)return;
 const top=project(mid),height=29,base=R+.83,head=R-.65;
 // Place anchors in metres, independent of the renderer’s changing step.
 // A stay always terminates on a raised plinth outside the parapet.
 const step=f.span/9;
 for(let i=Math.ceil((a.z-mid)/step);i<=9&&mid+i*step<b.z;i++){
   if(!i||Math.abs(i)>9)continue;
   const foot=project(mid+i*step),rise=height-.64*Math.abs(i);
   for(const side of [-1,1]){
     const x=foot.x+side*base*foot.u,y=foot.y-1.48*foot.u;
     const tx=top.x+side*(base+(head-base)*rise/height)*top.u,ty=top.y-top.u*rise;
     c.fillStyle=night?'#63718a':'#a99e94';
     c.fillRect(x-.28*foot.u,y,.56*foot.u,1.48*foot.u);
     c.strokeStyle=night?'#a3c7e6':'#f8e6ce';
     c.lineWidth=clamp(.046*(foot.u+top.u),.95,6);
     c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
     c.fillStyle=night?'#ffb853':'#735747';
     c.fillRect(x-.29*foot.u,y-.14*foot.u,.58*foot.u,.35*foot.u)
   }
 }
 if(a.z<=mid&&b.z>mid){
   const {x,y,u:s}=top;
   for(const side of [-1,1]){
     quad(x+side*(base+.66)*s,y,x+side*(base-.6)*s,y,x+side*(head-.53)*s,y-height*s,x+side*(head+.56)*s,y-height*s,night?'#7386a2':'#ddcbb4');
     c.fillStyle='#ff4620';c.fillRect(x+side*head*s-.14*s,y-(height+.3)*s,.28*s,.3*s)
   }
   for(const level of [12,height]){
     const reach=base+(head-base)*level/height+.51;
     c.fillStyle=night?'#8194ad':'#cab9a7';c.fillRect(x-reach*s,y-level*s,2*reach*s,1.15*s);
     c.fillStyle=night?'#ffc574':'#806751';c.fillRect(x-reach*s,y-(level-1.15)*s,2*reach*s,.16*s)
   }
 }
}
// Assign the view by stop rather than distance. A reversed route or a custom
// section then reaches the same skyline at the same named junction.
function districtProfile(route,name,theme){
 if(theme==='country')return /Ramanagara|Nandi Hills Road/.test(name)?'ridge':'fields';
 if(theme==='lake')return 'lake';
 if(/KIA Terminal|Airport City/.test(name))return 'runway';
 if(/Yelahanka|Jakkur|Kogilu|Hunasamaranahalli|Sadahalli|Bagalur|Chikkajala|Bettahalasuru|Trumpet/.test(name))return 'grove';
 if(/Layout|Cooke|Frazer|Indiranagar|Cubbon|Nagarbhavi|JNU|IIT|Hennur|Banaswadi|Nagar$/.test(name)||theme==='local')return 'garden';
 if(/Manyata|Tech Park|Marathahalli|Trinity|Lavelle|Silk Board|Electronic City|GolfLinks|Ecospace|World|Domlur|Esteem/.test(name)||theme==='tech')return 'glass';
 return 'town'
}
// Two transparent, repeating strips per district. Cache only a few neighbours
// so even a 288 km loop has a fixed memory ceiling.
// One rasterised skyline per city and light. It sits behind the road geometry,
// above the low haze and below the driver's line of sight on a flyover.
const cityProfile60=(()=>{
 const tiles=new Map();
 function paint(city,light){
  const key=city+light;
  if(tiles.has(key))return tiles.get(key);
  const night=light==='night',day=light==='day';
  const tile=makeTile(2048,256,(c,w,h)=>{
   const steel=night?'#213457':day?'#65839a':'#6e5465',shade=night?'#0c1a34':day?'#577384':'#43394e';
   const stone=night?'#917773':day?'#c99878':'#c0755d',cream=night?'#d6b280':day?'#f5e2c1':'#e7ad83';
   const fire=night?'#ffc363':day?'#fdf4db':'#ffb15f',blue=night?'#77deff':day?'#d5e8eb':'#ffc1aa';
   const random=generator(1117);
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
   function line(x,y,X,Y,size,ink){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=size;c.strokeStyle=ink;c.stroke()
   }
   function poly(ink,...p){
    c.fillStyle=ink;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()
   }
   function glow(x,y,ink,r){
    if(!day){
     const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,ink+'95');a.addColorStop(1,ink+'00');
     rect(x-r,y-r,2*r,2*r,a)
    }
    rect(x-1,y-1,2,2,ink)
   }
   function tower(x,y,b,color){
    const face=ramp(c,x-b/2,y,x+b/2,y+130,[color,steel,shade]);
    rect(x-b/2,y,b,256-y,face);rect(x-b/2,y,b*.23,256-y,shade);
    for(let j=y+6;j<236;j+=7){
     rect(x-b/2,j,b,1,shade);
     for(let a=3;a<b-4;a+=6)if(random()>.66)rect(x-b/2+a,j-3,4,2,random()>.4?blue:fire)
    }
    rect(x-b/2,y,b,2,blue);rect(x+b*.40,y,1.5,256-y,blue)
   }
   function dome(x,y,r){
    rect(x-r,y,r*2,r*1.35,stone);rect(x-r,y,r*.46,r*1.35,shade);
    c.fillStyle=cream;c.beginPath();c.arc(x,y,r,Math.PI,2*Math.PI);c.fill();
    c.fillStyle=stone;c.beginPath();c.arc(x,y,r,Math.PI,Math.PI*1.5);c.lineTo(x,y);c.fill();
    rect(x-r-2,y-1,2*r+4,3,fire);line(x,y-r,x,y-r*1.52,2,shade);glow(x,y-r*1.52,fire,6);
    for(let k=-2;k<=2;k++)rect(x+k*r*.355-r*.07,y+4,r*.14,r*.74,shade)
   }
   function palace(x,y,r){
    rect(x-r,y+4,r*2,256-y,stone);rect(x-r,y,r*2,5,cream);
    for(let i=-6;i<=6;i++){
     rect(x+r*i/6-4,y+10,8,75,shade);rect(x+r*i/6-3,y+11,4,26,fire)
    }
    rect(x-r,y+41,r*2,4,cream);
    dome(x,y-21,25);for(const s of [-1,1])dome(x+s*(r-8),y-12,12)
   }
   function bridge(x,y){
    for(const k of [-1,1]){
     const a=x+86*k;
     for(const s of [-1,1]){
      line(a+5*s,y-122,a+9*s,y+50,5,steel);
      for(let j=1;j<=8;j++)line(a+5*s,y-117+j*4,a+s*j*10,y,1.3,night?blue:cream);
      glow(a+5*s,y-122,'#ff6565',9)
     }
     rect(a-6,y-111,12,5,steel);rect(a-8,y-38,16,6,steel)
    }
    rect(x-185,y,370,8,shade);rect(x-185,y,370,2,blue);
    for(let i=-9;i<=9;i++){const a=x+i*20;rect(a,y-9,1,9,steel);glow(a,y-10,fire,7)}
   }
   function minar(x,y){
    let r=17;
    for(let i=0;i<5;i++){
     const t=y-35+i*2;
     poly(stone,x-r,y,x-r+3,t,x+r-3,t,x+r,y);
     for(let j=-2;j<=2;j++)line(x+j*r*.4,y,x+j*(r-3)*.4,t,1.8,j<0?shade:cream);
     rect(x-r-1,t,r*2+2,5,shade);rect(x-r-1,t,r*2+2,2,fire);r-=2.2;y=t
    }
   }
   function gate(x,y){
    for(const s of [-1,1]){
     rect(x+21*s-13,y+29,26,104,stone);rect(x+21*s-13,y+29,6,104,shade);
     rect(x+21*s-14,y+77,28,4,cream);rect(x+21*s-15,y+97,30,12,steel)
    }
    rect(x-35,y+10,70,36,stone);rect(x-36,y+14,72,4,cream);
    rect(x-28,y,56,10,stone);rect(x-13,y-4,26,5,cream);
    c.beginPath();c.arc(x,y+46,9,Math.PI,2*Math.PI);c.strokeStyle=cream;c.lineWidth=4;c.stroke();
    for(let i=-3;i<=3;i++)glow(x+i*10,y+19,fire,12)
   }
   function glass(x){
    tower(x-55,115,41,steel);tower(x+53,134,38,blue);
    tower(x,65,55,steel);tower(x+5,43,32,steel);
    for(let i=0;i<4;i++)rect(x-17+i*3,40-i*4,43-i*6,3,shade);
    line(x+5,40,x+5,9,2,shade);glow(x+5,9,'#fa5967',10);
    for(let j=0;j<3;j++)rect(x-27,53+j*28,56,2,blue)
   }
   if(city==='Kolkata'){
    bridge(340,181);palace(785,147,108);tower(1170,53,45,steel);tower(1220,100,43,blue);
    // Oval stadium roof and pairs of high floodlights.
    for(const s of [-1,1]){
     const x=1700+s*92;
     line(x,196,x,71,4,shade);rect(x-22,62,44,20,shade);
     for(let j=-3;j<=3;j++)for(let i=0;i<3;i++)glow(x+j*6,66+6*i,blue,14)
    }
    c.fillStyle=steel;c.beginPath();c.ellipse(1700,192,146,39,0,0,Math.PI*2);c.fill();
    c.lineWidth=9;c.strokeStyle=cream;c.stroke();rect(1554,192,292,64,shade)
   }else if(city==='Delhi'){
    minar(339,218);palace(755,144,115);gate(1198,104);tower(1610,110,59,blue);tower(1665,61,46,steel);tower(1717,131,35,steel)
   }else{
    glass(340);palace(842,146,106);tower(1331,106,42,blue);tower(1380,75,47,steel);tower(1450,129,76,steel);
    // A pair of fan pylons above the eastern flyover.
    for(const x of [1742,1838]){
     for(const s of [-1,1]){
      line(x+2*s,78,x+16*s,214,6,cream);
      for(let i=1;i<7;i++)line(x,83+4*i,x+s*i*8,187,1.6,blue)
     }
     glow(x,78,'#ee5656',10)
    }
    rect(1650,187,283,8,steel);rect(1650,187,283,2,fire)
   }
   // Soften the bottom edge where the silhouette meets the low city layer.
   c.globalCompositeOperation='destination-in';
   rect(0,0,w,h,ramp(c,0,176,0,h,['#fff','#ffffff00']))
  });
  if(tiles.size>=3)tiles.delete(tiles.keys().next().value);
  tiles.set(key,tile);return tile
 }
 function draw(c,g,w,h,base,angle,light,weight){
   if(!w||!h||!g.route.city||(!g.roam&&['country','airport'].includes(g.route.theme)))return;
   const strength=g.roam?1:1-weight('fields')-weight('ridge')-weight('runway');
   if(strength<.01)return;
   const city=g.route.city,plate=paint(city,light);
   // Full turns wrap exactly, and reversing over a road retraces the panorama.
   const factor=Math.min(w*.0011,h*.00069),tw=2048*factor;
   const move=g.roam?(Math.cos(angle)*g.roam.x+Math.sin(angle)*g.roam.z)*.15:
     (g.route.reverse?g.route.length-g.dist:g.dist)*.057+((g.route.i%3)-1)*45;
   const shift=340+move+angle*2048/(2*Math.PI);
   const start=w*.5-shift*factor,first=start-Math.ceil(start/tw)*tw,opacity=c.globalAlpha;
   c.globalAlpha=opacity*strength*(prefs.rain?.55:light==='night'?.88:.73);
   for(let x=first;x<w;x+=tw)c.drawImage(plate,x,base-256*factor,tw,256*factor);
   c.globalAlpha=opacity
 }
 return {draw}
})();

const horizonTiles=new Map();
function horizonTile(kind,light,far){
 const key=kind+light+far;
 if(horizonTiles.has(key))return horizonTiles.get(key);
 const night=light==='night',day=light==='day',field=kind==='fields'||kind==='ridge';
 const rng=generator(kind.charCodeAt(1)*5371+kind.charCodeAt(2)*17+(far?997:0));
 const tile=makeTile(1280,220,(c,w,h)=>{
  const box=(x,y,width,height,color)=>{c.fillStyle=color;c.fillRect(x,y,width,height)};
  const dusk=!night&&!day;
  const haze=night?'#192744':day?'#92adba':'#bd8580';
  const face=night?'#213653':day?'#7998a7':'#686477',side=night?'#11223c':day?'#547383':'#4b5067';
  const glint=night?'#84caff':day?'#d4e6ea':'#ffc176';
  if(field&&far){
   // Different frequencies form a seamless, low pair of rolling ridgelines.
   for(let n=0;n<2;n++){
    c.fillStyle=n?(night?'#0e192b':day?'#718c83':'#625868'):haze;
    c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=w;i+=4){
     const a=i/w*2*Math.PI;
     c.lineTo(i,h-88+n*32+Math.sin(3*a+n)*17+Math.cos(6*a+n)*12+Math.cos(15*a)*3+rng()*2)
    }
    c.lineTo(w,h);c.fill()
   }
   return
  }
  const height={town:118,glass:178,lake:101,garden:84,grove:58,runway:28,fields:0,ridge:0}[kind];
  if(height){
   for(let x=0;x<w;){
    const width=far?14+rng()*28:(kind==='glass'?43:21)+rng()*50;
    const tall=kind==='glass'||(kind==='lake'&&rng()>.55);
    const b=Math.round(height*(.18+rng()**1.5*.82)*(far?1.08:1));
    const y=h-b,front=Math.floor(width*.73);
    if(far){
     box(x,y,width,b,haze);box(x+3,y-4,width*.53,5,haze)
    }else if(b>10){
     const facade=tall?face:night?'#293650':day?'#bcbeba':'#977c77';
     box(x,y,width,b,side);
     box(x,y,front,b,ramp(c,x,y,x+front*.65,y+b,[facade,tall?side:face]));
     box(x+3,y-4,width*.51,4,side);box(x,y,front,1.5,glint);
     if(tall)box(x+front-3,y,2,b,glint);
     if(b>89){
      box(x+8,y-19,1.5,16,side);box(x+7,y-20,3,2,night?'#ff5862':glint)
     }
     for(let r=y+5;r<h;r+=7){
      if(tall)box(x+1,r,front-2,3,dusk?'#c58e7f66':'#bce3ff26');
      for(let j=3;j<front-4;j+=7){
       const shine=rng();
       if(night&&shine<.53)continue;
       box(x+j,r,tall?5:4,3,night?(shine>.85?'#ffce8a':'#9dbbdb'):shine>.84?glint:side)
      }
     }
    }
    x+=Math.round(width+(kind==='lake'||kind==='grove'?rng()*83:rng()*18))
   }
  }
  if(far)return;
  if(kind==='grove'){
   // Lattice antennae and water tanks mark the low-rise airport suburbs.
   for(let x=82;x<w;x+=617){
    c.strokeStyle=side;c.lineWidth=2;c.beginPath();
    c.moveTo(x-12,h);c.lineTo(x,h-132);c.lineTo(x+12,h);
    for(let j=0;j<8;j++){
     c.moveTo(x-j,h-132+11*j);c.lineTo(x+j+1,h-121+11*j);
     c.moveTo(x+j,h-132+11*j);c.lineTo(x-j-1,h-121+11*j)
    }
    c.stroke();
    box(x-1,h-152,2,22,side);box(x-2,h-154,4,3,night?'#ff4632':glint);
    for(const dx of [-9,6])box(x+dx,h-133,3,17,face);
    for(let j=0;j<4;j++)box(x+235+j*9,h-76,3,54,side);
    box(x+230,h-93,40,18,face);box(x+230,h-93,9,18,side);
    box(x+228,h-94,44,3,glint)
   }
  }
  if(kind==='runway'){
   // Air traffic control tower and runway markers for dusk/night arrivals.
   for(let x=140;x<w;x+=650){
    box(x,h-119,13,119,face);box(x,h-119,5,119,side);
    box(x-9,h-130,31,17,side);box(x-12,h-132,37,4,glint);
    box(x-12,h-126,37,8,face);box(x+5,h-151,2,20,side);
    box(x+4,h-152,4,3,'#fc5522')
   }
  }
  const leafy=kind==='garden'||kind==='grove'||field;
  for(let layer=0;layer<2;layer++){
   const leaf=night?(layer?'#0e1b26':'#192b33'):day?(layer?'#466951':'#72895d'):(layer?'#303e43':'#535c55');
   c.fillStyle=leaf;
   for(let x=0;x<w;x+=9){
    const y=h-(leafy?36:19)*(1.25+.38*Math.sin(x*.035)+rng()*.47-layer*.56);
    c.fillRect(x,y,10,h-y);
    for(let n=0;n<5;n++){
     c.beginPath();c.arc(x+rng()*12,y+rng()*12,3+rng()*8,0,Math.PI*2);c.fill()
    }
   }
  }
  if(night)for(let x=4;x<w;x+=13)box(x,h-25+rng()*8,3,2,kind==='runway'?'#5bd5ff':'#ffcb76')
 });
 if(horizonTiles.size>=10)horizonTiles.delete(horizonTiles.keys().next().value);
 horizonTiles.set(key,tile);return tile
}
function drawHorizon(c,g,w,h,base,angle,day){
 const {route,dist:d,sky,night,districts}=g,light=night?'night':day?'day':'dusk';
 const i=lastPassed(route.marks,d),a=districts[i],b=districts[i+1];
 const t=clamp(((d-route.marks[i])/(route.marks[i+1]-route.marks[i])-.18)/.64,0,1);
 const mix=a===b?0:t*t*(3-2*t),weight=kind=>Number(a===kind)*(1-mix)+Number(b===kind)*mix;
 const offset=g.roam?Math.cos(angle)*g.roam.x+Math.sin(angle)*g.roam.z:route.origin+(route.reverse?route.length-d:d);
 const airport=route.theme==='airport',delhi=route.group===4&&lighting()==='route';
 const alpha=c.globalAlpha;
 const bottom=base+.04*h;
 if(sky.naturalWidth){
  // Crop only the cloud band. The full hill and terminal panoramas appear
  // exclusively near their own landmarks, never behind a city street.
  const band=night?[.17,.45,.59]:day?(airport?[.15,.64,.67]:[0,1,.37]):[0,1,.6];
  const sw=sky.naturalWidth,sh=sky.naturalHeight;
  const pan=clamp(.5+.22*Math.sin(route.i*1.7+offset*.00022)+(g.roam?Math.sin(angle):angle)*.25,0,1);
  const width=Math.max(w*1.25,h*2.25);
  c.drawImage(sky,sw*band[0],0,sw*band[1],sh*band[2],(w-width)*pan,0,width,bottom+1);
  const tint=night?'#395080':day?'#deeced':'#ffb278';
  c.fillStyle=ramp(c,0,bottom*.52,0,bottom,[tint+'00',tint+'60',tint+'ef']);c.fillRect(0,0,w,bottom);
  const place=day?(airport?weight('runway'):weight('ridge')):delhi?1:0;
  if(place){
   c.globalAlpha=alpha*place;
   const ww=Math.max(w*1.05,h*1.85);
   c.drawImage(sky,(w-ww)*clamp((delhi?.74:airport?.24:.54)+angle*.24,0,1),0,ww,bottom+h*(airport?.035:.093))
  }
 }
 const cinematicSky=visualStyle==='cinematic'||visualStyle==='3d';
 const rain=typeof rainPocket==='function'?rainPocket(g,prefs.rain):Number(!!prefs.rain);
 const natural=cinematicSky&&globalThis.HighwayScenic?
   globalThis.HighwayScenic.sky(c,g,w,h,bottom,angle,day,weight,offset,rain):0;
 c.globalAlpha=alpha;
 if(cinematicSky)cinema.sky(c,g,w,h,base,angle,day);
 const size=Math.max(h*.00099,w*.00033);
 for(const far of [true,false]){
  if(!far){c.globalAlpha=alpha*(1-natural*.78);cityProfile60.draw(c,g,w,h,bottom,angle,light,weight)}
  const width=Math.ceil(1280*size),height=220*size;
  const shift=route.i*143+offset*(far?.059:.19)+angle*(g.roam?1280/Math.PI:far?310:410)+(route.reverse?610:0);
  const start=-Math.round(((shift*size%width)+width)%width);
  for(let j=0;j<=(mix?1:0);j++){
   const kind=j?b:a;
   if(far&&kind==='ridge'&&day)continue;
   const blend=(j?mix:1-mix)*(far?.66:.96)*(kind==='runway'&&day?.26:delhi?.38:1)*(1-natural*(far?.92:.76));
   if(blend<.002)continue;
   c.globalAlpha=alpha*blend;
   const tile=horizonTile(kind,light,far);
   for(let x=start;x<w;x+=width)c.drawImage(tile,x,bottom-height+1,width,height)
  }
 }
 c.globalAlpha=alpha;
 if(!g.roam&&visualStyle!=='standard'&&g.views?.length){
   for(const view of g.views){
     const gap=Math.abs(view.z-d),image=view.image;
     if(gap>=980||!image.naturalWidth)continue;
     const fade=clamp((980-gap)/620,0,1);
     // The street texture supplies the foreground. Crop the unused road at
     // the curb and keep this horizon's natural aspect as the player turns.
     const height=image.naturalHeight*(view.full?1:.576);
     const sw=image.naturalWidth;
     const width=Math.max(w*1.13,(bottom+1)*sw/height)*(1+.11*fade);
     const tall=width*height/sw;
     const left=(w-width)*clamp(.5+angle*.28+.08*(view.z-d)/980,0,1);
     const strength=view.evening?(day?.48:.90):(night?.34:.92);
     c.globalAlpha=alpha*fade*fade*(3-2*fade)*strength;
     c.drawImage(image,0,0,sw,height,left,bottom-tall,width,tall+1);
     c.globalAlpha=alpha
   }
 }
}
function drawFrame(g){
 if(typeof roadWorld!=='undefined'&&roadWorld.draw(g))return;
 if(g.roam)return roam58.overhead(g,ctx,W,H);
 drawClassic(g)
}
// Clip each ramp face to the near plane so the cockpit can cross the lip
// without stretching the last few metres of paint across the windshield.
function paintRamp(r,near,project){
 for(const f of r.panels){
   if(f.b<=near)continue;
   const z=Math.max(near,f.a),t=(z-f.a)/(f.b-f.a);
   const a=project(z),b=project(f.b),x=f.x+t*(f.X-f.x),half=f.w*.5;
   const y=a.y-a.u*(f.y+t*(f.Y-f.y)),Y=b.y-b.u*f.Y;
   quad(a.x+(x-half)*a.u,y,b.x+(f.X-half)*b.u,Y,
     b.x+(f.X+half)*b.u,f.wall?b.y:Y,a.x+(x+half)*a.u,f.wall?a.y:y,f.css)
 }
}
function drawClassic(g){
 const c=ctx,w=W,h=H,d=g.dist,idx=Math.floor(d),path=g.path,route=g.route,R=g.half;
 const aspect=w/h,portrait=aspect<1,rural=route.theme==='country',local=route.theme==='local',urban=route.urban,night=g.night;
 const light=lighting(),day=!night&&(light==='day'||light==='route'&&(rural||route.art==='sky1'||route.art==='sky2'));
 const cabin=prefs.view==='cockpit',feel=typeof rushFeel!=='undefined'?rushFeel.lens(g,cabin):{gain:1,zoom:0,pitch:0,pan:0,heave:0};
 const shake=feel.gain*(g.flash*Math.sin(g.time*156)*.009+g.bump*Math.sin(g.time*65)*.004+(typeof collisionDamage!=='undefined'?collisionDamage.cameraJolt(g):0))*h;
 const ride=feel.gain&&g.roadSim&&g.a4Ride;
 const speed=clamp(g.v/210,0,1.55),pitch=feel.gain*clamp(ride?ride.pitch/.033:g.longG||0,-1,1);
 const blend=1-Math.exp(-11*Math.max(0,g.time-(g.lensTime??0)));
 g.lensTime=g.time;
 const surge=g.surge=(g.surge||0)+(Number(!!g.boost)*clamp(g.v/100,0,1)-(g.surge||0))*blend;
 const F=Math.min(w*(cabin?.87:1.03),h*(cabin?1.04:1.16))*(1-feel.gain*(.105*speed+surge*.065+pitch*.016)-feel.zoom);
 const foot=h*((portrait?.737:.81)+pitch*.011),hor=h*(pitch*.017+feel.pitch*.47)+h*(cabin?(portrait?.43:.39):portrait?.385:.363)+shake;
 const seat=g.car.id.startsWith('compass')?1.66:g.car.id==='macan'?1.68:g.car.id==='cayenne'?1.82:g.car.id.startsWith('q')?1.8:1.48;
 const lift=g.rushRide?.height||0,follow=lift*(cabin||!feel.gain?1:.68);
 const camera=(cabin?seat:portrait?clamp(1.96/aspect,3.48,5.9):3.08)+(ride?ride.heave:0)+feel.heave;
 const yaw=g.yaw||0,look=yaw*(cabin?.58:.14);
 const back=cabin?1.45:F*camera/(foot-hor),camX=(cabin?g.x+.2:g.x*(portrait?.88:.68)-yaw*.85)-g.vx*.028+feel.pan,dir=path.heading[idx];
 const baseX=path.x[idx]+(d-idx)*dir,baseY=path.y[idx]+(d-idx)*(path.y[idx+1]-path.y[idx]);
 const slope=(path.y[idx+16]-path.y[idx])/16;
 const far=265;
 function project(z){
  const m=z-d,k=Math.max(0,Math.floor(z)),s=F/Math.max(.1,back+m),u=Math.max(0,z-k);
  const dy=m>0?path.y[k]+(path.y[k+1]-path.y[k])*u-baseY:0;
  const dx=m>0?path.x[k]+path.heading[k]*u-baseX-(dir+look)*m:0;
  const elev=path.elev[k]+(path.elev[k+1]-path.elev[k])*u;
  const y=hor+(camera+follow-dy+slope*Math.max(0,m))*s;
  return {z,x:w*.5+(dx-camX)*s,y,u:s,ground:y+elev*s,elev}
 }
 c.save();
 c.fillStyle=night?'#11243e':day?'#97c6e5':'#f77850';c.fillRect(0,0,w,h);
 drawHorizon(c,g,w,h,hor+slope*F,dir+look,day);
 const lake=themeAt(g,d)==='lake',terrain=night?'#151c20':rural?'#687e3e':day?'#7d8751':'#575845';
 c.fillStyle=terrain;c.fillRect(0,hor+.039*h+slope*F,w,h);
 if(lake){
   // The reservoir sits below the carriageway, with a reflected skyline.
   const edge=hor+.071*h+slope*F;
   c.save();c.beginPath();c.rect(0,edge,w*.5,h);c.clip();
   c.fillStyle=ramp(c,0,edge,0,edge+h*.37,night?['#233246','#13243a','#0e1723']:['#a1998b','#536a76','#283d4b']);c.fillRect(0,edge,w*.52,h);
   if(g.sky.naturalWidth){
    c.save();c.translate(0,edge*2);c.scale(1,-1);c.globalAlpha=night?.16:.29;
    drawHorizon(c,g,w,h,hor+slope*F,dir+look,day);c.restore()
   }
   const rnd=generator(911);
   for(let j=0;j<225;j++){
    const q=rnd();c.fillStyle=j%3===0?'#ffc89d3a':'#f4f5ff29';c.fillRect((rnd()*.62-.06)*w,edge+q*q*h*.4,1+rnd()*w*.06,Math.max(1,q*h*.002))
   }
   c.restore()
 }
 // Fixed world stations make the stripes travel with the road.
 const near=d-back*.76;
 let stations=[near],j=Math.floor(near/2)*2+2;
 for(;j<d+far;){stations.push(j);j+=j-d>142?10:j-d>76?6:j-d>42?4:2}
 const rows=stations.map(project),items=visibleItems(g,near,d+far,false,!cabin);
 if(visualStyle==='3d')street3D.begin(w,h,F,hor,day,dir+look,renderScale);
 const roadColor=night?['#282e3a','#282d37']:day?['#54575b','#52555a']:['#454650','#43444e'];
 const paint=visualStyle!=='standard'?(night?'#c7ced2':prefs.rain?'#dbe8ece0':day?'#f5f0e2db':'#f8e8cfda'):(night?'#c3c8cb':'#f0eee5'),railDark=night?'#202531':day?'#353639':'#292831',railGold=night?'#bf8835':day?'#efaf28':'#dc9226';
 const film=(visualStyle==='cinematic'||visualStyle==='3d');
 const detailed=film&&renderScale>.72;
 const cast=detailed?cinema.shadows(g,items,day):[];
 let distant=film;
 let ix=items.length-1;
 const workZones=g.works.filter(w=>w.end>=near&&w.start<=d+far);
 const nearby=path.features.filter(f=>f.to>=near&&f.from<d+far);
 if(detailed)cast.overhead=nearby.filter(f=>['underpass','crossing','toll','interchange'].includes(f.kind));
 for(let i=rows.length-2;i>=0;i--){
  const a=rows[i],b=rows[i+1],seq=Math.floor((a.z+.00001)/2),f=nearby.find(f=>a.z>=f.from&&a.z<f.to);
  if(distant&&a.z-d<76){cinema.distance(c,g,w,h,hor,day);distant=false}
  const street=urban&&Math.abs(a.elev)<.24,land=local||street||a.elev<.05,cut=a.elev<-.1;
  const hosur=onHosur(g,a.z);
  if(b.y<h+5){
   if(land&&!cut&&a.y>b.y)strip(a,b,lake?-R-1.45:-26,26,terrain);
   if((rural||route.theme==='airport')&&land&&!cut&&a.z<d+130&&!lake){
     const field=night?'#161c1a':film?'#768b45':(seq&4)?'#748944':'#778c46';
     strip(a,b,-30,30,field);
     if(!film&&seq%4===0)strip(a,b,-16,16,'#bca75922')
   }
   if(land&&!street&&a.z<d+70){
    if(local)for(const n of [-1,1])strip(a,b,n*R,n*(R+3.8),night?'#584941':'#ac806c',.12);
    else if(!cut)strip(a,b,-R-1.45,R+1.45,night?'#31323a':day?'#95866e':'#73614e')
   }
   // The service roads, poured shoulder and drainage joints continue under
   // the outer ring viaduct. Use the same station spacing as the main road.
   if(detailed&&visualStyle!=='standard'&&land&&!street&&!cut&&!lake&&!rural&&!local&&route.theme!=='airport'&&a.z<d+120){
    for(const n of [-1,1]){
     const x=n*(R+3.52);
     strip(a,b,n*(R+.23),x,night?'#242930':day?'#9a8f7e':'#7f736a');
     strip(a,b,x,x+n*5.63,night?'#1b2332':day?'#625f5c':'#504d53');
     if(a.u>9){
      strip(a,b,x,x+n*.17,seq%2?'#38383b':'#b7b4a8',.12);
      if(seq%5===0)strip(a,b,x+n*2.5,x+n*2.6,'#efe7cc63');
      strip(a,b,x+n*5.63,x+n*6.97,night?'#2a2c35':'#a58a76',.13)
     }
    }
   }
   strip(a,b,-R,R,roadColor[detailed?0:seq>>1&1]);
   if(detailed)cinema.pavement(c,g,a,b,w,h,camX,look,renderScale);
   if(hosur)hosurSurface(a,b,R,seq,night,street,roadColor[seq>>1&1],paint);
   else if(street)cityPavement(a,b,R,seq,night);
   const half=R-.49;
   const faded=detailed&&visualStyle!=='standard'&&(urban||local)&&!night&&seq%23<6;
   if(!local&&((seq%6+6)%6<3||a.z>=d+142))
    for(let l=1;l<route.lanes;l++){
     const x=l*3.65-half;strip(a,b,x-.081,x+.081,faded?'#e2dfd4aa':paint)
    }
   if(a.z<d+97)for(const n of [-1,1]){
    strip(a,b,n*(half-.09),n*(half+.036),local?'#c8c1af':paint);
    strip(a,b,n*(half+.04),n*R,night?'#20252d':day?'#494b4c':'#383841');
    if(local&&seq%2===0)strip(a,b,n*R,n*(R+3.3),'#392a2b2d',.122);
    if(!detailed&&!local&&seq%9===0){c.fillStyle='#ffe895';c.fillRect(a.x+n*(half-.14)*a.u,a.y,a.u*.11,a.u*.038)}
   }
   if(detailed&&!local&&seq%6===0&&a.z>near+.2)cinema.studs(c,g,a,project,half,day,feel.gain);
   if(g.streetZones)for(const zone of g.streetZones){
    const m=(a.z+b.z)*.5-zone.z;
    if(zone.kind==='school'&&Math.abs(m)<1.85){
      for(let x=-R+.79;x<R-.52;x+=.86)strip(a,b,x-.22,x+.22,paint)
    }else if(zone.kind==='water'&&(prefs.rain||g.wetness>.25)&&a.z<zone.end&&b.z>zone.start){
      const span=1.4*Math.sqrt(Math.max(0,1-(2*m/(zone.end-zone.start))**2));
      strip(a,b,zone.x-span,zone.x+span,night?'#89b6e27a':'#9bb9ccb3');
      strip(a,b,zone.x-span,zone.x-.81*span,'#e8fcff98')
    }
   }
   if(g.arrival&&typeof missionRoadPaint==='function')missionRoadPaint(g,a,b,seq);
   // Worn wheel paths and retroreflective studs taper into the distance.
   if(a.z<d+49){
     if(!detailed)for(let lane=0;lane<route.lanes;lane++){
       const mid=(lane+.5)*3.65-half;
       for(const offset of [-.84,.84])strip(a,b,mid+offset-.24,mid+offset+.24,night?'#09122916':'#19232e12')
     }
     if(!detailed&&seq%9===0&&!local&&g.v>65&&feel.gain){
       const len=clamp((g.v-65)/230,0,1);
       const tip=project(a.z+len*2.7);
       for(const n of [-1,1])strip(a,tip,n*(half-.14),n*(half-.06),night?'#ffd44a88':'#ffdf6c55')
     }
   }
   if(cast.length)cinema.shadowBand(g,a,b,cast,day);
   if(cast.crowns)cinema.leafBand(c,g,a,b,cast.crowns);
   if(f&&(f.kind==='underpass'||f.kind==='crossing'||f.kind==='toll'||f.kind==='interchange')&&Math.abs(a.z-f.mid)<10)strip(a,b,-R,R,'#06081252');
   if(workZones.some(w=>a.z>=w.start&&a.z<w.end))gravel(c,a,b,R,seq,night);
   if(route.length>=a.z&&route.length<b.z){
    for(let k=0;k<20;k++)strip(a,b,-half+k*half/10,-half+(k+1)*half/10,k%2?'#fff':'#14151a')
   }
  }
  while(ix>=0&&items[ix].z>=a.z){
   const o=items[ix--],p=project(o.z),fade=clamp((o.z-d-110)/155,0,1);
   c.globalAlpha=1-fade*fade;
   if(!cabin&&o.type&&o.z<d)c.globalAlpha*=clamp((o.z-near)/(back*.35),0,1);
   if(o.jump)paintRamp(o.jump,near,project);
   else if(o.arch)rushArches.classic(c,g,o,p,project);
   else if(o.hole)paintHole(c,p,o);
   else if(o.stopLine)strip(p,project(o.z+.5),-R+.49,R-.49,paint);
   else place(g,o,p,project);
   c.globalAlpha=1
  }
  if(b.y>h*1.5)continue;
  if(f?.kind==='bridge')cableBridge(a,b,R,f,project,d,back,night);
  if(f?.kind==='double'||route.deck==='elevated'||(!urban&&!local&&!rural&&route.group!==4&&route.id!=='bridge'&&themeAt(g,a.z)==='tech'&&a.z%760<485))
    deck(a,b,R,seq,night,f?.kind==='double');
  if(hosur){
   hosurRails(a,b,R,seq,night,street);
   continue
  }
  for(let n of [-1,1]){
   if(cut){
    const depth=1.2-a.elev;
    side(a,b,n*(R+.22),0,depth,night?'#33323d':seq%3?'#998e83':'#93877b');
    side(a,b,n*(R+.22),depth-.34,depth,railDark);
    side(a,b,n*(R+.22),.93,1.12,night?'#866338':'#c7913a');
    if(seq%5===0&&depth>2.25){
      c.fillStyle=night?'#fff4bb':'#e2d6aa';c.fillRect(a.x+n*(R+.21)*a.u,a.y-(depth-.67)*a.u,.06*a.u,.59*a.u)
    }
   }
   if(local||street){
    side(a,b,n*R,0,.17,(seq&1)?'#373238':'#c4bfb3');
    strip(a,b,n*R,n*(R+.25),'#beb4a5',.17)
   }else if((rural||route.theme==='airport')&&a.elev<.4&&!cut){
    side(a,b,n*R,.31,.62,night?'#585d65':'#939898');side(a,b,n*R,.59,.64,night?'#949598':'#dbddda');
    if(!(seq%2)){c.fillStyle='#585957';c.fillRect(a.x+n*R*a.u,a.y-a.u*.63,.11*a.u,a.u*.63)}
   }else{
    const tall=a.elev>.4?.85:.66;
    side(a,b,n*R,0,tall,((a.z>d+42?i:seq)&1)?railDark:railGold);
    if(a.z<d+95){
     strip(a,b,n*R,n*(R+.34),night?'#716b65':'#b69d7b',tall);
     side(a,b,n*R,0,.12,'#211e22');
     if(visualStyle!=='standard'&&a.u>10)kerbWear(a,b,n*R,tall,seq);
     if(seq%5===0){c.fillStyle='#fff1ab';c.fillRect(a.x+n*(R-.06)*a.u,a.y-.53*a.u,.09*a.u,.07*a.u)}
    }
   }
  }
 }
 if(!detailed){
   c.save();c.beginPath();c.rect(0,hor+h*.09,w,h);c.clip();
   const pattern=c.createPattern(roadNoise,'repeat');
   if(pattern){c.translate(0,(d*23)%420);c.fillStyle=pattern;c.fillRect(0,-420,w,h+420)}
   c.restore()
 }
 if(renderScale>.72)surfaceLights(c,g,items,rows,project);
 if(night&&!detailed){
   const u=project(d+13);
   c.save();c.translate(u.x+g.x*u.u,u.y);c.scale(1,.28);
   const pool=c.createRadialGradient(0,0,1,0,0,u.u*6.8);
   pool.addColorStop(0,'#e8f5ff54');pool.addColorStop(.62,'#d2f0ff28');pool.addColorStop(1,'#b8dcff00');
   c.fillStyle=pool;c.fillRect(-w,-h,2*w,h*2);c.restore()
 }
 if(!cabin&&g.skids)drawSkids(c,g,project,near);
 if(prefs.rain)drawWetRoad(c,w,h,g,project,hor,back);
 if(renderScale>.72&&typeof rushFeel!=='undefined')rushFeel.beams(c,g,project);
 const haze=ramp(c,0,hor-h*.018,0,hor+h*.13,['#ffffff00',night?'#a7ccff14':day?'#e3edf534':'#ffb77626','#ffffff00']);
 c.fillStyle=haze;c.fillRect(0,hor-h*.018,w,h*.16);
 if(feel.gain&&(surge>.02||speed>.64)&&typeof cinema!=='undefined'){
   const ahead=project(d+42);
   cinema.speed(c,g,w,h,ahead.x+g.x*ahead.u,hor,speed,surge,renderScale,raster)
 }
 c.fillStyle=shade;c.fillRect(0,0,w,h);
 const p=project(d),car=g.sprite,cw=p.u*g.car.width*(1.04-.09*surge),ch=cw*(car.naturalHeight/(car.naturalWidth||1));
 if(!cabin&&car.naturalWidth){
   const carX=p.x+g.x*p.u,carY=foot+(follow-lift)*p.u+feel.gain*Math.sin(d*.54)*speed*.0012*h+shake*.38-feel.heave*p.u*.62;
   const detailedBody=prefs.carLook==='detail'&&typeof carProfile!=='undefined'&&carProfile.rear;
   if(film&&!detailedBody)cinema.contact(c,g,car,carX,p.y,cw,ch,day,cast,detailed);
   c.save();c.translate(carX,carY);
   if(!film&&!detailedBody&&lift<.05){
   c.save();c.scale(1,.22);const halo=c.createRadialGradient(0,-cw*.14,cw*.15,0,-cw*.14,cw*.68);
   halo.addColorStop(0,'#06070af2');halo.addColorStop(.57,'#060709cd');halo.addColorStop(1,'#00000000');
   c.fillStyle=halo;c.fillRect(-cw,-cw,cw*2,cw*2);c.restore();
   }
   c.rotate((g.bodyRoll==null?g.steer*.023:-g.bodyRoll*.68)+g.vx*.0025);
   let roofOffset=0;
   if(visualStyle==='3d')roofOffset=street3D.chase(c,g,carX,carY,cw,ch,p.u)||0;
   else c.transform(1,0,-g.steer*.055-yaw*.85,1,0,0);
   const anchors=rearLamps[g.car.sprite||g.car.id]||rearLamps.a4;
   if(detailedBody){
     carProfile.rear(c,g,car,cw,ch,day,speed,anchors,renderScale>.72,roofOffset)
   }else{
     contactLight(c,g,cw,ch,anchors[0]);
     if(lift<.05)tyreWake(c,g,cw,ch,speed);
     if(g.damage?.total>0)damageArt.steam(c,g,cw,ch);
     if(renderScale>.72)bodyLight(c,g,car,cw,ch,cast);
     else c.drawImage(car,-cw/2,-ch,cw,ch);
     if(g.damage?.total>0)damageArt.body(c,g,cw,ch,anchors);
     if(g.brake||night)rearLight(c,g,cw,ch,speed,anchors);
     if(g.boost){c.globalAlpha=1;
       c.globalCompositeOperation='lighter';
       for(const n of [-1,1]){
         const fx=n*cw*.325,fy=-ch*.135;
         const length=ch*(.32+.07*Math.sin(g.time*40+n));
         c.fillStyle=ramp(c,fx,fy,fx,length,['#fffffffa','#4ee9ffaa','#196bff00']);
         c.beginPath();c.moveTo(fx-.04*cw,fy);c.lineTo(fx+.04*cw,fy);c.lineTo(fx+cw*(n*.12+.06),length);c.lineTo(fx+cw*(n*.12-.06),length);c.fill();
       }
     }
   }
   c.restore();
   if(lift<.05&&typeof rushFeel!=='undefined')rushFeel.tyre(c,g,carX,carY,cw,prefs.rain,renderScale>.78)
 }
 if(film)cinema.finish(c,g,w,h,day,renderScale);
 if(typeof drawWeatherLens==='function'&&(!day||prefs.rain))drawWeatherLens(c,w,h,g,hor,day,prefs.rain,items,(z,x)=>{
   const p=project(z);p.x+=p.u*x;return p
 });
 if(g.liveWeather&&typeof cityWeather!=='undefined')cityWeather.atmosphere(c,g,w,h,hor);
 if(prefs.rain)drawMonsoon(c,w,h,g,hor,cabin);
 if(cabin&&g.damage?.total>0)damageArt.windscreen(c,g,w,h);
 if(feel.gain&&typeof collisionDamage!=='undefined')collisionDamage.sparks(c,g,w,h,cabin);
 if(g.arcade&&typeof rushArches!=='undefined')rushArches.burst(c,g,w,h,hor);
 if(cabin)drawCockpit(c,w,h,g);
 if(g.flash>0){c.fillStyle='rgba(255,71,35,'+g.flash*(feel.gain?.54:.19)+')';c.fillRect(0,0,w,h)}
 c.restore()
}
