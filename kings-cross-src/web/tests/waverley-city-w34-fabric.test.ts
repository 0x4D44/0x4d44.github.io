// Wave 34 city fabric (C5): the Leith Street block drawn as stepped lots (LEITH_LOTS), the mid blocks roofed and corniced (MID_ROOFS), the
// 12 m shed cut to one storey (OUTHOUSES), and the wall-head gables on flat roofs given pitched returns (RIDGE_HEADS.reach).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,LEITH_LOTS,leithLots,lotRoof,MID_ROOFS,OUTHOUSES,waverleyHeight,ridgeEave,ridgeHeads,RIDGE_HEADS,roofVariety,BLIND_FACE} from '../src/waverley-city.ts';
import {CITY_TEXTURES,FACADE_GLASS} from '../src/materials.ts';
import {roofPlan,ringInset} from '../src/waverley-city-roofs.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import type {Pt} from '../../core/geo.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile),block=(id:string)=>data.buildings.find(b=>b.id===id)!;
const area=(r:readonly Pt[])=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1];},0))/2;
const mesh=(g:THREE.Group,n:string)=>g.getObjectByName(`waverley-building-${n}`) as THREE.Mesh;

test('W34 C5: the Leith block is its lots, together its mapped plan, each neighbour stepping its eave and ridge',()=>{
 const b=block(LEITH_LOTS.id),L=leithLots(b)!;
 assert.ok(Math.abs(L.reduce((s,p)=>s+area(p.ring),0)-area(b.outer))<1,'the lots tile the plan');
 for(let k=1;k<LEITH_LOTS.lots.length;k++){const p=LEITH_LOTS.lots[k-1],q=LEITH_LOTS.lots[k];
  assert.ok(Math.abs(p.drop-q.drop)>=1.5,`ridges ${k}`);assert.ok(Math.abs(p.drop+p.rise-q.drop-q.rise)>=.8,`eaves ${k}`);}
 for(const {lot,ring} of L){if(!lot)continue;const r=lotRoof(ring,lot,40);assert.ok(Math.abs(r.at(...ring[0])-r.eave)<1e-6&&Math.abs(r.at(...ring[1])-r.eave)<1e-6,'the street wall head is the eave');
  assert.ok((365-ring[0][0])*r.out[0]+(-301-ring[0][1])*r.out[1]>0,'the front looks toward the panorama');}
 const city=buildWaverleyCity({buildings:[b]},T);try{assert.deepEqual(city.buildingIds,[b.id]);
  // every lot's ridge drawn
  const P=mesh(city.group,'tops').geometry.getAttribute('position'),top=T.rangeUnder(b.outer,4).min+waverleyHeight(b).height;
  for(const l of LEITH_LOTS.lots){let hit=0;for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-(top-l.drop))<1e-3)hit++;assert.ok(hit>=3,`ridge at -${l.drop}`);}}finally{city.dispose();}
});

test('W34 C5: the mid blocks stand under hipped slate or behind a parapet, with a cornice, never above their LiDAR height but for stacks and plant',()=>{
 for(const [id,M] of Object.entries(MID_ROOFS)){const b=block(id),ring=b.outer.filter((_,i)=>!M.drop.includes(i)),top=T.rangeUnder(ring,4).min+waverleyHeight(b).height;
  if(!M.flat)assert.ok(ringInset(ring,M.inset),`${id}: the hips close on a platform`);if(M.cornice)assert.ok(ringInset(ring,-M.cornice.out),`${id}: the cornice mitres`);assert.ok(area(ring)>.9*area(b.outer),`${id} keeps its plan`);
  const city=buildWaverleyCity({buildings:[b]},T);try{const g=mesh(city.group,'tops').geometry,P=g.getAttribute('position'),N=g.getAttribute('normal');let slope=0,hi=-Infinity;
   for(let i=0;i<P.count;i++){hi=Math.max(hi,P.getY(i));if(N.getY(i)<.95)slope++;}
   assert.ok(M.flat?slope>=16&&hi<=top+.5:slope>=ring.length*4&&Math.abs(hi-top)<1e-3,`${id}: ${slope} slope vertices, top ${hi} of ${top}`);
   const w=mesh(city.group,'walls').geometry.getAttribute('position');for(let i=0;i<w.count;i++)assert.ok(w.getY(i)<=top-M.rise+1e-3,`${id}: walls stop at the eave`);
   const inside=([x,z]:Pt)=>{let y=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++)if((ring[i][1]>z)!==(ring[j][1]>z)&&x<(ring[j][0]-ring[i][0])*(z-ring[i][1])/(ring[j][1]-ring[i][1])+ring[i][0])y=!y;return y;};
   for(const [x,z] of M.stacks)for(const [dx,dz] of [[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]])assert.ok(inside([x+dx,z+dz]),`${id} stack ${x},${z} on the roof`);
   for(const [x,z,a,l,d] of [...M.plant,...M.attics??[]])for(const s of [-1,1])for(const t of [-1,1])assert.ok(inside([x+Math.cos(a)*s*l/2-Math.sin(a)*t*d/2,z+Math.sin(a)*s*l/2+Math.cos(a)*t*d/2]),`${id} plant ${x},${z} on the roof`);
  }finally{city.dispose();}}
});

test('W34 C5: the sheds below the Dugald Stewart Monument stand one storey, not the 12 m fallback',()=>{
 for(const id of OUTHOUSES.ids){const b=block(id);assert.ok(area(b.outer)<32,id);assert.equal(waverleyHeight(b).height,OUTHOUSES.height);assert.equal(waverleyHeight(b).basis,'ASSUMED');}
});

test('W34 C5: a wall-head gable over a flat roof has a pitched return behind it, standing on the block',()=>{
 for(const id of ['relation/1013995','way/69907227']){const b=block(id),plan=roofPlan({...b,height:ridgeEave(id,waverleyHeight(b)).height},T.rangeUnder(b.outer,4).min,roofVariety(id));assert.equal(plan.shape,'flat');
  for(const g of ridgeHeads(id,plan,b.outer,b.holes))assert.ok(g.depth>=6&&g.depth<=RIDGE_HEADS.reach+.5,`${id} depth ${g.depth}`);}
});

test('W34 C5 pass 2: the one wall face whose lit window a tree cut to a triangle shows no window',()=>{
 const city=buildWaverleyCity({buildings:[block(BLIND_FACE.id)]},T);try{const g=mesh(city.group,'walls').geometry,P=g.getAttribute('position'),U=g.getAttribute('uv'),k=BLIND_FACE.face*4,W=CITY_TEXTURES.stone.tile[0],G=FACADE_GLASS.stone;
  assert.ok([0,1,2,3].some(q=>Math.abs(P.getX(k+q)-307.9)<.1&&Math.abs(P.getZ(k+q)+250.5)<.1),'the face the panorama sees');
  for(let q=0;q<4;q++){const x=U.getX(k+q)/W,f=Math.abs(x-Math.round(x));assert.ok(Math.abs(x)<.5&&f<Math.min(G[0],1-G[1]),`u ${x}`);}}finally{city.dispose();}
});
