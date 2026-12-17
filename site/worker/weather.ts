// City centres only; no player location is collected. One cached model sample per city.
import { inBudget } from "./protection";
const cities:Record<string,[number,number]> = {
 Bengaluru:[12.9716,77.5946], Kolkata:[22.5726,88.3639], Delhi:[28.6139,77.2090],Mumbai:[19.076,72.8777],Hyderabad:[17.385,78.4867],Chennai:[13.0827,80.2707],Pune:[18.5204,73.8567]
};
type Sample={city:string,observed:string,fetched:number,temperature:number,code:number,rain:number,cloud:number,day:boolean,sunrise:string,sunset:string};
const cache=new Map<string,Sample>(),pending=new Map<string,Promise<Sample>>();
const fresh=10*60_000, stale=90*60_000;
const sane=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
export async function cityWeather(request:Request):Promise<Response>{
 const city=new URL(request.url).searchParams.get('city')||'';
 const headers={'Cache-Control':'public, max-age=60','Content-Type':'application/json; charset=utf-8'};
 const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(request.method!=='GET')return reply({error:'GET only'},405);
 if(!Object.hasOwn(cities,city))return reply({error:'Unknown city'},400);
 const old=cache.get(city),now=Date.now();
 if(old&&now-old.fetched<fresh)return reply(old);
 if(!await inBudget(request,"weather"))return old&&now-old.fetched<stale?reply({...old,stale:true}):reply({error:"Weather temporarily busy"},429);
 try{
  if(!pending.has(city)){
   const [latitude,longitude]=cities[city];
   const url=new URL('https://api.open-meteo.com/v1/forecast');
   url.search=new URLSearchParams({latitude:String(latitude),longitude:String(longitude),current:'temperature_2m,weather_code,precipitation,cloud_cover,is_day',daily:'sunrise,sunset',timezone:'Asia/Kolkata',forecast_days:'1'}).toString();
   const work=(async()=>{
    const res=await fetch(url,{signal:AbortSignal.timeout(7500)});
    if(!res.ok)throw Error('Weather provider unavailable');
    const body:any=await res.json(),c=body.current,d=body.daily;
    if(!c||!sane(c.temperature_2m,-30,60)||!sane(c.weather_code,0,99)||!sane(c.precipitation,0,100)||!sane(c.cloud_cover,0,100)||![0,1].includes(c.is_day)
       ||typeof c.time!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(c.time)||!d?.sunrise?.[0]||!d?.sunset?.[0])throw Error('Invalid weather data');
    const sample:Sample={city,observed:c.time,fetched:Date.now(),temperature:c.temperature_2m,code:c.weather_code,rain:c.precipitation,cloud:c.cloud_cover,day:!!c.is_day,sunrise:d.sunrise[0],sunset:d.sunset[0]};
    cache.set(city,sample);return sample;
   })().finally(()=>pending.delete(city));
   pending.set(city,work);
  }
  return reply(await pending.get(city));
 }catch{
  headers['Cache-Control']='no-store';
  return old&&now-old.fetched<stale?reply({...old,stale:true}):reply({error:'Weather unavailable'},503);
 }
}
