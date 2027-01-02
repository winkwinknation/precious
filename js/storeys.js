// What a floor of a dungeon is like: which shape it has, who lives there, what they are doing when you walk in, and what is out of the ordinary today.
// The walls come from hallmap.js, the wings from den.js, and how a fight goes is in clash.js. Nobody is put down by chance any more: every group stands where it stands for a reason.
import { THREE, V3, PI, clamp, damp, input } from './core.js';
import { S } from './state.js';
import { toast } from './ui.js';
import { sfx, sfxAt } from './audio.js';
import { FOES } from './foekit.js';
import { rod, W2 } from './indoors.js'; import { light, mat } from './tex.js';
import * as Den from './den.js';
import * as Cl from './clash.js';
import * as Mv from './moves.js';

const rnd = Math.random, ang = a => Math.atan2(Math.sin(a), Math.cos(a)), one = (r, L) => L[Math.floor(r() * L.length)], SUIT = ['sword', 'mace', 'spear'], D4 = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
const first = (k, t, kind = 'good', ms = 6500) => { if (S.seen['s9' + k] || !Mv.tip(5000)) return; S.seen['s9' + k] = 1; toast(t, kind, ms); };

// ---------- who lives on which floor ----------
// k: who, and how often. n: how many groups. z: how many in each of them. sh: which shapes the floor can have. sc: what they are doing (SCENE). lm: how many lanterns there can be
const F = (k, n, z, sh, sc, o) => ({ k: k.split(' ').map(s => { const [a, b] = s.split(':'); return [a, +(b || 2)]; }), n, z, sh: sh.split(' '), sc: sc.split(' '), lm: 1, ...o });
export const CAST = {
  cellar9: [
    F('crat9:3 louse9:2', [5, 6], [1, 2], 'line', 'nest sleep lone feast', { lm: 0 }),
    F('gob9:3 crat9:2 fatr9:1 louse9:1', [5, 6], [1, 2], 'two', 'talk sleep nest feast lone', { lm: 0 }),
    F('gobs9:3 web9:2 gob9:2', [6, 6], [1, 2], 'hub', 'ambush talk snipe lone round', { lm: 0 }),
    F('gobp9:3 twos9:2 web9:2 fatr9:1', [5, 5], [1, 2], 'line', 'gate ambush nest talk lone', { lm: 1 }),
    F('puff9:3 olm9:2 gobs9:2 gob9:1', [5, 6], [2, 2], 'ring', 'sleep snipe thief round gate', { lm: 1 }),
    F('twos9:2 gobp9:2 gobs9:2 olm9:1 puff9:1', [4, 5], [2, 2], 'long', 'gate ambush captain feast', { lm: 1 }),
  ],
  count: [
    F('porter:3 ledger:3', [5, 5], [1, 2], 'line', 'talk lone feast sleep', { lm: 0 }),
    F('bellman:3 ledger:2 sword:2', [5, 6], [1, 2], 'hub', 'talk gate lone round'),
    F('change:3 redl9:2 mace:2 porter:1', [5, 5], [1, 2], 'long', 'gate ambush talk feast', { lm: 1 }),
    F('cash9:2 spear:3 change:2 bellman:2', [6, 6], [2, 2], 'ring', 'round gate captain snipe thief', { lm: 2 }),
    F('cash9:2 redl9:2 porter:2 bellman:2 spear:1 sword:1', [5, 5], [2, 2], 'two', 'gate captain ambush round', { lm: 1 }),
  ],
  choir: [
    F('drip:3 bellcrab:2', [5, 5], [1, 2], 'line', 'lone sleep nest', { lm: 0 }),
    F('singer:3 drip:2 ring9:1', [5, 6], [1, 2], 'two', 'talk lone ambush sleep'),
    F('bass9:2 eel9:3 singer:2', [5, 5], [2, 2], 'hub', 'feast ambush gate talk', { lm: 1 }),
    F('ring9:3 bellcrab:2 mace:2 singer:1', [5, 6], [1, 2], 'ring', 'captain round lone gate sleep', { lm: 2 }),
    F('bass9:2 singer:3 ring9:2 spear:2 drip:1', [5, 5], [2, 2], 'long', 'gate feast ambush captain', { lm: 1 }),
  ],
  baths: [
    F('sponge:3 brush9:2', [5, 5], [1, 2], 'line', 'lone sleep feast talk', { lm: 0 }),
    F('towel:3 soap:2 brush9:1', [5, 6], [1, 2], 'ring', 'ambush talk round lone'),
    F('vapour:3 bath9:2 towel:2', [5, 6], [2, 2], 'hub', 'snipe gate ambush feast', { lm: 1 }),
    F('bath9:3 soap:2 vapour:2 mace:1 brush9:1', [5, 5], [2, 2], 'long', 'gate captain round ambush', { lm: 1 }),
  ],
  ferry: [
    F('ropehand:3 gull:2', [5, 5], [1, 2], 'long', 'snipe lone talk sleep', { lm: 0 }),
    F('barrelcrab:3 trunk9:2 gull:1', [5, 6], [1, 2], 'two', 'ambush gate talk lone'),
    F('fogtwin:3 buoy9:2 sword:1 gull:1', [5, 6], [1, 2], 'hub', 'round snipe ambush thief', { lm: 1 }),
    F('trunk9:2 buoy9:2 fogtwin:2 ropehand:1 gull:1', [5, 5], [2, 2], 'long', 'gate captain snipe round', { lm: 1 }),
  ],
  forge: [
    F('tong9:3 ember9:2', [5, 5], [1, 2], 'line', 'feast lone sleep talk', { lm: 0 }),
    F('prentice:3 ember9:2 blow9:1', [5, 6], [1, 2], 'two', 'talk feast snipe nest'),
    F('slag9:3 tong9:2 prentice:1', [5, 5], [1, 2], 'hub', 'gate feast round ambush', { lm: 1 }),
    F('blow9:2 mace:2 ember9:2 prentice:2', [6, 6], [2, 2], 'ring', 'captain round snipe gate nest', { lm: 1 }),
    F('slag9:2 blow9:2 tong9:2 sword:2 prentice:1', [5, 5], [2, 2], 'long', 'gate captain feast ambush', { lm: 1 }),
  ],
  mill: [
    F('strawrat:3 thrower:2', [5, 5], [1, 2], 'line', 'nest lone sleep talk', { lm: 0 }),
    F('sackb9:3 flour:2 thrower:1', [5, 6], [1, 2], 'two', 'ambush talk nest lone'),
    F('vane9:3 sickles:2 flour:1', [5, 6], [1, 2], 'ring', 'round gate snipe ambush', { lm: 1 }),
    F('sickles:3 vane9:2 sackb9:2 sword:1', [5, 5], [2, 2], 'hub', 'gate captain round nest', { lm: 1 }),
  ],
  oak: [
    F('pecker:3 wolf9:1', [5, 5], [1, 2], 'line', 'lone sleep nest', { lm: 0 }),
    F('burl:3 nutc9:2', [5, 6], [1, 2], 'two', 'ambush sleep lone snipe'),
    F('wolf9:3 stag9:2 pecker:1', [5, 5], [1, 2], 'ring', 'nest round gate sleep', { lm: 1 }),
    F('nutc9:3 wolf9:2 burl:2', [6, 6], [2, 2], 'hub', 'captain round ambush nest gate', { lm: 1 }),
    F('stag9:2 wolf9:2 nutc9:1 burl:1 spear:1', [5, 5], [2, 2], 'long', 'gate nest captain ambush', { lm: 1 }),
  ],
  roots: [
    F('hatbat:3 coat9:2', [5, 5], [1, 2], 'line', 'nest sleep lone', { lm: 0 }),
    F('boots9:3 coat9:2', [5, 6], [1, 2], 'hub', 'talk ambush lone sleep', { lm: 0 }),
    F('pupp9:3 bill9:2', [5, 5], [1, 2], 'two', 'gate feast nest round', { lm: 1 }),
    F('bill9:3 boots9:2 hatbat:2', [6, 6], [2, 2], 'ring', 'captain round ambush talk nest', { lm: 1 }),
    F('pupp9:2 bill9:2 coat9:2 boots9:1', [5, 5], [2, 2], 'long', 'gate captain round ambush', { lm: 1 }),
  ],
  lodge: [
    F('tooth9:3 mawl:2', [4, 5], [1, 1], 'line', 'lone sleep nest', { lm: 0 }),
    F('arml:3 lure9:2 tooth9:1', [5, 5], [1, 2], 'two', 'sleep ambush lone', { lm: 0 }),
    F('blind9:3 tooth9:2', [5, 6], [1, 2], 'hub', 'sleep round ambush lone', { lm: 0 }),
    F('lure9:2 blind9:2 mawl:2 arml:1', [5, 5], [1, 2], 'ring', 'sleep captain ambush round', { lm: 1 }),
  ],
  tower9: [
    F('cogw9:3 jack9:2', [5, 5], [1, 2], 'line', 'nest lone talk sleep', { lm: 0 }),
    F('sprin9:3 pend9:2', [5, 6], [1, 2], 'hub', 'ambush nest lone talk'),
    F('longc9:3 wind9:2 cogw9:1', [5, 5], [1, 2], 'line', 'ambush gate talk sleep', { lm: 1 }),
    F('jack9:3 pend9:2 wind9:1 sword:1', [6, 6], [2, 2], 'ring', 'round captain gate nest', { lm: 1 }),
    F('longc9:2 pend9:2 sprin9:2 wind9:1 mace:1', [5, 5], [2, 2], 'two', 'gate captain ambush round', { lm: 1 }),
  ],
  road: [
    F('rat9:3 parc9:2', [5, 5], [1, 2], 'long', 'nest lone talk thief', { lm: 0 }),
    F('trol9:3 signal9:2 parc9:1', [5, 6], [1, 2], 'line', 'talk snipe nest lone'),
    F('cond9:3 rat9:2 signal9:1', [5, 5], [1, 2], 'hub', 'gate round ambush talk', { lm: 1 }),
    F('cond9:2 trol9:2 parc9:2 mace:1', [6, 6], [2, 2], 'two', 'captain thief round gate', { lm: 1 }),
    F('cond9:2 signal9:2 trol9:2 parc9:1 spear:1', [5, 5], [2, 2], 'long', 'gate captain snipe thief', { lm: 1 }),
  ],
  salt9: [
    F('shard9:3 snuff9:2', [5, 5], [1, 2], 'line', 'lone nest sleep', { lm: 0 }),
    F('mole9:3 shard9:2', [5, 6], [1, 2], 'two', 'lone sleep nest', { lm: 0 }),
    F('stat9:3 snuff9:2', [5, 5], [1, 2], 'hub', 'ambush gate lone sleep', { lm: 1 }),
    F('column9:3 mole9:2 stat9:1', [6, 6], [1, 2], 'ring', 'captain round sleep gate', { lm: 1 }),
    F('stat9:2 column9:2 shard9:2 mole9:1 snuff9:1', [5, 5], [2, 2], 'long', 'gate captain ambush nest', { lm: 1 }),
  ],
  grey: [
    F('chairs9:3 cutl9:2', [5, 5], [1, 2], 'hub', 'nest sleep lone', { lm: 0 }),
    F('cheval9:3 moths9:2', [5, 6], [1, 2], 'long', 'ambush nest lone sleep'),
    F('danc9:3 mbox9:2 cutl9:1', [5, 5], [1, 2], 'ring', 'feast snipe ambush round', { lm: 1 }),
    F('danc9:2 cheval9:2 cutl9:2 mbox9:1 sword:1', [5, 5], [2, 2], 'two', 'captain feast gate nest', { lm: 1 }),
  ],
  other: [
    F('brolly9x:3 puddle9:2', [5, 5], [1, 2], 'line', 'nest lone talk', { lm: 0 }),
    F('kelp9:3 eell9:2', [5, 6], [1, 2], 'two', 'round nest ambush lone', { lm: 0 }),
    F('seah9:3 puddle9:1 brolly9x:1', [5, 5], [1, 2], 'hub', 'gate round lone talk', { lm: 1 }),
    F('dbell9:3 kelp9:2 eell9:1', [6, 6], [1, 2], 'ring', 'captain round ambush gate', { lm: 1 }),
    F('dbell9:2 seah9:2 brolly9x:2 kelp9:1', [5, 5], [2, 2], 'long', 'gate captain nest round', { lm: 1 }),
  ],
  lowhall: [
    F('crown9x:3 hamm9:2', [5, 5], [1, 2], 'long', 'nest feast lone talk', { lm: 0 }),
    F('vent9:3 crown9x:2', [5, 6], [1, 2], 'hub', 'gate nest round talk'),
    F('xpost9:3 wallp9:2', [5, 5], [1, 2], 'ring', 'snipe gate feast ambush', { lm: 1 }),
    F('copy9:3 sword:2 vent9:1', [6, 6], [1, 2], 'two', 'captain snipe round gate', { lm: 1 }),
    F('copy9:2 wallp9:2 xpost9:2 hamm9:1', [5, 5], [2, 2], 'long', 'gate captain snipe ambush', { lm: 1 }),
  ],
  stacks9: [
    F('scro9:3 rlamp9:2', [5, 5], [1, 2], 'line', 'nest lone feast sleep', { lm: 0 }),
    F('inkb9:3 quil9:2', [5, 6], [1, 2], 'ring', 'ambush lone snipe talk', { lm: 0 }),
    F('pwolf9:3 scro9:2', [5, 5], [1, 2], 'hub', 'gate nest round feast', { lm: 1 }),
    F('bkend9:3 quil9:2 rlamp9:1', [6, 6], [1, 2], 'two', 'captain snipe round gate', { lm: 1 }),
    F('pwolf9:2 bkend9:2 inkb9:2 quil9:1 scro9:1', [5, 5], [2, 2], 'long', 'gate captain nest ambush', { lm: 1 }),
  ],
};
// The endless dungeon mixes whoever it finds
const mixed = (K, f) => { const L = K.filter(k => !SUIT.includes(k)), A = [...L].sort(() => rnd() - .5).slice(0, 3), B = one(rnd, SUIT); return { k: [...A.map(k => [k, 2]), [B, 1.4]], n: [6, 7], z: f > 12 ? [2, 4] : [2, 3], sh: ['line', 'ring', 'hub', 'long', 'two'], sc: 'gate ambush round captain talk snipe thief nest feast sleep'.split(' ').sort(() => rnd() - .5).slice(0, 5), lm: 2 }; };

// ---------- something different today ----------
const ODD = {
  dark: { pay: 1.35, say: 'All the fires on this floor have gone out. They’ll see you later than usual, but you won’t see them so soon either. There’s more money about than usual.' },
  march: { pay: 1.25, say: 'You can hear a lot of feet. A whole troop is walking round and round on this floor. There’s more money about than usual.' },
  awake: { pay: 1.3, say: 'Something has woken them all up. Nobody is asleep on this floor, and they’re keeping a better lookout. There’s more money about than usual.' },
  thieves: { pay: 1.15, say: 'They’re stealing from each other on this floor. If one of them runs off with something, catch it before it gets to its friends.' },
  rich: { pay: 1.2, say: 'The treasury on this floor is fuller than usual, and somebody strong is standing guard over it.' },
  hunted: { pay: 1.35, say: 'Something big is looking for you on this floor. If you take your time, it will find you. There’s more money about than usual.' },
};
function odd(id, f, o) { if (window.odd9t) return { k: window.odd9t, ...ODD[window.odd9t] }; if (o.big || o.small || f < 2) return null; const p = id === 'below' ? .5 : o.been ? .42 : .14; if (rnd() > p) return null; const L = Object.keys(ODD).filter(k => !(k === 'dark' && ['cellar9', 'lodge'].includes(o.th)) && k !== o.last), k = one(rnd, L); return { k, ...ODD[k] }; }
// What halls.js hands to the map. o: { big, small, kinds (the endless dungeon brings its own), been, th, last }
export const kindsOf = id => [...new Set((CAST[id] || []).flatMap(q => q.k.map(a => a[0])))];
export function floor(id, f, o = {}) {
  const c = o.kinds ? mixed(o.kinds, f) : CAST[id]?.[Math.min(f, CAST[id].length) - 1]; if (!c) return {}; let sh = one(rnd, c.sh); if (window.shape9t) sh = window.shape9t; return { cast: c, kinds: c.k.map(q => q[0]), shape: sh, odd: odd(id, f, o), hunt: id === 'below' };
}

// ---------- the shape of a floor ----------
// Each of them makes the rooms on the way through, and the passages between them. flat: all on the same height, so that a way round really leads round
const tail = (h, q, x, z) => { let a = q, l0 = null; for (const k of [h.rest && 'rest', h.last].filter(Boolean)) { z--; const n = h.add(x, z, { main: 1, kind: k }), l = h.join(a, n, 'n'); l0 ||= l; a = n; } return l0; };
export const SHAPE = {
  // eight rooms round a locked one
  ring(h) { const { M, N, add, join, r } = h, y = N - 1, s = add(M, y, { main: 1, kind: 'start' }), P = [[0, -1], [1, -1], [1, -2], [1, -3], [0, -3], [-1, -3], [-1, -2], [-1, -1]].map(([x, z]) => add(M + x, y + z, { main: 1, kind: '', flat: 1, loop: 1 })), K = ['e', 'n', 'n', 'w', 'w', 's', 's', 'e']; join(s, P[0], 'n'); P.forEach((q, i) => join(q, P[(i + 1) % 8], K[i])); const c = add(M, y - 2, { kind: 'treasury', flat: 1 }), [i, k] = one(r, [[2, 'w'], [6, 'e'], [4, 's']]); join(P[i], c, k); tail(h, P[4], M, y - 3); },
  // one big hall with an arm on each side. The way on is behind bars, and what opens them is at the end of the arms
  hub(h) { const { M, N, add, join, r } = h, y = N - 1, s = add(M, y, { main: 1, kind: 'start' }), H = add(M, y - 1, { main: 1, kind: 'hall', flat: 1, hub: 1, sz: [7, 6.7, 5.8] }); join(s, H, 'n'); for (const d of [-1, 1]) { const k = d > 0 ? 'e' : 'w', A = add(M + d, y - 1, { main: 1, kind: '', flat: 1 }), up = r() < .5, B = add(up ? M + d : M + 2 * d, up ? y - 2 : y - 1, { kind: 'guard', flat: 1, arm: 1, solo: 1 }); join(H, A, k); join(A, B, up ? 'n' : k); } const l = tail(h, H, M, y - 1); l.gate9 = 1; },
  // three halls in a row: whoever stands at the far end sees you coming
  long(h) { const { M, N, add, join } = h, y = N - 1; let a = add(M, y, { main: 1, kind: 'start', axis: 1 }); for (let i = 1; i < 4; i++) { const q = add(M, y - i, { main: 1, kind: 'hall', flat: 1, axis: 1, sz: [4.8, 6.8, 5.4] }); join(a, q, 'n'); a = q; } tail(h, a, M, y - 3); },
  // a short way with somebody strong on it, and a long one with more to find
  two(h) { const { M, N, add, join, r } = h, y = N - 1, d = r() < .5 ? 1 : -1, s = add(M, y, { main: 1, kind: 'start' }), A = add(M, y - 1, { main: 1, kind: 'hall', flat: 1, fork: 1 }), C = add(M, y - 2, { main: 1, kind: 'guard', flat: 1, strong: 1 }), B = add(M, y - 3, { main: 1, kind: '', flat: 1 }), L = [1, 2, 3].map(i => add(M + d, y - i, { main: 1, kind: '', flat: 1, loop: 1, calm: i === 2 ? 1 : 0 })), e = d > 0 ? 'e' : 'w', w = d > 0 ? 'w' : 'e'; join(s, A, 'n'); const l = join(A, C, 'n'); l.sign = 'claw'; l.from = A; join(C, B, 'n'); join(A, L[0], e); join(L[0], L[1], 'n'); join(L[1], L[2], 'n'); join(L[2], B, w); tail(h, B, M, y - 3); },
};

// ---------- bars that two levers open ----------
const { kind, ACT, BUILD, own } = Den;
kind('gate9s', { rad: .1, name: 'A shut gate' }, { say: (m, f) => f.bar.open ? '' : 'Look at the gate', use(m, f) { f.seen9 = 1; const L = (f.ch9 || []).filter(c => !c.f.done), c = L[0]?.rag || RAG[0]; toast(f.n9 > 1 && !f.on9 ? 'The bars don’t move. Two chains run up from them and along the walls, one to the left and one to the right. One has red rags tied to it, the other one has white ones. Follow them: there’s a lever at the end of each.' : f.on9 ? `One of the two chains has gone slack. The one with the ${c.n} rags is still tight. Follow it to the other lever.` : 'The bars don’t move. A chain with red rags on it runs up from them and along the wall. Follow it: there’s a lever at the end.', '', 9000); }, tick: (m, f, dt) => ACT.grille9.tick(m, f, dt) }, function (g, f) { BUILD.grille9.call(this, g, f); f.bars.visible = true; f.k9 = .99; });
kind('lever9s', { rad: .55, tall: 1.2, name: 'A lever' }, {
  say: (m, f) => f.done ? '' : 'Pull the lever',
  use(m, f) { if (f.done) return; f.done = 1; f.k = f.k; sfx('winch'); setTimeout(() => sfx('chain'), 260); setTimeout(() => sfx('boom2'), 900); m.kick = .5; const G = f.gate; G.on9++; G.seen9 = 1; G.ch9?.find(c => c.f === f)?.slack(); if (G.on9 >= G.n9) { G.bar.open = 1; toast('Somewhere behind you something heavy goes up. The gate in the big hall is open.', 'good', 6000); } else toast('The chain above it goes slack. That was one of the two.', 'good', 5000); },
  tick(m, f, dt) { const to = f.done ? 1 : 0; if (f.h9 === to) return; f.h9 = damp(f.h9, to, 9, dt); if (Math.abs(f.h9 - to) < .01) f.h9 = to; f.arm9.rotation.x = -.75 + 1.5 * f.h9; },
}, function (g, f) {
  f.h9 = 0; own(g, b => { W2(b, 'iron', .46, .8, .07, 0, 1.1, .035, { r: .012, c: [.62, .56, .5] }); for (const x of [-1, 1]) for (const y of [-1, 1]) b.geo('iron', new THREE.SphereGeometry(.024, 8, 6), x * .18, 1.1 + y * .34, .075, { c: [.8, .74, .66] }); W2(b, 'iron', .09, .56, .09, 0, 1.1, .08, { r: .01, c: [.3, .27, .25] }); b.geo('iron', new THREE.TorusGeometry(.045, .012, 7, 16), 0, 1.54, .06, { c: [.7, .64, .58] }); });
  const a = f.arm9 = new THREE.Group(); a.position.set(0, 1.1, .1); a.rotation.x = -.75; g.add(a); own(a, b => { rod(b, 'iron', [[0, 0, 0], [0, 0, .5]], .022, { n: 1, k: 9, c: [.8, .74, .68] }); b.geo('oak', new THREE.CapsuleGeometry(.036, .15, 4, 10).rotateX(PI / 2), 0, 0, .55, { c: [.62, .4, .24] }); });
});

// Before the furniture comes in (hallfit.js)
export function fill(fit) {
  const m = fit.m, P = m.hall; m.hub9 = null;
  for (const l of m.links) if (l.gate9) {
    const q = l.a, d = Den.mouth(m, q, l), bar = { x: d.x + d.dx * .3, z: d.z + d.dz * .3, hx: l.z ? 1.2 : .14, hz: l.z ? .14 : 1.2, y: q.y }, G = { bar, on9: 0, n9: 0, L: [] }; l.bar = bar; m.bars.push(bar); const g = fit.put('gate9s', bar.x, bar.z, q.y, l.z ? 0 : PI / 2, { bar, thin: 1, n9: 0, on9: 0 });
    g.l9 = l; g.L9 = G.L; for (const a of m.rooms.filter(q => q.arm)) { const p = m.byWall(a, 1, .04, 90) || m.byWall(a, .6, .04, 90); if (p) { G.L.push(fit.put('lever9s', p.x, p.z, a.y, p.ry, { gate: g, q, R9: a, wl9: p.k })); g.n9++; } } if (!g.n9) bar.open = 1; else m.hub9 = g;
  }
  if (P.odd?.k === 'rich' && m.treasury) { const T = m.treasury, p = m.byWall(T, 1.1, .5); if (p) fit.put('iron', p.x, p.z, T.y, p.ry, { q: T }); }
}

// ---------- the chains between the bars and their levers ----------
// Each one goes up beside the arch, along the walls, through the passages under the vault, and down to its lever. The rags are there to be followed
const RAG = [{ n: 'red', c: 0xb3261a }, { n: 'white', c: 0xe6dfcc }], SD = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, KS = ['n', 'e', 's', 'w'], OF = .30, PT = .094;
const wallP = (q, k, v, o = OF) => SD[k][0] ? { x: q.x + SD[k][0] * (q.hx - o), z: v } : { x: v, z: q.z + SD[k][1] * (q.hz - o) }, sideOf = (q, l) => { const d = Den.mouth({}, q, l); return KS.find(k => SD[k][0] === Math.sign(d.dx) && SD[k][1] === Math.sign(d.dz)); };
const high = q => q.y + Math.min(3.5, (q.vault ? q.sp ?? q.h : q.h) - .22);
function round(q, k1, v1, k2, v2) { // the corners you pass on the shorter way round the room
  const at = i => { const k = KS[(i + 4) % 4], n = KS[(i + 3) % 4], a = SD[k], b = SD[n]; return { x: q.x + (a[0] + b[0]) * (q.hx - OF), z: q.z + (a[1] + b[1]) * (q.hz - OF) }; } /* where wall i begins, going clockwise */, i1 = KS.indexOf(k1), i2 = KS.indexOf(k2), A = wallP(q, k1, v1), B = wallP(q, k2, v2), D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), len = L => [...L, B].reduce((s, p, i, a) => s + D(i ? a[i - 1] : A, p), 0), c0 = at(i1);
  if (i1 === i2) return []; const cw = [], cc = []; void c0; for (let i = i1; (i + 4) % 4 !== i2; i++) cw.push(at(i + 1)); for (let i = i1; (i + 4) % 4 !== i2; i--) cc.push(at(i)); return len(cw) <= len(cc) ? cw : cc;
}
function way9(m, a, b, no) { const from = new Map([[a, null]]), Q = [a]; while (Q.length) { const q = Q.shift(); if (q === b) break; for (const l of m.links) { if (l === no || l.hide || l.a !== q && l.b !== q) continue; const o = l.a === q ? l.b : l.a; if (!from.has(o)) { from.set(o, { q, l }); Q.push(o); } } } if (!from.has(b)) return null; const R = []; for (let q = b; from.get(q); q = from.get(q).q) R.unshift({ l: from.get(q).l, to: q }); return R; }
function chain9(m, G, f, n) {
  const l = G.l9, H = l.a, R = way9(m, H, f.R9, l); if (!R) return null; const k0 = sideOf(H, l), legs = [], fx = []; let leg; const go = (x, y, z, w) => leg.push({ x, y, z, w }), open = () => legs.push(leg = []);
  const along = (q, k1, v1, k2, v2) => { const y = high(q), A = wallP(q, k1, v1), P = [{ ...A, k: k1 }, ...round(q, k1, v1, k2, v2).map(p => ({ ...p, c: 1 })), { ...wallP(q, k2, v2), k: k2 }]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(b.x - a.x, b.z - a.z), c = Math.max(1, Math.round(d / 3.2)), X = Math.abs(b.x - a.x) > Math.abs(b.z - a.z), s = X ? [0, Math.sign(a.z - q.z)] : [Math.sign(a.x - q.x), 0]; for (let j = 1; j <= c; j++) { const t = j / c, p = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }; go(p.x, y, p.z, 1); fx.push([p.x, y, p.z, p.x + s[0] * (OF + .02), y, p.z + s[1] * (OF + .02)]); } } };
  // from the bars up the wall
  let q = H, k = k0, v, s = 1; { const k2 = sideOf(H, R[0].l), c = round(H, k0, l.c, k2, R[0].l.c)[0] || wallP(H, k2, R[0].l.c); s = Math.sign((l.z ? c.x : c.z) - l.c) || 1; v = l.c + s * .62; } open(); { const b = G.bar, y = high(H), p = wallP(H, k0, v); go(l.z ? v : b.x - SD[k0][0] * .05, H.y + 2.1, l.z ? b.z - SD[k0][1] * .05 : v); go(p.x, H.y + 2.34, p.z, .2); go(p.x, y, p.z); fx.push([p.x, y, p.z, p.x + SD[k0][0] * OF, y, p.z + SD[k0][1] * OF, 1]); }
  for (const { l: e, to } of R) {
    const k2 = sideOf(q, e), c = e.c, y = high(q), A = wallP(q, k2, c), kb = sideOf(to, e), B = wallP(to, kb, c), ya = q.y + 2.84, yb = to.y + 2.84, d = Math.hypot(B.x - A.x, B.z - A.z), N = Math.max(1, Math.round(d / 2.8));
    along(q, k, v, k2, c); go(A.x, ya, A.z, .1); open(); go(A.x, ya, A.z); for (let j = 1; j <= N; j++) { const t = j / N, u = j === N ? t : t, Y = ya + (yb - ya) * u; go(A.x + (B.x - A.x) * t, Y, A.z + (B.z - A.z) * t, 1); if (j < N) fx.push([A.x + (B.x - A.x) * t, Y, A.z + (B.z - A.z) * t, A.x + (B.x - A.x) * t, Y + .17, A.z + (B.z - A.z) * t]); }
    open(); go(B.x, yb, B.z); go(B.x, high(to), B.z, .1); void y; q = to; k = kb; v = c;
  }
  { const vz = SD[f.wl9][0] ? f.p.z : f.p.x; along(q, k, v, f.wl9, vz); const d = SD[f.wl9]; go(f.p.x - d[0] * .06, f.p.y + 1.56, f.p.z - d[1] * .06, .1); }
  // what it's made of
  const g = new THREE.Group(), lo = light(), iron = mat('iron', { vc: false, rep: [1, 1], color: 0xb4a999, id: 'chain9' }), T = new THREE.TorusGeometry(.036, .0105, lo ? 4 : 6, lo ? 9 : 14).scale(1, 1.5, 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), PI / 2), UP = V3(0, 1, 0), one = V3(1, 1, 1), rag = RAG[n % 2], runs = [], cen = [];
  const trace9 = (L, sl) => { const P = []; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), S9 = (b.w || 0) * d * (sl ? .085 : .016); for (let j = i > 1 ? 1 : 0; j <= 14; j++) { const t = j / 14; P.push(V3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - S9 * 4 * t * (1 - t), a.z + (b.z - a.z) * t)); } } return P; };
  const walk = (P, st, F) => { let r = 0, n = 0; const p = V3(), t = V3(); for (let i = 1; i < P.length; i++) { t.copy(P[i]).sub(P[i - 1]); const d = t.length(); if (d < 1e-5) continue; t.multiplyScalar(1 / d); while (r <= d) { p.copy(P[i - 1]).addScaledVector(t, r); F(p, t, n++); r += st; } r -= d; } return n; };
  const count = walk; for (const L of legs) { const c = Math.max(count(trace9(L, 0), PT, () => { }), count(trace9(L, 1), PT, () => { })), I = new THREE.InstancedMesh(T, iron, c); I.castShadow = false; I.receiveShadow = true; I.count = 0; runs.push([I, L]); g.add(I); cen.push(L[Math.floor(L.length / 2)]); }
  const nr = runs.reduce((s, [, L]) => s + Math.max(walk(trace9(L, 0), 1.7, () => { }), walk(trace9(L, 1), 1.7, () => { })), 0), rg = new THREE.PlaneGeometry(.085, .27, 2, 5); { const a = rg.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) - .135, x = a.getX(i); a.setXYZ(i, x * (1 - .25 * Math.sin(y * 11)), y, .016 * Math.sin(y * 17 + x * 30)); } rg.computeVertexNormals(); } const RM = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ color: rag.c, roughness: .95, side: THREE.DoubleSide, emissive: rag.c, emissiveIntensity: .05 }), nr); RM.frustumCulled = false; g.add(RM);
  const lay = sl => { let k = 0; for (const [I, L] of runs) { const P = trace9(L, sl), N = walk(P, PT, (p, t, i) => { Q.setFromUnitVectors(UP, t); if (i % 2) Q.multiply(Q2); M.compose(p, Q, one); I.setMatrixAt(i, M); }); I.count = N; I.instanceMatrix.needsUpdate = true; I.computeBoundingSphere(); walk(P, 1.7, (p, t, i) => { if (!i) return; const a = Math.atan2(t.x, t.z) + PI / 2 + Math.sin(k * 7.3) * .35; Q.setFromAxisAngle(UP, Math.hypot(t.x, t.z) < .2 ? Math.sin(k * 3.1) : a); M.compose(p, Q, one); RM.setMatrixAt(k++, M); }); } RM.count = k; RM.instanceMatrix.needsUpdate = true; }; lay(0);
  own(g, b => { for (const [x, y, z, X, Y, Z, big] of fx) { rod(b, 'iron', [[x, y + .02, z], [X, Y + .02, Z]], .013, { n: 1, k: 6, c: [.5, .46, .42] }); b.geo('iron', new THREE.TorusGeometry(big ? .07 : .034, .012, 6, 14).rotateY(Math.abs(X - x) > Math.abs(Z - z) ? 0 : PI / 2), x, y + .01, z, { c: [.6, .55, .5] }); } });
  m.scene.add(g); return { f, g, rag, P: legs.flat(), slack() { lay(1); } };
}
export function chains(m) { const G = m.hub9; if (!G || G.ch9) return; G.ch9 = G.L9.map((f, i) => chain9(m, G, f, i)).filter(Boolean); }
Den.aims.push(m => { const G = m.hub9; return !G?.seen9 || G.bar.open ? [] : G.L9.filter(f => !f.done).map(f => ({ p: f.p, t: `Lever (${G.ch9?.find(c => c.f === f)?.rag.n || 'iron'} rags)` })); });

// ---------- the way through ----------
// For every room: which passage you come in by (q.in9), and how many rooms further on it is (q.dp9)
export function trace(m) { for (const q of m.rooms) { q.in9 = null; q.dp9 = -1; } const s = m.first, Q = [s]; s.dp9 = 0; for (let i = 0; i < Q.length; i++) for (const l of m.links) { if (l.a !== Q[i] && l.b !== Q[i] || l.hide) continue; const o = l.a === Q[i] ? l.b : l.a; if (o.dp9 >= 0) continue; o.dp9 = Q[i].dp9 + 1; o.in9 = l; Q.push(o); } }
const wt = k => clamp((FOES[k]?.hp || 90) / 95, .4, 1.25), far = k => k === 'lamp' || k === 'bat9x' || ['shoot', 'help'].includes(FOES[k]?.role), pack = k => !!FOES[k]?.pack, hides = k => !!FOES[k]?.hide;
const spot = (H, q, x, z, g = .5) => { const m = H.m, ok = (X, Z) => m.free(q, X, Z, g) && !H.L.some(b => !b.gone && Math.hypot(b.p.x - X, b.p.z - Z) < 1.1); if (ok(x, z)) return V3(x, q.y, z); for (let d = .35; d < 3.2; d += .35) for (let i = 0; i < 10; i++) { const a = i * .628 + d * 3; if (ok(x + Math.cos(a) * d, z + Math.sin(a) * d)) return V3(x + Math.cos(a) * d, q.y, z + Math.sin(a) * d); } return H.inRoom(q); };
// Somebody at a place of its own. look: where it's looking. o.b: what else it should know
export function put(H, q, k, x, z, look, o = {}) {
  const P = H.m.hall; if (!k || P.cap && H.L.length >= P.cap + 2) return null; const p = spot(H, q, x, z); if (!p) return null; const b = H.make(k, p); b.R = q; b.home.copy(p); H.L.push(b); if (hides(k)) return b; const yaw = look === undefined ? rnd() * 6.283 : typeof look === 'number' ? look : Math.atan2(look.x - p.x, look.z - p.z); b.yaw = yaw; b.v.g.rotation.y = yaw; b.st = 'roam'; if (o.post) b.post9 = { x: p.x, z: p.z, yaw, k: o.post }; if (o.nap) nap(b); Object.assign(b, o.b); return b;
}
const nap = b => { if (b.k === 'lamp' || b.fly) return; b.st = 'stand'; b.zz9 = 1; b.post9 = null; b.up = b.D ? b.D.nap ?? .25 : 0; };
// Who comes along. role: 'near', 'far', 'pack', or nothing in particular
function draw(H, q, role) { const P = H.m.hall, r = H.m.r, U = P.u9 ||= {}; let L = P.cast.k.filter(([k]) => !FOES[k]?.room || FOES[k].room(H.m, q)); if (role) { const E = L.filter(([k]) => role === 'far' ? far(k) : role === 'pack' ? pack(k) : role === 'hide' ? hides(k) : role === 'any' ? !hides(k) : !far(k) && (role !== 'post' || !hides(k))); if (E.length) L = E; else if (role !== 'near') return null; } if (!L.length) return one(r, SUIT); let W = 0; const V = L.map(([k, w]) => { const v = w / (1 + 2.2 * (U[k] || 0) / w); W += v; return [k, v]; }); let x = r() * W, c = V[0][0]; for (const [k, v] of V) if ((x -= v) <= 0) { c = k; break; } U[c] = (U[c] || 0) + 1; return c; }
const band = (H, q, n, role) => { const r = H.m.r, G = []; let s = 0; for (let i = 0; i < 9 && s < n; i++) { const k = draw(H, q, i ? role === 'post' ? 'any' : '' : role || 'near') || draw(H, q); if (i && far(k) && G.some(far) && i < 4) continue; const D = FOES[k]; if (D?.pack) { let m = D.pack[0] + Math.floor(r() * (D.pack[1] - D.pack[0] + 1)); while (m > D.pack[0] && s + m * wt(k) > n + .8) m--; for (let j = 0; j < m; j++) G.push(k); s += Math.max(.9, m * wt(k)); } else { G.push(k); s += Math.max(.8, wt(k)); } } return G.sort((a, b) => far(a) - far(b)); };

// ---------- what they are doing when you walk in ----------
// c: { E: where you come in, X: where it goes on, n: how many }. Each one returns who is there, or nothing if it doesn't fit in this room
const into = (q, E, d, s) => [E.x - E.dx * d + E.dz * s, E.z - E.dz * d - E.dx * s], mid = q => ({ x: q.x, z: q.z });
const SCENE = {
  // standing guard over the way on, with their eyes on the way in
  gate(H, q, c) { const X = c.X; if (!X) return null; const L = band(H, q, c.n, 'post'); return L.map((k, i) => { const n = L.filter(e => !far(e)).length, s = far(k) ? (i % 2 ? 2.6 : -2.6) : (i - (n - 1) / 2) * 1.5; return put(H, q, k, ...into(q, X, far(k) ? 1.6 : 2.5, s), c.E, { post: 'guard' }); }); },
  // two or three who are busy with each other. Whoever comes quietly gets the first blow
  talk(H, q, c) { const L = band(H, q, Math.max(2, c.n), 'post'); if (L.length < 2) return null; const r = H.m.r, x = q.x + (r() - .5) * q.hx * .6 - c.E.dx * q.hx * .2, z = q.z + (r() - .5) * q.hz * .6 - c.E.dz * q.hz * .2, a0 = r() * 6.283, R = L.length > 2 ? 1.15 : .95; return L.map((k, i) => { const a = a0 + i / L.length * 6.283; return put(H, q, k, x + Math.cos(a) * R, z + Math.sin(a) * R, { x, z }, { post: 'talk', b: { dul9: .55 } }); }); },
  // asleep. Only what they hear wakes them
  sleep(H, q, c) { const L = band(H, q, c.n, 'post'), r = H.m.r; return L.map(k => { const s = r() < .5 ? -1 : 1, u = r() < .5; return put(H, q, k, q.x + (u ? s * (q.hx - 1.3) : (r() - .5) * q.hx), q.z + (u ? (r() - .5) * q.hz : s * (q.hz - 1.3)), undefined, { nap: 1 }); }); },
  // in the corners beside the way in, where you don't see them until you're past
  ambush(H, q, c) { const E = c.E; if (!c.l) return null; const h = H.m.r() < .6 ? draw(H, q, 'hide') : null; if (h) { const n = FOES[h].pack ? FOES[h].pack[0] : Math.min(2, c.n); return Array.from({ length: n }, (_, i) => put(H, q, h, ...into(q, E, 2.8 + i * .9, i % 2 ? -1.3 : 1.1))); } const L = band(H, q, Math.min(2, c.n), 'post').filter(k => !far(k)).slice(0, 2); return L.map((k, i) => { const s = (i % 2 ? -1 : 1) * 2.35, b = put(H, q, k, ...into(q, E, .95, s), undefined); if (b && !hides(k)) { const [x, z] = into(q, E, 2.4, 0); b.yaw = Math.atan2(x - b.p.x, z - b.p.z); b.v.g.rotation.y = b.yaw; b.st = 'stand'; b.up = b.D ? 1 : 0; b.amb9 = { E, s: 0, t: 0 }; } return b; }); },
  // on their round through the rooms next to each other
  round(H, q, c) { const m = H.m, W = m.links.filter(l => (l.a === q || l.b === q) && !l.lock && !l.hide && !l.gate9).map(l => l.a === q ? l.b : l.a).filter(e => !['treasury', 'boss', 'court', 'rest', 'secret', 'puzzle', 'turner'].includes(e.kind) && e.wing !== 'folk'); if (!W.length) return null; const way = [q, W[0], q, ...(W[1] ? [W[1]] : [])], L = band(H, q, Math.min(3, c.n), 'post'); let lead = null; return L.map((k, i) => { const b = put(H, q, k, q.x + (i % 2) * .8, q.z + i * 1.2, undefined); if (!b || hides(k)) return b; if (!lead) { lead = b; b.way9 = { L: way, i: 1, w: 0 }; } else b.lead9 = lead; return b; }); },
  // one of them is helping itself to something, and it isn't going to stay for a fight
  thief(H, q, c) { const m = H.m, K = m.hall.cast.k.map(e => e[0]).filter(k => !far(k) && !hides(k) && !FOES[k]?.stay && !FOES[k]?.still).sort((a, b) => (FOES[b]?.sp || 2) - (FOES[a]?.sp || 2)), to = m.rooms.filter(e => e !== q && e.grp9 && e.dp9 >= q.dp9).sort((a, b) => a.dp9 - b.dp9)[0] || m.rooms.filter(e => e.grp9 && e !== q)[0]; if (!K.length || !to) return null; const k = one(m.r, K.slice(0, 2)), f = m.finds.L.find(f => Math.abs(f.p.x - q.x) < q.hx && Math.abs(f.p.z - q.z) < q.hz && ['iron', 'crate', 'sack'].includes(f.k)), x = f ? f.p.x + (q.x - f.p.x) * .25 : q.x, z = f ? f.p.z + (q.z - f.p.z) * .25 : q.z, b = put(H, q, k, x, z, f ? f.p : undefined, { post: 'guard', b: { dul9: .8, rich9: 3.2 } }); if (b) { b.run9 = { q: to, on: 0 }; b.post9 && (b.post9.k = 'loot'); } return [b]; },
  // somebody special, and two who do what it says
  captain(H, q, c) { if ((H.capN || 0) >= (H.m.hall.floor < 4 ? 1 : 2)) return null; const L = band(H, q, Math.max(2, c.n), 'post'), i = L.findIndex(k => !pack(k) && !far(k) && !hides(k)); if (i < 0) return null; const K = L.splice(i, 1)[0], X = c.X || { x: q.x, z: q.z, dx: -c.E.dx, dz: -c.E.dz }, b = put(H, q, K, ...into(q, X, 3, 0), c.E, { post: 'guard' }); if (!b) return null; Den.crown9(H, b, one(rnd, ['quick', 'thick', 'mend', 'thorn']), one(rnd, Den.CNAME[H.m.hall.th] || Den.CNAME[''])); H.cap9 = b; H.capN = (H.capN || 0) + 1; return [b, ...L.map((k, i) => put(H, q, k, ...into(q, X, 3.4, (i % 2 ? -1 : 1) * (1.6 + .5 * i)), c.E, { post: 'guard' }))]; },
  // round the fire, with their backs to you
  feast(H, q, c) { const f = H.m.fires.find(f => Math.abs(f.x - q.x) < q.hx && Math.abs(f.z - q.z) < q.hz); if (!f) return null; const L = band(H, q, Math.max(2, c.n), 'post'), a0 = Math.atan2(q.x - f.x, q.z - f.z); return L.map((k, i) => { const a = a0 + (i - (L.length - 1) / 2) * .95; return put(H, q, k, f.x + Math.sin(a) * 1.55, f.z + Math.cos(a) * 1.55, f, { post: 'talk', b: { dul9: .6 } }); }); },
  // the ones with something to throw at the far side, and somebody in the way
  snipe(H, q, c) { const k0 = draw(H, q, 'far'); if (!k0) return null; const E = c.E, o = [q.x - E.x, q.z - E.z], A = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => [x * (q.hx - 1.4), z * (q.hz - 1.4)]).sort((a, b) => b[0] * o[0] + b[1] * o[1] - a[0] * o[0] - a[1] * o[1])[0], N = c.n > 2 ? 2 : 1, out = []; for (let i = 0; i < N; i++) out.push(put(H, q, i ? draw(H, q, 'far') : k0, q.x + A[0] + (A[0] ? 0 : (i - (N - 1) / 2) * 3), q.z + A[1] + (A[1] ? 0 : (i - (N - 1) / 2) * 3), E, { post: 'guard' })); for (const k of band(H, q, Math.max(1, c.n - 1), 'post').filter(k => !far(k))) out.push(put(H, q, k, q.x + (rnd() - .5) * 2, q.z + (rnd() - .5) * 2, E, { post: 'guard' })); return out; },
  // a whole pack of them, and some of them are asleep
  nest(H, q, c) { const r = H.m.r, k = draw(H, q, 'pack') || draw(H, q, 'near'), D = FOES[k], n = D?.pack ? D.pack[1] : Math.max(2, c.n), a = r() * 6.283, x = q.x + Math.cos(a) * q.hx * .45, z = q.z + Math.sin(a) * q.hz * .45; return Array.from({ length: n }, (_, i) => put(H, q, k, x + Math.cos(i * 2.1) * 1.2, z + Math.sin(i * 2.1) * 1.2, { x, z }, i % 3 === 0 && !hides(k) ? {} : { nap: 1 })); },
  // nobody in particular, on a walk of its own
  lone(H, q, c) { return band(H, q, c.n, 'near').map(k => put(H, q, k, q.x + (rnd() - .5) * q.hx, q.z + (rnd() - .5) * q.hz)); },
};

// ---------- who stands where ----------
// PL: how full each kind of room is (husks.js)
export function people(H, PL) {
  const m = H.m, P = m.hall, C = P.cast, r = m.r; if (!C) return false; trace(m); const O = P.odd?.k, full = q => (PL[q.kind]?.[0] || 0), ok = q => full(q) > 0 && q.wing !== 'folk' && q !== m.first && q.dp9 > 0 && !['boss', 'court', 'rest'].includes(q.kind);
  const all = m.rooms.filter(ok), want = Math.round((C.n[0] + Math.floor(r() * (C.n[1] - C.n[0] + 1))) * (1 + .1 * m.K('spoor')) + (O === 'awake' ? 1 : 0) + (m.rooms.length > 15) + (m.rooms.length > 18)), G = [], take = q => { if (q && !G.includes(q) && G.length < want && !q.calm) { G.push(q); q.grp9 = 1; } };
  // first whoever stands in your way, then the wings, then wherever there's room
  for (const q of all.filter(q => q.strong)) take(q); for (const q of all.filter(q => q.kind === 'end')) take(q); for (const q of all.filter(q => q.kind === 'den')) take(q); const M = all.filter(q => q.main && !q.loop && q.kind !== 'end'); for (const q of M.sort(() => r() - .5).slice(0, Math.max(2, want - 2))) take(q); for (const q of all.filter(q => q.arm)) take(q); for (const q of [...all].sort((a, b) => full(b) * (.5 + r()) - full(a) * (.5 + r()))) take(q);
  const calm = ['sleep', 'talk', 'feast', 'nest', 'lone']; let S9 = [...C.sc]; if (O === 'awake') S9 = ['gate', 'round', 'ambush', 'snipe', 'gate', 'captain'].filter(s => !calm.includes(s)); if (O === 'thieves') S9 = ['thief', 'thief', ...S9]; const left = [], next = (q, c, B) => { for (let t = 0; t < 2; t++) { if (!left.length) left.push(...[...S9].sort(() => r() - .5)); for (let i = 0; i < left.length; i++) { const s = left[i], L = SCENE[s](H, q, c, B)?.filter(Boolean); if (L?.length) { left.splice(i, 1); return [s, L]; } } left.length = 0; } return ['lone', SCENE.lone(H, q, c).filter(Boolean)]; };
  // no more of them than somebody can take on in one go. Small ones count for half
  const lim = (C.max || (P.id === 'cellar9' ? [9, 11, 12, 13, 15, 12] : P.id === 'below' ? [14] : [10, 12, 13, 15, 13])[Math.min(P.floor, P.id === 'cellar9' ? 6 : P.id === 'below' ? 1 : 5) - 1]) + (O === 'awake' ? 2 : 0) + (P.id === 'below' ? Math.min(4, Math.floor(P.floor / 6)) : 0), heavy = () => H.L.reduce((a, b) => a + (b.gone || b.big ? 0 : wt(b.k)), 0);
  m.scenes9 = []; let togo = G.length; for (const q of G.sort((a, b) => a.dp9 - b.dp9)) {
    const W0 = heavy(), share = (lim - W0) / togo--; if (share < .7 && q.kind !== 'end' && !q.strong && !(q.hub && m.hub9)) { q.grp9 = 0; continue; }
    const l = q.in9, E = l ? Den.mouth(m, q, l) : { x: q.x + q.hx, z: q.z, dx: 1, dz: 0 }, on = m.links.filter(e => (e.a === q || e.b === q) && e !== l && !e.hide && !e.lock).map(e => ({ e, o: e.a === q ? e.b : e.a })).sort((a, b) => (b.o.main || 0) - (a.o.main || 0) || b.o.dp9 - a.o.dp9)[0], X = q.down && q === m.end ? q.down : on ? Den.mouth(m, q, on.e) : null; let n = C.z[0] + Math.floor(r() * (C.z[1] - C.z[0] + 1)); if ((q.strong || q.kind === 'den') && n < 3) n++; if (full(q) < .8 && n > 1) n--; n = clamp(n, 1, Math.max(1, Math.round(share + .15))); const c = { E, X, n, l }; let R = null;
    if (q.kind === 'end' || q.hub && m.hub9) { if (q.hub) { const g = m.links.find(e => e.gate9); c.X = Den.mouth(m, q, g); } const L = SCENE.gate(H, q, c)?.filter(Boolean); if (L?.length) R = ['gate', L]; } else if (q.strong || q.kind === 'den' || O === 'rich' && m.treasury?.in9 && (m.treasury.in9.a === q || m.treasury.in9.b === q)) { const L = ((P.floor > 1 || P.id === 'below') && SCENE.captain(H, q, c) || SCENE.nest(H, q, c))?.filter(Boolean); if (L?.length) R = [H.cap9 && L.includes(H.cap9) ? 'captain' : 'nest', L]; } R ||= next(q, c); m.scenes9.push({ q, s: R[0], L: R[1] });
  }
  // everybody who lives here is at home: whoever hasn't had a place so far gets one
  for (const [k] of C.k) { if (H.L.some(b => b.k === k)) continue; const Q = m.scenes9.filter(g => (!FOES[k]?.room || FOES[k].room(m, g.q)) && g.q.kind !== 'end').sort((a, b) => a.L.length - b.L.length)[0]; if (!Q) continue; const n = pack(k) ? FOES[k].pack[0] : 1; for (let i = 0; i < n; i++) { const b = put(H, Q.q, k, Q.q.x + (r() - .5) * Q.q.hx, Q.q.z + (r() - .5) * Q.q.hz); if (b) Q.L.push(b); } }
  // what flies about with a light
  const K = P.lmp ?? 'lamp'; if (K && C.lm) { const Q = m.rooms.filter(q => (PL[q.kind]?.[1] || 0) > 0 && q.dp9 > 0 && q.wing !== 'folk').sort(() => r() - .5); for (let i = 0; i < C.lm && Q[i]; i++) if (r() < .75) { const p = H.inRoom(Q[i]); if (p) { const b = H.make(K, p); b.R = Q[i]; H.L.push(b); } } }
  if (O === 'march') { const W = m.rooms.filter(q => q.main && !['boss', 'court', 'rest', 'turner'].includes(q.kind) && q !== m.first && q.dp9 > 0).sort((a, b) => a.dp9 - b.dp9), q = W[W.length >> 1]; if (q && W.length > 1) { let lead = null; for (let i = 0; i < 3 + (P.floor > 3 ? 1 : 0); i++) { const k = draw(H, q, 'post') || draw(H, q), b = put(H, q, k, q.x, q.z + i * 1.1); if (!b || hides(k)) continue; if (!lead) { lead = b; b.way9 = { L: [...W, ...W.slice(1, -1).reverse()], i: W.indexOf(q), w: 0 }; } else b.lead9 = lead; } } }
  return true;
}

// ---------- until they have seen you ----------
// To a place, through the doors. True when it's there
export function along(B, b, to, sp, dt) { let R = b.rt9; if (!R || R.to !== to) R = b.rt9 = { to, s: 0, L: B.route(b.p, to) || [] }; const q = R.L[0] || to, dx = q.x - b.p.x, dz = q.z - b.p.z, d = Math.hypot(dx, dz); if (d < (q === to ? .75 : .5)) { if (q === to) { b.rt9 = null; return true; } R.L.shift(); return false; } B.turn(b, Math.atan2(dx, dz), 5, dt); if (B.go(b, dx, dz, sp, dt)) R.s = Math.max(0, R.s - dt); else if ((R.s += dt) > .5) { B.go(b, dz * (b.side || 1), -dx * (b.side || 1), sp, dt); if (R.s > 1.6) { b.side = -(b.side || 1); b.rt9 = null; } } return false; }
const SAYS = { cellar9: ['gob9', .22], choir: ['gurgle', .2], other: ['gurgle', .2], lodge: ['whisper', .25], mill: ['creak', .2], oak: ['creak', .2], roots: ['creak', .2], grey: ['creak', .2], stacks9: ['page', .25], tower9: ['tick', .3], salt9: ['knock', .2] };
// husks.js, patrol(): somebody with something to do. True if that's all for now
export function idle(B, b, dt) {
  const m = B.m, t = m.t, L = b.lead9; if (L) { if (L.gone || L.st === 'dead') { b.lead9 = null; return false; } const dx = L.p.x - b.p.x, dz = L.p.z - b.p.z, d = Math.hypot(dx, dz); if (d > 1.9) { if (B.see(b, B.mid(L), 14)) { B.turn(b, Math.atan2(dx, dz), 5, dt); B.go(b, dx, dz, d > 3.5 ? 1.9 : 1.15, dt); } else along(B, b, L.p, 1.7, dt); } else b.amt = damp(b.amt, 0, 6, dt); return true; }
  const W = b.way9; if (W) { const q = W.L[W.i % W.L.length], P = W.p ||= spotIn(B, q); if (W.w > 0) { W.w -= dt; b.amt = damp(b.amt, 0, 6, dt); b.yaw += Math.sin(t * .8 + b.sd) * dt * .5; return true; } if (along(B, b, P, 1.15, dt)) { W.i++; W.p = null; W.w = 1.2 + rnd() * 2; } return true; }
  const Q = b.post9; if (!Q) return false; if (Math.hypot(Q.x - b.p.x, Q.z - b.p.z) > .9) { Q.v ||= V3(Q.x, b.home.y, Q.z); along(B, b, Q.v, 1.3, dt); return true; } b.amt = damp(b.amt, 0, 6, dt); B.turn(b, Q.yaw + (Q.k === 'guard' ? .55 * Math.sin(t * .45 + b.sd) : Q.k === 'loot' ? .3 * Math.sin(t * 3 + b.sd) : .18 * Math.sin(t * 1.7 + b.sd)), 2.4, dt);
  if (Q.k !== 'guard' && t > (Q.t || 0)) { Q.t = t + 1.8 + rnd() * 3; const d = b.p.distanceTo(m.w.pos); if (d < 11) { const s = Q.k === 'loot' ? ['coin', .3] : SAYS[m.hall.th] || ['whisper', .2]; sfx(s[0], s[1] * clamp(1.2 - d / 11)); } } return true;
}
const spotIn = (B, q) => { const m = B.m; for (let i = 0; i < 20; i++) { const x = q.x + (rnd() - .5) * q.hx * .8, z = q.z + (rnd() - .5) * q.hz * .8; if (m.free(q, x, z, .4)) return V3(x, q.y, z); } return V3(q.x, q.y, q.z); };
// In the middle of a fight, but it has something else in mind. True if it does that
export function mind(B, b, dt, D) {
  const R = b.run9; if (!R) return false; if (!R.on) { R.on = 1; R.p = spotIn(B, R.q); sfx('coins'); sfx('swish'); b.spT = 0; first('thief', 'It’s running off with something! If you get it before it reaches its friends, you can have all of it.', '', 7000); }
  const sp = Math.min(4.5, Math.max(3.1, (b.D?.sp || 2.2) * 1.35)); if (rnd() < dt * 7) B.m.sparks.add(b.p.x, b.p.y + .7, b.p.z, (rnd() - .5) * 1.2, 1, (rnd() - .5) * 1.2, { life: .6, size: .022, c: [6, 4.4, 1.2] });
  if (along(B, b, R.p, sp, dt)) { b.run9 = null; b.rich9 = 1.4; b.post9 = null; sfx('howl', .4); let n = 0; for (const e of B.L) if (e !== b && !e.gone && !e.big && (e.st === 'stand' || e.st === 'roam') && e.R === R.q) { e.hunt = 12; B.wake(e); n++; } if (n && b.p.distanceTo(B.m.w.pos) < 30) toast('It has got to its friends.', 'bad', 3000); } return true;
}

// ---------- every moment ----------
let T9 = null;
export function tick(B, dt) {
  const m = B.m, P = m.hall, w = m.w, t = m.t; if (!P?.cast || B.F.out) return; if (T9?.m !== m) T9 = { m, n: 0, hunt: P.odd?.k === 'hunted' ? 75 : P.hunt ? 260 : 0 };
  for (const b of B.L) {
    if (b.gone) continue; if (b.zz9) { if (b.st !== 'stand') { b.zz9 = 0; continue; } if (t > (b.zT || 0)) { b.zT = t + 2.6 + rnd(); const d = b.p.distanceTo(w.pos); if (d < 12) { const q = B.mid(b); for (let i = 0; i < 3; i++) m.dust.add(q.x + Math.sin(b.yaw) * .3, q.y + .1, q.z + Math.cos(b.yaw) * .3, Math.sin(b.yaw) * .1, .25 + .1 * i, Math.cos(b.yaw) * .1, { life: 1.8, size: .03, size1: .2, c: [.75, .75, .78], a: .22, fadeIn: .4 }); if (d < 8) sfx('breath', .22 * (1 - d / 9)); } } }
    const A = b.amb9; if (A) { if (b.st !== 'stand') { b.amb9 = null; continue; } lurk(B, b, A, dt); }
  }
  if (T9.hunt && P.odd?.k !== 'done' && (T9.n += B.F.near ? 0 : dt) > T9.hunt) { T9.hunt = 0; hunter(B); }
}
// beside the door, until you have come in
function lurk(B, b, A, dt) {
  const m = B.m, w = m.w, E = A.E, x = w.pos.x - E.x, z = w.pos.z - E.z, deep = -(x * E.dx + z * E.dz), side = Math.abs(x * E.dz - z * E.dx), D = Math.hypot(b.p.x - w.pos.x, b.p.z - w.pos.z); if (Math.abs(w.pos.y - b.p.y) > 1.5) return;
  if (deep < 0 && deep > -5 && side < 1.6) { if ((A.t -= dt) < 0) { A.t = 1.1 + rnd() * .8; const a = ang(Math.atan2(-(b.p.x - w.pos.x), -(b.p.z - w.pos.z)) - w.yaw); sfxAt('skit', clamp(-Math.sin(a) * 1.1, -1, 1)); for (let i = 0; i < 5; i++) m.dust.add(E.x - E.dx * .2 + (b.p.x - E.x) * .45 + (rnd() - .5) * .3, b.p.y + 1.9 + rnd() * .4, E.z - E.dz * .2 + (b.p.z - E.z) * .45 + (rnd() - .5) * .3, 0, -.5, 0, { life: 1, size: .03, c: [.6, .55, .48], a: .6, grav: 2 }); } return; }
  const sneak = m.off ? 1.25 : 1, see = Math.abs(ang(Math.atan2(-(b.p.x - w.pos.x), -(b.p.z - w.pos.z)) - w.yaw)) < .5 && D < 6 && B.see(b, m.camera.position, 8); if (see && (A.s += dt * sneak) > .42) { b.amb9 = null; B.wake(b); b.st = 'rest'; b.t = 0; b.restT = 1.25; Cl.open(B, b, 1.5, 1.25); sfx('glint'); first('spot', 'You saw it before it could jump out at you. It’s too surprised to defend itself: hit it now.'); return; }
  if (deep > 2.1 && !see || deep > 3.4 || D < 1.1) { b.amb9 = null; B.wake(b); b.st = 'circle'; b.t = 0; b.wait = .12; b.up = Math.max(b.up, .6); for (const e of B.L) if (e.amb9 && e.amb9.E === E) { e.amb9 = null; B.wake(e); e.st = 'circle'; e.t = 0; e.wait = .7; } sfx('swish'); Cl.hint(B, b); first('amb', 'They were waiting beside the door. If you hear scratching before you go in, or see dust falling, look round the corner first.', '', 8000); }
}
// Somebody comes after you, and it doesn't lose the trail
function hunter(B) { const m = B.m, P = m.hall, K = P.cast.k.map(e => e[0]).filter(k => !far(k) && !hides(k) && !pack(k) && !FOES[k]?.still), k = one(rnd, K.length ? K : SUIT), Q = m.rooms.filter(q => q.dp9 >= 0 && !['treasury', 'secret', 'boss', 'court'].includes(q.kind) && Math.hypot(q.x - m.w.pos.x, q.z - m.w.pos.z) > 13).sort((a, b) => Math.hypot(a.x - m.w.pos.x, a.z - m.w.pos.z) - Math.hypot(b.x - m.w.pos.x, b.z - m.w.pos.z)), q = Q[0]; if (!q) return; const b = put(B, q, k, q.x, q.z); if (!b) return; Den.crown9(B, b, 'thick', 'The Hunter'); b.hunt = 1e9; b.hnt9 = 1; sfx('howl'); sfx('rumble', .5); toast('Something has picked up your trail, and it’s coming this way.', 'bad', 5000); }
// Before you walk in: the fires are out (odd: dark)
export function begin(m) { const O = m.hall.odd; if (O?.k === 'dark') { for (const f of m.fires) { f.out9 = 1; if (f.g) f.g.scale.setScalar(.001); } const L = m.fires.map(f => [f.x, f.z]); m.lampP = m.lampP.filter(p => !L.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < .6)); } }
void input;
