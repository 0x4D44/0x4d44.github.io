// Wave 6, S5 (station baseline f3cf4cb2, "What blocks 9"): the dome's lace pale, not heavy black filigree; the eye's dark rim and
// rings lightened so the lantern is the brightest part; and a tall frieze on the drum (R-wv1-c, c2).
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {BOOKING_HALL_EYE_GAIN,BOOKING_HALL_EYE_RIM_UV,BOOKING_HALL_RIB_UV,bookingHallBatches,bookingHallDomeY,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';

const lum=(css:string):number=>{const n=parseInt(css.slice(1),16);return .2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);};
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);

/** Draws the atlas on a recording stand-in for the browser's canvas: every call and every property set is logged, nothing is drawn. */
async function atlasCalls():Promise<{f:string;a:unknown[];style:{strokeStyle?:unknown;fillStyle?:unknown;lineWidth?:unknown}}[]>{
 const calls:{f:string;a:unknown[];style:{strokeStyle?:unknown;fillStyle?:unknown;lineWidth?:unknown}}[]=[],style:Record<string,unknown>={};
 const ctx=new Proxy({},{get:(_,f:string)=>f==='createLinearGradient'||f==='createRadialGradient'?()=>({addColorStop(){}}):(...a:unknown[])=>{calls.push({f,a,style:{...style}});},
  set:(_,k:string,v)=>{style[k]=v;return true;}});
 const g=globalThis as {document?:unknown};const had=g.document;
 g.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {bookingHallGlassTexture}=await import('../src/waverley-booking-hall.ts');assert.ok(bookingHallGlassTexture(),'the atlas is drawn');}
 finally{g.document=had;}
 return calls;
}

test('S5 wave 6: the dome\'s ironwork is pale and fine, darkest at the rim, and the eye\'s irons and glass are its lightest',async()=>{
 const GL=WAVERLEY_HALL_GLASS;
 // Pass 2 (w6 hall p1 score): the outer lace a mid-grey that reads against the glass (pass 1's pale lace was too faint), not black.
 assert.ok(lum(GL.lace)>=75&&lum(GL.lace)<=120,`outer lace ${GL.lace} (lum ${lum(GL.lace).toFixed(0)}) is a mid-grey`);
 // Re-pinned in wave 12 (was: the ribs pale, lum over the lace's + 50, and the eye's ring 20 under the ribs): the station baseline
 // 90b121cd read the pale ribs as "thin white lines lost in the lattice" where R-wv1-c shows about 16 clear dark ribs (S5 item 2), so
 // the ribs are now darker than the lace by 30 or more (waverley-w12-hall.test.ts); the inner bars and the eye's irons stay pale, and the
 // eye's mid-tone ring sits 20 under the inner bars instead of the ribs.
 assert.ok(lum(GL.rib)<lum(GL.lace)-30&&lum(GL.eyeIron)>lum(GL.laceEye),'dark ribs; the inner bars and the eye\'s irons pale');
 assert.ok(lum(GL.eyeRim)>lum(GL.lace)+20&&lum(GL.eyeRim)<lum(GL.laceEye)-20,'a mid-tone ring round the eye');
 assert.ok(lum(GL.drum)>=lum(GL.domeEye)&&lum(GL.eye[1])>=lum(GL.domeEye),'the eye\'s glass at least as bright as the dome round it');
 // In the dome strip and the eye's cell (canvas x < 512 or >= 1536), no dark stroke and nothing wider than 10 px.
 const calls=await atlasCalls(),dome=calls.filter(c=>c.f==='stroke'&&typeof c.style.strokeStyle==='string');
 let n=0;
 for(const c of dome){const s=c.style.strokeStyle as string;// Re-pinned wave 14 block pass 2: the dim window's own sash (GL.windowSash) is window-cell paint like GL.sash, not dome ironwork.
  if(s===GL.scroll||s==='#3b3024'||s===GL.sash||s===GL.windowSash)continue;
  // The eye's bars and lattice are drawn at the eye's raised gain (BOOKING_HALL_EYE_GAIN), so they render far lighter than painted.
  if(s===GL.eyeBar||s===GL.eyeLattice)continue;n++;
  assert.ok(lum(s)>=lum(GL.lace),`stroke ${s} no darker than the lace`);assert.ok((c.style.lineWidth as number)<=12,`stroke ${c.style.lineWidth} px`);}
 assert.ok(n>=10,`${n} pale strokes`);
 // Hall5 (w6 hall p2 score: the eye a blank white lamp disc): 8-12 mid-grey radial bars cross the eye's disc, which keeps its frame ring.
 const bars=calls.filter(c=>c.f==='lineTo'&&c.style.strokeStyle===GL.eyeBar&&Math.hypot((c.a[0] as number)-1792,(c.a[1] as number)-512)>200);
 assert.ok(bars.length>=8&&bars.length<=12,`${bars.length} radial bars in the eye`);
 assert.ok(lum(GL.eyeBar)<lum(GL.lace)&&lum(GL.eyeBar)>lum('#3a3430'),'the eye\'s bars painted dark enough to read at its raised gain, not the old black iron');
 assert.ok(WAVERLEY_HALL.eyeRing>=.1,'a frame ring round the eye');
 // The ribs' swatch is painted in the rib colour, clear of the eye's disc (radius 256 px round 1792, 512).
 const sw=calls.find(c=>c.f==='fillRect'&&c.style.fillStyle===GL.rib);assert.ok(sw,'the rib swatch is painted');
 const [x,y,w,h]=sw.a as number[],u=BOOKING_HALL_RIB_UV[0]*2048,v=(1-BOOKING_HALL_RIB_UV[1])*1024;
 assert.ok(u>x!+16&&u<x!+w!-16&&v>y!+16&&v<y!+h!-16,'the rib uv sits inside the swatch');
 for(const [px,py]of [[x!,y!],[x!+w!,y!],[x!,y!+h!],[x!+w!,y!+h!]])assert.ok(Math.hypot(px!-1792,py!-512)>256&&px!>=1536,'the swatch is clear of the disc');
});

test('S5 wave 6: the dome\'s ribs and the eye\'s ring are glass faces on their swatches, the eye its own brighter glass',()=>{
 const H=WAVERLEY_HALL,{interior,glass,eye:eyeGlass}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),[cx,cz]=bookingHallFrame().centre;
 let ribs=0,eye=0;
 for(let v=0;v<glass.count;v++){const u=glass.uvs[v*2]!,t=glass.uvs[v*2+1]!,rim=u===BOOKING_HALL_EYE_RIM_UV[0]&&t===BOOKING_HALL_EYE_RIM_UV[1];
  if(!rim&&(u!==BOOKING_HALL_RIB_UV[0]||t!==BOOKING_HALL_RIB_UV[1]))continue;
  const r=Math.hypot(glass.positions[v*3]!-cx,glass.positions[v*3+2]!-cz);assert.ok(glass.normals[v*3+1]!<-.5,'ribs face down into the hall');
  if(rim){assert.ok(r<=H.cupolaRadius+H.eyeRing+1e-6,'the mid-tone ring is round the eye');eye++;}else ribs++;}
 // Pass 2 (w6 hall p1 score: the eye at 226 sat level with the dome at 225): the eye's glass is its own batch, drawn at a raised gain.
 assert.ok(eyeGlass.count>=H.segments*7,`${eyeGlass.count} eye vertices`);assert.ok(BOOKING_HALL_EYE_GAIN>=1.8,'the eye drawn brighter');
 for(let v=0;v<eyeGlass.count;v++)assert.ok(Math.hypot(eyeGlass.positions[v*3]!-cx,eyeGlass.positions[v*3+2]!-cz)<=H.cupolaRadius+1e-6,'only the eye');
 // Wave 19: the ribs counted by their own number (H.domeRibs, 16 as before); the frieze went to 12 panels.
 assert.ok(ribs>=H.domeRibs*4*2,`${ribs} rib vertices`);assert.ok(eye>=H.segments*4,`${eye} eye-ring vertices`);
 // Nothing in the old rib colour is left in the room over the drum.
 const rib=rgb(WAVERLEY_HALL_PAINT.rib);let dark=0;
 for(let v=0;v<interior.count;v++)if(interior.positions[v*3+1]!>H.height+H.drumHeight&&same(interior.colors.slice(v*3,v*3+3),rib))dark++;
 assert.equal(dark,0,'no rib faces left in the room\'s vertex colour');
});

test('S5 wave 6: the drum\'s frieze is tall (R-wv1-c2), and the eye stands where it did',()=>{
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),frieze=rgb(WAVERLEY_HALL_PAINT.drumFrieze);
 let lo=Infinity,hi=-Infinity;
 for(let v=0;v<interior.count;v++)if(same(interior.colors.slice(v*3,v*3+3),frieze)){const y=interior.positions[v*3+1]!;lo=Math.min(lo,y);hi=Math.max(hi,y);}
 assert.ok(hi-lo>=1.2,`frieze ${(hi-lo).toFixed(2)} m tall (wave 5: 0.85 m)`);
 assert.ok(hi-lo>=.7*H.drumHeight,'the frieze is most of the drum');
 // Pass 2 (w6 hall p1 score: bottle-shaped putti read as vases, the swag as one crescent): the frieze's gilt is built of separate parts,
 // each putto legs, arms, body and head (six), the garland eleven beads and four ribbon tails: at least 27 to a panel (pass 1: 16).
 const gilt=rgb(WAVERLEY_HALL_PAINT.gilt),fans=new Set<number>();
 for(let i=0;i<interior.indices.length;i+=3){const v=interior.indices[i]!;if(interior.positions[v*3+1]!>=lo-1e-6&&same(interior.colors.slice(v*3,v*3+3),gilt))fans.add(v);}
 assert.ok(fans.size>=27*H.drumPanels,`${fans.size} gilt parts on the frieze`);
 // Heads: the eight-sided parts (six triangles to a fan), about a quarter of a putto's height (R-wv1-c2), and two to a panel.
 const tris=new Map<number,number[]>();
 for(let i=0;i<interior.indices.length;i+=3){const v=interior.indices[i]!;if(fans.has(v))tris.set(v,[...(tris.get(v)??[]),...interior.indices.slice(i,i+3)]);}
 // Wave 21 (re-pin, deliberate; was every eight-sided gilt part): the w21 grape bunch is also eight-sided but hangs below the swag (o
 // about 0.35), so only eight-sided parts in the frieze's upper part (over o 0.6 of wave 5's 0.3-1.15) are counted as heads.
 const upper=lo+(.6-.3)/.85*(hi-lo);
 const heads=[...tris.values()].filter(t=>t.length===18&&Math.min(...t.map(k=>interior.positions[k*3+1]!))>upper).map(t=>{const y=t.map(k=>interior.positions[k*3+1]!);return Math.max(...y)-Math.min(...y);});
 assert.equal(heads.length,2*H.drumPanels,'two putti to a panel, each with a head');
 for(const h of heads)assert.ok(h>=.18&&h<=.3,`head ${h.toFixed(2)} m, about a quarter of a 0.9 m putto`);
 // Wave 5's eye: 1.45 m drum + 1.9 m rise over the 7.8 m ceiling.
 assert.ok(Math.abs(bookingHallDomeY(0)-(7.8+1.45+1.9))<.01,`the eye at ${bookingHallDomeY(0).toFixed(2)} m`);
});
