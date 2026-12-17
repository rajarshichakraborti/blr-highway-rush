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
