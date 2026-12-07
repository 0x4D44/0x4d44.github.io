// Wave 41, S5 (station baselines 9aad319c s1/s2, both scorers): the laylights straw, not lime; the hall windows' sashes
// under a top light, each in a stepped (frame, bead, architrave) moulding; the wall panels raised fields.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {BOOKING_HALL_WINDOW_UV,bookingHallBatches,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W27_WALLS} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_W41_HALL} from '../src/waverley-hall-w41.ts';

const {interior,glass}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT);
const hex=(s:string):[number,number,number]=>{const n=parseInt(s.slice(1),16);return [n>>16,(n>>8)&255,n&255];};
const hsv=([r,g,b]:[number,number,number]):[number,number]=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;
 const h=d===0?0:M===r?60*(((g-b)/d)%6):M===g?60*((b-r)/d+2):60*((r-g)/d+4);return [(h+360)%360,M?d/M:0];};
const lum=(c:number):number=>.2126*(c>>16)+.7152*(c>>8&255)+.0722*(c&255);

test('W41 S5 1: the laylight glass is straw (hue 46-50, R-wv1-c MEASURED 48-50), less saturated than wave 40\'s lime',()=>{
 // Wave 40: '#f6ec88' / '#cdbd70', hue 54.5 / 49.7, saturation 0.45 / 0.45.
 const [mid,edge]=WAVERLEY_HALL_GLASS.laylight.map(hex) as [[number,number,number],[number,number,number]];
 for(const c of [mid,edge]){const [h]=hsv(c);assert.ok(h>=46&&h<=50,`hue ${h.toFixed(1)}`);}
 assert.ok(hsv(mid)[1]<=.38,`middle saturation ${hsv(mid)[1].toFixed(2)} (wave 40 0.45)`);
 assert.ok(hsv(edge)[1]<.45,`edge saturation ${hsv(edge)[1].toFixed(2)} (wave 40 0.45)`);
});

// Pass 3 (w41 hall p2 score): the margin-glazed variant (the middle window of three, 1.7 m) is dropped - a floating hash by day, a
// black slab at night; every window the sash treatment under its top light, sampling the dim window's whole middle, 1.3 m wide.
test('W41 S5 2: every window one sash treatment, on the dim window\'s whole middle, 1.3 m wide',()=>{
 const [u0,u1]=BOOKING_HALL_WINDOW_UV,quads:{us:number[];w:number}[]=[];
 for(let v=0;v<glass.count;v+=4){const u=glass.uvs[2*v]!;if(u<=.5||u>=.75)continue;
  const p=(k:number):[number,number]=>[glass.positions[(v+k)*3]!,glass.positions[(v+k)*3+2]!];
  quads.push({us:[0,1,2,3].map(k=>glass.uvs[2*(v+k)]!),w:Math.hypot(p(1)[0]-p(0)[0],p(1)[1]-p(0)[1])});}
 assert.equal(quads.length,28,'four walls of 2 + 3 + 2 windows');
 for(const q of quads){assert.ok(Math.abs(Math.min(...q.us)-u0)<1e-9&&Math.abs(Math.max(...q.us)-u1)<1e-9,`window u ${q.us.map(u=>u.toFixed(3))}`);
  assert.ok(Math.abs(q.w-WAVERLEY_HALL.window[0])<1e-6,`window ${q.w.toFixed(2)} m wide`);}
});

test('W41 S5 2: every window\'s surround steps out: a dark frame, a lit bead behind it, the architrave behind that',()=>{
 const bead=rgb(WAVERLEY_W41_HALL.bead),frame=rgb(WAVERLEY_HALL_PAINT.winFrame),[ww,wh,wy]=WAVERLEY_HALL.window;
 const is=(v:number,c:number[]):boolean=>[0,1,2].every(i=>Math.abs(interior.colors[v*3+i]!-c[i]!)<1e-6);
 let beads=0,frames=0;
 for(let v=0;v<interior.count;v+=4){const ys=[0,1,2,3].map(k=>interior.positions[(v+k)*3+1]!),y0=Math.min(...ys),y1=Math.max(...ys);
  if(is(v,bead)&&Math.abs(y0-(wy-.12))<1e-6&&Math.abs(y1-(wy+wh+.12))<1e-6)beads++;
  const fw=.12-WAVERLEY_W41_HALL.beadWidth;if(is(v,frame)&&Math.abs(y0-(wy-fw))<1e-6&&Math.abs(y1-(wy+wh+fw))<1e-6)frames++;}
 assert.equal(beads,28,'a bead round every window');assert.equal(frames,28,'a dark frame inside every bead');
 assert.ok(WAVERLEY_W41_HALL.beadWidth*21>=1.4&&(.12-WAVERLEY_W41_HALL.beadWidth)*21>=1,'each band a pixel or more at the hall camera (about 21 px/m, MEASURED)');
 assert.ok(lum(WAVERLEY_W41_HALL.bead)>lum(WAVERLEY_W27_WALLS.panel)&&lum(WAVERLEY_W41_HALL.bead)>2*lum(WAVERLEY_HALL_PAINT.winFrame),'the bead lit over the architrave and the frame');
 assert.ok(WAVERLEY_W41_HALL.beadOff>.02&&WAVERLEY_W41_HALL.beadOff<.04,'the frame proud of the bead, behind the glass');
 void ww;
});

test('W41 S5 pass 2: every wall panel a raised field - its bevel lit at the head and dark at the foot, the field graded the same way',()=>{
 const H=WAVERLEY_HALL,is=(v:number,hexc:number):boolean=>{const c=rgb(hexc);return [0,1,2].every(i=>Math.abs(interior.colors[v*3+i]!-c[i]!)<1e-6);};
 let bevels=0,fields=0;
 for(let v=0;v+3<interior.count;v++){if(interior.positions[v*3+1]!>H.height-H.entablature)continue;
  const q=[v,v+1,v+2,v+3],ys=q.map(k=>interior.positions[k*3+1]!),y1=Math.max(...ys),hi=q.filter(k=>Math.abs(interior.positions[k*3+1]!-y1)<1e-9),lo=q.filter(k=>!hi.includes(k));
  if(hi.length!==2||lo.length!==2)continue;
  if(hi.every(k=>is(k,WAVERLEY_W41_HALL.bevelTop))&&lo.every(k=>is(k,WAVERLEY_HALL_PAINT.flute)))bevels++;
  if(hi.every(k=>is(k,WAVERLEY_W41_HALL.fieldTop))&&lo.every(k=>is(k,WAVERLEY_W27_WALLS.wallPanel)))fields++;}
 assert.ok(bevels>=36&&bevels===fields,`${bevels} bevels, ${fields} graded fields`);
 assert.ok(lum(WAVERLEY_W41_HALL.bevelTop)>lum(WAVERLEY_W27_WALLS.panel)&&lum(WAVERLEY_W41_HALL.fieldTop)>lum(WAVERLEY_W27_WALLS.wallPanel)*1.1,'lit heads');
 assert.ok(WAVERLEY_W41_HALL.bevel*21>=2,'the bevel two pixels or more at the hall camera');
});
