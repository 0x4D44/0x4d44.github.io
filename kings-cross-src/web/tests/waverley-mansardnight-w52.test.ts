// Wave 52 mansardnight (F1/F6 night): the Balmoral's mansard slate dark with a faint cool brow, off the sky and plane from plane; the
// stacks grounded, dark where they meet the slate; night only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {MANSARD_NIGHT_52 as N,mansardNight52,STACK_POT_52} from '../src/waverley-mansardnight-w52.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {Glsl,type Value} from './glsl.ts';

/** the geometric normal the screen derivatives give (the harness has no dFdx or cross): along x by `dy` */
const cross=(a:readonly number[],b:readonly number[])=>[a[1]!*b[2]!-a[2]!*b[1]!,a[2]!*b[0]!-a[0]!*b[2]!,a[0]!*b[1]!-a[1]!*b[0]!];
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const srgb=(v:number)=>255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055);
const slate=rgb(BALMORAL_COLOURS.slate),stone=rgb(BALMORAL_COLOURS.stone);
const cornice=rgb(BALMORAL_COLOURS.cornice),pot=rgb(STACK_POT_52);
const code=mansardNight52({colours:{slate,stone,cornice,pot},cornice:BALMORAL_LEVELS.cornice,mansard:BALMORAL_LEVELS.mansard}).split('// mansard-night-52-begin')[1]!.split('// mansard-night-52-end')[0]!;
/** the block on one fragment: lit as diffuse `d` and emission `e` (linear); returns the outgoing colour */
const run=(h:number,col:readonly number[],x:{dy?:readonly number[];w?:readonly number[];n?:readonly number[];d?:readonly number[];e?:readonly number[];level?:number;stone?:number;uv?:readonly number[];zone?:number}={})=>{
 const vars:Record<string,Value>={rD:[...x.d??[.009,.010,.016]],rI:[0,0,0],totalEmissiveRadiance:[...x.e??[0,0,0]],uStationLampLevel:x.level??1,trimZone:x.zone??1,trimHeight:h,
  vColor:[...col],vPaintStone:[0,x.stone??0],vBalmoralTrimUv:[...x.uv??[.5,.5]],vStationLampNormal:[...x.n??[-.3,.45,-.84]],vStationLampWorld:[...x.w??[55,h,-126]],qCr:cross([1,0,0],x.dy??[0,1,1])};
 new Glsl('').run(code.replaceAll('cross(dFdx(vStationLampWorld),dFdy(vStationLampWorld))','qCr').replaceAll('reflectedLight.directDiffuse','rD').replaceAll('reflectedLight.indirectDiffuse','rI'),{vars});
 return [0,1,2].map(i=>(vars.rD as number[])[i]!+(vars.rI as number[])[i]!+(vars.totalEmissiveRadiance as number[])[i]!);};
// MEASURED on 18d8ca11 night, wv-balmoral-east-end: the sky (7,13,25) sRGB; the slate a flat (24,27,39) on every plane
const sky=[7,13,25],skyL=.2126*7+.7152*13+.0722*25;

test('wave 52 night: the slate a dark foot under the sky, a faint cool brow over it, graded up each stage, no lavender wash',()=>{
 const [m,u]=N.stages;
 const foot=run(m[0],slate),brow=run(m[1]-.05,slate),upFoot=run(u[0]+.05,slate),upBrow=run(u[1],slate);
 const L=(c:number[])=>.2126*srgb(c[0]!)+.7152*srgb(c[1]!)+.0722*srgb(c[2]!);
 // pass 4 (the p2 HOLD: a foot under the sky read as a black crease): the foot about 15-18 luma, over the sky, a little warm from the flood
 assert.ok(L(foot)>skyL&&L(foot)>=15&&L(foot)<=19,`the foot over the sky, 15-18 luma (${L(foot).toFixed(1)} vs ${skyL.toFixed(1)})`);
 assert.ok(Math.abs(L(upFoot)-L(brow))<=10,`the upper stage's foot meets the lower's brow within 10 luma (${L(upFoot).toFixed(1)} / ${L(brow).toFixed(1)})`);
 assert.ok(L(upBrow)>skyL+8,`the upper brow over the sky (${L(upBrow).toFixed(1)})`);
 assert.ok(luma(brow)>1.8*luma(foot)&&luma(upBrow)>luma(upFoot),'graded up each stage');
 assert.ok(Math.max(...foot.map(srgb))<25,'the foot still a dark roof');
 for(const c of [brow,upBrow]){const s=c.map(srgb);
  assert.ok(s[2]!-s[0]!<12,`a slate grey-blue, not the old lavender (${s.map(v=>v.toFixed(0))})`);
  assert.ok(s[2]!>=s[0]!,'cool');
  assert.ok(Math.max(...s)<50,'still a dark roof');}
 // pass 3: the coordinator's ask, a brow of about 35-44 luma where the slate's upper edge meets the sky
 assert.ok(L(upBrow)>=35&&L(upBrow)<=44&&L(brow)>=35,`the brow 35-44 luma (${L(brow).toFixed(1)}, ${L(upBrow).toFixed(1)})`);
 // the old flat wash (24,27,39) on every plane: now planes facing other ways part
 const away=run(u[1],slate,{n:[.3,.45,.84]});
 assert.ok(luma(upBrow)>1.4*luma(away),`a plane facing the key over one facing away (${(luma(upBrow)/luma(away)).toFixed(2)})`);
 assert.ok(sky[2]!>0);
});

test('wave 52 night: the stacks dark where they meet the slate and whole up the shaft; lit stacks too; never the tower or the gables',()=>{
 const lit=[.05,.04,.03],m=BALMORAL_LEVELS.mansard;
 const at=(h:number,x={})=>run(h,stone,{d:lit,...x});
 const lo=at(m+N.stack.from),hi=at(m+N.stack.to);// pass 3: the top of the lit band (over it the stack falls off again)
 assert.ok(luma(lo)<.5*luma(hi),`dark at the foot (${(luma(lo)/luma(hi)).toFixed(2)})`);
 assert.deepEqual(hi.map(v=>+v.toFixed(6)),lit,'whole up the shaft');
 assert.ok(luma(at(m+N.stack.from,{stone:1}))<.5*luma(hi),'a stack lit by the tower too');
 for(const [what,r] of [['the tower\'s stone',at(m+.3,{stone:2})],['a gable (no UV)',at(m+.3,{uv:[0,0]})],['under the attic',at(m-2,{})]] as const)
  assert.deepEqual(r.map(v=>+v.toFixed(6)),lit,what);
});

test('wave 52: nothing by day, off the hotel, or on other colours',()=>{
 const d=[.02,.02,.03];
 for(const [what,r] of [['by day',run(33,slate,{d,level:0})],['off the hotel',run(33,slate,{d,zone:0})],['under the cornice',run(24,slate,{d})],['lead',run(33,rgb(BALMORAL_COLOURS.lead),{d})]] as const)
  assert.deepEqual(r.map(v=>+v.toFixed(6)),d,what);
});

test('wave 52: in the night paint program only, after wave 38, never a day program',()=>{
 const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
 const m=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).material as THREE.Material;
 const prog=()=>{const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 assert.ok(!prog().includes('mansard-night-52'),'not by day');
 const undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{const t=prog();
  assert.equal(t.split('mansard-night-52-begin').length,2,'once in the night paint program');
  assert.ok(t.indexOf('mansard-night-52-begin')>t.indexOf('balmoral-night-38-end'),'after wave 38');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

test('wave 52 pass 3: the stack tops, copes and pots dim over the lit band, so the light sits low; not the gables or the tower',()=>{
 const lit=[.05,.04,.03],m=BALMORAL_LEVELS.mansard;
 const band=run(m+N.stack.to,stone,{d:lit}),top=run(m+N.stack.cap,stone,{d:lit});
 assert.ok(luma(top)<.5*luma(band),`the stack's top under its lit band (${(luma(top)/luma(band)).toFixed(2)})`);
 for(const [what,c] of [['a cope',cornice],['a pot',pot]] as const){
  const r=run(m+N.stack.cap,c,{d:lit});
  assert.ok(luma(r)<.5*luma(lit),`${what} dark (${(luma(r)/luma(lit)).toFixed(2)})`);}
 for(const [what,r] of [['a gable coping (no UV)',run(m+5,cornice,{d:lit,uv:[0,0]})],['the cornice under the band',run(m+1,cornice,{d:lit})],['the tower\'s',run(m+5,cornice,{d:lit,stone:2})]] as const)
  assert.deepEqual(r.map(v=>+v.toFixed(6)),lit,what);
});

test('wave 52 pass 3: the flat slate deck not one value, graded along the key, over the sky',()=>{
 // a flat face whose stored normal is tipped like a slope's (as the deck's): the geometric normal decides
 const at=(w:number[])=>run(32.05,slate,{n:[-.3,.45,-.84],dy:[0,0,1],w});
 const a=at([55-.34*20,34,-126-.94*20]),b=at([55+.34*20,34,-126+.94*20]);
 assert.ok(luma(a)>1.4*luma(b),`graded (${(luma(a)/luma(b)).toFixed(2)})`);
 const L=(c:number[])=>.2126*srgb(c[0]!)+.7152*srgb(c[1]!)+.0722*srgb(c[2]!);
 assert.ok(L(b)>skyL,`over the sky's value (${L(b).toFixed(1)})`);
});
