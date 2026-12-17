'use strict';
// Joining consents to sharing subsequent City Cup results with the active
// league only. Neither existing bests nor private ghost recordings are sent.
const officeLeague=(()=>{
 const key='officeLeague1',cities=['Bengaluru','Kolkata','Delhi'];
 const endpoint=(location.hostname==='rajarshichakraborti.github.io'?'https://ring-rush-india.raj-chakraborti.chatgpt.site':'')+'/api/leagues';
 const hex=v=>typeof v==='string'&&/^[0-9a-f]{32}$/.test(v);
 const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const stamp=w=>new Date(Date.UTC(2026,11,14)+w*604800000).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
 const time=cs=>raceTime(cs/100+.00001);
 const validated=d=>{
   if(!d||!hex(d.invite)||!hex(d.token))return null;
   const pending=Array.isArray(d.pending)?d.pending.slice(0,3).filter(s=>s&&Number.isInteger(s.week)&&[0,1,2].includes(s.stage)&&Number.isSafeInteger(s.cs)&&s.cs>0).map(({stage,week,metres,cs,hits,reds})=>({stage,week,metres,cs,hits,reds})):[];
   return {...d,pending}
 };
 const read=()=>validated(storage.get(key,null));
 // Only the active membership is used by finish()/flush(). Inactive groups
 // retain their own unsent scores, never those of another membership.
 const groupKey='officeLeagueGroups1';
 function groups(){
   const active=read(),saved=storage.get(groupKey,[]);
   const list=Array.isArray(saved)?saved.map(validated).filter(Boolean):[];
   return list.filter((m,i)=>m.invite!==active?.invite&&list.findIndex(g=>g.invite===m.invite)===i).slice(0,5)
 }
 function shortcuts(){
   const list=groups();
   if(!list.length)return '';
   return '<div class="leagueGroups"><b>My groups</b>'+list.map((g,i)=>btn('lgUse'+i,esc(g.title)+' · '+esc(g.name))).join('')+
     '<p>Switch to share future City Cup times with that group only. Each group keeps its own standings.</p></div>'
 }
 function switchGroup(next){
   if(busy)return;
   const m=read(),saved=groups();
   if(m){
     if(!next&&saved.length>=4)return status('Five groups saved. Leave one to add a new group.');
     storage.set(groupKey,[m,...saved]);
     const copy=storage.get(groupKey,null);
     if(!Array.isArray(copy)||copy[0]?.token!==m.token)return status('Allow browser storage before switching groups.');
   }
   storage.set(key,next);
   if((read()?.token||null)!==(next?.token||null))return status('Could not switch groups. Check browser storage.');
   if(next)storage.set(groupKey,groups());
   draft=null;lastMessage='';
   if(next){invite='';clearLink();board(next)}
   else{if(invite===m?.invite)invite='';landing(!!invite)}
 }
 let epoch=0,poll=null,invite='',draft=null,busy=false,lastMessage='',flushing=false;
 function status(text){const node=$('#leagueStatus');if(node)node.textContent=text}
 function stop(){clearTimeout(poll);epoch++;busy=false}
 function clearLink(){
   const q=new URL(location.href).searchParams;
   if(q.has('league')||q.get('play')==='league')history.replaceState(null,'',location.pathname)
 }
 function close(){stop();clearLink();invite='';draft=null;dismiss();welcome.show(true)}
 async function call(op,member,extra={}){
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8500);
   try{
     const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,invite:member.invite,token:member.token,...extra}),cache:'no-store',credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'no-referrer',keepalive:op==='score'||op==='warScore',signal:ctl.signal});
     const body=await res.json();
     if(!res.ok)throw Object.assign(Error(body.error||'Please try again shortly.'),{status:res.status});
     return body
   }finally{clearTimeout(timer)}
 }
 const error=e=>e.status?e.message:'Connection interrupted. Try again when online.';
 // Most cities finished first, then lowest combined time. Equal totals share rank.
 function ranked(d,w){
   const rows=d.members.map(p=>{
     const scores=p.weeks[w]||[0,0,0];
     return {...p,scores,count:scores.filter(Boolean).length,total:scores.reduce((a,b)=>a+b,0)}
   }).sort((a,b)=>b.count-a.count||a.total-b.total||a.seat-b.seat);
   rows.forEach((r,i)=>{const prev=rows[i-1];r.rank=prev&&r.total===prev.total&&r.count===prev.count?prev.rank:i+1});
   return rows
 }
 // Seasons use the persisted weekly bests. Replaying or resending a
 // stage cannot inflate points and a tie always earns the same bonus.
 function season(d,first){
   const roster=new Map(d.members.map(m=>[m.seat,{seat:m.seat,name:m.name,points:0,cities:0}]));
   for(let w=first;w<first+4&&w<=d.week;w++){
     for(const r of ranked(d,w)){
       const p=roster.get(r.seat),bonus=r.count===3?Math.max(0,4-r.rank):0;
       p.points+=r.count+bonus;p.cities+=r.count
     }
   }
   const rows=[...roster.values()].sort((a,b)=>b.points-a.points||a.seat-b.seat);
   rows.forEach((r,i)=>r.rank=rows[i-1]?.points===r.points?rows[i-1].rank:i+1);
   return rows
 }
 function seasonBoard(d){
   const first=Math.floor(d.week/4)*4,rows=season(d,first),me=rows.find(p=>p.seat===d.me);
   const target=rows.length*12,count=rows.reduce((n,p)=>n+p.cities,0);
   const prev=season(d,first-4).filter(p=>p.points&&p.rank===1);
   return '<div class="lgSeason"><div class="lgPair"><b>Week '+(d.week-first+1)+' of 4 · '+stamp(first)+' – '+stamp(first+27/7)+'</b><span>'+me.points+' pts · You</span></div>'+
     '<progress max="'+target+'" value="'+count+'" aria-label="Crew stage finishes"></progress>'+
     '<span>'+count+' / '+target+' crew stages · Weeks start Monday, 00:00 IST</span></div>'+
     '<p>Earn 1 point per city each week. Finish all three to earn 3, 2 or 1 bonus points for first, second or third. Ties share points.</p>'+
     rows.map(p=>'<div class="lgPair"><span>'+(p.points?'#'+p.rank:'–')+'</span><b>'+esc(p.name)+(p.seat===d.me?' · You':'')+'</b><span>'+p.cities+'/12 stages</span><strong>'+p.points+' pts</strong></div>').join('')+
     (prev.length?'<p>Last season · '+prev.map(p=>esc(p.name)).join(' &amp; ')+' · '+prev[0].points+' pts</p>':'')
 }
 // Fixed seeds distribute byes evenly. A pending matchup stays empty
 // until one of its drivers has a time. Never let an empty slot win.
 function bracket(d,cup){
   const roster=new Map(ranked(d,cup.week).map(p=>[p.seat,p]));
   let seeds=[0,1];
   while(seeds.length<cup.seats.length)seeds=seeds.flatMap(i=>[i,seeds.length*2-i-1]);
   let drivers=seeds.map(i=>roster.get(cup.seats[i]));
   const rounds=[];
   while(drivers.length>1){
     const n=drivers.length,stage=n===16?-1:(cup.final+4-Math.log2(n))%3;
     const cs=p=>!p?0:stage===-1?p.count===3?p.total:0:p.scores[stage];
     const matches=[],next=[];
     for(let j=0;j<n;j+=2){
       const a=drivers[j],b=drivers[j+1],ta=cs(a),tb=cs(b);
       const win=ta&&(!tb||ta<tb||ta===tb&&a.seat<b.seat)?a:tb?b:null;
       matches.push({a,b,ta,tb,win});next.push(win)
     }
     rounds.push({stage,title:({16:'Last 16',8:'Quarter-finals',4:'Semi-finals',2:'Final'})[n],matches});
     drivers=next
   }
   return {rounds,winner:drivers[0]}
 }
 function tournament(d){
   const current=d.cups?.find(c=>c.week===d.week),last=d.cups?.find(c=>c.week===d.week-1);
   const winner=last&&bracket(d,last).winner;
   const archive=winner?'<p>Last week’s cup · '+esc(winner.name)+'</p>':'';
   if(!current)return archive+'<p>One knockout per week for 2–16 drivers. Race on your own schedule using this week’s City Cup bests.</p>'+
     (d.members.length<2?'Invite another driver to open the grid.':d.me===d.captain?
       '<p>As captain, pick a final city. Starting locks the current roster until Monday.</p><div class="crewCities">'+cities.map((c,i)=>btn('lgPlan'+i,c)).join('')+'</div>':
       '<p>'+esc(d.members.find(p=>p.seat===d.captain)?.name)+' can open the bracket.</p>');
   const {rounds,winner:front}=bracket(d,current);
   const mine=d.members.find(p=>p.seat===d.me),scores=mine.weeks[d.week]||[0,0,0];
   const next=rounds.find(r=>r.matches.some(m=>m.a?.seat===d.me||m.b?.seat===d.me)&&
     (r.stage<0?scores.some(s=>!s):!scores[r.stage]));
   const k=next?.stage===-1?scores.findIndex(s=>!s):next?.stage;
   const slot=(p,t,win)=>'<span'+(p&&p===win?' class="lgAdvance"':'')+'>'+(p?esc(p.name)+(p.seat===d.me?' · You':''):'Open')+'<b>'+(t?time(t):'—')+'</b></span>';
   return '<p>'+(front?'Provisional winner · <b>'+esc(front.name)+'</b>':'Live bracket · '+current.seats.length+' drivers')+'</p>'+
     (k!=null?btn('lgChase'+k,'Race '+cities[k],true):!current.seats.includes(d.me)?'<p>Grid locked. Join the next bracket on Monday.</p>':'')+
     '<p class="note">Post a time to advance, even with a bye. Faster bests can change any round until Monday 00:00 IST. Earlier seeds win a tie.</p>'+
     rounds.map(r=>'<div class="region">'+r.title+' · '+(r.stage<0?'Three-city total':cities[r.stage])+'</div>'+
       r.matches.map(m=>'<div class="lgMatch">'+slot(m.a,m.ta,m.win)+'<small>vs</small>'+slot(m.b,m.tb,m.win)+'</div>').join('')).join('')+archive
 }
 function planCup(k){
   const d=lastBoard;
   if(!d||busy||d.captain!==d.me||d.cups?.some(c=>c.week===d.week))return;
   $('#leagueCup').innerHTML='<p>Lock '+d.members.length+' drivers into this week’s knockout? The final will be in '+cities[k]+'. No new entries until Monday.</p>'+
      '<div class="lgButtons">'+btn('lgRefresh','Cancel')+btn('lgStart'+k,'Lock grid',true)+'</div>'
 }
 async function startCup(m,k){
   if(!lastBoard||busy)return;
   const ticket=epoch;busy=true;status('Opening tournament…');
   try{
     const d=await call('cup',m,{week:lastBoard.week,final:k,revision:lastBoard.revision});
     if(ticket!==epoch||panel!=='league')return;
     refresh(d);status('Grid locked · '+cities[k]+' final')
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function champions(d){
   const list=[];
   for(let n=1;n<=8;n++){
     const winners=ranked(d,d.week-n).filter(p=>p.count===3&&p.rank===1);
     if(winners.length)list.push('<div class="lgPair"><span>'+stamp(d.week-n)+'</span><b>'+winners.map(p=>esc(p.name)).join(' &amp; ')+'</b><span>'+time(winners[0].total)+'</span></div>')
   }
   return list.join('')||'<p>Winners appear here on Monday. Finish all three cities to qualify.</p>'
 }
 function rivals(d){
   const me=d.members.find(p=>p.seat===d.me);
   const rows=d.members.filter(p=>p!==me).map(p=>{
     let wins=0,losses=0,ties=0;
     for(let w=d.week-8;w<=d.week;w++){
       const mine=me.weeks[w],theirs=p.weeks[w];
       if(mine&&theirs)mine.forEach((v,i)=>{if(v&&theirs[i]){if(v<theirs[i])wins++;else if(v===theirs[i])ties++;else losses++}})
     }
     return '<div class="lgPair"><b>'+esc(p.name)+'</b><span>'+wins+' W · '+losses+' L · '+ties+' D</span></div>'
   });
   return rows.length?'<p>Your stage wins, losses and draws on cities both of you finished this week and in the previous eight weeks.</p>'+rows.join(''):'<p>Invite a colleague to start a rivalry.</p>'
 }
 // Suggest the next unfinished city first, then the narrowest gap to
 // another driver. Only a city index crosses into the public Cup.
 function challenge(rows,me){
   const choices=cities.map((city,i)=>{
     const my=me.scores[i],opponents=rows.filter(p=>p.seat!==me.seat&&p.scores[i]&&(!my||p.scores[i]<=my));
     if(!opponents.length)return null;
     const rival=opponents.sort((a,b)=>my?b.scores[i]-a.scores[i]:a.scores[i]-b.scores[i])[0];
     return {city,i,rival,my,target:rival.scores[i]}
   }).filter(Boolean);
   const next=choices.find(c=>!c.my)||(me.count===3&&choices.sort((a,b)=>(a.my-a.target)-(b.my-b.target))[0]);
   if(!next)return '';
   const {city,i,rival,my,target}=next;
   const gap=!my?'Time to beat':my===target?'Tied':((my-target)/100).toFixed(2)+'s behind';
   return '<button class="lgChase" data-cmd="lgChase'+i+'"><span><b>Chase '+esc(rival.name)+' · '+city+'</b><small>'+gap+' · '+time(target)+'</small></span>'+icon('next')+'</button>'
 }
 function standings(d){
   const rows=ranked(d,d.week),me=rows.find(r=>r.seat===d.me);
   const leaders=cities.map((_,i)=>Math.min(...rows.map(r=>r.scores[i]||Infinity)));
   const title=me.count?me.count===3?'#'+me.rank+' · '+time(me.total):me.count+' of 3 complete':'Set your first time';
   return '<div class="lgHero">'+icon('trophy')+'<div><small>Week of '+stamp(d.week)+' · '+rows.length+' / 16 drivers</small><b>'+title+'</b></div></div>'+
     challenge(rows,me)+'<div class="lgStanding" aria-label="Weekly standings">'+rows.map(r=>
       '<div class="lgDriver'+(r.seat===d.me?' mine':'')+'"><div><strong>'+(r.count?'#'+r.rank:'–')+'</strong><b>'+esc(r.name)+(r.seat===d.me?' · You':'')+'</b><em>'+(r.count===3?time(r.total):r.count+' / 3')+'</em></div>'+
       '<div class="lgTimes">'+r.scores.map((t,i)=>'<span'+(leaders[i]===t?' class="lgFast"':'')+'>'+cities[i]+'<b>'+(t?time(t):'—')+'</b></span>').join('')+'</div></div>').join('')+'</div>'
 }
 let lastBoard=null;
 function refresh(d){
   if(panel!=='league'||!$('#leagueScores'))return;
   if(lastBoard&&d.week===lastBoard.week&&d.revision<lastBoard.revision)return;
   lastBoard=d;
   const sig=d.week+'-'+d.revision;
   if($('#leagueScores').dataset.revision!==sig){
     $('#leagueScores').dataset.revision=sig;
     $('#leagueScores').innerHTML=standings(d);
     $('#leagueSeason').innerHTML=seasonBoard(d);
     $('#leagueCup').innerHTML=tournament(d);
     $('#leagueRivals').innerHTML=rivals(d);
     $('#leagueTitles').innerHTML=champions(d)
   }
 }
 function landing(join=false){
   stop();panel='league';
   const m=read();
   if(m)return board(m);
   sheet(join?'Join league':'Office league',
     '<div class="lgBanner"><b>Three cities. One champion.</b><span>Race your colleagues on your own schedule.</span></div>'+
     shortcuts()+
     (join?'<label class="lgField">Invite link or code<input id="leagueInvite" autocomplete="off" maxlength="512" spellcheck="false" placeholder="Paste the private link" value="'+esc(invite)+'"></label>':
       '<label class="lgField">League name<input id="leagueTitle" maxlength="28" placeholder="Friday Drivers" autocomplete="off"></label>')+
     '<label class="lgField">Your nickname<input id="leagueAlias" maxlength="18" placeholder="Driver name" autocomplete="off"></label>'+
     '<p>Anyone with the link can join. Up to 16 drivers can see your nickname and future City Cup bests. No live location or replays are shared.</p>'+
     '<p class="note">Open the same invite while signed in to recover your crew and scores on another device. Leaving deletes your league results. You can save five groups. Only one shares new times at a time.</p>'+
     '<div role="status" id="leagueStatus"></div>'+
     btn(join?'lgJoin':'lgCreate',join?'Join & share future times':'Create & share future times',true)+
     btn(join?'lgNew':'lgCode',join?'Create a league':'I have an invite'))
 }
 function parse(v){
   if(hex(v))return v;
   try{const s=new URL(v).searchParams.get('league');return hex(s)?s:''}catch{return ''}
 }
 async function enter(join){
   if(busy||read())return;
   const name=$('#leagueAlias').value.trim(),title=join?'':$('#leagueTitle').value.trim();
   const id=join?parse($('#leagueInvite').value.trim()):'';
   if(join&&!id)return status('Paste the full invitation link or code.');
   const existing=groups().find(g=>g.invite===id);
   if(existing)return switchGroup(existing);
   if(groups().length>=5)return status('Switch to a group and leave it before adding a sixth.');
   if(!name||(!join&&!title))return status('Fill in both fields to continue.');
   // A retried request reuses the same secrets in case the reply was lost.
   if(!draft||draft.id!==id)draft={id,invite:id||secret(),token:secret()};
   const check=Date.now();storage.set('leagueWriteCheck',check);
   if(storage.get('leagueWriteCheck','')!==check)return status('Allow browser storage to save your league membership.');
   const joining=draft,ticket=epoch;busy=true;status('Connecting…');
   try{
     const d=await call(join?'join':'create',joining,{name,title});
     const member={invite:joining.invite,token:joining.token,title:d.title,name:d.members.find(p=>p.seat===d.me).name,pending:[]};
     // Returning to an existing signed-in crew must never delete its scores on cancel.
     if(ticket!==epoch||panel!=='league'||read())return;
     storage.set(key,member);
     if(read()?.token!==member.token)return status('Enable browser storage and try the same invite again.');
     draft=null;invite='';clearLink();board(member,d)
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function board(m,data){
   stop();panel='league';lastBoard=null;
   const other=invite&&invite!==m.invite;
   sheet(esc(m.title),
     (other?'<p>You have an invite to another league.</p>'+btn('lgAdd','Save this group & open invite'):'')+
     '<div id="leagueScores"></div><div id="leagueStatus" role="status"></div>'+
     btn('lgRace',icon('flag')+'Race City Cup',true)+
     '<div class="lgButtons">'+btn('lgInvite',icon('linkIcon')+'Invite')+btn('lgLive','Live room')+'</div>'+
     '<input id="lgCopy" hidden readonly aria-label="League invite">'+
     '<p>Lowest three-city total wins on Monday at 00:00 IST. Green times lead each stage. Only the best run per city counts.</p>'+
     '<details><summary>Office tournament · Knockout</summary><div id="leagueCup"></div></details>'+
     '<details><summary>Crew season · Four weeks</summary><div id="leagueSeason"></div></details>'+
     '<details><summary>Switch or add a group</summary>'+shortcuts()+
       (other?'':btn('lgAdd','Save & add another group'))+'<p class="note">Adding a group pauses sharing here. You can switch back on this device.</p></details>'+
     '<details><summary>Head-to-head</summary><div id="leagueRivals"></div></details>'+
     '<details><summary>Weekly champions</summary><div id="leagueTitles"></div></details>'+
     '<p class="note">New City Cup times sync automatically. Live races are separate. Boards show this week and eight previous weeks. Times are player-reported.</p>'+
     '<div class="lgButtons">'+btn('lgRefresh','Refresh')+btn('lgLeave','Leave league')+'</div>');
   const ticket=epoch;
   async function update(first){
     if(ticket!==epoch||panel!=='league'||read()?.token!==m.token)return;
     if(!document.hidden){
       try{
         const d=first||await call('read',m);
         if(ticket!==epoch||panel!=='league')return;
         refresh(d);status(read()?.pending?.length?'Time queued · retrying…':'Live standings · refreshes every 12s');
         void flush()
       }catch(e){if(ticket===epoch)status(error(e))}
     }
     if(ticket===epoch&&panel==='league')poll=setTimeout(()=>update(),12000)
   }
   status('Loading standings…');void update(data)
 }
 function open(){
   if(mode!=='home')return;
   const m=read();
   if(m)board(m);else landing(!!invite)
 }
 function boot(params){
   invite=parse(params.get('league')||'');
   if(!invite){landing(true);status('Incomplete link. Paste the private invitation.');return}
   open()
 }
 async function share(m){
   const url=new URL(location.pathname,location.href);url.searchParams.set('league',m.invite);
   if(navigator.share)try{await navigator.share({title:'Highway Rush · Office league',text:'Race in my private City Cup league.',url:url.href});return}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url.href);status('Private link copied. Anyone with the link can join.')}
   catch{const field=$('#lgCopy');if(!field)return;field.hidden=false;field.value=url.href;field.focus();field.select();status('Copy the selected invitation link.')}
 }
 function leavePrompt(m){
   stop();
   sheet('Leave league?', '<p>Delete your nickname and all your scores from '+esc(m.title)+'? Other drivers will no longer see your entries. You’ll need an invite to rejoin.</p><div role="status" id="leagueStatus"></div>'+btn('lgRefresh','Stay in league',true)+btn('lgDelete','Leave & delete my scores'))
 }
 async function leave(m){
   if(busy)return;busy=true;const ticket=epoch;
   try{
     try{await call('leave',m)}catch(e){if(e.status!==403&&e.status!==404)throw e}
     storage.set(groupKey,groups().filter(g=>g.token!==m.token));
     if(read()?.token===m.token)storage.set(key,null);
     if(ticket!==epoch||panel!=='league')return;
     if(invite===m.invite)invite='';
     clearLink();open()
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function report(msg){
   lastMessage=msg;
   const note=$('#lgResult');if(note)note.textContent=msg
 }
 // Keep at most one best pending score per stage. A slower retry cannot
 // erase a faster result, even if the network replies arrive out of order.
 async function flush(){
   if(flushing)return;
   flushing=true;
   try{
     for(let i=0;i<6;i++){
       const m=read(),score=m?.pending?.[0];if(!score)return;
       let data;
       try{
         data=await call('score',m,score);
       }catch(e){
         if(![400,403,404,409].includes(e.status)){report('League time queued · open League to retry');return}
         report(error(e))
       }
       const latest=read();
       if(latest?.token!==m.token)return;
       latest.pending=latest.pending.filter(s=>s.week!==score.week||s.stage!==score.stage||s.cs<score.cs);
       storage.set(key,latest);
       if(data){
         const me=ranked(data,data.week).find(p=>p.seat===data.me);
         report(data.title+' · #'+me.rank+' of '+data.members.length+' · '+me.count+'/3 cities');
         refresh(data);if(panel==='league'&&!latest.pending.length)status('Live standings · refreshes every 12s')
       }
     }
   }finally{flushing=false}
 }
 // Team scores are separate from private leagues. Only a weekly city
 // choice is cached. Pending times stay in this tab and never include
 // replay data, credentials, nicknames or crew membership.
 const warKey='cityWars90',pendingWar=new Map();
 let warBoard=null,warMessage='',warSending=false;
 function warReport(text){
   warMessage=text;const el=$('#lgWarResult');if(el)el.textContent=text
 }
 async function flushWar(){
   if(warSending)return;
   warSending=true;
   try{
     for(let n=0;n<6&&pendingWar.size;n++){
       const [key,entry]=pendingWar.entries().next().value;
       if(entry.week!==cityCup.weekAt()){pendingWar.delete(key);continue}
       try{
         const {mine}=await call('warScore',{},entry);
         warReport(cities[mine.team]+' · Your City Wars score · '+mine.points+'/9 pts')
       }catch(e){
         if(![400,401,403,409].includes(e.status)){
           warReport('City Wars queued in this tab · Open standings to retry');return
         }
         warReport(error(e))
       }
       if(pendingWar.get(key)===entry)pendingWar.delete(key)
     }
   }finally{warSending=false}
 }
 function warFinish(score){
   const choice=storage.get(warKey,null);
   if(!choice||choice.week!==score.week||!cities[choice.team])return;
   const key=score.week+'-'+choice.team+'-'+score.stage,old=pendingWar.get(key);
   if(!old||score.cs<old.cs)pendingWar.set(key,{...score,team:choice.team});
   warReport('Updating City Wars…');void flushWar()
 }
 function warStandings(d){
   const rows=ago=>d.board.filter(r=>r.ago===ago).sort((a,b)=>b.points-a.points||a.team-b.team);
   const standings=rows(0),last=rows(1),mine=d.mine;
   const champs=last.filter(r=>r.points&&r.points===last[0].points);
   const selected=mine&&cities[mine.team];
   const scores=mine&&[mine.bengaluru,mine.kolkata,mine.delhi];
   let rank=1;
   return '<div class="lgBanner"><b>'+(selected?selected+' · '+mine.points+'/9 pts':'City Wars')+'</b><span>Week of '+stamp(d.week)+' · Ends Monday at 00:00 IST</span></div>'+
     '<p>Best 12 drivers per team count. Each City Cup stage awards 3 points for gold, 2 for silver or 1 for bronze. Only your fastest time counts.</p>'+
     standings.map((r,i)=>{
       if(i&&standings[i-1].points!==r.points)rank=i+1;
       return '<div class="lgDriver'+(mine?.team===r.team?' mine':'')+'"><div><strong>'+(r.points?'#'+rank:'–')+'</strong><b>'+cities[r.team]+'</b><em>'+r.points+' pts</em></div>'+
       '<progress max="108" value="'+r.points+'" aria-label="'+cities[r.team]+' score"></progress><small>'+r.scorers+'/12 scoring drivers</small></div>'
     }).join('')+
     (mine?'<p>Race for '+selected+' · Your times</p><div class="crewCities">'+cities.map((city,i)=>btn('lgWarRace'+i,city+'<br>'+(scores[i]?time(scores[i]):'Race'))).join('')+'</div>':
       '<p>Pick a team for the week. Your new City Cup times will contribute to its total. Open this board first if you switch devices.</p><div class="crewCities">'+cities.map((city,i)=>btn('lgWarPick'+i,city)).join('')+'</div>')+
     '<p class="note">Team totals are public to drivers. Only you see your times. Results are player-reported.</p>'+
     (champs.length?'<p>Last week · '+champs.map(c=>cities[c.team]).join(' &amp; ')+' · '+champs[0].points+' pts</p>':'')
 }
 async function warOpen(team){
   if(typeof team==='number'&&(busy||!warBoard||warBoard.mine))return;
   stop();panel='league';busy=true;const ticket=epoch;
   sheet('City Wars','<div id="lgWars"></div><p id="leagueStatus" role="status">Loading teams…</p>'+
     '<div class="lgButtons">'+btn('lgWars','Refresh')+btn('lgWarBack','Racing crew')+'</div>');
   try{
     if(pendingWar.size)await flushWar();
     if(ticket!==epoch||panel!=='league')return;
     const join=typeof team==='number';
     const d=join?await call('warJoin',{},{team,week:warBoard.week}):await call('war',{});
     if(ticket!==epoch||panel!=='league')return;
     warBoard=d;
     storage.set(warKey,d.mine?{week:d.week,team:d.mine.team}:null);
     $('#lgWars').innerHTML=warStandings(d);
     status(pendingWar.size?'Scores queued in this tab. Refresh when online.':d.mine&&storage.get(warKey,null)?.team!==d.mine.team?'Allow browser storage to share your times.':'')
   }catch(e){if(ticket===epoch)status(error(e))}
   finally{if(ticket===epoch)busy=false}
 }
 function finish(run){
   lastMessage='';warMessage='';
   const d=run.daily,m=read();
   if(!d?.cup||d.week!==cityCup.weekAt()||(!m&&!storage.get(warKey,null)))return;
   const encoded=ghostTape.encode(run),tape=ghostTape.decode(encoded,run.route.length);
   const cs=Math.round(100*(tape?.total??(run.time+run.hits*3+run.reds*5)));
   const score={stage:d.k,week:d.week,metres:run.route.length,cs,hits:run.hits,reds:run.reds};
   warFinish(score);
   if(!m)return;
   const pending=m.pending;
   const same=pending.find(s=>s.week===score.week&&s.stage===score.stage);
   m.pending=pending.filter(s=>s.week===score.week&&s.stage!==score.stage);
   m.pending.push(same&&same.cs<cs?same:score);storage.set(key,m);
   report('Updating league…');void flush()
 }
 function result(){
   return (warMessage?'<button class="lgResult" data-cmd="lgWars">'+icon('flag')+'<b id="lgWarResult">'+esc(warMessage)+'</b>'+icon('next')+'</button>':'')+
     (lastMessage?'<button class="lgResult" data-cmd="lgStandings">'+icon('trophy')+'<b id="lgResult">'+esc(lastMessage)+'</b>'+icon('next')+'</button>':'')
 }
 function action(cmd){
   if(cmd==='lgWars'&&(mode==='home'||panel==='cupResult')){
     if(panel==='cupResult')quit();
     void warOpen();return true
   }
   if(cmd==='league'){open();return true}
   if(cmd==='lgStandings'&&panel==='cupResult'){quit();open();return true}
   if(panel!=='league')return false;
   const m=read();
   if(cmd==='close')close();
   else if(cmd==='lgWarBack'){stop();dismiss();crew59.open()}
   else if(/^lgWarPick[0-2]$/.test(cmd)&&warBoard&&!warBoard.mine){
     const k=+cmd.at(-1);
     $('#lgWars').innerHTML='<p>Race for '+cities[k]+' until Monday? You cannot change teams this week. New City Cup bests count toward team points.</p>'+
       '<div class="lgButtons">'+btn('lgWars','Cancel')+btn('lgWarJoin'+k,'Join team',true)+'</div>'
   }
   else if(/^lgWarJoin[0-2]$/.test(cmd))void warOpen(+cmd.at(-1));
   else if(/^lgWarRace[0-2]$/.test(cmd)&&warBoard?.mine){
     stop();dismiss();cityCup.open();cityCup.action('cupPick'+cmd.at(-1))
   }
   else if(cmd==='lgAdd'&&m)switchGroup(null);
   else if(/^lgUse[0-4]$/.test(cmd)){const next=groups()[Number(cmd.at(-1))];if(next)switchGroup(next)}
   else if(cmd==='lgCode')landing(true);
   else if(cmd==='lgNew')landing();
   else if(cmd==='lgCreate'||cmd==='lgJoin')void enter(cmd==='lgJoin');
   else if(/^lgPlan[0-2]$/.test(cmd)&&m)planCup(+cmd.at(-1));
   else if(/^lgStart[0-2]$/.test(cmd)&&m)void startCup(m,+cmd.at(-1));
   else if(cmd==='lgRefresh')open();
   else if(cmd==='lgInvite'&&m)void share(m);
   else if(cmd==='lgLeave'&&m)leavePrompt(m);
   else if(cmd==='lgDelete'&&m)void leave(m);
   else if(cmd==='lgRace'||cmd==='lgLive'||/^lgChase[0-2]$/.test(cmd)){
     stop();clearLink();invite='';dismiss();
     if(cmd!=='lgLive'){cityCup.open();if(cmd.startsWith('lgChase'))cityCup.action('cupPick'+cmd.at(-1))}
     else{$('#welcome').hidden=true;$('#home').hidden=false;grid.show(true)}
   }else return false;
   return true
 }
 if(typeof window!=='undefined')window.addEventListener('online',()=>{void flush();void flushWar()});
 return {open,action,finish,result,boot,close}
})();
