// Private 1v1, 3–12 player individual, and 2v2 sprints. The invite can reserve an open seat, never
// to update another car. Race clocks and grid release use the worker's time.
import { gameOrigin, inBudget, readObject } from './protection';
import { playerId } from './saves';
const idle = 15 * 60_000;
const countdown = 6000;
const disconnectGrace = 60_000;
// Full sprint lengths in routes.js order. Never accept a finish line from
// a client. The fastest available build reaches 322 km/h with boost. A loose
// 360 km/h bound plus 2 s of slack absorbs timing jitter and coarse updates.
const distance = [16000,4600,4200,4300,4500,8000,24000,2200,4300,2100,
                  3100,6500,6400,1400,3900,4400,4200,2700,3400,9800,9600,3800,3200,4000,4500,4100,3600];
const speedLimit = 360;
const uuid = () => crypto.randomUUID().replaceAll('-', '');
const hex = (x: unknown): x is string => typeof x === 'string' && /^[0-9a-f]{32}$/.test(x);
async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
}
const natural = (n: unknown, max: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
const bounded = (x: unknown, min: number, max: number): x is number =>
  typeof x === 'number' && x >= min && x <= max;
const seats = ['a','b','c','d','e','f','g','h','i','j','k','l'] as const;
type Seat = typeof seats[number];
type Row = {setup:string, start:number} & Record<Seat,string | null>;
// Additional seats use private JSON fields on the same D1 row. Existing
// four-seat rooms remain valid. All SQL identifiers come from seats above.
const extra=seats.slice(4);
const column=(k:Seat,key=false)=>{
  const col=k+(key?'_key':'');
  return extra.includes(k)?`json_extract(setup,'$.${col}')`:col;
};
const fields='setup,start,a,b,c,d,'+extra.map(k=>column(k)+' AS '+k).join(',');
const changeSeat=(k:Seat,value:string,pass?:string)=>extra.includes(k)?
  `setup=json_set(setup,'$.${k}',${value}${pass?",'$."+k+"_key',"+pass:''})`:
  k+'='+value+(pass?','+k+'_key='+pass:'');
const nobodyLeft = seats.map(k => `coalesce(json_extract(${column(k)}, '$.left'),0)=0`).join(' AND ');
const empty = (at:number) => JSON.stringify({at, ready:0, left:0, z:0, x:0, v:0, penalty:0, points:0, damage:0, finish:0});
const aliasOf=(v:unknown)=>typeof v==='string'?v.replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,18):'';
function player(data: string | null, start:number, now:number, defaultCar:number, metres:number, i:number) {
  if (!data) return null;
  const {paint=null,stripe=null,z,x,v,at,finish,penalty,points=0,damage=0,ready,left,pending,car=defaultCar,alias='',chat=0,chatAt=0,bot=false,seed=i,reds=0,busHit=0,impact=0,impactLoss=0} = JSON.parse(data);
  if(bot){
    const elapsed=start?Math.max(0,(now-start)/1000):0, speed=22+seed*1.7, pos=Math.min(metres,elapsed*speed);
    return {paint:null,stripe:null,z:pos,x:0,v:pos===metres?0:speed*3.6,at:now,finish:pos===metres?metres/speed:0,penalty:0,points:Math.floor(pos/20),car,damage:0,ready:true,left:false,done:pos===metres,bot:true,alias:'Pace bot '+seed,reds:0,chat:0,chatAt:0,impact:0,impactLoss:0};
  }
  // Drop a silent seat only after the common launch. A host sharing an
  // invitation in another app is still free to return to the lobby.
  const stale = start>0 && !finish && now-Math.max(at,start)>=disconnectGrace;
  return {paint,stripe,z,x,v,at,finish,penalty,points,reds,busHit:!!busHit,car,alias:aliasOf(alias),chat,chatAt,impact,impactLoss,bot:false,damage:Math.max(0,Math.min(100,Number(damage)||0)),...(pending?{pending:true}:{}),ready:!!ready,left:!!left || stale,done:finish > 0};
}

// One atomic UPDATE per tick. Each request mutates only the authenticated
// seat. The last ready update sets the shared start time exactly once.
function syncStatement(seat:Seat, leave:boolean, quick=false) {
  const ready = seats.map((k,i) => k === seat ? '?5=1' :
    `(json_extract(setup,'$.size')<=${i} OR json_extract(${column(k)},'$.ready')=1)`).join(' AND ');
  const mine = (key:string) => `json_extract(${column(seat)}, '$.${key}')`;
  const change = leave
    ? changeSeat(seat,`json_set(${column(seat)}, '$.left', 1, '$.at', ?1)`)
    : `start=CASE WHEN start=0 AND ${ready} AND ${nobodyLeft}
                THEN ?1+${countdown} ELSE start END,
       ${changeSeat(seat,`CASE
         WHEN ${mine('left')} OR ${mine('finish')}>0 OR ${mine('at')}>?1 THEN ${column(seat)}
         WHEN start=0 OR ?1<=start OR ?6<${mine('z')}
              OR ?6>json_extract(setup,'$.metres')+1
              OR ?6>(?1-start+2000)*${speedLimit}/3600.0
           THEN json_set(${column(seat)}, '$.at', ?1, '$.ready', max(${mine('ready')}, ?5), '$.paint', CASE WHEN start=0 AND ${mine('ready')}=0 THEN nullif(?18,-1) ELSE ${mine('paint')} END, '$.stripe', CASE WHEN start=0 AND ${mine('ready')}=0 THEN nullif(?19,-1) ELSE ${mine('stripe')} END,
              '$.alias', CASE WHEN start=0 AND ${mine('ready')}=0 THEN ?14 ELSE coalesce(${mine('alias')},'') END, '$.car', CASE WHEN start=0 AND ${mine('ready')}=0 THEN coalesce(nullif(?13,-1),${mine('car')},json_extract(setup,'$.car')) ELSE coalesce(${mine('car')},json_extract(setup,'$.car')) END)
         ELSE json_set(${column(seat)}, '$.at', ?1, '$.z', ?6, '$.x', ?7, '$.v', ?8,
                '$.penalty', max(${mine('penalty')}, ?9), '$.points', ?11, '$.reds', max(coalesce(${mine('reds')},0),?16), '$.busHit', max(coalesce(${mine('busHit')},0),?17), '$.chat', CASE WHEN ?15>0 THEN ?15 ELSE coalesce(${mine('chat')},0) END, '$.chatAt', CASE WHEN ?15>0 THEN ?1 ELSE coalesce(${mine('chatAt')},0) END, '$.damage', max(coalesce(${mine('damage')},0),?12),
                '$.finish', CASE WHEN ?10=1 AND ?6>=json_extract(setup,'$.metres')-0.5
                           THEN (?1-start)/1000.0 ELSE 0 END)
         END`)}`;
  const lifetime = "min(?2,coalesce(json_extract(setup,'$.until'),?2))";
  // Unmatched clients refresh a short lease, never the hard deadline.
  // Once paired, both seats must acknowledge the grid within 18 seconds.
  const expire = !quick ? lifetime : `CASE WHEN start>0 THEN ${lifetime}
      WHEN ${leave?1:0} THEN min(expires,?1+12000)
      WHEN b IS NULL THEN min(?1+9500,json_extract(setup,'$.queueUntil')) ELSE expires END`;
  return `UPDATE race_rooms SET ${change}, expires=${expire}${quick&&leave?', c_key=NULL':''}
          WHERE id=?3 AND ${column(seat,true)}=?4 AND expires>?1
            AND (start=0 OR ${mine('finish')}>0 OR ?1-max(start,${mine('at')})<${disconnectGrace})
          RETURNING ${fields}`;
}

// Compare the peers of the reporting seat only, then atomically apply a
// single impact if neither packet changed since the comparison. Both seats
// receive the same event and cooldown, even across columns and JSON seats.
async function contact(db:D1Database,row:Row,seat:Seat,now:number,id:string) {
  const p=JSON.parse(row[seat]!);
  const eligible=(a:typeof p)=>a&&!a.bot&&!a.left&&!a.finish&&a.z>40&&now-a.at<800&&now-(a.impact||0)>1450;
  if(!eligible(p))return row;
  for(const k of seats){
    if(k===seat||!row[k])continue;
    const q=JSON.parse(row[k]!);
    if(!eligible(q)||Math.abs(p.at-q.at)>=500||Math.abs(p.z-q.z)>=4||Math.abs(p.x-q.x)>=1.15||Math.abs(p.v-q.v)<14)continue;
    const loss=Math.min(34,Math.abs(p.v-q.v)*.43);
    const apply=(a:typeof p)=>JSON.stringify({...a,impact:now,impactLoss:loss,damage:Math.min(100,(a.damage||0)+Math.round(loss*.55))});
    const set=extra.includes(k)&&extra.includes(seat)?`setup=json_set(setup,'$.${seat}',?1,'$.${k}',?2)`:changeSeat(seat,'?1')+','+changeSeat(k,'?2');
    return await db.prepare(`UPDATE race_rooms SET ${set} WHERE id=?3 AND ${column(seat)}=?4 AND ${column(k)}=?5 RETURNING ${fields}`)
      .bind(apply(p),apply(q),id,row[seat],row[k]).first<Row>()||row
  }
  return row
}
export async function rooms(request: Request, env: Cloudflare.Env) {
  const origin=gameOrigin(request);
  const headers = {
    ...(origin ? {'Access-Control-Allow-Origin':origin} : {}),
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  };
  const fail = (status:number,error:string) => Response.json({error},{status,headers});
  if (!origin) return fail(403,'Use the official game link to race.');
  if (request.method === 'OPTIONS') return new Response(null,{status:204,headers});
  if (request.method !== 'POST') return fail(405,'Use POST.');
  const db = env.DB;
  const unavailable = () => fail(503,'Race rooms are unavailable. Please retry.');
  if (!db) return unavailable();
  const invalid = () => fail(400,'Invalid race settings.');
  const contentType=request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if (contentType!=='text/plain' && contentType!=='application/json') return fail(415,'Send room data as JSON.');
  if (!await inBudget(request,'roomIngress')) return fail(429,'Too many race requests. Please retry.');
  const body=await readObject(request,2048);
  if (!body) return invalid();

  const {op,track,reverse,car,hour,rain,size=2,format=size===4?'team':'individual'} = body;
  // Private invite IDs are digests containing only hex characters. A Quick
  // Match uses a separate namespace that can never be a private room key.
  const room = op === 'quick' ? 'q'+uuid() : op === 'create' ? uuid() : body.room;
  if (typeof room!=='string'||(!hex(room)&&!/^q[a-f0-9]{32}$/.test(room))) return fail(400,'Invalid room link.');
  const quick=room.startsWith('q');
  if (quick&&op!=='quick'&&op!=='sync'&&op!=='leave') return fail(404,'This room is private.');
  const account=quick?playerId(request):null;
  if(quick&&!account)return fail(401,'Sign in to race.');
  if(op==='quick'&&Object.keys(body).length!==1)return invalid();
  if (!await inBudget(request,(op==='quick'||op==='create'||op==='rematch'||op==='advance')?'create':op==='join'?'join':op==='watch'?'watch':'updates'))
    return fail(429,'Too many race requests. Please wait a minute.');
  const id = quick ? room : await digest(room);
  const seatKey = (pass:string) => digest(quick?'quick-seat-v1/'+account+'/'+pass:pass);
  const now = Date.now(), expires = now + idle;
  const respond = (row:Row, seat:Seat|null, token?:string, round=room) => {
    const {until: _limit, ...setup} = JSON.parse(row.setup), me = seat===null?-1:seats.indexOf(seat);
    for(const k of extra){delete setup[k];delete setup[k+'_key']}
    const players = seats.slice(0,setup.size).map((k,i) => player(row[k],row.start,now,setup.car,setup.metres,i));
    const other = players.find((p,i)=>i!==me && p!==null) || null;
    return Response.json({room:round,token,now,start:row.start,joined:players.every(Boolean),
      ...setup,me,players,self:players[me]??null,other,left:players.some(p=>p?.left)},{headers});
  };
  try {
    if(op==='quick'){
      // The same race rules apply to both drivers. No saved name, plate,
      // paint, custom car choice or other account data crosses the grid.
      const slots=[[7,3],[21,6],[13,1],[22,8],[17,5],[14,2]];
      const [course,stock]=slots[Math.floor(now/900000)%slots.length];
      const setup=JSON.stringify({quick:1,queueUntil:now+26000,until:now+idle,size:2,
        format:'individual',track:course,car:stock,reverse:false,hour:15,rain:false,
        metres:distance[course],contact:0,round:1,series:[0,0]});
      const pass=uuid(),key=await seatKey(pass);
      // Only an unmatched row carries a rotating duplicate-search tag.
      // Compare both minutes at a clock boundary. c_key is never returned.
      const minute=Math.floor(now/60000);
      const tag=(n:number)=>digest('quick-wait-v1/'+n+'/'+account);
      const [current,previous]=await Promise.all([tag(minute),tag(minute-1)]);
      const waiting=`id>='q' AND id<'r' AND start=0 AND b IS NULL
        AND json_extract(setup,'$.quick')=1 AND json_extract(a,'$.left')=0`;
      // D1 batch is a transaction. Claim a live waiting driver or create
      // exactly one new row. An in-flight search cannot double-claim a seat.
      const result=await db.batch<Row & {id:string}>([
        db.prepare('DELETE FROM race_rooms WHERE id IN (SELECT id FROM race_rooms WHERE expires<=? ORDER BY expires LIMIT 64)').bind(now),
        db.prepare(`UPDATE race_rooms SET b=?1,b_key=?2,c_key=NULL,expires=?3,a=json_set(a,'$.ready',0)
          WHERE id=(SELECT id FROM race_rooms WHERE ${waiting} AND expires>?4
            AND json_extract(setup,'$.queueUntil')>?5 AND c_key NOT IN (?6,?7)
            ORDER BY expires,id LIMIT 1)
          AND NOT EXISTS(SELECT 1 FROM race_rooms WHERE ${waiting} AND expires>?8 AND c_key IN (?6,?7))
          RETURNING id,${fields}`).bind(empty(now),key,now+18000,now+1200,now+3000,current,previous,now),
        db.prepare(`INSERT INTO race_rooms(id,expires,setup,a_key,a,c_key)
          SELECT ?1,?2,?3,?4,?5,?6 WHERE NOT EXISTS (
            SELECT 1 FROM race_rooms WHERE id>='q' AND id<'r' AND start=0 AND expires>?7
            AND (b_key=?4 OR (b IS NULL AND c_key IN (?6,?8))))
          RETURNING id,${fields}`).bind(id,now+9500,setup,key,empty(now),current,now,previous)
      ]);
      const guest=result[1].results[0],row=guest||result[2].results[0];
      if(!row)return fail(409,'A search is already open. Cancel it or wait a few seconds.');
      return guest ? respond(row,'b','b'+pass,row.id) : respond(row,'a','a'+pass,row.id)
    }
    if(op==='watch'){
      const row=await db.prepare(`SELECT ${fields} FROM race_rooms WHERE id=? AND expires>?`).bind(id,now).first<Row>();
      return row?respond(row,null):fail(404,'Race ended or expired.');
    }
    if (op === 'create') {
      if ((!natural(size,seats.length)||size<2 || (format!=='individual' && !((format==='team'||format==='knockout')&&size===4))) || !natural(track,distance.length-1) || !natural(car,14) || !natural(hour,23) ||
          typeof reverse !== 'boolean' || typeof rain !== 'boolean') return invalid();
      const token = 'a'+uuid(), setup = JSON.stringify({size,format,track,reverse,car,hour,rain,metres:distance[track],contact:body.contact===true&&format!=='knockout'?1:0,round:1,series:Array(size as number).fill(0),until:now+2*60*60_000}), a = empty(now);
      await db.batch([
        db.prepare('DELETE FROM race_rooms WHERE id IN (SELECT id FROM race_rooms WHERE expires<=? ORDER BY expires LIMIT 128)').bind(now),
        db.prepare('INSERT INTO race_rooms (id, expires, setup, a_key, a) VALUES (?,?,?,?,?)')
          .bind(id,expires,setup,await digest(token.slice(1)),a)
      ]);
      return respond({setup,start:0,a,b:null,c:null,d:null,e:null,f:null,g:null,h:null,i:null,j:null,k:null,l:null},'a',token);
    }
    if (op === 'join') {
      // Atomically claim exactly one vacant seat. Every assignment sees the
      // original row, so parallel invite requests cannot overwrite a pass.
      const pass=uuid();
      const vacant=seats.slice(1).map((k,j)=>`(json_extract(setup,'$.size')>${j+1} AND ${column(k)} IS NULL AND ${column(seats[j])} IS NOT NULL)`);
      const claim=(k:Seat,key:boolean)=>`CASE WHEN ${vacant[seats.indexOf(k)-1]} THEN ?${key?1:2} ELSE ${column(k,key)} END`;
      const small=seats.slice(1,4).map(k=>changeSeat(k,claim(k,false),claim(k,true))).join(',');
      const more=extra.map(k=>`'$.${k}',${claim(k,false)},'$.${k}_key',${claim(k,true)}`).join(',');
      const row=await db.prepare(`UPDATE race_rooms SET ${small},setup=json_set(setup,${more}),
        expires=min(?3,coalesce(json_extract(setup,'$.until'),?3))
        WHERE id=?4 AND (${vacant.join(' OR ')}) AND start=0 AND expires>?5 AND ${nobodyLeft}
        RETURNING ${fields}`).bind(await digest(pass),empty(now),expires,id,now).first<Row>();
      if(!row)return fail(409,'Room is full, closed or expired.');
      const seat=seats.filter(k=>row[k]).at(-1)!;
      return respond(row,seat,seat+pass);
    }
    if (op!=='sync' && op!=='leave' && op!=='rematch' && op!=='advance' && op!=='fill') return invalid();
    const {token,ready=false,done=false,z=0,x=0,v=0,penalty=0,points=0,damage=0} = body;
    if (typeof token!=='string' || !/^[a-l][0-9a-f]{32}$/.test(token)) return fail(403,'Missing race pass.');
    const seat = token[0] as Seat;
    if(quick&&seat!=='a'&&seat!=='b')return fail(403,'Invalid race pass.');
    const args: (string|number)[] = [now,expires,id,await seatKey(token.slice(1))];
    if(op==='fill'){
      if(seat!=='a')return fail(403,'Only the host can add pace bots.');
      const bot=(k:Seat,key:boolean)=>`CASE WHEN json_extract(setup,'$.size')>${seats.indexOf(k)} AND ${column(k)} IS NULL THEN ${key?"'bot'":"json_set(?5,'$.bot',1,'$.ready',1,'$.car',json_extract(setup,'$.car'))"} ELSE ${column(k,key)} END`;
      const bots=seats.slice(1,4).map(k=>changeSeat(k,bot(k,false),bot(k,true))).join(',');
      const more=extra.map(k=>`'$.${k}',${bot(k,false)},'$.${k}_key',${bot(k,true)}`).join(',');
      const row=await db.prepare(`UPDATE race_rooms SET ${bots},setup=json_set(setup,${more}) WHERE id=?3 AND a_key=?4 AND expires>?1 AND start=0 AND expires<=?2 RETURNING ${fields}`).bind(...args,empty(now)).first<Row>();
      return row?respond(row,seat):fail(409,'The grid is already racing.');
    }
    if (op==='advance') {
      // One immutable bracket per invite. Pair seats 1/2 and 3/4 on the
      // same course. Lower starting seed wins an exact tie after penalties.
      const round=await db.prepare(`SELECT ${fields} FROM race_rooms
        WHERE id=? AND ${column(seat,true)}=? AND expires>? AND start>0`).bind(id,args[3],now).first<Row>();
      if(!round)return fail(409,'This bracket is unavailable.');
      const settings=JSON.parse(round.setup);
      if(settings.format!=='knockout'||settings.size!==4)return invalid();
      const drivers=seats.slice(0,4).map((k,i)=>player(round[k],round.start,now,settings.car,settings.metres,i));
      if(drivers.some(p=>!p||(!p.done&&!p.left)))return fail(409,'Both semi-finals must finish first.');
      const time=(i:number)=>drivers[i]?.done?drivers[i]!.finish+drivers[i]!.penalty:Infinity;
      const winners=[0,2].map(i=>time(i)<=time(i+1)?i:i+1);
      if(winners.some(i=>!Number.isFinite(time(i))))return fail(409,'Each pair needs a finisher.');
      const place=winners.indexOf(seats.indexOf(seat));
      const next=(await digest('final:'+room)).slice(0,32), nextId=await digest(next);
      const setup=JSON.stringify({...settings,size:2,format:'final',round:2,rematch:1});
      const finalists=winners.map(i=>{
        const p=drivers[i]!;
        return JSON.stringify({...JSON.parse(empty(now)),car:p.car,alias:p.alias,paint:p.paint??null,stripe:p.stripe??null,
          ...(p.bot?{bot:1,ready:1,seed:i}:{pending:1})});
      });
      const keys=winners.map(i=>drivers[i]!.bot?'bot':'reserved');
      const start=keys.every(k=>k==='bot')?now+countdown:0;
      await db.prepare(`INSERT INTO race_rooms(id,expires,setup,start,a_key,b_key,a,b)
        VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`)
        .bind(nextId,Math.min(expires,settings.until),setup,start,...keys,...finalists).run();
      // Eliminated drivers can follow the final without receiving a pass.
      if(place<0){
        const view=await db.prepare(`SELECT ${fields} FROM race_rooms WHERE id=? AND expires>?`).bind(nextId,now).first<Row>();
        return view?respond(view,null,undefined,next):fail(409,'The final has expired.');
      }
      const slot=seats[place], pass=(await digest('winner:'+room+':'+token)).slice(0,32);
      const row=await db.prepare(`UPDATE race_rooms SET ${slot}_key=?1,${slot}=json_remove(${slot},'$.pending')
        WHERE id=?2 AND expires>?3 AND (${slot}_key='reserved' OR ${slot}_key=?1)
          AND start=0 AND ${nobodyLeft} RETURNING ${fields}`)
        .bind(await digest(pass),nextId,now).first<Row>();
      return row?respond(row,slot,slot+pass,next):fail(409,'The final has already started or closed.');
    }
    if (op==='rematch') {
      // All finishers derive the same successor, each with a fresh private
      // pass. No pass is issued for a team-mate until they opt in. A repeated
      // tap must preserve Ready and never reset a race that has started.
      const next=(await digest('rematch:'+room)).slice(0,32);
      const pass=(await digest('round:'+room+':'+token)).slice(0,32);
      const old=await db.prepare(`SELECT ${fields} FROM race_rooms WHERE id=? AND ${column(seat,true)}=? AND expires>? AND start>0`)
        .bind(id,args[3],now).first<Row>();
      if(!old)return fail(409,'Race not found.');
      const cfg=JSON.parse(old.setup);
      if(cfg.format==='knockout'||cfg.format==='final')return fail(409,'This is a knockout.');
      const drivers=seats.slice(0,cfg.size).map((k,i)=>player(old[k],old.start,now,cfg.car,cfg.metres,i));
      if(drivers.some(p=>!p?.done||p.left))return fail(409,'Finish the race before rematching.');
      const points=drivers.map((p,i)=>(cfg.series?.[i]||0)+cfg.size-drivers.filter(q=>q!.finish+q!.penalty<p!.finish+p!.penalty).length);
      const key=await digest(pass);
      const grid=drivers.map((p,i)=>JSON.stringify({...JSON.parse(empty(now)),car:p!.car,alias:p!.alias,paint:p!.paint??null,stripe:p!.stripe??null,...(p!.bot?{bot:1,ready:1}:seats[i]===seat?{}:{pending:1})}));
      const keys=drivers.map((p,i)=>p!.bot?'bot':seats[i]===seat?key:'reserved');
      for(const k of extra){const i=seats.indexOf(k);cfg[k]=grid[i]??null;cfg[k+'_key']=keys[i]??null}
      const setup=JSON.stringify({...cfg,rematch:1,round:(cfg.round||1)+1,series:points});
      const current=column(seat),slot=column(seat,true);
      const replace=changeSeat(seat,`CASE WHEN json_extract(${current},'$.pending') THEN ?12 ELSE ${current} END`,'?13');
      const row=await db.prepare(`INSERT INTO race_rooms(id,expires,setup,a_key,b_key,c_key,d_key,a,b,c,d)
        VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11)
        ON CONFLICT(id) DO UPDATE SET ${replace}
        WHERE start=0 AND expires>?14 AND (${slot}='reserved' OR ${slot}=?13) AND ${nobodyLeft}
        RETURNING ${fields}`).bind(await digest(next),Math.min(expires,cfg.until||expires),setup,
          ...seats.slice(0,4).map((_,i)=>keys[i]??null),...seats.slice(0,4).map((_,i)=>grid[i]??null),grid[seats.indexOf(seat)],key,now).first<Row>();
      if (!row) return fail(409,'This rematch is unavailable. Start a new invite instead.');
      return respond(row,seat,seat+pass,next);
    }
    if (op==='sync') {
      if ((car!=null&&!natural(car,14)) || !natural(damage,100) || !natural(points,1_000_000) || typeof ready!=='boolean' || typeof done!=='boolean' || !bounded(z,0,25000) ||
          !bounded(x,-8,8) || !bounded(v,0,speedLimit) || !bounded(penalty,0,7200)) return invalid();
      args.push(+ready,z,x,v,penalty,+done,points,damage,!quick&&typeof car==='number'?car:-1,quick?'':aliasOf(body.alias),!quick&&natural(body.chat,4)?body.chat:0,natural(body.reds,1440)?body.reds:0,body.busHit===true?1:0,!quick&&natural(body.paint,0xffffff)?body.paint:-1,!quick&&natural(body.stripe,0xffffff)?body.stripe:-1);
    }
    let row = await db.prepare(syncStatement(seat,op==='leave',quick)).bind(...args).first<Row>();
    if (!row) return fail(404,'Race pass invalid, expired or disconnected for 60 seconds.');
    if(op==='sync'&&row.start>0&&JSON.parse(row.setup).contact===1){row=await contact(db,row,seat,now,id)}
    return respond(row,seat);
  } catch { return unavailable(); }
}
