// Waverley wave 47, the footbridge (S6; both 8095ac11 station baselines, wv-footbridge-p11): the deck globes hang on brackets that read
// from the platform, and the stair spur's end frame takes an arched head and moulded post caps in place of a box.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {rgb} from '../src/materials.ts';
import {waverleyFootbridges,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS,WAVERLEY_FOOTBRIDGE_PAINT,WAVERLEY_W37_END} from '../src/waverley-footbridges.ts';
import {WAVERLEY_W47_CAP,WAVERLEY_W47_HANGER} from '../src/waverley-footbridge-w47.ts';
import {WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';

const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
const built=waverleyFootbridges({data:unpackWaverleyScene(dataFile as never),ground:flat} as never),F=WAVERLEY_FOOTBRIDGE;
const top=F.soffit+F.girder,gutter=WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth;
const {paint}=built,vert=(i:number)=>[paint.positions[3*i]!,paint.positions[3*i+1]!,paint.positions[3*i+2]!] as const;

// Pass 2 (the w47 p1 score: the hanger read as a post poking over the chord): the arm reaches sideways along the chord, and nothing
// of it stands over the chord's top.
test('W47 S6 gap 1: every deck globe hangs from a cranked bracket reaching along the chord, under the chord\'s top, with nothing under the globe',()=>{
 const dark=rgb(WAVERLEY_FOOTBRIDGE_PAINT.lamp),H=WAVERLEY_W47_HANGER,isDark=(i:number)=>[0,1,2].every(k=>Math.abs(paint.colors[3*i+k]!-dark[k]!)<1e-4);
 const lamps=built.plan.deckLamps;assert.ok(lamps.length>=70,`${lamps.length} deck lamps`);
 for(const [x,y,z]of lamps){const globeTop=y+F.globe;let lo=Infinity,hi=-Infinity,arm=0,under=0,highest=-Infinity;
  for(let i=0;i<paint.count;i++){if(!isDark(i))continue;const [px,py,pz]=vert(i),r=Math.hypot(px-x,pz-z);if(r>.5)continue;
   highest=Math.max(highest,py);
   if(r<.04){lo=Math.min(lo,py);hi=Math.max(hi,py);}
   // the arm's foot on the top chord's outer face, `reach` along the girder from the globe
   if(r>H.reach-.05&&r<H.reach+.25&&Math.abs(py-(top-H.foot))<H.bar)arm++;
   if(r<.15&&py<y)under++;}
  const at=`lamp at ${x.toFixed(1)},${z.toFixed(1)}`;
  assert.ok(lo<=globeTop+.04&&hi>=top-H.knee-1e-6,`${at}: a rod from ${lo.toFixed(2)} to ${hi.toFixed(2)} m, globe top ${globeTop.toFixed(2)}, chord top ${top}`);
  assert.ok(arm>=4,`${at}: ${arm} arm vertices on the chord's face`);
  assert.ok(highest<gutter&&highest<top-.1,`${at}: the hanger reaches ${highest.toFixed(3)} m, under the chord's top ${top} (and the gutter girders' ${gutter})`);
  assert.equal(under,0,`${at}: nothing dark under the globe (the hidden wave-7 cup)`);}
});

// Pass 2 (the w47 p1 score: one quarter curve off the post's head read as a knee brace): a segmental arch from vertical to vertical,
// its crown clear of the chord, mirror-image halves.
test('W47 S6 gap 2: the stair spur (way/380552929) ends on moulded post caps and an arched head, not a box with an X',()=>{
 const E=WAVERLEY_W37_END,spur=WAVERLEY_FOOTBRIDGE_DECKS.find(d=>d.id==='way/380552929')!,[q,e]=spur.path as [[number,number],[number,number]];
 const l=Math.hypot(e[0]-q[0],e[1]-q[1]),d=[(e[0]-q[0])/l,(e[1]-q[1])/l] as const,nl=[d[1],-d[0]] as const,start=F.main/2-.05;
 // the caps: something projecting a cornice's width past the post's own (0.12 m half-size), its top under the gutter girders
 for(const sgn of [1,-1]){const c=[e[0]+nl[0]*sgn*F.spur/2-d[0]*E.back,e[1]+nl[1]*sgn*F.spur/2-d[1]*E.back];let wide=0,hi=-Infinity;
  for(let i=0;i<paint.count;i++){const [x,y,z]=vert(i),dx=x-c[0]!,dz=z-c[1]!,a=Math.abs(dx*d[0]+dz*d[1]),b=Math.abs(dx*nl[0]+dz*nl[1]);
   if(a>.3||b>.3||y<top-.3)continue;hi=Math.max(hi,y);if(y>top+E.above&&Math.min(a,b)>.18)wide++;}
  assert.ok(wide>=4&&WAVERLEY_W47_CAP.slab.half>E.across/2+.06,`post ${sgn}: ${wide} cornice corners past the post`);
  assert.ok(hi<gutter,`post ${sgn}: the cap's top ${hi.toFixed(3)} m under the gutter girders`);}
 // the stub panel: its middle is open (no X crossing), and its top corners are filled by spandrels with curved soffits
 let middle=0,soffits=0,crown=-Infinity;const halves=[0,0];
 for(let i=0;i<paint.count;i++){const [x,y,z]=vert(i),dx=x-q[0],dz=z-q[1],along=dx*d[0]+dz*d[1],across=Math.abs(-dx*d[1]+dz*d[0]);
  if(along<start-.05||along>l+.05||Math.abs(across-F.spur/2)>.08)continue;
  const ny=paint.normals[3*i+1]!,na=paint.normals[3*i]!*d[0]+paint.normals[3*i+2]!*d[1];
  if(Math.abs(along-(start+l)/2)<.15&&Math.abs(y-(F.soffit+F.girder/2))<.15)middle++;
  if(y>F.soffit+F.girder/2&&y<top-F.chord-.01&&Math.abs(ny)>.2&&Math.abs(na)>.2){soffits++;halves[along<(start+l)/2?0:1]!++;}
  if(ny<-.9&&y<top-F.chord-.01)crown=Math.max(crown,y);}
 assert.equal(middle,0,`${middle} vertices in the middle of the stub panel`);
 assert.ok(soffits>=2*2*4*4&&halves[0]===halves[1],`${soffits} curved soffit vertices (two girders, two halves: ${halves.join(' / ')})`);
 // the crown a band clear under the chord, so the arch's hump shows
 assert.ok(crown<top-F.chord-.1&&crown>F.soffit+F.girder/2,`crown at ${crown.toFixed(2)} m`);
});
