// Waverley wave 49, Castle crag scrub (C6, C1): soft occlusion in the crag mesh's creases and scrub in clumps climbing the rock from the
// tree belt, thinning to bare rock under the walls, in both rock programs (web/src/waverley-cragscrub-w49.ts). No triangle, no draw.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_SCRUB_W49,cragScrubCover,insertCragScrub} from '../src/waverley-cragscrub-w49.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh;};
const lum=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W49 C6: the crag\'s creases carry an occlusion weight on part of the rock, not all of it',()=>{
 const m=scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh,A=m.geometry.getAttribute('cragCrease');
 assert.ok(A&&A.count===m.geometry.getAttribute('position').count,'a weight per crag vertex');
 let on=0,bad=0;for(let i=0;i<A.count;i++){const v=A.getX(i);if(v>.5)on++;if(!(v>=0&&v<=1))bad++;}
 assert.equal(bad,0,'weights in [0, 1]');
 // d5a4b8d6: no weight at all (the even faceted plates)
 assert.ok(on>.05*A.count&&on<.5*A.count,`creased on ${(on/A.count).toFixed(3)} of the crag's vertices`);
 const g=(scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh).geometry;
 assert.ok(g.getAttribute('cragCrease'),'the ground\'s rock carries it too');
});

test('W49 C6: both rock programs draw the scrub after the W39 vegetation, at the relief\'s near weight',()=>{
 for(const [name,call] of [['waverley-castle-crag',/cragScrubW49\( diffuseColor\.rgb, vCastleBasaltW, normalize\( vCastleBasaltN \), vCragCrease, cragReliefK, cragScrubDay \)/],
  ['waverley-ground-cover',/cragScrubW49\( diffuseColor\.rgb, vCastleRockW, n, vCragCrease, cragReliefK \* steep, cragScrubDay \)/]] as const){
  const sh=compile(name);
  assert.match(sh.vertexShader,/vCragCrease = cragCrease;/,name);
  assert.match(sh.fragmentShader,call,name);
  const veg=sh.fragmentShader.indexOf('W39 C6: grass and scrub on the rock'),at=sh.fragmentShader.indexOf('crag-scrub-w49');
  assert.ok(veg>0&&at>veg,`${name}: after the W39 vegetation`);
 }
 assert.throws(()=>insertCragScrub('void main() {}'),/no W39 vegetation mark/);
});

test('W49 C6: the scrub dense low, more on ledges and in creases, none under the walls; a dark green under the rock\'s tone',()=>{
 const S=CRAG_SCRUB_W49;
 assert.ok(cragScrubCover(40,0,0)>=.35,'the lower face about half covered');
 assert.ok(cragScrubCover(40,.9,0)>cragScrubCover(40,0,0),'a ledge more than a sheer face');
 assert.ok(cragScrubCover(40,0,1)>cragScrubCover(40,0,0),'a crease more than an open face');
 assert.ok(cragScrubCover((S.top[0]+S.top[1])/2,0,0)<cragScrubCover(40,0,0),'thinning up the face');
 assert.equal(cragScrubCover(S.top[1]+.01,1,1),0,'bare rock under the walls');
 // the basalt (CASTLE_BASALT.tone, sRGB 92,92,86, linear about .107): the scrub's lit crown under it, so by night under the flood the
 // scrub stays darker than the rock beside it
 const basalt=lum([92,92,86].map(v=>Math.pow(v/255,2.2)));
 assert.ok(lum(S.light)<basalt&&lum(S.dark)<.4*basalt,`scrub ${lum(S.dark).toFixed(3)}-${lum(S.light).toFixed(3)} against ${basalt.toFixed(3)}`);
 // cs1 (own capture: an olive mottle on the floodlit rock): after dark the scrub at night of its day tone, gated as the basalt's fill
 assert.ok(S.night>0&&S.night<=.4,`night ${S.night}`);
 for(const name of ['waverley-castle-crag','waverley-ground-cover'])assert.match(compile(name).fragmentShader,/cragScrubDay = smoothstep\( 0\.500, 1\.500, dot\( directionalLights\[ 0 \]\.color/,name);
 for(const c of [S.dark,S.light])assert.ok(c[1]>c[0]&&c[0]>c[2],'green over red over blue');
});
