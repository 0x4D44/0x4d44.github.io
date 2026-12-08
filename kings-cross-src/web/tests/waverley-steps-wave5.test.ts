// Wave 5, the Waverley Steps (F5) against R-wv1-d2: what the frozen head-landing eye (wv-waverley-steps) should now read.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_STEPS,ESC_BALUSTRADES,ESC_FLAT,ESC_HEAD,ESC_PITCH,INDICATOR_DEPTH,INDICATOR_R,STEPS_COLOURS,TREE_BASE,escLine} from '../src/waverley-frontage-steps.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};
const where=(name:string,hs:readonly number[])=>{const g=mesh(name).geometry,c=g.getAttribute('color'),p=g.getAttribute('position'),out:THREE.Vector3[]=[];
 for(let i=0;i<c.count;i++)if(hs.some(h=>same(c,i,h)))out.push(new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)));return out;};
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};

test('wave 5 steps: the near mall wall over the head is warm timber, not grey tile, with a glazed sidelight by the door (R-wv1-d2)',()=>{
 const st=steps(),wall='waverley-steps-wall';
 assert.equal(where(wall,[STEPS_COLOURS.entranceClad,...STEPS_COLOURS.entranceTones]).length,0,'no grey tile left on the entrance storey');
 const timber=where(wall,STEPS_COLOURS.headTimber);assert.ok(timber.length>=4*6,`${timber.length} timber vertices on the entrance storey`);
 for(const h of STEPS_COLOURS.headTimber){const c=hsl(h);assert.ok(c.h>=20/360&&c.h<=40/360&&c.s>=.12&&c.l<=.62,`${h.toString(16)} a dull warm timber (h ${(c.h*360).toFixed(0)} s ${c.s.toFixed(2)} l ${c.l.toFixed(2)})`);}
 // the storey stops one storey over the landing (the terrace side stays glass)
 const top=Math.max(...timber.map(v=>v.y));assert.ok(top>st.treads[0].y+2.4&&top<=st.treads[0].y+4.5,`timber to ${(top-st.treads[0].y).toFixed(2)} m`);
 assert.ok(st.entrance.sidelight>=.3,`sidelight ${st.entrance.sidelight} m`);
});

test('wave 5 steps: darker slabs and ribbed, seamed steel comb plates toned to the photo (R-wv1-d2)',()=>{
 const st=steps(),lum=(h:number)=>hsl(h).l;
 // re-pinned wave 14 (deliberate, F5 item 3, both scorers on 7f37b527: the landing a flat dark field, 79,80,79, where R-wv1-d2's near
 // slabs read 87,91,93): at most 0.36 (was 0.32, set when the slabs rendered 120,117,113)
 assert.ok(lum(STEPS_COLOURS.paving)<=.36,`paving l ${lum(STEPS_COLOURS.paving).toFixed(2)}`);
 assert.ok(lum(STEPS_COLOURS.comb)>=.45&&lum(STEPS_COLOURS.comb)<=.6&&hsl(STEPS_COLOURS.comb).s<=.2,'comb plates a dull steel, not cream');
 // ribs within 8% of the plate's lightness (so they average out at distance); seams darker
 assert.ok(Math.abs(lum(STEPS_COLOURS.combRib)-lum(STEPS_COLOURS.comb))<=.08&&lum(STEPS_COLOURS.combSeam)<lum(STEPS_COLOURS.comb)-.05);
 // re-pinned wave 45 (deliberate, F5 night, both frontage scorers on 6e336ca8: blue-lit escalator treads; the units' steps, comb plates and body moved to the steps wall's mesh, lit by the lamps, not the structure's navy): this reads that mesh, was the structure's; same tolerances
 const s='waverley-steps-wall';
 assert.ok(where(s,[STEPS_COLOURS.combSeam]).length>=8*st.escalator.combs,'two seams on every comb plate');
 assert.ok(where(s,[STEPS_COLOURS.combRib]).length>=4*5*st.escalator.combs,'ribs on every comb plate');
});

test('wave 5 steps: each escalator runs level for two steps at its head before it drops, inside 35 degrees, its balustrade with it (R-wv1-d2)',()=>{
 const st=steps(),flights=st.flights as {s0:number;s1:number;y0:number;y1:number}[];
 // pass 2 re-pin (deliberate): the unit now starts ESC_HEAD m up the landing with one level step (was two at the stair's first riser)
 // and falls at ESC_PITCH, so it runs below the stair's line near the head; the old "never below the stair's line" check is replaced
 // by the one it was a stand-in for, that the treads are seen, below. The 35 degree limit and the level run stay.
 assert.equal(st.escalator.flat,2*flights.length,'a level step on each unit of each flight');
 for(const fl of flights){const sE=fl.s0-ESC_HEAD;assert.equal(escLine(fl,sE+ESC_FLAT),fl.y0);assert.ok(Math.abs(escLine(fl,fl.s1)-fl.y1)<1e-9);
  const pitch=Math.atan((escLine(fl,sE+ESC_FLAT+.5)-escLine(fl,sE+ESC_FLAT+1.5)))*180/Math.PI;assert.ok(pitch<=35,`escalator at ${pitch.toFixed(1)} degrees`);
  assert.ok(ESC_PITCH<=35);}
 // R-wv1-d2, scorer w5 p1: from the frozen head-landing eye (1.6 m over the landing at s 0.3) the first unit's incline is in sight: the
 // edge of its level run lies more than 5 degrees steeper below the eye than the incline falls, so every tread past it shows
 {const fl=flights[0],eye={s:.3,y:fl.y0+1.6},sI=fl.s0-ESC_HEAD+ESC_FLAT,edge=Math.atan((eye.y-fl.y0)/(sI-eye.s))*180/Math.PI;
  // re-pinned wave 13 (deliberate; F5 item 1, both frontage scorers on 30f13284: R-wv1-d2's eye stands back on a broad landing, where
  // the old eye looked straight down the unit's incline): the level run's edge now lies 5.5 m off, 10 to 20 degrees under the eye, inside
  // the frame (it looks 10 degrees down, 30 degrees each way), with the incline beyond falling out of sight as in the photo (was: the edge
  // at least ESC_PITCH + 5 degrees down and every tread in sight)
  assert.ok(edge>=10&&edge<=20,`level-run edge ${edge.toFixed(1)} degrees down`);}
 // the balustrade glass is level over the flat run: a glass vertex 1 m over the head landing at s0 + ESC_FLAT on every flight
 const glass=mesh('waverley-steps-canopy').geometry.getAttribute('position'),f=st.frame;
 // re-pinned wave 10 (deliberate, F5 item 2: the units now either side of a middle stair): checked on the west unit's middle-stair
 // balustrade (ESC_BALUSTRADES[1]), as the middle pair's centre balustrade (t 0.5) is gone; same tolerances
 for(const fl of flights){const p=f.at(fl.s0-ESC_HEAD+ESC_FLAT,ESC_BALUSTRADES[1]);let hit=false;
  for(let i=0;i<glass.count&&!hit;i++)if(Math.hypot(glass.getX(i)-p[0],glass.getZ(i)-p[1])<.05&&Math.abs(glass.getY(i)-fl.y0-1)<.01)hit=true;
  assert.ok(hit,`level balustrade at s ${(fl.s0-ESC_HEAD+ESC_FLAT).toFixed(1)}`);}
 // red and green indicators at the outer newels' feet, stainless posts and rails on the stairs' side
 assert.equal(st.escalator.indicators,2*flights.length);
 const s='waverley-frontage-structure';
 // the indicators sit in the wall's night-lit mesh, glowing whole at night (pool centre, the fascia's depth)
 const w='waverley-steps-wall',wm=mesh(w).geometry,wc=wm.getAttribute('color'),pool=wm.getAttribute('stepsPool');let glow=0;
 assert.ok(where(w,[STEPS_COLOURS.lampGo]).length>=24&&where(w,[STEPS_COLOURS.lampStop]).length>=24,'a green and a red indicator');
 for(let i=0;i<wc.count;i++)if((same(wc,i,STEPS_COLOURS.lampGo)||same(wc,i,STEPS_COLOURS.lampStop))&&pool.getX(i)===2&&Math.abs(pool.getY(i)-INDICATOR_DEPTH)<1e-5)glow++;// pass 2d re-pin (deliberate): the lamps glow whole at their own, dimmer depth
 assert.ok(glow>=48,`${glow} indicator vertices lit at night`);
 assert.ok(st.escalator.stairPosts>=2*3*flights.length,`${st.escalator.stairPosts} stair posts`);
});

test('wave 5 steps: the trees stand on the floor; the east wall has a coping and a sign band over every shopfront (R-wv1-d2)',()=>{
 // re-pinned wave 14 (deliberate, F5 night: the trees and their bases moved into the steps wall's mesh, lit by the canopy lamps): the
 // bases are looked for in both meshes
 // re-pinned wave 15 (deliberate; F5 item 3, s1 on 55ec11cb: the stone bases read as grey collar plinths, where R-wv1-d2's trunks run
 // straight into the floor): no base within the old base's radius of any trunk, and the trunk reaches the landing (was a base from the
 // landing up, TREE_BASE.h high)
 const st=steps(),base=[...where('waverley-frontage-structure',[STEPS_COLOURS.treeBase]),...where('waverley-steps-wall',[STEPS_COLOURS.treeBase])],trunk=where('waverley-steps-wall',[STEPS_COLOURS.tree]);
 assert.ok(st.trees.length>0);
 for(const t of st.trees as {x:number;z:number;y0:number;base:number}[]){assert.equal(t.base,0);
  assert.equal(base.filter(v=>Math.hypot(v.x-t.x,v.z-t.z)<=TREE_BASE.r+.01).length,0,'no stone base');
  assert.ok(trunk.some(v=>Math.hypot(v.x-t.x,v.z-t.z)<=WAVERLEY_STEPS.tree+.01&&v.y<=t.y0),'the trunk down to the landing');}
 const lin=st.lining as {coping:number;signs:number;shopfronts:number};
 assert.ok(lin.coping>=20,`${lin.coping?.toFixed(1)} m of coping`);assert.equal(lin.signs,lin.shopfronts);
 assert.ok(where('waverley-frontage-structure',[STEPS_COLOURS.signPanel]).length>=4*lin.shopfronts);
});

test('wave 5 steps, scorer pass 1: discrete downlight pools on the near wall at night, a pedestal under every newel, a red and a green indicator in view',async()=>{
 const {stepsPoolGain,STEPS_POOL}=await import('../src/waverley-night.ts');
 // the entrance storey's downlights: pool x = 3 s, depth (F0 - y) * 4 + 1.9 (waverley-frontage-steps.ts); a pool at x 2, the gap at x 4
 const depth=(below:number)=>below*4+1.9,peak0=stepsPoolGain(2,depth(0));
 assert.ok(stepsPoolGain(2,depth(1.2))<=peak0/3,'a pool fades to a third within 1.2 m under the fascia');
 for(const below of [0,.4,.8,1.2])assert.ok(stepsPoolGain(4,depth(below))<=.35*stepsPoolGain(2,depth(below)),`a dark gap between pools ${below} m down`);
 // down the run (pools every 4 m, depth in metres under the eave) the gaps hold too, 3 m down
 assert.ok(stepsPoolGain(4,3)<=.5*stepsPoolGain(2,3),'run pools stay apart');
 assert.ok(STEPS_POOL.floor>0);
 const st=steps(),flights=st.flights as {s0:number;y0:number}[],f=st.frame;
 assert.equal(st.escalator.indicators,2*flights.length);
 // a newel-steel pedestal stands on the floor under each of the three newels at every head (the newels sit 0.45 m back from the flight)
 // (re-pinned, wave 19 pass 2: the pedestals moved to the wall's mesh with the decking, so at night they read warm under the lamps, not
 // navy (the w19 steps p1 scorer); same match)
 const ped=where('waverley-steps-wall',[STEPS_COLOURS.newel]);
 for(const fl of flights){const feet=new Set<number>();
  // re-pinned wave 10 (deliberate, F5 item 2): four newels, one either side of each unit (ESC_BALUSTRADES; were three at t 0.32, 0.5,
  // 0.68 round the middle pair); same 0.35 m match
  for(const t of ESC_BALUSTRADES){const p=f.at(fl.s0-ESC_HEAD-.45,t);/* pass 2: the newels moved with the unit's head */if(ped.some(v=>Math.abs(v.y-fl.y0)<1e-3&&Math.hypot(v.x-p[0],v.z-p[1])<.35))feet.add(t);}
  // re-pinned wave 13 pass 2 (deliberate; twin units under a shared balustrade): one pedestal per balustrade, ESC_BALUSTRADES.length
  // (three; was four)
  assert.equal(feet.size,ESC_BALUSTRADES.length,`pedestals at s ${fl.s0.toFixed(1)}: ${[...feet]}`);}
});

test('wave 5 steps pass 2: the escalator well opens in the landing, lit warm shopfronts on the east wall, a backlit pale-green sign column (R-wv1-d2)',()=>{
 const st=steps(),flights=st.flights as {s0:number;s1:number;y0:number}[],f=st.frame,str=mesh('waverley-frontage-structure').geometry.getAttribute('position');
 // nothing stands at the landing's level over the units between their head and the flight (the old slab covered the well)
 for(const fl of flights)for(const t of [.4,.6]){const p=f.at(fl.s0-ESC_HEAD/2+ESC_FLAT/2,t);
  for(let i=0;i<str.count;i++)if(Math.hypot(str.getX(i)-p[0],str.getZ(i)-p[1])<.12)assert.ok(str.getY(i)<fl.y0-.01||str.getY(i)>fl.y0+.5,`something at ${(str.getY(i)-fl.y0).toFixed(2)} m over the well at s ${(fl.s0-ESC_HEAD/2).toFixed(1)}`);}
 // each shopfront's glass is warm and lit whole at night (pool centre, the fascia's depth)
 const lin=st.lining as {shopfronts:number;lit:number};assert.equal(lin.lit,lin.shopfronts);
 for(const h of STEPS_COLOURS.shopLit){const c=hsl(h);assert.ok(c.h>=20/360&&c.h<=40/360&&c.s>=.4&&c.l>=.45,`${h.toString(16)} a warm lit orange`);}
 const w=mesh('waverley-steps-wall').geometry,wc=w.getAttribute('color'),pool=w.getAttribute('stepsPool');let lit=0,green=0;
 for(let i=0;i<wc.count;i++){const whole=pool.getX(i)===2&&Math.abs(pool.getY(i)-3.2)<1e-5;
  if(STEPS_COLOURS.shopLit.some(h=>same(wc,i,h))&&whole)lit++;if(same(wc,i,STEPS_COLOURS.signGreen)&&whole)green++;}
 assert.ok(lit>=8*lin.shopfronts,`${lit} shop-glass vertices lit`);assert.ok(green>=4,'the sign column carries a lit pale-green panel');
 const g=hsl(STEPS_COLOURS.signGreen);assert.ok(g.h>=80/360&&g.h<=130/360&&g.l>=.75,'pale green');
});

test('wave 5 steps pass 2c: the first flight\'s red and green indicators project inside the frozen wv-waverley-steps frame',()=>{
 const cams=JSON.parse(readFileSync(new URL('../../tools/tests/frozen-waverley-cameras.json',import.meta.url),'utf8')),cam=cams['wv-waverley-steps'];
 const c=new THREE.PerspectiveCamera(cam.fov,1280/800,.1,2000);c.position.set(...(cam.pos as [number,number,number]));c.lookAt(...(cam.target as [number,number,number]));c.updateMatrixWorld();
 const st=steps(),fl=(st.flights as {s0:number;y0:number}[])[0],at=(st.escalator.indicatorAt as {x:number;y:number;z:number;red:boolean}[]).filter(l=>Math.abs(l.y-fl.y0)<1.5&&Math.hypot(l.x-c.position.x,l.z-c.position.z)<6);
 assert.ok(at.some(l=>l.red)&&at.some(l=>!l.red),'a red and a green lamp at the first head');
 for(const l of at){const v=new THREE.Vector3(l.x,l.y,l.z).project(c);
  assert.ok(v.z<1&&Math.abs(v.x)<=.95&&Math.abs(v.y)<=.95,`${l.red?'red':'green'} lamp at NDC ${v.x.toFixed(2)}, ${v.y.toFixed(2)}`);
  // pass 2d (scorer): a small light, at most 15 px across in the 1280 x 800 frame (the raised bar read 65 x 40 px)
  let px=0;for(const [dx,dz] of [[1,0],[0,1]]){const a=new THREE.Vector3(l.x-dx*INDICATOR_R,l.y,l.z-dz*INDICATOR_R).project(c),b=new THREE.Vector3(l.x+dx*INDICATOR_R,l.y,l.z+dz*INDICATOR_R).project(c);px=Math.max(px,Math.hypot((a.x-b.x)*640,(a.y-b.y)*400));}
  assert.ok(px>=6&&px<=15,`${l.red?'red':'green'} lamp ${px.toFixed(1)} px across`);
  // and nothing of the steps' structure (the rail, the newel) stands between the eye and the lamp's centre
  const to=new THREE.Vector3(l.x,l.y+.001,l.z),dir=to.clone().sub(c.position),d=dir.length(),ray=new THREE.Raycaster(c.position.clone(),dir.normalize(),.1,d-.02);
  const hit=ray.intersectObject(mesh('waverley-frontage-structure'))[0];assert.ok(!hit,`${l.red?'red':'green'} lamp hidden ${hit?.distance.toFixed(2)} m from the eye`);}
 // pass 2d (scorer): the units' steps run edge to edge, across the middle and up to the skirts, so no dark body shows between them
 // re-pinned wave 45 (deliberate, F5 night, both frontage scorers on 6e336ca8: blue-lit escalator treads; the units' steps, comb plates and body moved to the steps wall's mesh, lit by the lamps, not the structure's navy): this reads that mesh, was the structure's; same tolerances
 const sp=mesh('waverley-steps-wall').geometry,P=sp.getAttribute('position'),Cc=sp.getAttribute('color'),f=st.frame,sE=fl.s0-ESC_HEAD;
 // re-pinned wave 10 (deliberate, F5 item 2: two units either side of a middle stair, was a pair edge to edge at t 0.33-0.67): each
 // unit's first step reaches both its skirts; same 2 cm match
 for(const t of WAVERLEY_STEPS.escalator.flat()){const p=f.at(sE,t);let hit=false;
  for(let i=0;i<P.count&&!hit;i++)if(same(Cc,i,STEPS_COLOURS.escStep)&&Math.hypot(P.getX(i)-p[0],P.getZ(i)-p[1])<.02&&Math.abs(P.getY(i)-fl.y0)<.03)hit=true;
  assert.ok(hit,`the first step reaches t ${t}`);}
});
