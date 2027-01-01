// Scanned stone, wood and cloth, with materials drawn on the GPU for the rest and for when the scans cannot be fetched.
import { THREE, renderer, fsMat, fsPass, maxAniso, quality } from './core.js';
import { pack } from './core.js';

const LIB = /*glsl*/`
precision highp float;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float tn(vec2 p,vec2 r){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,r),b=mod(i+1.,r);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float tf(vec2 u,vec2 r){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*tn(u*r+float(i)*17.,r);r*=2.;a*=.5;}return s;}
vec2 VM;
vec4 vor(vec2 p,vec2 r,float j){vec2 n=floor(p),f=fract(p);vec2 mg,mr;float md=8.;vec2 id;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+j*(h2(mod(n+g,r))-.5),q=g+o-f;float d=dot(q,q);if(d<md){md=d;mr=q;mg=g;id=mod(n+g,r);}}
 float e=8.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),o=.5+j*(h2(mod(n+g,r))-.5),q=g+o-f;if(dot(mr-q,mr-q)>1e-5)e=min(e,dot(.5*(mr+q),normalize(q-mr)));}
 VM=mr;return vec4(sqrt(md),e,h1(id+.37),h1(id+5.1));}
float tilt(vec4 v){float a=v.w*6.283;return dot(VM,vec2(cos(a),sin(a)));}
vec3 S(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
`;
// each body writes: c (linear colour), h (height 0..1), r (roughness), a (ao), m (metalness)
const DEFS = {
  cobble: { T: 3, n: 5, s: 1024, g: /*glsl*/`vec2 w=vec2(tf(u,vec2(6.)),tf(u+.5,vec2(6.)))*.05;vec4 v=vor((u+w)*vec2(14.,17.),vec2(14.,17.),.72);float e=smoothstep(.02,.2,v.y);
   float g=tf(u,vec2(40.));h=e*(.72+.28*(1.-v.x*v.x*1.2))*(.8+.2*v.z)+g*.09;c=mix(S(96.,92.,88.),S(142.,134.,122.),v.z);c=mix(c,S(108.,84.,70.),step(.86,v.w)*.6);c*=.7+.6*g;c=mix(S(52.,48.,40.)*(.6+g),c,e);float mo=smoothstep(.52,.68,tf(u+.3,vec2(5.)))*(1.-e*.75);c=mix(c,S(74.,86.,46.),mo*.7);r=mix(.95,.62+.2*g,e);a=mix(.45,1.,e);` },
  flag: { T: 4, n: 3.2, s: 1024, g: /*glsl*/`vec2 q=u*vec2(4.,6.);float row=floor(q.y);q.x+=h1(vec2(mod(row,6.),3.))*1.+tf(u,vec2(5.))*.03;vec2 id=vec2(mod(floor(q.x),4.),mod(row,6.));vec2 f=fract(q);vec2 d=min(f,1.-f)*vec2(1.,.68);float e=smoothstep(.008,.035,min(d.x,d.y)+(tn(u*90.,vec2(90.))-.5)*.012);
   float g=tf(u,vec2(24.)),k=h1(id);h=e*(.8+.12*k)+g*.12;c=mix(S(128.,122.,112.),S(168.,160.,144.),k);c*=.72+.55*g;c=mix(S(60.,56.,48.),c,e);r=mix(.95,.58+.25*g,e);a=mix(.5,1.,e);` },
  ashlar: { T: 3.6, n: 3.4, s: 1024, g: /*glsl*/`vec2 q=u*vec2(4.,8.);float row=floor(q.y);q.x+=mod(row,2.)*.5+(h1(vec2(row,9.))-.5)*.3;vec2 id=vec2(mod(floor(q.x),4.),mod(row,8.));vec2 f=fract(q);vec2 d=min(f,1.-f)*vec2(1.,.5);float e=smoothstep(.006,.03,min(d.x,d.y)+(tn(u*110.,vec2(110.))-.5)*.014);
   float g=tf(u,vec2(20.)),k=h1(id),p=tf(u+k,vec2(60.));h=e*(.7+.2*k)+g*.16+p*.12;c=mix(S(150.,142.,126.),S(188.,178.,158.),k);c*=.62+.7*g;c=mix(S(112.,104.,92.),c,e);c*=mix(.8,1.,smoothstep(.3,.6,tf(u,vec2(3.))));r=.86;a=mix(.55,1.,e);` },
  brick: { T: 1.8, n: 3.6, s: 1024, g: /*glsl*/`vec2 q=u*vec2(8.,24.);float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 id=vec2(mod(floor(q.x),8.),mod(row,24.));vec2 f=fract(q);vec2 d=min(f,1.-f)*vec2(1.,.333);float e=smoothstep(.012,.045,min(d.x,d.y)+(tn(u*120.,vec2(120.))-.5)*.02);
   float g=tf(u,vec2(30.)),k=h1(id);h=e*(.75+.2*k)+g*.15;c=mix(S(122.,66.,48.),S(164.,98.,70.),k);c=mix(c,S(92.,62.,54.),step(.85,h1(id+4.))*.8);c*=.65+.7*g;c=mix(S(150.,142.,128.)*(.6+g*.6),c,e);r=.9;a=mix(.6,1.,e);` },
  plaster: { T: 4, n: 1.6, s: 1024, g: /*glsl*/`float g=tf(u,vec2(6.)),p=tf(u,vec2(70.)),st=tf(u*vec2(1.,1.)+.2,vec2(14.,3.));vec4 v=vor((u+vec2(g)*.08)*7.,vec2(7.),1.);float cr=(1.-smoothstep(0.,.012,v.y))*smoothstep(.5,.62,tf(u+.4,vec2(4.)));
   h=.6+g*.35+p*.14-cr*.4;c=S(226.,218.,202.)*(.72+.3*g+.16*p);c*=mix(.82,1.,smoothstep(.32,.58,st));c*=1.-cr*.5;r=.92;a=1.-cr*.4;` },
  roof: { T: 2.4, n: 6, s: 1024, g: /*glsl*/`vec2 q=u*vec2(10.,8.);float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 id=vec2(mod(floor(q.x),10.),mod(row,8.));vec2 f=fract(q);float k=h1(id),k2=h1(id+7.);float g=tf(u,vec2(26.));
   float yy=f.y-(k2-.5)*.08;float sx=min(f.x,1.-f.x);float round_=smoothstep(0.,.05,sx);float lip=smoothstep(-.02,.05,yy);h=(1.-yy*.72)*round_*(.88+.12*k)*lip+g*.07+(1.-pow(abs(f.x-.5)*2.,2.))*.12;
   c=mix(S(126.,70.,48.),S(178.,104.,72.),k);c=mix(c,S(96.,74.,62.),step(.8,k2)*.75);c*=.55+.85*g;c*=mix(.45,1.,round_*smoothstep(0.,.12,yy));c=mix(c,S(92.,98.,62.),smoothstep(.56,.72,tf(u+.1,vec2(5.)))*.45);r=.86;a=mix(.45,1.,round_*smoothstep(0.,.14,yy));` },
  wood: { T: 1.6, n: 2.4, s: 1024, g: /*glsl*/`float n=6.;float x=u.x*n;float id=floor(x);float f=fract(x);float k=h1(vec2(id,2.));float e=smoothstep(0.,.035,min(f,1.-f));vec2 p=vec2(u.x,u.y+k);float gr=tf(p,vec2(60.,2.)),fi=tf(p+.3,vec2(140.,4.));float ring=sin((gr*9.+u.x*20.)*6.283)*.5+.5;
   h=e*(.7+.12*k)+fi*.22+gr*.12;c=mix(S(92.,62.,38.),S(146.,104.,66.),gr*.7+ring*.18+k*.22-.05);c*=.62+.6*fi;c*=mix(.25,1.,e);r=.68+.2*fi;a=mix(.4,1.,e);` },
  beam: { T: 1.2, n: 2.6, s: 512, g: /*glsl*/`float gr=tf(u,vec2(26.,2.)),fi=tf(u+.3,vec2(90.,3.));float ck=smoothstep(.62,.7,tf(u+.6,vec2(18.,1.)));h=.6+fi*.3+gr*.2-ck*.4;c=mix(S(58.,40.,28.),S(104.,76.,52.),gr);c*=.6+.7*fi;c*=1.-ck*.55;r=.84;a=1.-ck*.5;` },
  rock: { T: 3, n: 7, s: 1024, g: /*glsl*/`vec2 w=vec2(tf(u,vec2(5.)),tf(u+.37,vec2(5.)))*.12;vec4 v=vor((u+w)*vec2(5.,7.),vec2(5.,7.),1.);float t1=tilt(v);vec4 v2=vor((u+w*.7)*vec2(13.,17.),vec2(13.,17.),1.);float t2=tilt(v2);vec4 v3=vor((u+w*.4)*41.,vec2(41.),1.);float t3=tilt(v3);float g=tf(u,vec2(8.)),p=tf(u,vec2(50.));
   h=.45+t1*.34+(v.z-.5)*.16+t2*.17*(.5+g)+(v2.z-.5)*.06+t3*.05+g*.16+p*.10;float cr=(1.-smoothstep(0.,.03,v.y))*smoothstep(.45,.7,v.w)*.5;h-=cr*.14;c=mix(S(78.,74.,72.),S(134.,126.,116.),g*.6+v.z*.25+v2.z*.2);c=mix(c,S(118.,94.,74.),smoothstep(.55,.75,tf(u+.7,vec2(3.)))*.5);c*=.62+.7*p;c*=1.-cr*.4;r=.8+.14*p;a=(1.-cr*.5)*mix(.7,1.,clamp(h+.2,0.,1.));` },
  grass: { T: 4, n: 3, s: 1024, g: /*glsl*/`float g=tf(u,vec2(8.)),p=tf(u,vec2(90.)),q=tf(u+.4,vec2(60.,160.));h=p*.6+q*.4;c=mix(S(62.,74.,34.),S(112.,118.,58.),p);c=mix(c,S(110.,92.,62.),smoothstep(.5,.72,g)*.75);c*=.55+.8*q;r=.96;a=.6+.4*h;` },
  soil: { T: 3, n: 3, s: 1024, g: /*glsl*/`float g=tf(u,vec2(7.)),p=tf(u,vec2(60.));vec4 v=vor(u*22.,vec2(22.),1.);float s=step(.8,v.z)*smoothstep(.05,.2,v.y);h=g*.4+p*.35+s*.35;c=mix(S(86.,68.,50.),S(132.,110.,84.),g*.6+p*.4);c=mix(c,S(150.,144.,134.)*(.6+.5*p),s*.8);r=.95;a=.7+.3*h;` },
  litter: { T: 2, n: 3.4, s: 1024, g: /*glsl*/`float g0=tf(u,vec2(9.)),g1=tf(u,vec2(70.));c=mix(S(44.,33.,22.),S(74.,58.,38.),g0*.6+g1*.4);h=g1*.25;a=.55;for(int k=0;k<7;k++){float K=float(k);vec2 P=vec2(9.+K*2.,10.+K*2.);vec2 q=u*P;vec2 id=mod(floor(q),P);float ro=h1(id+K*7.3)*6.283;vec2 o=(h2(id+K*3.7)-.5)*.22,f=fract(q)-.5-o;f=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*f;float L=.30+.07*h1(id+K),x=f.x/L,w=.155*(1.-x*x)*(1.-.35*x)*(1.+.16*sin(x*26.));float e=smoothstep(.0,.022,w-abs(f.y))*step(abs(x),1.)*step(h1(id+K*1.7),.86);float v=h1(id+K*5.1),y=h1(id+K*9.9);vec3 lc=mix(S(96.,62.,32.),S(168.,112.,52.),v);lc=mix(lc,S(150.,132.,64.),step(.8,y));lc=mix(lc,S(112.,46.,28.),step(y,.14));lc*=.62+.5*tn(u*220.,vec2(220.))+.25*smoothstep(.012,.0,abs(f.y));float sh=smoothstep(-.03,.03,w-abs(f.y+.02))*step(abs(x),1.1);c*=mix(1.,.72,sh*(1.-e));c=mix(c,lc,e);h=mix(h,.3+K*.09+.25*(1.-abs(f.y)/.17)*(.5+.5*v),e);a=mix(a,.75+K*.035,e);}r=.88;` },
  marble: { T: 3, n: .5, s: 1024, g: /*glsl*/`float g=tf(u,vec2(5.));float vn=abs(tf(u+g*.18,vec2(6.))-.5);float l=1.-smoothstep(0.,.035,vn);vec2 q=u*2.;vec2 f=fract(q);float e=smoothstep(.002,.006,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));h=.5+e*.3;c=mix(S(226.,222.,214.),S(196.,190.,182.),g);c=mix(c,S(120.,116.,116.),l*.55);c*=mix(.5,1.,e);r=mix(.6,.16+.1*g,e);a=1.;` },
  iron: { T: 1, n: 1.6, s: 512, g: /*glsl*/`float g=tf(u,vec2(10.)),p=tf(u,vec2(80.));h=g*.5+p*.3;float rs=smoothstep(.55,.72,tf(u+.2,vec2(7.)));c=mix(S(74.,72.,72.),S(112.,108.,104.),p);c=mix(c,S(104.,62.,40.),rs*.65);m=1.-rs*.7;r=.42+.3*g+rs*.25;a=1.;` },
  brass: { T: 1, n: .8, s: 512, g: /*glsl*/`float g=tf(u,vec2(8.)),p=tf(u,vec2(6.,120.));h=g*.3+p*.3;c=mix(S(206.,166.,92.),S(160.,118.,60.),smoothstep(.45,.75,g));m=1.;r=.26+.3*g+.1*p;a=1.;` },
  leather: { T: 1, n: 2.2, s: 512, g: /*glsl*/`vec4 v=vor(u*42.,vec2(42.),1.);float g=tf(u,vec2(5.));h=smoothstep(0.,.3,v.y)*.7+g*.3;c=mix(S(78.,44.,28.),S(118.,72.,46.),g)*(.75+.3*v.z);r=.5+.22*g;a=.6+.4*smoothstep(0.,.2,v.y);` },
  velvet: { T: 1, n: 1, s: 512, g: /*glsl*/`float p=tf(u,vec2(120.)),g=tf(u,vec2(6.));h=p;c=vec3(.5)*(.7+.4*p+.25*g);r=.95;a=1.;` },
  cloth: { T: .8, n: 1.6, s: 512, g: /*glsl*/`vec2 q=u*110.;vec2 f=fract(q);float w=mod(floor(q.x)+floor(q.y),2.);float t=w>.5?sin(f.x*3.14):sin(f.y*3.14);float g=tf(u,vec2(7.));h=t*.6+g*.2;c=vec3(.86)*(.72+.22*t+.2*g);r=.94;a=1.;` },
  bark: { T: 1.4, n: 5, s: 512, g: /*glsl*/`vec4 v=vor(u*vec2(12.,4.)+vec2(tf(u,vec2(6.))*.8,0.),vec2(12.,4.),1.);float p=tf(u,vec2(50.));h=smoothstep(0.,.35,v.y)+p*.3;c=mix(S(64.,50.,38.),S(118.,98.,76.),smoothstep(0.,.4,v.y))*(.6+.8*p);r=.95;a=.5+.5*smoothstep(0.,.3,v.y);` },
};
const cache = {};
// Scans: colour in one picture; the bumps, the shadow in the cracks and the shine side by side in another.
const LIKE = { rubble: 'ashlar', field: 'ashlar', sand: 'ashlar', plaster2: 'plaster', slate: 'roof', oak: 'wood', door: 'wood', boulder: 'rock', pine: 'bark', damask: 'velvet' };
export const light = () => quality.id === 'phone' || quality.id === 'low';
const NM = 'uniform sampler2D t;void main(){vec2 q=vec2(v.x*.5,(1.+2.*v.y)/3.);vec2 n=vec2(texture2D(t,q).r,texture2D(t,q+vec2(.5,0.)).r)*2.-1.;gl_FragColor=vec4(n*.5+.5,sqrt(max(.04,1.-dot(n,n)))*.5+.5,1.);}', RM = 'uniform sampler2D t;void main(){vec2 q=vec2(v.x*.25,v.y/3.);gl_FragColor=vec4(texture2D(t,q).r,max(.04,texture2D(t,q+vec2(.25,0.)).r),0.,1.);}';
export async function loadTex(on = () => { }) {
  const p = await pack(light() ? 'tex_s' : 'tex', f => on(f * .5)); if (!p) return false; const s = p.meta.s, L = Object.keys(p.meta.T), A = Math.min(8, maxAniso); let k = 0;
  const rt = (z, src, code) => { const t = new THREE.WebGLRenderTarget(z, z, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: A }), m = fsMat(code, { t: { value: src } }); fsPass(m, t); m.dispose(); return t.texture; };
  const one = async n => { const [c, d] = await Promise.all([p.bitmap(n + '_c'), p.bitmap(n + '_d')]); const C = new THREE.Texture(c); C.flipY = false; C.colorSpace = THREE.SRGBColorSpace; C.wrapS = C.wrapT = THREE.RepeatWrapping; C.anisotropy = A; C.needsUpdate = true; renderer.initTexture(C); const D = new THREE.Texture(d); D.flipY = false; D.generateMipmaps = false; D.minFilter = D.magFilter = THREE.NearestFilter; D.needsUpdate = true; const N = rt(s, D, NM), R = rt(s / 2, D, RM); D.dispose(); c.close(); d.close(); cache[n] = { map: C, normalMap: N, orm: R, T: p.meta.T[n], scan: 1 }; on(.5 + .5 * ++k / L.length); };
  for (let i = 0; i < L.length; i += 4) await Promise.all(L.slice(i, i + 4).map(one)); renderer.setRenderTarget(null); p.drop(); return true;
}
// One big sheet that many props share. alpha: leaves and grass, cut out of their cards.
const AM = 'uniform sampler2D c,t;void main(){vec4 k=texture2D(c,v);gl_FragColor=vec4(k.rgb,texture2D(t,vec2(v.x*.25,v.y/3.)).r);}', MM = 'uniform sampler2D t;void main(){vec2 q=vec2(v.x*.25,v.y/3.);gl_FragColor=vec4(1.,max(.04,texture2D(t,q+vec2(.25,0.)).r),texture2D(t,q).r,1.);}', RA = 'uniform sampler2D t;void main(){gl_FragColor=vec4(1.,max(.04,texture2D(t,vec2(v.x*.25+.25,v.y/3.)).r),0.,1.);}';
export async function sheet(p) {
  const { w, h, alpha } = p.meta, [c, d] = await Promise.all([p.bitmap('c'), p.bitmap('d')]), T = (b, near) => { const t = new THREE.Texture(b); t.flipY = false; t.anisotropy = near ? 1 : 4; if (near) { t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; } t.needsUpdate = true; return t; };
  const D = T(d, 1), rt = (x, y, code, u, srgb) => { const t = new THREE.WebGLRenderTarget(x, y, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }); if (srgb) t.texture.colorSpace = THREE.SRGBColorSpace; const m = fsMat(code, u); fsPass(m, t); m.dispose(); return t.texture; };
  let C = T(c, alpha); C.colorSpace = THREE.SRGBColorSpace; if (alpha) { const m = rt(w, h, AM, { c: { value: C }, t: { value: D } }, 1); C.dispose(); C = m; } else renderer.initTexture(C);
  const N = rt(w, h, NM, { t: { value: D } }), R = rt(w / 2, h / 2, alpha ? RA : MM, { t: { value: D } }); D.dispose(); c.close(); d.close(); renderer.setRenderTarget(null); return { map: C, normalMap: N, orm: R };
}
export function maps(name) {
  if (cache[name]) return cache[name]; if (!DEFS[name]) return cache[name] = maps(LIKE[name] || 'plaster');
  const d = DEFS[name], s = d.s;
  const body = `void M(vec2 u,out vec3 c,out float h,out float r,out float a,out float m){c=vec3(.5);h=.5;r=.8;a=1.;m=0.;${d.g}}\n`;
  const mk = (srgb) => { const t = new THREE.WebGLRenderTarget(s, s, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: Math.min(8, maxAniso) }); if (srgb) t.texture.colorSpace = THREE.SRGBColorSpace; return t; };
  const C = mk(true), N = mk(false), R = mk(false);
  const run = (code, t) => { const m = fsMat(LIB + body + `void main(){vec3 c;float h,r,a,m;${code}}`, {}); fsPass(m, t); m.dispose(); };
  run('M(fract(v),c,h,r,a,m);gl_FragColor=vec4(clamp(c,0.,1.),1.);', C);
  run(`float e=${(1 / s).toFixed(6)};float x1,x0,y1,y0;M(fract(v+vec2(e,0)),c,x1,r,a,m);M(fract(v-vec2(e,0)),c,x0,r,a,m);M(fract(v+vec2(0,e)),c,y1,r,a,m);M(fract(v-vec2(0,e)),c,y0,r,a,m);
   vec3 n=normalize(vec3(-(x1-x0)*${(d.n * s / 512).toFixed(3)}*4.,-(y1-y0)*${(d.n * s / 512).toFixed(3)}*4.,1.));gl_FragColor=vec4(n*.5+.5,1.);`, N);
  run('M(fract(v),c,h,r,a,m);gl_FragColor=vec4(a,clamp(r,.04,1.),m,h);', R);
  renderer.setRenderTarget(null);
  return cache[name] = { map: C.texture, normalMap: N.texture, orm: R.texture, T: d.T };
}
// A small picture that repeats without a seam. code writes gl_FragColor from vec2 u.
export const tile = (s, code) => { const rt = new THREE.WebGLRenderTarget(s, s, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 }), m = fsMat(LIB + `void main(){vec2 u=v;${code}}`, {}); const was = renderer.getRenderTarget(); fsPass(m, rt); m.dispose(); renderer.setRenderTarget(was); /* this may happen while surfaces are being prepared */ return rt.texture; };
// ---------- out of doors ----------
// Four sheets of soft noise in one small picture, for weather: big patches, middling ones, small ones, streaks.
let NZ = null; export const noise = () => { if (NZ) return NZ; const s = 256, rt = new THREE.WebGLRenderTarget(s, s, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), m = fsMat(LIB + 'varying vec2 v;void main(){vec2 u=v;gl_FragColor=vec4(tf(u,vec2(4.)),tf(u+.37,vec2(7.)),tf(u+.71,vec2(15.)),tf(u+.13,vec2(9.,30.)));}'.replace('varying vec2 v;', ''), {}); const was = renderer.getRenderTarget(); fsPass(m, rt); m.dispose(); renderer.setRenderTarget(was); /* this may happen while surfaces are being prepared */ return NZ = rt.texture; };
export const WET = { value: .42 }; // how much water stands in the hollows of the street
const KIND = { cobble: 'ground', flag: 'ground', soil: 'ground', grass: 'ground', roof: 'roof', slate: 'roof', plaster: 'coat', plaster2: 'coat', wood: 'wood', oak: 'wood', beam: 'wood', door: 'wood' };
const OUT = {
  // yard: how high the ground is here. Asked a step in front of the wall, not in it: the big walls stand exactly where one height ends and the next begins
  head: 'uniform sampler2D uN;uniform float uWet;varying vec3 vWP,vWN;float gPud=0.;float yard(vec3 p){p+=normalize(vWN)*.35;return p.z<-112.?13.:p.z<-30.?6.:p.z>61.8?-1.5:p.x<-62.?smoothstep(-62.,-112.,p.x)*5.:0.;}\n',
  // grime under the eaves and sills, splashes and moss at the foot
  wall: `vec2 q=vec2(vWP.x+vWP.z,vWP.y);vec4 a=texture2D(uN,q*.055),e=texture2D(uN,q*.31+.3);float st=texture2D(uN,vec2(q.x*.42,q.y*.05)).a;float h=vWP.y-yard(vWP),ft=1.-smoothstep(0.,.5+1.3*a.g,h);
   float k=1.-.3*smoothstep(.48,.74,st)*(.4+.6*e.r);k*=.87+.28*a.r;diffuseColor.rgb*=k;diffuseColor.rgb*=mix(vec3(1.),vec3(.6,.57,.48),ft*.75);float mo=smoothstep(.5,.68,e.g+ft*.16-.07+max(vWN.y,0.)*.12)*(ft*.8+max(vWN.y,0.)*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.066,.02)+diffuseColor.rgb*vec3(.3,.42,.16),clamp(mo,0.,1.)*.6);`,
  // plaster that has come away and shows what the wall is made of
  coat: `{float w=.5*a.a+.3*e.b+.32*texture2D(uN,q*.13+.6).g;float th=.80-.24*(1.-smoothstep(0.,2.4,h))-.03;float m=smoothstep(th,th+.012,w);float lip=smoothstep(th-.022,th,w)*(1.-m);diffuseColor.rgb*=1.-.4*lip;if(m>0.){vec3 bk=texture2D(uB,vMapUv*1.3).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,bk*(.55+.75*smoothstep(th+.012,th+.07,w)),m);}gPud=m;}`,
  wood: `vec2 q=vec2(vWP.x+vWP.z,vWP.y);vec4 a=texture2D(uN,q*.21);float h=vWP.y-yard(vWP),ft=1.-smoothstep(0.,.35+.5*a.g,h);diffuseColor.rgb*=.76+.46*a.r;float L=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(L)*vec3(1.1,1.04,.96),.35*a.b);diffuseColor.rgb*=1.-.4*ft;`,
  // old paint: bare wood where hands, boots and rain have been
  paint: `vec2 q=vec2(vWP.x+vWP.z,vWP.y);vec4 a=texture2D(uN,q*.21),e=texture2D(uN,vec2(q.x*1.9,q.y*.55));float h=vWP.y-yard(vWP),ft=1.-smoothstep(0.,.5,h);diffuseColor.rgb*=.8+.4*a.r;float L=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(L)+.02,.22*a.b);vec4 e2=texture2D(uN,vec2(q.x*3.4,q.y*.3)),big=texture2D(uN,q*.052);float w=.3*e.a+.3*e.b+.4*e2.b+.1*ft+.42*(big.b-.56);float m=smoothstep(.635,.655,w);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*ft),vec3(.2,.145,.095)*(.6+.8*a.g),m*.85);`,
  // carved stone: washed by the rain, dark in the streaks and a little green on top
  stone: `vec2 q=vec2(vWP.x+vWP.z,vWP.y);vec4 a=texture2D(uN,q*.055),e=texture2D(uN,q*.31+.3);float st=texture2D(uN,vec2(q.x*.42,q.y*.05)).a;float h=vWP.y-yard(vWP),ft=1.-smoothstep(0.,.4+.7*a.g,h);diffuseColor.rgb*=(1.-.2*smoothstep(.5,.75,st)*(.5+.5*e.r))*(.88+.22*a.r);diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.67,.58),ft*.7);float mo=smoothstep(.56,.72,e.g+ft*.1)*(ft*.5+max(vWN.y,0.)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.075,.025)+diffuseColor.rgb*.3,clamp(mo,0.,1.)*.6);`,
  // copper that has stood in the rain for a hundred years
  verdi: `vec2 q=vec2(vWP.x+vWP.z,vWP.y);vec4 a=texture2D(uN,q*.09),e=texture2D(uN,q*.4+.2);float st=texture2D(uN,vec2(q.x*.5,q.y*.05)).a,L=clamp(dot(texture2D(map,vMapUv).rgb,vec3(.3,.6,.1))*2.2,.5,1.5);vec3 g=mix(vec3(.1,.2,.17),vec3(.22,.335,.28),a.r);g=mix(g,vec3(.09,.075,.05),smoothstep(.56,.76,st)*.55);g=mix(g,vec3(.32,.5,.43),smoothstep(.6,.75,e.g)*.4);diffuseColor.rgb=g*(.75+.25*L)*vColor;`,
  roof: `vec4 a=texture2D(uN,vWP.xz*.05+vWP.y*.03),e=texture2D(uN,vWP.xz*.23+vWP.y*.11);diffuseColor.rgb*=.66+.62*a.r;diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.6,.6),smoothstep(.5,.7,a.g)*.6);float li=smoothstep(.56,.7,e.g+.1*a.b-.03);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.15,.075),li*.42);float mo=smoothstep(.58,.72,e.r*.6+a.a*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.06,.018),mo*.5);`,
  // trodden dirt, tracks of straw colour, and water in the hollows
  ground: `vec2 q=vWP.xz;vec4 a=texture2D(uN,q*.021),e=texture2D(uN,q*.093+.4);
#ifdef LOOSE
{vec2 u2=mat2(.62,.785,-.785,.62)*vMapUv*.81+.37;float w=smoothstep(.40,.60,texture2D(uN,q*.13+.7).r);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,u2).rgb*vColor,w);}
#endif
float cav=1.-texture2D(roughnessMap,vRoughnessMapUv).r;diffuseColor.rgb*=.72+.52*a.r;diffuseColor.rgb*=mix(vec3(1.),vec3(1.1,.98,.8),smoothstep(.4,.7,e.r));float di=smoothstep(.48,.66,e.b*.5+a.g*.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.066,.043),di*(.22+.6*cav));float mo=smoothstep(.55,.7,e.g*.7+a.b*.35)*(.15+.85*cav);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.064,.02),mo*.55);
   float wa=smoothstep(.60,.66,a.g*.62+e.a*.42);gPud=wa*uWet*step(.9,vWN.y);diffuseColor.rgb*=1.-.55*smoothstep(.54,.62,a.g*.62+e.a*.42)*uWet;`,
};
// What rain, feet and years do to a wall, a roof or a street. Works from where things stand in the world, so no two yards are alike.
function outside(m, name, as) {
  const k = as || KIND[name] || 'wall', was = m.onBeforeCompile, key = m.customProgramCacheKey(), low = light(); m.onBeforeCompile = s => { was?.call(m, s); s.uniforms.uN = { value: noise() }; s.uniforms.uWet = WET; if (k === 'coat') s.uniforms.uB = { value: maps(name === 'plaster2' ? 'brick' : 'rubble').map };
    s.vertexShader = 'varying vec3 vWP,vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);');
    let c = k === 'coat' ? OUT.wall + OUT.coat : OUT[k], f = OUT.head + (k === 'coat' ? 'uniform sampler2D uB;\n' : '') + s.fragmentShader; f = f.replace('#include <color_fragment>', `#include <color_fragment>\n{${c}}`);
    if (k === 'ground' && !low) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.045,gPud);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,gPud*.97));');
    s.fragmentShader = (name === 'soil' || name === 'grass' ? '#define LOOSE\n' : '') + f; }; m.customProgramCacheKey = () => key + 'out' + k + low + (name === 'soil' || name === 'grass'); return m;
}
// Carved limestone. Its grain is taken from where it stands, so nothing turned, bent or curved is ever smeared
let LIME = null; export function limestone() {
  if (LIME) return LIME; const low = light(), m = LIME = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .86, vertexColors: true }); m.onBeforeCompile = s => { s.uniforms.uN = { value: noise() }; s.uniforms.uWet = WET; s.vertexShader = 'varying vec3 vWP,vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = OUT.head + 'vec3 gBu=vec3(0.);float gPi=0.;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec3 an=abs(vWN),X=dFdx(vWP),Y=dFdy(vWP);int ax=an.y>.62?1:an.x>an.z?0:2;vec2 w=ax==1?vWP.xz:ax==0?vWP.zy:vWP.xy,wx=ax==1?X.xz:ax==0?X.zy:X.xy,wy=ax==1?Y.xz:ax==0?Y.zy:Y.xy;
 #define NG(p,k) textureGrad(uN,(p)*k,wx*k,wy*k)
 vec4 g1=NG(w,.45),g2=NG(w+.37,2.3);float pk=smoothstep(.42,.62,g1.g);float pit=smoothstep(.36,.26,g2.a)*pk;gPi=pit;diffuseColor.rgb*=vec3(.66,.62,.54)*(.72+.56*g1.r)*(.84+.32*g2.g)*(1.-.3*pit);diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,.97,.82),smoothstep(.45,.7,g1.b));
 ${low ? '' : `float ep=.006,h0=g2.g-pit*.6,hu,hv;{vec4 a=NG(w+vec2(ep,0.)+.37,2.3);hu=a.g-smoothstep(.36,.26,a.a)*.6*pk;a=NG(w+vec2(0.,ep)+.37,2.3);hv=a.g-smoothstep(.36,.26,a.a)*.6*pk;}float fd=clamp(1.2-length(wx)*90.,0.,1.);vec2 d=vec2(h0-hu,h0-hv)*fd*1.1;gBu=ax==1?vec3(d.x,0.,d.y):ax==0?vec3(0.,d.y,d.x):vec3(d,0.);`}
 ${OUT.stone}}`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gBu,0.)).xyz);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=min(1.,roughnessFactor+gPi*.1);'); }; m.customProgramCacheKey = () => 'lime' + low; m.userData.T = 1; return m;
}
const mats = {};
// vc: geometry carries vertex colours. rep: texture repeat for geometry whose uv is 0..1
export function mat(name, o = {}) {
  const key = name + JSON.stringify(o); if (mats[key]) return mats[key];
  const t = maps(name); const { vc = true, rep, color = 0xffffff, rough = 1, metal, env = 1, norm = 1, side } = o;
  const f = x => { if (!rep) return x; const c = x.clone(); c.repeat.set(rep[0], rep[1]); c.needsUpdate = false; return c; };
  const isM = name === 'iron' || name === 'brass';
  const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, aoMap: t.orm, metalnessMap: isM ? t.orm : null, metalness: metal ?? (isM ? 1 : 0), roughness: rough, color, vertexColors: vc, envMapIntensity: env });
  m.normalScale.set(norm, norm); if (side) m.side = side;
  if (t.scan) { const big = !light(); // broad light and dark patches, so that the same metre of wall is not seen over and over
    m.onBeforeCompile = s => { if (rep) s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vec2 rp=vec2(${rep[0].toFixed(3)},${rep[1].toFixed(3)});vMapUv=uv*rp;vNormalMapUv=uv*rp;vRoughnessMapUv=uv*rp;vAoMapUv=uv*rp;`); if (big) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q=vMapUv*mat2(.137,.071,-.071,.137)+.31;float l0=dot(texture2D(map,q,8.5).rgb,vec3(.3,.6,.1)),l1=dot(texture2D(map,q,2.2).rgb,vec3(.3,.6,.1));diffuseColor.rgb*=clamp(1.+(l1/max(l0,.002)-1.)*.42,.62,1.35);}'); };
    m.customProgramCacheKey = () => 'scan' + big + (rep ? rep.join() : '');
  } else if (rep) { // repeat through uv scaling in the shader: render-target textures cannot be cloned
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vec2 rp=vec2(${rep[0].toFixed(3)},${rep[1].toFixed(3)});vMapUv=uv*rp;vNormalMapUv=uv*rp;vRoughnessMapUv=uv*rp;vAoMapUv=uv*rp;${isM ? 'vMetalnessMapUv=uv*rp;' : ''}`); };
    m.customProgramCacheKey = () => 'rep' + rep.join() + isM; m.map = t.map; m.normalMap = t.normalMap; m.roughnessMap = m.aoMap = t.orm; if (isM) m.metalnessMap = t.orm;
  }
  if (o.paint) { const was = m.onBeforeCompile, k0 = m.customProgramCacheKey(); m.onBeforeCompile = s => { was?.call(m, s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '{float L=dot(diffuseColor.rgb,vec3(.3,.6,.1))/.115;diffuseColor.rgb=vec3(.62+.38*clamp(L,0.,1.5));}\n#include <color_fragment>'); }; m.customProgramCacheKey = () => k0 + 'pt'; }
  if (o.out) outside(m, name, o.out === 1 ? 0 : o.out); m.userData.T = t.T; return mats[key] = m;
}
export const TEX_NAMES = Object.keys(DEFS);
