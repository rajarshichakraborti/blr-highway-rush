'use strict';
// Custom builds live in the driver's existing career save. Keep race physics
// independent from cosmetic choices and send only public colours to rivals.
const garage57=(()=>{
 const paints=[['Factory',null],['Ibis white',0xf5f1e9],['Rental yellow',0xffb605],['Lake blue',0x1660ac],['Chilli red',0xbc202b],['Tea green',0x075948],['Graphite',0x323745],['Copper',0xb05832]];
 const accents=[['None',null],['Ice',0xeceff6],['Black',0x0c121d],['Saffron',0xff8a21],['Lime',0xbaff27]];
 const alloys=[['Stock',null],['Bronze',0xc68f57],['Silver',0xd4e5ed],['Black',0x282a33]];
 const notes=['Factory','Deep','Sport'];
 const crews=[{name:'Standard bay',rate:1,time:1},{name:'Local mechanic',rate:.75,time:1.3},{name:'Express bay',rate:1.2,time:.65}];
 const filterCost=1450;
 const index=(n,list)=>Number.isInteger(n)&&n>=0&&n<list.length?n:0;
 const money=n=>career.money(n);
 const day=()=>Math.floor((Date.now()+19800000)/86400000);
 const color=n=>'#'+n.toString(16).padStart(6,'0');
 const notice=msg=>msg?'<div class="g57note" role="status">'+msg+'</div>':'';
 const fine=msg=>'<p class="g57fine">'+msg+'</p>';
 let offer=null;
 // A workshop trades a longer service slot for cheaper labour. An existing
 // customer can secure a larger reduction. Never discount the towing fee.
 function negotiated(d){
   const chosen=index(d.custom.crew,crews),base=crews[chosen];
   const discount=chosen&&[5,10,15].includes(d.custom.discount)?d.custom.discount:0;
   return {...base,rate:base.rate*(100-discount)/100,time:base.time*(1+discount*.02),discount}
 }
 function bargain(cut){
   const d=career.read(),crew=index(d.custom.crew,crews);
   if(!crew||![5,10,15].includes(cut))return;
   if(cut===15&&Object.keys(d.jobs).length<3)return build('The mechanic wants three different Story jobs on your record for 15% off. Try 10%.','ask-15');
   d.custom.discount=cut;
   build(store(d)?'Deal agreed. The new labour rate applies on your next Story drive.':'Could not save your quote.','ask-'+cut)
 }
 function plate(s){
  if(typeof s!=='string')return '';
  const match=/^([A-Z]{2})([0-9]{1,2})([A-Z]{1,2})([0-9]{4})$/.exec(s.toUpperCase().replace(/[ -]/g,''));
  return match?match.slice(1).join(' '):''
 }
 function style(id,d){
  const s=d.custom[id]||{};
  return {paint:index(s.paint,paints),stripe:index(s.stripe,accents),rims:index(s.rims,alloys),plate:plate(s.plate),voice:index(s.voice,notes)}
 }
 function look(car,d=career.read()){
  const s=style(car?.id||car,d);
  const kit={paint:paints[s.paint][1],stripe:accents[s.stripe][1],rims:alloys[s.rims][1],plate:car?.publicReel?'':s.plate,voice:s.voice};
  return typeof night98!=='undefined'?night98.paint(kit):kit
 }
 function store(d){
   storage.set('careerV1',d);
   const verify=career.read();
   return verify.cash===d.cash&&JSON.stringify(verify.custom)===JSON.stringify(d.custom)&&verify.owned.join()===d.owned.join()
 }
 function setup(g){
   if(g.kit57)return;
   const d=career.read(),id=g.car.id;
   const k=g.kit57=look(id,d);
   if(!g.mission||g.daily||g.multi||g.tharRun||!d.owned.includes(id))return;
   g.clock93=career.opponent(g.mission,d);
   if(g.mission.budget){campaign94.budgetSetup(g,d);return}
   career.mechanical(g,d);
   k.crew=negotiated(d);
   k.drop=.015*career.upgrades(g.car).suspension;
   k.intake=d.custom[id+'-intake']===true;
   // Simulated intake response. Never mutate a catalogue map or shared stats.
   if(k.intake)g.stats={...g.stats,accel:g.stats.accel*1.025}
 }
 function option(cmd,label,on,extra=''){
  return '<button type="button" data-cmd="g57-'+cmd+'" aria-pressed="'+!!on+'" '+extra+'>'+label+'</button>'
 }
 function swatches(k,label,list,n){
   return '<fieldset class="g57sw"><legend>'+label+' · <b>'+list[n][0]+'</b></legend>'+
    list.map(([name,tint],i)=>option(k+'-'+i,'<i class="'+(tint?'':'g57factory')+'"'+
      (tint?' style="background:'+color(tint)+'"':'')+'></i>',n===i,'aria-label="'+label+' · '+name+'" title="'+name+'"')).join('')+'</fieldset>'
 }
 // A tiny vector colour proof. No extra WebGL context in the garage.
 function proof(c,k){
   const body=color(k.paint??0x9eadbf),rim=color(k.rims??0xa6b0bc),suv=c.weight>1850||c.id.startsWith('compass');
   const wheel=x=>'<g transform="translate('+x+',113)"><circle r="29" fill="#0c1018" stroke="#424d5b" stroke-width="2"/><circle r="20" stroke="'+rim+'" stroke-width="3" fill="#141823"/>'+
     Array.from({length:10},(_,i)=>'<path d="M-3 0 L-1 -20 H3 L2 0" fill="'+rim+'" transform="rotate('+i*36+')"/>').join('')+
     '<circle r="5" stroke="#1f2932" fill="'+rim+'"/></g>';
   const shell=suv?'M17 101L24 70 42 31Q68 18 201 25L277 64 336 76 353 100 349 117H21Z':'M17 101L19 75 69 64Q129 22 204 36L267 71 336 80 353 102 349 117H21Z';
   return '<div class="g57proof"><svg viewBox="0 0 370 150" role="img" aria-label="Paint and alloy preview">'+
     '<defs><linearGradient id="sheen57" x2="0" y2="1"><stop stop-color="white" stop-opacity=".35"/><stop offset=".58" stop-color="white" stop-opacity="0"/><stop offset=".61" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>'+
     '<ellipse cx="183" cy="131" rx="178" ry="11" fill="#000" opacity=".45"/>'+
     '<path d="'+shell+'" fill="'+body+'"/><path d="'+shell+'" fill="url(#sheen57)"/>'+
     '<path d="'+(suv?'M39 62L49 36Q115 26 199 31L261 63Z':'M84 65Q143 29 201 42L253 69Z')+'" fill="#112334"/>'+
     '<path stroke="'+body+'" stroke-width="6" d="M162 28L161 68"/>'+
     (k.stripe?'<rect x="21" y="91" width="316" height="6" fill="'+color(k.stripe)+'"/>':'')+
     '<path d="M29 81L72 80M299 87L336 91" stroke="#d8efff" stroke-width="4"/><path d="M21 81L63 80" stroke="#ff2533" stroke-width="6"/>'+
     '<path d="M106 105H256" stroke="#0d1825" stroke-opacity=".65" stroke-width="2"/>'+wheel(74)+wheel(289)+'</svg>'+
     '<span class="g57plate">'+(k.plate||'IND · RUSH')+'</span></div>'
 }
 function chassis(c,d){
  return '<div class="g57vehicle"><button data-cmd="g57-prev" aria-label="Previous car">‹</button><div><b>'+c.name+'</b><small>'+c.year+' · '+c.engine+' · '+(d.owned.includes(c.id)?'Story owned':'Free outside Story')+'</small></div><button data-cmd="g57-next" aria-label="Next car">›</button></div>'
 }
 function page(tab,title,body,msg='',keep=''){
   const scroll=keep&&typeof modal!=='undefined'?modal.scrollTop:0;
   panel='garage57';
   sheet(title,'<div class="g57"><div class="g57tabs">'+[['style','Style'],['build','Tuning'],['meet','Weekend meet']].map(([k,label])=>option(k,label,tab===k)).join('')+'</div>'+notice(msg)+body+'</div>');
   if(keep&&typeof modal!=='undefined'){
     const button=modal.querySelector?.('[data-cmd="g57-'+keep+'"]');
     button?.focus?.({preventScroll:true});modal.scrollTop=scroll
   }
 }
 function open(msg='',keep=''){
   if(mode!=='home')return;
   const d=career.read(),c=cars[ci],s=style(c.id,d),k=look(c,d);
   page('style','Custom garage',chassis(c,d)+proof(c,k)+swatches('paint','Paint',paints,s.paint)+
     '<div class="g57pair">'+swatches('stripe','Stripe',accents,s.stripe)+swatches('rims','Alloys',alloys,s.rims)+'</div>'+
     '<label class="g57label" for="plate57">Fictional registration</label><div class="g57row"><input id="plate57" type="text" maxlength="13" autocapitalize="characters" autocomplete="off" placeholder="KA 01 HR 2014" value="'+s.plate+'"><button data-cmd="g57-plate">Apply</button></div>'+
     fine('Leave blank to restore the factory plate. Your plate stays private. Rivals see paint and stripes.')+
     (typeof collection96!=='undefined'?btn('collection96','Test 75 builds'):'')+'<button class="secondary" data-cmd="g57-reset">Restore factory look</button>'+btn('close','Done',true),msg,keep)
 }
 function build(msg='',keep=''){
   if(mode!=='home')return;
   const d=career.read(),c=cars[ci],s=style(c.id,d),installed=d.custom[c.id+'-intake']===true,crew=index(d.custom.crew,crews);
   const tuneGroup=typeof mapIndex==='function'?mapIndex():0;
   const map=c.builds[tuneGroup],base=map.kind==='code6'?4:map.kind==='wolf'?6:2;
   const modes=[0,base,base+1];
   const engine='<div class="g57label">'+tuneName()+' · '+map.hp+' '+map.unit+' · '+map.nm+' Nm</div><div class="g57row">'+
     modes.map(i=>option('map-'+i,i?'Stage '+c.builds[i].stage:'Stock',tuneGroup===i)).join('')+'</div>'+
     fine('Change your default map. Competitive events can supply a fixed setup.')+
     '<div class="g57label">Exhaust sound</div><div class="g57row">'+notes.map((n,i)=>option('voice-'+i,n,s.voice===i)).join('')+'</div>';
   const fee=negotiated(d);
   const quotes=crew?'<section class="g57card"><strong>'+fee.name+' · negotiate labour</strong>'+
    fine('A 40% repair would cost '+money(Math.ceil(career.repairCost(40)*fee.rate))+' credits and take '+(3.95*fee.time).toFixed(1)+' s.'+
       (fee.discount?' Agreed discount of '+fee.discount+'%.':' Trade a longer stop for a discount.'))+
    '<div class="g57row">'+[5,10,15].map(n=>option('ask-'+n,'Ask '+n+'% off',fee.discount===n)).join('')+'</div></section>':'';
   const upgrade=d.owned.includes(c.id)?
     '<section class="g57card"><strong>High-flow panel filter</strong>'+fine('Simulated cotton intake · 2.5% stronger acceleration in Story with a stronger intake note.')+
     '<button data-cmd="g57-filter-'+c.id+'" '+(installed||d.cash<filterCost?'disabled':'')+'>'+(installed?'Installed':(d.cash<filterCost?'Need '+money(filterCost-d.cash)+' more':'Install for '+money(filterCost)))+'</button></section>'+
     btn('g57-shop','Tyres, brakes & suspension'):
     fine('Trade for this car or unlock it in Story to install permanent upgrades.')+btn('market','Browse used cars');
   page('build','Custom garage',chassis(c,d)+engine+'<div class="g57label">Story wallet · '+money(d.cash)+' credits</div>'+upgrade+
    '<div class="g57label">Story service crew</div><div class="g57rows">'+crews.map((x,i)=>option('crew-'+i,'<b>'+x.name+'</b><small>'+['Standard time and cost','25% cheaper · 30% slower','20% extra · 35% faster'][i]+'</small>',crew===i)).join('')+'</div>'+
    quotes+fine('Choose one crew for all roadside repairs. Recovery trucks have fixed rates.')+
    btn('tuning','Compare all engine maps')+btn('close','Done',true),msg,keep)
 }
 // Pick a new meet every Monday in India. The same guest cars stay for
 // Saturday and Sunday, and only the first successful setup awards credits.
 function programme(today=day()){
  const week=Math.floor((today+3)/7),slot=week%3;
  const city=['Bengaluru · Cooke Town','Kolkata · Salt Lake','Delhi · South Ring'][slot];
  const guest=['Asha','Arjun','Meher'][slot],driver=cars[(week*7)%cars.length];
  const target=[0,4,5][(week*13+driver.year)%3];
  return {week,city,guest,driver,target,weekend:(today+3)%7>=5}
 }
 function meet(msg=''){
   const d=career.read(),event=programme(),{week,guest,driver,target,weekend}=event;
   const claimed=d.custom.meet>=week;
   const stage=i=>driver.builds[i].stage?'Stage '+driver.builds[i].stage:'Factory';
   const guests=[driver,cars[(week*7+4)%cars.length],cars[(week*7+8)%cars.length]];
   const challenge=claimed?notice('Weekend tune complete · 1,000 Story credits collected'):
    '<section class="g57card"><strong>'+guest+'’s dyno challenge</strong>'+
    fine('Set up the '+driver.name+' for '+driver.builds[target].nm+' Nm of torque. Pick a map to match the number.')+
    '<div class="g57row">'+[0,4,5].map(i=>option('answer-'+week+'-'+i,stage(i)+'<small>'+driver.builds[i].nm+' Nm</small>',false)).join('')+'</div></section>';
   page('meet','Cars & Coffee','<div class="g57label">'+event.city+'</div>'+
    fine(weekend?'Weekend meet · Win 1,000 Story credits once this weekend.':'Practice open · Come back Saturday or Sunday IST to win 1,000 Story credits.')+
    '<div class="g57guests">'+guests.map(c=>'<div><img src="art/'+(c.sprite||c.id)+'.webp" alt=""><b>'+c.name+'</b><small>'+c.year+'</small></div>').join('')+'</div>'+
    challenge+btn('g57-copy','Apply this week’s club colours')+
    (typeof events60!=='undefined'?btn('g57-sapa','Sunday SAPA Run',true):'')+
    (typeof foodTrail!=='undefined'?btn('g57-coffee','Bengaluru coffee guide'):'')+btn('close','Back'),msg)
 }
 function answer(week,i){
   const e=programme(),d=career.read();
   if(e.week!==week)return meet('New guest drivers have arrived.');
   if(d.custom.meet>=week)return meet();
   if(i!==e.target)return meet('Torque missed the target. Try another map.');
   if(!e.weekend)return meet('Matched! Saturday and Sunday runs earn credits.');
   d.custom.meet=week;d.cash+=1000;
   if(!store(d))return meet('Check your save before retrying.');
   career.refresh();meet()
 }
 // These condition reports describe fictional Story stock. A quote is bound
 // to the car, the local calendar day and the original reputation discount.
 function inspect(c,ask,special=false){
   if(mode!=='home'||!c)return;
   if(career.owns(c))return build('You already own this car.');
   const {owners,tyre,record}=career.inspectStock(c);
   const discount=special?9:2+owners*2+(tyre<55?2:0);
   const floor=Math.max(Math.ceil(career.price(c)*.67),Math.round(ask*(1-discount/100)));
   offer={id:c.id,day:day(),special,owners,tyre,record,ask,floor,balance:career.read().cash};
   review()
 }
 function q7(){
   const c=cars.find(c=>c.id==='q7old');
   if(c)inspect(c,Math.round(career.price(c)*.79),true)
 }
 function review(msg=''){
   const o=offer,c=cars.find(c=>c.id===o.id);
   panel='deal57';
   const tag=o.special?fine('Event challenge · The fictional seller asks ₹16.4 lakh. Bring the price down to ₹15 lakh. Payment uses Story credits only.'):'';
   const bid=[5,10,15].map(n=>Math.round(o.ask*(1-n/100)));
   const label=b=>o.special?'₹'+(16.4*b/o.ask).toFixed(1)+' L':money(b);
   const bill=o.price?'<div class="g57label">Final offer · '+money(o.price)+' credits</div>'+
    (o.balance<o.price?fine('Earn '+money(o.price-o.balance)+' more to close this deal.')+btn('jobs','Earn Story credits',true):btn('g57-buy','Buy for '+money(o.price)+' credits',true)):
    '<div class="g57label">Counter the seller</div><div class="g57row">'+bid.map((b,i)=>option('bid-'+i,label(b),false)).join('')+'</div>';
   sheet(c.name+' · Inspection','<div class="g57">'+tag+notice(msg)+
    '<div class="mkReview"><img src="art/'+(c.sprite||c.id)+'.webp" alt=""><b>'+c.year+' · '+c.engine+'</b><span>'+c.km.toLocaleString('en-IN')+' km · '+o.owners+' prior owner'+(o.owners===1?'':'s')+'</span></div>'+
    '<div class="g57card"><strong>Service history · '+o.record+'</strong>'+
     fine('Tyre life '+o.tyre+'% · '+(o.owners===1?'Original panels':'Repainted rear door')+'. '+(o.tyre<55?'Worn tyres give you bargaining power.':'Gaps in the history can lower the price.'))+
     '<strong>Asking '+money(o.ask)+' · Wallet '+money(o.balance)+'</strong></div>'+
     career.report(career.inspectStock(c,o.day))+bill+fine('Simulated inspection and Story credits. No real vehicle is for sale.')+
     btn('g57-back',o.special?'Leave deal':'Back to offers')+'</div>')
 }
 function trade(cmd){
   if(panel!=='deal57'||!offer)return;
   const o=offer,c=cars.find(c=>c.id===o.id),d=career.read();
   if(cmd==='back'){offer=null;if(o.special)dismiss();else career.market();return}
   if(o.day!==day()||d.cash!==o.balance||d.owned.includes(c.id)||
      (!o.special&&!career.offers().some(row=>row.c.id===o.id&&row.ask===o.ask))){
     offer=null;return career.market('The offer, garage or wallet changed. Inspect the car again.')
   }
   if(cmd.startsWith('bid-')){
     if(o.price)return;
     const amount=Math.round(o.ask*(1-[.05,.10,.15][Number(cmd.slice(-1))]));
     if(o.special&&amount>o.floor)return review('That bid exceeds the ₹15 lakh budget. Try a lower offer.');
     o.price=Math.max(amount,o.floor);
     const label=o.special?'₹'+(16.4*o.price/o.ask).toFixed(1)+' lakh':money(o.price)+' credits';
     return review((amount<o.floor?'Seller counters at ':'Seller accepts ')+label+'. You save '+money(o.ask-o.price)+' credits.')
   }
   if(!o.price||o.price>d.cash||o.price<o.floor||cmd!=='buy')return;
   offer=null;career.acquire(d,c,o.price,o.day);
   if(!store(d))return career.market('Unable to save your purchase. Check your connection.');
   career.setBrowse(true);selectCar(cars.indexOf(c));showRoute(ri);
   panel='careerBought';sheet('Deal closed',career.banner()+'<p>'+c.name+' joined your Story garage. You saved '+money(o.ask-o.price)+' credits.</p>'+
     btn('jobs','Choose a mission',true)+btn('g57-build','Tune this car')+btn('market','Back to offers'))
 }
 function selectCar(i){
   const onWelcome=typeof welcome!=='undefined'&&$('#welcome')?.hidden===false;
   dismiss();showCar(i,true);if(onWelcome)welcome.show()
 }
 function action(cmd){
   if(cmd!=='garage57'&&!cmd.startsWith('g57-'))return false;
   if(mode!=='home')return true;
   const a=cmd.slice(4),c=cars[ci],d=career.read();
   if(cmd==='garage57'||a==='style'){open();return true}
   if(a==='build'){build();return true}
   if(a==='meet'){meet();return true}
   if(/^deal-[a-z0-9_-]+-\d+-\d+$/.test(a)&&panel==='marketReview'){
     const [,id,date,ask]=a.match(/^deal-(.+)-(\d+)-(\d+)$/),o=career.offers().find(x=>x.c.id===id&&x.day===+date&&x.ask===+ask);
     if(o)inspect(o.c,o.ask);else career.market('The offers changed. Review today’s prices.');
     return true
   }
   if(/^(?:back|buy|bid-[012])$/.test(a)){trade(a);return true}
   if(panel!=='garage57')return true;
   const styleKey=style(c.id,d);
   const failure='Save failed. Check storage and try again.';
   const [,value]=a.split('-'),n=Number(value);
   if(a==='prev'||a==='next'){
    const tuning=!!$('#modal [data-cmd="g57-voice-0"]');selectCar(ci+(a==='prev'?-1:1));tuning?build():open()
   }else if(a==='shop'){career.setBrowse(true);career.action('careerWorkshop')}
   else if(a==='coffee'&&typeof foodTrail!=='undefined')foodTrail.openCoffee();
   else if(a==='sapa'&&typeof events60!=='undefined')events60.open('sapa');
   else if(/^answer-\d+-[045]$/.test(a))answer(n,Number(a.slice(-1)));
   else if(a==='copy'){
      const k=programme().week%3;d.custom[c.id]={...styleKey,paint:[3,2,6][k],stripe:[1,2,3][k],rims:[2,3,1][k]};
      open(store(d)?'Club colours saved for '+c.name+'.':failure)
   }else if(/^map-[0234567]$/.test(a)){selectMap(n);build('Map saved.',a)}
   else if(/^crew-[012]$/.test(a)){
      d.custom.crew=n;d.custom.discount=0;build(store(d)?'Story crew selected.':failure,a)
   }else if(/^ask-(5|10|15)$/.test(a))bargain(n);
   else if(a==='filter-'+c.id){
      const key=c.id+'-intake';
      if(!d.owned.includes(c.id)||d.cash<filterCost||d.custom[key]===true){build();return true}
      d.custom[key]=true;d.cash-=filterCost;
      const ok=store(d);career.refresh();build(ok?'Intake fitted for Story missions.':failure,a)
   }else if(a==='plate'||a==='reset'||/^(?:paint-[0-7]|stripe-[0-4]|rims-[0-3]|voice-[0-2])$/.test(a)){
      const field=$('#plate57'),draft=field?.value||'';
      if(a==='plate'){
         if(draft.trim()&&!plate(draft)){open('Use a fictional plate like WB 02 HR 1234.');const field=$('#plate57');if(field){field.value=draft;field.focus?.()}return true}
         styleKey.plate=plate(draft)
      }else if(a!=='reset')styleKey[a.split('-')[0]]=n;
      d.custom[c.id]=a==='reset'?{voice:styleKey.voice}:styleKey;
      const ok=store(d);
      if(a.startsWith('voice-'))build(ok?'Exhaust note saved.':failure,a);
      else{
        open(ok?(a==='plate'?'Plate saved.':''):failure,a);
        if(field&&a!=='plate'&&a!=='reset'&&$('#plate57'))$('#plate57').value=draft
      }
   }
   return true
 }
 return {open,setup,action,look,q7,programme}
})();
