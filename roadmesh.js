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
