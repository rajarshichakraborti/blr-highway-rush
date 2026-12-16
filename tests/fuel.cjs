'use strict';
// A saved fuel level from older clients must never limit a v42 drive.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const entry = fs.readFileSync('index.html','utf8');
assert.doesNotMatch(entry, /(?:src|href)="fuel\.(?:js|css)/);
const source = fs.readFileSync('game.html', 'utf8');
assert.match(source, /src="service\.js"/);
assert.doesNotMatch(source, /(?:src|href)="fuel\.(?:js|css)/);
for (const file of ['damage.js','service.js']) {
  assert.ok(fs.readFileSync(file).equals(fs.readFileSync('site/public/'+file)), file+' diverged from the game source');
}
process.chdir('site');
require('../site/scripts/service.cjs');
