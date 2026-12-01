// Wave 19, the Waverley Steps (F5, frontage baselines 7a84404b, both scorers) against R-wv1-d2: slender trees that branch high with
// clusters of fittings at their junctions, silver escalator rails, a deep sign box over the mall entrance, orange shopfronts.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {FASCIA_DEPTH,FASCIA_LIP,STEPS_COLOURS,STEPS_ROOF,TREE_FITTINGS,WAVERLEY_STEPS} from '../src/waverley-frontage-steps.ts';
import {stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import cams from '../../tools/tests/frozen-waverley-cameras.json' with {type:'json'};

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 19 F5 item 1 (R-wv1-d2): slender trunks forking high, a cluster of fittings at each junction of the near trees',()=>{
 assert.ok(WAVERLEY_STEPS.tree<=.26&&STEPS_ROOF.fork>=.6,'slender, forking high');
 const st=steps(),trees=st.trees as {fittings:number;armTops:unknown[];x:number;z:number}[],nt=st.nearTree as {fittings:number;armTops:unknown[];x:number;z:number};
 const fitted=[nt,...trees.slice(0,TREE_FITTINGS.trees)];
 for(const t of fitted)assert.equal(t.fittings,t.armTops.length*(TREE_FITTINGS.cans+1),'cans and a camera at every junction');
 for(const t of trees.slice(TREE_FITTINGS.trees))assert.equal(t.fittings,0,'none down the run, where they read as noise');
 // the fittings in the wall's mesh beside each fitted tree, their lenses dark
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 for(const t of fitted){let body=0,lens=0;for(let i=0;i<C.count;i++){if(Math.hypot(P.getX(i)-t.x,P.getZ(i)-t.z)>6)continue;if(same(C,i,TREE_FITTINGS.colour))body++;if(same(C,i,TREE_FITTINGS.lens))lens++;}
  assert.ok(body>=t.armTops.length*20&&lens>=t.armTops.length*TREE_FITTINGS.cans*4,`${body} fitting and ${lens} lens vertices`);}
 assert.ok(hsl(TREE_FITTINGS.lens).l<.3&&hsl(TREE_FITTINGS.colour).l>.6,'pale cans, dark lenses');
});

test('wave 19 F5 item 2 (R-wv1-d2, pass 2): black rubber loops over stainless decking and skirts, which the lamps light warm at night',()=>{
 // (re-pinned wave 21, deliberate: both 8987e54d frontage scorers read the black loops as heavy and R-wv1-d2's rails as slim stainless
 // over glass, so the rail is a satin stainless again, BALUSTRADE; the decking and skirts below stay stainless and lamp-lit as pinned)
 assert.ok(hsl(STEPS_COLOURS.handrail).l>=.55,'satin stainless rails');
 const st=steps(),W=mesh('waverley-steps-wall').geometry,C=W.getAttribute('color'),sp=W.getAttribute('stepsPool'),flights=(st.flights as unknown[]).length;
 let deck=0,skirt=0,lo=Infinity,hi=0;
 // (down the flights only: the head's door frames are steel in this mesh too)
 const P=W.getAttribute('position'),yh=(st.treads as {y:number}[])[0].y-.5;
 for(let i=0;i<C.count;i++){const d=same(C,i,STEPS_COLOURS.newel),k=same(C,i,STEPS_COLOURS.steel);if(!d&&!k||P.getY(i)>yh)continue;if(d)deck++;else skirt++;
  const g=stepsPoolGain(sp.getX(i),sp.getY(i));lo=Math.min(lo,g);hi=Math.max(hi,g);}
 assert.ok(deck>=flights*20&&skirt>=flights*20,`${deck} decking and ${skirt} skirt vertices in the wall's mesh`);
 // (pass 3: shaded down each piece's height and down the run, DECK_FALL, not one flat tone)
 assert.ok(lo>=.06&&hi<=.35&&lo<hi*.6,`deck gain ${lo.toFixed(2)}-${hi.toFixed(2)}`);
});

test('wave 19 F5 items 3-4 (R-wv1-d2): a deep sign box over the mall entrance; the lower shopfronts in orange',()=>{
 assert.ok(FASCIA_DEPTH>=.45,'a deep box');
 const st=steps(),f=st.frame,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 // the light-box's face stands FASCIA_DEPTH off the mall's wall (STEPS_WALL.share across the strip)
 let far=0;for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.lightBox)){const x=P.getX(i),z=P.getZ(i);let best=Infinity,tb=0;
  for(let s=0;s<=6;s+=.05)for(let t=0;t<=.2;t+=.002){const p=f.at(s,t),d=Math.hypot(p[0]-x,p[1]-z);if(d<best){best=d;tb=t;}}
  far=Math.max(far,(tb-.03)*f.width(1));}
 assert.ok(far>=FASCIA_DEPTH-.05,`light-box face ${far.toFixed(2)} m off the wall`);
 // pass 2 (the w19 steps p1 scorer: one flat pink mass): the white face down to a short pink lip. Pass 3 (the p2 scorer): the underside
 // pink (R-wv1-d2), glowing at night about 0.6 of the face
 const sp=W.getAttribute('stepsPool'),y0=(st.treads as {y:number}[])[0].y;let under=0,ug=0,low=Infinity,fg=0;
 for(let i=0;i<C.count;i++){const h=P.getY(i)-y0,g=stepsPoolGain(sp.getX(i),sp.getY(i));if(same(C,i,STEPS_COLOURS.lightBox)){low=Math.min(low,h);fg=Math.max(fg,g);}
  if(same(C,i,STEPS_COLOURS.trim)&&Math.abs(h-2.55)<1e-3){under++;ug=Math.max(ug,g);}}
 // steps2 pass 2: corrections to this test, which failed from p8 on (no full suite reached it): the lip bound read 2.55-.3+lip+.2,
 // taking the band's 0.3 off twice (the soffit is at 2.55, so the face's foot is the soffit plus the lip), and the underside's gain
 // was held to the face's brightest, its top middle, not to its foot beside the underside, which is the pair the scorer reads
 let foot=0;for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.lightBox)&&Math.abs(P.getY(i)-y0-low)<1e-3)foot=Math.max(foot,stepsPoolGain(sp.getX(i),sp.getY(i)));
 assert.ok(under>=4,`${under} pink underside vertices`);assert.ok(low<=2.55+FASCIA_LIP+.01,`the face comes down to the lip, its foot ${low.toFixed(2)} m up`);
 assert.ok(fg>foot&&ug>=.45*foot&&ug<=.75*foot,`underside gain ${ug.toFixed(2)} against the face's foot ${foot.toFixed(2)}`);
 assert.ok(FASCIA_LIP<=.15,'a short pink lip');
 for(const h of [STEPS_COLOURS.shopFrame,STEPS_COLOURS.signBand]){const c=hsl(h);assert.ok(c.h>=.05&&c.h<=.1&&c.s>=.6&&c.l>=.4,`orange ${h.toString(16)}`);}
});

test('wave 19 steps2 pass 2 (the scorer on c4dde6f5): the deep box meets the door and sidelight jambs on one straight edge, no notch',()=>{
 // wv-waverley-steps, x 1064-1100 (MEASURED c4dde6f5: the edge fell 24 -> 18 px over 4 px where the jambs' faces stepped): the first
 // pixel below the box's soffit in each column, read by a ray, lies within 1 px of the line through the run's ends
 const c=(cams as any)['wv-waverley-steps'],k=new THREE.PerspectiveCamera(c.fov,1.6,.1,9000);k.position.set(...(c.pos as [number,number,number]));k.lookAt(...(c.target as [number,number,number]));k.updateMatrixWorld();
 const m=mesh('waverley-steps-wall');m.updateMatrixWorld(true);const rc=new THREE.Raycaster(),edge:number[]=[];
 for(let x=1064;x<=1100;x+=4){let first=-1;for(let y=0;y<70&&first<0;y++){rc.setFromCamera(new THREE.Vector2(x/640-1,1-y/400),k);const h=rc.intersectObject(m,false)[0];
  if(h&&h.face!.normal.y>-.5)first=y;}edge.push(first);}
 const n=edge.length-1;edge.forEach((e,i)=>assert.ok(Math.abs(e-(edge[0]+(edge[n]-edge[0])*i/n))<=1,`column ${1064+4*i}: edge ${e}, ${edge.join(',')}`));
});

test('wave 19 steps2 pass 3 (the scorer on a5820c62): the far sidelight jamb and the sign column meet the box as one pillar, no step',()=>{
 // wv-waverley-steps, x 956-1000 (MEASURED a5820c62: the edge ran 93,91,88,86,86,86,84,81,80,..., level over the column's top and
 // then falling again over the jamb's face): read down from the soffit as above, the edge falls to the pillar's corner and then runs
 // level, never level and then falling again
 const c=(cams as any)['wv-waverley-steps'],k=new THREE.PerspectiveCamera(c.fov,1.6,.1,9000);k.position.set(...(c.pos as [number,number,number]));k.lookAt(...(c.target as [number,number,number]));k.updateMatrixWorld();
 const m=mesh('waverley-steps-wall');m.updateMatrixWorld(true);const rc=new THREE.Raycaster(),edge:number[]=[];
 for(let x=956;x<=1000;x+=4){let prev=false,first=-1;for(let y=60;y<110&&first<0;y++){rc.setFromCamera(new THREE.Vector2(x/640-1,1-y/400),k);const h=rc.intersectObject(m,false)[0];
  const u=!!h&&h.face!.normal.y<-.5;if(prev&&!u&&h)first=y;prev=u;}edge.push(first);}
 assert.ok(edge.every(e=>e>0),`the soffit's edge found in every column: ${edge.join(',')}`);
 const level=edge.findIndex((e,i)=>i>0&&e===edge[i-1]);assert.ok(level>0&&edge.slice(level).every(e=>e===edge[level]),`edge ${edge.join(',')}`);
});
