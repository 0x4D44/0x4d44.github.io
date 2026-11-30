// Wave 15 frontage colour and material (F6, F3, F4, F1): the Balmoral street fronts' tint on the facade and the paint stone by one rule,
// coursed stone in the paint material on North Bridge's piers and Waverley Bridge's abutment, the red line round the parapet panels, the
// west dome's bell clear of the gable before it from the east end, and the tower shaft in the body's flood after dark.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {NORTH_PARAPET,NORTH_PIER,PAINT_MASONRY,WAVERLEY_BRIDGE_ABUTMENT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_STREET,DOME_CLEAR_MARGIN,DOME_CLEAR_RADIUS,EAST_END_EYE,balmoralWeathering} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl} from './glsl.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,g=mesh.geometry;
const P=g.getAttribute('position'),C=g.getAttribute('color'),N=g.getAttribute('normal'),STONE=g.getAttribute('paintStone');
const is=(i:number,hex:number)=>{const c=rgb(hex);return Math.abs(C.getX(i)-c[0]!)<1e-3&&Math.abs(C.getY(i)-c[1]!)<1e-3&&Math.abs(C.getZ(i)-c[2]!)<1e-3;};
const all=(hex:number)=>Array.from({length:P.count},(_,i)=>i).filter(i=>is(i,hex));
const luma=(h:number)=>{const [r,gg,b]=rgb(h);return .2126*r!+.7152*gg!+.0722*b!;};
const shader=(m:THREE.Material)=>{const lib=THREE.ShaderLib.lambert!,s={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s;};
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b;};

test('wave 15 F6: the street fronts\' day tint is one rule on the facade and on the hotel\'s stone in the paint, so no seam at the cornice',()=>{
 const [r,gg,b]=BALMORAL_STREET.tint;assert.ok(r<1&&gg<r&&b<gg,'darker and redder');
 const facade=block(balmoralWeathering(),'balmoral-street-tint'),paint=block(shader(mesh.material as THREE.Material).fragmentShader,'paint-stone');
 const tint=block(paint,'balmoral-street-tint');
 // the same code, but the paint's gated to the hotel's own stone
 assert.equal(tint.replace('*(step(vPaintStone.x,-0.5))','*(1.0)'),facade);
 assert.match(facade,/sDay/,'by day only');
 assert.equal(STONE.itemSize,2);
 // every hotel walling vertex in the paint carries the mark; slate, lead and glass never do
 const [h0,h1]=frontage.hotelPaint as [number,number],stone=all(BALMORAL_COLOURS.stone).filter(i=>i>=h0&&i<h1),slate=all(BALMORAL_COLOURS.slate),pane=all(BALMORAL_COLOURS.pane),lead=all(BALMORAL_COLOURS.lead);
 assert.ok(stone.length>1000,`${stone.length} hotel stone vertices`);
 assert.ok(stone.every(i=>STONE.getX(i)===-1),'the hotel stone marked');
 for(const v of [slate,pane,lead])assert.ok(v.length>0&&v.every(i=>STONE.getX(i)===0),'not the slate, glass or lead');
});

test('wave 15 F3/F4: North Bridge\'s pier shafts and Waverley Bridge\'s abutment are coursed in blocks in the paint material',()=>{
 const M=PAINT_MASONRY,code=block(shader(mesh.material as THREE.Material).fragmentShader,'paint-stone');
 assert.match(code,/fwidth/,'antialiased');assert.match(code,/abs\(psN\.y\) < 0\.5/,'vertical faces only');
 assert.ok(M.blockTone>0&&M.blockTone<=.1&&M.shade>=.4&&M.joint<=.05);
 for(const pier of frontage.northBridge.piers as {vertices:readonly [number,number]}[]){
  const v=Array.from({length:pier.vertices[1]-pier.vertices[0]},(_,k)=>pier.vertices[0]+k).filter(i=>NORTH_PIER.stone.some(h=>is(i,h))&&Math.abs(N.getY(i))<.5);
  const fine=v.filter(i=>Math.abs(STONE.getX(i)-NORTH_PIER.fine)<1e-6);
  assert.ok(v.length>100&&fine.length>=.8*v.length,`${fine.length} of ${v.length} shaft stone vertices coursed at the fine height`);}
 const A=WAVERLEY_BRIDGE_ABUTMENT,under=A.underTones.flatMap(h=>all(h));
 assert.ok(under.length>=8&&under.every(i=>Math.abs(STONE.getX(i)-A.course)<1e-6),'the abutment\'s shaded face coursed');
 const tones=A.underTones.map(h=>h>>16);assert.ok(Math.max(...tones)/Math.min(...tones)<1.15,'its course tones close in sRGB (no stripes)');
});

test('wave 15 F3: each parapet panel sits in a black border with a red line inside it, each layer proud of the last',()=>{
 const red=all(NORTH_PARAPET.red).filter(i=>i>=frontage.northBridge.archEnd);
 assert.ok(red.length>400,`${red.length} red-line vertices`);
 assert.ok(luma(NORTH_PARAPET.red)>luma(NORTH_PARAPET.border)&&luma(NORTH_PARAPET.red)<luma(NORTH_PARAPET.frame),'a dark red between the black and the blue');
 const [rr,rg,rb]=rgb(NORTH_PARAPET.red);assert.ok(rr!>2*rg!&&rr!>2*rb!,'red');
});

test('wave 15 F1: from the east end, no street bay gable stands over the west dome\'s bell',()=>{
 const L=BALMORAL_LEVELS,base=frontage.P,[ex,ey,ez]=EAST_END_EYE,axis=frontage.hotel.corners.west as [number,number],dd=Math.hypot(axis[0]-ex,axis[1]-ez);
 let near=0;
 for(const gb of frontage.hotel.bayGables as {x:number;z:number;apex:number}[]){
  const dg=Math.hypot(gb.x-ex,gb.z-ez);if(Math.hypot(gb.x-axis[0],gb.z-axis[1])>DOME_CLEAR_RADIUS||dg>=dd)continue;near++;
  const line=ey+(base+L.westDome+.35-ey)*dg/dd;
  assert.ok(gb.apex<=line-DOME_CLEAR_MARGIN+1e-6,`gable at ${gb.x.toFixed(1)},${gb.z.toFixed(1)}: apex ${(gb.apex-base).toFixed(2)} over the sight line ${(line-base).toFixed(2)}`);}
 assert.ok(near>=1,'the Princes Street bay before the dome is checked');
});

test('wave 15 night: the tower shaft takes the body\'s flood from the cornice up, not only near the stage',()=>{
 const b=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(b.group);glow.setLevel(1);
 try{
  const code=block(shader((b.group.getObjectByName('waverley-balmoral-tower') as THREE.Mesh).material as THREE.Material).fragmentShader,'balmoral-shaft-spill');
  const at=(h:number)=>{const e={vars:{uStationLampLevel:1,towerFloodFacing:1,towerFloodStone:1,towerBand:0,towerHeight:h,totalEmissiveRadiance:[0,0,0]}};new Glsl('').run(code,e);return (e.vars.totalEmissiveRadiance as number[])[0]!;};
  assert.ok(at(28)>=.03,`the shaft's foot lit: ${at(28).toFixed(4)}`);
  assert.ok(at(28)>=.3*at(38),`an even wash up the shaft: ${at(28).toFixed(4)} at 28 m, ${at(38).toFixed(4)} at 38 m`);
  assert.equal(at(24),0,'not below the body\'s cornice');
 }finally{glow.dispose();b.dispose();}
});
