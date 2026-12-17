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
  // Pack all guardrails, median reflectors, bridge stays, supports and
  // underpasses into two batches. No per-segment scene graph churn.
  const shape=new T.BoxGeometry(),paint=new T.MeshLambertMaterial();
  function batch(count,cast){
    const mesh=new T.InstancedMesh(shape,paint,count);mesh.frustumCulled=false;
    mesh.castShadow=cast;mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count=0;scene.add(mesh);return mesh
  }
  const roadEdge=batch(1900,false),bridge=batch(680,true);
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
         if(seq%4===0)block(roadEdge,a,side*(R-.06),h-.13,0,.095,.098,.124,0xffe8ab)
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
  return {update}
 }
 return {local,build,cover}
})();
