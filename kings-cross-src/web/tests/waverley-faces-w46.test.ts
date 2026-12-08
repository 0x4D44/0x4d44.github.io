// Wave 46, platform faces (S3; station baseline 39c3e14a s1: "the platform faces are smooth and dark, with no visible coursing"): the
// coursing map's blocks distinct by tone and joint, lit along their tops, and the soot, dust and lip shadow thinner (web/src/waverley-faces-w46.ts).
import assert from 'node:assert/strict';
import test from 'node:test';
import {WAVERLEY_W46_FACE,WAVERLEY_W46_PIPE} from '../src/waverley-faces-w46.ts';
import {WAVERLEY_STATION_TEXTURES} from '../src/waverley-station-textures.ts';

type Rect={style:string;a:[number,number,number,number]};
/** The coursing map's paint calls, from a fresh copy of the module with a recording canvas (once: the module caches its map). */
let painted:Promise<{rects:Rect[];stops:[number,string][]}>|undefined;
const paint=()=>painted??=paintOnce();
async function paintOnce():Promise<{rects:Rect[];stops:[number,string][]}>{
 const rects:Rect[]=[],stops:[number,string][]=[];let style='';
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?()=>({addColorStop:(o:number,c:string)=>stops.push([o,c])}):(...a:number[])=>{if(k==='fillRect')rects.push({style,a:[a[0]??0,a[1]??0,a[2]??0,a[3]??0]});},
  set:(_,k:string,v)=>{if(k==='fillStyle')style=String(v);return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w46') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 return {rects,stops};
}
const lum=(css:string)=>{const [r,g,b]=css.match(/\d+/g)!.map(Number);return .2126*r!+.7152*g!+.0722*b!;};
const alpha=(css:string)=>Number(css.match(/,\s*([\d.]+)\)$/)![1]);

test('W46 S3: the face\'s blocks read apart: a wide tone spread, paler on the whole, and joints wide enough to hold at native size',async()=>{
 const {rects}=await paint(),T=WAVERLEY_STATION_TEXTURES.coursing,px=T.px[0]/T.tile[0];
 const blocks=rects.filter(r=>/^rgb\(/.test(r.style));
 assert.ok(blocks.length>=3*14.4/1.5,`${blocks.length} blocks in three courses`);
 const L=blocks.map(b=>lum(b.style)),mean=L.reduce((s,v)=>s+v,0)/L.length;
 assert.ok(Math.max(...L)-Math.min(...L)>=40,`block tones span ${(Math.max(...L)-Math.min(...L)).toFixed(0)} levels (wave 6's 100-126 spanned 26)`);
 assert.ok(mean>=125,`the blocks' mean ${mean.toFixed(0)} (wave 6's about 106)`);
 // the vertical joints: the gap between two blocks of a course
 const rows=new Map<number,Rect[]>();for(const b of blocks){const k=Math.round(b.a[1]);rows.set(k,[...(rows.get(k)??[]),b]);}
 assert.equal(rows.size,3,'three courses');
 for(const row of rows.values())for(let i=1;i<row.length;i++){const [x]=row[i]!.a,[x0,,w0]=row[i-1]!.a,gap=x-(x0+w0);
  assert.ok(gap>=.04*px-1e-6,`a perpend ${(gap/px*100).toFixed(1)} cm (wave 6's 2 px, 1.9 cm, blurred out)`);}
});

test('W46 S3: each block lit along its top and shaded along its foot (canvas rows run up the wall)',async()=>{
 const {rects}=await paint(),F=WAVERLEY_W46_FACE;
 const blocks=rects.filter(r=>/^rgb\(/.test(r.style)),lit=rects.filter(r=>r.style===`rgba(255,246,228,${F.arris})`),shade=rects.filter(r=>r.style===`rgba(30,26,22,${F.under[0]})`);
 assert.ok(blocks.length>=3*14.4/1.5,`${blocks.length} blocks`);assert.equal(lit.length,blocks.length,'a lit arris a block');assert.equal(shade.length,blocks.length,'a shaded foot a block');
 blocks.forEach((b,i)=>{const [,y,,hgt]=b.a,[,ly,,lh]=lit[i]!.a,[,sy,,sh]=shade[i]!.a;
  assert.ok(ly>=y+hgt/2&&ly+lh<=y+hgt+1e-6,'the lit edge in the block\'s upper half');
  assert.ok(sy===y&&sh<hgt/2,'the shade along its foot');});
});

test('W46 S3: the soot, brake dust and lip shadow thinned so the face sits near R-wv1-b\'s shaded face, the lip line kept',async()=>{
 const {rects,stops}=await paint(),F=WAVERLEY_W46_FACE;
 const soot=stops.find(([o,c])=>o===0&&c.startsWith('rgba(22,20,18,'));assert.ok(soot&&alpha(soot[1])<=.55,`the foot's soot ${soot?.[1]} (was .78)`);
 const lip=stops.find(([o,c])=>o===0&&c.startsWith('rgba(30,27,25,'));assert.ok(lip&&alpha(lip[1])>=.85&&alpha(lip[1])<=.92,`the lip's solid shadow ${lip?.[1]}: dark, not black (was .95)`);
 const veil=rects.find(r=>r.style.startsWith('rgba(48,44,41,'));assert.ok(veil&&alpha(veil.style)===F.veil&&F.veil<.26,`the dust ${veil?.style} (was .26)`);
});

test('W46 S3 pass 2: the lower courses sootier and cooler than the top course (R-wv1-b\'s grey-brown foot)',async()=>{
 const {rects}=await paint(),blocks=rects.filter(r=>/^rgb\(/.test(r.style)),ys=[...new Set(blocks.map(b=>Math.round(b.a[1])))].sort((a,b)=>a-b);
 assert.equal(ys.length,3,'three courses');
 const stats=(y:number)=>{const c=blocks.filter(b=>Math.round(b.a[1])===y).map(b=>b.style.match(/\d+/g)!.map(Number));
  return {lum:c.reduce((s,[r,g,b])=>s+lum(`rgb(${r},${g},${b})`),0)/c.length,warm:c.reduce((s,[r,,b])=>s+(r!-b!)/r!,0)/c.length};};
 const low=stats(ys[0]!),top=stats(ys[2]!);// canvas rows run up the wall: the smallest y is the lowest course
 assert.ok(low.lum<=top.lum*.97,`the lowest course ${low.lum.toFixed(0)} against the top's ${top.lum.toFixed(0)}`);
 assert.ok(low.warm<=top.warm-.03,`the lowest course cooler: (r-b)/r ${low.warm.toFixed(3)} against ${top.warm.toFixed(3)}`);
});

test('W46 S3 pass 2: the mid-face pipe dull with its own shadow below, broken by dirt along it (not a bright stripe)',async()=>{
 const {rects,stops}=await paint(),P=WAVERLEY_W46_PIPE;
 const hi=Math.max(...P.tube.map(([,c])=>lum(`rgb(${parseInt(c.slice(1,3),16)},${parseInt(c.slice(3,5),16)},${parseInt(c.slice(5,7),16)})`)));
 assert.ok(hi<=.75*lum('rgb(185,177,162)'),`the highlight ${hi.toFixed(0)} (wave 35's #b9b1a2, 178)`);
 assert.ok(stops.some(([o,c])=>o===.25&&c===P.tube[1][1]),'the tube painted in these stops');
 assert.ok(stops.some(([o,c])=>o===0&&c===`rgba(16,14,12,${P.cast[0]})`)&&P.cast[0]>=.68,'a deeper shadow under it than wave 35\'s .6');
 assert.ok(rects.filter(r=>r.style.startsWith('rgba(40,30,22,')).length>=3*30,`dirt along it: ${rects.filter(r=>r.style.startsWith('rgba(40,30,22,')).length} rects`);
});
