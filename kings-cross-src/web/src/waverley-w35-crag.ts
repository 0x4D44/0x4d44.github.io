// Waverley wave 35, city (C6, C1; both 27fa62cf city baselines: the Castle crag "smooth draped folds with dotted vertical strings of
// scrub", castle view x 480-1175, y 390-505, where R-wv3-a has broken jointed rock, ledges and grass shelves; owner's ruling 2026-12-02).
// The rock's relief is baked once into one small map and read with one or two samples, in place of wave 23-33's per-pixel columns
// (which stay for the far views): angular blocks at two sizes standing out and back, cut by ledges that wander, tilt and stop, lit from
// the screen's upper right as R-wv3-a's evening sun does, with the shadows they cast, grass on the ledges and scrub in the clefts.
import * as THREE from 'three';

/** ASSUMED form (after R-wv3-a), metres. `size` the map's reach along the face and up it, its foot at world y `y0`, `px` texels.
 *  `big`, `small`: the blocks' mean width, height and stand-out; `ledges` of them, `rise` m apart, standing `out` m. `light`: where
 *  the baked light comes from (along +x, up, out of the face). `shade` the rock's tone in shadow and in full light, as shares of the
 *  basalt tone. `grass`, `scrub` (linear) the ledges' turf and the clefts' bushes. `soften`: how far the coarse faces' own normals
 *  give way to one broad facing; `crest`, `tread` the tone's share under the wall foot (the fill is strongest there) and on up-facing rock, which
 *  the sun reaches, so neither out-shines the walls; `lit` the basalt fill's share; so the relief, not the mesh's facets, shades the rock; `night` the same for the flood. */
/** W38 C6/C1 (both 37a7706a city baselines: the crag "pale grey facet/shard plates with hard-edged olive patches painted on", castle view
 *  x 480-1175, y 385-505; R-wv3-a's rock darker, with grass and trees climbing into it): `paint` 0, the map's turf and scrub no longer
 *  painted on the rock (the drawn scrub clumps, waverley-crag-scrub, stay the green); `soften` .55 to .8, so the mesh's facets give way
 *  to one broad facing and the baked relief carries the light and shade; the lit end of `shade` 1.85 to 1.55, the pale plates' highlights
 *  cut while the shade is kept (MEASURED, wv3-a over its rock boxes: shadow rock (75,80,71), mid (113,115,97), neutral grey, no olive). */
export const CRAG_RELIEF={size:[256,60] as const,y0:20,px:[1024,240] as const,
 big:[6,11,3.4] as const,small:[2.2,5,.55] as const,ledges:{count:9,rise:6.4,out:2.4} as const,
 light:[-.62,.5,.6] as const,shade:[.6,1.55] as const,
 grass:[.1,.112,.042] as const,scrub:[.036,.046,.018] as const,paint:0,soften:.8,
 night:{soft:.42,face:1} as const,lit:.5,crest:.72,tread:.58} as const;

const clamp=(v:number)=>v<0?0:v>1?1:v,ease=(a:number,b:number,v:number)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
// a fixed table of 4096 random values: cheap, and the same on every run
const table=(()=>{let s=0x35c4a6;const t=new Float32Array(4096);for(let i=0;i<4096;i++){s=(s+0x6d2b79f5)|0;let r=Math.imul(s^s>>>15,1|s);r=r+Math.imul(r^r>>>7,61|r)^r;t[i]=((r^r>>>14)>>>0)/4294967296;}return t;})();
const rnd=(i:number,j:number,k:number)=>table[(Math.imul(i,73)^Math.imul(j,1259)^Math.imul(k,3571))&4095];
const noise=(x:number,y:number,k:number)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const a=rnd(i,j,k),b=rnd(i,j+1,k);return (a+(rnd(i+1,j,k)-a)*u)*(1-v)+(b+(rnd(i+1,j+1,k)-b)*u)*v;};
/** One size of angular blocks: the nearest cell's own tilted plane (m out of the face). */
const blocks=(u:number,v:number,[w,h,out]:readonly [number,number,number],k:number)=>{const x=u/w,y=v/h,i0=Math.floor(x),j0=Math.floor(y);let best=9,bi=0,bj=0,bx=0,by=0;
 for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){const dx=x-i-.1-.8*rnd(i,j,k),dy=y-j-.1-.8*rnd(i,j,k+1),d=dx*dx+dy*dy;if(d<best){best=d;bi=i;bj=j;bx=dx;by=dy;}}
 return out*(rnd(bi,bj,k+2)-.5+1.7*(rnd(bi,bj,k+3)-.5)*bx+1.2*(rnd(bi,bj,k+4)-.7)*by);};

/** The relief's texels, RGBA bytes, row 0 at the foot: R the light on the rock, G how open it is (clefts dark), B turf, A scrub. */
export function cragReliefTexels():Uint8Array{
 const C=CRAG_RELIEF,[W,H]=C.px,m=C.size[0]/W,L=C.ledges,h=new Float32Array(W*H),turf=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u0=x*m,v0=y*m;
  // bent a little (no ruled courses), and the blocks lean along the face by place
  const u=u0+2.2*(noise(u0/9,v0/9,11)-.5)+.5*(noise(u0/45,3.3,12)-.5)*v0+.5*(noise(u0/1.3,v0/1.3,13)-.5),v=v0+3*(noise(u0/11,v0/14,14)-.5)+.4*(noise(u0/1.1,v0/1.1,15)-.5);
  const gully=Math.abs(noise(u/13,v/60,16)-.5)*2;
  let z=3.2*Math.min(1,gully*2.2)+blocks(u,v,C.big,20)+blocks(u,v,C.small,30),g=0;
  for(let k=0;k<L.count;k++){
   const line=3+k*L.rise+9*(noise(u0/22,k*3.7,40)-.5)+3*(noise(u0/5,k*5.1,41)-.5)+1.6*(noise(u0/1.1,k*7.3,46)-.5),s=line-v0;if(s>9||s<-3)continue;
   const on=ease(.45,.6,noise(u0/13,k*2.9,42));if(on<=0)continue;
   if(s>0)z+=L.out*on*ease(0,1.2,s)*Math.exp(-s/3);
   // the turf: from a ragged lip down over the edge to a ragged top, thick and thin along the ledge, off some stretches
   const thick=3.6*on*ease(.5,.75,noise(u0/5.5,k*4.3,43)),rag=1.3*(noise(u0/.9,v0/.7,44)-.5)+1.6*(noise(u0/2.6,v0/2,45)-.5);
   g=Math.max(g,thick<.25?0:ease(-thick*.35+rag-.15,-thick*.35+rag+.15,-s)*(1-ease(thick*.6+rag-.15,thick*.6+rag+.15,-s)));}
  h[y*W+x]=z;turf[y*W+x]=g;}
 // openness: how far a texel stands over its neighbourhood's mean (two box blurs, wrapped along the face)
 const blur=(src:Float32Array,r:number)=>{const n=2*r+1,a=new Float32Array(W*H),b=new Float32Array(W*H);
  for(let y=0;y<H;y++){let s=0;for(let x=-r;x<=r;x++)s+=src[y*W+(x+W)%W];for(let x=0;x<W;x++){a[y*W+x]=s/n;s+=src[y*W+(x+r+1)%W]-src[y*W+(x-r+W)%W];}}
  const c=(y:number)=>y<0?0:y>=H?H-1:y;
  for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=a[c(y)*W+x];for(let y=0;y<H;y++){b[y*W+x]=s/n;s+=a[c(y+r+1)*W+x]-a[c(y-r)*W+x];}}return b;};
 const near=blur(h,4),far=blur(h,14),d=new Uint8Array(W*H*4),at=(x:number,y:number)=>h[(y<0?0:y>=H?H-1:y)*W+((x%W)+W)%W];
 const [lx,ly,lz]=C.light;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=y*W+x,z=h[o],gx=(at(x+1,y)-at(x-1,y))/(2*m),gy=(at(x,y+1)-at(x,y-1))/(2*m);
  // (a step between two blocks is a cleft's shadow on one side, never a bright line on the other)
  const k=Math.min(1,.9/(Math.hypot(gx,gy)||1)),sx=gx*k,sy=gy*k;let lit=Math.max(0,(-sx*lx-sy*ly+lz)/Math.sqrt(1+sx*sx+sy*sy));
  // the shadow the rock toward the light throws (a soft edge of about half a metre's height)
  let over=0;for(let s=1;s<=24;s+=s>6?2:1){const q=at(Math.round(x+s*lx),Math.round(y+s*ly))-z-s*m*lz;if(q>over)over=q;}
  lit=Math.min(lit,.82)*(1-.85*clamp(over/.5));
  const open=Math.min(.7,clamp(.62+.32*(z-near[o])+.13*(z-far[o]))),u=x*m,v=y*m,deep=far[o]-z;
  const bush=ease(.67,.73,noise(u/4,v/4.6,50)*.62+noise(u/1.1,v/1.1,51)*.38+.13*Math.max(-1.2,Math.min(1.6,deep)))*(1-turf[o]);
  d[4*o]=Math.round(255*clamp(lit));d[4*o+1]=Math.round(255*open);d[4*o+2]=Math.round(255*turf[o]);d[4*o+3]=Math.round(255*bush);}
 return d;
}
let map:THREE.DataTexture|undefined;
/** The relief as a mipmapped texture, built once, the first time a rock program is compiled. */
export function cragReliefTexture():THREE.DataTexture{
 if(map)return map;const [w,h]=CRAG_RELIEF.px,t=new THREE.DataTexture(cragReliefTexels(),w,h,THREE.RGBAFormat);
 t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;
 t.name='waverley-crag-relief';t.needsUpdate=true;return map=t;
}
const f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3( ${a.map(f).join(', ')} )`;
/** The GLSL both rock programs share: `cragReliefK` how far a point takes the relief (1 near, 0 past the basalt's far fade, whose programs then draw as
 *  before), and its colour. Laid on the x-y plane, which the castle view sees square on, so nothing stretches and no mesh facet cuts it;
 *  only a face turned nearly end-on to that view takes the z-y plane. `tone` the basalt's linear tone, `far` its fade. */
export function cragReliefGlsl(tone:readonly number[],far:readonly [number,number]):string{
 const C=CRAG_RELIEF,su=(1/C.size[0]).toFixed(6),sv=(1/C.size[1]).toFixed(6);
 return `uniform sampler2D cragReliefMap;
float cragReliefK = 0.0;
float cragReliefNear( vec3 w ) { return 1.0 - smoothstep( ${f(far[0])}, ${f(far[1])}, length( w - cameraPosition ) ); }
vec3 cragRelief( vec3 w, vec3 n ) {
 float v = ( w.y - ${f(C.y0)} ) * ${sv};
 vec4 r = mix( texture2D( cragReliefMap, vec2( w.x * ${su}, v ) ), texture2D( cragReliefMap, vec2( w.z * ${su} + 0.37, v ) ), smoothstep( 0.85, 0.97, abs( n.x ) ) );
 float dim = mix( 1.0, ${f(C.tread)}, smoothstep( 0.4, 0.7, n.y ) ) * mix( 1.0, ${f(C.crest)}, smoothstep( 51.0, 57.0, w.y ) );
 vec3 rock = ${v3(tone)} * mix( ${f(C.shade[0])}, ${f(C.shade[1])}, r.r ) * ( 0.35 + r.g );
 ${C.paint>0?`rock = mix( rock, ${v3(C.scrub)} * ( 0.5 + r.r + 0.5 * r.g ), ${f(C.paint)} * r.a );
 rock = mix( rock, ${v3(C.grass)} * ( 0.55 + 0.6 * r.r ), ${f(C.paint)} * r.b );`:'// W38: no turf or scrub painted on the rock (CRAG_RELIEF.paint)'}
 return dim * rock;
}`;
}
/** The crag's own normals eased `soften` of the way to one broad facing: the rock bulging north to the castle view, turned east and west at its ends. */
export const cragReliefNormal=(world:string)=>`{ vec3 reliefW = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
 vec3 broad = normalize( vec3( clamp( ( ${world}.x + 640.0 ) / 140.0, -0.8, 0.8 ), 0.0, -1.0 ) );
 reliefW = normalize( mix( reliefW, broad, ${f(CRAG_RELIEF.soften)} * cragReliefK * ( 1.0 - smoothstep( -0.3, 0.2, reliefW.z ) ) ) );
 normal = normalize( ( viewMatrix * vec4( reliefW, 0.0 ) ).xyz ); }`;
/** Both city baselines' "hard rock facets" by night (x 540-860, y 385-500): the flood's term for a face's facing, `night.soft` of the way to
 *  `night.face` on the rock. (The full suite: at .7 toward .4 a face square to the lamps fell to about .06, under the round-7 ruling's .1, waverley-city-monuments-r7.test.ts; so the
 *  dim faces are lifted toward the lit ones instead.) Night only. */
export const cragReliefNight=()=>`castleFace = mix(castleFace,${CRAG_RELIEF.night.face.toFixed(2)},${CRAG_RELIEF.night.soft.toFixed(2)}); // W35 C6: no facet plates on the floodlit rock (waverley-w35-crag.ts)`;
