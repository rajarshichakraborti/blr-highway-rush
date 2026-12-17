'use strict';
// Independent street graph in metres. These small, playable districts are
// fictional compressions of each city, never geographic navigation data.
const roam58=(()=>{
 const places=[
  {city:'Bengaluru',name:'Cooke Town',id:'cooke',stops:['Bakery lane','Hutchins Road','Frazer Town','Wheeler Road','Ulsoor Lake','Market cross'],x:[-254,-116,0,108,262],z:[-216,-92,0,117,218],cut:1},
  {city:'Kolkata',name:'Salt Lake',id:'kol-saltlake',stops:['Broadway','Sector V','City Centre','Stadium gate','Karunamoyee','Central Park'],x:[-246,-111,0,138,249],z:[-259,-129,0,122,245],cut:2},
  {city:'Delhi',name:'South Delhi',id:'outer-del',stops:['Munirka','Hauz Khas','Panchsheel','Nehru Place','JNU Road','Outer Ring Road'],x:[-325,-145,0,155,321],z:[-198,-98,0,99,219],cut:3},
  {city:'Mumbai',name:'Bandra',id:'kol-saltlake',stops:['Carter Road','Bandra Fort','Hill Road','Linking Road','Bandstand','Pali Hill'],x:[-311,-167,0,95,223],z:[-208,-98,0,141,252],cut:0},
  {city:'Hyderabad',name:'Jubilee Hills',id:'outer-del',stops:['KBR Park','Film Nagar','Jubilee Check Post','Road No. 36','Durgam Cheruvu','Madhapur'],x:[-286,-101,0,133,290],z:[-250,-148,0,93,199],cut:2},
  {city:'Chennai',name:'Mylapore',id:'cooke',stops:['Luz Corner','Marina Beach','Santhome','Temple tank','Foreshore Estate','Music Academy'],x:[-218,-124,0,101,251],z:[-311,-152,0,110,289],cut:3},
  {city:'Pune',name:'Shivajinagar',id:'cooke',stops:['FC Road','JM Road','Model Colony','Deccan Gymkhana','University Road','Pataleshwar'],x:[-272,-152,0,156,251],z:[-222,-124,0,156,260],cut:1}
 ];
 const PI=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const slot='district58';
 let pending=null,choice=0;
 const neighbours=[
   ['Indiranagar','ಇಂದಿರಾನಗರ','100 Feet Road','CMH Road','HAL Stage II','Chinmaya Mission','Domlur','12th Main'],
   ['New Town','নিউ টাউন','Eco Park','Biswa Bangla Gate','Axis Mall','Nazrul Tirtha','City Square','Rabindra Tirtha'],
   ['Connaught Place','कनॉट प्लेस','Janpath','Central Park','Baba Kharak Singh Marg','Minto Road','Regal','Barakhamba Road'],
   ['Worli','वरळी','Sea Face','Love Grove','Fisheries Lane','Century Bazaar','Nehru Centre','Worli Fort'],
   ['HITEC City','హైటెక్ సిటీ','Cyber Towers','Shilparamam','Mindspace','Kondapur Road','Cyber Gateway','Raidurg'],
   ['Adyar','அடையாறு','Besant Nagar','Gandhi Nagar','Thiru Vi Ka Bridge','Indira Nagar','LB Road','Elliot’s Beach'],
   ['Koregaon Park','कोरेगाव पार्क','North Main Road','Lane 5','Bund Garden','South Main Road','Boat Club','German Bakery']
 ];
 const span=42;
 function create(i,zone=0){
  const base=places[i],other=neighbours[i];
  const p=zone?{...base,name:other[0],stops:other.slice(2),x:base.x.map(x=>-x).reverse(),
    z:base.z.map(z=>-z).reverse(),cut:(base.cut+1)%4}:base;
  const x=p.x,z=p.z,roads=[],nodes=[],crossings=[];
  // A narrower continuous shortcut crosses the middle three blocks.
  const cut=(z[p.cut]+z[p.cut+1])/2;
  // In the second district a frontage road crosses the full width. Its
  // junctions are part of the solver but unavailable to large AI vehicles.
  const service=zone?(p.cut===0?(z[3]+z[4])/2:(z[0]+z[1])/2):null;
  const flyIndex=p.cut===2?3:2;
  const fly=z[flyIndex]+(z[flyIndex+1]-z[flyIndex])*.64;
  const rows=[...z,cut,...(zone?[service]:[])].sort((a,b)=>a-b);
  const at=(a,b)=>nodes.find(t=>t.x===a&&t.z===b);
  function link(a,b,width){
    if(!a||!b)return;
    const length=dist(a,b);
    a.edges.push([b,length]);b.edges.push([a,length]);
    roads.push({a,b,width,length,h:a.z===b.z})
  }
  for(const v of rows)for(const u of x){
    if(v===cut&&(u===x[0]||u===x[4]))continue;
    const n={x:u,z:v,edges:[]};nodes.push(n);crossings.push(n);
    const left=x.indexOf(u)-1,up=rows.indexOf(v)-1;
    link(at(x[left],v),n,v===service?4:v===cut?4.5:v===0?10:8);
    link(at(u,rows[up])||(rows[up]===cut?at(u,rows[up-1]):null),n,u===0?10:8)
  }
  const stop=(name,u,v,type='visit')=>({name,x:x[u]-9,z:z[v]+25,type,node:at(x[u],z[v])});
  const stops=[stop(['Filter coffee','Chai & rolls','Paratha stop','Vada pav stall','Irani chai','Tiffin house','Misal corner'][i],2,2,'cafe'),stop('Petrol pump',1,1,'pump'),
   stop('Workshop',3,3,'work'),...[[1,3],[4,1],[0,2],[3,0],[4,3],[1,0]].map(([u,v],j)=>stop(p.stops[j],u,v))];
  // The connector has no AI traffic. Crossing the covered midpoint streams
  // the adjacent district while preserving lane, speed and heading.
  const node=at(0,zone?z[4]:z[0]),sign=zone?1:-1;
  const exit={x:0,z:node.z+sign*span,name:zone?base.name:other[0],node,sign};
  const gateRoad={a:zone?node:exit,b:zone?exit:node,width:10,length:span,h:false};
  return {p,i,roads,nodes,crossings,stops,cut,service,fly,zone,exit,link:gateRoad,localName:zone?other[1]:titles[i],x:-3,z:78,a:0,km:0,reverse:false,seen:[],bays:Array(9).fill(0),precision:false,goal:0,fleet:[],stamp:-1,hold:0}
 }
 function onRoad(s,x,z){
   if(Math.abs(x)<9.4&&z>=s.link.a.z-4&&z<=s.link.b.z+4)return true;
   for(const r of s.roads){
     const h=r.width-.6;
     if(x>=r.a.x-h&&x<=r.b.x+h&&z>=r.a.z-h&&z<=r.b.z+h)return true
   }
   return s.stops.some(p=>Math.abs(p.x-x)<4.8&&Math.abs(p.z-z)<12)
 }
 // Recalculate a path from either end of the nearest road rather than
 // prescribing turns. Miss a junction and the next one becomes usable.
 const destination=s=>s.travelling?s.exit:s.stops[s.goal];
 function guide(s){
   const dest=destination(s),apron={x:dest.node.x,z:dest.z};let nearest,score=Infinity;
   for(const r of s.roads){
    const d=Math.hypot(s.x-clamp(s.x,r.a.x,r.b.x),s.z-clamp(s.z,r.a.z,r.b.z));
    if(d<score){score=d;nearest=r}
   }
   if(s.travelling&&Math.abs(s.x)<10&&s.exit.sign*(s.z-s.exit.node.z)>=0)return [s,dest];
   if(!nearest.h&&nearest.a.x===dest.node.x&&dest.z>=nearest.a.z&&dest.z<=nearest.b.z)return [s,...(dist(s,dest)<13?[]:[apron]),dest];
   const open=new Set(s.nodes),cost=new Map(),parent=new Map();
   for(const n of [nearest.a,nearest.b])cost.set(n,dist(s,n));
   while(open.size){
    let n,low=Infinity;
    for(const v of open)if(cost.get(v)<low){n=v;low=cost.get(v)}
    if(!n)break;
    open.delete(n);
    for(const [v,d] of n.edges)if(open.has(v)&&low+d<(cost.get(v)??Infinity)){cost.set(v,low+d);parent.set(v,n)}
   }
   let n=dest.node;
   for(const [v] of n.edges)if(v.x===n.x&&v.z>dest.z&&cost.get(v)+dist(v,dest)<cost.get(n)+dist(n,dest))n=v;
   const path=[apron,dest];while(n){path.unshift(n);n=parent.get(n)}
   return [s,...path]
 }
 function load(i,zone,data=storage.get(slot,{})||{}){
   zone=zone??(data.active?.[i]===1?1:0);
   const s=create(i,zone),d=data[i+zone*places.length];
   if(Array.isArray(d?.seen))s.seen=[...new Set(d.seen.filter(k=>Number.isInteger(k)&&s.stops[k]))];
   if(Array.isArray(d?.bays))s.bays=s.bays.map((_,j)=>Number.isInteger(d.bays[j])?clamp(d.bays[j],0,3):0);
   s.precision=d?.precision===true;
   if(Number.isFinite(d?.km)&&d.km>0)s.km=d.km;
   if(Number.isInteger(d?.goal)&&s.stops[d.goal])s.goal=d.goal;
   if([d?.x,d?.z,d?.a].every(Number.isFinite)&&onRoad(s,d.x,d.z))Object.assign(s,{x:d.x,z:d.z,a:wrap(d.a)});
   return s
 }
 function save(g){
  const s=g.roam,data=storage.get(slot,{})||{};
  data.active={...data.active,[s.i]:s.zone};
  data[s.i+s.zone*places.length]={x:s.x,z:s.z,a:s.a,goal:s.goal,km:s.km,seen:s.seen,bays:s.bays,precision:s.precision};
  storage.set(slot,data)
 }
 // The street plan and buttons share a single coordinate transform. Use a
 // real button for every stop so that touch and keyboard give the same route.
 const titles=['ಕುಕ್ ಟೌನ್','সল্ট লেক','दक्षिण दिल्ली','वांद्रे','జూబ్లీ హిల్స్','மயிலாப்பூர்','शिवाजीनगर'];
 let planned=-1,selectedZone;
 const lengthOf=path=>path.slice(1).reduce((n,p,i)=>n+dist(path[i],p),0);
 function summary(city,data){
   const i=places.findIndex(p=>p.city===city);
   if(i<0)return;
   const s=load(i,undefined,data);
   return {city:s.p.city,name:s.p.name,index:i,goal:s.stops[s.goal].name,seen:s.seen.length,canResume:s.km>.005}
 }
 // Derive stamps from validated visits and stars from the best parking
 // attempts. Revisiting a stop can improve a score but never duplicates it.
 function passport(){
   const data=storage.get(slot,{})||{};
   return places.map(({city},i)=>{
     const districts=[0,1].map(zone=>{
       const s=load(i,zone,data);
       return {name:s.p.name,zone,visited:s.seen.length,stamped:s.seen.length===s.stops.length,
         stars:s.bays.reduce((n,v)=>n+v,0),next:s.stops.findIndex((_,j)=>!s.seen.includes(j))}
     });
     const [a,b]=districts;
     return {...summary(city,data),districts,visited:a.visited+b.visited,total:18,stars:a.stars+b.stars,
       stamps:districts.filter(d=>d.stamped).length}
   })
 }
 function passportPanel(){
   const book=passport(),sum=key=>book.reduce((count,city)=>count+city[key],0);
   return '<details class="passport80"><summary>District passport · '+sum('stamps')+'/14 stamps</summary>'+
     '<p>Visit all nine stops to earn a district stamp. Pick a neighbourhood to find its next stop.</p>'+
     '<p>'+sum('visited')+'/126 stops · '+sum('stars')+'/378 parking stars</p>'+
     book.map(p=>'<div><strong>'+p.city+'</strong>'+p.districts.map(d=>
       '<button data-cmd="stamp80-'+p.index+'-'+d.zone+'" data-stamped="'+d.stamped+'">'+d.name+
       '<small>'+(d.stamped?'✓ Stamped':d.visited+'/9 stops')+' · '+d.stars+' ★</small></button>').join('')+'</div>').join('')+'</details>'
 }
 function resumeCity(city){
   const info=summary(city);
   if(!info||mode!=='home')return false;
   choice=info.index;selectedZone=undefined;planned=-1;launch(false);return true
 }
 function projection(s,large){
   const w=large?768:286,h=large?502:244;
   const scale=Math.min(w/(s.p.x[4]-s.p.x[0]+100),h/(s.p.z[4]-s.p.z[0]+105));
   const cx=w*.5-(s.p.x[0]+s.p.x[4]-9)*.5*scale,cy=h*.5-(s.p.z[0]+s.p.z[4]+(s.zone?16:0))*.5*scale;
   return {w,h,cx,cy,scale}
 }
 function plot(s,atHome){
   const {w,h,cx,cy,scale}=projection(s,true);
   const visited=s.seen,tag=atHome?'preview61-':'stop58-';
   return '<div class="plan61"><canvas id="big58" width="'+w+'" height="'+h+'" aria-label="District roads and selected route"></canvas>'+
     '<span class="north61" aria-hidden="true">↑ N</span>'+
     s.stops.map((d,j)=>'<button type="button" class="marker61" data-cmd="'+tag+j+'" aria-pressed="'+(s.goal===j)+'" data-seen="'+visited.includes(j)+'" aria-label="'+(j+1)+' · '+d.name+(visited.includes(j)?' · Visited':'')+'" title="'+d.name+'" style="left:'+100*(cx+d.x*scale)/w+'%;top:'+100*(cy+d.z*scale)/h+'%">'+(j+1)+'</button>').join('')+'</div>'
 }
 function preview(s){
   const d=s.stops[s.goal],m=Math.ceil(lengthOf(guide(s)));
   return '<div class="next61" role="status"><span><small>'+(s.seen.includes(s.goal)?'Visited':d.type==='pump'||d.type==='work'?'Repair stop':'Next stop')+'</small><b>'+(s.goal+1)+' · '+d.name+'</b></span><strong>'+m+' m</strong></div>'
 }
 function parkingControl(s){
   return '<button class="park79" data-cmd="park79" aria-pressed="'+s.precision+'">Precision parking · '+(s.precision?'On':'Off')+' · '+s.bays.reduce((n,v)=>n+v,0)+'/27 ★</button>'+
    (s.precision?'<p class="note">Line up inside the bay in either direction and stop for one second. A straight, centred finish earns three stars.</p>':'')
 }
 function open(city,j=-1,zone){
   const idx=places.findIndex(p=>p.city.toLowerCase()===String(city||routes[ri].city).toLowerCase());
   choice=idx<0?0:idx;const s=load(choice,zone);selectedZone=s.zone;panel='roam58';
   planned=j>=0&&s.stops[j]?j:s.goal;s.goal=planned;
   const progress=s.seen.length;
   sheet('Free roam','<section class="district58 picker61"><div class="pick58">'+places.map((p,i)=>'<button data-cmd="district'+i+'" aria-pressed="'+(choice===i)+'">'+p.city+'</button>').join('')+'</div>'+
     '<div class="header61"><div><h4>'+s.p.name+'</h4><span>'+s.localName+'</span></div><b>'+progress+'/9 visited</b></div>'+
     '<button class="swap77" data-cmd="zone77">Switch to '+s.exit.name+' ↔</button>'+
     '<div class="grid61"><div>'+plot(s,true)+'</div><div class="tools61">'+preview(s)+
     '<p>Pick a pin. Follow the blue arrows and park inside the green '+(s.precision?'bay':'ring')+'.</p>'+parkingControl(s)+
     btn('explore58',s.km>0?'Continue exploring':'Start exploring',true)+
     (s.km>0?btn('reset58','Start at the central junction'):'')+
     '<small>'+cars[ci].name+' · '+s.km.toFixed(1)+' km · Solo</small></div></div>'+
     passportPanel()+'<p class="note">These streets are fictional. Stop at the pump or workshop for repairs. To reverse, slow below 7 km/h and tap R or press U.</p></section>');
   mapCanvas($('#big58'),s,true);
   if(j>=0)$('#modal [data-cmd="preview61-'+s.goal+'"]')?.focus?.({preventScroll:true})
 }
 function launch(fresh){
   const s=load(choice,selectedZone);if(fresh)Object.assign(s,{x:-3,z:78,a:0});
   if(s.stops[planned])s.goal=planned;planned=-1;
   if(typeof career!=='undefined')career.setBrowse(false);
   if(prefs.job)clearJob();
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo'});
   dismiss();welcome.garage();showRoute(routes.findIndex(r=>r.id===s.p.id));
   pending=s;try{start()}finally{pending=null}
 }
 function bind(g){
   const s=pending,nav=$('#roamNav');
   if(nav)nav.hidden=!s;
   $('#race')?.classList?.toggle('roaming',!!s);
   if(!s)return;
   g.roam=s;g.x=0;g.quickStart=true;g.wait=.72;
   g.mission=null;g.route.name=s.p.name;g.route.city=s.p.city;
   populate(s)
 }
 function populate(s){
   const n=prefs.density==='empty'?0:prefs.density==='light'?6:prefs.density==='jam'?24:14;
   const types=['cab','auto','creta','bike','bus','van','thar','swiggy'];
   for(let i=0;i<n;i++){
    const r=s.roads[(i*7+4)%s.roads.length];if(r.width<5)continue;
    s.fleet.push({r,t:.25+.46*(i%4)/4,dir:i%2?1:-1,v:6+i%6,speed:6+i%6,type:types[(i+s.i)%types.length],slot:i})
   }
   fleet(s,0);s.path=guide(s)
 }
 function transfer(g){
   const s=g.roam,{exit}=s;
   const over=exit.sign*(s.z-exit.z);
   if(over<0||Math.abs(s.x)>9.4)return false;
   // Saving either neighbourhood reopens it on the approach side of its gate.
   s.z=exit.z-exit.sign*4;save(g);
   const next=load(s.i,1-s.zone);
   Object.assign(next,{x:s.x,z:next.exit.z+exit.sign*(Math.max(.05,over)),a:s.a,reverse:s.reverse,precision:s.precision});
   g.roam=next;g.route.name=next.p.name;populate(next);save(g);
   if(typeof $==='function')$('#trackName').textContent=next.p.name;
   if(typeof message==='function')message(next.p.name+' · '+next.p.city,'bonus',2);
   return true
 }
 function leave(g){save(g);$('#roamNav').hidden=true;$('#race').classList.remove('roaming')}
 function paused(g){
   const s=g.roam;panel='pause';
   sheet('Free roam',framePace.summary(g)+'<section class="district58"><p>'+s.p.name+' · '+s.km.toFixed(1)+' km · '+s.seen.length+'/9 visited</p>'+
    btn('resume','Continue',true)+btn('map','Choose a stop')+btn('turn58','Turn car around')+(typeof india100!=='undefined'?btn('india100','India After Hours · '+india100.status()):'')+btn('settings','Drive settings')+btn('home45','Save and return home')+'</section>')
 }
 function choose(g){
   const s=g.roam;panel='choose58';
   sheet('Choose a stop','<section class="district58">'+plot(s,false)+parkingControl(s)+
    '<p class="note">Violet marks show the underpass.'+(s.zone?' Use the green service road to skip traffic.':'')+'</p>'+
    btn('cross77','Drive to '+s.exit.name+' · '+Math.ceil(lengthOf(guide({...s,travelling:true})))+' m')+'<div class="dest58">'+s.stops.map((d,j)=>
    '<button data-cmd="stop58-'+j+'" aria-pressed="'+(s.goal===j)+'">' +(j+1)+' · '+d.name+'<small>'+(s.bays[j]?'★'.repeat(s.bays[j])+' · ':s.seen.includes(j)?'Visited · ':'')+Math.ceil(lengthOf(guide({...s,travelling:false,goal:j})))+' m away</small></button>').join('')+'</div>'+btn('resume','Continue')+'</section>');
   mapCanvas($('#big58'),s,true)
 }
 function action(a){
   if(a==='roam58'&&mode==='home'){open();return true}
   if(a==='continue61'&&mode==='home'){
     const info=summary(routes[ri].city);
     if(info?.canResume){choice=info.index;selectedZone=undefined;planned=-1;launch(false)}else open();
     return true
   }
   if(panel==='roam58'&&mode==='home'){
    if(/^stamp80-[0-6]-[01]$/.test(a)){
      const i=+a.at(-3),zone=+a.at(-1),s=load(i,zone);
      open(s.p.city,s.stops.findIndex((_,j)=>!s.seen.includes(j)),zone);return true
    }
    if(a==='park79'){
      const s=load(choice,selectedZone);s.precision=!s.precision;save({roam:s});open(s.p.city,planned,s.zone);return true
    }
    if(a==='zone77'){open(places[choice].city,-1,1-selectedZone);return true}
    if(/^preview61-[0-8]$/.test(a)){open(places[choice].city,+a.at(-1),selectedZone);return true}
    if(/^district[0-6]$/.test(a)){open(places[+a.at(-1)].city);return true}
    if(['explore58','reset58'].includes(a)){launch(a==='reset58');return true}
    if(a==='close'){dismiss();welcome.show(true);return true}
   }
   if(!g?.roam)return false;
   const s=g.roam;
   if(a==='map'){if(mode==='drive'||mode==='count')pause();choose(g);return true}
   if(a==='turn58'&&mode==='paused'){s.a=wrap(s.a+PI);s.reverse=false;g.v=0;g.steer=0;resume();return true}
   if(a==='reverse58'){
    if(g.v>7)message('Slow below 7 km/h','bonus',1.1);
    else {g.v=0;s.reverse=!s.reverse;message(s.reverse?'Reverse · hold accelerator':'Drive','bonus',1)}
    return true
   }
   if(panel==='choose58'&&a==='park79'){
    s.precision=!s.precision;s.hold=0;s.docked=-1;s.stamp=-1;save(g);choose(g);return true
   }
   if(panel==='choose58'&&a==='cross77'){
    s.travelling=true;s.path=guide(s);s.stamp=-1;resume();return true
   }
   if(panel==='choose58'&&/^stop58-[0-8]$/.test(a)){
    s.travelling=false;s.goal=+a.at(-1);s.docked=-1;s.hold=0;s.path=guide(s);s.stamp=-1;save(g);resume();return true
   }
   return false
 }
 // Follow the left lane into a tangent quarter-circle through a junction.
 // All offsets and arc lengths are in metres. Carry extra travel over the seam.
 const lane=3.35;
 function courseAhead(s,t){
   const {r,dir}=t,node=dir>0?r.b:r.a;
   const exits=s.roads.filter(k=>k!==r&&k.width>=6&&(k.a===node||k.b===node));
   const next=exits[((t.slot||0)+(t.turn||0)+1)%exits.length];
   const out=next.a===node?1:-1;
   const bend=next.h===r.h?0:(r.h?1:-1)*dir*out;
   const approach=bend?(t.type==='bus'?12:10):0;
   const radius=approach+bend*lane;
   const ax=r.h?dir:0,az=r.h?0:dir;
   return {next,out,bend,approach,radius,length:radius*PI/2,
     x:node.x-ax*approach+az*lane,z:node.z-az*approach-ax*lane,
     heading:Math.atan2(ax,-az),limit:bend?Math.sqrt(radius*3.5):t.speed}
 }
 function cruise(s,t,ds){
   const c=t.corner||(t.corner=courseAhead(s,t));
   const remaining=t.r.length*(t.dir>0?1-t.t:t.t)-c.approach;
   const arc=ds-remaining;
   if(arc>=c.length){
    t.turn=(t.turn||0)+1;t.r=c.next;t.dir=c.out;t.corner=null;
    const part=(c.approach+arc-c.length)/t.r.length;
    t.t=t.dir>0?part:1-part
   }else{
    t.t+=ds*t.dir/t.r.length;
    if(arc>=0){
     const signed=c.radius*c.bend;
     t.heading=c.heading+arc/signed;
     t.x=c.x+signed*(Math.cos(c.heading)-Math.cos(t.heading));
     t.z=c.z+signed*(Math.sin(c.heading)-Math.sin(t.heading));
     return
    }
   }
   const {r,dir}=t;
   t.x=r.a.x+(r.h?r.length*t.t:dir*lane);
   t.z=r.a.z+(r.h?-dir*lane:r.length*t.t);
   t.heading=r.h?PI*.5*dir:dir<0?0:PI
 }
 function fleet(s,dt){
   let contact=null;
   for(const t of s.fleet)if(!t.corner)cruise(s,t,0);
   for(const t of s.fleet){
     const c=t.corner,r=t.r.length*(t.dir>0?1-t.t:t.t)-c.approach;
     const gap=t.type==='bus'?6.8:4.9;
     let target=Math.min(t.speed,Math.sqrt(c.limit*c.limit+8*Math.max(0,r)));
     // Only yield to a car ahead in this lane. A car parked beside the road
     // or already behind must never stop an entire block of traffic.
     const dx=s.x-t.x,dz=s.z-t.z,ax=Math.sin(t.heading),az=-Math.cos(t.heading);
     const ahead=dx*ax+dz*az;
     if(ahead>0&&ahead<24&&Math.abs(dx*az-dz*ax)<2.25)
       target=Math.min(target,Math.sqrt(10*Math.max(0,ahead-gap)));
     for(const u of s.fleet){
       if(t===u||u.r!==t.r||u.dir!==t.dir)continue;
       const d=(u.t-t.t)*t.dir*t.r.length;
       if(d>0&&d<27)target=Math.min(target,Math.sqrt(u.v*u.v+9*Math.max(0,d-gap-(u.type==='bus'?2.3:0))))
     }
     t.brake=target<t.v-.12||target<.5;
     t.v+=clamp(target-t.v,-6*dt,2.5*dt);
     const signal=c.bend&&(r<19)?c.bend:0;
     if(signal!==t.blink){
       t.blink=signal;t.autoMove=signal?{from:0,to:signal}:null
     }
   }
   for(const t of s.fleet){
     cruise(s,t,t.v*dt);
     if(dist(t,s)<(t.type==='bus'?4.5:2.7))contact=t
   }
   return contact
 }
 function advance(s,speed,steer,dt,wheel=2.72,grip=1,assist=false){
   const v=(s.reverse?-1:1)*speed/3.6;
   const rack=(.63+.07*clamp(1-speed/24,0,1))/(1+speed*speed*(assist?.00057:.00044));
   const turn=clamp(v*Math.tan(steer*rack)/wheel,-1.94*grip,1.94*grip);
   const prev=s.a;
   s.a=wrap(s.a+turn*dt);
   const snap=wrap(Math.round(s.a/(PI/2))*PI/2-s.a);
   if(assist&&Math.abs(steer)<.12&&Math.abs(snap)<.32&&speed>4)
    s.a=wrap(s.a+snap*(1-Math.exp(-dt*5.6)));
   const mid=prev+wrap(s.a-prev)*.5;
   let dx=Math.sin(mid)*v*dt,dz=-Math.cos(mid)*v*dt;
   s.scrape=false;
   if(!onRoad(s,s.x+dx,s.z+dz)){
    // A shallow scrape takes away the outward velocity only. A square
    // impact still stops and damages the vehicle, requiring reverse.
    const alongX=Math.abs(dx)>Math.abs(dz);
    if(Math.abs(snap)>(assist?.64:.46))return false;
    if(alongX)dz=0;else dx=0;
    if(!onRoad(s,s.x+dx,s.z+dz))return false;
    s.a=wrap(s.a+snap*(1-Math.exp(-dt*12)));
    s.scrape=true
   }
   s.x+=dx;s.z+=dz;s.km+=Math.hypot(dx,dz)*.001;return true
 }
 // Align with the north-south parking apron. Facing either way is legal.
 function parking(s,v){
   const d=s.stops[s.goal],dx=Math.abs(s.x-d.x),dz=Math.abs(s.z-d.z);
   const angle=Math.asin(Math.abs(Math.sin(s.a)))*180/PI;
   if(dx>1.1||dz>1.85)return {stars:0,label:'Centre in bay'};
   if(angle>15)return {stars:0,label:'Straighten up'};
   if(v>1)return {stars:0,label:'Brake to stop'};
   const stars=dx<.4&&dz<.65&&angle<5?3:dx<.8&&dz<1.25&&angle<10?2:1;
   return {stars,label:'Hold · '+Math.min(100,Math.floor(s.hold*100))+'%'}
 }
 function roadType(s){
   if(Math.abs(s.z-s.fly)<8)return 'Underpass';
   if(s.service!==null&&Math.abs(s.z-s.service)<4)return 'Service road';
   if(Math.abs(s.z-s.cut)<4.5&&s.x>=s.p.x[1]&&s.x<=s.p.x[3])return 'Shortcut';
   return 'Free roam'
 }
 function step(g,dt,input,entry){
   const s=g.roam;
   if(!g.counted&&g.v>0){g.counted=true;activity.send('plays',g.car.id)}
   const rate=Math.abs(input)<.04?18:input*g.steer<0?16:14-5*clamp(g.v/90,0,1);
   g.steer+=(input-g.steer)*(1-Math.exp(-dt*rate));
   g.v=Math.min(g.v,s.reverse?24:g.boost?137:102);
   g.longG=clamp((g.v-entry)/dt/35,-1,1);g.peak=Math.max(g.v,g.peak);
   const ok=advance(s,g.v,g.steer,dt,g.chassis?.wheelbase,(prefs.rain?.84:1)*collisionDamage.grip(g),g.assist);
   if(s.scrape){g.v*=Math.exp(-dt*.82);g.bump=Math.max(g.bump||0,.14)}
   if(transfer(g))return false;
   const hit=fleet(s,dt);
   if((!ok||hit)&&!g.inv&&g.v>10){
    const loss=g.v*.7;
    collisionDamage.add(g,{zone:s.reverse?'rear':'front',loss,mass:hit?1650:4200});
    if(hit)collisionDamage.vehicle(hit,'rear',loss,0,1700);
    impact(.26)
   }
   if(!ok){g.v=0;if(!s.blocked){message('Kerb · tap '+(s.reverse?'D':'R')+' to pull away','bonus',1.3);s.blocked=true}}
   else if(g.v>4)s.blocked=false;
   g.dist=(g.dist+g.v*dt/3.6)%Math.max(200,g.route.length-45);
   g.yaw=0;g.vx=0;g.bump=Math.max(0,(g.bump||0)-dt*2);
   const j=s.stops.findIndex(d=>dist(s,d)<6.7);
   const mark=s.precision&&!s.travelling&&j===s.goal?parking(s,g.v):null;
   if(j<0||g.v>=4||mark&&!mark.stars){s.hold=0;s.docked=-1}
   else if(j!==s.docked&&(s.hold+=dt)>=(mark?1:.55)){
    s.docked=j;const d=s.stops[j];
    const newVisit=!s.seen.includes(j);
    if(newVisit)s.seen.push(j);
    if(['work','pump'].includes(d.type))collisionDamage.repair(g);
    g.charge=1;
    const title=newVisit&&s.seen.length===9?s.p.name+' · Stamp earned':d.type==='pump'||d.type==='work'?'Repair complete':d.name+' · '+s.seen.length+'/9';
    if(mark)s.bays[j]=Math.max(s.bays[j],mark.stars);
    const tour=typeof india100!=='undefined'?india100.visit(s,j):'';
    message((tour||title)+(mark?' · '+'★'.repeat(mark.stars):''),'bonus',2.4);
    if(j===s.goal){
      let best=Infinity,next=-1;
      for(let k=0;k<s.stops.length;k++){
       if(s.seen.includes(k))continue;
       const remaining=lengthOf(guide({...s,travelling:false,goal:k}));
       if(remaining<best){next=k;best=remaining}
      }
      s.goal=next<0?(j+1)%9:next;
      s.stamp=-1;s.path=guide(s)
    }
    save(g)
   }
   if(g.time-s.savedAt>=12||s.savedAt==null){s.savedAt=g.time;save(g)}
   return false
 }
 function local(g){
   return {pos:(z,x=0,y=0)=>({x,y,z:g.dist-z,slope:0,yaw:0,elev:0}),dir:g.roam.a,slope:0}
 }
 // Report the next manoeuvre rather than the bearing of the final destination.
 // Distances include the last approach to the bay, even on the shortcut.
 function turn(s,path){
   const goal=destination(s),total=Math.ceil(lengthOf(path));
   if(dist(s,goal)<6.7)return {label:s.travelling?'↑ Continue':'Park here',metres:0,total};
   const link=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
   const side=t=>Math.abs(t)>2.35?'↶ U-turn':t>0?'↱ Right':'↰ Left';
   let last=s.a,along=0;
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],d=dist(a,b);
    if(d<.001)continue;
    if(i===1&&d<5&&i+1<path.length){along+=d;continue}
    const heading=link(a,b),delta=wrap(heading-last);
    if(Math.abs(delta)>.92&&(along>0||d>7)){
      const metres=along<9?0:Math.round(along);
      return {label:side(delta),metres,total}
    }
    along+=d;last=heading
   }
   return {label:'↑ Ahead',metres:total,total}
 }
 function mapCanvas(el,s,large,path=guide(s)){
   if(!el)return;
   const {w,h,cx,cy,scale}=projection(s,large);
   if(el.width!==w||el.height!==h){el.width=w;el.height=h}
   const c=el.getContext('2d');
   c.save();c.fillStyle='#091925';c.fillRect(0,0,w,h);c.translate(cx,cy);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
   function line(points,color,width){
    c.strokeStyle=color;c.lineWidth=width/scale;c.beginPath();for(const p of points)c.lineTo(p.x,p.z);c.stroke()
   }
   function disc(x,z,r,color){c.fillStyle=color;c.beginPath();c.arc(x,z,r/scale,0,Math.PI*2);c.fill()}
   const grid=s.p,cols=grid.x,rows=grid.z;
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const style=(i+j*3+s.i*4)%9;
    c.fillStyle=style===2?'#15443b':style===6?'#123a52':'#152a38';
    c.fillRect(cols[i]+6,rows[j]+6,cols[i+1]-cols[i]-12,rows[j+1]-rows[j]-12);
    if(large&&style!==2&&style!==6){
      c.fillStyle='#203646';
      for(let x=cols[i]+13;x<cols[i+1]-16;x+=18)for(let z=rows[j]+13;z<rows[j+1]-17;z+=21)c.fillRect(x,z,12,13)
    }
   }
   line([s.exit.node,s.exit],'#fac75b',large?9:6);
   for(const r of s.roads)line([r.a,r.b],r.width<6?'#506679':r.width>8?'#6a8493':'#425c72',r.width<6?3:large?10:6);
   if(s.service!==null)line([{x:cols[0],z:s.service},{x:cols[4],z:s.service}],'#5bc7af',large?4:3);
   for(const x of cols)line([{x:x-8,z:s.fly},{x:x+8,z:s.fly}],'#ac96d1',large?4:2);
   line(path,'#052a46',large?11:9);line(path,'#5eddfd',large?6:5);
   if(!large)for(const [j,d] of s.stops.entries()){
    const goal=j===s.goal;
    if(goal)disc(d.x,d.z,14,'#b7ff3f44');
    disc(d.x,d.z,goal?8:4,goal?'#d1ff30':s.seen.includes(j)?'#6cdcb0':'#cadce6')
   }
   for(const t of s.fleet)if(Number.isFinite(t.x)&&Number.isFinite(t.z)){
    disc(t.x,t.z,large?4.7:3.5,t.brake?'#ff635b':'#ffb774')
   }
   c.translate(s.x,s.z);c.rotate(s.a);c.fillStyle='#ff733d';c.strokeStyle='#fff';c.lineWidth=2/scale;
   c.beginPath();c.moveTo(0,-14/scale);c.lineTo(9/scale,10/scale);c.lineTo(0,6/scale);c.lineTo(-9/scale,10/scale);c.closePath();c.fill();c.stroke();
   c.restore()
 }
 function map(g,force){
   const s=g.roam;
   if(!force&&s.stamp>=0&&g.time-s.stamp<.14)return;
   s.stamp=g.time;s.path=guide(s);mapCanvas($('#miniMap'),s,false,s.path);
   const d=destination(s),n=turn(s,s.path);
   const label=s.precision&&!s.travelling&&dist(s,d)<6.7?parking(s,g.v).label:n.label+(n.metres?' · '+n.metres+' m':'');
   const nav=$('#nav58');nav.textContent=label;
   nav.setAttribute('aria-label',label+'. Choose a destination');
   $('#nextStop').textContent=d.name+' · '+n.total+' m';
   $('#left').textContent=s.seen.length+'/9 stops';
   $('#clock').textContent=s.km.toFixed(1)+' km'
 }
 // Keep the directional chevrons pinned to the street, 8 m apart, with
 // the final chevron pointing into the bay. No physics or extra lights.
 function arrows(T,g,get){
  const s=g.roam,path=s.path;
  if(!path||dist(s,s.stops[s.goal])<6.7||s.reverse||g.photo)return;
  const mesh=get('laneArrows61',()=>{
   const shape=new T.BufferGeometry();
   shape.setAttribute('position',new T.Float32BufferAttribute([-.92,0,.6,0,0,-.68,.92,0,.6,.92,0,1.22,0,0,-.06,-.92,0,1.22],3));
   shape.setIndex([0,1,4,0,4,5,1,2,3,1,3,4]);
   const mat=new T.MeshBasicMaterial({color:0x43daff,side:T.DoubleSide,transparent:true,opacity:.78,toneMapped:false,depthWrite:false});
   const root=new T.InstancedMesh(shape,mat,12);root.frustumCulled=false;root.name='City directions';
   root.instanceMatrix.setUsage(T.DynamicDrawUsage);
   return {root,pose:new T.Matrix4()}
  });
  const {root,pose}=mesh,c=Math.cos(s.a),v=Math.sin(s.a);
  let along=0,count=0;
  for(let i=1;i<path.length&&along<90&&count<12;i++){
    const a=path[i-1],b=path[i],d=dist(a,b);
    if(d<.001)continue;
    const heading=Math.atan2(b.x-a.x,a.z-b.z);
    for(let k=d-4;k>0&&count<12;k-=8){
      if(k+along<7||k+along>90)continue;
      const dx=a.x+(b.x-a.x)*k/d-s.x,dz=a.z+(b.z-a.z)*k/d-s.z;
      const x=c*dx+v*dz,z=-v*dx+c*dz;
      if(z>-.5)continue;
      pose.makeRotationY(s.a-heading);pose.setPosition(x,.087,z);
      root.setMatrixAt(count++,pose)
    }
    along+=d
  }
  root.count=count;root.visible=count>0;root.instanceMatrix.needsUpdate=true
 }
 function hud(g){
   const s=g.roam;
   if(Math.round(steeringInput()*100)!==lastStickPercent)paintStick();
   driveConditions(g);roadSim.hud(g);if(g.motorState)powertrain.hud(g);collisionDamage.hud(g);
   $('#speed').textContent=Math.round(g.v);$('#charge').style.width=g.charge*100+'%';
   $('#gear58').textContent=s.reverse?'D':'R';$('#gear58').setAttribute('aria-pressed',String(s.reverse));
   $('#driveFeedback').textContent=s.reverse?'Reverse':g.brake?'Braking':roadType(s);
   if(boostLabel)boostLabel.textContent='Boost';
   map(g,false)
 }
 function overhead(g,c,w,h){
   const s=g.roam;
   c.save();c.fillStyle='#263f37';c.fillRect(0,0,w,h);c.translate(w*.5,h*.64);c.scale(h/175,h/175);c.rotate(-s.a);c.translate(-s.x,-s.z);
   for(const r of [...s.roads,s.link]){
    c.strokeStyle='#485262';c.lineWidth=r.width*2;c.beginPath();c.moveTo(r.a.x,r.a.z);c.lineTo(r.b.x,r.b.z);c.stroke();
    c.strokeStyle='#f9dc67';c.lineWidth=.21;c.stroke()
   }
   for(const d of s.stops){c.fillStyle=d===s.stops[s.goal]?'#ceff39':'#fabb43';c.fillRect(d.x-3,d.z-4,6,8)}
   for(const t of [...s.fleet,s]){
    c.save();c.translate(t.x,t.z);c.rotate(t===s?s.a:t.heading);c.fillStyle=t===s?'#fff':'#eca038';c.fillRect(-1.25,-2.55,2.5,5.1);c.fillStyle='#122233';c.fillRect(-1,-1,2,1);c.restore()
   }
   c.restore()
 }
 return {open,bind,passport,parking,roadType,transfer,cities:()=>places.map(p=>p.city),resumeCity,summary,projection,turn,arrows,action,local,paused,step,hud,leave,save,map,overhead,create,guide,advance,onRoad}
})();
