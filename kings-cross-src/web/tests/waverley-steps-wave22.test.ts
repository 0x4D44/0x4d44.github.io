// Wave 22, the Waverley Steps (F5, frontage baselines d2579a64, both scorers) against R-wv1-d2
// (the fan's edits withdrawn in pass 2: the canopy box is the roof bays behind it), the sign box's front panel in a slimmer pink frame over a
// pink soffit, a slimmer near trunk shaded round, dark glass heads over the lit shop panes, a paler lower screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {FASCIA_FRAME,FASCIA_LIP,NEAR_TREE,SHOP_HEAD,STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 22 F5 item 5 (R-wv1-d2): the sign box\'s front panel in a slim pink frame, its soffit pink',()=>{
 assert.ok(FASCIA_LIP<=.06&&FASCIA_FRAME.every(w=>w>0&&w<=.08),'a slim frame');
 const st=steps(),W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),y0=(st.treads as {y:number}[])[0].y;
 let low=Infinity,soffit=0;for(let i=0;i<P.count;i++){const h=P.getY(i)-y0;if(same(C,i,STEPS_COLOURS.lightBox))low=Math.min(low,h);if(same(C,i,STEPS_COLOURS.trim)&&Math.abs(h-2.55)<1e-3)soffit++;}
 assert.ok(low<=2.55+.06,`the panel down to ${low.toFixed(2)} m`);assert.ok(soffit>=4,'a pink soffit');
});

test('wave 22 F5 item 3 (R-wv1-d2): a slimmer near trunk, one material foot to fork, shaded round as the far columns',()=>{
 assert.ok(NEAR_TREE.r<=.16,'slim');
 const nt=steps().nearTree as {x:number;z:number;y0:number},W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),N=W.getAttribute('normal');
 const [r,g,b]=rgb(STEPS_COLOURS.tree);let n=0,odd=0,bent=0;const dirs=new Set<number>();
 for(let i=0;i<P.count;i++){if(P.getY(i)<nt.y0+.05||P.getY(i)>nt.y0+2||Math.hypot(P.getX(i)-nt.x,P.getZ(i)-nt.z)>NEAR_TREE.r+.01)continue;n++;
  // one material: no vertex of the foot or shaft tinted off the trees' white (NEAR_SHADE and the foot shade only scale it)
  const k=C.getX(i)/r;if(Math.abs(C.getY(i)-g*k)>2e-3||Math.abs(C.getZ(i)-b*k)>2e-3)odd++;
  // round: each vertex's normal radial (pass 2's fill bent them all one way, a flat strip)
  const rx=P.getX(i)-nt.x,rz=P.getZ(i)-nt.z,l=Math.hypot(rx,rz),nl=Math.hypot(N.getX(i),N.getZ(i));const cos=l>1e-3&&nl>1e-3?(rx*N.getX(i)+rz*N.getZ(i))/(l*nl):1;if(cos>.99)dirs.add(Math.round(Math.atan2(rz,rx)*4));else bent++;}
 assert.ok(n>=20,`${n} trunk vertices`);assert.equal(odd,0,'no tinted facet');assert.ok(dirs.size>=8,`${dirs.size} radial normal directions round the shaft`);assert.equal(bent,0,'every shaft normal radial');
});

test('wave 22 F5 item 2 (R-wv1-d2): the lower end screen pale green-grey glass',()=>{
 for(const h of STEPS_COLOURS.endScreen){const c=hsl(h);assert.ok(c.l>=.65&&c.s<=.3,`${h.toString(16)} pale and grey-green`);}
});

test('wave 22 F5 item 4 (R-wv1-d2): each lit shop pane under a dark glass head, in a saturated orange frame apart from it',()=>{
 const fr=hsl(STEPS_COLOURS.shopFrame),lit=hsl(STEPS_COLOURS.shopLit[0]);assert.ok(fr.s>=.8&&lit.l-fr.l>=.1&&SHOP_HEAD>=.15&&SHOP_HEAD<=.3,'a deeper frame');
 const lin=steps().lining as {gallery:number;lit:number},C=mesh('waverley-steps-wall').geometry.getAttribute('color');let head=0;
 for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.shopGlass))head++;
 assert.ok(head>=4*(lin.lit+lin.gallery),`${head} dark head vertices over ${lin.lit+lin.gallery} panes`);
});
