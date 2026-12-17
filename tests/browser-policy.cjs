'use strict';
// Verify the policy before scripts load in every published entry point.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||'.';
const site=fs.existsSync(path.join(base,'../game.html'));
const entries=site?['../game.html']:['game.html','index.html','silk-board.html'];
for (const file of entries) {
 const s=fs.readFileSync(path.join(base,file),'utf8');
 const match=s.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/i);
 assert.ok(match && match.index<s.indexOf('<script') && match.index<s.indexOf('<link'));
 const directives=new Map(match[1].split(';').map(row=>{const [name,...values]=row.trim().split(/\s+/);return [name,values]}));
 for(const key of ['base-uri','default-src','object-src','form-action','script-src-attr'])assert.deepEqual(directives.get(key),["'none'"]);
 assert.deepEqual(directives.get('script-src'),["'self'"]);
 assert.deepEqual(directives.get('media-src'),["'self'",'blob:']);
 const requests=directives.get('connect-src');
 assert.deepEqual(requests,["'self'","https://api.reclaim.city/traffic/v1/","https://api.open-meteo.com/v1/forecast","https://rajarshichakraborti.github.io/blr-highway-rush/billboards.json","https://ring-rush-india.raj-chakraborti.chatgpt.site/api/"]);
 assert.match(s,/<meta name="referrer" content="no-referrer">/);
 let n=0;
 for(const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
   assert.equal(m[2].trim(),'');
   const src=m[1].match(/^ src="([a-z0-9_-]+\.js)(?:\?v=[a-z0-9-]+)?"$/i);
   assert.ok(src && fs.existsSync(path.join(base,src[1])));
   n++;
 }
 assert.match(s,/<script src="page52\.js/);
 if(file.endsWith('game.html'))assert.ok(n>30);else assert.equal(n,file==='index.html'?12:13);
 console.log('PASS',file,n,'local scripts, browser policy, audio, network and referrer checks');
}
