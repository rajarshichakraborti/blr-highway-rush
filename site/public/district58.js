'use strict';
// Draw the neighbourhood in the driver's local coordinate system. Road
// surfaces, crossing paint and kerbs are immutable after creation.
const district58=(()=>{
 const pi=Math.PI;
 // Pool the soft light discs and road reflections in two instanced draws.
 // The luminous faces share a texture and never create per-light shadows.
 function lightingRig(T,root,lamps,wet){
   const tile=makeTile(96,96,c=>{
    const radial=c.createRadialGradient(48,48,0,48,48,48);
    ['#fff','#ffffffe0','#ffffff52','#ffffff18','#ffffff00'].forEach((v,i)=>radial.addColorStop([0,.055,.22,.6,1][i],v));
    c.fillStyle=radial;c.fillRect(0,0,96,96)
   });
   const tex=new T.CanvasTexture(tile),mat=new T.Matrix4();
   for(const surface of [true,false]){
    const material=new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,
      opacity:surface?(wet?.51:.29):.82,depthWrite:false,toneMapped:false,side:T.DoubleSide});
    const planes=new T.InstancedMesh(new T.PlaneGeometry(),material,lamps.length);
    planes.name=surface?'Streetlight pools':'Lantern halos';
    lamps.forEach(([x,y,z,h,shade],i)=>{
     const stretch=wet?22:13;
     if(surface)mat.makeRotationX(-pi/2).scale(new T.Vector3(h?stretch:10,h?10:stretch,1));
     else mat.makeRotationY(h?pi/2:0).scale(new T.Vector3(3.5,3.5,1));
     mat.setPosition(x,surface?.046:y,z);planes.setMatrixAt(i,mat);planes.setColorAt(i,new T.Color(shade))
    });
    planes.computeBoundingSphere();root.add(planes)
   }
 }
 // Preserve room for landmarks off the carriageway. Reuse the same atlas,
 // architectural models and train as on the corresponding race corridors.
 function streets(s){
  const k=s.i,models=[],rail=-26;
  function add(kind,x,z,yaw=0,r=8){models.push({kind,x,z,yaw,r})}
  add(['bungalow','heritage','arcade'][k],17,25,-1.24);
  add(['market','coffee','market'][k],13.8,43,-1.15,4.5);
  add(['office','clock','arcade'][k],-17,-13,1.06,7);
  add(['villa','block','office'][k],18,-12,-1.24,8);
  add('metro',0,rail,0,91);
  const west=s.p.x[1],east=s.p.x[3],north=s.p.z[0],south=s.p.z[4];
  add(['office','relief','arcade'][k],west+15,s.p.z[2]+34,-pi/2);
  add(['bungalow','stadium','office'][k],east+30,north+34,-1.39,20);
  add(['villa','heritage','arcade'][k],west+18,north+25,-1.3);
  add('market',east+13,s.p.z[3]+24,-pi/2,4);
  add('coffee',west+13,s.p.z[1]+25,-pi/2,4);
  add(['market','block','arcade'][k],east+16,south+25,-1.15);
  add(['bungalow','office','market'][k],s.p.x[4]+16,s.p.z[1]+28,-1.15);
  add(['market','heritage','arcade'][k],s.p.x[0]+15,22,-1.2);
  return {models,rail}
 }
 function build(T,s,g){
   const {models,rail}=streets(s),lamps=[],lit=g.night||prefs.rain;
   const tint=[0xffc179,0x8edfff,0xffae68][s.i];
   const root=new T.Group(),paint=[],asphalt=[],blocks=[],signs=[],random=generator(811+s.i);
   root.name='District streets';
   function box(x,y,z,w,h,d,color){paint.push({x,y,z,w,h,d,color})}
   box(0,-.33,0,1400,.45,1300,g.night?0x182229:0x777963);
   // Carry the central viaduct on through the view beyond the cross streets.
   // Outer spans clear every approach to the ring road.
   for(const side of [-1,1]){
    box(side*236,7.195,rail,290,.81,4.67,g.night?0x626273:0xa4a5a2);
    box(side*236,7.65,rail,290,.31,4.83,g.night?0x9c978d:0xf0ead3);
    for(let j=102;j<379;j+=25){
     const x=side*j;
     if(s.p.x.some(v=>Math.abs(v-x)<11))continue;
     box(x,3.26,rail,1.4,7.14,2.02,0x92928e);box(x,6.53,rail,3.28,.54,4.15,0xbab9a7)
    }
   }
   for(const r of s.roads){
     const {a,b,h,length,width}=r,margin=width-.2;
     function ground(u,cross,y,w,d,H,color,batch=paint){
       batch.push({x:a.x+(h?u:cross),y,z:a.z+(h?cross:u),w:h?d:w,h:H,d:h?w:d,color})
     }
     ground(length/2,0,-.06+(h?.001:0),width*2,length+width*2,.12,0xffffff,asphalt);
     // Break both kerbs at intersections and leave the service apron open.
     for(const side of [-1,1]){
       for(let j=11;j<length-10;j+=2){
         if(side<0&&!h&&s.stops.some(p=>Math.abs(p.x+9-a.x)<1&&Math.abs(p.z-a.z-j)<14))continue;
         const tint=(j%4===1)?0xf1efdf:s.i===1?0x3273b0:0x313539;
         ground(j,side*(width+.22),.065,.5,1.99,.21,tint)
       }
       if(width>=6){
         ground(length*.5,side*margin,.009,.105,length-21,.012,0xc8c8bf);
         for(let j=16;j<length-13;j+=7)ground(j,side*width*.49,.01,.105,3.1,.014,0xebebdf)
       }
     }
     ground(length/2,0,.008,.135,length-21,.012,0xe9bb44);
     if(width>6)for(const u of [12,length-12]){
       for(let v=-width+1;v<width-.5;v+=1.25)ground(u,v,.012,.62,2.5,.008,0xd3d5c7);
       ground(u===12?14.2:u-2.2,u===12?width/2:-width/2,.008,width-.8,.32,.011,0xe1e2d6)
     }
     if(width<6)continue;
     // Lamps alternate sides along each street. The warm and cool pools
     // trace the carriageway without competing with the green destination.
     for(let j=18,n=0;j<length-12;j+=31,n++){
       const side=n%2?-1:1,edge=side*(width+1.05);
       if(!h&&Math.abs(a.z+j-rail)<4)continue;
       if(!h&&side<0&&s.stops.some(p=>Math.abs(p.x+9-a.x)<1&&Math.abs(p.z-a.z-j)<13))continue;
       ground(j,edge,3.67,.14,.14,7.49,0x39444d);
       ground(j,edge,.47,.35,.35,1.12,0x222b32);
       ground(j,edge-side*1.64,7.34,3.4,.16,.135,0x606567);
       ground(j,edge-side*3.16,7.25,1.23,.49,.21,0x364352);
       ground(j,edge-side*3.16,7.13,1.14,.42,.08,0xffebc7);
       if(lit)lamps.push([a.x+(h?j:edge-side*3.16),7.06,a.z+(h?edge-side*3.16:j),h,n%2?0xffe6bc:tint])
     }
     for(let j=16;j<length-12;j+=17)for(const sign of [-1,1]){
       const tree=random()<.4,extent=tree?width+2.8:width+13;
       const x=a.x+(h?j:sign*extent),z=a.z+(h?sign*extent:j);
       if(s.stops.some(d=>Math.abs(d.x-x)<20&&Math.abs(d.z-z)<18))continue;
       // Keep alleys, four-way junctions and entrances completely clear.
       if(s.roads.some(l=>l.h!==h&&x>l.a.x-l.width-8&&x<l.b.x+l.width+8&&z>l.a.z-l.width-8&&z<l.b.z+l.width+8))continue;
       if(Math.abs(z-rail)<(tree?6:12))continue;
       if(models.some(b=>b.kind!=='metro'&&Math.hypot(b.x-x,b.z-z)<b.r+(tree?3.5:10)))continue;
       if(blocks.some(b=>Math.hypot(b.x-x,b.z-z)<(tree||b.tree?6:16)))continue;
       const kind=tree?'trees':j<28?'shops':random()<.47?'housing':'tech',list=scenery[kind];
       const art=list[Math.floor(random()*list.length)],o={art,w:tree?10:18,x,z};
       const id=cityScape.key(o,g);if(id)blocks.push({o,id,tree,x,z,yaw:h?(sign===1?pi:0):-sign*pi/2})
     }
   }
   for(let j=0;j<s.stops.length;j++){
     const d=s.stops[j],pump=d.type==='pump',x=d.x,z=d.z;
     box(x-1,-.015,z,9.9,.068,23,0x666a65);
     box(x-1,.038,z-8,9.9,.065,.19,0xf0de77);
     box(x-1,.038,z+8,9.9,.065,.19,0xf0de77);
     box(x-11,2.95,z,10,6,18,pump?0xd9e0df:0xb68e6e);
     for(let k=-1;k<=1;k++){
       box(x-5.92,1.75,z+k*5.05,.18,3.5,4.7,g.night?0xe6b865:0x304a54);
       box(x-5.63,3.5,z+k*5.05,1.1,.22,5.08,pump?0x197eb4:0x295a57)
     }
     if(d.type==='cafe'){
       const colors=[0x198176,0xc53629,0xd97919];
       for(let i=-8;i<=8;i++){
        box(x-5.03,3.42,z+i,2.04,.21,1,i%2?colors[s.i]:0xf7d397);
        box(x-4.12,3.21,z+i,.17,.27,1,i%2?colors[s.i]:0xf7d397)
       }
       for(const k of [-1,1]){
        box(x-5.16,1.15,z+5*k,1.56,.16,4.41,0xac7744);
        box(x-4.99,1.96,z+5*k,.12,1.39,.11,0x324352);
        box(x-5.32,5.94,z+5*k,1.44,.19,7.56,colors[s.i]);
        if(lit)lamps.push([x-4,2.9,z+5*k,false,0xffa34b])
       }
     }
     if(pump){
      box(x-1,5.35,z,10.6,.39,18,0xebc337);
      box(x-1,5.04,z,10.6,.23,18,0x2673a4);
      for(const k of [-6,6]){box(x-4,2.55,z+k,.38,5.1,.38,0xe3e3ee);box(x-4,.83,z+k,1.25,1.6,1.28,0x247995)}
     }
     const tile=makeTile(512,128,c=>{
       c.fillStyle=pump?'#15417c':'#123d3e';c.fillRect(0,0,512,128);
       c.fillStyle='#cefc45';c.fillRect(0,0,92,128);c.fillStyle='#102134';c.font='bold 61px sans-serif';c.textAlign='center';c.fillText(j+1,46,83);
       c.fillStyle='#fffcf1';c.font='bold 42px sans-serif';c.fillText(d.name,303,62,384);
       c.fillStyle='#b4d5d2';c.font='bold 23px sans-serif';c.fillText(pump||d.type==='work'?'SERVICE  /  REPAIR':'PARK TO CHECK IN',303,101,380)
     });
     signs.push({tile,x:x-5.75,z,y:3.68,a:pi/2});
     for(const k of [-1,1]){
       box(x-3.3,1.7,z+k*9,.13,3.4,.13,0x4d5354);
       signs.push({tile,x:x-3.3,z:z+k*9,y:2.7,a:k>0?0:pi})
     }
   }
   function batch(items,material){
     const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length),mat=new T.Matrix4();
     for(const [i,b] of items.entries()){
      mat.makeScale(b.w,b.h,b.d);mat.setPosition(b.x,b.y,b.z);mesh.setMatrixAt(i,mat);mesh.setColorAt(i,new T.Color(b.color))
     }
     mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh)
   }
   const tile=makeTile(256,256,c=>{
    c.fillStyle=g.night?'#555b67':'#717372';c.fillRect(0,0,256,256);
    const img=c.getImageData(0,0,256,256);
    for(let i=0;i<img.data.length;i+=4){const v=(random()-.5)*31;for(let j=0;j<3;j++)img.data[i+j]+=v}
    c.putImageData(img,0,0)
   });
   const texture=new T.CanvasTexture(tile);texture.colorSpace=T.SRGBColorSpace;
   texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(3,4);texture.anisotropy=2;
   batch(asphalt,new T.MeshStandardMaterial({map:texture,roughness:prefs.rain?.37:.88,metalness:prefs.rain?.24:.025}));
   batch(paint,new T.MeshLambertMaterial());
   if(lamps.length)lightingRig(T,root,lamps,prefs.rain);
   return {root,blocks,signs,models,rail}
 }
 function draw(T,g,get,board,shadowAt,far,dt){
   const s=g.roam,scene=get('freeDistrict',()=>build(T,s,g));
   const c=Math.cos(s.a),v=Math.sin(s.a);
   function relative(p){const x=p.x-s.x,z=p.z-s.z;return {x:c*x+v*z,y:0,z:-v*x+c*z,yaw:s.a,slope:0}}
   function seen(p,w=14){return p.z<w&&p.z>-far-w&&Math.abs(p.x)<w+Math.max(0,10-p.z)*1.12}
   scene.root.rotation.y=s.a;scene.root.position.set(-c*s.x-v*s.z,0,v*s.x-c*s.z);
   if(typeof local54!=='undefined'&&local54.build){
     const place=(kind,p,y,yaw)=>{
       const m=get('borough/'+kind,()=>local54.build(T,s.p.city,!!g.night,kind,10)).root;
       m.position.set(p.x,y,p.z);m.rotation.y=yaw+s.a
     };
     for(const b of scene.models){
       const p=relative(b);
       if(seen(p,b.r+9))place(b.kind,p,0,b.yaw)
     }
     // Opposite-direction trains alternate. The wrap is outside the map.
     const phase=(g.time*13.7+360)%1440;
     const train=relative({x:360-Math.abs(phase-720),z:scene.rail});
     if(seen(train,23))place('train',train,7.99,0)
   }
   for(const b of scene.blocks){
    const p=relative(b);
    if(!seen(p,22))continue;
    const m=get('district/'+b.id,()=>({root:cityScape.make(T,b.o,g)})).root;
    m.position.set(p.x,0,p.z);m.rotation.y=b.yaw+s.a
   }
   for(const t of scene.signs){
    const p=relative(t);if(!seen(p)||p.z<-107)continue;
    p.y=t.y;const w=t.a===pi/2?8.3:4.9;
    board(t.tile,p,w,w/4,t.a)
   }
   const d=s.stops[s.goal],p=relative(d);
   if(seen(p)){
    const h=get('bay',()=>{
     const root=new T.Group(),mat=new T.MeshBasicMaterial({color:0xbdff32,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide});
     const ring=new T.Mesh(new T.RingGeometry(2.95,3.35,48),mat);ring.rotation.x=-pi/2;ring.position.y=.12;
     const pin=new T.Mesh(new T.ConeGeometry(.82,1.35,6),mat);pin.rotation.z=pi;
     root.add(ring,pin);return {root,pin}
    });h.root.position.set(p.x,0,p.z);h.pin.position.y=3.5+.23*Math.sin(g.time*2.6)
   }
   for(const t of s.fleet){
    const p=relative(t);if(!seen(p))continue;
    const distant=p.z<-64;
    const m=get('cross/'+t.type+'/'+distant,()=>roadCars3D.create(T,t,g,distant));
    p.yaw=s.a-t.heading;m.root.position.set(p.x,.013,p.z);m.root.rotation.y=p.yaw;m.update(t,g,dt);
    shadowAt(p,t.type==='bus'?2.6:t.type==='bike'||t.type==='swiggy'?.84:1.86,roadCars3D.length(t))
   }
 }
 return {draw,build}
})();
