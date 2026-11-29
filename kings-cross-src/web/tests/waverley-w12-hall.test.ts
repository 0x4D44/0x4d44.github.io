// Wave 12, the booking hall (station baseline 90b121cd, "What blocks 9", S5 items 1-4): amber-yellow laylight glass and dark radial
// dome ribs (R-wv1-c), small carved rosettes on the drum's cornice (R-wv1-c2), and the ceiling ornament subdued at night (R-wv1-c).
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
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
  const hit=down&&y>=H.height-.016&&y<H.height-.003;
  if(isOrn){ornTotal++;assert.ok(hit,`ornament vertex at ${y.toFixed(4)} outside the band`);}else assert.ok(!hit,`a non-ornament vertex in the band at ${y.toFixed(4)}`);
  if(hit)inBand++;}
 assert.ok(ornTotal>=3000&&inBand===ornTotal,`${inBand} of ${ornTotal}`);
});
