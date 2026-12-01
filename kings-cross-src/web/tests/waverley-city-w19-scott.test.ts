// Wave 19 city (C2): the w18 p2 landing scorer's gaps on wv-scott-monument: the sooted stone darker by day (the flood unchanged), the
// gallery parapets open fretwork under a coping, set-offs and canopy gablets across the piers' and buttresses' faces, and crockets up
// more than one arris. Written against names that may not exist before the change (read through the module namespace), so it runs
// (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks,scottSoot,SCOTT_SPIRE,SCOTT_TIERS,SCOTT_GALLERY_WALK} from '../src/waverley-city.ts';
import {rectangleOf} from '../src/waverley-city-roofs.ts';
import {centre} from '../src/waverley-mesh.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};

test('W19 C2: by day the sun on the stone is weaker (the night flood, also direct light, keeps the old gain)',()=>{
 const S=City.SCOTT_SOOT as typeof City.SCOTT_SOOT&{sunDay?:number};
 assert.ok(S.sunDay!==undefined&&S.sunDay<=1&&S.sunDay>=.5,`sunDay ${S.sunDay}`);
 const m=scottSoot(new THREE.MeshLambertMaterial()),sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);
 assert.ok(sh.fragmentShader.includes(`reflectedLight.directDiffuse *= mix( ${S.sunDay!.toFixed(3)}, ${S.sun.toFixed(3)}, clamp( uScottNight, 0.0, 1.0 ) );`),'the day gain gated on the night level');
});

test('W19 C2: each gallery parapet is open through its middle light (no slab or cut-out behind it), under a coping',()=>{
 const G=SCOTT_GALLERY_WALK as typeof SCOTT_GALLERY_WALK&{cope?:number;copeH?:number};assert.ok((G.cope??0)>0&&(G.copeH??0)>0,'a coping');
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const mesh=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh;mesh.updateMatrixWorld(true);
  const spire=cityData.scott.parts.find(p=>p.id===SCOTT_SPIRE)!,r=spire.ring.map(q=>[q[0],q[1]] as Pt),c=centre(r),R=rectangleOf(r),v:Pt=[-R.u[1],R.u[0]];
  // the canopy's walk, on the spire part's walls, and each tier's but the last, on the tier scaled about the part's centre
  const walks=[{yt:spire.height-spire.roofHeight,k:1},...SCOTT_TIERS.slice(0,-1).map(t=>({yt:t.top,k:t.scale}))];
  const ray=new THREE.Raycaster();let open=0;
  for(const {yt,k}of walks)for(const [n,half]of [[v,R.W],[[-v[0],-v[1]],R.W],[R.u,R.L],[[-R.u[0],-R.u[1]],R.L]] as [Pt,number][]){
   const m=[c[0]+(R.c[0]-c[0])*k,c[1]+(R.c[1]-c[1])*k],face=half*k+G.out,y=yt+G.sill+.2;
   ray.set(new THREE.Vector3(m[0]+n[0]*30,y,m[1]+n[1]*30),new THREE.Vector3(-n[0],0,-n[1]));
   const hit=ray.intersectObject(mesh,false)[0],depth=hit?30-hit.distance:-Infinity;
   // past the parapet's inner face: the ray went through the light (base: the seen-through cut-out 2 cm proud of a solid slab)
   if(depth<face-G.wall-1e-3)open++;else assert.fail(`walk at ${yt.toFixed(2)} m, face ${n.map(x=>x.toFixed(2))}: hit ${depth.toFixed(3)} m out, parapet ${face.toFixed(3)}`);}
  assert.equal(open,walks.length*4);
 }finally{built.dispose();}
});

test('W19 C2: set-offs over each course, a gablet over each bay on the upper course, crockets up every outward arris',()=>{
 const T=(Mon as unknown as {SCOTT_SET?:{weather:number;gableMin:number}}).SCOTT_SET;assert.ok(T&&T.weather>0,'SCOTT_SET');
 const F=Mon.SCOTT_FACES as unknown as {lit:number;foot:number;head:number;courses:readonly number[];courseOut:number};
 const sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]],b=new Batch({colored:true});Mon.scottFaces(b,[{ring:sq,minHeight:0,top:20}],0,[0,-10]);
 const P=b.positions,N=b.normals,C=b.colors,y0=F.foot,y1=20-F.head;
 // the weathering on the +z face: rising from the course's front edge (z 1.2 + courseOut) back up to the face, across its whole width
 for(const sh of F.courses){const yc=y0+(y1-y0)*sh;let lo=Infinity,hi=-Infinity,top=-Infinity;
  for(let i=0;i<P.length;i+=3)if(N[i+2]>.3&&N[i+1]>.3&&N[i+1]<.95&&P[i+1]>=yc-1e-6&&P[i+1]<=yc+T!.weather+1e-6&&P[i+2]>1.15){lo=Math.min(lo,P[i]);hi=Math.max(hi,P[i]);top=Math.max(top,P[i+1]);}
  assert.ok(lo<=8.8+1e-6&&hi>=11.2-1e-6&&Math.abs(top-yc-T!.weather)<1e-6,`set-off at ${yc.toFixed(2)}: x ${lo} to ${hi}, top ${top}`);}
 // gablets: upright fronts facing +z, in front of the course (past its front), over the upper set-off, in the lit stone
 const yu=y0+(y1-y0)*F.courses.at(-1)!;let g=0;
 for(let i=0;i<P.length;i+=3)if(N[i+2]>.99&&P[i+2]>1.2+F.courseOut&&P[i+1]>yu+T!.weather&&Math.abs(C[i]-F.lit)<1e-6)g++;
 assert.ok(g>=2,`${g} gablet apexes`);
 // crockets out past the corners of the outward faces (+x and +z: the middle is at (0, -10)); none on the inward corner (-x, -z)
 const apex=(x:number,z:number)=>{let n=0;for(let i=0;i<P.length;i+=3)if(P[i+1]<y1&&Math.sign(P[i]-10)===x&&Math.sign(P[i+2])===z&&Math.abs(P[i]-10)>1.2&&Math.abs(P[i+2])>1.2)n++;return n;};
 for(const [x,z]of [[1,1],[1,-1],[-1,1]])assert.ok(apex(x,z)>0,`crockets on corner ${x},${z}`);
 assert.equal(apex(-1,-1),0,'none on the inward corner');
});

test('W19 C2: each open stage\'s foot is shaded behind its walk\'s parapet; a buttress tower\'s inward faces carry the lower course',()=>{
 const O=City.SCOTT_OPEN as typeof City.SCOTT_OPEN&{foot?:number};assert.ok(O.foot!==undefined&&O.foot<.8&&O.foot>.2,`foot ${O.foot}`);
 const built=buildWaverleyCityLandmarks(flat);
 try{const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,c=m.geometry.getAttribute('color');let n=0;
  for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-O.foot!)<1e-6)n++;
  assert.ok(n>=SCOTT_TIERS.length*4*2,`${n} vertices in the foot's shade`);}finally{built.dispose();}
 const F=Mon.SCOTT_FACES as unknown as {lit:number;foot:number;head:number;courses:readonly number[];courseOut:number};
 const sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]],yc=F.foot+(20-F.head-F.foot)*F.courses[0];
 const front=(inward:boolean)=>{const b=new Batch({colored:true});Mon.scottFaces(b,[{ring:sq,minHeight:0,top:20,inward} as never],0,[20,0]);let k=0;
  for(let i=0;i<b.positions.length;i+=3)if(b.normals[i]>.99&&Math.abs(b.positions[i]-(11.2+F.courseOut))<1e-6&&Math.abs(b.positions[i+1]-yc)<1e-6&&Math.abs(b.colors[i]-F.lit)<1e-6)k++;return k;};
 assert.ok(front(true)>=2,`inward tower face: ${front(true)} course-front vertices`);
 assert.equal(front(false),0,'a pier or base: none on its inward face');
});

test('W19 C2 p4: no extra crockets from a face turned due west (dark flecks down the south-west pier at night)',()=>{
 const F=Mon.SCOTT_FACES as unknown as {head:number};
 const sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]],b=new Batch({colored:true});Mon.scottFaces(b,[{ring:sq,minHeight:0,top:20}],0,[20,-5]);
 const P=b.positions,y1=20-F.head;
 // outward faces -x (west) and +z; the outermost corner (-x, +z); the west face's other corner (-x, -z) none, the south face's (+x, +z) some
 const apex=(x:number,z:number)=>{let n=0;for(let i=0;i<P.length;i+=3)if(P[i+1]<y1&&Math.sign(P[i]-10)===x&&Math.sign(P[i+2])===z&&Math.abs(P[i]-10)>1.2&&Math.abs(P[i+2])>1.2)n++;return n;};
 assert.ok(apex(-1,1)>0&&apex(1,1)>0,`outermost ${apex(-1,1)}, south face's ${apex(1,1)}`);
 assert.equal(apex(-1,-1),0,'none from the west face short of the outermost');
});
