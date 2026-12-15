'use strict';
// A Canvas 2D lighting pass for the highway. It runs on the world layer only,
// so the cockpit, map, controls and speedometer keep their original contrast.
const cinema=(()=>{
 let glow,spread,lit;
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
  let wide=0,n=1;
  for(const t of list){
   if(a.z<t.start||a.z>t.end)continue;
   const edge=Math.min(1,(a.z-t.start)/3,(t.end-a.z)/3);
   wide=Math.max(wide,t.reach*(.85+.15*edge));n=t.dir
  }
  if(wide<.1)return;
  const far=n*(g.half-wide);
  strip(a,b,n*g.half,far,day?'#07193436':'#19193559');
  strip(a,b,far,far-n*.22,day?'#0b1a3019':'#14132b29')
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
 return {sky,distance,shadows,shadowBand,finish}
})();
