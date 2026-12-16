// North-up, stylized street atlas. Coordinates are local to the game.
(() => {
  'use strict';
  const layers = new WeakMap();
  const ink='#06101d', lime='#c1ff29', paper='#f6fbff';
  const tau=Math.PI*2;
  const circle=(c,x,y,r,color,edge,w=1)=>{
    c.beginPath(); c.arc(x,y,r,0,tau);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  };
  const stroke=(c,points,color,width)=>{
    if(!points.length)return;
    c.beginPath();c.moveTo(...points[0]);
    for(let j=1;j<points.length;j++)c.lineTo(...points[j]);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  function interpolate(knots,steps=8){
    const pts=[];
    for(let i=0;i<knots.length-1;i++){
      const a=knots[i-1]||knots[i],b=knots[i],d=knots[i+1],e=knots[i+2]||d;
      for(let j=0;j<steps;j++){
        const t=j/steps,t2=t*t,t3=t2*t;
        pts.push(b.map((v,k)=>v+(d[k]-v)*(3*t2-2*t3)+.42*((d[k]-a[k])*(t3-2*t2+t)+(e[k]-v)*(t3-t2))));
      }
    }
    pts.push(knots[knots.length-1]);return pts;
  }
  // Broad connecting corridors, water bodies and parkland anchor each inset.
  const bRoads=[
    [[-55,-40],[-11.4,-6],[-6.55,-4.2],[-4.8,-2.2],[-2,.5],[.1,.8],[1.7,1.2],[7.1,.85],[9.3,.65],[12.6,-.65],[23,-7],[55,-9]],
    [[-56,6],[-14.6,1],[-9.3,1.6],[-5.5,1.1],[-2,.5],[-.7,1.4],[.5,1.8],[2.3,2],[5.1,3.7],[11,4.8],[32,6]],
    [[-32,24],[-14.3,9.2],[-8.7,6.1],[-4.5,4.5],[-2,3.2],[.4,2.8],[2.1,3.8],[2.8,5.3],[4.3,7.6],[6.1,8.7],[13,13],[29,16]],
    [[-17,36],[-6.8,14.7],[-2.9,10.2],[-2.7,7.7],[-1,6],[-.9,3.5],[-.7,1.4],[-1.8,-1],[-1.3,-3.8],[-1,-7]],
    [[0,42],[-.36,16.5],[-.1,10.8],[.05,9.2],[-.8,5],[.4,2.8],[3,.9],[4.7,-4.2],[8,-12],[8.7,-22.6]],
    [[-.7,1.4],[.2,.1],[.8,-2.7],[2.7,-5.8],[4.3,-10],[4.4,-16]],
    [[-2,3.2],[-.7,5.7],[1.4,7.3],[2.8,9.2],[4.2,12.2],[7.5,17.4],[26,29],[41,48]],
    [[-2.2,-6.4],[-.58,-12.2],[-4,-19],[-16,-27],[-26,-34],[-29,-60]],
    [[6.4,-22.2],[7,-26],[9,-30],[5,-40],[3,-51]],
    [[-11,11.8],[-7.2,6.9],[-6,5.1],[-4.4,1],[-4.8,-2.2],[-4.5,-5.3]],
    [[-5.5,1.1],[-2.7,-1.3],[.8,-2.7],[3.8,-2.3],[6.3,-2.8]],
    [[-7,4.9],[-3,6.5],[.6,6.3],[3.3,6.8],[5.15,8.9]],
    [[.8,-2.7],[4,0],[5.1,3.7],[3.8,5.8],[2.8,5.3]]
  ];
  const dRoads=[
    [[-15,0],[-7,1],[-3,-.3],[-1,-1],[2,.3],[5.6,1],[14,1.2]],
    [[-16,13],[-7,1],[-7.7,-4],[-8,-10]],
    [[-4,16],[-3,6.3],[-2.8,4],[-1,-1],[-2,-7]],
    [[4,17],[.6,6.8],[.84,4.5],[2,.3],[1,-8]],
    [[2,.3],[4,3.25],[5.1,6.1],[9,11]],
    [[-12,6],[-5.2,5.7],[-4,4],[-5.6,3],[-5,-4]],
    [[-13,10],[-6,9],[-3,8.4],[.8,8.9],[4.3,6.5],[9,6.8],[12,9]]
  ];
  const bLakes=[[-1.85,-7.38,.77,.34],[1.25,-7.2,.65,.5],[.1,-10.7,.42,.88],[-1.1,-13.1,.85,.37],[6.8,6.86,1.5,.85],[5.2,8.25,.5,.39],[4.1,10,.39,.75],[9.5,5.82,.76,.51],[10.12,2.92,.37,.54],[8.21,.04,.34,.48],[11,-.82,.38,.77],[-.9,10.2,.22,.32],[-.4,8.65,.15,.22],[-5.24,-5.23,.44,.64],[-7.8,7.2,.47,.37]];
  function backdrop(c,w,h,mini,route,xy,sx,sy){
    const dl=route.city==='Delhi',kol=route.city==='Kolkata',rural=route.theme==='country';
    const grid=mini?7:12, G=c.createLinearGradient(0,0,w*.36,h);
    G.addColorStop(0,'#0b1523'); G.addColorStop(.5,'#132133');G.addColorStop(1,'#101928');
    c.fillStyle=G;c.fillRect(0,0,w,h);
    let seed=23113;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    // Angled neighbourhood block grids and hairline topographic contours.
    c.save();
    if(rural){
      for(let j=-80;j<h+64;j+=grid*.64){
        c.beginPath();
        for(let i=-5;i<w+8;i+=4)c.lineTo(i,j+10*Math.sin(.045*i+.012*j)+14*Math.cos(.018*i-.019*j)+4*Math.sin(.028*j-.08*i));
        c.strokeStyle='#29413f88';c.lineWidth=.65;c.stroke();
      }
    }
    const patch=grid*6;
    for(let j=-1;j<=h/patch+1;j++)for(let i=-1;i<=w/patch+1;i++){
      c.save(); c.translate((i+rand()*.35)*patch,(j+rand()*.38)*patch);
      c.rotate((rand()-.5)*1.35);
      const dense=!rural||rand()>.78;
      c.fillStyle=dense?(rand()>.5?'#142232':'#111e2e'):'#16293155';
      c.fillRect(-patch*.49,-patch*.49,patch*.98,patch*.98);
      if(dense){
        c.beginPath();
        for(let k=-3;k<=3;k++){
          const e=k*grid;
          c.moveTo(e,-patch/2);c.lineTo(e,patch/2);
          c.moveTo(-patch/2,e);c.lineTo(patch/2,e);
        }
        c.strokeStyle='#283c5073';c.lineWidth=mini ? .55 : .8;c.stroke();
        for(let k=0;k<5;k++){
          c.fillStyle=k===0?'#16302f':'#182939';
          c.fillRect((Math.floor(rand()*6)-3)*grid+1,(Math.floor(rand()*6)-3)*grid+1,grid-2,grid-2);
        }
      }
      c.restore();
    }
    c.restore();
    const shape=(x,y,rx,ry,water=false)=>{
      const [X,Y]=xy(x,y);rx*=sx;ry*=sy;
      if(X+rx*1.5<0||Y+ry*1.5<0||X-rx*1.5>w||Y-ry*1.5>h)return;
      c.beginPath();
      for(let k=0;k<35;k++){
        const a=k*tau/35,b=1+.135*Math.sin(5*a+x)+.09*Math.cos(8*a+y)+.055*Math.sin(a*12);
        c.lineTo(X+rx*b*Math.cos(a),Y+ry*b*Math.sin(a));
      }
      c.closePath();c.fillStyle=water?'#0c3850':'#163435';c.fill();
      c.strokeStyle=water?'#205670':'#20443e';c.lineWidth=.8;c.stroke();
    };
    const parks=kol?[[.1,2.5,.7,.9],[10.65,-4.05,.7,.9],[6.25,-.65,.45,.48],[4.35,2,.42,.58],[1.4,6.2,.38,.44]]:dl?[[-6,1.6,1.4,.85],[-4.7,6.79,1.1,.56],[-1.7,3,.77,.5],[1.4,6,.6,.5],[4.1,5.8,.41,.5]]:
      [[-1.85,-7.4,.96,.52],[-.2,1.15,.43,.54],[-1.26,4.26,.62,.65],[-2.48,-2.8,.81,1.45],[-7.8,3.3,1.4,.93],[-1.45,-11.1,.66,.9],[3.2,-13.6,1.2,.6],[5.4,4,.62,.64],[7.05,6.71,1.86,1.06],[-.4,.15,.25,.11]];
    parks.forEach(p=>shape(...p));
    const kolGrid=[[ [4.15,2.3],[3.85,.5],[4.2,-1.2],[5.1,-2.2],[6.4,-2.1],[7.5,-1.3],[8.35,-.1],[7.55,1.35],[6.5,2.15],[5.25,2.45],[4.15,2.3] ],[[4.05,.2],[5.4,.15],[6.65,.12],[7.99,.28]],[[4.63,-1.65],[5.1,-.6],[5.4,.15],[5.6,1.4],[5.25,2.45]],[[6.0,-2.2],[6.15,-.8],[6.65,.12],[6.8,1.6]],[[4.3,1.25],[5.6,1.4],[6.8,1.6],[7.55,1.35]],[[7.5,-1.3],[6.15,-.8],[5.1,-.6],[3.95,-.65]],[[8.35,-.1],[9.2,-.25],[9.15,.85],[8.0,1.0]],[[8.5,.45],[9.15,.3]]];
    const lines=kol?kolGrid:dl?dRoads:bRoads;
    function artery(path,main=false){
      const line=interpolate(path.map(p=>xy(...p)),6);
      stroke(c,line,'#0a1420',mini?2:main?4.2:2.6);
      stroke(c,line,main?'#354961':'#293e54',mini?1.2:main?2.65:1.45);
    }
    lines.forEach(p=>artery(p));
    if(typeof sectors!=='undefined'){
      for(const k of kol?['kolkataCentral','kolkataNorth','kolkataEast','kolkataSouth','kolkataVIP','kolkataSaltLake']:dl?['delhi','delhiOuter']:['nice','kia','strr','elevated','cable','double','north','south','east','west']){
        if(sectors[k])artery(sectors[k].map(p=>p.slice(1,3)),true);
      }
    }
    if(kol){
      const river=interpolate([[-2.4,-6],[-2.25,-3],[-2.2,-1],[-2.45,1.4],[-3.8,6],[-5.6,9]].map(p=>xy(...p)));
      stroke(c,river,'#1d4657',sx*.8);stroke(c,river,'#0e344a',sx*.65);
    }else if(dl){
      const river=interpolate([[7.3,-5],[6.5,-.8],[6.6,1.6],[5.8,3],[6.95,6],[7.2,10]].map(p=>xy(...p)));
      stroke(c,river,'#1d4657',sx*.52);stroke(c,river,'#0e344a',sx*.4);
    }else bLakes.forEach(p=>shape(...p,true));
    const vignette=c.createRadialGradient(w/2,h/2,0,w/2,h/2,.57*w);
    vignette.addColorStop(.2,'#02091400');vignette.addColorStop(1,'#040a1385');
    c.fillStyle=vignette;c.fillRect(0,0,w,h);
  }
  function build(canvas,route,w,h,dpr,mini,focus){
    const off=document.createElement('canvas');off.width=canvas.width;off.height=canvas.height;
    const c=off.getContext('2d');c.scale(dpr,dpr);
    c.lineJoin='round';c.lineCap='round';
    const trace=route.id==='nice'&&typeof niceRoad!=='undefined'?niceRoad.outline(route):null;
    const xs=trace?trace.map(p=>p[0]):route.points.map(p=>p[1]),ys=trace?trace.map(p=>p[1]):route.points.map(p=>p[2]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const a=(w-(mini?24:Math.min(108,w*.24)))/Math.max(.05,x1-x0),b=(h-(mini?25:Math.min(69,h*.33)))/Math.max(.05,y1-y0);
    const sx=Math.max(.01,Math.min(a,b*1.37)), sy=Math.max(.01,Math.min(b,a*1.36));
    const xy=(x,y)=>[w/2+(x-(x0+x1)/2)*sx,h/2+(y-(y0+y1)/2)*sy+(mini?2:3)];
    backdrop(c,w,h,mini,route,xy,sx,sy);
    const knots=route.points.map(p=>xy(p[1],p[2])),line=trace?trace.map(p=>xy(...p)):interpolate(knots);
    const lw=mini?2.6:4,last=knots.length-1;
    stroke(c,line,ink,lw+4);c.shadowColor='#a8ff1799';c.shadowBlur=mini?4:9;
    stroke(c,line,lime,lw);c.shadowBlur=0;
    if(route.concept){
      const join=route.stops.indexOf('Hoskote');
      const future=route.from>=sectors.strr.length-1?line:join<0?[]:
        route.reverse?line.slice(0,join*8+1):line.slice(join*8);
      if(future.length>1){
        c.setLineDash([3,6]);stroke(c,future,'#192d24',lw+.4);c.setLineDash([]);
      }
    }
    const important={full:['KR Puram','Silk Board','Nayandahalli','Marathahalli','Sumanahalli','Nagawara','JP Nagar','BEL Circle','Bellandur','Hennur','BTM Layout'],
      concept:['Hoskote','Hosur','Ramanagara','Devanahalli','Malur','Kunigal Road','Anekal','Magadi Road'],
      sapa:['Mandya','Ramanagara','Mysuru','Maddur','Channapatna','Srirangapatna'],
      airport:['Yelahanka','Sadahalli Toll','Bagalur Cross','Kogilu Cross'],
      north:['Manyata Tech Park','Hennur','Horamavu','Nagawara'],east:['Marathahalli','Bellandur','Agara Lake','Doddanekundi'],
      satellite:['Devanahalli','Doddaballapur','Nalluru Toll','Hulikunte Toll'],
      airport:['Yelahanka','Trumpet Interchange','Sadahalli Toll','Jakkur Cross','Bagalur Cross'],
      west:['Sumanahalli','BEL Circle','Nagarbhavi','CMTI'],south:['JP Nagar','Kadirenahalli','Jayadeva','Hosakerehalli']};
    const order=[...new Set([focus,0,route.loop?-1:last,...(important[route.id]||[]).map(s=>route.stops.indexOf(s)),Math.floor(last/2),...knots.map((_,i)=>i)])].filter(i=>i>=0&&i<=last);
    const boxes=[],labels=[],show=new Set();
    const edge=mini?3:6;
    // Move the compass away from end flags in the upper-right corner.
    const northX=knots[last][0]>w-(mini?31:43)&&knots[last][1]<(mini?36:60)?(mini?10:17):w-(mini?10:17);
    boxes.push([northX-10,0,northX+10,mini?21:36]);
    function overlap([l,t,r,b],[L,T,R,B],g=3){return r+g>L&&R+g>l&&b+g>T&&B+g>t}
    const size=mini?9:Math.min(12,Math.max(10.5,w/36));
    const maxCount=mini?0:Math.min(knots.length,Math.max(4,Math.round(w*h/11350)));
    const [fx,fy]=knots[last],loop=route.loop;
    const flagX=fx+(loop?(mini?4:8):0),flagY=fy-(mini?2:4);
    boxes.push([flagX-2,flagY-(mini?11:17),flagX+(mini?9:14),flagY+2]);
    // Place the selected stop first. The remaining labels must clear the route and each other.
    function place(name,x,y,color,style,primary,center=false){
      const fs=style==='area'?size*.88:size+(primary ? .45 : 0);
      c.font='700 '+fs+'px Body, Arial, sans-serif';
      const tw=Math.ceil(c.measureText(name).width),bw=tw+10,bh=Math.ceil(fs+7);
      const gap=style==='focus'?12:primary?10:6;
      const ds=center?[[0,0]]:[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,-1],[1,1],[-1,1]];
      // Give an endpoint jammed between the flag and screen edge a second
      // row of candidate positions, without changing the map's zoom.
      if(style==='terminal')ds.push([1.4,0],[-1.4,0],[1.4,1],[-1.4,1],[0,-1.6],[1.4,-1.6],[-1.4,-1.6]);
      let best=Infinity,choice;
      for(let j=0;j<ds.length;j++){
        const [dx,dy]=ds[j], ox=x+dx*(gap+bw/2),oy=y+dy*(gap+bh/2);
        const X=Math.max(edge+bw/2,Math.min(w-edge-bw/2,ox)),Y=Math.max(edge+bh/2,Math.min(h-edge-bh/2,oy));
        const box=[X-bw/2,Y-bh/2,X+bw/2,Y+bh/2];
        const collisions=boxes.filter(r=>overlap(r,box,2)).length;
        const cuts=line.filter(([u,v])=>u>=box[0]-2&&u<=box[2]+2&&v>=box[1]-2&&v<=box[3]+2).length;
        if((cuts||collisions)&&!primary)continue;
        const adj=Math.hypot(X-ox,Y-oy);
        if(!primary&&adj>15)continue;
        const score=collisions*1000+cuts*90+adj+j*1.2;
        if(score<best){best=score;choice={name,color,style,X,Y,bw,bh,box,font:c.font}}
      }
      if(!choice||best>=1000&&style!=='focus')return false;
      boxes.push(choice.box);labels.push(choice);return true;
    }
    if(!mini){
      for(const i of order){
        if(show.size>=maxCount)break;
        if(loop&&i===last&&focus!==last||loop&&i===0&&focus===last)continue;
        const selected=i===focus, endpoint=i===0||i===last;
        if(place(route.stops[i],...knots[i],selected?ink:endpoint?paper:'#c4d5e5',selected?'focus':endpoint?'terminal':'normal',selected||endpoint))show.add(i);
      }
      if(['full','concept'].includes(route.id))place('BENGALURU',...xy(0,1.5),'#758fa9','area',false,true);
    }
    if(!mini&&typeof foodTrail!=='undefined')foodTrail.pins(c,route,line,{boxes,w,h});
    let prev;
    knots.forEach(([x,y],i)=>{
      if(mini||i===0||i===last||i===focus||prev&&!show.has(i)&&Math.hypot(prev[0]-x,prev[1]-y)<6)return;
      prev=[x,y];circle(c,x,y,show.has(i)?3.8:2.4,ink,lime,1.3);
      if(show.has(i))circle(c,x,y,1.32,paper);
    });
    circle(c,...knots[0],mini?3.1:5.2,ink,lime,1.6);
    if(!loop)circle(c,fx,fy,mini?2.6:4.4,paper,ink,1.4);
    const f=mini?2:3.35;
    stroke(c,[[flagX,flagY+1],[flagX,flagY-5*f]],ink,3.4);
    stroke(c,[[flagX,flagY+1],[flagX,flagY-5*f]],paper,1.4);
    c.fillStyle=ink;c.fillRect(flagX,flagY-5*f,4*f,3*f);c.fillStyle=paper;
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)c.fillRect(flagX+i*f,flagY+(j-5)*f,f,f);
    if(focus>=0){
      const [x,y]=knots[focus];circle(c,x,y,10,'#c1ff2933',lime,1.2);circle(c,x,y,5,ink,paper,2);circle(c,x,y,2.5,lime);
    }
    c.textAlign='center';c.textBaseline='middle';
    for(const {name,color,style,X,Y,bw,bh,font} of labels){
      c.font=font;
      if(style==='focus'){
        c.fillStyle=lime;c.beginPath();c.roundRect(X-bw/2,Y-bh/2,bw,bh,4);c.fill();
      }else{
        c.strokeStyle='#081321';c.lineWidth=3.7;c.strokeText(name,X,Y+.6);
      }
      c.fillStyle=color;c.fillText(name,X,Y+.6);
    }
    c.fillStyle='#bdd1e1'; c.font='700 '+(mini?8:10)+'px Body, Arial, sans-serif';
    c.fillText('N',northX,mini?8:14);
    const ny=mini?13:21,ns=mini?3.2:5;
    c.beginPath();c.moveTo(northX,ny);c.lineTo(northX+ns,ny+2*ns);c.lineTo(northX,ny+1.4*ns);c.lineTo(northX-ns,ny+2*ns);c.fill();
    if(trace&&!mini){
      c.font='11px Arial,sans-serif';c.textAlign='right';c.textBaseline='bottom';
      const credit='© OpenStreetMap contributors',cw=c.measureText(credit).width+10;
      c.fillStyle='#07121deb';c.fillRect(w-cw,h-16,cw,16);
      c.fillStyle='#fff';c.fillText(credit,w-5,h-1)
    }
    return {off,line,steps:trace?32:8,knots,w,h,dpr,mini,focus,route:route.points,font:document.fonts?.status};
  }
  // Driver-relative strip beside the north-up map. All markers use the same
  // metres as the collision model, including fractional lanes during a merge.
  window.drawTraffic=function drawTraffic(canvas,g){
    if(!canvas||!g?.route)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<20||h<36)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    const c=canvas.getContext('2d'),lanes=g.route.lanes;
    const unit=Math.max(.8,Math.min(1.55,w/62,h/108)),pad=Math.round(5*unit),lane=(w-2*pad)/lanes;
    const horizon=150,top=16*unit,base=h-9*unit;
    const X=x=>w*.5+x*lane/3.65,Y=z=>base-(base-top)*(z-g.dist)/horizon;
    const end=Math.min(g.route.length,g.dist+horizon);
    const ahead=z=>z>=g.dist&&z<=end;
    c.save();c.resetTransform();c.scale(dpr,dpr);c.lineJoin='round';
    c.fillStyle='#091422';c.fillRect(0,0,w,h);
    c.fillStyle='#1c3044';c.fillRect(pad,top,w-2*pad,h-top);
    c.fillStyle='#cfe0ed';c.textAlign='center';c.textBaseline='middle';
    c.font='700 '+Math.max(8,Math.round(9*unit))+'px Body, Arial, sans-serif';
    c.fillText('150 m',w/2,7*unit);
    for(let i=0;i<=lanes;i++){
      const x=pad+i*lane,outer=i===0||i===lanes;
      c.setLineDash(outer?[]:[4*unit,4*unit]);
      stroke(c,[[x,top],[x,h]],outer?'#6990ac':'#47617b',1);
    }
    c.setLineDash([]);
    // The whole gravel strip loses grip, even opposite the excavator.
    for(const zone of g.works||[]){
      if(zone.end<=g.dist||zone.start>end)continue;
      const y=Y(Math.min(end,zone.end)),height=Y(Math.max(g.dist,zone.start))-y;
      c.save();c.beginPath();c.rect(pad,y,w-2*pad,height);c.clip();
      c.fillStyle='#a45b1e77';c.fillRect(pad,y,w-2*pad,height);
      for(let x=pad-height;x<w-pad;x+=7*unit)
        stroke(c,[[x,y+height],[x+height,y]],'#ffa4539e',2*unit);
      c.restore();
    }
    for(const p of g.holes||[]){
      if(!ahead(p.z))continue;
      const x=X(p.x),y=Y(p.z),r=4*unit;
      c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();
      c.fillStyle=ink;c.fill();c.strokeStyle='#ffafdd';c.lineWidth=1.6*unit;c.stroke();
    }
    for(let i=1;i<g.lights?.length;i++){
      if(!g.lights[i]||!ahead(g.lights[i].z))continue;
      const light=signalState(g,i),y=Y(light.z);
      const color={red:'#ff5463',amber:'#ffbf48',green:'#4ef7ae'}[light.color];
      stroke(c,[[pad,y],[w-pad,y]],color,2*unit);
      for(const x of [pad,w-pad])circle(c,x,y,2.6*unit,color,ink,1);
    }
    if(end===g.route.length){
      const y=Y(end),sq=3*unit;
      stroke(c,[[pad,y],[w-pad,y]],ink,sq);
      c.setLineDash([sq,sq]);stroke(c,[[pad,y],[w-pad,y]],paper,sq);c.setLineDash([]);
    }
    function vehicle(t,rival,hazard=false){
      if(!ahead(t.z)||t.finishTime)return;
      const x=Math.max(pad*.75,Math.min(w-pad*.75,X(t.x))),y=Y(t.z);
      const color=rival?(t.colour||'#52e8ff'):hazard||t.speed<4?'#ff5463':'#ffbf48';
      if(t.type==='person'){
        circle(c,x,y,3*unit,ink,color,1.7*unit);return;
      }
      if(['swiggy','zomato','zepto','blinkit','bike','cycle','scooter','ebike'].includes(t.type)){
        circle(c,x,y,2.3*unit,color,ink,1);return;
      }
      const bus=['bus','school','truck'].includes(t.type),u=(bus?6.6:t.type==='auto'?4.5:5.5)*unit,v=(bus?10:7)*unit;
      c.beginPath();c.roundRect(x-u/2,y-v/2,u,v,1.6*unit);
      c.fillStyle=color;c.fill();c.lineWidth=1;c.strokeStyle=ink;c.stroke();
    }
    for(const t of g.traffic||[])vehicle(t,false);
    for(const t of g.streetUsers||[])vehicle(t,false,true);
    if(g.rival&&!g.rival.hidden&&!g.rival.finishTime)vehicle(g.rival,true);
    for(const o of g.extraRivals||[])if(!o.hidden&&!o.finishTime)vehicle(o,true);
    c.translate(X(g.x),base);c.scale(unit,unit);
    c.beginPath();c.moveTo(0,-6);c.lineTo(-5,5);c.lineTo(0,3);c.lineTo(5,5);c.closePath();
    c.strokeStyle=ink;c.lineWidth=2;c.stroke();c.fillStyle=paper;c.fill();
    c.restore();
  };
  window.drawRouteMap=function drawRouteMap(canvas,route,fraction=0,mini=false,focusedStop=-1,peers=[]){
    if(!canvas||!route?.points?.length)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(w<4||h<4)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const idx=typeof focusedStop==='string'?route.stops.indexOf(focusedStop):focusedStop;
    const focus=Number.isInteger(idx)&&idx>=0&&idx<route.points.length?idx:-1;
    let data=layers.get(canvas);
    if(!data||data.w!==w||data.h!==h||data.dpr!==dpr||data.route!==route.points||data.mini!==mini||data.focus!==focus||data.font!==document.fonts?.status){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      data=build(canvas,route,w,h,dpr,mini,focus);layers.set(canvas,data);
    }
    const c=canvas.getContext('2d'),{line}=data;
    c.save();c.resetTransform();c.drawImage(data.off,0,0);c.scale(dpr,dpr);
    const t=Math.max(0,Math.min(1,Number(fraction)||0)),marks=route.at;
    if(mini||t>0||canvas.dataset.live==='true'){
      let i=0;while(i<marks.length-2&&marks[i+1]<=t)i++;
      const s=(i+(t-marks[i])/(marks[i+1]-marks[i]))*data.steps;
      const k=Math.min(line.length-2,Math.floor(s)),u=s-k;
      const [x,y]=line[k],[dx,dy]=[line[k+1][0]-x,line[k+1][1]-y];
      const pos=[x+dx*u,y+dy*u];
      c.lineCap='round'; c.lineJoin='round';
      if(t>0)stroke(c,[...line.slice(0,k+1),pos],'#47b7d9',mini?2.6:3.6);
      for(const [peerIndex,peer] of peers.entries()){
        const at=Math.max(0,Math.min(1,peer.fraction||0));
        let j=0;while(j<marks.length-2&&marks[j+1]<=at)j++;
        const q=(j+(at-marks[j])/(marks[j+1]-marks[j]))*data.steps;
        const n=Math.min(line.length-2,Math.floor(q)),v=q-n;
        const px=line[n][0]+(line[n+1][0]-line[n][0])*v+(peerIndex-(peers.length-1)/2)*(mini?5:9),py=line[n][1]+(line[n+1][1]-line[n][1])*v+(mini?5:8);
        circle(c,px,py,mini?4.6:7.0,peer.colour,'#071218',1.5);
        if(!mini){c.font='700 10px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#0a1420';c.fillText(peer.label,px,py)}
      }
      c.translate(...pos);c.rotate(Math.atan2(dy,dx));const r=mini?(w<150?6.2:7.6):8.5;
      circle(c,0,0,r*1.4,'#40a9ff4a','#7be9ff99',1);
      c.beginPath();c.moveTo(1.35*r,0);c.lineTo(-.85*r,-.84*r);c.lineTo(-.45*r,0);c.lineTo(-.85*r,.84*r);c.closePath();
      c.lineWidth=2.2;c.strokeStyle=ink;c.stroke();c.fillStyle=paper;c.fill();
    }
    c.restore();
  };
})();
