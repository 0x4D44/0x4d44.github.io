// Wave 26, station roof steel and glazing (station baselines f3184577 s1 and s2, S1 items 2-3 and night, S2 items 1-3): an open
// lattice of angle sections, slighter plan braces, a white moulded bearing on the capital, bright cassette bars on the near slopes
// (the abutment flashing was dropped in pass 7: it read as a band on the end screen), and an even, cooler night glow over the near bays.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {addRoofSheen,WAVERLEY_ROOF_TRANSOM_GLINT,WAVERLEY_W22_CASSETTE,WAVERLEY_W26_GLASS_BARS} from '../src/waverley-roof.ts';
import {addIronProfile,waverleyPlateBearings,waverleyStationPlan,waverleyStructureBatches,waverleyW26BearingSoffit,WAVERLEY_PAINT,WAVERLEY_W8_IRON_UV,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W21_STEEL,WAVERLEY_W25_BEARING,WAVERLEY_W26_BEARING,WAVERLEY_W26_SECTION,WAVERLEY_W27_GUTTER,WAVERLEY_W28_GIRDER} from '../src/waverley-station-structure.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import * as night from '../src/waverley-night.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.split('\n').slice(1).join('\n').replace(/^\s*#.*$/gm,'');
const withWidth=<T>(w:number,f:()=>T):T=>{const b=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=b;}};

test('W26/W28 S2: the braces paler, the gutter troughs dark; the w26 cuts withdrawn (wave 28), the transverse girders darker',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);const fs=compile(m).fragmentShader,U=WAVERLEY_W8_IRON_UV,S=WAVERLEY_W26_SECTION;
 assert.ok(fs.indexOf('waverley-iron-w26-begin')<fs.indexOf('if (waverleyIronCut > 0.5) discard;'),'shading before the discard');
 const code=new Glsl('').snippet(between(fs,'waverley-iron-w26'));
 const run=(cls:number,f:number,w:number,u=0,ironW=w)=>withWidth(w,()=>{const vars:Record<string,unknown>={ironCls:cls,ironF:f,ironW,ironK:1,waverleyIronCut:0,vIronUv:[u,cls+f*U.span]};
  code({vars:vars as never});return {k:vars.ironK as number,cut:vars.waverleyIronCut as number};});
 const flat=WAVERLEY_W11_WEB_RIVETS.cls,near=.05,far=.6,G=WAVERLEY_W21_STEEL.gusset;
 // wave 28 (w27 roof p2 HOLD, the seam dots at the cut members' outer edges): no member is cut, narrowed or coverage-ramped any more;
 // the flats, gusset bars and braces keep BASE's full width at every distance, and the ironwork draws opaque, as BASE
 for(const [c,u] of [[flat,0],[U.angle,0],[G.cls,.13/2*.9]] as const)for(const w of [.004,near,.2,far])for(const x of [.02,.1,.5,.9])assert.equal(run(c,x,w,u).cut,0,`class ${c} at ${x}, fwidth ${w}`);
 assert.ok(!/waverleyIronCover|alphaToCoverage/.test(fs)&&m.alphaToCoverage!==true&&m.blending===THREE.NormalBlending,'no coverage ramp');
 assert.equal(run(flat,.1,near).k,1,'a flat keeps its shade');
 // wave 28: the webs keep BASE's plain shade (the toe lines withdrawn with the cuts: their edges were the remaining seam outliers)
 for(const w of [.01,near,far])for(const x of [U.flangeBottom+.07,.5,.9])assert.equal(run(U.web,x,w).k,1);
 // wave 27 (WAVERLEY_W27_GUTTER; wave 28 deeper, .68 -> .5): the trough's walls and sole darker, its lip as before
 // (the chunk alone, its input shade 1: an offset of d below it; wave 21's own steps are kept, waverley-w21-steel.test.ts)
 {const d=1-WAVERLEY_W27_GUTTER.trough;assert.ok(d>=.45);for(const c of [WAVERLEY_W21_STEEL.gutter.cls[0],WAVERLEY_W21_STEEL.gutter.cls[1]])assert.ok(Math.abs(run(c,.5,near).k-(1-d))<1e-6,`trough class ${c}`);}
 for(const c of [WAVERLEY_W21_STEEL.gutter.cls[2],WAVERLEY_W21_STEEL.gutter.cls[3]])assert.equal(run(c,.5,near).k,1);
 // a brace: paler at any distance
 assert.ok(Math.abs(run(U.angle,.5,far).k-S.braceTone)<1e-6&&Math.abs(run(U.angle,.5,near).k-S.braceTone)<1e-6&&S.braceTone>1);
 // wave 28 (WAVERLEY_W28_GIRDER): the transverse girders over the gutters in the darker paint, the purlins and ties in the iron's
 const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const iron=new THREE.Color(WAVERLEY_PAINT.iron),t=WAVERLEY_W28_GIRDER.transverse,b=waverleyStructureBatches(plan,{detail:true});
 const tones=(c:number[])=>{let dark=0,full=0;for(let i=0;i<c.length;i+=3){if(Math.abs(c[i]!-iron.r*t)<1e-4&&Math.abs(c[i+2]!-iron.b*t)<1e-4)dark++;if(Math.abs(c[i]!-iron.r)<1e-4&&Math.abs(c[i+2]!-iron.b)<1e-4)full++;}return {dark,full};};
 const ir=tones(b.ironwork.colors),sec=tones(b.secondary.colors);
 assert.match(fs,/w28R > [\d.]+ && w28R < [\d.]+\) \? w28R : 1\.0/,'their glow at the same tone');
 assert.ok(t<.8&&ir.dark>1000&&ir.full>1000,`ironwork: ${ir.dark} dark, ${ir.full} full`);assert.equal(sec.dark,0,'the secondary steel stays the iron white');
});

test('W26 S1 item 2: the near slopes\' cassette bars fine and bright over darker glass, fading with distance; mid, far and night as before',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,C=WAVERLEY_W22_CASSETTE,B=WAVERLEY_W26_GLASS_BARS;
 assert.ok(fs.indexOf('waverley-roof-w26-bars-begin')>fs.indexOf('waverley-roof-w25-sun-end'),'after wave 25');
 // wave 27 pass 5 (own p5 capture: the bars lit whole rows along the glazing's UV seams, where fwidth of the map coordinate spikes): the
 // bars' and transoms' footprints come from the view-space position (continuous across the seams), never from the map coordinate
 {const chunk=between(fs,'waverley-roof-w26-bars');
  // wave 28 pass 3 (w28 roof p2 score: a dark smudge band where BASE had a lit lap, wv-waverley-bridge-east x 720-1000 y 520-570): the map's
  // transoms, already at the pane's albedo (wave 12's barAlbedo), are not divided out again
  assert.ok(!/w26Tex|w26Plan\.x\/2\.4/.test(chunk),'no division by the map transoms');
 assert.ok(!/fwidth\(w26U\)/.test(chunk)&&/waverleyRoofBarFw\(w26U,w26Wf,w26Fw\)/.test(chunk)&&(chunk.match(/fwidth\(dot\(vViewPosition/g)??[]).length===2,'seam-free footprints');}
 const bars=fs.split('// waverley-roof-bars-begin')[1]!.split('// waverley-roof-bars-end')[0]!;
 const code=new Glsl(bars).snippet(between(fs,'waverley-roof-w26-bars').replaceAll('reflectedLight.directDiffuse','rlDirect').replaceAll('reflectedLight.indirectDiffuse','rlIndirect').replace(/directionalLights\[0\]\.direction/g,'sunDir'));
 const sun=[.293,.816,.497],east=[.371,.928,0],tile=[2.4,.6];
 // (wave 27 pass 5: the chunk's footprints come from fwidth of the view-space position in metres, so `width`, a pixel's span of the
 // mullion coordinate, is set as width x the mullion in metres)
 const at=(z:number,width:number,day=1,x=100.6,view:number[]=east)=>withWidth(width*C.mullion,()=>{const vars:Record<string,unknown>={vMapUv:[x/tile[0]!,z/tile[1]!],normal:east,vViewPosition:view,viewMatrix:toValue(new THREE.Matrix4()),sunDir:sun,rlDirect:[1,1,1],rlIndirect:[1,1,1],WAVERLEY_SHEEN_DAY:day};
  code({vars:vars as never});return (vars.rlIndirect as number[])[0]!;});
 // the test's fwidth is the mullion coordinate's (a 0.3 m period of 1/w px). Wave 28 (both b415d3d0 baselines: "dark blue-grey glass under
 // bright, thick bars"): no midway bar (re-pinned deliberately, pass 6 had one), the glass darker and the bars brighter than wave 27's
 // (were bar 1.6-3.2 x pane)
 const P=C.mullion,pane=at(P*.5,.05),bar=at(P*.02,.05);
 assert.ok(at(C.mullion*.02,1/((B.near[0]+B.near[1])/2))>at(C.mullion*.5,1/((B.near[0]+B.near[1])/2))*1.2,'the mullion bars in by the middle of their ramp');
 assert.ok(Math.abs(at(P*.5,.05)-at(P*.25,.05))<1e-9&&Math.abs(at(P*.5,.05)-at(P*.75,.05))<1e-9,'no midway bar');
 assert.ok(bar>3*pane&&pane<.8,`bar ${bar} against pane ${pane}`);
 for(const w of [1/B.near[0]+.01,.6,3])for(const z of [P*.6,P*1.07,C.mullion*.07])assert.equal(at(z,w),1,`untouched at fwidth ${w}`);
 // fading with distance: the bars' peak never grows as the period shrinks on screen, and close up they stay fine lines (<= maxPx + 1.5 px lit: the pixel footprint and the sampling)
 // (wave 28: every bar now falls on wave 22/25's mullion line, which this chunk divides back out at that line's own close fade, so the
 // peak is compared only where that fade is settled, w >= .14; close up the lit width is checked)
 let last=Infinity;for(const w of [.005,.02,.06,.1,.14,.2,.25,.3]){let peak=0,lit=0;const n=400;
  for(let i=0;i<n;i++){const v=at(P*((i+.5)/n),w);peak=Math.max(peak,v);if(v>pane*1.5)lit++;}
  if(w>=.14){assert.ok(peak<=last+1e-9,`peak ${peak} at fwidth ${w} over ${last}`);last=peak;}
  if(w<=.1)assert.ok(lit/n/w<=B.maxPx+1.5,`${(lit/n/w).toFixed(1)} px lit at fwidth ${w}`);}
 assert.equal(at(P*.02,.05,0),1,'night untouched');
 // wave 27: a slope seen edge-on (|N.V| under graze[0]) keeps BASE's glass, its bars full face-on past graze[1]
 const nv=(c:number)=>[.371*c-.928*Math.sqrt(1-c*c),.928*c+.371*Math.sqrt(1-c*c),0];
 assert.equal(at(P*.02,.05,1,100.6,nv(.2)),1,'grazing: untouched');assert.ok(at(P*.02,.05,1,100.6,nv(.5))>1.6*pane,'face-on: the bar');
 // wave 27 pass 4 (w27 roof p1 score: the near furrow read as graph paper): where the bars are in, the slope's own transoms every
 // transom.every m up it, staggered half a period on alternate transom.column m columns, dimmer than the bars. Same x, two columns:
 // the chunk alone (the map's transoms and wave 22's joints, divided out here, are not in this snippet, so their division is common to both)
 {const T=B.transom,x0=T.every*28,zA=P*.5,zB=T.column+P*.5,ratio=(x:number,za:number,zb:number)=>at(za,.05,1,x)/at(zb,.05,1,x);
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


test('W28 S1: where the near bars are in, the transom glint is taken back out (no lit cross line every 1.2 m); mid and far keep it',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader;
 assert.ok(fs.indexOf('waverley-roof-w28-glint-out-begin')>fs.indexOf('waverley-roof-transom-end'),'after the glint is added');
 const bars=fs.split('// waverley-roof-bars-begin')[1]!.split('// waverley-roof-bars-end')[0]!;
 const prep=(src:string)=>src.replaceAll('reflectedLight.indirectDiffuse','rlIndirect').replace(/directionalLights\[0\]\.direction/g,'sunDir').replace(/directionalLights\[0\]\.color/g,'sunColor');
 const glint=new Glsl(bars).snippet(prep(between(fs,'waverley-roof-transom'))),out=new Glsl(bars).snippet(prep(between(fs,'waverley-roof-w28-glint-out')));
 const T=WAVERLEY_ROOF_TRANSOM_GLINT,east=[.371,.928,0];
 // a transom line (u on a bar, 1.2 m period over the 2.4 m tile), the sun low across the bar so the glint is lit
 const run=(width:number,u:number,both:boolean)=>withWidth(width,()=>{const vars:Record<string,unknown>={vMapUv:[u,0],normal:east,vViewPosition:[0,.8,.2],viewMatrix:toValue(new THREE.Matrix4()),sunDir:[.3,.8,.1],sunColor:[3,3,3],rlIndirect:[1,1,1],WAVERLEY_SHEEN_DAY:1};
  glint({vars:vars as never});if(both)out({vars:vars as never});return (vars.rlIndirect as number[])[0]!;});
 const on=T.width/T.spacing/2*T.spacing/2.4,near=.03*.3/5,far=.2;
 assert.ok(run(near,on,false)>1.001,`the glint is lit on the line (${run(near,on,false)})`);
 assert.ok(Math.abs(run(near,on,true)-1)<1e-9,'near: taken back out');
 assert.ok(Math.abs(run(far,on,true)-run(far,on,false))<1e-9,'far (a 0.3 m period under 3 px): kept');
});

test('W28 S1 night: the glass over a pool brighter, over an unlit span darker, by the raw light map; one level on a constant map; day untouched',()=>{
 const E=night.WAVERLEY_W28_ROOF_NIGHT_UNEVEN,code=new Glsl('').snippet(between(night.w28RoofNightUneven(),'waverley-roof-w28-uneven'));
 const run=(raw:number,level=1)=>{const vars:Record<string,unknown>={totalEmissiveRadiance:[.3,.25,.18],uStationLampLevel:level,w28Raw:raw};
  code({vars:vars as never});return (vars.totalEmissiveRadiance as number[])[0]!;};
 assert.ok(Math.abs(run(.02)-.3*E.lo)<1e-9&&Math.abs(run(.9)-.3*E.hi)<1e-9&&E.lo<.7&&E.hi>1.1,`${run(.02)} between pools, ${run(.9)} over one`);
 assert.ok(run(.7)>run(.6)&&run(.6)>run(.5),'graded');assert.equal(run(.02,0),.3,'by day nothing');
 // the transmission block carries it after wave 26's (night variant only)
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[92,7,10];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const day=compile(new THREE.MeshLambertMaterial()).fragmentShader;assert.ok(!day.includes('waverley-roof-w28-uneven'));
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{const fs=compile(top.material).fragmentShader;assert.match(fs,/float interiorLight = texture2D\(uWaverleyRoofLight,roofLightUv\)\.r;\n  float w28Raw = interiorLight;/,'the raw sample, before the closing');assert.ok(fs.indexOf('waverley-roof-w28-uneven-begin')>fs.indexOf('waverley-roof-w26-even-end')&&fs.indexOf('waverley-roof-w28-uneven-end')<fs.indexOf('waverley-roof-transmission-end'));}
 finally{glow.dispose();}
});
