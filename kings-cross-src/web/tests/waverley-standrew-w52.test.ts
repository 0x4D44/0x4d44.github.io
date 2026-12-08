// Wave 52 standrew2 (C4; both 18d8ca11 city baselines, wv-calton-hill-d2 against R-wv3-d2): St Andrew's House's stone paler by day
// (never its glass) with a dark eave band under each face's head, W51's cornice toned dark; the obelisk's ashlar courses and its shaded
// face lifted (web/src/waverley-standrew-w52.ts), run through the GLSL evaluator and in the Node-built scene.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CITY_TEXTURES,FACADE_GLASS} from '../src/materials.ts';
import {W51_SAH_CORNICE,WAVERLEY_W51_STANDREW} from '../src/waverley-standrew-w51.ts';
import {OBELISK_BOX,WAVERLEY_W52_D2,WAVERLEY_W52_OBELISK,WAVERLEY_W52_STANDREW,w52StandrewCore} from '../src/waverley-standrew-w52.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const HOUSE=[300,340,-150,-125],glsl=new Glsl('');
const luma=(c:number[])=>c[0]!*.2126+c[1]!*.7152+c[2]!*.0722;
const src=w52StandrewCore(HOUSE,FACADE_GLASS.stone);
const [lot,rest]=src.split('#else'),[orElse,tail]=rest!.split('#endif');
const walls=lot!.replace('#ifdef FABRIC_LOT','');                                             // the walls' FABRIC_LOT program
const other=orElse!+tail!;                                                                    // any other program (the ashlar, the monuments)
const [g0,g1,v0,v1]=FACADE_GLASS.stone;
// a spandrel (in a window column, between two rows), a pier (between two columns) and the glass, in one bay of the map
const STONE:[number,number]=[(g0!+g1!)/2,(v1!+1)/2],PIER:[number,number]=[(g1!+WAVERLEY_W51_STANDREW.margin+1)/2,(v0!+v1!)/2],GLASS:[number,number]=[(g0!+g1!)/2,(v0!+v1!)/2];
type O={eye?:[number,number,number];c?:number;uv?:[number,number];day?:number;at?:[number,number,number];n?:[number,number,number];px?:number;lit?:number;top?:number;code?:string};
// the shaded lift's roll-off at stone value v (linear): v k / (1 + v k / knee), as a factor
const roll=(raw:number,v:number)=>raw/(1+v*raw/WAVERLEY_W52_STANDREW.knee);
const disp=(v:number)=>255*Math.pow(v,1/2.2);
const k=(o:O):number=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=o.px??.05;
 try{const c0=[o.c??.03,o.c??.03,o.c??.03],vars:Record<string,unknown>={w47C:[...c0],vFabricAge:[o.top??100,.5,.3],w47Day:o.day??1,vW45:o.at??[450,40,-180],w47Nw:o.n??[-1,0,0],vMapUv:o.uv??[3+STONE[0],5+STONE[1]],w48Lit:o.lit??1,cameraPosition:o.eye??[450,40,-80]}; // the eye 100 m off by default: none of pass 2's d2 band
  glsl.run(o.code??walls,{vars:vars as never});return luma(vars.w47C as number[])/luma(c0);}finally{DERIVATIVES.width=was;}};

test('W52 C4: St Andrew\'s House\'s stone paler (shaded faces toward d2 by `lift`, rolled off toward `knee`; the rest by `liftLit`), its glass as BASE',()=>{
 const S=WAVERLEY_W52_STANDREW;
 assert.ok(Math.abs(k({lit:0})-roll(S.lift,.03))<1e-3,`shaded stone toward d2 ${k({lit:0}).toFixed(3)}`);
 // d2's upper block: stone at display 30 and 60 reads clearly paler (+20 or more; p50 28 against the photo's .34 of sky)
 for(const d of [30,60]){const v=Math.pow(d/255,2.2),o=disp(v*k({lit:0,c:v}));assert.ok(o-d>=20,`display ${d} to ${o.toFixed(0)}`);}
 // the Mound portico (display 151 after W51, s3b: 1.5x its wall, about 1.1-1.15 wanted): brought down, not up
 {const v=Math.pow(151/255,2.2),o=disp(v*k({lit:0,c:v}));assert.ok(o<=135&&o>=110,`display 151 to ${o.toFixed(0)}`);}
 // monotonic: the stone's texture keeps its order
 let prev=0;for(let d=5;d<=250;d+=5){const v=Math.pow(d/255,2.2),o=v*k({lit:0,c:v});assert.ok(o>prev,`monotonic at ${d}`);prev=o;}
 assert.ok(Math.abs(k({})-S.liftLit)<1e-3,`sunlit stone ${k({}).toFixed(3)}`);
 assert.ok(S.liftLit<=1.3,'a sunlit face a little paler, never cream');
 assert.ok(Math.abs(k({lit:0,n:[1,0,0]})-S.liftLit)<1e-3,'a shaded face turned from d2 (the panorama\'s north faces): the sunlit factor only');
 for(const lit of [0,1])assert.ok(Math.abs(k({lit,uv:[3+GLASS[0],5+GLASS[1]]})-1)<1e-3,`the glass as BASE (lit ${lit}): the windows stay dark`);
});

test('W52 C4: the piers take their own factor: about 1.1 of the spandrels on a sunlit face, `pierRatio` on a shaded one (no near-white piers)',()=>{
 const S=WAVERLEY_W52_STANDREW,W=WAVERLEY_W51_STANDREW,p=(lit:number,px?:number)=>k({lit,px,uv:[3+PIER[0],5+PIER[1]]});
 assert.ok(Math.abs(p(1)-S.pierLit)<1e-3,`sunlit pier ${p(1).toFixed(3)}`);
 const lit=W.cap*S.pierLit/(W.spandrelLit*S.liftLit);assert.ok(lit>=1.03&&lit<=1.15,`sunlit pier over spandrel, W51 and W52 together: ${lit.toFixed(3)} (s3b: 1.1-1.15)`);
 assert.ok(W.cap*S.pierLit<=1.05,'a sunlit pier no paler than BASE\'s wall plus 5% (the Mound portico, the overview specks)');
 // a dark stone .004 (display about 21) after W51: pier x3, spandrel x1.2; then W52 on each
 const st=.004,P=Math.min(W.pier*W.shade,W.capShade)*st,Sp=W.spandrel*W.shade*st;
 const sh=P*k({lit:0,c:P,uv:[3+PIER[0],5+PIER[1]]})/(Sp*k({lit:0,c:Sp}));
 assert.ok(sh>=1.2&&sh<=S.pierRatio+1e-3&&Math.pow(sh,1/2.2)<=1.15,`shaded pier over spandrel ${sh.toFixed(3)}`);
 assert.ok(Math.abs(p(0,.5)-roll(S.lift,.03))<1e-3&&Math.abs(p(1,.5)-S.liftLit)<1e-3,'far (W51\'s bays faded): the pier takes the stone\'s lift');
});

test('W52 C4: a dark eave band `eave` storeys under each face\'s head, none below it or over the face',()=>{
 const S=WAVERLEY_W52_STANDREW,top=3.6*6,T=top/CITY_TEXTURES.stone.tile[1];
 const band=k({top,uv:[3+PIER[0],T-S.eave/2]}),below=k({top,uv:[3+PIER[0],T-S.eave-.05]});
 assert.ok(Math.abs(band-S.pierLit*S.eaveTone)<1e-3,`the band ${band.toFixed(3)}`);
 assert.ok(Math.abs(below-S.pierLit)<1e-3,'under the band: the stone\'s own factor');
 assert.ok(band/below<=.55,'the band reads dark against the face');
 assert.ok(Math.abs(k({top,uv:[3+PIER[0],T+.05]})-S.liftLit)<1e-3,'over the face\'s top: no band, no pier (the stone\'s lift only)');
 // the band at least 2 px deep at d2 (about 3.3 px a metre at 355 m) below W51's cornice, itself dark
 assert.ok((S.eave*3.6-W51_SAH_CORNICE.under)*3.3>=1.5&&W51_SAH_CORNICE.under*3.3>=1.9,'the band and the cornice each read at d2');
 assert.ok(Math.max(...W51_SAH_CORNICE.tone)<=.65&&Math.min(...W51_SAH_CORNICE.tone)>=.55,'W51\'s cornice darker than the wall\'s lit stone, not black (sa3: .42 blackened the panorama\'s near wall)');
 assert.ok(Math.abs(k({top,lit:0,n:[1,0,0],uv:[3+PIER[0],T-S.eave/2]})-S.pierLit)<1e-3,'a face turned from d2\'s eye (the panorama\'s near wall): no band');
});

test('W52 C4: night, roofs, the Governor\'s House and outside the box take none of St Andrew\'s House\'s lift',()=>{
 assert.equal(k({day:0}),1,'night');
 assert.equal(k({n:[0,1,0]}),1,'a flat roof');
 assert.equal(k({at:[320,30,-140]}),1,'the Governor\'s House');
 assert.equal(k({at:[489,40,-180]}),1,'east of the box');
 assert.equal(k({code:other}),1,'not on another program (outside the obelisk)');
});

// pass 2: d2's frozen eye (MEASURED, the capture's camera), 350 m from the default sample point; the overview's (199, 398, 422)
const D2:[number,number,number]=[122,19,-54],OVER:[number,number,number]=[199,398,422];
test('W52 C4 pass 2: the right section in cast shadow (sunlit by its normal) takes the shaded lift; nowhere else does',()=>{
 const P=WAVERLEY_W52_D2,at:[number,number,number]=[418,33,-151.8],n:[number,number,number]=[-.31,0,.95];
 const v=Math.pow(21/255,2.2),o=255*Math.pow(v*k({at,n,c:v,lit:.38,uv:[3+STONE[0],5+STONE[1]]}),1/2.2);
 assert.ok(o>=35,`the right section's stone, display 21 to ${o.toFixed(0)} (own capture sa5: the face's p50 20 to 35)`);
 assert.ok(Math.abs(k({at,n:[-.95,0,-.3],lit:.38})-WAVERLEY_W52_STANDREW.liftLit)<1e-3,'another facing in the box: the sunlit factor');
 assert.ok(Math.abs(k({at:[440,33,-151.8],n,lit:.38})-WAVERLEY_W52_STANDREW.liftLit)<1e-3,'the same facing outside the box: the sunlit factor');
 assert.ok(P.shadowBox[1]-P.shadowBox[0]<=15&&P.shadowBox[3]-P.shadowBox[2]<=6,'a box round that one face');
});
test('W52 C4 pass 2: at d2\'s distance lit piers between shaded bays (lower ranges), the steps\' heads deeper and darker; not near or far',()=>{
 const P=WAVERLEY_W52_D2,S=WAVERLEY_W52_STANDREW,pier=(eye?:[number,number,number],lit=1)=>k({eye,lit,uv:[3+PIER[0],5+PIER[1]]}),bay=(eye?:[number,number,number],lit=1)=>k({eye,lit});
 for(const lit of [1,0]){const r0=pier(undefined,lit)/bay(undefined,lit),r=pier(D2,lit)/bay(D2,lit);
  assert.ok(Math.abs(r/r0-P.pierBoost/P.bayTone)<.05*r/r0+1e-3||lit===0,`lit ${lit}: pier/bay ${r0.toFixed(2)} to ${r.toFixed(2)}`);
  assert.ok(Math.pow(r*(lit?WAVERLEY_W51_STANDREW.cap/WAVERLEY_W51_STANDREW.spandrelLit:Math.min(WAVERLEY_W51_STANDREW.pier*WAVERLEY_W51_STANDREW.shade,WAVERLEY_W51_STANDREW.capShade)/(WAVERLEY_W51_STANDREW.spandrel*WAVERLEY_W51_STANDREW.shade)),1/2.2)>=1.25,`lit ${lit}: the pier reads lighter than the bay at d2`);}
 assert.ok(Math.abs(pier([450,40,-180+700])-S.pierLit)<1e-3&&Math.abs(pier([450,40,-180+140])-S.pierLit)<1e-3,'the Mound view (700 m) and the panorama (140 m): as pass 1');
 // the bays at least 2 px at d2: a bay about 9 px (MEASURED, the upper block's window pitch 10 px at 310 m), the pier half of it
 const pierShare=1-(g1!-g0!+2*WAVERLEY_W51_STANDREW.margin);assert.ok(pierShare*9>=2&&(1-pierShare)*9>=2,'pier and bay each 2 px or more');
 // pass 3: no soft head band at d2 (the grime smudge), a thin shadow line `line` m under W51's cornice instead; none on the portico
 const top=3.6*6,tl=CITY_TEXTURES.stone.tile[1],T=top/tl,u=W51_SAH_CORNICE.under,at=(y:number,a?:[number,number,number])=>k({eye:D2,top,at:a,uv:[3+PIER[0],y]});
 const line=at(T-(u+P.line/2)/tl),face=at(T-(u+P.line+.3)/tl),hidden=at(T-u/2/tl);
 assert.ok(Math.abs(line/face-P.lineTone)<1e-3,`the shadow line ${(line/face).toFixed(3)}`);
 assert.ok(Math.abs(hidden/face-1)<1e-3,'no band under the cornice at d2 (no smudge)');
 assert.ok(P.line*3.1>=.9&&P.line*3.1<=2,'the line 1-2 px at d2 (about 3.1 px a metre at 330 m)');
 const por:[number,number,number]=[469,26,-156];assert.ok(Math.abs(at(T-(u+P.line/2)/tl,por)/at(T-(u+P.line+.3)/tl,por)-1)<1e-3,'the portico: no line');
 assert.ok(Math.abs(k({eye:D2,at:por,uv:[3+PIER[0],5+PIER[1]]})/k({eye:D2,at:por})-S.pierLit/S.liftLit)<1e-3,'the portico: no bays');
});
test('W52 C4 pass 3: W51\'s cornice lit lighter than the face at d2 (the ashlar), toward d2 only, over the walls\' foot',()=>{
 const P=WAVERLEY_W52_D2,S=WAVERLEY_W52_STANDREW,c=(o:O)=>k({code:other,at:[450,30,-180],n:[-1,0,0],...o});
 const lit=c({eye:D2});assert.ok(Math.abs(lit-S.liftLit*P.cornice/Math.max(...W51_SAH_CORNICE.tone))<1e-3,`sunlit cornice ${lit.toFixed(3)}`);
 assert.ok(lit*Math.max(...W51_SAH_CORNICE.tone)/S.liftLit>=1.3,'the cornice face over the lifted wall: lighter (x1.3 or more linear)');
 const sh=c({eye:D2,lit:0}),wall=k({eye:D2,lit:0});assert.ok(sh*Math.max(...W51_SAH_CORNICE.tone)>wall,'shaded: the cornice lighter than the wall too');
 assert.equal(c({}),1,'not at the panorama\'s distance');
 assert.equal(c({eye:D2,n:[1,0,0]}),1,'not a face turned from d2');
 assert.equal(c({eye:D2,at:[450,20,-180]}),1,'not below 24 m (SAH_WALLS, the monuments\' walls in the box)');
 assert.equal(c({eye:D2,n:[0,-1,0]}),1,'not the soffit: it stays the shadow under the cornice');
 assert.equal(c({eye:D2,day:0}),1,'night');
});

test('W52 C4 pass 2: seen from above (the overview) the stone\'s highlights roll off: no pale specks; mid stone as before',()=>{
 const P=WAVERLEY_W52_D2,out=(d:number,eye?:[number,number,number])=>{const v=Math.pow(d/255,2.2);return 255*Math.pow(v*k({eye,c:v,uv:[3+PIER[0],5+PIER[1]]}),1/2.2);};
 assert.ok(out(182,OVER)<=120,`a 182 speck from above: ${out(182,OVER).toFixed(0)}`);
 assert.ok(Math.abs(out(80,OVER)-out(80))<.5,'mid stone from above: unchanged');
 assert.ok(out(182)>out(182,OVER)+20,'not from street level');
 let prev=0;for(let d=60;d<=250;d+=5){const o=out(d,OVER);assert.ok(o>=prev,`monotonic at ${d}`);prev=o;}
 assert.ok(P.above>100,'only a camera well above the roofs');
});

const ob=(o:O&{y?:number;along?:number})=>k({code:other,at:[288.1+(o.along??0),o.y??40,-163.2],n:o.n??[0,0,1],lit:o.lit??1,px:o.px??.2,day:o.day});
test('W52 C4: the obelisk\'s ashlar: courses each its own tone, bed joints darker, staggered blocks; faded far; day only',()=>{
 const O=WAVERLEY_W52_OBELISK;
 assert.ok(O.hi-O.lo>=.2&&O.jointTone<=.8&&O.course<=1.2,'blocks and joints that read (a course about 5 px at d2)');
 // mid-course samples up the lit face (n +z, along the face's x): one tone a block, varying course to course
 const mid=[...Array(24).keys()].map(i=>ob({y:(i+.5)*O.course,along:-.3}));
 assert.equal(mid.length,24);
 assert.ok(mid.every(v=>v>=O.lo-1e-3&&v<=O.hi+1e-3),'every block in [lo, hi]');
 const spread=Math.max(...mid)-Math.min(...mid);assert.ok(spread>=.15,`courses vary (spread ${spread.toFixed(3)})`);
 const mean=mid.reduce((a,v)=>a+Math.pow(v,1/2.2),0)/mid.length;assert.ok(mean>.95&&mean<1.06,`display mean ${mean.toFixed(3)}: about BASE's`);
 // a bed joint (just over a course line) darker than the same block's middle
 const joint=ob({y:10*O.course+.01,along:-.3}),body=ob({y:10.5*O.course,along:-.3});
 assert.ok(joint/body<=O.jointTone+.05,`joint ${(joint/body).toFixed(3)}`);
 // blocks along a course: neighbours differ somewhere (staggered, not one band a course)
 let differ=0;for(let c=0;c<12;c++)if(Math.abs(ob({y:(c+.5)*O.course,along:-O.block/2})-ob({y:(c+.5)*O.course,along:O.block/2}))>.01)differ++;
 assert.ok(differ>=6,`${differ} of 12 courses with two blocks`);
 // far (a course under about 2.5 px): no joints left to alias
 assert.ok(Math.abs(ob({y:10*O.course+.01,px:.5,along:-.3})-ob({y:10.5*O.course,px:.5,along:-.3}))<1e-3,'far: the joint faded');
 assert.equal(ob({day:0}),1,'night');
 assert.equal(ob({n:[0,1,0]}),1,'not a flat top');
 assert.equal(k({code:other,at:[OBELISK_BOX[1]+1,40,-163.2],n:[0,0,1]}),1,'outside the box');
});

test('W52 C4: the obelisk\'s face out of the sun lifted toward the photo\'s split (shaded .53 of lit in R-wv3-d2, 18d8ca11 .31)',()=>{
 const O=WAVERLEY_W52_OBELISK;assert.ok(O.shade>=1.3&&O.shade<=2,'the shaded face lifted, not to the lit face');
 const lit=ob({y:20.5*O.course,along:-.3}),sh=ob({y:20.5*O.course,along:-.3,lit:0});
 assert.ok(Math.abs(sh/lit-O.shade)<1e-3,`shaded ${(sh/lit).toFixed(3)}`);
 // MEASURED: own capture sa1 at shade 2.4 drew the split .69 (57 against 83); scaled from it
 const split=.69*Math.pow(O.shade/2.4,1/2.2);assert.ok(split>.45&&split<.62,`display split ${split.toFixed(2)} (photo .53)`);
});

test('W52 C4: the block runs after W51 in the walls\' program and in the monuments\'',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  const lib=THREE.ShaderLib.lambert,frag=(n:string)=>{const m=(built.group.getObjectByName(n) as THREE.Mesh).material as THREE.Material,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
  const w=frag('waverley-building-walls'),a=w.indexOf('float w51On'),b=w.indexOf('float w52On');
  assert.ok(a>0&&b>a&&b<w.indexOf('outgoingLight = w47C;'),'walls: after W51, before the output');
  const m=frag('waverley-city-monuments');assert.ok(m.indexOf('float w52Ob')>0&&m.indexOf('float w52Ob')<m.indexOf('outgoingLight = w47C;'),'monuments: the obelisk block');
 }finally{built.dispose();}
});
