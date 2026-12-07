// Wave 11, the booking hall (station baseline 50760dd3, "What blocks 9", S5 items 1-4): taller putti in contrapposto with a raised arm,
// a ribbon and a hip drape, and a deeper swag (R-wv1-c2); deep dentils on a dark fascia with a modillion over each pilaster (c2); warm amber
// laylight glass (R-wv1-c); the ceiling ornament in relief and quieter.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {FRIEZE_PUTTO_SCALE,bookingHallBatches,bookingHallFrame,bookingHallFriezeParts,bookingHallSwag,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';

const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const hall=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT).interior;
const verts=(hex:number)=>{const c=rgb(hex),out:number[][]=[];for(let v=0;v<hall.count;v++)if(same(hall.colors.slice(v*3,v*3+3),c))out.push(Array.from(hall.positions.slice(v*3,v*3+3)));return out;};

test('W11 S5: each putto stands about 1.15 times wave 10\'s height, in contrapposto, an arm raised to its head, a drape at the hips (R-wv1-c2)',()=>{
 const parts=bookingHallFriezeParts(),os=(k:string,f?:(x:number)=>boolean)=>parts.filter(p=>p.kind===k).flatMap(p=>p.pts.filter(([x])=>!f||f(x)).map(([,o])=>o));
 const left=(x:number)=>x<.5,feet=Math.min(...os('leg',left)),crown=Math.max(...os('head',left),...os('curl',left));
 // Wave 10: feet 0.37 to crown 1.0 (0.63 panel units).
 // Wave 20 pass 2 (re-pin, deliberate, same form; the w20 hall p1 cmp score read the 16 panels as crowded and asked "the putti about 20-25%
 // smaller ... the swag a shallow U"): the figures FRIEZE_PUTTO_SCALE (0.76) of
 // this size, so the floor is 0.72 x that (was 0.72); the right putto keeps the hand raised to its head (c2's right figure).
 assert.ok(crown-feet>=.72*FRIEZE_PUTTO_SCALE-1e-9,`putto ${(crown-feet).toFixed(2)} panel units tall`);
 // Contrapposto: one foot flat on the plinth, the other heel lifted, so the legs' lowest points differ; the legs are not mirror images.
 const legs=parts.filter(p=>p.kind==='leg'&&p.pts.every(([x])=>x<.5)),inner=legs.filter(p=>p.pts.some(([x])=>x>.2)),outer=legs.filter(p=>p.pts.some(([x])=>x<.2));
 const hi=(ps:typeof legs)=>Math.max(...ps.flatMap(p=>p.pts.filter(([,o])=>o<.36).map(([,o])=>o)));
 assert.ok(inner.length>=4&&outer.length>=4,'two legs of four or more parts');
 const wInner=Math.min(...inner.flatMap(p=>p.pts.map(([x])=>x))),wOuter=Math.min(...outer.flatMap(p=>p.pts.map(([x])=>x)));
 assert.ok(Math.abs((.2-wOuter)-(wInner-.2))>.03||hi(inner)!==hi(outer),'the stance is not symmetric about the putto');
 // The raised hand at the head's height; a ribbon from it; the drape at the hips.
 // Wave 20 (re-pin, deliberate; was the left putto): the station baselines 318381d5 (S5 1) read both raised arms as stiff, so as c2's the
 // left figure's arm now hangs at its side and the right one's hand rests on its curls: the raised hand is asked of the right putto.
 const right=(x:number)=>x>.5,head=os('head',right),arm=os('arm',right);assert.ok(Math.max(...arm)>=Math.min(...head)+.1,`hand up to ${Math.max(...arm).toFixed(2)}`);
 assert.equal(parts.filter(p=>p.kind==='drape').length>=2*3,true,'a drape of three parts or more on each putto');
 // Wave 20 pass 2 (re-pin, deliberate): the hips' band (0.5-0.69 of the figure's frame) mapped onto the panel as the 0.76-size figures are.
 const hip=(o:number)=>.328+(o-.3)*FRIEZE_PUTTO_SCALE;
 for(const p of parts.filter(q=>q.kind==='drape'))for(const [,o]of p.pts)assert.ok(o>hip(.5)&&o<hip(.69),`drape at ${o.toFixed(2)}, at the hips`);
 // The garland hangs deeper: at least 0.22 under the hands (wave 10: 0.2), and the grapes stay on the panel.
 // Wave 20 pass 2 (re-pin, deliberate, same form; the w20 hall p1 cmp score read the 16 panels as crowded and asked "the putti about 20-25%
 // smaller ... the swag a shallow U"): a shallow U
 // 0.13 under the smaller putti's hands (was at least 0.22).
 const [,oh]=bookingHallSwag(0),[,os5]=bookingHallSwag(.5);assert.ok(oh-os5>=.12,`sag ${(oh-os5).toFixed(2)}`);
 // Wave 20 pass 2 (re-pin, deliberate; was 0.35): the smaller putti stand on a plinth line from 0.328 (FRIEZE_PUTTO_SCALE about their
 // feet) and the shallow swag's grapes end at 0.34, still clear of that line and on the panel (0.3 up).
 assert.ok(Math.min(...os('fruit'))>=.335,'the grapes clear the plinth');
});

test('W11 S5: deep dentils on a dark fascia, a modillion over each of the drum\'s pilasters (R-wv1-c2)',()=>{
 const H=WAVERLEY_HALL,F=bookingHallFrame(),[cx,cz]=F.centre,f1=H.height+H.drumHeight-H.drumCornice,r=(p:number[])=>Math.hypot(p[0]!-cx,p[2]!-cz);
 // Each dentil a block with its sides (five faces; wave 10: three), so it reads deep where the drum turns away.
 const n=Math.round(Math.PI*2*H.drumRadius/.2),dent=verts(WAVERLEY_HALL_PAINT.frame).filter(p=>Math.abs(p[1]!-(f1-.05))<=.051&&r(p)>H.drumRadius-.25&&r(p)<H.drumRadius+.03);
 assert.ok(dent.length>=n*5*4,`${dent.length} dentil vertices for ${n} dentils`);
 const fascia=verts(WAVERLEY_HALL_PAINT.flute).filter(p=>p[1]!>=f1-.1-1e-9&&p[1]!<=f1+1e-9&&r(p)>H.drumRadius-.01);assert.ok(fascia.length>=H.ringSegments*4,`${fascia.length} fascia vertices`);
 // Modillions: oak blocks under the cornice over each pilaster, up to f1, 0.3 m wide.
 const az=new Set<string>();
 for(const p of verts(WAVERLEY_HALL_PAINT.frame))if(p[1]!>f1-.31&&p[1]!<f1-.11&&r(p)<H.drumRadius-.19&&r(p)>H.drumRadius-.23){const a=Math.atan2(p[2]!-cz,p[0]!-cx);az.add((Math.round(a/(Math.PI/8))*Math.PI/8).toFixed(2));}
 assert.equal(az.size,H.drumPanels,'a modillion at every pilaster');
});

// Re-pinned in wave 12 (station baseline 90b121cd, S5 item 1: the laylights read cream where R-wv1-c shows saturated amber-yellow, "lower the blue by about 20 and lift the saturation"):
// blue at 0.5 of red or more (was 0.6); the same warmth, upper bound and brightness asked.
test('W11 S5: the laylights are pale warm amber glass (R-wv1-c, about 249,244,203 / 185,175,135), not near-white',()=>{
 for(const css of WAVERLEY_HALL_GLASS.laylight){const n=parseInt(css.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;
  assert.ok(r>g&&g>b,`${css} warm`);assert.ok(b<=.8*r&&b>=.5*r,`${css} amber but not saturated (blue ${(b/r).toFixed(2)} of red)`);}
 const [c]=WAVERLEY_HALL_GLASS.laylight,n=parseInt(c.slice(1),16);assert.ok(.2126*(n>>16)+.7152*((n>>8)&255)+.0722*(n&255)>=230,'its middle as bright as the cream it replaces');
});

test('W11 S5: the ceiling ornament is in relief, a lit edge and a shadow under every piece, and its paint at least 30% quieter against the ceiling',()=>{
 const P=WAVERLEY_HALL_PAINT,orn=verts(P.stencil).length;
 // Re-pinned wave 38 (deliberate; station baselines 37a7706a s1/s2 S5: the corner paterae "do not appear in c", so WAVERLEY_W38_HALL leaves them out):
 // the ring, chain and square fillets alone are 672 vertices a copy (was 1,320 with the paterae); the floor scaled with them, same form.
 assert.ok(orn>=600,`${orn} ornament vertices`);
 assert.equal(verts(P.stencilLight).length,orn,'a lit copy of every piece');assert.equal(verts(P.stencilShade).length,orn,'a shadow copy of every piece');
 const lin=(hex:number)=>{const c=rgb(hex);return .2126*c[0]!+.7152*c[1]!+.0722*c[2]!;};
 const was=lin(0xa8854f)-lin(P.ceiling),now=lin(P.stencil)-lin(P.ceiling);
 // Re-pinned in wave 13 (station baseline 30f13284, S5: "darken the paterae and lozenge ring by about 30% by day", R-wv1-c): the paint at
 // 0.89 of wave 11's in sRGB leaves 0.404 of wave 10's linear contrast (was 0.55-0.70, at 0.625); the same window, scaled to it.
 assert.ok(now<=.7/.625*.404*was&&now>=.55/.625*.404*was,`ornament contrast ${(now/was).toFixed(3)} of wave 10's`);
 assert.ok(lin(P.stencilShade)<lin(P.ceiling)&&lin(P.stencilLight)>lin(P.stencil),'shadow under the ceiling, lit edge over the ornament');
});
