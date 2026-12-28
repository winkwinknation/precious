// Solid wood. The rings, the fibres and the flecks are worked out in three dimensions, so a cut looks right from every side: rings at the end, lines along the side, flames on the face of a board.
import { THREE, clamp } from './core.js';
import { WOOD } from './timber.js';
import { light } from './tex.js';

export const WN = /*glsl*/`
float wh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// p: where in the tree, y runs up the trunk; a year is about .28 wide. gives colour, w.a: how dense (for the shine)
const BODY = low => /*glsl*/`
uniform vec3 wA,wB,wG;uniform float wR,wF,wRay,wFin,wDk;uniform vec3 wSt;uniform vec2 wX;
vec4 grain(vec3 p){
 vec2 o=vec2(wn(vec3(p.x*.22,p.y*.07,p.z*.22)),wn(vec3(p.z*.22+9.,p.y*.07,p.x*.22)))-.5;vec2 q=p.xz+o*(1.1+1.7*wF);float r=length(q)*3.5*wR+wn(vec3(p.xz*1.7,p.y*.12))*.5*wF;
 float id=floor(r),f=r-id,fw=fwidth(r),late=smoothstep(.12,.86,f)*(1.-smoothstep(1.-min(.45,.05+fw),1.,f));late=mix(late,.42,smoothstep(.55,1.6,fw));float yr=wh(vec3(id,3.,7.));
 vec3 c=mix(wA,wB,late*(.62+.38*yr));c*=.88+.24*yr;c*=.93+.14*wn(vec3(p.x*.5,p.y*.16,p.z*.5)+20.);
 vec3 fp=fwidth(p);float px=max(fp.x,fp.z);float fi=mix(wn(vec3(p.x*17.,p.y*.55,p.z*17.)),.5,max(smoothstep(.09,.3,fw),smoothstep(.016,.045,px)));c*=.86+.28*fi;
 ${low ? '' : 'float po=wn(vec3(p.x*46.,p.y*1.9,p.z*46.));c*=1.-.34*smoothstep(.70,.86,po)*(.35+.65*(1.-late))*(1.-smoothstep(.03,.11,fw))*(1.-smoothstep(.005,.014,px));'}
 float an=atan(q.y,q.x);float ry=wRay*smoothstep(.74,.84,wn(vec3(an*length(q)*7.5,p.y*1.5,length(q)*1.1)))*(1.-smoothstep(.12,.4,fw));c=mix(c,wA*1.30,ry*.34);
 float cu=wF*.10*sin(p.y*2.1+wn(p*vec3(.6,.25,.6))*7.)*(1.-late*.4);c*=1.+cu;
 if(wX.x>0.){float ph=p.y*7.5+wn(p*vec3(.7,.5,.7))*9.,b=sin(ph)*.6+sin(ph*2.3+wn(p*vec3(1.6,.4,1.6))*6.)*.4;c*=1.+wX.x*b*smoothstep(.15,.6,wn(p*vec3(.5,.35,.5)+40.));}
 if(wX.y>0.){vec3 e=vec3(p.x*2.6,p.y*2.1,p.z*2.6),ei=floor(e),ef=fract(e)-.5-.5*(vec3(wh(ei),wh(ei+7.),wh(ei+13.))-.5);float d=length(ef),k=step(1.-wX.y*.6,wh(ei+29.)),fd=1.-smoothstep(.10,.5,max(fwidth(e.y),fw*.4));c*=1.-k*fd*(.55*smoothstep(.11,.05,d)+.22*smoothstep(.05,0.,abs(d-.17)));c+=wG*k*fd*smoothstep(.13,.02,d)*1.6;}
 return vec4(c,late*.5+.5*fi);}
`;
const cache = new Map();
// k: which wood. o: K how many of the units above one unit of the model is; ax: which way the trunk ran in the model ('x','y','z'); off: where in the tree it was cut out of; fin: 0 rough from the saw, .4 planed, 1 oiled and polished; st: a stain [r,g,b]; attr: the place in the wood comes with the shape (attribute aO) and not from its position
export function woodMat(k, o = {}) {
  const key = [k, o.K || 1, o.ax || 'y', o.off || '', o.fin ?? .4, o.st || '', o.attr || '', o.dark || '', o.side || '', o.vc || '', light()].join('|'); let m = cache.get(key); if (m) return m; m = make(k, o); m.userData.keep = 1; cache.set(key, m); return m;
}
// One of its own, for the bench: its finish can change (m.userData.u.wFin.value)
export function make(k, o = {}) {
  const W = WOOD[k] || WOOD.oak, low = light(), f = o.fin ?? .4, u = { wA: { value: new THREE.Color(...W.c0) }, wB: { value: new THREE.Color(...W.c1) }, wG: { value: new THREE.Color(...(W.glow || [0, 0, 0])) }, wR: { value: W.ring }, wF: { value: W.fig }, wRay: { value: W.ray || 0 }, wX: { value: new THREE.Vector2(W.curl || 0, W.eye || 0) }, wFin: { value: f }, wDk: { value: o.dark || 0 }, wSt: { value: new THREE.Color(...(o.st || [1, 1, 1])) } };
  if (o.oil) { u.wOil = o.oil.u || { value: o.oil.tex }; u.wHalf = { value: o.oil.half }; } /* the oil: how much of it lies where, in a box of points round the piece */
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: !!o.vc, side: o.side || THREE.FrontSide, envMapIntensity: 1 }), K = (o.K || 1).toFixed(4), off = (o.off || [1.3, .4, .7]).map(v => (+v).toFixed(3)).join(','), src = o.attr ? 'aO' : 'position', sw = { x: '.yxz', y: '.xyz', z: '.xzy' }[o.ax || 'y'];
  m.userData.u = u; m.userData.T = 1; m.userData.wood = k; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = `${o.attr ? 'attribute vec3 aO;' : ''}varying vec3 vO;${o.oil ? 'varying vec3 vOil;' : ''}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=${src}${sw}*${K}+vec3(${off});${o.oil ? 'vOil=position;' : ''}`); s.fragmentShader = 'varying vec3 vO;float gLa,gF;\n' + (o.oil ? 'varying vec3 vOil;uniform highp sampler3D wOil;uniform vec3 wHalf;\n' : '') + WN + BODY(low) + s.fragmentShader.replace('#include <map_fragment>', `
   {vec4 w=grain(vO);gLa=w.a;gF=wFin;vec3 sT=wSt;${o.oil ? 'float ow=smoothstep(.12,.55,texture(wOil,vOil/wHalf*.5+.5).r);gF=mix(.12,wFin,ow);sT=mix(vec3(1.),wSt,ow);' : ''}vec3 c=w.rgb*sT;float g=dot(c,vec3(.3,.6,.1));c=mix(mix(vec3(g),c,.97)*1.1,mix(vec3(g),c,1.3)*.82,gF);c*=1.-wDk;diffuseColor.rgb*=c;}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.92,.27+.16*(1.-gLa),gF);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=wG*(.35+gLa*.9)*(.4+.6*wFin);'); }; m.customProgramCacheKey = () => 'wood' + K + off + src + sw + low + (o.oil ? 'o' : ''); return m;
}
// Only its middle colour, for small things far away and for windows
export const woodCol = (k, d = 0) => { const W = WOOD[k] || WOOD.oak, t = .38; return W.c0.map((v, i) => clamp((v * (1 - t) + W.c1[i] * t) * (1 - d * .25))); };
// A flat picture of a board, for lists: drawn on a canvas once
const PIC = {}; export function boardPic(k) { if (PIC[k]) return PIC[k]; const W = WOOD[k], c = document.createElement('canvas'); c.width = 96; c.height = 64; const x = c.getContext('2d'), g = v => Math.round(Math.pow(clamp(v), 1 / 2.2) * 255), im = x.createImageData(96, 64), n = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); }, vn = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, q = t => t * t * (3 - 2 * t); return (n(i, j) * (1 - q(u)) + n(i + 1, j) * q(u)) * (1 - q(v)) + (n(i, j + 1) * (1 - q(u)) + n(i + 1, j + 1) * q(u)) * q(v); }; for (let j = 0; j < 64; j++) for (let i = 0; i < 96; i++) { const X = i / 96 * 3, Y = (j - 40) / 64 * 2.4, r = Math.hypot(Y + (vn(X * 1.1, 3) - .5) * 1.3 * W.fig, X * .22 - .4) * 3.4 * W.ring + vn(X * 3, Y * 4) * .3, f = r - Math.floor(r), t = f < .86 ? Math.max(0, (f - .1) / .76) : (1 - f) / .14, v = (.86 + .28 * vn(X * 4, Y * 40)) * (1 + (W.curl || 0) * 1.2 * Math.sin(X * 13 + vn(X * 1.4, Y * .8) * 7)) * (W.eye && Math.hypot((X * 3) % 1 - .5 + (n(Math.floor(X * 3), Math.floor(Y * 3.4)) - .5) * .6, (Y * 3.4 + 40) % 1 - .5) < .13 && n(Math.floor(X * 3) + 5, Math.floor(Y * 3.4)) < W.eye * .7 ? .5 : 1), k2 = (j * 96 + i) * 4; for (let a = 0; a < 3; a++) im.data[k2 + a] = g((W.c0[a] * (1 - t * .8) + W.c1[a] * t * .8) * v); im.data[k2 + 3] = 255; } x.putImageData(im, 0, 0); return PIC[k] = c.toDataURL('image/png'); }
