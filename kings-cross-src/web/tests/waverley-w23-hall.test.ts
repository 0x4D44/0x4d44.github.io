// Wave 23, the booking hall (station baselines d752f33c s1/s2 S5; w22 hall p3 cmp score section 4; R-wv1-c, R-wv1-c2): long painted
// streamers with bows and tails to the plinth on a carrier behind the figures; the putti's heads and torsos shaded round; the dome's
// inner half a fan of bright petals and the eye smaller and brighter.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFriezeParts,bookingHallStreamers,bookingHallSwag,FRIEZE_PUTTI,friezePuttoAt,w23CarrierV,WAVERLEY_HALL,
 WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W23_DOME,WAVERLEY_W23_FRIEZE,WAVERLEY_W23_ROUND,WAVERLEY_W23_STREAMERS} from '../src/waverley-booking-hall.ts';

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

// Pass 2 (w23 hall p1 cmp score): smooth bands with no corners, round bows about a putto's head across.
test('W23 S5 2: smooth streamers under the built ones, a round two-loop bow on each, the two apart across the middle, tails over the swag',()=>{
 const st=bookingHallStreamers(),S=WAVERLEY_W23_STREAMERS,panelPx=65;// a front panel is about 65 px across at the hall camera
 // Two ribbons, never one bow: every part on one side of the middle, the two sides 0.03 or more (about 2 px) apart.
 assert.ok(st.every(p=>p.pts.every(([f])=>f<.5)||p.pts.every(([f])=>f>.5)),'no part crosses the middle');
 const L=st.filter(p=>p.pts.every(([f])=>f<.5)).flatMap(p=>p.pts.map(([f])=>f)),R=st.filter(p=>p.pts.every(([f])=>f>.5)).flatMap(p=>p.pts.map(([f])=>f));
 assert.ok(Math.min(...R)-Math.max(...L)>=.03,`the two ribbons ${(Math.min(...R)-Math.max(...L)).toFixed(3)} apart`);
 // Under the bed moulding (the carrier's top, o about 1.07).
 assert.ok(st.every(p=>p.pts.every(([,o])=>o<1.06)),'under the bed moulding');
 // No corners: along each run the band turns by under 30 degrees from one quad to the next.
 const quads=st.filter(p=>p.pts.length===4),dir=(p:{pts:[number,number][]})=>Math.atan2(p.pts[1]![1]-p.pts[0]![1],p.pts[1]![0]-p.pts[0]![0]);
 for(let i=1;i<quads.length;i++){const q0=quads[i-1]!,q1=quads[i]!;if(Math.hypot(q1.pts[0]![0]-q0.pts[1]![0],q1.pts[0]![1]-q0.pts[1]![1])>1e-6)continue;// a new run
  let d=Math.abs(dir(q1)-dir(q0));if(d>Math.PI)d=2*Math.PI-d;assert.ok(d<Math.PI/6,`a corner of ${(d*180/Math.PI).toFixed(0)} degrees`);}
 // Each bow: two round loops (12-sided), each 3 px or more across and up, the bow about a putto's head across (5-8 px).
 const loops=st.filter(p=>p.pts.length===12);assert.equal(loops.length,2*S.bows.length,'two loops to a bow');
 for(const l of loops){const fs=l.pts.map(([f])=>f),os=l.pts.map(([,o])=>o);
  assert.ok((Math.max(...fs)-Math.min(...fs))*panelPx>=3&&(Math.max(...os)-Math.min(...os))*panelPx>=3,'a round loop 3 px or more');}
 for(const [kf]of S.bows){const fs=loops.filter(l=>Math.abs(l.pts[0]![0]-kf)<.06).flatMap(l=>l.pts.map(([f])=>f)),w=(Math.max(...fs)-Math.min(...fs))*panelPx;
  assert.ok(w>=5&&w<=8,`a bow ${w.toFixed(1)} px across`);}
 // The left streamer's tail falls to o 0.85 or lower and ends 0.1 or more over the swag's top edge beneath it.
 const low=st.filter(p=>p.pts.length===4&&p.pts.every(([f])=>f<.5)).flatMap(p=>p.pts).reduce((a,b)=>b[1]<a[1]?b:a);
 const [f0,f1]=[bookingHallSwag(0)[0],bookingHallSwag(1)[0]],[,so,sh]=bookingHallSwag((low[0]-f0)/(f1-f0));
 assert.ok(low[1]<=.85&&low[1]>so+.8*sh+.1,`the tail ends at o ${low[1].toFixed(2)}`);
});

// Pass 2 (w23 hall p1 cmp score: "pale blue shows through the dentil course all round the frieze ... the dark backing behind the dentils
// is gone"): the carrier stops under the dark fascia behind the dentils (0.1 m under the frieze's top), inside the bed moulding.
test('W23 S5 pass 2: the carrier stops under the dentils\' dark fascia, which shows between them as before',()=>{
 const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),col=new THREE.Color(WAVERLEY_W23_FRIEZE.carrier),gr=new THREE.Color(WAVERLEY_HALL_PAINT.drumFrieze);
 const ys=(c:THREE.Color)=>Array.from({length:interior.count},(_,v)=>v).filter(v=>[c.r,c.g,c.b].every((x,i)=>Math.abs(interior.colors[v*3+i]!-x)<1e-6)).map(v=>interior.positions[v*3+1]!);
 const top=Math.max(...ys(gr));assert.ok(Math.max(...ys(col))<=top-.1-1e-9,`the carrier ${(top-Math.max(...ys(col))).toFixed(3)} m under the frieze's top`);
});

// Pass 2 (w23 hall p1 cmp score: "heads clearly larger ... torsos and limbs with a visible light-to-dark shade").
test('W23 S5 pass 2: larger heads, and a deep shaded edge on the heads, torsos and limbs',()=>{
 const parts=bookingHallFriezeParts(),head=parts.find(p=>p.kind==='head')!,os=head.pts.map(([,o])=>o);
 assert.ok(Math.max(...os)-Math.min(...os)>=.195,`a head ${(Math.max(...os)-Math.min(...os)).toFixed(3)} tall (wave 22: 0.17)`);
 const lum=(css:string)=>{const n=parseInt(css.slice(1),16);return .2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);};
 assert.ok(lum(WAVERLEY_W23_ROUND.rim)<.8*lum('#b8ac9a'),'a deeper edge than wave 8\'s rim');
 assert.ok(WAVERLEY_W23_ROUND.limbs.includes('arm')&&WAVERLEY_W23_ROUND.limbs.includes('leg'),'the limbs shaded as the head and torso');
});
