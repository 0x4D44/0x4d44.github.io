// W3 city C6: the ground beyond the Waverley terrain's extent (web/src/waverley-backdrop.ts): Arthur's Seat from the DTM, the apron
// that closes the world's edge, and the far hills.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {FAR_HILLS,HOLYROOD_PARK,WAVERLEY_BACKDROP_EXTENT,FAR_AIR,PARK_AIR,LAND_AIR,WORLD_HALF,FAR_REACH,airTarget} from '../src/waverley-backdrop.ts';
import {createAtmosphere} from '../src/atmosphere.ts';
import {WAVERLEY_HAZE} from '../src/station-weather.ts';
import {forcedObservation,weatherState} from '../src/weather.ts';
import {addWorld} from '../src/world.ts';
import {project} from '../../core/geo.ts';

const scene=buildWaverleyScene({lighting:false});
test.after(()=>scene.dispose());
const mesh=scene.parts.terrain.getObjectByName('waverley-backdrop-ground') as THREE.Mesh;
const pos=()=>mesh.geometry.getAttribute('position');
/** The highest drawn backdrop surface over (x, z), or undefined where none is drawn. */
function surfaceAt(x:number,z:number):number|undefined{
 const p=pos();let best:number|undefined;
 for(let i=0;i<p.count;i+=3){const a=[p.getX(i),p.getZ(i)],b=[p.getX(i+1),p.getZ(i+1)],c=[p.getX(i+2),p.getZ(i+2)];
  const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-9)continue;
  const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/d,w=1-u-v;
  if(u<-1e-6||v<-1e-6||w<-1e-6)continue;const y=u*p.getY(i)+v*p.getY(i+1)+w*p.getY(i+2);if(best===undefined||y>best)best=y;}
 return best;
}

test('Arthur\'s Seat and Salisbury Crags stand beyond the extent, at the DTM\'s height (SOURCED: summit 251 m AOD)',()=>{
 assert.ok(mesh instanceof THREE.Mesh,'the backdrop is drawn');
 const summit=project(55.9441,-3.1618,{lat:55.9519018,lon:-3.1904199}),y=surfaceAt(...summit)!;
 const want=251-scene.terrain.datumAod;assert.ok(Math.abs(y-want)<12,`summit at ${y.toFixed(1)} m, the DTM's ${want.toFixed(1)} m`);
 assert.ok(Math.abs(scene.groundAt!(...summit)-y)<3,'the camera clamp knows the hill');
 assert.deepEqual(scene.terrainMore,[WAVERLEY_BACKDROP_EXTENT,{x0:-WORLD_HALF,z0:-WORLD_HALF,x1:WORLD_HALF,z1:WORLD_HALF}],'the world carves all its flat ground away: the backdrop draws the land beyond');
 // the crags are steep and dark, the park's grass is not the town's grey
 const col=mesh.geometry.getAttribute('color'),p=pos();let crag=0;for(let i=0;i<p.count;i++)if(col.getX(i)<.27&&col.getY(i)<.24)crag++;
 assert.ok(crag>30,`${crag} crag vertices`);assert.ok(HOLYROOD_PARK.some(([x])=>x>2000)&&HOLYROOD_PARK.some(([x])=>x<1200));
});

test('the park patch meets the main ground edge to edge, and nothing of it is drawn over the main extent',()=>{
 const p=pos(),e=scene.terrain.extent;let joint=0;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(Math.abs(x-e.x1)<1e-6&&z>=WAVERLEY_BACKDROP_EXTENT.z0&&z<=e.z1||Math.abs(z-e.z1)<1e-6&&x>=WAVERLEY_BACKDROP_EXTENT.x0&&x<=e.x1){joint++;const nor=mesh.geometry.getAttribute('normal'),air=mesh.geometry.getAttribute('air');if(Math.abs(nor.getY(i))>.01&&air.getW(i)===0)assert.ok(Math.abs(y-scene.terrain.heightAt(x,z))<.01,`joint at ${x},${z}`);}} // (a skirt post, normal level, may stand at a corner)
 assert.ok(joint>40,`${joint} joint vertices`);
 for(let i=0;i<p.count;i+=3){const cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert.ok(!(cx>e.x0+.01&&cx<e.x1-.01&&cz>e.z0+.01&&cz<e.z1-.01),'no backdrop over the main ground');}
});

test('no edge of the drawn ground stands open: a skirt joins every edge to the flat world plane, and nothing lies just under that plane (wv-overview\'s rims and flecks)',()=>{
 const e=scene.terrain.extent,b=WAVERLEY_BACKDROP_EXTENT,p=pos(),key=(x:number,z:number)=>`${Math.round(x)},${Math.round(z)}`;
 const ys=new Map<string,number[]>();for(let i=0;i<p.count;i++){const k=key(p.getX(i),p.getZ(i));let a=ys.get(k);if(!a)ys.set(k,a=[]);a.push(p.getY(i));}
 const outline:[number,number][][]=[[[e.x0,e.z0],[e.x1,e.z0]],[[e.x0,e.z0],[e.x0,e.z1]],[[e.x0,e.z1],[b.x0,e.z1]],[[b.x0,b.z1],[b.x1,b.z1]],[[b.x1,b.z0],[b.x1,b.z1]],[[e.x1,b.z0],[b.x1,b.z0]],[[e.x1,e.z0],[e.x1,b.z0]],[[b.x0,e.z1],[b.x0,b.z1]]];
 let walls=0;
 for(const [[x0,z0],[x1,z1]]of outline){const n=Math.round(Math.hypot(x1-x0,z1-z0)/16);for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n,h=scene.groundAt!(x,z);
  if(Math.abs(h+.2)<.05)continue;const at=ys.get(key(x,z))??[];assert.ok(at.some(y=>Math.abs(y+.2)<1e-6)&&at.some(y=>Math.abs(y-h)<.05),`skirt at ${x},${z} (ground ${h.toFixed(1)})`);walls++;}}
 assert.ok(walls>300,`${walls} skirt posts`);
 const drawn=(x:number,z:number)=>x>=e.x0-.01&&x<=e.x1+.01&&z>=e.z0-.01&&z<=e.z1+.01||x>=b.x0-.01&&x<=b.x1+.01&&z>=b.z0-.01&&z<=b.z1+.01;
 for(let i=0;i<p.count;i++)if(!drawn(p.getX(i),p.getZ(i)))assert.ok(p.getY(i)>=-.2-1e-6,`nothing under the flat plane outside the drawn ground (${p.getX(i)},${p.getY(i)},${p.getZ(i)})`);
});

test('the far hills rise on the horizon, with their own longer fog, inside the camera\'s far plane',()=>{
 const allermuir=FAR_HILLS.find(h=>h.name==='Allermuir Hill')!,at=project(allermuir.at[0],allermuir.at[1],{lat:55.9519018,lon:-3.1904199});
 const y=surfaceAt(...at);assert.ok(y!==undefined&&y>allermuir.aod-scene.terrain.datumAod-80,`Allermuir at ${y}`);
 const air=mesh.geometry.getAttribute('air'),p=pos();let far=0;
 for(let i=0;i<p.count;i++){assert.ok(Math.max(Math.abs(p.getX(i)),Math.abs(p.getZ(i)))<=FAR_REACH+1e-6);if(p.getY(i)>40&&air.getW(i)===1)assert.ok(Math.hypot(p.getX(i),p.getZ(i))<9000,'a hill inside the far plane');if(air.getW(i)===1&&p.getY(i)>40){far++;assert.ok(Math.abs(air.getX(i)-FAR_AIR.depth)<1e-6);}}
 // round 1: the hills read lighter than the sky behind them. Their fog is capped and veils towards a darker shade of the fog colour, the park's less
 assert.ok(FAR_AIR.cap<1&&FAR_AIR.shade<1&&PARK_AIR.cap<FAR_AIR.cap&&PARK_AIR.depth>FAR_AIR.depth&&LAND_AIR.cap<1&&LAND_AIR.shade<1);
 // smooth shading: normals are the ground's, not the facets'
 const nor=mesh.geometry.getAttribute('normal');let tilted=0;for(let i=0;i<p.count;i+=3)if(nor.getY(i)>0&&(Math.abs(nor.getX(i)-nor.getX(i+1))>1e-3||Math.abs(nor.getZ(i)-nor.getZ(i+2))>1e-3))tilted++;assert.ok(tilted>1000,`${tilted} smoothly shaded triangles`);
 assert.ok(far>300,`${far} far-hill vertices`);
 const shader={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 (mesh.material as THREE.Material).onBeforeCompile(shader,undefined as unknown as THREE.WebGLRenderer);
 assert.match(shader.vertexShader,/vFogDepth \*= air\.x/);assert.match(shader.vertexShader,/cameraPosition\.y/,'the far hills sink from high views');
 assert.match(shader.fragmentShader,/fogColor \* mix\( 1\.0, vAir\.y/);assert.match(shader.fragmentShader,/min\( airFog, airCap \)/);
});

test('the land runs on under every far ridge to the horizon: no sky between a hill and the city (round 2, wv-calton-hill-panorama x 825-930)',()=>{
 // every point of the plain from the drawn ground's edge out to FAR_REACH is covered, so a sight line under a ridge lands on land
 const e=scene.terrain.extent,b=WAVERLEY_BACKDROP_EXTENT;let n=0;
 for(let x=-FAR_REACH+150;x<FAR_REACH;x+=1100)for(let z=-FAR_REACH+150;z<FAR_REACH;z+=1100){
  if(x>=e.x0&&x<=e.x1&&z>=e.z0&&z<=e.z1||x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)continue;n++;
  const y=surfaceAt(x,z);assert.ok(y!==undefined&&y>=-.2-1e-6,`land at ${x},${z}`);}
 assert.ok(n>200);
 // the panorama's sight line at x 830, y 410 (2-4 km out, south-west): land, not sky
 assert.ok(surfaceAt(-2600,2180)!==undefined&&surfaceAt(-5200,2550)!==undefined);
});

test('at night the hills and plain veil towards a colour darker than the night sky\'s horizon; by day their veil is unchanged (round 3)',()=>{
 const sceneA=new THREE.Scene(),world=addWorld(sceneA,{grid:false});
 const atmosphere=createAtmosphere({scene:sceneA,world,sites:null,litFogCloud:true,location:{lat:55.9519,lon:-3.1904},haze:WAVERLEY_HAZE,cityFogTint:[.215,.185,.16]});
 const camera=new THREE.PerspectiveCamera(),target=new THREE.Vector3();camera.position.set(365,45.4,-301);let wall=0;
 const at=(iso:string)=>{const t=Date.parse(iso);atmosphere.update({camera,target,timeMs:t,wallMs:wall+=1000,weather:weatherState(forcedObservation('clear',t))});
  const fog=(sceneA.fog as THREE.Fog).color.toArray() as [number,number,number];
  const pos=world.sky.geometry.getAttribute('position'),col=world.sky.geometry.getAttribute('color');let lum=Infinity,horizon:[number,number,number]=[0,0,0];
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>=0&&pos.getY(i)<300){const c:[number,number,number]=[col.getX(i),col.getY(i),col.getZ(i)],l=.2126*c[0]+.7152*c[1]+.0722*c[2];if(l<lum){lum=l;horizon=c;}}
  return {fog,horizon,lum};};
 const L=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
 try{
  const night=at('2026-11-28T22:00:00Z');
  for(const air of [FAR_AIR,PARK_AIR,LAND_AIR]){const t=airTarget(night.fog,air.shade);
   assert.ok(L(t)<.8*night.lum,`night veil ${t.map(v=>v.toFixed(4))} against the horizon ${night.horizon.map(v=>v.toFixed(4))}`);
   for(let k=0;k<3;k++)assert.ok(t[k]<night.horizon[k],'darker in every channel');}
  const day=at('2026-06-21T11:00:00Z');
  for(const air of [FAR_AIR,PARK_AIR,LAND_AIR])airTarget(day.fog,air.shade).forEach((v,k)=>assert.ok(Math.abs(v-day.fog[k]*air.shade)<1e-9,'the day veil is the fog colour times its shade, as before'));
 }finally{atmosphere.dispose();}
});
