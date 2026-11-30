// Wave 8, station roof and ironwork (station baseline 8b85c035, S1 and S2 "what blocks 9"): members shaded as I-sections with rivet rows,
// the braces a layer under the purlins, the glazing's sun silvering, the floating tray run's risers in the tray's grey, and the gable
// arcade's mouldings.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE,waverleyStructureBatches,WAVERLEY_W8_IRON_UV,WAVERLEY_W12_RIVETS} from '../src/waverley-station-structure.ts';
import {addRoofSheen,WAVERLEY_ROOF_SILVER} from '../src/waverley-roof.ts';
import {waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT} from '../src/waverley-furniture.ts';
import {WAVERLEY_W8_ARCADE} from '../src/waverley-station-textures.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8')),data=unpackWaverleyScene(json('waverley-scene.json'));
const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const U=WAVERLEY_W8_IRON_UV;

test('W8 S2: with detail every roof member face says its section part in UV; the plain (Perth) structure carries no UVs',()=>{
 const b=waverleyStructureBatches(plan,{detail:true}),plain=waverleyStructureBatches(plan);
 assert.equal(plain.ironwork.textured,false);assert.equal(plain.secondary.textured,false);
 const classes=(batch:typeof b.ironwork)=>{const n=new Map<number,number>();for(let i=1;i<batch.uvs.length;i+=2){const c=Math.floor(batch.uvs[i]!);n.set(c,(n.get(c)??0)+1);}return n;};
 const iron=classes(b.ironwork),sec=classes(b.secondary);
 for(const c of [U.web,U.flange,U.rivet])assert.ok((iron.get(c)??0)>1000,`ironwork class ${c}: ${iron.get(c)}`);
 assert.ok((sec.get(U.angle)??0)>1000,`braces as angles: ${sec.get(U.angle)}`);
 // a riveted face is an underside: its normal points down
 let down=0,up=0;for(let i=0;i<b.ironwork.uvs.length/2;i++)if(Math.floor(b.ironwork.uvs[i*2+1]!)===U.rivet)(b.ironwork.normals[i*3+1]!<0?down++:up++);
 assert.ok(down>0&&up===0,`rivets on undersides only (${down} down, ${up} up)`);
});

test('W8 S2: the ironwork program shades a web darker than its flange edges, dots rivets near, fades them far, leaves other faces alone',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 assert.match(t.vertexShader,/vIronUv = uv;/);
 const block=t.fragmentShader.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!;
 const code=new Glsl('').snippet(block);
 const run=(u:number,v:number,width=.002)=>{DERIVATIVES.width=width;const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=.002;}};
 const at=(cls:number,f:number)=>cls+U.span*f;
 assert.equal(run(1,0),1,'a lamp or tray (v 0) is untouched');
 // Re-pinned wave 12 roof (deliberately; WAVERLEY_W12_RIVETS): the web's row of heads is dark now and grouped round each whole u (a panel
 // point), and u 1 put the flange-edge sample on a head; the section is read at u 1.5, mid-panel, clear of the heads (same thresholds).
 const web=run(1.5,at(U.web,.5)),edge=run(1.5,at(U.web,.05)),shadow=run(1.5,at(U.web,1-U.flangeTop-U.shadowBand/2));
 assert.ok(edge>web+.4&&shadow<web,`flange edge ${edge}, web ${web}, shadow ${shadow}`);
 // a rivet head: on a row, at a pitch's middle; between rivets nothing (bar the arris, away from it here)
 const on=run(WAVERLEY_W12_RIVETS.pitch/2,at(U.rivet,U.rivetRows[0])),off=run(0,at(U.rivet,U.rivetRows[0]));
 // Re-pinned wave 10 roof fix (deliberately; w10 roof p2 score, defect 1: the dark-cored heads read as perforations): a head is a small
 // bright dot now, not a dark one (WAVERLEY_W10_RIVETS); between rivets still nothing.
 // Re-pinned wave 12 roof (deliberately; station baseline 90b121cd, S2 item 2, both scorers: the bright heads read as pale beads, R-wv1-b3's
 // are small dark heads; WAVERLEY_W12_RIVETS): a head is a small dark dot again, a solid one (no ring), at the same 0.3 margin from 1.
 assert.ok(on<.7&&off===1,`rivet ${on}, between ${off}`);
 assert.ok(run(U.rivetPitch/2,at(U.rivet,U.rivetRows[0]),.2)>.97,'far away the rivets fade out (only the arrises\' faint mean remains)');
 assert.ok(run(1,at(U.angle,.1))>run(1,at(U.angle,.6))+.2,'a brace has a lit leg edge');
});

test('W8 S1: the glazing\'s silver sheen favours the sun-facing slopes S1 sees over wv-north-bridge-west\'s (N.L 0.88 against 0.64)',()=>{
 const V=WAVERLEY_ROOF_SILVER,s=(nl:number)=>Math.pow(nl,V.power)*V.gain;
 assert.ok(s(.88)>5*s(.64),`${s(.88)} against ${s(.64)}`);
 assert.ok(V.near+V.far*.75*.75>1.3*(V.near+V.far*.55*.55),'it grows toward the far, glancing rows');
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 const sheen=t.fragmentShader.split('// waverley-roof-sheen-begin')[1]!.split('// waverley-roof-sheen-end')[0]!;
 assert.match(sheen,/silver = pow\(silverNL,/);assert.match(sheen,/silver\*\(WAVERLEY_SHEEN_DAY\)/,'off at night with the sheen');
});

test('W8 S4: the second tray run\'s risers are the tray\'s grey, not the pale steel they vanished against; the arcade is moulded',()=>{
 const l=(c:number)=>.2126*(c>>16)+.7152*((c>>8)&255)+.0722*(c&255);
 // Re-pinned wave 11 (deliberately; station baseline 50760dd3, S4 item 2: pale galvanised trays, R-wv1-b3): the risers stay the tray's
 // own grey, which is no longer 30 under the wave-7 riser's 0xbcc2c6, since the tray itself is now that pale.
 assert.equal(WAVERLEY_FURNITURE_PAINT.riser,WAVERLEY_FURNITURE_PAINT.tray,'the tray\'s grey');
 // pass 3: each second run's risers carry the run's ladder map up to the girder's underside, both faces (2 corners there a face)
 const roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const {trays}=waverleyFurnitureBatches({...fp,clusters:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]});
 const S=WAVERLEY_STRUCTURE,top=S.platformGirderTop-S.platformGirderDepth,n=fp.trays.filter(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])>=WAVERLEY_FURNITURE.run2Min).length;
 let up=0;for(let i=1;i<trays.positions.length;i+=3)if(Math.abs(trays.positions[i]!-top)<.02)up++;
 // Re-pinned wave 14 (deliberately; station baseline 7f37b527, S4 item 2, both scorers: the mapped riser read as a perforated square
 // panel beside the run in wv-platform-11-east): no ladder skin climbs to the girder any more; the run hangs on stay rods
 // (waverley-fitout-w7.test.ts).
 assert.ok(n>0);assert.equal(up,0,`${up} ladder-skin corners at the girder for ${n} second runs`);
 // fix (w8 ironwork score: the slanting riser read as an angled bar in wv-platform-11-east): upright, every top corner straight over a
 // corner at the run's lip
 const P=trays.positions,lip=WAVERLEY_FURNITURE.trayBottom+WAVERLEY_FURNITURE.run2Rise+WAVERLEY_FURNITURE.trayLip,feet:number[][]=[];
 for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]!-lip)<1e-6)feet.push([P[i]!,P[i+2]!]);
 for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]!-top)<.02)assert.ok(feet.some(([x,z])=>Math.hypot(x-P[i]!,z-P[i+2]!)<1e-6),'a riser corner over its foot');
 assert.ok(WAVERLEY_W8_ARCADE.pilaster>0&&WAVERLEY_W8_ARCADE.dentil<.5&&WAVERLEY_W8_ARCADE.key[1]>WAVERLEY_W8_ARCADE.course);
});
