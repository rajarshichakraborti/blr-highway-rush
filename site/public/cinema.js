'use strict';
// A Canvas 2D lighting pass for the highway. It runs on the world layer only,
// so the cockpit, map, controls and speedometer keep their original contrast.
const cinema=(()=>{
 let glow,spread,lit,paving,beams,surface,aggregate;
 // CC0 texture by ambientCG, https://ambientcg.com/a/Asphalt003
 // Keep the road playable immediately. Decode the texture and extract its
 // contrast once per page, leaving lane wear and road lighting dynamic.
 function loadSurface(){
  if(surface||typeof Image==='undefined'||typeof location==='undefined'||location.protocol==='file:')return;
  surface=new Image();
  surface.decoding='async';
  surface.onload=()=>{
    try{
      makeTile(512,512,c=>{
        c.drawImage(surface,0,0,512,256);c.drawImage(surface,0,256,512,256);
        const source=c.getImageData(0,0,512,512).data,grain=new Int8Array(512*512);
        for(let i=0;i<grain.length;i++)grain[i]=clamp(source[4*i+1]-92,-18,18);
        aggregate=grain
      })
    }catch{/* An opaque canvas keeps the procedural texture. */}
  };
  surface.src='art/asphalt.jpg'
 }
 // Reuse one small, road-width texture. It stores an overlay rather than an
 // opaque road so the deck colours, shadows and weather can still vary.
 function asphalt(lanes,grain,wet){
  const rnd=generator(19742+lanes),w=512,h=512,span=3.65*lanes+.98;
  return makeTile(w,h,c=>{
   const image=c.createImageData(w,h),pixels=image.data;
   for(let x=0;x<w;x++){
    const m=(x+.5)*span/w;
    const edge=Math.min(m,span-m);
    const track=Math.abs((m-.49)%3.65-1.825);
    const wear=Math.max(0,1-Math.abs(track-.81)*1.86);
    const verge=Math.max(0,1-edge*.82);
    const line=(rnd()-.5)*.057;
    const fromLine=Math.abs((m-.49)%3.65);
    const seam=Math.min(1,Math.min(fromLine,3.65-fromLine)*14);
    const crown=1-clamp((track-.55)*1.4,0,1);
    let streak=0;
    for(let y=0;y<h;y++){
     streak=.904*streak+.096*(rnd()-.5);
     const scatter=grain?grain[y*w+x]*.029+(rnd()-.5)*.095:(rnd()-.5)*.28;
     // Rain fills the wheel channels. Broken longitudinal highlights
     // retain the same world positions when braking or changing camera.
     const film=wet?(.21*wear-.13*crown+.056*Math.sin(.29*x+.054*y+streak))*(.72+.28*Math.cos(y*.02454+x*.072)):0;
     const level=scatter*(wet?.62:.90)+streak*.51+line-wear*.16-verge*.38-(1-seam)*.19+film;
     const i=(y*w+x)*4;
     pixels[i]=level>0?163:7;pixels[i+1]=level>0?168:13;
     pixels[i+2]=level>0?172:25;pixels[i+3]=Math.abs(level)*255
    }
   }
   c.putImageData(image,0,0);
   // Narrow repairs run between the tyre paths, breaking into short
   // offshoots. The repeating tile also carries subtle edge drainage.
   for(let lane=0;lane<lanes;lane++){
     let x=(.49+(lane+.5)*3.65)*w/span,y=(.15+.28*rnd())*h;
     c.strokeStyle=wet?'#a9d5ea38':'#0a101f55';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);
     for(let j=0;j<19;j++){x+=(rnd()-.5)*6;y+=3+5*rnd();c.lineTo(x,y);
      if(j%7===3){c.lineTo(x+(rnd()-.5)*14,y+9);c.moveTo(x,y)}
     }
     c.stroke()
   }
   // Short tar joints, repairs and flecks of exposed aggregate. All marks
   // stay faint so a repair cannot be mistaken for a gameplay pothole.
   for(let j=0;j<23;j++){
    const left=24+rnd()*(w-102),top=12+rnd()*(h-80),width=12+57*rnd();
    c.fillStyle=j%3?'#10182818':'#e0dec111';
    c.fillRect(left,top,width,5+52*rnd());
    c.strokeStyle='#0f152837';c.lineWidth=.58+rnd()*.62;
    c.beginPath();c.moveTo(left,top);
    for(let q=1;q<=12;q++)c.lineTo(left+width*q/12,top+(rnd()-.5)*1.4);
    c.stroke()
   }
   for(let j=0;j<5100;j++){
    c.fillStyle=j%3?'#080d1e27':'#ede0c425';
    c.fillRect(12+rnd()*(w-24),rnd()*h,.35+rnd()*1.5,.35+rnd()*.65)
   }
  })
 }
 // The cutoff is asymmetrical for left-hand traffic. Two individual lamp
 // footprints overlap down the centre of the road and fade by 52 metres.
 function lowBeams(){
  return makeTile(192,208,(c,w,h)=>{
   const image=c.createImageData(w,h),pixels=image.data;
   for(let y=0;y<h;y++){
    const m=(h-y)/4;
    const near=clamp((m-2.9)/3.4,0,1),spread=.56+m*.145;
    for(let x=0;x<w;x++){
     const side=(x-w/2)/8;
     const reach=clamp((37-m+clamp(-side*3.7,0,12))/9,0,1);
     const l=(side+.65+.037*m)/spread,r=(side-.65)/spread;
     const i=(y*w+x)*4;
     pixels[i]=210;pixels[i+1]=231;pixels[i+2]=255;
     pixels[i+3]=Math.min(94,near*reach*(84-m*1.57)*(Math.exp(-l*l)+Math.exp(-r*r)))
    }
   }
   c.putImageData(image,0,0)
  })
 }
 // Screen rows are evenly spaced. Their source distances are not. Apply
 // reciprocal depth so the road scrolls at wheel speed, even in the cabin.
 function pavement(c,g,a,b,w,h,camX,look,scale){
  // Share each integer screen edge with the next strip. A subpixel overlap
  // here would composite the translucent low beams twice at every join.
  const top=Math.round(b.y),bottom=Math.round(a.y),dh=bottom-top,m=b.z-g.dist;
  if(dh<1||top>=h||m>48)return;
  const high=typeof visualStyle!=='undefined'&&(visualStyle==='3d'||visualStyle==='cinematic');
  if(high&&!surface)loadSurface();
  const grain=high?aggregate:null;
  const wet=!!prefs.rain;
  if(paving?.lanes!==g.route.lanes||paving.grain!==grain||paving.wet!==wet)
    paving={lanes:g.route.lanes,grain,wet,tile:asphalt(g.route.lanes,grain,wet)};
  const litRoad=g.night||wet;
  if(litRoad&&!beams)beams=lowBeams();
  const damaged=litRoad&&g.damage?.total>0&&typeof rushFeel!=='undefined';
  const left=damaged?rushFeel.lamp(g,-1):1,right=damaged?rushFeel.lamp(g,1):1;
  const visible=Math.min(dh,h-top),length=b.z-a.z;
  const count=Math.ceil(visible/(scale>.86?7:12)),step=visible/count;
  const sourceY=((32-b.z%32)%32)*16;
  // Lateral travel tilts the nose even without tyre slip. Use the same
  // rising steering deflection as the chase silhouette, plus true slip yaw.
  const width=g.half*2,aim=(g.yaw||0)-look+.055*(g.steer||0)*clamp(g.v/30,0,1);
  // Stop sampling asphalt before the geometry steps from 2 to 4 m. This
  // also keeps every source rectangle inside a single 32 m repeat.
  const amplitude=(g.night?.62:.96)*(1-.37*clamp((g.v-54)/129,0,1))*clamp((42-m)/14,0,1);
  let start=0,y=top;
  for(let j=0;j<count;j++){
   const next=top+Math.round((j+1)*step),size=next-y;
   const t=(y-top+size*.5)/dh,end=(next-top)/dh;
   const u=b.u+(a.u-b.u)*t;
   const finish=end*a.u/(b.u+(a.u-b.u)*end);
   const centre=b.x+(a.x-b.x)*t,sz=width*u;
   if(amplitude){
    c.globalAlpha=amplitude;
    c.drawImage(paving.tile,0,sourceY+start*length*16,512,(finish-start)*length*16,centre-sz*.5,y,sz,size)
   }
   if(litRoad&&m>2.9){
    const z=m-(start+finish)*length*.5;
    const axis=w*.5+(g.x-camX+aim*z+(right-left)*(.48+.044*z))*u;
    const x1=Math.max(0,centre-sz*.5,axis-12*u),x2=Math.min(w,centre+sz*.5,axis+12*u);
    if(x2>x1){
     c.globalAlpha=(left+right)*.5*(g.night?1:.34);
     c.drawImage(beams,96+8*(x1-axis)/u,4*(52-m+start*length),8*(x2-x1)/u,4*(finish-start)*length,x1,y,x2-x1,size)
    }
   }
   start=finish;y=next
  }
  c.globalAlpha=1
 }
 // A single reusable ambient occlusion tile follows wheel contact, not
 // body roll or the shake of the chase camera. A second, directional
 // shadow is the actual vehicle's silhouette projected away from the sun.
 // No per-frame readbacks, blurs or offscreen allocations.
 let patch;
 const masks=new WeakMap();
 function contact(c,g,car,x,y,w,h,day,cast,quality){
   if(!(w>0&&h>0))return;
   if(!patch)patch=makeTile(192,64,(q,W,H)=>{
    const pixels=q.createImageData(W,H);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const dx=Math.abs((i+.5)/W-.5)*1.64,dz=((j+.5)/H-.5)*.48;
      const a=Math.max(0,dx-.31),b=Math.max(0,Math.abs(dz+.036)-.038);
      const shade=Math.exp(-23*a*a-151*b*b);
      const tyre=Math.exp(-(((dx-.4)/.091)**2+((dz-.025)/.038)**2));
      const k=(i+j*W)*4;pixels.data[k+2]=11;
      pixels.data[k+3]=Math.round(246*Math.min(1,shade*.83+tyre*.72))
    }
    q.putImageData(pixels,0,0)
   });
   if(quality&&!g.night&&!prefs.rain&&car?.naturalWidth){
     let mask=masks.get(car);
     if(!mask){
       mask=makeTile(144,108,(q,W,H)=>{
         q.translate(0,H);q.scale(1,-1);q.drawImage(car,0,0,W,H);
         q.globalCompositeOperation='source-in';q.fillStyle='#060d1b';q.fillRect(0,0,W,H)
       });
       masks.set(car,mask)
     }
     const shadow=cast?.some(f=>g.dist>=f.start&&g.dist<=f.end&&g.half-g.x*f.dir<f.reach)
       ||cast?.overhead?.some(f=>Math.abs(g.dist-f.mid)<10);
     const direction=g.route.reverse?1:-1;
     c.save();
     c.globalAlpha=shadow?.08:day?.26:.35;
     c.translate(x,y);c.transform(1,0,direction*(day?.3:.67),day?.17:.26,0,0);
     c.drawImage(mask,-w*.5,0,w,h);
     c.restore()
   }
   c.drawImage(patch,x-w*.82,y-w*.265,w*1.64,w*.48)
 }
 // Reflectors are projected at fixed distances, with a short motion trail
 // following the real bend into the distance. Fade the trail for calm mode.
 function studs(c,g,a,project,half,day,motion){
   const z=a.z-g.dist;
   if(z>54||z<-1.6||a.u<3)return;
   const strength=motion*clamp((g.v-54)/121,0,1),len=.11+strength*1.04;
   const b=project(a.z+len);
   if(b.y>=a.y)return;
   const dark=g.night||prefs.rain;
   const fill=dark?'#ffdf94':day?'#f9df91':'#ffc57c';
   const width=Math.max(1,a.u*.108),height=Math.max(1,a.u*.04);
   for(const sign of [-1,1]){
     const centre=sign*(half-.18),x=a.x+centre*a.u;
     if(x<-width||x>W+width)continue;
     if(strength>.02)strip(a,b,centre-.043,centre+.043,dark?'#ffe3b28a':'#fff0cc5c');
     c.fillStyle='#1a1d29';c.fillRect(x-width*.71,a.y-height*.8,width*1.42,height*1.6);
     c.fillStyle=fill;c.fillRect(x-width*.5,a.y-height*.75,width,height);
     if(dark&&width>2)c.drawImage(exposure.warm,x-width*2.4,a.y-height*2,width*4.8,height*4)
   }
 }
 // Keep the driver's sightline clear. Side details follow perspective
 // rays from the next bend. Distance alone sets phase for pause/replay.
 function speed(c,g,w,h,vanish,hor,velocity,surge,scale,pixel){
   const k=clamp((velocity-.64)*.86+surge*.51,0,1);
   if(!k)return;
   const fx=clamp(vanish,w*.27,w*.73);
   c.save();c.globalCompositeOperation='lighter';
   for(let j=0;j<(scale>.8?26:14);j++){
     const t=(j*.61803+g.dist*.022)%1,xx=j%2?w-fx:-fx,yy=h*(.21+(j*.753)%1*.72)-hor;
     const reach=.64-.12*surge+t*t*.52,tail=reach+.014+k*(.05+.14*t);
     c.globalAlpha=k*(.084+.22*surge)*Math.sin(t*Math.PI);
     c.strokeStyle=j%3===0?(g.night?'#ffc764':'#ffdbac'):'#bfe5ff';c.lineWidth=pixel*(j%4===0?3.2:1.24);
     c.beginPath();c.moveTo(fx+xx*reach,hor+yy*reach);c.lineTo(fx+xx*tail,hor+yy*tail);c.stroke()
   }
   c.restore()
 }
 function palette(g,day){
  return g.night?'night':prefs.rain?'rain':day?'day':'sunset'
 }
 function sunX(g,w,h,angle){
  const location=g.route.origin+(g.route.reverse?g.route.length-g.dist:g.dist);
  const pan=clamp(.5+.22*Math.sin(g.route.i*1.7+location*.00022)+angle*.25,0,1);
  const width=Math.max(w*1.25,h*2.25);
  return (w-width)*pan+width*(g.route.reverse?.36:.64)
 }
 // Apply the light behind the skyline. Travel and heading move the sun
 // relative to foreground buildings, which naturally mask its disc.
 function sky(c,g,w,h,base,angle,day){
  const p=palette(g,day);
  if(p==='night'||p==='rain'||prefs.rain){
   // Distant sodium and cool LED light scatter behind the skyline.
   // Use road heading for parallax and keep their centres below the roofs.
   if(p==='night'||g.night){
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<3;i++){
     const x=w*(.15+i*.37+angle*.18),y=base+.015*h,r=h*(prefs.rain?.28:.21);
     const tint=i===1?'#77afff':'#ff9850';
     const haze=c.createRadialGradient(x,y,0,x,y,r);
     haze.addColorStop(0,tint+'60');haze.addColorStop(.48,tint+'1d');haze.addColorStop(1,tint+'00');
     c.fillStyle=haze;c.fillRect(x-r,y-r,2*r,r)
    }
    c.restore()
   }
   return
  }
  const x=sunX(g,w,h,angle),r=Math.min(w,h)*(day?.012:.018);
  const y=base-h*(day?.243:.105);
  if(!Number.isFinite(x+y)||r<1)return;
  c.save();
  const halo=c.createRadialGradient(x,y,r*.63,x,y,r*18);
  halo.addColorStop(0,day?'#fffedce0':'#fff4bdff');
  halo.addColorStop(.13,day?'#ffedb765':'#ffb048a0');
  halo.addColorStop(.39,day?'#ffd8a027':'#fa7a2e59');
  halo.addColorStop(1,'#ff965600');
  c.globalCompositeOperation='lighter';c.fillStyle=halo;c.fillRect(x-r*18,y-r*18,r*36,r*36);
  if(!day){
   // Low sunlight catches thin layers of haze just before sunset.
   const glow=c.createRadialGradient(x,y,0,x,y,r*12);
   glow.addColorStop(0,'#ffc468ba');glow.addColorStop(.4,'#ff995026');glow.addColorStop(1,'#ff854000');
   c.translate(x,y);c.scale(1,.13);c.translate(-x,-y);
   c.fillStyle=glow;c.fillRect(x-r*12,y-r*12,r*24,r*24);
   c.translate(x,y);c.scale(1,1/.13);c.translate(-x,-y)
  }
  c.fillStyle='#fffee0';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()
 }
 // Aerial perspective is inserted between distant scenery and nearby traffic
 // while the road is being painted from the horizon towards the camera.
 function distance(c,g,w,h,hor,day){
  const p=palette(g,day);
  const colour=p==='night'?'#596bb5':p==='rain'?'#9fb5ca':day?'#ffe4c0':'#ffad69';
  const y=hor-.3*h;
  const haze=c.createLinearGradient(0,y,0,hor+h*.135);
  haze.addColorStop(0,colour+'00');haze.addColorStop(.55,colour+(day?'13':'1a'));
  haze.addColorStop(.69,colour+(prefs.rain?'55':day?'36':'48'));haze.addColorStop(1,colour+'00');
  c.fillStyle=haze;c.fillRect(0,y,w,h*.435)
 }
 // Both surfaces sample the same patch of shade in road coordinates. A tree
 // stays fixed even when the car is stopped or creeping at a light.
 let foliage;
 function canopy(seed){
  const rng=generator(seed);
  return makeTile(384,240,(b,w,h)=>{
   const base=b.createRadialGradient(192,120,4,192,120,118);
   base.addColorStop(0,'#0b1c2fc0');base.addColorStop(.68,'#0b1c2f82');base.addColorStop(1,'#0b1c2f00');
   b.save();b.translate(192,120);b.scale(1.52,1);b.translate(-192,-120);
   b.fillStyle=base;b.fillRect(0,0,w,h);b.restore();
   b.lineCap='round';b.strokeStyle='#0a192ac9';
   for(let i=0;i<38;i++){
    const a=i*2.39996,rad=.47+rng()*.48,x=192+Math.cos(a)*146*rad,y=120+Math.sin(a)*94*rad;
    if(i%4===2){
     b.lineWidth=1+rng()*3.2;b.beginPath();b.moveTo(110,131);b.quadraticCurveTo(172,113,x,y);b.stroke()
    }
    for(let j=0;j<40;j++){
     b.fillStyle=j%4?'#0c203363':'#12233737';
     b.beginPath();b.ellipse(x+(rng()-.5)*53,y+(rng()-.5)*31,3+rng()*11,2+rng()*6,rng()*3,0,Math.PI*2);b.fill()
    }
   }
   b.globalCompositeOperation='destination-out';
   for(let i=0;i<62;i++){
    const x=rng()*w,y=rng()*h;
    for(let j=0;j<12;j++){
     b.fillStyle='#0000007f';b.beginPath();
     b.ellipse(x+(rng()-.5)*41,y+(rng()-.5)*23,1+rng()*4,.5+rng()*2,rng()*2,0,Math.PI*2);b.fill()
    }
   }
  })
 }
 function sunPatches(g,o,day,patches){
  if(o.w<7||o.z>g.dist+65)return;
  const side=Math.sign(o.x),span=o.w*.92;
  // The longer crowns on Hosur Road lean over traffic. Pull the centre of
  // their shadow in as well, leaving the opposite edge in sunlight.
  const lean=(o.lean||0)*.39*o.w;
  const left=o.x+lean-side*o.w*(day?.22:.36)-span*.5;
  if(left>=g.half||left+span<=-g.half)return;
  const depth=Math.min(14,o.w*.58),end=o.z+Math.min(1,depth*.1);
  if(!foliage)foliage=[canopy(2643),canopy(8341)];
  patches.push({left,span,end,depth,mask:foliage[Math.floor(o.z)&1],alpha:(o.squash?.34:.28)*clamp((g.dist+65-o.z)/24,0,1)})
 }
 // Divide close bands only. The far side of a patch may taper to a single
 // screen row, and must never spend more work than the nearby foreground.
 function leafBand(c,g,a,b,list){
  if(!list?.length||Math.abs(a.elev)>.58)return;
  const y=Math.round(b.y),dh=Math.round(a.y)-y,run=b.z-a.z;
  if(dh<1||y>=H||run<=0)return;
  const limit=Math.min(H-y,dh),count=Math.ceil(limit/10);
  for(const s of list){
   if(a.z>=s.end||b.z<=s.end-s.depth)continue;
   const x0=Math.max(-g.half,s.left),x1=Math.min(g.half,s.left+s.span);
   if(x1<=x0)continue;
   c.globalAlpha=s.alpha;
   const sx=(x0-s.left)*384/s.span,sw=(x1-x0)*384/s.span;
   for(let j=0;j<count;j++){
    const top=Math.round(j*limit/count),bottom=Math.round((j+1)*limit/count),t=(top+bottom)*.5/dh;
    const u=b.u+(a.u-b.u)*t,x=b.x+(a.x-b.x)*t;
    if(x+x0*u>=W||x+x1*u<=0)continue;
    const start=top*a.u/(dh*b.u+(a.u-b.u)*top),finish=bottom*a.u/(dh*b.u+(a.u-b.u)*bottom);
    const sy=(s.end-b.z+start*run)*240/s.depth,sh=(finish-start)*run*240/s.depth;
    if(sy>=240||sy+sh<=0)continue;
    c.drawImage(s.mask,sx,sy,sw,sh,x+x0*u,y+top,(x1-x0)*u,bottom-top)
   }
  }
  c.globalAlpha=1
 }
 function bodyShade(c,g,cast){
  if(!cast||g.night||prefs.rain)return;
  const x=g.x,d=g.dist,unit=300/(g.car.width*1.04);
  if(Math.abs(g.path.elev[Math.floor(d)]||0)<.58){
   for(const s of cast.crowns||[]){
    if(d>s.end||d+2.8<s.end-s.depth)continue;
    c.globalAlpha=s.alpha*.94;
    c.drawImage(s.mask,150+(s.left-x)*unit,300-(s.end-d)*110,s.span*unit,s.depth*110)
   }
  }
  // Keep the leading edge of a flyover shadow moving from roof to bumper.
  for(const f of cast.overhead||[]){
   if(Math.abs(d-f.mid)>13)continue;
   const y=300-(f.mid+10-d)*110;
   c.globalAlpha=.30;
   const edge=c.createLinearGradient(0,y,0,y+2200);
   edge.addColorStop(0,'#09172e00');edge.addColorStop(.075,'#09172eff');
   edge.addColorStop(.925,'#09172eff');edge.addColorStop(1,'#09172e00');
   c.fillStyle=edge;c.fillRect(0,y,300,2200);
   break
  }
  c.globalAlpha=1
 }
 // Project a passing building's edge across the road in metres. Only the
 // sunward side casts a shadow. Tall sections are omitted on raised decks.
 function shadows(g,items,day){
  if(g.night||prefs.rain)return [];
  const dir=g.route.reverse?-1:1,extents=[];
  const cinematic=typeof visualStyle!=='undefined'&&visualStyle==='cinematic';
  if(cinematic)extents.crowns=[];
  for(const o of items){
   if(o.z>g.dist+104)break;
   if(!o.art)continue;
   if(scenery.trees.includes(o.art)){
    if(cinematic)sunPatches(g,o,day,extents.crowns);
    continue
   }
   if(o.x*dir<g.half||o.w<13||o.w>36)continue;
   const height=o.w*o.art.height/o.art.width;
   if(!Number.isFinite(height)||height<6)continue;
   const reach=height*(day?.68:1.65)-Math.max(0,Math.abs(o.x)-g.half-o.w*.5);
   if(reach>0)extents.push({start:o.z-o.w*.34,end:o.z+o.w*.29,reach:Math.min(2*g.half,reach),dir})
  }
  return extents
 }
 function shadowBand(g,a,b,list,day){
  if(!list.length||Math.abs(a.elev)>.62||a.z>g.dist+94||b.y>=a.y)return;
  let wide=0,n=1,shade=0;
  for(const t of list){
   if(a.z<t.start||a.z>t.end)continue;
   const edge=Math.min(1,(a.z-t.start)/3,(t.end-a.z)/3);
   wide=Math.max(wide,t.reach*(.85+.15*edge));shade=Math.max(shade,edge);n=t.dir
  }
  if(wide<.1)return;
  const far=n*(g.half-wide);
  const density=Math.round((day?40:51)*shade).toString(16).padStart(2,'0');
  strip(a,b,n*g.half,far,(day?'#071934':'#191935')+density);
  if(wide<2*g.half-.22)strip(a,b,far,far-n*.22,day?'#0b1a3012':'#14132b18')
 }
 function buffer(w,h){
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const q=tile.getContext('2d',{alpha:false});q.imageSmoothingEnabled=true;return q
 }
 // Extract bright surfaces by subtracting a threshold on a miniature opaque
 // canvas. Two scales of bilinear resampling spread highlights without CSS
 // filters, readbacks or allocations in the main animation loop.
 function bloom(c,w,h,night,day,rain){
  const shrink=Math.max(6,Math.ceil(Math.max(w,h)/184));
  const a=Math.max(1,Math.ceil(w/shrink)),b=Math.max(1,Math.ceil(h/shrink));
  if(!glow||glow.canvas.width!==a||glow.canvas.height!==b){
   glow=buffer(a,b);spread=buffer(Math.ceil(a/3),Math.ceil(b/3))
  }
  const q=glow,t=spread;
  q.globalCompositeOperation='source-over';
  q.drawImage(c.canvas,0,0,a,b);
  q.globalCompositeOperation='difference';q.fillStyle='#ffffff';q.fillRect(0,0,a,b);
  q.globalCompositeOperation='lighter';q.fillStyle=night?'#777777':day?'#bababa':'#a7a7a7';q.fillRect(0,0,a,b);
  q.globalCompositeOperation='difference';q.fillStyle='#ffffff';q.fillRect(0,0,a,b);
  t.drawImage(q.canvas,0,0,t.canvas.width,t.canvas.height);
  c.globalCompositeOperation='lighter';
  c.globalAlpha=night?.4:day?.14:.26;
  c.drawImage(q.canvas,0,0,w,h);
  c.globalAlpha=night?.6:rain?.20:day?.18:.34;
  c.drawImage(t.canvas,0,0,w,h)
 }
 function finish(c,g,w,h,day,scale){
  c.save();
  const k=palette(g,day),key=[k,w,h,!!prefs.rain].join('/');
  if(lit?.key!==key){
   const colours=k==='night'?['#244785','#5c77ae','#8b86a4','#315575']:
    k==='rain'?['#395e81','#7ca5b4','#7b8790','#364f65']:
    day?['#4b83a7','#dfb67e','#aa9083','#42667b']:['#674782','#ef9552','#e09764','#475074'];
   lit={key,tint:ramp(c,0,0,0,h,colours)}
  }
  c.globalCompositeOperation='soft-light';c.fillStyle=lit.tint;
  c.globalAlpha=g.night?.48:day?.47:.64;c.fillRect(0,0,w,h);
  if(scale>.76)bloom(c,w,h,g.night,day,prefs.rain);
  c.restore()
 }
 return {sky,distance,shadows,shadowBand,leafBand,bodyShade,pavement,contact,studs,speed,finish}
})();
