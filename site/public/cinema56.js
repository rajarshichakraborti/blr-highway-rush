'use strict';
// V56. All effects use the game's metre scale, the current road tangent and
// drive time. Nothing here advances game physics, traffic or the race clock.
const cinema56=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x));
 function hazards(g){
   if(!g)return false;
   g.hazards56=!g.hazards56;
   if(g.hazards56){g.indicator=0;g.indicatorUntil=0}
   g.repaint=true;
   signals(g);
   return true
 }
 let lit=null;
 function signals(g){
   // A deliberate turn cancels the warning. Preserve the existing automatic
   // turn timeout. Never retain a drive object after leaving a session.
   if(g.hazards56&&g.indicator)g.hazards56=false;
   if(lit!==!!g.hazards56){
     lit=!!g.hazards56;
     const b=document.getElementById?.('hazard56');
     b?.setAttribute?.('aria-pressed',String(lit))
   }
 }
 // A procedural plume, long at the tyre contact and diffuse at its crown.
 // Data texture generation and GPU upload happen once per wet scene.
 function mist(T){
   const n=64,data=new Uint8Array(n*n*4);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const v=y/n,u=(x-n/2)/(n*(.165+.395*v)),h=v*.96;
     const noise=Math.sin(x*85+y*21)*342.76,j=noise-Math.floor(noise);
     const edge=sat(1-u*u-h*h);
     const opacity=edge*edge*sat(y*.45)*(.6+j*.6);
     const i=(y*n+x)*4;
     data[i]=data[i+1]=data[i+2]=255;
     data[i+3]=Math.round(255*(Math.min(1,opacity+(j>.965?edge*.49:0))))
   }
   const t=new T.DataTexture(data,n,n);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;
   return t
 }
 function batch(T,spray){
   const mat=spray?new T.MeshBasicMaterial({map:mist(T),transparent:true,depthWrite:false,
     opacity:.5,blending:T.AdditiveBlending,toneMapped:false}):new T.MeshBasicMaterial({toneMapped:false});
   const root=new T.InstancedMesh(spray?new T.PlaneGeometry():new T.BoxGeometry(),mat,spray?56:23);
   root.name=spray?'Road spray':'Impact fragments';root.count=0;
   root.instanceMatrix.setUsage(T.DynamicDrawUsage);root.frustumCulled=false;
   const node=new T.Object3D(),tint=new T.Color();
   function put(color,k){
     const i=root.count;if(i>=root.instanceMatrix.count)return;
     node.updateMatrix();
     root.setMatrixAt(i,node.matrix);root.setColorAt(i,tint.setHex(color).multiplyScalar(k));root.count++
   }
   function end(){
     root.visible=root.count>0;
     if(!root.visible)return;
     for(const attr of [root.instanceMatrix,root.instanceColor]){
       attr.clearUpdateRanges();attr.addUpdateRange(0,root.count*attr.itemSize);attr.needsUpdate=true
     }
   }
   return {root,node,put,end}
 }
 function spray(T,g,get,pos,items,camera,reduced){
   const wet=!!prefs.rain&&g.tunnel56<.75,drift=sat(Math.abs(g.drift||0)*1.45);
   const cell=wet&&typeof rainPocket==='function'?rainPocket(g,true):1;
   const leaving=g.onShoulder&&g.v>32&&!g.rushRide?.airborne;
   if(!wet&&!drift&&!leaving)return;
   const b=get('v56/spray',()=>batch(T,true)),node=b.node;
   b.root.count=0;
   const time=g.time||0,nearLimit=reduced?3:7;
   let seen=0;
   function tail(x,z,speed,width,player,braking=false){
     const strength=sat((Math.abs(speed)-15)/68);
     if(!strength)return;
     const tint=!wet?(leaving?0xd7a674:0xcad0d5):braking?0xf2c7bc:g.night?0x9cb6d2:0xbccfdf;
     // The existing water zones physically locate short deep-water plumes.
     let puddle=0;
     if(wet)for(const zone of g.streetZones||[]){
       if(zone.kind!=='water'||z<zone.start||z>zone.end||Math.abs(x-zone.x)>2.1)continue;
       puddle=Math.max(puddle,Math.min(1,(z-zone.start)*.4,(zone.end-z)*.4))
     }
     const amount=wet?strength*(.38+.62*cell+.72*puddle)*(1-.8*(g.tunnel56||0)):leaving?.81*strength:drift*.85;
     // The player plume sits low and spreads outwards below the bumper,
     // leaving the glass, instrument overlay and chase view unobscured.
     for(const side of [-1,1])for(let j=0;j<(reduced?1:3);j++){
       const age=(time*(1.42+strength*1.37)+side*.2+j/3+1)%1;
       const length=(player?1.8:3.6)*age*strength;
       const span=(.25+age*.67)*(.68+amount*.59);
       const p=pos(z-length,x+side*(width*.392+age*(.39+puddle*.57)*strength));
       const height=(player?.78:1.34)*span*(1+.54*puddle);
       node.position.set(p.x,p.y+height*.45+.03,p.z);
       node.scale.set(span*.93,height,1);
       node.quaternion.copy(camera.quaternion);
       node.rotateZ(-side*.24);
       b.put(tint,(player?.41:.52)*Math.sqrt(amount)*(1-age)*(reduced?1.36:1))
     }
   }
   if(wet)for(const o of items){
     if(seen>=nearLimit)break;
     const m=o.z-g.dist;
     if(m<4||m>58||o.rival&&o.ghost||o.hidden||o.parked||o.opposing||o.streetUser||
        !o.type||o.type==='person'||!Number.isFinite(o.x))continue;
     // AI speeds use m/s. Opposing spray would be hidden behind the body.
     if(!((o.v??o.speed)>4.3))continue;
     const length=typeof roadCars3D!=='undefined'?roadCars3D.length(o):4.6;
     tail(o.x,o.z-length*.48,3.6*(o.v??o.speed),o.w||1.84,false,o.brake);
     seen++
   }
   if(!g.rushRide?.airborne&&(g.photo||prefs.view!=='cockpit')){
     const rear=g.dist-(g.car?.length||4.7)*.47;
     tail(g.x-2.2*(g.yaw||0),rear,g.v,g.car?.width||1.84,true,g.brake)
   }
   b.end()
 }
 // Record the initial impact once. Fragments move in road space even when
 // the camera continues past them. The second arc simulates a damped bounce.
 const impacts=new WeakMap();
 function fragments(T,g,get,pos,reduced){
   const fx=g.crashFX,age=(g.time||0)-(fx?.t??-3);
   if(!fx?.metal||fx.force<.2||age<0||age>1.05)return;
   const side=fx.zone==='left'?-1:fx.zone==='right'?1:0,force=fx.force;
   let origin=impacts.get(fx);
   if(!origin){
     origin={x:g.x+side*(g.car?.width||1.8)*.5,z:g.dist+(fx.zone==='rear'?-2.23:fx.zone==='front'?2.23:0),v:g.v/3.6};
     impacts.set(fx,origin)
   }
   const b=get('v56/fragments',()=>batch(T,false)),node=b.node;
   b.root.count=0;
   const colors=[0xaec5d0,0x283039,0xff5e2b,0x9299a3,0x4a4e53];
   for(let i=0;i<(reduced?7:9+force*13);i++){
     const velocity=(.24+Math.abs(Math.sin(i*1.007))*2.34)*force;
     const hit=(velocity+Math.sqrt(velocity**2+11.38))/9.81,dt=age-hit;
     const y=dt<0?.58+age*(velocity-age*4.905):Math.max(0,dt*(1.45-dt*4.905));
     const x=origin.x+(side*(1.23+force)+Math.sin(i*3.72)*4.16*force)*age;
     const z=origin.z+age*(origin.v*(.43+.36*Math.sin(i*1.6))+Math.cos(i*5.1)*3.5);
     const p=pos(z,x),size=(.014+.059*force)*sat((1.05-age)*6.3);
     node.position.set(p.x,p.y+.042+y,p.z);
     node.rotation.set(i+age*11,i*.3+age*13,i*2+age*7);
     node.scale.set(size,.28*size,size*(i%3+1));
     b.put(colors[i%5],1)
   }
   b.end()
 }
 function draw(T,g,get,pos,items,dt,camera,reduced){
   signals(g);
   if(g.roam)return;
   g.tunnel56=typeof rushRoad!=='undefined'?rushRoad.cover?.(g)||0:0;
   spray(T,g,get,pos,items,camera,reduced);
   fragments(T,g,get,pos,reduced)
 }
 return {draw,hazards}
})();
