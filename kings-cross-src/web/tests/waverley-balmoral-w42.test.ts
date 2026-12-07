// Wave 42 Balmoral body (F1, F6; both frontage baselines e20b453b; R-wv2-b, R-wv2-a2): from the Mound a dominant centre gable over broad
// end gables, the east end's ground floor varied, and by day the street fronts a red-brown stone and the Mound face mottled with soot.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import {BALMORAL_W42_GABLES,BALMORAL_W42_GROUND as G,BALMORAL_W42_TONE as T,BALMORAL_W42_UPPER as U,balmoralGroundW42,balmoralToneW42,balmoralUpperW42,ownedByW42,reliefOffW42,roofGablesW42} from '../src/waverley-balmoral-w42.ts';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {balmoralFacade22,balmoralFacade24,balmoralStone34} from '../src/waverley-frontage-tone.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,Sampler,type Value} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=(c:readonly number[])=>{const s=c.map(v=>Math.pow(Math.max(v,0),1/2.2)),[r,g,b]=s as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b);
 return mx===r?60*(((g-b)/(mx-mn)+6)%6):mx===g?60*((b-r)/(mx-mn)+2):60*((r-g)/(mx-mn)+4);};
const strip=(t:string,tag:string)=>t.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);

test('wave 42 F1: from the Mound the centre gable dominant, taller than the end gables, which are as broad as their bays',()=>{
 const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
 const fr=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=fr.P as number;
 const west=(fr.hotel.bayGables as {z:number;apex:number;canted:boolean;outline:[number,number][]}[]).filter(b=>b.canted).sort((a,b)=>b.z-a.z);
 assert.equal(west.length,3,'three canted gables on the Mound face');
 const [s,c,n]=west as [typeof west[0],typeof west[0],typeof west[0]],over=(g:typeof s)=>g.apex-P-L.cornice,hw=(g:typeof s)=>Math.max(...g.outline.map(([x])=>x));
 assert.ok(over(c)>=1.3*over(s)&&over(c)>=1.3*over(n),`the centre's head ${over(c).toFixed(2)} m over the cornice, the ends' ${over(s).toFixed(2)} and ${over(n).toFixed(2)}`);
 assert.ok(c.outline.filter(([x,y])=>x>0&&y>L.cornice).length>=12,'the centre a three-tier gable');
 assert.ok(hw(s)>=BALMORAL_W42_GABLES.ends.wide-1e-6&&hw(n)>=BALMORAL_W42_GABLES.ends.wide-1e-6,`the end gables ${hw(s).toFixed(2)} and ${hw(n).toFixed(2)} m to a side (were 3.4)`);
 assert.ok(hw(c)<hw(s),'the centre dominant by height, the ends the broad pavilions');
});

// the facade's ground storey: `map` the tile (the arch's glass at the bay's centre, walling at its pier), `uBalGround42` the variants
const WALL=[.3,.25,.2],ARCH=[.02,.02,.025],PAINT=[.1,.05,.02];
const ground=(o:{bay:number;x:number;y:number;n:readonly number[];shops?:number[];paint?:number})=>{DERIVATIVES.width=.002;
 const span=L.below+L.cornice,uv=[o.bay+.5+o.x/L.bay,(o.y+L.below)/span];
 const vars:Record<string,Value>={vNormal:[...o.n],viewMatrix:I4,vMapUv:uv,map:new Sampler('map'),uBalGround42:new Sampler('ground'),diffuse:[1,1,1],
  sampledDiffuseColor:[...ARCH,1],diffuseColor:[...ARCH,1]};
 const fns={texture2D:(s:Value,q:Value)=>{const [u]=q as number[];if((s as Sampler).data==='map')return Math.abs((u!-Math.floor(u!))-.5)*L.bay>1.74?[...WALL,1]:[...ARCH,1];
  const a=o.paint??0;return [...PAINT.map(v=>v*a),a];}};
 new Glsl('').run(strip(balmoralGroundW42(L,o.shops??[]),'balmoral-ground-42'),{vars,fns});
 return {s:(vars.sampledDiffuseColor as number[]).slice(0,3),d:(vars.diffuseColor as number[]).slice(0,3)};};
const north=[0,0,-1],westN=[-1,0,0];
const FACE={a:[0,0],n:[-1,0]};
const upper=(o:{x:number;y:number;n:readonly number[];paint:number;off?:number})=>{DERIVATIVES.width=.002;
 const span=L.below+L.cornice,uv=[20.5+o.x/L.bay,(o.y+L.below)/span];let row=-1;
 const vars:Record<string,Value>={vNormal:[...o.n],viewMatrix:I4,vMapUv:uv,map:new Sampler('map'),uBalUpper42:new Sampler('upper'),diffuse:[1,1,1],balmoral42Own:0,balmoral42Paint:0,
  cameraPosition:[-(o.off??.5),o.y,3],vViewPosition:[0,0,0],sampledDiffuseColor:[...ARCH,1],diffuseColor:[...ARCH,1]};
 const fns={texture2D:(s:Value,q:Value)=>{const [u]=q as number[];if((s as Sampler).data==='map')return Math.abs((u!-Math.floor(u!))-.5)*L.bay>1.74?[...WALL,1]:[...ARCH,1];
  row=Math.floor(u!*2);return [...PAINT.map(v=>v*o.paint),o.paint];}};
 new Glsl('').run(strip(balmoralUpperW42(L,FACE),'balmoral-upper-42'),{vars,fns});
 return {s:(vars.sampledDiffuseColor as number[]).slice(0,3),row};};

test('wave 42 F1: the Mound face\'s second and third floors dressed two new ways, the first and fourth kept',()=>{
 const two=upper({x:0,y:14,n:westN,paint:1}),three=upper({x:0,y:18,n:westN,paint:1});
 assert.deepEqual(two.s,PAINT,'the second floor redrawn');assert.deepEqual(three.s,PAINT,'the third floor redrawn');
 assert.ok(two.row===0&&three.row===1,`each from its own variant (${two.row}, ${three.row})`);
 assert.deepEqual(upper({x:0,y:14,n:westN,paint:0}).s,WALL,'the walling where the variant is clear');
 for(const [y,why] of [[10.5,'the first floor'],[21,'the fourth floor'],[U.rows[0]![0]-.05,'under the second floor']] as [number,string][])assert.deepEqual(upper({x:0,y,n:westN,paint:1}).s,ARCH,`${why} kept`);
 assert.deepEqual(upper({x:U.half+.05,y:14,n:westN,paint:1}).s,ARCH,'the pier beside it kept');
 for(const n of [north,[0,0,1],[1,0,0]])assert.deepEqual(upper({x:0,y:14,n,paint:1}).s,ARCH,`the ${n} face kept`);
 // pass 5: a west-facing flank away from the Mound face (the east end's corner bay) kept
 assert.deepEqual(upper({x:0,y:14,n:westN,paint:1,off:U.near+1}).s,ARCH,'a west flank off the Mound face kept');
 assert.deepEqual(upper({x:0,y:14,n:westN,paint:1,off:-(U.near-.5)}).s,PAINT,'a bay standing proud of the face still redrawn');
});

test('wave 42 F1: the north front\'s ground floor not one arcade: arches, oculus windows, a door and paired lights by the bay\'s place',()=>{
 const kinds=new Set(G.pattern);
 assert.ok([0,1,2,3].every(k=>kinds.has(k)),`every variant in the pattern ${G.pattern}`);
 assert.ok(G.pattern.filter(k=>k===0).length>=2&&G.pattern.filter(k=>k!==0).length>=3,'arches kept among the others');
 const n=G.pattern.length;
 for(let bay=40;bay<40+n;bay++){const v=G.pattern[bay%n]!;
  const wall=ground({bay,x:0,y:2,n:north,paint:0}),paint=ground({bay,x:0,y:2,n:north,paint:1});
  if(v===0){assert.deepEqual(wall.s,ARCH,`bay ${bay}: the arch kept`);continue;}
  // where the variant is transparent the arch's glass becomes the pier's walling; where it paints, its colour
  assert.deepEqual(wall.s,WALL,`bay ${bay} (variant ${v}): the walling over the old arch`);assert.deepEqual(wall.d,WALL,`bay ${bay}: diffuseColor follows`);
  assert.deepEqual(paint.s,PAINT,`bay ${bay}: the variant's paint`);
  for(const [x,y,why] of [[0,G.head+.2,'over the storey'],[0,-.5,'under the street'],[G.half+.1,2,'the pier beside it']] as [number,number,string][])
   assert.deepEqual(ground({bay,x,y,n:north,paint:1}).s,ARCH,`bay ${bay}: ${why} kept`);
  assert.deepEqual(ground({bay,x:0,y:2,n:westN,paint:1}).s,ARCH,`bay ${bay}: the Mound and station faces kept`);
  assert.deepEqual(ground({bay,x:0,y:2,n:north,paint:1,shops:[bay]}).s,ARCH,`bay ${bay}: a shopfront bay left to the shops`);
 }
});

// the day grade: a lit stone, glass and slate, at a point on a face
const P=60;
const tone=(kind:'facade'|'paint'|'tower',albedo:readonly number[],n:readonly number[],at:readonly number[],sky=.7,own=0,out?:{e:number[]},paint=0)=>{DERIVATIVES.width=.002;
 const vars:Record<string,Value>={diffuseColor:[...albedo,1],sampledDiffuseColor:[...albedo,1],balmoral42Own:own,balmoral42Paint:paint,totalEmissiveRadiance:[0,0,0],vNormal:[...n],viewMatrix:I4,cameraPosition:[...at],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
 new Glsl('').run(strip(balmoralToneW42('1.0',kind,{P}),'balmoral-tone-42').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});if(out)out.e=vars.totalEmissiveRadiance as number[];return (vars.diffuseColor as number[]).slice(0,3);};
const tan=[.13,.1,.075];

test('wave 42 F6: the street fronts\' stone a red-brown by day at its luma; glass, the Mound face and the night kept',()=>{
 for(const kind of ['facade','paint','tower'] as const)for(const n of [north,[1,0,0]]){
  const c=tone(kind,tan,n,[60,P+12,-130]);
  assert.ok(hue(tan)-hue(c)>=4&&hue(tan)-hue(c)<=9,`${kind} ${n}: redder by 4-9 degrees (${hue(tan).toFixed(1)} -> ${hue(c).toFixed(1)}), not rose`);
  assert.ok(Math.abs(luma(c)/luma(tan)-1)<.02,`${kind} ${n}: its luma held (${(luma(c)/luma(tan)).toFixed(3)})`);
  assert.deepEqual(tone(kind,[.02,.022,.028],n,[60,P+12,-130]),[.02,.022,.028],`${kind}: glass kept`);
  assert.deepEqual(tone(kind,tan,n,[60,P+12,-130],.05),tan,`${kind}: not at night`);
 }
 // pass 5: the Mound face's paint now warmed with its stone (BALMORAL_W42_TONE.mound), tested below; the tower's kept
 assert.deepEqual(tone('tower',tan,westN,[25,P+12,-110]),tan,'the tower\'s west face kept');
});

test('wave 42 F6: the Mound face mottled with soot by bay and storey, heaviest under the courses, its mean held',()=>{
 const M=T.mottle,k:number[]=[],tops:number[]=[],foots:number[]=[];
 for(let z=-120;z<-72;z+=.35)for(let h=M.row0+.07;h<M.top;h+=.25){const c=tone('facade',tan,westN,[25,P+h,z]);const r=luma(c)/luma(tan);k.push(r);
  const f=((h-M.row0)/M.rows)%1;if(f>.8)tops.push(r);if(f<.2)foots.push(r);}
 const mean=k.reduce((s,v)=>s+v,0)/k.length,dark=k.filter(v=>v<.6).length/k.length,patch=k.filter(v=>v<.75).length/k.length;
 assert.ok(Math.abs(mean-1)<.03,`the face's mean held (${mean.toFixed(3)})`);
 // linear 0.6 is about 0.79 in sRGB: under ~100 on the ~125 face, the cores to ~85
 assert.ok(dark>.03&&dark<.25,`soot cores on ${(100*dark).toFixed(1)}% of the face`);
 assert.ok(patch>.08&&patch<.35,`soot patches (under 0.75) on ${(100*patch).toFixed(1)}% of the face`);
 assert.ok(Math.min(...k)>=M.dark-1e-6,'no darker than the core');
 assert.ok(Math.min(...tops)<Math.min(...foots)-.3,'heaviest at a storey\'s head, under its course');
 // pass 5: the face now warmed throughout (BALMORAL_W42_TONE.mound, its luma 0.997), so the ground floor's luma, not its colour, is held
 assert.ok(Math.abs(luma(tone('facade',tan,westN,[25,P+5,-110]))/luma(tan)-1)<.01,'the ground floor not mottled');
 assert.deepEqual(tone('facade',tan,westN,[25,P+15,-110],.05),tan,'not at night');
 for(const n of [north,[0,0,1]]){const c=tone('facade',tan,n,[25,P+15,-110]);assert.ok(Math.abs(luma(c)/luma(tan)-1)<.02,`no mottle off the Mound face (${n})`);}
});

test('wave 42 pass 2: wave 34\'s procedural windows held off the windows wave 42 redraws, and only there',()=>{
 const src=balmoralStone34('1.0',60,'facade',{tile:{...L,eastFrom:50}}),own=ownedByW42(src);
 assert.equal(own.split('(1.0-balmoral42Own)*clamp(').length,3,'its openings and jambs gated on the flag');
 assert.equal(own.replaceAll('(1.0-balmoral42Own)*',''),src,'nothing else changed');
 assert.throws(()=>ownedByW42('float kOpen = 1.0;'),'its marks must be there');
 for(const [f,tag] of [[balmoralGroundW42(L,[]),'balmoral-ground-42'],[balmoralUpperW42(L,FACE),'balmoral-upper-42']] as [string,string][])
  assert.equal(f.split('balmoral42Own = 1.0;').length,2,`${tag} sets the flag where it redraws`);
 assert.ok(balmoralGroundW42(L,[]).includes('float balmoral42Own = 0.0;'),'the flag declared clear');
});

test('wave 42 pass 3: the sky in the redrawn windows\' glass by day, as wave 34 lays it; none on stone, elsewhere or at night',()=>{
 const glass=[.02,.022,.028],e=(albedo:number[],n:number[],own:number,sky=.7)=>{const o={e:[] as number[]};tone('facade',albedo,n,[25,P+14,-110],sky,own,o);return o.e;};
 for(const n of [north,westN]){const s=e(glass,n,1);assert.ok(luma(s)>.03&&luma(s)<.07&&s[2]!>s[0]!,`${n}: a cool sky in the glass (${s.map(v=>v.toFixed(3))})`);
  assert.deepEqual(e(tan,n,1),[0,0,0],`${n}: none on the stone`);assert.deepEqual(e(glass,n,0),[0,0,0],`${n}: none in windows wave 42 leaves`);
  assert.deepEqual(e(glass,n,1,.05),[0,0,0],`${n}: none at night`);}
});

test('wave 42 pass 4: the facade\'s contact shadows held off the redrawn windows; the night\'s chimney-top rule spares the Mound gables\' stone',()=>{
 for(const f of [balmoralFacade22(L.below,L.cornice),balmoralFacade24(L.below,L.cornice)]){const o=reliefOffW42(f);
  assert.equal(o.split('(1.0-balmoral42Own)*').length,2,'one shade gated');assert.equal(o.replace('(1.0-balmoral42Own)*',''),f,'nothing else changed');}
 assert.throws(()=>reliefOffW42('nothing'));
 const rule='bool chimneyTop = trimHeight > 34.86;',g=roofGablesW42(rule,'q',[[29.8,-96.1]],[.4,.3,.2]);
 assert.ok(g.startsWith('bool chimneyTop = trimHeight > 34.86 && !(')&&g.includes('length(q.xz-vec2(29.80,-96.10)) < 4.60')&&g.includes('length(vBalmoralTrimUv) <= 0.00001'),g);
 assert.equal(roofGablesW42(rule,'q',[],[.4,.3,.2]),rule,'no gables, the rule unchanged');
 assert.throws(()=>roofGablesW42('bool other;','q',[[0,0]],[0,0,0]));
 // run it: a gable head's stone, a stack's UV-mapped shaft, a cope over the gable and the gable stone far off
 const run=(uv:number[],col:number[],xz:number[])=>{const vars:Record<string,Value>={trimHeight:36,vBalmoralTrimUv:uv,vColor:[...col,1],q:[xz[0]!,50,xz[1]!],top:-1};new Glsl('').run(g.split('//')[0]!+'\nif (chimneyTop) top = 1.0; else top = 0.0;',{vars});return vars.top===1;};
 assert.equal(run([0,0],[.4,.3,.2],[30,-97]),false,'the gable head\'s stone not a chimney top');
 assert.equal(run([.3,.2],[.4,.3,.2],[30,-97]),true,'a stack shaft still is');
 assert.equal(run([0,0],[.5,.45,.4],[30,-97]),true,'a cope still is');
 assert.equal(run([0,0],[.4,.3,.2],[40,-97]),true,'stone away from the gables still is');
});

test('wave 42 pass 5: the redrawn doors\' dark wood and head shades take no sky; their pale frames lifted on the street fronts by day; the Mound face warmed',()=>{
 const wood=[.03,.022,.016],stone=[.45,.4,.3],e=(albedo:number[],n:number[])=>{const o={e:[] as number[]};tone('facade',albedo,n,[60,P+2,-130],.7,1,o);return o.e;};
 for(const n of [north,westN])assert.deepEqual(e(wood,n),[0,0,0],`${n}: no sky on warm dark wood`);
 const lit=tone('facade',stone,north,[60,P+2,-130],.7,1,undefined,1),flat=tone('facade',stone,north,[60,P+2,-130],.7,1,undefined,0);
 assert.ok(luma(lit)/luma(flat)>T.frame.lift-.02&&luma(lit)/luma(flat)<T.frame.lift+.02,`the painted frame lifted (${(luma(lit)/luma(flat)).toFixed(3)})`);
 assert.deepEqual(tone('facade',[.05,.04,.03],north,[60,P+2,-130],.7,1,undefined,1),tone('facade',[.05,.04,.03],north,[60,P+2,-130],.7,1,undefined,0),'not the dark paint');
 assert.deepEqual(tone('facade',stone,north,[60,P+2,-130],.05,1,undefined,1),stone,'not at night');
 for(const kind of ['facade','paint'] as const){const c=tone(kind,tan,westN,[25,P+5,-110]);
  // 128/116/99 to 140/125/104 is hue 35 to 35, HSV saturation 0.23 to 0.26: the same hue, richer
  const sat=(x:readonly number[])=>{const q=x.map(v=>Math.pow(Math.max(v,0),1/2.2));return 1-Math.min(...q)/Math.max(...q);};
  assert.ok(sat(c)-sat(tan)>=.02&&sat(c)-sat(tan)<=.06&&Math.abs(hue(c)-hue(tan))<2,`${kind}: the Mound face warmer (saturation ${sat(tan).toFixed(3)} -> ${sat(c).toFixed(3)}, hue ${hue(tan).toFixed(1)} -> ${hue(c).toFixed(1)})`);
  assert.ok(Math.abs(luma(c)/luma(tan)-1)<.01,`${kind}: its luma held (${(luma(c)/luma(tan)).toFixed(3)})`);
  assert.deepEqual(tone(kind,tan,westN,[25,P+5,-110],.05),tan,`${kind}: not at night`);}
});

test('wave 42 pass 6: the redraws sample a day texture in the day programs; the night programs keep their text',()=>{
 const n=balmoralGroundW42(L,[]),d=balmoralGroundW42(L,[],'uBalGround42Day');
 assert.ok(d.includes('texture2D(uBalGround42Day,'),'the ground floor reads the day texture');assert.equal(d.replace('uBalGround42Day','uBalGround42'),n,'nothing else changed');
 assert.ok(n.includes('texture2D(uBalGround42,'),'the night text as it was');
 const nu=balmoralUpperW42(L,FACE),du=balmoralUpperW42(L,FACE,'uBalUpper42Day');
 assert.ok(du.includes('texture2D(uBalUpper42Day,'),'the upper rows read the day texture');assert.equal(du.replace('uBalUpper42Day','uBalUpper42'),nu,'nothing else changed');
 assert.ok(nu.includes('texture2D(uBalUpper42,'),'the night text as it was');
});
