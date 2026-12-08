// Waverley wave 49 frontage floods graded at night (waverley-floodgrade-w49.ts, frontage baselines d5a4b8d6): the Balmoral's flood base a
// graded sodium-white sandstone, not a uniform saturated orange band; the clock-tower shaft graded with height and across each face; North
// Bridge's spandrel arcade lit from below, brighter by the piers; the Steps' head pier a graded spill, not a strong warm wash.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {BALMORAL_BASE_W49,BALMORAL_SHAFT_W49,NB_UPLIGHT_W49,STEPS_SPILL_W49} from '../src/waverley-floodgrade-w49.ts';
import {NORTH_BRIDGE} from '../src/waverley-frontage-bridges.ts';
import type {Pt} from '../../core/geo.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});

const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const block=(src:string,tag:string)=>{const a=src.indexOf(`// ${tag}-begin`),b=src.indexOf(`// ${tag}-end`);
 assert.ok(a>=0&&b>a,`the night program carries ${tag}`);return src.slice(src.indexOf('\n',a),b).replace(/^\s*#.*$/gm,'')
  .replaceAll('reflectedLight.directDiffuse','rd').replaceAll('reflectedLight.indirectDiffuse','ri');};
const run=(code:string,vars:Record<string,unknown>)=>{new Glsl('').run(code,{vars} as never);return vars.totalEmissiveRadiance as number[];};
const FACADE='waverley-balmoral-facade',TOWER='waverley-balmoral-tower',FRONT='waverley-frontage-structure',STEPS='waverley-steps-wall';
const P=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const luma=(v:readonly number[])=>.2126*v[0]!+.7152*v[1]!+.0722*v[2]!;
const disp=(v:readonly number[])=>v.map(x=>255*Math.pow(Math.min(1,Math.max(0,x)),1/2.2));
const sat=(v:readonly number[])=>{const d=disp(v);return (Math.max(...d)-Math.min(...d))/Math.max(...d);};
// MEASURED on d5a4b8d6, wv-balmoral-east-end x 300-950 y 560-620: the flood's base (125,81,45), linear
const ORANGE=[.205,.082,.026];

test('wave 49: the day programs carry none of it; each night program its blocks, last before the outgoing light',()=>{
 for(const name of [FACADE,TOWER,FRONT,STEPS])assert.ok(!source(name,0).includes('w49-'),`${name} by day`);
 const want:Record<string,string[]>={[FACADE]:['w49-flood-base'],[TOWER]:['w49-flood-shaft'],[FRONT]:['w49-flood-base','w49-flood-shaft','w49-nb-uplight'],[STEPS]:['w49-steps-spill']};
 for(const [name,tags] of Object.entries(want)){const s=source(name,1);
  for(const t of tags){assert.ok(s.includes(`// ${t}-begin`)&&s.indexOf(`// ${t}-end`)<s.indexOf('vec3 outgoingLight'),`${name} ${t} before the output`);}}
 const f=source(FRONT,1);assert.ok(f.indexOf('w49-nb-uplight-begin')>f.indexOf('w46-nb-pools-end')&&f.indexOf('w46-nb-pools-end')>=0,'after wave 46\'s arcade pools');
});

test('wave 49 F6 night: the hotel\'s flood base a sodium-white sandstone, lit from its foot with a pool per bay; rooms, fascias and the cornice untouched',()=>{
 const code=block(source(FACADE,1),'w49-flood-base'),B=BALMORAL_BASE_W49;
 const at=(h:number,s=0,e=ORANGE,lvl=1,room=[0,0,0])=>run(code,{uStationLampLevel:lvl,vStationLampWorld:[60+s,P+h,-133.7],rd:[0,0,0],ri:[0,0,0],totalEmissiveRadiance:[...e],roomEmission:room});
 const g=at(3);
 assert.ok(sat(g)<sat(ORANGE)-.15,`less saturated: ${sat(g).toFixed(2)} from ${sat(ORANGE).toFixed(2)}`);
 const [r,gg,b]=disp(g);assert.ok(gg!/r!>.7&&b!/r!>.5,`a warm sodium-white buff: ${disp(g).map(Math.round)}`);
 // the bay pool: the same height 2.1 m apart along x+z is half a 4.2 m period
 const pools=[0,.7,1.4,2.1,2.8,3.5].map(s=>luma(at(1,s)));
 assert.ok(Math.max(...pools)/Math.min(...pools)>1.25,`a pool per bay at the foot: ${pools.map(v=>v.toFixed(3))}`);
 const mean=(h:number)=>[0,.7,1.4,2.1,2.8,3.5].reduce((a,s)=>a+luma(at(h,s)),0)/6;
 assert.ok(mean(.5)>1.15*mean(7.5),`lit from its foot: ${mean(.5).toFixed(4)} over ${mean(7.5).toFixed(4)} at the balcony`);
 assert.ok(mean(.5)>luma(ORANGE)*1.05&&Math.max(...disp(at(.5,0)))<250,'the brightest band, unclipped');
 assert.ok(Math.abs(luma(at(18))/luma(ORANGE)-1)<2e-3,'the upper wall keeps its luma');
 assert.ok(sat(at(18))<sat(ORANGE)&&sat(at(18))>sat(g),'and eases its hue, no seam');
 assert.deepEqual(at(26),ORANGE,'over the cornice untouched');assert.deepEqual(at(3,0,ORANGE,0),ORANGE,'by day');
 assert.deepEqual(at(3,0,ORANGE,1,[.2,.12,.05]),ORANGE,'the lit rooms keep their light');
 for(const fascia of [[.03,.05,.02],[.03,.03,.06],[.15,.02,.03]])assert.deepEqual(at(3,0,fascia),fascia,`a fascia (${fascia}) keeps its colour`);
 assert.deepEqual(at(3,0,[.6,.5,.4]),[.6,.5,.4],'lit glass over the stone\'s range untouched');
 assert.ok(B.foot>1&&B.head<1);
});

test('wave 49 F2 night: the tower shaft falls off with height, pools on each face and is shaded under the corbel table; the stage untouched',()=>{
 const code=block(source(TOWER,1),'w49-flood-shaft'),S=BALMORAL_SHAFT_W49;
 const t=new THREE.Box3().setFromObject(scene.group.getObjectByName(TOWER)!),c=[(t.min.x+t.max.x)/2,(t.min.z+t.max.z)/2],half=.5*Math.min(t.max.x-t.min.x,t.max.z-t.min.z)/1.234;
 const n=[-.272,0,-.962],tg=[-n[2]!,n[0]!];
 const at=(h:number,u=0,lvl=1)=>run(code,{uStationLampLevel:lvl,vStationLampNormal:n,vStationLampWorld:[c[0]!+n[0]!*half+tg[0]!*u*half,P+h,c[1]!+n[2]!*half+tg[1]!*u*half],rd:[0,0,0],ri:[0,0,0],totalEmissiveRadiance:[...ORANGE]});
 assert.ok(luma(at(27))>1.5*luma(at(37)),`falling off with height: ${luma(at(27)).toFixed(4)} / ${luma(at(37)).toFixed(4)}`);
 assert.ok(luma(at(32,0))>1.25*luma(at(32,1)),'a pool on each face, darker toward its corners');
 assert.ok(luma(at(40))<.8*luma(at(37))*(1-0)&&luma(at(40))<luma(at(38.2))*.85,'shaded under the corbel table');
 assert.ok(sat(at(32))<sat(ORANGE)-.1,`less gold: ${sat(at(32)).toFixed(2)}`);
 for(const h of [20,41.5,45])assert.deepEqual(at(h),ORANGE,`untouched at ${h} m (the body; the stage and dials)`);
 assert.deepEqual(at(32,0,0),ORANGE,'by day');
 const trim=block(source(FRONT,1),'w49-flood-shaft');assert.ok(!trim.includes(S.shade[0].toFixed(3))&&code.includes(S.shade[0].toFixed(3)),'the corbels themselves keep their light');
});

test('wave 49 F3 night: North Bridge\'s spandrel arcade lit from below, brightest beside the piers, dim toward mid-span; the deck, rings and piers untouched',()=>{
 const code=block(source(FRONT,1),'w49-nb-uplight'),U=NB_UPLIGHT_W49;
 const f=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.northBridge.frame as {length:number;at(s:number,t:number):Pt};
 const at=(s:number,below:number,lvl=1)=>{const p=f.at(s,.5);return run(code,{uStationLampLevel:lvl,vNorthBridgeDeck:20,vStationLampWorld:[p[0],20-below,p[1]],rd:[.5,.5,.5],ri:[0,0,0],totalEmissiveRadiance:[.5,.5,.5]})[0]!+.5;}; // the whole light, rd + emission
 assert.equal(NORTH_BRIDGE.piers.length,2);
 const [[,q1],[p2]]=NORTH_BRIDGE.piers as [[number,number],[number,number]],mid=(q1+p2)/2;
 assert.ok(at(q1+1,4)>1.6*at(mid,4),`beside the pier over mid-span: ${at(q1+1,4).toFixed(3)} / ${at(mid,4).toFixed(3)}`);
 assert.ok(at(p2-1,4)>1.6*at(mid,4),'by both piers');
 assert.ok(at(q1+1,4)>1.4*at(q1+1,.8),`lit from below: the foot over the deck line: ${at(q1+1,4).toFixed(3)} / ${at(q1+1,.8).toFixed(3)}`);
 assert.ok(at(mid,1)<.6,`the short bays over the crown dim: ${at(mid,1).toFixed(3)}`);
 assert.ok(at(q1+1,4)>1&&at(q1+1,4)<=U.pier*1.0001,'a gain, bounded');
 for(const below of [-.5,7])assert.equal(at(mid,below),1,`untouched off the band (${below} m)`);
 assert.equal(at(mid,3,0),1,'by day');
});

test('wave 49 F5 night: the Steps\' head pier a graded spill from the street over it, its treads and the rest of the run untouched',()=>{
 const code=block(source(STEPS,1),'w49-steps-spill'),S=STEPS_SPILL_W49,w=[.082,.051,.023]; // MEASURED on d5a4b8d6: (81,64,42), linear
 // MEASURED by ray: the pier's vertex colour (0.509,0.468,0.371), the canopy column's beside it (0.738,0.761,0.761)
 const at=(x:number,y:number,z:number,n=[-.96,0,.27],lvl=1,col=[.509,.468,.371])=>run(code,{uStationLampLevel:lvl,vStationLampNormal:n,vColor:col,vStationLampWorld:[x,y,z],rd:[0,0,0],ri:[0,0,0],totalEmissiveRadiance:[...w]});
 // MEASURED by ray from the frozen wv-waverley-steps camera: x 0-150 y 0-500 is the pier at x 22.0-22.2, z -122.5..-122.1, y 15.9-19.1
 const top=at(22.1,19.1,-122.3),low=at(22.1,16,-122.3);
 assert.ok(luma(top)<.75*luma(w)&&luma(low)<.4*luma(w),`dimmed: ${luma(top).toFixed(4)} ${luma(low).toFixed(4)} of ${luma(w).toFixed(4)}`);
 assert.ok(luma(top)>1.6*luma(low),'graded, brighter toward the street lamps over the head');
 assert.ok(sat(top)<sat(w),'less warm');
 assert.deepEqual(at(22.1,16,-122.3,[0,1,0]),w,'the treads keep their pools');
 assert.deepEqual(at(22.1,17,-110),w,'down the run untouched');assert.deepEqual(at(12,17,-122.3),w,'the far side untouched');
 assert.deepEqual(at(22.1,17,-122.3,[-.96,0,.27],0),w,'by day');
 assert.deepEqual(at(20.6,17.4,-122.7,[-.95,0,.31],1,[.738,.761,.761]),w,'the canopy column keeps its light');
 assert.ok(S.low<S.high);
});
