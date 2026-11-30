// Wave 16, station steel (station baselines 1e96ba5b s1 and s2, S2 "what blocks 9"): R-wv1-b's dark plate girders along the column
// lines, one even brace lattice, grime held to the purlins' joints and varied, and the steel re-toned grey-white.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_PAINT,WAVERLEY_STRUCTURE,WAVERLEY_W8_IRON_UV,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W16_GRIME,WAVERLEY_W16_PLATE_GIRDER,waverleyPlateLine} from '../src/waverley-station-structure.ts';
import {rgb} from '../src/materials.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const S=WAVERLEY_STRUCTURE,U=WAVERLEY_W8_IRON_UV;
const segDist=(p:readonly number[],a:readonly number[],b:readonly number[])=>{const dx=b[0]!-a[0]!,dz=b[1]!-a[1]!,l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p[0]!-a[0]!)*dx+(p[1]!-a[1]!)*dz)/l));return Math.hypot(p[0]!-a[0]!-t*dx,p[1]!-a[1]!-t*dz);};

// Wave 17 re-pin (the w16 station p1 score, S2 "what still blocks 9" 1: dark girders on too many lines, R-wv1-b shows one): the plate
// girders are now only the spans on WAVERLEY_W17_GIRDER_LINES (waverley-w17-station.test.ts pins the rest pale). Every check below is
// unchanged, run over those spans; the counts scale with them.
test('W16 S2: the platform girders are dark blue-grey plate girders in the lattice\'s envelope, with stiffeners; Perth keeps its lattice (R-wv1-b)',()=>{
 const b=waverleyStructureBatches(plan,{detail:true}),plain=waverleyStructureBatches(plan),G=WAVERLEY_W16_PLATE_GIRDER,c=rgb(G.color);
 const [r,g,bl]=[G.color>>16,(G.color>>8)&255,G.color&255];
 assert.ok(bl>r+16&&.2126*r+.7152*g+.0722*bl<0x78,`a dark blue-grey (${G.color.toString(16)})`);
 const p=b.ironwork.positions,col=b.ironwork.colors,uv=b.ironwork.uvs,spans=[...plan.spans,...plan.bridged].filter(([a])=>waverleyPlateLine(plan,a));
 assert.ok(spans.length>=10,`${spans.length} plate spans`);
 const near=(i:number)=>spans.some(([a,q])=>segDist([p[i*3]!,p[i*3+2]!],a,q)<G.width/2+G.stiffOut+.01);
 const isPlate=(i:number,k=1)=>[0,1,2].every(j=>Math.abs(col[i*3+j]!-Math.min(1,c[j]!*k))<1e-4||Math.abs(col[i*3+j]!-c[j]!*.8)<1e-4);
 let plate=0,stiff=0,flats=0,out=0;
 for(let i=0;i<p.length/3;i++){
  const y=p[i*3+1]!;
  if(isPlate(i)){plate++;if(y>S.platformGirderTop+1e-6||y<S.platformGirderTop-S.platformGirderDepth-1e-6||!near(i))out++;}
  else if(isPlate(i,G.stiffTone)){stiff++;if(!near(i))out++;}
 }
 // no lattice flat (WAVERLEY_W11_WEB_RIVETS class) left along a platform girder's line: a flat quad whose four corners all lie on one span
 // (a gutter girder's flats cross the line, so a single corner on it does not count)
 for(let i=0;i+3<p.length/3;i+=4){if(Math.floor(uv[i*2+1]!)!==WAVERLEY_W11_WEB_RIVETS.cls)continue;
  if(spans.some(([a,q])=>[0,1,2,3].every(k=>segDist([p[(i+k)*3]!,p[(i+k)*3+2]!],a,q)<.05)))flats++;}
 assert.ok(plate>=spans.length*16,`${plate} plate corners for ${spans.length} girders`);
 assert.ok(stiff>=spans.length*8*2,`${stiff} stiffener corners`);
 assert.equal(out,0,'every plate corner inside the girder\'s envelope, on its line');
 assert.equal(flats,0,'no lattice flats left on the platform girders');
 // the box's sides carry the web class and its underside the riveted flange, so addIronProfile shades it as an I-section
 const cls=new Set<number>();for(let i=0;i<p.length/3;i++)if(isPlate(i))cls.add(Math.floor(uv[i*2+1]!));
 assert.ok(cls.has(U.web)&&cls.has(U.rivet),`classes ${[...cls]}`);
 // Perth (no `detail`) has no plate girders
 const pc=plain.ironwork.colors;let perth=0;for(let i=0;i<pc.length;i+=3)if(Math.abs(pc[i]!-c[0]!)<1e-4&&Math.abs(pc[i+2]!-c[2]!)<1e-4)perth++;
 assert.equal(perth,0,'Perth keeps the lattice');
 // cheaper than the lattice it replaces
 const others=[...plan.spans,...plan.bridged].filter(([a])=>!waverleyPlateLine(plan,a)),none={...plan,spans:[],bridged:[]};
 assert.ok(waverleyStructureBatches({...none,spans:spans},{detail:true}).ironwork.triangles<waverleyStructureBatches(none,{detail:true}).ironwork.triangles+spans.length*80,'about 8 + 4 a stiffener face per girder');
 assert.ok(others.length>0);
});

test('W16 S2: each purlin\'s u counts its joints from the run\'s first rafter, so its grime nodes sit where the rafters cross it',()=>{
 const b=waverleyStructureBatches(plan,{detail:true}),p=b.secondary.positions,uv=b.secondary.uvs,J=S.purlinSpacing/2;
 const rafterZ=new Set(plan.purlins.map(([, ,z])=>Math.round(z*100)));let checked=0,off=0;
 // a purlin's long faces: quads (index-ordered, 4 corners each) running more than two joints along z at one x
 for(let i=0;i+3<p.length/3;i+=4){
  const cl=Math.floor(uv[i*2+1]!);if(cl!==U.web&&cl!==U.flange)continue;
  const xs=[0,1,2,3].map(k=>p[(i+k)*3]!),zs=[0,1,2,3].map(k=>p[(i+k)*3+2]!),us=[0,1,2,3].map(k=>uv[(i+k)*2]!);
  const dz=Math.max(...zs)-Math.min(...zs),dx=Math.max(...xs)-Math.min(...xs);if(dz<2*J||dx>.2)continue;
  const k0=zs.indexOf(Math.min(...zs)),k1=zs.indexOf(Math.max(...zs));
  if(Math.abs((us[k1]!-us[k0]!)*J-dz)>1e-3)continue;// only bars whose u is in joints (purlins); the ties keep metres
  checked++;const z0=zs[k0]!-us[k0]!*J;// u = 0 at the run's first rafter
  if(![-1,0,1].some(d=>rafterZ.has(Math.round(z0*100)+d)))off++;
 }
 assert.ok(checked>500,`${checked} purlin faces counted in joints`);
 assert.ok(off<checked*.02,`${off} of ${checked} purlins with u=0 off a rafter line`);
});

test('W16 S2: each grime node is scaled by its own value noise, so neighbouring joints differ and many stay clean (R-wv1-b3)',()=>{
 const W=WAVERLEY_W16_GRIME,m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 const grime=t.fragmentShader.split('// waverley-iron-grime-begin')[1]!.split('// waverley-iron-grime-end')[0]!;
 const at=grime.indexOf('grimeNode *= mix('),use=grime.indexOf('grimeK *= 1.0-');
 assert.ok(at>0&&grime.indexOf('grimeK *= 1.0-',at)>at,'the node varied before it darkens');assert.ok(use>0);
 assert.match(grime,new RegExp(`mix\\(${W.low.toFixed(4)},1\\.0,smoothstep\\(${W.from.toFixed(4)},${W.to.toFixed(4)},waverleyIronNoise\\(vIronWorld\\.xz/${W.scale.toFixed(4)}`));
 assert.ok(W.low<=.2&&W.scale>=2*S.purlinSpacing/2&&W.scale<=4,'weak nodes, and the strength changes over a couple of joints');
 // pass 2: the glow through the glazing is scaled down on a dark paint (the plate girders), not on the white steel
 const G=WAVERLEY_W16_PLATE_GIRDER,glow=t.fragmentShader.split('totalEmissiveRadiance *= waverleyGrimeK;')[1]!;
 assert.match(glow,new RegExp(`if \\(vIronUv\\.y > 1\\.5\\) totalEmissiveRadiance \\*= mix\\(${G.glow.toFixed(4)},1\\.0,smoothstep\\(${G.dark[0].toFixed(4)},${G.dark[1].toFixed(4)},max\\(vColor\\.r`));
 const lin=(h:number)=>rgb(h);assert.ok(Math.max(...lin(G.color))<G.dark[0]&&Math.min(...lin(WAVERLEY_PAINT.iron))*.8>G.dark[1],'the plate dimmed, the white steel\'s shaded sides not');
});

test('W16 S2: the steel is a cool grey-white, its blue over its red by about the warm light\'s cast (MEASURED 8% on main 1e96ba5b, part of it from the glow)',()=>{
 const [r,g,b]=[WAVERLEY_PAINT.iron>>16,(WAVERLEY_PAINT.iron>>8)&255,WAVERLEY_PAINT.iron&255];
 assert.ok(b/r>=1.08&&b/r<=1.15&&g>r&&b>g,`${WAVERLEY_PAINT.iron.toString(16)}`);
 assert.ok(r>=0xd8,'still near white');
});
