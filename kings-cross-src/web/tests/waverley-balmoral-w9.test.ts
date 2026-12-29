// Wave 9 Balmoral (F1, F2, F6): the Mound-facing attic a slate mansard with big pedimented stone dormers between massive paired stacks
// (Dutch gables kept to the street fronts), canted bays glazed on their splays, string courses under the sills, heavier window heads,
// larger bartizans, a dial that stays pale in shade, and soot that varies by storey and bay together.
import {loweredW55} from './balmoral-w55-heights.ts';// wave 55 (owner ruling 2026-12-29): the stage 1.2 m lower, the same stone sampled
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import * as balmoral from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {ccw,insetRing,simplifyRing} from '../src/waverley-frontage-mesh.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {acesFilmic,toSrgb,type V3} from './aces.ts';
import {Glsl} from './glsl.ts';

type Pt=[number,number];
const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const L=BALMORAL_LEVELS,T=L.tower,{centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as Pt));
type V={x:number;y:number;z:number;c:number[];u:number;n:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,g=m.geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),uv=g.getAttribute('uv'),nn=g.getAttribute('normal'),out:V[]=[];const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1],u:uv?uv.getX(i):0,n:[nn.getX(i),nn.getY(i),nn.getZ(i)]});}return out;};
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};

test('wave 9 F1: the Dutch gables stand only on the street fronts; elsewhere the attic is slate with stone dormers',()=>{
 const f=frontage.hotel.features as {kind:string;x:number;z:number;n:[number,number]}[];
 const gables=f.filter(q=>q.kind==='gable');
 assert.ok(gables.length>=3,`${gables.length} gables`);
 // Re-pinned (wave 20, F1, both frontage baselines 318381d5: from the Mound the south front's attic, x 420-530 y 170-230, read as a
 // mechanical row of identical dormers; R-wv2-b: a varied run of gables and stacks): the south front carries gables too; the west face
 // still none (same assertion otherwise)
 for(const g of gables)assert.ok(g.n[1]<-.8||g.n[0]>.8||g.n[1]>.8,`a gable facing ${g.n.map(v=>v.toFixed(2))}, off the street fronts and the south front`);
 // the Mound sees the west and south faces: there the roofline is dormers and stacks
 assert.ok(f.filter(q=>q.kind==='dormer'&&(q.n[0]<-.8||q.n[1]>.8)).length>=6,'dormers on the west and south faces');
});

// Re-pinned (wave 12, F1: both frontage baseline scorers on 90b121cd and the wave-12 brief: from the Mound these plain triangular
// pediments are where R-wv2-b shows curved Dutch gables with finials): the canted bays now rise into stepped Dutch gables, still over the
// roofline (waverley-balmoral-w12 asserts the outline); the street fronts' own Dutch gables are unchanged
test('wave 9 F1: the canted bays carry big stone dormer gables, still over the roofline',()=>{
 const canted=(frontage.hotel.bayGables as {apex:number;canted:boolean;outline:[number,number][]}[]).filter(b=>b.canted);
 assert.ok(canted.length>=3);
 for(const b of canted){
  assert.ok(b.apex>P+L.gable,'over the roofline gables');
  const widths=new Set(b.outline.filter(([,y])=>y>P+L.cornice+.1&&y<b.apex-1.2).map(([x])=>x.toFixed(2)));
  assert.ok(widths.size>=3,`a Dutch gable steps in three or more times: cheek widths ${[...widths]}`);
 }
});

test('wave 9 F1: the canted bays are glazed on their splays (the window column of the facade tile, not its plain seam)',()=>{
 const facade=verts('waverley-balmoral-facade');
 const canted=(frontage.hotel.bayGables as {x:number;z:number;canted:boolean}[]).filter(b=>b.canted);
 for(const b of canted){
  const n=[-.962,.272];
  const splay=facade.filter(q=>Math.hypot(q.x-b.x,q.z-b.z)<5&&q.y>P+8&&Math.abs(q.n[0]*n[0]!+q.n[2]*n[1]!-Math.SQRT1_2)<.1);
  assert.ok(splay.length>=8,`${splay.length} splay vertices`);
  const fr=splay.map(q=>q.u-Math.floor(q.u));
  assert.ok(fr.every(u=>u>.25&&u<.75),`splay u ${[...new Set(fr.map(u=>u.toFixed(2)))]}: centred on the window at 0.5`);
 }
});

test('wave 9 F1: massive paired stacks, three cans on each shaft',()=>{
 const stacks=(frontage.hotel.features as {kind:string;sx:number;sz:number;pair:boolean}[]).filter(q=>q.kind==='stack');
 assert.ok(stacks.filter(s=>s.pair).length>=4,`${stacks.filter(s=>s.pair).length} paired stacks`);
 const cans=paint.filter(q=>is(q,0x7a6a5c));
 for(const s of stacks.filter(s=>s.pair)){
  const axes=new Set(cans.filter(q=>Math.hypot(q.x-s.sx,q.z-s.sz)<4).map(q=>`${Math.round(q.x*2)},${Math.round(q.z*2)}`));
  assert.ok(axes.size>=6,`${axes.size} can positions on a paired stack`);
 }
});

test('wave 9 F1: every stack stands on the attic\'s flat top, none hung out past the slate',()=>{
 const body=ccw(JSON.parse(readFileSync(new URL('../src/data/waverley-frontage-extra.json',import.meta.url),'utf8')).balmoralBody.ring.map((p:number[])=>[p[0],p[1]] as Pt));
 const inner=insetRing(ccw(simplifyRing(body,1.2)),L.mansardInset);
 const inside=(p:Pt)=>{let c=false;for(let i=0,j=inner.length-1;i<inner.length;j=i++){const a=inner[i]!,b=inner[j]!;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
 // the cans (their colour is the stacks' own): every one over the flat, so no stack stands out past the slate
 // Re-pinned (wave 14, F1, both frontage baselines 7f37b527: R-wv2-a2's stacks rise off the street bays' gables): a can standing on a
 // street bay's own gable (within 2.5 m in plan of the bay's wall point, inside the gable's slab) is carried by that gable, not hung
 // past the slate; every other can still over the flat, same assertion
 const onGable=(frontage.hotel.bayGables as {x:number;z:number;canted:boolean}[]).filter(b=>!b.canted);
 const cans=paint.filter(q=>is(q,0x7a6a5c)),out=cans.filter(q=>!inside([q.x,q.z])&&!onGable.some(b=>Math.hypot(q.x-b.x,q.z-b.z)<2.5));
 assert.ok(cans.length>100&&out.length===0,`${out.length} of ${cans.length} can vertices past the slate`);
});

test('wave 9 F1: string courses under the upper sills, and heavier first-floor pediments',()=>{
 const dress=BALMORAL_COLOURS.cornice;
 for(const y of [12.78,16.48,20.08])assert.ok(paint.filter(q=>is(q,dress)&&Math.abs(q.y-(P+y))<1e-3).length>=40,`a string course at P+${y}`);
 // the first-floor pediments 2.9 m wide (were 2.4), 0.55 m deep, their apex at P+12.8: the pediment's foot spans 2.9 m at P+12
 // Re-pinned (wave 13 pass 2b, F1: the pediments in the walling's sandstone, not the pale dressing; same count)
 const apex=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+12.8))<1e-3);
 assert.ok(apex.length>=40,`${apex.length} pediment apex vertices at P+12.8`);
 const foot=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+12))<1e-3);// re-pinned wave 13 pass 2b: the stone, as the apex
 assert.ok(apex.slice(0,20).every(a=>foot.some(f=>Math.abs(Math.hypot(f.x-a.x,f.z-a.z)-1.45)<.02)),'a 1.45 m half-span under each apex');
});

test('wave 9 F2: larger bartizans under taller ogee caps',()=>{
 const ax=[centre[0]+along[0]*(half[0]-.3)+back[0]*(half[1]-.3),centre[1]+along[2]*(half[0]-.3)+back[2]*(half[1]-.3)];
 const near=paint.filter(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!)<2);
 // the shaft prism's top ring, at P+turret
 const shaft=near.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.abs(q.y-(P+T.turret))<1e-3).map(q=>Math.hypot(q.x-ax[0]!,q.z-ax[1]!)).filter(r=>r<1.6);
 assert.ok(Math.max(...shaft)>=.9,`turret shaft radius ${Math.max(...shaft).toFixed(2)}`);
 const cap=near.filter(q=>is(q,BALMORAL_COLOURS.stone)&&q.y>=P+T.turret-1e-3&&Math.hypot(q.x-ax[0]!,q.z-ax[1]!)<1.2);
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): small stone caps, about the clock heads' height, for the lead onions; 1.7-2 m (was 3 m)
 const tall=Math.max(...cap.map(q=>q.y))-(P+T.turret);assert.ok(tall>=1.7&&tall<=2,`a cap ${tall.toFixed(2)} m tall`);
});

test('wave 9 F2: the clock dials win the depth test over their wall and keep a pale floor in shade (the Mound-facing dial read as dark as the shaded stone)',()=>{
 const m=(built.group.getObjectByName('waverley-balmoral-clock-dials') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 const e=m.emissive,c=m.color;
 assert.ok(e.r>=.25*c.r&&e.g>=.25*c.g&&e.b>=.25*c.b,`dial emissive ${e.toArray().map(v=>v.toFixed(2))}`);
 assert.ok(e.r<=.5*c.r,'not a lamp by day');
 assert.equal((balmoral as Record<string,unknown>).BALMORAL_DIAL_SKY,.38);
 // the cause: 430 m out the dial lost the depth test to the wall 0.06 m behind it; a polygon offset under the hands' -4 wins it
 assert.ok(m.polygonOffset&&m.polygonOffsetUnits<=-2&&m.polygonOffsetUnits>-4&&m.polygonOffsetFactor<=-2&&m.polygonOffsetFactor>-4,'a polygon offset over the wall, under the hands');
});

test('wave 9 F6: the soot varies by storey and bay together: broad patches, per-window sill streaks',()=>{
 const w=balmoral.balmoralWeathering();
 assert.match(w,/wPatch/,'a patch field over bays and storeys');
 assert.match(w,/floor\(vMapUv\.x\)/,'keyed on the bay');
 assert.match(w,/wSill/,'sill streaks per window');
});

// night: the facade trim under the cornice (string courses, bay soffits, head undersides) floodlit warm, not slate-blue
test('wave 9 night: the string courses and soffits under the cornice take the floodlit warm stone, not navy',()=>{
 const undo=lightWaverleyNight(built.group,.60),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const m=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).material as THREE.Material;
  const src={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(src as never,undefined as never);
  const code=src.fragmentShader.split('// balmoral-trim-begin')[1]!.split('// balmoral-trim-end')[0]!;
  const run=new Glsl('').snippet(code),dress=rgb(BALMORAL_COLOURS.cornice);
  const display=(c:number[])=>toSrgb(acesFilmic(c as unknown as V3,2.3)).map(v=>v*255);
  // the underside of the sill course on the North Bridge front (x 84), facing down; the sky fill as w7's probe (0.025 of the albedo)
  for(const h of [12.78,16.48,20.08]){
   const vars:Record<string,any>={vStationLampWorld:[84,P+h,-106.7],vStationLampNormal:[0,-1,0],diffuseColor:[...dress,1],vColor:[...dress],vBalmoralTrimUv:[0,0],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
   run({vars});const d=display((vars.totalEmissiveRadiance as number[]).map((c,i)=>c+dress[i]!*.025));
   assert.ok(d[0]!>=100&&d[0]!<=190&&d[0]!>d[1]!+30&&d[1]!>d[2]!,`soffit at P+${h}: ${d.map(v=>v.toFixed(0))}`);
  }
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

// last: it puts the scene's materials into their night programs
test('wave 9 night: the top of the tower shaft grades up to the corbel table under the floodlit stage, not a hard drop',()=>{
 const undo=lightWaverleyNight(built.group,.60),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const m=(built.group.getObjectByName('waverley-balmoral-tower') as THREE.Mesh).material as THREE.Material;
  const src={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(src as never,undefined as never);
  const block=(tag:string)=>{const a=src.fragmentShader.indexOf(`// ${tag}-begin`);return a<0?'':src.fragmentShader.slice(src.fragmentShader.indexOf('\n',a),src.fragmentShader.indexOf(`// ${tag}-end`,a)).replace(/^\s*#.*$/gm,'');};
  const glsl=new Glsl(''),luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!,display=(rgb:number[])=>toSrgb(acesFilmic(rgb as unknown as V3,2.3)).map(c=>255*c);
  // as night-lighting-round26's probe: the wash, the grade and the diffuse cut on a face toward Princes Street
  const stone=(h:number)=>{const albedo=[.42,.34,.24],built0=albedo.map((c,i)=>c*[1,.82,.5][i]!*.02*(.5+.5*Math.exp(-(h-25.5)/30)));
   const vars={vStationLampWorld:[55,P+loweredW55(h),-126],vStationLampNormal:[0,0,-1],vBalmoralTowerU:.42,diffuseColor:[...albedo,1],uStationLampLevel:1,uWinNight:1,totalEmissiveRadiance:[0,0,0],
    direct:albedo.map(c=>c*.10),indirect:albedo.map(c=>c*.12),towerBuiltFlood:built0};
   glsl.run(block('balmoral-tower-wash')+block('balmoral-tower-grade')+block('balmoral-tower-diffuse').replaceAll('reflectedLight.directDiffuse','direct').replaceAll('reflectedLight.indirectDiffuse','indirect'),{vars});
   return luma(display(vars.totalEmissiveRadiance.map((c,i)=>c+vars.direct[i]!+vars.indirect[i]!+built0[i]!)));};
  const low=stone(36),mid=stone(38.5),top=stone(39.6),band=stone(41.0);
  console.log('Balmoral shaft night luma',{low,mid,top,band});
  assert.ok(top>=1.3*low&&mid>low&&top>mid,'brightening up the last metres of shaft');
  assert.ok(band>top,'the corbel band still the brighter');
  assert.ok(stone(36.5)<=1.02*stone(36.4),'nothing added low on the shaft');
 }finally{glow.dispose();undo();}
});
