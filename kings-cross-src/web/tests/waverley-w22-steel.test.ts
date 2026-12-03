// Wave 22, station steel and platform edge (station baselines d2579a64 s1 and s2, S2 items 1-2, S3 items 2-3): the ironwork's undersides
// in shade, the trough's bolts grouped at splices, the coper's track edge and the grime behind it darker and browner.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addFlagWear,addIronProfile,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_PAINT,WAVERLEY_W8_IRON_UV,WAVERLEY_W21_SLAB_WEAR,WAVERLEY_W21_STEEL,WAVERLEY_W22_STEEL,WAVERLEY_W24_PLATFORM} from '../src/waverley-station-structure.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const ironFs=()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);return compile(m).fragmentShader;};

test('W22 S2: a face of the ironwork that looks down is shaded, paint and glow alike; the paint stays the white iron (W5)',()=>{
 const fs=ironFs(),U=WAVERLEY_W22_STEEL.under;
 assert.ok(U.k<=.65&&U.k>=.45,'a clear step darker, not black');
 const line=fs.split('float waverleyUnderK = 1.0;')[1]?.split('diffuseColor.rgb *= waverleyUnderK;')[0];
 assert.ok(line,'the shade is declared and applied');
 assert.match(line!,/smoothstep\( 0\.1500, 0\.8500, -\( vec4\( vNormal, 0\.0 \)\*viewMatrix \)\.y \)/,'by the world normal\'s downward part');
 assert.ok(U.side>U.k&&U.side<.95,'a sideways face a little shaded (the lattice flats), less than an underside');assert.match(line!,/mix\( 1\.0, 0\.8600, 1\.0-smoothstep\( 0\.0, 0\.1500,/);
 assert.match(fs.split('#include <emissivemap_fragment>')[1]!,/totalEmissiveRadiance \*= waverleyUnderK;/,'the glow too, or the underside would not read from below');
 // the shade is lighting: the members' vertex colour is still the white iron
 const {ironwork}=waverleyStructureBatches(plan,{detail:true}),iron=new THREE.Color(WAVERLEY_PAINT.iron);
 let white=0;for(let i=0;i<ironwork.colors.length/3;i++)if(Math.abs(ironwork.colors[i*3]!-iron.r)<1e-6)white++;assert.ok(white>1000,`${white} white-iron vertices`);
 // the shade as written, evaluated: sideways 1, straight down k
 const ss=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 const shade=(ny:number)=>{const s0=1+(U.side-1)*(1-ss(0,U.from,ny));return s0+(U.k-s0)*ss(U.from,U.to,-ny);};
 assert.ok(Math.abs(shade(0)-U.side)<1e-9);assert.ok(Math.abs(shade(-1)-U.k)<1e-9);assert.equal(shade(1),1);
});

test('W22 S2: the trough\'s bolts only at its splices, the plate plain between',()=>{
 const fs=ironFs(),U=WAVERLEY_W8_IRON_UV,K=WAVERLEY_W21_STEEL,B=K.gutter.bolts,S=WAVERLEY_W22_STEEL.splice;
 const block=fs.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!,code=new Glsl('').snippet(block);
 const run=(u:number,v:number)=>{DERIVATIVES.width=.002;const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;};
 const at=(c:number,f:number)=>c+U.span*f,[wall,sole]=K.gutter.cls;
 for(const [c,f] of [[wall,B.wall[0]],[sole,B.sole[0]]] as const){
  const near=run(S.pitch+B.pitch*.5,at(c,f)),nearOff=run(S.pitch,at(c,f));
  const mid=run(S.pitch*1.5+B.pitch*.5,at(c,f)),midOff=run(S.pitch*1.5,at(c,f));
  assert.ok(near<nearOff*.7,`a bolt at the splice: ${near}/${nearOff}`);
  assert.ok(Math.abs(mid-midOff)<1e-6,`plain between the splices: ${mid}/${midOff}`);
 }
 assert.ok(S.half>=2*B.pitch&&S.half*2<S.pitch/3,'a group of bolts, then plain plate');
});

test('W22 S3: the coper\'s track edge brake-dusted brown, and the grime behind the coper darker and browner',()=>{
 // Re-pinned wave 24 (deliberate: the 915006f2 s1 score, S3 item 2, names this dusted gradient as the defect, "make the coper a crisp
 // white lip rather than a gradient"): the coper's top is one pale tone (WAVERLEY_W24_PLATFORM.coper), no corner dusted, and the brake
 // dust is the cess band's (waverley-w24-platform.test.ts). Same colour tolerance (1e-6).
 const C=WAVERLEY_W22_STEEL.coperEdge,coper=new THREE.Color(WAVERLEY_W24_PLATFORM.coper);
 assert.ok(C[0]>C[1]&&C[1]>C[2]&&C[0]<.7,'brown, and darker');
 const {edges,lip}=waverleyStructureBatches(plan,{detail:true}),near=(b:THREE.Color|number[],r:number,g:number,bl:number)=>Math.abs(r-(b as number[])[0]!)<1e-6&&Math.abs(g-(b as number[])[1]!)<1e-6&&Math.abs(bl-(b as number[])[2]!)<1e-6;
 const dust=[coper.r*C[0],coper.g*C[1],coper.b*C[2]];
 let dusted=0,clean=0;for(let i=0;i<edges.colors.length/3;i++){const r=edges.colors[i*3]!,g=edges.colors[i*3+1]!,b=edges.colors[i*3+2]!;if(near(dust,r,g,b))dusted++;else if(near([coper.r,coper.g,coper.b],r,g,b))clean++;}
 assert.ok(dusted===0&&clean>150,`no coper corner dusted (${dusted}), all clean (${clean})`);
 // the nosing's top stays pale (W5, waverley-station.test.ts)
 let lipDust=0;for(let i=0;i<lip.colors.length/3;i++)if(near(dust,lip.colors[i*3]!,lip.colors[i*3+1]!,lip.colors[i*3+2]!))lipDust++;
 assert.equal(lipDust,0);
 // the plain (Perth) build keeps one coper colour
 const plain=waverleyStructureBatches(plan).edges;let p=0;for(let i=0;i<plain.colors.length/3;i++)if(near(dust,plain.colors[i*3]!,plain.colors[i*3+1]!,plain.colors[i*3+2]!))p++;assert.equal(p,0);
 // the paving's grime
 const G=WAVERLEY_W22_STEEL.grime;assert.ok(G.dark>WAVERLEY_W21_SLAB_WEAR.grime.dark+.05&&G.dark<.4&&G.warm>WAVERLEY_W21_SLAB_WEAR.grime.warm,'darker and browner, not black');
 const m=new THREE.MeshLambertMaterial();addFlagWear(m,[[[0,0],[10,0]]]);
 assert.match(compile(m).fragmentShader,/mix\(0\.8000, 1\.0, flagWearNoise\(wp \/ 2\.6000/);
 assert.match(compile(m).fragmentShader,/\(1\.0 - 0\.3600 \* grime\) \* mix\(vec3\(1\.0\), vec3\(1\.0 \+ 0\.1000, 1\.0, 1\.0 - 0\.1000\), grime\)/);
});

