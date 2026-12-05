// Wave 27 frontage (F1, F3, F6; both frontage baselines 1abe832f, R-wv2-a2, R-wv2-b, R-wv1-a): the street fronts a mottled grey-brown in
// shade and the Mound faces' soot mottled, scrolled gable heads and heavier street dormer pediments, a fourth shouldered Mound head, the
// pier caps' lip, the far east-facing slate darker under the stacks, and at night the lead graded up each dome and the stack shafts dark.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_BOW_SLATE,BALMORAL_COLOURS,BALMORAL_NIGHT_27,BALMORAL_W26_ROOF,DORMER_PEDIMENT_W27} from '../src/waverley-frontage-balmoral.ts';
import {NORTH_PIER,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_SLATE_27,BALMORAL_W27,balmoralStone27,frontageSlate27} from '../src/waverley-frontage-tone.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
const stone=rgb(BALMORAL_COLOURS.stone),lead=rgb(BALMORAL_COLOURS.lead),slate=rgb(BALMORAL_COLOURS.slate);
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const shaderOf=(name:string,level=0)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const m=scene().group.getObjectByName(name) as THREE.Mesh;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};
const paint=()=>{const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry;
 return {p:g.getAttribute('position'),c:g.getAttribute('color'),n:g.getAttribute('normal')};};
const isC=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,hex:number)=>{const k=rgb(hex);return Math.abs(c.getX(i)-k[0]!)<1e-3&&Math.abs(c.getY(i)-k[1]!)<1e-3&&Math.abs(c.getZ(i)-k[2]!)<1e-3;};

const P=10;
const stone27=(col:readonly number[],n:number[],at:[number,number,number],sky=.7,fw=.002)=>{DERIVATIVES.width=fw;
 const vars:Record<string,Value>={diffuseColor:[...col,1],vNormal:n,viewMatrix:I4(),cameraPosition:[at[0],P+at[1],at[2]],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
 try{glsl.run(block(balmoralStone27('1.0',P),'balmoral-stone-27').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};

test('wave 27 F6: by day the street fronts a grey-brown, darker, no longer a saturated brown; the night kept',()=>{
 // main 1abe832f: the east end's wall pixels MEASURED (97,76,61), b/r 0.63, saturation 0.37; R-wv2-a2 near-neutral grey-brown
 const warm=[stone[0]!*1.1,stone[1]!*.97,stone[2]!*.84];// the stone after wave 26's warm, as on the street fronts
 const cs=Array.from({length:40},(_,i)=>stone27(warm,[0,0,-1],[i*.73,4+i*.41,0]));
 const mean=[0,1,2].map(k=>cs.reduce((s,c)=>s+c[k]!,0)/cs.length);
 assert.ok(mean[2]!/mean[0]!>.6&&mean[2]!/mean[0]!<.8,`grey-brown, b/r ${(mean[2]!/mean[0]!).toFixed(3)} (linear; main's 0.46, about 0.63 in sRGB)`);
 assert.ok(sat(mean)<.6*sat(warm),`less saturated: ${sat(mean).toFixed(3)} against ${sat(warm).toFixed(3)}`);
 assert.ok(mean[0]!>=mean[1]!&&mean[1]!>=mean[2]!,'still brown, not grey-blue');
 assert.ok(luma(mean)<luma(warm)&&luma(mean)>.8*luma(warm),'a little darker');
 assert.deepEqual(stone27(warm,[0,0,-1],[3,4,0],.05),warm,'the night kept');
});

test('wave 27 F6: the stone mottled in patches a metre or more across, faded out where a patch falls under a few pixels',()=>{
 const M=BALMORAL_W27.mottle,row=(n:number[],h:number,fw=.002)=>Array.from({length:60},(_,i)=>luma(stone27(stone,n,[i*.25,h,0],.7,fw)));
 const spread=(a:number[])=>Math.max(...a)/Math.min(...a);
 // main 1abe832f: the Mound's upper storeys one smooth grade (x 40-520 y 230-300); the attic darker on the whole
 const upper=row([-1,0,0],M.from[1]+2),attic=row([-1,0,0],30),low=row([-1,0,0],2);
 assert.ok(spread(upper)>1.2,`the Mound's upper storeys mottled (max/min ${spread(upper).toFixed(2)})`);
 assert.ok(spread(attic)>spread(upper),'the attic more');
 assert.ok(attic.reduce((s,v)=>s+v,0)/attic.length<luma(stone)*M.lift,'the attic darker on the whole');
 assert.ok(spread(low)<1.0001,'the Mound\'s ground floor kept');
 // a patch is never a pixel: neighbouring samples a few centimetres apart differ by little
 for(let i=1;i<upper.length;i++)assert.ok(Math.abs(upper[i]!/upper[i-1]!-1)<.12,'smooth within a patch');
 // far (a fine cell under 3 px: fwidth over a third of a cell) the pattern is gone
 const far=row([-1,0,0],M.from[1]+2,M.fine[0]/2);assert.ok(spread(far)<1.0001,'no speckle at distance');
 const st=row([0,0,-1],5);assert.ok(spread(st)>1.15,'the street fronts mottled too');
});

test('wave 27: the day rules in the day programs only, the night rule in the night program only',()=>{
 const day=shaderOf('waverley-frontage-structure'),night=shaderOf('waverley-frontage-structure',.5);
 for(const tag of ['balmoral-stone-27','frontage-slate-27']){assert.ok(day.includes(`// ${tag}-begin`),tag);assert.ok(!night.includes(`// ${tag}-begin`),`${tag} not at night`);}
 for(const name of ['waverley-balmoral-facade','waverley-balmoral-tower'])
  assert.ok(shaderOf(name).includes('// balmoral-stone-27-begin')&&!shaderOf(name,.5).includes('balmoral-stone-27'),`${name}: by day only`);
 assert.ok(!day.includes('balmoral-night-27'),'no night rule by day');
});

test('wave 27 night: the lead outside the crown graded up each dome, warm at the foot; the unlit stack shafts darker than the sky',()=>{
 const b=scene();const undo=lightWaverleyNight(b.group,.60),glow=createWaverleyGlow(b.group);glow.setLevel(1);
 try{
  const code=block(shaderOf('waverley-frontage-structure'),'balmoral-night-27');
  const run=(col:readonly number[],ps:[number,number],h:number,e:number[],uv:[number,number]=[.3,.4],crown=0)=>{const vars:Record<string,Value>={trimZone:1,trimHeight:h,crown,vColor:[...col],diffuseColor:[...col,1],
   vPaintStone:ps,vBalmoralTrimUv:uv,uStationLampLevel:1,totalEmissiveRadiance:e};glsl.run(code,{vars});return {e:vars.totalEmissiveRadiance as number[],d:(vars.diffuseColor as number[]).slice(0,3)};};
  // main 1abe832f: the North Bridge onion one flat tone, MEASURED (67,75,95) from y 275 to 315 of wv-balmoral-east-end
  const L=BALMORAL_NIGHT_27.lead,floor=[.027,.032,.048];
  const foot=run(lead,[0,0],L.onion[0],floor).e,tip=run(lead,[0,0],L.onion[1],floor).e,mid=run(lead,[0,0],(L.onion[0]+L.onion[1])/2,floor).e;
  assert.ok(luma(foot)>luma(mid)&&luma(mid)>luma(tip),'graded top to bottom');
  assert.ok(foot[0]!>foot[2]!&&tip[2]!>tip[0]!,'warm at the foot, cool at the tip');
  assert.ok(mid[1]!>=mid[0]!,'no mauve mid-band (score p1: the foot read pale warm stone)');
  const dome=run(lead,[0,0],L.dome[0],floor).e,domeTip=run(lead,[0,0],L.dome[1],floor).e;assert.ok(luma(dome)>luma(domeTip),'the west dome graded too');
  assert.deepEqual(run(lead,[0,0],L.onion[0],floor,[.3,.4],1).e,floor,'the crown\'s lead kept');
  assert.deepEqual(run(stone,[-1,0],30,floor).e,floor,'the stone kept');
  // main 1abe832f: from wv-waverley-bridge-east the stacks pale cut-outs, MEASURED median luma 45 against the sky's 15
  const st=run(stone,[-1,0],34,[0,0,0]).d;assert.ok(Math.abs(luma(st)/luma(stone)-BALMORAL_NIGHT_27.stackDark)<1e-6,'the stack shafts take a small share of the moon and sky');
  assert.deepEqual(run(stone,[-1,0],34,[0,0,0],[0,0]).d,stone,'a gable (no roofline UV) kept');
  assert.deepEqual(run(stone,[-1,1],34,[0,0,0]).d,stone,'the stacks the tower-foot flood lights kept');
  assert.deepEqual(run(stone,[-1,0],30,[0,0,0]).d,stone,'under the mansard\'s foot kept');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

test('wave 27: by day the far east-facing slate darker, the near and the other faces kept',()=>{
 const run=(n:number[],dist:number,col=slate,sky=.7)=>{const vars:Record<string,Value>={diffuseColor:[...col,1],vColor:[...col],vNormal:n,viewMatrix:I4(),vViewPosition:[0,0,dist],sky:[sky,sky,sky]};
  glsl.run(block(frontageSlate27([slate,rgb(BALMORAL_BOW_SLATE.colour)]),'frontage-slate-27').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const S=BALMORAL_SLATE_27,e=[.92,.31,-.25];
 assert.ok(Math.abs(luma(run(e,340))/luma(slate)-S.dark)<1e-6,'the panorama\'s slate under the stacks darker');
 assert.deepEqual(run(e,120),slate,'near (the east end\'s views) kept');
 assert.deepEqual(run([-.92,.31,0],340),slate,'west-facing kept');
 assert.deepEqual(run(e,340,stone),stone,'stone kept');
 assert.deepEqual(run(e,340,slate,.05),slate,'the night kept');
});

test('wave 27 F3: each pier cap a corona over a darker lip set back, then the bed mould, inside the pinned crown',()=>{
 const {p,c}=paint(),nb=scene().group.getObjectByName('waverley-frontage')!.userData.frontage.northBridge;
 assert.ok(NORTH_PIER.lipReach<NORTH_PIER.capReach-.05,'the lip set back under the corona');
 assert.ok(luma(rgb(NORTH_PIER.lipColour))<luma(rgb(NORTH_PIER.capStone)),'the lip in shade');
 for(const [k,pier] of (nb.piers as {vertices:readonly [number,number];caps:{deck:number;crown:number}[]}[]).entries()){
  let lips=0;for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(isC(c,i,NORTH_PIER.lipColour))lips++;
  assert.ok(lips>=8*pier.caps.length,`pier ${k}: ${lips} lip vertices`);
  for(const cp of pier.caps){const ys:number[]=[];for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(isC(c,i,NORTH_PIER.lipColour))ys.push(p.getY(i));
   const top=cp.crown-NORTH_PIER.blocking-NORTH_PIER.cornice;assert.ok(ys.some(y=>Math.abs(y-(top+NORTH_PIER.lip))<1e-4),`pier ${k}: the lip under the corona`);}
 }
});

test('wave 27 F1: the stepped street and Mound gables carry scroll volutes at their shoulders; street dormers a heavier pediment and finial',()=>{
 const {p,c,n}=paint(),fr=scene().group.getObjectByName('waverley-frontage')!.userData.frontage,P0=fr.P as number;
 // a volute's lowest turn's underside: one dressing-shade face turned 60 degrees down (normal.y -0.87), four vertices a volute (pass 2: a curl, was a disc with two);
 // the Mound's west face stands west of x 30, the street fronts east of it
 let street=0,mound=0;
 for(let i=0;i<p.count;i++){if(!isC(c,i,BALMORAL_COLOURS.headShade)||p.getY(i)<P0+26||Math.abs(n.getY(i)+Math.sqrt(3)/2)>.02)continue;if(p.getX(i)<30)mound++;else street++;}
 street/=4;mound/=4;
 assert.ok(street>=16,`${street} volutes on the street fronts`);
 assert.ok(mound>=4,`${mound} volutes on the Mound's bay heads`);
 // main 1abe832f: the Mound's middle bay head a smooth bell (x 290-430 y 125-160): its scrolls now carry volutes (counted above);
 // the three heads stay different (wave 26)
 assert.equal(new Set(BALMORAL_W26_ROOF.canted.map(h=>h.join())).size,3,'three different heads');
 const [hw,rise]=DORMER_PEDIMENT_W27.head;assert.ok(hw>1.45&&rise>.95,'a heavier pediment than main\'s 1.45 by 0.95 m');
 assert.ok(DORMER_PEDIMENT_W27.finial[1]>=.5,'a finial that reads at the east end\'s 9 px/m');
});
