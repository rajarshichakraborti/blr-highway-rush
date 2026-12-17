// Private 1v1, 3–4 player individual, and 2v2 sprints. The invite can reserve an open seat, never
// to update another car. Race clocks and grid release use the worker's time.
import { gameOrigin, inBudget, readObject } from './protection';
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
const seats = ['a','b','c','d'] as const;
type Seat = typeof seats[number];
type Row = {setup:string, start:number} & Record<Seat,string | null>;
const nobodyLeft = seats.map(k => `coalesce(json_extract(${k}, '$.left'),0)=0`).join(' AND ');
const empty = (at:number) => JSON.stringify({at, ready:0, left:0, z:0, x:0, v:0, penalty:0, points:0, damage:0, finish:0});
const aliasOf=(v:unknown)=>typeof v==='string'?v.replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,18):'';
function player(data: string | null, start:number, now:number, defaultCar:number, metres:number, i:number) {
  if (!data) return null;
  const {z,x,v,at,finish,penalty,points=0,damage=0,ready,left,pending,car=defaultCar,alias='',chat=0,chatAt=0,bot=false,seed=i,reds=0,busHit=0,impact=0,impactLoss=0} = JSON.parse(data);
  if(bot){
    const elapsed=start?Math.max(0,(now-start)/1000):0, speed=22+seed*1.7, pos=Math.min(metres,elapsed*speed);
    return {z:pos,x:0,v:pos===metres?0:speed*3.6,at:now,finish:pos===metres?metres/speed:0,penalty:0,points:Math.floor(pos/20),car,damage:0,ready:true,left:false,done:pos===metres,bot:true,alias:'Pace bot '+seed,reds:0,chat:0,chatAt:0,impact:0,impactLoss:0};
  }
  // Drop a silent seat only after the common launch. A host sharing an
  // invitation in another app is still free to return to the lobby.
  const stale = start>0 && !finish && now-Math.max(at,start)>=disconnectGrace;
  return {z,x,v,at,finish,penalty,points,reds,busHit:!!busHit,car,alias:aliasOf(alias),chat,chatAt,impact,impactLoss,bot:false,damage:Math.max(0,Math.min(100,Number(damage)||0)),...(pending?{pending:true}:{}),ready:!!ready,left:!!left || stale,done:finish > 0};
}

// One atomic UPDATE per tick. Each request mutates only the authenticated
// seat. The last ready update sets the shared start time exactly once.
function syncStatement(seat:Seat, leave:boolean) {
  const ready = seats.map((k,i) => k === seat ? '?5=1' :
    `(json_extract(setup,'$.size')<=${i} OR json_extract(${k},'$.ready')=1)`).join(' AND ');
  const mine = (key:string) => `json_extract(${seat}, '$.${key}')`;
  const change = leave
    ? `${seat}=json_set(${seat}, '$.left', 1, '$.at', ?1)`
    : `start=CASE WHEN start=0 AND ${ready} AND ${nobodyLeft}
                THEN ?1+${countdown} ELSE start END,
       ${seat}=CASE
         WHEN ${mine('left')} OR ${mine('finish')}>0 OR ${mine('at')}>?1 THEN ${seat}
         WHEN start=0 OR ?1<=start OR ?6<${mine('z')}
              OR ?6>json_extract(setup,'$.metres')+1
              OR ?6>(?1-start+2000)*${speedLimit}/3600.0
           THEN json_set(${seat}, '$.at', ?1, '$.ready', max(${mine('ready')}, ?5), '$.alias', CASE WHEN start=0 AND ${mine('ready')}=0 THEN ?14 ELSE coalesce(${mine('alias')},'') END, '$.car', CASE WHEN start=0 AND ${mine('ready')}=0 THEN coalesce(nullif(?13,-1),${mine('car')},json_extract(setup,'$.car')) ELSE coalesce(${mine('car')},json_extract(setup,'$.car')) END)
         ELSE json_set(${seat}, '$.at', ?1, '$.z', ?6, '$.x', ?7, '$.v', ?8,
                '$.penalty', max(${mine('penalty')}, ?9), '$.points', ?11, '$.reds', max(coalesce(${mine('reds')},0),?16), '$.busHit', max(coalesce(${mine('busHit')},0),?17), '$.chat', CASE WHEN ?15>0 THEN ?15 ELSE coalesce(${mine('chat')},0) END, '$.chatAt', CASE WHEN ?15>0 THEN ?1 ELSE coalesce(${mine('chatAt')},0) END, '$.damage', max(coalesce(${mine('damage')},0),?12),
                '$.finish', CASE WHEN ?10=1 AND ?6>=json_extract(setup,'$.metres')-0.5
                           THEN (?1-start)/1000.0 ELSE 0 END)
         END`;
  return `UPDATE race_rooms SET ${change}, expires=min(?2,coalesce(json_extract(setup,'$.until'),?2))
          WHERE id=?3 AND ${seat}_key=?4 AND expires>?1
            AND (start=0 OR ${mine('finish')}>0 OR ?1-max(start,${mine('at')})<${disconnectGrace})
          RETURNING setup,start,a,b,c,d`;
}

// Optional sample-based contact adjudication. Compare only fresh packets;
// both seats receive the same event token and a cooldown prevents repeated damage.
function contactStatement(){
  const j=(k:Seat,key:string)=>`coalesce(json_extract(${k},'$.${key}'),0)`;
  const impact=(a:Seat,b:Seat)=>`CASE WHEN ${a} IS NOT NULL AND ${b} IS NOT NULL
     AND NOT ${j(a,'bot')} AND NOT ${j(b,'bot')}
     AND NOT ${j(a,'left')} AND NOT ${j(b,'left')} AND NOT ${j(a,'finish')} AND NOT ${j(b,'finish')}
     AND ${j(a,'z')}>40 AND ${j(b,'z')}>40
     AND ?1-${j(a,'at')}<800 AND ?1-${j(b,'at')}<800 AND abs(${j(a,'at')}-${j(b,'at')})<500
     AND ?1-${j(a,'impact')}>1450 AND ?1-${j(b,'impact')}>1450
     AND abs(${j(a,'z')}-${j(b,'z')})<4.0 AND abs(${j(a,'x')}-${j(b,'x')})<1.15
     AND abs(${j(a,'v')}-${j(b,'v')})>=14 THEN min(34,abs(${j(a,'v')}-${j(b,'v')})*.43) ELSE 0 END`;
  const changes=seats.map(a=>{
    const loss=`max(0,${seats.filter(b=>b!==a).map(b=>impact(a,b)).join(',')})`;
    return `${a}=CASE WHEN ${loss}>0 THEN json_set(${a},'$.impact',?1,'$.impactLoss',${loss},'$.damage',min(100,${j(a,'damage')}+round(${loss}*.55))) ELSE ${a} END`;
  });
  return `UPDATE race_rooms SET ${changes.join(',')} WHERE id=?2 AND start>0 AND ?1>start AND json_extract(setup,'$.contact')=1 RETURNING setup,start,a,b,c,d`;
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
  const room = op === 'create' ? uuid() : body.room;
  if (!hex(room)) return fail(400,'Invalid room link.');
  if (!await inBudget(request,(op==='create'||op==='rematch'||op==='advance')?'create':op==='join'?'join':op==='watch'?'watch':'updates'))
    return fail(429,'Too many race requests. Please wait a minute.');
  const id = await digest(room);
  const now = Date.now(), expires = now + idle;
  const respond = (row:Row, seat:Seat|null, token?:string, round=room) => {
    const {until: _limit, ...setup} = JSON.parse(row.setup), me = seat===null?-1:seats.indexOf(seat);
    const players = seats.slice(0,setup.size).map((k,i) => player(row[k],row.start,now,setup.car,setup.metres,i));
    const other = players.find((p,i)=>i!==me && p!==null) || null;
    return Response.json({room:round,token,now,start:row.start,joined:players.every(Boolean),
      ...setup,me,players,self:players[me]??null,other,left:players.some(p=>p?.left)},{headers});
  };
  try {
    if(op==='watch'){
      const row=await db.prepare('SELECT setup,start,a,b,c,d FROM race_rooms WHERE id=? AND expires>?').bind(id,now).first<Row>();
      return row?respond(row,null):fail(404,'Race ended or expired.');
    }
    if (op === 'create') {
      if ((![2,3,4].includes(size as number) || (format!=='individual' && !((format==='team'||format==='knockout')&&size===4))) || !natural(track,distance.length-1) || !natural(car,14) || !natural(hour,23) ||
          typeof reverse !== 'boolean' || typeof rain !== 'boolean') return invalid();
      const token = 'a'+uuid(), setup = JSON.stringify({size,format,track,reverse,car,hour,rain,metres:distance[track],contact:body.contact===true&&format!=='knockout'?1:0,round:1,series:[0,0,0,0],until:now+2*60*60_000}), a = empty(now);
      await db.batch([
        db.prepare('DELETE FROM race_rooms WHERE id IN (SELECT id FROM race_rooms WHERE expires<=? ORDER BY expires LIMIT 128)').bind(now),
        db.prepare('INSERT INTO race_rooms (id, expires, setup, a_key, a) VALUES (?,?,?,?,?)')
          .bind(id,expires,setup,await digest(token.slice(1)),a)
      ]);
      return respond({setup,start:0,a,b:null,c:null,d:null},'a',token);
    }
    if (op === 'join') {
      // SQLite evaluates each assignment against the original row. Claim
      // exactly one vacant seat, even when all three invitees join together.
      const pass = uuid();
      const row = await db.prepare(`UPDATE race_rooms SET
          b_key=coalesce(b_key,?1), b=coalesce(b,?2),
          c_key=CASE WHEN b IS NOT NULL THEN coalesce(c_key,?1) END,
          c=CASE WHEN b IS NOT NULL THEN coalesce(c,?2) END,
          d_key=CASE WHEN c IS NOT NULL THEN ?1 END,
          d=CASE WHEN c IS NOT NULL THEN ?2 END, expires=min(?3,coalesce(json_extract(setup,'$.until'),?3))
        WHERE id=?4 AND (b IS NULL OR (json_extract(setup,'$.size')>=3 AND c IS NULL) OR (json_extract(setup,'$.size')=4 AND d IS NULL))
          AND expires>?5 AND ${nobodyLeft}
        RETURNING setup,start,a,b,c,d`).bind(await digest(pass),empty(now),expires,id,now).first<Row>();
      if (!row) return fail(409,'Room is full, closed or expired.');
      const seat = row.d ? 'd' : row.c ? 'c' : 'b';
      return respond(row,seat,seat+pass);
    }
    if (op!=='sync' && op!=='leave' && op!=='rematch' && op!=='advance' && op!=='fill') return invalid();
    const {token,ready=false,done=false,z=0,x=0,v=0,penalty=0,points=0,damage=0} = body;
    if (typeof token!=='string' || !/^[abcd][0-9a-f]{32}$/.test(token)) return fail(403,'Missing race pass.');
    const seat = token[0] as Seat;
    const args: (string|number)[] = [now,expires,id,await digest(token.slice(1))];
    if(op==='fill'){
      if(seat!=='a')return fail(403,'Only the host can add pace bots.');
      const bots=seats.slice(1).map((k,i)=>`${k}=CASE WHEN json_extract(setup,'$.size')>${i+1} AND ${k} IS NULL THEN json_set(?5,'$.bot',1,'$.ready',1,'$.car',json_extract(setup,'$.car')) ELSE ${k} END,${k}_key=CASE WHEN json_extract(setup,'$.size')>${i+1} AND ${k} IS NULL THEN 'bot' ELSE ${k}_key END`);
      const row=await db.prepare(`UPDATE race_rooms SET ${bots.join(',')} WHERE id=?3 AND a_key=?4 AND expires>?1 AND start=0 AND expires<=?2 RETURNING setup,start,a,b,c,d`).bind(...args,empty(now)).first<Row>();
      return row?respond(row,seat):fail(409,'The grid is already racing.');
    }
    if (op==='advance') {
      // One immutable bracket per invite. Pair seats 1/2 and 3/4 on the
      // same course. Lower starting seed wins an exact tie after penalties.
      const round=await db.prepare(`SELECT setup,start,a,b,c,d FROM race_rooms
        WHERE id=? AND ${seat}_key=? AND expires>? AND start>0`).bind(id,args[3],now).first<Row>();
      if(!round)return fail(409,'This bracket is unavailable.');
      const settings=JSON.parse(round.setup);
      if(settings.format!=='knockout'||settings.size!==4)return invalid();
      const drivers=seats.map((k,i)=>player(round[k],round.start,now,settings.car,settings.metres,i));
      if(drivers.some(p=>!p||(!p.done&&!p.left)))return fail(409,'Both semi-finals must finish first.');
      const time=(i:number)=>drivers[i]?.done?drivers[i]!.finish+drivers[i]!.penalty:Infinity;
      const winners=[0,2].map(i=>time(i)<=time(i+1)?i:i+1);
      if(winners.some(i=>!Number.isFinite(time(i))))return fail(409,'Each pair needs a finisher.');
      const place=winners.indexOf(seats.indexOf(seat));
      const next=(await digest('final:'+room)).slice(0,32), nextId=await digest(next);
      const setup=JSON.stringify({...settings,size:2,format:'final',round:2,rematch:1});
      const finalists=winners.map(i=>{
        const p=drivers[i]!;
        return JSON.stringify({...JSON.parse(empty(now)),car:p.car,alias:p.alias,
          ...(p.bot?{bot:1,ready:1,seed:i}:{pending:1})});
      });
      const keys=winners.map(i=>drivers[i]!.bot?'bot':'reserved');
      const start=keys.every(k=>k==='bot')?now+countdown:0;
      await db.prepare(`INSERT INTO race_rooms(id,expires,setup,start,a_key,b_key,a,b)
        VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`)
        .bind(nextId,Math.min(expires,settings.until),setup,start,...keys,...finalists).run();
      // Eliminated drivers can follow the final without receiving a pass.
      if(place<0){
        const view=await db.prepare('SELECT setup,start,a,b,c,d FROM race_rooms WHERE id=? AND expires>?').bind(nextId,now).first<Row>();
        return view?respond(view,null,undefined,next):fail(409,'The final has expired.');
      }
      const slot=seats[place], pass=(await digest('winner:'+room+':'+token)).slice(0,32);
      const row=await db.prepare(`UPDATE race_rooms SET ${slot}_key=?1,${slot}=json_remove(${slot},'$.pending')
        WHERE id=?2 AND expires>?3 AND (${slot}_key='reserved' OR ${slot}_key=?1)
          AND start=0 AND ${nobodyLeft} RETURNING setup,start,a,b,c,d`)
        .bind(await digest(pass),nextId,now).first<Row>();
      return row?respond(row,slot,slot+pass,next):fail(409,'The final has already started or closed.');
    }
    if (op==='rematch') {
      // All finishers derive the same successor, each with a fresh private
      // pass. No pass is issued for a team-mate until they opt in. A repeated
      // tap must preserve Ready and never reset a race that has started.
      const next=(await digest('rematch:'+room)).slice(0,32);
      const pass=(await digest('round:'+room+':'+token)).slice(0,32);
      const keys=seats.map(k => k===seat?'?6':`CASE WHEN json_extract(${k},'$.bot')=1 THEN 'bot' WHEN ${k} IS NOT NULL THEN 'reserved' END`);
      const grid=seats.map(k => `CASE WHEN json_extract(${k},'$.bot')=1 THEN json_set(?7,'$.bot',1,'$.ready',1,'$.car',coalesce(json_extract(${k},'$.car'),json_extract(setup,'$.car'))) WHEN ${k} IS NOT NULL THEN json_set(${k===seat?'?7':'?8'},'$.car',coalesce(json_extract(${k},'$.car'),json_extract(setup,'$.car')),'$.alias',coalesce(json_extract(${k},'$.alias'),'')) END`);
      const elapsed=(k:Seat,i:number)=>`CASE WHEN json_extract(${k},'$.bot')=1 THEN json_extract(setup,'$.metres')/${22+i*1.7} ELSE coalesce(json_extract(${k},'$.finish'),0)+coalesce(json_extract(${k},'$.penalty'),0) END`;
      const series=seats.map((k,i)=>`coalesce(json_extract(setup,'$.series[${i}]'),0)+CASE WHEN json_extract(setup,'$.size')>${i} THEN json_extract(setup,'$.size')-${seats.map((b,j)=>b===k?'0':`(CASE WHEN ${b} IS NOT NULL AND ${elapsed(b,j)}<${elapsed(k,i)} THEN 1 ELSE 0 END)`).join('-')} ELSE 0 END`);
      const finished=seats.map((k,i) =>
        `(json_extract(setup,'$.size')<=${i} OR json_extract(${k},'$.finish')>0 OR (json_extract(${k},'$.bot')=1 AND (?1-start)/1000.0>=json_extract(setup,'$.metres')/${22+i*1.7}))`).join(' AND ');
      const row=await db.prepare(`
        INSERT INTO race_rooms (id,expires,setup,a_key,b_key,c_key,d_key,a,b,c,d)
        SELECT ?5, min(?2,coalesce(json_extract(setup,'$.until'),?2)),
          json_set(setup,'$.rematch',1,'$.round',coalesce(json_extract(setup,'$.round'),1)+1,'$.series',json_array(${series.join(',')})), ${keys.join(',')}, ${grid.join(',')}
        FROM race_rooms WHERE id=?3 AND ${seat}_key=?4 AND expires>?1 AND start>0
          AND coalesce(json_extract(setup,'$.format'),'individual') NOT IN ('knockout','final')
          AND ${finished} AND ${nobodyLeft}
        ON CONFLICT(id) DO UPDATE SET ${seat}_key=?6,
          ${seat}=CASE WHEN json_extract(${seat},'$.pending') THEN json_set(?7,'$.car',coalesce(json_extract(${seat},'$.car'),json_extract(setup,'$.car')),'$.alias',coalesce(json_extract(${seat},'$.alias'),'')) ELSE ${seat} END
          WHERE start=0 AND expires>?1 AND ${nobodyLeft}
        RETURNING setup,start,a,b,c,d`).bind(...args,await digest(next),await digest(pass),
          empty(now),JSON.stringify({at:now, pending:1, ready:0, left:0, z:0,x:0,v:0,penalty:0,points:0,finish:0})).first<Row>();
      if (!row) return fail(409,'This rematch is unavailable. Start a new invite instead.');
      return respond(row,seat,seat+pass,next);
    }
    if (op==='sync') {
      if ((car!=null&&!natural(car,14)) || !natural(damage,100) || !natural(points,1_000_000) || typeof ready!=='boolean' || typeof done!=='boolean' || !bounded(z,0,25000) ||
          !bounded(x,-8,8) || !bounded(v,0,speedLimit) || !bounded(penalty,0,7200)) return invalid();
      args.push(+ready,z,x,v,penalty,+done,points,damage,typeof car==='number'?car:-1,aliasOf(body.alias),natural(body.chat,4)?body.chat:0,natural(body.reds,1440)?body.reds:0,body.busHit===true?1:0);
    }
    let row = await db.prepare(syncStatement(seat,op==='leave')).bind(...args).first<Row>();
    if (!row) return fail(404,'Race pass invalid, expired or disconnected for 60 seconds.');
    if(op==='sync'&&row.start>0&&JSON.parse(row.setup).contact===1){row=await db.prepare(contactStatement()).bind(now,id).first<Row>()||row}
    return respond(row,seat);
  } catch { return unavailable(); }
}
