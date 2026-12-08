// Waverley wave 45, Castle night (waverley-castle-night-w45.ts): the walls lit from floods at their feet, the rock darker beneath them,
// a scatter of lit windows on the ranges, and lamp standards with pools along the Scott path. Each block is run from the program the
// scene builds after dark; none is in the day program.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {loadWaverleyLamps} from '../src/waverley-lamps.ts';
import {W45_RANGES,W45_ROCK,W45_SCOTT_LAMPS,W45_WALL,scottPathSpots} from '../src/waverley-castle-night-w45.ts';
import {W43_CASTLE} from '../src/waverley-night-w43.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const source=(name:string)=>{const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
/** Run the `tag` block of `name`'s night program (with the floods' function, where the program has it) and return its emission. */
const run=(name:string,tag:string,vars:Record<string,unknown>)=>{glow.setLevel(1);const src=source(name),a=src.indexOf(`// ${tag}-begin`),b=src.indexOf(`// ${tag}-end`);
 assert.ok(a>=0&&b>a,`${name} carries ${tag} after dark`);
 const fa=src.indexOf('float w45Floods'),fns=fa<0?'':src.slice(fa,src.indexOf('\n}\n',fa)+3);
 const env={vars:{uStationLampLevel:1,diffuseColor:[.3,.3,.3,1],w45Pre:[0,0,0],totalEmissiveRadiance:[1,1,1],vStationLampNormal:[0,0,-1],...vars} as Record<string,unknown>};
 new Glsl(fns).run(src.slice(src.indexOf('\n',a),b).replace(/^\s*#.*$/gm,''),env as never);return env.vars.totalEmissiveRadiance as number[];};

test('day programs carry none of wave 45',()=>{
 glow.setLevel(0);
 for(const n of ['waverley-city-monuments','waverley-castle-crag','waverley-crag-scrub','waverley-ground-cover','waverley-building-walls'])
  // Wave 45 stack (castlenight + calton): calton's day Governor's House bounce also names its GLSL w45*, deliberately in the day program;
  // the check is for this file's own blocks and names (same assertion over the castle-night code).
  assert.ok(!/w45-castle|w45-scott|w45Pre|w45Floods/.test(source(n)),`${n}'s day program`);
});

/** The north curtain's face (MEASURED, Node raycast from the castle eye: its feet 60-66 m, copings about 71 m; the face's normal). */
const curtain=(x:number,y:number)=>[x,y,306.9+(x+617)*.0562];
const wall=(x:number,y:number,n=[.24,0,-.97])=>{const ripple=W43_CASTLE.lo+(W43_CASTLE.hi-W43_CASTLE.lo)*(.5+.5*Math.cos(2*Math.PI*(x+.35*curtain(x,y)[2]!)/W43_CASTLE.spacing));
 return luma(run('waverley-city-monuments','w45-castle-wall',{vStationLampWorld:curtain(x,y),vStationLampNormal:n,totalEmissiveRadiance:[ripple,ripple,ripple]}));};

test('the walls are lit from floods at their feet: bright pools at the floods, dark between, falling up the wall, the mean kept',()=>{
 assert.equal(W45_WALL.lamps.length,7);
 const at=wall(-621,63),mid=wall(-638,63),top=wall(-621,70.5);
 assert.ok(at>1.3,`at a flood ${at.toFixed(2)}`);
 assert.ok(at>2.5*mid,`at a flood ${at.toFixed(2)}, between two ${mid.toFixed(2)}`);
 assert.ok(top<.8*at,`falls up the wall: ${at.toFixed(2)} at the foot, ${top.toFixed(2)} at the coping`);
 assert.ok(wall(-621,63,[-.97,0,-.24])<.8*at,'a face turned from the flood is darker (the batteries shade)');
 const joint=wall(-621,63,[.97,0,.24]);assert.ok(joint>.55*at,`pass 3: a joint's face turned away keeps most of the light, no dark seam: ${joint.toFixed(2)} against ${at.toFixed(2)}`);
 let sum=0,k=0;for(let x=-617;x>=-722;x-=1.5,k++)sum+=(wall(x,63)+wall(x,68))/2;
 assert.ok(sum/k>.8&&sum/k<1.25,`mean along the north curtain ${(sum/k).toFixed(2)}: the view keeps most of its light`);
 assert.equal(luma(run('waverley-city-monuments','w45-castle-wall',{vStationLampWorld:[-400,63,300]})),1,'nothing outside the Castle');
});

test('the rock is darker than the walls over it, pooled under the floods, never brighter than before',()=>{
 // the crest round the north curtain's first flood (W45_WALL.lamps[3]): its foot 2 m down and 3 m out, and half way to the next
 const [lx,ly,lz]=W45_WALL.lamps[3]!,[mx,,mz]=W45_WALL.lamps[4]!;
 const rock=(x:number,z:number,y=ly-2)=>luma(run('waverley-castle-crag','w45-castle-rock',{vStationLampWorld:[x,y,z],vStationLampNormal:[0,1,0]}));
 const under=rock(lx,lz-3),between=rock((lx+mx)/2,(lz+mz)/2-3);
 for(const r of [under,between,rock(lx,lz-3,ly-12),rock(lx,lz-1)])assert.ok(r<=1+1e-9,`never brighter than the wash before: ${r.toFixed(2)}`);
 assert.ok(under>1.3*between,`under a flood its spill lifts the crest: ${under.toFixed(2)} against ${between.toFixed(2)}`);
 assert.ok(wall(-621,63)>1.6*under,'the wall over a flood well above the rock at its foot');
 const low=rock((lx+mx)/2,(lz+mz)/2-3,50);assert.ok(low<.6,`between floods, below the crest, the rock keeps about ${W45_ROCK.keep}: ${low.toFixed(2)}`);
 assert.ok(between>low+.1,`up-lit at the crest under the walls: ${between.toFixed(2)} at ${(ly-2).toFixed(1)} m, ${low.toFixed(2)} at 50 m`);
 for(const n of W45_ROCK.names)assert.ok(source(n).includes('// w45-castle-rock-begin'),n);
});

test('the ranges: a scatter of warm lit windows, not every window, nothing outside the Castle',()=>{
 const src=source('waverley-building-walls');assert.ok(src.includes('// w45-castle-ranges-begin'));
 // the block's own expression, run over a range's cells (WALL_TILE as defined on the walls: a cell per metre of uv here)
 const block=src.slice(src.indexOf('\n',src.indexOf('// w45-castle-ranges-begin')),src.indexOf('// w45-castle-ranges-end')).replace(/^\s*#.*$/gm,'').replace(/^.*\+= WALL_SHIFT;.*$/m,'').replace(/WALL_TILE/g,'vec2( 1.0, 1.0 )').replace(/fwidth\( w45C \)/g,'vec2( 0.01, 0.01 )');
 let on=0,n=0,warm=0;
 for(let i=0;i<20;i++)for(let j=0;j<5;j++){const env={vars:{uStationLampLevel:1,vStationLampWorld:[-700,72,305],vStationLampNormal:[0,0,-1],vMapUv:[i+.5,j+.5],vViewPosition:[0,0,-300],totalEmissiveRadiance:[0,0,0]} as Record<string,unknown>};
  new Glsl('').run(block,env as never);const e=env.vars.totalEmissiveRadiance as number[];n++;if(luma(e)>.05){on++;if(e[2]!<.6*e[0]!)warm++;}}
 assert.ok(on>=.18*n&&on<=.55*n,`${on} of ${n} windows lit`);
 assert.equal(warm,on,'every lit room warm');
 // pass 3: dimmer from afar (the Calton panorama, about 1.3 km)
 const lit=(view:number)=>{let t=0;for(let i=0;i<20;i++){const env={vars:{uStationLampLevel:1,vStationLampWorld:[-700,72,305],vStationLampNormal:[0,0,-1],vMapUv:[i+.5,2.5],vViewPosition:[0,0,-view],totalEmissiveRadiance:[0,0,0]} as Record<string,unknown>};
  new Glsl('').run(block,env as never);t+=luma(env.vars.totalEmissiveRadiance as number[]);}return t;};
 assert.ok(lit(300)>0&&lit(1300)<.4*lit(300),`dimmer from afar: ${lit(300).toFixed(3)} at 300 m, ${lit(1300).toFixed(3)} at 1300 m`);
 const out={vars:{uStationLampLevel:1,vStationLampWorld:[-400,72,305],vStationLampNormal:[0,0,-1],vMapUv:[.5,.5],vViewPosition:[0,0,-300],totalEmissiveRadiance:[0,0,0]} as Record<string,unknown>};
 new Glsl('').run(block,out as never);assert.deepEqual(out.vars.totalEmissiveRadiance,[0,0,0],'nothing outside the Castle');
 assert.ok(W45_RANGES.share<.5);
});

test('the Scott path: two standards about 24 m apart, one in the frozen frame clear of the monument, the other just left of it, no new draw',async()=>{
 const ground=scene.terrain.heightAt.bind(scene.terrain),spots=scottPathSpots(ground,1);
 assert.equal(spots.length,2);
 for(let i=1;i<2;i++){const d=Math.hypot(spots[i]!.x-spots[i-1]!.x,spots[i]!.z-spots[i-1]!.z);assert.ok(d>17&&d<26,`spacing ${d.toFixed(1)} m`);}
 const cam=new THREE.PerspectiveCamera(50,1.6,.1,5000);cam.position.set(-240,5.81,10);cam.lookAt(-176,40,-51);cam.updateMatrixWorld();
 const px=(x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(cam);return [(v.x+1)*640,(1-v.y)*400];};
 scene.group.updateMatrixWorld(true);const scott=new THREE.Box3().setFromObject(scene.group.getObjectByName('waverley-scott-monument')!);
 const sx=[scott.min.x,scott.max.x].flatMap(x=>[scott.min.z,scott.max.z].map(z=>px(x,scott.min.y,z)[0]!)),right=Math.max(...sx);
 let inFrame=0;
 for(const s of spots){const [fx,fy]=px(s.x,s.y,s.z),[hx]=px(s.x,s.y+s.height,s.z);
  if(fx>0&&fx<1280&&fy>0&&fy<800){inFrame++;assert.ok(Math.min(fx,hx)>right+5,`standard at ${fx.toFixed(0)} clear of the monument's base (right edge ${right.toFixed(0)})`);}}
 assert.equal(inFrame,1,'one standard in the frame, the other just left of it');
 const lamps=await loadWaverleyLamps(ground,true,scene.group);
 try{const c=lamps.counts();assert.equal(c.draws,11);assert.equal(c.triangles,42680,'two standards: a 36-triangle post each and their pools (measured)');}
 finally{lamps.dispose();}
 assert.ok(W45_SCOTT_LAMPS.radius<=4);
});

test('the Scott path: a warm pool round each standard, falling off, on the surface\'s own luminance, nothing far from them or from afar',()=>{
 const eye=[-240,5.81,10];
 const pool=(x:number,z:number,cam=eye,albedo=[.1,.12,.08])=>run('waverley-ground-cover','w45-scott-pools',{vStationLampWorld:[x,6,z],cameraPosition:cam,diffuseColor:[...albedo,1],totalEmissiveRadiance:[0,0,0]});
 assert.equal(W45_SCOTT_LAMPS.at.length,2);
 for(const [x,z] of W45_SCOTT_LAMPS.to){const c=pool(x+.5,z),far=pool(x,z+7.5);
  assert.ok(luma(c)>.004,`lit by the standard at ${x}, ${z}: ${luma(c).toFixed(4)}`);
  assert.ok(luma(c)>3*luma(far),`falls off: ${luma(c).toFixed(3)} at .5 m, ${luma(far).toFixed(3)} at 7.5 m`);
  assert.ok(c[2]!<.6*c[0]!,'warm');}
 const grass=pool(-218.4,.5,eye,[.05,.2,.03]);assert.ok(grass[1]!>1.5*grass[0]!,`lit grass stays green (the light times its colour): ${grass.map(v=>v.toFixed(4))}`);
 assert.deepEqual(pool(-218,-20),[0,0,0],'nothing between the path and the monument');
 assert.deepEqual(pool(-218.4,-.9,[400,60,-300]),[0,0,0],'not drawn from afar');
});
