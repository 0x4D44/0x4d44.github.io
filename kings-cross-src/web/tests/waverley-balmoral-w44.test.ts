// Wave 44 Balmoral relief and stone (F1, F6; both frontage baselines d9e12bbb; R-wv2-a2, R-wv2-b): the street fronts' storey cornices stand
// out over shaded soffits, the upper windows' reveals read deep, a hard shadow band under each storey cornice, the Mound's south bays over a
// shaded recess, and the street stone redder against the road.
import assert from 'node:assert/strict';
import test from 'node:test';
import {BALMORAL_W44_COURSE as K,BALMORAL_W44_TONE as T,balmoralToneW44,streetCoursesW44} from '../src/waverley-balmoral-w44.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W43_TONE} from '../src/waverley-balmoral-w43.ts';
import {Batch,rgb} from '../src/materials.ts';
import {southEdgeW41} from '../src/waverley-hotel-w41.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import extra from '../src/data/waverley-frontage-extra.json' with {type:'json'};
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const strip=(t:string,tag:string)=>t.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const body=extra.balmoralBody.ring.map(q=>[q[0]!,q[1]!] as [number,number]),south=southEdgeW41(body,L.bay);

test('wave 44 F1: on every street edge three storey cornices 0.7 m proud over a cyma and shaded soffits, a modillion row under the first floor\'s',()=>{
 const b=new Batch({colored:true}),edges=streetCoursesW44(b,body,{P:0,cornice:rgb(BALMORAL_COLOURS.cornice),shade:rgb(BALMORAL_COLOURS.headShade)}),M=K.modillions,mods=streetCoursesW44.modillions;
 assert.ok(edges>=10,`${edges} street edges`);
 assert.ok(mods>=60,`${mods} modillions under the first-floor cornice`);
 assert.equal(b.indices.length/3,edges*K.levels.length*8+mods*8,'a front, a top, a soffit and a cyma per course per edge; a front, a foot and two sides per modillion');
 assert.ok(b.indices.length/3<=1500,`${b.indices.length/3} triangles (allocation 2,000)`);
 // pass 4 (the p1 LAND score): a projecting cyma and a modillion row of about 0.3-0.4 m
 const depth=K.to-M.inset-.3;assert.ok(K.to>=.7&&K.from<.3&&depth>=.3&&depth<=.4&&K.cyma>=.25,`the corona ${K.to} m proud, the modillions ${depth.toFixed(2)} m deep, the cyma ${K.cyma} m`);
 const shade=rgb(BALMORAL_COLOURS.headShade),ys=K.levels.flatMap(l=>[l+.22,l+.22-K.h,l,l-K.cyma,...l===M.level?[l+.22-K.h-M.h]:[]]);let soffits=0,cyma=0;
 for(let i=0;i<b.count;i++){const y=b.positions[3*i+1]!,ny=b.normals[3*i+1]!,c=[0,1,2].map(k=>b.colors[3*i+k]!),dark=c.every((v,k)=>v===shade[k]);
  assert.ok(ys.some(v=>Math.abs(y-v)<1e-6),`at a course (y ${y.toFixed(3)})`);
  if(dark){soffits++;assert.ok(ny<-.99,'only the soffits in the head shade');}
  if(ny<-.6&&ny>-.8)cyma++;}
 assert.equal(soffits,edges*K.levels.length*4);assert.equal(cyma,edges*K.levels.length*4,'a cyma under every course');
 const built=buildWaverleyScene({lighting:false});
 try{const fr=built.group.getObjectByName('waverley-frontage')!.userData.frontage,[h0,h1]=fr.hotelPaint as [number,number];
  assert.ok(h1-h0>b.count,'inside the hotel\'s paint range (its day and night rules)');}finally{built.dispose();}
});

const tone=(kind:'facade'|'paint'|'tower',albedo:readonly number[],n:readonly number[],o:{sky?:number;y?:number;x?:number;own?:number;e?:number[];at?:number[];far?:number}={})=>{DERIVATIVES.width=.002;
 const span=L.below+L.cornice,vars:Record<string,Value>={cameraPosition:(o.at??[0,0,0]).map((v,i)=>v+(i===2?-(o.far??0):0)),vViewPosition:[0,0,-(o.far??0)],diffuseColor:[...albedo,1],totalEmissiveRadiance:[...(o.e??[0,0,0])],balmoral42Own:o.own??0,vNormal:[...n],viewMatrix:I4,
  vMapUv:[20.5+(o.x??1.6)/L.bay,((o.y??14.5)+L.below)/span],sky:[o.sky??.7,o.sky??.7,o.sky??.7]};
 new Glsl('').run(strip(balmoralToneW44('1.0',kind,{below:L.below,cornice:L.cornice,bay:L.bay,south}),'balmoral-tone-44').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});
 if(o.e)o.e.splice(0,3,...(vars.totalEmissiveRadiance as number[]));return (vars.diffuseColor as number[]).slice(0,3);};
const tan=[.13,.1,.075],north=[0,0,-1],east=[1,0,0],westN=[-1,0,0];

test('wave 44 F1: inside each upper street window the reveal\'s shade under the head and in the right jamb, hard-edged; the rest kept',()=>{
 const R=T.reveal,red=(n:readonly number[])=>tone('facade',tan,n,{y:-5,x:0});
 assert.ok(R.k<=.3&&R.head>=.45&&R.jamb>=.3&&R.open<=.9,'pass 2: a reveal that reads at native size (0.38 over 0.42 m read only at 4x)');
 for(const [sill,hw,head] of R.rows)for(const n of [north,east]){const base=luma(red(n)),at=(y:number,x:number)=>luma(tone('facade',tan,n,{y,x}))/base;
  assert.ok(Math.abs(at(head-.05,0)-R.k)<.01,`${n}: under the head at ${head} m (${at(head-.05,0).toFixed(3)})`);
  assert.ok(Math.abs(at(head-R.head+.05,0)-R.k)<.01&&Math.abs(at(head-R.head-.05,0)-R.open)<1e-3,`${n}: ${R.head} m deep at ${head} m, hard`);
  assert.ok(Math.abs(at((sill+head)/2-.4,hw-.05)-R.k)<.01&&Math.abs(at((sill+head)/2-.4,hw-R.jamb-.05)-R.open)<1e-3,`${n}: the right jamb ${R.jamb} m`);
  assert.ok(Math.abs(at((sill+head)/2-.4,-hw+.05)-R.open)<1e-3,`${n}: the rest of the opening at ${R.open}`);
  assert.ok(Math.abs(at(head-.05,hw+.05)-1)<1e-6&&Math.abs(at(head+.05,0)-1)<1e-6,`${n}: nothing outside the opening at ${head} m`);}
 for(const [,,head] of R.rows)assert.ok(Math.abs(luma(tone('facade',tan,westN,{y:head-.05,x:0}))/luma(tone('facade',tan,westN,{y:-5,x:0}))-1)<1e-6,'not on the Mound face');
 assert.ok(Math.abs(luma(tone('facade',tan,north,{y:11.75,x:0,own:1}))/luma(red(north))-1)<1e-6,'not on wave 42\'s redraws');
 assert.deepEqual(tone('facade',tan,north,{y:11.75,x:0,sky:.05}),tan,'not at night');
 // the sky in the glass shaded too, by day only
 const sky=[.05,.06,.07],e=(y:number,s=.7)=>{const v=[...sky];tone('facade',tan,north,{y,x:0,e:v,sky:s});return v;};
 assert.ok(Math.abs(luma(e(11.75))/luma(sky)-R.k)<.01,`the glass under the head ${(luma(e(11.75))/luma(sky)).toFixed(3)}`);
 assert.ok(Math.abs(luma(e(10.0))/luma(sky)-R.open)<1e-3,'the glass below at the opening\'s tone');assert.deepEqual(e(11.75,.05),sky,'not at night');
});

test('wave 44 F1: under each storey cornice of the street fronts a hard shadow band; not on the Mound face nor at night',()=>{
 const B=T.bands;assert.ok(B.k<=.7&&B.h>=.4,`a hard band at most ${B.k} of the stone, ${B.h} m deep`);assert.deepEqual([...B.at].slice(1),[...K.levels],'under the sill courses that carry the coronas, and the balcony band');
 for(const y of B.at){const at=(yy:number)=>luma(tone('facade',tan,north,{y:yy,x:1.9}))/luma(tone('facade',tan,north,{y:-5,x:1.9}));
  assert.ok(Math.abs(at(y-.05)-B.k)<.01&&Math.abs(at(y-B.h+.05)-B.k)<.01,`${B.h} m under ${y} m at ${B.k} (${at(y-.05).toFixed(3)})`);
  assert.ok(Math.abs(at(y-B.h-.05)-1)<1e-6&&Math.abs(at(y+.05)-1)<1e-6,`hard edges at ${y} m`);
  assert.ok(Math.abs(luma(tone('facade',tan,westN,{y:y-.05,x:1.9}))/luma(tone('facade',tan,westN,{y:-5,x:1.9}))-1)<1e-6,'not on the Mound face');}
 assert.deepEqual(tone('facade',tan,north,{y:12.7,x:1.9,sky:.05}),tan,'not at night');
});

test('wave 44 F1: from the Mound the south elevation\'s canted bay fronts turned from the light; the recess, splays, other faces and the night kept',()=>{
 const sN=[south.d[1],0,-south.d[0]],at=(off:number)=>[south.a[0]+south.d[0]*20+sN[0]!*off,60,south.a[1]+south.d[1]*20+sN[2]!*off];
 const s=(n:readonly number[],off:number,y=14.5,sky=.7)=>luma(tone('facade',tan,n,{y,x:1.9,at:at(off),sky}))/luma(tan);
 assert.ok(sN[2]!>.8,'the south edge faces south');
 assert.ok(T.south.k<=.6,'pass 4: at 0.7 the Mound box fell only 3 luma');
 assert.ok(Math.abs(s(sN,1.4)-T.south.k)<1e-3,`a bay front ${s(sN,1.4).toFixed(3)}`);
 // pass 5: eased far off (the overview's eye 633 m away), full from the Mound's (389-433 m)
 const sf=(far:number)=>luma(tone('facade',tan,sN,{y:14.5,x:1.9,at:at(1.4),far}))/luma(tan);
 assert.ok(Math.abs(sf(433)-T.south.k)<1e-3,`full at the Mound's 433 m (${sf(433).toFixed(3)})`);
 assert.ok(Math.abs(sf(633)-T.south.farK)<1e-3&&T.south.farK>=.8,`eased at the overview's 633 m (${sf(633).toFixed(3)})`);
 assert.ok(Math.abs(s(sN,0)-1)<1e-6,'the recess kept');
 const splay=[sN[0]!+south.d[0],0,sN[2]!+south.d[1]],l=Math.hypot(splay[0]!,splay[2]!);
 assert.ok(Math.abs(s(splay.map(v=>v/l),.7)-1)<1e-6,'a splay kept');
 assert.ok(Math.abs(s(sN,1.4,6)-1)<1e-6&&Math.abs(s(sN,1.4,L.cornice-1)-1)<1e-6,'only between the bays\' foot and top');
 assert.ok(Math.abs(s(sN,1.4,14.5,.05)-1)<1e-6,'not at night');
});

test('wave 44 F6: the street stone a little redder at its luma (pass 4: r/g and r/b x1.01, eased back from x1.044); glass, Mound, roofs, night kept',()=>{
 const gam=(x:readonly number[],i:number,j:number)=>Math.pow(x[i]!/x[j]!,1/2.2);
 for(const kind of ['paint','tower','facade'] as const)for(const n of [north,east]){const c=tone(kind,tan,n,{y:-5});
  assert.ok(Math.abs(gam(c,0,1)/gam(tan,0,1)-1.01)<.004&&Math.abs(gam(c,0,2)/gam(tan,0,2)-1.01)<.004,`${kind} ${n}: r/g x${(gam(c,0,1)/gam(tan,0,1)).toFixed(3)}, r/b x${(gam(c,0,2)/gam(tan,0,2)).toFixed(3)}`);
  assert.ok(Math.abs(luma(c)/luma(tan)-1)<.005,`${kind} ${n}: its luma held`);}
 assert.deepEqual(tone('paint',[.02,.022,.03],north,{y:-5}),[.02,.022,.03],'glass kept');
 assert.deepEqual(tone('paint',tan,westN,{y:-5}),tan,'the Mound face kept');
 assert.deepEqual(tone('paint',tan,[0,1,0],{y:-5}),tan,'a roof kept');
 assert.deepEqual(tone('paint',tan,north,{y:-5,sky:.05}),tan,'not at night');
});


test('wave 44 pass 5: the cornices\' bed mouldings take the street walls\' tint at their luma; flat soffits, upright faces and the night kept',()=>{
 const hue=(c:readonly number[])=>{const q=c.map(v=>Math.pow(Math.max(v,0),1/2.2)),[r,g,b]=q as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b);return 60*(((g-b)/(mx-mn)+6)%6);};
 const dress=[.53,.42,.27],k=Math.hypot(1,1.07),bedN=(h:readonly number[])=>[h[0]!/k,-1.07/k,h[2]!/k];
 // the wall's street tint: wave 43's (BALMORAL_W43_TONE.street) then this one's
 const wall=tone('paint',dress.map((v,i)=>v*BALMORAL_W43_TONE.street[i]!),north,{y:-5});
 for(const h of [north,east]){const c=tone('paint',dress,bedN(h),{y:-5}),plain=dress;
  assert.ok(Math.abs(hue(c)-hue(wall))<1,`${h}: the bed at the wall's hue (${hue(c).toFixed(1)} against ${hue(wall).toFixed(1)}; was ${hue(plain).toFixed(1)})`);
  assert.ok(hue(plain)-hue(wall)>3,'it was yellower than the wall');
  // the tint is normalised to keep a grey's luma; on the warm dressing it moves it by about 1% (the p5 capture MEASURED 58.6 -> 58.7)
  assert.ok(Math.abs(luma(c)/luma(plain)-1)<.02,`${h}: at its luma (${(luma(c)/luma(plain)).toFixed(4)})`);
  assert.deepEqual(tone('paint',dress,bedN(h),{y:-5,sky:.05}),dress,'not at night');}
 assert.deepEqual(tone('paint',dress,[0,-1,0],{y:-5}),dress,'a flat soffit kept');
 assert.deepEqual(tone('paint',dress,bedN(westN),{y:-5}),dress,'the Mound face kept');
 assert.deepEqual(tone('facade',dress,bedN(north),{y:-5}),dress,'the facade program untouched');
});

