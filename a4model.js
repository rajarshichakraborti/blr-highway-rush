'use strict';
// Project the nearby street into the existing physical coat. The distant
// environment stays in the PMREM probe. Nearby panes and lamps need parallax
// over the curved sheet metal, especially with a moving chase/photo camera.
const rushClearcoat=(()=>{
  const state=new Float32Array(4);
  function update(g){
    state[0]=(g.roam?.z??g.dist??0)%96;
    state[1]=g.night?1:0;
    const rain=typeof prefs!=='undefined'&&prefs.rain;
    state[2]=typeof rainPocket==='function'?rainPocket(g,rain):Math.min(1,Math.max(0,g.wetness??Number(!!rain)));
    state[3]=g.tunnel56||0
  }
  // Three consecutive 120 m scenery sectors at a time. Bake the actual
  // verge, trees, signs and overhead beams into two elevations and a ceiling.
  // Reuse each sector until the vehicle has passed it by a full sector.
  // No cube cameras, extra passes, per-frame readbacks or time-driven scroll.
  function surroundings(T) {
    const scale=typeof innerWidth==='number'&&innerWidth<900?.5:1;
    const cv=document.createElement('canvas');
    cv.width=1152*scale;cv.height=288*scale;
    const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);
    tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;
    tex.name='Roadside elevations';
    const road=new T.Vector4(0,8,0,0),slots=[null,null,null],contact=new T.Vector4();
    let sky=-1;
    function paintSky(g) {
      const h=g.sky?.naturalHeight||0,w=g.sky?.naturalWidth||0;
      if(sky===w)return false;
      sky=w;
      c.save();c.scale(scale,scale);
      const light=g.lightAt,night=g.night;
      const day=light==='day'||!light||light==='route'&&(g.route?.theme==='country'||['sky1','sky2'].includes(g.route?.art));
      const gradient=c.createLinearGradient(0,0,0,64);
      gradient.addColorStop(0,night?'#071631':day?'#587da6':'#505386');
      gradient.addColorStop(.77,night?'#364d70':day?'#ddf0fa':'#feab65');
      gradient.addColorStop(1,night?'#8294a5':day?'#b3c9dc':'#a4a2a1');
      c.fillStyle=gradient;c.fillRect(0,0,1152,64);
      // Mirror the edges of the cloud strip so crossing North has no seam.
      if(h&&w){
        c.globalAlpha=night?.27:.66;
        for(let i=0;i<2;i++){
          if(i){c.translate(1152,0);c.scale(-1,1)}
          c.drawImage(g.sky,0,0,w,h*(night?.44:day?.38:.56),0,0,576,64)
        }
      }
      c.restore();return true
    }
    function sector(g,k,slot,objects){
      const start=k*120,offset=384*slot;
      c.save();c.scale(scale,scale);c.translate(offset,0);
      c.clearRect(0,64,384,224);
      const sorted=objects.filter(o=>o.art?.width&&o.art?.height&&o.art.complete!==false&&o.w>0&&o.w<100&&
        Number.isFinite(o.z+o.x)&&!o.type&&!o.roadDetail).sort((a,b)=>Math.abs(b.x)-Math.abs(a.x));
      const trees=typeof scenery!=='undefined'&&scenery?.trees;
      const lights=typeof lamps!=='undefined'&&lamps;
      for(const side of [-1,1]){
        const y0=side===-1?64:144;
        c.save();c.beginPath();c.rect(0,y0,384,80);c.clip();
        for(const o of sorted) {
          if(o.x*side<.1)continue;
          const lamp=lights&&lights.includes(o.art);
          const art=o.art,z=(o.z-start)*3.2;
          const w=o.w*3.2,h=w*art.height/art.width*(o.squash||1);
          const y=y0+80-3.2*(o.rise||0);
          c.drawImage(art,z-w*.5,y-h,w,h);
          if(lamp){
            c.fillStyle=g.night?'#ffdeb1':'#ecf8ff';
            c.fillRect(z-1.8,y-h+1,3.6,1.2)
          }
        }
        c.restore()
      }
      c.save();c.beginPath();c.rect(0,224,384,64);c.clip();
      const half=g.half||6;
      // Looking up through the same overhanging crowns and gantries that
      // shade the roof. Their positions are in road metres, even in replay.
      for(const o of sorted){
        const z=(o.z-start)*3.2,side=Math.sign(o.x);
        if(trees?.includes(o.art)){
          const spread=Math.min(36,Math.max(0,half+2.8+o.w*.62-Math.abs(o.x))*32/(half+2.8));
          if(spread<1)continue;
          const w=o.w*3.2;
          c.drawImage(o.art,0,0,o.art.width,o.art.height*.65,z-w*.5,side>0?288-spread:224,w,spread)
        }else if(lights&&lights.includes(o.art)){
          c.fillStyle='#151d26';c.fillRect(z-.5,side>0?274:224,1,14);
          c.fillStyle=g.night?'#ffedca':'#687180';c.fillRect(z-1.9,side>0?274:235,3.8,2.7)
        }else if(o.banner&&o.w>5&&Math.abs(o.x)<half){
          c.fillStyle='#38455a';c.fillRect(z-1,224,2,64)
        }
      }
      if(g.route?.urban||g.route?.theme==='local'){
        c.lineWidth=.76;c.strokeStyle='#131b26cf';
        for(const j of [0,1,3]){
          const x=43+((k*31+31)%250)+j*2.4;
          c.beginPath();c.moveTo(x,224);c.quadraticCurveTo(x+5,249,x+12,288);c.stroke()
        }
      }
      const elevation=g.path?.features;
      if(elevation)for(const f of elevation){
        if(f.kind!=='double'||f.to<start||f.from>start+120)continue;
        const x=(f.from-start)*3.2,w=(f.to-f.from)*3.2;
        c.fillStyle=g.night?'#24272f':'#7e8389';c.fillRect(x,224,w,64);
        c.fillStyle=g.night?'#0d1019':'#454954';
        for(const pos of [236,273])c.fillRect(x,pos,w,3);
        for(let j=Math.ceil(Math.max(start,f.from)/28);j*28<Math.min(start+120,f.to);j++){
          const sx=(j*28-start)*3.2;
          c.fillRect(sx,224,4,64);c.fillStyle=g.night?'#ffda99':'#c5caca';
          c.fillRect(sx+4,234,3,7);c.fillRect(sx+4,271,3,7);
          c.fillStyle=g.night?'#0d1019':'#454954'
        }
      }
      c.restore();c.restore()
    }
    function update(g){
      const d=g.roam?.z??g.dist??0;
      road.set(d%360,(g.half||6)+2.8,(g.half||6),0);
      contact.set(g.brake||g.assistBraking?1:0,Math.min(1,Math.abs(g.v||0)/140),
        1-Math.min(.92,(g.damage?.left||0)*.019),1-Math.min(.92,(g.damage?.right||0)*.019));
      let dirty=paintSky(g);
      if(g.blocks?.get&&!g.roam){
        const k=Math.floor(d/120);
        for(let n=k-1;n<=k+1;n++){
          const slot=(n%3+3)%3,block=g.blocks.get(n);
          if(slots[slot]?.n===n&&(!block||slots[slot].block===block))continue;
          if(!block&&slots[slot]===null)continue;
          sector(g,n,slot,block||[]);
          slots[slot]={n,block};dirty=true
        }
        road.w=1
      }
      if(dirty)tex.needsUpdate=true
    }
    return {update,tex,road,contact}
  }
  function apply(material,role,probe){
    const previous=material.onBeforeCompile;
    const traffic=role==='traffic',glass=role==='glass';
    // Scene teardown disposes texture-valued material fields once.
    if(probe)material.rushStreetMap=probe.tex;
    material.customProgramCacheKey=()=> 'rush-lacquer-2-'+role;
    material.onBeforeCompile=(shader,renderer)=>{
      previous.call(material,shader,renderer);
      shader.uniforms.hrStreet={value:state};
      if(probe){
        shader.uniforms.hrCorridor={value:probe.tex};
        shader.uniforms.hrRoad={value:probe.road};
        shader.uniforms.hrContact={value:probe.contact};
        shader.fragmentShader='uniform sampler2D hrCorridor; uniform vec4 hrRoad,hrContact;\n'+shader.fragmentShader
      }
      const varying='varying vec3 hrWorld,hrBody;\n';
      shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n hrBody=position; hrWorld=(modelMatrix*vec4(position,1.0)).xyz;');
      shader.fragmentShader=varying+'uniform vec4 hrStreet;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        {
          vec3 viewDirHR=normalize(vViewPosition);
          vec3 ray=inverseTransformDirection(reflect(-viewDirHR,normal),viewMatrix);
          float edge=1.0-clamp(dot(normal,viewDirHR),0.,1.);
          float night=hrStreet.y,wet=hrStreet.z,enclosed=hrStreet.w;
          float coat=${glass?'0.96':role==='chrome'?'0.72':role==='panel'?'0.32':'0.54'};
          ${traffic?`
            // Tyres and dark trim remain matte. Blue-tinted glazing has
            // lower roughness and catches the sky at shallower angles.
            float tinted=smoothstep(.014,.052,diffuseColor.b-diffuseColor.r);
            float painted=smoothstep(.026,.13,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
            coat=mix(.38*painted,.79,tinted)*smoothstep(.3,.7,hrBody.y);
            coat*=1.-smoothstep(18.,44.,length(vViewPosition));
          `:''}
          ${!probe?`          float reach=clamp((8.0-sign(ray.x)*hrWorld.x)/max(.25,abs(ray.x)),2.,27.);
          float along=hrStreet.x-hrWorld.z-ray.z*reach;
          float rise=hrWorld.y+ray.y*reach;
          vec2 windows=vec2(along/2.,rise/2.85);
          vec2 span=fwidth(windows);
          vec2 pane=abs(fract(windows)-.5);
          float mullion=smoothstep(.39,.47,pane.x);
          float beams=smoothstep(.32,.42,pane.y);
          float gap=sin(along*.39269908+.8*sign(ray.x));
          float wall=smoothstep(-.82,-.52,gap)*(1.-smoothstep(6.4,10.6,rise));
          wall*=smoothstep(-.12,.85,rise)*(1.-enclosed);
          float clearView=1.-smoothstep(.06,.67,max(span.x,span.y));
          float panes=(1.-mullion)*(1.-beams)*clearView;
          vec3 horizon=mix(vec3(.61,.77,.92),vec3(.05,.095,.17),night);
          vec3 hue=mix(vec3(.63,.83,1.),vec3(1.,.55,.20),step(0.,ray.x));
          vec3 frontage=vec3(.047,.058,.076)+hue*panes*(.16+night*.25);
          vec3 reflected=mix(horizon,frontage,wall);
          float ground=1.-smoothstep(-.15,.16,ray.y);
          reflected=mix(reflected,vec3(.048,.053,.066),ground);
          // A passing strip of warm light glides across reflective panels.
          float source=abs(fract(along/16.+.17)-.5)*16.;
          float light=clearView/(1.+source*source*3.6+2.1*(rise-4.1)*(rise-4.1));
          reflected+=hue*light*(.54+night*2.75+wet*.72);
          reflected=mix(reflected,vec3(.16,.21,.28),enclosed*.8);
          float glaze=coat*(.102+.36*edge*edge+.066*wet);
`:`
          float barrier=hrRoad.y;
          float traceS=hrRoad.x-hrWorld.z;
          float reach=clamp((barrier-sign(ray.x)*hrWorld.x)/max(.07,abs(ray.x)),.4,86.);
          float top=(10.2-hrWorld.y)/max(.045,ray.y);
          float zSide=traceS-ray.z*reach;
          float ySide=hrWorld.y+ray.y*reach;
          float zTop=traceS-ray.z*top;
          float xTop=hrWorld.x+ray.x*top;
          float topWeight=step(top,reach);
          float scanZ=mix(zSide,zTop,topWeight);
          float scanY=mix((ray.x<0.?144.:224.)-clamp(ySide*3.2,2.,78.),
                           256.+30.*clamp(xTop/barrier,-1.,1.),topWeight);
          vec2 uvRoad=vec2(scanZ/360.,1.-scanY/288.);
          float farView=1.-smoothstep(34.,74.,min(reach,top));
          float sideFade=smoothstep(-.1,1.0,ySide)*(1.-smoothstep(20.,24.,ySide));
          float coverHR=hrRoad.w*farView*mix(sideFade,1.,topWeight);
          vec4 sampleHR=texture2D(hrCorridor,uvRoad);
          vec2 skyUV=vec2(.5+ray.x*.34+ray.z*.14,1.-(59.-54.*max(0.,ray.y))/288.);
          vec3 skyHR=texture2D(hrCorridor,skyUV).rgb;
          skyHR=mix(skyHR,vec3(dot(skyHR,vec3(.20,.69,.11)))*vec3(.77,.90,1.05),wet*.75);
          vec3 reflected=mix(skyHR, sampleHR.rgb*(.72+night*1.1),sampleHR.a*coverHR);
          // Reflected lane markings cross the lower doors and rear panel.
          float groundHit=hrWorld.y/max(.085,-ray.y);
          vec2 laneHR=vec2(hrWorld.x+ray.x*groundHit,traceS-ray.z*groundHit);
          float roadside=abs(laneHR.x);
          float paintHR=(1.-smoothstep(.035,.13,abs(mod(laneHR.x+hrRoad.z-.49+1.825,3.65)-1.825)))*
            (1.-smoothstep(1.4,1.8,abs(mod(laneHR.y+6.,12.)-6.)))*(1.-smoothstep(hrRoad.z-.97,hrRoad.z,roadside));
          vec3 pavement=vec3(.047,.055,.065)+.26*paintHR*(1.-smoothstep(.25,1.,fwidth(roadside)));
          pavement+=vec3(.38,.28,.09)*(1.-smoothstep(.055,.18,abs(roadside-hrRoad.z+.16)));
          reflected=mix(reflected,pavement*(1.-night*.65),1.-smoothstep(-.14,.10,ray.y));
          // Small, warm specular highlights only at the bright window and
          // luminaire pixels. At night clear glass lets the cabin read.
          float hot=smoothstep(.38,.94,max(sampleHR.r,max(sampleHR.b,sampleHR.g)));
          reflected+=sampleHR.rgb*hot*sampleHR.a*coverHR*(.31+1.95*night+.3*wet);
          float lampHR=abs(mod(traceS-ray.z*min(top,40.)+4.,8.)-4.);
          float barHR=(1.-smoothstep(.18,.76,lampHR))*smoothstep(.16,.61,ray.y);
          reflected=mix(reflected,vec3(.033,.042,.063)+barHR*vec3(1.46,1.18,.77),enclosed);
          float fresnelHR=.13+.64*edge*edge+.067*wet;
          float glaze=coat*fresnelHR;
          ${glass?`
            // Laminate transmits the interior most strongly at normal
            // incidence. Suppress the broad studio probe under real foliage.
            outgoingLight*=.49+.20*(1.-wet)+night*.14;
            glaze=clamp(.29+.50*edge*edge+.092*wet,0.,.81);
          `:`
            // Grazing panels mirror the street, the base paint remains
            // opaque at normal incidence. Only lower sills receive road dirt.
            float dh=smoothstep(.24,.67,hrBody.y);
            float wash=step(.35,coat)*(.19+.09*wet);
            outgoingLight*=mix(.61,.99,dh);
            outgoingLight*=1.-wash*coverHR*sampleHR.a;
            glaze=min(.72,glaze+.072*coat);
          `}
          `}
          outgoingLight=mix(outgoingLight,reflected,glaze);
          ${!probe?'':`
            // Spill onto the boot comes from each working light circuit.
            // The outer LED strips stay saturated under soft overcast skies.
            vec2 lobeHR=(vec2(abs(hrBody.x),hrBody.y)-vec2(.677,.784))*vec2(3.3,7.8);
            float lampLife=mix(hrContact.z,hrContact.w,step(0.,hrBody.x));
            float spillHR=(.038+.094*night+.30*hrContact.x)*smoothstep(1.93,2.22,hrBody.z);
            outgoingLight+=vec3(1.,.023,.005)*lampLife*spillHR/(1.+dot(lobeHR,lobeHR)*2.7);
            // Film adheres to the panel in object space. Small droplets gain
            // a bright caustic lip and an opposite dark edge. The larger drops
            // stretch back along the panel under the slipstream.
            vec2 filmUV=vec2(hrBody.x+hrBody.z*.53,hrBody.y-hrBody.z*.68)*vec2(23.,17.);
            vec2 pixel=fwidth(filmUV);
            float aaHR=max(pixel.x,pixel.y);
            if(wet>.03&&aaHR<.71){
              vec2 cell=floor(filmUV);
              vec3 hash3=fract(cell.xyx*vec3(.1031,.1030,.0973));
              hash3+=dot(hash3,hash3.yzx+33.33);
              vec2 jitter=fract((hash3.xx+hash3.yz)*hash3.zy);
              vec2 bead=fract(filmUV)-.5+(jitter-.5)*.55;
              float radius=.056+.128*jitter.y*jitter.y;
              bead.y*=1.0-.24*hrContact.y*jitter.x;
              float q=length(bead);
              float mask=(1.-smoothstep(radius*.56,radius+.34*aaHR,q))*
                (1.-smoothstep(.16,.70,aaHR))*wet;
              float rimHR=smoothstep(-.52,.64,(bead.y-bead.x*.64)/radius);
              vec3 spark=mix(vec3(.34,.42,.49),vec3(1.56,1.81,2.04),rimHR);
              outgoingLight=outgoingLight*(1.-mask*.56)+mask*rimHR*spark*(.18+coat*.48)*(1.-.57*night);
            }
          `}
        }
        #include <opaque_fragment>`);
    }
  }
  return {apply,update,surroundings}
})();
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
    q7: [5.05,1.74,0xe2ebf1,'Q7',5],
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
  function build(T,car={},reference=null) {
    const id=Object.hasOwn(spec,car.id)?car.id:'a4';
    const [length,height,paint,model,spokes]=spec[id];
    const kit=typeof garage57!=='undefined'?garage57.look(car):{};
    // The numbered paint reference is an optional legacy skin. A custom
    // livery always uses the real panel, glass and registration meshes.
    if(kit.paint!=null||kit.plate||kit.stripe!=null)reference=null;
    const jeep=id.startsWith('compass'), bmw=id==='bmw', benz=id==='merc',
      audi=/^[aq]/.test(id), porsche=id==='macan'||id==='cayenne',
      skoda=id==='rapid'||id==='octavia', suv=height>1.55;
    const q7=id.startsWith('q7'), city=id==='city', a4=id==='a4', a6=id==='a6', macan=id==='macan';
    // Body hard points in local metres. The backlight, pillars and spoiler
    // follow these stations so saloons, liftbacks and SUVs keep their own
    // proportions even with a common wheel and paint pipeline.
    //           rear glass foot, top, roof half-width, arch centre, lip
    const [tail,header,roofWidth,axle,lip]=({
      a4:      [1.635,.851,.621,1.407,.016],
      a6:      [1.826,.932,.615,1.387,.020],
      q3:      [2.113,1.403,.613,1.391,.020],
      q5:      [2.147,1.654,.681,1.424,.017],
      q7:      [2.196,1.857,.729,1.397,.012],
      q7old:   [2.167,1.714,.676,1.392,.017],
      bmw:     [1.659,.841,.610,1.423,.032],
      merc:    [1.701,.768,.598,1.428,.026],
      macan:   [2.081,1.182,.583,1.403,.041],
      cayenne: [2.132,1.485,.641,1.398,.023],
      jeep:    [2.193,1.875,.715,1.372,.009],
      octavia: [1.984,.903,.642,1.359,.024],
      rapid:   [1.796,.939,.651,1.373,.013],
      city:    [1.642,.808,.626,1.396,.014]
    })[jeep?'jeep':id];
    const shell=new T.Group(), root=new T.Group(), body=new T.Group();
    root.add(shell); shell.add(body);
    root.name='Rush • '+(car.name||model);
    const sy=height/1.43, sz=length/4.70, sx=(car.width||1.83)/1.83;
    shell.scale.set(sx,sy,sz);

    // Each rigid assembly batches its geometry by finish. Trim, lettering,
    // reflectors and seams add triangles without adding a draw per detail.
    const bins=new Map(), noseMeshes=[];
    // Keep the grille, lamps and badge in the same mesh as their rear
    // counterparts. Only the last index range needs to be omitted when
    // the whole fascia is occluded by the body in the chase camera.
    let nose=false;
    function patch(mat,nu,nv,at) {
      let b=bins.get(mat);
      if(!b) bins.set(mat,b={v:[],uv:[],i:[]});
      const start=b.v.length/3,indices=nose?(b.nose??=[]):b.i;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
        const u=i/nu,v=j/nv,p=at(u,v,i,j);
        b.v.push(...p);
        if(mat===finish?.panel){
          const [U,V]=finish.paintUV(u,p[1],i,j);
          b.uv.push(U,V);
        }else if(finish&&mat===backGlass){
          const [U,V]=finish.glassUV(u,v);
          b.uv.push(U,V);
        }else b.uv.push(u,v);
        if(i && j){
          const k=start+j*(nu+1)+i;
          indices.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1);
        }
      }
    }
    function flush(node) {
      for(const [mat,b] of bins){
        // Return the bottom of the valance towards the rear axle, with a
        // steeper roll at the outboard corners behind each tyre.
        if(node===body){
          for(let j=0;j<b.v.length;j+=3){
            const x=abs(b.v[j]),y=b.v[j+1],z=b.v[j+2];
            if(z<1.74||y>.46)continue;
            // A short overhang clears the tyre and exposes the contact
            // patch from chase height. Leave the outlet faces circular.
            const low=sat((.4-y)/.205);
            const k=sat((z-1.74)/.46);
            const t=sat((x-(suv?.626:.547))/(suv?.239:.315));
            const outboard=t*t*(3-2*t);
            b.v[j+1]+=k*low*((suv?.056:.05)+(suv?.058:.079)*outboard);
            b.v[j+2]-=k*low*(.057+.076*outboard);
          }
        }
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
            const rear=sat((z-2.14)/.12), pocket=sat((.55-x)/.17)*sat(1-abs(y-.632)/.103);
            const crease=(p,r)=>sat(1-abs(y-p)/r);
            const shoulder=belt(z)-.051;
            const shade=1-.56*sat((.51-y)/.32)-.035*sat((y-1.3)/.08)
              +rear*(.12*crease(.468,.022)-.19*crease(.438,.023)-.50*pocket
                -.34*crease(.685,.027)*sat((.554-x)/.183)+.09*crease(.729,.03))
              +sat((x-.764)/.088)*(.17*crease(shoulder+.036,.05)-.23*crease(shoulder-.023,.087)
                -.14*crease(.344,.074));
            // Cool skylight on the upward surfaces of each rear shoulder
            // falls off into a deeper, slightly warmer belt recess.
            const quarter=sat((z-.43)/.94)*sat((x-.48)/.33);
            const rail=quarter*(.16*crease(belt(z)+.028,.05)-.19*crease(belt(z)-.121,.116));
            const a=max(.024,shade+rail);
            rgb.push(a,a+.008*quarter,.025+a*.975+.04*quarter);
          }
          geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
        }
        const visibleCount=b.i.length;
        if(b.nose)b.i.push(...b.nose);
        geo.setIndex(b.i); geo.computeVertexNormals();
        const mesh=new T.Mesh(geo,mat);
        if(b.nose)noseMeshes.push({mesh,visibleCount});
        mesh.name=mat.name;
        mesh.castShadow=mat===coat||mat===finish?.panel||mat===black||mat===rubber;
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
    const pearl=a4||id==='rapid'||id==='q7', dark=jeep||id==='q7old'||id==='octavia';
    const coat=new T.MeshPhysicalMaterial({color:kit.paint??(reference?.naturalWidth&&jeep?spec.compass[2]:paint),side:T.DoubleSide,vertexColors:true,
      name:'Pearl lacquer',roughness:pearl?.253:dark?.201:.228,metalness:pearl?.265:benz?.54:.39,
      clearcoat:dark?1:.96,clearcoatRoughness:dark?.092:.112});
    const chrome=frontMat(0xdde3ea,.152,.76,{name:'Polished aluminium',emissive:0x181b1d});
    const rubber=frontMat(0x17181a,.78,.01,{name:'Tyres'});
    const black=frontMat(0x0b0e12,.36,.06,{name:'Shadow trim'});
    const gap=frontMat(0x4a5159,.66,.04,{name:'Cut lines'});
    const graphite=frontMat(0x444950,.29,.51,{name:'Gunmetal'});
    const red=frontMat(0x700819,.145,.27,{name:'Ruby lens',emissive:0x240008});
    // Independent circuits allow a single damaged corner to dim on impact.
    const tails=[-1,1].map(()=>lit(0xcf111c,{name:'Tail LEDs',toneMapped:false}));
    const prisms=[-1,1].map(()=>frontMat(0x9d1420,.112,.18,{name:'Red reflector',emissive:0x460005}));
    const centreStop=lit(0x370709,{name:'Centre stop',toneMapped:false});
    const roundel=lit(0x1667ad,{name:"Enamel"});
    const beams=[-1,1].map(()=>lit(0xe1fbff,{name:'Running lights',toneMapped:false}));
    const signals=[-1,1].map(()=>lit(0xffac18,{name:'Amber repeater',toneMapped:false,visible:false}));
    const cracks=[-1,1].map(()=>frontMat(0x190e12,.83,.06,{name:'Broken lens',visible:false}));
    const headCracks=[-1,1].map(()=>frontMat(0x171f2a,.77,.12,{name:'Damaged projector',visible:false}));
    const frame=frontMat(0x414750,.21,.65,{name:'Plate surround',emissive:0x050608});
    const finishes={bronze:0xd27b45,silver:0xe2efff,gold:0xffbe36};
    const tailOutput=[1,1],frontOutput=[1,1];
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
      return canvasMap(768,384,(c,w,h)=>{
        const g=c.createLinearGradient(0,0,0,h);
        for(const [t,col] of [[0,'#3a4e5c'],[.19,'#263641'],[.5,'#14202a'],[1,'#0b1014']])g.addColorStop(t,col);
        c.fillStyle=g;c.fillRect(0,0,w,h);
        const rounded=(x,y,w,h,r,col)=>{
          c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
        };
        // A view through to the opposite windows, seat backs and parcel shelf.
        if(!side){
          const interior=c.createLinearGradient(0,88,0,310);
          for(const [t,col] of [[0,'#1a232b'],[.35,'#586768'],[1,'#15212a']])interior.addColorStop(t,col);
          rounded(53,98,662,219,72,interior);
          rounded(151,105,466,156,42,'rgba(176,197,184,.28)');
          for(const x of [138,616])rounded(x,87,17,180,7,'#192027');
          rounded(341,100,86,25,9,'#1e2329');
          for(const x of [148,502]){
            rounded(x+14,150,91,103,22,'#283035');
            rounded(x-10,226,139,110,32,'#191e24');
          }
          rounded(-30,277,828,149,64,'#17191b');
          for(const [x,y,r] of [[76,194,135],[325,229,118],[557,194,135]]){
            const seat=c.createLinearGradient(0,y,0,y+66);
            seat.addColorStop(0,'#383d3c');seat.addColorStop(.091,'#24282a');seat.addColorStop(1,'#12171a');
            rounded(x,y,r,108,26,seat);
          }
          rounded(0,316,w,87,22,'#0c1215');
        }
        // Soft polarised horizon. Reflections on moving glass come from the
        // environment probe rather than diagonal stripes locked to the UVs.
        const sheen=c.createLinearGradient(0,0,0,h);
        for(const [t,col] of [[0,'#60787dc2'],[.31,'#3857654d'],[.84,'#14223020'],[1,'#131418a8']])sheen.addColorStop(t,col);
        c.fillStyle=sheen;c.fillRect(0,0,w,h);
        if(!side){
          c.fillStyle='rgba(244,186,137,.14)';
          for(let y=42;y<350;y+=23)c.fillRect(16,y,w-32,1);
          for(const x of [17,749])c.fillRect(x,42,1.5,300);
        }
        for(const [x,y,a,b] of [[0,0,w,11],[0,h-17,w,17],[0,0,9,h],[w-9,0,9,h]]){
          c.fillStyle='#0c131ad9';c.fillRect(x,y,a,b);
        }
      });
    }
    const windowGlass=frontMat(0xd7e7f4,.081,.14,{name:'Privacy glass',map:glassMap(true)});
    const backGlass=frontMat(suv?0xbecfd9:0xe7f3fc,.086,.09,{name:'Heated glass',map:glassMap(false)});
    // Use the existing road probe. Turning the reflection independently of
    // glass UVs lets the street slide over the seats and heater elements.
    function reflections(g){
      rushClearcoat.update(g);probe.update(g);
      const scene=root.parent,env=scene?.environment;
      if(!env)return;
      const wet=sat(g.wetness??(typeof prefs!=='undefined'&&prefs.rain?1:0));
      const strength=scene.environmentIntensity??1;
      bounce(g,wet);
      const dist=g.dist||0;
      const angle=dist*.009+(g.x||0)*.082+(g.yaw||0)*1.4;
      // Specular highlights sweep past the roof with streetlight spacing.
      // Modulate the same environment map, avoiding per-lamp shadow passes.
      const sweep=sin(dist*.193+(g.x||0)*.12);
      const arc=sat(sweep)**4;
      // Repeating overhead lamps sweep the bonnet in the same 8 m
      // rhythm as the tunnel fixtures. No per-lamp shadow cameras.
      const cover=g.tunnel56||0;
      const strip=sat(Math.cos((dist-(g.tunnelOrigin56||0))*pi/4))**5;
      const glint=mix(g.night?1.03+.30*arc:1+.10*arc,.71+strip*.87,cover);
      const tilt=body.rotation.x*1.7,lean=body.rotation.z*1.7;
      for(const m of reflective){
        if(m.envMap!==env){m.envMap=env;m.needsUpdate=true}
        // Close kerbside reflections cross the glass faster than the sky
        // reflected by the bonnet. Use distance so replay and live agree.
        const glass=m===backGlass||m===windowGlass;
        m.envMapRotation.set(tilt+(glass?.064:.029)*sweep,
          angle+(glass?.135*sin(dist*.077):0),lean);
        const gain=m===backGlass?(suv?1.42:1.22):m===windowGlass?1.34:m===chrome?1.18:1.02;
        m.envMapIntensity=strength*gain*(1+wet*(glass?.13:.21))*glint;
      }
      coat.clearcoatRoughness=(dark?.092:.112)-.037*wet;
      backGlass.roughness=.086+.04*wet;
    }
    const reflective=[coat,chrome,backGlass,windowGlass,frame];
    // Two moving bands of reflected light in car-local metres. Reuse the
    // surface pass, with one source per flank even in rush hour traffic.
    const leftGlow=new T.Vector4(0,0,0,0),rightGlow=new T.Vector4(0,0,0,0);
    function bounce(g,wet){
      leftGlow.set(0,0,0,0);rightGlow.set(0,0,0,0);
      let l=0,r=0;
      const s=g.roam,c=s?cos(s.a):1,h=s?sin(s.a):0;
      const level=(g.night?.58:.17)+.18*wet+.12*(g.tunnel56||0);
      const fleet=s?s.fleet:g.traffic;
      if(!fleet)return;
      for(const t of fleet){
        if(t.hidden||t.ghost)continue;
        const dx=t.x-(s?s.x:g.x),dz=t.z-(s?s.z:g.dist);
        if(!(abs(dx)<16&&abs(dz)<16))continue;
        const x=dx*c+dz*h,z=s?dx*h-dz*c:dz;
        const gain=sat(1-abs(x)/7)*sat(1-abs(z)/14);
        if(!gain)continue;
        const red=z>0&&!t.opposing&&t.brake;
        const taxi=t.type==='cab'||t.type==='auto';
        const warm=red||taxi;
        const power=gain*level*(red?1.5:taxi?1:z<0||t.opposing?.92:.34);
        const pos=-z*.41;
        if(x<1.4&&power>l){
          l=power;leftGlow.set(warm?l:l*.71,red?.049*l:taxi?.51*l:.87*l,warm?.045*l:l,pos)
        }
        if(x>-1.4&&power>r){
          r=power;rightGlow.set(warm?r:r*.71,red?.049*r:taxi?.51*r:.87*r,warm?.045*r:r,pos)
        }
      }
    }
    function trafficShine(shader){
      shader.uniforms.rushLeft={value:leftGlow};
      shader.uniforms.rushRight={value:rightGlow};
      shader.vertexShader='varying vec3 rushPoint;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\n rushPoint = position;');
      shader.fragmentShader='varying vec3 rushPoint; uniform vec4 rushLeft, rushRight;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          vec4 glow=mix(rushLeft,rushRight,smoothstep(-0.42,0.42,rushPoint.x));
          float trail=rushPoint.z-glow.a+0.42*(rushPoint.y-0.85);
          float rim=smoothstep(0.08,0.82,abs(rushPoint.x));
          totalEmissiveRadiance+=glow.rgb*(0.09+rim*rim)/(1.+trail*trail*3.7);
        `);
    }
    for(const mat of [coat,chrome,backGlass,windowGlass])mat.onBeforeCompile=trafficShine;
    const probe=rushClearcoat.surroundings(T);
    rushClearcoat.apply(coat,'paint',probe);rushClearcoat.apply(chrome,'chrome',probe);
    rushClearcoat.apply(backGlass,'glass',probe);rushClearcoat.apply(windowGlass,'glass',probe);
    // Project the retained rear artwork onto the actual panel and glass
    // meshes. Each model has its own UV landmarks. The tyres, roof, deck,
    // suspension and flanks remain independent pieces in the depth buffer.
    function photographicFinish(image){
      const key=jeep?'compass':id;
      // Normalised top edge, lower lip, half-width of the panel at its
      // shoulder and at its belt. Values are in image coordinates from top.
      const [top,base,shoulder,hip]={
        a4:[.271,.876,.398,.479],a6:[.312,.926,.397,.470],
        q3:[.295,.912,.385,.458],q5:[.318,.914,.394,.451],
        q7:[.304,.902,.406,.478],q7old:[.314,.881,.409,.466],
        macan:[.286,.896,.399,.478],cayenne:[.275,.892,.353,.464],
        merc:[.267,.882,.374,.467],bmw:[.311,.918,.391,.472],
        octavia:[.261,.859,.386,.477],rapid:[.292,.869,.389,.468],
        city:[.271,.883,.393,.467],compass:[.309,.885,.382,.477]
      }[key];
      const [gt,gb,gi,bi]=rearGlass[key];
      const [,line]=rearLamps[key];
      const tex=new T.Texture(image);
      tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
      const panel=new T.MeshPhysicalMaterial({name:'Original rear finish',map:tex,
        roughness:.34,metalness:.09,clearcoat:.51,clearcoatRoughness:.22,
        side:T.DoubleSide});
      backGlass.map.dispose();backGlass.map=tex;backGlass.color.setHex(0xc4d4e3);
      backGlass.metalness=.09;
      const stop={value:0},level={value:line},balance={value:new T.Vector2(1,1)};
      panel.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{stopLevel:stop,lensHeight:level,lampBalance:balance});
        shader.fragmentShader='uniform float stopLevel,lensHeight; uniform vec2 lampBalance;\n'+shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          float across=abs(vMapUv.x-.5);
          float bulb=smoothstep(.18,.27,across)*(1.-smoothstep(.046,.111,abs(vMapUv.y-lensHeight)));
          float ruby=smoothstep(.015,.16,diffuseColor.r-max(diffuseColor.g,diffuseColor.b));
          float core=exp(-pow(abs(vMapUv.y-lensHeight)*63.,2.));
          float state=stopLevel*mix(lampBalance.x,lampBalance.y,step(.5,vMapUv.x));
          totalEmissiveRadiance+=bulb*state*vec3(1.,.037,.009)*
             (ruby*(.14+.48*core)+core*.28+smoothstep(.6,.93,diffuseColor.r)*.24);
          `);
      };
      // Keep the plate horizontal even where the valance is curved, and
      // register the lens with the brake emitter on the right and left.
      function paintUV(u,y,i,j){
        const t=j<rearLevels.length?y:.851+(.981-.851)*(j+1-rearLevels.length)/5;
        const v=t<=.766?mix(1-base,line,sat((t-.178)/.588)):mix(line,1-top,sat((t-.766)/.215));
        const half=hip-(hip-shoulder)*sat((t-.698)/.282)**2-.031*sat((.398-t)/.22)**2;
        return [.5+(2*u-1)*half,v]
      }
      function glassUV(u,v){
        const band=mix(bi+7,gi+6,v);
        return [mix(band,300-band,u)/300,1-mix(gb-4,gt+3,v)/300]
      }
      function illuminate(g,brake){
        stop.value=brake?1.31:g.night?.48:.038;
        balance.value.set(1-.004*(g.damage?.left||0),1-.004*(g.damage?.right||0));
      }
      return {panel,paintUV,glassUV,illuminate};
    }
    const finish=reference?.naturalWidth?photographicFinish(reference):null;
    if(finish)rushClearcoat.apply(finish.panel,'panel',probe);
    const tire=(suv?.332:.336)*min(1,1.142/sy);
    const L=2.35;
    const fall=(x,r)=>sat(1-abs(x)/r);
    // The crown peels down over the nose and lifts into a short boot lip.
    // Fenders pinch in at the waist between the wheel stations.
    const belt=z=>.84+(suv?.019:.026)*z-.067*sat((-z-1.12)/1.23)**1.57
      +(suv?.021:.01)+.012*fall(abs(z)-axle,.81)**2
      -(jeep||q7?.037:id==='q5'?.018:0)*fall(z-1.2,1.4)
      +(macan||benz?.021:0)*fall(z-1.64,1.44);
    const crown=z=>belt(z)+.072+.01*cos(z*1.85)+lip*sat((z-2.11)/.24)**2
      -(jeep||q7?.034:0)*sat((z-1.31)/.84);
    const span=z=>.885+(porsche?.041:bmw||benz?.031:.023)*sin(z*1.25)**2
      +(suv?.019:.022)*fall(z-axle,.93)**2
      -.046*sat((abs(z)-1.86)/.49)**2;
    const edge=(z,f)=>z-Math.sign(z)*(.043*f*f+.169*f**8)*sat((abs(z)-1.71)/.64)**2;
    const arch=z=>{
      const dz=abs(abs(z)-axle);
      return dz<=.368001?tire+sqrt(max(0,.368**2-dz*dz)):.178;
    };
    const archBulge=(z,y)=>(jeep?.026:.016)*fall(Math.hypot(abs(z)-axle,y-tire)-.39,.096);
    const wallWidth=(z,y)=>{
      const q=belt(z)-y;
      const shoulder=(bmw||porsche?.037:.028)*min(sat(q/.051)**.68,sat((.242-q)/.191)**1.8);
      return span(z)+shoulder+.012*sin(pi*sat(q/.52))-.024*sat((.71-y)/.42)**2
        -.015*fall(y-.348,.127)*fall(z,.978)-.057*sat((.291-y)/.115)**2+archBulge(z,y);
    };
    const wall=(s,z,y,d=0)=>[s*(wallWidth(z,y)+d),y,edge(z,1)];
    const deck=(f,z,d=0)=>[
      span(z)*f, mix(crown(z),belt(z),abs(f)**4.4)+.009*cos(f*pi*2)*sin(pi*f)**2+
        .031*fall(z-axle,.95)**2*sin(pi*f)**2*f*f*4+d,edge(z,abs(f))
    ];
    // Panel stations line up with the stamped edges of the rear number
    // plate well, the swept bumper and the bottom return of the valance.
    const end=(s,x,y,d=0)=>{
      const z=s*L,w=span(z), f=abs(x)/w;
      const top=deck(f,z)[1], drop=sat((top-y)/.077);
      let roll=.034*sat((.29-y)/.108)**2;
      if(s>0){
        const pocket=sat((.55-abs(x)+.45*(y-.598))/.197)*sat((y-.471)/.073)*sat((.712-y)/.029);
        const waist=.009*sat((.731-y)/.036);
        const bumper=.046*sat((.487-y)/.058)*sat((y-.213)/.145);
        // The original finish already carries the plate recess and mouldings.
        // A second deep crease here cuts across the registration on smaller cars.
        roll+=(finish?.010:.052)*pocket+waist-bumper+.02*(1-drop)**2-.02;
      }else roll-=.011*drop;
      return [x+Math.sign(x)*(wallWidth(z,y)-w)*f**5,y,edge(z,f)+s*(d-roll*(1-f**5))];
    };
    const rearLevels=[.178,.201,.226,.242,.257,.278,.303,.333,.362,.393,.408,.426,.438,.451,.465,.476,.485,.495,.516,.546,.584,.617,.651,.674,.684,.696,.706,.713,.725,.749,.771,.805,.837,.851];
    // Use one shared chain of wheel and belt stations on deck and wings.
    // Independently sampled boundaries open sub-pixel holes when orbiting.
    const stations=[-L], wheelBay=[];
    const cuts=[-L,-axle-.368,-axle+.368,axle-.368,axle+.368,L];
    for(let i=0;i<5;i++){
      // Cosine spacing packs more sections into the curved ends of
      // each fender. Preserve the centre meridian and a shared contour.
      const count=i%2?20:i===2?14:12;
      for(let j=1;j<=count;j++){
        stations.push(mix(cuts[i],cuts[i+1],i%2?(1-cos(pi*j/count))*.5:j/count));
        wheelBay.push(i%2);
      }
    }
    const last=stations.length-1;
    patch(coat,28,last,(u,v,i,j)=>deck(2*u-1,stations[j]));
    for(const s of [-1,1]){
      const n=s>0?rearLevels.length+4:18;
      patch(s>0&&finish?finish.panel:coat,s>0?56:42,n,(u,v,i,j)=>{
        const [x,top]=deck(2*u-1,s*L);
        const y=s<0?mix(.178,top,v):j<rearLevels.length?rearLevels[j]:mix(.851,top,(j+1-rearLevels.length)/5);
        return end(s,x,y);
      });
      for(let start=0;start<last;){
        let stop=start+1;
        while(stop<last&&wheelBay[stop]===wheelBay[start])stop++;
        patch(coat,stop-start,12,(u,v,i)=>{
          const z=stations[start+i], base=wheelBay[start]?arch(z):.178;
          const h=belt(z)-base;
          const drop=v<.75?mix(h,.051,v/.75):.051*(1-v)*4;
          return wall(s,z,belt(z)-drop);
        });
        start=stop;
      }
      for(const e of [-1,1]){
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
      // The shoulder is folded sheet metal, not a bright chrome stripe.
      // A tapered radius at the bottom avoids a row of isolated pixels on
      // shallow views of a dark car.
      for(const [top,bot] of [[-.952,-.946],[.232,.206],[1.36,.946]]){
        patch(gap,44,1,(u,v)=>{
          const z=mix(top,bot,u)+(top>1?.051:.019)*sin(pi*u);
          const y=mix(belt(z),.246,u), surround=axle-sqrt(max(0,.412**2-max(0,y-tire)**2));
          const line=top>1?min(z,surround):z;
          return wall(s,line+.01*(v-.5),y,.005);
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
      patch(gap,24,1,(u,v)=>deck(s*(.644+.101*u+.008*v),mix(-2.32,-1.04,u),.004));
      patch(coat,23,2,(u,v)=>deck(s*(.584+.097*u+.045*v),mix(-2.32,-1.04,u),.01*sin(pi*v)*sin(pi*u)+.001));
    }
    patch(black,1,1,(u,v)=>[mix(-.724,.724,u),.185,mix(-2.17,1.74,v)]);
    // Fold the lower valance into the floor pan. Its underside stays
    // opaque all the way to the mudguards, including at low camera angles.
    patch(black,56,3,(u,v)=>{
      const f=2*u-1,[x,y,z]=end(1,span(L)*f,.178);
      return [mix(x,.724*f,v),mix(y,.185,v),mix(z,1.74,v)];
    });
    for(const s of [-1,1]){
      patch(black,8,1,(u,v)=>[.712*s,mix(.186,.75,v),mix(-2.15,2.15,u)]);
    }
    // Greenhouse. Both front and rear windscreens curve into the pillars.
    const sideStation=(u,t)=>{
      const front=(bmw?-.935:jeep?-1.12:-1.055)+(jeep?.683:.83)*t-.065*sin(pi*t);
      const back=mix(tail,header,t)+(suv?.055:.099)*sin(pi*t);
      return mix(front,back,u);
    };
    // Upright, almost level cantrails on estates, a more pronounced
    // roof arc and inward taper on the sports and fastback bodies.
    const eave=jeep||id==='q7'?1.36:q7||id==='q5'?1.337:benz||macan?1.27:a4?1.301:1.322;
    const glassEdge=(u,t)=>{
      const z=sideStation(u,t);
      const w=mix(.815,roofWidth,t)+.024*sin(pi*t)-.018*(2*u-1)**2;
      const y=mix(deck(w/span(z),z)[1]-.008,eave+(1.38-eave)*sin(pi*u)**.68,t);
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
    const sunroof=jeep||suv||bmw||benz;
    if(sunroof)patch(windowGlass,18,10,(u,v)=>roof((u*2-1)*.843,mix(.08,.79,v),.003));
    if(kit.stripe!=null){
      // Two lacquered ribbons share a single batch. Follow the same
      // curvatures as the pressed body panels, leaving the glass clear.
      const stripe=frontMat(kit.stripe,.245,.24,{name:'Touring stripes'});
      for(const s of [-1,1]){
        const lane=u=>s*(.022+.094*u);
        patch(stripe,2,12,(u,v)=>deck(lane(u),mix(-2.31,-1.16,v),.005));
        if(!sunroof)patch(stripe,2,10,(u,v)=>roof(lane(u)*1.36,v,.005));
        if(!suv||tail<2.09)patch(stripe,2,8,(u,v)=>deck(lane(u),mix(tail+.09,2.311,v),.004))
      }
    }
    for(const s of [-1,1]){
      patch(coat,22,12,(u,v)=>shield(s,u*2-1,v));
      patch(black,22,12,(u,v)=>shield(s,(2*u-1)*(.917+.047*(1-v)),mix(.016,.963,v),.003));
      patch(s>0?backGlass:windowGlass,22,12,(u,v)=>shield(s,(2*u-1)*(.89+.058*(1-v)),mix(.044,.938,v),.006));
      patch(coat,28,12,(u,v)=>side(s,u,v));
      const sill=(u,v)=>{
        const t=mix(.072+.021*u,.926-.035*u,v);
        const a=.018+.018*(1-v), b=1-(jeep||q7?.057:suv?.072:.106)
          -(jeep||q7?.018:.045)*v*v-.021*pow(1-v,4);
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
      patch(black,8,1,(u,v)=>{
        const [q,t]=sill(b+.019+v*.0035,u);
        return side(s,q,t,.008);
      });
      if(s===1)patch(gap,20,1,(u,v)=>{
        const a=tau*u,r=.064+v*.008;
        return wall(s,1.82+r*cos(a),.72+r*sin(a),.009);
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
      patch(windowGlass,16,2,(u,v)=>[s*(.948+.101*cos(u*tau)*v),.99+.053*sin(u*tau)*v,-.608-.014*v*v]);
      patch(chrome,12,1,(u,v)=>[s*(.959+.108*cos(u*pi)),.979+.008*v,-.715-.102*sin(u*pi)]);
      patch(signals[s>0?1:0],12,1,(u,v)=>[s*(.951+.12*cos((u-.24)*2.1)),.976+.015*v,-.713-.108*sin((u-.24)*2.1)]);
    }
    // The estate has a real spoiler lip, dark underside, stop light and
    // articulated wiper. Saloons have their lamp inside the glass header.
    if(suv){
      const wing=(f,t,d)=>{
        const [x,y,z]=shield(1,f,1);
        return [x*(1+.031*t),y-.011*t+.007*sin(pi*t)+d,z+(porsche?.227:.177)*t];
      };
      patch(jeep?black:coat,26,6,(u,v)=>wing(2*u-1,v,.004));
      patch(black,26,2,(u,v)=>wing(2*u-1,v,-.038));
      patch(jeep?black:coat,26,2,(u,v)=>wing(2*u-1,1,mix(-.038,.004,v)));
      patch(centreStop,16,1,(u,v)=>wing(.642*(u-.5),1.015,-.032+.015*v));
      for(const s of [-1,1]){
        patch(jeep?black:coat,8,1,(u,v)=>wing(s,u,mix(-.038,.004,v)));
        patch(black,12,1,(u,v)=>shield(1,s*(.938-.04*u+.049*v),u,.011));
      }
      patch(black,16,1,(u,v)=>shield(1,mix(-.59,.02,u),.135+.033*v+.009*sin(pi*u),.016));
      patch(graphite,16,1,(u,v)=>shield(1,mix(-.59,.02,u),.158+.011*v+.009*sin(pi*u),.019));
      patch(black,14,1,(u,v)=>shield(1,mix(-.261,.035,u),.147+.054*v+.018*sin(pi*u),.021));
      patch(black,16,1,(u,v)=>shield(1,.039*v*cos(tau*u),.169+.065*v*sin(tau*u),.024));
    }else patch(centreStop,16,1,(u,v)=>shield(1,.471*(u-.5),.892+.025*v,.013));
    patch(jeep?black:coat,16,5,(u,v)=>{
      const [x,y,z]=roof(0,.837);
      return [x+.03*cos(tau*u)*(1-v),y+v*.064,z+.078*sin(tau*u)*(1-v)+.055*v];
    });

    // Default registrations use a Karnataka-style arrangement. The
    // pressed strip, steel fixings and frame sit on a rigid backing plate.
    const code=['BR','HR','QR','QF','QT','QG','MS','CB','PM','PC','JD','JP','SO','SR','HC'][Object.keys(spec).indexOf(id)];
    const tag=frontMat(0xffffff,.41,.08,{name:'Registration',map:canvasMap(720,154,(c,w,h)=>{
      const enamel=c.createLinearGradient(0,0,0,h);
      for(const [q,color] of [[0,'#8e9497'],[.16,'#f4f5f1'],[.82,'#f8f9f6'],[1,'#b0b3b4']])enamel.addColorStop(q,color);
      c.fillStyle=enamel;c.fillRect(0,0,w,h);
      c.strokeStyle='#757d83';c.lineWidth=2;c.strokeRect(7,7,w-14,h-14);
      c.textAlign='center';c.fillStyle='#285485'; c.font='bold 19px Body,sans-serif';c.fillText('IND',35,113);
      c.fillStyle='#5598c6'; c.fillRect(23,29,24,23);
      c.fillStyle='#11212b';c.font='bold 116px Cond, sans-serif';
      const reg=(kit.plate||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,13)||'KA03'+code+(car.year||2014);
      const pitch=590/reg.length;
      for(let i=0;i<reg.length;i++){
        const x=58+(i+.5)*pitch+(i>1?17:0)+(i>3?19:0)+(i>5?19:0);
        c.fillStyle='#ffffff';c.fillText(reg[i],x+2,121,pitch*.95);
        c.fillStyle='#111317';c.fillText(reg[i],x,119,pitch*.95);
      }
      for(const x of [185,456]){
        c.beginPath();c.arc(x,76,6,0,tau);c.fillStyle='#676871';c.fill();
      }
    })});
    for(const s of [-1,1]){
      if(s===1&&finish)continue;
      nose=s<0;
      const y0=s>0?.597:.447;
      const plane=(w,h,d)=>(u,v)=>{
        const y=y0+(v-.5)*h;
        return [s*(u-.5)*(w/sx-.004*pow(2*v-1,8)),y,s*((s>0?2.329:2.376)+d)];
      };
      patch(black,8,4,plane(.552,.134/sy,0));
      patch(frame,8,4,plane(.559,.15/sy,.003));
      patch(tag,8,4,plane(.521,.112/sy,.006));
      for(const x of [-1,1])patch(black,4,1,(u,v)=>[x*.275/sx,y0+(u-.5)*.134/sy,s*((s>0?2.329:2.376)-.038*v)]);
    }
    nose=false;
    const script=(label,x,y,w,h,side=1,d=.016,italic=false)=>{
      const map=canvasMap(max(140,min(592,58*label.length+12)),96,(c,cw,ch)=>{
        c.textAlign='center'; c.font=(italic?'italic ':'')+'bold 82px Body,sans-serif';
        c.fillStyle='#181921'; c.fillText(label,cw*.5,81,cw-10);
        const grad=c.createLinearGradient(0,3,0,ch);
        for(const [t,color] of [[0,'#ffffff'],[.38,'#e9f2ff'],[.48,'#46505e'],[.98,'#cccfd1']])grad.addColorStop(t,color);
        c.fillStyle=grad; c.fillText(label,cw*.5-3,76,cw-10);
      });
      const glyph=lit(0xffffff,{map,alphaTest:.35,name:'Boot lettering'});
      patch(glyph,12,1,(u,v)=>end(side,x+side*(u-.5)*w,y+(v-.5)*h,d));
    };
    const engine=audi?(car.engine||'2.0 TDI'):skoda?id==='rapid'?'1.6 MPI':'L&K':city?'i-VTEC':jeep?id==='compasspetrol'?'1.4T':'2.0D':null;
    if(!finish){
    if(porsche)script(model,0,.757,macan?.194:.239,.044,1,.016,true);
    else if(bmw||benz)script(model,bmw?.512:-.509,.906,.164,.049,1,.011);
    else{
      const y=q7?.543:jeep?.549:.569;
      script(model,-.489,y,jeep?.214:skoda?.197:.101,.052,1,.015);
      if(engine)script(engine,.468,y,jeep?.112:.189,.047,1,.015);
      if(q7||id==='q5')script('quattro',.52,y-.033,.115,.027,1,.014,true);
    }
    }
    // Single-frame grille. Alternative cutouts and maker marks on the other
    // garage cars retain the dimensions, panel colour and orientation.
    nose=true;
    const grille=(cx,cy,w,h,roundness=.12)=>{
      const rim=(a,t)=>end(-1,cx+(w+t)*Math.sign(cos(a))*pow(abs(cos(a)),roundness),
        cy+(h+t)*Math.sign(sin(a))*pow(abs(sin(a)),roundness),.007);
      patch(chrome,44,1,(u,v)=>rim(tau*u,.015*v));
      patch(black,44,1,(u,v)=>v?rim(tau*u,0):end(-1,cx,cy,.009));
    };
    if(audi){
      // The six-sided grille is a recess with a bevel and horizontal
      // satin slats. Taper the top back in towards the bonnet.
      const steps=[.252,.273,.312,.371,.47,.561,.643,.678,.716,.737];
      const half=id==='q7'?[.366,.388,.396,.411,.43,.448,.407,.386,.361,.344]:
        [.345,.369,.386,.404,.421,.421,.416,.393,.346,.321];
      const mouth=(u,t,d,r=0)=>{
        const w=curve(half,t)+r,y=curve(steps,t)+(2*t-1)*r;
        return end(-1,(2*u-1)*w,y,d);
      };
      patch(black,14,9,(u,v)=>mouth(u,v,.007));
      for(const side of [0,1]){
        patch(chrome,27,3,(u,v)=>mouth(side,u,.021+.004*sin(pi*v),(q7?.024:.016)*v));
        patch(chrome,26,3,(u,v)=>mouth(u,side,.021+.004*sin(pi*v),(q7?.024:.016)*v));
        patch(graphite,27,1,(u,v)=>mouth(side,u,.006+.015*v));
      }
      for(let i=1;i<=8;i++)patch(graphite,2,9,(u,v)=>mouth(i/9+.008*u,v,.01));
      const lines=q7?6:id==='q5'?7:9;
      for(let i=0;i<lines;i++){
        const y=.291+.404*i/(lines-1);
        let row=1;
        while(row<steps.length-1&&steps[row]<y)row++;
        const t=(row-1+(y-steps[row-1])/(steps[row]-steps[row-1]))/(steps.length-1);
        const w=curve(half,t)-.004;
        patch(graphite,22,2,(u,v)=>end(-1,(u*2-1)*w,y+.01*v,.013+.003*sin(pi*v)));
        patch(chrome,22,1,(u,v)=>end(-1,(u*2-1)*w,y+.009+(q7?.014:suv?.009:.0065)*v,.019));
      }
    }else if(jeep){
      for(let i=-3;i<=3;i++)grille(i*.122,.598,.043,.117,.47);
    }else if(bmw){
      for(let i of [-1,1])grille(i*.184,.605,.158,.103,.66);
    }else{
      grille(0,porsche?.427:.596,porsche?.386:.41,porsche?.136:.121,.26);
    }
    if(city){
      patch(chrome,22,2,(u,v)=>end(-1,(u-.5)*.91,.579+.073*v+.057*Math.abs(2*u-1),.014));
    }else if(skoda||bmw){
      for(let i=-9;i<=9;i++){
        if(bmw&&i===0)continue;
        patch(graphite,1,1,(u,v)=>end(-1,.037*i+.007*u,.520+.161*v,.013));
      }
    }else if(benz||porsche){
      for(let i=0;i<(benz?4:6);i++){
        patch(i%2===0?graphite:chrome,16,1,(u,v)=>end(-1,.753*(u-.5),(benz?.534:.295)+i*.044+.005*v,.012));
      }
    }
    for(const s of [-1,1]){
      if(s===1&&finish)continue;
      nose=s<0;
      const y=s>0?(porsche?.819:.809):jeep?.755:bmw?.731:porsche?.627:.618;
      const ring=(x,R,r)=>{
        patch(graphite,22,1,(u,v)=>{
          const radius=R+(2*v-1)*(r+.0013);
          return end(s,x+radius*cos(tau*u),y+radius*sin(tau*u)-.001,.019);
        });
        patch(chrome,22,5,(u,v)=>{
          const radius=R+r*cos(tau*v);
          return end(s,x+radius*cos(tau*u),y+radius*sin(tau*u),.025+r*sin(tau*v));
        });
      };
      if(audi){
        const radius=s===1?.038:.056;
        for(let i=0;i<4;i++) ring((i-1.5)*radius*1.51,radius,s===1?.0059:.0064);
      }else if(bmw||benz||skoda){
        const r=benz&&s<0?.084:.045;
        ring(0,r,.005);
        patch(black,24,1,(u,v)=>end(s,r*v*cos(u*tau),y+r*v*sin(u*tau),.017));
        if(benz)for(let i=0;i<3;i++){
          const a=i*tau/3;
          panel(chrome,[[.007,0],[0,r],[-.007,0],[0,-.008]].map(([x,z])=>end(s,x*cos(a)+z*sin(a),y+z*cos(a)-x*sin(a),.024)));
        }
        if(bmw)for(let i=0;i<4;i++)patch(i%2?roundel:chrome,10,1,(u,v)=>end(s,.031*v*cos(pi*(u+i)/2),y+.031*v*sin(pi*(u+i)/2),.021));
        if(skoda)script('Š',0,y,.059,.072,s,.023);
      }else{
        script(jeep?'Jeep':porsche?'P O R S C H E':'H',0,y,porsche?.382:jeep?.157:.113,porsche?.042:.063,s,.019);
      }
    }
    // Wrap the lamps and lower reflectors round the quarter panel rather
    // than projecting a flat texture onto the back. A ruby outer lens,
    // smoked pockets, segmented optics and reverse lenses share one path.
    // A shared 96×64 feathered light texture. Two small single-pass shells
    // hug the lamp lenses, remain depth-tested against the boot and crease
    // with it after a collision. No full-frame blur or render target.
    const halo=finish?null:canvasMap(160,80,(c,w,h)=>{
      function feather(vertical,levels){
        const gradient=c.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
        for(const [t,a] of levels)gradient.addColorStop(t,'rgba(255,255,255,'+a+')');
        c.fillStyle=gradient;c.fillRect(0,0,w,h)
      }
      feather(false,[[0,0],[.09,.07],[.24,.45],[.34,.90],[.49,.84],[.64,1],[.78,.42],[.91,.13],[1,0]]);
      c.globalCompositeOperation='destination-in';
      feather(true,[[0,0],[.20,.08],[.365,.21],[.45,.52],[.49,.77],[.5,1],[.51,.86],[.55,.49],[.68,.18],[.81,.073],[1,0]]);
      // The cut-glass lens and diffuser have a narrow horizontal glare
      // kernel within the broader glow. Both are occluded by the boot.
      c.globalCompositeOperation='source-over';
      const core=c.createLinearGradient(0,0,w,0);
      for(const [v,a] of [[0,0],[.27,.21],[.72,.24],[1,0]])core.addColorStop(v,'rgba(255,210,160,'+a+')');
      c.fillStyle=core;c.fillRect(0,h/2-1,w,2)
    });
    const haze=halo?[-1,1].map(()=>lit(0xff3516,{name:'Brake aura',map:halo,transparent:true,
      blending:T.AdditiveBlending,toneMapped:false,depthWrite:false,forceSinglePass:true,opacity:0})):[];
    const clear=frontMat(0xb6c6d0,.13,.37,{name:'Headlamp'});
    const smoked=frontMat(0x400414,.13,.33,{name:'Lens housing'});
    const reverse=frontMat(0xa89388,.197,.48,{name:'Reverse lamps'});
    const lightStart=macan?.325:porsche?.377:bmw?.28:city?.319:skoda?.482:benz?.458:jeep?.427:q7?.391:a4?.419:.403;
    const lightEnd=jeep?.995:skoda?.907:benz?.976:suv?.914:.943;
    for(const s of [-1,1]){
      nose=false;
      const side=s>0?1:0, lamp=tails[side],lens=prisms[side],beam=beams[side],signal=signals[side];
      const wrap=(x,y,d=0)=>{
        if(x<=span(L))return end(1,s*x,y,d);
        const z=L-(x-span(L))*2.22;
        const p=wall(s,z,y);
        const t=sat((x-span(L))/.042);
        return [p[0]+s*d*t,p[1],p[2]+d*(1-t)];
      };
      function rear(u,v,d){
        const x=mix(lightStart,lightEnd,u)+(1-v)*(1-u)**3*(q7?.047:bmw?.038:jeep?.004:.025);
        const bottom=macan?.739+.038*u:porsche?.705+.012*u:bmw||city?.769-.096*sat((u-.43)/.125):
          benz?.739-.069*sin(u*pi*.91):skoda?.653+.027*u:jeep?.714-.023*u:
          q7?.711+.006*u:id==='q3'?.741-.06*u:id==='q5'?.698+.021*u:
          a6?.759-.077*sat(u/.6):.728-.066*sat(u/.55)+.005*sin(2*pi*u);
        const top=(macan?.832:porsche?.846:suv?.86:a6?.871:.854)+.008*u+.008*pow(u,4);
        const round=(benz?.064:porsche?.036:skoda||id==='q7'?.012:.028)*(1-sqrt(max(0,1-pow(2*u-1,benz?4:10))));
        return wrap(x,mix(bottom+round,top-round,v),d);
      }
      const strip=(mat,fn,u1,u2,v1,v2,w,d,steps=21)=>{
        patch(mat,steps,1,(u,v)=>fn(mix(u1,u2,u),mix(v1,v2,u)+(v-.5)*w,d));
      };
      function fracture(mat,surface){
        for(const [a,b,c,d] of [[.38,.57,.26,.51],[.57,.63,.51,.31],[.63,.73,.31,.086],
           [.57,.64,.51,.79],[.64,.77,.79,.91],[.57,.84,.51,.63],[.49,.38,.41,.82]]){
          strip(mat,surface,a,b,c,d,.046,.042,5);
        }
        patch(mat,10,1,(u,v)=>surface(.57+.06*v*cos(u*tau),.51+.19*v*sin(u*tau),.043));
      }
      if(!finish){
      // Three amber light guides follow the curvature of the boot and
      // wing. Fractures sit above the optics so a chip breaks the LED line.
      for(let j=0;j<3;j++)strip(signal,rear,.41+j*.16,.554+j*.16,.442,.431,.166,.038,8);
      fracture(cracks[side],rear);
      const centre=rear(.48,.61,0)[1];
      patch(haze[side],12,4,(u,v)=>wrap(mix(lightStart-.230,lightEnd+.126,u),
        centre+(v-.5)*.518,.048));
      patch(black,36,4,(u,v)=>rear(u,v,.007));
      patch(red,36,4,(u,v)=>rear(.009+.982*u,.032+.93*v,.012));
      patch(smoked,30,3,(u,v)=>rear(.029+.947*u,.119+.736*v,.016));
      // A narrow polished rim catches the sky along the top of each lens.
      strip(reverse,rear,.045,.938,.926,.926,.022,.018);
      if(bmw||city){
        strip(lens,rear,.039,.937,.571,.546,.306,.022);
        strip(lamp,rear,.039,.925,.571,.546,.147,.025);
        strip(lamp,rear,city?.576:.508,.937,.246,.234,.101,.024);
        strip(reverse,rear,.543,.774,.775,.743,.085,.024);
        if(city){
          strip(chrome,rear,.025,.436,.292,.303,.17,.021);
          strip(lamp,rear,.863,.936,.262,.588,.098,.027,5);
        }else{
          strip(lamp,rear,.428,.573,.595,.276,.126,.027,8);
          strip(lens,rear,.562,.884,.384,.378,.074,.023);
        }
      }else if(skoda){
        strip(lamp,rear,.089,.905,.841,.811,.097,.025);
        strip(lamp,rear,.092,.893,.131,.114,.094,.024);
        patch(lamp,3,3,(u,v)=>rear(.846+.055*u+.017*v,.114+.724*v,.025));
        strip(reverse,rear,.121,.518,.433,.447,.143,.024);
        if(id==='octavia'){
          strip(lens,rear,.109,.815,.707,.718,.071,.023);
          strip(lens,rear,.147,.815,.257,.233,.079,.023);
          strip(lamp,rear,.749,.818,.224,.722,.052,.027,7);
        }
      }else if(benz){
        for(const q of [.21,.49,.75]){
          strip(lens,rear,.059,.947,q,q+.051,.163,.021);
          strip(lamp,rear,.084,.933,q,q+.067,.062,.025);
        }
        strip(reverse,rear,.167,.674,.35,.418,.081,.023);
      }else if(porsche){
        strip(lamp,rear,.062,.955,.647,.629,.101,.023);
        strip(lamp,rear,.612,.899,.262,.267,.079,.023);
        strip(reverse,rear,.071,.548,.283,.279,.114,.024);
        for(let j=0;j<4;j++)strip(lens,rear,.63+.068*j,.679+.068*j,.401,.415,.167,.025,2);
      }else if(jeep){
        // Two trapezoidal light pockets, inset dark cores and a broad
        // outer return that follows the Compass quarter panel.
        for(const [lo,hi] of [[.048,.449],[.487,.94]]){
          strip(lens,rear,lo,hi,.487,.503,.648,.021);
          strip(smoked,rear,lo+.034,hi-.032,.482,.49,.438,.024);
          strip(lamp,rear,lo,hi,.2,.218,.106,.026);
          strip(lamp,rear,lo,hi,.751,.772,.089,.026);
          strip(lamp,rear,hi-.071,hi-.011,.209,.768,.093,.027,7);
        }
        strip(reverse,rear,.534,.81,.485,.517,.144,.028);
      }else if(suv&&id!=='q7old'&&id!=='q3'){
        // Separate light guides in the tailgate and outer lamp of the 4M.
        const split=q7?.551:.492;
        for(const [u1,u2] of [[.052,split-.016],[split+.012,.947]]){
          strip(lens,rear,u1,u2,.641,.64,.361,.02);
          strip(smoked,rear,u1+.021,u2-.017,.689,.69,.206,.023);
          strip(lamp,rear,u1+.015,u2-.016,.524,.514,.079,.025);
          strip(lamp,rear,u1,u2,.771,.761,.071,.025);
          patch(lamp,2,2,(u,v)=>rear(u1+.021*u+.049*(1-v),.493+.286*v,.025));
          strip(lens,rear,u1,u2,.278,.278,.212,.021);
          strip(lamp,rear,u1,u2,.202,.197,.069,.025);
        }
        strip(reverse,rear,split+.016,.886,.323,.323,.093,.024);
        if(!q7)for(let j=0;j<5;j++){
          const q=.53+j*.074;
          strip(lamp,rear,q,q+.041,.704,.559,.083,.027,3);
        }
      }else{
        // B8.5-style upper blade, lower optical cells and a separate
        // outboard reflector. A6 gets its own slimmer twin guides.
        const split=a4?.609:.586;
        strip(lens,rear,.055,.924,.688,.674,.212,.019);
        strip(lamp,rear,.064,.914,.714,.727,.086,.024);
        strip(lens,rear,.091,.891,.213,.211,.156,.02);
        strip(lamp,rear,.099,.883,.196,.179,a6?.069:.057,.024);
        if(a4||a6){
          // Recessed tapered blade closing the outboard corner.
          patch(lamp,3,6,(u,v)=>rear(.861+.029*u+.031*v,.18+.553*v,.027));
          strip(lens,rear,.078,.143,.723,.204,.12,.023,7)
        }
        for(let j=0;j<10;j++){
          const q=.112+.046*j;
          strip(lens,rear,q,q+.028,.413,.413,.104,.022,2);
        }
        if(a6)strip(lamp,rear,.081,.901,.41,.412,.074,.024);
        if(id==='q3'){
          strip(lamp,rear,.097,.233,.698,.204,.096,.026,9);
          strip(lamp,rear,.827,.902,.204,.716,.095,.026,7);
        }
        if(id==='q7old')for(let j=0;j<7;j++){
          const q=.092+j*.107;
          strip(lamp,rear,q,q+.051,.815,.826,.074,.026,3);
        }
        strip(reverse,rear,split+.022,.827,.465,.456,.112,.022);
        patch(black,2,4,(u,v)=>rear(split+.012*u-.035*v,v,.028));
      }
      // Continue the panel line from the backlight to the outer corner
      // of the boot and down to the rounded sill below the plate.
      const x0=jeep?.694:suv?.765:.732;
      const lidHeight=deck(x0/span(L),L)[1];
      patch(gap,20,1,(u,v)=>{
        const z=mix(tail-.018,L,u);
        return deck(s*(mix(.776,x0,u)+.007*(v-.5))/span(z),z,.0028);
      });
      const seam=(a,b,off=.008)=>{
        const dx=b[0]-a[0],dy=b[1]-a[1], f=.00283/Math.hypot(dx,dy);
        patch(gap,8,1,(u,v)=>end(1,s*(a[0]+dx*u-dy*f*(2*v-1)),a[1]+dy*u+dx*f*(2*v-1),off));
      };
      const cuts=suv?[[x0,lidHeight],[x0,.695],[.745,.52],[.729,.486],[.692,.475],[0,.475]]:
        [[x0,lidHeight],[.721,.855],[.72,.682],[.658,.57],[.608,.503],[.581,.49],[.521,.485],[0,.485]];
      for(let i=1;i<cuts.length;i++)seam(cuts[i-1],cuts[i]);
      // A rolled deck edge makes a continuous highlight above the large
      // vertical boot face. Liftbacks retain a tighter radius.
      if(!suv){
        const ridge=bmw?.048:benz?.04:id==='octavia'?.021:.032;
        patch(coat,24,5,(u,v)=>{
          const f=u*.827;
          const [x,y,z]=deck(f,L-.076*(1-v)**2);
          const rise=ridge*(1-f*f)**2;
          return [s*x,y+rise*sin(pi*v)**2,z+rise*v*v*(1-v)*4+.002];
        });
      }
      patch(coat,20,3,(u,v)=>end(1,s*.377*u,.701+.028*v,.024*sat((1-u)*4)*(1-v)));
      patch(graphite,16,1,(u,v)=>end(1,s*.311*u,.689+.011*v,.021));
      if(suv||benz||city||skoda)patch(chrome,28,1,(u,v)=>end(1,s*(lightStart+.012)*u,.711+.011*v,.027));
      // Rear valance, scuff protector, ultrasonic sensors and reflectors.
      const valance=u=>(suv?.31:.236)+(porsche?.083:.041)*u**3;
      patch(black,32,5,(u,v)=>wrap(.955*u,mix(.177,valance(u),v),.012));
      patch(black,16,3,(u,v)=>wall(s,mix(axle+.368,2.154,u),
        .178+v*(suv?.069+.1*u:.016+.066*u),.004));
      patch(graphite,26,1,(u,v)=>wrap(.866*u,valance(.907*u)-.018+.012*v,.017));
      if(suv){
        const guard=jeep?.647:porsche?.403:q7?.755:.721;
        patch(porsche?graphite:chrome,24,3,(u,v)=>end(1,s*guard*u,.182+(jeep?.071:.047)*v+.023*u*u,.026+.009*sin(pi*v)));
        if(jeep||porsche)for(let i=0;i<3;i++){
          patch(black,4,2,(u,v)=>end(1,s*(.064+.104*i+.023*v),.182+.059*u,.038+.009*sin(pi*v)));
        }
      }
      else{
        patch(graphite,24,1,(u,v)=>end(1,s*.758*u,.174+.012*v+.009*u*u,.018));
        if(bmw)for(let i=0;i<4;i++)patch(black,4,1,(u,v)=>end(1,s*(.079+.106*i+.01*v),.155+.081*u,.018+.018*(1-u)));
      }
      for(const [m,d,h] of [[black,.009,.033],[red,.013,.025]]){
        patch(m,24,2,(u,v)=>{
          const x=suv?.341+.539*u:.538+.323*u;
          return wrap(x,(suv?.374:.322)+.018*u*u+(v-.5)*h*(.5+.5*sat(7*min(u,1-u))),d);
        });
      }
      // Prismatic cells reflect brake light through the lower lens.
      // Reuse the side's lens circuit to preserve left/right damage.
      for(let j=0;j<12;j++){
        patch(lens,3,2,(u,v)=>{
          const t=.067+.072*j+.055*u;
          return wrap(suv?.341+.539*t:.538+.323*t,
            (suv?.374:.322)+.018*t*t+(v-.5)*.014,.016+.005*sin(pi*v)*sin(pi*u));
        });
      }
      // A pair of formed edges catches the sun along the loading sill.
      const rail=suv?.665:.49;
      patch(suv?graphite:coat,22,3,(u,v)=>end(1,s*rail*u,.438+.026*v-.013*u*u,
        .002+.012*(1-u**6)*sin(pi*v)));
      patch(suv?chrome:graphite,22,1,(u,v)=>end(1,s*rail*u,.444+.006*v-.013*u*u,.016-.01*u**6));
      for(const x of [.274,.725]){
        patch(graphite,16,1,(u,v)=>end(1,s*x+(.009+.003*v)*cos(tau*u),.407+(.009+.003*v)*sin(tau*u),.006));
      }
      if(q7||id==='q5'||benz){
        const corner=t=>Math.sign(t)*abs(t)**.48;
        const tip=(u,v,d)=>end(1,s*(.585+.108*v*corner(cos(tau*u))+.015*sin(tau*u)),.222+.041*v*corner(sin(tau*u)),d);
        patch(black,32,3,(u,v)=>tip(u,v,.035));
        patch(chrome,32,2,(u,v)=>tip(u,.832+.168*v,.04+.005*sin(pi*v)));
      }else if(s===-1||bmw||porsche||a6){
        for(const offset of (a4||porsche||id==='q3'?[-.047,.047]:[0])){
          const r=bmw||a6?.051:.04;
          const pipe=(u,r,z)=>[s*(.554+offset+r*cos(tau*u)),.179+r*sin(tau*u),z];
          patch(graphite,24,1,(u,v)=>pipe(u,r,2.173+.194*v));
          patch(chrome,24,1,(u,v)=>pipe(u,r-.006+.006*v,2.367));
          patch(black,24,1,(u,v)=>pipe(u,(r-.006)*v,2.364));
        }
      }
      }
      nose=true;
      function front(u,v,d){
        const x=(q7?.456:.434)+(q7?.389:.398)*u+(q7?.071:.033)*(1-v)*(1-u);
        const lo=(id==='city'?.61:jeep?.557:q7?.548:.536)+.037*u+.024*pow(2*u-1,6);
        const hi=(q7?.707:.718)-.009*u-.021*pow(2*u-1,8);
        return end(-1,s*x,mix(lo,hi,v),d);
      }
      const projector=porsche?(u,v,d)=>deck(s*(.717+(u-.5)*.246),-2.06+(v-.5)*.39,d):front;
      fracture(headCracks[side],projector);
      if(!porsche)strip(signal,front,.56,.926,.374,.414,.15,.036,10);
      if(porsche){
        // Oval LED nacelles sit on top of the front wings.
        const nacelle=(u,t,d)=>deck(s*(.717+t*.146*cos(tau*u)), -2.06+t*.241*sin(tau*u),d);
        patch(signal,12,1,(u,v)=>nacelle(.73+.284*u,.761+.107*v,.032));
        patch(black,32,5,(u,v)=>nacelle(u,v,.007+.018*(1-v*v)));
        patch(clear,32,5,(u,v)=>nacelle(u,v*.885,.014+.018*(1-v*v)));
        for(let j=0;j<4;j++){
          patch(beam,10,1,(u,v)=>deck(s*(.718+(j%2?.056:-.056)+.016*v*cos(u*tau)),
            -2.061+(j>1?.091:-.091)+.026*v*sin(u*tau),.035));
        }
      }else if(id==='q7'){
        // Angular headlight pods and discrete projector facets of the 4M.
        patch(chrome,22,4,(u,v)=>front(u,v,.012));
        patch(black,22,4,(u,v)=>front(.014+.968*u,.053+.889*v,.016));
        for(const q of [.175,.402,.572,.744]){
          patch(graphite,6,3,(u,v)=>front(q+.148*u,.274+.399*v,.018+.004*sin(pi*u)));
          strip(clear,front,q+.008,q+.118,.421,.46,.131,.024,5);
          strip(beam,front,q+.034,q+.107,.499,.522,.099,.025,5);
        }
        strip(beam,front,.067,.832,.172,.178,.068,.024);
        patch(beam,2,3,(u,v)=>front(.06+.021*u,.141+.467*v,.024));
        strip(beam,front,.81,.946,.179,.514,.058,.024);
        strip(chrome,front,.07,.942,.734,.791,.07,.024);
      }else{
        patch(chrome,22,3,(u,v)=>front(u,v,.011));
        patch(black,22,3,(u,v)=>front(.012+.973*u,.046+.92*v,.014));
        for(const q of [.232,.517]){
          for(const [mat,r,d] of [[graphite,.144,.016],[clear,.127,.018],[black,.106,.021],[graphite,.079,.023],[beam,.043,.026]]){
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
      if(id==='q7'){
        // Uninterrupted satin surround of the outboard air inlet.
        const inlet=(u,v,d)=>end(-1,s*(.483+.317*u+.026*v-.017*u*v),
          .267+.157*v+.006*(1-u),d);
        patch(black,20,5,(u,v)=>inlet(u,v,.011));
        for(const h of [.126,.514,.889]){
          patch(h===.889?chrome:graphite,20,1,(u,v)=>inlet(.034+.93*u,h+.052*v,.016));
        }
        patch(chrome,18,1,(u,v)=>end(-1,s*(.392+.392*u),.253+.015*v-.012*u,.019));
      }else{
        patch(black,18,3,(u,v)=>end(-1,s*(.477+.317*u+.039*(1-v)),.309+.154*v+.011*u,.006));
        for(let j=0;j<3;j++)patch(j===2?chrome:graphite,16,1,(u,v)=>end(-1,s*(.514+.274*u),.338+.038*j+.008*v+.008*u,.009));
      }
      patch(black,21,1,(u,v)=>end(-1,s*.812*u,.206+.039*v,.003));
    }
    nose=false;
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
          const focal=sat(1-abs(x+(right>left?-.56:.56))/.52);
          // Plastic bumper corners release from their mounts and droop.
          const sag=sat((.495-y)/.22)*sat((abs(z)-1.79)/.42)*sat((abs(x)-.24)/.5)
            *sat((max(z>0?rear:front,x>0?right:left)-.22)/.78);
          const crease=sin(x*13+z*6+y*19)*sin(z*13+x*9);
          const fold=crunch*focal;
          a[i]=x-Math.sign(x)*(side*(.165+.027*crease)-sag*.042);
          a[i+1]=y+.043*fold*crease+.027*side*crease-.032*fold-.095*sag;
          a[i+2]=z-Math.sign(z)*crunch*(.123+.185*focal+.056*focal*crease);
        }
        attr.needsUpdate=true; geo.computeVertexNormals();
      }
    }
    // Revolved tyres and diamond-cut alloy. One spinning assembly is
    // shared at all four corners; the calipers stay on the steering knuckle.
    const tyreWall=frontMat(0x24262a,.72,.02,{name:'Shoulder rubber'});
    const wheel=new T.Group(), caliper=new T.Group();
    const radial=(angle,r,x)=>[x,r*sin(angle),r*cos(angle)];
    const profileBand=(mat,points,n=28)=>{
      patch(mat,n,points.length-1,(u,v,i,j)=>radial(tau*u,points[j][0],points[j][1]));
    };
    // Recessed longitudinal grooves break up the tyre crown in a chase
    // view. The tread is matte rubber, separate from the polished alloys.
    const tread=[[.22,-.103],[.285,-.114],[.31,-.104],[.326,-.088],[.329,-.072]];
    for(const x of [-.047,0,.047])tread.push([.329,x-.006],[.321,x-.003],[.321,x+.003],[.329,x+.006]);
    tread.push([.329,.072],[.326,.088],[.31,.104],[.295,.112]);
    profileBand(rubber,tread,32);
    flush(wheel);
    profileBand(tyreWall,[[.295,.112],[.263,.118],[.244,.112],[.222,.109]]);
    profileBand(rubber,[[.27,.118],[.279,.118]]);
    profileBand(chrome,[[.228,.112],[.224,.117],[.218,.117],[.212,.109]]);
    profileBand(graphite,[[.214,.109],[.211,.046],[.162,.046],[.16,.096]]);
    profileBand(black,[[.212,.054],[0,.054]]);
    profileBand(graphite,[[.167,.063],[.166,.079],[.073,.079]]);
    profileBand(chrome,[[.165,.079],[.133,.079],[.102,.08]]);
    profileBand(graphite,[[.067,.093],[.061,.113],[.034,.116]],16);
    profileBand(black,[[.034,.118],[0,.118]],16);
    profileBand(chrome,[[.034,.119],[.031,.119]],16);
    for(let i=0;i<spokes;i++){
      const a=tau*i/spokes;
      for(const direction of [-1,1]){
        const split=jeep?.322:porsche?.175:bmw?.291:q7?.279:.232;
        const spoke=x=>[
          radial(a+direction*.02,.046,x-.003),
          radial(a+direction*.23,.045,x),
          radial(a+direction*split,.218,x+.005),
          radial(a+direction*(q7?.134:skoda?.04:.098),.219,x+.005)
        ];
        const upper=spoke(.112),lower=spoke(.086);
        panel(direction>0&&(porsche||jeep||bmw)?graphite:chrome,upper);
        band(graphite,upper,lower,true);
      }
    }
    // Embossed rim bead and inset five lug pattern. Welded into the wheel
    // batch so additional brightwork does not cost another draw call.
    profileBand(graphite,[[.232,.113],[.235,.113]]);
    for(let j=0;j<5;j++){
      const a=tau*j/5;
      patch(black,8,1,(u,v)=>[.12,.046*sin(a)+v*.008*sin(tau*u),.046*cos(a)+v*.008*cos(tau*u)]);
      patch(graphite,8,1,(u,v)=>[.122,.046*sin(a)+v*.004*sin(tau*u),.046*cos(a)+v*.004*cos(tau*u)]);
    }
    // The stationary caliper and the moving wheel need distinct transforms.
    // Bake rolling parts into one vertex-coloured surface for all four corners.
    const rolling=frontMat(0xffffff,.403,.241,{vertexColors:true,name:'Rolling assembly'});
    const combined={v:[],i:[],uv:[],rgb:[]};
    const rimTint=kit.rims!=null?new T.Color(kit.rims):null;
    for(const [mat,chunk] of bins){
      const index=combined.v.length/3;
      combined.v.push(...chunk.v);
      combined.uv.push(...chunk.uv);
      for(const i of chunk.i)combined.i.push(index+i);
      // Tint the polished spokes without colouring the rubber or discs.
      const tint=mat===chrome&&rimTint?rimTint:mat.color;
      for(let i=0;i<chunk.v.length;i+=3){
        const c=chunk.v[i]<.085?mat.color:tint;
        combined.rgb.push(c.r,c.g,c.b)
      }
    }
    bins.clear(); bins.set(rolling,combined);
    flush(wheel);
    patch(red,10,4,(u,v)=>{
      const a=mix(-.436,.436,u);
      return radial(a,.15+.028*cos(tau*v),.084+.012*sin(tau*v));
    });
    // The friction ring is inboard of the spokes. It uses no draw calls
    // until sustained braking builds enough heat to see it.
    const rotor=lit(0xff3d0e,{name:'Hot rotor',toneMapped:false,visible:false,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    rotor.forceSinglePass=true;
    profileBand(rotor,[[.163,.081],[.111,.081]],24);
    flush(caliper);
    const wheels=[];
    for(const s of [-1,1])for(const e of [-1,1]){
      const knuckle=new T.Group(),spin=wheel.clone();
      // Keep the outer shoulder tucked just inside each wheel arch. Wide
      // rear tyres grow inward so the tread never pokes through a fender.
      const width=porsche?(e>0?1.17:1.05):bmw||benz?(e>0?1.09:1):city||id==='rapid'?.87:jeep?.96:q7?1.08:1;
      const track=(porsche?.922:bmw||benz?.915:city||skoda?.891:.903)-width*.112;
      knuckle.position.set(s*track,tire,e*axle);
      knuckle.rotation.y=s===1?0:pi;
      knuckle.scale.set(width,tire/.329,tire/.329*sy/sz);
      knuckle.add(spin,caliper.clone()); shell.add(knuckle);
      wheels.push({s,e,knuckle,spin,track:track*sx,angle:0});
    }
    const phase={roll:0,pitch:0,heat:0,rebound:0,rate:0};
    let concealed=false;
    function update(g={},dt=0,camera){
      const v=g.v||0, steer=max(-1,min(1,g.steer||0));
      const brake=!!(g.brake||g.assistBraking), delta=max(0,min(.1,dt)), weight=1-Math.exp(-delta*8);
      phase.pitch=mix(phase.pitch,max(-.031,min(.031,(g.longG||0)*.028)),weight);
      phase.roll=mix(phase.roll,(suv?.034:.023)*steer*sat(v/71),weight);
      // A road disturbance reaches the rear axle one wheelbase later.
      // Keep the tyres in contact and move the sprung body independently.
      const ride=(g.a4Sim||g.roadSim)&&!g.photo?g.a4Ride:null;
      // Visual temperature is a bounded function of braking power, with
      // gradual heat loss under airflow, wet conditions and lifted throttle.
      if(!g.photo){
        const load=brake?sat((abs(v)-16)/104)*(.59+.41*sat(-(g.longG||0)*1.7)):0;
        const cooling=.117+sat(abs(v)/220)*.066+(g.wetness||0)*.11;
        phase.heat=sat(phase.heat*Math.exp(-delta*cooling)+load*delta*.67);
        // Damped chassis rebound when the wheel meets an uneven surface.
        // Fixed-size substeps prevent large timestamp gaps from overshooting.
        const target=sat(g.bump||0)*.039+(g.onShoulder?.011:0)*sin((g.dist||0)*1.46);
        const spring=g.kit57?.drop?162:suv?93:128;
        for(let left=delta;left>0;left-=.01){
          const h=min(.01,left);
          phase.rate+=h*(spring*(target-phase.rebound)-11.5*phase.rate);
          phase.rebound+=h*phase.rate
        }
      }
      const redHot=sat((phase.heat-.36)/.57);
      rotor.visible=redHot>.02;rotor.opacity=redHot;
      rotor.color.setRGB(1,.038+.29*redHot**3,.006+.035*redHot);
      const halfBase=axle*sz,dist=g.dist||0,rate=tire*sy;
      const rough=(g.rough?.017:.002)*sat(abs(v)/28);
      const frontHop=rough*sin((dist+halfBase)*1.34),rearHop=rough*sin((dist-halfBase)*1.34);
      const pitch=g.photo?max(-.031,min(.031,(g.longG||0)*.028)):phase.pitch;
      const roll=g.photo?(suv?.034:.023)*steer*sat(v/71):phase.roll;
      body.rotation.x=ride?ride.pitch:pitch+(frontHop-rearHop)/(2*halfBase);
      body.rotation.z=ride?ride.roll:roll;
      body.position.y=(ride?ride.heave:(frontHop+rearHop)*.5/sy)
        +(phase.rebound-min(.03,max(0,g.kit57?.drop||0)))/sy;
      // Ackermann angles, with the outer wheels following a longer arc.
      const turn=Math.tan(steer*.435/(1+abs(v)*.022)),curvature=turn/(2*halfBase);
      // Coordinates in the car's reference frame. Keep both sides on
      // every orbit, jump or steep drift. Neither GPU queries nor bounding
      // box traversals are needed for these rigid assemblies.
      const look=camera?.position, yaw=root.rotation.y;
      const dx=look?look.x-root.position.x:0,dz=look?look.z-root.position.z:0;
      const eyeX=(dx*cos(yaw)-dz*sin(yaw))/sx,eyeZ=(dz*cos(yaw)+dx*sin(yaw))/sz;
      const chase=!!look&&!g.photo&&!g.rushRide?.airborne&&eyeZ>3;
      const behind=chase&&abs(eyeX)<.43*eyeZ;
      if(concealed!==behind){
        concealed=behind;
        for(const {mesh,visibleCount} of noseMeshes){
          mesh.visible=!behind||visibleCount>0;
          mesh.geometry.setDrawRange(0,behind?visibleCount:Infinity);
        }
      }
      for(const w of wheels){
        const {s,e,knuckle,spin,track}=w,arc=1-s*track*curvature;
        knuckle.rotation.y=(s===1?0:pi)-(e===-1?Math.atan(turn/arc):0);
        // Once the eye is inside the plane of the inboard sidewall, the
        // alloy and caliper are hidden by the tyre. Restore them before
        // the outer rim enters view. The tyre and wheel spin remain live.
        const a=knuckle.rotation.y;
        const inside=(eyeX-knuckle.position.x)*cos(a)-(eyeZ-knuckle.position.z)*sin(a);
        spin.children[1].visible=knuckle.children[1].visible=!chase||inside>-.24;
        const ratio=e===-1?Math.hypot(arc,turn):arc;
        if(!g.photo)w.angle=(w.angle-v*delta*ratio/(3.6*rate))%tau;
        spin.rotation.x=s*(g.photo?(-dist/rate)%tau:w.angle);
      }
      const tint=finishes[g.vanity];
      const colour=typeof tint==='number'?tint:0x414750;
      frame.color.setHex(colour);
      frame.emissive.copy(frame.color).multiplyScalar(colour===0x414750?.05:.26);
      const time=g.time||0,impact=g.crashFX,age=time-(impact?.t??-10);
      const hazard=g.hazards56||impact?.force>.45&&age>=0&&age<2.5;
      const lights=g.night||g.tunnel56>.075;
      const on=Math.floor(time*2)%2===0;
      centreStop.color.setHex(brake?0xff5945:0x370709);
      reflections(g);
      for(let i=0;i<2;i++){
        const d=g.damage;
        const light=d?1-.89*sat((((i?d.right:d.left)||0)+(d.rear||0)*(i?.58:.72)-10)/34):1;
        const head=d?1-.96*sat((((i?d.right:d.left)||0)+(d.front||0)*(i?.72:.58)-12)/34):1;
        tailOutput[i]=light;frontOutput[i]=head;
        cracks[i].visible=light<.6;headCracks[i].visible=head<.6;
        signals[i].visible=on&&(hazard||g.indicator===(i?1:-1));
        signals[i].color.setHex(0xffac18).multiplyScalar(Math.sqrt(head*light));
        beams[i].color.setHex(lights?0xf3faff:0xd4efff).multiplyScalar(head);
        tails[i].color.setHex(brake?0xffc3a0:lights?0xff5132:0xff2536).multiplyScalar(light);
        if(halo){
          const bloom=haze[i],flash=signals[i].visible;
          bloom.color.setHex(flash?0xff760b:brake?0xff3017:0xff1222);
          bloom.opacity=(brake?.85:flash?.68:lights?.50:.119)*light*light;
          bloom.visible=bloom.opacity>.03
        }
        prisms[i].emissive.setHex(brake?0xf61a0d:lights?0x73030a:0x420108).multiplyScalar(light);
      }
      red.emissive.setHex(brake?0x850009:g.night?0x290007:0x140007);
      finish?.illuminate(g,brake);
      deform(g.damage);
    }
    return {root,update,length,height,rearLevels:tailOutput,frontLevels:frontOutput};
  }
  return {build};
})();

