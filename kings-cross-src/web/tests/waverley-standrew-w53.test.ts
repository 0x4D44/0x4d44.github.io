// Wave 53 standrew3 (C4; both b772c898 city baselines and the W52 standrew2 p3 score, wv-calton-hill-d2 against R-wv3-d2): the
// portico's attic and colonnade, the cornice's breaks, deeper bays, the upper block paler and the stone greyer at d2
// (web/src/waverley-standrew-w53.ts), run through the GLSL evaluator and on the attic's own geometry.
import assert from 'node:assert/strict';
import test from 'node:test';
import {Batch,CITY_TEXTURES,FACADE_GLASS} from '../src/materials.ts';
import {WAVERLEY_W51_STANDREW} from '../src/waverley-standrew-w51.ts';
import {WAVERLEY_W52_D2,WAVERLEY_W52_STANDREW,w52StandrewCore} from '../src/waverley-standrew-w52.ts';
import {WAVERLEY_W53_ATTIC,WAVERLEY_W53_BOW,WAVERLEY_W53_STANDREW,w53Attic,w53AtticZone,w53StandrewCore} from '../src/waverley-standrew-w53.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const HOUSE=[300,340,-150,-125],glsl=new Glsl('');
const luma=(c:number[])=>c[0]!*.2126+c[1]!*.7152+c[2]!*.0722;
const split=(src:string)=>{const [lot,rest]=src.split('#else'),[orElse,tail]=rest!.split('#endif');return {walls:lot!.replace('#ifdef FABRIC_LOT',''),other:orElse!+tail!};};
const W53=split(w53StandrewCore(HOUSE,FACADE_GLASS.stone));
const [g0,g1,v0,v1]=FACADE_GLASS.stone;
const STONE:[number,number]=[(g0!+g1!)/2,(v1!+1)/2],PIER:[number,number]=[(g1!+WAVERLEY_W51_STANDREW.margin+1)/2,(v0!+v1!)/2],GLASS:[number,number]=[(g0!+g1!)/2,(v0!+v1!)/2];
// d2's frozen eye (MEASURED, the capture's camera); the lower range's lit front, the portico's front, the upper block (Node raycast)
const D2:[number,number,number]=[122,19,-54],FRONT:[number,number,number]=[415,27,-150.7],POR:[number,number,number]=[469,25,-156],UPPER:[number,number,number]=[414.5,34,-157.7];
type O={eye?:[number,number,number];c?:number[];uv?:[number,number];day?:number;at?:[number,number,number];n?:[number,number,number];px?:number;lit?:number;top?:number;code?:string};
const run=(o:O):number[]=>{const was=DERIVATIVES.width;DERIVATIVES.width=o.px??.05;
 try{const vars:Record<string,unknown>={w47C:[...(o.c??[.03,.03,.03])],vFabricAge:[o.top??100,.5,.3],w47Day:o.day??1,vW45:o.at??FRONT,w47Nw:o.n??[-.3,0,.95],vMapUv:o.uv??[3+STONE[0],5+STONE[1]],w48Lit:o.lit??1,cameraPosition:o.eye??D2};
  glsl.run(o.code??W53.walls,{vars:vars as never});return vars.w47C as number[];}finally{DERIVATIVES.width=was;}};
const k=(o:O):number=>luma(run(o))/luma(o.c??[.03,.03,.03]);
const disp=(v:number)=>255*Math.pow(v,1/2.2),lin=(d:number)=>Math.pow(d/255,2.2);

test('W53 C4: the portico\'s window columns (stone and glass) take `gap`, its piers none: the colonnade reads',()=>{
 // beyond d2's band (the overview's eye), so only the gap and pass 2's facet curve act; the curve divided out
 const S=WAVERLEY_W53_STANDREW,B=WAVERLEY_W53_BOW,far:[number,number,number]=[415,300,600],cv=B.curve[0]+(B.curve[1]-B.curve[0])*(()=>{const t=(-.06-B.curveZ[0])/(B.curveZ[1]-B.curveZ[0]);return t*t*(3-2*t);})();
 const g=(o:O)=>k({at:POR,n:[-1,0,-.06],eye:far,...o})/cv;
 assert.ok(Math.abs(g({})-S.gap)<1e-3,`a spandrel between the shafts ${g({}).toFixed(3)}`);
 assert.ok(Math.abs(g({uv:[3+GLASS[0],5+GLASS[1]]})-S.gap)<1e-3,'the glass between the shafts');
 assert.ok(Math.abs(g({uv:[3+PIER[0],5+PIER[1]]})-1)<1e-3,'a shaft (pier): as BASE');
 assert.ok(disp(lin(69)*S.gap)<=48,'the gaps (MEASURED 69 at W52 p3) read as shadow, display 48 or under, against shafts about 118');
 assert.ok(Math.abs(g({px:.6})-1)<1e-3,'far (a bay under ~3 px): faded out, no aliasing');
});

test('W53 C4: the attic over the bow: set back, darker than the wall, under a lit coping; 48 triangles over the eave',()=>{
 const A=WAVERLEY_W53_ATTIC,ring:[number,number][]=[[469,-156.8],[471.3,-164.9],[483,-161.5],[480.4,-153],[478.7,-150.8],[477.2,-150],[473.9,-149.6],[471.3,-150.7],[469.5,-152.9],[468.9,-155.2]]; // MEASURED, way/938128687
 const b=new Batch({colored:true}),t=new Batch({colored:true});w53Attic(b,t,ring,A.eave,[.5,.4,.3],[.2,.21,.22]);
 assert.equal((b.indices.length+t.indices.length)/3,A.triangles,'triangles');
 // sa3: the flat top in the roof's colour (the roofs' batch), never the stone's: no cream slab from above
 assert.ok(t.indices.length>0&&t.normals.every((v,i)=>Math.abs(v-[0,1,0][i%3]!)<1e-9),'the top: flat, in the roofs\' batch');
 for(let i=0;i<t.colors.length;i+=3)assert.deepEqual([t.colors[i],t.colors[i+1],t.colors[i+2]],[.2,.21,.22],'the top in the roof\'s colour');
 const ys=[];for(let i=1;i<b.positions.length;i+=3)ys.push(b.positions[i]!);
 assert.ok(Math.min(...ys)>=A.eave-1e-6&&Math.max(...ys)<=A.eave+A.height+A.cope.height+1e-6,'from the eave up, no lower');
 assert.ok(A.height*2.9>=5&&A.cope.height*2.9>=.8,'the attic about 6 px at d2 (2.9 px a metre at 362 m), the coping about 1 px');
 // every vertex inside the wall line (set back), the attic's at least `inset` less the coping's reach
 const inRing=(p:[number,number])=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i]!,q=ring[j]!;if((a[1]>p[1])!==(q[1]>p[1])&&p[0]<(q[0]-a[0])*(p[1]-a[1])/(q[1]-a[1])+a[0])c=!c;}return c;};
 for(let i=0;i<b.positions.length;i+=3)assert.ok(inRing([b.positions[i]!,b.positions[i+2]!]),'inside the bow\'s outline');
 assert.ok(A.inset-A.cope.out>=.25,'the coping still behind the wall face (no shelf past it)');
 const tones=new Set<string>();for(let i=0;i<b.colors.length;i+=3)tones.add(b.colors[i]!.toFixed(3));
 assert.deepEqual([...tones].sort(),[.5*A.tone,.5*A.cope.tone,.5*A.tone*A.shaft.panel,.5*A.tone*A.shaft.courseTone].map(v=>v.toFixed(3)).sort(),'attic (shafts, panels, string course) and coping tones only');
 assert.ok(A.shaft.panel>=.8&&A.shaft.courseTone>=.75,'faint: the shafts and course read, not stripes');
 assert.ok(A.tone<=.9&&A.tone>=.7&&A.cope.tone>A.tone,'a slightly darker stage under a lighter coping');
});

test('W53 C4: W52\'s cornice lift skips the attic (its own tone holds in every view); W51\'s cornice under it keeps it',()=>{
 const other=split(w52StandrewCore(HOUSE,FACADE_GLASS.stone,w53AtticZone())).other,c=[.03,.03,.03];
 const at=(y:number)=>k({code:other,at:[469.5,y,-156],n:[-1,0,-.06],eye:D2,c});
 assert.equal(at(WAVERLEY_W53_ATTIC.eave+1),1,'the attic face: no lift');
 assert.ok(at(WAVERLEY_W53_ATTIC.eave-.3)>1.3,'the cornice under it: W52\'s lift as before');
 const plain=split(w52StandrewCore(HOUSE,FACADE_GLASS.stone)).other;
 assert.ok(k({code:plain,at:[469.5,WAVERLEY_W53_ATTIC.eave+1,-156],n:[-1,0,-.06],eye:D2,c})>1.3,'without the skip it would be lifted');
});

// the attic's own factor at a dark stone (no ease): W52's lift, then the bow's curve and the band's lift, then the edge-on shade
const ss=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const bandAt=(eye:number[],at:number[])=>{const d=Math.hypot(eye[0]!-at[0]!,eye[1]!-at[1]!,eye[2]!-at[2]!),P=WAVERLEY_W52_D2.band;return ss(P[0],P[1],d)*(1-ss(P[2],P[3],d));};
const atticK=(w52:number,n:number[],eye:number[],at:number[])=>{const B=WAVERLEY_W53_BOW,cv=B.curve[0]+(B.curve[1]-B.curve[0])*ss(B.curveZ[0],B.curveZ[1],n[2]!),K=cv*(1+(B.atticLift-1)*bandAt(eye,at));
 const v=[eye[0]!-at[0]!,eye[1]!-at[1]!,eye[2]!-at[2]!],l=Math.hypot(...v),vd=Math.abs((n[0]!*v[0]!+n[1]!*v[1]!+n[2]!*v[2]!)/l);return w52*K*(B.grazeTone+(1-B.grazeTone)*ss(B.graze[0],B.graze[1],vd));};
test('W53 C4: the attic lit as W52 lights the walls, then the bow\'s curve, the band\'s lift and the edge-on shade, every view',()=>{
 const L=WAVERLEY_W52_STANDREW,at:[number,number,number]=[469.5,WAVERLEY_W53_ATTIC.eave+1,-156],v=.03,roll=L.lift/(1+v*L.lift/L.knee);
 for(const eye of [D2,[415,300,600],[450,40,-40]] as [number,number,number][]){
  const sh=k({code:W53.other,at,n:[-1,0,-.06],lit:0,eye,c:[v,v,v]}),lit=k({code:W53.other,at,n:[.12,0,.99],lit:.8,eye,c:[v,v,v]});
  assert.ok(Math.abs(sh-atticK(roll,[-1,0,-.06],eye,at))<1e-3,`a face out of the sun toward d2: ${sh.toFixed(3)}`);
  assert.ok(Math.abs(lit-atticK(L.liftLit,[.12,0,.99],eye,at))<1e-3,`a sunlit face: ${lit.toFixed(3)}`);}
 assert.equal(k({code:W53.other,at,n:[-1,0,-.06],lit:0,day:0}),1,'night');
 assert.equal(k({code:W53.other,at:[469.5,WAVERLEY_W53_ATTIC.eave-.3,-156],n:[-1,0,-.06],lit:0,eye:[450,40,-40]}),1,'the cornice under it (out of the band): none');
});

test('W53 C4 pass 2: no edge-on sliver at the attic\'s south end (W52\'s lift skips the whole bow\'s attic); the bow reads round; pale portico and attic at d2, dark gaps',()=>{
 const B=WAVERLEY_W53_BOW,end:[number,number,number]=[476.6,WAVERLEY_W53_ATTIC.eave+1.5,-150.4],n:[number,number,number]=[.12,0,.99]; // MEASURED: the x 461 sliver's face (Node raycast from d2)
 const w52=split(w52StandrewCore(HOUSE,FACADE_GLASS.stone,w53AtticZone())).other;
 assert.equal(k({code:w52,at:end,n,lit:.8,eye:D2}),1,'W52\'s x2.8 cornice lift: none on the south end');
 const v=[D2[0]-end[0],D2[1]-end[1],D2[2]-end[2]],vd=Math.abs((n[0]*v[0]+n[2]*v[2])/Math.hypot(...v));assert.ok(vd<B.graze[1],`seen edge-on from d2 (|n.v| ${vd.toFixed(2)})`);
 const e=k({code:W53.other,at:end,n,lit:.8,eye:D2}),face=k({code:W53.other,at:[469.5,end[1],-156],n:[-.77,0,.63],lit:.8,eye:D2});
 assert.ok(e<face*.8,`the end face ${e.toFixed(2)} under the front's ${face.toFixed(2)}`);
 // across the facets: the sun side lighter, the far side darker (the walls' program, the portico's gaps excluded: a shaft)
 const shaft=(nz:number)=>k({at:POR,n:[-Math.sqrt(1-nz*nz),0,nz],uv:[3+PIER[0],5+PIER[1]],eye:[415,300,600]});
 assert.ok(shaft(.92)/shaft(-.27)>=1.3,`lit facet over shaded ${(shaft(.92)/shaft(-.27)).toFixed(2)}`);
 let prev=0;for(let z=-.3;z<=.95;z+=.05){const o=shaft(z);assert.ok(o>=prev-1e-9,`graded at n.z ${z.toFixed(2)}`);prev=o;}
 // at d2: the stone between the gaps lifted, the gaps not (their ratio grows by porLift)
 const st=k({at:POR,n:[-1,0,-.06],uv:[3+PIER[0],5+PIER[1]]}),gap=k({at:POR,n:[-1,0,-.06]});
 assert.ok(Math.abs(st/gap/(1/WAVERLEY_W53_STANDREW.gap)-B.porLift)<1e-3,`shaft over gap ${(st/gap).toFixed(2)}`);
 // the lift eases out: a pale stone (display 170) is not lifted
 const pv=lin(170);assert.ok(disp(pv*k({at:POR,n:[-1,0,-.06],uv:[3+PIER[0],5+PIER[1]],c:[pv,pv,pv]}))<=172,'no cream');
 assert.ok(B.curve[0]>=.8&&B.curve[1]<=1.25,'a gentle gradient');
});

test('W53 C4: at d2 the cornice out of the sun takes `ret` (the band breaks where the ranges step); the lit cornice none',()=>{
 const S=WAVERLEY_W53_STANDREW,c=(o:O)=>k({code:W53.other,at:[412,29.7,-156.8],...o});
 assert.ok(Math.abs(c({n:[-.95,0,-.3],lit:0})-S.ret)<1e-3,`a return's cornice ${c({n:[-.95,0,-.3],lit:0}).toFixed(3)}`);
 assert.ok(disp(lin(122)*S.ret)<=85,'the return\'s cornice (MEASURED 122) near its shaded wall (60-80)');
 assert.equal(c({n:[-.3,0,.95],lit:.38}),1,'a lit front: as BASE');
 assert.equal(c({n:[-.95,0,-.3],lit:0,eye:[450,40,-40]}),1,'not at the panorama\'s distance');
 assert.equal(c({n:[-.95,0,-.3],lit:0,at:[412,22,-156.8]}),1,'not below W52\'s 24 m (the monuments\' walls)');
 assert.equal(c({n:[-.95,0,-.3],lit:0,day:0}),1,'night');
 {const L=WAVERLEY_W52_STANDREW,at=[469.5,WAVERLEY_W53_ATTIC.eave+1,-156];assert.ok(Math.abs(c({n:[-1,0,-.06],lit:0,at:at as [number,number,number]})-atticK(L.lift/(1+.03*L.lift/L.knee),[-1,0,-.06],D2,at))<1e-3,'not the attic: its own factor, no `ret`');}
});

test('W53 C4: at d2 the lower ranges\' spandrels take `bay` and the piers `pier` (capped), the glass none; not near or far',()=>{
 const S=WAVERLEY_W53_STANDREW,pier=(d:number)=>{const v=lin(d);return disp(v*k({c:[v,v,v],uv:[3+PIER[0],5+PIER[1]]}));};
 assert.ok(Math.abs(k({})-S.bay)<1e-3,`a spandrel ${k({}).toFixed(3)}`);
 assert.equal(k({uv:[3+GLASS[0],5+GLASS[1]]}),1,'the glass');
 assert.ok(Math.abs(k({uv:[3+PIER[0],5+PIER[1]]})-S.pier)<1e-3,'a pier');
 assert.ok(pier(80)-80>=6,`a mid pier 80 to ${pier(80).toFixed(0)}: lighter`);
 assert.ok(pier(140)>140&&pier(140)<=150,`a lit pier 140 to ${pier(140).toFixed(0)}: a little lighter`);
 assert.ok(Math.abs(pier(200)-200)<.5,'a pier over the cap (display 154): as BASE (never cream)');
 let prev=0;for(let d=5;d<=250;d+=5){const o=pier(d);assert.ok(o>prev,`monotonic at ${d} (no flat plateau)`);prev=o;}
 // sa1: the median held (pier and spandrel shares of a bay, MEASURED FACADE_GLASS.stone): display mean factor about 1
 const col=g1!-g0!+2*WAVERLEY_W51_STANDREW.margin,glassShare=(g1!-g0!)*(v1!-v0!),m=(1-col)*Math.pow(S.pier,1/2.2)+(col-glassShare)*Math.pow(S.bay,1/2.2)+glassShare;
 assert.ok(m>=.98&&m<=1.06,`display mean factor ${m.toFixed(3)}`);
 for(const eye of [[415,30,-10],[415,300,600]] as [number,number,number][]){assert.equal(k({eye}),1,'the panorama (140 m), the overview and Mound views (700 m and more)');assert.equal(k({eye,uv:[3+PIER[0],5+PIER[1]]}),1,'piers too');}
 assert.ok(S.bay>=.6,'deeper, not black');
});

test('W53 C4: at d2 the upper block\'s stone lifted (display 48 to about 65), rolled off so nothing goes cream; glass as BASE',()=>{
 const S=WAVERLEY_W53_STANDREW,up=(d:number)=>{const v=lin(d);return disp(v*k({at:UPPER,n:[-.95,0,-.3],c:[v,v,v],uv:[3+PIER[0],5+PIER[1]],top:100}));};
 assert.ok(up(48)>=62&&up(48)<=80,`48 to ${up(48).toFixed(0)} (R-wv3-d2's upper block 75; a pier, with the band's pier factor)`);
 assert.ok(up(94)<=125,`94 to ${up(94).toFixed(0)}`);
 let prev=0;for(let d=5;d<=250;d+=5){const o=up(d);assert.ok(o>prev,`monotonic at ${d}`);prev=o;}
 assert.equal(k({at:UPPER,n:[-.95,0,-.3],uv:[3+GLASS[0],5+GLASS[1]]}),1,'the glass');
 assert.ok(Math.abs(k({at:[414.5,S.upperFrom-.5,-157.7],n:[-.95,0,-.3],uv:[3+PIER[0],5+PIER[1]]})-S.pier)<1e-3,'the lower range under it: the band\'s pier factor only, no upper lift');
});

test('W53 C4: at d2 the stone toward the photo\'s grey-buff (blue/red .64 toward .84), luma kept; night, roofs and the Governor\'s House none',()=>{
 const c=[lin(80),lin(70),lin(51)],o=run({code:W53.other,c}),br=(x:number[])=>disp(x[2]!)/disp(x[0]!);
 assert.ok(Math.abs(luma(o)/luma(c)-1)<1e-3,'luma kept (a lit cornice, no other factor)');
 {const w=run({c,uv:[3+STONE[0],5+STONE[1]]});assert.ok(br(w)>=.76&&br(w)<=.88,`the walls' stone too: ${br(w).toFixed(2)}`);}
 assert.ok(br(o)>=.76&&br(o)<=.88,`blue/red ${br(c).toFixed(2)} to ${br(o).toFixed(2)} (photo .84)`);
 assert.deepEqual(run({c,uv:[3+GLASS[0],5+GLASS[1]]}).map(v=>+v.toFixed(6)),c.map(v=>+v.toFixed(6)),'the glass as BASE');
 for(const [code,name] of [[W53.walls,'walls'],[W53.other,'other']] as const){
  assert.deepEqual(run({code,c,day:0,at:POR}),c,`${name}: night`);
  assert.deepEqual(run({code,c,n:[0,1,0],at:POR}),c,`${name}: a roof`);
  assert.deepEqual(run({code,c,at:[320,30,-140]}),c,`${name}: the Governor's House`);
  assert.deepEqual(run({code,c,at:[489,30,-180]}),c,`${name}: east of the box`);}
 assert.ok(CITY_TEXTURES.stone.tile[1]>0&&WAVERLEY_W52_D2.band[1]<=362&&WAVERLEY_W52_D2.band[2]>=362,'d2 (362 m) inside W52\'s band');
});
