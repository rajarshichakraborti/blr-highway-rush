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
