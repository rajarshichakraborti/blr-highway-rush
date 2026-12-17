// One private board per random invite. The invite and membership secrets are
// held by browsers. D1 stores only hashes, public nicknames and weekly bests.
import { gameOrigin, inBudget, readObject } from './protection';
type Member={auth:string,seat:number,name:string,weeks:Record<string,number[]>};
type Tournament={week:number,final:number,seats:number[]};
type League={name:string,sequence:number,members:Member[],cups?:Tournament[]};
type Row={data:string,revision:number};
const maxDrivers=16;
const weekMS=7*86400000;
const weekOf=(now:number)=>Math.floor((now+19800000-Date.UTC(2026,11,14))/weekMS);
// Same order as the three options in each city of public/city-cup.js.
// [distance in metres, stock top speed in km/h]. Friendly scores are client
// reported. Physics and penalty bounds reject implausible results.
const sprints=[
 [[1451,222],[1338,250],[1348,210]],
 [[1144,210],[1305,196],[1203,230]],
 [[1207,250],[1341,229],[1319,232]]
];
function validResult(body:Record<string,unknown>,week:number){
 const {stage,cs,hits,reds,metres}=body;
 if(typeof stage!=='number'||!Number.isInteger(stage)||stage<0||stage>2||
    typeof cs!=='number'||!Number.isSafeInteger(cs)||cs<=0||cs>240000||
    typeof hits!=='number'||!Number.isInteger(hits)||hits<0||hits>4095||
    typeof reds!=='number'||!Number.isInteger(reds)||reds<0||reds>255)return false;
 const n=((week%27)+27)%27;
 const [length,top]=sprints[stage][(n+Math.floor(n/[27,3,9][stage]))%3];
 const raw=cs-hits*300-reds*500;
 return metres===length && raw>=Math.floor(length*360/(top+53)) && hits<=Math.ceil(raw/40);
}
const secret=(id:unknown):id is string=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
async function digest(value:string){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}
function label(v:unknown,max:number){
 if(typeof v!=='string')return '';
 const s=v.normalize('NFC').replace(/ +/g,' ').trim();
 return [...s].length>=2&&[...s].length<=max&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]*$/u.test(s)?s:'';
}
export async function leagues(request:Request,env:Cloudflare.Env,account?:string){
 const origin=gameOrigin(request);
 const headers={
   ...(origin?{'Access-Control-Allow-Origin':origin}:{}),'Vary':'Origin',
   'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type',
   'Cross-Origin-Resource-Policy':'cross-origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'
 };
 const fail=(status:number,error:string)=>Response.json({error},{status,headers});
 const limited=()=>fail(429,'Please wait a minute before trying again.');
 const unavailable=()=>fail(503,'League unavailable. Try again shortly.');
 if(!origin)return fail(403,'Open the official game to play.');
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return fail(405,'Use POST.');
 if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return fail(415,'Send JSON.');
 if(!env.DB)return unavailable();
 if(!await inBudget(request,'ranks'))return limited();
 const body=await readObject(request,1024);
 const invalid=()=>fail(400,'Invalid league request.');
 if(!body)return invalid();
 const {op,invite,token}=body;
 if(typeof op!=='string'||!['create','join','read','score','leave','cup'].includes(op)||!secret(invite)||!secret(token)||invite===token)return invalid();
 if((op==='create'||op==='join')&&!await inBudget(request,op))return limited();
 const now=Date.now(),week=weekOf(now),stale=now-26*weekMS;
 const name=label(body.name,18),title=label(body.title,28);
 if((op==='create'||op==='join')&&!name)return fail(400,'Use a nickname of 2–18 letters or numbers. Spaces, dots, dashes and underscores are allowed.');
 if(op==='create'&&!title)return fail(400,'Use a league name of 2–28 characters starting with a letter or number.');
 if(op==='cup'){
   if(!account)return fail(401,'Sign in to run a tournament.');
   if(body.week!==week)return fail(409,'Refresh to start the current tournament.');
   if(![0,1,2].includes(body.final as number))return invalid();
 }
 if(op==='score'){
   if(body.week!==week)return fail(409,'A new week has begun. Race the current City Cup.');
   if(!validResult(body,week))return fail(400,'This time does not match the current course.');
 }
 // A seat is scoped to one group and one signed-in account. Legacy seats
 // convert on first use of the original browser pass, never on invite alone.
 const id=await digest('league/'+invite),legacy=await digest('member/'+id+'/'+token);
 const auth=account?await digest('crew/'+id+'/'+account):legacy;
 const db=env.DB;
 const response=(l:League,me:Member,revision:number)=>Response.json({
   week,revision,title:l.name,me:me.seat,captain:l.members[0].seat,
   cups:(l.cups||[]).filter(c=>c.week>=week-1&&c.week<=week),
   members:l.members.map(m=>({
     seat:m.seat,name:m.name,weeks:Object.fromEntries(Object.entries(m.weeks).filter(([w])=>+w>=week-8&&+w<=week))
   }))
 },{headers});
 try{
   if(op==='create'){
     const first={auth,seat:1,name,weeks:{}},l={name:title,sequence:1,members:[first]};
     const row=await db.prepare('INSERT OR IGNORE INTO office_leagues(id,data,revision,updated) VALUES(?,?,1,?) RETURNING revision').bind(id,JSON.stringify(l),now).first<{revision:number}>();
     if(row){
       // Opportunistic, bounded removal of inactive boards.
       if(Math.random()<.05)await db.prepare('DELETE FROM office_leagues WHERE id IN (SELECT id FROM office_leagues WHERE updated<? LIMIT 24)').bind(stale).run().catch(()=>{});
       return response(l,first,1);
     }
   }
   // Optimistic compare-and-swap keeps simultaneous joins and finishes from
   // overwriting the other players. Repeating a failed request is safe.
   for(let attempt=0;attempt<5;attempt++){
     const row=await db.prepare('SELECT data,revision FROM office_leagues WHERE id=? AND updated>=?').bind(id,stale).first<Row>();
     if(!row)return fail(404,'League not found or inactive for six months.');
     const l=JSON.parse(row.data) as League;
     let me=l.members.find(m=>m.auth===auth);
     let migrating=false;
     if(account&&!me){
       me=l.members.find(m=>m.auth===legacy);
       if(me){me.auth=auth;migrating=true}
     }
     if(op==='create'&&!me)return fail(409,'Unable to create league. Try again.');
     if(op==='join'&&!me){
       if(l.members.length>=maxDrivers)return fail(409,'This league already has 16 drivers.');
       if(l.members.some(m=>m.name.toLowerCase()===name.toLowerCase()))return fail(409,'That nickname is taken. Try another.');
       me={auth,seat:++l.sequence,name,weeks:{}};
       l.members.push(me);
     }else if(!me)return fail(403,'This browser is no longer a member.');
     else if(op==='read'||op==='join'||op==='create'){
       if(!migrating)return response(l,me,row.revision);
     }
     else if(op==='leave'){
       l.members=l.members.filter(m=>m.auth!==auth);
       for(const cup of l.cups||[])cup.seats=cup.seats.map(seat=>seat===me!.seat?0:seat);
     }
     else if(op==='cup'){
       if(me.seat!==l.members[0].seat)return fail(403,'Only the crew captain can open the tournament.');
       if(l.members.length<2)return fail(409,'Invite another driver to start the tournament.');
       const current=l.cups?.find(c=>c.week===week);
       if(current){
         if(current.final!==body.final)return fail(409,'This week’s grid is already locked.');
         return response(l,me,row.revision);
       }
       if(body.revision!==row.revision)return fail(409,'The crew changed. Refresh and confirm the new grid.');
       // Freeze slots once per week. Every match uses the same validated
       // bests as the weekly board, without additional writes per stage.
       l.cups=[{week,final:body.final as number,seats:l.members.map(m=>m.seat)},...(l.cups||[]).filter(c=>c.week===week-1)];
     }
     else {
       const stage=body.stage as number,cs=body.cs as number;
       const scores=me.weeks[week]??=[0,0,0];
       if(!scores[stage]||scores[stage]>cs)scores[stage]=cs;
       else if(!migrating)return response(l,me,row.revision);
     }
     for(const m of l.members)for(const key of Object.keys(m.weeks))if(+key<week-8)delete m.weeks[key];
     const updated=l.members.length?
       await db.prepare('UPDATE office_leagues SET data=?,revision=revision+1,updated=? WHERE id=? AND revision=? RETURNING revision').bind(JSON.stringify(l),now,id,row.revision).first<{revision:number}>():
       await db.prepare('DELETE FROM office_leagues WHERE id=? AND revision=? RETURNING revision').bind(id,row.revision).first<{revision:number}>();
     if(updated)return op==='leave'?Response.json({left:true},{headers}):response(l,me,updated.revision);
   }
   return fail(503,'Another driver just updated the board. Please retry.');
 }catch{return unavailable()}
}
