// Waverley wave 32, city (C3; both city baselines on 8c4c42f5): the castle view's park crowns hung low, broken into lit masses and shaded
// hollows, over a lawn-edge shrub band in flower; the Scott view's lawn keeping faint near mown bands, its near path flowing into the
// branch, and its East crowns' clump rims round and frayed (web/src/waverley-city-ground.ts CROWN_LOW via crownLow, SHRUB_BLOOM,
// LAWN_MOWN_EAST_NEAR, SCOTT_PATH_TRIM; waverley-city-trees.ts CROWN_LOW, CROWN_LOBES_TONE, LEAF_BLOOM, EAST_RIM).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as Tr from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
after(()=>scene.dispose());
const X=(o:unknown)=>o as Record<string,unknown>;
const trees=G.placeTrees(T,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const program=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);return m;};

test('W32 C3: a castle-side park crown reaches down to a fifth of its tree, its top held',()=>{
 const L=X(Tr).CROWN_LOW as typeof Tr.CROWN_LOW|undefined;assert.ok(L,'CROWN_LOW');
 assert.ok(L.foot>=.15&&L.foot<=.3&&L.park<L.foot,'CROWN_LOW.foot, .park (pass 2: the park trees down to the shrub bank)');
 // a broad crown (the w31 belt's flat heads): centre 11.6, half-height 5.8 over ground 0 on a 20 m tree
 const r=Tr.crownLow(11.6,5.8,0,20);assert.ok(r.h>5.8,'deepened');
 assert.ok(Math.abs(r.c+L.top*r.h-(11.6+L.top*5.8))<1e-9,'its top held');
 assert.ok(Math.abs(r.c-L.bottom*r.h-L.foot*20)<1e-9,'its clumps down to the foot');
 // a crown already reaching lower is left alone
 assert.deepEqual(Tr.crownLow(8,8,0,20),{h:8,c:8});
 // drawn: every park tree (BELT_CANOPY) in the garden crowns' draw reaches its foot
 const parks=trees.filter(t=>t.canopy),m=mesh('waverley-garden-crowns') as THREE.InstancedMesh,M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 let n=0,deep=0;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);const t=parks.find(t=>Math.hypot(t.x-p.x,t.z-p.z)<1e-3);if(!t)continue;n++;
  assert.ok(p.y-L.bottom*s.y<=t.y+L.foot*t.height+1e-3,`park tree at (${t.x.toFixed(0)}, ${t.z.toFixed(0)}): clumps from ${(p.y-L.bottom*s.y-t.y).toFixed(1)} m of ${t.height.toFixed(1)}`);
  // pass 2: the non-broad park crowns hang to the shrub bank, among them the two the scorer saw bare at x 1085-1095 and x 1160
  const low:boolean=p.y-L.parkBottom*s.y<=t.y+L.park*t.height+1e-3;if(low)deep++;
  if([[-703,265.1],[-728.5,277.7]].some(([x,z])=>Math.hypot(t.x-x,t.z-z)<1))assert.ok(low,`named park tree at (${t.x.toFixed(0)}, ${t.z.toFixed(0)})`);}
 assert.ok(deep>=.6*n,`${deep} of ${n} park crowns to the shrub bank`);
 assert.equal(n,parks.length);
});

test('W32 C3: a castle-side crown\'s clumps take lit masses and shaded hollows by day',()=>{
 const K=X(Tr).CROWN_LOBES_TONE as typeof Tr.CROWN_LOBES_TONE|undefined;assert.ok(K,'CROWN_LOBES_TONE');
 assert.ok(K.lit>1&&K.shade<1&&(K.lit+K.shade)/2>.9&&(K.lit+K.shade)/2<1.05,'the canopy\'s mean tone about kept');
 const sh=program(mesh('waverley-garden-crowns').material as THREE.Material);
 // W34 C3 re-pin (deliberate; both dc25aa63 city baselines: flat cut-out ovals): the lobe tone runs across the clumps, not one tone a disc
 assert.ok(sh.fragmentShader.includes(`leafNoise( vLeafW / ${K.cell.toFixed(3)} + 5.7 )`)&&!sh.vertexShader.includes('vLeafLobe'),'a lobe across the clumps');
 const fs=sh.fragmentShader,at=fs.indexOf('W32 C3: the crown\'s lit masses');
 assert.ok(at>fs.indexOf('if ( vLeafCastle > 0.5 ) {'),'castle-side crowns only');
 assert.ok(fs.slice(at,at+600).includes('1.0 - clamp( uLeafNight, 0.0, 1.0 )'),'by day only');
});

test('W32 C3: the lawn-edge shrubs part in flower, flecked in their own draw, their leaf tone kept (W28 pass 2)',()=>{
 const B=X(G).SHRUB_BLOOM as typeof G.SHRUB_BLOOM|undefined;assert.ok(B,'SHRUB_BLOOM');
 const band=trees.filter(t=>t.tone===G.GARDEN_FOOT.band.tone),bloom=trees.filter(t=>t.bloom!==undefined);
 assert.ok(bloom.length>=.35*band.length,`${bloom.length} in flower`);
 assert.ok(bloom.every(t=>t.tone===G.GARDEN_FOOT.band.tone||t.tone===G.ROCK_FOOT.bank.tone),'only the rhododendron and rock-foot banks');
 assert.ok(bloom.filter(t=>t.tone===G.ROCK_FOOT.bank.tone).every(t=>t.y<G.GARDEN_FOOT.band.to+1e-6),'the rock-foot bank\'s lowest only');
 const m=mesh('waverley-bloom-shrubs') as THREE.InstancedMesh;assert.equal(m.count,bloom.length);
 const c=new THREE.Color();for(let i=0;i<m.count;i++){m.getColorAt(i,c);const t=G.GARDEN_FOOT.band.tone,r=G.ROCK_FOOT.bank.tone;
  assert.ok([t,r].some(k=>Math.abs(c.r-k[0]*.85)<1e-4&&Math.abs(c.g-k[1]*.85)<1e-4),'the dark leaf tone');}
 const L=X(Tr).LEAF_BLOOM as typeof Tr.LEAF_BLOOM|undefined;assert.ok(L,'LEAF_BLOOM');
 assert.ok(L.area<=.2&&L.tone.every(v=>v>.8)&&L.pink.every(v=>v>.8)&&L.pink[0]>L.pink[1]&&L.peak<1,'cream and pale pink heads, moderate contrast');
 // pass 2 (landing scorer, w32 p1): heads clustered on one octave about a metre across (3-6 px at 150-200 m), not 1-3 px salt
 assert.ok(L.cell>=.8&&L.cell<=1.3,'LEAF_BLOOM.cell');
 // the shrubs' leaves lifted by day toward R-wv3-a's band (0.73 of the lawn; the capture's band 35 against the lawn's 89)
 assert.ok(L.lift>=2.5&&L.lift<=4.5&&L.tint[1]>L.tint[2],'LEAF_BLOOM.lift, .tint');
 const fs=program(m.material as THREE.Material).fragmentShader;
 assert.ok(fs.includes('W32 C3: the shrubs\' sunlit mid-green leaves by day, and blossom heads over them (LEAF_BLOOM)')&&fs.includes('float bloomDay = 1.0 - clamp( uLeafNight, 0.0, 1.0 );')&&fs.includes(`diffuseColor.rgb *= mix( vec3( 1.0 ), ${L.lift.toFixed(3)} *`),'lifted and flowering, by day only');
 assert.ok(!program(mesh('waverley-tree-crowns').material as THREE.Material).fragmentShader.includes('LEAF_BLOOM'),'not the other crowns');
});

test('W32 C3: the East lawn keeps faint mown bands near the Scott eye',()=>{
 const N=X(G).LAWN_MOWN_EAST_NEAR as typeof G.LAWN_MOWN_EAST_NEAR|undefined;assert.ok(N,'LAWN_MOWN_EAST_NEAR');
 // the lead's 8-12% alternation (W26 pass 2): (1 + a) / (1 - a) for a = east.amp x keep
 const a=G.LAWN_MOWN.east.amp*N.keep;assert.ok((1+a)/(1-a)>=1.08&&(1+a)/(1-a)<=1.14,`alternation ${((1+a)/(1-a)).toFixed(3)}`);
 assert.ok(N.px[0]<N.px[1]&&N.px[1]<G.LAWN_MOWN.east.near[0],'faded again by the eye');
 const fs=program(mesh('waverley-ground-cover').material as THREE.Material).fragmentShader;
 assert.ok(fs.includes('float mownSq0 = mownSq;')&&fs.indexOf('float mownSq0 = mownSq;')<fs.indexOf('mownSq = mix( 0.5, mownSq, smoothstep('),'the band kept before the near fades');
 assert.ok(fs.includes(`mownSq = mix( mownSq, 0.5 + ( mownSq0 - 0.5 ) * ${N.keep.toFixed(3)}, mownEastN *`),'East only, after them');
});

test('W32 C3: the Scott view\'s near path flows into its branch; the stretch past it is not drawn',()=>{
 const P=X(G).SCOTT_PATH_TRIM as typeof G.SCOTT_PATH_TRIM|undefined;assert.ok(P,'SCOTT_PATH_TRIM');
 const segs=G.gardenPathSegments(),F=G.SCOTT_PATH_BRANCH.from;
 const on=(x:number,z:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
 const inside=(x:number,z:number)=>Math.min(on(x,z,F,P.corner),on(x,z,P.corner,P.until))<.5&&Math.hypot(x-F[0],z-F[1])>.1;
 // MEASURED on 8c4c42f5 (Node): the near leg to (-144.6, -23.2) and the corner's three curve pieces to (-127.7, -29.5) were drawn
 // W33 re-pin (deliberate; the stub still named on fe31e32c): the branch now leaves tangent to the near path's line (SCOTT_PATH_BRANCH.via
 // on it), so its own first piece runs along the trimmed line's start; the branch's pieces are skipped, every other segment checked as before
 const B=G.SCOTT_PATH_BRANCH,bq=(t:number)=>[0,1].map(k=>(1-t)*(1-t)*B.from[k]+2*(1-t)*t*B.via[k]+t*t*B.to[k]);
 const branch=(ax:number,az:number,bx:number,bz:number)=>Array.from({length:B.steps},(_,k)=>[bq(k/B.steps),bq((k+1)/B.steps)]).some(([p,q])=>Math.hypot(ax-p[0],az-p[1])<1e-6&&Math.hypot(bx-q[0],bz-q[1])<1e-6);
 for(const [ax,az,bx,bz]of segs.filter(s=>!branch(...s)))assert.ok(!(inside(ax,az)&&inside(bx,bz))&&!inside((ax+bx)/2,(az+bz)/2),`segment (${ax.toFixed(1)}, ${az.toFixed(1)})-(${bx.toFixed(1)}, ${bz.toFixed(1)}) on the trimmed stretch`);
 const ends=segs.filter(([ax,az,bx,bz])=>Math.hypot(ax-F[0],az-F[1])<1e-6||Math.hypot(bx-F[0],bz-F[1])<1e-6);
 assert.equal(ends.length,2,'the near path and the branch meet at its start');
 // W33 re-pin (deliberate; both city baselines on fe31e32c still name the stub, x 1000-1070, y 730-770, and the far leg's crest crossing
 // drew a grey hook off its tip): the far leg is no longer drawn from the crest; waverley-city-w33-gardens.test.ts pins its removal
 assert.ok(!segs.some(([ax,az,bx,bz])=>Math.hypot(ax-P.until[0],az-P.until[1])<.1&&Math.hypot(bx-P.until[0],bz-P.until[1])>.1&&Math.hypot(bx+121.2,bz+32.2)<.1),'the far leg not drawn from the crest (W33)');
});

test('W32 C3: an East crown\'s clump rims stay inside their quads, round, and fray further out',()=>{
 const E=X(Tr).EAST_RIM as typeof Tr.EAST_RIM|undefined;assert.ok(E,'EAST_RIM');
 assert.ok(E.max<1&&E.inset>0&&E.grow>1&&E.grow<1.3,'EAST_RIM');
 const sh=program(mesh('waverley-tree-crowns').material as THREE.Material);
 assert.ok(sh.vertexShader.includes(`leafK *= mix( 1.0, ${E.grow.toFixed(3)}, vLeafEast );`),'the clumps grown');
 assert.ok(sh.fragmentShader.includes(`leafE = mix( leafE, min( leafE - ${E.inset.toFixed(3)}, ${E.max.toFixed(3)} - length( vLeafUV ) ), vLeafEast );`),'inside the quad');
 assert.ok(sh.fragmentShader.indexOf('leafE = mix( leafE, min(')<sh.fragmentShader.indexOf('leafAlpha = clamp( 0.5 + leafE /'),'before the coverage ramp');
 assert.ok(sh.fragmentShader.includes('W32 C3: the East crowns\' far clumps frayed too'),'frayed further out');
});
