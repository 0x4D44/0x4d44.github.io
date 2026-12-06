// Wave 33 frontage (F6, F1; both frontage baselines fe31e32c; R-wv2-a2, R-wv2-b): the street fronts a warm grey-brown, not a pink-lilac,
// in parted blocks; the Mound's attic and dormer panes clear of their faces in depth (they z-fought);
// the street volutes a spiral on shade; the attic deck slate, not white. By day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,GABLE_SCROLL_W27,PANE_PROUD_W33,VOLUTE_W33} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W32,balmoralStone32} from '../src/waverley-frontage-tone.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const stone=rgb(BALMORAL_COLOURS.stone);
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const P=10,S=[0,0,-1],W=[-1,0,0];
/** balmoralStone32 on one fragment at [x, m over P, z] with normal n and albedo col; `fw` fwidth (courses a pixel) */
const run=(kind:'facade'|'tower',col:readonly number[],n:readonly number[],at:[number,number,number],fw=.002)=>{DERIVATIVES.width=fw;
 const cam=[at[0]-100*n[0]!,P+at[1]-100*n[1]!,at[2]-100*n[2]!];
 const vars:Record<string,Value>={diffuseColor:[...col,1],vColor:[...col],vNormal:[...n],viewMatrix:I4(),cameraPosition:cam,vViewPosition:[cam[0]!-at[0],cam[1]!-(P+at[1]),cam[2]!-at[2]],sky:[.7,.7,.7]};
 try{glsl.run(block(balmoralStone32('1.0',P,kind),'balmoral-stone-32').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};
const hsv=(c:readonly number[])=>{const [r,g,b]=c.map(v=>255*Math.pow(Math.max(v,0),1/2.2)) as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 const h=d===0?0:mx===r?60*(((g-b)/d+6)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);return {h,s:mx?d/mx:0,gb:g-b};};
/** the east end's stone before wave 32's tint (MEASURED 44,34,25 sRGB, hue 28; waverley-frontage-w32.test.ts) as a linear albedo at the stone's luma */
const sepia=(()=>{const c=[44,34,25].map(v=>Math.pow(v/255,2.2));return c.map(v=>v*luma(stone)/luma(c));})();

test('wave 33 F6: the street fronts\' stone a grey-brown, less saturated, green well over blue',()=>{
 for(const kind of ['facade','tower'] as const){
  const c=hsv(run(kind,sepia,S,[0,30,0],10));// far (no blocks), over the courses' soot
  assert.ok(c.h>=21&&c.h<=24&&c.s<.28&&c.s>.2&&c.gb>3,`${kind} hue ${c.h.toFixed(1)} saturation ${c.s.toFixed(2)} green over blue ${c.gb.toFixed(1)}`);
 }
});

test('wave 33 F6: the street fronts\' blocks part in tone, none on the Mound',()=>{
 const A=BALMORAL_W32.ashlar,row=(n:number[])=>Array.from({length:24},(_,i)=>luma(run('facade',stone,n,n===S?[(i+.5)*A.block,6.5*A.course,0]:[0,6.5*A.course,(i+.5)*A.block],.1)));
 const l=row(S),m=row(W);
 assert.ok(Math.max(...l)/Math.min(...l)>1.45,`${(Math.max(...l)/Math.min(...l)).toFixed(2)}`);
 assert.ok(Math.max(...m)-Math.min(...m)<1e-9,'not on the Mound');
});

const structure=()=>{const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry;
 return {p:g.getAttribute('position'),c:g.getAttribute('color'),n:g.getAttribute('normal'),P0:scene().group.getObjectByName('waverley-frontage')!.userData.frontage.P as number};};
const isC=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,hex:number)=>{const k=rgb(hex);return Math.abs(c.getX(i)-k[0]!)<1e-3&&Math.abs(c.getY(i)-k[1]!)<1e-3&&Math.abs(c.getZ(i)-k[2]!)<1e-3;};

test('wave 33 F6/F1: every west attic pane stands clear of the stone and dressing just behind it (they z-fought from the Mound)',()=>{
 const {p,c,n,P0}=structure(),back:number[]=[],panes:number[]=[];
 for(let i=0;i<p.count;i++){if(p.getX(i)>45||p.getZ(i)<-118||n.getX(i)>-.9||Math.abs(n.getY(i))>.01||p.getY(i)<P0+26||p.getY(i)>P0+32.5)continue;
  if(isC(c,i,BALMORAL_COLOURS.pane))panes.push(i);else if(isC(c,i,BALMORAL_COLOURS.stone)||isC(c,i,BALMORAL_COLOURS.cornice))back.push(i);}
 assert.ok(panes.length>=20,`${panes.length}`);
 // a face's corner beside the pane's (0.8 m across, 1.2 m up), measured along the pane's normal; the west dome (z under -118) left out
 for(const i of panes)for(const j of back){const dx=p.getX(i)-p.getX(j),dz=p.getZ(i)-p.getZ(j),nx=n.getX(i),nz=n.getZ(i);
  if(Math.abs(nx*n.getX(j)+nz*n.getZ(j)-1)>1e-3||Math.abs(dz*nx-dx*nz)>.8||Math.abs(p.getY(i)-p.getY(j))>1.2)continue;
  const d=dx*nx+dz*nz;assert.ok(!(d>0&&d<.06),`a pane ${d.toFixed(3)} m before its face at ${p.getX(i).toFixed(1)},${(p.getY(i)-P0).toFixed(1)},${p.getZ(i).toFixed(1)}`);}
 assert.ok(PANE_PROUD_W33.proud>=.2);
});

test('wave 33 F1: the street volutes\' pale spiral stands on a sooted octagon',()=>{
 const {p,c,n,P0}=structure();let ground=0;
 // eight sooted corners running, on one radius of a volute's `back`
 const R=[GABLE_SCROLL_W27.r[0]*VOLUTE_W33.back,GABLE_SCROLL_W27.r[1]*VOLUTE_W33.back];
 for(let i=0;i+7<p.count;i++){let cx=0,cy=0,cz=0,ok=true;
  for(let k=0;k<8&&ok;k++){ok=isC(c,i+k,VOLUTE_W33.ground)&&p.getY(i+k)>P0+26&&Math.abs(n.getY(i+k))<.05;cx+=p.getX(i+k)/8;cy+=p.getY(i+k)/8;cz+=p.getZ(i+k)/8;}
  if(!ok)continue;const r=Array.from({length:8},(_,k)=>Math.hypot(p.getX(i+k)-cx,p.getY(i+k)-cy,p.getZ(i+k)-cz));
  if(Math.max(...r)-Math.min(...r)<1e-3&&r[0]!>R[0]!-.01&&r[0]!<R[1]!+.01)ground++;}
 assert.ok(ground>=16,`${ground} sooted octagons`);
 assert.ok(VOLUTE_W33.back>1&&VOLUTE_W33.band<1);
});

test('wave 33 F1: the attic deck inside the mansard ring is slate, not white',()=>{
 const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),n=g.getAttribute('normal');
 const P0=scene().group.getObjectByName('waverley-frontage')!.userData.frontage.P as number,y2=P0+BALMORAL_LEVELS.mansard,slate=rgb(BALMORAL_COLOURS.slate);
 let white=0,deck=0;
 for(let i=0;i<p.count;i++){if(Math.abs(p.getY(i)-y2)>1e-3||n.getY(i)<.99)continue;
  if(c.getX(i)>.99&&c.getY(i)>.99&&c.getZ(i)>.99)white++;
  if(Math.abs(c.getX(i)-slate[0]!)<1e-3&&Math.abs(c.getZ(i)-slate[2]!)<1e-3)deck++;}
 assert.equal(white,0,'no white up-facing face at the deck');
 assert.ok(deck>=9,`${deck} slate deck vertices`);
});
