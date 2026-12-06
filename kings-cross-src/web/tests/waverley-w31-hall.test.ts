// Wave 31, the booking hall's frieze (station baselines 9f1ab05b s1/s2 S5 1-3, the w30 hall p3 and w31 hall p1 cmp scores; R-wv1-c2):
// the garland continuous and dense, its fruit larger and in the putti's gilt, and the drum's pilasters a lighter, less orange oak.
import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingHallFriezeParts} from '../src/waverley-booking-hall.ts';
import * as hall from '../src/waverley-booking-hall.ts';

const H=hall as unknown as Record<string,unknown>;
const luma=(c:number):number=>.299*(c>>16)+.587*(c>>8&255)+.114*(c&255);
const css=(s:string):number=>parseInt(s.slice(1),16);

test('W31 S5 1: the garland\'s fruit larger, its leaves denser and its paint lighter gilt than wave 30\'s',()=>{
 const G=H.WAVERLEY_W31_GARLAND as {fruit:number;leaves:number;leafSize:number;leaf:string;lit:string;mid:string;rim:string}|undefined;
 const M=H.WAVERLEY_W30_GARLAND_MAP as {leaf:string;leaves:number;lit:string;mid:string;rim:string};
 assert.ok(G,'the wave 31 garland');
 assert.ok(G!.fruit>=1.15,`fruit ${G!.fruit} times wave 30's`);
 // The built fruit: the largest (over the bunch) at least 0.05 across in f, so each reads round at about 4 px at the front panels.
 const fruit=bookingHallFriezeParts().filter(p=>p.kind==='fruit'&&p.pts.length===6),span=(p:{pts:[number,number][]})=>{const f=p.pts.map(([x])=>x);return Math.max(...f)-Math.min(...f);};
 assert.ok(Math.max(...fruit.map(span))>=.09,`the largest fruit ${Math.max(...fruit.map(span)).toFixed(3)} across`);
 // Denser leaves so the dark gap tone shows only in crevices, all of the paint lighter: nearer the putti's gilt.
 assert.ok(G!.leaves>=2*M.leaves&&G!.leafSize>1,'denser, larger leaves');
 for(const k of ['leaf','lit','mid','rim'] as const)assert.ok(luma(css(G![k]))>=luma(css(M[k]))+20,`${k} ${G![k]} lighter than ${M[k]}`);
});

test('W31 S5 3: the drum\'s pilasters a lighter, less orange oak than wave 29\'s, not mauve',()=>{
 const P=H.WAVERLEY_W29_PILASTER as {face:number;field:number};
 const hue=(c:number):number=>{const r=c>>16,g=c>>8&255,b=c&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx===r?60*(g-b)/(mx-mn):0;};
 for(const [k,was]of [['face',0xb08a5e],['field',0x967048]] as const){
  // Paint hue 26-30 (wave 29: 32; the p1 0xb59580 at 24 rendered mauve, about 19).
  assert.ok(hue(P[k])<=30&&hue(P[k])>=26,`${k} hue ${hue(P[k]).toFixed(1)} (wave 29: ${hue(was).toFixed(1)})`);
  assert.ok(luma(P[k])>=luma(was)+8,`${k} luma ${luma(P[k]).toFixed(0)} (wave 29: ${luma(was).toFixed(0)})`);}
});
