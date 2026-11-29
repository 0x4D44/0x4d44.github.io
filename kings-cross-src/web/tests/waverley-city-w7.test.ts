// Wave 7 city (C2, C3, the castle view's near wall): party walls left out, the leaves' light against the sun, the castle bank's larger
// trees and broader shrub band, lawns striped once (not crossed by the lawn they sit in), and the Scott Monument's gallery walks and soot.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {LANDUSE,Footprints,placeTrees,GARDEN_BANK,mownLawns} from '../src/waverley-city-ground.ts';
import * as Ground from '../src/waverley-city-ground.ts';
import * as City from '../src/waverley-city.ts';
import * as Trees from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
test.after(()=>scene.dispose());
const G=Ground as Record<string,unknown>,C=City as Record<string,unknown>,T=Trees as Record<string,unknown>;
const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
const trees=placeTrees(scene.terrain,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const bankRing=LANDUSE.areas.grass.find(rs=>pip(...GARDEN_BANK.at,rs[0]))![0];

test('W7: a party wall no higher than its neighbour\'s eave is left out (the castle view\'s near-black wall, way/311099155 on way/311099112)',()=>{
 const flat={heightAt:()=>10.7,rangeUnder:()=>({min:10.7,max:10.7,mean:10.7})};
 const pair=City.buildWaverleyCity({buildings:data.buildings.filter(b=>b.id==='way/311099112'||b.id==='way/311099155')},flat);
 // the shared edge (-602.1, 21.4) to (-597.9, 35); way/311099155 (LiDAR 17 m) stands under way/311099112 (LiDAR 23 m)
 const onEdge=(x:number,z:number)=>Math.abs((x+602.1)*13.6-(z-21.4)*4.2)/Math.hypot(13.6,4.2)<.05&&z>21.3&&z<35.1;
 const walls=pair.group.getObjectByName('waverley-building-walls') as THREE.Mesh,p=walls.geometry.getAttribute('position'),ix=walls.geometry.index!;
 const shared:number[]=[];
 for(let t=0;t<ix.count;t+=3){const v=[0,1,2].map(k=>ix.getX(t+k));if(v.every(k=>onEdge(p.getX(k),p.getZ(k))))shared.push(Math.max(...v.map(k=>p.getY(k))));}
 // only the taller block's own wall is left on the edge (seen from the east over the lower roof); the lower block's, which faced the eye, is gone
 assert.equal(shared.length,2,`${shared.length} wall triangles on the shared edge`);
 assert.ok(shared.every(y=>y>10.7+20),'the one left is the 23 m block\'s');
 pair.dispose();
 // alone, each block keeps every wall
 const alone=City.buildWaverleyCity({buildings:data.buildings.filter(b=>b.id==='way/311099155')},flat);
 const w=alone.group.getObjectByName('waverley-building-walls') as THREE.Mesh,q=w.geometry.getAttribute('position'),jx=w.geometry.index!;
 let own=0;for(let t=0;t<jx.count;t+=3)if([0,1,2].every(k=>onEdge(q.getX(jx.getX(t+k)),q.getZ(jx.getX(t+k)))))own++;
 assert.equal(own,2,'the block alone has its west wall');alone.dispose();
});

test('W7 C3: the crowns take light through the leaves on the side turned from the sun (LEAF_GLOW), scaled by the sun',()=>{
 const L=T.LEAF_GLOW as {share:number;tint:readonly number[]}|undefined;assert.ok(L,'LEAF_GLOW');
 assert.ok(L.share>=.3&&L.share<=.8,'a share of the sun, not a lamp');assert.ok(L.tint[1]>L.tint[0]&&L.tint[2]<.7,'yellow-green, the blue lost');
 for(const name of ['waverley-tree-crowns','waverley-wood-crowns']){
  const m=(scene.parts.buildings.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
  const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);
  assert.match(sh.fragmentShader,/directionalLights\[ 0 \]\.color \* BRDF_Lambert/,name);
  assert.ok(sh.fragmentShader.indexOf('leafBack')>sh.fragmentShader.indexOf('#include <lights_fragment_end>'),'after the lights');
 }
});

test('W7 C3: the castle bank\'s trees are larger and of mixed height (R-wv3-a), the shrub band broad enough to meet',()=>{
 const steep=(x:number,z:number)=>Ground.slopeOf(scene.terrain,x,z)>=GARDEN_BANK.minSlope;
 const bank=trees.filter(t=>t.kind==='wood'&&pip(t.x,t.z,bankRing)&&t.z>=100&&steep(t.x,t.z)&&!LANDUSE.areas.wood.some(w=>pip(t.x,t.z,w[0])));
 assert.ok(bank.length>=80,`${bank.length} bank trees`);
 const h=bank.map(t=>t.height).sort((a,b)=>a-b),q=(f:number)=>h[Math.floor(f*(h.length-1))];
 assert.ok(q(.9)>=17,`the tall tenth ${q(.9).toFixed(1)} m`);assert.ok(q(.9)-q(.1)>=7,`heights ${q(.1).toFixed(1)} to ${q(.9).toFixed(1)} m: mixed`);
 const wide=bank.filter(t=>t.crown>=7).length;assert.ok(wide>=.25*bank.length,`${wide} of ${bank.length} crowns 7 m or more in radius`);
 const B=G.SHRUB_BAND as {size:readonly [number,number]};
 const shrubs=trees.filter(t=>t.kind==='scrub'&&pip(t.x,t.z,bankRing)&&t.height>=B.size[0]-1e-6&&t.height<=B.size[1]+1e-6);
 const meet=shrubs.filter(s=>shrubs.some(o=>o!==s&&Math.hypot(o.x-s.x,o.z-s.z)<s.crown+o.crown)).length;
 assert.ok(meet>=.7*shrubs.length,`${meet} of ${shrubs.length} shrubs meet a neighbour`);
});

test('W7 C3: a lawn mapped inside a mown lawn is striped once, by itself (East Princes Street Gardens\' crossed stripes)',()=>{
 const inner=G.innerLawns as ((l:ReturnType<typeof mownLawns>)=>number[][])|undefined;assert.ok(inner,'innerLawns');
 const lawns=mownLawns(),kids=inner(lawns),ctr=lawns.map(([o])=>[o.reduce((s,p)=>s+p[0],0)/o.length,o.reduce((s,p)=>s+p[1],0)/o.length]);
 // the big East Gardens lawn holds the smaller lawns at (-200, 0)
 const big=lawns.findIndex(([o])=>pip(-200,0,o)&&lawns.some(([p],j)=>p!==o&&pip(ctr[j][0],ctr[j][1],o)));assert.ok(big>=0);
 assert.ok(kids[big].length>=5,`${kids[big].length} lawns inside it`);
 for(const [i,ks]of kids.entries())for(const k of ks){assert.ok(pip(ctr[k][0],ctr[k][1],lawns[i][0]));
  // direct only: no lawn listed is inside another listed one (else the even-odd clip would stripe it again)
  assert.ok(!ks.some(m=>m!==k&&pip(ctr[k][0],ctr[k][1],lawns[m][0])),`lawn ${k} nested twice under ${i}`);}
});

test('W7 C2: each Scott stage ends in a gallery walk standing out from it, and the soot covers most of the stone',()=>{
 const W=C.SCOTT_GALLERY_WALK as {out:number;floor:number;parapet:number}|undefined;assert.ok(W,'SCOTT_GALLERY_WALK');
 const scott=scene.parts.buildings.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=scott.geometry.getAttribute('position');
 const pts:THREE.Vector3[]=[];for(let i=0;i<p.count;i++)pts.push(new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)));
 const base=Math.min(...pts.map(v=>v.y)),c=pts.reduce((s,v)=>s.add(v),new THREE.Vector3()).multiplyScalar(1/pts.length);
 // the plan reach (from the spire axis, inside 7 m: the buttress towers stand 9-10 m out) in a thin band: above each tier floor the walk reaches past the stage under it
 const reach=(y0:number,y1:number)=>Math.max(...pts.filter(v=>v.y-base>=y0&&v.y-base<=y1&&Math.hypot(v.x-c.x,v.z-c.z)<7).map(v=>Math.hypot(v.x-c.x,v.z-c.z)));
 let walks=0;for(const t of City.SCOTT_TIERS.slice(0,-1)){const at=reach(t.top-.02,t.top+.02),under=reach(t.top-3,t.top-1.5);if(at>under+.25)walks++;}
 assert.ok(walks>=City.SCOTT_TIERS.length-1,`${walks} stages with a walk standing out`);
 const S=City.SCOTT_SOOT as {mid?:number;contrast:number};assert.ok((S.mid??.5)>=.55,`ramp middle ${S.mid}`);
});

test('W7 C6: Arthur\'s Seat\'s gorse is in bloom, a saturated gold against a clean green, not one khaki wash (R-wv3-d2)',async()=>{
 const B=await import('../src/waverley-backdrop.ts') as Record<string,unknown>,P=B.PARK_COVER as {grass:readonly number[];gorse:readonly number[]}|undefined;assert.ok(P,'PARK_COVER');
 const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
 assert.ok(sat(P.gorse)>.85&&P.gorse[0]>P.gorse[1],'gorse a saturated yellow-gold');assert.ok(sat(P.grass)>.6&&P.grass[1]>P.grass[0]*1.3,'grass a clean green');
});

// pass 3: pass 2's 12-20 m garden trees hid the Castle from Princes Street (C1 fell); this test, wave 7's own, now holds the reverse
test('W7 C3: West Princes Street Gardens\' mapped trees are drawn rounded (Tree.garden) but no taller than the mapped species size, so the Castle stays in sight',()=>{
 const garden=trees.filter(t=>t.kind==='tree'&&pip(t.x,t.z,bankRing));assert.ok(garden.length>=20,`${garden.length} mapped garden trees`);
 assert.ok(garden.every(t=>t.garden),'every one in the rounded draw');
 const tall=garden.filter(t=>t.height>14+1e-9).length;assert.equal(tall,0,`${tall} over 14 m`);
});

test('W7 C3 pass 2: the gardens\' near crowns are rounded (80 faces, 42 corners) in their own draw, and a tall narrow crown tapers',()=>{
 const m=scene.parts.buildings.getObjectByName('waverley-garden-crowns') as THREE.InstancedMesh|undefined;assert.ok(m,'waverley-garden-crowns');
 // W8 C3 re-pin (deliberate, still exact): the garden crowns are LEAF_SPRITES.garden leaf clumps, two faces each (80 faces before)
 const g=m.geometry,idx=g.index?g.index.count:g.getAttribute('position').count;assert.equal(idx/3,2*(T.LEAF_SPRITES as {garden:number}).garden);
 assert.ok(m.count>=150,`${m.count} garden crowns`);assert.equal((m.material as THREE.Material).name,'waverley-tree-crowns','the leaf material: snow and night as the other crowns');
 const T2=T.TAPER as {aspect:number;top:number}|undefined;assert.ok(T2&&T2.top<1,'TAPER');
 const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};(m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);
 assert.match(sh.vertexShader,/leafAspect = length\( instanceMatrix\[ 1 \]\.xyz \)/);
 // fix: no crown ends in a point (taper no narrower than 0.5, the top blunted), and a tall crown is no more saturated than the rest
 const T3=T.TAPER as {top:number;head?:number;blunt?:number;desat?:number};assert.ok(T3.top>=.5&&(T3.blunt??0)>=.85&&(T3.desat??0)>=.25,'a soft taper, a round head, desaturated');
 // the squash starts low enough that the poplar keeps no light cap (castle view, W7 fix c)
 assert.ok((T3.head??1)<=.6,'the head squash starts by 0.6 of the crown');
 assert.match(sh.vertexShader,/transformed\.y -= vLeafTall/);assert.match(sh.fragmentShader,/vLeafTall \);/);
});

test('W7 C5 pass 2: the stacks are irregular, some left out, some with pots (not an even crenellation)',()=>{
 const S=C.STACKS as {skip:number;pots:number;above:readonly number[]}|undefined;assert.ok(S,'STACKS');
 assert.ok(S.skip>=.15&&S.skip<=.4&&S.pots>=.3&&S.above[1]/S.above[0]>=2);
 // one Old Town tenement: its stacks' tops over the ridge vary
 const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})},b=data.buildings.filter(b=>b.outer.reduce((s,p)=>s+p[1],0)/b.outer.length>City.OLD_TOWN_Z).slice(0,400);
 const part=City.buildWaverleyCity({buildings:b},flat),a=part.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh,col=a.geometry.getAttribute('color');
 // pots: vertices whose colour is red over blue by the pot tone's ratio
 let pots=0;for(let i=0;i<col.count;i++)if(col.getX(i)>col.getZ(i)*1.6)pots++;assert.ok(pots>100,`${pots} pot vertices`);part.dispose();
});

test('W7 C2 pass 2: each gallery balustrade is pierced (dark openings) and has corner pinnacles',()=>{
 const W=C.SCOTT_GALLERY_WALK as {openings:number;pinnacle:number;out:number}|undefined;assert.ok(W&&W.openings>=4&&W.pinnacle>0&&W.out<.5);
});

test('W7 pass 3: a part sharing its building\'s outline from the same side keeps its walls (the panorama\'s floating spire); only a neighbour across a wall hides it',()=>{
 const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})},blk=(id:string,outer:[number,number][],height:number,tags:Record<string,string>)=>({id,outer,holes:[],height,minHeight:0,heightBasis:'OSM height',tags:{...tags,'roof:shape':'flat'},kind:'building' as const});
 const hall=blk('way/9001',[[0,0],[10,0],[10,10],[0,10]],30,{building:'church'}),tower=blk('way/9002',[[0,0],[10,0],[10,4],[0,4]],20,{'building:part':'yes'});
 const city=City.buildWaverleyCity({buildings:[hall,tower] as never},flat),a=city.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh|undefined,w=city.group.getObjectByName('waverley-building-walls') as THREE.Mesh|undefined;
 // the tower's south wall (z = 0, up to 20 m) is still drawn, in whichever wall batch holds it
 let south=0;for(const m of [a,w]){if(!m)continue;const p=m.geometry.getAttribute('position'),ix=m.geometry.index!;for(let t=0;t<ix.count;t+=3){const v=[0,1,2].map(k=>ix.getX(t+k));if(v.every(k=>Math.abs(p.getZ(k))<1e-6)&&Math.max(...v.map(k=>p.getY(k)))<20.5&&Math.max(...v.map(k=>p.getY(k)))>19.5)south++;}}
 assert.ok(south>=2,`${south} triangles of the tower's south wall`);city.dispose();
});
