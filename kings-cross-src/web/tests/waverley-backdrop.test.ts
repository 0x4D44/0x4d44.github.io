// W3 city C6: the ground beyond the Waverley terrain's extent (web/src/waverley-backdrop.ts): Arthur's Seat from the DTM, the apron
// that closes the world's edge, and the far hills.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {FAR_HILLS,HOLYROOD_PARK,WAVERLEY_BACKDROP_EXTENT,FAR_FOG,APRON} from '../src/waverley-backdrop.ts';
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
 assert.deepEqual(scene.terrainMore,[WAVERLEY_BACKDROP_EXTENT],'the world carves its flat ground out under the park');
 // the crags are steep and dark, the park's grass is not the town's grey
 const col=mesh.geometry.getAttribute('color'),p=pos();let crag=0;for(let i=0;i<p.count;i++)if(col.getX(i)<.27&&col.getY(i)<.24)crag++;
 assert.ok(crag>30,`${crag} crag vertices`);assert.ok(HOLYROOD_PARK.some(([x])=>x>2000)&&HOLYROOD_PARK.some(([x])=>x<1200));
});

test('the park patch meets the main ground edge to edge, and nothing of it is drawn over the main extent',()=>{
 const p=pos(),e=scene.terrain.extent;let joint=0;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(Math.abs(x-e.x1)<1e-6&&z>=WAVERLEY_BACKDROP_EXTENT.z0&&z<=e.z1||Math.abs(z-e.z1)<1e-6&&x>=WAVERLEY_BACKDROP_EXTENT.x0&&x<=e.x1){joint++;assert.ok(Math.abs(y-scene.terrain.heightAt(x,z))<.01,`joint at ${x},${z}`);}}
 assert.ok(joint>40,`${joint} joint vertices`);
 for(let i=0;i<p.count;i+=3){const cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
  assert.ok(!(cx>e.x0+.01&&cx<e.x1-.01&&cz>e.z0+.01&&cz<e.z1-.01),'no backdrop over the main ground');}
});

test('no edge of the drawn ground stands open: just outside every edge the apron runs down to the flat ground (wv-overview\'s pale rims)',()=>{
 const e=scene.terrain.extent,b=WAVERLEY_BACKDROP_EXTENT;
 const edges:[number,number][]=[];
 for(let x=e.x0+8;x<e.x1;x+=96)edges.push([x,e.z0-2]);for(let z=e.z0+8;z<e.z1;z+=96)edges.push([e.x0-2,z]);for(let x=e.x0+8;x<b.x0;x+=96)edges.push([x,e.z1+2]);
 for(let x=b.x0+8;x<b.x1;x+=96)edges.push([x,b.z1+2]);for(let z=b.z0+8;z<b.z1;z+=96)edges.push([b.x1+2,z]);for(let x=e.x1+8;x<b.x1;x+=96)edges.push([x,b.z0-2]);
 for(const [x,z]of edges){const y=surfaceAt(x,z);assert.ok(y!==undefined,`apron at ${x},${z}`);}
 // and its outer rim lies at or under the world's flat ground
 const p=pos();let rim=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)+.5)<1e-6)rim++;assert.ok(rim>100&&APRON>=200);
});

test('the far hills rise on the horizon, with their own longer fog, inside the camera\'s far plane',()=>{
 const allermuir=FAR_HILLS.find(h=>h.name==='Allermuir Hill')!,at=project(allermuir.at[0],allermuir.at[1],{lat:55.9519018,lon:-3.1904199});
 const y=surfaceAt(...at);assert.ok(y!==undefined&&y>allermuir.aod-scene.terrain.datumAod-80,`Allermuir at ${y}`);
 const fog=mesh.geometry.getAttribute('fogScale'),p=pos();let far=0;
 for(let i=0;i<p.count;i++){assert.ok(Math.hypot(p.getX(i),p.getZ(i))<9000);if(Math.abs(fog.getX(i)-FAR_FOG)<1e-6)far++;}
 assert.ok(far>300,`${far} far-hill vertices`);
 const shader={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 (mesh.material as THREE.Material).onBeforeCompile(shader,undefined as unknown as THREE.WebGLRenderer);
 assert.match(shader.vertexShader,/vFogDepth \*= fogScale/);
});
