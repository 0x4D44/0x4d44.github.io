// Wave 42 North Bridge (frontage baselines e20b453b, F3): the piers rusticated, the rib faces modelled by day, the deck's lamp pools
// short along the bridge at night (waverley-nbridge-w42.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {NORTH_BRIDGE,NORTH_PIER,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {northPierW39,northRibW39} from '../src/waverley-bridges-w39.ts';
import {NB_PIERS_W41,northPierW41,northRibW41} from '../src/waverley-nbpiers-w41.ts';
import {NB_DECK_POOLS_W42,NB_RIB_W42,NB_RUSTIC_W42,northBridgeDeckPoolSize,northPierW42,northRibW42} from '../src/waverley-nbridge-w42.ts';
import {NB_STANDARD_SELECT} from '../src/waverley-bridge-lamps.ts';
import type {LampSpot} from '../../core/streetlights.ts';
import {rgb} from '../src/materials.ts';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const run=(glsl:string,p:number[],nrm:number[],ps:number[],c:readonly number[],width=.01)=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=width;
 try{const vars={vPaintStone:ps,vColor:[...c],vNormal:nrm,vViewPosition:nrm.map(v=>10*v),cameraPosition:p.map((v,k)=>v+10*nrm[k]!),viewMatrix:I,diffuseColor:[...c,1]};
  new Glsl('').run(glsl,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
const box={c:[0,0] as [number,number],along:10,across:10,cap:[20,20] as [number,number]};
const w41=northPierW39([box],[0,1],[-1,0])+northPierW41([box],[0,1],[-1,0]),w42=w41+northPierW42([box],[0,1],[-1,0]);
// the rustication alone: the broad streaks held off, so a ratio to wave 41 is the stone's relief and `gain` only
const plain=w41+northPierW42([box],[0,1],[-1,0],{...NB_RUSTIC_W42,soot:[0,1],wash:[1,1]});
const stone=rgb(NORTH_PIER.stone[0]!),F=NORTH_PIER.fine,B=NORTH_PIER.block;
// a west face (normal -x, along it world z: the shader's along-face coordinate is -z), at `w` m a pixel
const at=(g:string,z:number,y:number,w=.065,c=stone)=>luma(run(g,[-9,y,z],[-1,0,0],[F,0],c,w));
// the ratio of wave 42 to wave 41 at a point, so each stone's own hashed tone and streak cancel
const k=(z:number,y:number,w=.065)=>at(plain,z,y,w)/at(w41,z,y,w);
// a stone's middle: rows 3 (y 1.92-2.56), its own block found from the along coordinate a = -z, staggered half a block on odd rows
const row=3,yMid=(row+.5)*F,aMid=(Math.floor(.5/B)+.5-.5*(row%2))*B,zMid=-aMid;

test('wave 42 F3: each pier stone a projecting rusticated block, its top chamfer lit and its bottom shaded, a dark V root',()=>{
 const mid=k(zMid,yMid);
 assert.ok(Math.abs(mid-NB_RUSTIC_W42.gain)<1e-3,`the stone's face at \`gain\`: ${mid.toFixed(3)}`);
 const top=k(zMid,(row+1)*F-.06),bot=k(zMid,row*F+.06),root=k(zMid,(row+1)*F+.001);
 assert.ok(top>1.3*mid,`the top chamfer lit: ${top.toFixed(2)} against the face ${mid.toFixed(2)}`);
 assert.ok(bot<.7*mid,`the bottom chamfer shaded: ${bot.toFixed(2)}`);
 // pass 3: the root lifted to 0.65 (the p2 score: near-black roots, min luma 3), still well under the chamfer
 assert.ok(root<.6*mid&&root<bot,`the joint's root dark: ${root.toFixed(2)}`);
 // the perpends too, so each stone is a block, not a band: the two sides part, one lit and one shaded
 const l=k(-(aMid-B/2+.06),yMid),r=k(-(aMid+B/2-.06),yMid);
 assert.ok(Math.abs(l-r)>.3*mid,`the sides ${l.toFixed(2)} and ${r.toFixed(2)}`);
});

test('wave 42 F3: on the far pier (0.13 m a pixel) the chamfer still a pixel and more wide, and the broad streaks read; the median held',()=>{
 const far=.13,c=Math.min(Math.max(NB_RUSTIC_W42.chamfer,NB_RUSTIC_W42.px*far),F/4);
 assert.ok(c>=far*1.2,`at least 1.2 px (a quarter course at most)`);
 assert.ok(k(zMid,(row+1)*F-.9*c,far)>1.3*k(zMid,yMid,far),'its top chamfer lit at range');
 // column means over a face 24 x 24 samples at range: the broad streaks part columns (a 0.9 m streak is 7 px there)
 const cols=(g:string)=>Array.from({length:24},(_,i)=>{let s=0;for(let r=0;r<24;r++)s+=at(g,-(i*.45+.1),.2+r*F/4,far);return s/24;});
 const sd=(a:number[])=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)/m;};
 assert.ok(sd(cols(w42))>1.2*sd(cols(w41)),`columns ${sd(cols(w42)).toFixed(3)} against wave 41's ${sd(cols(w41)).toFixed(3)}`);
 const med=(g:string)=>{const a:number[]=[];for(let i=0;i<24;i++)for(let r=0;r<24;r++)a.push(at(g,-(i*.37+.1),.2+r*F/4));a.sort((x,y)=>x-y);return a[a.length/2|0]!;};
 assert.ok(Math.abs(med(w42)/med(w41)-1)<.12,`the median ${(med(w42)/med(w41)).toFixed(2)} of wave 41's`);
});

test('wave 42 F3: the geometry\'s joint strips taken to the face; nothing outside the pier, over the cap\'s shadow or unmarked changes',()=>{
 const jc=rgb(NORTH_PIER.jointColour),j=at(plain,zMid,yMid,.065,jc),S=luma(stone)*NB_PIERS_W41.level*NB_RUSTIC_W42.gain;
 assert.ok(Math.abs(j/S-1)<.01,`a joint strip mid-stone ${(j/S).toFixed(3)} of the face's level`);
 const pt=(g:string,p:number[],ps=[F,0],c=stone)=>run(g,p,[-1,0,0],ps,c);
 assert.deepEqual(pt(w42,[-30,2,0]),pt(w41,[-30,2,0]),'outside the pier\'s box');
 assert.deepEqual(pt(w42,[-9,19.9,0]),pt(w41,[-9,19.9,0]),'in the cap\'s shadow');
 assert.deepEqual(pt(w42,[-9,2,0],[0,0]),pt(w41,[-9,2,0],[0,0]),'not the shaft\'s coursing');
 assert.deepEqual(run(w42,[-9,2,0],[0,1,0],[F,0],stone),run(w41,[-9,2,0],[0,1,0],[F,0],stone),'the course tops');
});

test('wave 42 F3: the rib web a plate under two flanges: the top flange\'s shadow, a lit lip at its foot, at F3\'s range',()=>{
 const g=northRibW39()+northRibW41(),h=g+northRibW42(),cream=rgb(0xe4dcc4);
 // F3's range: the web about 8 px tall, so v moves about 1/8 a pixel
 const at2=(s:string,v:number,u=100.4)=>luma(run(s,[0,0,0],[-1,0,0],[-.1-.3*v,u],cream,1/8));
 const mid=at2(h,.42);
 assert.ok(at2(h,.92)<.65*mid&&at2(h,.78)<.65*mid,`the top flange's shadow ${(at2(h,.92)/mid).toFixed(2)} of the plate`);
 assert.ok(at2(h,.4)>.97*mid,'under it the lit plate');
 assert.ok(at2(h,.04)>1.1*mid,`the lit lip ${(at2(h,.04)/mid).toFixed(2)}`);
 assert.ok(Math.abs(mid-at2(northRibW39(),.42))<.03*mid,'the plate keeps its tone (wave 41\'s foot shade out)');
 // the top 40% and more of a 12 px web in shade, so the box's p5 moves at native size (the p2 HOLD score)
 assert.ok(at2(h,.62)<.65*mid,'shade over the upper web');
 assert.ok(at2(h,.9,300)<.7*at2(h,.42,300),'across a strap too');
 assert.ok(NB_RIB_W42.shadow[0]!*8>=3.5,'the shadow over three pixels at F3 (the web 8-12 px)');
 assert.deepEqual(run(h,[0,0,0],[-1,0,0],[.64,10],cream),run(g,[0,0,0],[-1,0,0],[.64,10],cream),'unmarked: untouched');
});

test('wave 42 F3 night: each lamp on North Bridge\'s deck pools short along the bridge; every other lamp keeps its own',()=>{
 const frame={length:100,at:(s:number,t:number):[number,number]=>[20*(t-.5),s]};
 const spot=(x:number,z:number,y:number)=>({x,z,y,yaw:0,height:8,kind:0,slope:[0,0]}) as unknown as LampSpot;
 const on=spot(8,40,18),off=spot(30,40,18),under=spot(2,40,NB_STANDARD_SELECT.floor-6);
 const size=northBridgeDeckPoolSize([on,off,under],frame,(s)=>s===under?[12,2.8]:undefined);
 assert.deepEqual(size(on,0),[NB_DECK_POOLS_W42.across,NB_DECK_POOLS_W42.along],'on the deck');
 assert.ok(NB_DECK_POOLS_W42.along<NB_DECK_POOLS_W42.across&&NB_DECK_POOLS_W42.along<=5,'short along the bridge (the round pools 9 m)');
 assert.ok(NB_DECK_POOLS_W42.across/NB_DECK_POOLS_W42.along<=1.5,'nearly round, so from above it reads as a pool, not a slash (the p2 HOLD score)');
 assert.equal(size(off,1),undefined,'off the bridge, the default');
 assert.deepEqual(size(under,2),[12,2.8],'the fallback kept');
});

test('wave 42 F3: in the day program only, a box for every pier; no triangle added',()=>{
 const m=mesh.material as THREE.Material,compile=()=>{const lib=THREE.ShaderLib.lambert!,s={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 const day=compile();
 for(const mark of ['north-piers-w42-begin','north-rib-w42-begin'])assert.ok(day.includes(`// ${mark}`),`${mark} in the day program`);
 const block=day.slice(day.indexOf('// north-piers-w42-begin'),day.indexOf('// north-piers-w42-end'));
 assert.equal(block.split('float w42M').length-1,NORTH_BRIDGE.piers.length,'one box a pier');
 assert.ok(day.indexOf('// north-piers-w42-begin')>day.indexOf('// north-piers-w41-end'),'after wave 41');
 WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;try{const night=compile();assert.ok(!night.includes('w42'),'not in the night program');}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}
});
