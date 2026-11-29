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

test('S5 wave 5: the laylights are amber, not cream',()=>{
 for(const css of WAVERLEY_HALL_GLASS.laylight){const n=parseInt(css.slice(1),16),r=n>>16,b=n&255;assert.ok(b<.65*r,`${css} is amber (blue ${b} against red ${r})`);}
});

test('S5 wave 5: the Giant Order pilasters are fluted, with a gilt necking (HES LB30270)',async()=>{
 const {rgb}=await import('../src/materials.ts'),{WAVERLEY_HALL_PAINT}=await import('../src/waverley-booking-hall.ts');
 const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),flute=rgb((WAVERLEY_HALL_PAINT as Record<string,number>).flute??-1);
 let n=0;for(let v=0;v<interior.count;v+=4)if(interior.colors.slice(v*3,v*3+3).every((c,i)=>Math.abs(c-flute[i]!)<1e-6))n++;
 // Four walls of four pilasters each, four flutes to a pilaster.
 assert.ok(n>=4*4*WAVERLEY_HALL.flutes,`${n} flutes`);
});
