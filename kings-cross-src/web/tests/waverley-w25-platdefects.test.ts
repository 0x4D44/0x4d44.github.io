// Wave 25, platform tone and station defects (station baselines 023634bf s1 and s2: S3 items 1 and 3, section 4, and the night halos
// and glazing): cooler, darker paving with no far blotches; a guidance strip that runs straight through a slight bend; a white bearing
// where the dark plate girder meets the capital; soft pendant halos and dark underside glazing after dark.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Glsl} from './glsl.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addFlagWear,guideTexture,WAVERLEY_W7_MEMBERS,WAVERLEY_W8_GUIDE,waverleyGuideChain,waverleyPlateBearings,waverleyPlateLine,waverleyStationPlan,WAVERLEY_W16_PLATE_GIRDER,WAVERLEY_W25_BEARING,WAVERLEY_W26_BEARING,waverleyW26BearingSoffit,WAVERLEY_W25_GUIDE,WAVERLEY_W25_PAVING,WAVERLEY_W27_PAVING,WAVERLEY_PAINT} from '../src/waverley-station-structure.ts';
import {stripChains} from '../src/furniture.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {material} from '../src/materials.ts';
import * as night from '../src/waverley-night.ts';
import {createPlatformLamps,WV_HALO_CLEAR_GAIN} from '../src/station-lamps.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');
let built:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>{if(!built){built=buildWaverleyScene({lighting:false});built.group.updateMatrixWorld(true);}return built;};
test.after(()=>built?.dispose());

test('W25 S3 1: the platform paving is cooler and darker than the map it carries (b2\'s cool grey flags, not beige-pink)',()=>{
 const T=WAVERLEY_W25_PAVING.tint;assert.ok(T[2]>T[1]&&T[1]>T[0],'blue over green over red: cooler');assert.ok(T[0]<.85&&T[1]<.9,'darker');
 const mesh=scene().group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh,m=mesh.material as THREE.MeshLambertMaterial;
 const want=(material('concourseFloor') as THREE.MeshLambertMaterial).color.clone().multiply(new THREE.Color().setRGB(...T));
 assert.ok(Math.abs(m.color.r-want.r)<1e-6&&Math.abs(m.color.g-want.g)<1e-6&&Math.abs(m.color.b-want.b)<1e-6,`the platform surfaces carry the tint (${m.color.toArray()})`);
});

test('W25 S3 1: the guidance strip darkened and cooled with the paving, so it keeps its contrast; the soffits\' white texel untouched',()=>{
 // Re-pinned wave 27 (deliberately; station baselines 1abe832f, S3 item 1: the strip "a hard-edged painted stripe"): the texels are
 // wave 25's factors times WAVERLEY_W27_PAVING.guide, which lifts the strip into the worn line; the product still darker and cooler than the map.
 const t=guideTexture(),d=t.image.data as Uint8Array,K=WAVERLEY_W25_PAVING.guide.map((k,i)=>k*WAVERLEY_W27_PAVING.guide[i]!);
 try{
  assert.deepEqual([...d.slice(0,4)],[255,255,255,255]);
  const rib=WAVERLEY_W7_MEMBERS.guideColor,band=WAVERLEY_W8_GUIDE.bandColor;
  assert.deepEqual([...d.slice(4,7)],[(rib>>16)&255,(rib>>8)&255,rib&255].map((v,i)=>Math.round(v*K[i]!)),'a rib');
  assert.deepEqual([...d.slice(12,15)],[(band>>16)&255,(band>>8)&255,band&255].map((v,i)=>Math.round(v*K[i]!)),'the band between');
  assert.ok(K[0]!<K[1]!&&K[1]!<K[2]!&&K[2]!<1,'darker and cooler');
 }finally{t.dispose();}
});

test('W25 section 4: the broad stains and worn patches fade out at distance, so a far platform carries no cloud-shaped blotches',()=>{
 const m=new THREE.MeshLambertMaterial();addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader,F=WAVERLEY_W25_PAVING.far;
 const run=(wearPx:number,broad:number)=>{const v:Record<string,unknown>={wearPx,stain:0,patchNear:1};
  new Glsl('').snippet(`float waverleyFar = 1.0 - smoothstep(${F[0].toFixed(4)}, ${F[1].toFixed(4)}, wearPx);\nstain = smoothstep(0.36, 0.8, ${broad.toFixed(3)});\nstain *= waverleyFar;\npatchNear *= waverleyFar;`)({vars:v as never});return v;};
 assert.ok(fs.includes(`float waverleyFar = 1.0 - smoothstep(${F[0].toFixed(4)}, ${F[1].toFixed(4)}, wearPx);`)&&fs.includes(' stain *= waverleyFar;')&&fs.includes('  patchNear *= waverleyFar;'),'the stain and the patches both fade');
 assert.ok(fs.indexOf('stain *= waverleyFar;')<fs.indexOf('float wear ='),'before the stain darkens the flags');
 const near=run(.02,.9),far=run(.2,.9);assert.equal(near.stain,1);assert.equal(far.stain,0);assert.equal(far.patchNear,0);
 assert.ok(F[0]>=.05,'near the eye (under 5 cm a pixel) the stains stay');
});

test('W25 S3 3: the guidance strip eases round platform 5\'s 2.4 degree bend at (334.8, -59.2) and runs straight, no kink',()=>{
 const chain=plan.frames.flatMap(f=>stripChains(f.edges)).find(c=>c.outer.some(p=>Math.hypot(p[0]-334.8,p[1]+59.2)<.05));assert.ok(chain,'platform 5\'s chain');
 const g=waverleyGuideChain(chain);
 assert.ok(!g.outer.some(p=>Math.hypot(p[0]-334.8,p[1]+59.2)<.05),'no corner at the bend');
 const dir=(a:readonly number[],b:readonly number[])=>Math.atan2(b[1]!-a[1]!,b[0]!-a[0]!);
 let worst=0;for(let i=1;i+1<g.outer.length;i++){const p=g.outer[i]!;if(Math.abs(p[0]-334.8)>20)continue;let d=Math.abs(dir(p,g.outer[i+1]!)-dir(g.outer[i-1]!,p));if(d>Math.PI)d=2*Math.PI-d;worst=Math.max(worst,d*180/Math.PI);}
 assert.ok(worst<1.5,`each turn of the eased run under 1.5 degrees (worst ${worst.toFixed(2)})`);
 // the eased line keeps the band: every eased point within reach x sin(turn / 2) / 2 + 1 cm of the edge's own polyline
 const seg=(p:readonly number[],a:readonly number[],b:readonly number[])=>{const dx=b[0]!-a[0]!,dz=b[1]!-a[1]!,t=Math.max(0,Math.min(1,((p[0]!-a[0]!)*dx+(p[1]!-a[1]!)*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]!-a[0]!-dx*t,p[1]!-a[1]!-dz*t);};
 for(const p of g.outer){const d=Math.min(...chain.outer.slice(1).map((b,i)=>seg(p,chain.outer[i]!,b)));assert.ok(d<=WAVERLEY_W25_GUIDE.reach*Math.sin(WAVERLEY_W25_GUIDE.turn/2*Math.PI/180)/2+.01,`${p.map(v=>v.toFixed(2))} ${d.toFixed(3)} m off the edge`);}
 // a sharp corner keeps its mitre
 const sq={outer:[[0,0],[30,0],[30,30]] as [number,number][],inner:[[0,1],[29,1],[29,30]] as [number,number][]};assert.equal(waverleyGuideChain(sq),sq);
});

test('W25 section 4: a white iron bearing wraps the plate girder\'s foot on each of its columns; the block over the capital in wv-roof-underside is white, not the dark plate',()=>{
 const B=waverleyPlateBearings(plan);assert.ok(B.length>=4,`${B.length} bearings`);
 for(const [a,b]of B){const c=[(a[0]+b[0])/2,(a[1]+b[1])/2];assert.ok(plan.columns.some(q=>Math.hypot(q.x-c[0]!,q.z-c[1]!)<1e-6),'centred on a column');
  assert.ok(Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-2*WAVERLEY_W25_BEARING.half)<1e-6);}
 assert.ok(plan.spans.some(([a])=>waverleyPlateLine(plan,a)));
 // wv-roof-underside (tools/evidence.mjs): the scorers' block, x 565-605, y 140-152 of 1280 x 800
 const cam=new THREE.PerspectiveCamera(70,1280/800,.1,5000);cam.position.set(-30,2.515,59.52);cam.lookAt(10,10.4,53.52);cam.updateMatrixWorld(true);
 const iron=new THREE.Color(WAVERLEY_PAINT.iron),plate=new THREE.Color(WAVERLEY_W16_PLATE_GIRDER.color),rc=new THREE.Raycaster();
 for(const [x,y]of [[570,146],[575,146],[585,144],[585,150]]){
  rc.setFromCamera(new THREE.Vector2(x/640-1,1-y/400),cam);const h=rc.intersectObject(scene().group,true)[0]!;
  assert.equal(h.object.name,'waverley-columns-and-furniture',`(${x}, ${y})`);
  const col=(h.object as THREE.Mesh).geometry.getAttribute('color'),c=new THREE.Color(col.getX(h.face!.a),col.getY(h.face!.a),col.getZ(h.face!.a));
  // re-pinned (Waverley wave 26 roof, S2 item 2 deliberately: both f3184577 scorers named this soffit "a plain tan-grey box"; it now takes
  // the bounce's warmth divided out, WAVERLEY_W26_BEARING, on the moulded seat's panel or its rim; same rays, same tolerance; was iron x k)
  const k=WAVERLEY_W25_BEARING.soffit,want=[1,WAVERLEY_W26_BEARING.rim].map(t=>waverleyW26BearingSoffit([iron.r,iron.g,iron.b],t,k));
  assert.ok(want.some(w=>Math.abs(c.r-w[0])<1e-3&&Math.abs(c.b-w[2])<1e-3)&&c.r>plate.r*1.5,`(${x}, ${y}) the white iron soffit, lifted, not the plate girder's paint (${c.toArray().map(v=>v.toFixed(2))})`);}
 assert.ok(WAVERLEY_W25_BEARING.soffit>1&&WAVERLEY_W25_BEARING.soffit<4);
});

test('W25 night: the platform lamps\' clear-air halos a faint glow (0.3 of their strength); the underside glazing dark and cool after dark, the day program untouched',()=>{
 const layer=createPlatformLamps([0,4,0,12,4,0],[],0,'wv',true);
 try{
  const halo=(layer.group.getObjectByName('street-lamp-halos') as THREE.Points).material as THREE.PointsMaterial,before=JSON.stringify(halo.toJSON());
  const vs={uniforms:{} as Record<string,unknown>,vertexShader:THREE.ShaderLib.points.vertexShader,fragmentShader:THREE.ShaderLib.points.fragmentShader};
  halo.onBeforeCompile(vs as never,undefined as never);assert.ok(!/diffuseColor\.a \*= 0\.\d+;/.test(vs.fragmentShader),'no shader change: the day receipts stay exact');
  layer.setLevel(1);assert.ok(Math.abs(halo.opacity-.9*WV_HALO_CLEAR_GAIN)<1e-9,`clear-air halo opacity ${halo.opacity}`);assert.ok(WV_HALO_CLEAR_GAIN<=.4&&WV_HALO_CLEAR_GAIN>0);
  assert.equal(halo.userData.haloFullOpacity,.9,'the full opacity kept for the fog halo');
  layer.setLevel(0);assert.equal(halo.opacity,0);void before;
 }finally{layer.dispose();}
 const kx=createPlatformLamps([0,4,0],[],0,'kx');
 try{kx.setLevel(1);const m=(kx.group.getObjectByName('street-lamp-halos') as THREE.Points).material as THREE.PointsMaterial;assert.ok(Math.abs(m.opacity-.9)<1e-9,'King\'s Cross untouched');}finally{kx.dispose();}
 const sc=new THREE.Scene(),m=new THREE.MeshLambertMaterial({transparent:true,depthWrite:false,opacity:.84});const g=new THREE.Mesh(new THREE.BufferGeometry(),m);g.name='waverley-roof-underside';sc.add(g);
 const day=compile(m).fragmentShader,glow=night.createWaverleyGlow(sc);
 try{
  glow.setLevel(0);assert.ok(!compile(m).fragmentShader.includes('waverley-underside-w25')&&!day.includes('waverley-underside-w25'),'not in the day program');
  glow.setLevel(1);const src=between(compile(m).fragmentShader,'waverley-underside-w25');
  const T=night.WAVERLEY_W25_UNDERSIDE_NIGHT.tone,vars:Record<string,unknown>={diffuseColor:[.5,.5,.5,1],totalEmissiveRadiance:[.2,.2,.2],w25UndersideTone:[1,1,1],uStationLampLevel:1};new Glsl('').snippet(src)({vars:vars as never});
  const d=vars.diffuseColor as number[];assert.ok(d[0]!<.25&&d[1]!<.3&&d[2]!>=d[1]!&&d[1]!>d[0]!,`dark, cool glass (${d})`);
  const e=vars.totalEmissiveRadiance as number[];assert.ok(e[0]!<.1&&e[2]!>e[0]!,`the bars' glow too (${e})`);
  assert.ok(T[0]<T[1]&&T[1]<=T[2]);
 }finally{glow.dispose();}
});
