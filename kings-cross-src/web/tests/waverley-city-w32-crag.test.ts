// Waverley wave 32, city (C6, C1; owner's ruling 2026-12-02: "lit grey-brown jointed basalt in vertical ledges with scrub in the
// clefts"): the Castle crag's columns and clefts in geometry, each cleft shaded by its own depth and some holding a scrub clump; the
// curtains a darker grey-brown varied run to run; the lower rock darker by night (web/src/waverley-city-monuments.ts CRAG_COLUMNS,
// CASTLE_WALL_RUN; web/src/waverley-city.ts CASTLE_RUBBLE; web/src/waverley-night.ts CASTLE_NIGHT_ROCK).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch} from '../src/materials.ts';
import {castleCrag,castleWalls,runTone,CASTLE_CRAG,CRAG_COLUMNS,CASTLE_WALL_RUN} from '../src/waverley-city-monuments.ts';
import type {WallRun} from '../src/waverley-city-monuments.ts';
import {CASTLE_RUBBLE} from '../src/waverley-city.ts';
import {CASTLE_NIGHT_ROCK} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const luma=(r:number,g:number,b:number)=>.2126*r+.7152*g+.0722*b;
// a synthetic cliff inside the Castle's box: level summit to z 301.5, then falling 2.5 m a metre to the north (+z here)
const cliff={heightAt:(_x:number,z:number)=>z<301.5?80:Math.max(30,80-(z-301.5)*2.5)};
const pts:Pt[]=[];for(let x=-700;x<=-580;x+=3)pts.push([x,300]);
const build=(C:typeof CASTLE_CRAG)=>{const b=new Batch({colored:true});castleCrag(b,pts,pts.map(()=>[0,1] as Pt),cliff,C);return b;};
// each section's face (vertices 4-20 m under the summit) by its mean outward reach (z)
const reach=(b:Batch)=>{const by=new Map<number,number[]>();for(let i=0;i<b.positions.length;i+=3){const x=Math.round(b.positions[i]),y=b.positions[i+1];
 if(y<76&&y>60&&pts.some(p=>Math.abs(p[0]-x)<.5))(by.get(x)??by.set(x,[]).get(x)!).push(b.positions[i+2]);}
 return [...by.entries()].sort((a,c)=>a[0]-c[0]).map(([,z])=>z.reduce((s,v)=>s+v,0)/z.length);};

test('W32 C6: the Castle crag\'s face breaks into columns standing out and back, with clefts, at the same triangle count',()=>{
 const cols=build(CASTLE_CRAG),plain=build({...CASTLE_CRAG}); // a copy is not the Castle's crag: no columns (the Calton crag's case)
 assert.equal(cols.positions.length,plain.positions.length,'no new crag triangles: the same vertices, moved');
 const rc=reach(cols),rp=reach(plain),step=(r:number[])=>r.slice(1).map((v,i)=>Math.abs(v-r[i]));
 const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
 assert.ok(rc.length>=20,`sections measured: ${rc.length}`);
 assert.ok(mean(step(rc))>=mean(step(rp))+.4,`neighbouring sections' faces stand apart: ${mean(step(rc)).toFixed(2)} m against ${mean(step(rp)).toFixed(2)} m`);
 const clefts=rc.filter((v,i)=>i>0&&i<rc.length-1&&(rc[i-1]+rc[i+1])/2-v>=CRAG_COLUMNS.cleftDepth*.5).length;
 assert.ok(clefts>=2,`clefts set well back from both neighbours: ${clefts}`);
});

test('W32 C6: a cleft is shaded by its own depth (vertex tone), not painted',()=>{
 const cols=build(CASTLE_CRAG),plain=build({...CASTLE_CRAG}),P=cols.positions,A=cols.colors,B=plain.colors;
 // vertices that moved back by more than a metre against the plain face are darker than they were; the rest keep their tone
 let back=0,darker=0;
 for(let i=0;i<P.length;i+=3){if(P[i+2]>=plain.positions[i+2]-1.2||P[i+1]>76)continue;back++;if(luma(A[i],A[i+1],A[i+2])<luma(B[i],B[i+1],B[i+2])*.95)darker++;}
 assert.ok(back>0&&darker/back>=.5,`deep vertices darker: ${darker} of ${back}`);
 assert.ok(CRAG_COLUMNS.aoMax<=.5,'never black');
});

test('W32 C6: scrub clumps sit in the clefts, inside the wave\'s triangle allocation',()=>{
 const m=scene.group.getObjectByName('waverley-crag-scrub') as THREE.Mesh,g=m.geometry,tris=(g.index?g.index.count:g.attributes.position.count)/3;
 // MEASURED: 744 triangles on 8c4c42f5 (31 clumps); the cleft clumps add 32 at 24 each (768)
 assert.ok(tris>744&&tris<=744+800,`crag scrub ${tris} triangles`);
});

test('W32 C1: the curtains a darker grey-brown, each wall run its own tone',()=>{
 const C=CASTLE_RUBBLE.curtain;
 assert.ok(luma(...C)<=.7*luma(1.12,1.12,1.1),`darker than wave 31's buff: ${C}`);
 assert.ok(C[2]<=C[0]&&C[0]<=C[1],`grey-brown, not blue or red: ${C}`);
 const ground={heightAt:()=>50,rangeUnder:()=>({min:50,max:50})} as never,b=new Batch({colored:true});
 const runs:WallRun[]=[];castleWalls(b,[{curtain:true,line:[[-700,300],[-640,300]]},{curtain:true,line:[[-600,330],[-540,330]]}],ground,undefined,undefined,undefined,runs);
 assert.equal(runs.length,2,'castleWalls reports each drawn run');for(const r of runs)runTone(b,r);
 const tones=new Set<string>();for(let i=0;i<b.colors.length;i+=3)if(b.positions[i+1]<=50.5)tones.add((b.colors[i]/b.colors[i+1]).toFixed(3));
 assert.ok(CASTLE_WALL_RUN.vary>=.1&&tones.size>=2,`two runs, two hues at the foot: ${[...tones]}`);
});

test('W32 C6 night: the lower rock falls further under the lit band at the wall foot',()=>{
 const N=CASTLE_NIGHT_ROCK;
 const down=(f:number,d:readonly number[],y:number)=>{const t=Math.max(0,Math.min(1,(y-d[0])/(d[1]-d[0])));return f+(1-f)*t*t*(3-2*t);};
 // wave 31's fall (foot .45 over 30-64 m, below .62) at the lower face, 40-45 m
 for(const y of [40,45])assert.ok(down(N.foot,N.down,y)*N.below<=.85*down(.45,[30,64],y)*.62,`darker at ${y} m`);
 assert.ok(down(N.foot,N.down,66)>=.99,'the lit band at the wall foot kept');
});
