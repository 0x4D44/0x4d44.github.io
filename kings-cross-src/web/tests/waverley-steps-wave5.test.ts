// Wave 5, the Waverley Steps (F5) against R-wv1-d2: what the frozen head-landing eye (wv-waverley-steps) should now read.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {ESC_FLAT,STEPS_COLOURS,TREE_BASE,escLine} from '../src/waverley-frontage-steps.ts';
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
 assert.ok(lum(STEPS_COLOURS.paving)<=.32,`paving l ${lum(STEPS_COLOURS.paving).toFixed(2)}`);
 assert.ok(lum(STEPS_COLOURS.comb)>=.45&&lum(STEPS_COLOURS.comb)<=.6&&hsl(STEPS_COLOURS.comb).s<=.2,'comb plates a dull steel, not cream');
 // ribs within 8% of the plate's lightness (so they average out at distance); seams darker
 assert.ok(Math.abs(lum(STEPS_COLOURS.combRib)-lum(STEPS_COLOURS.comb))<=.08&&lum(STEPS_COLOURS.combSeam)<lum(STEPS_COLOURS.comb)-.05);
 const s='waverley-frontage-structure';
 assert.ok(where(s,[STEPS_COLOURS.combSeam]).length>=8*st.escalator.combs,'two seams on every comb plate');
 assert.ok(where(s,[STEPS_COLOURS.combRib]).length>=4*5*st.escalator.combs,'ribs on every comb plate');
});

test('wave 5 steps: each escalator runs level for two steps at its head before it drops, inside 35 degrees, its balustrade with it (R-wv1-d2)',()=>{
 const st=steps(),flights=st.flights as {s0:number;s1:number;y0:number;y1:number}[];
 assert.equal(st.escalator.flat,4*flights.length,'two level steps on each unit of each flight');
 for(const fl of flights){assert.equal(escLine(fl,fl.s0+ESC_FLAT),fl.y0);assert.ok(Math.abs(escLine(fl,fl.s1)-fl.y1)<1e-9);
  const pitch=Math.atan((fl.y0-fl.y1)/(fl.s1-fl.s0-ESC_FLAT))*180/Math.PI;assert.ok(pitch<=35,`escalator at ${pitch.toFixed(1)} degrees`);
  // the escalator's line never falls below the stair's, so its body closes over the treads
  for(let s=fl.s0;s<=fl.s1;s+=.1)assert.ok(escLine(fl,s)>=fl.y0+(fl.y1-fl.y0)*(s-fl.s0)/(fl.s1-fl.s0)-1e-9);}
 // the balustrade glass is level over the flat run: a glass vertex 1 m over the head landing at s0 + ESC_FLAT on every flight
 const glass=mesh('waverley-steps-canopy').geometry.getAttribute('position'),f=st.frame;
 for(const fl of flights){const p=f.at(fl.s0+ESC_FLAT,.5);let hit=false;
  for(let i=0;i<glass.count&&!hit;i++)if(Math.hypot(glass.getX(i)-p[0],glass.getZ(i)-p[1])<.05&&Math.abs(glass.getY(i)-fl.y0-1)<.01)hit=true;
  assert.ok(hit,`level balustrade at s ${(fl.s0+ESC_FLAT).toFixed(1)}`);}
 // red and green indicators at the outer newels' feet, stainless posts and rails on the stairs' side
 assert.equal(st.escalator.indicators,2*flights.length);
 const s='waverley-frontage-structure';
 // the indicators sit in the wall's night-lit mesh, glowing whole at night (pool centre, the fascia's depth)
 const w='waverley-steps-wall',wm=mesh(w).geometry,wc=wm.getAttribute('color'),pool=wm.getAttribute('stepsPool');let glow=0;
 assert.ok(where(w,[STEPS_COLOURS.lampGo]).length>=24&&where(w,[STEPS_COLOURS.lampStop]).length>=24,'a green and a red indicator');
 for(let i=0;i<wc.count;i++)if((same(wc,i,STEPS_COLOURS.lampGo)||same(wc,i,STEPS_COLOURS.lampStop))&&pool.getX(i)===2&&Math.abs(pool.getY(i)-3.2)<1e-5)glow++;
 assert.ok(glow>=48,`${glow} indicator vertices lit at night`);
 assert.ok(st.escalator.stairPosts>=2*3*flights.length,`${st.escalator.stairPosts} stair posts`);
});

test('wave 5 steps: the trees stand on stone bases; the east wall has a coping and a sign band over every shopfront (R-wv1-d2)',()=>{
 const st=steps(),base=where('waverley-frontage-structure',[STEPS_COLOURS.treeBase]);
 assert.ok(st.trees.length>0);
 for(const t of st.trees as {x:number;z:number;y0:number;base:number}[]){assert.equal(t.base,TREE_BASE.h);
  const near=base.filter(v=>Math.hypot(v.x-t.x,v.z-t.z)<=TREE_BASE.r+.01);
  assert.ok(near.some(v=>Math.abs(v.y-t.y0-TREE_BASE.h)<1e-3)&&near.some(v=>v.y<=t.y0),'a base from the landing up');}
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
 const ped=where('waverley-frontage-structure',[STEPS_COLOURS.newel]);
 for(const fl of flights){const feet=new Set<number>();
  for(const t of [.32,.5,.68]){const p=f.at(fl.s0-.45,t);if(ped.some(v=>Math.abs(v.y-fl.y0)<1e-3&&Math.hypot(v.x-p[0],v.z-p[1])<.35))feet.add(t);}
  assert.equal(feet.size,3,`pedestals at s ${fl.s0.toFixed(1)}: ${[...feet]}`);}
});
