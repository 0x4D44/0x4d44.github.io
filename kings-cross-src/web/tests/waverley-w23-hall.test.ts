// Wave 23, the booking hall (station baselines d752f33c s1/s2 S5; w22 hall p3 cmp score section 4; R-wv1-c, R-wv1-c2): long painted
// streamers with bows and tails to the plinth on a carrier behind the figures; the putti's heads and torsos shaded round; the dome's
// inner half a fan of bright petals and the eye smaller and brighter.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFriezeParts,bookingHallStreamers,bookingHallSwag,FRIEZE_PUTTI,friezePuttoAt,w23CarrierV,WAVERLEY_HALL,
 WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W23_DOME,WAVERLEY_W23_FRIEZE,WAVERLEY_W23_STREAMERS} from '../src/waverley-booking-hall.ts';

type Call={f:string;a:unknown[];style:Record<string,unknown>};
/** Draws a canvas texture against a recording 2D context (no canvas in Node). */
async function record(draw:()=>unknown):Promise<{calls:Call[];canvas:{width:number;height:number}}>{
 const calls:Call[]=[],style:Record<string,unknown>={},canvas={width:0,height:0,getContext:()=>ctx};
 const ctx:unknown=new Proxy({},{get:(_,f:string)=>f==='createLinearGradient'||f==='createRadialGradient'?(...a:unknown[])=>{calls.push({f,a,style:{...style}});return {addColorStop(){}};}:(...a:unknown[])=>{calls.push({f,a,style:{...style}});},set:(_,k:string,v)=>{style[k]=v;return true;}});
 const g=globalThis as {document?:unknown};const had=g.document;g.document={createElement:()=>canvas};
 try{assert.ok(draw(),'the map is drawn');}finally{g.document=had;}
 return {calls,canvas};
}

// First: a station build caches the maps as null (no document in Node), so they are drawn before anything else here.
test('W23 S5 1-2: the frieze map is twice as tall - the figures on its top quarter, the streamers\' carrier under it, the white below',async()=>{
 const {bookingHallFriezeTexture}=await import('../src/waverley-booking-hall.ts');
 const {calls,canvas}=await record(bookingHallFriezeTexture);
 assert.equal(canvas.height,WAVERLEY_W23_FRIEZE.mapHeight);assert.equal(canvas.width,1024);
 // The carrier's rows sit clear of the figures' (0-512) and of the white texel every other face samples (v 0.25, row 1536).
 const [p0,p1]=WAVERLEY_W23_FRIEZE.pad;assert.ok(p0>512&&p1<1536-64,`carrier rows ${p0}-${p1}`);
 // The heads and torsos shaded round: an elliptical fall (a radial gradient on the unit circle) for each of them.
 const round=calls.filter(c=>c.f==='createRadialGradient'&&c.a[5]===1&&c.a[3]===0&&c.a[4]===0).length;
 const parts=bookingHallFriezeParts().filter(p=>p.kind==='head'||p.kind==='body').length;
 assert.equal(round,parts,`${round} round fills for ${parts} heads and torsos`);
 // The painted streamers are filled on the carrier's rows.
 const fills=calls.filter(c=>c.f==='moveTo'&&(c.a[1] as number)>p0&&(c.a[1] as number)<p1).length;
 assert.ok(fills>=bookingHallStreamers().length*2,`${fills} paths on the carrier`);
});

test('W23 S5 3: the dome\'s inner half a fan of bright petals, tipped out into the lace; the eye\'s bars lighter',async()=>{
 const {bookingHallGlassTexture}=await import('../src/waverley-booking-hall.ts');
 const {calls}=await record(bookingHallGlassTexture),D=WAVERLEY_W23_DOME;
 // Each petal's tip reaches past ring 3's outer edge (y 512) into the lace, its sides curving in to it at the segment's middle.
 const tips=calls.filter(c=>c.f==='quadraticCurveTo'&&c.a[2]===256);
 assert.ok(tips.length>=2&&tips.every(c=>(c.a[3] as number)>512),'a petal tip out in the lace');
 assert.ok(D.glass==='#ffffff'&&D.bar<=12&&D.tip-D.shoulder>=120,'white glass, fine bars, a pointed tip');
 // No pale ring bar across the petals (wave 6's at y 384 and 128).
 assert.ok(!calls.some(c=>c.f==='lineTo'&&c.style.strokeStyle===WAVERLEY_HALL_GLASS.laceEye&&c.a[0]===512&&(c.a[1]===384||c.a[1]===128)),'no ring bar across the fan');
 // The eye's ten radial bars 16 px or less (were 24), so its disc reads brighter.
 const bars=calls.filter(c=>c.f==='lineTo'&&c.style.strokeStyle===WAVERLEY_HALL_GLASS.eyeBar&&Math.hypot((c.a[0] as number)-1792,(c.a[1] as number)-512)>200);
 assert.equal(bars.length,10);assert.ok(bars.every(c=>(c.style.lineWidth as number)<=16),'fine eye bars');
 assert.ok(WAVERLEY_HALL.cupolaRadius<=.56,`the eye ${WAVERLEY_HALL.cupolaRadius} m in radius`);
});

test('W23 S5 2: the carrier is a skin just in front of the ground, behind the figures, mapped to its own rows, its paint under the globe test',()=>{
 const H=WAVERLEY_HALL,K=WAVERLEY_W23_FRIEZE,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),col=new THREE.Color(K.carrier);
 const same=(v:number)=>[col.r,col.g,col.b].every((c,i)=>Math.abs(interior.colors[v*3+i]!-c)<1e-6);
 const vs=Array.from({length:interior.count},(_,v)=>v).filter(same);
 assert.equal(vs.length,H.ringSegments*4,'one carrier quad to each ground quad');
 const [v0,v1]=[w23CarrierV(.3),w23CarrierV(1.15)];
 for(const v of vs){const w=interior.uvs[2*v+1]!;assert.ok(w>=v0-1e-9&&w<=v1+1e-9&&w>.5&&w<.75,`carrier v ${w.toFixed(3)}`);}
 assert.ok(K.inset>0&&K.inset<.03,'in front of the ground, behind the figures\' shade copies (0.03 m in)');
 // The carrier's colour covers the ground and the gilt in every channel (the map only darkens), and its red stays under the night's
 // globe test (0.75 linear).
 const [g,gi]=[WAVERLEY_HALL_PAINT.drumFrieze,WAVERLEY_HALL_PAINT.gilt].map(h=>new THREE.Color(h));
 for(const k of ['r','g','b'] as const)assert.ok(col[k]>=Math.max(g[k],gi[k])-1e-9,`carrier ${k}`);
 assert.ok(col.r<.75,`carrier red ${col.r.toFixed(3)}`);
});

test('W23 S5 2: long streamers - a bow of two loops 4 px or more on each, tails well over the swag, and a tail from each swag hand to the plinth',()=>{
 const st=bookingHallStreamers(),pts=st.flatMap(p=>p.pts),panelPx=65;// a front panel is about 65 px across at the hall camera
 // Two ribbons, never one bow: every part on one side of the middle, 0.03 or more from it.
 assert.ok(pts.every(([f])=>Math.abs(f-.5)>=.03),'clear of the middle');
 assert.ok(st.every(p=>p.pts.every(([f])=>f<.5)||p.pts.every(([f])=>f>.5)),'no part crosses the middle');
 // Under the dentils (o 1.08).
 assert.ok(pts.every(([,o])=>o<1.07),'under the dentils');
 for(const side of [-1,1]){const mine=st.filter(p=>p.pts.every(([f])=>side<0?f<.5:f>.5));
  // The bow: two teardrop loops, each 0.065 or more long (4 px at a front panel) and 0.03 or more wide (2 px).
  const loops=mine.filter(p=>p.pts.length===10);assert.equal(loops.length,2,'two loops to a bow');
  for(const l of loops){const fs=l.pts.map(([f])=>f),os=l.pts.map(([,o])=>o),len=Math.hypot(Math.max(...fs)-Math.min(...fs),Math.max(...os)-Math.min(...os));
   assert.ok(len*panelPx>=4,`a loop ${(len*panelPx).toFixed(1)} px`);}
  // The bow's tails end in open ground, 0.1 or more over the swag's top edge beneath them.
  const [bf]=WAVERLEY_W23_STREAMERS.bow,bowF=side<0?bf:1-bf,upper=mine.filter(p=>p.pts.length===4&&p.pts.every(([f,o])=>o>.7&&Math.abs(f-bowF)<.08));
  const low=upper.flatMap(p=>p.pts).reduce((a,b)=>b[1]<a[1]?b:a),[f0,f1]=[bookingHallSwag(0)[0],bookingHallSwag(1)[0]],[,so,sh]=bookingHallSwag((low[0]-f0)/(f1-f0));
  assert.ok(low[1]>so+.8*sh+.1,`a bow's tail ends at o ${low[1].toFixed(2)}, clear of the swag`);
  assert.ok(upper.flatMap(p=>p.pts).some(([,o])=>o<=.85),'the tails fall 0.1 or more under the bow');
  // The plinth tail: from the putto's swag hand down to the plinth (o 0.34 or lower), out in the open between the inner leg and the swag's end.
  const c=side<0?FRIEZE_PUTTI[0]:FRIEZE_PUTTI[1],hand=bookingHallSwag(side<0?0:1),tail=mine.filter(p=>p.pts.length===4&&p.pts.every(([,o])=>o<.72)&&p.pts.some(([,o])=>o<.45));
  assert.ok(tail.length>0,'a tail to the plinth');const tp=tail.flatMap(p=>p.pts);
  assert.ok(Math.min(...tp.map(([,o])=>o))<=.34,'it reaches the plinth');
  const leg=friezePuttoAt(c,-.07,0)[0];// the weight leg's inner edge, about
  assert.ok(tp.filter(([,o])=>o<.45).every(([f])=>side<0?f>leg:f<leg),'clear of the inner leg at the foot');
  assert.ok(Math.abs(Math.max(...tp.map(([,o])=>o))-hand[1])<.04,'from the swag hand\'s height');}
});
