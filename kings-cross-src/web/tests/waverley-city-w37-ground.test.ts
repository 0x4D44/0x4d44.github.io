// Waverley wave 37, city ground (C6, C3; both city baselines on af54d1be): Princes Street drawn from its axis in the Castle view
// (waverley-city-ground.ts PRINCES_ROAD), the panorama's near turf without cushions or a worn band (waverley-hill-grass.ts HILL_GRASS),
// Arthur's Seat's gorse in crisp patches (waverley-salisbury.ts HILL_COVER.seat.edge).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import {HILL_GRASS} from '../src/waverley-hill-grass.ts';
import {HILL_COVER} from '../src/waverley-salisbury.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const fragment=(name:string)=>{const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material,sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W37 C6: Princes Street\'s axis is the midline of its two mapped carriageways, the Castle eye on the north footway',()=>{
 const R=G.PRINCES_ROAD,near=(p:readonly number[])=>Math.hypot(p[0]-R.a[0],p[1]-R.a[1])<8;
 // each mapped line east to west (one is drawn west to east)
 const cw=G.LANDUSE.roads.filter(r=>r.width===7&&r.line.length===2).map(r=>near(r.line[1])?{...r,line:[r.line[1],r.line[0]]}:r).filter(r=>near(r.line[0])&&r.line[1][0]<-900);
 assert.equal(cw.length,2,'the two carriageways west of the junction');
 const mid=(k:0|-1)=>[0,1].map(i=>(cw[0].line.at(k)![i]+cw[1].line.at(k)![i])/2);
 assert.ok(Math.hypot(mid(0)[0]-R.a[0],mid(0)[1]-R.a[1])<1&&Math.hypot(mid(-1)[0]-R.b[0],mid(-1)[1]-R.b[1])<1.5);
 // each carriageway's own line lies at a lane line, inside the drawn road
 const {n,eyeU}=G.princesRoadFrame();
 for(const r of cw){const u=(r.line[0][0]-R.a[0])*n[0]+(r.line[0][1]-R.a[1])*n[1];assert.ok(Math.abs(Math.abs(u)-R.line.lanes)<.3,`lane line at ${u.toFixed(2)}`);assert.ok(Math.abs(Math.abs(u)+3.5-R.half)<.3,'the mapped 7 m carriageway\'s outer edge at the kerb, within the lane line\'s .3 m');}
 assert.ok(eyeU>R.half+R.kerb+2&&eyeU<R.half+R.kerb+R.back+20,`eye ${eyeU.toFixed(1)} m off the axis, on the footway`);
});
test('W37 C6: the cover\'s program draws the street, its far kerb face only from the north side, and lights it evenly',()=>{
 const fs=fragment('waverley-ground-cover');
 assert.ok(fs.includes('W37 C6: Princes Street drawn from its axis'));
 assert.ok(fs.includes(`step( ${G.PRINCES_ROAD.half.toFixed(4)}, prCu )`),'the face shows only to an eye beyond the near kerb');
 assert.ok(fs.includes(`${G.PRINCES_ROAD.even.toFixed(3)} * prRoad )`),'lit as one even surface');
 assert.ok(fs.includes('crispLawn *= 1.0 - prRoad;'),'no lawn stripes or turf on the street');
 // drawn after the gardens' paths, before the map block closes
 assert.ok(fs.indexOf('diffuseColor.rgb = mix( diffuseColor.rgb, gpTone, gpOn );')<fs.indexOf('W37 C6: Princes Street drawn'));
 // every band edge box-filtered over the pixel: no step() across the street's bands
 const block=fs.slice(fs.indexOf('W37 C6: Princes Street drawn'),fs.indexOf('crispLawn *= 1.0 - prRoad;'));
 assert.ok(block.includes('prBand( su,')&&!/smoothstep\( [-0-9.]+, [-0-9.]+, su \)/.test(block));
});
test('W37 C6: the tarmac below the footway and the lines above it (sRGB), the tram reservation round the lamp standards',()=>{
 const R=G.PRINCES_ROAD,Y=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
 assert.ok(Y(R.tarmac)<.85*Y(R.footway)&&Y(R.footway)<Y(R.kerbTone)&&Y(R.kerbTone)<Y(R.line.tone));
 // MEASURED, Node raycast from the Castle eye: the lamp standards' feet at u 1.2 and -0.7
 assert.ok(R.median.half>=1.4&&R.median.half<R.line.lanes-1.5);
});
test('W37 C6: the hill turf swells gently, on a hash with no near period, and wears to earth only in scuffs',()=>{
 assert.ok(HILL_GRASS.clump.base>=.5&&HILL_GRASS.clump.base+HILL_GRASS.clump.amp<=1.2,'W34: 0.3 to 1.2');
 assert.ok(HILL_GRASS.clump.cell<.6&&HILL_GRASS.worn[1]<=.26);
 const fs=fragment('waverley-ground-cover'),turf=fs.slice(fs.indexOf('vec3 hillTurf'),fs.indexOf('float lawnBlade'));
 assert.ok(turf.includes('hgNoise( a / 0.08 )')&&turf.includes('hgNoise( q / 0.03 )')&&!turf.includes('tuftNoise( q / 0.6 + 7.0 )'));
 assert.ok(fs.indexOf('float hgNoise')<fs.indexOf('vec3 hillTurf'));
});
test('W37 C6: Arthur\'s Seat\'s gorse patches crisp, about W34\'s middle',()=>{
 const e=HILL_COVER.seat.edge;assert.ok(e[1]-e[0]<=.1&&Math.abs((e[0]+e[1])/2-.52)<=.02);
 // re-pinned W41 (deliberate, both 9aad319c city baselines named the gorse's crisp edge as square-pixel blocks): the same edge
 // (HILL_COVER.seat.edge, its middle and width pinned above) now passed to w41GorseEdge, which widens it to about a pixel at distance
 // re-pinned W42 (deliberate, both e20b453b city baselines: the gorse a mottle of small blocks): the broad cell 75 to 120 m
 // (waverley-hills-w42.ts WAVERLEY_W42_GORSE); the same .55 weight and edge
 assert.ok(fragment('waverley-ground-cover').includes(`w41GorseEdge( m + 0.550 * ( salisburyNoise( p / 120.000 + 2.1 ) - 0.5 ), w, ${e[0].toFixed(3)}, ${e[1].toFixed(3)} )`));
});
test('W37 C6: the south wall\'s paving a mid grey in linear colour, not the overview\'s white patch, still over the cab road\'s asphalt',async()=>{
 const {SOUTH_WALL_PAVING}=await import('../src/waverley-south-wall.ts'),{WAVERLEY_W26_CAB_ROAD}=await import('../src/waverley-station-structure.ts');
 assert.ok(SOUTH_WALL_PAVING.every(c=>c<=.2),'MEASURED: .32 linear drew (190,189,187)');
 assert.ok(WAVERLEY_W26_CAB_ROAD.color.every((c,i)=>c<SOUTH_WALL_PAVING[i]!*.5));
});
test('W37 pass 3: the panorama turf has no stones and no worn earth band; the tram strip is laid in setts',()=>{
 assert.equal(HILL_GRASS.stone.share,0,'the grey-violet stone 5.6 m out (MEASURED, Node raycast)');
 assert.ok(HILL_GRASS.worn[1]<=.06,'the brown strip 9-12 m out was the turf\'s worn earth');
 const fs=fragment('waverley-ground-cover');
 assert.ok(fs.includes(`smoothstep( ${HILL_GRASS.worn[0].toFixed(3)}, ${HILL_GRASS.worn[1].toFixed(3)},`));
 const M=G.PRINCES_ROAD.median;assert.ok(fs.includes(`mod( stV, ${M.sett.toFixed(4)} )`)&&M.joint>0&&M.joint<.5);
});
