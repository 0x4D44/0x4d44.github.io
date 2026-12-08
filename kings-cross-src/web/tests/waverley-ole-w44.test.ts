// Wave 44, S2 roof from below (waverley-ole-w44.ts): cross trays hung under most gutter girders, clear of the columns, cages, drop tubes,
// screens and footbridges; an earth wire over each messenger run; the gable wall stained in runs (R-wv1-b2, b3).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {nearFootbridge,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {waverleyFurniturePlan,WAVERLEY_FURNITURE} from '../src/waverley-furniture.ts';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill} from '../src/waverley-roof.ts';
import {addWallW42,w42ArcadeAt,WAVERLEY_W42_WALL} from '../src/waverley-wall-w42.ts';
import {addWallW44,oleW44Batches,oleW44EarthWires,oleW44Furrow,oleW44Trays,WAVERLEY_OLE_W44,WAVERLEY_OLE_W44_WALL} from '../src/waverley-ole-w44.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const fit=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const T=WAVERLEY_OLE_W44,S=WAVERLEY_STRUCTURE,F=WAVERLEY_FURNITURE;

test('W44 S2: cross trays under most furrows, broken round columns, cages, tubes, fittings and footbridges, inside 1,500 triangles',()=>{
 const trays=oleW44Trays(plan,fit,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),xs=[...new Set(plan.gutters.map(g=>g[0]))],carry=new Set(trays.map(t=>t.x));
 assert.ok(trays.length>=60,`${trays.length} pieces`);
 assert.ok(carry.size>=.4*xs.length&&carry.size<xs.length,`${carry.size} of ${xs.length} furrows carry a tray (varied, not every one)`);
 assert.ok(new Set(trays.map(t=>t.side)).size===2,'on both sides of their girders');
 for(const t of trays){
  assert.ok(plan.gutters.some(([x,a,b])=>x===t.x&&t.z0>=Math.min(a,b)-1e-6&&t.z1<=Math.max(a,b)+1e-6),'under its own girder');
  assert.equal(oleW44Furrow(t.x).side,t.side);assert.ok(t.z1-t.z0>=T.min);
  for(let z=t.z0;z<=t.z1;z+=.25)for(const off of [T.inner,T.inner+T.width]){const p:[number,number]=[t.x+t.side*off,z],d=(q:[number,number])=>Math.hypot(q[0]-p[0],q[1]-p[1]);
   assert.ok(plan.columns.every(c=>d([c.x,c.z])>=T.clear-1e-6),`a tray by a column at ${p}`);
   assert.ok(fit.cages.every(c=>d([c.x,c.z])>=T.cage-1e-6),`a tray by a cage at ${p}`);
   assert.ok(fit.ole.every(o=>d(o.tube)>=T.tube-1e-6),`a tray by a drop tube at ${p}`);
   assert.ok([...plan.screens,...plan.signs].every(s=>d([s.x,s.z])>=T.fitting-1e-6),`a tray by a screen at ${p}`);
   assert.ok(!nearFootbridge(p,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),`a tray in a footbridge at ${p}`);}
 }
 // hung under the girder, over the platform trays' level, clear of the signal cages on the girder's axis (1.15 m along the track)
 assert.ok(T.bottom+T.lip<S.gutterGirderTop-S.gutterGirderDepth&&T.bottom>=F.trayBottom-.2&&T.inner>F.cageAlong/2);
 const b=oleW44Batches(trays);
 assert.ok(b.trays.triangles+b.iron.triangles<=1500,`${b.trays.triangles+b.iron.triangles} triangles`);
 assert.equal(b.trays.triangles,2*trays.length,'one underside quad a piece');
 // pass 3: each underside samples one row between the rungs, all along it (a tray full of cable, no rungs)
 const vs=new Set<number>();for(let i=1;i<b.trays.uvs.length;i+=2)vs.add(b.trays.uvs[i]!);
 assert.deepEqual([...vs],[T.loaded]);assert.ok(T.loaded*64%32>=3&&T.loaded*64%32<=29,'clear of the rungs (rows 0-2 of each 32)');
});

test('W44 S2: an earth wire over every messenger run, under the girders, in the overhead line\'s one draw',()=>{
 const m=fit.wires.filter(([a,b])=>a[1]===F.messenger&&b[1]===F.messenger),e=oleW44EarthWires(fit.wires);
 assert.ok(m.length>300);assert.equal(e.length,m.length);
 for(const [a,b]of e)assert.ok(a[1]===F.messenger+T.earth&&b[1]===a[1]&&a[1]<S.gutterGirderTop-S.gutterGirderDepth&&a[1]>T.bottom+T.lip);
 const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})},s=buildWaverleyStation(data,flat);
 try{const w=s.roof.getObjectByName('waverley-overhead-line') as THREE.LineSegments;assert.equal(w.geometry.getAttribute('position').count,2*(fit.wires.length+e.length));}finally{s.dispose();}
});

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
let lastSoot=1;
/** The wall's day colour at world x and height y, with or without the wave-44 block. */
function wall(w44:boolean):(x:number,y:number)=>number[]{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);if(w44)addWallW44(m);
 const fs=compile(m).fragmentShader,blk=fs.slice(fs.indexOf('// waverley-wall-w42-begin'),fs.indexOf(w44?'// waverley-ole-w44-wall-end':'// waverley-wall-w42-end'));
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(blk.split('\n').filter(l=>!l.trim().startsWith('#')&&!l.trim().startsWith('//')).join('\n')
  .replace(/vec3 w4([24])N = [^\n]*/g,'').replace(/vec3 w4([24])World = [^\n]*/g,'').replace(/float w44Soot = 1\.0;/,''));
 return (x,y)=>{const was=DERIVATIVES.width;DERIVATIVES.width=.003;
  const vars:Record<string,unknown>={w42N:[-.2641,0,-.9645],w44N:[-.2641,0,-.9645],w42World:[x,y,0],w44World:[x,y,0],vMapUv:[x/3,y/8.4],diffuseColor:[9,9,9,1],w44Soot:1};
  try{code({vars:vars as never});lastSoot=vars.w44Soot as number;return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
}

test('W44 S2 wall: stained in runs, so the blind panels\' column means vary far more and its darks go deeper (R-wv1-b2); the plinth untouched',()=>{
 const A=WAVERLEY_W42_WALL,before=wall(false),after=wall(true),L=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 const stats=(fn:(x:number,y:number)=>number[])=>{const cols:number[]=[],all:number[]=[];
  for(let x=0;x<12*A.pitch;x+=.05){if(w42ArcadeAt(x,4)!=='opening')continue;let s=0,n=0;for(let y=A.plinth[1]+.3;y<A.spring;y+=.2){const l=L(fn(x,y));s+=l;n++;all.push(l);}cols.push(s/n);}
  const mean=cols.reduce((a,b)=>a+b,0)/cols.length,std=Math.sqrt(cols.reduce((a,b)=>a+(b-mean)**2,0)/cols.length);all.sort((a,b)=>a-b);
  return {std:std/mean,p10:all[Math.floor(all.length*.1)]!/all[Math.floor(all.length*.5)]!,p50:all[Math.floor(all.length*.5)]!};};
 const b=stats(before),a=stats(after);
 // re-pinned (Waverley wave 53 arcade2, deliberately: runs cut to 0.3 per the W52/W53 scorers vs wv1-b2's even grime; same assertion, was a.std>1.15*b.std; MEASURED 1.098 at runKeep .3)
 assert.ok(a.std>1.05*b.std,`column-mean spread ${a.std.toFixed(3)} against ${b.std.toFixed(3)}`);
 // re-pinned (Waverley wave 53 arcade2, deliberately: runs cut to 0.3 per the W52/W53 scorers vs wv1-b2's even grime; same assertion, was a.p10<b.p10-.03; MEASURED .765 against .776 at runKeep .3, .774 with the runs gone)
 assert.ok(a.p10<b.p10-.007,`p10/p50 ${a.p10.toFixed(3)} against ${b.p10.toFixed(3)}`);
 assert.ok(a.p50>.9*b.p50,`the median held (${a.p50.toFixed(3)} against ${b.p50.toFixed(3)}): runs, not a darker wall`);
 // the runs are warm (red over blue up where they are darkest)
 // re-pinned (Waverley wave 53 arcade2, deliberately: runs cut to 0.3 per the W52/W53 scorers vs wv1-b2's even grime; same assertion, was 7% darker 20%, n>5 and all warmer; MEASURED at 7%: 103 dark, 87 warmer at runKeep .3; 34 and 4 with the runs gone)
 let warm=0,n=0;for(let x=0;x<12*A.pitch;x+=.05){const y=A.spring-.8,c0=before(x,y),c1=after(x,y);if(L(c1)<.93*L(c0)){n++;if(c1[0]!/c1[2]!>c0[0]!/c0[2]!)warm++;}}
 assert.ok(n>60&&warm>=.75*n,`${warm} of ${n} dark samples warmer`);
 // the plinth's top course as it was
 for(const x of [.1,.5,.9,1.3])assert.deepEqual(after(x,(A.plinth[0]+A.plinth[1])/2),before(x,(A.plinth[0]+A.plinth[1])/2),'the plinth\'s top course as it was');
});

test('W44 pass 3 wall: the plinth a darker band, a grey pipe along it lit on top, its shadow under it (R-wv1-b2)',()=>{
 const A=WAVERLEY_W42_WALL,W=WAVERLEY_OLE_W44_WALL,before=wall(false),after=wall(true),L=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 const xs=Array.from({length:40},(_,i)=>.37+i*A.pitch*.53),mean=(f:(x:number)=>number)=>xs.reduce((s,x)=>s+f(x),0)/xs.length;
 assert.ok(mean(x=>L(after(x,1.1)))<.88*mean(x=>L(before(x,1.1))),'the plinth darker');
 assert.ok(mean(x=>L(after(x,.2)))<mean(x=>L(after(x,1.1))),'darkest at the foot');
 const [c,h]=W.pipe,top=after(.75,c+h*.35),bot=after(.75,c-h*.35),grey=(q:number[])=>Math.max(...q)-Math.min(...q);
 assert.ok(L(top)>1.5*L(bot),'lit on top, dark below');assert.ok(grey(top)<.03*L(top)*10&&grey(top)<grey(before(.75,c+h*.35)),'a grey pipe on the buff stone');
 assert.ok(L(after(.75,c-h/2-.04))<.85*L(before(.75,c-h/2-.04))*(L(after(.75,1.1))/L(before(.75,1.1)))+1e-9,'its shadow under it');
 assert.ok(L(after(A.pitch-.005,c))<L(after(.75,c)),'a dark bracket at each pair');
});

test('W44 pass 4 wall: the plinth\'s light sooted (its colour, which the night spill takes, as pass 3), a hard line under its top course, the pipe\'s contact shadow',()=>{
 const A=WAVERLEY_W42_WALL,W=WAVERLEY_OLE_W44_WALL,after=wall(true),soot=(x:number,y:number)=>{after(x,y);return lastSoot;};
 const xs=Array.from({length:40},(_,i)=>.37+i*A.pitch*.53),mean=(y:number)=>xs.reduce((s,x)=>s+soot(x,y),0)/xs.length;
 assert.ok(mean(1.1)<.75&&mean(1.1)>.55,`the plinth's light kept ${mean(1.1).toFixed(3)}`);
 assert.equal(soot(.4,3),1,'the wall above the plinth unsooted');assert.equal(soot(.4,(A.plinth[0]+A.plinth[1])/2),1,'the top course unsooted');
 assert.ok(soot(.4,A.plinth[0]-.015)<.6*soot(.4,A.plinth[0]-.12),'a hard dark line under the top course');
 const foot=W.pipe[0]-W.pipe[1]/2;assert.ok(soot(.4,foot-.01)<.65*soot(.4,foot-W.pipeShadow-.05),'the pipe\'s contact shadow');
 // the soot scales the lit light after the lights, after the night block's spill is added (so the pools keep their strength)
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);addWallW44(m);
 const fs=compile(m).fragmentShader,at=fs.indexOf('#include <lights_fragment_end>');
 assert.ok(at>0&&fs.indexOf('reflectedLight.directDiffuse *= w44Soot;')>at&&fs.indexOf('reflectedLight.indirectDiffuse *= w44Soot;')>at);
 assert.ok(!/totalEmissiveRadiance[^;]*w44Soot/.test(fs),'the soot never touches the emissive spill');
});
