// Pictures of the town as it was, taken in the game itself (testold.js makes art/old-*.webp). They are 2.2 times as wide as high.
import { THREE } from './core.js';
const P = {}; export const WIDE = 1400 / 636;
export function picture(k) { if (P[k]) return P[k]; const t = P[k] = new THREE.TextureLoader().load(`art/old-${k}.webp`); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.MirroredRepeatWrapping; return t; }