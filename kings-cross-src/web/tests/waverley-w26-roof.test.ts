// Wave 26, station roof steel and glazing (station baselines f3184577 s1 and s2, S1 items 2-3 and night, S2 items 1-3): an open
// lattice of angle sections, slighter plan braces, a white moulded bearing on the capital, bright cassette bars on the near slopes
// (the abutment flashing was dropped in pass 7: it read as a band on the end screen), and an even, cooler night glow over the near bays.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {addRoofSheen,WAVERLEY_W22_CASSETTE,WAVERLEY_W26_GLASS_BARS} from '../src/waverley-roof.ts';
import {addIronProfile,waverleyPlateBearings,waverleyStationPlan,waverleyStructureBatches,waverleyW26BearingSoffit,WAVERLEY_PAINT,WAVERLEY_W8_IRON_UV,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W21_STEEL,WAVERLEY_W25_BEARING,WAVERLEY_W26_BEARING,WAVERLEY_W26_SECTION,WAVERLEY_W27_GUTTER} from '../src/waverley-station-structure.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import * as night from '../src/waverley-night.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.split('\n').slice(1).join('\n').replace(/^\s*#.*$/gm,'');
const withWidth=<T>(w:number,f:()=>T):T=>{const b=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=b;}};

test('W26 S2 items 1 and 3: near, the lattice flats and gusset bars open to angle sections, the webs carry toe lines, the braces slim; far, BASE',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);const fs=compile(m).fragmentShader,U=WAVERLEY_W8_IRON_UV,S=WAVERLEY_W26_SECTION;
 assert.ok(fs.indexOf('waverley-iron-w26-begin')<fs.indexOf('if (waverleyIronCut > 0.5) discard;'),'cut before the discard');
 const code=new Glsl('').snippet(between(fs,'waverley-iron-w26'));
 const run=(cls:number,f:number,w:number,u=0,ironW=w)=>withWidth(w,()=>{const vars:Record<string,unknown>={ironCls:cls,ironF:f,ironW,ironK:1,waverleyIronCut:0,waverleyIronCover:1,vIronUv:[u,cls+f*U.span]};
  code({vars:vars as never});return {k:vars.ironK as number,cut:vars.waverleyIronCut as number,cover:vars.waverleyIronCover as number};});
 const flat=WAVERLEY_W11_WEB_RIVETS.cls,near=.05,far=.6;
 // a flat: its outer edges cut near (the web opens), kept far; the kept middle shaded as an angle, shadowed low, lit toe high
 assert.equal(run(flat,.1,near).cut,1);assert.equal(run(flat,.9,near).cut,1);assert.equal(run(flat,.5,near).cut,0);
 assert.equal(run(flat,.1,far).cut,0,'far flats keep their width (no shimmer)');assert.equal(run(flat,.1,far).k,1);
 // pass 6 (scorer: beaded braces): the kept middle is one solid face, and nothing is cut where the kept strip would be under ~3 px
 for(const x of [.5-S.flat/2+.02,.5,.5+S.flat/2-.02])assert.equal(run(flat,x,near).k,1,`solid at ${x}`);
 assert.equal(run(flat,.1,S.flat/S.px[1]+.01).cut,0,'a flat a few px wide stays whole');assert.equal(run(U.angle,.1,.2).cut,0,'a brace a few px wide stays whole');
 for(let w=.01;w<.6;w+=.01)for(const [c,keep] of [[flat,S.flat],[U.angle,S.brace]] as const){let lo=1,hi=0;for(let x=0;x<=1;x+=.005)if(!run(c,x,w).cut){lo=Math.min(lo,x);hi=Math.max(hi,x);}
  if(hi-lo<.98)assert.ok((hi-lo)/w>=S.px[1]-.5,`class ${c} at ${w.toFixed(2)}: kept ${((hi-lo)/w).toFixed(1)} px`);}
 // wave 27 (w26 roof p3 HOLD: dotted slivers along the cut members' outlines): the gate reads the unwrapped coordinate's span, so a quad
 // where the fract()-wrapped ironF's fwidth spikes (a face's outer edge) is still cut; and the cut's edge is a one-pixel coverage ramp
 // for alphaToCoverage, not a hard step
 assert.equal(run(flat,.1,near,0,5).cut,1,'a wrapped-fwidth quad at the outline is still cut');assert.equal(run(U.angle,.1,near,0,5).cut,1);
 {const e=.5-S.flat/2;assert.ok(run(flat,e,near).cover>.3&&run(flat,e,near).cover<.7,'half covered on the cut line');
  assert.equal(run(flat,e-near,near).cover,0);assert.equal(run(flat,e+near,near).cover,1);assert.equal(run(flat,.5,far).cover,1);}
 assert.equal(m.alphaToCoverage,true,'the ironwork antialiases its cut edges');
 // a gusset vertical's bar narrows near, its flared plates at the chords do not
 const G=WAVERLEY_W21_STEEL.gusset,half=.13/2;
 assert.equal(run(G.cls,.5,.004,half*.9).cut,1,'the bar narrowed');assert.equal(run(G.cls,.5,far,half*.9).cut,0);assert.equal(run(G.cls,.5,.03,half*.9).cut,0,'a bar a few px wide stays whole');
 assert.equal(run(G.cls,.02,.004,half*.9).cut,0,'the plate at the chord kept');
 // a web: a dark toe line over the bottom flange near; far (re-pinned wave 27, deliberately: the w26 roof p3 score, "chord toe lines
 // along the whole girder" - the lines faded out partway along a receding chord) the lines' mean tone over the whole web, not 1
 const toe=U.flangeBottom+S.toe[0]/2,mean=1-(1-S.toeTone)*(S.toe[0]+S.toe[1]);assert.ok(Math.abs(run(U.web,toe,.01).k-S.toeTone)<1e-6);
 assert.ok(Math.abs(run(U.web,toe,far).k-mean)<1e-6&&Math.abs(run(U.web,.5,far).k-mean)<1e-6,'far: one even tone');assert.equal(run(U.web,.5,near).k,1);
 // wave 27 (WAVERLEY_W27_GUTTER): the trough's walls and sole darker, its lip as before
 // (the chunk alone, its input shade 1: an offset of d below it; wave 21's own steps are kept, waverley-w21-steel.test.ts)
 {const d=1-WAVERLEY_W27_GUTTER.trough;assert.ok(d>.2);for(const c of [WAVERLEY_W21_STEEL.gutter.cls[0],WAVERLEY_W21_STEEL.gutter.cls[1]])assert.ok(Math.abs(run(c,.5,near).k-(1-d))<1e-6,`trough class ${c}`);}
 for(const c of [WAVERLEY_W21_STEEL.gutter.cls[2],WAVERLEY_W21_STEEL.gutter.cls[3]])assert.equal(run(c,.5,near).k,1);
 // a brace: cut to its middle near, paler at any distance
 assert.equal(run(U.angle,.1,near).cut,1);assert.equal(run(U.angle,.1,far).cut,0);assert.ok(Math.abs(run(U.angle,.5,far).k-S.braceTone)<1e-6&&S.braceTone>1);
});

test('W26 S1 item 2: the near slopes\' cassette bars fine and bright over darker glass, fading with distance; mid, far and night as before',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,C=WAVERLEY_W22_CASSETTE,B=WAVERLEY_W26_GLASS_BARS;
 assert.ok(fs.indexOf('waverley-roof-w26-bars-begin')>fs.indexOf('waverley-roof-w25-sun-end'),'after wave 25');
 // wave 27 pass 5 (own p5 capture: the bars lit whole rows along the glazing's UV seams, where fwidth of the map coordinate spikes): the
 // bars' and transoms' footprints come from the view-space position (continuous across the seams), never from the map coordinate
 {const chunk=between(fs,'waverley-roof-w26-bars');assert.ok(!/fwidth\(w26U\)/.test(chunk)&&/waverleyRoofBarFw\(w26U,w26Wf,w26Fw\)/.test(chunk)&&(chunk.match(/fwidth\(dot\(vViewPosition/g)??[]).length===2,'seam-free footprints');}
 const bars=fs.split('// waverley-roof-bars-begin')[1]!.split('// waverley-roof-bars-end')[0]!;
 const code=new Glsl(bars).snippet(between(fs,'waverley-roof-w26-bars').replaceAll('reflectedLight.directDiffuse','rlDirect').replaceAll('reflectedLight.indirectDiffuse','rlIndirect').replace(/directionalLights\[0\]\.direction/g,'sunDir'));
 const sun=[.293,.816,.497],east=[.371,.928,0],tile=[2.4,.6];
 // (wave 27 pass 5: the chunk's footprints come from fwidth of the view-space position in metres, so `width`, a pixel's span of the
 // mullion coordinate, is set as width x the mullion in metres)
 const at=(z:number,width:number,day=1,x=100.6,view:number[]=east)=>withWidth(width*C.mullion,()=>{const vars:Record<string,unknown>={vMapUv:[x/tile[0]!,z/tile[1]!],normal:east,vViewPosition:view,viewMatrix:toValue(new THREE.Matrix4()),sunDir:sun,rlDirect:[1,1,1],rlIndirect:[1,1,1],WAVERLEY_SHEEN_DAY:day};
  code({vars:vars as never});return (vars.rlIndirect as number[])[0]!;});
 // pass 6: a bar midway between the mullions near; the test's fwidth is the mullion coordinate's (a 0.3 m period of 1/w px)
 const P=C.mullion/2,pane=at(P*.6,.05),bar=at(P*1.07,.05);
 assert.ok(at(C.mullion*.07,1/((B.near[0]+B.near[1])/2))>at(C.mullion*.6,1/((B.near[0]+B.near[1])/2))*1.2,'the mullion bars in by the middle of their ramp');
 assert.equal(at(P*1.07,1/B.half[0]+.01),at(P*.6,1/B.half[0]+.01),'no midway bar under half[0] px'); // the in-between bar: no wave 22/25 mullion line to divide out
 assert.ok(bar>1.6*pane&&bar<3.2*pane&&pane<1, // softer than pass 1 (3.56 x)
  `bar ${bar} against pane ${pane}`);
 for(const w of [1/B.near[0]+.01,.6,3])for(const z of [P*.6,P*1.07,C.mullion*.07])assert.equal(at(z,w),1,`untouched at fwidth ${w}`);
 // fading with distance: the bars' peak never grows as the period shrinks on screen, and close up they stay fine lines (<= maxPx + 1.5 px lit: the pixel footprint and the sampling)
 let last=Infinity;for(const w of [.005,.02,.06,.1,.15,.2,.3]){let peak=0,lit=0;const n=400;
  for(let i=0;i<n;i++){const v=at(P*(1+(i+.5)/n),w);peak=Math.max(peak,v);if(v>pane*1.05)lit++;}
  assert.ok(peak<=last+1e-9,`peak ${peak} at fwidth ${w} over ${last}`);last=peak;
  if(w<=.1)assert.ok(lit/n*.5/w<=B.maxPx+1.5,`${(lit/n*.5/w).toFixed(1)} px lit at fwidth ${w}`);}
 assert.equal(at(P*1.07,.05,0),1,'night untouched');
 // wave 27: a slope seen edge-on (|N.V| under graze[0]) keeps BASE's glass, its bars full face-on past graze[1]
 const nv=(c:number)=>[.371*c-.928*Math.sqrt(1-c*c),.928*c+.371*Math.sqrt(1-c*c),0];
 assert.equal(at(P*1.07,.05,1,100.6,nv(.2)),1,'grazing: untouched');assert.ok(at(P*1.07,.05,1,100.6,nv(.5))>1.6*pane,'face-on: the bar');
 // wave 27 pass 4 (w27 roof p1 score: the near furrow read as graph paper): where the bars are in, the slope's own transoms every
 // transom.every m up it, staggered half a period on alternate transom.column m columns, dimmer than the bars. Same x, two columns:
 // the chunk alone (the map's transoms and wave 22's joints, divided out here, are not in this snippet, so their division is common to both)
 {const T=B.transom,x0=T.every*84,zA=P*.6,zB=T.column+P*.6,ratio=(x:number,za:number,zb:number)=>at(za,.05,1,x)/at(zb,.05,1,x);
  assert.ok(ratio(x0,zA,zB)>1.05,`a transom in the even column at ${x0}`);assert.ok(ratio(x0+T.every/2,zB,zA)>1.05,'and half a period on in the odd one');
  assert.ok(ratio(x0,zA,zB)<bar/pane,'transoms dimmer than the bars');assert.equal(B.lap,0);}
});

test('W26 S2 item 2: the plate girder\'s bearing has a white soffit, the platform bounce\'s warmth divided out, and a moulded seat',()=>{
 const W=WAVERLEY_W26_BEARING,iron=new THREE.Color(WAVERLEY_PAINT.iron),c=waverleyW26BearingSoffit([iron.r,iron.g,iron.b],1,WAVERLEY_W25_BEARING.soffit);
 // MEASURED light per unit paint on a downward face there (.068, .050, .029): the lit soffit neutral within 15%
 const lit=[c[0]*.068,c[1]*.050,c[2]*.029];assert.ok(Math.max(...lit)/Math.min(...lit)<1.15&&Math.min(...lit)>.3,`${lit}`);
 assert.ok(W.rim<1&&W.edge>=1&&W.drop>0&&W.inset>0);
 const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const n=waverleyPlateBearings(plan).length,with_=waverleyStructureBatches(plan,{detail:true}).fittings.triangles;
 assert.ok(n>=4);
 // each bearing: wave 25's box (sides, soffit, two end plates: 4 + 2 + 2 x 4 = 14) and the seat's panel and four edges (10)
 const none=waverleyStructureBatches({...plan,spans:[],bridged:[]},{detail:true}).fittings.triangles;
 assert.equal(with_-none,n*24,'14 + 10 triangles a bearing');
});

test('W26 S1 night: over the near bays\' strong interior light the glow is drawn toward a dimmer, cool glass white; night program only',()=>{
 const E=night.WAVERLEY_W26_ROOF_NIGHT_EVEN,code=new Glsl('').snippet(between(night.w26RoofNightEven(),'waverley-roof-w26-even'));
 const run=(light:number,level=1)=>{const vars:Record<string,unknown>={totalEmissiveRadiance:[.3,.25,.18],uStationLampLevel:level,interiorLight:light};code({vars:vars as never});return vars.totalEmissiveRadiance as number[];};
 const lum=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!,warm=[.3,.25,.18];
 const mid=run(.4),sat=(c:number[])=>c[2]!/c[0]!;assert.ok(lum(mid)<.8*lum(warm)&&sat(mid)>sat(warm)+.1&&mid[0]!>=mid[1]!&&mid[1]!>mid[2]!,`mid ${mid}: dimmer and less amber, still warm white`);
 assert.deepEqual(run(.05),warm,'the dark glass between pools keeps its glow');assert.deepEqual(run(.6),warm,'the pool shoulders keep theirs (round 27)');assert.deepEqual(run(.99),warm,'the pendant glints keep theirs');assert.deepEqual(run(.6,0),warm,'by day nothing');
});

