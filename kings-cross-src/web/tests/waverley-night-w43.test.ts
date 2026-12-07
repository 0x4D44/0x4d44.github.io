// Waverley wave 43 night (waverley-night-w43.ts): the obelisk floodlit beside a dimmer Nelson, the Castle wash graded between its lamps,
// lamp pools on the Balmoral forecourt and the Scott path, framed ramp lanterns, the near Waverley Bridge parapet eased with its lamp's pool
// on the footway. Each block is run from the program the scene builds after dark; none is in the day program.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {W43_CASTLE,W43_FORECOURT,W43_LANTERNS,W43_NELSON,W43_OBELISK,W43_PARAPET,W43_SCOTT,lampFall} from '../src/waverley-night-w43.ts';
import {Glsl,Mat} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const source=(name:string)=>{const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const glsl=new Glsl('');
/** Run the `tag` block of `name`'s night program with `vars` (world position, normal, emission in, colour) and return the variables. */
const run=(name:string,tag:string,vars:Record<string,unknown>)=>{glow.setLevel(1);const src=source(name),a=src.indexOf(`// ${tag}-begin`),b=src.indexOf(`// ${tag}-end`);
 assert.ok(a>=0&&b>a,`${name} carries ${tag} after dark`);
 const env={vars:{uStationLampLevel:1,uWbDeckNight:1,uW43Level:1,diffuseColor:[.3,.3,.3,1],totalEmissiveRadiance:[0,0,0],vStationLampNormal:[0,0,-1],...vars} as Record<string,unknown>};
 glsl.run(src.slice(src.indexOf('\n',a),b).replace(/^\s*#.*$/gm,''),env as never);return env.vars;};
const em=(v:Record<string,unknown>)=>v.totalEmissiveRadiance as number[];

test('day programs carry none of wave 43',()=>{
 glow.setLevel(0);
 for(const n of ['waverley-city-monuments','waverley-ground-cover','waverley-frontage-structure','waverley-bridge-decks','waverley-ramp-lanterns'])
  // '// w43-' is this lane's block marker; the hillside lane's day turf block (waverley-w43-turf-begin) shares ground-cover (wave 43 city stack)
  assert.ok(!source(n).includes('// w43-'),`${n}'s day program`);
});

test('Calton: the obelisk is floodlit from its foot, graded up; Nelson above its foot falls and warms, its foot unchanged',()=>{
 const [x,z]=W43_OBELISK.at,[fx,fz]=W43_OBELISK.from;
 const ob=(y:number,n=[fx,0,fz],dx=1.5)=>luma(em(run('waverley-city-monuments','w43-calton',{vStationLampWorld:[x+dx,y,z],vStationLampNormal:n})));
 assert.ok(ob(34)>.05,`lit at its foot: ${ob(34).toFixed(3)}`);
 assert.ok(ob(34)>1.6*ob(52),`falls up the shaft: ${ob(34).toFixed(3)} at 34 m, ${ob(52).toFixed(3)} at 52 m`);
 assert.ok(ob(34,[-fx,0,-fz])<.5*ob(34),'its far side darker');
 assert.equal(ob(34,[fx,0,fz],6),0,'nothing outside its footprint');
 const nel=(y:number)=>em(run('waverley-city-monuments','w43-calton',{vStationLampWorld:[...W43_NELSON.at.slice(0,1),y,W43_NELSON.at[1]],totalEmissiveRadiance:[1,1,1]}));
 assert.deepEqual(nel(64.2),[1,1,1],'the foot (round 7, W38 samples) unchanged');
 const top=nel(75);assert.ok(luma(top)<.7&&top[2]!<.85*top[0]!,`the shaft dimmer and warmer: ${top.map(v=>v.toFixed(2))}`);
});

test('Castle: the curtains wash varies along the wall with the lamps, a mean of at least one, the same at every height',()=>{
 const at=(x:number,y=70)=>luma(em(run('waverley-city-monuments','w43-castle',{vStationLampWorld:[x,y,350],w43CastlePre:[0,0,0],totalEmissiveRadiance:[1,1,1]})));
 const S=W43_CASTLE.spacing,x0=-640;let sum=0,lo=9,hi=0;for(let i=0;i<30;i++){const v=at(x0+i*S/30);sum+=v;lo=Math.min(lo,v);hi=Math.max(hi,v);}
 assert.ok(hi>1.6*lo,`on a lamp ${hi.toFixed(2)}, between two ${lo.toFixed(2)}`);
 assert.ok(sum/30>=1&&sum/30<1.1,`mean along the wall ${(sum/30).toFixed(3)}: the view keeps its light after the tone map`);
 assert.ok(Math.abs(at(-640,62)-at(-640,92))<1e-9,'independent of height (the round-7 fall up the wall keeps its ratio)');
 assert.equal(at(-400),1,'nothing outside the Castle');
});

test('lamp pools: the Balmoral forecourt under its two lamps, the Scott path by its two',()=>{
 assert.equal(W43_FORECOURT.lamps.length,2);assert.equal(W43_SCOTT.lamps.length,2);
 const [lx,lz]=W43_FORECOURT.lamps[0]!,eye=[W43_FORECOURT.eye[0],17.86,W43_FORECOURT.eye[1]];
 const fc=(dz:number,cam=eye)=>luma(em(run('waverley-ground-cover','w43-pools',{vStationLampWorld:[lx+dz*.6,16.3,lz-dz*.8],cameraPosition:cam})));
 assert.ok(fc(8)>.02&&fc(8)>2*fc(20),`a pool over the footway toward the eye: ${fc(8).toFixed(3)} at 8 m, ${fc(20).toFixed(3)} at 20 m`);
 assert.ok(fc(.5)<.5*fc(5),'W40 keeps the core');
 assert.equal(fc(8,[-600,12,30]),0,'only from the east-end eye');
 const [sx,sz]=W43_SCOTT.lamps[0]!,sc=(d:number)=>luma(em(run('waverley-ground-cover','w43-pools',{vStationLampWorld:[sx+d,6,sz],cameraPosition:[-240,5.8,10]})));
 assert.ok(sc(2.7)>.06&&sc(2.7)>2*sc(8),`the near path: ${sc(2.7).toFixed(3)} at 2.7 m, ${sc(8).toFixed(3)} at 8 m`);
 assert.equal(sc(30),0,'nothing past its reach');
 const scAt=(d:number,cam:number[],albedo=[.1,.3,.05])=>em(run('waverley-ground-cover','w43-pools',{vStationLampWorld:[sx+d,6,sz],cameraPosition:cam,diffuseColor:[...albedo,1]}));
 assert.deepEqual(scAt(2.7,[-120,300,-10]),[0,0,0],'not drawn from afar (the overview)');
 const g=scAt(2.7,[-240,5.8,10]);assert.ok(g[1]!<g[0]!,`grass lit warm, not green: ${g.map(v=>v.toFixed(3))}`);
 const pth=scAt(2.7,[-240,5.8,10],[.3,.3,.3]);assert.ok(Math.abs(pth[1]!/pth[0]!-g[1]!/g[0]!)<1e-9,'path and grass take the same light colour');
 assert.ok(Math.abs(lampFall(W43_SCOTT.h,W43_SCOTT.h)-.354)<.01);
});

test('ramp lanterns: an iron frame round a warmer, lower glazed core',()=>{
 assert.equal(W43_LANTERNS.boxes.length,8);
 const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const at=(p:number[])=>run('waverley-ramp-lanterns','w43-lantern',{cameraPosition:p,vViewPosition:[0,0,0],viewMatrix:I,totalEmissiveRadiance:[1.5,.38,.06]});
 for(const [c,h] of W43_LANTERNS.boxes){
  const core=at([c[0]!+h[0]!,c[1]!,c[2]!]),edge=at([c[0]!+h[0]!,c[1]!+.95*h[1]!,c[2]!]);
  const e=em(core);assert.ok(e[0]!<1.5&&e[1]!/e[0]!<.38/1.5,`the core lower and warmer (${e.map(v=>v.toFixed(2))})`);
  assert.deepEqual(em(edge),[0,0,0],'the frame unlit');assert.ok((edge.diffuseColor as number[])[0]!<.05,'and dark iron');}
 assert.deepEqual(em(at([0,0,0])),[1.5,.38,.06],'other lanterns unchanged');
});

test('Waverley Bridge: the near parapet eased away from its lamp, its footway lit',()=>{
 const [x,z]=W43_PARAPET.lamp;
 const pp=(d:number)=>luma(em(run('waverley-frontage-structure','w43-parapet',{vStationLampWorld:[x+d*.3,10,z+d*.95],totalEmissiveRadiance:[1,1,1]})));
 assert.equal(pp(1),1,'unchanged by the lamp');assert.ok(pp(8)<.7&&Math.abs(pp(8)-W43_PARAPET.keep)<1e-6,`eased to ${pp(8)} at 8 m`);assert.equal(pp(20),1,'past its reach');
 const dk=(d:number)=>luma(em(run('waverley-bridge-decks','w43-deck',{vWbDeckWorld:[x+d*.3,8.9,z+d*.95]})));
 assert.ok(dk(6)>.02&&dk(6)>3*dk(16),`the footway: ${dk(6).toFixed(3)} at 6 m, ${dk(16).toFixed(4)} at 16 m`);
});
