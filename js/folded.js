// Patterned metal: two bars that are welded on top of each other, folded again and again, twisted if you like, and etched, so that the layers show.
// A bar made like this carries ps, and so does everything that is made from it: { n: how often it was folded (2 to 5), w: how far it was twisted (0 to 1), s: seed, q: how well it was done, a, b: what the two bars were made of }.
// Only the rules are here. The look is in metal.js (folded), the work at the anvil in craft_steel.js, the page at the forge in steelbench.js. No imports, so that everybody can use it.
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const NMIN = 2, NMAX = 5;
// What the patterns are called: straight, twisted a little, twisted hard; and in each row two folds, three, four, five
export const PATS = [['Driftwood', 'River', 'Rain', 'Mist'], ['Ribbon', 'Willow', 'Smoke', 'Silk'], ['Star', 'Feather', 'Thorn', 'Frost']], PALL = 12;
export const twistOf = w => w < .1 ? 0 : w < .6 ? 1 : 2, patOf = ps => twistOf(ps.w) * 4 + lim(ps.n, NMIN, NMAX) - NMIN, patName = ps => PATS[twistOf(ps.w)][lim(ps.n, NMIN, NMAX) - NMIN];
export const layers = n => 7 * 2 ** n; // seven strips lie on top of each other at the start
// How much more the workmanship is worth: up to about a third
export const psWork = ps => ps ? .34 * [.62, .78, .92, 1][lim(ps.n, NMIN, NMAX) - NMIN] * (twistOf(ps.w) ? 1 : .92) * lim(ps.q * 1.2 - .2) : 0;
// How hard it is: more than the mixture would be, because one of the two holds the edge and the other one gives. h(comp): how hard a mixture is
export const psHard = (it, h) => { const m = h(it.comp); return it.ps ? (m + (Math.max(m, h(it.ps.a), h(it.ps.b)) - m) * .5) * (1 + .08 * lim(it.ps.q)) : m; };
export const psPow = ps => ps ? 1 + .08 * lim(ps.q) : 1; // and what its metals do for you when you wear it
export const keepBar = b => !!(b.star || b.ps); // bars that nobody but you may use up
