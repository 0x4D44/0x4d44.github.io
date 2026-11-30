// Wave 15, the Waverley Steps (F5, frontage baseline 55ec11cb, both scorers, and the w14 steps p3 scorer) against R-wv1-d2: a near-flat
// glazed roof on level beams that reads pale overhead, clamp nodes where the trees' arms meet the beams, trunks straight into the floor,
// one continuous timber wall, slabs that all vary a little with their joints kept, brighter shop glass along the east wall, and at night
// the head's fittings dimmer from Princes Street.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {STEPS_WALL,FAN,FOOT_SHADE,ROOF_LAYERS,FITTING_HEAD_NIGHT,FITTING_NIGHT,SHOP_LIT_TIP,STEPS_COLOURS,STEPS_ROOF,TREE_CLAMP,WAVERLEY_STEPS,slabTone} from '../src/waverley-frontage-steps.ts';
import {stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 15 F5 item 1 (R-wv1-d2): a near-flat roof whose panes are layered, so the glass reads pale overhead',()=>{
 const st=steps(),f=st.frame,cp=st.canopy as {s:number;y:number}[],P=mesh('waverley-steps-canopy').geometry.getAttribute('position');
 assert.ok(WAVERLEY_STEPS.barrel<=.4,'a near-flat roof');
 // mid-bay over the centreline, two layers of glass 2 cm apart
 const k=cp[4],m=(k.s+cp[5].s)/2,p=f.at(m,.5-.96/16),ys=new Set<number>();
 for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-p[0],P.getZ(i)-p[1])<3)ys.add(+P.getY(i).toFixed(3));
 const near=[...ys].filter(y=>y>k.y-.5&&y<k.y+WAVERLEY_STEPS.barrel+.1).sort((a,b)=>a-b);
 for(let l=1;l<ROOF_LAYERS;l++)assert.ok(near.some(y=>near.some(z=>Math.abs(y-z-.02*l)<.002)),`a layer ${2*l} cm under the pane`);
 assert.ok(ROOF_LAYERS>=3,'at least three layers');
});

test('wave 15 F5 item 6 (R-wv1-d2): a clamp node where each tree arm meets its tie, hugging the tie\'s underside',()=>{
 const st=steps(),W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 for(const tr of [...st.trees,st.nearTree] as {armTops:{s:number;y:number}[];clamps:number;x:number;z:number}[]){
  assert.equal(tr.clamps,tr.armTops.length,'one clamp an arm');
  for(const a of tr.armTops){let hi=false;
   // the clamp's top stands TREE_CLAMP.h - lap over the arm's top, in the trees' white
   for(let i=0;i<P.count&&!hi;i++)if(same(C,i,STEPS_COLOURS.tree)&&Math.abs(P.getY(i)-(a.y+TREE_CLAMP.h-TREE_CLAMP.lap))<1e-3)hi=true;
   assert.ok(hi,`a clamp over the arm top at s ${a.s.toFixed(2)}`);}}
 assert.ok(TREE_CLAMP.lap>0&&TREE_CLAMP.lap<STEPS_ROOF.tie,'it laps into the tie');
});

test('wave 15 F5 item 2 (R-wv1-d2): the mall\'s timber wall carries no band in front of it, only its joints and coping',()=>{
 const C=mesh('waverley-steps-wall').geometry.getAttribute('color');let band=0,timber=0;
 for(let i=0;i<C.count;i++){if(same(C,i,STEPS_COLOURS.glazing))band++;if(STEPS_COLOURS.cladding.some(h=>same(C,i,h)))timber++;}
 assert.equal(band,0);assert.ok(timber>100,`${timber} timber vertices`);
});

test('wave 15 F5 item 5: the head\'s slabs in six tones, every tone laid, and the west plinth band carries its own joints',()=>{
 const st=steps(),hd=st.treads[0],f=st.frame,used=new Set<number>();
 assert.ok(new Set(STEPS_COLOURS.slabs).size>=6,'six tones');
 const l=(h:number)=>((h>>16)&255)+((h>>8)&255)+(h&255);const ls=STEPS_COLOURS.slabs.map(l);assert.ok(Math.max(...ls)-Math.min(...ls)<=15,'within about five levels a channel');
 // no tone stands alone: every tone within one level a channel of another
 for(const v of ls)assert.ok(ls.some(w=>w!==v&&Math.abs(w-v)<=3),'each tone has a near neighbour');
 for(let s=2.5;s<hd.s1-1;s+=1)for(let t=.1;t<.97;t+=.94/7)used.add(slabTone(hd.s1,s,t));
 assert.equal(used.size,STEPS_COLOURS.slabs.length,'every tone laid on the head');
 const plinth=(st.plinths as {s0:number;t0:number;t1:number;y:number}[]).find(p=>p.s0===hd.s0&&p.t0<.1);assert.ok(plinth,'the west plinth band');
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');let joints=0;
 const a=f.at(2,plinth.t0),b=f.at(hd.s1,plinth.t1),[x0,x1,z0,z1]=[Math.min(a[0],b[0])-1,Math.max(a[0],b[0])+1,Math.min(a[1],b[1])-1,Math.max(a[1],b[1])+1];
 for(let i=0;i<P.count;i++)if(same(C,i,STEPS_COLOURS.pavingJoint)&&P.getY(i)>plinth.y&&P.getX(i)>x0&&P.getX(i)<x1&&P.getZ(i)>z0&&P.getZ(i)<z1)joints++;
 assert.ok(joints>=16,`${joints} joint vertices on the plinth band's floor`);
});

test('wave 15 F5 item 4: the east wall\'s lit shop glass faces up toward the sky light, as the skin does',()=>{
 const W=mesh('waverley-steps-wall').geometry,N=W.getAttribute('normal'),C=W.getAttribute('color');let n=0;
 for(let i=0;i<C.count;i++)if(STEPS_COLOURS.shopLit.some(h=>same(C,i,h))){n++;assert.ok(N.getY(i)>.4,`shop glass normal y ${N.getY(i).toFixed(2)}`);}
 assert.ok(n>=8,`${n} shop glass vertices`);assert.ok(SHOP_LIT_TIP>=.5);
});

test('wave 15 F5 item 6 night: the head\'s fittings, seen from Princes Street, glow dimmer than those down the run',()=>{
 const st=steps(),W=mesh('waverley-steps-wall').geometry,C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');const d=new Set<number>();
 for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.lamp))d.add(+sp.getY(i).toFixed(3));
 assert.deepEqual([...d].sort(),[FITTING_NIGHT,FITTING_HEAD_NIGHT.depth].sort(),'two depths');
 assert.ok(stepsPoolGain(2,FITTING_HEAD_NIGHT.depth)<.75*stepsPoolGain(2,FITTING_NIGHT),'the head\'s at most three quarters as bright');
 assert.ok((st.lamps as number[]).filter(s=>s<FITTING_HEAD_NIGHT.to).length===2,'the two at the head');
});

test('wave 15: the head\'s fan and its dark bays keep their own ridge over the flat roof, a glass gable closing them',()=>{
 // (pass 2: the gable moved from the fan's back to the end of the dark bays, STEPS_WALL.darkBays)
 const st=steps(),f=st.frame,cp=st.canopy as {s:number;y:number}[],P=mesh('waverley-steps-canopy').geometry.getAttribute('position'),p=f.at(cp[STEPS_WALL.darkBays+1].s,.5);
 assert.ok(FAN.back>=1.4&&FAN.back>WAVERLEY_STEPS.barrel+1,'the fan rises well over the roof behind it');
 let top=false,low=false;for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-p[0],P.getZ(i)-p[1])<.05){const d=P.getY(i)-cp[1].y;if(Math.abs(d-FAN.back)<.01)top=true;if(Math.abs(d-WAVERLEY_STEPS.barrel)<.01)low=true;}
 assert.ok(top&&low,'the gable from the fan\'s ridge down to the roof\'s');
});

test('wave 15 pass 2: the dark bays\' ridged rafters kept for the east end, the gable glazed in layers; every roof pane faces the eye below, lit from above; the near trunk\'s foot shaded',()=>{
 const st=steps(),f=st.frame,cp=st.canopy as {s:number;y:number}[],G=mesh('waverley-steps-canopy').geometry,P=G.getAttribute('position'),N=G.getAttribute('normal');
 // the gable's glass at its ridge: ROOF_LAYERS vertices, one a layer, all normals up
 const p=f.at(cp[STEPS_WALL.darkBays+1].s,.5);let ridge=0;for(let i=0;i<P.count;i++)if(Math.abs(P.getY(i)-cp[1].y-FAN.back)<.01&&Math.hypot(P.getX(i)-p[0],P.getZ(i)-p[1])<ROOF_LAYERS*.02+.01){ridge++;assert.ok(N.getY(i)>.99,'sky-lit');}
 assert.ok(ridge>=2*ROOF_LAYERS,`${ridge} gable ridge vertices`);
 // the frame BASE showed from the east end: the pitched rafter pair at the fan's back, in the head's steel, up near the ridge
 const S=mesh('waverley-frontage-structure').geometry,SP=S.getAttribute('position'),SC=S.getAttribute('color'),r=f.at(cp[1].s,.5);let frame=0;
 for(let i=0;i<SP.count;i++)if(same(SC,i,STEPS_COLOURS.headSteel)&&SP.getY(i)>cp[1].y+FAN.back-.5&&Math.hypot(SP.getX(i)-r[0],SP.getZ(i)-r[1])<.5)frame++;
 assert.ok(frame>=4,`${frame} rafter vertices at the ridge`);
 // every roof pane beyond the fan: its normal up (lit as the sky lights it), mid-bay over the centre line
 const k=cp[4],q=f.at((k.s+cp[5].s)/2,.5-.96/16);for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-q[0],P.getZ(i)-q[1])<2&&P.getY(i)>k.y-.5)assert.ok(N.getY(i)>.99,'roof pane lit from above');
 // the near trunk's foot darker than its shaft
 const nt=st.nearTree as {x:number;z:number;y0:number},W=mesh('waverley-steps-wall').geometry,WP=W.getAttribute('position'),WC=W.getAttribute('color');let foot=0;
 for(let i=0;i<WP.count;i++)if(Math.hypot(WP.getX(i)-nt.x,WP.getZ(i)-nt.z)<.4&&WP.getY(i)<nt.y0){foot++;const [r]=rgb(STEPS_COLOURS.tree);assert.ok(Math.abs(WC.getX(i)-r*FOOT_SHADE.dark)<1e-3,'the foot shaded');}
 assert.ok(foot>=8,`${foot} foot vertices`);
});

test('wave 15 pass 3: the gable\'s glass faces the head eye (wound toward the head), so it is lit, not flipped dark; the fan\'s first bay keeps one sky-facing pane',()=>{
 const st=steps(),f=st.frame,cp=st.canopy as {s:number;y:number}[],Gm=mesh('waverley-steps-canopy').geometry,P=Gm.getAttribute('position'),I=Gm.index,g=cp[STEPS_WALL.darkBays+1];
 const a=f.at(g.s,.5),b=f.at(g.s-1,.5),toHead=new THREE.Vector3(b[0]-a[0],0,b[1]-a[1]).normalize();let n=0;
 const v=(i:number)=>{const j=I?I.getX(i):i;return new THREE.Vector3(P.getX(j),P.getY(j),P.getZ(j));},cnt=I?I.count:P.count;
 for(let i=0;i+2<cnt;i+=3){const p=[v(i),v(i+1),v(i+2)];if(!p.every(q=>Math.abs(q.clone().sub(new THREE.Vector3(a[0],q.y,a[1])).dot(toHead))<.1&&q.y>g.y-.01&&q.y<g.y+FAN.back+.01))continue;
  const nn=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]));if(nn.length()<1e-6||Math.abs(nn.y)>.5*nn.length())continue;n++;assert.ok(nn.dot(toHead)>0,'wound toward the head');}
 assert.ok(n>=2*ROOF_LAYERS,`${n} gable triangles`);
 // the first bay at its head knot (only its panes have corners there): one layer, so one height
 const m=f.at(cp[1].s,.02+.96*3/8),ys=new Set<number>();for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-m[0],P.getZ(i)-m[1])<.01)ys.add(+P.getY(i).toFixed(3));
 assert.equal(ys.size,1,`pane heights at the first bay's head: ${[...ys].join(', ')}`);
});
