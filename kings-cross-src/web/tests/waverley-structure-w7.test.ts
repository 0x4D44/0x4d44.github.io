// Wave 7, structure and platforms (station baseline 8965d8d0, S2 and S3 "what blocks 9"): white glazing bars and a light criss-cross from
// below, a blind arcade on the south wall, near-uniform flags, a muted ochre warning strip, and a coper shadow over pale-bedded coursing.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {waverleyGround} from '../src/waverley-scene.ts';
import {southWallBatches} from '../src/waverley-south-wall.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_EDGE_BANDS,WAVERLEY_STRUCTURE,WAVERLEY_W7_IRON_GLOW,WAVERLEY_W7_MEMBERS,WAVERLEY_W8_BRACE,WAVERLEY_PAINT} from '../src/waverley-station-structure.ts';
import {roofHeight,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {WAVERLEY_STATION_TEXTURES,WAVERLEY_W7_ARCADE,WAVERLEY_W20_ARCADE,WAVERLEY_W7_GLAZING,WAVERLEY_W7_PAVING,WAVERLEY_W13_DECK} from '../src/waverley-station-textures.ts';
import type {StationTextureName} from '../src/waverley-station-textures.ts';

type Call={f:string;a:unknown[];style:Record<string,unknown>};
/** Paints one station texture on a recording stand-in for the browser's canvas: every call and the styles set at it, nothing drawn. */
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
const rgbOf=(css:string):number[]=>{const m=/rgb\((\d+),(\d+),(\d+)\)/.exec(css);assert.ok(m,css);return [1,2,3].map(i=>Number(m[i]));};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W7 S2: from below the glazing bars and a criss-cross of light members are brighter than the panes (R-wv1-b3), never darker',async()=>{
 const G=WAVERLEY_W7_GLAZING;
 assert.ok(G.bar>G.pane&&G.lattice>G.pane,'bars and lattice brighter than the panes');assert.ok(G.gain>1,'the milky panes lifted');
 // Re-pinned wave 13 roof B (deliberately; station baseline 30f13284, both scorers, S2: b3's deck is denser and slightly weathered;
 // WAVERLEY_W13_DECK): the map now also carries a thinner bar and transom between each two, each with its own 1 px edge line (6 more),
 // and faint translucent grime (rgba fills and gradients), checked apart: each no stronger than the deck's spread and grime alphas.
 // The opaque fills keep wave 7's rule, same thresholds: only edge lines of at most 2 px are darker than the pane.
 const calls=await paintCalls('glazing'),all=calls.filter(c=>c.f==='fillRect'),opaque=(c:typeof all[number])=>typeof c.style.fillStyle==='string'&&/^rgb\(/.test(c.style.fillStyle);
 const rects=all.filter(opaque),fills=rects.map(c=>lum(rgbOf(c.style.fillStyle as string)));
 const veils=all.filter(c=>!opaque(c));
 assert.ok(veils.every(c=>typeof c.style.fillStyle!=='string'||Number(/,([\d.e-]+)\)$/.exec(c.style.fillStyle)![1])<=WAVERLEY_W13_DECK.paneSpread+1e-9),'pane veils faint');
 // Pass 4: only a 2 px shaded edge along each bar is darker than the pane (wave 6 drew the whole bar dark); the bars themselves are light.
 const pane=fills[0],dark=rects.filter((c,i)=>fills[i]<pane-1e-9);
 assert.ok(dark.length===12&&dark.every(c=>Math.min(c.a[2] as number,c.a[3] as number)<=2),`${dark.length} darker fills, each a 2 px edge line`);
 // Re-pinned wave 18 roof (deliberately; station baseline 7a84404b s2, S2 item 1: "sparse bars on blue-grey panes"; WAVERLEY_W18_GLAZING):
 // the panes' sky cast is gone (sky 1.08 -> 1, neutral panes), the shaded edge on each bar kept; same edge assertion.
 assert.ok(G.sky===1&&G.edge<G.pane,'neutral panes and a shaded edge on each bar');
 assert.ok(fills.filter(l=>l>pane+15).length>=6,'four long bars and two transoms a tile, light');
 // The criss-cross: both diagonals across the tile, light, continuous from tile to tile (copies drawn either side).
 const [w,h]=WAVERLEY_STATION_TEXTURES.glazing.px,strokes=calls.filter(c=>c.f==='stroke');
 assert.ok(strokes.length>=5&&strokes.every(c=>lum(rgbOf(c.style.strokeStyle as string))>pane+10),`${strokes.length} light lattice strokes`);
 const lines=calls.filter(c=>c.f==='lineTo').map(c=>c.a as number[]),moves=calls.filter(c=>c.f==='moveTo').map(c=>c.a as number[]);
 assert.ok(moves.some((m,i)=>m[0]===0&&m[1]===0&&lines[i]?.[0]===w&&lines[i]?.[1]===h),'a diagonal one way');
 assert.ok(moves.some((m,i)=>m[0]===w&&m[1]===0&&lines[i]?.[0]===0&&lines[i]?.[1]===h),'and the other');
 // The ironwork's shaded sides: a stronger, warm glow than the paint's 0x2a2c2e (they read as dark bars across the glass).
 const glow=new THREE.Color(WAVERLEY_W7_IRON_GLOW);assert.ok(glow.r>new THREE.Color(0x2a2c2e).r*2&&glow.r>=glow.b,'a warm, stronger glow on the roof ironwork');
 const [tu,tv]=WAVERLEY_STATION_TEXTURES.glazing.tile;assert.ok(Math.abs(tu-2.4)<1e-9&&Math.abs(tv/4-.6)<1e-9,'bars every 0.6 m on the 2.4 m cassette module');
});

test('W7 S2: the south wall carries two blind arches a bay, below its lowest top, and the tile runs once up the tallest wall (R-wv1-b2)',async()=>{
 const A=WAVERLEY_W7_ARCADE,T=WAVERLEY_STATION_TEXTURES.ashlar;
 assert.equal(T.tile[0],7.2);assert.ok(2*A.span+.8+.4<T.tile[0],'two arches, the pilaster and the strip fit the bay');
 assert.ok(A.spring+A.span/2+A.ring<A.top,'the heads under the strip\'s top');
 const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8')),data=unpackWaverleyScene(json('waverley-scene.json'));
 const ground=waverleyGround(data,createTerrain(json('waverley-terrain.json') as TerrainFile)),{wall}=southWallBatches(ground,WAVERLEY_ROOF_CUTOUTS,waverleyRailPieces(data));
 let top=-Infinity;for(let i=1;i<wall.positions.length;i+=3)top=Math.max(top,wall.positions[i]);
 assert.ok(top<T.tile[1]-.2,`the wall's top ${top.toFixed(1)} m stays under one tile (${T.tile[1]} m): the arches never repeat up it`);
 const calls=await paintCalls('ashlar');
 // Re-pinned wave 20 (S3, station baselines 318381d5 s2 item 3: "a few large round-headed panels; b2 shows a dense run of narrow tall
 // arches with pilasters"): the bay now holds WAVERLEY_W20_ARCADE.bays narrow arches (waverley-w20-steel.test.ts), not two; same exact count rule.
 assert.equal(calls.filter(c=>c.f==='arc').length,WAVERLEY_W20_ARCADE.bays*3,'three round heads a bay (the ring, its shade and the recess)');
 const stone=new THREE.Color(`rgb(${A.stone.join(',')})`),hsl={h:0,s:0,l:0};stone.getHSL(hsl,THREE.SRGBColorSpace);
 assert.ok(hsl.h>=30/360&&hsl.h<=50/360&&hsl.l>=.65&&hsl.s<=.35,'a pale buff sandstone');
});

test('W7 S3: near-uniform flags with faint joints, a muted ochre warning strip, a coper shadow showing under the nosing (R-wv1-b, b2)',async()=>{
 const P=WAVERLEY_W7_PAVING;
 assert.ok(P.flagSpread<=3,'flags within a few levels: not a patchwork');assert.ok(P.joint>=6&&P.joint<=12,'joints faint but there');
 const flags=(await paintCalls('flags')).filter(c=>c.f==='fillRect'&&/^rgb\(/.test(String(c.style.fillStyle))).map(c=>lum(rgbOf(c.style.fillStyle as string)));
 assert.ok(Math.max(...flags)-Math.min(...flags)<=2*P.flagSpread+1,`flag tones span ${Math.max(...flags)-Math.min(...flags)}`);
 for(const css of P.blister){const c=new THREE.Color(css),hsl={h:0,s:0,l:0};c.getHSL(hsl,THREE.SRGBColorSpace);
  assert.ok(hsl.h>=35/360&&hsl.h<=50/360,`${css} an ochre hue`);assert.ok(hsl.s<=.42,`${css} muted (s ${hsl.s.toFixed(2)}; wave 6's #cfae3a was .61)`);}
 assert.ok(P.coperShadow>=WAVERLEY_STRUCTURE.coperNose+.05,'at least 5 cm of solid shadow shows under the nosing');
 assert.ok(P.bed>=.025,'mortar beds wide enough to hold at distance');
 const course=(await paintCalls('coursing')).filter(c=>c.f==='fillRect'&&/^#/.test(String(c.style.fillStyle)));
 assert.ok(course.length&&lum([0,2,4].map(i=>parseInt((course[0].style.fillStyle as string).slice(1+i,3+i),16)))>130,'pale mortar under the blocks');
});

test('W7 S2 night: the roof ironwork\'s daylight glow falls back to the paint\'s at night (pass 2 glowed white over the lamplit floor)',async()=>{
 const {createWaverleyGlow}=await import('../src/waverley-night.ts'),{WAVERLEY_W7_IRON_NIGHT}=await import('../src/waverley-station-structure.ts');
 const lin=(hex:number)=>new THREE.Color(hex).r;
 assert.ok(Math.abs(WAVERLEY_W7_IRON_NIGHT-lin(0x2a2c2e)/lin(WAVERLEY_W7_IRON_GLOW))<.06,'back to about the paint\'s own glow');
 const scene=new THREE.Scene(),mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());mesh.name='waverley-roof-ironwork';scene.add(mesh);
 const glow=createWaverleyGlow(scene);
 try{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  (mesh.material as THREE.Material).onBeforeCompile(t,{} as THREE.WebGLRenderer);
  assert.match(t.fragmentShader,new RegExp(`totalEmissiveRadiance \\*= mix\\(1\\.0,${WAVERLEY_W7_IRON_NIGHT.toFixed(2)},uStationLampLevel\\);`));}
 finally{glow.dispose();}
});

test('W7 pass 4 S2/S3: braces cross both ways in every panel; member sides shaded under a pale flange; a grey coper and b2\'s dark guidance strip (R-wv1-b2, b3)',()=>{
 const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8')),data=unpackWaverleyScene(json('waverley-scene.json'));
 const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const M=WAVERLEY_W7_MEMBERS,b=waverleyStructureBatches(plan,{detail:true}),plain=waverleyStructureBatches(plan);
 // The braces lie in the slope's plane db under the glazing. One diagonal a slope (wave 5) is at most 4 triangles a braced pair; the X
 // gives more than that (not every pair is braced in both slopes, so the bound is the single-diagonal maximum, not 8 a pair).
 // Re-pinned wave 8 (station baseline 8b85c035, S2 item 2: the braces read as lines drawn on the glass): they now hang
 // WAVERLEY_W8_BRACE.drop under the glazing, below the purlins (was (rafterGap + rafterDepth) / cos + 0.01); same count, same tolerance.
 const S=WAVERLEY_STRUCTURE,P=WAVERLEY_ROOF_PROFILE,cos=Math.cos(Math.atan2(P.rise,P.pitch/2)),db=WAVERLEY_W8_BRACE.drop/cos,pos=b.secondary.positions;
 let tris=0;for(let i=0;i<pos.length;i+=9)if([0,3,6].every(k=>Math.abs(pos[i+k+1]-(roofHeight(pos[i+k])-db))<1e-6))tris++;
 const braced=plan.purlins.filter(([x0,,z])=>plan.purlins.some(([x1,,z1])=>Math.abs(x1-x0)<1e-3&&Math.abs(z1-z-S.purlinSpacing)<1e-3)).length;
 assert.ok(tris>braced*4*1.1,`${tris} brace triangles for ${braced} braced pairs: an X in each slope`);
 // Shaded sides: a detail structure carries the iron colour at M.side; the plain (Perth) one never does.
 // Re-pinned wave 16 (S2 item 4, the steel re-toned grey-white): the iron's paint is WAVERLEY_PAINT.iron, not the old literal 0xe8eae8; same tolerance.
 const iron=new THREE.Color(WAVERLEY_PAINT.iron),shade=(c:Float32Array|number[])=>{let n=0;for(let i=0;i<c.length;i+=3)if(Math.abs(c[i]-iron.r*M.side)<1e-4)n++;return n;};
 assert.ok(shade(b.ironwork.colors)>1000&&shade(plain.ironwork.colors)===0,'shaded webs under Waverley\'s detail only');
 // The coper light grey, not the near-white band; the arris (the nosing's top) keeps the paler stone; the guidance strip dark, inboard.
 const cop=new THREE.Color(M.coper),hsl={h:0,s:0,l:0};cop.getHSL(hsl,THREE.SRGBColorSpace);assert.ok(hsl.l<.76&&hsl.l>.6&&hsl.s<.06,'a light grey concrete');
 assert.ok(new THREE.Color(WAVERLEY_EDGE_BANDS[0].color).r>cop.r,'the arris paler than the coper');
 assert.ok(M.guide[0]>=WAVERLEY_EDGE_BANDS[1].to+.2&&M.guide[1]<=1.6,'inboard of the warning strip, within the edge strip');
 // Re-pinned in wave 8 (deliberately, same bound): the guidance strip moved to its own textured batch (b.guide, its ribs in
 // WAVERLEY_W7_MEMBERS.guideColor on the map, waverley-station-structure.ts guideTexture), set back further (WAVERLEY_W8_GUIDE); was
 // counted by that colour in b.edges.
 const guide=b.guide.count;
 assert.ok(guide>=12,`${guide} guidance-strip vertices`);
});
