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
   for(let j=0;j<=n;j++){
    const edge=j===0||j===n;
    if(!edge&&g.route.theme==='local')continue;
    const x=lane(j);
    c.fillStyle=edge?'#eee7cd':'#e6e7dc';c.fillRect(x-scale*.069,0,scale*.138,w*(edge?1:.43));
    for(let i=0;i<380;i++){
     c.fillStyle='#28293048';c.fillRect(x+(rnd()-.5)*.15*scale,rnd()*w,3*rnd(),12*rnd())
    }
    if(edge){
      const k=j===0?0:w;
      c.fillStyle=ramp(c,k,0,k+(j===0?1:-1)*scale,0,['#121118aa','#19192100']);
      c.fillRect(j===0?0:w-scale,0,scale,w)
    }
   }
   tex.needsUpdate=true
  }
  paint(null);
  const img=new Image();img.onload=()=>{paint(img);g.repaint=true};img.src='art/asphalt.jpg';
  // The detailed A4 road uses an independent linear micro-surface, so
  // the sunlight reads tiny tarmac grains rather than a flat photo decal.
  // One repeating 256px texture is shared for the full road, keeping mobile
  // footprint low; the colour texture and lane/road coordinates are unchanged.
  let surface=null;
  if(g.a4Sim){
    const micro=makeTile(256,256,(c,w,h)=>{
      const data=c.createImageData(w,h),rnd=generator(7351);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4,grain=rnd(),p=Math.round(76+grain*106+(grain>.93?40:0));
        data.data[i]=data.data[i+1]=data.data[i+2]=p;data.data[i+3]=255
      }
      c.putImageData(data,0,0)
    });
    surface=new T.CanvasTexture(micro);surface.wrapT=T.RepeatWrapping;
    surface.anisotropy=2
  }
  return new T.MeshStandardMaterial({map:tex,color:wet?0xaebaca:0xffefdc,
    roughness:wet?.29:.91,metalness:wet?.24:.015,envMapIntensity:wet?.9:.18,
    ...(surface?{bumpMap:surface,bumpScale:wet?.011:.019}:null)})
 }
 function build(T,g,scene){
  const R=g.half,n=160,span=2;
  const road=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array((n+1)*4),2).setUsage(T.DynamicDrawUsage),idx=[];
  for(let i=0;i<n;i++){const j=i*2;idx.push(j,j+1,j+2,j+2,j+1,j+3)}
  road.setAttribute('position',xyz);road.setAttribute('uv',uv);road.setIndex(idx);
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
  const roadEdge=batch(1900,false),bridge=batch(380,true);
  const dummy=new T.Object3D(),from=new T.Vector3(),to=new T.Vector3(),axis=new T.Vector3(0,0,1),tint=new T.Color();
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
    batch.setMatrixAt(batch.count,dummy.matrix);batch.setColorAt(batch.count++,tint.setHex(color))
  }
  function block(batch,a,x,y,z,w,h,depth,color){
    if(batch.count>=batch.instanceMatrix.count)return;
    dummy.position.set(a.x+x,a.y+y,a.z+z);dummy.rotation.set(0,0,0);
    dummy.scale.set(w,h,depth);dummy.updateMatrix();batch.setMatrixAt(batch.count,dummy.matrix);
    batch.setColorAt(batch.count++,tint.setHex(color))
  }
  function update(g,pos,far){
   roadEdge.count=bridge.count=0;
   const start=Math.floor((g.dist-(g.photo?.gl?116:22))/span)*span,steps=Math.min(n,Math.ceil((g.dist+far-start)/span));
   const features=g.path.features.filter(f=>f.to>start-12&&f.from<g.dist+far);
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
     const barrier=seq&1?0x3a3938:hosur||street?0xd3cbc2:0xe1aa47;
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
       if(seq%14===0){
         const s=deck?[-1,1]:[1];
         for(const sign of s)block(bridge,a,deck?sign*(R+.7):x,(y-1-a.elev)*.5,0,1.25,y+a.elev,1.6,0x96928b)
       }
     }
     if(g.works?.some(w=>z>w.start&&z<w.end))
       beam(roadEdge,a,b,0,[2*R,.024],.005,seq%3?0xa58565:0x92785c);
     a=b
   }
   // Clamp unrendered data to the final valid section before normal calculation.
   for(let i=steps+1;i<=n;i++){
     xyz.setXYZ(i*2,a.x-R,a.y,a.z);xyz.setXYZ(i*2+1,a.x+R,a.y,a.z)
   }
   road.setDrawRange(0,steps*6);xyz.needsUpdate=true;uv.needsUpdate=true;road.computeVertexNormals();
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
    }else if(['crossing','underpass','interchange'].includes(f.kind)){
     block(bridge,p,0,6.67,-2.7,2*R+49,1.58,9,0x8c8882);
     for(const sign of [-1,1])block(bridge,p,sign*(R+2.1),2.9,-2.1,1.5,6.33,2.1,0x9c9991)
    }
   }
   const end=g.route.length;
   if(end-g.dist<far)for(let j=0;j<2;j++)for(let i=0;i<22;i++)
     block(roadEdge,pos(end-j*.52),-R+(i+.5)*R/11,.024,0,R/11,.031,.53,(i+j)%2?0xffffff:0x14171d);
   for(const b of [roadEdge,bridge]){
     b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true
   }
  }
  return {update}
 }
 return {local,build}
})();
