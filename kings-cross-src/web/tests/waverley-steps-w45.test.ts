// Wave 45, the Waverley Steps fit-out (F5, F6; both frontage baselines on 6e336ca8, wv-waverley-steps against R-wv1-d2): triangulated
// roof framing, steel escalator sides down the incline, a day grain on the steps wall's mesh, a wider lit shop row, a flat units'
// tactile band, and the flat bays' steel and the units' treads lit warm at night.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {DECK_NIGHT,ESC_BALUSTRADES,ESC_FLAT,ESC_HEAD,ESC_PITCH,STEPS_COLOURS,STEPS_WALL,WAVERLEY_STEPS,escLine} from '../src/waverley-frontage-steps.ts';
import {ESC_SIDE_W45,GALLERY_W45,ROOF_STEEL_W45,STEPS_FRAMING_W45} from '../src/waverley-steps-w45.ts';
import {STEPS_TREE_FILL,stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 45 F5: a diamond of diagonals under each plane of every near flat bay, in the wall\'s mesh and lit at night',()=>{
 const st=steps(),cp=st.canopy as {s:number}[];
 const bays=cp.slice(0,-1).filter((k,i)=>i>STEPS_WALL.darkBays&&k.s<STEPS_FRAMING_W45.to).length;
 assert.ok(bays>=5,`${bays} framed bays`);assert.equal(st.grid.diagonals,8*bays,'four diagonals a plane, two planes a bay');
 const W=mesh('waverley-steps-wall').geometry,C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');let n=0,dark=0;
 // each lit as the trees are (flagged in the pool's along, TREE_NIGHT), none taking the head screen's dim
 for(let i=0;i<C.count;i++)if(same(C,i,ROOF_STEEL_W45)){n++;if(!(sp.getX(i)< -STEPS_TREE_FILL.flag/2)||stepsPoolGain(sp.getX(i),sp.getY(i))<=0)dark++;}
 assert.ok(n>=8*bays*STEPS_FRAMING_W45.sides*4+5*8*bays,`${n} roof-steel vertices in the wall's mesh`);
 assert.equal(dark,0,'none left unlit at night');
});

test('wave 45 F5: down the incline each escalator side is a steel panel, no glass; lit at night',()=>{
 const st=steps(),f=st.frame,G=mesh('waverley-steps-canopy').geometry.getAttribute('position'),W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');
 const flights=st.flights as {s0:number;s1:number;y0:number;y1:number}[];
 assert.ok(st.escalator.sides>=flights.length*ESC_BALUSTRADES.length*4,`${st.escalator.sides} steel side pieces`);
 for(const fl of flights)for(const t of ESC_BALUSTRADES){const sF=fl.s0-ESC_HEAD+ESC_FLAT,sY=sF+(fl.y0-fl.y1)/Math.tan(ESC_PITCH*Math.PI/180),s=(sF+Math.min(sY,fl.s1))/2,c=f.at(s,t),y=escLine(fl,s);
  let glass=0,steel=0,lit=0;
  for(let i=0;i<G.count;i++)if(Math.hypot(G.getX(i)-c[0],G.getZ(i)-c[1])<.6&&G.getY(i)>y+.1&&G.getY(i)<y+1.1)glass++;
  for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.6&&Math.abs(P.getY(i)-y)<1.2&&(same(C,i,ESC_SIDE_W45.low)||same(C,i,ESC_SIDE_W45.high))){steel++;if(sp.getY(i)>=DECK_NIGHT&&stepsPoolGain(sp.getX(i),sp.getY(i))>0)lit++;}
  assert.equal(glass,0,`no balustrade glass mid-incline at s ${s.toFixed(1)}, t ${t.toFixed(2)}`);
  assert.ok(steel>=8&&lit===steel,`${steel} steel side vertices, ${lit} lit, at s ${s.toFixed(1)}, t ${t.toFixed(2)}`);}
});

test('wave 45 F5 night: the units\' steps and comb plates in the wall\'s mesh, lit by the lamps at the head',()=>{
 const st=steps(),S=mesh('waverley-frontage-structure').geometry.getAttribute('color'),W=mesh('waverley-steps-wall').geometry,C=W.getAttribute('color'),P=W.getAttribute('position'),sp=W.getAttribute('stepsPool');
 let left=0;for(let i=0;i<S.count;i++)if(same(S,i,STEPS_COLOURS.escStep)||same(S,i,STEPS_COLOURS.comb))left++;
 assert.equal(left,0,'none left in the structure, which reads navy at night');
 const y0=st.treads[0].y;let n=0,lo=Infinity;
 for(let i=0;i<C.count;i++)if((same(C,i,STEPS_COLOURS.escStep)||same(C,i,STEPS_COLOURS.comb))&&Math.abs(P.getY(i)-y0)<.05){n++;lo=Math.min(lo,stepsPoolGain(sp.getX(i),sp.getY(i)));}
 assert.ok(n>=16&&lo>.1,`${n} head step and plate vertices, the dimmest lit ${lo.toFixed(2)}`);
});

test('wave 45 F5: the lower walk\'s lit shop windows wide, a shop row (R-wv1-d2)',()=>{
 const lin=steps().lining;
 assert.ok(lin.gallery>=6,`${lin.gallery} gallery windows`);
 assert.ok(lin.galleryWidth>=2*GALLERY_W45.half-1,`the narrowest ${lin.galleryWidth.toFixed(2)} m (was 1.1)`);
});

test('wave 45 F5: the units\' tactile band lies flat on the head landing, none of it raised on the plinth',()=>{
 const st=steps(),f=st.frame,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),y0=st.treads[0].y,E=WAVERLEY_STEPS.escalator;
 const band=(st.tactile as {s0:number;s1:number;t0:number;t1:number}[]).filter(z=>z.t0>=E[0]![0]-1e-9&&z.t1<=E.at(-1)![1]+1e-9);
 assert.ok(band.length>=1);let n=0;
 for(const z of band)for(let k=0;k<=8;k++){const c=f.at((z.s0+z.s1)/2,z.t0+(z.t1-z.t0)*k/8);
  for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-y0)<.1&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.3&&(same(C,i,STEPS_COLOURS.tactile)||same(C,i,0xd8cf9e))){n++;
   assert.ok(Math.abs(P.getY(i)-y0-.0025)<1e-4,`a band cell at ${(P.getY(i)-y0).toFixed(3)} m over the landing`);}}
 assert.ok(n>=40,`${n} band vertices sampled`);
});

test('wave 45 F6: by day the steps wall carries a grain (the roof steel plain); the night program has none',async()=>{
 const mat=mesh('waverley-steps-wall').material as THREE.Material;
 const compile=()=>{const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};mat.onBeforeCompile(s as never,undefined as never);return s;};
 const day=compile(),[r,g,b]=rgb(ROOF_STEEL_W45);
 assert.ok(day.fragmentShader.includes('// steps-grain-w45-begin')&&day.vertexShader.includes('vW45P ='),'by day');
 assert.ok(day.fragmentShader.indexOf('steps-grain-w45-begin')>day.fragmentShader.indexOf('#include <color_fragment>'),'after the colour');
 assert.ok(day.fragmentShader.includes([r,g,b].map(v=>v.toFixed(4)).join(', ')),'the roof steel kept plain');
 const {WAVERLEY_REAR_COLUMN_NIGHT}=await import('../src/waverley-frontage-bridges.ts'),level=WAVERLEY_REAR_COLUMN_NIGHT.level.value;WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;
 try{const night=compile();assert.ok(!night.fragmentShader.includes('steps-grain-w45')&&!night.vertexShader.includes('vW45P'),'not at night');}
 finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;}
});
