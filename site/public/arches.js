'use strict';
// Both renderers use the same lane-centred cross section and chevron footprint.
// The gate is a hologram, not a collision object. It never enters traffic AI.
const rushArches=(()=>{
 const unit=v=>Math.min(1,Math.max(0,v));
 const reduced=()=>typeof rushFeel!=='undefined'?rushFeel.calm():!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const height=3.92,margin=.19,flatHeight=height+.40;
 const frame=[[-.5,0],[-.5,height-.48],[-.35,height],[.35,height],[.5,height-.48],[.5,0]];
 const pad=[[-.43,-.4],[0,.38],[.43,-.4],[.43,.04],[0,.90],[-.43,.04]];
 const count=5;
 function objects(g,list,near,far){
   const arcade=g.arcade;
   if(!arcade?.gates?.length)return;
   // Markers share the actual road's depth ordering in classic mode. WebGL
   // reuses the list but uses its depth buffer for cars, bridges and railings.
   const end=Math.min(far,g.dist+145);
   for(const gate of arcade.gates){
     if(gate.z>end)break;
     if(gate.z<g.dist||gate.z<=near||gate.index<arcade.next)continue;
     list.push({arch:gate,x:gate.x,z:gate.z});
     for(let i=0;i<count;i++){
       const z=gate.z-1.3-i*2.18;
       if(z>near+.55)list.push({arch:gate,x:gate.x,z,strip:i})
     }
   }
 }
 function fade(g,o){
   const distance=o.arch.z-g.dist;
   const alpha=unit((145-distance)/36)*(o.arch.index===g.arcade.next?1:.56);
   if(o.strip===undefined)return alpha*(.6+.4*unit(distance/3));
   const pulse=reduced()?1:.82+.18*Math.cos(g.time*7+o.strip*1.2);
   return alpha*pulse*(1-.119*o.strip)
 }
 let artwork;
 function face(){
   if(artwork)return artwork;
   // Bake the halo and light tubes once in high resolution. The same map is
   // used on top of the physical arch in WebGL, with a transparent interior.
   artwork=makeTile(512,512,(c,w,h)=>{
     const sx=w/(1+2*margin),sy=h/flatHeight;
     c.lineJoin='bevel';c.lineCap='butt';
     c.beginPath();
     for(const [x,y] of frame)c.lineTo(w/2+x*sx,h-y*sy);
     c.shadowColor='#06efff';c.shadowBlur=25;
     for(const [line,color] of [[37,'#00c7fe54'],[23,'#031e37'],[17,'#0db8ea'],[11,'#53ffff'],[4,'#f6ffff']]){
       c.lineWidth=line;c.strokeStyle=color;c.stroke();c.shadowBlur=line>20?14:0
     }
     for(const side of [-1,1]){
       const x=w/2+side*sx*.5;
       c.fillStyle='#072442';c.fillRect(x-13,h-36,26,36);
       c.fillStyle='#72ffff';c.fillRect(x-10,h-29,20,6);
       c.fillStyle='#e4ffff';c.fillRect(x-10,h-18,20,6);
       for(let j=0;j<4;j++){
         const y=h-64-j*78;
         c.strokeStyle='#31fcff';c.lineWidth=4;
         c.beginPath();c.moveTo(x+side*24,y);c.lineTo(x+side*24,y-37);c.stroke()
       }
     }
     // Twin forward chevrons on the crown keep the lane legible at distance.
     c.translate(w/2,h-height*sy);
     c.fillStyle='#04273d';c.beginPath();c.moveTo(-61,-16);c.lineTo(-43,31);
     c.lineTo(43,31);c.lineTo(61,-16);c.closePath();c.fill();
     c.strokeStyle='#6affff';c.lineWidth=3;c.stroke();
     for(const x of [-25,0,25]){
       c.beginPath();c.moveTo(x-10,15);c.lineTo(x,0);c.lineTo(x+10,15);
       c.lineWidth=7;c.strokeStyle=x?'#37f4ff':'#faffff';c.stroke()
     }
   });
   return artwork
 }
 function classic(c,g,o,p,project){
   const f=fade(g,o);if(!f)return;
   const w=o.arch.w;
   c.save();c.globalAlpha=f;
   if(o.strip===undefined){
     const a=(1+margin*2)*w*p.u,h=flatHeight*p.u;
     c.drawImage(face(),p.x+o.x*p.u-.5*a,p.y-h,a,h)
   }else{
     c.beginPath();
     for(const [x,z] of pad){
       const q=project(o.z+z);
       c.lineTo(q.x+(o.x+x*w)*q.u,q.y-.047*q.u)
     }
     c.closePath();c.lineJoin='round';c.lineWidth=Math.max(.8,p.u*.11);
     c.strokeStyle='#012341';c.stroke();c.fillStyle='#13ecf7';c.fill();
     c.lineWidth=Math.max(.45,p.u*.034);c.strokeStyle='#defeff';c.stroke()
   }
   c.restore()
 }
 function mesh(T){
   const root=new T.Group();
   // A real extruded arch, with angled shoulders and a continuous luminous
   // fascia. One pooled geometry per visible gate, no per-frame tessellation.
   const s=new T.Shape();
   s.moveTo(-.527,0);s.lineTo(-.527,height-.46);s.lineTo(-.363,height+.085);
   s.lineTo(.363,height+.085);s.lineTo(.527,height-.46);s.lineTo(.527,0);
   s.lineTo(.476,0);s.lineTo(.476,height-.52);s.lineTo(.337,height-.075);
   s.lineTo(-.337,height-.075);s.lineTo(-.476,height-.52);s.lineTo(-.476,0);s.closePath();
   const body=new T.MeshBasicMaterial({color:0x049abf,transparent:true,toneMapped:false,fog:false});
   const rim=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:false}),body);
   rim.position.z=-.11;root.add(rim);
   const tex=new T.CanvasTexture(face());tex.colorSpace=T.SRGBColorSpace;
   const glass=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,fog:false});
   const front=new T.Mesh(new T.PlaneGeometry(1+margin*2,flatHeight),glass);
   front.position.set(0,flatHeight*.5,.122);
   front.renderOrder=2;root.add(front);
   return {root,body,glass}
 }
 function roadPad(T){
   const shape=new T.Shape();
   for(const [i,[x,y]] of pad.entries())i?shape.lineTo(x,y):shape.moveTo(x,y);
   shape.closePath();
   const body=new T.MeshBasicMaterial({color:0x2df9ff,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,fog:false});
   const root=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),body);
   return {root,body}
 }
 function webgl(T,get,g,o,p){
   const gate=o.strip===undefined;
   const part=gate?get('rush/arch',()=>mesh(T)):get('rush/pad',()=>roadPad(T));
   part.root.position.set(p.x,p.y+(gate?.012:.047),p.z);
   part.root.rotation.set(gate?0:p.slope,p.yaw,0,'YXZ');
   part.root.scale.set(o.arch.w,1,1);
   part.body.opacity=fade(g,o);
   if(part.glass)part.glass.opacity=part.body.opacity
 }
 function burst(c,g,w,h,horizon){
   if(!g.arcade||reduced())return;
   const surge=unit((g.arcade.burst||0)/.75),spark=unit((g.arcade.flash||0)/.6);
   if(!surge&&!spark)return;
   c.save();
   const strength=Math.max(surge,spark);
   const edge=c.createLinearGradient(0,0,w,0);
   edge.addColorStop(0,'#00e6ff5a');edge.addColorStop(.18,'#00aefa00');
   edge.addColorStop(.82,'#00aefa00');edge.addColorStop(1,'#00e6ff5a');
   c.globalAlpha=strength; c.fillStyle=edge;c.fillRect(0,0,w,h);
   const n=typeof renderScale==='undefined'||renderScale>.72?24:12;
   for(let j=0;j<n;j++){
     const side=j%2?-1:1,dy=h*((j*.6173)%1-.41);
     const phase=(g.time*1.7+j*.5837)%1;
     const r=.61+.47*phase*phase,k=r+.026+.13*phase;
     const dx=side*w*.5;
     c.globalAlpha=(.29*surge+.53*spark)*Math.sin(phase*Math.PI);
     c.strokeStyle=j%3?'#43f4ff':'#f7ffff';
     c.lineWidth=Math.max(1,h*.002)*(j%4?.8:1.8);
     c.beginPath();c.moveTo(w*.5+dx*r,horizon+dy*r);c.lineTo(w*.5+dx*k,horizon+dy*k);c.stroke()
   }
   c.restore()
 }
 return {objects,classic,webgl,burst}
})();
