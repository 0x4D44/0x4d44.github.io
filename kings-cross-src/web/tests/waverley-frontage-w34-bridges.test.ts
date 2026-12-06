// Wave 34 bridges (frontage baselines dc25aa63, F4): Waverley Bridge's pale columns at the girder line, the girder weathered, the
// parapet's deck side jointed and grained, and its night light graded to the lamps.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyScene,waverleyTrackSegments} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {BRIDGE_COLOURS,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_COLUMN,WAVERLEY_BRIDGE_SHADE,WAVERLEY_GIRDER_PLATE} from '../src/waverley-frontage-bridges.ts';
import {WAVERLEY_FRONT_COLUMN,WAVERLEY_PARAPET_NIGHT_W34,bridgeWeatherW34,parapetNightW34} from '../src/waverley-bridges-w34.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan} from '../src/waverley-station-structure.ts';
import {waverleyWestCanopies} from '../src/waverley-furniture.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {rgb} from '../src/materials.ts';
import {Glsl,Mat} from './glsl.ts';
type Pt=[number,number];
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at(s:number,t:number):Pt;width(s:number):number};deck:(p:Pt)=>number;front:{x:number;z:number;bottom:number;top:number}[]};

test('wave 34 F4: five pale columns at the girder line, in front of the veil, each where the platform rule allows one, clear of the canopies',()=>{
 const data=unpackWaverleyScene(sceneFile as never),platforms=data.platforms.map(p=>p.path as Pt[]),tracks=waverleyTrackSegments(data).map(([a,b,c,d])=>[[a,b],[c,d]] as [Pt,Pt]);
 const K=WAVERLEY_FRONT_COLUMN,f=wb.frame;
 // pass 2 (the LAND score: one column pierced a canopy's roof and one grazed a valance): 0.2 m or more of air between shaft and canopy
 const roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID))!,canopies=waverleyWestCanopies(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS));
 assert.equal(canopies.length,5);
 for(const c of wb.front)for(const {a,b,halfWidth} of canopies){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],along=(c.x-a[0])*u[0]!+(c.z-a[1])*u[1]!,across=Math.abs((c.z-a[1])*u[0]!-(c.x-a[0])*u[1]!),gap=Math.max(-along,along-L,across-halfWidth);
  assert.ok(gap>=K.foot+.2,`column at ${c.x.toFixed(1)},${c.z.toFixed(1)}: axis ${gap.toFixed(2)} m from a canopy's edge`);}
 assert.equal(wb.front.length,5,'five of the six support lines');
 assert.ok(K.base<=WAVERLEY_BRIDGE_COLUMN.base,'its base inside the rule\'s');
 wb.front.forEach((c,i)=>{
  assert.ok(WAVERLEY_BRIDGE_COLUMN.allowed([c.x,c.z],platforms,tracks),`column ${i}: on a platform, off the edge zone, clear of the trains`);
  const [x,z]=f.at(K.s[i]!,0),inner=f.at(K.s[i]!,WAVERLEY_BRIDGE_SHADE.inset/f.width(K.s[i]!));
  assert.ok(Math.abs(Math.hypot(c.x-x,c.z-z)-K.out)<1e-6&&Math.hypot(c.x-inner[0],c.z-inner[1])>=K.out+.1,'its axis stands in front of the veil');
  assert.equal(c.bottom,WAVERLEY_LEVELS.platform);
  assert.ok(Math.abs(c.top-(wb.deck([c.x,c.z])-WAVERLEY_BRIDGE.girder-WAVERLEY_GIRDER_PLATE.drop))<.05,'up to the girder plate\'s foot');
 });
 const c=mesh.geometry.getAttribute('color'),sun=mesh.geometry.getAttribute('bridgeSun'),want=rgb(K.colour);let n=0,lit=0;
 for(let i=0;i<c.count;i++)if([c.getX(i),c.getY(i),c.getZ(i)].every((v,k)=>Math.abs(v-want[k]!)<1e-5)){n++;if(Math.abs(sun.getX(i)-WAVERLEY_BRIDGE.lean.girder)<1e-6)lit++;}
 assert.equal(n,5*64,'160 triangles in all');assert.ok(lit>=5*12,'the faces toward the Mound take the girder\'s sun');
 assert.ok(rgb(K.colour).every((v,k)=>v>3*rgb(BRIDGE_COLOURS.column)[k]!),'pale against the dark set-back columns');
});

test('wave 34 F4: the parapet\'s pilasters run up to the coping',()=>{
 const p=mesh.geometry.getAttribute('position'),c=mesh.geometry.getAttribute('color'),n=mesh.geometry.getAttribute('normal'),stone=rgb(BRIDGE_COLOURS.balustrade),heights=new Set<string>();
 const st=mesh.geometry.getAttribute('paintStone');
 for(let i=0;i<p.count;i++)if(st.getY(i)<-5&&Math.abs(n.getY(i))<.1&&[c.getX(i),c.getY(i),c.getZ(i)].every((v,k)=>Math.abs(v-stone[k]!)<1e-5))heights.add((p.getY(i)-wb.deck([p.getX(i),p.getZ(i)])).toFixed(2));
 assert.ok(heights.has((WAVERLEY_BRIDGE.parapet-WAVERLEY_BRIDGE.coping).toFixed(2)),`stone tops at ${[...heights]}`);
});

test('wave 34 F4: the marks carry the height over the deck and the station, clear of every other paintStone mark',()=>{
 const g=mesh.geometry,a=g.getAttribute('paintStone'),p=g.getAttribute('position');let girder=0,deckSide=0;
 for(let i=0;i<a.count;i++){if(a.getY(i)>=-5)continue;
  assert.ok(a.getX(i)<=0&&a.getX(i)>-.5,'neither coursed nor the hotel\'s stone');
  const h=-10*a.getX(i)-3,s=-a.getY(i)-10;
  assert.ok(Math.abs(h-(p.getY(i)-wb.deck([p.getX(i),p.getZ(i)])))<.06||h<-2.9,'the height over the deck');
  assert.ok(s>=-1e-3&&s<=wb.frame.length+1e-3);if(h<-.6)girder++;else deckSide++;}
 assert.ok(girder>2000&&deckSide>2000,`${girder} girder, ${deckSide} parapet vertices`);
});

const weather=(h:number,s:number,n:number[]=[1,0,0],mark=true)=>{const vars={vPaintStone:mark?[-(h+3)/10,-(10+s)]:[0,0],vViewPosition:[0,0,0],cameraPosition:[s,10+h,0],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),vNormal:n,diffuseColor:[.5,.5,.5,1]};
 new Glsl('').run(bridgeWeatherW34(wb.frame.length),{vars} as never);return vars.diffuseColor as number[];};
test('wave 34 F4: the girder rusts in patches along its foot, its upper web mostly clean; unmarked paint untouched',()=>{
 assert.deepEqual(weather(-2.6,20,[1,0,0],false),[.5,.5,.5,1]);
 const foot:number[]=[],web:number[]=[];for(let s=1.1;s<100;s+=.37){foot.push(weather(-2.75,s)[2]!/.5);web.push(weather(-1.4,s)[2]!/.5);}
 foot.sort((a,b)=>a-b);web.sort((a,b)=>a-b);const at=(a:number[],q:number)=>a[Math.floor(a.length*q)]!;
 assert.ok(at(foot,.1)<.55&&at(foot,.9)>.7,`patches: ${at(foot,.1).toFixed(2)} to ${at(foot,.9).toFixed(2)}`);
 assert.ok(at(web,.5)>.93,`the web's median ${at(web,.5).toFixed(2)}`);
 const r=weather(-2.75,[...Array(200).keys()].map(k=>k*.5).sort((a,b)=>weather(-2.75,a)[2]!-weather(-2.75,b)[2]!)[0]!);assert.ok(r[0]!>1.3*r[2]!,'rust-coloured');
});
test('wave 34 F4: the coping is jointed',()=>{
 const step=wb.frame.length/Math.round(wb.frame.length/2.2)/2,on=weather(WAVERLEY_BRIDGE.parapet,10*step,[0,1,0])[0]!,off=weather(WAVERLEY_BRIDGE.parapet,10.5*step,[0,1,0])[0]!;
 assert.ok(on<.65*off,`joint ${on.toFixed(3)} against ${off.toFixed(3)}`);
});
test('wave 34 F4 night: the marked deck side loses most of the moon, graded with the level, in the night program only',()=>{
 const run=(y:number,x:number,level:number)=>{const vars={vPaintStone:[x,y],uStationLampLevel:level,direct:[.1,.12,.2],indirect:[.1,.12,.2]};new Glsl('').run(parapetNightW34().replaceAll('reflectedLight.directDiffuse','direct').replaceAll('reflectedLight.indirectDiffuse','indirect'),{vars} as never);return vars.direct;};
 assert.deepEqual(run(0,0,1),[.1,.12,.2],'other paint keeps it');assert.deepEqual(run(-20,-.1,1),[.1,.12,.2],'the girder too');
 const lit=run(-20,-.4,1);assert.ok(lit[2]!<.45*.2&&lit[2]!>WAVERLEY_PARAPET_NIGHT_W34.moon*.12,'darker and greyer');
 assert.deepEqual(run(-20,-.4,0).map(v=>+v.toFixed(6)),[.1,.12,.2]);
 const glow=createWaverleyGlow(scene.group);
 const compile=(level:number)=>{glow.setLevel(level);const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};(mesh.material as THREE.Material).onBeforeCompile(s as never,undefined as never);glow.setLevel(0);return s.fragmentShader;};
 assert.doesNotMatch(compile(0),/waverley-bridge-parapet-w34/);assert.match(compile(1),/waverley-bridge-parapet-w34/);
 assert.match(compile(0),/waverley-bridge-w34-begin/);
 glow.dispose();
});
