// Wave 48, the Waverley Steps shadow lattice (F5; both frontage baselines on f3d31027 and the w47 stepsdoor p2 scorer,
// wv-waverley-steps against R-wv1-d2): the roof's glazing bars, mullions and beams cast the sun with the struts, so the floor carries a
// dense lattice, not one tie band and two struts; the near trunk's shadow meets its foot.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {STRUT_SHADE_W47,bakeStrutShadeW47,strutCastersW47,strutFootW47,strutShadeAtW47} from '../src/waverley-stepsdoor-w47.ts';
import type {Strut} from '../src/waverley-stepsdoor-w47.ts';
import {STEPS_EDGE_W48,STEPS_EXEMPT_W48,STEPS_FOOT_W48,STEPS_SHADE_W48,STEPS_SMOOTH_W48,smoothShadeW48} from '../src/waverley-stepsshade-w48.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {rgb} from '../src/materials.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const steps=()=>scene.parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const wall=()=>scene.parts.buildings.getObjectByName('waverley-steps-wall') as THREE.Mesh;
// the frozen capture's noon key light, toward the sun (wv-waverley-steps, 2026-06-21 12:00 BST: the lighting state's position)
const L=[205.3192,571.413,348.3262].map((v,_,a)=>v/Math.hypot(...a)) as [number,number,number];
const setup=()=>{const st=steps(),head=st.frame.at(.5*(st.treads[0].s0+st.treads[0].s1),.5) as [number,number],cs=strutCastersW47(st.struts,head),e=cs.flatMap(c=>[c[0],c[1]]);
 return {st,head,cs,plane:{x:e.reduce((a,p)=>a+p[0],0)/e.length,z:e.reduce((a,p)=>a+p[2],0)/e.length,y:st.treads[0].y as number}};};
const texel=(plane:{x:number;z:number},x:number,z:number)=>{const S=STRUT_SHADE_W47,px=S.size/S.texels;return Math.floor((z-plane.z+S.size/2)/px)*S.texels+Math.floor((x-plane.x+S.size/2)/px);};

test('wave 48 F5: the roof\'s pane bars, mullions and beams cast with the struts, a dense lattice of thin shadows over the head floor',()=>{
 const {st,cs,plane}=setup(),all=st.struts as Strut[],r=(k:number)=>all.filter(c=>Math.abs(c[2]-k)<1e-9).length;
 assert.ok(r(STEPS_SHADE_W48.bar)>=150&&r(STEPS_SHADE_W48.mullion)>=12&&r(STEPS_SHADE_W48.beam)>=12,`bars ${r(STEPS_SHADE_W48.bar)}, mullions ${r(STEPS_SHADE_W48.mullion)}, beams ${r(STEPS_SHADE_W48.beam)} logged`);
 assert.ok(cs.length>200&&cs.length<=STEPS_SHADE_W48.max&&cs.some(c=>c[2]===STEPS_SHADE_W48.bar),`${cs.length} casters, bars among them`);
 assert.ok(STRUT_SHADE_W47.size/STRUT_SHADE_W47.texels<=2*STEPS_SHADE_W48.bar,'a texel no wider than a bar');
 // along the walk on the floor ahead of the head eye (s 2-14 m, the strip's middle third), count the dark runs: the bars' 0.5 m pitch,
 // not the w47 casters' few bands
 const runs=(casters:readonly Strut[])=>{const d=bakeStrutShadeW47(casters,L,plane);let n=0,dark=0;
  for(const t of [.35,.5,.65]){let was=false;for(let s=2;s<=14;s+=.01){const p=st.frame.at(s,t),v=d[4*texel(plane,p[0],p[1])]!>128;if(v&&!was)n++;if(v)dark++;was=v;}}
  return {n,dark};};
 const round=runs(cs.filter(c=>!([STEPS_SHADE_W48.bar,STEPS_SHADE_W48.mullion,STEPS_SHADE_W48.beam] as number[]).includes(c[2]))),lattice=runs(cs);
 assert.ok(round.n>0&&lattice.n>=3*round.n&&lattice.n>=45,`dark runs along three lines: ${round.n} from the struts alone, ${lattice.n} with the bars`);
 // thin: the lattice leaves most of the floor in sun (R-wv1-d2: thin crisp lines, the flags lit between)
 assert.ok(lattice.dark<.6*3*1201,`${lattice.dark} of ${3*1201} samples dark`);
});

test('wave 48 F5 (the w47 p2 scorer: a lit crescent between the near trunk\'s foot and its shadow): the foot casts, the shadow meets it',()=>{
 const {st,cs,plane}=setup(),all=st.struts as Strut[],foot=strutFootW47(all)!,near=st.nearTree as {x:number;z:number;y0:number};
 assert.ok(cs.some(c=>c[0][0]===near.x&&c[0][2]===near.z&&c[1][1]-c[0][1]<STRUT_SHADE_W47.minLength),'the trunk\'s short foot segment is a caster');
 const R=all.find(c=>c[0][0]===near.x&&c[0][2]===near.z)![2];
 assert.ok(foot[2]<=R+STEPS_FOOT_W48.pad+1e-9&&STEPS_FOOT_W48.pad<=.01,`the foot exemption ${foot[2].toFixed(3)} m, the trunk ${R} m`);
 // on the floor, 2 cm past the trunk's face, straight away from the sun: in shade
 const d=bakeStrutShadeW47(cs,L,plane),h=Math.hypot(L[0],L[2]),at=(k:number)=>d[4*texel(plane,near.x-L[0]/h*(R+k),near.z-L[2]/h*(R+k))]!;
 for(const k of [.02,.05,.1,.2])assert.ok(at(k)>200,`${k} m off the foot, away from the sun: shade ${at(k)}`);
 // and toward the sun, in full light
 // toward the sun the shade falls off as the exact shadow does (the trunk's penumbra reaches about 6 cm), within the pass-5 smoothing's
 // spread (about a texel; MEASURED baked/exact 0.75/0.74, 0.55/0.24, 0.25/0, 0.09/0 at 3, 6, 10, 15 cm: a 0.35 tolerance), and is gone by 0.15 m
 {const at2=(k:number)=>{const x=near.x+L[0]/h*(R+k),z=near.z+L[2]/h*(R+k);return {baked:d[4*texel(plane,x,z)]!/255,exact:Math.max(...cs.map(c=>strutShadeAtW47([x,plane.y,z],L,c)[0]))};};
  for(const k of [.03,.06,.1,.15]){const {baked,exact}=at2(k);assert.ok(Math.abs(baked-exact)<=.35,`${k} m sunward: baked ${baked.toFixed(2)}, exact ${exact.toFixed(2)}`);}
  assert.ok(at2(.15).baked<=.1,'0.15 m sunward: lit');}
});

test('wave 48 F5: the finer bake is redone only when the sun has moved STEPS_SHADE_W48.rebake, not every frame of a live session',()=>{
 const m=wall().material as THREE.Material,tex=(m.userData.strutShadeW47 as {texture:THREE.DataTexture}).texture;
 assert.equal(tex.image.width,STEPS_SHADE_W48.texels);
 const sc=new THREE.Scene(),sun=new THREE.DirectionalLight(0xffffff,3);sc.add(sun,sun.target);
 const frame=(v:number[])=>{sun.position.set(v[0]!*100,v[1]!*100,v[2]!*100);sc.updateMatrixWorld(true);m.onBeforeRender(undefined as never,sc,undefined as never,undefined as never,undefined as never,undefined as never);};
 frame(L);const v0=tex.version;assert.ok(v0>0,'baked on the first frame');
 frame([L[0]+.001,L[1],L[2]]);assert.equal(tex.version,v0,'a small move: not rebaked');
 frame([L[0]+.02,L[1],L[2]]);assert.ok(tex.version>v0,'a larger move: rebaked');
 assert.ok(STEPS_SHADE_W48.rebake>=1e-3&&STEPS_SHADE_W48.rebake<=5e-3,'about a minute of the sun\'s turn, a centimetre of shadow');
});

test('wave 48 F5 (the w47 p2 scorer: a soft smudge on the white panel and door jamb): the shade\'s edge redrawn crisp on upright faces only, by day',()=>{
 const m=wall().material as THREE.Material,compile=()=>{const s={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s;};
 const block=compile().fragmentShader.split('// steps-strut-shade-w47-begin')[1]!.split('// steps-strut-shade-w47-end')[0]!;
 const edge=block.split('// steps-edge-w48')[1]!;
 assert.ok(edge.includes('fwidth(w47Shade)')&&edge.includes('w48Up')&&edge.includes(`smoothstep(${STEPS_EDGE_W48.mid.toFixed(4)} - w48W`),'a pixel-wide step about mid, graded by uprightness');
 assert.ok(/w48Up = 1\.0 - abs\(dot\(normal,/.test(edge),'the floor (normal up) keeps its own edge');
 assert.ok(block.indexOf('steps-edge-w48')<block.indexOf('reflectedLight.directDiffuse'),'before the shade is applied');
 // pass 2: where a pixel spans several texels (the far timber edge-on) the lattice fades to its mean, not speckle
 assert.ok(edge.includes(`length(fwidth(w47UV)) * ${STRUT_SHADE_W47.texels.toFixed(4)}`)&&edge.includes(`${STEPS_EDGE_W48.mean.toFixed(4)} * w47In`),'faded by the texel footprint');
 assert.equal(block.match(/texture2D\(/g)?.length,1,'still one read');
 // pass 3 (the w48 p1 scorer: the fascia underside and north sign face, turned from the sun, carried the lattice): only sunward faces take it
 {const fc=block.split('// steps-facing-w48')[1]!;assert.ok(fc.includes('vec3 w48Face = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));')&&fc.includes(`w47Shade *= smoothstep(0.0, ${STEPS_EDGE_W48.facing.toFixed(4)}, dot(w48Face, normalize((viewMatrix * vec4(w47L, 0.0)).xyz)))`)&&STEPS_EDGE_W48.facing<=.2,'gated by the face\'s geometric n.l (pass 4: the fascia underside\'s shading normals point inward)');
  assert.ok(block.indexOf('steps-facing-w48')<block.indexOf('reflectedLight.directDiffuse'),'before the shade is applied');}
 assert.ok(STEPS_EDGE_W48.px<=3&&STEPS_EDGE_W48.min>0&&STEPS_EDGE_W48.mid>.3&&STEPS_EDGE_W48.mid<.6);
});

test('wave 48 pass 5 F5 (the w48 p2 scorer: grey bars across the backlit sign face and its trim, x 885-940 y 0-80): the sign takes none of the lattice',()=>{
 assert.deepEqual([...STEPS_EXEMPT_W48],[STEPS_COLOURS.lightBox,STEPS_COLOURS.trim],'the sign\'s white face and pink trim');
 const m=wall().material as THREE.Material,sh={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};m.onBeforeCompile(sh as never,undefined as never);
 const block=sh.fragmentShader.split('// steps-strut-shade-w47-begin')[1]!.split('// steps-strut-shade-w47-end')[0]!;
 for(const h of STEPS_EXEMPT_W48)assert.ok(block.includes(`step(0.002, length(vColor.rgb - vec3(${rgb(h).map(v=>v!.toFixed(4)).join(', ')})))`),`${h.toString(16)} exempt`);
});

test('wave 48 pass 5 F5 (the w48 p2 scorer: a beam\'s shadow edge blocky on the near timber, x 757-830 y 313-397): the baked shade smoothed, its caster height spread with it',()=>{
 const N=16,shade=new Float32Array(N*N),far=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<8;i++){shade[j*N+i]=1;far[j*N+i]=5;}
 smoothShadeW48(shade,N,far);const row=[...shade.slice(8*N,9*N)];
 const mid=row.filter(v=>v>.02&&v<.98).length;assert.ok(mid>=3&&mid<=2*STEPS_SMOOTH_W48.passes+1,`a step spread over ${mid} texels, about a texel's spread`);
 for(let i=1;i<N;i++)assert.ok(row[i]!<=row[i-1]!+1e-6,'monotone');
 for(let i=0;i<N;i++)if(row[i]!>0)assert.equal(far[8*N+i],5,`texel ${i}: shaded fringe keeps its caster height`);
 // the scene's bake carries the smoothing: a shaded texel beside a lit one is not a hard 255/0 step
 const {cs,plane}=setup(),d=bakeStrutShadeW47(cs,L,plane);let soft=0,hard=0;const T=STRUT_SHADE_W47.texels;
 for(let n=4*T*(T/2);n<4*T*(T/2+200);n+=4){const a=d[n]!,b=d[n+4]!;if(Math.abs(a-b)>=250)hard++;else if(Math.abs(a-b)>20)soft++;}
 assert.ok(soft>50&&hard===0,`${soft} graded steps, ${hard} hard`);
});
