// Wave 42, signal cages (station baselines e20b453b, S4, both scorers): the heads hung on straps under large, panelled, stepped
// galvanised cages, not faces on small grids; a hot core in each near lens, inside the lens.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {cageMaterial,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_CAGE_FRAME_SHADE,WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT} from '../src/waverley-furniture.ts';
import {WAVERLEY_W42_CAGE} from '../src/waverley-cages-w42.ts';

const D=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(D.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),tracks=waverleyRailPieces(D);
const plan=waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS),tracks),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const none={clusters:[],trays:[],columnScreens:[],benches:[],wires:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]};
const F=WAVERLEY_FURNITURE,G=WAVERLEY_W42_CAGE,top=WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth;
const is=(c:ArrayLike<number>,k:number,hex:number)=>{const w=new THREE.Color(hex);return Math.abs(c[3*k]!-w.r)<1e-5&&Math.abs(c[3*k+1]!-w.g)<1e-5&&Math.abs(c[3*k+2]!-w.b)<1e-5;};
const segDist=(p:Pt,a:Pt,b:Pt):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const trackDist=(p:Pt)=>Math.min(...tracks.map(([a,b])=>segDist(p,a,b)));

test('W42 S4 pass 3: a tall cage, one mesh quad a face (e20b453b\'s pitch); the head on a short fitting under it, a round hood over each lens',()=>{
 assert.ok(F.cageHeight-G.gap>F.cageAcross&&F.cageHeight-G.gap>F.cageAlong&&F.cageAlong>=1.1,'a cage taller than wide or deep (R-wv1-b2)');
 const H=F.signalHead,hy=top-F.cageHeight-F.headHeight/2,lensTop=hy+H.lampUp+H.lamp/2;
 for(const step of [false,true]){
  const b=waverleyFurnitureBatches({...none,cages:[{x:5,z:-3,rotY:.6,ref:'',step}]} as never).cages;
  let cageTris=0,cageMin=Infinity,fit=0,hood=0,hoodTop=0;const us=new Set<number>();
  for(let t=0;t<b.indices.length;t+=3){const k=b.indices[t]!,ps=[0,1,2].map(i=>b.indices[t+i]!),ys=ps.map(q=>b.positions[3*q+1]!);
   if(is(b.colors,k,WAVERLEY_FURNITURE_PAINT.cage)){cageTris++;cageMin=Math.min(cageMin,...ys);ps.forEach(q=>us.add(b.uvs[2*q]!));}
   else if(is(b.colors,k,WAVERLEY_FURNITURE_PAINT.head)){
    if(Math.abs(Math.max(...ys)-(top-F.cageHeight+G.gap))<1e-6){fit++;const xs=ps.map(q=>b.positions[3*q]!),zs=ps.map(q=>b.positions[3*q+2]!);assert.ok(Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs))<.35,'a short narrow fitting, not a rail');}
    else if(b.normals[3*k+1]!>.2&&Math.min(...ys)>=hy+H.lampUp-1e-6&&Math.max(...ys)>hy+H.lampUp+.05){hood++;hoodTop=Math.max(hoodTop,...ys);const vs=ps.map(q=>(b.positions[3*q]!-5)*Math.sin(.6)+(b.positions[3*q+2]!+3)*Math.cos(.6));assert.ok(Math.max(...vs.map(Math.abs))>=F.headDepth/2+.08,'a hood stands out past the face');}}}
  assert.equal(cageTris,step?14:8,`one quad a face (step ${step})`);assert.deepEqual([...us].sort(),[0,1],'each face the whole 0-1 map');
  assert.ok(Math.abs(cageMin-(top-F.cageHeight+G.gap))<1e-6&&G.gap>0&&G.gap<=.1,`the cage's floor ${G.gap} m over the head (step ${step})`);
  assert.equal(fit,4,'the fitting, two faces');assert.equal(hood,24,'two round hoods of six flats, each running through both faces');assert.ok(hoodTop>=lensTop-1e-6&&hoodTop<=top-F.cageHeight+.001,'over the lenses, under the cage'); // re-pinned wave 55 (the owner's ruling of 2026-12-29: where a photo and an older look test disagree, the photo wins: signal heads): was wave 42's flat bar over the pair
 }
});

test('W42 S4: the stepped boxes sit away from their track, clear of every track, tube, column, lamp and other cage',()=>{
 const S=G.step,stepped=fp.cages.filter(c=>c.step);
 assert.ok(stepped.length>=fp.cages.length/3,`${stepped.length} of ${fp.cages.length} cages stepped`);
 const fit=[...plan.columns,...plan.lamps,...plan.screens,...plan.signs].map(q=>[q.x,q.z] as Pt),r=Math.hypot(S.across,S.along)/2;
 for(const c of stepped){const d:Pt=[Math.sin(c.rotY),Math.cos(c.rotY)],n:Pt=[d[1],-d[0]],off=F.cageAcross/2+S.across/2,mid:Pt=[c.x+n[0]*off,c.z+n[1]*off];
  assert.ok(trackDist(mid)>trackDist([c.x,c.z])+.5,'the step on the side away from the track');
  for(const a of [-1,1])for(const e of [-1,1]){const p:Pt=[mid[0]+n[0]*a*S.across/2+d[0]*e*S.along/2,mid[1]+n[1]*a*S.across/2+d[1]*e*S.along/2];assert.ok(trackDist(p)>=S.clearTrack,`step corner ${trackDist(p).toFixed(2)} m off a track`);}
  assert.ok(fp.ole.every(o=>Math.hypot(o.tube[0]-mid[0],o.tube[1]-mid[1])>=r+S.clearTube),'clear of the drop tubes');
  assert.ok(fit.every(q=>Math.hypot(q[0]-mid[0],q[1]-mid[1])>=r+S.clearFitting),'clear of columns, lamps, screens and signs');
  assert.ok(fp.cages.every(o=>o===c||Math.hypot(o.x-mid[0],o.z-mid[1])>=S.clearCage),'clear of the other cages');}
});

test('W42 S4 pass 3: dark mid-grey paint and frame, the board no wider than 0.6 m, a frame bar down each face\'s middle',()=>{
 assert.ok(WAVERLEY_FURNITURE_PAINT.cage<=0x9aa1a5&&WAVERLEY_CAGE_FRAME_SHADE<=60,'no paler than e20b453b\'s');
 assert.ok(F.headWidth<=.6,'the board no wider than e20b453b\'s (pinned at 0.6 or more, waverley-w26-platforms.test.ts:38)');
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 cageMaterial().onBeforeCompile(t,undefined as never);const fs=t.fragmentShader;
 assert.match(fs,/waverley-w42-cage-begin\nfloat w42Px = fwidth\(vMapUv\.x\)[^\n]*\nif \(vColor\.g > 0\.2/,'the derivative outside the branch');
 assert.match(fs,/abs\(vMapUv\.x - 0\.5\)\);\n  diffuseColor\.rgb = mix\(diffuseColor\.rgb, vColor\.rgb \* 0\.235 \* waverleyW41Inner, w42Bar\);\n  diffuseColor\.a = max\(diffuseColor\.a, w42Bar\);/,'the bar in the frame\'s tone, opaque');
 assert.match(fs,/if \(gl_FrontFacing && diffuseColor\.a > 0\.9 && diffuseColor\.r > 0\.8 \* vColor\.r\) totalEmissiveRadiance \+= vColor\.rgb \* 0\.045;/,'the outer wires\' faint sheen');assert.ok(G.wireGlow>0&&G.wireGlow<=.05,'faint: under the girders at night');
 assert.ok(G.panelBar.half>=.03&&G.panelBar.half<=.05&&G.panelBar.minPx>=1,'a bar as wide as the map\'s edge frame');
 assert.ok(fs.indexOf('waverley-w42-cage-begin')>fs.indexOf('totalEmissiveRadiance *= waverleyW41Inner;'));
});
