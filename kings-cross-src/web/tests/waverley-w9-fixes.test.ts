// Wave 9 named flaws (station and frontage baselines 06b3b692): the platform pendants as capped dome shades over an opal bowl (S4), the
// gable infills plain and without dark ribs (S1), the purlins carried to the gable screens (S2), and the steps' pale roof steel and
// stainless escalator bodies (F5).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import type {Pt} from '../../core/geo.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addGableFaces,gableEdgePath,ridgeRoofBatches,roofHeight,WAVERLEY_ROOF_PURLINS,WAVERLEY_ROOF_RAILS,WAVERLEY_STATION_ROOF_LOOK} from '../src/waverley-roof.ts';
import {globeMaterial,WAVERLEY_FURNITURE_PAINT,WAVERLEY_GLOBE} from '../src/waverley-furniture.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import {waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {ROOF_STEEL_W45} from '../src/waverley-steps-w45.ts';
import {Glsl,Mat} from './glsl.ts';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8')),data=unpackWaverleyScene(json('waverley-scene.json'));
const raw=data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!,roof=waverleyStationRoof(raw)!;
const luma=(h:number)=>{const r=(h>>16&255)/255,g=(h>>8&255)/255,b=(h&255)/255;return .2126*r+.7152*g+.0722*b;};

test('W9 S4: each pendant is a dome shade over an opal bowl: the bowl hangs inside the shade\'s sphere, out of its open mouth',()=>{
 const G=WAVERLEY_GLOBE;
 assert.ok(G.bowlDrop+G.bowl<G.ball,'the bowl lies inside the shade\'s sphere, so the one box and the shade\'s discard serve it');
 assert.ok(G.bowlDrop+G.bowl>-G.shadeCut+.1,'the bowl hangs at least 0.1 m out of the mouth');
 assert.ok(G.shadeCut<=0&&G.shadeCut>-.05,'the shade a little over a hemisphere');
 assert.ok(luma(G.shade)<luma(WAVERLEY_FURNITURE_PAINT.globe)-.1&&luma(G.shade)>.4,'a pale metal shade, darker than the opal');
 assert.ok(luma(G.cap)<.25,'the dark cap on its crown');
});

test('W9 S4: the traced pendant: a ray at the side meets the dark-glowing shade, one from below the lit bowl, one past it the reflector',()=>{
 const m=globeMaterial(),sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <normal_fragment_maps>\n#include <emissivemap_fragment>',vertexShader:'#include <common>\n#include <project_vertex>'};
 try{
  m.onBeforeCompile(sh as never,undefined as never);
  const block=sh.fragmentShader.split('// waverley-globe-trace-begin')[1]!.split('// waverley-globe-trace-end')[0]!.replace(/discard;/g,'{ globeMissed = 1.0; }');
  const code=new Glsl('').snippet('float globeMissed = 0.0;\n'+block+'\nglobeOut = vec4( globeGlow, globeMissed, globeTint.r, 0.0 );');
  const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
  // the eye at the origin of view space (y up), the pendant centred at c; the fragment at p on the ray
  const run=(c:number[],p:number[])=>{const vars:Record<string,unknown>={vViewPosition:p.map(v=>-v),vGlobeC:c,normal:[0,0,1],viewMatrix:I,projectionMatrix:I,gl_FragDepth:0,diffuseColor:[1,1,1,1],globeOut:[0,0,0,0]};
   code({vars:vars as never});return vars.globeOut as number[];};
  const G=WAVERLEY_GLOBE,opal=WAVERLEY_FURNITURE_PAINT.globe;
  // the lip widens with distance: a ray just under the cut meets the shade's outside far off, the mouth near by
  const lipAt=(d:number)=>run([0,0,-d],[0,-.03,-d]);// a ray 3 cm under the shade's centre, just under the cut
  assert.equal(lipAt(30)[0],0,'far (30 m): the shade\'s outside, its lip a band');
  assert.ok(lipAt(2)[0]>0,'near (2 m): under the lip, the lit mouth');
  const side=run([0,0,-5],[0,.1,-5]);assert.equal(side[1],0,'a hit');assert.equal(side[0],0,'the shade\'s outside does not glow');
  assert.ok(side[2]>.3&&side[2]<.85,`tinted to the shade's grey (${side[2]} of the opal)`);void opal;
  const below=run([0,3,-3],[0,3-G.bowlDrop,-3]);assert.equal(below[1],0);assert.equal(below[0],1,'the bowl glows full');
  // Re-pinned wave 32 (deliberately; the bell's narrower bowl, WAVERLEY_GLOBE.ball .17 -> .13): the ray past the bowl now aims between
  // the bowl's and the shade's radii, as the fixed .14 did for the old sizes (the 0.125 bowl, the 0.17 shade).
  const past=run([0,3,-.5],[(G.bowl+G.ball)/2,3,-.5]);assert.equal(past[1],0,'the inside of the shade, seen through its mouth');
  assert.ok(Math.abs(past[0]-G.innerGlow)<1e-9,'the reflector glows by innerGlow');
  assert.ok(G.innerDay<G.shadeDay,'by day the mouth\'s inside darker than the shade\'s outside (no white bite out of the lip)');
 }finally{m.dispose();}
});

test('W9 S1: no dark ribs on the gable infills along the ruled gable edge; ribs stay on the other gable ends',()=>{
 const {rails}=ridgeRoofBatches(roof.outer,raw.holes,undefined,undefined,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_LOOK),R=WAVERLEY_ROOF_RAILS;
 const path=gableEdgePath(roof.outer);assert.ok(path.length>=5,'the gable edge found');
 const sd=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 const toEdge=(p:Pt)=>Math.min(...path.slice(1).map((q,k)=>sd(p,path[k]!,q)));
 let onGable=0,elsewhere=0;
 for(let i=0;i<rails.positions.length;i+=3){const y=rails.positions[i+1]!;if(Math.abs(y-R.ribBottom)>1e-6)continue;
  const p:Pt=[rails.positions[i]!,rails.positions[i+2]!];if(toEdge(p)<R.ribOut+.01)onGable++;else elsewhere++;}
 assert.equal(onGable,0,'no rib foot on the gable edge');assert.ok(elsewhere>100,`${elsewhere} rib corners elsewhere`);
 assert.ok(luma(WAVERLEY_GABLE_FACE.plain)>.8,'the outward face near-white');
});

test('W9 fix: the gable infills plain near-white on their outward face only; the face toward the station keeps its ribbed map',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);
 const sh={uniforms:{},vertexShader:'',fragmentShader:'#include <normal_fragment_maps>'};
 m.onBeforeCompile(sh as never,undefined as never);
 const block=sh.fragmentShader.split('// waverley-gable-face-begin')[1]!.split('// waverley-gable-face-end')[0]!,code=new Glsl('').snippet(block);
 // a view turned a quarter round y: view x = world -z, view z = world x (columns of the view matrix are the world axes in view space)
 const V=new Mat(4,[0,0,1,0, 0,1,0,0, -1,0,0,0, 0,0,0,1]);
 const run=(world:number[])=>{const n=[-world[2]!,world[1]!,world[0]!];const vars:Record<string,unknown>={normal:n,viewMatrix:V,diffuseColor:[.2,.3,.4,1]};code({vars:vars as never});return vars.diffuseColor as number[];};
 const [ox,oz]=WAVERLEY_GABLE_FACE.out,plain=new THREE.Color(WAVERLEY_GABLE_FACE.plain);
 const outside=run([ox,0,oz]),inside=run([-ox,0,-oz]);
 assert.ok(Math.abs(outside[0]!-plain.r)<1e-3&&Math.abs(outside[2]!-plain.b)<1e-3,`outward face plain: ${outside}`);
 assert.deepEqual(inside.slice(0,3),[.2,.3,.4],'inward face keeps the map');
});

test('W9 S2: under-glass purlins run into the gable screens on the ruled gable edge, not a metre short of them',()=>{
 const {ribs}=ridgeRoofBatches(roof.outer,raw.holes,undefined,undefined,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_LOOK),U=WAVERLEY_ROOF_PURLINS;
 const path=gableEdgePath(roof.outer),sd=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 const toEdge=(p:Pt)=>Math.min(...path.slice(1).map((q,k)=>sd(p,path[k]!,q)));
 // the purlins' bottom corners (under the glazing by gap + depth) within 0.3 m of the gable edge
 let close=0;
 for(let i=0;i<ribs.positions.length;i+=3){const x=ribs.positions[i]!,y=ribs.positions[i+1]!,z=ribs.positions[i+2]!;
  if(Math.abs(roofHeight(x)-U.gap-U.depth-y)>.04)continue; // a corner's x is off the box's centre, the slope ~0.8
  const d=toEdge([x,z]);assert.ok(d>=U.gableEnd*.2,'kept off the outline itself');if(d<.3)close++;}
 assert.ok(close>=100,`${close} purlin ends at the gable screens`);
});

test('W9 S2: the lattice\'s purlins (under the rafters) run on from the last rafter into the gable screens on the ruled gable edge',()=>{
 const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),sec=waverleyStructureBatches(plan,{detail:true}).secondary,S=WAVERLEY_STRUCTURE;
 const path=gableEdgePath(plan.outline),sd=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 const toEdge=(p:Pt)=>Math.min(...path.slice(1).map((q,k)=>sd(p,path[k]!,q)));
 let close=0;for(let i=0;i<sec.positions.length;i+=3){const d=toEdge([sec.positions[i]!,sec.positions[i+2]!]);if(d<S.gablePurlinEnd+.1)close++;}
 assert.ok(close>=200,`${close} purlin corners at the gable screens`);
});

test('W9 F5: the steps\' roof steel pale grey, under the mullions',()=>{
 assert.ok(luma(STEPS_COLOURS.headSteel)>.35&&luma(STEPS_COLOURS.headSteel)<luma(STEPS_COLOURS.mullion),'pale, still a step under the mullions');
});

test('W9 F5: the steps canopy\'s glazing bars face the eye below but are shaded as lit through the glass (normals up), in both steels',()=>{
 const sc=buildWaverleyScene({lighting:false});
 try{
  // re-pinned wave 45 (deliberate; F5 night, both frontage scorers on 6e336ca8: navy beams beside cream trees): the flat bays' roof
  // steel, bars included, moved to the steps wall's mesh in its own key, ROOF_STEEL_W45 (lit at night as the trees' arm tops); both
  // meshes are read, and a bar in either pale steel (the mullion tone or ROOF_STEEL_W45) counts as the second steel; same test, same 40 and 200
  const lit=[0,0];
  for(const name of ['waverley-frontage-structure','waverley-steps-wall']){
  const g=(sc.parts.buildings.getObjectByName(name) as THREE.Mesh).geometry,p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color'),ix=g.getIndex()!;
  const tones=[STEPS_COLOURS.headSteel,STEPS_COLOURS.mullion,ROOF_STEEL_W45].map(rgb),is=(v:number,t:number[])=>Math.abs(c.getX(v)-t[0]!)<1e-3&&Math.abs(c.getY(v)-t[1]!)<1e-3&&Math.abs(c.getZ(v)-t[2]!)<1e-3;
  for(let i=0;i<ix.count;i+=3){const [a,b,d]=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];const k=Math.min(1,tones.findIndex(t=>is(a,t)));if(k<0)continue;
   const A=new THREE.Vector3().fromBufferAttribute(p,a),B=new THREE.Vector3().fromBufferAttribute(p,b),D=new THREE.Vector3().fromBufferAttribute(p,d);
   const face=B.sub(A).cross(D.sub(A)).normalize();
   // re-pinned wave 13 (deliberate; F5 item 2: the roof's planes now pitch 27 degrees to a ridge, R-wv1-d2, so a bar in them faces
   // down at cos 27 = 0.89; was -0.95 under the 12 degree pitch)
   if(face.y<-.85&&n.getY(a)>.99&&n.getY(b)>.99&&n.getY(d)>.99)lit[k]++;}}
  assert.ok(lit[0]!>=40&&lit[1]!>=200,`down-facing bars shaded up: ${lit}`);
 }finally{sc.dispose();}
});
