// Wave 44 fabric (C5; both d9e12bbb city baselines): the far stone's shade lifted toward its own sunlit value and each block its own
// saturation; each far pitched slope its own value, damp eaves, a ridge band and broad patches; the North Bridge office slab's bay repeat
// broken (web/src/waverley-fabric-w44.ts), run through the GLSL evaluator, and in the city's programs.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {FLAT_BELOW,WAVERLEY_W44_ROOFS,WAVERLEY_W44_SLAB,WAVERLEY_W44_STONE,w44RoofRise,waverleyW44RoofsCore,waverleyW44SlabCore,waverleyW44StoneCore} from '../src/waverley-fabric-w44.ts';
import {Glsl} from './glsl.ts';
import {FACADE_GLASS} from '../src/materials.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
const CASTLE=[-1000,-900,-1000,-900];

/** The stone grade on lit diffuse `d`, sunlit reference `sun`, block draw `r`. */
const stone=(d:number[],o:{sun:number;r?:number;day?:number;glass?:number;dist?:number;near?:readonly number[]}):number[]=>{
 const vars:Record<string,unknown>={w44D:[...d],w44Day:o.day??1,w44R:o.r??.5,w44On:1,w44Glass:o.glass??0,w44Sun:o.sun,vBounceW:[0,10,0],vViewPosition:[0,0,-(o.dist??400)]};
 new Glsl('').run(waverleyW44StoneCore(CASTLE,o.near),{vars:vars as never});return vars.w44D as number[];};

test('W44 C5: far stone in shade is lifted toward its own sunlit value; sunlit faces keep their luminance',()=>{
 const d=[.06,.052,.044];
 const shade=stone(d,{sun:.3}),lit=stone([.27,.235,.2],{sun:luma([.27,.235,.2])});
 assert.ok(luma(shade)/luma(d)>1.4&&luma(shade)/luma(d)<=WAVERLEY_W44_STONE.kMax+1e-9,`shade lift ${(luma(shade)/luma(d)).toFixed(3)}`);
 assert.ok(Math.abs(luma(lit)/luma([.27,.235,.2])-1)<1e-9,'a face square to the sun keeps its value');
 // the lift falls as the face nears the sun's value
 const mid=stone([.15,.13,.11],{sun:.3});assert.ok(luma(mid)/luma([.15,.13,.11])>1.05&&luma(mid)/luma([.15,.13,.11])<luma(shade)/luma(d),'midtones lifted less than shade');
});

test('W44 C5: each block its own saturation, grey to honey, never past satMax; glass, cool faces, night and near keep BASE\'s',()=>{
 const d=[.27,.235,.2],grey=stone(d,{sun:.3,r:0}),honey=stone(d,{sun:.3,r:1});
 assert.ok(sat(honey)>sat(grey)*1.35,`honey ${sat(honey).toFixed(3)} grey ${sat(grey).toFixed(3)}`);
 assert.ok(sat(stone([.4,.25,.12],{sun:.4,r:1}))<=WAVERLEY_W44_STONE.satMax+1e-9,'saturation capped');
 const same=(a:number[],b:number[])=>a.every((v,i)=>Math.abs(v-b[i]!)<1e-12);
 const s=[.06,.052,.044];
 assert.ok(same(stone(s,{sun:.3,glass:1}),s),'glass');
 assert.ok(same(stone(s,{sun:.3,day:0}),s),'night');
 assert.ok(same(stone(s,{sun:.3,dist:50}),s),'near');
 assert.ok(same(stone([.05,.06,.09],{sun:.3}),[.05,.06,.09]),'a blue modern face');
});

/** The roof value at rise fraction `rf`, metres below the ridge `rb`, world normal up `up`. */
const roof=(o:{rf:number;rb:number;up?:number;day?:number;key?:number;nw?:number[];x?:number;fw?:number;sl?:number}):number=>{
 const vars:Record<string,unknown>={w44K:1,w44Day:o.day??1,w44Key:o.key??.37,w44Rf:o.rf,w44Rb:o.rb,w44Sl:o.sl??.6,w44Nw:o.nw??[.6,.6,0],vSlateUp:o.up??.6,vSlateW:[o.x??0,20,0],vViewPosition:[0,0,-400]};
 new Glsl('').run(waverleyW44RoofsCore(CASTLE),{vars:vars as never,fns:{fwidth:()=>o.fw??.05}});return vars.w44K as number;};

test('W44 C5 pass 3: the lift eases in by real distance: mid-distance windowed fronts (wv-north-bridge-west, 178-206 m) and plain walls nearer than 400 m (wv-calton-hill-d2\'s blank wall, 261 m) keep BASE\'s; the panorama\'s Old Town (426-464 m) lifted',()=>{
 const d=[.06,.052,.044],k=(o:{dist:number;near?:readonly number[]})=>luma(stone(d,{sun:.3,...o}))/luma(d),N=WAVERLEY_W44_STONE.near;
 for(const dist of [178,206])assert.equal(k({dist,near:N.walls}),1,`walls at ${dist} m`);
 assert.equal(k({dist:261,near:N.ashlar}),1,'plain wall at 261 m');
 for(const dist of [426,464])assert.ok(k({dist,near:N.walls})>1.4,`walls at ${dist} m`);
 assert.ok(k({dist:464,near:N.ashlar})>1.1,'plain wall at 464 m');
});

/** No far slope lifted past kUp (times its sun term, pass 4). */
test('W44 C5 pass 3: no slope lifted past kUp',()=>{
 for(let i=0;i<64;i++){const a=i*.7;assert.ok(roof({rf:.6,rb:3,key:i/64,x:i*13,sl:0,nw:[Math.cos(a)*.8,.6,Math.sin(a)*.8]})<=WAVERLEY_W44_ROOFS.kUp*WAVERLEY_W44_ROOFS.slope.shade+1e-9);}
});

test('W44 C5: a far pitched slope: a darker ridge band, damp eaves, its own value by facing; flat, upright and night keep BASE\'s',()=>{
 const R=WAVERLEY_W44_ROOFS;
 const ridge=roof({rf:1,rb:0}),below=roof({rf:.97,rb:1.2}),eave=roof({rf:0,rb:6});
 assert.ok(ridge/below>1.3,`ridge ${(ridge/below).toFixed(3)} of the slope below it: a lighter lead line (pass 4)`);
 assert.ok(eave<below*.92,`eaves ${eave.toFixed(3)} under ${below.toFixed(3)}`);
 // the band never under px pixels: with a pixel 1 m deep the band reaches past 1 m
 assert.ok(roof({rf:.9,rb:1.2,fw:1})>roof({rf:.9,rb:1.2,fw:.05})*1.05,'line widened to the pixel');
 // pass 4: a roof's sunlit and shaded slopes part
 assert.ok(roof({rf:.5,rb:3,sl:0})/roof({rf:.5,rb:3,sl:.9})<.75,'shaded slope under the sunlit');
 const faces=new Set([0,1,2,3,4,5,6,7].map(a=>roof({rf:.5,rb:3,nw:[Math.cos(a*Math.PI/4)*.8,.6,Math.sin(a*Math.PI/4)*.8]}).toFixed(4)));
 assert.ok(faces.size>=6,`slopes by facing ${faces.size}`);
 for(const o of [{rf:1,rb:0,up:1},{rf:1,rb:0,up:.05},{rf:1,rb:0,day:0}])assert.equal(roof(o),1,JSON.stringify(o));
 // the patches: broad, so two points 1 m apart differ little and points 20 m apart differ
 const p=[0,20,40,60,80].map(x=>roof({rf:.5,rb:3,x}));assert.ok(Math.max(...p)-Math.min(...p)>.04,'patches part');
 assert.ok(Math.abs(roof({rf:.5,rb:3,x:0})-roof({rf:.5,rb:3,x:.5}))<.03,'patches broad');
});

test('W44 C5 pass 4: w44RoofRise with the faces: each slope\'s ridge is its own face\'s top, so a block stepping down its slope draws every ridge',()=>{
 // two slopes (quads, own vertices) behind one vertex of another block: the upper ridge at 14, the lower at 12; eave 10
 const pos=[0,99,0, ...[[0,10],[1,10],[1,14],[0,14]].flatMap(([x,y])=>[x!,y!,0]), ...[[5,10],[6,10],[6,12],[5,12]].flatMap(([x,y])=>[x!,y!,0])];
 const idx=[0,0,0, 1,2,3, 1,3,4, 5,6,7, 5,7,8],out:number[]=[];w44RoofRise(pos,3,10,out,idx);
 const below=out.filter((_,i)=>i%2===1);assert.deepEqual(below,[4,4,0,0,2,2,0,0],'each face measured from its own top');
 const whole:number[]=[];w44RoofRise(pos,3,10,whole);assert.deepEqual(whole.filter((_,i)=>i%2===1),[4,4,0,0,4,4,2,2],'without faces, from the roof\'s top');
});

test('W44 C5: w44RoofRise: the rise fraction eave to ridge and metres below it; a flat roof no ridge',()=>{
 const out:number[]=[];w44RoofRise([0,10,0, 1,12,0, 2,14,0],0,10,out);
 assert.deepEqual(out,[0,4,.5,2,1,0]);
 const flat:number[]=[];w44RoofRise([0,20,0, 1,20.1,0],0,20,flat);assert.deepEqual(flat,[1,FLAT_BELOW,1,FLAT_BELOW]);
});

/** The slab grade at UV `u` with texel `tex`, mean `mean`, gate `g`, glass `inG`. */
const slab=(u:[number,number],o:{tex?:number[];mean?:number[];g?:number;inG?:number}={}):number[]=>{
 const tex=o.tex??[.4,.38,.34];
 const vars:Record<string,unknown>={diffuseColor:[...tex,1],w44U:u,w44G:o.g??1,w44In:o.inG??0,w44Tex:tex,w44Mean:o.mean??tex};
 new Glsl('').run(waverleyW44SlabCore(FACADE_GLASS.stone[2]),{vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3);};

test('W44 C5: the slab: the map\'s block contrast eased to its mean, weathering out of step with the bays; glass and off-gate keep BASE\'s',()=>{
 const S=WAVERLEY_W44_SLAB,u:[number,number]=[3.05,2.3];
 const hi=slab(u,{tex:[.5,.48,.43],mean:[.4,.38,.34]}),lo=slab(u,{tex:[.3,.29,.25],mean:[.4,.38,.34]});
 // flatten .55 of the way to the mean: here the texel ratio 1.67 falls to about 1.25
 assert.ok(luma(hi)/luma(lo)<(luma([.5,.48,.43])/luma([.3,.29,.25]))*(1-S.flatten*.4),`block contrast ${(luma(hi)/luma(lo)).toFixed(3)}`);
 // the same point of the bay in twelve bays along a storey: not one value
 const bays=Array.from({length:12},(_,i)=>luma(slab([i+.05,2.3])));
 assert.ok(Math.max(...bays)/Math.min(...bays)>1.08,`bays ${Math.min(...bays).toFixed(3)}-${Math.max(...bays).toFixed(3)}`);
 // rain runs: under some windows' sills the stone darker than beside them
 // pass 4: from the sill itself, a little below it, under most windows
 const sill=FACADE_GLASS.stone[2],runs=Array.from({length:40},(_,i)=>luma(slab([i+.5,3+sill-.1]))/luma(slab([i+.05,3+sill-.1])));
 assert.ok(runs.filter(r=>r<.85).length>=24,`runs ${runs.filter(r=>r<.85).length}`);
 const t=[.4,.38,.34];
 assert.deepEqual(slab(u,{g:0,tex:[.5,.48,.43],mean:t}),[.5,.48,.43],'gate 0');
 assert.deepEqual(slab(u,{inG:1,tex:[.5,.48,.43],mean:t}),[.5,.48,.43],'glass');
});

test('W44 C5: the chunks are in the city\'s programs, day-gated; the tops carry w44Rise for every vertex; the slab after wave 43\'s',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  const prog=(n:string)=>{const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s;};
  const walls=prog('waverley-building-walls').fragmentShader,ashlar=prog('waverley-building-ashlar').fragmentShader,tops=prog('waverley-building-tops');
  for(const [w,tag] of [[walls,'stone'],[ashlar,'stone'],[tops.fragmentShader,'roofs']] as const){const a=w.indexOf(`waverley-w44-${tag}-begin`);assert.ok(a>0&&w.indexOf('w44Day = smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color',a)>a,`${tag} day-gated`);assert.ok(a>w.indexOf('waverley-w42-'),`${tag} after wave 42's`);}
  assert.ok(walls.indexOf('waverley-w44-slab-begin')>walls.indexOf('waverley-w43-slab-end')&&walls.indexOf('waverley-w43-slab-end')>0,'the slab after wave 43\'s');
  assert.ok(tops.vertexShader.includes('attribute vec2 w44Rise;'),'the attribute');
  const g=(built.group.getObjectByName('waverley-building-tops') as THREE.Mesh).geometry,r=g.getAttribute('w44Rise');
  assert.ok(r&&r.count===g.getAttribute('position').count&&r.count>100000,`w44Rise ${r?.count}`);
  let ridged=0;for(let i=0;i<r.count;i++)if(r.getY(i)<.01)ridged++;assert.ok(ridged>1000&&ridged<r.count*.6,`ridge vertices ${ridged}`);
 }finally{built.dispose();}
});
