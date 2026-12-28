// Metals and alloys, the workable-metal material, and a small heat + flow simulation for molten metal.
import { THREE, clamp, lerp, smooth, noise3, fbm3, RNG, TAU, GLSL_NOISE } from './core.js';

import { BLENDS, blendOf } from './blends.js'; export { BLENDS };
export const METALS = {
  cu: { name: 'Copper', mp: 1085, c: [.93, .5, .36], price: .16 },
  ag: { name: 'Silver', mp: 962, c: [.95, .93, .88], price: .55 },
  au: { name: 'Gold', mp: 1064, c: [1, .65, .2], price: 4.2 },
  pt: { name: 'Platinum', mp: 1768, c: [.76, .73, .69], price: 6.5 },
  ms: { name: 'Moonsilver', mp: 1850, c: [.70, .80, .97], price: 11 },
  eg: { name: 'Embergold', mp: 2210, c: [1, .36, .13], price: 20 },
  dk: { name: 'Nightsteel', mp: 2640, c: [.27, .22, .43], price: 36 },
  // from under the iron lid
  fe: { name: 'Black iron', mp: 1538, c: [.36, .345, .335], price: .34 },
  sn: { name: 'Tin', mp: 232, c: [.80, .80, .765], price: .42 },
  co: { name: 'Cobalt', mp: 1495, c: [.46, .52, .74], price: 5.2 },
  mg: { name: 'Mossgold', mp: 1180, c: [.66, .80, .27], price: 8.6 },
  bs: { name: 'Bonesilver', mp: 1620, c: [.93, .86, .72], price: 14.5 },
  ri: { name: 'Rimesilver', mp: 2050, c: [.66, .88, .96], price: 25 },
  he: { name: 'Heartiron', mp: 3120, c: [.52, .10, .10], price: 50 },
  // from the levels beside the main shaft (beside.js)
  ro: { name: 'Rosemetal', mp: 1010, c: [.98, .56, .56], price: 3.3 },
  ho: { name: 'Honeygold', mp: 1390, c: [.98, .60, .10], price: 10 },
  sy: { name: 'Skysteel', mp: 1960, c: [.46, .58, .74], price: 15.5 },
  be: { name: 'Bellmetal', mp: 1240, c: [.84, .72, .48], price: 18.5 },
  pk: { name: 'Peacock metal', mp: 1720, c: [.40, .32, .62], price: 30 },
  as: { name: 'Ashsteel', mp: 2150, c: [.58, .52, .48], price: 34 },
  ls: { name: 'Lanternsilver', mp: 1500, c: [.80, .93, .92], price: 42 },
  ev: { name: 'Everbright', mp: 2300, c: [1.0, .86, .58], price: 46 },
};
export const MK = ['cu', 'ag', 'au', 'pt', 'ms', 'eg', 'dk', 'fe', 'sn', 'co', 'mg', 'bs', 'ri', 'he', 'ro', 'ho', 'sy', 'be', 'pk', 'as', 'ls', 'ev'], DEEP = MK.slice(4), UNDER = MK.slice(7);
// How the metals from below behave. g: how fine a piece in it counts, pure (g) and as a fifth or more of something else (x). h: how hard. n2: what it is called in a mixture, by its partner.
const NEW = {
  ev: { g: 5.5, x: [1.9, 1.9], h: .5, n2: { au: 'Morning gold', ag: 'Fireside silver', cu: 'Oven bronze', pt: 'Noon platinum', '': 'Warm metal' } },
  be: { g: 4.3, x: [1.7, 1.6], h: .45, n2: { au: 'Belfry gold', ag: 'Carillon silver', cu: 'Cannon bronze', pt: 'Belfry platinum', '': 'Ringing metal' } }, pk: { g: 4.8, x: [1.8, 1.8], h: .35, n2: { au: 'Parade gold', pt: 'Pigeon platinum', cu: 'Fairground bronze', '': 'Changing metal' } }, as: { g: 5.1, x: [1.9, 1.8], h: .5, n2: { au: 'Hearth gold', ag: 'Smoke silver', cu: 'Chimney bronze', pt: 'Grey platinum', '': 'Grey metal' } }, ls: { g: 5.3, x: [1.7, 1.9], h: .3, n2: { au: 'Candle gold', ag: 'Lamp silver', cu: 'Harbour-light bronze', pt: 'Beacon platinum', '': 'Shining metal' } },
  sy: { g: 4.2, x: [1.7, 1.6], h: .6, n2: { ag: 'Cloud silver', au: 'Evening gold', pt: 'Storm platinum', fe: 'Pale steel', '': 'Sky metal' } }, ho: { g: 3.6, x: [1.6, 1.4], h: .25, n2: { au: 'Amber gold', ag: 'Honey silver', cu: 'Honey bronze', '': 'Amber metal' } }, ro: { g: 2.7, x: [1.5, 1], h: .15, n2: { au: 'Blush gold', ag: 'Petal silver', pt: 'Blush platinum', cu: 'Rose bronze', '': 'Pink metal' } },
  he: { g: 5.7, x: [1.8, 2.3], h: .75, n2: { au: 'Blood gold', pt: 'Heart platinum', dk: 'Old night', ag: 'Red silver', '': 'Red iron' } }, ri: { g: 4.7, x: [1.7, 1.8], h: .4, n2: { ag: 'Frosted silver', pt: 'Ice platinum', au: 'Frosted gold', '': 'Pale rime' } }, bs: { g: 4.1, x: [1.7, 1.5], h: .3, n2: { ag: 'Ivory silver', au: 'Cream gold', '': 'Bone metal' } },
  mg: { g: 3.4, x: [1.6, 1.3], h: .22, n2: { au: 'Spring gold', ag: 'Leaf silver', cu: 'Fern bronze', '': 'Green metal' } }, co: { g: 2.9, x: [1.5, 1.1], h: .5, n2: { au: 'Blue gold', ag: 'Blue silver', pt: 'Harbour platinum', fe: 'Blue steel', '': 'Cobalt metal' } }, fe: { g: 1, x: [.7, .4], h: .5, n2: { '': 'Grey metal' } }, sn: { g: .8, x: [.7, .5], h: 0, n2: { cu: 'Bronze', '': 'Pewter' } },
};
export const ores = () => Object.fromEntries(MK.map(k => [k, 0]));
// comp: mass fractions {cu,ag,au,pt}
const PURE = { cu: .55, ag: 1.1, au: 2.5, pt: 3.2, ms: 3.7, eg: 4.3, dk: 5, fe: 1, sn: .8, co: 2.9, mg: 3.4, bs: 4.1, ri: 4.7, he: 5.7, ro: 2.7, ho: 3.6, sy: 4.2, be: 4.3, pk: 4.8, as: 5.1, ls: 5.3, ev: 5.5 };
export function alloy(comp, plain) { // plain: 1 as if nobody had ever heard of the special mixtures (blends.js)
  let t = 0; for (const k of MK) t += comp[k] || 0; const f = {}; for (const k of MK) f[k] = (comp[k] || 0) / (t || 1);
  const c = [0, 0, 0], w = { cu: 1.1, ag: 1, au: 1.5, pt: 1.6, ms: 1.2, eg: 1.8, dk: 2.4, fe: 1.5, sn: .8, co: 1.7, mg: 1.5, bs: 1.1, ri: 1.2, he: 2.6, ro: 1.3, ho: 1.5, sy: 1.6, be: 1.5, pk: 1.7, as: 1.8, ls: 1.4, ev: 1.6 }; let W = 0; for (const k of MK) { W += f[k] * w[k]; for (let i = 0; i < 3; i++) c[i] += METALS[k].c[i] * f[k] * w[k]; } for (let i = 0; i < 3; i++) c[i] /= W || 1;
  const kt = Math.round(f.au * 24); let name, grade;
  const low = UNDER.filter(k => f[k] >= .085).sort((a, b) => METALS[b].price - METALS[a].price)[0], best = MK.reduce((a, k) => k !== low && f[k] > (a ? f[a] : .15) ? k : a, '');
  if (low && f[low] >= .85) { name = METALS[low].name; grade = NEW[low].g; }
  else if (low === 'sn' && f.cu >= .6) { name = 'Bronze'; grade = 1.25; }
  else if (low === 'sn' && f.sn >= .85 - .001) { name = 'Pewter'; grade = .9; }
  else if (low && f[low] >= .2) { const N = NEW[low], fine = f.au + f.pt + f.ag + f.ms + f.eg + f.dk + f.bs + f.ri + f.he + f.mg + f.ro + f.ho + f.sy + f.be + f.pk - (['fe', 'sn', 'co'].includes(low) ? 0 : f[low]) > .3; name = N.n2[best] || N.n2['']; grade = N.x[0] + (fine ? .8 : 0) + f[low] * N.x[1]; }
  else if (f.dk >= .85) { name = 'Nightsteel'; grade = 5; } else if (f.eg >= .85) { name = 'Embergold'; grade = 4.3; } else if (f.ms >= .85) { name = 'Moonsilver'; grade = 3.7; }
  else if (f.dk >= .2) { name = f.pt > .3 ? 'Dusk platinum' : f.au > .3 ? 'Black gold' : 'Dark alloy'; grade = (f.pt + f.au > .3 ? 2.7 : 1.6) + f.dk * 1.8; }
  else if (f.eg >= .2) { name = f.au + f.eg >= .8 ? 'Sunset gold' : 'Ember bronze'; grade = (f.au + f.eg >= .8 ? 2.6 : 1.6) + f.eg * 1.5; }
  else if (f.ms >= .2) { name = f.ag + f.ms >= .8 ? 'Moonlit silver' : f.pt > .3 ? 'Winter platinum' : 'Pale moonsilver'; grade = (f.ag + f.ms >= .8 ? 1.7 : 2.1) + f.ms * 1.6; }
  else if (f.au >= .985) { name = 'Fine gold, 24 karat'; grade = 2.5; }
  else if (f.pt >= .85) { name = 'Platinum'; grade = 3.2; }
  else if (f.au >= .36) { const o = 1 - f.au; name = (f.pt > o * .4 ? 'White gold' : f.cu > o * .62 ? 'Rose gold' : f.ag > o * .8 ? 'Green gold' : 'Yellow gold') + `, ${kt} karat`; grade = lerp(1.5, 2.5, smooth(.36, .76, f.au)) + (f.pt > o * .4 ? .3 : 0); }
  else if (f.ag >= .9) { name = f.ag >= .985 ? 'Fine silver' : 'Sterling silver'; grade = 1.1; }
  else if (f.cu >= .9) { name = 'Copper'; grade = .55; }
  else if (f.au > .1) { name = 'Electrum'; grade = 1.3; }
  else if (f.pt > .2) { name = 'Pale platinum'; grade = 2; }
  else { name = f.fe > .5 ? f.co >= .1 ? 'Blue steel' : 'Black iron' : f.ag > f.cu ? 'Coin silver' : 'Billon'; grade = .75; }
  const bl = plain ? '' : blendOf(f); if (bl) { const B = BLENDS[bl]; name = B.n; grade = B.g; for (const k of MK) grade += f[k] * PURE[k]; for (let i = 0; i < 3; i++) c[i] = B.c[i]; }
  let mp = 0, price = 0; for (const k of MK) { mp += f[k] * METALS[k].mp; price += f[k] * METALS[k].price; }
  const mix = 1 - Math.max(...MK.map(k => f[k])); mp -= mix * 160;
  // a little alloy makes gold and silver tougher and easier to work
  const hard = clamp(.25 + mix * 1.6 + f.pt * .5 + f.cu * .2 + f.ms * .35 + f.eg * .45 + f.dk * .7 + UNDER.reduce((a, k) => a + f[k] * NEW[k].h, 0)); return { name, c, mp, price, grade, hard, f, bl, key: MK.map(k => Math.round(f[k] * 100)).join('-') + bl };
}

// ---------- workable metal ----------
export const PATTERNS = ['Plain', 'Milgrain', 'Vine scroll', 'Waves', 'Greek key', 'Stars', 'Scales'];
export const PATTERN_GLSL = /*glsl*/`
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float pat(vec2 u,int id){ // 0 flat .. 1 cut deep
 float edge=smoothstep(.02,.05,u.y)*smoothstep(.98,.95,u.y);
 if(id==0)return 0.;
 if(id==1){float a=min(u.y,1.-u.y);vec2 q=vec2(fract(u.x*7.)-.5,(a-.13)*3.2);float b=smoothstep(.5,.2,length(q));float ln=smoothstep(.02,.0,abs(a-.03))+smoothstep(.02,.0,abs(a-.24));return edge*clamp((a<.24?1.-b:0.)*.8+ln,0.,1.)*step(a,.27);}
 if(id==2){float x=u.x*1.2,s=.5+.24*sin(x*6.283);float dl=abs(u.y-s)/sqrt(1.+pow(1.5*cos(x*6.283),2.)*.35);float l=smoothstep(.055,.025,dl);
  for(int i=0;i<4;i++){float k=float(i)*.25+.125;vec2 q=vec2(fract(x-k+.5)-.5,u.y-(.5+.24*sin(k*6.283)));float sn=mod(float(i),2.)<.5?1.:-1.;q=mat2(.76,.65*sn,-.65*sn,.76)*q;q.x-=.09;vec2 e=q/vec2(.13,.075);float d=length(e);l=max(l,smoothstep(1.05,.85,d)*smoothstep(.0,.3,abs(q.y)*18.+.12));}return l*edge;}
 if(id==3){float l=0.;for(int i=0;i<3;i++){float y=.25+.25*float(i);float d=abs(u.y-y-.07*sin(u.x*12.566+float(i)*2.));l=max(l,smoothstep(.05,.015,d));}return l*edge;}
 if(id==4){vec2 p=vec2(fract(u.x*1.6),u.y);float d=sg(p,vec2(0.,.2),vec2(.1,.2));d=min(d,sg(p,vec2(.1,.2),vec2(.1,.8)));d=min(d,sg(p,vec2(.1,.8),vec2(.85,.8)));d=min(d,sg(p,vec2(.85,.8),vec2(.85,.38)));d=min(d,sg(p,vec2(.85,.38),vec2(.42,.38)));d=min(d,sg(p,vec2(.42,.38),vec2(.42,.58)));d=min(d,sg(p,vec2(.42,.58),vec2(.62,.58)));d=min(d,sg(p,vec2(.1,.2),vec2(1.,.2)));return smoothstep(.06,.03,d)*edge;}
 if(id==5){vec2 p=vec2(fract(u.x*1.8)-.5,(u.y-.5)*1.15);float a=atan(p.y,p.x),r=length(p);float s=.13+.2*pow(abs(cos(a*2.5)),2.5);float l=smoothstep(s+.02,s-.02,r);vec2 q=vec2(fract(u.x*1.8+.5)-.5,(u.y-.5)*1.15);l=max(l,smoothstep(.07,.04,length(q)));return l*edge;}
 vec2 p=u*vec2(5.,5.);float rw=floor(p.y);p.x+=mod(rw,2.)*.5;vec2 f=fract(p);float d=length(vec2(f.x-.5,f.y));float l=smoothstep(.08,.02,abs(d-.52));return l*edge*.9;}
`;
// Crushed stone: every little flake is its own colour, tilt and glint. Used in the jars, in engraved lines, and as a dusting on plain metal.
const GLIT = /*glsl*/`vec3 gR;float gAA;void glit(vec3 q){q+=.42*sin(q.yzx*1.9+vec3(1.,2.3,4.1));gAA=1.-smoothstep(.45,1.7,length(fwidth(q)));vec3 c=floor(q);gR=fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5453);}
`;
export function dustMaterial(col, scale = 230) {
  const m = new THREE.MeshStandardMaterial({ color: col, metalness: .35, roughness: .35 }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvOb=(modelMatrix*vec4(position,1.)).xyz*${scale.toFixed(1)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;' + GLIT).replace('#include <roughnessmap_fragment>', 'glit(vOb);float roughnessFactor=.2+.3*gR.z;diffuseColor.rgb*=.8*mix(1.,.45+1.1*gR.y,gAA);').replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(gR-.5)*1.2*gAA);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=(diffuseColor.rgb+.12)*pow(max(0.,dot(normal,normalize(vViewPosition))),40.)*gAA*.6;');
  }; m.customProgramCacheKey = () => 'dust' + scale; return m;
}
// What the special mixtures look like. fxE: light of its own, fxM: how much less it is a metal, P: a point on the piece, in its own measure
const FXH = /*glsl*/`
vec3 fxE,cD;float fxM;uniform vec3 uF1,uF2,uF3;uniform float uFs;
vec4 cell3(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,h=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z)),o=.5+.30*(vec3(pHash(i+g),pHash(i+g+7.3),pHash(i+g+13.7))*2.-1.);float d=length(g+o-f);if(d<a){b=a;a=d;h=pHash(i+g+3.1);cD=f-g-o;}else if(d<b)b=d;}return vec4(a,b,h,b-a);}
`, FX = ['',
  'float q=P.y*2.1+P.x*.7-P.z*.5+pFbm(P*.75+3.)*6.5,b=fract(q),w=clamp(fwidth(q)*1.5,.02,.5);vec3 m1=mix(uF1,uF2,smoothstep(.36-w,.36+w,b)),m2=mix(m1,uF3,smoothstep(.70-w,.70+w,b));C=mix(m2,uF1,smoothstep(1.-w,1.,b));C*=.86+.22*pNoise(vec3(q*9.,P.x*2.,P.z*2.));R1+=.07*step(.36,b)*step(b,.70);',
  'float t=smoothstep(-.75,.75,(P.y+.35*P.x)*.55+.42*sin(P.z*.8)+.9*(pFbm(P*.8+5.)-.5));C=mix(uF1,uF2,t);C*=.9+.2*pNoise(P*3.);',
  'float t=.5-.5*cos(6.2831*(nv*.95+pFbm(P*.7+2.)*1.15));C=mix(mix(uF1,uF2,smoothstep(.05,.55,t)),uF3,smoothstep(.5,.95,t));C*=.92+.2*pNoise(P*2.2);R1+=.05;',
  'vec4 v=cell3(P*2.7);float e=smoothstep(.05,.16,v.w);C=mix(uF2,uF1*(.80+.34*v.z),e);C*=1.-.22*smoothstep(.0,.5,.5-v.w)*e;R1+=.22*(1.-e);',
  'float n2=pNoise(P*1.3+20.);C=uF1*(.8+.4*n2);float hit=0.;{vec4 v=cell3(P*3.4);float r0=.05+.26*v.z*v.z*smoothstep(.2,.75,n2),w=max(fwidth(v.x),.012);float a=1.-smoothstep(r0-w,r0+w,v.x);C=mix(C,uF3*(.75+.5*v.z),a);hit=a;}{vec4 v=cell3(P*8.+9.);float r0=.32*step(.55,v.z)*(v.z-.35),w=max(fwidth(v.x),.02);float a=1.-smoothstep(r0-w,r0+w,v.x);C=mix(C,uF2,a);hit=max(hit,a);}R1+=.12*(1.-hit);',
  'float n1=1.-abs(2.*pFbm(P*1.15+4.)-1.),n2=1.-abs(2.*pFbm(P*2.3+31.)-1.);float w=clamp(fwidth(n1)*1.4,.004,.05);float a=smoothstep(.972-w,.998,n1),b=smoothstep(.982-w,.999,n2)*smoothstep(.5,.66,pNoise(P*1.4));float g=smoothstep(.80,1.,n1);C=uF1*(.8+.35*pNoise(P*2.));float k=.55+.45*sin(P.x*3.+P.y*2.+nv*5.);fxE+=uF2*(a*.75+b*.4)*k+uF2*g*g*.05;C=mix(C,uF2*.6,clamp(a+b,0.,1.)*.6);',
  'vec3 p2=P*1.5+.55*vec3(pNoise(P*2.),pNoise(P*2.+9.),pNoise(P*2.+17.));float n1=1.-abs(2.*pFbm(p2+4.)-1.),n2=1.-abs(2.*pFbm(p2*2.6+11.)-1.),n3=1.-abs(2.*pNoise(p2*9.)-1.);float a=smoothstep(.92,.975,n1),b=smoothstep(.92,.98,n2)*smoothstep(.6,.92,n1),c=smoothstep(.86,.98,n3)*smoothstep(.76,.96,n1);float s=clamp(a+b*.8+c*.5,0.,1.);C=mix(uF1*(.85+.25*pNoise(P*2.)),uF2,s*.9);R1+=.20*s;',
  'vec4 v=cell3(P*1.7);float r=sin((v.x-v.z)*26.)*smoothstep(.62,.12,v.x);C=mix(uF1,uF2,.5+.5*r)*(.92+.14*v.z);C=mix(C,uF1*1.1,smoothstep(.10,.03,v.x));R1+=.05*(.5+.5*r);',
  'float n=pFbm(P*.9+6.);float q=P.x*.9+P.z*.7+2.6*pFbm(P*.6+3.),b=pow(.5+.5*sin(q*4.4),3.)*smoothstep(.25,.62,n);C=uF1*(.70+.45*n);fxM=.30;R1+=.12;fxE+=uF2*(.05+.15*(1.-nv)*(.5+n)+.85*b)+uF1*.02;',
  'C=uF1*(.84+.28*pNoise(P*1.6));float s=0.;for(int k=0;k<2;k++){float z=k==0?1.25:2.6;vec4 v=cell3(P*z+float(k)*5.);vec3 q=normalize(cD+1e-4);float n=pNoise(q*5.5+v.z*31.),m=pNoise(q*13.+v.z*17.),R=.62*(.55+.45*v.z);float ray=smoothstep(.50,.60,n)*smoothstep(R,R*.35,v.x)+.8*smoothstep(.56,.66,m)*smoothstep(R*.75,R*.2,v.x);s=max(s,clamp(ray+smoothstep(.09,.04,v.x),0.,1.)*(k==0?1.:.75));}C=mix(C,uF2,s*.9);R1+=.22*s;',
  'vec4 v=cell3(P*1.05);float w=clamp(fwidth(v.x)*22.,0.,1.);float s=mix(smoothstep(.22,.78,.5+.5*sin(v.x*23.-1.2)),.5,w)*smoothstep(.92,.42,v.x);C=mix(uF1,uF2,s);C=mix(C,uF3,smoothstep(.12,.06,v.x));C*=.90+.2*pNoise(P*3.);R1+=.08*s;',
  'vec4 v=cell3(P*1.9);float d=v.x+pNoise(P*2.)*.07-.03,w=max(fwidth(d),.012);C=uF1*(.78+.35*pNoise(P*3.));C=mix(C,uF3,1.-smoothstep(.40-w,.40+w,d));C=mix(C,uF2,1.-smoothstep(.30-w,.30+w,d));C=mix(C,uF1*.30,1.-smoothstep(.15-w,.15+w,d));float br=abs(fract(atan(cD.z,cD.x)*5.+.01)-.5);C*=1.-.18*smoothstep(.2,.5,br)*smoothstep(.15,.5,d);R1+=.04;',
  'float t=.5-.5*cos(6.2831*(nv*.95+pFbm(P*.7+2.)*1.15));C=mix(mix(uF1,uF2,smoothstep(.05,.55,t)),uF3,smoothstep(.5,.95,t));C*=.92+.2*pNoise(P*2.2);fxM=.15;fxE+=C*(.025+.05*(1.-nv));C*=1.2;R1+=.01;',
  /* 14: folded metal (folded.js). uF3: how fine it is, how far it was twisted, seed. The layers are flat sheets in the piece; where its surface cuts through them you see lines */
  'vec3 p=P+vec3(uF3.z*3.1,uF3.z*7.7,uF3.z*5.3);float a=uF3.y*P.y*2.3+.6*uF3.y*(pNoise(p*vec3(.4,.5,.4))-.5),ca=cos(a),sa=sin(a),wv=pFbm(vec3(p.x*1.25,p.y*.48,p.z*1.25))*1.25+.22*pNoise(vec3(p.x*3.4,p.y*1.3,p.z*3.4));float tw=smoothstep(.02,.25,uF3.y);float l=mix(P.z*.55+wv,(P.x*ca+P.z*sa)*1.25+wv*.34,tw),q=l*uF3.x,b=abs(fract(q)-.5)*2.,w=clamp(fwidth(q)*2.2,.05,1.),th=.46+.34*(pNoise(p*1.7+9.)-.5);float m=mix(smoothstep(th-w,th+w,b),.52,smoothstep(.45,1.,w)),q2=q*3.+1.7*pNoise(p*2.1+4.),w2=clamp(fwidth(q2)*1.6,.1,1.),m2=mix(smoothstep(.5-w2,.5+w2,abs(fract(q2)-.5)*2.),.5,smoothstep(.5,1.,w2));m=clamp(m*(.80+.20*pHash(vec3(floor(q+.5),1.,2.)))+(m2-.5)*.34,0.,1.);C=mix(uF1,uF2,m);C*=.90+.18*pNoise(vec3(q*3.,P.y*.8,P.x*2.));C+=uF2*.16*(1.-smoothstep(0.,w+.05,abs(b-th-.1)))*(1.-w);R1+=.20*(1.-m)+.03;',
  /* 15: orrin (dunlore.js). A line of light that runs round and round in it, and moves on when you turn it */
  'float r=length(P.xz),a=atan(P.z,P.x)/6.2831,l=r*1.7+P.y*1.5+.45*pNoise(P*1.1),q=l+a,b=abs(fract(q)-.5)*2.,w=clamp(fwidth(l)*2.4,.03,.9);float ln=smoothstep(.86-w,.90+w,b),g=smoothstep(.35,1.,b);C=mix(mix(uF1,uF3,smoothstep(.55,0.,b)*.55),uF1*1.12,g);C*=.92+.16*pNoise(P*2.6);float k=.5+.5*sin(6.2831*(a+nv*1.5)+r*2.4);fxE+=uF2*(ln*(.05+.62*k*k*k)*(1.-.5*w)+g*g*.045);R1+=.03*(1.-g);'];
// Peacock metal takes a colour from the flame, and which one depends on how long you hold it there.
export const PTINT = [{ n: 'Gold', t: .16, c: [.98, .72, .26], f: 'yellow' }, { n: 'Rose', t: .34, c: [.90, .40, .38], f: 'rose' }, { n: 'Violet', t: .52, c: [.44, .18, .72], f: 'night' }, { n: 'Blue', t: .70, c: [.10, .27, .86], f: 'moon' }, { n: 'Green', t: .87, c: [.12, .64, .44], f: 'white' }];
const PRAW = [.44, .31, .64], PROW = [[0, PRAW], ...PTINT.map(q => [q.t, q.c]), [1, [.34, .34, .35]]];
export const canTint = al => !al.bl && (al.f?.pk || 0) >= .5;
export const tintOf = t => PTINT.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
const tintCol = t => { t = clamp(t); let i = 1; while (i < PROW.length - 1 && PROW[i][0] < t) i++; const a = PROW[i - 1], b = PROW[i], k = clamp((t - a[0]) / (b[0] - a[0])); return a[1].map((v, j) => lerp(v, b[1][j], k)); };
export const tinted = (al, t = 0) => { if (!canTint(al)) return al; const w = clamp(t / .16), F = [-.055, 0, .055].map(d => tintCol(t + d)), R = [[.30, .20, .54], PRAW, [.62, .38, .42]]; return { ...al, key: t ? al.key + '~' + Math.round(t * 40) : al.key, fx: 13, F: F.map((c, i) => c.map((v, j) => lerp(R[i][j], v, w))), c: t ? tintCol(t) : al.c }; };

// Metal that was folded: the two sorts next to each other, the darker one etched darker still. tone: what the arms do to a colour (arms.js). ps: see folded.js. e: how far it has been etched
const lumOf = c => c[0] * .3 + c[1] * .55 + c[2] * .15;
export function folded(al, ps, tone, e = 1, fs = 1) {
  if (!ps) return al; const f = tone || (q => q), A = f(alloy(ps.a)).c, B = f(alloy(ps.b)).c, [D, L] = lumOf(A) < lumOf(B) ? [A, B] : [B, A], ld = lumOf(D) || .01, ll = lumOf(L) || .01, want = .50 - .22 * clamp(ps.q ?? .8), k = Math.min(1, want * ll / ld), up = Math.min(1.12, .96 / Math.max(...L));
  const dark = D.map((v, i) => lerp(lerp(v, L[i], .5) * .92, v * k, e)), light = L.map((v, i) => lerp(lerp(v, D[i], .5) * .96, v * up, e));
  return { ...al, key: `${al.key}^${ps.n}.${Math.round((ps.w || 0) * 20)}.${ps.s}.${Math.round((ps.q ?? .8) * 10)}.${alloy(ps.a).key}`, fs, fx: 14, F: [dark, light, [[6.5, 10, 15, 22][clamp(ps.n, 2, 5) - 2], ps.w || 0, (ps.s || 0) % 97]] };
}

export function workMaterial(al, o = {}) {
  if (!al.fx) al = tinted(al);
  const fx = al.fx || (al.bl ? BLENDS[al.bl].fx : 0), F = al.F || (fx ? BLENDS[al.bl].F : null);
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, color: new THREE.Color(...al.c), envMapIntensity: o.env || 1, side: o.side || THREE.FrontSide });
  const u = m.userData.u = { uLump: { value: o.lump ?? .05 }, uLs: { value: o.ls ?? 2.2 }, uPat: { value: o.pat || 0 }, uPd: { value: o.pd ?? .035 }, uHot: { value: 0 }, uDone: { value: o.done ? 1 : 0 }, uFil: { value: o.fil ?? 1 }, uPol: { value: o.pol ?? 1 }, uIn: { value: o.inl ? 1 : 0 }, uInC: { value: new THREE.Color(o.inl || 0xffffff) } }; // uIn: the last work channel holds crushed stone, not heat
  m.userData.fold = fx === 14 ? 1 : 0; if (fx) u.uFs = { value: o.fs || al.fs || 1 }; if (fx) for (let i = 0; i < 3; i++) u['uF' + (i + 1)] = { value: new THREE.Color(...(F[i] || F[0])) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 work;varying vec4 vWk;varying vec3 vOb;varying vec2 vPu;uniform float uLump,uLs,uDone,uFil,uPol,uIn;' + GLSL_NOISE)
      .replace('#include <begin_vertex>', `vec3 transformed=vec3(position);vWk=uDone>.5?vec4(uFil,work.y,uPol,uIn):work;vOb=position;vPu=uv;transformed+=normal*(pFbm(position*uLs)-.42)*uLump*(1.-vWk.x);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vWk;varying vec3 vOb;varying vec2 vPu;uniform float uLump,uLs,uPd,uHot,uIn;uniform vec3 uInC;uniform int uPat;float gE,gI;' + GLSL_NOISE + PATTERN_GLSL + GLIT + (fx ? FXH : '') + `
     float wH(vec3 p,vec2 q){float raw=1.-vWk.x;float h=raw*uLump*(pFbm(p*uLs*3.)*.5+pFbm(p*uLs*9.)*.22);float sc=vWk.x*(1.-vWk.z);h+=sc*uLump*.045*pNoise(vec3(p.x*9.+p.y*70.,p.y*9.+p.z*70.,p.z*9.+p.x*40.));if(uPat>0)h-=uPd*vWk.y*pat(q,uPat)*(1.-.9*vWk.w*uIn);return h;}`)
      .replace('#include <roughnessmap_fragment>', `gE=uPat>0?pat(vPu,uPat)*vWk.y:0.;gI=0.;if(uIn>.5){glit(vOb*19.);gI=vWk.w*(uPat>0?smoothstep(.22,.55,gE):mix(.3,step(gR.x,.36),gAA));gE*=1.-gI;}float raw=1.-vWk.x;float nz=pFbm(vOb*uLs*2.5);
       float roughnessFactor=mix(mix(.4,.62,raw)+(nz-.4)*.25*raw,.075,vWk.z);roughnessFactor=mix(roughnessFactor,.5,gE*.8);
       ${fx ? `fxE=vec3(0.);fxM=0.;{vec3 P=vOb*uFs,C=diffuseColor.rgb;float R1=0.,nv=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));${FX[fx]}diffuseColor.rgb=C;roughnessFactor+=R1*(1.-raw);}` : ''}
       vec3 ox=mix(vec3(.16,.13,.12),vec3(.36,.24,.18),nz);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*ox*1.5,raw*(.55+.45*smoothstep(.3,.6,nz)));diffuseColor.rgb*=mix(1.,.3,gE*.85);if(uIn>.5){diffuseColor.rgb=mix(diffuseColor.rgb,uInC*mix(1.,.45+1.1*gR.y,gAA),gI);roughnessFactor=mix(roughnessFactor,.16+.3*gR.z,gI);}`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=metalness*(1.-gI*.6)${fx ? '*(1.-fxM)' : ''};`)
      .replace('#include <normal_fragment_maps>', `{vec3 sp=-vViewPosition,sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1)*faceDirection;float h0=wH(vOb,vPu),hx=wH(vOb+dFdx(vOb),vPu+dFdx(vPu))-h0,hy=wH(vOb+dFdy(vOb),vPu+dFdy(vPu))-h0;vec3 g=sign(de)*(hx*r1+hy*r2);normal=normalize(abs(de)*normal-g);if(gI>0.)normal=normalize(normal+(gR-.5)*1.1*gI*gAA);}`)
      .replace('#include <emissivemap_fragment>', (fx ? 'totalEmissiveRadiance+=fxE*(1.-.85*raw)*(1.-.7*gE);' : '') + 'totalEmissiveRadiance+=pBlack(max(uIn>.5?0.:vWk.w,uHot)*1300.)*(.6+.4*raw);if(gI>0.)totalEmissiveRadiance+=(uInC+.1)*pow(max(0.,dot(normal,normalize(vViewPosition))),36.)*gI*gAA*1.1;');
  };
  m.customProgramCacheKey = () => 'work' + (fx || ''); return m;
}
export function addWork(geo, v = [0, 0, 0, 0]) { const n = geo.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(v, i * 4); geo.setAttribute('work', new THREE.BufferAttribute(a, 4)); if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return geo; }
// plain polished metal for finished pieces and props
export function shine(al, rough = .1, env = 1) { return new THREE.MeshStandardMaterial({ metalness: 1, roughness: rough, color: new THREE.Color(...al.c), envMapIntensity: env }); }

// ---------- molten metal ----------
export class Molten {
  // o: nx,nz grid, sx,sz half extents, inside(x,z), floor(x,z), al alloy
  constructor(o) {
    Object.assign(this, { tilt: 0, sink: 0 }, o); const { nx, nz } = this, N = this.N = nx * nz;
    this.dx = 2 * this.sx / (nx - 1); this.dz = 2 * this.sz / (nz - 1);
    for (const k of ['h', 'fl', 'T', 'mob', 'eta', 've', 'dr', 'edge', 'tmp']) this[k] = new Float32Array(N);
    this.in = new Uint8Array(N); this.T.fill(20);
    const pos = this.pos = new Float32Array(N * 3), idx = []; this.nor = new Float32Array(N * 3); this.mf = new Float32Array(N * 4);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const n = j * nx + i, x = -this.sx + i * this.dx, z = -this.sz + j * this.dz; pos[n * 3] = x; pos[n * 3 + 2] = z; this.in[n] = this.inside(x, z) ? 1 : 0; this.fl[n] = this.floor(x, z);
      }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const n = j * nx + i, I = this.in; if (I[n] && I[n + 1] && I[n + nx] && I[n + nx + 1]) idx.push(n, n + nx, n + 1, n + 1, n + nx, n + nx + 1); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const n = j * nx + i; if (!this.in[n]) continue; let d = 9; for (let r = 1; r < 9 && d === 9; r++) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const q = (j + b) * nx + i + a; if (i + a < 0 || i + a >= nx || j + b < 0 || j + b >= nz || !this.in[q]) d = r; } this.edge[n] = Math.exp(-(d - 1) / 2.6); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('mf', new THREE.BufferAttribute(this.mf, 4)); g.setIndex(idx);
    const m = this.mat = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .3, color: new THREE.Color(...this.al.c), side: THREE.DoubleSide }); const u = this.u = { uT: { value: 0 }, uMp: { value: this.al.mp }, uFl: { value: 1 } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mf;varying vec4 vM;varying vec3 vOb;').replace('#include <begin_vertex>', 'vec3 transformed=position;vM=mf;vOb=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vM;varying vec3 vOb;uniform float uT,uMp,uFl;' + GLSL_NOISE)
        .replace('#include <roughnessmap_fragment>', `if(vM.w<.012)discard;float liq=1.-vM.y,cr=vM.z*(.55+.9*pNoise(vec3(vOb.xz*7.+uT*.12*liq,uT*.1)));cr=smoothstep(.35,.62,cr);
          float n1=pFbm(vOb*vec3(5.,5.,5.));float roughnessFactor=mix(.05,.34+.3*n1,vM.y);roughnessFactor=mix(roughnessFactor,.85,cr);
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.62+.5*n1),vM.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.06,.055)*(.5+n1),cr);`)
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=1.-cr*.85;')
        .replace('#include <normal_fragment_maps>', `{vec3 q=vOb;float a=mix(.05,.55,vM.y)+cr*.9;float fr=mix(3.2,15.,max(vM.y,cr));vec3 f=vec3(q.xz*fr,uT*1.1*liq);float e=.08;float b=pFbm(f);vec3 gr=vec3(pFbm(f+vec3(e,0,0))-b,0.,pFbm(f+vec3(0,e,0))-b)/e;normal=normalize(normal-(viewMatrix*vec4(gr*a,0.)).xyz);}`)
        .replace('#include <emissivemap_fragment>', `float vv=pFbm(vec3(vOb.xz*2.6+uT*.05,uT*.35));float gl=vM.x*(1.+.05*(vv-.45)*liq);totalEmissiveRadiance+=pBlack(gl)*mix(.42,.62,vM.y)*(1.-cr*.7)*mix(vec3(1.),diffuseColor.rgb+.25,.5);`);
    }; m.customProgramCacheKey = () => 'molten';
    this.mesh = new THREE.Mesh(g, m); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.sync(0);
  }
  // drop raw lumps in. total: volume in cell-height units (mean depth over the area)
  addNuggets(count, r0, seed) { const r = RNG(seed); let tries = 0, c = 0; while (c < count && tries++ < 400) { const a = r() * TAU, q = Math.sqrt(r()) * .82, x = Math.cos(a) * q * this.sx, z = Math.sin(a) * q * this.sz; this.addLump(x, z, r0 * r.range(.6, 1.15), r() * 99); c++; } this.V = this.volume(); }
  addLump(x, z, R, sd) {
    const { nx, nz } = this; const ex = .7 + noise3(sd, 1, 2) * .35, an = sd * 7, ca = Math.cos(an), sa = Math.sin(an); let base = 0; const i0 = Math.round((x + this.sx) / this.dx), j0 = Math.round((z + this.sz) / this.dz), c = j0 * nx + i0; if (this.in[c]) base = this.h[c] * .72;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const n = j * nx + i; if (!this.in[n]) continue; let px = this.pos[n * 3] - x, pz = this.pos[n * 3 + 2] - z; const qx = (px * ca + pz * sa) / ex, qz = -px * sa + pz * ca; const nn = 1 + fbm3(px * 3 + sd, pz * 3, sd, 3) * .7; const d2 = (qx * qx + qz * qz) / (R * R * nn * nn); if (d2 < 1) { const top = base + Math.sqrt(1 - d2) * R * 1.25 * (1 + fbm3(px * 7, sd, pz * 7, 3) * .35) + this.fl[c] - this.fl[n]; if (top > this.h[n]) { this.h[n] = top; this.T[n] = 20 + sd; } } }
  }
  // how high the liquid stands, seen from the floor of the vessel
  get top() { let s = 0, c = 0; for (let n = 0; n < this.N; n++) if (this.in[n] && this.h[n] > .02 && this.mob[n] > .3) { s += this.fl[n] + this.h[n]; c++; } return c ? s / c : 0; }
  volume() { let v = 0; for (let n = 0; n < this.N; n++) if (this.in[n]) v += this.h[n]; return v; }
  pour(x, z, vol, T, rad = .16) { // add liquid at a point
    let W = 0; const L = [], { nx, nz } = this, i0 = Math.max(0, Math.floor((x - rad * 2 + this.sx) / this.dx)), i1 = Math.min(nx - 1, Math.ceil((x + rad * 2 + this.sx) / this.dx)), j0 = Math.max(0, Math.floor((z - rad * 2 + this.sz) / this.dz)), j1 = Math.min(nz - 1, Math.ceil((z + rad * 2 + this.sz) / this.dz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const n = j * nx + i; if (!this.in[n]) continue; const a = (this.pos[n * 3] - x) / rad, b = (this.pos[n * 3 + 2] - z) / rad, w = Math.exp(-a * a - b * b); W += w; L.push(n, w); }
    if (!W) return false; for (let k = 0; k < L.length; k += 2) { const n = L[k], q = vol * L[k + 1] / W; this.T[n] = (this.T[n] * this.h[n] + T * q) / (this.h[n] + q || 1); this.h[n] += q; this.ve[n] -= L[k + 1] * .5; } this.V = (this.V || 0) + vol; return true;
  }
  links() { // neighbour table (mirrors at the wall) and wet-cell pairs, built once
    const { nx, nz, N, in: IN } = this, C = []; for (let n = 0; n < N; n++) if (IN[n]) C.push(n); this.cells = new Int32Array(C); const nb = this.nb = new Int32Array(N * 4), H = [], V = [];
    for (const n of C) { const i = n % nx, j = (n / nx) | 0, q = [i ? n - 1 : -1, i < nx - 1 ? n + 1 : -1, j ? n - nx : -1, j < nz - 1 ? n + nx : -1]; for (let k = 0; k < 4; k++) nb[n * 4 + k] = q[k] >= 0 && IN[q[k]] ? q[k] : n; if (q[1] >= 0 && IN[q[1]]) H.push(n, q[1]); if (q[3] >= 0 && IN[q[3]]) V.push(n, q[3]); } this.ph = new Int32Array(H); this.pv = new Int32Array(V); this.lv = new Float32Array(N);
  }
  // env: {wall: wall temperature, k: wall conduction, rad: surface loss, fire: direct heat}
  update(dt, env) {
    if (!this.cells) this.links(); const { h, fl, T, mob, eta, ve, edge, tmp, cells, nb, lv, pos } = this, mp = this.al.mp, NC = cells.length; dt = Math.min(dt, .04); this.u.uT.value += dt;
    let any = 0, sT = 0, sL = 0; const wall = env.wall, wk = env.k, rad = env.rad || 0, fire = env.fire || 0;
    for (let c = 0; c < NC; c++) {
      const n = cells[c]; if (h[n] < .003) { tmp[n] = 0; continue; } let l = 0, k = 0; const q0 = nb[n * 4], q1 = nb[n * 4 + 1], q2 = nb[n * 4 + 2], q3 = nb[n * 4 + 3]; if (h[q0] > .003) { l += T[q0]; k++; } if (h[q1] > .003) { l += T[q1]; k++; } if (h[q2] > .003) { l += T[q2]; k++; } if (h[q3] > .003) { l += T[q3]; k++; }
      const cond = k ? (l / k - T[n]) * 9 : 0, con = wk * (.22 + 1.6 * edge[n]) / (.35 + h[n] * 1.6); let d = (wall - T[n]) * con + cond - (T[n] - 30) * rad + fire; const near = Math.abs(T[n] - mp); if (near < 22) d *= .3 + .7 * near / 22; d *= dt; tmp[n] = d < -120 ? -120 : d > 120 ? 120 : d;
    }
    const sl = Math.tan(this.tilt);
    for (let c = 0; c < NC; c++) { const n = cells[c]; if (h[n] < .003) { mob[n] = 0; } else { T[n] += tmp[n]; let x = (T[n] - mp + 6) / 30; x = x < 0 ? 0 : x > 1 ? 1 : x; mob[n] = x * x * (3 - 2 * x); any += h[n]; sT += T[n] * h[n]; sL += mob[n] * h[n]; } lv[n] = fl[n] + h[n] - pos[n * 3] * sl; }
    this.temp = any ? sT / any : 20; this.liquid = any ? sL / any : 0;
    if (this.liquid > .002) {
      for (let it = 0, IT = env.iters || 6; it < IT; it++) {
        const P = it & 1 ? this.ph : this.pv; for (let k = 0; k < P.length; k += 2) {
          const a = P[k], b = P[k + 1], D = lv[a] - lv[b]; let s, t, e; if (D > 0) { s = a; t = b; e = D; } else { s = b; t = a; e = -D; } const m = mob[s]; if (m < .01 || h[s] < .001 || e < 1e-6) continue;
          let q = e * .3 * m * (h[t] > .01 && mob[t] < .2 ? .35 : 1); const lim = h[s] * .3; if (q > lim) q = lim; T[t] = (T[t] * h[t] + T[s] * q) / (h[t] + q); h[s] -= q; h[t] += q; lv[s] -= q; lv[t] += q; if (mob[t] < m && h[t] < q * 4) mob[t] = m;
        }
      }
      let A = 0, S = 0, V = 0; for (let c = 0; c < NC; c++) { const n = cells[c]; V += h[n]; if (h[n] > .02 && mob[n] > .3) { A += mob[n]; S += mob[n] * lv[n]; } }
      if (A > 4) { const L = S / A, k = Math.min(1, dt * (env.level || 5)) * this.liquid; let V2 = 0; for (let c = 0; c < NC; c++) { const n = cells[c]; if (h[n] > .02 && mob[n] > .3) h[n] = Math.max(0, h[n] + (L - lv[n]) * mob[n] * k); V2 += h[n]; } const f = (V - V2) / A; for (let c = 0; c < NC; c++) { const n = cells[c]; if (h[n] > .02 && mob[n] > .3) h[n] = Math.max(0, h[n] + f * mob[n]); } }
      if (this.sink) { const sol = 1 - this.liquid; if (sol > .03 && sol < .97) for (let c = 0; c < NC; c++) { const n = cells[c]; if (mob[n] > .5) h[n] -= this.sink * dt * h[n]; } }
    }
    for (let c = 0; c < NC; c++) { const n = cells[c]; ve[n] += ((eta[nb[n * 4]] + eta[nb[n * 4 + 1]] + eta[nb[n * 4 + 2]] + eta[nb[n * 4 + 3]]) * .25 - eta[n]) * 260 * dt - ve[n] * 3.2 * dt - eta[n] * 14 * dt; }
    for (let c = 0; c < NC; c++) { const n = cells[c]; ve[n] *= mob[n]; let e = eta[n] + ve[n] * dt; e = e < -.05 ? -.05 : e > .05 ? .05 : e; eta[n] = e * (.2 + .8 * mob[n]); }
    this.sync();
  }
  stir(x, z, f) { const { nx, nz } = this; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const n = j * nx + i, a = this.pos[n * 3] - x, b = this.pos[n * 3 + 2] - z, d = a * a + b * b; if (d < .12) this.ve[n] -= f * (1 - d / .12); } }
  skim(x, z, r) { let got = 0; for (let n = 0; n < this.N; n++) { if (!this.in[n] || this.dr[n] <= 0) continue; const a = this.pos[n * 3] - x, b = this.pos[n * 3 + 2] - z, d = Math.hypot(a, b) / r; if (d < 1) { const q = Math.min(this.dr[n], (1 - d) * .16); this.dr[n] -= q; got += q; } } return got; }
  dross() { let s = 0, c = 0; for (let n = 0; n < this.N; n++) if (this.in[n] && this.h[n] > .02) { s += this.dr[n]; c++; } return c ? s / c : 0; }
  spreadDross(rate, dt, amt) { for (let n = 0; n < this.N; n++) if (this.in[n] && this.mob[n] > .5) { const t = amt * clamp(.5 + 1.6 * fbm3(this.pos[n * 3] * 1.3 + 4, this.u.uT.value * .05, this.pos[n * 3 + 2] * 1.3, 3)) * 1.7; if (this.dr[n] < t) this.dr[n] = Math.min(t, this.dr[n] + rate * dt); } }
  sync() {
    if (!this.cells) this.links(); const { h, fl, eta, T, mob, dr, pos, nor, mf, cells, nb } = this, ix = .5 / this.dx, iz = .5 / this.dz;
    for (let c = 0; c < cells.length; c++) { const n = cells[c], k = n * 4; pos[n * 3 + 1] = fl[n] + h[n] + eta[n]; mf[k] = T[n]; mf[k + 1] = 1 - mob[n]; mf[k + 2] = dr[n]; mf[k + 3] = h[n]; }
    // Where liquid meets a sloping wall its surface runs on, flat, a few cells into the wall (run), which hides the edge. Otherwise the edge climbs the wall in steps.
    const sh = this.sh ||= new Uint8Array(this.N), sl = Math.tan(this.tilt); sh.fill(0);
    for (let r = 1; r <= (this.run || 2); r++) for (let c = 0; c < cells.length; c++) {
      const n = cells[c]; if (h[n] >= .02 || sh[n]) continue; let b = -1, y = -9; for (let k = 0; k < 4; k++) { const q = nb[n * 4 + k]; if (q === n || (r === 1 ? h[q] < .02 || mob[q] < .5 : sh[q] !== r - 1)) continue; const v = pos[q * 3 + 1] + (pos[n * 3] - pos[q * 3]) * sl; if (v > y) { y = v; b = q; } }
      if (b < 0 || fl[n] < y - .004) continue; sh[n] = r; pos[n * 3 + 1] = y; const k = n * 4, j = b * 4; mf[k] = mf[j]; mf[k + 1] = mf[j + 1]; mf[k + 2] = mf[j + 2]; mf[k + 3] = .05;
    }
    for (let c = 0; c < cells.length; c++) { const n = cells[c], k = n * 4, x = -(pos[nb[k + 1] * 3 + 1] - pos[nb[k] * 3 + 1]) * ix, z = -(pos[nb[k + 3] * 3 + 1] - pos[nb[k + 2] * 3 + 1]) * iz, l = 1 / Math.sqrt(x * x + 1 + z * z); nor[n * 3] = x * l; nor[n * 3 + 1] = l; nor[n * 3 + 2] = z * l; }
    const g = this.geo.attributes; g.position.needsUpdate = g.normal.needsUpdate = g.mf.needsUpdate = true;
  }  dispose() { this.geo.dispose(); this.mat.dispose(); }
}

// ---------- pouring ----------
// One material for the metal in the tilted crucible and the stream that leaves it, so there is no seam where they meet.
const heatOf = (m, T) => { const f = clamp((T - 480) / 900, 0, 1.5); m.emissive.setRGB(Math.min(1, f * 2), .42 * smooth(.22, 1, f), .12 * smooth(.55, 1.4, f)); m.emissiveIntensity = (f * f * 2.2 + f * .25) * 1.75; };
const flowMat = (al, clip) => {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .06, color: new THREE.Color(...al.c), emissive: 0xffffff, side: THREE.DoubleSide }); const u = m.userData.u = { uT: { value: 0 }, uInv: { value: new THREE.Matrix4() } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT;uniform mat4 uInv;' + GLSL_NOISE + `
      float wall(float y){return y<.2?.5*smoothstep(.15,.2,y):y<.45?mix(.5,.98,(y-.2)/.25):y<1.1?mix(.98,1.2,(y-.45)/.65):y<1.62?mix(1.2,1.23,(y-1.1)/.52):mix(1.23,1.33,(y-1.62)/.09);}`)
      .replace('#include <clipping_planes_fragment>', clip ? `{vec3 c=(uInv*vec4(vW,1.)).xyz;float k=c.x>0.?exp(-pow(atan(c.z,c.x),2.)*14.):0.;float y=c.y+k*.1;k*=smoothstep(1.1,1.7,y);if(y>1.74||y<.15||length(c.xz)-k*.24>wall(y)+.03)discard;}` : '')
      .replace('#include <normal_fragment_maps>', `{vec3 f=vec3(vW.x*3.2-uT*${clip ? '.5' : '1.6'},vW.z*4.,uT*.9+vW.y*${clip ? '0.' : '2.'});float e=.08,b=pFbm(f);vec3 g=vec3(pFbm(f+vec3(e,0,0))-b,0.,pFbm(f+vec3(0,e,0))-b)/e;normal=normalize(normal-(viewMatrix*vec4(g*.06,0.)).xyz);}`);
  }; m.customProgramCacheKey = () => 'flow' + clip; return m;
};
// The body of liquid in a tilted crucible. Its level is found from the real volume, so it stays flat and climbs to the lip as the crucible tips.
const WALL = [[.16, 0], [.2, .5], [.45, .98], [1.1, 1.2], [1.62, 1.23], [1.71, 1.33]], LIP = [[1.47, 1.52], [1.54, 1.61], [1.64, 1.6]];
export class Pool {
  constructor(al, V, lip) { // V: volume in crucible units. lip: the fixed point of the spout, in world space
    this.V0 = this.V = V; this.lip = lip; this.p = []; const d = .08, R = y => { for (let i = 1; i < WALL.length; i++) if (y <= WALL[i][0]) { const a = WALL[i - 1], b = WALL[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return 0; };
    for (let x = -1.32; x < 1.6; x += d) for (let y = .16 + d / 2; y < 1.71; y += d) for (let z = -1.32; z < 1.33; z += d) { const k = x > 0 ? Math.exp(-(Math.atan2(z, x) ** 2) * 14) : 0, Y = y + k * .1; if (Y < 1.71 && Math.hypot(x, z) - k * .24 * smooth(1.1, 1.7, Y) < R(Y)) this.p.push(x, y); } this.dv = d ** 3; this.b = new Float32Array(400);
    const g = new THREE.PlaneGeometry(2, 2, 110, 64); g.rotateX(-Math.PI / 2); { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) - .3, v = q.getZ(i); q.setX(i, 1.3 + Math.sign(u) * (u < 0 ? 3.5 : .9) * Math.pow(Math.abs(u) / (u < 0 ? 1.3 : .7), 1.6)); q.setZ(i, Math.sign(v) * 1.6 * Math.pow(Math.abs(v), 1.7)); } } this.base = g.attributes.position.array.slice(); this.mesh = new THREE.Mesh(g, this.mat = flowMat(al, true)); this.mesh.frustumCulled = false; this.level = null;
  }
  crest(a) { const c = Math.cos(a), s = Math.sin(a); return this.lip.y + Math.max(...LIP.map(([x, y]) => (y - 1.6) * c - (x - 1.55) * s)); }
  settle(a) { // height the liquid stands at when the crucible is tipped by a
    const c = Math.cos(a), s = Math.sin(a), b = this.b.fill(0), P = this.p, y0 = this.lip.y - 3.4, k = 100; for (let i = 0; i < P.length; i += 2) { const h = this.lip.y + (P[i + 1] - 1.6) * c - (P[i] - 1.55) * s; const q = (h - y0) * k | 0; if (q >= 0 && q < 400) b[q]++; } let v = this.V / this.dv; for (let i = 0; i < 400; i++) { if (b[i] >= v) return y0 + (i + (b[i] ? v / b[i] : 0)) / k; v -= b[i]; } return y0 + 4;
  }
  update(dt, a, cru, T, t) {
    const L = this.settle(a); this.level = this.level === null ? L : this.level + (L - this.level) * (1 - Math.exp(-dt * 14)); const crest = this.crest(a), head = this.level - crest, out = head > 0 ? Math.min(13 * Math.pow(head, 1.5), 1.2) * this.V0 * dt : 0, v = Math.min(this.V, out); this.V -= v; this.head = Math.max(0, head); this.top = crest + this.head * .62;
    const g = this.mesh.geometry, p = g.attributes.position.array, B = this.base, cx = this.lip.x - 1.3; this.mesh.position.set(cx, this.level, 0); for (let i = 0; i < p.length; i += 3) { const x = B[i] + cx - this.lip.x, z = B[i + 2], q = Math.exp(-(Math.max(0, -x - .02) ** 2) * 9 - z * z * 7); const w = (this.w || .03) * .8 + Math.max(0, -x) * 1.7, dip = smooth(-.26, -.1, x) * smooth(0, .11, Math.abs(z) - w) * .24 + smooth(-.01, .12, x) * .3; /* narrows into the stream, and sinks into the rim on either side of it */ p[i + 1] = -(this.level - this.top) * q * (this.head > 0 ? 1 : 0) - dip + .006 * noise3(B[i] * 2.4, z * 2.4, t * 1.6); } g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    cru.updateMatrixWorld(); this.mat.userData.u.uInv.value.copy(cru.matrixWorld).invert(); this.mat.userData.u.uT.value = t; heatOf(this.mat, T); return v;
  }
  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); }
}
// The stream: a flat tongue that starts under the surface, slides over the lip, then narrows and falls.
export class Stream {
  constructor(al) {
    this.a = 12; this.n = 38; this.r = 16; const g = this.geo = new THREE.BufferGeometry(), N = this.n * this.r; this.p = new Float32Array(N * 3); this.nn = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nn, 3)); const ix = [];
    for (let i = 0; i < this.n - 1; i++) for (let j = 0; j < this.r; j++) { const a = i * this.r + j, b = i * this.r + (j + 1) % this.r; ix.push(a, a + this.r, b, b, a + this.r, b + this.r); } g.setIndex(ix); this.mat = flowMat(al, false); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.q = [...Array(this.n)].map(() => [0, 0, 0, 0]);
  }
  // pool: the liquid it leaves. vx: speed over the lip. rad: thickness of the falling part
  update(pool, vx, yEnd, rad, T, t) {
    this.mesh.visible = rad > .004; if (!this.mesh.visible) return null; const { a, n, r, q } = this, g = 26, lx = pool.lip.x, hd = Math.max(.012, pool.head * .5), W0 = pool.w = clamp(rad * 1.5, .03, .3); // q: x, y, half width, half thickness
    for (let i = 0; i < a; i++) { const s = i / (a - 1), e = s * s * (3 - 2 * s), H = lerp(.012, hd, e); q[i][0] = lx - .5 * (1 - s) + .03 * s; q[i][1] = lerp(pool.level + .004, pool.top + .008, e) - H; q[i][2] = lerp(.02, W0, Math.sqrt(s)); q[i][3] = H; }
    const y0 = q[a - 1][1], x0 = q[a - 1][0], tf = Math.sqrt(2 * Math.max(.05, y0 - yEnd) / g); for (let i = a; i < n; i++) { const s = (i - a + 1) / (n - a), tt = s * tf, vy = g * tt, R = rad * Math.pow(1.4 / (1.4 + vy * .35), .5) * (1 + .15 * noise3(i * .45 - t * 15, 3, 1) * smooth(0, .3, s)), k = smooth(0, .45, s); q[i][0] = x0 + vx * tt; q[i][1] = y0 - .5 * g * tt * tt; q[i][2] = lerp(W0, R, k); q[i][3] = lerp(hd, R, smooth(0, .3, s)); }
    for (let i = 0; i < n; i++) { const A = q[Math.max(0, i - 1)], B = q[Math.min(n - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, [x, y, w, h] = q[i]; for (let j = 0; j < r; j++) { const an = j / r * TAU, c = Math.cos(an), s = Math.sin(an), k = (i * r + j) * 3; this.p[k] = x + nx * c * h; this.p[k + 1] = y + ny * c * h; this.p[k + 2] = s * w; const m = Math.hypot(c / h, s / w); this.nn[k] = nx * c / h / m; this.nn[k + 1] = ny * c / h / m; this.nn[k + 2] = s / w / m; } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; this.mat.userData.u.uT.value = t; heatOf(this.mat, T); return { x: q[n - 1][0], y: q[n - 1][1], z: 0 };
  }
}