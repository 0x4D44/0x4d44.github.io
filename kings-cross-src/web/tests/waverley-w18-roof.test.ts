// Wave 18, station roof steel and glazing (station baselines 7a84404b s1 and s2, S2 "what blocks 9"): dense bright glazing bars on
// neutral panes, a valley gutter along every fold, chunkier Warren webs, a riveted I-section plate girder with a classed end plate,
// and the overhead line's insulators out of salmon.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {plateGirder,waverleyPlateLine,waverleyStationPlan,waverleyStructureBatches,warrenGirder,WAVERLEY_STRUCTURE,WAVERLEY_W8_IRON_UV,WAVERLEY_W16_PLATE_GIRDER,WAVERLEY_W18_ROOF} from '../src/waverley-station-structure.ts';
import {roofHeight} from '../src/waverley-roof.ts';
import {WAVERLEY_FURNITURE_PAINT} from '../src/waverley-furniture.ts';
import {WAVERLEY_W7_GLAZING,WAVERLEY_W18_GLAZING,type StationTextureName} from '../src/waverley-station-textures.ts';
import {Batch,rgb} from '../src/materials.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const S=WAVERLEY_STRUCTURE,R=WAVERLEY_W18_ROOF;

test('W18 S2: the Warren girders\' diagonals are flats twice the old lattice depth in the girder\'s plane (s1/s2: a thin-webbed girder, wv-roof-underside x 40-260)',()=>{
 assert.ok(R.warrenWeb>=2*S.latticeDepth,`${R.warrenWeb}`);
 const b=new Batch({colored:true,uv:false});warrenGirder(b,[0,0],[10,0],S.platformGirderTop,S.platformGirderDepth,[1,1,1]);
 // the diagonals' faces are the girder-plane quads (normal along z) whose corners are not all on a chord's height: their in-plane width
 // is the vertical gap between the two parallel long edges' corners at one end
 let widest=0;const p=b.positions;
 for(let i=0;i<b.indices.length;i+=6){const v=[...new Set(b.indices.slice(i,i+6))].map(k=>[p[k*3]!,p[k*3+1]!,p[k*3+2]!]);
  if(v.length!==4||Math.abs(b.normals[b.indices[i]!*3+2]!)<.9)continue;const x0=Math.min(...v.map(q=>q[0]!)),at=v.filter(q=>Math.abs(q[0]!-x0)<1e-6);
  if(at.length===2)widest=Math.max(widest,Math.abs(at[0]![1]!-at[1]![1]!));}
 assert.ok(widest>=R.warrenWeb,`diagonal faces ${widest.toFixed(3)} m across (vertically) at most`);
});

test('W18 S2: a grey valley gutter stands on every gutter girder, its open top under the glazing (s2: furrow gutters do not read as lines)',()=>{
 const T=R.trough,b=waverleyStructureBatches(plan,{detail:true}).secondary,p=b.positions,n=b.normals,c=rgb(T.color),y0=S.gutterGirderTop+T.gap;
 let found=0;
 for(const [x,z0,z1]of plan.gutters){
  let floor=0,over=0;
  for(let i=0;i<p.length/3;i++){
   if(Math.abs(p[i*3]!-x)>T.width/2+1e-6||p[i*3+2]!<z0-1e-6||p[i*3+2]!>z1+1e-6||p[i*3+1]!<y0-1e-6||p[i*3+1]!>y0+T.depth+1e-6)continue;
   if(![0,1,2].every(m=>Math.abs(b.colors[i*3+m]!-c[m]!)<1e-4))continue;
   if(n[i*3+1]!<-.99&&Math.abs(p[i*3+1]!-y0)<1e-6)floor++;
   if(p[i*3+1]!>roofHeight(p[i*3]!)-.01)over++;
  }
  if(floor>=4)found++;assert.equal(over,0,`gutter at x ${x}: corners within 1 cm of the glazing`);
 }
 assert.equal(found,plan.gutters.length,`${found} of ${plan.gutters.length} gutters carry a trough floor`);
});

test('W18 S2: the plate girder carries flange plates past its web, the bottom one under the box (s1: flat-shaded bars; b3 riveted plate chords)',()=>{
 const G=WAVERLEY_W16_PLATE_GIRDER,F=R.flange,b=new Batch({colored:true,uv:false});plateGirder(b,[0,0],[8,0],S.platformGirderTop,S.platformGirderDepth,rgb(G.color));
 const p=b.positions,under=S.platformGirderTop-S.platformGirderDepth;
 let zMax=0,yMin=Infinity;for(let i=0;i<p.length/3;i++){zMax=Math.max(zMax,Math.abs(p[i*3+2]!));yMin=Math.min(yMin,p[i*3+1]!);}
 assert.ok(Math.abs(zMax-(G.width/2+F.out))<1e-6,`flanges reach ${zMax}`);assert.ok(Math.abs(yMin-(under-F.drop))<1e-6,`bottom flange at ${yMin}`);
 assert.ok(F.drop<F.thick,'the bottom flange still overlaps the web box (no gap)');
});

test('W18 S2: every plate-girder run end plate is classed as a web in UV, so its glow is held to the dark paint (s1: a flat pale plate, wv-platform-signal)',()=>{
 const U=WAVERLEY_W8_IRON_UV,b=waverleyStructureBatches(plan,{detail:true}).ironwork,p=b.positions,n=b.normals;
 const plate=[...plan.spans,...plan.bridged].filter(([a])=>waverleyPlateLine(plan,a)),key=(q:readonly number[])=>`${q[0]!.toFixed(3)},${q[1]!.toFixed(3)}`,count=new Map<string,number>();
 for(const [a,e]of plate)for(const q of [a,e])count.set(key(q),(count.get(key(q))??0)+1);
 const ends=plate.flatMap(([a,e])=>[[a,e],[e,a]]).filter(([q])=>count.get(key(q))===1);
 assert.ok(ends.length>=2);
 for(const [q,o]of ends){const L=Math.hypot(o[0]-q[0],o[1]-q[1]),d=[(o[0]-q[0])/L,(o[1]-q[1])/L];
  // a vertex on the end face (within a few cm of the end point, along the girder), facing out of the girder, at mid depth band
  let webFace=0,plain=0;
  for(let i=0;i<p.length/3;i++){const dx=p[i*3]!-q[0],dz=p[i*3+2]!-q[1],along=dx*d[0]!+dz*d[1]!,across=Math.abs(-dx*d[1]!+dz*d[0]!);
   if(Math.abs(along)>1e-4||across>WAVERLEY_W16_PLATE_GIRDER.width/2+.03)continue;if(n[i*3]!*d[0]!+n[i*3+2]!*d[1]!>-.99)continue;
   const cls=Math.floor(b.uvs[i*2+1]!);if(cls===U.web)webFace++;else plain++;}
  assert.ok(webFace>=4&&plain===0,`end at ${key(q)}: ${webFace} web-classed corners, ${plain} unclassed`);}
});

test('W18 S2: the overhead line\'s insulators are a dark neutral grey, not brown (s1 defect 4: salmon blocks on the hangers)',()=>{
 const c=rgb(WAVERLEY_FURNITURE_PAINT.insulator);
 assert.ok(Math.max(...c)-Math.min(...c)<.06,`neutral: ${c.map(v=>v.toFixed(3))}`);assert.ok(Math.max(...c)<.3,'dark');
});

type Call={f:string;a:unknown[];style:Record<string,unknown>};
async function paintCalls(name:StationTextureName):Promise<Call[]>{
 const calls:Call[]=[],style:Record<string,unknown>={};
 const grad=()=>({addColorStop(){}});
 const ctx=new Proxy({},{get:(_,f:string)=>f==='createLinearGradient'||f==='createRadialGradient'?grad:(...a:unknown[])=>{calls.push({f,a,style:{...style}});},
  set:(_,k:string,v)=>{style[k]=v;return true;}});
 const g=globalThis as {document?:unknown};const had=g.document;
 g.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts');assert.ok(stationTexture(name),`${name} is painted`);}
 finally{g.document=had;}
 return calls;
}

test('W18 S2: from below a light bar every 0.15 m across the slope and every 0.3 m up it, on neutral panes well under the bars (s2 item 1)',async()=>{
 const G=WAVERLEY_W7_GLAZING;assert.equal(G.sky,1,'no blue cast in the panes');assert.ok(G.bar/G.pane>=1.3,`bar over pane ${(G.bar/G.pane).toFixed(2)}`);
 assert.ok(G.gain*G.pane>=2.6,'the panes keep their glow');
 const calls=(await paintCalls('glazing')).filter(c=>c.f==='fillRect'&&typeof c.style.fillStyle==='string'&&/^rgb\(/.test(c.style.fillStyle as string));
 const [w,h]=[256,256],light=calls.slice(1).filter(c=>{const m=/rgb\((\d+),(\d+),(\d+)\)/.exec(c.style.fillStyle as string)!;return Number(m[2])>208*G.pane+15;});
 const rows=new Set(light.filter(c=>c.a[2]===w).map(c=>Math.round(c.a[1] as number))),cols=new Set(light.filter(c=>c.a[3]===h).map(c=>Math.round(c.a[0] as number)));
 assert.ok(rows.size>=2.4/.15,`${rows.size} bars across a 2.4 m tile`);assert.ok(cols.size>=2.4/.3,`${cols.size} transoms up a 2.4 m tile`);
 assert.ok(WAVERLEY_W18_GLAZING.quarter<.03,'the added bars fine');
});
