// Wave 11, station roof (station baseline 50760dd3, S1 and S2 "what blocks 9"): the gable screens' night tone, rivets on the lattice
// flats, quieter cassettes by day, an even roof glow along the bay at night, and the arcade's mouldings in relief.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {buildWaverleyStation,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,waverleyRailPieces,WAVERLEY_W11_WEB_RIVETS} from '../src/waverley-station-structure.ts';
import {addGableFaces,gableWallBatches,WAVERLEY_GABLE_WALL,WAVERLEY_ROOF_W10_GLASS,WAVERLEY_W11_ARCADE_RELIEF} from '../src/waverley-roof.ts';
import * as night from '../src/waverley-night.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8')),data=unpackWaverleyScene(json('waverley-scene.json'));
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const srgb=(l:number)=>255*(l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055);
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};

test('W11 S2: after dark the whole gable screen (glass and bars) takes the glazing\'s night tone; by day nothing changes',()=>{
 // wv-roof-underside night (MEASURED, linear): the screen x 870-890 / y 165-190 at main 50760dd3 (factor 1), at p1's factor and at p2's,
 // against the glazing beside it, x 822-832, 29,32,33 sRGB. Main's screen is 37,42,49. Interpolating p1 and p2 to the glazing gives the factor.
 const main=[.0188,.0235,.0327],p1=[.0097,.0103,.0097],p1T=[.67,.61,.47],p2=[.0144,.0176,.0194],p2T=[.87,.85,.74],glazing=[.0126,.0143,.0152],T=night.WAVERLEY_GABLE_NIGHT_TONE;
 for(let i=0;i<3;i++){
  assert.ok(srgb(main[i]!)-srgb(glazing[i]!)>3,'main is more than 3 levels off');
  const want=p1T[i]!+(p2T[i]!-p1T[i]!)*(glazing[i]!-p1[i]!)/(p2[i]!-p1[i]!),predicted=p1[i]!+(p2[i]!-p1[i]!)*(T[i]!-p1T[i]!)/(p2T[i]!-p1T[i]!);
  assert.ok(Math.abs(srgb(predicted)-srgb(glazing[i]!))<=3&&Math.abs(T[i]!-want)<.01,`channel ${i}: ${T[i]} against ${want.toFixed(3)}`);}
 assert.ok(T.every(t=>t<1)&&T[2]<T[0],'darker and less blue than the screen was');
 const day=new THREE.MeshLambertMaterial();addGableFaces(day);assert.doesNotMatch(compile(day).fragmentShader,/gableNightTone/,'the day program has none of it');
 const scene=new THREE.Scene(),m=new THREE.MeshLambertMaterial();addGableFaces(m);const mesh=new THREE.Mesh(new THREE.BufferGeometry(),m);mesh.name='waverley-gable-cladding';scene.add(mesh);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const fs=compile(m).fragmentShader;
  assert.match(fs,/vec3 gableNightTone = mix\(vec3\(1\.0\),vec3\([^;]*\),uStationLampLevel\*gableIn\);/,'the screen face, bars included, by the lamp level');
  assert.match(fs,/diffuseColor\.rgb \*= gableNightTone;\s*totalEmissiveRadiance \*= gableNightTone;/,'its lamp-lit diffuse and its glow');
  assert.match(fs,/#define WAVERLEY_GABLE_GLASS_NIGHT \(uStationLampLevel\*vec3\([^\n]*\)\*vec3\(/,'and the glass light');
  assert.ok(fs.indexOf('diffuseColor.rgb *= gableNightTone')<fs.indexOf('// waverley-gable-sky-begin'),'before the lights read the diffuse');
 }finally{glow.dispose();}
});

test('W11 S2: the lattice girders\' flats carry a rivet row down their middle (shader only, no triangles)',()=>{
 const flat={rangeUnder:()=>({min:0,max:0,mean:0})},built=buildWaverleyStation(data,flat as never);
 try{
  const iron=built.roof.getObjectByName('waverley-roof-ironwork') as THREE.Mesh,uv=iron.geometry.getAttribute('uv');
  let flats=0;for(let i=0;i<uv.count;i++)if(Math.floor(uv.getY(i))===WAVERLEY_W11_WEB_RIVETS.cls)flats++;
  assert.ok(flats>1000,`${flats} lattice-flat vertices`);
 }finally{built.dispose();}
 const m=new THREE.MeshLambertMaterial();addIronProfile(m);const fs=compile(m).fragmentShader;
 const branch=fs.split(`ironCls > ${(WAVERLEY_W11_WEB_RIVETS.cls-.5).toFixed(4)}`)[1]!.split('} else if')[0]!;
 assert.match(branch,/flatAcross = abs\(ironF-0\.5\)\*/);assert.match(branch,/ironK = flatRivetK;/);
 // Fix (p2 score, defect 1: pale beads, pearls at night): the heads darker than the member, as a multiple of its paint (day and night alike).
 assert.ok(WAVERLEY_W11_WEB_RIVETS.lit<1&&WAVERLEY_W11_WEB_RIVETS.dot<.02,'small shadowed heads');
 assert.match(branch,new RegExp(`flatRivetK = 1\\.0\\+${(WAVERLEY_W11_WEB_RIVETS.lit-1).toFixed(4)}\\*`),'a darkening');
});

test('W11 S1: by day the panes darker than wave 10\'s and the bars under them, so the slopes read near-uniform',()=>{
 const W=WAVERLEY_ROOF_W10_GLASS;
 assert.ok(luma(W.tint)<=.96*luma([.6,.64,.73]),'darker panes');assert.ok(W.bar<luma(W.tint)*1.2,'bars no brighter than the glass\'s light');
});

test('W11 S1 night: the glazing from above takes the light averaged along the bay, so two pendant rows 11 m apart read as one band',()=>{
 // Two lamps on one slope's line, 11 m apart in z (the pendant rows under a slope, platformLampHeads).
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[60,7,20,60,7,31];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const t=compile(top.material),u=t.uniforms as Record<string,THREE.IUniform>,map=u.uWaverleyRoofLight!.value as THREE.DataTexture,rect=u.uWaverleyRoofRect!.value as THREE.Vector4;
  const {data:cells,width,height}=map.image as {data:Uint8Array;width:number;height:number};
  const raw=(x:number,z:number)=>cells[Math.max(0,Math.min(height-1,Math.floor(z-rect.y)))*width+Math.floor(x-rect.x)]!/255;
  const S=night.WAVERLEY_ROOF_BAY_SPREAD,P=night.WAVERLEY_ROOF_BAY_TAPER,side=(x:number,z:number,sg:number)=>Math.max(...[1,2,3].map(k=>P**(k-1)*raw(x,z+sg*k*S/3)));
  const bay=(x:number,z:number)=>Math.max(raw(x,z),Math.min(side(x,z,-1),side(x,z,1)));
  // Raw, the gap between the pools is well under them; along the bay it is within a fifth of them, the cores keep their light, and past
  // the rows the glass keeps its own fall-off.
  assert.ok(raw(60,25.5)<.6*raw(60,20),`raw: gap ${raw(60,25.5)} against pool ${raw(60,20)}`);
  assert.ok(bay(60,25.5)>.8*bay(60,20),`along the bay: gap ${bay(60,25.5)} against pool ${bay(60,20)}`);
  assert.equal(bay(60,20),raw(60,20),'the core');for(const z of [40,45,50])assert.equal(bay(60,z),raw(60,z),`past the rows at z ${z}`);
  const src=t.fragmentShader.split('// waverley-roof-transmission-begin')[1]!;
  // Re-pinned wave 38 roofglass (deliberately: WAVERLEY_W38_NIGHT_GLASS's interior glow floor takes its own raw sample, after the
  // transmission block, so it lights only glass over a lit hall; the bay closing's own taps are unchanged): was 7.
  // Re-pinned (Waverley wave 53 stack: roofglow2, deliberately; same assertion; was 8): wave 53's roof glow samples the light map
  // three more times (two reference rows and the slope's own cell, waverley-roofglow-w52.ts); the bay closing's own taps are unchanged.
  assert.equal(src.split('texture2D(uWaverleyRoofLight').length-1,11,'the raw sample and three each side along the bay, and wave 38\'s floor gate');
  assert.match(src,new RegExp(`roofLightUv\\+vec2\\(0\\.0,${S.toFixed(3)}\\*uWaverleyRoofRect\\.w\\)`),'reaching the spread along z');
  // Re-pinned wave 12 roof p2 (deliberately): the closing now covers the five North Bridge panes' strip too (it was masked by roofBayShare).
  assert.match(src,/interiorLight = max\(interiorLight,min\(roofBayBack,roofBayAhead\)\);/);
 }finally{glow.dispose();}
});

test('W11 S1: the arcade\'s pilasters, springing blocks, sill course and cornice stand proud of the wall\'s outer face, inside the roof rails\' draw',()=>{
 const r=data.roofs.find(q=>q.id===WAVERLEY_STATION_ROOF_ID)!,outer=waverleyStationRoof(r)!.outer,R=WAVERLEY_W11_ARCADE_RELIEF,W=WAVERLEY_GABLE_WALL;
 const {wall,relief}=gableWallBatches(outer,waverleyRailPieces(data),WAVERLEY_ROOF_CUTOUTS);
 assert.ok(relief.triangles>100&&relief.triangles<3000,`${relief.triangles} relief triangles`);
 // Fix (p2 score, defect 2): the piers (stone-coloured) only on the near bays, toward North Bridge; the level courses run the whole wall.
 const stoneX:number[]=[],courseX:number[]=[];for(let i=0;i<relief.colors.length;i+=3)(relief.colors[i]===R.stone[0]?stoneX:courseX).push(relief.positions[i]!);
 assert.ok(stoneX.length>0&&Math.min(...stoneX)>=R.near[0]-.5,`piers from x ${Math.min(...stoneX)}`);
 assert.ok(Math.min(...courseX)<-40,'courses to the west end');
 const ys=new Set<number>();for(let i=1;i<relief.positions.length;i+=3)ys.add(+relief.positions[i]!.toFixed(3));
 for(const y of [R.sill[1],R.cornice[0],R.cornice[1]])assert.ok(ys.has(+y.toFixed(3)),`a moulding edge at ${y} m`);
 assert.ok([...ys].every(y=>y<=W.top),'all under the coping');
 // Every relief corner lies on or proud of the wall's outer face: no farther from the wall's centreline than out + thick/2 + the deepest projection.
 const xs=relief.positions.filter((_,i)=>i%3===0),wx=wall.positions.filter((_,i)=>i%3===0);
 assert.ok(Math.min(...xs)>=Math.min(...wx)-1&&Math.max(...xs)<=Math.max(...wx)+1,'along the wall');
 const flat={rangeUnder:()=>({min:0,max:0,mean:0})},built=buildWaverleyStation(data,flat as never);
 try{
  const rails=built.roof.getObjectByName('waverley-roof-rails') as THREE.Mesh,cols=rails.geometry.getAttribute('color');
  let stone=0;for(let i=0;i<cols.count;i++)if(Math.abs(cols.getX(i)-R.stone[0])<1e-6&&Math.abs(cols.getZ(i)-R.stone[2])<1e-6)stone++;
  assert.ok(stone>100,`${stone} pilaster vertices in the rails' draw`);
 }finally{built.dispose();}
});
