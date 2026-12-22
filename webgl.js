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
