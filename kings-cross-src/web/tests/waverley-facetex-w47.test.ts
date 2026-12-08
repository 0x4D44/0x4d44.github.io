// Wave 47, platform face texture (S3; both station baselines 8095ac11: "smeared horizontally, warmer tan than b's dark grey-brown; its
// joints blur at mid distance"): the coursing map's stone greyer, each perpend shaded, and the map sampled at 16x (web/src/waverley-facetex-w47.ts).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W47_FACETEX,waverleyW47Tone} from '../src/waverley-facetex-w47.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';

type Rect={style:string;a:[number,number,number,number]};
let painted:Promise<Rect[]>|undefined;
const paint=()=>painted??=paintOnce();
/** The coursing map's fillRects, from a fresh copy of the module with a recording canvas. */
async function paintOnce():Promise<Rect[]>{
 const rects:Rect[]=[];let style='';
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?()=>({addColorStop(){}}):(...a:number[])=>{if(k==='fillRect')rects.push({style,a:[a[0]??0,a[1]??0,a[2]??0,a[3]??0]});},
  set:(_,k:string,v)=>{if(k==='fillStyle')style=String(v);return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w47') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 return rects;
}
const rgb=(css:string)=>css.match(/[\d.]+/g)!.slice(0,3).map(Number) as [number,number,number];
const lum=([r,g,b]:[number,number,number])=>.2126*r+.7152*g+.0722*b;
const sat=([r,g,b]:[number,number,number])=>(Math.max(r,g,b)-Math.min(r,g,b))/Math.max(r,g,b);

test('W47 S3 pass 2: the blocks keep a grey-brown hue, blue never over green (no violet foot under skylight), the mortar a pale neutral',async()=>{
 const rects=await paint(),blocks=rects.filter(r=>/^rgb\(/.test(r.style)).map(r=>rgb(r.style));
 assert.ok(blocks.length>=3*14.4/1.5,`${blocks.length} blocks`);
 assert.ok(blocks.every(([r,g,b])=>b<=g&&g<=r),'red over green over blue in every block (the p1 map ran blue over red at the foot)');
 const mortar=rgb(`${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(1,3),16)},${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(3,5),16)},${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(5,7),16)}`);
 assert.ok(mortar[2]<=mortar[1]&&sat(mortar)<=.06&&lum(mortar)>130,`the mortar ${WAVERLEY_W47_FACETEX.mortar}: pale, near neutral, blue under green (was #a39a88, .17)`);
 assert.equal(rects[0]?.style,WAVERLEY_W47_FACETEX.mortar,'the map laid on the mortar first');
});

test('W47 S3 pass 2: each block\'s tone drawn away from its neighbour\'s, so a course breaks into blocks, not long runs',async()=>{
 const rects=await paint(),blocks=rects.filter(r=>/^rgb\(/.test(r.style)),rows=new Map<number,number[]>();
 for(const b of blocks){const k=Math.round(b.a[1]);rows.set(k,[...(rows.get(k)??[]),lum(rgb(b.style))]);}
 assert.equal(rows.size,3,'three courses');
 let d=0,n=0,run=0,longest=0;
 for(const row of rows.values())for(let i=1;i<row.length;i++){const s=Math.abs(row[i]!-row[i-1]!);d+=s;n++;run=s<6?run+1:0;longest=Math.max(longest,run);}
 assert.ok(n>=3*14.4/1.5-3,`${n} neighbour pairs`);
 assert.ok(d/n>=18,`neighbours differ by ${(d/n).toFixed(1)} luma on average (independent draws, wave 46's, about 15)`);
 // the rule draws from overlapping halves, so it never strictly alternates and three like blocks may stand together; the mean contrast
 // above is the intent. This only bounds a long run.
 assert.ok(longest<=2,`at most three like blocks in a row: ${longest+1}`);
 assert.equal(waverleyW47Tone(.9,1),WAVERLEY_W47_FACETEX.neighbour);assert.equal(waverleyW47Tone(.1,0),1-WAVERLEY_W47_FACETEX.neighbour);
});

test('W47 S3 pass 2: the soot drifts along the foot block-sized, not 3-9 m bands',async()=>{
 const rects=await paint(),T=WAVERLEY_STATION_TEXTURES.coursing,px=T.px[0]/T.tile[0],h=T.px[1];
 const drifts=rects.filter(r=>r.style==='[object Object]'&&r.a[1]===0&&r.a[3]>=.25*h-1e-6&&r.a[3]<=.55*h+1e-6&&r.a[2]<T.px[0]);
 assert.equal(drifts.length,3*WAVERLEY_W47_FACETEX.drift.n,'each drift drawn three times (wrapped)');
 assert.ok(drifts.every(r=>r.a[2]<=2.8*px+1e-6),`the longest ${(Math.max(...drifts.map(r=>r.a[2]))/px).toFixed(2)} m`);
});

test('W47 S3: a shaded perpend at the head of every block, darker than the blocks, so the vertical joints hold at a slant',async()=>{
 const rects=await paint(),T=WAVERLEY_STATION_TEXTURES.coursing,px=T.px[0]/T.tile[0],P=WAVERLEY_W47_FACETEX.perp;
 const blocks=rects.filter(r=>/^rgb\(/.test(r.style)),perps=rects.filter(r=>r.style===`rgba(${P.rgb},${P.alpha})`);
 assert.ok(blocks.length>=3*14.4/1.5,`${blocks.length} blocks`);
 assert.equal(perps.length,blocks.length,'one perpend a block');
 blocks.forEach((b,i)=>{const p=perps[i]!;assert.ok(Math.abs(p.a[0]+p.a[2]-b.a[0])<1e-6,'the perpend ends where its block starts');
  assert.ok(p.a[1]===b.a[1]&&p.a[3]===b.a[3],'the course\'s full height between the beds');assert.ok(p.a[2]>=.04*px,'at least 4 cm wide');});
 // over the mortar, the shaded perpend comes out well under the blocks' mean (BASE's pale perpend sat about 25 over it)
 const m=rgb(`${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(1,3),16)},${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(3,5),16)},${parseInt(WAVERLEY_W47_FACETEX.mortar.slice(5,7),16)}`),
  sh=rgb(`${P.rgb}`),out=m.map((v,k)=>v*(1-P.alpha)+sh[k]!*P.alpha) as [number,number,number];
 const mean=blocks.reduce((a,b)=>a+lum(rgb(b.style)),0)/blocks.length;
 // wave 51 re-pin (lead-approved, waverley-facefix-w51.ts; both station baselines 53eef0fc: "sharp short vertical ticks"): the perpend
 // shade .5 -> .3 brings it to about the bed joints' tone (waverley-facefix-w51.test.ts), 120 against the blocks' 128, so the margin
 // 20 -> 5: still a joint darker than the stone, no longer a dark tick.
 assert.ok(lum(out)<=mean-5,`the perpend ${lum(out).toFixed(0)} against the blocks' mean ${mean.toFixed(0)}`);
 assert.ok(P.alpha<=.5,'shaded, not a black line drawn on');
});

test('W47 S3: the faces\' map sampled with 16x anisotropic filtering, the other station maps kept at 8x',()=>{
 assert.equal(WAVERLEY_W47_FACETEX.anisotropy,16);
 const src=readFileSync(new URL('../src/waverley-station-textures.ts',import.meta.url),'utf8');
 assert.match(src,/t\.anisotropy=name==='coursing'\?WAVERLEY_W47_FACETEX\.anisotropy:8;/);
});

test('W47 S3 pass 2b: the sun on the faces cooled by day, the skylit shade and the night program untouched',()=>{
 const [r,g,b]=WAVERLEY_W47_FACETEX.tint;
 assert.ok(Math.abs(.2126*r+.7152*g+.0722*b-1)<.005,'the linear luma kept');
 assert.ok(b/r>=1.3&&g/r>=1.08,`blue and green raised against red: ${(b/r).toFixed(3)}, ${(g/r).toFixed(3)}`);
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-faces') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 const plain=new THREE.Color(0xa99a7c).multiply(new THREE.Color(0x7a6e60));
 assert.ok(m.color.equals(plain),'the material\'s own colour as wave 46\'s (pass 1b tinted it, and the skylit foot went violet)');
 const compile=()=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(t,undefined as never);return t.fragmentShader;};
 glow.setLevel(0);const day=compile();glow.setLevel(1);const night=compile();glow.setLevel(0);
 const line=`reflectedLight.directDiffuse *= vec3(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)});`;
 assert.equal(day.split(line).length,2,'by day, once');
 assert.ok(day.indexOf(line)>day.indexOf('#include <lights_fragment_end>'),'on the direct light once it is summed');
 assert.ok(!night.includes('facetex')&&!night.includes(line),'nothing of it after dark');
 assert.match(m.customProgramCacheKey(),/waverley-w47-facetex/);
});
