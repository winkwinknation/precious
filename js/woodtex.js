// Solid wood. The rings, the fibres and the flecks are worked out in three dimensions, so a cut looks right from every side: rings at the end, lines along the side, flames on the face of a board.
import { THREE, clamp } from './core.js';
import { WOOD } from './timber.js';
import { light } from './tex.js';

export const WN = /*glsl*/`
float wh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// p: where in the tree, y runs up the trunk; a year is about .28 wide. gives colour, w.a: how dense (for the shine)
const BODY = low => /*glsl*/`
uniform vec3 wA,wB,wG;uniform float wR,wF,wRay,wFin,wDk,wZo;uniform vec3 wSt;uniform vec2 wX;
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
 if(wZo>0.){vec3 m=p*vec3(.62,.30,.62)+60.;float z=(wn(m)+.40*wn(m*2.3+7.)+.17*wn(m*5.3+3.)+.06*wn(m*13.))*6.2,zi=floor(z),zf=z-zi,zw=fwidth(z),l=1.-smoothstep(.022+zw*.5,.055+zw*1.1,min(zf,1.-zf));c*=mix(vec3(.80,.78,.74),vec3(1.12,1.08,1.02),wh(vec3(zi,5.,9.)));c=mix(c,vec3(.040,.030,.027),l*.94*wZo*(1.-smoothstep(.5,1.6,zw)));}
 return vec4(c,late*.5+.5*fi);}
`;
// Trees that have turned to stone: bands with sharp edges, fine lines inside them, white veins, and lights that move in the ones with opal in them
const STONE = fire => /*glsl*/`
uniform vec3 wA,wB,wG;uniform float wR,wF,wRay,wFin,wDk;uniform vec3 wSt;uniform vec2 wX;uniform vec3 wPl[4];uniform float wFr;vec3 gVd=vec3(0.,0.,1.);
vec3 pal(float h){return h<.32?wPl[0]:h<.56?wPl[1]:h<.80?wPl[2]:wPl[3];}
vec4 grain(vec3 p){
 vec2 o=vec2(wn(vec3(p.x*.30,p.y*.10,p.z*.30)),wn(vec3(p.z*.30+9.,p.y*.10,p.x*.30)))-.5;vec2 q=p.xz+o*(1.2+1.5*wF);
 float r=length(q)*wR+(wn(p*vec3(1.1,.28,1.1))-.5)*1.5+(wn(p*vec3(3.1,.8,3.1)+5.)-.5)*.35,b=r*1.6,id=floor(b),f=b-id,fw=fwidth(b),w=max(.07,fw);
 vec3 c=mix(pal(wh(vec3(id,1.,3.))),pal(wh(vec3(id+1.,1.,3.))),smoothstep(.5-w*1.4,.5+w*1.4,f));
 float l=abs(fract(b*4.+wn(p*2.)*.6)-.5),lf=1.-smoothstep(.10,.40,fw*4.);c=mix(c,c*1.35+.05,smoothstep(.32,.48,l)*.55*lf);
 c=mix(c,vec3(.90,.84,.74),smoothstep(.10,.0,abs(f-.5))*(1.-smoothstep(.15,.45,fw))*.42);c*=.70+.52*wn(p*vec3(1.9,.7,1.9)+11.);
 float v=abs(wn(p*vec3(2.3,1.1,2.3)+31.)-.5);c=mix(c,vec3(.92,.89,.85),smoothstep(.020,.0,v)*.55*(1.-smoothstep(.1,.5,fw)));
 ${fire ? `{vec3 g=p*2.3,i0=floor(g);float d=9.,h=0.;vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 e=i0+vec3(float(i),float(j),float(k));float a=wh(e),t=distance(g,e+vec3(a,wh(e+7.),wh(e+13.)));if(t<d){d=t;h=a;s=vec3(a,wh(e+17.),wh(e+23.));}}
  float an=dot(gVd,normalize(s-vec3(.5,.5,.1))),k=pow(max(0.,sin(an*8.+h*6.28)),3.)*step(.42,s.z)*(1.-smoothstep(.10,.40,length(fwidth(g))));c=mix(c,.10+.95*(.5+.5*cos(6.283*(h*1.3+an+vec3(0.,.33,.67)))),k*.62*min(1.,wFr));}` : ''}
 return vec4(c,.9);}
`;
const cache = new Map();
// k: which wood. o: K how many of the units above one unit of the model is; ax: which way the trunk ran in the model ('x','y','z'); off: where in the tree it was cut out of; fin: 0 rough from the saw, .4 planed, 1 oiled and polished; st: a stain [r,g,b]; attr: the place in the wood comes with the shape (attribute aO) and not from its position
export function woodMat(k, o = {}) {
  const key = [k, o.K || 1, o.ax || 'y', o.off || '', o.fin ?? .4, o.st || '', o.attr || '', o.dark || '', o.side || '', o.vc || '', light()].join('|'); let m = cache.get(key); if (m) return m; m = make(k, o); m.userData.keep = 1; cache.set(key, m); return m;
}
// One of its own, for the bench: its finish can change (m.userData.u.wFin.value)
export function make(k, o = {}) {
  const W = WOOD[k] || WOOD.oak, low = light(), f = o.fin ?? .4, u = { wA: { value: new THREE.Color(...W.c0) }, wB: { value: new THREE.Color(...W.c1) }, wG: { value: new THREE.Color(...(W.glow || [0, 0, 0])) }, wR: { value: W.ring }, wF: { value: W.fig }, wRay: { value: W.ray || 0 }, wX: { value: new THREE.Vector2(W.curl || 0, W.eye || 0) }, wZo: { value: W.zone || 0 }, wFin: { value: f }, wDk: { value: o.dark || 0 }, wSt: { value: new THREE.Color(...(o.st || [1, 1, 1])) } }; if (W.pal) { u.wPl = { value: W.pal.map(q => new THREE.Color(...q)) }; u.wFr = { value: W.fire || 0 }; }
  if (o.oil) { u.wOil = o.oil.u || { value: o.oil.tex }; u.wHalf = { value: o.oil.half }; } /* the oil: how much of it lies where, in a box of points round the piece */
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: !!o.vc, side: o.side || THREE.FrontSide, envMapIntensity: 1 }), K = (o.K || 1).toFixed(4), off = (o.off || [1.3, .4, .7]).map(v => (+v).toFixed(3)).join(','), src = o.attr ? 'aO' : 'position', sw = { x: '.yxz', y: '.xyz', z: '.xzy' }[o.ax || 'y'];
  m.userData.u = u; m.userData.T = 1; m.userData.wood = k; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = `${o.attr ? 'attribute vec3 aO;' : ''}varying vec3 vO;${o.oil ? 'varying vec3 vOil;' : ''}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=${src}${sw}*${K}+vec3(${off});${o.oil ? 'vOil=position;' : ''}`); s.fragmentShader = 'varying vec3 vO;float gLa,gF;\n' + (o.oil ? 'varying vec3 vOil;uniform highp sampler3D wOil;uniform vec3 wHalf;\n' : '') + WN + (W.pal ? STONE(W.fire && !low) : BODY(low)) + s.fragmentShader.replace('#include <clipping_planes_fragment>', W.pal && W.fire ? 'gVd=normalize(vViewPosition);\n#include <clipping_planes_fragment>' : '#include <clipping_planes_fragment>').replace('#include <map_fragment>', `
   {vec4 w=grain(vO);gLa=w.a;gF=wFin;vec3 sT=wSt;${o.oil ? 'float ow=smoothstep(.12,.55,texture(wOil,vOil/wHalf*.5+.5).r);gF=mix(.12,wFin,ow);sT=mix(vec3(1.),wSt,ow);' : ''}vec3 c=w.rgb*sT;float g=dot(c,vec3(.3,.6,.1));c=mix(mix(vec3(g),c,.97)*1.1,mix(vec3(g),c,1.3)*.82,gF);c*=1.-wDk;diffuseColor.rgb*=c;}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=' + (W.pal ? 'mix(.66,.10,gF)' : 'mix(.92,.27+.16*(1.-gLa),gF)') + ';').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=wG*(.35+gLa*.9)*(.4+.6*wFin);'); }; m.customProgramCacheKey = () => (W.pal ? W.fire ? 'opalised' : 'stonewood' : 'wood') + K + off + src + sw + low + (o.oil ? 'o' : ''); return m;
}
// Only its middle colour, for small things far away and for windows
export const woodCol = (k, d = 0) => { const W = WOOD[k] || WOOD.oak, t = .38; return W.c0.map((v, i) => clamp((v * (1 - t) + W.c1[i] * t) * (1 - d * .25))); };
// A flat picture of a board, for lists: drawn on a canvas once
const PIC = {}; export function boardPic(k) { if (PIC[k]) return PIC[k]; const W = WOOD[k], c = document.createElement('canvas'); c.width = 96; c.height = 64; const x = c.getContext('2d'), g = v => Math.round(Math.pow(clamp(v), 1 / 2.2) * 255), im = x.createImageData(96, 64), n = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); }, vn = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, q = t => t * t * (3 - 2 * t); return (n(i, j) * (1 - q(u)) + n(i + 1, j) * q(u)) * (1 - q(v)) + (n(i, j + 1) * (1 - q(u)) + n(i + 1, j + 1) * q(u)) * q(v); }; for (let j = 0; j < 64; j++) for (let i = 0; i < 96; i++) { const X = i / 96 * 3, Y = (j - 40) / 64 * 2.4, r = Math.hypot(Y + (vn(X * 1.1, 3) - .5) * 1.3 * W.fig, X * .22 - .4) * 3.4 * W.ring + vn(X * 3, Y * 4) * .3, f = r - Math.floor(r), t = f < .86 ? Math.max(0, (f - .1) / .76) : (1 - f) / .14, PB = W.pal && (() => { const b = r * .55, i0 = Math.floor(b), q = i0 => { const h = n(i0, 3); return W.pal[h < .32 ? 0 : h < .56 ? 1 : h < .8 ? 2 : 3]; }, e = clamp((b - i0 - .42) / .16); return q(i0).map((c, a) => c * (1 - e) + q(i0 + 1)[a] * e); })(), v = (.86 + .28 * vn(X * 4, Y * 40)) * (1 + (W.curl || 0) * 1.2 * Math.sin(X * 13 + vn(X * 1.4, Y * .8) * 7)) * (W.eye && Math.hypot((X * 3) % 1 - .5 + (n(Math.floor(X * 3), Math.floor(Y * 3.4)) - .5) * .6, (Y * 3.4 + 40) % 1 - .5) < .13 && n(Math.floor(X * 3) + 5, Math.floor(Y * 3.4)) < W.eye * .7 ? .5 : 1) * (W.zone ? (z => { const f = z - Math.floor(z); return Math.min(f, 1 - f) < .055 ? .10 : .84 + .28 * n(Math.floor(z), 9); })((vn(X * .9, Y * 1.1 + 40) + .4 * vn(X * 2.1 + 7, Y * 2.4 + 40)) * 5) : 1), k2 = (j * 96 + i) * 4; for (let a = 0; a < 3; a++) im.data[k2 + a] = g((PB ? PB[a] : W.c0[a] * (1 - t * .8) + W.c1[a] * t * .8) * v); im.data[k2 + 3] = 255; } x.putImageData(im, 0, 0); return PIC[k] = c.toDataURL('image/png'); }
