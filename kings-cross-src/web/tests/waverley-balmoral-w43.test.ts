// Wave 43 Balmoral body and stone (F1, F6; both frontage baselines 38ed197f; R-wv2-b, R-wv2-a2): the south side elevation in canted bays,
// the street fronts' window heads shadowed, a slimmer pointed North Bridge corner cap, the Mound face honey-buff, the street fronts redder,
// the east end's door hoods in the wall's hue.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {BALMORAL_W43_SOUTH as S,BALMORAL_W43_TONE as T,NE_CAP_W43,balmoralToneW43,southBaysW43} from '../src/waverley-balmoral-w43.ts';
import {BALMORAL_LEVELS as L,NE_TURRET} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W41,southEdgeW41} from '../src/waverley-hotel-w41.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import extra from '../src/data/waverley-frontage-extra.json' with {type:'json'};
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=(c:readonly number[])=>{const s=c.map(v=>Math.pow(Math.max(v,0),1/2.2)),[r,g,b]=s as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b);
 return mx===r?60*(((g-b)/(mx-mn)+6)%6):mx===g?60*((b-r)/(mx-mn)+2):60*((r-g)/(mx-mn)+4);};
const strip=(t:string,tag:string)=>t.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const south=southEdgeW41(extra.balmoralBody.ring.map(q=>[q[0]!,q[1]!] as [number,number]),L.bay);

test('wave 43 F1: the south side elevation\'s bays stand 1.4 m proud on 45-degree splays, glazed front and splays, over wave 41\'s bays',()=>{
 const bays=southBaysW43(south,L.bay);
 assert.ok(bays.length>=3,`${bays.length} bays`);
 for(const b of bays){const u0=south.u+(b.s-b.w)/L.bay,q=(u0-BALMORAL_W41.south.u0)/BALMORAL_W41.south.period;
  assert.ok(Math.abs(q-Math.round(q))<1e-6&&Math.abs(2*b.w/L.bay-BALMORAL_W41.south.pav)<1e-6,`the bay at ${b.s.toFixed(1)} m is wave 41's projecting bay`);
  assert.ok(b.s-b.w>=.3&&b.s+b.w<=south.len-.3,'whole on the edge');}
 const built=buildWaverleyScene({lighting:false});
 try{const P=built.group.userData.frontage?.P??(built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number);
  const g=(built.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh).geometry,pos=g.getAttribute('position'),nor=g.getAttribute('normal'),uv=g.getAttribute('uv');
  const n=[south.d[1],-south.d[0]];
  const off=(i:number)=>(pos.getX(i)-south.a[0])*n[0]!+(pos.getZ(i)-south.a[1])*n[1]!,al=(i:number)=>(pos.getX(i)-south.a[0])*south.d[0]+(pos.getZ(i)-south.a[1])*south.d[1];
  for(const b of bays){
   const front:number[]=[],splay:number[]=[];
   for(let i=0;i<pos.count;i++){if(Math.abs(al(i)-b.s)>b.w+.01||off(i)<-.01||pos.getY(i)<P+S.foot-1e-3)continue;
    const nn=[nor.getX(i),nor.getZ(i)],dn=nn[0]!*n[0]!+nn[1]!*n[1]!;
    if(Math.abs(off(i)-S.d)<1e-3&&dn>.99)front.push(i);
    if(dn>.69&&dn<.72)splay.push(i);}
   assert.ok(front.length>=4,`a front ${S.d} m proud at ${b.s.toFixed(1)} m (${front.length} vertices)`);
   assert.ok(splay.length>=8,`two splays turned 45 degrees (${splay.length} vertices)`);
   const us=front.map(i=>uv.getX(i)),wins=[Math.min(...us),Math.max(...us)];
   assert.ok(Math.floor(wins[1]!-.5)-Math.ceil(wins[0]!-.5)+1===2,`two of the tile's windows on the front (u ${wins.map(v=>v.toFixed(2)).join('-')})`);
   for(const i of splay){const u=uv.getX(i);assert.ok(Math.abs(u-Math.floor(u)-.5)<.25,`each splay a window column (u ${u.toFixed(3)})`);}
   // pass 2: under the frieze (cornice - 1.6), so it runs on unbroken over the bay
   assert.ok(Math.max(...front.map(i=>pos.getY(i)))<=P+L.cornice-1.6-1e-3,'under the cornice frieze');}
 }finally{built.dispose();}
});

test('wave 43 F1: the North Bridge corner turret\'s cap slimmer and pointed on the same heights, a slight ogee',()=>{
 assert.equal(NE_CAP_W43.length,NE_TURRET.cap.length,'the same point count (triangles)');
 assert.equal(NE_CAP_W43.at(-1)![1],NE_TURRET.cap.at(-1)![1],'the tip where it was');
 assert.deepEqual(NE_CAP_W43.slice(0,2),NE_TURRET.cap.slice(0,2),'the ledge over the shaft kept');
 const bell=(c:readonly (readonly [number,number])[])=>Math.max(...c.filter(([,y])=>y>2.4).map(([r])=>r));
 assert.ok(bell(NE_CAP_W43)<=1.8&&bell(NE_TURRET.cap)>2.1,`the bell ${bell(NE_CAP_W43)} m (was ${bell(NE_TURRET.cap)})`);
 // pass 2: a slight ogee: the bell swells a little over its foot (no more than 0.2 m), then tapers without a second swell to the necking
 const up=NE_CAP_W43.filter(([,y])=>y>2.4&&y<6.9),k=up.findIndex(([r])=>r===bell(NE_CAP_W43));
 assert.ok(k>0&&bell(NE_CAP_W43)-up[0]![0]>.05&&bell(NE_CAP_W43)-up[0]![0]<=.2,'a slight swell over the foot');
 for(let i=k+1;i<up.length;i++)assert.ok(up[i]![0]<up[i-1]![0],`tapering at ${up[i]![1]} m`);
});

const P=60;
const tone=(kind:'facade'|'paint'|'tower',albedo:readonly number[],n:readonly number[],o:{sky?:number;y?:number;x?:number;paint?:number;own?:number;e?:number[];at?:number[]}={})=>{DERIVATIVES.width=.002;
 const span=L.below+L.cornice,vars:Record<string,Value>={cameraPosition:[...(o.at??[0,0,0])],vViewPosition:[0,0,0],diffuseColor:[...albedo,1],totalEmissiveRadiance:[...(o.e??[0,0,0])],balmoral42Paint:o.paint??0,balmoral42Own:o.own??0,vNormal:[...n],viewMatrix:I4,
  vMapUv:[20.5+(o.x??1.6)/L.bay,((o.y??13.5)+L.below)/span],sky:[o.sky??.7,o.sky??.7,o.sky??.7]};
 new Glsl('').run(strip(balmoralToneW43('1.0',kind,{below:L.below,cornice:L.cornice,bay:L.bay,south}),'balmoral-tone-43').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});
 if(o.e)o.e.splice(0,3,...(vars.totalEmissiveRadiance as number[]));return (vars.diffuseColor as number[]).slice(0,3);};
const tan=[.13,.1,.075],north=[0,0,-1],westN=[-1,0,0],glass=[.02,.022,.03];

test('wave 43 F6: the Mound face lifted to the photo\'s honey-buff at its hue; the street fronts redder at their luma; glass and night kept',()=>{
 for(const kind of ['facade','paint'] as const){const c=tone(kind,tan,westN);
  assert.ok(luma(c)/luma(tan)>1.2&&luma(c)/luma(tan)<1.35,`${kind}: the Mound face lifted (${(luma(c)/luma(tan)).toFixed(3)})`);
  assert.ok(Math.abs(hue(c)-hue(tan))<2,`${kind}: at its hue (${hue(tan).toFixed(1)} -> ${hue(c).toFixed(1)})`);}
 assert.deepEqual(tone('tower',tan,westN),tan,'the tower\'s west face not lifted');
 for(const kind of ['facade','paint','tower'] as const)for(const n of [north,[1,0,0]]){const c=tone(kind,tan,n);
  const rg=(x:readonly number[])=>Math.pow(x[0]!/x[1]!,1/2.2),rb=(x:readonly number[])=>Math.pow(x[0]!/x[2]!,1/2.2);
  assert.ok(rg(c)/rg(tan)>1.04&&rg(c)/rg(tan)<1.08&&rb(c)/rb(tan)>1.07&&rb(c)/rb(tan)<1.12,`${kind} ${n}: redder (R/G x${(rg(c)/rg(tan)).toFixed(3)}, R/B x${(rb(c)/rb(tan)).toFixed(3)})`);
  assert.ok(Math.abs(luma(c)/luma(tan)-1)<.01,`${kind} ${n}: its luma held`);}
 for(const n of [north,westN])assert.deepEqual(tone('paint',glass,n),glass,`${n}: glass kept`);
 for(const n of [north,westN])assert.deepEqual(tone('facade',tan,n,{sky:.05}),tan,`${n}: not at night`);
 assert.deepEqual(tone('paint',tan,[0,1,0]),tan,'a roof kept');
});

test('wave 43 F6: the east end\'s redrawn hoods and pediments in the wall\'s hue at their own luma',()=>{
 // the wall: the street fronts' stone (BALMORAL_W34.hue.street, linear) through wave 42's street tint
 const pale=[.62,.55,.42],wall=tone('facade',[150,136,117].map((v,i)=>Math.pow(v/255,2.2)*[1.13,.955,.92][i]!),north),c=tone('facade',pale,north,{paint:1,own:1}),plain=tone('facade',pale,north,{own:1});
 assert.ok(Math.abs(hue(c)-hue(wall))<1.5,`the hood ${hue(c).toFixed(1)} against the wall's ${hue(wall).toFixed(1)} (was ${hue(plain).toFixed(1)})`);
 assert.ok(hue(plain)-hue(wall)>5,'it was greyer-yellow than the wall');
 assert.ok(Math.abs(luma(c)/luma(plain)-1)<.01,'at its own luma');
 assert.deepEqual(tone('facade',pale,westN,{paint:1,own:1}),tone('facade',pale,westN,{own:1}),'the Mound\'s redraws kept');
});

test('wave 43 F1: on the street fronts each storey\'s head casts a hard shadow under it, its depth and strength the head\'s, by day',()=>{
 // pass 6: a hard-edged band (no gradient) as deep and wide as each storey's relief head throws
 const H=T.heads;
 for(const [top,hw,band,k] of H.rows){
  const mid=tone('facade',tan,north,{y:top-band-.3,x:0}),at=(y:number,x=0)=>luma(tone('facade',tan,north,{y,x}))/luma(mid);
  assert.ok(Math.abs(at(top-.02)-(1-k))<.01,`under the head at ${top} m ${at(top-.02).toFixed(3)} (strength ${k})`);
  assert.ok(Math.abs(at(top-band+.06)-(1-k))<.01,`full to the band's foot (${at(top-band+.06).toFixed(3)})`);
  assert.ok(Math.abs(at(top-band-.06)-1)<1e-6,'a hard edge: nothing just under the band');
  assert.ok(Math.abs(at(top-.02,hw-.03)-(1-k))<.01&&Math.abs(at(top-.02,hw+.03)-1)<1e-6,'as wide as the head, hard at its ends');
  assert.ok(Math.abs(luma(tone('facade',tan,westN,{y:top-.02,x:0}))/luma(tone('facade',tan,westN,{y:top-band-.3,x:0}))-1)<1e-6,'not on the Mound face');}
 assert.ok(H.rows[1]![2]>H.rows[3]![2]&&H.rows[3]![2]>H.rows[4]![2],'the pediments throw deeper than the hood and the archivolt');
 assert.ok(Math.abs(luma(tone('facade',tan,north,{y:4.2,x:0}))/luma(tone('facade',tan,north,{y:2.5,x:0}))-1)<1e-6,'the ground floor kept (wave 42 redraws it)');
 assert.deepEqual(tone('facade',tan,north,{y:11.78,x:0,sky:.05}),tan,'not at night');
 // the sky in the glass under the head shaded as the stone is, not at night
 const sky=[.05,.06,.07],e=(y:number,s=.7)=>{const v=[...sky];tone('facade',tan,north,{y,x:0,e:v,sky:s});return v;};
 assert.ok(Math.abs(luma(e(11.78))/luma(sky)-(1-H.rows[1]![3]))<.01,`the glass under the head ${(luma(e(11.78))/luma(sky)).toFixed(3)}`);
 assert.deepEqual(e(10.5),sky,'mid-window glass kept');assert.deepEqual(e(11.78,.05),sky,'not at night');
});

test('wave 43 pass 2: the south bays\' glass darker and warmer by day; the face\'s own windows, the street fronts and the night kept',()=>{
 const sky=[.05,.06,.07],sN=[south.d[1],0,-south.d[0]],at=(off:number)=>[south.a[0]+south.d[0]*20+sN[0]!*off,60,south.a[1]+south.d[1]*20+sN[2]!*off];
 const glassAt=(n:readonly number[],p:number[],s=.7)=>{const e=[...sky];tone('facade',tan,n,{y:10.5,x:0,e,sky:s,at:p});return e;};
 const bay=glassAt(sN,at(S.d));
 assert.ok(luma(bay)/luma(sky)<T.glass.k+.05&&luma(bay)/luma(sky)>T.glass.k-.1,`the bay glass ${(luma(bay)/luma(sky)).toFixed(3)} of its sky`);
 assert.ok(bay[0]!/bay[2]!>1.1*sky[0]!/sky[2]!,'warmer');
 assert.deepEqual(glassAt(sN,at(0)),sky,'the face\'s own windows kept');
 assert.deepEqual(glassAt(north,at(S.d)),sky,'a north face kept');
 assert.deepEqual(glassAt(sN,at(S.d),.05),sky,'not at night');
});
