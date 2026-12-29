// Wave 11, platforms and furniture (station baseline 50760dd3, sections 2-4, S3 and S4): the guidance strip passes the pedestals on the
// track side; worn, stained flags; long west canopies running back under Waverley Bridge, lit at night; pale galvanised cable trays; round
// deck lamps on the footbridge.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import * as THREE from 'three';
import {addFlagWear,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W8_GUIDE,WAVERLEY_W11_FLAG_WEAR} from '../src/waverley-station-structure.ts';
import {trayTexture,westCanopyLamps,waverleyWestCanopies,WAVERLEY_TRAY_MAP,WAVERLEY_W8_CANOPY,WAVERLEY_W11_CANOPY_LAMPS} from '../src/waverley-furniture.ts';
import {roundGlobe,WAVERLEY_FOOTBRIDGE} from '../src/waverley-footbridges.ts';
import {Batch} from '../src/materials.ts';

const data=unpackWaverleyScene(dataFile as never);
const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const inTri=(p:number[],a:number[],b:number[],c:number[])=>{const d=(u:number[],v:number[],w:number[])=>(v[0]!-u[0]!)*(w[1]!-u[1]!)-(v[1]!-u[1]!)*(w[0]!-u[0]!),x=d(a,b,p),y=d(b,c,p),z=d(c,a,p);return (x>=0&&y>=0&&z>=0)||(x<=0&&y<=0&&z<=0);};

test('W11 S3: the guidance strip runs past each pedestal on the track side, not into it (R-wv1-b2)',()=>{
 const G=WAVERLEY_W8_GUIDE,S=WAVERLEY_STRUCTURE,g=waverleyStructureBatches(plan,{detail:true}).guide,R=S.pedestalRadius+S.plinthOut;
 const tris:number[][][]=[];for(let i=0;i<g.indices.length;i+=3){const v=g.indices.slice(i,i+3);if(v.every(k=>(g.uvs[2*k]??0)===0))continue;tris.push(v.map(k=>[g.positions[k*3]!,g.positions[k*3+2]!]));}
 const tracks=plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='track'&&e.length>1e-6));
 let passed=0,onLine=0;
 for(const c of plan.columns.filter(c=>!c.ghost)){
  // the nearest track edge the pedestal stands square off
  let best:{d:number;foot:number[];n:number[]}|undefined;
  for(const e of tracks){const dx=e.b[0]-e.a[0],dz=e.b[1]-e.a[1],l=Math.hypot(dx,dz),t=((c.x-e.a[0])*dx+(c.z-e.a[1])*dz)/(l*l);if(t<0||t>1)continue;
   const foot=[e.a[0]+dx*t,e.a[1]+dz*t],d=Math.hypot(c.x-foot[0]!,c.z-foot[1]!);if(!best||d<best.d)best={d,foot,n:[(c.x-foot[0]!)/d,(c.z-foot[1]!)/d]};}
  if(!best||best.d-R-G.pass>=G.band[1]||best.d-R-G.pass-(G.band[1]-G.band[0])<G.passMin)continue;// clear of the band already, or too near the edge to pass
  onLine++;
  // a point of the strip on the line from the edge to the pedestal, between the warning strip and the plinth
  let hit=false;for(let u=G.min;u<=best.d-R&&!hit;u+=.05){const p=[best.foot[0]!+best.n[0]!*u,best.foot[1]!+best.n[1]!*u];hit=tris.some(t=>Math.abs(t[0]![0]!-p[0]!)<60&&inTri(p,t[0]!,t[1]!,t[2]!));}
  if(hit)passed++;
 }
 assert.ok(onLine>=20,`${onLine} pedestals on the band's line`);
 assert.ok(passed>=.9*onLine,`the strip runs past ${passed} of ${onLine} pedestals on the track side`);
});

test('W11 S3: the flags carry broad stains and a fine mottle in world space, no stamped spots, the fine parts faded at distance (R-wv1-b, b2)',()=>{
 const m=new THREE.MeshLambertMaterial();addFlagWear(m);
 const shader={fragmentShader:THREE.ShaderLib.lambert.fragmentShader,vertexShader:THREE.ShaderLib.lambert.vertexShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
 const code=shader.fragmentShader.split('// waverley-flag-wear-begin')[1]!.split('// waverley-flag-wear-end')[0]!;
 assert.match(code,/diffuseColor\.rgb \*= /,'it darkens the flags\' colour');assert.match(code,/fwidth\(wp\)/,'faded by pixel size');
 assert.ok(m.customProgramCacheKey().includes('waverley-flag-wear'));
 // pass 3 (w11 platforms p2 score: identical dark discs read as stamped, not worn): no spots, only the stains and the mottle
 assert.doesNotMatch(code,/spot/i,'no stamped spots');
 const W=WAVERLEY_W11_FLAG_WEAR;assert.ok(W.stain>=.1&&W.stain<=.25&&W.mottleDepth<=.08,'subtle: a stain at most a quarter darker');
});

test('W11 S4: the west canopies run 16 m in under Waverley Bridge and keep their west ends; each has lamps under its ridge for the night pools (R-wv2-b)',()=>{
 const C=WAVERLEY_W8_CANOPY,list=waverleyWestCanopies(plan),bridge=WAVERLEY_ROOF_CUTOUTS.find(r=>r.some(p=>p[0]<-90))!;
 const inRing=(p:readonly number[],r:readonly (readonly number[])[]):boolean=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i]![1]!>p[1]!)!==(r[j]![1]!>p[1]!)&&p[0]!<(r[j]![0]!-r[i]![0]!)*(p[1]!-r[i]![1]!)/(r[j]![1]!-r[i]![1]!)+r[i]![0]!)y=!y;return y;};
 assert.ok(C.under>=16&&list.length>=5,`${list.length} canopies`);
 for(const c of list){const L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]),u=[(c.b[0]-c.a[0])/L,(c.b[1]-c.a[1])/L];
  // under the bridge for at least 12 m back from the east end
  assert.ok(inRing([c.b[0]-u[0]!*12,c.b[1]-u[1]!*12],bridge),'12 m back from its east end still under the deck');
  assert.ok(Math.min(c.a[0],c.b[0])<C.bridgeWest,'its west end out west of the bridge');}
 // re-pinned wave 55 (deliberate; owner ruling 2026-12-29: the Waverley Bridge front may be reworked, pitched canopies back under the deck, R-wv2-b): each stands its own `lengths` less `under` out from the deck, 1.5 m tolerance; was the longest past x -145
 for(const c of list){const out=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1])-c.under!;assert.ok(C.lengths.some(([,l])=>Math.abs(out-(l-C.under))<=1.5),`${out.toFixed(1)} m out`);}
 const lamps=westCanopyLamps(list);assert.equal(lamps.length,list.length);
 lamps.forEach((l,i)=>{const c=list[i]!,L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]);assert.ok(l.heads.length>=Math.floor((L-2*WAVERLEY_W11_CANOPY_LAMPS.inset)/WAVERLEY_W11_CANOPY_LAMPS.every));
  for(const h of l.heads){const t=((h[0]-c.a[0])*(c.b[0]-c.a[0])+(h[1]-c.a[1])*(c.b[1]-c.a[1]))/(L*L);assert.ok(t>=0&&t<=1&&Math.abs((h[0]-c.a[0])*(c.b[1]-c.a[1])-(h[1]-c.a[1])*(c.b[0]-c.a[0]))/L<1e-6,'on the ridge line');}});
});

test('W11 S4: the footbridge deck lamps are smooth round globes (R-wv1-d)',()=>{
 const b=new Batch({uv:false}),r=WAVERLEY_FOOTBRIDGE.globe;roundGlobe(b,1,2,3,r);
 assert.ok(WAVERLEY_FOOTBRIDGE.lampSides>=12&&WAVERLEY_FOOTBRIDGE.globeRings.length>=6);
 for(let i=0;i<b.positions.length;i+=3){const d=[b.positions[i]!-1,b.positions[i+1]!-2,b.positions[i+2]!-3],l=Math.hypot(...d);
  assert.ok(Math.abs(l-r)<1e-6,'on the sphere');assert.ok(Math.abs(b.normals[i]!*d[0]!+b.normals[i+1]!*d[1]!+b.normals[i+2]!*d[2]!-l)<1e-6,'its normal radial (smooth)');}
});

test('W11 S4 pass 3: the tray map reads as mesh with edged rails: a dark outer rail line, pale rail tops, a pale wire grid over darker cables',()=>{
 const t=trayTexture(),d=t.image.data as Uint8Array,w=t.image.width,T=WAVERLEY_TRAY_MAP,px=(i:number,j:number)=>d[4*(j*w+i)]!;
 assert.ok(px(1,10)-px(0,10)>=80&&px(w-2,10)-px(w-1,10)>=80,'a dark line along each rail\'s outer edge');
 // Re-pinned wave 32 (deliberately, the same 50 margin; station baselines 8c4c42f5, S2: the wire grid read as "a white perforated
 // plate" over the column): no mesh, a ladder of cables laid along the tray (waverley-w32-fitout.test.ts); across a row the pale rungs
 // and rail tops stand at least 50 over every cable between them.
 const row=7,vals=Array.from({length:w-6},(_,k)=>px(k+3,row)),high=Math.max(...vals);
 assert.ok(T.rung-high>=50&&T.railTop-high>=50,`rungs ${T.rung}, rail tops ${T.railTop} over cables up to ${high}`);
});
