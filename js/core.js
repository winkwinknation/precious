// Renderer, post-processing, input, math helpers and the first-person walker.
import * as THREE from 'three';
export { THREE };

// ---------- math ----------
export const PI = Math.PI, TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
export function RNG(seed) {
  let s = (seed | 0) || 1;
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f(); f.int = (a, b) => Math.floor(f.range(a, b + 1));
  return f;
}
const P = new Uint8Array(512); { const r = RNG(77); const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
// value noise, -1..1
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  x -= X; y -= Y; z -= Z;
  const a = X & 255, b = Y & 255, c = Z & 255, u = fade(x), v = fade(y), w = fade(z);
  const A = P[a] + b, B = P[a + 1] + b, AA = P[A & 511] + c, AB = P[(A + 1) & 511] + c, BA = P[B & 511] + c, BB = P[(B + 1) & 511] + c;
  const g = i => P[i & 511] / 127.5 - 1;
  return lerp(lerp(lerp(g(AA), g(BA), u), lerp(g(AB), g(BB), u), v), lerp(lerp(g(AA + 1), g(BA + 1), u), lerp(g(AB + 1), g(BB + 1), u), v), w);
}
export function fbm3(x, y, z, o = 4) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise3(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 4.7; z = z * 2.03 + 7.9; a *= .5; } return s; }

export const GLSL_NOISE = /*glsl*/`
float pHash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pHash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float pNoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f); // pHash at the eight corners, four at a time: written out one by one, it takes the driver seconds to build
 vec4 h=17.*fract(vec4(i.x,i.x+1.,i.y,i.y+1.)*.3183099+vec4(.1,.1,.17,.17));vec2 z=17.*fract(vec2(i.z,i.z+1.)*.3183099+.13);
 vec4 X=h.xyxy,Y=h.zzww,P=X*Y,S=X+Y,a=mix(fract(P*z.x*(S+z.x)),fract(P*z.y*(S+z.y)),f.z);a.xy=mix(a.xy,a.zw,f.y);return mix(a.x,a.y,f.x);}
float pFbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*pNoise(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 pBlack(float T){ // black-body style glow, T in Celsius
 float t=clamp((T-480.)/900.,0.,1.6);
 vec3 c=vec3(1.,0.,0.)*smoothstep(0.,.35,t)+vec3(0.,.42,0.)*smoothstep(.22,1.,t)+vec3(0.,0.,.16)*smoothstep(.55,1.4,t);
 return c*(t*t*2.2+t*.25)*1.9;}
`;

// Bump detail on a wall that faces away from the sun must not catch sunlight: it shows up as rows of white dots.
// And what no light reaches is not worked out at all: a lamp that is off, too far away, or behind the wall.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); { float face = smoothstep( 0., .14, dot( nonPerturbedNormal, directLight.direction ) ); directLight.color *= face; directLight.visible = face > 0.; }').replaceAll('RE_Direct( directLight, geometryPosition', 'if ( directLight.visible ) RE_Direct( directLight, geometryPosition');
// Lamps without shadows go through one loop. Written out one after another, as Three.js does it, every surface takes half as long again to get ready.
for (const [N, v] of [['POINT', 'point'], ['SPOT', 'spot']]) { const V = v[0].toUpperCase() + v.slice(1), s = THREE.ShaderChunk.lights_fragment_begin, a = s.indexOf(`i < NUM_${N}_LIGHTS; i ++`), E = '#pragma unroll_loop_end', e = s.indexOf(E, a) + E.length; if (a > 0) THREE.ShaderChunk.lights_fragment_begin = s.slice(0, a) + s.slice(a, e).replace(`NUM_${N}_LIGHTS`, `NUM_${N}_LIGHT_SHADOWS`) + `\n\tfor ( int k = NUM_${N}_LIGHT_SHADOWS; k < NUM_${N}_LIGHTS; k ++ ) { ${v}Light = ${v}Lights[ k ]; get${V}LightInfo( ${v}Light, geometryPosition, directLight ); if ( directLight.visible ) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); }` + s.slice(e); }

export const uTime = { value: 0 }; // seconds, shared by every shader that moves

// ---------- renderer ----------
export const canvas = document.getElementById('c');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
renderer.info.autoReset = false;
export const maxAniso = renderer.capabilities.getMaxAnisotropy();

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new THREE.Scene();
const quadGeo = new THREE.BufferGeometry();
quadGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
quadGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const quad = new THREE.Mesh(quadGeo); quad.frustumCulled = false; quadScene.add(quad);
export function fsMat(frag, uniforms, extra = {}) {
  return new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;\n' + frag, ...extra });
}
export function fsPass(mat, target, layer) { quad.material = mat; renderer.setRenderTarget(target, layer); renderer.render(quadScene, quadCam); }

const U = v => ({ value: v });
const aoMat = fsMat(/*glsl*/`
uniform sampler2D tD;uniform mat4 iP;uniform vec2 px;uniform float p11,rad,inten;
vec3 pos(vec2 uv){uv=(floor(uv/px)+.5)*px;float d=texture2D(tD,uv).r;vec4 p=iP*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec2 w=v+px*.5;float d=texture2D(tD,w).r;if(d>=.99999){gl_FragColor=vec4(1.);return;}
 vec3 p=pos(w),l=pos(w-vec2(px.x,0)),r=pos(w+vec2(px.x,0)),b=pos(w-vec2(0,px.y)),t=pos(w+vec2(0,px.y));
 vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;
 vec3 n=normalize(cross(dx,dy));
 float rs=min(rad*p11*.5/-p.z,.22),phi=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.,r2=rad*rad;
 for(int i=0;i<16;i++){float a=(float(i)+.5)/16.,g=a*44.+phi;vec2 o=vec2(cos(g)*px.x/px.y,sin(g))*a*rs;
  vec3 q=pos(w+o)-p;float vv=dot(q,q),vn=dot(q,n);float f=max(r2-vv,0.);s+=f*f*f*max((vn+p.z*.0018)/(vv+r2*.01),0.);}
 float ao=max(0.,1.-s*inten*5.*rad/(r2*r2*r2*16.));gl_FragColor=vec4(ao,0,0,1);}`,
  { tD: U(null), iP: U(new THREE.Matrix4()), px: U(new THREE.Vector2()), p11: U(1), rad: U(.8), inten: U(1) });
const aoBlur = fsMat(/*glsl*/`uniform sampler2D tA,tD;uniform vec2 px;uniform float nf;
float lz(vec2 u){return nf/(1.0001-texture2D(tD,u+px*.25).r);}
void main(){float z=lz(v),s=0.,w=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 u=v+(vec2(x,y)+.5)*px;float k=exp(-abs(lz(u)-z)/z*40.)+.001;s+=texture2D(tA,u).r*k;w+=k;}gl_FragColor=vec4(s/w,0,0,1);}`,
  { tA: U(null), tD: U(null), px: U(new THREE.Vector2()), nf: U(.1) });
const rayMat = fsMat(/*glsl*/`uniform sampler2D tC,tD;uniform vec2 sun;
void main(){vec2 d=(sun-v)/28.;vec2 u=v+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))));float w=1.;vec3 s=vec3(0.);
 for(int i=0;i<28;i++){float z=texture2D(tD,u).r;if(z>=.99999)s+=min(texture2D(tC,u).rgb,vec3(6.))*w;w*=.955;u+=d;}gl_FragColor=vec4(s/28.,1.);}`,
  { tC: U(null), tD: U(null), sun: U(new THREE.Vector2()) });
const compMat = fsMat(/*glsl*/`
uniform sampler2D tC,tD,tA,tR;uniform mat4 iVP;uniform vec3 cam,fogCol,fogSun,sunDir;uniform float fogD,fogH,fogBase,aoOn,rayI,time;uniform vec4 haze,ball;uniform float hazeA,ballA,greyA,netA,netY;uniform vec4 gb[6];
float puff(vec3 p){p.y*=1.5;float a=sin(p.x*1.1+1.7*sin(p.z*.7+time*.13))*sin(p.y*1.3+time*.09)+sin(p.z*1.4-time*.11+1.3*sin(p.x*.9))*.7;p=p.yzx*2.3;a+=.5*sin(p.x+1.4*sin(p.z*.8-time*.17))*sin(p.y+p.z*.6);p=p.yzx*2.1;a+=.28*sin(p.x+1.2*sin(p.y))*sin(p.z);return smoothstep(-.9,1.3,a);}
/* light that has come through moving water: two sets of bent lines, bright where they are close */
float net(vec2 p){float t=time*.55;vec2 q=p+.55*vec2(sin(p.y*1.25+t),sin(p.x*1.1-t*1.2));q+=.30*vec2(sin(q.y*2.6-t*1.5),cos(q.x*2.3+t*1.3));float a=abs(sin(q.x*1.5+.7*sin(q.y*1.3+t*.8))),b=abs(sin(q.y*1.6+.7*sin(q.x*1.2-t*.7)));float k=1.-min(a,b);return k*k*k*k*k;}
void main(){vec2 u=v;
 if(hazeA>0.){vec2 q=(v-haze.xy)/haze.zw;float m=hazeA*exp(-dot(q,q)*1.6);
  u+=m*vec2(sin(v.y*90.-time*9.+sin(v.x*60.)*2.),cos(v.y*70.-time*11.))*.0016;}
 vec4 cc=texture2D(tC,u);vec3 c=cc.rgb;float d=texture2D(tD,u).r;
 float ao=mix(1.,.22+.78*texture2D(tA,u).r,aoOn*(1.-.8*clamp(cc.a-1.,0.,1.)));float lum=dot(c,vec3(.3,.6,.1));c*=mix(ao,1.,smoothstep(1.2,5.,lum));
 if(netA>0.&&d<.99999){vec4 w=iVP*vec4(vec3(u,d)*2.-1.,1.);vec3 p=w.xyz/w.w;float L=length(p-cam),g=netA*exp(-L*.045)*smoothstep(6.,0.,p.y-netY)*(1.-smoothstep(1.2,3.,lum));if(g>.01){float n=net(p.xz*.9+p.y*vec2(.42,.31))+.6*net(p.xz*.53+p.y*vec2(-.24,.36)+7.);c*=1.+g*(n*2.6-.42);c+=g*n*vec3(.0035,.0085,.0095);}}
 if(fogD>0.&&d<.99999){vec4 w=iVP*vec4(vec3(u,d)*2.-1.,1.);vec3 r=w.xyz/w.w-cam;float L=length(r);vec3 rd=r/L;
  float k=fogH;float hy=rd.y*k;float I=fogD*exp(-(cam.y-fogBase)*k)*(abs(hy)>1e-4?(1.-exp(-hy*L))/hy:L);
  float f=1.-exp(-I);float s=pow(max(dot(rd,sunDir),0.),6.);c=mix(c,mix(fogCol,fogSun,s),f);}
 if(ballA>0.){vec4 w=iVP*vec4(vec3(u,min(d,.99999))*2.-1.,1.);vec3 r=w.xyz/w.w-cam;float L=length(r);r/=L;vec3 o=cam-ball.xyz;float b=dot(o,r),h=b*b-dot(o,o)+ball.w*ball.w; /* a ball of fog that is thick in the middle: how much of it lies between you and what you see */
  if(h>0.){h=sqrt(h);float a=max(-b-h,0.),e=min(-b+h,L);if(e>a){float s=0.,q=0.;for(int i=0;i<7;i++){float t=mix(a,e,(float(i)+.5)/7.);vec3 p=o+r*t;float g=max(1.-dot(p,p)/(ball.w*ball.w),0.)*puff(p);s+=g;q+=g/(1.+.30*t);}
   float f=1.-exp(-s*(e-a)/7.*ballA*1.15);c=mix(c,vec3(.085,.098,.110)*(.45+1.5*q/max(s,1e-3))+c*.22,f);}}}
 if(greyA>0.){vec4 w=iVP*vec4(vec3(u,min(d,.99999))*2.-1.,1.);vec3 p=w.xyz/w.w;float L=length(p-cam),k=1.-smoothstep(.62,.95,L),e=0.; /* no colour, except where somebody remembers it: round your hands, in up to six balls, and in anything that glows */
  for(int i=0;i<6;i++){float R=gb[i].w;if(R<=.01)continue;float W=min(.12+R*.16,9.),q=R-length(p-gb[i].xyz)+(puff(p*(R>12.?.22:1.5))-.5)*W*1.5,s=smoothstep(-W*.4,W*.4,q);k=max(k,s);e=max(e,s*(1.-s)*4.*smoothstep(.8,2.,R));}
  float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));k=max(k,smoothstep(2.7,4.2,m)*smoothstep(.35,.6,(m-n)/max(m,1e-4)));
  float Y=dot(c,vec3(.21,.72,.07));c=mix(c,mix(vec3(.985,1.,1.02)*Y,c,k),greyA)*(1.+.4*e*greyA);}
 if(rayI>0.)c+=texture2D(tR,v).rgb*rayI;
 if(!(c.r+c.g+c.b<1e5))c=vec3(0.); /* one broken dot must never glow across the picture */ gl_FragColor=vec4(clamp(c,0.,400.),1.);}`,
  { tC: U(null), tD: U(null), tA: U(null), tR: U(null), iVP: U(new THREE.Matrix4()), cam: U(V3()), fogCol: U(new THREE.Color()), fogSun: U(new THREE.Color()), sunDir: U(V3(0, 1, 0)), fogD: U(0), fogH: U(.02), fogBase: U(0), aoOn: U(1), rayI: U(0), time: U(0), haze: U(new THREE.Vector4(.5, .5, .2, .2)), hazeA: U(0), ball: U(new THREE.Vector4(0, 0, 0, 5)), ballA: U(0), greyA: U(0), netA: U(0), netY: U(0), gb: U([...Array(6)].map(() => new THREE.Vector4())) });
const dofMat = fsMat(/*glsl*/`
uniform sampler2D tC,tD;uniform vec2 px;uniform float near,far,focus,ap,maxB;
float lz(vec2 u){float d=texture2D(tD,u).r;return near*far/(far-d*(far-near));}
float coc(float z){return clamp((1./focus-1./z)*ap,-1.,1.)*maxB;}
void main(){float z=lz(v),c0=abs(coc(z));vec3 s=texture2D(tC,v).rgb;float w=1.;float r=.8;
 for(float a=0.;r<maxB;a+=2.39996){vec2 u=v+vec2(cos(a),sin(a))*px*r;float zs=lz(u);float c=abs(coc(zs));if(zs>z)c=clamp(c,0.,c0*2.);
  float m=smoothstep(r-.7,r+.7,c);s+=mix(s/w,min(texture2D(tC,u).rgb,vec3(40.)),m);w+=1.;r+=1.35/r*1.5;}
 gl_FragColor=vec4(s/w,1.);}`,
  { tC: U(null), tD: U(null), px: U(new THREE.Vector2()), near: U(.1), far: U(100), focus: U(5), ap: U(1), maxB: U(14) });
const downMat = fsMat(/*glsl*/`uniform sampler2D tC;uniform vec2 px;uniform float first;
vec3 s(float x,float y){return min(texture2D(tC,v+vec2(x,y)*px).rgb,vec3(60.));}
float kw(vec3 c){return first>.5?1./(1.+dot(c,vec3(.25,.6,.15))):1.;}
void main(){vec3 a=(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.25,b=(s(-2.,-2.)+s(0.,-2.)+s(-2.,0.)+s(0.,0.))*.25,c=(s(2.,-2.)+s(0.,-2.)+s(2.,0.)+s(0.,0.))*.25,d=(s(-2.,2.)+s(0.,2.)+s(-2.,0.)+s(0.,0.))*.25,e=(s(2.,2.)+s(0.,2.)+s(2.,0.)+s(0.,0.))*.25;
 float wa=kw(a)*.5,wb=kw(b)*.125,wc=kw(c)*.125,wd=kw(d)*.125,we=kw(e)*.125;gl_FragColor=vec4((a*wa+b*wb+c*wc+d*wd+e*we)/(wa+wb+wc+wd+we),1.);}`,
  { tC: U(null), px: U(new THREE.Vector2()), first: U(0) });
const upMat = fsMat(/*glsl*/`uniform sampler2D tC;uniform vec2 px;uniform float k;
void main(){vec3 s=texture2D(tC,v).rgb*4.;s+=(texture2D(tC,v+vec2(px.x,0)).rgb+texture2D(tC,v-vec2(px.x,0)).rgb+texture2D(tC,v+vec2(0,px.y)).rgb+texture2D(tC,v-vec2(0,px.y)).rgb)*2.;
 s+=texture2D(tC,v+px).rgb+texture2D(tC,v-px).rgb+texture2D(tC,v+vec2(px.x,-px.y)).rgb+texture2D(tC,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/16.*k,1.);}`,
  { tC: U(null), px: U(new THREE.Vector2()), k: U(1) }, { blending: THREE.AdditiveBlending, transparent: true });
const finalMat = fsMat(/*glsl*/`
uniform sampler2D tC,tB;uniform float exposure,bloom,vig,time,sat,fadeA,ink;uniform vec3 tint;
float lum9(vec2 p){float l=dot(texture2D(tC,p).rgb,vec3(.21,.72,.07))*exposure;return pow(l*1.5/(1.+l*1.5),1./2.2);}
float hat9(float x){return smoothstep(.27,.42,abs(fract(x)-.5));}
// ink water: the world as a pen drawing on old paper
vec3 pen9(vec3 c,float n){vec2 e=vec2(dFdx(v.x),dFdy(v.y));float s=max(1.,1./(e.y*900.));vec2 h=e*s*1.1;float a=lum9(v+vec2(h.x,0.)),b=lum9(v-vec2(h.x,0.)),d=lum9(v+vec2(0.,h.y)),f=lum9(v-vec2(0.,h.y));
 float E=smoothstep(.05,.20,abs(a-b)+abs(d-f)),l=(a+b+d+f)*.25;vec2 P=gl_FragCoord.xy/s;float w=.9*sin(P.x*.031)+.7*sin(P.y*.043);
 float k=max(E,max(.72*hat9((P.x+P.y+w)/6.5)*smoothstep(.50,.36,l),max(.78*hat9((P.x-P.y+w)/6.)*smoothstep(.34,.20,l),smoothstep(.17,.05,l))));
 return mix(vec3(.91,.85,.71)*(.97+.05*n)*(.90+.12*l),vec3(.13,.09,.07),k);}
vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 c=A*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(B*c,0.,1.);}
void main(){vec2 q=v-.5;vec3 c=texture2D(tC,v).rgb;vec3 b=texture2D(tB,v).rgb;c=mix(c,b,bloom)+b*bloom*.6;
 c*=exposure*tint;float L=dot(c,vec3(.21,.72,.07));c=mix(vec3(L),c,sat);c*=1.-vig*smoothstep(.25,.95,dot(q,q)*2.4);
 c=aces(c*1.15);c=pow(c,vec3(1./2.2));
 float g=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.014;if(ink>.001)c=mix(c,pen9(c,g),ink)*(1.-ink*.35*smoothstep(.12,.55,dot(q,q)));c*=fadeA;gl_FragColor=vec4(c,1.);}`,
  { tC: U(null), tB: U(null), exposure: U(1), bloom: U(.06), vig: U(.5), time: U(0), sat: U(1.05), fadeA: U(1), ink: U(0), tint: U(new THREE.Color(1, 1, 1)) });

export const quality = { id: 'high', level: 'high', pr: 1.5, scale: 1, ao: true, shadow: 4096, msaa: 4, dof: true };
export const QUALITY = {
  low: { scale: .7, ao: false, shadow: 1024, msaa: 0, dof: false },
  medium: { scale: .85, ao: true, shadow: 2048, msaa: 2, dof: true },
  high: { scale: 1, ao: true, shadow: 4096, msaa: 4, dof: true },
  phone: { scale: 1, pr: 1.75, ao: false, shadow: 2048, msaa: 2, dof: false, like: 'medium' }, // a small sharp screen, and a chip that must not get hot
};
export const setQuality = k => Object.assign(quality, { pr: 1.5 }, QUALITY[k], { id: k, level: QUALITY[k].like || k });
let W = 0, H = 0, dyn = 1, stale = false;
const RT = {};
const mk = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
export function resize() {
  const cw = Math.max(320, innerWidth), ch = Math.max(240, innerHeight);
  const pr = Math.min(devicePixelRatio || 1, quality.pr || 1.5) * quality.scale * dyn;
  const w = Math.round(cw * pr), h = Math.round(ch * pr);
  if (w === W && h === H && RT.main && RT.main.samples === quality.msaa) return;
  W = w; H = h;
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  for (const k in RT) { const t = RT[k]; if (Array.isArray(t)) t.forEach(x => x.dispose()); else { t.depthTexture?.dispose(); t.dispose(); } }
  const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  RT.main = mk(w, h, { samples: quality.msaa, depthBuffer: true, depthTexture: dt });
  RT.a = mk(w, h); RT.b = mk(w, h);
  RT.ao = mk(w / 2, h / 2, { type: THREE.UnsignedByteType }); RT.ao2 = mk(w / 2, h / 2, { type: THREE.UnsignedByteType });
  RT.ray = mk(w / 4, h / 4);
  RT.bloom = []; for (let i = 1; i <= 6; i++) RT.bloom.push(mk(w >> i, h >> i));
  if (view.camera) { view.camera.aspect = w / h; view.camera.updateProjectionMatrix(); }
}
addEventListener('resize', () => { stale = true; }); // a new size empties the picture, so it is only ever changed right before one is drawn

// Look settings, overwritten by the active mode.
export const look = {
  exposure: 1, bloom: .06, vig: .5, sat: 1.05, tint: new THREE.Color(1, 1, 1), ao: 1, aoRad: .8,
  dof: 0, focus: 5, dofMax: 14, fogD: 0, fogH: .02, fogBase: 0, fogCol: new THREE.Color(.5, .6, .7), fogSun: new THREE.Color(1, .8, .5), sunDir: V3(0, 1, 0), rays: 0, haze: 0, hazeBox: new THREE.Vector4(.5, .5, .2, .2), ball: new THREE.Vector4(0, 0, 0, 5), ballA: 0, net: 0, netY: 0, grey: 0, live: [...Array(6)].map(() => new THREE.Vector4()), /* grey: how much of the colour is gone. live: where it is still there, x y z and how far */ fade: 1,
};
export function resetLook(o = {}) { Object.assign(look, { exposure: 1, bloom: .06, vig: .5, sat: 1.05, ao: 1, aoRad: .8, dof: 0, focus: 5, dofMax: 14, fogD: 0, rays: 0, haze: 0, ballA: 0, grey: 0, net: 0 }); look.tint.set(1, 1, 1); Object.assign(look, o); }
export const view = { scene: null, camera: null };
const _m = new THREE.Matrix4(), _v = V3(); let shN = 0, shS = null;
export function renderFrame(time) {
  const { scene, camera } = view; if (!scene) return; uTime.value = time; if (stale) { stale = false; resize(); }
  if (camera.aspect !== W / H) { camera.aspect = W / H; camera.updateProjectionMatrix(); }
  // a small chip draws the shadows afresh every other picture; nobody can tell
  if (quality.id === 'phone' || quality.level === 'low') { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = shS !== scene || ++shN % 2 === 0; shS = scene; } else renderer.shadowMap.autoUpdate = true;
  renderer.info.reset();
  body9.pre?.(); renderer.setRenderTarget(RT.main); renderer.render(scene, camera);
  const D = RT.main.depthTexture, C = RT.main.texture;
  const aoOn = quality.ao && look.ao > 0;
  if (aoOn) {
    const u = aoMat.uniforms; u.tD.value = D; u.iP.value.copy(camera.projectionMatrixInverse); u.px.value.set(1 / W, 1 / H); u.p11.value = camera.projectionMatrix.elements[5]; u.rad.value = look.aoRad; u.inten.value = look.ao;
    fsPass(aoMat, RT.ao);
    const b = aoBlur.uniforms; b.tA.value = RT.ao.texture; b.tD.value = D; b.px.value.set(2 / W, 2 / H); b.nf.value = camera.near; fsPass(aoBlur, RT.ao2);
  }
  let rayI = 0;
  if (look.rays > 0) {
    _v.copy(look.sunDir).multiplyScalar(1000).add(camera.position).project(camera);
    if (_v.z < 1) { const e = Math.max(Math.abs(_v.x), Math.abs(_v.y)); rayI = look.rays * (1 - smooth(1, 1.9, e)); }
    if (rayI > 0) { rayMat.uniforms.tC.value = C; rayMat.uniforms.tD.value = D; rayMat.uniforms.sun.value.set(_v.x * .5 + .5, _v.y * .5 + .5); fsPass(rayMat, RT.ray); }
  }
  {
    const u = compMat.uniforms; u.tC.value = C; u.tD.value = D; u.tA.value = RT.ao2.texture; u.tR.value = RT.ray.texture; u.aoOn.value = aoOn ? 1 : 0; u.rayI.value = rayI; u.time.value = time;
    u.iVP.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse); u.cam.value.setFromMatrixPosition(camera.matrixWorld);
    u.fogD.value = look.fogD; u.fogH.value = look.fogH; u.fogBase.value = look.fogBase; u.fogCol.value.copy(look.fogCol); u.fogSun.value.copy(look.fogSun); u.sunDir.value.copy(look.sunDir); u.haze.value.copy(look.hazeBox); u.hazeA.value = look.haze; u.ball.value.copy(look.ball); u.ballA.value = look.ballA; u.greyA.value = look.grey; u.netA.value = look.net; u.netY.value = look.netY; if (look.grey) u.gb.value.forEach((v, i) => v.copy(look.live[i]));
    fsPass(compMat, RT.a);
  }
  let src = RT.a;
  if (look.dof > 0 && quality.dof) {
    const u = dofMat.uniforms; u.tC.value = RT.a.texture; u.tD.value = D; u.px.value.set(1 / W, 1 / H); u.near.value = camera.near; u.far.value = camera.far; u.focus.value = look.focus; u.ap.value = look.dof; u.maxB.value = look.dofMax * H / 1080;
    fsPass(dofMat, RT.b); src = RT.b;
  }
  let prev = src.texture, pw = W, ph = H;
  RT.bloom.forEach((t, i) => { downMat.uniforms.tC.value = prev; downMat.uniforms.px.value.set(1 / pw, 1 / ph); downMat.uniforms.first.value = i ? 0 : 1; fsPass(downMat, t); prev = t.texture; pw = t.width; ph = t.height; });
  const ac = renderer.autoClear; renderer.autoClear = false;
  for (let i = RT.bloom.length - 1; i > 0; i--) { const s = RT.bloom[i]; upMat.uniforms.tC.value = s.texture; upMat.uniforms.px.value.set(1 / s.width, 1 / s.height); upMat.uniforms.k.value = .85; fsPass(upMat, RT.bloom[i - 1]); }
  renderer.autoClear = ac;
  const u = finalMat.uniforms; u.tC.value = src.texture; u.tB.value = RT.bloom[0].texture; u.ink.value = tone9.ink; u.exposure.value = look.exposure * tone9.ex; u.bloom.value = look.bloom; u.vig.value = look.vig; u.sat.value = look.sat * tone9.sat; u.tint.value.set(look.tint.r * tone9.r, look.tint.g * tone9.g, look.tint.b * tone9.b); u.time.value = time; u.fadeA.value = look.fade;
  fsPass(finalMat, null);
}
// ---------- keeping it smooth ----------
// Everything in a scene is made ready while the screen is dark: the programs for its surfaces, its shapes and its pictures.
// Otherwise each of them holds the game up for a moment when it first comes into view. all: also what is out of sight now.
const wait = ms => new Promise(r => setTimeout(r, ms));
// Builds the programs for some things in the background, one after the other, so that nothing has to wait for them later. L: functions that make a mesh
export async function brew(L) {
  if (brew.kept || !renderer.extensions.has('KHR_parallel_shader_compile')) return; const c = new THREE.PerspectiveCamera(), kept = brew.kept = []; const t0 = performance.now();
  for (const sun of [1, 0]) { const s = new THREE.Scene(); if (sun) { const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; s.add(l); } for (const f of L) { if (document.hidden) await wait(400); try { const m = f(); s.add(m); kept.push(m); const was = renderer.getRenderTarget(); renderer.setRenderTarget(RT.main || null); const p = renderer.compileAsync(m, c, s); renderer.setRenderTarget(was); await Promise.race([p, wait(9000)]); await wait(30); } catch (e) { console.warn('brew', e); return; } } }
  brew.ms = Math.round(performance.now() - t0);
}
export async function warm(scene, camera, all) {
  if (!RT.main || stale) { stale = false; resize(); } pad(scene);
  try {
    const was = renderer.getRenderTarget(); renderer.setRenderTarget(RT.main); /* the programs depend on where the picture goes */ const p = renderer.compileAsync(scene, camera); renderer.setRenderTarget(was); await Promise.race([p, wait(9000)]);
    const F = [], V = []; if (all) scene.traverse(o => { if (o.userData.live && !o.visible) { o.visible = true; V.push(o); } if ((o.isMesh || o.isPoints || o.isLine) && o.frustumCulled) { o.frustumCulled = false; F.push(o); } });
    const v = { ...view }; view.scene = scene; view.camera = camera; scene.userData.sun?.redraw(); renderer.shadowMap.needsUpdate = true; renderFrame(uTime.value); Object.assign(view, v); for (const o of F) o.frustumCulled = true; for (const o of V) o.visible = false;
  } catch (e) { console.warn('warm', e); }
}
const finish = () => { const gl = renderer.getContext(), b = new Uint8Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); renderer.setRenderTarget(null); };
const cost = () => { let b = 1e9; for (let r = 0; r < 2; r++) { renderFrame(uTime.value); finish(); const t = performance.now(); for (let i = 0; i < 3; i++) renderFrame(uTime.value); finish(); b = Math.min(b, (performance.now() - t) / 3); if (b > 45) break; } return b; };
// While the screen is dark, find out how sharp the picture can be on this machine without losing its rhythm.
const GOAL = 13.5, fits = new Map(); let calmT = 0, place = '';
export function fit(key = '') {
  if (document.hidden || !view.scene) return dyn; const set = d => { dyn = Math.round(d * 50) / 50; stale = false; resize(); }; key += quality.id + innerWidth + 'x' + innerHeight; place = key; calmT = 4; bad = seen = span = runs = 0; if (fits.has(key)) { set(fits.get(key)); return dyn; }
  set(1); const a = cost(); if (a > GOAL) { set(.7); const k = (a - cost()) / .51, base = a - k; set(clamp(Math.sqrt(Math.max(.05, (GOAL - base) / Math.max(k, .01))), .55, 1)); } fits.set(key, dyn); return dyn;
}
// In play it only ever goes down, and only if a good part of the pictures comes late for four seconds on end.
let bad = 0, seen = 0, span = 0, runs = 0, crawl = 0; const lower = k => { dyn = Math.max(.55, dyn * k); stale = true; calmT = 3; runs = crawl = 0; if (place) fits.set(place, dyn); };
export function autoScale(dt) {
  if (document.hidden) { seen = bad = span = runs = 0; return; } if ((calmT -= dt) > 0) return;
  if (dt > .2) { if (++crawl > 6 && dyn > .55) lower(.7); return; } crawl = 0; // one long picture is a hitch, and says nothing about the machine; many in a row do
  seen++; span += dt; if (dt > 1 / 48) bad++; if (span < 2) return; runs = bad / seen > .16 ? runs + 1 : 0; seen = bad = span = 0;
  if (runs >= 2 && dyn > .55) lower(.85);
}
// How long this machine needs for a fixed piece of drawing, in ms. Answers before anything has been loaded.
export function speed() {
  const m = fsMat('uniform float k;void main(){vec3 p=vec3(v*7.,k);float s=0.;for(int i=0;i<40;i++){p=abs(p)/max(dot(p,p),.02)-vec3(.71,.62,.53);s+=exp(-3.*abs(dot(p,p)-.4));}gl_FragColor=vec4(s*.03,p.x,p.y,1.);}', { k: U(0) }), t = mk(1024, 1024), run = c => { const a = performance.now(); for (let i = 0; i < c; i++) { m.uniforms.k.value = i * .013; fsPass(m, t); } const gl = renderer.getContext(), b = new Float32Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, b); return (performance.now() - a) / c; };
  let best = 1e9, c = 2; try { run(1); const end = performance.now() + 160; while (performance.now() < end) { const q = run(c); best = Math.min(best, q); if (q * c < 12 && c < 256) c *= 2; } } catch { best = 0; } m.dispose(); t.dispose(); renderer.setRenderTarget(null); return best;
}

// ---------- environments (image-based light) ----------
const pmrem = new THREE.PMREMGenerator(renderer);
export function envFromScene(s, size = 256, at) {
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cc = new THREE.CubeCamera(.1, 400, rt); if (at) cc.position.copy(at); cc.updateMatrixWorld(true); cc.update(renderer, s);
  const pm = pmrem.fromCubemap(rt.texture);
  return { cube: rt.texture, pmrem: pm.texture, dispose() { rt.dispose(); pm.dispose(); } };
}
// A room takes a picture of itself for its reflections. Until then it reflects a blank one and not none, or all its surfaces would have to be made ready twice.
let blank = null; export const bare = s => { s.environment = (blank ||= envFromScene(new THREE.Scene(), 128)).pmrem; s.environmentIntensity = 0; };
// Places with the same number of lamps share what has been made ready, so the ones with fewer get some that are never lit.
// It is counted again before every entrance, as some lamps only come later, and a lamp that is put up in play takes the place of a spare one.
export function pad(scene, n = scene.userData.pad || 0) { if (!n) return; scene.userData.pad = n; const L = scene.userData.spare ||= []; let k = 0; scene.traverse(o => { if (o.isPointLight && !L.includes(o)) k++; }); while (L.length > Math.max(0, n - k)) scene.remove(L.pop()); while (L.length < n - k) { const l = new THREE.PointLight(0, 0, .01); L.push(l); scene.add(l); } }
// Studio boxes: {p:[x,y,z], s:[w,h], c:[r,g,b], i:intensity}
export function studioEnv(top, mid, bot, boxes, size = 256) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { a: U(new THREE.Color(...top)), b: U(new THREE.Color(...mid)), c: U(new THREE.Color(...bot)) },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 a,b,c;void main(){float y=normalize(p).y;gl_FragColor=vec4(y>0.?mix(b,a,pow(y,.6)):mix(b,c,pow(-y,.5)),1.);}'
  })));
  for (const b of boxes) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b.s[0], b.s[1]), new THREE.MeshBasicMaterial({ color: new THREE.Color(b.c[0] * b.i, b.c[1] * b.i, b.c[2] * b.i), side: THREE.DoubleSide }));
    m.position.set(...b.p); m.lookAt(0, 0, 0); s.add(m);
  }
  const e = envFromScene(s, size); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return e;
}

// ---------- input ----------
export const input = { k: {}, hit: {}, x: 0, y: 0, dx: 0, dy: 0, down: false, rdown: false, press: false, release: false, rpress: false, wheel: 0, locked: false, wantLock: false, sens: 1, invert: false, drag: false, paused: true, lostAt: -1e9, touch: false, ax: 0, ay: 0, run: false, two: false, lift: 0, slow: 1, pad: '', dial: 0 }; // ax, ay: the thumb stick. two: a drag with two fingers. lift: how far above the finger a tool is held. pad: what the stick does at the bench. dial: how far a finger has turned the angle since the last frame
export const fingers = e => e.pointerType === 'touch' || (e.pointerType === 'pen' && input.touch); // touch.js looks after these
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '');
addEventListener('keydown', e => { if (typing(e)) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (e.code === 'F11' && full.can()) { e.preventDefault(); if (!e.repeat) full.toggle(); return; } if (e.code !== 'Escape') gestureAt = performance.now(); if (!e.repeat) input.hit[e.code] = true; input.k[e.code] = true; });
addEventListener('keyup', e => { input.k[e.code] = false; });
for (const n of ['keydown', 'keyup']) addEventListener(n, e => { if (e.code === 'Escape') escAt = n === 'keyup' ? performance.now() + 60 : performance.now() + 1500; }, true); // the browser takes the mouse away again if it is given back before Esc is let go
addEventListener('blur', () => { input.k = {}; input.down = input.rdown = false; });
addEventListener('pointermove', e => {
  if (fingers(e)) return;
  input.x = e.clientX / innerWidth * 2 - 1; input.y = -(e.clientY / innerHeight * 2 - 1);
  if (input.rdown && !(e.buttons & 2)) input.rdown = false; /* some browsers never say that the right button was let go */
  if (away) { away = false; return; } input.turn = input.rdown || (!input.wantLock && (input.k.ShiftLeft || input.k.ShiftRight)); if (input.locked || input.turn || input.drag || loose() || (input.down && !input.wantLock)) { input.dx += clamp(e.movementX || 0, -200, 200); input.dy += clamp(e.movementY || 0, -200, 200); }
});
canvas.addEventListener('pointerdown', e => {
  if (fingers(e)) return;
  input.x = e.clientX / innerWidth * 2 - 1; input.y = -(e.clientY / innerHeight * 2 - 1);
  gestureAt = performance.now(); if (input.wantLock && !input.locked && !input.paused && e.button === 0) { requestLock(true); if (!input.lockFailed && !input.everLocked) return; }
  if (e.button === 0) { input.down = true; input.press = true; if (input.lockFailed && input.wantLock) input.drag = true; } if (e.button === 1) input.hit.KeyZ = true; if (e.button === 2) { input.rdown = true; input.rpress = true; }
});
addEventListener('pointerup', e => { if (fingers(e)) return; if (e.button === 0) { if (input.down) input.release = true; input.down = false; input.drag = false; } if (e.button === 2) input.rdown = false; });
// Nothing the mouse does by accident may open the browser's own menu or leave the page, wherever the pointer is.
addEventListener('contextmenu', e => { if (e.target?.type !== 'text') e.preventDefault(); }, true);
for (const n of ['mousedown', 'mouseup', 'auxclick']) addEventListener(n, e => { if (e.button && !(e.button === 2 && e.target?.type === 'text')) e.preventDefault(); if (e.button === 2) { input.rAt = performance.now(); if (e.target?.type !== 'text') e.stopImmediatePropagation(); } }, true); // wheel button, right button, back and forward
addEventListener('mousemove', e => { if (e.buttons & 2 && e.target?.type !== 'text') { input.rAt = performance.now(); e.preventDefault(); e.stopImmediatePropagation(); } }, true); addEventListener('dragstart', e => e.preventDefault(), true); // gesture add-ons listen for these
document.documentElement.addEventListener('mouseleave', () => { away = true; });
addEventListener('wheel', e => { input.wheel += Math.sign(e.deltaY); }, { passive: true });
// ---------- holding on to the mouse ----------
// Esc makes the browser take the mouse back. It then refuses to return it for over a second, and only does so after a key or a click, so
// the game keeps asking. Until it has the mouse again, ordinary mouse movement turns the view, so play never stops to wait for a click.
let away = false, gestureAt = -1e9, nextAsk = 0, ours = 0, escAt = -1e9;
const loose = () => !input.touch && input.wantLock && !input.paused && !input.locked && input.everLocked && !input.lockFailed && document.hasFocus();
export function requestLock(direct) {
  if (input.touch) return;
  const bad = () => { if (direct && !input.everLocked) input.lockFailed = true; }; if (!canvas.requestPointerLock) { input.lockFailed = true; return; }
  try { const p = canvas.requestPointerLock(); p?.catch?.(bad); } catch { bad(); }
}
export function keepLock() { // every frame
  const c = loose() ? 'none' : ''; if (canvas.style.cursor !== c) canvas.style.cursor = c; const now = performance.now();
  if (input.touch || !input.wantLock || input.paused || input.locked || input.lockFailed || now < nextAsk || now < escAt || !document.hasFocus()) return;
  if (ours > 0) ours--; else if (!(navigator.userActivation ? navigator.userActivation.isActive : now - gestureAt < 1500)) return; nextAsk = now + 200; requestLock();
}
// Some browsers, Safari above all, only hand the mouse over while a click or a key press is still being dealt with, and never to a game that asks a frame later. So it also asks right then, and once more
// as soon as the click has closed whatever was open.
const grab = () => { if (!input.touch && input.wantLock && !input.paused && !input.locked && !input.lockFailed && input.everLocked && performance.now() >= escAt && document.hasFocus()) requestLock(); };
for (const n of ['click', 'keydown']) addEventListener(n, e => { if (input.touch || input.locked || e.repeat || e.code === 'Escape' || typing(e)) return; grab(); setTimeout(grab, 60); setTimeout(grab, 500); }, true); // true: before a sheet can keep the click to itself
// The game doesn't have the mouse, and the cursor has come to the edge of the page, where it can't turn the view any further
export const atEdge = () => loose() && (away || Math.abs(input.x) > .985 || Math.abs(input.y) > .985);
export function releaseLock() { if (document.pointerLockElement) { ours = 3; document.exitPointerLock(); } } // let go by the game itself: it may ask again without a click
document.addEventListener('pointerlockchange', () => {
  input.locked = document.pointerLockElement === canvas; if (input.locked) { ours = 0; input.everLocked = true; input.lockFailed = false; if (input.paused || !input.wantLock) return releaseLock(); } else if (!ours) input.lostAt = performance.now();
  input.onLock?.(input.locked, ours > 0);
});
// Full screen. There the browser can hand Esc to the game, so it opens and closes the menu and nothing else.
export const full = { at: -1e9, can: () => !!document.fullscreenEnabled, on: () => !!document.fullscreenElement, toggle() { full.at = performance.now(); try { const p = full.on() ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }); p?.catch?.(() => { }); } catch { } } };
document.addEventListener('fullscreenchange', () => { full.at = performance.now(); try { if (full.on()) navigator.keyboard?.lock?.(['Escape'])?.catch?.(() => { }); else navigator.keyboard?.unlock?.(); } catch { } });
export function endInput() { input.hit = {}; input.dx = input.dy = 0; input.press = input.release = input.rpress = false; input.wheel = input.dial = 0; }

// ---------- right in front of you ----------
// A prompt hangs on one point. Up close the thing is wider than that: with your nose against a gate its middle is far off to the side of what you see, or over your head. So when you look straight at none of them, the nearest thing in front of you counts.
// hot: [{ p, r, label, id, gate }], c: the camera, d: which way it looks. gate: [nx, nz, half], for one as wide as a cart: which way it leads, and half its width
const DOORS = /^(out$|out:|to:|room:|home$|door$|shop$|auction$|armoury$|lighthouse$|garden$|smithy$|joinery$|manor$|city$|gate$)/;
// Is there a wall between you and a thing? walls: lines on the plan, [x0, z0, x1, z1]
export const walled = (L, a, p) => { if (L) for (const [x0, z0, x1, z1] of L) { const o = (ax, az, bx, bz, cx, cz) => (bx - ax) * (cz - az) - (bz - az) * (cx - ax); if (o(a.x, a.z, p.x, p.z, x0, z0) * o(a.x, a.z, p.x, p.z, x1, z1) < 0 && o(x0, z0, x1, z1, a.x, a.z) * o(x0, z0, x1, z1, p.x, p.z) < 0) return true; } return false; };
export function upClose(hot, c, d) {
  const f = Math.hypot(d.x, d.z), o = c.position; if (f < .05) return null; let best = null, bs = .72; for (const h of hot) { if (h.who?.trip) continue; const p = typeof h.p === 'function' ? h.p() : h.p, x = p.x - o.x, z = p.z - o.z, w = h.who || h.npc ? .3 : DOORS.test(h.id) ? 1 : .55, l = Math.hypot(x, z); if (h.gate) { const [a, b, W] = h.gate, q = x * a + z * b, k = (d.x * a + d.z * b) / f * (q < 0 ? -1 : 1), s = .72 + .28 * k - Math.abs(q) * .05; if (Math.abs(q) < 2.1 && Math.abs(x * b - z * a) < W && k > .4 && Math.abs(p.y - o.y) < 2.2 && s > bs && (typeof h.label === 'function' ? h.label() : h.label)) { bs = s; best = h; } continue; } if (l > w + 1 || l > h.r || Math.abs(p.y - o.y) > 1.7) continue; const t = (x * d.x + z * d.z) / f; if (t < 0 && (l > .4 || w >= 1)) continue; /* not with your back to a door, but well on a spot that you stand on */ const s = (l < .3 ? 1 : Math.cos(Math.max(0, Math.acos(clamp(t / l, -1, 1)) - Math.asin(Math.min(.95, w / l))))) - l * .12; if (s > bs && (typeof h.label === 'function' ? h.label() : h.label)) { bs = s; best = h; } } return best;
}

// ---------- first-person walker ----------
export class Walker {
  constructor(o = {}) { this.pos = V3(); this.vel = V3(); this.yaw = 0; this.pitch = 0; this.eye = o.eye || 1.68; this.r = o.r || .32; this.speed = o.speed || 3.4; this.run = o.run || 6.2; this.bob = 0; this.bobAmt = 0; this.step = 0; this.ground = true; this.onStep = null; this.frozen = false; }
  look() { const s = .0021 * input.sens; this.yaw -= input.dx * s; this.pitch = clamp(this.pitch - input.dy * s * (input.invert ? -1 : 1), -1.45, 1.45); }
  update(dt, world) {
    if (!this.frozen) this.look();
    const k = input.k; let f = 0, s = 0;
    if (!this.frozen) { f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0); }
    if (!this.frozen && (input.ax || input.ay)) { f = input.ay; s = input.ax; } const l = Math.max(1, Math.hypot(f, s)), sp = (k.ShiftLeft || k.ShiftRight || input.run ? this.run : this.speed) * (world.speed || 1) * body9.speed;
    const sx = Math.sin(this.yaw), cx = Math.cos(this.yaw), tx = (-sx * f + cx * s) / l * sp, tz = (-cx * f - sx * s) / l * sp;
    const a = this.ground ? this.grip || 11 : 3; /* grip: on ice you go on sliding */ this.vel.x = damp(this.vel.x, tx, a, dt); this.vel.z = damp(this.vel.z, tz, a, dt);
    this.vel.y -= 16 * dt;
    if (this.ground && !this.frozen && input.hit.Space) { this.vel.y = 5.2; this.ground = false; }
    const steps = Math.max(1, Math.ceil(Math.hypot(this.vel.x, this.vel.y, this.vel.z) * dt / .15));
    for (let i = 0; i < steps; i++) { this.pos.addScaledVector(this.vel, dt / steps); world.collide(this); }
    const hs = Math.hypot(this.vel.x, this.vel.z); this.bobAmt = damp(this.bobAmt, this.ground ? clamp(hs / 5) : 0, 8, dt);
    this.step += hs * dt; this.bob += hs * dt * 2.05;
    const sl = sp > this.speed * 1.1 ? 2.3 : 1.55; if (this.step > sl) { this.step = 0; if (this.ground) this.onStep?.(hs); }
  }
  apply(cam) {
    cam.position.copy(this.pos); cam.position.y += this.eye * body9.eye + body9.up + (Math.abs(Math.sin(this.bob)) * .055 * this.bobAmt - .02 * this.bobAmt) * Math.min(1, body9.eye);
    cam.position.x += Math.cos(this.yaw) * Math.cos(this.bob) * .025 * this.bobAmt; cam.position.z -= Math.sin(this.yaw) * Math.cos(this.bob) * .025 * this.bobAmt;
    cam.rotation.set(this.pitch + woozy.x, this.yaw + woozy.y, Math.cos(this.bob) * .003 * this.bobAmt + woozy.z, 'YXZ');
  }
}

// what a potion has done to you (pofx.js): how tall you are, how fast, and how far your feet are off the ground. And what it has done to your eyes
export const body9 = { eye: 1, speed: 1, up: 0, pre: null }, tone9 = { ex: 1, sat: 1, r: 1, g: 1, b: 1, ink: 0 };
export const woozy = { x: 0, y: 0, z: 0 }; // the ground sways a little (brewlinks.js)
// ---------- particles (one pooled Points cloud per scene) ----------
export class Particles {
  constructor(scene, max = 1500, additive = true, soft = 1) {
    this.max = max; this.n = 0; this.p = []; this.i = 0;
    const g = this.g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.siz = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('acol', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.siz, 1));
    this.m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { h: U(1000) },
      vertexShader: 'attribute vec4 acol;attribute float size;varying vec4 c;uniform float h;void main(){c=acol;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(size*h*projectionMatrix[1][1]*.5/-p.z,0.,400.);}',
      fragmentShader: `varying vec4 c;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;float a=${soft ? 'pow(1.-d,1.6)' : 'smoothstep(1.,.7,d)'};gl_FragColor=vec4(c.rgb,c.a*a);}`
    });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 5; scene.add(this.o);
  }
  add(x, y, z, vx, vy, vz, o) { // o:{life,size,size1,c:[r,g,b],a,grav,drag,floor,bounce,c1}
    const q = { x, y, z, vx, vy, vz, t: 0, grow: 0, ...o }; if (this.p.length < this.max) this.p.push(q); else { this.p[this.i] = q; this.i = (this.i + 1) % this.max; }
  }
  update(dt) {
    const P = this.p; this.m.uniforms.h.value = H; let n = 0;
    for (let i = 0; i < P.length; i++) {
      const q = P[i]; q.t += dt; if (q.t >= q.life) continue;
      q.vy -= (q.grav || 0) * dt; const d = Math.exp(-(q.drag || 0) * dt); q.vx *= d; q.vy *= d; q.vz *= d;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.floor !== undefined && q.y < q.floor) { q.y = q.floor; q.vy = -q.vy * (q.bounce ?? .4); q.vx *= .7; q.vz *= .7; }
      const f = q.t / q.life, a = (q.a ?? 1) * (q.fadeIn ? Math.min(1, f / q.fadeIn) : 1) * (1 - f * f);
      this.pos[n * 3] = q.x; this.pos[n * 3 + 1] = q.y; this.pos[n * 3 + 2] = q.z; const c1 = q.c1 || q.c;
      this.col[n * 4] = lerp(q.c[0], c1[0], f); this.col[n * 4 + 1] = lerp(q.c[1], c1[1], f); this.col[n * 4 + 2] = lerp(q.c[2], c1[2], f); this.col[n * 4 + 3] = a;
      this.siz[n] = lerp(q.size, q.size1 ?? q.size, f); P[n++] = q;
    }
    P.length = n; if (this.i >= n) this.i = 0; this.g.setDrawRange(0, n);
    for (const k of ['position', 'acol', 'size']) this.g.attributes[k].needsUpdate = true;
  }
}
// ---- title.js
// The name of the game. Every script takes it from here. To change it, run tools\name.ps1 -Name "New name": that also puts it into index.html, the manifest and the README.
export const GAME = 'Guildmere', LINE = 'Learn a trade, make a living, and then learn all the others.';
// ---- art.js
// The scanned stone, wood and props come in a few big files, made by tools\bake.js. Each holds a small table and then the pictures and shapes themselves.
const got = {}, dec = new TextDecoder();
export function pack(name, on) { return got[name] ||= fetchPack(name, on).catch(async e => { console.warn('art', name, e); await new Promise(r => setTimeout(r, 900)); return fetchPack(name, on).catch(() => { delete got[name]; return null; }); }); }
async function fetchPack(name, on) {
  const v = window.__arts?.[name], r = await fetch(`art/${name}.bin${v ? '?v=' + v : ''}`); if (!r.ok) throw Error(r.status); const n = +r.headers.get('content-length') || 0; let buf;
  if (r.body && n) { const rd = r.body.getReader(), out = new Uint8Array(n); let o = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; if (o + value.length > n) { o = -1; break; } out.set(value, o); o += value.length; on?.(o / n); } if (o !== n) buf = await (await fetch(`art/${name}.bin${v ? '?v=' + v : ''}`)).arrayBuffer(); else buf = out.buffer; } else buf = await r.arrayBuffer(); // a squeezed transfer gives another length than it says
  const j = new DataView(buf).getUint32(0, true), t = JSON.parse(dec.decode(new Uint8Array(buf, 4, j))), b0 = 4 + j; on?.(1);
  return { meta: t.meta, names: Object.keys(t.files), has: k => !!t.files[k], bytes: k => new Uint8Array(buf, b0 + t.files[k][0], t.files[k][1]), buf, at: k => b0 + t.files[k][0], drop: () => { buf = null; delete got[name]; },
    bitmap: k => createImageBitmap(new Blob([new Uint8Array(buf, b0 + t.files[k][0], t.files[k][1])], { type: 'image/webp' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) };
}
