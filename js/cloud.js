// Saved games live in the browser first. Where the page has private storage of its own, a copy goes there too,
// so that clearing the browser, or moving to another computer, does not lose the game.
import { S, load, save, putRaw } from './state.js';

const IDS = ['1', '2', '3'], GAP = 40000, MAX = 240000; // a document may hold 256 KiB
let col = null, ready = false, off = false; const next = {}, last = {}, busy = {}, hold = {};
export const cloud = { state: 'none' };

export async function initCloud(playing, news) {
  if (!window.claude?.use) return;
  save.cloud = (n, t) => { if (!IDS.includes(n)) return; next[n] = t; pump(n); };
  try {
    cloud.state = 'wait'; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = await user?.id(); if (!db || !id) { cloud.state = 'none'; off = true; return; }
    col = db.collection('data/users/' + id);
    // Only trust an answer that the store itself has confirmed.
    const snap = await new Promise((ok, no) => { let stop = null, done = false; stop = col.onSnapshot(s => { if (s.metadata.fromCache || done) return; done = true; ok(s); setTimeout(() => stop?.()); }, no); });
    const far = {}; for (const d of snap.docs) if (IDS.includes(d.id.replace('slot', ''))) { const b = d.data(); if (typeof b?.t === 'string' && b.when > 0) far[d.id.replace('slot', '')] = b; }
    let fresh = 0; for (const n of IDS) {
      const f = far[n], here = load(n); if (!f) { if (here) next[n] = JSON.stringify(here); continue; }
      if (here && here.when >= f.when) { if (here.when > f.when) next[n] = JSON.stringify(here); continue; }
      if (playing(n) || (here && S?.slot === n)) { // a new game was begun here before the answer came: keep both
        const free = IDS.find(k => !far[k] && !load(k)); if (free) { putRaw(free, f.t); next[free] = f.t; fresh++; } else hold[n] = 1; continue;
      }
      putRaw(n, f.t); fresh++;
    }
    ready = true; cloud.state = 'ready'; IDS.forEach(pump); if (fresh) news();
  } catch (e) { cloud.state = 'none'; off = true; console.warn('Saved games stay in this browser only.', e?.code || e?.message || e); }
}

async function pump(n, now) { // one write at a time for each game, and not too often
  if (!ready || off || busy[n] || hold[n] || !next[n]) return; const wait = GAP - (Date.now() - (last[n] || 0)); if (wait > 0 && !now) { busy[n] = 1; setTimeout(() => { busy[n] = 0; pump(n, true); }, wait); return; }
  const t = next[n]; delete next[n]; if (t.length > MAX) return; busy[n] = 1; let when = 0; try { when = JSON.parse(t).when || Date.now(); } catch { }
  try { await col.doc('slot' + n).set({ t, when }); last[n] = Date.now(); } catch (e) { if (['invalid_argument', 'quota_exceeded', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(e?.code)) { off = true; cloud.state = 'none'; } else { next[n] ||= t; last[n] = Date.now(); } }
  busy[n] = 0; if (next[n]) pump(n);
}
