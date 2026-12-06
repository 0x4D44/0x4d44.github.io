// Wave 30, station sunlight (station baselines 4a847bfc: S2 light, S3 roof shadow, near joints, the open island's tint).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {addFlagWear} from '../src/waverley-station-structure.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {addRoofSun,waverleyW30Casters,waverleyW30GirderLines,waverleyW30SunApply,waverleyW30Sun,waverleyW30SunGlsl,WAVERLEY_W30_DAY_BLOCK,WAVERLEY_W30_PAVING,WAVERLEY_W30_PAVING_GLSL,WAVERLEY_W30_SUN} from '../src/waverley-w30-sun.ts';
import {WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {DERIVATIVES,Glsl,Mat,Sampler,type Value} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};

test('W30 girder lines: the platform girders chained into straight lines, a turn kept apart',()=>{
 const spans:[Pt,Pt][]=[[[0,0],[12,0]],[[12,0],[24,.1]],[[36,.2],[24,.1]],[[36,.2],[44,8]]];
 const lines=waverleyW30GirderLines({spans,bridged:[]});
 assert.equal(lines.length,2,'three in line make one; the 45-degree turn stays its own');
 const long=lines.find(l=>Math.hypot(l[1][0]-l[0][0],l[1][1]-l[0][1])>30)!;
 assert.deepEqual([long[0],long[1]].map(p=>p[0]).sort((a,b)=>a-b),[0,36]);
});

// The shader's logic, run: the sun from the capture's noon (MEASURED off the frozen views' rig, 205,571,348).
const L=new THREE.Vector3(205,571,348).normalize().toArray();
const deck=.915,S=WAVERLEY_W30_SUN;
const sunAt=(cover:number)=>{
 const g=new Glsl(waverleyW30SunGlsl(0,0));
 return (p:number[])=>g.call('w30RoofSun',[p,L,1],{vars:{uW30SunCover:new Sampler(null),uW30SunRect:[-1000,-1000,1/2000,1/2000]},
  fns:{texture2D:()=>[cover,0,0,1],mod:(a:Value,b:Value)=>{const x=a as number,y=b as number;return x-y*Math.floor(x/y);}}}) as number;
};
/* Re-pinned wave 33 (deliberately, same tolerances; both fe31e32c station scorers, S3: "a very regular rectangular grid"): the glazing
 *  frames' bars now stand off their ruled places (WAVERLEY_W33_SUN), so one may cross a point picked to be clear of them. The clear point
 *  between the girders, rafters and purlins is looked for within one ruled frame cell (0.6 x 0.4 m) about the old one. */
const clearest=(at:(p:number[])=>number,x:number,z:number,h:number)=>{let best=0;for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++)best=Math.max(best,at(under(x+i*.05,z+j*.05,h)));return best;};
// a deck point whose ray meets height h at plan point (x, z)
const under=(x:number,z:number,h:number)=>[x-L[0]!*(h-deck)/L[1]!,deck,z-L[2]!*(h-deck)/L[1]!];
test('W30 S2/S3 1: the sun under the roof is shaded where the ray meets a gutter girder or a rafter, and full between',()=>{
 const sun=sunAt(1),gMid=(S.gutter.top+S.gutter.bottom)/2;DERIVATIVES.width=.002;
 const clear=clearest(sun,WAVERLEY_ROOF_PROFILE.pitch*3+6.5,1.5,WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise-S.rafter.drop-S.rafter.depth/2);
 // between: half a bay from the furrow, half a purlin spacing off the ridge's, half a rafter spacing from the nearest rafter
 assert.ok(clear>.97,`full sun between the members: ${clear}`);
 const gutter=sun(under(WAVERLEY_ROOF_PROFILE.pitch*3,1.5,gMid));
 assert.ok(gutter<1-.8*S.gutter.dark,`a gutter girder's shadow: ${gutter}`);
 // the rafter at z 3 m, met where the glazing is at its gutter height (x on a furrow, but there the gutter girder too: x a metre off it)
 const x=WAVERLEY_ROOF_PROFILE.pitch*3+1,h=WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise/6-S.rafter.drop-S.rafter.depth/2;
 const rafter=sun(under(x,3,h));
 assert.ok(rafter<1-.8*S.rafter.dark,`a rafter's shadow: ${rafter}`);
 assert.ok(clearest(sun,x+.5,4.5,h)>.97,'and full sun half a spacing off it (and off the purlins)');
 const ph=h+S.rafter.drop+S.rafter.depth/2-.05-.06;
 const pv=sun(under(x,4.5,ph));assert.ok(pv<1-.4*S.purlin.dark,`${pv}: a purlin's fainter, softer shadow (a 0.1 m member under a 0.13 m blur) (one a metre along the slope: x a whole metre)`);
 // pass 2 (the lead, from the p1 cmp score: lit 190-200 against shade 110-120): the darks raised from pass 1's .4-.7 with the shafts' lift (S.lit)
 assert.ok([S.gutter.dark,S.plate.dark,S.rafter.dark].every(k=>k>=.5&&k<=.85),'hard stripes, not black: the shade keeps the sky and some sun (R-wv1-b)');
 assert.equal(sunAt(0)(under(WAVERLEY_ROOF_PROFILE.pitch*3,1.5,gMid)),1,'no roof over the ray (open platforms): full sun');
 DERIVATIVES.width=1;assert.ok(Math.abs(sun(under(WAVERLEY_ROOF_PROFILE.pitch*3,1.5,gMid))-S.mean)<1e-6,'far off: the pattern\'s mean, no moire');
 DERIVATIVES.width=.002;
});

test('W30 S3 2-3: the open paving neutral to a shade warm, the joints faint near the eye and unchanged far',()=>{
 const g=new Glsl(waverleyW30SunGlsl(0,0));
 const run=(cover:number,dist:number)=>{const vars:Record<string,Value>={uW30SunCover:new Sampler(null),uW30SunRect:[-1000,-1000,1/2000,1/2000],cameraPosition:[0,2.5,dist],
  vViewPosition:[0,0,dist],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),diffuseColor:[.5,.5,.5,1],waverleyW29Tone:1,waverleyW29JointSun:1};
  g.run(WAVERLEY_W30_PAVING_GLSL,{vars,fns:{texture2D:()=>[cover,0,0,1]}});return vars;};
 const open=run(0,30),roofed=run(1,30),near=run(1,2);
 assert.deepEqual((roofed.diffuseColor as number[]).slice(0,3),[.5,.5,.5],'under the roof: as before');
 const lin=(c:number)=>Math.pow(c/255,2.2),srgb=(c:number)=>255*Math.pow(c,1/2.2),base=[170,173,183],k=(open.diffuseColor as number[]).map(c=>c/.5);
 const after=base.map((c,i)=>srgb(lin(c)*k[i]!));
 // as a pure diffuse factor; the sky's blue light on it takes about half of the shift back (pass 2: 173,173,176 for a predicted 174,173,172)
 assert.ok(after[2]!-after[0]!<=-4&&after[2]!-after[0]!>=-10,`BASE's lilac island (blue 13 over red) toward neutral to a shade warm: ${after.map(Math.round)}`);
 assert.ok(Math.abs(.2126*after[0]!+.7152*after[1]!+.0722*after[2]!-(.2126*170+.7152*173+.0722*183))<3,'its brightness kept');
 assert.equal(near.waverleyW29JointSun,WAVERLEY_W30_PAVING.joint.keep,'near: the joints keep a share of their sun darkening');
 assert.equal(open.waverleyW29JointSun,1,'far: unchanged');
});

test('W30 night: the day blocks cut leave the program byte for byte as before',()=>{
 const sun={cover:new THREE.DataTexture(new Uint8Array(1),1,1),rect:new THREE.Vector4(),lines:[new THREE.Vector4(0,0,1,0)],casters:[],all:[],update:()=>{}};
 const a=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addFlagWear(a,[[[0,0],[10,0]]]);
 const b=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addFlagWear(b,[[[0,0],[10,0]]]);addRoofSun(b,sun,true);
 const day=compile(b).fragmentShader;
 assert.ok(day.includes('waverley-w30-sun-apply-begin')&&day.includes('waverley-w30-paving-begin')&&day.includes('waverley-w30-sun-functions-begin'));
 assert.equal(day.replace(WAVERLEY_W30_DAY_BLOCK,''),compile(a).fragmentShader);
});

test('W30 pass 2: under the roof the sun\'s shafts are taken WAVERLEY_W30_SUN.lit times and the shade darker, for lit near 195 and shade near 115',()=>{
 // wave 31 re-pin (the w30 light p2 score: "HEAD's lit deck peaks at 196 against about 253 in the photo; raise it towards 230-245 and keep
 // shade near 0.55 of lit"): the upper bound 2.2 -> 3.2 (2.4 rendered only 210, the tone curve's shoulder), the same kind of bound; the shade bound below (0.6) is unchanged
 assert.ok(S.lit>=1.5&&S.lit<=3.2,'the shaft about as bright as the open sun (R-wv1-b: lit 235-253, shade 118-130)');
 for(const k of [S.gutter.dark,S.plate.dark,S.rafter.dark])assert.ok(S.lit*(1-k)<=.6,'the shade under a member keeps at most 0.6 of the unshaded sun');
 assert.ok(S.soft[0]<=.015&&S.soft[1]<=.006,'crisp edges near the eye: the sun\'s disc and a centimetre');
 const sun=sunAt(1),gMid=(S.gutter.top+S.gutter.bottom)/2,g=new Glsl(waverleyW30SunGlsl(0,0)),env={vars:{uW30SunCover:new Sampler(null),uW30SunRect:[-1000,-1000,1/2000,1/2000]},fns:{texture2D:()=>[1,0,0,1],mod:(a:Value,b:Value)=>{const x=a as number,y=b as number;return x-y*Math.floor(x/y);}}};
 void sun;const at=(p:number[],k:number)=>g.call('w30RoofSun',[p,L,k],env) as number;
 const lit=clearest(p=>at(p,S.lit),WAVERLEY_ROOF_PROFILE.pitch*3+6.5,1.5,WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise-S.rafter.drop-S.rafter.depth/2);
 assert.ok(Math.abs(lit-S.lit)<.05,`a shaft: the sun ${S.lit} times: ${lit}`);
 assert.ok(at(under(WAVERLEY_ROOF_PROFILE.pitch*3,1.5,gMid),S.lit)<.55,'under a gutter girder: about half the unshaded sun at most');
 assert.ok(waverleyW30SunApply(1).includes(`w30RoofSun(w30P, w30Ls, ${S.lit.toFixed(4)})`)&&waverleyW30SunApply(1.2,1).includes('w30RoofSun(w30P, w30Ls, 1.0000)'),'the coper takes no lift');
});

test('W30 pass 2: columns, benches, kiosks, offices and the footbridges cast simple sun shadows',()=>{
 const g=new Glsl(waverleyW30SunGlsl(0,0)),C=S.casters;DERIVATIVES.width=.002;
 const shade=(p:number[],a:number[],k:number[])=>g.call('w30Caster',[p,L,a,k,.002],{vars:{}}) as number;
 // a column at the origin, 0.2 m round, from the deck to 6.55 m: a deck point whose ray passes 3 m up beside it
 const col=[0,0,0,0],k=[C.column.shaft,deck,6.55,C.column.dark];
 assert.ok(Math.abs(shade(under(0,0,3),col,k)-(1-C.column.dark))<1e-6,'in its shadow');
 assert.equal(shade(under(.5,0,3),col,k),1,'half a metre aside: full sun');
 assert.equal(shade(under(0,0,8),col,k),1,'a ray that passes the column\'s place above its top: full sun');
 // a bench along x, 1.3 m between its end circles, 0.25 m either side, seat to back
 const bench=[-.65,5,.65,5],bk=[.25,deck+.4,deck+.85,C.bench.dark];
 assert.ok(shade(under(.6,5,deck+.6),bench,bk)<1-.9*C.bench.dark,'a bench\'s shadow');assert.equal(shade(under(2,5,deck+.6),bench,bk),1,'beyond its end: full sun');
 const all=waverleyW30Casters({deck,columns:[{x:0,z:0},{x:9,z:0,ghost:true}],benches:[{x:0,z:5,rotY:Math.PI/2}],kiosks:[{x:0,z:10,rotY:Math.PI/2,length:2.6}],offices:[],
  bridges:[{width:4,path:[[0,-20],[10,-20],[20,-25]]}],column:{top:6.55,pedestal:1.2},bench:{length:1.8,depth:.5,seat:.45,back:.85},kiosk:{depth:1.6,height:2.7},office:{depth:3,height:3.2},bridge:{soffit:4.8,top:6.7}});
 assert.equal(all.length,2+1+1+2,'shaft and pedestal, no ghost; a bench; a kiosk; a deck a segment');
 assert.deepEqual(all[2]!.a.map(v=>+v.toFixed(3)),[-.65,5],'a bench\'s long axis along (sin, cos) of its rotY');
});

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
test('W30 scene: the deck, its strips, edges and faces and the south wall take the roof\'s shadow by day only',()=>{
 for(const name of ['waverley-platform-surfaces','waverley-platform-faces','waverley-platform-edges','waverley-platform-tactile','waverley-guidance-strip-and-canopy-soffits','waverley-south-wall']){
  const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
  glow.setLevel(0);const day=compile(m);glow.setLevel(1);const night=compile(m).fragmentShader;glow.setLevel(0);
  assert.ok(day.fragmentShader.includes('waverley-w30-sun-apply-begin'),name);assert.ok(!/w30/i.test(night),`${name}: nothing of it after dark`);
  const lines=(day.uniforms as Record<string,THREE.IUniform>).uW30SunLines?.value as THREE.Vector4[];
  assert.ok(lines.length>10&&lines.length<=S.maxLines,`the platform girders, chained: ${lines.length}`);
  assert.equal(((day.uniforms as Record<string,THREE.IUniform>).uW30Casters?.value as THREE.Vector4[]).length,2*S.casters.near,name);
 }
 const paving=scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh,cam=new THREE.PerspectiveCamera();cam.position.set(290,2.515,-51.61);cam.updateMatrixWorld();
 paving.onBeforeRender(undefined as never,undefined as never,cam,undefined as never,undefined as never,undefined as never);
 const near=(compile(paving.material as THREE.Material).uniforms as Record<string,THREE.IUniform>).uW30Casters!.value as THREE.Vector4[];
 assert.ok(near.filter((v,i)=>i%2===1&&v.w>0).length===S.casters.near,'the nearest casters filled from the eye (wv-platform-5-west)');
 assert.ok(Math.hypot(near[0]!.x-290,near[0]!.y+51.61)<15,'the first the nearest');
 const coper=compile((scene.group.getObjectByName('waverley-platform-edges') as THREE.Mesh).material as THREE.Material).fragmentShader;
 assert.ok(coper.includes(`float w30Sun = max(0.0, 1.0 - ${S.coper.toFixed(4)} * (1.0 - w30RoofSun(`)&&S.coper>1&&S.coper<2.5,'the near-white coper\'s shade scaled up (on the tone curve\'s shoulder)');
 const guide=compile((scene.group.getObjectByName('waverley-guidance-strip-and-canopy-soffits') as THREE.Mesh).material as THREE.Material).fragmentShader;
 assert.ok(guide.includes(`vec3(${WAVERLEY_W30_PAVING.open.map(k=>k.toFixed(4)).join(', ')}), w30OpenG)`),'the strip takes the open paving\'s tone, so it is no blue line on the warmed island');
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material,u=compile(m).uniforms as Record<string,THREE.IUniform>;
 const cover=u.uW30SunCover!.value as THREE.DataTexture,rect=(u.uW30SunRect!.value as THREE.Vector4).toArray(),{width,height,data}=cover.image as {width:number;height:number;data:Uint8Array};
 const at=(x:number,z:number)=>data[Math.floor((z-rect[1]!)*rect[3]!*height)*width+Math.floor((x-rect[0]!)*rect[2]!*width)];
 assert.equal(at(290,-51.6),255,'platform 5 at the east view\'s eye: under the roof');assert.equal(at(rect[0]!+1,rect[1]!+1),0,'the map\'s corner, outside the outline: open');
});
