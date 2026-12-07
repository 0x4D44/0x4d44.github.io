// Wave 41 North Bridge piers and ribs (frontage baselines 9aad319c, F3): the piers' courses unstriped stone by stone, the ribs turned
// under toward the soffit, the girders graded from below, by day (waverley-nbpiers-w41.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {NORTH_BRIDGE,NORTH_IMPOST,NORTH_PIER,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {northPierW39} from '../src/waverley-bridges-w39.ts';
import {NB_PIERS_W41,NB_RIB_W41,NB_SOFFIT_W41,northPierW41,northRibW41,northSoffitW41} from '../src/waverley-nbpiers-w41.ts';
import {rgb} from '../src/materials.ts';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const run=(glsl:string,p:number[],nrm:number[],ps:number[],c:readonly number[],width=.01)=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=width;
 try{const vars={vPaintStone:ps,vColor:[...c],vNormal:nrm,vViewPosition:nrm.map(v=>10*v),cameraPosition:p.map((v,k)=>v+10*nrm[k]!),viewMatrix:I,diffuseColor:[...c,1]};
  new Glsl('').run(glsl,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
const box={c:[0,0] as [number,number],along:10,across:10,cap:[20,20] as [number,number]};
const w39=northPierW39([box],[0,1],[-1,0]),w41=w39+northPierW41([box],[0,1],[-1,0]);
const stone=rgb(NORTH_PIER.stone[0]!),F=NORTH_PIER.fine;
const sd=(a:number[])=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)/m;};

test('wave 41 F3: the pier shaft no longer striped course by course; its stones vary across the courses',()=>{
 // a west face (normal -x, along it world z) at F3's range, about 0.08 m a pixel: 24 columns x 24 rows of samples, four a course
 const face=(g:string)=>{const at=(z:number,y:number)=>luma(run(g,[-9,y,z],[-1,0,0],[F,0],stone,.08));
  const rows=Array.from({length:24},(_,r)=>{let s=0;for(let k=0;k<24;k++)s+=at(k*.37+.1,.2+r*F/4);return s/24;});
  const cols=Array.from({length:24},(_,k)=>{let s=0;for(let r=0;r<24;r++)s+=at(k*.37+.1,.2+r*F/4);return s/24;});
  const all:number[]=[];for(let r=0;r<24;r++)for(let k=0;k<24;k++)all.push(at(k*.37+.1,.2+r*F/4));all.sort((a,b)=>a-b);
  return {rows:sd(rows),cols:sd(cols),p10:all[24*24/10|0]!/all[24*24/2]!,median:all[24*24/2]!};};
 const base=face(w39),head=face(w41);
 assert.ok(head.rows<.6*base.rows,`row means' spread ${head.rows.toFixed(3)} under 0.6 of wave 39's ${base.rows.toFixed(3)}`);
 assert.ok(head.cols>head.rows,`the face varies more across (${head.cols.toFixed(3)}) than course to course (${head.rows.toFixed(3)})`);
 // a joint now a parting, not a black line: the darkest tenth near R-wv1-a's (p10 about 0.8 of the median, MEASURED in memory)
 assert.ok(head.p10>.7&&head.p10>base.p10,`p10 over the median ${head.p10.toFixed(2)} (wave 39 ${base.p10.toFixed(2)})`);
 // the median held near the stone's own level, not lightened or darkened as a whole
 assert.ok(Math.abs(head.median/luma(stone)-NB_PIERS_W41.level)<.2,`the median ${(head.median/luma(stone)).toFixed(2)} of the stone`);
});

test('wave 41 pass 4: the pier core toward the spans stone by stone, jointed close up, not banded in its four 0.32 m tones',()=>{
 // a core face toward a span (normal +z, along it world x), seen close (0.01 m a pixel) as from wv-platform-signal
 const core=NORTH_PIER.core.map(h=>rgb(h)),at=(g:string,x:number,y:number,w=.01)=>luma(run(g,[x,y,2],[0,0,1],[0,0],core[Math.floor(y/.32)%4]!,w));
 const grid=(g:string)=>{const rows=Array.from({length:24},(_,r)=>{let s=0;for(let k=0;k<24;k++)s+=at(g,-4+k*.37+.05,.1+r*.16);return s/24;});
  const cols=Array.from({length:24},(_,k)=>{let s=0;for(let r=0;r<24;r++)s+=at(g,-4+k*.37+.05,.1+r*.16);return s/24;});return {rows:sd(rows),cols:sd(cols)};};
 const base=grid(w39),head=grid(w41);
 assert.ok(base.rows>base.cols,'wave 39 left the core banded');
 assert.ok(head.cols>head.rows,`now it varies more across (${head.cols.toFixed(3)}) than course to course (${head.rows.toFixed(3)})`);
 // a bed joint every course close up, gone far off
 const y=3*NORTH_PIER.fine,x=-4+.6;
 assert.ok(at(w41,x,y+.005)<.8*at(w41,x,y+.2),'a joint at the bed close up');
 const far=(yy:number)=>at(w41,x,yy,.2);
 assert.ok(Math.abs(far(y+.005)/far(y+.2)-1)<.02,'far off (0.2 m a pixel) no joint line within the stone');
});

test('wave 41 F3: the dressing bands drawn toward the stone; nothing outside the piers or over the cap\'s shadow changes',()=>{
 const imp=rgb(NORTH_IMPOST.colour),at=(g:string,c:readonly number[],p=[-9,15,0],ps=[0,0])=>run(g,p,[-1,0,0],ps,c);
 const k=luma(at(w41,imp))/luma(stone);
 assert.ok(k<luma(imp)/luma(stone)&&k>1.2,`the impost ${k.toFixed(2)} of the stone (was ${(luma(imp)/luma(stone)).toFixed(2)}), still a band`);
 assert.deepEqual(at(w41,imp,[-30,15,0]),at(w39,imp,[-30,15,0]),'outside the pier\'s box: as wave 39');
 assert.deepEqual(at(w41,stone,[-9,19.9,0],[F,0]),at(w39,stone,[-9,19.9,0],[F,0]),'in the cap\'s shadow: as wave 39');
 assert.deepEqual(at(w41,rgb(0x8899aa)),at(w39,rgb(0x8899aa)),'another colour, unmarked: as wave 39');
 const top=(g:string)=>run(g,[-9,15,0],[0,1,0],[F,0],stone);
 assert.deepEqual(top(w41),top(w39),'the course tops: wave 39\'s');
});

test('wave 41 F3: the rib web darker toward the soffit edge, its upper face kept',()=>{
 const g=northRibW41(),cream=rgb(0xe4dcc4),at=(v:number)=>luma(run(g,[0,0,0],[-1,0,0],[-.1-.3*v,150],cream));
 assert.ok(Math.abs(at(0)/luma(cream)-NB_RIB_W41.foot)<1e-3,'the soffit edge at `foot`');
 assert.ok(at(.3)>at(0)&&at(.3)<luma(cream),'rising up the web');
 assert.ok(Math.abs(at(1)-luma(cream))<1e-6&&Math.abs(at(.7)-luma(cream))<1e-6,'the upper face as before');
 assert.deepEqual(run(g,[0,0,0],[-1,0,0],[.64,10],cream),cream,'unmarked: untouched');
});

test('wave 41 F3/s1: the girders graded from below, lit at the springing, dark up into the deck; inner girders darker',()=>{
 const span={c:[0,0] as [number,number],along:25,across:12,spring:2,top:10,slope:0,radius:1e6};
 const g2=northSoffitW41([span],[0,1],[-1,0]),steel=rgb(NB_SOFFIT_W41.colours[0]!);
 const at=(x:number,y:number,c=steel)=>luma(run(g2,[x,y,5],[0,-1,0],[0,0],c));
 assert.ok(at(-11,2)>1.4*at(-11,9.9),'the springing lighter than the deck\'s soffit');
 assert.ok(Math.abs(at(-11.99,2)/luma(steel)-NB_SOFFIT_W41.spring*NB_SOFFIT_W41.under)<.01,'`spring` at the springing, at the edge (an underside)');
 // pass 2: an underside lit over a web beside it
 assert.ok(luma(run(g2,[-11,9.9,5],[0,-1,0],[0,0],steel))>1.5*luma(run(g2,[-11,9.9,5],[-1,0,0],[0,0],steel)),'the underside over the web under the deck');
 // pass 3: a web graded up its own depth (radius 1e6: the arc flat, its bottom flange at top - depth)
 const web=(v:number)=>luma(run(g2,[-11,10-NORTH_BRIDGE.rib.depth*(1-v),5],[-1,0,0],[0,0],steel));
 assert.ok(web(.05)>1.6*web(.95),`the web lit at its foot ${web(.05).toFixed(4)}, dark under the deck ${web(.95).toFixed(4)}`);
 assert.ok(at(0,6)<at(-11,6),'the middle girders darker than the outer');
 assert.equal(at(-11,6,rgb(0xe4dcc4)),luma(rgb(0xe4dcc4)),'the cream rib face untouched');
 assert.equal(at(-11,11),luma(steel),'over the deck: untouched');
 assert.equal(at(-30,6),luma(steel),'beside the bridge: untouched');
});

test('wave 41 F3: in the day program only, a box for every pier and span; no triangle added',()=>{
 const m=mesh.material as THREE.Material,compile=()=>{const lib=THREE.ShaderLib.lambert!,s={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 const day=compile();
 for(const mark of ['north-piers-w41-begin','north-rib-w41-begin','north-soffit-w41-begin'])assert.ok(day.includes(`// ${mark}`),`${mark} in the day program`);
 const pierBlock=day.slice(day.indexOf('// north-piers-w41-begin'),day.indexOf('// north-piers-w41-end'));
 assert.equal(pierBlock.split('float w41L').length-1,NORTH_BRIDGE.piers.length,'one box a pier');
 const spanBlock=day.slice(day.indexOf('// north-soffit-w41-begin'),day.indexOf('// north-soffit-w41-end'));
 assert.equal(spanBlock.split('float w41X').length-1,NORTH_BRIDGE.spans.length,'one box a span');
 WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;try{const night=compile();assert.ok(!night.includes('w41'),'not in the night program');}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}
});
