// Wave 16 city landscape (C3, C4, C6): the castle side's trees broadleaf, its paths off the steep bank, Princes Street's surface crisp
// and grained near the eye, the Calton crest shoulder in scrub, and Arthur's Seat's gorse orange-gold over a darker green
// (web/src/waverley-city-ground.ts, waverley-backdrop.ts, waverley-city-burial.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {inWestGardens,ROCK_FOOT,CASTLE_BROADLEAF,STEEP_PATH,steepPathAlpha,STREET_NEAR,CALTON_SHOULDER,CALTON_CREST,CALTON_SHOULDER_PAINT} from '../src/waverley-city-ground.ts';
import {PARK_COVER,GORSE_AIR,PARK_AIR,CRAG_AIR} from '../src/waverley-backdrop.ts';
import {BURIAL} from '../src/waverley-city-burial.ts';

const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};

test('W16 C3: no species conifer in West Princes Street Gardens or the rock-foot belt (R-wv3-a: broadleaf only)',()=>{
 assert.equal(CASTLE_BROADLEAF,true);
 const cones=scene.group.getObjectByName('waverley-conifer-crowns') as THREE.InstancedMesh,m=new THREE.Matrix4(),p=new THREE.Vector3();
 let castle=0;for(let i=0;i<cones.count;i++){cones.getMatrixAt(i,m);p.setFromMatrixPosition(m);
  const [x0,x1,z0,z1]=ROCK_FOOT.box;if(p.x>=x0&&p.x<=x1&&p.z>=z0&&p.z<=z1||inWestGardens(p.x,p.z))castle++;}
 // MEASURED: main 1e96ba5b drew species cones there (wv-castle-from-princes-st x 30-130 and 270-330); the gardens carry no OSM needleleaved tree
 assert.equal(castle,0,`${castle} cones on the castle side`);
 assert.ok(cones.count>150,`${cones.count} conifers elsewhere (the W12 rule still holds off the castle side)`);
});

test('W16 C3: a castle-side path fades out over the steep bank',()=>{
 assert.equal(steepPathAlpha(20),1);assert.equal(steepPathAlpha(STEEP_PATH.from),1);assert.equal(steepPathAlpha(STEEP_PATH.to),0);assert.equal(steepPathAlpha(62),0);
 const mid=steepPathAlpha((STEEP_PATH.from+STEEP_PATH.to)/2);assert.ok(mid>.4&&mid<.6);
 assert.ok(STEEP_PATH.from>=GARDEN_LEVEL_PATH_DEG,'the gardens\' level and gently sloped paths keep their paint');
});
/** MEASURED (Node): the gardens' lawn paths lie on ground under 27 degrees; the smeared one climbs at 36-62. */
const GARDEN_LEVEL_PATH_DEG=27;

test('W16 C6: near the eye the bare ground\'s steps are crisp and its surface grained (Princes Street in the castle view)',()=>{
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,fs=program(cover.material as THREE.Material).fragmentShader;
 assert.ok(fs.includes('W16 C6: the street near the eye'),'the street detail is in the cover\'s program');
 assert.ok(fs.includes(STREET_NEAR.amp.toFixed(3))&&fs.includes(STREET_NEAR.crisp.toFixed(3)));
 // within the frozen castle eye's reach of Princes Street (MEASURED 9-32 m), well short of the crags of d2 (150 m and more)
 assert.ok(STREET_NEAR.near[0]>=35&&STREET_NEAR.near[1]<=100);
 // only on bare ground: a grass sample switches it off before the lawn's own edge (GROUND_CRISP.lawn .4 a sample)
 assert.ok(STREET_NEAR.bare<.5);
});

test('W16 C4: the Calton crest shoulder\'s ground is painted scrub (the d2 crest lawn)',()=>{
 assert.deepEqual(CALTON_SHOULDER_PAINT.boxes.map(b=>[...b]),[[...CALTON_SHOULDER.box],[...CALTON_CREST.box]]);
 // MEASURED, Node raycast from the d2 eye: the lawn between the crowns (x 0-240, y 320-400) is the drape at x 251-299, z -159 to -140,
 // and at x 411-493, z -255 to -275
 const inAny=(x:number,z:number)=>CALTON_SHOULDER_PAINT.boxes.some(([x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1);
 for(const [x,z] of [[251,-159],[299,-140],[270,-150],[411,-272],[493,-255]])assert.ok(inAny(x,z),`${x},${z}`);
 // behind the panorama eye (365, -301, looking toward -300, 250): every corner of the crest box over 40 degrees off its axis
 const [cx0,cx1,cz0,cz1]=CALTON_CREST.box,ax=[-665,551];for(const x of [cx0,cx1])for(const z of [cz0,cz1]){const d=[x-365,z+301],c=(d[0]*ax[0]+d[1]*ax[1])/Math.hypot(...d)/Math.hypot(...ax);assert.ok(c<Math.cos(40*Math.PI/180),`${x},${z}`);}
 assert.ok(CALTON_SHOULDER_PAINT.paint>=.8&&CALTON_SHOULDER_PAINT.mix[0]<CALTON_SHOULDER_PAINT.mix[1]);
 // the burial lawn beside it toned darker still (W14's limit .7 mean green; now under .5 of the grass map)
 assert.ok(BURIAL.grass[1]<=.45);
});

test('W16 C6: Arthur\'s Seat\'s gorse is orange-gold and veiled less; its grass a deeper green',()=>{
 const [r,g,b]=PARK_COVER.gorse;assert.ok(r/g>=1.8&&b<.02,'red about twice green (linear), no blue');
 const [gr,gg,gb]=PARK_COVER.grass;assert.ok(gg>gr*1.4&&gg<=.28&&gb<gr,'a deeper green');
 assert.ok(GORSE_AIR.cap<=.18&&GORSE_AIR.cap>CRAG_AIR.cap+.03,'veiled less, still in the park\'s bush program');
 assert.ok(PARK_AIR.cap<=.38&&PARK_AIR.cap>GORSE_AIR.cap);
 // the backdrop's gorse vertices carry the gold
 const mesh=scene.group.getObjectByName('waverley-backdrop-ground') as THREE.Mesh,col=mesh.geometry.getAttribute('color'),air=mesh.geometry.getAttribute('air');
 let gold=0;for(let i=0;i<air.count;i++)if(Math.abs(air.getY(i)-GORSE_AIR.cap)<1e-6&&col.getX(i)>1.6*col.getY(i))gold++;
 assert.ok(gold>300,`${gold} orange-gold gorse vertices`);
});
