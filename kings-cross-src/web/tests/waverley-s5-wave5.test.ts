// Wave 5, S5 (w4 hall score, "What blocks 9"): a small bright eye, a dome brightening from rim to eye, amber laylights, and the roof
// lantern brought down to the slate ridges so it no longer stands proud of the block from North Bridge.
import test from 'node:test';
import assert from 'node:assert/strict';
import {WAVERLEY_BLOCK,WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_GLASS} from '../src/waverley-booking-hall.ts';

const lum=(css:string):number=>{const n=parseInt(css.slice(1),16);return .2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);};

test('S5 wave 5: the eye is small (about a fifth of the dome across, R-wv1-c) and short, not a tall drum',()=>{
 const H=WAVERLEY_HALL;
 assert.ok(2*(H.cupolaRadius+H.eyeRing)<=.2*2*H.drumRadius,`eye ${(2*(H.cupolaRadius+H.eyeRing)).toFixed(2)} m across a ${2*H.drumRadius} m dome`);
 assert.ok(H.cupolaHeight<=.7,`eye lantern ${H.cupolaHeight} m high`);
});

test('S5 wave 5: the roof lantern\'s top stands about level with the block\'s slate ridges',()=>{
 const {lantern}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),top=Math.max(...lantern.positions.filter((_,i)=>i%3===1));
 assert.ok(top<=WAVERLEY_BLOCK_HEIGHT+WAVERLEY_BLOCK.roofRise+.25,`lantern top ${(top-WAVERLEY_BLOCK_HEIGHT).toFixed(2)} m over the eaves, ridges ${WAVERLEY_BLOCK.roofRise} m`);
});

test('S5 wave 5: the dome glass maps rim to eye up the atlas strip, and the strip brightens towards the eye',()=>{
 const {glass}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),H=WAVERLEY_HALL,[cx,cz]=bookingHallFrame().centre;
 // Dome glass (the first atlas cell, u < 0.25, under the eye): v rises as the radius falls.
 const pts:[number,number][]=[];
 for(let v=0;v<glass.count;v++){const x=glass.positions[v*3]!,z=glass.positions[v*3+2]!,u=glass.uvs[v*2]!,t=glass.uvs[v*2+1]!,r=Math.hypot(x-cx,z-cz);
  if(u<=.25&&r<H.drumRadius&&r>H.cupolaRadius-1e-6)pts.push([r,t]);}
 assert.ok(pts.length>=4*32*4,`${pts.length} dome glass vertices`);
 for(const [r,t]of pts)assert.ok(Math.abs(t-(H.drumRadius-.2-r)/(H.drumRadius-.2-H.cupolaRadius))<.12,`v ${t.toFixed(2)} at r ${r.toFixed(2)}`);
 assert.ok(lum(WAVERLEY_HALL_GLASS.domeEye)>lum(WAVERLEY_HALL_GLASS.domeRim)+40,'the dome brightens towards the eye');
 assert.ok(lum(WAVERLEY_HALL_GLASS.eye[0])>=lum(WAVERLEY_HALL_GLASS.domeEye),'the eye is the brightest glass');
 assert.ok(lum(WAVERLEY_HALL_GLASS.window[0])<lum(WAVERLEY_HALL_GLASS.domeRim),'the windows are held under the dome');
});

// Re-pinned in wave 9 (was "amber, not cream": blue < 0.65 red): the station baseline 06b3b692 scored the amber laylights as wrong,
// "wv1-c shows pale cream-green glass behind dark scrolled ironwork" (S5 item 2). Same form, the opposite hue: green leads red, blue
// trails green, and the glass is pale.
// Re-pinned in wave 11 (was "cream-green": green >= red, blue < green, blue >= 0.65 red): the station baseline 50760dd3 scored the
// cream-green as near-white against R-wv1-c's "warm amber glass" (S5 item 3; c's glass measures about 249,244,203 and 185,175,135). Same
// form and the same paleness bound; the hue warm (red leads green, green leads blue), with blue held at 0.6 of red or more so it is not
// wave 5's saturated amber again (#b9893f, 0.34).
// Re-pinned in wave 12 (station baseline 90b121cd, S5 item 1: the laylights read cream where R-wv1-c shows saturated amber-yellow, "lower the blue by about 20 and lift the saturation"):
// blue held at 0.55 of red or more (was 0.6), still clear of wave 5's 0.34; the same form otherwise.
test('S5 wave 11: the laylights are pale warm amber, neither cream-green nor saturated',()=>{
 for(const css of WAVERLEY_HALL_GLASS.laylight){const n=parseInt(css.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;
  assert.ok(r>g&&b<g&&b>=.55*r,`${css} is pale amber (red ${r}, green ${g}, blue ${b})`);assert.ok(lum(css)>=150,`${css} is pale`);}
});

test('S5 wave 5: the Giant Order pilasters are fluted, with a gilt necking (HES LB30270)',async()=>{
 const {rgb}=await import('../src/materials.ts'),{WAVERLEY_HALL_PAINT}=await import('../src/waverley-booking-hall.ts');
 const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),flute=rgb((WAVERLEY_HALL_PAINT as Record<string,number>).flute??-1);
 let n=0;for(let v=0;v<interior.count;v+=4)if(interior.colors.slice(v*3,v*3+3).every((c,i)=>Math.abs(c-flute[i]!)<1e-6))n++;
 // Four walls of four pilasters each, four flutes to a pilaster.
 assert.ok(n>=4*4*WAVERLEY_HALL.flutes,`${n} flutes`);
});

test('S5 wave 5 pass 2: the eye\'s top maps the atlas\'s painted oculus by angle, its sides a plain strip, and no upright mullions',async()=>{
 const {rgb}=await import('../src/materials.ts'),{WAVERLEY_HALL_PAINT}=await import('../src/waverley-booking-hall.ts');
 // Re-pinned in wave 6 pass 2 (was: the eye read from the glass batch): the eye's glass is its own batch, drawn at a raised daylight
 // gain so it is the hall's brightest glass (w6 hall p1 score); the same mapping is asked of it there.
 const {eye:glass,interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),H=WAVERLEY_HALL,[cx,cz]=bookingHallFrame().centre;
 let rims=0;
 for(let v=0;v<glass.count;v++){const u=glass.uvs[v*2]!,t=glass.uvs[v*2+1]!,r=Math.hypot(glass.positions[v*3]!-cx,glass.positions[v*3+2]!-cz);
  // The eye's glass only: the windows' cell ends at u 0.75 too.
  if(u<.75-1e-9||r>H.cupolaRadius+1e-6)continue;
  if(glass.normals[v*3+1]!<-.99){if(r>H.cupolaRadius-1e-6){rims++;assert.ok(Math.abs(Math.hypot((u-.875)/.125,(t-.5)/.25)-1)<1e-6,`rim uv ${u.toFixed(3)},${t.toFixed(3)} on the oculus circle`);}}
  else assert.ok(t<=.1+1e-9,'the eye\'s upright glass maps the plain strip under the oculus');
 }
 assert.ok(rims>=2*32,`${rims} rim vertices`);
 // Pass 1's upright mullions: rib-coloured faces standing inside the eye.
 const rib=rgb(WAVERLEY_HALL_PAINT.rib);let upright=0;
 for(let v=0;v<interior.count;v++){const r=Math.hypot(interior.positions[v*3]!-cx,interior.positions[v*3+2]!-cz);
  if(r<H.cupolaRadius&&Math.abs(interior.normals[v*3+1]!)<.5&&interior.colors.slice(v*3,v*3+3).every((c,i)=>Math.abs(c-rib[i]!)<1e-6))upright++;}
 assert.equal(upright,0,'no upright mullions inside the eye');
});

test('S5 wave 5 pass 2: the ground floor\'s rustication channels are tall and dark enough to read from the platforms',async()=>{
 const {WAVERLEY_BLOCK_PAINT}=await import('../src/waverley-station-block.ts');
 const L=(n:number)=>.2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);
 assert.ok(WAVERLEY_BLOCK.rustHeight>=.14,`channels ${WAVERLEY_BLOCK.rustHeight} m`);
 assert.ok(L(WAVERLEY_BLOCK_PAINT.wall)-L(WAVERLEY_BLOCK_PAINT.channel)>=70,'channels well under the wall\'s tone');
});

test('S5 wave 5 pass 3: the atlas leads the eye\'s drum in lozenges and puts a leaf of two arcs in every laylight corner',async()=>{
 // A recording stand-in for the browser's canvas: every call is logged, nothing is drawn.
 const calls:{f:string;a:unknown[]}[]=[];
 const ctx=new Proxy({},{get:(_,f:string)=>f==='createLinearGradient'||f==='createRadialGradient'?()=>({addColorStop(){}}):(...a:unknown[])=>{calls.push({f,a});},set:()=>true});
 const g=globalThis as {document?:unknown};const had=g.document;
 g.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {bookingHallGlassTexture}=await import('../src/waverley-booking-hall.ts');assert.ok(bookingHallGlassTexture(),'the atlas is drawn');}
 finally{g.document=had;}
 // The drum strip (u 0.75-1, v 0.02-0.1: canvas x 1536-2048, y 922-1004): diagonal bars running across a whole segment.
 const lines=calls.filter((c,i)=>c.f==='lineTo'&&calls[i-1]?.f==='moveTo').map((c,i,all)=>[calls[calls.indexOf(c)-1]!.a,c.a] as number[][]);
 const drum=lines.filter(([[x0,y0],[x1,y1]])=>Math.min(x0!,x1!)===1536&&Math.max(x0!,x1!)===2048&&y0!==y1&&Math.max(y0!,y1!)>922&&Math.min(y0!,y1!)<1004);
 // Re-pinned in pass 3 (was >= 8): the lozenge pitch went from 17.5 px to 41 px so the bars draw at 2-3 px instead of aliasing (hallp3b
 // score), so the strip holds about two rows of bars, not four; at least two crossing pairs still lead it.
 assert.ok(drum.length>=4,`${drum.length} lozenge bars on the drum`);
 // The laylight's corner leaves: 36 bays x 4 corners x 2 arcs, each arc a circle's short span (under half a turn).
 const m=512/6,h=m/2,e0=.438,e1=.79,sag=.13,c=(e1-e0)*Math.SQRT2,R=(c*c/4+sag*sag)/(2*sag)*h;
 const leaves=calls.filter(k=>k.f==='arc'&&Math.abs((k.a[2] as number)-R)<1e-6&&Math.abs((k.a[4] as number)-(k.a[3] as number))<Math.PI);
 assert.ok(leaves.length>=36*4*2,`${leaves.length} leaf arcs`);
});
