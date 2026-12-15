'use strict';
// Perspective road surface, sampled in world space. Scenery is prerendered once.
const world=document.querySelector('#world'),ctx=world.getContext('2d',{alpha:false,desynchronized:true});
let W,H,raster,renderScale=1,trafficArt,lamps,glow,shade,roadNoise,signs,scenery,palette;
function resizeWorld(){
 raster=Math.min(window.devicePixelRatio||1,1.55,1520/innerWidth,Math.sqrt(1370000/innerWidth/innerHeight))*renderScale;
 W=world.width=Math.round(innerWidth*raster);H=world.height=Math.round(innerHeight*raster);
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
   c.fillStyle='#c1ff29';c.fillText('FINISH',450,61);c.font='700 40px Body,Arial';c.fillStyle='white';c.fillText(name,450,121,550)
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
 quad(a.x+a.u*x1,a.y-up*a.u+.7,b.x+b.u*x1,b.y-up*b.u,b.x+b.u*x2,b.y-up*b.u,a.x+a.u*x2,a.y-up*a.u+.7,c)
}
function side(a,b,x,lo,hi,color){
 quad(a.x+x*a.u,a.y-lo*a.u+1,b.x+x*b.u,b.y-lo*b.u,b.x+x*b.u,b.y-hi*b.u-.6,a.x+x*a.u,a.y-hi*a.u-.6,color)
}
function shadow(x,y,w){
 ctx.fillStyle='#080909af';ctx.beginPath();ctx.ellipse(x,y,w*.56,w*.088,0,0,Math.PI*2);ctx.fill()
}
function prepareWorld(g){
 if(!trafficArt){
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
 if(palette!==g.night){scenery=makeStreetscape(g.night);palette=g.night}
 if(g.route.theme==='local')for(const k of ['tan','spot','villa','scooter','court'])art(k);
 signs=new Map();g.blocks=new Map();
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
// Keep scenery in a moving window even on the 288 km concept loop.
function makeBlock(g,k){
 if(g.route.urban)return cityBlock(g,k);
 const items=[],R=g.half,r=generator((k+364)*135711+g.index*5519),pick=n=>Math.floor(r()*n);
 for(let j=0;j<12;j++){
  const z=k*120+j*10,b=k*12+j,theme=themeAt(g,z);
  const local=theme==='local',lake=theme==='lake',rural=theme==='country',ramp=g.route.deck==='double',airport=theme==='airport';
  const terminal=g.route.id==='airport'&&g.route.stops.at(-1)==='KIA Terminal 2'&&z>g.route.length-740;
  for(const n of [-1,1]){
   function sprite(a,x,w,offset=0,road=false,rise=0){
    items.push({art:a,z:z+offset,x:x*n,w,road,rise})
   }
   const waterside=lake&&n<0;
   const highrise=theme==='tech'||airport&&r()>.65;
   const urban=!(rural||waterside||airport&&!highrise||terminal);
   if(urban&&b%3===0){
    const variant=pick(3);
    const style=highrise?'tech':local&&b%6===0?'shops':r()>.45?'shops':'housing';
    const width=({tech:[26,32,22],housing:[18,21,19],shops:[21,22,19]})[style][variant];
    sprite(scenery[style][variant],R+width*.54+(local?2:highrise?7:4)+r()*5,width,r()*7)
   }
   if(!waterside&&r()<(terminal?.09:local?.85:airport?.66:rural?.43:.54)){
    const index=r()<(local?.09:g.route.group===4?.025:.24)?2:[0,1,3][pick(3)];
    const width=[13,10,9,12][index]*(.69+r()*.45);
    sprite(scenery.trees[index],R+width*(local?.28:.46)+1+r()*4,width,r()*7)
   }
   if(!local&&!waterside&&r()<(terminal?.9:.62))sprite(scenery.shrubs[pick(3)],R+4.6+r()*3,6+r()*2,r()*4);
   if(g.route.group!==4&&!terminal&&b%17===(n===1?8:3)&&!waterside&&!local)sprite(scenery.billboards[pick(3)],R+7.5,9.5,3);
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
function visibleItems(g,near,far){
 let items=[];
 for(const k of g.blocks.keys())if(k<Math.floor(near/120)||k>Math.floor(far/120))g.blocks.delete(k);
 for(let k=Math.max(0,Math.floor(near/120));k<=Math.floor(far/120);k++){
  if(!g.blocks.has(k))g.blocks.set(k,makeBlock(g,k));
  for(const it of g.blocks.get(k))if(it.z>near&&it.z<far)items.push(it)
 }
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
 for(let i=Math.max(0,g.hpIndex-1);i<g.holes.length&&g.holes[i].z<far;i++)if(g.holes[i].z>near)items.push(g.holes[i]);
 if(far>g.street?.hosur)hosurTraffic(g,near,far,items);
 for(const t of g.traffic)if(!t.passed&&t.z<far&&t.z>g.dist-.4)items.push(t);
 if(g.rival&&g.rival.z<far&&g.rival.z>=g.dist-.35&&!g.rival.finishTime)items.push(g.rival);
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
function drawStructure(g,p,f){
 const c=ctx,s=p.u,x=p.x,R=g.half;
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
    const post=n*(R+1.4)+(n>0&&p.z>=g.street?.hosur?8.35:0);
    c.fillStyle=dark?'#27262e':'#807972';c.fillRect(post-.65,-y,1.3,y+11);
    c.fillStyle=dark?'#44434b':'#aa9784';c.fillRect(post-.58,-y,.32,y+11);
    c.fillStyle=dark?'#30313d':'#786d63';c.fillRect(post-1.22,-y,2.44,1.2)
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
function place(g,o,p){
 const c=ctx,x=p.x+p.u*o.x;
 if(o.signal)return signalArt(g,o.signal,p);
 if(o.gate)return drawGate(g,o,p);
 if(o.structure)return drawStructure(g,p,o.structure);
 const img=o.type?trafficArt[o.type]:o.art;
 if(!img?.width)return;
 const sw=(o.w||widths[o.type])*p.u,sh=sw*img.height/img.width*(o.squash||1);
 let y=(o.type||o.road?p.y:p.ground)-(o.rise||0)*p.u;
 const extent=sw*.5+sh*Math.abs(o.lean||0);
 if(x+extent<0||x-extent>W||y-sh>H||y<0)return;
 if(o.rival){
  if(o.ghost)c.globalAlpha*=.55;
  const gap=o.z-g.dist;
  if(prefs.view==='cockpit')c.globalAlpha*=clamp((gap-1)/3,0,1);
  else if(Math.abs(o.x-g.x)<g.car.width)c.globalAlpha*=clamp(.28+gap*.13,.2,1);
  if(gap<0)c.globalAlpha*=clamp((gap+.35)/.35,0,1)
 }
 if(o.type||o.rival||o.opposing||o.w<2)shadow(x,y,sw);
 else if(o.squash&&o.z<g.dist+94){
  c.drawImage(g.street.shade,x-sw*.57,p.ground-sw*.06,sw*1.14,sw*.12)
 }else if(o.w>4&&o.z<g.dist+94){
  c.fillStyle='#10131c56';c.beginPath();c.ellipse(x,y,sw*.57,sw*.048,0,0,Math.PI*2);c.fill()
 }
 if(o.lean){
  c.save();c.transform(1,0,-o.lean,1,x,y);
  c.drawImage(img,-sw/2,-sh,sw,sh);
  c.restore()
 }else c.drawImage(img,x-sw/2,y-sh,sw,sh);
 if(o.rival)rivalTag(c,g,o,x,y-sh,sw);
 if((o.type||o.rival)&&g.night){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.56;
  if(['bike','swiggy','zomato'].includes(o.type))c.drawImage(glow,x-sw*.28,y-sh*.365-sw*.28,sw*.56,sw*.56);
  else for(const n of [-1,1])c.drawImage(glow,x+sw*n*.34-sw*.19,y-sh*.41-sw*.19,sw*.38,sw*.38);
  c.restore()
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
    c.fillStyle=night?'#535463':'#a98a73';c.fillRect(a.x+(x-1.15)*a.u,a.y-a.u*top,a.u*2.3,a.u*.52)
  }
 }
}
function cableBridge(a,b,R,f,project,seq,d,back,night){
 const c=ctx,mid=f.mid;
 if(mid-d+back<=0)return;
 const top=project(mid),height=35;
 for(let n of [-1,1]){
  if(seq%4===0&&Math.abs(a.z-mid)<145){
   const anchor=height-10*Math.abs(a.z-mid)/145;
   c.lineWidth=Math.max(1,a.u*.077);c.strokeStyle=night?'#a3b4ce':'#e7d1b7';c.beginPath();c.moveTo(a.x+n*(R+.11)*a.u,a.y);c.lineTo(top.x+(.43+4.5*(1-anchor/height))*n*top.u,top.y-top.u*anchor);c.stroke()
  }
  if(a.z<=mid&&b.z>mid){
    const x=top.x,y=top.y,s=top.u;
    quad(x+n*(R+1.65)*s,y,x+n*(R+.42)*s,y,x+n*.09*s,y-height*s,x+n*1.13*s,y-height*s,night?'#777f92':'#c3a690');
    c.fillStyle=night?'#c98737':'#745447';c.fillRect(x-5.2*s,y-10*s,10.4*s,1.25*s);
    c.fillStyle='#ff4620';c.fillRect(x+n*.88*s,y-35.31*s,.23*s,.31*s)
  }
 }
}
function drawFrame(g){
 const c=ctx,w=W,h=H,d=g.dist,idx=Math.floor(d),path=g.path,route=g.route,R=g.half;
 const aspect=w/h,portrait=aspect<1,rural=route.theme==='country',local=route.theme==='local',urban=route.urban,night=g.night;
 const light=lighting(),day=!night&&(light==='day'||light==='route'&&(rural||route.art==='sky1'));
 const shake=(g.flash*Math.sin(g.time*156)*.016+g.bump*Math.sin(g.time*65)*.014)*h;
 const speed=g.v/g.stats.top,cabin=prefs.view==='cockpit';
 const F=Math.min(w*(cabin?.87:1.03),h*(cabin?1.04:1.16))*(1-.055*speed-(g.boost?.065:0));
 const foot=h*(portrait?.737:.81),hor=h*(cabin?(portrait?.43:.39):portrait?.385:.363)+shake;
 const seat=g.car.id.startsWith('compass')?1.66:g.car.id==='macan'?1.68:g.car.id==='cayenne'?1.82:g.car.id.startsWith('q')?1.8:1.48;
 const camera=cabin?seat:portrait?clamp(2.12/aspect,3.6,5.9):3.43;
 const yaw=g.yaw||0,look=yaw*(cabin?.58:.14);
 const back=cabin?1.45:F*camera/(foot-hor),camX=(cabin?g.x+.2:g.x*(portrait?.88:.68)-yaw*.85)-g.vx*.028,dir=path.heading[idx];
 const baseX=path.x[idx]+(d-idx)*dir,baseY=path.y[idx]+(d-idx)*(path.y[idx+1]-path.y[idx]);
 const slope=(path.y[idx+16]-path.y[idx])/16;
 const far=265;
 function project(z){
  const m=z-d,k=Math.max(0,Math.floor(z)),s=F/Math.max(.1,back+m),u=Math.max(0,z-k);
  const dy=m>0?path.y[k]+(path.y[k+1]-path.y[k])*u-baseY:0;
  const dx=m>0?path.x[k]+path.heading[k]*u-baseX-(dir+look)*m:0;
  const elev=path.elev[k]+(path.elev[k+1]-path.elev[k])*u;
  const y=hor+(camera-dy+slope*Math.max(0,m))*s;
  return {z,x:w*.5+(dx-camX)*s,y,u:s,ground:y+elev*s,elev}
 }
 c.save();
 const sky=g.sky;
 c.fillStyle=night?'#11243e':day?'#97c6e5':'#f77850';c.fillRect(0,0,w,h);
 const nearAirport=route.id==='airport'&&route.stops.at(-1)==='KIA Terminal 2'&&!night?clamp((d-route.length+1430)/845,0,1):0;
 const skyH=hor+h*(.112-.036*nearAirport)+slope*F,skyW=Math.max(w*(1.12-nearAirport*.1),skyH*((route.group===4?3.48:portrait?2.6:4.2)*(1-nearAirport*.38)));
 const factor=(route.group===4?.69:route.art==='sky1'?.28:.55)-.22*dir+look*.22;
 if(sky.naturalWidth)c.drawImage(sky,-(skyW-w)*clamp(factor,0,1),0,skyW,skyH);
 const lake=themeAt(g,d)==='lake',terrain=night?'#151c20':rural?'#687e3e':day?'#7d8751':'#575845';
 c.fillStyle=terrain;c.fillRect(0,hor+.039*h+slope*F,w,h);
 if(lake){
   // The reservoir sits below the carriageway, with a reflected skyline.
   const edge=hor+.071*h+slope*F;
   c.save();c.beginPath();c.rect(0,edge,w*.5,h);c.clip();
   c.fillStyle=ramp(c,0,edge,0,edge+h*.37,night?['#233246','#13243a','#0e1723']:['#a1998b','#536a76','#283d4b']);c.fillRect(0,edge,w*.52,h);
   if(sky.naturalWidth){
    c.save();c.translate(0,edge*2);c.scale(1,-1);c.globalAlpha=night?.16:.29;
    c.drawImage(sky,-(skyW-w)*clamp(factor,0,1),0,skyW,skyH);c.restore()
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
 const rows=stations.map(project),items=visibleItems(g,near,d+far);
 const roadColor=night?['#282e3a','#282d37']:day?['#54575b','#52555a']:['#454650','#43444e'];
 const paint=night?'#c3c8cb':'#f0eee5',railDark=night?'#202531':day?'#353639':'#292831',railGold=night?'#bf8835':day?'#efaf28':'#dc9226';
 let ix=items.length-1;
 const workZones=g.works.filter(w=>w.end>=near&&w.start<=d+far);
 const nearby=path.features.filter(f=>f.to>=near&&f.from<d+far);
 for(let i=rows.length-2;i>=0;i--){
  const a=rows[i],b=rows[i+1],seq=Math.floor((a.z+.00001)/2),f=nearby.find(f=>a.z>=f.from&&a.z<f.to);
  const street=urban&&Math.abs(a.elev)<.24,land=local||street||a.elev<.05,cut=a.elev<-.1;
  const hosur=a.z>=g.street?.hosur;
  if(b.y<h+5){
   if(land&&!cut&&a.y>b.y)strip(a,b,lake?-R-1.45:-26,26,terrain);
   if((rural||route.theme==='airport')&&land&&!cut&&a.z<d+130&&!lake){
     const field=night?'#161c1a':(seq&4)?'#748944':'#778c46';
     strip(a,b,-30,30,field);
     if(seq%4===0)strip(a,b,-16,16,'#bca75922')
   }
   if(land&&!street&&a.z<d+70){
    if(local)for(const n of [-1,1])strip(a,b,n*R,n*(R+3.8),night?'#584941':'#ac806c',.12);
    else if(!cut)strip(a,b,-R-1.45,R+1.45,night?'#31323a':day?'#95866e':'#73614e')
   }
   strip(a,b,-R,R,roadColor[seq>>1&1]);
   if(hosur)hosurSurface(a,b,R,seq,night,street,roadColor[seq>>1&1],paint);
   else if(street)cityPavement(a,b,R,seq,night);
   const half=R-.49;
   if(!local&&((seq%6+6)%6<3||a.z>=d+142))
    for(let l=1;l<route.lanes;l++){
     const x=l*3.65-half;strip(a,b,x-.081,x+.081,paint)
    }
   if(a.z<d+97)for(const n of [-1,1]){
    strip(a,b,n*(half-.09),n*(half+.036),local?'#c8c1af':paint);
    strip(a,b,n*(half+.04),n*R,night?'#20252d':day?'#494b4c':'#383841');
    if(local&&seq%2===0)strip(a,b,n*R,n*(R+3.3),'#392a2b2d',.122);
    if(!local&&seq%9===0){c.fillStyle='#ffe895';c.fillRect(a.x+n*(half-.14)*a.u,a.y,a.u*.11,a.u*.038)}
   }
   if(!local&&night&&Math.abs((a.z%40)-1)<5)strip(a,b,-R,R,'#ffd89708');
   if(f&&(f.kind==='underpass'||f.kind==='crossing'||f.kind==='toll'||f.kind==='interchange')&&Math.abs(a.z-f.mid)<10)strip(a,b,-R,R,'#06081252');
   if(workZones.some(w=>a.z>=w.start&&a.z<w.end))gravel(c,a,b,R,seq,night);
   if(route.length>=a.z&&route.length<b.z){
    for(let k=0;k<20;k++)strip(a,b,-half+k*half/10,-half+(k+1)*half/10,k%2?'#fff':'#14151a')
   }
  }
  while(ix>=0&&items[ix].z>=a.z){
   const o=items[ix--],p=project(o.z),fade=clamp((o.z-d-110)/155,0,1);
   c.globalAlpha=1-fade*fade;
   if(o.hole)paintHole(c,p,o);
   else if(o.stopLine)strip(p,project(o.z+.5),-R+.49,R-.49,paint);
   else place(g,o,p);
   c.globalAlpha=1
  }
  if(b.y>h*1.5)continue;
  if(f?.kind==='bridge')cableBridge(a,b,R,f,project,seq,d,back,night);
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
     if(seq%5===0){c.fillStyle='#fff1ab';c.fillRect(a.x+n*(R-.06)*a.u,a.y-.53*a.u,.09*a.u,.07*a.u)}
    }
   }
  }
 }
 c.save();c.beginPath();c.rect(0,hor+h*.09,w,h);c.clip();
 const pattern=c.createPattern(roadNoise,'repeat');
 if(pattern){c.translate(0,(d*23)%420);c.fillStyle=pattern;c.fillRect(0,-420,w,h+420)}
 c.restore();
 if(night){
   const u=project(d+13);
   c.save();c.translate(u.x+g.x*u.u,u.y);c.scale(1,.28);
   const pool=c.createRadialGradient(0,0,1,0,0,u.u*6.8);
   pool.addColorStop(0,'#e8f5ff54');pool.addColorStop(.62,'#d2f0ff28');pool.addColorStop(1,'#b8dcff00');
   c.fillStyle=pool;c.fillRect(-w,-h,2*w,h*2);c.restore()
 }
 if(prefs.rain)drawWetRoad(c,w,h,g,project,hor,back);
 const haze=ramp(c,0,hor-h*.018,0,hor+h*.13,['#ffffff00',night?'#a7ccff14':day?'#e3edf534':'#ffb77626','#ffffff00']);
 c.fillStyle=haze;c.fillRect(0,hor-h*.018,w,h*.16);
 if(g.boost||speed>.91){
   const k=g.boost?.55:.13;c.save();c.lineWidth=1.25*raster;
   for(let j=0;j<54;j++){
     const a=j*2.39996,t=(j*.3353+d*.0063)%1,xx=Math.cos(a)*w,yy=Math.sin(a)*h;
     c.strokeStyle='rgba(211,245,255,'+k*t*.78+')';c.beginPath();c.moveTo(w/2+xx*(.29+t*.27),hor+yy*(.26+t*.31));c.lineTo(w/2+xx*(.38+t*.29),hor+yy*(.34+t*.38));c.stroke()
   }c.restore()
 }
 c.fillStyle=shade;c.fillRect(0,0,w,h);
 const p=project(d),car=g.sprite,cw=p.u*g.car.width*(g.boost?.95:1.04),ch=cw*(car.naturalHeight/(car.naturalWidth||1));
 if(!cabin&&car.naturalWidth){
   c.save();c.translate(p.x+g.x*p.u,foot+Math.sin(d*.54)*speed*.0012*h+shake*.38);
   c.save();c.scale(1,.22);const halo=c.createRadialGradient(0,-cw*.14,cw*.15,0,-cw*.14,cw*.68);
   halo.addColorStop(0,'#06070af2');halo.addColorStop(.57,'#060709cd');halo.addColorStop(1,'#00000000');
   c.fillStyle=halo;c.fillRect(-cw,-cw,cw*2,cw*2);c.restore();c.rotate(g.steer*.023+g.vx*.0025);c.transform(1,0,-g.steer*.055-yaw*.85,1,0,0);
   c.drawImage(car,-cw/2,-ch,cw,ch);
   if(g.brake||night){c.globalAlpha=g.brake?1:.37;
    c.globalCompositeOperation='lighter';
    for(let n of [-1,1])c.drawImage(glow,cw*n*.36-cw*.17,-ch*.56-cw*.17,cw*.34,cw*.34)
   }
   if(g.boost){c.globalAlpha=1;
     c.globalCompositeOperation='lighter';
     for(const n of [-1,1]){
       const fx=n*cw*.325,fy=-ch*.135;
       c.fillStyle=ramp(c,fx,fy,fx,ch*.37,['#ffffffed','#4ee9ff99','#196bff00']);
       c.beginPath();c.moveTo(fx-.04*cw,fy);c.lineTo(fx+.04*cw,fy);c.lineTo(fx+n*cw*.2,ch*.52);c.lineTo(fx+n*cw*.04,ch*.52);c.fill();
     }
   }
   c.restore()
 }
 if(prefs.rain)drawMonsoon(c,w,h,g,hor,cabin);
 if(cabin)drawCockpit(c,w,h,g);
 if(g.flash>0){c.fillStyle='rgba(255,71,35,'+g.flash*.64+')';c.fillRect(0,0,w,h)}
 c.restore()
}
