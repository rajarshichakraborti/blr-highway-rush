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
