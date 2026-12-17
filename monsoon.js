// Rain is clocked to the race. A pause, camera switch or restart does not
// change where a raindrop is, or which part of the glass was just wiped.
var {drawWetRoad, drawMonsoon} = (() => {
  const pi = Math.PI, unit = v => Math.max(0, Math.min(1, v));
  let seed = 945184;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const field = Array.from({length: 240}, () => ({
    x:rand(), y:rand(), start:rand(), size:rand(), speed:.68 + .66*rand()
  }));
  const trafficWidth = {swiggy:.86,zomato:.86,zepto:.86,blinkit:.86,school:2.45,bike:.86,truck:2.55, cab:1.94, van:1.76, auto:1.33, bus:2.55};
  let images, glass;
  function surface(w,h) {
    const a = document.createElement('canvas');
    a.width=w; a.height=h;
    return a.getContext('2d');
  }

  // Bake very small textures for surface ripples and refracted highlights.
  function glint(tint,core) {
    const c=surface(48,96);c.scale(.5,.5);
    c.save();c.scale(1,2);
    const halo=c.createRadialGradient(48,41,2,48,41,48);
    halo.addColorStop(0,tint);halo.addColorStop(1,tint+'00');
    c.globalAlpha=.37;c.fillStyle=halo;c.fillRect(0,0,96,96);
    c.restore();
    for(let i=0;i<350;i++){
      const y=rand(), a=Math.sin((.16+.84*y)*pi);
      const breadth=5+rand()*(17+14*y);
      const x=48+(rand()-.5)*(14+28*y);
      c.fillStyle=i%7?tint:core;
      c.globalAlpha=(.05+.43*rand())*a;
      c.fillRect(x-breadth*.5,192*y,breadth,.6+rand()*2);
    }
    return c.canvas;
  }
  function artwork(){
    if(images)return images;
    // Wet glass scatters a brake lamp into a hot centre and a wider red veil.
    const bloom=surface(96,96),warm=bloom.createRadialGradient(48,48,0,48,48,48);
    for(const [r,tint] of [[0,'#fff6d7'],[.09,'#ff8b52ed'],[.21,'#ff3b18b0'],[.48,'#ff311449'],[1,'#ff301100']])warm.addColorStop(r,tint);
    bloom.fillStyle=warm;bloom.fillRect(0,0,96,96);
    const c=surface(16,20);c.scale(.5,.5);
    const rim=c.createLinearGradient(0,2,5,36);
    rim.addColorStop(0,'#fcffffd5');rim.addColorStop(.28,'#789bb52a');
    rim.addColorStop(.59,'#0e233434');rim.addColorStop(.81,'#06101cd6');
    rim.addColorStop(1,'#bce4ffb5');
    c.fillStyle=rim;
    c.beginPath();c.moveTo(15,2);
    c.bezierCurveTo(25,1,31,17,28,27);c.bezierCurveTo(24,40,5,39,3,25);
    c.bezierCurveTo(1,17,7,4,15,2);c.fill();
    c.strokeStyle='#06122191';c.lineWidth=1.5;c.stroke();
    c.strokeStyle='#efffff';c.lineCap='round';c.lineWidth=3;
    c.beginPath();c.moveTo(8,15);c.quadraticCurveTo(9,10,14,8);c.stroke();
    c.fillStyle='#ffffff';c.beginPath();c.arc(21,29,2,0,pi*2);c.fill();
    return images={bead:c.canvas,bloom:bloom.canvas,red:glint('#ff391e','#ffba75'),
      amber:glint('#ffd68e','#fffbe1'),silver:glint('#b3dbff','#f2fcff')};
  }

  // Bake the bottom edge of the real rear texture into a rippled road
  // reflection. The weak keys let replaced or customised cars be freed.
  // No framebuffer readback or per-frame per-pixel work.
  const mirrored=new WeakMap();
  function reflect(c,img,x,y,width,alpha){
    if(!img?.width||!img.height||width<18||alpha<=0)return;
    let tile=mirrored.get(img);
    if(!tile){
      const b=surface(88,54);
      for(let j=0;j<54;j++){
        const t=j/54,shift=(1+4*t)*Math.sin(j*5.16);
        b.globalAlpha=(1-t)**1.8*(.61+.34*Math.cos(j*7.66));
        b.drawImage(img,0,img.height*(1-(j+1)/65),img.width,img.height/54,4+shift,j,80,1)
      }
      tile=b.canvas;mirrored.set(img,tile)
    }
    c.globalAlpha=alpha;
    c.drawImage(tile,x-width*.55,y,width*1.1,width*.55)
  }
  function drawWetRoad(c,w,h,g,project,hor,back){
    const a=artwork(),d=g.dist, R=g.half, night=g.night;
    const detail=typeof renderScale==='undefined'||renderScale>.78;
    const near=d-.74*back, rows=[near,d,d+2,d+4,d+7,d+11,d+17,d+25,d+36,d+52,d+75].map(project);
    c.save();
    c.beginPath();
    for(const p of rows)c.lineTo(p.x-R*p.u,p.y);
    for(let i=rows.length-1;i>=0;i--){
      const p=rows[i];c.lineTo(p.x+R*p.u,p.y);
    }
    c.closePath();c.clip();
    const wash=c.createLinearGradient(0,hor,0,h);
    wash.addColorStop(0,night?'#a4c8f41a':'#c8eaff47');
    wash.addColorStop(.34,night?'#4779a321':'#9fbdd132');
    wash.addColorStop(1,'#03132669');
    c.fillStyle=wash;c.fillRect(0,0,w,h);

    // Shallow puddles follow world coordinates instead of the screen.
    for(let k=Math.floor(d/13);k<=(d+42)/13;k++){
      const q=field[((k%field.length)+field.length)%field.length],z=k*13+q.start*10;
      if(z<near||q.size<.16)continue;
      const p=project(z),b=project(z+1.2+q.size*2),x=p.x+(q.x*2-1)*(R-.9)*p.u;
      const rx=Math.max(1,p.u*(.25+q.size*.85)),ry=Math.max(.5,(p.y-b.y)*.6);
      const y=(p.y+b.y)*.5;
      if(y>h+ry||x+rx<0||x-rx>w)continue;
      c.globalAlpha=night?.36:.31;c.fillStyle=night?'#0b1931':'#345472';
      c.beginPath();
      for(let i=0;i<16;i++){
        const t=i*pi/8,s=.81+.18*Math.sin((k+i)*3.6)+.09*Math.cos(i*5.43);
        c.lineTo(x+rx*Math.cos(t)*s,y+ry*Math.sin(t)*s);
      }
      c.closePath();c.fill();
      if(detail){
        c.save();c.clip();c.globalAlpha=night?.47:.58;
        c.drawImage(a.silver,x-rx,y-ry,2*rx,2.2*ry);c.restore()
      }
    }
    // Broken longitudinal highlights, locked to the asphalt as it scrolls.
    for(let k=Math.floor(near*.5);k<=(d+29)*.5;k++){
      const q=field[(k+field.length)%field.length],z=k*2+q.start*1.9;
      if(z<near)continue;
      const p=project(z), b=project(z+1+q.size*3.2);
      const sw=p.u*(1+q.speed),sh=Math.max(1,p.y-b.y);
      c.globalAlpha=(night?.09:.17)*q.speed;
      c.drawImage(a.silver,p.x+R*(2*q.x-1)*p.u-sw*.5,b.y,sw,sh);
      c.drawImage(a.silver,p.x+R*(2*q.y-1)*p.u-sw*.25,b.y,sw*.5,sh*1.3);
    }
    if(night && g.route.deck!=='double'){
      const spacing=g.route.theme==='country'?80:g.route.theme==='local'?30:40;
      for(let z=Math.max(spacing,Math.ceil(d/spacing)*spacing);z<d+133;z+=spacing){
        const p=project(z), sw=2.9*p.u;
        c.globalAlpha=.72*unit((133-z+d)/45);
        for(const n of [-1,1]){
          c.drawImage(a.amber,p.x+n*(R-.6)*p.u-sw*.5,p.y,sw,p.u*10);
        }
      }
    }
    function tail(p,x,sw,alpha){
      c.globalAlpha=alpha;
      for(const n of [-1,1])c.drawImage(a.red,x+n*.345*sw-.27*sw,p.y-.055*sw,.54*sw,1.16*sw);
    }
    for(const t of g.traffic){
      if(t.passed||t.z<d-.4||t.z>d+75)continue;
      const p=project(t.z);
      const x=p.x+t.x*p.u,sw=p.u*(trafficWidth[t.type]||1.9);
      const stop=unit(1-(t.v??t.speed??6)/5),shine=unit((75-t.z+d)/30);
      const alpha=shine*((night?.72:.39)+stop*.26);
      const scooter=trafficWidth[t.type]<1;
      if(detail&&!scooter&&t.z<d+36&&x>-sw&&x<w+sw&&typeof localTrafficSprite==='function'&&typeof trafficArt!=='undefined'&&trafficArt){
        const rear=localTrafficSprite(trafficArt,t.police?'':g.route.city,t.type);
        reflect(c,rear,x,p.y,sw,shine*(night?.30:.43))
      }
      if(scooter){c.globalAlpha=alpha;c.drawImage(a.red,x-.26*p.u,p.y,.52*p.u,1.1*p.u)}
      else tail(p,x,sw,alpha);
      // Lamp offsets measured from each sprite's ground anchor in body widths.
      if(stop>0&&t.z>d&&t.z<d+34&&x>-sw&&x<w+sw){
        const [offset,height]=lampOffsets[t.type]||[0,.78];
        const size=Math.min(scooter?sw:sw*.6,h*.19),y=p.y-sw*height;
        c.globalAlpha=stop*unit((34-t.z+d)/16)*(night?.91:.69);
        if(scooter)c.drawImage(a.bloom,x+(t.lean||0)*sw*height-size/2,y-size/2,size,size);
        else {
          for(const n of [-1,1])c.drawImage(a.bloom,x+n*sw*offset-size/2,y-size/2,size,size);
          if(t.type==='cab'||t.type==='van')c.drawImage(a.bloom,x-size*.35,p.y-sw*(t.type==='cab'?.49:1)-size*.35,size*.7,size*.7);
        }
      }
    }
    if(g.rival&&!g.rival.finishTime&&g.rival.z>=d&&g.rival.z<d+75){
      const o=g.rival,p=project(o.z);
      tail(p,p.x+o.x*p.u,p.u*o.w,(night?.86:.45)*unit((75-o.z+d)/30)*unit((o.z-d)/3));
    }
    if(back>2){
      const p=rows[1];
      const px=p.x+g.x*p.u,sw=p.u*g.car.width;
      if(detail)reflect(c,g.sprite,px,p.y,sw,night?.43:.61);
      tail(p,px,sw,g.brake?.92:night?.62:.23);
    }
    c.restore();
  }
  const lampOffsets={auto:[.38,.37],bus:[.415,.35],school:[.415,.38],truck:[.42,.28],cab:[.325,.35],van:[.39,.36]};

  // Return phase of the outbound pass. Each blade sweeps a circular sector.
  // Precompute these crossings on resize so the per-frame wipe is a time test.
  function windscreen(w,h){
    if(glass && glass.w===w && glass.h===h)return glass;
    const twin=w/h>1.22, radius=twin?Math.min(.446*w,.687*h):.66*h;
    const pivots=twin?[.485*w,.945*w]:[.78*w];
    const base=.12, angle=twin?1.425:1.755, pivotY=.765*h;
    const drops=field.map(q=>{
      const x=q.x*w, y=q.y*.754*h, crossings=[];
      for(const pivot of pivots){
        const dx=pivot-x,dy=pivotY-y,r=Math.hypot(dx,dy);
        const arc=(Math.atan2(dy,dx)-base)/angle;
        if(r<radius*.12||r>radius||arc<0||arc>1)continue;
        const at=Math.acos(1-2*arc)/(2*pi)*.77;
        crossings.push(at,.77-at);
      }
      return {x,y,crossings};
    });
    return glass={w,h,pivots,radius,pivotY,angle,base,drops};
  }

  function wipe(c,s,phase,film){
    const r=s.radius, t=Math.min(phase/.77,1);
    const angle=s.base+s.angle*(.5-.5*Math.cos(t*2*pi));
    c.lineCap='round';c.lineJoin='round';
    for(const pivot of s.pivots){
      c.save();c.translate(pivot,s.pivotY);
      // Narrow fan of water displaced at the leading edge.
      if(t<1){
        c.beginPath();c.arc(0,0,r,pi+s.base,pi+angle);
        c.strokeStyle='#d7ebff3c';c.lineWidth=r*.004;c.stroke();
        // The blade leaves a transient comb of fine wet arcs behind it.
        // Batch all seven arcs, including the pooled outer lip, in one path.
        const forward=t<.5,tail=forward?Math.max(s.base,angle-.48):Math.min(s.base+s.angle,angle+.48);
        c.globalAlpha=film;
        c.beginPath();
        const co=Math.cos(angle),si=Math.sin(angle);
        for(let j=0;j<7;j++){
          const span=r*(.23+.126*j);
          c.moveTo(-span*co,-span*si);c.arc(0,0,span,pi+angle,pi+tail,forward);
        }
        c.strokeStyle='#d8eeff50';c.lineWidth=Math.max(.65,r*.0027);c.stroke();
        // Front of the blade pushes a thicker wave in the direction of travel.
        c.rotate((forward?1:-1)*.021);
        c.beginPath();c.moveTo(-.23*r*co,-.23*r*si);c.lineTo(-r*co,-r*si);
        c.strokeStyle='#e2f6ff7a';c.lineWidth=r*.009;c.stroke();
        c.rotate((forward?-1:1)*.021);c.globalAlpha=1;
      }
      c.rotate(angle+pi);c.scale(r,r);
      function stroke(color,width){
        c.strokeStyle=color;c.lineWidth=width;c.stroke();
      }
      c.beginPath();c.moveTo(.126,0);c.quadraticCurveTo(.58,.008,1,0);
      if(t<1)stroke('#c8e8ff48',.027);
      stroke('#0a0e15',.013);stroke('#363f49',.004);
      c.beginPath();c.moveTo(0,0);c.lineTo(.25,-.023);c.lineTo(.545,0);
      stroke('#10151b',.021);stroke('#434e58',.006);
      c.fillStyle='#080c10';c.fillRect(.498,-.012,.078,.026);
      c.fillStyle='#647284';c.fillRect(.51,-.008,.055,.004);
      c.restore();
    }
  }

  function drawMonsoon(c,w,h,g,hor,cabin){
    const night=g.night,time=g.time,velocity=unit(g.v/235);
    const size=Math.min(w,h), end=cabin?h*.76:h;
    // The windshield retains its beads under cover, but the rain in
    // the air falls away through the transition into an underpass.
    const outside=1-(g.tunnel56||0);
    const a=artwork();
    c.save();
    const mist=c.createLinearGradient(0,0,0,h);
    mist.addColorStop(0,night?'#0211278a':'#12294091');
    const horizon=unit(hor/h);
    mist.addColorStop(horizon*.82,night?'#334d6b36':'#58748c56');
    mist.addColorStop(horizon,night?'#a2c9ff31':'#d0e4ec53');
    mist.addColorStop(unit(horizon+.15),'#617d9212');
    mist.addColorStop(1,night?'#02132e2c':'#10294239');
    c.globalAlpha=outside;c.fillStyle=mist;c.fillRect(0,0,w,end);

    // Three batches of streaks. Distance advances their phase continuously
    // under acceleration. The streaks fan away from the vanishing point.
    const count=size<560?40:65;
    const drift=.027+.012*Math.sin(time*.83);
    const clock=time*1.23+g.dist*.012;
    for(let band=0;outside>.02&&band<3;band++){
      const length=(.013+.009*band)*(1+velocity*.82);
      c.lineWidth=Math.max(.62,size*(.00075+band*.00046));
      c.strokeStyle=night?'#daeeff':'#f1fbff';
      c.globalAlpha=(.13+band*.063)*(cabin?.78:1)*outside;
      c.beginPath();
      for(let i=0;i<count;i++){
        const q=field[i+band*65],t=(q.start+clock*q.speed)%1;
        const y=(t*1.13-.085)*end;
        const slope=(q.x-.5)*velocity*1.24-drift;
        const x=q.x*w+(t-.48)*slope*size;
        const len=length*q.speed;
        c.moveTo(x,y);c.lineTo(x+len*slope*size,y+len*size);
      }
      c.stroke();
    }
    const off=g.wiper===0,phase=off?.845:((g.wipeClock??time)/(g.wiper===2?.75:1.55)+.845)%1;
    const s=cabin?windscreen(w,h):null;
    // Heavy rain and road spray refill the wiped area faster. A fast
    // blade makes another pass before most drops have time to form.
    const rain=unit(g.wetness??1),film=(.27+.54*rain+.19*velocity)*(.36+.64*outside);
    const refill=(g.wiper===2?.53:1)*film;
    let lamp=0;
    if(cabin&&night&&!g.roam&&g.traffic){
      for(const t of g.traffic){
        if(t.hidden||t.ghost||!t.brake)continue;
        const gap=t.z-g.dist;
        if(gap>0&&gap<25&&Math.abs(t.x-g.x)<4)lamp=Math.max(lamp,1-gap/25)
      }
    }
    let flares=0;
    const n=cabin?(size<520?99:148):58;
    for(let i=0;i<n;i++){
      const q=field[i], drop=s?.drops[i];
      const x=cabin?drop.x:q.x*w;
      const edge=Math.max(Math.abs(q.x-.5)*2,Math.abs(q.y-.46)*1.8);
      if(!cabin && edge<.74)continue;
      const age=(q.start+time*(.35+q.speed*.15))%1;
      let opacity=unit(age*12)*unit((1-age)*6);
      if(cabin&&!off){
        for(const at of drop.crossings){
          const elapsed=(phase-at+1)%1;
          opacity*=unit((elapsed*refill-.067-q.size*.211)*5);
        }
      }
      if(opacity<.05)continue;
      // Large droplets run down slowly. Small ones cling, then the
      // blade's swept sector clears them in the precomputed crossing order.
      const travel=age*age*size*(cabin?q.size**3*.023:.026);
      const y=(cabin?drop.y:q.y*h)+travel;
      const r=Math.max(1.9,size*(.0034+q.size*q.size*.012));
      c.globalAlpha=Math.min(1,opacity*(.32+.54*edge)*(cabin?.48+.52*outside:.08+.92*outside));
      if(cabin&&travel>4&&r>6){
        c.strokeStyle=night?'#b6d3f331':'#eaf3ff47';c.lineWidth=r*.18;
        c.beginPath();c.moveTo(x,y-r*.26);c.quadraticCurveTo(x+r*.22,y-travel*.7,x-r*.13,y-travel);c.stroke()
      }
      if(cabin&&night&&q.size>.7&&flares<12&&Math.abs(y-hor)<size*.22){
        // Bounded lens halos only, no sampling the framebuffer.
        const warm=lamp>.04&&Math.abs(x-w*.5)<size*.37;
        const alpha=c.globalAlpha;
        c.globalAlpha=alpha*(warm?lamp*.83:.32);
        c.drawImage(warm?a.bloom:a.silver,x-2*r,y-2*r,4*r,4*r);
        c.globalAlpha=alpha;flares++;
      }
      c.drawImage(a.bead,x-r*.5,y-r*.65,r,r*1.26);
    }
    c.globalAlpha=1;
    if(cabin)wipe(c,s,phase,film);
    c.restore();
  }
  return {drawWetRoad,drawMonsoon};
})();
