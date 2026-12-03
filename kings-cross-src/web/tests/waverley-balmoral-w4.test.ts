// Wave 4 Balmoral (F1, F2, F6 and the 23:12/23:15 night ruling): bays on the North Bridge front, window dressings in relief, a wide
// ogee crown, a darker sooted sandstone, and a warm floodlight graded upward on the tower, crown and body in place of the violet and bands.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test, {after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl,type Value} from './glsl.ts';

type Pt=[number,number];
const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const built=buildWaverleyScene({lighting:false});
const undo=lightWaverleyNight(built.group,.60);
const glow=createWaverleyGlow(built.group);
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
glow.setLevel(1);
after(()=>{glow.dispose();undo();built.dispose();});
const mesh=(name:string)=>{const o=built.group.getObjectByName(name);assert.ok(o instanceof THREE.Mesh,name);return o as THREE.Mesh<THREE.BufferGeometry,THREE.Material>;};
const positions=(m:THREE.Mesh)=>{const p=m.geometry.getAttribute('position'),out:THREE.Vector3[]=[];for(let i=0;i<p.count;i++)out.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld));return out;};
function shader(material:THREE.Material){
 const source={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 material.onBeforeCompile(source as never,undefined as never);return source.fragmentShader;
}
function block(source:string,tag:string){
 const start=source.indexOf(`// ${tag}-begin`);
 return start<0?'':source.slice(source.indexOf('\n',start),source.indexOf(`// ${tag}-end`,start)).replace(/^\s*#.*$/gm,'');
}
const ringOf=(r:number[][])=>r.map(p=>[p[0],p[1]] as Pt);

test('wave 4 F1: bays on the North Bridge front and on Princes Street east of the tower, as well as west of it',()=>{
 const bays=frontage.hotel.bayGables as {x:number;z:number}[];
 // the east (North Bridge) front runs x 75-91 in the Waverley frame; the tower stands at x 48-62 on the Princes Street front
 assert.ok(bays.some(b=>b.x>78),'a bay on the North Bridge front');
 assert.ok(bays.some(b=>b.x>62&&b.x<76&&b.z<-130),'a bay on Princes Street east of the tower');
 assert.ok(bays.some(b=>b.x<48),'a bay on Princes Street west of the tower');
});

test('wave 4 F1: window pediments stand proud of the facade over the painted first-floor heads',()=>{
 const v=positions(mesh('waverley-frontage-structure'));
 // the pediment apexes: 0.8 m over the first-floor head, P+12.8, on the hotel's outline
 const apexes=v.filter(q=>Math.abs(q.y-(P+12.8))<1e-3&&q.x>15&&q.x<95&&q.z<-60&&q.z>-145);
 assert.ok(apexes.length>=2*30,`${apexes.length/2} first-floor pediments`);
});

test('wave 4 F2: a wide ogee bell and open lantern, the bell over 3.3 m in radius, all under the published top',()=>{
 const T=BALMORAL_LEVELS.tower,{centre}=towerFrame(ringOf(data.balmoral.ring));
 // wave 23 (owner ruling 2026-12-02 20:11): the crown's vertices within 5.5 m of the axis (was 4 m), so the broad dome's 5 m shoulder
 // counts; the clock hands stand on the faces, 5.6 m or more out
 const v=positions(mesh('waverley-balmoral-spire-and-hands')).filter(q=>Math.hypot(q.x-centre[0],q.z-centre[1])<5.5);
 const r=(y0:number,y1:number)=>Math.max(...v.filter(q=>q.y>=P+y0&&q.y<=P+y1).map(q=>Math.hypot(q.x-centre[0],q.z-centre[1])));
 // Re-pinned (wave 5, F2): R-wv2-a and R-wv2-b both measure the bell at about 45% of the ~12 m tower, so a 2.7-3.1 m shoulder; wave 4's
 // 3.4 m read as a squat dark dome. A 0.4 m band at the photos' width
 // Re-pinned again (wave 5 pass 2, the coordinator's 2026-11-29 ruling on the scorer's F2 items: a taller, narrower bell): 2.2-2.6 m
 // Re-pinned (wave 5 pass 3, the coordinator's ruling on the pass-2 score: R-wv2-b's bell is ~0.42 of the stage width): 2.45-2.85 m
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the dome's shoulder 4.4-5.1 m, inside the stage's faces (waverley-balmoral-w23 pins its share of the stage). Was 2.45-2.85 m
 // Re-pinned (Waverley wave 24 crown2, F2, deliberately under the lead ruling of 2026-12-03 03:15, itself under the owner's broad-crown ruling of 2026-12-02 20:11: the clock-gable rise 1.0 m or more, R-wv2-b's heads about P+48.4, ASSUMED; the dome's width measured as 55-60% of the 12.8 m stage face; same tolerances otherwise): the shoulder 3.5-3.85 m (55-60% of the 12.8 m face; was 4.4-5.1 m on the seen width)
 assert.ok(r(T.cornice,T.cornice+1.5)>=3.5&&r(T.cornice,T.cornice+1.5)<=3.85,`bell shoulder radius ${r(T.cornice,T.cornice+1.5).toFixed(2)} m`);
 assert.ok(r(T.dome,T.dome+1)>=.7&&r(T.dome+.1,T.dome+.9)<1,'lantern posts on a ring under 1 m');
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the clock gables are Dutch-gabled heads 2.5-3.2 m over the stage, still under the dome's neck. Was at most 0.6 m
 // Re-pinned (Waverley wave 24 crown2, F2, deliberately under the lead ruling of 2026-12-03 03:15, itself under the owner's broad-crown ruling of 2026-12-02 20:11: the clock-gable rise 1.0 m or more, R-wv2-b's heads about P+48.4, ASSUMED; the dome's width measured as 55-60% of the 12.8 m stage face; same tolerances otherwise): 1.0-3.2 m (was 2.5-3.2)
 assert.ok(T.gable-T.stage>=1.0&&T.gable-T.stage<=3.2&&T.gable<T.dome,'the clock heads stand 1.0-3.2 m over the stage');
 assert.ok(Math.max(...v.map(q=>q.y))<=P+58+1e-4);
});

// Re-pinned (wave 4 pass 2, the lead's 2026-11-29 F6 ruling): buff-honey against R-wv2-b at noon, not the darker red-brown of pass 1.
test('wave 4 F6: the stone is a buff-honey, yellower and no lighter than the old salmon, with lighter dressings',()=>{
 const stone=rgb(BALMORAL_COLOURS.stone),dress=rgb(BALMORAL_COLOURS.cornice),old=rgb(0xb59c88);
 const yellow=(c:readonly number[])=>(c[1]!-c[2]!)/(c[0]!-c[2]!);
 assert.ok(luma(stone)<luma(old),'no lighter than the old salmon');
 assert.ok(stone[0]!>stone[1]!&&stone[1]!>stone[2]!&&yellow(stone)>yellow(old)+.05,'yellower, less pink');
 // Re-pinned (wave 10, F1/F6, the frontage baseline 9ae434f3: the off-white dressings made the hotel read as painted brick; R-wv2-a2 and
 // R-wv2-b show them carved from the same sandstone, at most slightly lighter): lighter than the walling (was 1.6x in linear luma), now
 // also no more than 1.4x, so they stay the same stone
 assert.ok(luma(dress)>luma(stone)&&luma(dress)<=1.4*luma(stone),'lighter dressings, the same sandstone');
 const lead=rgb(BALMORAL_COLOURS.lead);assert.ok(lead[2]!-lead[0]!<.03,'lead is grey, not blue');
});

const glsl=new Glsl('');
test('wave 4 night: the crown and clock stage are warm and graded upward, never violet',()=>{
 const paint=shader(mesh('waverley-frontage-structure').material);
 const crown=(h:number)=>{const vars={vStationLampWorld:[55,P+h,-126],diffuseColor:[.1,.1,.1,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1};
  glsl.run(block(paint,'balmoral-crown'),{vars});return vars.totalEmissiveRadiance;};
 const low=crown(51),high=crown(56);
 for(const c of [low,high])assert.ok(c[0]!>c[1]!&&c[1]!>c[2]!,`warm crown ${c}`);
 assert.ok(luma(high)<.75*luma(low)&&luma(high)>.15*luma(low),'falls off upward without going dark');
 const tower=shader(mesh('waverley-balmoral-tower').material);
 assert.ok(!tower.includes('Violet')&&!paint.includes('Violet'));
 const stage=(h:number)=>{const vars={vStationLampWorld:[55,P+h,-126],vStationLampNormal:[0,0,-1],vBalmoralTowerU:.42,diffuseColor:[.3,.22,.16,1],uStationLampLevel:1,
  uWinNight:1,totalEmissiveRadiance:[0,0,0],towerBuiltFlood:[0,0,0]};
  glsl.run(block(tower,'balmoral-tower-wash')+block(tower,'balmoral-tower-grade'),{vars});return vars.totalEmissiveRadiance;};
 const s0=stage(42),s1=stage(48);
 for(const c of [s0,s1])assert.ok(c[0]!>c[1]!&&c[1]!>c[2]!,`warm stage ${c}`);
 assert.ok(luma(s1)<.8*luma(s0),'the stage falls off from the gallery lamps upward');
});

test('wave 4 pre-landing night: the shaft and quoins below the stage take the body\'s buff-brown, not saturated orange, and the stage flood is untouched',()=>{
 const tower=shader(mesh('waverley-balmoral-tower').material);
 const at=(h:number,u:number,withTone=true)=>{const vars={vStationLampWorld:[55,P+h,-126],vStationLampNormal:[0,0,-1],vBalmoralTowerU:u,diffuseColor:[.3,.22,.16,1],uStationLampLevel:1,
  uWinNight:1,totalEmissiveRadiance:[0,0,0],towerBuiltFlood:[0,0,0]};
  const grade=block(tower,'balmoral-tower-grade');
  glsl.run(block(tower,'balmoral-tower-wash')+(withTone?grade:grade.replace(block(tower,'balmoral-shaft-tone'),'')),{vars});return vars.totalEmissiveRadiance as number[];};
 for(const c of [at(36,.42),at(36,.02),at(30,.42)]){
  assert.ok(luma(c)>0,`the shaft is still lit ${c}`);
  assert.ok(c[1]!/c[0]!>.6&&c[2]!/c[0]!>.35,`buff-brown, not orange ${c}`);
 }
 for(const h of [42,44,48])assert.deepEqual(at(h,.42),at(h,.42,false),`the stage flood at ${h} m is unchanged`);
});

// Re-pinned (the lead's 2026-11-29 pass-2 ruling: the lit cornice spills smoothly down the top storey instead of a hard dark band): no step anywhere up the top storey, where pass 1 had a falloff to near black under the lit cornice.
test('wave 4 night: the facade is lit in street pools falling off upward, and the cornice spill fades without a step',()=>{
 const src=shader(mesh('waverley-balmoral-facade').material);
 const code=['balmoral-facade-wash','balmoral-bands','balmoral-body-uplight'].map(t=>block(src,t)).join('\n');
 const grade=(block(src,'balmoral-stone-grade')+block(src,'balmoral-stone-diffuse')).replaceAll('reflectedLight.directDiffuse','direct').replaceAll('reflectedLight.indirectDiffuse','indirect');
 // as round 25: the stone washes, then the grade over them and the moonlit diffuse (rooms dark)
 const at=(x:number,h:number)=>{const albedo=[.41,.30,.21];
  const vars:Record<string,Value>={vStationLampWorld:[x,P+h,-130],hotelHeight:h,diffuseColor:[...albedo,1],uStationLampLevel:1,uWinNight:1,totalEmissiveRadiance:[0,0,0],
   direct:albedo.map(c=>c*.10),indirect:albedo.map(c=>c*.12),balmoralBuiltFlood:[0,0,0]};
  glsl.run(code,{vars});vars.balmoralStoneEmission=[...vars.totalEmissiveRadiance as number[]];
  glsl.run(grade,{vars});const e=vars.totalEmissiveRadiance as number[],d=vars.direct as number[],i=vars.indirect as number[];
  return luma(e.map((c,k)=>c+d[k]!+i[k]!));};
 // across one window bay at the street (x + z steps 4.2 m per pool): a pool and the gap between
 const row=[0,1,2,3,4].map(i=>at(56+i*.84,3));
 assert.ok(Math.max(...row)>1.4*Math.min(...row),`pools across a bay ${row.map(c=>c.toFixed(3))}`);
 const top=Array.from({length:18},(_,i)=>at(58,20+.3*i));
 assert.ok(top.every((c,i)=>!i||Math.abs(c-top[i-1]!)<.18*Math.max(c,top[i-1]!)),`no step in the top storey ${top.map(c=>c.toFixed(3))}`);
 assert.ok(at(58,4)>2*at(58,21.0),'brighter at the street than high up');
});

test('wave 4 pass 2 F1: each oriel is textured with the facade windows, on stepped corbels under a balustraded cap',()=>{
 const facade=positions(mesh('waverley-balmoral-facade'));
 // Re-pinned (wave 7, F1: the west face's canted bays carry no oriel, the bay itself being the projection): the other bays
 // Re-pinned (wave 13, F1, both frontage baselines 30f13284: the street bays "barely project"; they are now canted from the balcony to the
 // cornice, 1.4 m proud, and carry no oriel, the bay itself the projection; no wall window has room for one, so no oriel remains): each
 // street bay is textured with the facade windows from its corbelled foot to the cornice, on two stepped corbel courses, under a moulded cap
 const bays=(frontage.hotel.bayGables as {x:number;z:number;canted:boolean}[]).filter(b=>!b.canted);
 assert.equal((frontage.hotel.oriels as unknown[]).length,0,'no oriels: the street bays themselves project');
 for(const b of bays){
  const near=facade.filter(v=>Math.hypot(v.x-b.x,v.z-b.z)<5);
  assert.ok(near.some(v=>Math.abs(v.y-(P+8.5))<1e-3)&&near.some(v=>Math.abs(v.y-(P+BALMORAL_LEVELS.cornice))<1e-3),`bay faces at ${b.x.toFixed(1)}`);
 }
 const paint=positions(mesh('waverley-frontage-structure'));
 for(const b of bays){
  const near=paint.filter(v=>Math.hypot(v.x-b.x,v.z-b.z)<5);
  assert.ok(near.some(v=>Math.abs(v.y-(P+8.5-.6))<1e-3),'a second corbel course');
  assert.ok(near.some(v=>Math.abs(v.y-(P+BALMORAL_LEVELS.cornice-.1))<1e-3),'a moulded cap under the cornice');
 }
});
