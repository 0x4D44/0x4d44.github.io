// Wave 52 Balmoral sunlit stone tone (waverley-balmortone-w52.ts; F6, F1; frontage baselines 18d8ca11: "the sunlit Balmoral is a clean,
// even pale cream", s2: the east front mauve-brown; pass 3 after the c364c107 score: "still fairly even"): by day the Mound faces take
// discrete darker grey and lighter honey piers and bays per storey, soot runs under the courses and a band under the cornice; the paint's
// faces one tone each per band; the street fronts above the shops a neutral grey-brown at the same luma; roofs, shops, the tower and the
// night untouched.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W52 as W,balmorToneW52,weatherW52} from '../src/waverley-balmortone-w52.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const P=10,C=L.cornice,B=L.bay,TAG='balmoral-tone-52';
const strip=(s:string)=>s.split(`// ${TAG}-begin`)[1]!.split(`// ${TAG}-end`)[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const facade=(gate='1.0')=>strip(balmorToneW52(gate,P,C,TAG,B)),paint=strip(balmorToneW52('1.0',P,C,TAG));
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
/** the facade block on colour `c` at `u` m along the facade's bay frame, `h` m over the street, world (x, z), normal `n`, `px` m a pixel */
const run=(u:number,h:number,n:number[],c:number[]=[.4,.4,.4],o:{sky?:number;gate?:string;px?:number;x?:number;z?:number;code?:string}={})=>{
 const s=o.sky??.7;DERIVATIVES.width=o.px??.1;
 const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:n,viewMatrix:I4,vMapUv:[u/B,.5],cameraPosition:[o.x??0,P+h,o.z??0],vViewPosition:[0,0,0],sky:[s,s,s]};
 try{new Glsl('').run(o.code??facade(o.gate),{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[]).slice(0,3);};
/** the twin on a Mound face */
const twin=(u:number,h:number,c:number[],px=.1):number[]=>{const [lv,s]=weatherW52(u,h,C,B,px);
 void lv;const t=c.map((v,i)=>v*Math.max(1-s,.001)**W.honey.warm[i]!),l=luma(t);
 return t.map(v=>Math.max(l+(v-l)*W.honey.sat,0));};
const hue=(v:readonly number[])=>60*(v[1]!-v[2]!)/(v[0]!-v[2]!),sat=(v:readonly number[])=>(v[0]!-v[2]!)/v[0]!;

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('wave 52 F6: the facade GLSL matches its twin on the south and west faces, near and at the Waverley Bridge east range',()=>{
 const honey=[.36,.26,.17];let n=0;
 for(const [u,h] of [[1.3,3.1],[7.7,12.5],[15.2,16.4],[33.3,20.0],[48.1,24.7],[2.1,-6.0],[9.9,8.0],[61.0,11.9]] as [number,number][])for(const px of [.1,.33]){
  const t=twin(u,h,honey,px);
  for(const nrm of [[0,0,1],[-1,0,0]]){const g=run(u,h,nrm,honey,{px});
   assert.ok(g.every((v,i)=>Math.abs(v-t[i]!)<1e-6),`(${u}, ${h}) n ${nrm} at ${px} m/px: ${g.map(v=>v.toFixed(5))} against ${t.map(v=>v.toFixed(5))}`);}n++;}
 assert.equal(n,16);
});

test('wave 52 F6 (pass 4): deeper and lighter honey piers and bays per storey, soft-edged and broken per stone block, at about pass 2\'s mean',()=>{
 const v:number[]=[];for(let u=.1;u<150;u+=.37)for(let h=.1;h<C;h+=.29)v.push(1-weatherW52(u,h,C,B)[1]);
 const mean=v.reduce((a,b)=>a+b,0)/v.length;v.sort((a,b)=>a-b);
 const p10=v[Math.floor(v.length*.1)]!,p90=v[Math.floor(v.length*.9)]!,min=v[0]!;
 // pass 2 (a374b30e) MEASURED with the same sampler: mean 0.769, column sd 0.124; pass 3 0.769, 0.248 (held: hard grey rectangles)
 assert.ok(mean>.76&&mean<.86,`linear value x${mean.toFixed(3)}`);
 assert.ok(p90>.97&&p10<.7&&min>.45,`light columns near BASE, the deepest eased, never a black slab: p10 ${p10.toFixed(3)} p90 ${p90.toFixed(3)} min ${min.toFixed(3)}`);
 // half-bay columns (piers on the bay edges, window columns on the centres) at mid-storey
 const dk:number[]=[],lv:number[]=[];
 for(let c=0;c<80;c++){let s=0,l=0,n=0;for(let u=c*B/2-B/4+.3;u<c*B/2+B/4-.3;u+=.1){s+=weatherW52(u,14.6,C,B)[1];l+=weatherW52(u,14.6,C,B)[0];n++;}dk.push(s/n);lv.push(l/n);}
 const dm=dk.reduce((a,b)=>a+b,0)/dk.length,dsd=Math.sqrt(dk.reduce((a,b)=>a+(b-dm)**2,0)/dk.length);
 assert.ok(dsd>1.25*.124,`more column contrast than pass 2: ${dsd.toFixed(3)}`);
 assert.ok(lv.filter(x=>x>.8).length>8&&lv.filter(x=>x<.2).length>8,'deep and light columns both');
 let steps=0;for(let c=0;c<40;c++)if(Math.abs(weatherW52(c*B/2,10,C,B)[0]-weatherW52(c*B/2,14,C,B)[0])>.3)steps++;
 assert.ok(steps>4,`storeys vary: ${steps}`);
 // no hard column edge: at 0.33 m a pixel, away from the stone-block joints, the level moves under 0.06 per centimetre
 const K=W.tone.block;let jump=0,blocks=0;
 for(const h of [12.62,14.62,17.9])for(let u=.0;u<200;u+=.01){const row=Math.floor(h/K.h),par=((row%2)+2)%2,bc=(x:number)=>Math.floor(x/K.w+.5*par);
  const a=weatherW52(u,h,C,B,.33)[0],b=weatherW52(u+.01,h,C,B,.33)[0];if(bc(u)!==bc(u+.01)){if(Math.abs(a-b)>.02)blocks++;continue;}jump=Math.max(jump,Math.abs(a-b));}
 assert.ok(jump<.06,`soft column edges: largest step ${jump.toFixed(3)} per cm`);
 // each stone block its own small step (the tone broken per block, not one flat rectangle a column)
 assert.ok(blocks>100,`stone blocks step: ${blocks}`);
});

test('wave 52 F6: soot runs hang under the courses, darker near the course and fading down; darker under the cornice and with height',()=>{
 const R=W.run,y0=16.48;let seen=0;
 for(let r=0;r<200&&seen<5;r++){let best=0,bu=0;for(let u=r*R.cell;u<(r+1)*R.cell;u+=.01){const d=weatherW52(u,y0-.15,C,B)[2];if(d>best){best=d;bu=u;}}
  if(best<.15)continue;
  const at=(d:number)=>weatherW52(bu,y0-d,C,B)[2];
  assert.ok(at(.15)>at(.8)&&at(.8)>=at(3.5)-1e-9&&at(3.5)<1e-9,`under the course, fading down: ${at(.15).toFixed(3)} ${at(.8).toFixed(3)} ${at(3.5).toFixed(3)}`);
  // a run, not a band: 0.2 m half-width near, at least 1.5 px half-wide far, gone a metre aside
  let w=0;for(let x=bu-1;x<bu+1;x+=.01)if(weatherW52(x,y0-.15,C,B)[2]>.5*best)w+=.01;assert.ok(w>.2&&w<.5,`${w.toFixed(2)} m wide at half depth`);
  let wf=0;for(let x=bu-1.5;x<bu+1.5;x+=.01)if(weatherW52(x,y0-.15,C,B,.33)[2]>.5*best)wf+=.01;assert.ok(wf>=1.5*.33,`far: ${wf.toFixed(2)} m wide`);
  seen++;}
 assert.ok(seen>=3,`${seen} runs found`);
 const row=(h:number)=>{let s=0,n=0;for(let u=.1;u<300;u+=.41){s+=weatherW52(u,h,C,B)[1];n++;}return s/n;};
 assert.ok(row(C-.2)>row(C-3.2)+.06,`under the cornice ${row(C-.2).toFixed(3)} against 3 m down ${row(C-3.2).toFixed(3)}`);
 const col=(h:number)=>{let s=0,n=0;for(let u=.1;u<600;u+=.41){s+=weatherW52(u,h,C,B)[1];n++;}return s/n;};
 assert.ok(col(19)>col(6)+.02,`heavier with height: ${col(19).toFixed(3)} against ${col(6).toFixed(3)}`);
});

test('wave 52 F6 (pass 4): the deep columns a deeper honey-brown, never grey; the light ones kept; the hue held near R-wv2-b\'s',()=>{
 const honey=[.36,.26,.17];let dark:number[]|null=null,light:number[]|null=null;
 for(let u=.5;u<400&&(!dark||!light);u+=.37){const [lv,s,r]=weatherW52(u,14.6,C,B);if(r>0)continue;if(lv>.95&&s>.3&&!dark)dark=run(u,14.6,[0,0,1],honey);if(lv<.02&&s<.02&&!light)light=run(u,14.6,[0,0,1],honey);}
 assert.ok(dark&&light,'both found');
 assert.ok(luma(dark!)<.75*luma(light!),`deep columns read darker: ${luma(dark!).toFixed(4)} against ${luma(light!).toFixed(4)}`);
 assert.ok(sat(light!)>=.99*sat(honey)&&sat(dark!)>=sat(light!),`honey, not grey: sat stone ${sat(honey).toFixed(3)} light ${sat(light!).toFixed(3)} deep ${sat(dark!).toFixed(3)}`);
 // the R-wv2-b red-blue gap: richer, not cooler
 assert.ok((light![0]!-light![2]!)>=.99*(honey[0]!-honey[2]!)*luma(light!)/luma(honey),'R-B kept on the light stone');
 for(const c of [dark!,light!])assert.ok(Math.abs(hue(c)-hue(honey))<6,`hue ${hue(honey).toFixed(1)} -> ${hue(c).toFixed(1)}`);
});

test('wave 52 F6 (pass 3): the paint\'s faces one tone each per band between ledges, no blotch across a face',()=>{
 const honey=[.36,.26,.17],p=(x:number,z:number,h:number,n:number[])=>run(0,h,n,honey,{x,z,code:paint});
 // a south gable face at z = 3.3: along it and up it within one band, one colour
 const a=p(1,3.3,30.0,[0,0,1]);for(const x of [-2.5,0,2.2,4.1])assert.deepEqual(p(x,3.3,30.0,[0,0,1]),a,`along the face at x ${x}`);
 assert.deepEqual(p(1,3.3,30.4,[0,0,1]),a,'up the face within its band');
 // faces at other planes, and bands, differ somewhere
 const keys=new Set<string>();for(let z=0;z<12;z+=.8)for(const h of [27,30,32.5])keys.add(p(0,z,h,[0,0,1]).map(v=>v.toFixed(4)).join());
 assert.ok(keys.size>8,`faces and bands vary: ${keys.size} tones`);
 // pass 5: the darkest faces darken neutrally (BASE's hue, no khaki); lighter faces keep the warm term
 const hue3=(v:number[])=>60*(v[1]!-v[2]!)/(v[0]!-v[2]!);let dark=0,warmer=0;
 for(let z=0;z<40;z+=.8)for(const h of [27,30,32.5]){const c=run(0,h,[0,0,1],honey,{x:0,z,code:paint});const l=luma(c)/luma(honey);
  if(l<.59){dark++;assert.ok(Math.abs(hue3(c)-hue3(honey))<.05,`a dark face at BASE's hue: ${hue3(c).toFixed(2)} (luma x${l.toFixed(2)})`);}
  else if(l<.9&&hue3(c)>hue3(honey)+.3)warmer++;}
 assert.ok(dark>3&&warmer>3,`dark faces ${dark}, warmer mid faces ${warmer}`);
});

test('wave 52 F6 (s2): the street fronts above the shops a neutral grey-brown at the same luma; the shops\' storey untouched',()=>{
 const mauve=[.075,.052,.046],k=(v:number[])=>(v[1]!-v[2]!)/(v[0]!-v[2]!);
 for(const n of [[0,0,-1],[1,0,0]]){
  const c=run(3,12,n,mauve);
  assert.ok(Math.abs(luma(c)/luma(mauve)-1)<5e-4,`same luma: ${luma(c).toFixed(5)} against ${luma(mauve).toFixed(5)}`);
  // pass 3: all the way to the tint: sRGB hue ~35, saturation ~.12
  const s=c.map(v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
  assert.ok(Math.abs(hue(s)-35)<3&&sat(s)<.14&&k(c)>k(mauve)+.2,`neutral grey-brown: sRGB hue ${hue(s).toFixed(1)} sat ${sat(s).toFixed(3)}`);
  assert.deepEqual(run(3,2,n,mauve),mauve,'the shops\' storey keeps its paints');}
});

test('wave 52: roofs, the night, the gate off untouched',()=>{
 const same=(c:number[])=>c.every(v=>Math.abs(v-.4)<1e-9);
 assert.ok(same(run(3,12,[0,1,0])),'a roof face');assert.ok(same(run(3,12,[0,.6,.8])),'a mansard slope');
 assert.ok(same(run(3,12,[0,0,1],undefined,{sky:.1})),'by night');
 assert.ok(same(run(3,12,[0,0,1],undefined,{gate:'0.0'})),'off the hotel\'s stone');
 let hit=0;for(let u=.5;u<40;u+=.5)if(!same(run(u,12,[0,0,1])))hit++;assert.ok(hit>10,'but the south face is weathered');
});

test('wave 52: the day facade and paint programs carry the block once, last; the night programs and the tower none of it',()=>{
 const day=source('waverley-balmoral-facade',0),night=source('waverley-balmoral-facade',1);
 assert.equal(day.split(`// ${TAG}-begin`).length,2);
 assert.ok(day.indexOf(`// ${TAG}-begin`)>day.indexOf('// balmoral-sun-51-end'),'after W51');
 assert.ok(day.split(`// ${TAG}-begin`)[1]!.includes('vMapUv.x'),'the facade keyed to its own bays');
 assert.ok(!night.includes('-tone-52'),'the night facade keeps its bytes');
 const pd=source('waverley-frontage-structure',0),pn=source('waverley-frontage-structure',1);
 assert.equal(pd.split('// balmoral-paint-tone-52-begin').length,2);
 const pb=pd.split('// balmoral-paint-tone-52-begin')[1]!;
 assert.ok(pb.includes('*(step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y)));')&&!pb.split('-end')[0]!.includes('vMapUv'),'the paint\'s hotel stone only, keyed to its faces');
 assert.ok(!pn.includes('-tone-52'),'the night paint keeps its bytes');
 assert.ok(!source('waverley-balmoral-tower',0).includes('-tone-52'),'the tower untouched');
});
