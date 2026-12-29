// The parts of the forest behind the Heartwood each have something that no other part has. Every one of them is a file of its own, and forest.js asks here for it.
// site(reg, seed, trait) gives what is different about the map. All of this may be missing:
//   nodes(N, r) clearings that have to be there, ok(x, z, d) whether there may be one, path(x, z) moves a path, bank(x, z) how much of the hills at the rim is left, ground(x, z, raw) the height, mesh(x, z) the height that is drawn, look(A, x, z, y) what the ground is made of,
//   clear(x, z, t) whether a tree may stand there, wish(t) how much Gerda wants to mark it, stand(t) how it stands, lean(T, h) which way it leans, trees(o) more trees, dens(x, z) how much grows there, paths(M) is called once the paths are there, mayMark(t) whether Gerda may mark a tree, under more plants, fits(out, add) more places, top(x, z) the height as you see it, over(T, dx, dz, L) what is at the end of a fall, build(b, me, M), blocked(x, z) for animals
// Live is what moves and what you can do there: update(dt), use(id, i), busy, ask(), take(C) a trunk that does not come to lie on the ground, leave()
import * as Cliffs from './cliffs.js';
import * as Walks from './walks.js';
import * as Ferns from './ferns.js';
import * as Winter from './winter.js';
import * as Stone from './stonewood.js';
import * as Still from './stillwood.js';
import './landmarks.js'; import * as Lay from './lay.js'; // the six nearer parts: only a different lie of the land, and old places

export const SPEC = { near: Lay, stand: Lay, mere: Lay, burnt: Lay, dark: Lay, heart: Lay, cliff: Cliffs, walks: Walks, fern: Ferns, winter: Winter, stonewood: Stone, still: Still };
