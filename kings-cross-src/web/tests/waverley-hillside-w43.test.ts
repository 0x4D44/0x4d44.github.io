// Waverley wave 43 hillside (C4, C6; wv-calton-hill-d2, wv-calton-hill-panorama): the hill's
// crowns in shade and form, the panorama turf in shade zones with a trodden path (web/src/waverley-hillside-w43.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W43_CROWNS,w43CrownTone,w43CrownAspect,WAVERLEY_W43_TURF,w43PathAt,w43VergeAt,w43TurfGlsl,W43_PATH_NIGHT_DEFINE,WAVERLEY_W43_PATH_NIGHT} from '../src/waverley-hillside-w43.ts';
import {WAVERLEY_W42_FAR} from '../src/waverley-hills-w42.ts';
import {WAVERLEY_W44_PATH} from '../src/waverley-calton-w44.ts'; // W44 re-pin
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W43 C4: a hill crown in shade or lit warmer, red never past the W6 cap; its form broad-and-low or narrow, never taller',()=>{
 const C=WAVERLEY_W43_CROWNS,tone=(r:number,w=1)=>{const c={r:.1,g:.2,b:.05};w43CrownTone(c,r,w);return c;};
 assert.ok(Math.abs(tone(.01).g-.2*C.shade[1])<1e-9,'shade');assert.ok(Math.abs(tone(.5).g-.2)<1e-9,'most as they were');
 const lit=tone(.999);assert.ok(lit.g>.2&&lit.r/lit.g<=C.redCap+1e-9&&lit.r/lit.g>.5,'lit warmer, under the cap');
 const near={r:.19,g:.2,b:.05};w43CrownTone(near,.999,1);assert.ok(near.r<=near.g*C.redCap+1e-9,'a crown already near the cap stays under it');
 assert.deepEqual(tone(.01,0),{r:.1,g:.2,b:.05},'none at the panorama eye');
 let shade=0;for(let i=0;i<1000;i++){const r=(i+.5)/1000;if(tone(r).g<.2-1e-9)shade++;const [s,h]=w43CrownAspect(r,1);assert.ok(h<=1+1e-12,'never taller');assert.ok(s>=C.aspect[0]-1e-9&&s<=Math.sqrt(C.aspect[1])+1e-9);}
 assert.ok(Math.abs(shade/1000-C.shade[0])<.01,`shade share ${shade/1000}`);
 assert.deepEqual(w43CrownAspect(.9,0),[1,1],'none at the panorama eye');
 const [s,h]=w43CrownAspect(1,1);assert.ok(s>1.2&&h<.8,'the broadest is low');assert.ok(w43CrownAspect(0,1)[0]<.75,'the narrowest is narrow');
});

test('W43 C6: the panorama turf in shade zones with a trodden path, in the hill grass program, the GLSL path the TS one',()=>{
 const fs=compile('waverley-ground-cover');
 assert.ok(fs.includes('float w43Path( vec2 q )')&&fs.includes('float w43Verge( vec2 q )')&&fs.includes('vec3 w43Turf( vec2 q, vec3 c, float p, float v )'),'declared');
 assert.ok(fs.indexOf('float w43Path')<fs.indexOf('vec3 hillTurf')&&fs.indexOf('vec3 hillTurf')<fs.indexOf('hill-grass-begin'),'declared before use');
 assert.ok(fs.includes('* ( 1.0 - w43Worn( q ) ) + ( 1.0 - worn )'),'the path\'s and verge\'s turf short');
 const at=fs.indexOf('turf = w43Turf( q, turf, w43Path( q ), w43Verge( q ) );');assert.ok(at>fs.indexOf('vec3 turf = mix( w42TurfGreen( q, ')&&at<fs.indexOf('vec3 hg = mix( earth, turf, t.z );'),'the turf toned before it is drawn');
 const raw=w43TurfGlsl(WAVERLEY_W42_FAR.look),ifdef=/#ifdef W43_PATH_NIGHT\n([^\n]*)\n#endif\n/;assert.ok(ifdef.test(raw),'the night block');
 // the GLSL evaluator has no preprocessor: the day text drops the night block, the night text keeps its line
 const src=raw.replace(ifdef,''),nightSrc=raw.replace(ifdef,'$1\n'),g=new Glsl(src),P=WAVERLEY_W43_TURF.path;
 for(const [x,y] of [[2.8,.7],[-8.5,-.3],[0,0],[-4,1.5],[1,.6],[-2,1.1],[2,1.4]] as const){
  const v=g.call('w43Path',[[x,y]],{vars:{}}) as number,u=g.call('w43Verge',[[x,y]],{vars:{}}) as number;
  assert.ok(Math.abs(v-w43PathAt(x,y))<1e-6,`GLSL ${v} TS ${w43PathAt(x,y)}`);assert.ok(Math.abs(u-w43VergeAt(x,y))<1e-6,`verge GLSL ${u} TS ${w43VergeAt(x,y)}`);}
 const c=(x:number)=>P.a+P.b*x+P.c*Math.sin(P.d*x);
 for(const x of [3,0,-4,-8]){assert.equal(w43PathAt(x,c(x)),1,'on the path');assert.equal(w43PathAt(x,c(x)+1),0,'a metre off it');assert.equal(w43VergeAt(x,c(x)+4),0,'the verge ends');}
 // pass 2: an irregular width (the edge at x where the path is 0.5 crossed at different offsets along it) and a verge wider than the path
 const edge=(x:number)=>{let d=0;while(w43PathAt(x,c(x)+d)>.5)d+=.005;return d;},ws=Array.from({length:40},(_,i)=>edge(-9+i*.3));
 assert.ok(Math.max(...ws)>1.8*Math.min(...ws),`half-width ${Math.min(...ws).toFixed(2)}-${Math.max(...ws).toFixed(2)} m`);
 assert.ok([3,0,-4,-8].every(x=>{const d=edge(x)+.2;return w43PathAt(x,c(x)+d)===0&&w43VergeAt(x,c(x)+d)>.9;}),'a worn verge beside the path');
 // the shade zones: the turf's value from shade[0] to shade[1], greyer in shade; pass 3: the verge paler and warmer, not frosted grey;
 // the path a pale buff earth, brighter than the turf; the turf's height cut on the same broken edge as the colour (no even comb)
 // pass 3: z .72 puts a zone at full value while the broken edge (both noise terms) stays under its .3 threshold
 const tn=(z:number)=>`float tuftNoise( vec2 p ) { return ${z.toFixed(3)}; }\n`,turf=(z:number,p:number,v=0)=>new Glsl(tn(z)+src).call('w43Turf',[[1,1],[.06,.09,.03],p,v],{vars:{}}) as number[];
 const lo=turf(0,0),hi=turf(.72,0),luma=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!,L=luma([.06,.09,.03]),sat=(c:number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
 assert.ok(Math.abs(luma(lo)/L-WAVERLEY_W43_TURF.shade[0])<1e-6&&Math.abs(luma(hi)/L-WAVERLEY_W43_TURF.shade[1])<1e-6,'the zones\' value');
 assert.ok(sat(lo)<sat(hi),'greyer in shade');
 // (MEASURED, c7 against c6 on the capture: the verge's frosted grey and the path's grey earth at the turf's luma are what pass 3 fixed;
 // linear diffuse here, which the relief's light renders at about 1.45 of the turf in sRGB for the earth)
 const vg=turf(.72,0,1);assert.ok(luma(vg)>1.15*luma(hi)&&sat(vg)>.8*sat(hi)&&vg[0]!/vg[1]!>hi[0]!/hi[1]!,`the verge paler and warmer, not frosted (luma ${(luma(vg)/luma(hi)).toFixed(2)}, sat ${(sat(vg)/sat(hi)).toFixed(2)})`);
 const nightOn=new Glsl(tn(.72)+nightSrc).call('w43Turf',[[1,1],[.06,.09,.03],1,0],{vars:{}}) as number[];
 // re-pinned (Waverley wave 44 calton pass 2, deliberately): the brief asked the path down to 1.25-1.35 of the turf beside it on the
 // capture (BASE 1.58; c4 1.36), so the earth is .7 of W43's (WAVERLEY_W44_PATH.earth) and the lit zone 1.28 (was 1.2): linear 1.94 here.
 // The bound 2 to 1.8, still well over the turf; the rendered ratio is pinned in waverley-calton-w44.test.ts by the earth's level.
 const on=turf(.72,1);assert.ok(luma(on)>1.8*luma(hi)&&on[0]!>on[1]!&&on[1]!>on[2]!&&sat(on)<sat(hi),`the path a pale buff earth (sat ${sat(on).toFixed(2)})`);
 // re-pinned (Waverley wave 44 calton, deliberately; same .05 bound): W44 darkens the day earth by WAVERLEY_W44_PATH.earth and undoes it
 // after dark (own capture c1: the night path fell to 0.86 of the turf, a dark rut, against BASE's 1.41), so night / day is night / earth
 assert.ok(Math.abs(luma(nightOn)/luma(on)-WAVERLEY_W43_PATH_NIGHT.night/WAVERLEY_W44_PATH.earth)<.05,`the night earth ${(luma(nightOn)/luma(on)).toFixed(3)} of the day's`);
 // pass 3 night: the earth dimmed only under the night program's define; the day program never defines it
 assert.ok(raw.includes(`#ifdef W43_PATH_NIGHT\n w43E *= ${(WAVERLEY_W43_PATH_NIGHT.night/WAVERLEY_W44_PATH.earth).toFixed(4)};`)&&WAVERLEY_W43_PATH_NIGHT.night<.7,'the earth dimmed after dark');
 assert.ok(!fs.includes(W43_PATH_NIGHT_DEFINE.trim()),'not defined in the day program');
 assert.ok(readFileSync(new URL('../src/waverley-w38-calton.ts',import.meta.url),'utf8').includes("part==='turf'?W43_PATH_NIGHT_DEFINE:''"),'defined in the turf\'s night program');
 assert.ok(src.includes('float w43Worn( vec2 q ) { return max( ')&&src.slice(src.indexOf('float w43Worn')).split('\n')[0]!.includes('w43Edge( q, w43Path( q ) )'),'the height cut on the broken edge');
 assert.ok(Math.abs(luma(turf(.2,.5))-luma(turf(.72,.5)))>1e-3,'the edge broken by the tuft noise');
});
