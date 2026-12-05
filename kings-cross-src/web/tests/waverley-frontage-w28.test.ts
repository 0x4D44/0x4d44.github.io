// Wave 28 frontage (F6, F1; frontage baseline b415d3d0 s1 and the w27-frontage p2 score; R-wv2-b, R-wv2-a2): the Mound's gables darker
// than the walls in a warm grey, soot streaks hanging from the courses, the Mound faces' bays alternately set back with a cast shadow,
// hard shadows under the cornice and string courses, and larger volutes with a lit upper curl. By day only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,GABLE_SCROLL_W27} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W28,balmoralStone28} from '../src/waverley-frontage-tone.ts';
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
const shaderOf=(name:string,level=0)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const m=scene().group.getObjectByName(name) as THREE.Mesh;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};

const P=10,FAC={cornice:BALMORAL_LEVELS.cornice,bay:BALMORAL_LEVELS.bay};
const run=(facade:boolean,n:number[],at:[number,number,number],o:{sky?:number;fw?:number;u?:number}={})=>{DERIVATIVES.width=o.fw??.002;
 const s=o.sky??.7,vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:n,viewMatrix:I4(),cameraPosition:[at[0],P+at[1],at[2]],vViewPosition:[0,0,0],sky:[s,s,s],vMapUv:[o.u??.2,.5]};
 try{glsl.run(block(balmoralStone28('1.0',P,facade?FAC:false),'balmoral-stone-28').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};
const W=[-1,0,0],S=[0,0,-1];
// a point clear of every streak (an unstreaked column at a height no source reaches far): found by scanning
const clearAt=(h:number)=>{let best=0,bx=NaN;for(let i=0;i<400;i++){const x=i*.37,l=luma(run(false,W,[x,h,0]));if(l>best){best=l;bx=x;}}return bx;};

test('wave 28 F6: by day the Mound\'s gables, dormers and stacks darker than the walls, a warm grey; walls, street fronts and the night kept',()=>{
 // main b415d3d0: Mound gable heads (300,150)-(350,200) MEASURED (146,144,129) against the body's (147,129,106); R-wv2-b about 0.8 of the body
 const x=clearAt(27.5);assert.ok(Number.isFinite(x));
 const g=run(false,W,[x,27.5,0]);
 const r=luma(g)/luma(stone);assert.ok(r>.45&&r<.75,`gable ${r.toFixed(3)} of the stone (linear; about 0.75-0.85 in sRGB)`);
 // pass 2 (p1 MEASURED (122,103,91), pinker than R-wv2-b's warm grey, B/R 0.87): a warm grey, greyer than the honey walls, still red over blue
 assert.ok(g[0]!>g[1]!&&g[1]!>g[2]!,'still warm');
 assert.ok(g[2]!/g[0]!>stone[2]!/stone[0]!,'greyer than the walls\' honey');
 assert.deepEqual(run(false,S,[x,27.5,0]).map(v=>+v.toFixed(6)),run(false,S,[x,27.5,0],{sky:.7}).map(v=>+v.toFixed(6)));
 assert.ok(luma(run(false,S,[x,27.5,0]))>luma(g)*1.2,'the street fronts\' gables keep their tone');
 assert.deepEqual(run(false,W,[x,27.5,0],{sky:.05}),stone,'the night kept');
});

test('wave 28 F6: soot streaks hang from the courses on the Mound faces in columns a metre or more across, none far off',()=>{
 const row=(h:number,fw=.002,n=W)=>Array.from({length:320},(_,i)=>luma(run(false,n,[i*.05,h,0],{fw})));
 const under=row(BALMORAL_W28.streak.sources[1]-.8),spread=(a:number[])=>Math.max(...a)/Math.min(...a);
 assert.ok(spread(under)>1.25,`streaked under a sill course (max/min ${spread(under).toFixed(2)})`);
 for(let i=1;i<under.length;i++)assert.ok(Math.abs(under[i]!/under[i-1]!-1)<.12,'soft-edged, no speckle: 5 cm apart differ little');
 assert.ok(spread(row(BALMORAL_W28.streak.sources[1]-.8,1.0))<1.0001,'far (a column under a few px) no streaks');
 assert.ok(spread(row(BALMORAL_W28.streak.sources[1]-.8,.002,S))<1.0001,'the street fronts not streaked');
 assert.ok(spread(row(-2))<1.0001,'not under the street');
});

test('wave 28 F1: the facade\'s Mound bays alternately set back with a cast shadow; a hard shadow under the cornice and courses',()=>{
 const B=BALMORAL_W28.bays,x=1000;// x: a column the streaks miss is not needed here, the streak term is the same at both u
 const at=(u:number,h=6.0,n=W)=>luma(run(true,n,[x,h,0],{u}));
 const fwd=at(.5),back=at(B.group+1.5),edge=at(B.group+.01);// near (fw .002); pass 4e: the Mound's ~0.3 m a pixel keeps them too
 {DERIVATIVES.width=.35;const m=(u:number)=>luma(run(true,W,[x,6,0],{u,fw:.35}));try{assert.ok(m(B.group+.01)<m(.5)*.75,'the Mound view keeps the bays');}finally{DERIVATIVES.width=.002;}}
 assert.ok(back<fwd*.95,`set-back group darker (${(back/fwd).toFixed(3)})`);
 assert.ok(edge<back*.8,`the forward group's shadow at its edge (${(edge/back).toFixed(3)})`);
 assert.ok(Math.abs(at(.5,6,S)-at(B.group+1.5,6,S))<1e-6,'the street fronts not banded');
 // pass 4d (p3: wv-overview x 590-670 banded by the bays, a dark line at x ~598): far off (wv-overview, about 1.1 m a pixel) no bays
 const far=(u:number)=>{DERIVATIVES.width=1.1;try{return luma(run(true,W,[x,6,0],{u,fw:1.1}));}finally{DERIVATIVES.width=.002;}};
 assert.ok(Math.abs(far(.5)-far(B.group+.01))<1e-6,'no bays far off');
 const C=BALMORAL_LEVELS.cornice,O=BALMORAL_W28.soffit;
 assert.ok(at(.5,C-.1,S)<at(.5,C-1.5,S)*.6,'under the cornice a deep shadow on the street fronts');
 assert.ok(at(.5,O.courses[2]-.1,S)<at(.5,O.courses[2]-.8,S)*.75,'under a string course too');
 assert.ok(at(.5,C-.1)<at(.5,C-1.5)*.85&&at(.5,C-.1)>at(.5,C-.1,S),'lighter on the sunlit Mound faces');
});

test('wave 28 F1: volutes 6-8 px across at the east end\'s 9 px/m, the upper turn lit',()=>{
 const G=GABLE_SCROLL_W27;assert.ok(2*G.r[0]*9>=6&&2*G.r[1]*9<=9.5,'diameter 6-9 px');
 const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,c=g.getAttribute('color'),nn=g.getAttribute('normal'),k=rgb(GABLE_SCROLL_W27.colour);// pass 4: the dressing stone, lit by its tipped normal (the pale surround read as white flecks far off)
 let lit=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-k[0]!)<1e-3&&Math.abs(c.getY(i)-k[1]!)<1e-3&&Math.abs(c.getZ(i)-k[2]!)<1e-3&&nn.getY(i)>.5)lit++;
 assert.ok(lit/4>=20,`${lit/4} lit upper curls`);
});

test('wave 28 pass 4b: by day the Mound faces\' volutes take the gables\' tone; the street fronts\' and the night kept',()=>{
 // p3: the curls in the dressing colour stood pale on the darkened gables, white flecks from the Mound (about (200,161), (240,161))
 const v=rgb(GABLE_SCROLL_W27.colour),go=(n:number[],sky=.7)=>{const vars:Record<string,Value>={diffuseColor:[...v,1],vColor:[...v],vNormal:n,viewMatrix:I4(),cameraPosition:[0,P+30,0],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
  glsl.run(block(balmoralStone28('0.0',P,false,v),'balmoral-stone-28').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const m=go(W);assert.ok(luma(m)<.7*luma(v),`Mound volute ${(luma(m)/luma(v)).toFixed(3)} of its dressing`);
 for(let k=0;k<3;k++)assert.ok(Math.abs(m[k]!/v[k]!-BALMORAL_W28.gable[k]!)<.03,'the gables\' tint');
 assert.ok(Math.abs(luma(go(S))-luma(v))<1e-6,'street fronts kept');
 assert.ok(Math.abs(luma(go(W,.05))-luma(v))<1e-6,'night kept');
});

test('wave 28: in the day programs only',()=>{
 for(const name of ['waverley-frontage-structure','waverley-balmoral-facade']){
  assert.ok(shaderOf(name).includes('// balmoral-stone-28-begin'),`${name} by day`);assert.ok(!shaderOf(name,.5).includes('balmoral-stone-28'),`${name} not at night`);}
});
