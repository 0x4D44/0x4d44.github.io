// Wave 6, the Waverley Steps and Princes Mall (F5, F6's wall note) against R-wv1-d2, R-wv2-b3 and R-wv1-a3.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {MALL_COLOURS,MALL_EDGE,MALL_ROOF} from '../src/waverley-frontage-mall.ts';
import {FAN,STEPS_COLOURS,WAVERLEY_STEPS} from '../src/waverley-frontage-steps.ts';
import {stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const frontage=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};

test('wave 6 mall (R-wv1-a3, LiDAR): no solid parapet or dark band at the terrace edge, a coping and a post-and-rail balustrade, a low glazed roof',()=>{
 const mall=frontage().mall,g=mesh('waverley-frontage-structure').geometry,c=g.getAttribute('color'),p=g.getAttribute('position'),n=g.getAttribute('normal');
 // the dark band stood 2 m deep on every outer wall under the terrace edge; its colour is left only on the coping's underside
 let band=0;for(let i=0;i<c.count;i++)if(same(c,i,MALL_COLOURS.band)&&Math.abs(n.getY(i))<.5)band++;
 assert.equal(band,0,'no dark band on the mall\'s walls');
 // nothing clad stands over the coping's top: the cladding stops at it
 for(let i=0;i<c.count;i++)if(same(c,i,MALL_COLOURS.cladding))assert.ok(p.getY(i)<=mall.roof+MALL_EDGE.coping[1]+1e-6,`cladding ${(p.getY(i)-mall.roof).toFixed(2)} m over the terrace`);
 assert.ok(mall.edge.posts>=60&&mall.edge.rail>=200,`${mall.edge.posts} posts, ${mall.edge.rail.toFixed(0)} m of rail`);
 // MEASURED: the glazing stands 1.1-1.3 m over the terrace in the LiDAR DSM
 assert.ok(mall.pyramid.top-mall.roof<=1.4&&MALL_ROOF.kerb+MALL_ROOF.rise>=1.1,`glazed roof ${(mall.pyramid.top-mall.roof).toFixed(2)} m over the terrace`);
});

test('wave 6 head canopy (R-wv2-b3): a fan of glass on stainless ribs and point fixings, its front edge waving, a stone fascia on two piers',()=>{
 const st=frontage().steps,fan=st.fan as {ribs:number;fixings:number;s1:number;front:number[]};
 assert.ok(fan&&fan.ribs===FAN.ribs+1,'the head bay is the fan');
 assert.ok(fan.fixings>=fan.ribs*2,`${fan.fixings} point fixings`);
 assert.ok(Math.max(...fan.front)-Math.min(...fan.front)>=FAN.wave*1.5,'the front edge waves');
 // re-pinned wave 13 (deliberate; F5 item 3, R-wv2-b3: the fascia hangs over the entrance, the blades rising back from it): the front
 // edge between the doors' heads and the barrel's eave (was over the eave)
 assert.ok(Math.min(...fan.front)>st.treads[0].y+3&&Math.max(...fan.front)<st.treads[0].y+WAVERLEY_STEPS.clearance,'the fan\'s front over the entrance, under the eave');
 // the ribs fan: gathered at the back to FAN.gather of the width
 assert.ok(FAN.gather<.6);
 const g=mesh('waverley-frontage-structure').geometry,c=g.getAttribute('color');let fascia=0,fin=0;
 for(let i=0;i<c.count;i++){if(same(c,i,STEPS_COLOURS.fanFascia))fascia++;if(same(c,i,STEPS_COLOURS.fin))fin++;}
 assert.ok(fascia>=24*4&&fin>=fan.ribs*24,`fascia ${fascia}, fin ${fin} vertices`);
});

test('wave 6 steps roof (R-wv1-d2): straight transverse beams every 2 m and a denser pane grid, a tree on every landing below the head',()=>{
 const st=frontage().steps,grid=st.grid as {along:number;across:number;beams:number};
 // re-pinned wave 13 (deliberate; F5 item 2, both frontage scorers on 30f13284: a dense flat grid where R-wv1-d2 shows a ridged roof):
 // a bar down every strip, at most 0.8 m apart (was every half strip, at most 0.45 m); still 0.5 m across
 assert.ok(grid.across<=.5&&grid.along<=.8,`panes ${grid.across} x ${grid.along.toFixed(2)} m`);
 assert.ok(grid.beams>=2*((st.canopy as unknown[]).length-2),`${grid.beams} beams`);
 // pitched: the canopy glass beyond the head is two flat planes, so at the quarter points it lies on the chord from eave to ridge (a
 // barrel's sine bowed 0.2 m above it)
 // re-pinned wave 15 (deliberate, pass 2: the knot at canopy[3] now ends the fan's ridged dark bays under a gable, so its nearest glass
 // vertex is ambiguous): measured at canopy[5], in the flat roof; same 0.05 m match
 const f=st.frame,glass=mesh('waverley-steps-canopy').geometry.getAttribute('position'),k=st.canopy[5] as {s:number;y:number};
 for(const t of [.26,.74]){const p=f.at(k.s,t);let best=Infinity,y=0;
  for(let i=0;i<glass.count;i++){const d=Math.hypot(glass.getX(i)-p[0],glass.getZ(i)-p[1]);if(d<best){best=d;y=glass.getY(i);}}
  if(best<.05)assert.ok(Math.abs(y-(k.y+WAVERLEY_STEPS.barrel/2))<.05,`quarter point ${(y-k.y).toFixed(2)} m over the eave`);}
 const landings=st.treads.filter((t:{flight:boolean;s0:number;s1:number})=>!t.flight&&t.s0>0&&t.s1-t.s0>=WAVERLEY_STEPS.landing-1e-6);
 assert.equal(st.trees.length,landings.length,'a tree on every landing');
});

test('wave 6 (F6, R-wv1-d2): the hotel\'s face down the steps is pale buff rusticated ashlar with windows, in the night-lit wall mesh',()=>{
 const st=frontage().steps,skin=st.skin as {area:number;windows:number;s0:number;s1:number};
 assert.ok(skin.area>=150&&skin.windows>=2,`skin ${skin.area.toFixed(0)} m2, ${skin.windows} windows`);
 // lead (w6 p1 score): each end of the skin finishes on a quoined pilaster, not a bare cut against the hotel's own face
 const ends=skin as unknown as {pilasters:number;quoins:number};assert.ok(ends.pilasters===2&&ends.quoins>=10,`${ends.pilasters} end pilasters, ${ends.quoins} quoins`);
 const c=hsl(STEPS_COLOURS.skin);assert.ok(c.h>=35/360&&c.h<=50/360&&c.l>=.65&&c.s<=.4,'pale buff');
 const g=mesh('waverley-steps-wall').geometry,col=g.getAttribute('color');let n=0,j=0;
 for(let i=0;i<col.count;i++){if(same(col,i,STEPS_COLOURS.skin))n++;if(same(col,i,STEPS_COLOURS.skinJoint))j++;}
 assert.ok(n>=40&&j>=n,`${n} ashlar and ${j} joint vertices`);
});

test('wave 6: the escalator handrail is dark grey, not black; downlight pools on the walkway floor at night',()=>{
 // (wave 19: pass 1 re-pinned this to silver, 0.55-0.75; pass 2 restores the original 0.2-0.4 band, deliberately: the w19 steps p1
 // scorer read R-wv1-d2's loops as black rubber over stainless decking, so the silver loops were the materials the wrong way round)
 // (re-pinned wave 21, deliberate: both 8987e54d frontage scorers named the dark loops heavy against R-wv1-d2's slim stainless rails;
 // the rail is a satin stainless, BALUSTRADE, same width of band, 0.55-0.75)
 const c=hsl(STEPS_COLOURS.handrail);assert.ok(c.l>=.55&&c.l<=.75,`handrail l ${c.l.toFixed(2)}`);
 const st=frontage().steps,pools=st.floorPools as {v0:number;v1:number;x:number;z:number;r:number}[];
 assert.ok(pools.length>=8,`${pools.length} floor pools`);
 // (re-pinned, wave 14 pass 2: the head's discs are cut on the slabs' joints, so a cut vertex inside the rim takes the fan's interpolated
 // pool; the rim check now looks only at vertices on the rim, at least 0.97 of its radius out, same 0.2 bound)
 const a=mesh('waverley-steps-wall').geometry.getAttribute('stepsPool'),P=mesh('waverley-steps-wall').geometry.getAttribute('position');
 for(const fp of pools){let centre=0;for(let v=fp.v0;v<fp.v1;v++){const g=stepsPoolGain(a.getX(v),a.getY(v));if(a.getX(v)===2)centre++;else if(Math.hypot(P.getX(v)-fp.x,P.getZ(v)-fp.z)>=fp.r*.97)assert.ok(g<.2,'dark at the rim');}
  assert.ok(centre>=16&&stepsPoolGain(2,.3)>1.5,'bright at the centre');}
});
