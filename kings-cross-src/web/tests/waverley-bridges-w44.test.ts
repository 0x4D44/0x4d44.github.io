// Waverley wave 44 bridges (waverley-bridges-w44.ts, frontage baselines d9e12bbb, F4): the void under Waverley Bridge near-black by day
// down to the canopy roofs, and after dark its west parapet's moon and sky light graded from its deck lamps.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {WAVERLEY_BRIDGE_LAMPS,WAVERLEY_BRIDGE_SHADE} from '../src/waverley-frontage-bridges.ts';
import {waverleyVoidGlsl} from '../src/waverley-bridges-w28.ts';
import {LANTERN_W44,WAVERLEY_VOID_W44,WB_PARAPET_CORE_W44,WB_PARAPET_GRADE_W44,voidGlslW44} from '../src/waverley-bridges-w44.ts';
import {W43_LANTERNS} from '../src/waverley-night-w43.ts';
import type {Pt} from '../../core/geo.ts';
import {Glsl,Mat} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});

const veil=(grade:number,opacity:number)=>{const vars={diffuseColor:[0,0,0,opacity],vShadeAlpha:1,vColor:[grade,grade,grade],opacity};
 new Glsl('').run(waverleyVoidGlsl()+voidGlslW44(),{vars});return (vars.diffuseColor as number[])[3]!;};

test('wave 44 F4: by day the veil near-opaque from the girders down to the canopy roofs, its own lower down; at night as before',()=>{
 const day=WAVERLEY_BRIDGE_SHADE.opacity,night=day*(1-WAVERLEY_BRIDGE_SHADE.night);
 // R-wv2-b: 5 luma under the girders against the parapet's 173; the veil blends in linear light, so 0.99 leaves about 1 %
 for(const g of [.12,.3,.45])assert.ok(veil(g,day)>=.98,`near-opaque at grade ${g}: ${veil(g,day).toFixed(3)}`);
 assert.ok(veil(.5,day)>.9,`still dark toward the canopy roofs: ${veil(.5,day).toFixed(3)}`);
 // the wave-7 ruling: the platforms and kiosks under the canopies read through the veil's own opacity
 for(const g of [.8,.9,1])assert.ok(Math.abs(veil(g,day)-day)<1e-6,`its own ${day} at grade ${g}: ${veil(g,day).toFixed(3)}`);
 for(const g of [.1,.3,.5,1])assert.ok(Math.abs(veil(g,night)-night)<1e-6,`unchanged at full night, grade ${g}`);
 assert.ok(WAVERLEY_VOID_W44.top<1&&WAVERLEY_VOID_W44.grade[1]!<=.8,'never a solid wall');
 // the shade's program carries it
 const m=(scene.parts.buildings.getObjectByName('waverley-bridge-shade') as THREE.Mesh).material as THREE.Material;
 const s={uniforms:{},vertexShader:THREE.ShaderLib.basic!.vertexShader,fragmentShader:THREE.ShaderLib.basic!.fragmentShader};
 m.onBeforeCompile(s as never,undefined as never);
 assert.ok(s.fragmentShader.includes('waverley-void-w44')&&s.fragmentShader.indexOf('waverley-void-w44')>s.fragmentShader.indexOf('vShadeAlpha;\n'),'in the veil program after its feather');
});

const source=(name:string)=>{const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
let last:number[]=[];
const grade=(p:readonly number[])=>{glow.setLevel(1);const src=source('waverley-frontage-structure'),a=src.indexOf('// waverley-wb-grade-w44-begin'),b=src.indexOf('// waverley-wb-grade-w44-end');
 assert.ok(a>=0&&b>a,'the night program carries the grade');
 const vars={uStationLampLevel:1,vStationLampWorld:[...p],rlDirect:[1,1,1],rlIndirect:[1,1,1],diffuseColor:[.8,.8,.8,1],totalEmissiveRadiance:[0,0,0]} as Record<string,unknown>;

 new Glsl('').run(src.slice(src.indexOf('\n',a),b).replaceAll('reflectedLight.directDiffuse','rlDirect').replaceAll('reflectedLight.indirectDiffuse','rlIndirect'),{vars} as never);
 last=[...(vars.totalEmissiveRadiance as number[])];
 return [(vars.rlDirect as number[])[0]!,(vars.rlIndirect as number[])[0]!];};

test('wave 44 F4 night: the west parapet\'s moon light falls away between its lamps, whole at each lamp, nowhere else touched',()=>{
 const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at(s:number,t:number):Pt};deck:(p:Pt)=>number};
 const f=wb.frame,lamps=WAVERLEY_BRIDGE_LAMPS.at(f.length);
 assert.ok(lamps.length>=4,`${lamps.length} lamps a kerb`);
 const on=(s:number,dy=.6,t=0):number[]=>{const p=f.at(s,t);return [p[0],wb.deck(p)+dy,p[1]];};
 for(const s of lamps){const [d,i]=grade(on(s));assert.ok(d>.97&&i>.97,`whole at the lamp at s ${s}: ${d.toFixed(2)}`);}
 for(let k=1;k<lamps.length;k++){const s=(lamps[k-1]!+lamps[k]!)/2,[d,i]=grade(on(s));
  assert.ok(d<.7&&d>=WB_PARAPET_GRADE_W44.floor-1e-6&&Math.abs(d-i)<1e-9,`dimmed between lamps, s ${s}: ${d.toFixed(2)}`);}
 // the cornice too, but not the girder plates under it, the deck's far side, or anything off the bridge
 assert.ok(grade(on(lamps[0]!+12,-.5))[0]<.7,'the cornice under the coping');
 for(const p of [on(lamps[0]!+12,-2),on(lamps[0]!+12,.6,1),on(lamps[0]!+12,.6,.5),[0,10,0]])assert.equal(grade(p)[0],1,`untouched at ${p.map(v=>v.toFixed(1))}`);
});

test('wave 44: the day programs carry none of the night grade',()=>{
 glow.setLevel(0);
 assert.ok(!source('waverley-frontage-structure').includes('waverley-wb-grade-w44'),'the frontage paint by day');
});

test('wave 44 F4 night: the ramp lanterns\' iron frame wide enough to read at 29 m, round a dimmer pane',()=>{
 glow.setLevel(1);
 const src=source('waverley-ramp-lanterns'),a=src.indexOf('// w43-lantern-begin'),b=src.indexOf('// w44-lantern-begin'),e=src.indexOf('// w44-lantern-end');
 assert.ok(a>=0&&b>a&&e>b,'after wave 43\'s frame, after dark');
 const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const at=(p:number[])=>{const vars={uW43Level:1,uStationLampLevel:1,cameraPosition:p,vViewPosition:[0,0,0],viewMatrix:I,diffuseColor:[.9,.9,.9,1],totalEmissiveRadiance:[1.5,.38,.06]} as Record<string,unknown>;
  new Glsl('').run(src.slice(src.indexOf('\n',a),e).replace(/^\s*#.*$/gm,''),{vars} as never);return vars;};
 assert.equal(LANTERN_W44.frame[0]<=.4&&LANTERN_W44.frame[1]<=.5,true,'the frame from under half the half width');
 for(const [c,h] of W43_LANTERNS.boxes){
  const core=at([c[0]!+h[0]!,c[1]!,c[2]!]),w43=1.5*W43_LANTERNS.glow[0]!;
  assert.ok(Math.abs((core.totalEmissiveRadiance as number[])[0]!-w43*LANTERN_W44.glow)<1e-6,'the pane a step under wave 43\'s');
  // at 0.5 of the half width across the face and of the height: iron, unlit (wave 43 left both lit)
  for(const p of [[c[0]!+h[0]!,c[1]!,c[2]!+.5*h[2]!],[c[0]!+h[0]!,c[1]!+.5*h[1]!,c[2]!]]){const v=at(p);
   assert.deepEqual(v.totalEmissiveRadiance,[0,0,0],`dark at ${p.map(x=>x.toFixed(2))}`);assert.ok((v.diffuseColor as number[])[0]!<.15,'iron');}}
 const far=at([0,0,0]);assert.deepEqual(far.totalEmissiveRadiance,[1.5,.38,.06],'nothing else');
});

test('wave 44 pass 2 F4 night: each west-kerb lamp adds a warm tight core to its parapet pool, graded off softly, nothing between',()=>{
 const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at(s:number,t:number):Pt};deck:(p:Pt)=>number};
 const f=wb.frame,lamps=WAVERLEY_BRIDGE_LAMPS.at(f.length),lamp=(s:number)=>f.at(s,WAVERLEY_BRIDGE_LAMPS.sides[0]!);
 // a point on the parapet's face level with a lamp, `d` m along the bridge from it
 const at=(s:number,d:number)=>{const q=lamp(s),u=[(f.at(f.length,0)[0]-f.at(0,0)[0])/f.length,(f.at(f.length,0)[1]-f.at(0,0)[1])/f.length],e=f.at(s,0),
  p:Pt=[e[0]+(q[0]-e[0])*.0+u[0]!*d,e[1]+u[1]!*d];grade([p[0],wb.deck(p)+.6,p[1]]);return [...last];};
 for(const s of lamps){const c=at(s,0),l=(v:number[])=>.2126*v[0]!+.7152*v[1]!+.0722*v[2]!;
  assert.ok(l(c)>.04&&c[1]!/c[0]!<.6&&c[2]!<c[1]!,`a warm core at s ${s}: ${c.map(v=>v.toFixed(3))}`);
  assert.ok(l(at(s,1.5))<.75*l(c)&&l(at(s,1.5))>.25*l(c),'graded, not a hard disc');
  assert.ok(l(at(s,4.5))<.02*l(c),'gone in a few metres');
  assert.ok(Math.max(...c)<=WB_PARAPET_CORE_W44.gain*.8+1e-6,'never more than its gain over the stone');}
 grade([0,10,0]);assert.deepEqual(last,[0,0,0],'nothing off the bridge');
});
