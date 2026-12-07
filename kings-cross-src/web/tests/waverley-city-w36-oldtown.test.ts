// Wave 36 Old Town and mid blocks (C5, C1): the Old Town's shaded fronts take more of the sun's bounce (OLD_TOWN_BOUNCE), the mid hips
// a legible cornice under a balustrade (MID_CORNICE, MID_BALUSTRADE), and the city's far slates lose their per-slate speckle (SLATE_FAR).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,MID_ROOFS,MID_CORNICE,MID_BALUSTRADE,OLD_TOWN_BOUNCE,oldTownBounceAt,oldTownBounceGlsl,SLATE_FAR,OLD_TOWN_SLATE,FABRIC_BOUNCE,inOldTown} from '../src/waverley-city.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile),block=(id:string)=>data.buildings.find(b=>b.id===id)!;
const mesh=(g:THREE.Object3D,n:string)=>g.getObjectByName(`waverley-building-${n}`) as THREE.Mesh;
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);return sh;};

test('W36 C5: the Old Town\'s shaded walls take more of the sun\'s bounce, by place, and no wall the Castle view sees does',()=>{
 assert.ok(OLD_TOWN_BOUNCE.share>=.3&&OLD_TOWN_BOUNCE.share<=FABRIC_BOUNCE.share*1.5,'a bounce of the order of the city\'s own');
 for(const p of [[0,300],[150,200],[-200,400],[200,80]] as const){assert.ok(inOldTown([p[0],p[1]]));assert.ok(oldTownBounceAt(p[0],p[1])>.99,`full at ${p}`);}
 for(const p of [[230,-175],[68,-207],[100,0],[0,40]] as const)assert.equal(oldTownBounceAt(p[0],p[1]),0,`none outside the Old Town, ${p}`);
 // the Castle view (eye -600, 30, looking +z, 67 degrees across): none inside its frame
 for(let z=100;z<=480;z+=20)for(let x=-900;x<=-600+.66*(z-30);x+=10)assert.equal(oldTownBounceAt(x,z),0,`none at ${x}, ${z} in the Castle view`);
 const s=buildWaverleyScene({lighting:false});try{
  for(const name of ['walls','ashlar']){const f=program(mesh(s.parts.buildings,name).material as THREE.Material).fragmentShader;
   assert.ok(f.includes(oldTownBounceGlsl('vBounceW'))&&f.includes(OLD_TOWN_BOUNCE.share.toFixed(3)),name);
   assert.match(f,/bounceOld = [^;]*directionalLights\[ 0 \]\.color/,`${name}: by day only (the key light the sun)`);}
  const tops=program(mesh(s.parts.buildings,'tops').material as THREE.Material).fragmentShader;
  assert.doesNotMatch(tops,/bounceOld/,'the slates take no bounce');
  assert.ok(tops.includes('slateFarK')&&tops.includes(SLATE_FAR.near.toFixed(1)),'the far slates ease to the map\'s mean');
  assert.ok(tops.includes(`${(OLD_TOWN_SLATE.lift-1).toFixed(3)} * ${oldTownBounceGlsl('vSlateW')} * smoothstep`),'the Old Town\'s slates lifted by day, by place');
  assert.match(tops,/smoothstep\( 0\.\d+, 0\.\d+, vSlateUp \)/,'the slopes only, not a flat roof');}finally{s.dispose();}
 assert.ok(OLD_TOWN_SLATE.lift>1&&OLD_TOWN_SLATE.lift<=1.6,'a lift, not a repaint');
 assert.ok(SLATE_FAR.near>=80&&SLATE_FAR.keep>0&&SLATE_FAR.keep<1,'near roofs keep every slate; far ones some texture');
});

test('W36 C5: the hipped mid blocks carry a tall pale cornice and a balustrade on the wall line over it, below the platform',()=>{
 assert.ok(MID_CORNICE.under+MID_CORNICE.over>=1.2&&Math.min(...MID_CORNICE.tone)>=1.35,'about 7 px tall and pale at 200 m');
 const ids=Object.entries(MID_ROOFS).filter(([,M])=>M.balustrade).map(([id])=>id);assert.deepEqual(ids.sort(),['relation/963741','way/1321444013','way/84904098']);
 for(const id of ids){const M=MID_ROOFS[id],b=block(id),ring=b.outer.filter((_,i)=>!M.drop.includes(i)),c=buildWaverleyCity({buildings:[b]},T);try{
  const top=T.rangeUnder(ring,4).min,A=mesh(c.group,'ashlar').geometry.getAttribute('position'),Tp=mesh(c.group,'tops').geometry.getAttribute('position');let roof=-Infinity;for(let i=0;i<Tp.count;i++)roof=Math.max(roof,Tp.getY(i));
  const eave=roof-M.rise,rail=eave+M.cornice!.over+MID_BALUSTRADE.height;let on=0;
  for(let i=0;i<A.count;i++)if(Math.abs(A.getY(i)-rail)<1e-4&&ring.some(p=>Math.hypot(p[0]-A.getX(i),p[1]-A.getZ(i))<1e-4))on++;
  assert.ok(on>=ring.length*2,`${id}: ${on} rail corners on the wall line (top ${top})`);
  assert.ok(rail<roof-1,`${id}: the balustrade stands under the platform`);}finally{c.dispose();}}
});
