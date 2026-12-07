// Waverley wave 20 city (C4, C6): from wv-calton-hill-d2, Arthur's Seat's gorse broken by grass and rock and dark at night, the
// Calton crag's ramp mostly under scrub, Calton Hill's grass rough and less saturated, Nelson broader and lighter, the Calton Road
// block in dark brownish stone, and the Governor's House towers pierced (web/src/waverley-backdrop.ts, waverley-city.ts,
// waverley-city-monuments.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {GORSE_PATCH} from '../src/waverley-backdrop.ts';
import {CALTON_SCRUB,CALTON_LAWN,CALTON_ROCK_FACE,CALTON_ROAD_BLOCK} from '../src/waverley-city.ts';
import {governorsHouse,GOVERNORS_HOUSE,NELSON,NELSON_FORM,OBELISK_FORM,nelsonSeat} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile);
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};

test('W20 C6: Arthur\'s Seat\'s gorse is broken by grass patches, a green lower slope and rock in the backdrop\'s program; at night it veils fully, by day the term is zero',()=>{
 const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,fs=program(mesh.material as THREE.Material).fragmentShader;
 assert.match(fs,/gpGreen/);assert.match(fs,/gpRock/);
 assert.ok(fs.includes(`/ ${GORSE_PATCH.patch.toFixed(3)} + 7.7`)&&fs.includes(GORSE_PATCH.low[1].toFixed(3)),'the patch lattice and the lower slope');
 assert.ok(GORSE_PATCH.greenAt[0]<=.6&&GORSE_PATCH.grassMix>=.8,'a real share of the face goes back to grass');
 // the night term scales with ( 1 - airNight ): airNight is 1 by day, so the day picture has the patches alone
 assert.ok(fs.includes(`clamp( ( 1.0 - airNight ) * ${GORSE_PATCH.night.toFixed(1)}, 0.0, 1.0 )`),'the night veil gated on the night level');
});

test('W20 C4: the Calton crag\'s ground ramp is mostly scrub over softer-jointed rock; Calton Hill\'s grass is desaturated and varied, in its box only',()=>{
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,fs=program(cover.material as THREE.Material).fragmentShader;
 assert.ok(fs.includes('// calton-scrub-lawn-begin')&&fs.includes('// calton-rock-face-begin'),'the scrub and lawn block beside the rock face');
 assert.ok(fs.indexOf('// calton-scrub-lawn-begin')>fs.indexOf('#include <color_fragment>'),'after the colour, so nothing later undoes it');
 assert.ok(CALTON_ROCK_FACE.contrast<=.4,'the joint map\'s streaks softer');
 assert.ok(fs.includes(CALTON_SCRUB.dark.map(v=>v.toFixed(4)).join(','))&&CALTON_SCRUB.at[0]<=.45&&CALTON_SCRUB.share>=.9,'scrub over most of the ramp');
 const [sr,sg,sb]=CALTON_SCRUB.light;assert.ok(sg>sr&&sr>sb,'a green scrub');
 assert.ok(fs.includes(`smoothstep(${(CALTON_LAWN.box[0]-CALTON_LAWN.edge).toFixed(1)},${CALTON_LAWN.box[0].toFixed(1)},vCaltonRockW.x)`)&&CALTON_LAWN.edge>=20&&fs.includes('length(vCaltonRockW-cameraPosition)')&&CALTON_LAWN.farSat>CALTON_LAWN.sat&&CALTON_LAWN.sat<1&&CALTON_LAWN.amp>0,'the lawn desaturated and varied in its box');
 // the box is Calton Hill's: it holds the summit by the panorama's eye (365, -301) and keeps clear of Princes Street Gardens (x < 0)
 const [x0,x1,z0,z1]=CALTON_LAWN.box;assert.ok(x0<=365&&x1>=365&&z0<=-301&&z1>=-301&&x0>0);
});

test('W20 C4: Nelson broader and in the obelisk\'s sooted stone, its crown still darker',()=>{
 assert.ok(NELSON_FORM.stout>=1.3,'about 0.85 of the obelisk\'s width (R-wv3-d2)');
 // pass 2 (landing scorer: .75 read lighter than the obelisk; R-wv3-d2 shows both dark): the obelisk's own tone
 assert.ok(Math.abs(NELSON_FORM.tone-OBELISK_FORM.tone)<1e-9,'the obelisk\'s tone');
 assert.ok(NELSON_FORM.crown>.3&&NELSON_FORM.crown<NELSON_FORM.tone*.7);
 const m=scene.group.getObjectByName('waverley-city-monuments') as THREE.Mesh,P=m.geometry.getAttribute('position');
 const drum=data.buildings.find(b=>b.id===NELSON.drum)!,c=drum.outer.reduce((a,v)=>[a[0]+v[0]/drum.outer.length,a[1]+v[1]/drum.outer.length],[0,0]);
 // the first stage's shaft just over its foot (as the W15 telescope test reads it)
 const y=nelsonSeat(scene.terrain,drum.outer.reduce((q,v)=>[q[0]+v[0]/drum.outer.length,q[1]+v[1]/drum.outer.length],[0,0]) as [number,number]) /* re-pinned W29 (deliberate, same tolerance): Nelson seated on the summit (NELSON_SEAT) */+drum.minHeight+.01;
 let r=Infinity;for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-y)<.02){const d=Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1]);if(d<10)r=Math.min(r,d);}
 assert.ok(r>=3.4&&r<5,`Nelson's first stage ${r.toFixed(2)} m in radius`);
});

test('W20 C4: the Calton Road block is a dark brownish stone, no longer a lit cream',()=>{
 const [r,g,b]=CALTON_ROAD_BLOCK.stone,l=.2126*r+.7152*g+.0722*b;
 assert.ok(l<=1.1,`its stone-and-band luminance ${l.toFixed(2)} (1.48 before)`);
 assert.ok(r>g&&g>b&&r/b<1.4,'a brown, not a cream (1.7, 1.48, 1.1 before) nor a pink brick (red half again over green)');
});

test('W20 C4: the Governor\'s House towers carry dark openings, the round tower a storey over the parapet',()=>{
 const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
 const house=data.buildings.find(b=>b.id===GOVERNORS_HOUSE.id)!,b=new Batch({colored:true});governorsHouse(b,house,17,flat);
 const W=GOVERNORS_HOUSE.windows;let dark=0,top=0;
 for(let i=0;i<b.colors.length;i+=3)if(Math.abs(b.colors[i]-W.tone)<1e-9)dark++;
 for(let i=1;i<b.positions.length;i+=3)top=Math.max(top,b.positions[i]);
 assert.ok(dark>=(4+W.round)*4,`${dark} opening corners (${4+W.round} openings)`);
 // re-pinned W26 (same bound): the square tower is now the round west tower (GOVERNORS_HOUSE.west, city scorer 1 at f3184577)
 assert.ok(GOVERNORS_HOUSE.towerRise>=5&&GOVERNORS_HOUSE.towerRise<GOVERNORS_HOUSE.west.rise,'the round tower a storey up, under the west one');
 // every opening sits on a tower over the parapet
 // re-pinned W36 (deliberate, same tolerance): the west tower carries a second tier W.tier m over the first (both 43b84808 city
 // baselines, "almost no tower windows"; R-wv3-d2's sashes stand in tiers), so an opening sits in the first tier's band or the second's
 for(let i=0;i<b.colors.length;i+=3)if(Math.abs(b.colors[i]-W.tone)<1e-9){const y=b.positions[i+1];assert.ok([0,W.tier].some(d=>y>=17+W.sill+d-1e-6&&y<=17+W.sill+d+W.h+1e-6));}
 assert.ok(top>=17+GOVERNORS_HOUSE.west.rise);
});
