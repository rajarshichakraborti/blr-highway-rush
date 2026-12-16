// Browser origin checks supplement the private room and leaderboard tokens.
const game = 'https://ring-rush-india.raj-chakraborti.chatgpt.site';
const pages = 'https://rajarshichakraborti.github.io';
export function gameOrigin(req:Request):string|null {
  const origin=req.headers.get('Origin');
  if (!origin || origin==='null') return null;
  if (origin===game || origin===pages || origin===new URL(req.url).origin) return origin;
  if (import.meta.env.DEV && /^https?:\/\/(127\.0\.0\.1|localhost|terminal\.local)(:\d+)?$/.test(origin)) return origin;
  return null;
}

// Enforce byte limits during delivery, even without Content-Length.
export async function readObject(req:Request, limit:number):Promise<Record<string,unknown>|null> {
  if (!req.body || Number(req.headers.get('content-length'))>limit) return null;
  const input=req.body.getReader();
  let timer:ReturnType<typeof setTimeout>|undefined;
  try {
    const timedOut=new Promise<never>((_,reject)=>{timer=setTimeout(()=>{void input.cancel().catch(()=>{});reject(Error('Body timeout'))},3500)});
    const bytes=new Uint8Array(limit);
    let count=0;
    while (true) {
      const {done,value}=await Promise.race([input.read(),timedOut]);
      if (done) break;
      if (value.byteLength>limit-count) {
        void input.cancel().catch(()=>{});
        return null;
      }
      bytes.set(value,count);
      count+=value.byteLength;
    }
    const result=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,count)));
    return result && typeof result==='object' && !Array.isArray(result) ? result : null;
  } catch { return null }
  finally { clearTimeout(timer);input.releaseLock() }
}

// Best-effort per-worker budgets. A rotating salt and counts stay in memory
// only. Game polling has its own budget so it cannot consume the others.
const limits = {api:4800,roomIngress:3600,watch:300,weather:90,directions:4,create:40,join:100,updates:3600,traffic:240,trafficRead:360,ranks:180};
const aggregate:Partial<Record<keyof typeof limits,number>>={api:24000,roomIngress:16000,watch:2200,weather:1200,traffic:1400,trafficRead:2400,ranks:1600,create:500,join:1200,updates:16000,directions:200};
const overall=new Map<keyof typeof limits,number>();
const burstCounts=new Map<string,number>();
let burstWindow=-1;
const burstLimits:Partial<Record<keyof typeof limits,number>>={api:380,roomIngress:320,watch:35,weather:20,traffic:35,trafficRead:55,ranks:30,create:15,join:35,updates:320};
const counts=new Map<string,number>();
let minute=-1,salt='';
export async function inBudget(req:Request, kind:keyof typeof limits):Promise<boolean>{
  const ip=req.headers.get('CF-Connecting-IP');
  if (!ip) return true; // Local development has no trusted edge IP.
  const now=Math.floor(Date.now()/60000);
  if (now!==minute) { counts.clear();overall.clear();salt=crypto.randomUUID();minute=now }
  // Cheap isolate-wide ceiling before any digest or database work. Local
  // to this Worker isolate; the hosting edge handles network floods.
  const total=overall.get(kind)??0;
  if(total>=(aggregate[kind]??24000))return false;
  const epoch=Math.floor(Date.now()/5000);if(epoch!==burstWindow){burstCounts.clear();burstWindow=epoch}
  const bytes=new TextEncoder().encode(salt+'|'+kind+'|'+ip);
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const key=Array.from(new Uint8Array(digest,0,16),v=>v.toString(16).padStart(2,'0')).join('');
  const n=counts.get(key)??0;
  if ((!n&&counts.size>=8192)||n>=limits[kind]) return false;
  const burst=burstCounts.get(key)??0;
  if(burstLimits[kind]!==undefined&&burst>=burstLimits[kind]!)return false;
  const accepted=overall.get(kind)??0;if(accepted>=(aggregate[kind]??24000))return false;
  overall.set(kind,accepted+1);
  if(burstLimits[kind]!==undefined)burstCounts.set(key,burst+1);
  counts.set(key,n+1);
  return true;
}
