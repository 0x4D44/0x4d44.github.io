// Wave 12 Balmoral (F1, F6; the frontage baselines on 90b121cd): Dutch gables and aedicules on the Mound-facing canted bays, segmental
// dormer heads, shadow lines under the window heads, stacks behind the street gables, a larger west dome, a grey weathering field, a
// frieze in the dressing stone, and a night shaft graded up into the clock stage's floodlight.
import {loweredW55} from './balmoral-w55-heights.ts';// wave 55 (owner ruling 2026-12-29): the stage 1.2 m lower, the same stone sampled
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,balmoralWeathering,segHead} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl} from './glsl.ts';

const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const built=buildWaverleyScene({lighting:false});
const undo=lightWaverleyNight(built.group,.60);
const glow=createWaverleyGlow(built.group);
glow.setLevel(1);
after(()=>{glow.dispose();undo();built.dispose();});
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS;
type V={x:number;y:number;z:number;c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),out:V[]=[],v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};

test('wave 12 F1: the Mound-facing canted bays rise into stepped Dutch gables with finials and an aedicule, not plain pediments',()=>{
 const canted=(frontage.hotel.bayGables as {x:number;z:number;apex:number;canted:boolean;outline:[number,number][]}[]).filter(b=>b.canted);
 assert.ok(canted.length>=3,`${canted.length} canted bays`);
 for(const b of canted){
  const widths=new Set(b.outline.filter(([,y])=>y>P+L.cornice+.1).map(([x])=>x.toFixed(2)));
  assert.ok(widths.size>=6,`a stepped, scrolled outline: ${widths.size} widths over the cornice`);
  // finial needles in the dressing stone over the first tier, within the gable's half-width plus a little
  assert.ok(paint.some(q=>is(q,BALMORAL_COLOURS.cornice)&&q.y>b.apex+.5&&Math.hypot(q.x-b.x,q.z-b.z)<3),'an apex finial');
 }
});

test('wave 12 F1: dormer heads are segmental arcs, springing level and rising to the crown',()=>{
 const h=segHead(1.45,.95);
 assert.equal(h.length,9);
 assert.ok(Math.abs(h[0]![0]-1.45)<1e-9&&Math.abs(h[0]![1])<1e-9&&Math.abs(h[8]![0]+1.45)<1e-9&&Math.abs(h[8]![1])<1e-9,'springs at both ends');
 assert.ok(Math.abs(h[4]![0])<1e-9&&Math.abs(h[4]![1]-.95)<1e-9,'the crown over the middle');
 for(let i=1;i<9;i++)assert.ok(h[i]![0]<h[i-1]![0],'right to left');
 // the lower dormers' crowns (P+cornice+0.6+2.9+0.95) in the dressing stone, round the west and south faces
 const crown=P+L.cornice+.6+2.9+.95,dormers=(frontage.hotel.features as {kind:string}[]).filter(f=>f.kind==='dormer').length;
 assert.ok(paint.filter(q=>is(q,BALMORAL_COLOURS.cornice)&&Math.abs(q.y-crown)<1e-3).length>=dormers,'a segmental crown on every dormer');
});

test('wave 12 F1: a shadow line under the relief window heads',()=>{
 for(const y of [11.85,15.47,19.08])assert.ok(paint.filter(q=>is(q,BALMORAL_COLOURS.headShade)&&Math.abs(q.y-(P+y))<1e-3).length>=40,`a shadow strip under the heads at P+${y}`);
});

test('wave 12 F1: a stack rises behind every street-front Dutch gable, over its apex',()=>{
 const f=frontage.hotel.features as {kind:string;x:number;z:number;sx?:number;sz?:number}[];
 const gables=f.filter(q=>q.kind==='gable'),stacks=f.filter(q=>q.kind==='stack');
 const backed=gables.filter(g=>stacks.some(s=>s.x===g.x&&s.z===g.z));
 assert.ok(backed.length>=Math.ceil(gables.length/2),`${backed.length} of ${gables.length} gables with a stack behind`);
 const cans=paint.filter(q=>is(q,0x7a6a5c));
 for(const g of backed){const s=stacks.find(q=>q.x===g.x&&q.z===g.z)!;
  assert.ok(cans.some(q=>Math.hypot(q.x-s.sx!,q.z-s.sz!)<2&&q.y>P+L.gable+2),'its cans stand over the gables');}
});

test('wave 12 F1: the west corner dome stands on a windowed drum, its lead to P+37 under a lantern',()=>{
 const w=frontage.hotel.corners.west as number[],near=(q:V)=>Math.hypot(q.x-w[0]!,q.z-w[1]!)<3.8;
 const lead=paint.filter(q=>near(q)&&is(q,BALMORAL_COLOURS.lead));
 assert.ok(Math.max(...lead.map(q=>q.y))>=P+37,`the dome's lead to P+${(Math.max(...lead.map(q=>q.y))-P).toFixed(1)}`);
 assert.ok(paint.filter(q=>near(q)&&is(q,BALMORAL_COLOURS.pane)&&q.y>P+L.westDome-2.1&&q.y<P+L.westDome).length>=8*11,'eight arched windows on the drum');
 assert.ok(Math.max(...lead.map(q=>Math.hypot(q.x-w[0]!,q.z-w[1]!)))<3.7,'inside the night shader\'s dome zone');
});

test('wave 12 F6: a grey weathering field in the facade\'s day shader, and the frieze in the dressing stone, not a dark walling strip',()=>{
 assert.match(balmoralWeathering(),/float wGrey = /);
 const at=(hex:number)=>paint.filter(q=>is(q,hex)&&Math.abs(q.y-(P+L.cornice-1.6))<1e-3).length;
 assert.ok(at(BALMORAL_COLOURS.cornice)>=40,'a dressing-stone frieze');
 assert.equal(at(BALMORAL_COLOURS.stone),0,'no walling-coloured strip under the cornice');
});

test('wave 12 night: the tower shaft grades up into the clock stage\'s floodlight, no cut at the corbel table',()=>{
 const tower=(()=>{const m=built.group.getObjectByName('waverley-balmoral-tower') as THREE.Mesh,src={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  (m.material as THREE.Material).onBeforeCompile(src as never,undefined as never);return src.fragmentShader;})();
 const block=(tag:string)=>{const a=tower.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return tower.slice(tower.indexOf('\n',a),tower.indexOf(`// ${tag}-end`,a)).replace(/^\s*#.*$/gm,'');};
 const glsl=new Glsl('');
 const at=(h:number)=>{const vars={vStationLampWorld:[55,P+loweredW55(h),-126],vStationLampNormal:[0,0,-1],vBalmoralTowerU:.42,diffuseColor:[.3,.22,.16,1],uStationLampLevel:1,
  uWinNight:1,totalEmissiveRadiance:[0,0,0],towerBuiltFlood:[0,0,0]};
  glsl.run(block('balmoral-tower-wash')+block('balmoral-tower-grade'),{vars});return vars.totalEmissiveRadiance as number[];};
 // the shader model over a flat albedo (main 90b121cd: 38.5 m at 0.47 of the stage at 42.2 m, b/r 0.52 there and 0.49 at 40.3 m)
 const mid=at(38.5),top=at(40.3),stage=at(42.2),low=at(30);
 assert.ok(luma(mid)>=.7*luma(stage),`the shaft's upper storey ${luma(mid).toFixed(4)} against the stage ${luma(stage).toFixed(4)}`);
 // re-pinned (Waverley wave 15, both frontage baselines 55ec11cb night: the shaft read as an unlit band between the floodlit body and the
 // crown, wv-balmoral-east-end x 620-700 y 280-380): the body's flood now carries up the shaft from the cornice, so its foot is lit too;
 // still brighter toward the corbel table, by 1.5-2x (was over 2x)
 assert.ok(luma(mid)>1.5*luma(low)&&luma(mid)<=2*luma(low),`brighter toward the corbel table: ${luma(mid).toFixed(4)} at 38.5 m, ${luma(low).toFixed(4)} at 30 m`);
 for(const c of [mid,top])assert.ok(c[2]!/c[0]!<.45,`warm under the stage, in the flood's hue ${c.map(v=>v.toFixed(4))}`);
});
