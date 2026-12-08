// Wave 52, platform faces read at distance (both station baselines 18d8ca11, S3: "a soft, low-resolution texture smeared along its
// length; the joints barely register as coursing"): each block evened, each course lit along its top and shaded at its foot in bands
// a dressed block's 1-3 texel arris and bed line, each block its own tone, the grime at the toe, and by day the map's contrast laid back in the floored shade
// (web/src/waverley-facesharp-w52.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';
import {WAVERLEY_W51_FACEFIX,WAVERLEY_W51_FLOOR} from '../src/waverley-facefix-w51.ts';
import {WAVERLEY_W52_DECK,WAVERLEY_W52_FACESHARP,WAVERLEY_W52_MIP,WAVERLEY_W52_SHADE} from '../src/waverley-facesharp-w52.ts';

type Grad={stops:[number,string][];y:[number,number]};
type Rect={style:string|Grad;a:[number,number,number,number]};
let painted:Promise<Rect[]>|undefined;
/** The coursing map's fillRects, each with its fill (a string or the gradient, its stops and rows recorded), from a fresh module copy. */
const paint=()=>painted??=(async()=>{
 const rects:Rect[]=[];let style:string|Grad='';
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?(...c:number[])=>{const g:Grad&{addColorStop:(o:number,c:string)=>void}={stops:[],y:[c[1]??0,c[3]??0],addColorStop:(o,c)=>g.stops.push([o,c])};return g;}:(...a:number[])=>{if(k==='fillRect')rects.push({style,a:[a[0]??0,a[1]??0,a[2]??0,a[3]??0]});},
  set:(_,k:string,v)=>{if(k==='fillStyle')style=v as string|Grad;return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w52') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 return rects;
})();
const nums=(css:string)=>css.match(/[\d.]+/g)!.map(Number);
const grads=(rects:Rect[],rgb:string)=>rects.filter(r=>typeof r.style!=='string'&&r.style.stops[0]?.[1].startsWith(`rgba(${rgb},`)) as {style:Grad;a:[number,number,number,number]}[];

test('W52 S3 1: each block evened toward its course, then lit along its top and shaded at its foot; after wave 51\'s joints, before the pipe',async()=>{
 const rects=await paint(),F=WAVERLEY_W52_FACESHARP,mh=WAVERLEY_STATION_TEXTURES.coursing.px[1]/1.2;
 const blocks=rects.filter(r=>typeof r.style==='string'&&/^rgb\(/.test(r.style));
 assert.ok(blocks.length>=3*14.4/1.2,`${blocks.length} blocks in three courses`);
 const even=rects.filter(r=>typeof r.style==='string'&&r.style.endsWith(`,${F.even})`)&&blocks.some(b=>b.a.every((v,k)=>v===r.a[k])));
 assert.equal(even.length,blocks.length,'one evened tone over each block, on its own rect');
 // pass 3 (the p2 score: "block tone too even, too brown"): each block its own lightness about its course's greyed mean, never blue,
 // and a few sooted blocks (was: half way to the course mean, pulled .5 then .3)
 const TN=F.tone,lum=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!,ratios:number[]=[];
 for(const e of even){const b=blocks.find(k=>k.a.every((v,i)=>v===e.a[i]))!,o=nums(e.style as string);
  const course=blocks.filter(k=>k.a[1]===b.a[1]).map(k=>nums(k.style as string)),mean=[0,1,2].map(i=>course.reduce((s,c)=>s+c[i]!,0)/course.length);
  const y=lum(mean),grey=mean.map(v=>v+(y-v)*TN.grey),q=lum(o)/(lum(grey)*TN.gain);ratios.push(q);
  assert.ok(q>=(1-TN.light)*TN.soot.k-.02&&q<=1+TN.light+.02,`a block's lightness x${q.toFixed(3)} of its course`);
  assert.ok(o[2]!/o[0]!<=grey[2]!/grey[0]!*(1+.4*TN.warm)/(1-.4*TN.warm)+.01&&o[2]!<o[0]!,'warmer or a touch greyer, never blue');}
 const clean=ratios.filter(q=>q>=1-TN.light-.01),soot=ratios.length-clean.length,sd=Math.sqrt(clean.reduce((s,q)=>s+(q-1)**2,0)/clean.length);
 assert.ok(sd>=.04&&sd<=.08,`blocks vary about +-${(sd*100).toFixed(1)}% (uniform over +-${TN.light*100}%)`);
 assert.ok(soot>=1&&soot<=ratios.length*.25,`${soot} sooted blocks of ${ratios.length}`);
 assert.ok(TN.light>=.08&&TN.light<=.12,'+-8-12% lightness');
 const lit=grads(rects,F.lit.rgb),foot=grads(rects,F.foot.rgb).filter(r=>r.a[1]===r.style.y[0]);// the pipe's cast shares the colour, its gradient from the rect's far edge
 assert.equal(lit.length,blocks.length,'a lit band a block');assert.equal(foot.length,blocks.length,'a foot shade a block');
 blocks.forEach((b,i)=>{const [bx,by,bw,bh]=b.a,L=lit[i]!,S=foot[i]!;
  assert.ok(Math.abs(L.a[1]+L.a[3]-(by+bh))<1e-6&&L.style.y[0]===by+bh&&L.style.y[1]<L.style.y[0],'the lit band from the block\'s top (canvas rows run up the wall), fading down');
  assert.ok(S.a[1]===by&&S.style.y[0]===by&&S.style.y[1]>by,'the shade from its foot, fading up');
  assert.ok(L.a[0]===bx&&L.a[2]===bw&&S.a[0]===bx&&S.a[2]===bw,'over the block only, not the joints');
  // pass 3 re-pin (the p2 score: "each course reads as a rounded rail or log"; was >= .07 m each to survive the mips): a dressed
  // block's arris and bed line, 1-3 texels, the face flat between
  assert.ok(L.a[3]>=1&&L.a[3]<=3&&S.a[3]>=1&&S.a[3]<=3,`an arris ${L.a[3].toFixed(1)} and a bed line ${S.a[3].toFixed(1)} texels`);
  assert.equal(nums(L.style.stops[1]![1])[3],0);assert.equal(nums(S.style.stops[1]![1])[3],0);});
 const a=(r:{style:Grad})=>nums(r.style.stops[0]![1])[3]!;
 assert.ok(lit.every(r=>a(r)>=F.lit.alpha*F.vary[0]-1e-3&&a(r)<=F.lit.alpha+1e-3)&&new Set(lit.map(a)).size>3,'the lit band\'s strength each block\'s own');
 assert.ok(F.foot.alpha>F.lit.alpha,'the shade stronger than the light, so the map\'s mean is kept');
 const last=Math.max(...rects.map((r,k)=>typeof r.style==='string'&&r.style===`rgba(${WAVERLEY_W51_FACEFIX.joint.rgb},${WAVERLEY_W51_FACEFIX.joint.alpha})`?k:-1));
 const strap=rects.findIndex(r=>r.style==='#1f1c19');
 assert.ok(last>0&&strap>0,'wave 51\'s joints and the pipe\'s straps painted');
 for(const r of [...even,...lit,...foot]){const i=rects.indexOf(r);assert.ok(i>last&&i<strap,'over wave 51\'s joints, under the pipe');}
});

test('W52 S3 1: the grime kept as one band at the toe',async()=>{
 const rects=await paint(),T=WAVERLEY_W52_FACESHARP.toe,toe=grads(rects,T.rgb).filter(r=>r.style.y[0]===0);
 assert.equal(toe.length,1,'one toe band');const [r]=toe;
 assert.deepEqual(r!.a,[0,0,WAVERLEY_STATION_TEXTURES.coursing.px[0],T.h*WAVERLEY_STATION_TEXTURES.coursing.px[1]/1.2],'across the whole map, from the foot (canvas row 0)');
 assert.equal(nums(r!.style.stops[0]![1])[3],T.alpha);assert.equal(nums(r!.style.stops[1]![1])[3],0,'fading up the wall');
 assert.ok(T.h<=.4,'a band at the toe, not a wash');
});

test('W52 S3 1: by day the map\'s contrast laid back where wave 51\'s floor holds the shade up; the sunlit face untouched; not at night',()=>{
 const L=WAVERLEY_W51_FLOOR,S=WAVERLEY_W52_SHADE;
 // the shader's arithmetic: the floor, then the multiplier weighted by the floor's share of the light
 const aOf=(al:number)=>Math.min(L.clamp[1],Math.max(L.clamp[0],(al/L.mid)**L.exp));
 const out=(T:number,al:number)=>{const fl=L.k*Math.cbrt(T**3+(L.F*aOf(al))**3),s=Math.min(1,L.k*L.F*aOf(al)/fl)**3,m=Math.min(S.clamp[1],Math.max(S.clamp[0],(al/S.mid)**S.gamma));return fl*m**s;};
 // a joint 1.5x the block's albedo (linear), both lit by the same light
 const ratio=(I:number)=>out(I*S.mid*1.5,S.mid*1.5)/out(I*S.mid,S.mid);
 const shade=ratio(.05),sun=ratio(1.2);
 assert.ok(shade>=1.2,`in the roof's shadow a joint 1.5x the block reads ${shade.toFixed(3)}x (wave 51's floor alone: ${(L.k*Math.cbrt((.05*S.mid*1.5)**3+(L.F*aOf(S.mid*1.5))**3)/(L.k*Math.cbrt((.05*S.mid)**3+(L.F*aOf(S.mid))**3))).toFixed(3)}x)`);
 assert.ok(Math.abs(sun-1.5)<.01,`in the sun the map's own contrast, unchanged: ${sun.toFixed(3)}`);
 assert.ok(Math.abs(out(.05*S.mid,S.mid)/(L.k*Math.cbrt((.05*S.mid)**3+(L.F*aOf(S.mid))**3))-1)<1e-9,'the map\'s mean albedo keeps the shade\'s level');
 for(let I=.01;I<2;I*=1.2)assert.ok(out(I*1.05*S.mid,S.mid)>out(I*S.mid,S.mid),'in order: more light, lighter');
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-faces') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 const compile=()=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(t,undefined as never);return t.fragmentShader;};
 glow.setLevel(0);const day=compile();glow.setLevel(1);const night=compile();glow.setLevel(0);
 assert.equal(day.split('waverley-w30-facesharp-begin').length,2,'by day, once');
 const f=day.indexOf('waverley-w30-facefloor-end'),b=day.indexOf('waverley-w30-facesharp-begin'),e=day.indexOf('#include <envmap_fragment>');
 assert.ok(f>0&&f<b&&b<e,'after wave 51\'s floor, before the envmap and tone map');
 assert.ok(day.includes(`/ ${S.mid.toFixed(4)}, ${S.gamma.toFixed(4)})`),'the map\'s contrast at gamma about its mean');
 assert.ok(!night.includes('facesharp')&&!night.includes('w52'),'nothing of it after dark');
 assert.match(m.customProgramCacheKey(),/waverley-w52-facesharp/);
 const deck=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 assert.doesNotMatch(deck.customProgramCacheKey(),/facesharp/,'the faces only, not the deck');
});

test('W52 S3 3: the darker flags and the stains pulled in again after wave 51\'s clip, before wave 50\'s grade, day and night',()=>{
 const K=WAVERLEY_W52_DECK.keep;assert.ok(K>=.4&&K<=.7,'pulled in, still darker than the deck');
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 for(const level of [0,1]){glow.setLevel(level);
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);glow.setLevel(0);const fs=t.fragmentShader;
  const a=fs.indexOf('waverley-w51-deck-end'),k=fs.indexOf('// waverley-w52-deck'),g=fs.indexOf('w49Dev *= w49Dev < 0.0 ? w50G : 1.0;');
  assert.ok(a>0&&a<k&&k<g,`after wave 51's clip, before wave 50's grade (level ${level})`);
  assert.equal(fs.split('// waverley-w52-deck').length,2,'laid once');
  assert.ok(fs.includes(`w49Dev *= w49Dev < 0.0 ? ${K.toFixed(4)} : 1.0; w49Gs *= ${K.toFixed(4)};`),'the darker deviation and the stains scaled');}
});

test('W52 S3 pass 2: the map twice as fine, each block\'s ends shaded so the perpends hold minified, and by day the map sampled finer',async()=>{
 const T=WAVERLEY_STATION_TEXTURES.coursing;assert.deepEqual([...T.px],[2048,256],'twice wave 33\'s 128 up the face; 2048 along it, WebGL2\'s guaranteed limit (waverley-furniture.test.ts:118; was 3072 in pass 2-3)');
 assert.ok(T.px[0]*T.px[1]*4*4/3<=2.8e6,'about 2.8 MB with its mips (BASE 1.05 MB; pass 2-3 4.2 MB)');
 const rects=await paint(),F=WAVERLEY_W52_FACESHARP,E=F.end,mh=T.px[1]/1.2;
 const blocks=rects.filter(r=>typeof r.style==='string'&&/^rgb\(/.test(r.style)),ends=grads(rects,E.rgb);
 assert.equal(ends.length,2*blocks.length,'both ends of every block');
 blocks.forEach((b,i)=>{const [bx,by,bw,bh]=b.a,[l,r]=[ends[2*i]!,ends[2*i+1]!];
  assert.ok(l.a[0]===bx&&Math.abs(r.a[0]+r.a[2]-(bx+bw))<1e-6&&l.a[1]===by&&l.a[3]===bh,'inside the block, from each end');
  assert.ok(l.a[2]>=1&&l.a[2]<=3,`${l.a[2].toFixed(1)} texels: a perpend line, not a rounded end (pass 3 re-pin: was >= .1 m)`);
  assert.equal(nums(l.style.stops[1]![1])[3],0,'fading into the block');});
 assert.ok(WAVERLEY_W52_MIP.bias<0&&WAVERLEY_W52_MIP.bias>=-.75,'finer, short of aliasing');
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-faces') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 const compile=()=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(t,undefined as never);return t.fragmentShader;};
 glow.setLevel(0);const day=compile();glow.setLevel(1);const night=compile();glow.setLevel(0);
 const a=day.indexOf('#include <map_fragment>'),b=day.indexOf('waverley-w30-facemip-begin'),c=day.indexOf('#include <color_fragment>');
 assert.ok(a>0&&a<b&&b<c,'after the map is sampled, before the colour');
 assert.ok(day.includes(`texture2D( map, vMapUv, ${WAVERLEY_W52_MIP.bias.toFixed(2)} )`),'the biased sample');
 assert.ok(!night.includes('facemip'),'not after dark');
 assert.ok(night.includes('#include <map_fragment>\n\t#include <color_fragment>'),'the night program\'s map chunk as before');
});
