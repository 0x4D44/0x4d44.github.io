// Waverley wave 32, city (C6, C1; owner's ruling 2026-12-02: "lit grey-brown jointed basalt in vertical ledges with scrub in the
// clefts"): the Castle crag's columns and clefts in geometry, lit by their own facing (a tighter fill wrap), some clefts holding scrub; the
// curtains a darker grey-brown varied run to run; the lower rock darker by night (web/src/waverley-city-monuments.ts CRAG_COLUMNS,
// CASTLE_WALL_RUN; web/src/waverley-city.ts CASTLE_RUBBLE, CASTLE_BASALT.wrap; web/src/waverley-night.ts CASTLE_NIGHT_ROCK).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch} from '../src/materials.ts';
import {castleCrag,castleWalls,runTone,CASTLE_CRAG,CRAG_COLUMNS,CASTLE_WALL_RUN} from '../src/waverley-city-monuments.ts';
import type {WallRun} from '../src/waverley-city-monuments.ts';
import {CASTLE_RUBBLE,CASTLE_BASALT} from '../src/waverley-city.ts';
import {CASTLE_NIGHT_ROCK,CASTLE_NIGHT_WALLS} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const luma=(r:number,g:number,b:number)=>.2126*r+.7152*g+.0722*b;
// a synthetic cliff inside the Castle's box: level summit to z 301.5, then falling 2.5 m a metre to the north (+z here)
const cliff={heightAt:(_x:number,z:number)=>z<301.5?80:Math.max(30,80-(z-301.5)*2.5)};
const pts:Pt[]=[];for(let x=-700;x<=-580;x+=3)pts.push([x,300]);
const build=(C:typeof CASTLE_CRAG)=>{const b=new Batch({colored:true});castleCrag(b,pts,pts.map(()=>[0,1] as Pt),cliff,C);return b;};
// each section's face under its rim (vertices 7-25 m under the summit) by its mean outward reach (z)
const reach=(b:Batch)=>{const by=new Map<number,number[]>();for(let i=0;i<b.positions.length;i+=3){const x=Math.round(b.positions[i]),y=b.positions[i+1];
 if(y<73&&y>55&&pts.some(p=>Math.abs(p[0]-x)<.5))(by.get(x)??by.set(x,[]).get(x)!).push(b.positions[i+2]);}
 return [...by.entries()].sort((a,c)=>a[0]-c[0]).map(([,z])=>z.reduce((s,v)=>s+v,0)/z.length);};

test('W32 C6: the Castle crag\'s face breaks into columns standing out and back, with clefts, at the same triangle count',()=>{
 const cols=build(CASTLE_CRAG),plain=build({...CASTLE_CRAG}); // a copy is not the Castle's crag: no columns (the Calton crag's case)
 assert.equal(cols.positions.length,plain.positions.length,'no new crag triangles: the same vertices, moved');
 const rc=reach(cols),rp=reach(plain),step=(r:number[])=>r.slice(1).map((v,i)=>Math.abs(v-r[i]));
 const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
 assert.ok(rc.length>=20,`sections measured: ${rc.length}`);
 assert.ok(mean(step(rc))>=mean(step(rp))+.25,`neighbouring sections' faces stand apart: ${mean(step(rc)).toFixed(2)} m against ${mean(step(rp)).toFixed(2)} m`);
 const clefts=rc.filter((v,i)=>i>0&&i<rc.length-1&&(rc[i-1]+rc[i+1])/2-v>=CRAG_COLUMNS.cleftDepth*.5).length;
 assert.ok(clefts>=2,`clefts set well back from both neighbours: ${clefts}`);
});

test('W32 C6: the columns turn their own ways, and the basalt\'s fill follows each facing (a column or cleft side turned away in shade)',()=>{
 const yaw=(b:Batch)=>{const a:number[]=[];for(let i=0;i<b.normals.length;i+=3){const n=b.normals.slice(i,i+3),y=b.positions[i+1];if(Math.abs(n[1])<.5&&y<76&&y>60)a.push(Math.atan2(n[0],n[2]));}
  const m=a.reduce((s,v)=>s+v,0)/a.length;return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)*180/Math.PI;};
 const cols=yaw(build(CASTLE_CRAG)),plain=yaw(build({...CASTLE_CRAG}));
 assert.ok(cols>=plain+8,`the face normals' spread along the run: ${cols.toFixed(1)} degrees against ${plain.toFixed(1)}`);
 // the fill's wrap: a face 60 degrees off the fill keeps at most .7 of a square one's (wave 31's 1.2 kept .77)
 const w=CASTLE_BASALT.wrap,fill=(d:number)=>Math.min(1,Math.max(0,(d+w)/(1+w)));
 assert.ok(fill(.5)<=.7*fill(1),`wrap ${w}`);
 const fs=(()=>{const m=scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh,sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;})();
 assert.ok(fs.includes(`( dot( normal, fillV ) + ${w.toFixed(2)} ) / ${(1+w).toFixed(2)}`),'the crag\'s fill uses it');
});

test('W32 C6 pass 2: each section moves as one, rim to foot, so the cells stay upright bands, not twisted wedges',()=>{
 // (pass 1's per-block offsets with the rim left in place twisted the cells into wide dark triangular wedges, the w32 crag p1 scorer)
 const cols=build(CASTLE_CRAG),plain=build({...CASTLE_CRAG}),by=new Map<number,number[]>();
 for(let i=0;i<cols.positions.length;i+=3){const x=Math.round(plain.positions[i]),y=plain.positions[i+1];if(y>=73||y<45||!pts.some(p=>Math.abs(p[0]-x)<.5))continue;
  (by.get(x)??by.set(x,[]).get(x)!).push(cols.positions[i+2]-plain.positions[i+2]);}
 // (the face under the rim, 7 m and more under the summit; the rim moves only CRAG_COLUMNS.rim of it, and the foot lands on its old line)
 // (a section's rim, its foot and the run's end closures move less: most of its face points share one offset)
 const spans=[...by.values()].map(d=>d.filter(v=>Math.abs(v)>.05)).filter(d=>d.length).map(d=>{const m=[...d].sort((a,c)=>a-c)[d.length>>1];return d.filter(v=>Math.abs(v-m)<=.3).length/d.length;}),moved=spans.length;
 assert.ok(moved>=.5*by.size,`most sections moved: ${moved} of ${by.size}`);
 assert.ok(spans.filter(v=>v>=.6).length>=.8*spans.length,`a section's face moves as one: shares ${spans.map(v=>v.toFixed(1))}`);
});

test('W32 C6 pass 2: no drawn scrub added (pass 1\'s cleft clumps read as green saucers and were withdrawn)',()=>{
 const m=scene.group.getObjectByName('waverley-crag-scrub') as THREE.Mesh,g=m.geometry,tris=(g.index?g.index.count:g.attributes.position.count)/3;
 // MEASURED: 744 triangles on 8c4c42f5 (31 clumps); the wave-7 ledge clumps are decided on the face without its columns, so the same 31 grow
 // (own capture c9: decided on the moved face, they fell on new cells and two floated as saucers)
 // re-pinned W35 (deliberately, the wave-35 brief and both 27fa62cf city baselines: "scrub discs that seem to float off the rock"): the eleven
 // clumps standing clear of the rock in the castle view left out (CRAG_SCRUB_OUT), 744 to 480
 assert.equal(tris,480,'BASE\'s clumps less the floating eleven, no more and no fewer');
 const crag=scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh,cg=crag.geometry;
 // re-pinned W33 (deliberately, the wave-33 brief: the left slab's two 14-15 m cells filled with sections, CRAG_FAN at -598, 340): 2992 to 3118
 // re-pinned W52 (deliberately, the wave-52 cragtop brief and both 18d8ca11 city baselines: the crag's top "still runs at one even height"):
 // 3118 to 3912: the fifteen outcrops at the wall foot (CRAG_TOP_W52, 39 triangles each, 585) and, pass 2 (landing scorer on
 // cbc2ba0a2: the face a palisade of one depth), the nineteen face blocks (11 each, 209)
 // re-pinned W54 (deliberately, the wave-54 cragscrub brief and the W53 pass-3 landing scorer on b08836336: BASE's moss mass at x 870-1000
 // gone under the blocks, and olive panels on two block faces at x 783-841): five blocks dropped (sx 800, 820, 900, 950, 975; 55), 3912 to 3857
 assert.equal((cg.index?cg.index.count:cg.attributes.position.count)/3,3857,'MEASURED: 2992, the W33 fan\'s 126 (the fans decided without the columns too) and the W52 outcrops\' and blocks\' 739');
});

test('W32 C1: the curtains greyer, each wall run its own tone',()=>{
 const C=CASTLE_RUBBLE.curtain;
 // pass 2 (w32 crag p1 scorer: pass 1's .62,.66,.62 read darker than the rock; R-wv3-a's walls ~1.2-1.3 of the lit rock): about wave 31's
 // brightness, green over red and blue (toward grey from the buff), blue no more than red (the W17 pin)
 // re-pinned W33 (deliberately; the wave-33 brief and both fe31e32c city baselines: the walls "a clean level buff band", wall/rock
 // ~1.5 where R-wv3-a's shaded curtains and rock read about 1.0 (MEASURED in memory, 91-101 against 91-100)): the curtains about half
 // wave 31's linear brightness, near the rock (waverley-city-w33-crag.test.ts), same tolerance; was within .06 of wave 31's
 assert.ok(Math.abs(luma(...C)/(.47*luma(1.12,1.12,1.1))-1)<=.06,`near the rock's tone: ${C}`);
 assert.ok(C[2]<=C[0]&&C[0]<C[1],`greyer, not blue or red: ${C}`);
 const ground={heightAt:()=>50,rangeUnder:()=>({min:50,max:50})} as never,b=new Batch({colored:true});
 const runs:WallRun[]=[];castleWalls(b,[{curtain:true,line:[[-700,300],[-640,300]]},{curtain:true,line:[[-600,330],[-540,330]]}],ground,undefined,undefined,undefined,runs);
 assert.equal(runs.length,2,'castleWalls reports each drawn run');for(const r of runs)runTone(b,r);
 const tones=new Set<string>();for(let i=0;i<b.colors.length;i+=3)if(b.positions[i+1]<=50.5)tones.add((b.colors[i]/b.colors[i+1]).toFixed(3));
 assert.ok(CASTLE_WALL_RUN.vary>=.1&&tones.size>=2,`two runs, two hues at the foot: ${[...tones]}`);
 // by night the floodlit curtains about wave 31's (gain x stone), neither dimmed nor the pale cream wave 17 cut (pass 2: pass 1's gain
 // .33 over its darker stone withdrawn with it)
 const g=CASTLE_NIGHT_WALLS.gain['waverley-city-monuments'];
 assert.ok(Math.abs(g*luma(...C)/(.25*luma(1.12,1.12,1.1))-1)<=.08,`night gain ${g}`);
});

test('W32 C6 night: the lower rock falls further under the lit band at the wall foot',()=>{
 const N=CASTLE_NIGHT_ROCK;
 const down=(f:number,d:readonly number[],y:number)=>{const t=Math.max(0,Math.min(1,(y-d[0])/(d[1]-d[0])));return f+(1-f)*t*t*(3-2*t);};
 // wave 31's fall (foot .45 over 30-64 m, below .62) at the lower face, 40-45 m
 for(const y of [40,45])assert.ok(down(N.foot,N.down,y)*N.below<=.85*down(.45,[30,64],y)*.62,`darker at ${y} m`);
 assert.ok(down(N.foot,N.down,66)>=.99,'the lit band at the wall foot kept');
});
