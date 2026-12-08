// Wave 10, the Waverley Steps and Princes Mall (frontage baseline 9ae434f3, F5 and F6): the escalators either side of a middle stair
// (R-wv1-d2), the steps' west wall grey-buff (R-wv1-d2), the mall's face grey with arched glazing (R-wv2-b2), a lit lobby behind the
// mall doors (R-wv2-b3), and the fascia graded at night.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {MALL_COLOURS,MALL_FACE} from '../src/waverley-frontage-mall.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {STEPS_POOL_DIM,stepsPoolGain} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const frontage=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 10 (F5 item 2, R-wv1-d2): across each flight a stair, an escalator, a middle stair, an escalator and a stair; each unit\'s steps clear of anything over them',()=>{
 // re-pinned wave 45 (deliberate, F5 night, both frontage scorers on 6e336ca8: blue-lit escalator treads; the units' steps, comb plates and body moved to the steps wall's mesh, lit by the lamps, not the structure's navy): this reads that mesh, was the structure's; same tolerances
 const st=frontage().steps,f=st.frame,g=mesh('waverley-steps-wall').geometry,P=g.getAttribute('position'),C=g.getAttribute('color');
 const tOf=(s:number,x:number,z:number)=>{const a=f.at(s,0),b=f.at(s,1);return ((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2);};
 for(const fl of st.flights as {s0:number;s1:number;y0:number;y1:number}[]){const sm=(fl.s0+fl.s1)/2,steps:number[]=[];
  for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.escStep)){const p=f.at(sm,.5);if(Math.abs(P.getX(i)-p[0])+Math.abs(P.getZ(i)-p[1])<4){const c=f.at(sm,tOf(sm,P.getX(i),P.getZ(i)));
   if(Math.hypot(c[0]-P.getX(i),c[1]-P.getZ(i))<1)steps.push(tOf(sm,P.getX(i),P.getZ(i)));}}
  // re-pinned wave 13 pass 2 (deliberate; the w13 steps scorer, R-wv1-d2: two units side by side, a wide stair east of them; the old
  // layout read as a stair dressed in escalator balustrades): steps in both units (t 0.19-0.35 and 0.37-0.53), none on the wide stair
  // (t over 0.55) or the narrow one (under 0.17) (was: either side of a middle stair, none in 0.42-0.58)
  assert.ok(steps.some(t=>t>.19&&t<.35)&&steps.some(t=>t>.37&&t<.53),`flight at s ${fl.s0.toFixed(1)}: escalator steps at t ${Math.min(...steps).toFixed(2)}-${Math.max(...steps).toFixed(2)}`);
  assert.ok(!steps.some(t=>t>.56||t<.17),'no escalator step on a stair');}
});

test('wave 10 (F6 item 2, R-wv1-d2): the hotel\'s face down the steps grey-buff, not cream',()=>{
 const [r,,b]=[(STEPS_COLOURS.skin>>16)&255,(STEPS_COLOURS.skin>>8)&255,STEPS_COLOURS.skin&255];
 assert.ok(r-b<=30,`skin red over blue ${r-b} (the photo's wall about 11; main's cream 49)`);
 assert.ok(r<=200,`skin red ${r}`);
});

test('wave 10 (F5 item 3, F6 item 3, R-wv2-b2): the mall\'s face grey, each window under an arched head and a pale band',()=>{
 const grey=(h:number)=>{const r=(h>>16)&255,b=h&255;return Math.abs(r-b)<=12;};
 for(const h of [MALL_COLOURS.cladding,MALL_COLOURS.claddingAlt,MALL_COLOURS.pier,MALL_COLOURS.litRoom])assert.ok(grey(h),`${h.toString(16)} reads grey`);
 const face=frontage().mall.face as {windows:number};
 const g=mesh('waverley-frontage-structure').geometry,C=g.getAttribute('color');let arch=0;
 for(let i=0;i<C.count;i++)if(same(C,i,MALL_COLOURS.archPane))arch++;
 assert.ok(arch>=(MALL_FACE.archSegs+1)*(face.windows-frontage().mall.face.lit),`${arch} arch-pane vertices for ${face.windows} windows`);
});

test('wave 10 (defect, R-wv2-b3): the mall doors show a lit lobby, not a black void, and it glows at night',()=>{
 const g=mesh('waverley-steps-wall').geometry,C=g.getAttribute('color'),sp=g.getAttribute('stepsPool');
 let door=0;const lobby=STEPS_COLOURS.lobby.map(()=>0);
 for(let i=0;i<C.count;i++){if(same(C,i,STEPS_COLOURS.door))door++;STEPS_COLOURS.lobby.forEach((h,k)=>{if(same(C,i,h)){lobby[k]++;assert.equal(sp.getX(i)%STEPS_POOL_DIM.flag,2);}});}
 // (re-pinned wave 14, deliberate: the mat and floor bands carry the dim flag, a whole number of pool periods over 2; was exactly 2)
 assert.equal(door,0,'no black door glass left');
 assert.ok(lobby.every(n=>n>=12),`lobby bands ${lobby}`);
});

test('wave 10 (night, the fascia flat and bright): the light-box graded, brightest at the top middle, at least twice its corners',()=>{
 const g=mesh('waverley-steps-wall').geometry,C=g.getAttribute('color'),sp=g.getAttribute('stepsPool');const gains:number[]=[];
 for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.lightBox))gains.push(stepsPoolGain(sp.getX(i),sp.getY(i)));
 assert.ok(gains.length>=16,`${gains.length} light-box vertices`);
 assert.ok(Math.max(...gains)>=2*Math.min(...gains),`gain ${Math.min(...gains).toFixed(2)}-${Math.max(...gains).toFixed(2)}`);
 assert.ok(Math.max(...gains)<=.8,'never brighter than before (0.75)');
 // pass 2: the pink frame and band graded too, dimmer at the band's foot; the lobby a dimmer glow than the panel
 const trim:number[]=[];for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.trim))trim.push(stepsPoolGain(sp.getX(i),sp.getY(i)));
 assert.ok(Math.max(...trim)>=1.5*Math.min(...trim)&&Math.max(...trim)<Math.max(...gains),`pink ${Math.min(...trim).toFixed(2)}-${Math.max(...trim).toFixed(2)}`);
 for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.lobby[2]))assert.ok(stepsPoolGain(sp.getX(i),sp.getY(i))<.6,'the lobby dimmer than the panel');
 // pass 3 (scorer: the lobby one flat warm tone at night): its glow falls off from the ceiling's strip down to the mat
 const lob:number[]=[];for(let i=0;i<C.count;i++)if(STEPS_COLOURS.lobby.some(h=>same(C,i,h)))lob.push(stepsPoolGain(sp.getX(i),sp.getY(i)));
 assert.ok(Math.max(...lob)>=1.6*Math.min(...lob),`lobby gain ${Math.min(...lob).toFixed(2)}-${Math.max(...lob).toFixed(2)}`);
});

test('wave 10 (F5 item 1, R-wv2-b3): the head fan\'s blades teal glass, its fascia pale stone, the blades hung from a curved spine',()=>{
 for(const h of STEPS_COLOURS.fanGlass){const r=(h>>16)&255,g=(h>>8)&255,b=h&255;assert.ok(g-r>=40&&Math.abs(g-b)<=12&&g<=190,`${h.toString(16)} reads teal`);}
 const ff=STEPS_COLOURS.fanFascia;assert.ok((ff>>16&255)>=190,'a pale stone fascia, not steel grey');
 const fan=frontage().steps.fan as {spine:number;front:number[]},st=frontage().steps;
 assert.equal(fan.spine,6,'six pieces of spine');
 // the spine rises over the blades: a fin-steel vertex at least 1 m over the fan's mean front height, inside the cover
 const g=mesh('waverley-frontage-structure').geometry,C=g.getAttribute('color'),P=g.getAttribute('position'),top=Math.max(...fan.front);let over=0;
 const head=st.frame.at(0,.5);for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.fin)&&P.getY(i)>top+.6&&Math.hypot(P.getX(i)-head[0],P.getZ(i)-head[1])<8)over++;
 assert.ok(over>=16,`${over} spine vertices over the fan`);
});

test('wave 10 pass 2 (scorer: a buff plane cut through the steps in wv-waverley-steps): no ground stands above any escalator step',()=>{
 // re-pinned wave 45 (deliberate, F5 night, both frontage scorers on 6e336ca8: blue-lit escalator treads; the units' steps, comb plates and body moved to the steps wall's mesh, lit by the lamps, not the structure's navy): this reads that mesh, was the structure's; same tolerances
 const g=mesh('waverley-steps-wall').geometry,C=g.getAttribute('color'),P=g.getAttribute('position');
 const ground=scene().group.getObjectByName('waverley-ground') as THREE.Mesh;scene().group.updateMatrixWorld(true);
 const ray=new THREE.Raycaster();let checked=0;const bad:string[]=[];
 for(let i=0;i<C.count;i+=3)if(same(C,i,STEPS_COLOURS.escStep)){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);checked++;
  ray.set(new THREE.Vector3(x,y+3,z),new THREE.Vector3(0,-1,0));ray.far=3-.005;
  const h=ray.intersectObject(ground)[0];if(h)bad.push(`${(h.point.y-y).toFixed(2)} m at ${x.toFixed(1)},${z.toFixed(1)}`);}
 assert.ok(checked>100,`${checked} escalator-step vertices`);
 assert.equal(bad.length,0,`ground over ${bad.length} escalator steps, e.g. ${bad.slice(0,3).join('; ')}`);
});
