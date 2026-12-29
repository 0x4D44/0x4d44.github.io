// Wave 12, platforms and furniture (station baseline 90b121cd, S3 and S4): taller west canopies shaded toward Waverley Bridge with wider
// night pools; shopfront kiosks with a fascia sign; the tray riser the run's own width; a harder tray mesh; paler, warmer flags; a thinner
// guidance band.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE,WAVERLEY_W8_GUIDE} from '../src/waverley-station-structure.ts';
import * as F from '../src/waverley-furniture.ts';
import * as T from '../src/waverley-station-textures.ts';
import {Batch,rgb} from '../src/materials.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const furniture=waverleyFitClear(F.waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const none={clusters:[],trays:[],columnScreens:[],benches:[],wires:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]};
const rgbEq=(c:ArrayLike<number>,i:number,want:readonly number[])=>[0,1,2].every(k=>Math.abs(c[i+k]!-want[k]!)<1e-6);

test('W12 S4: the west canopies stand taller, toward the deck, and darken toward Waverley Bridge (R-wv2-b)',()=>{
 const C=F.WAVERLEY_W8_CANOPY,list=F.waverleyWestCanopies(plan);
 // Re-pinned wave 14 (deliberately; station baseline 7f37b527, S4 item 1: steep 45-degree hips read as "short hipped canopies on stilts",
 // R-wv2-b's are low-pitched): the eaves stay raised toward the deck, the hips' rise now at most 0.8 m (the w14 test pins the pitch).
 // re-pinned wave 55 (deliberate; owner ruling 2026-12-29: the Waverley Bridge front may be reworked, pitched canopies back under the deck, R-wv2-b): steep roofs, their ridges no higher than wave 14's 5.1 m over the platform; was eaves >= 4.4, rise <= 0.8
 assert.ok(C.rise>=1.4&&C.eaves+C.rise<=5.1&&C.eaves>=3.3,'a steep roof, its ridge under the girders');
 assert.ok(C.postEvery>=9,'posts spaced out');
 const roofRgb=rgb(C.roof);let lit=0,shaded=0;
 for(const c of list){const b=new Batch({colored:true,uv:false});F.westCanopyBatch(b,[c]);
  const L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]),u=[(c.b[0]-c.a[0])/L,(c.b[1]-c.a[1])/L],at=(i:number)=>(b.positions[i]!-c.a[0])*u[0]!+(b.positions[i+2]!-c.a[1])*u[1]!;
  for(let i=0;i<b.positions.length;i+=3){const s=at(i);if(b.normals[i+1]!<.5)continue;
   if(rgbEq(b.colors,i,roofRgb)&&s<L-C.under-C.shadeRamp-1e-3)lit++;
   if(s>L-C.under-1e-3&&rgbEq(b.colors,i,roofRgb.map(v=>v*C.shade)))shaded++;}
  // nothing up-facing past the deck's west face keeps the full roof paint
  for(let i=0;i<b.positions.length;i+=3)if(b.normals[i+1]!>.5&&at(i)>L-C.under+1e-3)assert.ok(!rgbEq(b.colors,i,roofRgb),'the roof under the deck is shaded');
  // Re-pinned wave 28 platforms (deliberate, same 160): plus its lanterns, 4 triangles each (WAVERLEY_W28_CANOPY_LAMPS).
  const K=F.WAVERLEY_W28_CANOPY_LAMPS,lanterns=F.westCanopyLamps([c])[0]!.heads.filter((_,i)=>i%K.every===K.at).length;
  // re-pinned wave 55 (deliberate; owner ruling 2026-12-29: the Waverley Bridge front may be reworked, pitched canopies back under the deck, R-wv2-b): ribs, bays and boards; was 160
  assert.ok(b.triangles<=400+4*lanterns,`${b.triangles} triangles`);}
 assert.ok(lit>0&&shaded>0,`lit ${lit}, shaded ${shaded}`);
});

test('W12 S4 night: each west canopy pools a canopy-wide light every 4.5 m, apart from the next (R-wv2-b)',()=>{
 const list=F.waverleyWestCanopies(plan),lamps=F.westCanopyLamps(list),K=F.WAVERLEY_W11_CANOPY_LAMPS;
 assert.ok(K.every>=4.5&&K.sigma>=1.2);
 for(const [i,l]of lamps.entries()){const c=list[i]!,L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]),n=[-(c.b[1]-c.a[1])/L,(c.b[0]-c.a[0])/L];
  assert.equal(l.sigma,K.sigma);
  const [h0,h1]=[l.heads[1]!,l.heads[2]!],mid=[(h0[0]+h1[0])/2,(h0[1]+h1[1])/2],peak=F.clusterPoolAt([l],h0[0],h0[1]);
  assert.ok(F.clusterPoolAt([l],mid[0]!,mid[1]!)<.6*peak,'a pool a lamp, not one strip');
  // the pool reaches the eaves (and so spills past them)
  const eave=[h0[0]+n[0]!*c.halfWidth,h0[1]+n[1]!*c.halfWidth];assert.ok(F.clusterPoolAt([l],eave[0]!,eave[1]!)>.25*peak,"to the eaves");}
});

test('W12 S4: each kiosk has a shopfront: a stall riser, plate glass under pale transom lights between mullions, and a sign on the fascia (R-wv1-b)',()=>{
 const K=F.WAVERLEY_W12_KIOSK,fp={...none,kiosks:furniture.kiosks.slice(0,1)};assert.ok(fp.kiosks.length===1);
 const {fittings}=F.waverleyFurnitureBatches(fp),c=fittings.colors,count=(hex:number)=>{const w=rgb(hex);let k=0;for(let i=0;i<c.length;i+=3)if(rgbEq(c,i,w))k++;return k;};
 for(const hex of [K.stallColor,K.glassLow,K.glassHigh,K.signFace])assert.ok(count(hex)>=8,`${hex.toString(16)} on both long sides`);
 assert.ok(count(F.WAVERLEY_FURNITURE_PAINT.frame)>=8*(2+(K.bays-1)),'a frame and the mullions');
 assert.ok(K.stall<K.transom&&K.transom<K.head&&K.head<F.WAVERLEY_FURNITURE.kioskHeight-.35,'riser, lights and transom lights under the fascia');
 // the sign sits on the fascia band, inside it
 const deck=WAVERLEY_LEVELS.platform,H=F.WAVERLEY_FURNITURE.kioskHeight,w=rgb(K.signFace);
 for(let i=0;i<c.length;i+=3)if(rgbEq(c,i,w)){const y=fittings.positions[i+1]!-deck;assert.ok(y>=H-.35-1e-6&&y<=H+1e-6,'on the fascia');}
});

test('W12 S4: the second tray run turns straight up at its own width, not wider than the run',()=>{
 const S=F.WAVERLEY_FURNITURE,{trays}=F.waverleyFurnitureBatches({...furniture,...none,trays:furniture.trays}),top=WAVERLEY_STRUCTURE.platformGirderTop-WAVERLEY_STRUCTURE.platformGirderDepth;
 // each riser skin's top corners: across the run, as far apart as the run is wide
 const P=trays.positions,tops:number[][]=[];for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]!-top)<.02)tops.push([P[i]!,P[i+2]!]);
 // Re-pinned wave 14 (deliberately; station baseline 7f37b527, S4 item 2: the riser, even at the run's width, read as a perforated square
 // panel beside the run): no riser skin is drawn now, so none is wider than the run.
 assert.equal(tops.length,0);
 for(let i=0;i<tops.length;i+=2){const d=Math.hypot(tops[i]![0]!-tops[i+1]![0]!,tops[i]![1]!-tops[i+1]![1]!);assert.ok(Math.abs(d-S.run2Width)<.02,`a riser ${d.toFixed(2)} m across`);}
});

test('W12 S4: the tray mesh reads hard: near-white wires a few pixels apart over cables well darker, still pale overall',()=>{
 const t=F.trayTexture(),d=t.image.data as Uint8Array,w=t.image.width,h=t.image.height,M=F.WAVERLEY_TRAY_MAP;
 // Re-pinned wave 32 (deliberately; station baselines 8c4c42f5, S2: the hard wire grid read as "a white perforated plate" over the
 // column): the hard edge now the rungs over the cables, the rung at least 100 over the darkest cable line in a row (the same margin),
 // each cable at least 3 px (a texel or more at the platforms), and the mean mid grey, over 110 (waverley-fitout-w6.test.ts).
 const row=7,vals=Array.from({length:w-6},(_,k)=>d[4*(row*w+k+3)]!),lo=Math.min(...vals);
 assert.ok(M.rung-lo>=100,`rungs ${M.rung} over cables ${lo}`);assert.ok(M.cable>=3,'cables a few texels wide');
 let sum=0;for(let i=0;i<d.length;i+=4)sum+=d[i]!;assert.ok(sum/(w*h)>110,`mean ${(sum/(w*h)).toFixed(0)}`);
});

test('W12 S3: the flags are paler and a shade warmer; the guidance band is thinner (R-wv1-b, b2)',async()=>{
 const G=WAVERLEY_W8_GUIDE,FL=T.WAVERLEY_W12_FLAGS;
 assert.ok(G.band[1]-G.band[0]<=.2+1e-9&&G.band[0]>=2,'a thin, set-back strip');
 assert.ok(FL.base>=148&&FL.red-FL.blue>-12&&FL.red-FL.blue<0,'paler, warmer than wave 7 (R-6, B+6), never tan');
 const calls:{f:string;style:Record<string,unknown>}[]=[],style:Record<string,unknown>={};
 const ctx=new Proxy({},{get:(_,f:string)=>f==='createLinearGradient'||f==='createRadialGradient'?()=>({addColorStop(){}}):()=>{calls.push({f,style:{...style}});},set:(_,k:string,v)=>{style[k]=v;return true;}});
 const g=globalThis as {document?:unknown},had=g.document;g.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{assert.ok(T.stationTexture('flags'));}finally{g.document=had;}
 const tones=calls.filter(c=>c.f==='fillRect'&&/^rgb\(/.test(String(c.style.fillStyle))).map(c=>/rgb\((\d+),(\d+),(\d+)\)/.exec(String(c.style.fillStyle))!.slice(1).map(Number));
 assert.ok(tones.length>10);for(const [r,gg,b]of tones as number[][]){assert.ok(gg>=FL.base-3,"pale");assert.ok(r-b===FL.red-FL.blue,"the warm skew");}
});
