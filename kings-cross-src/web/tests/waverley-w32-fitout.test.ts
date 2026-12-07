// Wave 32, station fit-out (station baselines 8c4c42f5, S2 and S4): the trays a ladder of lengthwise cables, not a perforated plate; the
// pendants dark bells over opal bowls on longer drops; the kiosks with glazed doors, end signs, a counter ledge and an awning.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import * as F from '../src/waverley-furniture.ts';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const fp=waverleyFitClear(F.waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const none={clusters:[],trays:[],columnScreens:[],benches:[],wires:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]};

test('W32 S2: the tray map is a ladder of cables laid along the tray (stripes constant along it), mid grey, with pale rails and rungs (R-wv1-b3)',()=>{
 const t=F.trayTexture(),d=t.image.data as Uint8Array,w=t.image.width,h=t.image.height,px=(i:number,j:number)=>d[4*(j*w+i)]!;
 // between rungs every column is one tone down the tile: cables run along the tray, not a perforated grid
 for(let i=3;i<w-3;i++){const col=Array.from({length:h},(_,j)=>j).filter(j=>j%32>=3).map(j=>px(i,j));assert.equal(new Set(col).size,1,`column ${i} varies along the tray`);}
 // across a row the cables differ from each other, a dark line between, well under the pale rails
 const row=Array.from({length:w-6},(_,k)=>px(k+3,10));assert.ok(new Set(row).size>=5,'several cable shades');
 assert.ok(px(1,10)-Math.max(...row)>=80,'the rail top well over every cable');assert.ok(Math.min(...row)<=90,'a dark line between cables');
 let sum=0;for(let i=0;i<d.length;i+=4)sum+=d[i]!;const mean=sum/(w*h);assert.ok(mean>110&&mean<170,`mean ${mean.toFixed(0)}: mid grey, not white, not black`);
});

test('W32 S4: the pendants hang as dark bells over opal bowls on long drops, their centres and night heads unchanged',()=>{
 const T=F.WAVERLEY_FURNITURE,G=F.WAVERLEY_GLOBE,deck=WAVERLEY_LEVELS.platform,cy=deck+T.globeBottom+G.equator,top=cy+G.ball;
 assert.ok(Math.abs(T.globeBottom+G.equator-4.19)<1e-9,'the centre where it was (the halo lift and pools)');
 assert.ok(G.ball<=.13,'narrower than the 0.17 globe');
 assert.ok(G.capRise+G.capDrop>=1.5*G.ball,'a bell taller than the bowl is round');assert.ok(G.capTop<=.4*G.capRim,'flaring from the rod');
 assert.ok(T.trayBottom-top>=.8,`a ${(T.trayBottom-top).toFixed(2)} m drop to the tray (0.27 m before)`);
 assert.ok(T.trayBottom+T.run2Rise+T.trayLip<WAVERLEY_STRUCTURE.platformGirderTop-WAVERLEY_STRUCTURE.platformGirderDepth,'the runs under the girder');
 assert.ok(T.rodWidth>=.04,'a rod that reads');
 const o=F.waverleyFurnitureBatches({...none,clusters:fp.clusters.slice(0,1)}).overhead,[hx,hz]=fp.clusters[0]!.heads[0]!;
 let rodTop=0;for(let i=0;i<o.positions.length;i+=3)if(Math.abs(o.positions[i+1]!-T.trayBottom)<1e-9&&Math.hypot(o.positions[i]!-hx,o.positions[i+2]!-hz)<.05)rodTop++;
 assert.ok(rodTop>=2,'the rod reaches the tray');
});

test('W32 S4: each kiosk has a glazed door and a sign on each end, a counter ledge and an awning with a valance on each long side, 32 triangles',()=>{
 const K=F.WAVERLEY_W12_KIOSK,Q=F.WAVERLEY_W32_KIOSK,one={...none,kiosks:fp.kiosks.slice(0,1)},deck=WAVERLEY_LEVELS.platform,k=fp.kiosks[0]!;
 const b=F.waverleyFurnitureBatches(one).fittings,base=F.waverleyFurnitureBatches({...none}).fittings;
 // MEASURED: a wave-12 kiosk drew 76 triangles; the wave-32 additions are 32 more (+352 for the 11 kiosks)
 // Re-pinned wave 36 kiosks (deliberately, same form): -4, the body's two long faces left out, its sides set back behind corner posts
 // drawn in waverley-w36-kiosks.ts (waverley-w36-kiosks.test.ts pins those, +20 a kiosk).
 // Re-pinned wave 38 office (deliberately, same form; waverley-w38-office.test.ts pins the parts): +24, the hidden inset lights, frame and
 // mullions, the door box and the fascia rules gone (-40, -4 the body's ends), real mullions and transoms (+32) and each end a door in an
 // opening (+40); the painted door faces gone from the fronts (-4), so +20 a kiosk in all. Pass 2: -4, the leaf painted on the fronts
 // in its opening (+4 there) with only the fanlight here, the hidden body and fascia tops gone, a moulding round each plaque.
 assert.equal(b.triangles-base.triangles,76+32-4+20);
 const P=b.positions,C=b.colors,is=(i:number,hex:number)=>{const c=rgb(hex);return Math.abs(C[i]!-c[0]!)<1e-6&&Math.abs(C[i+1]!-c[1]!)<1e-6&&Math.abs(C[i+2]!-c[2]!)<1e-6;};
 const along=k.rotY+Math.PI/2,ax=Math.cos(along),az=-Math.sin(along),u=(i:number)=>(P[i]!-k.x)*ax+(P[i+2]!-k.z)*az,v=(i:number)=>-(P[i]!-k.x)*az+(P[i+2]!-k.z)*ax;
 // the end glass and sign: on both end faces (|u| past half the length)
 let glassEnds=new Set<number>(),signEnds=new Set<number>(),awning=0,ledge=0;
 for(let i=0;i<P.length;i+=3){const y=P[i+1]!-deck;
  // re-pinned wave 38 office (deliberately): the glazed door set back in its opening (WAVERLEY_W38_KIOSK.door[2]), not on the end face
  if(is(i,K.glassHigh)&&Math.abs(u(i))>k.length/2-F.WAVERLEY_W38_KIOSK.door[2]-1e-6)glassEnds.add(Math.sign(u(i)));
  if(is(i,K.signFace)&&Math.abs(u(i))>k.length/2)signEnds.add(Math.sign(u(i)));
  // pass 3 (w32 p1 cmp score: the awning a flat bar past the corner, over the transom lights): its edge and valance over the transom
  // lights' head and never past the kiosk's ends
  if(Math.abs(Math.abs(v(i))-(F.WAVERLEY_FURNITURE.kioskDepth/2+.04+Q.awning[0]))<1e-6){awning++;assert.ok(y>K.head+.01,`awning or valance at ${y.toFixed(2)} m, over the transom lights`);assert.ok(Math.abs(u(i))<=k.length/2-Q.awningInset+1e-6&&Q.awningInset>=Q.awning[0],'the outer edge drawn in from the corners');}
  if(is(i,Q.ledgeColor)&&Math.abs(Math.abs(v(i))-(F.WAVERLEY_FURNITURE.kioskDepth/2+Q.ledge[0]))<1e-6)ledge++;}
 assert.equal(glassEnds.size,2,'a glazed door each end');assert.equal(signEnds.size,2,'a sign each end');
 assert.equal(awning,16,`${awning} awning and valance corners at the front`);
 assert.ok(Q.awning[2]-Q.awning[1]>K.head&&Q.awning[2]<F.WAVERLEY_FURNITURE.kioskHeight-.35/2-K.sign[1]/2,'sloped, between the transom head and the fascia sign');
 assert.notEqual(Q.awningTop,Q.awningUnder,'a darker underside');assert.notEqual(Q.valanceColor,Q.awningTop,'a separate valance');assert.ok(ledge>=8,`${ledge} ledge corners`);
 assert.ok(Q.awning[0]<WAVERLEY_STRUCTURE.officeRail,'the awning inside the railing');
});
