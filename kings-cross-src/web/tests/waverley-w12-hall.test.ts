// Wave 12, the booking hall (station baseline 90b121cd, "What blocks 9", S5 items 1-4): amber-yellow laylight glass and dark radial
// dome ribs (R-wv1-c), small carved rosettes on the drum's cornice (R-wv1-c2), and the ceiling ornament subdued at night (R-wv1-c).
import {WAVERLEY_W43_HALL} from '../src/waverley-hall-w43.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {BOOKING_HALL_RIB_LIGHT_UV,BOOKING_HALL_RIB_UV,bookingHallBatches,bookingHallDomeY,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {bookingHallRoomNight,WAVERLEY_HALL_NIGHT} from '../src/waverley-night.ts';

const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const hall=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT).interior;
const verts=(hex:number)=>{const c=rgb(hex),out:number[][]=[];for(let v=0;v<hall.count;v++)if(same(hall.colors.slice(v*3,v*3+3),c))out.push(Array.from(hall.positions.slice(v*3,v*3+3)));return out;};
const hex=(css:string)=>{const n=parseInt(css.slice(1),16);return [n>>16,(n>>8)&255,n&255] as const;};
const lum=(css:string)=>{const [r,g,b]=hex(css);return .2126*r+.7152*g+.0722*b;};

test('W12 S5: the laylights are amber-yellow, blue lowered and saturation lifted from wave 11, the middle as bright',()=>{
 // Wave 11: '#f8eab0' / '#d0bc82' (blue 0.71 and 0.63 of red), which rendered cream (205,197,164) at the hall camera.
 const was=[[248,234,176],[208,188,130]];
 WAVERLEY_HALL_GLASS.laylight.forEach((css,i)=>{const [r,g,b]=hex(css),[r0,,b0]=was[i]!;
  assert.ok(r>g&&g>b,`${css} warm`);assert.ok(b<=b0-10,`${css} blue ${b}, wave 11's ${b0}`);assert.ok(b/r<=b0/r0-.05,`${css} more saturated (blue ${(b/r).toFixed(2)} of red)`);});
 assert.ok(lum(WAVERLEY_HALL_GLASS.laylight[0])>=230,'the middle as bright');
 // Pass 3 (w12 hall p1 cmp score): olive-amber, green close behind red, and blue no lower than p2's 0.5 of red.
 for(const css of WAVERLEY_HALL_GLASS.laylight){const [r,g,b]=hex(css);assert.ok(g>=.92*r,`${css} olive (green ${(g/r).toFixed(2)} of red)`);assert.ok(b>=.53*r,`${css} blue ${(b/r).toFixed(2)} of red`);}
});

test('W12 S5 pass 3: each rib runs down to the drum ring and carries a lit spine a fifth its width, no wider',()=>{
 const H=WAVERLEY_HALL,{glass}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),[cx,cz]=bookingHallFrame().centre,rim=H.drumRadius-.2;
 const pick=(uv:readonly number[])=>{const out:number[][]=[];for(let v=0;v<glass.count;v++)if(glass.uvs[v*2]===uv[0]&&glass.uvs[v*2+1]===uv[1])out.push(Array.from(glass.positions.slice(v*3,v*3+3)));return out;};
 const ribs=pick(BOOKING_HALL_RIB_UV).filter(p=>Math.hypot(p[0]!-cx,p[2]!-cz)>H.cupolaRadius+H.eyeRing+.01||p[1]!<bookingHallDomeY(H.cupolaRadius+H.eyeRing)-.06);
 const atRim=ribs.filter(p=>Math.abs(Math.hypot(p[0]!-cx,p[2]!-cz)-rim)<1e-6);
 assert.equal(atRim.length,16*2,'every rib reaches the rim');
 for(const p of atRim)assert.ok(p[1]!<=H.height+H.drumHeight+.001,`rib foot at ${p[1]!.toFixed(3)} on the glass's edge`);
 // From the foot to the next ring (3.1 m) the rib stays under the glass, so none of it is hidden behind the dome.
 const foot=H.height+H.drumHeight+.0005,next=bookingHallDomeY(3.1)-.05;
 for(let f=.05;f<1;f+=.05){const r=rim+(3.1-rim)*f;assert.ok(foot+(next-foot)*f<bookingHallDomeY(r),`rib under the glass at r ${r.toFixed(2)}`);}
 const spine=pick(BOOKING_HALL_RIB_LIGHT_UV);assert.equal(spine.length,16*4*4,'a spine on each run of each rib');
 // A fifth of the rib's width (w12hall3 capture: at a third, paler, the spine made the ribs read thin and pale): at the rim, the
 // spine's two corners are a fifth as far apart as the rib's.
 const sRim=spine.filter(p=>Math.abs(Math.hypot(p[0]!-cx,p[2]!-cz)-rim)<1e-6),d=(ps:number[][],k:number)=>Math.hypot(ps[k]![0]!-ps[k+1]![0]!,ps[k]![2]!-ps[k+1]![2]!);
 assert.ok(Math.abs(d(sRim,0)-H.domeRib/5)<1e-3,`spine ${d(sRim,0).toFixed(3)} m wide`);
 assert.ok(lum(WAVERLEY_HALL_GLASS.ribLight)>lum(WAVERLEY_HALL_GLASS.rib)+12&&lum(WAVERLEY_HALL_GLASS.ribLight)<lum(WAVERLEY_HALL_GLASS.lace),'lit, but still iron');
});

test('W12 S5: the dome\'s 16 ribs are dark against the lace and 0.08 m wide (R-wv1-c)',()=>{
 assert.ok(lum(WAVERLEY_HALL_GLASS.rib)<lum(WAVERLEY_HALL_GLASS.lace)-30,`rib ${WAVERLEY_HALL_GLASS.rib} darker than the lace ${WAVERLEY_HALL_GLASS.lace}`);
 assert.ok(lum(WAVERLEY_HALL_GLASS.rib)<=70,'dark iron');
 assert.ok(WAVERLEY_HALL.domeRib>=.075&&WAVERLEY_HALL.domeRib<=.1,`ribs ${WAVERLEY_HALL.domeRib} m wide`);
});

test('W12 S5: the cornice rosettes are small and carved in the wood, not gilt discs (R-wv1-c2)',()=>{
 const H=WAVERLEY_HALL,[cx,cz]=bookingHallFrame().centre,band=(p:number[])=>p[1]!>H.height&&p[1]!<H.height+H.drumCornice&&Math.abs(Math.hypot(p[0]!-cx,p[2]!-cz)-(H.drumRadius-.127))<.01;
 assert.equal(verts(WAVERLEY_HALL_PAINT.gilt).filter(band).length,0,'no gilt in the rosette band');
 const n=Math.round(Math.PI*2*H.drumRadius/.27),wood=verts(WAVERLEY_HALL_PAINT.capital).filter(band),ys=wood.map(p=>p[1]!);
 assert.equal(wood.length,n*12,'a twelve-sided oak flower for each rosette');
 assert.ok(Math.max(...ys)-Math.min(...ys)<=.125&&Math.max(...ys)-Math.min(...ys)>=.1,`rosettes ${(Math.max(...ys)-Math.min(...ys)).toFixed(3)} m tall`);
 // Its shadow: a dark copy, the same size, dropped under it, behind the flower.
 const shadow=verts(WAVERLEY_HALL_PAINT.flute).filter(p=>band(p)&&Math.abs(Math.hypot(p[0]!-cx,p[2]!-cz)-(H.drumRadius-.124))<1e-6);
 assert.equal(shadow.length,n*12,'a shadow under each');assert.ok(Math.min(...shadow.map(p=>p[1]!))<Math.min(...ys)-.01,'dropped');
});

test('W12 S5 night: the ceiling ornament loses 30% of its night light, in the night program only; its band holds only the ornament',()=>{
 assert.ok(Math.abs(WAVERLEY_HALL_NIGHT.ornament-.3)<1e-9);
 const night=bookingHallRoomNight(0,true),day=bookingHallRoomNight(0,false);
 assert.match(night,/hallOrn/);assert.doesNotMatch(day,/hallOrn/);
 // The band (0.3-1.6 cm under the ceiling, facing down) catches every ornament vertex and nothing else in the room.
 const H=WAVERLEY_HALL,P=WAVERLEY_HALL_PAINT,orn=[P.stencil,P.stencilLight,P.stencilShade].map(rgb);
 let inBand=0,ornTotal=0;
 for(let v=0;v<hall.count;v++){const y=hall.positions[v*3+1]!,down=hall.normals[v*3+1]!<-.5,c=hall.colors.slice(v*3,v*3+3),isOrn=orn.some(o=>same(c,o));
  // re-pinned (Waverley wave 43 hall: coffers sunk 0.16 m, deliberately; same intent; was the one band under the ceiling): the same
  // band again under the sunk ribs' soffit, WAVERLEY_W43_HALL.ribDrop lower, which the night program now subdues too (w43OrnBand).
  const hit=down&&[0,WAVERLEY_W43_HALL.ribDrop].some(d=>y>=H.height-d-.016&&y<H.height-d-.003);
  if(isOrn){ornTotal++;assert.ok(hit,`ornament vertex at ${y.toFixed(4)} outside the band`);}else assert.ok(!hit,`a non-ornament vertex in the band at ${y.toFixed(4)}`);
  if(hit)inBand++;}
 // Re-pinned wave 38 (deliberate; station baselines 37a7706a s1/s2 S5: the corner paterae "do not appear in c", so WAVERLEY_W38_HALL leaves them out):
 // the ring, chain and square fillets alone are 672 vertices a copy (was 1,320 with the paterae); the floor scaled with them, same form.
 assert.ok(ornTotal>=1800&&inBand===ornTotal,`${inBand} of ${ornTotal}`);
});
