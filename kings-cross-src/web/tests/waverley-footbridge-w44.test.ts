// Waverley wave 44, the footbridge (S6; both d9e12bbb station baselines, wv-footbridge-p11): varied riveted gusset plates, and lift cases
// with landing doors, a head band and framed glass.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {footbridgeIronMaterial,waverleyFootbridges,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS,WAVERLEY_FOOTBRIDGE_PAINT} from '../src/waverley-footbridges.ts';
import {waverleyW44Gusset,waverleyW44LiftFace,WAVERLEY_W44_GUSSETS,WAVERLEY_W44_LIFT,WAVERLEY_W44_PLATE_U} from '../src/waverley-footbridge-w44.ts';
import {rgb} from '../src/materials.ts';

const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
const built=waverleyFootbridges({data:unpackWaverleyScene(dataFile as never),ground:flat} as never),F=WAVERLEY_FOOTBRIDGE;
/** The ironwork on d9e12bbb on this flat ground (MEASURED), and the wave's allocation (brief: +1,500 triangles). */
// re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out; MEASURED): the enclosed span and its two lifts were 3,853 triangles of this draw; the bounds move down by exactly that
const W55_SPAN=3853;
const BASE_PAINT=25227-W55_SPAN,ALLOWED=1500;
const fragment=():string=>{const m=footbridgeIronMaterial(),sh={uniforms:{},fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>\n#include <uv_vertex>'};m.onBeforeCompile(sh as never,undefined as never);m.dispose();return sh.fragmentShader;};

test('W44 S6 gap 1: the gussets vary - four plates, the bearing plate at the run ends, no one working plate on most panel points',()=>{
 const {paint}=built,U=WAVERLEY_W44_PLATE_U,count=[0,0,0,0];let old=0;
 for(let i=0;i<paint.count;i+=1){const v=paint.uvs[2*i+1]!,u=paint.uvs[2*i]!;if(v<101||v>=105)continue;
  if(u<U.base-1){old++;continue;}
  const k=Math.floor((u-(U.base-1))/U.step);count[k]!++;
  // the plate's corner sits at its variant's size: the height off the chord is 0 or the variant's rise
  const h=v%2-1.005,P=WAVERLEY_W44_GUSSETS.plates[k]!;assert.ok(Math.abs(h)<1e-6||Math.abs(h-P.rise)<1e-6,`variant ${k} corner ${h.toFixed(3)} m up`);}
 assert.equal(old,0,'every gusset carries its variant');
 const all=count.reduce((a,b)=>a+b,0);
 for(let k=0;k<4;k++)assert.ok(count[k]!>=.06*all,`plate ${k}: ${count[k]} of ${all} corners`);
 assert.ok(Math.max(...count)<=.5*all,'no plate on more than half the panel points');
 const sizes=new Set(WAVERLEY_W44_GUSSETS.plates.map(p=>`${p.foot}/${p.rise}`));assert.equal(sizes.size,4,'four distinct plates');
});

test('W44 S6 gap 1: the plates are finished by w44Plate, rivets in lines along the members, and the bearing plate stiffened',()=>{
 const s=fragment();
 assert.match(s,/vW30Truss\.y >= 100\.0 && vW30Truss\.x >= 1\.500 \) \{\n\s*w30Tone = w44Plate\( vW30Truss, w35Pu, w35Pv \);/,'the varied plates take the wave-44 finish');
 assert.match(s,/float w44Plate\( vec2 t, float pu, float pv \)/);
 // three rivet lines on a gusset: along the chord, up the vertical, out along each diagonal at the truss's slope
 const slope=F.panel/(F.girder-2*F.chord);assert.ok(s.includes(`${slope.toFixed(4)} * s`),'the diagonal line at the members\' slope');
 assert.match(s,/along the chord/);assert.match(s,/up the vertical/);assert.match(s,/stiff = mix\( 1\.0, /);
});

test('W44 S6 gap 2: every lift case has landing doors on the face toward its deck, a head band where it runs past the soffit, inside the allocation',()=>{
 const {paint,plan}=built,L=WAVERLEY_W44_LIFT,leafShades=L.sheen.flatMap(c=>[1,L.foot].map(k=>rgb(c).map(v=>v*k))),panelC=rgb(L.panelC),gilt=rgb(WAVERLEY_FOOTBRIDGE_PAINT.gilt),green=rgb(WAVERLEY_FOOTBRIDGE_PAINT.caseGreen),same=(i:number,c:readonly number[])=>[0,1,2].every(j=>Math.abs(paint.colors[3*i+j]!-c[j]!)<1e-6);
 assert.ok(plan.shafts.length>=6,`${plan.shafts.length} cases`);
 for(const s of plan.shafts){
  const n=waverleyW44LiftFace(s.at,WAVERLEY_FOOTBRIDGE_DECKS.map(d=>d.path));let leaves=0,lo=Infinity,hi=-Infinity,band=0,panelLo=Infinity,dado=0;
  for(let i=0;i<paint.count;i++){const x=paint.positions[3*i]!-s.at[0],y=paint.positions[3*i+1]!,z=paint.positions[3*i+2]!-s.at[1];
   if(Math.hypot(x,z)>3)continue;
   const out=x*n[0]+z*n[1];
   // pass 2: no sunk dado panel (gilt, 0.12 m out) on the landing face; the indicator's foot on the surround's head
   if(same(i,gilt)&&out>F.shaftHalf+.05&&y<s.y0+1)dado++;
   if(same(i,panelC))panelLo=Math.min(panelLo,y);
   if(leafShades.some(c=>same(i,c))){leaves++;lo=Math.min(lo,y);hi=Math.max(hi,y);
    assert.ok(Math.abs(x*n[0]+z*n[1]-(F.shaftHalf+L.proud-L.leafIn))<1e-6,'the leaves stand out on the landing face');}
   if(same(i,green)&&Math.abs(y-(F.soffit-L.band))<1e-6&&Math.abs(Math.max(Math.abs(x),Math.abs(z))-F.shaftHalf-.03)<1e-6)band++;}
  assert.equal(leaves,24,`${s.id}: two leaves, each three sheen bands`);
  assert.equal(dado,0,`${s.id}: the dado's sunk panel left off the landing face`);
  assert.ok(Math.abs(panelLo-(hi+L.headH))<1e-6,`${s.id}: the indicator seated on the head`);
  assert.ok(hi-lo>=2&&lo>=s.y0-1e-6&&hi<Math.min(s.y1,F.soffit),`${s.id}: a door ${lo.toFixed(2)}-${hi.toFixed(2)} m, under the soffit`);
  assert.equal(band>0,s.y1>F.soffit+.5,`${s.id}: a head band only where the case runs on past the soffit`);
 }
 // the case under the main bridge in wv-footbridge-p11 (node 3838742965) opens west, toward the main deck's line beside it
 assert.deepEqual(waverleyW44LiftFace([83.2,11.2],WAVERLEY_FOOTBRIDGE_DECKS.map(d=>d.path)),[-1,0]);
 assert.ok(paint.triangles>BASE_PAINT&&paint.triangles<=BASE_PAINT+ALLOWED,`${paint.triangles} ironwork triangles, d9e12bbb drew ${BASE_PAINT}`);
});

test('W44 pass 3: the bottom chord\'s tall plates repeat across a span, and the door panel sits behind the corner posts\' faces',()=>{
 // a 20-panel run: away from the ends, the bottom chord runs its tall plates across the span
 // Re-pinned wave 50 gussets (deliberately, the same exact form): the plates are now graded by size from the nearest bearing
 // (waverley-gussets-w50.ts; both 9fbd9a3b station baselines, S6: "the gussets along the girder are near-uniform"), so a run with no
 // column under it takes the large plate next to each end and the slim tall plate (1) on every bottom-chord panel point between; was
 // [2,2,2,1,1,1,2,2,2,1,1,1,2,2,2], wave 44's grouped rhythm of broad and tall plates of one size.
 const lower=Array.from({length:21},(_,i)=>waverleyW44Gusset(i,20,false,[0,0],false,7).variant);
 assert.deepEqual(lower.slice(3,18),[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],`bottom chord plates ${lower.join('')}`);
 // the corner post (shaftCase): 0.13 m either side of a point 0.05 m in from the case's face, so its face stands 0.08 m out
 const L=WAVERLEY_W44_LIFT,postFace=.08,postInner=F.shaftHalf-.05-.13;
 assert.ok(L.infill<postFace&&L.infill>.06,'the panel behind the post\'s face and in front of the base (0.06)');
 assert.ok(L.under>0&&F.shaftHalf-.18+L.under<F.shaftHalf-.05+.13,'the panel\'s edge runs in under the post');void postInner;
});
