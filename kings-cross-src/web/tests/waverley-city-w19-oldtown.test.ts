// Wave 19 city (C5): wall-head gables on the panorama's crest blocks, the near slope's dormers facing the eye, and tier cuts along a
// block's own walls (web/src/waverley-city.ts OLD_TOWN_GABLETS, NEAR_DORMERS, OLD_TOWN_TIERS; waverley-city-roofs.ts gablet).
import test from 'node:test';
import assert from 'node:assert/strict';
import {oldTownTiers,oldTownGablets,headStack,OLD_TOWN_GABLETS,NEAR_DORMERS,waverleyHeight,roofVariety,inOldTown,buildWaverleyCity} from '../src/waverley-city.ts';
import {roofPlan,withCreases,rectangleOf,gablet,dormer,ROOF_ASSUMED,CHIMNEY} from '../src/waverley-city-roofs.ts';
import {Batch} from '../src/materials.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);
const block=(id:string)=>{const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);return b!;};
const centreOf=(r:readonly [number,number][])=>[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length] as [number,number];
const planOf=(id:string)=>{const b=block(id),base=T.rangeUnder(b.outer,4).min,plan=roofPlan({...b,height:waverleyHeight(b).height},base,roofVariety(id));
 return {b,plan,outer:plan.shape==='planes'?withCreases(b.outer,plan.creases):b.outer};};

test('W19 C5: the Market Street block carries wall-head gables, each on a wall head looking toward the panorama eye',()=>{
 const {b,plan,outer}=planOf('way/294344731'),gs=oldTownGablets(b.id,plan,outer,b.holes,undefined);
 assert.ok(gs.length>=3,`gables ${gs.length}`);
 const c=centreOf(b.outer),E=OLD_TOWN_GABLETS.eye,l=Math.hypot(E[0]-c[0],E[1]-c[1]);
 for(const g of gs){assert.ok(g.n[0]*(E[0]-c[0])/l+g.n[1]*(E[1]-c[1])/l>=OLD_TOWN_GABLETS.cos,'faces the eye');
  // over a lead platform the gable breaks the skyline, its front no taller than the platform's height over the wall head plus `over`
  if(g.depth){assert.ok(g.y+g.height>plan.top,'rises past the platform');assert.ok(g.y+g.height<=plan.top+OLD_TOWN_GABLETS.over[1]+1e-9);}
  else assert.ok(g.y+g.height+g.gable<=plan.top-OLD_TOWN_GABLETS.margin+1e-9,'stays under the roof');}
 // the bays stand at different heights
 assert.ok(new Set(gs.map(g=>(g.y+g.height+g.gable).toFixed(1))).size>=3,'stepped heads');
});

test('W19 C5: only the measured crest blocks take gables; an Old Town pitched block off the list takes none',()=>{
 const off=data.buildings.find(b=>!(OLD_TOWN_GABLETS.ids as readonly string[]).includes(b.id)&&!b.minHeight&&inOldTown(centreOf(b.outer))&&planOf(b.id).plan.frame?.w);
 assert.ok(off);const {b,plan,outer}=planOf(off!.id);assert.deepEqual(oldTownGablets(b.id,plan,outer,b.holes,undefined),[]);
});

test('W19 C5: a gable is drawn from its wall head up, its roof in the batch given',()=>{
 const {b,plan,outer}=planOf('way/294344731'),gs=oldTownGablets(b.id,plan,outer,b.holes,undefined);
 for(const g of gs){const f=new Batch({colored:true}),r=new Batch({colored:true}),n=gablet(f,r,g,plan.at,[1,1,1],[.5,.5,.5]);
  assert.equal(n,f.triangles+r.triangles);assert.ok(r.triangles>=4&&f.triangles>=5);
  for(let i=1;i<f.positions.length;i+=3)assert.ok(f.positions[i]>=g.y-1e-6&&f.positions[i]<=g.y+g.height+g.gable+1e-6);}
});

test('W19 C5: the gables stay within the wave-19 budget',()=>{
 let tris=0;const f=new Batch({colored:true}),r=new Batch({colored:true});
 for(const id of OLD_TOWN_GABLETS.ids){const b=data.buildings.find(q=>q.id===id);if(!b)continue;const {plan,outer}=planOf(id);
  for(const g of oldTownGablets(id,plan,outer,b.holes,undefined))tris+=gablet(f,r,g,plan.at,[1,1,1],[1,1,1]);}
 // W31 pass 2 re-pin, deliberate (1500 to 2100): the crest gables at real scale (RIDGE_GABLES) and each tier's riser block
 // (GABLET_BLOCK, the landing scorer's sky pinhole, wv-north-bridge-side x 57, y 197) draw 2,008; the scene's net cost is +256, inside the w31 allocation of 600
 assert.ok(tris>0&&tris<=2100,`${tris}`);
});

test('W19 C5: way/320807239 carries dormers on its eye-facing slope only',()=>{
 const b=block('way/320807239'),F=NEAR_DORMERS.facing,base=T.rangeUnder(b.outer,4).min;
 const plan=roofPlan({...b,height:waverleyHeight(b).height},base,{pitchDeg:ROOF_ASSUMED.pitchDeg,maxRise:ROOF_ASSUMED.maxRise,chimneySpacing:CHIMNEY.spacing,stack:CHIMNEY,dormer:{...NEAR_DORMERS.dormer,toward:F.toward,cos:F.cos}});
 assert.ok((plan.dormers??[]).length>=2,'dormers');
 for(const d of plan.dormers!)assert.ok(d.n[0]*F.toward[0]+d.n[1]*F.toward[1]>=F.cos,'eye-facing slope');
 // drawn in the fabric (the block on its own)
 const part=buildWaverleyCity({buildings:[b]},T);try{assert.deepEqual(part.buildingIds,[b.id]);}finally{part.dispose();}
});

test('W19 C5: a tiered block is cut along one of its own axes, not square to the fall',()=>{
 for(const id of ['way/289728726','way/288813516','way/827355660']){const b=block(id),t=oldTownTiers(b,T.rangeUnder(b.outer,4).min,(x,z)=>T.heightAt(x,z));assert.ok(t,id);
  const [down,up]=t!,cut=down.outer.filter(p=>up.outer.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1e-6));assert.equal(cut.length,2,id);
  const R=rectangleOf(b.outer),l=Math.hypot(cut[1][0]-cut[0][0],cut[1][1]-cut[0][1]),d=[(cut[1][0]-cut[0][0])/l,(cut[1][1]-cut[0][1])/l];
  assert.ok(Math.max(Math.abs(d[0]*R.u[0]+d[1]*R.u[1]),Math.abs(-d[0]*R.u[1]+d[1]*R.u[0]))>.999,`${id}: the cut along an axis`);}
});

test('W19 p2: a windowed dormer\'s roof and a gable\'s cheeks and copes carry their map in metres, not one texel',()=>{
 // landing scorer, w19 oldtown2 p1: near dormers as flat near-black slabs; gable copes as flat grey humps
 const spread=(b:Batch)=>{let lo=Infinity,hi=-Infinity;for(let i=0;i<b.uvs.length;i++){lo=Math.min(lo,b.uvs[i]);hi=Math.max(hi,b.uvs[i]);}return hi-lo;};
 const at=(x:number,z:number)=>10+Math.max(0,.8*(5-Math.abs(z))),d={x:0,z:4.1,y:at(0,4.1),n:[0,1] as [number,number]};
 const f=new Batch({colored:true}),r=new Batch({colored:true});dormer(f,r,d,at,[1,1,1],true);assert.ok(spread(r)>.5,'windowed dormer roof mapped');
 const f2=new Batch({colored:true}),r2=new Batch({colored:true});dormer(f2,r2,d,at,[1,1,1],false);assert.equal(spread(r2),0,'other dormers as before');
 const {b,plan,outer}=planOf('way/294344731'),g=oldTownGablets(b.id,plan,outer,b.holes,undefined)[0],gf=new Batch({colored:true}),gr=new Batch({colored:true});
 gablet(gf,gr,g,plan.at,[1,1,1],[1,1,1]);assert.ok(spread(gr)>.5,'copes mapped');
});

test('W19 p3: a gable\'s roof runs back only to where it meets the slope, never across the ridge (no fin)',()=>{
 // landing scorer, w19 oldtown2 p2: a 30 m stone fin across a slate slope, wv-overview x 636-643, y 490-524 (way/288813516's tiers)
 for(const id of ['way/288813516','way/289728726']){const b=block(id),seat=T.rangeUnder(b.outer,4).min;
  for(const t of oldTownTiers(b,seat,(x,z)=>T.heightAt(x,z))!){const q={...b,outer:t.outer,holes:[]},base=T.rangeUnder(q.outer,4).min,plan=roofPlan({...q,height:t.top-base},base,roofVariety(id));
   for(const g of oldTownGablets(id,plan,withCreases(q.outer,plan.creases),[],undefined)){const f=new Batch({colored:true});gablet(f,f,g,plan.at,[1,1,1],[1,1,1]);
    for(let i=0;i<f.positions.length;i+=3)assert.ok(Math.hypot(f.positions[i]-g.x,f.positions[i+2]-g.z)<=Math.hypot(g.hw,Math.max(g.depth,(g.height+g.gable)/.6))+.5,`${id} gable at ${g.x.toFixed(0)},${g.z.toFixed(0)}`);}}}
});

test('W19 p4: a gable in front of a stack (from a frozen eye) carries a stack with pots on its head; the stack behind stays',()=>{
 // landing scorer, w19 oldtown2 p2, p3: BASE stacks hidden by new gables (wv-north-bridge-side x 195-202; panorama x 147-170, y 398-407)
 // re-pinned wave 55 (owner's ruling 2026-12-29: the Old Town skyline stepped to match the photos): way/294344731 is now cut into gabled tenements, so an uncut crest block
 const {b,plan,outer}=planOf('way/70870591'),gs=oldTownGablets(b.id,plan,outer,b.holes,undefined),carry=gs.filter(g=>g.stack);
 assert.ok(carry.length>=1,'a head stack');
 const part=buildWaverleyCity({buildings:[b]},T);
 try{const m=part.group.getObjectByName('waverley-building-ashlar') as unknown as {geometry:{getAttribute(n:string):{count:number;getY(i:number):number;getX(i:number):number;getZ(i:number):number}}},p=m.geometry.getAttribute('position');
  // over a carrying gable's head, within its half-width, stands stone at least half a metre higher
  for(const g of carry){let top=-Infinity;for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i)-g.x,p.getZ(i)-g.z)<g.hw+.5)top=Math.max(top,p.getY(i));assert.ok(top>=g.y+g.height+g.gable+.5,`head stack at ${g.x.toFixed(0)},${g.z.toFixed(0)}`);
   // landing scorer, w19 oldtown3 p1: no chimney tower; the stack and its pots within OLD_TOWN_GABLETS.stack.above and a pot over the apex
   assert.ok(top<=g.y+g.height+g.gable+OLD_TOWN_GABLETS.stack.above+.6,`head stack at ${g.x.toFixed(0)},${g.z.toFixed(0)} ${(top-g.y-g.height-g.gable).toFixed(2)} m over the apex`);}
 }finally{part.dispose();}
});

test('W19 c3: a head stack is broad and low, its pots apart',()=>{
 // landing scorer, w19 oldtown-c p2: head stacks ~4 m tall stood as chimney towers (wv-north-bridge-west x 823-850, y 53-108)
 const {b,plan,outer}=planOf('way/294344731'),carry=oldTownGablets(b.id,plan,outer,b.holes,undefined).filter(g=>g.stack);
 assert.ok(carry.length>=1,'a head stack');
 for(const g of carry){const h=headStack(g);
  assert.ok(h.top-h.foot<=2.2+1e-9,`stack ${(h.top-h.foot).toFixed(2)} m from its foot`);assert.ok(h.across>=1.4*Math.min(g.hw,1.2),`stack ${h.across.toFixed(2)} m across`);
  assert.ok(h.pots.length>=3&&h.pots.length<=6,`${h.pots.length} pots`);for(let i=1;i<h.pots.length;i++)assert.ok(h.pots[i]-h.pots[i-1]-.25>=.3,'pots apart');}
});
