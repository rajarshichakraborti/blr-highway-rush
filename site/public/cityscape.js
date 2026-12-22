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
