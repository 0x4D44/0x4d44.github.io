// Wave 40, S2 columns (station baselines b3b73706 s1 and s2): slender shafts and bases at R-wv1-b's measured ratios; the capital a flaring
// gilt bell whose leaves lie on it with short curled tips, not spiky crystals; no triangle added.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {waverleyCapital,waverleyKneeBraces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W14_PEDESTAL,WAVERLEY_W6_CAPITAL} from '../src/waverley-station-structure.ts';
import {WAVERLEY_W40_CAPITAL,WAVERLEY_W40_COLUMN} from '../src/waverley-columns-w40.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';

const S=WAVERLEY_STRUCTURE,K=WAVERLEY_W6_CAPITAL;

test('W40 S2: the shaft, head and pedestal at R-wv1-b\'s measured ratios',()=>{
 const deck=WAVERLEY_LEVELS.platform,underGirder=S.platformGirderTop-S.platformGirderDepth,height=underGirder-deck,shaft=2*S.shaftRadius;
 // MEASURED off R-wv1-b: shaft width / column height 0.044-0.048 (the b3b73706 model 0.060)
 assert.ok(shaft/height>=.044&&shaft/height<=.048,`shaft / height ${(shaft/height).toFixed(4)}`);
 // the head (capital and abacus) about two shaft widths tall (photo 1.9; b3b73706 2.2)
 const head=(S.capitalHeight+S.abacus)/shaft;assert.ok(head>=1.8&&head<=2.1,`head / shaft ${head.toFixed(2)}`);
 // the head's top spreads 2.6-3.2 shaft widths across the abacus's faces (photo 2.9-3.1; b3b73706 0.74 / 0.34 = 2.2)
 const spread=2*K.abacus.half/shaft;assert.ok(spread>=2.6&&spread<=3.2,`abacus ${spread.toFixed(2)} shaft widths across`);
 // the pedestal's die 1.5-1.8 shaft widths (photo 1.6-1.8), its widest point no more than 2.5 (b3b73706: 0.82 m, 2.4 of a 0.34 m shaft)
 const P=WAVERLEY_W14_PEDESTAL.profile,die=P.find(p=>p[2]==='g'&&p[0]>.5)!,widest=Math.max(...P.map(p=>p[1]));
 assert.ok(2*die[1]/shaft>=1.5&&2*die[1]/shaft<=1.8,`die ${(2*die[1]/shaft).toFixed(2)} shaft widths`);
 assert.ok(2*widest/shaft<=2.5&&2*widest<=.65,`base ${(2*widest).toFixed(2)} m across`);
 assert.ok(Math.abs(P[P.length-1]![0]-S.pedestalHeight)<1e-9,'the pedestal\'s height kept');
});

test('W40 S2: the drawn shaft is the slim one, and the knee braces keep their place',()=>{
 const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
 const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),c=plan.columns.find(c=>!c.ghost)!;
 const {fittings}=waverleyStructureBatches({...plan,signs:[],screens:[],benches:[],railings:[],offices:[],ramps:[],columns:[c]},{detail:true});
 // between the pedestal and the necking (above it, at the girder, other fittings hang)
 let widest=0;const y1=WAVERLEY_LEVELS.platform+S.pedestalHeight+.5,y2=S.platformGirderTop-S.platformGirderDepth-S.abacus-S.capitalHeight;
 for(let i=0;i<fittings.positions.length;i+=3){const r=Math.hypot(fittings.positions[i]!-c.x,fittings.positions[i+2]!-c.z);if(fittings.positions[i+1]!>y1&&fittings.positions[i+1]!<=y2+1e-9&&r<1)widest=Math.max(widest,r);}
 assert.ok(Math.abs(widest-WAVERLEY_W40_COLUMN.shaftRadius)<1e-6,`shaft drawn ${widest.toFixed(3)} m out`);
 // MEASURED on b3b73706: every brace's foot 1.30 m under the platform girder's underside (0.15 abacus + 0.6 capital + 0.55)
 const under=S.platformGirderTop-S.platformGirderDepth;
 for(const [p]of waverleyKneeBraces(plan))assert.ok(Math.abs(under-p[1]-1.3)<1e-9,`a brace foot ${(under-p[1]).toFixed(3)} m under the girder`);
});

test('W40 S2: the capital is a flaring bell with leaves lying on it, their tips curling out a little, not spikes; 168 triangles',()=>{
 const cap=waverleyCapital(),C=WAVERLEY_W40_CAPITAL,H=S.capitalHeight,bellAt=(y:number)=>K.bell[0]+(K.bell[1]-K.bell[0])*y/H;
 assert.equal(cap.triangles,168,'no triangle added');
 assert.ok(K.bell[1]>=K.bell[0]*1.6,'the bell flares');
 assert.ok(K.bell[0]>S.shaftRadius&&K.bell[0]<S.shaftRadius+S.astragal,'it springs from just outside the shaft, inside the astragal');
 assert.ok(Math.abs(K.bell[1]-(K.abacus.half-K.abacus.hollow))<1e-9,'and meets the abacus\'s hollowed faces');
 // b3b73706: the leaf tips stood 0.145 and 0.139 m off the bell (spikes); now 0.10 at most, and only a little over the leaf's shoulders
 for(const L of [C.lowLeaf,C.highLeaf]){assert.ok(L.out-bellAt(L.tip)<=.1,`a tip ${(L.out-bellAt(L.tip)).toFixed(3)} m off the bell`);
  assert.ok(L.tip-L.mid<=.05&&L.tip>L.mid,'a short tip over the shoulders');assert.ok(L.half>=.1,'a broad leaf');}
 // every vertex under the abacus stays within the bell's flare plus the leaves' and volutes' reach
 const pos=cap.positions;for(let i=0;i<pos.length;i+=3){const y=pos[i+1]!,r=Math.hypot(pos[i]!,pos[i+2]!);if(y<0||y>=H-1e-9)continue;
  assert.ok(r<=Math.max(bellAt(y)+.12,C.volute.eye+C.volute.radius+1e-9),`a point ${r.toFixed(3)} m out at ${y.toFixed(2)} m`);}
 // gilt on the leaf faces: no leaf vertex takes the dark gilt (b3b73706: dark roots under bright ridges, the crystal facets)
 const dark=new THREE.Color(K.gilt.dark),uv=cap.uvs,col=cap.colors;let leafDark=0,leaf=0;
 for(let v=0;v<pos.length/3;v++){if(uv[2*v]!<.55-1e-9)continue;leaf++;if(Math.abs(col[3*v]!-dark.r)<1e-6&&Math.abs(col[3*v+1]!-dark.g)<1e-6)leafDark++;}
 assert.ok(leaf>=16*15&&leafDark===0,`${leafDark} dark of ${leaf} leaf corners`);
});
