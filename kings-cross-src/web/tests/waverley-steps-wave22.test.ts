// Wave 22, the Waverley Steps (F5, frontage baselines d2579a64, both scorers) against R-wv1-d2 and R-wv2-b3: the head fan's ribs as
// clean soffit bands on every second rib (the others in the glass's pale), the sign box's front panel in a slimmer pink frame over a
// pink soffit, a slimmer near trunk filled to silver toward the head eye, dark glass heads over the lit shop panes, a paler lower screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {FAN,FASCIA_FRAME,FASCIA_LIP,NEAR_FILL,NEAR_TREE,SHOP_HEAD,STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 22 F5 item 1 (R-wv2-b3): one smooth fan on a few ribs: a sky-lit soffit plate under every rib, the green steel on every second',()=>{
 const st=steps(),fan=st.fan as {ribs:number},g=mesh('waverley-frontage-structure').geometry,P=g.getAttribute('position'),C=g.getAttribute('color'),N=g.getAttribute('normal');
 const head=st.frame.at(0,.5),near=(i:number)=>Math.hypot(P.getX(i)-head[0],P.getZ(i)-head[1])<8;let green=0,pale=0;const pts:THREE.Vector3[]=[];
 for(let i=0;i<P.count;i++){if(N.getY(i)<.9999||!near(i))continue;
  if(same(C,i,STEPS_COLOURS.fin)){green++;pts.push(new THREE.Vector3(P.getX(i),P.getY(i),P.getZ(i)));}}
 // the pale plates: up-normal quads in the blades' pale, under the fins' line (the undersides' pale quads are the blades themselves)
 const steel=Math.ceil(fan.ribs/FAN.ribEvery);assert.ok(FAN.ribEvery>=2,'a few ribs');
 assert.ok(green>=4*steel&&green<4*fan.ribs,`${green} green rib plate vertices for ${steel} of ${fan.ribs} ribs`);
 for(let i=0;i<P.count;i++)if(near(i)&&N.getY(i)>.9999&&same(C,i,STEPS_COLOURS.fanGlass[0]))pale++;
 assert.ok(pale>=4*(fan.ribs-steel)+4*FAN.ribs,`${pale} pale up-lit vertices: the undersides and the other ribs' plates`);
 // no deep tone seen from under: every up-lit underside the pale
 let wide=0;for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++)if(Math.abs(pts[a]!.y-pts[b]!.y)<.05)wide=Math.max(wide,Math.min(pts[a]!.distanceTo(pts[b]!),.6));
 assert.ok(FAN.ribPlate>=.12&&wide>=.25,`plate ${wide.toFixed(2)} m across`);
});

test('wave 22 F5 item 5 (R-wv1-d2): the sign box\'s front panel in a slim pink frame, its soffit pink',()=>{
 assert.ok(FASCIA_LIP<=.06&&FASCIA_FRAME.every(w=>w>0&&w<=.08),'a slim frame');
 const st=steps(),W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),y0=(st.treads as {y:number}[])[0].y;
 let low=Infinity,soffit=0;for(let i=0;i<P.count;i++){const h=P.getY(i)-y0;if(same(C,i,STEPS_COLOURS.lightBox))low=Math.min(low,h);if(same(C,i,STEPS_COLOURS.trim)&&Math.abs(h-2.55)<1e-3)soffit++;}
 assert.ok(low<=2.55+.06,`the panel down to ${low.toFixed(2)} m`);assert.ok(soffit>=4,'a pink soffit');
});

test('wave 22 F5 item 3 (R-wv1-d2): a slimmer near trunk, one material foot to fork, filled toward the lit side where the head eye sees it',()=>{
 assert.ok(NEAR_TREE.r<=.16&&NEAR_FILL.k>0,'slim');
 const nt=steps().nearTree as {x:number;z:number;y0:number},W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),N=W.getAttribute('normal');
 const [r,g,b]=rgb(STEPS_COLOURS.tree);let bent=0,away=0,odd=0;
 for(let i=0;i<P.count;i++){if(P.getY(i)<nt.y0+.05||P.getY(i)>nt.y0+3||Math.hypot(P.getX(i)-nt.x,P.getZ(i)-nt.z)>NEAR_TREE.r+.01)continue;
  // one material: no vertex of the foot or shaft tinted off the trees' white (NEAR_SHADE only scales it)
  const k=C.getX(i)/r;if(Math.abs(C.getY(i)-g*k)>2e-3||Math.abs(C.getZ(i)-b*k)>2e-3)odd++;
  const d=N.getX(i)*NEAR_FILL.lit[0]+N.getZ(i)*NEAR_FILL.lit[1];if(d>.3)bent++;if(d<-.3)away++;}
 assert.equal(odd,0,'no tinted facet');assert.ok(bent>=away+8,`${bent} vertices turned toward the lit side, ${away} away (a round shaft has as many each way)`);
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
