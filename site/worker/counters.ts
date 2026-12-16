import { gameOrigin, inBudget } from './protection';
const metrics = ['visits', 'plays', 'finishes'] as const;

const cupMetrics = ['cup-starts','cup-finishes','cup-retries','cup-cups'];
let cachedRows:unknown[]|null=null,cachedAt=0,cacheRev=0;
let pendingRead:Promise<unknown[]>|null=null;
const modelIDs = new Set(['a4','q5','a6','q3','q7','q7old','merc','bmw','macan','cayenne','compasspetrol','compass','octavia','rapid','city']);

export async function counters(request: Request, env: Cloudflare.Env) {
  const origin=gameOrigin(request);
  const url = new URL(request.url);
  const headers = {
    ...(origin ? {'Access-Control-Allow-Origin': origin} : {}),
    'Vary': 'Origin',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'X-Content-Type-Options': 'nosniff'
  };
  const fail = (status:number) => new Response(null,{status,headers});
  if (!origin && (request.headers.has('Origin') || request.method!=='GET')) return fail(403);
  if (request.method === 'OPTIONS') return fail(204);
  const db = env.DB;
  if (!db) return fail(503);
  if (request.method !== 'GET' && request.method !== 'POST') return fail(405);
  if (request.method==='GET'&&!await inBudget(request,'trafficRead')) return fail(429);
  try {
    const read = db.prepare('SELECT metric,total FROM traffic');
    let rows;
    if (request.method === 'POST') {
      if (request.body!==null && request.headers.get('Content-Length')!=='0') return fail(400);
      if (!await inBudget(request,'traffic')) return fail(429);
      const metric = metrics.find(k => k === url.searchParams.get('event'));
      if (!metric) return fail(400);
      const car = url.searchParams.get('car');
      if (car!==null && (!modelIDs.has(car) || metric!=='plays')) return fail(400);
      const cup = url.searchParams.get('cup');
      if (cup!==null && !(metric==='plays'?['start','retry']:metric==='finishes'?['finish','complete']:[]).includes(cup)) return fail(400);
      const increment = (key:string) => db.prepare('INSERT INTO traffic(metric,total) VALUES (?,1) ON CONFLICT(metric) DO UPDATE SET total=total+1').bind(key);
      // Old clients still send starts without model IDs. Don't infer the default car.
      const ops = [increment(metric)];
      if (car) ops.push(increment('car-'+car));
      if (cup) {
        ops.push(increment(metric==='plays'?'cup-starts':'cup-finishes'));
        if(cup==='retry') ops.push(increment('cup-retries'));
        if(cup==='complete') ops.push(increment('cup-cups'));
      }
      rows = (await db.batch([...ops, read]))[ops.length].results;
      cacheRev++;cachedRows=rows;cachedAt=Date.now();
    } else if (cachedRows && Date.now()-cachedAt<7000) rows=cachedRows;
    else {
      if(!pendingRead){const rev=cacheRev;
        pendingRead=read.all().then(x=>{if(rev===cacheRev){cachedRows=x.results;cachedAt=Date.now()}return x.results}).finally(()=>{pendingRead=null});
      }
      rows=await pendingRead;
    }
    const totals = Object.fromEntries(metrics.map(k=>[k,0]));
    for (const {metric,total} of rows as {metric:string, total:number}[]) {
      if (Object.prototype.hasOwnProperty.call(totals,metric) || cupMetrics.includes(metric) || (metric.startsWith('car-') && modelIDs.has(metric.slice(4)))) {
        totals[metric]=Number(total);
      }
    }
    return Response.json(totals, {headers});
  } catch {
    return fail(503);
  }
}
