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
 return {side}
})();
