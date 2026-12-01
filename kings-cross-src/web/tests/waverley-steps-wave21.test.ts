// Wave 21, the Waverley Steps (F5, frontage baselines 8987e54d, both scorers) against R-wv1-d2: slim black rubber escalator rails over
// tinted glass, a slimmer near trunk whose branch ends carry larger fittings, a brighter lit gallery along the lower walk, and a dark
// mall doorway beside a lit sign column.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALUSTRADE,ESC_BALUSTRADES,ESC_HEAD,NEAR_TREE,STEPS_COLOURS,STEPS_ROOF,TREE_FITTINGS,WAVERLEY_STEPS} from '../src/waverley-frontage-steps.ts';
import {stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 21 F5 item 1 (R-wv1-d2): slim black rails, in the wall mesh and lit at night, over glass drawn in layers',()=>{
 assert.ok(BALUSTRADE.rail<=.022&&hsl(STEPS_COLOURS.handrail).l<=.3,'a slim black rubber rail (pass 2: p1 pinned stainless, the wave 19 reversal)');
 const st=steps(),f=st.frame,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');
 const S=mesh('waverley-frontage-structure').geometry.getAttribute('color');let left=0;for(let i=0;i<S.count;i++)if(same(S,i,STEPS_COLOURS.handrail))left++;
 assert.equal(left,0,'no rail left in the structure, which reads navy at night');
 const fl=(st.flights as {s0:number;y0:number}[])[0];
 for(const t of ESC_BALUSTRADES){const c=f.at(fl.s0-ESC_HEAD+.2,t);let n=0,r=0;/* on the unit's level head run */
  for(let i=0;i<P.count;i++){if(!same(C,i,STEPS_COLOURS.handrail)||Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])>.25)continue;n++;
   r=Math.max(r,Math.abs(P.getY(i)-(fl.y0+1.03)));assert.ok(stepsPoolGain(sp.getX(i),sp.getY(i))>.1,'the rail lit by the lamps at night');}
  assert.ok(n>=16,`${n} rail vertices at t ${t.toFixed(2)}`);assert.ok(r<=BALUSTRADE.rail+.002,`rail half-height ${r.toFixed(3)}`);}
 // the glass at the first unit's head, BALUSTRADE.layers panes deep
 const G=mesh('waverley-steps-canopy').geometry.getAttribute('position'),c=f.at(fl.s0-ESC_HEAD+.2,ESC_BALUSTRADES[0]);let g=0;
 for(let i=0;i<G.count;i++)if(Math.hypot(G.getX(i)-c[0],G.getZ(i)-c[1])<.25&&G.getY(i)>fl.y0+.1&&G.getY(i)<fl.y0+1.1)g++;
 assert.ok(BALUSTRADE.layers>=3&&g>=4*BALUSTRADE.layers,`${g} balustrade glass vertices`);
});

test('wave 21 F5 item 2 (R-wv1-d2): the near trunk slimmer than the run\'s, its fittings larger',()=>{
 assert.ok(NEAR_TREE.r<=.2&&NEAR_TREE.r<WAVERLEY_STEPS.tree&&NEAR_TREE.fit>=1.3);
 const st=steps(),nt=st.nearTree as {x:number;z:number;y0:number;y1:number;fittings:number;armTops:unknown[]};
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');let rmax=0,n=0;
 for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<nt.y0+.25||y>nt.y0+2.5||!same(C,i,STEPS_COLOURS.tree))continue;/* the shaft's foot ring, over the shaded foot */const d=Math.hypot(P.getX(i)-nt.x,P.getZ(i)-nt.z);if(d<.4){n++;rmax=Math.max(rmax,d);}}
 assert.ok(n>=10&&rmax<=NEAR_TREE.r+.005,`near trunk radius ${rmax.toFixed(3)}`);
 assert.equal(nt.fittings,nt.armTops.length*(TREE_FITTINGS.cans+1),'cans and a camera at every branch end');
 // the near tree's cans: lens quads of the larger can's radius
 let lens=0,wide=0;for(let i=0;i+3<P.count;i++)if(same(C,i,TREE_FITTINGS.lens)&&Math.hypot(P.getX(i)-nt.x,P.getZ(i)-nt.z)<6){lens++;
  if(same(C,i+2,TREE_FITTINGS.lens)&&Math.hypot(P.getX(i)-P.getX(i+2),P.getY(i)-P.getY(i+2),P.getZ(i)-P.getZ(i+2))>2*TREE_FITTINGS.r*.9*NEAR_TREE.fit-.005)wide++;}
 assert.ok(lens>=nt.armTops.length*TREE_FITTINGS.cans*4,`${lens} lens vertices`);assert.ok(wide>=nt.armTops.length*TREE_FITTINGS.cans,`${wide} lenses at the near tree's larger size`);
});

test('wave 21 pass 2 (the w21 steps p1 scorer): the near tree\'s clamps reach over its arms\' ends',()=>{
 const nt=steps().nearTree as {x:number;z:number;armTops:{y:number}[]},W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),ar=NEAR_TREE.r*STEPS_ROOF.arm;
 for(const a of nt.armTops){let low=0;for(let i=0;i<P.count;i++)if(same(C,i,STEPS_COLOURS.tree)&&Math.abs(P.getY(i)-(a.y-ar-.02))<1e-4&&Math.hypot(P.getX(i)-nt.x,P.getZ(i)-nt.z)<6)low++;assert.ok(low>=4,`${low} clamp foot vertices under an arm end`);}
});

test('wave 21 F5 items 3-4 (R-wv1-d2): a brighter lit gallery; a dark doorway in dark frames beside a near-white lit sign column',()=>{
 for(const h of STEPS_COLOURS.shopLit)assert.ok(hsl(h).l>=.55,`${h.toString(16)} a bright lit interior`);
 assert.ok(hsl(STEPS_COLOURS.doorFrame).l<=.35,'dark frames');
 const lin=steps().lining as {gallery:number;lit:number};assert.ok(lin.gallery>=2,`${lin.gallery} lit gallery windows on the lower walk`);
 // pass 2 (the w21 steps p1 scorer: x 500-550, y 370-460, a pale-upper, orange-lower split): every shop window and shopfront one warm pane
 {const W=mesh('waverley-steps-wall').geometry.getAttribute('color');let pale=0,warm=0;for(let i=0;i<W.count;i++){if(same(W,i,STEPS_COLOURS.shopLit[1]))pale++;if(same(W,i,STEPS_COLOURS.shopLit[0]))warm++;}
  assert.equal(pale,0,'no pale band on any shop glass');assert.equal(warm,8*lin.lit+4*lin.gallery,'one warm tone over each shopfront\'s two bands and each gallery window');}
 assert.ok(Math.max(...STEPS_COLOURS.lobby.map(h=>hsl(h).l))<=.5,'a dim lobby');
 assert.ok(hsl(STEPS_COLOURS.signGreen).l>=.85&&hsl(STEPS_COLOURS.signEdge).l<hsl(STEPS_COLOURS.signGreen).l-.05,'a lit column, brightest down its middle');
 const st=steps(),e=st.entrance as {s0:number;s1:number;y:number},W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),N=W.getAttribute('normal');
 let frame=0,steel=0,sign=0;const f=st.frame,a=f.at(e.s0,0),b=f.at(e.s1,0);
 for(let i=0;i<P.count;i++){const y=P.getY(i)-e.y;if(y<0||y>2.8)continue;
  const near=Math.min(Math.hypot(P.getX(i)-a[0],P.getZ(i)-a[1]),Math.hypot(P.getX(i)-b[0],P.getZ(i)-b[1]))<1.6;if(!near)continue;
  if(same(C,i,STEPS_COLOURS.doorFrame))frame++;if(same(C,i,STEPS_COLOURS.steel))steel++;}
 let edge=0;for(let i=0;i<P.count;i++){if(same(C,i,STEPS_COLOURS.signEdge))edge++;if(same(C,i,STEPS_COLOURS.signGreen)){sign++;assert.ok(N.getY(i)>.25,'the column face tipped to the light');}}assert.ok(edge>=4,'its edges the dimmer green');
 assert.ok(frame>=48,`${frame} dark frame vertices`);assert.equal(steel,0,'no pale steel frame at the doorway');assert.ok(sign>=4);
});
