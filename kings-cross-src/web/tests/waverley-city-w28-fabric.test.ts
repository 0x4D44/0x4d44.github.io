// Wave 28 city fabric (C5): a roof storey on the panorama's right group (web/src/waverley-city.ts ROOF_STOREY; waverley-city-roofs.ts
// ringInset, ringRoof) and the far window groups (WINDOW_GROUPS.far).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {LEITH_LOTS,ROOF_STOREY,WINDOW_GROUPS,WINDOW_GROUPS_GLSL,FACADE_WINDOWS,FACADE_WINDOWS_GLSL,facadeAge,buildWaverleyCity,waverleyHeight} from '../src/waverley-city.ts';
import {DORMER,ringInset} from '../src/waverley-city-roofs.ts';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl} from './glsl.ts';

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};

test('W28 C5: ringInset insets a ring edge by edge, and refuses one too narrow to hold a platform',()=>{
 const sq:Pt[]=[[0,0],[20,0],[20,10],[0,10]],r=ringInset(sq,3)!;
 assert.deepEqual(r.map(p=>p.map(x=>+x.toFixed(6))),[[3,3],[17,3],[17,7],[3,7]]);
 assert.deepEqual(ringInset([...sq].reverse(),3)!.map(p=>p.map(x=>+x.toFixed(6))).sort(),[[3,3],[17,3],[17,7],[3,7]].sort(),'either winding');
 assert.equal(ringInset(sq,5.5),undefined,'a 10 m deep plan holds no 5.5 m slope each side');
});

test('W28 C5: the right group\'s flattened blocks with a roof storey take a slate slope, a platform, stacks and dormers (ROOF_STOREY)',()=>{
 const data=unpackWaverleyScene(sceneFile);
 // W34 (LEITH_LOTS, both dc25aa63 city baselines: "one eaves line, one continuous roof"): the Leith block's lots step their eaves, so its
 // tallest wall is no longer the ROOF_STOREY eave, and its fronts and stacks are the lots' (waverley-city-w34-fabric.test.ts)
 for(const id of ROOF_STOREY.ids){const lots=id===LEITH_LOTS.id,b=data.buildings.find(q=>q.id===id)!;assert.ok(b,id);
  assert.equal(b.tags['roof:shape'],undefined,`${id} is not mapped flat`);
  const h=waverleyHeight(b).height,lv=Number(b.tags['building:levels']);assert.ok(h-lv*ROOF_STOREY.storey>=ROOF_STOREY.storey,`${id}: ${h} m over ${lv} levels holds a roof storey`);
  const one=buildWaverleyCity({buildings:[b]},flat);
  try{const tops=one.group.getObjectByName('waverley-building-tops') as THREE.Mesh,walls=one.group.getObjectByName('waverley-building-walls') as THREE.Mesh;
   const n=tops.geometry.getAttribute('normal'),p=tops.geometry.getAttribute('position');let slope=0,level=0,top=-Infinity;
   for(let i=0;i<n.count;i++){top=Math.max(top,p.getY(i));if(n.getY(i)>.999)level++;else if(n.getY(i)>.5&&n.getY(i)<.75)slope++;}
   assert.ok(slope>=12&&level>=3,`${id}: ${slope} slope and ${level} platform vertices`);
   assert.ok(Math.abs(top-h)<1e-3,`${id}: the platform at the block's height`);
   // pass 2: the walls stop at the eave but for the dormers' fronts (drawn in the windowed walls), which look toward the eye
   const wp=walls.geometry.getAttribute('position'),wn=walls.geometry.getAttribute('normal');let wall=-Infinity;
   for(let i=0;i<wp.count;i++){if(wp.getY(i)>h-ROOF_STOREY.rise+1e-3){if(lots)assert.ok(wp.getY(i)<=h+1e-3);else assert.ok(wn.getX(i)*ROOF_STOREY.toward[0]+wn.getZ(i)*ROOF_STOREY.toward[1]>ROOF_STOREY.cos&&wp.getY(i)<h-.5,`${id}: a wall over the eave`);continue;}wall=Math.max(wall,wp.getY(i));}
   assert.ok(Math.abs(wall-(h-ROOF_STOREY.rise))<1e-3,`${id}: walls stop at the eave ${wall}`);
   const ash=one.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh,ap=ash.geometry.getAttribute('position');let stacks=0;
   for(let i=0;i<ap.count;i++)if(ap.getY(i)>h+ROOF_STOREY.stacks.above[0]-1e-3)stacks++;
   assert.ok(stacks>=8,`${id}: stack heads ${stacks}`);}finally{one.dispose();}}
 // the near Leith block carries dormers on the slope toward the panorama's eye. Pass 2 (landing scorer, w28 f2: blank stone fronts,
 // near-black cheeks): each front is one whole bay of the windowed walls' map (a sash in its surround), its cheeks and roof the slates'
 // map in plan metres, toned as the slates (not white on one texel)
 const b=data.buildings.find(q=>q.id==='way/762653926')!,one=buildWaverleyCity({buildings:[b]},flat);
 try{const w=one.group.getObjectByName('waverley-building-walls') as THREE.Mesh,n=w.geometry.getAttribute('normal'),p=w.geometry.getAttribute('position'),uv=w.geometry.getAttribute('uv'),h=waverleyHeight(b).height;let fronts=0;
  // W34 (LEITH_LOTS): the lots step, so a dormer's front is told by its width (DORMER.width), not by standing over one eave
  const isFront=(i:number)=>{const k=i-i%4;return k+3<p.count&&Math.abs(Math.hypot(p.getX(k)-p.getX(k+2),p.getZ(k)-p.getZ(k+2))-DORMER.width)<1e-3&&p.getY(k)>h-9&&p.getY(k+2)>h-9;};
  for(let i=0;i<n.count;i++)if(isFront(i)){fronts++;assert.ok(uv.getX(i)>-1e-3&&uv.getX(i)<1+1e-3&&uv.getY(i)>-1e-3&&uv.getY(i)<1+1e-3,'one bay of the map');}
  assert.ok(fronts>=48,`dormer front vertices ${fronts}`);
  // pass 2c: the front toned as the glass, darker than the block's walls
  const wc=w.geometry.getAttribute('color'),L=(i:number)=>.2126*wc.getX(i)+.7152*wc.getY(i)+.0722*wc.getZ(i);let fl=0,wl=0,nw=0;
  for(let i=0;i<p.count;i++)if(isFront(i))fl+=L(i)/fronts;else{wl+=L(i);nw++;}
  assert.ok(fl<.65*wl/nw,`front ${fl} against the walls ${wl/nw}`);
  for(const k of ['wallWindowData','fabricLot','fabricAge'])assert.equal(w.geometry.getAttribute(k).count,p.count,`${k} per vertex`);
  const t=one.group.getObjectByName('waverley-building-tops') as THREE.Mesh,tc=t.geometry.getAttribute('color'),tu=t.geometry.getAttribute('uv'),tn=t.geometry.getAttribute('normal');let cheeks=0;
  // pass 2b: the cheeks shade as the slope they stand in (no upright, sky-lit face among the tops)
  for(let i=0;i<tc.count;i++){assert.ok(tc.getX(i)<.99,'every top toned as the slates');assert.ok(Math.abs(tu.getX(i))+Math.abs(tu.getY(i))>1,'every top on the slates\' map');
   assert.ok(tn.getY(i)>.5,`top ${i} normal ${tn.getY(i)}`);if(tn.getY(i)<.99)cheeks++;}
  assert.ok(cheeks>=96,`slope-shaded vertices ${cheeks}`);}finally{one.dispose();}
 // a block outside the list keeps its flat top (the Leith block's neighbour part, way/991714253)
 const q=data.buildings.find(x=>x.id==='way/991714253')!,other=buildWaverleyCity({buildings:[q]},flat);
 try{const n=(other.group.getObjectByName('waverley-building-tops') as THREE.Mesh).geometry.getAttribute('normal');for(let i=0;i<n.count;i++)assert.ok(n.getY(i)>.999);}finally{other.dispose();}
});

const grp=new Glsl(`vec2 grp( vec2 vMapUv, vec3 vFabricLot, vec3 vFabricAge ) {${(FACADE_WINDOWS_GLSL+WINDOW_GROUPS_GLSL).replace(/#.*\n/g,'')} return fabUv; }`);
const gAt=(u:number,z:number,far:number)=>(grp.call('grp',[[u,3.5],[1,1,1],[8,.5,z]],{vars:{vViewPosition:[0,0,-far]}}) as number[])[0];
test('W28 C5: far off (the ridge) a group\'s windows slide further toward each other, never past the stone at the bay\'s edge',()=>{
 const G=WINDOW_GROUPS,B=FACADE_WINDOWS.block;
 assert.ok(G.far.shift<=Math.min(B.x[0],1-B.x[1]),'a slid window block stays inside its bay');
 let grouped=0,far=0;
 for(let b=0;b<60;b++){const z=facadeAge(`way/${b}`,`way/${b}#1`,6)[2],d=[1000,200].map(f=>Math.abs(gAt(.5,z,f)-.5));
  if(d[1]>1e-6){grouped++;assert.ok(Math.abs(d[1]-G.shift)<1e-4,`${d[1]} at 200 m`);if(Math.abs(d[0]-G.far.shift)<1e-4&&d[0]>=.2)far++;} // over a pixel at the ridge's 5 px bays
  // the bay's edges show the stone, never a cut window, at any distance
  for(const f of [200,1000])for(const u of [.001,.999]){const m=gAt(u,z,f),x=m-Math.floor(m);assert.ok(x<B.x[0]||x>B.x[1],`edge ${u} maps to ${x}`);}}
 assert.ok(grouped>=30&&far===grouped,`${grouped} grouped blocks, ${far} slid further far off`);
});
