// Wave 40 bridge (F4, F6; frontage baselines b3b73706 s1/s2): Waverley Bridge's girder from the Mound with a lower flange and no rust up
// its web; by night the mall's lit arches as rooms behind glazing bars.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_BRIDGE,WAVERLEY_GIRDER_PLATE} from '../src/waverley-frontage-bridges.ts';
import {bridgeWeatherW34} from '../src/waverley-bridges-w34.ts';
import {MALL_WINDOWS_W40,flangeBandsW40,flangeW40,mallWindowsNightW40} from '../src/waverley-wbridge-w40.ts';
import {MALL_FACE} from '../src/waverley-frontage-mall.ts';
import {rgb} from '../src/materials.ts';
import {Glsl,Mat} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
// a girder face's paint after `code`, at height h over the deck and s m from the north end (the w34 marks)
const paint=(code:string,h:number,s:number,mark=true)=>{const vars={vPaintStone:mark?[-(h+3)/10,-(10+s)]:[0,0],vViewPosition:[0,0,0],cameraPosition:[s,10+h,0],viewMatrix:I4(),vNormal:[1,0,0],diffuseColor:[.5,.5,.5,1]};
 new Glsl('').run(code,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);};

test('wave 40 F4: a lower flange at the girder\'s foot, a thin warm lip over a dark underside, the web one band over it, over every span',()=>{
 // pass 2 (the w40 p1 LAND score: the lip 1-2 px, 8-10 % of the girder, a lighter shade of the web over a 1 px dark underside; no dark line over it)
 const [foot,u,l,top]=flangeBandsW40(),depth=WAVERLEY_BRIDGE.girder+WAVERLEY_GIRDER_PLATE.drop-1.45;
 assert.ok(Math.abs(foot+WAVERLEY_BRIDGE.girder+WAVERLEY_GIRDER_PLATE.drop)<1e-9,'from the plate\'s foot');
 assert.ok((l-u)/depth>=.06&&(l-u)/depth<=.12&&u-foot<=.1,`a ${(l-u).toFixed(2)} m lip (${((l-u)/depth*100).toFixed(0)} % of the tan band) over a ${(u-foot).toFixed(2)} m underside`);
 const code=flangeW40(),web=rgb(WAVERLEY_BRIDGE.colour.girder);
 for(const s of [3,27.5,51,80]){
  const L=paint(code,(u+l)/2,s),A=paint(code,(l+top)/2,s),U=paint(code,(foot+u)/2,s);
  assert.ok(luma(L)>1.1*luma(web)&&luma(L)<1.3*luma(web),`a lit lip ${luma(L).toFixed(3)} against the web's ${luma(web).toFixed(3)} at ${s}`);
  assert.ok(Math.abs(L[0]!/L[2]!-web[0]!/web[2]!)<.01,'the web\'s own hue, not grey stone');
  assert.ok(luma(U)<.5*luma(web),'a dark underside');
  A.forEach((c,k)=>assert.ok(Math.abs(c-web[k]!)<1e-4,'the web\'s paint over the lip, no dark line'));
 }
 assert.deepEqual(paint(code,top+.05,10),[.5,.5,.5],'the web over it untouched');
 assert.deepEqual(paint(code,(u+l)/2,10,false),[.5,.5,.5],'other paint untouched');
 assert.deepEqual(paint(code,(u+l)/2,10).map(v=>+v.toFixed(6)),paint(bridgeWeatherW34(100)+code,(u+l)/2,10).map(v=>+v.toFixed(6)),'the rust at the foot under the flange\'s paint');
});

test('wave 40 F4/F6: no rust up the web over the flange, the plate plain from the flange to the band',()=>{
 const [,,,top]=flangeBandsW40(),code=bridgeWeatherW34(100);
 const step=100/Math.round(100/2.2);// midway between the stiffeners, clear of their faint runs
 for(let j=0;j<45;j++){const s=(j+.5)*step,c=paint(code,top+.01,s);assert.ok(c[0]!<1.02*c[2]!,`no rust just over the flange at ${s.toFixed(2)}: red ${(c[0]!/c[2]!).toFixed(3)} of blue`);}
});

test('wave 40 F4 night: the mall\'s lit rooms carry their place in their own attribute, keep wave 7\'s whole glow, and read as rooms behind glazing bars',()=>{
 const wall=scene.group.getObjectByName('waverley-steps-wall') as THREE.Mesh,mw=wall.geometry.getAttribute('mallWindow'),sp=wall.geometry.getAttribute('stepsPool');
 const lit=(scene.group.getObjectByName('waverley-frontage')!.userData.frontage.mall.litRanges as [number,number][]);
 const M=MALL_WINDOWS_W40,marked:number[]=[];for(let i=0;i<mw.count;i++)if(mw.getY(i)>.5)marked.push(i);
 assert.equal(marked.length,lit.reduce((n,[a,b])=>n+b-a,0),'every lit window, nothing else');
 for(const i of marked){const u=mw.getX(i),q=mw.getY(i)-1;assert.ok(u>=0&&u<=1&&q>=0&&q<4*M.tones.length);assert.equal(sp.getX(i),2);assert.equal(sp.getY(i),0);}
 const W=MALL_FACE.window[0],spring=MALL_FACE.window[1];
 const run=(xm:number,v:number,tone=0,level=1)=>{const vars={vMallWindow:[xm/W,1+4*tone+v],uStationLampLevel:level,totalEmissiveRadiance:[.4,.4,.4]};new Glsl('').run(mallWindowsNightW40(),{vars} as never);return vars.totalEmissiveRadiance as number[];};
 const glow=(xm:number,v:number,tone=0,level=1)=>luma(run(xm,v,tone,level))/.4;
 const pane=glow(W*3/8,.9),bar=glow(W/2,.9),transom=glow(W*3/8,spring),fan=glow(W*3/8,spring+.35);
 assert.ok(pane<.6&&pane>.15,`a room dimmed from the cream tablet: ${pane.toFixed(3)}`);
 assert.ok(bar<.25*pane&&transom<.25*pane,`dark bars (${bar.toFixed(3)}, ${transom.toFixed(3)}) against the pane's ${pane.toFixed(3)}`);
 assert.ok(fan<pane&&fan>.4*pane,'a dimmer fanlight');
 const tones=[0,1,2,3].map(k=>glow(W*3/8,.9,k));assert.ok(Math.max(...tones)>1.5*Math.min(...tones),'each room its own level');
 {const e=run(W*3/8,.9);assert.ok(e[0]!>e[1]!&&e[1]!>e[2]!,'warm, not cream-grey');}
 assert.equal(glow(W*3/8,.9,0,0),1,'by day nothing');
 {const vars={vMallWindow:[0,0],uStationLampLevel:1,totalEmissiveRadiance:[.4,.4,.4]};new Glsl('').run(mallWindowsNightW40(),{vars} as never);assert.deepEqual(vars.totalEmissiveRadiance,[.4,.4,.4],'the rest of the wall untouched');}
});
