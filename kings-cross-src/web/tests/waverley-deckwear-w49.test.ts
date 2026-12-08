// Wave 49, platform deck wear that reads (both station baselines d5a4b8d6, S3: "the deck variation is very faint", "the face stains are
// soft horizontal smears rather than coursed, dirty stone"; the w48-deckflags p2 score: "a faint mosaic" at mid distance): the flags'
// tone scaled by their size on screen, the face grime laid by the coursing (web/src/waverley-deckwear-w49.ts).
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';// wave 52 pass 2: the map's size from its spec
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W48_DECKFLAGS} from '../src/waverley-deckflags-w48.ts';
import {WAVERLEY_W49_DECKWEAR,WAVERLEY_W49_FACEWEAR,waverleyW49DeckCentre} from '../src/waverley-deckwear-w49.ts';

const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
/** The GLSL gain, mirrored. */
const gain=(px:number)=>{const D=WAVERLEY_W49_DECKWEAR;return smooth(D.mid[0],D.mid[1],px)*(1+(D.gain-1)*smooth(D.near[0],D.near[1],px));};

test('W49 S3 1-2: the flags\' tone and stains scaled about their mean by the flag\'s size on screen, the rims not, day and night',()=>{
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 for(const level of [0,1]){glow.setLevel(level);
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);glow.setLevel(0);const fs=t.fragmentShader;
  const a=fs.indexOf('waverley-w48-deckflags-begin'),b=fs.indexOf('waverley-w49-deckwear-begin'),e=fs.indexOf('waverley-w49-deckwear-end'),z=fs.indexOf('waverley-w48-deckflags-end');
  assert.ok(a>0&&a<b&&b<e&&e<z,`inside wave 48's block (level ${level})`);
  assert.equal(fs.split('waverley-w49-deckwear-begin').length,2,'laid once');
  const out=fs.slice(e,z);
  assert.ok(/diffuseColor\.rgb \*= mix\(vec3\(1\.0\), w48T \* w48Rk, w48Near\);/.test(out),'the scaled tone times the unscaled rims, after the block');
  const blk=fs.slice(b,e);
  assert.ok(blk.includes('(w48K / w48Sf - w49C) * w49Gt')&&blk.includes('0.65 * w48N1 + 0.35 * 0.5'),'the tone scaled about its coarse octave\'s level, so a region keeps BASE\'s level (d1: the near box fell 1.9 luma)');
  assert.ok(blk.includes(`mix(${waverleyW49DeckCentre(WAVERLEY_W48_DECKFLAGS).toFixed(4)}, w49C, w49Mid)`),'small flags settle on the deck\'s mean');
  assert.ok(blk.includes('(1.0 - (1.0 - w48Sf) * w49Gs)'),'the stains on their own, lesser gain');
 }
 const c=waverleyW49DeckCentre(WAVERLEY_W48_DECKFLAGS);
 assert.ok(c>1&&c<1+WAVERLEY_W48_DECKFLAGS.lift,`the centre ${c.toFixed(4)}: the lift less the stains`);
 assert.ok(gain(40)>=2&&gain(WAVERLEY_W49_DECKWEAR.near[1])>=2,`near flags (30 px and up) twice wave 48's spread: ${gain(40).toFixed(2)} (d5a4b8d6 "very faint")`);
 assert.equal(gain(5),0,'a flag 5 px tall: no tone of its own (p2: "a faint mosaic" at mid distance)');
 assert.ok(gain(8)<.4,`a flag 8 px tall mostly smooth: ${gain(8).toFixed(2)}`);
 for(let p=1;p<60;p++)assert.ok(gain(p+1)>=gain(p)-1e-9,'growing with the flag\'s size');
 assert.ok(WAVERLEY_W49_DECKWEAR.stain<=.5,'the stains take under half the gain (d1: brown slabs at the full gain)');
});

type Rect={style:string;a:[number,number,number,number]};
let painted:Promise<{rects:Rect[];radial:number;stops:[number,string][]}>|undefined;
const paint=()=>painted??=(async()=>{
 const rects:Rect[]=[],stops:[number,string][]=[];let style='',radial=0;
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?()=>{if(k==='createRadialGradient')radial++;return {addColorStop:(o:number,c:string)=>stops.push([o,c])};}:(...a:number[])=>{if(k==='fillRect')rects.push({style,a:[a[0]??0,a[1]??0,a[2]??0,a[3]??0]});},
  set:(_,k:string,v)=>{if(k==='fillStyle')style=String(v);return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w49') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 return {rects,radial,stops};
})();

test('W49 S3 3: the face\'s soot laid block by block inside the coursing, not radial smears across the joints',async()=>{
 const {rects,radial}=await paint(),F=WAVERLEY_W49_FACEWEAR,blocks=rects.filter(r=>/^rgb\(/.test(r.style)),w=WAVERLEY_STATION_TEXTURES.coursing.px[0];// wave 52 pass 2 re-pin: the map's width from its spec (was 1536, now 3072)
 assert.equal(radial,0,'no radial blots on the face');
 const soot=rects.filter(r=>r.style.startsWith(`rgba(${F.rgb},`));
 assert.ok(soot.length>=26,`${soot.length} sooted blocks`);
 for(const s of soot)assert.ok(blocks.some(b=>[0,-w,w].some(o=>Math.abs(b.a[0]+o-s.a[0])<1e-6&&b.a[1]===s.a[1]&&b.a[2]===s.a[2]&&b.a[3]===s.a[3])),'each exactly one block');
 assert.ok(soot.every(s=>Number(s.style.match(/,([\d.]+)\)$/)![1])<=.6),'soot, not paint');
});

test('W49 S3 3: the joints darker toward the foot, none on the top course; the coper drips darker and wider',async()=>{
 const {rects,stops}=await paint(),J=WAVERLEY_W49_FACEWEAR.joint;
 const by=(a:number)=>rects.filter(r=>r.style===`rgba(${J.rgb},${a})`).length;
 assert.ok(J.alpha[0]>J.alpha[1]&&J.alpha[1]>J.alpha[2]&&J.alpha[2]===0,'foot, middle, top');
 assert.ok(J.alpha[0]<=.5,'shaded joints, not black lines drawn on');
 // wave 51 re-pin (lead-approved, waverley-facefix-w51.ts): the head joint now takes WAVERLEY_W51_FACEFIX.head of the bed's soot, so
 // only the bed rects carry the course's alpha: one a block, not two (waverley-facefix-w51.test.ts checks the head joints).
 assert.ok(by(J.alpha[0])>=14.4/1.5&&by(J.alpha[1])>=14.4/1.5,`${by(J.alpha[0])} and ${by(J.alpha[1])} bed joint rects`);
 const drips=stops.filter(([o,c])=>o===0&&c.startsWith('rgba(24,22,20,')).map(([,c])=>Number(c.match(/,([\d.]+)\)$/)![1]));
 assert.ok(Math.max(...drips)>=.3,`the darkest drip ${Math.max(...drips)} (was .18)`);
 assert.ok(WAVERLEY_W49_FACEWEAR.drip.width>=2,'wide enough to hold at native size (were 2-6 px of 1536)');
});
