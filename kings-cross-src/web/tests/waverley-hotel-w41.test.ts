// Wave 41 hotel (F1, F6; both frontage baselines 9aad319c; R-wv2-b): by day the Balmoral's west face to the Mound graded storey by storey,
// the upper storeys a lit honey over darker lower floors, and its south side face parted into bays in shading.
import assert from 'node:assert/strict';
import test from 'node:test';
import {BALMORAL_W41 as B,balmoralHotel41,southEdgeW41} from '../src/waverley-hotel-w41.ts';
import {BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import extra from '../src/data/waverley-frontage-extra.json' with {type:'json'};
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const P=60;// any street level: the rule reads heights over it
const bay=BALMORAL_LEVELS.bay,south=southEdgeW41(extra.balmoralBody.ring.map(q=>[q[0]!,q[1]!] as [number,number]),bay);
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=(c:readonly number[])=>{const s=c.map(v=>Math.pow(Math.max(v,0),1/2.2)),[r,g,b]=s as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b);
 return mx===r?60*(((g-b)/(mx-mn)+6)%6):mx===g?60*((b-r)/(mx-mn)+2):60*((r-g)/(mx-mn)+4);};
const strip=(t:string,tag:string)=>t.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');
const day=(kind:'paint'|'facade',albedo:readonly number[],n:readonly number[],at:readonly number[],sky=.7)=>{DERIVATIVES.width=.002;
 const vars:Record<string,Value>={diffuseColor:[...albedo,1],vNormal:[...n],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[...at],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
 new Glsl('').run(strip(balmoralHotel41('1.0',kind,{P,bay,south}),'balmoral-hotel-41').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
const tan=[.2,.15,.1],west=[-1,0,0],north=[0,0,-1],southN=[0,0,1];
// a point on the west face (x 25, the face runs x 22-37) and one s m along the south edge, just proud of it
const onWest=(h:number)=>[25,P+h,-110];
const onSouth=(s:number,h:number)=>[south.a[0]+south.d[0]*s+south.d[1]*.2,P+h,south.a[1]+south.d[1]*s-south.d[0]*.2];

test('wave 41: the south edge is the body\'s long station-side face, in the facade\'s bay units',()=>{
 assert.ok(south.len>50&&south.len<56,`its length ${south.len.toFixed(1)}`);
 assert.ok(south.u>15&&south.u<17,`its u at the east end ${south.u.toFixed(3)}`);
 assert.ok(south.d[0]<-.9,'it runs west from the North Bridge end');
});

test('wave 41 F1/F6: the Mound face\'s upper storeys a lit honey over its lower floors, by day only',()=>{
 for(const kind of ['facade','paint'] as const){
  const lo=day(kind,tan,west,onWest(12)),up=day(kind,tan,west,onWest(20)),ground=day(kind,tan,west,onWest(5));
  assert.ok(luma(lo)/luma(tan)>1.12&&luma(lo)/luma(tan)<1.3,`${kind}: the lower floors a little lighter (${(luma(lo)/luma(tan)).toFixed(3)})`);
  assert.ok(luma(up)>1.2*luma(lo),`${kind}: the upper storeys lighter than the lower (${(luma(up)/luma(lo)).toFixed(3)})`);
  assert.ok(Math.abs(hue(up)-hue(tan))<3&&Math.abs(hue(lo)-hue(tan))<3,`${kind}: the hue held within 3 degrees, not swung to gold (${hue(tan).toFixed(1)} -> ${hue(lo).toFixed(1)}, ${hue(up).toFixed(1)})`);
  assert.deepEqual(ground,tan,`${kind}: the ground floor and mezzanine kept`);
  assert.deepEqual(day(kind,tan,west,onWest(24.5)),tan,`${kind}: the frieze under the cornice kept`);
  assert.deepEqual(day(kind,tan,north,[25,P+20,-130]),tan,`${kind}: the street fronts kept`);
  for(const g of [[.02,.02,.025],[.6,.58,.52],[.08,.09,.1]])assert.deepEqual(day(kind,g,west,onWest(20)),g,`${kind}: glass, sash and slate ${g} kept`);
  assert.deepEqual(day(kind,tan,west,onWest(20),.05),tan,`${kind}: not at night`);
 }
});

test('wave 41 F6: the Mound face\'s gables and attic lifted with its storeys and a little yellower, slate and lead kept',()=>{
 for(const kind of ['facade','paint'] as const){
  const pink=[.2,.16,.135],g=day(kind,pink,west,onWest(30));
  assert.ok(luma(g)/luma(pink)>1.1&&luma(g)/luma(pink)<1.3,`${kind}: the gable stone lifted (${(luma(g)/luma(pink)).toFixed(3)})`);
  assert.ok(hue(g)>hue(pink)+1,`${kind}: toward the photo's hue (${hue(pink).toFixed(1)} -> ${hue(g).toFixed(1)})`);
  assert.deepEqual(day(kind,pink,north,[25,P+30,-130]),pink,`${kind}: the street fronts' gables kept`);
  assert.deepEqual(day(kind,pink,west,onWest(42)),pink,`${kind}: nothing over the stacks`);
  for(const c of [[.06,.065,.07],[.14,.15,.16],[.02,.02,.025]])assert.deepEqual(day(kind,c,west,onWest(30)),c,`${kind}: slate, lead and glass ${c} kept`);
  assert.deepEqual(day(kind,pink,west,onWest(30),.05),pink,`${kind}: not at night`);
 }
});

test('wave 41 F1: the south side face parted into bays: projections with a lit cheek between darker recesses, joints between windows',()=>{
 for(const kind of ['facade','paint'] as const){
  const row=[] as number[];for(let s=0;s<south.len;s+=bay/8)row.push(luma(day(kind,tan,southN,onSouth(s,17))));
  const k=row.map(v=>v/luma(tan));
  const pav=k.filter(v=>Math.abs(v-B.south.bay)<.01).length,rec=k.filter(v=>Math.abs(v-B.south.recess)<.01).length,lit=k.filter(v=>Math.abs(v-B.south.lit)<.01).length;
  assert.ok(pav>=3*8&&rec>=3*8&&lit>=3,`${kind}: projections ${pav}, recesses ${rec} and cheeks ${lit} samples along the face`);
  assert.ok(B.south.bay>B.south.recess&&B.south.reveal.k<.9*B.south.recess,'a projection lighter than a recess, its far reveal in shade');
  const reveal=k.filter(v=>Math.abs(v-B.south.reveal.k)<.01).length;assert.ok(reveal>=3,`${kind}: far reveals ${reveal}`);
  assert.ok(k.reduce((s,v)=>s+v,0)/k.length>=1,`${kind}: the face no darker on the mean`);
  // every change of tone falls on a joint between windows (an integer facade u), never across a window (u + 0.5)
  for(let i=1;i<row.length;i++)if(Math.abs(row[i]!-row[i-1]!)>1e-6){const u=south.u+(i-.5)*bay/8/bay;
   const pos=((u-B.south.u0)%B.south.period+B.south.period)%B.south.period;
   assert.ok(Math.abs(pos-Math.round(pos))<.1||Math.abs(pos-(B.south.pav-B.south.cheek))<.1||Math.abs(pos-(B.south.period-B.south.reveal.share))<.1,`${kind}: a tone edge at u ${u.toFixed(2)} off the joints`);}
  assert.deepEqual(day(kind,tan,southN,onSouth(20,5)),tan,`${kind}: under the balcony kept`);
  assert.deepEqual(day(kind,tan,southN,[south.a[0]-30,P+17,south.a[1]+20]),tan,`${kind}: other south-facing walls kept`);
  assert.deepEqual(day(kind,tan,southN,onSouth(20,17),.05),tan,`${kind}: not at night`);
 }
});

test('wave 41 pass 2: each bay cheek\'s west face sun-lit stone, off the storey lift; nothing else facing that way lit',()=>{
 for(const kind of ['facade','paint'] as const){
  const d=[south.d[0],0,south.d[1]],s=(B.south.u0+B.south.pav-south.u)*bay,at=(off:number,h:number)=>[south.a[0]+south.d[0]*s+south.d[1]*off,P+h,south.a[1]+south.d[1]*s-south.d[0]*off];
  for(const h of [12,20]){const c=day(kind,tan,d,at(B.fin.proud/2,h));assert.ok(luma(c)/luma(tan)>.85*B.fin.lit&&luma(c)/luma(tan)<B.fin.lit,`${kind}: the cheek at ${h} m lit (${(luma(c)/luma(tan)).toFixed(3)})`);}
  {const w=day(kind,tan,d,at(3,20));assert.ok(luma(w)/luma(tan)<B.fin.lit-.3,`${kind}: a west-facing wall off the cheek's place not given the cheek's light (${(luma(w)/luma(tan)).toFixed(3)})`);}
  assert.deepEqual(day(kind,tan,d,at(B.fin.proud/2,5)),tan,`${kind}: under the balcony kept`);
  assert.deepEqual(day(kind,tan,d,at(B.fin.proud/2,20),.05),tan,`${kind}: not at night`);
 }
});

test('wave 41 pass 3: the side face\'s windows keep their dark: west-facing jambs off the cheeks unlit, glass never lifted by the bays',()=>{
 for(const kind of ['facade','paint'] as const){
  const d=[south.d[0],0,south.d[1]];
  // a jamb or pilaster side mid-projection (a window bay from the cheek), facing west as a cheek does
  const s=(B.south.u0+1-south.u)*bay,at=[south.a[0]+south.d[0]*s+south.d[1]*.2,P+12,south.a[1]+south.d[1]*s-south.d[0]*.2];
  const j=day(kind,tan,d,at);assert.ok(luma(j)/luma(tan)<1.5,`${kind}: a jamb off the cheeks not lit as one (${(luma(j)/luma(tan)).toFixed(3)})`);
  // the glass along the face never lighter than its albedo
  const glass=[.02,.024,.03];
  for(let x=0;x<south.len;x+=bay/4){const g=day(kind,glass,southN,onSouth(x,12));assert.ok(luma(g)<=luma(glass)+1e-9,`${kind}: glass at ${x.toFixed(1)} m not lifted (${(luma(g)/luma(glass)).toFixed(3)})`);}
 }
});
