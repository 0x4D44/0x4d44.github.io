// Wave 46, the Waverley Steps fit-out 2 (F5, F6; both frontage baselines on 39c3e14a and the w45 steps p1 scorer, wv-waverley-steps
// against R-wv1-d2): tubular, densely triangulated roof framing; a full-height lit shop row; framed door leaves; brushed escalator
// sides bright under the black rail; the head beam lit at night, not navy; lighter, thinner paving joints.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {DECK_NIGHT,ESC_BALUSTRADES,ESC_FLAT,ESC_HEAD,ESC_PITCH,STEPS_COLOURS,STEPS_ROOF,STEPS_WALL,WAVERLEY_STEPS} from '../src/waverley-frontage-steps.ts';
import {ESC_SIDE_W45,ROOF_STEEL_W45,STEPS_FRAMING_W45} from '../src/waverley-steps-w45.ts';
import {DOOR_PULL_W46,ESC_BANDS_W46,HEAD_TIE_NIGHT_W46,PANE_BARS_W46,PAVING_JOINT_W46,STEPS_FRAMING_W46} from '../src/waverley-stepsfit-w46.ts';
import {stepsTreeFill} from '../src/waverley-night.ts';
import {STEPS_TREE_FILL,stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
test.after(()=>real?.dispose());
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};
const luma=(h:number)=>{const [r,g,b]=rgb(h);return .2126*r!+.7152*g!+.0722*b!;};

test('wave 46 F5: the roof framing tubular (a third of the arms\' diameter) and a crossing diamond under each plane of the near bays',()=>{
 assert.ok(2*STEPS_FRAMING_W46.r>=2*STEPS_ROOF.arm*WAVERLEY_STEPS.tree/3-1e-9,`members ${(2*STEPS_FRAMING_W46.r).toFixed(2)} m across`);
 const st=steps(),cp=st.canopy as {s:number}[];
 const near=cp.slice(0,-1).filter((k,i)=>i>STEPS_WALL.darkBays&&k.s<Math.min(STEPS_FRAMING_W46.dense,STEPS_FRAMING_W45.to)).length;
 assert.ok(near>=4,`${near} densely framed bays`);assert.equal(st.grid.braces,8*near,'a crossing diamond a plane, two planes a bay');
});

test('wave 46 F6 night: the head beam (the last dark bay\'s tie) in the wall\'s mesh in the flat bays\' steel, lit; none in the structure\'s navy there',()=>{
 const st=steps(),f=st.frame,cp=st.canopy as {s:number;y:number}[],k=STEPS_WALL.darkBays,sm=(cp[k]!.s+cp[k+1]!.s)/2,c=f.at(sm,.5),yt=cp[k]!.y-STEPS_ROOF.tie/2;
 // the tie's vertical faces (normal level; the pane bars face up) within its depth of its centre line, across the strip
 const at=(p:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,n:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number)=>Math.abs(n.getY(i))<.5&&Math.abs(p.getY(i)-yt)<=STEPS_ROOF.tie/2+1e-3&&Math.hypot(p.getX(i)-c[0],p.getZ(i)-c[1])<f.width(sm)/2+.1;
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),N=W.getAttribute('normal'),C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');let lit=0,dark=0;
 for(let i=0;i<P.count;i++)if(same(C,i,ROOF_STEEL_W45)&&at(P,N,i)){if(sp.getX(i)< -STEPS_TREE_FILL.flag/2&&stepsPoolGain(sp.getX(i),sp.getY(i))>0)lit++;else dark++;}
 assert.ok(lit>=24&&dark===0,`${lit} lit head-tie vertices, ${dark} unlit`);
 const S=mesh('waverley-frontage-structure').geometry,SP=S.getAttribute('position'),SN=S.getAttribute('normal'),SC=S.getAttribute('color');let left=0;
 for(let i=0;i<SP.count;i++)if(same(SC,i,STEPS_COLOURS.headSteel)&&at(SP,SN,i))left++;
 assert.equal(left,0,'no head-steel tie left in the structure mid-bay');
});

test('wave 46 F5: the lower walk\'s lit gallery a full-height shop row',()=>{
 const lin=steps().lining;
 assert.ok(lin.gallery>=6,`${lin.gallery} gallery shopfronts`);
 assert.ok(lin.galleryHeight>=2.4,`the lowest lit shopfront ${lin.galleryHeight.toFixed(2)} m high (was 1.8)`);
});

test('wave 46 F5: the mall doors\' leaves framed (a top rail over the kick plate) with a pull each, the frames still the dark bronze',()=>{
 const st=steps(),e=st.entrance as {s0:number;s1:number;y:number},f=st.frame,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 const a=f.at(e.s0,0),b=f.at(e.s1,0);let frame=0,pull=0;
 for(let i=0;i<P.count;i++){const y=P.getY(i)-e.y;if(y<0||y>2.8)continue;if(Math.min(Math.hypot(P.getX(i)-a[0],P.getZ(i)-a[1]),Math.hypot(P.getX(i)-b[0],P.getZ(i)-b[1]))>=1.6)continue;
  if(same(C,i,STEPS_COLOURS.doorFrame))frame++;if(same(C,i,DOOR_PULL_W46))pull++;}
 // BASE 39c3e14a: 160 dark frame vertices within 1.6 m of the doorway's ends (MEASURED); the leaves' top rails add two boxes (24
 // vertices each) in that reach (pass 2 dropped p1's stiles beside the jambs and mullion, which read as a doubled seam)
 assert.equal(pull,2*3*24,'a pull on two standoffs on each leaf');
 assert.ok(frame>=160+2*24,`${frame} dark frame vertices (a top rail on both leaves)`);
});

test('wave 46 F5 F6: the first flight\'s escalator sides in brushed bands, brightest under the black rail, lit at night',()=>{
 assert.ok(luma(ESC_SIDE_W45.high)>=3*luma(STEPS_COLOURS.handrail),'the top of the side well over the rail\'s black');
 const T=[ESC_SIDE_W45.low,...ESC_BANDS_W46.tones,ESC_SIDE_W45.high].map(luma);for(let k=1;k<T.length;k++)assert.ok(T[k]!>T[k-1]!,'brighter up the panel');
 const st=steps(),f=st.frame,fl=(st.flights as {s0:number;s1:number;y0:number;y1:number}[])[0]!,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');
 const sF=fl.s0-ESC_HEAD+ESC_FLAT,sY=sF+(fl.y0-fl.y1)/Math.tan(ESC_PITCH*Math.PI/180),s=(sF+Math.min(sY,fl.s1))/2;
 for(const t of ESC_BALUSTRADES){const c=f.at(s,t);let band=0,lit=0;
  for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.6&&ESC_BANDS_W46.tones.some(h=>same(C,i,h))){band++;if(sp.getY(i)>=DECK_NIGHT&&stepsPoolGain(sp.getX(i),sp.getY(i))>0)lit++;}
  assert.ok(band>=16&&lit===band,`${band} band vertices, ${lit} lit, at t ${t.toFixed(2)}`);}
});

test('wave 46 F5: the paving joints a shade under the slabs and at most 12 mm wide',()=>{
 assert.ok(luma(STEPS_COLOURS.paving)-luma(STEPS_COLOURS.pavingJoint)<=.05&&luma(STEPS_COLOURS.pavingJoint)<luma(STEPS_COLOURS.paving),'lighter grout, still a joint');
 const S=mesh('waverley-frontage-structure').geometry,P=S.getAttribute('position'),C=S.getAttribute('color'),ix=S.getIndex()!;let quads=0;
 // each joint is a quad: its two triangles' shortest edge is its width
 for(let i=0;i<ix.count;i+=3){const v=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(!v.every(j=>same(C,j,STEPS_COLOURS.pavingJoint)))continue;
  const p=v.map(j=>new THREE.Vector3().fromBufferAttribute(P,j)),e=[p[0]!.distanceTo(p[1]!),p[1]!.distanceTo(p[2]!),p[2]!.distanceTo(p[0]!)];
  assert.ok(Math.min(...e)<=2*PAVING_JOINT_W46.half+1e-3&&2*PAVING_JOINT_W46.half<=.012+1e-9,`a joint ${Math.min(...e).toFixed(3)} m wide`);quads++;}
 assert.ok(quads>=40,`${quads} joint triangles`);
});

test('wave 46 pass 2 F6 night: the head tie shaded down to a darker soffit, parted from the purlin below',()=>{
 assert.ok(HEAD_TIE_NIGHT_W46.deeper>0);
 const st=steps(),f=st.frame,cp=st.canopy as {s:number;y:number}[],k=STEPS_WALL.darkBays,sm=(cp[k]!.s+cp[k+1]!.s)/2,c=f.at(sm,.5),yt=cp[k]!.y-STEPS_ROOF.tie/2;
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),N=W.getAttribute('normal'),C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');
 const top:number[]=[],soffit:number[]=[],fills=new Set<number>();
 for(let i=0;i<P.count;i++)if(same(C,i,ROOF_STEEL_W45)&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<f.width(sm)/2+.1){const dy=P.getY(i)-yt;
  const g=stepsTreeFill(sp.getX(i))*stepsPoolGain(sp.getX(i),sp.getY(i));
  // one tree fill top and soffit (p2 graded it too: coded in the along, it banded the face when interpolated)
  if(Math.abs(dy-STEPS_ROOF.tie/2)<1e-3&&Math.abs(N.getY(i))<.5){top.push(g);fills.add(stepsTreeFill(sp.getX(i)));}else if(Math.abs(dy+STEPS_ROOF.tie/2)<1e-3&&N.getY(i)< -.9){soffit.push(g);fills.add(stepsTreeFill(sp.getX(i)));}}
 assert.ok(top.length>=4&&soffit.length>=4,`${top.length} top and ${soffit.length} soffit vertices`);
 assert.equal(fills.size,1,'one fill');
 assert.ok(Math.max(...soffit)<.7*Math.min(...top),`soffit lit ${Math.max(...soffit).toFixed(3)} against the face's top ${Math.min(...top).toFixed(3)}`);
});

test('wave 46 pass 2 F5: a bar down each strip\'s middle too in the near flat bays (denser pane mullions)',()=>{
 const st=steps(),cp=st.canopy as {s:number}[];
 const near=cp.slice(0,-1).filter((k,i)=>i>STEPS_WALL.darkBays&&k.s<PANE_BARS_W46.to).length;
 assert.ok(near>=2,`${near} bays`);assert.equal(st.grid.paneBars,near*STEPS_ROOF.strips);
});

test('wave 46 pass 2 F6: the roof steel a bright aluminium-white, its own key apart from the trees\'',()=>{
 assert.ok(luma(ROOF_STEEL_W45)>=.95*luma(STEPS_COLOURS.tree)&&new Set<number>([ROOF_STEEL_W45,STEPS_COLOURS.tree,STEPS_COLOURS.mullion]).size===3,'bright, own key');
});
