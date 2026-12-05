// Wave 26, the booking hall and the footbridge lift glass (station baselines f3184577 s1/s2: S5 1-2, S6 night defect; R-wv1-c, R-wv1-c2):
// chubbier putti with even streamers and paler round modelling; the dome's lace carried evenly to the crown under a veiled fan, the glass
// shaded by height, the eye a stepped lantern; and the lift cases' glass dark above the lit cab after dark.
import test from 'node:test';
import assert from 'node:assert/strict';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,bookingHallFriezeParts,bookingHallDomeY,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_W23_ROUND,
 WAVERLEY_W26_DOME,WAVERLEY_W26_LANTERN,WAVERLEY_W26_PUTTI,WAVERLEY_W27_PUTTI} from '../src/waverley-booking-hall.ts';
import {caseGlassMaterial,WAVERLEY_CASE_INTERIOR,WAVERLEY_W26_CASE_NIGHT} from '../src/waverley-footbridges.ts';

type Call={f:string;a:unknown[];style:Record<string,unknown>};
/** Draws a canvas texture against a recording 2D context (no canvas in Node). */
async function record(draw:()=>unknown):Promise<Call[]>{
 const calls:Call[]=[],style:Record<string,unknown>={},canvas={width:0,height:0,getContext:()=>ctx};
 const ctx:unknown=new Proxy({},{get:(_,f:string)=>f==='createLinearGradient'||f==='createRadialGradient'?(...a:unknown[])=>{calls.push({f,a,style:{...style}});return {addColorStop(...s:unknown[]){calls.push({f:'stop',a:s,style:{...style}});}};}:(...a:unknown[])=>{calls.push({f,a,style:{...style}});},set:(_,k:string,v)=>{style[k]=v;return true;}});
 const g=globalThis as {document?:unknown};const had=g.document;g.document={createElement:()=>canvas};
 try{assert.ok(draw(),'the map is drawn');}finally{g.document=had;}
 return calls;
}
const lum=(css:string)=>{const n=parseInt(css.slice(1),16);return .2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);};

test('W26 S5 2: the dome\'s lace runs evenly to the crown under a veiled fan, its glass shaded from a deeper rim to the white eye',async()=>{
 const {bookingHallGlassTexture}=await import('../src/waverley-booking-hall.ts');
 const calls=await record(bookingHallGlassTexture),D=WAVERLEY_W26_DOME;
 // One lace motif a segment in each of the four rings (its frame a strokeRect 512 x 256 in the dome strip), rings 3 and 4 included.
 const motifs=calls.filter(c=>c.f==='strokeRect'&&c.style.strokeStyle===WAVERLEY_HALL_GLASS.lace);
 assert.equal(motifs.length,4,`${motifs.length} lace motifs up the strip (wave 23: two, the inner half a plain fan)`);
 // The petals' white only veils the lace: filled at an alpha well under 1.
 const petal=calls.find(c=>c.f==='fill'&&typeof c.style.globalAlpha==='number'&&c.style.globalAlpha<1);
 assert.ok(petal&&D.veil<=.5,'the fan laid over the lace at a veil, not opaque');
 // Pass 2 (w26 hall p1 cmp score, R-wv1-c's zones): a brighter band across the middle of the radius, the lace clear at the crown and the rim.
 const peak=Math.max(...D.band.map(([,a])=>a)),at=D.band.find(([,a])=>a===peak)![0];
 assert.ok(peak>D.veil&&D.band[0]![1]===0&&D.band[D.band.length-1]![1]===0&&at>128&&at<512,'the veil strongest mid-radius, nothing extra at crown or rim');
 // Re-pinned wave 27 (was veil + peak <= 0.8): the 1abe832f baselines and the w26 hall p2 cmp score ask the middle ring near blown out,
 // "the lace there thinner or absent"; the white now covers at most 92% of what lies under it, so a trace of lace still shows.
 assert.ok(1-(1-D.veil)*(1-peak)<=.92,'a trace of the lace still shows through the band');
 // Shaded by height: the rim at least 25 under the old rim and 60 under the eye.
 assert.ok(lum(D.rim)<=lum(WAVERLEY_HALL_GLASS.domeRim)-25&&lum(D.rim)<=lum(WAVERLEY_HALL_GLASS.domeEye)-60,`rim ${D.rim}`);
 assert.ok(calls.some(c=>c.f==='stop'&&c.a[1]===D.rim)&&calls.some(c=>c.f==='stop'&&c.a[1]===D.mid),'the strip runs rim, mid, eye');
});

test('W26 S5 2: the eye is a stepped lantern - a lower drum, a ledge stepping in, an upper drum to the old top',()=>{
 const H=WAVERLEY_HALL,L=WAVERLEY_W26_LANTERN,{eye}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),[cx,cz]=bookingHallFrame().centre,yc=bookingHallDomeY(H.cupolaRadius);
 let upper=0,ledge=0,top=-Infinity;
 for(let v=0;v<eye.count;v++){const r=Math.hypot(eye.positions[v*3]!-cx,eye.positions[v*3+2]!-cz),y=eye.positions[v*3+1]!,ny=eye.normals[v*3+1]!;top=Math.max(top,y);
  if(Math.abs(r-L.upperRadius)<1e-6&&Math.abs(ny)<.5)upper++;
  if(ny<-.99&&Math.abs(y-(yc+H.cupolaHeight*L.lower))<1e-6&&r>L.upperRadius-1e-6)ledge++;}
 assert.ok(upper>=H.segments*4,`${upper} upper-drum vertices`);assert.ok(ledge>=H.segments*4,`${ledge} ledge vertices`);
 assert.ok(L.upperRadius<=H.cupolaRadius-.1&&L.lower>=.4&&L.lower<=.7,'a clear step, both tiers upright');
 assert.ok(Math.abs(top-(yc+H.cupolaHeight))<1e-6,'the top where the eye\'s was');
});

test('W26 S5 1: the shaded copies\' tone laid down before any part\'s modelling, so no part is darkened by its own copy',async()=>{
 const {bookingHallFriezeTexture}=await import('../src/waverley-booking-hall.ts');
 const calls=await record(bookingHallFriezeTexture);
 // The recorder keeps the last style set (restore is only recorded), so the shade pass is the run of fills from the first multiply fill
 // to the next restore: one fill a relief part, and no part modelled (no gradient made) inside it.
 const a=calls.findIndex(c=>c.f==='fill'&&c.style.globalCompositeOperation==='multiply'),b=calls.findIndex((c,i)=>i>a&&c.f==='restore');
 const run=calls.slice(a,b);
 // Re-pinned wave 27 (was every relief part): the streamers have no darker copy now (WAVERLEY_W27_PUTTI.copyless; the w26 hall p2 cmp
 // score's "offset dark shadow copies"), so one fill a relief part but those.
 assert.ok(a>=0&&run.filter(c=>c.f==='fill').length>=bookingHallFriezeParts().filter(p=>p.layer==='relief'&&!WAVERLEY_W27_PUTTI.copyless.includes(p.kind)).length,`${run.filter(c=>c.f==='fill').length} shade fills in one pass`);
 assert.ok(!run.some(c=>c.f==='createRadialGradient'||c.f==='createLinearGradient'),'no part modelled inside the shade pass');
 assert.ok(!calls.slice(0,a).some(c=>c.f==='createRadialGradient'),'no part modelled before it');
});

test('W26 S5 1: chubbier limbs, even streamers, the heads and torsos pale to their shaded edge',()=>{
 assert.ok(WAVERLEY_W26_PUTTI.limb>=1.2&&WAVERLEY_W26_PUTTI.raised>1,'limbs a fifth thicker or more');
 // The built streamers one even width (wave 23's alternated 0.04 and 0.022 wide, a saw-tooth).
 const ribs=bookingHallFriezeParts().filter(p=>p.kind==='ribbon'&&p.pts.length===4&&p.pts.every(([,o])=>o>.85));
 const w=ribs.map(p=>Math.hypot(p.pts[0]![0]-p.pts[3]![0],p.pts[0]![1]-p.pts[3]![1]));
 assert.ok(w.length>10&&Math.max(...w)-Math.min(...w)<.004,`streamer widths ${Math.min(...w).toFixed(3)}-${Math.max(...w).toFixed(3)}`);
 assert.ok(WAVERLEY_W23_ROUND.mid>=.5&&WAVERLEY_W23_ROUND.turn>=.8,'the lit middle out to half the radius, the turn late');
});

test('W26 S6 night: the lift glass dark above the lit cab after dark - no warm fade up the shaft; by day its paint',()=>{
 assert.ok(WAVERLEY_CASE_INTERIOR.shaftGlow<=.03,'the shaft glow cut to a trace');
 // Pass 2 (w26 hall p1 cmp score: at 0.18 the upper glass was a near-black slab with its bars lost): dimmed and greyed, not blacked out.
 assert.ok(WAVERLEY_W26_CASE_NIGHT.glass>=.6&&WAVERLEY_W26_CASE_NIGHT.glass<1&&WAVERLEY_W26_CASE_NIGHT.grey>0&&WAVERLEY_W26_CASE_NIGHT.grey<1,'a dim neutral blue-grey');
 const m=caseGlassMaterial();
 try{const sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>\n#include <uv_vertex>'};
  m.onBeforeCompile(sh as never,undefined as never);
  // Inside the night gate, before the lights read diffuseColor; at uWinNight 0 the factor is 1.
  assert.match(sh.fragmentShader,/if \( uWinNight > 0\.003 \) \{[\s\S]*diffuseColor\.rgb = mix\( diffuseColor\.rgb, vec3\( dot\([^;]*0\.400 \* uWinNight \);\n  diffuseColor\.rgb \*= mix\( 1\.0, 0\.800, uWinNight \);[\s\S]*\n\}/);
 }finally{m.dispose();}
});
