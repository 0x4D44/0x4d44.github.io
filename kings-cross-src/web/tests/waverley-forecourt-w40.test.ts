// Waverley wave 40 forecourt (F6, F1; both frontage baselines on b3b73706): wv-balmoral-east-end's ground, x 0-1280, y 715-800, drawn as
// Princes Street's east end from its axis by day and pooled by its lamps by night (web/src/waverley-forecourt-w40.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {LANDUSE} from '../src/waverley-city-ground.ts';
import {FORECOURT,FORECOURT_NIGHT,forecourtFrame} from '../src/waverley-forecourt-w40.ts';
import {sceneFootprints,waverleyLampSpots} from '../src/waverley-lamps.ts';
import {createTerrain} from '../../core/terrain.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';

const {waverleyCameras}:Record<string,any>=await import(new URL('../../tools/evidence.mjs',import.meta.url).href);
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const cover=(g:THREE.Object3D)=>compile((g.getObjectByName('waverley-ground-cover') as THREE.Mesh).material as THREE.Material);
const R4=(v:number)=>v.toFixed(4);
const json=(n:string)=>JSON.parse(readFileSync(new URL(`../src/data/${n}`,import.meta.url),'utf8'));

test('W40 F6: the drawn street spans the two mapped carriageways, kerbed at the mapped lamps, the eye on the north footway',()=>{
 const R=FORECOURT,F=forecourtFrame(),e=R.half+R.kerb;
 // SOURCED OSM: the two 8.5 m carriageways east of Waverley Bridge, at their east ends (by the eye) each line's outer edge inside the drawn road and kerb (.5 m)
 const west=(r:{line:number[][]})=>r.line[0]![0]!<r.line.at(-1)![0]!?r.line:[...r.line].reverse();
 const cw=LANDUSE.roads.filter(r=>r.width===8.5).map(west).filter(l=>[[-60,-110],[-60,-116]].some(q=>Math.hypot(l[0]![0]!-q[0]!,l[0]![1]!-q[1]!)<1)&&l.at(-1)![0]!>40).map(line=>({line}));
 assert.equal(cw.length,2);
 for(const r of cw){const u=F.across(r.line.at(-1) as [number,number]),out=Math.abs(u)+4.25;assert.ok(out<e+.5&&out>R.half-.8,`edge at ${out.toFixed(2)}`);}
 // MEASURED (waverleyLampSpots): the kerbside lamps stand just behind each kerb, not on the tarmac
 for(const p of FORECOURT_NIGHT.lamps.slice(0,3)){const u=F.across(p as [number,number]);assert.ok(Math.abs(u)>=R.half+R.kerb*.5,`lamp at u ${u.toFixed(2)}`);}
 assert.ok(F.eyeU>e+10&&F.eyeU<e+R.foot+10,'the eye on Register House\'s footway');
 // the crossing and its stop lines within the frame's street (the eye's v -30 to +10, MEASURED Node raycast at y 725-750)
 assert.ok(F.crossV-F.eyeV>-30+R.cross.half+R.stop.gap&&F.crossV-F.eyeV<10);
 // the far kerb's face is drawn over 2 px on screen at 36 m (focal 693 px)
 assert.ok(R.face/36*693>=2);
});
test('W40 F6: only the east-end eye is within the block\'s camera reach',()=>{
 const cams=waverleyCameras() as Record<string,{pos:number[]}>,R=FORECOURT;
 for(const [name,c] of Object.entries(cams)){const d=Math.hypot(c.pos[0]!-R.eye[0],c.pos[2]!-R.eye[1]);
  if(name==='wv-balmoral-east-end')assert.ok(d<R.near[0],'the frozen eye itself');else assert.ok(d>=R.near[1],`${name} ${d.toFixed(1)} m`);}
});
test('W40 F6: the cover\'s program draws the street after Princes Street\'s west end, box-filtered and lit evenly',()=>{
 const fs=cover(scene.group),at=fs.indexOf('W40 F6: Princes Street\'s east end');
 assert.ok(at>fs.indexOf('W37 C6: Princes Street drawn')&&at>0);
 const block=fs.slice(at,fs.indexOf('crispLawn *= 1.0 - fcOn;'));
 assert.ok(block.includes('prRoad = max( prRoad, fcOn );'),'the even light of PRINCES_ROAD');
 assert.ok(!/\bstep\( [-0-9.]+, fc[UV]/.test(block.slice(block.indexOf('if ( fcIn'))),'every band box-filtered over the pixel');
 assert.ok(block.includes(`distance( cameraPosition.xz, vec2( ${R4(FORECOURT.eye[0])}, ${R4(FORECOURT.eye[1])} ) )`));
});
test('W40 F6: tones by ratio: tarmac under the flags under the kerb under the lines (sRGB)',()=>{
 const R=FORECOURT,Y=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 assert.ok(Y(R.tarmac)<Y(R.footway)&&Y(R.footway)<Y(R.kerbTone)&&Y(R.kerbTone)<Y(R.line.tone));
 // R-wv2-a2, MEASURED: road .85 of the hotel front; the tarmac W37's, rendered about 80 against the hotel's 95
 assert.ok(Math.abs(Y(R.tarmac)-.305)<.02);
});
test('W40 F6 night: the pools stand on the mapped lamps, in the night program only',()=>{
 const t=createTerrain(json('waverley-terrain.json')),data=unpackWaverleyScene(json('waverley-scene.json'));
 const spots=waverleyLampSpots(json('waverley-lamp-roads.json'),(x,z)=>t.heightAt(x,z),(x,z)=>t.heightAt(x,z),sceneFootprints(data));
 assert.equal(FORECOURT_NIGHT.lamps.length,5,'the five lamps round the eye');
 for(const p of FORECOURT_NIGHT.lamps)assert.ok(spots.some(s=>Math.hypot(s.x-p[0]!,s.z-p[1]!)<.15),`a lamp at ${p}`);
 assert.ok(FORECOURT_NIGHT.lamps.every(p=>Math.hypot(p[0]!-FORECOURT.eye[0],p[1]!-FORECOURT.eye[1])<62));
 assert.ok(!cover(scene.group).includes('W40 F6 night'),'the day program untouched');
});
test('W40 F6 night: after dark the cover carries the pools, scaled by the night level',async()=>{
 const N=await import('../src/waverley-night.ts'),{lightWaverleyNight}=await import('../src/station-weather.ts');
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=N.createWaverleyGlow(local.group);glow.setLevel(1);
 try{const fs=cover(local.group);assert.ok(fs.includes('W40 F6 night'));
  assert.match(fs,/totalEmissiveRadiance \+= uStationLampLevel \* fcIn \* vec3\( [\d., ]+ \) \* diffuseColor\.rgb \* fcL;/);
  assert.equal((fs.match(/fcL \+= /g)??[]).length,FORECOURT_NIGHT.lamps.length);}
 finally{glow.dispose?.();undo?.();local.dispose();}
});
test('W40 F6: the hotel\'s street-front panes darker by day, toward R-wv2-a2\'s .6 of the stone; the Mound\'s glass untouched',async()=>{
 const {BALMORAL_W40_GLASS}=await import('../src/waverley-frontage-tone.ts');
 assert.ok(BALMORAL_W40_GLASS.street>=.3&&BALMORAL_W40_GLASS.street<=.6,'MEASURED BASE: the panes level with the stone');
 const src=readFileSync(new URL('../src/waverley-frontage-tone.ts',import.meta.url),'utf8');
 assert.ok(src.includes('mix(vec3(kW40),${v3(G.mound.sky)},kM)'),'scaled on the street fronts only');
 assert.ok(BALMORAL_W40_GLASS.floor>.02,'every street window keeps sky in its glass (W34)');
});
