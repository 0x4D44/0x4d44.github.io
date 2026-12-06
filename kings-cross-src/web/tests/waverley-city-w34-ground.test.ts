// Waverley wave 34, city ground (C6, C3; both city baselines on dc25aa63): the near grass drawn as relief (waverley-hill-grass.ts), Arthur's
// Seat and the Salisbury Crags' cover laid across the view (waverley-salisbury.ts HILL_COVER), the Scott lawn's tone.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import {HILL_GRASS} from '../src/waverley-hill-grass.ts';
import {HILL_COVER} from '../src/waverley-salisbury.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const fragment=(name:string)=>{const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material,sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W34 C6/C3: the ground cover walks the view ray into the near turf, after the lawn\'s and the hill\'s own colour',()=>{
 const fs=fragment('waverley-ground-cover');
 assert.ok(fs.includes(`i <= ${HILL_GRASS.steps}`)&&fs.includes('hillTurf( q0 + hgD.xz * s )')&&fs.includes('lawnBlade( q0 + hgD.xz * s )'));
 assert.ok(fs.indexOf('calton-scrub-lawn-begin')<fs.indexOf('hill-grass-begin')&&fs.indexOf('float tuftNoise')<fs.indexOf('vec3 hillTurf'),'declared and drawn in order');
 // the panorama's slope (MEASURED, 4.9-14.4 m from the eye, grazing cosine .096-.28) is drawn in full
 assert.ok(HILL_GRASS.fade[0]>=14.4&&HILL_GRASS.cos[1]<=.096);
});
test('W34 C6: both grounds draw the Crags\' cover, the backdrop Arthur\'s Seat too, over the old bands',()=>{
 const back=fragment('waverley-backdrop-ground'),cover=fragment('waverley-ground-cover');
 assert.ok(back.lastIndexOf('seatCover( cragsCover( diffuseColor')>back.indexOf('parkOn * bkBand')&&cover.includes('cragsCover( diffuseColor.rgb, vSalisW'));
 const g=HILL_COVER.seat.gold;assert.ok(g[0]>2*g[1]&&g[2]<.1*g[1],'gorse an orange gold (R-wv3-d2, hue 39)');
});
test('W34 C3: the Scott lawn darker against its path and trees, and no turf mottle to streak',()=>{
 const E=G.LAWN_MOWN.east,l=E.lift*(.2126*E.gain[0]+.7152*E.gain[1]+.0722*E.gain[2]);
 assert.ok(l<.95&&l>.7,`lawn gain ${l.toFixed(2)} (BASE 1.29)`);
 assert.ok(fragment('waverley-ground-cover').includes('( 1.0 - mownEast ) * mownIn; }'));
});
