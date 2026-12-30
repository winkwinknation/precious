// The voices. Everything that people say is recorded line by line, and the text on the screen finds its recording here.
// voice/index.json says who speaks with which voice, and where in the file of that voice each line lies. Only the piece that is needed is fetched. voice\tools makes the files.
// Without the folder, or for a line that has not been recorded, everything stays as it was: soft notes while the text appears.
import { actx, voiceOut, duck, vol } from './audio.js';

const base = new URL('../voice/', import.meta.url), have = new Map(); let I = null, asked = null, run = 0, live = [], on = false;
export const mouth = { shut: false }; // true once somebody has finished a line and is waiting for your answer (people.js)
export const speaking = () => on, any = () => !!I;
export function ready() { return asked ||= fetch(new URL('index.json?' + (window.__build || Date.now()), base)).then(r => r.ok ? r.json() : null).then(j => { if (!j) return; j.rx = j.rx.map(r => new RegExp('^(?:' + r + ')$')); for (const v of Object.values(j.v)) { let a = 0; v.at = v.n.map(n => { const b = a; a += n; return b; }); v.t = {}; for (const q of v.k.split(' ')) { const [h, n] = q.split(':'); v.t[h] = n.split(',').map(Number); } } I = j; }).catch(() => { }); }

// The same three steps as in voice\tools\say.py
const plain = t => t.replace(/[\u2019\u2018]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2026/g, '...').replace(/\s+/g, ' ').trim();
const cut = t => (t.match(/.+?(?:[.!?:]+["')]*(?=\s|$)|$)/g) || []).map(s => s.trim()).filter(Boolean);
const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return (h >>> 0).toString(36); };
const one = L => L[Math.floor(Math.random() * L.length)];
// The recordings for a text: the whole of it, or else the longest stretches of sentences that there are
export function find(v, text) {
  const t = plain(text), w = v.t[hash(t)]; if (w) return [one(w)]; const S = cut(t), out = [];
  for (let i = 0; i < S.length;) { let n = 0; for (let j = S.length; j > i && !n; j--) { const q = S.slice(i, j).join(' '), h = v.t[hash(q)] || v.a.find(a => I.rx[a[0]].test(q))?.[1]; if (h) { out.push(one(h)); n = j - i; } } i += n || 1; }
  return out;
}
export const voiceOf = (name, o = {}) => I && I.v[o.v || I.who[plain(name)]];

async function piece(v, n) {
  const k = v.f + n; if (have.has(k)) return have.get(k); const a = v.at[n], b = a + v.n[n];
  const p = (async () => {
    let d = v.all?.slice(a, b); if (!d) { const r = await fetch(new URL(v.f, base), { headers: { Range: `bytes=${a}-${b - 1}` } }); if (!r.ok) throw 0; d = await r.arrayBuffer(); if (r.status !== 206) { v.all = d; d = d.slice(a, b); } }
    return actx().decodeAudioData(d);
  })(); have.set(k, p); p.catch(() => have.delete(k)); if (have.size > 40) have.delete(have.keys().next().value); return p;
}
export const pitch = { k: 1 }; // everybody sounds like a mouse, or like a bear (pofx.js)
// Says the text, if it has been recorded. Tells you whether it has. Whatever was being said before stops.
export function speak(name, text, o = {}) {
  hush(); mouth.shut = false; const c = actx(); if (!c || !vol.voice || !vol.master) return false; if (!I) { ready(); return false; }
  const v = voiceOf(name, o), L = v ? find(v, text) : []; if (!L.length) return false;
  const my = run; on = true; const P = L.map(n => piece(v, n)); (async () => {
    let at = 0, last; for (const p of P) { const b = await p; if (my !== run) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = pitch.k; s.connect(g); g.connect(voiceOut()); at = Math.max(at, c.currentTime + .03); s.start(at); at += b.duration / pitch.k + .06; live.push([s, g]); duck(.5); last = s; }
    last.onended = () => { if (my === run) end(); }; const x = Math.max(...L) + 1; if (x < v.n.length) piece(v, x).catch(() => { }); // most likely the next thing they say
  })().catch(() => { if (my === run) end(); }); return true;
}
function end() { on = false; live = []; mouth.shut = true; duck(1); }
// Stops it: when you tap a second time, give your answer, or walk away. open: the conversation goes on, but nobody is talking
export function hush(open) { run++; const c = actx(); for (const [s, g] of live) { g.gain.setTargetAtTime(0, c.currentTime, .02); try { s.stop(c.currentTime + .12); } catch { } } live = []; if (on) duck(1); on = false; mouth.shut = !!open; }
