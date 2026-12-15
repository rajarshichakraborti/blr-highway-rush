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
 function asphalt(lanes,grain){
  const rnd=generator(19742+lanes),w=512,h=512,span=3.65*lanes+.98;
  return makeTile(w,h,c=>{
   const image=c.createImageData(w,h),pixels=image.data;
   for(let x=0;x<w;x++){
    const m=(x+.5)*span/w;
    const edge=Math.min(m,span-m);
    const track=Math.abs((m-.49)%3.65-1.825);
    const wear=Math.max(0,1-Math.abs(track-.81)*1.86);
    const verge=Math.max(0,1-edge*.82);
    const line=(rnd()-.5)*.053;
    let streak=0;
    for(let y=0;y<h;y++){
     streak=.904*streak+.096*(rnd()-.5);
     const scatter=grain?grain[y*w+x]*.029+(rnd()-.5)*.095:(rnd()-.5)*.28;
     const level=scatter+streak*.54+line-wear*.148-verge*.26;
     const i=(y*w+x)*4;
     pixels[i]=level>0?163:7;pixels[i+1]=level>0?168:13;
     pixels[i+2]=level>0?172:25;pixels[i+3]=Math.abs(level)*255
    }
   }
   c.putImageData(image,0,0);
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
  const high=typeof visualStyle!=='undefined'&&visualStyle==='3d';
  if(high&&!surface)loadSurface();
  const grain=high?aggregate:null;
  if(paving?.lanes!==g.route.lanes||paving.grain!==grain)paving={lanes:g.route.lanes,grain,tile:asphalt(g.route.lanes,grain)};
  if(g.night&&!beams)beams=lowBeams();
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
   if(g.night&&m>2.9){
    const z=m-(start+finish)*length*.5;
    const axis=w*.5+(g.x-camX+aim*z)*u;
    const x1=Math.max(0,centre-sz*.5,axis-12*u),x2=Math.min(w,centre+sz*.5,axis+12*u);
    if(x2>x1){
     c.globalAlpha=1;
     c.drawImage(beams,96+8*(x1-axis)/u,4*(52-m+start*length),8*(x2-x1)/u,4*(finish-start)*length,x1,y,x2-x1,size)
    }
   }
   start=finish;y=next
  }
  c.globalAlpha=1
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
  if(p==='night'||p==='rain'||prefs.rain)return;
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
 // Project a passing building's edge across the road in metres. Only the
 // sunward side casts a shadow. Tall sections are omitted on raised decks.
 function shadows(g,items,day){
  if(g.night||prefs.rain)return [];
  const dir=g.route.reverse?-1:1,extents=[];
  for(const o of items){
   if(o.z>g.dist+104)break;
   if(!o.art||o.x*dir<g.half||o.w<13||o.w>36||scenery.trees.includes(o.art))continue;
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
   const colours=k==='night'?['#334f98','#556ebb','#7478af','#35446f']:
    k==='rain'?['#415f84','#7690a4','#687b8e','#405168']:
    day?['#5882aa','#e19752','#c48e69','#46587c']:['#714886','#f88041','#ee9956','#514279'];
   lit={key,tint:ramp(c,0,0,0,h,colours)}
  }
  c.globalCompositeOperation='soft-light';c.fillStyle=lit.tint;
  c.globalAlpha=g.night?.48:day?.47:.64;c.fillRect(0,0,w,h);
  if(scale>.76)bloom(c,w,h,g.night,day,prefs.rain);
  c.restore()
 }
 return {sky,distance,shadows,shadowBand,pavement,finish}
})();
