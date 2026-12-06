// Wave 30 frontage (F1, F6; both frontage baselines 4a847bfc; R-wv2-a2, R-wv2-b): shadow bands under the frieze, balcony and sills that
// show, a lit cornice lip over its shadowed frieze, long soot streaks, bays parted in value, the Mound's upper storeys darker, the Mound's
// canted bays modelled on their splays, and rounder volutes. By day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,GABLE_SCROLL_W27,VOLUTE_W30} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W29,BALMORAL_W30,balmoralStone30} from '../src/waverley-frontage-tone.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,Sampler,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const stone=rgb(BALMORAL_COLOURS.stone),frieze=rgb(BALMORAL_COLOURS.frieze);
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const shaderOf=(name:string,level=0)=>{const m=scene().group.getObjectByName(name) as THREE.Mesh;WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};
const P=10,S=[0,0,-1],W=[-1,0,0];
const SPLAYS={lit:[[-.49,.87]] as [number,number][],dark:[[-.87,-.49]] as [number,number][],box:[0,-200,100,200]};
/** the chunk on one fragment at world [x, m over P, z] with normal n, colour col; `sky` the hemisphere's sky luma, `fw` fwidth */
const run=(facade:boolean,col:readonly number[],n:number[],at:[number,number,number],o:{sky?:number;fw?:number}={})=>{DERIVATIVES.width=o.fw??.002;
 const s=o.sky??.7,cam=[at[0]-100*n[0]!,P+at[1],at[2]-100*n[2]!];
 const vars:Record<string,Value>={diffuseColor:[...col,1],vColor:[...col],map:new Sampler(col),vNormal:n,viewMatrix:I4(),cameraPosition:cam,vViewPosition:[cam[0]!-at[0],cam[1]!-(P+at[1]),cam[2]!-at[2]],sky:[s,s,s],vMapUv:[.2,.5]};
 try{glsl.run(block(balmoralStone30('1.0',P,facade,frieze,SPLAYS),'balmoral-stone-30').replaceAll('hemisphereLights[0].skyColor','sky'),{vars,fns:{texture2D:(m,_uv)=>[...((m as Sampler).data as number[])]}});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};

test('wave 30 F1: on the street fronts a hard shadow a few pixels deep under the frieze, the balcony and each sill, no darker than its tone',()=>{
 const B=BALMORAL_W30.bands,fw=.083;// the east end's 12 px/m
 // a wall x where no streak hangs and the bays' noise is the same either side of a band
 const at=(h:number,x=1.3)=>luma(run(true,stone,S,[x,h,0],{fw}));
 const levels:[number,number,readonly number[]][]=[[B.frieze,B.px[0],B.m[0]],[B.balcony,B.px[1],B.m[1]],...B.sills.map(y=>[y,B.px[2],B.m[2]] as [number,number,readonly number[]])];
 for(const [y,px,m] of levels){
  const depth=Math.min(Math.max(px*fw,m[0]!),m[1]!),ref=at(y-depth-.6);
  assert.ok(depth>=.3,`${y} m: at least ${depth.toFixed(2)} m, 3-4 px at 12 px/m`);
  assert.ok(at(y-.85*depth)<ref*.6,`${y} m: the band's foot still dark (${(at(y-.85*depth)/ref).toFixed(2)})`);
  // wave 29's own band (2-3.5 px) is not darkened again: the top stays at the tone
  assert.ok(at(y-.02)>ref*B.tone*.85,`${y} m: no darker than its tone at the top`);
  // pass 5: the band nearly neutral, not wave 29's warm power at this depth (the p4 capture's (42,33,22) on the bows)
  {const c=run(true,stone,S,[1.3,y-.5*depth,0],{fw});assert.ok(c[2]!/c[0]!>.85*stone[2]!/stone[0]!,`${y} m: the band not a saturated brown (wave 29's warm power gives 0.63)`);}
 }
 // the bows' head shade: from B.top down
 assert.ok(at(B.top-.1)<at(B.top+.3)*.6,'the bows take the band from their head shade down');
 assert.ok(BALMORAL_W29.sill.px<BALMORAL_W30.bands.px[2],'deeper than wave 29\'s sill line');
});

test('wave 30 F1: the main cornice\'s upright face a lit lip over its frieze in shadow, on the street fronts only',()=>{
 const C=BALMORAL_W30.cornice,face=luma(run(false,frieze,S,[1,(C.face[0]+C.face[1])/2,0])),under=luma(run(false,frieze,S,[1,(C.frieze[0]+C.frieze[1])/2,0]));
 assert.ok(face>luma(frieze)*1.8,`the lip ${(face/luma(frieze)).toFixed(2)} of the frieze colour`);
 assert.ok(under<luma(frieze)*.75,'the frieze in shade');
 assert.ok(Math.abs(luma(run(false,frieze,[0,-1,0],[1,25.2,0]))/luma(frieze)-1)<.01,'not the soffit');
 assert.ok(Math.abs(luma(run(false,stone,S,[1.3,25.2,0]))/luma(stone)-1)<.01,'not the stone');
});

test('wave 30 F6: long soot streaks hang from the cornice, and the street fronts\' bays part in value',()=>{
 const fw=.083,row=(h:number,n=S,sh=0)=>Array.from({length:400},(_,i)=>luma(run(true,stone,n,n===S?[i*.05+sh,h,0]:[0,h,i*.05+sh],{fw})));
 for(const n of [S,W]){
  const r=row(20.6,n),lo=Math.min(...r),hi=Math.max(...r);
  assert.ok(lo<hi*.75,`streaks part the wall at 20.6 m (${(lo/hi).toFixed(2)})`);
  const far=Array.from({length:200},(_,i)=>luma(run(true,stone,n,n===S?[i*.1,20.6,0]:[0,20.6,i*.1],{fw:1})));
  assert.ok(Math.min(...far)>Math.max(...far)*(n===S?1-2*BALMORAL_W30.bays.k-.02:.99),'no streaks far off');
 }
 // under the streaks' reach the street fronts still vary bay to bay; the Mound faces don't take the bays' noise
 const low=[...row(2,S),...row(2,S,20),...row(2,S,40)];assert.ok(Math.min(...low)<Math.max(...low)*.85,`the bays part in value (${(Math.min(...low)/Math.max(...low)).toFixed(3)})`);
 const lowW=row(.5,W);// under the longest streak's reachassert.ok(Math.min(...lowW)>Math.max(...lowW)*.99,'not on the Mound');
 // the means hold within a tenth (the lift)
 const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length,all=[...row(20.6),...row(16),...row(10),...row(3)];
 assert.ok(Math.abs(mean(all)/luma(stone)-1)<.1,`street mean ${(mean(all)/luma(stone)).toFixed(3)}`);
});

test('wave 30 F6/F1: the Mound\'s upper storeys darker; its canted bays\' sunward splay lit and the far one in shade',()=>{
 const at=(h:number,n=W)=>luma(run(true,stone,n,[0,h,.37]));
 assert.ok(at(23)<at(8)*.92,'the upper storeys darker');
 const lit=luma(run(true,stone,[-.49,0,.87],[0,8,.37])),dark=luma(run(true,stone,[-.87,0,-.49],[0,8,.37])),front=at(8);
 assert.ok(lit>front*1.2,`the sunward splay ${(lit/front).toFixed(2)} of the front`);
 assert.ok(dark<front*.6,`the far splay ${(dark/front).toFixed(2)}`);
 // outside the bays' plan box no splay rule
 const out={...SPLAYS,box:[500,500,600,600]};
 const r=(()=>{const s=.7,vars:Record<string,Value>={diffuseColor:[...stone,1],vColor:[...stone],map:new Sampler(stone),vNormal:[-.49,0,.87],viewMatrix:I4(),cameraPosition:[-49,P+8,87],vViewPosition:[-49,0,87],sky:[s,s,s],vMapUv:[.2,.5]};
  glsl.run(block(balmoralStone30('1.0',P,true,frieze,out),'balmoral-stone-30').replaceAll('hemisphereLights[0].skyColor','sky'),{vars,fns:{texture2D:(m)=>[...((m as Sampler).data as number[])]}});return (vars.diffuseColor as number[]).slice(0,3);})();
 assert.ok(luma(r)<lit*.8,'outside the box the splay is not lit');
});

test('wave 30: by night nothing; the facade and the paint carry it by day only, the night programs keep their bytes',()=>{
 for(const facade of [true,false])for(const c of [stone,frieze])assert.deepEqual(run(facade,c,S,[1.3,23.5,0],{sky:.05}),c,'the night kept');
 for(const name of ['waverley-balmoral-facade','waverley-frontage-structure']){
  assert.ok(shaderOf(name).includes('balmoral-stone-30-begin'),`${name} day`);
  assert.ok(!shaderOf(name,.5).includes('balmoral-stone-30-begin'),`${name} night`);
 }
 const sp=(scene().group.getObjectByName('waverley-frontage')!.userData.frontage.hotel as {splays:typeof SPLAYS}).splays;
 assert.ok(sp.lit.length>=3&&sp.dark.length===sp.lit.length,'the Mound\'s three canted bays');
 for(const [k,l] of sp.lit.entries())assert.ok(l[1]>sp.dark[k]![1],'the lit splay faces more south');
});

test('wave 30 F1: the volutes\' curl in rounder steps round a larger dark eye',()=>{
 assert.ok(VOLUTE_W30.split>=2&&VOLUTE_W30.eyeSides>=6&&VOLUTE_W30.eye>GABLE_SCROLL_W27.curl.eye,'rounder and a larger eye');
 const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,c=g.getAttribute('color'),k=rgb(BALMORAL_COLOURS.headShade),p=g.getAttribute('position');
 // the eyes: headShade hexagons (6 vertices each, the poly's fan) on the gables over the cornice
 let eyes=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-k[0]!)<1e-4&&Math.abs(c.getY(i)-k[1]!)<1e-4&&Math.abs(c.getZ(i)-k[2]!)<1e-4&&p.getY(i)>0)eyes++;
 assert.ok(eyes>0);
});
