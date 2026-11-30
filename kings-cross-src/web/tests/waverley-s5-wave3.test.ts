// Wave 3, S5: the central block's hipped roof and dressed elevations, the hall's coffered ring, iron infill and globe pendants, and the
// hall and shopfronts after dark (graded, never the daylit glow the e99bccb0 score measured at 22:00).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {buildWaverleyStation} from '../src/waverley-station.ts';
import {centralBlockBatches,WAVERLEY_SHOP_POOL,WAVERLEY_BLOCK,WAVERLEY_BLOCK_HEIGHT,WAVERLEY_BLOCK_PAINT,WAVERLEY_CENTRAL_BLOCK_ID,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,bookingHallPendants,bookingHallWell,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),block=data.buildings.find(b=>b.id===WAVERLEY_CENTRAL_BLOCK_ID)!,base=WAVERLEY_LEVELS.ground;
const flat={rangeUnder:()=>({min:base,max:base,mean:base})};
const same=(a:readonly number[],b:readonly number[]):boolean=>a.every((v,i)=>Math.abs(v-b[i]!)<1e-6);

test('S5 wave 3: the block\'s roof is hipped slate round a lead deck, the lantern standing in the deck',()=>{
 const {top}=centralBlockBatches(block,0,[bookingHallWell()]),tan=Math.tan(WAVERLEY_BLOCK.roofPitch*Math.PI/180);
 let slopes=0,deck=0;
 for(let i=0;i<top.indices.length;i+=3){
  const n=top.normals.slice(top.indices[i]!*3,top.indices[i]!*3+3);
  if(Math.abs(n[1]!-1/Math.hypot(1,tan))<1e-3)slopes++;else if(n[1]!>.999)deck++;
 }
 assert.ok(slopes>=20,`${slopes} sloped slate triangles at ${WAVERLEY_BLOCK.roofPitch} degrees`);
 const ys=top.positions.filter((_,i)=>i%3===1),ridge=Math.max(...ys);
 // Low (round 2: the 3.4 m ridges hid North Bridge's arch and the glazing behind): about a metre over the eaves.
 assert.ok(ridge>WAVERLEY_BLOCK_HEIGHT+.7&&ridge<=WAVERLEY_BLOCK_HEIGHT+.03+WAVERLEY_BLOCK.roofRise+1e-9&&WAVERLEY_BLOCK.roofRise<=1.2,`ridges at ${ridge.toFixed(2)} m`);
 assert.ok(Math.min(...ys)>=WAVERLEY_BLOCK_HEIGHT,'the eaves stand on the walls');
 assert.ok(deck>0,'a flat lead deck round the well');
 // The ridges stay clear of the well: nothing of the roof over it.
 const s=buildWaverleyStation(data,flat);s.platforms.updateMatrixWorld(true);
 const meshes:THREE.Object3D[]=[];s.platforms.traverse(o=>{if(o instanceof THREE.Mesh)meshes.push(o);});
 const [cx,cz]=bookingHallFrame().centre,hit=new THREE.Raycaster(new THREE.Vector3(cx,80,cz),new THREE.Vector3(0,-1,0)).intersectObjects(meshes,false)[0];
 assert.equal(hit?.object.name,'waverley-booking-hall-lantern');
 s.dispose();
});

test('S5 wave 3: the block\'s elevations carry entrances, sills, hoods, a frieze with modillions and a rusticated ground floor',()=>{
 const {stone,windows}=centralBlockBatches(block,0),doorway=rgb(WAVERLEY_BLOCK_PAINT.doorway),channel=rgb(WAVERLEY_BLOCK_PAINT.channel);
 let doors=0,channels=0;
 for(let v=0;v<stone.count;v+=1){const c=stone.colors.slice(v*3,v*3+3);if(same(c,doorway))doors++;if(same(c,channel))channels++;}
 assert.ok(doors/4>=8,`${doors/4} dark entrances`);
 assert.ok(channels/4>=4*6,`${channels/4} rustication channels`);
 const panes=windows.triangles/2,dressing=rgb(WAVERLEY_BLOCK_PAINT.dressing);
 // Every window has a sill: a dressing face just under its bottom edge.
 const yDressing=new Set<number>();for(let v=0;v<stone.count;v++)if(same(stone.colors.slice(v*3,v*3+3),dressing))yDressing.add(Math.round(stone.positions[v*3+1]!*100));
 for(const [i,f]of WAVERLEY_BLOCK.storeys.map((_,i)=>[i,WAVERLEY_BLOCK.storeys.slice(0,i).reduce((a,b)=>a+b,0)]))
  assert.ok(yDressing.has(Math.round((f+WAVERLEY_BLOCK.sills[i])*100)),`sills on storey ${i}`);
 assert.ok(panes>=40,`${panes} windows`);
 // Every entrance has its paned leaf and fanlight (round 2: flat black rectangles).
 for(let v=0;v<stone.count;v+=4)if(same(stone.colors.slice(v*3,v*3+3),doorway)){
  const c=[0,1,2,3].map(k=>stone.positions.slice((v+k)*3,(v+k)*3+3)).reduce((a,p)=>a.map((x,i)=>x+p[i]!/4),[0,0,0]);
  let near=0;for(let w=0;w<windows.count;w++)if(Math.hypot(windows.positions[w*3]!-c[0]!,windows.positions[w*3+2]!-c[2]!)<1.2&&windows.positions[w*3+1]!<WAVERLEY_BLOCK.doorTop+.1)near++;
  assert.ok(near>=8,`a leaf and a fanlight in the entrance at ${c.map(x=>x.toFixed(1))}`);
 }
});

test('S5 wave 3: the hall has a coffered ring at the dome\'s rim, iron under its laylights and globe pendants, not boxes',()=>{
 const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),H=WAVERLEY_HALL,[cx,cz]=bookingHallFrame().centre;
 const iron=rgb(WAVERLEY_HALL_PAINT.iron),globe=rgb(WAVERLEY_HALL_PAINT.pendant),frame=rgb(WAVERLEY_HALL_PAINT.frame);
 let bars=0,ribs=0;const globeNormals=new Set<string>();
 for(let i=0;i<interior.indices.length;i+=3){
  const v=interior.indices[i]!,p=interior.positions.slice(v*3,v*3+3),c=interior.colors.slice(v*3,v*3+3),n=interior.normals.slice(v*3,v*3+3);
  if(same(c,iron)&&Math.abs(p[1]!-(H.height+H.laylightRecess-.04))<1e-9)bars++;
  const r=Math.hypot(p[0]!-cx,p[2]!-cz);
  if(same(c,frame)&&r>H.drumRadius-.1&&r<H.drumRadius+H.cofferRing+.1&&p[1]!>H.height)ribs++;
  if(same(c,globe))globeNormals.add(n.map(x=>x.toFixed(2)).join());
 }
 assert.ok(bars>=8*(H.laylightBars+1)*2*2,`${bars} iron bar triangles under the laylights`);
 // Re-pinned in wave 7 pass 2 (was: ribs >= 32 radial ribs x 4): the w7 hall p1 score read the radial ribs as gear teeth round the
 // well, where R-wv1-c has a flat moulded surround; the ring's frame-coloured parts are now two flat moulding rings, two triangles a
 // segment each, so at least that many.
 assert.ok(ribs>=2*H.ringSegments*2,`${ribs} coffer ring moulding triangles`);
 assert.ok(globeNormals.size>=24,`the globes are rounded (${globeNormals.size} facet normals; a cube has 6)`);
 assert.equal(bookingHallPendants().length,8);
});

/** The shader text between a patch's markers, from the station itself (its floor below zero, as in the scene: the round-1 HOLD was a
 *  `y--0.2` that no GPU compiles, so the shopfronts' trim was never drawn). The whole text must read as GLSL, not only the snippet. */
const station=buildWaverleyStation(data,flat),nightScene=new THREE.Scene();nightScene.add(station.platforms);
function nightCode(name:string,marker:string):string{
 const m=(nightScene.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const glow=createWaverleyGlow(nightScene);glow.setLevel(1);
 const shader={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(shader,{} as THREE.WebGLRenderer);glow.setLevel(0);glow.dispose();
 const code=shader.fragmentShader.split(`// ${marker}-begin`)[1]?.split(`// ${marker}-end`)[0];
 assert.ok(code,`${name} carries ${marker}`);
 assert.doesNotMatch(code!,/--/,'no `--` (a negative number after a minus) in the patch');
 return code!;
}
const run=(code:string,world:number[],normal:number[],diffuse:number[]):number=>{
 const vars={vStationLampWorld:world,vStationLampNormal:normal,diffuseColor:[...diffuse,1],uStationLampLevel:1,totalEmissiveRadiance:[.6,.65,.66]};
 new Glsl('').run(code,{vars});const e=vars.totalEmissiveRadiance as number[];return .2126*e[0]!+.7152*e[1]!+.0722*e[2]!;
};

test('S5 wave 3 night: the dome and laylights glow only from the pendants below, bright in the middle, dark at the rim; windows go dark',()=>{
 const code=nightCode('waverley-booking-hall-glass','booking-hall-night'),[cx,cz]=bookingHallFrame().centre,pale=[.9,.9,.88],y=WAVERLEY_HALL.height+2;
 const at=(r:number)=>run(code,[cx+r,y,cz],[0,-.8,.6],pale);
 assert.ok(at(0)<.45,`dome centre ${at(0).toFixed(3)}: not the daylit glow`);
 // Re-pinned in wave 7 pass 2 (was: centre > 3x the rim): the w7 hall p1 score read the bright centre over a dark lace band as
 // implausible at 22:00, nothing visible lighting it; the dome glass now takes one dim, even glow from the lamps under it, its centre
 // no more than 1.5x its rim and both dim.
 assert.ok(at(0)<=1.5*at(3.9)&&at(0)>=at(3.9)&&at(0)<.1,`dome even and dim: centre ${at(0).toFixed(3)}, rim ${at(3.9).toFixed(3)}`);
 const [px,pz]=bookingHallPendants()[0]!,lay=(d:number)=>run(code,[px+d,y,pz],[0,-1,0],pale);
 assert.ok(lay(0)>3*lay(2.2),`laylight graded: over the pendant ${lay(0).toFixed(3)}, edge ${lay(2.2).toFixed(3)}`);
 const [wx,wz]=bookingHallFrame().at(.04,6);assert.ok(run(code,[wx,5,wz],[1,0,0],pale)<.06,'the hall windows are dark');
});

test('S5 wave 3 night: the globes glow and pool light on the hall floor; the shopfront glass is graded',()=>{
 const room=nightCode('waverley-booking-hall','booking-hall-lamps'),[px,pz]=bookingHallPendants()[0]!,floor=[.2,.19,.17];
 const under=run(room,[px,0,pz],[0,1,0],floor)-run(room,[px,0,pz],[0,1,0],[0,0,0]),away=run(room,[px+4,0,pz+4],[0,1,0],floor)-run(room,[px+4,0,pz+4],[0,1,0],[0,0,0]);
 assert.ok(under>4*Math.max(away,1e-4),`a pool under the pendant (${under.toFixed(3)}) and none between (${away.toFixed(3)})`);
 assert.ok(run(room,[px,4,pz],[0,-1,0],rgb(WAVERLEY_HALL_PAINT.pendant))>1.5,'the opal globes glow');
 assert.ok(run(room,[px,4,pz],[0,-1,0],rgb(WAVERLEY_HALL_PAINT.gilt))<1,'the gilt does not');
 const shop=nightCode('waverley-concourse-units','shopfront-night'),glass=rgb(0x34444e);
 assert.ok(run(shop,[0,2.3,0],[1,0,0],glass)>1.5*run(shop,[0,.5,0],[1,0,0],glass)-.6,'the glass is brighter up by the shop\'s lights than at the riser');
});

test('S5 wave 3 night: every shopfront pools its light on the floor in front of it, after dark only',()=>{
 const s=buildWaverleyStation(data,flat),pools=s.platforms.getObjectByName('waverley-shop-pools') as THREE.Mesh;
 assert.ok(pools,'the pools are drawn');const pos=pools.geometry.getAttribute('position');
 assert.ok(pos.count/4>=10,`${pos.count/4} shopfront pools`);
 for(let i=0;i<pos.count;i++)assert.ok(Math.abs(pos.getY(i)-base-WAVERLEY_SHOP_POOL.lift)<1e-6,'on the floor');
 const m=pools.material as THREE.MeshBasicMaterial;assert.equal(m.blending,THREE.AdditiveBlending);assert.equal(m.depthWrite,false);
 const shader={vertexShader:THREE.ShaderLib.basic.vertexShader,fragmentShader:THREE.ShaderLib.basic.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
 const code=shader.fragmentShader.split('// shop-pool-begin')[1]!.split('// shop-pool-end')[0]!;
 const alpha=(uv:number[],night:number):number=>{const vars={diffuseColor:[1,1,1,1],vShopPool:uv,uShopNight:night};new Glsl('').run(code,{vars});return (vars.diffuseColor as number[])[3]!;};
 assert.equal(alpha([0,0],0),0,'nothing by day');
 assert.ok(alpha([0,0],1)>.9&&alpha([1,0],1)<.06,'a pool, bright at its middle, gone at its edge');
 s.dispose();
});

test('S5 wave 3: from the platform 11 eye the concourse shopfronts are seen, not hidden by the block\'s new walls',()=>{
 const s=buildWaverleyStation(data,flat);s.platforms.updateMatrixWorld(true);s.roof.updateMatrixWorld(true);
 const meshes:THREE.Object3D[]=[];for(const g of [s.platforms,s.roof])g.traverse(o=>{if(o instanceof THREE.Mesh&&o.visible)meshes.push(o);});
 const trim=s.platforms.getObjectByName('waverley-concourse-units') as THREE.Mesh;
 assert.ok(trim&&trim.visible&&trim.geometry.index!.count>1000,'the shopfront trim and glass are drawn');
 // tools/evidence.mjs 'wv-platform-11-east' (frozen); the shops at about (0-335, 430-525) of its 1280 x 800 frame.
 const cam=new THREE.PerspectiveCamera(60,1.6,.1,1000);cam.position.set(20,2.515,35.3);cam.lookAt(65,6,23.44);cam.updateMatrixWorld();
 // Wave 15 (re-pin, deliberate): the glass is now recessed 0.27 m in stone reveals, which share the block's sandstone mesh, so a ray may
 // meet a shopfront's reveal or pier side rather than its trim. That counts as the shopfront when the hit is within 0.7 m of a unit's
 // wall and more than 0.7 m from the central block's (the walls this test guards against). Same four rays, same threshold.
 const edge=(p:THREE.Vector3,ring:readonly (readonly number[])[]):number=>{let d=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i]!,b=ring[(i+1)%ring.length]!,ex=b[0]!-a[0]!,ez=b[1]!-a[1]!,l2=ex*ex+ez*ez,t=Math.max(0,Math.min(1,((p.x-a[0]!)*ex+(p.z-a[1]!)*ez)/l2));d=Math.min(d,Math.hypot(p.x-a[0]!-t*ex,p.z-a[1]!-t*ez));}return d;};
 const units=data.buildings.filter(b=>WAVERLEY_CONCOURSE_UNIT_IDS.includes(b.id));
 const onShopfront=(p:THREE.Vector3):boolean=>units.some(u=>edge(p,u.outer)<=.7)&&edge(p,block.outer)>.7;
 let seen=0;for(const px of [60,150,240,320]){const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(px/640-1,1-480/400),cam);
  const hit=r.intersectObjects(meshes,false).find(h=>h.object.name!=='waverley-shop-pools');if(hit?.object===trim||hit&&onShopfront(hit.point))seen++;}
 assert.ok(seen>=3,`${seen} of 4 rays meet the shopfronts`);
 s.dispose();
});

test('S5 wave 3: under the bridge deck that crosses the block the roof stays flat, so no ridge shows through the road',async()=>{
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const scene=buildWaverleyScene({lighting:false});scene.group.updateMatrixWorld(true);
 const top=scene.group.getObjectByName('waverley-central-block-top') as THREE.Mesh,deck=scene.group.getObjectByName('waverley-bridge-decks') as THREE.Mesh;
 const o=block.outer,ring=[o[0]!,o[1]!,o[3]!];// the roof's own frame: from the south-west corner, t to the north-west, s to the south-east
 const T=[ring[1]![0]-ring[0]![0],ring[1]![1]-ring[0]![1]],S=[ring[2]![0]-ring[0]![0],ring[2]![1]-ring[0]![1]],lt=Math.hypot(T[0]!,T[1]!),ls=Math.hypot(S[0]!,S[1]!);
 let crossed=0;
 for(let s=1;s<ls;s+=1.5)for(let t=1;t<lt;t+=1.5){
  const x=ring[0]![0]+S[0]!/ls*s+T[0]!/lt*t,z=ring[0]![1]+S[1]!/ls*s+T[1]!/lt*t,ray=new THREE.Raycaster(new THREE.Vector3(x,80,z),new THREE.Vector3(0,-1,0));
  const d=ray.intersectObject(deck)[0],r=ray.intersectObject(top)[0];
  if(d&&r){crossed++;assert.ok(r.point.y<d.point.y-.2,`roof ${r.point.y.toFixed(2)} under the deck ${d.point.y.toFixed(2)} at s ${s}, t ${t}`);}
 }
 assert.ok(crossed>50,`${crossed} points where the deck crosses the block`);
 scene.dispose();
});
