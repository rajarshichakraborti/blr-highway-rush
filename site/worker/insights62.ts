import {inBudget, readObject} from './protection';
import {playerId} from './saves';
const allowed=new Set('full north east south west satellite concept double fly bridge hebbal airport nice square ring-del outer-del cooke bsf sol55 hosur sapa kol-howrah kol-north kol-newtown kol-south kol-vip kol-saltlake'.split(' '));
const events=new Set(['visit','first','d7','finish','contact','online','abandon','error']);
export async function roadInsights(req:Request,env:Cloudflare.Env){
 const read=req.method==='GET',day=Math.floor((Date.now()+19800000)/86400000);
 const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'}});
 if(!read&&req.method!=='POST')return json({},405);
 if(!await inBudget(req,read?'trafficRead':'traffic'))return json({},429);
 const db=env.DB;if(!db)return json({},503);
 try{
  if(read){
   const rows=await db.prepare('SELECT day,channel,metric,total FROM road_stats WHERE day BETWEEN ? AND ? ORDER BY day DESC').bind(day-13,day).all();
   return json({day,rows:rows.results})
  }
  if(req.headers.get('Origin')!==new URL(req.url).origin)return json({},403);
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return json({},415);
  const data=await readObject(req,144),metric=data?.metric;
  if(!data||Object.keys(data).length!==1||typeof metric!=='string'||!(events.has(metric)||/^roam[0-6]$/.test(metric)||metric.startsWith('road-')&&allowed.has(metric.slice(5))))return json({},400);
  const channel=playerId(req)?'account':'guest';
  const key=[day,channel,metric].join('/');
  await db.prepare('INSERT INTO road_stats (key,day,channel,metric,total) VALUES(?,?,?,?,1) ON CONFLICT(key) DO UPDATE SET total=total+1').bind(key,day,channel,metric).run();
  return json({ok:true})
 }catch{return json({},503)}
}
