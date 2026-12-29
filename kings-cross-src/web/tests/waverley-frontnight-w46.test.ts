// Waverley wave 46 frontage night faults (waverley-frontnight-w46.ts, frontage baselines 39c3e14a): after dark the off-frame lamp's glow
// leaves wv-waverley-bridge-east's near parapet and footway, North Bridge's spandrel arcade pools under its west-kerb standards with dark
// bays between, and the Balmoral clock stage reads as modelled, floodlit buff stone instead of a flat gold fill.
import {BALMORAL_W55} from '../src/waverley-balmoral-w55.ts';
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {W43_PARAPET} from '../src/waverley-night-w43.ts';
import {nbWestLamps} from '../src/waverley-bridges-w45.ts';
import {BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_STAGE_W46,NB_ARCADE_POOLS_W46,NB_RINGS_W46,WB_EAST_NEAR_W46,WB_POOLS_W46} from '../src/waverley-frontnight-w46.ts';
import {NORTH_BRIDGE,WAVERLEY_BRIDGE_LAMPS} from '../src/waverley-frontage-bridges.ts';
import {WB_PARAPET_HALO_W45} from '../src/waverley-bridges-w45.ts';
import type {Pt} from '../../core/geo.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});

const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const block=(src:string,tag:string)=>{const a=src.indexOf(`// ${tag}-begin`),b=src.indexOf(`// ${tag}-end`);
 assert.ok(a>=0&&b>a,`the night program carries ${tag}`);return src.slice(src.indexOf('\n',a),b).replace(/^\s*#.*$/gm,'');};
const run=(code:string,vars:Record<string,unknown>)=>{new Glsl('').run(code,{vars} as never);return vars;};
const FRONT='waverley-frontage-structure',DECK='waverley-bridge-decks',TOWER='waverley-balmoral-tower';

test('wave 46: the day programs carry none of it; the night programs every block, each where it belongs',()=>{
 for(const name of [FRONT,DECK,TOWER])assert.ok(!source(name,0).includes('w46-'),`${name} by day`);
 const f=source(FRONT,1),d=source(DECK,1),t=source(TOWER,1);
 assert.ok(f.indexOf('w46-east-parapet-begin')>f.indexOf('w45-east-parapet-end')&&f.indexOf('w45-east-parapet-end')>=0,'parapet after wave 45\'s');
 assert.ok(f.indexOf('w46-nb-pools-end')<f.indexOf('vec3 outgoingLight')&&f.indexOf('w46-nb-pools-begin')>f.indexOf('north-bridge-parapet-night-end'),'arcade pools after every emissive term');
 assert.ok(f.indexOf('w46-stage-end')<f.indexOf('vec3 outgoingLight')&&f.indexOf('w46-stage-begin')>f.indexOf('balmoral-night-35-end')&&f.indexOf('balmoral-night-35-end')>=0,'trim stage after the later Balmoral blocks, before the output');
 assert.ok(d.indexOf('w46-east-deck-begin')>d.indexOf('w43-deck-end')&&d.indexOf('w43-deck-end')>=0,'deck after wave 43\'s pool');
 assert.ok(t.indexOf('w46-stage-begin')>t.indexOf('balmoral-night-38-end')&&t.indexOf('balmoral-night-38-end')>=0&&t.indexOf('w46-stage-end')<t.indexOf('vec3 outgoingLight'),'tower stage after round 38\'s re-grade, before the output');
});

test('wave 46 F4 night: the off-frame lamp\'s light leaves wv-waverley-bridge-east\'s near parapet and footway, whole round its foot',()=>{
 const P=W43_PARAPET,E=WB_EAST_NEAR_W46,[x,z]=P.lamp;
 const par=block(source(FRONT,1),'w46-east-parapet'),deck=block(source(DECK,1),'w46-east-deck');
 const pAt=(d:number,y=9)=>(run(par,{uStationLampLevel:1,vStationLampWorld:[x+d,y,z],totalEmissiveRadiance:[1,1,1]}).totalEmissiveRadiance as number[])[0]!;
 const dAt=(d:number,lvl=1)=>(run(deck,{uWbDeckNight:lvl,vWbDeckWorld:[x,9,z+d],totalEmissiveRadiance:[1,1,1]}).totalEmissiveRadiance as number[])[0]!;
 assert.equal(pAt(2),1,'the parapet whole at the lamp');assert.equal(dAt(2),1,'the footway pool whole at its foot');
 // MEASURED wave 43: every pixel of x 0-560 y 440-800 lies 4-10 m from the lamp; the footway's corner about 7 m
 for(const d of [5,6,8,9])assert.ok(Math.abs(pAt(d)-E.parapet)<1e-6,`parapet ${E.parapet} at ${d} m: ${pAt(d)}`);
 for(const d of [6,7,9,11])assert.ok(Math.abs(dAt(d)-E.deck)<1e-6,`footway ${E.deck} at ${d} m: ${dAt(d)}`);
 assert.ok(E.parapet*.35*P.keep<.1,'under a tenth of the parapet\'s pre-wave-43 glow');
 assert.equal(pAt(20),1,'parapet past its reach');assert.equal(pAt(8,P.top+1),1,'above its top');
 assert.equal(dAt(P.reach+5),1,'footway past its reach');assert.equal(dAt(8,0),1,'by day');
});

test('wave 46 F3 night: North Bridge\'s arcade pools under each west-kerb standard with dark bays between; the deck and pier shafts untouched',()=>{
 const code=block(source(FRONT,1),'w46-nb-pools'),G=NB_ARCADE_POOLS_W46,lamps=nbWestLamps(),ax=[.272,.962];
 assert.equal(lamps.length,4,'the four west-kerb standards');
 const at=(p:Pt,along:number,below=2,lvl=1)=>(run(code,{uStationLampLevel:lvl,vNorthBridgeDeck:20,vStationLampWorld:[p[0]+ax[0]!*along,20-below,p[1]+ax[1]!*along],totalEmissiveRadiance:[1,1,1]}).totalEmissiveRadiance as number[])[0]!;
 for(const p of lamps){
  assert.ok(Math.abs(at(p,0)-G.peak)<1e-3,`${G.peak} under the standard: ${at(p,0)}`);
  assert.ok(at(p,18)<G.floor+.02,`dark midway: ${at(p,18).toFixed(3)}`);
  assert.ok(at(p,0)/at(p,18)>4,'a distinct pool, over four times the bay between');
  assert.ok(at(p,5)<at(p,0)&&at(p,5)>at(p,10),'graded off');
  assert.equal(at(p,18,G.depth+1.6),1,'the pier shafts keep theirs');
  assert.equal(at(p,18,-.5),1,'the deck and parapet keep theirs');
  assert.equal(at(p,18,2,0),1,'by day');
 }
});

test('wave 46 F6 night: the Balmoral clock stage a modelled buff stone, not a flat gold fill; above and below it untouched',()=>{
 const code=block(source(TOWER,1),'w46-stage').replaceAll('reflectedLight.directDiffuse','rd').replaceAll('reflectedLight.indirectDiffuse','ri'),S=BALMORAL_STAGE_W46,top=BALMORAL_W55.stage/* wave 55: the block takes the height before the stage came down */;
 assert.ok(block(source(FRONT,1),'w46-stage').includes('trimHeight'),'the stage trim (corbels, turrets, cornice) takes it too');
 const t=new THREE.Box3().setFromObject(scene.group.getObjectByName(TOWER)!),c=[(t.min.x+t.max.x)/2,(t.min.z+t.max.z)/2];
 const gold=[.084,.041,.012]; // MEASURED: the stage flood on the tower texture, linear (display 133,97,50)
 const at=(n:readonly number[],u:number,h=top-3,flood=1)=>{const tg=[-n[2]!,n[0]!],half=0.5*Math.min(t.max.x-t.min.x,t.max.z-t.min.z)/1.234;
  const p=[c[0]!+n[0]!*half+tg[0]!*u*half,c[1]!+n[2]!*half+tg[1]!*u*half];
  return run(code,{uStationLampLevel:1,towerStageFlood:flood,towerHeight:h,vStationLampNormal:[...n],vStationLampWorld:[p[0],0,p[1]],rd:[0,0,0],ri:[0,0,0],totalEmissiveRadiance:[...gold]}).totalEmissiveRadiance as number[];};
 const key=[S.key[0],0,S.key[1]],other=[-S.key[1],0,S.key[0]];
 const disp=(v:readonly number[])=>v.map(x=>255*Math.pow(Math.min(1,x),1/2.2));
 const sat=(v:readonly number[])=>{const d=disp(v);return (Math.max(...d)-Math.min(...d))/Math.max(...d);};
 const hue=(v:readonly number[])=>{const [r,g,b]=disp(v);return 60*(g!-b!)/(r!-b!);};
 const mid=at(key,0);
 assert.ok(sat(mid)<sat(gold)-.1,`less saturated: ${sat(mid).toFixed(2)} from ${sat(gold).toFixed(2)}`);
 assert.ok(hue(mid)>=26&&hue(mid)<=34,`a buff hue: ${hue(mid).toFixed(1)}`);
 const [r,g,b]=disp(mid);assert.ok(g!/r!>.6&&b!/r!>.35,'inside the lead\'s buff-brown ruling');
 const l=(v:readonly number[])=>.2126*v[0]!+.7152*v[1]!+.0722*v[2]!;
 assert.ok(l(at(key,0))>1.25*l(at(other,0)),'the main face over the side face');
 assert.ok(l(at(key,0))>1.4*l(at(key,1)),'each face a pool, darker toward its corners');
 assert.ok(l(at(other,0))>.8*l(gold),'the side face still lit');
 assert.deepEqual(at(key,0,top+3.3),gold,'over the gable heads untouched');assert.deepEqual(at(key,0,top-3,0),gold,'off the stage flood untouched');
});

const sumVars=(e:number[])=>({rd:[0,0,0],ri:[0,0,0],totalEmissiveRadiance:e});
const lit=(code:string)=>code.replaceAll('reflectedLight.directDiffuse','rd').replaceAll('reflectedLight.indirectDiffuse','ri');

test('wave 46 pass 5 F3 night: North Bridge\'s arch rings and deck-edge cornice pool under the west-kerb standards, the piers and parapet runs untouched',()=>{
 const code=lit(block(source(FRONT,1),'w46-nb-rings')),R=NB_RINGS_W46,G=NB_ARCADE_POOLS_W46,lamps=nbWestLamps(),ax=[.272,.962];
 const f=(scene.group.getObjectByName('waverley-frontage')!.userData.frontage.northBridge.frame) as {length:number;at(s:number,t:number):Pt};
 assert.equal(lamps.length,4);
 const ring=(p:Pt,along:number,below=7.5)=>(run(code,{uStationLampLevel:1,vNorthBridgeDeck:20,vStationLampWorld:[p[0]+ax[0]!*along,20-below,p[1]+ax[1]!*along],...sumVars([1,1,1])}).totalEmissiveRadiance as number[])[0]!;
 const sAt=(x:number,z:number)=>{const a=f.at(0,.5),b=f.at(f.length,.5),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return ((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l;};
 const offPier=(p:Pt,d:number)=>{const v=sAt(p[0]+ax[0]!*d,p[1]+ax[1]!*d);return !NORTH_BRIDGE.piers.some(([a,b])=>v>a-R.pierPad-R.pierRamp-.5&&v<b+R.pierPad+R.pierRamp+.5);};
 let ringsSeen=0;
 for(const p of lamps){
  const d=[18,-18].find(x=>offPier(p,x));
  if(!offPier(p,0)||d===undefined)continue;
  ringsSeen++;
  assert.ok(Math.abs(ring(p,0)-R.peak)<1e-3&&ring(p,0)>1.2,`ring ${R.peak} under the standard: ${ring(p,0)}`);
  assert.ok(ring(p,0)/ring(p,d)>3,`a distinct pool on the ring: ${ring(p,0).toFixed(2)} / ${ring(p,d).toFixed(2)}`);
  assert.equal(ring(p,d,G.depth-.5),1,'the arcade band\'s emission left to the arcade block');
  assert.equal(ring(p,d,R.depth+1.6),1,'below the springing untouched');
 }
 assert.ok(ringsSeen>=2,`${ringsSeen} standards over a span`);
 for(const [a,b] of NORTH_BRIDGE.piers){const p=f.at((a+b)/2,.5);
  assert.equal((run(code,{uStationLampLevel:1,vNorthBridgeDeck:20,vStationLampWorld:[p[0],12.5,p[1]],...sumVars([1,1,1])}).totalEmissiveRadiance as number[])[0],1,'the piers keep theirs');}
 // above the arcade's foot the moon and sky fill is graded (the cornice and the rings' crowns), the arcade's emission left to its block
 const fill=(p:Pt,along:number,below:number)=>{const v=run(code,{uStationLampLevel:1,vNorthBridgeDeck:20,vStationLampWorld:[p[0]+ax[0]!*along,20-below,p[1]+ax[1]!*along],rd:[1,1,1],ri:[0,0,0],totalEmissiveRadiance:[0,0,0]});return 1+(v.totalEmissiveRadiance as number[])[0]!;};
 const q=lamps.find(p=>ring(p,0)>1.4)!;
 const gap=[18,-18].find(d=>{const v=sAt(q[0]+ax[0]!*d,q[1]+ax[1]!*d);return !NORTH_BRIDGE.piers.some(([a,b])=>v>a-R.pierPad-.5&&v<b+R.pierPad+.5);})!;
 assert.ok(Math.abs(fill(q,0,2)-R.peak)<1e-3&&Math.abs(fill(q,gap,2)-R.floor)<.02,`crown fill ${fill(q,0,2).toFixed(2)} / ${fill(q,gap,2).toFixed(2)}`);
 assert.ok(Math.abs(fill(q,gap,-.8)-R.floor)<.02,'the deck-edge cornice graded');
 const em=(below:number)=>(run(code,{uStationLampLevel:1,vNorthBridgeDeck:20,vStationLampWorld:[q[0]+ax[0]!*gap,20-below,q[1]+ax[1]!*gap],...sumVars([1,1,1])}).totalEmissiveRadiance as number[])[0]!;
 assert.equal(em(2),1,'the arcade\'s emission left to its own block');assert.ok(em(-.8)<R.floor+.02,'the cornice\'s emission graded here');
 assert.equal(fill(q,gap,-1.5),1,'above the cornice (the parapet runs) untouched');
});

test('wave 46 pass 5 F4 night: Waverley Bridge\'s west parapet darker between its lamps, wave 45\'s pools whole at each lamp',()=>{
 const code=lit(block(source(FRONT,1),'w46-wb-pools')),W=WB_POOLS_W46,H=WB_PARAPET_HALO_W45;
 const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at(s:number,t:number):Pt};deck:(p:Pt)=>number};
 const lamps=WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length);assert.ok(lamps.length>=4);
 const at=(s:number,dy=.6,t=0)=>{const p=wb.frame.at(s,t);return (run(code,{uStationLampLevel:1,vStationLampWorld:[p[0],wb.deck(p)+dy,p[1]],...sumVars([1,1,1])}).totalEmissiveRadiance as number[])[0]!;};
 for(const s of lamps){const c=at(s);assert.ok(c>.95,`whole at the lamp: ${c.toFixed(3)}`);}
 for(let k=1;k<lamps.length;k++){const m=at((lamps[k-1]!+lamps[k]!)/2);assert.ok(Math.abs(m-W.floor)<.01&&m<.8,`${W.floor} midway, darker than a lamp's pool: ${m.toFixed(3)}`);}
 assert.ok(Math.abs(at((lamps[0]!+lamps[1]!)/2,W.top-.2)-W.floor)<.01,'the coping top over wave 45\'s band too');
 for(const [dy,t] of [[-H.below-.5,0],[W.top+.2,0],[.6,1]] as const)assert.equal(at((lamps[0]!+lamps[1]!)/2,dy,t),1,`untouched off the band (dy ${dy}, t ${t})`);
});

test('wave 46 pass 5 F6 night: the stage\'s buff eases up the gable heads at half weight, the lead caps untouched',()=>{
 const code=lit(block(source(FRONT,1),'w46-stage')),S=BALMORAL_STAGE_W46,top=BALMORAL_W55.stage/* wave 55: the block takes the height before the stage came down */;
 const t=new THREE.Box3().setFromObject(scene.group.getObjectByName(TOWER)!),c=[(t.min.x+t.max.x)/2,(t.min.z+t.max.z)/2];
 const gold=[.084,.041,.012],lead=new THREE.Color(0x686c70);
 const at=(h:number,col:number[])=>run(code,{uStationLampLevel:1,towerStageFlood:1,trimHeight:h,vColor:[...col,1],vStationLampNormal:[S.key[0],0,S.key[1]],vStationLampWorld:[c[0],0,c[1]],...sumVars([...gold])}).totalEmissiveRadiance as number[];
 const shift=(h:number,col=[.5,.4,.3])=>{const e=at(h,col);return Math.abs(e[2]!-gold[2]!);};
 assert.ok(shift(top-1)>0,'the stage takes it');
 const half=shift(top+2);assert.ok(half>.3*shift(top-1)&&half<.7*shift(top-1),`the gable heads at about ${S.join}: ${(half/shift(top-1)).toFixed(2)}`);
 assert.equal(shift(top+2,[lead.r,lead.g,lead.b]),0,'the lead untouched');assert.equal(shift(top+3.3),0,'over the gables untouched');
});

test('wave 46 pass 7: no seam where the North Bridge grade meets the piers, nor at the arcade band\'s top (the p2 HOLD: rib soffit steps in wv-platform-signal)',()=>{
 const rings=lit(block(source(FRONT,1),'w46-nb-rings')),arcade=block(source(FRONT,1),'w46-nb-pools'),R=NB_RINGS_W46;
 const f=(scene.group.getObjectByName('waverley-frontage')!.userData.frontage.northBridge.frame) as {length:number;at(s:number,t:number):Pt};
 // a rib soffit point at s along the bridge, `below` m under the deck: fill and emission both 1
 const at=(code:string,s:number,below:number)=>{const p=f.at(s,.5);
  const v=run(code,{uStationLampLevel:1,vNorthBridgeDeck:20,vStationLampWorld:[p[0],20-below,p[1]],rd:[1,1,1],ri:[0,0,0],totalEmissiveRadiance:[1,1,1]});
  return (v.totalEmissiveRadiance as number[])[0]!+1;};
 let worst=0,moved=0;
 for(const [a,b] of NORTH_BRIDGE.piers)for(const edge of [a-R.pierPad,b+R.pierPad])for(const below of [2,4,7.5]){
  let prev=at(rings,edge-8,below);
  for(let s=edge-8+.1;s<=edge+8;s+=.1){const v=at(rings,s,below);worst=Math.max(worst,Math.abs(v-prev));moved=Math.max(moved,Math.abs(v-2));prev=v;}
 }
 assert.ok(moved>.3,`the grade acts near the piers: ${moved.toFixed(2)}`);
 assert.ok(worst<.06,`no step along the bridge at a pier (largest 0.1 m step ${worst.toFixed(3)})`);
 // down from the deck line through the arcade band's top, under a standard: no step either
 const lamp=nbWestLamps()[0]!;let prev=1,step=0;
 for(let below=-.5;below<=2;below+=.02){const v=(run(arcade,{uStationLampLevel:1,vNorthBridgeDeck:20,vStationLampWorld:[lamp[0],20-below,lamp[1]],totalEmissiveRadiance:[1,1,1]}).totalEmissiveRadiance as number[])[0]!;step=Math.max(step,Math.abs(v-prev));prev=v;}
 assert.ok(step<.05,`the arcade band fades in under the cornice (largest 2 cm step ${step.toFixed(3)})`);
});
