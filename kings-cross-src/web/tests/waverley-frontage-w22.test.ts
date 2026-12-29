// Wave 22 frontage (F1, F3, F6; both frontage baselines d2579a64, R-wv2-a2, R-wv2-b, R-wv1-a): the Balmoral's slate graded up the roof,
// its attic stone sooted with height, taller street-front stacks, graded facade stains and contact shadows, and North Bridge's piers a
// dark sooted grey under a heavier cap. Every shader term is in the day programs only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_W22,BALMORAL_W22_FACADE,balmoralFacade22,frontagePaint22} from '../src/waverley-frontage-tone.ts';
import {BALMORAL_BOW_SLATE,BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_W22_STACK} from '../src/waverley-frontage-balmoral.ts';
import {NORTH_BRIDGE,NORTH_PIER,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b;};
const P=10,BOX=[0,0,50,50] as const,slate=rgb(BALMORAL_COLOURS.slate),dressing=rgb(NORTH_PIER.dressing);
const paint=(colour:readonly number[],stone:[number,number],normal:number[],at:[number,number,number],sky:number)=>{
 const code=block(frontagePaint22(P,BOX,[slate,rgb(BALMORAL_BOW_SLATE.colour)],NORTH_PIER.fine,dressing),'frontage-22').replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
 const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const vars:Record<string,Value>={diffuseColor:[...colour,1],vColor:[...colour],vPaintStone:stone,vNormal:normal,viewMatrix:I,cameraPosition:at,vViewPosition:[0,0,0],sky:[sky,sky,sky]};
 glsl.run(code,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);

test('wave 22 F1: by day the hotel\'s slate is darker at the gutter than toward the ridge; other colours, the night and off the hotel unchanged',()=>{
 const S=BALMORAL_W22.slate,n=[.9,.42,0];
 const foot=paint(slate,[0,0],n,[20,P+S.from,20],.7),top=paint(slate,[0,0],n,[20,P+S.to,20],.7);
 assert.ok(luma(top)>1.8*luma(foot),`the pitch graded: foot ${luma(foot).toFixed(4)}, top ${luma(top).toFixed(4)}`);
 assert.ok(luma(foot)<luma(slate),'the gutter darker than the flat slate');
 assert.deepEqual(paint(slate,[0,0],n,[20,P+30,20],.05),slate,'the night keeps the slate');
 assert.deepEqual(paint(slate,[0,0],n,[80,P+30,20],.7),slate,'off the hotel\'s plan box the slate colour is not the hotel\'s');
 const lead=rgb(BALMORAL_COLOURS.lead);assert.deepEqual(paint(lead,[0,0],n,[20,P+30,20],.7),lead,'the lead (the crown, the dome) untouched');
});

test('wave 22 F6: by day the hotel\'s attic stone darker with height; walls under the cornice, the tower and the night unchanged',()=>{
 const A=BALMORAL_W22.attic,stone=rgb(BALMORAL_COLOURS.stone);
 const hi=paint(stone,[-1,0],[0,0,-1],[20,P+A.to,20],.7);
 assert.ok(Math.abs(luma(hi)/luma(stone)-A.dark)<1e-6,`the top of the attic at ${A.dark} of its tone`);
 const mid=paint(stone,[-1,0],[0,0,-1],[20,P+(A.from+A.to)/2,20],.7);
 assert.ok(luma(mid)<luma(stone)&&luma(mid)>luma(hi),'graded, not a step');
 assert.deepEqual(paint(stone,[-1,0],[0,0,-1],[20,P+20,20],.7),stone,'the walls under the cornice keep their tone');
 assert.deepEqual(paint(stone,[-1,2],[0,0,-1],[20,P+A.to,20],.7),stone,'the tower\'s stone keeps its tone');
 assert.deepEqual(paint(stone,[-1,0],[0,0,-1],[20,P+A.to,20],.05),stone,'after dark the attic keeps its tone');
});

test('wave 22 F3: by day North Bridge\'s pier shafts a darker, greyer stone, their course tops no paler than their faces; the night unchanged',()=>{
 for(const h of NORTH_PIER.stone){const c=rgb(h),face=paint(c,[NORTH_PIER.fine,0],[1,0,0],[200,12,20],.7),top=paint(c,[NORTH_PIER.fine,0],[0,1,0],[200,12,20],.7);
  assert.ok(luma(face)<.85*luma(c),`face darker (${luma(c).toFixed(4)} -> ${luma(face).toFixed(4)})`);
  assert.ok(sat(face)<.5*sat(c),`face greyer (saturation ${sat(c).toFixed(3)} -> ${sat(face).toFixed(3)})`);
  // the face may take a hashed soot streak (up to 0.18) the top's run along the wall does not, so the bound allows tops/0.82
  assert.ok(luma(top)<.75*luma(face),`a proud course's top darker than its face (${(luma(top)/luma(face)).toFixed(3)})`);
  assert.deepEqual(paint(c,[NORTH_PIER.fine,0],[1,0,0],[200,12,20],.05),c,'after dark the pier keeps its stone');}
 const d=paint(dressing,[0,0],[1,0,0],[200,12,20],.7);assert.ok(luma(d)<luma(dressing)*.85,'the dressed cap and courses sooted');
 // the Waverley Bridge abutment's coursing (another course height) is not the piers'
 const ab=rgb(0x655d53);assert.deepEqual(paint(ab,[.75,0],[1,0,0],[200,12,20],.7),ab,'the abutment not taken');
});

test('wave 22 F6/F1: the facade rule stains under the cornice and every band course and shades under paler dressings, by day',()=>{
 const text=block(balmoralFacade22(BALMORAL_LEVELS.below,BALMORAL_LEVELS.cornice),'balmoral-facade-22');
 const F=BALMORAL_W22_FACADE;
 assert.ok(F.stain.bands.every(b=>text.includes(b.toFixed(1))),'every band course stains');
 assert.equal((text.match(/texture2D\(map,vMapUv\+vec2/g)??[]).length,F.relief.reach.length,'a contact shadow sampled at each reach');
 assert.ok(text.includes('smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor'),'by full day only');
 assert.ok(!/float \w+ = [^;]*, \w+ =/.test(text),'one declaration per statement');
});

let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});

test('wave 22: the rules are in the paint and facade day programs and in none of their night programs',()=>{
 const get=(n:string)=>scene().group.getObjectByName(n) as THREE.Mesh;
 const compile=(m:THREE.Material,level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
  const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  m.onBeforeCompile(sh as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return sh.fragmentShader;};
 for(const [n,rule] of [['waverley-frontage-structure','frontage-22'],['waverley-balmoral-facade','balmoral-facade-22']] as const){
  const m=get(n).material as THREE.Material;
  assert.ok(compile(m,0).includes(`// ${rule}-begin`),`${n}: the day program takes ${rule}`);
  assert.ok(!compile(m,.5).includes(rule),`${n}: the night program does not`);
 }
});

test('wave 22 F1: the street fronts\' stacks stand tall, every can under the night roofline rule\'s P+39.4',()=>{
 const fr=scene().group.getObjectByName('waverley-frontage')!.userData.frontage,P0=fr.P as number;
 const pos=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry.getAttribute('position');
 const tops=(fr.hotel.stacks as [number,number][]).map(([a,b])=>{let t=-Infinity;for(let i=a;i<b;i++)t=Math.max(t,pos.getY(i));return t-P0;});
 // main d2579a64: 18 of 51 stack ranges topped P+38 (MEASURED); the street fronts' singles and pairs now rise to the ceiling
 // (26 MEASURED at wave 22 pass 3, out of the east end's, Waverley Bridge's and the Mound's columns to the tower and the west dome's)
 assert.ok(tops.filter(t=>t>=38).length>=24,`${tops.filter(t=>t>=38).length} stack ranges over P+38`);
 assert.ok(Math.max(...tops)<39.4,`the highest can at P+${Math.max(...tops).toFixed(2)}`);
 assert.ok(BALMORAL_W22_STACK.cope+1.05<39.4,'the ceiling under the roofline rule');
});

test('wave 22 F3: North Bridge\'s pier caps heavier, still near the parapet\'s height',()=>{
 assert.ok(NORTH_PIER.cornice>=.4&&NORTH_PIER.blocking>=.24,'a deep cornice and blocking');
 const proud=NORTH_PIER.shaft+NORTH_PIER.cornice+NORTH_PIER.blocking;assert.ok(proud>.5&&proud<.9,/* re-pinned W55 (the owner's ruling of 2026-12-29: the photo wins on North Bridge's pier tops: R-wv2-c2 and R-wv1-a stand them 0.55-0.72 m over the parapet): was 0.02-0.42 */`crown ${proud.toFixed(2)} m over the parapet`);
 void NORTH_BRIDGE;
});
