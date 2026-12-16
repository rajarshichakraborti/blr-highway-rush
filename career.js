'use strict';
// Device-local progression. Prices are fictional gameplay credits, not vehicle listing prices.
// The starter car is always owned; fixed-spec daily and invite races are temporary loaners.
const career=(()=>{
 const starters=['a4','compass','octavia'];
 let browse=false;
 const active=()=>browse||(typeof selectedRoute==='function'&&typeof missionOf==='function'&&!!missionOf(selectedRoute()));
 function setBrowse(v){browse=!!v}
 const prices={a4:0,rapid:9000,city:10500,compasspetrol:14500,compass:0,q3:22000,a6:26000,q7old:31000,octavia:0,merc:40000,q5:48000,bmw:55000,q7:59000,macan:75000,cayenne:85000};
 const rewards={courier:3200,documents:4300,kolkatafood:5800,kolkataart:6400,kolkatajazz:6800,breakfast:4600,bar:5200,friend:5500,concert:7300,drop:6200,pickup:6500,sapa:8000,bsf:3900,cooke:4200,sol55:4800};
 const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
 const price=c=>prices[c.id]??60000;
 function read(){
   const d=storage.get('careerV1',null)||{};
   const valid=new Set(cars.map(c=>c.id));
   return {cash:Number.isFinite(d.cash)?Math.max(0,Math.floor(d.cash)):2500,
    owned:[...new Set([...starters.filter(id=>valid.has(id)),...(Array.isArray(d.owned)?d.owned.filter(id=>valid.has(id)):[])])],
    jobs:d.jobs&&typeof d.jobs==='object'&&!Array.isArray(d.jobs)?d.jobs:{},
    upgrades:d.upgrades&&typeof d.upgrades==='object'&&!Array.isArray(d.upgrades)?d.upgrades:{},
    races:Number.isFinite(d.races)?Math.max(0,Math.floor(d.races)):0};
 }
 const save=d=>storage.set('careerV1',d);
 const owns=c=>read().owned.includes(c.id);
 const payout=m=>rewards[m.id]??3500;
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
   if(go){const route=selectedRoute(),job=!!missionOf(route),long=route.longDrive;go.dataset.locked=story&&!own?'true':'false';go.dataset.cmd=story&&!own?'careerUnlock':job||long&&!story?'grid':story?'jobs':'raceMode';go.innerHTML=icon('flag')+(story&&!own?'Unlock car':job?'Start mission':story?'Choose mission':long?'Start drive':'Race Mode');}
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
    btn('careerOwned','Choose an owned car')+btn('close','Back to garage'));
   return false
 }
 function buy(){
   const d=read(),c=cars[ci],cost=price(c);
   if(d.owned.includes(c.id)||d.cash<cost)return unlock();
   d.cash-=cost;d.owned.push(c.id);save(d);dismiss();showCar(ci);showRoute(ri);refresh();
   panel='careerBought';sheet('Added to your garage',banner()+'<p>'+c.name+' is yours. Take it into Story Mode.</p>'+btn('jobs','Choose a mission',true)+btn('close','Back to garage'))
 }
 function award(g,m,success){
   if(g.careerPaid)return g.careerReward||'';
   g.careerPaid=true;
   if(!m||!success||g.daily||g.multi||g.tharRun||!owns(g.car))return '';
   const d=read();
   let pay=0,bonus=0;
   if(m){const first=!d.jobs[m.id];pay=payout(m);bonus=first?1000:0;d.jobs[m.id]=(Number(d.jobs[m.id])||0)+1}
   else return '';
   d.cash+=pay+bonus;save(d);
   if(typeof driverProfile!=='undefined')driverProfile.delivered(g);
   g.careerReward='<div class="careerReward"><span>'+(m?'Delivery payment':'Race prize')+(bonus?' + '+(m?'first completion':'clean driving')+' bonus':'')+'</span><strong>+'+money(pay+bonus)+'</strong><small>Wallet '+money(d.cash)+'</small></div>';
   return g.careerReward
 }
 function raceMode(){
   if(mode!=='home')return;
   setBrowse(false);clearJob();
   panel='careerRace';
   sheet('Race Mode','<p>Choose a race type. All '+cars.length+' cars are free to select. Career money and unlocks stay in Story Mode.</p>'+
      '<div class="careerModes">'+btn('careerBots','AI race · 1–3 rivals',true)+btn('careerOnline','Live multiplayer · 2–4 players')+btn('careerFree','Free drive · practise solo')+'</div>'+btn('close','Back to garage'))
 }
 const parts={tyres:['Sport tyres',2200],brakes:['Performance brakes',1800],suspension:['Suspension kit',2400]};
 function upgrades(c){const u=read().upgrades[c.id]||{};return Object.fromEntries(Object.keys(parts).map(k=>[k,Math.max(0,Math.min(2,Math.floor(Number(u[k])||0)))]))}
 function repairCost(d){return Math.ceil(Math.max(0,Number(d)||0)/5)*85}
 function charge(cost){const d=read(),paid=Math.min(d.cash,Math.max(0,Math.round(cost)));d.cash-=paid;save(d);return paid}
 function workshop(){
   const d=read(),c=cars[ci],u=upgrades(c);if(!owns(c))return unlock();
   panel='workshop';sheet(c.name+' · Workshop',banner()+'<p>Permanent upgrades for Story Mode. Other modes use stock cars.</p>'+
     Object.entries(parts).map(([k,[label,base]])=>'<div class="lineItem"><span>'+label+'<small>Level '+u[k]+' / 2</small></span><button class="secondary" data-cmd="upgrade-'+k+'" '+(u[k]===2||d.cash<base*(1+u[k])?'disabled':'')+'>'+(u[k]===2?'Maxed':money(base*(1+u[k])))+'</button></div>').join('')+
     (starters.includes(c.id)?'<p class="note">Your starter cars cannot be sold.</p>':btn('resell','Sell car · '+money(Math.floor(price(c)*.65))))+btn('close','Back to garage',true));
 }
 function action(cmd){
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
       d.owned=d.owned.filter(id=>id!==c.id);delete d.upgrades[c.id];d.cash+=Math.floor(price(c)*.65);save(d);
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
 return {active,setBrowse,read,owns,price,money,payout,upgrades,repairCost,charge,banner,refresh,unlock,award,raceMode,action}
})();
