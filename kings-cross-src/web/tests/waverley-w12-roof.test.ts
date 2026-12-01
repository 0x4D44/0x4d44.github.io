// Wave 12, station roof (station baseline 90b121cd, S1 and S2 "what blocks 9"): quieter cassette bars, an even night band round the North
// Bridge panes, the first gantry off the mid-roof box, pale imposts along the whole arcade, dark rivet groups and stone-filled blind arches.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {Glsl,Mat,Sampler} from './glsl.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_W8_IRON_UV,WAVERLEY_W12_PALE_GABLES,WAVERLEY_W12_RIVETS} from '../src/waverley-station-structure.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS} from '../src/waverley-station.ts';
import {addArcadeInnerFill,addRoofSheen,gableWallBatches,WAVERLEY_ROOF_GANTRIES,WAVERLEY_W11_ARCADE_RELIEF,WAVERLEY_W12_ARCADE_INNER,WAVERLEY_W12_CASSETTE_BARS,WAVERLEY_W20_INNER_ARCADE} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import * as night from '../src/waverley-night.ts';

const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};

test('W12 S1: by day the painted bars take the pane\'s albedo before the sheen, and fine bars every 0.6 m lift the glass a little',()=>{
 const B=WAVERLEY_W12_CASSETTE_BARS,m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader;
 const sheen=fs.split('// waverley-roof-sheen-begin')[1]!.split('// waverley-roof-sheen-end')[0]!;
 assert.ok(sheen.indexOf('barAlbedo')<sheen.indexOf('sheenSky'),'the bars are glass-toned before the sky sheen is added');
 assert.match(sheen,/barAlbedo = mix\(1\.0,min\(1\.0,[\d.]+\/max\(barTexel,0\.01\)\),WAVERLEY_SHEEN_DAY\);/,'any texel brighter than the glass, by day only');
 assert.match(sheen,/paneGlass = 1\.0;/);assert.match(sheen,/,paneGlass\),WAVERLEY_SHEEN_DAY\);/);
 assert.match(fs.split("// waverley-roof-sheen-end")[1]!.split("// waverley-roof-bar-lines-end")[0]!,/roofBarLines \+= [\s\S]*barK = mix\(vec3\(1\.0\),vec3\(roofBarLines\),WAVERLEY_SHEEN_DAY\);/,"the fine bars, after the sheen, by day only");
 assert.match(fs,/float waverleyRoofBar\( float u, float w \)/);
 // finer and denser than the painted transoms (0.048 m every 1.2 m), and at most +35% over the glass where a bar fills the pixel
 assert.ok(B.width<.048&&B.transom<1.2&&B.lift<=.35&&B.mullionLift<B.lift);
 // far off (a pixel over many bars) the lift averages to a few per cent: the slope reads near-uniform
 assert.ok(B.lift*B.width/B.transom+B.mullionLift*B.width/B.mullion<.03);
});

test('W12 S1 night: the North Bridge panes\' core takes the band\'s warm white, not a cool white patch',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[92,7,10];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const t=compile(top.material);
  const src=t.fragmentShader.split('// waverley-roof-transmission-begin')[1]!.split('// waverley-roof-transmission-end')[0]!.replace(/^\s*#.*$/gm,'');
  const code=new Glsl('').snippet(src),rect=((t.uniforms as Record<string,THREE.IUniform>).uWaverleyRoofRect!.value as THREE.Vector4).toArray();
  const at=(x:number,z:number)=>{const vars:Record<string,unknown>={vStationLampWorld:[x,9,z],vStationLampNormal:[.37,.93,0],cameraPosition:[130,25,z],
   diffuseColor:[.062,.062,.062,1],sampledDiffuseColor:[.1,.1,.1,1],uStationLampLevel:1,uStationLampSnow:0,uStationLampFog:0,uWaverleyRoofWet:0,uWaverleyRoofRect:rect,
   uWaverleyRoofLight:new Sampler(null),totalEmissiveRadiance:[0,0,0]};
   code({vars:vars as never,fns:{texture2D:()=>[.6,0,0,1]}});return vars.totalEmissiveRadiance as number[];};
  // A cell of the core that is none of the five panes (38, 13): red over green over blue, as the pools' warm white (main: blue over red).
  const core=at(93,8),W=night.WAVERLEY_ROOF_POOL_WHITE;
  assert.ok(core[0]!>core[1]!&&core[1]!>core[2]!,`core ${core}`);
  assert.ok(Math.abs(core[2]!/core[0]!-W[2]/W[0])<.02,`the pools' white: ${core}`);
 }finally{glow.dispose();}
});

test('W12 S1: the first gantry ends at the furrow at x 60, off the mid-roof box',()=>{
 const [z,x0,x1]=WAVERLEY_ROOF_GANTRIES.lines[0];
 assert.equal(z,6);assert.ok(x0<=-60&&x1<=60&&x1%12===0,`gantry ${x0} to ${x1}`);
});

test('W12 S1: the springing blocks stand on every bay of the whole arcade, in the paler course stone',()=>{
 const r=data.roofs.find(q=>q.id===WAVERLEY_STATION_ROOF_ID)!,outer=waverleyStationRoof(r)!.outer,R=WAVERLEY_W11_ARCADE_RELIEF;
 const {relief}=gableWallBatches(outer,waverleyRailPieces(data),WAVERLEY_ROOF_CUTOUTS);
 let farSpring=0;for(let i=0;i<relief.positions.length;i+=3){const y=relief.positions[i+1]!;
  if(relief.positions[i]!<R.near[0]-5&&Math.abs(y-R.spring[1])<1e-6&&relief.colors[i]===R.course[0])farSpring++;}
 assert.ok(farSpring>100,`${farSpring} springing-block corners west of the near bays`);
 assert.ok(luma(R.course)>luma([.84,.7,.5])*1.12,'paler than wave 11\'s course stone');
});

test('W12 S2: rivet heads are small dark dots grouped round the panel points; a chord\'s u counts its panels',()=>{
 const U=WAVERLEY_W8_IRON_UV,G=WAVERLEY_W12_RIVETS,m=new THREE.MeshLambertMaterial();addIronProfile(m);
 const code=new Glsl('').snippet(compile(m).fragmentShader.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!);
 const run=(u:number,v:number)=>{const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;};
 const row=U.rivet+U.span*U.rivetRows[0];
 assert.ok(run(3+G.pitch/2,row)<.6,`a head at a panel point is dark: ${run(3+G.pitch/2,row)}`);
 assert.equal(run(3.5+G.pitch/2,row),1,'mid-panel, none');
 assert.ok(G.dot<=.015&&G.pitch<.15,'no larger and closer than wave 10\'s');
});

test('W12 S2: inside the station the gable wall\'s arches are filled with its ashlar, a shaded reveal round them; the outer face keeps its arcade',()=>{
 const A=WAVERLEY_W12_ARCADE_INNER,F=WAVERLEY_GABLE_FACE,m=new THREE.MeshLambertMaterial();addArcadeInnerFill(m);
 const block=compile(m).fragmentShader.split('// waverley-arcade-inner-begin')[1]!.split('// waverley-arcade-inner-end')[0]!.replace(/^\s*#.*$/gm,'');
 const code=new Glsl('').snippet(block),V=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),stone=[.5,.45,.35];
 const run=(bayX:number,y:number,inward:boolean)=>{const n=inward?[-F.out[0],0,-F.out[1]]:[F.out[0],0,F.out[1]];
  const vars:Record<string,unknown>={normal:n,viewMatrix:V,vMapUv:[2+bayX/A.bay,y/A.height],diffuseColor:[.1,.1,.1,1],map:new Sampler(null)};
  let sampled:number[]=[];code({vars:vars as never,fns:{texture2D:(_m,uv)=>{sampled=uv as number[];return [...stone,1];}}});
  return {c:(vars.diffuseColor as number[])[0]!,sampled};};
 // the middle of an arch, inside: the ashlar from 0.3 m into the same bay at the same height, at the infill's tone
 // Re-pinned wave 20 (WAVERLEY_W20_INNER_ARCADE, S3: b2's dense narrow arches): under 5.85 m the opening is now two lights and a mullion
 // (pinned in waverley-w20-steel.test.ts), so wave 12's infill and jamb reveal are checked in the tympanum over the lights (6.6 m, and
 // 0.05 m inside the jamb at 6.0 m), where they still hold; "below the sill" is now below the lights' low sill. Same exact tolerances.
 const mid=run(A.centre,6.6,true);
 assert.ok(Math.abs(mid.c-stone[0]!*A.fillTone)<1e-9,`infill ${mid.c}`);
 assert.ok(Math.abs(mid.sampled[0]!-(2+A.sample/A.bay))<1e-9&&Math.abs(mid.sampled[1]!-6.6/A.height)<1e-9,'sampled beside the arch');
 // the reveal: just inside a jamb, and just under the head, darker than the infill
 assert.ok(Math.abs(run(A.centre-A.half+.05,6,true).c-stone[0]!*A.revealTone)<1e-9,'jamb reveal');
 assert.ok(Math.abs(run(A.centre,A.spring+A.half-.1,true).c-stone[0]!*A.revealTone)<1e-9,'head reveal');
 // the pilaster, the wall below the sill and above the head untouched; the outer face (S1) untouched everywhere
 for(const [x,y]of [[.1,5.2],[A.centre,WAVERLEY_W20_INNER_ARCADE.low-.3],[A.centre,A.spring+A.half+.1]])assert.equal(run(x,y,true).c,.1,`untouched at ${x}, ${y}`);
 assert.equal(run(A.centre,5.2,false).c,.1,'the outer face keeps the painted arch');
 assert.ok(A.reveal>=.2&&A.reveal<=.3,'a shallow 0.2-0.3 m reveal');
});

test('W12 S1: the west extension\'s two cross edges carry the pale gables, as the gable edge does',()=>{
 const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const {gableCladding}=waverleyStructureBatches(plan,{detail:true}),P=gableCladding.positions;
 // the west extension's notch edges (OSM relation/240040 corners and the extension's corner), named here, not read off the constant
 assert.equal(WAVERLEY_W12_PALE_GABLES.length,2);
 for(const [a,b]of [[[-61.9,47.7],[23.8,23.7]],[[20.5,12.1],[-48.2,31.5]]] as const){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let near=0;
  for(let i=0;i<P.length;i+=3)if(Math.hypot(P[i]!-m[0]!,P[i+2]!-m[1]!)<8)near++;
  assert.ok(near>=6,`${near} pale gable corners by the edge's middle (${m})`);}
});
