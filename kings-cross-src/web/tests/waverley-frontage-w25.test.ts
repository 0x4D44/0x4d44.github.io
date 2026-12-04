// Wave 25 frontage (F1, F6; both frontage baselines 023634bf, R-wv2-b, R-wv2-a, R-wv2-a2): by day the Balmoral's lead a pale grey, the
// Mound faces' gable heads the walls' stone, graded soot on the Mound walls, shadowed window reveals on the street fronts, finials that
// read; by night the crown's lead a cool grey under the flood and the shaft's mid string course no longer a lit stripe.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,GABLE_FINIALS_W25} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W25,BALMORAL_W25_FACADE,balmoralFacade25,frontagePaint25} from '../src/waverley-frontage-tone.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const P=10,lead=rgb(BALMORAL_COLOURS.lead),stone=rgb(BALMORAL_COLOURS.stone);
const paint=(colour:readonly number[],ps:[number,number],normal:number[],y:number,sky:number)=>{
 const code=block(frontagePaint25(P,lead),'frontage-25').replaceAll('hemisphereLights[0].skyColor','sky');
 const vars:Record<string,Value>={diffuseColor:[...colour,1],vColor:[...colour],vPaintStone:ps,vNormal:normal,viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  cameraPosition:[0,y,0],vViewPosition:[0,0,0],sky:[sky,sky,sky],totalEmissiveRadiance:[0,0,0]};
 glsl.run(code,{vars});return {c:(vars.diffuseColor as number[]).slice(0,3),e:vars.totalEmissiveRadiance as number[]};};

let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const shaderOf=(name:string,level=0)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const m=scene().group.getObjectByName(name) as THREE.Mesh;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};

test('wave 25 F6: by day the lead a lighter cool grey in shade, never over the stone in sun; other colours and the night untouched',()=>{
 const day=paint(lead,[0,0],[-1,.5,0],P+50,.7);
 // the lit result for an irradiance k (of white): diffuse times k plus the sheen
 const lit=(k:number)=>luma(day.c)*k+luma(day.e),shade=.25;
 // main 023634bf: the lead's own vertex colour, linear luma 0.149, MEASURED (48,53,61) on the Mound's shaded dome
 assert.ok(lit(shade)>1.4*luma(lead)*shade,`the shaded lead lighter (${(luma(lead)*shade).toFixed(3)} -> ${lit(shade).toFixed(3)})`);
 // pass 4 (the w25 lead p1 HOLD score: the lead brighter than its stone and the sky): in full sun still under the stone in full sun
 assert.ok(lit(1)<.6*luma(stone),`the sunlit lead ${lit(1).toFixed(3)} under the stone ${luma(stone).toFixed(3)}`);
 assert.ok(day.c[2]!>=day.c[0]!,'a cool lead grey, not stone');
 assert.ok(luma(day.e)>0,'a sky sheen');
 const night=paint(lead,[0,0],[-1,.5,0],P+50,.05);
 assert.deepEqual(night.c,lead,'the night keeps the lead');assert.deepEqual(night.e,[0,0,0]);
 assert.deepEqual(paint(rgb(BALMORAL_COLOURS.slate),[0,0],[-1,.5,0],P+30,.7).c,rgb(BALMORAL_COLOURS.slate),'the slate untouched');
});

test('wave 25 F6: by day the Mound faces\' attic stone lifted to the walls; under the cornice, the street fronts, the tower and the night untouched',()=>{
 const G=BALMORAL_W25.gable;
 for(const n of [[-1,0,0],[0,0,1]]){const up=paint(stone,[-1,0],n,P+G.from+3,.7).c;
  assert.ok(luma(up)>1.4*luma(stone),`the gable head lifted on ${n} (${(luma(up)/luma(stone)).toFixed(2)})`);}
 assert.deepEqual(paint(stone,[-1,0],[-1,0,0],P+20,.7).c,stone,'the walls\' paint under the cornice kept');
 assert.deepEqual(paint(stone,[-1,0],[0,0,-1],P+G.from+3,.7).c,stone,'the street fronts kept');
 assert.deepEqual(paint(stone,[-1,2],[-1,0,0],P+G.from+3,.7).c,stone,'the tower kept');
 assert.deepEqual(paint(stone,[-1,0],[-1,0,0],P+G.from+3,.05).c,stone,'the night kept');
});

test('wave 25: the paint and facade rules are in the day programs and in none of the night programs',()=>{
 for(const [name,tag] of [['waverley-frontage-structure','frontage-25'],['waverley-balmoral-facade','balmoral-facade-25']] as const){
  const day=shaderOf(name),night=shaderOf(name,.5);
  assert.ok(day.includes(`// ${tag}-begin`),`${name}: the day program takes ${tag}`);
  assert.ok(!night.includes(tag),`${name}: the night program does not`);
  assert.ok(!/float \w+ = [^;]*, \w+ =/.test(block(day,tag)),'one declaration per statement');
 }
 assert.ok(!shaderOf('waverley-frontage-structure').includes('balmoral-lead-grey'),'the night\'s lead grey not in the day program');
 const text=block(balmoralFacade25(BALMORAL_LEVELS.below,BALMORAL_LEVELS.cornice,BALMORAL_LEVELS.bay),'balmoral-facade-25');
 const F=BALMORAL_W25_FACADE;
 assert.ok(F.soot.bands.every(b=>text.includes(b.toFixed(2))),'a stain under every course');
 assert.ok(F.reveal.windows.every(w=>text.includes(`vec3(${w.map(v=>v.toFixed(4)).join(',')})`)),'a reveal in every upper window');
 assert.ok(text.includes('smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor'),'by full day only');
 assert.ok(F.soot.streak>=.7&&F.soot.along>=3,'no pattern finer than about 5 px at the Mound\'s range');
});

test('wave 25 F1: every gable apex carries a ball finial that reads, its top still 0.9 m over the apex',()=>{
 const fr=scene().group.getObjectByName('waverley-frontage')!.userData.frontage;
 const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),[r,gg,b]=rgb(BALMORAL_COLOURS.cornice);
 const widest=GABLE_FINIALS_W25.ball.reduce((a,q)=>q[0]>a[0]?q:a);
 for(const gab of fr.hotel.bayGables as {x:number;z:number;apex:number}[]){
  let ring=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-(gab.apex+widest[1]))<1e-3&&Math.hypot(p.getX(i)-gab.x,p.getZ(i)-gab.z)<3&&Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-gg)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3)ring++;
  // main 023634bf: a 0.08 m needle from apex+0.35 to apex+0.9, no vertex at the ball's widest ring (MEASURED)
  assert.ok(ring>=6,`the gable at ${gab.x.toFixed(1)},${gab.z.toFixed(1)}: ${ring} vertices at the ball's widest ring`);
 }
 assert.ok(widest[0]>=.25,'the ball at least 0.5 m across, 4 px at 8 px/m');
 assert.equal(GABLE_FINIALS_W25.ball.at(-1)![1],.9,'the top where wave 10\'s needle ended');
});

test('wave 25 night: the crown\'s lead a cool grey under the flood, its stone still warm; the mid string course no lit stripe',()=>{
 const b=scene();const undo=lightWaverleyNight(b.group,.60),glow=createWaverleyGlow(b.group);glow.setLevel(1);
 try{
  const s=shaderOf('waverley-frontage-structure');
  const code=block(s,'balmoral-crown')+block(s,'balmoral-crown-lead')+block(s,'balmoral-lead-grey');
  const fr=b.group.getObjectByName('waverley-frontage')!.userData.frontage,P0=fr.P as number;
  const t=new THREE.Box3().setFromObject(b.group.getObjectByName('waverley-balmoral-tower')!),ce=t.getCenter(new THREE.Vector3());
  const at=(col:readonly number[])=>{const vars:Record<string,Value>={vStationLampWorld:[ce.x,P0+BALMORAL_LEVELS.tower.stage+2.5,ce.z],diffuseColor:[...col,1],vColor:[...col],
   uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};glsl.run(code,{vars});return vars.totalEmissiveRadiance as number[];};
  const st=at(stone),ld=at(lead);
  // main 023634bf: the lead's flood the stone's hue, MEASURED (128,98,61) on the turret caps of wv-balmoral-east-end
  assert.ok(luma(ld)>0&&ld[2]!>=ld[0]!,`the lead a cool grey (${ld.map(v=>v.toFixed(4))})`);
  assert.ok(st[0]!>st[2]!,'the stone still warm');
  const tower=shaderOf('waverley-balmoral-tower');
  const grade=tower.slice(tower.indexOf('float towerCourse'),tower.indexOf('vec3 towerStoneGrade'));
  // the tower texture's pale dressing (LIGHT #c4b294) and rounds 26-27's shaft stone albedo
  const pale=[.552,.445,.296],shaftStone=[.42,.34,.24];
  const band=(h:number,col:number[])=>{const vars:Record<string,Value>={towerHeight:h,bandOut:0,diffuseColor:[...col,1]};glsl.run(grade+'\nbandOut = towerBand;',{vars});return vars.bandOut as number;};
  // main 023634bf: towerBand 1 on the 32.04-32.74 m course, MEASURED (210,189,162) against the shaft's (112,83,58) at night
  assert.ok(band(32.4,pale)<=.15,`the mid course's pale dressing keeps ${band(32.4,pale).toFixed(2)} of its band`);
  assert.ok(band(32.4,shaftStone)>.99,'stone of the shaft\'s albedo keeps it (rounds 26-27)');
  assert.ok(band(26.25,pale)>.99,'the course at the shaft\'s foot keeps its band');
  assert.ok(band(29,pale)<1e-6,'the plain shaft none');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});
