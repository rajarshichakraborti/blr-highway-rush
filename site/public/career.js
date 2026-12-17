'use strict';
// Device-local progression. Prices are fictional gameplay credits, not vehicle listing prices.
// The starter car is always owned; fixed-spec daily and invite races are temporary loaners.
const career=(()=>{
 const starters=['a4','compass','octavia'];
 let browse=false;
 const active=()=>browse||(typeof selectedRoute==='function'&&typeof missionOf==='function'&&!!missionOf(selectedRoute()));
 function setBrowse(v){browse=!!v}
 const prices={a4:0,rapid:9000,city:10500,compasspetrol:14500,compass:0,q3:22000,a6:26000,q7old:31000,octavia:0,merc:40000,q5:48000,bmw:55000,q7:59000,macan:75000,cayenne:85000};
 const rewards={airportpanic:7100,silksurvivor:6800,pujorush:7300,wedding:7700,friday:7600,standup:7200,mayhem:7900,courier:3200,documents:4300,kolkatafood:5800,kolkataart:6400,kolkatajazz:6800,breakfast:4600,bar:5200,friend:5500,concert:7300,drop:6200,pickup:6500,sapa:8000,bsf:3900,cooke:4200,sol55:4800};
 const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
 const price=c=>prices[c.id]??(Number.isFinite(c.storyPrice)&&c.storyPrice>0?Math.round(c.storyPrice):
   Math.min(125000,Math.max(8500,Math.round(((c.hp?.[0]||165)-65)*3.1)*100)));
 // The same deterministic inspection follows an offer into the garage, even
 // when the player negotiates or buys it just before midnight in India.
 const number=(val,max=1e9)=>Math.max(0,Math.min(max,Math.floor(Number(val)||0)));
 function inspectStock(c,day=dayAt()){
   const seed=day+number(c.year)+Math.floor(number(c.km)/1000);
   const owners=1+seed%3,tyre=38+seed%54;
   return {owners,tyre,drive:61+(seed*13)%36,brake:55+(seed*7)%40,
     record:['Complete','One missing invoice','Two missing invoices'][owners-1]}
 }
 function acquire(d,c,paid,day){
   d.owned.push(c.id);d.cash-=paid;
   const stock=day==null?{owners:0,tyre:100,drive:100,brake:100}:inspectStock(c,day);
   d.custom['book-'+c.id]={...stock,paid,metres:0,services:0}
 }
 function book(c,d=read()){
   const row=d.custom['book-'+c.id]||{};
   return {gears:row.gears===true,guard:row.guard===true,owners:number(row.owners,3),paid:number(row.paid),drive:number(row.drive??100,100),
     brake:number(row.brake??100,100),tyre:number(row.tyre??100,100),metres:number(row.metres),services:number(row.services)}
 }
 function report(b){
   return '<div class="stock91">'+[['Engine',b.drive],['Brakes',b.brake],['Tyres',b.tyre]].map(([part,v])=>
     '<div><span>'+part+'</span><strong>'+v+'%</strong><meter aria-label="'+part+' life" max="100" low="60" high="82" optimum="100" value="'+v+'"></meter></div>').join('')+'</div>'
 }
 // Health never disables a car. Even an empty wallet can recover on an
 // easier contract. Only the private per-run copy receives the modifiers.
 const careParts={drive:['Engine service',13],brake:['Brake overhaul',9],tyre:['New tyres',8]};
 const hardware={gears:['Short gearing',2900,'+5% acceleration · −2% top speed'],guard:['Heavy-duty liners',2100,'Halve wear from impacts and distance']};
 function mechanical(g,d){
   const b=book(g.car,d),u=upgrades(g.car);
   const hp=(1-(100-b.drive)*.0008)*(b.gears?1.05:1);
   g.stats={...g.stats,accel:g.stats.accel*hp,top:g.stats.top*(b.gears?.98:1)};
   g.upgrades={...u,tyres:u.tyres-(100-b.tyre)*.02,brakes:u.brakes-(100-b.brake)*.02}
 }
 function wear(g,d){
   const b=book(g.car,d),distance=number(g.dist);
   b.metres+=distance;
   const loss=(km,hits)=>Math.ceil((distance/km+number(g.hits,12)*hits)*(b.guard?.5:1));
   if(distance){
     b.drive=Math.max(0,b.drive-loss(6500,1.5));b.tyre=Math.max(0,b.tyre-loss(2700,1));
     b.brake=Math.max(0,b.brake-loss(4000,1.25))
   }
   d.custom['book-'+g.car.id]=b;
   return Math.min(b.drive,b.brake,b.tyre)<50?'<p class="note">Parts below 50% · Visit the Story workshop to restore performance.</p>':''
 }
 const rate=(b,key)=>careParts[key]?(100-b[key])*careParts[key][1]:b[key]?0:hardware[key][1];
 function serviceItems(b,d){
   return '<p class="note">Engine, brakes and tyres wear with distance and contact. Servicing restores acceleration, braking and grip. No automatic charges.</p>'+
    Object.entries({...careParts,...hardware}).map(([k,[label,,effect]])=>{
      const cost=rate(b,k);
      return '<div class="lineItem"><span>'+label+'<small>'+(effect||b[k]+'% life')+'</small></span>'+
       '<button class="secondary" data-cmd="fit92-'+k+'" '+(!cost||d.cash<cost?'disabled':'')+'>'+
       (cost?money(cost):effect?'Installed':'Healthy')+'</button></div>'
    }).join('')+'<small>'+b.services+' services completed</small>'
 }
 function fit(key){
   const d=read(),c=cars[ci],b=book(c,d);
   if(!d.owned.includes(c.id)||!Object.hasOwn({...careParts,...hardware},key))return;
   const cost=rate(b,key);
   if(cost>0&&cost<=d.cash){
     if(careParts[key]){b[key]=100;b.services++}else b[key]=true;
     d.custom['book-'+c.id]=b;d.cash-=cost;save(d);refresh()
   }
   workshop()
 }
 function history(c,d){
   const b=book(c,d);
   return '<section class="log91"><b>'+number(number(c.km)+b.metres/1000).toLocaleString('en-IN')+' km · '+
    (b.paid?money(b.paid)+' paid':starters.includes(c.id)?'Starter car':'Owned')+'</b><small>'+
    (b.owners?b.owners+' prior owner'+(b.owners===1?'':'s')+' · ':'')+
    (b.metres/1000).toFixed(1)+' km with you</small>'+report(b)+'</section>'
 }
 function compare(){
   if(mode!=='home'||panel!=='market')return;
   const d=read();
   sheet('Compare used cars','<p class="note">Today’s Story stock, sorted by average part life. Prices and condition are simulated.</p>'+
    offers().map(o=>({...o,b:inspectStock(o.c,o.day)})).sort((a,b)=>(b.b.drive+b.b.brake+b.b.tyre)-(a.b.drive+a.b.brake+a.b.tyre)).map(({c,ask,b})=>
     '<section class="log91"><b>'+c.year+' '+c.name+' · '+money(ask)+'</b><small>'+b.record+' · '+b.owners+' previous owner'+(b.owners===1?'':'s')+'</small>'+report(b)+
     (d.owned.includes(c.id)?'<small>Already owned</small>':btn('offer-'+c.id,'Review offer'))+'</section>').join('')+btn('market','Back to offers'))
 }
 function read(){
   const d=storage.get('careerV1',null)||{};
   const valid=new Set(cars.map(c=>c.id));
   return {custom:d.custom&&typeof d.custom==='object'&&!Array.isArray(d.custom)?{...d.custom}:{},
    cash:Number.isFinite(d.cash)?Math.max(0,Math.floor(d.cash)):2500,
    owned:[...new Set([...starters.filter(id=>valid.has(id)),...(Array.isArray(d.owned)?d.owned.filter(id=>valid.has(id)):[])])],
    jobs:d.jobs&&typeof d.jobs==='object'&&!Array.isArray(d.jobs)?d.jobs:{},
    upgrades:d.upgrades&&typeof d.upgrades==='object'&&!Array.isArray(d.upgrades)?d.upgrades:{},
    races:Number.isFinite(d.races)?Math.max(0,Math.floor(d.races)):0};
 }
 const save=d=>storage.set('careerV1',d);
 const owns=c=>read().owned.includes(c.id);
 const payout=m=>m.campaign?m.pay:rewards[m.id]??3500;
 const chapter=d=>Object.keys(d.jobs).length>=6?'Veteran':Object.keys(d.jobs).length>=3?'Trusted driver':'New driver';
 function banner(){
   const d=read();
   return '<div class="careerSummary"><div><span>Wallet · game money</span><strong>'+money(d.cash)+'</strong></div><div><span>Garage</span><strong>'+d.owned.length+' / '+cars.length+'</strong></div><div><span>Career</span><strong>'+chapter(d)+'</strong></div></div>';
 }
 function refresh(){
   const d=read(),c=cars[ci],story=active(),own=d.owned.includes(c.id),el=$('#careerWallet');
   if(el){el.hidden=!story;el.textContent=money(d.cash)+' · '+d.owned.length+' owned'}
   const purchase=$('#careerPurchase');
   if(purchase){purchase.hidden=!story||own;purchase.textContent='Unlock · '+money(price(c));}
   const workshop=$('#careerWorkshop');if(workshop)workshop.hidden=!story||!own;
   for(const tile of $$('.car')){
     const v=cars[+tile.dataset.car];if(!v)continue;
     const locked=story&&!d.owned.includes(v.id);tile.classList.toggle('lockedCar',locked);
     const label=tile.querySelector?.('.careerStatus');if(label){label.hidden=!story;label.textContent=locked?money(price(v)):starters.includes(v.id)?'STARTER':'OWNED'}
   }
   const go=$('#raceoptions .primary');
   if(go){
     const route=selectedRoute(),job=missionOf(route),long=route.longDrive;
     const otherBuild=job?.budget&&campaign94.entry(d)?.id!==c.id;
     go.dataset.locked=story&&!own?'true':'false';
     go.dataset.cmd=otherBuild?'budget95':story&&!own?'careerUnlock':job||long&&!story?'grid':story?'jobs':'raceMode';
     go.innerHTML=icon('flag')+(otherBuild?'Choose budget build':story&&!own?'Unlock car':job?'Start mission':story?'Choose mission':long?'Start drive':'Race Mode')
   }
   const l=$('#careerCarState');if(l){l.hidden=!story;l.textContent=own?(starters.includes(c.id)?'STORY · STARTER CAR':'STORY · OWNED'):'STORY · LOCKED · '+money(price(c))+' game credits';
     if(story&&own&&typeof driverProfile!=='undefined'&&driverProfile.read().club&&typeof tune!=='undefined'&&tune!==2)l.textContent+=' · Club Stage 1'
   }
 }
 function unlock(){
   const c=cars[ci],d=read(),cost=price(c);
   if(d.owned.includes(c.id)){dismiss();refresh();return true}
   panel='careerUnlock';
   sheet('Unlock '+c.name,banner()+'<div class="careerUnlock"><img alt="" src="art/'+(c.sprite||c.id)+'.webp"><strong>'+money(cost)+'</strong><span>Permanent garage unlock</span></div>'+
    (d.cash>=cost?btn('careerBuy','Buy for '+money(cost),true):'<p>Earn '+money(cost-d.cash)+' more by completing story missions.</p>'+btn('jobs','Earn money in Story Mode',true))+
    btn('market','Check today’s used cars')+btn('careerOwned','Choose an owned car')+btn('close','Back to garage'));
   return false
 }
 function buy(){
   const d=read(),c=cars[ci],cost=price(c);
   if(d.owned.includes(c.id)||d.cash<cost)return unlock();
   acquire(d,c,cost);save(d);if(!owns(c))return unlock();dismiss();showCar(ci);showRoute(ri);refresh();
   panel='careerBought';sheet('Added to your garage',banner()+'<p>'+c.name+' is yours. Take it into Story Mode.</p>'+btn('jobs','Choose a mission',true)+btn('close','Back to garage'))
 }
 // Optional Story duels compare penalised mission clocks. Keep the driver's
 // target fixed at launch, even if a second tab later changes the record.
 const rivals=[
   {id:'isha',name:'Isha',home:'Cooke Town',factor:.84,rule:'No contacts',ready:'My coffee hasn’t spilled once.',lost:'How did you keep that steady?',won:'Try a softer turn at the next junction.'},
   {id:'tuhin',name:'Tuhin',home:'Salt Lake',factor:.78,rule:'No red lights',ready:'I know every signal on the way.',lost:'You read that last light perfectly.',won:'Watch the next signal, not my clock.'},
   {id:'kabir',name:'Kabir',home:'Munirka',factor:.69,rule:'Beat my time',ready:'I took the last shift. Try my time.',lost:'I’ll shave a second off that.',won:'My last split is still the one to beat.'}
 ];
 function record(d,r){
   const x=d.custom['duel-'+r.id]||{};
   return {wins:number(x.wins),losses:number(x.losses),last:x.last===true,margin:Math.max(-9999,Math.min(9999,Number(x.margin)||0))}
 }
 function opponent(m,d=read()){
   if(!m?.seconds)return;
   const r=rivals.find(p=>p.id===d.custom.opponent);
   if(!r)return;
   const s=record(d,r);
   const pace=r.factor-Math.max(-.04,Math.min(.08,.02*(s.wins-s.losses)));
   return {...r,seconds:Math.ceil(m.seconds*pace)}
 }
 function rivalBoard(){
   const d=read();
   panel='rivals93';
   sheet('Story rivals','<p>Choose a time rival for your contracts. Each one remembers your record and adjusts their pace. Beat their time and rule for 600 extra Story credits per win.</p>'+
    rivals.map(r=>{
      const s=record(d,r),active=d.custom.opponent===r.id;
      return '<section class="log91"><b>'+r.name+' · '+r.home+'</b><small>'+s.wins+' wins · '+s.losses+' losses · '+r.rule+'</small>'+
        '<p>“'+(s.wins+s.losses?s.last?r.lost:r.won:r.ready)+'”</p>'+
        (s.wins+s.losses?'<small>Last duel · '+(s.last?'Win':'Loss')+' · '+Math.abs(s.margin).toFixed(1)+' s '+(s.margin>0?'ahead':'behind')+'</small>':'')+
        btn('duel93-'+r.id,(active?'Keep ':'Challenge ')+r.name,active)+'</section>'
    }).join('')+btn('duel93-off','Drive without a rival')+btn('jobs','Back to Story'))
 }
 function settle(g,d,success){
   const r=g.clock93;if(!r)return '';
   const s=record(d,r),t=g.time+(g.reds||0)*5+(g.hits||0)*3+(g.arrival?.penalty||0);
   const fault=!success?'Complete the mission':r.id==='isha'&&g.hits?'Contact recorded':r.id==='tuhin'&&g.reds?'Red light recorded':'';
   s.margin=Math.round((r.seconds-t)*100)/100;
   s.last=!fault&&t<r.seconds;
   if(s.last){s.wins++;d.cash+=600}else s.losses++;
   d.custom['duel-'+r.id]=s;
   return '<section class="log91"><b>'+r.name+' · '+(s.last?'You win · +₹600':fault||'Rival wins')+'</b>'+
    '<small>'+t.toFixed(2)+' s vs '+r.seconds+' s · '+s.wins+' W / '+s.losses+' L</small><p>“'+(s.last?r.lost:r.won)+'”</p></section>'
 }
 function award(g,m,success){
   if(g.careerPaid)return g.careerReward||'';
   g.careerPaid=true;
   if(!m||g.daily||g.multi||g.tharRun||!owns(g.car))return '';
   const d=read();
   if(m.budget&&!g.series95)return '';
   const status=(m.budget?(success?campaign94.score(g,d):''):wear(g,d))+settle(g,d,success);
   if(!success){if(g.dist||g.clock93)save(d);return g.careerReward=status}
   let pay=0,bonus=0;
   if(m){const first=!d.jobs[m.id];pay=payout(m);bonus=first?1000:0;d.jobs[m.id]=(Number(d.jobs[m.id])||0)+1}
   else return '';
   d.cash+=pay+bonus;save(d);
   if(typeof driverProfile!=='undefined')driverProfile.delivered(g);
   g.careerReward='<div class="careerReward"><span>'+(m?'Delivery payment':'Race prize')+(bonus?' + '+(m?'first completion':'clean driving')+' bonus':'')+'</span><strong>+'+money(pay+bonus)+'</strong><small>Wallet '+money(d.cash)+'</small></div>'+status;
   return g.careerReward
 }
 function raceMode(){
   if(mode!=='home')return;
   setBrowse(false);clearJob();
   panel='careerRace';
   sheet('Race Mode','<p>Choose a race type. All '+cars.length+' cars are free to select. Career money and unlocks stay in Story Mode.</p>'+
      '<div class="careerModes">'+btn('careerBots','AI race · 1–3 rivals',true)+btn('careerOnline','Live multiplayer · 2–12 players')+btn('careerFree','Free drive · practise solo')+'</div>'+btn('close','Back to garage'))
 }
 const parts={tyres:['Sport tyres',2200],brakes:['Performance brakes',1800],suspension:['Suspension kit',2400]};
 function upgrades(c){const u=read().upgrades[c.id]||{};return Object.fromEntries(Object.keys(parts).map(k=>[k,Math.max(0,Math.min(2,Math.floor(Number(u[k])||0)))]))}
 function repairCost(d){return Math.ceil(Math.max(0,Number(d)||0)/5)*85}
 function charge(cost){const d=read(),paid=Math.min(d.cash,Math.max(0,Math.round(cost)));d.cash-=paid;save(d);return paid}
 function workshop(){
   const d=read(),c=cars[ci],u=upgrades(c);if(!owns(c))return unlock();
   panel='workshop';sheet(c.name+' · Workshop',banner()+history(c,d)+serviceItems(book(c,d),d)+'<p>Permanent upgrades for Story Mode. Other modes use stock cars.</p>'+
     Object.entries(parts).map(([k,[label,base]])=>'<div class="lineItem"><span>'+label+'<small>Level '+u[k]+' / 2</small></span><button class="secondary" data-cmd="upgrade-'+k+'" '+(u[k]===2||d.cash<base*(1+u[k])?'disabled':'')+'>'+(u[k]===2?'Maxed':money(base*(1+u[k])))+'</button></div>').join('')+
     (typeof garage57!=='undefined'?btn('g57-build','Tune, intake & repair crew')+btn('garage57','Paint, alloys & plate'):'')+
     (starters.includes(c.id)?'<p class="note">Your starter cars cannot be sold.</p>':btn('resell','Sell car · '+money(Math.floor(price(c)*.65))))+btn('market','Used-car market')+btn('close','Back to garage',true));
 }
 // The four tiers change on the same calendar as the daily challenge.
 // Even the best offer stays above the workshop trade-in value.
 const dayAt=(now=Date.now())=>Math.floor((now+19800000)/86400000);
 let quote=null;
 function offers(day=dayAt()){
   const list=cars.filter(c=>!starters.includes(c.id)).sort((a,b)=>price(a)-price(b));
   const perk=typeof cityPassport!=='undefined'?cityPassport.perk():0;
   const count=Math.min(4,list.length);
   return Array.from({length:count},(_,tier)=>{
     const begin=Math.floor(tier*list.length/count),end=Math.floor((tier+1)*list.length/count);
     const c=list[begin+((day+tier*7)%(end-begin)+(end-begin))%(end-begin)];
     const pct=8+((day*7+tier*5)%15+15)%15+perk;
     const ask=Math.round(price(c)*(100-pct)/100);
     return {c,day,ask,pct,perk}
   })
 }
 function market(note=''){
   if(mode!=='home')return;
   panel='market';quote=null;
   const d=read(),rows=offers();
   const cards=rows.map(({c,ask,pct})=>{
     const own=d.owned.includes(c.id);
     return '<button class="mkCar" data-cmd="offer-'+c.id+'" '+(own?'disabled':'')+'>'+
       '<img src="art/'+(c.sprite||c.id)+'.webp" alt=""><span><b>'+c.name+'</b><small>'+c.year+' · '+c.km.toLocaleString('en-IN')+' km</small>'+
       '<small>'+(own?'In your garage':pct+'% off · was '+money(price(c)))+'</small></span>'+
       '<span><strong>'+(own?'Owned':money(ask))+'</strong>'+(!own&&ask>d.cash?'<small>Need '+money(ask-d.cash)+'</small>':'')+'</span></button>'
   }).join('');
   sheet('Used-car market',banner()+
     (note?'<p class="mkNotice" role="status">'+note+'</p>':'')+
     '<p class="dpCopy">Four Story offers change at midnight IST. Prices use game credits.'+
     (rows[0]?.perk?' Your reputation saves another '+rows[0].perk+'% on each car.':'')+'</p>'+btn('compare91','Compare condition')+'<div class="mkStock">'+cards+'</div>'+
     '<div class="aux">'+btn('jobs','Story missions')+btn('careerGarage','My garage')+'</div>')
 }
 function inspect(id){
   if(mode!=='home'||panel!=='market')return;
   quote=offers().find(x=>x.c.id===id);
   if(!quote||owns(quote.c))return market('That offer is unavailable.');
   const {c,ask}=quote,d=read();
   panel='marketReview';
   sheet(c.name,banner()+'<div class="mkReview"><img src="art/'+(c.sprite||c.id)+'.webp" alt="'+c.name+'">'+
     '<b>'+c.year+' · '+c.engine+'</b><span>'+c.km.toLocaleString('en-IN')+' km · '+c.hp[0]+' hp</span></div>'+
     report(inspectStock(c,quote.day))+'<div class="mkBill"><span>Story price <s>'+money(price(c))+'</s></span><strong>'+money(ask)+'</strong></div>'+
     (typeof garage57!=='undefined'?btn('g57-deal-'+c.id+'-'+quote.day+'-'+ask,'Inspect & negotiate'):'')+
     (ask<=d.cash?'<p class="dpCopy">You’ll have '+money(d.cash-ask)+' in game credits left. You can sell this car in the Story workshop.</p>'+btn('marketBuy','Buy for '+money(ask),true):
      '<p class="dpCopy">Earn another '+money(ask-d.cash)+' in Story missions to buy this car.</p>'+btn('jobs','Find a mission',true))+
     btn('market','Back to offers'))
 }
 function accept(){
   if(mode!=='home'||panel!=='marketReview'||!quote)return;
   const {c,ask,day}=quote;quote=null;
   const row=offers().find(o=>o.c.id===c.id),d=read();
   if(!row||row.day!==day||ask!==row.ask)return market('The offers changed. Review today’s prices.');
   if(d.owned.includes(c.id)||d.cash<ask)return market('Your wallet or garage changed. Review the offers again.');
   acquire(d,c,ask,day);save(d);
   if(!owns(c))return market('Saving is unavailable. Check browser storage before buying.');
   setBrowse(true);dismiss();showCar(cars.indexOf(c),true);showRoute(ri);
   panel='careerBought';sheet('Added to your garage',banner()+
     '<p>'+c.name+' is ready for your next Story mission.</p>'+btn('jobs','Choose a mission',true)+btn('careerWorkshop','Open workshop')+btn('market','Back to offers'))
 }
 function action(cmd){
   if(cmd==='rivals93'&&mode==='home'){rivalBoard();return true}
   if(cmd.startsWith('duel93-')&&panel==='rivals93'&&mode==='home'){
     const d=read(),r=rivals.find(p=>p.id===cmd.slice(7));
     d.custom.opponent=r?.id||'';save(d);showRoute(ri);panel='jobs';openJobs();return true
   }
   if(cmd.startsWith('fit92-')&&mode==='home'&&panel==='workshop'){fit(cmd.slice(6));return true}
   if(cmd==='compare91'){compare();return true}
   if(cmd==='market'){market();return true}
   if(cmd.startsWith('offer-')){inspect(cmd.slice(6));return true}
   if(cmd==='marketBuy'){accept();return true}
   if(cmd==='careerGarage'){setBrowse(true);dismiss();showCar(ci);showRoute(ri);return true}
   if(cmd==='careerWorkshop'){if(active())workshop();return true}
   if(cmd.startsWith('upgrade-')&&panel==='workshop'){
     const k=cmd.slice(8),c=cars[ci],d=read();if(!parts[k]||!owns(c))return true;
     const u=upgrades(c),cost=parts[k][1]*(1+u[k]);
     if(u[k]<2&&d.cash>=cost){d.cash-=cost;u[k]++;d.upgrades[c.id]=u;save(d)}workshop();return true
   }
   if(cmd==='resell'&&panel==='workshop'&&!starters.includes(cars[ci].id)){
     panel='sellConfirm';sheet('Sell '+cars[ci].name+'?', '<p>Receive '+money(Math.floor(price(cars[ci])*.65))+' in game money. Installed upgrades are not refunded.</p>'+btn('sellConfirm','Confirm sale',true)+btn('careerWorkshop','Keep car'));return true
   }
   if(cmd==='sellConfirm'&&panel==='sellConfirm'){
     const c=cars[ci],d=read();if(!starters.includes(c.id)&&d.owned.includes(c.id)){
       d.owned=d.owned.filter(id=>id!==c.id);delete d.upgrades[c.id];delete d.custom['book-'+c.id];delete d.custom[c.id+'-intake'];d.cash+=Math.floor(price(c)*.65);save(d);
       dismiss();showCar(cars.findIndex(c=>c.id==='a4'));showRoute(ri);refresh()
     }return true
   }
   if(cmd==='careerBuy'){buy();return true}
   if(cmd==='careerUnlock'){if(active())unlock();return true}
   if(cmd==='careerOwned'){
     const d=read();dismiss();showCar(cars.findIndex(c=>d.owned.includes(c.id)));showRoute(ri);return true
   }
   if(cmd==='raceMode'){raceMode();return true}
   if(cmd==='careerBots'||cmd==='careerOnline'||cmd==='careerFree'){
     setBrowse(false);prefs.job=null;if(cmd!=='careerFree'){prefs.longDrive=false;prefs.section=null;}
     prefs.opponent=cmd==='careerFree'?'solo':'club';prefs.bots=cmd==='careerFree'?1:3;
     if(cmd!=='careerFree'&&prefs.density==='jam')prefs.density='live';storage.set('prefs',prefs);showRoute(ri);
     grid.show(cmd==='careerOnline');return true
   }
   return false
 }
 return {opponent,mechanical,book,inspectStock,acquire,report,offers,market,active,setBrowse,read,owns,price,money,payout,upgrades,repairCost,charge,banner,refresh,unlock,award,raceMode,action}
})();
