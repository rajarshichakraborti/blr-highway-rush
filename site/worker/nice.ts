import {gameOrigin,inBudget} from './protection';

// An optional, on-demand real-world estimate. The fixed query does not use
// device location, store route data or feed the simulation. No key, no bill.
export async function nicePreview(request: Request, env:Cloudflare.Env){
  const origin=gameOrigin(request);
  const headers={'Cache-Control':'no-store','Vary':'Origin',
    'Access-Control-Allow-Methods':'POST, OPTIONS',...(origin?{'Access-Control-Allow-Origin':origin}:{})};
  const empty=(status:number)=>new Response(null,{status,headers});
  if(!origin)return empty(403);
  if(request.method==='OPTIONS')return empty(204);
  if(request.method!=='POST')return empty(405);
  const key=(env as {GOOGLE_ROUTES_API_KEY?:string}).GOOGLE_ROUTES_API_KEY;
  if(!key)return empty(204);
  if(Number(request.headers.get('Content-Length'))!==4||await request.text()!=='NICE')return empty(400);
  if(!await inBudget(request,'directions'))return empty(429);
  const point=(road:string)=>({address:'NICE Road '+road+' Road Toll Plaza, Bengaluru, Karnataka, India'});
  const body={origin:point('Hosur'),destination:point('Tumakuru'),intermediates:[point('Kanakapura'),point('Magadi')],
    travelMode:'DRIVE',routingPreference:'TRAFFIC_AWARE_OPTIMAL',extraComputations:['TRAFFIC_ON_POLYLINE']};
  try{
    const res=await fetch('https://routes.googleapis.com/directions/v2:computeRoutes',{
      method:'POST',signal:AbortSignal.timeout(3900),headers:{'Content-Type':'application/json',
        'X-Goog-Api-Key':key,'X-Goog-FieldMask':'routes.duration,routes.distanceMeters,routes.legs.travelAdvisory.speedReadingIntervals'},
        body:JSON.stringify(body)});
    if(!res.ok)return empty(503);
    type Leg={travelAdvisory?:{speedReadingIntervals?:{speed:string}[]}};
    const travel=await res.json() as {routes?:{duration:string,distanceMeters:number,legs:Leg[]}[]};
    const route=travel.routes?.[0];
    if(!route||!/^\d+(\.\d+)?s$/.test(route.duration)||!Number.isFinite(route.distanceMeters)||route.legs?.length!==3)return empty(503);
    const legs=route.legs.map(leg=>{
      const speeds=new Set(leg.travelAdvisory?.speedReadingIntervals?.map(x=>x.speed));
      return ['TRAFFIC_JAM','SLOW','NORMAL'].find(x=>speeds.has(x))||'UNKNOWN'
    });
    return Response.json({minutes:Math.ceil(parseFloat(route.duration)/60),km:Math.round(route.distanceMeters/100)/10,legs},{headers})
  }catch{return empty(503)}
}
