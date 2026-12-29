// Wave 7, the Waverley Steps and Princes Mall (F5) against R-wv1-a3, R-wv2-b3 and R-wv1-d2: the mall's walls in bays with openings,
// huts that read as huts, the head fan as glass blades over a stone and steel portal, more tree members, rustication and the arch's return.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {rgb} from '../src/materials.ts';
import {MALL_COLOURS,MALL_EDGE,MALL_FACE} from '../src/waverley-frontage-mall.ts';
import {FAN,STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import extra from '../src/data/waverley-frontage-extra.json' with {type:'json'};

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const frontage=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};
const where=(name:string,hs:readonly number[])=>{const g=mesh(name).geometry,c=g.getAttribute('color'),p=g.getAttribute('position'),out:THREE.Vector3[]=[];
 for(let i=0;i<c.count;i++)if(hs.some(h=>same(c,i,h)))out.push(new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)));return out;};
const inRing=(x:number,z:number,p:readonly Pt[])=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;return yes;};
const segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const steps=extra.waverleySteps.ring.map(p=>[p[0],p[1]] as Pt);
const inside=(v:THREE.Vector3,m:number)=>inRing(v.x,v.z,steps)&&steps.every((p,j)=>segDist([v.x,v.z],p,steps[(j+1)%steps.length])>m);

test('wave 7 mall (R-wv1-a3, the scorer: an unbroken buff plane): bays, piers, string courses, a shadowed coping and openings on every storey',()=>{
 const mall=frontage().mall,face=mall.face as {bays:number;piers:number;windows:number;doors:number;courses:number};
 assert.ok(face.bays>=40&&face.piers>=20&&face.courses>=6,`${face.bays} bays, ${face.piers} piers, ${face.courses} courses`);
 // re-pinned wave 55 (deliberate; owner ruling 2026-12-29 on the arcade over the coping): the south face's top two storeys are plain wall
 // (R-wv1-a3; MALL_FACE.stationBlank), its windows only in the storeys below them; was 40 windows, 3 storeys, the top one included
 assert.ok(face.windows>=24&&face.doors>=3,`${face.windows} windows, ${face.doors} openings at the foot`);
 const win=where('waverley-frontage-structure',[MALL_COLOURS.opening]).filter(v=>v.z>-69&&v.z<-37&&v.x>-84&&v.x<31&&v.y>.5);
 const rows=new Set(win.map(v=>Math.round((mall.roof-v.y)/MALL_FACE.storey)));
 assert.ok(rows.size>=1,`windows in ${rows.size} storeys of the south face`);
 const south=win.filter(v=>segDist([v.x,v.z],[31,-68.6],[-83.4,-37.6])<.5);assert.ok(south.length>=4);
 assert.ok(Math.max(...south.map(v=>v.y))<=mall.roof+MALL_EDGE.coping[0]-MALL_FACE.stationBlank*MALL_FACE.storey,'none in the plain storeys');
 assert.ok(where('waverley-frontage-structure',[MALL_COLOURS.copingShadow]).length>=4*4,'the coping casts its shadow line');
 // two cladding tones alternate bay by bay
 assert.ok(where('waverley-frontage-structure',[MALL_COLOURS.claddingAlt]).length>=4*15);
});

test('wave 7 mall: nothing of the mall\'s face (piers, openings, coping) stands into the steps\' cover beyond the 0.12 m the old coping did',()=>{
 const own=[MALL_COLOURS.pier,MALL_COLOURS.opening,MALL_COLOURS.openingHead,MALL_COLOURS.course,MALL_COLOURS.copingShadow,MALL_COLOURS.coping];
 const bad=where('waverley-frontage-structure',own).filter(v=>inside(v,.13));
 assert.equal(bad.length,0,`${bad.length} mall vertices inside the steps' cover, e.g. ${bad[0]?.toArray().map(x=>x.toFixed(2))}`);
});

// re-pinned wave 12 (F4, both frontage scorers on 90b121cd: from the Mound the huts read as buses parked on the mall's roof, x 182-277,
// y 357-382; they were R-wv1-a3's 2015 summer installation, and R-wv2-b and R-wv2-b2 show none): the huts are no longer drawn, so this
// test, which pinned their gaps, white roofs and doors, now pins their absence (waverley-frontage-w12.test.ts checks the colours too)
test('wave 7 huts, superseded wave 12: no huts on the terrace, no hut trim, only the marquee',()=>{
 const pav=frontage().mall.pavilions as {x:number;z:number}[];
 assert.equal(pav.length,1,'the marquee only');
 assert.equal(where('waverley-frontage-structure',[MALL_COLOURS.hutTrim]).length,0,'no white hut trim');
});

test('wave 7 head canopy (R-wv2-b3, the scorer: still a barrel pavilion): pale aqua glass blades with green front edges, a stone portal and a dark sign band',()=>{
 const fan=frontage().steps.fan as {ribs:number};
 const blades=where('waverley-frontage-structure',STEPS_COLOURS.fanGlass),edges=where('waverley-frontage-structure',[STEPS_COLOURS.fanEdge]);
 assert.ok(blades.length>=FAN.ribs*2*4,`${blades.length} blade vertices for ${fan.ribs} ribs`);
 assert.ok(edges.length>=FAN.ribs*4,`${edges.length} edge vertices`);
 // both tones, so the blades read one by one
 for(const h of STEPS_COLOURS.fanGlass)assert.ok(where('waverley-frontage-structure',[h]).length>=FAN.ribs/2*4);
 // the blades stay inside the mapped cover
 for(const v of blades)assert.ok(inRing(v.x,v.z,steps)||steps.some((p,j)=>segDist([v.x,v.z],p,steps[(j+1)%steps.length])<.05),'a blade outside the cover');
 // the portal: grey stone round the doorway on the wall, stone-cased piers under the fascia, no pink left
 assert.ok(where('waverley-steps-wall',STEPS_COLOURS.portalTones).length>=4,'stone round the doorway');
 // re-pinned wave 13 (deliberate; F5 item 3, both frontage scorers on 30f13284: from wv-balmoral-east-end the piers read as a portal
 // frame, where R-wv2-b3 has no portal): no piers under the fascia now; was at least 2 x 24 pier vertices
 assert.equal(where('waverley-frontage-structure',[STEPS_COLOURS.portalStone]).length,0,'no portal piers');
 // pass 2 (the coordinator, R-wv1-d2): over the doorway a large pale light-box in a pink frame and band, not pass 1's dark band
 assert.ok(where('waverley-steps-wall',[STEPS_COLOURS.lightBox]).length>=4,'a light-box over the door');
 assert.ok(where('waverley-steps-wall',[STEPS_COLOURS.trim]).length>=4*5,'its pink frame and band');
 // pass 2 (the scorer: a white truss arch hid the fan): the bays behind the fan are framed in dark steel, and the fan rises to its front
 assert.ok(where('waverley-frontage-structure',[STEPS_COLOURS.headSteel]).length>=4*20,'dark steel behind the fan');
 // re-pinned wave 13 (deliberate; F5 item 3, R-wv2-b3: the blades fan up from a wavy fascia hung over the entrance): the front edge
 // hangs FAN.front m over the head landing, under the bay's eave, so the blades rise back from it (was FAN.lift >= 2 m over the eave)
 const st=frontage().steps;assert.ok(Math.max(...(st.fan.front as number[]))<st.canopy[1].y,'the fan rises from its front edge to the bay\'s back');
});

test('wave 7 pass 2 (R-wv1-d2): the far end of the cover closes in a green-tinted glazed screen',()=>{
 const st=frontage().steps,f=st.frame,v=where('waverley-frontage-structure',STEPS_COLOURS.endScreen);
 assert.ok(v.length>=8,'the screen\'s panes');
 const foot=f.at(f.length,.5);for(const p of v)assert.ok(Math.hypot(p.x-foot[0],p.z-foot[1])<f.width(f.length)/2+.3,'at the foot');
 for(const h of STEPS_COLOURS.endScreen){const c=new THREE.Color(h),o={h:0,s:0,l:0};c.getHSL(o,THREE.SRGBColorSpace);assert.ok(o.h>120/360&&o.h<180/360,'green-tinted');}
});

test('wave 7 steps (R-wv1-d2): four twigs on every tree, rusticated skin with staggered joints, a low shopfront on the first landing, a return at the arch',()=>{
 const st=frontage().steps;
 // re-pinned wave 13 (deliberate; F5 item 2, both frontage scorers on 30f13284: many thin upward-fanning branches, R-wv1-d2 has fewer,
 // heavier forks): no twigs, four heavy arms (was four twigs a tree)
 for(const t of st.trees as {twigs:number;arms:number}[]){assert.equal(t.twigs,0,'no twigs');assert.equal(t.arms,4,'four arms');}
 assert.ok(where('waverley-steps-wall',[STEPS_COLOURS.skinArris]).length>=4*40,'a lit arris on the courses');
 // upright joints: skin-joint quads taller than wide
 const g=mesh('waverley-steps-wall').geometry,c=g.getAttribute('color'),p=g.getAttribute('position');let upright=0;
 for(let i=0;i+3<c.count;i+=4)if(same(c,i,STEPS_COLOURS.skinJoint)&&same(c,i+2,STEPS_COLOURS.skinJoint)){const h=Math.abs(p.getY(i+2)-p.getY(i)),w=Math.hypot(p.getX(i+2)-p.getX(i),p.getZ(i+2)-p.getZ(i));if(h>.4&&w<.1)upright++;}
 assert.ok(upright>=100,`${upright} vertical joints`);
 assert.ok(st.lining.low>=1&&st.lining.signs===st.lining.shopfronts,'a low shopfront on the first landing, under a sign band');
 assert.equal(st.skin.returns,1,'the skin turns onto the hotel\'s street face');
 assert.equal(st.skin.windows>=2,true);
});

test('wave 7 pass 3 (the scorer: every mall opening unlit at night; pale streaks by day): about a third of the windows are lit rooms that glow whole, and the decals stand clear of the face',()=>{
 const mall=frontage().mall,face=mall.face as {windows:number;lit:number},ranges=mall.litRanges as [number,number][];
 assert.ok(face.lit>=(face.windows+face.lit)/5&&face.lit<=(face.windows+face.lit)/2,`${face.lit} lit of ${face.windows+face.lit}`);
 const g=mesh('waverley-steps-wall').geometry,pool=g.getAttribute('stepsPool'),col=g.getAttribute('color');
 for(const [a,b] of ranges)for(let v=a;v<b;v++){assert.equal(pool.getX(v),2);assert.equal(pool.getY(v),0);assert.ok(same(col,v,MALL_COLOURS.litRoom));}
 // at the Mound view's ~310 m the depth buffer resolves about 5 cm: every window stands at least 7 cm off the cladding's plane
 const s=frontage().mall,dark=where('waverley-frontage-structure',[MALL_COLOURS.opening]).filter(v=>v.z>-69&&v.z<-37&&v.x>-84&&v.x<31&&v.y>.5&&v.y<s.roof-1);
 const a:Pt=[31,-68.6],b:Pt=[-83.4,-37.6],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
 for(const v of dark){const d=Math.abs((b[0]-a[0])*(v.z-a[1])-(b[1]-a[1])*(v.x-a[0]))/L;assert.ok(d>=.07,`a window ${d.toFixed(3)} m off the face`);}
});
