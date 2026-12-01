// Wave 8 city fabric (C2, C3, C5): the crowns as clouds of leaf clumps turned to the eye, light trunks, crisp lawn and path edges near
// the eye, the Scott Monument's stages open to the sky with sunlit soot, and each block's own window rhythm.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as City from '../src/waverley-city.ts';
import * as Trees from '../src/waverley-city-trees.ts';
import * as Ground from '../src/waverley-city-ground.ts';
import {rectangleOf} from '../src/waverley-city-roofs.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import cityFile from '../src/data/waverley-city.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
test.after(()=>scene.dispose());
const T=Trees as Record<string,unknown>,C=City as Record<string,unknown>,G=Ground as Record<string,unknown>;
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};
const rim=(fs:string,m:THREE.Material)=>{ // W20 C3 re-pin (deliberate; lead ruling re-ruling W4 pass 3 for this rim, after G/scores/waverley-w20-gardens-p1-cmp-score.md
  // found no band, wedge or dot pattern in the panorama at 2-6x and credited the soft rim): the one cut is the leaf clump's rim, now a
  // coverage ramp at most LEAF_SOFT.px (about 2 px) wide, only on clumps LEAF_SOFT.radiusPx[0] px across or more; a far, small clump keeps the
  // hard cut (its ramp floored at 1e-3 px: coverage 0 or 1, no alpha); the alpha written is that ramp's and nothing else
  const L=(T as unknown as {LEAF_SOFT:{px:number;radiusPx:readonly [number,number]}}).LEAF_SOFT,f=(v:number)=>v.toFixed(3);
  assert.ok(L.px>0&&L.px<=2.5&&L.radiusPx[0]>=3&&L.radiusPx[1]>L.radiusPx[0],'a bounded rim, near clumps only');
  assert.match(fs,/float leafE = 1\.0 - leafR \+ leafDetail \* [0-9.]+ \* \( leafCut - 0\.5 \) - [0-9.]+;/);
  assert.ok(fs.includes(`leafAlpha = clamp( 0.5 + leafE / ( max( ${f(L.px)} * smoothstep( ${f(L.radiusPx[0])}, ${f(L.radiusPx[1])}, 1.0 / leafPx ), 1e-3 ) * leafPx ), 0.0, 1.0 );`),'the bounded ramp');
  assert.equal(fs.match(/discard;/g)?.length??0,1);assert.ok(fs.includes('if ( leafAlpha <= 0.0 ) discard;'));
  assert.equal(fs.match(/diffuseColor\.a \*=/g)?.length??0,1);assert.ok(fs.includes('diffuseColor.a *= leafAlpha;'),'the only alpha write is the rim ramp');
  assert.equal(fs.match(/leafAlpha = /g)?.length??0,2,'leafAlpha set only at its declaration (1.0) and by the ramp');
  assert.ok(m.alphaToCoverage&&m.blending===THREE.CustomBlending&&m.blendSrcAlpha===THREE.ZeroFactor&&m.blendDstAlpha===THREE.OneFactor,'coverage through the rim only; the frame alpha kept');
 };
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};

test('W8 C3: every Waverley crown is a cloud of leaf clumps turned to the eye, two faces a clump, its outline cut only where it is big on screen',()=>{
 const S=T.LEAF_SPRITES as {tree:number;wood:number;garden:number}|undefined;assert.ok(S,'LEAF_SPRITES');
 for(const [name,n]of [['waverley-tree-crowns',S.tree],['waverley-wood-crowns',S.wood],['waverley-garden-crowns',S.garden]] as const){
  const m=scene.parts.buildings.getObjectByName(name) as THREE.InstancedMesh,g=m.geometry;
  assert.ok(g.getAttribute('leafCorner'),`${name}: leafCorner`);assert.equal(g.index!.count/3,2*n,`${name}: two faces a clump`);
  // every corner of a clump's quad holds the clump's centre: the quad is spread in the program, facing the eye
  const p=g.getAttribute('position');for(let i=0;i<p.count;i+=4)for(let k=1;k<4;k++)assert.equal(p.getX(i+k),p.getX(i),`${name}: one centre a clump`);
  assert.ok(g.boundingSphere&&g.boundingSphere.radius>=1.2,'bounded past the clumps\' centres');
  const sh=program(m.material as THREE.Material);
  assert.match(sh.vertexShader,/inverse\( leafMI \)/);assert.match(sh.vertexShader,/viewMatrix\[ 0 \]\[ 0 \]/);
  // the cut fades with the clump's size on screen (fwidth), so a far crown is a clean disc: no speckle
  assert.match(sh.fragmentShader,/leafDetail = 1\.0 - smoothstep/);rim(sh.fragmentShader,m.material as THREE.Material); // W20 C3 re-pin (see rim): the cut is the bounded coverage ramp
 }
 // fewer faces than the lobed crowns (60 / 20 / 80 a crown before)
 assert.ok(S.tree*2<60&&S.wood*2<20&&S.garden*2<80);
});

test('W8 C3: the trunks take a bark palette with pale birch among the grey-brown',()=>{
 const t=scene.parts.buildings.getObjectByName('waverley-tree-trunks') as THREE.InstancedMesh;assert.ok(t.instanceColor,'trunk colours');
 const c=new THREE.Color(),tones=new Map<string,number>();for(let i=0;i<t.count;i++){t.getColorAt(i,c);const k=c.getHexString();tones.set(k,(tones.get(k)??0)+1);}
 // re-pinned W12 C3: a birch's trunk takes BIRCH.tone (waverley-city-ground.ts), a weathered grey, so there is one tone more than the palette
 // re-pinned W19 C3 (deliberate, still exact): the specimen birch (BIRCH_SPECIMEN, waverley-city-ground.ts) takes its own paler bark
 // (the wave-19 landing scorer: a flat mid-grey post), one tone more again
 assert.equal(tones.size,(T.BARK_PALETTE as readonly unknown[]).length+2);
 const pale=[...tones.entries()].filter(([k])=>new THREE.Color('#'+k).getHSL({h:0,s:0,l:0}).l>.4).reduce((s,[,n])=>s+n,0);
 assert.ok(pale>t.count*.05&&pale<t.count*.25,`${pale} pale trunks of ${t.count}`);
 // pass 2: after dark the trunks fall to a dark grey with the crowns (the night level, 0 by day)
 const sh=program(t.material as THREE.Material);assert.ok(((sh as unknown as {uniforms:Record<string,unknown>}).uniforms).uBarkNight,'uBarkNight');
 assert.match(sh.fragmentShader,/clamp\( uBarkNight, 0\.0, 1\.0 \)/);assert.ok((T.BARK_NIGHT as {night:number}).night<=.35);
});

test('W8 C3: Waverley\'s ground cover crisps its grass-path edges and lawn stripes near the eye; Perth\'s cover is not touched',()=>{
 const cover=scene.parts.buildings.getObjectByName('waverley-ground-cover') as THREE.Mesh,m=cover.material as THREE.MeshLambertMaterial;
 assert.ok(m.customProgramCacheKey().includes('waverley-ground-crisp'));
 const sh=program(m),K=G.GROUND_CRISP as {near:number;far:number;bare:number;lawn:number};
 assert.match(sh.fragmentShader,new RegExp(`smoothstep\\( ${K.near.toFixed(3)}, ${K.far.toFixed(3)}, length\\( vCrispW - cameraPosition \\) \\)`));
 // pass 2: no hard pick of one sample (it tore the edge): the edge is a smoothstep over a screen-space width
 assert.match(sh.fragmentShader,/mix\( bare, grass, smoothstep\( 0\.5 - w, 0\.5 \+ w, k0 \) \)/);assert.match(sh.fragmentShader,/w = max\( fwidth\( k0 \)/);
 assert.doesNotMatch(sh.fragmentShader,/if \( g1 > gh \)/);assert.ok(K.bare<K.lawn);
});

test('W8 C2: each Scott tier stage is open: a level line through a lancet crosses the whole stage without meeting its stone',()=>{
 const built=City.buildWaverleyCityLandmarks(flat);
 try{
  const scott=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh;scott.updateMatrixWorld(true);
  const spire=cityFile.scott.parts.find(p=>p.id===City.SCOTT_SPIRE)!,ring=spire.ring.map(q=>[q[0],q[1]] as [number,number]);
  const cx=ring.reduce((s,q)=>s+q[0],0)/ring.length,cz=ring.reduce((s,q)=>s+q[1],0)/ring.length;
  const O=C.SCOTT_OPEN as {width:number;core:number}|undefined;assert.ok(O,'SCOTT_OPEN');
  const rc=new THREE.Raycaster();let open=0,y=spire.height-spire.roofHeight;
  for(const t of City.SCOTT_TIERS){const r=rectangleOf(ring.map(q=>[cx+(q[0]-cx)*t.scale,cz+(q[1]-cz)*t.scale] as [number,number])),v=[-r.u[1],r.u[0]];
   const G2=City.SCOTT_GALLERY,lw=(2*r.L*O.width-(G2.lancets-1)*G2.mullion)/G2.lancets,s=-r.L*O.width+lw/2,mid=(y+t.top)/2;
   // from 20 m out on one long face, through the first lancet's middle, level, to 20 m out the other side
   const from=new THREE.Vector3(r.c[0]+r.u[0]*s+v[0]*(r.W+20),mid,r.c[1]+r.u[1]*s+v[1]*(r.W+20));rc.set(from,new THREE.Vector3(-v[0],0,-v[1]));rc.far=2*r.W+40;
   // only stone within the stage's own plan counts (the ledge's pinnacles stand outside its walls)
   const inStage=rc.intersectObject(scott,false).filter(h=>Math.abs((h.point.x-r.c[0])*v[0]+(h.point.z-r.c[1])*v[1])<=r.W+.05);
   if(!inStage.length)open++;y=t.top;}
  assert.equal(open,City.SCOTT_TIERS.length,`${open} of ${City.SCOTT_TIERS.length} stages open`);
 }finally{built.dispose();}
 const S=C.SCOTT_SOOT as {sun?:number;lift?:number;dark:readonly number[]};assert.ok((S.sun??1)>1.2,'the sunlit stone stands out');
 // pass 3 (scorer: pass 2's darker base tone took the body to 0.03 of the Balmoral's facade, R-wv3-b 0.56): lit stone under the
 // soot, the soot in the streaks; never darker than W7's (.38/.355/.34)
 // wave 9 re-pin (deliberate): the p3 scorer measured 2.8 at 1.22 of the Balmoral's facade (R-wv3-b about 0.6); 1.15 lands 0.6
 // wave 18 re-pin (deliberate): both 7a84404b city scorers read the body lighter than R-wv3-b's sooted stone against its cloud sky
 // (median 66 at 1.15); 0.9 lands 54, still lifted from W7's soot by the sun and sky gains, so the floor is 0.85, not 1
 assert.ok((S.lift??1)>=.85&&(S.lift??1)<1.5,'the stone lifted, short of the Balmoral');assert.ok(S.dark[0]>=.38-1e-9,'the soot no darker than W7\'s');
 // W16 re-pin (deliberate): the day lift may carry SCOTT_UPPER's height ramp (both scorers: the upper stages near-black); still gated
 // on the night level as a whole (w16 p3: the ramp's peak may itself fade back over the spire, SCOTT_UPPER.tip)
 assert.match(program((scene.parts.buildings.getObjectByName('waverley-scott-monument') as THREE.Mesh).material as THREE.Material).fragmentShader,/return mix\( [0-9.]+( \* mix\( 1\.0, ([0-9.]+|mix\( [0-9.]+, [0-9.]+, smoothstep\( [0-9.]+, [0-9.]+, p\.y \) \)), smoothstep\( [0-9.]+, [0-9.]+, p\.y \) \))?, 1\.0, clamp\( uScottNight, 0\.0, 1\.0 \) \) \* mix\( vec3/);
 const m=(scene.parts.buildings.getObjectByName('waverley-scott-monument') as THREE.Mesh).material as THREE.Material;
 assert.match(program(m).fragmentShader,/reflectedLight\.directDiffuse \*= /);
});

test('W8 C5: each windowed block keeps its own bay and storey (FACADE_RHYTHM), the Old Town\'s narrower and lower',()=>{
 const F=C.FACADE_RHYTHM as {map:readonly number[];old:{bay:readonly number[];storey:readonly number[]};new:{bay:readonly number[];storey:readonly number[]}}|undefined;assert.ok(F,'FACADE_RHYTHM');
 assert.ok(F.old.bay[1]<=F.new.bay[1]&&F.old.storey[1]<=F.new.storey[0]+.01,'the Old Town narrower and lower');
 const rhythm=C.facadeRhythm as (id:string,old:boolean)=>{u:number;v:number;shift:number};
 const us=new Set(data.buildings.slice(0,200).map(b=>rhythm(b.id,false).u.toFixed(2)));assert.ok(us.size>=20,`${us.size} bay widths`);
 // in the built walls: a block's u runs at its own rate along a wall (metres x map bay / own bay)
 const b=data.buildings.find(b=>!b.minHeight&&b.outer.length===4&&b.height>10&&!b.tags['building:part']&&(b.tags.building??'')==='yes')!;
 const part=City.buildWaverleyCity({buildings:[b]},flat);
 try{const w=part.group.getObjectByName('waverley-building-walls') as THREE.Mesh,p=w.geometry.getAttribute('position'),uv=w.geometry.getAttribute('uv');
  const r=rhythm(b.id,b.outer.reduce((s,q)=>s+q[1],0)/b.outer.length>City.OLD_TOWN_Z);
  // re-pinned deliberately in W15 pass 2 (landing scorer, w15 p1: a window cut at a wall's corner): each face now fits whole bays at
  // its rhythm's rate (faceCols, waverley-city.ts FACE_COLS), so the rate checked is the fitted one; same tolerance
  const len=Math.hypot(p.getX(1)-p.getX(0),p.getZ(1)-p.getZ(0)),fit=(City.faceCols as (l:number,ru:number)=>{u:number})(len,r.u).u;
  assert.ok(Math.abs((uv.getX(1)-uv.getX(0))-len*fit)<1e-3,'u along the wall at the block\'s fitted rate');
  assert.ok(Math.abs(fit/r.u-1)<=.5,`the fitted bay within half the block's own (${(fit/r.u).toFixed(2)})`);
 }finally{part.dispose();}
});
