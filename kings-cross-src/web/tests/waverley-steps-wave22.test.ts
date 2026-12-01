// Wave 22, the Waverley Steps (F5, frontage baselines d2579a64, both scorers) against R-wv1-d2 and R-wv2-b3: the head fan's ribs as
// clean soffit bands, the sign box's underside a backlit panel in a pink rim, a slimmer silver near trunk and a paler lower screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {FAN,NEAR_TREE,NEAR_WARM,SHOP_HEAD,STEPS_COLOURS,UNDER_RIM} from '../src/waverley-frontage-steps.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 22 F5 item 1 (R-wv2-b3): under each of the fan\'s ribs a sky-lit soffit plate wider than the fin, closing the slot gap',()=>{
 const st=steps(),fan=st.fan as {ribs:number},g=mesh('waverley-frontage-structure').geometry,P=g.getAttribute('position'),C=g.getAttribute('color'),N=g.getAttribute('normal');
 const head=st.frame.at(0,.5);let plate=0;const pts:THREE.Vector3[]=[];
 for(let i=0;i<P.count;i++)if(same(C,i,STEPS_COLOURS.fin)&&N.getY(i)>.9999&&Math.hypot(P.getX(i)-head[0],P.getZ(i)-head[1])<8){plate++;pts.push(new THREE.Vector3(P.getX(i),P.getY(i),P.getZ(i)));}
 assert.ok(plate>=4*fan.ribs,`${plate} rib plate vertices for ${fan.ribs} ribs`);
 // the plates span the slot gap: the widest plate's front edge well over the 0.1 m fin
 let wide=0;for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++)if(Math.abs(pts[a]!.y-pts[b]!.y)<.05)wide=Math.max(wide,Math.min(pts[a]!.distanceTo(pts[b]!),.6));
 assert.ok(FAN.ribPlate>=.12&&wide>=.25,`plate ${wide.toFixed(2)} m across`);
});

test('wave 22 F5 item 5 (R-wv1-d2): the sign box\'s underside a pale backlit panel inside a pink rim',()=>{
 assert.ok(hsl(STEPS_COLOURS.lightSoffit).l>=.85&&UNDER_RIM.every(w=>w>0&&w<=.15),'a pale panel, a slim rim');
 const st=steps(),W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),N=W.getAttribute('normal'),y0=(st.treads as {y:number}[])[0].y;
 let panel=0,rim=0;for(let i=0;i<P.count;i++){const h=P.getY(i)-y0;if(Math.abs(h-2.55)>1e-3)continue;
  if(same(C,i,STEPS_COLOURS.lightSoffit)){panel++;assert.ok(N.getY(i)>.25,'the panel lit as the face');}if(same(C,i,STEPS_COLOURS.trim))rim++;}
 assert.ok(panel>=4&&rim>=16,`${panel} panel and ${rim} rim vertices`);
});

test('wave 22 F5 item 3 (R-wv1-d2): a slimmer near trunk, warm white, its sky-side facets warmed to silver',()=>{
 const [r,g,b]=rgb(STEPS_COLOURS.tree);assert.ok(NEAR_TREE.r<=.16&&r>=b&&hsl(STEPS_COLOURS.tree).l>=.88,'slim and warm white');
 const nt=steps().nearTree as {x:number;z:number;y0:number},W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');let warm=0;
 for(let i=0;i<P.count;i++){if(P.getY(i)<nt.y0+.5||Math.hypot(P.getX(i)-nt.x,P.getZ(i)-nt.z)>NEAR_TREE.r+.01)continue;
  if(Math.abs(C.getX(i)-r)<1e-3&&C.getZ(i)<b*(1+NEAR_WARM.tint[1])/2&&C.getY(i)>C.getZ(i))warm++;}
 assert.ok(warm>=4,`${warm} warmed trunk vertices`);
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
