// Opt-in scores for today's fixed daily grid. Results are client-reported.
// These bounds catch impossible times and stale grids, not all cheating.
import { gameOrigin, inBudget, readObject } from './protection';
const minute = 60_000;
// [sprint metres, car's tuned km/h + boost] in public/daily.js week order.
const sprints = [[1915,284],[2703,316],[2200,273],[2645,290],[1645,281],[2274,296],[2524,300]];
function minimum(day:string) {
  const n = (Date.parse(day)-Date.UTC(2026,11,15))/86_400_000;
  const [metres,top] = sprints[(n%7+7)%7];
  return Math.floor(metres*360/top);
}
async function digest(value:string) {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
// Best-effort per-isolate burst protection. No IP addresses in D1 or logs.
// Only short-lived digests, expiring at the next minute boundary.
const counts = new Map<string,number>();
let interval = -1;
async function allowed(id:string,req:Request,now:number) {
  const ip = req.headers.get('CF-Connecting-IP');
  const period = Math.floor(now/minute);
  const client = ip ? await digest(period+'|'+ip) : null;
  if (period!==interval) {counts.clear();interval=period}
  if (counts.size>=4096||(counts.get(id)??0)>=12||(client&&(counts.get(client)??0)>=60)) return false;
  counts.set(id,(counts.get(id)??0)+1);
  if (client) counts.set(client,(counts.get(client)??0)+1);
  return true;
}

export async function leaderboard(request:Request,env:Cloudflare.Env) {
  const origin=gameOrigin(request), method=request.method;
  const headers = {
    ...(origin ? {'Access-Control-Allow-Origin':origin} : {}),
    'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type',
    'Vary':'Origin',
    'Cross-Origin-Resource-Policy':'cross-origin',
    'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff'
  };
  const fail = (status:number,error:string) => Response.json({error},{status,headers});
  // Browsers omit Origin for a same-origin GET. Never accept a write without it.
  if (!origin && (request.headers.has('Origin') || method!=='GET')) return fail(403,'Open the official game to use the leaderboard.');
  if (method==='OPTIONS') return new Response(null,{status:204,headers});
  if (method!=='GET'&&method!=='POST') return fail(405,'Use GET or POST.');
  const db = env.DB;
  const unavailable = () => fail(503,'Leaderboard unavailable. Please try again.');
  if (!db) return unavailable();
  if (!await inBudget(request,'ranks')) return fail(429,'Please wait a minute.');
  const now = Date.now(), day = new Date(now+330*minute).toISOString().slice(0,10);
  const queries = method==='POST'?[db.prepare('DELETE FROM daily_times WHERE day < ?').bind(day)]:[];
  let id = '';
  if (method==='POST') {
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')
      return fail(415,'Send a JSON score.');
    const invalid = () => fail(400,'Invalid score request.');
    const body=await readObject(request,1024);
    if (!body) return invalid();
    if (body.day!==day) return fail(409,'The board resets at midnight IST. Race today’s challenge.');
    const {token,remove=false,lookup=false,time} = body;
    if (typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token)) return invalid();
    if (typeof remove!=='boolean'||typeof lookup!=='boolean'||(remove&&lookup)) return invalid();

    id = await digest(day+'|'+token);
    if (remove) {
      queries.push(db.prepare('DELETE FROM daily_times WHERE day=? AND id=?').bind(day,id));
      id='';
    } else if (!lookup) {
      if (typeof time!=='number'||!Number.isInteger(time)||time<minimum(day)||time>240000)
        return fail(400,'Invalid finish time for today’s drive.');
      const name = typeof body.name==='string'?body.name.normalize('NFC').replace(/ +/g,' ').replace(/^ | $/g,''):'';
      if ([...name].length<2 || [...name].length>18 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]*$/u.test(name))
        return fail(400,'Use 2–18 characters. Start with a letter or number. Spaces, - and _ are allowed.');
      if (!await allowed(id,request,now)) return fail(429,'Too many scores. Please try again in a minute.');
      queries.push(db.prepare(`INSERT INTO daily_times(id, day, name, time, posted) VALUES(?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET name=excluded.name, time=excluded.time, posted=excluded.posted
        WHERE excluded.time<daily_times.time`).bind(id,day,name,time,now));
    }
  }
  // The list and the caller's own rank see one atomic snapshot, even if
  // another driver submits at the same instant. Earlier finishes win ties.
  const listIndex = queries.length;
  queries.push(db.prepare('SELECT name,time FROM daily_times WHERE day=? ORDER BY time,posted,id LIMIT 20').bind(day));
  if (id) queries.push(db.prepare(`SELECT me.time AS best, 1+(SELECT count(*) FROM daily_times t
    WHERE t.day=me.day AND (t.time,t.posted,t.id)<(me.time,me.posted,me.id)) AS rank
    FROM daily_times me WHERE me.day=? AND me.id=?`).bind(day,id));
  try {
    const result = await db.batch<Record<string,unknown>>(queries);
    const entries = result[listIndex].results;
    const mine = result[listIndex+1]?.results[0];
    return Response.json({day,entries,...mine},{headers});
  } catch {return unavailable()}
}
