// Wave 15 city (C4, C6): from wv-calton-hill-d2, the Calton crag broken into buttresses and its ground ramp in jointed rock, Nelson
// slimmer and telescoped, the Calton Road block's round turret clear of its walls, and Arthur's Seat's face
// in gorse (web/src/waverley-city-monuments.ts, waverley-city.ts, waverley-city-ground.ts, waverley-backdrop.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {caltonCrag,CALTON_CRAG,NELSON,NELSON_FORM,nelsonSeat} from '../src/waverley-city-monuments.ts';
import {CALTON_ROAD_BLOCK} from '../src/waverley-city.ts';
import {gorseShare} from '../src/waverley-backdrop.ts';
import {cragCrowns,CRAG_CROWN} from '../src/waverley-city-ground.ts';
import type {CragClump} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
test.after(()=>scene.dispose());
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;

test('W15 C4: the Calton crag breaks into buttresses and gullies along its run (its face set back 0.9 m or more, RMS, section to section)',()=>{
 const b=new Batch({colored:true});caltonCrag(b,scene.terrain);
 // per 3 m of run (x), one section each, the southernmost reach of the crag's face between 4 and 10 m under its rim: a smooth slab keeps it near one line
 const P=b.positions,reach=new Map<number,number>(),top=new Map<number,number>();
 for(let i=0;i<P.length;i+=3){const k=Math.round(P[i]/3);top.set(k,Math.max(top.get(k)??-Infinity,P[i+1]));}
 for(let i=0;i<P.length;i+=3){const k=Math.round(P[i]/3),d=top.get(k)!-P[i+1];if(d>4&&d<10)reach.set(k,Math.max(reach.get(k)??-Infinity,P[i+2]));}
 const z=[...reach.values()];assert.ok(z.length>=20,`${z.length} sections`);
 // detrended by a running mean over 5 sections: the buttresses and gullies, not the crest line's own curve
 const keys=[...reach.keys()].sort((a,c)=>a-c),res:number[]=[];for(const [i,k] of keys.entries()){const w=keys.slice(Math.max(0,i-2),i+3).map(q=>reach.get(q)!);res.push(reach.get(k)!-w.reduce((a,c)=>a+c,0)/w.length);}
 const sd=Math.sqrt(res.reduce((a,c)=>a+c*c,0)/res.length);
 assert.ok(sd>=.9,`the face's set-back varies ${sd.toFixed(2)} m section to section`);
 assert.ok(CALTON_CRAG.steps>=4);
});

test('W15 C4: the ground ramp under the Calton crag wears the crag map on a vertical projection, in the Calton box, the Castle\'s kept',()=>{
 const m=mesh('waverley-ground-cover');assert.ok(m,'the ground cover');
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.material.onBeforeCompile(sh as never,undefined as never);
 assert.ok(sh.fragmentShader.includes('// calton-rock-face-begin')&&sh.fragmentShader.includes('vCaltonRockW.zy'),'the Calton rock-face projection');
 assert.ok(sh.fragmentShader.includes(`smoothstep(${CALTON_CRAG.box[0].toFixed(1)}-`),'on the Calton crag box');
 assert.ok(sh.fragmentShader.includes('// castle-rock-face-begin'),'the Castle\'s own face kept');
 assert.equal((sh.uniforms.caltonRockMap?.value as THREE.Texture|undefined)?.name,'waverley-crag-joints');
});

test('W15 C4: Nelson slimmer than wave 7 and stepping in like a telescope, each of its five stages 0.3 m a side or more narrower',()=>{
 const m=mesh('waverley-city-monuments'),P=m.geometry.getAttribute('position');
 const drum=data.buildings.find(b=>b.id===NELSON.drum)!,c=drum.outer.reduce((a,v)=>[a[0]+v[0]/drum.outer.length,a[1]+v[1]/drum.outer.length],[0,0]);
 const ground=nelsonSeat(scene.terrain,drum.outer.reduce((q,v)=>[q[0]+v[0]/drum.outer.length,q[1]+v[1]/drum.outer.length],[0,0]) as [number,number]) /* re-pinned W29 (deliberate, same tolerance): Nelson seated on the summit (NELSON_SEAT) */,stage=(drum.height-drum.minHeight)/5;
 // each stage's shaft radius just over its foot
 const r=[0,1,2,3,4].map(i=>{const y=ground+drum.minHeight+i*stage+.01;let best=Infinity;for(let k=0;k<P.count;k++)if(Math.abs(P.getY(k)-y)<.02){const d=Math.hypot(P.getX(k)-c[0],P.getZ(k)-c[1]);if(d<10)best=Math.min(best,d);}return best;});
 for(let i=1;i<5;i++)assert.ok(r[i-1]-r[i]>=.3-1e-6,`stage ${i+1} ${r[i].toFixed(2)} m under stage ${i} ${r[i-1].toFixed(2)} m`);
 // re-pinned W20 (same form of bound): city scorer 2 (318381d5) found Nelson "a little slender" beside R-wv3-d2's broader tower;
 // stout 1.15 to 1.3 (about 0.85 of the obelisk's width), still under wave 7's 1.4, which drew it as wide as the obelisk
 assert.ok(NELSON_FORM.stout<=1.35,'slimmer than the obelisk (R-wv3-d2)');
});

test('W15 C4: the Calton Road turret is round (16 sides) and its axis stands outside the block\'s outline',()=>{
 const T=CALTON_ROAD_BLOCK,b=data.buildings.find(x=>x.id===T.id)!;assert.ok(T.sides>=16);
 const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
 assert.ok(!pip(T.at[0],T.at[1],b.outer),'the turret\'s axis is out of the walls');
 const near=Math.min(...b.outer.map(p=>Math.hypot(p[0]-T.at[0],p[1]-T.at[1])));assert.ok(near<1,`on the corner (${near.toFixed(2)} m)`);
});

test('W15 C6: Arthur\'s Seat\'s face seen from the d2 eye is mostly gorse',()=>{
 // MEASURED (Node raycast from the frozen d2 eye, x 900-1100, y 300-360): the park ground at x 1860-2040, z 90-400, 70-77 m up
 let gold=0,n=0;for(let x=1860;x<=2040;x+=12)for(let z=90;z<=400;z+=12){n++;if(gorseShare(x,z,74)>=.5)gold++;}
 assert.ok(gold>=.8*n,`${gold} of ${n} samples gorse`);
});

test('W15 pass 2: no tall Calton crag crown brighter than the palette\'s middle green (the scorer\'s pale crown, d2 x 312-330, y 318-345)',()=>{
 const clumps:CragClump[]=[];caltonCrag(new Batch({colored:true}),scene.terrain,clumps);const crowns=cragCrowns(clumps),tall=crowns.filter(t=>t.height>CRAG_CROWN.tall);
 assert.ok(tall.length>=5,`${tall.length} tall crowns`);
 for(const t of tall){const [r,g,b]=t.tone!,lum=.2126*r+.7152*g+.0722*b;assert.ok(lum<=CRAG_CROWN.tallLum+1e-9,`a ${t.height.toFixed(1)} m crown at luminance ${lum.toFixed(3)}`);}
});

test('W15 pass 2: the Calton Road turret is blind ashlar below its top storey; only that storey is windowed',()=>{
 const T=CALTON_ROAD_BLOCK,on=(name:string)=>{const P=mesh(name).geometry.getAttribute('position'),ys:number[]=[];for(let i=0;i<P.count;i++)if(Math.abs(Math.hypot(P.getX(i)-T.at[0],P.getZ(i)-T.at[1])-T.r)<1e-3)ys.push(P.getY(i));return ys;};
 const lit=on('waverley-building-walls'),blind=on('waverley-building-ashlar');assert.ok(lit.length>=T.sides*4&&blind.length>=T.sides*4);
 const top=Math.max(...lit);assert.ok(Math.min(...lit)>=top-T.windowed-1e-6,'the windowed stage only the top storey');
 assert.ok(Math.abs(Math.max(...blind)-(top-T.windowed))<1e-6,'the blind shaft up to it');
 // pass 3: the shaft toned down to the block's windowed stone (the ashlar material is paler)
 assert.ok(T.blind.every(v=>v>.6&&v<.95));
});
