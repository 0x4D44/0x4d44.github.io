// Wave 46 Balmoral surrounds and soot (F1, F6; both frontage baselines 39c3e14a; wv-balmoral-east-end against R-wv2-a2): the street
// windows' architraves raised over a cast fillet, the first floor's sill over its shadow, aedicules on the third and fourth floors, the
// relief heads alternating evenly, and soot under the sills, courses and frieze with each face's mean held.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W45_PEDIMENT,pedimentInnerW45,pedimentOutlinesW45} from '../src/waverley-balmoral-w45.ts';
import {BALMORAL_W46_SOOT as K,BALMORAL_W46_SURROUND as S,balmoralSurroundW46,sootLiftW46,sootMeanW46,sootW46} from '../src/waverley-balmoral-w46.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const code=balmoralSurroundW46('1.0',{below:L.below,cornice:L.cornice,bay:L.bay}).split('// balmoral-surround-46-begin')[1]!
 .split('// balmoral-surround-46-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),lift=sootLiftW46(L.bay,L.cornice);
/** the block's factor on one wall fragment: bay `bay`, `x` m off the window's axis, `y` m over the street, normal `n` (view = world) */
const at=(bay:number,x:number,y:number,o:{n?:number[];sky?:number;own?:number;world?:number[];code?:string}={})=>{DERIVATIVES.width=.0005;
 const vars:Record<string,Value>={diffuseColor:[.2,.2,.2,1],vNormal:[...o.n??[0,0,-1]],viewMatrix:I4,balmoral42Own:o.own??0,
  vMapUv:[bay+.5+x/L.bay,(y+L.below)/(L.below+L.cornice)],sky:[o.sky??.7,o.sky??.7,o.sky??.7],
  cameraPosition:[0,0,0],vViewPosition:(o.world??[1e4,0,1e4]).map(v=>-v)};
 new Glsl('').run(o.code??code,{vars});return (vars.diffuseColor as number[])[0]!/.2;};
/** the soot's factor there (the GLSL's twin) */
const soot=(bay:number,x:number,y:number)=>lift*(1-K.depth*sootW46((bay+.5+x/L.bay)*L.bay,y,x,L.bay));
/** the surround's factor alone: the block's over the soot's */
const surround=(bay:number,x:number,y:number)=>at(bay,x,y)/soot(bay,x,y);

test('wave 46 F1: the street windows\' architraves stand raised over a cast fillet, the first floor\'s sill over its shadow',()=>{
 for(const [r,[sill,hw,head]] of S.rows.entries())for(const bay of [20,21]){const y=(sill+Math.min(head,sill+1.6))/2;
  const arch=surround(bay,hw+S.arch.w/2,y),archL=surround(bay,-hw-S.arch.w/2,y);
  assert.ok(arch>1.12&&archL>1.12,`row ${r+1} bay ${bay}: the architrave lifted (${arch.toFixed(2)}, ${archL.toFixed(2)})`);
  if(r<2){const fr=surround(bay,hw+S.arch.w+S.arch.fillet/2,y),fl=surround(bay,-hw-S.arch.w-S.arch.fillet/2,y);
   assert.ok(fr<.6&&fl<.8&&fr<fl,`row ${r+1}: the fillet in shade, deeper on the lee side (${fr.toFixed(2)} right, ${fl.toFixed(2)} left)`);}
  // the opening and the clear wall untouched by the surround
  assert.ok(Math.abs(at(bay,0,y)-1)<.02,`row ${r+1}: the glass untouched (no surround, no soot)`);
  assert.ok(Math.abs(surround(bay,2.0,y)-1)<2e-3,`row ${r+1}: the pier untouched (to the soot twin's precision)`);}
 const [sill,hw]=S.rows[0]!;
 assert.ok(surround(20,0,sill-.11)>1.18&&surround(20,hw+.3,sill-.11)>1.18,'the sill lifted across and beyond the opening');
 assert.ok(surround(20,0,sill-.22-S.sill.shadow*.45)<.55,'the sill\'s shadow under it (fading over its lower half)');
 assert.ok(Math.abs(surround(20,0,sill-.22-S.sill.shadow-.05)-1)<2e-3,'and nothing under the shadow');
 // only on the street fronts, only by day, not on wave 42's own maps
 const [s1,h1]=S.rows[1]!,y1=s1+1;
 assert.ok(Math.abs(at(20,h1+S.arch.w/2,y1,{n:[-1,0,0]})/soot(20,h1+S.arch.w/2,y1)-1)<2e-3,'west face: the soot only, no surround');
 assert.equal(at(20,h1+S.arch.w/2,y1,{sky:.1}),1,'night: untouched');
 assert.equal(at(20,h1+S.arch.w/2,y1,{own:1}),1,'wave 42\'s own maps: untouched');
});

test('wave 46 F1: the third and fourth floors carry aedicules, pilasters under a triangular and a segmental pediment',()=>{
 const E=S.aedicule;
 for(const [i,[base,hw,rise]] of E.heads.entries()){const [sill,whw]=S.rows[i+2]!;
  for(const bay of [20,21]){
   // the pilasters both sides, their outer edge in shade
   for(const sd of [-1,1]){const p=surround(bay,sd*(whw+S.arch.w+E.w/2),sill+.8),e=surround(bay,sd*(whw+S.arch.w+E.w+S.arch.fillet/2),sill+.8);
    assert.ok(p>1.2&&e<.8,`floor ${i+3} side ${sd}: a pilaster (${p.toFixed(2)}) and its shaded edge (${e.toFixed(2)})`);}
   // the pediment: raking cornice lit, shadow line, tympanum, base cornice over its shadow
   const top=(x:number)=>base+rise*(i?1-(x/hw)**2:1-Math.abs(x)/hw);
   for(const x of [0,.4*hw]){
    const c=surround(bay,x,top(x)-E.border/2),l=surround(bay,x,top(x)-E.border-E.shadow/2),t=surround(bay,x,base+.06);
    // pass 3: the tympanum near the stone (0.84, was 0.6), so it reads as a hood, not a dark arc
    assert.ok(c>1.25&&l<.55&&t<.9&&c>1.5*t,`floor ${i+3} x ${x.toFixed(2)}: cornice ${c.toFixed(2)}, line ${l.toFixed(2)}, tympanum ${t.toFixed(2)}`);}
   // the base's shadow falls over the architrave's lifted head band, so it reads 0.48 x 1.32 (MEASURED 0.634)
   const bc=surround(bay,0,base-E.cornice/2),bs=surround(bay,0,base-E.cornice-E.under/2);
   assert.ok(bc>1.25&&bs<.65&&bs<.5*bc,`floor ${i+3}: the base cornice (${bc.toFixed(2)}) over its shadow (${bs.toFixed(2)})`);
   assert.ok(top(0)-base-E.border-E.shadow>=.4,`floor ${i+3}: a tympanum at least 0.4 m tall at the axis`);
   assert.ok(Math.abs(surround(bay,hw+.3,base+.1)-1)<2e-3,`floor ${i+3}: beside the pediment, untouched`);}}
 // the third floor's apex under the 20.08 m course's cyma (from 19.8 m), the fourth's under the frieze's shade (23.35 m)
 assert.ok(E.heads[0]![0]+E.heads[0]![2]<=19.8&&E.heads[1]![0]+E.heads[1]![2]<=23.35);
});

test('wave 46 F6: soot under the sills, courses and frieze, streaked and graded, the face mean held',()=>{
 // the GLSL and its twin agree, on the Mound face (no surround there)
 for(const [bay,x,y] of [[20,1.6,12.2],[21,-1.7,15.9],[33,1.9,19.5],[7,-.2,23.1],[12,1.0,8.6]] as [number,number,number][]){
  const g=at(bay,x,y,{n:[-1,0,0]});assert.ok(Math.abs(g-soot(bay,x,y))<2e-3,`bay ${bay} (${x}, ${y}): ${g.toFixed(4)} against ${soot(bay,x,y).toFixed(4)}`);}
 // darker just under each source than a storey's reach under it, on average along the face
 const mean=(y:number,xs:(x:number)=>boolean=()=>true)=>{let s=0,n=0;for(let u=.05;u<40*L.bay;u+=.07){const x=(u/L.bay-Math.floor(u/L.bay)-.5)*L.bay;if(!xs(x))continue;s+=sootW46(u,y,x,L.bay);n++;}return s/n;};
 for(const a of K.at){assert.ok(mean(a-.15)>.3,`under ${a} m: ${mean(a-.15).toFixed(3)}`);assert.ok(mean(a-K.reach-.05)<.05||K.at.some(b=>b<a&&b>a-K.reach-.05),`${a} m's reach`);}
 // heavier under the windows than on the piers
 assert.ok(mean(16.2,x=>Math.abs(x)<.8)>1.4*mean(16.2,x=>Math.abs(x)>1.6),'heavier under the windows');
 // streaked: the strength varies along the face (no even band), yet smoothly (no seams): neighbouring 2 cm samples within 0.03
 let lo=1,hi=0,jump=0,prev=-1;for(let u=.01;u<30*L.bay;u+=.02){const x=(u/L.bay-Math.floor(u/L.bay)-.5)*L.bay,v=sootW46(u,16.2,x,L.bay);
  lo=Math.min(lo,v);hi=Math.max(hi,v);if(prev>=0)jump=Math.max(jump,Math.abs(v-prev));prev=v;}
 assert.ok(hi-lo>.4,`streaked: ${lo.toFixed(2)}-${hi.toFixed(2)} along the face`);
 // MEASURED 0.039 after pass 2 (depth 0.5): about 2% of the stone's luma per 2 cm, under a pixel's worth at the east end's ~8 px/m
 assert.ok(jump<.05,`smooth: the largest step between 2 cm samples ${jump.toFixed(4)}`);
 // the face's mean held: the lift times the mean darkening is 1 (MEASURED mean soot about 0.044, lift about 1.015)
 const m=sootMeanW46(L.bay,L.cornice);assert.ok(m>.02&&m<.1,`mean soot ${m.toFixed(3)}`);
 assert.ok(Math.abs(lift*(1-K.depth*m)-1)<1e-9);
 // by day only, and not on wave 42's own maps
 assert.equal(at(20,1.6,12.2,{n:[-1,0,0],sky:.1}),1);assert.equal(at(20,1.6,12.2,{n:[-1,0,0],own:1}),1);
});

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
test('wave 46 F1: the street fronts\' relief heads alternate evenly, triangle-first and segment-first',()=>{
 const P=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
 const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,pos=m.geometry.getAttribute('position'),nor=m.geometry.getAttribute('normal'),col=m.geometry.getAttribute('color');
 const t=rgb(BALMORAL_W45_PEDIMENT.tympanum),v=new THREE.Vector3(),ys:number[]=[];
 for(let i=0;i<pos.count;i++){if(![0,1,2].every(k=>Math.abs(col.getComponent(i,k)-t[k]!)<1e-3))continue;if(!(nor.getZ(i)<-.8||nor.getX(i)>.8))continue;v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);ys.push(v.y);}
 const apex=(o:[number,number][])=>Math.max(...pedimentInnerW45(o,BALMORAL_W45_PEDIMENT.border).map(p=>p[1]));
 const plain=pedimentOutlinesW45(1,P,false),swapped=pedimentOutlinesW45(1,P,true),count=(y:number)=>ys.filter(q=>Math.abs(q-y)<1e-3).length;
 // a triangle's apex is one tympanum vertex, a segment's crown two (fan vertices): bays = triangles + segments / 2
 const tri=count(apex(plain.first)),seg=count(apex(swapped.first))/2;
 assert.ok(tri+seg>=10,`${tri} triangle-first and ${seg} segment-first relief bays`);
 assert.ok(Math.abs(tri-seg)<=1,`even: ${tri} triangle-first against ${seg} segment-first`);
});

test('wave 46 p3 F1: the painted aedicules keep off the relief-headed windows, the oriels and the projecting bays',()=>{
 // the scene's facade day program: one site per relief-headed window, oriel and bay (the p1 score: arcs painted over the bow bays' heads)
 const mat=(built.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert;
 const src={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};mat.onBeforeCompile(src as never,undefined as never);
 const block=src.fragmentShader.split('// balmoral-surround-46-begin')[1]?.split('// balmoral-surround-46-end')[0]??'';
 const sites=[...block.matchAll(/sAed \*= step\(([\d.]+),length\(sW\.xz-vec2\((-?[\d.]+),(-?[\d.]+)\)\)\);/g)].map(m=>m.slice(1).map(Number));
 // MEASURED: two relief-headed street windows, nine projecting bays, and the oriels
 assert.ok(sites.length>=11,`${sites.length} sites masked`);
 const sceneCode=block.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
 const E=S.aedicule,[base,hw,rise]=E.heads[1]!,y=base+rise-E.border/2,[sill,whw]=S.rows[3]!;
 for(const [r,x,z] of sites){
  for(const w of [[x!,0,z!],[x!+.8*r!,0,z!]]){
   // the scene's program paints no hood there (the soot only), where the unmasked block would
   assert.ok(Math.abs(at(20,0,y,{world:w,code:sceneCode})/soot(20,0,y)-1)<2e-3&&surround(20,0,y)>1.2,'the hood: none inside the site');
   assert.ok(Math.abs(at(20,whw+S.arch.w+E.w/2,sill+.8,{world:w,code:sceneCode})/soot(20,whw+S.arch.w+E.w/2,sill+.8)-1)<2e-3,'no pilaster inside the site');}
  // just outside it, the aedicule paints as before
  const far=[x!+r!+.05,0,z!],clear=sites.every(([r2,x2,z2])=>Math.hypot(far[0]!-x2!,far[2]!-z2!)>=r2!);
  if(clear)assert.ok(surround(20,0,y)>1.3&&Math.abs(at(20,0,y,{world:far,code:sceneCode})-at(20,0,y))<1e-9,'outside the site, the hood');}
});

test('wave 46 p3 F1: the painted heads read as hoods, a lit cornice over a near-stone tympanum over a cast shadow; the courses throw a hard shadow',()=>{
 const E=S.aedicule;
 for(const [i,[base,hw,rise]] of E.heads.entries()){const top=base+rise;
  const c=surround(20,0,top-E.border/2),t=surround(20,0,base+.1),u=surround(20,0,base-E.cornice-E.under/2);
  assert.ok(c>1.4&&t>.75&&t<.95&&u<.45,`floor ${i+3}: cornice ${c.toFixed(2)}, tympanum ${t.toFixed(2)}, shadow under ${u.toFixed(2)}`);}
 for(const y of S.courses.at){const k=surround(20,1.95,y-S.courses.h/2);assert.ok(k<.75,`under the ${y} m course: ${k.toFixed(2)}`);
  assert.ok(Math.abs(surround(20,1.95,y-S.courses.h-.06)-1)<2e-3,`${y} m: hard-edged, nothing a little under it`);}
});
