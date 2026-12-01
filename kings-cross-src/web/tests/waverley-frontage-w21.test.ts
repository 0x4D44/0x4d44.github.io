// Wave 21 frontage colour and material (F6, F3, F4; both frontage baselines 8987e54d): the Balmoral's day stone by face (the Mound's
// faces lighter and grey-pink, the street fronts warmer up the wall), North Bridge's piers in larger, darker ashlar and Waverley Bridge's
// abutment in larger blond stone.
import assert from 'node:assert/strict';
import test, {after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_W21_TONE,balmoralTone21} from '../src/waverley-frontage-tone.ts';
import {NORTH_PIER,WAVERLEY_ABUTMENT_DAY,WAVERLEY_BRIDGE_ABUTMENT,WAVERLEY_BRIDGE_END,WAVERLEY_REAR_COLUMN_NIGHT,abutmentDayLift} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const lin=(s:number)=>s<=.04045?s/12.92:((s+.055)/1.055)**2.4,srgb=(c:number)=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;
const hsl=(c:readonly number[])=>{const s=c.map(srgb),hi=Math.max(...s),lo=Math.min(...s),d=hi-lo,l=(hi+lo)/2;
 const h=d===0?0:hi===s[0]?60*(((s[1]!-s[2]!)/d+6)%6):hi===s[1]?60*((s[2]!-s[0]!)/d+2):60*((s[0]!-s[1]!)/d+4);return {h,l,s:d===0?0:d/(1-Math.abs(2*l-1))};};
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b;};
const run=(stone:readonly number[],normal:number[],y:number,skyLuma:number,P=10)=>{
 const code=block(balmoralTone21('1.0',P),'balmoral-tone-21').replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
 const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:normal,viewMatrix:I,cameraPosition:[0,y,0],vViewPosition:[0,0,0],sky:[skyLuma,skyLuma,skyLuma]};
 glsl.run(code,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
const S=(r:number,g:number,b:number)=>[r,g,b].map(v=>lin(v/255));

test('wave 21 F6: by day the Mound\'s west face and south return lighter and less honey, the south greyer-pink; the night untouched',()=>{
 // the Mound's wall stone on main, MEASURED median sRGB (149,135,110) west and (150,134,110) south (hue 36-38)
 const west0=S(149,135,110),south0=S(150,134,110),P=10;
 const west=run(west0,[-1,0,0],P+8,.7),south=run(south0,[0,0,1],P+8,.7);
 const [w0,w,s0,s]=[west0,west,south0,south].map(hsl);
 assert.ok(w.l-w0!.l>=.03&&w.l-w0!.l<=.08,`west lightness +${(w.l-w0!.l).toFixed(3)}`);
 assert.ok(s.l-s0!.l>=.05&&s.l-s0!.l<=.1,`south lightness +${(s.l-s0!.l).toFixed(3)}`);
 assert.ok(w.h<w0!.h&&s.h<s0!.h&&s.h>=24&&s.h<=34,`hue toward grey-pink (west ${w.h.toFixed(0)}, south ${s.h.toFixed(0)})`);
 const hsv=(c:readonly number[])=>{const x=c.map(srgb);return (Math.max(...x)-Math.min(...x))/Math.max(...x);};
 assert.ok(hsv(south)<hsv(south0),'the south greyer');
 // pass 2: the attic's grey paint stone (MEASURED (112,108,103) at Mound x 200-260 y 150-185) stays warm, not lavender (pass 1: hue 352)
 for(const n of [[-1,0,0],[0,0,1],[0,0,-1]]){const g=hsl(run(S(112,108,103),n,P+20,.7));assert.ok(g.h>=10&&g.h<=40,`grey stone hue ${g.h.toFixed(0)}`);}
 assert.deepEqual(run(west0,[-1,0,0],P+8,.05),west0,'after dark the stone keeps its tone');
 assert.deepEqual(run(west0,[-1,0,0],P-3,.7),west0,'the steps\' walls under the street keep theirs');
});

test('wave 21 F6: by day the street fronts lighter, warmer up the wall, short of terracotta',()=>{
 // the east end's upper wall on main, MEASURED (58,51,42) hue 34; wave 16's terracotta read hue 26 at saturation 0.53 (HSV)
 const up0=S(58,51,42),P=10,up=run(up0,[0,0,-1],P+20,.7),low=run(up0,[1,0,0],P+2,.7);
 const [h0,h,l]=[up0,up,low].map(hsl);
 assert.ok(h.l>h0!.l+.02&&h.l<h0!.l+.08,`upper lightness ${h0!.l.toFixed(3)} -> ${h.l.toFixed(3)}`);
 assert.ok(h.h>=20&&h.h<=30,`upper hue ${h.h.toFixed(0)}: redder than the taupe's 34, not orange`);
 const su=up.map(srgb);assert.ok((Math.max(...su)-Math.min(...su))/Math.max(...su)<.3,'saturation (HSV) under 0.3');
 // the ground floor on main, MEASURED (57,46,36), wave 20's warmth: lifted, its orange tamed
 const low0=S(57,46,36),lw=hsl(run(low0,[1,0,0],P+2,.7)),lw0=hsl(low0);
 assert.ok(lw.l>lw0.l&&Math.abs(lw.h-lw0.h)<6,'the ground floor lifted near its own hue');
 void low;
 const T=BALMORAL_W21_TONE.street;assert.ok(T.high.k>T.low.k&&T.high.lift>T.low.lift,'lighter and redder up the wall');
});

let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
test('wave 21 F6: the rule is one block in the facade, paint and tower day programs, and in none of their night programs',()=>{
 built=buildWaverleyScene({lighting:false});
 const get=(n:string)=>built!.group.getObjectByName(n) as THREE.Mesh;
 const compile=(m:THREE.Material,level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
  const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  m.onBeforeCompile(sh as never,undefined as never);const key=m.customProgramCacheKey();WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return {text:sh.fragmentShader,key};};
 const rule=block(balmoralTone21('1.0',0),'balmoral-tone-21').split('\n').filter(l=>l.includes('tC'));
 for(const n of ['waverley-balmoral-facade','waverley-frontage-structure','waverley-balmoral-tower']){
  const m=get(n).material as THREE.Material,day=compile(m,0),night=compile(m,.5);
  assert.ok(rule.length>=3&&rule.every(l=>block(day.text,'balmoral-tone-21').includes(l)),`${n}: the day program takes the rule`);
  assert.ok(!night.text.includes('balmoral-tone-21'),`${n}: the night program does not`);
  assert.notEqual(day.key,night.key,`${n}: day and night compile apart`);
 }
});

test('wave 21 F3/F4: the piers coursed at the rustication\'s 0.64 m and darker; the abutment in larger courses, blond by day only',()=>{
 assert.equal(NORTH_PIER.fine,.64,'the paint\'s courses on the rustication\'s');
 const luma=(h:number)=>{const [r,g,b]=rgb(h);return .2126*r!+.7152*g!+.0722*b!;};
 const mean=(a:readonly number[])=>a.reduce((s,h)=>s+luma(h),0)/a.length;
 assert.ok(mean(NORTH_PIER.stone)<luma(0x6a655f)*.85,'darker than wave 15\'s courses');
 assert.ok(luma(NORTH_PIER.jointColour)<luma(0x4a4642),'the joints darker');
 const A=WAVERLEY_BRIDGE_ABUTMENT;assert.ok(A.course>=.7,'larger courses than wave 15\'s 0.35 m');
 // pass 3: the vertex colours (and so the night) stay wave 15's; the blond is the day program's lift
 assert.deepEqual([...A.stone,...A.underTones],[0x655d53,0x61594f,0x4d463d,0x524a41,0x4a433a],'wave 15\'s colours, so the night keeps BASE\'s look');
 const L=WAVERLEY_ABUTMENT_DAY.lift;assert.ok(L[0]!>=L[1]!&&Math.min(...L)>2,'a warm lift');
});

test('wave 21 pass 3 F4: the abutment, its rim and the end pier\'s courses take the day lift; the end pier\'s cap and the night do not',()=>{
 built??=buildWaverleyScene({lighting:false});
 const mesh=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,g=mesh.geometry,ST=g.getAttribute('paintStone'),COL=g.getAttribute('color');
 const is=(i:number,h:number)=>rgb(h).every((v,k)=>Math.abs(COL.getComponent(i,k)-v)<1e-4);
 const D=WAVERLEY_ABUTMENT_DAY,E=WAVERLEY_BRIDGE_END,A=WAVERLEY_BRIDGE_ABUTMENT;
 let flagged=0,capFlagged=0,coursed=0;
 for(let i=0;i<ST.count;i++){const x=ST.getX(i),y=ST.getY(i);
  if(x===0&&y===D.flag){flagged++;if(is(i,E.cap))capFlagged++;}
  if(Math.abs(x-A.course)<1e-6)coursed++;}
 assert.ok(flagged>=24,`${flagged} end pier and rim vertices flagged`);assert.equal(capFlagged,0,'not the pale cap');
 assert.ok(coursed>=100,`${coursed} abutment vertices coursed`);
 const compile=(level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
  const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return sh.fragmentShader;};
 assert.equal(block(compile(0),'waverley-abutment-day'),block(abutmentDayLift(),'waverley-abutment-day'),'in the day program');
 assert.ok(!compile(.5).includes('waverley-abutment-day'),'not in the night program');
});

test('wave 21 pass 3 F6: the tower\'s west and south faces lifted further than the body\'s, its street faces not',()=>{
 const P=10,c=S(89,84,77);
 const run=(n:number[],tower:string)=>{const code=block(balmoralTone21('1.0',P,tower),'balmoral-tone-21').replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
  const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:n,viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[0,P+30,0],vViewPosition:[0,0,0],sky:[.7,.7,.7]};
  glsl.run(code,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 // pass 4: lifted, and warmed (the tone5 score: the tower's Mound faces a cool grey beside the body)
 for(const n of [[-1,0,0],[0,0,1]]){const t=run(n,'1.0'),b=run(n,'0.0');assert.ok(t[0]!>1.35*b[0]!&&t[1]!>1.15*b[1]!,'the tower lifted toward the body');
  assert.ok(t[0]!/t[2]!>b[0]!/b[2]!,'and warmer');}
 assert.deepEqual(run([0,0,-1],'1.0'),run([0,0,-1],'0.0'),'the street fronts alike');
});
