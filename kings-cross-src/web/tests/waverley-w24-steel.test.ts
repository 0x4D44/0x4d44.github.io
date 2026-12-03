// Wave 24, station roof steel from below (station baselines 915006f2 s1 and s2, S2 items 1-3): knee braces from the column heads to the
// gutter girders, flanged and lighter chord undersides, slighter and paler plan diagonals.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,waverleyKneeBraces,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W8_IRON_UV,WAVERLEY_W12_RIVETS,WAVERLEY_W24_KNEE,WAVERLEY_W24_STEEL} from '../src/waverley-station-structure.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const ironFs=()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
const segDist=(p:readonly number[],a:readonly number[],b:readonly number[])=>{const dx=b[0]!-a[0]!,dz=b[1]!-a[1]!,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p[0]!-a[0]!)*dx+(p[1]!-a[1]!)*dz)/l));return Math.hypot(p[0]!-a[0]!-dx*t,p[1]!-a[1]!-dz*t);};

test('W24 S2 item 1: a knee brace each side of nearly every column head, from under the capital up into the gutter girder\'s bottom chord',()=>{
 const S=WAVERLEY_STRUCTURE,K=WAVERLEY_W24_KNEE,braces=waverleyKneeBraces(plan),cols=plan.columns.filter(c=>!c.ghost);
 assert.ok(braces.length>=cols.length*1.8,`${braces.length} braces on ${cols.length} columns`);
 const necking=S.platformGirderTop-S.platformGirderDepth-S.abacus-S.capitalHeight,chordBottom=S.gutterGirderTop-S.gutterGirderDepth;
 for(const [p,q]of braces){
  const c=cols.find(c=>Math.hypot(c.x-p[0],c.z-p[2])<1e-9);assert.ok(c,'the foot on a column\'s axis');
  assert.ok(p[1]+K.depth<necking,'the foot under the capital\'s leaves');
  assert.ok(q[1]-K.depth/2>=chordBottom-1e-9&&q[1]+K.depth/2<=chordBottom+S.chordDepth+1e-9,'the end buried in the bottom chord');
  const g=plan.gutters.find(([x,a,b])=>Math.abs(x-q[0])<1e-9&&q[2]>Math.min(a,b)&&q[2]<Math.max(a,b));assert.ok(g,'under a gutter girder');
  assert.ok(Math.abs(Math.hypot(q[0]-p[0],q[2]-p[2])-K.reach)<.25&&Math.abs(q[0]-p[0])<K.near,'out across the platform');
  // clear of every footbridge and of the track centre lines by the platform's half-width
  for(let i=0;i<=8;i++){const x=p[0]+(q[0]-p[0])*i/8,z=p[2]+(q[2]-p[2])*i/8;
   assert.ok(WAVERLEY_FOOTBRIDGE_FOOTPRINTS.every(r=>r.every((a,j)=>segDist([x,z],a,r[(j+1)%r.length]!)>S.bridgeClear)),'clear of the footbridges');
   assert.ok(waverleyRailPieces(data).every(([a,b])=>segDist([x,z],a,b)>1.7),'over the platform, not a track');}
 }
 // drawn in the detail's ironwork (a vertex within the bar's half-diagonal of each foot), and not in the plain (Perth) build
 const near=(b:{positions:ArrayLike<number>})=>{const ps=b.positions;let hit=0;for(const [f]of braces){for(let i=0;i<ps.length;i+=3)if(Math.hypot(ps[i]!-f[0],ps[i+1]!-f[1],ps[i+2]!-f[2])<Math.hypot(K.width,K.depth)/2+1e-6){hit++;break;}}return hit;};
 assert.equal(near(waverleyStructureBatches(plan,{detail:true}).ironwork),braces.length);
 assert.equal(near(waverleyStructureBatches(plan).ironwork),0);
});

test('W24 S2 item 2: a chord\'s riveted underside reads as a flanged plate near, plain far, and sits in less shade',()=>{
 const fs=ironFs(),U=WAVERLEY_W8_IRON_UV,V=WAVERLEY_W24_STEEL;
 const block=fs.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!,code=new Glsl('').snippet(block);
 const run=(u:number,v:number,width=.002)=>{DERIVATIVES.width=width;const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=.002;}};
 const at=(f:number)=>U.rivet+U.span*f,mid=WAVERLEY_W12_RIVETS.pitch/2+.5;// mid-panel, clear of the rivet groups
 const lip=run(mid,at((U.arris+V.lip)/2)),heel=run(mid,at((V.lip+V.heel)/2)),plate=run(mid,at(.4));
 assert.ok(lip>plate+.1&&heel<plate-.1,`lip ${lip}, heel ${heel}, plate ${plate}`);
 assert.equal(run(mid,at(U.rivetRows[0])),1,'the rivet rows\' line untouched');
 // far off (a pixel a quarter of the face) only BASE's arris term is left: lip over plate as the arris alone gives
 const ss=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},arris=(f:number,w:number)=>1-(1-U.arrisTone)*(1-ss(U.arris-w,U.arris+w,f));
 const fl=(U.arris+V.lip)/2,far=(f:number)=>run(mid,at(f),.25);
 assert.ok(Math.abs(far(fl)/far(.4)-arris(fl,.25/U.span)/arris(.4,.25/U.span))<.02,`far off the bands fade out: ${far(fl)}/${far(.4)}`);
 assert.match(fs,/if \(vIronUv\.y > 1\.5 && abs\(floor\(vIronUv\.y\)-6\.0000\) < 0\.5\) waverleyUnderK = mix\( waverleyUnderK, 1\.0, 0\.3000 \);/);
 assert.ok(fs.indexOf('waverleyUnderK = mix( waverleyUnderK, 1.0, 0.3000 )')<fs.indexOf('diffuseColor.rgb *= waverleyUnderK;'),'before the shade is applied');
 assert.ok(V.chordLift>0&&V.chordLift<.5,'still a shade under the chord, less of it');
 // pass 2: a web lighter by webLift, its flange edge still well over it (W8)
 const web=run(1.5,at(.5)-U.rivet+U.web),edge=run(1.5,at(.05)-U.rivet+U.web);
 assert.ok(Math.abs(web-U.webTone*V.webLift)<.02&&edge>web+.4,`web ${web}, edge ${edge}`);
});

test('W24 S2 item 3: the plan diagonals are slighter and paler than BASE\'s',()=>{
 const fs=ironFs(),V=WAVERLEY_W24_STEEL,U=WAVERLEY_W8_IRON_UV;
 assert.ok(V.brace<.14&&V.brace>=.06,'narrower than the 0.14 m braces');assert.ok(V.braceLift>.45,'paler');
 assert.match(fs,new RegExp(`abs\\(floor\\(vIronUv\\.y\\)-${U.angle.toFixed(4).replace('.','\\.')}\\) < 0\\.5\\) waverleyUnderK = mix\\( waverleyUnderK, 1\\.0, 0\\.5500 \\);`));
 // the braces as drawn: every angle-class quad V.brace wide (square to its run, measured on the underside's plan)
 const sec=waverleyStructureBatches(plan,{detail:true}).secondary,p=sec.positions,uv=sec.uvs;let n=0;
 for(let i=0;i+3<p.length/3;i+=4){if(Math.floor(uv[i*2+1]!)!==U.angle)continue;
  const d=(j:number)=>Math.hypot(p[i*3]!-p[j*3]!,p[i*3+2]!-p[j*3+2]!),w=Math.min(d(i+1),d(i+3));/* poly may store the corners reversed */assert.ok(Math.abs(w-V.brace)<.01,`brace ${w}`);n++;}
 assert.ok(n>1000,`${n} braces`);
});
