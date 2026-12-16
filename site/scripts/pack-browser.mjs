// Run from the project root, or from the GitHub Pages checkout.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
import { packEntry } from './pack-entry.mjs';
const native=existsSync('public/data.js'), base=native?'public/':'', checking=process.argv.includes('--check');
const read=file=>readFileSync(file,'utf8');
function put(file,bytes) {
  if (checking) assert.equal(read(file)===bytes,true,'Regenerate '+file+' with node scripts/pack-browser.mjs');
  else writeFileSync(file,bytes);
}
const source=read('game.html');
const {html,groups}=packEntry(source);
const tags=page=>[...page.matchAll(/(?:src|href)="([\w-]+\.(?:js|css))"/g)].map(m=>m[1]);
assert.deepEqual(tags(html).flatMap(f=>groups.get(f)||[f]),tags(source),'load order');
for(const [name,list] of groups){
  const js=name.endsWith('.js');
  const contents=list.map(file=>'/* '+file+' */\n'+read(base+file)).join(js?'\n;\n':'\n');
  if(js)new Script(contents,{filename:name});
  put(base+name,contents);
}
if(!native){
  const stamp=page=>page.replace(/"([\w-]+\.(?:js|css))"/g,(_,file)=>'"'+file+'?v='+createHash('sha256').update(read(file)).digest('hex').slice(0,10)+'"');
  put('index.html',stamp(html));
  const invite=html.replace('BLR Highway Rush · Bengaluru & Delhi','Silk Board in 60 seconds? · BLR Highway Rush')
    .replace('property="og:title" content="BLR Highway Rush"', 'property="og:title" content="Can you cross Silk Board in under a minute?"')
    .replace('Take a second-hand Audi around Bangalore. Race the flyovers, drive in the monsoon or try to beat a friend’s time.', 'Take a Stage 1 Audi A4 from Ragigudda to Silk Board in BLR Highway Rush. Play on your phone or laptop.')
    .replace('<script src="rush-road.js', '<script src="silk-board.js"></script>\n<script src="rush-road.js');
  put('silk-board.html',stamp(invite));
}
console.log('Browser scripts and styles:',tags(source).length,'→',tags(html).length);
