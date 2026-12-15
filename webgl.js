'use strict';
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
   const config={antialias:true,powerPreference:'high-performance',alpha:true,stencil:false};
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
   // Sky, shop windows and amber streaks reflected in the coat and glass.
   const night=g.night,random=generator(52+g.route.i);
   const tile=makeTile(512,256,(c,w,h)=>{
     c.fillStyle=ramp(c,0,0,0,139,night?['#13254f','#224171','#8497cd']:day?['#3876ba','#a3d4e7','#fffefa']:['#554778','#dd8c7a','#ffeed2']);
     c.fillRect(0,0,w,h);
     if(g.sky?.naturalWidth){
       c.globalAlpha=.5;c.drawImage(g.sky,0,0,g.sky.naturalWidth,g.sky.naturalHeight*.54,0,0,w,128);c.globalAlpha=1
     }
     for(let x=0;x<w;){
       const width=8+Math.floor(random()*32),y=66+Math.round(random()*50);
       c.fillStyle=night?'#17213b':random()>.5?'#4d647c':'#2b3b47';c.fillRect(x,y,width,142-y);
       for(let i=0;i<5;i++)for(let j=y+3;j<133;j+=7){
         c.fillStyle=random()>.65?(night?'#ffde9c':'#c9eaff'):'#202e3b';
         c.fillRect(x+1+width*i/5,j,width/5-1,3)
       }
       x+=width+1+Math.floor(random()*17)
     }
     c.fillStyle=night?'#202434':'#484547';c.fillRect(0,135,w,121);
     c.fillStyle=night?'#f0db9c':'#fff7dd';
     for(let i=0;i<5;i++)c.fillRect(32+i*104,54+i*5,40,5)
   });
   const t=new T.CanvasTexture(tile);t.colorSpace=T.SRGBColorSpace;
   t.mapping=T.EquirectangularReflectionMapping;return t
 }
 function init(T,g,day,quality){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,W/H,.14,355);
  active={scene,path:g.path,car:g.car,day,night:g.night,wet:prefs.rain,blocks:g.blocks,t:g.time};
  const night=g.night,wet=prefs.rain;
  scene.environment=probe(T,g,day);scene.environmentIntensity=night?.65:wet?.62:.79;
  scene.fog=new T.FogExp2(night?0x172945:wet?0x8799ad:day?0xc7dce5:0xeeb898,night?.0108:wet?.012:.0089);
  scene.add(new T.HemisphereLight(night?0xa9bde2:wet?0xe1efff:day?0xe3f3ff:0xfff3ec,
   night?0x39304c:0xa3a4ad,night?1.25:wet?1.92:1.84));
  const sun=new T.DirectionalLight(night?0xa8c6ff:day?0xfff2de:0xffce98,night?1.12:wet?1.22:day?2.35:2.22);
  sun.position.set(25,night?36:day?41:22,-35);sun.target.position.set(0,0,-14);scene.add(sun,sun.target);
  const shadows=quality>0&&!wet;
  driver.shadowMap.enabled=shadows;sun.castShadow=shadows;
  const size=quality>1?1536:768;
  sun.shadow.mapSize.set(size,size);Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-26,top:26,near:.5,far:103});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.043;sun.shadow.bias=-.00025;
  const lamp=new T.SpotLight(0xe4efff,night?460:wet?128:0,47,.49,.59,1.55);
  if(night||wet)scene.add(lamp,lamp.target);
  const player=rushCar.build(T,g.car);scene.add(player.root);
  const road=rushRoad.build(T,g,scene);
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
  function mark(p,width,length,mat,rise=.034){
    const m=get('mark',()=>({root:new T.Mesh(surface,mat)})).root;
    m.material=mat;m.position.set(p.x,p.y+rise,p.z);
    m.rotation.set(p.slope,p.yaw,0,'YXZ');m.scale.set(width,1,length)
  }
  function shadowAt(p,width,length){
    mark(p,width*1.73,length*1.43,ao,.031)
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
  function props(o,pos,dt,far){
   const m=o.z-g.dist,p=pos(o.z,o.x||0);
   if(o.hole){
    const tex=tile('hole'+o.seed%5,()=>makeTile(320,224,c=>paintHole(c,{x:160,y:112,u:100},{seed:o.seed,x:0})));
    mark(p,3.2,3.45,picture(tex));return
   }
   if(o.stopLine){mark(p,g.half*2-.7,.45,pin);return}
   if(o.gate||o.signal||o.speedCheck||o.structure){overhead(o,p);return}
   if(o.streetUser||o.type||o.rival||o.opposing){
    const u=o.streetUser||o,kind=u.type,side=u.side||0;
    if(m<-2&&Math.abs(p.x-g.x)<(u.w||widths[kind]||2)*.56+.8)return;
    if(o.rival&&(o.ghost||g.multi)&&Math.abs(o.x-g.x)<g.car.width&&Math.abs(m)<4.8)return;
    const key='car/'+roadCars3D.key(u),length=roadCars3D.length(u);
    const model=get(key,()=>roadCars3D.create(T,u,g));
    const root=model.root;
    root.position.set(p.x,p.y+.023,p.z);
    const face=o.opposing||kind==='ebike'?Math.PI:['person','scooter','cycle'].includes(kind)?side*Math.PI/2:0;
    const drift=clamp((u.prevX==null?0:(u.x-u.prevX)*6)+(u.yaw||0),-.28,.28);
    root.rotation.set(p.slope,p.yaw+face-drift,clamp(-(u.lean||0),-.13,.13),'YXZ');
    model.update(u,g,dt);
    const width=u.w||widths[kind]||u.car?.width||1.9;
    if(m<68)shadowAt(p,width,face===Math.PI/2||face===-Math.PI/2?.72:length);
    if(m>1&&(o.rival||o.hornUntil>g.trafficFlow?.time||o===g.pursuit))
     tags.push({o,p,width,height:kind==='thar'||kind==='creta'?2.04:1.7});
    return
   }
   const key=cityScape.key(o,g);
   const base=pos(o.z,o.x||0,o.rise||0,!o.road);
   if(key){
    if(m>far*.74&&/^(tree|hedge|lamp)/.test(key))return;
    const root=get(key,()=>({root:cityScape.make(T,o,g)})).root;
    root.position.set(base.x,base.y,base.z);root.rotation.y=base.yaw;
    if(key.startsWith('lamp')&&night&&m<65){
      const a=pos(o.z,o.x-Math.sign(o.x)*1.85);
      mark(a,6,11,lightPool,.042)
    }
    return
   }
   if(o.art?.width){
    const h=o.w*o.art.height/o.art.width*(o.squash||1);
    const wall=o.landmark||o.banner;
    board(o.art,base,o.w,h,wall?-.13*Math.sign(o.x):0,wall)
   }
  }
  const lightPool=new T.MeshBasicMaterial({map:picture(exposure.warm).map,color:0xffd999,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.32});
  const rear=new T.MeshBasicMaterial({map:picture(exposure.red).map,color:0xff6655,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  function draw(view){
    // Scrubbing swaps only the render pose. Keep one GPU scene per race.
    g=view;
    const dt=g.photo?0:clamp(g.time-active.t,0,.2);if(!g.photo)active.t=g.time;
    tick++;for(const b of banks.values())b.used=0;
    tags.length=0;
    const w=W,h=H,portrait=w<h,aspect=w/h,photo=g.photo?.gl?g.photo:null,cabin=!photo&&prefs.view==='cockpit';
    if(canvas.width!==w||canvas.height!==h){
     driver.setSize(w,h,false);skyCanvas.width=w;skyCanvas.height=h
    }
    const speed=clamp(g.v/215,0,1.5),pitch=clamp(g.longG||0,-1,1),yaw=g.yaw||0;
    const jolt=h*(g.flash*Math.sin(g.time*149)*.015+g.bump*Math.sin(g.time*65)*.012);
    const surge=g.surge=(g.surge||0)+((g.boost?1:0)-(g.surge||0))*(1-Math.exp(-10*dt));
    const F=Math.min(w*(cabin?.89:1.06),h*(cabin?1:1.21))*(1-.086*speed-.05*surge);
    const horizon=h*((cabin?.397:portrait?.375:.354)+.014*pitch)+jolt;
    const height=cabin?(g.car.weight>=1950?1.65:1.38):portrait?clamp(1.405/aspect,2.48,4.9):2.32;
    const back=cabin?.28:2.32+F*height/(h*(portrait?.735:.822)-horizon);
    const camX=cabin?g.x+.29:g.x*(portrait?.9:.77)-g.vx*.059-yaw*.92;
    const {pos,slope,dir}=rushRoad.local(g,yaw*(cabin?.61:.13));
    camera.fov=360/Math.PI*Math.atan(h/(2*F));camera.aspect=aspect;
    camera.position.set(camX,height,back);camera.rotation.set(0,0,0);
    camera.setViewOffset(w,h,0,h*.5-horizon,w,h);camera.updateProjectionMatrix();
    let skyline=horizon+slope*F,pan=dir;
    if(photo){
      const angle=photo.yaw*Math.PI/180,elev=photo.elevation,r=6.4;
      // Orbit in the rebased world with an uncropped perspective lens.
      camera.clearViewOffset();camera.aspect=aspect;
      const aperture=Math.max(.4,.52/aspect)/photo.zoom;
      camera.fov=360/Math.PI*Math.atan(aperture);
      camera.position.set(g.x+Math.sin(angle)*r*Math.cos(elev),.8+r*Math.sin(elev),Math.cos(angle)*r*Math.cos(elev));
      camera.lookAt(g.x,.8,0);camera.updateProjectionMatrix();
      skyline=clamp(h*.5*(1-Math.tan(elev)/aperture),.06*h,.8*h);
      pan+=Math.sin(angle)*.85
    }
    const sky=skyCanvas.getContext('2d');
    sky.save();sky.fillStyle=night?'#142139':day?'#a6c2db':'#ffab79';sky.fillRect(0,0,w,h);
    if(photo){sky.fillStyle='#'+scene.fog.color.getHexString();sky.fillRect(0,skyline,w,h)}
    drawHorizon(sky,g,w,h,skyline,pan,day);sky.restore();
    const far=photo?175:renderScale<.76?146:quality>1?244:191;
    road.update(g,pos,far);
    const items=visibleItems(g,g.dist-(photo?115:Math.max(10,back)),g.dist+far,true);
    for(const o of items)props(o,pos,dt,far);
    player.root.visible=!cabin;
    const aim=clamp(yaw+.012*g.vx+.034*g.steer,-.54,.54),p=pos(g.dist,g.x);
    player.root.position.set(g.x,.024,0);player.root.rotation.set(p.slope,-aim,0,'YXZ');
    player.update(g,dt);
    if(!cabin){
      shadowAt(p,g.car.width,4.72);
      if(g.brake||g.assistBraking||night){
        rear.opacity=g.brake||g.assistBraking?.84:.27;
        for(const s of [-1,1])mark(pos(g.dist-2.54,g.x+s*.67-aim*2.24),.98,wet?3.5:1.42,rear,.046)
      }
    }
    if(g.skids)for(let i=1;i<g.skids.length;i++){
     const a=g.skids[i-1],b=g.skids[i];
     if(g.dist-b.z>back+3||b.z-a.z>1)continue;
     for(const s of [-1,1])mark(pos(b.z-1.74,b.x+s*.74),.14,.54,flat,.04)
    }
    lamp.position.set(g.x+aim*1.7,.92,-1.83);lamp.target.position.set(aim*10+g.x,0,-13);
    if(shadows&&renderScale<.7&&sun.castShadow){sun.castShadow=false;driver.shadowMap.enabled=false}
    for(const b of banks.values())for(let i=b.used;i<b.slots.length;i++)b.slots[i].root.visible=false;
    if(tick%180===0)for(const [image,v] of pictures){
      if(v.tick<tick-180&&image!==exposure.contact&&image!==exposure.warm&&image!==exposure.red){
        v.mat.map.dispose();v.mat.dispose();pictures.delete(image)
      }
    }
    driver.render(scene,camera);
    const c=ctx;
    c.clearRect(0,0,w,h);c.save();
    try{
      c.fillStyle=shade;c.globalAlpha=.56;c.fillRect(0,0,w,h);c.globalAlpha=1;
      if(photo){if(wet)drawMonsoon(c,w,h,g,skyline,false);return}
      for(const {o,p,width,height} of tags){
        const scale=F/(back-p.z);
        if(scale>0)vehicleTag(c,g,o,w/2+(p.x-camX)*scale,horizon+(camera.position.y-p.y-height)*scale,width*scale)
      }
      if(!cabin&&g.damage?.total>0){
        const cw=g.car.width*F/(back-2.32);
        c.save();c.translate(w/2+(g.x-camX)*F/(back-2.32),horizon+height*F/(back-2.32));
        damageArt.steam(c,g,cw,cw*.8);c.restore()
      }
      if(surge>.01){
        const tint=ramp(c,0,0,w,0,['#2dcaee63','#76fdff00','#76fdff00','#2dcaee63']);
        c.fillStyle=tint;c.globalAlpha=surge;c.fillRect(0,0,w,h);c.globalAlpha=1
      }
      if(wet)drawMonsoon(c,w,h,g,horizon,cabin);
      if(cabin&&g.damage?.total>0)damageArt.windscreen(c,g,w,h);
      if(cabin)drawCockpit(c,w,h,g);
      if(g.flash>0){c.fillStyle='rgba(255,71,35,'+g.flash*.64+')';c.fillRect(0,0,w,h)}
    }finally{c.restore()}
  }
  Object.assign(active,{draw,camera,player});
  active.dispose=()=>{
    for(const {mat} of pictures.values()){mat.map.dispose();mat.dispose()}
    for(const m of [pin,ao,flat,lightPool,rear])m.dispose();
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
     if(!active||active.path!==g.path||active.car!==g.car||active.blocks!==g.blocks||active.night!==g.night||active.day!==day||active.wet!==prefs.rain){
       release();
       init(THREE,g,day,innerWidth>=960?2:1)
     }
     world.style.background='transparent';canvas.hidden=skyCanvas.hidden=false;
     active.draw(g);
     if(world.dataset.renderer!=='webgl2'){
       world.dataset.renderer='webgl2';world.setAttribute?.('aria-label','Highway racing game · WebGL 2')
     }
     return true
   }catch(e){return fallback(g,e)}
 }
 return {draw,release,unavailable:()=>blocked}
})();
