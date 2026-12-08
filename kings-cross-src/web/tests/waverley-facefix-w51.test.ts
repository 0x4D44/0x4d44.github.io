// Wave 51, platform faces and residual flags (both station baselines 53eef0fc, S3: "near-black rectangular blocks with sharp short
// vertical ticks, not dirty coursed sandstone"; "faint rectangular tone patches remain" on the deck): the face's perpends lighter, its
// blocks blended at their ends, its soot washed, the coper drips painted with their own gradient, and the darker flags and repairs
// pulled in (web/src/waverley-facefix-w51.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W47_FACETEX} from '../src/waverley-facetex-w47.ts';
import {WAVERLEY_W49_FACEWEAR} from '../src/waverley-deckwear-w49.ts';
import {WAVERLEY_W50_DECKFIX,waverleyW50Clip} from '../src/waverley-deckfix-w50.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';// wave 52 pass 2: the map's size from its spec
import {WAVERLEY_W51_DECK,WAVERLEY_W51_FACEFIX,WAVERLEY_W51_FLOOR,waverleyW51Clip} from '../src/waverley-facefix-w51.ts';

type Grad={stops:[number,string][];y:[number,number]};
type Rect={style:string|Grad;a:[number,number,number,number]};
let painted:Promise<Rect[]>|undefined;
/** The coursing map's fillRects, each with its fill (a string or the gradient object, its stops recorded), from a fresh module copy. */
const paint=()=>painted??=(async()=>{
 const rects:Rect[]=[];let style:string|Grad='';
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?(...c:number[])=>{const g:Grad&{addColorStop:(o:number,c:string)=>void}={stops:[],y:[c[1]??0,c[3]??0],addColorStop:(o,c)=>g.stops.push([o,c])};return g;}:(...a:number[])=>{if(k==='fillRect')rects.push({style,a:[a[0]??0,a[1]??0,a[2]??0,a[3]??0]});},
  set:(_,k:string,v)=>{if(k==='fillStyle')style=v as string|Grad;return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w51') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 return rects;
})();
const nums=(css:string)=>css.match(/[\d.]+/g)!.map(Number);
const lum=(css:string)=>{const [r,g,b]=nums(css);return .2126*r!+.7152*g!+.0722*b!;};
const alpha=(css:string)=>nums(css)[3]!;

test('W51 S3 1: the perpends near the bed joints\' tone, the head joints lighter than the beds, no black ticks',async()=>{
 const rects=await paint(),P=WAVERLEY_W47_FACETEX.perp,J=WAVERLEY_W49_FACEWEAR.joint,str=rects.filter(r=>typeof r.style==='string') as {style:string;a:number[]}[];
 const blocks=str.filter(r=>/^rgb\(/.test(r.style)),mortar=nums(`${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(1,3),16)},${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(3,5),16)},${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(5,7),16)}`);
 const over=(rgb:string,a:number)=>{const s=nums(rgb);return lum(`${mortar.map((m,k)=>m*(1-a)+s[k]!*a).join(',')}`);};
 // the bed joints: the mortar under wave 49's bed soot, foot, middle and top course alike weighted
 const beds=J.alpha.map(a=>over(J.rgb,a)),bed=beds.reduce((s,v)=>s+v,0)/beds.length,perp=over(P.rgb,P.alpha);
 assert.ok(Math.abs(perp-bed)<=12,`the perpend ${perp.toFixed(0)} against the beds' ${bed.toFixed(0)} (BASE's .5 perpend ${over(P.rgb,.5).toFixed(0)})`);
 assert.ok(P.alpha<=.35,'the perpend shade lighter than wave 47\'s .5');
 const mean=blocks.reduce((s,b)=>s+lum(b.style),0)/blocks.length;assert.ok(perp<mean,'still a joint: under the blocks\' mean');
 for(const a of J.alpha.filter(a=>a>0)){
  const bedN=str.filter(r=>r.style===`rgba(${J.rgb},${a})`).length,head=str.filter(r=>r.style===`rgba(${J.rgb},${+(a*WAVERLEY_W51_FACEFIX.head).toFixed(3)})`);
  assert.ok(bedN>=14.4/1.5,`one bed a block on the course with soot ${a}: ${bedN}`);
  assert.equal(head.length,bedN,'and one head joint a block');
  assert.ok(head.every(r=>r.a[2]<r.a[3]),'the head joint upright');}
 assert.ok(WAVERLEY_W51_FACEFIX.head<=.5,'the head joint at most half the bed\'s soot');
});

test('W51 S3 1: each block\'s ends blended into its course neighbours\' tones, inside the blocks, not over the perpends',async()=>{
 const rects=await paint(),blocks=rects.filter(r=>typeof r.style==='string'&&/^rgb\(/.test(r.style)),F=WAVERLEY_W51_FACEFIX;
 const tones=new Set(blocks.map(b=>(b.style as string).replace(/^rgb\((.*)\)$/,'$1')));
 const blends=rects.filter(r=>typeof r.style!=='string'&&r.style.stops.length===2&&r.style.stops[0]![1].endsWith(`,${F.edge})`)&&r.style.stops[1]![1].endsWith(',0)')&&tones.has(r.style.stops[0]![1].replace(/^rgba\(([\d,]+),[\d.]+\)$/,'$1')));
 assert.equal(blends.length,2*(blocks.length-3),`two blends a joint: ${blends.length} for ${blocks.length} blocks in three courses`);
 for(const b of blends){const host=blocks.find(k=>k.a[1]===b.a[1]&&b.a[0]>=k.a[0]-1e-6&&b.a[0]+b.a[2]<=k.a[0]+k.a[2]+1e-6);
  assert.ok(host,'within one block');
  const tone=(b.style as Grad).stops[0]![1].replace(/^rgba\(([\d,]+),[\d.]+\)$/,'rgb($1)');
  assert.notEqual(tone,host!.style,'the neighbour\'s tone, not its own');
  assert.ok(blocks.some(k=>k.style===tone&&k.a[1]===b.a[1]),'a block of the same course');}
 assert.ok(F.edge<=.5,'a blend, not a repaint');
});

test('W51 S3 1: the soot lighter and a grime wash over it, before the pipe and lip shadow',async()=>{
 const rects=await paint(),F=WAVERLEY_W51_FACEFIX,W=F.wash;
 const soot=rects.filter(r=>typeof r.style==='string'&&r.style.startsWith(`rgba(${WAVERLEY_W49_FACEWEAR.rgb},`));
 assert.ok(soot.length>=26,`${soot.length} sooted blocks`);
 assert.ok(soot.every(r=>alpha(r.style as string)<=.6*.75*F.soot*.25+5e-4),'wave 49\'s block soot at its share');
 const wash=rects.filter(r=>typeof r.style!=='string'&&r.style.stops.some(([,c])=>c.startsWith(`rgba(${W.rgb},`)));
 assert.equal(wash.length,1,'one wash');const st=(wash[0]!.style as Grad).stops;
 assert.deepEqual(st.map(([o,c])=>[o,alpha(c)]),[[0,W.alpha[0]],[1,W.alpha[1]]],'heavier at the foot (canvas row 0) than the top');
 const i=rects.indexOf(wash[0]!),lastSoot=Math.max(...soot.map(r=>rects.indexOf(r))),lastJoint=Math.max(...rects.map((r,k)=>typeof r.style==='string'&&r.style.startsWith(`rgba(${WAVERLEY_W49_FACEWEAR.joint.rgb},`)?k:-1));
 assert.ok(i>lastSoot&&i>lastJoint,'over the block soot and the joints');
 assert.ok(rects.slice(i+1).some(r=>typeof r.style==='string'&&r.style==='#1f1c19'),'the pipe\'s straps after it');
 assert.ok(W.alpha[0]>W.alpha[1]&&W.alpha[0]<=.45,'a wash, not a repaint');
 assert.ok(lum(`rgb(${W.rgb})`)>=60&&lum(`rgb(${W.rgb})`)<=100,'a sooty sandstone mid-tone');
});

test('W51 S3 3: the coper drips painted with their own gradient (a comment had swallowed its end stop and fill)',async()=>{
 const rects=await paint(),drip=(r:Rect)=>typeof r.style!=='string'&&r.style.stops.length>0&&r.style.stops[0]![1].startsWith('rgba(24,22,20,');
 const own=rects.filter(drip);
 // the drifts (18, wrapped thrice) and the drips (1-4 under each of 6 wet joints, wrapped thrice), each with its own two stops
 assert.ok(own.length>=3*(WAVERLEY_W47_FACETEX.drift.n+6),`${own.length} drift and drip rects`);
 for(const r of own){const G=r.style as Grad;assert.equal(G.stops.length,2,'a start and an end stop');assert.equal(G.stops[1]![1],'rgba(24,22,20,0)','fading to none');
  assert.ok(Math.abs(Math.min(...G.y)-r.a[1])<1e-6&&Math.abs(Math.max(...G.y)-(r.a[1]+r.a[3]))<1e-6,`its own gradient over its own rows: ${G.y.map(v=>v.toFixed(1))} for ${r.a[1].toFixed(1)}+${r.a[3].toFixed(1)}`);}
 const tall=own.filter(r=>r.a[1]>0);assert.ok(tall.length>=3*6,`${tall.length} drips hang from the coper (the drifts start at the foot)`);
});

test('W51 S3 2: the darker flags and their stains in to about -0.05 of the deck before wave 50\'s grade; the dark repairs too',()=>{
 const D=WAVERLEY_W51_DECK;
 // wave 49's darkest near flag reached about -.45; wave 50 clips it, wave 51 again
 const dev=-waverleyW51Clip(-waverleyW50Clip(-.45),D.dev),stain=waverleyW51Clip(.35,D.stain);
 assert.ok(dev>=-.055&&dev<-.03,`the darkest flag ${dev.toFixed(3)} (wave 50 left ${waverleyW50Clip(-.45).toFixed(3)})`);
 assert.ok(stain<=.055&&stain>.03,`the darkest stain ${stain.toFixed(3)} (up to about .35 at wave 50)`);
 assert.equal(waverleyW51Clip(D.dev[0]/2,D.dev),D.dev[0]/2,'a slight darkening kept');
 for(let x=0;x<.6;x+=.01)assert.ok(waverleyW51Clip(x+.01,D.stain)>=waverleyW51Clip(x,D.stain)-1e-12,'in order: a darker flag stays darker');
 assert.ok(D.repair>=.3&&D.repair<=.5,'the repairs pulled in, still darker than the deck');
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 for(const level of [0,1]){glow.setLevel(level);
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);glow.setLevel(0);const fs=t.fragmentShader;
  const clip=fs.indexOf('// the dark tail clipped'),a=fs.indexOf('waverley-w51-deck-begin'),e=fs.indexOf('waverley-w51-deck-end'),g=fs.indexOf('w49Dev *= w49Dev < 0.0 ? w50G : 1.0;');
  assert.ok(clip>0&&clip<a&&a<e&&e<g,`after wave 50's clip, before its grade (level ${level})`);
  assert.equal(fs.split('waverley-w51-deck-begin').length,2,'laid once');
  const blk=fs.slice(a,e);assert.ok(blk.includes('w49Dev = max(w49Dev, ')&&blk.includes('float w51Sd = (1.0 - w48Sf) * w49Gs;'),'the deviation and the stains');
  const rg=fs.indexOf('waverley-w50-repair-begin'),r=fs.indexOf('// waverley-w51-repair'),re=fs.indexOf('waverley-w50-repair-end');
  assert.ok(rg>0&&rg<r&&r<re,`inside wave 50's repair grade (level ${level})`);
  assert.ok(fs.includes(`w42T = 1.0 - (1.0 - w42T) * ${D.repair.toFixed(4)};`),'the repair\'s darkening scaled');}
 assert.ok(WAVERLEY_W50_DECKFIX.grade[1]*(1+WAVERLEY_W50_DECKFIX.vary)*Math.abs(dev)<=.1,'graded at the joints to at most -0.1');
});

test('W51 S3 1 pass 2: the faces\' shade floored by day, before the tone map, the night program untouched',()=>{
 const L=WAVERLEY_W51_FLOOR,floor=(x:number,a=1)=>L.k*Math.cbrt(x**3+(L.F*a)**3);
 // the shade's darkest (pre-tone-map ~.005, MEASURED f1 p5) lifted to the floor; the sunlit face (~.05, f1 p95) only scaled by k
 assert.ok(floor(.005)>=.9*L.F*L.k&&floor(.005)<=1.1*L.F,`the shade ${floor(.005).toFixed(4)}`);
 assert.ok(Math.abs(floor(.05)/.05-L.k)<.02,`the sunlit face x${(floor(.05)/.05).toFixed(3)}`);
 for(let x=0;x<.1;x+=.001)assert.ok(floor(x+.001)>floor(x),'in order: a darker pixel stays darker');
 assert.ok(L.k>=.85&&L.k<=1,'the lit faces darkened at most 15%');
 assert.ok(L.clamp[0]>=.75&&L.clamp[1]<=1.25&&L.exp<=.25,'the albedo bends the floor only a little');
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-faces') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 const compile=()=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(t,undefined as never);return t.fragmentShader;};
 glow.setLevel(0);const day=compile();glow.setLevel(1);const night=compile();glow.setLevel(0);
 assert.equal(day.split('waverley-w30-facefloor-begin').length,2,'by day, once');
 const b=day.indexOf('waverley-w30-facefloor-begin'),o=day.indexOf('vec3 outgoingLight ='),e=day.indexOf('#include <envmap_fragment>');
 assert.ok(o>0&&o<b&&b<e,'once the outgoing light is summed, before the envmap and tone map');
 assert.ok(day.includes(`outgoingLight *= ${L.k.toFixed(4)} * pow(`),'the floor laid on the outgoing light');
 assert.ok(!night.includes('facefloor')&&!night.includes('w51T'),'nothing of it after dark');
 assert.match(m.customProgramCacheKey(),/waverley-w51-facefloor/);
 const deck=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 assert.doesNotMatch(deck.customProgramCacheKey(),/facefloor/,'the faces only, not the deck');
});

test('W51 S3 1 pass 3: blocks 1.2 m, each course half a block on the one below; crisp mid-tone joints; the bands broken per block',async()=>{
 const rects=await paint(),F=WAVERLEY_W51_FACEFIX,J=F.joint,px=WAVERLEY_STATION_TEXTURES.coursing.px[0]/14.4,str=rects.filter(r=>typeof r.style==='string') as {style:string;a:number[]}[];
 const blocks=str.filter(r=>/^rgb\(/.test(r.style)),rows=new Map<number,number[]>();
 for(const b of blocks)rows.set(b.a[1]!,[...(rows.get(b.a[1]!)??[]),b.a[0]!]);
 assert.equal(rows.size,3,'three courses');
 const starts=[...rows.entries()].sort((a,b)=>b[0]-a[0]).map(([,x])=>x);
 for(const xs of starts)for(let i=1;i<xs.length;i++)assert.ok(Math.abs(xs[i]!-xs[i-1]!-F.block*px)<1e-6,'every block the same length');
 for(let c=1;c<3;c++){const d=((starts[c]![0]!-starts[c-1]![0]!)/(F.block*px)%1+1)%1;assert.ok(Math.abs(d-.5)<1e-6,`course ${c} staggered half a block: ${d.toFixed(3)}`);}
 const lines=str.filter(r=>r.style===`rgba(${J.rgb},${J.alpha})`),beds=lines.filter(r=>r.a[2]===WAVERLEY_STATION_TEXTURES.coursing.px[0]),perps=lines.filter(r=>r.a[2]<r.a[3]);
 assert.equal(beds.length,4,'a full-length line on every bed, the coper\'s and the foot\'s too');
 assert.equal(perps.length,3*blocks.length,'a line down every perpend (wrapped)');
 // pass 4 (the f4 score: "the beds and perpends about as dark as the block body"; far faces lose them): a lighter mortar line, wider
 const jl=lum(`rgb(${J.rgb})`),body=blocks.reduce((s,b)=>s+lum(b.style),0)/blocks.length;
 assert.ok(jl>=90&&jl<body,`a mortar mid-tone ${jl.toFixed(0)}: over a ~93 washed block lighter, under the clean stone's ${body.toFixed(0)}`);
 assert.ok(J.alpha>=.5&&J.alpha<=.7&&J.w>=.045,'over the dark sooted beds, and wide enough to hold minified');
 for(const b of blocks){const p=perps.find(l=>Math.abs(l.a[0]+l.a[2]/2-(b.a[0]!-.05*px/2))<.01);assert.ok(p,'centred on the perpend before each block (wave 46\'s 5 cm)');}
 const bands=str.filter(r=>r.style.startsWith(`rgba(${F.wash.rgb},`));
 assert.equal(bands.length,2*blocks.length,'the arris and foot of each block');
 const keeps=new Set(bands.map(r=>r.style));assert.ok(keeps.size>=blocks.length*.8,'a share of its own per block');
 assert.ok(bands.every(r=>{const a=alpha(r.style);return a>=1-F.band.keep[1]-1e-3&&a<=1-F.band.keep[0]+1e-3;}),'within the kept range');
});

test('W51 S3 1 pass 4: each block\'s tone laid back over its grime before the wash; the straps a band round the pipe',async()=>{
 const rects=await paint(),F=WAVERLEY_W51_FACEFIX,str=rects.filter(r=>typeof r.style==='string') as {style:string;a:number[]}[];
 const blocks=str.filter(r=>/^rgb\(/.test(r.style)),wash=rects.findIndex(r=>typeof r.style!=='string'&&r.style.stops.some(([,c])=>c.startsWith(`rgba(${F.wash.rgb},`)));
 const back=blocks.map(b=>str.find(r=>r.style===b.style.replace(/^rgb\((.*)\)$/,`rgba($1,${F.restore})`)&&r.a.every((v,k)=>v===b.a[k])));
 assert.ok(back.every(Boolean),'each block\'s own tone, over the block exactly');
 assert.ok(back.every(r=>rects.indexOf(r as Rect)<wash),'before the wash');
 const lastSoot=Math.max(...str.map((r,k)=>r.style.startsWith(`rgba(${WAVERLEY_W49_FACEWEAR.rgb},`)?rects.indexOf(r as Rect):-1));
 assert.ok(back.every(r=>rects.indexOf(r as Rect)>lastSoot),'after the soot');
 assert.ok(F.restore>=.25&&F.restore<=.5,'the grime cut by a third or so, not wiped');
 const H=WAVERLEY_STATION_TEXTURES.coursing.px[1],mh=H/1.2,straps=str.filter(r=>r.style==='#1f1c19'),tall=2*.055*mh,top=H-(.6+.055)*mh;// wave 52 pass 2 re-pin: the map's size read from its spec (was 1536 x 128, now 3072 x 256)
 assert.equal(straps.length,8,'the pinned straps');
 for(const s of straps)assert.ok(Math.abs(s.a[1]!-(top-F.strap.over*mh))<1e-6&&Math.abs(s.a[3]!-(tall+2*F.strap.over*mh))<1e-6,'round the pipe, just past its top and foot');
 for(const s of straps){const i=rects.indexOf(s as Rect),n=rects[i+1]!;assert.ok(typeof n.style!=='string'&&n.a.every((v,k)=>v===s.a[k]),'shaded as the tube');}
});
