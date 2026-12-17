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
  if(k>2){
    add('metro',0,rail,0,91);
    // Reserve room for a landmark visible from the first parking bay.
    add('landmark',26,28,0,15);
    return {models,rail}
  }
  add(['bungalow','heritage','arcade'][k],17,25,-1.24);
  add(['market','coffee','market'][k],13.8,s.zone&&k===0?35:43,-1.15,4.5);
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
 // The corner shops and the pavement reuse one atlas. Paint the city
 // lettering once, including the sign facing an approaching driver.
 function neighbourhood(T,id,night,s){
   const base=['#197570','#a53a26','#a9522e','#285e90','#5a487b','#985a1e','#91542d'][id],shop=['ಫಿಲ್ಟರ್ ಕಾಫಿ','চা ও রোল','पराठा घर','वडा पाव','ఇరానీ చాయ్','இட்லி தோசை','मिसळ पाव'][id];
   const area=s.localName,label=s.p.name.toUpperCase();
   const road=['#144f35','#175494','#18594b','#246193','#196753','#1a4d7b','#336738'][id],letters=' Kannada,"Noto Sans Bengali","Noto Sans Devanagari","Noto Sans Tamil","Noto Sans Telugu",sans-serif';
   const mat=cityScape.surface(T,'district61/'+id+'/'+s.zone+'/'+night,()=>{
    const sheet=makeTile(1024,512,c=>{
     const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
     const word=(title,x,y,size,max,font=letters,col='#fff4cd')=>{
       c.font='bold '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.fillText(title,x,y,max)
     };
     // Eight metres of sidewalk, including joints, a tactile strip and
     // the alternating painted edge visible obliquely through the windscreen.
     const joint=night?'#282b3a':'#76716b',edge=id===1?'#2f77bd':'#333a40';
     const blocks=night?['#49434b','#484450','#524e55']:['#beac94','#a99b8a','#c4b194'];
     r(0,16,512,210,joint);
     for(let i=0;i<16;i++)for(let j=0;j<7;j++)r(i*32,17+j*24,31,23,blocks[(i*5+j+i*j)%3]);
     r(0,130,512,11,night?'#816035':'#d4ac4b');
     for(let i=0;i<128;i++)r(i*4,131,1,9,night?'#ac7f46':'#ebc567');
     for(let i=0;i<4;i++){
       r(i*128,187,128,38,i%2?edge:night?'#bcbdd1':'#f9f2df');
       r(i*128,187,128,2,'#ffffff65');r(i*128,188,1,37,'#11172766')
     }
     // Ground-floor shutters, tea glasses, menu and a warm service hatch.
     r(0,234,512,278,'#4a3229');r(5,239,502,268,base);
     r(9,243,494,260,'#ffcb79');r(13,247,486,252,'#271c29');
     r(17,251,478,76,base);word(shop,256,308,53,440);
     r(25,334,462,140,'#fdba58');r(30,339,452,129,'#624130');
     for(let i=0;i<5;i++){
       r(34+i*90,342,82,121,i===4?'#143b37':i%2?'#ffc468':'#ffdf91');
       r(34+i*90,343,82,7,'#fff8c3');
       if(i<4){
        r(34+i*90,405,82,6,'#a2512e');
        for(let k=0;k<5;k++)r(40+i*90+k*15,386+k%2*4,11,19-k%2*4,k%2?'#c96228':'#5d4540')
       }else for(let k=0;k<7;k++)r(403,360+12*k,42+k%3*7,4,'#e4d6aa')
     }
     r(10,475,492,9,'#f6c37e');r(10,484,492,19,base);
     // Shaded verandas with striped blinds, arched windows and railings.
     const wall=night?'#805443':['#e9bf89','#dfa566','#cb7856','#f2ddc1','#efbf92','#f2c26f','#bd745a'][id];
     r(520,0,504,320,wall);
     for(let x=585;x<1010;x+=126){
       r(x-54,101,108,164,base);r(x-39,101,78,164,'#382d36');
       c.fillStyle='#382d36';c.beginPath();c.arc(x,102,39,Math.PI,2*Math.PI);c.fill();
       const amber=night?'#ffcb73':'#66949f';
       c.fillStyle=amber;c.beginPath();c.arc(x,101,33,Math.PI,2*Math.PI);c.fill();
       for(const side of [-1,1]){
        r(x+side*16-14,108,28,124,amber);
        for(let j=0;j<14;j++)r(x+side*46-6,105+j*11,12,3,'#11262f78')
       }
       r(x-56,257,112,9,'#edcb96');r(x-35,173,70,6,'#41313a')
     }
     r(520,191,504,8,'#142432');r(520,249,504,6,'#15202b');
     for(let j=0;j<42;j++)r(520+12*j,199,4,50,'#26323a');
     for(let j=0;j<16;j++)r(520+32*j,5,32,26,j%2?base:'#f4d497');
     r(520,327,504,185,road);r(525,332,494,175,'#eff2e5');r(530,337,484,165,road);
     word(area,772,412,65,450);word(label,772,479,54,432,'Cond,sans-serif','#fff')
    });
    return sheet.getContext('2d')
   },night);
   return cityScape.batch(T,mat)
 }
 function build(T,s,g){
   const {models,rail}=streets(s),lamps=[],lit=g.night||prefs.rain;
   const tint=[0xffc179,0x8edfff,0xffae68,0xadd8ef,0xffca89,0xffce74,0xf0aedb][s.i];
   const root=new T.Group(),paint=[],lines=[],asphalt=[],blocks=[],signs=[],random=generator(811+s.i+s.zone*77);
   const street=neighbourhood(T,s.i,!!g.night,s);
   const enamel=[0x166758,0x18599a,0x18594b,0x246193,0x196753,0x1a4d7b,0x336738][s.i];
   root.name='District streets';
   function box(x,y,z,w,h,d,color){paint.push({x,y,z,w,h,d,color})}
   box(0,-.33,0,1400,.45,1300,g.night?0x182229:0x777963);
   // Compact visual cues made from shared street geometry. Each stands
   // beside the road, clear of the parking apron and the moving train.
   if(s.i===3){
     // Twin cable fans above the neighbourhood viaduct.
     for(const x of [31,67]){
       for(const z of [rail-3,rail+3]){
         box(x,15,z,1.35,30,.96,0xf4eee0);
         for(const side of [-1,1])for(let n=1;n<=5;n++)
           street.pole([x,24+n,z],[x+side*n*3.5,7.74,z],.065,.065,0xece8d7,4,true)
       }
       box(x,26,rail,1.8,1.5,7,0xf4eee0)
     }
   }else if(s.i===4){
     // Arched ochre pavilion, minarets and contrasting stone bands.
     for(const x of [20,32])for(const z of [22,34]){
       box(x,7,z,3,14,3,0xe4b47d);
       for(const y of [6,10,14])box(x,y,z,3.8,.55,3.8,0xffe4b8);
       street.pole([x,14.2,z],[x,17,z],1.7,.15,0x508c87,10,true)
     }
     box(26,8,28,12,3,12,0xe4b47d);box(26,10,28,12,.57,12,0xffe4b8)
   }else if(s.i===5){
     // A striped tower inspired by the city's seafront lighthouse.
     for(let n=0;n<7;n++)box(26,2+n*4,28,6-n*.36,4,6-n*.36,n%2?0xfff6df:0xc53722);
     box(26,28,28,7,.6,7,0x484e59);box(26,29.6,28,4,2.6,4,0xffe498);box(26,31,28,5,.42,5,0x444b55)
   }else if(s.i===6){
     // A fortified gateway with drum towers and brick battlements.
     for(const x of [19,33]){
       street.pole([x,0,28],[x,11,28],4.2,3.6,0xa85d40,12,true);
       street.pole([x,10,28],[x,10.6,28],3.84,3.84,0xefc899,12,true)
     }
     box(26,8,28,13,5,5,0xad6248);
     for(let n=0;n<12;n++)box(15+n*2,11,28,1.25,1.5,3,0xc67a55)
   }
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
   // The same portal appears on both sides of the district boundary.
   const gate=s.exit;
   for(const side of [-1,1]){
    box(side*10.5,5,gate.z,.8,10,30,enamel);
    for(let n=-12;n<=12;n+=6)box(side*10.04,2,gate.z+n,.08,.24,4,0xffc248)
   }
   box(0,10.1,gate.z,22,1,30,0x354148);
   for(let n=-12;n<=12;n+=6)box(0,9.52,gate.z+n,8,.1,.25,0xd6faf9);
   const direction=makeTile(512,128,c=>{
    c.fillStyle='#155753';c.fillRect(0,0,512,128);c.textAlign='center';c.fillStyle='#fff';
    c.font='bold 48px sans-serif';c.fillText('↑  '+gate.name,256,80,480)
   });
   signs.push({tile:direction,x:0,y:7.9,z:gate.z-gate.sign*15.1,a:s.zone?pi:0});
   // An east-west flyover carries traffic on a separate level. The
   // north-south streets beneath it remain fully drivable at ground level.
   const fly=s.fly;
   box(0,8.3,fly,800,.9,16,0x666b75);
   for(const sign of [-1,1]){
    box(0,9.1,fly+sign*7.9,800,.83,.35,0xc1b8a1);
    box(0,8.3,fly+sign*8.01,800,.35,.08,enamel)
   }
   box(0,8.79,fly,800,.13,.45,0xffbf42);
   for(let n=-360;n<=360;n+=42){
    if(s.p.x.some(x=>Math.abs(x-n)<25))continue;
    box(n,3.91,fly,2.65,7.91,5,0x83827c);
    box(n,7.5,fly,3.78,.74,14,0xaca48d)
   }
   for(const x of s.p.x){
    box(x,.015,fly,x===0?20:16,.006,16,0x343b45);
    for(const k of [-5,5])box(x,7.8,fly+k,11,.1,.25,0xffe0ac)
   }
   const network=[...s.roads,s.link];
   for(const r of network){
     const {a,b,h,length,width}=r,margin=width-.2;
     function ground(u,cross,y,w,d,H,color,batch=H<.03?lines:paint){
       batch.push({x:a.x+(h?u:cross),y,z:a.z+(h?cross:u),w:h?d:w,h:H,d:h?w:d,color})
     }
     ground(length/2,0,-.06+(h?.001:0),width*2,length+width*2,.12,0xffffff,asphalt);
     // Break both kerbs at intersections and leave the service apron open.
     for(const side of [-1,1]){
       // Two visible quads per run of kerb and paving. A trimmed UV span
       // avoids stretching the bricks next to a junction or parking bay.
       const entrances=side<0&&!h?s.stops.filter(p=>Math.abs(p.x+9-a.x)<1).map(p=>p.z-a.z):[];
       const point=(u,v,y)=>[a.x+(h?u:side*v),y,a.z+(h?side*v:u)];
       const forward=h?side===-1:side===1;
       for(let start=10.1;start<length-10.1;){
        const end=Math.min(start+8,length-10.1,...entrances.map(u=>u-12.2).filter(u=>u>start));
        const gap=entrances.find(u=>start>=u-12.2&&start<u+12.2);
        if(gap!==undefined){start=gap+12.2;continue}
        const u=forward?start:end,v=forward?end:start,dx=(end-start)*63.98;
        const rim=width+.02,out=width+2.88;
        street.quad(point(u,rim,.16),point(v,rim,.16),point(v,out,.16),point(u,out,.16),0xffffff,[0,17,dx,186]);
        street.quad(point(u,rim,-.1),point(v,rim,-.1),point(v,rim,.16),point(u,rim,.16),0xffffff,[0,205,dx,19]);
        start=end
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
       if(!h&&(Math.abs(a.z+j-rail)<4||Math.abs(a.z+j-fly)<10))continue;
       if(!h&&side<0&&s.stops.some(p=>Math.abs(p.x+9-a.x)<1&&Math.abs(p.z-a.z-j)<13))continue;
       ground(j,edge,3.67,.14,.14,7.49,0x39444d);
       ground(j,edge,.47,.35,.35,1.12,0x222b32);
       ground(j,edge-side*1.64,7.34,3.4,.16,.135,0x606567);
       ground(j,edge-side*3.16,7.25,1.23,.49,.21,0x364352);
       ground(j,edge-side*3.16,7.13,1.14,.42,.08,0xffebc7);
       if(!h&&a.x===0&&n===1){
         const x=a.x+edge,z=a.z+j;
         street.box(x,4.55,z,3.96,1.48,.17,0xffffff,[525,332,494,175]);
         street.box(x,.2,z,.24,1.1,.24,enamel)
       }
       if(lit)lamps.push([a.x+(h?j:edge-side*3.16),7.06,a.z+(h?edge-side*3.16:j),h,n%2?0xffe6bc:tint])
     }
     for(let j=16;j<length-12;j+=17)for(const sign of [-1,1]){
       const tree=random()<.4,extent=tree?width+2.8:width+13;
       const x=a.x+(h?j:sign*extent),z=a.z+(h?sign*extent:j);
       if(s.stops.some(d=>Math.abs(d.x-x)<20&&Math.abs(d.z-z)<18))continue;
       // Keep alleys, four-way junctions and entrances completely clear.
       if(network.some(l=>l.h!==h&&x>l.a.x-l.width-8&&x<l.b.x+l.width+8&&z>l.a.z-l.width-8&&z<l.b.z+l.width+8))continue;
       if(Math.abs(z-rail)<(tree?6:12)||Math.abs(z-fly)<(tree?12:20))continue;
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
     // Give the previously blank end walls an illuminated corner shop.
     // Keep signs, counters and verandas beyond the parking apron.
     const cafe=d.type==='cafe',face=0xffffff;
     if(!pump&&d.type!=='work'){
       const front=[524,3,495,296],upper=g.night?0x875d44:0xe5bb88;
       street.box(x-11,3.95,z,10.08,4.85,18.12,upper);
       street.box(x-11,8.8,z,10.48,.29,18.6,0xe6cfaa);
       street.box(x-11,4.15,z,10.33,.24,18.45,enamel);
       street.box(x-11,4.44,z,9.86,4.26,18.24,face,front);
       for(const sign of [-1,1])street.box(x-5.91,4.49,z+sign*4.5,.16,4.18,8.96,face,undefined,front);
       if(cafe){
        street.box(x-11,.13,z,9.88,3.94,18.22,face,[5,239,502,266]);
        street.box(x-11,3.92,z,10.29,.18,19.52,0xffb642);
        for(const sign of [-1,1]){
         for(let k=-4;k<=4;k++){
          street.box(x-11+k*.97,3.63,z+sign*9.47,.036,.27,.036,0x382925);
          street.box(x-11+k*.97,3.44,z+sign*9.47,.16,.2,.16,k%2?0xffcb5c:0xfff8cb)
         }
         if(lit)lamps.push([x-7.12,3.5,z+9.59*sign,true,0xffad40])
        }
        street.box(x-11,9.08,z,8.16,.42,1.24,enamel);
        street.box(x-11,9.49,z,7.8,2.74,.32,face,[525,332,494,175]);
       }else street.box(x-11,.06,z,9.92,3.85,18.21,face,front)
     }
     if(cafe){
       const colors=[0x198176,0xc53629,0xd97919,0x185697,0x56477a,0xb46312,0x993f29];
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
    // Worn tyre bands, patch repairs and tar cracks. Bake these once,
    // with the same grain carried through the translucent repairs.
    for(let x=0;x<256;x+=64){
      for(const offset of [13,47]){
       const stripe=c.createLinearGradient(x+offset-10,0,x+offset+10,0);
       stripe.addColorStop(0,'#14243100');stripe.addColorStop(.5,'#1424313c');stripe.addColorStop(1,'#14243100');
       c.fillStyle=stripe;c.fillRect(x+offset-10,0,20,256)
      }
    }
    for(let j=0;j<8;j++){
      const x=random()*200,y=random()*211;
      c.fillStyle=j%2?'#10172222':'#e8e2ca0d';c.fillRect(x,y,8+random()*47,12+random()*28);
      c.lineWidth=.7;c.strokeStyle='#14202c70';c.beginPath();c.moveTo(x,y);
      for(let k=0;k<8;k++)c.lineTo(x+4*k+random()*5,y+3*k+random()*5);
      c.stroke()
    }
   });
   const texture=new T.CanvasTexture(tile);texture.colorSpace=T.SRGBColorSpace;
   texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(3,4);texture.anisotropy=2;
   batch(asphalt,new T.MeshStandardMaterial({map:texture,roughness:prefs.rain?.37:.88,metalness:prefs.rain?.24:.025}));
   batch(paint,new T.MeshLambertMaterial());
   const markings=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-pi/2),new T.MeshLambertMaterial(),lines.length);
   const transform=new T.Matrix4();
   for(const [i,b] of lines.entries()){
    transform.makeScale(b.w,1,b.d);transform.setPosition(b.x,b.y+b.h*.5,b.z);
    markings.setMatrixAt(i,transform);markings.setColorAt(i,new T.Color(b.color))
   }
   markings.name='Painted road stripes';markings.receiveShadow=true;markings.computeBoundingSphere();root.add(markings);
   const front=street.build();front.name='District shops and paving';front.castShadow=false;root.add(front);
   if(lamps.length)lightingRig(T,root,lamps,prefs.rain);
   return {root,blocks,signs,models,rail}
 }
 function draw(T,g,get,board,shadowAt,far,dt){
   const s=g.roam,scene=get('freeDistrict/'+s.zone,()=>build(T,s,g));
   const c=Math.cos(s.a),v=Math.sin(s.a);
   function relative(p){const x=p.x-s.x,z=p.z-s.z;return {x:c*x+v*z,y:0,z:-v*x+c*z,yaw:s.a,slope:0}}
   function seen(p,w=14){return p.z<w&&p.z>-far-w&&Math.abs(p.x)<w+Math.max(0,10-p.z)*1.12}
   scene.root.rotation.y=s.a;scene.root.position.set(-c*s.x-v*s.z,0,v*s.x-c*s.z);
   if(typeof local54!=='undefined'&&local54.build){
     const place=(kind,p,y,yaw)=>{
       const m=get('borough/'+kind,()=>local54.build(T,['Bengaluru','Kolkata','Delhi','Kolkata','Delhi','Bengaluru','Bengaluru'][s.i],!!g.night,kind,10)).root;
       m.position.set(p.x,y,p.z);m.rotation.y=yaw+s.a
     };
     for(const b of scene.models){
       if(b.kind==='landmark')continue;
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
   if(seen(p)&&!s.travelling&&s.precision){
    const h=get('precision79',()=>{
      const root=new T.Group(),mat=new T.MeshBasicMaterial({color:0xc8ff37,toneMapped:false});
      const line=new T.BoxGeometry(1,.028,1);
      for(const side of [-1,1]){
       const a=new T.Mesh(line,mat),b=new T.Mesh(line,mat);
       a.position.set(side*2.1,.12,0);a.scale.set(.18,1,8.4);
       b.position.set(0,.12,side*4.2);b.scale.set(4.38,1,.18);root.add(a,b)
      }
      const center=new T.Mesh(line,mat);center.position.y=.12;center.scale.set(2,1,.12);root.add(center);
      return {root,mat}
    });
    h.root.position.set(p.x,0,p.z);h.root.rotation.y=s.a;
    h.mat.color.setHex(s.hold>0?0x43ffd1:0xc8ff37)
   }else if(seen(p)&&!s.travelling){
    const h=get('bay',()=>{
     const root=new T.Group(),mat=new T.MeshBasicMaterial({color:0xbdff32,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide});
     const ring=new T.Mesh(new T.RingGeometry(2.95,3.35,48),mat);ring.rotation.x=-pi/2;ring.position.y=.12;
     const pin=new T.Mesh(new T.ConeGeometry(.82,1.35,6),mat);pin.rotation.z=pi;
     root.add(ring,pin);return {root,pin}
    });h.root.position.set(p.x,0,p.z);h.pin.position.y=3.5+.23*Math.sin(g.time*2.6)
   }
   // Flyover vehicles deliberately stay out of the ground collision model.
   for(let j=0;j<8;j++){
    const dir=j%2?1:-1,speed=14+(j%3)*3;
    const p=relative({x:dir*((j*103+g.time*speed)%800-400),z:s.fly-dir*3.6});
    if(!seen(p)||p.z<-135)continue;
    const t={type:['cab','bus','creta','van'][j%4],v:speed,speed};
    const m=get('fly78/'+t.type,()=>roadCars3D.create(T,t,g,true));
    m.root.position.set(p.x,8.77,p.z);m.root.rotation.y=s.a-dir*pi/2;m.update(t,g,dt)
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
