// Wave 55 Balmoral clock tower (F2; owner ruling 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b, R-wv2-a).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {balmoralNightHeightW55,BALMORAL_W55,DIAL_RING_W55} from '../src/waverley-balmoral-w55.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {Glsl,type Value} from './glsl.ts';

const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const T=BALMORAL_LEVELS.tower,P=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const {centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as [number,number]));
const mesh=(n:string)=>built.group.getObjectByName(n) as THREE.Mesh;

test('wave 55 F2: the crown nine-tenths as tall as the stage is wide, the stage 1.2 m lower, the top at 58 m',()=>{
 const face=2*Math.max(...half);
 assert.ok((T.top-T.stage)/face>=.88&&(T.top-T.stage)/face<=1,`crown ${(T.top-T.stage).toFixed(1)} m on a ${face.toFixed(1)} m face`);
 assert.equal(T.top,58);
 assert.ok(Math.abs(BALMORAL_W55.stage-T.stage-BALMORAL_W55.drop)<1e-9&&Math.abs(BALMORAL_W55.corbel-T.corbel-BALMORAL_W55.drop)<1e-9);
 const p=mesh('waverley-balmoral-spire-and-hands').geometry.getAttribute('position');let hi=-Infinity;
 for(let i=0;i<p.count;i++)hi=Math.max(hi,p.getY(i));
 assert.ok(Math.abs(hi-P-58)<1e-3);
});

test('wave 55 F2: sky shows through the lantern between its posts, and its posts, base and dome are solid',()=>{
 const m=mesh('waverley-balmoral-spire-and-hands');
 const hits=(h:number,a:number)=>{const d=new THREE.Vector3(Math.cos(a),0,Math.sin(a));
  return new THREE.Raycaster(new THREE.Vector3(centre[0]-d.x*20,P+h,centre[1]-d.z*20),d,0,40).intersectObject(m).length;};
 for(let i=0;i<8;i++){
  assert.equal(hits(T.dome+1.6,i*Math.PI/4),0,`bay ${i} open`);
  assert.ok(hits(T.dome+1.6,(i+.5)*Math.PI/4)>0,`post ${i}`);
  assert.ok(hits(T.dome-1,i*Math.PI/4)>0&&hits(T.dome+3.6,i*Math.PI/4)>0,'base and dome');
 }
});

test('wave 55 F2: no lead on the corner turrets: small stone caps',()=>{
 const g=mesh('waverley-frontage-structure').geometry,p=g.getAttribute('position'),c=g.getAttribute('color');
 const count=(hex:number)=>{const k=rgb(hex);let n=0;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i)-centre[0],p.getZ(i)-centre[1]);
  if(r>7&&r<10&&p.getY(i)>P+T.turret+.1&&p.getY(i)<P+58&&[c.getX(i),c.getY(i),c.getZ(i)].every((v,j)=>Math.abs(v-k[j]!)<1e-3))n++;}return n;};
 assert.equal(count(BALMORAL_COLOURS.lead),0);assert.ok(count(BALMORAL_COLOURS.stone)>=4*100,'four stone caps');
});

test('wave 55 F2: each dial\'s stone ring stands two depth steps off the wall and is seated on it all round',()=>{
 const g=mesh('waverley-frontage-structure').geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),k=rgb(BALMORAL_COLOURS.surround),r=data.balmoral.clockDiameter/2;
 assert.ok(DIAL_RING_W55>=2*.11,'over two 0.11 m depth steps at the Mound\'s 430 m');
 const faces:[number[],number[],number][]=[[[-back[0],-back[2]],[along[0],along[2]],half[1]],[[back[0],back[2]],[along[0],along[2]],half[1]],[[-along[0],-along[2]],[back[0],back[2]],half[0]],[[along[0],along[2]],[back[0],back[2]],half[0]]];
 for(const [n,a,dist] of faces){
  // the ring's vertices by their distance off the wall, each on its rim, and the directions they cover
  const front=new Set<number>(),wall=new Set<number>();
  for(let i=0;i<p.count;i++){if([c.getX(i),c.getY(i),c.getZ(i)].some((v,j)=>Math.abs(v-k[j]!)>1e-3))continue;
   const x=p.getX(i)-centre[0],z=p.getZ(i)-centre[1],off=x*n[0]!+z*n[1]!-dist,s=x*a[0]!+z*a[1]!,y=p.getY(i)-P-T.dial;
   if(Math.abs(Math.hypot(s,y)-r-.32)>1e-3||off<-.01||off>1)continue;
   const dir=(Math.round(Math.atan2(y,s)/(Math.PI/16))+32)%32;
   if(Math.abs(off-DIAL_RING_W55)<1e-3)front.add(dir);else if(Math.abs(off)<1e-3)wall.add(dir);else assert.fail(`a ring vertex ${off.toFixed(3)} m off the wall`);}
  assert.equal(front.size,32,'a whole ring at its face');assert.equal(wall.size,32,'its side runs back to the wall all round');
 }
});

test('wave 55 night: the tower reads at its old height, the body beside it at its own',()=>{
 const at=(h:number,marked:string)=>{const vars:Record<string,Value>={o:0};new Glsl('').run(`o = ${balmoralNightHeightW55(h.toFixed(3),marked)};`,{vars});return vars.o as number;};
 assert.ok(Math.abs(at(T.stage,'0.0')-BALMORAL_W55.stage)<1e-6&&Math.abs(at(T.corbel,'1.0')-BALMORAL_W55.corbel)<1e-6);
 assert.equal(at(30,'1.0'),30);assert.equal(at(38.6,'0.0'),38.6);
});
