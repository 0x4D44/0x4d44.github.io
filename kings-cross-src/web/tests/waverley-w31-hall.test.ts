// Wave 31, the booking hall's frieze (station baselines 9f1ab05b s1/s2 S5 1-3, the w30 hall p3 cmp score; R-wv1-c2): the garland open
// clusters of fruit and leaves with blue ground between them, the putti frontal with the swag held up at the chest, and the drum's
// pilasters a lighter, cooler mid oak.
import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingHallFriezeParts,bookingHallSwag,FRIEZE_PUTTI,FRIEZE_SWAG_HANG,friezePuttoAt} from '../src/waverley-booking-hall.ts';
import * as hall from '../src/waverley-booking-hall.ts';

type P=readonly [number,number];
const H=hall as unknown as Record<string,unknown>;
const inside=([x,y]:P,pts:readonly P[]):boolean=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i]!,[xj,yj]=pts[j]!;if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
const parts=bookingHallFriezeParts();

test('W31 S5 1: the garland open - clusters parted by blue ground over and under a thin stem, leaves fanning from them',()=>{
 const G=H.WAVERLEY_W31_GARLAND as {rope:number}|undefined;assert.ok(G,'the wave 31 garland');
 assert.ok(G!.rope<=.4,`a thin stem (${G!.rope} of the swag's depth; wave 30's band was 0.72-1.2)`);
 const garland=parts.filter(p=>p.kind==='swag'||p.kind==='fruit');
 // Across the swag at each t, ground just over and just under the stem (0.2 of the swag's depth clear of it): open where both are bare.
 const open:boolean[]=[];for(let t=.02;t<=.98+1e-9;t+=.005){const [f,o,h]=bookingHallSwag(t),up:P=[f,o+h*(.8*G!.rope+.2)],dn:P=[f,o-h*(G!.rope+.2)];
  open.push(!garland.some(p=>inside(up,p.pts))&&!garland.some(p=>inside(dn,p.pts)));}
 let runs=0,len=0,total=0;for(const k of [...open,false]){if(k){len++;total++;}else{if(len>=4)runs++;len=0;}}
 // Four or more gaps, each 0.02 of t or more (about 2 px at the front panels), and a tenth or more of the swag open in all.
 assert.ok(runs>=4,`${runs} open gaps between the clusters`);
 assert.ok(total*.005>=.1,`${(total*.005).toFixed(3)} of the swag open`);
 // Leaves: one triangle each, eight or more, two hanging under the swag either side of the pendant bunch.
 const leaves=parts.filter(p=>p.kind==='swag'&&p.pts.length===3);assert.ok(leaves.length>=8,`${leaves.length} leaves`);
 const [fm,om]=bookingHallSwag(.5),low=leaves.filter(p=>p.pts.some(([,o])=>o<om-.06));
 assert.ok(low.some(p=>p.pts.every(([f])=>f<fm))&&low.some(p=>p.pts.every(([f])=>f>fm)),'a leaf hanging either side of the bunch');
});

test('W31 S5 2: the putti frontal - upright and centred over mirrored legs, the swag held up at the chest',()=>{
 for(const c of FRIEZE_PUTTI){const mine=parts.filter(p=>p.pts.every(([f])=>Math.abs(f-c)<.2));
  const mid=(k:string):number=>{const fs=mine.filter(p=>p.kind===k).flatMap(p=>p.pts.map(([f])=>f));return (Math.min(...fs)+Math.max(...fs))/2;};
  // One upright axis: the torso's middle, the head's and the lit middle of the belly within a millimetre of the panel.
  const ax=mid('body');assert.ok(Math.abs(mid('head')-ax)<1e-3&&Math.abs(mid('bodyLight')-ax)<1e-3,`the putto at ${c}: torso and head on one axis`);
  // The legs: as far out on each side of that axis (within 0.01 of the panel), so neither stands side-on.
  const legs=mine.filter(p=>p.kind==='leg').flatMap(p=>p.pts),lf=legs.map(([f])=>f-ax);
  assert.ok(Math.abs(Math.max(...lf)+Math.min(...lf))<=.01,`legs ${Math.min(...lf).toFixed(3)} to ${Math.max(...lf).toFixed(3)} about the middle`);}
 // The hands hold the swag's ends at the lower chest (BASE: o 0.715, at the hips).
 assert.ok(FRIEZE_SWAG_HANG>=.78,`the swag's ends at o ${FRIEZE_SWAG_HANG}`);
 const hands=parts.filter(p=>p.kind==='arm'&&p.pts.length===6);
 for(const [f,o]of [bookingHallSwag(0),bookingHallSwag(1)])assert.ok(hands.some(p=>inside([f,o],p.pts)),`a hand at the swag's end (${f.toFixed(3)}, ${o.toFixed(3)})`);
 // The swag's end in front of the chest: above the drape and under the head.
 for(const c of FRIEZE_PUTTI){const [,chest]=friezePuttoAt(c,0,.75);assert.ok(Math.abs(FRIEZE_SWAG_HANG-chest)<=.05,'at the chest');}
});

test('W31 S5 3: the drum\'s pilasters a lighter, cooler mid oak than wave 29\'s',()=>{
 const P=H.WAVERLEY_W29_PILASTER as {face:number;field:number};
 const hue=(c:number):number=>{const r=c>>16,g=c>>8&255,b=c&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx===r?60*(g-b)/(mx-mn):0;};
 const luma=(c:number):number=>.299*(c>>16)+.587*(c>>8&255)+.114*(c&255);
 for(const [k,was]of [['face',0xb08a5e],['field',0x967048]] as const){
  assert.ok(hue(P[k])<=26&&hue(P[k])>=12,`${k} hue ${hue(P[k]).toFixed(1)} (wave 29: ${hue(was).toFixed(1)})`);
  assert.ok(luma(P[k])>=luma(was)+8,`${k} luma ${luma(P[k]).toFixed(0)} (wave 29: ${luma(was).toFixed(0)})`);}
});
