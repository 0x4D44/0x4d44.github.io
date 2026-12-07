// Wave 43, station roof seen from above (both 38ed197f station baselines, S1): the near glass drawn to an even silver with its bars kept,
// and the gable heads framed and glazed.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addGableFaces,addRoofSheen} from '../src/waverley-roof.ts';
import {WAVERLEY_W43_GABLE,WAVERLEY_W43_GLASS} from '../src/waverley-roof-w43.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W43 S1 day: looking west over the roof the near panes drawn to one even silver level; bars, glare, far rows, east views and night kept',()=>{
 const fs=compile((()=>{const m=new THREE.MeshLambertMaterial();addRoofSheen(m);return m;})());
 assert.ok(fs.indexOf('waverley-roof-w43-glass-begin')>fs.indexOf('waverley-roof-w42-east-end'),'after waves 41-42, after the haze');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w43-glass')));
 // the eye 20 m east of the fragment (look 1: looking west) `up` m over it; fw: the view-space metres per pixel (.02: a 0.3 m column over 15 px)
 const run=(c:number[],{look=1,up=8,day=1,x=3,fw=.02}:{look?:number;up?:number;day?:number;x?:number;fw?:number}={})=>withWidth(fw,()=>{
  const vars:Record<string,unknown>={gl_FragColor:[...c,1],vViewPosition:[20*look,up,-5],viewMatrix:toValue(new THREE.Matrix4()),WAVERLEY_SHEEN_DAY:day,cameraPosition:[x+20*look,8+up,-5]};
  code({vars:vars as never});return (vars.gl_FragColor as number[]).slice(0,3);});
 // MEASURED, BASE 38ed197f wv-roof-from-north-bridge x 720-860 y 572-595: the panes p10/p50 55/86 under a sky of 172
 const sky=172/255,dark=55/255,mid=86/255,g=(v:number)=>[v,v,v];
 const a=luma(run(g(dark))),b=luma(run(g(mid)));
 assert.ok(b/sky>.5&&b/sky<.66,`the median pane ${(mid/sky).toFixed(2)} -> ${(b/sky).toFixed(2)} of the sky (R-wv1-a ~.55-.6)`);
 assert.ok(b-a<.3*(mid-dark),`even: the p10-p50 spread ${(255*(mid-dark)).toFixed(0)} -> ${(255*(b-a)).toFixed(0)} luma`);
 let last=0;for(let v=.02;v<1;v+=.02){const l=luma(run(g(v)));assert.ok(l>=last-1e-9,`monotonic at ${v.toFixed(2)}`);last=l;}
 // the bars (wave 41's cap .56) and the glare keep their level, so the bars stay over the panes (waverley-w26-roof.test.ts:67)
 const bar=.56;assert.ok(Math.abs(luma(run(g(bar)))-bar)<1e-6,'bars kept');
 assert.ok(bar/b>1.25,`bars ${(bar/b).toFixed(2)} x the panes`);
 assert.ok(Math.abs(luma(run(g(.95)))-.95)<1e-6,'glare kept');
 const out=run(g(mid));assert.ok(out[2]!>out[0]!&&(out[2]!-out[0]!)*255<=8,'a touch cool, no tint over 8 of 255');
 assert.ok(luma(run(g(mid),{x:5.8}))>luma(run(g(mid),{x:.2}))*1.05,'brighter toward the ridge');
 const same=(c:number[])=>c.every(v=>Math.abs(v-mid)<1e-9);
 assert.ok(same(run(g(mid),{look:-1})),'looking east (wave 42) keeps BASE');
 assert.ok(same(run(g(mid),{day:0})),'night');
 assert.ok(same(run(g(mid),{up:1})),'from near the glass\'s height');
 assert.ok(same(run(g(mid),{fw:.2})),'far rows, panes unresolved, keep BASE');
 assert.ok(WAVERLEY_W43_GLASS.pane[1]<bar,'the bar mask under the bars');
});

test('W43 S1 day: every gable head from over the crests a pale neutral silver ruled by vertical slats near, plain far; platforms and night kept',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m);
 assert.ok(fs.indexOf('waverley-gable-w43-begin')>fs.indexOf('waverley-gable-w39-end'),'after waves 38-39, on the displayed colour');
 const lib=fs.slice(fs.indexOf('float waverleyGablePulse('),fs.indexOf('float waverleyGableBars('));
 const code=new Glsl(lib).snippet(between(fs,'waverley-gable-w43'));
 const G=WAVERLEY_W43_GABLE,F=WAVERLEY_GABLE_FACE,d=[F.out[1],-F.out[0]],face=[.72,.71,.66];
 // along: metres along the gable; fw: the slat coordinate's span per pixel (.05: a 0.35 m slat over 20 px, the near head)
 const run=(along:number,{fw=.05,out=1,day=1,eye=16.7,c=face}:{fw?:number;out?:number;day?:number;eye?:number;c?:number[]}={})=>withWidth(fw,()=>{
  const vars:Record<string,unknown>={vGableWorld:[d[0]!*along,9,d[1]!*along],gl_FragColor:[...c,1],gableOut:out,WAVERLEY_GABLE_SKY_DAY:day,cameraPosition:[0,eye,0]};
  code({vars:vars as never});return (vars.gl_FragColor as number[]).slice(0,3);});
 const L=luma(face),n=140,P=G.slat.period;
 const near=Array.from({length:n},(_,i)=>run(3+P*i/n)),far=Array.from({length:n},(_,i)=>run(3+P*i/n,{fw:.6}));
 const mean=(a:number[][])=>a.reduce((s,c)=>s+luma(c),0)/a.length,ls=near.map(luma);
 // neutral silver, not buff and not blue (R-wv1-a rgb ~97,97,98), pale (R-wv1-a3), the slats' mean about the face's own level
 for(const c of [...near,...far])assert.ok(Math.abs(c[0]!-c[2]!)<.03,`neutral: ${c.map(v=>(255*v).toFixed(0))}`);
 assert.ok(face[0]!-face[2]!>.05,'the buff it replaces');
 // pass 5 (w43 roof p2 score: near heads a flat bright face, far heads sparkling white): the slats' mean ~.86 near and far alike
 const S=G.slat,k=1+(S.shadeTone-1)*S.shade/P+(S.litTone-1)*S.lit/P;
 assert.ok(k>.84&&k<.9,`far heads dimmed ${(100*(1-k)).toFixed(0)}% (asked ~10-15%)`);
 assert.ok(Math.abs(mean(near)/L-G.tone*k)<.03&&Math.abs(mean(far)/L-G.tone*k*G.far)<.03,`near ${(mean(near)/L).toFixed(3)} far ${(mean(far)/L).toFixed(3)} of the face: one material, the far faces x far (pass 5b)`);
 assert.ok(G.far>=.88&&G.far<1,'far heads dimmed a little more, never lifted');
 assert.ok(Math.min(...ls)<.65*G.tone*L&&Math.max(...ls)>1.05*mean(near),'near: dark grooves ~.6 of the face and a lit edge');
 const fl=far.map(luma);assert.ok(Math.max(...fl)-Math.min(...fl)<1e-6,'far: plain, no speckle');
 const same=(c:number[])=>c.every((v,i)=>Math.abs(v-face[i]!)<1e-9);
 assert.ok(same(run(3.1,{out:0})),'the station-side face kept');
 assert.ok(same(run(3.1,{day:0})),'night kept');
 assert.ok(same(run(3.1,{eye:5})),'from the platforms kept (pass 3: wv-roof-underside)');
 assert.ok(luma(run(3.1,{fw:.6,c:[.95,.95,.95]}))<=.95+1e-3,'nothing bright lifted over its level');
});
