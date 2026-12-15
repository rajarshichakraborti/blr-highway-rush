'use strict';
// Scripted exchanges only. No network, driver names, microphones or chat.
const driverTalk=(()=>{
 const modes=[['mix','Mix'],['kn','Kannada'],['hi','Hinglish'],['en','English'],['ta','Tamil'],['off','Off']];
 const lines={
  kn:{
   auto:[['Guru, meter haakthira?','Ninge one and half!'],['Anna, side kodi!','Meter mele eshtu?']],
   bus:[['Anna, ella lane nimda?','Pass ideya, guru?'],['Bus aa, train aa?','Hinde innu eradu ide!']],
   suv:[['Horn ge EMI ideya?','Free aagi banthu, guru!'],['En guru, road nim appanda?','Illa, lease ge togondidini!']],
   bike:[['Maga, gap ellide?','Nanage ishte saaku!'],['Parcel aa, rocket aa?','Nin dose thannagutte!']],
   car:[['Guru, indicator elli?','Surprise, maga!'],['En guru, nidde na?','Ninna kaaytha idde!'],['Side kodappa, late aaythu!','Ninne barbekittu!'],['Maga, race maadona?','Signal alli sigona!']],
   incoming:[['En maga, parking aa?','Ninage daari bitte!'],['Tata, guru!','Munde signal ide, maga!'],['Innu first gear aa?','Petrol rate nodidya?']]
  },
  hi:{
   auto:[['Bhai, meter se chaloge?','Tere liye double!'],['Arre, seedha chala!','Pehle seedhi sadak la!']],
   bus:[['Bhai, saari lane teri?','Pass dikha pehle!'],['Bus hai ya baaraat?','Naachna hai toh chadh!']],
   suv:[['Abe, horn pe baitha hai?','EMI isi ki bhar raha hoon!'],['Road tere baap ki hai?','Nahi, rent pe li hai!']],
   bike:[['Bhai, gap kidhar tha?','Abhi banaya!'],['Rocket hai kya?','Tera order late hai!']],
   car:[['Indicator Diwali pe jalega?','Tu patakhe la!'],['Bhai, so gaya kya?','Tera wait kar raha tha!'],['Abe, chal na!','Dhakka de na!'],['Gaadi hai ya bailgaadi?','Phir bhi tu peeche tha!']],
   incoming:[['Bhai, picnic pe hai?','Tu jaa, signal pe mil!'],['Gaadi dhakka maang rahi?','Tu utar, laga de!'],['Race karega, hero?','Pehle EMI bhar le!']]
  },
  ta:{
   auto:[['Anna, meter poduveengala?','Unakku double, pa!'],['Anna, konjam vazhi!','Extra ambadhu kudu!']],
   bus:[['Anna, ella lane-um ungalukka?','Ticket eduthiya, thambi?'],['Bus ah, train ah?','Pinnaadi innum rendu irukku!']],
   suv:[['Dei, horn mela ukkaandhiya?','Summa sound check, machi!'],['Road unga appa veeda?','Illa, vaadagai veedu!']],
   bike:[['Dei, enga da gap irukku?','Enakku idhuve podhum!'],['Enna machi, rocket ah?','Un dosa aaridum da!']],
   car:[['Indicator enna, alagukka?','Surprise da, machi!'],['Enna machi, thookkama?','Unakkaaga kaathirundhen!'],['Konjam vazhi vidu pa!','Nee mudhala vandiya edu!'],['Enna da, race ah?','Signal-la paakkalaam!']],
   incoming:[['Dei, inga parking ah?','Unakku vazhi vitten da!'],['Varatta, machi?','Adutha signal-la paaru!'],['Innum first gear ah?','Petrol vilai theriyuma?']]
  },
  en:{
   auto:[['Is that meter decorative?','So is your indicator!'],['Any chance of a gap?','Fifty extra, boss!']],
   bus:[['How many lanes do you need?','How many have you got?'],['Is this your private road?','Public transport, boss!']],
   suv:[['Did you marry the horn?','We just clicked.'],['Nice tank. Lost your convoy?','You were holding it up!']],
   bike:[['That gap was imaginary!','So was your indicator!'],['Who ordered a rocket?','You ordered hot dosas!']],
   car:[['Saving that blinker for Diwali?','Saving it for you!'],['Wake up, sleeping beauty!','You were in my blind spot.'],['Is that thing pedal powered?','Still made you work for it!'],['Nice parking, genius.','Thanks. Yours is next!']],
   incoming:[['Need a push, boss?','See you at the next red!'],['Did you leave the brake on?','Just admiring the view!'],['Enjoying the walking tour?','You missed your turn!']]
  }
 };
 const names={auto:'Auto',bus:'BMTC',school:'Bus',van:'Van',truck:'Truck',cab:'Cab',bike:'Bike',thar:'Thar',creta:'Creta',swiggy:'Swiggy',blinkit:'Blinkit',zepto:'Zepto',zomato:'Zomato'};
 const states=new WeakMap(),behind=new WeakSet(),ahead=new WeakSet();
 let choice,serial=0;
 function language(){
  if(choice==null){
   const saved=storage.get('banter','mix');
   choice=modes.some(([id])=>id===saved)?saved:'mix'
  }
  return choice
 }
 function set(v){
  if(!modes.some(([id])=>id===v))return;
  choice=v;storage.set('banter',v);
  if(typeof g!=='undefined'&&g){const s=state(g);s.next=null;s.live=null;hud(g)}
 }
 function state(game){
  if(!states.has(game))states.set(game,{meter:0,cool:0,decay:0,next:null,live:null,shown:null});
  return states.get(game)
 }
 function dialogue(game,t,incoming){
  const kind=t.rival?'rival':t.type;
  const label=t.rival?'AI rival':kind==='bus'&&game.route.city==='Delhi'?'Bus':names[kind]||'Driver';
  const group=incoming?'incoming':kind==='auto'?'auto':['bus','school'].includes(kind)?'bus':['thar','creta'].includes(kind)?'suv':
    ['swiggy','blinkit','zomato','zepto','bike'].includes(kind)?'bike':'car';
  const cycle=language()!=='mix'?[choice]:game.route.city==='Delhi'?['hi','en']:['kn','hi','en','ta'];
  const lang=cycle[serial%cycle.length],menu=lines[lang][group];
  const [first,second]=menu[Math.floor(serial++/cycle.length)%menu.length];
  return {label,lang,first,second,otherFirst:incoming}
 }
 function clear(game,t){
  return game.v>=16&&!game.inv&&!game.wall&&!game.pursuit&&!t.hit&&!t.ghost&&!t.hidden&&
    !(game.multi&&t.rival)&&!t.finishTime&&Math.abs(game.x-t.x)<5.6&&game.route.length-game.dist>38
 }
 function queue(game,t,incoming){
  if(language()==='off'||!clear(game,t))return;
  const s=state(game);
  if(game.time<s.cool||s.next||s.live?.until>game.time)return;
  s.next={t,incoming,at:game.time,hits:game.hits}
 }
 function pass(game,t){queue(game,t,false)}
 function observe(game,t,gap){
  if(language()==='off'||t.ghost||t.hit||game.multi&&t.rival)return;
  if(gap<=-4){
   if(t.rival&&ahead.delete(t))pass(game,t);
   behind.add(t)
  }else if(gap>=4){
   if(behind.delete(t)&&(t.rival?t.v:t.speed*3.6)>game.v)queue(game,t,true);
   if(t.rival)ahead.add(t)
  }
 }
 function canChase(game){
  return game.dist<game.route.length
 }
 // Only intentional button presses fill the meter. Automatic lines never
 // penalise clean overtakes or consume any gameplay RNG.
 function clearMeter(game){
  states.delete(game)
 }
 function reset(game){
  clearMeter(game);
  if(!game.tharRun)game.pursuit=null;
  hud(game)
 }
 function trigger(game){
  if(!game||game.wait>0||language()==='off'||game.pursuit)return;
  const s=state(game),now=game.time;
  cool(s,now);
  let target,nearest=120;
  for(const t of game.traffic||[]){
   const d=Math.abs(t.z-game.dist);
   if(!t.hit&&!t.ghost&&!t.hidden&&d<nearest){target=t;nearest=d}
  }
  const msg=dialogue(game,target||{type:'car'},false);
  s.next=null;s.live={...msg,manual:true,until:now+3.15};s.cool=now+7;
  if(canChase(game)){
   s.meter=Math.min(4,s.meter+1);s.decay=now+10;
   if(s.meter===4&&typeof pursuit!=='undefined'&&pursuit.start(game)){
    s.meter=0;s.live=null;
    if(typeof message==='function'&&game.message<=0)message('Thar chase · Dodge for 22s','hit',1.5)
   }
  }
 }
 function cool(s,now){
  while(s.meter&&now>=s.decay){s.meter--;s.decay+=4}
 }
 function step(game,blocked){
  const s=state(game),now=game.time;
  cool(s,now);
  if(!canChase(game))s.meter=0;
  if(language()==='off'||game.pursuit||(!s.live?.manual&&game.streetUsers?.some(u=>u.elapsed>0))){
   s.next=s.live=null;return null
  }
  if(s.live&&(s.live.until<=now||(!s.live.manual&&(game.inv||game.wall))))s.live=null;
  if(s.next){
   const {t,incoming,at,hits}=s.next;
   if(now-at>1.3||game.hits!==hits||!clear(game,t))s.next=null;
   else if(!blocked){
    s.live={...dialogue(game,t,incoming),until:now+3.15};s.cool=now+7.5;s.next=null;
    return s.live
   }
  }
  return null
 }
 function settings(preview=false){
  return (preview?'':'<div class="region">Driver banter</div>')+'<div class="talkModes">'+presets('banter',modes,language())+'</div>'+
    '<p class="note">Tap Slang or press B four times to trigger a 22-second Thar chase. Brake or change lanes to dodge. Tap Reset or press X to end a chase. Damage stays until your next drive. In the timed challenge, X exits the run. Only you see the banter and the Thar.</p>'+(typeof mode!=='undefined'&&mode==='home'&&!preview?btn('sampleBanter','Try the Thar challenge'):'')
 }
 function sample(){
  const text=language()==='off'?null:dialogue({route:{city:'Bengaluru'}},{type:'thar'},false);
  return text?'<div class="talkSample"><p><b>You</b>'+text.first+'</p><p><b>Thar</b>'+text.second+'</p></div>':'<p>Driver banter and the Slang button are off.</p>'
 }
 function open(){
  panel='banter';
  sheet('Driver banter',settings(true)+sample()+(choice==='off'?'':btn('sampleBanter','Next exchange'))+
    '<div class="region">Thar challenge · Airport Road</div><p class="note">Start with a full meter. Cover 400 m in 22 seconds without a Thar hit.</p>'+
    btn('tharRun',icon('flag')+'Dodge the Thar',true)+btn('banterDrive','Set up free drive'))
 }
 function hud(game){
  const button=$('#slang'),box=$('#driverTalk');
  if(!box||!button)return;
  const s=state(game),p=game.pursuit;
  const cue=$('#warnings > span:not([hidden])');
  const blocked=(!!cue&&!s.live?.manual)||(game.message>0&&!game.awaitThrottle)||game.wait>0;
  step(game,blocked);
  const enabled=language()!=='off',available=canChase(game);
  const status=p?'chase':available?'meter':'talk';
  const key=[status,enabled,s.meter,p?Math.ceil(p.left):0,game.wait>0].join('/');
  if(s.draw!==key){
   s.draw=key;
   const resetButton=$('#resetSlang');
   if(resetButton){
    resetButton.hidden=!p&&!(s.meter&&enabled);
    resetButton.textContent=game.tharRun?'Exit':'Reset';
    resetButton.setAttribute('aria-label',game.tharRun?'Exit Thar challenge':'Reset Slang');
    resetButton.title=game.tharRun?'Exit Thar challenge (X)':p?'End Thar chase (X)':'Reset Slang (X)'
   }
   button.hidden=!enabled&&!p;button.disabled=!!p||game.wait>0;
   button.dataset.phase=status;button.dataset.level=String(p?4:s.meter);
   $('#slangWord').textContent=p?'Thar '+Math.ceil(p.left)+'s':'Slang';
   $('#slangBars').hidden=!available&&!p;
   button.setAttribute('aria-label',p?'Thar chase · '+Math.ceil(p.left)+' seconds':'Slang'+(available?' · '+s.meter+' of 4'+(s.meter===3?' · Next tap starts a Thar chase':''):''))
  }
  const msg=s.live;
  if(!enabled||!msg||blocked){
   if(!box.hidden)box.hidden=true;
   return
  }
  box.classList.toggle('belowCue',!!cue);
  if(s.shown!==msg||box.hidden){
   s.shown=msg;box.hidden=false;
   $('#speakerOne').textContent=msg.otherFirst?msg.label:'You';
   $('#speakerTwo').textContent=msg.otherFirst?'You':msg.label;
   $('#lineOne').textContent=msg.first;$('#lineTwo').textContent=msg.second;
   box.classList.toggle('otherFirst',msg.otherFirst)
  }
 }
 return {reset,clearMeter,set,pass,observe,step,trigger,settings,hud,open,state}
})();
