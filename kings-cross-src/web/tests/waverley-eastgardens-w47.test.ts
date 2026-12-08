// Waverley wave 47, East Princes Street Gardens trees (C3; both city baselines on 8095ac11: the overview's East gardens "open lawn
// dotted with lone trees", R-wv3-c wooded): the railway belt and the south bank filled (web/src/waverley-eastgardens-w47.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as W47 from '../src/waverley-eastgardens-w47.ts';
import {crownShape} from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
after(()=>scene.dispose());
const X=(o:unknown)=>o as Record<string,unknown>;
const E=X(W47).WAVERLEY_W47_EAST as typeof W47.WAVERLEY_W47_EAST|undefined;
const fp=new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer));
const trees=G.placeTrees(scene.terrain,fp);
// the fill's trees: those standing on one of its lattice points' rows, at most `nudge` steps east of it, and not mapped
const lattice=E?W47.w47Lattice():[],mapped=new Set(G.LANDUSE.trees.map(([x,z])=>`${x},${z}`));
const added=E?trees.filter(t=>t.kind==='tree'&&!mapped.has(`${t.x},${t.z}`)&&lattice.some(([x,z])=>z===t.z&&t.x>=x-1e-9&&t.x<=x+E.nudge[0]*E.nudge[1]+1e-6)):[];
// the ground's per-place seed (waverley-city-ground.ts hash)
const h=(x:number,z:number,k=0):number=>{let v=Math.imul(Math.round(x*10)^0x9e3779b9,0x85ebca6b)^Math.imul(Math.round(z*10)+k*7919,0xc2b2ae35);v^=v>>>15;v=Math.imul(v,0x2c1b3c6d);v^=v>>>12;return (v>>>0)/4294967296;};
const cam=(name:string,pos:number[],target:number[],fov:number)=>{const c=new THREE.PerspectiveCamera(fov,1280/800,.1,2e4);c.position.set(pos[0],pos[1],pos[2]);c.lookAt(target[0],target[1],target[2]);c.updateMatrixWorld();c.name=name;return c;};

test('W47 C3: about a hundred park trees fill the East gardens\' railway belt and the south bank, a mapped tree\'s kind and size',()=>{
 assert.ok(E,'WAVERLEY_W47_EAST');
 const north=added.filter(t=>t.z<E.south.from),south=added.filter(t=>t.z>=E.south.from);
 // inside the item's 3,000 triangles: 26 a tree (18 crown, 8 trunk)
 assert.ok(added.length>=80&&added.length*26<=3000,`${added.length} trees added`);
 assert.ok(north.length>=25,`${north.length} on the gardens' side`);
 assert.ok(south.length>=40,`${south.length} on the south bank`);
 assert.ok(added.every(t=>{const f=crownShape(h(t.x,t.z,41),h(t.x,t.z,42),h(t.x,t.z,43),h(t.x,t.z,44),h(t.x,t.z,48));return f.form!=='conifer';}),'pass 2: none a conifer (R-wv3-b, -c: broadleaf)');
 for(const t of added){assert.ok(t.kind==='tree'&&t.height>=G.TREE_SIZE.tree[0]&&t.height<=G.TREE_SIZE.tree[1]&&!t.garden&&!t.full,'a mapped tree\'s size and draw');
  // off the railway's flattened bed by bedClear (a crown reaches at most 1.4 m into its 8 m band)
  for(let k=0;k<16;k++){const a=k*Math.PI/8;assert.ok(Math.abs(scene.terrain.heightAt(t.x+Math.cos(a)*E.bedClear,t.z+Math.sin(a)*E.bedClear)+.2)>=.3,`(${t.x.toFixed(1)}, ${t.z.toFixed(1)}) clear of the bed`);}
  assert.ok(!W47.inW47MoundWedge(t.x,t.z)&&Math.hypot(t.x-E.mound.eye[0],t.z-E.mound.eye[1])>=E.mound.near,'out of the Mound view\'s wedge, and off its eye');}
 // spaced: no two closer than `apart`
 for(const a of added)for(const b of added)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=E.apart-1e-9,'apart');
});

test('W47 C3: the Scott view keeps its lawn, monument and the Balmoral\'s upper floors; the new trees only in its right-hand corner',()=>{
 assert.ok(E,'WAVERLEY_W47_EAST');
 const S=E.scott,c=cam('scott',[...S.eye],[...S.target],S.fov);
 let seen=0;
 for(const t of added){const ch=t.height*G.crownDepth('tree'),cy=t.y+t.height-ch;let inFrame=false;
  for(const [dx,dy,dz] of [[0,t.height,0],[t.crown,cy-t.y,0],[-t.crown,cy-t.y,0],[0,cy-t.y,t.crown],[0,cy-t.y,-t.crown]]){const v=new THREE.Vector3(t.x+dx,t.y+dy,t.z+dz).project(c);if(v.z>=1||Math.abs(v.x)>1||Math.abs(v.y)>1)continue;
   const px=(v.x+1)*640,py=(1-v.y)*400;inFrame=true;
   assert.ok(px>=S.minX&&py>=S.maxTopY,`(${t.x.toFixed(0)}, ${t.z.toFixed(0)}) at view ${px.toFixed(0)}, ${py.toFixed(0)}`);
   assert.ok(!(px>=S.balmoral.x[0]&&px<=S.balmoral.x[1]&&py<S.balmoral.y),'under the Balmoral\'s upper floors');}
  if(inFrame)seen++;}
 // the photo's right-hand wood (R-wv3-b): one shows there at its right edge (MEASURED, Node: 1 of 93 after the Mound and conifer
 // passes; the rest of the belt lies outside the frame or under its other limits)
 assert.ok(seen>=1,`${seen} in the Scott frame`);
});

test('W47 C3: the overview\'s East gardens read wooded: more crowns over the gardens\' frame box than BASE\'s lone trees',()=>{
 assert.ok(E,'WAVERLEY_W47_EAST');
 const c=cam('overview',[199.04,397.92,422.07],[89.9,5,-14.5],50);
 // MEASURED (Node projection): the East gardens and the south bank fill overview x 0-320, y 340-500
 const inBox=(t:{x:number;y:number;z:number;height:number})=>{const v=new THREE.Vector3(t.x,t.y+t.height*.6,t.z).project(c);const px=(v.x+1)*640,py=(1-v.y)*400;return px>=0&&px<=320&&py>=340&&py<=500;};
 const before=trees.filter(t=>!added.includes(t)&&inBox(t)).length,now=trees.filter(inBox).length;
 assert.ok(now>=before*1.6,`${before} -> ${now} crowns`);
});
