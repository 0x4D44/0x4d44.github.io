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
import {WAVERLEY_ROOF_CUTOUTS} from '../src/waverley-station.ts';
import {waverleyRailPieces,WAVERLEY_STRUCTURE,WAVERLEY_W7_IRON_GLOW} from '../src/waverley-station-structure.ts';
import {WAVERLEY_STATION_TEXTURES,WAVERLEY_W7_ARCADE,WAVERLEY_W7_GLAZING,WAVERLEY_W7_PAVING} from '../src/waverley-station-textures.ts';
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
 const calls=await paintCalls('glazing'),fills=calls.filter(c=>c.f==='fillRect').map(c=>lum(rgbOf(c.style.fillStyle as string)));
 const pane=fills[0];assert.ok(fills.every(l=>l>=pane-1e-9),'no fill darker than the pane (wave 6 drew dark bars)');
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
 assert.equal(calls.filter(c=>c.f==='arc').length,2*3,'two round heads a bay (the ring, its shade and the recess)');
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
