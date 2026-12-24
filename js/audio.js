// Sound effects and ambience are synthesised. The music is recorded, and streams from music/ one track at a time. If a recording will not load, a slow generated score plays instead.
import { clamp, RNG } from './core.js';
let ctx = null, master, sfxBus, musBus, ambBus, recBus, verb, noiseBuf; const loops = {}; const rnd = Math.random;
export const vol = { master: .8, music: .5, sfx: .9 };
export function startAudio() {
  if (ctx) { ctx.resume?.(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { ctx = new AC(); } catch { return; }
  const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ctx.destination);
  master = G(vol.master); master.connect(comp); sfxBus = G(vol.sfx); musBus = G(vol.music); ambBus = G(.8); [sfxBus, musBus, ambBus].forEach(b => b.connect(master));
  const L = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, L, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / L, 3.2); } verb = ctx.createConvolver(); verb.buffer = ir; const vg = G(.35); verb.connect(vg); vg.connect(master); const ms = G(.55); musBus.connect(ms); ms.connect(verb); recBus = G(vol.master * vol.music); recBus.connect(ctx.destination); // recordings go round the compressor and the echo
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
}
export function setVol() { if (!ctx) return; master.gain.setTargetAtTime(vol.master, ctx.currentTime, .05); sfxBus.gain.setTargetAtTime(vol.sfx, ctx.currentTime, .05); musBus.gain.setTargetAtTime(vol.music, ctx.currentTime, .05); recBus.gain.setTargetAtTime(vol.master * vol.music, ctx.currentTime, .05); }
const now = () => ctx.currentTime;
function tone(f, g, dur, o = {}) { const t = now() + (o.at || 0), s = ctx.createOscillator(), e = ctx.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + dur); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + (o.att || .002)); e.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(e); e.connect(o.bus || sfxBus); if (o.wet) { const w = ctx.createGain(); w.gain.value = o.wet; e.connect(w); w.connect(verb); } s.start(t); s.stop(t + dur + .05); }
function noise(f, q, g, dur, o = {}) { const t = now() + (o.at || 0), s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur); b.Q.value = q; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + (o.att || .002)); e.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(e); e.connect(o.bus || sfxBus); if (o.wet) { const w = ctx.createGain(); w.gain.value = o.wet; e.connect(w); w.connect(verb); } s.start(t, rnd() * 1.5); s.stop(t + dur + .05); }
const S = {
  hammer(p = 1) { const f = (620 + rnd() * 60) * p; [1, 2.76, 5.4, 8.93].forEach((k, i) => tone(f * k, .2 / (i + 1), .55 / (i * .8 + 1), { wet: .3 })); noise(3200, .8, .35, .05); tone(130, .35, .09, { to: 60 }); },
  dull() { tone(170, .4, .12, { to: 70 }); noise(700, 1, .3, .07); }, mallet() { tone(210 + rnd() * 30, .4, .13, { to: 90 }); noise(900, 1.2, .22, .05); tone(1300, .05, .2, { wet: .3 }); },
  pick(wet = .5) { noise(1900 + rnd() * 600, 1.2, .5, .09, { wet }); tone(150 + rnd() * 30, .5, .12, { to: 55, wet }); tone(2600 + rnd() * 500, .09, .16, { wet }); },
  chisel(wet = .5) { noise(3400, 1.6, .3, .05, { wet }); tone(1900 + rnd() * 300, .12, .14, { wet }); }, ore(wet = .5) { S.pick(wet);[1, 1.51, 2.3].forEach((k, i) => tone(1500 * k * (1 + rnd() * .03), .08, .5 - i * .1, { wet: .7 })); },
  rubble() { for (let i = 0; i < 7; i++) noise(500 + rnd() * 1600, 1.4, .16 * rnd() + .05, .06 + rnd() * .06, { at: rnd() * .35, wet: .4 }); },
  crack() { noise(5200, 2, .5, .05, { wet: .6 }); tone(3900, .16, .12, { to: 2100, wet: .6 }); },
  gem() { [0, 4, 7, 12, 16].forEach((n, i) => tone(1046 * 2 ** (n / 12), .1, .9, { at: i * .055, wet: .8 })); }, coin() { tone(4100 + rnd() * 900, .1, .16); tone(6200 + rnd() * 900, .07, .22, { at: .01 }); noise(7000, 2, .06, .03); }, coins(n = 8) { for (let i = 0; i < n; i++) { const t = rnd() * .5; tone(3800 + rnd() * 1600, .07, .16, { at: t }); tone(6000 + rnd() * 1600, .05, .2, { at: t + .01 }); } },
  hiss(d = 1.6) { noise(4200, .5, .5, d, { to: 1400, type: 'highpass', att: .02 }); noise(900, .6, .25, d * .7, { to: 300 }); }, tick() { noise(3000, 3, .16, .025); }, click() { tone(720, .06, .06); noise(2600, 2, .08, .025); }, page() { noise(2400, .7, .12, .16, { to: 5200, att: .04 }); },
  snap() { noise(2600, 2, .3, .03); tone(1400, .14, .09, { to: 900 }); }, set() { tone(2400, .1, .3, { wet: .5 }); noise(5200, 3, .12, .03); }, good() { [0, 7, 12].forEach((n, i) => tone(660 * 2 ** (n / 12), .09, .5, { at: i * .05, wet: .5 })); }, bad() { tone(196, .16, .3, { to: 150, type: 'triangle' }); },
  done() { [0, 4, 7, 11, 14, 19].forEach((n, i) => tone(392 * 2 ** (n / 12), .13, 2.2, { at: i * .11, wet: .9, type: 'triangle' })); }, quest() { [0, 5, 9, 12].forEach((n, i) => tone(349 * 2 ** (n / 12), .13, 1.8, { at: i * .16, wet: .8, type: 'triangle' })); }, bell(f = 196) { [1, 2, 2.4, 3, 4.2, 5.4].forEach((k, i) => tone(f * k, .22 / (i + 1), 4 / (i * .5 + 1), { wet: .8 })); },
  step(k = 'stone') { if (k === 'wood') { tone(120 + rnd() * 30, .14, .08, { to: 70 }); noise(600, 1, .07, .05); } else if (k === 'gravel') { noise(1500 + rnd() * 700, .8, .1, .09); noise(3500, 1, .05, .05, { at: .03 }); } else { noise(1000 + rnd() * 500, 1.1, .1, .05); tone(95, .1, .06, { to: 60 }); } },
  file() { noise(2800 + rnd() * 900, 2.4, .13, .1); }, curl() { noise(4800 + rnd() * 900, 3, .06, .07); }, saw() { noise(1900 + rnd() * 300, 3, .13, .07); }, splash() { noise(1400, .8, .25, .2, { to: 500 }); }, door() { noise(400, 1, .25, .12); tone(90, .3, .16, { to: 50 }); }, voice(p = 1) { const f = (115 + rnd() * 45) * p; tone(f, .05, .09, { type: 'sawtooth', to: f * (.85 + rnd() * .3), bus: sfxBus }); noise(900 * p, 4, .05, .07); },
};
export function sfx(n, ...a) { if (ctx && ctx.state === 'running') try { S[n]?.(...a); } catch { } }
const LOOP = { fire: { f: 420, q: .4, type: 'lowpass', g: .55 }, bellows: { f: 700, q: .8, type: 'bandpass', g: .5 }, grind: { f: 2600, q: 1.4, type: 'bandpass', g: .28, osc: 118 }, buff: { f: 900, q: .8, type: 'bandpass', g: .2, osc: 84 }, torch: { f: 1500, q: .5, type: 'highpass', g: .16 }, pour: { f: 800, q: .7, type: 'lowpass', g: .5 }, wind: { f: 380, q: .7, type: 'bandpass', g: .22, amb: 1 }, crowd: { f: 520, q: 1.1, type: 'bandpass', g: .16, amb: 1 }, water: { f: 1300, q: .5, type: 'bandpass', g: .12, amb: 1 }, cave: { f: 120, q: .8, type: 'lowpass', g: .5, amb: 1 } };
export function loop(n, lv = 0, pitch = 1) {
  if (!ctx) return; let l = loops[n]; if (!l) { if (lv <= 0) return; const d = LOOP[n]; l = loops[n] = { d }; l.s = ctx.createBufferSource(); l.s.buffer = noiseBuf; l.s.loop = true; l.b = ctx.createBiquadFilter(); l.b.type = d.type; l.b.Q.value = d.q; l.g = ctx.createGain(); l.g.gain.value = 0; l.s.connect(l.b); l.b.connect(l.g); l.g.connect(d.amb ? ambBus : sfxBus); l.s.start(); if (d.osc) { l.o = ctx.createOscillator(); l.o.type = 'sawtooth'; l.og = ctx.createGain(); l.og.gain.value = .12; l.o.connect(l.og); l.og.connect(l.g); l.o.start(); } }
  l.g.gain.setTargetAtTime(lv * l.d.g, now(), .08); l.b.frequency.setTargetAtTime(l.d.f * pitch, now(), .08); l.o?.frequency.setTargetAtTime(l.d.osc * pitch, now(), .08);
}
export function stopLoops(except = []) { for (const k in loops) if (!except.includes(k)) loop(k, 0); }
// ---------- recorded music ----------
const SB = 'Scott Buckley', BY = 'CC BY 4.0', PD = 'Public domain';
// g evens out how loud the recordings are. by: who made it. lic: the terms it is shared under.
export const TRACKS = {
  signal: { f: 'signal-to-noise', n: 'Signal to Noise', by: SB, lic: BY, g: .56 }, eidolon: { f: 'eidolon', n: 'Eidolon', by: SB, lic: BY, g: .53 }, moonlight: { f: 'moonlight', n: 'Moonlight', by: SB, lic: BY, g: .57 }, dragon: { f: 'a-dragons-lullaby', n: 'A Dragon\u2019s Lullaby (2023 Remaster)', by: SB, lic: BY, g: .51 },
  cobalt: { f: 'cobalt', n: 'Cobalt', by: SB, lic: BY, g: .86 }, spaces: { f: 'the-spaces-between', n: 'Monomyth \u2013 The Spaces Between', by: SB, lic: BY, g: 1.2 }, shadows: { f: 'shadows-and-dust', n: 'Shadows and Dust', by: SB, lic: BY, g: .6 }, sanctuary: { f: 'sanctuary', n: 'Sanctuary', by: SB, lic: BY, g: .56 },
  waltza: { f: 'chopin-waltz-a-minor', n: 'Waltz in A minor, B. 150', of: 'Fr\u00e9d\u00e9ric Chopin', by: 'Aya Higuchi', lic: 'CC0', g: 1.17 }, waltzb: { f: 'chopin-waltz-b-minor', n: 'Waltz in B minor, Op. 69 No. 2', of: 'Fr\u00e9d\u00e9ric Chopin', by: 'Olga Gurevich', lic: 'CC0', g: 1.3 }, satie: { f: 'satie-gymnopedie-1', n: 'Gymnop\u00e9die No. 1', of: 'Erik Satie', by: 'Robin Alciatore', lic: PD, g: 2.5 },
};
const PLAY = { title: ['signal'], city: ['eidolon', 'waltza'], night: ['moonlight', 'dragon'], craft: ['cobalt', 'waltzb', 'satie'], mine: ['spaces'], deep: ['shadows'], auction: ['sanctuary'] };
let cur = null, rest = .6, lastT = 0; const turn = {}; export const nowPlaying = () => cur && !cur.a.paused ? TRACKS[cur.k] : null;
function track(k) { const T = TRACKS[k]; if (T.a) return T; const a = T.a = new Audio(); a.preload = 'auto'; a.src = 'music/' + T.f + '.mp3'; T.b = ctx.createGain(); T.b.gain.value = 0; ctx.createMediaElementSource(a).connect(T.b); T.b.connect(recBus); a.onerror = () => { T.bad = 1; if (cur?.k === k) { cur = null; rest = 0; } }; a.onended = () => { if (cur?.k === k) { cur = null; rest = 9 + rnd() * 16; } a.currentTime = 0; }; return T; } // a breath of silence between tracks
const heard = () => (PLAY[area] || []).filter(k => !TRACKS[k].bad);
function drop(s = 1.4) { if (!cur) return; const T = TRACKS[cur.k], a = cur.a; T.b.gain.cancelScheduledValues(ctx.currentTime); T.b.gain.setTargetAtTime(0, ctx.currentTime, s / 3); T.off = setTimeout(() => a.pause(), s * 1000 + 300); cur = null; } // it stays where it was, and carries on from there next time
function recTick() {
  const n = performance.now() / 1000, dt = Math.min(2, n - lastT); lastT = n; // real time, so that a slow computer does not wait longer for its music
  if (cur && !PLAY[area]?.includes(cur.k)) { drop(); rest = 1.1; } if (cur) return; rest -= dt; const L = heard(); if (rest > 0 || !L.length || vol.music * vol.master <= 0) return;
  const mid = L.find(k => TRACKS[k].a && TRACKS[k].a.currentTime > 1), k = mid || L[(turn[area] = (turn[area] ?? -1) + 1) % L.length], T = track(k), a = T.a; clearTimeout(T.off); cur = { k, a }; T.b.gain.cancelScheduledValues(ctx.currentTime); T.b.gain.setValueAtTime(a.currentTime > 1 ? 0 : T.g, ctx.currentTime); T.b.gain.setTargetAtTime(T.g, ctx.currentTime, .8);
  a.play().catch(e => { if (cur?.k !== k) return; cur = null; rest = 4; if (e?.name === 'NotSupportedError') T.bad = 1; });
}
document.addEventListener('visibilitychange', () => { if (!cur) return; document.hidden ? cur.a.pause() : cur.a.play().catch(() => { }); });
// ---------- ambience, and the score for when there are no recordings ----------
let area = 'none', tAmb = 0, tBar = 0, bar = 0; const SCORE = {
  city: { root: 220, ch: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [-5, 2, 7, 11]], sp: 4.4, dens: .55 }, night: { root: 196, ch: [[0, 3, 7, 10], [-4, 0, 3, 8], [-7, 0, 5, 8], [-2, 2, 5, 10]], sp: 5.6, dens: .35 }, mine: { root: 146.8, ch: [[0, 3, 7, 14], [-2, 5, 8, 12], [-4, 3, 8, 12]], sp: 7.5, dens: .22 }, craft: { root: 174.6, ch: [[0, 7, 11, 16], [2, 5, 9, 12], [-3, 4, 7, 12], [-5, 2, 5, 11]], sp: 5, dens: .5 }, title: { root: 164.8, ch: [[0, 7, 12, 16], [-4, 3, 8, 12], [-7, 0, 5, 9], [-2, 5, 10, 14]], sp: 5.2, dens: .5 },
};
export function setArea(a) { if (area === a) return; area = a; tAmb = 0; }
export function musicTick(dt, o = {}) {
  if (!ctx || ctx.state !== 'running') return; tAmb -= dt; tBar -= dt; recTick(); const sc = heard().length ? null : SCORE[area === 'deep' ? 'mine' : area === 'auction' ? 'craft' : area]; if (sc && tBar <= 0) {
    tBar = sc.sp; const c = sc.ch[bar++ % sc.ch.length]; if (vol.music > 0) {
      for (const n of c.slice(0, 3)) { const t = now(), f = sc.root * 2 ** (n / 12) / (n === c[0] ? 2 : 1); for (const d of [-3, 3]) { const s = ctx.createOscillator(), g = ctx.createGain(), b = ctx.createBiquadFilter(); s.type = 'triangle'; s.frequency.value = f; s.detune.value = d; b.type = 'lowpass'; b.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.038, t + sc.sp * .4); g.gain.linearRampToValueAtTime(0, t + sc.sp * 1.35); s.connect(b); b.connect(g); g.connect(musBus); s.start(t); s.stop(t + sc.sp * 1.4); } }
      for (let i = 0; i < 8; i++) if (rnd() < sc.dens) { const n = c[Math.floor(rnd() * c.length)] + (rnd() < .5 ? 12 : 0) + (rnd() < .15 ? 12 : 0); tone(sc.root * 2 ** (n / 12), .055 + rnd() * .03, 2.4, { at: i * sc.sp / 8 + rnd() * .03, type: 'triangle', bus: musBus, wet: .4 }); }
    }
  }
  if (tAmb <= 0) { if (area === 'city') { tAmb = 1.2 + rnd() * 4; const b = 2400 + rnd() * 1800; for (let i = 0; i < 2 + rnd() * 4; i++) tone(b * (1 + rnd() * .2), .016, .09, { at: i * .12, to: b * (1.1 + rnd() * .3), bus: ambBus, wet: .4 }); } else if (area === 'night') { tAmb = .7 + rnd(); for (let i = 0; i < 4; i++) tone(4300, .006, .04, { at: i * .06, bus: ambBus }); } else if (area === 'mine' || area === 'deep') { tAmb = 1.5 + rnd() * 5; tone(900 + rnd() * 900, .06, .12, { to: 1900, bus: ambBus, wet: 1 }); } else tAmb = 2; }
}
