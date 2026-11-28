// W3 city C6: the ground beyond the Waverley terrain's extent, so the skyline is not a flat cut and the world has no visible edge.
//  1. Holyrood Park (Arthur's Seat, Salisbury Crags) east and south-east of the extent: SOURCED, the same Scottish Phase V 0.5 m DTM
//     the scene's terrain uses (OGLv3), on a 32 m lattice (data/waverley-backdrop.json, tools/build-waverley-backdrop.ts). Its cover is
//     ASSUMED: grass, gorse and bare crag inside an approximate park outline (HOLYROOD_PARK), a mottled roofscape outside it.
//  2. An apron round the drawn ground (main extent and park patch): APRON m wide, from the edge's own height down to the world's flat
//     ground, so no edge stands open to the sky (the pale-blue rims at the top of wv-overview were the background seen through the
//     step between the terrain's low north edge and the flat plane at y = -0.2).
//  3. The far hills, ASSUMED silhouettes: smooth bumps at the SOURCED summit positions and heights (OS 1:50k, general knowledge) of the
//     Braid, Blackford, Craiglockhart and Corstorphine hills and the Pentland front, 3-8 km out. Their fog runs over FAR_FOG of their
//     depth, so they read as pale blue shapes on the horizon instead of vanishing in the 3 km haze (the haze is the scene's: weather
//     that thickens it hides them too).
// One mesh, one draw. No bitmap textures.
import * as THREE from 'three';
import {createTerrain,buildTerrainMesh} from '../../core/terrain.ts';
import type {Extent,Terrain,TerrainFile} from '../../core/terrain.ts';
import {project} from '../../core/geo.ts';
import type {Pt} from '../../core/geo.ts';
import file from './data/waverley-backdrop.json' with {type:'json'};

export const WAVERLEY_BACKDROP_FILE=file as unknown as TerrainFile;
export const WAVERLEY_BACKDROP_EXTENT:Extent={...file.extent};
const ORIGIN={lat:55.9519018,lon:-3.1904199};
const local=(lat:number,lon:number):Pt=>project(lat,lon,ORIGIN);
/** ASSUMED: the Holyrood Park boundary, traced roughly along Queen's Drive's outer roads (general map knowledge, about 50 m). */
export const HOLYROOD_PARK:Pt[]=([[55.9512,-3.1722],[55.9530,-3.1700],[55.9535,-3.1610],[55.9525,-3.1500],[55.9440,-3.1470],[55.9390,-3.1500],
 [55.9380,-3.1640],[55.9415,-3.1720],[55.9470,-3.1735]] as const).map(([a,b])=>local(a,b));
/** The far hills: summit (lat, lon), SOURCED summit height AOD (m), ASSUMED footprint radius (m) of a smooth bump. */
export const FAR_HILLS=[
 {name:'Blackford Hill',at:[55.9234,-3.1960],aod:164,r:450},
 {name:'Braid Hills',at:[55.9137,-3.2007],aod:208,r:650},
 {name:'Craiglockhart Hill',at:[55.9240,-3.2386],aod:175,r:420},
 {name:'Corstorphine Hill',at:[55.9497,-3.2766],aod:161,r:900},
 {name:'Caerketton Hill',at:[55.8955,-3.2140],aod:478,r:1300},
 {name:'Allermuir Hill',at:[55.8928,-3.2335],aod:493,r:1500},
 {name:'Capelaw Hill',at:[55.8885,-3.2565],aod:454,r:1400},
 {name:'Craigmillar',at:[55.9260,-3.1400],aod:110,r:700},
] as const;
/** ASSUMED: apron width (m); the far hills' fog depth factor; how far out the far hills are drawn (m, inside the camera's 9 km far plane). */
/** ASSUMED: the scene's haze is the lowest layer of the air (station-weather.ts WAVERLEY_HAZE fades out between 100 and 300 m up), so a sight
 *  line to the upper hill runs partly above it: the park's fog depth is cut by up to HAZE_OVER.cut from HAZE_OVER.from to .to m up. */
export const HAZE_OVER={from:20,to:190,cut:.45} as const;
const hazeOver=(y:number)=>{const t=Math.min(1,Math.max(0,(y-HAZE_OVER.from)/(HAZE_OVER.to-HAZE_OVER.from)));return 1-HAZE_OVER.cut*t*t*(3-2*t);};
export const APRON=320,FAR_FOG=.3,FAR_REACH=8600,FAR_STEP=200;
const GROUND_Y=-.2;
const COLOURS={grass:[.36,.43,.22],gorse:[.37,.36,.2],crag:[.25,.22,.2],town:[.4,.39,.37],roof:[.3,.31,.33],apron:[.42,.41,.38],far:[.33,.38,.3]} as const;
const hash=(x:number,z:number,k=0):number=>{let h=Math.imul(Math.round(x)^0x9e3779b9,0x85ebca6b)^Math.imul(Math.round(z)+k*7919,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return (h>>>0)/4294967296;};
const pip=(x:number,z:number,p:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
const inside=(e:Extent,x:number,z:number,m=0)=>x>=e.x0-m&&x<=e.x1+m&&z>=e.z0-m&&z<=e.z1+m;

/** The far hills' height (y, the scene's datum) at a point: the highest of the bumps, GROUND_Y where none rises. */
export function farHillHeight(x:number,z:number,datumAod:number):number{
 let y=GROUND_Y;for(const h of FAR_HILLS){const [cx,cz]=local(h.at[0],h.at[1]),d2=((x-cx)**2+(z-cz)**2)/(h.r*h.r);if(d2>9)continue;y=Math.max(y,(h.aod-datumAod)*Math.exp(-d2*.9));}
 return y;
}

export interface WaverleyBackdrop {group:THREE.Group;stats:{triangles:number;drawCalls:number};/** the ground drawn beyond the main extent (the park patch), for the world's carve */extents:Extent[];
 /** the drawn ground's height wherever it is drawn: the main ground inside its extent, the park patch, the apron, the far hills */groundAt(x:number,z:number):number;dispose():void}

/** `ground`: the scene's drawn ground over the main extent (its edge heights seed the joint and the apron). */
export function buildWaverleyBackdrop(ground:Pick<Terrain,'heightAt'|'extent'|'datumAod'>):WaverleyBackdrop{
 const main=ground.extent,park=createTerrain(WAVERLEY_BACKDROP_FILE),pe=WAVERLEY_BACKDROP_EXTENT;
 const inMain=(x:number,z:number)=>inside(main,x,z);
 const field=(x:number,z:number)=>inMain(x,z)?ground.heightAt(x,z):park.heightAt(x,z);
 const pos:number[]=[],col:number[]=[],fog:number[]=[];
 const put=(x:number,y:number,z:number,c:readonly number[],f=1)=>{pos.push(x,y,z);col.push(c[0],c[1],c[2]);fog.push(f);};
 // 1. the park patch: the quadtree mesh over the patch's extent, 16 m where it meets the main extent (whose edge is a 16 m lattice), less what the main ground draws
 const patch=buildTerrainMesh({extent:pe,heightAt:field,stepIn:(x0,z0,x1,z1)=>x0<=main.x1+16&&z0<=main.z1+16?16:32},{maxLeaf:64,tolerance:()=>.4,detail:(x,z,s)=>x<=main.x1+16&&z<=main.z1+16&&x+s>=main.x0&&z+s>=main.z0});
 const P=patch.positions,I=patch.indices;
 const cover=(x:number,z:number,y:number,slope:number):readonly number[]=>{
  const r=hash(x,z,1);
  if(!pip(x,z,HOLYROOD_PARK)){const c=r<.55?COLOURS.roof:COLOURS.town,k=.85+hash(x,z,2)*.3;return [c[0]*k,c[1]*k,c[2]*k];}
  if(slope>38)return COLOURS.crag; // Salisbury Crags, the summit crags and Samson's Ribs (R-wv3-d2: dark rock faces)
  const g=y>60&&r<.45?COLOURS.gorse:COLOURS.grass,k=.9+hash(x,z,3)*.2;return [g[0]*k,g[1]*k,g[2]*k];};
 const slopeAt=(x:number,z:number)=>{const dx=(field(x+16,z)-field(x-16,z))/32,dz=(field(x,z+16)-field(x,z-16))/32;return Math.atan(Math.hypot(dx,dz))*180/Math.PI;};
 for(let i=0;i<I.length;i+=3){const v=[I[i],I[i+1],I[i+2]];const cx=v.reduce((s,k)=>s+P[k*3],0)/3,cz=v.reduce((s,k)=>s+P[k*3+2],0)/3;
  if(cx>main.x0&&cx<main.x1&&cz>main.z0&&cz<main.z1)continue;
  for(const k of v){const x=P[k*3],z=P[k*3+2],y=P[k*3+1];put(x,y,z,cover(x,z,y,slopeAt(x,z)),hazeOver(y));}}
 // 2. the apron round the union of the main extent and the patch, an outward strip along each outline edge sampled every 16 m, a fan at each convex corner
 const outline:Pt[]=[[main.x0,main.z0],[main.x1,main.z0],[main.x1,pe.z0],[pe.x1,pe.z0],[pe.x1,pe.z1],[pe.x0,pe.z1],[pe.x0,main.z1],[main.x0,main.z1]];
 const out=(a:Pt,b:Pt):Pt=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [dz/l,-dx/l];}; // the ring runs clockwise seen from above (x east, z south): the left normal points out
 const low=GROUND_Y-.3,A=COLOURS.apron;
 const quad=(p:Pt,q:Pt,np:Pt,nq:Pt)=>{const hp=field(...p),hq=field(...q),P2:Pt=[p[0]+np[0]*APRON,p[1]+np[1]*APRON],Q2:Pt=[q[0]+nq[0]*APRON,q[1]+nq[1]*APRON];
  put(p[0],hp,p[1],A);put(q[0],hq,q[1],A);put(Q2[0],low,Q2[1],A);put(p[0],hp,p[1],A);put(Q2[0],low,Q2[1],A);put(P2[0],low,P2[1],A);};
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length],n=out(a,b),len=Math.hypot(b[0]-a[0],b[1]-a[1]),steps=Math.max(1,Math.round(len/16));
  for(let s=0;s<steps;s++){const p:Pt=[a[0]+(b[0]-a[0])*s/steps,a[1]+(b[1]-a[1])*s/steps],q:Pt=[a[0]+(b[0]-a[0])*(s+1)/steps,a[1]+(b[1]-a[1])*(s+1)/steps];quad(p,q,n,n);}
  const c=outline[(i+1)%outline.length],m=out(c,outline[(i+2)%outline.length]),turn=n[0]*m[1]-n[1]*m[0];
  if(turn>0){const h=field(...c);for(let k=0;k<4;k++){const t0=k/4,t1=(k+1)/4,d0=[n[0]*(1-t0)+m[0]*t0,n[1]*(1-t0)+m[1]*t0],d1=[n[0]*(1-t1)+m[0]*t1,n[1]*(1-t1)+m[1]*t1],l0=Math.hypot(d0[0],d0[1]),l1=Math.hypot(d1[0],d1[1]);
   put(c[0],h,c[1],A);put(c[0]+d1[0]/l1*APRON,low,c[1]+d1[1]/l1*APRON,A);put(c[0]+d0[0]/l0*APRON,low,c[1]+d0[1]/l0*APRON,A);}}}
 // 3. the far hills: cells of a FAR_STEP lattice where a hill stands clear of the flat ground, outside the drawn ground and its apron
 const datum=ground.datumAod,drawn=(x:number,z:number)=>inside(main,x,z,APRON)||inside(pe,x,z,APRON);
 const farCol=(x:number,z:number,y:number)=>{const k=.85+hash(x,z,5)*.2+Math.min(.15,y/2000);return [COLOURS.far[0]*k,COLOURS.far[1]*k,COLOURS.far[2]*k];};
 for(let x=-FAR_REACH;x<FAR_REACH;x+=FAR_STEP)for(let z=-FAR_REACH;z<FAR_REACH;z+=FAR_STEP){
  const c:Pt[]=[[x,z],[x+FAR_STEP,z],[x+FAR_STEP,z+FAR_STEP],[x,z+FAR_STEP]];
  if(c.some(([a,b])=>Math.hypot(a,b)>FAR_REACH||drawn(a,b)))continue;
  const h=c.map(([a,b])=>farHillHeight(a,b,datum));if(Math.max(...h)<1)continue;
  for(const t of [[0,2,1],[0,3,2]])for(const k of t)put(c[k][0],h[k],c[k][1],farCol(c[k][0],c[k][1],h[k]),FAR_FOG);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 g.setAttribute('fogScale',new THREE.Float32BufferAttribute(fog,1));g.computeVertexNormals();
 const material=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});material.name='waverley-backdrop';
 material.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float fogScale;')
  .replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth *= fogScale;\n#endif');};
 material.customProgramCacheKey=()=>'waverley-backdrop-fog';
 const mesh=new THREE.Mesh(g,material);mesh.name='waverley-backdrop-ground';mesh.frustumCulled=false;
 const group=new THREE.Group();group.name='waverley-backdrop';group.add(mesh);
 const groundAt=(x:number,z:number)=>{if(inMain(x,z))return ground.heightAt(x,z);if(inside(pe,x,z))return park.heightAt(x,z);
  const far=farHillHeight(x,z,datum);return far>GROUND_Y?far:GROUND_Y;}; // the apron is a short ramp to the flat ground: the camera clamp takes the flat ground there
 let disposed=false;
 return {group,stats:{triangles:pos.length/9,drawCalls:1},extents:[{...pe}],groundAt,dispose(){if(disposed)return;disposed=true;group.removeFromParent();g.dispose();material.dispose();}};
}
