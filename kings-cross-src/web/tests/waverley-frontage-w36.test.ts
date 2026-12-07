// Wave 36 frontage (F1, F6; both frontage baselines a0968d69; R-wv2-a2, R-wv2-b): the east end's course shadows calmer, the Mound's return
// one stone with its front, the North Bridge corner turret coursed, glazed and capped in dark lead (by day only), the west dome stone at night.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,NE_TURRET} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W24_CAST,BALMORAL_W24_RELIEF,BALMORAL_W29,BALMORAL_W30} from '../src/waverley-frontage-tone.ts';
import type {AtticEdge} from '../src/waverley-frontage-w35.ts';
import {BALMORAL_W36 as B,balmoralStone36} from '../src/waverley-frontage-w36.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const hotel=frontage.hotel as {attic:AtticEdge[];corners:{ne:number[]}},lead=rgb(BALMORAL_COLOURS.lead),pane=rgb(BALMORAL_COLOURS.pane),stone=rgb(BALMORAL_COLOURS.stone);
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const o={P,edges:hotel.attic,ne:hotel.corners.ne,cornice:BALMORAL_LEVELS.cornice,pane,lead};
const code=(kind:'paint'|'facade')=>balmoralStone36('1.0',kind,o).split('// balmoral-stone-36-begin')[1]!.split('// balmoral-stone-36-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
/** the block on one fragment at world `at`, normal n, vertex colour col (albedo `albedo`, default col), sky luma `sky` */
const run=(kind:'paint'|'facade',col:readonly number[],n:readonly number[],at:readonly number[],x:{albedo?:readonly number[];sky?:number;em?:readonly number[];fw?:number}={})=>{DERIVATIVES.width=x.fw??.002;
 const s=x.sky??.7,vars:Record<string,Value>={diffuseColor:[...x.albedo??col,1],totalEmissiveRadiance:[...x.em??[0,0,0]],vColor:[...col],vNormal:[...n],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[...at],vViewPosition:[0,0,0],sky:[s,s,s]};
 new Glsl('').run(code(kind),{vars});return [(vars.diffuseColor as number[]).slice(0,3),vars.totalEmissiveRadiance as number[]] as const;};
const on=(e:AtticEdge,s:number,y:number,off:number)=>[e.a[0]+e.along[0]*s+e.n[0]*off,P+y,e.a[1]+e.along[1]*s+e.n[1]*off];
const [WEST,SOUTH]=hotel.attic as [AtticEdge,AtticEdge];

test('wave 36 F1: the east end\'s course shadows calmer than wave 35\'s (R-wv2-a2: the darkest row 0.69 of the wall)',()=>{
 // wave 35's: soffits 0.18, cast shadows 0.7 deep, balcony and sill bands 0.5 and 0.55, pale courses 0.5, wave 30's bands 0.4
 assert.ok(BALMORAL_W24_RELIEF.soffit>=.6&&BALMORAL_W24_CAST.shade<=.3,'soffits and cast shadows');
 assert.ok(BALMORAL_W29.balcony.tone>=.6&&BALMORAL_W29.sill.tone>=.6&&BALMORAL_W29.courses.tone>=.8,'wave 29\'s bands and courses');
 assert.ok(BALMORAL_W30.bands.tone>=.55,'wave 30\'s bands');
 assert.equal(BALMORAL_W29.cornice.tone,.42,'the main cornice keeps its heavy shadow');
});

test('wave 36 F1/F6: the Mound\'s return down and greyer, its front warmer, so the corner is one stone; glass and sashes kept',()=>{
 const tan=[.3,.22,.13];
 for(const kind of ['paint','facade'] as const){
  const [s]=run(kind,stone,[0,0,1],on(SOUTH,SOUTH.len/2,14,.3),{albedo:tan}),[w]=run(kind,stone,[-1,0,0],on(WEST,WEST.len/2,14,.3),{albedo:tan});
  assert.ok(luma(s)<.92*luma(tan)&&s[2]!/s[0]!>tan[2]!/tan[0]!,`${kind}: the return down and greyer (${s.map(v=>v.toFixed(3))})`);
  assert.ok(w[0]!/w[2]!>tan[0]!/tan[2]!&&Math.abs(luma(w)/luma(tan)-1)<.06,`${kind}: the front warmer at its value`);
  // the return's ledges and bands part less: a pale ledge and a dark band drawn toward each other
  const at=(v:number)=>luma(run(kind,stone,[0,0,1],on(SOUTH,SOUTH.len/2,14,.3),{albedo:tan.map(c=>c*v)})[0]);
  assert.ok(at(1.6)/at(.5)<.8*1.6/.5,`${kind}: stripes calmer (${(at(1.6)/at(.5)).toFixed(2)})`);
  // the ledge's top and the soffit under it go with their front
  assert.ok(luma(run(kind,stone,[0,1,0],on(SOUTH,SOUTH.len/2,14,1),{albedo:tan})[0])<.92*luma(tan),`${kind}: the return's ledge`);
  // glass and a pale sash are not stone
  for(const c of [[.02,.02,.02],[.5,.46,.38]])assert.deepEqual(run(kind,stone,[0,0,1],on(SOUTH,SOUTH.len/2,14,.3),{albedo:c})[0],c,`${kind}: ${c} kept`);
  // far from the Mound fronts (the street fronts) and at night, nothing
  assert.deepEqual(run(kind,stone,[0,0,-1],on(SOUTH,SOUTH.len/2,14,-30),{albedo:tan})[0],tan,`${kind}: not inside the block`);
  assert.deepEqual(run(kind,stone,[0,0,1],on(SOUTH,SOUTH.len/2,14,.3),{albedo:tan,sky:.05})[0],tan,`${kind}: not at night`);
 }
 // the corner: each point to the nearer front, so a west point 2 m from the corner takes the west's tone, not the return's
 const [c]=run('paint',stone,[-1,0,0],on(WEST,WEST.len-2,14,.3),{albedo:tan});
 assert.ok(c[0]!/c[2]!>tan[0]!/tan[2]!,'the west front up to its corner');
});

test('wave 36 F1/F6: the North Bridge corner turret coursed, its lights glazed behind a sash and bars, its cap a neutral dark lead',()=>{
 const ne=hotel.corners.ne,face=(a:number,y:number,r=1.9*Math.cos(Math.PI/8)+.04,u=0)=>[ne[0]!+Math.cos(a)*r-Math.sin(a)*u,P+y,ne[1]!+Math.sin(a)*r+Math.cos(a)*u];
 // every outward face of the turret: the first face (angle 0) and its normal
 const n=[1,0,0];
 const [y0,y1,hw]=NE_TURRET.windows[0];
 const mid=(y0+y1)/2-.3;
 const glass=run('paint',pane,n,face(0,mid,undefined,hw*.55)),bar=run('paint',pane,n,face(0,mid,undefined,0));
 assert.ok(luma(glass[1])>.05,'sky in the glass');
 assert.ok(luma(bar[0])>.3&&luma(bar[1])<.01,'a pale centre bar');
 assert.ok(luma(run('paint',pane,n,face(0,y0+.02,undefined,hw*.55))[0])>.3,'a sash at the sill');
 // the cap: lead turned neutral, not blue
 const blue=[.1,.115,.148],[c,e]=run('paint',lead,[.7,.7,0],face(0,BALMORAL_LEVELS.cornice+4,1.5),{albedo:blue,em:blue.map(v=>v*.36)});
 assert.ok(c[2]!/c[0]!<1&&e[2]!/e[0]!<1&&Math.abs(luma(c)/luma(blue)-1)<.05,`neutral lead ${c.map(v=>v.toFixed(3))}`);
 // the shaft coursed near, plain far off; the tower's lead and a pane elsewhere kept
 const row=(fw:number)=>{const r=Array.from({length:40},(_,i)=>luma(run('paint',stone,n,face(0,20+i*.031),{albedo:[.3,.22,.13],fw})[0]));return Math.min(...r)/Math.max(...r);};
 assert.ok(row(.002)<.85,`courses near (${row(.002).toFixed(2)})`);
 assert.ok(row(.5)>.99,'none where a course falls under a few pixels');
 assert.deepEqual(run('paint',lead,[.7,.7,0],[ne[0]!+12,P+50,ne[1]!],{albedo:blue})[0],blue,'other lead kept');
 assert.deepEqual(run('paint',pane,n,[ne[0]!+12,P+21,ne[1]!],{albedo:pane})[0],pane,'other panes kept');
});

const programs=(name:string)=>{const m=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 return (level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  try{m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}};};

test('wave 36: the day shading in the day programs only; the west dome\'s night stone in the night program only',()=>{
 for(const name of ['waverley-frontage-structure','waverley-balmoral-facade']){const t=programs(name);assert.ok(t(0).includes('balmoral-stone-36-begin')&&!t(.5).includes('balmoral-stone-36'),name);}
 const t=programs('waverley-frontage-structure');
 assert.ok(!t(0).includes('balmoral-night-36'),'the west dome\'s night rule not in the day program');
});

test('wave 36 night: the west dome\'s lead the stone\'s warm grey at about its luma; the onion, the crown and the stone kept',()=>{
 const undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const text=programs('waverley-frontage-structure')(0);
  const code=text.split('// balmoral-night-36-begin')[1]!.split('// balmoral-night-36-end')[0]!.replace(/^\s*#.*$/gm,'');
  const cool=[.05,.055,.07];
  const run=(col:readonly number[],h:number,crown=0)=>{const vars:Record<string,Value>={trimZone:1,trimHeight:h,crown,vColor:[...col],diffuseColor:[...col,1],vPaintStone:[0,0],uStationLampLevel:1,totalEmissiveRadiance:[...cool]};
   new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
  const d=run(lead,35);
  assert.ok(d[0]!>1.5*d[2]!&&luma(d)<luma(cool)&&luma(d)>.7*luma(cool),`the dome warm (${d.map(v=>v.toFixed(3))})`);
  for(const r of [run(lead,30),run(lead,35,1),run(stone,35)])assert.deepEqual(r,cool,'the onion, the crown\'s lead and the stone kept');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});
