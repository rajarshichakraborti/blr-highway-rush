'use strict';
// Driver rewards use the selected save store.
const driverProfile=(()=>{
 const key='driver-v1',level=xp=>Math.min(50,1+Math.floor(xp/100));
 const num=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const nameOf=v=>typeof v==='string'?v.replace(/[^\p{L}\p{N}\p{M} ._-]/gu,'').trim().slice(0,18):'';
 const tagOf=v=>typeof v==='string'?v.toUpperCase().replace(/[^A-Z0-9 -]/g,'').trim().slice(0,10):'';
 const rewards=[[1,'Story garage','Audi A4, Jeep Compass diesel and Škoda Octavia'],[5,'Custom plates','Add a personal number plate'],[10,'Alloy wheels','Fit bronze or graphite alloys'],[15,'Club Stage 1','Unlock a quicker launch in Story Mode'],[20,'Garage studio','Change the garage lighting and interior'],[30,'Race liveries','Fit a signature racing stripe kit'],[50,'City Legend','Earn the gold driver badge']];
 const wheels=['Factory','Bronze','Graphite'],studios=['City','Ice blue','Sunset'],liveries=['Factory','Indigo','Citrus'];
 const colours=[null,['#172975','#36daf1','#e1fbff'],['#16221d','#d6ff32','#fc7750']];
 let unsaved=null;
 function read(){
   const d=unsaved||storage.get(key,{})||{},xp=num(d.xp),lv=level(xp);
   const preset=(v,min)=>lv>=min&&[1,2].includes(v)?v:0;
   return {name:nameOf(d.name)||'Driver',xp,lv,finishes:num(d.finishes),metres:num(d.metres),clean:num(d.clean),
     plate:lv>=5?tagOf(d.plate):'',rim:preset(d.rim,10),club:lv>=15&&d.club===true,studio:preset(d.studio,20),wrap:preset(d.wrap,30)}
 }
 function save(d){
   d.lv=level(d.xp);
   storage.set(key,d);
   const copy=storage.get(key,null);
   unsaved=copy&&JSON.stringify(copy)===JSON.stringify(d)?null:d;
 }
 function finish(run){
   if(run.driverGain||!Number.isFinite(run.time)||run.time<=0||!Number.isFinite(run.route?.length)||run.route.length<1)return;
   const d=read(),km=Math.min(4,Math.floor(run.route.length/1000)),clean=!run.hits&&!run.reds;
   const quickBonus=run.daily?.quick?quick1000.complete(run)?.bonus||0:0;
   const xp=quickBonus+30+10*km+(clean?20:0)+(run.arcade?Math.min(30,2*run.arcade.hits+3*run.arcade.perfect):0);
   run.driverGain={before:d.lv,xp,clean};
   if(typeof cityPassport!=='undefined'){
     run.passportRain=typeof prefs!=='undefined'&&!!prefs.rain;
     cityPassport.finish(run)
   }
   d.xp+=xp;d.finishes++;d.metres+=Math.round(run.route.length);if(clean)d.clean++;
   save(d)
 }
 function delivered(run){
   const gain=run.driverGain;
   if(!gain||gain.delivered||!run.mission||run.multi||run.daily||run.tharRun)return;
   gain.delivered=true;gain.xp+=30;
   const d=read();d.xp+=30;save(d)
 }
 function result(run){
   const gain=run?.driverGain;if(!gain)return '';
   const d=read(),unlock=rewards.find(([n])=>gain.before<n&&d.lv>=n);
   const award=unlock?'Unlocked · '+unlock[1]:d.lv>gain.before?'Level up':d.lv===50?'City Legend':(100-d.xp%100)+' XP to level '+(d.lv+1);
   return (run.passportNotice||'')+'<div class="dpAward"><b>+'+gain.xp+' XP</b><span>Lv '+d.lv+' · '+award+'</span></div>'
 }
 function sync(){
   if(typeof document==='undefined')return;
   const d=read();
   for(const e of document.querySelectorAll('[data-driver-level]')){
     e.textContent=d.lv===50?'★ Lv 50':'Lv '+d.lv;
     e.title=d.name+' · '+(d.lv===50?'City Legend':d.xp+' XP');
     e.classList.toggle('dpLegend',d.lv===50)
   }
   document.documentElement.dataset.studio=String(d.studio);
   // Garage and welcome use different sizes and object-fit boxes.
   for(const img of document.querySelectorAll('#heroCar,.startMotor img'))skinFront(img,d)
 }
 const identity=d=>d.lv===50?'City Legend':d.lv>=30?'Street ace':d.lv>=15?'Club driver':d.lv>=5?'City regular':'Rookie';
 function card(d){
   const next=rewards.find(([n])=>n>d.lv);
   return '<section class="dpCard '+(d.lv===50?'dpLegend':'')+'"><div class="dpRank"><b>'+d.lv+'</b><small>LEVEL</small></div>'+
    '<div class="dpMeter"><strong>'+d.name+'</strong><div>'+identity(d)+' · '+d.xp.toLocaleString('en-IN')+' XP</div>'+
    '<div class="dpBar"><i style="width:'+(d.lv===50?100:d.xp%100)+'%"></i></div><div>'+(next?(100-d.xp%100)+' XP to level '+(d.lv+1)+' · '+next[1]+' at '+next[0]:'All rewards unlocked')+'</div></div></section>'
 }
 function progress(d){
   return '<div class="dpStats">'+[['Finishes',d.finishes],['Clean runs',d.clean],['Kilometres',Math.round(d.metres/100)/10]].map(([label,n])=>'<span><b>'+n.toLocaleString('en-IN')+'</b>'+label+'</span>').join('')+'</div>'+
     '<p class="dpCopy">Earn 30 XP per finish, 10 per full kilometre up to 40, 20 for no hits or red lights, and 30 for a successful delivery. Gate Rush adds 2 XP per gate and 3 per perfect boost, up to 30 extra XP.</p>'+
     '<ol class="dpRoad">'+rewards.map(([n,title,desc])=>'<li class="'+(d.lv>=n?'earned':'')+'"><span>'+n+'</span><div><b>'+title+'</b><small>'+desc+'</small></div><em>'+(d.lv>=n?'✓':((n-1)*100-d.xp).toLocaleString('en-IN')+' XP')+'</em></li>').join('')+'</ol>'
 }
 function field(d,n,title,body){
   return '<div class="dpField"><strong>'+title+'</strong>'+(d.lv>=n?body:'<span>Level '+n+'</span>')+'</div>'
 }
 function select(name,options,value){
   return '<select id="dp'+name+'" aria-label="'+name+'">'+options.map((option,i)=>'<option value="'+i+'"'+(i===value?' selected':'')+'>'+option+'</option>').join('')+'</select>'
 }
 function editor(d){
   const c=cars[ci];
   return '<div id="dpPreview"><img id="dpCar" src="art/'+(c.sprite||c.id)+'.webp" alt="'+c.name+' preview"></div>'+
    field(d,1,'Driver name','<input aria-label="Driver name" autocomplete="off" id="dpName" maxlength="18" value="'+d.name+'">')+
    field(d,5,'Plate','<input aria-label="Custom number plate" autocomplete="off" id="dpPlate" maxlength="10" placeholder="Factory" value="'+d.plate+'">')+
    field(d,10,'Wheels',select('Wheels',wheels,d.rim))+
    field(d,15,'Story tune',select('Tune',['Garage setup','Club Stage 1'],+d.club))+
    field(d,20,'Garage',select('Garage',studios,d.studio))+
    field(d,30,'Livery',select('Livery',liveries,d.wrap))+
    (d.lv>=15?'<p class="dpCopy">Club Stage 1 uses the Sport map with 4% more acceleration in Story Mode. Stage 2 and competitive setups stay unchanged.</p>':'')+
    '<p class="dpCopy">Your look applies to all cars. Use a fictional plate with letters, numbers, spaces or dashes. Clear it to restore the factory plate.</p>'+
    btn('driverSave','Save changes',true)
 }
 function form(d){
   const val=id=>$('#dp'+id)?.value;
   d.name=nameOf(val('Name'))||'Driver';
   if(d.lv>=5)d.plate=tagOf(val('Plate'));
   const pick=id=>[1,2].includes(+val(id))?+val(id):0;
   if(d.lv>=10)d.rim=pick('Wheels');
   if(d.lv>=15)d.club=pick('Tune')===1;
   if(d.lv>=20)d.studio=pick('Garage');
   if(d.lv>=30)d.wrap=pick('Livery');
   return d
 }
 function open(edit=false,saved=false){
   if(mode!=='home')return;
   const d=read();
   panel='driver';
   sheet('Driver profile',card(d)+
    '<div class="dpTabs"><button data-cmd="driver" aria-pressed="'+!edit+'">Progress</button><button data-cmd="driverEdit" aria-pressed="'+edit+'">Customise</button></div>'+
    (typeof rushCloud!=='undefined'?rushCloud.panel():(typeof guest63!=='undefined'&&guest63.enabled()?guest63.panelLink()+'<p class="dpCopy">'+(device64.local()?'A new account can copy this device save. Existing cloud progress stays separate.':'Your latest changes are in this tab only. Free some browser storage before signing in.')+'</p>':'')+'<p class="dpCopy" role="status">'+(unsaved||typeof device64!=='undefined'&&!device64.local()?'Storage unavailable. Progress lasts until this tab closes.':saved?'Saved to this browser.':'Progress stays in this browser.')+'</p>')+
    (edit?editor(d):(typeof cityPassport!=='undefined'?cityPassport.summary():'')+progress(d))+btn('close',edit?'Cancel':'Done'));
   if(edit){
     const preview=()=>{
       const now=form(read());
       $('#dpPreview').dataset.studio=now.studio;
       skinFront($('#dpCar'),now)
     };
     $('#modalInner').querySelectorAll('.dpField input,.dpField select').forEach(el=>el.addEventListener('input',preview));
     preview()
   }
 }
 function action(cmd){
   if(cmd==='driver'){open();return true}
   if(panel!=='driver'||mode!=='home')return false;
   if(cmd==='driverEdit'){open(true);return true}
   if(cmd==='driverSave'&&$('#dpName')){save(form(read()));sync();open(false,true);return true}
   return false
 }
 // Pixel landmarks for each local car asset. Separate plate, wheel and door
 // coordinates preserve the perspective and badge positions of each model.
 // Front plate x/y/w/h, front and rear wheel cx/cy/rx/ry, door y, rear plate, rear glass sill.
 const fit={
   a4:[[70,227,106,40],[428,278,38,80],[718,253,21,61],221,[203,204,179,40],108],
   a6:[[70,225,100,45],[467,266,44,78],[812,244,24,59],221,[220,251,168,40],142],
   q3:[[71,265,98,48],[447,319,42,78],[792,298,28,64],259,[215,267,175,44],178],
   q5:[[76,260,102,46],[466,304,43,81],[801,282,26,65],254,[214,269,162,40],174],
   q7:[[79,322,127,43],[560,385,51,87],[1022,355,34,69],304,[207,233,171,39],151],
   q7old:[[68,247,95,40],[461,324,50,84],[867,308,29,64],263,[192,196,143,33],133],
   bmw:[[63,208,101,33],[414,249,43,77],[712,231,21,57],191,[231,243,153,46],145],
   merc:[[74,262,112,35],[453,284,48,81],[872,270,31,68],227,[188,164,147,32],99],
   compass:[[75,348,137,50],[538,445,54,90],[937,376,34,73],308,[207,239,181,46],173],
   octavia:[[86,314,149,43],[561,372,55,95],[942,325,30,75],282,[195,211,200,46],129],
   rapid:[[75,392,161,50],[574,459,52,88],[926,375,24,62],345,[194,245,204,49],157],
   city:[[80,362,125,46],[523,420,51,86],[918,353,27,65],302,[210,226,175,50],129],
   macan:[[112,364,148,43],[583,406,50,98],[939,362,29,81],279,[201,317,186,46],133],
   cayenne:[[111,389,151,44],[589,420,60,95],[956,387,29,73],280,[203,225,186,46],139]
 };
 function plate(c,label,[x,y,w,h]){
   c.save();c.translate(x,y);c.fillStyle='#101722';c.fillRect(0,0,w,h);
   c.fillStyle='#edf2f4';c.fillRect(w*.017,h*.068,w*.966,h*.864);
   c.fillStyle='#1458a1';c.fillRect(w*.017,h*.068,w*.08,h*.864);
   c.fillStyle='#141825';c.font='900 '+h*.69+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText(label,w*.54,h*.55,w*.84);c.restore()
 }
 function alloy(c,finish,[x,y,w,h]){
   c.save();c.translate(x,y);c.scale(w/100,h/100);
   const tone=c.createLinearGradient(0,-95,0,95);
   const metal=finish===1?['#ffdb92','#8a5824','#cf975a','#f7d389']:['#bac9df','#343a40','#647489','#18202b'];
   metal.forEach((hex,i)=>tone.addColorStop(i/3,hex));
   function ring(r,sh){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=sh;c.fill()}
   c.globalAlpha=.96;ring(100,tone);ring(94,'#101319');ring(65,'#3e4041');ring(53,'#242930');
   c.fillStyle='#ac1e13';c.fillRect(38,-31,25,58);
   const n=finish===1?6:9;
   c.fillStyle=tone;
   for(let i=0;i<n;i++){
     c.rotate(Math.PI*2/n);c.beginPath();c.moveTo(-9,7);c.lineTo(-13,94);
     c.lineTo(1,97);c.lineTo(10,6);c.fill()
   }
   ring(19,tone);ring(12,'#111820');ring(5,tone);c.restore()
 }
 function stripe(c,wrap,x,y,width,height,skew){
   c.save();c.translate(x,y);c.transform(1,skew,0,1,0,0);c.globalAlpha=.9;
   const [base,accent,trim]=colours[wrap];
   c.fillStyle=base;c.fillRect(0,0,width,height);
   c.fillStyle=accent;c.fillRect(0,height*.18,width,height*.36);
   c.fillStyle=trim;c.fillRect(0,height*.68,width,height*.1);
   c.restore()
 }
 function skinFront(img,d){
   const matches=img.getAttribute('src')?.match(/art\/([a-z0-9]+)\.webp/);
   const k=matches?.[1],spec=fit[k],target=img.parentElement;
   if(!target)return;
   const old=target.querySelector('.dpPaint');
   const id=[k,d.plate,d.rim,d.wrap].join('/');
   if(img._driverKey===id&&old)return;
   img._driverKey=id;
   old?.remove();
   if(!spec||(!d.plate&&!d.rim&&!d.wrap))return;
   const paint=()=>{
     if(!img.isConnected||img._driverKey!==id||!img.naturalWidth||target.querySelector('.dpPaint'))return;
     const canvas=document.createElement('canvas');
     canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
     canvas.className='dpPaint';canvas.setAttribute('aria-hidden','true');
     const c=canvas.getContext('2d');if(!c)return;
     const [box,a,b,y]=spec;
     if(d.plate)plate(c,d.plate,box);
     if(d.rim){alloy(c,d.rim,a);alloy(c,d.rim,b)}
     if(d.wrap){
       const l=a[0]+a[2]*1.53,r=b[0]-b[2]*1.87;
       stripe(c,d.wrap,l,y,r-l,canvas.height*.081,-.151);
     }
     img.after(canvas)
   };
   if(img.complete)paint();else img.addEventListener('load',paint,{once:true})
 }
 // Make a private rear texture once at the start, leaving the common asset
 // untouched for AI cars, other players, garage thumbnails and future races.
 function rear(run,d){
   const k=run.car.sprite||run.car.id,s=fit[k],img=run.sprite;
   if(!s||!img||(!d.plate&&!d.wrap))return;
   const paint=()=>{
     if(!img.naturalWidth||run.sprite!==img)return;
     const canvas=document.createElement('canvas');
     canvas.width=canvas.naturalWidth=img.naturalWidth;
     canvas.height=canvas.naturalHeight=img.naturalHeight;canvas.complete=true;
     const c=canvas.getContext('2d');if(!c)return;
     c.drawImage(img,0,0);
     const [,,,,box,glass]=s;
     if(d.wrap){
       // A pair of asymmetric stripes across the boot, inset from the rear light units.
       const w=canvas.width,h=canvas.height;
       c.save();c.globalCompositeOperation='source-atop';
       c.translate(.62*w,glass+2);c.rotate(Math.PI*.5);
       stripe(c,d.wrap,0,0,box[1]-glass-3,.068*w,0);c.restore();
       stripe(c,d.wrap,w*.29,box[1]+box[3]+h*.02,w*.42,h*.026,0)
     }
     if(d.plate)plate(c,d.plate,box);
     run.sprite=canvas;run.repaint=true
   };
   if(img.naturalWidth)paint();else img.addEventListener('load',paint,{once:true})
 }
 function bind(run){
   const d=read();
   if(d.club&&run.mission&&!run.daily&&!run.multi&&!run.tharRun&&run.stats?.map?.stage!==2&&
     typeof career!=='undefined'&&career.owns(run.car)){
     const sport=specs(run.car,1);
     run.stats={...sport,accel:sport.accel*1.04,map:{...sport.map,brand:'Club',kind:'club'}};
     run.clubTune=true
   }
   if(typeof cityPassport!=='undefined'){
     const trim=cityPassport.read().plate;
     if(trim!=='factory'){
       run.vanity=trim;
       run.vanityBox=fit[run.car.sprite||run.car.id]?.[4]
     }
   }
   rear(run,d)
 }
 function model(root){
   const d=read();if(!d.rim&&!d.wrap&&!d.plate)return;
   const seen=new Set();
   root.traverse(node=>{
     const m=node.material;if(!m||seen.has(m))return;
     seen.add(m);
     if(d.plate&&m.name==='Registration'&&m.map?.image?.getContext){
       const img=m.map.image,c=img.getContext('2d');
       if(c){plate(c,d.plate,[0,0,img.width,img.height]);m.map.needsUpdate=true}
     }
     if(d.wrap&&m.name==='Pearl lacquer')m.color.set(colours[d.wrap][1]);
     if(d.rim&&m.name==='Rolling assembly'){
       const attr=node.geometry?.attributes,vertices=attr?.position,tint=attr?.color;
       if(!vertices||!tint)return;
       const rgb=d.rim===1?[.93,.46,.16]:[.14,.18,.26];
       for(let i=0;i<vertices.count;i++){
         const r=Math.hypot(vertices.getY(i),vertices.getZ(i));
         if(r<.23&&r>.034&&vertices.getX(i)>.105)tint.setXYZ(i,...rgb)
       }
       tint.needsUpdate=true
     }
   })
 }
 return {open,read,action,finish,delivered,result,sync,bind,model}
})();
