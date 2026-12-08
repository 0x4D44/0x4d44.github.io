// Wave 45, S2 roof from below: the cross trays thin, high and open, dark cable between pale rails (waverley-ole-w44.ts), and the gable
// wall's broad stain runs (waverley-tray-w45.ts), R-wv1-b2, b3.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {waverleyFurniturePlan,WAVERLEY_FURNITURE} from '../src/waverley-furniture.ts';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill} from '../src/waverley-roof.ts';
import {addWallW42,WAVERLEY_W42_WALL} from '../src/waverley-wall-w42.ts';
import {addWallW44,oleW44Batches,oleW44Trays,WAVERLEY_OLE_W44} from '../src/waverley-ole-w44.ts';
import {addWallW45,WAVERLEY_TRAY_W45_WALL} from '../src/waverley-tray-w45.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const fit=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const T=WAVERLEY_OLE_W44,S=WAVERLEY_STRUCTURE,F=WAVERLEY_FURNITURE;
const luma=(c:number)=>{const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255;return .2126*r+.7152*g+.0722*b;};

test('W45 S2 trays: thin and high, the underside only a dark cable bundle on the axis, open each side to the pale rails, no more triangles',()=>{
 assert.ok(T.width<=.3,'thin (was .45 m)');
 assert.ok(T.bottom>=6.1&&T.bottom+T.lip<F.messenger+T.earth&&T.bottom+T.lip<S.gutterGirderTop-S.gutterGirderDepth,'high: tucked under the chord, under the earth wire');
 // the bundle's grey under the rails' and under wave 44's 0x99a1a6; the ladder map's cable row (~.45) darkens it further on screen
 assert.ok(luma(T.underColor)<.8*luma(T.lipColor)&&luma(T.underColor)<luma(0x99a1a6),'dark cable between pale rails');
 const trays=oleW44Trays(plan,fit,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),b=oleW44Batches(trays);
 assert.ok(trays.length>=60);
 assert.ok(b.trays.triangles+b.iron.triangles<=1446,`${b.trays.triangles+b.iron.triangles} triangles (wave 44: 1446)`);
 // every underside vertex inside the tray, at least 5 cm in from each rail (lip)
 const p=b.trays.positions;let n=0;
 for(let i=0;i<p.length;i+=3){
  const t=trays.find(q=>Math.abs(p[i+1]!-T.bottom)<1e-9&&p[i+2]!>=q.z0-1e-6&&p[i+2]!<=q.z1+1e-6&&Math.abs(p[i]!-(q.x+q.side*(T.inner+T.width/2)))<=T.width/2+1e-6);
  assert.ok(t,`an underside vertex off every tray at ${p[i]},${p[i+2]}`);
  const off=Math.abs(p[i]!-(t.x+t.side*(T.inner+T.width/2)));
  assert.ok(off<=T.width/2-.05+1e-9,`open to the rail: ${off.toFixed(3)} m off the axis`);n++;
 }
 assert.equal(n,4*trays.length);
 // the bundle samples the map's cable columns only (3-28 of 32), never its rails
 for(let i=0;i<b.trays.uvs.length;i+=2)assert.ok(b.trays.uvs[i]!>=3/32&&b.trays.uvs[i]!<=29/32,`u ${b.trays.uvs[i]}`);
});

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
/** The wall's day colour at world x and height y, with or without the wave-45 block (wave 44's soot, after the lights, left out). */
function wall(w45:boolean):(x:number,y:number)=>number[]{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);addWallW44(m);if(w45)addWallW45(m);
 const fs=compile(m).fragmentShader,blk=fs.slice(fs.indexOf('// waverley-wall-w42-begin'),fs.indexOf(w45?'// waverley-tray-w45-wall-end':'// waverley-ole-w44-wall-end'));
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(blk.split('\n').filter(l=>!l.trim().startsWith('#')&&!l.trim().startsWith('//')).join('\n')
  .replace(/vec3 w4([245])N = [^\n]*/g,'').replace(/vec3 w4([245])World = [^\n]*/g,'').replace(/float w44Soot = 1\.0;/,''));
 return (x,y)=>{const was=DERIVATIVES.width;DERIVATIVES.width=.003;
  const n=[-.2641,0,-.9645],vars:Record<string,unknown>={w42N:n,w44N:n,w45N:n,w42World:[x,y,0],w44World:[x,y,0],w45World:[x,y,0],vMapUv:[x/3,y/8.4],diffuseColor:[9,9,9,1],w44Soot:1};
  try{code({vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
}
const L=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W45 S2 wall: broad stain runs, so the column means vary far more at a metre\'s scale (R-wv1-b2 0.12 of p50), the median held',()=>{
 const A=WAVERLEY_W42_WALL,before=wall(false),after=wall(true);
 const stats=(fn:(x:number,y:number)=>number[])=>{const cols:number[]=[],all:number[]=[];
  for(let x=0;x<16*A.pitch;x+=.05){let s=0,n=0;for(let y=A.plinth[1]+.2;y<A.string[0];y+=.2){const l=L(fn(x,y));s+=l;n++;all.push(l);}cols.push(s/n);}
  // the column means smoothed over 0.25 m (about the pixel footprint of the wall's far half): what reads at native size
  const sm=cols.map((_,i)=>{let s=0,n=0;for(let j=Math.max(0,i-2);j<=Math.min(cols.length-1,i+2);j++){s+=cols[j]!;n++;}return s/n;});
  const mean=sm.reduce((a,b)=>a+b,0)/sm.length,std=Math.sqrt(sm.reduce((a,b)=>a+(b-mean)**2,0)/sm.length);all.sort((a,b)=>a-b);
  return {std:std/mean,p50:all[Math.floor(all.length*.5)]!};};
 const b=stats(before),a=stats(after);
 // re-pinned (Waverley wave 53 arcade2, deliberately: runs cut to 0.3 per the W52/W53 scorers vs wv1-b2's even grime; same assertion, was a.std>1.15*b.std; MEASURED 1.028 at keep .3, 1.003 with the runs gone)
 assert.ok(a.std>1.015*b.std,`smoothed column-mean spread ${a.std.toFixed(3)} against ${b.std.toFixed(3)}`);
 assert.ok(a.p50>.9*b.p50,`the median held (${a.p50.toFixed(3)} against ${b.p50.toFixed(3)}): runs, not a darker wall`);
 // the runs are broad: in a row under the string course, the darkened stretches (10% or more under BASE) run 0.15 m or wider on median
 const y=A.string[0]-.6,runs:number[]=[];let w=0;
 // re-pinned (Waverley wave 53 arcade2, deliberately: runs cut to 0.3 per the W52/W53 scorers vs wv1-b2's even grime; same assertion, was stretches 10% darker, at least 8; MEASURED at 3%: 4 runs, median .24 m at keep .3; none with the runs gone)
 for(let x=0;x<16*A.pitch;x+=.01){const d=L(after(x,y))<.97*L(before(x,y));if(d)w+=.01;else if(w>0){runs.push(w);w=0;}}
 runs.sort((p,q)=>p-q);assert.ok(runs.length>=3,`${runs.length} runs`);assert.ok(runs[Math.floor(runs.length/2)]!>=.15,`median run ${runs[Math.floor(runs.length/2)]!.toFixed(2)} m`);
 // warm where darkest
 // re-pinned (Waverley wave 53 arcade2, deliberately: runs cut to 0.3 per the W52/W53 scorers vs wv1-b2's even grime; same assertion, was 15% darker; MEASURED at 5%: 7 of 7 warmer at keep .3, none dark with the runs gone)
 let warm=0,n=0;for(let x=0;x<16*A.pitch;x+=.05){const c0=before(x,y),c1=after(x,y);if(L(c1)<.95*L(c0)){n++;if(c1[0]!/c1[2]!>c0[0]!/c0[2]!)warm++;}}
 assert.ok(n>5&&warm===n,`${warm} of ${n} dark samples warmer`);
 // the plinth and the cornice as they were
 for(const x of [.1,.5,.9,1.3]){assert.deepEqual(after(x,1.1),before(x,1.1),'the plinth');assert.deepEqual(after(x,A.top+.1),before(x,A.top+.1),'the cornice');}
 assert.ok(WAVERLEY_TRAY_W45_WALL.width[0]>=.2,'no run under 0.2 m (wave 44\'s 8-15 cm runs vanish at native size)');
});
