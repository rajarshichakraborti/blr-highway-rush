// These identity headers are supplied by the Sites authentication boundary.
// Never fall back to a client ID, a browser cookie, or a value in the save.
import { readObject } from './protection';

const maxBytes = 128 * 1024;
const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  'Vary': 'Origin, Cookie',
};
const objectKeys = new Set([
  'careerV1', 'records', 'missionTimes', 'wins', 'driver-v1', 'rush-passport-1', 'rush-events-v1','rush-weekly-v60','crew59v1','district58','recent65','collection96','night98','india100',
]);
const indexKeys = new Set(['car', 'stage', 'route', 'solo-clean-v1']);
const plain = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
const count = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

export function playerId(request: Request): string | null {
  const id = request.headers.get('oai-authenticated-user-id')?.trim();
  const email = request.headers.get('oai-authenticated-user-email')?.trim();
  // Reject missing and multiple identities. Email gates sign-in only.
  if (!id || !email || id.length > 512 || /[,\s]/.test(id) || email.includes(',')) return null;
  return id;
}

async function accountKey(id: string) {
  const input = new TextEncoder().encode('highway-rush/player-save/v1/' + id);
  const hash = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}

// Save slots are the native JSON values written by the game. In particular,
// room passes, league invites, leaderboard credentials and settings stay out.
function slot(key: string, value: unknown): boolean {
  if (objectKeys.has(key)) return plain(value);
  if (indexKeys.has(key)) return count(value);
  if (key === 'trip') return value === null || plain(value);
  if (key === 'driveLog') return Array.isArray(value);
  if (key === 'cleanChallenge') return typeof value === 'boolean';
  const calendar = /^(daily-|cup-v1-)(20\d{2}-\d{2}-\d{2})$/.exec(key);
  if (calendar) {
    const date = Date.parse(calendar[2]);
    if (!Number.isFinite(date) || new Date(date).toISOString().slice(0,10) !== calendar[2]) return false;
    return calendar[1] === 'daily-' ? plain(value) : Array.isArray(value);
  }
  if (/^arcade-v1-[0-2]-[a-z0-9]{1,30}$/.test(key)) return count(value);
  if (/^cleanBest-[a-z0-9][a-z0-9_-]{0,70}-(short|long)-(empty|light|normal|jam|live(@([01]?\d|2[0-3]))?)$/.test(key))
    return count(value);
  return false;
}

// Block prototype properties at every depth, as well as markup and control
// characters. Limit depth before stringifying, including when reading old rows.
function safe(value: unknown, depth = 0): boolean {
  if (depth > 12) return false;
  if (value === null || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return !/[<>\x00-\x1f\x7f]/.test(value);
  if (Array.isArray(value)) return value.every(item => safe(item, depth + 1));
  return plain(value) && Object.keys(value).every(k =>
    k !== '__proto__' && k !== 'prototype' && k !== 'constructor' && !Object.hasOwn(Object.prototype, k) &&
    /^[a-zA-Z0-9_@./-]{1,128}$/.test(k) && safe(value[k], depth + 1));
}

function valid(data: unknown): data is Record<string, unknown> {
  if (!plain(data)) return false;
  const keys = Object.keys(data);
  return keys.length <= 300 && keys.every(k => slot(k, data[k])) && safe(data);
}

export async function saves(request: Request, env: Cloudflare.Env): Promise<Response> {
  const send = (value: unknown, status = 200) => Response.json(value, {status, headers: privateHeaders});
  const fail = (status: number, error: string) => send({error}, status);
  const id = playerId(request);
  if (!id) return fail(401, 'Sign in to access game progress.');
  const read = request.method === 'GET';
  if (!read && request.method !== 'POST') return fail(405, 'Use GET or POST.');
  const origin = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');
  if (((!read || origin !== null) && origin !== new URL(request.url).origin) || (site && site !== 'same-origin'))
    return fail(403, 'Use this game on its original site.');
  const db = env.DB;
  const unavailable = () => fail(503, 'Progress unavailable. Please retry.');
  const invalid = () => fail(400, 'Invalid game save.');
  const conflict = () => fail(409, 'The account or save changed. Reload your progress.');
  if (!db) return unavailable();
  try {
    const account = await accountKey(id);
    if (read) {
      const row = await db.prepare('SELECT revision,data FROM player_saves WHERE account=?')
        .bind(account).first<{revision:number,data:string}>();
      if (!row) return send({revision: 0, data: {}, account});
      const data: unknown = JSON.parse(row.data);
      if (!count(row.revision) || !row.revision || !valid(data)) return unavailable();
      return send({revision: row.revision, data, account});
    }
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
      return fail(415, 'Send JSON.');
    if (Number(request.headers.get('content-length')) > maxBytes) return fail(413, 'Game save too large.');
    const body = await readObject(request, maxBytes);
    if (!body || Object.keys(body).length !== 3 || !Object.hasOwn(body, 'account')) return invalid();
    if (body.account !== account) return conflict();
    const {revision, data} = body;
    if (!count(revision) || revision >= Number.MAX_SAFE_INTEGER || !valid(data)) return invalid();
    const json = JSON.stringify(data);
    if (new TextEncoder().encode(json).byteLength > maxBytes) return fail(413, 'Game save too large.');
    // A create can only win an empty slot. An update must match the exact
    // prior revision. Both paths are one atomic D1 statement.
    const write = revision === 0
      ? db.prepare('INSERT INTO player_saves(account,revision,data,updated) VALUES(?,1,?,?) ON CONFLICT(account) DO NOTHING RETURNING revision')
          .bind(account, json, Date.now())
      : db.prepare('UPDATE player_saves SET revision=revision+1,data=?,updated=? WHERE account=? AND revision=? RETURNING revision')
          .bind(json, Date.now(), account, revision);
    const row = await write.first<{revision:number}>();
    return row ? send({revision: row.revision, account}) : conflict();
  } catch {
    return unavailable();
  }
}
