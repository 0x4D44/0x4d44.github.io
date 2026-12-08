// Waverley wave 50, Castle crag upper face (C6, C1): vertical jointing on the steep rock at BASE's brightness, the scrub kept to slopes
// and creases, and the scrub under the floodlit wall taking the flood's spill after dark (web/src/waverley-cragupper-w50.ts). No triangle, no draw.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_SCRUB_W49} from '../src/waverley-cragscrub-w49.ts';
import {CRAG_UPPER_W50,cragUpperJointMul,cragUpperSlope,cragUpperNight} from '../src/waverley-cragupper-w50.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W50 C6: both rock programs joint the rock before the w49 scrub, mask the scrub by slope and light it under the wall by night',()=>{
 for(const [name,call] of [['waverley-castle-crag',/cragUpperJointW50\( diffuseColor\.rgb, vCastleBasaltW, normalize\( vCastleBasaltN \), cragReliefK, vCastleVeg \);/],
  ['waverley-ground-cover',/cragUpperJointW50\( diffuseColor\.rgb, vCastleRockW, n, cragReliefK \* steep, vCastleVeg \);/]] as const){
  const fs=compile(name),at=fs.search(call),scrub=fs.indexOf('crag-scrub-w49 (');
  assert.ok(at>0&&scrub>at,`${name}: the jointing before the scrub`);
  assert.match(fs,/cover = min\( 0\.550, cover \* cragUpperSlope\( w, n, cr \) \);/,name);
  assert.match(fs,/bush \*= mix\( cragUpperNight\( hy \), 1\.0, day \);/,name);
 }
});

test('W50 C6: joints 6-12 px apart from the castle view, none under 3 px wide, the lit rock held at BASE on the mean',()=>{
 const C=CRAG_UPPER_W50,mPerPx=.29; // MEASURED, own BASE capture of wv-castle-from-princes-st
 const px=C.period/mPerPx;assert.ok(px>=6&&px<=12,`a column ${px.toFixed(1)} px`);
 assert.ok(C.groove*C.period/mPerPx>=2.8,'the joint at least about 3 px');
 assert.ok(Math.min(C.lip,C.under)*C.seg[0]/mPerPx>=1.9,'lips and shadows about 2 px or more');
 // the mean over columns, segments and tones: within 4% of 1, so the lit facets are neither muddied nor bleached (w49 p2: -4 luma)
 let s=0,n=0,lo=9,hi=0;for(let a=0;a<40;a++)for(let b=0;b<40;b++)for(let h=0;h<4;h++){const on=h<4*(1-C.drop)?1:0,m=cragUpperJointMul((a+.5)/40,(b+.5)/40,on,(h+.5)/4);s+=m;n++;lo=Math.min(lo,m);hi=Math.max(hi,m);}
 assert.ok(Math.abs(s/n-1)<.04,`mean ${(s/n).toFixed(3)}`);
 assert.ok(lo<.6&&hi>1.25,`the joints dark and the lips lit: ${lo.toFixed(2)}-${hi.toFixed(2)}`);
 assert.ok(C.warm[0]>C.warm[1]&&C.warm[1]>C.warm[2]&&C.warm[0]<=1.1,'warmed toward grey-brown');
 // landing scorer on 6e5605b2f: faint coursing from the lips; weak lips, staggered over more than a long segment, tilted
 assert.ok(C.lipLift<=.12&&C.underDark<=.15,'weak lips');
 assert.ok(C.stagger>=C.seg[0]+C.seg[1]&&C.tilt>0,'neighbouring columns offset');
 assert.ok(C.shade<1&&C.shadeAt[1]<=.11,'darker in shade only');
});

test('W50 C6: no scrub on a sheer open face; on slopes, on ledges and in creases that are not sheer',()=>{
 assert.equal(cragUpperSlope(0,0),0,'sheer open face');
 assert.equal(cragUpperSlope(.1,1),0,'a crease in a sheer face');
 assert.ok(cragUpperSlope(.7,0)>.99,'a slope under 60 degrees');
 assert.ok(cragUpperSlope(.25,1)>.5,'a crease on a steep slope');
 assert.ok(CRAG_UPPER_W50.cap<=.7,'rock showing between the clumps');
 // landing scorer on 6e5605b2f: 'small dark camouflage flecks'; fewer, larger clumps of about 6-12 px, lit yellow-green on top by day
 const px=CRAG_SCRUB_W49.cells[0]/.29;assert.ok(px>=6&&px<=12,`clumps ${px.toFixed(1)} px`);
 assert.ok(CRAG_UPPER_W50.cap<=.6,'fewer clumps');
 const c=CRAG_UPPER_W50.crown,l=CRAG_SCRUB_W49.light;assert.ok(c[0]>l[0]&&c[1]>l[1]&&c[2]<l[2],'the crown more yellow than w49\'s light');
});

test('W50 C6: by night the scrub under the wall takes the flood, falling off downward to w49\'s dark',()=>{
 const low=CRAG_SCRUB_W49.night;
 assert.equal(cragUpperNight(30,low),low,'low on the face as w49');
 assert.ok(cragUpperNight(CRAG_UPPER_W50.spillY[1],low)>=3*low,'under the wall');
 assert.ok(cragUpperNight(49,low)<cragUpperNight(53,low),'falling off downward');
});
