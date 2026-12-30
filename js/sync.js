import { GAME } from './title.js';
// The same saved games on every device, without anybody having to carry them. They are kept in one unlisted gist on the
// player's own GitHub account. The player makes the key for it on GitHub, and it may do nothing but write gists.
// Nothing here ever replaces a game that has been played on since the devices last agreed: both are kept, or the player is asked.
import { S, load, save, putRaw, slots } from './state.js';

const API = 'https://api.github.com', IDS = ['1', '2', '3'], KEY = 'precious.sync', PAIR = 'precious.pair', GAP = 120000, MARK = 'precious.json', file = n => `precious-${n}.json`, ABOUT = `Saved games of ${GAME}. The game looks after this by itself.`;
const read = k => { try { return JSON.parse(slots.store?.getItem(k) || 'null'); } catch { return null; } }, write = (k, v) => { try { v ? slots.store.setItem(k, JSON.stringify(v)) : slots.store.removeItem(k); } catch { } };
let D = read(KEY), dirty = new Set(), checked = 0, last = 0, timer = 0, busy = null, live = () => false, news = () => { };
// state: none, wait, ready, away (GitHub cannot be reached) or bad (the key is not accepted any more). clash: a game that went on in two places
export const sync = { state: D?.t ? 'wait' : 'none', at: 0, clash: null, first: null, get who() { return D?.who || ''; }, get can() { return !!slots.store && !window.claude?.use; }, get on() { return !!D?.t; } };
const keep = () => write(KEY, D), text = n => { const s = load(n); return s && JSON.stringify(s); };

async function api(path, o = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 20000), body = o.body && JSON.stringify(o.body), k = o.k ?? D?.t;
  try {
    const r = await fetch(API + path, { method: o.m || 'GET', headers: { Accept: 'application/vnd.github+json', ...(k ? { Authorization: 'Bearer ' + k } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body, cache: o.m ? 'no-store' : 'no-cache', signal: c.signal, keepalive: !!o.last && (body?.length || 0) < 60000 });
    if (!r.ok) { const m = (await r.json().catch(() => null))?.message || '', e = new Error(`GitHub answered ${r.status}. ${m}`); e.status = r.status === 403 && /rate limit|abuse/i.test(m) ? 429 : r.status; throw e; } return r.status === 204 ? null : await r.json();
  } finally { clearTimeout(t); }
}
const failed = e => { if (!sync.on) return; sync.state = e.status === 401 || ((e.status === 403 || e.status === 404) && e.write) ? 'bad' : 'away'; console.warn('Saved games are not being shared right now.', e.message); news(); };
const seal = async q => { try { return await q; } catch (e) { e.write = 1; throw e; } };

async function there() { // what the other devices left
  const g = await api('/gists/' + D.g), far = {}; for (const n of IDS) { const f = g.files?.[file(n)]; if (!f) continue; try { const s = f.truncated ? null : JSON.parse(f.content); far[n] = s?.v === 1 && s.when > 0 ? { when: s.when, t: f.content, s } : { bad: 1 }; } catch { far[n] = { bad: 1 }; } } if (g.owner?.login) D.who = g.owner.login; checked = Date.now(); return far;
}
async function push(up, end) { // up: slot -> text
  const L = Object.keys(up); if (!L.length) return; const at = {}, files = {}; for (const n of L) { at[n] = JSON.parse(up[n]).when; files[file(n)] = { content: up[n] }; dirty.delete(n); } D.sent = { ...D.sent, ...at }; keep();
  try { await seal(api('/gists/' + D.g, { m: 'PATCH', body: { files }, last: end })); } catch (e) { L.forEach(n => dirty.add(n)); throw e; } D.base = { ...D.base, ...at }; last = Date.now(); keep();
}
const free = far => IDS.find(n => !far?.[n] && !load(n) && !live(n));
async function agree() {
  D = read(KEY) || D; if (!D) return; D.base ||= {}; if (!D.g) await home(); let far; try { far = await there(); } catch (e) { if (e.status !== 404) throw e; await home(); D.base = {}; far = await there(); } // somebody deleted the gist: start another
  const up = {}; let fresh = 0; sync.clash = null;
  for (const n of IDS) {
    const f = far[n], h = load(n), b = D.base[n]; if (f?.bad) continue; if (!f) { if (h) up[n] = JSON.stringify(h); continue; } if (!h) { if (!live(n)) { putRaw(n, f.t); D.base[n] = f.when; fresh++; } continue; } if (h.when === f.when) { D.base[n] = f.when; continue; }
    const here = h.when !== b, away = f.when !== b && f.when !== D.sent?.[n]; if (!away) { up[n] = JSON.stringify(h); continue; }
    if (live(n)) { sync.clash = { n, f, h, here, live: true }; continue; } if (!here) { putRaw(n, f.t); D.base[n] = f.when; fresh++; continue; }
    const k = free({ ...far, ...up }); if (!k) { sync.clash ||= { n, f, h, here, live: false }; continue; } const old = f.when > h.when ? JSON.stringify(h) : f.t; putRaw(k, old); up[k] = old; if (f.when > h.when) { putRaw(n, f.t); D.base[n] = f.when; } else { up[n] = JSON.stringify(h); } sync.moved = { n, k }; fresh++;
  }
  if (!sync.on) return; keep(); await push(up); sync.state = 'ready'; sync.at = Date.now(); news(fresh);
}
export function run() { if (!sync.on) return Promise.resolve(); clearTimeout(timer); timer = 0; return busy ||= agree().catch(failed).finally(() => { busy = null; if (dirty.size) plan(); }); }
function plan() { if (timer || !sync.on || document.hidden) return; timer = setTimeout(() => { timer = 0; run(); }, Math.max(4000, GAP - (Date.now() - last))); }
// Put away, or closed: there may be no time to look first, so only do that if the last look is old.
export function flush() { if (!sync.on || !dirty.size) return; if (busy || sync.clash || !D.g || Date.now() - checked > 600000 || sync.state !== 'ready') { run(); return; } const up = {}; for (const n of dirty) { const t = text(n); if (t) up[n] = t; } busy = push(up, true).then(() => { sync.at = Date.now(); }, failed).finally(() => { busy = null; }); }

export function initSync(playing, tell) {
  live = playing; news = tell; if (!sync.can) { sync.state = 'none'; return; } save.cloud = n => { if (!IDS.includes(n) || !sync.on) return; dirty.add(n); plan(); };
  const p = read(PAIR); if (p && sync.on) { write(PAIR, null); api('/gists/' + p, { m: 'DELETE' }).catch(() => { }); } sync.first = run();
  document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(flush); else if (Date.now() - checked > 5000) run(); }); addEventListener('pagehide', flush); addEventListener('online', run);
}
// The player has said which of the two to go on with. The other one goes to an empty place, if there is one.
export function settle(far) {
  if (!sync.clash) return; const { n, f, here } = sync.clash, k = free(null), h = text(n); if (far) { if (here && k && h) putRaw(k, h); putRaw(n, f.t); } else if (k) putRaw(k, f.t); D.base[n] = f.when; if (k) delete D.base[k]; keep(); sync.clash = null; dirty.add(n); return run();
}
export const spare = () => free(null);

// ---------- linking ----------
const WHY = { 401: 'GitHub did not accept that key. Copy it again, all of it.', 403: 'That key is not allowed to write gists. Make a new one with the button above.', 404: 'That key is not allowed to write gists. Make a new one with the button above.' }, why = e => new Error(WHY[e.status] || (e.status ? `GitHub said no (${e.status}). Try again in a minute.` : 'GitHub could not be reached. Are you online?'));
export const KEYPAGE = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: `${GAME} saved games`, description: `Lets the game ${GAME} keep your saved games in a gist, so that they are the same on every device.`, expires_in: '365', gists: 'write' });
async function home(k = D.t) { // find the gist, or make it
  const L = await api('/gists?per_page=100', { k }); let g = L.find(q => q.files?.[MARK] && !q.public); g = g ? await seal(api('/gists/' + g.id, { m: 'PATCH', k, body: { description: ABOUT } })) : await seal(api('/gists', { m: 'POST', k, body: { description: ABOUT, public: false, files: { [MARK]: { content: JSON.stringify({ about: `Saved games of ${GAME}. Please leave these files as they are.` }) } } } })); if (D) { D.g = g.id; D.who = g.owner?.login || ''; } return g;
}
export async function link(t) { t = t.trim(); await busy; if (!/^(github_pat_|gh[a-z]_)\w{20,}$/.test(t)) throw new Error('That does not look like a key from GitHub. It starts with github_pat_.'); let g; try { g = await home(t); } catch (e) { throw why(e); } const same = D?.g === g.id; D = { t, g: g.id, who: g.owner?.login || '', base: same ? D.base : {}, sent: same ? D.sent : {} }; keep(); sync.state = 'wait'; await run(); }
export function unlink() { D = null; write(KEY, null); sync.state = 'none'; sync.clash = null; dirty.clear(); clearTimeout(timer); timer = 0; news(); }

// The code for the phone works once, and for a quarter of an hour. It holds no key: only where to pick up a locked note, and how to open it.
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const page = () => /\.github\.io$/.test(location.hostname) ? new URL('./', location.href).href.split(/[?#]/)[0] : 'https://winkwinknation.github.io/precious/';
export async function invite() {
  const raw = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), until = Date.now() + 900000, box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify({ t: D.t, g: D.g, who: D.who, until }))));
  let g; try { g = await seal(api('/gists', { m: 'POST', body: { description: `${GAME}: links one device, then deletes itself`, public: false, files: { 'link.txt': { content: b64(iv) + '.' + b64(box) } } } })); } catch (e) { throw why(e); } write(PAIR, g.id);
  return { url: `${page()}#link=${g.id}.${b64(raw)}`, until, used: async () => { try { await api('/gists/' + g.id); return false; } catch (e) { if (e.status === 404) { write(PAIR, null); return true; } return false; } }, end: () => { if (read(PAIR) === g.id) write(PAIR, null); return api('/gists/' + g.id, { m: 'DELETE' }).catch(() => { }); } };
}
export const linkIn = t => /#link=([0-9a-f]{16,40})\.([\w-]{22})/.exec(t || '');
export async function accept(m) { // m: from linkIn. Answers with whose games these are, and a way to say yes
  let q; try { const g = await api('/gists/' + m[1], { k: '' }), [iv, box] = g.files['link.txt'].content.trim().split('.').map(un64), k = await crypto.subtle.importKey('raw', un64(m[2]), 'AES-GCM', false, ['decrypt']); q = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, k, box))); } catch (e) { throw new Error(!e.status && e.name !== 'OperationError' && !navigator.onLine ? 'GitHub could not be reached. Are you online?' : 'That code has been used already, or it is too old. Make a new one on your computer.'); }
  if (!q.t || !q.g || q.until < Date.now()) throw new Error('That code is too old. Make a new one on your computer.');
  return { who: q.who, yes: async () => { await busy; const same = D?.g === q.g; D = { t: q.t, g: q.g, who: q.who, base: same ? D.base : {}, sent: same ? D.sent : {} }; keep(); sync.state = 'wait'; api('/gists/' + m[1], { m: 'DELETE' }).catch(() => { }); await run(); } };
}

// ---------- by hand ----------
const pipe = async (u, f) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer());
export async function pack(n) { const t = text(n); return t && 'PRECIOUS1.' + b64big(await pipe(new TextEncoder().encode(t), new CompressionStream('deflate-raw'))); }
const b64big = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export async function unpack(t) { const m = /PRECIOUS1\.([\w-]+)/.exec((t || '').replace(/\s+/g, '')); if (!m) throw new Error('There is no game in that. It should start with PRECIOUS1.'); try { const s = JSON.parse(new TextDecoder().decode(await pipe(un64(m[1]), new DecompressionStream('deflate-raw')))); if (s.v !== 1 || !(s.day > 0) || !Number.isFinite(s.money) || typeof s.ore !== 'object' || !Array.isArray(s.items)) throw 0; return s; } catch { throw new Error('Part of that game is missing. Copy it again, all of it.'); } }
export function bring(n, s) { s.when = Date.now(); s.slot = n; const t = JSON.stringify(s); putRaw(n, t); save.cloud?.(n, t); if (sync.on) run(); }
