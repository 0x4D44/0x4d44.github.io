// Waverley wave 41 Calton (C4, C6; wv-calton-hill-d2, wv-calton-hill-panorama): Arthur's Seat's gorse antialiased and yellower over
// olive-tan gaps, the Calton crag darker and less red, the far hills bluer (web/src/waverley-calton-w41.ts, waverley-salisbury.ts,
// waverley-city-monuments.ts, waverley-backdrop.ts).
import {WAVERLEY_W55_CRAG} from '../src/waverley-rockpier-w55.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WAVERLEY_W41_GORSE,WAVERLEY_W41_CRAG,WAVERLEY_W41_FAR} from '../src/waverley-calton-w41.ts';
import {HILL_COVER,salisburyGlsl} from '../src/waverley-salisbury.ts';
import {CALTON_CRAG} from '../src/waverley-city-monuments.ts';
import {FAR_COLOURS} from '../src/waverley-backdrop.ts';
import {WAVERLEY_W42_FAR_COLOURS,WAVERLEY_W42_GORSE} from '../src/waverley-hills-w42.ts';

const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const srgb=(c:readonly number[])=>c.map(v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055));
const hsv=(c:readonly number[])=>{const [r,g,b]=c as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 let h=d===0?0:mx===r?60*(((g-b)/d)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);if(h<0)h+=360;return {h,s:mx?d/mx:0};};
const hex=(s:string)=>{const v=parseInt(s.slice(1),16);return [(v>>16)&255,(v>>8)&255,v&255];};

test('W41 C4: the gorse mask\'s edge about a pixel wide at Arthur\'s Seat, its noise off the screen\'s axes',()=>{
 const src=salisburyGlsl('n'),e=HILL_COVER.seat.edge,seat=src.slice(src.indexOf('vec3 seatCover'),src.indexOf('vec3 cragsCover'));
 assert.ok(src.indexOf('float w41GorseEdge')>=0&&src.indexOf('float w41GorseEdge')<src.indexOf('vec3 seatCover'),'declared before the seat cover');
 assert.ok(seat.includes(`float gold = w41GorseEdge( m + `)&&seat.includes(`, w, ${e[0].toFixed(3)}, ${e[1].toFixed(3)} )`),'the gold mask through the widened edge, on the seat\'s own edge');
 assert.ok(seat.indexOf('p = w41GorseTurn( p );')>0&&seat.indexOf('p = w41GorseTurn( p );')<seat.indexOf('float m ='),'the mask\'s noise turned');
 // MEASURED: Arthur's Seat's face 1.6-1.9 km from the d2 eye; the crisp edge (.08 of noise) is under a pixel there
 const half=(d:number)=>Math.max((e[1]-e[0])/2,d*WAVERLEY_W41_GORSE.px*WAVERLEY_W41_GORSE.aa);
 assert.ok(half(1600)>=1.7*(e[1]-e[0])/2,`half-edge ${half(1600).toFixed(3)} at 1.6 km, over 1.7 times the crisp .04`);
 assert.ok(half(100)===(e[1]-e[0])/2,'near the eye the W37 edge as it was');
 assert.ok(WAVERLEY_W41_GORSE.lift>0&&WAVERLEY_W41_GORSE.lift<=.16&&src.includes(`v + ${WAVERLEY_W41_GORSE.lift.toFixed(5)} )`),'own capture c1: the share lifted back toward the photo\'s');
 assert.ok(WAVERLEY_W41_GORSE.turn%90>=20&&WAVERLEY_W41_GORSE.turn%90<=70,'well off the axes');
});

test('W41 C4: the gorse a saturated yellow (R-wv3-d2 hue 40), its gaps a dark green (landing pass 2)',()=>{
 const g=HILL_COVER.seat.gold,{h,s}=hsv(srgb(g));
 // re-pinned W42 (deliberate, the w42 p1 scorer: the gold mustard-ochre): the seat's gold now WAVERLEY_W42_GORSE's, brighter; the same
 // hue and saturation bounds below hold on it
 assert.equal(g,WAVERLEY_W42_GORSE.gold);
 assert.ok(h>=39&&h<=44&&s>=.9,`gold hue ${h.toFixed(1)}, saturation ${s.toFixed(2)} (BASE 37.0, .84)`);
 const k=HILL_COVER.seat.scrub;assert.equal(k,WAVERLEY_W41_GORSE.scrub);
 assert.ok(luma(k)>=1.5*.0388&&luma(k)<.4*luma(g),'the gaps lighter than BASE\'s dark scrub, still under .4 of the gold');
 const t=hsv(srgb(k));assert.ok(t.h>=70&&t.h<=110&&k[1]>k[0]&&k[1]>k[2],`green, hue ${t.h.toFixed(1)}`);
 assert.equal(HILL_COVER.seat.grass,WAVERLEY_W41_GORSE.grass);
});

test('W41 C4: the Calton crag less red than the W31 tones, no lighter, inside the W26/W29 pin',()=>{
 // re-pinned W55 (the owner's ruling of 2026-12-29: the photo wins on Calton's rock colour): the tones now WAVERLEY_W55_CRAG's, darker than W41's own; the bounds below hold on them
 assert.equal(CALTON_CRAG.tones,WAVERLEY_W55_CRAG.tones);
 const mean=(a:readonly string[])=>a.reduce((s,c)=>s+luma(hex(c)),0)/a.length;
 assert.ok(mean(CALTON_CRAG.tones)<mean(WAVERLEY_W41_CRAG.tones),'darker than W41');
 const w31=['#5d5043','#625445','#574b3e','#645647','#5b4f41'];
 assert.ok(mean(CALTON_CRAG.tones)<=mean(w31),`mean ${mean(CALTON_CRAG.tones).toFixed(1)} against W31's ${mean(w31).toFixed(1)}`);
 assert.ok(CALTON_CRAG.tones.every(c=>{const [r,g]=hex(c);return r-g<=11;}),'red at most 11 over green (W31: 12-14)');
});

test('W41 C6: the far hills\' own colours bluer and more saturated (R-wv3-c: hue 213-215)',()=>{
 // re-pinned W42 (deliberate, both e20b453b city baselines: the far hill still a pale grey): FAR_COLOURS now waverley-hills-w42.ts's,
 // bluer still; the same hue, saturation and darkness bounds hold on them
 assert.equal(FAR_COLOURS,WAVERLEY_W42_FAR_COLOURS);
 for(const c of [FAR_COLOURS.far,FAR_COLOURS.farWood]){const {h,s}=hsv(srgb(c));assert.ok(h>=210&&h<=218&&s>=.25,`hue ${h.toFixed(1)}, saturation ${s.toFixed(2)} (BASE far 201, .15)`);}
 assert.ok(luma(FAR_COLOURS.far)<=.6*luma([.1,.125,.14]),'landing pass 2: a darker silhouette, at most .6 of BASE');
});
