// Waverley wave 54, Castle crag scrub continued (C6, C1): BASE's moss mass back over x 870-1000 and no scrub panels at x 783-841 (no W52
// blocks over screen x 780-830 or 870-1000), and the near rock's albedo lifted by day toward R-wv3-a's lit grey-brown
// (web/src/waverley-cragscrub-w54.ts, waverley-cragtop-w52.ts). Fewer triangles, no draw.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_TOP_W52} from '../src/waverley-cragtop-w52.ts';
import {CRAG_LIFT_W54,CRAG_LIFT_CALL,CRAG_BARE_CALL} from '../src/waverley-cragscrub-w54.ts';
import {CRAG_SCRUB_W53,CRAG_TUFT_CALL} from '../src/waverley-cragscrub-w53.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh;};

test('W54 C6: no W52 block over BASE\'s moss mass or the panel faces (screen x 780-830, 870-1000); the blocks either side kept',()=>{
 // the panels' columns (x 783-841, less the x 850 block's own 838-862) and the moss box (x 870-1000)
 const B=CRAG_TOP_W52.blocks,inGap=B.filter(b=>(b.sx>=780&&b.sx<=830)||(b.sx>=870&&b.sx<=1000));
 assert.equal(inGap.length,0,`blocks at ${inGap.map(b=>b.sx).join(', ')}`);
 assert.ok(B.filter(b=>b.sx<780).length>=8&&B.filter(b=>b.sx>1000).length>=5,'the left run and the shoulder kept');
});

test('W54 C6: both rock programs lift the near rock by day, before the w51 cushions and the scrub (which keep their colour)',()=>{
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){
  const fs=compile(name).fragmentShader,head=fs.indexOf('vec3 cragScrubW49( vec3 rock'),ret=fs.indexOf('if ( k <= 0.0 ) return rock;',head),
   call=fs.indexOf(CRAG_LIFT_CALL),cush=fs.indexOf('vec4 cush = cragBreakCushionW51(',head);
  assert.ok(fs.includes('vec3 cragLiftW54( vec3 rock, float k, float day )'),`${name}: the lift`);
  assert.ok(head>0&&ret>head&&call>ret&&cush>call,`${name}: after the k return, before the cushions`);
  assert.match(fs,/clamp\( k, 0\.0, 1\.0 \) \* day \)/,`${name}: scaled by the near weight and the day level (none after dark)`);
 }
});

test('W54 C6: the lift takes the lit rock to the wall\'s p90 and R-wv3-a\'s hue (MEASURED), not past it',()=>{
 const L=CRAG_LIFT_W54.lift,lit=[90,86,71],out=lit.map((c,i)=>c*L[i]!),lum=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 const [r,g,b]=out as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),hue=60*((g-b)/(mx-mn)),sat=(mx-mn)/mx;
 const p90=80*lum(out)/lum(lit);
 assert.ok(p90>=100&&p90<=108,`p90 ${p90.toFixed(1)} against the wall's 106`);
 assert.ok(Math.abs(hue-55)<=3,`hue ${hue.toFixed(1)} against the photo's 55`);
 assert.ok(sat>=.15&&sat<=.21,`saturation ${sat.toFixed(2)}`);
});

test('W54 pass 2 C6: the wall-foot knobs bare rock: no crown cover, no W39 turf on any marked vertex (no green caps under the night flood)',()=>{
 assert.equal(CRAG_SCRUB_W53.crown,0);
 const g=(scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh).geometry,M=g.getAttribute('cragTopMark'),V=g.getAttribute('castleVeg');
 let marked=0,turf=0;for(let i=0;i<M.count;i++)if(M.getX(i)>0){marked++;if(V.getX(i)>0)turf++;}
 assert.ok(marked>=CRAG_TOP_W52.outcrops.length*(2*(CRAG_TOP_W52.seg-1)*4+CRAG_TOP_W52.seg),`${marked} marked vertices`);
 assert.equal(turf,0,`${turf} marked vertices with turf`);
});

test('W54 pass 2 C6: no w49 clumps on the marked knobs and blocks (the x 878 knob\'s ring), in both rock programs, before the W53 masses',()=>{
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=compile(name).fragmentShader,b=fs.indexOf(CRAG_BARE_CALL),t=fs.indexOf(CRAG_TUFT_CALL);
  assert.ok(b>0&&t>b,`${name}: the bare line before the W53 call`);}
});
