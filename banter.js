'use strict';
// Scripted exchanges only. No network, driver names, microphones or chat.
const driverTalk=(()=>{
 const modes=[['mix','Mix'],['kn','Kannada'],['hi','Hinglish'],['bn','Bangla'],['en','English'],['ta','Tamil'],['off','Off']];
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
  bn:{
   auto:[['দাদা, মিটারে যাবেন?','না দাদা, ডবল লাগবে!'],['একটু সাইড দিন না!','আগে ভাড়া বলুন!']],
   bus:[['দাদা, পুরো রাস্তাটা কি আপনার?','টিকিটটা দেখান!'],['বাস না লোকাল ট্রেন?','পিছনে আরও দুটো আসছে!']],
   suv:[['কি দাদা, হর্নটা কি গিফট পেয়েছেন?','ফ্রি ছিল, তাই বাজাচ্ছি!'],['রাস্তাটা কেনা নাকি?','না, ভাড়া নিয়েছি!']],
   bike:[['ও দাদা, গ্যাপটা কোথায়?','এই তো বানিয়ে নিলাম!'],['রকেট নাকি?','তোমার খাবার ঠান্ডা হয়ে যাবে!']],
   car:[['ইন্ডিকেটরটা পুজোয় জ্বালাবেন?','সারপ্রাইজ, দাদা!'],['কি রে, ঘুমিয়ে পড়ছিস?','তোর জন্যই দাঁড়িয়ে আছি!'],['দাদা, একটু সাইড দিন!','কাল বেরোলেই হতো!'],['রেস করবি নাকি?','সিগন্যালে দেখা হবে!']],
   incoming:[['ও দাদা, পিকনিক করছেন নাকি?','সিগন্যালে দেখা হবে!'],['গাড়িটা ঠেলা লাগবে?','তুমি নেমে ঠেলো!'],['কি রে, এখনও ফার্স্ট গিয়ার?','পেট্রোলের দাম দেখেছিস?']]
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
 // Place-specific replies are deliberately short enough for a passing car.
 const local={
  Bengaluru:{
   kn:{
    incoming:[['En guru, slow motion aa?','Ninna reel ge, maga!'],['Maga, catch maadu!','Signal alli sigtiya!']],
    bike:[['Maga, parcel yaarige?','Nim manege, guru!'],['Ee gap alli bike aa?','Swalpa adjust maadi!']],
    suv:[['Guru, horn saaku!','Sari, concert mugithu!']],
    cab:[['Anna, OTP helbekaa?','Modlu location kalisi!']],
    bus:[['Anna, Silk Board ge?','Traffic bittre hogona!'],['Guru, swalpa side!','Next stop alli, maga!']],
    auto:[['Indiranagar ge barthira?','Return khaali, guru!'],['Meter haaki, anna!','Meter ge break, saar!']],
    car:[['Silk Board daatbitra?','Innu alle iddini!']]
   },
   ta:{bike:[['Gap enga, machi?','Oru cycle alavu podhum!']],car:[['Machi, signal maariyacha?','Rendu birthday aachu!']]},
   hi:{auto:[['Bhaiya, meter chalega?','Meter bhi WFH pe hai!']],car:[['Office kitna door hai?','Bas teen stand-up aur!']]},
   en:{incoming:[['Late for stand-up?','I joined at the last red!']],bike:[['Ten-minute delivery?','I live at the signal.']],bus:[['Does this go to Silk Board?','Eventually.']],auto:[['Straight to Koramangala?','Via three shortcuts, boss!']]}
  },
  Kolkata:{
   bn:{
    incoming:[['কী রে, আড্ডা দিচ্ছিস?','তোকে নিয়েই তো!'],['চললাম দাদা!','পরের মোড়ে চা হবে!']],
    bike:[['কী রে, এত তাড়া?','রোলটা ঠান্ডা হবে যে!']],
    suv:[['দাদা, হর্ন না ঢাক?','পুজোর রিহার্সাল!']],
    cab:[['দাদা, হাওড়া যাবেন?','ব্রিজ পেরোলেই তো!'],['মিটারে যাবেন তো?','আগে জ্যামটা কাটুক!'],['দাদা, সল্টলেক যাবেন?','কোন ব্লক বলুন!']],
    bus:[['দাদা, নামব কোথায়?','ধর্মতলায় নামিয়ে দেব!'],['বাসটা একটু থামবে?','আস্তে, লেডিস নামবে!']],
    auto:[['করুণাময়ী যাবেন?','আর একজন হলেই ছাড়ব!']],
    car:[['পুজোর ভিড় নাকি?','এ তো রোজকার জ্যাম!']]
   },
   hi:{cab:[['Dada, Park Street?','Pehle ek cha ho jaaye!']]},
   en:{incoming:[['Still waiting, dada?','For the tea to cool!']],cab:[['Howrah before my train?','Depends on the bridge!']],bus:[['Room for one more?','Move inside, dada!']]}
  },
  Delhi:{
   hi:{
    incoming:[['Kya scene hai, bhai?','Teri entry late thi!'],['Oye, paidal aa ja!','Parking tu dhoondh lena!']],
    bike:[['Bhai, itni jaldi?','Chole garam hain yaar!']],
    cab:[['Bhaiya, AC chalega?','Gaadi chalne de pehle!']],
    bus:[['Bhai, AIIMS kab aayega?','Pehle jam toh khulega!'],['DTC hai ya express?','Ticket toh le, boss!']],
    auto:[['Bhaiya, Munirka chaloge?','U-turn ka extra lagega!']],
    car:[['Ring Road pe race?','Ashram pe milte hain!'],['Flyover se chalein?','Neeche bhi jam hai!']],
    suv:[['Bhai, dikh raha hai!','High beam band karun?']]
   },
   en:{incoming:[['Got a shortcut, boss?','Yes. The Metro.']],bus:[['Does this stop at AIIMS?','At every red on the way!']],car:[['Another flyover?','Welcome to Ring Road!']]}
  }
 };
 // A local passenger comments on the current stretch, never a real player.
 // Index by the last stop passed so reversed and partial routes work too.
 const corners={
  Bengaluru:{
   'Cooke Town':[['Thom’s alli en beku, maga?','Egg puff. Eradu!'],['Cooke Town alli yen scene?','Bakery munde queue, guru!']],
   'Frazer Town':[['Maga, biryani smell!','Window muchbeda!']],
   'Ulsoor Lake':[['Guru, lake yavdu?','Idu pothole, maga!']],
   'Indiranagar':[['100 Feet Road, maga!','Parking ge 2 feet illa!']],
   'Ejipura':[['Flyover ready aa, guru?','Nanna retirement ge!']],
   'Sony World':[['Sony World ge bandya?','Signal nanna bidtilla!']],
   'BTM Layout':[['Tavarekere PG rent eshtu?','Deposit keli nodu, maga!']],
   'Silk Board':[['Silk Board daatbitvi?','Screenshot togondya?']],
   'Ragigudda':[['Mele Metro, kelage naavu!','Race beda guru, adu gellutte!']],
   'Hebbal':[['Hebbal alli free aa?','Lake maatra, maga!']],
   'Manyata Tech Park':[['Office ge bandya, guru?','Gate inda innu ondu km!']],
   'Marathahalli':[['Stand-up mugitha, maga?','Bridge mugililla!']],
   'KR Puram':[['Train sigutta, guru?','Window inda nodu!']],
   'Tin Factory':[['Bridge alli photo aa?','Traffic camera ide, guru!']],
   'Bidadi':[['Ondu tatte idli?','Ondu yaarige saaku!']],
   'Maddur':[['Vade thagolona, maga?','Parcel eradu, guru!']]
  },
  Kolkata:{
   'Howrah Station':[['দাদা, ট্রেনটা পাব তো?','ফেরারটা পেয়ে যাবেন!']],
   'Howrah Bridge':[['ওই যে গঙ্গা!','আর এদিকে গাড়ির ঢল!']],
   'Burrabazar':[['দাদা, ফাঁক আছে?','পাইকারি নেবেন নাকি?']],
   'Allen Kitchen':[['কী রে, চিংড়ির কাটলেট?','একটা তোর, দুটো আমার!']],
   'Shobhabazar':[['এক ভাঁড় চা হবে?','আড্ডাটা কে দেবে?']],
   'Gariahat':[['দাদা, একটু কম হবে?','ভাড়া না হর্ন?']],
   'Salt Lake Sector V':[['আজও অফিস, ভাই?','লগ আউট করতেই এসেছি!']],
   'Ultadanga':[['ভিআইপি রোড তো?','জ্যামটাও ভিআইপি!']],
   'Karunamoyee':[['সেক্টর ফাইভ যাবেন?','আর একজন হলেই ছাড়ব!']]
  },
  Delhi:{
   'Dhaula Kuan':[['Bhai, kaunsa flyover?','Jo miss ho gaya!']],
   'Munirka':[['Munirka mein parking?','Bhai, sapne free hain!']],
   'AIIMS':[['Bhai, Dilli ka haal?','Pulse theek, traffic slow.']],
   'Moolchand':[['Paranthe ka kya scene?','Makhan double, bhai!']],
   'Lajpat Nagar':[['Bhai, final kitna?','Meter pe bhi bargaining?']],
   'Ashram':[['Ashram tak kitna time?','Ek podcast aur, bhai!']],
   'Nehru Place':[['Bhai, laptop slow hai!','Road pe bhi virus hai kya?']],
   'Chirag Dilli':[['Bhai, shortcut bata!','Metro ka gate le le!']]
  }
 };
 const rain={
  kn:[['En maga, male shuru!','Bajji elli sigutte?'],['Wiper nodu, guru!','Sakkath dance, maga!']],
  hi:[['Bhai, naav laaya hai?','EMI toh car ki hai!'],['Baarish ka kya plan hai?','Chai, pakode aur jam!']],
  bn:[['দাদা, ছাতা এনেছেন?','গাড়ির মাথায় ধরব?'],['ঝমঝম বৃষ্টি, ভাই!','খিচুড়ি আর ডিমভাজা!']],
  en:[['Did we pack an umbrella?','For the car?'],['Those wipers have rhythm.','Better than my playlist!']],
  ta:[['Machi, mazhai da!','Bajji saapdalaama?'],['Boat eduthuttu vandhiya?','Car EMI mudiyattum!']]
 };
 const victory={
  kn:[['Sakkath control, guru!','Coffee nindu, maga!']],
  hi:[['Kya control hai, bhai!','Ab chai teri taraf se!']],
  bn:[['কী চালালি রে ভাই!','এবার চা তোর তরফে!']],
  en:[['Clean through the rain!','Tea’s on you, then.']],
  ta:[['Semma control, machi!','Tea un selavu da!']]
 };
 const horns={
  kn:['Horn beda, guru!','Swalpa shaanti, maga!','Concert aa, boss?','Signal kivi kelalla!','Saaku, pressure cooker!'],
  hi:['Bhai, bas kar!','Horn se udega kya?','Baraat kidhar hai?','DJ wale bhaiya, bas!','Jam hai, jagran nahi!'],
  bn:['কী দাদা, ঢাক বাজাচ্ছেন?','হর্নে জ্যাম গলবে?','বাসনটা নামান দাদা!','উফ্‌, কানের দফারফা!'],
  en:['Horn on a subscription?','Save it for the wedding!','Red lights can’t hear!','Still stuck, boss!'],
  ta:['Podhum, machi!','Kalyana band ah?','Horn adicha parakkuma?','Kaadhu valikkudhu da!']
 };
 const native={Bengaluru:'kn',Kolkata:'bn',Delhi:'hi'};
 // Only script text rotates. No random draws or changes to the saved drive.
 const turns=new Map();
 function pick(key,menu){
  const i=turns.get(key)||0;
  turns.set(key,(i+1)%menu.length);
  return menu[i%menu.length]
 }
 function hornReply(game){
  if(language()==='off')return '';
  const lang=choice==='mix'?native[game.route.city]||'en':choice;
  return pick('horn/'+lang,horns[lang])
 }
 function corner(game,lang){
  const route=game.route,stop=route.stops?.[game.checkpoint??0];
  if(lang!==native[route.city])return;
  const menu=corners[route.city]?.[stop];
  const s=state(game);
  if(!menu||s.lastStop===stop)return;
  s.lastStop=stop;
  return pick('stop/'+stop,menu)
 }
 const names={auto:'Auto',bus:'BMTC',school:'Bus',van:'Van',truck:'Truck',cab:'Cab',bike:'Bike',thar:'Thar',creta:'Creta',swiggy:'Swiggy',blinkit:'Blinkit',zepto:'Zepto',zomato:'Zomato'};
 const states=new WeakMap(),behind=new WeakSet(),ahead=new WeakSet();
 let choice;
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
  if(!states.has(game))states.set(game,{meter:0,cool:0,decay:0,next:null,live:null,shown:null,serial:0});
  return states.get(game)
 }
 function dialogue(game,t,incoming){
  const kind=t.rival?'rival':t.type;
  const city=game.route.city;
  const label=t.rival?'AI rival':kind==='bus'&&city==='Kolkata'?'City bus':kind==='bus'&&city==='Delhi'?'DTC':kind==='cab'&&city==='Kolkata'?'Taxi':names[kind]||'Driver';
  const group=incoming?'incoming':kind==='auto'?'auto':['bus','school'].includes(kind)?'bus':['thar','creta'].includes(kind)?'suv':
    ['swiggy','blinkit','zomato','zepto','bike'].includes(kind)?'bike':'car';
  const s=state(game);
  const cycle=city==='Kolkata'?['bn','bn','hi','en']:city==='Delhi'?['hi','hi','en']:['kn','kn','hi','en','ta'];
  const lang=language()==='mix'?cycle[s.serial++%cycle.length]:choice;
  const speaker=kind==='cab'&&!incoming?'cab':group;
  const extra=local[city]?.[lang]?.[speaker];
  const menu=extra?extra.concat(lines[lang][group]):lines[lang][group];
  // Passing drivers speak first. Keep their retort distinct from your taunt.
  const here=!incoming&&corner(game,lang);
  const [first,second]=here||pick([city,lang,speaker].join('/'),menu);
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
   s.meter=Math.min(4,s.meter+1);s.decay=now+12;
   if(s.meter===4&&typeof pursuit!=='undefined'&&pursuit.start(game)){
    s.meter=0;s.live=null;
    if(typeof message==='function'&&game.message<=0)message('Thar chase · Dodge for 22s','hit',1.5)
   }
  }
 }
 function cool(s,now){
  if(s.meter&&now>=s.decay){s.meter=0;s.live=null;s.next=null;}
 }
 // Limit the passenger to a short opening and one Rain Line celebration.
 // Leave room for game cues and real passes. Never queue a stale reaction.
 const opened=new WeakSet(),won=new WeakSet();
 function passenger(game,s,now){
  if(!(game.daily?.monsoon||game.daily?.quick)||game.multi||game.mission||
    game.inv||game.wall||game.wait>0||game.v<16||game.route.length-game.dist<80)return;
  const complete=game.rainLine?.points===600;
  if(complete?won.has(game)||now-s.winAt>6:opened.has(game)||now<1.8||now>6)return;
  const city=game.route.city,lang=language()==='mix'?native[city]||'en':choice;
  const here=!complete&&corner(game,lang);
  if(!here&&!complete&&!game.daily.monsoon){opened.add(game);return}
  const [first,second]=here||pick((complete?'win/':'wet/')+lang,(complete?victory:rain)[lang]);
  opened.add(game);
  if(complete)won.add(game);
  s.live={label:'Rider',lang,first,second,otherFirst:true,until:now+3.15};
  s.cool=now+7.5;
  return s.live
 }
 function step(game,blocked){
  const s=state(game),now=game.time;
  cool(s,now);
  if(!canChase(game))s.meter=0;
  if(game.rainLine?.points===600)s.winAt??=now;
  if(language()==='off'||game.pursuit||(!s.live?.manual&&game.streetUsers?.some(u=>u.elapsed>0))){
   s.next=s.live=null;return null
  }
  if(s.live&&(s.live.until<=now||(!s.live.manual&&(game.inv||game.wall))))s.live=null;
  // Keep story captions out of the way of the next checkpoint, horn
  // exchanges and road warnings. They do not consume dialogue rotation.
  if(s.live?.broadcast)return null;
  const m=game.mission;
  if(m?.special&&!blocked&&!s.live&&!game.inv&&!game.wall&&now>1.5){
   const progress=game.dist/game.route.length,z=game.arrival?.zone;
   const greeting=!s.greeted&&progress<.2;
   const bulletin=!s.tuned&&progress>=.30&&progress<=.72;
   if((greeting||bulletin)&&(!z||z.start-game.dist>260)){
    const local=greeting&&(language()==='mix'||language()===m.language);
    s.live={broadcast:true,otherFirst:true,label:greeting?'Rider':'Rush FM',
     first:bulletin?m.news:local?m.radio:m.translation,
     second:local?m.translation:bulletin?m.reply:m.brief,
     caption:local?'English':greeting?'Goal':'You',until:now+4};
    s.next=null;s.cool=now+8;
    if(greeting)s.greeted=true;
    else{
     s.tuned=true;
     if(typeof rushRadio!=='undefined')rushRadio.duck?.(1.3);
     if(typeof sound!=='undefined')sound.tick?.(725,.16,'triangle',.14,968)
    }
    return s.live
   }
  }
  if(s.next){
   const {t,incoming,at,hits}=s.next;
   if(now-at>1.3||game.hits!==hits||!clear(game,t))s.next=null;
   else if(!blocked){
    s.live={...dialogue(game,t,incoming),until:now+3.15};s.cool=now+7.5;s.next=null;
    return s.live
   }
  }
  if(!blocked&&!s.live&&!s.next&&now>=s.cool)return passenger(game,s,now)||null;
  return null
 }
 function settings(preview=false){
  return (preview?'':'<div class="region">Driver banter</div>')+'<div class="talkModes">'+presets('banter',modes,language())+'</div>'+
    '<p class="note">Mix starts in the local language. Tap Slang or press B four times to trigger a 22-second Thar chase. Brake or change lanes to dodge. The meter resets after 12 seconds without Slang. Tap Reset or press X to end a chase. Damage stays until your next drive. In the timed challenge, X exits the run. Only you see the banter and the Thar.</p>'+(typeof mode!=='undefined'&&mode==='home'&&!preview?btn('sampleBanter','Try the Thar challenge'):'')
 }
 const previewCar={route:{}};
 function sample(){
  const city=typeof routes!=='undefined'&&typeof ri!=='undefined'?routes[ri]?.city:'Bengaluru';
  previewCar.route=typeof routes!=='undefined'&&typeof ri!=='undefined'&&routes[ri]||{city};
  const text=language()==='off'?null:dialogue(previewCar,{type:city==='Kolkata'?'cab':'bus'},false);
  return text?'<div class="talkSample"><p><b>You</b>'+text.first+'</p><p><b>'+text.label+'</b>'+text.second+'</p></div>':'<p>Driver banter and the Slang button are off.</p>'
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
   $('#speakerTwo').textContent=msg.caption||(msg.otherFirst?'You':msg.label);
   $('#lineOne').textContent=msg.first;$('#lineTwo').textContent=msg.second;
   box.classList.toggle('otherFirst',msg.otherFirst)
  }
 }
 return {reset,clearMeter,set,pass,observe,step,trigger,settings,hud,open,state,hornReply}
})();
