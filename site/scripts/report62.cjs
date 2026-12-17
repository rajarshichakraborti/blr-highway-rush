'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {Miniflare}=require('miniflare');
const js=require('esbuild').buildSync({entryPoints:['worker/insights62.ts'],bundle:true,write:false,format:'cjs',define:{'import.meta.env.DEV':'false'}}).outputFiles[0].text;
const api=Function('module',js+';return module.exports.roadInsights')({});
const mf=new Miniflare({modules:true,script:"export default {fetch(){return new Response()}}",d1Databases:['DB'],compatibilityDate:'2026-05-15'});
(async()=>{
 const DB=await mf.getD1Database('DB');
 for(const sql of fs.readFileSync('drizzle/0006_crazy_warlock.sql','utf8').split('--> statement-breakpoint'))await DB.prepare(sql).run();
 const origin='https://game.test';
 const post=(metric,headers={})=>api(new Request(origin+'/api/insights',{method:'POST',headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify({metric})}),{DB});
 for(const m of ['visit','road-nice','roam2','first','contact','d7'])assert.equal((await post(m)).status,200);
 assert.equal((await post('road-nice',{'oai-authenticated-user-id':'driver','oai-authenticated-user-email':'private@example.test'})).status,200);
 assert.equal((await post('unknown')).status,400);assert.equal((await post('visit',{origin:'https://elsewhere.test'})).status,403);
 const data=await (await api(new Request(origin+'/api/insights'),{DB})).json();
 assert.equal(data.rows.filter(r=>r.channel==='guest').length,6);
 assert.equal(data.rows.filter(r=>r.channel==='account').length,1);
 assert.ok(!JSON.stringify(data).includes('private@'));
 const view=Function('routes',fs.readFileSync('public/insights62.js','utf8')+';return insights62.view')([{id:'nice',name:'NICE Road'}]);
 const body=view(data);assert.ok(body.includes('NICE Road')&&body.includes('Guest starts<b>2'));
 console.log('PASS aggregate dashboard, origin guard, access separation and no player identifiers')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose())
