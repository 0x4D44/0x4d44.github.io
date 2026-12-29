// Waverley wave 53, Castle crag scrub on the W52 outcrops and blocks (C6, C1): the blocks' sides upright (no scrub streaks down them),
// (pass 2) w49's scrub clumps gathered into masses on the faces facing the eye, edge-on faces in shade, and the x 958 outcrop
// flush with the block under it (web/src/waverley-cragscrub-w53.ts, waverley-cragtop-w52.ts). No triangle, no draw.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_TOP_W52,CRAG_TOP_MARK} from '../src/waverley-cragtop-w52.ts';
import {CRAG_SCRUB_W53,CRAG_TUFT_CALL,cragMossCover} from '../src/waverley-cragscrub-w53.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh;};

test('W53 C6: the blocks\' sides upright (no scrub runs down them); only the outcrops\' upper bands turned up',()=>{
 const g=(scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh).geometry,M=g.getAttribute('cragTopMark'),N=g.getAttribute('normal');
 let tilted=0;for(let i=0;i<M.count;i++)if(M.getX(i)>0&&Math.abs(N.getY(i)-CRAG_TOP_W52.upper)<.02)tilted++;
 // pass 3 (9af87f2fc): the outcrops' upper bands (8 quads, 4 vertices each) and every block's two sides (2 quads) at n.y `upper`
 assert.equal(tilted,CRAG_TOP_W52.outcrops.length*(CRAG_TOP_W52.seg-1)*4,`${tilted} turned-up vertices`);
 let blockV=0;for(let i=0;i<M.count;i++)if(M.getX(i)>0&&Math.abs(N.getY(i))<1e-3)blockV++;
 assert.ok(blockV>=CRAG_TOP_W52.blocks.length*16,`${blockV} upright marked vertices: every block's four faces`);
 // own capture cs2: W39's turf weight, keyed by position, ran down the sides from their crowns; none on the marked upright faces
 const V=g.getAttribute('castleVeg');let turf=0;for(let i=0;i<M.count;i++)if(M.getX(i)>0&&Math.abs(N.getY(i))<1e-3&&V.getX(i)>0)turf++;
 assert.equal(turf,0,`${turf} marked upright vertices with turf`);
});

test('W53 C6: the x 958 outcrop flush with the block under it, not a slab over a slot; no dome rising onto the wall at x 1000-1050',()=>{
 const o=CRAG_TOP_W52.outcrops.find(q=>q.sx===958)!;assert.ok(o.d<=2.5,`d ${o.d}`);
 // pass 2 (landing scorer on f57d3acae: domes at x 982-1015 and 1027-1050 rising onto the curtain): the x 1000 knob under 3 m, x 1038 angular
 const k=CRAG_TOP_W52.outcrops.find(q=>q.sx===1000)!,a=CRAG_TOP_W52.outcrops.find(q=>q.sx===1038)!;
 assert.ok(k.h<=3,`x 1000 h ${k.h}`);assert.ok(!('knob' in a)&&a.h<=5,`x 1038 h ${a.h}`);
});

test('W53 pass 2 C6: the faces\' scrub in clustered masses (w49 clumps), not ledge dashes; edge-on faces in shade, not pale pillars',()=>{
 const S=CRAG_SCRUB_W53;
 // landing scorer on f57d3acae: pass 1's tufts read as "a regular ladder of dashes"; BASE's moss masses read better
 assert.ok(!('spacing' in S)&&!('tuft' in S),'no ledge-line tufts');
 assert.ok(S.mass/.3>=15&&S.mass/.3<=35,'masses 15-35 px across from the castle view');
 // own capture cs4: a cover over about .7 read as flat lime sheets pocked with holes; rock shows through a mass
 assert.ok(cragMossCover(1)>=.55&&cragMossCover(1)<=.65&&cragMossCover(0)<=.15,'denser in a mass, sparse between, rock through both');
 assert.ok(cragMossCover(.5)>cragMossCover(.3)&&cragMossCover(.7)>cragMossCover(.5),'rising through the mass edge');
 assert.ok(S.side>=.6&&S.side<=.8,'edge-on faces in shade, not black');
 // pass 3 (landing scorer on fbf9b9ddd: the right-hand mass a saturated blanket pocked with dark spots, green 56.5% against BASE's 20.7%)
 assert.ok(S.relief[1]<=.45&&S.relief[1]<S.cover[1]-.15&&S.relief[0]<=S.cover[0],'the right-hand faces thinner: clumps apart, rock between');
 // re-pinned W54 pass 2 (deliberately, the lead on the W54 pass-1 score of 4338bf102: the knob crowns' moss read as green caps glowing under
 // the night flood, and as a dark ring round the x 878 knob's pale face; "sparse grass tufts or bare rock"): crown .35-.6 to none
 assert.ok(S.crown===0&&S.crownAt[0]>=.3,'the knobs along the wall foot bare rock, no moss caps');
 assert.ok(S.face<1&&S.face>=.8,'relief faces a little darker, not black');
});

test('W53 C6: the crag program feeds the marked faces\' scrub cover after the w51 cushions; the ground\'s rock carries no mark',()=>{
 const fs=compile('waverley-castle-crag').fragmentShader;
 assert.ok(fs.includes('vec4 cragMossW53( vec3 rock'),'the moss function');
 const cush=fs.indexOf('rock = mix( rock, cush.rgb, cush.a );'),call=fs.indexOf(CRAG_TUFT_CALL),use=fs.indexOf('if ( cover <= 0.0 ) return rock;');
 assert.ok(cush>0&&call>cush&&use>call,'after the cushions, before the cover is used');
 assert.match(fs,/if \( mark < 0\.5 \|\| k <= 0\.0 \) return vec4\( rock, 0\.0 \);/,'unmarked rock untouched');
 assert.match(fs,/eye = smoothstep\( 0\.450, 0\.750, -n\.z \);/,'faces toward the eye');
 assert.match(fs,/day \* \( 1\.0 - cragMossOlive \)/,'the right-hand clumps olive, not the yellow-green crown');
 assert.match(fs,/cragMossOlive = rel;/);
 assert.ok(CRAG_TOP_MARK.plain>.5&&CRAG_TOP_MARK.relief>1.5,'both marks take the masses, the relief ones darker');
 const gm=(scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh).geometry.getAttribute('cragTopMark');
 let any=0;for(let i=0;i<gm.count;i++)if(gm.getX(i)!==0)any++;assert.equal(any,0);
});
