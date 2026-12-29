// Waverley wave 28, city (C4, wv-calton-hill-d2): the Calton crag's scrub drawn near the eye as bushes growing on the rock, with
// dark clefts between (CALTON_BUSH), not a tint; the Calton Road turret graded from shade to lit round its drum under a smooth cone
// (TURRET_SHAFT_SHADE, TURRET_CONE); the burial ground's wall tablets flat slabs, not gabled boxes (BURIAL_TABLET); and the Calton
// Road block's courses level round it (one rhythm and one anchor for its faces). waverley-city-monuments.ts, waverley-city.ts,
// waverley-city-burial.ts.
import {WAVERLEY_W55_CRAG} from '../src/waverley-rockpier-w55.ts';
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CALTON_BUSH} from '../src/waverley-city-monuments.ts';
import {CALTON_ROAD_BLOCK,TURRET_SHADE,TURRET_SHAFT_SHADE,TURRET_CONE} from '../src/waverley-city.ts';
import {buildBurialGround,BURIAL_TABLET,BURIAL_MONUMENTS} from '../src/waverley-city-burial.ts';
import {Batch} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
after(()=>scene.dispose());
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;assert.ok(m,name);return m;};
const fragment=(name:string)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 mesh(name).material.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W28 C4: the Calton crag and its ground ramp draw bushes and clefts near the eye, the old tint only past CALTON_BUSH.far',()=>{
 for(const name of ['waverley-calton-crag','waverley-ground-cover']){const fs=fragment(name);
  assert.match(fs,/vec4 caltonBush\( vec2 uv, float t, bool zy, float px, out float shade \)/,name);
  assert.match(fs,/float caltonCleft\( vec2 uv, float t, float px \)/,name);
  assert.match(fs,/vec4 cbBush = caltonBush\(/,name);
  assert.ok(fs.includes(`${CALTON_BUSH.far[0].toFixed(3)}`)&&fs.includes(`${CALTON_BUSH.far[1].toFixed(3)}`),`${name}: the far fallback`);
  // the pixel span is taken before any branch (derivatives need uniform flow)
  const px=fs.indexOf('float cbPx'),br=fs.indexOf('if (steep > 0.0)',fs.indexOf('calton-scrub-lawn-begin'));assert.ok(px>0&&(name!=='waverley-ground-cover'||px<br),`${name}: cbPx in uniform flow`);}
 assert.ok(!fragment('waverley-castle-crag').includes('caltonBush'),'the Castle crag untouched');
 // bushes a few pixels across at the d2 eye's ~5 px a metre, lit above their dark undersides, the rock's clefts dark but not black
 // re-pinned W55 (the owner's ruling of 2026-12-29: the photo wins on the Calton crag): one round bush a cell gives way to a ragged cover, its tufts (the two larger octaves) still 1 to 3.5 m
 const B=CALTON_BUSH,S=WAVERLEY_W55_CRAG.scrub;assert.ok(S.cells[1]>=1&&S.cells[0]<=3.5,'tufts 1 to 3.5 m across');
 const l=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];assert.ok(l(B.light)>=4*l(B.dark)&&B.light[1]>B.light[0]&&B.light[0]>B.light[2],'a green bush, lit over dark');
 assert.ok(1-WAVERLEY_W55_CRAG.rock.crevice>=.3&&1-WAVERLEY_W55_CRAG.rock.crevice<=.7&&B.far[0]>=.4,'clefts dark but not black; the bushes drawn to about 0.5 m a pixel');
});

test('W28 C4: the Calton Road turret\'s blind shaft grades from shade to lit round the drum; its band keeps the lit-stone floor',()=>{
 const T=CALTON_ROAD_BLOCK,limb=(name:string)=>{const m=mesh(name),P=m.geometry.getAttribute('position'),C=m.geometry.getAttribute('color');let s=0,n=Infinity;
  for(let i=0;i<P.count;i++){const dx=P.getX(i)-T.at[0],dz=P.getZ(i)-T.at[1];if(Math.abs(Math.hypot(dx,dz)-T.r)>1e-3)continue;if(dz>.95*T.r)s=Math.max(s,C.getY(i));if(dz<-.95*T.r)n=Math.min(n,C.getY(i));}return [s,n];};
 const [s,n]=limb('waverley-building-ashlar');assert.ok(s>=2*n,`shaft south ${s.toFixed(3)} against north ${n.toFixed(3)}`);
 assert.ok(TURRET_SHAFT_SHADE[0]-TURRET_SHAFT_SHADE[1]<=.6&&TURRET_SHAFT_SHADE[0]+TURRET_SHAFT_SHADE[1]>=1.25,'the shaft from .6 or less to 1.25 or more');
 assert.ok(TURRET_SHADE[0]-TURRET_SHADE[1]>=.93-1e-9&&TURRET_SHADE[0]+TURRET_SHADE[1]>=1.3,'the band steeper, its north limb at the W13/W20 floor');
});

test('W28 C4: the turret\'s cone shades round: each eave vertex takes the smooth cone\'s normal, and its slate is lifted',()=>{
 const T=CALTON_ROAD_BLOCK,R=T.r+T.flare,m=mesh('waverley-building-tops'),P=m.geometry.getAttribute('position'),N=m.geometry.getAttribute('normal');let rim=0,smooth=0;
 for(let i=0;i<P.count;i++){const dx=P.getX(i)-T.at[0],dz=P.getZ(i)-T.at[1],l=Math.hypot(dx,dz);if(Math.abs(l-R)>1e-3||N.getY(i)<.2)continue;rim++;
  const h=Math.hypot(N.getX(i),N.getZ(i));if(h>1e-6&&Math.abs((N.getX(i)*dx+N.getZ(i)*dz)/(h*l)-1)<1e-4)smooth++;}
 assert.ok(rim>=2*T.sides,`${rim} cone eave vertices`);assert.equal(smooth,rim,'every eave vertex\'s normal leans straight out from the axis');
 assert.ok(TURRET_CONE.lift>1.5&&TURRET_CONE.lift<3);
});

test('W28 C4: the burial ground\'s wall tablets are flat-topped slabs (no gable end anywhere among its stones), its drums low-capped',()=>{
 const stone=new Batch({colored:true}),{kinds}=buildBurialGround(stone,()=>0,[],[1,1,1]);assert.ok((kinds.tablet??0)>=5,JSON.stringify(kinds));
 assert.ok(BURIAL_TABLET.depth<=.25);
 // and a mausoleum drum under a low cap, not a 0.6 m cone (a shed's roof from d2)
 assert.ok(BURIAL_MONUMENTS.drum.cap<=.25);
 // a gable end is a lone triangle (its three vertices used by no other) facing sideways; the pyramids and cones face up
 const use=new Map<number,number>();for(const i of stone.indices)use.set(i,(use.get(i)??0)+1);let gables=0;
 for(let t=0;t<stone.indices.length;t+=3){const v=[0,1,2].map(k=>stone.indices[t+k]);if(v.some(i=>use.get(i)!==1))continue;if(Math.abs(stone.normals[v[0]*3+1])<.05)gables++;}
 assert.equal(gables,0,`${gables} gable ends`);
});

test('W28 C4: the Calton Road block\'s faces share one storey grid, so its courses run level round it',()=>{
 const T=CALTON_ROAD_BLOCK,b=data.buildings.find(x=>x.id===T.id)!,m=mesh('waverley-building-walls'),P=m.geometry.getAttribute('position'),U=m.geometry.getAttribute('uv');
 const onRing=(x:number,z:number)=>b.outer.some((a,i)=>{const c=b.outer[(i+1)%b.outer.length],dx=c[0]-a[0],dz=c[1]-a[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<1e-3;});
 const same=(a:number,c:number)=>Math.abs(P.getX(a)-P.getX(c))<1e-4&&Math.abs(P.getZ(a)-P.getZ(c))<1e-4;
 let y0=Infinity,head=Infinity;for(let i=0;i<P.count;i++)if(onRing(P.getX(i),P.getZ(i)))y0=Math.min(y0,P.getY(i));
 for(let i=0;i+3<P.count;i++)if(same(i+1,i+2)&&same(i,i+3)&&P.getY(i+2)>P.getY(i+1)&&[i,i+1].every(k=>onRing(P.getX(k),P.getZ(k))))head=Math.min(head,P.getY(i+2));
 // the faces to the block's wall head (the taller east bays keep their own grid, the W15 eave-head rule)
 const at=y0+8;const vs:number[]=[],rates:number[]=[];
 for(let i=0;i+3<P.count;i++){if(!(same(i+1,i+2)&&same(i,i+3)&&P.getY(i+2)>P.getY(i+1)))continue;
  if([i,i+1].every(k=>onRing(P.getX(k),P.getZ(k)))&&P.getY(i+2)<head+.5&&P.getY(i+1)<=at&&P.getY(i+2)>=at){const r=(U.getY(i+2)-U.getY(i+1))/(P.getY(i+2)-P.getY(i+1));rates.push(r);vs.push(U.getY(i+1)+(at-P.getY(i+1))*r);}
  i+=3;}
 assert.ok(vs.length>=4,`${vs.length} faces`);
 assert.ok(Math.max(...rates)-Math.min(...rates)<1e-4,`storey heights ${Math.min(...rates).toFixed(4)}-${Math.max(...rates).toFixed(4)}`);
 assert.ok(Math.max(...vs)-Math.min(...vs)<1e-3,`v at one height ${Math.min(...vs).toFixed(3)}-${Math.max(...vs).toFixed(3)}`);
});
