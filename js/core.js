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
for (const [N, v] of [['POINT', 'point'], ['SPOT', 'spot']]) { const V = v[0].toUpperCase() + v.slice(1), s = THREE.ShaderChunk.lights_fragment_begin, a = s.indexOf(`i < NUM_${N}_LIGHTS; i ++`), E = '#pragma unroll_loop_end', e = s.indexOf(E, a) + E.length; if (a > 0) THREE.ShaderChunk.lights_fragment_begin = s.slice(0, a) + s.slice(a, e).replace(`NUM_${N}_LIGHTS`, `NUM_${N}_LIGHT_SHADOWS`) + `\n\tfor ( int k = NUM_${N}_LIGHT_SHADOWS; k < NUM_${N}_LIGHTS; k ++ ) { ${v}Light = ${v}Lights[ k ]; vec3 toL = ${v}Light.position - geometryPosition; if ( ${v}Light.distance > 0. && dot( toL, toL ) > ${v}Light.distance * ${v}Light.distance ) continue; get${V}LightInfo( ${v}Light, geometryPosition, directLight ); if ( directLight.visible ) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); }` + s.slice(e); }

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
void main(){vec2 w=(floor(gl_FragCoord.xy)*2.+1.5)*px;/* counted, not measured: with an odd width the middle of the picture lies between two dots, and rounding made a dark line there */float d=texture2D(tD,w).r;if(d>=.99999){gl_FragColor=vec4(1.);return;}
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
export const lampsMax = () => quality.level === 'low' ? 8 : quality.id === 'phone' ? 12 : quality.level === 'high' ? 20 : 14;
export function lampPool(s, n, far, decay, col = 0xffa04e) { return [...Array(n)].map(() => { const l = new THREE.PointLight(col, 0, far, decay); l.position.set(0, -99, 0); s.add(l); return l; }); }
// However many lamps there are, only the nearest of them can be real lights. Where their circle ends they have faded to nothing, so nobody ever sees one coming on. put(l, lamp, i) gives the light its colour and says how bright it is.
export function nearLamps(P, L, c, dt, R, put) {
  // candles that stand close together are one light; whatever moves about (a lamp in somebody's hand) stays by itself
  if ((P.gt9 = (P.gt9 || 0) - dt) < 0 || P.gn9 !== L.length) { P.gt9 = .7; P.gn9 = L.length; const H = []; for (const p of L) { const o = p.o9; if (o && (Math.abs(o[0] - p.x) + Math.abs(o[1] - p.y) + Math.abs(o[2] - p.z) > .03)) p.mv9 = 1; p.o9 = [p.x, p.y, p.z]; p.g9 = null; if (!(p.k > 0) || p.beat || p.mv9) { H.push(p); continue; } const q = H.find(q => q.k > 0 && !q.beat && !q.mv9 && q.col === p.col && Math.abs(q.y - p.y) < .6 && Math.hypot(q.x - p.x, q.z - p.z) < 1.3); if (q) p.g9 = q; else H.push(p); } P.H9 = H; }
  for (const p of P.H9) p.s9 = p.k; for (const p of L) if (p.g9) p.g9.s9 += p.k;
  const n = P.length, a = P.at9, jump = !a || Math.hypot(a[0] - c.x, a[1] - c.y, a[2] - c.z) > 6, far = P.pref?.(c); if (far) for (const p of P.H9) { const t = far(p); p.r9 = jump || p.r9 === undefined ? t : damp(p.r9, t, 1.4, dt); } P.at9 = [c.x, c.y, c.z];
  const N = P.H9.map(p => [p, (p.r9 || 1) * Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) / (p.k === undefined ? 1 : clamp(Math.sqrt(p.s9), .55, 1.35))]).sort( /* a weak one drops out sooner */(a, b) => a[1] - b[1]), cut = Math.min(R, N[n] ? N[n][1] : R), W = new Map(); P.cut9 = cut;
  for (let i = 0; i < n && N[i] && N[i][1] < cut; i++) W.set(N[i][0], smooth(cut, cut * .68, N[i][1]));
  for (const l of P) { const u = l.userData; if (!u.q9) continue; if (W.has(u.q9)) { u.f9 = W.get(u.q9); W.delete(u.q9); u.w9 = Math.min(1, u.w9 + dt * 3); } else { u.w9 -= dt * 3; if (jump || u.w9 <= 0) u.q9 = null; } }
  const F = W.entries(); P.forEach((l, i) => { const u = l.userData; if (!u.q9) { const e = F.next().value; if (e) { u.q9 = e[0]; u.f9 = e[1]; u.w9 = jump ? 1 : 0; } } if (!u.q9) { l.intensity = 0; return; } l.position.copy(u.q9); l.intensity = put(l, u.q9, i) * (u.q9.k > 0 ? u.q9.s9 / u.q9.k : 1) * u.f9 * u.w9; });
}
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
export const input = { k: {}, hit: {}, x: 0, y: 0, dx: 0, dy: 0, down: false, rdown: false, press: false, release: false, rpress: false, wheel: 0, locked: false, wantLock: false, sens: 1, invert: false, drag: false, paused: true, lostAt: -1e9, touch: false, ax: 0, ay: 0, run: false, two: false, lift: 0, slow: 1, pad: '', dial: 0, px: 0, py: 0 }; // px, py: where the last press began. ax, ay: the thumb stick. two: a drag with two fingers. lift: how far above the finger a tool is held. pad: what the stick does at the bench. dial: how far a finger has turned the angle since the last frame
export const fingers = e => e.pointerType === 'touch' || (e.pointerType === 'pen' && input.touch); // touch.js looks after these
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '');
addEventListener('keydown', e => { if (typing(e)) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (e.code === 'F11' && full.can()) { e.preventDefault(); if (!e.repeat) full.toggle(); return; } if (e.code !== 'Escape') gestureAt = performance.now(); if (!e.repeat) input.hit[e.code] = true; input.k[e.code] = true; });
addEventListener('keyup', e => { input.k[e.code] = false; });
for (const n of ['keydown', 'keyup']) addEventListener(n, e => { if (e.code === 'Escape') escAt = n === 'keyup' ? performance.now() + 60 : performance.now() + 1500; }, true); // the browser takes the mouse away again if it is given back before Esc is let go
addEventListener('blur', () => { input.k = {}; input.down = input.rdown = false; });
addEventListener('pointermove', e => {
  if (fingers(e)) return;
  input.x = e.clientX / innerWidth * 2 - 1; input.y = -(e.clientY / innerHeight * 2 - 1);
  if (e.button >= 0 && e.pointerType === 'mouse') { /* a second button, while the first one is still held: for that there's no pointerdown and no pointerup */ if (e.buttons & [1, 4, 2][e.button]) { if (e.target === canvas) press9(e.button); } else let9(e.button); }
  if (input.rdown && !(e.buttons & 2)) input.rdown = false; /* some browsers never say that the right button was let go */
  if (away) { away = false; return; } input.turn = input.rdown || (!input.wantLock && (input.k.ShiftLeft || input.k.ShiftRight)); if (input.locked || input.turn || input.drag || loose() || (input.down && !input.wantLock)) { input.dx += clamp(e.movementX || 0, -200, 200); input.dy += clamp(e.movementY || 0, -200, 200); }
});
canvas.addEventListener('pointerdown', e => {
  if (fingers(e)) return;
  input.x = e.clientX / innerWidth * 2 - 1; input.y = -(e.clientY / innerHeight * 2 - 1);
  input.px = input.x; input.py = input.y; gestureAt = performance.now(); if (input.wantLock && !input.locked && !input.paused && e.button === 0) { requestLock(true); if (!input.lockFailed && !input.everLocked) return; }
  press9(e.button);
});
function press9(b) { if (b === 0) { input.down = true; input.press = true; if (input.lockFailed && input.wantLock) input.drag = true; } if (b === 1) input.hit.KeyZ = true; if (b === 2) { input.rdown = true; input.rpress = true; } }
function let9(b) { if (b === 0) { if (input.down) input.release = true; input.down = false; input.drag = false; } if (b === 2) input.rdown = false; }
addEventListener('pointerup', e => { if (fingers(e)) return; let9(e.button); });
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
// ---- sdf.js
export const sdf$ = (() => {
// Naive surface nets: turns a density grid into a smooth mesh. Positive is solid.

const buf = new Int32Array(80 * 80 * 80);
// D: Float32Array, dims [nx,ny,nz], cell range x0..x1 etc. Returns {pos,idx,nor} in grid units.
function surfaceNets(D, nx, ny, nz, x0, y0, z0, x1, y1, z1) {
  const pos = [], nor = [], idx = [], sx = x1 - x0 + 2, sy = y1 - y0 + 2, L = (x, y, z) => (x - x0 + 1) + (y - y0 + 1) * sx + (z - z0 + 1) * sx * sy; const X = 1, Y = nx, Z = nx * ny; const map = sx * sy * (z1 - z0 + 2) > buf.length ? new Int32Array(sx * sy * (z1 - z0 + 2)) : buf; let n = 0; const c = new Float32Array(8);
  for (let z = Math.max(0, z0 - 1); z < Math.min(z1, nz - 1); z++) for (let y = Math.max(0, y0 - 1); y < Math.min(y1, ny - 1); y++) { let i = x0 > 0 ? x0 - 1 : 0; let o = i + y * Y + z * Z; for (let x = i; x < Math.min(x1, nx - 1); x++, o++) {
    c[0] = D[o]; c[1] = D[o + X]; c[2] = D[o + Y]; c[3] = D[o + X + Y]; c[4] = D[o + Z]; c[5] = D[o + X + Z]; c[6] = D[o + Y + Z]; c[7] = D[o + X + Y + Z]; let m = 0; for (let k = 0; k < 8; k++) if (c[k] > 0) m |= 1 << k; if (m === 0 || m === 255) { map[L(x, y, z)] = -1; continue; }
    let px = 0, py = 0, pz = 0, e = 0; for (let k = 0; k < 12; k++) { const a = EA[k], b = EB[k]; if ((c[a] > 0) === (c[b] > 0)) continue; const t = c[a] / (c[a] - c[b]); px += (a & 1) + ((b & 1) - (a & 1)) * t; py += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; e++; } px /= e; py /= e; pz /= e; pos.push(x + px, y + py, z + pz);
    const gx = (c[1] - c[0]) * (1 - py) * (1 - pz) + (c[3] - c[2]) * py * (1 - pz) + (c[5] - c[4]) * (1 - py) * pz + (c[7] - c[6]) * py * pz, gy = (c[2] - c[0]) * (1 - px) * (1 - pz) + (c[3] - c[1]) * px * (1 - pz) + (c[6] - c[4]) * (1 - px) * pz + (c[7] - c[5]) * px * pz, gz = (c[4] - c[0]) * (1 - px) * (1 - py) + (c[5] - c[1]) * px * (1 - py) + (c[6] - c[2]) * (1 - px) * py + (c[7] - c[3]) * px * py, l = Math.hypot(gx, gy, gz) || 1; nor.push(-gx / l, -gy / l, -gz / l); map[L(x, y, z)] = n++;
  } }
  const q = (a, b, c2, d, f) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; if (f) idx.push(a, b, c2, a, c2, d); else idx.push(a, c2, b, a, d, c2); };
  for (let z = z0; z < Math.min(z1, nz - 1); z++) for (let y = y0; y < Math.min(y1, ny - 1); y++) for (let x = x0; x < Math.min(x1, nx - 1); x++) {
    const o = x + y * Y + z * Z, s = D[o] > 0; if (y > 0 && z > 0 && (D[o + X] > 0) !== s) q(map[L(x, y - 1, z - 1)], map[L(x, y, z - 1)], map[L(x, y, z)], map[L(x, y - 1, z)], s); if (x > 0 && z > 0 && (D[o + Y] > 0) !== s) q(map[L(x - 1, y, z - 1)], map[L(x - 1, y, z)], map[L(x, y, z)], map[L(x, y, z - 1)], s) || 0; if (x > 0 && y > 0 && (D[o + Z] > 0) !== s) q(map[L(x - 1, y - 1, z)], map[L(x, y - 1, z)], map[L(x, y, z)], map[L(x - 1, y, z)], s);
  }
  return { pos, nor, idx, n };
}
const EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];
return { surfaceNets };
})();
export const { surfaceNets: sdf$surfaceNets } = sdf$;
// ---- signs.js
export const signs$ = (() => {
// The signs of the spells: one line each, from -1 to 1. Made from a few shapes, so that sixty of them can all look different.
const PI = Math.PI, TAU = PI * 2, C = Math.cos, N = Math.sin;
const fan = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
// n: how many turns, points, waves or teeth
const SHAPE = {
  spiral: n => fan(Math.round(n * 9), t => { const a = t * n * TAU, r = .10 + .86 * t; return [C(a) * r, N(a) * r]; }),
  wave: n => fan(n * 6, t => [-.95 + 1.9 * t, .55 * N(t * n * TAU) * (.55 + .45 * N(t * PI))]),
  star: n => { const k = n === 5 ? 2 : n === 7 ? 3 : n === 6 ? 2.5 : 3; return fan(n === 6 ? 5 : n, (t, i) => { const a = PI / 2 + i * k * TAU / n; return [C(a) * .95, N(a) * .95]; }); },
  eight: n => fan(22, t => { const a = PI / 2 + t * TAU * .94; return n > 1 ? [N(a * 2) * .55 * (1 + .25 * N(a)), C(a) * .95] : [C(a) * .95, N(a * 2) * .55]; }),
  leaf: () => [[0, -.95], [-.42, -.50], [-.56, 0], [-.36, .52], [0, .92], [.36, .52], [.56, 0], [.42, -.50], [.08, -.72], [0, -.30], [0, .10], [0, .50]],
  bolt: n => fan(n * 2 + 1, (t, i) => [(i % 2 ? .52 : -.52) * (1 - .35 * t) + (t - .5) * .3, .95 - 1.9 * t]),
  square: n => { const p = [[0, 0]]; let x = 0, y = 0, d = 0, l = .26; for (let i = 0; i < n * 4; i++) { x += [1, 0, -1, 0][d] * l; y += [0, 1, 0, -1][d] * l; p.push([x, y]); d = (d + 1) % 4; if (i % 2) l += .26; } return p; },
  drop: () => [[0, .95], [-.30, .38], [-.60, -.18], [-.52, -.66], [0, -.92], [.52, -.66], [.60, -.18], [.36, .20], [.02, .18], [-.16, -.18], [0, -.46], [.20, -.30]],
  knot: () => fan(24, t => { const a = .5 + t * TAU * .95; return [(N(a) + 2 * N(2 * a)) * .33, (C(a) - 2 * C(2 * a)) * .33]; }),
  flower: n => fan(n * 8, t => { const a = t * PI * (n % 2 ? 1 : 2) * .97 + PI / 2 / n, r = N(n * (a - PI / 2 / n)) * .95; return [C(a) * r, N(a) * r]; }).slice(1),
  comb: n => { const p = []; for (let i = 0; i <= n; i++) { const x = -.85 + 1.7 * i / n; p.push([x, i % 2 ? -.55 : .55], [x + .85 / n, i % 2 ? -.80 : .80]); } return p; },
  hook: n => [[-.80, .86], [-.42, .20], [-.10, -.48], [.36, -.84], [.80, -.42], [.66, .12], [.22, .20], [.10, -.20], ...(n > 1 ? [[.40, -.42], [.52, -.16]] : [])],
  arch: n => fan(n * 8, t => { const k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, w = 1.9 / n; return [-.95 + (k + .5 - .5 * C(u * PI)) * w, -.7 + N(u * PI) * (1.05 + .4 * (k % 2))]; }),
};
// s: [shape, n, turn in degrees, flip, what is added at the end: '' | 'curl' | 'line' | 'back']
function sign([k, n = 1, rot = 0, flip = 0, tail = '']) {
  let p = SHAPE[k](n); const a = p[p.length - 1], b = p[p.length - 2], d = Math.atan2(a[1] - b[1], a[0] - b[0]);
  if (tail === 'curl') { let x = a[0], y = a[1], e = d; for (let i = 0; i < 6; i++) { e += .95; const l = .30 - i * .03; x += C(e) * l; y += N(e) * l; p.push([x, y]); } }
  if (tail === 'line') p.push([a[0] + C(d) * .36, a[1] + N(d) * .36], [a[0] + C(d) * .74, a[1] + N(d) * .74]);
  if (tail === 'back') { const e = Math.atan2(-a[1], -a[0]); p.push([a[0] + C(e + .5) * .42, a[1] + N(e + .5) * .42], [a[0] + C(e) * .95, a[1] + N(e) * .95]); }
  const R = rot * PI / 180; p = p.map(([x, y]) => { x = flip ? -x : x; return [x * C(R) - y * N(R), x * N(R) + y * C(R)]; }); // turned, and made to fit
  const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), s = 1.86 / Math.max(x1 - x0, y1 - y0); return p.map(([x, y]) => [Math.round((x - (x0 + x1) / 2) * s * 100) / 100, Math.round((y - (y0 + y1) / 2) * s * 100) / 100]);
}
return { sign };
})();
export const { sign: signs$sign } = signs$;
// ---- oldpic.js
export const oldpic$ = (() => {
// Pictures of the town as it was, taken in the game itself (testold.js makes art/old-*.webp, tools\pack-old.ps1 puts them into art/old.bin). They are 2.2 times as wide as high.
 
const P = {}; const WIDE = 1400 / 636;
function picture(k) { if (P[k]) return P[k]; const t = P[k] = new THREE.Texture(); t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.MirroredRepeatWrapping; pack('old').then(p => p?.bitmap(k)).then(b => { if (!b) { delete P[k]; return; } t.image = b; t.needsUpdate = true; }).catch(e => { delete P[k]; console.warn('old', k, e); }); return t; }
return { WIDE, picture };
})();
export const { WIDE: oldpic$WIDE, picture: oldpic$picture } = oldpic$;
// ---- strata.js
export const strata$ = (() => {
// The coloured layers of rock in the Stone Wood. The ground, the pillars and the cliff all ask here, so a layer goes on at the same height from one to the next.


const BANDS = [[1.22, .96, .70], [1.16, .60, .40], [1.26, 1.12, .92], [.92, .50, .42], [1.20, .82, .55], [.70, .52, .56], [1.28, 1.16, 1.0], [1.10, .52, .32], [1.18, .92, .66], [.84, .62, .60], [1.24, 1.02, .78], [1.02, .46, .34]];
const N = BANDS.length, at = y => y * 1.25 + .4 * Math.sin(y * 1.7), wrap = i => ((i % N) + N) % N;
// Its colour at a height, and how far it stands out there: hard layers stay, and soft ones are washed away
function layer(y, k = 1) { const h = at(y), i = Math.floor(h), f = smooth(.80, .97, h - i), a = BANDS[wrap(i)], b = BANDS[wrap(i + 1)]; return a.map((v, j) => (v * (1 - f) + b[j] * f) * k); }
function hard(y) { const h = at(y), i = Math.floor(h), f = smooth(.72, 1, h - i), q = j => (wrap(j) * 7 % 5) / 4; return clamp(q(i) * (1 - f) + q(i + 1) * f); }
const GLSL = /*glsl*/`
const vec3 SB[${N}]=vec3[${N}](${BANDS.map(c => `vec3(${c.map(v => v.toFixed(3)).join(',')})`).join(',')});
vec3 strata(float y){float h=y*1.25+.4*sin(y*1.7),i=floor(h),f=h-i;return mix(SB[int(mod(i,${N}.))],SB[int(mod(i+1.,${N}.))],smoothstep(.80,.97,f))*(.90+.18*sin(y*31.+2.*sin(y*7.)));}
`;
return { BANDS, layer, hard, GLSL };
})();
export const { BANDS: strata$BANDS, layer: strata$layer, hard: strata$hard, GLSL: strata$GLSL } = strata$;
// ---- folded.js
export const folded$ = (() => {
// Patterned metal: two bars that are welded on top of each other, folded again and again, twisted if you like, and etched, so that the layers show.
// A bar made like this carries ps, and so does everything that is made from it: { n: how often it was folded (2 to 5), w: how far it was twisted (0 to 1), s: seed, q: how well it was done, a, b: what the two bars were made of }.
// Only the rules are here. The look is in metal.js (folded), the work at the anvil in craft_steel.js, the page at the forge in steelbench.js. No imports, so that everybody can use it.
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const NMIN = 2, NMAX = 5;
// What the patterns are called: straight, twisted a little, twisted hard; and in each row two folds, three, four, five
const PATS = [['Driftwood', 'River', 'Rain', 'Mist'], ['Ribbon', 'Willow', 'Smoke', 'Silk'], ['Star', 'Feather', 'Thorn', 'Frost']], PALL = 12;
const twistOf = w => w < .1 ? 0 : w < .6 ? 1 : 2, patOf = ps => twistOf(ps.w) * 4 + lim(ps.n, NMIN, NMAX) - NMIN, patName = ps => PATS[twistOf(ps.w)][lim(ps.n, NMIN, NMAX) - NMIN];
const layers = n => 7 * 2 ** n; // seven strips lie on top of each other at the start
// How much more the workmanship is worth: up to about a third
const psWork = ps => ps ? .34 * [.62, .78, .92, 1][lim(ps.n, NMIN, NMAX) - NMIN] * (twistOf(ps.w) ? 1 : .92) * lim(ps.q * 1.2 - .2) : 0;
// How hard it is: more than the mixture would be, because one of the two holds the edge and the other one gives. h(comp): how hard a mixture is
const psHard = (it, h) => { const m = h(it.comp); return it.ps ? (m + (Math.max(m, h(it.ps.a), h(it.ps.b)) - m) * .5) * (1 + .08 * lim(it.ps.q)) : m; };
const psPow = ps => ps ? 1 + .08 * lim(ps.q) : 1; // and what its metals do for you when you wear it
const keepBar = b => !!(b.star || b.ps); // bars that nobody but you may use up
return { NMAX, NMIN, PALL, PATS, patName, patOf, twistOf, layers, psWork, psHard, psPow, keepBar };
})();
export const { NMAX: folded$NMAX, NMIN: folded$NMIN, PALL: folded$PALL, PATS: folded$PATS, patName: folded$patName, patOf: folded$patOf, twistOf: folded$twistOf, layers: folded$layers, psWork: folded$psWork, psHard: folded$psHard, psPow: folded$psPow, keepBar: folded$keepBar } = folded$;
// ---- shades.js
export const shades$ = (() => {
// What a metal does to glass: which colour comes out, what it is called, and how much it is worth. No pictures and no rules of the game in here.


// For every metal: how many grams make a full colour in one small pot (g), what the glass takes away from red, green and blue in a clear fire (c) and in a smoky one (s),
// o: how milky it gets, l: how much it shines by itself, r: how rare the colour is
const DYE = {
  fe: { g: 34, c: [.16, .40, 1.25], s: [1.15, .26, .62], r: .06 },
  cu: { g: 24, c: [1.40, .30, .16], s: [.13, 1.75, 1.60], r: [.20, .52] },
  sn: { g: 30, c: [.02, .02, .03], s: [.10, .10, .09], o: 1, r: .14 },
  ag: { g: 14, c: [.03, .20, 1.55], s: [.24, .78, 1.75], r: [.34, .24] },
  ro: { g: 15, c: [.05, .85, .42], s: [.16, 1.10, .85], r: .40 },
  au: { g: 8, c: [.07, 1.75, .92], s: [.62, 1.15, .50], r: [.70, .42] },
  co: { g: 9, c: [1.75, 1.18, .07], s: [1.70, 1.25, .10], r: .46 },
  pt: { g: 14, c: [.74, .72, .66], s: [.95, .98, .98], r: .34 },
  mg: { g: 14, c: [.95, .10, 1.15], s: [.70, .30, 1.35], r: .56 },
  ho: { g: 14, c: [.04, .40, 1.40], s: [.10, .75, 1.80], r: .60 },
  ms: { g: 14, c: [.60, .30, .05], s: [.75, .45, .12], o: .42, r: .66 },
  bs: { g: 16, c: [.03, .09, .30], s: [.10, .20, .42], o: .85, r: .62 },
  sy: { g: 14, c: [1.00, .46, .07], s: [1.10, .70, .20], r: .68 },
  be: { g: 15, c: [.32, .72, 1.30], s: [.55, .95, 1.40], r: .60 },
  eg: { g: 12, c: [.03, .66, 1.80], s: [.10, 1.20, 1.90], l: .30, r: .84 },
  ri: { g: 14, c: [.62, .14, .05], s: [.50, .20, .12], o: .18, l: .08, r: .88 },
  pk: { g: 13, c: [1.35, .24, .34], s: [.58, 1.50, .18], r: [.92, .98] },
  as: { g: 14, c: [.66, .76, .90], s: [.95, 1.05, 1.15], r: .74 },
  dk: { g: 10, c: [.98, 1.55, .60], s: [1.25, 1.60, 1.05], r: .92 },
  ls: { g: 14, c: [.42, .05, .26], s: [.52, .14, .40], l: .55, r: 1.02 },
  ev: { g: 14, c: [.02, .26, .95], s: [.08, .50, 1.20], l: .75, r: 1.08 },
  he: { g: 10, c: [.05, 2.10, 1.80], s: [.20, 2.20, 2.00], l: .12, r: 1.10 },
};
const DK = Object.keys(DYE), POT = 6, SOAP = 24; // pounds in a small pot, crowns for the glassmaker's soap in it
const PALE = [.10, .035, .055], two = (v, f) => Array.isArray(v) ? lerp(v[1], v[0], f) : v;

// m: grams of each metal, f: the fire, 0 smoky to 1 clear, k: how much of the green is still in it (0 none)
function brew(m, f = 1, k = 0) {
  const a = PALE.map((v, i) => v + [.85, .185, .365][i] * k); let o = 0, l = 0, r = 0, w = 0, mud = 0; const F = smooth(.30, .70, f), half = 1 - Math.abs(F * 2 - 1);
  for (const q in m) { const D = DYE[q]; if (!D || !(m[q] > 0)) continue; const n = m[q] / D.g, p = Math.pow(n, .85); for (let i = 0; i < 3; i++) a[i] += lerp(D.s[i], D.c[i], F) * p; o += (D.o || 0) * Math.min(1.4, p); l += (D.l || 0) * Math.min(1.2, p); const e = Math.min(1, n * 1.6); r = Math.max(r, two(D.r, F) * e) + (r && e > .3 ? .05 : 0); w += e; if (D.c !== D.s && Math.abs(D.c[0] - D.s[0]) > .5) mud = Math.max(mud, half * Math.min(1, n)); }
  if (mud) for (let i = 0; i < 3; i++) a[i] += mud * [.55, .35, .75][i]; // between the two fires it only gets brown
  for (let i = 0; i < 3; i++) a[i] = Math.round(clamp(a[i], .01, 6) * 100) / 100; o = Math.round(clamp(o) * 100) / 100; l = Math.round(clamp(l) * 100) / 100;
  const c = shine(a, .9), top = Math.max(...c), low = Math.min(...c), full = clamp((top - low) / Math.max(.05, top) * 1.15), light = smooth(.10, .42, top), b = light * lerp(.30, 1, Math.max(full, o * .9)) * (1 - .55 * mud), v = Math.round((1.10 + (w ? .10 + r * 1.25 : .10) * b) * 100) / 100;
  return { a, o, g: l, v, h: hue(a, o) };
}
// What the colour does to the work that goes into a piece. Colours from the upper mine add a third or so, and the ones from the deepest metals many times that: there is hardly any glass like it (measured against jewellery from the same depth, testecon.js perGlass)
const rareK = v => Math.pow(v, .45) * Math.exp(Math.min(2.05, 2.87 * Math.max(0, v - 1.85)));
// What is left of white light behind d of this glass
const shine = (a, d = 1) => a.map(v => Math.exp(-v * d));
function hsl(c) { const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn, l = (mx + mn) / 2; let h = 0; if (d > 1e-4) { h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; h = (h * 60 + 360) % 360; } return [h, mx > 0 ? d / mx : 0, l, mx]; }
// The family that people ask for: 'something blue'
const HUES = { clear: 'clear', white: 'white', grey: 'grey', black: 'almost black', brown: 'brown', red: 'red', pink: 'pink', orange: 'amber', yellow: 'yellow', green: 'green', turquoise: 'turquoise', blue: 'blue', violet: 'violet' };
function hue(a, o = 0) {
  const [h, s, , v] = hsl(shine(a, .9)); if (v < .16) return 'black'; if (s < .20) return o > .55 ? 'white' : v > .72 ? 'clear' : 'grey'; if (h < 14 || h >= 338) return s < .62 && v > .55 ? 'pink' : 'red'; if (h < 42) return v < .50 || s < .5 ? 'brown' : 'orange'; if (h < 68) return v < .42 ? 'brown' : 'yellow'; if (h < 155) return 'green'; if (h < 198) return 'turquoise'; if (h < 250) return 'blue'; return h < 300 ? 'violet' : 'pink';
}
// A plain name for it, as long as nobody has thought of a better one
function plainName(q) { const [, s, , v] = hsl(shine(q.a, .9)), n = HUES[q.h]; if (q.h === 'clear') return 'Clear'; if (q.h === 'white') return 'Milk white'; if (q.h === 'black') return 'Almost black'; if (q.h === 'grey') return v < .4 ? 'Dark smoke' : 'Smoke grey'; const t = q.o > .5 ? 'Milky ' : v < .34 ? 'Dark ' : s > .80 && v < .78 ? 'Deep ' : s < .42 ? 'Pale ' : ''; return t ? t + n : n[0].toUpperCase() + n.slice(1); }
// The colour of a thread or a splinter of it, lying on another glass
const skin = q => { const c = shine(q.a, .98); return c.map(v => Math.pow(lerp(v, .55 + .45 * v, (q.o || 0) * .8), 1) * .92); };
const css = c => `rgb(${c.map(v => Math.round(255 * Math.pow(clamp(v), 1 / 2.2))).join()})`;
// For a small patch in a list: how it looks when the light comes through
const patch = (q, d = 1) => css(shine(q.a, d).map(v => lerp(v, .9 * v + .06, q.o || 0)));
return { DYE, DK, POT, SOAP, brew, rareK, shine, hsl, HUES, hue, plainName, skin, css, patch };
})();
export const { DYE: shades$DYE, DK: shades$DK, POT: shades$POT, SOAP: shades$SOAP, brew: shades$brew, rareK: shades$rareK, shine: shades$shine, hsl: shades$hsl, HUES: shades$HUES, hue: shades$hue, plainName: shades$plainName, skin: shades$skin, css: shades$css, patch: shades$patch } = shades$;
// ---- smith.js
export const smith$ = (() => {
// A smith at the anvil: the hammer comes down on the bar, not on the air beside it. Everything here is measured from
// the feet of whoever works, in the space of their body: x to their left, y up, z the way they face.


const UP = V3(0, 1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), ma = new THREE.Matrix4(), mb = new THREE.Matrix4();
const frame = (q, x, y) => { const X = x.clone().normalize(), Z = V3().crossVectors(X, y).normalize(), Y = V3().crossVectors(Z, X); return q.setFromRotationMatrix(ma.makeBasis(X, Y, Z)); };

// Puts a fist where it has to be. T: the middle of the grip, H: the way the handle runs, away from the thumb's side of the hand. out: where the elbow would like to go.
function reach(p, s, T, H, out) {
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
class Smith {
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
return { reach, Smith };
})();
export const { reach: smith$reach, Smith: smith$Smith } = smith$;
// ---- brewlabel.js
export const brewlabel$ = (() => {
// The labels on your bottles: a colour, a picture, a border, the name of the drink and the name of the house. You put them together yourself, one for every drink.


const COL = [['Cream', '#efe4c6', '#4a2c18'], ['Bottle green', '#1f3d2c', '#e7cf86'], ['Dark red', '#5e1616', '#f0d9a0'], ['Night blue', '#1b2a4a', '#e6d8ae'], ['Black', '#17130f', '#d9b45e'], ['Sky', '#a9c6cf', '#23343c'], ['Amber', '#c98a2e', '#2e1607'], ['Rose', '#d9a3a0', '#4f1f24']];
const P = (x, pts, close = 1) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (close) x.closePath(); }, arc = (x, a, b, r, s = 0, e = 7) => { x.beginPath(); x.arc(a, b, r, s, e); };
// every picture is drawn around the middle, about 100 wide. f: fill, s: stroke in the second colour
const EMB = [
  ['Anchor', x => { x.lineWidth = 9; arc(x, 0, -40, 10); x.stroke(); P(x, [[0, -30], [0, 42]], 0); x.stroke(); P(x, [[-22, -16], [22, -16]], 0); x.stroke(); x.beginPath(); x.arc(0, 4, 40, .35, Math.PI - .35); x.stroke(); for (const s of [-1, 1]) { P(x, [[s * 47, 6], [s * 24, 14], [s * 42, 34]]); x.fill(); } }],
  ['Hops', x => { for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) { const w = [2, 2, 2, 1, 0][r]; if (Math.abs(i) > w) continue; x.beginPath(); x.ellipse(i * 13, -20 + r * 15, 10, 13, i * -.25, 0, 7); x.fill(); x.lineWidth = 2; x.save(); x.globalCompositeOperation = 'destination-out'; x.stroke(); x.restore(); } x.lineWidth = 5; P(x, [[0, -30], [6, -50]], 0); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 28, -40, 20, 9, s * .4, 0, 7); x.fill(); } }],
  ['Grapes', x => { for (let r = 0; r < 5; r++) for (let i = 0; i <= 4 - r; i++) { arc(x, (i - (4 - r) / 2) * 17, -14 + r * 14.5, 8); x.fill(); } x.lineWidth = 5; P(x, [[0, -20], [4, -46]], 0); x.stroke(); P(x, [[4, -30], [20, -52], [44, -44], [40, -24], [22, -22]]); x.fill(); }],
  ['Barrel', x => { x.lineWidth = 6; x.beginPath(); x.moveTo(-28, -44); x.quadraticCurveTo(-46, 0, -28, 44); x.lineTo(28, 44); x.quadraticCurveTo(46, 0, 28, -44); x.closePath(); x.stroke(); for (const y of [-26, 26]) { P(x, [[-35, y], [35, y]], 0); x.stroke(); } for (const a of [-12, 12]) { P(x, [[a, -42], [a * 1.25, 0], [a, 42]], 0); x.lineWidth = 3; x.stroke(); } }],
  ['Crown', x => { P(x, [[-46, -26], [-34, 26], [34, 26], [46, -26], [22, 0], [0, -40], [-22, 0]]); x.fill(); x.fillRect(-34, 32, 68, 9); for (const [a, b] of [[-46, -30], [0, -44], [46, -30]]) { arc(x, a, b, 6); x.fill(); } }],
  ['Bee', x => { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 30, -14, 26, 13, s * .5, 0, 7); x.lineWidth = 4; x.stroke(); } x.beginPath(); x.ellipse(0, 8, 17, 30, 0, 0, 7); x.fill(); x.save(); x.globalCompositeOperation = 'destination-out'; for (const y of [-4, 9, 22]) x.fillRect(-20, y, 40, 5); x.restore(); arc(x, 0, -28, 11); x.fill(); x.lineWidth = 3; for (const s of [-1, 1]) { P(x, [[s * 4, -36], [s * 14, -50]], 0); x.stroke(); } }],
  ['Ship', x => { P(x, [[-46, 16], [46, 16], [32, 38], [-32, 38]]); x.fill(); x.lineWidth = 5; P(x, [[0, 16], [0, -48]], 0); x.stroke(); x.beginPath(); x.moveTo(5, -42); x.quadraticCurveTo(44, -18, 36, 8); x.lineTo(5, 8); x.fill(); x.beginPath(); x.moveTo(-5, -34); x.quadraticCurveTo(-32, -14, -30, 8); x.lineTo(-5, 8); x.fill(); }],
  ['Moon and stars', x => { x.beginPath(); x.arc(-6, 0, 40, .7, Math.PI * 2 - .7); x.arc(14, 0, 30, Math.PI * 2 - .95, .95, true); x.fill(); for (const [a, b, r] of [[24, -16, 12], [36, 16, 8], [12, 14, 7]]) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - Math.PI / 2, w = i % 2 ? r * .42 : r; x[i ? 'lineTo' : 'moveTo'](a + Math.cos(q) * w, b + Math.sin(q) * w); } x.fill(); } }],
  ['Heart', x => { x.beginPath(); x.moveTo(0, 42); x.bezierCurveTo(-60, 0, -44, -46, -18, -40); x.bezierCurveTo(-6, -38, 0, -28, 0, -20); x.bezierCurveTo(0, -28, 6, -38, 18, -40); x.bezierCurveTo(44, -46, 60, 0, 0, 42); x.fill(); }],
  ['Copper', x => { x.beginPath(); x.moveTo(-40, 40); x.quadraticCurveTo(-48, 4, -14, -8); x.lineTo(-8, -26); x.lineTo(-14, -40); x.quadraticCurveTo(0, -56, 14, -40); x.lineTo(8, -26); x.lineTo(14, -8); x.quadraticCurveTo(48, 4, 40, 40); x.closePath(); x.fill(); x.lineWidth = 6; x.beginPath(); x.moveTo(10, -44); x.quadraticCurveTo(44, -50, 46, -14); x.stroke(); }],
];
const FRM = ['Plain', 'Double line', 'Corners', 'Rope'];
const first = k => { let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return { c: h % COL.length, e: (h >> 4) % EMB.length, f: (h >> 9) % FRM.length }; };
const fitText = (x, t, w, s, f) => { do { x.font = f.replace('#', s); s -= 2; } while (x.measureText(t).width > w && s > 12); };
function draw(c, L, name, house, year) {
  const x = c.getContext('2d'), w = c.width, h = c.height, [, bg, fg] = COL[L.c], u = w / 320; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,240,205,.13)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = fg; const m = 14 * u;
  if (L.f === 0) { x.lineWidth = 3 * u; x.strokeRect(m, m, w - 2 * m, h - 2 * m); } else if (L.f === 1) { x.lineWidth = 6 * u; x.strokeRect(m, m, w - 2 * m, h - 2 * m); x.lineWidth = 2 * u; x.strokeRect(m + 9 * u, m + 9 * u, w - 2 * m - 18 * u, h - 2 * m - 18 * u); } else if (L.f === 2) { x.lineWidth = 3 * u; const q = 30 * u; for (const [a, b, s, t] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { x.beginPath(); x.moveTo(a + s * q * 1.8, b); x.lineTo(a + s * q, b); x.quadraticCurveTo(a + s * q, b + t * q, a, b + t * q); x.lineTo(a, b + t * q * 1.8); x.stroke(); x.beginPath(); x.arc(a + s * 9 * u, b + t * 9 * u, 4.5 * u, 0, 7); x.fill(); } x.lineWidth = 2 * u; for (const y of [m, h - m]) { x.beginPath(); x.moveTo(m + q * 1.8, y); x.lineTo(w - m - q * 1.8, y); x.stroke(); } for (const a of [m, w - m]) { x.beginPath(); x.moveTo(a, m + q * 1.8); x.lineTo(a, h - m - q * 1.8); x.stroke(); } } else { x.lineWidth = 4 * u; const n = 26, step = (a, b, c9, d) => { const l = Math.hypot(c9 - a, d - b), k = Math.round(l / (12 * u)), dx = (c9 - a) / k, dy = (d - b) / k; for (let i = 0; i < k; i++) { x.beginPath(); x.moveTo(a + dx * i - dy * .32, b + dy * i + dx * .32); x.lineTo(a + dx * (i + 1) + dy * .32, b + dy * (i + 1) - dx * .32); x.stroke(); } }; void n; step(m, m, w - m, m); step(w - m, m, w - m, h - m); step(w - m, h - m, m, h - m); step(m, h - m, m, m); }
  const e = document.createElement('canvas'); e.width = e.height = Math.round(130 * u * 1.5); const q = e.getContext('2d'); q.fillStyle = q.strokeStyle = fg; q.lineCap = q.lineJoin = 'round'; q.translate(e.width / 2, e.height / 2); q.scale(u * 1.5, u * 1.5); EMB[L.e][1](q); x.drawImage(e, w / 2 - 65 * u, h * .10, 130 * u, 130 * u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg; fitText(x, name.toUpperCase(), w - 4.2 * m, 40 * u, 'bold #px "Alegreya SC", Georgia, serif'); x.fillText(name.toUpperCase(), w / 2, h * .635); x.lineWidth = 2 * u; x.strokeStyle = fg; x.beginPath(); x.moveTo(w * .3, h * .715); x.lineTo(w * .7, h * .715); x.stroke(); fitText(x, house, w - 4.2 * m, 23 * u, '#px "Alegreya SC", Georgia, serif'); x.fillText(house, w / 2, h * .775); if (year) { x.font = `italic ${17 * u}px Georgia, serif`; x.fillText(year, w / 2, h * .85); } return c;
}
const canvas9 = (L, name, house, year, w = 320) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * 1.22); return draw(c, L, name, house, year); };
const TX = new Map();
function texture(L, name, house, year) { const id = [L.c, L.e, L.f, name, house, year].join('|'); let t = TX.get(id); if (!t) { t = new THREE.CanvasTexture(canvas9(L, name, house, year, 256)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TX.set(id, t); if (TX.size > 24) { const [k, v] = TX.entries().next().value; v.dispose(); TX.delete(k); } } return t; }
// the paper on the bottle: a piece of a cylinder. r: how thick the bottle is, h: how high the label
function sticker(t, r = .0408, h = .088, a = 1.9) { const g = new THREE.CylinderGeometry(r, r, h, 20, 1, true, -a / 2, a), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .85 })); return m; }
return { COL, EMB, FRM, first, draw, canvas9, texture, sticker };
})();
export const { COL: brewlabel$COL, EMB: brewlabel$EMB, FRM: brewlabel$FRM, first: brewlabel$first, draw: brewlabel$draw, canvas9: brewlabel$canvas9, texture: brewlabel$texture, sticker: brewlabel$sticker } = brewlabel$;
// ---- regions.js
export const regions$ = (() => {
// The parts of the forest: what grows there, what it looks like underfoot, how light it is. Only data. What you may do there and how you get in is in woodland.js.
// trees: [kind, how often, smallest, largest]. marks: kinds that Gerda Holt marks for felling, with their weight. num: how many marked trees on one trip. hill: how steep. under: what covers the ground.
const G = (r, g, b) => [r, g, b];
const REG = [
  { id: 'near', n: 'The Near Wood', d: 'Birch and pine, a day\u2019s walk across for a slow person. The city took half of it in the Hunger Winter, and it has only just grown back.', trees: [['birch', 5, .8, 1.15], ['pine', 4, .8, 1.15], ['spruce', 2.2, .7, 1.05], ['cherry', .25, .8, 1]], marks: [['birch', 5], ['pine', 5]], num: 15, hill: 4.2, dens: .34, nodes: 8, grow: .8,
    ground: { grass: G(.86, 1.02, .66), litter: G(.82, .80, .74), mossy: .45 }, leaves: .35, under: [['grass', 5, 1, G(.85, 1, .62)], ['fern', 2.4, .95, G(.72, .92, .5)], ['tall', 2, 1, G(.95, 1, .62)], ['dandy', .8, 1, G(1, 1, 1)], ['celan', .7, 1, G(1, 1, 1)], ['sapling', .5, .9, G(.8, .95, .6)]], fog: .0065, sunK: 1, hemiAdd: 1, beasts: 0, music: 'wood' },
  { id: 'stand', n: 'The Long Stand', d: 'Oak, ash and wild cherry, planted in rows two hundred years ago for ships that were never built. There are boars.', trees: [['oak', 4.2, .85, 1.3], ['ash', 4, .85, 1.2], ['cherry', 1.7, .85, 1.15], ['birch', .7, .8, 1]], marks: [['oak', 4], ['ash', 4.5], ['cherry', 2.4]], num: 15, hill: 5, dens: .25, nodes: 9, grow: .78,
    ground: { grass: G(.80, .94, .58), litter: G(.84, .80, .72), mossy: .55 }, leaves: .62, under: [['grass', 3, 1, G(.8, .95, .58)], ['fern', 4, 1.1, G(.66, .86, .46)], ['bramble', 1.2, 1, G(.62, .8, .5)], ['shrub', .6, .8, G(.62, .78, .42)], ['celan', .8, 1, G(1, 1, 1)], ['nettle', .7, 1, G(.8, .9, .7)]], fog: .0085, sunK: .95, hemiAdd: .85, beasts: 1, music: 'wood' },
  { id: 'mere', n: 'The Mere', d: 'Willow and alder with their feet in black water. The oldest wood in the forest lies at the bottom of it.', trees: [['willow', 3.2, .8, 1.2], ['alder', 4.5, .8, 1.2], ['birch', .6, .7, 1]], marks: [['willow', 4], ['alder', 5]], num: 12, hill: 2.2, dens: .23, nodes: 9, grow: .82, wet: 1, water: { y: 0, c: G(.022, .030, .020), a: .9, k: .5 },
    ground: { grass: G(.68, .86, .52), litter: G(.75, .70, .60), soil: G(.62, .56, .46), mossy: .8, moss: G(.36, .56, .20) }, leaves: .4, under: [['reed', 4.5, 1, G(.9, .92, .58)], ['tall', 3, 1.15, G(.78, .92, .54)], ['grass', 2.5, 1, G(.72, .9, .52)], ['fern', 1.6, 1, G(.6, .82, .44)], ['shrub', .5, .9, G(.58, .72, .44)]], fog: .017, fogH: .05, fogC: G(.60, .68, .66), sunK: .72, hemiAdd: .8, beasts: 2, music: 'mere' },
  { id: 'burnt', n: 'The Burnt Hill', d: 'Lightning set it alight the summer before the Hunger Winter. Larch came back first, and then something red that nobody had seen here before.', trees: [['larch', 3.4, .75, 1.1], ['ember', 2.4, .8, 1.15], ['burnt', 3, .7, 1.4]], marks: [['larch', 5], ['ember', 3.2]], num: 13, hill: 11, dens: .21, nodes: 9, grow: .6,
    ground: { grass: G(1.0, .80, .48), litter: G(.52, .44, .40), soil: G(.42, .37, .35), rock: G(.62, .56, .54), mossy: .12, moss: G(.7, .5, .15) }, leaves: .7, rocks: .5, under: [['heath', 4, 1, G(1.1, .55, .62)], ['tall', 2.6, 1, G(1.15, .92, .5)], ['grass', 2, .9, G(1.05, .85, .5)], ['pinelet', .9, .9, G(1.2, .95, .45)]], fog: .0095, fogC: G(.80, .62, .50), sunK: 1.05, hemiAdd: .85, beasts: 3, music: 'burnt' },
  { id: 'dark', n: 'The Old Dark', d: 'Yew, holly and black walnut, so close together that there is hardly any day under them. Bring something to hit with.', trees: [['yew', 3.6, .85, 1.3], ['holly', 3, .8, 1.2], ['walnut', 2.2, .85, 1.2], ['giant', .42, .62, .82], ['spruce', 2.2, .9, 1.35]], marks: [['yew', 4], ['holly', 4], ['walnut', 3.2]], num: 13, hill: 6.5, dens: .35, nodes: 10, grow: .66, mood: { exposure: .8, sat: 1.02 },
    ground: { grass: G(.52, .66, .42), litter: G(.72, .64, .56), soil: G(.7, .62, .52), mossy: .95, moss: G(.30, .50, .16) }, leaves: .8, rocks: .25, under: [['fern', 5, 1.2, G(.48, .68, .38)], ['bramble', 2, 1.1, G(.44, .60, .40)], ['shrub', 1.1, 1, G(.42, .56, .34)], ['nettle', .6, 1.1, G(.6, .74, .55)]], fog: .021, fogC: G(.26, .34, .34), sunK: .42, hemiAdd: .42, hemiK: .7, envK: .5, dark: .7, beasts: 4, music: 'dark' },
  { id: 'heart', n: 'The Heartwood', d: 'Nobody has marked a tree here for a hundred years. The big ones were old when the city was a ford with a hut beside it.', trees: [['crown', 1.9, .8, 1.1], ['moon', 3.6, .85, 1.2], ['giant', .55, .8, 1.05], ['oak', .9, 1, 1.35]], marks: [['moon', 5], ['crown', 3]], num: 12, hill: 7, dens: .20, nodes: 11, grow: .82,
    ground: { grass: G(.70, .94, .62), litter: G(1.15, .92, .56), mossy: .85, moss: G(.36, .62, .24) }, leaves: .5, rocks: .15, under: [['fern', 4, 1.15, G(.60, .90, .55)], ['grass', 3, 1, G(.78, 1, .62)], ['celan', 1.6, 1.1, G(1.1, 1.05, 1.2)], ['tall', 1.6, 1.1, G(.85, 1, .7)], ['sapling', .6, 1, G(1.3, 1.05, .5)]], fog: .0125, fogC: G(.60, .68, .60), sunK: .9, hemiAdd: .8, beasts: 5, music: 'heart' },
  // The three behind the Heartwood each have something of their own that is built in a file of its own (wilds.js)
  { id: 'cliff', n: 'The Cliff Pines', d: 'Where the forest ends, the land drops straight into the sea. The pines on the edge have been bent by the wind for three hundred years.', trees: [['seapine', 6, .78, 1.12], ['heathpine', 1.1, .5, .8]], marks: [['seapine', 5]], num: 8, hill: 5.5, dens: .15, nodes: 7, grow: .74,
    ground: { grass: G(1.02, 1.0, .60), litter: G(.66, .68, .60), soil: G(.92, .82, .66), rock: G(1.02, .98, .92), mossy: .3, moss: G(.55, .60, .18) }, leaves: .28, rocks: .3, under: [['grass', 4.5, 1, G(1.02, 1.02, .58)], ['heath', 3.4, .95, G(.72, .50, 1.35)], ['tall', 2.6, 1, G(1.1, 1.02, .62)], ['dandy', .6, .9, G(1, 1, 1)], ['pinelet', .4, .8, G(.7, .95, .6)]], fog: .0026, fogH: .012, sunK: 1.12, hemiAdd: .95, beasts: 6, music: 'cliff' },
  { id: 'walks', n: 'The High Walks', d: 'These cedars were already old when Caldmere was three huts and a boat. People built decks round the trunks and hung bridges between them, because the work was up there.', trees: [['cedar', 5, .62, 1.06], ['spruce', 1.8, .7, 1.1], ['yew', .5, .7, 1]], marks: [['cedar', 5]], num: 6, hill: 3.4, dens: .30, nodes: 5, grow: 1.05,
    ground: { grass: G(.56, .78, .46), litter: G(.60, .50, .42), soil: G(.70, .60, .50), rock: G(.88, .92, .88), mossy: .75, moss: G(.40, .58, .15) }, leaves: .32, rocks: .1, under: [['fern', 5, 1.2, G(.80, 1.02, .68)], ['grass', 1.6, .9, G(.66, .92, .56)], ['pinelet', 1, 1.05, G(.62, .88, .56)], ['sapling', .4, .8, G(.7, .95, .6)]], fog: .0085, fogH: .045, sunK: .94, hemiAdd: .85, beasts: 6, music: 'walks' },
  { id: 'fern', n: 'The Fern Valley', d: 'It never gets cold here. Hot water comes out of the ground, and everything grows so fast that the path you cut this morning is gone by the evening.', trees: [['treefern', 6, .72, 1.25], ['iron', 1.9, .7, 1.05], ['king', .7, .7, 1]], marks: [['iron', 5], ['king', 2.6]], num: 8, hill: 3.0, dens: .30, nodes: 6, grow: 1.35, stream: 1,
    ground: { grass: G(.60, .95, .42), litter: G(.46, .50, .34), soil: G(.62, .50, .40), rock: G(.82, .86, .80), mossy: .9, moss: G(.36, .66, .12) }, leaves: .15, rocks: .12, under: [['bigfern', 6, 1, G(.84, 1.15, .58)], ['fern', 4, 1.3, G(.92, 1.20, .62)], ['shrub', .6, .9, G(.6, .95, .5)], ['grass', 1.0, 1, G(.62, 1, .50)], ['bramble', .7, .8, G(.7, 1, .5)]], fog: .012, fogH: .055, fogC: [.70, .80, .70], sunK: 1.0, hemiAdd: 1.0, beasts: 6, music: 'fern' },
  { id: 'winter', n: 'The Winter Wood', d: 'There is snow on this mountain all year round, and nobody knows why. The trees are frozen right through, and they ring like bells when the axe hits them.', trees: [['frost', 6, .62, 1.05], ['rime', 2.6, .7, 1.1]], marks: [['frost', 5], ['rime', 3.4]], num: 11, hill: 2.6, dens: .27, nodes: 6, grow: .30, snow: 1,
    ground: { grass: G(.9, .95, 1), litter: G(.8, .8, .8), soil: G(.62, .56, .50), rock: G(.62, .66, .72), mossy: 0, snow: 1 }, leaves: 0, rocks: .1, under: [['tall', 2.4, .9, G(1.5, 1.28, .92)], ['pinelet', 1.6, 1.1, G(.62, .78, .74)], ['heath', .9, .8, G(.95, .62, .50)], ['sapling', .35, .8, G(1.1, .62, .40)]], fog: .0042, fogH: .02, fogC: [.56, .68, .82], sunK: .52, hemiAdd: .10, envK: .30, mood: { exposure: .72, sat: 1.25 }, beasts: 7, music: 'winter' },
  { id: 'stonewood', n: 'The Stone Wood', d: 'A dry valley with striped hills. The water that comes out of the ground here has stone in it, and the trees have been drinking it for a very long time.', trees: [['agate', 5, .66, 1.1], ['opalw', 2.2, .7, 1.1]], marks: [['agate', 5], ['opalw', 3.4]], num: 10, hill: 5.2, dens: .17, nodes: 6, grow: .42,
    ground: { grass: G(1.55, 1.03, .70), litter: G(.92, .66, .42), soil: G(.96, .70, .48), rock: G(.92, .86, .80), mossy: 0, sand: 1, strata: 1 }, leaves: 0, rocks: 0, under: [['tall', 3.2, .8, G(2.7, 1.45, 1.0)], ['grass', 2.2, .9, G(2.4, 1.36, .9)], ['heath', .14, .9, G(1.0, .8, .7)], ['shrub', .30, .55, G(2.0, .84, 4.4)]], fog: .0040, fogC: [.86, .74, .60], sunK: 1.12, hemiAdd: .5, beasts: 6, music: 'stonewood' },
  { id: 'still', n: 'The Still Wood', d: 'There has always been a white patch in the middle of Gerda\u2019s map, and every path bends round it. Nothing moves in there, not even the air.', trees: [['still', 6, .64, 1.12]], marks: [['still', 5]], num: 7, most: 7, hill: 1.7, dens: .225, nodes: 6, grow: .40, dead: 1,
    ground: { grass: G(.74, .84, .74), litter: G(1.05, .40, .40), soil: G(.50, .42, .42), rock: G(.84, .86, .90), moss: G(.50, .58, .44), mossy: .95 }, leaves: .46, rocks: 0, under: [['grass', 1.2, .72, G(1.12, 1.22, 1.08)], ['fern', .8, .85, G(.66, .74, .66)], ['bigfern', .03, 1.0, G(.52, .62, .55)]], fog: .0105, fogH: .05, fogC: [.70, .72, .75], sunK: .60, hemiAdd: .85, envK: .75, mood: { exposure: 1.0, sat: .92 }, beasts: 4, music: 'still' },
];
const regOf = id => REG.findIndex(r => r.id === id);
return { REG, regOf };
})();
export const { REG: regions$REG, regOf: regions$regOf } = regions$;
// ---- trades.js
export const trades$ = (() => {
// One sheet for every trade. The character creator, the letter at the beginning, the small workshops, the board at the Commons Hall, the guild pages and the test robot all read from here. A new trade means a new sheet in this file, plus the craft itself.
// Only words and numbers in here, no imports, so that every other file may use it.
// n: what you are. one: with its article. g: the guild (guilds.js, 'gold' = the Goldsmiths). who: the person who teaches it. sign: the picture on the board outside (guildsigns.js). at: the small workshop in town, x, z and the way it faces. hard: 1 (easy) to 5, measured by the robot. why, day: for the creator. pay: what a minute of your own work should bring, the goldsmith is 100.
// letter: to whom it is written, what you did for the stranger nine winters ago, what he wrote about it on the last page of his notebook, and what the page is wrapped in.
const N = 0, S = Math.PI, E = Math.PI / 2, W = -Math.PI / 2;
const TRADE = {
  gold: { n: 'Goldsmith', one: 'a goldsmith', g: 'gold', who: 'josse', sign: 'ring', at: [41.9, -10.7, N], hard: 1, pay: 100,
    why: 'You make small pieces for good money. But the metal and the stones are expensive.', day: 'You have a bench, a little silver and one order.',
    letter: { to: 'To the goldsmith on the Sarn road,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. One man got out with a broken hand and walked over the pass until he couldn’t walk any further. You took him in and set his fingers with silver wire. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. I got out with a broken hand, and I walked until I couldn’t walk any further. A young goldsmith on the other side of the pass set my fingers with silver wire. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a polishing cloth. It is your own cloth. You bound his hand with it, the night he came over the pass.' } },
  mine: { n: 'Miner', one: 'wrapped in a polishing cloth. It is your own cloth. You bound his hand with it on the night when he came over the pass.', g: 'mine', who: 'bram', sign: 'pick', at: [66.5, -65.8, E], hard: 2, pay: 50,
    why: 'There’s always work, but it’s heavy and slow.', day: 'You have a pick, a mine that lets you in for nothing, and a hut whose back wall is the mountain.',
    letter: { to: 'To the miner who dug at the Old Adit,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit, and you dug a stranger out of the rubble with your bare hands. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. A miner dug me out with their bare hands. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a glove. It is your own glove. You lost it on the day when you dug him out.' } },
  clock: { n: 'Clockmaker', one: 'a clockmaker', g: 'clock', who: 'henrike', sign: 'clock', at: [49.4, -10.7, N], hard: 2, pay: 85,
    why: 'It pays well, but you have to work very exactly.', day: 'You have a small shop with a bench, and two watches that need repairing.',
    letter: { to: 'To the clockmaker who repaired a watch for nothing,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. That evening a stranger came into the shop where you were learning your trade. He was grey with dust, and his watch had stopped. You sat up all night and repaired it, and you wouldn’t take any money. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in, and my watch stopped. Somebody who was still learning the trade sat up all night and repaired it, and wouldn’t take any money. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a square of soft leather. It is your own leather. You wrapped his watch in it, so that the snow wouldn’t get in.' } },
  glass: { n: 'Glassblower', one: 'a glassblower', g: 'glass', who: 'astrid', sign: 'glass', at: [95.5, -104.5, W], hard: 2, pay: 75,
    why: 'Glass is quick to sell, but the fire costs money all day.', day: 'You have a small glass house with a lamp, and two orders for beads.',
    letter: { to: 'To the glassblower who came with a light,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit, and all the lamps went out. You were blowing lamp glasses in a hut down the road. You took the last one, which was still warm, and brought a light up to the mine. You went in further than anybody had told you to, and you led a stranger out by the hand. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in, and my lamp went out. Somebody from the glass hut came in with a light and led me out by the hand. I should have thanked them, but I could not get a word out.',
      find: 'rolled up in a lamp glass. It is your own work. There’s a bubble near the rim, and you remember that you were angry about it.' } },
  smith: { n: 'Blacksmith', one: 'a blacksmith', g: 'smith', who: 'sunniva', sign: 'anvil', at: [97, -76.4, W], hard: 3, pay: 65,
    why: 'The town always needs iron, but iron is expensive when you start.', day: 'You have a small forge, a bar of iron, and an order for nails.',
    letter: { to: 'To the smith who brought the iron bar,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. A stranger was trapped under a beam that nobody could lift. You ran up from the forge with an iron bar that was still too hot to hold, and you lifted the beam off his legs with it. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in, and a beam fell across my legs. A young smith came with an iron bar that was still hot, and lifted the beam off me. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a piece of leather. It is a strip of your own apron. You tore it off to hold the bar with.' } },
  wood: { n: 'Woodworker', one: 'a woodworker', g: 'wood', who: 'anselm', sign: 'plane', at: [55.5, 13, S], hard: 3, pay: 45,
    why: 'Wood costs very little, but you can’t ask much for what you make.', day: 'You have a workshop under half an old ship, with a bench and a lathe in it. You have ten boards, and two names on the slate.',
    letter: { to: 'To the woodworker who built the sledge,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. You were cutting props for the mine that week. There was a stranger who couldn’t walk, so you made a sledge out of two boards and pulled him down the hill through the snow. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. I couldn’t walk. Somebody who cut props for the mine made a sledge out of two boards and pulled me down the hill. I should have thanked them, but I could not get a word out.',
      find: 'tied up with a cord. It is your own cord, with your own knot in it. You tied him to the sledge with it, so that he wouldn’t fall off.' } },
  cloth: { n: 'Clothmaker', one: 'a clothmaker', g: 'cloth', who: 'florian', sign: 'spool', at: [92, -89, W], hard: 2, pay: 65,
    why: 'Cloth is cheap, and everybody needs clothes. But one good piece takes you half the morning.', day: 'You have a cutting table, cloth in three colours, and an order for an apron.',
    letter: { to: 'To the clothmaker who cut their best cloth in two,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit, and they carried out a stranger who was wet to the skin. You were on the road with a cart full of cloth. You took your best piece, cut it in two without measuring it, and wrapped him up in it. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. When they carried me out, I was wet to the skin. Somebody who had a cart full of cloth cut their best piece in two and wrapped me up in it. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in half a length of brown wool. It is your own cloth. The edge is crooked, because you didn’t measure it.' } },
  herb: { n: 'Apothecary', one: 'an apothecary', g: 'brew', who: 'bettany', sign: 'mortar', at: [57, -10.7, N], hard: 3, pay: 65,
    why: 'You get good prices, but you have to find out what works.', day: 'You have a herb shop on Linden Square, a garden that has grown into the house, and herbs for the first bottles.',
    letter: { to: 'To the one who gathered herbs on the hill,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. You were on the hill, looking for moss, and you found a stranger in the snow with his head cut open. You sat with him for three nights and changed the bandage every few hours. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. Somebody who gathered herbs on the hill found me in the snow, and sat with me for three nights. I should have thanked them, but I could not get a word out.',
      find: 'in a small linen bag that still smells of camomile. It is your own bag. You sewed it yourself, and not very well.' } },
  trade: { n: 'Merchant', one: 'a merchant', g: 'trade', who: 'gaunt', sign: 'scales', at: [41.6, 13, S], hard: 3, pay: 80,
    why: 'You can win or lose with every deal.', day: 'You have a storehouse full of other people’s crates, a cart, a few crowns, some salt and some candles.',
    letter: { to: 'To the pedlar who emptied the cart,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. You were on the road with everything that you owned on one cart, and there was a stranger lying in the snow. You threw half of your goods into the ditch, so that there was room for him. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. A pedlar found me by the road, and threw half of the goods into the ditch, so that there was room for me on the cart. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a piece of blue cloth. It is from your own cart. There’s still a price on it, in your handwriting.' } },
  brew: { n: 'Brewer', one: 'a brewer', g: 'brew', who: 'hamish', sign: 'tankard', at: [66.5, -73.2, E], hard: 4, pay: 50,
    why: 'You have to wait for days before you can sell what you’ve made.', day: 'You have an old cellar with one kettle, and a sack of malt.',
    letter: { to: 'To the brewer who was looking after the kettle,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. It was the coldest night of that year, and you were looking after a kettle in a shed at the foot of the hill. A stranger knocked. You gave him the warm place next to the fire, and you stood by the door yourself until morning. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. I would have frozen that night. But somebody was looking after a kettle in a shed. They gave me the warm place by the fire, and stood by the door until morning. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a malt sack. It is your own sack. You put it round his shoulders when he left.' } },
  inn: { n: 'Innkeeper', one: 'an innkeeper', g: 'cook', who: 'roz', sign: 'bed', at: [62.8, 13, S], hard: 4, pay: 45,
    why: 'You sell many small things, and food doesn’t keep for long.', day: 'You have a cookshop with two tables, a bed by the fire, and what goes into a pot of soup.',
    letter: { to: 'To the innkeeper who left the page empty,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. The inn where you worked was full of people who were waiting for news. A stranger came in by the back door, and he couldn’t pay. You gave him soup and your own bed, and you didn’t write it in the book. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. The inn was full of people who were waiting for news. Somebody gave me soup and their own bed, and didn’t write it in the book. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a napkin. It is from the inn where you used to work. You gave it to him with some bread in it.' } },
  farm: { n: 'Farmer', one: 'a farmer', g: 'farm', who: 'gudrun', sign: 'wheat', at: [48.6, 13, S], hard: 4, pay: 35,
    why: 'The prices are low, and you have to wait for the harvest.', day: 'You have a long thatched house with the stable under the same roof, a cart, and four strips of a field. One of them is ripe.',
    letter: { to: 'To the farmer with the warm barn,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. A stranger got out on the wrong side of the hill and fell down in your field. You put him in the hay next to the cow, because that was the warmest place you had, and you brought him milk for a week. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. I got out on the wrong side of the hill and fell down in a field. Somebody put me in the hay next to the cow, and brought me milk for a week. I should have thanked them, but I could not get a word out.',
      find: 'wrapped in a woollen scarf. It is your own scarf. You told your mother back then that the cow had eaten it.' } },
  delve: { n: 'Delver', one: 'a delver', g: 'delve', who: 'philippa', sign: 'lantern', at: [66.5, -89.1, E], hard: 5, pay: 75,
    why: 'You can come home rich, or with nothing at all.', day: 'You have an old sword, a lantern, and a house with a way down into the old cellars.',
    letter: { to: 'To the one with the rope,',
      did: 'You won’t know my name. Nine winters ago the roof came down in the Old Adit. You were down in the old cellars under the hill, where nobody is allowed to go. You heard somebody knocking on the other side of the wall. You broke through it, tied a rope round a stranger, and brought him out. He never told you who he was, and you were kind enough not to ask.',
      page: 'On my way up the roof fell in. I knocked on the rock, because there was nothing else that I could do. Then somebody knocked back. They came through the wall from the old cellars with a rope, and brought me out. I should have thanked them, but I could not get a word out.',
      find: 'tied up with the end of a rope. It is your own rope. You cut him loose with your knife when you were outside, because the knot was frozen.' } },
};
// Trades that are planned but can't be learned yet. Nothing in the game shows them except the empty house by the water
const LATER = {};
const KEYS = Object.keys(TRADE);
// The trade that somebody came to Caldmere with. Everybody who began before there was a choice was a miner
const cameAs = S => TRADE[S?.me?.tr] ? S.me.tr : 'mine';
// May you go down into the mine, and do the skills for it show? Miners always may. Everybody else once their name is in Bram's book (tally.js)
const pit9 = S => cameAs(S) === 'mine' || S?.pt9?.st === 4;
return { TRADE, LATER, KEYS, cameAs, pit9 };
})();
export const { TRADE: trades$TRADE, LATER: trades$LATER, KEYS: trades$KEYS, cameAs: trades$cameAs, pit9: trades$pit9 } = trades$;
// ---- tunes.js
export const tunes$ = (() => {
// The recordings, and where each of them is played. All of them are free of rights: CC0, or in the public domain. Nobody has to be named, and videos of the game may use them.
// f: the file in music/. n: what it is called. of: who wrote it. by: who plays. src: where it comes from (see credits in panels.js). g: evens out how loud the recordings are.
// v: the hand on the volume, one letter for every ten seconds: m leaves it alone, each letter after it lifts by one decibel, each before it lowers by one. Both are measured with labmusic.js.


const CH = 'Fr\u00e9d\u00e9ric Chopin', SCH = 'Franz Schubert', ME = 'Felix Mendelssohn', MO = 'Wolfgang Amadeus Mozart', BE = 'Ludwig van Beethoven', GR = 'Edvard Grieg', DV = 'Anton\u00edn Dvo\u0159\u00e1k', BO = 'Alexander Borodin', HA = 'Joseph Haydn', BA = 'Johann Sebastian Bach', BR = 'Johannes Brahms';
const CN = 'the Czech National Symphony Orchestra', MQ = 'the Musopen String Quartet', PP = 'Paul Pitman', KI = 'Kimiko Ishizaka';
const c = (f, n, g, v) => ({ f: 'chopin-' + f, n, of: CH, src: 'c', lic: 'CC0', g, v }), k = (f, of, n, by, g, v) => ({ f, n, of, by, src: 'k', lic: 'PD', g, v }), b = (f, n, g, v) => ({ f: 'bach-goldberg-' + f, n, of: BA, by: KI, src: 'g', lic: 'CC0', g, v });
const mu = (f, n, lic, g, v) => ({ f: 'mussorgsky-' + f, n, of: 'Modest Mussorgsky', by: 'the Skidmore College Orchestra', src: 'w', lic, g, v });
const TRACKS = {
  waltza: { f: 'chopin-waltz-a-minor', n: 'Waltz in A minor, B. 150', of: CH, by: 'Aya Higuchi', src: 'w', lic: 'CC0', g: 1.19, v: 'onmnnmlmlonmpp' },
  waltzb: { f: 'chopin-waltz-b-minor', n: 'Waltz in B minor, Op. 69 No. 2', of: CH, by: 'Olga Gurevich', src: 'w', lic: 'CC0', g: 1.57, v: 'onoomlnnmlnnmlllnnmlnn' },
  waltz69: c('waltz-69-1', 'Waltz in A flat major, Op. 69 No. 1', 1.7, 'nmnmnmnmmmlmmmooolnmlplmm'),
  waltz64: c('waltz-64-2', 'Waltz in C sharp minor, Op. 64 No. 2', 1.19, 'plnmolmnmnmmmnmnkomplnn'),
  noct9: c('nocturne-9-2', 'Nocturne in E flat major, Op. 9 No. 2', 1.21, 'nmomoonmnlmonmnmmooopmimqrqq'),
  noct72: c('nocturne-72-1', 'Nocturne in E minor, Op. 72 No. 1', 1.85, 'qpponmonmprpmmmkkjllmmonmpqq'),
  noct272: c('nocturne-27-2', 'Nocturne in D flat major, Op. 27 No. 2', 1.04, 'ppqoonmmnmpsqppmkkkklnpopkjlpppspqrrqq'),
  noct271: c('nocturne-27-1', 'Nocturne in C sharp minor, Op. 27 No. 1', 3.2, 'qqqpqoopqonoppmjjkmkknmkppnnpopqqsqq'),
  noct48: c('nocturne-48-1', 'Nocturne in C minor, Op. 48 No. 1', 1.23, 'urrqqrrrqnorrpqqopqnmkkjlmmmmmkkklmqqq'),
  rain: c('prelude-15', 'Prelude in D flat major, Op. 28 No. 15', 1.1, 'rrnpnpspsppmjnqqljmnnqllrssqqq'),
  satie: { f: 'satie-gymnopedie-1', n: 'Gymnop\u00e9die No. 1', of: 'Erik Satie', by: 'Robin Alciatore', src: 'w', lic: 'PD', g: 2.15, v: 'qmpnollkoqnnmnmmloo' },
  aria: b('aria', 'Goldberg Variations, Aria', 2.4, 'plnmlnmrmomomonlmmnmllonnnnmll'),
  gold13: b('13', 'Goldberg Variations, Variation 13', 1.9, 'nnmomlppnomlmmmmllnmnmmmmm'),
  gold25: b('25', 'Goldberg Variations, Variation 25', 2.26, 'pqqonmonqmommqrrponmnnomommpnolplnooolmkjpoompklonnmljjj'),
  morning: k('grieg-morning', GR, 'Morning, from Peer Gynt', CN, 1.07, 'rqqpmkklmlllponpqqqrsqn'),
  aase: k('grieg-aases-death', GR, '\u00c5se\u2019s Death, from Peer Gynt', CN, 2.25, 'qotrolmomlkkkmtssrtspsoruvqq'),
  king: k('grieg-mountain-king', GR, 'In the Hall of the Mountain King, from Peer Gynt', CN, .68, 'utrmlmmmm'),
  sch664: k('schubert-d664-andante', SCH, 'Sonata in A major, D. 664, Andante', PP, 1.24, 'onnmlnomnmpomlljoonmknnllmonqq'),
  sch784a: k('schubert-d784-allegro', SCH, 'Sonata in A minor, D. 784, Allegro giusto', PP, .61, 'trqnnlklplnqpqmopsrlkjkolppporrqnnlkklsqppnmortpmnsqq'),
  sch784b: k('schubert-d784-andante', SCH, 'Sonata in A minor, D. 784, Andante', PP, .9, 'poonpqmkimomnmoponnnoqq'),
  sch958: k('schubert-d958-adagio', SCH, 'Sonata in C minor, D. 958, Adagio', PP, 1.51, 'qporqrqqnomnklllnmoopqrqqlkilnnlmkloooorqrtmpqq'),
  lark1: k('haydn-lark-allegro', HA, 'String Quartet in D major, \u201cThe Lark\u201d, Allegro moderato', MQ, 1.3, 'ppoknklnnppolnllnnnnlmmmmpollmmoolmmoo'),
  lark3: k('haydn-lark-menuetto', HA, 'String Quartet in D major, \u201cThe Lark\u201d, Menuetto', MQ, 1.65, 'mmmmnlmmmmnnpnnnmlmnmmm'),
  scherzo: k('beethoven-quartet-scherzo', BE, 'String Quartet in B flat major, Op. 18 No. 6, Scherzo', MQ, 1.23, 'ommnlmmmlmonnmlmmmlnpnnnll'),
  amer3: k('dvorak-american-vivace', DV, '\u201cAmerican\u201d String Quartet, Molto vivace', MQ, 1.39, 'momlpolnlnnkmlpmlolnnolnn'),
  amer4: k('dvorak-american-finale', DV, '\u201cAmerican\u201d String Quartet, Finale', MQ, 1.18, 'pnpmmoonolnloosonponomnplnnnomljkkkk'),
  notturno: k('borodin-notturno', BO, 'String Quartet No. 2, Notturno', MQ, 1.08, 'nnopnmopnmnnmmomlllkjnmommmmjknpmkononlnlmnmmnpnnnoonnn'),
  steppes: k('borodin-steppes', BO, 'In the Steppes of Central Asia', CN, 1.47, 'vvwusrsssstrqtpqonliikmpooooopqoolllpqrpsrtuqq'),
  flute: k('mozart-magic-flute', MO, 'The Magic Flute, Overture', CN, .57, 'loqusrwtsmmmoqmonlmnptnmrttsmmllqommmlmll'),
  figaro: k('mozart-figaro', MO, 'The Marriage of Figaro, Overture', CN, .69, 'pnmlmpmnrpmpnmqmmrqqlllkk'),
  forty: k('mozart-40-finale', MO, 'Symphony No. 40 in G minor, Finale', CN, 1.05, 'nnnmmlnsqnnmppmmmmmnmmnspmnll'),
  hebrides: k('mendelssohn-hebrides', ME, 'The Hebrides, \u201cFingal\u2019s Cave\u201d', CN, 1.17, 'tnqnlmpppllspqqrpqsnjkkkmqprrqprqttnpmlsqmlkkmrqppsvuttsspmllmmllkloo'),
  storm1: k('mendelssohn-quartet-80-1', ME, 'String Quartet in F minor, Op. 80, Allegro vivace assai', MQ, 1.1, 'omnmomlmnnlmnopnlmoollklnnnmnmnmmmnooopnlklllll'),
  storm2: k('mendelssohn-quartet-80-2', ME, 'String Quartet in F minor, Op. 80, Allegro assai', MQ, .94, 'mmmmkmnpmklpopoomonplmmknoronn'),
  storm3: k('mendelssohn-quartet-80-3', ME, 'String Quartet in F minor, Op. 80, Adagio', MQ, 1.01, 'oonnmopqponmmmmomlnnomllmnkkmjmpmkknnnnllmppnooqq'),
  coriolan: k('beethoven-coriolan', BE, 'Coriolan Overture', CN, .9, 'noppnklosnnqnkmnplousponmnlopnoqnklmpotonllmnrvvqq'),
  egmont: k('beethoven-egmont', BE, 'Egmont Overture', CN, .76, 'splmmopmnoqrrqqssqmmomnpmmnrovumklnklllll'),
  brahms: k('brahms-symphony-1', BR, 'Symphony No. 1 in C minor, first movement', CN, 1.63, 'klllsrtqovqklntvxmmmnlnmllprqrnrqrrtnmlllnqpqpmmmllnrsusrolkkkklmmmrrsppqrusommlmlqoptoqmnn'),
  // the dark ones: for the cases, the locked house, and the level without a name
  bald: mu('bald-mountain', 'Night on Bald Mountain', 'PD', 1.06, 'qolnnpnlonuvtmoomlrplmpsrspolmnnqlnlklplllllrollljxywvuvxwuvstwwtvwxuttyuu'), gnomus: mu('gnomus', 'Gnomus, from Pictures at an Exhibition', 'CC0', 1.6, 'slmsnpoonommnqtni'), castle: mu('old-castle', 'The Old Castle, from Pictures at an Exhibition', 'CC0', 9, 'opnnonnonnllnomkmlpmklloolonn'), catacombs: mu('catacombs', 'Catacombs, from Pictures at an Exhibition', 'CC0', 1.8, 'pnmtmmqokpqq'), mortuis: mu('cum-mortuis', 'With the Dead in a Dead Language, from Pictures at an Exhibition', 'CC0', 12, 'pnmommllmnll'), baba: mu('baba-yaga', 'The Hut of Baba Yaga, from Pictures at an Exhibition', 'CC0', 1.41, 'nnlmmplxyyxttwpolmmnrn'),
  sch959: k('schubert-d959-andantino', SCH, 'Sonata in A major, D. 959, Andantino', PP, .65, 'rqrqqrporrqqprrporrpmmnlllkijinmqoprspqqqqppnqqqlprqqtt'), diss: k('mozart-dissonance-1', MO, 'String Quartet No. 19, \u201cDissonance\u201d, first movement', MQ, 1, 'slpnpomlopnrnmnlnmnmmmlmnlomlmlmlmnnkmnnmnmmlomokkqq'), malin: k('beethoven-malinconia', BE, 'String Quartet No. 6, \u201cLa Malinconia\u201d', MQ, 1.4, 'qqvtqqpqlmrpqplkmooollnmnlmmmmmnmkknrnnonolllnnokk'), pathet: k('tchaikovsky-pathetique-4', 'Pyotr Tchaikovsky', 'Symphony No. 6, \u201cPath\u00e9tique\u201d, last movement', CN, 1.8, 'qqspnqtrpstrptuxqopqmmlmmljkmopqpsupoqookjkjjmnrtstxpoorrrtrss'),
  vltava: k('smetana-vltava', 'Bed\u0159ich Smetana', 'The Moldau, from My Country', CN, .49, 'yyxwvvqpqomnponnnmmmmptprpmprrtxwuwtuttttsrsrrroloponnmllkkkkkolklkkmllkmpuypp'), scottish: k('mendelssohn-scottish-adagio', ME, 'Symphony No. 3, \u201cScottish\u201d, Adagio', CN, 1.36, 'rpqusruponrrrppkjkooonqolkmorppponqprpnjjjlpmnmonmprttmsrr'), easter: k('rimsky-russian-easter', 'Nikolai Rimsky-Korsakov', 'Russian Easter Festival Overture', CN, .77, 'utttvwwuuxsqqrtvwwvtuutwwqoqspllnlmmmlqnvrlosmmsvvvvvwwqqmlmomllnmmmnlrpqvyvmlnonnmnvmmkllkkkk'), tragic: k('brahms-tragic', BR, 'Tragic Overture', CN, 1.19, 'nmkllmmoomkmsqqqpnooonllllllmmlllmpportrprqqsssrqnpsqrrtsrrqoomlllmlmmmnlkllkntnpll'),
  winterb: k('brahms-symphony-3-allegretto', BR, 'Symphony No. 3 in F major, Poco allegretto', CN, 2.25, 'onmmmnnomllopnolnopqnnnmmnnnnomkloljj'), fernb: k('brahms-symphony-2-allegretto', BR, 'Symphony No. 2 in D major, Allegretto grazioso', CN, 1.27, 'rqnoqpsjkprrpljnnkpoooqmmronooo'), stoneb: k('brahms-symphony-4-andante', BR, 'Symphony No. 4 in E minor, Andante moderato', CN, .99, 'nossrqqpomorssqrollklrqqoqqrronorpppppqqlllkkjjkonnmoojklprqpqqmjlpp'), walkb: k('borodin-quartet2-allegro', BO, 'String Quartet No. 2, Allegro moderato', MQ, .92, 'nnnmllnnonmmmmkklnnnlmkmnnnnmmoonmnmllnkmonnmnlkllonptt'), eroica: k('beethoven-eroica-march', BE, 'Symphony No. 3, \u201cEroica\u201d, Funeral March', CN, 1.28, 'usrqposnppsqroqmpnqomoqnpntqpklopqqnkjlpusqpoonomklkkjllnspkkjmqonpnmopnmpollwvstsqmqqqqvvvoo'),
  anitra: k('grieg-anitra', GR, 'Anitra\u2019s Dance, from Peer Gynt', CN, 4.15, 'qpomolmpqpkmlnlmorokmmmm'), suk: k('suk-meditation', 'Josef Suk', 'Meditation on an Old Czech Hymn', CN, .87, 'rrpqomoqroopmmmnpqoppsrnonkkljkklllnopqss'), dumka: k('dvorak-dumka', DV, 'String Quartet No. 10, Dumka', MQ, 1.11, 'onmnmponmpkolnokpnmnnmlmmlmknonnolmnnlnlmmnmnoo'), romanza: k('dvorak-romanza', DV, 'String Quartet No. 10, Romanza', MQ, 1.29, 'pnmnonlnolomlonkknmnnmokmlpmonmnnlnpp'),
  // ten more, 29 December 2026: for the big fights, those halfway down, and the new places. Two of them begin where it gets going
  saltar: k('mendelssohn-italian-saltarello', ME, 'Symphony No. 4, \u201cItalian\u201d, Saltarello', CN, 1.13, 'nuqnlmmpsssmmlnstutssqnnmllrqllmkotsl'), moz40a: k('mozart-40-allegro', MO, 'Symphony No. 40 in G minor, first movement', CN, 1.05, 'tonllrqmommnqmllosmrrnnlllmrqlnmmmom'), eroS: k('beethoven-eroica-scherzo', BE, 'Symphony No. 3, \u201cEroica\u201d, Scherzo', CN, 1.45, 'skltmqrtllpnnooqpqppptssrtklomlk'), path3: k('tchaikovsky-pathetique-3', 'Pyotr Tchaikovsky', 'Symphony No. 6, \u201cPath\u00e9tique\u201d, third movement', CN, 1.13, 'uqontqnmonmlmnnonllmlmmmllmmlll'), brahms4: k('brahms-symphony-4-finale', BR, 'Symphony No. 4 in E minor, last movement', CN, .87, 'mnrrommnopommnompstqtvsxwuruttrtrrrtnkpllnmmloollllnosrsqnmmklkmkkk'),
  sch784c: k('schubert-d784-vivace', SCH, 'Sonata in A minor, D. 784, Allegro vivace', PP, .93, 'omolklmoooppmomllnqoopoopoonmlkpoomkjj'), amerL: k('dvorak-american-lento', DV, '\u201cAmerican\u201d String Quartet, Lento', MQ, 1.66, 'oonmponmpolllomlklkommmqmknopmknokknoppmnoponrvv'), diss2: k('mozart-dissonance-2', MO, 'String Quartet No. 19, \u201cDissonance\u201d, Andante cantabile', MQ, 1.15, 'nonlnnollrololnolomnomlnpokmksploppkkllmoolonrr'), fantimp: c('fantaisie-impromptu', 'Fantaisie-Impromptu, Op. 66', .69, 'rmmlmkkmnpoqoqqnnrqolmlnkklmqrtww'), noctcs: c('nocturne-c-sharp-minor', 'Nocturne in C sharp minor, B. 49', 1.1, 'prppmlkpolmlnrrlknmqruu'),
  boroA: k('borodin-quartet1-andante', BO, 'String Quartet No. 1, Andante con moto', MQ, 1.02, 'ppnnmmomloomlmomlnopomllnomlmlnonpnkooonokjlmkomnooo'), boroS: k('borodin-quartet1-scherzo', BO, 'String Quartet No. 1, Scherzo', MQ, 1.36, 'omnlmnmmmlnn'), moz421: k('mozart-k421-andante', MO, 'String Quartet No. 15 in D minor, Andante', MQ, 1.46, 'nmmnlnnonmmpnmnmoomnnlnoomlmmnoo'), storm4: k('mendelssohn-quartet-80-4', ME, 'String Quartet in F minor, Op. 80, Finale', MQ, .67, 'mmmpmnnmoqmmpmllprppqnlnnmpmollmmkmlkk'),
};
// Places first, then the fights: in the mines, in the dungeons, and one for each of those who are in charge down there
const PLAY = {
  title: ['morning'], city: ['waltza', 'waltz69'], night: ['noct9', 'noct72', 'noct272'], craft: ['aria', 'waltzb', 'satie', 'waltz64', 'sch664'], garden: ['lark1'], auction: ['figaro'],
  infirmary: ['lark1'], teahouse: ['waltz64', 'satie'], grocer: ['lark1', 'lark3'], myinn: ['waltza', 'waltz69', 'waltzb'], myinnup: ['satie'], brewhouse: ['lark3', 'waltza', 'morning'], brewcellar: ['noct72', 'romanza'], stillroom: ['satie', 'noct72', 'aria'], lamproom: ['noct72'], assay: ['aria', 'lark3'], guildhall: ['lark3', 'gold13'], chapel: ['aria'], wedding: ['notturno'], wedding2: ['morning'], wedding3: ['noct9'], feast: ['waltz69', 'amer3', 'waltza'], smithy: ['scherzo'], sm_smith: ['scherzo'], sm_wood: ['lark3', 'aria'], sm_clock: ['satie', 'waltz64'], sm_glass: ['aria', 'noct72'], sm_herb: ['satie', 'aria'], sm_brew: ['dumka', 'amer3'], sm_inn: ['amer3', 'dumka'], sm_trade: ['waltz64', 'aria'], sm_delve: ['satie', 'noct72'], sm_cloth: ['waltz64', 'lark1'], engine: ['amer4'], cellar: ['amer4'], sawshed: ['amer4'], tavern: ['amer3', 'dumka'], wlock: ['gold13', 'satie'], wfitter: ['lark3', 'waltz69'], wstove: ['amer3', 'waltza'], wcooper: ['dumka', 'lark3'], wpotter: ['satie', 'aria'], wtools: ['sch664', 'lark3'], wbuild: ['waltz69', 'amer3'], commons: ['waltz69'], library: ['gold13', 'diss2'], museum: ['notturno'], gallery: ['notturno'], heirwing: ['notturno'], guildrolls: ['lark3', 'gold13'], theatre: ['flute'], council: ['lark3'], clocks: ['sch664'], tower: ['gold25'],
  mine: ['steppes', 'rain', 'sch784b'], deep: ['hebrides', 'noct271'], under: ['sch958', 'noct48'], cellar9: ['anitra', 'rain', 'sch784b'], lostk9: ['king'], count: ['gold25'], choir: ['aase'], baths: ['diss2', 'satie'], ferry: ['amerL', 'noct48'], tower9: ['fantimp', 'sch664', 'gold25'], salt9: ['sch959', 'boroA', 'noct271'], forge: ['sch784a'], below: ['storm3'],
  lv12: ['boroA', 'steppes'], lv13: ['anitra', 'steppes', 'rain'], lv14: ['storm4', 'sch958'], lv18: ['suk', 'morning'], lv21: ['boroS', 'hebrides'], lv22: ['vltava', 'sch784b'], lv23: ['noct271', 'sch959'], lv24: ['scottish', 'steppes'], lv25: ['aase', 'sch784b'], // some of the mine levels have their own
  dunbook: ['moz421', 'gold13', 'satie', 'lark3'], dunwater: ['vltava', 'notturno', 'gold13'], dunhall: ['scottish', 'amer3', 'lark3', 'waltz69'], dunvault: ['gold13', 'satie'], dundark: ['aase', 'gold25'], dunfree: ['easter', 'romanza', 'lark3', 'gold13'], dun: ['romanza', 'gold13', 'notturno', 'satie', 'lark3'], hollin: ['lark1', 'morning'], farm: ['morning', 'lark1', 'lark3', 'waltz69'], shore: ['hebrides', 'satie', 'notturno', 'morning'], glassworks: ['aria', 'waltz69', 'lark3'], winroom: ['lark3', 'aria'], alder: ['walkb', 'romanza', 'lark3', 'morning'], dryboot: ['waltz69', 'amer3', 'dumka'], wood: ['morning', 'lark3', 'gold13'], mere: ['notturno', 'noct271'], burnt: ['steppes', 'hebrides'], dark: ['sch958', 'aase'], heart: ['gold25', 'flute'], cliff: ['hebrides', 'vltava', 'morning'], walks: ['walkb', 'romanza', 'lark3', 'notturno'], fern: ['fernb', 'anitra', 'flute', 'satie'], winter: ['winterb', 'satie', 'notturno', 'noct271'], stonewood: ['stoneb', 'steppes', 'anitra', 'aria'], middle: ['eroica'], joinery: ['waltz69'], manor: ['aria', 'amer3', 'noct9'], mlibrary: ['diss2', 'gold13', 'aria'],
  mother: ['storm1'], oldeel: ['brahms'], lighter: ['baba', 'gnomus'], therose: ['coriolan'], bellwether: ['path3'], themaw: ['tragic'],
  fight: ['king', 'storm2', 'eroS'], brawl: ['storm1', 'forty', 'moz40a'], semi9: ['saltar', 'eroS'], steward: ['coriolan'], toad9: ['baba', 'gnomus'], angler9: ['storm1'], mantis9: ['sch784c'], button9: ['bald', 'storm2'], cantor: ['egmont'], smith: ['brahms'], mill: ['noct271', 'sch784a'], oak: ['aase', 'gold25'], miller: ['egmont'], warden: ['coriolan'], roots: ['mortuis', 'catacombs'], foreman: ['tragic'],
  lodge: ['catacombs', 'mortuis'], hunted: ['gnomus', 'baba'], lodger: ['bald'], road: ['sch784a', 'gold25'], quarter: ['path3'], grey: ['castle', 'waltzb', 'sch958'], collection: ['forty'], other: ['hebrides', 'noct271', 'sch958'], tide: ['storm2'], stacks9: ['noctcs', 'noct271', 'gold25'], tome9: ['brahms4'], lowhall: ['catacombs', 'gold25'], halvard: ['bald'], wake: ['noct48'], wake2: ['morning'], nursery: ['satie'], after9: ['pathet'], locked: ['castle'], observ: ['sch959', 'diss'], gloves: ['satie', 'lark3'], tailor: ['lark3', 'satie'], archive: ['gold13', 'gold25'], cistern: ['mortuis', 'aase'], round: ['sch664', 'aria'], round2: ['aria', 'sch664'], golems: ['gold25', 'aria'], sleepers: ['malin', 'mortuis'], crack: ['diss', 'sch959'], pocket: ['notturno', 'mortuis'],
};
// How far the hand has turned the volume, t seconds in
function ride(T, t) { const v = T.v; if (!v) return 1; const u = clamp(t / 10 - .5, 0, v.length - 1), i = Math.floor(u), a = v.charCodeAt(i) - 109, z = i + 1 < v.length ? v.charCodeAt(i + 1) - 109 : a; return 10 ** ((a + (z - a) * (u - i)) / 20); }
return { TRACKS, PLAY, ride };
})();
export const { TRACKS: tunes$TRACKS, PLAY: tunes$PLAY, ride: tunes$ride } = tunes$;
// ---- ownpat.js
export const ownpat$ = (() => {
// Cloth of your own: what you weave, print or stitch becomes a picture of 256 dots that goes on and on over the cloth.
// An entry of the library (S.cl9.pw): { id, k: 'w' woven | 'p' printed | 'e' stitched, n: its name, T: [across, along] in metres, r: how it repeats, ... }
// All of them lie in one stack of pictures (TEX), and the cloth in figure.js reads it. Layer 0 holds their sizes, layer 1 the one that you are working on right now.
// A cloth says p: 31 when it has a pattern of your own, and d is its number then. This file knows nothing of the game: LIB.get is set by state.js.


const OWN = 31, N = 256, TRY = 1, LIB = { get: () => null, mine: null, dyed: () => 0 };
const entry = id => id === TRY ? LIB.mine : LIB.get(id);

// ---------- weaving ----------
// Which thread lies on top where thread i along the cloth meets thread j across it, and after how many threads that starts again
const WEAVES = [
  ['Plain', 2, (i, j) => (i + j & 1) === 0, 'Over one, under one. Every thread can be seen.'],
  ['Twill', 4, (i, j) => (i - j & 3) < 2, 'Over two, under two, one further each time. It makes slanting lines.'],
  ['Herringbone', 32, (i, j) => ((i & 16 ? i + j : i - j) & 3) < 2, 'Twill that changes its mind every few threads.'],
  ['Basket', 4, (i, j) => ((i >> 1) + (j >> 1) & 1) === 0, 'Two threads at a time, like a basket.'],
  ['Diamonds', 32, (i, j) => { const a = Math.abs((i & 31) - 16), b = Math.abs((j & 31) - 16); return (a + b & 3) < 2; }, 'The lines run together and apart again.'],
  ['Corded', 4, (i, j) => (i + j & 3) !== 0, 'The threads along the cloth cover the others, so stripes stay pure.'],
];
const YARN = [[.0006, 'Fine'], [.0009, 'Normal'], [.0015, 'Thick']], MAXT = 256;
const count = L => L.reduce((a, q) => a + q[1], 0);
// The stripes as single threads. With m they run to the last stripe and back again, as in a tartan
const threads = (L, m) => { const o = []; for (const [c, n] of L) for (let i = 0; i < n; i++) o.push(c); if (m && L.length > 1) { const q = []; for (let k = L.length - 2; k > 0; k--) for (let i = 0; i < L[k][1]; i++) q.push(L[k][0]); o.push(...q); } return o; };
function full(L, m, per) { let t = threads(L, m).slice(0, MAXT); while (t.length % per) t.push(t[t.length - 1]); const one = t; while (t.length < 64) t = t.concat(one); return t; }
// e: { a: stripes along the cloth [[colour, how many threads]], b: stripes across it (nothing: the same), m: there and back, t: which weave, w: how thick the thread is }
function cloth9(e) { const W = WEAVES[e.t || 0], A = full(e.a, e.m, W[1]), B = full(e.b || e.a, e.m, W[1]), d = YARN[e.w ?? 1][0]; return { A, B, W, T: [A.length * d, B.length * d] }; }
const weaveT = e => cloth9(e).T;
// What its stripes do: 1 they run along the cloth, 2 across it, 3 both
const lines = e => e.k !== 'w' ? 0 : (new Set(e.a.map(q => q[0])).size > 1 ? 1 : 0) | (new Set((e.b || e.a).map(q => q[0])).size > 1 ? 2 : 0);

// What people would say that there is on it, for wishes like 'with flowers on it' (clothorders.js)
const SEEN = { 0: 'dots', 1: 'dots', 2: 'flowers', 3: 'flowers', 4: 'flowers', 8: 'stars', 9: 'stars', 12: 'hearts', 17: 'birds' }, CALLED = [[/flower|rose|tulip|dais|lil(y|ies)|popp|blossom|violet|clover|carnation|thistle/i, 'flowers'], [/star/i, 'stars'], [/heart/i, 'hearts'], [/bird|swallow|robin|owl|raven|crow\b|duck|goose|sparrow|dove|swan|heron|cockerel|magpie|jay\b/i, 'birds']]; const looks = id => { const e = entry(id); if (!e) return []; if (e.k === 'w') return [[], ['stripes'], ['stripes'], ['checks']][lines(e)]; return [...new Set([...e.L.filter(q => q[0] === 2).map(q => SEEN[q[2]]).filter(Boolean), ...CALLED.filter(q => q[0].test(e.n || '')).map(q => q[1])])]; };

// ---------- colours ----------
const LIN = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), ENC = new Uint8Array(4097).map((_, i) => { const c = i / 4096; return Math.round(255 * clamp(c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055)); });
const lin3 = h => [LIN[h >> 16 & 255], LIN[h >> 8 & 255], LIN[h & 255]], enc = v => ENC[Math.round(clamp(v) * 4096)];
const css = h => '#' + (h & 0xffffff).toString(16).padStart(6, '0');

function weave9(e, out) {
  const q9 = cloth9(e), W = q9.W, f = W[2], C = new Map(), col = c => { let v = C.get(c); if (!v) C.set(c, v = lin3(c)); return v; }, A = q9.A.map(col), B = q9.B.map(col), na = A.length, nb = B.length, sh = na <= 130, S = 2; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let r = 0, g = 0, b = 0; for (let q = 0; q < S * S; q++) { const u = (x + (q % S + .5) / S) / N * na, v = (y + ((q / S | 0) + .5) / S) / N * nb, i = u | 0, j = v | 0, up = f(i, j), c = up ? A[i] : B[j], t = up ? u - i : v - j, k = sh ? .74 + .30 * Math.sin(Math.PI * t) : 1; r += c[0] * k; g += c[1] * k; b += c[2] * k; }
    const o = (y * N + x) * 4, n = S * S; out[o] = enc(r / n); out[o + 1] = enc(g / n); out[o + 2] = enc(b / n); out[o + 3] = 255;
  }
}

// ---------- drawing ----------
// A drawing is a list of what you did, one after the other. Places run from 0 to 1 over the square, and a stroke may go over its edge by half of it
// [0, colour, width, points] a stroke; colour -1 takes away · [1, colour, x, y] pours colour in · [2, colour, which, x, y, size, turn in degrees] a stamp
const q12 = v => clamp(Math.round((v + .5) / 2 * 4095), 0, 4095), open = new WeakMap();
function pack(P) { let s = ''; for (let i = 0; i + 1 < P.length; i += 2) { const a = q12(P[i]), b = q12(P[i + 1]); s += String.fromCharCode(a >> 4, (a & 15) << 4 | b >> 8, b & 255); } return btoa(s); }
function unpack(s) { const B = atob(s), o = []; for (let i = 0; i + 2 < B.length; i += 3) { const x = B.charCodeAt(i), y = B.charCodeAt(i + 1), z = B.charCodeAt(i + 2); o.push((x << 4 | y >> 4) / 4095 * 2 - .5, ((y & 15) << 8 | z) / 4095 * 2 - .5); } return o; }
const points = op => { let P = open.get(op); if (!P) open.set(op, P = typeof op[3] === 'string' ? unpack(op[3]) : op[3]); return P; };
// What a stroke does on the other sides. Six numbers each, as for a canvas
const turn = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, .5 - .5 * c + .5 * s, .5 - .5 * s - .5 * c]; }, MX = [-1, 0, 0, 1, 1, 0], MY = [1, 0, 0, -1, 0, 1], ID = [1, 0, 0, 1, 0, 0], mul = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]], at = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const MIRROR = [['As I draw it', [ID]], ['Left and right', [ID, MX]], ['All four sides', [ID, MX, MY, mul(MX, MY)]], ['Three times round', [0, 1, 2].map(i => turn(i * Math.PI * 2 / 3))], ['Six times round', [0, 1, 2, 3, 4, 5].map(i => turn(i * Math.PI / 3))], ['Kaleidoscope', [0, 1, 2, 3].flatMap(i => [turn(i * Math.PI / 2), mul(turn(i * Math.PI / 2), MX)])]];
// How the squares lie next to each other. i, j: which neighbour; gives where its drawing stands, seen from this one
const REPEAT = [['Straight', (i, j) => [1, 0, 0, 1, i, j]], ['One half lower', (i, j) => [1, 0, 0, 1, i, j + (i & 1) * .5]], ['Like bricks', (i, j) => [1, 0, 0, 1, i + (j & 1) * .5, j]], ['Every other one upside down', (i, j) => i + j & 1 ? [-1, 0, 0, -1, i + 1, j + 1] : [1, 0, 0, 1, i, j]], ['Every other one mirrored', (i, j) => i & 1 ? [-1, 0, 0, 1, i + 1, j] : [1, 0, 0, 1, i, j]]];
// Going over the edge of the square: where you come in again
const wrap = [(x, y) => [x & 255, y & 255], (x, y) => [x & 255, (x < 0 || x > 255 ? y + 128 : y) & 255], (x, y) => [(y < 0 || y > 255 ? x + 128 : x) & 255, y & 255], (x, y) => x < 0 || x > 255 ? [clamp(x, 0, 255), 255 - y] : y < 0 || y > 255 ? [255 - x, clamp(y, 0, 255)] : [x, y], (x, y) => [clamp(x, 0, 255), y & 255]];

// The stamps, in a square from -1 to 1
const STAMPS = [
  ['Dot', 'M.8 0A.8 .8 0 1 1-.8 0A.8 .8 0 1 1 .8 0Z'], ['Ring', 'M.85 0A.85 .85 0 1 1-.85 0A.85 .85 0 1 1 .85 0ZM.52 0A.52 .52 0 1 0-.52 0A.52 .52 0 1 0 .52 0Z'],
  ['Flower', k => ring(5, a => petal(a, .30, .95, .36)) + hole(.17)], ['Daisy', k => ring(10, a => petal(a, .26, .96, .13)) + dot(.19)], ['Tulip', 'M0 .95C-.10 .55-.06 .35 0 .12C-.55 .10-.62-.45-.46-.92C-.34-.72-.22-.62-.14-.60C-.10-.78-.04-.90 0-.98C.04-.90 .10-.78 .14-.60C.22-.62 .34-.72 .46-.92C.62-.45 .55 .10 0 .12M.02 .72C.20 .30 .48 .26 .62 .30C.56 .52 .34 .74 .02 .80Z'],
  ['Leaf', 'M0-.95C.52-.50 .52 .25 0 .72C-.52 .25-.52-.50 0-.95ZM-.03 .60L-.035 .98L.035 .98L.03 .60Z'], ['Sprig', k => 'M-.03 .98L-.03-.70L.03-.70L.03 .98Z' + [[-.55, 1], [-.55, -1], [-.10, 1], [-.10, -1], [.35, 1], [.35, -1]].map(([y, s]) => petal(s * 1.05, .04, .58, .15, 0, y + .12)).join('') + petal(0, 0, .42, .14, 0, -.56)], ['Fern', k => 'M-.025 .98L-.015-.95L.015-.95L.025 .98Z' + Array.from({ length: 9 }, (_, i) => [1, -1].map(s => petal(s * 1.15, .02, .62 * (1 - i * .085), .075, 0, .74 - i * .185)).join('')).join('')],
  ['Star', k => star(5, .95, .40)], ['Sparkle', k => star(4, .98, .22)], ['Sun', k => star(12, .98, .62) + hole(.42) + dot(.34)], ['Moon', 'M.28-.90A.92 .92 0 1 0 .28 .90A.74 .74 0 1 1 .28-.90Z'],
  ['Heart', 'M0 .88C-1.25 .05-.95-.86-.46-.86C-.18-.86 0-.62 0-.44C0-.62 .18-.86 .46-.86C.95-.86 1.25 .05 0 .88Z'], ['Drop', 'M0-.95C.18-.48 .60-.05 .60 .36A.60 .58 0 1 1-.60 .36C-.60-.05-.18-.48 0-.95Z'], ['Diamond', 'M0-.95L.60 0L0 .95L-.60 0Z'], ['Square', 'M-.75-.75L.75-.75L.75 .75L-.75 .75Z'], ['Triangle', 'M0-.85L.90 .72L-.90 .72Z'],
  ['Bird', 'M-.95-.18C-.80-.40-.62-.46-.45-.40C-.30-.35-.20-.18-.06-.10C.12-.40 .42-.72 .86-.80C.72-.52 .66-.30 .50-.06C.66-.04 .84 .04 .98 .20C.74 .20 .58 .22 .42 .32C.22 .50-.10 .56-.38 .40C-.60 .28-.70 .02-.72-.14ZM-.56-.24A.045 .045 0 1 0-.565-.24Z'], ['Fish', 'M-.95 0C-.62-.46-.05-.50 .42-.08L.92-.46C.82-.14 .82 .14 .92 .46L.42 .08C-.05 .50-.62 .46-.95 0ZM-.58-.10A.06 .06 0 1 0-.585-.10Z'],
  ['Cat', 'M-.62-.95L-.34-.66C-.12-.74 .12-.74 .34-.66L.62-.95C.70-.55 .70-.25 .56 0C.90 .30 .86 .95 .50 .95L-.50 .95C-.86 .95-.90 .30-.56 0C-.70-.25-.70-.55-.62-.95ZM-.27-.32A.08 .08 0 1 0-.275-.32ZM.27-.32A.08 .08 0 1 0 .265-.32Z'], ['Boat', 'M-.92 .30L.92 .30C.78 .66 .56 .82 .34 .82L-.36 .82C-.60 .82-.80 .64-.92 .30ZM-.04 .20L-.04-.95C.34-.70 .62-.28 .72 .20ZM-.14 .20L-.14-.62C-.40-.36-.58-.10-.66 .20Z'],
  ['Mushroom', 'M-.90-.06C-.88-.60-.46-.92 0-.92C.46-.92 .88-.60 .90-.06C.56 .08 .36 .08 .20 .06C.18 .36 .24 .62 .32 .88C.12 .96-.12 .96-.32 .88C-.24 .62-.18 .36-.20 .06C-.36 .08-.56 .08-.90-.06ZM-.36-.50A.12 .12 0 1 0-.365-.50ZM.30-.36A.10 .10 0 1 0 .295-.36Z'], ['Key', 'M0-.95A.34 .34 0 1 1-.01-.95ZM0-.76A.15 .15 0 1 0 .01-.76ZM-.07-.28L.07-.28L.07 .50L.34 .50L.34 .64L.07 .64L.07 .76L.26 .76L.26 .90L.07 .90L.07 .96L-.07 .96Z'],
  ['Crown', 'M-.86 .66L-.94-.46L-.44-.02L0-.80L.44-.02L.94-.46L.86 .66Z'], ['Scroll', k => coil()], ['Wave', 'M-1-.10C-.75-.55-.35-.55 0-.10C.35 .35 .75 .35 1-.10L1 .20C.75 .65 .35 .65 0 .20C-.35-.25-.75-.25-1 .20Z'],
];
const F = v => v.toFixed(3), P2 = (x, y) => `${F(x)} ${F(y)}`, ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2)).join(''), dot = r => `M${F(r)} 0A${F(r)} ${F(r)} 0 1 1 ${F(-r)} 0A${F(r)} ${F(r)} 0 1 1 ${F(r)} 0Z`, hole = r => `M${F(r)} 0A${F(r)} ${F(r)} 0 1 0 ${F(-r)} 0A${F(r)} ${F(r)} 0 1 0 ${F(r)} 0Z`;
function petal(a, r0, r1, w, x = 0, y = 0) { const s = Math.sin(a), c = -Math.cos(a), q = (r, t) => P2(x + s * r - c * t, y + c * r + s * t); return `M${q(r0, 0)}C${q(r0 + (r1 - r0) * .25, w)} ${q(r1 * .92, w)} ${q(r1, 0)}C${q(r1 * .92, -w)} ${q(r0 + (r1 - r0) * .25, -w)} ${q(r0, 0)}Z`; }
function star(n, R, r) { return 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI, q = i % 2 ? r : R; return P2(Math.sin(a) * q, -Math.cos(a) * q); }).join('L') + 'Z'; }
function coil() { const A = [], B = []; for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * 9.2, r = .12 + .70 * t, w = .035 + .085 * t * (1 - t * .6), x = Math.cos(a) * r + .05, y = Math.sin(a) * r; A.push(P2(x * (1 + w / r), y * (1 + w / r))); B.unshift(P2(x * (1 - w / r), y * (1 - w / r))); } return 'M' + A.join('L') + 'L' + B.join('L') + 'Z'; }
const paths = []; const stamp = k => paths[k] ||= new Path2D(typeof STAMPS[k][1] === 'function' ? STAMPS[k][1]() : STAMPS[k][1]);

// Does the drawing of a neighbour reach into this square?
const inside = (m, x0, y0, x1, y1) => { const P = [at(m, x0, y0), at(m, x1, y0), at(m, x0, y1), at(m, x1, y1)]; return Math.max(...P.map(p => p[0])) > 0 && Math.min(...P.map(p => p[0])) < 1 && Math.max(...P.map(p => p[1])) > 0 && Math.min(...P.map(p => p[1])) < 1; };
function spread(e) { const R = REPEAT[e.r || 0][1], O = []; for (let i = -1; i <= 1; i++) for (let j = -2; j <= 2; j++) for (const q of MIRROR[e.M || 0][1]) O.push(mul(R(i, j), q)); return O; }
function pour(x, c, px, py, r) { // colour runs until it meets another one
  const I = x.getImageData(0, 0, N, N), D = I.data, g = wrap[r], sx = clamp(px | 0, 0, N - 1), sy = clamp(py | 0, 0, N - 1), s = (sy * N + sx) * 4, a0 = D[s + 3], q0 = [D[s], D[s + 1], D[s + 2]], M = new Uint8Array(N * N), same = i => Math.abs(D[i * 4 + 3] - a0) < 90 && (a0 < 60 || Math.abs(D[i * 4] - q0[0]) + Math.abs(D[i * 4 + 1] - q0[1]) + Math.abs(D[i * 4 + 2] - q0[2]) < 60), Q = [sy * N + sx]; M[Q[0]] = 1;
  while (Q.length) { const i = Q.pop(), x0 = i % N, y0 = i / N | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [u, v] = g(x0 + dx, y0 + dy), k = v * N + u; if (!M[k] && same(k)) { M[k] = 1; Q.push(k); } } }
  const C = [c >> 16 & 255, c >> 8 & 255, c & 255]; for (let i = 0; i < N * N; i++) { const o = i * 4; if (M[i] === 1) { D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = 255; continue; } const X = i % N, Y = i / N | 0; let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [u, v] = g(X + dx, Y + dy); if (M[v * N + u] === 1) { n = 1; break; } } if (!n || a0 > 200) continue; const a = D[o + 3] / 255; for (let k = 0; k < 3; k++) D[o + k] = Math.round(D[o + k] * a + C[k] * (1 - a)); D[o + 3] = 255; } x.putImageData(I, 0, 0);
}
// the thread of something stitched lies next to itself: fine lines across every stroke, and slanting ones over whatever is filled
function silky(x, draw, m, c, ang) { const h = mask9(); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, N, N); h.globalCompositeOperation = 'source-over'; draw(h, m); h.globalCompositeOperation = 'source-atop'; h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(hatch(ang), 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(h.canvas, 0, 0); }
const HT = {}, hatch = a => { if (HT[a]) return HT[a]; const c = HT[a] = document.createElement('canvas'); c.width = c.height = N; const h = c.getContext('2d'); h.lineWidth = 1.1; for (let i = -N * 2, k = 0; i < N * 2; i += 2.6, k++) { h.strokeStyle = k & 1 ? 'rgba(255,255,255,.20)' : 'rgba(0,0,0,.26)'; h.beginPath(); h.moveTo(i, 0); h.lineTo(i + Math.tan(a) * N, N); h.stroke(); } return c; };
let mk = null; const mask9 = () => { if (!mk) { const c = document.createElement('canvas'); c.width = c.height = N; mk = c.getContext('2d'); } return mk; };
function one(x, e, op, G) {
  const [t, c] = op, sew = e.k === 'e';
  if (t === 1) { const seen = new Set(); for (const m of G) { const [u, v] = at(m, op[2], op[3]); if (u < 0 || v < 0 || u >= 1 || v >= 1) continue; const k = (u * 64 | 0) + ':' + (v * 64 | 0); if (seen.has(k)) continue; seen.add(k); pour(x, c, u * N, v * N, e.r || 0); } return; }
  const col = c < 0 ? '#000' : css(c); x.globalCompositeOperation = c < 0 ? 'destination-out' : 'source-over';
  if (t === 2) { const [, , k, px, py, h, a] = op; for (const m of G) { if (!inside(m, px - h * 1.4, py - h * 1.4, px + h * 1.4, py + h * 1.4)) continue; const d = (y, g) => { y.setTransform(g[0] * N, g[1] * N, g[2] * N, g[3] * N, g[4] * N, g[5] * N); y.translate(px, py); y.rotate((a || 0) * Math.PI / 180); y.scale(h, h); y.fillStyle = col; y.fill(stamp(k), typeof STAMPS[k][1] === 'function' ? 'nonzero' : 'evenodd'); }; if (sew && c >= 0) silky(x, d, m, c, .7); else d(x, m); } x.setTransform(1, 0, 0, 1, 0, 0); return; }
  if (t === 3) { for (const g of G) silky(x, (y, m) => { y.setTransform(m[0] * N, m[1] * N, m[2] * N, m[3] * N, m[4] * N, m[5] * N); y.fillStyle = col; LIB.letter?.(y, op); }, g, c, .7); x.setTransform(1, 0, 0, 1, 0, 0); return; }
  const P = points(op), w = op[2], xs = [], ys = []; for (let i = 0; i + 1 < P.length; i += 2) { xs.push(P[i]); ys.push(P[i + 1]); } if (!xs.length) return; const b = [Math.min(...xs) - w, Math.min(...ys) - w, Math.max(...xs) + w, Math.max(...ys) + w];
  const d = (y, g) => { y.setTransform(g[0] * N, g[1] * N, g[2] * N, g[3] * N, g[4] * N, g[5] * N); y.lineCap = y.lineJoin = 'round'; y.lineWidth = w; y.strokeStyle = y.fillStyle = col; y.beginPath(); if (xs.length === 1) { y.arc(xs[0], ys[0], w / 2, 0, 7); y.fill(); return; } y.moveTo(xs[0], ys[0]); for (let i = 1; i < xs.length - 1; i++) y.quadraticCurveTo(xs[i], ys[i], (xs[i] + xs[i + 1]) / 2, (ys[i] + ys[i + 1]) / 2); y.lineTo(xs.at(-1), ys.at(-1)); y.stroke(); };
  for (const m of G) { if (!inside(m, ...b)) continue; if (sew && c >= 0) silky(x, d, m, c, -.5); else d(x, m); } x.setTransform(1, 0, 0, 1, 0, 0);
}
// Draws everything in the list, or only what is new since the last time
function paint(x, e, from = 0) { if (e.k === 'e' && LIB.sew) return LIB.sew(x, e); const G = spread(e); if (!from) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, N, N); } for (let i = from; i < e.L.length; i++) one(x, e, e.L[i], G); x.globalCompositeOperation = 'source-over'; }
// One more stroke on a drawing that has been painted already
function add(x, e, op) { if (e.k === 'e' && LIB.sew && e.L.at(-1) === op) return LIB.sew(x, e); one(x, e, op, e.k === 'e' ? op[0] === 3 ? MIRROR[0][1] : MIRROR[e.M || 0][1] : spread(e)); x.globalCompositeOperation = 'source-over'; }
let cv = null; const board = () => { if (!cv) { const c = document.createElement('canvas'); c.width = c.height = N; cv = c.getContext('2d', { willReadFrequently: true }); } return cv; };

// ---------- the stack of pictures ----------
const none = new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1); none.needsUpdate = true; const TEX = { value: none };
let data = null, cap = 0, fresh = 1; const drawn = new Map();
function room(n) { if (n < cap) return; const c = [4, 8, 16, 32, 64].find(k => k > n) || 64, d = new Uint8Array(N * N * 4 * c); if (data) d.set(data); data = d; cap = c; if (TEX.value !== none) TEX.value.dispose(); const t = new THREE.DataArrayTexture(d, N, N, c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; fresh = 1; t.onUpdate = () => { fresh = 0; }; t.needsUpdate = true; TEX.value = t; }
const size9 = v => clamp(Math.round(40 * Math.log2(clamp(v, .01, .8) / .01)), 0, 255);
const sizeT = e => e.k === 'w' ? weaveT(e) : [e.T || .12, e.T || .12];
// The picture of an entry as colours that are already thinned by how much they cover
function picture(e, out, x) { if (e.k === 'w') return weave9(e, out); const D = x.getImageData(0, 0, N, N).data; for (let i = 0; i < N * N * 4; i += 4) { const a = D[i + 3] / 255; out[i] = a ? enc(LIN[D[i]] * a) : 0; out[i + 1] = a ? enc(LIN[D[i + 1]] * a) : 0; out[i + 2] = a ? enc(LIN[D[i + 2]] * a) : 0; out[i + 3] = D[i + 3]; } }
// Puts an entry into its layer. ctx: a drawing that has been painted already
function put(id, e, ctx) {
  room(Math.max(id, 1)); const t = TEX.value, L = N * N * 4; if (!ctx && e.k !== 'w') { ctx = board(); paint(ctx, e); } picture(e, data.subarray(id * L, id * L + L), ctx); const [a, b] = sizeT(e); [size9(a), size9(b), e.k === 'w' ? 0 : e.r || 0].forEach((v, i) => { data[(i * N + id) * 4 + 3] = v; }); drawn.set(id, e);
  if (!fresh) { t.addLayerUpdate(0); t.addLayerUpdate(id); } t.needsUpdate = true;
}
// Somebody is about to show it: is its picture there, and is it still the right one?
function ready(id) { const e = entry(id); if (e && drawn.get(id) !== e) put(id, e); return id; }
// Another game has been loaded: the same numbers mean other patterns now
LIB.renew = () => { for (const id of [...drawn.keys()]) { const e = entry(id); if (e) { if (drawn.get(id) !== e) put(id, e); } else drawn.delete(id); } };
// The four numbers that the cloth keeps for its pattern. col(c): a colour as three of them
const bytes = (m, col) => !m.p ? [0, 0, 0, 0] : m.p === OWN ? [ready(m.d || TRY), 0, 0, 251] : [...col(m.d ?? 0xf0e8d8), m.p * 8 + (m.s ?? 3)];

// What a design looks like depends on the patterns as well, not only on their numbers. For pictures that are kept by name
function sig(g) { let t = ''; for (const k in g) { const m = g[k]; if (m?.p === OWN) { const e = entry(m.d); let h = 7; if (e) for (const c of JSON.stringify([e.a, e.b, e.m, e.t, e.w, e.L, e.M, e.r, e.T])) h = h * 31 + c.charCodeAt(0) | 0; t += '#' + h; } } for (const q of g.e || []) { const e = entry(q.n); let h = 5; if (e) for (const c of JSON.stringify([e.L, e.M, e.D])) h = h * 31 + c.charCodeAt(0) | 0; t += '~' + h; } return t; }

// ---------- on paper ----------
// A piece of the cloth as a picture for a button or a page: w, h in dots, k: how many metres it is wide, c: the colour of the ground
function swatch(e, w, h, k, c = 0xf1ece0, ctx) {
  const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), T = sizeT(e), s = document.createElement('canvas'); s.width = s.height = N; const y = s.getContext('2d'); if (e.k === 'w') { const I = y.createImageData(N, N); weave9(e, I.data); y.putImageData(I, 0, 0); } else if (ctx) y.drawImage(ctx.canvas, 0, 0); else paint(y, e); x.fillStyle = css(c); x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; if (e.k === 'e') { const a = Math.min(h * .92, T[0] / k * w); x.drawImage(s, (w - a) / 2, (h - a) / 2, a, a); return o; } /* embroidery stands by itself */
  // the square is brought to a whole number of dots first, otherwise you would see a thin line between one and the next
  const ev = v => Math.max(2, Math.round(v / 2) * 2), a = ev(T[0] / k * w), b = ev(T[1] / k * w), R = e.k === 'w' ? REPEAT[0][1] : REPEAT[e.r || 0][1], q = document.createElement('canvas'); q.width = a; q.height = b; const z = q.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(s, 0, 0, a, b); for (let i = 0; i * a < w + a; i++) for (let j = -1; j * b < h + b; j++) { const m = R(i, j); x.setTransform(m[0], m[1] * b / a, m[2] * a / b, m[3], m[4] * a, m[5] * b); x.drawImage(q, 0, 0); } return o;
}

// ---------- the shader ----------
const GLSL = `
uniform highp sampler2DArray tP;
vec4 own9(int id,vec2 cu,vec2 X,vec2 Y){vec3 q=vec3(texelFetch(tP,ivec3(id,0,0),0).a,texelFetch(tP,ivec3(id,1,0),0).a,texelFetch(tP,ivec3(id,2,0),0).a)*255.;vec2 T=.01*exp2(q.xy/40.),p=cu/T;int r=int(q.z+.5);
 if(r==1)p.y-=.5*mod(floor(p.x),2.);else if(r==2)p.x-=.5*mod(floor(p.y),2.);vec2 c=floor(p),f=p-c;if(r==3&&mod(c.x+c.y,2.)>.5)f=1.-f;if(r==4&&mod(c.x,2.)>.5)f.x=1.-f.x;
 return textureGrad(tP,vec3(f,float(id)),X/T,Y/T);}
`;
return { LIB, N, OWN, TRY, entry, WEAVES, MAXT, YARN, count, threads, cloth9, weaveT, lines, looks, css, pack, unpack, MIRROR, REPEAT, STAMPS, stamp, paint, add, TEX, sizeT, put, ready, bytes, sig, swatch, GLSL };
})();
export const { LIB: ownpat$LIB, N: ownpat$N, OWN: ownpat$OWN, TRY: ownpat$TRY, entry: ownpat$entry, WEAVES: ownpat$WEAVES, MAXT: ownpat$MAXT, YARN: ownpat$YARN, count: ownpat$count, threads: ownpat$threads, cloth9: ownpat$cloth9, weaveT: ownpat$weaveT, lines: ownpat$lines, looks: ownpat$looks, css: ownpat$css, pack: ownpat$pack, unpack: ownpat$unpack, MIRROR: ownpat$MIRROR, REPEAT: ownpat$REPEAT, STAMPS: ownpat$STAMPS, stamp: ownpat$stamp, paint: ownpat$paint, add: ownpat$add, TEX: ownpat$TEX, sizeT: ownpat$sizeT, put: ownpat$put, ready: ownpat$ready, bytes: ownpat$bytes, sig: ownpat$sig, swatch: ownpat$swatch, GLSL: ownpat$GLSL } = ownpat$;
