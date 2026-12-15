'use strict';
// Original metre-scale bodywork. Local +Z is aft. Panels share station
// functions at the cut lines, so a change in roof or belt updates the glass,
// window seals, shut lines and mouldings together.
const rushCar = (() => {
  const spec = {
    // [length, height, paint, emblem, spokes]
    a4: [4.70,1.43,0xf3f5f6,'A4',5],
    a6: [4.93,1.46,0xae1926,'A6',7],
    q3: [4.39,1.59,0xfda823,'Q3',5],
    q5: [4.66,1.66,0x1956aa,'Q5',5],
    q7: [5.05,1.74,0xe2ebf1,'Q7',6],
    q7old: [5.09,1.74,0x22334b,'Q7',7],
    bmw: [4.71,1.44,0x1656d4,'330i',5],
    merc: [4.69,1.44,0xb9bfc9,'C 220 d',6],
    macan: [4.70,1.62,0x3a79ce,'Macan',5],
    cayenne: [4.85,1.71,0xb61322,'Cayenne',5],
    compass: [4.40,1.65,0x545938,'Compass',5],
    compasspetrol: [4.40,1.65,0x974a21,'Compass',5],
    octavia: [4.67,1.48,0x19564a,'Octavia',5],
    rapid: [4.41,1.47,0xe9e8df,'Rapid',5],
    city: [4.44,1.48,0xac2532,'CITY',5]
  };
  const pi=Math.PI, tau=pi*2, {abs,sin,cos,sqrt,max,min,pow}=Math;
  const sat=x=>max(0,min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
  const curve=(list,q)=>{
    const i=min(list.length-2,Math.floor(q*(list.length-1)));
    return mix(list[i],list[i+1],q*(list.length-1)-i);
  };
  function build(T,car={}) {
    const id=Object.hasOwn(spec,car.id)?car.id:'a4';
    const [length,height,paint,model,spokes]=spec[id];
    const jeep=id.startsWith('compass'), bmw=id==='bmw', benz=id==='merc',
      audi=/^[aq]/.test(id), porsche=id==='macan'||id==='cayenne',
      skoda=id==='rapid'||id==='octavia', suv=height>1.55;
    const shell=new T.Group(), root=new T.Group(), body=new T.Group();
    root.add(shell); shell.add(body);
    root.name='Rush • '+(car.name||model);
    const sy=height/1.43, sz=length/4.70, sx=(car.width||1.83)/1.83;
    shell.scale.set(sx,sy,sz);

    // Each rigid assembly batches its geometry by finish. Trim, lettering,
    // reflectors and seams add triangles without adding a draw per detail.
    const bins=new Map();
    function patch(mat,nu,nv,at) {
      let b=bins.get(mat);
      if(!b) bins.set(mat,b={v:[],uv:[],i:[]});
      const start=b.v.length/3;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
        const u=i/nu,v=j/nv,p=at(u,v,i,j);
        b.v.push(...p); b.uv.push(u,v);
        if(i && j){
          const k=start+j*(nu+1)+i;
          b.i.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1);
        }
      }
    }
    function flush(node) {
      for(const [mat,b] of bins){
        if(porsche && node===body){
          // Carry the bonnet roll-off through the lamp bezels and bumper.
          for(let j=0;j<b.v.length;j+=3){
            const q=sat((-b.v[j+2]-1.56)/.803),t=sat((b.v[j+1]-.32)/.408);
            b.v[j+1]-=(.144+.031*sat(1-abs(b.v[j])/.517))*q*q*t;
            b.v[j+2]+=.038*q*q*t*t;
          }
        }
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(b.v,3));
        geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
        if(b.rgb)geo.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));
        if(mat===coat){
          // Contact shade under the rocker panels and in the boot recess.
          const rgb=[];
          for(let j=0;j<b.v.length;j+=3){
            const x=abs(b.v[j]),y=b.v[j+1],z=b.v[j+2];
            const cavity=sat((.562-x)/.172)*sat(1-abs(.64-y)/.109)*sat((z-2.21)/.07);
            const shade=1-.38*sat((.52-y)/.35)-.31*cavity;
            rgb.push(shade,shade,.023+shade*.977);
          }
          geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
        }
        geo.setIndex(b.i); geo.computeVertexNormals();
        const mesh=new T.Mesh(geo,mat);
        mesh.name=mat.name;
        mesh.castShadow=mat===coat||mat===black||mat.name==='Rolling assembly';
        mesh.receiveShadow=true;
        node.add(mesh);
      }
      bins.clear();
    }
    function panel(mat,points) {
      const centre=points[0].map((_,k)=>points.reduce((s,p)=>s+p[k],0)/points.length);
      patch(mat,points.length,1,(_,v,i)=>v?centre:points[i%points.length]);
    }
    function band(mat,a,b,loop=false) {
      patch(mat,a.length-(loop?0:1),1,(_,v,i)=>(v?b:a)[i%a.length]);
    }
    const frontMat=(color,roughness=.43,metalness=.14,options={})=>
      new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...options});
    const lit=(color,extra={})=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...extra});
    const coat=frontMat(paint,.21,.22,{name:'Pearl lacquer',vertexColors:true});
    const chrome=frontMat(0xdfe7ee,.16,.68,{name:'Polished aluminium',emissive:0x282d30});
    const rubber=frontMat(0x181921,.75,.04,{name:'Tyres'});
    const black=frontMat(0x0b1017,.38,.05,{name:'Shadow trim'});
    const gap=frontMat(0x242930,.7,0,{name:'Cut lines'});
    const graphite=frontMat(0x444b55,.29,.51,{name:'Gunmetal'});
    const red=frontMat(0x7b0414,.21,.29,{name:'Ruby lens',emissive:0x290008});
    const lamp=lit(0xff2025,{name:'Tail LEDs',toneMapped:false});
    const centreStop=lit(0x6d0b0c,{name:'Centre stop',toneMapped:false});
    const beam=lit(0xe1fbff,{name:'Running lights',toneMapped:false});
    function canvasMap(w,h,draw){
      const canvas=document.createElement('canvas');
      canvas.width=w; canvas.height=h;
      const c=canvas.getContext('2d');
      draw(c,w,h);
      const tex=new T.CanvasTexture(canvas);
      tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
      return tex;
    }
    function glassMap(side){
      return canvasMap(512,256,(c,w,h)=>{
        const g=c.createLinearGradient(30,0,0,h);
        for(const [t,col] of [[0,'#57788d'],[.18,'#364b5d'],[.38,'#1b2d3b'],[.73,'#101b23'],[1,'#243746']]) g.addColorStop(t,col);
        c.fillStyle=g;c.fillRect(0,0,w,h);
        c.fillStyle='rgba(205,234,255,.055)';
        for(let i of [10,24,326,371,428]){
          c.beginPath();c.moveTo(i,0);c.lineTo(i+39,0);c.lineTo(i-117,h);c.lineTo(i-156,h);c.fill();
        }
        if(side) return;
        c.fillStyle='#1019218c';
        for(let x of [100,343]){
          c.beginPath(); c.roundRect(x,151,69,89,17); c.fill();
        }
        for(let y=29;y<246;y+=13){
          c.fillStyle='rgba(253,209,165,.14)';c.fillRect(8,y,w-16,1);
        }
      });
    }
    const windowGlass=frontMat(0xffffff,.10,.27,{name:'Privacy glass',map:glassMap(true),emissive:0x05090e});
    const backGlass=frontMat(0xffffff,.12,.25,{name:'Heated glass',map:glassMap(false),emissive:0x060a0e});
    const axle=jeep?1.372:bmw||benz?1.421:1.397, tire=.329*min(1,1.103/sy);
    // Quadratic corner radii. Shoulder and crown are functions of local
    // station, shared by the body and the end caps.
    const belt=z=>.839+.026*z-.055*pow(sat((-z-1)/1.35),1.6);
    const crown=z=>belt(z)+.075+.014*cos(z*1.85);
    const span=z=>.892+.014*sin(z*1.35)**2-.046*sat((abs(z)-1.86)/.49)**2;
    const edge=(z,f)=>z-Math.sign(z)*(.026*f*f+.149*f**9)*sat((abs(z)-1.71)/.64)**2;
    const arch=z=>{
      const dz=abs(abs(z)-axle);
      return dz<=.368?tire+sqrt(max(0,.368**2-dz*dz)):.178;
    };
    const archBulge=(z,y)=>.014*sat(1-abs(Math.hypot(abs(z)-axle,y-tire)-.394)/.079);
    const wall=(s,z,y,d=0)=>{
      const q=sat((belt(z)-y)/.10);
      const x=span(z)+.013*sin(pi*q)-.027*sat((.69-y)/.40)**2-.064*sat((.291-y)/.115)**2+archBulge(z,y);
      return [s*(x+d),y,edge(z,1)];
    };
    const deck=(f,z,d=0)=>[
      span(z)*f, mix(crown(z),belt(z),pow(abs(f),5)) + .008*cos(f*pi*2)*sin(pi*f)**2 + d, edge(z,abs(f))
    ];
    // Front and rear skins wrap around onto the sides and sit under the
    // headlamps. End-cap coordinates are x in metres, y in metres, d outward.
    const end=(s,x,y,d=0)=>{
      const z=s*2.35, f=abs(x)/span(z);
      const sill=sat((.30-y)/.13)**2;
      const tuck=sat((.689-y)/.44)**2*.031+sill*.065;
      const recess=s===1?sat((.582-abs(x))/.216)*sat((y-.475)/.069)*sat((.71-y)/.037):0;
      const crown=s===1?.026*sat((.49-y)/.065)*sat((y-.206)/.103):0;
      return [x-Math.sign(x)*tuck*pow(f,3),y,
        edge(z,f)+s*(d-.043*sill-.017*sat((y-.77)/.2)**2-.034*recess+crown)];
    };
    const L=2.35;
    patch(coat,28,36,(u,v)=>deck(2*u-1,mix(-L,L,v)));
    for(const s of [-1,1]){
      // Upper and lower bumpers.
      patch(coat,48,26,(u,v)=>{
        const [x,y]=deck(2*u-1,s*L);
        return end(s,x,mix(.178,y,v));
      });
      patch(coat,42,1,(u,v)=>{
        const p=deck(2*u-1,s*L);
        return v?p:end(s,p[0],p[1]);
      });
      const cuts=[-L,-axle-.368,-axle+.368,axle-.368,axle+.368,L];
      for(let n=0;n<5;n++){
        const lo=cuts[n],hi=cuts[n+1];
        const station=u=>mix(lo,hi,n%2?(1-cos(pi*u))*.5:u);
        patch(coat,n%2?30:19,12,(u,v)=>{
          const z=station(u), base=n%2?arch(z):.178;
          return wall(s,z,mix(base,belt(z),v));
        });
      }
      // Bumper corner cheeks and sill.
      for(const e of [-1,1]){
        patch(coat,26,1,(u,v)=>{
          const z=e*L, y=mix(.178,belt(z),u);
          return v?wall(s,z,y):end(e,s*span(z),y);
        });
        const z0=axle*e;
        for(const strip of [0,.01,.029]){
          patch(strip===0||jeep?black:coat,30,1,(u,v)=>{
            const angle=pi*u,r=.368+(strip===0?0:strip+(v-1)*(strip===.01?.01:.019));
            const z=z0+cos(angle)*r,y=tire+sin(angle)*r;
            return wall(s,z,y,strip===0?-v*.206:.011*(strip===.01?v:1-v)+.002);
          });
        }
        for(const side of [-1,1]){
          patch(black,2,1,(u,v)=>wall(s,z0+.368*side,mix(.178,tire,u),-v*.20));
        }
      }
      patch(suv?black:coat,16,3,(u,v)=>wall(s,mix(-1.024,1.024,u),.178+.074*v,.002+sin(pi*v)*.019));
      patch(chrome,15,1,(u,v)=>wall(s,mix(-1,1,u),.233+v*.008,.021));
      // Fine shoulder line, doors, pull-out handles and bonnet creases.
      patch(chrome,44,1,(u,v)=>{
        const z=mix(-2.03,2.05,u);
        return wall(s,z,belt(z)-.051+.003*v,.001);
      });
      for(const [top,bot] of [[-.94,-.94],[.255,.22],[1.36,.943]]){
        patch(gap,25,1,(u,v)=>{
          const z=mix(top,bot,u)+.004*(v-.5)+(top>1?.066:.019)*sin(pi*u);
          const y=mix(belt(z),.246,u);
          return wall(s,z,max(arch(z),y),.003);
        });
      }
      for(const mid of [.073,1.034]){
        patch(graphite,12,2,(u,v)=>{
          const z=mid+.187*(u-.5);
          return wall(s,z,belt(z)-.102+.021*(2*v-1)*sin(pi*u)**.36,.004);
        });
        patch(coat,12,5,(u,v)=>{
          const z=mid+.166*(u-.5);
          return wall(s,z,belt(z)-.092+.015*(2*v-1),.007+.021*sin(pi*u)*sin(pi*v));
        });
      }
      patch(gap,24,1,(u,v)=>deck(s*(.644+.101*u+.005*v),mix(-2.32,-1.04,u),.0015));
      patch(coat,23,2,(u,v)=>deck(s*(.584+.097*u+.045*v),mix(-2.32,-1.04,u),.01*sin(pi*v)*sin(pi*u)+.001));
    }
    patch(black,1,1,(u,v)=>[mix(-.724,.724,u),.185,mix(-2.17,2.17,v)]);
    for(const s of [-1,1]){
      patch(black,1,1,(u,v)=>[.712*s,mix(.178,.75,v),mix(-2.15,2.15,u)]);
    }
    // Greenhouse. Both front and rear windscreens curve into the pillars.
    const rake=jeep?.29:porsche?.701:id.startsWith('q7')?.346:suv?.486:benz?.977:.896;
    const sideStation=(u,t)=>{
      const front=(bmw?-.935:jeep?-1.12:-1.055)+(jeep?.683:.83)*t-.065*sin(pi*t);
      const back=(suv?2.142:skoda?1.94:1.793)-rake*t+.09*sin(pi*t);
      return mix(front,back,u);
    };
    const glassEdge=(u,t)=>{
      const z=sideStation(u,t);
      const w=.81-.154*t+.018*sin(pi*t)-.018*(2*u-1)**2;
      const y=mix(deck(w/span(z),z)[1]-.008,1.352+.028*sin(pi*u),t);
      return [w,y,z];
    };
    const side=(s,u,t,d=0)=>{
      const [w,y,z]=glassEdge(u,t);
      return [s*(w+d),y,z];
    };
    const shield=(s,f,t,d=0)=>{
      const [w,y,z]=glassEdge(s===1?1:0,t);
      const dome=(1-f*f), x=w*f, yy=deck(x/span(z),z)[1]-deck(w/span(z),z)[1];
      return [x,y+.008*(1-t)+mix(yy,.036*dome,t)+.011*dome*sin(pi*t)+d,z+s*((.045+.046*(1-t))*dome+d)];
    };
    const roof=(f,u,d=0)=>{
      const [w,y,z]=glassEdge(u,1);
      return [w*f,y+(.036+.014*sin(pi*u))*(1-f*f)+d,z+.045*(2*u-1)*(1-f*f)];
    };
    patch(jeep?black:coat,22,10,(u,v)=>roof(u*2-1,v));
    if(jeep||suv||bmw||benz)
      patch(windowGlass,18,10,(u,v)=>roof((u*2-1)*.843,mix(.08,.79,v),.003));
    for(const s of [-1,1]){
      patch(coat,22,12,(u,v)=>shield(s,u*2-1,v));
      patch(black,22,12,(u,v)=>shield(s,(2*u-1)*(.917+.047*(1-v)),mix(.016,.963,v),.003));
      patch(s>0?backGlass:windowGlass,22,12,(u,v)=>shield(s,(2*u-1)*(.89+.058*(1-v)),mix(.044,.938,v),.006));
      patch(coat,28,12,(u,v)=>side(s,u,v));
      const sill=(u,v)=>{
        const t=mix(.072+.021*u,.926-.035*u,v);
        const a=.018+.018*(1-v), b=1-(suv?.072:.106)-.045*v*v-.021*pow(1-v,4);
        return [mix(a,b,u),t];
      };
      function windowPatch(mat,from,to,base,top,off){
        patch(mat,max(3,Math.round(28*(to-from))),10,(u,v)=>{
          const [q,t]=sill(mix(from,to,u),mix(base,top,v));
          return side(s,q,t,off);
        });
      }
      windowPatch(chrome,0,1,0,1,.004);
      windowPatch(black,.006,.991,.027,.975,.007);
      const b=suv?.407:.475, c=suv?.748:.814;
      for(const [a1,a2] of [[.015,b-.008],[b+.032,c],[c+.022,.974]]){
        windowPatch(windowGlass,a1,a2,.056,.95,.011);
      }
      // Door glass upstand and diesel filler lid.
      patch(gap,8,1,(u,v)=>{
        const [q,t]=sill(b+.019+v*.0035,u);
        return side(s,q,t,.014);
      });
      if(s===1)patch(gap,20,1,(u,v)=>{
        const a=tau*u,r=.064+v*.005;
        return wall(s,1.82+r*cos(a),.72+r*sin(a),.005);
      });
      if(suv&&!porsche){
        patch(chrome,14,6,(u,v)=>roof(s*(.865+.024*cos(v*tau)),.037+.92*u,.017*(1+sin(tau*v))+.012*sin(pi*u)));
      }
      // Folding mirror with satin foot, body-coloured shell and indicator.
      patch(black,10,2,(u,v)=>[s*(.796+.176*v),.934+.032*v+.03*sin(tau*u),-.746+.056*cos(tau*u)]);
      for(const [mat,lo,hi] of [[black,0,.454],[coat,.454,1]]){
        patch(mat,18,7,(u,v)=>{
          const a=tau*u,t=mix(lo,hi,v)*pi;
          return [s*(.949+.115*cos(a)*sin(t)),.989-.069*cos(t),-.713+.102*sin(a)*sin(t)];
        });
      }
      patch(windowGlass,16,2,(u,v)=>[s*(.948+.101*cos(u*tau)*v),.99+.053*sin(u*tau)*v,-.64+.03*(1-v*v)]);
      patch(chrome,12,1,(u,v)=>[s*(.959+.108*cos(u*pi)),.979+.008*v,-.715-.102*sin(u*pi)]);
    }
    // High-mounted brake strip, rear wiper, shark-fin and upper spoiler.
    patch(centreStop,12,1,(u,v)=>shield(1,.507*(u-.5),.069+.027*v,.013));
    if(suv){
      patch(black,8,1,(u,v)=>shield(1,mix(-.55,.09,u),.131+.031*v,.016));
      patch(coat,20,6,(u,v)=>{
        const f=2*u-1,[x,y,z]=shield(1,f,1);
        return [x,y+.014-.022*sin(pi*v),z+.164*v];
      });
    }
    patch(jeep?black:coat,12,4,(u,v)=>{
      const [x,y,z]=roof(0,.858);
      return [x+.034*cos(tau*u)*(1-v),y+v*.067,z+.078*sin(tau*u)*(1-v)+.044*v];
    });

    // Rounded registration plates carry a texture only for the lettering.
    const tag=frontMat(0xffffff,.41,.08,{name:'Registration',map:canvasMap(640,144,(c,w,h)=>{
      c.fillStyle='#13191c'; c.fillRect(0,0,w,h);
      c.fillStyle='#edf2f3'; c.fillRect(7,7,w-14,h-14);
      c.strokeStyle='#59616a'; c.lineWidth=2; c.strokeRect(12,12,w-24,h-24);
      c.fillStyle='#1857a0'; c.fillRect(14,14,50,116);
      c.font='bold 18px sans-serif'; c.textAlign='center'; c.fillStyle='white'; c.fillText('IND',39,104);
      c.font='bold 100px Arial, sans-serif'; c.fillStyle='#081019'; c.fillText('BLR RUSH',341,110,524);
      for(const x of [78,603]){ c.beginPath(); c.arc(x,74,5,0,tau); c.fillStyle='#676871';c.fill(); }
    })});
    for(const s of [-1,1]){
      const y0=s>0?.594:.447;
      const plane=(w,h,d)=>(u,v)=>end(s,s*(u-.5)*w,y0+(v-.5)*h,d);
      patch(black,12,2,plane(.567,.149,.018));
      patch(chrome,12,2,plane(.549,.13,.021));
      patch(tag,12,2,plane(.537,.117,.023));
    }
    const script=(label,x,y,w,h,side=1,d=.016,italic=false)=>{
      const map=canvasMap(384,96,(c,cw,ch)=>{
        c.textAlign='center'; c.font=(italic?'italic ':'')+'bold 82px sans-serif';
        c.fillStyle='#181921'; c.fillText(label,cw*.5,81,cw-10);
        const grad=c.createLinearGradient(0,3,0,ch);
        for(const [t,color] of [[0,'#ffffff'],[.38,'#e9f2ff'],[.48,'#46505e'],[.98,'#cccfd1']])grad.addColorStop(t,color);
        c.fillStyle=grad; c.fillText(label,cw*.5-3,76,cw-10);
      });
      const glyph=lit(0xffffff,{map,alphaTest:.35,name:'Boot lettering'});
      patch(glyph,12,1,(u,v)=>end(side,x+side*(u-.5)*w,y+(v-.5)*h,d));
    };
    script(model,-.497,.559,max(.112,.029*model.length),.052,1,.011,porsche);
    script((car.engine||'2.0 TDI').toUpperCase(),.476,.559,.226,.043,1,.011);
    // Single-frame grille. Alternative cutouts and maker marks on the other
    // garage cars retain the dimensions, panel colour and orientation.
    const grille=(cx,cy,w,h,roundness=.12)=>{
      const rim=(a,t)=>end(-1,cx+(w+t)*Math.sign(cos(a))*pow(abs(cos(a)),roundness),
        cy+(h+t)*Math.sign(sin(a))*pow(abs(sin(a)),roundness),.007);
      patch(chrome,44,1,(u,v)=>rim(tau*u,.015*v));
      patch(black,44,1,(u,v)=>v?rim(tau*u,0):end(-1,cx,cy,.009));
    };
    if(jeep){
      for(let i=-3;i<=3;i++)grille(i*.122,.598,.043,.117,.47);
    }else if(bmw){
      for(let i of [-1,1])grille(i*.184,.605,.158,.103,.66);
    }else{
      grille(0,porsche?.427:benz||skoda||id==='city'?.596:.497,porsche?.386:.41,benz||skoda||id==='city'?.121:porsche?.136:.236,.26);
    }
    if(id==='city'){
      patch(chrome,22,2,(u,v)=>end(-1,(u-.5)*.91,.579+.073*v+.057*Math.abs(2*u-1),.014));
    }else if(skoda||bmw||jeep){
      for(let i=-9;i<=9;i++){
        if(bmw&&i===0)continue;
        patch(graphite,1,1,(u,v)=>end(-1,.037*i+.007*u,.520+.161*v,.013));
      }
    }else{
      for(let i=0;i<(benz?4:porsche?6:10);i++){
        patch(i%2===0?graphite:chrome,16,1,(u,v)=>end(-1,.753*(u-.5),(benz?.534:.295)+i*.044+.005*v,.012));
      }
    }
    for(const s of [-1,1]){
      const y=s>0?.789:jeep?.755:bmw?.731:porsche?.627:.618;
      const ring=(x,R,r)=>patch(chrome,24,6,(u,v)=>{
        const radius=R+r*cos(tau*v);
        return end(s,x+radius*cos(tau*u),y+radius*sin(tau*u),.02+r*sin(tau*v));
      });
      if(audi){
        const radius=s===1?.046:.058;
        for(let i=0;i<4;i++) ring((i-1.5)*radius*1.55,radius,.0054);
      }else if(bmw||benz||skoda){
        const r=benz&&s<0?.084:.045;
        ring(0,r,.005);
        patch(black,24,1,(u,v)=>end(s,r*v*cos(u*tau),y+r*v*sin(u*tau),.017));
        if(benz)for(let i=0;i<3;i++){
          const a=i*tau/3;
          panel(chrome,[[.007,0],[0,r],[-.007,0],[0,-.008]].map(([x,z])=>end(s,x*cos(a)+z*sin(a),y+z*cos(a)-x*sin(a),.024)));
        }
        if(bmw)for(let i of [-1,1])patch(i===1?beam:chrome,10,1,(u,v)=>end(s,.031*i*v*cos(pi*u/2),y+.031*i*v*sin(pi*u/2),.021));
        if(skoda)script('Š',0,y,.059,.072,s,.023);
      }else{
        script(jeep?'Jeep':porsche?'P O R S C H E':'H',0,y,porsche?.383:jeep?.151:.076,porsche?.041:.059,s,.019);
      }
    }
    // The lens follows the corner of the metal. Five layers leave a real
    // lip, reflector, milky light pipe and bright core.
    const lens=frontMat(0xe3070a,.18,.26,{name:'Red reflector',emissive:0x7f0002});
    const clear=frontMat(0xb6c6d0,.13,.37,{name:'Headlamp'});
    const profile=porsche?[.285,.57,.829]:bmw?[.255,.562,.83]:
      id==='city'?[.324,.568,.84]:skoda?[.459,.665,.84]:benz?[.42,.611,.834]:
      id==='q7'?[.347,.592,.841]:[.388,.61,.842];
    for(const s of [-1,1]){
      function rear(u,v,d){
        const x=curve(profile,u)+.01*(1-v)*(1-u);
        const bottom=porsche?.712+.025*u:bmw||id==='city'?.759-.087*sat((u-.42)/.17):
          benz?.763-.078*sin(u*pi*.91):skoda?.653+.027*u:jeep?.71-.016*u:
          suv?.685+.006*u:.731-.051*u+.012*cos(tau*u);
        const top=(porsche?.802:.845)+.025*u-.007*pow(u,4);
        const round=(benz||porsche?.044:skoda?.012:.027)*(1-sqrt(max(0,1-pow(2*u-1,benz?4:10))));
        return end(1,s*x,mix(bottom+round,top-round,v),d);
      }
      const strip=(mat,fn,u1,u2,v1,v2,w,d,steps=18)=>{
        patch(mat,steps,1,(u,v)=>fn(mix(u1,u2,u),mix(v1,v2,u)+(v-.5)*w,d));
      };
      patch(black,28,4,(u,v)=>rear(u,v,.007));
      patch(red,26,4,(u,v)=>rear(.009+.982*u,.035+.93*v,.011));
      patch(lens,19,1,(u,v)=>rear(.025+.954*u,.16+.459*v,.014));
      patch(red,18,1,(u,v)=>rear(.067+.876*u,.29+.27*v,.016));
      if(bmw||id==='city'){
        strip(lamp,rear,.023,.952,.525,.523,.158,.018);
        strip(lamp,rear,.497,.966,.243,.251,.094,.018);
      }else if(skoda){
        strip(lamp,rear,.09,.903,.844,.814,.083,.018);
        strip(lamp,rear,.097,.905,.137,.102,.075,.018);
        strip(lamp,rear,.897,.883,.103,.832,.086,.018,5);
      }else if(benz){
        for(const q of [.21,.49,.75])strip(lamp,rear,.084,.933,q,q+.067,.082,.018);
      }else if(porsche){
        strip(lamp,rear,.062,.955,.632,.613,.087,.019);
        strip(lamp,rear,.612,.899,.262,.267,.079,.019);
      }else{
        strip(lamp,rear,.055,.91,.716,.709,.094,.018);
        strip(lamp,rear,.146,.86,.252,.24,.086,.018);
        strip(lamp,rear,.054,.15,.726,.247,.07,.018,4);
        strip(lamp,rear,.86,.911,.232,.704,.071,.018,4);
      }
      for(let j=0;j<9;j++)strip(lens,rear,.20+.067*j,.231+.067*j,.439,.44,.113,.018,1);
      strip(graphite,rear,.695,.901,.53,.518,.128,.019,5);
      if(suv&&!porsche)strip(lamp,rear,.045,.959,.49,.49,.054,.02);
      if(porsche)strip(lamp,(u,v,d)=>end(1,s*u,v,d),0,.31,.748,.748,.012,.009);
      // Boot lid recess, lower bumper sweep and parking sensors.
      for(const [x1,y1,x2,y2] of [[.74,.882,.658,.693],[.658,.693,.548,.498],[.548,.498,.49,.48],[.49,.48,0,.48]]){
        patch(gap,15,1,(u,v)=>end(1,s*(mix(x1,x2,u)+.0034*v),mix(y1,y2,u)+.003*v,y1>.69?.024:.004));
      }
      patch(chrome,20,1,(u,v)=>end(1,s*.574*u,.711+.008*v,.013));
      patch(graphite,20,1,(u,v)=>end(1,s*.441*u,.699+.009*v,.009));
      patch(suv?black:gap,18,1,(u,v)=>end(1,s*.843*u,.449+.011*u*u+.004*v,.003));
      patch(black,22,4,(u,v)=>end(1,s*.835*u,mix(.177,.26+(suv?.085:.031)*pow(u,3),v),.008));
      patch(suv?chrome:graphite,20,1,(u,v)=>end(1,s*.736*u,.205+.014*v+.005*u*u,.012));
      patch(red,15,1,(u,v)=>end(1,s*(.535+.287*u),.325+.021*u+.024*v,.013));
      for(const x of [.274,.725]){
        patch(graphite,14,1,(u,v)=>end(1,s*x+(.011+.0025*v)*cos(tau*u),.392+(.011+.0025*v)*sin(tau*u),.004));
      }
      // Twin tips under left rear for the 2.0 TDI.
      if(s===-1||bmw||porsche||id==='q7'||id==='a6'){
        for(const offset of [-.043,.043]){
          const pipe=(u,r,z)=>[s*(.554+offset+r*cos(tau*u)),.196+.881*r*sin(tau*u),z];
          patch(chrome,20,1,(u,v)=>pipe(u,.039,2.222+.144*v));
          patch(chrome,20,1,(u,v)=>pipe(u,.034+.005*v,2.366));
          patch(black,20,1,(u,v)=>pipe(u,.034*v,2.36));
        }
      }
      function front(u,v,d){
        const x=.434+.398*u+.033*(1-v)*(1-u);
        const lo=(id==='city'?.61:jeep?.557:.536)+.037*u+.024*pow(2*u-1,6);
        const hi=.72+.018*u-.019*pow(2*u-1,8);
        return end(-1,s*x,mix(lo,hi,v),d);
      }
      if(porsche){
        // Oval LED nacelles sit on top of the front wings.
        const nacelle=(u,t,d)=>deck(s*(.717+t*.146*cos(tau*u)), -2.06+t*.241*sin(tau*u),d);
        patch(black,32,5,(u,v)=>nacelle(u,v,.007+.018*(1-v*v)));
        patch(clear,32,5,(u,v)=>nacelle(u,v*.885,.014+.018*(1-v*v)));
        for(let j=0;j<4;j++){
          patch(beam,10,1,(u,v)=>deck(s*(.718+(j%2?.056:-.056)+.016*v*cos(u*tau)),
            -2.061+(j>1?.091:-.091)+.026*v*sin(u*tau),.035));
        }
      }else{
        patch(chrome,22,3,(u,v)=>front(u,v,.007));
        patch(black,22,3,(u,v)=>front(.009+.984*u,.03+.938*v,.009));
        for(const q of [.232,.517]){
          for(const [mat,r,d] of [[clear,.134,.013],[graphite,.117,.016],[black,.098,.018],[beam,.049,.02]]){
            patch(mat,18,1,(u,v)=>front(q+r*v*cos(u*tau),.477+2.2*r*v*sin(u*tau),d));
          }
        }
        if(bmw){
          for(const q of [.232,.517])patch(beam,18,1,(u,v)=>front(q+(.12+.013*v)*cos(u*tau),.477+(.265+.031*v)*sin(u*tau),.022));
        }else if(benz||jeep||id==='city'){
          strip(beam,front,.06,.906,.83,.86,.084,.021);
          if(benz)strip(beam,front,.06,.28,.83,.214,.086,.022);
        }else{
          strip(beam,front,.032,.618,.753,.812,.083,.022);
          strip(beam,front,.618,.738,.812,.568,.076,.022);
          strip(beam,front,.738,.966,.568,.679,.089,.022);
          strip(beam,front,.033,.105,.752,.145,.068,.022);
          strip(beam,front,.104,.489,.145,.152,.072,.022);
        }
      }
      patch(black,18,3,(u,v)=>end(-1,s*(.477+.317*u+.039*(1-v)),.309+.154*v+.011*u,.006));
      for(let j=0;j<3;j++)patch(j===2?chrome:graphite,16,1,(u,v)=>end(-1,s*(.514+.274*u),.338+.038*j+.008*v+.008*u,.009));
      patch(black,21,1,(u,v)=>end(-1,s*.812*u,.206+.039*v,.003));
    }
    flush(body);
    // Only deform on hits. Retain rest positions to restore panels on
    // restart and prevent permanent creep as the damage level goes up.
    const rest=new WeakMap();
    let lastDamage={front:0,rear:0,left:0,right:0};
    function deform(d){
      const front=sat((d?.front||0)/100), rear=sat((d?.rear||0)/100);
      const left=sat((d?.left||0)/100), right=sat((d?.right||0)/100);
      if(front===lastDamage.front && rear===lastDamage.rear && left===lastDamage.left && right===lastDamage.right)return;
      lastDamage={front,rear,left,right};
      if(front+rear+left+right===0 && !rest.has(body.children[0]))return;
      for(const mesh of body.children){
        const geo=mesh.geometry,attr=geo.attributes.position,a=attr.array;
        if(!rest.has(mesh))rest.set(mesh,a.slice());
        const p=rest.get(mesh);
        if(front+rear+left+right===0)a.set(p);
        else for(let i=0;i<a.length;i+=3){
          const x=p[i],y=p[i+1],z=p[i+2],sy=sat((1.017-y)/.319);
          const crunch=sy*sat((abs(z)-1.64)/.692)**2*(z>0?rear:front);
          const side=sy*sat((abs(x)-.495)/.401)**2*(x>0?right:left)*sat((1.433-abs(z))/.431);
          // The two corners crush at different rates; the central mounting
          // face and number plate stay comparatively rigid.
          const focal=sat(1-abs(x+.56)/.52);
          const crease=sin(x*13+z*6+y*19)*sin(z*13+x*9);
          const fold=crunch*focal;
          a[i]=x-Math.sign(x)*side*(.165+.027*crease);
          a[i+1]=y+.043*fold*crease+.027*side*crease-.032*fold;
          a[i+2]=z-Math.sign(z)*crunch*(.139+.116*focal-.065*x+.041*focal*crease);
        }
        attr.needsUpdate=true; geo.computeVertexNormals();
      }
    }
    // Revolved tyres and diamond-cut alloy. One spinning assembly is
    // shared at all four corners; the calipers stay on the steering knuckle.
    const tyreWall=frontMat(0x24262a,.72,.02,{name:'Shoulder rubber'});
    const wheel=new T.Group(), caliper=new T.Group();
    const radial=(angle,r,x)=>[x,r*sin(angle),r*cos(angle)];
    const profileBand=(mat,points,n=36)=>{
      patch(mat,n,points.length-1,(u,v,i,j)=>radial(tau*u,points[j][0],points[j][1]));
    };
    profileBand(rubber,[[.22,-.103],[.285,-.114],[.31,-.104],[.326,-.088],[.329,-.054],[.329,.054],[.326,.088],[.31,.104],[.295,.112]]);
    profileBand(tyreWall,[[.295,.112],[.263,.118],[.244,.112],[.222,.109]]);
    profileBand(rubber,[[.27,.118],[.273,.118],[.279,.118]]);
    profileBand(chrome,[[.228,.112],[.224,.117],[.218,.117],[.212,.109]]);
    profileBand(graphite,[[.214,.109],[.211,.046],[.162,.046],[.16,.096]]);
    profileBand(black,[[.212,.054],[0,.054]]);
    profileBand(graphite,[[.167,.063],[.166,.079],[.073,.079]]);
    profileBand(chrome,[[.165,.079],[.133,.079],[.102,.08]]);
    profileBand(graphite,[[.067,.093],[.061,.113],[.034,.116]]);
    profileBand(black,[[.034,.118],[0,.118]]);
    profileBand(chrome,[[.034,.119],[.031,.119]]);
    for(let i=0;i<spokes;i++){
      const a=tau*i/spokes;
      for(const direction of [-1,1]){
        const spoke=x=>[
          radial(a+direction*.02,.046,x-.003),
          radial(a+direction*.23,.045,x),
          radial(a+direction*.232,.218,x+.005),
          radial(a+direction*.098,.219,x+.005)
        ];
        const upper=spoke(.112),lower=spoke(.086);
        panel(chrome,upper);
        band(graphite,upper,lower,true);
      }
      patch(black,8,1,(u,v)=>[.115,.046*sin(a)+v*.007*sin(tau*u),.046*cos(a)+v*.007*cos(tau*u)]);
    }
    for(let j=-1;j<=1;j++)profileBand(gap,[[.3295,.045*j-.003],[.3295,.045*j+.003]]);
    // The stationary caliper and the moving wheel need distinct transforms.
    // Bake rolling parts into one vertex-coloured surface for all four corners.
    const rolling=frontMat(0xffffff,.47,.19,{vertexColors:true,name:'Rolling assembly'});
    const combined={v:[],i:[],uv:[],rgb:[]};
    for(const [mat,chunk] of bins){
      const index=combined.v.length/3;
      combined.v.push(...chunk.v);
      combined.uv.push(...chunk.uv);
      for(const i of chunk.i)combined.i.push(index+i);
      for(let i=0;i<chunk.v.length;i+=3)combined.rgb.push(mat.color.r,mat.color.g,mat.color.b);
    }
    bins.clear(); bins.set(rolling,combined);
    flush(wheel);
    patch(red,10,4,(u,v)=>{
      const a=mix(-.436,.436,u);
      return radial(a,.15+.028*cos(tau*v),.084+.012*sin(tau*v));
    });
    flush(caliper);
    const wheels=[];
    for(const s of [-1,1])for(const e of [-1,1]){
      const knuckle=new T.Group(),spin=wheel.clone();
      knuckle.position.set(s*.768,tire,e*axle);
      knuckle.scale.set(1,tire/.329,tire/.329*sy/sz);
      knuckle.add(spin,caliper.clone()); shell.add(knuckle);
      wheels.push({s,e,knuckle,spin});
    }
    const phase={roll:0,pitch:0,rot:0};
    function update(g={},dt=0){
      const v=g.v||0, steer=max(-1,min(1,g.steer||0));
      const brake=!!(g.brake||g.assistBraking), delta=max(0,min(.1,dt)), weight=1-Math.exp(-delta*8);
      phase.pitch=mix(phase.pitch,max(-.031,min(.031,(g.longG||0)*.028)),weight);
      phase.roll=mix(phase.roll,(suv?.034:.023)*steer*sat(v/71),weight);
      // Timeline previews sample suspension at the selected instant.
      body.rotation.x=g.photo?max(-.031,min(.031,(g.longG||0)*.028)):phase.pitch;
      body.rotation.z=g.photo?(suv?.034:.023)*steer*sat(v/71):phase.roll;
      body.position.y=g.rough?.005*sin(phase.rot*1.8):0;
      phase.rot=(phase.rot-v*delta/(3.6*tire*sy))%tau;
      for(const {s,e,knuckle,spin} of wheels){
        knuckle.rotation.y=(s===1?0:pi)-(e===-1?steer*.435/(1+v*.022):0);
        spin.rotation.x=s*(g.photo?(-g.dist/(tire*sy))%tau:phase.rot);
      }
      centreStop.color.setHex(brake?0xff3435:0x6d0b0c);
      lamp.color.setHex(brake?0xff7a54:0xff2327);
      lens.emissive.setHex(brake?0xff1003:0x750005);
      red.emissive.setHex(brake?0x850009:0x280007);
      deform(g.damage);
    }
    return {root,update};
  }
  return {build};
})();

