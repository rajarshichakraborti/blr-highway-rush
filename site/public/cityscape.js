'use strict';

// Road metres. Each variant is one indexed mesh with a texture atlas. Reuse
// its buffers when a new roadside block needs another copy of that variant.
const cityScape=(()=>{
 const models=new Map(),materials=new Map();
 const tau=Math.PI*2;
 function random(seed){
   return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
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
     return 'tree/'+t+'/'+size+'/'+lean
   }
   const s=scenery.shrubs.indexOf(o.art);
   if(s>=0)return 'hedge/'+s;
   const night=g.night;
   const shop=scenery.shops.indexOf(o.art);
   if(shop>=0)return 'shop/'+shop+'/'+(w<20?18.5:21)+'/'+(night?'night':'day')+'/'+g.route.city;
   const home=scenery.housing.indexOf(o.art);
   if(home>=0)return 'home/'+home+'/'+(w<17?16:w<20?18:21)+'/'+(night?'night':'day')+'/'+g.route.city;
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
         quad(prev,lo,hi,tip,col,bark?[839+(k%4)*32,274,32,212]:neutral,1-.13*(k%3));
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

 function tower(T,style,w,light,sign,city){
   // Retain the route's illuminated office suites and campaign artwork.
   // The street-facing returns have their own glazing and reflection.
   const front=facades.wall(style,light,'front'),side=facades.wall(style,light,'side');
   const night=light==='night',name='tower'+style+light+city;
   const m=surface(T,name,()=>{
     const c=canvas(Math.max(front.width+side.width+48,540),front.height+172);
     c.drawImage(front,22,0);c.drawImage(side,front.width+34,0);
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

 function neighbourhood(T,i,w,night,shop,city){
   const art=(shop?scenery.shops:scenery.housing)[i];
   const offset=art.width+30,levels=shop?2:[4,7,3][i],base=shop?80:24;
   const fresh=levels*48+base;
   const m=surface(T,(shop?'shop':'home')+i+night+city,()=>{
     const c=canvas(offset+260,Math.max(fresh+36,art.height+4));
     c.fillStyle=night?'#20283a':'#b6a894';c.fillRect(0,0,c.canvas.width,c.canvas.height);
     c.drawImage(art,20,0);
     facades.streetWall(c,offset,night,city,i,levels,shop?art:null);
     return c
   },night);
   const {box,pole,build}=batch(T,m);
   const d=.83*w,cream=night?0x414657:0xe1d7c2,concrete=night?0x232736:0xa29380;
   const kol=city==='Kolkata',del=city==='Delhi';
   const trim=night?(kol?0x214d4f:del?0x713e33:0x52404a):kol?0x286758:del?0xb35b38:[0xb56846,0x77958c,0xd7904c][i];
   // Projecting galleries on the road-facing sides cast real shadows at
   // speed. Keep each balcony in the same building batch and atlas.
   function gallery(sign,wall,z,y){
     const span=d*.31;
     box(wall+sign*.54,y,z,1.14,.16,span+.16,cream);
     if(kol){
       box(wall+sign*1.02,y+.16,z,.12,.77,span,trim);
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
     pole([x,y,z],[x,y+r*1.75,z],r,r,0x343844,10,true);
     pole([x,y+r*1.74,z],[x,y+r*1.98,z],r*.63,r*.63,0x1d242c,8,true);
     for(const k of [.25,1.4])pole([x,y+r*k,z],[x,y+r*(k+.11),z],r*1.05,r*1.05,0x151c22,10)
   }
   // Service units stand proud of the wall with their own cast shadows.
   // Put a chajja over the windows and a separate, deeper ground awning.
   function returns(sign,z,bottom,count,rise){
     const wall=sign*w*.5;
     box(wall+sign*.41,bottom-.19,z,.96,.16,d+.25,cream);
     box(wall+sign*.85,bottom-.31,z,.1,.16,d+.27,trim);
     box(wall+sign*.09,.15,z+d*.31,.15,bottom+rise*count-.22,.15,concrete);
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
       box(x,2.55,z+.55,span,.11,1.2,night?0x715742:0x9f603b);
       if(j===1)for(let k=0;k<9;k++)box(x+span*(k-4)/9,2.53,z+1.12,span/9,.29,.16,k%2?cream:trim);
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
         box(x,y+.21,q+.88,w*.245,.66,.12,concrete);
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
 function foliageAtlas(){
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
     for(let i=0;i<46;i++){
       const angle=i*2.39996,dist=86*Math.sqrt(r());
       tufts.push([Math.cos(angle)*dist,Math.sin(angle)*dist*.93,15+r()*21])
     }
     tufts.sort((a,b)=>b[1]-a[1]);
     for(const [x,y,span] of tufts){
       const palette=palettes[j>=2&&r()>.57?j%2:j];
       c.fillStyle=palette[1];
       c.beginPath();c.ellipse(x,y,span*.76,span*.69,0,0,tau);c.fill();
       for(let k=0;k<54;k++){
         const th=k*2.4,dist=Math.sqrt(r()),dx=Math.cos(th)*dist,dy=Math.sin(th)*dist;
         const brightness=2.1-dy*1.84-y*.009+r()*1.8;
         c.fillStyle=palette[Math.min(5,Math.max(0,Math.floor(brightness)))];
         c.beginPath();c.ellipse(x+dx*span,y+dy*span,2.3+r()*5,.86+r()*2.65,th+r()-.5,0,tau);c.fill()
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
   return c
 }

 function vegetation(T,i,w,lean,hedge){
   const m=surface(T,'leaves',foliageAtlas,false,true);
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
   if(hedge){
     const planted=i===1;
     if(planted){
       box(0,-.36,0,1.36,1.21,w,0x9e927d);
       box(0,.71,0,1.48,.18,w+.08,0xe4ddc9);
       for(let k=0;k<4;k++)box(0,0,w*(k/3-.5),1.49,.91,.25,0xc9bdac)
     }
     for(let k=0;k<9;k++)crown((r()-.5)*.46,(planted?1.04:.52)+.22*r(),
       w*(k/9-.45),1.72+r()*.37,.93,i===1?3:i===2?2:-1,.98);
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
       for(let j=0;j<20;j++){
         const a=2.39996*j+scale,rx=Math.cos(a),rz=Math.sin(a);
         const reach=(.3+r()*.09)*w*scale,bend=(.5+r()*.23)*reach;
         const drop=reach*((j%5)*.23-.35),color=[0x718643,0xb2c65b,0xe6e6a4,0xecde87][j%4];
         const point=(t,s)=>{
           const side=reach*.24*s;
           return [x+rx*t*reach-rz*side,y+t*(1-t)*bend*2.1-t*drop-Math.abs(side)*.78,z+rz*t*reach+rx*side]
         };
         for(let n=0;n<4;n++){
           const s=n/4,t=(n+1)/4;
           for(const v of [-1,0])quad(point(s,v),point(t,v),point(t,v+1),point(s,v+1),
             color,[4+n*204,382+v*121,204,121],1.15)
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
       pole(root,elbow,radius*.56,radius*.31,bark,5,false,true);
       pole(elbow,end,radius*.34,radius*.11,bark,5,false,true);
       const tip=[end[0]+Math.sin(a)*w*.08,end[1]+h*.044,end[2]-Math.cos(a)*w*.084];
       pole(elbow,tip,radius*.24,radius*.084,bark,4);
       const span=w*(.29+r()*.11);
       crown(...end,span,wide?.58:.82,bloom,.94);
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
     let mesh;
     if(kind==='lamp')mesh=streetlamp(T,i,w,night,+shift);
     else if(kind==='tree'||kind==='hedge')mesh=vegetation(T,i,w||7,+light||0,kind==='hedge');
     else if(kind==='home'||kind==='shop')mesh=neighbourhood(T,i,w,night,kind==='shop',g.route.city);
     else mesh=tower(T,i,w,light,kind==='park',g.route.city);
     mesh.name=id;models.set(id,mesh)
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
 return {key,make,clear,pier}
})();
