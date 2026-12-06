// Wave 32 bridges (frontage baselines 8c4c42f5): Waverley Bridge's girder band an oxide-brown painted steel (F4, F6); North Bridge's
// outer rib webs lit pale with the flange's upright edge a step over its top (F3); the Waverley Bridge parapet's night pools only on
// faces not turned away from their lamp (F4 night).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {BRIDGE_COLOURS,WAVERLEY_BRIDGE,WAVERLEY_GIRDER_PLATE} from '../src/waverley-frontage-bridges.ts';
import {NORTH_RIB_LIGHT,WB_STEEL_W32} from '../src/waverley-bridges-w32.ts';
import {NORTH_RIB_PLATES} from '../src/waverley-bridges-w29.ts';
import {NORTH_RIB_EDGE} from '../src/waverley-bridges-w31.ts';
import {WAVERLEY_BRIDGE_LAMPS} from '../src/waverley-lamps.ts';
import {rgb} from '../src/materials.ts';
import {Glsl} from './glsl.ts';
type Pt=[number,number];
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=()=>scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const hsl=(hex:number)=>{const h={h:0,s:0,l:0};new THREE.Color(hex).getHSL(h,THREE.SRGBColorSpace);return h;};
const painted=(hex:number)=>{const c=mesh().geometry.getAttribute('color'),[r,g,b]=rgb(hex),out:number[]=[];
 for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-r!)<1e-4&&Math.abs(c.getY(i)-g!)<1e-4&&Math.abs(c.getZ(i)-b!)<1e-4)out.push(i);return out;};

test('wave 32 F4: the girder band an oxide-brown steel, redder and more saturated than BASE\'s stone-like tan, lit nearer the photo\'s ratio',()=>{
 const W=WAVERLEY_BRIDGE;
 assert.equal(W.colour.girder,WB_STEEL_W32.girder);assert.equal(W.colour.stiffener,WB_STEEL_W32.stiffener);assert.equal(WAVERLEY_GIRDER_PLATE.colour,WB_STEEL_W32.plate);
 const g=hsl(WB_STEEL_W32.girder),base=hsl(0xc4b29a),stone=hsl(BRIDGE_COLOURS.panel);
 assert.ok(g.h*360<=30&&base.h*360-g.h*360>=5,`oxide hue ${(g.h*360).toFixed(1)} (BASE ${(base.h*360).toFixed(1)}, R-wv2-b about 28 rendered)`);
 assert.ok(g.s>base.s+.04,`more saturated: ${g.s.toFixed(3)} (BASE ${base.s.toFixed(3)})`);
 assert.ok(stone.h*360-g.h*360>=15,'a clear hue step from the stone over it');
 const s=hsl(WB_STEEL_W32.stiffener);assert.ok(Math.abs(s.h-g.h)*360<3,'the stiffeners the same paint');
 assert.ok(W.lean.girder>.19&&W.lean.girder<.25,'lit more than BASE, under the night\'s 0.25 outward-stone step');
 const sun=mesh().geometry.getAttribute('bridgeSun');
 assert.ok(painted(WB_STEEL_W32.girder).some(i=>Math.abs(sun.getX(i)-W.lean.girder)<1e-6),'the band carries it');
});

test('wave 32 F3: each west outer rib\'s web, plates and straps take the warm sun, the flange edges less, the shadow line under them none',()=>{
 const sun=mesh().geometry.getAttribute('bridgeSun'),lean=(hex:number)=>painted(hex).map(i=>+sun.getX(i).toFixed(4));
 const web=lean(BRIDGE_COLOURS.cream),alt=lean(NORTH_RIB_PLATES.alt),straps=lean(NORTH_RIB_PLATES.strap),edges=lean(NORTH_RIB_EDGE.edge),tops=lean(NORTH_RIB_EDGE.maroon);
 const w=+NORTH_RIB_LIGHT.web.toFixed(4),e=+NORTH_RIB_LIGHT.edge.toFixed(4);
 assert.equal(web.filter(k=>k===w).length,3*12*4,'the plain plates on three ribs');
 assert.ok(alt.length>=3*12*4&&alt.every(k=>k===w),'the alternate plates');
 assert.ok(straps.length===3*23*4&&straps.every(k=>k===w),'the straps, so the joints keep their step');
 assert.ok(edges.length===3*24*2*4&&edges.every(k=>k===e),'the upright edges');
 assert.ok(tops.every(k=>k===0),'the flange tops lit by the sun alone');
 assert.ok(NORTH_RIB_LIGHT.edge<NORTH_RIB_LIGHT.web&&NORTH_RIB_LIGHT.edge>0,'the edge a step over the top, under the web');
 // the sloped underside (profile edge 8, in the web's paint, about 0.2 m wide) stays unlit: the shadow line
 const g=mesh().geometry,n=g.getAttribute('normal');
 const under=painted(BRIDGE_COLOURS.cream).filter(i=>n.getY(i)<-.3&&n.getY(i)>-.95);
 assert.ok(under.length>=3*24*4&&under.every(i=>sun.getX(i)===0),`${under.length} underside vertices unlit`);
});

test('wave 32 F4 night: the deck-side pool skips faces turned away from its lamp (the outward elevation\'s shade strips), still lights the deck side',()=>{
 const glow=createWaverleyGlow(scene.group);
 try{
  glow.setLevel(1);const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh().material as THREE.Material).onBeforeCompile(s as never,undefined as never);glow.setLevel(0);
  const code=s.fragmentShader.split('// waverley-bridge-parapet-begin')[1]!.split('// waverley-bridge-parapet-end')[0]!;
  const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at:(s:number,t:number)=>Pt};deck:(p:Pt)=>number};
  const s0=WAVERLEY_BRIDGE_LAMPS.at(wb.frame.length)[2]!,lamp=wb.frame.at(s0,WAVERLEY_BRIDGE_LAMPS.sides[0]!),edge=wb.frame.at(s0,0),y=wb.deck(edge);
  const len=Math.hypot(edge[0]-lamp[0],edge[1]-lamp[1]),out=[(edge[0]-lamp[0])/len,0,(edge[1]-lamp[1])/len];
  const wash=(normal:number[])=>{const vars={vBridgeSun:0,uStationLampLevel:1,vStationLampNormal:normal,vStationLampWorld:[edge[0],y+.5,edge[1]],diffuseColor:[.7,.68,.6,1],totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});return (vars.totalEmissiveRadiance as number[])[0]!;};
  assert.ok(len>.6,`the lamp ${len.toFixed(2)} m inboard of the parapet`);
  assert.equal(wash(out),0,'an outward face: no pool');
  assert.ok(wash(out.map(v=>-v))>.05,'a deck-side face: the pool');
  // own capture br32a (wv-waverley-bridge-east night: the near parapet's pilaster sides, which face along the bridge, went moonlit blue
  // strips): a face along the bridge keeps the pool
  const a=wb.frame.at(s0+1,0),al=Math.hypot(a[0]-edge[0],a[1]-edge[1]);
  assert.ok(wash([(a[0]-edge[0])/al,0,(a[1]-edge[1])/al])>.05&&wash([(edge[0]-a[0])/al,0,(edge[1]-a[1])/al])>.05,'faces along the bridge: the pool');
 }finally{glow.dispose();}
});
