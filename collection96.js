'use strict';
// The dealer combines 15 existing bodies with five setups. Only a dedicated
// test drive or a saved Free roam build receives a private copy of a car.
const collection96=(()=>{
 const slot='collection96',looks=new WeakMap();
 const trims=[
  {code:'OE',name:'Stock',map:0,ratio:1,pull:1,grip:1,brake:0,spring:0,
    paint:null,stripe:null,rims:null,voice:0,finish:'Factory finish',desc:'Original gearing, brakes and suspension.'},
  {code:'CT',name:'City',map:2,ratio:.95,pull:1.09,grip:1.02,brake:1,spring:0,
    paint:0xf7a21c,stripe:0x183755,rims:0x292f38,voice:1,finish:'Mango · graphite wheels',desc:'Short gearing for quick starts. Gives up speed on the straights.'},
  {code:'WX',name:'Rain',map:4,ratio:.97,pull:.95,grip:1.085,brake:2,spring:0,
    paint:0x086b71,stripe:0xcaffe0,rims:0xcbdce0,voice:0,finish:'Lagoon · silver wheels',desc:'Progressive throttle, extra tyre grip and stronger brakes.'},
  {code:'RS',name:'Apex',map:5,ratio:.99,pull:1.035,grip:1.06,brake:1,spring:2,
    paint:0xdb294c,stripe:0x181b21,rims:0xffd8a2,voice:2,finish:'Chilli · champagne wheels',desc:'Lower, stiffer suspension for fast changes of direction.'},
  {code:'GT',name:'Touring',map:7,ratio:1.045,pull:.97,grip:1.01,brake:0,spring:1,
    paint:0x3737ae,stripe:0xf8cc69,rims:0xb07540,voice:1,finish:'Indigo · bronze wheels',desc:'Long gearing trades launch response for higher top speed.'}
 ];
 const circuits=[['nice','Bengaluru · NICE Road'],['kol-saltlake','Kolkata · Salt Lake'],['outer-del','Delhi · Outer Ring Road']];
 const valid=n=>Number.isInteger(n)&&n>=0&&n<trims.length;
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 let model=0,variant=0,road=0,pending=null;
 function read(){
   const raw=storage.get(slot,{})||{},builds={};
   for(const c of cars)if(valid(raw.builds?.[c.id]))builds[c.id]=raw.builds[c.id];
   return {selected:cars.some(c=>c.id===raw.selected)?raw.selected:'',builds}
 }
 function save(){
   const d=read(),id=cars[model].id;
   d.selected=id;d.builds[id]=variant;storage.set(slot,d);
   const check=read();return check.selected===id&&check.builds[id]===variant
 }
 function toggle(){
   const id=cars[model].id,d=read();
   const failure='Could not save. Check your storage.';
   if(d.builds[id]!==variant)return save()?'Saved for '+cars[model].name+' in free roam.':failure;
   delete d.builds[id];
   storage.set(slot,d);
   return read().builds[id]===undefined?'Your workshop settings apply to this car again.':failure
 }
 function build(car,n){
   const t=trims[n],stats=specs(car,t.map);
   const kit={paint:t.paint,stripe:t.stripe,rims:t.rims,drop:t.spring*.014,
     voice:t.voice,plate:n?'HR 96 '+t.code+' '+car.year:'',intake:n===3};
   return {kit,stats:{...stats,top:Math.round(stats.top*t.ratio),accel:stats.accel*t.pull},
     car:{...car,grip:car.grip*t.grip,top:car.top*t.ratio},trim:t}
 }
 function setup(run){
   if(run.build96||!run.car||!run.roadSim||run.multi||run.mission||run.daily||run.tharRun||run.jam||
      run.rival||run.challenge||run.tape||run.pursuit||run.arcade||run.ranked||run.job||run.route?.ranked||
      run.route?.longDrive||run.extraRivals?.length)return;
   const test=!run.roam&&pending&&run.car.id===pending.car&&run.route?.id===pending.route&&prefs.opponent==='solo';
   const n=test?pending.trim:run.roam?read().builds[run.car.id]:null;
   if(!valid(n))return;
   const b=build(run.car,n);
   run.car=b.car;run.stats=b.stats;run.kit57=b.kit;
   // The 3D renderer requests the look by car identity. Rivals, previews
   // and the player's workshop retain the original catalogue references.
   looks.set(run.car,b.kit);
   run.upgrades={...run.upgrades,brakes:b.trim.brake,suspension:b.trim.spring};
   run.build96={name:b.trim.name,code:b.trim.code,index:n};
   if(test)run.practice96=true;
   const header=$('#trackName');
   if(header)header.textContent=b.trim.code+' · '+run.route.name
 }
 const oldSetup=garage57.setup,oldLook=garage57.look,oldAction=garage57.action;
 garage57.setup=run=>{oldSetup(run);setup(run)};
 garage57.look=(car,...args)=>looks.get(car)||oldLook(car,...args);
 garage57.action=cmd=>action(cmd)||oldAction(cmd);
 function open(){
   if(mode!=='home')return;
   const d=read(),index=cars.findIndex(c=>c.id===d.selected);
   model=index<0?ci:index;variant=d.builds[cars[model].id]??0;
   road=Math.max(0,circuits.findIndex(([id])=>routes[ri].city===routes.find(r=>r.id===id)?.city));
   render()
 }
 function choose(i){
   model=(i+cars.length)%cars.length;variant=read().builds[cars[model].id]??0;
   render('','#model96')
 }
 function render(notice='',focus=''){
   const car=cars[model],{trim:t,stats}=build(car,variant),saved=read().builds[car.id];
   const scroll=focus?modal.scrollTop:0;
   const count=cars.length*trims.length;
   const paint=t.paint==null?'#b8c7d8':hex(t.paint),rim=t.rims==null?'#c5cbd2':hex(t.rims);
   panel='collection96';
   sheet('Test garage','<section class="dealer96">'+
    '<div class="d96head"><span>'+cars.length+' cars × '+trims.length+' setups</span><b>'+String(model*trims.length+variant+1).padStart(2,'0')+' / '+count+'</b></div>'+
    '<div class="d96row"><button data-cmd="d96-prev" aria-label="Previous car">‹</button>'+
    '<select id="model96" aria-label="Car model">'+cars.map((c,i)=>'<option value="'+i+'" '+(i===model?'selected':'')+'>'+c.name+' · '+c.year+(c.id.startsWith('compass')?' · '+c.engine:'')+'</option>').join('')+
    '</select><button data-cmd="d96-next" aria-label="Next car">›</button></div>'+
    '<div class="d96proof" style="--paint96:'+paint+';--stripe96:'+hex(t.stripe??0x485569)+';--rim96:'+rim+'">'+
      '<img src="art/'+(car.sprite||car.id)+'.webp" alt="'+car.name+' in factory paint">'+
      '<div><b>'+t.code+'</b><strong>'+t.name+'</strong><i aria-hidden="true"></i><small>'+t.finish+'</small></div></div>'+
    '<div class="d96trims" role="group" aria-label="Build">'+trims.map((v,i)=>'<button data-cmd="d96-kit-'+i+'" aria-pressed="'+(variant===i)+'"><span style="background:'+hex(v.paint??0xb8c7d8)+'"></span>'+v.name+'</button>').join('')+'</div>'+
    '<div class="d96spec">'+[[stats.hp,stats.map.unit],[stats.nm,'Nm'],[stats.top,'km/h'],[Math.round((t.grip-1)*100)+'%','extra grip']].map(([value,label])=>'<div><b>'+value+'</b><small>'+label+'</small></div>').join('')+'</div>'+
    '<div class="d96text" aria-live="polite">'+t.desc+'</div>'+
    '<select id="circuit96" aria-label="Test road">'+circuits.map((r,i)=>'<option value="'+i+'" '+(i===road?'selected':'')+'>'+r[1]+'</option>').join('')+'</select>'+
    btn('d96-drive','Test drive · '+t.name,true)+
    '<div class="d96buttons">'+btn('d96-save',saved===variant?'Restore workshop':'Save for free roam')+btn('d96-roam','Explore city')+'</div>'+
    '<div class="d96note" role="status">'+(notice||'Test drives are unscored. Explore city saves your build for free roam. Race and Story setups stay separate.')+'</div></section>');
   $('#model96')?.addEventListener('change',e=>choose(e.target.selectedIndex));
   $('#circuit96')?.addEventListener('change',e=>{road=e.target.selectedIndex});
   if(focus){modal.scrollTop=scroll;modal.querySelector?.(focus)?.focus?.({preventScroll:true})}
 }
 function drive(roam){
   const route=routes.findIndex(r=>r.id===circuits[road][0]);
   if(route<0)return render('This road is unavailable. Choose another city.');
   if(roam&&!save())return render('Could not save this setup. Check your storage or use Test drive.');
   showCar(model);
   if(roam)return roam58.open(routes[route].city);
   if(typeof career!=='undefined')career.setBrowse(false);
   if(prefs.job)clearJob();
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo'});
   if(prefs.density==='jam')prefs.density='live';
   dismiss();welcome.garage();showRoute(route);
   pending={car:cars[model].id,trim:variant,route:routes[route].id};
   try{start()}finally{pending=null}
 }
 function finish(run){
   if(!run?.practice96)return false;
   mode='done';release();sound.drive();panel='test96';
   sheet('Test complete','<section class="dealer96"><div class="d96head"><span>'+run.car.name+'</span><b>'+run.build96.name+'</b></div>'+
     '<div class="d96text">'+run.route.name+' · '+raceTime(run.time)+' · Peak '+Math.round(run.peak)+' km/h</div>'+
     '<div class="d96note">Practice only. This result stays off the leaderboard.</div>'+
     btn('d96-again','Test again',true)+btn('d96-return','Compare setups')+btn('close','Garage')+'</section>');
   return true
 }
 function action(cmd){
   if(cmd==='collection96'){open();return true}
   if(!cmd?.startsWith('d96-'))return false;
   const key=cmd.slice(4);
   if(mode==='done'&&panel==='test96'&&(key==='again'||key==='return')){
     quit();if(key==='again')drive(false);else render();return true
   }
   if(mode!=='home'||panel!=='collection96')return true;
   if(key==='next'||key==='prev')choose(model+(key==='next'?1:-1));
   else if(/^kit-[0-4]$/.test(key)){
     variant=Number(key.slice(-1));render('','[data-cmd="'+cmd+'"]')
   }else if(key==='drive'||key==='roam')drive(key==='roam');
   else if(key==='save')render(toggle(),'[data-cmd="d96-save"]');
   return true
 }
 return {open,finish,read}
})();
