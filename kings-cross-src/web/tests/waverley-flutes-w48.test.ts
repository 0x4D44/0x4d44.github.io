// Wave 48, S2 finer column flutes (waverley-flutes-w48.ts): 16 flutes a turn drawn by the fittings' program from the shaft's radial
// normals, on wave 47's 48 triangles; only the shafts' corners pass its gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,WAVERLEY_PAINT,WAVERLEY_W26_CAB_ROAD,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {WAVERLEY_W47_FLUTING} from '../src/waverley-fluting-w47.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {WAVERLEY_W55_STEEL,w55EdgeZ} from '../src/waverley-roof-w55.ts';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_W48_FLUTES} from '../src/waverley-flutes-w48.ts';

const F=WAVERLEY_W48_FLUTES,S=WAVERLEY_STRUCTURE;
const data=unpackWaverleyScene(dataFile as never);
const st=buildWaverleyStation(data,{rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})});
const mesh=st.platforms.getObjectByName('waverley-columns-and-furniture') as THREE.Mesh;

test('W48 S2: the flute gate passes every shaft corner and no other corner in the fittings\' draw, and each shaft corner\'s normal is radial',()=>{
 const g=mesh.geometry,p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color'),P=rgb(WAVERLEY_PAINT.column);
 const roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
 const cols=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS).columns.filter(q=>!q.ghost);
 // the gate as the program has it (waverley-flutes-w48.ts w48ColorGlsl)
 const pass=(i:number):boolean=>{const v=[c.getX(i),c.getY(i),c.getZ(i)],k=(v[0]*P[0]+v[1]*P[1]+v[2]*P[2])/(P[0]**2+P[1]**2+P[2]**2);
  return k>F.match[0]&&k<F.match[1]&&Math.hypot(v[0]-k*P[0],v[1]-k*P[1],v[2]-k*P[2])<F.eps&&Math.abs(n.getY(i))<F.level;};
 // a shaft corner: on a circle of the shaft's radius or its flute floors', between the pedestal and the capital
 const y1=WAVERLEY_LEVELS.platform+S.pedestalHeight,y2=S.platformGirderTop-S.platformGirderDepth-S.abacus-S.capitalHeight;
 // wave 55 (2026-12-29): the roof slot's five columns are the same fluted shaft standing on the cab road, to the slot's own girder
 // (waverley-roof-w55.ts), so they are shafts too, between their own two levels
 const W55=WAVERLEY_W55_STEEL,road=WAVERLEY_LEVELS.ground+WAVERLEY_W26_CAB_ROAD.lift+S.pedestalHeight,girder=W55.girderTop-S.platformGirderDepth-S.abacus-S.capitalHeight;
 assert.equal(W55.columns.length,5);assert.ok(cols.length>=20,`${cols.length} columns`);
 const shafts=[...cols.map(q=>[q.x,q.z,y1,y2]),...W55.columns.map(x=>[x,w55EdgeZ(W55.sides[0],x),road,girder])] as [number,number,number,number][];
 let shaft=0,other=0,radial=0;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),onShaft=shafts.some(([x,z,lo,hi])=>{if(Math.abs(y-lo)>=1e-4&&Math.abs(y-hi)>=1e-4)return false;const r=Math.hypot(p.getX(i)-x,p.getZ(i)-z);
   if(Math.abs(r-S.shaftRadius)>1e-4&&Math.abs(r-S.shaftRadius*S.fluteDepth)>1e-4)return false;
   // the corner's normal points straight out from the axis at its own angle
   if(Math.abs((n.getX(i)*(p.getX(i)-x)+n.getZ(i)*(p.getZ(i)-z))/r-1)<1e-4)radial++;
   return true;});
  if(onShaft){shaft++;assert.ok(pass(i),`shaft corner ${i} fails the gate`);}
  else if(pass(i))other++;
 }
 // three quads a flute, four corners a quad, on every column
 assert.equal(shaft,shafts.length*WAVERLEY_W47_FLUTING.flutes*3*4,`${shaft} shaft corners`);
 assert.equal(other,0,`${other} corners off the shafts pass the flute gate`);
 assert.equal(radial,shaft,`${radial} of ${shaft} shaft corners radial`);
});

test('W48 S2: 16 to 24 flutes a turn, a multiple of wave 47\'s 8, faded out before a flute is 2 px, the groove floor darker than its arris',()=>{
 assert.ok(F.flutes>=16&&F.flutes<=24&&F.flutes%WAVERLEY_W47_FLUTING.flutes===0,`${F.flutes} flutes`);
 assert.ok(F.fade[0]<F.fade[1]&&F.fade[1]<=.5,'gone where a flute covers 2 px or fewer');
 assert.ok(F.lit>F.edge&&F.edge>F.floor&&F.floor>=.8,'fillet over arris over floor');
 assert.ok(F.tilt>0&&F.tilt<1);
 // the shaft's mean paint across a flute at or over wave 47's (BASE's shaft mean held, brief item 2)
 const W=WAVERLEY_W47_FLUTING,h=F.fillet/2,mean=F.fillet*F.lit+(1-F.fillet)*(F.edge+F.floor)/2,w47=W.fillet*W.lit+(1-W.fillet)*(1+W.floor)/2;
 assert.ok(mean>=w47-.01,`mean paint ${mean.toFixed(3)} vs wave 47's ${w47.toFixed(3)}`);assert.ok(h>0);
});

test('W48 S2: the fittings\' program draws the flutes after the vertex colour and turns the normal after the maps',()=>{
 const m=mesh.material as THREE.MeshLambertMaterial,sh={vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);const fs=sh.fragmentShader;
 assert.ok(m.customProgramCacheKey().includes('waverley-shaft-flutes'));
 const a=fs.indexOf('waverley-shaft-flutes-begin'),b=fs.indexOf('waverley-shaft-flutes-normal-begin');
 assert.ok(a>fs.indexOf('#include <color_fragment>')&&a<fs.indexOf('#include <normal_fragment_begin>'),'the paint after the vertex colour');
 assert.ok(b>fs.indexOf('#include <normal_fragment_maps>')&&b<fs.indexOf('#include <lights_fragment_begin>'),'the normal before the lights');
 assert.ok(!/\bfor\s*\(/.test(fs.slice(a,fs.indexOf('waverley-shaft-flutes-end'))),'no loop');
});
