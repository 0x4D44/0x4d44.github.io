// Wave 49 Balmoral sooted stone (F6, F1; both frontage baselines d5a4b8d6 and the W48 balmoraltone p1 score; wv-balmoral-east-end against
// R-wv2-a and R-wv2-a2): by day on the street fronts, soot under every course visibly dark at native size, the stone darker and
// greyer-brown, the ground floor darker than the storeys, and the roofscape stone in the paint with them; the Mound face, the tower and the
// night untouched.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W46_SURROUND as R} from '../src/waverley-balmoral-w46.ts';
import {BALMORAL_W49_SOOT as B,balmoralPaintSootW49,balmoralSootW49,balmoralTowerSootW49,bandW49,factorMeanW49,factorW49,toneW49} from '../src/waverley-balmoral-w49.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const strip=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const wall=strip(balmoralSootW49('1.0',{below:L.below,cornice:L.cornice,bay:L.bay}),'balmoral-soot-49');
const P=40,paint=(gate:string)=>strip(balmoralPaintSootW49(gate,P,L.cornice),'balmoral-paint-soot-49');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),H=L.below+L.cornice,G=[.4,.4,.4];
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
/** the wall block's output: `u` m along the face, `y` m over the street */
const run=(u:number,y:number,o:{n?:number[];sky?:number;px?:number;c?:readonly number[]}={})=>{
 DERIVATIVES.width=(o.px??.11)/H;
 const vars:Record<string,Value>={diffuseColor:[...(o.c??G),1],vNormal:[...o.n??[0,0,-1]],viewMatrix:I4,vMapUv:[u/L.bay,(y+L.below)/H],
  sky:[o.sky??.7,o.sky??.7,o.sky??.7]};
 try{new Glsl('').run(wall,{vars});}finally{DERIVATIVES.width=.002;}
 return (vars.diffuseColor as number[]).slice(0,3);};
/** the wall's darkening there (grey input: the tone only scales it by `dim`) */
const k=(u:number,y:number,px=.11)=>luma(run(u,y,{px}))/(luma(G)*B.tone.dim);
/** a pier's u (m): a bay's edge, clear of every opening */
const pier=(bay:number)=>bay*L.bay+.05;
const mean=factorMeanW49(L.cornice);

test('wave 49 F6: soot under every course, a storey long, as the GLSL\'s twin',()=>{
 let n=0;for(const [u,y] of [[pier(3),12.6],[pier(6),12.58],[pier(8),16.3],[pier(7),15.1],[pier(11),19.9],[pier(20),24.9],[pier(5),22.4],[pier(9),17.7],[pier(14),11.0]] as [number,number][]){
  const g=k(u,y),t=factorW49(u,y);assert.ok(Math.abs(g-t)<3e-3,`(${u.toFixed(2)}, ${y}): ${g.toFixed(4)} against the twin ${t.toFixed(4)}`);n++;}
 assert.equal(n,9);
 // under each course, on its strongest columns, the stone 30-40% darker than the same column a storey down (the W48 p1 score's ask)
 for(const a of B.soot.at.slice(1,4)){let lo=1;for(let u=.05;u<60;u+=.3)lo=Math.min(lo,k(u,a-.05));
  assert.ok(lo<.25&&lo>.1,`under the course at ${a} m: darkest ${lo.toFixed(3)}`);}
 // pass 4: a drip band under EVERY course and cornice, B.soot.band.h m (~3.5 px at the east end), full for its upper part, fading down
 for(const a of B.soot.at){assert.equal(bandW49(a-.05),1,`the band under ${a} m`);assert.equal(bandW49(a-B.soot.band.h-.01),0,`the band's foot under ${a} m`);
  assert.ok(bandW49(a-.2)>0&&bandW49(a-.2)<1,`fading under ${a} m`);}
 assert.ok(B.soot.band.h>=.16&&B.soot.band.h<=.32,'2-4 px tall at the east end\'s ~12.7 px/m');
 // it runs on down about a storey and fades: a metre under still visibly darker, three and a half metres under nearly clean
 const at=(d:number)=>{let s=0,c=0;for(let u=.05;u<60;u+=.37){s+=factorW49(u,16.48-d);c++;}return s/c;};
 assert.ok(at(.05)>.2&&at(.05)<.32,`the drip band on average (linear; the capture's tone curve roughly halves a linear change): ${at(.05).toFixed(3)}`);
 assert.ok(at(1)<.85&&at(.05)<at(.5)&&at(.5)<at(1)&&at(1)<at(2.5)&&at(2.5)<at(3.5),`means ${[.05,.5,1,2.5,3.5].map(d=>at(d).toFixed(3))}`);
 assert.ok(at(3.5)>.96,`3.5 m under: ${at(3.5).toFixed(3)}`);
 // the openings keep their luma
 for(const [sill,,head] of R.rows){const y=(sill+head)/2,c=run(10*L.bay+L.bay/2,y);assert.ok(Math.abs(luma(c)-luma(G))<1e-6,`the opening at ${y.toFixed(1)} m: ${luma(c).toFixed(4)}`);}
});

test('wave 49 F6: the street fronts about 12% darker and greyer-brown, still red-brown; the ground floor darker again',()=>{
 const lin=(v:number)=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4},srgb=(x:number)=>255*(x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055);
 const hsv=(c:readonly number[])=>{const mx=Math.max(...c),mn=Math.min(...c);return [60*(c[1]!-c[2]!)/(mx-mn),(mx-mn)/mx];};
 // MEASURED BASE d5a4b8d6 east end x 300-940 y 380-700, stone pixels: 120/96/80, sat 0.335
 const base=[120,96,80],t=toneW49(base.map(lin)).map(srgb),[h,s]=hsv(t),[,s0]=hsv(base);
 assert.ok(t[0]>t[1]&&t[1]>t[2]&&h>20&&h<32,`red-brown: ${t.map(v=>v.toFixed(1))} hue ${h.toFixed(1)}`);
 assert.ok(s<s0-.06&&s>.2,`greyer, a duller red-brown (pass 4): sat ${s.toFixed(3)} (BASE ${s0.toFixed(3)})`);
 const total=B.tone.dim*mean;
 assert.ok(total>.72&&total<.8,`the face's mean luma times ${total.toFixed(3)} (linear; the capture's tone curve makes it 10-15% darker on screen, MEASURED 0.878 linear reading 0.935)`);
 // far: the wash gives way to its mean (no aliasing), the same darkening on average
 assert.ok(Math.abs(k(pier(3),12.6,2)-mean)<1e-4,`far: ${k(pier(3),12.6,2).toFixed(4)}`);
 assert.ok(Math.abs(k(pier(3),12.6,.5)-factorW49(pier(3),12.6))<3e-3,'pass 5: still whole at 0.5 m a pixel');
 // the ground floor under the first course darker than the storeys over it
 for(const y of [.5,2,3.5])assert.ok(Math.abs(k(pier(4),y)-B.ground.k)<1e-6,`ground floor at ${y} m: ${k(pier(4),y).toFixed(4)}`);
 assert.ok(B.ground.k<.9);
});

test('wave 49: the Mound face, the south front and the night untouched',()=>{
 const c=[.46,.36,.29];
 for(const o of [{n:[-1,0,0]},{n:[0,0,1]},{sky:.1},{n:[0,1,0]}]){const r=run(pier(3),12.6,{...o,c});
  assert.deepEqual(r.map(v=>+v.toFixed(9)),c,`untouched: ${JSON.stringify(o)}`);}
});

test('wave 49 F1: the roofscape stone in the paint takes the tone and the walls\' mean soot; the tower and the Mound side untouched',()=>{
 const go=(gate:string,n:number[],y:number,c:readonly number[]=[.46,.36,.29],sky=.7)=>{
  const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:[...n],viewMatrix:I4,cameraPosition:[0,P+y,0],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
  new Glsl('').run(paint(gate),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const c=[.46,.36,.29],t=toneW49(c),k0=mean;
 for(const n of [[0,0,-1],[1,0,0],[.9,.3,-.3]]){const r=go('1.0',n,L.cornice+4);
  assert.ok(r.every((v,i)=>Math.abs(v-t[i]!*k0)<1e-4),`a street-side roof face ${JSON.stringify(n)}: ${r.map(v=>v.toFixed(4))}`);}
 const g=go('1.0',[0,0,-1],3);assert.ok(Math.abs(luma(g)/luma(t)-k0*B.ground.k)<1e-4,'the ground floor\'s relief darker too');
 for(const [gate,n,sky] of [['0.0',[0,0,-1],.7],['1.0',[-1,0,0],.7],['1.0',[0,0,1],.7],['1.0',[0,0,-1],.1]] as [string,number[],number][]){
  const r=go(gate,n,L.cornice+4,c,sky);assert.deepEqual(r.map(v=>+v.toFixed(9)),c,`untouched: ${gate} ${JSON.stringify(n)} sky ${sky}`);}
});

test('wave 49 pass 4: the tower\'s shaft under the clock stage takes the paint\'s grade; the stage, crown and turrets untouched',()=>{
 const top=L.tower.shaft,tw=strip(balmoralTowerSootW49('1.0',P,L.cornice,top),'balmoral-tower-soot-49');
 const go=(n:number[],y:number,c:readonly number[])=>{
  const vars:Record<string,Value>={diffuseColor:[...c,1],vNormal:[...n],viewMatrix:I4,cameraPosition:[0,P+y,0],vViewPosition:[0,0,0],sky:[.7,.7,.7]};
  new Glsl('').run(tw,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const c=[.46,.36,.29],t=toneW49(c);let n=0;
 for(const y of [27,33,top-.3]){const r=go([0,0,-1],y,c);assert.ok(r.every((v,i)=>Math.abs(v-t[i]!*Math.sqrt(mean))<1e-4),`the shaft at P+${y}: ${r.map(v=>v.toFixed(4))}`);n++;}
 for(const y of [top+.05,L.tower.corbel,L.tower.dial,L.tower.stage,L.tower.turretCap]){const r=go([0,0,-1],y,c);assert.deepEqual(r.map(v=>+v.toFixed(9)),c,`untouched at P+${y}`);n++;}
 assert.deepEqual(go([-1,0,0],33,c).map(v=>+v.toFixed(9)),c,'the Mound side of the shaft untouched');
 assert.equal(n,8);
});

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
test('wave 49: the day facade program carries the soot once after wave 48, the day paint once',()=>{
 const src=(name:string)=>{const mat=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material,lib=THREE.ShaderLib.lambert;
  const s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};mat.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 const f=src('waverley-balmoral-facade');
 assert.equal(f.split('// balmoral-soot-49-begin').length,2);assert.ok(f.indexOf('// balmoral-soot-49-begin')>f.indexOf('// balmoral-weather-48-end'));
 const p=src('waverley-frontage-structure');
 assert.equal(p.split('// balmoral-paint-soot-49-begin').length,2);
 assert.ok(p.includes("step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))"),'the paint gate leaves the tower (marked 2) out');
 const tw=src('waverley-balmoral-tower');assert.equal(tw.split('// balmoral-tower-soot-49-begin').length,2,'the tower\'s day program carries the shaft\'s grade once');
 assert.equal(p.split('// balmoral-tower-soot-49-begin').length,2,'and the tower\'s stone in the paint');
 assert.ok(p.includes('step(vPaintStone.x,-0.5)*step(1.5,vPaintStone.y)'),'the tower\'s stone (marked 2) only');
});
