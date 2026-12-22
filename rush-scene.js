/* cityscape.js */
'use strict';

// Road metres. Each variant is one indexed mesh with a texture atlas. Reuse
// its buffers when a new roadside block needs another copy of that variant.
const cityScape=(()=>{
 const models=new Map(),materials=new Map();
 const tau=Math.PI*2;
 function random(seed){
   return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 }
 function plate(g,o,tree=false){
   return globalThis.HighwayScenic?.active(g,o,tree)?'/photo':''
 }
 function key(o,g){
   if(!o.art||!scenery||o.banner||o.restaurant)return null;
   const i=lamps.indexOf(o.art),w=o.w;
   if(i>=0){
     // Sprite centres differ from the foot of a lamp. Seat posts over the
     // median or deck parapet where there is no shoulder to stand on.
     const elevation=g.path?.elev[Math.floor(o.z)]||0;
     const edge=elevation>.3||elevation<-.05||Math.abs(o.x)<g.half;
     const shift=edge?Math.sign(o.x)*(g.half+.2)-o.x:0;
     return 'lamp/'+i+'/'+w+'/'+(g.night?'night':'day')+'/'+shift.toFixed(2)
   }
   const t=scenery.trees.indexOf(o.art);
   if(t>=0){
     // The two Hosur verges have mirrored, broad, low rain-tree crowns.
     const size=o.squash?(w<22?18:25):w<9?8:w<11?10:w<13?12:14;
     const lean=o.squash&&Math.abs(o.lean)>.1?Math.sign(o.lean):0;
     return 'tree/'+t+'/'+size+'/'+lean+plate(g,o,true)
   }
   const s=scenery.shrubs.indexOf(o.art);
   if(s>=0)return 'hedge/'+s;
   const night=g.night;
   const shop=scenery.shops.indexOf(o.art);
   if(shop>=0)return 'shop/'+shop+'/'+(w<20?18.5:21)+'/'+(night?'night':'day')+'/'+g.route.city+plate(g,o);
   const home=scenery.housing.indexOf(o.art);
   if(home>=0)return 'home/'+home+'/'+(w<17?16:w<20?18:21)+'/'+(night?'night':'day')+'/'+g.route.city+plate(g,o);
   const tech=scenery.tech.indexOf(o.art),office=tech<0?scenery.facades.indexOf(o.art):tech;
   if(office<0)return null;
   const mode=g.lightAt||lighting();
   const day=mode==='day'||mode==='route'&&(g.route.art==='sky1'||g.route.art==='sky2');
   const style=office===0&&Math.floor(o.z/30)%3===2?3:office;
   const size=w>=29?32:w>=25?26:w<20?18:22;
   return (tech<0?'office':'park')+'/'+style+'/'+size+'/'+(night?'night':day?'day':'dusk')+'/'+g.route.city
 }
 function canvas(w,h){
   const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
   return sheet.getContext('2d')
 }
 function surface(T,id,paint,unlit=false,leaves=false){
   if(materials.has(id))return materials.get(id);
   const c=paint&&paint();
   let map=null;
   if(c){
     // Leave an unused white swatch for all the untextured solids.
     c.fillStyle='#fff';c.fillRect(leaves?992:0,leaves?480:0,16,16);
     map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;
     map.anisotropy=leaves?1:4
   }
   const Type=unlit?T.MeshBasicMaterial:T.MeshLambertMaterial;
   const material=new Type({vertexColors:true,map,side:leaves?T.DoubleSide:T.FrontSide,
     alphaTest:leaves?.34:0,toneMapped:!unlit});
   materials.set(id,material);
   return material
 }
 // Geometry builder for solid panels, cut-outs, cylinders and tapered limbs.
 // The default UV hits a white square, allowing trim to use the same draw.
 function batch(T,material){
   const p=[],indices=[],uv=[],colors=[],swatches=new Map();
   const width=material.map?.image.width||1,height=material.map?.image.height||1;
   const neutral=material.alphaTest?[1000,488,0,0]:[8,8,0,0];
   function quad(a,b,c,d,color,rect=neutral,light=1){
     const start=p.length/3;
     p.push(...a,...b,...c,...d);
     const [x,y,w,h]=rect,u=x/width,v=1-y/height,r=(x+w)/width,s=1-(y+h)/height;
     uv.push(u,s,r,s,r,v,u,v);
     let tint=swatches.get(color);
     if(!tint){tint=new T.Color(color);swatches.set(color,tint)}
     for(let k=0;k<4;k++)colors.push(tint.r*light,tint.g*light,tint.b*light);
     indices.push(start,start+1,start+2);
     if(c!==d)indices.push(start,start+2,start+3)
   }
   function box(x,y,z,w,h,d,col,front,side){
     const a=x-w*.5,b=x+w*.5,c=z+d*.5,e=z-d*.5,t=y+h;
     quad([a,y,c],[b,y,c],[b,t,c],[a,t,c],col,front);
     quad([b,y,e],[a,y,e],[a,t,e],[b,t,e],col,front,.8);
     quad([b,y,c],[b,y,e],[b,t,e],[b,t,c],col,side,.96);
     quad([a,y,e],[a,y,c],[a,t,c],[a,t,e],col,side,.83);
     quad([a,t,c],[b,t,c],[b,t,e],[a,t,e],front?0x74767a:col);
     quad([a,y,e],[b,y,e],[b,y,c],[a,y,c],front?0x434651:col,neutral,.43)
   }
   function pole(a,b,r1,r2,col,n=6,closed=false,bark=false){
     const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
     const u=new T.Vector3().crossVectors(axis,Math.abs(axis.z)<.92?new T.Vector3(0,0,1):new T.Vector3(1,0,0)).normalize();
     const v=new T.Vector3().crossVectors(axis,u);
     let prev,tip;
     for(let k=0;k<=n;k++){
       const t=tau*k/n,co=Math.cos(t),si=Math.sin(t);
       const x=u.x*co+v.x*si,y=u.y*co+v.y*si,z=u.z*co+v.z*si;
       const lo=[a[0]+x*r1,a[1]+y*r1,a[2]+z*r1],hi=[b[0]+x*r2,b[1]+y*r2,b[2]+z*r2];
       if(k){
         const rect=bark===true?[839+(k%4)*32,274,32,212]:bark||neutral;
         quad(prev,lo,hi,tip,col,rect,1-.13*(k%3));
         if(closed)quad(tip,hi,b,b,col)
       }
       prev=lo;tip=hi
     }
   }
   function build(){
     const geo=new T.BufferGeometry();
     geo.setIndex(indices);
     geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
     geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
     geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     geo.computeVertexNormals();geo.computeBoundingSphere();
     const mesh=new T.Mesh(geo,material);
     mesh.castShadow=true;mesh.receiveShadow=true;
     return mesh
   }
   return {quad,pole,box,build}
 }

 // Bake sky reflections in adjoining panes, shifting a few pixels at the
 // glass seams. Keep the existing room art visible through the coloured light.
 function glazing(c,wall,x,light,style,side){
   const w=wall.width,h=wall.height,base=h-49;
   const night=light==='night',gold=light==='dusk',r=random(style*271+18927+(side?319:0));
   const bays=Math.round(w/16),floor=(base-21)/[10,6,11,8][style];
   c.save();c.translate(x,0);c.drawImage(wall,0,0);
   const strip=c.createLinearGradient(0,21,0,base);
   strip.addColorStop(0,night?'#00122e61':'#0c355542');
   strip.addColorStop(.4,night?'#548fa828':gold?'#ff955940':'#a4deff36');
   strip.addColorStop(.78,night?'#02081c18':'#10274633');
   strip.addColorStop(1,'#0012228f');
   c.fillStyle=strip;c.fillRect(0,21,w,base-21);
   const sun=w*(side?.32:.68),y=21+floor*(gold?2.5:1.36);
   const glow=c.createRadialGradient(sun,y,0,sun,y,w*.48);
   glow.addColorStop(0,night?'#93dcff5d':gold?'#fff9dcc7':'#edfcff90');
   glow.addColorStop(.23,night?'#4cabee20':gold?'#ffac676b':'#c8efff51');
   glow.addColorStop(1,night?'#467acc00':gold?'#ff954100':'#c6eeff00');
   c.fillStyle=glow;c.fillRect(0,21,w,base-21);
   for(let k=0;k<bays;k++){
     const a=Math.round(k*w/bays)+2,dx=Math.round((k+1)*w/bays)-a-1;
     // A second, offset reflection in the dark lower panes gives the
     // impression of a street opposite, with narrow lit windows at dusk.
     const roof=21+Math.floor((base-21)*(.46+r()*.19));
     c.fillStyle='#05152b32';c.fillRect(a,roof,dx,base-roof);
     c.fillStyle=night?'#ffe6a6b8':gold?'#ffe9b878':'#c8ecff7c';
     for(let j=roof+5;j<base-6;j+=9)if(r()<.33)c.fillRect(a+2,j,1+r()*(dx-3),1.5);
     const line=y+(a-sun)*(side?.41:-.34)+r()*4;
     if(line>22){
       c.fillStyle=night?'#9adaff2b':gold?'#fff0c357':'#fffdf452';
       c.beginPath();c.moveTo(a,line);c.lineTo(a+dx,line+(side?5:-5));
       c.lineTo(a+dx,line+(side?9:-1));c.lineTo(a,line+4);c.fill()
     }
   }
   // A double-height lobby, with reflected downlights on polished floor
   // tiles, entrance mats and backlit planters on either side of the doors.
   const warm=night||gold;
   const lobby=c.createLinearGradient(0,base,0,h);
   lobby.addColorStop(0,'#0915269c');lobby.addColorStop(.27,warm?'#fff3b236':'#b8eafd35');
   lobby.addColorStop(.79,'#0b18277c');lobby.addColorStop(1,'#06101fdf');
   c.fillStyle=lobby;c.fillRect(0,base,w,49);
   for(let k=0;k<bays;k+=2){
     const a=(k+.62)*w/bays;
     c.fillStyle=warm?'#ffedc6':'#d9f3fd';c.fillRect(a-5,base+6,10,1.65);
     c.fillStyle=warm?'#ffd78c48':'#b8d8ef30';c.fillRect(a-4,h-9,8,3);
     if(Math.abs(a-w*.5)<42)continue;
     c.fillStyle='#172631d1';c.fillRect(a-5,h-13,10,7);
     c.fillStyle=warm?'#1e3734':'#1c473e';
     for(let n=-3;n<=3;n++){
       const top=h-18-7*r();
       c.beginPath();c.moveTo(a,h-12);c.lineTo(a+1.87*n,top);
       c.lineTo(a+2.2*n+2,top+4);c.fill()
     }
   }
   c.restore()
 }

 // The shop artwork occupies only the top of the atlas. A projecting
 // sign uses otherwise empty texels alongside the AC condenser.
 function frontage(c,offset,fresh,night,i){
   const color=['#ff8c42','#4ff6c4','#ff5b4d'][i];
   c.save();c.translate(offset,0);
   // Light reflected by the glass and the pavement under each awning.
   for(const end of [0,1]){
     const x=end?212:42;
     const light=c.createRadialGradient(x,134,0,x,134,51);
     light.addColorStop(0,night?'#fff3baae':'#c9e7f550');
     light.addColorStop(.5,night?'#ffb8625a':'#c2ddeb13');
     light.addColorStop(1,'#ff9a4100');
     c.fillStyle=light;c.fillRect(Math.max(0,x-49),105,Math.min(256,x+49)-Math.max(0,x-49),70);
     c.fillStyle=night?'#fff6d3':'#cbeafa';c.fillRect(x-21,128,41,1.7);
     c.fillStyle=night?'#ffc66059':'#a5d9ff39';c.fillRect(x-18,169,38,2);
   }
   c.translate(64,fresh+4);
   c.fillStyle='#16202b';c.fillRect(0,0,70,102);
   c.fillStyle=color;c.fillRect(3,3,64,96);
   c.fillStyle=night?'#162335':'#202b36';c.fillRect(6,6,58,90);
   c.strokeStyle=color;c.lineWidth=5;
   if(i===0){
     // Tea glass and steam.
     c.beginPath();c.moveTo(16,41);c.lineTo(23,77);c.lineTo(47,77);c.lineTo(54,41);c.closePath();c.stroke();
     c.fillStyle='#ffd59c';c.fillRect(26,52,18,18);
     for(const x of [28,42]){
       c.beginPath();c.moveTo(x,33);c.bezierCurveTo(x+12,27,x-11,23,x+1,15);c.stroke()
     }
   }else if(i===1){
     c.fillStyle=color;c.fillRect(27,27,16,48);c.fillRect(11,43,48,16)
   }else{
     c.beginPath();c.arc(35,51,21,0,tau);c.stroke();
     for(let n=0;n<5;n++){
       const a=tau*n/5;
       c.beginPath();c.moveTo(35,51);c.lineTo(35+19*Math.cos(a),51+19*Math.sin(a));c.stroke()
     }
   }
   c.fillStyle='#fff7cf';c.fillRect(17,86,36,2);c.restore()
 }

 function tower(T,style,w,light,sign,city){
   // Retain the route's illuminated office suites and campaign artwork.
   // The street-facing returns have their own glazing and reflection.
   const front=facades.wall(style,light,'front'),side=facades.wall(style,light,'side');
   const night=light==='night',name='tower'+style+light+city;
   const m=surface(T,name,()=>{
     const c=canvas(Math.max(front.width+side.width+48,540),front.height+172);
     glazing(c,front,22,light,style,false);glazing(c,side,front.width+34,light,style,true);
     paintHoarding(c,24,front.height+14,480,140,style%3,night,city);
     return c
   },night);
   const {box,pole,build}=batch(T,m);
   const d=w*.72,h=w*front.height/front.width,half=w*.5,q=d*.5;
   const steel=night?0x293d54:0x697f8f,white=night?0x64758a:0xebe8da;
   const rib=style===2?(night?0x976346:0xd99357):style===3?steel:white;
   const trim=night?[0x82deff,0xfce5a5,0xff9665,0x60dcee][style]:white;
   const main=[23,1,front.width-2,front.height-2],returnWall=[front.width+35,1,side.width-2,side.height-2];
   box(0,0,0,w,h,d,0xffffff,main,returnWall);
   box(0,-1,0,w+.08,1.02,d+.08,steel);
   // Stand-off sunscreens continue around each corner of the block.
   const floors=[10,6,11,8][style],floor=(h-70*h/front.height)/floors,base=49*h/front.height;
   const count=[4,3,6,3][style],band=style===2?.21:.36;
   for(let i=0;i<=count;i++){
     const x=w*(i/count-.5),z=d*(i/count-.5);
     box(x,base,q,band,h-base-.67,.5,rib);
     for(const end of [-1,1])box(end*half,base,z,.55,h-base-.67,band,rib)
   }
   for(let i=0;i<floors;i++){
     if(i&&i%[3,2,4,4][style])continue;
     const reach=style===1?1.42:.82;
     const y=base+i*floor;
     box(0,y-.13,0,w+reach,.32,d+reach,steel);
     box(0,y+.09,0,w+reach+.05,.16,d+reach+.05,i?rib:trim)
   }
   // Break up the broad street elevations with cantilevered glass bays.
   // Crop the exact floors and mullions behind each bay into its new face.
   for(const sign of [-1,1]){
     const start=1+(style%2),n=floors-start-(style===0?2:1);
     const rise=n*floor,y=base+start*floor,deep=d/count,span=1.25+.28*style;
     const j=style===2?1:0,z=(j+.5)*deep-q;
     const panel=[front.width+35+(side.width-2)*(sign>0?count-1-j:j)/count,
       Math.round((1-(rise+y)/h)*side.height),(side.width-2)/count,rise*side.height/h];
     const x=sign*(half+span*.48);
     box(x,y,z,span,rise,deep,0xffffff,[panel[0],panel[1],span*side.width/d,panel[3]],panel);
     for(const end of [-1,1])box(sign*(half+span),y,z+end*deep*.5,.16,rise,.2,rib);
     for(let k=0;k<=n;k++){
       if(k&&k!==n&&k%3)continue;
       box(x,y+k*floor-.11,z,span+.36,.22,deep+.41,k===n?trim:steel)
     }
     box(x,y+rise+.11,z,span+.28,.44,deep+.3,steel);
     box(x,y+rise+.55,z,span+.36,.095,deep+.41,rib)
   }
   // Entry portico and an independent equipment level break up the roofline.
   box(0,base-.94,q+.63,w*.4,.25,1.91,steel);
   for(const end of [-1,1])box(w*end*.17,0,q+1.28,.23,base-.94,.23,white);
   box(0,h-.28,0,w+.46,.34,d+.46,steel);
   box(0,h-.33,0,w+.54,.12,d+.54,trim);
   const plant=w*(style===1?.13:-.1);
   box(plant,h,-q*.13,w*.54,2.2,d*.56,steel);
   for(let i=0;i<4;i++)box(plant,h+.35+i*.51,-q*.13,w*.56,.12,d*.58,rib);
   box(plant-w*.11,h+2.2,0,w*.21,1.28,d*.39,steel);
   if(style===0||style===2){
     pole([plant,h+3,0],[plant,h+6.6,0],.11,.06,steel);
     box(plant,h+6.45,0,.27,.28,.27,0xff5d42)
   }
   if(sign){
     const bw=w*.72,bh=bw*140/480,by=base+(h-base)*.21;
     box(0,by-.14,q+.70,bw+.31,bh+.28,.36,night?0x788795:0x25343b);
     box(0,by,q+.906,bw,bh,.08,0xffffff,[24,front.height+14,480,140])
   }
   return build()
 }

 // One strip in the housing atlas doubles as front and side balcony
 // fascias. The trim stays readable from the street without extra meshes.
 function balconyArt(c,x,y,city,night){
   c.save();c.translate(x,y);
   const kol=city==='Kolkata',del=city==='Delhi';
   const wall=night?'#222e41':kol?'#13423e':del?'#873c30':'#505e69';
   const light=night?'#dfb37b':kol?'#e9dca9':del?'#ffc089':'#e3ded0';
   c.fillStyle=wall;c.fillRect(0,0,96,28);
   c.strokeStyle=light;c.lineWidth=1.6;
   if(kol){
     // Paired scrolls and rings inspired by old ironwork.
     for(let i=0;i<6;i++){
       const mid=8+i*16;
       c.beginPath();c.arc(mid,13,5.4,0,tau);c.stroke();
       c.beginPath();c.moveTo(mid-7,24);c.bezierCurveTo(mid-2,19,mid-13,8,mid,4);
       c.bezierCurveTo(mid+13,8,mid+2,19,mid+7,24);c.stroke();
       c.fillStyle=light;c.fillRect(mid-1,11,2,4)
     }
   }else if(del){
     // Red sandstone diamond screens.
     c.beginPath();
     for(let i=0;i<6;i++){
       const x=16*i;
       c.moveTo(x,14);c.lineTo(x+8,4);c.lineTo(x+16,14);c.lineTo(x+8,24);c.closePath()
     }
     c.stroke();c.fillStyle=light;
     for(let i=0;i<6;i++)c.fillRect(16*i+6,11,4,6)
   }else{
     // Planted ledges on Bengaluru apartment blocks.
     c.fillStyle=light;
     for(let x=4;x<96;x+=6)c.fillRect(x,4,1,21);
     c.fillRect(0,14,96,1.6);
     for(let x=10;x<96;x+=24){
       c.fillStyle=night?'#814833':'#c07148';c.fillRect(x-6,14,12,9);
       for(let j=0;j<6;j++){
         c.fillStyle=j%2?(night?'#638767':'#9ebd58'):(night?'#2d5441':'#4d863e');
         c.fillRect(x-9+j*3,6+(j*5)%7,5,7)
       }
     }
   }
   c.fillStyle=light;c.fillRect(0,1,96,2);c.fillRect(0,24,96,2);c.restore()
 }
 function neighbourhood(T,i,w,night,shop,city,real){
   const art=(shop?scenery.shops:scenery.housing)[i];
   const offset=art.width+30,levels=shop?2:[4,7,3][i],base=shop?80:24;
   const fresh=levels*48+base;
   const m=surface(T,(shop?'shop':'home')+i+night+city+(real?'/photo':''),()=>{
     const c=canvas(offset+260,Math.max(fresh+36,art.height+4));
     c.fillStyle=night?'#20283a':'#b6a894';c.fillRect(0,0,c.canvas.width,c.canvas.height);
     c.drawImage(art,20,0);
     facades.streetWall(c,offset,night,city,i,levels,shop?art:null);
     if(real)globalThis.HighwayScenic.paintBlock(c,art,shop,city,i,night,offset);
     if(shop)frontage(c,offset,fresh,night,i);
     else balconyArt(c,offset+64,fresh+4,city,night);
     // The moulded bands on distant rooftop tanks are narrow enough to
     // use a swatch beside the AC unit instead of two intersecting tubes.
     c.fillStyle='#eaeaf4';c.fillRect(offset+164,fresh+3,30,30);
     for(const y of [9,26]){
       c.fillStyle='#6d7281';c.fillRect(offset+164,fresh+y,30,2);
       c.fillStyle='#fff';c.fillRect(offset+164,fresh+y-1,30,1)
     }
     return c
   },night);
   const {box,pole,quad,build}=batch(T,m);
   const balcony=[offset+65,fresh+5,94,26];
   const d=.83*w,cream=night?0x414657:0xe1d7c2,concrete=night?0x232736:0xa29380;
   const kol=city==='Kolkata',del=city==='Delhi';
   const trim=night?(kol?0x214d4f:del?0x713e33:0x52404a):kol?0x286758:del?0xb35b38:[0xb56846,0x77958c,0xd7904c][i];
   // Projecting galleries on the road-facing sides cast real shadows at
   // speed. Keep each balcony in the same building batch and atlas.
   function gallery(sign,wall,z,y){
     const span=d*.31;
     box(wall+sign*.54,y,z,1.14,.16,span+.16,cream);
     if(kol){
       box(wall+sign*1.02,y+.16,z,.12,.77,span,0xffffff,undefined,balcony);
       for(const end of [-1,1])box(wall+sign*.98,y+.18,z+end*span*.48,.13,2.29,.14,trim);
       box(wall+sign*.55,y+2.47,z,1.29,.15,span+.31,cream)
     }else if(del){
       for(let k=-2;k<=2;k++)box(wall+sign*1.02,y+.16,z+k*span*.2,.17,.73,span*.164,trim);
       box(wall+sign*1.02,y+.89,z,.21,.11,span+.17,cream)
     }else{
       for(let k=-1;k<=1;k++)box(wall+sign*.99,y+.16,z+k*span*.49,.08,.82,.08,concrete);
       for(const rise of [.53,.95])box(wall+sign*.99,y+rise,z,.08,.07,span,trim)
     }
   }
   function tank(x,y,z,r){
     pole([x,y,z],[x,y+r*1.75,z],r,r,0x343844,8,true,[offset+165,fresh+4,28,28]);
     pole([x,y+r*1.74,z],[x,y+r*1.98,z],r*.63,r*.63,0x1d242c,6,true);
   }
   // Service units stand proud of the wall with their own cast shadows.
   // Put a chajja over the windows and a separate, deeper ground awning.
   function returns(sign,z,bottom,count,rise){
     const wall=sign*w*.5;
     box(wall+sign*.41,bottom-.19,z,.96,.16,d+.25,cream);
     box(wall+sign*.85,bottom-.31,z,.1,.16,d+.27,trim);
     box(wall+sign*.09,.15,z+d*.31,.15,bottom+rise*count-.22,.15,concrete);
     if(shop){
       // On end bays only. Suspended clear of the pavement and within
       // the building setback, outside the drivable verge.
       box(wall+sign*.52,2.57,z,.99,.12,d*.97,night?0x715742:0x935b38);
       box(wall+sign*.95,2.53,z,.11,.055,d*.95,night?0xffedb3:cream);
       if(sign===1||i===0){
         const post=z+d*.385;
         box(wall+sign*.7,3.71,post,1.43,.08,.08,concrete);
         box(wall+sign*.91,2.34,post,.91,1.36,.16,0xffffff,[offset+65,fresh+5,68,100])
       }
     }
     if(!shop){
       for(const floor of [1,count-1]){
         gallery(sign,wall,z+(floor===1?-.22:.22)*d,bottom+floor*rise)
       }
     }
     for(let f=0;f<count;f++){
       const y=bottom+f*rise;
       box(wall+sign*.21,y+rise*.805,z,.49,.115,d-.55,cream);
       if(f%2===1&&count>2)continue;
       const slot=((f+i)%3-1)*d*.19;
       box(wall+sign*.19,y+.18,z+slot,.43,.55,.96,0xffffff,undefined,[offset+1,fresh+5,46,26]);
       box(wall+sign*.21,y+.09,z+slot,.55,.09,1.06,concrete)
     }
   }
   box(0,-.86,0,w,1,d,concrete);
   if(shop){
     // Individual shop roofs follow the exact bay widths of the Kannada art.
     // Project the signs and striped awnings out beyond the shop window.
     const spans=[[224,170,203],[158,260,179],[219,159,219]][i];
     let left=12;
     for(let j=0;j<3;j++){
       const src=spans[j],floors=(j+i)%2===0?2:1;
       const span=src/597*w,x=((left-12+src*.5)/597-.5)*w;
       const shopH=4.16,h=shopH+floors*2.42,top=190-floors*63;
       const dz=(j===1?.24:-.11),z=dz+d*.5;
       const front=[left+24,top,src-8,art.height-top];
       const flank=[offset+1,(levels-floors)*48+1,254,floors*48+base-2];
       box(x,0,dz,span-.035,h,d,0xffffff,front,flank);
       if(j!==1)returns(j-1,dz,shopH,floors,2.42);
       box(x,h-.12,dz,span+.13,.26,d+.3,cream);
       box(x,shopH+.37,dz,span+.08,.19,d+.39,cream);
       box(x,2.63,z+.2,span-.09,1.88,.45,0xffffff,[left+24,187,src-8,43]);
       // Sloping striped canvas and a scalloped hem seen from the road.
       // Share the atlas with each bay. There are no hidden box faces
       // between fabric strips.
       const stripes=j===1?9:3,out=z+(j===1?1.58:1.25);
       const fabric=kol?(night?0x305e5c:0x218b79):del?(night?0x883426:0xbd3c29):trim;
       for(let k=0;k<stripes;k++){
         const a=x-span*.5+k*span/stripes,b=a+span/stripes;
         const tint=k%2?cream:fabric;
         const topA=[a,2.69,z+.03],topB=[b,2.69,z+.03];
         const lipA=[a,2.43,out],lipB=[b,2.43,out];
         quad(lipA,lipB,topB,topA,tint);
         if(!k){
           const end=x+span*.5;
           quad(topA,[end,2.69,z+.03],[end,2.43,out],lipA,night?0xffca80:0x634539);
         }
         const left=[a,2.26,out],right=[b,2.26,out];
         quad(left,right,lipB,lipA,tint,undefined,.84);
         const edge=[(a+b)*.5,2.16,out];
         quad(left,edge,right,right,tint,undefined,.76);
         if(!k)quad(lipA,topA,[a,2.43,z+.03],[a,2.43,z+.03],fabric);
         if(k===stripes-1)quad(topB,lipB,[b,2.43,z+.03],[b,2.43,z+.03],fabric)
       }
       if(j!==1)tank(x,h+.14,.13,Math.min(.89,span*.14));
       left+=src
     }
   }else{
     const floors=[4,7,3][i],rise=3.08,h=floors*rise+1.4;
     const front=[27,55,art.width-16,art.height-55],q=d*.5;
     box(0,0,0,w,h,d,0xffffff,front,[offset+1,1,254,fresh-2]);
     for(const sign of [-1,1])returns(sign,0,1.4,floors,rise);
     box(0,h-.16,0,w+.38,.29,d+.38,cream);
     box(0,h+.12,0,w*.37,2.4,d*.3,concrete);
     box(0,h+2.46,0,w*.4,.24,d*.33,cream);
     tank(-w*.3,h+.13,q*.36,.88);tank(-w*.3,h+.13,-q*.05,.88);
     for(let f=0;f<floors;f++){
       const y=1.4+f*rise;
       box(0,y,0,w+.31,.18,d+.31,cream);
       for(let k=0;k<4;k++){
         if((k+i)%3!==0&&!(i===0&&k===1))continue;
         const x=(k-1.5)*w/4;
         box(x,y,q+.4,w*.25,.22,1.06,cream);
         box(x,y+.21,q+.88,w*.245,.66,.12,0xffffff,balcony);
         box(x,y+.84,q+.88,w*.25,.11,.2,trim);
         for(const end of [-1,1])box(x+end*w*.119,y+.21,q+.4,.14,.65,.88,concrete)
       }
     }
     for(const end of [-1,1])box(end*w*.49,0,q,.52,h,.42,trim)
   }
   return build()
 }

 // Build four sprays of individually coloured leaves. The same small atlas
 // supplies palms, crowns, hedges and the grassy tufts at the foot of trees.
 // Reuse the source bitmap across drives. A new GPU texture is still
 // created when the WebGL scene is rebuilt or recovers its context.
 let foliageSheet;
 function foliageAtlas(){
   if(foliageSheet)return foliageSheet;
   const c=canvas(1024,512),r=random(2871);
   const palettes=[
     ['#112d21','#1b4226','#386338','#48783b','#78a144','#c1ce64'],
     ['#18281b','#304728','#475b21','#718831','#9fb445','#ddd468'],
     ['#6e310f','#b25111','#dd7115','#ffa825','#ffd33d','#fff287'],
     ['#722233','#ae2c46','#db4664','#f37284','#ff9f9f','#ffccd0']
   ];
   for(let j=0;j<4;j++){
     c.save();c.translate(j*256+128,126);
     const tufts=[];
     for(let i=0;i<40;i++){
       const angle=i*2.39996,dist=86*Math.sqrt(r());
       tufts.push([Math.cos(angle)*dist,Math.sin(angle)*dist*.93,15+r()*21])
     }
     tufts.sort((a,b)=>b[1]-a[1]);
     for(const [x,y,span] of tufts){
       const palette=palettes[j>=2&&r()>.57?j%2:j];
       c.fillStyle=palette[1];
       c.beginPath();c.ellipse(x,y,span*.76,span*.69,0,0,tau);c.fill();
       for(let k=0;k<39;k++){
         const th=k*2.4,dist=Math.sqrt(r()),dx=Math.cos(th)*dist,dy=Math.sin(th)*dist;
         const brightness=2.1-dy*1.84-y*.009+r()*1.8;
         c.fillStyle=palette[Math.min(5,Math.max(0,Math.floor(brightness)))];
         c.beginPath();c.ellipse(x+dx*span,y+dy*span,2.55+r()*5.2,1.1+r()*2.75,th+r()-.5,0,tau);c.fill()
       }
     }
     c.restore()
   }
   // A palm blade has two rows of separate, slightly torn leaflets. The
   // frond bends in 3D along its midrib and folds downward on both sides.
   for(const side of [-1,1])for(let i=0;i<84;i++){
     const t=i/85,x=10+794*t,y=382,dx=10+(1-t)*27;
     const drop=side*(.28+.72*Math.sin(Math.PI*t))*(73+42*r());
     c.fillStyle=palettes[i%2][1+Math.floor(r()*4)];
     c.beginPath();c.moveTo(x,y);c.lineTo(x+14,y);c.quadraticCurveTo(x+dx,y+drop*.64,x+dx+10,y+drop);
     c.quadraticCurveTo(x+dx-9,y+drop*.5,x,y);c.fill()
   }
   c.fillStyle='#909447';c.fillRect(4,379,816,6);
   c.fillStyle='#384526';c.fillRect(4,381,816,3);
   // Long grooves and rough flecks on the trunk and heavier limbs.
   c.fillStyle='#dfd8ce';c.fillRect(830,264,146,232);
   for(let i=0;i<620;i++){
     const x=838+r()*130,y=270+r()*217;
     c.fillStyle=i%3?'#42382d55':'#fff6ce84';
     c.fillRect(x,y,1+r()*2.5,1+Math.min(485-y,44*r()**3))
   }
   foliageSheet=c;return c
 }

 function vegetation(T,i,w,lean,hedge,real){
   const m=real?surface(T,'leaves/photo',()=>globalThis.HighwayScenic.foliage(foliageAtlas()),false,true):
     surface(T,'leaves',foliageAtlas,false,true);
   const {pole,box,quad,build}=batch(T,m),r=random(39361+i*1841+w*433);
   const bark=0x926f52,bloom=i===1?2:i===3?3:-1;
   function spray(x,y,z,width,height,variety,angle,tilt,brightness){
     const a=Math.cos(angle)*width*.5,b=Math.sin(angle)*width*.5;
     const d=Math.sin(tilt)*height*.5,u=d*Math.sin(angle),v=-d*Math.cos(angle),h=Math.cos(tilt)*height*.5;
     // Keep the outer sprays over a truck roof, even on a graded road.
     if(y>2)y=Math.max(y,h+4.7);
     quad([x-a-u,y-h,z-b-v],[x+a-u,y-h,z+b-v],[x+a+u,y+h,z+b+v],[x-a+u,y+h,z-b+v],
       0xffffff,[variety*256+2,2,252,250],brightness)
   }
   function crown(x,y,z,size,squash,flowers,light,count=5){
     // Vary both azimuth and tilt. Even from below there is a branching
     // canopy with gaps through which the sky and buildings are visible.
     const off=r()*tau;
     for(let k=0;k<count;k++){
       const a=off+2.4*k,t=(r()-.37)*1.9;
       const radius=size*(k<2?.06:.19),bloom=flowers>=0&&k>=count-2&&r()<.51;
       const span=size*(.72+r()*.29)*(bloom?.68:1);
       spray(x+Math.cos(a)*radius,y+size*squash*(bloom?.26:(r()-.52)*.35),z+Math.sin(a)*radius,
         span,span*squash,bloom?flowers:r()>.73?1:0,a+.82,t,light*(.86+r()*.25))
     }
   }
   if(real&&w<18&&i!==1){
     // Two crossed crowns share a physical trunk. Preserve the original
     // tabebuias, and the long arched mesh canopies on Hosur Road.
     const palm=i===2,tile=palm?1:i===0?0:2;
     const rise=palm?1.48:.888,root=[.454,.326,.467][tile];
     const leaf=[2+tile*340,515,337,378];
     function cutout(x,z,width,angle){
       const high=width*rise,ca=Math.cos(angle),sa=Math.sin(angle);
       const a=-root*width,b=a+width;
       quad([x+a*ca,-.05,z+a*sa],[x+b*ca,-.05,z+b*sa],
         [x+b*ca,high,z+b*sa],[x+a*ca,high,z+a*sa],0xffffff,leaf,.96);
       const top=high*(palm?.72:.48),bend=(palm?.14:.017)*width;
       pole([x,-.56,z],[x+bend*ca,top,z+bend*sa],width*.024,width*.011,0x786451,7,false,true);
       // Turn a second, shorter branch into the depth axis. Its texture
       // stops above the fork so a passing camera sees a single trunk.
       const layer=palm?.46:.68,span=width*(palm?.87:.78);
       const cx=x+bend*ca,cz=z+bend*sa,ax=-root*span,bx=ax+span;
       const y=high*(1-layer*.90),h=high*.975;
       quad([cx-ax*sa,y,cz+ax*ca],[cx-bx*sa,y,cz+bx*ca],
         [cx-bx*sa,h,cz+bx*ca],[cx-ax*sa,h,cz+ax*ca],
         0xffffff,palm?[leaf[0],leaf[1],leaf[2],leaf[3]*layer]:[tile===0?2:258,2,252,250],.86)
     }
     cutout(0,0,w,(r()-.5)*.57);
     if(palm)cutout(-.13*w,w*.29,w*.69,.51);
     for(let j=0;j<4;j++)spray((r()-.5)*1.24,.12,(r()-.5)*1.2,.68,.51,j%2,j*2.4,.27,.64);
     return build()
   }
   if(hedge){
     const planted=i===1;
     if(planted){
       box(0,-.36,0,1.36,1.21,w,0x9e927d);
       box(0,.71,0,1.48,.18,w+.08,0xe4ddc9);
       for(let k=0;k<4;k++)box(0,0,w*(k/3-.5),1.49,.91,.25,0xc9bdac)
     }
     for(let k=0;k<9;k++)crown((r()-.5)*.46,(planted?1.04:.52)+.22*r(),
       w*(k/9-.45),1.83+r()*.37,.93,i===1?3:i===2?2:-1,.98,3);
     return build()
   }
   if(i===2){
     for(const scale of [1,.71]){
       const dir=scale===1?1:-1,H=w*1.17*scale,X=w*.124*dir,Z=dir*w*.088;
       let prev=[X*.4,-.55,Z];
       for(let k=1;k<=9;k++){
         const t=k/9,p=[X*(.4+.6*t*t)+Math.sin(t*Math.PI)*w*.065,H*t,Z+t*t*w*.058];
         pole(prev,p,w*(.025-.011*t),w*(.023-.011*t),k%3?0x8a704e:0x6b5b48,7);
         prev=p
       }
       const [x,y,z]=prev;
       for(let j=0;j<17;j++){
         const a=2.39996*j+scale,rx=Math.cos(a),rz=Math.sin(a);
         const reach=(.3+r()*.09)*w*scale,bend=(.5+r()*.23)*reach;
         const drop=reach*((j%5)*.23-.35),color=[0x718643,0xb2c65b,0xe6e6a4,0xecde87][j%4];
         const point=(t,s)=>{
           const side=reach*.24*s;
           return [x+rx*t*reach-rz*side,y+t*(1-t)*bend*2.1-t*drop-Math.abs(side)*.78,z+rz*t*reach+rx*side]
         };
         for(let n=0;n<3;n++){
           const s=n/3,t=(n+1)/3;
           for(const v of [-1,0])quad(point(s,v),point(t,v),point(t,v+1),point(s,v+1),
             color,[4+n*272,382+v*121,272,121],1.15)
         }
       }
     }
   }else{
     const wide=w>=18,h=wide?w*.56:Math.max(7.3,w*(i===0?.82:.91));
     const radius=w*(wide?.021:.027),drift=(wide?lean*.11:(r()-.5)*.045)*w;
     const fork=[drift*.24,h*.35,0],mid=[drift*.061,h*.18,-radius*.31];
     pole([0,-1.2,0],mid,radius*1.52,radius,bark,8,false,true);
     pole(mid,fork,radius*1.04,radius*.84,bark,8,false,true);
     const head=[drift*.69,h*.74,-radius];
     pole(fork,head,radius*.86,radius*.31,bark,7,false,true);
     for(let n=0;n<10;n++){
       const a=n*2.39996+r()*.36,d=w*(.19+.142*r()),dx=d*Math.cos(a),dz=d*Math.sin(a);
       const end=[dx+drift,h*(.71+r()*.115)-d*.18,dz];
       const elbow=[dx*(.41+r()*.2)+drift*.52,h*(.47+r()*.088),dz*.48];
       const root=[fork[0]+drift*.11*r(),h*(.29+r()*.15),-radius*.18];
       pole(root,elbow,radius*.56,radius*.31,bark,4,false,true);
       pole(elbow,end,radius*.34,radius*.11,bark,4,false,true);
       const tip=[end[0]+Math.sin(a)*w*.08,end[1]+h*.044,end[2]-Math.cos(a)*w*.084];
       pole(elbow,tip,radius*.24,radius*.084,bark,3);
       const span=w*(.29+r()*.11);
       crown(...end,span,wide?.58:.82,bloom,.94,4);
       crown(...tip,span*.68,wide?.64:.87,bloom,1.14,3)
     }
     for(let n=0;n<5;n++){
       const a=n*tau/5;
       crown(drift+w*Math.cos(a)*.111,h*(.85+r()*.07),w*Math.sin(a)*.12,w*.37,wide?.66:.86,bloom,1.2)
     }
   }
   if(lean<=0)for(let k=0;k<7;k++)spray((r()-.5)*1.3,.09,(r()-.5)*1.3,.83,.56,k%2,k*2.4,.31,.6);
   return build()
 }

 function streetlamp(T,i,w,night,shift){
   const m=surface(T,'lamp'+night,null,night),{pole,box,build}=batch(T,m);
   const dir=i?-1:1,h=w*3.25;
   const base=night?0x263042:0x424956,steel=night?0x667180:0x8b9298;
   box(0,-.35,0,.38,.58,.38,base);
   pole([0,.22,0],[0,1.02,0],.157,.14,base,8);
   pole([0,.66,0],[0,.79,0],.156,.15,night?0xffb95c:0xf0bf48,8);
   pole([0,.99,0],[0,h-.89,0],.101,.072,steel,8);
   let end=[0,h-.89,0];
   for(let k=1;k<=4;k++){
     const a=Math.PI*.125*k,p=[dir*(1-Math.cos(a))*.71,h-.89+Math.sin(a)*.71,0];
     pole(end,p,.073,.073,steel);end=p
   }
   const x=dir*w*.77;
   pole(end,[x,h,0],.073,.068,steel);
   box(x,h-.096,0,.84,.16,.39,base);
   box(x,h-.13,0,.73,.083,.36,night?0xfff5d9:0xe6e8db);
   const mesh=build();
   if(shift)mesh.geometry.translate(shift,0,0);
   if(night){
     if(!materials.has('halo')){
       const c=canvas(64,64),glow=c.createRadialGradient(32,32,0,32,32,32);
       glow.addColorStop(0,'#fff9c9');glow.addColorStop(.14,'#ffdc99bb');
       glow.addColorStop(.5,'#ffb96435');glow.addColorStop(1,'#ffb25000');
       c.fillStyle=glow;c.fillRect(0,0,64,64);
       const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;
       materials.set('halo',new T.SpriteMaterial({map,transparent:true,depthWrite:false,
         blending:T.AdditiveBlending,toneMapped:false}))
     }
     const halo=new T.Sprite(materials.get('halo'));
     halo.position.set(x+shift,h-.17,.13);halo.scale.set(2.87,2.48,1);
     mesh.add(halo)
   }
   return mesh
 }
 function make(T,o,g){
   const id=key(o,g);
   if(!id)return null;
   if(!models.has(id)){
     const [kind,index,size,light,shift]=id.split('/'),i=+index,w=+size,night=light==='night';
     const real=id.endsWith('/photo');
     let mesh;
     if(kind==='lamp')mesh=streetlamp(T,i,w,night,+shift);
     else if(kind==='tree'||kind==='hedge')mesh=vegetation(T,i,w||7,+light||0,kind==='hedge',real);
     else if(kind==='home'||kind==='shop')mesh=neighbourhood(T,i,w,night,kind==='shop',g.route.city,real);
     else mesh=tower(T,i,w,light,kind==='park',g.route.city);
     mesh.name=id;models.set(id,mesh)
   }
   return models.get(id).clone()
 }
 // Footings, awnings and fascia lie in front of the route-authored shop
 // name. Projecting them as geometry gives the sign a changing silhouette
 // at street level, without baking the shopkeeper's name onto another atlas.
 function arcade(T,o,g){
   const w=o.w,h=o.w*o.art.height/o.art.width,night=g.night;
   const lot=o.restaurant?'food':o.banner?'office':o.landmark;
   const id='fascia/'+lot+'/'+w+'/'+h.toFixed(2)+'/'+night;
   if(!models.has(id)){
     const m=surface(T,'street-metal/'+night,null,night);
     const {box,pole,quad,build}=batch(T,m);
     const steel=night?0x202638:0x343d44,cream=night?0x857869:0xdcd2c0;
     const led=night?0xffe8b5:0xfff2da,edge=night?0x645348:0x887669;
     const x=w*.48,awning=w*(o.restaurant?.207:.229),red=/BAKERY|MARKET/.test(lot);
     const skin=red?0x951f23:lot==='food'?0x11534f:0x355265;
     // A solid plinth follows the site even on a grade. Terraced footings
     // keep angled returns seated on the kerb at each end of the building.
     box(0,-1.25,-2.85,w*.993,1.32,6.15,steel);
     for(let j=0;j<3;j++)box(0,-.51,.4+j*.35,w*(.985-.027*j),.59-.056*j,.42,j===2?steel:edge);
     if(lot!=='LOTUS TEMPLE'){
       for(const sign of [-1,1]){
        box(sign*x,-.19,.072,.37,h*.934,.44,cream);
        box(sign*(x+.17),.3,.26,.08,h*.84,.09,steel);
        for(const y of [.56,h*.47,h*.8])box(sign*(x+.17),y,.274,.129,.054,.117,edge);
        // Sheet-panel side bays wrap around the corner instead of a bare
        // 6 m concrete end wall. Offset mullions from the glass.
        box(sign*(x+w*.014),.16,-3.03,.18,h*.91,5.94,0x273242);
        for(let row=1;row<h-1.6;row+=3.26){
          for(let i=0;i<3;i++){
           const glass=night?((i+row|0)%3===0?0xc99359:0x1f364e):0x537187;
           box(sign*(w*.495+.099),row,-1.08-i*1.91,.07,1.73,1.72,glass);
           box(sign*(w*.495+.154),row+.64,-1.08-i*1.91,.047,.086,1.76,steel)
          }
          box(sign*(w*.493+.13),row+1.84,-3.05,.47,.11,6,cream)
        }
       }
       if(lot!=='RUSSELL MARKET')box(0,h*.93,-2.96,w*.999,.16,6.38,cream);
       if(!o.banner){
         box(0,awning-.105,.69,x*2,.16,1.48,steel);
         box(0,awning-.2,1.35,x*2,.086,.13,led);
         for(let i=0;i<20;i++){
           const a=x*(i*.1-1),b=a+x*.1,col=i%2&&red?0xf7ddbd:skin;
           quad([a,awning-.07,1.63],[b,awning-.07,1.63],[b,awning+.49,.035],[a,awning+.49,.035],col);
           box((a+b)*.5,awning-.29,1.59,b-a,.235,.087,col);
           if(i%3===0)box((a+b)*.5,awning-.32,1.41,.43,.075,.24,led)
         }
         for(const u of [-.93,-.51,.51,.93]){
           box(u*x,.02,1.26,.117,awning-.14,.147,steel);
           box(u*x,.04,1.26,.236,.37,.245,edge);
           pole([u*x,awning-.99,1.26],[u*x,awning-.19,.16],.055,.055,cream)
         }
         // Local flowerpots and spiked leaves on the front steps.
         for(const sign of [-1,1])for(let j=0;j<2;j++){
           const u=sign*(x*.81-j*.94),z=.93+.55*j;
           pole([u,-.02,z],[u,.68,z],.21,.36,0xb36342,8,true);
           pole([u,.64,z],[u,.75,z],.38,.38,0xd38a60,8,true);
           for(let i=0;i<11;i++){
             const t=i*2.4,r=.18+i*.043;
             pole([u,.67,z],[u+Math.sin(t)*r,1.84-r*1.21,z+Math.cos(t)*r],.13,.01,i%3?0x427048:0x748344,3)
           }
         }
       }
     }
     const root=build();root.name=id;models.set(id,root)
   }
   return models.get(id).clone()
 }
 // Keep the twelve parts of each pier in roadmesh's existing shadow batch.
 // The cap widens only above vehicle height. The painted footing and fluted
 // concrete faces stay inside the old 1.25 m roadside clearance.
 function pier(block,bridge,a,x,y,city){
   const base=-Math.max(0,a.elev)-.5,top=y-.57;
   const trim=city==='Kolkata'?0x357bb0:city==='Delhi'?0xb45b41:0x776495;
   const face=city==='Kolkata'?0xdbe6df:0xd4cbb6;
   const h=top-base;
   block(bridge,a,x,base+h*.5,0,1.2,h,1.52,0xa79f91);
   block(bridge,a,x,top-.19,0,2.8,.39,1.95,0x77746e);
   block(bridge,a,x,top-.535,0,2.14,.31,1.82,0xc1b8ab);
   block(bridge,a,x,top-.815,0,1.59,.26,1.73,0x686864);
   block(bridge,a,x,top-1.07,0,1.25,.26,1.64,trim);
   block(bridge,a,x,top-1.27,0,1.25,.15,1.64,face);
   const shaft=Math.max(.1,top-2.65);
   block(bridge,a,x,1.25+shaft*.5,0,.88,shaft,1.56,0x706f6a);
   block(bridge,a,x,1.25+shaft*.5,0,.71,shaft,1.59,face);
   block(bridge,a,x,(base+1.24)*.5,0,1.23,1.24-base,1.66,0x363638);
   block(bridge,a,x,.29,0,1.25,.19,1.69,0xeab73b);
   block(bridge,a,x,.82,0,1.25,.19,1.69,0xeab73b);
   block(bridge,a,x,1.23,0,1.25,.11,1.69,0xe6d8b4)
 }
 // The renderer disposes the pooled meshes and their shared GPU resources.
 function clear(){models.clear();materials.clear()}
 return {key,make,arcade,clear,pier,batch,surface}
})();

;
/* roadcars.js */
'use strict';
// Local metres, nose at -Z. Each pool entry owns its arrays so damage
// never bleeds to a second vehicle. Two draw calls including lamps and rims.
const roadCars3D=(()=>{
 const lengths={bus:10.2,school:8.4,truck:7.2,thar:4.1,creta:4.2,van:4.1,cab:4.1,
   auto:2.65,bike:1.85,swiggy:1.85,zomato:1.85,blinkit:1.85,zepto:1.85,
   ebike:1.75,scooter:1.98,cycle:1.91,person:.54};
 const finish={a4:0xb9c6d2,a6:0x9e2736,q3:0xcc842a,q5:0x194980,q7:0xdbe1e2,
   q7old:0x17243b,bmw:0x164f99,merc:0xc6c6c6,macan:0x154c8e,cayenne:0x9f252c,
   compass:0x374a40,octavia:0x236049,rapid:0xd6d9e2,city:0xaf1a2e};
 const delivery={swiggy:0xff670b,zomato:0xeb1936,zepto:0x8123d9,blinkit:0xffd416};
 const ink=0x101721,rubber=0x151821,steel=0x394653,alloy=0xaab9c4,white=0xeff5f7,
   glass=0x1d344a,gold=0xffc021,red=0xe11d30,darkRed=0x711124,blue=0x19549c;
 const typeOf=o=>o.type||o.calling||o.car?.sprite||o.car?.id||(o.opposing&&o.w>2.4?'truck':'car');
 const widthOf=o=>o.w||o.car?.width||(typeof widths!=='undefined'&&widths[typeOf(o)])||1.86;
 const coat=(o,k)=>o.rival&&Number.isInteger(o[k])&&o[k]>=0&&o[k]<=0xffffff?o[k]:null;
 function key(o){
   return typeOf(o)+'/'+widthOf(o)+(o.ghost?'/ghost':'')+(o.special?'/'+o.special:'')+
     (o.rival?'/crew/'+coat(o,'paint')+'/'+coat(o,'stripe'):'')
 }
 function length(o){return lengths[typeOf(o)]||4.6}
 const sides=[-1,1],tau=Math.PI*2;
 const sat=x=>Math.max(0,Math.min(1,x));
 const colors=new Map();
 function create(T,o,g,distant=false){
   const root=new T.Group(),type=typeOf(o),W=widthOf(o),L=length(o),Z=L/2;
   root.name='Road · '+type;
   const paints={p:[],c:[],i:[]},detail={p:[],c:[],i:[],uv:[]};
   const ambulance=o.special==='ambulance',electric=o.special==='electric',tanker=o.special==='tanker';
   const stripe=coat(o,'stripe');
   const lamps=[],motion=[],wheelRuns=[],prints=new Map();
   let atlas,pen,line=0,routeText;
   function tint(col){
     if(!colors.has(col))colors.set(col,new T.Color(col));
     return colors.get(col)
   }
   function face(col,pts,batch=paints,uv,lower=1,upper=lower){
     const base=batch.p.length/3,c=tint(col);
     for(let j=0;j<pts.length;j++){
       const p=pts[j],s=j<2?lower:upper;
       batch.p.push(p[0],p[1],p[2]);
       batch.c.push(c.r*s,c.g*s,c.b*s);
       if(batch.uv)batch.uv.push(uv?.[2*j]??.5,uv?.[2*j+1]??.03);
       if(j>1)batch.i.push(base,base+j-1,base+j)
     }
   }
   function box(c,x,y,z,w,h,d){
     const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,f=z-d/2,t=z+d/2;
     const l1=[l,a,t],r1=[r,a,t],l2=[l,b,t],r2=[r,b,t],
       l3=[l,a,f],r3=[r,a,f],l4=[l,b,f],r4=[r,b,f];
     face(c,[l1,r1,r2,l2]);face(c,[r1,r3,r4,r2]);face(c,[r3,l3,l4,r4]);
     face(c,[l3,l1,l2,l4]);face(c,[l2,r2,r4,l4]);face(c,[l3,r3,r1,l1])
   }
   // Loft rounded rectangular sections. The centre vertices on long faces
   // let panels fold independently on impact.
   function ring([y,w,f,b,r],x){
     const a=.293*r;
     return [[x,y,b],[x+w-r,y,b],[x+w-a,y,b-a],[x+w,y,b-r],[x+w,y,(f+b)/2],
       [x+w,y,f+r],[x+w-a,y,f+a],[x+w-r,y,f],[x,y,f],[x-w+r,y,f],
       [x-w+a,y,f+a],[x-w,y,f+r],[x-w,y,(f+b)/2],[x-w,y,b-r],
       [x-w+a,y,b-a],[x-w+r,y,b]]
   }
   function shell(col,levels,x=0){
     let prev;
     for(const level of levels){
       const next=ring(level,x);
       if(!prev)face(col,[next[0],...next.slice(1).reverse()]);
       else for(let i=0;i<16;i++){
         const j=(i+1)%16;
         const pillar=level[8]&&(i%4===1||i%4===2);
         face(pillar?level[8]:level[5]??col,[prev[i],prev[j],next[j],next[i]],
           paints,null,pillar?.96:level[6]??1,pillar?1.06:level[7]??1)
       }
       prev=next
     }
     face(col,prev)
   }
   function pod(c,x,y,z,w,h,d,r){
     r=Math.min(w*.41,h*.41,d*.41,r);
     const f=z-d/2,b=z+d/2,a=y-h/2,t=y+h/2;
     shell(c,[[a,w/2-r*.45,f+r*.45,b-r*.45,r*.5],
       [a+r*.65,w/2,f,b,r],[t-r*.65,w/2,f,b,r],[t,w/2-r*.45,f+r*.45,b-r*.45,r*.5]],x)
   }
   function tube(c,a,b,r,R=r,n=7,cap=true){
     const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
     const u=new T.Vector3(0,1,0);
     if(Math.abs(axis.y)>.92)u.set(1,0,0);
     u.cross(axis).normalize();
     const v=new T.Vector3().crossVectors(axis,u),start=[],end=[];
     for(let j=0;j<n;j++){
       const cs=Math.cos(tau*j/n),sn=Math.sin(tau*j/n),
         x=u.x*cs+v.x*sn,y=u.y*cs+v.y*sn,z=u.z*cs+v.z*sn;
       start.push([a[0]+x*r,a[1]+y*r,a[2]+z*r]);
       end.push([b[0]+x*R,b[1]+y*R,b[2]+z*R])
     }
     for(let i=0;i<n;i++){
       const j=(i+1)%n;face(c,[start[i],start[j],end[j],end[i]])
     }
     if(cap===true)face(c,start.reverse());if(cap)face(c,end)
   }
   function panel(c,x,y,z,w,h,normal=1,batch=paints,uv){
     const a=x-normal*w/2,b=x+normal*w/2;
     face(c,[[a,y-h/2,z],[b,y-h/2,z],[b,y+h/2,z],[a,y+h/2,z]],batch,uv)
   }
   function lens(role,x,y,z,w,h,normal=1){
     lamps.push({role,from:detail.c.length});
     panel(white,x,y,z,w,h,normal,detail)
   }
   function lampQuad(role,reverse,pts){
     lamps.push({role,from:detail.c.length});
     face(white,reverse?pts.reverse():pts,detail)
   }
   // Four sign bands and a white strip for coloured lamps. Route indicators
   // can change while a bus enters the next section.
   function stamp(text,fg,bg,row){
     const y=row*58;
     pen.fillStyle=bg;pen.fillRect(0,y,256,58);
     pen.fillStyle=fg;pen.font='900 46px Arial, sans-serif';
     pen.textAlign='center';pen.textBaseline='middle';
     pen.fillText(text,128,y+31,237);atlas.needsUpdate=true
   }
   function sign(text,fg,bg,x,y,z,w,h,dir=1){
     if(typeof document==='undefined'){
       panel(Number('0x'+bg.slice(1)),x,y,z,w,h,dir);return
     }
     if(!atlas){
       const tile=document.createElement('canvas');tile.width=tile.height=256;
       pen=tile.getContext('2d');pen.fillStyle='#fff';pen.fillRect(0,0,256,256);
       atlas=new T.CanvasTexture(tile);atlas.colorSpace=T.SRGBColorSpace
     }
     if(!prints.has(text)){stamp(text,fg,bg,line);prints.set(text,line++)}
     const top=1-(prints.get(text)*58+2)/256,bottom=top-54/256;
     panel(white,x,y,z,w,h,dir,detail,[.01,bottom,.99,bottom,.99,top,.01,top])
   }
   function plate(z,y,id,commercial=true,x=0,w=.49){
     const dir=Math.sign(z),h=w*.245;
     box(ink,x,y,z,w+.035,h+.035,.032);
     sign(id,'#121926',commercial?'#ffcb34':'#e2e9ea',x,y,z+dir*.019,w,h,dir)
   }
   function animate(batch,y,z,mode,fn){
     const begin=batch.p.length;
     fn();
     motion.push({batch,y,z,mode,begin,end:batch.p.length})
   }
   // Indexed strips keep the normals continuous over pressed sheet metal.
   // Duplicate a rail only at a real crease, lamp joint or trim boundary.
   function skin(col,rows,reverse=false){
     const t=tint(col),n=rows[0].length;
     for(let j=0;j<rows.length;j++)for(let k=0;k<n;k++){
       const [x,y,z,m=1]=rows[j][k],b=paints.p.length/3,a=b-n;
       paints.p.push(x,y,z);paints.c.push(t.r*m,t.g*m,t.b*m);
       if(j&&k){
         if(reverse)paints.i.push(a-1,b,a,b,a-1,b-1);
         else paints.i.push(a-1,a,b,b,b-1,a-1)
       }
     }
   }
   function wheel(x,z,r,t,side,arch=true){
     const begin=paints.p.length,out=x+side*t/2;
     if(arch){
       const h=r*1.056;
       tube(ink,[out-side*.07,h,z],[out-side*.018,h,z],h,h,16,'end')
     }
     if(!arch&&side){
       // Inset tread and a rolled-over sidewall, tucked inside the wheel well.
       const tire=(d,R,m)=>Array.from({length:21},(_,i)=>
         [out-d*side,r+R*r*Math.cos(tau*i/20),z+R*r*Math.sin(tau*i/20),m]);
       skin(0x1c1e20,[tire(t,.94,.48),tire(t-.021,1,.85),tire(.024,1,1),tire(0,.91,1.2)],side<0);
       skin(0x1c1e20,[tire(0,.91,1),tire(-.002,.68,.68)],side<0);
       face(ink,side>0?tire(t,.94).reverse():tire(t,.94))
     }else tube(rubber,[side?out-side*t:x-t/2,r,z],[side?out:x+t/2,r,z],r,r,16);
     for(const s of side?[side]:sides){
       const p=x+s*t/2;
       tube(steel,[p,r,z],[p+s*.004,r,z],r*.71,r*.685,16,false);
       tube(alloy,[p+s*.004,r,z],[p+s*.009,r,z],r*.675,r*.625,16,'end');
       if(Z>3){
         // Ventilated pressed-steel wheels and deep hubs on buses and lorries.
         tube(0x787e82,[p+s*.008,r,z],[p+s*.011,r,z],r*.58,r*.553,16,'end');
         tube(steel,[p+s*.011,r,z],[p+s*.045,r,z],r*.324,r*.29,12,'end');
         tube(alloy,[p+s*.044,r,z],[p+s*.052,r,z],r*.195,r*.172,10,'end');
         animate(detail,r,z,'wheel',()=>{
           for(let i=0;i<9;i++){
             const pt=(d,u)=>[p+s*.018,r+d*r*Math.cos(tau*i/9+u),z+d*r*Math.sin(tau*i/9+u)];
             const q=[pt(.39,-.128),pt(.51,-.12),pt(.51,.12),pt(.39,.128)];
             face(ink,s>0?q:q.reverse(),detail)
           }
         });
         continue
       }
       tube(0x25292d,[p+s*.008,r,z],[p+s*.011,r,z],r*.588,r*.588,16,'end');
       tube(steel,[p+s*.012,r,z],[p+s*.021,r,z],r*.163,r*.125,8,'end');
       animate(detail,r,z,'wheel',()=>{
         const count=type==='cab'||type==='van'?9:5;
         for(let j=0;j<count;j++){
           const at=j*tau/count;
           const point=(a,d)=>[p+s*.016,r+r*Math.cos(a)*d,z+r*Math.sin(a)*d];
           const q=[point(at-.32,.123),point(at-.035,.61),point(at+.096,.61),point(at+.28,.123)];
           face(0x78818a,s>0?q:q.reverse(),detail);
           if(count===5){
             const v=[point(at+.1,.25),point(at+.21,.61),point(at+.282,.61),point(at+.25,.25)];
             face(0xb6c1cc,s>0?v:v.reverse(),detail)
           }
         }
       })
     }
     wheelRuns.push({begin,end:paints.p.length})
   }
   function chassis(w,r,axles,t=.21){
     box(ink,0,r*.88,(axles[0]+axles.at(-1))/2,w*1.53,r*.7,axles.at(-1)-axles[0]+r);
     for(const s of sides)for(const z of axles)wheel(s*(w-t/2+.019),z,r,t,s)
   }
   function mirrors(w,y,z,c,heavy=false){
     for(const s of sides){
       box(ink,s*(w+.025),y-.036,z,.19,.037,.054);
       if(heavy){
         box(c,s*(w+.071),y,z,.132,.27,.116);
         panel(alloy,s*(w+.071),y,z+.061,.11,.235)
       }else{
         const X=s*(w+.071),row=(x,h,d)=>[[X-x,y+h,z+d],[X+x,y+h,z+d]];
         skin(c,[row(.061,-.037,-.063),row(.079,.022,-.074),
           row(.057,.053,-.031),row(.062,.047,.043)],true);
         for(const k of sides){
           const q=[[X+k*.061,y-.037,z-.063],[X+k*.079,y+.022,z-.074],
             [X+k*.057,y+.053,z-.031],[X+k*.062,y+.047,z+.043],[X+k*.068,y-.037,z+.043]];
           face(c,k<0?q:q.reverse())
         }
         skin(ink,[row(.069,-.038,.043),row(.077,.011,.043),row(.062,.047,.043)]);
         skin(0x77848a,[row(.058,-.028,.046),row(.066,.009,.046),row(.053,.035,.046)])
       }
     }
   }
   function rearStack(x,y,z,w=.16,h=.45){
     box(ink,x,y,z,w+.04,h+.05,.046);
     lens(x<0?'left':'right',x,y+h*.344,z+.025,w,h*.25);
     lens('red',x,y+h*.045,z+.025,w,h*.29);
     lens('stop',x,y+h*.045,z+.028,w*.82,h*.114);
     panel(white,x,y-h*.205,z+.025,w,h*.137);
     lens('red',x,y-h*.39,z+.025,w,h*.167)
   }
   function grille(z,y,w,h,n=4){
     const dir=Math.sign(z);
     panel(ink,0,y,z,w,h,dir);
     for(let i=1;i<=n;i++)panel(steel,0,y-h/2+h*i/(n+1),z+dir*.005,w*.98,.015,dir)
   }
   function passenger(){
     const jeep=type==='thar',van=type==='van',taxi=type==='cab',creta=type==='creta';
     const yellow=taxi&&!o.police&&g.route?.city==='Kolkata';
     const suv=jeep||creta||['q3','q5','q7','q7old','compass','cayenne','macan'].includes(type);
     const c=coat(o,'paint')??(ambulance?0xf4f6f6:jeep?0x33383f:creta?0xe0e2dd:van?0xa9b2b9:yellow?0xf9b914:taxi?0xeaeae5:finish[type]||0x526a7e);
     const w=W*(o.car ? .47 : .445),r=jeep?.37:suv?.344:van?.292:taxi?.294:.314;
     const roof=jeep?1.84:van?1.875:suv?1.647:taxi?1.497:1.437;
     const belt=jeep?1.165:van?1.063:suv?1.114:taxi?.977:.95;
     const rear=jeep?Z-.278:Z-.037,nose=-Z+.027;
     const frontAxle=van?-1.29:jeep?-1.33:-L*.299,rearAxle=van?1.17:jeep?1.148:L*.277;
     const sill=jeep?.288:suv?.237:van?.203:.187,frame=jeep||van?ink:c;
     const t=jeep?.277:van?.176:taxi?.183:.214;
     const shoulder=belt-.218,arch=r+(jeep?.065:.044),clad=suv||van;
     const paintEdge=w-.018,endRadius=jeep||van?.157:.25;
     box(ink,0,.235,0,w*1.46,.141,rearAxle-frontAxle+.336);
     // The valances wrap into the wings. All lamp and trim surfaces reference
     // the same crown as the metal rather than floating on a flat plane.
     const rise=jeep||van?.053:suv?.105:.094;
     const ends=[],U=[-1,-.973,-.901,-.78,-.56,-.32,0,.32,.56,.78,.901,.973,1];
     const end=(n,u,y,offset=0,x=paintEdge,m=1)=>{
       const f=Math.abs(u),q=Math.max(0,(f-.73)/.27);
       return [x*u,y,(n>0?rear:nose)+n*(offset-endRadius*(.231*f*f+.769*q*q*q)),m]
     };
     for(const n of sides){
       // A higher departure angle uncovers the tyres below the rear bumper.
       const row=(y,off,width,m)=>{
         const lift=(n>0?rise:.044)*sat((shoulder-.137-y)/(shoulder-.137-sill));
         return U.map(u=>[...end(n,u,y+lift,off,width,m),y])
       };
       const ledge=row(sill+.098,.003,paintEdge-.008,.64);
       const skirt=row(sill,-.128,w-.116,.46),rim=row(sill+.044,-.026,w-.038,1.1);
       skin(ink,[skirt,rim,ledge],n<0);
       const edge=row(sill+.178,.015,paintEdge,.87),lip=row(shoulder-.12,.014,paintEdge,1.02);
       skin(clad?0x30353b:c,[ledge,edge],n<0);
       const mid=row(shoulder-.17,.007,paintEdge-.012,.77);
       skin(c,[edge,mid,lip],n<0);
       const crease=row(shoulder,-.017,paintEdge-.002,.76);
       const ridge=row(shoulder-.03,.004,paintEdge,1.06);
       skin(c,[lip,ridge,crease],n<0);
       ends.push([skirt,rim,ledge,edge,mid,lip,ridge,crease].map(r=>r.at(-1)));
       const high=row(belt-.068,n>0?-.052:-.08,w-.05,1.08);
       skin(c,[crease,row(belt-.103,-.026,paintEdge-.007,.99),high],n<0);
       const top=row(belt-.046,n>0?-.135:-.235,w-.083,.99);
       skin(c,[high,top],n<0)
     }
     const front=van?-1.755:jeep?-.72:-L*.245;
     const back=van||jeep?rear-.082:suv?rear-.19:taxi?L*.362:L*.334;
     const a=van?front+.418:jeep?front+.22:suv?front+.702:front+.706;
     const b=van||jeep?back-.073:suv?back-(type==='macan'?.683:.374):back-.683;
     const base=w-.071,top=base-(jeep?.043:van?.075:suv?.119:.138);
     const bottom=belt-.056,cap=roof-.093;
     for(const s of sides){
       const flared=jeep?.046:0;
       // Actual semicircular wheel openings, with a recessed inner liner and
       // a narrow rolled lip. The tread never sits on top of a door panel.
       const ext=arch+(suv?.043:.023),zs=[nose+endRadius];
       for(const z of [frontAxle,rearAxle]){
         const X=w+flared;
         wheel(s*(X-t/2-.022),z,r,t,s,false);
         const rim=(R,x,m)=>{
           const first=sill+(z<0?.044:0),last=sill+(z>0?.058:0);
           const pts=[[s*x,first,z-R,m]];
           for(let i=0;i<=12;i++)pts.push([s*x,r+R*Math.sin(i*Math.PI/12),z-R*Math.cos(i*Math.PI/12),m]);
           pts.push([s*x,last,z+R,m]);return pts
         };
         const inner=rim(arch,X-.186,.34),edge=rim(arch,X-.004,.71),lip=rim(ext,w-.004,.86);
         const backing=inner.slice();
         face(ink,s>0?backing:backing.reverse());
         skin(ink,[inner,edge],s>0);
         skin(suv?0x2c3035:c,[edge,rim(arch+.012,X,1.29),lip],s>0);
         const upper=lip.slice(1,-1).map(p=>[s*(paintEdge-.002),shoulder,p[2],.95]);
         skin(c,[lip.slice(1,-1),upper],s>0);
         zs.push(z-ext,z+ext)
       }
       zs.push(rear-endRadius);
       // Use identical edge vertices for the corner returns and the sides.
       // They stay joined even when a damaged bumper folds back.
       const flank=(z,y,m)=>{
         const lift=(z===zs[1]?.044:z===zs[4]?.058:0)*sat((r-y)/(r-sill));
         return [s*(w-.004-.016*sat((y-r)/(shoulder-r))),y+lift,z,m]
       };
       for(let i=0;i<3;i++){
         const rows=ends[i===2?1:0].map(([x,y,z,m,h])=>{
           const tip=[s*x,y,z,m];
           return [i===0?tip:flank(zs[i*2],h,m),i===2?tip:flank(zs[i*2+1],h,m)]
         });
         skin(clad?0x292d31:c,rows.slice(0,3),s>0);
         skin(c,rows.slice(2),s>0)
       }
       const edge=(x,y,m,p=0,q=0)=>[zs[0]+p,frontAxle,0,rearAxle,zs[5]-q].map((z,i)=>
         [s*(x+(i===1||i===3?(y>shoulder?.009:0):0)),y,z,m]);
       skin(c,[edge(paintEdge-.002,shoulder,.94,.017,.017),edge(w-.025,belt-.103,1.08,.026,.026),
         edge(w-.05,belt-.068,1.11,.08,.052),edge(w-.083,belt-.046,.97,.235,.135)],s>0);
       const seam=van?-.58:jeep?.39:.125;
       const gap=[sill+.069,r,shoulder].map(y=>[flank(seam-.004,y,1),flank(seam+.004,y,1)]);
       for(const row of gap)for(const v of row)v[0]+=s*.007;
       skin(steel,gap,s>0);
       box(suv?ink:alloy,s*(w-.017),sill+.034,0,.055,.036,zs[3]-zs[2]);
       if(jeep||van){
         box(frame,s*(w+.012),sill+.013,0,.164,.053,1.603);
         box(ink,s*(w-.009),belt-.266,.03,.038,.041,2.38)
       }
       if(taxi)box(yellow?0x153973:0xce922c,s*(w-.018),belt-.244,0,.012,yellow?.065:.022,yellow?2.7:1.69);
       if(suv&&!jeep)box(steel,s*top*.78,roof+.019,(a+b)/2,.051,.043,b-a-.34);
       for(const z of van?[-.849,.416]:jeep?[-.035]:[-.048,.817]){
         box(steel,s*(w-.018),belt-.151,z,.026,.033,.15);
         box(alloy,s*(w-.004),belt-.144,z,.013,.02,.132)
       }
     }
     // Pressed bonnet and trunk lid, tapering toward the centre of each end.
     for(const n of sides){
       const line=U.map(u=>end(n,u,belt-.046,n>0?-.135:-.235,w-.083));
       const inner=line.map(([x,y],i)=>[x,y+.036*(1-U[i]**2),n>0?back-.412:front+.238]);
       skin(c,[line,inner],n<0)
     }
     // The shoulders underlap the glazing. Dark ceramic frit and graduated
     // reflections follow the raked glass instead of a uniform blue fill.
     shell(c,[
       [bottom-.094,base-.01,front-.142,back+.043,.191],
       [bottom-.026,base,front-.046,back+.018,.188,c,.91,1.06],
       [bottom,base,front,back,.174,ink],
       [cap,top,a,b,.143,0x303f47,.2,1.08,jeep?steel:c],
       [cap+.014,top-.005,a+.014,b-.014,.14,ink],
       [roof-.025,top-.038,a+.091,b-.099,.151,jeep?steel:c],
       [roof,top-.162,a+.27,b-.267,.139,jeep?steel:c]
     ]);
     if(stripe!==null){
       // Rival livery rides the roof, bonnet, tail and lower doors, leaving
       // the glass, registration and signal faces untouched.
       for(const s of sides){
         const x=s*.098;
         box(stripe,x,roof+.004,(a+b)/2,.139,.007,b-a-.555);
         const low=belt-.041,high=low+.036;
         const pts=[[x-.068,low,nose+.235],[x+.068,low,nose+.235],[x+.068,high,front+.238],[x-.068,high,front+.238]];
         face(stripe,pts.reverse());
         box(stripe,s*(w-.002),sill+.164,(frontAxle+rearAxle)*.5,.012,.074,rearAxle-frontAxle-arch*2-.14);
         panel(stripe,x,belt-.1,rear+.015,.133,.075)
       }
     }
     if(ambulance){
       box(steel,0,roof+.042,-.634,1.13,.082,.185);
       for(const side of sides){
         box(0xf36e22,side*w,.851,.336,.019,.123,3.03);
         box(blue,side*w,.758,.336,.019,.036,3.03);
         box(white,side*(base-.019),1.325,.906,.042,.537,.581);
         box(blue,side*(base+.005),1.325,.906,.013,.402,.122);
         box(blue,side*(base+.005),1.325,.906,.013,.122,.402)
       }
       sign('AMBULANCE','#ffffff','#bd2825',0,.911,rear+.021,1.163,.159);
       sign('108','#f3fffc','#1a4b9e',0,1.467,back+.042,.514,.237);
       box(0xf27218,0,.791,rear+.019,1.189,.045,.026)
     }
     for(const s of sides){
       const line=(from,to,width,paint)=>{
         const x=s*(base+.006),u=s*(top+.006);
         const q=[[x,bottom,from+width],[x,bottom,from],[u,cap,to],[u,cap,to+width]];
         face(paint,s>0?q:q.reverse())
       };
       line(front+.168,a+.139,.038,c);
       line(front+.205,a+.176,.028,ink);
       line(van?-.634:.137,van?-.634:.079,.105,ink);
       if(van||suv)line(b-.583,b-.61,.067,ink);
       const pillar=jeep?.24:van?.073:suv?.165:.161;
       line(back-.17-pillar,b-.139-pillar,pillar,jeep?steel:c);
       line(back-.197-pillar,b-.166-pillar,.027,ink);
       box(jeep?ink:alloy,s*base,bottom+.007,(front+back)/2,.013,.014,back-front-.331);
       const headY=belt-.209,headX=s*w*.652;
       if(jeep){
         tube(ink,[headX,headY,nose+.067],[headX,headY,nose-.012],.117,.117,14);
         tube(white,[headX,headY,nose-.011],[headX,headY,nose-.02],.091,.091,14);
         lens('head',headX,headY,nose-.024,.12,.085,-1)
       }else{
         const shape=(tone,x1,x2,low,high,off)=>{
           const path=[end(-1,s*x2,headY+low+.068,off),end(-1,s*x1,headY+low,off),
             end(-1,s*(x1-.047),headY+high-.025,off),end(-1,s*x2,headY+high,off)];
           face(tone,s>0?path:path.reverse())
         };
         shape(ink,.438,.899,-.085,.079,.035);
         shape(steel,.461,.876,-.069,.065,.039);
         lampQuad('head',s<0,[end(-1,s*.841,headY+.015,.045),end(-1,s*.475,headY-.022,.045),
           end(-1,s*.468,headY+.01,.045),end(-1,s*.841,headY+.046,.045)])
       }
       box(ink,s*w*.676,sill+.21,nose+.037,w*.28,.101,.093);
       panel(alloy,s*w*.685,sill+.211,nose-.018,.135,.026,-1)
     }
     mirrors(w-.023,belt+.092,front+.342,c);
     function pane(u,v,n=1,d=0){
       const x=(base-.174+(top-base+.031)*v)*u;
       const z=n>0?back+(b-back)*v+.012:front+(a-front)*v-.012;
       return [x,bottom+(cap-bottom)*v,z+n*d]
     }
     for(const n of sides){
       const line=(v,h,x0,x1,tone,d=0)=>{
         const pts=[pane(x0,v,n,d),pane(x1,v,n,d),pane(x1,v+h,n,d),pane(x0,v+h,n,d)];
         face(tone,n>0?pts:pts.reverse())
       };
       const rail=(v,m)=>[-1,-.62,0,.62,1].map(u=>[...pane(u,v,n,-.008+.006*(1-u*u)),m]);
       skin(0x4c5960,[rail(.046,.127),rail(.394,.244),rail(.402,.451),rail(.91,1.08)],n<0);
       line(.906,.08,-1,1,ink);
       line(.002,.073,-1,1,ink);
       for(const k of sides){
         line(0,1,k<0?-1:.954,k<0?-.954:1,ink,.004);
         const u=.57*k;
         line(.056,.212,u-.167,u+.167,0x10161e,.004);
         line(.234,.02,u-.143,u+.143,0x192530,.004)
       }
       if(n>0&&!jeep){
         if(suv||van){
           tube(ink,pane(.05,.072),pane(-.526,.274),.012);
           tube(ink,pane(-.754,.277),pane(.104,.237),.012)
         }else for(let j=1;j<7;j++)line(.12+j*.108,.005,-.96,.96,0x353e45,.008)
       }else if(n<0){
         for(const k of sides)tube(ink,pane(.417*k-.337,.096,n),pane(.417*k+.229,.205,n),.011)
       }
     }
     if(jeep){
       for(let i=-3;i<=3;i++)box(ink,i*.116,belt-.244,nose,.065,.244,.047)
     }else{
       grille(nose-.019,belt-.245,w*.811,.215,4);
       box(alloy,0,belt-.139,nose-.021,w*.829,.017,.024)
     }
     if(yellow){
       pod(ink,0,roof+.071,0,.454,.141,.217,.04);
       for(const s of sides)sign('TAXI','#ffdf54','#192435',0,roof+.068,s*.111,.362,.105,s)
     }
     const plateId=taxi?(yellow?'WB 04 D 2876':g.route?.city==='Delhi'?'DL 1R T 2648':'KA 03 C 2648'):van?'KA 02 V 3012':jeep?'KA 05 M 4488':creta?'KA 04 R 9012':'KA 01 GT 2288';
     plate(nose-.011,sill+.218,plateId,taxi||van);
     if(jeep||van){
       for(const s of sides)rearStack(s*(w-.15),belt-.308,rear+.004,.106,van?.435:.286);
       box(ink,0,sill+.114,rear-.059,2*w-.063,.154,.214);
       if(jeep){
         // An external spare on a swing-out carrier distinguishes the Thar.
         tube(ink,[0,.984,rear-.036],[0,.984,Z-.043],.372,.365,24);
         tube(steel,[0,.984,Z-.05],[0,.984,Z-.025],.22,.215,20);
         tube(rubber,[0,.984,Z-.026],[0,.984,Z-.017],.195,.19,16);
         tube(0x525963,[0,.984,Z-.019],[0,.984,Z-.012],.069,.063,12);
         for(let j=0;j<5;j++){
           const a=j*tau/5,pt=(r,ang)=>[Math.cos(ang)*r,.984+Math.sin(ang)*r,Z-.009];
           face(0x727982,[pt(.052,a-.42),pt(.21,a-.197),pt(.21,a-.071),pt(.052,a+.156)]);
           face(alloy,[pt(.062,a+.102),pt(.21,a+.066),pt(.21,a+.145),pt(.062,a+.293)])
         }
         plate(rear+.053,sill+.115,plateId,false,-.47,.407)
       }else{
         box(steel,0,.655,rear,.521,.07,.074);
         plate(rear+.014,.532,plateId)
       }
     }else{
       const y=belt-.183;
       const panelStrip=(col,u1,u2,Y,h,d=0)=>{
         const pts=[u1,(u1+u2)/2,u2];
         skin(col,[Y-h*.5,Y+h*.5].map(y=>pts.map(u=>end(1,u,y,d))))
       };
       if(creta||type==='macan'){
         panelStrip(ink,-.709,.709,y,.11,.008);
         lens('red',0,y+.008,rear+.017,w*1.03,.019)
       }else panelStrip(alloy,-.409,.409,y-.045,.017,.005);
       // Contoured smoked clusters wrap into the quarters. Leave the
       // indicator dark until a driver merges and reserve hot red for braking.
       for(const s of sides){
         const cluster=(paint,u,v,lo,hi,rise,d)=>{
           d+=.02;
           const path=[end(1,s*u,y+lo,d),end(1,s*v,y+lo+rise-.012,d),
             end(1,s*v,y+hi+rise,d),end(1,s*(u-.035),y+hi,d)];
           if(typeof paint==='string')lampQuad(paint,s<0,path);
           else face(paint,s>0?path:path.reverse())
         };
         cluster(0x461620,.417,.909,-.071,.061,.021,.016);
         cluster('red',.439,.888,-.031,.044,.018,.022);
         cluster('stop',.46,.865,.018,.034,.014,.027);
         cluster('red',.661,.878,-.063,-.035,.018,.028);
         cluster(s<0?'left':'right',.62,.799,-.045,-.021,.016,.034);
         cluster(0xb0b8be,.476,.602,-.054,-.031,.015,.037);
         const wrap=y+.009;
         skin(darkRed,[[wrap-.069,wrap-.058,wrap+.007],[wrap+.071,wrap+.068,wrap+.079]].map(ys=>[
           end(1,s*.907,ys[0],.036),end(1,s*.953,ys[1],.043),
           [s*(w-.016),ys[1],rear-endRadius+.041],[s*(w-.011),ys[2],rear-.354]]),s<0);
         panel(0x6b7074,s*w*.543,y-.116,rear+.006,.118,.015);
         panelStrip(0x671121,s<0?-.785:.581,s<0?-.581:.785,sill+.278,.034,.028);
         if(suv){
           box(steel,s*w*.627,sill+rise+.067,rear-.018,.192,.054,.061);
           panel(ink,s*w*.627,sill+rise+.067,rear+.016,.158,.036)
         }
       }
       // Recess with radiused corners, stepped lip and a lower tailgate shut line.
       const edge=(x,Y,z,m)=>[[-x,Y,z,m],[x,Y,z,m]];
       const joint=y-.217;
       skin(c,[edge(.287,joint,rear+.027,.81),edge(.369,y-.052,rear+.011,.38)]);
       panelStrip(0x687076,-.626,.626,joint-.011,.008,.041);
       for(const s of sides){
         const q=[end(1,s*.616,joint-.014,.032),end(1,s*.622,joint-.014,.032),
           end(1,s*.671,y-.055,.034),end(1,s*.664,y-.055,.034)];
         face(steel,s>0?q:q.reverse())
       }
       box(alloy,0,y-.056,rear+.021,.646,.015,.013);
       face(alloy,[[-.055,y+.024,rear+.021],[0,y-.006,rear+.021],[.055,y+.024,rear+.021],[0,y+.051,rear+.021]]);
       panel(steel,0,y+.024,rear+.025,.044,.016);
       box(ink,0,sill+rise+.066,rear-.019,w*1.28,.036,.043);
       plate(rear+.023,y-.134,plateId,taxi)
     }
     if(suv||van){
       if(!jeep)box(c,0,cap+.051,b-.019,top*1.82,.051,.191);
       lens('stop',0,cap+.047,b+.082,.301,.021)
     }else{
       const q=(u,v)=>pane(u,v,1,.022);
       lampQuad('stop',false,[q(-.21,.058),q(.21,.058),q(.21,.102),q(-.21,.102)])
     }
   }
   function coach(){
     const school=type==='school',kol=!school&&g.route?.city==='Kolkata',del=!school&&g.route?.city==='Delhi';
     const w=W*.463,c=school?0xe7b433:kol?0x245d92:del?0xce3128:blue;
     const band=school?ink:kol?0xe9b942:0xe4e7e6,roof=school?3.07:3.13,b=Z-.043;
     chassis(w,.456,[-Z+1.794,Z-2.026],.303);
     shell(c,[
       [.26,w-.1,-b+.014,b-.014,.205],
       [.326,w-.026,-b,b,.157,ink],
       [.495,w,-b,b,.145,school?steel:0x193b65],
       [.538,w-.014,-b+.018,b-.018,.145,ink],
       [1.278,w,-b,b,.145,c,.66,1.11],
       [1.344,w,-b,b,.145,school?c:kol?0xe2b949:del?0xf79e82:0x94bed3],
       [1.388,w,-b,b,.145,band],
       [1.537,w,-b,b,.145,school?c:kol?0xdcae41:del?0xe2433b:0x64a5d3],
       [1.59,w,-b,b,.145,c],
       [roof-.12,w,-b,b,.145,ink],
       [roof-.026,w-.076,-b+.061,b-.061,.166,c],
       [roof,w-.154,-b+.154,b-.154,.185,school||kol?gold:0xb5d5e6]
     ]);
     const cells=school?7:8,pitch=(2*b-.52)/cells;
     // Shadowed seat backs, sliding panes, entrance steps and grab rails.
     // Keeping the narrow details on single planes avoids extra box geometry.
     const sidePanel=(s,color,y,z,h,d,offset=.023)=>{
       const x=s*(w+offset),a=z-s*d/2,b=z+s*d/2;
       face(color,[[x,y-h/2,b],[x,y-h/2,a],[x,y+h/2,a],[x,y+h/2,b]])
     };
     for(const s of sides){
       for(let i=0;i<cells;i++){
         const left=-b+.26+i*pitch,right=left+pitch-.066,x=s*(w+.005);
         const mid=(left+right)/2,span=right-left;
         const row=(y,m)=>[[x,y,left,m],[x,y,right,m]];
         skin(i%2?0x485457:0x44525b,[row(1.661,.101),row(2.046,.31),row(2.081,.46),row(roof-.203,1.07)],s>0);
         sidePanel(s,ink,2.48,mid,.034,span);
         sidePanel(s,steel,2.674,mid,.355,.025);
         if(!school&&s<0&&(i===0||i===4)){
           box(ink,s*(w+.016),.997,(left+right)/2,.034,1.35,right-left+.038);
           box(steel,s*(w+.029),1.571,(left+right)/2,.036,2.455,.048);
           for(const k of sides){
             sidePanel(s,0x213444,1.268,mid+k*.262,.654,.41,.046);
             sidePanel(s,0xad8528,1.261,mid+k*.151,.631,.026,.049);
             sidePanel(s,0x586678,.74,mid+k*.263,.032,.426,.05)
           }
           sidePanel(s,0xd9a32c,.432,mid,.039,span,.05)
         }else{
           for(const k of sides)sidePanel(s,0x161d23,1.77,mid+k*.255,.206,.325,.012);
           sidePanel(s,school?ink:0x122c49,1.018,right,.51,.013);
           sidePanel(s,alloy,1.187,left+.116,.034,.124)
         }
       }
       if(school)for(let k=0;k<3;k++)box(ink,s*(w+.013),1.773+k*.194,0,.023,.032,L-.48);
       if(school)sidePanel(s,ink,1.39,0,.041,L-.393);
       box(ink,s*w,.586,0,.023,.065,L-.42);
       for(let j=0;j<4;j++)box(gold,s*(w+.02),.61,(j/3-.5)*(L-.7),.022,.044,.158);
       // Front and rear glass. A dark gasket outlines both destination boards.
       const z=s*(b+.007),x=s*(w-.128);
       const row=(y,m)=>[[-x,y,z,m],[x,y,z,m]];
       skin(0x4a565a,[row(1.661,.106),row(1.969,.267),row(2.023,.404),row(roof-.515,1.12)]);
       if(school)box(c,0,2.083,z,.061,.951,.026);
       else{
         for(const k of sides){
           panel(0x15222e,k*.611,1.771,s*(b+.014),.421,.174,s);
           panel(0x534f39,k*.777,2.117,s*(b+.016),.019,.895,s);
           if(s<0)tube(ink,[k*.432-.374,1.711,z-.02],[k*.432+.328,1.871,z-.02],.018)
         }
         if(s>0){
           panel(ink,0,2.378,b+.021,2*w-.248,.032);
           panel(steel,0,2.119,b+.018,.029,.922);
           sign('KEEP DISTANCE','#f5e4af','#202b35',0,1.817,b+.028,.823,.103)
         }
       }
       sign(school?'SCHOOL BUS':'CITY SERVICE',school?'#161b20':'#ffbc4a',school?'#ffcc30':'#0e141e',
         0,roof-.335,s*(b+.026),1.43,.211,s);
       for(const k of sides){
         const u=k*(w-.213);
         lens(school?(k<0?'left':'right'):'red',u,roof-.322,s*(b+.023),.138,.052,s);
         if(s===1){
           rearStack(u,.941,b+.006,.122,.497);
           panel(0xa61f28,u*.857,.412,b+.012,.291,.033);
           box(rubber,k*(w-.179),.285,b-.859,.334,.276,.042)
         }else{
           box(ink,u,.782,-b,.292,.243,.075);
           lens('head',u,.81,-b-.045,.22,.118,-1)
         }
       }
     }
     if(school){
       box(ink,0,1.047,b+.005,1.177,1.105,.016);
       box(c,0,1.05,b+.023,1.126,1.081,.032);
       for(let n=0;n<4;n++)box(steel,0,1.773+n*.194,b+.021,w*2-.263,.035,.027);
       sign('EMERGENCY EXIT','#ffffff','#a01a22',0,1.458,b+.044,1.073,.133);
       sign('STOP','#ac211e','#ffcc30',.256,1.058,b+.044,.446,.169);
       face(red,[[-.568,.77,b+.046],[.025,.77,b+.046],[-.272,1.307,b+.046]]);
       face(white,[[-.48,.82,b+.048],[-.062,.82,b+.048],[-.272,1.216,b+.048]]);
       panel(ink,-.27,1.027,b+.05,.041,.159);
       panel(ink,-.27,.895,b+.05,.041,.044)
     }else{
       routeText='CITY SERVICE';
       // Recessed engine hatch, service latches and twin louvres.
       panel(ink,0,.936,b+.012,1.637,.675);
       panel(c,0,.934,b+.018,1.603,.645);
       sign(kol?'KOLKATA':del?'DTC':'BMTC','#edf4f8',del?'#a11c24':'#194880',0,1.109,b+.022,kol?1.13:.721,.178);
       for(const k of sides){
         panel(alloy,k*.642,1.129,b+.023,.131,.038);
         panel(steel,k*.642,1.129,b+.026,.106,.02);
         panel(0x0f2130,k*.391,.816,b+.023,.723,.298);
         for(let j=0;j<5;j++)panel(0x38516e,k*.391,.704+j*.052,b+.028,.704,.017)
       }
       pod(alloy,0,roof+.062,.635,1.47,.163,2.428,.11);
       for(let j=0;j<8;j++)box(steel,0,roof+.146,j*.15,.962,.012,.05)
     }
     grille(-b-.029,.985,1.296,.408,5);
     const id=school?'KA 01 S 0261':kol?'WB 04 F 1046':del?'DL 1P C 1046':'KA 57 F 1046';
     for(const s of sides)plate(s*(b+.014),.389,id,true,0,.532);
     mirrors(w,2.153,-b+.236,ink,true)
   }
   function carrier(){
     const w=W*.46,b=Z-.052,front=-Z+2.22,c=0xcb4e22,teal=0x10636a;
     chassis(w,.453,[-Z+1.103,Z-2.21,Z-1.177],.347);
     // Separate cab and load bed, with a tied tarpaulin above the side gates.
     shell(c,[
       [.393,w-.096,-b,front-.08,.142],[.612,w,-b,front-.08,.128,ink],
       [1.467,w,-b,front-.08,.128],[1.555,w,-b,front-.08,.128,white],
       [1.681,w,-b+.01,front-.08,.128],[2.56,w-.04,-b+.155,front-.08,.128,0x436780,.21,1.14],
       [2.722,w-.044,-b+.16,front-.08,.128,teal]
     ]);
     box(teal,0,2.604,-b+.087,w*1.97,.14,.334);
     grille(-b-.013,1.173,1.286,.522,6);plate(-b-.016,.537,'KA 01 T 1473');
     mirrors(w,2.066,-b+.274,ink,true);
     box(ink,0,.896,(front+b)/2,w*2,.267,b-front);
     if(tanker){
       // Stainless tank with painted hoops, filler, rear ladder and drain.
       const tank=0x80b7d5,trim=0x13629f,sy=2.07;
       tube(tank,[0,sy,front+.171],[0,sy,b-.125],1.064,1.064,18);
       for(const z of [front+.31,front+1.57,b-1.55,b-.265])
         tube(trim,[0,sy,z-.05],[0,sy,z+.05],1.081,1.081,18,false);
       tube(ink,[0,3.069,front+.898],[0,3.221,front+.898],.29,.28,10);
       for(const side of sides){
         lens('head',side*.882,.999,-b-.022,.28,.146,-1);
         box(trim,side*(w-.055),1.09,(front+b)/2,.124,.167,b-front);
         rearStack(side*.91,.763,b-.05,.22,.38);
         tube(steel,[.73+side*.133,1.245,b-.063],[.73+side*.133,2.92,b-.063],.026)
       }
       for(let j=0;j<6;j++)box(alloy,.73,1.389+j*.264,b-.06,.26,.043,.04);
       sign('ನೀರು','#ffffff','#1165a3',-.092,2.485,b-.092,.95,.33);
       sign('WATER','#0e4064','#f8f2dc',-.092,2.092,b-.092,1.21,.298);
       tube(steel,[0,1.39,b-.142],[0,1.39,b-.022],.11,.093);
       panel(ink,0,1.39,b-.014,.14,.112);
       box(steel,0,.49,b-.031,2.238,.127,.056);
       for(let j=-4;j<5;j++)panel(j%2?white:red,j*.247,.491,b+.002,.241,.101);
       plate(b-.049,.787,'KA 01 T 1473');return
     }
     box(c,0,1.619,(front+b)/2,w*2,1.312,b-front);
     shell(0x344956,[
       [2.178,w-.021,front+.027,b-.016,.103],
       [2.654,w-.024,front+.039,b-.038,.156],
       [3.138,w-.17,front+.108,b-.133,.174,0x445962],
       [3.288,w-.356,front+.202,b-.241,.228,0x536877]
     ]);
     for(const s of sides){
       lens('head',s*.882,.999,-b-.022,.28,.146,-1);
       box(teal,s*(w-.03),1.981,front-.049,.062,1.361,.107);
       for(let j=0;j<5;j++){
         const z=front+.072+j*(b-front-.141)/4;
         box(teal,s*(w+.014),1.633,z,.065,1.398,.069);
         box(gold,s*(w+.05),1.657,z,.017,1.265,.028);
         if(j<4){
           const p=[s*(w+.026),2.073,z],q=[s*(w-.146),3.153,z+.649];
           tube(0xb89f7b,p,q,.017,.017,5);
           tube(0xc7b297,q,[s*(w+.026),2.073,z+1.317],.017,.017,5)
         }
       }
       for(const y of [1.15,1.448,1.772,2.104])box(0x983e1e,s*(w+.017),y,(front+b)/2,.034,.039,b-front);
       box(teal,s*(w-.067),1.638,b,.116,1.399,.076);
       box(gold,s*(w-.066),1.639,b+.043,.023,1.348,.014);
       tube(0xcfb88b,[s*(w-.155),2.206,b+.022],[s*.473,3.24,b-.17],.018,.018,5);
       tube(0xb79e7a,[s*.187,2.226,b+.012],[s*.903,3.13,b-.125],.018,.018,5);
       box(rubber,s*.873,.588,b-.214,.474,.461,.046);
       box(steel,s*.825,.734,b,.551,.241,.073);
       lens('red',s*.925,.739,b+.043,.201,.132);
       lens('stop',s*.925,.739,b+.046,.177,.064);
       lens(s<0?'left':'right',s*.713,.739,b+.042,.159,.132);
       for(let i=0;i<4;i++){
         const x=s*(i+.5)*.232;
         face(gold,[[x-.089,1.672,b+.019],[x,1.614,b+.019],[x+.089,1.672,b+.019],[x,1.733,b+.019]]);
         panel(teal,x,1.671,b+.025,.046,.046)
       }
     }
     box(0xf6cd3e,0,1.975,b+.01,1.964,.424,.028);
     sign('ALL INDIA PERMIT','#ffefbb','#0e6064',0,1.975,b+.032,1.902,.362);
     sign('HORN   OK   PLEASE','#ffffeb','#be4521',0,1.421,b+.019,1.94,.266);
     box(white,0,1.137,b+.008,2,.073,.016);box(red,0,1.067,b+.008,2,.054,.018);
     box(red,0,.367,b-.171,2.194,.123,.112);
     for(let j=-3;j<=3;j++)panel(white,j*.318,.365,b-.112,.171,.115);
     plate(b+.012,.742,'KA 01 T 1473')
   }
   function rickshaw(){
     const w=W*.458,b=Z-.044,c=electric?0x1284aa:0x009b59;
     for(const s of sides)wheel(s*(w-.071),.757,.224,.145,s);
     wheel(0,-1.027,.225,.136,0,false);
     shell(c,[
       [.203,w-.104,-1.091,b-.016,.171],
       [.31,w,-1.139,b,.128,ink],[.419,w,-1.144,b,.137,c,.7,1.06],
       [.489,w,-1.113,b,.146]
     ]);
     if(electric){
       const seat=0x243449;
       for(const s of sides){
         for(const z of [-.873,.348,b-.069])tube(alloy,[s*(w-.029),.42,z],[s*(w-.029),1.706,z],.029);
         for(const y of [.532,.707])box(steel,s*w,y,.783,.045,.036,.996);
         box(seat,0,.591,.235+s*.454,.997,.204,.322);
         box(seat,0,.791,.235+s*.545,.997,.496,.085);
         rearStack(s*(w-.097),.564,b+.005,.107,.254);
         lens('head',s*.245,.812,-1.152,.134,.105,-1)
       }
       shell(0x85cad2,[[.402,.446,-1.144,-.864,.13],[.958,.484,-1.062,-.804,.071],
         [1.638,.493,-.917,-.799,.045,glass]]);
       box(ink,0,1.66,.133,w*2,.101,2.392);box(c,0,1.734,.131,w*2+.047,.068,2.445);
       box(steel,0,.83,b-.043,w*2,.105,.065);
       tube(ink,[0,.864,b-.232],[0,.864,b-.061],.251,.251,12);
       tube(alloy,[0,.864,b-.061],[0,.864,b-.034],.156,.156,11);
       sign('E • RICKSHAW','#d8ff8b','#114b54',0,1.516,b-.035,1.05,.17);
       sign('DL 1ER 2841','#ffffff','#18865d',0,.47,b+.004,.43,.109);
       pod(0xb26f3b,0,1.087,-.523,.344,.482,.283,.092);
       pod(ink,0,1.389,-.529,.206,.259,.23,.068);return
     }
     shell(c,[[.445,w,.236,b,.109],[.828,w,.244,b,.122],[.887,w+.018,.256,b,.125,ink]]);
     shell(gold,[[.89,w,.464,b,.116],[1.479,w,.484,b,.124,gold,.8,1.1],[1.545,w-.024,.5,b-.019,.122]]);
     shell(c,[[.429,.477,-1.243,-.813,.186],[.938,.506,-1.135,-.813,.154],
       [1.49,.49,-.923,-.816,.043,0x486784,.23,1.22]]);
     shell(gold,[[1.458,w-.017,-.942,b-.008,.13],[1.543,w,-.928,b,.147],
       [1.634,w-.087,-.816,b-.078,.151],[1.659,w-.202,-.715,b-.166,.196]]);
     // Open passenger windows, a bench seat and a driver behind the screen.
     pod(0x292833,0,.588,.449,.991,.135,.437,.057);
     box(steel,0,.83,.635,.986,.443,.143);
     pod(0xd6b37b,0,.908,-.367,.374,.506,.286,.12);
     pod(0x97634b,0,1.248,-.416,.203,.242,.217,.084);
     pod(ink,0,1.354,-.4,.216,.101,.237,.057);
     for(const s of sides){
       tube(ink,[s*.519,.815,.359],[s*.542,1.478,.309],.025);
       tube(gold,[s*.496,.887,-1.012],[s*.523,1.506,-.888],.044);
       tube(0xc19f71,[s*.164,1.047,-.386],[s*.238,.912,-.754],.069,.038);
       box(ink,s*.538,.374,.775,.224,.112,.623);
       rearStack(s*(w-.112),.589,b+.006,.079,.284);
       panel(red,s*.365,.961,b+.005,.239,.051);
       lens('head',s*.24,.708,-1.205,.117,.101,-1)
     }
     mirrors(.502,1.064,-.843,ink);
     pod(0xcd7f0b,0,1.246,b,.795,.367,.046,.02);
     panel(ink,0,1.241,b+.024,.749,.334);
     face(0x48647d,[[-.344,1.105,b+.028],[.344,1.105,b+.028],[.344,1.383,b+.028],[-.344,1.383,b+.028]],paints,null,.212,1.62);
     grille(b+.009,.661,.591,.119,3);
     sign('KA 05','#242926','#ffca24',0,.975,b+.012,.246,.094);
     plate(b+.012,.486,'KA 05 R 2841',true,0,.415);
     box(steel,0,.247,b,1.09,.052,.072)
   }
   function rider(){
     const cycle=type==='cycle',rental=type==='ebike',bag=delivery[type];
     const c=bag||(cycle?0xff6938:rental?0x14c3bc:0xa46746),helmet=bag||0xbddf2b;
     const denim=0x213454,fairing=rental?0x00b9b7:0x216796;
     if(cycle){
       // Thin rims with actual open space between the tyre and spokes.
       for(const z of [-.607,.607]){
         for(const s of sides){
           const pt=(i,r,x)=>[s*x,.336+r*Math.cos(i*tau/20),z+r*Math.sin(i*tau/20)];
           animate(detail,.336,z,'wheel',()=>{
             for(let j=0;j<10;j++){
               const q=[pt(j*2-.242,.037,0),pt(j*2,.31,.014),pt(j*2+.082,.31,.014)];
               face(steel,s>0?q:q.reverse(),detail)
             }
           });
           for(let i=0;i<20;i++){
             const q=[pt(i,.301,.021),pt(i,.336,.021),pt(i+1,.336,.021),pt(i+1,.301,.021)];
             face(ink,s>0?q:q.reverse());
             if(s>0)face(rubber,[pt(i,.336,-.021),pt(i+1,.336,-.021),pt(i+1,.336,.021),pt(i,.336,.021)])
           }
         }
         tube(steel,[-.059,.336,z],[.059,.336,z],.037)
       }
       for(const [a,b] of [[[.336,.607],[.842,.14]],[[.336,.607],[.33,.03]],
         [[.33,.03],[.842,.14]],[[.33,.03],[.776,-.421]],[[.842,.14],[.776,-.421]],
         [[.336,-.607],[1.127,-.444]]])tube(0x40b7bb,[0,...a],[0,...b],.026);
       box(ink,0,.876,.107,.165,.061,.26)
     }else{
       const axle=Z-.241;
       for(const z of [-axle,axle])wheel(0,z,.229,.121,0,false);
       box(ink,0,.267,-.183,.381,.061,.703);
       pod(fairing,0,.526,.397,.443,.393,.836,.146);
       pod(ink,0,.755,.317,.425,.123,.826,.05);
       pod(fairing,0,.622,-.552,.383,.527,.228,.091);
       tube(steel,[0,.261,-axle],[0,1.138,-.45],.044,.054);
       tube(ink,[0,.232,axle],[0,.528,.21],.101,.094);
       pod(fairing,0,1.057,-.492,.332,.174,.221,.073);
       lens('head',0,1.059,-.605,.199,.091,-1);
       for(const s of sides){
         tube(ink,[s*.234,1.086,-.456],[s*.337,1.263,-.461],.012);
         box(ink,s*.346,1.264,-.465,.104,.067,.036);
         panel(alloy,s*.346,1.266,-.443,.084,.047);
         tube(steel,[s*.095,.239,axle],[s*.115,.59,.513],.022);
         lens(s<0?'left':'right',s*.153,.638,.8,.064,.058)
       }
       if(!rental&&!bag){
         tube(steel,[.14,.29,.387],[.14,.331,.827],.058,.071,10);
         tube(ink,[.14,.331,.827],[.14,.335,.842],.04,.036,10)
       }
       box(ink,0,.402,.828,.161,.314,.053);
       box(darkRed,0,.636,.802,.261,.109,.05);
       lens('red',0,.636,.833,.227,.076);
       lens('stop',0,.644,.838,.19,.032);
       plate(.863,.469,bag?'KA 03 EV':'KA 03 BR',!bag,0,.264)
     }
     tube(ink,[-.361,1.096,-.45],[.361,1.096,-.45],.024);
     // Jacket, collar, protective helmet with visor and a wrap-around stripe.
     const rise=cycle?.091:0;
     shell(c,[[.789+rise,.183,-.073,.224,.079],[.87+rise,.204,-.113,.21,.083,ink],
       [1.046,.171,-.16,.217,.091],[1.297,.227,-.227,.148,.086,c,.76,1.1],
       [1.326,.223,-.228,.139,.085,white],[1.363,.219,-.223,.131,.081],
       [1.414,.113,-.172,.062,.071]]);
     tube(ink,[0,1.39,-.069],[0,1.554,-.079],.105);
     shell(helmet,[[1.431,.11,-.232,.042,.09],[1.484,.143,-.262,.077,.11,ink],
       [1.515,.153,-.268,.088,.117,white],[1.603,.159,-.275,.097,.13],
       [1.678,.142,-.261,.083,.119],[1.731,.093,-.223,.049,.09],[1.749,.055,-.174,.011,.048]]);
     shell(glass,[[1.522,.145,-.278,-.085,.086],[1.613,.155,-.288,-.086,.082,0x335775,.41,1.19],
       [1.65,.144,-.279,-.085,.077,ink]]);
     panel(ink,0,1.581,.098,.094,.034);
     for(const s of sides){
       const elbow=[s*.317,1.088,-.158],wrist=[s*.298,1.113,-.439];
       tube(c,[s*.174,1.319,-.041],elbow,.092,.069);
       tube(c,elbow,wrist,.068,.046);
       tube(ink,wrist,[s*.298,1.07,-.487],.061,.044);
       const leg=()=>{
         const x=s*(cycle?.129:.218),knee=[x,.714,-.244];
         tube(denim,[s*.126,.862+rise,.097],knee,.119,.086);
         tube(denim,knee,[x,.381,-.164],.083,.057);
         box(ink,x,.35,-.229,.12,.11,.242);
         box(alloy,x,.304,-.229,.127,.027,.245)
       };
       if(cycle)animate(paints,.878,.084,s*2,leg);else leg()
     }
     if(o.special==='courier'){
       box(ink,.319,1.192,-.413,.104,.176,.046);
       lens('phone',.319,1.194,-.388,.087,.148)
     }
     if(bag){
       const trim=type==='blinkit'?0x15713b:type==='zepto'?0xff5fa5:white;
       pod(c,0,1.119,.417,.562,.552,.456,.048);
       box(ink,0,1.294,.421,.571,.037,.472);
       pod(c,0,1.357,.422,.58,.101,.486,.027);
       const name=type==='swiggy'?'SWIGGY':type;
       sign(name,type==='blinkit'?'#182822':'#ffffff','#'+c.toString(16),0,1.124,.649,.502,.141);
       for(const s of sides){
         box(steel,s*.239,1.093,.643,.019,.369,.021);
         box(trim,s*.282,.968,.422,.014,.043,.388);
         box(white,s*.201,.925,.647,.09,.029,.021)
       }
       box(trim,0,1.353,.667,.413,.026,.012);
       box(trim,0,.969,.649,.386,.032,.011)
     }else{
       pod(ink,0,1.154,.221,.301,.395,.203,.078);
       pod(steel,0,1.08,.329,.233,.174,.068,.029);
       box(alloy,0,1.129,.366,.186,.014,.009)
     }
   }
   function walker(){
     const skin=0xb0714f,shirt=0xf39a1e;
     shell(shirt,[[.831,.167,-.116,.122,.066],[.944,.186,-.128,.126,.076],
       [1.336,.208,-.14,.126,.087,shirt,.8,1.12],[1.441,.132,-.096,.083,.064]]);
     tube(skin,[0,1.385,0],[0,1.55,-.021],.079,.071);
     pod(skin,0,1.594,-.044,.219,.262,.222,.103);
     pod(ink,0,1.693,-.024,.235,.117,.237,.054);
     box(skin,0,1.592,-.156,.042,.057,.051);
     pod(ink,0,1.163,.18,.305,.474,.209,.074);
     pod(steel,0,1.056,.281,.223,.199,.089,.042);
     for(const s of sides){
       const x=s*.1;
       animate(paints,.87,0,s,()=>{
         tube(0x233656,[x,.871,0],[x,.457,-.048],.094,.079);
         tube(0x233656,[x,.46,-.048],[x,.131,0],.079,.058);
         box(ink,x,.085,-.061,.124,.136,.244);
         box(white,x,.026,-.061,.13,.032,.254)
       });
       animate(paints,1.342,0,-s,()=>{
         tube(shirt,[2*x,1.346,0],[x*2.48,1.124,.036],.082,.061);
         tube(skin,[x*2.48,1.124,.036],[x*2.57,.853,-.082],.062,.043);
         tube(skin,[x*2.57,.88,-.082],[x*2.58,.772,-.09],.046)
       })
     }
   }
   // At 60+ metres, a spoke or a door seal projects to a fraction of one
   // pixel. Match the close model's silhouette, wheelbase and lamp state,
   // with no animated wheel buffers, printed text or material atlases.
   function distantBody(){
     const taxi=type==='cab',jeep=type==='thar',van=type==='van',bus=type==='bus',school=type==='school',truck=type==='truck',auto=type==='auto';
     const large=bus||school||truck,suv=jeep||['creta','q3','q5','q7','q7old','compass','cayenne','macan'].includes(type);
     const slim=Z<1.18,kol=g.route?.city==='Kolkata',del=g.route?.city==='Delhi';
     const paint=tanker?0x80b7d5:ambulance?white:electric?0x1284aa:school?0xe7b433:truck?0xcb4e22:bus?(kol?0x245d92:del?0xce3128:blue):
       auto?0x009b59:jeep?0x33383f:type==='creta'?0xe0e2dd:van?0xa9b2b9:taxi?(kol?0xf9b914:0xeaeae5):finish[type]||0x526a7e;
     const w=W*(large?.462:auto?.458:.45),r=large?.45:auto?.223:jeep?.37:suv?.344:van||taxi?.293:.314;
     const top=school?3.07:truck?3.32:bus?3.13:auto?1.79:jeep?1.84:van?1.875:suv?1.647:taxi?1.497:1.437;
     const belt=large?1.38:jeep?1.165:van?1.063:suv?1.114:taxi?.977:.95;
     const back=jeep?Z-.246:Z-.035;
     if(slim){
       const rider=delivery[type]||0x465063;
       box(ink,0,.39,0,.34,.67,L*.91);box(rider,0,1.05,.06,.53,.64,.45);
       box(ink,0,1.51,-.09,.3,.3,.35);
       if(delivery[type])box(rider,0,.97,.53,.58,.48,.4);
       lens('red',0,.61,Z-.025,.19,.096);
       lens('head',0,.73,-Z+.025,.21,.15,-1);
       return
     }
     // Tapered, indexed rings form doors, window band, shoulders and roof.
     const edge=(width,y,f,b)=>[[-width,y,b],[width,y,b],[width,y,f],[-width,y,f]];
     function band(a,b,color){
       for(let j=0;j<4;j++){const k=(j+1)%4;face(color,[a[j],a[k],b[k],b[j]],paints,null,.69,1.09)}
     }
     const floor=edge(.94*w,large?.28:.2,-Z+.11,back-.06);
     const shoulder=edge(w,belt-.11,-Z+.045,back);
     const ledge=edge(.96*w,belt,-Z+.114,back-.058);
     const upright=large||auto||jeep||van;
     const base=edge(w*.94,belt,-Z+(upright?.15:1.21),back-(upright?.12:suv?.38:.69));
     const roof=edge(w*(upright?.9:.788),top-.105,-Z+(upright?.25:1.94),back-(upright?.18:suv?.64:1.21));
     const cap=edge(w*(upright?.878:.736),top,roof[3][2]+.08,roof[0][2]-.077);
     band(floor,shoulder,paint);band(shoulder,ledge,paint);face(paint,ledge);
     band(base,roof,truck?0x10636a:auto?gold:glass);band(roof,cap,auto?gold:paint);face(auto?gold:paint,cap);
     if(bus||school){
       box(kol&&!school?0xe9b942:0xe4e7e6,0,1.2,0,2*w+.012,.235,back+Z);
       for(let i=0;i<5;i++)box(paint,0,2.11,(i-2)*L*.18,1.87*w,1.39,.11)
     }
     if(auto)box(ink,0,1.27,back-.128,.63,.31,.04);
     if(jeep)box(ink,0,.82,back,.74,.76,.35);
     for(const side of sides){
       for(const axle of [-1,1])box(rubber,side*w*.883,r*.894,axle*L*.283,w*.217,r*1.79,r*1.86);
       const x=side*w*.738,y=large?.826:belt-.231;
       lens('red',x,y,back+.018,w*.417,large?.24:.142);
       lens(side<0?'left':'right',x,y+.114,back+.024,w*.31,.072);
       lens('head',x,y,-Z+.014,w*.39,.156,-1)
     }
   }
   if(distant)distantBody();else switch(type){
     case 'bus':case 'school':coach();break;
     case 'truck':carrier();break;
     case 'auto':rickshaw();break;
     case 'person':walker();break;
     case 'bike':case 'ebike':case 'scooter':case 'cycle':
     case 'swiggy':case 'zomato':case 'zepto':case 'blinkit':rider();break;
     default:passenger()
   }
   if(ambulance){
     for(const side of sides){
       const x=side*.258;
       box(ink,x,1.99,-.634,.497,.16,.195);
       for(const n of sides)lens(side<0?'blue':'beacon',x,1.995,-.634+n*.102,.477,.127,n)
     }
   }
   // Shallow paint chips expose primer along a struck corner. Bake this
   // small tail of the same index buffer once, then reveal it on impact.
   const chips=[],cleanCount=paints.i.length,commercial=Z>3,auto=type==='auto',jeep=type==='thar';
   const exposed=!distant&&Z>=1.2;
   if(exposed){
     const w=auto?W*.458:commercial?W*.462:W*(o.car ? .47 : .445);
     const aft=Z-(jeep?.245:auto?.036:commercial?.024:.018);
     const nose=auto?1.165:Z-.009;
     for(const zone of ['front','rear','left','right']){
       const side=zone==='left'||zone==='right',n=zone==='left'||zone==='front'?-1:1;
       const y=side?(auto?.368:commercial?1.074:.552):
         auto?.635:commercial?(type==='truck'?1.303:.851):jeep?.686:.497;
       const from=paints.p.length;
       const span=side?(auto?.36:.86):auto?.112:commercial?.236:.361;
       const offset=side?0:auto?.319:commercial?.732:jeep?.56:.461;
       const point=(u,v,lift)=>side?[n*(w+.012+lift),y+v,-n*u*span]:
         [offset+n*u*span,y+v,n*((n===1?aft:nose)+lift)];
       for(let j=0;j<5;j++){
         const a=-.456+j*.024+(j%2)*.17,b=.365-j*.042+.08*Math.sin(j*3);
         const v=(j-2)*(auto?.017:.026),rise=.024*Math.cos(j*1.48);
         const dep=.0016*j;
         face(0x232930,[point(a,v,dep),point(b,v+rise,dep),point(a+.32,v+.016,dep)]);
         face(0xc3c7c9,[point(a+.12,v+.01,dep+.001),point(b,v+rise+.006,dep+.001),point(a+.22,v+.017,dep+.001)])
       }
       chips.push({zone,from,to:paints.p.length})
     }
   }
   const batches=[paints,detail];
   for(const batch of batches){
     if(!batch.p.length)continue;
     const geo=batch.geo=new T.BufferGeometry(),lit=batch===paints;
     geo.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
     geo.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));
     geo.setIndex(batch.i);
     if(lit)geo.setDrawRange(0,cleanCount);
     if(lit)geo.computeVertexNormals();
     else geo.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
     geo.computeBoundingSphere();
     batch.p=batch.c=batch.i=batch.uv=null;
     const mat=lit&&distant?new T.MeshLambertMaterial({vertexColors:true}):lit?new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.325,envMapIntensity:.74}):
       new T.MeshBasicMaterial({vertexColors:true,map:atlas||null,toneMapped:false});
     if(lit&&!distant&&!o.ghost&&type!=='person'&&typeof rushClearcoat!=='undefined')rushClearcoat.apply(mat,'traffic');
     if(o.ghost){
       mat.transparent=true;mat.opacity=.47;mat.depthWrite=false;
       mat.color.setHex(0x89eefb)
     }
     const mesh=new T.Mesh(geo,mat);
     mesh.name=lit?'Paint and trim':'Instruments and lighting';
     mesh.castShadow=lit&&!distant&&!o.ghost;mesh.receiveShadow=lit&&!distant;
     root.add(mesh)
   }
   for(const m of motion)m.source=m.batch.geo.attributes.position.array.slice(m.begin,m.end);
   // Fold and stain the struck panel. The same displacement field moves
   // attached lenses and signs. Clean pooled cars recover their exact shape.
   let damageState=0;
   function dent(d){
     const front=d?.front||0,rear=d?.rear||0,left=d?.left||0,right=d?.right||0;
     const mark=front+101*(rear+101*(left+101*right));
     if(mark===damageState)return;
     damageState=mark;
     for(const batch of batches){
       if(!batch.geo)continue;
       const {position,color}=batch.geo.attributes,p=position.array,c=color.array,lit=batch===paints;
       if(!batch.rest){
         batch.rest=p.slice();if(lit)batch.clean=c.slice()
       }
       p.set(batch.rest);if(lit)c.set(batch.clean);
       if(mark)for(let i=0;i<p.length;i+=3){
         const x=p[i],y=p[i+1],z=p[i+2];
         const h=sat(!exposed ? (.919-y)*2.6 : commercial ? .9-.261*y : auto ? 1.05-.499*y : (1.683-y)*1.68)*sat(y*5);
         const end=sat(1-(Z-.26-Math.abs(z))/.589)*Math.sqrt((z>0?rear:front)*.01)*h;
         const side=sat((Math.abs(x)/W-.274)*6)*Math.sqrt((x>0?right:left)*.01)*h;
         const fold=Math.cos(y*14+x*3.1);
         // On a tall flat gate use a uniform shear. It keeps the display,
         // door, painted slats and glass in their original depth order.
         const pinch=(commercial||jeep||auto||!exposed) ? .63-.22*x/W : sat(1-Math.abs(x)/W);
         p[i]-=Math.sign(x)*side*(.16+.065*Math.sin(z*5));
         p[i+1]+=end*(x*.089-.036)+.029*side*Math.cos(z*3.6);
         p[i+2]-=Math.sign(z)*end*(.46*pinch+.045*y);
         if(!lit)p[i+2]+=Math.sign(z)*end*.014;
         if(lit){
           const fade=1-sat((end+side)*(.55+.32*fold));
           c[i]*=fade;c[i+1]*=fade;c[i+2]*=fade
         }
       }
       // Keep each rotating assembly rigid. Dents affect the sheet metal
       // around an axle instead of changing the wheel's rolling radius.
       if(mark)for(const run of (lit?wheelRuns:motion)){
         if(!lit&&run.mode!=='wheel')continue;
         p.set(batch.rest.subarray(run.begin,run.end),run.begin)
       }
       if(lit){
         batch.geo.setDrawRange(0,mark?batch.geo.index.count:cleanCount);
         if(mark)for(const chip of chips){
           const strength=sat((d[chip.zone]||0)/65);
           for(let j=chip.from;j<chip.to;j+=3){
             if(Math.floor((j-chip.from)/18)/5>=strength){
               // Stow the unused flakes inside the lower body.
               p[j]*=.124;p[j+2]*=.14
             }else for(let k=j;k<j+3;k++)c[k]=batch.clean[k]
           }
         }
         color.needsUpdate=true;batch.geo.computeVertexNormals()
       }
       position.needsUpdate=true
     }
   }
   let dist=0,prior,previousSpeed,brakeUntil=-1,lastLights=-1;
   function update(o,g,dt=0){
     const now=g.time||0;
     const parked=o.kind==='bike'&&!o.elapsed;
     const speed=parked?0:Math.abs(o.speed??((o.v||0)/(o.rival?3.6:1)));
     if(prior!==o){
       prior=o;previousSpeed=speed;brakeUntil=-1;dist=0;
       // Keep registrations stable for each simulation slot. Only change
       // the painted row when a parked pool entry gains a new driver.
       if(atlas&&(o.rival||o.slot!=null)){
         const serial=o.rival?type.charCodeAt(0)*36+(type.charCodeAt(1)||0)+(o.i||0)*13:Math.abs(o.slot)*71;
         for(const [id,row] of prints)if(/^(KA|WB|DL) .* [0-9]{4}$/.test(id)){
           const n=String((+id.slice(-4)+serial)%10000).padStart(4,'0');
           const bg=['truck','school','bus','cab','van','auto'].includes(type)?'#ffcb34':'#e2e9ea';
           stamp(id.slice(0,-4)+n,'#121926',bg,row)
         }
       }
     }
     if(!distant)dent(o.damage);
     if(routeText&&atlas&&g.route&&typeof busDestination==='function'){
       const next=busDestination(g.route,o.z);
       if(next!==routeText){
         routeText=next;stamp(next,'#ffbc4a','#0e141e',prints.get('CITY SERVICE'))
       }
     }
     if(dt>0&&dt<.34&&previousSpeed-speed>dt*1.18)brakeUntil=now+.31;
     previousSpeed=speed;
     if(lamps.length){
       const stop=speed<.48||now<brakeUntil||o.brake,night=!!g.night;
       let turn=0;
       if(Math.floor(now*3)%2===0){
         const b=o.boarding,m=o.pullOut||o.merge;
         if(o.yielding)turn=Math.sign(o.yielding.target-o.yielding.home)*(o.yielding.elapsed>(o.yielding.hold||2.2)?-1:1);
         else if(o.overtake)turn=Math.sign(o.overtake.to-o.overtake.from);
         else if(b&&b.q-o.q<42)turn=b.left<.65?1:-1;
         else if(o.autoMove?.to!=null&&!o.autoMove.done)turn=Math.sign(o.autoMove.to-o.autoMove.from);
         else if(m&&m.elapsed>0)turn=Math.sign(((m.home!=null&&m.elapsed>m.seconds+m.hold)?m.home:m.to)-o.x)
       }
       const clock=g.trafficFlow?.time??now;
       const hazard=(o.incidentUntil>clock||o.cautionUntil>clock)&&Math.floor(clock*3)%2===0;
       const flash=o.flashUntil>clock,beacon=ambulance&&Math.floor(clock*5)%2===0,phone=o.special==='courier'&&o.boarding&&speed<.2;
       const state=(stop?1:0)+(night?2:0)+(turn+1)*4+(o.damage?.rear>48?12:0)+
         (hazard?32:0)+(flash?64:0)+(beacon?128:0)+(phone?256:0);
       if(lastLights!==state){
         lastLights=state;
         const attr=detail.geo.attributes.color;
         for(const lamp of lamps){
           const r=lamp.role;
           const broken=o.damage?.rear>48&&detail.geo.attributes.position.array[lamp.from]>.12;
           const col=r==='blue'?(beacon?0x5bc7ff:0x112847):r==='beacon'?(beacon?0x470d17:0xff394a):
             r==='phone'?(phone?0x7cfff6:0x20252d):r==='head'?(flash?0xffffff:night?0xfffcdd:0xd3d9dc):
             broken?0x3a1b25:r==='red'?(stop?0xff3025:night?0xef1525:0x961325):
             r==='stop'?(stop?0xff9884:night?0xff3538:0xd81e28):
             hazard||turn===(r==='left'?-1:1)?0xffc131:0x82402b;
           const c=tint(col);
           for(let j=lamp.from;j<lamp.from+12;j+=3)c.toArray(attr.array,j)
         }
         attr.needsUpdate=true
       }
     }
     if(!motion.length||Math.abs((o.z||0)-(g.dist||0))>45)return;
     dist+=speed*dt;
     const step=(o.elapsed||0)*7.7;
     for(const m of motion){
       const rolling=m.mode==='wheel';
       if(rolling&&(!dt||!speed))continue;
       const pos=m.batch.geo.attributes.position,arr=pos.array;
       const angle=rolling?-dist/m.y:m.mode*Math.sin(step)*.426;
       const cs=Math.cos(angle),sn=Math.sin(angle);
       for(let i=m.begin;i<m.end;i+=3){
         const y=m.source[i-m.begin+1]-m.y,z=m.source[i-m.begin+2]-m.z;
         if(!rolling&&Math.abs(m.mode)===2){
           const k=sat(-y*2)*Math.sign(m.mode);
           arr[i+1]=m.y+y+k*.131*Math.sin(step);
           arr[i+2]=m.z+z+k*.131*Math.cos(step)
         }else{
           arr[i+1]=m.y+y*cs-z*sn;
           arr[i+2]=m.z+y*sn+z*cs
         }
       }
       pos.needsUpdate=true
     }
   }
   update(o,g,0);
   return {root,update}
 }
 return {key,length,create}
})();

;
/* roadmesh.js */
'use strict';
// The physics uses metres along a sampled road. Rebase every frame to the
// driver's tangent, so even the last kilometre of the long loop stays precise.
const rushRoad=(()=>{
 function local(g,look=0){
  const d=g.dist,i=Math.floor(d),{x,y,elev,heading}=g.path,top=x.length-2;
  const at=(a,k,t)=>a[k]+t*(a[k+1]-a[k]);
  const dir=heading[i]+look,slope=(y[i+12]-y[i])/12;
  const X=at(x,i,d-i),Y=at(y,i,d-i);
  function pos(z,lane=0,rise=0,ground=false){
   const k=Math.max(0,Math.min(top,Math.floor(z))),t=clamp(z-k,0,1),m=z-d;
   const height=at(elev,k,t);
   return {x:at(x,k,t)-X-dir*m+lane,y:at(y,k,t)-Y-slope*m+(ground?-height:0)+rise,z:-m,
    yaw:-Math.atan(heading[k]-dir),slope:Math.atan(y[k+1]-y[k]-slope),elev:height}
  }
  // Change of basis between two local samples is an affine shear and
  // translation. The static road can follow it without rebuilding each box.
  pos.basis={d,X,Y,dir,slope};
  return {pos,slope,dir}
 }
 // Orthographic contact and detail atlas, shared across scene rebuilds.
 // The original photographic base retains its UVs; the additional fields
 // repeat independently to avoid a pattern every 12 m of road.
  let atlas;
  function makeAtlas(T){
    // R aggregate, G fractal roughness, B repairs and tar seams, A projected
    // shade. Independent UVs let all four layers tile at different scales.
    const n=512,rgba=new Uint8Array(4*n*n);
    let seed=7513;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    const min=Math.min,max=Math.max,floor=Math.floor;
    function field(size){
      const a=new Float32Array(size*size),mask=size-1;
      for(let i=0;i<a.length;i++)a[i]=random();
      return (x,y)=>{
        const u=x*(size/n),v=y*(size/n),i=floor(u),j=floor(v);
        const p=u-i,q=v-j,row=j*size,next=((j+1)&mask)*size,k=(i+1)&mask;
        return (1-q)*(a[row+i]*(1-p)+a[row+k]*p)+q*(a[next+i]*(1-p)+a[next+k]*p)
      }
    }
    const broad=field(8),chips=field(32),sand=field(128);
    for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
      const fine=sand(x,y),m=chips(x,y);
      rgba[i]=184*random()+71*fine;
      rgba[i+1]=134*broad(x,y)+78*m+43*fine
    }
    // Wrap the brush at each border so mipmapped seams join continuously.
    function dab(channel,x,y,w,h,k){
      for(let b=Math.ceil(y-h);b<=y+h;b++){
        const r=w*Math.sqrt(max(0,1-((b-y)/h)**2)),row=(b&511)*n;
        for(let a=Math.ceil(x-r);a<=x+r;a++){
          const i=((row+(a&511))<<2)+channel;
          if(rgba[i]<k)rgba[i]=k
        }
      }
    }
    function line(c,x,y,u,v,r,k){
      const steps=1+floor(Math.hypot(x-u,y-v)/max(.85,r));
      for(let i=0;i<=steps;i++)dab(c,x+(u-x)*i/steps,y+(v-y)*i/steps,r,r,k)
    }
    // Freshly filled patches with irregular sealed edges and branching cracks.
    for(let i=0;i<9;i++){
      const x=random()*n,y=random()*n,w=12+floor(random()*34),h=7+floor(random()*32);
      let offset=0;
      for(let j=0;j<=h;j++){
        offset=offset*.78+random()*1.5-.75;
        line(2,x+offset,y+j,x+w+offset,y+j,1,j===0||j===h?149:67);
        dab(2,x+offset,y+j,1.25,1,175);dab(2,x+w+offset,y+j,1.25,1,165)
      }
    }
    for(let i=0;i<15;i++){
      let x=random()*n,y=random()*n;
      for(let j=0;j<19;j++){
        const u=x+6*random()-2,v=y+4*random();
        line(2,x,y,u,v,.6+random()*.36,146+random()*82);
        if(random()<.09)line(2,x,y,x-6-random()*9,y+random()*9,.62,137);
        x=u;y=v
      }
    }
    // Orthographic projection of roofs, trunks, branches and foliage onto a
    // continuous 120 m strip. Shadows run from the verge over the curb.
    const fx=x=>(x+11)*n/22,fy=d=>d*n/120;
    for(let i=0;i<6;i++){
      const d=i*20+1,edge=[-3.8,.9,-5.4,-2.7,2.1,-4.6][i];
      for(let k=0;k<fx(edge);k++){
        const slope=k*.22;
        const start=fy(d-11.25)+slope;
        const end=start+fy(13+i%3*2);
        for(let j=Math.ceil(start);j<end;j++)rgba[4*((j&511)*n+k)+3]=151;
        if(k>fx(edge)-9&&k%5===1)line(3,k,start,k,end,1,159)
      }
      for(const side of [-1,1]){
        const anchor=side<0?d+4:d+14;
        const x=fx(side<0?-3.1-random()*1.7:6.7+random()),y=fy(anchor+5);
        const trunk=fx(side*8.2),root=fy(anchor);
        line(3,trunk,root,x,y,1.7,205);
        for(let j=0;j<10;j++){
          const a=j*.628+random()*.4,r=.58+.45*random();
          const u=x+Math.cos(a)*r*52,v=y+Math.sin(a)*r*13;
          line(3,x,y,u,v,1.1,185);
          for(let m=0;m<47;m++){
            const t=random()*6.283,r=Math.sqrt(random());
            dab(3,u+r*Math.cos(t)*28,v+r*Math.sin(t)*7,1+6*random(),.55+random()*1.5,130+123*random())
          }
        }
      }
    }
    const tex=new T.DataTexture(rgba,n,n,T.RGBAFormat);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.magFilter=T.LinearFilter;tex.anisotropy=2;tex.needsUpdate=true;
    return tex
  }
 // A camera below the local road plane, with roll and lens shift mirrored.
 // The inverse view is independent of the car's heading or photo orbit.
 // Piggyback on each object's real tint/texture and only draw the near field.
 function wetGlass(T,slab,edge,scene){
   const state=slab.userData.roadGlass;
   if(!state||!T.WebGLRenderTarget)return;
   const eye=new T.PerspectiveCamera(),hide=[];
   let target,failed=false;
   function reflect(renderer,camera,w,h,low,phone){
     state.amount.value=0;
     if(low||failed||!renderer.setRenderTarget||!renderer.capabilities?.isWebGL2)return;
     const backdrop=scene.background,previous=renderer.getRenderTarget();
     try{
       // Fix the target to display shape, not adaptive render-scale steps.
       // One bilinearly filtered RGBA8 texture, no readback or MSAA.
       const factor=Math.min(phone?.32:.42,(phone?338:568)/Math.max(w,h));
       const x=Math.max(1,Math.round(w*factor)),y=Math.max(1,Math.round(h*factor));
       if(!target){
         target=new T.WebGLRenderTarget(x,y,{stencilBuffer:false,depthBuffer:true});
         target.texture.generateMipmaps=false;
         target.texture.colorSpace=T.SRGBColorSpace;
         target.texture.name='Monsoon • road glass'
       }else if(target.width!==x||target.height!==y)target.setSize(x,y);
       eye.position.copy(camera.position);eye.position.y*=-1;
       eye.quaternion.copy(camera.quaternion);eye.quaternion.x*=-1;eye.quaternion.z*=-1;
       eye.near=camera.near;eye.far=camera.far;eye.layers.mask=camera.layers.mask;
       eye.projectionMatrix.copy(camera.projectionMatrix);eye.projectionMatrix.elements[9]*=-1;
       eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();eye.updateMatrixWorld();
       state.matrix.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
       // The verge batch includes a solid slab under the viaduct. Keep the
       // camera out of its interior, and never reflect screen effects or decals.
       for(const o of scene.children){
          if(!o.visible||o.isLight)continue;
          if(o===slab||o===edge||o.material?.transparent||o.renderOrder>0||
             o.position.z<-(phone?40:74)||o.position.z>14||o.userData?.noGlass||
             phone&&o.isInstancedMesh&&o!==edge||
             o.isMesh&&o.geometry?.type==='PlaneGeometry'&&Math.abs(o.rotation.x)>1.4){
            o.visible=false;hide.push(o)
          }
       }
       // Use transparent black as the empty pixel so the probe can supply
       // an unbroken sky. ACES is applied in the main road shader only.
       scene.background=null;renderer.setRenderTarget(target);renderer.render(scene,eye);
       state.map.value=target.texture;state.amount.value=phone?.83:1
     }catch(error){
       failed=true;
       console.warn('Using material road reflections',error)
     }finally{
       for(const o of hide)o.visible=true;
       hide.length=0;scene.background=backdrop;renderer.setRenderTarget(previous)
     }
   }
   const dispose=()=>{target?.dispose();target=null;state.map.value=null};
   return {reflect,dispose}
 }
 function roadFinish(T,slab,g){
  if(!atlas)atlas=makeAtlas(T);
  // Keep the texture in the scene's existing resource disposal path.
  const mat=slab.material;
  mat.sealAtlas=atlas;
  const surface=new T.Vector4(0,g.half,0,0),sky=new T.Vector4();
  const tailA=new T.Vector4(),tailB=new T.Vector4(),driver=new T.Vector4();
  const glass=prefs.rain?slab.userData.roadGlass={map:{value:null},amount:{value:0},matrix:{value:new T.Matrix4()}}:null;
  mat.customProgramCacheKey=()=>glass?'road-seal-rain-v2':'road-seal-v2';
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{
    hrStone:{value:atlas},hrRoad:{value:surface},hrSky:{value:sky},hrPilot:{value:driver},
    hrLampA:{value:tailA},hrLampB:{value:tailB}
   });
   if(glass)Object.assign(shader.uniforms,{hrScene:glass.map,hrProject:glass.matrix,hrAmount:glass.amount});
   const common='varying vec3 hrCoord; uniform vec4 hrRoad;\n'+(glass?'varying vec4 hrUV; uniform mat4 hrProject; uniform sampler2D hrScene; uniform float hrAmount;\n':'');
   shader.vertexShader=common+shader.vertexShader.replace('#include <begin_vertex>',
     `#include <begin_vertex>
      ${glass?'hrUV=hrProject*modelMatrix*vec4(position,1.0);':''}
      hrCoord=vec3((uv.x-0.5)*2.0*hrRoad.y,uv.y*12.0+hrRoad.x,-(modelMatrix*vec4(position,1.0)).z);`);
   shader.fragmentShader=common+`
     uniform sampler2D hrStone;
     uniform vec4 hrSky,hrPilot,hrLampA,hrLampB;
     // Project a pair of lamp reflections onto the traffic lane. Streaks
     // stay in metres on bends and taper toward the camera.
     vec3 hrLamps(vec4 lamp,float slopeNoise,float film) {
       vec2 delta=hrCoord.xz-lamp.xy;
       float spread=0.105+abs(delta.y)*0.039;
       float lateral=abs(abs(delta.x+slopeNoise)-lamp.z)/spread;
       float reach=delta.y*(delta.y<0.0?0.25:1.3);
       float sheen=1.0/(1.0+lateral*lateral+reach*reach);
       vec3 hue=lamp.w<0.0?vec3(0.68,0.82,1.0):vec3(1.0,0.032,0.008);
       return hue*film*abs(lamp.w)*sheen;
     }
   `+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader
     .replace('#include <map_fragment>',`#include <map_fragment>
       vec2 route=hrCoord.xy;
       float rim=hrRoad.y-abs(route.x);
       float rain=hrRoad.z,night=hrRoad.w;
       vec4 stone=texture2D(hrStone,route*vec2(0.163,0.125));
       vec4 patchwork=texture2D(hrStone,route*vec2(0.055,0.041666667));
       float canopy=texture2D(hrStone,vec2(0.5+route.x/(2.*hrRoad.y+9.),route.y/120.)).a;
       float micro=(stone.r-0.5)*0.69+(patchwork.r-0.5)*0.26;
       float rock=stone.g-0.5,slopeNoise=0.067*micro+0.24*rock;
       float tyre=abs(abs(mod(route.x+hrRoad.y-0.49,3.65)-1.825)-0.82+0.09*rock);
       float rubber=1.0-smoothstep(0.04,0.38,tyre);
       float bitumen=patchwork.b*(1.0-smoothstep(0.28,0.85,diffuseColor.r));
       float drain=1.0-smoothstep(0.03,0.22,rim+0.021*rock);
       float grain=1.0+micro*(1.0-hrSky.x*0.36)+0.31*rock+0.25*(patchwork.g-0.5);
       float shadow=canopy*(1.0-night*.72)*(1.0-0.44*rain)*(1.0-hrSky.y)*hrSky.z;
       float pools=smoothstep(0.606,0.734,patchwork.g+rock*0.44+0.086*drain-0.12*rubber);
       float slick=rain*(0.29+0.71*pools);
       float roof=hrSky.w*(.4+.60*(1.-smoothstep(.0,.97,abs(route.x)/(hrRoad.y+.12))));
       float deckOcclusion=1.-roof*(.34+.19*cos(6.2831853*route.y/12.));
       diffuseColor.rgb*=deckOcclusion;
       diffuseColor.rgb*=max(0.21,grain)*(1.0-0.49*bitumen)*(1.0-0.13*rubber-0.3*drain);
       diffuseColor.rgb*=vec3(1.0)-shadow*vec3(0.52,0.43,0.32);
       diffuseColor.rgb*=1.0-0.16*slick;`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       float compress=0.18*rubber+0.26*bitumen;
       roughnessFactor=clamp(roughnessFactor*(1.0-compress-0.34*slick)+0.105*rock,0.095,0.96);`)
     .replace('#include <opaque_fragment>',`
       // Grazing reflections in the standing film respond to photo orbit,
       // the driver's viewpoint, tunnels and the nearest traffic.
       vec3 sight=normalize(vViewPosition);
       float graze=1.0-clamp(abs(dot(normal,sight)),0.0,1.0);
       float film=(0.025+0.48*rain+0.26*night+0.21*hrSky.y)*(0.76+rock*0.46+micro*0.44);
       if(film>0.05){
         outgoingLight+=hrLamps(hrLampA,slopeNoise,film)+hrLamps(hrLampB,slopeNoise,film);
         outgoingLight+=hrLamps(hrPilot,slopeNoise,film);
       }
       float glint=1.0-smoothstep(0.005,0.24,abs(sight.x-0.145+slopeNoise*0.54));
       float skyGain=slick*(0.046+0.18*glint*glint)*graze*graze*(1.0-hrSky.y);
       outgoingLight+=mix(vec3(0.84,0.94,1.0),vec3(0.2,0.38,0.62),night)*skyGain;
       ${glass?`if(hrAmount>0.001&&hrUV.w>.01){
         // The road and a puddle are different optical surfaces. Break up
         // the vertical image with slope variations on the stone, weighted
         // by polish, local water and how far the surface is from the eye.
         vec2 coord=.5+.5*hrUV.xy/hrUV.w;
         float nearFade=1.-smoothstep(29.,62.,hrCoord.z);
         float gloss=clamp(.15+.75*slick+.08*bitumen+.13*rubber,0.,1.);
         vec2 wav=texture2D(hrStone,route*vec2(.089,.625)).rg-.5;
         coord+=vec2(.008*(rock+micro),.013*wav.x+.022*wav.y+.013*rock)*(1.08-.73*gloss)*nearFade;
         vec2 spread=vec2(.0009,.0023+.012*(1.-gloss))*(.35+.65*nearFade);
         vec4 gathered=texture2D(hrScene,coord)*.44;
         gathered+=.28*(texture2D(hrScene,coord+spread)+texture2D(hrScene,coord-spread));
         float fade=nearFade*hrAmount*smoothstep(.002,.05,min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y)));
         float fresnel=.22+.78*graze*graze;
         float clear=fade*(.31+.69*rain)*(.33+.62*gloss)*(.36+.64*fresnel);
         clear*=1.-.7*smoothstep(.25,.62,diffuseColor.r);
         // Empty areas retain the sky. Our alpha coverage is a separate
         // term from roughness to avoid fringes along tyres and foliage.
         outgoingLight=outgoingLight*(1.-clear*gathered.a)+clear*gathered.rgb*vec3(.77,.85,.93);
       }`:''}
       #include <opaque_fragment>`)
  };
  // The GPU sees only two nearby headlights or brake pairs. Reuse their
  // uniform objects, including during replay, instead of allocating lights.
  return g=>{
   const wet=typeof rainPocket==='function'?rainPocket(g,prefs.rain):Number(!!prefs.rain);
   const rain=clamp(wet||0,0,1),night=g.night?1:0;
   const start=Math.floor(g.dist/8)*8-(g.photo?.gl?116:22);
   surface.set((start-start%12)%120,g.half,rain,night);
   let roof=0;
   for(const f of g.path.features)if(f.kind==='double'){
     roof=clamp(Math.min(g.dist+18-f.from,f.to-g.dist)/16,0,1);
     if(roof>0)break
   }
   sky.set(clamp((g.v||0)/230,0,1),g.tunnel56||0,g.route.urban?.86:.71,roof);
   tailA.set(0,0,0,0);tailB.set(0,0,0,0);
   const braking=g.brake||g.longG<-.25;
   driver.set(g.x||0,-2.14,(g.car?.width||1.84)*.35,(braking?.64:.068)*(night||rain||g.tunnel56?1:.3));
   let best=44,next=44;
   if(!night&&!rain&&!g.tunnel56)return;
   for(const o of g.traffic||[]){
     if(o.hidden||o.ghost||o.streetUser||o.type==='person'||o.type==='cycle'||!Number.isFinite(o.x))continue;
     const d=o.z-g.dist;
     if(!(d>1.2&&d<next))continue;
     let slot=tailB;
     if(d<best){next=best;tailB.copy(tailA);best=d;slot=tailA}
     else next=d;
     const width=o.w||1.78,level=o.opposing?-.71:o.brake?.58:.136;
     slot.set(o.x,d-(width>2.35?3.62:width<1?.79:1.94),width<1?0:width*.33,level*(1-d/44))
   }
  }
 }
 function asphalt(T,g){
  const wet=prefs.rain,w=1024,n=g.route.lanes;
  const tile=makeTile(w,w,c=>{c.fillStyle='#5d6068';c.fillRect(0,0,w,w)});
  const tex=new T.CanvasTexture(tile);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
  function paint(img){
   const c=tile.getContext('2d'),rnd=generator(8294),scale=w/(2*g.half);
   if(img){
    c.fillStyle='#656462';c.fillRect(0,0,w,w);
    c.globalAlpha=.81;c.drawImage(img,0,0,w,w);c.globalAlpha=1
   }
   const lane=(j)=>w/2+3.65*scale*(j-n/2);
   for(let j=0;j<n;j++)for(const s of [-1,1]){
    const x=lane(j+.5)+s*.83*scale;
    c.fillStyle=ramp(c,x-.71*scale,0,x+.71*scale,0,['#0e101500','#100f1650','#14161b00']);
    c.fillRect(x-.72*scale,0,1.45*scale,w)
   }
   for(let i=0;i<3200;i++){
    c.fillStyle=i%2?'#14152313':'#c6bec40c';c.fillRect(rnd()*w,rnd()*w,rnd()*1.8,3+rnd()*43)
   }
   // Rubber scuffs follow the direction of travel, subtly breaking up the
   // broad flat area seen in the chase camera. Tile at a full lane-dash period.
   for(let i=0;i<n*6;i++){
     const x=lane(Math.floor(rnd()*n)+.5)+(rnd()-.5)*2.4*scale;
     const y=rnd()*w,k=(rnd()-.5)*.34*scale;
     c.strokeStyle=i%2?'#1e191a11':'#17161809';c.lineWidth=(.015+rnd()*.082)*scale;
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+k*.68,y+30,x+k,y+60+rnd()*140);c.stroke()
   }
   // A sealed seam has a dark tar core and a bevel that catches light.
   // Bake this and the worn paint into the existing colour tile. Keep
   // joins outside the centre of the tyre path and wrap them over the seam.
   const wear=generator(8299);
   for(let j=0;j<n;j++){
    const x=lane(j)+scale*(j%2?.41:2.82);
    for(let k=0;k<2;k++){
     c.lineWidth=Math.max(1,(k?.017:.049)*scale);c.beginPath();
     c.strokeStyle=k?'#d9d6c22b':'#15182147';
     for(let i=0;i<=64;i++){
      const t=i*Math.PI/32;
      const xx=x+scale*(.061*Math.sin(t)+.013*Math.sin(t*11)+.009*Math.sin(t*17)+.015*k);
      if(i===0)c.moveTo(xx,0);else c.lineTo(xx,w*i/64)
     }
     c.stroke()
    }
   }
   for(let j=0;j<=n;j++){
    const edge=j===0||j===n;
    if(!edge&&g.route.theme==='local')continue;
    const x=lane(j);
    const dash=w*(edge?1:.43);
    c.fillStyle='#191b264d';c.fillRect(x-scale*.076,0,scale*.164,dash+2);
    c.fillStyle=ramp(c,x-scale*.069,0,x+scale*.069,0,edge?
      ['#d3c398','#fff4ce','#f3e9d4']:['#cbccc6','#f8f9ee','#e3e9df']);
    c.fillRect(x-scale*.069,0,scale*.138,dash);
    for(let k=0;k<120;k++){
      const side=wear()<.5?-1:1;
      c.fillStyle=k%3?'#34343a38':'#26282e55';
      c.fillRect(x+side*.069*scale,wear()*dash,-side*wear()*.045*scale,wear()*11)
    }
    for(let i=0;i<380;i++){
     c.fillStyle='#28293048';c.fillRect(x+(rnd()-.5)*.15*scale,rnd()*w,3*rnd(),12*rnd())
    }
    if(edge){
      const side=j===0?1:-1;
      const px=x+side*.18*scale;
      if(wet||g.night){
        // Each stud has a soft falloff on the surrounding tarmac. Stretch
        // it down the wheel path on wet nights without another render pass.
        const falloff=wet?.30:.16,cy=w*.329;
        c.save();c.translate(px,cy);c.scale(falloff*scale,(wet?.116:.021)*w);
        const halo=c.createRadialGradient(0,0,0,0,0,1);
        halo.addColorStop(0,'#ffe8a9df');halo.addColorStop(.28,'#ffbc5457');halo.addColorStop(1,'#f79a2700');
        c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore()
      }
      c.fillStyle='#151b23';c.fillRect(px-.081*scale,w*.32,.162*scale,.018*w);
      c.fillStyle='#ffaf47';c.fillRect(px-.067*scale,w*.322,.134*scale,.014*w);
      c.fillStyle='#fff6ba';c.fillRect(px-.061*scale,w*.327,.122*scale,.005*w);
      const k=j===0?0:w;
      c.fillStyle=ramp(c,k,0,k+(j===0?1:-1)*scale,0,['#121118aa','#19192100']);
      c.fillRect(j===0?0:w-scale,0,scale,w)
    }
   }
   tex.needsUpdate=true
  }
  paint(null);
  const img=new Image();img.onload=()=>{paint(img);g.repaint=true};img.src='art/asphalt.jpg';
  // The existing 256px micro texture packs slopes and wet roughness.
  // A normal lookup replaces the three adjacent height samples per pixel.
  // Keep the green slope shallow in rain so compressed tracks reflect the sky.
  let surface=null;
  if(g.a4Sim||wet){
    const micro=makeTile(256,256,(c,w,h)=>{
      const data=c.createImageData(w,h),rnd=generator(7351);
      // Lower roughness in the two wheel paths of each lane.
      for(let x=0;x<w;x++){
       const along=(x+.5)*2*g.half/w-.49;
       const track=Math.abs(along%3.65-1.825);
       const polished=clamp(1-Math.abs(track-.81)*2.3,0,1);
       for(let y=0;y<h;y++){
        const i=(y*w+x)*4,grain=rnd()-.5;
        const ripple=wet?Math.cos(x*.24+y*Math.PI/32)*14+Math.sin(x*.09+y*Math.PI/128)*11:0;
        data.data[i]=128+grain*(wet?74:115);
        data.data[i+1]=wet?181-88*polished+ripple+54*grain:128+103*(rnd()-.5);
        data.data[i+2]=252;data.data[i+3]=255
       }
      }
      c.putImageData(data,0,0)
    });
    surface=new T.CanvasTexture(micro);surface.wrapT=T.RepeatWrapping;
    surface.anisotropy=2
  }
  return new T.MeshStandardMaterial({map:tex,color:wet?0xaebaca:0xffefdc,
    roughness:wet?.54:.86,metalness:wet?.18:.015,envMapIntensity:wet?1.02:.2,
    ...(wet?{roughnessMap:surface}:null),
    ...(g.a4Sim?{normalMap:surface,normalScale:new T.Vector2(wet?.093:.14,wet?.042:.13)}:null)})
 }
 // A pair of low beams fits in a single draw. Match the road's exact
 // two-metre grid so an uphill section cannot cut through the light.
 // Each beam is clipped against the shoulder before UV interpolation.
 function lowBeams(T,g,scene){
  if(!g.night&&!prefs.rain&&!g.tunnel56)return null;
  const steps=24,geo=new T.BufferGeometry(),index=[];
  function attr(size){return new T.BufferAttribute(new Float32Array((steps+1)*4*size),size).setUsage(T.DynamicDrawUsage)}
  const position=attr(3),uv=attr(2),rgba=attr(4);
  for(let i=0;i<steps*4;i+=2)index.push(i,i+1,i+4,i+4,i+1,i+5);
  geo.setAttribute('position',position);geo.setAttribute('uv',uv);geo.setAttribute('color',rgba);geo.setIndex(index);
  const image=makeTile(80,160,(c,w,h)=>{
    const px=c.createImageData(w,h),data=px.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=(i+.5)/w*2-1,d=46*(1-(j+.5)/h),k=(j*w+i)*4;
      // A slightly longer throw on the left verge for left-hand traffic.
      const cutoff=clamp((39-d-5*x)/9,0,1),rise=clamp((d-2.7)/3.2,0,1);
      const falloff=Math.exp(-4.9*x*x)*Math.max(0,1-d/52);
      data[k]=215;data[k+1]=235;data[k+2]=255;data[k+3]=Math.round(255*rise*cutoff*falloff)
    }
    c.putImageData(px,0,0)
  });
  const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map,vertexColors:true,opacity:g.night?.158:.066,
   toneMapped:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  const mesh=new T.Mesh(geo,material);mesh.name='Road low beams';mesh.frustumCulled=false;scene.add(mesh);
  return (g,pos,aim,left,right)=>{
    const cover=g.tunnel56||0;
    mesh.visible=!!(g.night||prefs.rain||cover);
    if(!mesh.visible)return;
    material.opacity=(g.night?.158:prefs.rain?.066:0)*(1-cover)+.285*cover;
    const start=Math.floor(g.dist/2)*2,half=(g.car?.width||1.8)*.345;
    for(let i=0;i<=steps;i++){
      const z=start+i*2,p=pos(z),d=Math.max(0,z-g.dist),w=1.13+d*.312;
      for(let side=0;side<2;side++){
        const center=g.x+(side?half:-half)+d*(aim+(side?.006:-.037));
        const x0=clamp(center-w,p.x-g.half,p.x+g.half),x1=clamp(center+w,p.x-g.half,p.x+g.half);
        const k=i*4+side*2,value=side?right:left;
        position.setXYZ(k,x0,p.y+.022,p.z);position.setXYZ(k+1,x1,p.y+.022,p.z);
        uv.setXY(k,clamp(.5+(x0-center)/(2*w),0,1),Math.min(1,d/46));
        uv.setXY(k+1,clamp(.5+(x1-center)/(2*w),0,1),Math.min(1,d/46));
        rgba.setXYZW(k,1,1,1,value);rgba.setXYZW(k+1,1,1,1,value)
      }
    }
    position.needsUpdate=uv.needsUpdate=rgba.needsUpdate=true
  }
 }
 // A single reusable strip mesh projects standing water onto the actual
 // road profile. Gameplay pools take priority over cosmetic verge puddles.
 function standingWater(T,scene){
  const limit=16,steps=14,stride=2*(steps+1),geo=new T.BufferGeometry();
  const point=new T.BufferAttribute(new Float32Array(limit*stride*3),3).setUsage(T.DynamicDrawUsage);
  const normal=new T.BufferAttribute(new Float32Array(limit*stride*3),3),index=[];
  for(let j=0;j<limit;j++)for(let i=0;i<=steps;i++){
   const k=j*stride+i*2;
   if(i<steps)index.push(k,k+1,k+2,k+2,k+1,k+3);
   for(let q=k;q<=k+1;q++)normal.setXYZ(q,.026*Math.sin(q*17),1,.037*Math.cos(q*2.41))
  }
  geo.setAttribute('position',point);geo.setAttribute('normal',normal);geo.setIndex(index);
  const water=new T.MeshStandardMaterial({color:0x7796ab,metalness:.44,roughness:.115,
   envMapIntensity:1.65,transparent:true,opacity:.73,depthWrite:false});
  const mesh=new T.Mesh(geo,water);mesh.name='Standing water';mesh.frustumCulled=false;
  // Draw before tyre shadows, headlight reflections and spray.
  mesh.renderOrder=-1;scene.add(mesh);
  let count=0;
  function patch(g,pos,z,x,width,length){
   if(count===limit)return;
   for(let j=0;j<=steps;j++){
    const t=j/steps-.5,p=pos(z+length*t);
    const half=width*.5*Math.sqrt(Math.max(0,1-4*t*t));
    const k=stride*count+j*2;
    const a=x-half*(.88+.12*Math.sin(z+j*1.57)),b=x+half*(.86+.14*Math.cos(z+j*2.15));
    point.setXYZ(k,p.x+Math.max(-g.half+.03,a),p.y+.016,p.z);
    point.setXYZ(k+1,p.x+Math.min(g.half-.03,b),p.y+.016,p.z)
   }
   count++
  }
  return (g,pos,far)=>{
   count=0;
   if(prefs.rain||g.wetness>.25){
    const near=g.dist-(g.photo?.gl?112:14),end=g.dist+Math.min(far,98);
    for(const zone of g.streetZones||[])if(zone.kind==='water'&&zone.end>=near&&zone.start<end)
     patch(g,pos,zone.z,zone.x,2.8,zone.end-zone.start);
    // Keep the pools anchored to road metres even during pause and rewind.
    for(let n=Math.floor(near/19);n*19<end;n++){
     const x=(n%2?1:-1)*(g.half-.61);
     patch(g,pos,n*19+Math.sin(n)*3,x,.78+.32*Math.sin(n*7),4.9+2*Math.cos(n*11))
    }
   }
   mesh.visible=count>0;geo.setDrawRange(0,count*steps*6);
   if(count)point.needsUpdate=true
  }
 }
 // Ramps are spaced farther apart than the entire render window. Rebase a
 // single indexed mesh against the live bend and animate no static artwork.
 function launchDeck(T,g,scene){
   const ramps=g.rushRide?.ramps;
   if(!ramps?.length)return;
   const count=ramps[0].panels.length,geometry=new T.BufferGeometry(),index=[];
   const xyz=new T.BufferAttribute(new Float32Array(count*12),3).setUsage(T.DynamicDrawUsage);
   const colors=new T.BufferAttribute(new Float32Array(count*12),3),tint=new T.Color();
   ramps[0].panels.forEach((face,i)=>{
     const j=i*4;
     index.push(j,j+1,j+2,j+2,j+1,j+3);
     tint.setHex(face.color);
     for(let k=j;k<j+4;k++)colors.setXYZ(k,tint.r,tint.g,tint.b)
   });
   geometry.setAttribute('position',xyz);geometry.setAttribute('color',colors);geometry.setIndex(index);
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
   const mesh=new T.Mesh(geometry,mat);mesh.frustumCulled=false;mesh.name='Jump ramp';scene.add(mesh);
   return (g,pos,far)=>{
     const ramp=ramps.find(r=>r.z>g.dist-(g.photo?.gl?116:22)&&r.z<g.dist+far);
     mesh.visible=!!ramp;if(!ramp)return;
     for(let i=0;i<count;i++){
       const f=ramp.panels[i],a=pos(f.a,f.x,f.y),b=pos(f.b,f.X,f.Y),h=f.w*.5,k=i*4;
       xyz.setXYZ(k,a.x-h,a.y,a.z);xyz.setXYZ(k+1,a.x+h,a.y-(f.wall?f.y:0),a.z);
       xyz.setXYZ(k+2,b.x-h,b.y,b.z);xyz.setXYZ(k+3,b.x+h,b.y-(f.wall?f.Y:0),b.z)
     }
     xyz.needsUpdate=true
   }
 }
 // Conform the tunnel to the points where the cut reaches full depth.
 // Open ramps remain visible, with a gradual exposure and beam transition.
 const tunnelLength=f=>Math.min(36,Math.max(4,(f.to-f.from)*.103));
 function cover(g){
   for(const f of g.path?.features||[]){
     if(f.kind!=='underpass')continue;
     const distance=Math.abs(g.dist-f.mid)-tunnelLength(f);
     if(distance>=11)continue;
     g.tunnelOrigin56=f.mid;
     const x=Math.min(1,(11-distance)/15);
     return x*x*(3-2*x)
   }
   return 0
 }
 function build(T,g,scene){
  const R=g.half,n=160,span=2;
  const road=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array((n+1)*4),2).setUsage(T.DynamicDrawUsage),idx=[];
  for(let i=0;i<n;i++){const j=i*2;idx.push(j,j+1,j+2,j+2,j+1,j+3)}
  road.setAttribute('position',xyz);road.setAttribute('uv',uv);road.setIndex(idx);
  const normal=new T.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(T.DynamicDrawUsage);
  road.setAttribute('normal',normal);
  const slab=new T.Mesh(road,asphalt(T,g));slab.frustumCulled=false;slab.receiveShadow=true;scene.add(slab);
  const finishRoad=roadFinish(T,slab,g);
  // Pack all guardrails, median reflectors, bridge stays, supports and
  // underpasses into two batches. No per-segment scene graph churn.
  const shape=new T.BoxGeometry(),paint=new T.MeshLambertMaterial();
  // Instance-space weathering. A 2 m segment always uses the same paving
  // stones and rain channels after an origin rebase, rewind or route bend.
  const edgeFilm=new T.Vector4(g.dist,prefs.rain?1:0,g.night?1:0,R);
  paint.customProgramCacheKey=()=> 'metro-cut-stone-v1';
  paint.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{hrSeal:{value:atlas},hrStreet:{value:edgeFilm}});
    const channel='varying vec4 hrFace; varying vec3 hrAxes; uniform vec4 hrStreet;\n';
    shader.vertexShader=channel+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 vertex=instanceMatrix*vec4(position,1.);
      vec3 metres=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      float z=hrStreet.x-(modelMatrix*vertex).z;
      hrFace=vec4(metres.x,metres.y,z,length(instanceMatrix[0].xyz));
      hrAxes=abs(normal);`);
    shader.fragmentShader=channel+'uniform sampler2D hrSeal;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 metre=hrAxes.y>.5?hrFace.xz:hrAxes.x>.5?hrFace.zy:hrFace.xy;
      vec4 gravel=texture2D(hrSeal,metre*vec2(.24,.25));
      vec4 coarse=texture2D(hrSeal,metre*vec2(.091,.125));
      float wetStone=hrStreet.y;
      float weathering=(gravel.r-.5)*.52+(gravel.g-.5)*.4+(coarse.g-.5)*.43-.38*gravel.b;
      vec3 patina=vec3(.91+weathering);
      if(hrAxes.y>.5&&hrFace.w>3.4){
        // Staggered tile bonds with recessed, filtered grout. Keep broad
        // planted verges and the overhead deck separate from the walkway.
        float footpath=1.-step(.04,abs(hrFace.w-3.5));
        vec2 tile=metre*vec2(2.,3.);
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 d=.5-abs(fract(tile)-.5),fw=max(vec2(.001),fwidth(metre)*vec2(2.,3.));
        vec2 gap=1.-smoothstep(vec2(.003),vec2(.026)+fw*.54,d);
        float gaps=max(gap.x,gap.y)*(1.-smoothstep(.13,.52,max(fw.x,fw.y)));
        float stone=fract(sin(dot(floor(tile),vec2(63.49,34.741)))*551.871);
        float rolloff=smoothstep(1.32,1.76,abs(hrFace.x));
        float shade=texture2D(hrSeal,vec2(.22+hrFace.x*.065,hrFace.z/120.)).a;
        float bond=(.85+.22*stone-.5*gaps-.15*rolloff);
        patina*=mix(.92,mix(bond,1.,smoothstep(.35,1.,fw.x+fw.y)),footpath);
        patina*=1.-(.32-.18*hrStreet.z)*shade;
        patina*=mix(vec3(1.),vec3(.64,.73,.8)+vec3(.33,.37,.4)*smoothstep(.46,.82,coarse.g+.36*(gravel.g-.5)),wetStone);
        if(hrFace.w>35.)patina*=.72;
      }else if(hrAxes.y<.5){
        vec4 wash=texture2D(hrSeal,metre*vec2(.89,.065));
        float soot=smoothstep(.46,.83,wash.g+gravel.g*.15);
        float line=1.-smoothstep(.002,.023+fwidth(metre.y),abs(fract(metre.y*1.85)-.5));
        patina*=1.-.3*soot-.18*line;
        patina*=mix(vec3(1.),vec3(.85,.89,.97),wetStone);
      }
      diffuseColor.rgb*=clamp(patina,vec3(.26),vec3(1.34));`);
  };
  function batch(count,cast){
    const mesh=new T.InstancedMesh(shape,paint,count);mesh.frustumCulled=false;
    mesh.castShadow=cast;mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count=0;scene.add(mesh);return mesh
  }
  const roadEdge=batch(1990,false),bridge=batch(880,true);
  const staticMeshes=[slab,roadEdge,bridge];
  for(const m of staticMeshes)m.matrixAutoUpdate=false;
  let anchor;
  const swatches=new Map();
  function coat(color){
    let c=swatches.get(color);
    if(!c){
      c=new T.Color().setHex(color);
      if(color===0xffe8ab||color===0xffefbf)c.multiplyScalar(g.night?3.6:prefs.rain?1.85:1.18);
      if(color===0xffd385||color===0xc3efff)c.multiplyScalar(g.night?7:4);
      swatches.set(color,c)
    }
    return c
  }
  const dummy=new T.Object3D(),from=new T.Vector3(),to=new T.Vector3(),axis=new T.Vector3(0,0,1);
  function beam(batch,a,b,x,h,y,color,X=x,Y=y){
    if(batch.count>=batch.instanceMatrix.count)return;
    from.set(a.x+x,a.y+y,a.z);to.set(b.x+X,b.y+Y,b.z);
    dummy.position.lerpVectors(from,to,.5);to.sub(from);
    const length=to.length();if(length<.0001)return;
    if(X===x&&Y===y&&Math.abs(to.z)>.0001){
      // Keep each cross section horizontal. Rotating a wide box from +Z
      // to nearly -Z rolled entire verges and viaducts through the lane.
      const sign=to.z<0?-1:1;
      dummy.matrix.set(h[0],0,sign*to.x,dummy.position.x,
        0,h[1],sign*to.y,dummy.position.y,0,0,sign*to.z,dummy.position.z,0,0,0,1)
    }else{
      dummy.quaternion.setFromUnitVectors(axis,to.multiplyScalar(1/length));
      dummy.scale.set(h[0],h[1],length+.015);dummy.updateMatrix()
    }
    batch.setMatrixAt(batch.count,dummy.matrix);batch.setColorAt(batch.count++,coat(color))
  }
  function block(batch,a,x,y,z,w,h,depth,color){
    if(batch.count>=batch.instanceMatrix.count)return;
    dummy.matrix.set(w,0,0,a.x+x,0,h,0,a.y+y,0,0,depth,a.z+z,0,0,0,1);
    batch.setMatrixAt(batch.count,dummy.matrix);
    batch.setColorAt(batch.count++,coat(color))
  }
  const pools=standingWater(T,scene),jump=launchDeck(T,g,scene);
  let illuminate=lowBeams(T,g,scene);
  const lights=scene.children.filter(light=>light.isDirectionalLight||light.isHemisphereLight)
    .map(light=>({light,base:light.intensity}));
  function update(g,pos,far,aim=0,left=1,right=1){
   g.tunnel56=cover(g);
   finishRoad(g);edgeFilm.x=g.dist;
   for(const {light,base} of lights){
     light.intensity=base*(1-(light.isDirectionalLight?.84:.22)*g.tunnel56)
   }
   if(!illuminate&&g.tunnel56)illuminate=lowBeams(T,g,scene);
   illuminate?.(g,pos,aim,left,right);pools(g,pos,far);jump?.(g,pos,far);
   const current=pos.basis,photo=!!g.photo?.gl,cell=Math.floor(g.dist/8)*8;
   // Reuse one 8 m window. At 100 km/h this is about 17 display frames
   // per road upload. Dynamic beams, puddles and launch geometry stay live.
   if(anchor&&current&&cell===anchor.cell&&far===anchor.far&&photo===anchor.photo&&
      g.path===anchor.path&&g.streetZones===anchor.zones&&g.streetZones?.length===anchor.zoneCount&&
      g.works===anchor.works&&g.works?.length===anchor.workCount){
    const {d,dir,slope,X,Y}=current,dz=d-anchor.d;
    const dx=anchor.X-X+dir*dz,dy=anchor.Y-Y+slope*dz;
    for(const mesh of staticMeshes){
      mesh.matrix.set(1,0,dir-anchor.dir,dx,0,1,slope-anchor.slope,dy,0,0,1,dz,0,0,0,1);
      mesh.matrixWorldNeedsUpdate=true
    }
    return
   }
   anchor=current?{...current,cell,far,photo,path:g.path,zones:g.streetZones,zoneCount:g.streetZones?.length,
    works:g.works,workCount:g.works?.length}:null;
   for(const m of staticMeshes){m.matrix.identity();m.matrixWorldNeedsUpdate=true}
   roadEdge.count=bridge.count=0;
   const start=cell-(photo?116:22),endView=cell+far+8,steps=Math.min(n,Math.ceil((endView-start)/span));
   const features=g.path.features.filter(f=>f.to>start-12&&f.from<endView);
   let a;
   for(let i=0;i<=steps;i++){
     const z=start+i*span,b=pos(z);
     xyz.setXYZ(2*i,b.x-R,b.y,b.z);xyz.setXYZ(2*i+1,b.x+R,b.y,b.z);
     const v=(z-start+(start%12))/12;
     uv.setXY(2*i,0,v);uv.setXY(2*i+1,1,v);
     if(!a){a=b;continue}
     const seq=Math.floor(z/span),low=a.elev<.3,street=(g.route.urban||g.route.theme==='local')&&low;
     const cut=a.elev<-.05,hosur=typeof onHosur==='function'&&onHosur(g,z);
     const zone=themeAt(g,Math.max(0,z));
     const groundA={x:a.x,y:a.y-a.elev,z:a.z},groundB={x:b.x,y:b.y-b.elev,z:b.z};
     if(!street&&seq%6===0&&Math.abs(z-g.dist)<58){
       for(let j=1;j<g.route.lanes;j++){
         const x=3.65*(j-g.route.lanes/2);
         block(roadEdge,b,x,.013,0,.14,.033,.15,0x322d27);
         block(roadEdge,b,x,.031,.046,.11,.028,.062,0xffefbf)
       }
     }
     const bengal=street&&g.route.city==='Kolkata';
     const barrier=bengal?(seq&1?0x2477b5:0xebece5):seq&1?0x3a3938:hosur||street?0xd3cbc2:0xe1aa47;
     for(const side of [-1,1]){
       const water=zone==='lake'&&side<0;
       // Split terrain around a sunken carriageway, leaving the cut open.
       beam(roadEdge,groundA,groundB,side*(R+35.2),[70.4,.18],water?-.94:-.16,
        water?0x567e98:street?0x998a73:zone==='country'?0x778451:0x797963);
       if(hosur&&side>0){
         beam(roadEdge,a,b,R+4.35,[8.4,.14],-.06,0x555862);
         if(seq%4<2)beam(roadEdge,a,b,R+4.4,[.09,.026],.021,0xe7e7d8);
         beam(roadEdge,a,b,R+.22,[.44,.92],.4,seq%2?0x8c8984:0x9d9791);
         beam(roadEdge,a,b,R+8.55,[.35,.26],.1,barrier)
       }else if(street||hosur&&side<0){
         beam(roadEdge,a,b,side*(R+1.76),[3.5,.19],.035,hosur?0xa59479:0xa58876);
         beam(roadEdge,a,b,side*(R+.073),[.22,.23],.067,barrier);
         if(Math.abs(z-g.dist)<38){
          beam(roadEdge,a,b,side*(R+1.06),[.31,.018],.133,0xd2ac62);
          block(roadEdge,a,side*(R+1.84),.134,0,3.28,.013,.027,0x726658);
          if(seq%7===0){
           const x=side*(R+.52);
           block(roadEdge,a,x,.139,0,.54,.017,.77,0x383635);
           for(let j=-2;j<=2;j++)block(roadEdge,a,x,.151,j*.136,.51,.015,.043,0x8a8983)
          }
         }
         if(hosur){
          beam(roadEdge,a,b,side*(R+3.2),[.18,2.2],1.12,0x80aacf);
          beam(roadEdge,a,b,side*(R+3.2),[.21,.14],2.22,0xe7e6df)
         }
       }else if(cut){
         const h=1-Math.min(a.elev,b.elev);
         beam(roadEdge,a,b,side*(R+.18),[.37,h],h/2-.08,seq%5?0x998f84:0x948676);
         beam(roadEdge,a,b,side*R,[.04,.24],.69,barrier)
       }else if((zone==='country'||zone==='airport')&&low){
         beam(roadEdge,a,b,side*(R+.27),[.14,.31],.59,0x9c9fa0);
         if(!(seq%2))block(roadEdge,a,side*(R+.29),.31,0,.12,.68,.17,0x71777e)
       }else{
         const h=low?.72:.93;
         const concrete=seq%3?0xaea696:0xb0a99f;
         beam(roadEdge,a,b,side*(R+.156),[.34,h+.12],h*.5-.085,barrier);
         beam(roadEdge,a,b,side*(R+.15),[.38,.076],h,concrete);
         if(Math.abs(z-g.dist)<80){
           beam(roadEdge,a,b,side*(R+.145),[.38,.123],.049,0x756e63);
           beam(roadEdge,a,b,side*(R+.15),[.37,.04],h-.06,0x685f52);
           block(roadEdge,a,side*(R-.018),h*.53,0,.014,h-.12,.018,0x565148)
         }
         if(seq%4===0){
          block(roadEdge,a,side*(R-.06),h-.13,0,.095,.098,.124,0xffe8ab);
          if(Math.abs(z-g.dist)<48){
            block(roadEdge,a,side*(R+.145),h+.085,0,.118,.142,.085,0x343a3f);
            block(roadEdge,a,side*(R+.143),h+.102,.049,.103,.075,.021,0xffd385)
          }
         }
       }
     }
     if(!low){
      beam(roadEdge,a,b,0,[2*R+.76,.74],-.41,0x908d85);
      if(seq%10===0)block(roadEdge,a,0,-a.elev/2,0,1.66,a.elev,2.3,0x847e73)
     }
     const deck=features.some(f=>f.kind==='double'&&z>f.from&&z<f.to);
     const metro=zone==='tech'&&!g.route.urban&&g.route.id!=='bridge'&&z%740<390;
     if(deck||metro){
       const x=deck?0:R+3.45,y=deck?7.35:10.5,w=deck?R*2+.6:5.5;
       beam(bridge,a,b,x,[w,1.14],y,0x918e89);
       beam(bridge,a,b,x,[w+.6,.5],y+.73,0xc4bfb6);
       if(Math.abs(z-g.dist)<55){
        for(const sign of [-1,1]){
         beam(bridge,a,b,x+sign*w*.29,[.56,.43],y-.75,0x776d66);
         beam(bridge,a,b,x+sign*(w*.5+.055),[.14,.16],y-.18,0xb3aba2)
        }
        if(seq%14===0)block(bridge,a,x,y-1.05,0,w-.26,.31,1.53,0xafa699)
       }
       if(seq%14===0){
         const s=deck?[-1,1]:[1];
         for(const sign of s){
           const sx=deck?sign*(R+.7):x;
           if(typeof cityScape!=='undefined'&&cityScape.pier)cityScape.pier(block,bridge,a,sx,y,g.route.city);
           else block(bridge,a,sx,(y-1-a.elev)*.5,0,1.25,y+a.elev,1.6,0x96928b)
         }
       }
     }
     if(g.works?.some(w=>z>w.start&&z<w.end))
       beam(roadEdge,a,b,0,[2*R,.024],.005,seq%3?0xa58565:0x92785c);
     a=b
   }
   for(const stop of g.streetZones||[]){
    if(stop.kind!=='school'||stop.z<start-2||stop.z>endView)continue;
    const begin=pos(stop.z-1.8),end=pos(stop.z+1.8);
    for(let x=-R+.79;x<R-.52;x+=.86)
      beam(roadEdge,begin,end,x,[.44,.012],.025,0xe7e5d9);
    block(roadEdge,pos(stop.z-3.5),0,.021,0,2*R-1,.018,.33,0xeee9d8)
   }
   // Both vertices in a cross section share a normal. Tangents across
   // the width are horizontal, so a central height difference is exact
   // for the strip and avoids a full indexed triangle pass over spare rows.
   for(let i=0;i<=steps;i++){
     const l=Math.max(0,i-1),r=Math.min(steps,i+1);
     const slope=(xyz.getY(r*2)-xyz.getY(l*2))/((r-l)*span);
     const ny=1/Math.sqrt(1+slope*slope),nz=ny*slope;
     normal.setXYZ(2*i,0,ny,nz);normal.setXYZ(2*i+1,0,ny,nz)
   }
   road.setDrawRange(0,steps*6);xyz.needsUpdate=uv.needsUpdate=normal.needsUpdate=true;
   for(const f of features){
    const p=pos(f.mid);
    if(f.kind==='bridge'){
     const H=29;
     for(const sign of [-1,1]){
       const base=sign*(R+.98),head=sign*(R+.32);
       beam(bridge,p,p,base,[1.04,1.1],-.74,0xd9d4c9,head,H);
       for(let j=-9;j<=9;j++){
         if(!j)continue;
         const at=pos(f.mid+f.span*j/9),rise=H-.64*Math.abs(j);
         block(bridge,at,base,.68,0,.66,1.4,.72,0xa8a39a);
         beam(bridge,at,p,base,[.088,.088],1.34,0xf7e3c4,head,rise)
       }
     }
     for(const y of [12,H-1])block(bridge,p,0,y,0,R*2+1.38,1.1,1.21,0xd1cbc3)
    }else if(f.kind==='underpass'){
     // Sheared slabs follow the sampled road even on a curve. Bands,
     // reflectors and luminaires use the same bridge instance buffer.
     const half=tunnelLength(f),opening=5.54,units=Math.ceil(half/4);
     const from=f.mid-half,to=f.mid+half;
     for(let k=-units;k<units;k++){
       const z=Math.max(from,f.mid+k*4),end=Math.min(to,f.mid+(k+1)*4);
       if(z>endView+4||end<start-4)continue;
       const a=pos(z),b=pos(end);
       beam(bridge,a,b,0,[2*R+1.42,.54],opening+.27,0x484e59);
       for(const s of [-1,1]){
         beam(bridge,a,b,s*(R+.24),[.46,opening],opening*.5,0x788189);
         beam(bridge,a,b,s*(R-.028),[.08,.29],1.265,k%2?0x164555:0x25738a);
         if(k%2===0){
           block(bridge,a,s*R*.58,opening-.065,0,.27,.12,1.97,0xc3efff);
           block(bridge,a,s*(R-.09),.52,0,.07,.18,.35,0xffd385);
           block(bridge,a,s*(R-.06),3.47,0,.14,3.91,.23,0x47515c)
         }
       }
       if(k%2===0)block(bridge,a,0,opening-.038,0,R*2,.067,.26,0x8f9ca6)
     }
     for(const z of [from,to]){
       const lip=pos(z);
       block(bridge,lip,0,opening+.44,0,R*2+2.26,1.02,.66,0x999280);
       block(bridge,lip,0,opening-.044,0,R*2+.19,.125,.79,0xffd385);
       for(const s of [-1,1])block(bridge,lip,s*(R+.44),opening*.5,0,.88,opening,.72,0x887d6b)
     }
    }else if(['crossing','interchange'].includes(f.kind)){
     block(bridge,p,0,6.67,-2.7,2*R+49,1.58,9,0x8c8882);
     for(const sign of [-1,1])block(bridge,p,sign*(R+2.1),2.9,-2.1,1.5,6.33,2.1,0x9c9991)
    }
   }
   const end=g.route.length;
   if(end<endView)for(let j=0;j<2;j++)for(let i=0;i<22;i++)
     block(roadEdge,pos(end-j*.52),-R+(i+.5)*R/11,.024,0,R/11,.031,.53,(i+j)%2?0xffffff:0x14171d);
   for(const b of [roadEdge,bridge]){
     if(!b.count)continue;
     // A bridge may use only a dozen instances from a much larger pool.
     for(const attrib of [b.instanceMatrix,b.instanceColor]){
       attrib.clearUpdateRanges();attrib.addUpdateRange(0,b.count*attrib.itemSize);attrib.needsUpdate=true
     }
   }
  }
  return {update,glass:wetGlass(T,slab,roadEdge,scene)}
 }
 return {local,build,cover}
})();

;
/* webgl.js */
'use strict';
// A chase boom that follows the road roughly half a second ahead. Sample
// the same path as the road mesh so a paused or replayed pose frames identically.
// Camera offsets are in metres. The road basis takes a gradient, not degrees.
const routeChase61=(()=>{
 const still={look:0,sway:0,rise:0,pull:0};
 function follow(g,cabin,feel,portrait,surge){
   if(!feel.gain||g.roam||g.photo||cabin||!(g.v>0))return still;
   const rolling=clamp(g.v/55,0,1),fast=clamp((g.v-32)/158,0,1);
   const load=clamp((g.feel?.load??g.longG)||0,-1,1)*rolling;
   const track=g.path,at=Math.floor(g.dist),span=13+fast*19;
   let arc=0;
   if(track?.x&&track.heading&&at>=0&&at+span+2<track.x.length){
     const ahead=g.dist+span,k=Math.floor(ahead);
     const end=track.x[k]+(track.x[k+1]-track.x[k])*(ahead-k);
     const here=track.x[at]+(track.x[at+1]-track.x[at])*(g.dist-at);
     arc=clamp((end-here)/span-track.heading[at],-.105,.105)
   }
   // Use actual side velocity rather than raw stick direction. A correction
   // eases the view back as the tyres grip, without a snap on stick release.
   const side=clamp((g.vx||0)/6,-1,1),lean=clamp((g.bodyRoll||0)/.044,-1,1);
   const look=rolling*clamp(arc*(portrait?.59:.47)+side*.016+lean*.009,-.073,.073);
   const sway=rolling*(portrait?.74:1)*(lean*.105+side*.055);
   // The boom lifts on deceleration to reveal the gap to the next car.
   // A fast cruise lowers it slightly, and a burst pulls it further back.
   const rise=-.12*fast-.12*load;
   const pull=(portrait?.8:1)*(.20*fast+.29*surge*rolling+.14*load);
   return {look,sway,rise,pull}
 }
 function frame(x,target,limit){
   // Damp only the outer part of the swing on a narrow screen. The near
   // bumper cannot follow the lagging camera off screen in opposite lock.
   const delta=x-target,d=Math.abs(delta),edge=limit*.7;
   if(d<=edge)return x;
   const span=limit-edge;
   return target+Math.sign(delta)*(edge+span*Math.tanh((d-edge)/span))
 }
 return {follow,frame}
})();
// Keep the world light anchored when the camera rotates with the road.
// Calculate the daylight arc once per scene so a paused drive stays still.
function daylight69(g,day,wet,hour,scene,sun,rim,ao,underbody,driver){
 const minutes=value=>{
   const t=/T([01]\d|2[0-3]):([0-5]\d)/.exec(value);
   return t?Number(t[1])+Number(t[2])/60:null
 };
 const night=g.night,weather=g.cityWeather;
 const rise=minutes(weather?.sunrise)??6,set=minutes(weather?.sunset)??18;
 const clock=hour??(day?11:17.6);
 const arc=night?.31:Math.max(.035,Math.min(.965,(clock-rise)/Math.max(1,set-rise)));
 const altitude=night?.65:Math.sin(Math.PI*arc);
 const azimuth=Math.PI*(arc-.5)*.91+(g.route.reverse?Math.PI:0);
 const radius=night?31:42-altitude*21;
 const baseSun=sun.intensity,baseRim=rim.intensity;
 const exposure=driver.toneMappingExposure,probe=scene.environmentIntensity;
 const warm=sun.color.clone().setHex(0xffad6a),baseColor=sun.color.clone();
 return function light(dir,foggy){
   const shade=Math.max(foggy?.93:wet?.74:0,Math.min(1,Math.max(0,(g.cityWeather?.cloud||0)/100)));
   const cover=g.tunnel56||0,angle=azimuth-dir;
   const x=Math.sin(angle),z=Math.cos(angle);
   sun.position.set(-radius*x,14+altitude*31,-14-radius*z);
   rim.position.set(17*x,5,13*z);
   sun.color.copy(baseColor).lerp(warm,night?0:(1-altitude)*.61*(1-shade));
   sun.intensity=baseSun*(1-cover*.84)*(1-shade*(wet?.19:.44));
   rim.intensity=baseRim*(1-cover*.84)*(1+shade*.25);
   // Keep tyre contact even with cast shadows off on lower power devices.
   const strength=(1-shade*.64)*(1-cover*.79);
   sun.shadow.intensity=(night?.49:.91)*strength;
   sun.shadow.radius=1.1+shade*2.4+(1-altitude)*.78;
   underbody.opacity=.78+.2*strength;ao.opacity=.68+.27*strength;
   scene.environmentIntensity=probe*(1-.22*shade)*(1-.34*cover);
   driver.toneMappingExposure=exposure*(1+.06*shade+.12*cover);
 }
}
// This renderer consumes the same road, traffic and timing objects as the
// simulation. A lost GPU context never interrupts a race or resets a trip.
const roadWorld=(()=>{
 let driver,skyCanvas,canvas,active,blocked=false;
 const clear=(scene)=>{
   const cache=new Set();
   function free(x){if(x?.dispose&&!cache.has(x)){cache.add(x);x.dispose()}}
   scene.traverse(m=>{
    free(m.geometry);
    for(const mat of [m.material].flat())if(mat){
      for(const tex of Object.values(mat))if(tex?.isTexture)free(tex);
      free(mat)
    }
    free(m.shadow);if(m.isInstancedMesh)free(m)
   });
   free(scene.environment);
   scene.clear()
 };
 function release(){
   if(active){
     active.dispose?.();clear(active.scene);cityScape.clear();driver.renderLists?.dispose();active=null
   }
   if(canvas){canvas.hidden=true;skyCanvas.hidden=true;world.style.background=''}
 }
 function fallback(g,e){
   if(e)console.warn('WebGL 2 unavailable. Using Classic 3D.',e);
   blocked=true;
   try{release()}catch{}
   if(canvas)canvas.hidden=true;
   world.style.background='';world.dataset.renderer='classic';world.setAttribute?.('aria-label','Highway racing game · Classic 3D');
   if(g){g.repaint=true;g.classic=true}
   return false
 }
 function device(T){
   if(driver)return driver;
   canvas=document.getElementById('track3d');
   skyCanvas=document.getElementById('horizon3d');
   const mobile=window.matchMedia?.('(pointer: coarse)').matches;
   const config={antialias:!mobile,powerPreference:'high-performance',alpha:true,stencil:false};
   const context=canvas.getContext('webgl2',config);
   if(!context)return null;
   canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault();fallback(g);
     if(g&&mode!=='home')drawClassic(g)
   });
   canvas.addEventListener('webglcontextrestored',()=>{
     blocked=false;driver?.dispose();driver=null;
     if(g)g.repaint=true
   });
   driver=new T.WebGLRenderer({...config,context,canvas});
   driver.setClearColor(0,0);driver.shadowMap.type=T.PCFShadowMap;
   driver.debug.onShaderError=()=>{throw new Error('Shader link failed')};
   return driver
 }
 function probe(T,g,day){
   // A continuous strip of sky, street, facades and tarmac. Dark gaps between
   // buildings are important for reading changes in curvature in a clear coat.
   const night=g.night,wet=prefs.rain,random=generator(52+g.route.i);
   const tile=makeTile(1024,512,(c,w,h)=>{
     const sky=night?['#111733','#213357','#95a8cb']:wet?['#647182','#acbbca','#eef6ff']:day?['#477bb6','#bad5e8','#faf8f4']:['#434366','#cf9b91','#fff4db'];
     c.fillStyle=ramp(c,0,0,0,h*.48,sky);c.fillRect(0,0,w,h);
     if(g.sky?.naturalWidth){
       c.globalAlpha=night?.37:wet?.35:.68;
       for(let i=0;i<2;i++){
         c.drawImage(g.sky,0,0,g.sky.naturalWidth,g.sky.naturalHeight*.78,0,12,512,252);
         c.translate(w,0);c.scale(-1,1)
       }
       c.globalAlpha=1
     }
     const road=night?['#131724','#393746','#0d1119']:wet?['#374457','#66707b','#222832']:['#656768','#373738','#222223'];
     c.fillStyle=ramp(c,0,245,0,h,road);c.fillRect(0,245,w,267);
     for(let x=0;x<w;){
       const width=13+Math.floor(random()*81),y=123+Math.floor(random()*112);
       const dark=random()<.45;
       c.fillStyle=night?'#101320':dark?'#1b262d':'#494f51';
       c.fillRect(x,y,width,265-y);
       c.fillStyle=night?'#26273a':dark?'#32414b':'#9ab4c8';
       for(let j=y+3;j<248;j+=9){
         c.fillRect(x+1,j,width*.82,6);
         if(night||random()>.7){
           c.fillStyle=random()<.53?'#ffda94':'#e7f6ff';
           c.fillRect(x+1+random()*width*.5,j,width*.25,3);
           c.fillStyle=night?'#292c40':dark?'#415560':'#a2b5c4'
         }
       }
       c.fillStyle=night?'#565d77':'#d0d5d3';c.fillRect(x+1,y,2,250-y);
       c.fillStyle='#161a22';c.fillRect(x,243,width,14);
       x+=width+3+Math.floor(random()*59)
     }
     for(let i=0;i<9;i++){
       const x=i*113+13,y=148+Math.sin(i*8)*45;
       c.fillStyle=night?'#ffeed1':'#fffdf5';
       c.fillRect(x,y,i%2?28:10,night?5:2);c.fillRect(x,258,4,3)
     }
     // Bake the highlights once into the car's environment map. Tall
     // streaks sweep along the doors and thin strips trace the roofline.
     for(let i=0;i<8;i++){
       const x=49+i*128+random()*18,y=127+random()*81;
       const tint=night?(i%2?'#ffc071':'#80dcff'):wet?'#bed8ea':day?'#f5fcff':'#ffb365';
       c.fillStyle=ramp(c,0,y,0,248,[tint+'00',tint+'bc',tint+'40']);
       c.fillRect(x,y,5,248-y);c.fillRect(x+8,y,1.5,248-y);
       c.fillStyle=tint;c.fillRect(x-4,y+7,36,3);
       if(wet||night){
        c.fillStyle=ramp(c,0,263,0,351,[tint+(wet?'80':'38'),tint+'00']);
        c.fillRect(x-4,263,12,88)
       }
     }
   });
   const t=new T.CanvasTexture(tile);t.colorSpace=T.SRGBColorSpace;
   t.mapping=T.EquirectangularReflectionMapping;return t
 }
 function init(T,g,day,quality){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,W/H,.14,355);
  const look=prefs.carLook||'original',detail=look==='detail',old=typeof originalGarage!=='undefined';
  const garage={player:look==='legacy'&&old?originalGarage.player:rushCar,
    traffic:detail||!old?roadCars3D:originalGarage.traffic};
  const artReady=look==='original'&&!!g.sprite?.naturalWidth;
  active={scene,look,artReady,path:g.path,car:g.car,day,night:g.night,wet:prefs.rain,blocks:g.blocks,t:g.time};
  const night=g.night,wet=prefs.rain;
  // One response curve across the entire garage. Billboards and lamp
  // faces opt out to preserve legibility and signal colours.
  driver.toneMapping=T.ACESFilmicToneMapping;
  driver.toneMappingExposure=night?1.12:wet?1.12:day?1.14:1.23;
  scene.environment=probe(T,g,day);scene.environmentIntensity=night?.86:wet?.93:1.03;
  const horizonColor=night?0x172945:wet?0x8799ad:day?0xc7dce5:0xeeb898;
  const density=night?.0108:wet?.012:day?.0081:.0097;
  scene.fog=new T.FogExp2(horizonColor,density);
  function atmosphere(){
   // Live weather may arrive after this scene was built. Keep fog in step
   // with the latest observation, even while the same route is in use.
   const code=g.cityWeather?.code,foggy=code===45||code===48;
   scene.fog.color.setHex(foggy?(night?0x3c5067:0xb3c0cc):horizonColor);
   const local=wet&&typeof rainPocket==='function'?rainPocket(g,true):0;
   scene.fog.density=foggy?.016:wet?density*(.87+.26*local):density;
   return foggy
  }
  scene.add(new T.HemisphereLight(night?0xa9bde2:wet?0xe1efff:day?0xe3f3ff:0xc2ccec,
   night?0x322d42:day||wet?0x99928c:0x805564,night?1.14:wet?1.62:day?1.54:1.31));
  const sun=new T.DirectionalLight(night?0xa8c6ff:day?0xfff2de:0xffb175,night?1.12:wet?1.22:day?2.35:2.22);
  sun.position.set(g.route.reverse?-25:25,night?36:day?41:22,-35);sun.target.position.set(0,0,-14);scene.add(sun,sun.target);
  // Low, cool skylight from the opposite side separates the wheel arches
  // and shoulders from the underside, including on overcast roads.
  const rim=new T.DirectionalLight(night?0xffc183:0xfff1df,night?.42:wet?.49:.82);
  rim.position.set(-16,5,9);scene.add(rim);
  const shadows=quality>0&&!wet;
  driver.shadowMap.enabled=shadows;sun.castShadow=shadows;
  const size=quality>1?1536:768;
  sun.shadow.mapSize.set(size,size);Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-26,top:26,near:.5,far:103});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.043;sun.shadow.bias=-.00025;
  // These illuminate the bodywork of the vehicle ahead. The soft road
  // patches in roadmesh also follow the same left/right damage readings.
  const lamps=[];
  if(!day||wet)for(const side of [-1,1]){
   const lamp=new T.SpotLight(0xe4efff,0,47,.42,.67,1.55);
   lamp.name=side<0?'Left low beam':'Right low beam';
   scene.add(lamp,lamp.target);lamps.push(lamp)
  }
  let reduced=false,litTraffic=0;
  const player=garage.player.build(T,g.car,artReady?g.sprite:null);scene.add(player.root);
  if(!g.publicReel&&typeof driverProfile!=='undefined')driverProfile.model(player.root);
  player.root.userData.carLook=look;player.root.userData.carId=g.car.id;
  const road=g.roam?null:rushRoad.build(T,g,scene);
  const banks=new Map(),pictures=new Map(),tiles=new Map(),tags=[];
  let tick=0;
  const plane=new T.PlaneGeometry(1,1),surface=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  function get(key,create){
    let b=banks.get(key);
    if(!b){b={slots:[],used:0};banks.set(key,b)}
    let obj=b.slots[b.used];
    if(!obj){obj=create();scene.add(obj.root);b.slots.push(obj)}
    b.used++;obj.root.visible=true;return obj
  }
  function tile(key,fn){
    if(!tiles.has(key)){
      if(tiles.size>=28)tiles.delete(tiles.keys().next().value);
      tiles.set(key,fn())
    }
    return tiles.get(key)
  }
  function picture(img){
    if(!pictures.has(img)){
     const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
     const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.32,side:T.DoubleSide});
     pictures.set(img,{mat,tick})
    }
    const v=pictures.get(img);v.tick=tick;return v.mat
  }
  const pin=new T.MeshBasicMaterial({color:0xece8da}),flat=new T.MeshBasicMaterial({color:0x181b1f,opacity:.79,transparent:true,depthWrite:false});
  const ao=new T.MeshBasicMaterial({map:picture(exposure.contact).map,color:0x06070a,transparent:true,opacity:.95,depthWrite:false});
  // One soft-edged footprint shared by the fleet. The broad body shadow
  // gives way to much darker occlusion where each tyre touches the road.
  const footprint=makeTile(128,256,(c,w,h)=>{
    const pixels=c.createImageData(w,h),data=pixels.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=Math.abs((i+.5)/w-.5)*1.72,z=Math.abs((j+.5)/h-.5)*1.36;
      const edge=Math.hypot(Math.max(0,x-.297),Math.max(0,z-.327)*1.7);
      const tyre=((x-.419)/.087)**2+((z-.298)/.070)**2;
      // Narrow, dark squash patch underneath the rubber and a much
      // softer penumbra beneath the rounded overhang of the rear bumper.
      const lip=Math.hypot(Math.max(0,x-.373),Math.max(0,z-.413)*1.85);
      const bite=.23*Math.exp(-65*lip*lip);
      const soft=Math.exp(-7.9*edge*edge)*.49+.44/(1+Math.exp((edge-.148)*26));
      const fade=clamp((.855-x)/.29,0,1)*clamp((.676-z)/.164,0,1);
      data[(j*w+i)*4+3]=Math.round(255*fade*fade*(3-2*fade)*Math.min(.995,soft+bite+1.15*Math.exp(-tyre)))
    }
    c.putImageData(pixels,0,0)
  });
  const underbody=new T.MeshBasicMaterial({map:picture(footprint).map,color:0x020304,transparent:true,opacity:.98,depthWrite:false});
  const hour=prefs.light==='clock'&&typeof gameHour==='function'?gameHour():null;
  const daylight=daylight69(g,day,wet,hour,scene,sun,rim,ao,underbody,driver);
  function mark(p,width,length,mat,rise=.034){
    const m=get('mark',()=>({root:new T.Mesh(surface,mat)})).root;
    m.material=mat;m.position.set(p.x,p.y+rise,p.z);
    m.rotation.set(p.slope,p.yaw,0,'YXZ');m.scale.set(width,1,length)
  }
  function shadowAt(p,width,length){
    if(width>1.25&&length>2.9)mark(p,width*1.72,length*1.36,underbody,.028);
    else mark(p,width*1.73,length*1.43,ao,.03)
  }
  function board(img,p,w,h,angle=0,wall=false){
    if(!img?.width||!img.height)return;
    const mat=picture(img);
    const m=get('panel',()=>({root:new T.Mesh(plane,mat)})).root;
    m.material=mat;m.position.set(p.x,p.y+h/2,p.z);m.rotation.set(0,p.yaw+angle,0);m.scale.set(w,h,1);
    if(wall){
      const body=get('shell',()=>({root:new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x455367}))})).root;
      const thick=Math.min(6,w*.5);
      body.position.copy(m.position);body.rotation.copy(m.rotation);body.translateZ(-.09-thick*.5);
      body.scale.set(w*.98,h*.97,thick);body.castShadow=true
    }
  }
  function overhead(o,p){
   const r=g.half;
   if(o.gate){
     const w=Math.min(9,r*1.72),h=w*.187;
     const sign=tile('gate'+o.gate,()=>signTile(g.route.stops[o.gate],g.route,o.gate));
     const obj=get('portal',()=>{
       const root=new T.Group(),mat=new T.MeshLambertMaterial({color:0x556270}),box=new T.BoxGeometry();
       function bar(x,y,w,h){const m=new T.Mesh(box,mat);m.position.set(x,y,-.18);m.scale.set(w,h,.28);m.castShadow=true;root.add(m)}
       for(const sign of [-1,1])bar(sign*(r+.3),2.96,.21,5.92);
       bar(0,5.91,2*r+.84,.22);return {root}
     }).root;
     obj.position.set(p.x,p.y,p.z);obj.rotation.y=p.yaw;
     board(sign,{...p,y:p.y+5.08},w,h);return
   }
   const type=o.signal?'signal':o.speedCheck?'speed':o.structure.kind;
   const key=type+(o.signal?signalState(g,o.signal).color+g.lights[o.signal].officer:o.limit||'');
   const w=type==='signal'||type==='speed'?r*2+5:type==='toll'?r*2+5:40;
   const h=type==='signal'||type==='speed'?5:10;
   const im=tile(key,()=>makeTile(Math.round(56*w),h*56,(c,width,height)=>{
     const q={u:56,x:width/2,y:height,z:o.z};
     if(o.signal)signalArt(g,o.signal,q,c);
     else if(o.speedCheck)speedCheckArt(g,o,q,c);
     else drawStructure(g,q,o.structure,c)
   }));
   board(im,p,w,h)
  }
  // Hedges share a mesh and material. Submit one group per planting style,
  // clipping each instance against the current camera before queuing it.
  const planting=new Map(),pose=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere();
  const mobile=window.matchMedia?.('(pointer: coarse)').matches;
  const detailDistance=clamp(innerWidth*.049,55,82);
  let skyState;
  function hedge(key,o,b){
   let mesh=planting.get(key);
   if(!mesh){
    const original=cityScape.make(T,o,g);
    mesh=new T.InstancedMesh(original.geometry,original.material,64);
    mesh.name=key;mesh.frustumCulled=false;mesh.count=0;
    mesh.castShadow=original.castShadow;mesh.receiveShadow=original.receiveShadow;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
    planting.set(key,mesh);scene.add(mesh)
   }
   pose.makeRotationY(b.yaw);pose.setPosition(b.x,b.y,b.z);
   sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(pose);
   if(!frustum.intersectsSphere(sphere))return true;
   if(mesh.count===mesh.instanceMatrix.count)return false;
   mesh.setMatrixAt(mesh.count++,pose);return true
  }
  // The route deliberately clears a 50 m sight line in front of named
  // venues. Keep the central lettering readable without flattening that
  // whole half of the city. Decide once per block after all signs, food
  // stops and reserved landmarks have been placed. Slots are in metres.
  const backLots=new WeakMap();
  function blockLots(block,k){
    const result=[],R=g.half;
    for(let j=0;j<6;j++)for(const side of [-1,1]){
      const seq=k*6+j+(side===1?2:0),z=120*k+j*20+10;
      if(z>g.route.length-20||Math.abs(g.path.elev[z]||0)>.24)continue;
      const district=themeAt(g,z);
      if(district==='country'||district==='airport'||district==='lake'||typeof onHosur==='function'&&onHosur(g,z))continue;
      const station=lastPassed(g.route.marks,z);
      if(g.route.stops[station]?.includes('Lake')||g.route.stops[station+1]?.includes('Lake'))continue;
      if(g.route.marks.some(mark=>Math.abs(z-mark)<16)||
         g.path.features.some(f=>z>f.from-11&&z<f.to+11)||
         g.works?.some(w=>z>w.start-10&&z<w.end+10)||
         g.service?.stations?.some(v=>Math.abs(v.z-z)<38))continue;
      let shop=false,tree=false,sign=false;
      for(const v of block){
        if(!v.art||v.x*side<R)continue;
        const delta=Math.abs(v.z-z);
        if((v.restaurant||v.landmark||v.banner)&&delta<13){sign=true;break}
        if(scenery.trees.includes(v.art)){if(delta<10)tree=true;continue}
        if(v.w>=9&&delta<=10.5&&v.x*side<R+25)shop=true
      }
      const put=(art,w,dx,dz,verge=false)=>{
        const o={art,w,x:side*(R+dx),z:z+dz};
        if(verge&&typeof local54!=='undefined'&&local54.reserve(g,o))return;
        result.push(o)
      };
      // Alternating terraces continue around the back of low bungalows.
      // The front garden has a lower parapet, planted behind the sidewalk.
      if(!shop||seq%3===1)put(scenery.housing[seq%3===0?2:0],21,shop||sign?36:27+seq%4,0);
      if(sign||shop)continue;
      if(!tree)put(scenery.trees[seq%4===2?2:0],10,15.5+seq%3,seq%2?3:-3);
      put(scenery.shrubs[1],7,4.74,-5,true);
      put(scenery.shrubs[0],7,5.28,2,true)
    }
    backLots.set(block,result);return result
  }
  function innerCity(pos,far){
    if(!g.route.urban||!scenery?.housing||!g.blocks?.entries)return;
    const reach=Math.min(far,reduced?75:mobile?92:133);
    for(const [k,block] of g.blocks){
      if(k*120>g.dist+reach+12||k*120<g.dist-146)continue;
      for(const o of backLots.get(block)||blockLots(block,k)){
        const d=o.z-g.dist;
        if(d< -20||d>reach||Math.abs(o.x)-g.half<8&&d>72)continue;
        const key=cityScape.key(o,g);
        if(key)hedge('terrace/'+key,o,pos(o.z,o.x,0,true))
      }
    }
  }
  function props(o,pos,dt,far){
   const m=o.z-g.dist,p=pos(o.z,o.x||0);
   if(o.arch){rushArches.webgl(T,get,g,o,p);return}
   if(o.hole){
    const tex=tile('hole'+o.seed%5,()=>makeTile(320,224,c=>paintHole(c,{x:160,y:112,u:100},{seed:o.seed,x:0})));
    mark(p,3.2,3.45,picture(tex));return
   }
   if(o.stopLine){mark(p,g.half*2-.7,.45,pin);return}
   if(o.gate||o.signal||o.speedCheck||o.structure){overhead(o,p);return}
   if(o.streetUser||o.type||o.rival||o.opposing){
    const u=o.streetUser||o,kind=u.type,side=u.side||0;
    if(m<-2&&Math.abs(p.x-g.x)<(u.w||widths[kind]||2)*.56+.8)return;
    if(o.rival&&(o.ghost||(g.multi&&!g.contactMode))&&Math.abs(o.x-g.x)<g.car.width&&Math.abs(m)<4.8)return;
    const kolBus=g.route.city==='Kolkata'&&kind==='bus',traffic=kolBus?roadCars3D:garage.traffic;
    // At long range retain the silhouette, livery and operating lights.
    // Keep every rival and photo subject at full detail.
    const distant=m>detailDistance&&!g.photo&&!o.streetUser&&!o.rival&&!u.police&&!u.ghost&&kind!=='person'&&traffic===roadCars3D;
    const key='car/'+traffic.key(u)+(distant?'/horizon':'')+(['bus','cab'].includes(kind)?'/'+g.route.city:'')+(u.police?'/police':''),length=traffic.length(u);
    const model=get(key,()=>traffic.create(T,u,g,distant));
    const root=model.root;
    const deck=g.rushRide?.ramps?.length?rushJump.support(g,o.z,o.x):0;
    root.position.set(p.x,p.y+.01+deck,p.z);
    const face=u.sidewalk?(u.direction<0?Math.PI:0):o.opposing||kind==='ebike'?Math.PI:['person','scooter','cycle'].includes(kind)?side*Math.PI/2:0;
    const drift=clamp((u.prevX==null?0:(u.x-u.prevX)*6)+(u.yaw||0),-.28,.28);
    root.rotation.set(p.slope,p.yaw+face-drift,clamp(-(u.lean||0),-.13,.13),'YXZ');
    model.update(u,g,dt);
    const width=u.w||widths[kind]||u.car?.width||1.9;
    if(m<68)shadowAt({...p,yaw:p.yaw-drift},width,face===Math.PI/2||face===-Math.PI/2?.72:length);
    // Two lobes share one texture and one draw per nearby motor vehicle.
    // Retain the angle during a lane change, and turn it for oncoming cars.
    if((night||wet)&&!o.parked&&!o.ghost&&!o.streetUser&&!['person','cycle'].includes(kind)
        &&m>-1&&m<42&&litTraffic<(reduced?2:6)){
      const sign=o.opposing||kind==='ebike'?-1:1;
      const extent=reduced?7.4:12.4,reach=(extent+length)*.5;
      const z=o.z+sign*reach;
      const point=pos(z,(o.x||0)+sign*reach*Math.sin(drift));
      point.yaw+=face-drift;
      mark(point,Math.max(3.6,width*2.87),extent,trafficBeam,.043);
      litTraffic++
    }
    // Short pools use the same road slope, orientation and depth test as
    // the occlusion shadows. Restrict the extra draw calls to nearby cars.
    if(wet&&m>1&&m<34&&renderScale>.72&&!o.parked&&!o.ghost&&!o.streetUser&&kind!=='person'){
      const facing=o.opposing||kind==='ebike';
      const point=pos(o.z-length*.43-.85,o.x||0);
      const reflection=facing?whiteTrail:(u.brake||u.v<2)?stopTrail:tailTrail;
      if(width<1.3)mark(point,.48,2.45,reflection,.042);
      else for(const side of [-1,1])mark({...point,x:point.x+side*width*.34},.61,3.5,reflection,.042)
    }
    if(m>1&&(o.rival||o.hornUntil>g.trafficFlow?.time||o===g.pursuit))
     tags.push({o,p,width,height:kind==='thar'||kind==='creta'?2.04:1.7});
    return
   }
   if(typeof local54!=='undefined'&&local54.reserve(g,o))return;
   const key=cityScape.key(o,g);
   const base=pos(o.z,o.x||0,o.rise||0,!o.road);
   if(key){
    if(m>far*.74&&/^(tree|hedge|lamp)/.test(key))return;
    if(key.startsWith('hedge/')&&hedge(key,o,base))return;
    const root=get(key,()=>({root:cityScape.make(T,o,g)})).root;
    root.position.set(base.x,base.y,base.z);root.rotation.y=base.yaw;
    if((key.startsWith('tree/')||key.startsWith('hedge/'))&&m<32&&base.elev<.16&&base.elev>-.12){
      const plant=key.charAt(0)==='t';
      mark(base,plant?4.5:2.18,plant?4.6:8.3,ao,.154)
    }
    if(key.startsWith('lamp')&&night&&m<65){
      const a=pos(o.z,o.x-Math.sign(o.x)*1.85);
      mark(a,6,11,lightPool,.042)
    }
    return
   }
   if(o.art?.width){
    const h=o.w*o.art.height/o.art.width*(o.squash||1);
    const featured=o.banner||o.restaurant,wall=o.landmark||featured;
    const angle=featured?-.34:wall?-.13:0;
    board(o.art,base,o.w,h,angle*Math.sign(o.x),wall);
    if(wall&&cityScape.arcade){
      const id='retail/'+(o.restaurant?'dining':o.banner?'commercial':o.landmark)+'/'+o.w+'/'+h.toFixed(2);
      const bay=get(id,()=>({root:cityScape.arcade(T,o,g)})).root;
      bay.position.set(base.x,base.y,base.z);bay.rotation.y=base.yaw+angle*Math.sign(o.x);
      if(m<58){
        // Doorway shade and amber shop spill. They follow the road profile,
        // not the renderer's near plane.
        const side=Math.sign(o.x);
        const entry=pos(o.z-.64,o.x-side*.76);
        entry.yaw=bay.rotation.y;
        mark(entry,o.w*1.32,7,ao,.169);
        if(night||wet)mark({...entry,z:entry.z+2.1},o.w*.96,7.4,lightPool,.177)
      }
    }
    if(wall){
     const mat=picture(o.art);mat.toneMapped=false;
     if(night&&m<65){
      const spill=pos(o.z,g.half*Math.sign(o.x));
      mark(spill,6.8,9,lightPool,.044)
     }
    }
   }
  }
  const lightPool=new T.MeshBasicMaterial({map:picture(exposure.warm).map,color:0xffd999,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.32});
  // Shared, broken specular lobe on traffic lights. It sits on the road
  // surface with true camera projection, including in orbit/replay views.
  const sheen=wet?makeTile(40,96,(c,w,h)=>{
    const rng=generator(4438);
    const fade=ramp(c,0,0,0,h,['#ffffff00','#ffffff','#ffffffba','#ffffff00']);
    c.fillStyle=fade;
    for(let y=0;y<h;y++){
      const span=w*(.34+.56*rng()),dx=w*.18*(rng()-.5);
      c.globalAlpha=.43+.57*rng();
      c.fillRect(.5*(w-span)+dx,y,span,1)
    }
  }):null;
  const cone=makeTile(64,128,(c,w,h)=>{
   const px=c.createImageData(w,h),data=px.data;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=(y+.5)/h,u=Math.abs(2*(x+.5)/w-1);
    const width=.105+.36*(1-v),offset=.226+.057*(1-v);
    const beam=Math.exp(-((u-offset)**2)/(width*width));
    const level=beam*Math.sin(v*Math.PI)**.75*(.27+.73*v);
    const k=(y*w+x)*4;
    data[k]=218;data[k+1]=234;data[k+2]=255;data[k+3]=Math.round(255*level)
   }
   c.putImageData(px,0,0)
  });
  const trafficBeam=new T.MeshBasicMaterial({map:picture(cone).map,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,opacity:night?.29:.108,toneMapped:false});
  const trail=(color,opacity)=>new T.MeshBasicMaterial({map:picture(sheen||exposure.warm).map,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  const whiteTrail=trail(0xcce7ff,.35),stopTrail=trail(0xff3e22,.45),tailTrail=trail(0xff5433,night?.23:.13);
  // A narrow hot filament inside the much softer reflected lens.
  // The same pair of ground planes handles braking and running lamps.
  const echo=wet?makeTile(88,176,(c,w,h)=>{
    const random=generator(2617),data=c.createImageData(w,h);
    for(let j=0;j<h;j++){
      const t=(j+.5)/h,shift=(random()-.5)*.23,scatter=.28+.72*random();
      const width=.08+.21*t+.17*random(),falloff=Math.sin(t*Math.PI)**1.44;
      for(let i=0;i<w;i++){
        const u=(i+.5)/w-.5+shift,px=(j*w+i)*4;
        const core=Math.exp(-12*u*u/(width*width))*.6;
        const haze=Math.exp(-u*u/(width*width))*(1-Math.abs(2*(i+.5)/w-1)**4);
        data.data[px]=255;data.data[px+1]=89+148*core;data.data[px+2]=60+180*core;
        data.data[px+3]=Math.round(255*falloff*Math.min(1,(core+.8*haze)*scatter))
      }
    }
    c.putImageData(data,0,0)
  }):null;
  const rear=[trail(0xff6655,0),trail(0xff6655,0)];
  if(echo)for(const m of rear)m.map=picture(echo).map;
  function draw(view){
    // Scrubbing swaps only the render pose. Keep one GPU scene per race.
    g=view;
    const dt=g.photo?0:clamp(g.time-active.t,0,.2);if(!g.photo)active.t=g.time;
    tick++;for(const b of banks.values())b.used=0;
    const foggy=atmosphere();
    // Do not keep rebuilding shader programs near the adaptive threshold.
    if(renderScale<.74)reduced=true;
    else if(renderScale>.88)reduced=false;
    litTraffic=0;
    tags.length=0;
    const w=W,h=H,portrait=w<h,aspect=w/h,photo=g.photo?.gl?g.photo:null,cabin=!photo&&prefs.view==='cockpit';
    const scale=photo?1:renderScale;
    const rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
    if(canvas.width!==rw||canvas.height!==rh)driver.setSize(rw,rh,false);
    if(skyCanvas.width!==w||skyCanvas.height!==h){
     skyCanvas.width=w;skyCanvas.height=h;skyState=null
    }
    const speed=clamp(g.v/215,0,1.5),pitch=clamp(g.longG||0,-1,1),yaw=g.yaw||0;
    const lift=g.rushRide?.height||0,rampPitch=g.rushRide?.pitch||0;
    const ride=(g.a4Sim||g.roadSim)&&!photo?g.a4Ride:null;
    const feel=typeof rushFeel!=='undefined'?rushFeel.lens(g,cabin):{gain:1,zoom:0,pitch:0,pan:0,heave:0};
    const calm=!feel.gain;
    const motion=ride&&!calm?ride:null;
    const jolt=calm?0:h*(g.flash*Math.sin(g.time*149)*.009+g.bump*Math.sin(g.time*65)*.004+collisionDamage.cameraJolt(g));
    const surge=g.surge=(g.surge||0)+((g.boost?1:0)-(g.surge||0))*(1-Math.exp(-10*dt));
    const chase=routeChase61.follow(g,cabin,feel,portrait,surge);
    const aim=clamp(yaw+.012*g.vx+.034*g.steer,-.54,.54);
    const length=player.length||4.7,tail=length*.498;
    const F=Math.min(w*(cabin?.89:1.06),h*(cabin?1:1.21))*(1-feel.gain*(.086*speed+.05*surge)-feel.zoom);
    const horizon=h*((cabin?.397:portrait?.375:.354)+feel.gain*.014*pitch+feel.pitch*.54+(motion?motion.pitch*.24:0))+jolt;
    const height=(cabin?(g.car.weight>=1950?1.65:ride?1.25:1.38)+(motion?.heave||0):portrait?clamp(1.405/aspect,2.48,4.9):2.32)+feel.heave+chase.rise;
    const back=cabin?.28:2.32+F*height/(h*(portrait?.735:.822)-horizon)+chase.pull;
    let camX=(cabin?g.x+.29-(motion?.roll||0)*.48:g.x*(portrait?.9:.77)-g.vx*.059-yaw*.92-chase.sway)+feel.pan;
    if(!calm&&!photo&&!cabin&&!g.roam&&portrait){
      const space=Math.max(.16,.44*w*(back-tail)/F-g.car.width*.5);
      camX=routeChase61.frame(camX,g.x-tail*Math.sin(aim),space)
    }
    const {pos,slope,dir}=g.roam?roam58.local(g):rushRoad.local(g,yaw*(cabin?.61:.13)+chase.look);
    // Route heading and distance, rather than elapsed time, keep reflections
    // anchored during pause, photo orbit and rewind.
    scene.environmentRotation.y=dir*.85+Math.sin(g.dist*.048)*.21+Math.sin(g.dist*.107)*.07;
    camera.fov=360/Math.PI*Math.atan(h/(2*F));camera.aspect=aspect;
    camera.position.set(camX,height+lift*(cabin||calm?1:.68),back);camera.rotation.set(0,0,motion&&cabin?-motion.roll*.26:0);
    camera.setViewOffset(w,h,0,h*.5-horizon,w,h);camera.updateProjectionMatrix();
    let skyline=horizon+slope*F,pan=dir;
    if(photo){
      const angle=photo.yaw*Math.PI/180,elev=photo.elevation,r=6.4;
      // Orbit in the rebased world with an uncropped perspective lens.
      camera.clearViewOffset();camera.aspect=aspect;
      const aperture=Math.max(.4,.52/aspect)/photo.zoom;
      camera.fov=360/Math.PI*Math.atan(aperture);
      camera.position.set(g.x+Math.sin(angle)*r*Math.cos(elev),.8+lift+r*Math.sin(elev),Math.cos(angle)*r*Math.cos(elev));
      camera.lookAt(g.x,.8+lift,0);camera.updateProjectionMatrix();
      skyline=clamp(h*.5*(1-Math.tan(elev)/aperture),.06*h,.8*h);
      pan+=Math.sin(angle)*.85
    }
    // Hold the sky until its projected motion is visible. Road geometry
    // and camera effects still follow the driver on every animation frame.
    const last=skyState;
    if(!last||photo||last.photo||last.foggy!==foggy||last.ready!==g.sky?.naturalWidth||
       Math.abs(last.skyline-skyline)>.55||Math.abs(last.pan-pan)*w>1.5||
       Math.abs(g.dist-last.dist)>2||Math.abs(g.time-last.t)>.18){
    skyState={skyline,pan,dist:g.dist,t:g.time,foggy,ready:g.sky?.naturalWidth,photo:!!photo};
    const sky=skyCanvas.getContext('2d');
    sky.save();sky.fillStyle=night?'#142139':day?'#a6c2db':'#ffab79';sky.fillRect(0,0,w,h);
    // Continue the horizon down behind gaps in elevated roads during an orbit.
    const fog='#'+scene.fog.color.getHexString();
    sky.fillStyle=ramp(sky,0,skyline,0,skyline+h*.19,[fog,night?'#1b212c':wet?'#747980':'#737268',night?'#101721':'#464943']);
    sky.fillRect(0,skyline,w,h)
    drawHorizon(sky,g,w,h,skyline,pan,day);
    if(foggy){
     sky.fillStyle=ramp(sky,0,0,0,Math.max(1,skyline),[fog+'4d',fog+'bb',fog]);
     sky.fillRect(0,0,w,skyline+1)
    }
    sky.restore()
    }
    const far=photo?175:Math.min(Math.ceil(1.94/scene.fog.density),foggy?139:reduced?146:mobile?166:quality>1?244:191);
    const p=pos(g.dist,g.x);
    player.root.visible=!cabin;
    player.root.position.set(g.x,.009+lift,0);player.root.rotation.set(p.slope+rampPitch,-aim,0,'YXZ');
    const items=g.roam?[]:visibleItems(g,g.dist-(photo?115:Math.max(10,back)),g.dist+far,true);
    if(typeof cinema56!=='undefined')cinema56.draw(T,g,get,pos,items,dt,camera,reduced);
    player.update(g,dt,camera);
    const left=player.frontLevels?.[0]??(typeof rushFeel!=='undefined'?rushFeel.lamp(g,-1):1);
    const right=player.frontLevels?.[1]??(typeof rushFeel!=='undefined'?rushFeel.lamp(g,1):1);
    if(road)road.update(g,pos,far,aim,left,right);
    daylight(dir,foggy);

    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(pose.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const m of planting.values())m.count=0;
    for(const o of items)props(o,pos,dt,far);
    if(!g.roam)innerCity(pos,far);
    if(g.roam){district58.draw(T,g,get,board,shadowAt,far,dt);roam58.arrows(T,g,get)}
    else{
      if(typeof local54!=='undefined')local54.draw(T,g,get,pos,far);
      if(typeof events60!=='undefined')events60.draw(T,g,get,pos,far)
    }
    for(const m of planting.values()){
      m.visible=m.count>0;
      if(m.visible){
        m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);
        m.instanceMatrix.needsUpdate=true
      }
    }
    if(!cabin){
      if(lift>.05){
        const blur=1+lift*.16;
        mark({...p,yaw:-aim},g.car.width*1.73*blur,length*1.43*blur,ao,.03)
      }else shadowAt({...p,yaw:-aim},g.car.width,length);
      const braking=!!(g.brake||g.assistBraking);
      if(lift<.05&&(wet||night)){
        // Project the virtual, mirrored lamp below the asphalt back to
        // ground level. The highlight shifts sideways with the chase boom
        // and vanishes in a forward-facing orbit behind the body.
        const film=wet&&typeof rainPocket==='function'?rainPocket(g,true):0;
        const glow=wet?(braking?.62+.23*film:night?.41+.19*film:.12+.11*film):(braking?.19:.042);
        const yLamp=(player.height||1.43)*.545,vertical=Math.max(.3,camera.position.y);
        const toEye=yLamp/(vertical+yLamp),sn=Math.sin(aim),cs=Math.cos(aim);
        const zBehind=camera.position.z-tail;
        const visible=clamp(zBehind*.49,0,1);
        for(const s of [-1,1]){
          const dx=s*g.car.width*.369,ax=g.x+dx*cs-tail*sn,az=tail*cs+dx*sn;
          const x=ax+(camera.position.x-ax)*(wet?toEye:.025);
          const z=az+(camera.position.z-az)*(wet?toEye:.025);
          const a=pos(g.dist-z,x),side=s>0?1:0;
          rear[side].opacity=visible*glow*(player.rearLevels?.[side]??1);
          const yaw=Math.atan2(camera.position.x-ax,Math.max(.01,camera.position.z-az));
          mark({...a,yaw},wet?.53+.16*film:.66,wet?2.28+1.42*film:1.07,rear[side],.039)
        }
      }
    }
    if(g.skids)for(let i=1;i<g.skids.length;i++){
     const a=g.skids[i-1],b=g.skids[i];
     if(g.dist-b.z>back+3||b.z-a.z>1)continue;
     for(const s of [-1,1])mark(pos(b.z-1.74,b.x+s*.74),.14,.54,flat,.04)
    }
    for(let i=0;i<lamps.length;i++){
      const light=lamps[i],side=i?1:-1,offset=side*g.car.width*.34;
      const target=pos(g.dist+15,g.x+15*aim+offset+(i?.18:-.52));
      light.intensity=(night?204:61)*(i?right:left);
      light.position.set(g.x+offset+aim*1.7,.82+lift,-1.83);
      light.target.position.set(target.x,target.y,target.z)
    }
    if(shadows&&sun.castShadow===reduced){
      sun.castShadow=!reduced;driver.shadowMap.enabled=sun.castShadow
    }
    for(const b of banks.values())for(let i=b.used;i<b.slots.length;i++)b.slots[i].root.visible=false;
    if(tick%180===0)for(const [image,v] of pictures){
      if(v.tick<tick-180&&image!==footprint&&image!==cone&&image!==sheen&&image!==echo&&image!==exposure.contact&&image!==exposure.warm&&image!==exposure.red){
        v.mat.map.dispose();v.mat.dispose();pictures.delete(image)
      }
    }
    road?.glass?.reflect(driver,camera,w,h,reduced,mobile);
    driver.render(scene,camera);
    const c=ctx;
    c.clearRect(0,0,w,h);c.save();
    try{
      c.fillStyle=shade;c.globalAlpha=.56;c.fillRect(0,0,w,h);c.globalAlpha=1;
      if(photo){if(wet)drawMonsoon(c,w,h,g,skyline,false);return}
      if(typeof drawWeatherLens==='function'&&(!day||wet))drawWeatherLens(c,w,h,g,horizon,day,wet,items,(z,x)=>{
        const p=pos(z,x),u=F/(back-p.z);
        return {u,x:w*.5+(p.x-camX)*u,y:horizon+(camera.position.y-p.y)*u}
      });
      for(const {o,p,width,height} of tags){
        const scale=F/(back-p.z);
        if(scale>0)vehicleTag(c,g,o,w/2+(p.x-camX)*scale,horizon+(camera.position.y-p.y-height)*scale,width*scale)
      }
      if(!cabin&&lift<.05&&typeof rushFeel!=='undefined'){
        const scale=F/(back-tail);
        rushFeel.tyre(c,g,w/2+(g.x-camX-tail*Math.sin(aim))*scale,horizon+height*scale,g.car.width*scale,wet,renderScale>.78)
      }
      if(!cabin&&g.damage?.total>0){
        const cw=g.car.width*F/(back-tail);
        c.save();c.translate(w/2+(g.x-camX)*F/(back-tail),horizon+height*F/(back-tail));
        damageArt.steam(c,g,cw,cw*.8);c.restore()
      }
      if(!calm&&(surge>.02||speed>.64)&&typeof cinema!=='undefined'){
        const ahead=pos(g.dist+42,g.x),vanish=w*.5+(ahead.x-camX)*F/(back-ahead.z);
        cinema.speed(c,g,w,h,vanish,horizon,speed,surge,renderScale,raster)
      }
      if(surge>.01){
        const tint=ramp(c,0,0,w,0,['#2dcaee63','#76fdff00','#76fdff00','#2dcaee63']);
        c.fillStyle=tint;c.globalAlpha=surge;c.fillRect(0,0,w,h);c.globalAlpha=1
      }
      if(g.liveWeather&&typeof cityWeather!=='undefined')cityWeather.atmosphere(c,g,w,h,horizon);
      if(wet)drawMonsoon(c,w,h,g,horizon,cabin);
      if(cabin&&g.damage?.total>0)damageArt.windscreen(c,g,w,h);
      if(!calm)collisionDamage.sparks(c,g,w,h,cabin);
      if(g.arcade&&typeof rushArches!=='undefined')rushArches.burst(c,g,w,h,horizon);
      if(cabin)drawCockpit(c,w,h,g);
      if(g.flash>0){c.fillStyle='rgba(255,71,35,'+g.flash*(calm?.19:.54)+')';c.fillRect(0,0,w,h)}
    }finally{c.restore()}
  }
  Object.assign(active,{draw,camera,player});
  active.dispose=()=>{
    road?.glass?.dispose();
    for(const {mat} of pictures.values()){mat.map.dispose();mat.dispose()}
    for(const m of [pin,ao,underbody,flat,lightPool,...rear,trafficBeam,tailTrail,stopTrail,whiteTrail])m.dispose();
    plane.dispose();surface.dispose()
  }
 }
 function draw(g){
   if(visualStyle!=='3d'||blocked){
     if(active)release();
     world.dataset.renderer=blocked&&visualStyle==='3d'?'classic':visualStyle;
     world.setAttribute?.('aria-label','Highway racing game · '+world.dataset.renderer);
     return false
   }
   try{
     if(typeof THREE==='undefined'||!device(THREE))return fallback(g);
     const l=lighting(),day=!g.night&&(l==='day'||l==='route'&&(g.route.theme==='country'||['sky1','sky2'].includes(g.route.art)));
     if(!active||active.look!==(prefs.carLook||'original')||
        (active.look==='original'&&!active.artReady&&g.sprite?.naturalWidth)||active.path!==g.path||active.car!==g.car||active.blocks!==g.blocks||active.night!==g.night||active.day!==day||active.wet!==prefs.rain){
       release();
       init(THREE,g,day,innerWidth>=960?2:1)
     }
     if(world.style.background!=='transparent')world.style.background='transparent';
     if(canvas.hidden||skyCanvas.hidden)canvas.hidden=skyCanvas.hidden=false;
     active.draw(g);
     if(world.dataset.renderer!=='webgl2'){
       world.dataset.renderer='webgl2';world.setAttribute?.('aria-label','Highway racing game · WebGL 2')
     }
     return true
   }catch(e){return fallback(g,e)}
 }
 return {draw,release,unavailable:()=>blocked}
})();
