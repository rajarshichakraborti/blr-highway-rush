// Export the playable client. The GitHub-only billboard feed stays independent.
import {readdirSync, readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const check = process.argv.includes('--check');
function sync(source, target) {
  const bytes = readFileSync(source);
  if (check) assert.ok(readFileSync(target).equals(bytes), 'Run node scripts/sync-pages.mjs to refresh ' + target);
  else { mkdirSync(dirname(target), {recursive:true}); writeFileSync(target, bytes); }
}
function walk(dir = '') {
  for (const entry of readdirSync(join('site/public', dir), {withFileTypes:true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.isFile() && !/^(billboards\.json|rush-.*\.js|rush-ui\.css)$/.test(path)) {
      sync(join('site/public', path), path);
    }
  }
}
walk();
sync('site/game.html', 'game.html');
sync('site/scripts/pack-entry.mjs', 'scripts/pack-entry.mjs');
await import('./pack-browser.mjs');
