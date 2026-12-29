// The coloured layers of rock in the Stone Wood. The ground, the pillars and the cliff all ask here, so a layer goes on at the same height from one to the next.
import { clamp, smooth } from './core.js';

export const BANDS = [[1.22, .96, .70], [1.16, .60, .40], [1.26, 1.12, .92], [.92, .50, .42], [1.20, .82, .55], [.70, .52, .56], [1.28, 1.16, 1.0], [1.10, .52, .32], [1.18, .92, .66], [.84, .62, .60], [1.24, 1.02, .78], [1.02, .46, .34]];
const N = BANDS.length, at = y => y * 1.25 + .4 * Math.sin(y * 1.7), wrap = i => ((i % N) + N) % N;
// Its colour at a height, and how far it stands out there: hard layers stay, and soft ones are washed away
export function layer(y, k = 1) { const h = at(y), i = Math.floor(h), f = smooth(.80, .97, h - i), a = BANDS[wrap(i)], b = BANDS[wrap(i + 1)]; return a.map((v, j) => (v * (1 - f) + b[j] * f) * k); }
export function hard(y) { const h = at(y), i = Math.floor(h), f = smooth(.72, 1, h - i), q = j => (wrap(j) * 7 % 5) / 4; return clamp(q(i) * (1 - f) + q(i + 1) * f); }
export const GLSL = /*glsl*/`
const vec3 SB[${N}]=vec3[${N}](${BANDS.map(c => `vec3(${c.map(v => v.toFixed(3)).join(',')})`).join(',')});
vec3 strata(float y){float h=y*1.25+.4*sin(y*1.7),i=floor(h),f=h-i;return mix(SB[int(mod(i,${N}.))],SB[int(mod(i+1.,${N}.))],smoothstep(.80,.97,f))*(.90+.18*sin(y*31.+2.*sin(y*7.)));}
`;
