'use strict';
// Do not assign other companies' catalogue values to Indian tuners.
// Legacy slots 1 and 2 keep existing shared setups and saved trips working.
const catalogues={
 compasspetrol:['Motortech',195,300,205,315,'https://motortech.fr/reprogrammation/voiture/jeep/compass/2017/1.4-multi-air-170'],
 compass:['Motortech',201,425,211,445,'https://motortech.fr/reprogrammation/voiture/jeep/compass/2017/2.0-jtdm-171'],
 macan:['Puretuning',300,440,310,465,'https://puretuning.net/en/chiptuning-files/porsche/porsche-macan/porsche-macan-2-0-tfsi-252hp'],
 cayenne:['BR-Performance',300,630,315,650,'https://www.br-performance.be/en-be/chiptuning/1-cars/44-porsche/3435-cayenne/3438-ii-958-2010-2014/3934-3-0-tdi/','4920'],
 bmw:['BR-Performance',310,470,330,490,'https://www.br-performance.be/en-be/chiptuning/1-cars/5-bmw/525-serie-3/10456-g2x-03-2019/10458-330i/','12347'],
 q7:['BPT',310,680,341,748,'https://bpt-portal.com/tuning/cars/audi/q7/4m-mk1-2015-2018/3-0-tdi-cr-249hp/'],
 merc:['BPT',220,500,242,550,'https://bpt-portal.com/tuning/cars/mercedes-benz/c/w205-2014-2018/220-cdi-170hp/']
};
const tvs2={octavia:[200,435],a4:[205,430],a6:[235,485],q3:[235,485],q5:[235,485],q7old:[300,630]};
// Naturally aspirated presets are simulated. Do not link these to a tuner.
const streetMaps={
 rapid:['Street',110,159,116,166,''],
 city:['Street',125,151,132,157,'']
};
const factoryReference={
 rapid:'https://autocatalogarchive.com/wp-content/uploads/2019/03/Skoda-Rapid-2019-IN.pdf#page=51',
 city:'https://m.hondacarindia.com/content/pdf/city_brochure.pdf#page=15'
};
const transmission={
 rapid:['FWD','manual · automatic shifts in game',5],
 city:['FWD','manual · automatic shifts in game',5],
 octavia:['FWD','DSG',6],
 compasspetrol:['FWD','DDCT',7],compass:['4×4','manual · automatic shifts in game',6],
 a4:['FWD','Multitronic CVT',8],a6:['FWD','S tronic',7],q5:['AWD','S tronic',7],q3:['AWD','S tronic',7],
 q7:['AWD','Tiptronic',8],q7old:['AWD','Tiptronic',8],merc:['RWD','Automatic',7],bmw:['RWD','Steptronic',8],
 macan:['AWD','PDK',7],cayenne:['AWD','Tiptronic S',8]
};
for(const c of cars){
 const d=dealerTunes[c.id];
 const table=streetMaps[c.id]??catalogues[c.id]??['TVS',d[0],d[1],...tvs2[c.id],'https://tvsengineering.com/tuning/'+d[2]+'/'];
 const [vendor,h1,n1,h2,n2,url,s2]=table;
 c.baseMap=table;c.axle=transmission[c.id][0];
 // The inspired profiles use the same engine family envelope, with deliberately different response curves.
 const mix=(a,b,f)=>Math.round(a+(b-a)*f);
 const c6=c.id==='a4'?[205,420]:c.id==='bmw'?[290,454]:[mix(c.hp[0],h2,.8),mix(c.nm[0],n2,.76)];
 // Keep the two inspired options inside the smaller naturally aspirated
 // envelope. Trade peak power for midrange torque, or vice versa.
 const [mid1,mid2,high1,high2]=c.na?
   [[h1-1,n1+2],[h2-2,n2+2],[h1+1,n1-2],[h2+1,n2-2]]:
   [c6,[Math.max(h2,c6[0]+8),Math.max(n2,c6[1]+12)],
    [mix(c.hp[0],h2,.7),mix(c.nm[0],n2,.68)],
    [mix(c.hp[0],h2,.98),mix(c.nm[0],n2,.94)]];
 const builds=[
  [0,'Factory',c.hp[0],c.nm[0],'stock'],[1,'Sport',c.hp[1],c.nm[1],'sport'],
  [1,vendor,h1,n1,'catalogue'],[2,vendor,h2,n2,'catalogue'],
  [1,'Code6',...mid1,'code6'],[2,'Code6',...mid2,'code6'],
  [1,'Wolf Moto',...high1,'wolf'],[2,'Wolf Moto',...high2,'wolf']
 ];
 c.builds=builds.map(([stage,brand,hp,nm,kind],i)=>({stage,brand,hp,nm,kind,i,
    url:kind==='catalogue'?url+(stage===2&&vendor==='Motortech'?'/stage-2':stage===2&&s2?'?stage='+s2:''):'',unit:c.na||(c.id==='octavia'&&i===0)?'PS':brand==='BPT'||c.id.startsWith('compass')?'PS':i===4&&c.id==='bmw'?'bhp':'hp'}));
 c.hp=c.builds.map(b=>b.hp);c.nm=c.builds.map(b=>b.nm)
}
function mapIndex(){
 if(!tune)return 0;
 const kind=prefs.tuner|| (dealerPref?'catalogue':'sport');
 return (kind==='code6'?4:kind==='wolf'?6:kind==='sport'&&tune===1?1:2)+(tune===2?1:0)
}
function tuneName(){
 const m=cars[ci].builds[mapIndex()];
 return m.stage?'Stage '+m.stage+' · '+m.brand+(cars[ci].na||['code6','wolf'].includes(m.kind)?' sim':''):'Stock'
}
function selectMap(i){
 const map=cars[ci].builds[i];if(!map)return;
 tune=map.stage;
 if(i){prefs.tuner=map.kind;dealerPref=i===2;storage.set('dealerPref',dealerPref)}
 storage.set('prefs',prefs);showCar(ci)
}
const sourceLink=(text,url)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
const outsideIndia='Catalogue for this engine family. These figures are advertised targets, not a dyno test of the listed car.';
function tuningSheet(){
 const c=cars[ci],p=specs(c,mapIndex()),map=p.map,base=map.kind==='code6'?4:map.kind==='wolf'?6:2;
 let note='Stock output with the factory throttle curve.';
 if(map.kind==='sport')note='Original Stage 1 game preset. Choose a tuner above to compare both stages.';
 if(map.kind==='catalogue'&&map.url)note=sourceLink(map.brand+' · published Stage '+map.stage,map.url)+'<br>'+outsideIndia;
 if(c.id==='octavia'&&map.kind==='catalogue')note=sourceLink('TVS · Stage '+map.stage,map.url)+' lists these targets for the 150 hp Octavia. The Indian 143 PS diesel uses them as a game simulation.';
 if(map.brand==='Motortech')note=sourceLink('Motortech · Stage '+map.stage,map.url)+' uses a '+(c.id==='compass'?'171':'170')+' PS overseas Compass as the baseline. The garage applies those targets to the Indian variant as a simulation.';
 if(map.kind==='code6'){
  note='Code6-inspired simulation with a stronger midrange. ';
  note+=map.i===4&&c.id==='bmw'?sourceLink('Code6 dyno','https://code6.racing/tuning/bmw/3-series/g20-330i-258hp')+' for the 2020–23 G20 measured 244 to 290 bhp and 398 to 454 Nm. This 2019 car uses that later reference.':
    map.i===4&&c.id==='a4'?sourceLink('Owner estimate','https://www.reddit.com/r/CarsIndia/comments/1rnoa49/stage1_ecu_tune_on_my_2014_audi_a4_20_tdi_first/')+' for the 177 hp A4 with a BMC filter. No measured result was supplied.':
    'Power and torque are game estimates. '+sourceLink('Code6 catalogue','https://code6.racing/tuning')
 }
 if(map.kind==='wolf')note='Wolf Moto-inspired simulation with progressive boost and more pull at higher revs. Power and torque are game estimates. '+sourceLink('Wolf Moto','https://wolfmoto.in/')+' customises maps to the car and its hardware.';
 if(map.kind==='wolf'&&c.id==='compass')note+=' '+sourceLink('Team-BHP owner report','https://www.team-bhp.com/news/my-jeep-compass-diesel-first-observations-after-wolf-moto-remap')+' describes a different diesel automatic. Our stages are estimates.';
 if(c.na){
  const feel=map.kind==='code6'?'a stronger midrange':map.kind==='wolf'?'more pull at high revs':'a balanced throttle response';
  note=map.stage?'This naturally aspirated preset favours '+feel+'. All tune figures are game estimates. No tuner has verified this setup.':
    'Naturally aspirated petrol · '+sourceLink('Factory specifications',factoryReference[c.id])+'. Changes to power and torque are simulated.'
 }
 const hardware=map.stage===2?(map.brand==='TVS'?'TVS lists Stage 2 for stock engine hardware. Stage 2+ is a separate package.':map.brand==='BR-Performance'?'The Stage 2 catalogue pairs the remap with exhaust hardware.':'The game models a matched intake, cooling and exhaust package with a stronger high-speed pull.'):'';
 const choice=i=>{
   const m=c.builds[i];
   return '<button data-map="'+i+'" class="buildRow" aria-pressed="'+(map.i===i)+'"><span>'+(i?'Stage '+m.stage:'Stock')+'</span><b>'+m.hp+' '+m.unit+'</b><b>'+m.nm+' Nm</b><span>'+specs(c,i).top+' km/h</span></button>'
 };
 sheet('Tune setup','<div class="region">'+c.name+' · '+c.engine+' · '+c.axle+'</div>'+
 '<div class="presets">'+[2,4,6].map(i=>'<button data-map="'+(i+(tune===2?1:0))+'" aria-pressed="'+(base===i&&map.kind!=='sport')+'">'+c.builds[i].brand+'</button>').join('')+'</div>'+
 '<div class="buildTable">'+choice(0)+choice(base)+choice(base+1)+'</div>'+
 '<div class="buildNote"><b>'+tuneName()+'</b><p>'+note+'</p>'+(hardware?'<p>'+hardware+'</p>':'')+'</div>'+
 btn('close','Done',true)+
 '<p class="note">Stage names differ by tuner. The game uses torque for launch and power for speed. Drive mode, grip and weight affect the result. Top speeds are simulated. '+sourceLink('Team-BHP owner comparison','https://www.team-bhp.com/forum/technical-stuff/190894-ecu-remaps-about-tools-software-tuners-26.html#post')+' informed the response curves. The comparison was on a Figo, so the two local profiles are interpretations.</p>'+btn('detail','Used car details')+(typeof garage57!=='undefined'?btn('g57-build','Custom garage') : ''))
}
function usedDetails(){
 const c=cars[ci], current=mapIndex()||2, p=specs(c,current),stock=specs(c,0),[axle,gear,count]=transmission[c.id];
 sheet(c.year+' '+c.name+' · '+c.engine,
   '<div class="region">OLX India · Asking price reference</div><p>'+c.place+'<br>₹'+c.price+' lakh · '+c.km.toLocaleString('en-IN')+' km<br>'+axle+' · '+(gear.includes('CVT')?'':count+'-speed ')+gear+'</p>'+
   (c.engineSpec?'<p class="matchTip">'+c.engineSpec.cc+' cc · '+c.engineSpec.cylinders+' cylinders · '+c.engineSpec.aspiration+' '+c.engineSpec.fuel_type+'<br>Torque band (simulated): '+c.engineSpec.torqueStart+'–'+c.engineSpec.torqueEnd+' RPM · '+c.engineSpec.nm+' Nm stock</p>':'')+(typeof engineRoom==='undefined'?'':engineRoom.button())+sourceLink('View OLX listing','https://www.olx.in/'+(ci===1?'en-in/':'')+'item/cars-c84-used-'+c.ad)+
   '<p class="note">Listing snapshot, 15 Dec 2026. Prices shown are seller asking prices, not a live valuation or career credits. Availability and prices can change. Paint, equipment and modifications are simulated.'+(c.na?' Stock reference · '+sourceLink('Factory brochure',factoryReference[c.id])+'. All tune figures are game estimates.':'')+(c.id==='octavia'?' Stock reference · '+sourceLink('Škoda India','https://www.skoda-auto.co.in/news/news-detail/new-skoda-octavia-launch')+'.':'')+(c.id.startsWith('compass')?' Both Compass variants use the 4×4 body artwork.':'')+'</p>'+
   '<div class="lineItem">Setup<b>Stock</b><strong>'+p.map.brand+' · S'+p.map.stage+'</strong></div>'+
   [['Power','hp','hp'],['Torque','nm','Nm'],['Top speed','top','km/h']].map(([name,k,u])=>'<div class="lineItem">'+name+'<b>'+stock[k]+' '+(k==='hp'?stock.map.unit:u)+'</b><strong>'+p[k]+' '+(k==='hp'?p.map.unit:u)+'</strong></div>').join('')+
   '<p class="note">'+(axle==='FWD'?'Front-wheel drive can run wide when accelerating through a bend.':axle==='RWD'?'Rear-wheel drive can slide under power. Ease off and countersteer to settle the rear.':'All-wheel drive shares power across both axles. Heavy SUVs still push wide in fast bends.')+'</p>'+btn('tuning','Compare tunes',true))
}
