// Wave 13, station roof B (w13 roof p1 score section 4 and station baseline 30f13284, S1 and S2): each slope's night glow from ridge to
// gutter, round dark heads on the far arcade, rivets clustered on the gussets, and a denser, weathered deck.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
import {addArcadeFarHeads,ridgeRoofBatches,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_PURLINS,WAVERLEY_W13_ARCADE_FAR} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE,WAVERLEY_W13_DECK} from '../src/waverley-station-textures.ts';
import {addIronProfile,WAVERLEY_W8_IRON_UV,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W12_RIVETS,WAVERLEY_W13_GUSSET_ROWS} from '../src/waverley-station-structure.ts';
import {readFileSync} from 'node:fs';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {buildWaverleyStation} from '../src/waverley-station.ts';
import * as night from '../src/waverley-night.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};

test('W13 roof B night: under the roof each slope keeps its row\'s light across the bay to the gutters; off the roof and with no footprint, as before',()=>{
 const build=(footprint?:unknown)=>{const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[102,7,10,102,7,21];
  if(footprint)group.userData.roofFootprint=footprint;scene.add(group);
  const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
  const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
  const t=compile(top.material),u=t.uniforms as Record<string,THREE.IUniform>,map=u.uWaverleyRoofLight!.value as THREE.DataTexture,rect=u.uWaverleyRoofRect!.value as THREE.Vector4;
  const {data:cells,width}=map.image as {data:Uint8Array;width:number};
  return {raw:(x:number,z:number)=>cells[Math.floor(z-rect.y)*width+Math.floor(x-rect.x)]!/255,dispose:()=>glow.dispose()};};
 // the roof over x 80-109 (its edge 1 m short of the next ridge), z -10 to 40
 const roof=build({outer:[[80,-10],[109,-10],[109,40],[80,40]],holes:[]}),bare=build();
 try{
  const A=night.WAVERLEY_ROOF_BAY_ACROSS,row=roof.raw(102,10);
  // from the ridge's row (x 102) down both slopes to the gutters at x 96 and 108: at least `level` of the row
  for(const x of [96.5,99,104,106,107.5])assert.ok(roof.raw(x,10)>=A.level*row-1/255,`x ${x}: ${roof.raw(x,10)} against the row's ${row}`);
  assert.ok(bare.raw(106,10)<.5*row,`without a footprint the slope falls off as before: ${bare.raw(106,10)}`);
  // off the roof (x 110-112), and past the reach, the map's own
  for(const x of [110.5,112])assert.equal(roof.raw(x,10),bare.raw(x,10),`x ${x}`);
  // the row itself is unchanged
  assert.equal(row,bare.raw(102,10));
 }finally{roof.dispose();bare.dispose();}
});

test('W13 roof B S1: far arcade voids darkened from 5 m to the crown, the courses lifted on the stone only',()=>{
 const A=WAVERLEY_W13_ARCADE_FAR,F=WAVERLEY_GABLE_FACE,m=new THREE.MeshLambertMaterial();addArcadeFarHeads(m);
 const block=compile(m).fragmentShader.split('// waverley-arcade-far-begin')[1]!.split('// waverley-arcade-far-end')[0]!.replace(/^\s*#.*$/gm,'');
 const code=new Glsl('').snippet(block),V=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const run=(texel:number,y:number,width=.25)=>{DERIVATIVES.width=width;
  const vars:Record<string,unknown>={normal:[F.out[0],0,F.out[1]],viewMatrix:V,vMapUv:[2.5,y/A.height],diffuseColor:[texel,texel,texel,1]};
  try{code({vars:vars as never});}finally{DERIVATIVES.width=.002;}
  return (vars.diffuseColor as number[])[0]!;};
 // a void texel in the head (and down to 5 m) at `head` of the map; the stone beside it, and anything over the crown, untouched
 for(const y of [5.2,6.0,7.0])assert.ok(Math.abs(run(.1,y)-.1*A.head)<1e-9,`void at ${y}: ${run(.1,y)}`);
 assert.equal(run(.6,6),.6,'stone in the head band');assert.equal(run(.1,7.5),.1,'over the crown');
 assert.ok(A.deep<=5&&A.top-A.deep>=2&&A.head<=.5,'a void about as tall as its 2.1 m width, at half the map or darker');
 // the springing course: lifted on the stone, not across the void
 assert.ok(Math.abs(run(.5,6.35)-.5*A.course)<1e-9,'course on the stone');
 assert.ok(Math.abs(run(.1,6.35)-.1*A.head)<1e-9,`no pale band across the void: ${run(.1,6.35)}`);
 // near bays keep the map; where a bay spans 2 px or less (fwidth past headFade) the head keeps the map's own dark, so the far bays do
 // not merge into one dark band
 assert.equal(run(.1,6,.02),.1);
 assert.equal(run(.1,6,A.headFade[1]+.05),.1);
});

test('W13 roof B S2: rivets only on the gussets, closer and darker, three rows under the chords and two down the webs; the flats\' at their ends',()=>{
 const U=WAVERLEY_W8_IRON_UV,G=WAVERLEY_W12_RIVETS,W=WAVERLEY_W11_WEB_RIVETS,m=new THREE.MeshLambertMaterial();addIronProfile(m);
 const code=new Glsl('').snippet(compile(m).fragmentShader.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!);
 const run=(u:number,v:number)=>{const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;};
 const at=(cls:number,f:number)=>cls+U.span*f;
 assert.ok(G.group<=.12&&G.pitch<=.04&&G.lit<=.22,`gusset groups ${G.group}, pitch ${G.pitch}, lit ${G.lit}`);
 // the chords' underside: the middle row too, at a panel point; mid-panel nothing
 assert.ok(run(3+G.pitch/2,at(U.rivet,WAVERLEY_W13_GUSSET_ROWS.flange))<.5,'middle row at the gusset');
 assert.equal(run(3.5+G.pitch/2,at(U.rivet,WAVERLEY_W13_GUSSET_ROWS.flange)),1,'mid-panel none');
 assert.equal(run(3+G.group+G.pitch/2,at(U.rivet,U.rivetRows[0])),1,'just past the gusset none');
 // the web: a second row in the gusset
 assert.ok(run(3+G.pitch/2,at(U.web,WAVERLEY_W13_GUSSET_ROWS.web))<.5*run(3.5,at(U.web,WAVERLEY_W13_GUSSET_ROWS.web)),'web gusset row');
 // a flat: heads at its ends (whole u), none in its middle
 assert.ok(W.group&&run(1+W.pitch/2,at(W.cls,.5))<.5,'a flat\'s end');// Re-pinned wave 33 (deliberately; WAVERLEY_W33_FLAT_ANGLE shades a near flat's face as an angle, so its middle is the face's tone, not 1):
 // no rivet head in the middle, so the middle equals the plain face beside it, half a pitch along, exactly as before.
 assert.equal(run(.5+W.pitch/2,at(W.cls,.5)),run(.5+W.pitch,at(W.cls,.5)),'a flat\'s middle');assert.ok(run(.5+W.pitch/2,at(W.cls,.5))>.8,'a flat\'s middle is no dark head');
 // a flat's u counts whole metres end to end, at least one
 const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
 const built=buildWaverleyStation(data,{rangeUnder:()=>({min:0,max:0,mean:0})} as never);
 try{
  const uv=(built.roof.getObjectByName('waverley-roof-ironwork') as THREE.Mesh).geometry.getAttribute('uv'),us=new Set<number>();
  for(let i=0;i<uv.count;i++)if(Math.floor(uv.getY(i))===W.cls)us.add(Math.round(uv.getX(i)*1000)/1000);
  assert.ok(us.size>1&&[...us].every(u=>Number.isInteger(u)&&u<=3),`flat u ends ${[...us].slice(0,12)}`);assert.ok(Math.max(...us)>=1);
 }finally{built.dispose();}
});

test('W13 roof B S2: five purlins a slope, a metre apart; the deck map gains thinner bars and a little grime',()=>{
 assert.equal(WAVERLEY_ROOF_PROFILE.pitch/2/WAVERLEY_ROOF_PURLINS.perSlope,1);
 const r=ridgeRoofBatches([[0,0],[12,0],[12,20],[0,20]],[],WAVERLEY_ROOF_PROFILE);
 const P=r.ribs.positions,xs=new Set<number>();for(let i=0;i<P.length;i+=3)xs.add(Math.round(P[i]!*100)/100);
 for(const x of [1,2,4,5,7,8,10,11])assert.ok([...xs].some(v=>Math.abs(v-x)<.05),`a purlin at x ${x}: ${[...xs].sort((a,b)=>a-b)}`);
 const D=WAVERLEY_W13_DECK;assert.ok(D.barWidth<.05&&D.bar>1&&D.paneSpread>0&&D.paneSpread<=.06&&D.grimeAlpha<=.25,'thin bright bars, slight weathering');
});
