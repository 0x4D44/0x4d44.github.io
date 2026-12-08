// Wave 13, the Waverley Steps and the head canopy (F5, frontage baseline 30f13284, both scorers): a broad level head landing before the
// stair and twin escalators (R-wv1-d2), four heavy arms a tree under horizontal ties and a ridged roof (R-wv1-d2), the head fan hung
// from a wavy fascia over the entrance with no portal (R-wv2-b3), and at night pools on the head landing and a dimmer lobby lit by its
// own sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {ESC_BALUSTRADES,ESC_HEAD,FAN,HEAD_FLOOR_DEPTH,LOBBY_STRIP_DEPTH,STEPS_COLOURS,STEPS_CUTTING,STEPS_ROOF,WAVERLEY_STEPS,WIDE_STAIR_RAIL} from '../src/waverley-frontage-steps.ts';
import {stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import cams from '../../tools/tests/frozen-waverley-cameras.json' with {type:'json'};

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};
const camera=(name:keyof typeof cams)=>{const c=cams[name] as {pos:number[];target:number[];fov:number},k=new THREE.PerspectiveCamera(c.fov,1280/800,.1,5000);
 k.position.set(c.pos[0]!,c.pos[1]!,c.pos[2]!);k.lookAt(c.target[0]!,c.target[1]!,c.target[2]!);k.updateMatrixWorld();return k;};

test('wave 13 F5 item 1 (R-wv1-d2): a broad level head landing; from the frozen head eye the frame\'s foot to y 560 is paving, the units\' heads beyond',()=>{
 const st=steps(),f=st.frame,head=st.treads[0] as {s0:number;s1:number;y:number;flight:boolean};
 assert.ok(!head.flight&&head.s1>=6,`head landing ${head.s1.toFixed(1)} m`);
 const k=camera('wv-waverley-steps'),py=(s:number,t:number)=>{const p=f.at(s,t);return (1-new THREE.Vector3(p[0],head.y,p[1]).project(k).y)*400;};
 // where the first unit's comb plate starts (0.9 m before its head) and the first riser, both above y 560 in the frame
 for(const t of [.3,.5])assert.ok(py(head.s1-ESC_HEAD-.9,t)<560&&py(head.s1,t)<560,`landing's end at y ${py(head.s1-ESC_HEAD-.9,t).toFixed(0)}`);
 assert.equal(STEPS_CUTTING.head,head.s1);
});

test('wave 13 F5 item 2 (R-wv1-d2): a roof on horizontal ties; each tree four heavy arms up to a tie\'s underside, no twigs',()=>{
 // re-pinned wave 15 (deliberate; F5 item 1, both frontage scorers on 55ec11cb: the 1.6 m ridge read as triangular trusses, where
 // R-wv1-d2 shows flat transverse beams under a nearly flat glazed roof): the ridge at most 0.4 m over the eave (was at least 1.4 m)
 const st=steps();assert.ok(WAVERLEY_STEPS.barrel<=.4,'a near-flat roof, the ridge at most 0.4 m over the eave');
 for(const tr of st.trees as {arms:number;twigs:number;armTops:{s:number;y:number}[];ties:number[];y0:number}[]){
  assert.equal(tr.arms,4);assert.equal(tr.twigs,0);
  for(const a of tr.armTops){assert.ok(tr.ties.some(s=>Math.abs(s-a.s)<1e-6),`arm at s ${a.s.toFixed(2)} meets a tie`);assert.ok(a.y>tr.y0+3,'up at the roof');}}
 // (re-pinned, wave 19: both frontage scorers on 7a84404b named the trees thick tubes against R-wv1-d2's slender trunks, so the arms
 // are 0.18 m; the floor 0.17 m, was 0.2, still well over the 0.11 m twigs wave 13 removed)
 assert.ok(STEPS_ROOF.arm*WAVERLEY_STEPS.tree>=.17,'heavy arms, at least 0.17 m');
 // a level tie: structure vertices at the same height at both edges of the strip mid-bay
 // re-pinned wave 45 (deliberate, F5 night, both frontage scorers on 6e336ca8: navy beams beside cream trees; the flat bays' steel moved
 // to the steps wall's mesh, lit by the lamps): both meshes are searched, was the structure's; same 0.25 m and 1 cm
 const f=st.frame,cp=st.canopy as {s:number;y:number}[],k=cp[3],m=(k.s+cp[4].s)/2,PS=['waverley-frontage-structure','waverley-steps-wall'].map(n=>mesh(n).geometry.getAttribute('position'));
 const ys=(t:number)=>{const p=f.at(m,t),o:number[]=[];for(const P of PS)for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-p[0],P.getZ(i)-p[1])<.25)o.push(+P.getY(i).toFixed(3));return o;};
 const eave=k.y+(cp[4].y-k.y)/2,under=eave-STEPS_ROOF.tie;
 for(const t of [.02,.98])assert.ok(ys(t).some(y=>Math.abs(y-under)<.01),`the tie's underside at t ${t}`);
});

test('wave 13 F5 item 3 (R-wv2-b3): the fan hangs from a wavy fascia over the entrance, no piers; from Princes Street the light-box hides behind the fascia',()=>{
 const st=steps(),y=st.treads[0].y;
 assert.ok(Math.min(...st.fan.front)>y+3&&Math.max(...st.fan.front)<y+WAVERLEY_STEPS.clearance,'the front over the doors, under the eave');
 const g=mesh('waverley-frontage-structure').geometry,C=g.getAttribute('color');let piers=0;for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.portalStone))piers++;
 assert.equal(piers,0,'no portal piers');assert.ok(FAN.soffit<2.85,'the fascia\'s foot under the light-box\'s');
 // the light-box and its pink trim, seen from the wv-balmoral-east-end eye: at most a tenth of their triangles in plain sight
 scene().group.updateMatrixWorld(true);const wall=mesh('waverley-steps-wall'),occ:THREE.Object3D[]=[];
 scene().parts.buildings.traverse(o=>{if((o as THREE.Mesh).isMesh&&o!==wall&&!(o as THREE.InstancedMesh).isInstancedMesh)occ.push(o);});
 const W=wall.geometry,P=W.getAttribute('position'),WC=W.getAttribute('color'),eye=new THREE.Vector3(...(cams['wv-balmoral-east-end'].pos as [number,number,number]));let n=0,seen=0;
 for(let i=0;i<P.count;i+=3)if(same(WC,i,STEPS_COLOURS.lightBox)||same(WC,i,STEPS_COLOURS.trim)){
  const c=new THREE.Vector3((P.getX(i)+P.getX(i+1)+P.getX(i+2))/3,(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3,(P.getZ(i)+P.getZ(i+1)+P.getZ(i+2))/3),d=c.clone().sub(eye),L=d.length();n++;
  if(!new THREE.Raycaster(eye,d.normalize(),0,L-.03).intersectObjects(occ,false).length)seen++;}
 assert.ok(n>=20&&seen<=.15*n,`${seen} of ${n} light-box and trim triangles in sight of the east end`);
});

test('wave 13 F5 night: pools on the head landing in the head eye\'s view, the lobby dim, its ceiling strip a source, the sign column\'s body not lit whole',()=>{
 const st=steps(),f=st.frame,pools=st.floorPools as {x:number;z:number;y:number}[],head=st.treads[0];
 const onHead=pools.filter(p=>Math.abs(p.y-head.y)<.01&&[...Array(41).keys()].some(k=>{const q=f.at(2+k*.1,.5);return Math.hypot(q[0]-p.x,q[1]-p.z)<3.2&&k*.1+2<head.s1-ESC_HEAD;}));
 assert.ok(onHead.length>=6,`${onHead.length} pools on the head landing past 2 m`);
 const W=mesh('waverley-steps-wall').geometry,C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');const lobby:number[]=[],strip:number[]=[],body:number[]=[];
 for(let i=0;i<C.count;i++){const g=stepsPoolGain(sp.getX(i),sp.getY(i));
  if(STEPS_COLOURS.lobby.some(h=>same(C,i,h)))lobby.push(g);if(same(C,i,STEPS_COLOURS.lobbyLight))strip.push(g);if(same(C,i,STEPS_COLOURS.fascia))body.push(g);}
 assert.ok(lobby.length>=48&&Math.max(...lobby)<=.26,`lobby gain up to ${Math.max(...lobby).toFixed(2)} (was 0.56)`);
 // pass 2 (the w13 steps scorer: the strip clipped near white): the strip at the wall's level, brighter than the lobby, gain at most 0.35
 assert.ok(strip.length>=12&&strip.every(g=>Math.abs(g-stepsPoolGain(2,LOBBY_STRIP_DEPTH))<1e-6&&g<=.35&&g>Math.max(...lobby)),'the ceiling strip at the wall\'s level');
 assert.ok(body.length>=24&&body.some(g=>g<.3),'the sign column\'s body takes the downlights\' scallops');
});

test('wave 13 F5 night pass 2: the head landing\'s lit floor lies on each band\'s top, the plinths\' too, and the pools on it',()=>{
 const st=steps(),f=st.frame,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),head=st.treads[0];
 for(const pl of (st.plinths as {s0:number;s1:number;t0:number;t1:number;y:number}[]).filter(p=>p.s0===head.s0&&p.s1===head.s1)){const c=f.at(3.3,(pl.t0+pl.t1)/2);
  // (re-pinned wave 14, deliberate, F5 item 3: the head floor is laid in STEPS_COLOURS.slabs, so any slab tone counts; was paving only)
  let top=false;for(let i=0;i<P.count;i++)if(STEPS_COLOURS.slabs.some(h=>same(C,i,h))&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.5&&P.getY(i)>pl.y)top=true;
  assert.ok(top,`a lit pool or floor on the plinth at t ${pl.t0}-${pl.t1}`);}
});

test('wave 13 F5 pass 2 (R-wv1-d2): twin escalators side by side under a shared balustrade, a wide stair east of them on a thin tube rail',()=>{
 const [u0,u1]=WAVERLEY_STEPS.escalator,S=WAVERLEY_STEPS.stairs;
 assert.ok(u1[0]-u0[1]<.05,'the units side by side');assert.equal(ESC_BALUSTRADES.length,3,'three balustrades, the middle one shared');
 const wide=S.find(([a,b])=>a>=u1[1]-1e-9)!;assert.ok((wide[1]-wide[0])*steps().frame.width(20)>=2.4,'a wide stair east of the units');
 assert.ok(WIDE_STAIR_RAIL>wide[0]&&WIDE_STAIR_RAIL<wide[1]);
 // the rail: thin steel tube vertices along the wide stair's centre line on every flight
 const st=steps(),f=st.frame,P=mesh('waverley-frontage-structure').geometry.getAttribute('position'),C=mesh('waverley-frontage-structure').geometry.getAttribute('color');
 for(const fl of st.flights as {s0:number;s1:number;y0:number;y1:number}[]){const sm=(fl.s0+fl.s1)/2,c=f.at(sm,WIDE_STAIR_RAIL),y=(fl.y0+fl.y1)/2+.9;let n=0;
  for(let i=0;i<P.count;i++)if(same(C,i,STEPS_COLOURS.steel)&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.6&&Math.abs(P.getY(i)-y)<.3)n++;assert.ok(n>=6,`rail at flight s ${fl.s0.toFixed(1)}`);}
});

test('wave 13 F5 pass 2 night: the head floor at the pools\' rims lifted off black, the units\' heads in a row of pools, the east cheek dressed in skin',()=>{
 const st=steps(),f=st.frame,pools=st.floorPools as {x:number;z:number;y:number;near:boolean}[],head=st.treads[0];
 assert.ok(stepsPoolGain(2,HEAD_FLOOR_DEPTH)>=.18&&stepsPoolGain(2,HEAD_FLOOR_DEPTH)<=.25,'the floor about 0.2');
 for(const t of WAVERLEY_STEPS.escalator.map(([a,b])=>(a+b)/2)){const c=f.at(head.s1-ESC_HEAD-1.55,t);assert.ok(pools.some(p=>p.near&&Math.hypot(p.x-c[0],p.z-c[1])<.2),`a pool before the unit at t ${t}`);}
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),c=f.at(5,1);let skin=0;
 for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.skin)&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<2.5&&P.getY(i)<head.y+1.2)skin++;
 assert.ok(skin>=4,'the east cheek by the head landing faced in skin');
});

test('wave 13 F5 pass 3 (the w13 p2 scorer): the wide stair\'s cheek skin-faced down every flight, not a dark stepped face',()=>{
 const st=steps(),f=st.frame;
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 for(const tr of (st.treads as {s0:number;s1:number;y:number;flight?:unknown}[]).filter(x=>x.flight).slice(0,12)){const c=f.at((tr.s0+tr.s1)/2,1);let n=0;
  for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.skin)&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<1.2&&Math.abs(P.getY(i)-tr.y)<1e-3)n++;
  assert.ok(n>=2,`the cheek faced in skin at tread s ${tr.s0.toFixed(2)}`);}
});
