// A smith at the anvil: the hammer comes down on the bar, not on the air beside it. Everything here is measured from
// the feet of whoever works, in the space of their body: x to their left, y up, z the way they face.
import { THREE, PI, V3, clamp, lerp, smooth } from './core.js';

const UP = V3(0, 1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), ma = new THREE.Matrix4(), mb = new THREE.Matrix4();
const frame = (q, x, y) => { const X = x.clone().normalize(), Z = V3().crossVectors(X, y).normalize(), Y = V3().crossVectors(Z, X); return q.setFromRotationMatrix(ma.makeBasis(X, Y, Z)); };

// Puts a fist where it has to be. T: the middle of the grip, H: the way the handle runs, away from the thumb's side of the hand. out: where the elbow would like to go.
export function reach(p, s, T, H, out) {
  const b = p.b, ua = b['ua' + s], fa = b['fa' + s], G = s === 'R' ? p.G : p.G2; for (const k of ['hips', 'spine', 'chest']) b[k].updateMatrix(); mb.multiplyMatrices(b.hips.matrix, b.spine.matrix).multiply(b.chest.matrix);
  const q = qc.setFromRotationMatrix(mb).clone(), S = ua.position.clone().applyMatrix4(mb), l1 = fa.position.length(), l2 = G.p.length(), D = T.clone().sub(S), far = D.length(), d = clamp(far, Math.abs(l1 - l2) + .01, l1 + l2 - .003); D.normalize();
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), N = out.clone().addScaledVector(D, -out.dot(D)).normalize(), U = D.clone().multiplyScalar(Math.cos(a)).addScaledVector(N, Math.sin(a)), E = S.clone().addScaledVector(U, l1), F = T.clone().sub(E).normalize();
  const X = V3().crossVectors(F, U).normalize(), Y = U.clone().negate(), Z = V3().crossVectors(X, Y), Qu = new THREE.Quaternion().setFromRotationMatrix(ma.makeBasis(X, Y, Z)).multiply(qa.setFromUnitVectors(fa.position.clone().normalize(), V3(0, -1, 0)));
  const g = G.p.clone().normalize(), h = UP.clone().applyQuaternion(G.q), Qf = frame(new THREE.Quaternion(), F, H).multiply(frame(qb, g, h).invert());
  ua.quaternion.copy(q.invert()).multiply(Qu); fa.quaternion.copy(Qu).invert().multiply(Qf); return far - d;
}

const steel = () => new THREE.MeshStandardMaterial({ color: 0x8c8f94, roughness: .36, metalness: .95 }), iron = () => new THREE.MeshStandardMaterial({ color: 0x35332f, roughness: .62, metalness: .8 });
function hammer(handle) {
  const g = new THREE.Group(), st = steel(), put = (geo, m, y, z = 0, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(0, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  put(new THREE.CylinderGeometry(.0135, .0165, .39, 10), handle, .085); put(new THREE.BoxGeometry(.043, .044, .05), st, .262); put(new THREE.CylinderGeometry(.0245, .0215, .042, 16), st, .262, .045, PI / 2); put(new THREE.CylinderGeometry(.0215, .0245, .006, 16), st, .262, .069, PI / 2);
  const w = put(new THREE.CylinderGeometry(.006, .03, .05, 4, 1), st, .262, -.049, -PI / 2); w.scale.set(1, 1, .72); w.rotation.y = 0; return g;
}
function tongs() {
  const g = new THREE.Group(), m = iron(), L = .46; for (const s of [-1, 1]) for (const P of [[[0, L * .76, 0], [s * .014, L * .6, 0], [s * .016, L * .3, 0], [s * .01, -.09, 0]], [[0, L * .76, 0], [-s * .024, L * .84, 0], [-s * .026, L * .92, 0], [-s * .016, L * 1.02, 0]]]) { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q => V3(...q))), 12, .0062, 6), m); o.castShadow = true; g.add(o); }
  const r = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .017, 12), m); r.position.y = L * .76; r.rotation.x = PI / 2; g.add(r); g.userData.L = L; return g;
}
function bar() { // white hot in the middle of the anvil, dull where the tongs have it
  const g = new THREE.BoxGeometry(.028, .30, .028, 1, 14, 1), y = g.attributes.position, c = new Float32Array(y.count * 3); for (let i = 0; i < y.count; i++) { const t = smooth(-.16, .02, y.getY(i)); c[i * 3] = lerp(.09, 5.2, t); c[i * 3 + 1] = lerp(.02, 1.75, t * t); c[i * 3 + 2] = lerp(.015, .34, t * t * t); if (y.getY(i) > .1) { const k = 1 + (y.getY(i) - .1) * 2.4; y.setX(i, y.getX(i) * k); y.setZ(i, y.getZ(i) * (2 - k)); } } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }));
}

// o.top: height of the anvil's face, o.z: how far in front of them it stands (both in metres). o.hit: called at each blow with the place
export class Smith {
  constructor(p, o) {
    const k = 1 / p.root.scale.y; Object.assign(this, { p, o, ph: .3, n: 0, roll: 0, roll1: 0 }); this.top = o.top * k; this.at = V3(-.015, this.top + .028, o.z * k); this.H0 = V3(.5, 0, .86).normalize(); this.g = new THREE.Group(); p.root.add(this.g); this.ham = hammer(o.handle); this.tg = tongs(); this.bar = bar(); this.g.add(this.ham, this.tg, this.bar);
    this.bd = V3(-.86, 0, .5).normalize(); this.hand = V3(.365, this.top + .115, this.at.z - .235); this.g.visible = false; p.smith = this;
  }
  show(on) { if (this.g.visible === on) return; this.g.visible = on; this.p.grip = this.p.grip2 = on ? 1 : 0; }
  tick(dt, tk) {
    const p = this.p, was = this.ph, rest = tk > .02 || p.talk > 0; this.ph += dt * 1.02; if (this.ph >= 1) { if (rest || was === 0) { this.ph = rest ? 0 : dt; } else { this.ph -= 1; this.n++; } if (was > 0) { this.o.hit?.(p.root.localToWorld(this.at.clone()), rest ? .4 : 1); if (this.n % 4 === 0 && !rest) this.roll1 += PI / 2; } } else if (rest && was === 0) this.ph = 0;
    const h = this.ph, z = h < .74 ? smooth(.03, .6, h) : 1 - Math.pow((h - .74) / .26, 2.1), th = z * 2.0, V = UP, H = this.H0.clone().multiplyScalar(Math.cos(th)).addScaledVector(V, Math.sin(th)), W = this.H0.clone().multiplyScalar(Math.sin(th)).addScaledVector(V, -Math.cos(th));
    // where the fist is: at the blow the face of the hammer lies flat on the bar
    const T0 = this.at.clone().addScaledVector(this.H0, -.262); T0.y += .072; const T = T0.clone().lerp(V3(-.31, 1.27, .23), z); T.z += Math.sin(z * PI) * .05; T.x -= Math.sin(z * PI) * .02;
    this.ham.position.copy(T); this.ham.quaternion.setFromRotationMatrix(ma.makeBasis(V3().crossVectors(H, W), H, W)); this.miss = reach(p, 'R', T, H, V3(-.75, -.5, -.6));
    this.roll += (this.roll1 - this.roll) * Math.min(1, dt * 7); const e = Math.abs(Math.sin(this.roll * 2)), B = this.at.clone(); B.y = this.top + .0145 + e * .006 - (z < .03 ? .001 : 0); this.bar.position.copy(B); this.bar.quaternion.copy(qa.setFromUnitVectors(UP, this.bd)).multiply(qb.setFromAxisAngle(UP, this.roll));
    const J = B.clone().addScaledVector(this.bd, -.135), A = J.clone().sub(this.hand).normalize(), L = this.tg.userData.L; this.tg.position.copy(J).addScaledVector(A, -L); this.tg.quaternion.setFromUnitVectors(UP, A).multiply(qb.setFromAxisAngle(UP, .5)); this.miss2 = reach(p, 'L', J.clone().addScaledVector(A, -L + .03), A, V3(.8, -.55, -.5));
  }
}
