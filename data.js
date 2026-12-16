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
