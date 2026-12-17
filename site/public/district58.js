'use strict';
// Draw the neighbourhood in the driver's local coordinate system. Road
// surfaces, crossing paint and kerbs are immutable after creation.
const district58=(()=>{
 const pi=Math.PI;
 function build(T,s,g){
   const root=new T.Group(),paint=[],asphalt=[],blocks=[],signs=[],random=generator(811+s.i);
   root.name='District streets';
   function box(x,y,z,w,h,d,color){paint.push({x,y,z,w,h,d,color})}
   box(0,-.33,0,1400,.45,1300,g.night?0x182229:0x777963);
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
     for(let j=16;j<length-12;j+=17)for(const sign of [-1,1]){
       const tree=random()<.4,extent=tree?width+2.8:width+13;
       const x=a.x+(h?j:sign*extent),z=a.z+(h?sign*extent:j);
       if(s.stops.some(d=>Math.abs(d.x-x)<20&&Math.abs(d.z-z)<18))continue;
       // Keep alleys, four-way junctions and entrances completely clear.
       if(s.roads.some(l=>l.h!==h&&x>l.a.x-l.width-8&&x<l.b.x+l.width+8&&z>l.a.z-l.width-8&&z<l.b.z+l.width+8))continue;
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
   return {root,blocks,signs}
 }
 function draw(T,g,get,board,shadowAt,far,dt){
   const s=g.roam,scene=get('freeDistrict',()=>build(T,s,g));
   const c=Math.cos(s.a),v=Math.sin(s.a);
   function relative(p){const x=p.x-s.x,z=p.z-s.z;return {x:c*x+v*z,y:0,z:-v*x+c*z,yaw:s.a,slope:0}}
   function seen(p,w=14){return p.z<w&&p.z>-far-w&&Math.abs(p.x)<w+Math.max(0,10-p.z)*1.12}
   scene.root.rotation.y=s.a;scene.root.position.set(-c*s.x-v*s.z,0,v*s.x-c*s.z);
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
