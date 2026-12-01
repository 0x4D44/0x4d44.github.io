// Wave 19 city C3 (Princes Street Gardens): open, clumped castle-side crowns with leaves near the eye; a specimen birch; emergent heads
// in the rock-foot belt; the cliff-foot shrubs seated; the mown lawn's broad waves taken out (web/src/waverley-city-trees.ts,
// waverley-city-ground.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {placeTrees,Footprints,inWestGardens,ROCK_FOOT,BIRCH,BIRCH_SPECIMEN,ROCK_FOOT_EMERGENT,rockFootLift,LAWN_FLAT,LAWN_EVEN} from '../src/waverley-city-ground.ts';
import {CANOPY_CLUMPS,CANOPY_OPEN,BIRCH_MOTTLE,BARK_PALETTE} from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
test.after(()=>scene.dispose());
const trees=placeTrees(T,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};
const f=(v:number)=>v.toFixed(3);

test('W19 C3: a castle-side tree\'s crown is open clumps, each lit on top, its underside shaded, the near ones leaved',()=>{
 const g=scene.group.getObjectByName('waverley-garden-crowns') as THREE.Mesh,{vertexShader:vs,fragmentShader:fs}=program(g.material as THREE.Material);
 const K=CANOPY_CLUMPS;
 assert.ok(vs.includes('W19 C3: a castle-side tree\'s clumps spread'),'in the program');
 assert.ok(vs.includes('( leafC - leafO ) * mix( 1.0, leafSpreadC, leafOpenC )')&&vs.includes(`${f(K.tall.spread)}, vLeafTall )`)&&vs.includes(`${f(K.tall.size)}, vLeafTall )`));
 // spread out, each clump smaller, the crown no wider than before: (reach x spread + size x clump) within 10% of (reach + clump)
 // landing scorer (p1): far crowns keep BASE's clump layout (loose clumps floated over the cliff), a tall crown overlaps its clumps
 assert.equal(K.spread,1);assert.equal(K.size,1);assert.ok(K.near.spread>1&&K.near.size<1&&K.tall.spread<K.near.spread&&K.tall.size>K.near.size);
 for(const [sp,sz] of [[K.near.spread,K.near.size],[K.tall.spread,K.tall.size]])assert.ok(.52*sp+.58*sz<=1.1*(.52+.58),'no wider than the placed crown');
 assert.ok(vs.includes(`smoothstep( ${f(K.near.within*.7)}, ${f(K.near.within)}, length( leafO - cameraPosition ) )`),'the near crowns opened most');
 assert.ok(fs.includes(`mix( ${f(K.gain)}, 1.0, clamp( uLeafNight, 0.0, 1.0 ) )`)&&fs.includes(`mix( 1.0, ${f(K.nearGain)}, leafNear * ( 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ) )`),'the gains by day only');
 assert.ok(fs.includes(`leafBumpK = mix( 1.0, ${f(K.bump)}, leafNear )`)&&fs.includes('* leafBumpK * ('),'the near clumps\' bump eased');
 assert.ok(fs.indexOf('leafBumpK = mix(')<fs.indexOf('* leafBumpK * ('),'set before the bump reads it');
 assert.ok(fs.includes('the world mottle (leafBreakup\'s LEAF_BREAKUP.shade) out again'),'no smear where the leaves show');
 assert.ok(fs.includes('W19 C3: a castle-side tree\'s clumps lit on top'));
 for(const v of [K.gain,K.nearGain,K.self,...K.under,...K.leaf.world,...K.leaf.shade,K.ragged,K.fray.amp,K.fray.scale])assert.ok(fs.includes(f(v)),`${v}`);
 // castle-side trees only (the same gate as the W18 night tone), never the Scott view's East Gardens
 assert.match(fs,/if \( vLeafCastle > 0\.5 \) \{/);assert.ok(CANOPY_OPEN.box[1]<-300);
 // landing scorer (p2, deliberate): the holes read as painted dabs and left pale shards, so none is cut; the near rim is cut shallower
 assert.ok(!fs.includes('vLeafSeed * 53.0'),'no holes in the clumps');
 // landing scorer (p3): no crease (the corner tilt out), no dark rim, leaves running across clumps, a fine fray a few px deep
 assert.ok(fs.includes('normal = normalize( mix( normal, normalize( vLeafN0 ), leafNear ) )'),'the near clumps untilted');
 assert.ok(fs.includes(`vLeafW / ${f(K.leaf.world[0])}`)&&K.leaf.world[0]<=.5,'world-space leaves');
 assert.ok(K.fray.amp>0&&K.fray.amp<=.3&&K.fray.amp+K.ragged*.6<1-.12,'a fray at the rim, never a hole (the cut stays inside the edge band)');
 assert.ok(K.ragged>0&&K.ragged<1&&fs.includes(`mix( 1.0, ${f(K.ragged)}, vLeafCastle *`),'a shallower rim on the near castle-side clumps');
 assert.ok(K.leaf.detailPx[0]>=6);
});

test('W19 C3: a specimen birch on the near lawn terrace: tall and narrow, pale-trunked, its top under the Castle',()=>{
 const b=trees.filter(t=>t.birch);assert.equal(b.length,1);const t=b[0];
 assert.ok(t.garden&&t.kind==='tree'&&inWestGardens(t.x,t.z),'a garden tree in West Princes Street Gardens');
 assert.ok(t.height<=BIRCH.height,'a birch\'s size, so the birch bark');
 const crowns=scene.group.getObjectByName('waverley-garden-crowns') as THREE.InstancedMesh,m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 let found=false;
 for(let i=0;i<crowns.count;i++){crowns.getMatrixAt(i,m);m.decompose(p,q,s);if(Math.hypot(p.x-BIRCH_SPECIMEN.at[0],p.z-BIRCH_SPECIMEN.at[1])>.01)continue;found=true;
  assert.ok(s.y/Math.abs(s.x)>=1.8,'the tall narrow form (TAPER.aspect)');
  assert.ok(Math.abs(p.y+s.y-(t.y+t.height))<1e-3,'its crown\'s top the tree\'s top');
  assert.ok(p.y-s.y>=t.y+(1-BIRCH_SPECIMEN.depth)*t.height-1e-3,'a bare pale trunk below the crown');
  // MEASURED from the frozen castle eye: the crown's top projects below the Castle's walls (y 350-415)
  const cam=new THREE.PerspectiveCamera(45,1280/800,.1,1e5);cam.position.set(-600,12.4,30);cam.lookAt(-595,80,372);cam.updateMatrixWorld();
  const top=new THREE.Vector3(p.x,p.y+s.y,p.z).project(cam),y=(1-top.y)*400,x=(top.x+1)*640;
  assert.ok(y>430,`top at y ${y.toFixed(0)}`);assert.ok(x>600&&x<720,`at x ${x.toFixed(0)}`);}
 assert.ok(found,'drawn with the garden crowns');
 // landing scorer (p3): the trunk a flat mid-grey post: its own paler bark, mottled in the trunks' program, and only it
 const lin=(c:number)=>((c+.055)/1.055)**2.4,lum=(r:readonly number[])=>.2126*lin(r[0])+.7152*lin(r[1])+.0722*lin(r[2]);
 assert.ok(lum(BIRCH_SPECIMEN.bark)>BIRCH_MOTTLE.from&&BARK_PALETTE.every(b=>lum(b.rgb)<BIRCH_MOTTLE.from)&&lum(BIRCH.tone)<BIRCH_MOTTLE.from,'only the specimen mottled');
 const trunks=scene.group.getObjectByName('waverley-tree-trunks') as THREE.InstancedMesh,tfs=program(trunks.material as THREE.Material).fragmentShader,c=new THREE.Color();
 assert.ok(tfs.includes('W19 C3: the specimen birch')&&tfs.includes(`step( ${BIRCH_MOTTLE.from.toFixed(3)},`));
 let pale=0;for(let i=0;i<trunks.count;i++){trunks.getMatrixAt(i,m);m.decompose(p,q,s);trunks.getColorAt(i,c);if(Math.hypot(p.x-BIRCH_SPECIMEN.at[0],p.z-BIRCH_SPECIMEN.at[1])<.01){pale++;assert.ok(.2126*c.r+.7152*c.g+.0722*c.b>BIRCH_MOTTLE.from,'its trunk the pale bark');}}
 assert.equal(pale,1);
});

test('W19 C3: some rock-foot belt crowns are emergent heads, grown upward',()=>{
 const belt=trees.filter(t=>t.kind==='wood'&&t.hung&&t.y<ROCK_FOOT_EMERGENT.below&&t.x>=ROCK_FOOT.box[0]&&t.x<=ROCK_FOOT.box[1]&&t.z>=ROCK_FOOT.box[2]&&t.z<=ROCK_FOOT.box[3]);
 const lifted=belt.filter(t=>rockFootLift(t)>1);
 assert.ok(belt.length>40,`${belt.length} belt trees`);
 assert.ok(lifted.length>=.12*belt.length&&lifted.length<=.35*belt.length,`${lifted.length} of ${belt.length} emergent`);
 for(const t of lifted){const k=rockFootLift(t);assert.ok(k>=ROCK_FOOT_EMERGENT.lift[0]&&k<=ROCK_FOOT_EMERGENT.lift[1]);}
 assert.ok(ROCK_FOOT_EMERGENT.lift[1]<=1.3&&ROCK_FOOT_EMERGENT.aspect<=1.3,'heads that stay one mass on the rock (landing scorer p1)');
 // nothing else lifts: not the gardens, not the shrubs
 assert.ok(trees.filter(t=>!belt.includes(t)).every(t=>rockFootLift(t)===1));
});

test('W19 C3: the rock-foot shrub bank is seated: each shrub sunk below the lowest ground under its crown',()=>{
 const B=ROCK_FOOT.bank,bank=trees.filter(t=>t.tone===B.tone);assert.ok(bank.length>=60,`${bank.length}`);
 for(const t of bank){let low=Infinity;for(let i=0;i<8;i++){const a=i*Math.PI/4;low=Math.min(low,T.heightAt(t.x+Math.cos(a)*t.crown*B.seat,t.z+Math.sin(a)*t.crown*B.seat));}
  assert.ok(t.y<=Math.min(low,T.heightAt(t.x,t.z))-B.drop*t.height+1e-6,`shrub at ${t.x.toFixed(1)}, ${t.z.toFixed(1)} sits ${(t.y-low).toFixed(2)} m over its lowest ground`);}
 assert.ok(B.seat>=B.sink&&B.drop>0&&B.drop<.5,'sunk, never buried');
});

test('W19 C3: a mown lawn near the eye loses its broad tone waves, the stripes kept; the path edge crisper',()=>{
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,fs=program(cover.material as THREE.Material).fragmentShader,L=LAWN_FLAT;
 assert.ok(fs.includes('W19 C3: the lawn\'s broad tone waves taken out'));
 assert.ok(fs.includes('lawnLocal = dot( c0, lawnY )')&&fs.includes(`textureLod( map, vMapUv, ${f(L.wide)} )`));
 assert.ok(fs.includes(`${f(L.flat)} * crispLawn`),'only on the mown lawn near the eye');
 assert.ok(fs.includes(`crispLawn = smoothstep( 0.0, ${f(L.reach)}, crispNear )`)&&L.reach>0&&L.reach<=.5,'out to the far part of the near lawn, inside the crisp range');
 // the wide mip spans the broad patches (LAWN.patch 18 m, up to 1.2 x across); the stripes keep a subtle share of their contrast
 assert.ok(2**L.wide>=36,'patches averaged');assert.ok(L.flat>=.5,'stripes subtle');
 // the lawn lit nearer one even sheet (own capture p1e: the facets' light the rest of the bands), still under 1 (W18)
 assert.ok(LAWN_EVEN.even>=.9&&LAWN_EVEN.even<1);
 assert.ok(L.clamp[0]>=.75&&L.clamp[1]<=1.3&&L.flat<1);
 assert.ok(fs.includes(`w = max( fwidth( k0 ), 1e-3 ) * ${f(L.soft)}`)&&L.soft<1.5,'a narrower edge band than GROUND_CRISP.soft');
});
