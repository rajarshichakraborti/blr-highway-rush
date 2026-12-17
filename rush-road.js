/* data.js */
// The classifieds are snapshots, independent of the performance model.
// Power and torque are game presets informed by tuner catalogues.
const cars = [
  {id:'a4',name:'Audi A4',year:2014,engine:'2.0 TDI',km:92500,price:'12.95',place:'Jayanagar, Bengaluru',ad:'audi-a4-in-jayanagar-bengaluru-iid-1853541564',hp:[177,210],nm:[380,430],top:222,weight:1610,grip:.94,width:1.83},
  {id:'q5',name:'Audi Q5',year:2019,engine:'40 TDI',km:89000,price:'23.90',place:'Rajokri, Delhi',ad:'audi-q5-in-rajokri-delhi-iid-1845800313',hp:[190,220],nm:[400,450],top:218,weight:1840,grip:.91,width:1.90},
  {id:'a6',name:'Audi A6',year:2016,engine:'2.0 TDI',km:77000,price:'7.50',place:'Vasant Kunj, Delhi',ad:'audi-a6-in-vasant-kunj-delhi-iid-1863166613',hp:[190,225],nm:[400,470],top:232,weight:1720,grip:.89,width:1.87},
  {id:'q3',name:'Audi Q3',year:2017,engine:'35 TDI',km:85000,price:'8.90',place:'Dwarka, Delhi',ad:'audi-q3-in-dwarka-delhi-iid-1861739378',hp:[184,215],nm:[380,440],top:212,weight:1650,grip:.97,width:1.83},
  {id:'q7',name:'Audi Q7',year:2017,engine:'45 TDI',km:82002,price:'15.99',place:'Greater Kailash, Delhi',ad:'audi-q7-in-greater-kailash-delhi-iid-1862721685',hp:[249,310],nm:[600,680],top:234,weight:2100,grip:.83,width:1.97},
  {id:'q7old',name:'Audi Q7',year:2012,engine:'3.0 TDI',km:66103,price:'8.90',place:'Sadashiva Nagar, Bengaluru',ad:'audi-q7-in-sadashiva-nagar-bengaluru-iid-1861359773',hp:[240,260],nm:[550,580],top:216,weight:2350,grip:.80,width:1.98},
  {id:'merc',name:'Merc C 220d',year:2017,engine:'Diesel',km:41000,price:'16.50',place:'Rajouri Garden, Delhi',ad:'mercedes-benz-c-class-in-rajouri-garden-delhi-iid-1863204382',hp:[170,203],nm:[400,470],top:230,weight:1630,grip:.94,width:1.81},
  {id:'bmw',name:'BMW 330i',year:2019,engine:'M Sport',km:40000,price:'17.50',place:'Kondanampatty, Salem',ad:'bmw-3-series-in-kondanampatty-salem-iid-1857989838',hp:[258,302],nm:[400,450],top:250,weight:1570,grip:.98,width:1.83},
  {id:'macan',name:'Porsche Macan',year:2017,engine:'2.0 Turbo',km:123000,price:'27.50',place:'Bannimantap, Mysuru',ad:'porsche-macan-in-bannimantap-a-layout-stage-2-hudco-mysuru-iid-1842169500',hp:[252,300],nm:[370,440],top:229,weight:1845,grip:1.045,width:1.92},
  {id:'cayenne',name:'Porsche Cayenne',year:2014,engine:'3.0 Diesel',km:82616,price:'29.80',place:'MG Road, Bengaluru',ad:'porsche-cayenne-in-mg-road-bengaluru-iid-1854162930',hp:[245,300],nm:[550,630],top:220,weight:2080,grip:.935,width:1.94},
  {id:'compasspetrol',name:'Jeep Compass',tile:'Compass 1.4',sprite:'compass',year:2018,engine:'1.4 Petrol',km:50815,price:'9.51',place:'Koramangala, Bengaluru',ad:'jeep-compass-in-koramangala-bengaluru-iid-1857198949',hp:[163,186],nm:[250,290],top:192,weight:1537,grip:.91,width:1.82},
  {id:'compass',name:'Jeep Compass',tile:'Compass 2.0',year:2018,engine:'2.0 Diesel',km:60109,price:'9.90',place:'Savaripalya, Shivamogga',ad:'jeep-compass-in-savaripalya-shivamogga-iid-1845346595',hp:[173,197],nm:[350,403],top:196,weight:1641,grip:.95,width:1.82},
  {id:'octavia',name:'Škoda Octavia',tile:'Octavia',year:2019,engine:'2.0 TDI L&K',km:50000,price:'22.75',place:'KR Puram, Bengaluru',ad:'skoda-octavia-in-kr-puram-bengaluru-iid-1861134538',hp:[143,178],nm:[320,385],top:210,weight:1395,grip:.965,width:1.814},
  {id:'rapid',name:'Škoda Rapid',tile:'Rapid',year:2019,engine:'1.6 MPI Style',fuel:'Petrol',na:true,km:50000,price:'7.25',place:'Muniswamy Gowda Layout, Bengaluru',ad:'skoda-rapid-in-muniswamy-gowda-layout-bengaluru-iid-1855937918',hp:[105,109],nm:[153,157],top:185,weight:1137,grip:.925,width:1.699},
  {id:'city',name:'Honda City',tile:'City',year:2018,engine:'1.5 V i-VTEC',fuel:'Petrol',na:true,km:32500,price:'7.45',place:'HSR Layout, Bengaluru',ad:'honda-city-in-hsr-layout-bengaluru-iid-1863036104',hp:[119,123],nm:[145,149],top:190,weight:1061,grip:.915,width:1.695}
];
const widths={thar:2.09,creta:2.04,swiggy:.86,zomato:.86,zepto:.86,blinkit:.86,school:2.45,bike:.86,truck:2.55,cab:1.94,van:1.76,auto:1.33,bus:2.55};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const fmt=n=>String(n).padStart(2,'0');
function raceTime(s){return fmt(Math.floor(s/60))+':'+fmt(Math.floor(s%60))+'.'+fmt(Math.floor(s*100)%100)}
function specs(c,s){
 const hp=c.hp[s],nm=c.nm[s],top=Math.round(c.top*Math.cbrt(hp/c.hp[0]));
 const power=hp*1000/c.weight,launch=nm*1000/c.weight;
 return {hp,nm,top,power,launch,accel:6.4+power*.07+launch*.045,map:c.builds?.[s]};
}
function generator(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
// Optional published TVS Engineering Stage 1 references for supported engine families.
const dealerTunes={
 octavia:[160,350,'skoda-octavia-2017-2-0-tdi-cr-150hp-tuning'],
 a4:[180,400,'audi-a4-b8-2012-2015-2-0-tdi-cr-177hp-tuning'],
 a6:[200,420,'audi-a6-c7-2011-2018-2-0-tdi-cr-190hp-tuning'],
 q3:[190,400,'audi-q3-u8-2015-2018-2-0-tdi-cr-184hp-tuning'],
 q5:[200,420,'audi-q5-2019-2-0-tdi-190hp-40-tdi-tuning'],
 q7old:[260,580,'audi-q7-2010-2014-3-0-tdi-240hp-tuning']
};
for(const car of cars){
 const map=dealerTunes[car.id];
 if(map){car.hp.push(map[0]);car.nm.push(map[1])}
}

// Engine-family metadata uses the shape of Proxima's vehicle-spec API
// (cc, fuel_type, hp), backed by the existing offline garage presets.
// Displacements and torque bands are approximate family-level simulation data,
// not API responses or measurements of the particular classified cars.
const engineFamilies={
 a4:[1968,'diesel',4,'turbo',1750,2500],q5:[1968,'diesel',4,'turbo',1750,3000],
 a6:[1968,'diesel',4,'turbo',1750,3000],q3:[1968,'diesel',4,'turbo',1750,3000],
 q7:[2967,'diesel',6,'turbo',1500,3000],q7old:[2967,'diesel',6,'turbo',1750,2500],
 merc:[2143,'diesel',4,'turbo',1400,2800],bmw:[1998,'petrol',4,'turbo',1550,4400],
 macan:[1984,'petrol',4,'turbo',1600,4500],cayenne:[2967,'diesel',6,'turbo',1750,2750],
 compasspetrol:[1368,'petrol',4,'turbo',2100,4000],compass:[1956,'diesel',4,'turbo',1750,2500],
 octavia:[1968,'diesel',4,'turbo',1750,3000],rapid:[1598,'petrol',4,'naturally aspirated',3750,4100],
 city:[1497,'petrol',4,'naturally aspirated',4300,4800]
};
for(const c of cars){
 const [cc,fuel_type,cylinders,aspiration,torqueStart,torqueEnd]=engineFamilies[c.id];
 c.engineSpec={cc,fuel_type,cylinders,aspiration,torqueStart,torqueEnd,hp:c.hp[0],nm:c.nm[0]};
}
function engineEnvelope(car,rpm){
 const p=car.engineSpec;if(!p)return 1;
 const rise=clamp((rpm-850)/Math.max(1,p.torqueStart-850),0,1);
 const below=p.aspiration==='turbo'?.83+.17*rise:.78+.22*rise;
 const above=1-.15*clamp((rpm-p.torqueEnd)/(p.fuel_type==='diesel'?1900:2600),0,1);
 return below*above
}

;
/* damage.js */
'use strict';
// Per-drive wear. Speeds in km/h, side impulses in m/s and mass in kg.
// Effects are bounded so even a badly damaged car can finish the route.
const collisionDamage=(()=>{
 const zones=['front','rear','left','right'];
 const percent=n=>Number.isFinite(n)?clamp(n,0,100):0;
 function setup(g,saved){
   g.damage={};g.wheelShock=0;
   for(const key of ['total','tyre','alignment',...zones])g.damage[key]=percent(saved?.damage?.[key]);
 }
 function wear(g,{zone,loss=0,side=0,mass=1600,kind}){
   if(!zones.includes(zone))return;
   const change=Math.hypot(Math.max(0,loss),Math.abs(side)*4.8);
   if(!Number.isFinite(change)||change<.2)return;
   if(!g.damage)setup(g);
   const d=g.damage;
   // A barrier has little give. A light bike triggers avoidance braking,
   // which should not be counted as a full transfer of crash energy.
   const scale=kind==='kerb'?.54:mass<350?.31:mass<800?.68:mass>5000?1.18:1;
   const amount=clamp((.65+change*.25+change*change*.0036)*scale,.5,49);
   d.total=percent(d.total+amount);
   d[zone]=percent(d[zone]+amount*2.25);
   if(zone==='left'||zone==='right'||kind==='kerb'){
     d.tyre=percent((d.tyre||0)+amount*(kind==='kerb'?1.35:.9));
     d.alignment=percent((d.alignment||0)+amount*.63);
   }
   return true
 }
 // The shared car catalogue and sprite cache must remain pristine. Attach
 // wear only to this driver's instance, for its lifetime on the road.
 const opposite={front:'rear',rear:'front',left:'right',right:'left'};
 function vehicle(o,zone,loss,side,mass,reverse=false){
   if(!o||o.hidden||o.ghost||o.finishTime)return;
   wear(o,{zone:reverse?opposite[zone]:zone,loss,side,mass})
 }
 function repair(g){if(!g.damage)return 0;const before=g.damage.total;setup(g);return before}
 function add(g,event){
   if(!wear(g,event))return;
   const energy=Math.hypot(event.loss||0,(event.side||0)*4.8),force=clamp(energy/65,.08,1);
   g.crashFX={t:g.time||0,force,zone:event.zone,metal:(event.mass||1600)>300};
   // A side impact can kick the wheels out of alignment for a moment. An
   // ordinary brush or a bike contact should leave only panel marks.
   if((event.zone==='left'||event.zone==='right')&&(event.mass??1600)>=800){
     const impulse=Math.hypot(event.loss||0,(event.side||0)*4.8);
     const strength=clamp((impulse-17)/30,0,1);
     if(strength>Math.abs(g.wheelShock||0))g.wheelShock=(event.zone==='left'?-1:1)*strength
   }
   if(event.kind==='thar'&&g.pursuit){
     const kg=g.car.weight||1650,ratio=kg/event.mass;
     vehicle(g.pursuit,event.zone,event.loss*ratio,event.side*ratio,kg,true)
   }
   if(typeof driverTalk!=='undefined')driverTalk.clearMeter(g)
 }
 // An intact radiator and drivetrain shrug off a few parking scrapes.
 // Scale mechanical loss above that band to keep the original worst case.
 const wearLoad=g=>clamp((g.damage.total-6)/94,0,1);
 function power(g){return 1-.28*wearLoad(g)}
 function speed(g){return 1-.22*wearLoad(g)}
 function cooling(g){return 1-.48*clamp((percent(g.damage.front)-24)/76,0,1)}
 function hotRisk(g){return !g.daily&&!g.mission&&!g.multi&&cooling(g)<.96}
 function grip(g){return 1-.23*percent(g.damage?.tyre)/100-.09*percent(g.damage?.alignment)/100}
 function summary(g){
   if(!g.damage?.total)return '';
   let details=wearLoad(g)?' · Acceleration −'+Math.round((1-power(g))*100)+'% · Top speed −'+Math.round((1-speed(g))*100)+'%':' · Cosmetic only';
   if(hotRisk(g))details+=' · Cooling −'+Math.round((1-cooling(g))*100)+'%';
   if(g.damage.tyre>3)details+=' · Tyres '+Math.round(g.damage.tyre)+'% worn';
   if(g.damage.alignment>3)details+=' · Alignment '+Math.round(g.damage.alignment)+'% off';
   if(Math.abs(g.wheelShock||0)>.1)details+=' · Steering recovering';
   return '<p class="wearNote">Damage '+Math.round(g.damage.total)+'%'+details+'</p>'
 }
 // Short-lived deterministic impact particles, in both 3D and classic.
 // No extra physics impulses; the actual collision solver remains authoritative.
 function sparks(c,g,w,h,cabin){
   const fx=g.crashFX;if(!fx)return;
   const age=g.time-fx.t;
   if(age<0||age>.72)return;
   const a=1-age/.72,side=fx.zone==='left'?-1:fx.zone==='right'?1:0;
   const x=w*(.5+side*(cabin?.28:.13)),y=h*(cabin?.64:fx.zone==='rear'?.79:.62);
   const scale=Math.min(w,h)*(.11+.22*fx.force);
   c.save();c.globalCompositeOperation='screen';
   for(let i=0;i<Math.ceil(5+24*fx.force);i++){
     const theta=i*2.39996,reach=.35+(i%7)*.11;
     const vx=Math.cos(theta)*reach+side*.35,vy=Math.sin(theta)*reach*.62-.18;
     const px=x+vx*scale*age*2.7,py=y+vy*scale*age*2.7+age*age*scale*.78;
     c.globalAlpha=a*(1-i%5*.11);
     c.strokeStyle=fx.metal?(i%3?'#ffbd55':'#fff3c4'):'#c3c4bb';c.lineWidth=Math.max(1,scale*.01);
     c.beginPath();c.moveTo(px-vx*scale*.10*a,py-vy*scale*.1*a);c.lineTo(px,py);c.stroke()
   }
   c.restore()
 }
 function cameraJolt(g){const f=g.crashFX,age=f?g.time-f.t:1;return f&&age>=0&&age<.56?f.force*Math.exp(-age*5)*Math.sin(age*43)*.021:0}
 function hud(g){
   const meter=$('#damage');
   if(!meter)return;
   const value=Math.round(g.damage.total);
   const label=Math.abs(g.wheelShock||0)>.1?'Wheel hit':hotRisk(g)?'Radiator hit':g.damage.tyre>18?'Tyre wear':'Damage';
   const key=label+value;
   if(meter.dataset.value===key)return;
   meter.dataset.value=key;
   meter.hidden=!value;
   meter.classList.toggle('severe',value>=60);
   meter.textContent=value+'% · '+label
 }
 return {setup,repair,add,vehicle,power,speed,cooling,grip,summary,hud,sparks,cameraJolt}
})();

;
/* routes.js */
'use strict';
// Hand-drawn, north-up game map. Local diagram coordinates are not GPS fixes.
// Each landmark carries a driving feature and an optional scenery override.
// Bengaluru bypass. © OpenStreetMap contributors, ODbL 1.0, via OSRM.
// The source, simplified track, metadata and licence are in nice-road.json.
// Mainline samples use the road nearest each plaza, avoiding the access spurs.
const niceRoad=(()=>{
 const ll=[[12.858778,77.655885],[12.861708,77.649591],[12.864723,77.64359],[12.865869,77.640606],[12.866398,77.638511],[12.866724,77.636472],[12.866831,77.634352],[12.866669,77.63217],[12.865923,77.62923],[12.864775,77.626719],[12.861087,77.620857],[12.857007,77.615588],[12.856221,77.614195],[12.855501,77.612527],[12.855029,77.610926],[12.854487,77.607653],[12.853703,77.604429],[12.853343,77.59606],[12.853211,77.595121],[12.852626,77.593788],[12.851014,77.591941],[12.850551,77.591233],[12.850039,77.589755],[12.849937,77.588658],[12.850455,77.579532],[12.850176,77.577863],[12.848755,77.573406],[12.848298,77.570975],[12.848054,77.568837],[12.847977,77.566603],[12.848198,77.563585],[12.848805,77.560302],[12.850713,77.554138],[12.851508,77.549115],[12.851959,77.547072],[12.854119,77.539283],[12.857648,77.527842],[12.858815,77.524678],[12.861359,77.518708],[12.864388,77.511076],[12.8649,77.509997],[12.865864,77.508415],[12.871951,77.499445],[12.873162,77.497821],[12.873901,77.49717],[12.874889,77.496561],[12.87847,77.495048],[12.879595,77.494463],[12.880593,77.493554],[12.885992,77.486903],[12.889919,77.482915],[12.898351,77.473006],[12.899331,77.472111],[12.900935,77.471056],[12.903992,77.469827],[12.910076,77.467586],[12.911337,77.467302],[12.912964,77.467231],[12.914259,77.467411],[12.921954,77.46921],[12.938854,77.469404],[12.944205,77.469696],[12.946046,77.469901],[12.950163,77.470621],[12.956352,77.471304],[12.958032,77.471352],[12.974576,77.471231],[12.983205,77.47063],[12.984646,77.470826],[12.987635,77.471761],[12.990478,77.47236],[12.997537,77.473802],[13.006944,77.474466],[13.013259,77.475732],[13.016004,77.475981],[13.019038,77.47592],[13.02325,77.475381],[13.027945,77.475281],[13.029938,77.475323],[13.035622,77.475917],[13.036834,77.475935],[13.04047,77.475433],[13.042355,77.475038],[13.044944,77.475232],[13.054191,77.476735]];
 const nodes=[0, 23, 36, 47, 54, 70, 84];
 const xy=ll.map(([lat,lon])=>[(lon-77.599)*108.4,(12.980-lat)*111.2]);
 const dist=[0],angle=[];
 for(let i=1;i<xy.length;i++){
   const dx=xy[i][0]-xy[i-1][0],dy=xy[i][1]-xy[i-1][1];
   dist[i]=dist[i-1]+Math.hypot(dx,dy);
   const a=Math.atan2(dy,dx),prev=angle.at(-1)??a;
   angle.push(prev+Math.atan2(Math.sin(a-prev),Math.cos(a-prev)))
 }
 const at=nodes.map(i=>dist[i]/dist.at(-1));
 const anchors=nodes.map(i=>ll[i]);
 function fit(stops){
   stops.forEach((p,j)=>{[p[1],p[2]]=xy[nodes[j]]});
 }
 // Sample equal fractions of each leg. Keeps the map cursor on the same
 // bend as the car, even on the reverse route and custom sections.
 function outline(r){
   const line=[];
   for(let j=0;j<r.points.length-1;j++){
     const a=r.reverse?(r.to??nodes.length-1)-j:(r.from??0)+j,b=a+(r.reverse?-1:1);
     if(b>=nodes.length){ // fictional parking spur
       const from=r.points[j],to=r.points[j+1];
       for(let t=0;t<32;t++)line.push([from[1]+(to[1]-from[1])*t/32,from[2]+(to[2]-from[2])*t/32]);
       continue
     }
     for(let t=0;t<32;t++){
       const d=dist[nodes[a]]+(dist[nodes[b]]-dist[nodes[a]])*t/32;
       let i=Math.min(nodes[a],nodes[b]);
       while(i<dist.length-2&&dist[i+1]<d)i++;
       const u=(d-dist[i])/(dist[i+1]-dist[i]);
       line.push(xy[i].map((v,k)=>v+(xy[i+1][k]-v)*u))
     }
   }
   line.push(r.points.at(-1).slice(1,3));return line
 }
 // Follow changes in compass bearing through the long sweeps. The chase
 // camera straightens broad curves and limits turn rate on the sprint.
 function shape(r){
   const last=r.marks[6],bearing=new Float64Array(last+1);
   let idx=0;
   for(let m=0;m<=last;m++){
     const d=m/last*dist.at(-1);
     while(idx<angle.length-1&&d>dist[idx+1])idx++;
     bearing[m]=angle[idx]
   }
   const smooth=(values,span)=>{
     const sum=new Float64Array(last+2);
     for(let i=0;i<=last;i++)sum[i+1]=sum[i]+values[i];
     return values.map((_,i)=>{
       const a=Math.max(0,i-span),b=Math.min(last,i+span);
       return (sum[b+1]-sum[a])/(b+1-a)
     })
   };
   const span=r.longDrive?68:38;
   const road=smooth(smooth(bearing,span),span),axis=smooth(road,r.longDrive?1340:505);
   return (m,wave)=>{
     const i=Math.min(last,m),turn=(road[i]-axis[i])*(r.longDrive?.96:.68);
     const exit=r.biecApproach&&m>last ? -.29*Math.sin(Math.min(1,(m-last)/263)*Math.PI)**2 : 0;
     return (turn+.33*wave+exit)*Math.min(1,m/130)
   }
 }
 return {outline,shape,anchors,fit,at}
})();
const sectors={
 north:[
 ['Hebbal',-1,-7,'interchange','lake'],['Kempapura',.2,-6.8],['Veerannapalya',1.2,-6.6,'flyover'],['Manyata Tech Park',2.1,-6.1,'','tech'],['Nagawara',2.7,-5.8,'flyover'],['HBR Layout',3.8,-5.1],['Hennur',4.7,-4.2,'underpass'],['Kalyan Nagar',5.6,-3.6],['Banaswadi',6.3,-2.8,'flyover'],['Horamavu',7.25,-2.1,'underpass'],['Ramamurthy Nagar',8.2,-1.3,'underpass'],['Kasturi Nagar',8.6,-.5],['Tin Factory',8.8,.35],['KR Puram',9.3,.9,'crossing']],
 east:[
 ['KR Puram',9.3,.9,'crossing'],['Mahadevapura',9.9,1.9,'flyover','tech'],['Doddanekundi',10.6,2.9,'flyover','tech'],['Marathahalli',11,4.8,'underpass'],['Kadubeesanahalli',10.6,6.6,'underpass','tech'],['Devarabisanahalli',9.4,7.2,'flyover','tech'],['Ecospace',8.3,8.1,'','tech'],['Bellandur',7,8.4,'flyover','lake'],['Iblur',6.1,8.7,'flyover'],['Agara Lake',5.15,8.9,'flyover','lake'],['HSR Layout',4.2,9.25,'flyover'],['Silk Board',2.8,9.2,'interchange']],
 south:[
 ['Silk Board',2.8,9.2,'interchange'],['BTM Layout',1.5,9.2],['Jayadeva',.05,9.2,'crossing'],['JP Nagar',-.1,10.8],['Puttenahalli',-1.4,10.8,'underpass'],['Sarakki',-2.9,10.2],['Kadirenahalli',-4.3,9.4,'underpass'],['Rani Chennamma Circle',-4.7,8.25,'flyover'],['Kamakya',-5.4,7.9],['Kathriguppe',-6.1,7.1],['Hosakerehalli',-7.2,6.9,'flyover'],['Nayandahalli',-8.7,6.1,'flyover']],
 west:[
 ['Nayandahalli',-8.7,6.1,'flyover'],['Nagarbhavi',-9.2,4.9,'underpass'],['Papareddypalya',-9.9,3.8],['BDA Complex',-9.8,2.8],['Sumanahalli',-9.3,1.6,'flyover'],['Chowdeshwari Nagar',-8.9,.55],['Kanteerava Studio',-8,-.8],['CMTI',-7.4,-3.5,'crossing'],['Goraguntepalya',-6.55,-4.2],['Muthyalanagar',-5.6,-4.45],['BEL Circle',-4.5,-5.3,'underpass'],['Kuvempu Circle',-3.1,-6.5],['Bhadrappa Layout',-2.2,-6.4,'flyover'],['Hebbal Lake',-1.65,-6.75,'','lake'],['Hebbal',-1,-7,'interchange','lake']],
 kia:[
 ['Hebbal',-1,-7,'interchange','lake'],['Esteem Mall',-.9,-7.6],['Kodigehalli',-.75,-8.8,'flyover'],['Byatarayanapura',-.64,-9.65],['Jakkur Cross',-.6,-10.7],['Yelahanka',-.58,-12.2,'flyover'],['Kogilu Cross',.8,-13.3,'flyover'],['Bagalur Cross',1.9,-14.7,'crossing'],['Hunasamaranahalli',2.6,-16.2],['Bettahalasuru',3.2,-17.7,'flyover'],['Chikkajala',4.3,-18.9],['Sadahalli Toll',5.2,-20.4,'toll'],['Trumpet Interchange',6.4,-22.2,'interchange'],['Airport City',8.7,-22.6,'','airport'],['KIA Terminal 2',11,-22.3,'','airport']],
 strr:[
 ['Dobbaspet',-42,-31],['Railway Overbridge',-38,-32,'flyover'],['Hulikunte Toll',-32,-33,'toll'],['Doddaballapur',-26,-34,'flyover'],['Bypass Junction',-19,-33,'interchange'],['Nandi Hills Road',-9,-32,'crossing'],['Devanahalli',4,-32,'flyover'],['NH 44 Junction',9,-30,'interchange'],['Vijayapura Road',15,-28,'crossing'],['Nalluru Toll',19,-22,'toll'],['Hoskote Bypass',22,-12,'flyover'],['Hoskote',23,-7,'interchange']],
 future:[
 ['Hoskote',23,-7,'interchange'],['Chennai Expressway',26,-3,'flyover'],['Malur',31,4,'flyover'],['Bagalur',30,16,'toll'],['Hosur',26,29,'interchange'],['NH 844',20,33,'crossing'],['Mudugadapalli',13,34,'flyover'],['Anekal',6,32],['Kanakapura Road',-17,36,'flyover'],['Ramanagara',-31,26,'interchange'],['Magadi Road',-43,11,'flyover'],['Kunigal Road',-49,-5,'toll'],['Obalapura',-43,-23,'flyover'],['Dobbaspet',-42,-31]],
 nice:[
 ['Hosur Road',6,15,'interchange'],['Bannerghatta Road',-.36,16.5,'toll'],['Kanakapura Road',-6.8,14.7,'flyover'],['NICE Cloverleaf',-11,11.8,'interchange'],['Mysuru Road',-14.3,9.2,'flyover'],['Magadi Road',-14.6,1,'toll'],['Tumakuru Road',-11.4,-6,'interchange']],
 double:[
 ['Ragigudda',-1.4,9.15],['Jayadeva',.05,9.2],['BTM Layout',1.5,9.2],['Silk Board',2.8,9.2]],
 elevated:[
 ['Silk Board',2.8,9.2],['Bommanahalli',3.35,10.2],['Garvebhavipalya',3.8,11.2],['Kudlu Gate',4.2,12.2],['Singasandra',5.1,13.7],['Hosa Road',5.9,14.9],['Electronic City',7.5,17.4]],
 cable:[
 ['Benniganahalli',7.1,.85],['Tin Factory',8.6,.55],['KR Puram Bridge',9.3,.65,'bridge'],['ITI Gate',10.3,.4],['Bhattarahalli',12.6,-.65]],
 square:[
 ['Chico Square',-.9,.1],['Canopy Lane',-.5,-.35],['Bakery Corner',.18,-.35],['Market Street',.38,.18],['Garden Cross',-.42,.42],['Chico Square',-.9,.1]],
 delhi:[
 ['Dhaula Kuan',-7,1,'interchange'],['Moti Bagh',-5.6,3,'flyover'],['AIIMS',-2.8,4,'interchange'],['South Extension',-.8,4.2,'','tech'],['Moolchand',.84,4.5,'underpass'],['Lajpat Nagar',2.68,4.2],['Ashram',4,3.25,'flyover'],['Maharani Bagh',4.6,2.1],['Sarai Kale Khan',5.6,1]],
 delhiOuter:[
 ['Munirka',-5.2,5.7,'flyover'],['JNU',-4.1,6],['IIT Delhi',-3,6.3,'flyover'],['Panchsheel Park',-.8,6.6,'underpass'],['Chirag Dilli',.6,6.8,'flyover'],['Savitri Cinema',1.9,6.9,'flyover'],['Nehru Place',3.5,6.7,'flyover','tech'],['Kalkaji',4.3,6.5],['Modi Mill',5.1,6.1,'flyover']]
};
niceRoad.fit(sectors.nice);
const stitch=(...segments)=>segments.flatMap((s,j)=>j?s.slice(1):s);
const orr=stitch(sectors.north,sectors.east,sectors.south,sectors.west);
const featureNames={interchange:'Interchange',flyover:'Flyover',underpass:'Underpass',bridge:'Cable bridge',crossing:'Crossing',toll:'Toll plaza',double:'Double decker',elevated:'Elevated road'};
const groups=['Ring roads','Flyovers','Highways','City drives','Delhi','Kolkata'];
const routes=[];
function defineRoute(id,name,group,points,km,longKm,tag,art,theme,about,settings={}){
 const i=routes.length,city=group===4?'Delhi':group===5?'Kolkata':'Bengaluru',stops=points.map(p=>p[0]);
 const spans=points.map((p,j)=>j?Math.hypot(p[1]-points[j-1][1],p[2]-points[j-1][2]):0);
 const sum=spans.reduce((a,b)=>a+b,0);
 let fraction=0;
 const at=spans.map((s,j)=>j?fraction+=.58*s/sum+.42/(spans.length-1):0);at[at.length-1]=1;
 routes.push({id,name,group,city,points,stops,km,longKm,tag,art,theme,about,i,at,turns:1,traffic:124,lanes:3,...settings});
}
defineRoute('full','Outer Ring Road',0,orr,16,60,'ORR','sky0','city','Go clockwise from Hebbal through KR Puram, Silk Board and Nayandahalli. All four sectors in one lap.',{loop:true});
defineRoute('north','ORR North',0,sectors.north,4.6,14.5,'ORR','sky0','tech','Run past Manyata, climb the split flyovers and dip under Hennur and Horamavu.');
defineRoute('east','ORR East',0,sectors.east,4.2,17,'ORR','sky0','tech','Pass the tech parks and Agara Lake on the flyovers to Silk Board.',{traffic:108});
defineRoute('south','ORR South',0,sectors.south,4.3,14,'ORR','sky0','city','Cross JP Nagar and the southern underpasses, then climb towards Mysuru Road.',{turns:1.13});
defineRoute('west','ORR West',0,sectors.west,4.5,14.5,'ORR','sky0','city','From Nagarbhavi to the Sumanahalli flyover, then past BEL Circle to Hebbal Lake.');
defineRoute('satellite','Satellite Ring Road',0,sectors.strr,8,80,'STRR','sky2','country','Northern arc via Doddaballapur and Devanahalli. Watch for trucks near the toll plazas.',{traffic:157,turns:.7,lanes:2});
defineRoute('concept','STRR Future Loop',0,stitch(sectors.strr,sectors.future),24,288,'STRR','sky2','country','A fictional completion of the planned ring via Malur, Hosur and Ramanagara. Some sections are still being built.',{loop:true,concept:true,traffic:177,turns:.78,lanes:2});
defineRoute('double','Silk Board Double Decker',1,sectors.double,2.2,3.5,'BLR','sky0','city','Climb the lower deck from Ragigudda with the Yellow Line overhead. Descend into Silk Board.',{deck:'double',lanes:2,traffic:140});
defineRoute('fly','Electronic City Elevated',1,sectors.elevated,4.3,10,'NH 44','sky0','tech','Rise above Hosur Road for an open run beside the metro.',{deck:'elevated',lanes:2,traffic:149,turns:.68});
defineRoute('bridge','KR Puram Bridge',1,sectors.cable,2.1,5,'OMR','sky0','city','Take the Old Madras Road approach and pass under the cable fans over the railway.',{lanes:2,turns:.82});
defineRoute('hebbal','Hebbal Flyover',1,sectors.kia.slice(0,7),3.1,8.3,'NH 44','sky0','city','Join the northbound airport highway and climb the Yelahanka elevated stretch.',{deck:'airport',turns:.81});
defineRoute('airport','KIA Airport Road',2,sectors.kia,6.5,30,'NH 44','sky1','airport','From the Hebbal interchange via Yelahanka and Sadahalli Toll to Terminal 2.',{deck:'airport',traffic:148,turns:.78});
defineRoute('nice','NICE Road',2,sectors.nice,6.4,41,'NICE','sky2','country','Sweep around the southwest bypass from Hosur Road to Tumakuru Road.',{traffic:164,turns:.79,lanes:3,at:niceRoad.at});
defineRoute('square','Chico Square',3,sectors.square,1.4,2.7,'BLR','nightsky','local','A fictional neighborhood lap with shaded lanes, parked scooters and two dogs on the pavement.',{loop:true,lanes:2,traffic:174,turns:1.1});
defineRoute('ring-del','Ring Road',4,sectors.delhi,3.9,17,'RR','delsky','city','The southern arc via AIIMS, Moolchand and Ashram.',{traffic:105,turns:1.17});
defineRoute('outer-del','Outer Ring Road',4,sectors.delhiOuter,4.4,14,'ORR','delsky','city','A run across South Delhi from Munirka to Modi Mill.',{traffic:115,turns:1.04});
// City routes use the same north-up illustration scale as the inner ring.
defineRoute('cooke','Cooke Town to Koramangala',3,[
 ['Cooke Town',2.65,-2.04],['Frazer Town',1.82,-1.34],['Ulsoor Lake',2.51,-.48,'','lake'],
 ['Trinity Circle',2.54,.86],['Victoria Layout',2.69,1.92],['Ejipura',3.79,4.62],
 ['Sony World',3.81,5.54],['Koramangala 5th Block',2.75,6.18]
],4.2,11.4,'BLR','sky0','city','From the leafy streets of Cooke Town past Ulsoor Lake and Trinity Circle to the 5th Block in Koramangala.',{urban:true,lanes:2,traffic:105,turns:1.28});
defineRoute('bsf','Cooke Town to Lavelle Road',3,[
 ['Cooke Town',2.65,-2.04],['Frazer Town',1.82,-1.34],['Shivajinagar',.52,-.27],
 ['Cubbon Road',.3,.38],['Lavelle Road',-.41,1],['Bar Spirit Forward',-.51,1.45]
],2.7,6.4,'BLR','sky0','city','Cut through Shivajinagar and Cubbon Road to the doors of Bar Spirit Forward on Lavelle Road.',{urban:true,lanes:2,traffic:100,turns:1.34});
defineRoute('sol55','Indiranagar to Koramangala',3,[
 ['Indiranagar',5.44,.35],['Domlur Flyover',5.19,2.02,'flyover'],['Embassy GolfLinks',5.23,3.13,'','tech'],
 ['Ejipura',3.79,4.62],['Sony World',3.81,5.54],['SOL55',4.31,6.43]
],3.4,7.6,'BLR','sky0','city','Climb the Domlur Flyover, pass the offices on the Inner Ring Road and reach SOL55 in 4th Block.',{urban:true,lanes:2,traffic:107,turns:1.23});
defineRoute('hosur','Hosur Road via Koramangala',3,[
 ...routes.find(r=>r.id==='cooke').points,
 ['Adugodi',1.82,6.04],['Madiwala',2.24,7.64],['Silk Board',2.8,9.2,'interchange'],
 ['Bommanahalli',3.35,10.2],['Kudlu Gate',4.2,12.2],['Hosa Road',5.9,14.9],['Electronic City',7.5,17.4,'','tech']
],9.8,26.6,'NH 44','sky2','city','From Cooke Town through Koramangala to Hosur Road. Follow the tree-lined divider past Madiwala, Silk Board and Kudlu Gate to Electronic City.',{urban:true,lanes:2,traffic:103,turns:1.14});
// Bypass signs mark the towns along NH 275, not a detour through their centres.
// Keep the same diagram coordinates where this drive crosses other routes.
defineRoute('sapa','Bengaluru to SAPA, Mysuru',2,[
 ['Nayandahalli',-8.7,6.1,'flyover','city'],['Kengeri',-14.3,9.2,'interchange','city'],
 ['Kumbalgodu',-18.2,12.4,'flyover'],['Kaniminike Toll',-20.6,14.6,'toll'],
 ['Bidadi',-24.4,19.7,'interchange'],['Ramanagara',-31,26,'interchange'],
 ['Channapatna',-40.3,32.7,'flyover'],['Maddur',-57.1,40.9,'interchange'],
 ['Mandya',-71,47.7,'flyover'],['Gananguru Toll',-82.9,53.8,'toll'],
 ['Srirangapatna',-90.7,58.6,'flyover','lake'],['Mysuru',-93.4,64.7,'interchange','city'],
 ['Gokulam',-97.1,67,'','local'],['SAPA',-98.8,68.7,'','local']
],9.6,140,'NH 275','sky2','country','Take the Mysuru Expressway past Ramanagara and Mandya. Cross the Kaveri at Srirangapatna and finish at SAPA Sourdough & Pastry in Gokulam.',{
 traffic:155,turns:.72,
 // Approximate game kilometres, with room for a final approach to the bakery.
 at:[0,6,11,15,23,40,53,71,90,107,117,131,135.5,140].map(km=>km/140)
});
// Kolkata diagrams: compact, fictionalized road geometry. Place spellings follow
// the audit approach in samitchaudhuri/wrangle-maps (Kolkata OSM extract).
// Only public road/place names are used; no historical raw map dump is shipped.
const kolkataName=name=>name.trim().replace(/\bRd\.?$/i,'Road').replace(/Saltlake/i,'Salt Lake');
const kolkataPoints=points=>points.map(([name,...p])=>[kolkataName(name),...p]);
sectors.kolkataCentral=kolkataPoints([
 ['Howrah Station',-3.0,-1.0],['Howrah Bridge',-2.0,-.65,'bridge','lake'],['Burrabazar',-1.1,-.5],['Central Avenue',-.65,.1],['B.B.D. Bagh',-.5,.85],['Esplanade',0,1.95],['Jawaharlal Nehru Road',.15,2.8],['Park Street · Olypub',.85,3.1]
]);
sectors.kolkataNorth=kolkataPoints([
 ['Allen Kitchen',1.3,-3.0],['Shobhabazar',.95,-2.8],['Girish Park',.8,-1.55],['Central Avenue',.6,-.2],['Bowbazar',.5,.75],['Esplanade',0,1.95],['Park Street · Olypub',.85,3.1]
]);
sectors.kolkataEast=kolkataPoints([
 ['Salt Lake Sector V',8.2,-1.5,'','tech'],['Mahishbathan',9.35,-1.3],['Major Arterial Road',10.7,-1.5,'flyover','tech'],['Biswa Bangla Gate',11.3,-2.05,'','tech'],['Eco Park',11.1,-4.1,'','lake']
]);
sectors.kolkataSouth=kolkataPoints([
 ['Kolkata Centre for Creativity',5.1,8.8],['EM Bypass',4.9,7.4,'flyover','tech'],['Ruby Crossing',4.0,7.1,'crossing'],['Rashbehari Avenue',2.6,6.75],['Gariahat',1.7,6.4],['Skinny Mo’s Jazz Club',.7,5.6,'','local'],['Oudh 1590 · Deshapriya Park',-.1,6.4,'','local']
]);
defineRoute('kol-howrah','Howrah Bridge to Park Street',5,sectors.kolkataCentral,3.8,7.1,'KOL','sky0','city','A fictional sprint across the Hooghly and into central Kolkata, ending near Olypub on Park Street.',{urban:true,lanes:2,traffic:117,turns:1.12});
defineRoute('kol-north','North Kolkata Food Run',5,sectors.kolkataNorth,3.2,6.2,'KOL','sky0','local','Collect a fictional order near Allen Kitchen and head south through Central Avenue and Esplanade.',{urban:true,lanes:2,traffic:109,turns:1.22});
defineRoute('kol-newtown','Salt Lake to New Town',5,sectors.kolkataEast,4.0,8.0,'KOL','sky2','tech','Sector V, Mahishbathan, Major Arterial Road, Biswa Bangla Gate and Eco Park. Simplified gameplay alignment.',{lanes:3,traffic:105,turns:.88});
defineRoute('kol-south','South Kolkata Culture Drive',5,sectors.kolkataSouth,4.5,9.2,'KOL','sky0','city','Drive from the KCC area past EM Bypass and Gariahat towards Skinny Mo’s and Deshapriya Park.',{urban:true,lanes:2,traffic:108,turns:1.17});
// Geometry of this VIP Road and Salt Lake grid is intentionally compressed.
sectors.kolkataVIP=kolkataPoints([
 ['Ultadanga',3.8,-2.25],['Lake Town Clock Tower',4.6,-3.5],['VIP Road',5.5,-4.15],['Baguiati',6.9,-5.3],['Teghoria',7.9,-6.4],['Haldiram Crossing',8.6,-7.3,'flyover']
]);
sectors.kolkataSaltLake=kolkataPoints([
 ['Salt Lake Stadium',4.3,2.0,'','lake'],['Broadway',5.5,1.1,'','local'],['City Centre Salt Lake',5.1,-.6,'','local'],['Central Park',6.25,-.65,'','lake'],['Karunamoyee',7.0,-.65,'crossing'],['Salt Lake Sector V',8.2,-1.5,'','tech']
]);
defineRoute('kol-vip','VIP Road · Baguiati',5,sectors.kolkataVIP,4.1,7.4,'VIP','sky0','city','Follow VIP Road from Ultadanga past the Lake Town Clock Tower and Baguiati towards Haldiram Crossing.',{urban:true,lanes:3,traffic:123,turns:1.0});
defineRoute('kol-saltlake','Salt Lake · Stadium to Sector V',5,sectors.kolkataSaltLake,3.6,6.0,'KOL','sky0','local','An illustrated Salt Lake grid drive through green blocks, Central Park and Karunamoyee to Sector V.',{urban:true,lanes:2,traffic:104,turns:1.25});
function runRoute(index,longDrive,section=null,reverse=false){
 const route=routes[index],fullLength=Math.round(1000*(longDrive?route.longKm:route.km));
 const last=route.points.length-1;
 let from=section?.route===index?section.from:0,to=section?.route===index?section.to:last;
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to>last||from>=to){from=0;to=last}
 const custom=from>0||to<last,origin=Math.round(route.at[from]*fullLength),length=Math.round(route.at[to]*fullLength)-origin;
 const marks=route.at.slice(from,to+1).map(a=>Math.round(a*fullLength)-origin);
 const span=route.at[to]-route.at[from];
 const seg={...route,length,custom,longDrive,from,to,origin,marks,reverse:!!reverse};
 if(custom)Object.assign(seg,{km:route.km*span,longKm:route.longKm*span,loop:false,
  stops:route.stops.slice(from,to+1),points:route.points.slice(from,to+1),at:marks.map(z=>z/length)});
 // Keep section indices in catalogue order for URLs, GPS anchors and saves.
 // Only the travelled sequence changes direction.
 if(reverse){
   seg.points=seg.points.slice().reverse();
   seg.stops=seg.stops.slice().reverse();
   seg.marks=marks.slice().reverse().map(m=>length-m);
   seg.at=seg.marks.map(m=>m/length);
   if(!custom&&['cooke','bsf','sol55','sapa'].includes(seg.id))seg.name=route.name.split(' to ').reverse().join(' to ');
   seg.about=(seg.loop?'Anticlockwise from '+seg.stops[0]+' via '+seg.stops[1]:seg.stops[0]+' → '+seg.stops.at(-1))+
    (route.concept||route.id==='square'?' · Fictional route':'');
 }
 return seg
}
const kannada={
 'Kengeri':'ಕೆಂಗೇರಿ','Kumbalgodu':'ಕುಂಬಳಗೋಡು','Kaniminike Toll':'ಕಣಿಮಿಣಿಕೆ ಟೋಲ್',
 'Bidadi':'ಬಿಡದಿ','Ramanagara':'ರಾಮನಗರ','Channapatna':'ಚನ್ನಪಟ್ಟಣ','Maddur':'ಮದ್ದೂರು',
 'Mandya':'ಮಂಡ್ಯ','Gananguru Toll':'ಗಣಂಗೂರು ಟೋಲ್','Srirangapatna':'ಶ್ರೀರಂಗಪಟ್ಟಣ',
 'Mysuru':'ಮೈಸೂರು','Gokulam':'ಗೋಕುಲಂ','SAPA':'ಸಾಪಾ',
 'Adugodi':'ಆಡುಗೋಡಿ','Madiwala':'ಮಡಿವಾಳ','Kudlu Gate':'ಕೂಡ್ಲು ಗೇಟ್',
 'Cooke Town':'ಕುಕ್ ಟೌನ್','Frazer Town':'ಫ್ರೇಜರ್ ಟೌನ್','Ulsoor Lake':'ಹಲಸೂರು ಕೆರೆ','Trinity Circle':'ಟ್ರಿನಿಟಿ ವೃತ್ತ','Victoria Layout':'ವಿಕ್ಟೋರಿಯಾ ಲೇಔಟ್','Ejipura':'ಈಜಿಪುರ','Sony World':'ಸೋನಿ ವರ್ಲ್ಡ್','Koramangala 5th Block':'ಕೋರಮಂಗಲ ೫ನೇ ಬ್ಲಾಕ್','Shivajinagar':'ಶಿವಾಜಿನಗರ','Cubbon Road':'ಕಬ್ಬನ್ ರಸ್ತೆ','Lavelle Road':'ಲ್ಯಾವೆಲ್ಲೆ ರಸ್ತೆ','Indiranagar':'ಇಂದಿರಾನಗರ','Domlur Flyover':'ದೊಮ್ಮಲೂರು ಮೇಲ್ಸೇತುವೆ',
 'Hebbal':'ಹೆಬ್ಬಾಳ','Kempapura':'ಕೆಂಪಾಪುರ','Veerannapalya':'ವೀರಣ್ಣನಪಾಳ್ಯ','Manyata Tech Park':'ಮಾನ್ಯತಾ ಟೆಕ್ ಪಾರ್ಕ್','Nagawara':'ನಾಗವಾರ','HBR Layout':'ಎಚ್ ಬಿ ಆರ್ ಲೇಔಟ್','Hennur':'ಹೆಣ್ಣೂರು','Kalyan Nagar':'ಕಲ್ಯಾಣ ನಗರ','Banaswadi':'ಬಾಣಸವಾಡಿ','Horamavu':'ಹೊರಮಾವು','Ramamurthy Nagar':'ರಾಮಮೂರ್ತಿ ನಗರ','Kasturi Nagar':'ಕಸ್ತೂರಿ ನಗರ','Tin Factory':'ಟಿನ್ ಫ್ಯಾಕ್ಟರಿ','KR Puram':'ಕೆ ಆರ್ ಪುರಂ','Mahadevapura':'ಮಹದೇವಪುರ','Doddanekundi':'ದೊಡ್ಡನೆಕ್ಕುಂದಿ','Marathahalli':'ಮಾರತಹಳ್ಳಿ','Bellandur':'ಬೆಳ್ಳಂದೂರು','Iblur':'ಇಬ್ಬಲೂರು','Agara Lake':'ಅಗರ ಕೆರೆ','HSR Layout':'ಎಚ್ ಎಸ್ ಆರ್ ಲೇಔಟ್','Silk Board':'ಸಿಲ್ಕ್ ಬೋರ್ಡ್','BTM Layout':'ಬಿ ಟಿ ಎಂ ಲೇಔಟ್','Jayadeva':'ಜಯದೇವ','JP Nagar':'ಜೆ ಪಿ ನಗರ','Nayandahalli':'ನಾಯಂಡಹಳ್ಳಿ','Hebbal Lake':'ಹೆಬ್ಬಾಳ ಕೆರೆ','Yelahanka':'ಯಲಹಂಕ','Jakkur Cross':'ಜಕ್ಕೂರು ಕ್ರಾಸ್','Kodigehalli':'ಕೊಡಿಗೇಹಳ್ಳಿ','Hoskote':'ಹೊಸಕೋಟೆ','Devanahalli':'ದೇವನಹಳ್ಳಿ','Doddaballapur':'ದೊಡ್ಡಬಳ್ಳಾಪುರ','KIA Terminal 2':'ವಿಮಾನ ನಿಲ್ದಾಣ','Electronic City':'ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ','KR Puram Bridge':'ಕೆ ಆರ್ ಪುರಂ ಸೇತುವೆ','Bommanahalli':'ಬೊಮ್ಮನಹಳ್ಳಿ','Hosur Road':'ಹೊಸೂರು ರಸ್ತೆ','Mysuru Road':'ಮೈಸೂರು ರಸ್ತೆ'
};
// Continuous profiles for ramps, underpasses and long expressway decks.
function course(route){
 if(route.reverse){
   // Walk the canonical road backwards and mirror its lateral axis. Keep
   // the slopes, flyover spans, bridge cables and themes at the same sites.
   const path=course(runRoute(route.i,route.longDrive));
   const start=route.origin+route.length,n=route.length+600;
   const out={};
   for(const name of ['x','y','heading','curve','elev'])out[name]=new Float32Array(n);
   for(let z=0;z<n;z++){
     const k=Math.max(0,start-z);
     out.x[z]=path.x[start]-path.x[k];
     out.y[z]=path.y[k];out.elev[z]=path.elev[k];
     out.heading[z]=path.heading[k];
     out.curve[z]=z?out.heading[z]-out.heading[z-1]:0
   }
   out.features=path.features.filter(f=>f.from<=start&&f.to>start-n).reverse()
    .map(f=>({...f,from:start-f.to,to:start-f.from,mid:start-f.mid}));
   out.landscape=path.landscape.slice(route.from,route.to+1).reverse().map(f=>({...f,z:start-f.z}));
   return out
 }
 if(route.custom){
  // Reuse the exact bends and inclines of the selected section.
  const full=course(runRoute(route.i,route.longDrive)),start=route.origin,end=start+route.length+600;
  const slice={};
  for(const key of ['x','y','heading','curve','elev'])slice[key]=full[key].slice(start,end);
  slice.features=full.features.filter(f=>f.from<end&&f.to>=start).map(f=>({...f,from:f.from-start,to:f.to-start,mid:f.mid-start}));
  slice.landscape=full.landscape.slice(route.from,route.to+1).map(f=>({...f,z:f.z-start}));
  return slice
 }
 const {length,turns,marks,points,deck}=route,n=length+600;
 const x=new Float32Array(n),y=new Float32Array(n),heading=new Float32Array(n),curve=new Float32Array(n),elev=new Float32Array(n),features=[],landscape=[];
 const phase=route.i*2.431, f=turns*(route.longDrive?.82:1);
 function add(from,to,high,ramp,kind,title){
  const z0=Math.max(0,Math.round(from)),z1=Math.min(n-1,Math.round(to)),r=Math.min((z1-z0)*.48,ramp);
  features.push({from:z0,to:z1,high,kind,title,mid:(z0+z1)*.5});
  if(high===0)return;
  for(let z=z0;z<=z1;z++){
    const u=clamp(Math.min(z-z0,z1-z)/r,0,1),v=high*u*u*(3-2*u);
    if(Math.abs(v)>Math.abs(elev[z]))elev[z]=v
  }
 }
 if(deck==='double'||deck==='elevated')add(20,length-45,deck==='double'?8.6:10,185,deck,route.name);
 if(deck==='airport')add(marks[4]-100,Math.min(length-35,marks[6]+110),8.8,155,'elevated','Yelahanka elevated road');
 for(let j=0;j<points.length;j++){
   const [name,,,kind,theme]=points[j],z=marks[j],gap=Math.min(j>0?z-marks[j-1]:Infinity,j<points.length-1?marks[j+1]-z:Infinity);
   landscape.push({z,theme:theme||route.theme});
   if(!kind||deck==='airport'&&(j===5||j===6))continue;
   let size=Math.min(kind==='bridge'?300:kind==='interchange'?245:route.longDrive?218:173,gap*.47);
   const mid=j===0?Math.min(size+10,gap*.32):j===points.length-1?z-Math.min(size+10,gap*.32):z;
   if(j===0||j===points.length-1)size=Math.min(size,gap*.31);
   const h=kind==='underpass'?-Math.min(5.1,size*.043):kind==='bridge'?10:kind==='interchange'||kind==='flyover'?Math.min(8.3,size*.05):0;
   add(mid-size,mid+size,h,size*(kind==='bridge'?.56:.8),kind,name)
 }
 // The stayed span must run straight. Otherwise the road curves away
 // under a straight tension cable, making the cable cut across the lanes.
 const bridge=features.find(a=>a.kind==='bridge');
 const tangent=z=>(.38*Math.sin(z/115+phase)+.208*Math.sin(z/65+.5*phase)+.09*Math.sin(z/37+1.1+phase));
 if(bridge)bridge.span=Math.min(112,(bridge.to-bridge.from)*.20);
 const trace=route.id==='nice'?niceRoad.shape(route):null;
 // Interpolate gentle bends between the signed junctions.
 for(let z=0;z<n;z++){
   const a=z*f;
   heading[z]=trace?trace(z,tangent(a)):tangent(a)*Math.min(1,z/130);
   if(bridge){
     const k=clamp((Math.abs(z-bridge.mid)-bridge.span-12)/155,0,1);
     const bearing=tangent(bridge.mid*f);
     heading[z]=bearing+(heading[z]-bearing)*k*k*(3-2*k)
   }
   if(route.urban){
     // Tighter street-corner profiles with a finite approach and exit.
     for(let j=1;j<marks.length-1;j++){
       const t=(z-marks[j])/37;
       if(Math.abs(t)<2)heading[z]+=(j%2===0?1:-1)*.34*Math.sin(t*Math.PI/2)*Math.cos(t*Math.PI/4)**2
     }
   }
   x[z]=z?x[z-1]+heading[z]:0;
   curve[z]=z?heading[z]-heading[z-1]:0;
   y[z]=elev[z]+1.1*Math.sin(z/188+phase)+.71*Math.sin(z/73)+.35*Math.sin(z/48+phase)
 }
 features.sort((a,b)=>a.mid-b.mid);
 return {x,y,heading,curve,elev,features,landscape}
}
function lastPassed(marks,d){
 let i=0;while(i<marks.length-2&&marks[i+1]<=d)i++;return i
}
function featureAt(path,d){return path.features.find(f=>d>=f.from&&d<=f.to)}
function formatDistance(m){return m>=1000?(m/1000).toFixed(m>=10000?1:2)+' km':Math.ceil(m)+' m'}
function kmLabel(km){return km.toLocaleString('en-IN',{maximumFractionDigits:km<1?2:1})+' km'}

;
/* traffic.js */
// Painted at 2x once when the race loads. Each sprite's origin is top left.
function makeTraffic() {
  const cars = {};
  let g;
  function start(name,h) {
    const c=cars[name]=document.createElement('canvas');
    c.width=800; c.height=2*h;
    g=c.getContext('2d');
    g.scale(2,2);
    g.lineJoin='round'; g.lineCap='round';
  }
  function gradient(x,y,w,h,stops) {
    const fill=g.createLinearGradient(x,y,x+w,y+h);
    stops.forEach((s,i)=>fill.addColorStop(Array.isArray(s)?s[0]:i/(stops.length-1),Array.isArray(s)?s[1]:s));
    return fill;
  }
  const v=(y,h,...s)=>gradient(0,y,0,h,s);
  const u=(x,w,...s)=>gradient(x,0,w,0,s);
  const metal=()=>u(0,400,'#263444',[.08,'#c4cdce'],[.18,'#6b8291'],'#e6eee9',[.86,'#80929b'],[.965,'#e9c39c'],'#4c4245');
  const contour=()=>u(0,400,'#08101bcd',[.07,'#111e2c4b'],[.17,'#132b3c00'],[.73,'#ffffff00'],[.92,'#ffd08a3c'],'#241932a3');
  function draw(p,fill,edge,w) {
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(edge){g.strokeStyle=edge;g.lineWidth=w||1;g.stroke(p);}
  }
  const path=(d,...args)=>draw(new Path2D(d),...args);
  const line=(d,color,w=1)=>path(d,null,color,w);
  function box(x,y,w,h,r,...args) {
    const p=new Path2D(); p.roundRect(x,y,w,h,r);draw(p,...args);
  }
  function dot(x,y,r,...args) {
    const p=new Path2D();p.arc(x,y,r,0,2*Math.PI);draw(p,...args);
  }
  function word(t,x,y,size,c,w=350,bold=900) {
    g.font=bold+' '+size+'px Arial, sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(t,x,y,w);
  }
  function pair(fn) {
    fn();g.save();g.translate(400,0);g.scale(-1,1);fn();g.restore();
  }
  function clip(d,fn){g.save();g.clip(new Path2D(d));fn();g.restore();}
  function glass(d,y,h) {
    path(d,v(y,h,'#a8bdc5','#526378','#1d2b3d','#0a1826','#19273a'),'#0b1119',6);
    clip(d,()=>{
      path('M0 '+y+' h160 l-94 '+h+' H0Z M180 '+y+' h24 l-90 '+h+' H88Z','#cadaee12');
      path('M330 '+y+' h170 v'+h+' H230Z',v(y,h,'#ffe4b695','#ffab642a','#cb8c5e00'));
      box(0,y,400,3,0,'#fff8d492');
    });
  }
  // Paint the interior under the reflected sky. Cache the details in the
  // sprite, including the subtle, seeded grit thrown up by the rear tyres.
  function passenger(x,y,r,coat){
    box(x-r*.47,y+r*.42,.94*r,1.26*r,1,'#111a23');
    g.save();g.translate(x,y);g.scale(r,r);
    path('M-.97 .07C-.98 -.79 -.59 -1.07 .14 -1.08C.78 -1.04 .96 -.47 .88 -.14L1.02 .06L.94 .42L.8 .43Q.68 .97 .34 1.07L-.36 1.04L-.8 .49L-.92 .51L-1 .23Z','#0a111a');
    g.restore();
    g.save();g.translate(x,y);g.scale(r,r);
    path('M-1.89 4V2.2Q-1.85 1.74 -1.22 1.51L-.51 1.17Q-.12 1.42 .51 1.14L1.44 1.53Q1.85 1.71 1.92 2.45V4Z',coat);
    g.restore();
    line('M'+(x-r*.83)+' '+(y-r*.44)+'q'+(r*.53)+' '+(-r*.88)+' '+(r*1.27)+' '+(-r*.37),'#ffffff21',1.8)
  }
  function grit(y,h){
    g.save();g.globalCompositeOperation='source-atop';
    box(0,y,400,h,0,v(y,h,'#94683a00','#ad78441a','#d5ad8144'));
    let n=569;const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
    for(let i=0;i<370;i++){
      const px=rand()*400,py=y+h*(1-rand()**2);
      g.fillStyle=rand()>.46?'#59442d44':'#e5cea953';
      g.fillRect(px,py,.7+rand()*2.3,.4+rand()**4*3.6)
    }
    g.restore()
  }
  function tire(x,y,w,h) {
    box(x,y,w,h,8,u(x,w,'#242738','#070810','#131726','#0a0b10','#292937'),'#04070b',2);
    for(let i=1;i<5;i++)box(x+w*i/5,y+2,1.8,h-4,1,'#050509');
    for(let i=9;i<h-4;i+=8)line('M'+(x+3)+' '+(i+y)+' l'+(w/2-3)+' -5 l'+(w/2-3)+' 5','#00020967',2);
  }
  function base(x,y,w,h) {
    box(x+15,y+1,370-x*2,h*.66,15,'#0a0d14');
    box(x+10,y+h*.53,380-2*x,h*.16,4,v(y+h*.53,h*.16,'#2f3542','#080913'));
    pair(()=>tire(x,y,w,h));
  }
  function plate(x,y,w,t) {
    const h=.23*w;
    box(x-2,y-2,w+4,h+4,3,'#12151d','#858a88');
    box(x,y,w,h,2,v(y,h,'#d79413','#ffeb6d','#f7b722'));
    box(x+1,y+1,w*.055,h-2,1,'#254786');
    word(t,x+w*.527,y+.765*h,.74*h,'#191720',w*.87);
  }
  function lamp(x,y,w,h,paint='#ff1032'){
    box(x,y,w,h,Math.min(w,h)*.24,v(y,h,'#a61b2c',paint,'#ff3b35','#a00423'),'#330c1c',2);
    box(x+2,y+2,w-4,h*.18,1,'#ffddb98c');
    box(x+3,y+h*.47,w-6,h*.25,1,'#ff9a63');
  }
  const steel='#283342', black='#0b111a', white='#f2f5f4', gold='#ffd243';

  // Bengaluru green and yellow auto rickshaw
  start('auto',500);
  base(21,395,50,104);
  pair(()=>{
    box(11,352,65,68,26,'#243441',black,4);
    line('M16 410Q18 357 49 356','#606e74',4);
  });
  const canopy='M12 287 Q0 262 1 240 L7 63 Q10 18 43 13Q200 -11 357 13 Q390 18 393 63L399 240Q400 262 388 287Z';
  path(canopy,u(1,398,'#714216',[.06,'#e99c02'],[.18,'#ffbf03'],'#facc09',[.88,'#ffc819'],[.96,'#ffed89'],'#b27006'),steel,2);
  clip(canopy,()=>{
    box(0,0,400,247,0,v(0,247,'#fff4b3ab','#ffc20b00','#eba30b00','#ff8b0011','#ab510855'));
    pair(()=>{
      line('M58 11 Q41 40 41 87 L41 144 Q36 205 51 264','#7543097a',2);
      line('M62 11 Q45 40 45 87 L45 144 Q40 205 55 264','#ffe89795',2);
      path('M15 252L38 185L24 249L33 254L47 205L43 264Z','#9e490830');
    });
    line('M11 56 Q180 35 389 56','#bc710e',3);
    line('M11 53 Q180 32 389 53','#ffe278',3);
  });
  box(75,77,250,117,39,'#ca7803','#ffde83',3);
  glass('M117 87H283Q314 87 314 117V153Q314 182 283 182H117Q86 182 86 153V117Q86 87 117 87Z',87,95);
  clip('M117 87H283Q314 87 314 117V153Q314 182 283 182H117Q86 182 86 153V117Q86 87 117 87Z',()=>{
    path('M99 109L173 115L177 163H108Z M302 106L220 114L219 168H286Z',v(102,66,'#688b91','#b8b597','#524132'));
    line('M98 94L139 175M303 95L267 177M102 113H299','#131b1b',6);
    passenger(202,134,19,'#55473a');
    passenger(126,156,20,'#1b242e');
    path('M86 85H314V176L276 172L251 158L155 152L86 165Z',v(87,88,'#9daeb896','#34435a66','#13212c35'))
  });
  // Reflective strips along the hood and yellow commercial number panel.
  pair(()=>{
    path('M32 209H121L132 224H40Z','#de291f','#a94b14',2);
    line('M43 212H119','#ff847a',3);
  });
  box(156,203,88,32,5,'#fdd038','#7e4807',2);
  word('KA 05',200,227,22,black,76);
  box(19,249,362,177,27,u(20,360,'#064e44',[.1,'#009d65'],[.23,'#00a85f'],'#00a158',[.87,'#039656'],[.96,'#21b368'],'#075034'),black,3);
  box(7,245,386,19,7,v(245,19,'#8e5613','#463112','#1e1816','#0a100c'));
  for(let x=27;x<390;x+=25)dot(x,254,2.7,'#988671');
  box(76,279,248,122,12,v(280,120,'#0dbe70','#009852','#008a51','#007b50'),'#00523e',3);
  for(let j=0;j<4;j++) {
    const y=306+j*10;
    box(106,y,188,6,3,'#004235','#2ec478',1.5);
    box(106,y,188,3,1,'#00292a');
  }
  word('B A J A J',200,298,15,'#f8ffff');
  plate(136,357,128,'KA 05 R 2841');
  pair(()=>{
    box(29,297,37,91,12,black,'#858d84',2);
    lamp(34,301,27,29,'#ff8714');lamp(34,335,27,31);
    box(34,370,27,12,4,'#d2d1c5');
    box(85,410,18,28,3,steel,black,2);
  });
  box(25,413,350,18,8,v(413,18,'#0d1017','#444e57','#080b10','#0f0e10'),black,3);
  box(63,435,274,7,3,metal(),'#16171b',1.5);

  line('M85 252L84 205M320 249L321 201','#422e2240',2);
  grit(330,109);
  // Bengaluru BMTC. Keep the blue roof, waistband and large fleet lettering
  // visible at a distance so it reads differently from the yellow school coach.
  // Shared structure and lamps, distinct local paint, fleet markings and plates.
  for(const del of [false,true]){
  start(del?'delbus':'bus',485);
  base(46,404,52,80);
  box(2,2,396,445,31,del?v(2,445,'#ffd7b9','#e7342f','#862120','#a11d20'):v(2,445,'#499cff',[.08,'#1161d7'],[.46,'#0043b3'],[.59,'#1a7bf1'],[.85,'#0647ca'],'#022866'),steel,3);
  box(2,5,396,441,28,contour());
  line('M32 10Q200 4 368 10',del?'#ffcdad':'#86c2ff',4);
  box(17,19,366,222,19,'#0a1c33','#00276d',4);
  glass('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',75,152);
  box(93,27,214,37,3,'#110f12','#445260',2);
  word('CITY SERVICE',200,54,25,'#ffb838',192);
  for(let x=96;x<306;x+=4)box(x,30,1,31,0,'#15160955');
  for(let y=201;y<228;y+=10)box(33,y,334,4,1,'#02090e88');
  pair(()=>{
    lamp(22,26,37,14);
    line('M32 69L367 69','#4e6471',1);
    path('M30 82L146 119V157L30 191Z',v(83,108,'#9bb6c6','#596976','#9d9475'));
    line('M33 109L150 132 M67 90V185M112 101V177','#101c26',5);
    line('M78 221V81M107 79L158 118','#d1cb9b',3);
    line('M127 123V203','#4f5251',3);
    line('M82 100H49V185','#263442',5);
    box(45,167,80,40,10,'#152435');
    line('M47 175Q49 167 58 167H108','#42505e',2);

  });
  clip('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',()=>{
  path('M94 75H306L247 124H154Z',v(75,49,'#203040','#38414a','#262a31'));
  path('M121 75L161 110H167L143 75Z M263 75L229 110H235L282 75Z','#f8f4bb96');
  box(154,121,92,25,2,'#8494a2');
  passenger(232,143,12,'#2a3946');passenger(174,145,13,'#192537');
  passenger(99,156,23,'#383842');passenger(264,161,19,'#463a38');passenger(325,174,19,'#101a26');
  box(31,191,338,9,1,'#0d1520');
  line('M31 192H369','#9bacb54a',2);
  path('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',v(75,151,'#a4b8ce8a','#4b648668','#18203526','#08101a5a'));
  path('M32 75H164L69 213H32Z M208 75H244L173 222H143Z','#b2d8f826');
  line('M34 76H366','#fff4bfcc',2);
  });
  box(3,247,394,161,1,del?v(247,161,'#f75943','#d43130','#bd2526','#7c141a'):v(247,161,'#267df5','#0956e5','#0746cf','#03318a'));
  path('M3 252Q125 278 197 261T397 253V265Q280 255 197 273T3 264Z','#f4faff');
  box(3,248,394,160,0,contour());
  box(63,289,274,117,6,del?v(289,117,'#c42325','#9d1920','#71121a'):v(289,117,'#1464ec','#0348cc','#023599'),'#05286e',2);
  line('M70 292H330','#4b9aff',2);
  word(del?'DTC':'BMTC',200,343,48,'#ffffff',195);
  pair(()=>{
    box(75,315,15,3,1,metal());
    line('M11 283H389 M7 405H393','#012358',1.1);
    for(let y=0;y<3;y++)box(105,295+y*4,93,2.1,1,'#0f306a');
    box(21,274,56,5,1,'#f1f7ff94');
    box(27,49,28,7,3,'#d78b26');
    box(40,447,73,31,2,'#121318a1');
    line('M15 88V242 M17 266V293','#91c6ff63',2)
  });
  word(del?'DL 1P     •     1046':'KA 57     •     1046',200,284,11,'#e0eaff',96);
  box(243,401,33,4,1,steel);

  for(let y=360;y<400;y+=7)box(79,y,242,4,1,'#001d54','#4688ee',.8);
  box(2,410,396,35,10,v(410,35,'#3279ef','#063988','#03286e','#0f1625'),black,2);
  plate(147,414,106,del?'DL 1P C 1046':'KA 57 F 1046');
  pair(()=>{
    box(16,297,35,103,14,'#151925','#67788c',2);
    lamp(21,303,25,21,'#ff8a00');lamp(21,328,25,32);
    box(21,365,25,13,3,'#d5e0d9');lamp(21,383,25,11);
    box(23,419,95,10,2,'#dd3236',black,2);
    dot(75,328,3,metal());
  });

  grit(346,99);
  }
  // Kolkata blue-and-yellow city bus, with fictional destination boards.
  start('kolbus',485);
  base(46,404,52,80);
  box(2,2,396,445,31,v(2,445,'#ffdf81',[.08,'#d4a23a'],[.46,'#c59b38'],[.59,'#edc054'],[.85,'#d1a844'],'#765822'),steel,3);
  box(2,5,396,441,28,contour());
  line('M32 10Q200 4 368 10','#fff0b2',4);
  box(17,19,366,222,19,'#0a1c33','#00276d',4);
  glass('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',75,152);
  box(93,27,214,37,3,'#110f12','#445260',2);
  word('KOLKATA',200,54,25,'#ffb838',192);
  for(let x=96;x<306;x+=4)box(x,30,1,31,0,'#15160955');
  for(let y=201;y<228;y+=10)box(33,y,334,4,1,'#02090e88');
  pair(()=>{
    lamp(22,26,37,14);
    line('M32 69L367 69','#4e6471',1);
    path('M30 82L146 119V157L30 191Z',v(83,108,'#9bb6c6','#596976','#9d9475'));
    line('M33 109L150 132 M67 90V185M112 101V177','#101c26',5);
    line('M78 221V81M107 79L158 118','#d1cb9b',3);
    line('M127 123V203','#4f5251',3);
    line('M82 100H49V185','#263442',5);
    box(45,167,80,40,10,'#152435');
    line('M47 175Q49 167 58 167H108','#42505e',2);

  });
  clip('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',()=>{
  path('M94 75H306L247 124H154Z',v(75,49,'#203040','#38414a','#262a31'));
  path('M121 75L161 110H167L143 75Z M263 75L229 110H235L282 75Z','#f8f4bb96');
  box(154,121,92,25,2,'#8494a2');
  passenger(232,143,12,'#2a3946');passenger(174,145,13,'#192537');
  passenger(99,156,23,'#383842');passenger(264,161,19,'#463a38');passenger(325,174,19,'#101a26');
  box(31,191,338,9,1,'#0d1520');
  line('M31 192H369','#9bacb54a',2);
  path('M30 75H370V216Q370 227 359 227H41Q30 227 30 216Z',v(75,151,'#a4b8ce8a','#4b648668','#18203526','#08101a5a'));
  path('M32 75H164L69 213H32Z M208 75H244L173 222H143Z','#b2d8f826');
  line('M34 76H366','#fff4bfcc',2);
  });
  box(3,247,394,161,1,v(247,161,'#2b6fa4','#1f5f98','#245b8b','#1d385b'));
  path('M3 252Q125 278 197 261T397 253V265Q280 255 197 273T3 264Z','#edc34b');
  box(3,248,394,160,0,contour());
  box(63,289,274,117,6,v(289,117,'#245e94','#194a78','#173a61'),'#05286e',2);
  line('M70 292H330','#7fa2c5',2);
  word('KOLKATA',200,343,33,'#ffffff',195);
  pair(()=>{
    box(75,315,15,3,1,metal());
    line('M11 283H389 M7 405H393','#012358',1.1);
    for(let y=0;y<3;y++)box(105,295+y*4,93,2.1,1,'#0f306a');
    box(21,274,56,5,1,'#f1f7ff94');
    box(27,49,28,7,3,'#d78b26');
    box(40,447,73,31,2,'#121318a1');
    line('M15 88V242 M17 266V293','#91c6ff63',2)
  });
  word('WB 04     •     1046',200,284,11,'#e0eaff',96);
  box(243,401,33,4,1,steel);

  for(let y=360;y<400;y+=7)box(79,y,242,4,1,'#001d54','#4688ee',.8);
  box(2,410,396,35,10,v(410,35,'#d3a547','#af7d23','#7a5119','#0f1625'),black,2);
  plate(147,414,106,'WB 04 F 1046');
  pair(()=>{
    box(16,297,35,103,14,'#151925','#67788c',2);
    lamp(21,303,25,21,'#ff8a00');lamp(21,328,25,32);
    box(21,365,25,13,3,'#d5e0d9');lamp(21,383,25,11);
    box(23,419,95,10,2,'#dd3236',black,2);
    dot(75,328,3,metal());
  });

  grit(346,99);
  // Local school coach with a split rear door, warning lamps and safety grille.
  start('school',508);
  base(40,428,55,79);
  const enamel=v(0,461,'#fff193',[.1,'#ffbd14'],[.35,'#ffdc28'],[.73,'#ffca07'],'#d57800');
  box(2,3,396,460,32,enamel,'#392913',4);
  box(3,6,394,452,31,contour());
  line('M34 11Q202 5 366 11','#fff9cd',5);
  box(71,20,258,53,6,'#ffe055','#372713',3);
  word('SCHOOL BUS',200,59,36,black,242);
  box(3,88,394,162,0,'#171e29');
  box(2,268,396,14,1,black);
  box(2,379,396,15,1,black);
  box(86,78,228,340,8,enamel,'#503713',3);
  pair(()=>{
    box(11,26,53,35,11,'#18171a','#775337',2);
    dot(26,43,11,'#ff322b','#470d14',3);
    dot(49,43,10,'#ff9c00','#713c13',2);
    line('M21 40L28 37M45 40L51 38','#fff4c6',3);
    glass('M14 105Q14 97 24 97H77V241H14Z',97,144);
    glass('M95 96Q95 89 104 89H196V241H95Z',89,152);
    box(18,184,52,47,8,'#101f32aa');
    box(102,177,72,48,10,'#101f32aa');
    for(let y=129;y<=222;y+=29){
      box(12,y,68,5,1,'#080e16');
      box(94,y,102,5,1,'#080e16');
      line('M96 '+y+'h98M14 '+y+'h62','#8d98a2',1);
    }
    for(let y=136;y<391;y+=200)box(76,y,19,32,3,steel,black,2);
    box(16,303,36,116,10,steel,black,3);
    lamp(21,310,26,25,'#ff901a');lamp(21,340,26,34);
    box(21,379,26,11,3,white);
    lamp(21,395,26,17);
    box(54,292,9,120,1,'#c62e1c');
  });
  box(109,250,182,23,1,'#932014');
  word('EMERGENCY EXIT',200,268,17,white,169);
  path('M155 280L213 374H98Z','#fff5d4','#be1d19',7);
  // School crossing pictogram.
  dot(150,313,7,black);dot(171,328,6,black);
  line('M149 325L143 343L130 358M143 343L154 348L156 363M135 332L149 325L163 341M171 338L168 349L163 362M168 349L180 362M161 341L172 338L181 345',black,6);
  box(231,292,62,18,6,'#362d22',black,2);
  box(237,295,51,6,2,metal());
  word('STOP',260,343,22,'#962012',82);
  word('FOR CHILDREN',261,362,13,black,87);
  box(96,389,208,11,2,'#d32c14');
  box(3,425,394,36,11,v(425,36,'#5a5b61','#1c232c','#11151e'),black,3);
  pair(()=>box(21,435,92,9,2,'#f3422a',black,2));
  plate(141,429,118,'KA 01 S 0261');

  // Decorated goods carrier
  start('truck',550);
  base(15,416,85,133);
  pair(()=>tire(54,417,39,132));
  dot(200,484,24,steel,black,4);
  path('M8 91 L17 37 L37 12 L108 4 L219 1 L363 10 L383 37L392 88L389 232H11Z',v(0,210,'#94a39c',[.19,'#344055'],'#202736','#3e4746','#0a111c'),black,2);
  pair(()=>{
    for(let i=0;i<5;i++)path('M'+(17+i*40)+' 27l13 34l-12 155h-15l11 -120Z','#0c111751');
    for(let i=0;i<3;i++)line('M'+(42+i*63)+' 16l-19 170','#adb6ae95',3);
    line('M13 44 L104 222L159 2','#d8b88f',2.5);
    line('M12 145L114 15L163 220','#c7a787',2.5);
  });
  box(4,155,392,268,5,'#84291a',black,3);
  for(let y=160;y<409;y+=30)box(8,y,384,29,1,v(y,29,'#ef8839','#bb4723','#b8481c','#ac3717','#872412'),'#562419',1);
  box(5,165,390,250,2,contour());
  box(32,181,336,78,2,'#0f6266','#fdbe2e',6);
  word('ALL   INDIA   PERMIT',200,232,32,'#ffeebc',297);
  pair(()=>{
    box(6,140,22,288,2,'#235561',black,2);
    box(10,142,4,282,1,gold);
    box(22,142,3,282,1,'#86b686');
    for(let y=164;y<413;y+=28)dot(18,y,4,'#dde5dd');
    for(let x=43;x<155;x+=32){
      path('M'+x+' 269l13 10l-13 10l-13 -10Z',gold);
      dot(x,279,4,'#184865');
    }
    box(35,354,96,11,1,'#fffceb');
    box(35,366,96,10,1,'#cd191c');
    for(let y=201;y<393;y+=165)box(5,y,36,11,2,'#5d4740',black,2);
    box(72,386,35,24,2,steel,black,2);
    box(83,373,12,36,3,metal(),black,2);
  });
  for(const [x,w,t] of [[98,108,'HORN'],[200,56,'OK'],[303,114,'PLEASE']]) {
    word(t,x+2,343,42,'#4c1518',w);word(t,x,339,42,x===200?gold:white,w);
  }
  box(6,417,388,49,6,'#182125',black,2);
  plate(141,428,118,'KA 01 T 1473');
  pair(()=>{
    lamp(11,425,43,28);lamp(58,425,28,28,'#ff7e13');
    box(28,459,119,43,4,'#12191c',black,3);
    dot(87,477,12,'#e59122'); dot(87,477,6,'#9c2818');
  });
  box(19,497,362,16,3,'#94331a',black,2);
  for(let x=21;x<378;x+=45)box(x,499,23,12,1,'#f8e2c8');

  function mirrors() {
    pair(()=>{
      path('M42 0Q20 -8 8 -3Q-3 2 3 16Q10 23 46 24L57 28V12Z',v(-4,31,'#e9eee9','#777f8a','#2d3d48','#1c242e'),black,2);
      line('M5 12L34 14','#fff2ca',3);
    });
  }
  function emblem(x,y) {
    g.save();g.translate(x,y);g.scale(.6,.6);
    path('M0 -15L17 -7L11 -2L-4 -9L18 5L0 15L-17 7L-11 2L4 9L-18 -5Z',v(-15,30,'#818b95','#ffffff','#5e6a76','#faffff'),steel,1.5);
    g.restore();
  }
  // Sedan taxi
  start('cab',292);
  base(31,218,42,73);
  g.save();g.translate(0,83);mirrors();g.restore();
  const body='M28 241Q15 231 21 185L23 143Q24 126 48 91L80 27Q89 10 110 8 Q200 -3 290 8Q311 10 320 27L352 91Q376 126 377 143L379 185Q385 231 372 241L337 254H63Z';
  path(body,v(1,255,'#fae7c6',[.1,'#fffffa'],[.4,'#d4e1ef'],[.49,'#fcf6e5'],[.56,'#a4b6c5'],[.71,'#d2d8db'],[.79,'#faf7e9'],[.94,'#acb7bc'],'#536675'),steel,2);
  path(body,contour());
  glass('M62 99L98 34Q103 24 119 24Q200 19 281 24Q297 24 302 34L338 99Q339 106 329 106H71Q61 106 62 99Z',21,88);
  clip('M62 99L98 34H302L338 99Z',()=>{
    path('M101 44L288 44L316 80L86 80Z',v(44,39,'#72929e','#bdc9c5','#76684c'));
    line('M134 35L116 86M258 32L283 93M112 45H294','#141f2b',8);
    box(186,48,28,8,3,'#16202c');
    passenger(248,65,14,'#353238');
    pair(()=>{
      box(92,70,52,31,11,'#202530');
      line('M97 77Q100 71 108 71H137','#526272',1.7)
    });
    path('M62 24H339V106H62Z',v(22,83,'#aabbccbf','#3c4e6188','#10213658','#09152487'));
    path('M99 21H269L194 78L84 94Z','#b8d7ea30');
    for(let y=41;y<102;y+=9)box(50,y,300,.9,0,'#b4846d60');
    pair(()=>box(92,78,62,35,15,'#111b2a'));
    box(169,90,62,11,3,'#571b26');
    box(173,93,54,3,1,'#ff5552');
  });
  box(163,1,74,20,6,v(1,20,'#ffff99','#ffc120'),'#202635',2);
  word('TAXI',200,17,17,black);
  line('M32 128Q200 117 368 128','#919da9',3);
  line('M45 124Q200 114 355 124',white,3);
  pair(()=>{
    line('M62 105L95 127L106 186Q107 195 125 195H200','#59636e',1.6);
    path('M27 133Q50 131 112 144L127 164L57 173Q25 173 26 164Z',v(133,40,'#9f112a','#fa1e37','#c50025','#730f29'),'#531a23',2);
    line('M34 144L104 151L112 160L55 164L39 158','#ff856a',5);
    path('M66 148L104 152L109 159L75 157Z','#ffe4d4');
    line('M91 141L98 168','#460a19',2);
    lamp(40,223,39,9);
  });
  path('M129 153H271L254 189H146Z',v(153,36,'#627080','#d4d9da'));
  box(128,149,144,6,3,metal(),'#66707c');
  emblem(200,137);
  plate(149,160,102,'KA 03 C 2648');
  path('M24 240L90 235L118 242H282L310 235L376 240L360 259L40 259Z',v(235,24,'#48545c','#152127','#0b0f14'),black,2);
  line('M42 238L88 237L117 244H283L312 237L358 238','#929ba0',2.5);
  box(295,245,40,14,7,'#111b27','#b6bcc2',2);

  pair(()=>{
    line('M37 141L74 144 M41 147L67 151 M54 169L81 165','#ffc4a4ac',1.5);
    line('M54 171L54 176L117 166','#20273075',2);
    line('M26 215Q130 201 199 207','#6d76865c',1.5);
    line('M75 195H90M77 199H90','#414546',1.4);
    dot(93,213,2.8,'#69707a')
  });
  grit(196,59);
  // Kolkata's rounded yellow taxi. The headroom, wide arches and chrome
  // bumper fit the cab's standard footprint and retain the common lamp anchors.
  start('kolcab',292);
  base(33,215,46,76);
  g.save();g.translate(0,76);mirrors();g.restore();
  const shell='M22 219L24 148Q26 119 55 105L74 54Q87 14 136 10Q200 5 264 10Q313 14 326 54L345 105Q374 119 376 148L378 219Q379 253 337 258H63Q21 253 22 219Z';
  path(shell,v(8,250,'#fff1a4','#ffcd35','#ec9c07','#ffd135','#dc870c','#814009'),steel,3);
  path(shell,contour());
  glass('M78 97L98 53Q105 32 132 32Q200 27 268 32Q295 32 302 53L322 97Q327 110 310 110H90Q73 110 78 97Z',33,77);
  passenger(155,72,16,'#374658');passenger(246,75,14,'#6e5741');
  path('M98 57Q106 31 143 33H272L202 79L77 102Z','#dbeefa32');
  box(152,1,96,23,5,'#192435','#ffd550',2);
  word('TAXI',200,19,20,'#ffdf54',78);
  line('M57 111Q200 122 343 111','#fffaca',3);
  path('M63 155Q85 123 149 122H251Q315 123 337 155L325 223Q302 241 98 241L75 223Z',v(122,118,'#ffec87','#eda20b','#ffc026','#e29102'),'#81520d',2);
  pair(()=>{
    path('M24 215Q11 118 61 111Q99 116 86 225Z',v(114,111,'#fff08c','#f2ba18','#de8b03','#944909'),'#87540b',2);
    line('M24 127Q48 113 80 135','#1e466a',9);
    box(37,139,32,72,14,metal(),steel,2);
    lamp(41,144,24,17,'#ff8b11');lamp(41,163,24,26);
    box(42,192,22,12,5,'#e8e9dd');
    box(84,200,26,9,4,'#ac2724',steel,1);
  });
  box(117,149,166,43,6,'#252929',metal(),3);
  plate(137,155,126,'WB 04 D 2876');
  box(166,136,68,6,3,metal(),steel,1);
  word('NO REFUSAL',200,214,15,'#20334b',136);
  box(20,227,360,29,12,v(227,29,'#eeeeda','#9baab2','#233242','#c2c7c0'),steel,2);
  pair(()=>box(79,218,19,44,6,metal(),steel,2));
  grit(205,57);
  // Silver compact van
  start('van',423);
  base(46,347,48,75);
  g.save();g.translate(0,133);mirrors();g.restore();
  const van='M28 352L25 193L45 36Q47 15 71 10Q200 -5 329 10Q353 15 355 36L375 193L372 352Q372 380 350 382H50Q28 380 28 352Z';
  path(van,v(0,382,'#f2f3ef',[.08,'#c1cbd3'],[.45,'#7c8b99'],[.57,'#d6e1e8'],[.6,'#f4ede3'],[.66,'#a7b3c1'],[.85,'#84929d'],[.9,'#7a8794'],'#334150'),steel,2);
  path(van,contour());
  glass('M65 52Q67 37 82 37Q200 31 318 37Q333 37 335 52L350 185Q352 201 335 201H65Q48 201 50 185Z',36,165);
  pair(()=>{
    box(99,132,72,55,14,'#09141faf');
    line('M57 17Q46 22 45 44L28 207M63 205V330Q63 344 76 344H200','#374552',2);
    box(30,217,27,118,6,black,steel,2);
    lamp(32,219,23,37,'#ff9209');lamp(32,258,23,39);
    box(32,299,23,17,2,'#c9d5d8');
    lamp(32,318,23,15);
  });
  line('M200 193L113 162M89 153L226 165','#0a1119',6);
  dot(200,193,5,black);
  lamp(163,15,74,12);
  emblem(200,223);
  box(112,248,176,63,6,v(248,63,'#49505a','#81909c','#a0a8ad'),'#637079');
  box(110,245,180,13,4,v(245,13,'#394650','#111b28','#0c1116'));
  plate(144,270,112,'KA 02 V 3012');
  word('EECO',89,256,9,steel,33);
  box(24,349,352,39,10,v(349,39,'#495766','#303a46','#17222c','#0f1519'),black,2);
  pair(()=>lamp(43,359,42,12));

  // A city scooter, seen over the rear wheel. With the mirrors included,
  // 400 by 840 drawing units project to 0.86 by 1.81 metres on the road.
  for (const kind of ['bike','swiggy','zomato','zepto','blinkit']) {
  start(kind,840);
  const delivery=kind!=='bike', orange=kind==='swiggy', purple=kind==='zepto', yellow=kind==='blinkit';
  const [dark,baseCoat,light,trim]=yellow
    ? ['#ab6911','#ffd51e','#fff178','#fff8b9']
    : purple
    ? ['#320361','#7816da','#af57ff','#ff5cb6']
    : orange
    ? ['#9a2e03','#ff6109','#ff9940','#ffca87']
    : ['#821223','#e91939','#ff4255','#ffa79f'];
  const rubber='#080c12', denim='#172439', shell='#13202e';
  const alloy=(x,w)=>u(x,w,'#38404a','#99a5ae','#ebebdf','#4a5359','#23282e');
  // Mirror stalks and grips sit in front of the rider, partly behind the arms.
  pair(()=>{
    line('M82 313L66 253L42 227',rubber,10);
    line('M80 307L64 254L43 228','#8e9398',3);
    path('M8 196Q4 199 4 217Q5 239 32 242L60 237Q73 227 65 210Q43 194 8 196Z',rubber,steel,3);
    path('M11 200Q8 224 19 233Q38 240 60 231Q66 219 59 211Q38 201 11 200Z',
      v(199,38,'#e8ebdc','#718496','#34495e','#172536'));
    line('M14 204Q29 204 42 209','#ecfbff',3);
    box(18,295,85,19,8,v(295,19,'#394354',rubber,'#343946'),rubber,3);
    box(18,295,9,19,4,alloy(17,11),rubber,2);
    path('M32 287Q44 276 61 285L82 299L81 331L60 328L37 310L31 304Z',v(282,42,'#55535b','#202631','#0b1016'),rubber,2);
  });
  // Delivery fleet uses battery scooters with compact hub motors and no exhaust.
  tire(166,634,68,204);
  if(delivery){
    pair(()=>{
      path('M172 637L147 623L132 671L141 734L167 761L178 748L164 713Z',
        u(132,38,'#202934','#697682','#222d38','#0b0e16'),rubber,4);
      line('M161 745L149 723L144 692','#98bcc6',3);
      dot(159,738,10,alloy(150,20),rubber,3);
      dot(159,738,4,rubber);
    });
  }else{
  path('M163 656L128 615L99 632L111 730L153 767L179 754Z',
    u(108,67,'#515866','#222a36','#111620'),rubber,5);
  box(117,669,37,67,9,v(670,68,'#58616e','#181f2a','#0c141f'),'#0d1520',4);
  for(let i=0;i<6;i++)line('M120 '+(679+8*i)+'l30 6','#111824',4);
  dot(152,750,10,alloy(142,20),rubber,3);
  dot(152,750,4,rubber);
  line('M257 643L251 736L225 748','#101720',17);
  path('M246 645Q283 620 303 654L298 725Q295 749 261 749Q238 738 240 709Z',
    alloy(240,62),rubber,5);
  box(249,657,45,72,18,u(249,43,'#141a21','#4a4d52','#242c37','#0b0f18'),rubber,3);
  dot(271,693,16,'#0e121a','#989896',4);dot(271,693,12,'#04060b');
  line('M255 649L293 647','#faf7e0',3);
  }
  pair(()=>{
    line('M154 598L147 712',rubber,15);
    for(let i=0;i<8;i++)line('M136 '+(620+i*9)+'l24 4','#85888a',4);
    line('M149 609L139 680','#c6cfcd90',2);
    box(56,624,100,18,7,v(625,17,'#646b70','#151c26','#080c13'),rubber,3);
  });
  // Folded jeans, cuffs and two shoes on the footboard.
  pair(()=>{
    path('M128 382Q74 382 61 434Q49 484 68 564L69 597L119 602L134 526Q151 457 194 450L200 404Z',
      u(55,91,'#141e31','#43536a','#27374d','#112037','#090f1b'),rubber,4);
    line('M71 422Q57 461 71 502L80 573','#88a1b3',2.5);
    line('M76 449L111 462 M65 493L102 478 M73 534L102 522 M70 549L103 555','#0e1623aa',6);
    line('M70 496L96 484 M73 537L92 531 M74 554L99 559','#708698aa',3);
    path('M70 576L118 568L116 598L67 602Z',denim,rubber,3);
    path('M70 585L110 582L120 609L114 631L50 629Q43 617 57 605Z',
      v(579,50,'#131825','#313746','#10151c'),rubber,4);
    line('M50 622Q82 628 113 624','#dddfd5',7);
    line('M69 603L83 600L99 608','#adb5b9',4);
  });
  // Ocean blue side covers, seat, the rear grab rail and a black mudguard.
  path('M137 539Q158 624 158 706L184 739H216L242 706Q242 624 263 539Z',
    u(142,116,'#1b2533','#444c54','#161c25','#2c3037','#0f1217'),rubber,4);
  path('M111 453Q75 508 113 605Q121 640 159 655H241Q279 640 287 605Q325 508 289 453Z',
    u(95,210,'#091828','#2b6e97','#407fac','#143653','#132538','#1d577c','#569ac3','#151f35'),rubber,5);
  pair(()=>{
    line('M101 520Q96 584 137 632','#72bad7',4);
    path('M107 566Q104 583 118 603L148 620L151 587Z','#09141f');
    path('M135 577L171 595L161 652Q143 625 135 577Z','#0d212d');
  });
  path('M107 427Q108 386 201 388Q292 386 293 427L289 466Q270 492 200 490Q130 492 111 466Z',
    v(396,85,'#444852','#12171d','#292e37','#10131a'),rubber,5);
  line('M111 446Q192 467 289 446','#65727b',3);
  line('M103 484L126 459Q200 473 274 459L297 484',rubber,20);
  line('M103 480L126 456Q200 470 274 456L297 480',metal(),12);
  line('M116 465L127 453Q207 467 274 454','#f3f1df',3);
  box(157,682,86,27,8,black,'#626b79',2);
  lamp(165,687,70,17);
  // Electric and conventional plates. Wraparound lights sit at the same height.
  box(135,579,130,91,7,rubber,'#616975',3);
  box(140,585,120,78,4,delivery?v(585,78,'#008851','#047545','#015037'):v(585,78,'#ced3d7','#fffff9','#eaeee8'));
  box(141,585,10,78,2,'#153b80');
  word('KA 03',206,617,31,delivery?white:black,94);
  word(delivery?(orange?'FD 82':purple?'EV 18':yellow?'EV 62':'FD 47'):'BLR 7',206,653,32,delivery?white:black,96);
  pair(()=>dot(157,624,2.5,'#565356'));
  if(delivery){
    path('M108 496Q198 479 292 496L281 540Q263 571 244 571H156Q131 568 119 540Z',
      v(485,83,'#101925','#3b4654','#0d1927','#152331'),rubber,4);
    pair(()=>{
      path('M96 503L134 503L126 529L101 524Z',v(503,22,'#fff2bb','#ff9b0c','#843c0b'),rubber,3);
      line('M119 527L137 556L153 561',light,5);
    });
    line('M145 519Q200 509 255 519','#950326',30);
    line('M145 519Q200 509 255 519','#ff1239',21);
    line('M145 517Q200 507 255 517','#fff2c7',8);
    path('M198 535L191 549H199L195 562L211 543H203L208 535Z','#8afbe0');
  }else{
  const lens='M108 501Q200 484 292 501L278 545L246 566H154L122 545Z';
  path(lens,v(488,79,'#790b22','#e60621','#ff1434','#70071a'),'#260915',7);
  pair(()=>{
    path('M108 502L137 501L153 552L124 538Z',v(501,50,'#ffc87f','#ff840e','#d02b06'),rubber,2);
    line('M114 509L132 510L141 532','#ffe4b6',4);
  });
  line('M146 510Q200 502 254 510L242 546H158Z','#ff5931',12);
  line('M146 508Q200 500 254 508L242 544H158Z','#ffedbe',5);
  for(let i=0;i<7;i++)dot(164+i*12,526,5,'#ff9774');
  line('M147 569H253','#aeb6b8',5);
  }
  // Riding jacket. The forearms bend in towards the grips.
  pair(()=>{
    path('M126 162Q86 162 71 193L42 278Q41 308 60 334L76 352Q92 360 105 344L132 285L146 198Z',
      delivery?u(41,103,dark,baseCoat,light,baseCoat,dark):u(41,103,'#332016','#af7046','#c29062','#5f3b27','#271815'),rubber,4);
    path('M46 276L65 235L103 249L93 282Z',v(237,46,'#34291e','#53321f','#281d19'));
    line('M61 244L76 252L98 256','#f2ead1',7);
    line('M54 266L81 272 M51 296L85 283 M51 308L71 316','#412b20aa',6);
    line('M80 190Q71 216 67 231 M57 313L71 322','#f1cb96',3);
  });
  path('M151 135Q200 122 249 135L298 167Q312 193 296 245L280 322L293 386Q288 422 259 433Q200 451 141 433Q112 422 107 386L120 322L104 245Q88 193 102 167Z',
    delivery?u(95,210,dark,light,baseCoat,light,dark):u(95,210,'#5a3526','#c69061','#a7724d','#926142','#633b28','#b88557','#77472d'),rubber,4);
  line('M103 213Q197 239 297 213','#432d20',15);
  line('M104 210Q196 236 296 210','#eedbc0',6);
  line('M117 330L202 347L275 325M112 367L189 386L285 365M113 390L218 410L284 387','#533222b0',7);
  line('M120 335L179 346M119 371L165 382M253 402L283 391','#e1ad7d',3);
  path('M112 395Q195 427 288 396L277 428Q193 451 123 428Z',v(395,43,'#281919','#584537','#241d19'),rubber,3);
  if(delivery){
    // Insulated carrier: rolled fabric edges, foil reflectors and two zippers.
    pair(()=>{
      line('M115 163L129 189L130 226',black,21);
      line('M115 163L129 189L130 226','#495261',9);
    });
    box(76,191,248,245,17,u(76,248,dark,baseCoat,light,baseCoat,dark),black,6);
    box(89,208,222,207,12,v(208,207,dark,light,baseCoat,baseCoat,dark),dark,4);
    box(71,185,258,48,13,v(185,48,trim,light,baseCoat,dark),black,5);
    line('M79 221H321',dark,6);
    line('M82 226H318','#292329',4);
    line('M262 219L263 246M269 219L278 242',steel,7);
    line('M262 220L263 241M269 220L277 238',white,2);
    pair(()=>{
      line('M87 240V408',dark,7);
      line('M92 240V404',trim,2);
      box(82,376,48,14,1,'#e8eadd',dark,2);
      box(80,410,50,13,3,steel,black,3);
    });
    box(138,376,124,14,1,'#e8eadd',dark,2);
    // Matte front panel and a reflective chevron below the wordmark.
    box(96,235,208,134,10,v(235,134,baseCoat,baseCoat,dark+'ef'));
    pair(()=>{
      line('M105 245V273',trim,4);
      line('M110 343L133 356H191',purple?'#ff66bd':trim,8);
    });
    if(yellow){
      box(97,261,206,73,6,'#ffdc23');
      g.font='900 69px Arial, sans-serif';
      g.textAlign='right';g.fillStyle='#141918';g.fillText('blink',249,321,146);
      g.textAlign='left';g.fillStyle='#097139';g.fillText('it',250,321,46);
      line('M103 205H297','#14753a',10);
      line('M115 343L135 354H265L285 343','#166132',9);
      pair(()=>box(80,390,13,18,3,'#15422e',dark,2));
    }else if(purple){
      path('M120 253H189L184 262H113Z M201 253H289L284 262H196Z','#ff64b2');
      word('zepto',200,320,76,white,196);
      line('M112 205H288','#ff63b3',12);
      pair(()=>box(80,390,13,18,3,'#fa3b99',dark,2));
    }else if(orange){
      word('SWIGGY',200,321,51,white,196);
      path('M190 242H211L202 254H215L192 274L198 260H184Z','#fff4dd');
    }else{
      g.font='italic 900 62px Arial, sans-serif';g.textAlign='center';
      g.fillStyle=white;g.fillText('zomato',200,320,196);
      line('M182 252H219',trim,9);
    }
  }else{
  // Small charcoal backpack, piping, shoulder straps, reflective pull tabs.
  pair(()=>{
    line('M113 159Q137 173 145 230M139 346L112 361',black,21);
    line('M113 159Q137 173 145 230M139 346L112 361','#445466',9);
  });
  path('M133 201Q146 178 200 179Q254 178 267 201L277 326Q277 369 252 376Q200 389 148 376Q123 369 123 326Z',
    u(122,155,'#111722','#526073','#283447','#172338','#08101b'),rubber,4);
  line('M132 274L141 214Q149 189 200 190Q253 189 259 215L268 274','#8896a1',3);
  box(141,261,118,100,18,v(262,97,'#47586b','#203041','#141f2f'),rubber,4);
  line('M149 285L253 285','#101720',7);
  line('M151 280L250 280','#cdd8d9',3);
  line('M233 285L236 307','#f9ad42',6);
  path('M181 231L200 212L219 231L200 249Z','#8796a4','#132334',3);
  line('M193 228L193 235M207 228L207 235','#17202a',4);
  }
  // The bright, vented full-face shell remains legible at distance.
  box(134,118,132,57,21,v(117,58,'#494951','#151a21','#2a2627'),rubber,4);
  const helmet='M129 78Q126 8 200 4Q274 8 271 78L263 124Q251 154 200 155Q149 154 137 124Z';
  path(helmet,delivery?u(128,144,dark,light,trim,baseCoat,dark):u(128,144,'#30421d','#9dc722','#e4fc51','#b8e625','#657d15'),black,5);
  clip(helmet,()=>{
    pair(()=>{
      path('M138 20L163 11L184 69L157 55L139 71L123 60Z',shell);
      path('M124 70L159 66L200 97L155 84L134 108Z','#0c1822');
      path('M124 94L162 105L200 123V160H137Z',v(94,62,'#4b5968','#0e1521','#151c22'));
      line('M136 90L170 95L190 108','#fafcef',6);
      line('M147 115L181 127',delivery?light:'#9fc838',5);
      line('M147 29Q154 14 173 11','#fff9d9b0',6);
    });
    if(delivery){
      line('M200 4V47',purple?'#ff46a4':yellow?'#167635':white,14);
      line('M144 112Q200 149 256 112',purple?'#ff73c0':yellow?baseCoat:white,6);
    }
    line('M132 135Q200 158 268 135','#000a12',6);
    line('M147 47Q185 16 250 33','#ffffff60',9);
    box(174,63,52,18,7,'#151924',delivery?trim:'#c4d642',2);
    line('M181 70H219','#657278',4);
    box(180,116,40,12,3,'#d2d6da','#050712',2);
    line('M187 122H213','#536775',3);
  });
  }
  return cars;
}

// Destination pairs informed by historical BMTC route directories (not a
// timetable). See github.com/openbangalore/bmtc, data/2014/routes_2014.csv
// and data/misc/bmtc_{big_10,vaayu_vajra}_routes_details_2012.csv.
function localTrafficSprite(art,city,type){
  if(city==='Kolkata'){
    if(type==='cab')return art.kolcab||art.cab;
    if(type==='bus')return art.kolbus||art.bus;
  }
  return city==='Delhi'&&type==='bus'?(art.delbus||art.bus):art[type]
}
function busDestination(r,z){
  const back=r.reverse;
  switch(r.id){
    case 'ring-del':return back?'DHAULA KUAN':'SARAI KALE KHAN';
    case 'outer-del':return back?'MUNIRKA':'MODI MILL';
    case 'kol-howrah':return back?'HOWRAH':'PARK STREET';
    case 'kol-north':return back?'SHOBHABAZAR':'ESPLANADE';
    case 'kol-newtown':return back?'SECTOR V':'NEW TOWN';
    case 'kol-south':return back?'EM BYPASS':'GARIAHAT';
    case 'kol-vip':return back?'ULTADANGA':'HALDIRAM';
    case 'kol-saltlake':return back?'STADIUM':'SECTOR V';
    case 'airport':case 'hebbal':return back?'8   E-CITY':'8   AIRPORT';
    case 'north':return back?'500D  HEBBAL':'500D  SILK BOARD';
    case 'east':return back?'500C  KR PURAM':'500C  SILK BOARD';
    case 'south':case 'west':case 'full':return '500  RING ROAD';
    case 'bridge':return back?'G12  SHANTINAGAR':'G12  HOSKOTE';
    case 'hosur':{
      // The drive begins well outside the Big 10 corridor. Only use G3
      // once the bus is on the Adugodi – Electronic City segment.
      const ix=r.stops.indexOf('Adugodi');
      if(ix<0?r.from>=8:back?z<=r.marks[ix]:z>=r.marks[ix])
        return back?'G3  BRIGADE RD':'G3  E-CITY';
    }
  }
  return 'CITY SERVICE'
}
function busLights(c,g,o,x,y,w){
  c.save();
  c.translate(x,y);
  c.transform(1,0,-(o.lean||0),1,0,0);
  c.scale(w/400,w/400);
  c.translate(-200,-485);
  if(w>45){
    c.fillStyle='#110f12';c.fillRect(82,25,236,41);
    c.font='bold 29px Cond,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffc354';c.fillText(busDestination(g.route,o.z),200,46,224)
  }
  const b=o.boarding,m=o.pullOut;
  const cue=typeof trafficIntent==='function'&&trafficIntent(g,o);
  let direction=0;
  if(b&&b.q-o.q<42)direction=b.left<.65?1:-1;
  else if(o.driver&&o.returnLane!=null&&o.returnLane>o.x+.02)direction=1;
  else if(cue)direction=cue.dir;
  else if(m&&m.elapsed>0)direction=Math.sign((m.elapsed>m.seconds+m.hold?m.home:m.to)-o.x);
  if(direction&&Math.floor(g.time*3)%2===0){
    const left=direction<0?20:354;
    c.fillStyle='#ffa014';c.fillRect(left-4,299,34,29);
    c.fillRect(left-4,43,35,16);
    c.fillStyle='#ffeb9f';c.fillRect(left-1,46,29,10);
    c.fillStyle='#ff901535';c.fillRect(left-9,294,44,39);
    c.fillStyle='#ffed96';c.fillRect(left,304,26,18)
  }
  c.restore()
}

// Near-lane coachwork. Each side projects from the matching rear sprite to
// a point farther along the same road, even on a bend or climbing a flyover.
// Work is proportional to visible vehicles. There are no per-frame textures.
function localTrafficSide(c,g,o,x,y,w,h,project){
 const bus=o.type==='bus',taxi=o.type==='cab',auto=o.type==='auto';
 if(!(bus||taxi||auto)||o.z-g.dist>62||o.opposing)return;
 const dir=x<W/2?1:-1, radius=bus?.478:taxi?.412:.443;
 if(Math.abs(x-W/2)<w*radius)return;
 const length=bus?10.7:taxi?3.98:2.56;
 const nose=project(o.z+length),s=nose.u*widths[o.type]/w;
 const a=x+dir*w*radius,b=nose.x+(o.x+dir*radius*widths[o.type])*nose.u;
 const delta=dir*(b-a);
 if(!(s>0&&s<1.01&&delta>1.2&&delta<w*2.8)||Math.min(a,b)>W||Math.max(a,b)<0)return;
 const height=nose.y-y;
 const t=q=>q/(s+(1-s)*q),scale=r=>1+(s-1)*r;
 function vertex(q,v,init=false){
   const r=t(q),bh=h*v*scale(r),xx=a+(b-a)*r+bh*(o.lean||0),yy=y+height*r-bh;
   if(init)c.moveTo(xx,yy);else c.lineTo(xx,yy)
 }
 function panel(paint,...p){
   c.beginPath();for(let j=0;j<p.length;j+=2)vertex(p[j],p[j+1],!j);
   c.closePath();c.fillStyle=paint;c.fill()
 }
 const band=(color,from,to,low,high)=>panel(color,from,low,to,low,to,high,from,high);
 c.save();
 c.globalAlpha*=Math.min(1,(delta-1.2)/4,(w-18)*.125,(62-o.z+g.dist)/14);
 // The roadway shows through below the sill, except beneath the tyres.
 panel('#10121c63',0,.008,1,.008,1,.077,0,.082);
 // The roof and underbody run across the full width. Their rear ends
 // disappear naturally behind the original rear sprite.
 const shade=g.night,kol=g.route?.city==='Kolkata',del=g.route?.city==='Delhi';
 const across=(p,q,v1,v2,rear,front,color)=>{
   c.fillStyle=color;c.beginPath();
   for(const [depth,high,edge] of [[p,v1,rear],[q,v2,front],[q,v2,1-front],[p,v1,1-rear]]){
     const r=t(depth),taper=scale(r);
     c.lineTo(a+(b-a)*r-dir*w*radius*2*edge*taper+h*high*taper*(o.lean||0),y+height*r-h*high*taper)
   }
   c.closePath();c.fill()
 };
 across(0,.997,.008,.016,.04,.05,'#10131a6a');
 across(0,.99,.104,.10,0,.02,'#141925');
 if(taxi){
   // Draw front-to-back so that a high camera sees the roof over the windscreen.
   across(.765,.975,.59,.524,.015,.055,kol?(shade?'#ad7320':'#e5a521'):shade?'#717f90':'#c2caca');
   across(.579,.765,.898,.59,.034,.02,'#556576');
   across(.25,.59,.921,.898,.007,.028,kol?(shade?'#ba8228':'#ffd849'):shade?'#a1aec7':'#ebece6');
   across(.25,.59,.921,.898,.053,.084,kol?(shade?'#cd9534':'#ffe179'):shade?'#9dacc2':'#f6f6f1');
   across(0,.29,.604,.92,.028,.006,kol?(shade?'#9b6320':'#e2a215'):shade?'#8896ab':'#b3bcca');
   across(.049,.262,.643,.9,.065,.062,shade?'#27374d':'#657789')
 }else if(bus)across(0,.954,.965,.97,.015,.016,kol?(shade?'#96722b':'#e1bc65'):del?(shade?'#b65b51':'#f18673'):(shade?'#254582':'#5186c8'));
 else across(0,.795,.953,.947,.045,.025,g.night?'#b99537':'#f1c34c');
 const trim=shade?'#556483':'#85949b';
 const dark='#101b29', pane=shade?'#232f4b':'#34485b';
 if(bus){
   panel(del?(shade?'#851819':'#cf2926'):shade?'#153975':'#1050a0',0,.092,.986,.092,1,.3,.997,.88,.954,.973,0,.966);
   band('#172235',0,1,.086,.148);
   band(del?'#841519':'#09336c',0,.994,.165,.291);
   band(kol?'#e6bb4a':shade?'#a6bbc9':'#e5e6d7',0,.99,.438,.472);
   band('#101924',0,.989,.49,.895);
   for(let i=0;i<8;i++){
      const q=i*.12+.011,u=q+.109;
      band(pane,q,u,.527,.87);
      band(trim,q,u,.821,.863);
      panel('#b4d4e833',q,.85,u,.87,q+.074,.74,q,.68);
      band(dark,q,u,.73,.75);
      band('#1c2a3a',q+.018,u-.023,.522,.602+(i%3)*.028);
      band('#17202a73',q,u,.317,.325)
   }
   band(kol?'#eec34f':del?'#e44135':'#6ba2cf',0,.954,.94,.966);
   for(const q of [.08,.48,.91])band('#ed9337',q,q+.022,.212,.242)
 }else if(taxi){
   panel(kol?(shade?'#af741b':'#efb115'):shade?'#8693a9':'#c6ccd0',-.02,.158,.977,.158,1,.452,.95,.535,.765,.594,.581,.894,.278,.92,.055,.617,-.01,.587);
   panel(pane,.105,.605,.301,.88,.56,.855,.724,.594);
   panel('#839bb2',.165,.685,.301,.88,.56,.855,.59,.797);
   panel(dark,.38,.606,.421,.871,.45,.868,.417,.596);
   band('#586370',0,.943,.167,.215);
   band(kol?'#16426b':'#73818e',.05,.941,kol?.504:.542,.56);
   band('#ffffffa6',0,.928,.56,.583);
   for(const q of [.22,.46])band('#65707c',q,q+.077,.48,.498);
   band('#394151',.644,.746,.603,.673)
 }else{
   panel('#036449',0,.16,.85,.178,1,.399,.97,.55,0,.55);
   panel('#101e21',0,.51,1,.506,.855,.868,0,.857);
   panel(shade?'#b58929':'#dea52d',0,.49,.235,.509,.303,.842,.91,.852,.794,.952,0,.953);
   band('#17191c',.162,.223,.516,.931);
   band('#7e8880',.734,.756,.512,.884);
   band('#acb4a9',.372,.676,.608,.79);
   band('#394444',.4,.618,.53,.702);
   band('#bc9c38',0,.904,.402,.433)
 }
 // The fore and aft hubs share the front/rear projection, so their lowest
 // points stay on the road surface as the vehicle pulls away from the camera.
 for(const q of (bus?[.223,.78]:taxi?[.19,.802]:[.24])){
   const r=t(q),ry=h*scale(r)*(bus?.145:taxi?.205:.13),rx=delta*(t(q+.05)-t(q-.05))*(bus?.49:taxi?.76:.87);
   if(rx<.8)continue;
   c.save();c.translate(a+(b-a)*r,y+height*r-ry);c.scale(rx,ry);
   c.fillStyle='#101219';c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();
   c.fillStyle=trim;c.beginPath();c.arc(0,0,.59,0,Math.PI*2);c.fill();
   c.fillStyle='#252f3b';c.beginPath();c.arc(0,0,.36,0,Math.PI*2);c.fill();
   if(rx>4){c.rotate(o.z/(bus?.46:.32));c.fillStyle='#b6bbc0';for(let j=0;j<5;j++){c.rotate(Math.PI*.4);c.fillRect(-.067,.112,.134,.371)}}
   c.restore()
 }
 c.restore()
}

// Reflections slide across the glass with travel, not elapsed time. Keep all
// motion signals visible when the player has switched the sound off.
function localTrafficDetail(c,g,o,x,y,w,h,img){
 const bus=o.type==='bus',auto=o.type==='auto',cab=o.type==='cab';
 const cue=typeof trafficIntent==='function'&&trafficIntent(g,o);
 const clock=g.trafficFlow?.time??g.time;
 const hazard=o.incidentUntil>clock||o.cautionUntil>clock;
 if(!(bus||cab||auto||cue||o.special||hazard))return;
 c.save();c.translate(x,y);c.transform(1,0,-(o.lean||0),1,0,0);
 c.scale(w/400,w/400);c.translate(-200,-img.height*200/img.width);
 if(o.special==='ambulance'){
   const pulse=Math.floor(clock*5)%2===0;
   c.fillStyle=pulse?'#5acaff':'#223256';c.fillRect(133,-15,66,17);
   c.fillStyle=pulse?'#532227':'#ff394a';c.fillRect(201,-15,66,17);
   c.fillStyle='#b11830';c.fillRect(83,113,234,33);
   c.fillStyle='white';c.font='900 22px Cond, sans-serif';c.textAlign='center';c.fillText('AMBULANCE',200,138);
 }else if(o.special==='electric'){
   c.fillStyle='#157e99';c.fillRect(124,96,152,32);
   c.fillStyle='white';c.font='bold 20px Cond, sans-serif';c.textAlign='center';c.fillText('E-RICKSHAW',200,119)
 }else if(o.special==='tanker'){
   c.fillStyle='#1874a8';c.fillRect(48,95,304,159);
   c.fillStyle='white';c.font='900 54px Cond, sans-serif';c.textAlign='center';c.fillText('WATER',200,195)
 }
 if(hazard&&Math.floor(clock*3)%2===0){
   const sy=img.height*298/img.width;
   c.fillStyle='#ffb933';c.fillRect(48,sy,33,17);c.fillRect(319,sy,33,17)
 }
 if((bus||auto||cab)&&w>45){
   c.save();c.globalAlpha*=Math.min((w-45)/16,1);
   const a=bus?42:auto?118:108,b=bus?82:auto?98:31;
   const span=400-2*a,phase=.5+.5*Math.sin(o.z*.071+(o.phase||0)+o.x*.19);
   const px=a+(.26+.54*phase)*span,base=b+(bus?122:auto?65:52);
   c.fillStyle=g.night?'#d7def923':'#dbe9ec2a';
   c.beginPath();c.moveTo(px,b);c.lineTo(px+span*.17,b);
   c.lineTo(px-span*.03,base);c.lineTo(px-span*.2,base);c.fill();c.restore()
 }
 if(cab&&o.pickup){
   // Flash only the turn lamp. The brake lamps stay on while boarding.
   const b=o.boarding,kol=g.route?.city==='Kolkata';
   const dir=b&&b.q-o.q<42?(b.left<.65?1:-1):o.returnLane!=null?1:0;
   if(dir&&Math.floor(g.time*3)%2===0){
     const x=200+dir*(kol?147:152);
     c.fillStyle='#ff961650';c.fillRect(x-23,136,46,32);
     c.fillStyle='#ffad22';c.fillRect(x-12,144,24,kol?17:10);
     c.fillStyle='#fff1a7';c.fillRect(x-9,147,18,5)
   }
   if(b&&o.speed<.5){
     c.fillStyle='#ff4d3d';
     if(kol){c.fillRect(41,163,24,26);c.fillRect(335,163,24,26)}
     else{c.fillRect(35,156,30,10);c.fillRect(335,156,30,10);c.fillRect(173,93,54,3)}
   }
 }
 if(cue&&cue.dir&&!cab&&!bus){
   if(o.type==='thar'||o.type==='creta'){
     if(Math.floor(g.time*4)%2===0){
       c.fillStyle='#ffb238';c.fillRect(182+cue.dir*133,164,36,14)
     }
     c.restore();return
   }
   c.translate(200,0);c.scale(cue.dir,1);
   if(!auto&&cue.check>.02){
     // A glimpse of visor as the rider looks towards the new lane.
     c.save();c.globalAlpha*=cue.check;
     c.translate(0,143);c.rotate(.21*cue.check);c.translate(-200,-143);
     c.drawImage(img,244,0,313,300,122,0,156.5,150);
     c.fillStyle='#102233';c.beginPath();c.moveTo(267,28);c.quadraticCurveTo(295,42,285,103);
     c.lineTo(237,111);c.lineTo(224,59);c.closePath();c.fill();
     c.fillStyle='#a0c6de';c.fillRect(230,57,53,7);
     c.restore()
   }
   if(Math.floor(g.time*4)%2===0){
     const ax=auto?152:87,ay=auto?315:515;
     c.fillStyle='#ff9e0954';c.beginPath();c.arc(ax,ay,auto?39:63,0,Math.PI*2);c.fill();
     c.fillStyle='#ffae17';c.fillRect(ax-24,ay-18,48,36);
     c.fillStyle='#fff097';c.fillRect(ax-17,ay-11,34,22)
   }
 }
 c.restore()
}

;
/* trafficflow.js */
'use strict';
// A marker denotes a busy crossing/merge in this game. Elevated decks and
// rural approaches use the same pressure model without extra street signals.
const crowdedJunctions = new Set([
  'Hebbal','Manyata Tech Park','Nagawara','Hennur','Kalyan Nagar','Banaswadi',
  'Tin Factory','KR Puram','KR Puram Bridge','Mahadevapura','Marathahalli',
  'Kadubeesanahalli','Ecospace','Bellandur','Iblur','HSR Layout','Silk Board',
  'BTM Layout','Jayadeva','Sarakki','Kathriguppe','Nayandahalli','Sumanahalli',
  'Goraguntepalya','BEL Circle','Esteem Mall','Jakkur Cross','Yelahanka',
  'Sadahalli Toll','Trumpet Interchange','Airport City','Bommanahalli','Hosa Road',
  'Electronic City','Madiwala','Adugodi','Kudlu Gate','Bakery Corner','Market Street','Frazer Town','Trinity Circle',
  'Ejipura','Sony World','Koramangala 5th Block','Shivajinagar','Cubbon Road',
  'Lavelle Road','Domlur Flyover','Embassy GolfLinks','Dhaula Kuan','AIIMS',
  'South Extension','Ashram','Sarai Kale Khan','Munirka','Nehru Place','Modi Mill'
]);
function trafficHotspot(route,i) {
  return crowdedJunctions.has(route.stops[i]) || route.points[i]?.[3]==='toll';
}

// Integrate a travel-time axis q. Travelling one unit of q covers less road
// at a junction. Approaching vehicles slow and bunch together; the queue
// naturally opens up again as they leave it, with no mid-screen spawning.
const kolkataQueues=new Set(['Howrah Station','Burrabazar','Esplanade','Gariahat','Ruby Crossing','Baguiati','Karunamoyee','Salt Lake Sector V','Ultadanga']);
function trafficRoad(route,light,city='') {
  const step=16, n=light?2:Math.ceil((route.length+860)/(.8*step))+2;
  const z=new Float64Array(n), pressure=new Float32Array(n);
  const stops=[];
  for(let i=0;i<route.marks.length;i++){
    if(trafficHotspot(route,i)||city==='Kolkata'&&kolkataQueues.has(route.stops[i]))stops.push(route.marks[i])
  }
  const urban=!!route.urban,local=route.theme==='local',rural=route.theme==='country';
  let cursor=0;
  for(let j=0;j<n;j++){
    const at=z[j];
    while(cursor<stops.length && stops[cursor]<=at)cursor++;
    const since=cursor?at-stops[cursor-1]:Infinity;
    const until=cursor<stops.length?stops[cursor]-at:Infinity;
    // Heavy approaches and a longer downstream platoon from the signal.
    const queue=light?0:Math.max(0,Math.min(1,(330-since)/200),.74*Math.min(1,(235-until)/170));
    const progression=light?0:Math.min(1,cursor/5)*(urban?1:local?.45:rural?.1:.3);
    pressure[j]=.48*queue+.21*progression;
    if(j<n-1)z[j+1]=at+step*(1-.16*queue-.04*progression);
  }
  const last=n-1;
  function index(q){return Math.max(0,Math.min(last-1,Math.floor(q/step)))}
  function world(q){
    const i=index(q);
    return z[i]+(q/step-i)*(z[i+1]-z[i]);
  }
  function scale(q){
    const i=index(q);
    return (z[i+1]-z[i])/step;
  }
  function coordinate(at){
    let lo=0,hi=last;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(z[mid]<=at)lo=mid;else hi=mid;
    }
    return step*(lo+(at-z[lo])/(z[lo+1]-z[lo]))
  }
  return {world,scale,coordinate,heat:q=>pressure[index(q)]}
}

// Only an interval is inferred, not exact stop positions or live timings.
// Median of the 27 consecutive distance_on_station gaps on the 210-N up
// sample, rounded to metres. https://github.com/traffic-kowshik/traffic-data-bengaluru/blob/main/data/bmtc/samples/06_route_details.json
// Keep stops anchored to the route when a section is selected or reversed.
// Inspired by github.com/venkanna37/Drives (signals and divided roads),
// exclude junctions and elevated sections from the game stop plan.
function busStops(g,road){
  const r=g.route,points=[],step=464;
  const offset=r.origin||0;
  for(let z=step/2+step*Math.ceil((offset-step/2)/step)-offset;z<r.length;z+=step){
    const pos=r.reverse?r.length-z:z;
    if(pos<80||pos>r.length-80||r.marks.some(mark=>Math.abs(pos-mark)<80))continue;
    if(g.path?.features?.some(f=>pos>f.from-25&&pos<f.to+25)||
       g.works?.some(w=>pos>w.start-55&&pos<w.end+50)||
       g.holes?.some(h=>Math.abs(pos-h.z)<38))continue;
    points.push(road.coordinate(pos))
  }
  return r.reverse?points.reverse():points
}

// Street traffic uses each vehicle's existing seeded phase. This never draws
// from the route RNG or consults wall time, even during a long-drive resume.
function streetDriver(t,city){
 const style=.5+.5*Math.sin(t.phase*3.17),bus=t.type==='bus',auto=t.type==='auto';
 const rider=widths[t.type]<1,cab=t.type==='cab';
 const heavy=bus||t.type==='school'||t.type==='truck';
 // Shorter gaps for filtering riders, a longer roll-off for a loaded bus.
 const pace=auto?.78+.10*style:rider?1.02+.15*style:cab?.96+.15*style:heavy?.91+.10*style:.98+.07*style;
 const launch=(auto?1.95:rider?3.1:cab?2.5:heavy?1.48:2.2)+style*.33;
 const delay=(rider?.08:auto?.19:heavy?.37:.21)+style*.15;
 const headway=(rider?.62:heavy?1.26:auto?.84:.94)+style*.14;
 const speedCap=auto?15.2:rider?21.5:bus?city==='Bengaluru'?22:20:Infinity;
 const patience=1.85+4.9*(.5+.5*Math.sin(t.phase*4.9+.39));
 const aggression=clamp(.66*style+.34*Math.cos(t.phase*2.78)**2,0,1);
 return {pace,launch,delay,headway,speedCap,waiting:0,patience,aggression,held:0}
}

// As the bay approaches, signal first and ease toward the left kerb. The
// lateral motion stays inside the lane, regardless of traffic on the right.
function pullToKerb(g,t,b,dt){
 if(dt<=0||t.hit||t.deflect||t.yielding||t.pullOut||t.x>=0||b.q-t.q>32)return;
 const home=b.home??t.x,edge=-g.route.lanes*1.825+widths[t.type]*.5+.17;
 const bus=t.type==='bus',reach=Math.min(bus?.34:.61,home-edge);
 if(reach<=0)return;
 const turn=clamp((32-(b.q-t.q))/22,0,1);
 const dest=home-reach*turn*turn*(3-2*turn),gap=t.z-g.dist;
 if(!yieldClear(g,t,dest)||gap>-12&&gap<Math.max(16,(g.v/3.6-t.speed)*1.25)&&g.x<t.x)return;
 b.home=home;
 const limit=(bus?.32:.62)*dt;
 t.x+=clamp(dest-t.x,-limit,limit)
}

// Check the path a rider or rickshaw will occupy, including a fast rival
// catching up from behind. A ghost is transparent to traffic.
function mergeCorridor(g,t,to,seconds){
 if(requestedLane(g,t,to))return false;
 const lo=Math.min(t.x,to),hi=Math.max(t.x,to);
 const crosses=o=>{
   if(!o||o.ghost||o.hidden||o.finishTime||!Number.isFinite(o.z))return false;
   const margin=(widths[t.type]+(o.w||o.car?.width||widths[o.type]||1.95))*.5+.36;
   if(o.x<lo-margin||o.x>hi+margin)return false;
   const z=o.z-t.z,next=z+((o.v!=null?o.v/3.6:o.speed||0)-t.speed)*seconds;
   return Math.min(z,next)<7&&Math.max(z,next)>-7
 };
 return !crosses(g.rival)&&!g.extraRivals?.some(crosses)&&!g.streetUsers?.some(crosses)&&
   !g.works?.some(w=>w.start<t.z+Math.max(10,t.speed*seconds)&&w.end>t.z-2)
}

// Reserve the lane the driver has signalled into. A car already ahead
// continues through, while a follower lifts off to leave a usable gap.
function requestedLane(g,t,to=t.x){
 if(!g.indicator||!g.trafficFlow?.casual||t.z<g.dist-34||t.z>g.dist+28)return false;
 const lane=g.x+Math.sign(g.indicator)*3.65;
 return lane>Math.min(t.x,to)-1.95&&lane<Math.max(t.x,to)+1.95
}

// The first SUV approaching from behind gives a short pair of flashes.
// It remains subject to queue, light and bumper limits throughout the pass.
function rearPass(g,t,dt,lights){
 const f=g.trafficFlow,gap=g.dist-t.z;
 if(!dt||t.passDone)return;
 if(t.hit||t.deflect||t.yielding||gap<trafficRange(t.type)||gap>70){
   if(t.overtake){t.overtake=null;t.passDone=true;t.lean=0}
   return
 }
 if(!t.overtake){
   if(gap>48||Math.abs(g.x-t.x)>1.7||g.v/3.6>t.speed+.2)return;
   const edge=(g.route.lanes-1)*1.825;
   const dest=t.x+(t.x+3.65<=edge?3.65:-3.65);
   if(Math.abs(dest)>edge||Math.abs(dest-g.x)<2.3||
      !rowdyCanMove(g,t,dest,lights)||!mergeCorridor(g,t,dest,2))return;
   t.overtake={from:t.x,to:dest,elapsed:0,pulse:0}
 }
 const m=t.overtake;
 if(!rowdyCanMove(g,t,m.to,lights)||!mergeCorridor(g,t,m.to,1.6)||
    Math.abs(m.to-g.x)<2.25){
   t.lean=0;return
 }
 m.elapsed+=dt;
 if(m.pulse<2&&m.elapsed>=m.pulse*.37){
   t.flashUntil=f.time+.19;
   rowdyToot(g,t,t.type,m.pulse++)
 }
 const p=clamp((m.elapsed-.48)/1.35,0,1);
 t.x=m.from+(m.to-m.from)*p*p*(3-2*p);
 t.lean=(m.to-m.from)*.013*Math.sin(2*Math.PI*p);
 if(p===1){t.overtake=null;t.passDone=true;t.lean=0}
}

function wetStreet(g){
 return g.wetness>.25||typeof prefs!=='undefined'&&prefs.rain
}

function streetZones(g,school,wet){
 const r=g.route,zones=[],kinds=[];
 if(wet)kinds.push('water');
 if(school)kinds.push('school');
 kinds.push('parked');
 for(let z=185;z<r.length-93;z+=29){
   if(r.marks.some(m=>Math.abs(m-z)<74)||g.path?.features?.some(f=>z>f.from-48&&z<f.to+50)||
      g.service?.stations?.some(m=>Math.abs(m-z)<110)||g.works?.some(w=>z>w.start-54&&z<w.end+57)||
      g.holes?.some(h=>Math.abs(h.z-z)<46)||g.trafficFlow.stops.some(q=>Math.abs(g.trafficFlow.road.world(q)-z)<65))continue;
   const kind=kinds[zones.length%kinds.length];
   const x=kind==='school'?0:kind==='water'?-(r.lanes-1)*1.825:-r.lanes*1.825-.58;
   zones.push({kind,z,x,start:z-7,end:z+7});
   z+=390
 }
 return zones
}

function cityPace(g,t,desired){
 const f=g.trafficFlow,scale=f.road.scale(t.q);
 if(t.rearSUV&&t.z<g.dist+26)desired*=1.2;
 if(t.departUntil>f.time&&t.type==='bus')desired*=1.16;
 if(t.duelling&&!t.pullOut?.elapsed&&!t.boarding){
   // A Kolkata service tries to close the gap to the next bus. The
   // ordinary leader solver still has the final say on spacing.
   const ahead=g.traffic.find(o=>o.type==='bus'&&o.z>t.z&&o.z-t.z<116);
   if(ahead){
     desired*=1+.26*clamp((ahead.z-t.z-10)/17,0,1);
     if(!t.challenged&&ahead.z-t.z<25&&t.z>g.dist&&t.z-g.dist<72&&t.speed>3){
       t.challenged=true;t.hornUntil=f.time+.39;
       if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx){
         sound.tick(232,.28,'triangle',.17,225);sound.tick(293,.21,'sawtooth',.09,288)
       }
     }
   }
 }
 if(t.z<g.dist&&requestedLane(g,t))
   desired=Math.min(desired,Math.max(0,g.v/3.6+(g.dist-t.z-12)*.46)/scale);
 for(const s of g.streetZones){
   if(t.z<s.start-45||t.z>s.end)continue;
   if(s.kind==='school'||s.kind==='water'&&wetStreet(g)&&Math.abs(t.x-s.x)<2){
     const cap=s.kind==='school'?7.4:6;
     desired=Math.min(desired,Math.sqrt(cap*cap+6*Math.max(0,s.start-t.z))/scale)
   }
 }
 return desired
}

// A few special vehicles replace ordinary through traffic. They inherit
// the same slot and lane, so no extra cars or RNG draws enter the grid.
function cityFleet(g,vehicles,packet,road,traffic){
 const f=g.trafficFlow,r=g.route;
 const through=t=>!t.merge&&!t.pullOut&&!t.boarding&&!t.rowdy&&!t.duelling&&!t.special&&t.type!=='school';
 if(packet>0&&packet%7===2){
   const unit=vehicles.find(through);
   if(unit){unit.type='van';unit.special='ambulance'}
 }
 if(f.region==='Bengaluru'&&packet%6===3){
   const tanker=vehicles.find(t=>through(t)&&t.type!=='bus');
   if(tanker){tanker.type='truck';tanker.special='tanker'}
 }
 // A rider eases up to an address and checks the next delivery at rest.
 // Keep shoulders clear at bridges, signals and active work sites.
 if(!vehicles.some(t=>t.boarding)&&packet%3===1){
   const courier=vehicles.find(t=>through(t)&&t.x<0&&widths[t.type]<1)||
     vehicles.find(t=>through(t)&&t.x<0&&t.type==='cab');
   if(courier){
     const q=courier.q+59,z=road.world(q);
     if(z<r.length-75&&!r.marks.some(m=>Math.abs(m-z)<65)&&
        !g.path?.features?.some(a=>z>a.from-35&&z<a.to+28)&&
        !g.works?.some(w=>z>w.start-46&&z<w.end+55)&&
        !g.streetZones.some(s=>Math.abs(s.z-z)<46)){
       if(widths[courier.type]>1||courier.type==='bike')courier.type=packet%2?'swiggy':'zomato';
       courier.special='courier';courier.boarding={q,left:2.1+traffic*.85}
     }
   }
 }
 for(const t of vehicles){
   if(t.type==='auto'){
     if(f.region==='Delhi')t.special='electric';
     if(t.boarding){t.boarding.fare=true;t.boarding.left+=.78+1.3*Math.abs(Math.sin(t.phase))}
   }
 }
 if(f.region==='Bengaluru'){
   const first=vehicles.find(t=>t.type==='bus'&&t.pullOut);
   if(first&&vehicles.some(t=>t!==first&&t.type==='bus'))first.duelling=true
 }
}

// Dispatch sound in simulation time. Per-driver patience changes when an
// impatient driver asks for space. A city-wide cooldown stops horn storms.
function citySignals(g,t,dt){
 const f=g.trafficFlow,d=t.driver,gap=t.z-g.dist;
 if(!dt||!d||Math.abs(gap)>86||t.hit)return;
 if(t.special==='ambulance'){
   if(!(t.sirenAt>f.time)){
     const high=t.highTone=!t.highTone;
     t.sirenAt=f.time+.55;t.flashUntil=f.time+.23;
     if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx)
       sound.tick(high?732:492,.54,'triangle',.09*clamp(1-Math.abs(gap)/98,.12,1),high?503:732);
     if(!t.announced&&Math.abs(gap)<62&&typeof message==='function'&&!(g.message>0)){
       t.announced=true;message(gap<0?'Ambulance behind · give way':'Ambulance · leave space','hit',1.3)
     }
   }
   return
 }
 if(t.boarding||t.rearSUV||t.pullOut||t.rowdy||t.yielding)return;
 const tail=gap<-7&&gap>-35&&Math.abs(t.x-g.x)<1.54&&g.v/3.6<t.speed+.8;
 d.held=tail||t.speed<1?d.held+dt:Math.max(0,d.held-3*dt);
 if(d.held<d.patience*(tail?.48:1)||d.aggression<.3||
    d.nextCall>f.time||f.nextCall>f.time||Math.abs(gap)>40)return;
 d.held=0;f.nextCall=f.time+3.6;d.nextCall=f.time+10;
 t.flashUntil=f.time+.24;t.hornUntil=f.time+.47;
 if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx){
   const hz=t.type==='bus'||t.type==='truck'?259:t.type==='auto'?472:365;
   sound.tick(hz,.11+d.aggression*.14,'triangle',.093,hz*.99)
 }
}

// Keep the emergency vehicle in the ordered queue. Drivers ahead signal,
// make lateral room and accelerate into the gap if road conditions allow.
// They never run a red, change lanes blindly or ignore a bumper limit.
function emergencyLane(g,t,unit,lights){
 const gap=t.z-unit.z;
 if(t===unit||t.hit||t.boarding||t.special==='ambulance'||t.yielding||t.deflect||
    t.returnLane!==undefined||t.pullOut||t.merge||t.rowdy||t.autoMove||t.filterMove||
    gap<8||gap>62||t.z-g.dist<12||Math.abs(t.x-unit.x)>2.45||
    lights.some(l=>l.z>=t.z&&l.z-t.z<32))return;
 if(t.clearUntil>g.trafficFlow.time)return;
 const edge=(g.route.lanes-1)*1.825,centre=Math.round((t.x+edge)/3.65)*3.65-edge;
 const side=Math.sign(t.x-unit.x)||Math.sign(t.x)||-1;
 const target=centre+side*Math.min(.83,1.825-widths[t.type]*.5-.18);
 if(side*(target-t.x)<.18||!yieldClear(g,t,target)||!mergeCorridor(g,t,target,1.3))return;
 t.yielding={home:t.x,target,elapsed:0,delay:.32,hold:3.8};
 t.clearUntil=g.trafficFlow.time+6.3
}

// Some left-edge riders are finishing a job before they merge. Schedule
// the stop once the driver can watch the approach and the whole departure.
function pickupAhead(g,t){
 const f=g.trafficFlow,gap=t.z-g.dist;
 if(!t.merge||t.merge.elapsed||t.packet<=0||t.x>=0||t.pickupChecked||
    t.hit||t.boarding||g.v>115||gap>102||gap<74||f.nextPickup>f.time)return;
 t.pickupChecked=true;
 const q=t.q+Math.max(21,t.v*t.v/8+6),z=f.road.world(q);
 if(z>g.route.length-98||g.route.marks.some(m=>Math.abs(z-m)<56)||
    g.path?.features?.some(a=>z>a.from-28&&z<a.to+31)||
    g.works?.some(w=>z>w.start-55&&z<w.end+47)||
    g.streetZones.some(s=>Math.abs(s.z-z)<39)||
    g.traffic.some(b=>b.boarding&&Math.abs(b.boarding.q-q)<65))return;
 const fare=t.type==='auto';
 t.boarding={q,left:(fare?2.62:1.89)+.81*Math.abs(Math.sin(t.phase)),fare};
 if(!fare)t.special='courier';
 f.nextPickup=f.time+11
}

function prepareTraffic(g,density='normal'){
  g.traffic=[];g.streetZones=[];
  g.trafficFlow=null;
  if(density==='empty')return;
  if(g.roam&&density==='normal'&&g.roam.light) density='light';
  const r=g.route, lanes=r.lanes;
  const live=density==='live',light=density==='light';
  // Keep the replay, network, jam, and mission clocks on their original grids.
  // Keep shared multiplayer, timed Cup and daily replay traffic consistent.
  const region=(!g.daily||g.daily.event||g.daily.arcade)&&!g.multi&&!g.mission&&!g.tharRun&&(live||density==='normal')?r.city:'';
  const del=region==='Delhi',kol=region==='Kolkata',blr=region==='Bengaluru';
  const country=r.theme==='country',local=r.theme==='local';
  const highway=r.deck==='airport'||r.deck==='elevated'||r.deck==='double';
  // Preserve the original timed Silk Board replay. Other city routes have
  // scooters filtering out from the kerb and autos leaving pickup points.
  const merging=!country&&!highway&&!light&&r.city!=='Delhi'&&!(g.daily?.key<='2026-12-15');
  // Replay and mission timings rely on their original grids.
  const cityFlow=merging&&!g.daily&&!g.mission;
  const riders=cityFlow?['swiggy','zomato','zepto','auto','blinkit']:['swiggy','zomato','zepto','auto'];
  const base=country?21:highway?19:local?10:r.urban?12:del?19:15;
  const spacing=light?Math.min(228,r.traffic*1.85):cityFlow?Math.max(123,r.traffic):Math.max(140,r.traffic+12);
  const h=gameHour(),school=(h>=7&&h<=10)||(h>=14&&h<=17);
  const mix=country?['truck','truck','van','cab','truck','cab']:
    highway?['cab','van','cab','van','bus']:
    del?['cab','van','cab','bus','cab','auto','bike','van','cab','bus']:
    kol?['cab','auto','cab','bike','bus','cab','swiggy','cab','bus',school?'school':'auto']:
    r.urban?['auto','cab','swiggy','cab','bike','zomato',school?'school':'bus','bus','cab']:
    local||r.city==='Delhi'?['auto','cab','van','auto','cab']:
    ['auto','cab','bus','van','cab',school?'school':'bus','cab','swiggy','zomato','bus'];
  const seed=851+Math.imul(r.i+1,124953);
  const road=trafficRoad(r,light,region);
  const stops=cityFlow&&!g.multi&&r.theme!=='local'&&(live||density==='normal')?busStops(g,road):[];
  const street=!!region&&!g.daily&&!country&&!highway;
  const f=g.trafficFlow={road,region,street,live,light,spacing,base,speed:base,cityFlow,stops,
    time:g.time||0,pressure:0};
  const settings=typeof prefs==='undefined'?{}:prefs;
  f.casual=!g.daily&&!g.multi&&!g.mission&&!g.tharRun&&!g.jam&&!light&&density!=='jam'&&
    (r.longDrive||!['club','pro'].includes(settings.opponent));
  if(f.casual&&street&&!r.deck&&(r.urban||local))
    g.streetZones=streetZones(g,school,wetStreet(g));
  // All vehicles in a packet share an escape lane. On three-lane roads an
  // outer pair can leave the middle open; a middle packet leaves both edges
  // clear. Thus at most one lane change is required between adjacent packs.
  f.create=function(packet,slot,at,back=false){
    const group=Math.floor(packet/lanes), j=packet-group*lanes;
    const shuffle=generator(seed^Math.imul(group,0x9e3779b9));
    const lane=(Math.floor(shuffle()*lanes)+j*(shuffle()<.5?1:lanes-1))%lanes;
    const rng=generator(seed^Math.imul(packet,0x85ebca6b));
    const origin=at+(packet?(rng()-.5)*(light?.07*spacing:6):0);
    const traffic=clamp(f.load+road.heat(origin),0,1);
    // Fix the size once the pack enters the simulation, beyond draw range.
    // Even sustained congestion never seals a full row at the same distance.
    const curb=generator(seed^Math.imul(packet+17,0x34afe629));
    const joins=merging&&packet>=0&&(packet===0||curb()<(r.urban||local?.68:.43)+traffic*.2);
    // At junctions grow the queue within a pack, preserving the gap
    // between groups where the player can safely switch lanes.
    const urban=cityFlow&&packet>=0;
    const demand=live?clamp((f.load-.1)*2.2,.2,1):1;
    const extra=urban?demand*(.42+traffic*.65+Math.min(.92,road.heat(origin)*1.65)):0;
    const count=(light||packet===-1?1:1+Math.floor(traffic*2.95+extra+rng()))+Number(joins);
    const depot=generator(seed^Math.imul(packet+23,0xd1b54a35));
    const service=urban&&count>1&&(packet===1||depot()<(blr?.56:.39)+.33*traffic);
    if(back)slot-=count-1;
    const vehicles=[];
    for(let i=0;i<count;i++){
      const other=lanes===3&&lane!==1&&i%2&&rng()<.85;
      let x=((other?2-lane:lane)-(lanes-1)*.5)*3.65;
      let type=mix[Math.floor(rng()*mix.length)],merge=null;
      if(merging&&type==='bike')type='zepto';
      if(joins&&i===0){
        type=riders[(packet+r.i+Math.floor(curb()*3))%riders.length];
        const side=Math.sign(x)||(curb()>.5?-1:1);
        const target=x;
        // Start against the shoulder or at the outside of the adjoining
        // lane. Keep the centre of the road available during two-lane merges.
        x=side*(lanes*1.825-widths[type]*.54);
        const intoLane=target-side*(target===0?0:curb()*(type==='auto'?.25:.52));
        merge={from:x,to:intoLane,wait:33+curb()*18,seconds:type==='auto'?1.02:.66,elapsed:0};
      }
      let pullOut;
      if(service&&i===1){
        // A BMTC service moves off the shoulder and hangs over the line.
        // Keep the widest SUV clear on the next lane centre. If the packet
        // runs down the middle, leave the edge opposite its rider open.
        type='bus';
        const home=x,side=Math.sign(x)||Math.sign(vehicles[0].x)||(depot()<.5?-1:1);
        if(home)x=side*(lanes*1.825-widths.bus*.55);
        pullOut={home,from:x,to:home?home-side*(1.06+depot()*.27):side*(1.65+depot()*.53),
          wait:46+depot()*23,seconds:1.08+depot()*.46,hold:.85+depot()*1.65,elapsed:0};
        // Give the player an earlier turn signal before the quicker BMTC sweep.
        if(blr){pullOut.wait+=10;pullOut.seconds=Math.max(.98,pullOut.seconds-.12)}
      }
      const q=origin+i*15;
      vehicles.push({slot:slot+i,packet,q,x,type,merge,
        ...(pullOut?{pullOut}:{}),
        phase:rng()*Math.PI*2,omega:.15+rng()*.13,z:road.world(q),v:f.speed,speed:f.speed*road.scale(q),
        hit:false,scored:false,armed:false})
    }
    // One kerb-lane service at most per packet. Other buses remain express
    // or keep their existing lateral manoeuvre. No new RNG draws for stops.
    if(stops.length&&!back){
      const bus=vehicles.find(t=>t.type==='bus'&&!t.pullOut&&t.x<0);
      if(bus){
        const q=stops.find(pos=>pos>bus.q+46);
        if(q!==undefined)bus.boarding={q,left:1.35+traffic*1.45}
      }
    }
    // Preserve vehicle order, spacing and RNG for replays, rider merges
    // and bus manoeuvres. Swap one ordinary cab/van in two of three packs.
    if(!back&&packet>=0&&packet%3!==2&& !light&&density!=='jam'&&!g.jam&&!g.daily&&!g.multi&&!g.mission){
      const suv=vehicles.find(t=>!t.merge&&!t.pullOut&&(t.type==='van'||t.type==='cab'));
      if(suv){
        suv.type=packet%3===0?'thar':'creta';
        suv.rowdy={side:(packet+r.i)%2?1:-1}
      }
    }
    // A yellow cab in the first ordinary pack. Keep the merge slots intact.
    if(kol&&packet===0&&!back&&!vehicles.some(t=>t.type==='cab')){
      const localCab=vehicles.find(t=>!t.merge&&!t.pullOut&&!t.boarding);
      if(localCab){localCab.type='cab';delete localCab.rowdy}
    }
    if(kol&&!back&&packet>=0&&packet%2===0){
      // Passenger pickup on the left, never on a flyover, signal or bridge.
      // Stop once, in the same lane. The normal queue solver brakes followers.
      const taxi=vehicles.find(t=>t.type==='cab'&&!t.merge&&t.x<0);
      if(taxi){
        const stop=taxi.q+78,z=road.world(stop);
        if(z<r.length-100&&!r.marks.some(m=>Math.abs(m-z)<55)&&
           !g.path?.features?.some(f=>z>f.from-20&&z<f.to+20)&&
           !g.works?.some(w=>z>w.start-40&&z<w.end+45)){
          taxi.boarding={q:stop,left:1.75+.85*traffic};taxi.pickup=true
        }
      }
    }else if(!kol&&!back&&!g.daily&&!g.multi&&!g.mission&&(r.urban||r.theme==='local')&&packet%4===1){
      const taxi=vehicles.find(t=>t.type==='cab'&&!t.merge&&t.x<0);
      if(taxi){taxi.boarding={q:taxi.q+65,left:2.4};taxi.pickup=true}
    }
    if(street&&f.casual){
      if(back&&packet===-1){
        const rear=vehicles[0];
        rear.type=r.i%2?'creta':'thar';rear.rearSUV=true
      }
      if(kol&&packet>0){
        const bus=vehicles.find(t=>t.pullOut);
        const other=vehicles.find(t=>!t.merge&&!t.pullOut&&!t.boarding&&!t.rowdy&&t.type!=='school');
        if(bus&&other&&packet%3!==0){
          other.type='bus';bus.duelling=other.duelling=true;
          bus.pullOut.hold*=.61
        }
      }
      const auto=vehicles.find(t=>t.type==='auto'&&!t.merge&&t.x<0);
      if(auto&&!back&&!vehicles.some(t=>t.boarding)&&packet%3!==2){
        const q=auto.q+54,z=road.world(q);
        if(z<r.length-75&&!r.marks.some(m=>Math.abs(m-z)<54)&&
           !g.path?.features?.some(a=>z>a.from-20&&z<a.to+20)&&
           !g.works?.some(w=>z>w.start-40&&z<w.end+45)&&!g.streetZones.some(s=>Math.abs(s.z-z)<44))
          auto.boarding={q,left:1.18+.6*traffic}
      }
    }
    if(street&&f.casual&&!back&&packet>=0)cityFleet(g,vehicles,packet,road,traffic);
    if(street)for(const t of vehicles)t.driver=streetDriver(t,region);
    return vehicles
  };
  moveTraffic(g,0);
}

// Centre-to-centre bumper distances in metres. A racer is 4.6 m long.
// Daily tapes, missions and network races keep their original grid rules.
const trafficRanges={bus:7.4,school:6.5,truck:5.9,auto:3.625,creta:4.4,cab:4.35,van:4.35,thar:4.35};
const trafficMass={thar:1850,creta:1375,auto:510,cab:1280,van:1610,bike:245,zomato:250,swiggy:250,zepto:245,blinkit:245,school:7300,bus:9800,truck:12600};
function trafficRange(type,original=false){
  if(original)return widths[type]<1?2.95:type==='auto'?3.45:4.25;
  return trafficRanges[type]??(widths[type]<1?3.225:4.6)
}

// Look through the vehicle ahead. Lift before the bus finishes pulling
// away, or when a queue two cars up begins to slow. Keep the existing
// packet solver as the hard safety limit and use only its q coordinates.
function approachPace(g,t,lead,next,desired){
 if(!lead||t.v<2||t.hit||t.special==='ambulance'||lead.q-t.q>68)return desired;
 const wet=wetStreet(g),braking=wet?4.8:6.6;
 const reserve=wet?Math.max(15,6+t.v*(t.driver.headway+.54)):13;
 const room=Math.max(0,lead.q-t.q-reserve);
 if(wet)desired=Math.min(desired,Math.sqrt(lead.v*lead.v+braking*room));
 if(!lead.hit){
   const merge=lead.autoMove?.to!=null&&!lead.autoMove.done?lead.autoMove:
     lead.pullOut?.elapsed?lead.pullOut:lead.merge?.elapsed?lead.merge:null;
   const opening=lead.boarding&&lead.boarding.q-lead.q<2&&lead.boarding.left<1||
     lead.departUntil>g.trafficFlow.time;
   const target=opening?lead.returnLane??lead.boarding?.home??lead.x:merge?.to;
   if(target!=null&&Math.abs(target-t.x)<2.25){
     const buffer=lead.type==='bus'?6:3;
     desired=Math.min(desired,Math.max(2,lead.v+(room-buffer)*.5))
   }
 }
 if(next&&next.q-t.q<72&&next.v+1<lead.v&&t.v>next.v){
   const clear=Math.max(0,next.q-t.q-reserve-13);
   desired=Math.min(desired,Math.sqrt(next.v*next.v+braking*clear))
 }
 return desired
}

// A damaged vehicle on an outer lane can make space within its lane.
// Never drag the player, cross a divider, cut through a work zone or
// force a return. The standard mirror and merge checks own re-entry.
function recoverVehicle(g,t,dt){
 const f=g.trafficFlow,m=t.recovery;
 if(!m||dt<=0)return;
 if(t.incidentUntil<=f.time){
   if(m.moved&&t.returnLane===undefined)t.returnLane=m.home;
   t.recovery=null;
   return
 }
 if(m.wait>f.time||t.contact||Math.abs(t.deflect||0)>.08||t.pullOut||t.merge||
    t.returnLane!==undefined||t.speed<.65||t.speed>12)return;
 const dz=t.z-g.dist,side=Math.sign(m.home),edge=g.route.lanes*1.825;
 if(Math.abs(m.home)<edge-2.18||!side)return;
 const dest=side*Math.min(edge-widths[t.type]*.5-.23,Math.abs(m.home)+.69);
 if(side*(dest-t.x)<=0||!yieldClear(g,t,dest))return;
 if(dz>-13&&dz<Math.max(22,(g.v/3.6-t.speed)*2.3)&&side*(g.x-t.x)>-.28)return;
 const delta=clamp(dest-t.x,-dt*.63,dt*.63);
 t.x+=delta;t.trackX+=delta;m.moved=true
}

function moveTraffic(g,dt){
  const f=g.trafficFlow;
  if(!f)return;
  const r=g.route,reading=g.reading;
  const congestion=f.live&&Number.isFinite(reading?.congestion)?clamp(reading.congestion,0,1):.3;
  const observed=f.live&&reading?.live&&reading.speed>0;
  const slow=observed?clamp((24-reading.speed)/23,0,1):congestion;
  const district=r.urban?.065:r.theme==='country'?-.09:0;
  f.load=f.light?0:f.live?clamp(.025+district+.78*congestion+.29*slow,0,1):.20+district;
  const estimate=f.base*(1.14-.82*congestion);
  // Speeds on the feed include bus stops. Blend this proxy with the road's
  // own free-flow speed rather than driving every vehicle at bus speed.
  const desired=f.live?Math.max(3.6,observed?.42*estimate+.58*reading.speed/3.6:estimate):f.base;
  if(!g.traffic.length)f.speed=desired;
  else f.speed+=clamp(desired-f.speed,-2.2*dt,1.6*dt);
  f.time+=dt;
  const list=g.traffic,road=f.road,prev=Math.max(0,g.dist-g.v*dt/3.6);
  const original=g.daily||g.mission||g.multi;
  const q=road.coordinate(g.dist);
  f.pressure=clamp(f.load+road.heat(q),0,1);
  // Add and remove whole packs beyond the 265 m view and the 90 m mirror.
  const near=q-140,far=q+352;
  while(list.length&&list[0].q<near-290) {
    const packet=list[0].packet;
    // A service stop can split a group across the camera. Keep the group
    // until its last vehicle has left the mirror, or it could be recreated
    // on top of a driver still following its leading vehicle.
    if(f.street){
      let end=0;
      while(list[end+1]?.packet===packet)end++;
      if(list[end].q>=near-290)break
    }
    while(list.length&&list[0].packet===packet)list.shift();
  }
  while(list.length&&list[list.length-1].q>far+310) {
    const packet=list[list.length-1].packet;
    if(f.street){
      let start=list.length-1;
      while(list[start-1]?.packet===packet)start--;
      if(list[start].q<=far+310)break
    }
    while(list.length&&list[list.length-1].packet===packet)list.pop();
  }
  if(!list.length)list.push(...f.create(0,0,road.coordinate(g.dist+76)));
  while(list[0].q>near)list.unshift(...f.create(list[0].packet-1,list[0].slot-1,list[0].q-f.spacing,true));
  while(list[list.length-1].q<far){
    const last=list[list.length-1];
    let j=list.length-1;
    while(j>0&&list[j-1].packet===last.packet)j--;
    const spacing=f.cityFlow&&f.live?f.spacing*(1+clamp((.45-f.load)*2,0,.36)):f.spacing;
    list.push(...f.create(last.packet+1,last.slot+1,Math.max(list[j].q+spacing,last.q+89)))
  }
  // Resolve leaders first. Even if a red light splits a pack, between
  // different packets the 85-unit headway leaves at least 68 m to steer.
  const lights=[];
  if(typeof signalState==='function'){
    for(let i=1;i<r.marks.length-1;i++){
      if(r.marks[i]<list[0].z)continue;
      if(r.marks[i]>list[list.length-1].z+110)break;
      const light=signalState(g,i);
      if(light&&light.color!=='green')lights.push(light);
    }
  }
  const local=f.street&&f.casual;
  const priority=local&&list.find(t=>t.special==='ambulance'&&!t.hit&&Math.abs(t.z-g.dist)<104);
  // A walker released between queued cars keeps the gap until clear.
  const crossing=local&&g.streetUsers?.find(u=>u.queued);
  for(let i=list.length-1;i>=0;i--){
    const t=list[i],lead=list[i+1];
    t.prevX=t.x;t.prevZ=t.z;
    if(t.deflect){
      t.deflect*=Math.exp(-dt*2.2);
      if(t.driver&&Math.abs(t.deflect)<.0001)t.deflect=0;
      t.x=t.trackX+t.deflect;
    }
    const wave=t.phase+f.time*t.omega;
    let desired=f.speed+(f.light?9:2)*t.omega*Math.cos(wave);
    // The right-hand lane picks up speed on open stretches of Delhi's ring
    // roads. Blend back to the pack at junctions and during live congestion.
    if(f.region==='Delhi'&&t.x>1&&t.type!=='auto'&&t.type!=='bus'){
      desired*=1+.19*clamp(1-road.heat(t.q)*1.8-f.load*.7,0,1)
    }
    if(t.driver){
      const d=t.driver;
      // Taxis surge into open gaps, delivery scooters dart away from
      // signals, and autos cruise at a lower ceiling even on wide streets.
      const open=1-clamp(f.load+road.heat(t.q),0,1);
      const surge=t.type==='cab'?.11*open*Math.sin(wave*1.47):0;
      desired=Math.min(d.speedCap,desired*(d.pace+surge))
    }
    if(!original&&t.damage)desired*=1-t.damage.total*.0014;
    // Express buses surge between stops, then brake distinctly as they
    // prepare to swing out. Still obey the queue solver and avoid contact.
    if(t.type==='bus'&&!g.daily){
      const pulse=.5+.5*Math.sin(wave*2.35);
      desired*=t.pullOut?(t.pullOut.elapsed>0?.73:.89):f.region==='Bengaluru'?.82+.36*pulse:.84+.22*pulse;
    }
    if(!original&&!g.jam&&['bike','swiggy','zomato','zepto','blinkit'].includes(t.type))bikeFilter(g,t,dt,lights);
    if(t.type==='auto'&&!g.daily&&!g.jam&&!(t.driver&&t.boarding)){
      if(!t.driver||t.returnLane===undefined)autoStep(g,t,dt,lights);
      desired*=autoSpeed(t);
    }
    if(t.driver){
      // Keep moving traffic playable on compressed urban stretches. Red
      // lights, service stops, other vehicles and contacts always overrule
      // the open-road pace. Pull stragglers back into their own group.
      desired=Math.max(desired,5.55);
      if(lead&&lead.packet===t.packet&&!t.hit){
        const stretch=clamp((lead.q-t.q-28)/37,0,1);
        desired+=Math.max(0,Math.min(t.driver.speedCap,lead.v+1.2)-desired)*stretch
      }
    }
    if(f.casual){
      // On the working side, ease off over the approach. A close follower
      // gets room to react. The taper never forces traffic into another lane.
      if(g.works?.length&&r.lanes>1&&!t.hit&&!t.special&&
         (t.z<g.dist||t.z-g.dist>Math.max(19,(g.v/3.6-t.speed)*1.9+7))){
        for(let k=Math.max(0,(g.workIndex||0)-1);k<g.works.length;k++){
          const w=g.works[k];
          if(w.start>t.z+80)break;
          if(t.z<w.end&&t.x*w.side>(r.lanes-2)*1.825){
            const cap=Math.max(6.8,f.base*.69);
            desired=Math.min(desired,Math.sqrt(cap*cap+4*Math.max(0,w.start-t.z)))
          }
        }
      }
      if(t.rearSUV)rearPass(g,t,dt,lights);
      if(t.driver){
        desired=cityPace(g,t,desired);
        if(local){
          desired=approachPace(g,t,lead,list[i+2],desired);
          if(t.merge&&dt)pickupAhead(g,t);
          citySignals(g,t,dt);
          if(priority&&dt>0)emergencyLane(g,t,priority,lights);
          const d=t.driver;
          if(t.special==='ambulance')desired*=1.22;
          if(t.clearUntil>f.time)desired=Math.min(d.speedCap,desired*1.09);
          if(t.special==='electric')desired=Math.min(desired,10);
          // A struck vehicle lifts off and flashes hazards while the
          // queue solver propagates braking back through the following pack.
          if(t.incidentUntil>f.time){
            // Let the struck vehicle clear a still-coupled front bumper
            // before braking. Otherwise it rebounds into the same driver
            // and charges a second hit for one collision.
            const trapped=t.z>=g.dist&&t.z-g.dist<trafficRange(t.type)+1.5&&
              Math.abs(t.x-g.x)<(widths[t.type]+g.car.width)*.5+.16;
            if(!trapped)desired=Math.min(desired,2.8)
          }
          // A short chain of warning lights follows the brake wave.
          // Expire the entire chain with the original impact, including
          // when the lead car has already moved out of the visible pack.
          if(lead&&lead.z-t.z<38){
            const direct=lead.incidentUntil>f.time;
            if(direct||lead.cautionUntil>f.time&&lead.cautionDepth<3){
              const depth=direct?1:lead.cautionDepth+1;
              const until=direct?lead.incidentUntil:lead.cautionUntil;
              if(!(t.cautionUntil>until)){
                t.cautionUntil=until;t.cautionDepth=depth
              }
              desired=Math.min(desired,lead.v+Math.max(0,lead.z-t.z-18+2*depth)*.46)
            }
          }
        }
      }
      if(t.type==='truck'){
        const y=g.path?.y,i=Math.floor(t.z);
        const slope=y&&i>=0&&i+16<y.length?(y[i+16]-y[i])/16:0;
        desired*=clamp(.91-2.8*slope,.68,.99)
      }
    }
    let limit=Infinity;
    let brakes=0;
    if(lead){
      limit=lead.q-(lead.packet===t.packet?13:85);
      brakes=lead.v;
      if(t.driver&&lead.packet===t.packet){
        // Track a moving target, with the original hard minimum still
        // enforced by the queue solver. Avoid synchronised stop/start waves.
        const target=Math.max(13,4.5+t.v*t.driver.headway);
        const room=lead.q-t.q-target;
        desired=Math.min(desired,Math.max(0,lead.v+room*.67))
      }
    }
    // A slower driver in the mirror is a leader for this lane. Brake while
    // there is still room, instead of changing lane or vehicle on re-entry.
    if(!original&&t.z<prev&&prev-t.z<95&&Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46+.03){
      const range=trafficRange(t.type);
      if(t.rearSUV&&prev-t.z<32)
        desired=Math.min(desired,Math.max(0,g.v/3.6+(prev-t.z-9)*.83)/road.scale(t.q));
      if(prev-t.z>=range-1e-6){
        const tail=road.coordinate(g.dist-range-.09);
        if(tail<limit){
          limit=tail;
          brakes=g.v/3.6/road.scale(t.q)
        }
      }
    }
    for(const light of lights){
      if(light.z<=t.z)continue;
      const stop=road.coordinate(light.z-4);
      if(light.color==='amber'&&stop-t.q<t.v*t.v/9+.4)break;
      if(stop<limit){
        limit=Math.max(t.q,stop);
        brakes=0;
      }
      break;
    }
    if(crossing&&crossing.z>t.z){
      const stop=road.coordinate(crossing.z-trafficRange(t.type)-.45);
      if(stop<limit){limit=Math.max(t.q,stop);brakes=0}
    }
    // Use the light/leader solver for braking. Followers see the bus slow
    // down on the same tick. Dwell starts on arrival, not in an upstream jam.
    const b=t.boarding;
    if(b){
      if(t.hit||(!['bus','cab','auto'].includes(t.type)&&t.special!=='courier')||t.x>=0)t.boarding=null;
      else if(b.q<=limit){
        if(t.driver)pullToKerb(g,t,b,dt);
        if(b.q-t.q<.02&&t.v<.2){
          b.left=Math.max(0,b.left-dt);
          if(!b.announced&&local&&(b.fare||t.special==='courier')&&
             t.z-g.dist>5&&t.z-g.dist<46&&typeof message==='function'&&!(g.message>0)){
            b.announced=true;message(b.fare?'Auto · agreeing a fare':'Delivery rider · checking address','bonus',1)
          }
        }
        if(b.left>0){limit=b.q;brakes=0}
        else {
          if(b.home!=null&&!t.merge)t.returnLane=b.home;
          if(t.driver&&f.casual){
            t.departUntil=f.time+2.7;
            if(t.type==='bus'&&f.region==='Bengaluru'&&Math.abs(t.z-g.dist)<72){
              t.hornUntil=f.time+.32;
              if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx)sound.tick(270,.23,'triangle',.17,244)
            }
          }
          t.boarding=null
        }
      }
    }
    // Brake in advance, then accelerate away smoothly as the queue moves.
    const gap=Math.max(0,limit-t.q);
    desired=Math.min(desired,Math.sqrt(brakes*brakes+9*gap));
    if(t.driver){
      const d=t.driver;
      // A stationary queue restarts one driver at a time. Passenger dwell
      // already includes a pause, so never charge a second wait for a stop.
      if(t.v<.15&&gap<.12&&brakes<.15&&!b)d.waiting=d.delay;
      if(d.waiting>0){
        d.waiting=Math.max(0,d.waiting-dt);
        desired=0
      }
    }
    let launch=t.driver?.launch??2.4;
    if(f.casual&&t.type==='truck')launch=1.17;
    if(t.departUntil>f.time&&t.type==='bus'&&f.region==='Bengaluru')launch*=1.42;
    t.v+=clamp(desired-t.v,-6*dt,launch*dt);
    const shift=Math.min(t.v*dt,gap);
    if(dt>0&&shift<t.v*dt)t.v=shift/dt;
    t.q+=shift;
    t.z=road.world(t.q);
    t.speed=t.v*road.scale(t.q);
    if(t.hit)finishInterruptedMerge(g,t,lights);
    if(local&&t.recovery)recoverVehicle(g,t,dt);
    if(t.type==='bus'||t.merge)trafficSoundCue(g,t);

    if(t.merge&&!t.boarding)mergeFromKerb(g,t,dt);
    if(t.pullOut){
      busPullOut(g,t,dt);
      if(!g.daily&&t.pullOut?.elapsed>0&&t.z-g.dist<65&&!t.hit){
        const m=t.pullOut,n=m.toots||0;
        if(n<3&&m.elapsed>=[.02,.38,.75][n]){
          m.toots=n+1;t.hornUntil=f.time+.27;
          if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx){sound.tick(270,.19,'triangle',.21,244);sound.tick(330,.17,'sawtooth',.09,295)}
        }
      }
    }
    else if(t.returnLane!==undefined)busReturn(g,t,dt);
    if(t.rowdy)rowdyStep(g,t,dt,lights);
    if(t.yielding)moveAside(g,t,dt,lights);
  }
  for(const t of list){
    const gap=t.z-g.dist;
    if(t.ghost||t.hidden)continue;
    if(typeof driverTalk!=='undefined'&&Math.abs(gap)<=8)driverTalk.observe(g,t,gap);
    if(t.passed===undefined) {
      t.passed=gap<9;
      t.armed=!t.passed;
    }
    if(t.passed) {
      if(gap<-.5&&original)continue;
      // Re-enter view alongside, never on top of a slow or stationary player.
      // When stopped astride a two-lane centre line only a narrow car fits.
      if(original&&Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46+.08) {
        t.x=(g.x>0?-1:1)*(g.route.lanes-1)*3.65*.5;
        // A previous impact must not pull the returning car back on top
        // of the player when its rebound decays on the next frame.
        t.deflect=0;
        if(Math.abs(t.x-g.x)<(g.car.width+widths[t.type])*.46) t.type='van';
      }
      if(gap>=-.5){t.passed=false;t.armed=false}
    }
    if(gap>=9) t.armed=true;
    const dx=Math.abs(t.x-g.x), width=g.car.width+widths[t.type];
    const range=trafficRange(t.type,original);
    if(t.contact&&(gap>range+.16||gap<-(original?2:range+.16)||dx>width*.46+.12))t.contact=null;
    // A car returning from behind is visible before it earns overtake points.
    // Resolve the contact even while another impact's effects are playing.
    if(!g.rushRide?.airborne&&gap<range&&gap>=(original?(t.contact?-2:-.4):-range)&&dx<width*.46)
      resolveTrafficContact(g,t,dt,prev,gap,dx,width,range);
    if(!t.passed&&gap<-2) {
      t.passed=true;
      if(t.armed && !t.hit && !t.scored) {
        t.scored=true;
        g.passes++;
        if(typeof driverTalk!=='undefined')driverTalk.pass(g,t);
        const close=dx<width*.5+.6;
        if(sound.enabled)sound.motor?.pass(close,t.type,t.x-g.x);
        g.charge=Math.min(1,g.charge+(close?.25:.09));
        if(close && !g.inv) {
          if(typeof rushFeel!=='undefined')rushFeel.pass(g,t);
          if(typeof rushHighlights!=='undefined')rushHighlights.pass(g,t,dx-width*.5);
          message('Near miss  +25%','bonus',.65);
          sound.tick(650,.2,'sine',.16,1120);
        }
      }
    }
  }
}

// Latch the contact normal until the two cars have actually separated. The
// longer-lived hit flag suppresses overtake bonuses and further cut-ins.
function resolveTrafficContact(g,t,dt,prev,gap,dx,width,range){
 const wall=g.route.lanes*1.825+.175-g.car.width/2,clearance=width*.46;
 const dir=Math.sign(g.x-t.x)||-Math.sign(t.x)||1;
 const fresh=!t.contact,original=g.daily||g.mission||g.multi;
 const returning=!original&&g.v<1&&Math.abs(g.vx)<.25&&(gap<0||t.contact==='left'||t.contact==='right');
 const startGap=original?t.z-t.speed*dt-prev:(t.prevZ??t.z)-prev;
 if(fresh){
   const front=startGap>=range-.01||(original?gap>range*.72:startGap>range*.52)&&dx<clearance*.85;
   t.contact=front?'front':dir>0?'left':'right';
   // A stationary queue may already be touching at the start of a tick.
   const drift=original||!dt||t.prevX==null?0:clamp((t.x-t.prevX)/dt,-6,6);
   if(!returning&&(g.v-t.speed*3.6>1||dir*(drift-g.vx)>.25))
     trafficImpact(g,t,gap,dx,width,range,drift);
 }else if(!original&&t.contact==='front'&&startGap<range-1e-5&&dx>=clearance*.8){
   // The driver slipped around the corner. A rebounding panel can make
   // contact again before the impact latch resets, this time on the side.
   t.contact=dir>0?'left':'right';
 }
 if(t.contact==='front'){
   // Clip just the current substep. Preserve the mass-dependent initial
   // impulse, then match the leader while the bumpers remain in contact.
   g.dist=Math.max(prev,Math.min(g.dist,t.z-range));
   if(!fresh)g.v=Math.min(g.v,t.speed*3.6);
   if(g.v<21&&Math.abs(g.steer)>.15)
     g.x=clamp(g.x+g.steer*1.8*dt,-wall,wall);
 }else{
   const normal=t.contact==='left'?1:-1;
   if(normal*(g.x-t.x)<clearance){
     if(!returning)g.x=clamp(t.x+normal*clearance,-wall,wall);
     if(normal*g.vx<0)g.vx=0;
     // If pinned against the divider, move the other car the remainder.
     if(normal*(g.x-t.x)<clearance-1e-6){
       t.trackX=t.x-(t.deflect||0);
       const edge=g.route.lanes*1.825+.175-widths[t.type]/2;
       t.x=clamp(g.x-normal*clearance,-edge,edge);
       g.x=t.x+normal*clearance;
       t.deflect=t.x-t.trackX;
     }
   }
 }
}

// Predict the same distance threshold the solver uses. These cues are
// cosmetic only. No RNG draws, changes to positions or replay clock events.
function trafficIntent(g,t){
 if(!t.hit&&g.trafficFlow?.casual){
   if(t.yielding)return {dir:Math.sign(t.yielding.target-t.yielding.home)*(t.yielding.elapsed>(t.yielding.hold||2.2)?-1:1),check:1,until:0};
   if(t.overtake)return {dir:Math.sign(t.overtake.to-t.overtake.from),check:1,until:.48-t.overtake.elapsed};
   if(t.departUntil>g.trafficFlow.time)return {dir:1,check:1,until:0};
   if(t.boarding&&t.boarding.q-t.q<40)return {dir:t.boarding.left<.65?1:-1,check:1,until:0}
 }
 const a=t.autoMove;
 if(a?.to!=null&&!t.hit&&!t.passed&&!a.done)return {dir:Math.sign(a.to-a.from),check:1,until:.85-a.elapsed};
 const m=t.pullOut||t.merge;
 if(!m||t.hit||t.passed||t.speed<1)return;
 const bus=!!t.pullOut,closing=Math.max(0,g.v/3.6-t.speed);
 const trigger=Math.max(m.wait,closing*(m.seconds+(bus?1:.82)));
 const gap=t.z-g.dist,returnAt=m.seconds+m.hold;
 if(!m.elapsed&&(closing<.1||gap>trigger+closing*.95))return;
 const returning=bus&&m.elapsed>=returnAt-.62;
 if(bus&&!returning&&m.elapsed>m.seconds)return;
 const dir=Math.sign(returning?m.home-m.to:m.to-m.from);
 const until=returning?returnAt-m.elapsed:m.elapsed?-m.elapsed:(gap-trigger)/Math.max(closing,.1);
 const check=clamp((.95-until)*2.4,0,1)*clamp((until+.22)*3.6,0,1);
 return {dir,check,until}
}
const trafficAudioState=new WeakMap();
function trafficSoundCue(g,t){
 if(typeof sound==='undefined'||!sound.enabled||!sound.ctx||typeof sound.tick!=='function'||t.hit)return;
 const gap=t.z-g.dist;
 if(gap>110||gap<0)return;
 let state=trafficAudioState.get(t)||0;
 const bus=t.type==='bus';
 if(bus&&gap<12&&!(state&2)&&g.v>35&&g.v/3.6>t.speed+2&&Math.abs(g.x-t.x)<6){
   // A short falling pair of engine harmonics as the bus draws alongside.
   sound.tick(112,.95,'triangle',.2,76);
   sound.tick(168,.81,'sawtooth',.055,114);
   state|=2
 }
 if(!(state&1)){
   const cue=trafficIntent(g,t);
   if(cue&&cue.until>0&&cue.until<=.82){
     // One brief audible warning. Lights and shoulder checks work on mute.
     const hz=bus?287:t.type==='auto'?453:542;
     const gain=clamp(1-gap/143,.24,.7);
     sound.tick(hz,.16,'triangle',gain*.27,hz*.96);
     sound.tick(hz*1.26,.13,'sawtooth',gain*.073,hz*1.21);
     if(typeof rushRadio!=='undefined')rushRadio.duck?.();
     state|=1
   }
 }
 if(state)trafficAudioState.set(t,state)
}

// Rowdy SUVs use the same longitudinal queue as other traffic. Their horns
// are clocked in simulation time, so pausing a drive also pauses the pattern.
function rowdyToot(g,t,type,pulse){
 const loud=type==='thar',last=pulse===2;
 t.hornUntil=g.trafficFlow.time+(last?.37:.23);
 if(typeof sound==='undefined'||!sound.enabled||typeof sound.tick!=='function')return;
 if(typeof rushRadio!=='undefined')rushRadio.duck?.();
 const pitch=loud?299:409,near=clamp(1-(t.z-g.dist)/118,.32,1);
 const len=last?(loud?.31:.21):loud?.145:.098;
 sound.tick(pitch,len,'triangle',.32*near,pitch*.987);
 sound.tick(pitch*1.245,len*.96,'sawtooth',.105*near,pitch*1.222)
}
function rowdyCanMove(g,t,dest,lights,recovering=false){
 if(requestedLane(g,t,dest))return false;
 const block=o=>o&&o!==t&&!o.finishTime&&Math.abs(o.z-t.z)<9&&
   !(recovering&&o.rival&&t.z-o.z>=trafficRange(t.type)-1e-6&&o.v/3.6<=t.speed+.4)&&
   Math.abs(o.x-clamp(o.x,Math.min(t.x,dest),Math.max(t.x,dest)))<2.52;
 return !lights.some(l=>l.z>t.z-2&&l.z<t.z+52)&&
   !g.works?.some(w=>w.start<t.z+42&&w.end>t.z-7)&&
   !g.holes?.some(h=>h.z>t.z-4&&h.z<t.z+32)&&
   !g.traffic.some(block)&&!g.streetUsers?.some(block)&&
   !block(g.rival)&&!g.extraRivals?.some(block)
}
// Autorickshaws sometimes ease off to scan for passengers, then make a
// signalled lane change only when the swept lane and the player are clear.
// Two-wheelers bias toward an available lane edge in slow city traffic.
// Their longitudinal leader solver remains unchanged.
function bikeFilter(g,t,dt,lights){
 if(dt<=0||t.hit||t.merge||t.pullOut||t.yielding||t.deflect||t.boarding)return;
 if(!t.driver&&!(g.route.urban||g.route.theme==='local'))return;
 const gap=t.z-g.dist;
 if(t.driver&&t.filterMove&&(t.passed||gap<18||gap>90||t.speed>17)){
   t.lean=0;
   if(Math.abs(t.x-t.filterMove.home)>.01)t.returnLane=t.filterMove.home;
   t.filterMove=null;return
 }
 const delivery=g.trafficFlow?.casual&&t.driver&&t.type!=='bike'&&(g.trafficFlow.pressure>.45||t.filterMove);
 if(gap<18||gap>82||t.speed>16||!delivery&&Math.abs(t.slot||0)%3!==1||t.returnLane!==undefined)return;
 const f=t.filterMove??={home:t.x,side:t.x>=0?-1:1,elapsed:0};
 if(f.elapsed>5.5){
   if(t.driver){
     t.lean=0;
     if(Math.abs(t.x-f.home)>.01)t.returnLane=f.home
   }
   return
 }
 f.elapsed+=dt;
 const packed=delivery&&t.speed<5.5&&g.traffic.some(o=>o!==t&&o.z>t.z&&o.z-t.z<23&&o.speed<6);
 const envelope=Math.sin(Math.PI*clamp(f.elapsed/5.5,0,1)),target=f.home+f.side*(packed?1.58:1.05)*envelope;
 if(!rowdyCanMove(g,t,target,lights)||Math.abs(gap)<Math.max(12,(g.v/3.6-t.speed)*1.4)||
    t.driver&&!mergeCorridor(g,t,target,.7)){
   if(t.driver)t.lean=0;
   return
 }
 t.x+=(target-t.x)*Math.min(1,dt*2.6);t.lean=(target-t.x)*.1;
}
function autoSpeed(t){
 const a=t.autoMove;if(!a||a.done)return 1;
 return a.elapsed<4.7?.63+.10*Math.sin(a.elapsed*1.1):1;
}
function autoStep(g,t,dt,lights){
 if(dt<=0||t.hit||t.passed||t.merge||t.pullOut||t.yielding||t.deflect)return;
 const gap=t.z-g.dist;
 if(!t.autoMove){
   if(Math.abs(t.slot||0)%3===2||gap<24||gap>86||t.speed<3)return;
   const local=g.trafficFlow?.region==='Bengaluru';
   t.autoMove={elapsed:0,from:t.x,to:null,done:false,scan:local?.95:1.25,sweep:local?1.16:1.35};
 }
 const a=t.autoMove;if(a.done)return;
 a.elapsed+=dt;
 if(a.elapsed>5.8){a.done=true;t.lean=0;return}
 const edge=(g.route.lanes-1)*1.825;
 const clear=dest=>rowdyCanMove(g,t,dest,lights)&&
   (!t.driver||mergeCorridor(g,t,dest,Math.max(.35,.85+a.sweep-(a.to==null?0:a.elapsed))))&&
   !(Math.abs(gap)<Math.max(18,(g.v/3.6-t.speed)*1.8+12)&&Math.abs(g.x-clamp(g.x,Math.min(t.x,dest),Math.max(t.x,dest)))<(g.car.width+widths.auto)*.5+.7);
 if(a.to==null&&a.elapsed>a.scan&&a.elapsed<3.6){
   const lane=Math.round((t.x+edge)/3.65)*3.65-edge;
   const options=[lane-3.65,lane+3.65].filter(x=>x>=-edge-.01&&x<=edge+.01);
   const dest=options.find(clear);
   if(dest!=null){a.from=t.x;a.to=dest;a.elapsed=0;}
 }
 if(a.to!=null){
   if(!clear(a.to)){
     t.lean=0;a.done=true;
     // The overtaking car controls the gap. Wait clear of it, then settle
     // on the nearest lane centre instead of lingering astride the paint.
     if(t.driver&&Math.abs(t.x-a.from)>.005){
       t.returnLane=Math.abs(t.x-a.from)<Math.abs(t.x-a.to)?a.from:a.to
     }
     return
   }
   const p=clamp((a.elapsed-.85)/a.sweep,0,1);
   t.x=a.from+(a.to-a.from)*p*p*(3-2*p);
   t.lean=(a.to-a.from)*.035*Math.sin(p*Math.PI);
   if(p===1){t.lean=0;a.done=true}
 }
}
function rowdyStep(g,t,dt,lights){
 const m=t.rowdy;
 if(!m||m.done||dt<=0)return;
 const gap=t.z-g.dist,closing=g.v/3.6-t.speed;
 const end=()=>{m.done=true;t.lean=0};
 if(t.hit||t.passed||t.deflect||t.yielding||gap<8){end();return}
 if(t.speed<2.6||g.v<12||g.jam||g.multi||g.mission||g.daily){
   if(m.warned)end();return
 }
 if(!m.warned){
   if(closing<1.5||gap>Math.max(36,2.34*closing+9))return;
   if(gap<Math.max(13,closing*1.45+5)){end();return}
   const edge=(g.route.lanes-1)*1.825;
   const side=Math.abs(t.x)>.6?-Math.sign(t.x):Math.sign(g.x)||m.side;
   m.from=t.x;
   // Never close the only escape lane in a dense group. A short swerve
   // still crosses the paint, leaving room on the next lane centre.
   const otherLanes=g.traffic.filter(o=>o!==t&&o.packet===t.packet&&!o.passed);
   const spare=[-edge,edge].some(x=>Math.abs(x-clamp(x,Math.min(t.x,t.x+side*3.65),Math.max(t.x,t.x+side*3.65)))>2.17&&
     otherLanes.every(o=>[o.x,o.merge?.to,o.pullOut?.to,o.pullOut?.home].every(pos=>pos==null||Math.abs(x-pos)>2.17)));
   const vacate=otherLanes.every(o=>[o.x,o.merge?.to,o.pullOut?.to,o.pullOut?.home].every(pos=>pos==null||Math.abs(t.x-pos)>2.17));
   m.full=spare||vacate;
   m.to=clamp(t.x+side*(m.full?3.65:1.26),-edge,edge);
   if(!rowdyCanMove(g,t,m.to,lights))return;
   m.warned=true;m.elapsed=0;m.pulse=0;m.turn=0;
 }
 if(!rowdyCanMove(g,t,m.to,lights)){end();return}
 m.elapsed+=dt;
 const cue=t.type==='thar'?[0,.29,.72,1.66,1.98]:[0,.21,.48,1.4,1.63];
 if(m.pulse<cue.length&&m.elapsed>=cue[m.pulse]){
   rowdyToot(g,t,t.type,m.pulse++);
 }
 if(!m.turn){
   if(closing<1.5||m.elapsed<.47||gap>Math.max(18,closing*1.48+5))return;
   if(gap<Math.max(11,closing*1.12+4)){end();return}
 }
 // Abort the remaining sweep if a boost brings the player alongside.
 if(gap<Math.max(8,closing*.42)){end();return}
 m.turn+=dt;
 const p=clamp(m.turn/(m.full?(t.type==='thar'?.96:.84):.63),0,1);
 t.x=m.from+(m.to-m.from)*p*p*(3-2*p);
 t.lean=(m.to-m.from)*.017*Math.sin(2*Math.PI*p);
 if(p===1)end()
}

// Only through traffic responds. A horn never clears a stopped queue,
// changes a timed challenge, or moves a crossing user or another racer.
function hornYield(g){
 if(!g?.trafficFlow||g.jam||g.multi||g.mission||g.daily)return false;
 // The solver orders traffic by distance. Only the nearest vehicle in
 // the driver's path can hear the request, even on repeated taps.
 for(const t of g.traffic){
   const gap=t.z-g.dist,w=widths[t.type];
   if(gap>42)break;
   if(!w||gap<=0||t.passed||Math.abs(t.x-g.x)>(g.car.width+w)*.5+.24)continue;
   if(t.hit||t.deflect||t.merge||t.pullOut||(t.rowdy?.warned&&!t.rowdy.done)||t.returnLane!==undefined||t.yielding||
      t.queue||t.row||t.rival||t.ghost||t.speed<2.5||gap<Math.max(7,(g.v/3.6-t.speed)*.65))return false;
   const side=Math.sign(t.x-g.x)||-1;
   const edge=(g.route.lanes-1)*1.825;
   const centre=Math.round((t.x+edge)/3.65)*3.65-edge;
   const room=1.825-w*.5-.16-side*(t.x-centre);
   const reach=Math.min(room,w<1?.97:w<1.5?.78:w<2?.52:.28);
   const target=t.x+side*reach;
   if(reach<.2||!yieldClear(g,t,target))return false;
   if(g.lights?.some((l,i)=>l&&l.z>=t.z&&l.z-t.z<35&&signalState(g,i)?.color!=='green'))return false;
   if(t.special==='ambulance'||t.boarding?.fare||t.special==='courier'&&t.boarding)return false;
   const d=t.driver,horn=typeof prefs==='undefined'?'city':prefs.hornStyle;
   const delay=d?.aggression==null?0:.14+d.aggression*.16+(horn==='sport'?.05:horn==='truck'?-.09:0);
   const hold=horn==='truck'?2.7:horn==='sport'?1.9:2.2;
   t.yielding={home:t.x,target,elapsed:0,delay,hold};
   if(d&&horn==='sport'&&d.aggression>.54){
     t.hornUntil=g.trafficFlow.time+.47;
     if(typeof sound!=='undefined'&&sound.enabled&&sound.ctx)sound.tick(382,.12,'triangle',.077,369)
   }
   return true
 }
 return false
}
function yieldClear(g,t,target){
 if(requestedLane(g,t,target)||g.streetZones?.some(s=>s.kind==='parked'&&Math.abs(s.z-t.z)<19&&
    target<t.x&&target-s.x<widths[t.type]*.5+1.1))return false;
 const blocked=u=>u&&u!==t&&!u.finishTime&&Math.abs(u.z-t.z)<9&&
   Math.abs(u.x-clamp(u.x,Math.min(t.x,target),Math.max(t.x,target)))<
     (widths[t.type]+(u.w||widths[u.type]||2))*.5+.35;
 return !g.traffic?.some(blocked)&&!blocked(g.rival)&&!g.extraRivals?.some(blocked)&&
   !g.streetUsers?.some(blocked)&&!g.works?.some(w=>w.start<t.z+14&&w.end>t.z)
}
function moveAside(g,t,dt,lights){
 const m=t.yielding,gap=t.z-g.dist;
 if(t.hit||t.passed||t.deflect){t.yielding=null;return}
 m.elapsed+=dt;
 if(t.speed<2.5||lights.some(l=>l.z>=t.z&&l.z-t.z<35))return;
 if(m.elapsed<m.delay)return;
 const back=m.elapsed>(m.hold||2.2),target=back?m.home:m.target;
 // Never sweep back across an approaching car. Stop easing out, too,
 // if the driver has switched to the other side in the meantime.
 if(gap<(back?Math.max(12,(g.v/3.6-t.speed)*1.55):5)||
    (!back&&(m.target-m.home)*(t.x-g.x)<0)||!yieldClear(g,t,target))return;
 const step=dt*(back?.64:widths[t.type]<1.5?1.05:.58);
 t.x+=clamp(target-t.x,-step,step);
 if(back&&t.x===target)t.yielding=null
}

// An interrupted cut-in may already be over the paint at contact. If a
// following driver is in the original lane, turning back would pin the two
// vehicles to the divider. Ease into the nearer outer lane once it is clear.
// Resume the regular solver for queues and whenever a player is alongside.
function finishInterruptedMerge(g,t,lights){
 if(g.daily||g.multi||g.mission||g.jam||g.route.lanes!==3||
    (!t.rowdy&&t.returnLane!==0)||!t.hit||t.speed<2.5||Math.abs(t.deflect||0)>.01)return;
 const ahead=t.z-g.dist,side=Math.sign(t.x),dest=side*3.65;
 if(ahead<=2||ahead>trafficRange(t.type)+.5||Math.abs(t.x)<=1.825||
    side*(t.x-g.x)<=.5||side*(t.x-g.x)>=(g.car.width+widths[t.type])*.41)return;
 if(rowdyCanMove(g,t,dest,lights,true))t.returnLane=dest;
}

// A passing car may interrupt the move. Resume only when the bus can
// safely return to its lane, never by cutting across a car alongside it.
function busReturn(g,t,dt){
 const gap=t.z-g.dist,away=t.returnLane-t.x;
 const separating=gap>2&&away*(t.x-g.x)>0;
 if(t.speed<1||Math.abs(t.deflect||0)>.01)return;
 if(!g.multi&&!g.daily&&!g.mission&&!yieldClear(g,t,t.returnLane))return;
 if(!separating&&gap>-12&&gap<Math.max(12,(g.v/3.6-t.speed)*1.4))return;
 t.deflect=0;
 t.x+=clamp(away,-dt*1.35,dt*1.35);
 if(Math.abs(away)<=dt*1.35)t.returnLane=undefined
}
function busPullOut(g,t,dt){
 const m=t.pullOut,gap=t.z-g.dist,closing=Math.max(0,g.v/3.6-t.speed);
 // Freeze the lateral move before drawing level. Don't sweep the rear of
 // the bus across a player who is already passing it or stuck behind it.
 if(t.hit||t.passed||gap<Math.max(10,closing*(m.elapsed?.56:1.3))){
   t.returnLane=m.home;
   t.pullOut=null;t.lean=0;return
 }
 if(!m.elapsed&&gap>Math.max(m.wait,closing*(m.seconds+1)))return;
 if(t.speed<1){t.lean=0;return}
 m.elapsed+=dt;
 const returning=m.elapsed>m.seconds+m.hold;
 if(!g.daily&&!g.multi&&!g.mission&&!yieldClear(g,t,returning?m.home:m.to)){m.elapsed-=dt;t.lean=0;return}
 const p=clamp((m.elapsed-(returning?m.seconds+m.hold:0))/m.seconds,0,1);
 const a=returning?m.to:m.from,b=returning?m.home:m.to;
 t.x=a+(b-a)*p*p*(3-2*p);
 t.lean=(b-a)*.015*Math.sin(2*Math.PI*p);
 if(returning&&p===1){t.pullOut=null;t.lean=0}
}

// A seeded, short lateral move. Leave a reaction window at high speed.
// Cancel an unstarted manoeuvre if the car arrives alongside the rider.
function mergeFromKerb(g,t,dt){
 const m=t.merge,gap=t.z-g.dist,closing=Math.max(0,g.v/3.6-t.speed);
 if(t.hit||t.passed||gap<Math.max(6,closing*.48)){
   t.merge=null;t.lean=0;return
 }
 if(!m.elapsed&&(gap>Math.max(m.wait,closing*(m.seconds+.82))||t.speed<1))return;
 if(t.driver){
   const remaining=Math.max(0,m.seconds-m.elapsed);
   // A delay for a crossing or another racer cannot turn into a last-second
   // cut-in. The rider stays on the kerb until they have been passed.
   if(gap<Math.max(7,closing*(remaining+.54))){
     t.merge=null;t.lean=0;return
   }
   if(!mergeCorridor(g,t,m.to,remaining+.28)||!yieldClear(g,t,m.to)){
     t.lean=0;return
   }
 }
 m.elapsed+=dt;
 const p=Math.min(1,m.elapsed/m.seconds);
 t.x=m.from+(m.to-m.from)*p*p*(3-2*p);
 t.lean=Math.sign(m.to-m.from)*Math.sin(Math.PI*2*p)*(t.type==='auto'?.036:.168);
 if(p===1){t.merge=null;t.lean=0}
}

// The wheel hits a low kerb on the left in town. A concrete divider
// resists more of the sideways momentum and scrubs speed off the car.
function wallImpact(g){
 const dir=Math.sign(g.x),speed=g.v/3.6;
 const kerb=g.route.theme==='local'||(g.route.urban&&dir<0&&!featureAt(g.path,g.dist)?.high);
 const original=g.daily||g.mission;
 const normal=Math.max(0,dir*g.vx)+Math.max(0,dir*g.yaw)*speed*.6;
 const angle=Math.atan2(normal,speed),severity=clamp(.08+normal/12+angle*.78,0,1);
 const heavy=clamp(g.car.weight/1700,.85,1.4);
 const loss=clamp((kerb?.025:.04)+(kerb?.19:.39)*severity/Math.sqrt(heavy),.025,.5);
 if(original)impact(.72);else impact(1-loss,true);
 if(typeof collisionDamage!=='undefined')collisionDamage.add(g,{
   zone:dir<0?'left':'right',loss:Math.max(0,speed*3.6-g.v),side:Math.abs(g.vx),mass:kerb?2400:18000,kind:kerb?'kerb':'barrier'
 });
 if(original)return;
 g.yaw=-dir*severity*(kerb?.065:.14);
 g.transfer=severity*(kerb?.47:.89);
 g.bump=(kerb?.93:.33)*severity;
 g.flash=severity*(kerb?.15:.32);
 g.charge=Math.max(0,g.charge-loss*.55);
 if(kerb)sound.tick(143,.17,'triangle',.25+.46*severity,44);
 else sound.tick(322,.18+.26*severity,'sawtooth',.12+.23*severity,64);
 message((kerb?'Kerb strike':severity<.45?'Barrier scrape':'Barrier hit')+(g.multi?'  +3 s':''),'hit',.75)
}

// Resolve contact along the road and across it independently. A glancing touch
// transfers lateral momentum, a square hit closes the speed gap with the lead car.
function trafficImpact(g,t,gap,dx,width,range,drift=0){
 const closing=Math.max(0,g.v-t.speed*3.6),side=clamp(dx/(width*.46),0,1);
 const other=trafficMass[t.type]||1450;
 const mass=other/(other+g.car.weight);
 const angle=gap<range*.62&&(t.contact!=='front'||g.daily||g.multi||g.mission)?1:side*side;
 const dir=Math.sign(g.x-t.x)||-Math.sign(t.x)||1;
 const bike=other<300,bus=other>6000,original=g.daily||g.mission;
 const vx=g.vx,lateral=Math.abs(vx-drift);
 // A bike triggers a braking and avoidance input. A heavy vehicle
 // absorbs most closing speed and produces a much stronger lateral kick.
 const avoid=bike?Math.min(2.65,closing*.032)*(1-angle):0;
 const kick=original?clamp((.45+.024*closing+lateral*.73)*(.29+angle)*(.6+mass),.2,6.5)
   :clamp((.2+.026*closing+lateral*.74)*(.26+angle)*(.4+mass*1.2)+avoid,.08,6.8);
 const loss=original?Math.min(g.v,closing*(.37+.61*mass)*(1-.8*angle)+lateral*2.4)
   :Math.min(g.v,closing*(.12+mass*1.04+(bike?.08:0))*(1-.86*angle)+lateral*(.7+mass*3));
 t.hit=true;
 if(g.trafficFlow?.street&&g.trafficFlow.casual&&loss>8){
   t.incidentUntil=g.trafficFlow.time+clamp(.92+loss*.043,1.45,4.4);
   if(loss>18&&!t.recovery)t.recovery={home:t.x-(t.deflect||0),wait:g.trafficFlow.time+.42};
   t.hornUntil=0
 }
 const speed=g.v;
 impact(1-loss/Math.max(.1,speed),!original);
 g.v=Math.max(0,speed-loss);
 const drain=original?Math.min(.42,.04+loss/340):Math.min(.57,.02+loss/310+mass*.12);
 g.charge=Math.max(0,g.charge-drain);
 g.vx=dir*kick;
 if(typeof collisionDamage!=='undefined'){
   const zone=t.contact||(gap>=range*.62?'front':dir>0?'left':'right');
   const lateralChange=Math.abs(g.vx-vx);
   collisionDamage.add(g,{zone,loss,side:lateralChange,mass:other,kind:'traffic'});
   collisionDamage.vehicle?.(t,zone,closing*(1-mass)*(1-angle*.86),lateralChange*(1-mass),g.car.weight,true)
 }
 g.yaw=dir*kick*.043;
 g.transfer=Math.min(1,kick*.17);
 g.flash=clamp(.05+loss/300+kick/65,.07,.41);
 g.inv=.48;
 if(!original){
   const force=clamp((closing/115)*(1-angle*.67)+lateral*.095,0,1);
   g.flash=clamp(.045+force*(.06+.43*mass),.045,.46);
   g.bump=Math.max(g.bump||0,force*(bus?.96:bike?.12:.39));
   g.transfer=Math.max(g.transfer,force*(bus?.92:bike?.57:.4));
   if(bus){sound.tick(81,.56,'sawtooth',.18+force*.42,23);sound.tick(128,.28,'triangle',force*.63,45)}
   else if(bike)sound.tick(610,.29,'triangle',.09+force*.23,260);
   else sound.tick(t.type==='auto'?228:153,.23,'sawtooth',.12+force*.29,48)
 }
 const edge=g.route.lanes*1.825+.175-widths[t.type]/2;
 t.trackX=t.x-(t.deflect||0);
 t.x=clamp(t.x-dir*Math.min(.61,kick*.19*(1-mass)),-edge,edge);
 t.deflect=t.x-t.trackX;
 // The queue solver still caps the other vehicle's motion at the next stop.
 if(!t.row){
   t.v+=Math.min(6,closing/3.6*(1-mass)*.67*(1-angle));
   if(!original)t.speed=t.v*g.trafficFlow.road.scale(t.q);
 }
 if(!g.daily&&!g.mission&&!g.multi&&typeof streetReaction==='function'){
   const kind=({bus:'bus',school:'bus',van:'suv',thar:'suv',creta:'suv',auto:'auto',bike:'bike',swiggy:'bike',zomato:'bike',zepto:'bike',blinkit:'bike'})[t.type]||'car';
   streetReaction(kind)
 }else message((angle>.57?'Sideswipe':bike?'Emergency brake':bus?'Heavy impact':'Rear impact')+(g.mission||g.daily||g.multi?'  +3 s':''),'hit',.78)
}

;
/* streetscape.js */
'use strict';
// House creative only. No third-party logos, beacons or clickable overlays.
function paintHoarding(c,x,y,w,h,index,night,city='Bengaluru'){
 c.save();c.translate(x,y);c.scale(w/480,h/140);
 c.fillStyle='#08131d88';c.fillRect(-6,-3,498,158);
 c.fillStyle='#121b27';c.fillRect(-6,-6,492,152);
 const labels=city==='Kolkata'?[['#12343a','#fcfcf4','#ffe09a','KOLKATA','CITY OF JOY'],['#642650','#fff6dd','#ffae68','KOL RADIO','CITY LO-FI'],['#153043','#ffffff','#61eeed','SALT LAKE','DRIVE THE CITY']]:city==='Delhi'?[['#12343a','#fcfcf4','#ffe09a','DELHI','CAPITAL REGION'],['#642650','#fff6dd','#ffae68','DELHI RADIO','CITY LO-FI'],['#153043','#ffffff','#61eeed','RING ROAD','DRIVE THE CITY']]:null;
 const [base,ink,accent,head,foot]=(labels||[
  ['#12343a','#fcfcf4','#ffe09a','ಬೆಂಗಳೂರು','BENGALURU    /    560 001'],
  ['#642650','#fff6dd','#ffae68','BLR RADIO','KANNADA LO-FI   /   76 BPM'],
  ['#153043','#ffffff','#61eeed','SILK BOARD','BEAT   00:58.34']
 ])[index];
 c.fillStyle=base;c.fillRect(0,0,480,140);
 c.beginPath();c.rect(0,0,480,140);c.clip();
 c.strokeStyle=accent;c.lineWidth=6;
 if(index===1){
   c.fillStyle='#231936';c.beginPath();c.arc(420,75,79,0,7);c.fill();
   for(let j=32;j<84;j+=12){c.lineWidth=2;c.beginPath();c.arc(420,75,j,0,7);c.stroke()}
   c.fillStyle=accent;c.beginPath();c.arc(420,75,19,0,7);c.fill()
 }else{
   for(let i=0;i<3;i++){
     c.fillStyle=i===0?ink:accent;c.beginPath();const a=356+46*i;
     c.moveTo(a,-1);c.lineTo(a+35,-1);c.lineTo(a+74,70);c.lineTo(a+35,141);c.lineTo(a,141);c.lineTo(a+39,70);c.fill()
   }
 }
 c.fillStyle=ink;c.font=index===0&&city==='Bengaluru'?'700 51px Kannada,Arial':'italic 900 54px Arial,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(head,20,53,310);
 c.fillStyle=accent;c.font='bold 22px Arial,sans-serif';c.fillText(foot,23,104,294);
 c.fillStyle='#fff3';c.fillRect(0,0,480,3);
 if(night){c.fillStyle='#fff1';c.fillRect(0,0,480,140)}
 c.restore()
}
function sponsorSheet(){
 sheet('Tech park hoardings',
  '<canvas id="sponsorView" width="900" height="418" style="width:100%;border-radius:10px" aria-label="Sample Bengaluru hoarding on a tech park building"></canvas>'+
  '<div class="region">ORR East · Bengaluru</div><p>See your brand on a tech park as players drive from KR Puram towards Mahadevapura. The sample hoardings stay on the buildings and leave the road clear.</p>'+
  btn('boardRun',icon('flag')+'Drive ORR East',true)+
  '<p class="note">Interested in a pilot? Reply to your invitation or <a target="_blank" rel="noopener noreferrer" href="https://github.com/rajarshichakraborti/blr-highway-rush/issues/new?title=Tech%20park%20hoarding%20enquiry">start a public enquiry on GitHub</a>. Keep private details out of public posts.</p>');
 const c=$('#sponsorView').getContext('2d');
 const draw=()=>{
   const sky=c.createLinearGradient(0,0,0,418);sky.addColorStop(0,'#6598bb');sky.addColorStop(1,'#ffd39b');
   c.fillStyle=sky;c.fillRect(0,0,900,418);
   const a=scenery||makeStreetscape(false);
   c.drawImage(a.tech[2],-44,15,280,550);c.drawImage(a.tech[1],558,57,520,465);
   c.drawImage(a.tech[0],135,-118,913,1388);
   c.drawImage(a.trees[0],-116,196,371,315);c.drawImage(a.trees[1],727,180,327,323)
 };
 draw()
}
/* City roadside art. Draw once on a palette change, then use as billboard sprites. */
function makeStreetscape(night=false,city='Bengaluru'){
  const kol=city==='Kolkata',blr=city==='Bengaluru';
  let ctx,state;
  const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const num=(a,b)=>a+(b-a)*rand(), int=n=>Math.floor(rand()*n), pick=xs=>xs[int(xs.length)];
  const tone=(a,b)=>night?b:a;
  function canvas(w,h){const s=document.createElement('canvas');s.width=w;s.height=h;return s}
  const grain=canvas(128,128),g=grain.getContext('2d'),n=g.createImageData(128,128);
  state=5361;
  for(let i=0;i<n.data.length;i+=4){const v=int(255);n.data[i]=v;n.data[i+1]=v;n.data[i+2]=v;n.data[i+3]=int(night?11:22)}
  g.putImageData(n,0,0);
  function sprite(w,h,seed,fn,noise=true){
    const prev=ctx,s=canvas(w,h);ctx=s.getContext('2d');state=seed;
    fn(w,h);
    if(noise){ctx.globalCompositeOperation='source-atop';rect(0,0,w,h,ctx.createPattern(grain,'repeat'))}
    ctx=prev;return s
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function path(xy){ctx.beginPath();ctx.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1])}
  function poly(c,...xy){path(xy);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
  function line(c,wt,...xy){path(xy);ctx.lineWidth=wt;ctx.strokeStyle=c;ctx.stroke()}
  function curve(c,wt,x,y,cx,cy,bx,by){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,bx,by);ctx.lineWidth=wt;ctx.strokeStyle=c;ctx.stroke()}
  function oval(x,y,w,h,c,a=0){ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,TAU);ctx.fillStyle=c;ctx.fill()}
  function grad(x,y,w,h,...stops){
    const ramp=ctx.createLinearGradient(x,y,x+w,y+h);
    stops.forEach((c,i)=>ramp.addColorStop(i/(stops.length-1),c));return ramp
  }
  const vgrad=(y,h,...stops)=>grad(0,y,0,h,...stops);
  function glow(x,y,rx,ry,color,alpha=1){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalAlpha*=alpha;
    const r=ctx.createRadialGradient(0,0,0,0,0,1);
    r.addColorStop(0,color+'ff');r.addColorStop(.35,color+'65');r.addColorStop(1,color+'00');rect(-1,-1,2,2,r);ctx.restore()
  }
  const textFont='Cond, "Barlow Condensed","Arial Narrow",Arial,sans-serif';
  function label(str,x,y,size,color,max,font=textFont,align='center'){
    ctx.font='700 '+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,x,y,max)
  }
  function transform(x,y,sx,sy,fn){ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);fn();ctx.restore()}
  function tint(x,y,w,h,a=.65){if(night){ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha*=a;rect(x,y,w,h,'#03142b');ctx.restore()}}
  function bulb(x,y,w,h,c='#fff5be',power=1){
    if(night)glow(x,y,w*2+10,h*7+12,c,.5*power);
    rect(x-w/2,y-h/2,w,h,c)
  }

  // Irregular leaf sprays are stamped at many sizes to keep mobile startup inexpensive.
  const palettes=[
    ['#102c24','#18392b','#254830','#3f5833','#61713b','#9a9a45'],
    ['#172f23','#263f25','#455529','#607137','#8b9846','#c9bc70'],
    ['#0c2421','#15372b','#284936','#3b6647','#5a844d','#a4ab57'],
    ['#171e21','#253526','#334426','#4b612a','#9f6629','#e09236'],
    ['#5c4211','#99631d','#c0841f','#e3a22f','#ffc03d','#ffea83'],
    ['#64202e','#922040','#b62756','#d9395f','#f05772','#ff927d']
  ];
  const sprays=palettes.map((colors,i)=>sprite(96,90,42+i,(w,h)=>{
    // Dense shaded middle, a broken fringe of individually picked-out leaves.
    for(let j=0;j<43;j++){
      const t=rand()*TAU,r=Math.sqrt(rand()),x=47+cos(t)*25*r,y=48+sin(t)*25*r;
      oval(x,y,num(7,13),num(6,10),colors[y<33?2:y<48?1:0],t)
    }
    for(let j=0;j<375;j++){
      const t=rand()*TAU,r=Math.sqrt(rand()),x=48+cos(t)*41*r,y=44+sin(t)*37*r;
      const luminance=Math.min(5,Math.max(0,Math.floor((88-y-x*.12)*.052+num(-1.44,1.4))));
      oval(x,y,num(1.6,5.9),num(.65,2.8),colors[luminance],t+num(-1.3,1.3))
    }
    tint(0,0,w,h,.58)
  },false));
  function spray(x,y,w,h,i=0){ctx.drawImage(sprays[i],x-w/2,y-h/2,w,h)}
  function foliage(x,y,rx,ry,color,bloom=-1) {
    const clouds=[];
    for(let i=0;i<29;i++){
      const a=num(0,TAU),d=Math.sqrt(rand()),px=x+rx*d*cos(a)*.88,py=y+ry*d*sin(a)*.84;
      clouds.push([px,py,num(.32,.61)*rx,num(.42,.68)*ry])
    }
    oval(x,y,rx*.71,ry*.65,tone('#1c3b25','#0b1920'));
    clouds.sort((a,b)=>b[1]-a[1]);
    for(const [cx,cy,w,h] of clouds){
      spray(cx,cy,w,h,cy>y+ry*.23?0:color);
      if(bloom>=0&&cy<y+ry*.4&&rand()<.30)spray(cx-w*.08,cy-h*.11,w*num(.25,.73),h*.48,bloom)
    }
  }
  function branch(x,y,bx,by,width,depth){
    const bend=num(-.36,.34)*(by-y),mx=(x+bx)/2+bend,my=(y+by)/2;
    curve(tone('#433a2f','#171b22'),width,x,y,mx,my,bx,by);
    curve(tone('#a08154','#4c4234'),width*.24,x-width*.29,y,mx-width*.23,my,bx,by);
    if(depth>0)for(const dir of [-1,1]){
      const dx=num(10,24)*dir;
      branch(bx,by,bx+dx,by-num(15,44),width*.47,depth-1)
    }
  }
  function broadleaf(i){
    const dims=[[448,377],[382,407],[0,0],[418,392]][i];
    return sprite(...dims,276+i,(w,h)=>{
      const x=w*.5,fy=h*[.46,.53,.5,.495][i],top=h*.44,spread=w*.418;
      const trunk=grad(x-17,h,34,0,'#342a22','#766450','#4e4538','#2a2825');
      ctx.lineCap='round';
      const b=i===0?21:14;
      poly(trunk,x-b-8,h,x-b*.48,h-62,x-12,fy,x+18,fy-16,x+b*.45,h-57,x+b+9,h);
      for(let k=0;k<24;k++){
        const bias=num(-1,1)*b*.4;
        curve(pick(['#160f0d5b','#f0c89442','#19171290']),num(.3,1.8),x+bias*2.1,h,x+bias*.56,h-55,x+bias,fy)
      }
      const crowns=[];
      for(let j=0;j<11;j++){
        const u=(j-5)/5,bx=x+spread*u*.76,by=fy-10+u*u*35+num(-13,12);
        branch(x+num(-7,7),h-num(99,141),bx,by,num(3,10),2);
        crowns.push([bx,by-31,num(38,62),num(63,87)])
      }
      tint(0,0,w,h,.5);
      const bloom=i===1?4:i===3?5:-1;
      for(let j=0;j<10;j++){
        const bx=x+num(-.32,.32)*w,by=fy+num(-66,52);
        branch(x+num(-9,8),h-num(79,125),bx,by,num(2.5,7),1);
        spray(bx,by,num(46,96),num(58,97),0)
      }
      for(const [bx,by,rx,ry] of crowns)foliage(bx,by,rx,ry,i===0?2:1,bloom);
      foliage(x,top*.64,w*.336,top*.524,i===0?1:2,bloom);
      for(let j=0;j<16;j++){
        const dx=num(-.26,.26)*w;
        spray(x+dx,top*.34+dx*dx*.0022+num(-8,8),num(42,70),num(41,67),i===1?1:2)
      }
      for(let j=0;j<36;j++){
        const t=rand()*TAU;
        spray(x+cos(t)*w*.35,fy-38+sin(t)*70,num(38,85),num(41,79),pick([0,1,2]))
      }
      for(let j=0;j<12;j++)spray(x+num(-31,31),h-num(0,5),num(11,24),num(5,16),0);
      if(night)glow(x,fy+67,80,99,'#ffc261',.085)
    })
  }
  function palms(){
    return sprite(362,527,1584,(w,h)=>{
      for(const [x,y,s,start] of [[248,240,.69,230],[150,94,1,181]]){
        curve('#3a322a',11*s,start,h,x+31,h*.63,x,y);
        curve('#b8a07a',4*s,start-2,h,x+28,h*.63,x-2,y);
        for(let i=1;i<47;i++){
          const t=i/47,u=1-t,tx=u*u*start+2*t*u*(x+31)+t*t*x,ty=u*u*h+2*t*u*h*.63+t*t*y;
          line('#221815a6',.9,tx-5*s,ty,tx+5*s,ty+1.8)
        }
        for(let k=0;k<34;k++){
          const dx=num(36,146)*s*(k%2?-1:1),dy=num(-64,145)*s;
          const midX=x+dx*.68,midY=y-num(21,104)*s;
          const deep=pick(['#16321e','#294823','#293b19','#294927']);
          curve(deep,2.4*s,x,y,midX,midY,x+dx,y+dy);
          const count=39;
          for(let k=1;k<count;k++){
            const t=k/count,u=1-t,px=x+2*u*t*(midX-x)+t*t*dx,py=y+2*u*t*(midY-y)+t*t*dy;
            const len=(sin(t*PI)*.8+.2)*s*num(16,56);
            const tipX=px+dx*.04+(t-.4)*len*.53*Math.sign(dx),tipY=py+len;
            poly(k%4===0?'#808445':deep,px,py,px+dx*.051,py+len*.15,tipX,tipY)
          }
        }
        for(let k=0;k<6;k++)oval(x+num(-8,8),y+num(-3,10),4*s,6*s,'#51401c')
      }
      tint(0,0,w,h,.55)
    })
  }
  function shrubs(i){
    return sprite(434,i===1?143:109,12511+i,(w,h)=>{
      rect(0,h-43,w,43,tone('#17321e','#081420'));
      for(let k=0;k<17;k++){
        const px=22+k*24,py=num(42,69);
        foliage(px,py,32,num(27,45),i===2?1:2,i===1?5:i===2?4:-1);
        for(let j=0;j<7;j++)spray(px+num(-14,14),py+num(9,43),num(16,39),num(22,44),pick([0,1,2]))
      }
      if(i===1){
        rect(0,h-42,w,42,tone('#c3b6a1','#424256'));
        for(let k=0;k<250;k++)rect(rand()*w,h-41+int(36),num(1,4),num(1,18),'#241e180f');
        rect(0,h-37,w,37,vgrad(h-37,37,'#0f1118aa','#33261a07','#110e1399'));
        for(let j=0;j<4;j++)rect(18+131*j,h-44,13,44,tone('#b8aa8d','#514f52'));
        rect(0,h-44,w,4,tone('#cec2af','#585c69'))
      }
      for(let j=0;j<275;j++){
        const x=rand()*w,y=h-num(3,i===1?12:28);
        poly(pick(night?['#182422','#273728']:['#818037','#696531','#49411f','#31351b']),x,h,x+num(-12,12),y,x+2,h)
      }
    })
  }
  // Textured plaster, grilled windows and shared rooftop details.
  function stucco(x,y,w,h,tone0,wear=1){
    rect(x,y,w,h,tone0);
    rect(x,y,w,h,grad(x,y,w*.6,h,'#fff7d824','#c9ae7500','#4a342835'));
    const count=Math.round(w*h/275*wear);
    for(let j=0;j<count;j++){
      const dx=x+num(0,w-7),dy=y+num(0,h-8);
      rect(dx,dy,num(.7,7),num(1,8),pick(['#55332910','#fff3c31c','#34261f1c','#f9ecd30c']))
    }
    for(let j=0;j<w/4*wear;j++){
      const dy=num(4,h*.21);
      rect(x+num(0,w-3),y,num(.5,3),dy,vgrad(y,dy,'#322e224a','#25180e00'))
    }
  }
  function sill(x,y,w,s=1){
    rect(x,y,w,7*s,'#c8b6a2');
    rect(x,y,w,2*s,'#eee3c9');rect(x,y+5*s,w,2*s,'#746358');
    rect(x,y+7*s,w,12*s,vgrad(y+7*s,12*s,'#17151788','#20181d00'))
  }
  function opening(x,y,w,h,grill=false){
    const lit=rand()<.32;
    rect(x-2,y-2,w+4,h+5,'#e1ceaf');
    rect(x,y,w,h,'#282d31');
    rect(x+3,y+3,w-5,h-5,lit?grad(x,y,w,h,'#9d8171','#c8a07c','#625140'):vgrad(y,h,'#697679','#373d42','#22232a'));
    const k=1+Math.round(w/22);
    for(let i=0;i<k;i++){
      const lx=x+w*i/k;
      rect(lx+2,y+2,num(3,6),h-4,pick(['#fff3cf14','#14100b55','#091b243c']));
      rect(lx,y,2,h,'#25252a')
    }
    rect(x,y+h*.31,w,1.8,'#282b2b');
    if(grill){
      for(let i=4;i<h;i+=4)rect(x,y+i,w,.9,'#191a1bcc');
      for(let i=5;i<w;i+=10)rect(x+i,y,1,h,'#303636');
      sill(x-3,y+h,w+7,.55)
    }
    if(night&&lit)lights.push(()=>{rect(x+3,y+3,w-6,h-6,vgrad(y,h,'#ffe8a0a0','#ffae6677','#ffc8792a'));glow(x+w/2,y+h*.41,w*.83,h,'#ffc362',.27)})
  }
  function aircon(x,y,s=1){
    transform(x,y,s,s,()=>{
      rect(2,5,30,20,'#1a192672');
      rect(0,0,30,20,'#e1dac7');rect(1,2,28,17,'#bebcad');
      oval(11,10,8,8,'#41454a');oval(11,10,4,4,'#6f7171');
      for(let j=0;j<6;j++)rect(4,4+j*2,14,.8,'#a8a59b');
      rect(21,5,6,3,'#9d3d27');
      line('#666050',1,29,15,33,16,35,31)
    })
  }
  function pot(x,y,s=1){
    transform(x,y,s,s,()=>{
      poly('#a85238',-8,0,8,0,6,14,-5,14);rect(-9,-1,18,4,'#c7693b');
      spray(0,-9,26,29,pick([1,2]));spray(7,-3,13,13,0)
    })
  }
  function rails(x,y,w,h){
    rect(x,y,w,h,'#18202636');
    for(let i=3;i<w;i+=7)rect(x+i,y,1.4,h,'#242933');
    rect(x,y,w,2.8,'#22272c');rect(x,y,w,.7,'#b39b80');
    rect(x,y+h*.69,w,1.4,'#272d31')
  }
  function rooftop(x,y,s=1,white=false){
    transform(x,y,s,s,()=>{
      rect(1,-3,46,3,'#675846');
      rect(6,-37,35,34,grad(6,0,35,0,...(white?['#adad9b','#fcf0cb','#c6c7b5','#696c68']:['#1f2529','#43464a','#282a2b','#131a21'])));
      for(let i=0;i<6;i++){
        rect(6,-7-i*5,35,1.5,'#00000075');rect(6,-9-i*5,35,1,'#ffffff23')
      }
      rect(9,-40,29,3,white?'#bdbfb0':'#30343c');
      rect(15,-43,17,3,'#31363c');
      line('#80796d',2,22,-43,22,-49,0,-49,0,10)
    })
  }
  function pole(x,y,h,w){
    rect(x-4,y,8,h,grad(x-4,0,8,0,'#523f31','#a69980','#5a5147'));
    for(let i=0;i<3;i++){
      rect(x-15,y+9+i*11,31,3,'#29262a');
      for(let j=0;j<3;j++)rect(x-12+j*11,y+4+i*11,3,6,'#382f29')
    }
    const side=x<w/2?1:-1;
    for(let i=0;i<6;i++){
      const ty=y+5+i*9,toY=ty+num(17,38),end=side===1?w-14:14;
      curve('#191919df',num(.75,1.8),x,ty,x+side*w*.4,ty+num(24,108),end,toY);
      curve('#191919df',num(.68,1.5),x,ty,x-side*19,ty+num(14,32),side===1?14:w-14,toY+8)
    }
    for(const u of [14,w-14])rect(u,y+14,2,Math.min(h-14,90),'#373336');
    rect(x-9,y+h*.59,18,25,'#e9bd45');rect(x-7,y+h*.61,14,3,'#9c3820');
    rect(x-7,y+h*.64,12,4,'#443d33')
  }
  let lights=[];
  function finishWall(w,h){
    tint(0,0,w,h,.72);
    if(night)for(const work of lights)work();
    lights=[]
  }
  function housing(i){
    const [w,h,stories]=[[370,366,4],[395,512,7],[402,303,3]][i];
    return sprite(w,h,1353+i,(w,h)=>{
      const primary=['#dbbf98','#dfdbcc','#ceb092'][i],accent=['#9c573c','#647e77','#d9934c'][i];
      const top=54,fh=(h-top-27)/stories;
      rect(7,top-20,w-84,h,'#b09f89');
      rect(22,top-30,w*.34,25,'#988676');
      rooftop(w*.65,top-18,.71);rooftop(w*.74,top-18,.69,i===2);
      rect(4,top-23,w-80,4,'#e4d6bc');
      line('#313339',1.4,31,2,31,top,31,14,58,14);
      for(let j=0;j<4;j++)rect(31+j*7,8,1,12,'#373538');
      stucco(6,top,w-15,h-top,primary);
      for(let j=0;j<stories;j++){
        const y=top+j*fh;
        for(let k=0;k<4;k++){
          const cw=(w-24)/4,x=11+k*cw,deck=((k+i)%3===0||i===0&&k===1);
          if(deck){
            rect(x,y+3,cw,fh-2,vgrad(y,fh,'#2e2a28','#847164','#655c50'));
            opening(x+10,y+fh*.2,cw*.37,fh*.75);
            opening(x+cw*.58,y+fh*.21,cw*.32,fh*.5,true);
            if(rand()<.52)pot(x+cw*.65,y+fh-14,.94);
            if(rand()<.34){
              line('#262834',1,x+5,y+fh*.58,x+cw-8,y+fh*.62);
              for(let p=0;p<3;p++)rect(x+8+p*14,y+fh*.58+p,11,num(9,21),pick(['#bd5445','#ddc598','#8796ab','#446387']))
            }
            rails(x+1,y+fh*.65,cw-2,fh*.35);
            sill(x-2,y+fh-1,cw+6,.85)
          }else{
            rect(x,y,cw,fh,vgrad(y,fh,'#442d1700','#d1c4ad31','#301b1e11'));
            opening(x+cw*.21,y+fh*.23,cw*.59,fh*.53,true);
            if(rand()<.54)aircon(x+cw*.62,y+fh*.66,.65);
            rect(x-1,y,5,fh,accent);rect(x+4,y,2,fh,'#6b473e8a')
          }
        }
        sill(1,y,w-4,.81)
      }
      rect(13,top,8,h-top,accent);rect(w-25,top,10,h-top,accent);
      rect(w*.496,top+1,11,h-top,accent);
      rect(w*.49,top+6,2,h-top,'#61462e');
      sill(0,top-4,w,1.36);
      for(const x of [3,w-76])spray(x+38,h-18,82,63,2);
      rect(0,h-28,w,28,'#a59178');
      rails(0,h-38,w,14);
      for(let k=0;k<7;k++)rect(5+k*(w-20)/6,h-39,9,39,'#dacbb8');
      rect(123,h-47,116,48,'#302f2d');
      for(let j=0;j<9;j++)rect(126,h-45+5*j,110,3,'#71513b');
      rect(179,h-47,3,47,'#241d19');
      sill(120,h-49,123,.65);
      if(i!==1)pole(i===0?w-46:50,43,h-43,w);
      finishWall(w,h);
      if(night)for(const x of [127,232])bulb(x,h-47,6,4)
    })
  }

  // A Latin line is always available. If the host lacks the local script,
  // show the English descriptor in its place, never missing-glyph boxes.
  const localFont=kol?'"Noto Sans Bengali","Bangla Sangam MN","Nirmala UI",sans-serif':
    blr?'"Kannada","Noto Sans Kannada","Nirmala UI",sans-serif':'"Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif';
  g.font='700 22px '+localFont;
  const glyphs=kol?['ক','আ','ম']:blr?['ರ','ಶ','ಅ']:['क','प','आ'];
  const hasLocal=new Set(glyphs.map(ch=>g.measureText(ch).width)).size>1;
  const shopsData=kol?[
    [['TEA STALL','চায়ের দোকান','TEA & SNACKS','#a13421','#ffe486'],['SWEET SHOP','মিষ্টি','FRESH SWEETS','#15665f','#fff2cd'],['BAKERY','বেকারি','FRESH BREAD','#dc9a2d','#452314']],
    [['FRUITS','ফল','FRESH DAILY','#456226','#f2efa6'],['GROCERY','মুদি দোকান','OPEN DAILY','#154677','#fff1c5'],['PHARMACY','ওষুধের দোকান','MEDICINES','#087767','#ffffff']],
    [['HOTEL','ভাতের হোটেল','RICE & CURRY','#822624','#ffd87b'],['CHA','চা','MILK TEA','#492c26','#ffe5ae'],['GARAGE','গ্যারেজ','SERVICE & TYRES','#184275','#ffe38b']]
  ]:!blr?[
    [['KULCHA','कुलचा','CHOLE KULCHE','#a7351d','#ffecc7'],['CHAI','चाय','ADRAK CHAI','#086560','#fff6e2'],['BAKERY','बेकरी','RUSK & BREAD','#e8ab36','#482324']],
    [['FRUIT MART','फल भंडार','SEASONAL FRUIT','#416529','#fff3bc'],['KIRANA','किराना','PROVISIONS','#163d72','#fff4d0'],['CHEMIST','दवाइयाँ','MEDICINES','#0b6853','#ffffff']],
    [['DHABA','ढाबा','DAL & ROTI','#91261e','#ffed98'],['CHAAT','चाट','ALOO TIKKI','#6f2853','#ffe5ae'],['TYRE SHOP','टायर','SERVICE & TYRES','#153775','#ffe38b']]
  ]:[
    [['DARSHINI','ದರ್ಶಿನಿ','PURE VEG','#a13421','#ffe486'],['CHAI','ಚಹಾ','TEA & SNACKS','#15665f','#fff2cd'],['BAKERY','ಬೇಕರಿ','FRESH BREAD','#dc9a2d','#452314']],
    [['FRUITS','ಹಣ್ಣುಗಳು','FRESH DAILY','#456226','#f2efa6'],['SUPERMARKET','ಸೂಪರ್ ಮಾರ್ಕೆಟ್','OPEN DAILY','#154677','#fff1c5'],['PHARMACY','ಔಷಧಿ','24 HOURS','#087767','#ffffff']],
    [['TIFFIN ROOM','ತಿಂಡಿ ಮನೆ','SOUTH INDIAN','#822624','#ffd87b'],['COFFEE','ಕಾಫಿ','FILTER KAAPI','#492c26','#ffe5ae'],['GARAGE','ಗ್ಯಾರೇಜ್','SERVICE & TYRES','#184275','#ffe38b']]
  ];
  function shopBay(x,y,w,h,data,type){
    const [name,local,english,bg,fg]=data;
    const top=y+47;
    // Recessed shop front, grilles, shelves and aluminium framing.
    rect(x,top-3,w,h-42,vgrad(top,h,'#28201f','#7d6246','#211d18'));
    for(let j=0;j<5;j++){
      for(let k=0;k<14;k++){
        rect(x+3+k*(w-6)/14,top+j*13+num(2,5),num(3,10),8,
          pick(['#c49853','#6e534a','#ce6555','#eac67c','#7e814e','#b5b3b1','#bb783d']))
      }
      rect(x,top+10+j*13,w,3,'#312d27')
    }
    for(const p of [.04,.32,.67,.96]){
      rect(x+w*p-4,top,7,h-46,'#c3aea0');rect(x+w*p,top,3,h-46,'#544c43')
    }
    rect(x+w*.34,top+4,w*.3,h-46,vgrad(top,h-46,'#16191f','#302e29','#70604c'));
    rect(x+4,top+4,w*.91,h-48,'#23475a26');
    if(type!==2){
      rect(x+w*.03,top+43,w*.48,22,'#af8365');
      rect(x+w*.03,top+40,w*.48,4,'#e4d3bd');
      for(let k=0;k<6;k++){
        rect(x+w*.045+11*k,top+num(31,34),9,8,k%2===0?'#c0803b':'#d2ac79');
        rect(x+w*.045+11*k,top+31,9,2,'#554f49')
      }
    }else{
      rect(x+w*.36,top+1,w*.64,64,'#81827e');
      for(let k=0;k<22;k++)rect(x+w*.36,top+2+k*3,w*.64,1.3,'#40434a');
      rect(x+w*.36,top,w*.64,64,grad(x+w*.36,0,w*.64,0,'#11141588','#f1d2b422','#13131672'))
    }
    rect(x-1,top-2,w+2,24,vgrad(top,24,'#11121ada','#11121a00'));
    if(type===1){
      for(let k=0;k<14;k++){
        const left=x+(w*k/14),dw=w/14;
        poly(k%2===0?'#f1dfab':bg,left,top-4,left+dw,top-4,left+dw-4,top+8,left-4,top+8);
        rect(left-4,top+8,dw+1,4,k%2===0?'#c7af8a':'#623228')
      }
    }
    if(night)lights.push(()=>{
      rect(x+2,top+5,w-4,58,vgrad(top,60,'#ffe7926c','#ffc1761a','#ffc17600'));
      bulb(x+w*.5,top+14,w*.33,1.7,'#ffe3ae',.6);glow(x+w*.44,top+42,w*.52,56,'#ffbd5d',.21)
    });
    const sign=()=>{
      rect(x-2,y-1,w+4,47,'#34343a');
      rect(x,y,w,43,bg);rect(x,y,w,43,vgrad(y,43,'#ffedc92a','#ffedc900','#150c193a'));
      rect(x,y,w,1,'#f9eac0');rect(x,y+42,w,1,'#f4d0a7');
      label(hasLocal?local:english,x+w/2,y+11,hasLocal?16:13,fg,w-9,hasLocal?localFont:textFont);
      label(name,x+w/2,y+30,24,fg,w-11);
      if(night)glow(x+w/2,y+22,w*.9,38,fg,.15)
    };
    if(night)lights.push(sign);else sign()
  }
  function shops(i){
    return sprite(620,305,71871+i,(w,h)=>{
      const widths=[[224,170,203],[158,260,179],[219,159,219]][i];
      let x=12;
      for(let j=0;j<3;j++){
        const sw=widths[j],levels=(j+i)%2===0?2:1,sy=h-121+num(-3,5),upper=sy-levels*63;
        const col=pick(['#dec9ac','#c1b495','#efd2af','#cfa58e','#c5c9ad','#d1ab88']);
        if(levels===2){rooftop(x+sw*.65,upper-5,.88);rect(x+16,upper-19,67,20,'#b29778')}
        else rooftop(x+14,upper-4,.71,true);
        stucco(x,upper,sw,h-upper,col,1.6);
        rect(x+sw-9,upper,9,h-upper,'#41353660');
        for(let k=0;k<levels;k++){
          const yy=upper+k*63;
          const balcony=j===1||k===1&&rand()<.65;
          if(balcony){
            rect(x+9,yy+7,sw-19,54,'#78685a');
            opening(x+sw*.32,yy+13,sw*.27,48);opening(x+sw*.68,yy+16,sw*.18,29,true);
            pot(x+26,yy+45,1.2);pot(x+45,yy+51,.7);
            rails(x+3,yy+38,sw-7,25)
          }else{
            for(let col=0;col<3;col++){
              opening(x+sw*(.08+col*.31),yy+17,sw*.2,31,true)
            }
          }
          sill(x-3,yy,sw+6,.8);
          if(rand()<.77)aircon(x+sw*.71,yy+36,.79)
        }
        shopBay(x+4,sy,sw-10,h-sy,shopsData[i][j],j);
        x+=sw
      }
      rect(4,h-12,w-8,12,'#80766b');sill(4,h-14,w-8,.64);
      for(let k=0;k<5;k++){
        const x=pick([19,182,405,570])+num(-4,15);pot(x,h-26,num(.8,1.25))
      }
      const sx=83+147*i;
      poly('#2a2d2e',sx,h-40,sx+22,h-40,sx+28,h-3,sx-4,h-3);
      rect(sx+1,h-37,21,29,'#d6ae5a');label(i===2?'99':'OPEN',sx+11,h-27,10,'#481c13',18);
      rect(sx+4,h-18,14,2,'#693527');
      pole(i===0?42:w-47,23,h-23,w);
      finishWall(w,h)
    })
  }
  function officeBlock(x,top,width,h,floors,style,side=1){
    const edge=Math.round(width*[.21,.15,.24][style]);
    const fw=width-edge,fx=x+(side===1?0:edge),fh=(h-top)/floors;
    const glass=[
      [['#60869f','#a1c3ce','#6b96a3','#cbb598','#4c5e68','#203343'],['#112539','#133342','#334459','#243444','#203243','#101827']],
      [['#5a7b83','#99beb5','#8fb6b7','#56787a','#546c6e','#212d3d'],['#142736','#0d2530','#203941','#38434a','#203847','#0b1625']],
      [['#a2b6bf','#718e9f','#acb8be','#d7aa8e','#a77861','#403e40'],['#0c2234','#1a2a3e','#1f3038','#354057','#4d4451','#12222e']]
    ][style][night?1:0];
    const rim=tone('#ccd1cf','#626578'),seam=tone('#243748','#091124'),lit=tone('#ffe3b6','#ffe599');
    function glassWall(x0,ww,flank){
      const count=Math.max(4,Math.round(ww/(fh*(flank?.32:.48)))),cw=ww/count;
      rect(x0,top,ww,h-top,vgrad(top,h-top,...glass));
      for(let row=0;row<floors;row++){
        const y=top+fh*row;
        const shade=rand();
        for(let col=0;col<count;col++){
          const px=x0+col*cw;
          const mid=rand();
          if(mid<(night?.16+shade*.28:.045)){
            rect(px,y+1,cw,fh*.76,pick(night?['#ffd79670','#90ccdfad','#ff9f466e','#bac7d78c']:['#debd9996','#e1ddbe67']));
            rect(px+.17*cw,y+fh*.16,cw*.64,1.4,rand()<.54?lit:'#effaffcc');
            if(rand()<.4)rect(px+.12*cw,y+.49*fh,cw*.6,fh*.29,'#15263278')
          }else rect(px,y,cw,fh*.83,pick(['#04192d24','#efffff09','#20304416','#ffffff19','#0212230a']));
          if(shade>.66)rect(px,y+1,cw,fh*.26,'#10203840')
        }
        rect(x0,y+fh*.775,ww,fh*.225,night?'#071c2c':'#243b4b9b');
        rect(x0,y+fh*.78,ww,1.8,seam);
        rect(x0,y+fh*.9,ww,1,'#faffe95b')
      }
      for(let k=0;k<count;k++){
        rect(x0+k*cw,top,1,h-top,seam);rect(x0+1+k*cw,top,.8,h-top,'#ffffff63')
      }
      if(flank)rect(x0,top,ww,h-top,'#00071965');
      else{
        rect(x0,top,ww,h-top,grad(x0,top,ww*.56,ww*.14,'#1f414522','#fff7d720','#dcf8ff22','#ffffff00'));
        for(let j=0;j<3;j++){
          const px=x0+ww*(.5+j*.1);
          poly(night?'#81acb809':'#ecfbff21',px,top,px+cw,top,px-ww*.36+cw,h,px-ww*.36,h)
        }
        for(let k=0;k<=count;k+=style===0?6:8)rect(x0+cw*k,top,style===2?3:1.7,h-top,rim)
      }
      rect(x0,top-5,ww,7,seam);rect(x0,top-5,ww,2,rim);
      if(night)rect(x0,top+1,ww,2,['#53ddf6','#b4e3c8','#e79872'][style])
    }
    // Slight convergence on the return wall and recessed mechanical roof.
    rect(fx+15,top-18,fw*.65,17,tone('#58636a','#222a38'));
    rect(fx+31,top-25,fw*.25,13,tone('#849299','#344052'));
    for(let j=0;j<5;j++)rect(fx+15,top-16+2.4*j,fw*.65,1,seam);
    const mastX=fx+fw*.4;
    line(seam,1.6,mastX,top-22,mastX,top-37);
    if(night)bulb(mastX,top-37,2.5,2.5,'#ff5a30');
    glassWall(fx,fw,false);
    ctx.save();ctx.translate(fx+(side===1?fw:0),top);ctx.transform(side,.19,0,1,0,-top);glassWall(0,edge,true);ctx.restore();
    if(style===0){
      rect(fx+11,top-6,24,h-top+9,seam);
      for(let j=0;j<4;j++)rect(fx+13+5*j,top-6,2.6,h-top,rim);
      for(let k=3;k<floors;k+=4){
        rect(fx,top+fh*k-6,fw+2,7,rim);rect(fx,top+fh*k+1,fw+2,4,'#091927ad')
      }
    }else if(style===1){
      for(let k=0;k<=floors;k+=2){
        const y=top+fh*k;
        rect(fx-4,y-5,fw+8,7,rim);rect(fx-4,y+2,fw+8,4,'#061620b4');
        rect(fx-4,y-4,fw+8,1,night?'#8cceb8':'#ffffff')
      }
    }else{
      for(let k=0;k<5;k++){
        const xx=fx+k*(fw-5)/4;
        rect(xx,top-10,6,h-top+10,seam);rect(xx,top-10,3,h-top+10,rim)
      }
      for(let j=3;j<floors;j+=5){
        rect(fx+1,top+fh*j-3,fw-2,4,rim);
        if(night)rect(fx+1,top+fh*j,fw-2,1.5,'#ffa44c')
      }
    }
  }
  function tech(i,bare=false){
    const dims=[[363,552],[456,410],[338,657]][i];
    return sprite(...dims,84504+i,(w,h)=>{
      if(i===0){
        officeBlock(179,142,177,h,13,2);
        officeBlock(6,43,284,h,16,0)
      }else if(i===1){
        officeBlock(187,43,258,h,12,1,-1);
        officeBlock(4,109,233,h,10,1,1)
      }else{
        officeBlock(126,47,207,h,22,2,1);
        officeBlock(6,185,202,h,16,2,-1)
      }
      const pw=w-42;
      rect(21,h-75,pw,75,tone('#3e484c','#202b3a'));
      rect(22,h-49,pw-2,49,tone('#28313a','#131725'));
      for(let k=28;k<w-47;k+=19){
        rect(k,h-48,17,43,vgrad(h-47,43,...(night?['#cfab72','#a98d5c','#514537']:['#94b0b9','#515b61','#2f3741'])));
        rect(k,h-24,17,8,'#ffffff45');
        rect(k+10,h-38,4,29,'#1e2b3849')
      }
      rect(12,h-84,w-24,11,tone('#ccc8b4','#575968'));rect(16,h-75,w-32,4,tone('#978577','#292d39'));
      if(night)rect(18,h-71,w-36,2,'#ffdb92');
      for(const k of [36,w/2-68,w/2+64,w-38])rect(k,h-71,7,71,tone('#d8d1c4','#595760'));
      rect(w/2-47,h-46,94,47,tone('#5d6264','#9a8464'));
      for(let j=0;j<4;j++)rect(w/2-43+22*j,h-43,20,41,'#18293588');
      rect(w/2-59,h-52,118,6,tone('#bbb9ae','#ba9f7c'));
      label(['TECH PARK','IT CAMPUS','BLOCK C'][i],w/2,h-62,15,'#f7f3e3',115,'Arial,sans-serif');
      rect(0,h-4,w,4,tone('#756b58','#15182a'));
      for(const x of [w*.12,w*.26,w*.79,w*.92]){
        spray(x,h-20,73,48,1);spray(x-19,h-20,62,40,2);
        rect(x-28,h-10,56,9,tone('#a7a4a1','#444150'))
      }
      if(night)glow(w/2,h-22,101,48,'#f4b263',.32)
      const [bx,by,bw]=[[26,119,197],[15,151,177],[16,263,178]][i];
      if(!bare)paintHoarding(ctx,bx,by,bw,bw*140/480,i,night,city)
    })
  }

  // The same two static stall textures serve every street block in a
  // palette. Their narrow footprint and high fascia keep the road visible.
  function foodCart(i){
    const [name,native,tag,paint,edge]=(
      kol?[['BHARER CHA','ভাঁড়ের চা','CLAY CUPS','#174c74','#63daef'],['PHUCHKA','ফুচকা','TAMARIND WATER','#8d281e','#ffac38']]:
      blr?[['FILTER KAAPI','ಫಿಲ್ಟರ್ ಕಾಫಿ','FRESH BREW','#7e3422','#ffb340'],['MASALA DOSA','ಮಸಾಲೆ ದೋಸೆ','HOT TIFFIN','#125340','#ccea71']]:
      [['NIMBU PANI','नींबू पानी','FRESH LIME','#095454','#e6f548'],['CHOLE KULCHE','छोले कुलचे','HOT KULCHE','#832435','#fbbc3f']]
    )[i];
    return sprite(288,232,3110+i,()=>{
      const post=tone('#4c4b4f','#272731'),ivory=tone('#fff1cd','#e7bd8c');
      const steel=grad(0,0,47,0,'#5f6265','#f3f4e2','#59616a','#d2cec2');
      oval(143,224,136,8,'#0b101967');
      for(const x of [60,226]){
        oval(x,198,32,32,'#17202a');oval(x,198,26,26,'#86837e');
        oval(x,198,23,23,'#19212d');
        for(let j=0;j<12;j++)line('#a09987',1.5,x,198,x+23*cos(j*PI/6),198+23*sin(j*PI/6));
        oval(x,198,5,5,ivory)
      }
      rect(22,53,244,94,tone('#332730','#201824'));
      rect(25,67,238,81,vgrad(67,81,'#251e25','#a96432','#502833'));
      for(const x of [24,258]){rect(x,53,7,118,post);rect(x+1,53,2,108,'#b8ac9c')}
      for(let j=0;j<8;j++){
        const x=40+j*29;line('#281719',2,x,59,x,84+(j%2)*4);
        if(night)glow(x,85,28,25,'#ffb03f',.68);
        oval(x,84+(j%2)*4,4,5,night?'#ffedaf':'#f4ce83')
      }
      // Steel urn, curved handle and ladle. Lime carts carry a sugarcane
      // green jug instead, and Kolkata tea stalls stack small clay cups.
      transform(49,98,1,1,()=>{
        const urn=!blr&&!kol&&!i?'#92b847':steel;
        line('#b0aaaa',5,4,12,-5,12,-5,25,5,25);
        rect(0,5,47,40,urn);oval(23,5,24,6,'#c9c7be');
        oval(23,1,5,4,'#64616b');rect(36,29,15,4,'#47403b');rect(48,30,4,7,ivory)
      });
      if(i){
        if(kol){
          for(let row=0;row<4;row++)for(let j=0;j<7-row;j++){
            const x=127+16*j+row*8,y=137-row*10;
            oval(x,y,9,8,'#d97924');oval(x-2,y-2,7,5,'#ffbf52')
          }
        }else{
          for(let j=0;j<4;j++)oval(177,139-j*7,52-j*3,7,j===3?'#f8cf78':'#b0602b');
          if(blr)poly('#f2a432',139,130,164,93,198,130)
        }
      }else for(let j=0;j<6;j++){
        const x=121+j*20;
        if(!blr&&!kol){oval(x,121,10,11,j%2?'#c5db56':'#f3de4f');oval(x-4,135,10,11,'#a9c84b')}
        else{
          const cup=kol?'#d77946':'#ddd9c4';
          poly(cup,x-7,123,x+7,123,x+5,142,x-5,142);
          oval(x,123,8,3,ivory);oval(x,123,6,2,'#5c2d16');
          if(j%2===1)curve('#fff6da95',2,x,116,x-8,110,x+2,99)
        }
      }
      rect(19,146,250,46,paint);rect(12,142,264,6,ivory);
      rect(22,187,244,4,edge);rect(22,192,244,5,post);
      label(hasLocal?native:tag,144,167,hasLocal?28:24,'#fff7db',225,hasLocal?localFont:textFont);
      rect(8,5,272,53,paint);rect(8,5,272,4,edge);
      label(name,144,33,41,'#fff9dc',250);
      for(let j=0;j<14;j++){
        const x=4+j*20,colour=j%2?ivory:edge;
        rect(x,56,20,10,colour);oval(x+10,65,10,8,colour)
      }
      if(night){bulb(144,54,244,2,'#fff7d2',.21);glow(136,129,134,54,'#ffc366',.24)}
    })
  }
  function billboard(i){
    return sprite(456,366,75842+i,(w,h)=>{
      // Galvanized monopole, lattice frame and top-mounted downlights.
      const steel=tone('#383b3f','#14192a');
      rect(215,182,27,184,grad(215,0,27,0,steel,tone('#a2a299','#484352'),steel));
      rect(193,h-10,69,10,steel);
      for(let j=0;j<7;j++)line(steel,3,83+j*41,203,105+j*41,221,125+j*41,204);
      rect(83,218,285,4,steel);rect(98,200,259,4,steel);
      for(let y=223;y<h-8;y+=9)line(steel,1.3,243,y,250,y);
      rect(249,217,2,h-217,steel);
      rect(4,18,448,186,'#212729');rect(1,17,454,4,'#b1afa3');
      ctx.save();ctx.beginPath();ctx.rect(8,21,440,178);ctx.clip();
      if(i===0){
        rect(8,21,440,178,grad(8,21,440,160,'#772219','#aa4824','#da6b2f'));
        oval(373,138,108,114,'#f5b342');
        for(let k=0;k<23;k++){
          const a=TAU*k/23;line('#faefe064',1.5,386,146,386+cos(a)*110,146+sin(a)*110)
        }
        label(city.toUpperCase(),31,57,21,'#ffd28f',204,'Arial,sans-serif','left');
        label(blr?'FILTER KAAPI':'FRESH CHAI',27,114,63,'#fff0c9',238,textFont,'left');
        label('Brewed fresh daily',33,163,17,'#ffdc9c',221,'Arial,sans-serif','left');
        const metal=grad(287,0,143,0,'#4f352a','#c6a36c','#fbdfaa','#98744b','#efdc9d','#8b5b35','#452c24');
        oval(360,184,79,13,'#55251364');
        rect(293,139,135,30,metal);oval(360,166,68,19,metal);oval(360,138,68,20,'#f7e7b7');
        oval(360,138,62,16,'#754529');
        poly(metal,315,78,405,78,390,150,330,150);
        oval(360,79,46,14,'#fbdda2');oval(360,79,42,10,'#6c2c1b');
        for(let k=0;k<94;k++)oval(360+num(-32,32),79+num(-5,6),num(1,3),1,'#e0a357');
        for(let k=0;k<3;k++)curve('#fff4d1a6',3,344+k*15,61,329+k*15,46,348+k*15,29)
      }else if(i===1){
        rect(8,21,440,178,vgrad(21,178,'#185970','#74b4ae','#ffce84'));
        oval(347,104,55,55,'#ffda8d');
        for(let j=0;j<4;j++){
          ctx.beginPath();ctx.moveTo(0,211);
          for(let k=0;k<66;k++){
            const t=k*7.2;
            ctx.lineTo(t,148+j*18+sin(t/44+j*.96)*21+sin(t/18)*5+num(-3,3)-.09*t)
          }
          ctx.lineTo(463,211);ctx.closePath();ctx.fillStyle=['#778f80','#376764','#1f4950','#102e3b'][j];ctx.fill()
        }
        label('WEEKEND ESCAPE',32,52,18,'#fffbd9',220,'Arial,sans-serif','left');
        label(blr?'NANDI HILLS':kol?'ECO PARK':'INDIA GATE',28,93,52,'#ffffff',235,textFont,'left');
        for(const [x,y] of [[280,56],[306,72],[267,69]])line('#112f40',2,x-7,y-3,x,y,x+8,y-4)
      }else{
        rect(8,21,440,178,grad(0,0,440,180,'#121127','#331c54','#c43e66'));
        for(let k=0;k<37;k++){
          const x=269+k*4.6,len=(61+19*sin(k*.37))*num(.13,1);
          rect(x,110-len,2.8,len*2,k<18?'#ff749e':'#ffc2ad')
        }
        label(blr?'BLR':kol?'KOL':'DEL',27,93,105,'#cdff24',170,textFont,'left');
        label('RADIO',32,158,48,'#ffffff',185,'Arial,sans-serif','left');
        line('#d1f678',2,206,69,206,126)
      }
      if(night){
        rect(6,20,446,179,'#05122b48');
        for(const x of [78,228,378])glow(x,36,118,181,'#ffe7b2',.27)
      }
      ctx.restore();
      for(const x of [78,228,378]){
        rect(x-2,4,4,16,steel);rect(x-19,1,38,10,'#33353b');rect(x-19,1,38,2,'#746e61');
        if(night)bulb(x,10,29,2,'#fff0d3',.67)
      }
    })
  }
  const three=fn=>[0,1,2].map(fn);
  return {
    carts:[foodCart(0),foodCart(1)],shops:three(shops),tech:three(i=>tech(i)),facades:three(i=>tech(i,true)),housing:three(housing),
    trees:[broadleaf(0),broadleaf(1),palms(),broadleaf(3)],shrubs:three(shrubs),billboards:three(billboard)
  };
}
