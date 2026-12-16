'use strict';
// Units are road metres. +Z goes down the road, +Y down the screen.
// Use the track camera for every mesh so the old brake, wheel and contact
// anchors stay registered to the same coordinates used by the simulation.
const street3D=(()=>{
 const {Vector,rotateXYZmatrix,getWorldWrtCameraMatrix,multiply4x4matrix}=bare3D;
 const deg=180/Math.PI;
 const frame={};
 function begin(w,h,focal,horizon,day,heading,scale){
   Object.assign(frame,{w,h,focal,horizon,day,heading,scale});
 }
 function model(x,y,u,angle,limit=Infinity){
   const F=frame.focal,horizon=Math.max(frame.horizon,y-u*limit);
   const view=getWorldWrtCameraMatrix({x:(frame.w/2-x)/u,y:(horizon-y)/u,z:-F/u},{x:0,y:0,z:0});
   const pose=multiply4x4matrix(view,rotateXYZmatrix({x:0,y:angle*deg,z:0}));
   const centre=frame.w/2-x,axis=horizon-y;
   return (a,b,d)=>{
     const v=new Vector(a,-b,d).transform(pose);
     // Clip the near end of architecture as the camera passes its corner.
     if(v.z<.45)v.z=.45;
     const p=v.project(F);
     p.x+=centre;p.y+=axis;p.z=v.z;
     return p
   }
 }
 function polygon(c,fill,...vs){
   c.beginPath();c.moveTo(vs[0].x,vs[0].y);
   for(let i=1;i<vs.length;i++)c.lineTo(vs[i].x,vs[i].y);
   c.closePath();c.fillStyle=fill;c.fill()
 }
 // A vertical face has a straight vertical axis even after a yaw rotation.
 // Inverse-depth interpolation along its screen width keeps window spacing,
 // tyres and door pillars correct. Only near faces need more than a few strips.
 function wall(c,tex,a,b,h1,h2,offset,hard,taper=0){
   if(b.x-a.x<.55||a.x+offset>=frame.w||b.x+offset<=0)return;
   const width=b.x-a.x;
   const left=Math.max(0,-(a.x+offset)/width),right=Math.min(1,(frame.w-offset-a.x)/width);
   const span=width*(right-left),delta=Math.abs(h2-h1)*(right-left);
   const close=!hard&&Math.max(h1,h2)>115;
   const n=Math.max(1,Math.min(frame.scale<.72?10:close?36:26,
     Math.ceil(span/(hard?21:close?2.2:9)),Math.ceil(delta/(hard?12:close?1.5:3.4))));
   const texX=t=>tex.width*t*a.z/(b.z+(a.z-b.z)*t);
   const dy=b.y-a.y,slope=(dy-(h2-h1)*.5)/width;
   c.save();
   if(hard){
     c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(b.x,b.y-h2);c.lineTo(a.x,a.y-h1);c.closePath();c.clip()
   }
   for(let i=0;i<n;i++){
     const t=left+i*(right-left)/n,s=left+(i+1)*(right-left)/n;
     const base=a.y+t*dy+(s-t)*(h2-h1)*.25,H=h1+(h2-h1)*(t+s)*.5;
     const u=texX(t),du=texX(s)-u;
     if(!(du>0&&H>0))continue;
     c.save();c.transform(1,slope,0,1,a.x+width*t,base);
     const strip=width*(s-t)+.56;
     if(taper){
       // Above the beltline the greenhouse narrows towards the roof.
       // Follow the projected pillar instead of standing the windows upright.
       const belt=.39;
       c.drawImage(tex,u,belt*tex.height,du,(1-belt)*tex.height,0,(belt-1)*H,strip,(1-belt)*H);
       c.restore();c.save();
       const sillSlope=clamp((dy-(h2-h1)*(1-belt*.5))/width,-1.3,1.3);
       c.transform(1,sillSlope,-taper/belt,1,a.x+width*t+taper*(belt-1)*H/belt,
         a.y+t*dy+(s-t)*(h2-h1)*(1-belt*.5)*.5);
       c.drawImage(tex,u,0,du,belt*tex.height,0,-H,strip,belt*H+.35)
     }else c.drawImage(tex,u,0,du,tex.height,0,-H,strip,H);
     c.restore()
   }
   c.restore()
 }
 const blocks=[[28,44,21],[38,29,24],[24,48,19],[32,36,23]];
 const fronts=new Map();
 function office(c,g,o,p,x,y,index){
   const key=Math.abs(Math.floor(o.z/30)+g.index*5+(o.x>0?1:0));
   const style=key%4,light=g.night?'night':frame.day?'day':'dusk';
   const [w,h,l]=blocks[style],width=o.w,height=o.banner?o.art.height*width/o.art.width:h*width/w,depth=Math.min(26,l*width/w);
   // Keep buildings rigid on bends, anchored to the road tangent at their base.
   const turn=clamp((g.path.heading[Math.floor(o.z)]||0)-frame.heading,-.22,.22);
   const point=model(x,y,p.u,turn),a=-width*.5,b=width*.5,near=o.banner?0:-depth*.84,far=near+depth;
   const lb=point(a,0,near),rb=point(b,0,near),lf=point(a,0,far),rf=point(b,0,far);
   const left=Math.min(lb.x,lf.x),right=Math.max(rb.x,rf.x);
   if(x+right<0||x+left>frame.w)return;
   const F=frame.focal*height;
   c.save();c.translate(x,y);
   if(lf.x<lb.x-.5)wall(c,facades.wall(style,light,'side'),lf,lb,F/lf.z,F/lb.z,x,true);
   if(rf.x>rb.x+.5)wall(c,facades.wall(style,light,'side'),rb,rf,F/rb.z,F/rf.z,x,true);
   if(rb.x>lb.x&&lb.x+x<frame.w&&rb.x+x>0){
     if(o.banner){
       wall(c,o.art,lb,rb,F/lb.z,F/rb.z,x,true);
       c.restore();return
     }
     const id=style+'/'+light+'/'+index+'/'+g.route.city;
     if(!fronts.has(id)){
       const image=facades.wall(style,light,'front');
       // The original hoardings remain on the new buildings.
       const art=makeTile(image.width,image.height,b=>{
         b.drawImage(image,0,0);
         const pw=image.width*.61;
         paintHoarding(b,(image.width-pw)*.5,image.height*.53,pw,pw*140/480,index,g.night,g.route.city)
       });
       if(fronts.size>=12)fronts.delete(fronts.keys().next().value);
       fronts.set(id,art)
     }
     wall(c,fronts.get(id),lb,rb,F/lb.z,F/rb.z,x,true)
   }
   c.restore()
 }
 // length, longitudinal roof start/end, half roof width, side shoulder,
 // body paint. The rear art and side paint share the same bumper height.
 const traffic={
   bus:[10.5,.01,.99,.48,.49,'#4297e2'],
   school:[8,.01,.99,.48,.49,'#ecad25'],
   truck:[8,.02,.72,.465,.48,'#486171'],
   auto:[2.7,.04,.70,.435,.47,'#ffc72f'],
   thar:[4,.075,.632,.372,.429,'#292d36'],
   creta:[4.3,.085,.615,.36,.426,'#d2d9df'],
   cab:[4.4,.255,.575,.32,.435,'#e8e9e7'],
   van:[4.35,.05,.745,.39,.43,'#c8d3dc']
 };
 const player={
   a4:[4.70,.32,.57,.365,.469,'#d6d9e2'],a6:[4.93,.32,.57,.365,.463,'#bd3933'],
   q3:[4.39,.11,.59,.385,.46,'#ffb123'],q5:[4.66,.11,.59,.385,.46,'#1656bb'],
   q7:[5.05,.08,.61,.395,.46,'#dbe1e2'],q7old:[5.09,.08,.61,.395,.46,'#142036'],
   bmw:[4.71,.32,.57,.365,.46,'#155acd'],merc:[4.92,.32,.57,.365,.46,'#c6c6c6'],
   macan:[4.7,.23,.56,.37,.46,'#0751bc'],cayenne:[4.9,.14,.59,.385,.46,'#902129'],
   compass:[4.4,.08,.59,.395,.46,'#2a3630'],octavia:[4.67,.32,.57,.365,.46,'#20533f'],
   rapid:[4.41,.32,.57,.365,.46,'#d6d9e2'],city:[4.44,.32,.57,.365,.46,'#a31225']
 };
 function shell(c,g,id,spec,car,x,y,w,h,u,angle){
   const [len,start,end,cap,shoulder,paint]=spec;
   const width=w/u,height=h/u*(car?.934:1),L=len*start,R=len*end,K=width*(car?cap-.043:cap),S=width*shoulder;
   const point=model(x,y,u,angle,height+(car?.25:1.05));
   const a=point(-S,0,0),b=point(S,0,0),d=point(-S,0,len),e=point(S,0,len);
   
   const l=point(-K,height,L),r=point(K,height,L),s=point(-K*.96,height,R),t=point(K*.96,height,R);
   const side=d.x<a.x? -1:e.x>b.x?1:0;
   const show=side<0?a.x-d.x:e.x-b.x;
   const coach=id==='bus'||id==='school',box=coach||id==='truck';
   const active=g.night?'#111c3883':frame.day?'#ecffff20':'#ff8c4312';
   const lit=n=>n<0?'#9ccdff':'#ffc985';
   const high=1/Math.max(.6,frame.scale);
   c.save();
   polygon(c,'#070a1294',a,b,e,d);
   // Taper the greenhouse towards the roof, with a dark windshield ahead.
   const windshield=z=>point(z*S*.93,height*.59,Math.min(.91,end+.16)*len);
   const lip=box?K:Math.min(K,width*.322);
   if(!box){
     const u1=windshield(-1),u2=windshield(1);
     if(u1.y<s.y||u2.y<t.y)polygon(c,'#213342',s,t,u2,u1);
     for(const n of [-1,1]){
       if(car&&side!==n)continue;
       const near=n<0?l:r,far=n<0?s:t;
       const edge=point(n*S*.92,height*.62,L*.63);
       const pillar=point(n*lip,height*.953,0);
       polygon(c,'#1b2836',pillar,near,far,windshield(n),edge);
       const foot=point(n*width*.25,height*.79,0);
       if(car){
         // A full pillar, seen in perspective. The legacy near-edge strip
         // folded over the side glass at large yaw and flashed solid white.
         const tint=c.createLinearGradient(near.x,near.y,edge.x,edge.y);
         tint.addColorStop(0,g.night?'#304260':'#63839b');
         tint.addColorStop(.42,g.night?'#101829':'#263748');tint.addColorStop(1,'#0c1420');
         polygon(c,tint,pillar,near,far,windshield(n),edge,foot);
         const sill=point(n*S,height*.591,L*.36);
         polygon(c,paint,pillar,near,sill,foot);
         polygon(c,g.night?'#08142bcc':'#18263e66',pillar,near,sill,foot)
       }else polygon(c,paint,pillar,near,point(n*K*.94,height*.96,L),edge,foot)
     }
   }
   if(side&&show>.75){
     const tex=car?carProfile.side(id,g.night,side>0):coachwork.side(id,g.night,g.route.city==='Delhi',side>0,g.route.city==='Kolkata');
     const A=side<0?d:b,B=side<0?a:e;
     wall(c,tex,A,B,height*frame.focal/A.z,height*frame.focal/B.z,x,false,car?-side*(S-K)/height:0);
   }
   // The rear photo already contains the backlight. Bridge its crown to
   // the roof, then place the glass insert on the sloping roof plane.
   const lb=point(-lip,height*.953,car?L*.76:0),rb=point(lip,height*.953,car?L*.76:0);
   const back=c.createLinearGradient(lb.x,lb.y,r.x,r.y);
   for(const [q,col] of [[0,'#445469'],[.06,paint],[.35,paint],[.84,paint],[.97,paint],[1,'#657789']])back.addColorStop(q,col);
   polygon(c,back,lb,rb,r,l);
   polygon(c,active,lb,rb,r,l);
   if(s.y<l.y||t.y<r.y){
     const coat=c.createLinearGradient(l.x,l.y,r.x,r.y);
     for(const [q,k] of [[0,'#253246'],[.065,paint],[.16,paint],[.53,paint],[.89,paint],[.96,paint],[1,'#363d4e']])coat.addColorStop(q,k);
     polygon(c,coat,l,r,t,s);
     const glass=c.createLinearGradient(l.x,l.y,t.x,t.y);
     glass.addColorStop(0,g.night?'#111a33cf':'#63758f89');glass.addColorStop(.34,g.night?'#29436b88':'#edfaff56');
     glass.addColorStop(.71,active);glass.addColorStop(1,g.night?'#7276a988':'#fff3d87d');
     polygon(c,glass,l,r,t,s);
     const patch=(start,end,width,colour)=>{
       const q=K*width,z=L+(R-L)*start,Z=L+(R-L)*end;
       polygon(c,colour,point(-q,height,z),point(q,height,z),point(q*.98,height,Z),point(-q*.98,height,Z))
     };
     if(coach){
       patch(.18,.32,.6,'#a6b3c4');patch(.19,.29,.54,'#58677a');
       patch(.67,.76,.53,'#8596aa')
     }else if(id==='truck'){
       for(let i=1;i<7;i++)patch(i/7,i/7+.016,.94,'#111e3166')
     }else if(car||id==='creta'){
       patch(.22,.91,.84,'#1a2533');
       patch(.28,.88,.81,g.night?'#223048':'#435667');
       patch(.31,.41,.806,g.night?'#6681a846':'#aac5dd38')
     }
     if(w>44*high){
       for(let n of [-1,1]){
         const edge=n<0?l:r,tip=n<0?s:t;
         c.lineWidth=Math.max(.6,w*.006);c.strokeStyle=lit(n)+'a5';
         c.beginPath();c.moveTo(edge.x,edge.y);c.lineTo(tip.x,tip.y);c.stroke()
       }
     }
   }
   c.restore()
 }
 function vehicle(c,g,o,x,y,w,h,u){
   const car=!!o.rival,id=car?o.car?.sprite||o.car?.id:o.type;
   const spec=car?player[id]:traffic[id];
   if(!spec||o.opposing||o.ghost||o.type==='person'||w<8||o.z-g.dist>(frame.scale<.72?50:105))return;
   const tangent=(g.path.heading[Math.floor(o.z)]||0)-frame.heading;
   const pose=clamp(tangent+(o.lean||0)*2.3+(o.vx||0)*.02,-.41,.41);
   c.save();c.translate(x,y);
   shell(c,g,id,spec,car,x,y,w,h,u,pose);
   c.restore()
 }
 function chase(c,g,x,y,w,h,u){
   const id=g.car.sprite||g.car.id,spec=player[id];
   if(!spec)return;
   const steer=g.steer*clamp(g.v/50,0,1);
   const angle=clamp(steer*.098+g.vx*.022+(g.yaw||0)*.8,-.33,.33);
   // At this low angle the rear art already covers the whole silhouette
   // straight ahead. Fade in only once there is a visible flank.
   const turn=Math.abs(angle+(x-frame.w/2)/frame.focal);
   if(turn>.025){
     c.save();c.globalAlpha*=clamp((turn-.025)/.052,0,1);
     shell(c,g,id,spec,true,x,y,w,h,u,angle);
     c.restore()
   }
   // Rear bumper is the anchor for damage, lamp flares and tyre spray.
   c.transform(Math.cos(angle),Math.sin(angle)*Math.min(y-frame.horizon,h*.934+.25*u)/frame.focal,0,1,0,0);
   // Project the centre of the roof's trailing edge separately from the
   // tailgate. A sloping rear window moves much further than a vertical one.
   const depth=spec[0]*spec[1]*u;
   return clamp(depth*(Math.sin(angle)-(x-frame.w/2)/frame.focal)/
     (1+depth*Math.cos(angle)/frame.focal),-.153*w,.153*w)
 }
 return {begin,office,vehicle,chase}
})();
