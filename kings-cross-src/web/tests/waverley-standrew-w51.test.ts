// Wave 51 standrew (C4; 53eef0fc city baselines s1 and s2: St Andrew's House "plain flat-topped boxes", wv-calton-hill-d2 x 365-495,
// y 315-360, against R-wv3-d2): its windowed walls carry dark vertical bays between lighter piers by day, and each part of 7 m or more a
// cornice with a shaded soffit (web/src/waverley-standrew-w51.ts), run through the GLSL evaluator and in the Node-built scene.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {FACADE_GLASS} from '../src/materials.ts';
import {W50_NEIGHBOURS_BOX} from '../src/waverley-govbrown-w50.ts';
import {W51_SAH_CORNICE,WAVERLEY_W51_STANDREW,w51Cornice,w51Keep,w51StandrewCore} from '../src/waverley-standrew-w51.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const HOUSE=[300,340,-150,-125],glsl=new Glsl('');
const luma=(c:number[])=>c[0]!*.2126+c[1]!*.7152+c[2]!*.0722;
// the block as the walls' FABRIC_LOT program compiles it (the evaluator takes no preprocessor lines)
const core=w51StandrewCore(HOUSE,FACADE_GLASS.stone).replace('#ifdef FABRIC_LOT','').replace('#endif','');
// a mid stone (linear .03, about 51 on the display: d2's lit lower ranges); `top` the face's top in the map's metres (vFabricAge.x)
const MID=.03;
const k=(o:{uv:[number,number];day?:number;at?:[number,number,number];n?:[number,number,number];px?:number;lit?:number;c?:number;top?:number}):number=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=o.px??.05;
 try{const c0=[o.c??MID,o.c??MID,o.c??MID],vars:Record<string,unknown>={w47C:[...c0],vFabricAge:[o.top??100,.5,.3],w47Day:o.day??1,vW45:o.at??[450,40,-180],w47Nw:o.n??[0,0,1],vMapUv:o.uv,w48Lit:o.lit??1};
  glsl.run(core,{vars:vars as never});return luma(vars.w47C as number[])/luma(c0);}finally{DERIVATIVES.width=was;}};

test('W51 C4: St Andrew\'s House\'s windows stack in dark bays between lighter piers; a sunlit face mildly, mean a little lighter',()=>{
 const S=WAVERLEY_W51_STANDREW,sp=k({uv:[3.5,7.95]}),pier=k({uv:[3.08,7.5]}),glass=k({uv:[3.5,7.5]});
 assert.ok(Math.abs(sp-S.spandrelLit)<1e-3,`sunlit spandrel ${sp.toFixed(3)}`);
 assert.ok(Math.abs(pier-S.cap)<1e-3,`sunlit pier at the cap ${pier.toFixed(3)}`);
 assert.ok(Math.abs(glass-1)<1e-3,`the glass itself as BASE: ${glass.toFixed(3)}`);
 assert.ok(pier/sp>=1.5,`sunlit pier against spandrel ${(pier/sp).toFixed(2)}`);
 assert.ok(S.spandrelLit>=.7,'no dark streaks across a sunlit face\'s window rows (the mound\'s tan range)');
 // down one column the spandrels are darker in every storey; across a row the piers light between every pair of columns
 for(let s=0;s<6;s++){assert.ok(k({uv:[2.5,s+.05]})<.8,`storey ${s} spandrel`);assert.ok(k({uv:[s+.05,4.5]})>1.1,`bay ${s} pier`);}
 let sum=0,n=0;for(let i=0;i<40;i++)for(let j=0;j<40;j++){sum+=Math.pow(k({uv:[(i+.5)/40,(j+.5)/40]}),1/2.2);n++;}
 assert.ok(sum/n>1&&sum/n<1.12,`display mean over a bay ${(sum/n).toFixed(3)}: lighter, never darker, at most 12%`);
});

test('W51 C4: St Andrew\'s House out of the sun: dark bays between piers lighter by `shade` (to `capShade`), its glass as BASE; not the school',()=>{
 const S=WAVERLEY_W51_STANDREW,sh=(uv:[number,number],at?:[number,number,number])=>k({uv,lit:0,at});
 const pier=sh([3.08,7.5]),sp=sh([3.5,7.95]);
 assert.ok(Math.abs(pier-Math.min(S.pier*S.shade,S.capShade))<1e-3,`shaded pier ${pier.toFixed(3)}`);
 assert.ok(Math.abs(sp-S.spandrel*S.shade)<1e-3,'shaded spandrel');
 assert.ok(pier/sp>=2.2,`shaded pier against spandrel ${(pier/sp).toFixed(2)} (R-wv3-d2 about 2.2 on column means)`);
 assert.ok(Math.abs(sh([3.5,7.5])-1)<1e-3,'shaded glass as BASE');
 assert.ok(Math.pow(pier,1/2.2)>1.5,'the shaded piers read lighter at native size (display x1.5 or more)');
 assert.ok(Math.abs(k({uv:[3.08,7.5],lit:.5})-S.cap)<1e-3,'a sunlit face: the capped pier only');
 assert.ok(Math.abs(sh([3.08,7.5],[630,40,-190])-S.cap)<1e-3,'the school: the capped pier only');
});

test('W51 C4: the shaded lift only on faces toward d2\'s eye; a face turned away (the panorama\'s north faces) keeps the 1.2 cap',()=>{
 const S=WAVERLEY_W51_STANDREW,p:[number,number]=[3.08,7.5];
 // at (450, 40, -180) d2's eye (122, -54) lies west and south: west and south faces are toward it, north and east faces are not
 for(const n of [[-1,0,0],[0,0,1]] as [number,number,number][])assert.ok(Math.abs(k({uv:p,lit:0,n})-Math.min(S.pier*S.shade,S.capShade))<1e-3,`a shaded face ${n}: the shaded lift`);
 for(const n of [[0,0,-1],[1,0,0]] as [number,number,number][]){assert.ok(Math.abs(k({uv:p,lit:0,n})-S.cap)<1e-3,`a shaded face ${n} turned away: the cap`);
  assert.ok(Math.abs(k({uv:[3.5,7.95],lit:0,n})-S.spandrelLit)<1e-3,`and the milder spandrel (${n})`);}
});

test('W51 C4: every lift a plain factor (the stone keeps its texture) under the caps; no bays outside the face\'s own grid',()=>{
 const S=WAVERLEY_W51_STANDREW,p:[number,number]=[3.08,7.5];
 assert.ok(S.cap<=1.25&&S.capShade<=3,'the caps');
 // the same factor at every stone value: a textured stone stays textured (the panorama's flat pier panels at one luma)
 for(const lit of [1,0]){const f=[.004,.01,.03,.08,.2].map(c=>k({uv:p,c,lit}));assert.ok(Math.max(...f)-Math.min(...f)<1e-6,`lit ${lit}: one factor at every stone value (${f.map(v=>v.toFixed(3)).join(' ')})`);
  assert.ok(f[0]!<=(lit?S.cap:S.capShade)+1e-6,`lit ${lit}: under its cap`);}
 assert.equal(k({uv:[3.08,-.5]}),1,'under the face\'s first storey');
 assert.equal(k({uv:[3.08,7.5],top:3.6*7}),1,'over the face\'s top');
 assert.notEqual(k({uv:[3.08,6.5],top:3.6*7}),1,'inside it');
});

test('W51 C4: night, far, roofs, the house and outside the box take none of it',()=>{
 const sp={uv:[3.5,7.95] as [number,number]};
 assert.equal(k({...sp,day:0}),1,'night');
 assert.ok(Math.abs(k({...sp,px:.5})-1)<1e-6,'far (a pixel half a bay): faded');
 assert.equal(k({...sp,n:[0,1,0]}),1,'a flat roof');
 assert.equal(k({...sp,at:[320,30,-140]}),1,'the Governor\'s House');
 assert.equal(k({...sp,at:[489,40,-180]}),1,'east of the box');
 assert.ok(Math.abs(k({...sp,at:[630,40,-190]})-WAVERLEY_W51_STANDREW.spandrelLit)<1e-3,'the old Royal High School behind takes the bays (sunlit)');
 assert.equal(k({...sp,at:[540,40,-190]}),1,'between the two boxes');
});

test('W51 C4: the bays run on the walls\' FABRIC_LOT program after W50, before the output; the ashlar\'s compiles them out',()=>{
 const built=buildWaverleyScene({lighting:false});
 try{
  const walls=(built.group.getObjectByName('waverley-building-walls') as THREE.Mesh).material as THREE.Material,ashlar=(built.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh).material as THREE.Material;
  assert.ok('FABRIC_LOT' in ((walls as THREE.ShaderMaterial).defines??{}),'the walls define FABRIC_LOT');
  assert.ok(!('FABRIC_LOT' in ((ashlar as THREE.ShaderMaterial).defines??{})),'the ashlar does not');
  const lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};
  walls.onBeforeCompile(s as never,undefined as never);const w=s.fragmentShader,a=w.indexOf('float w50Tex'),b=w.indexOf('float w51On');
  assert.ok(a>0&&b>a&&b<w.indexOf('outgoingLight = w47C;'),'after W50, before the output');
  assert.ok(w.indexOf('#define vMapUv fabUv')>0&&w.indexOf('#define vMapUv fabUv')<b,'on the remapped bay UV');
  // the cornices: shaded soffits (downward faces) round the parts' heads in the ashlar, inside the neighbours' box
  const g=(built.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh).geometry,P=g.getAttribute('position'),N=g.getAttribute('normal'),B=W50_NEIGHBOURS_BOX;
  let soffit=0;for(let i=0;i<P.count;i++)if(N.getY(i)<-.99&&P.getX(i)>=B[0]&&P.getX(i)<=B[1]&&P.getZ(i)>=B[2]&&P.getZ(i)<=B[3])soffit++;
  assert.ok(soffit>=12*4&&soffit<=84*4,`${soffit} soffit vertices round St Andrew's House (84 edges, less those against a neighbour)`);
 }finally{built.dispose();}
});

test('W51 C4: the cornice on the parts of 7 m or more, not the 3 m pavilions or the tower\'s hipped cap',()=>{
 const s=unpackWaverleyScene(sceneFile as never),parts=s.buildings.filter(b=>/^way\/9381286(7[7-9]|8\d|9[0-3])$/.test(b.id));
 assert.equal(parts.length,17);
 const on=parts.filter(b=>w51Cornice(b.id,b.height,true)).map(b=>b.id);
 assert.equal(on.length,12,on.join(' '));
 assert.ok(!on.includes('way/938128681')&&!on.includes('way/938128677'),'no cap, no pavilion');
 assert.ok(!w51Cornice('way/1',20,false),'only St Andrew\'s House');
 assert.ok(W51_SAH_CORNICE.out>=.2&&W51_SAH_CORNICE.under>=.5,'proud and deep enough to read at d2 (about 3.3 px a metre)');
});

test('W51 C4: no cornice on an edge a neighbour stands against (the panorama\'s shelf and wedge), and a modest projection',()=>{
 // a block south-east of d2's eye (122, -54): its west and north edges face the eye, its east and south edges do not
 const a={outer:[[200,-40],[210,-40],[210,-30],[200,-30]] as [number,number][]},nb={outer:[[190,-38],[200,-38],[200,-32],[190,-32]] as [number,number][]},far={outer:[[230,-40],[240,-40],[240,-30],[230,-30]] as [number,number][]};
 const keep=w51Keep(a,[a,nb,far]);
 assert.equal(keep([200,-40],[200,-30],[-1,0]),false,'the west edge faces the eye, but the neighbour stands against it');
 assert.equal(w51Keep(a,[a,far])([200,-40],[200,-30],[-1,0]),true,'the west edge, open: kept');
 assert.equal(keep([200,-40],[210,-40],[0,-1]),true,'the north edge faces the eye: kept');
 assert.equal(keep([210,-40],[210,-30],[1,0]),false,'the east edge: a back eave from d2, none (the panorama and overview rims)');
 assert.equal(keep([200,-30],[210,-30],[0,1]),false,'the south edge: a back eave, none');
 assert.equal(w51Keep(a,[a])([200,-40],[200,-30],[-1,0]),true,'its own footprint is no neighbour');
 assert.ok(W51_SAH_CORNICE.out<=.3&&W51_SAH_CORNICE.over===0,'a few tenths of a metre proud, no lip past the roof outline');
 assert.ok(W51_SAH_CORNICE.top<=.7,'its top dark, not a light rim');
 assert.ok(Math.max(...W51_SAH_CORNICE.tone)<1,'no pale lit top');
});
