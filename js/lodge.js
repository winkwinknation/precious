// The level without a name: what it looks like, the nine lamps of the crew, the eyes in the walls, how afraid you are, and the fight at the end.
// Where the rooms are and how you walk comes from hallmap.js. How the quest leads here is in cases.js.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, noise3, resetLook, look } from './core.js';
import { light } from './tex.js';
import { MATS, Builder } from './world.js';
import { Halls } from './hallmap.js';
import { Fit } from './hallfit.js';
import { KIND } from './finds.js';
import { Host } from './husks.js';
import { grid, rbox } from './props.js';
import { lathe } from './designs.js';
import { rod, W2, inside, mul } from './indoors.js';
import { wall } from './town.js';

import { mats, cut, splinter, fang, eggs, eyeGeo, eyeMat } from './lodgekit.js'; import { mats9, Limbs, Teeth, Eyes } from './horror.js';
import { S } from './state.js';
import { toast, hud } from './ui.js';
import * as P from './panels.js';
import { sfx } from './audio.js';

const own = (g, f) => { const b = new Builder(); f(b); b.build(g); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const CW = 1.15, CS = 2.05, CR = .95, HEAD = CS + CR, DIRS = { n: [0, -1, 0], s: [0, 1, PI], e: [1, 0, -PI / 2], w: [-1, 0, PI / 2] };
const hash = (a, b, s) => { const q = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
// The nine lamps, one for everybody who came up again, and what you see while one of them starts to burn. Cases.js tells the rest
export const CREW = [
  ['Hob Carrow, foreman', 'For a moment there is a man next to the lamp. He is counting on his fingers. He gets to eight, looks at his hands, and starts again.'],
  ['Edith Lorne', 'Somebody laughs, quite close to you, and a woman says: “Come on, Tam, it’s only a hole.” Then it is quiet.'],
  ['Tam Brickett', 'There is a smell of bacon and pipe tobacco. It is gone before you can turn round.'],
  ['Lew Sandys', 'Two brothers are arguing about whose turn it is to carry the drill. One of them stops in the middle of a word.'],
  ['Dob Sandys', '“Lew?” says somebody behind you. “Lew, who’s that sitting next to you?”'],
  ['Nell Orrin', 'You hear a woman, very calm. “Don’t look into it. Put your jacket over it, and don’t look into it.”'],
  ['Jory Vance', 'A young man is singing to himself. It is the song about the crew. He sings eight, and then he sings nine, and then he laughs.'],
  ['Peg Rudd', 'You see a hand with a polishing cloth, and a stone in it. She holds the stone up to her eye. You know how that feels. You do it every day.'],
  ['Elias Crane', 'This lamp is not like the others. It is cut from one piece of black stone, and it burns all the same. A man is standing next to it. He is looking at his hands, front and back, as if somebody had only just given them to him.'],
];
export const LODGE = {
  title: 'It was here before there were lamps', half: 'The Lodger reaches for the lamps, and one of them goes out.', meet: 'That lamp isn’t being carried by anybody. Wait for the golden star before it strikes, and hit it then.', onLamp: null,
  lamp: (n, who) => { const left = CREW.length - lit().length, on = lit().filter(i => Math.floor(i / 3) === Math.floor(n / 3)).length; P.note(who[0], [who[1], left ? '' : 'All nine of them are burning now.'].filter(Boolean), () => { LODGE.onLamp?.(n); toast(on > 2 ? 'All the lamps on this floor are burning. You can see the stairs down now.' : `The dark moves back a little. ${on > 1 ? 'One more lamp' : 'Two more lamps'} on this floor.`, 'good', 5000); }, 'Go on'); },
};
// The foreman's log, scratched into the wall. One page on each floor, and one for whoever comes back
export const LWALLS = [
  { t: 'The foreman’s log', p: ['14 JANUARY. TOLLIVER’S OFFICE SAYS THERE IS GRAIN FOR WHOEVER BRINGS UP SOMETHING WORTH SELLING. EIGHT OF US WENT DOWN: ADA, TAM, THE SANDYS BROTHERS, NELL, JORY, PEG AND ME. H. CARROW.', 'WE BROKE THROUGH INTO A ROOM THAT IS NOT ON THE PLAN. THE WALLS ARE BLACK GLASS. PEG SAYS THAT SOMEBODY HAS CUT THEM.'] },
  { t: 'The foreman’s log, second page', p: ['15 JANUARY. PEG HAS LOOKED AT THE WALLS WITH HER LOUPE. SHE SAYS IT IS THE BEST CUT SHE HAS EVER SEEN, AND THAT THE FACETS ARE ON THE INSIDE. SHE SAYS IT IS A STONE, AND WE ARE STANDING IN IT.', 'LEW SAW A LAMP AT THE END OF THE PASSAGE AND WENT TO SEE WHO IT WAS. JORY PULLED HIM BACK BY HIS BELT. THERE WAS NO HAND ON THE LAMP. THERE WERE TEETH BEHIND IT.'] },
  { t: 'The foreman’s log, third page', p: ['17 JANUARY, OR 18. I SHARED OUT THE BREAD THIS MORNING. I CUT IT INTO EIGHT, THE SAME AS ALWAYS, AND ONE OF US WENT WITHOUT.', 'SO I COUNTED. I COUNTED THREE TIMES. THEN I ASKED EVERYBODY FOR THEIR NAME, AND I KNEW EVERY ONE OF THEM. I HAVE KNOWN THEM FOR YEARS. ALL NINE.'] },
  { t: 'The foreman’s log, fourth page', p: ['NELL IS THE ONLY ONE WHO WILL TALK ABOUT IT. SHE THINKS IT SEES US THROUGH CUT STONES, THE WAY WE LOOK OUT OF A WINDOW. AND SHE THINKS IT FISHES. IT HANGS OUT SOMETHING WE WANT, AND IT WAITS UNTIL WE COME TO GET IT.', 'FIRST IT WAS A LAMP. THEN IT WORKED OUT WHAT WE WANT MOST DOWN HERE, AND THAT IS ONE MORE PAIR OF HANDS. SO IT MADE ONE OF US. HE DOESN’T KNOW. I AM NOT GOING TO TELL HIM. HE GAVE ME HALF HIS BREAD.'] },
];
export const LFALLEN = {
  lodger: ['It takes a long time to stop moving. The arms go first, one after the other. The mouth opens and shuts a few more times with nothing in it.', 'All round the room the mouths in the rock go slack, and the eyes in the walls close. The last one looks at you for a little longer than the rest. Then it shuts as well.', 'The nine lamps are still burning. It is just a cave now. It is cold, and it smells of lamp oil and low tide.'],
};
const lit = () => (S.cs ||= {}).lamps ||= [];

// ---------- a miner's lamp on a post, as a thing that you can use ----------
KIND.crew = { rad: .5, solid: .26, say: 'Light the lamp', name: 'A miner’s lamp', tall: 1.1, r: .2 };
Fit.prototype.crew = function (g, f) {
  own(g, b => { b.geo('oak', new THREE.CylinderGeometry(.036, .048, 1.24, 8), 0, .60, 0, { c: [.42, .32, .23], uvs: [.4, 1.4] }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4, s = Math.sin(a), c = Math.cos(a); rod(b, 'oak', [[s * .30, .012, c * .30], [s * .03, .40, c * .03]], .021, { c: [.36, .27, .19] }); } b.geo('iron', new THREE.CylinderGeometry(.060, .052, .03, 10), 0, 1.235, 0, { c: [.6, .52, .46] }); b.geo('brass', rbox(.17, .07, .008, .003, 1), 0, .98, .046, { c: f.n === 8 ? [.32, .30, .36] : [1, .82, .5] });
    const c = f.n === 8 ? ['nglass', [1.1, 1, 1.2]] : ['iron', [.62, .54, .48]]; b.geo(c[0], lathe([[0, 0], [.072, 0], [.076, .02], [.060, .05], [.056, .055]], 14), 0, 1.25, 0, { c: c[1] }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; rod(b, c[0], [[Math.sin(a) * .060, 1.30, Math.cos(a) * .060], [Math.sin(a) * .056, 1.45, Math.cos(a) * .056]], .005, { c: c[1] }); } b.geo(c[0], lathe([[.066, 0], [.068, .015], [.040, .055], [.026, .085], [0, .088]], 14), 0, 1.45, 0, { c: c[1] }); rod(b, c[0], [[-.05, 1.50, 0], [-.045, 1.60, 0], [0, 1.635, 0], [.045, 1.60, 0], [.05, 1.50, 0]], .005, { c: c[1] }); b.geo('soft', new THREE.CylinderGeometry(.013, .015, .055, 8), 0, 1.325, 0, { c: [.85, .80, .68] }); });
  const m = this.m, F = f.fl = new THREE.Mesh(new THREE.SphereGeometry(.017, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5.2, 1.7) })); F.position.y = 1.375; F.scale.set(1, 1.9, 1); g.add(F); F.visible = !!f.done; f.lp = V3(f.p.x, f.p.y + 1.62, f.p.z); f.lp.k = 1.35; f.lp.col = 0xffa95a; if (f.done) m.lampP.push(f.lp); m.crews.push(f);
};

// ---------- the look ----------
export class Lodge extends Halls {
  raise() { mats(); mats9(); this.eyes = []; this.crews = []; this.seen9 = 0; this.fear = 0; this.sores = []; this.droops = []; this.done9 = lit().length > 8 && !!S.hl?.won?.lodger; super.raise(); this.openEyes(); this.openMouths(); }
  // what has to stand somewhere before the furniture does
  extra(fit) {
    const P = this.hall, f = P.floor, by = k => this.rooms.filter(q => q.kind === k); if (P.boss) { const q = this.end; for (let i = 0; i < 9; i++) { for (let t = 0; t < 14; t++) { const a = (i + .5) / 9 * TAU + (t % 2 ? 1 : -1) * Math.ceil(t / 2) * .09, R = 5.5 - .12 * (t % 3), x = q.x + Math.sin(a) * R, z = q.z + Math.cos(a) * R; if (!this.free(q, x, z, .45) && t < 13) continue; fit.put('crew', x, z, q.y, a + PI, { q, n: i, done: 1, arena: 1 }); this.keep(q, x, z, .4); break; } } return; }
    const L = [...by('hall'), ...by('study'), ...by('store'), ...by('guard'), ...by('end'), ...by('fount')], used = []; for (const q of L) { if (used.length > 2) break; const n = (f - 1) * 3 + used.length, k = fit.against('crew', q, .9, .7, { n, done: lit().includes(n) ? 1 : 0 }); if (k) used.push(k); }
  }
  // Nobody goes further down before the lamps on this floor burn
  wait() { if (this.hall.boss) return ''; const n = this.crews.filter(f => !f.done).length; return n ? `You can’t see a single step down there. ${n === 1 ? 'One lamp on this floor is' : `${['', '', 'Two', 'Three'][n]} lamps on this floor are`} still out.` : ''; }
  lampOn(f) {
    f.done = 1; f.fl.visible = true; if (!this.lampP.includes(f.lp)) this.lampP.push(f.lp); sfx('ignite'); this.fear = Math.max(0, this.fear - .35); for (let i = 0; i < 12; i++) this.sparks.add(f.p.x, f.p.y + 1.4, f.p.z, (Math.random() - .5) * .6, Math.random() * .8, (Math.random() - .5) * .6, { life: .8, size: .014, c: [6, 3.4, 1] });
    if (f.arena) return; if (!lit().includes(f.n)) { lit().push(f.n); this.o.onLamp?.(f.n, CREW[f.n]); }
  }
  lampOff(f) { f.done = 0; f.fl.visible = false; const i = this.lampP.indexOf(f.lp); if (i >= 0) this.lampP.splice(i, 1); sfx('snuff'); for (let i = 0; i < 9; i++) this.dust.add(f.p.x, f.p.y + 1.45, f.p.z, (Math.random() - .5) * .2, .35 + Math.random() * .3, (Math.random() - .5) * .2, { life: 2, size: .05, size1: .3, c: [.30, .32, .34], a: .3, drag: 1 }); }
  burning() { return this.crews.filter(f => f.done).length; }

  // ---------- stone ----------
  // How far a point of the wall stands out. Flat pieces with sharp edges, as if somebody had started to cut the rock and then changed their mind
  relief(i, j, s) { return .03 + .24 * hash(i, j, s) * (.6 + .4 * hash(i + 3, j, s + 1)); }
  panel(b, m, x0, x1, y0, y1, s, near, H) {
    const lo = light(), nu = Math.max(1, Math.round((x1 - x0) / (lo ? .72 : .5))), nv = Math.max(1, Math.round((y1 - y0) / (lo ? .8 : .55))); b.geo(m, grid(nu, nv, (u, v) => { const i = Math.round(u * nu), j = Math.round(v * nv), e = i === 0 || i === nu || j === 0 || j === nv, x = lerp(x0, x1, u) + (e ? 0 : (hash(i, j, s + 5) - .5) * .30), y = lerp(y1, y0, v) + (e ? 0 : (hash(j, i, s + 7) - .5) * .30), d = this.relief(i, j, s) * smooth(0, .45, near(x, y)), g = lerp(.5, 1, smooth(0, .9, y)) * lerp(.6, 1, smooth(0, .9, H - y)) * (.75 + .4 * hash(i, j, s + 9)); return [x, y, d, x / 1.7, y / 1.7, this.T.st.map(c => c * g)]; }, { exact: 1 }));
  }
  face(b, q, k, L, H, holes) {
    const s = Math.floor(this.r() * 60), r = this.r, h2 = [...holes].sort((a, c) => a.x - c.x), g = .30, near = (x, y) => { let v = 9; for (const h of h2) v = Math.min(v, Math.max(Math.abs(x - h.x) - CW - g, y - HEAD - .34)); return v; };
    for (const h of h2) { wall(b, 'nrock', Math.max(-L, h.x - CW - g - .02), Math.min(L, h.x + CW + g + .02), 0, HEAD + .38, 0, [h], mul(this.T.st, .8), { lo: .4, hi: .7 }); if (H > HEAD + .4) this.panel(b, 'nrock', h.x - CW - g, h.x + CW + g, HEAD + .34, H, s, near, H); }
    const parts = []; let x = -L; for (const h of h2) { if (h.x - CW - g > x + .05) parts.push([x, h.x - CW - g]); x = h.x + CW + g; } if (L > x + .05) parts.push([x, L]);
    for (const [a, e] of parts) { const w = e - a, y1 = Math.min(H, 3.3), glass = w > 1.5 && r() < .20; this.panel(b, glass ? 'nglass' : 'nrock', a, e, 0, H, s, near, H);
      const n = Math.floor(w / 2.3 + r() * .7); for (let i = 0; i < n; i++) { const cx = lerp(a + .6, e - .6, (i + .5 + (r() - .5) * .3) / n); if (e - a < 1.4) break; const z = r(); if (z < .32 + .05 * this.hall.floor) this.sore(b, q, k, cx, 1.2 + r() * Math.max(.1, y1 - 2.05), .30 + r() * .26); else if (z < .56) this.window9(b, q, k, cx, 1.25 + r() * Math.max(.1, y1 - 2.0), .34 + r() * .34); else this.cluster(q, k, cx, .5 + r() * (y1 - .9), s); } }
  }
  // nothing big stands or hangs in front of a mouth or an eye
  byWall(q, w, off, tries) { for (let i = 0; i < 7; i++) { const p = super.byWall(q, w, off, tries); if (!p || w < 1.4) return p; const by = e => Math.hypot(e.x - p.x, e.z - p.z) < w / 2 + .85; if (!this.sores.some(s => by(s.p)) && !this.eyes.some(e => e.big && by(e.p)) || i > 5) return p; q.things?.pop(); } }
  // from the frame of a wall to the world
  out(q, k, x, y, z) { const [dx, dz, ry] = DIRS[k], c = Math.cos(ry), s = Math.sin(ry); return V3(q.x + dx * q.hx + x * c + z * s, q.y + y, q.z + dz * q.hz - x * s + z * c); }
  // A stone as big as a plate, set into the rock, with an eye behind the table
  window9(b, q, k, x, y, R) {
    const n = 9, a0 = this.r() * TAU, P = [[1.16, .10, .55], [1.0, .34, .9], [.80, .43, 1.15], [.52, .47, 1]]; b.geo('nglass', grid(n, 3, (u, v) => { const [w, z, c] = P[Math.round(v * 3)], a = a0 + (u * n + (Math.round(v * 3) % 2) * .5) / n * TAU; return [x + Math.cos(a) * w * R, y + Math.sin(a) * w * R, z, u, v, c]; }, { exact: 1, loop: 1 })); b.geo('nglass', new THREE.CircleGeometry(R * .54, n, a0 + PI / n), x, y, .466, { c: [.5, .5, .5] });
    this.eyes.push({ p: this.out(q, k, x, y, .40), s: R * .40, y: DIRS[k][2], o: 0, big: 1, sd: this.r() * 9 });
  }
  // A place where the rock has gone soft: a round mouth with teeth, a few eyes round it, and arms that feel about
  sore(b, q, k, x, y, R) {
    if (this.sores.length > (light() ? 9 : 22)) return this.cluster(q, k, x, y, 0); const lo = light(), sd = this.r() * 90, nu = lo ? 24 : 34, nv = lo ? 10 : 16, C = [[.26, .15, .14], [.40, .10, .085], [.09, .010, .012]].map(c => c.map(v => v * 1.0)); b.geo('nmeat', grid(nu, nv, (u, v) => {
      const a = -u * TAU, c = Math.cos(a), s = Math.sin(a), n = noise3(c * 1.7 + sd, s * 1.7, 3) + .5 * noise3(c * 4, s * 4 + sd, v * 5); let r, z, col; if (v < .62) { const f = v / .62; r = lerp(1.62 + .55 * n, .56, f); z = .02 + .33 * Math.pow(f, .75) + .05 * n * f + .022 * Math.sin(f * 21 + n * 3); col = mul(C[0], .5 + .6 * f).map((e, i) => lerp(e, C[1][i], smooth(.7, 1, f))); } else if (v < .78) { const f = (v - .62) / .16; r = .56 - .12 * f; z = .35 + .07 * Math.sin(f * PI); col = C[1]; } else { const f = (v - .78) / .22; r = .44 * Math.sqrt(Math.max(0, 1 - f * f)); z = .35 - .09 * smooth(0, .5, f); col = C[1].map((e, i) => lerp(e * .7, C[2][i] * .06, smooth(0, .42, f))); } return [x + c * r * R, y + s * r * R, z, u * 3, v, col];
    }, { exact: 1, loop: 1 })); const M = { q, k, x, y, R, sd, p: this.out(q, k, x, y, .4), n: V3(-DIRS[k][0], 0, -DIRS[k][1]), o: .3, a: 0 }; this.sores.push(M); const n = 2 + Math.floor(this.r() * 3); for (let i = 0; i < n; i++) { const a = this.r() * TAU, d = R * (.98 + this.r() * .45); this.eyes.push({ p: this.out(q, k, x + Math.cos(a) * d, y + Math.sin(a) * d, .20), s: .045 + this.r() * .05, y: DIRS[k][2], o: 0, sd: this.r() * 9 }); }
  }
  openMouths() {
    const lo = light(), n = this.sores.length, NT = lo ? 9 : 14, NA = lo ? 3 : 5; this.NT = NT; this.NA = NA; for (const q of this.rooms) if (q.kind === 'boss' || q.kind === 'hall' || q.kind === 'guard' && this.r() < .6) { const big = q.kind === 'boss', c = big ? (lo ? 6 : 12) : lo ? 2 : 4; for (let i = 0; i < c; i++) { const a = (i + this.r() * .6) / c * TAU, x = q.x + Math.sin(a) * (q.hx - .9) * (.55 + .4 * this.r()), z = q.z + Math.cos(a) * (q.hz - .9) * (.55 + .4 * this.r()), h = q.h - .15; if (h < 3) continue; this.droops.push({ x, y: q.y + h, z, L: Math.min(h - 2.15, big ? 3.0 : 1.7) * (.7 + .3 * this.r()), a, sd: this.r() * 9, p: V3(x, q.y + 1.5, z) }); } }
    this.soreT = n ? new Teeth(n * NT, this.scene) : null; this.soreA = n ? new Limbs('suck', n * NA, this.scene) : null; this.droopA = this.droops.length ? new Limbs('suck', this.droops.length, this.scene) : null; this.mouths(.02, 1);
  }
  mouths(dt, all) {
    const P = this.camera.position, t = this.t || 0, f = this.fw ||= V3(), calm = this.done9, v = this.sv ||= V3(), up = V3(0, 1, 0), X = V3(), at = (M, x, y, z) => { X.crossVectors(up, M.n); return [M.p.x + X.x * x + M.n.x * z, M.p.y + y, M.p.z + X.z * x + M.n.z * z]; }; this.camera.getWorldDirection(f); let any = 0, touch = 0;
    this.sores.forEach((M, i) => {
      v.subVectors(P, M.p); const d = v.length(); if (!all && d > 12) return; any = 1; const front = v.dot(M.n) > 0, seen = -v.dot(f) / d > .93 && d < 3.2, want = calm ? 0 : front && d < 4.2 ? .75 + .3 * Math.sin(t * 7 + M.sd) : .28 + .22 * Math.sin(t * 1.4 + M.sd); M.o = damp(M.o, want, 7, dt); M.a = damp(M.a, calm ? 0 : front && d < 3.6 && !seen ? 1 : 0, seen ? 8 : 1.6, dt); if (M.a > .5 && d < 1.7) touch = 1; if (seen && M.a > .5 && !M.hs) { M.hs = 1; sfx('slither', .8); } if (M.a < .1) M.hs = 0; const R = M.R; X.crossVectors(up, M.n);
      for (let e = 0; e < this.NT; e++) { const a = e / this.NT * TAU, c = Math.cos(a), s = Math.sin(a), k = lerp(1.0, -.25, M.o), r = R * (.50 - .05 * (e % 2)), p = at(M, c * r, s * r, -.035), w = Math.sin(t * 5 + e * 1.7) * .07; this.soreT.put(i * this.NT + e, ...p, -(X.x * c) * k + M.n.x * (.55 + w), -s * k, -(X.z * c) * k + M.n.z * (.55 + w), R * (.42 + .30 * ((e * 5) % 7) / 7), R * .055, -M.n.x, 0, -M.n.z); }
      for (let e = 0; e < this.NA; e++) { const a = (e + .5) / this.NA * TAU + M.sd, c = Math.cos(a), s = Math.sin(a), q = Math.sin(t * .9 + e * 2 + M.sd), L = R * (1.7 + .7 * ((e * 3) % 5) / 5), sh = calm ? .55 : lerp(1, 1.0, M.a), p0 = at(M, c * R * .74, s * R * .74, -.30), i1 = at(M, c * R * 1.1, s * R * 1.1 + .05, .16 * sh), i2 = at(M, c * (R + L * .5) + .06 * q, s * (R + L * .3) - L * .25, .20 * sh + .05 * q), i3 = at(M, c * (R + L * .55) + .12 * q, s * (R + L * .2) - L * (.75 + .15 * q), .06 + .06 * q), k = M.a, g = Math.min(1, (R * 2.6 + .45) / Math.max(.5, d)), T = [lerp(M.p.x, P.x + X.x * c * .3, g), lerp(M.p.y, P.y - .25 + s * .3, g), lerp(M.p.z, P.z + X.z * c * .3, g)], r1 = at(M, c * R * .9, s * R * .9, .30), r2 = T.map((z, j) => lerp(p0[j], z, .62) + (j === 1 ? .14 * q : 0)), mx = (a1, b1) => a1.map((z, j) => lerp(z, b1[j], k)); this.soreA.set(i * this.NA + e, p0, mx(i1, r1), mx(i2, r2), mx(i3, T), R * .145, calm ? .01 : .05 + .03 * k, 1.8 + 2 * k, 6, c * X.x * .2 + M.n.x, .4, c * X.z * .2 + M.n.z, dt, 5); }
    }); if (any) { this.soreT.done(); this.soreA.done(); }
    if (this.droopA) { let on = 0; this.droops.forEach((D, i) => { const dx = P.x - D.x, dz = P.z - D.z, d = Math.hypot(dx, dz); if (!all && d > 15) return; on = 1; const near = calm ? 0 : clamp(1.6 - d / 2.6), q = Math.sin(t * .6 + D.sd), w = Math.cos(t * .5 + D.sd * 2), L = D.L * (calm ? .8 : 1) * (1 + .12 * q), s = Math.sin(D.a), c = Math.cos(D.a), hx = near ? dx / (d || 1) : 0, hz = near ? dz / (d || 1) : 0; this.droopA.set(i, [D.x, D.y + .3, D.z], [D.x + s * .08, D.y - L * .35, D.z + c * .08], [D.x + s * (.22 + .1 * q) + hx * .3 * near, D.y - L * .85, D.z + c * .22 + w * .15 + hz * .3 * near], [D.x + s * (.5 + .2 * w) + hx * .5 * near, D.y - L * (.80 + .12 * w), D.z + c * .5 + q * .25 + hz * .5 * near], .085 + .02 * D.L, calm ? .03 : .10, .9 + near * 2, 6, s, .2, c, dt, 3); }); if (on) this.droopA.done(); }
    return touch;
  }
  // two or three small ones, in a crack
  cluster(q, k, x, y, s) { const n = 2 + Math.floor(this.r() * 3); for (let i = 0; i < n; i++) this.eyes.push({ p: this.out(q, k, x + (this.r() - .5) * .7, y + (this.r() - .5) * .5, .17 + .06 * this.r()), s: .045 + this.r() * .05, y: DIRS[k][2], o: 0, sd: this.r() * 9 }); void s; }
  // a frame of pit props round every way out
  jambs(b, h) { const r = this.r, c = this.T.tr, t = () => (r() - .5) * .05; for (const s of [-1, 1]) { b.geo('oak', new THREE.CylinderGeometry(.105, .12, HEAD - .02, light() ? 8 : 12), s * (CW + .16), HEAD / 2 - .02, .12, { rz: t(), rx: t(), c: mul(c, .85 + r() * .3), uvs: [.5, 2] }); W2(b, 'oak', .34, .06, .30, s * (CW + .16), .03, .13, { c: mul(c, .6), r: .01 }); } b.geo('oak', new THREE.CylinderGeometry(.12, .115, CW * 2 + .86, light() ? 8 : 12).rotateZ(PI / 2), 0, HEAD + .10, .13, { rz: t() * .6, c, uvs: [.5, 2] }); for (const s of [-1, 1]) W2(b, 'oak', .10, .15, .06, s * (CW + .02), HEAD - .10, .10, { c: mul(c, .7), r: .01 }); void h; }
  ground(b, q) { const r = this.r, s = r() * 50, lo = light(), nu = Math.round(q.hx * (lo ? 2 : 3.4)), nv = Math.round(q.hz * (lo ? 2 : 3.4)); b.at(0, 0, 0, 0); b.geo('nrock', grid(nu, nv, (u, v) => { const x = lerp(-q.hx, q.hx, u), z = lerp(-q.hz, q.hz, v), e = Math.min(q.hx - Math.abs(x), q.hz - Math.abs(z)); return [x, .014 * hash(Math.round(u * nu), Math.round(v * nv), s) * smooth(0, .5, e), z, x / 2.4, z / 2.4, this.T.fl.map(c => c * lerp(.5, 1, smooth(0, 1.2, e)) * (.82 + .3 * noise3(x * .8 + s, 2, z * .8)))]; }, { exact: 1 }), q.x, q.y, q.z); }
  barrel(b, q, sp, rise, R, alongX) {
    const L = alongX ? q.hx : q.hz, lo = light(), n = lo ? 7 : 11, nv = Math.max(3, Math.round(L * (lo ? 1.6 : 2.6))), s = Math.floor(this.r() * 90); inside(b, q.x, q.y, q.z, alongX ? PI / 2 : 0, () => {
      b.geo('nrock', grid(n, nv, (u, v) => { const i = Math.round(u * n), j = Math.round(v * nv), e = i === 0 || i === n || j === 0 || j === nv, a = (u + (e ? 0 : (hash(i, j, s) - .5) * .06)) * PI, z = lerp(-L, L, v) + (e ? 0 : (hash(j, i, s) - .5) * .3), k = Math.sin(a), d = .02 + .34 * hash(i, j, s + 3) * k; return [Math.cos(a) * (R - d), sp + k * (rise - d), z, u * 3, z / 1.8, this.T.cl.map(c => c * (.6 + .5 * hash(i, j, s + 6)))]; }, { exact: 1 }));
      for (let i = 0; i < (lo ? 5 : 10); i++) { const a = PI * (.22 + .56 * this.r()), z = lerp(-L + .5, L - .5, this.r()), h = .22 + this.r() * .42; fang(b, Math.cos(a) * (R - .10), sp + Math.sin(a) * (rise - .08) + .05, z, .035 + h * .085, h * 1.15, { rz: PI - Math.cos(a) * .55 }); }
      for (let i = 0; i < 3; i++) { const a = PI * (.3 + .4 * this.r()), z = lerp(-L + .6, L - .6, this.r()), x = Math.cos(a) * (R - .30), y = sp + Math.sin(a) * (rise - .30), v = V3(x, 0, z).applyAxisAngle(V3(0, 1, 0), alongX ? PI / 2 : 0); this.eyes.push({ p: V3(q.x + v.x, q.y + y, q.z + v.z), s: .06 + this.r() * .07, y: 0, down: 1, o: 0, sd: this.r() * 9 }); }
    });
  }
  beams(b, q) {
    const big = q.kind === 'boss', lo = light(), s = Math.floor(this.r() * 90), nu = Math.round(q.hx * (lo ? 1.6 : 2.6)), nv = Math.round(q.hz * (lo ? 1.6 : 2.6)); b.at(0, 0, 0, 0); b.geo('nrock', grid(nu, nv, (u, v) => { const i = Math.round(u * nu), j = Math.round(v * nv), e = i === 0 || i === nu || j === 0 || j === nv, x = lerp(-q.hx, q.hx, u) + (e ? 0 : (hash(i, j, s) - .5) * .3), z = lerp(-q.hz, q.hz, v) + (e ? 0 : (hash(j, i, s) - .5) * .3), f = Math.min(q.hx - Math.abs(x), q.hz - Math.abs(z)); return [x, -(1.0 * Math.pow(1 - clamp(f / 1.7), 2) + .40 * hash(i, j, s + 3)), z, x / 1.8, z / 1.8, this.T.cl.map(c => c * (.5 + .5 * hash(i, j, s + 6)))]; }, { exact: 1, flip: 1 }), q.x, q.y + q.h, q.z);
    const n = big ? 26 : 16; for (let i = 0; i < (lo ? n / 2 : n); i++) { const x = q.x + (this.r() * 2 - 1) * (q.hx - .8), z = q.z + (this.r() * 2 - 1) * (q.hz - .8), h = .35 + this.r() * (big ? 1.5 : .8); fang(b, x, q.y + q.h - .03, z, .05 + h * .085, h, { rz: PI + (this.r() - .5) * .3, rx: (this.r() - .5) * .3 }); }
    q.pil = []; if (big) { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = q.x + x * 3.1, Z = q.z + z * 3.1; this.pillar(b, X, q.y, Z, q.h, .40); q.pil.push([X, Z]); this.posts.push({ p: V3(X, q.y, Z), r: .56 }); } } else for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = q.x + x * q.hx / 3, Z = q.z + z * q.hz / 3; this.pillar(b, X, q.y, Z, q.h, .30); q.pil.push([X, Z]); this.posts.push({ p: V3(X, q.y, Z), r: .46 }); }
  }
  // something twisted that goes from the floor into the roof, with teeth round its foot
  pillar(b, x, y, z, H, R) { const r = this.r, lo = light(), sd = x * 1.7 + z * 2.9; b.at(0, 0, 0, 0);
    b.geo('nmeat', grid(lo ? 20 : 44, lo ? 12 : 30, (u, v) => { const a = u * TAU, e = Math.abs(v * 2 - 1), n = noise3(Math.cos(a) * 1.5 + sd, v * H * .8, Math.sin(a) * 1.5), tw = a * 5 + v * H * 1.15 + n * 1.6, co = Math.pow(.5 + .5 * Math.sin(tw), .6), w = R * (.60 + .20 * co + .16 * n + .95 * Math.pow(e, 5) + .16 * Math.sin(v * H * 2.6 + sd)); return [-Math.cos(a) * w, -.05 + v * (H + .10), Math.sin(a) * w, u * 4, v * H, [.036 + .082 * co + .03 * n, .014 + .017 * co, .015 + .014 * co]]; }, { exact: 1, loop: 1, flip: 1 }), x, y, z);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .4, d = R * (1.30 + .18 * r()); fang(b, x + Math.cos(a) * d, y - .03, z + Math.sin(a) * d, .032 + r() * .022, .18 + r() * .34, { rz: Math.cos(a) * -.35, rx: Math.sin(a) * .35 }); } }
  tube(b, l, W, L, Y) {
    const s = Math.floor(this.r() * 90), lo = light(), nu = lo ? 9 : 13, nv = Math.max(2, Math.round(L * (lo ? 1.4 : 2.2))), P1 = CS / (CS * 2 + PI * CR); b.geo('nrock', grid(nu, nv, (u, v) => {
      const i = Math.round(u * nu), j = Math.round(v * nv), z = v * L, y0 = Y(z); let x, y, nx, ny; if (u < P1) { x = -W; y = u / P1 * CS; nx = 1; ny = 0; } else if (u > 1 - P1) { x = W; y = (1 - u) / P1 * CS; nx = -1; ny = 0; } else { const a = PI - (u - P1) / (1 - 2 * P1) * PI; x = Math.cos(a) * W; y = CS + Math.sin(a) * CR; nx = -Math.cos(a); ny = -Math.sin(a); }
      const d = .20 * hash(i, j, s) * smooth(0, .5, Math.min(z, L - z) + .05); return [x + nx * d, y0 + y + ny * d - (y < .01 ? .05 : 0), z, u * 3.4, z / 1.8, mul(this.T.st, lerp(.5, .95, smooth(0, .9, y)) * (.75 + .4 * hash(i, j, s + 4)))]; }, { exact: 1 }));
    for (let i = 0; i < Math.floor(L / 1.7); i++) { const z = .7 + i * 1.7 + this.r() * .3; if (z > L - .4) break; const c = mul(this.T.tr, .7 + this.r() * .4), y = Y(z), t = (this.r() - .5) * .06; for (const e of [-1, 1]) b.geo('oak', new THREE.CylinderGeometry(.075, .085, HEAD - .30, 8), e * (W - .10), y + (HEAD - .30) / 2 - .02, z, { rz: t + e * .03, c, uvs: [.4, 2] }); b.geo('oak', new THREE.CylinderGeometry(.08, .08, W * 2 - .06, 8).rotateZ(PI / 2), 0, y + HEAD - .26, z, { rz: t, c, uvs: [.4, 1.5] }); }
  }
  // cut into the floor: what a brilliant looks like from above, with nine sides
  rose(b, q) { const R = Math.min(q.hx, q.hz) * (q.kind === 'boss' ? .62 : .42), y = q.y + .018, p = (a, k) => [q.x + Math.sin(a) * R * k, y, q.z + Math.cos(a) * R * k]; b.at(0, 0, 0, 0); for (let i = 0; i < 9; i++) { const A = i / 9 * TAU, w = TAU / 9; const tri = (P, c) => b.geo('nglass', grid(1, 1, (u, v) => { const e = v < .5 ? P[u < .5 ? 0 : 1] : P[2]; return [...e, u, v, c]; }, { exact: 1, flip: 1 })); tri([p(A, .44), p(A + w, .44), p(A + w / 2, .74)], .9); tri([p(A, .46), p(A + w / 2 - .02, .76), p(A - w / 2 + .02, .76)], .5); tri([p(A + w / 2, .78), p(A + w - .02, 1), p(A + .02, 1)], .75); } }

  // ---------- light: the crystals give off a little of their own ----------
  glow(x, y, z, k, col = this.T.col) { const p = V3(x, y, z); p.k = k; p.col = col; this.lampP.push(p); }
  brazier(b, x, y, z, k = 1.2) { const r = this.r; b.at(0, 0, 0, 0); const L = [], a0 = r() * 6; for (const [n, d, h, s] of [[7, .27, .10, .135], [5, .17, .29, .125], [3, .085, .47, .110], [1, 0, .63, .095]]) for (let i = 0; i < n; i++) { const a = a0 + n + i / n * TAU + r() * .2; L.push([Math.cos(a) * d, h + r() * .03, Math.sin(a) * d, s * (.86 + r() * .28)]); }
    this.gum(b, x, y - .02, z, .46, .42); eggs(b, x, y, z, L); for (let i = 0; i < 4; i++) { const a = a0 + i / 4 * TAU + .4; fang(b, x + Math.cos(a) * .44, y - .03, z + Math.sin(a) * .44, .035, .20 + r() * .16, { rz: Math.cos(a) * .35, rx: -Math.sin(a) * .35 }); } this.glow(x, y + .95, z, k * .95); this.posts.push({ p: V3(x, y, z), r: .3 }); }
  // the flesh that they sit in: a low mound, R wide and h high
  gum(b, x, y, z, R, h, rx = 0) { const sd = x * 2.3 + z * 5.1, lo = light(); b.geo('nmeat', grid(lo ? 14 : 26, lo ? 5 : 9, (u, v) => { const a = u * TAU, n = noise3(Math.cos(a) * 1.8 + sd, Math.sin(a) * 1.8, v * 3), w = R * (1 - v) * (1 + .28 * n) + .001; return [-Math.cos(a) * w, h * Math.sin(v * PI / 2) * (1 + .2 * n), Math.sin(a) * w, u * 3, v, [.20 + .10 * v, .045 + .02 * v, .042]]; }, { exact: 1, loop: 1, flip: 1 }), x, y, z, { rx }); }
  sconce(b, x, y, z, ry, k = .75) { inside(b, x, y, z, ry, () => { inside(b, 0, .06, -.02, 0, () => this.gum(b, 0, 0, 0, .30, .10, PI / 2)); eggs(b, 0, 0, 0, [[0, .10, .07, .105], [-.15, .04, .05, .080], [.14, .01, .05, .088], [-.05, -.09, .06, .078], [.07, -.16, .04, .060], [.06, .23, .04, .062], [-.13, .18, .03, .056]]); }); const s = Math.sin(ry), c = Math.cos(ry); this.glow(x + s * .4, y + .1, z + c * .4, k * .8); }

  // ---------- what the crew left, all of it in rows ----------
  furnish(b, q, W, N) {
    if (q.kind === 'boss') return; const k = this.r(); W(2.1, .55, p => this.bunk(b, p), q.kind === 'guard' ? 3 : q.kind === 'study' ? 1 : 0); W(2.0, .62, p => this.table(b, p), q.kind === 'study' || q.kind === 'hall' ? 1 : 0); W(2.1, .3, p => (k < .5 ? this.boots(b, p) : this.coats(b, p)), 1); W(1.5, .06, p => this.tallies(b, p), 2); W(.9, .45, p => this.bunch(b, p), Math.max(1, N - 2));
  }
  bunk(b, p) { const c = mul(this.T.tr, .8), r = this.r, bl = [[.16, .09, .07], [.08, .10, .14], [.11, .12, .08]][Math.floor(r() * 3)]; for (const y of [.36, 1.22]) { W2(b, 'oak', 1.92, .05, .76, 0, y, 0, { c, r: .01 }); b.geo('ncoat', grid(10, 5, (u, v) => { const x = (u - .5) * 1.5 - .14, z = (v - .5) * .76, e = Math.min(1, Math.min(v, 1 - v) * 8); return [x, y + .035 + .10 * e + .03 * noise3(x * 5, y * 3, z * 6), z, u * 3, v * 2, bl.map(q => q * (.8 + .4 * noise3(x * 3, 1, z * 4)))]; }, { exact: 1, flip: 1 })); W2(b, 'soft', .34, .10, .56, .76, y + .08, 0, { c: [.62, .58, .50], r: .04 }); } for (const x of [-.93, .93]) for (const z of [-.35, .35]) W2(b, 'oak', .07, 1.75, .07, x, .875, z, { c, r: .01 }); for (const s of [-.6, 0, .6]) { const v = V3(s, 0, 0).applyAxisAngle(V3(0, 1, 0), p.ry); this.solid(p.x + v.x, p.z + v.z, p.y, .42); } }
  // laid for nine
  table(b, p) { const c = mul(this.T.tr, .9); W2(b, 'oak', 1.9, .05, .72, 0, .72, .05, { c, r: .01 }); for (const x of [-.82, .82]) { W2(b, 'oak', .08, .7, .08, x, .35, -.2, { c }); W2(b, 'oak', .08, .7, .08, x, .35, .3, { c }); } const n = light() ? 12 : 20; for (let i = 0; i < 9; i++) { const x = i < 8 ? ((i % 4) - 1.5) * .44 - .06 : .90, z = i < 8 ? (i < 4 ? -.17 : .28) : .06; b.geo('iron', lathe([[0, .004], [.066, .004], [.088, .018], [.092, .017], [.068, 0], [0, 0]].reverse(), n), x, .747, z, { c: [.85, .82, .78] }); b.geo('iron', lathe([[0, 0], [.030, 0], [.034, .07], [.031, .07], [.028, .008], [0, .008]], n), x + .13, .747, z - .03, { c: [.8, .74, .68] }); } for (const s of [-.6, 0, .6]) { const v = V3(s, 0, .05).applyAxisAngle(V3(0, 1, 0), p.ry); this.solid(p.x + v.x, p.z + v.z, p.y, .4); } }
  boots(b, p) { for (let i = 0; i < 9; i++) for (const s of [-.055, .055]) { const x = (i - 4) * .225 + s; b.geo('leather', lathe([[.044, 0], [.046, .10], [.052, .25], [.047, .25], [.041, .10], [0, .06]], light() ? 8 : 12), x, .04, -.06, { c: [.24, .17, .12] }); b.geo('leather', rbox(.085, .07, .20, .028, 1), x, .042, -.005, { c: [.22, .15, .11] }); } }
  coats(b, p) { W2(b, 'oak', 2.0, .10, .03, 0, 1.78, -.02 - .22, { c: this.T.tr, r: .008 }); for (let i = 0; i < 9; i++) { const x = (i - 4) * .215; rod(b, 'iron', [[x, 1.78, -.22], [x, 1.76, -.15], [x, 1.80, -.13]], .006, { c: [.5, .45, .4] }); b.geo('ncoat', grid(6, 6, (u, v) => { const w = lerp(.05, .105, smooth(0, .22, v)), a = (u - .5) * PI; return [x + Math.sin(a) * w, 1.80 - v * 1.02 + .02 * Math.sin(u * 9 + i), -.20 + Math.cos(a) * lerp(.03, .085, smooth(0, .3, v)) + .012 * Math.sin(u * 14 + v * 5 + i), u * 2, v * 4, [.105, .085, .066].map(e => e * (.55 + .5 * noise3(u * 4 + i, v * 5, 2) + .1))]; }, { exact: 1 })); } }
  // somebody has counted here. Eight lines and one across, over and over
  tallies(b, p) { const r = this.r, y0 = 1.15 + r() * .3; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x0 = -.62 + i * .44, y = y0 + j * .26; for (let t = 0; t < 8; t++) W2(b, 'lime', .009, .15 + r() * .02, .006, x0 + t * .038, y, .26, { rz: (r() - .5) * .12, c: [.75, .74, .70] }); W2(b, 'lime', .36, .010, .007, x0 + .13, y, .264, { rz: .30, c: [.75, .74, .70] }); } W2(b, 'nrock', 1.5, 1.0, .10, 0, y0 + .26, .205, { c: mul(this.T.st, .7), r: .02 }); }
  bunch(b, p) { const r = this.r, n = 5 + Math.floor(r() * 5); this.gum(b, 0, -.02, -.05, .42, .12); if (r() < .5) { const L = []; for (let i = 0; i < n + 2; i++) { const a = i * 2.4 + r(), d = i ? .10 + r() * .20 : 0; L.push([Math.cos(a) * d, .08 + (i ? 0 : .09), Math.sin(a) * d - .05, .06 + r() * .06]); } eggs(b, 0, 0, 0, L); } else for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = i ? .10 + r() * .22 : 0; fang(b, Math.cos(a) * d, .02, Math.sin(a) * d - .05, .035 + r() * .03, .2 + r() * (i ? .3 : .6), { rz: -Math.cos(a) * .4, rx: Math.sin(a) * .4 }); } this.solid(p.x, p.z, p.y, .32); }
  banner(b, q) { for (let i = 0; i < 2; i++) { const p = this.byWall(q, .8, .4); if (p) inside(b, p.x, q.y, p.z, p.ry, () => this.bunch(b, p)); } }
  rubble(b, q) { const r = this.r; b.at(0, 0, 0, 0); for (let i = 0; i < 5; i++) { const p = this.byWall(q, .3, .3); if (!p) continue; q.things.pop(); b.geo(r() < .5 ? 'nglass' : 'nrock', cut([[-.03, .05, .05], [.05, .12, .10], [.12, .08, .08], [.15, .01, .01]], 6, r() * 90, { j: .3 }), p.x, q.y, p.z, { s: .5 + r() * .8, ry: r() * 6, c: this.T.st }); } }

  // ---------- the eyes ----------
  openEyes() { if (light() && this.eyes.length > 90) this.eyes = this.eyes.filter((e, i) => e.big || i % 3 === 0); const n = this.eyes.length, E = this.eE = new Eyes(Math.max(1, n), this.scene), I = this.eI = E.m, o = this.eO = new THREE.Object3D(); o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < n; i++) I.setMatrixAt(i, o.matrix); }
  watchers(dt) {
    const c = this.camera, P = c.position, f = this.fw ||= V3(), v = this.ev ||= V3(), o = this.eO, calm = this.done9; c.getWorldDirection(f); let near = 0; this.eyes.forEach((e, i) => {
      v.subVectors(e.p, P); const d = v.length(); if (d > 15 && e.o < .01) return; v.multiplyScalar(1 / d); const dot = v.dot(f), seen = dot > .965 && d < (e.big ? 5.2 : 7), far = d > (e.big ? 12 : 8.5), to = calm || far || seen || this.t < (e.shut || 0) ? 0 : 1; if (seen && e.o > .5 && !e.shut0) { e.shut0 = 1; this.seen9++; if (d < 3) sfx('lid', .5); } if (seen) e.shut = this.t + 2.5 + (e.sd % 3); else e.shut0 = 0; const was = e.o; e.o = damp(e.o, to, to ? 1.6 : 14, dt); if (e.o > .5) near = Math.max(near, clamp(1.3 - d / 7)); if (e.o < .004 && was < .004) return;
      o.position.copy(e.p); o.lookAt(P.x, P.y, P.z); const bl = Math.sin(this.t * .7 + e.sd * 5) > .985 ? .1 : 1; o.scale.setScalar(e.s * (.55 + .45 * smooth(0, .4, e.o)) * smooth(0, .06, e.o)); this.eE.lid.array[i] = 1 - e.o * bl; o.updateMatrix(); this.eI.setMatrixAt(i, o.matrix); }); this.eE.done(); return near;
  }

  // ---------- how afraid you are ----------
  // 0 to 1. It grows in the dark and while something looks at you, and a burning lamp takes it away again
  stir(dt) {
    const p = this.w.pos, eye = this.watchers(dt), arms = this.mouths(dt); if (arms && !this.done9) { this.fear = Math.min(1, this.fear + dt * .10); if (!S.seen.arms9) { S.seen.arms9 = 1; toast('It is reaching for you. Look straight at it, and it pulls back.', 'bad', 6000); } } let D = 99; for (const f of this.crews) if (f.done) D = Math.min(D, f.p.distanceTo(p)); let g = 99; for (const l of this.lampP) g = Math.min(g, l.distanceTo(p)); const quiet = this.done9 || this.w.frozen || !!document.querySelector('#ui .panel'), foe = this.beasts?.F.near;
    if (!quiet) this.fear = clamp(this.fear + dt * (D < 4.6 ? -.22 : (g > 6 ? .020 : .008) + eye * .035 + (this.off ? .06 : 0) - (foe ? .02 : 0)), 0, 1.02); else this.fear = damp(this.fear, 0, 1, dt); const F = this.fear;
    if (Math.random() < dt * 5) { const a = Math.random() * TAU, d = 1.5 + Math.random() * 6; this.sparks.add(p.x + Math.cos(a) * d, p.y + 3 + Math.random(), p.z + Math.sin(a) * d, 0, -.12, 0, { life: 4, size: .008, c: [.5, 1.5, 1.3] }); }
    // the lamp on your head gives out, a little at a time
    const fl = F > .5 ? 1 - (F - .5) * .9 * (.5 + .5 * noise3(this.t * 7, 3, 1)) : 1; if (this.head && !this.off) { this.head.intensity *= this.t < (this.blackT || 0) ? .03 : fl; this.fill.intensity *= this.t < (this.blackT || 0) ? .1 : fl; }
    this.hb = (this.hb || 0) - dt; if (F > .3 && this.hb < 0) { this.hb = lerp(1.25, .55, F); sfx('heart', clamp((F - .25) * 1.3)); } this.wh = (this.wh ?? 14) - dt * (.5 + F * 1.6); if (this.wh < 0 && !quiet) { this.wh = 13 + Math.random() * 16; const k = Math.random(); sfx(k < .5 ? 'whisper' : k < .75 ? 'groan' : 'tap9', .4 + F * .6); }
    if (F > .6 && !S.seen.fear9) { S.seen.fear9 = 1; toast('Your hands are shaking. Stay close to a burning lamp for a moment.', 'bad', 6000); } if (F >= 1) this.fright(); this.veil(F);
  }
  veil(F) { const v = Lodge.v ||= (() => { const e = document.createElement('div'); e.id = 'dread'; document.getElementById('ui').prepend(e); return e; })(); const k = Math.round(clamp(F * 1.15 - .12) * 50) / 50; if (v.k !== k) { v.k = k; v.style.opacity = k; } }
  // Too much of it: the light goes out, and when it comes back something is standing behind you
  fright() {
    this.fear = .4; this.blackT = this.t + 1.7; sfx('whisper', 1); sfx('groan', 1); const w = this.w, B = this.beasts; if (!B || this.hall.boss) return; const a = w.yaw + PI + (Math.random() - .5) * .8; for (const R of [3.2, 2.5, 4]) { const x = w.pos.x - Math.sin(a) * R, z = w.pos.z - Math.cos(a) * R; if (this.d(x, w.pos.y + 1, z) > -.6 || this.posts.some(o => Math.hypot(o.p.x - x, o.p.z - z) < o.r + .5)) continue; const b = B.make(['sword', 'mace', 'spear'][Math.floor(Math.random() * 3)], V3(x, this.floorY(x, w.pos.y + .3, z), z)); b.yaw = Math.atan2(w.pos.x - x, w.pos.z - z); b.R = this.roomAt(w.pos) || this.rooms[0]; b.hp = b.max *= .7; B.L.push(b); setTimeout(() => { if (b.st !== 'dead') B.wake(b); }, 1300); break; }
  }
  enter() { super.enter(); resetLook({ exposure: 1.42, bloom: .14, vig: .72, ao: .85, aoRad: .6, fogD: .042, fogH: 0, sat: .86 }); look.fogCol.setRGB(...this.T.fog); look.fogSun.copy(look.fogCol); this.veil(0); }
  leave() { this.veil(0); super.leave(); }
}

// ---------- the ones who live there ----------
// The Lodger: when half of it is gone it opens its eye, and the nine lamps go out one after the other. In the dark your blade goes through it.
export class Watch extends Host {
  strike(h, ch) { const b = h.b; if (b?.k === 'lodger') { const n = this.m.burning(); b.dim = !b.half || n > 4 ? 1 : n > 2 ? .55 : .15; if (b.dim < .2) sfx('swish', .5); } super.strike(h, ch); }
  second(b) { super.second(b); this.outT = 2.2; sfx('groan', 1); this.m.fear = Math.max(this.m.fear, .3); }
  update(dt) {
    super.update(dt); const m = this.m, b = this.L.find(q => q.k === 'lodger'); if (!b || !b.half || !(b.hp > 0)) return; const on = m.crews.filter(f => f.done);
    if ((this.outT -= dt) < 0) { this.outT = Math.max(3.4, 6.2 - .35 * (m.hall.many || 1)) * (on.length > 5 ? .8 : 1.25); if (on.length) { const P = m.w.pos, L = on.sort((p, q) => q.p.distanceTo(P) - p.p.distanceTo(P)), f = L[Math.floor(Math.random() * Math.min(4, L.length))]; m.lampOff(f); this.spark(V3(f.p.x, f.p.y + 1.4, f.p.z), 10, [.6, 2.2, 1.7], 2); } }
    const n = on.length; if (n < 5 && !this.told9) { this.told9 = 1; toast('It is getting hard to see, and your blade goes straight through it. Light the lamps again.', 'bad', 7000); } look.exposure = lerp(.62, 1.42, clamp(n / 6)); if (n < 3) { this.dk = (this.dk || 0) + dt; m.fear = Math.min(.95, m.fear + dt * .05); } else this.dk = 0;
    // it walks from one dark place to the next, without crossing the room
    if (b.st === 'rest' && b.t > .5 && n < 8 && m.t > (this.stepT || 0) && Math.random() < dt * 1.3) { const L = m.crews.filter(f => !f.done && f.p.distanceTo(m.w.pos) > 3.4 && f.p.distanceTo(b.p) > 3); if (L.length) { const f = L[Math.floor(Math.random() * L.length)], q = m.end, x = lerp(f.p.x, q.x, .2), z = lerp(f.p.z, q.z, .2); this.stepT = m.t + 7; this.puff(b); b.p.set(x, q.y, z); b.yaw = Math.atan2(m.w.pos.x - x, m.w.pos.z - z); b.v.g.position.copy(b.p); this.puff(b); b.st = 'circle'; b.t = 0; b.wait = .7; sfx('whisper', .9); } }
  }
  puff(b) { const m = this.m; for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, h = Math.random() * 2.6; m.dust.add(b.p.x + Math.cos(a) * .5, b.p.y + h, b.p.z + Math.sin(a) * .5, Math.cos(a) * .8, .3, Math.sin(a) * .8, { life: 1.3, size: .2, size1: .9, c: [.05, .09, .09], a: .55, drag: 2 }); } }
  kill(b) { super.kill(b); if (b.k === 'lodger') { look.exposure = 1.42; for (const f of this.m.crews) if (!f.done) this.m.lampOn(f); this.m.fear = 0; this.m.done9 = 1; } }
}
void hud; void MATS;
