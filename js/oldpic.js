// Pictures of the town as it was, taken in the game itself (testold.js makes art/old-*.webp, tools\pack-old.ps1 puts them into art/old.bin). They are 2.2 times as wide as high.
import { THREE } from './core.js'; import { pack } from './core.js';
const P = {}; export const WIDE = 1400 / 636;
export function picture(k) { if (P[k]) return P[k]; const t = P[k] = new THREE.Texture(); t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.MirroredRepeatWrapping; pack('old').then(p => p?.bitmap(k)).then(b => { if (!b) { delete P[k]; return; } t.image = b; t.needsUpdate = true; }).catch(e => { delete P[k]; console.warn('old', k, e); }); return t; }
