// Waverley wave 40 Calton (C4, wv-calton-hill-d2): dark scrub between Arthur's Seat's gorse, the hill's crowns in mixed sizes, and the
// modern blocks in varied facings with dark ribbon glass (web/src/waverley-calton-w40.ts, waverley-salisbury.ts, waverley-city-ground.ts,
// waverley-city.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W40_GLASS_NIGHT,WAVERLEY_W40_GORSE,WAVERLEY_W40_CROWNS,WAVERLEY_W40_MODERN,w40CrownGrow,w40OffPanorama} from '../src/waverley-calton-w40.ts';
import {HILL_COVER,salisburyGlsl} from '../src/waverley-salisbury.ts';
import {WAVERLEY_W41_GORSE} from '../src/waverley-calton-w41.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CALTON_HILL_TONE,caltonHillWeight} from '../src/waverley-city-ground.ts';
import {buildWaverleyCity,cityBlockColours,MODERN_STONE,MODERN_GLASS} from '../src/waverley-city.ts';

const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;

test('W40 C4: the gorse\'s gaps a dark warm scrub, the grass in them rarer',()=>{
 const s=HILL_COVER.seat.scrub;assert.equal(s,WAVERLEY_W41_GORSE.scrub); // re-pinned W41 (deliberate): the seat's gaps now WAVERLEY_W41_GORSE's (see below)
 // re-pinned W41 (deliberate, both 9aad319c city baselines: the dark gaps made the gorse "camouflage blocks"; MEASURED, R-wv3-d2's
 // gaps .81 of the gold's luma, the capture's .54): the gaps an olive-tan, so no longer under BASE's olive; still warm and under the
 // gold by the same .4 bound below (WAVERLEY_W41_GORSE)
 assert.ok(luma(s)<.4*luma(HILL_COVER.seat.gold)&&luma(s)>luma(WAVERLEY_W40_GORSE.scrub),'between the W40 scrub and .4 of the gold');
 // re-pinned W41 landing pass 2 (deliberate, the w41 p1 scorer: R-wv3-d2's gaps between the gorse are green, and the olive-tan gaps
 // lost the patches' contrast): the gaps a dark green, green over red over blue; the grass in them stays the olive-brown below
 assert.ok(s[1]>s[0]&&s[0]>s[2],'a dark green: green over red over blue');
 assert.ok(luma(s)<.4*luma(HILL_COVER.seat.gold),'well under the gold (R-wv3-d2: gaps about half its luma, under haze)');
 const g=WAVERLEY_W40_GORSE.grassAt,src=salisburyGlsl('n');
 assert.ok(g[0]>.5&&g[1]>g[0],'grass on under half the gaps');
 assert.ok(src.includes(`smoothstep( ${g[0].toFixed(3)}, ${g[1].toFixed(3)}, n( p / 13.0 + 3.3 ) )`),'the seat cover reads the grass threshold');
 // pass 2: no pale sage in the gaps, and a finer mottle
 const gr=HILL_COVER.seat.grass;assert.ok(gr[0]>=gr[1]&&luma(gr)<.6*luma([.15,.17,.05]),'the seat grass an olive-brown, not the sage');
 const M=WAVERLEY_W40_GORSE.mix;assert.ok(Math.abs(M[0]+M[1]+M[2]-1)<1e-9&&M[2]>M[1]&&M[1]>M[0],'the finer octaves weigh more');
 assert.ok(src.includes(`${M[2].toFixed(3)} * n( p / ${HILL_COVER.seat.cells[3].toFixed(3)} + 8.3 )`)&&src.includes(`${WAVERLEY_W40_GORSE.broad.toFixed(3)} * ( n( p / ${HILL_COVER.seat.cells[0].toFixed(3)} + 2.1 ) - 0.5 )`),'the seat cover reads them');
});

test('W40 C4: the hill\'s crowns in mixed sizes, all axes together, the panorama\'s foreground as before',()=>{
 const C=WAVERLEY_W40_CROWNS;
 assert.equal(w40CrownGrow(0,1),C.grow[0]);assert.ok(Math.abs(w40CrownGrow(.999999,1)-C.grow[1])<1e-4);
 assert.equal(w40CrownGrow(.9,0),1,'none at the panorama eye');
 // each crown's width against the same scene built with the sizes held (BASE b3b73706: every ratio 1)
 const widths=()=>{const scene=buildWaverleyScene({lighting:false}),out:{x:number;z:number;y:number;sy:number;s:number}[]=[];
  try{for(const name of ['waverley-tree-crowns','waverley-wood-crowns']){const m=scene.group.getObjectByName(name) as THREE.InstancedMesh,M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
   for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);out.push({x:p.x,z:p.z,y:p.y,sy:Math.abs(s.y),s:Math.abs(s.x)*Math.abs(s.y)*Math.abs(s.z)});}}}finally{scene.dispose();}return out;};
 const grown=widths(),held=(()=>{const g=C.grow;(C as {grow:readonly number[]}).grow=[1,1];try{return widths();}finally{(C as {grow:readonly number[]}).grow=g;}})();
 assert.equal(grown.length,held.length,'the same crowns');
 const B=CALTON_HILL_TONE.box,hill:number[]=[];
 grown.forEach((c,i)=>{const h=held[i]!,k=Math.cbrt(c.s/h.s);
  if(c.x>=B[0]&&c.x<=B[1]&&c.z>=B[2]&&c.z<=B[3]&&Math.max(caltonHillWeight(c.x,c.z),w40OffPanorama(c.x,c.z))>=1){if(Math.abs(k-1)>1e-9)hill.push(k);}
  else if(!(c.x>=B[0]-1&&c.x<=B[1]+1&&c.z>=B[2]-1&&c.z<=B[3]+1))assert.ok(Math.abs(k-1)<1e-9,`off the hill a crown keeps its size (${c.x.toFixed(0)}, ${c.z.toFixed(0)})`);});
 assert.ok(hill.length>300,`${hill.length} hill crowns resized`);
 hill.sort((a,b)=>a-b);const q10=hill[Math.floor(hill.length*.1)]!,q90=hill[Math.floor(hill.length*.9)]!;
 assert.ok(q10<.8&&q90>1.25,`sizes ${q10.toFixed(2)}-${q90.toFixed(2)} times`);
 assert.ok(grown.every((c,i)=>Math.abs(c.x-held[i]!.x)<1e-9&&Math.abs(c.z-held[i]!.z)<1e-9),'no crown moves');
 // pass 2: a shrunk crown keeps its foot (no trunk under it shows), to the float32 matrices' precision
 grown.forEach((c,i)=>{const h=held[i]!;if(c.sy<h.sy-1e-9)assert.ok(Math.abs((c.y-c.sy)-(h.y-h.sy))<5e-3,`a shrunk crown's foot at (${c.x.toFixed(0)}, ${c.z.toFixed(0)})`);});
});

test('W40 C4: the modern blocks in several facings, their ribbon glazing a dark glass',()=>{
 assert.ok(MODERN_GLASS.glass===WAVERLEY_W40_MODERN.glass&&MODERN_GLASS.glass<.7,'dark glass, not the sky-lit 1.45');
 const T=WAVERLEY_W40_MODERN.tones,mean=[0,1,2].map(k=>T.reduce((a,t)=>a+t[k]!,0)/T.length);
 assert.ok(T.some(t=>t.every(v=>v===1))&&T.every(t=>t.every(v=>v<=1)),'the BASE cream one facing, none paler (it is past white already)');
 assert.ok(Math.max(...T.map(t=>luma(t)))/Math.min(...T.map(t=>luma(t)))>=1.5,'tones apart at native size');
 const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})} as unknown as Parameters<typeof buildWaverleyCity>[1];
 const rect:[number,number][]=[[0,0],[14,0],[14,9],[0,9]],seen=new Set<string>();
 for(const id of [...MODERN_GLASS.ids,...MODERN_STONE.ids]){
  const city=buildWaverleyCity({buildings:[{id,outer:rect,holes:[],height:12,minHeight:0,heightBasis:'ASSUMED',tags:{building:'office','roof:shape':'flat'}}]} as unknown as Parameters<typeof buildWaverleyCity>[0],flat);
  try{const c=(city.group.getObjectByName('waverley-building-walls') as THREE.Mesh).geometry.getAttribute('color'),k=cityBlockColours(id).color;
   const r=[0,1,2].map(q=>c.getComponent(0,q)/k[q]!);
   assert.ok(T.some(t=>r.every((v,q)=>Math.abs(v-MODERN_STONE.rgb[q]!*t[q]!)<1e-6)),`${id} in one of the tones`);
   if((WAVERLEY_W40_MODERN.pale as readonly string[]).includes(id))assert.ok(r.every((v,q)=>Math.abs(v-MODERN_STONE.rgb[q]!)<1e-6),`${id} the cream`);seen.add(r.map(v=>v.toFixed(4)).join());
  }finally{city.dispose();}}
 // pass 2: d2's far-left East Market Street group keeps BASE's cream (R-wv3-d2: pale stone)
 assert.ok(WAVERLEY_W40_MODERN.pale.length===3);
 assert.ok(seen.size>=3,`${seen.size} facings among the d2 offices and New Waverley`);
});

test('W40 C4 night: a ribbon face\'s lit panes lifted back to BASE\'s glow after dark, the day program untouched',()=>{
 assert.ok(Math.abs(WAVERLEY_W40_GLASS_NIGHT.lift*MODERN_GLASS.glass-1.45)<1e-9,'the BASE glass tone, 1.45, after dark');
 assert.ok(WAVERLEY_W40_GLASS_NIGHT.lift>1.2,'the dark ribbon glass needs the lift (BASE b3b73706: glass 1.45, no lift)');
 const shaderOf=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
 const built=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(built.group);
 try{const m=(built.group.getObjectByName('waverley-building-walls') as THREE.Mesh).material as THREE.Material;
  glow.setLevel(0);const day=shaderOf(m);assert.ok(!day.includes('waverley-w40-glass-night-begin'),'not in the day program');
  glow.setLevel(1);const night=shaderOf(m);assert.ok(night.includes('waverley-w40-glass-night-begin'),'in the night program');
  assert.ok(night.indexOf('waverley-w40-glass-night-begin')<night.indexOf('#include <lights_fragment_begin>'),'before the light sums');}
 finally{glow.dispose?.();built.dispose();}
});
