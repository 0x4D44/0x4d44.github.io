// Wave 31 bridges (frontage baselines 9f1ab05b, F3): North Bridge's outer ribs' west flanges stand proud of the web with a shadow line,
// their edge a dark maroon band about a quarter of the rib's depth (R-wv1-a), not a thin saturated red line.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {NORTH_RIB_EDGE} from '../src/waverley-bridges-w31.ts';
import {BRIDGE_COLOURS,NORTH_BRIDGE} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const mesh=()=>scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
/** The four-vertex faces painted `hex`, with their normal and their profile edge (vertex 0 to 1, across the rib): `h` its rise, `w` its
 *  run. */
function quads(hex:number){
 const g=mesh().geometry,c=g.getAttribute('color'),p=g.getAttribute('position'),n=g.getAttribute('normal'),[r,gg,b]=rgb(hex),out:{ny:number;nx:number;nz:number;h:number;w:number}[]=[];
 const is=(i:number)=>Math.abs(c.getX(i)-r!)<1e-4&&Math.abs(c.getY(i)-gg!)<1e-4&&Math.abs(c.getZ(i)-b!)<1e-4;
 for(let i=0;i+3<c.count;i+=4)if(is(i)&&is(i+1)&&is(i+2)&&is(i+3))out.push({nx:n.getX(i),ny:n.getY(i),nz:n.getZ(i),h:Math.abs(p.getY(i+1)-p.getY(i)),w:Math.hypot(p.getX(i+1)-p.getX(i),p.getZ(i+1)-p.getZ(i))});
 return out;
}

test('wave 31 F3: each outer rib\'s west flange edge is a maroon band about a quarter of the rib\'s depth',()=>{
 const q=quads(NORTH_RIB_EDGE.maroon),segments=24;
 assert.equal(q.length,3*segments*4,'top, west edge and the bottom flange\'s two west faces, on three ribs');
 const edges=q.filter(f=>Math.abs(f.ny)<.05);
 assert.ok(edges.length===3*segments*2,`${edges.length} upright maroon faces`);
 const deep=edges.filter(f=>f.h>=.28);
 assert.equal(deep.length,3*segments,'the top flange\'s edge 0.28 m or more (BASE 0.12, about 1.5 px)');
 const r=NORTH_RIB_EDGE.top/NORTH_BRIDGE.rib.depth;assert.ok(r>=.2&&r<=.3,`R-wv1-a's band ~0.24 of the depth: ${r.toFixed(2)}`);
});

test('wave 31 F3: a shadow line under the top flange, facing down and out, in the web\'s paint',()=>{
 const q=quads(BRIDGE_COLOURS.cream).filter(f=>f.ny<-.3&&f.ny>-.95&&Math.abs(f.w-.2)<.01&&f.h>.05);
 assert.equal(q.length,3*24,'one sloped underside a segment on each west outer rib');
 assert.ok(q.every(f=>f.h>=.15),`at least 0.15 m (2 px at the right span): ${Math.min(...q.map(f=>f.h)).toFixed(3)}`);
});

test('wave 31 F3: the maroon a dark, low-saturation red-brown, not BASE\'s saturated red',()=>{
 const m=rgb(NORTH_RIB_EDGE.maroon),web=rgb(BRIDGE_COLOURS.cream),base=rgb(0x713c37);
 const c=new THREE.Color().setHex(NORTH_RIB_EDGE.maroon),hsl={h:0,s:0,l:0};c.getHSL(hsl);
 const bc=new THREE.Color().setHex(0x713c37),bh={h:0,s:0,l:0};bc.getHSL(bh);
 assert.ok(hsl.h*360<=15||hsl.h*360>=350,`red-brown hue: ${(hsl.h*360).toFixed(1)}`);
 assert.ok(hsl.s<.8*bh.s,`less saturated than BASE: ${hsl.s.toFixed(2)} vs ${bh.s.toFixed(2)}`);
 assert.ok(luma(m)<luma(base)&&luma(m)/luma(web)<.45,`a step darker; ${(luma(m)/luma(web)).toFixed(3)} of the web`);
});
