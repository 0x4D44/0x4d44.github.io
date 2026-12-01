// Wave 14, the Waverley Steps and the head canopy (F5, frontage baseline 7f37b527, both scorers): heavier trees with four arms apart and
// a near tree at the head landing's hotel side, glass newels looped by their rails on low plinths, a lighter slabbed head landing with
// yellow bands at the heads, no stray joint or sawtooth at the head, separate fan blades over a clad base, and at night lit trees,
// glowing fittings and walls graded from them, not a flat fill.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {FITTING_HEAD_NIGHT,ESC_BALUSTRADES,ESC_HEAD,FAN,FITTING_NIGHT,NEAR_TREE,NEWEL_PLINTH,SCREEN_NIGHT,STEPS_COLOURS,STEPS_CUTTING,STEPS_ROOF,TACTILE,WAVERLEY_STEPS,escLine} from '../src/waverley-frontage-steps.ts';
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
const camera=(name:keyof typeof cams)=>{const c=cams[name] as {pos:number[];target:number[];fov:number},k=new THREE.PerspectiveCamera(c.fov,1280/800,.1,5000);
 k.position.set(c.pos[0]!,c.pos[1]!,c.pos[2]!);k.lookAt(c.target[0]!,c.target[1]!,c.target[2]!);k.updateMatrixWorld();return k;};
const px=(k:THREE.Camera,x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(k);return [(v.x+1)*640,(1-v.y)*400];};

test('wave 14 F5 item 1 (R-wv1-d2): thick trunks, four arms apart (two splays), and a near tree at the head landing\'s hotel side, off the eye\'s line down the units',()=>{
 const st=steps(),f=st.frame;
 // (re-pinned, wave 19: both frontage scorers on 7a84404b named the 0.32 m trunks thick tubes against R-wv1-d2's slender ones; the
 // floors 0.24 m and 0.17 m, were 0.3 and 0.25, still over wave 13's thin 0.22 m forks)
 assert.ok(WAVERLEY_STEPS.tree>=.24&&STEPS_ROOF.arm*WAVERLEY_STEPS.tree>=.17,'heavy trunks and arms');
 assert.ok(STEPS_ROOF.splay[0]-STEPS_ROOF.splay[1]>=.15,'the pair behind splays wider than the pair ahead');
 const nt=st.nearTree as {x:number;z:number;y0:number;arms:number;armTops:{s:number;y:number}[];ties:number[];t:number};
 assert.ok(nt,'a near tree');assert.equal(nt.y0,st.treads[0].y,'on the head landing');assert.equal(nt.arms,4);
 assert.ok(NEAR_TREE.t-.42/f.width(NEAR_TREE.s)>WAVERLEY_STEPS.escalator.at(-1)![1]&&NEAR_TREE.s+.42<st.treads[0].s1-TACTILE.back-TACTILE.depth+.2,'by the hotel\'s side, clear of the units, before the stair\'s band');
 for(const a of nt.armTops)assert.ok(nt.ties.some(s=>Math.abs(s-a.s)<1e-6),'each arm meets a tie');
 // from the frozen head eye the trunk stands left of the units (x < 400), its foot in the frame
 const [x,y]=px(camera('wv-waverley-steps'),nt.x,nt.y0,nt.z);assert.ok(x>40&&x<400&&y<800,`the near trunk's foot at ${x.toFixed(0)}, ${y.toFixed(0)}`);
 void f;
});

test('wave 14 F5 item 1 night: the trees\' steel in the wall\'s mesh, lit by the lamps, brighter at the arms than at the foot',()=>{
 const st=steps(),W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),sp=W.getAttribute('stepsPool');
 const all=[...(st.trees as {x:number;z:number}[]),st.nearTree];let n=0,hi=0,lo=Infinity;
 for(let i=0;i<C.count;i++){if(!same(C,i,STEPS_COLOURS.tree))continue;if(!all.some(t=>Math.hypot(P.getX(i)-t.x,P.getZ(i)-t.z)<4))continue;n++;
  const g=stepsPoolGain(sp.getX(i),sp.getY(i));hi=Math.max(hi,g);lo=Math.min(lo,g);}
 assert.ok(n>=40*all.length,`${n} tree vertices in the wall's mesh`);
 // (re-pinned, pass 2: the floor at least 0.025, was 0.1; the w14 steps p1 scorer asked the far trees to fall off and each trunk to shade
 // across, so the faces along the strip and the farthest tree's foot keep only part of the pools' floor, TREE_NIGHT.fill)
 assert.ok(hi>=.22&&hi<=.35&&lo>=.025&&lo<hi*.6,`tree gain ${lo.toFixed(2)}-${hi.toFixed(2)}`);
 const S=mesh('waverley-frontage-structure').geometry.getAttribute('color');let left=0;for(let i=0;i<S.count;i++)if(same(S,i,STEPS_COLOURS.tree))left++;
 assert.equal(left,0,'no tree steel left in the structure');
});

test('wave 14 F5 item 2 (R-wv1-d2): each newel glass on a low plinth, its black rail looping to its foot; no steel above the plinth at the newel',()=>{
 // (re-pinned wave 21, deliberate: the rail moved to the wall's mesh, lit with the decking at night, so the loop is looked for there;
 // the newel steel stays in the structure, so both meshes are searched, same bounds)
 const st=steps(),f=st.frame,MS=['waverley-frontage-structure','waverley-steps-wall'].map(n=>mesh(n).geometry);
 const G=mesh('waverley-steps-canopy').geometry.getAttribute('position');
 for(const fl of st.flights as {s0:number;y0:number}[])for(const t of ESC_BALUSTRADES){const c=f.at(fl.s0-ESC_HEAD-.45,t);let steelHigh=0,glass=0,railLow=0;
  for(const S of MS){const P=S.getAttribute('position'),C=S.getAttribute('color');for(let i=0;i<P.count;i++){const d=Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1]),h=P.getY(i)-fl.y0;if(d>.3)continue;
   if(same(C,i,STEPS_COLOURS.newel)&&h>NEWEL_PLINTH+.01&&h<.95)steelHigh++;if(same(C,i,STEPS_COLOURS.handrail)&&h<1-2*.18+.05)railLow++;}}
  for(let i=0;i<G.count;i++)if(Math.hypot(G.getX(i)-c[0],G.getZ(i)-c[1])<.3&&G.getY(i)-fl.y0>NEWEL_PLINTH-.01)glass++;
  assert.equal(steelHigh,0,`no steel newel or pedestal over the plinth at s ${fl.s0.toFixed(1)}, t ${t.toFixed(2)}`);
  assert.ok(glass>=8,'a glass newel');assert.ok(railLow>=8,'the rail loops down round it');}
});

test('wave 14 F5 item 3 (R-wv1-d2): the head landing lighter, in four slab tones, with yellow bands across the stairs\' and the units\' heads in the head eye\'s view',()=>{
 assert.ok(hsl(STEPS_COLOURS.paving).l>=.33,'lighter paving');
 const st=steps(),W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color'),head=st.treads[0];
 const tones=new Set<number>();for(let i=0;i<C.count;i++)if(Math.abs(P.getY(i)-head.y)<.06)for(const h of STEPS_COLOURS.slabs)if(same(C,i,h))tones.add(h);
 assert.equal(tones.size,STEPS_COLOURS.slabs.length,'every slab tone on the head');
 const c=hsl(STEPS_COLOURS.tactile);assert.ok(c.h>=40/360&&c.h<=60/360&&c.l>=.45,'a pale yellow band');
 const k=camera('wv-waverley-steps'),zones=st.tactile as {s0:number;s1:number;t0:number;t1:number}[],f=st.frame;
 for(const [a,b] of [...WAVERLEY_STEPS.stairs,[WAVERLEY_STEPS.escalator[0][0],WAVERLEY_STEPS.escalator.at(-1)![1]]] as [number,number][]){
  const w=zones.filter(z=>z.t0>=a-1e-9&&z.t1<=b+1e-9).reduce((q,z)=>q+z.t1-z.t0,0);assert.ok(Math.abs(w-(b-a))<1e-6,`a band across t ${a}-${b}`);}
 assert.ok(zones.every(z=>Math.abs(z.s1-z.s0-TACTILE.depth)<1e-6),'0.8 m deep');
 let seen=0;for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.tactile)){const [x,y]=px(k,P.getX(i),P.getY(i),P.getZ(i));if(x>=0&&x<=1280&&y>=430&&y<=800)seen++;}
 assert.ok(seen>=40,`${seen} band vertices in the head eye's frame`);
 // at night the bands take the head floor's light and the pools' under them (never darker than the floor)
 const sp=W.getAttribute('stepsPool');for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.tactile))assert.ok(sp.getX(i)===2&&stepsPoolGain(2,sp.getY(i))>=.19,'band lit');
 void f;
});

test('wave 14 F5 item 4: the escalators\' decking follows the unit\'s line with no box ends at its bends; the head cheek face has no lone course joint',()=>{
 // (re-pinned, wave 19 pass 2: the decking moved to the wall's mesh, so at night it reads warm under the lamps, not navy (the w19
 // steps p1 scorer); this reads that mesh, was the structure's; same 0.02-0.16 m band and count)
 const st=steps(),f=st.frame,fl=(st.flights as {s0:number;s1:number;y0:number;y1:number}[])[0],S=mesh('waverley-steps-wall').geometry,P=S.getAttribute('position'),C=S.getAttribute('color');
 // every newel-steel vertex along the first unit's left balustrade, past its head, lies 0.02-0.16 m over the unit's line
 const t=ESC_BALUSTRADES[0]!,sE=fl.s0-ESC_HEAD;let n=0;
 for(let s=sE+.2;s<fl.s0+2;s+=.05){const c=f.at(s,t);for(let i=0;i<P.count;i++)if(same(C,i,STEPS_COLOURS.newel)&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.06){const h=P.getY(i)-escLine(fl,s);n++;
  assert.ok(h>=-.01&&h<=.2,`decking ${h.toFixed(2)} m over the line at s ${s.toFixed(2)}`);}}
 assert.ok(n>=8);
 const W=mesh('waverley-steps-wall').geometry,WP=W.getAttribute('position'),WC=W.getAttribute('color'),head=st.treads[0],a=f.at(STEPS_CUTTING.cut,1),b=f.at(head.s1,1);
 for(let i=0;i<WC.count;i++)if(same(WC,i,STEPS_COLOURS.skinJoint)&&WP.getY(i)<head.y+1.1){const x=WP.getX(i),z=WP.getZ(i),u=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2);
  assert.ok(!(u>-.01&&u<1.01&&Math.abs((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1])<.3),'a joint on the head cheek\'s face');}
});

test('wave 14 F5 item 5 (R-wv2-b3): the fan\'s blades apart, the head\'s east cheek clad, and at night its screen glass dim',()=>{
 assert.ok(FAN.slot>=.18,'gaps between the blades');
 const [p,d]=STEPS_COLOURS.fanGlass.map(h=>hsl(h).l);assert.ok(Math.abs(p!-d!)>=.08,'two tones apart');
 const st=steps(),f=st.frame,head=st.treads[0],S=mesh('waverley-frontage-structure').geometry,P=S.getAttribute('position'),C=S.getAttribute('color');
 let steel=0,granite=0;for(let i=0;i<P.count;i++){const c=f.at(2,1);if(Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])>4)continue;if(same(C,i,STEPS_COLOURS.cladSteel))steel++;if(same(C,i,STEPS_COLOURS.cladGranite))granite++;}
 assert.ok(steel>=4&&granite>=4,`the cheek clad: ${steel} steel, ${granite} granite vertices`);void head;
 const W=mesh('waverley-steps-wall').geometry,WC=W.getAttribute('color'),sp=W.getAttribute('stepsPool');let dim=0;
 for(let i=0;i<WC.count;i++)if([STEPS_COLOURS.screen[0],STEPS_COLOURS.screen[1],STEPS_COLOURS.mullion].some(h=>same(WC,i,h))){dim++;assert.ok(stepsPoolGain(sp.getX(i),sp.getY(i))<=.15,'the head screen dim at night');}
 assert.ok(dim>=40);assert.ok(stepsPoolGain(2,SCREEN_NIGHT)<=.15);
});

test('wave 14 F5 night: the fittings glow without clipping on both walls, the hotel\'s face falls off down the wall, and the scene\'s fill on the wall is cut at night only',async()=>{
 const st=steps(),W=mesh('waverley-steps-wall'),G=W.geometry,C=G.getAttribute('color'),sp=G.getAttribute('stepsPool'),P=G.getAttribute('position');
 // re-pinned wave 15 (deliberate, F5 item 6, the w14 steps p3 scorer: the head's two fittings a near-white glint from
 // wv-balmoral-east-end): those at FITTING_HEAD_NIGHT's depth (waverley-steps-wave15.test.ts pins them), every other 0.8-1.1 as before
 let fit=0;for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.lamp)){fit++;const g=stepsPoolGain(sp.getX(i),sp.getY(i));if(Math.abs(sp.getY(i)-FITTING_HEAD_NIGHT.depth)<1e-6)continue;assert.ok(g>=.8&&g<=1.1,`fitting gain ${g.toFixed(2)}`);}
 assert.ok(fit>=2*8*(st.lamps as number[]).length,'a fitting each side for every lamp');assert.ok(stepsPoolGain(2,FITTING_NIGHT)*rgb(STEPS_COLOURS.lamp)[0]<1,'no clipping');
 // the hotel's face near the head: peaks under a lamp at the top, at least 2.5 times its foot
 let top=0,foot=Infinity;const c=(st.frame as {at:(s:number,t:number)=>[number,number]}).at(10,1);
 for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.skin)&&Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.6){const g=stepsPoolGain(sp.getX(i),sp.getY(i));if(P.getY(i)>st.treads[0].y+3)top=Math.max(top,g);if(P.getY(i)<st.treads[0].y+1.5)foot=Math.min(foot,g);}
 assert.ok(top>=2.5*foot&&top<=1.1,`the face ${foot.toFixed(2)} at its foot, ${top.toFixed(2)} under the lamp`);
 // the lobby's mat and floor on the dimmer floor, under half its walls' (at most 0.26, wave 13); the inner doorway's head reaches 0.10
 let low=0;for(let i=0;i<C.count;i++)if([STEPS_COLOURS.lobby[0],STEPS_COLOURS.lobby[1],STEPS_COLOURS.lobbyInner].some(h=>same(C,i,h))){low++;assert.ok(stepsPoolGain(sp.getX(i),sp.getY(i))<.12,'a dim lobby floor');}
 assert.ok(low>=12);
 const {createWaverleyGlow}=await import('../src/waverley-night.ts'),glow=createWaverleyGlow(scene().group);
 const compile=()=>{const src={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};(W.material as THREE.Material).onBeforeCompile(src as never,undefined as never);return src.fragmentShader;};
 try{glow.setLevel(0);const day=compile();glow.setLevel(1);const night=compile();
  assert.ok(night.includes('steps-wall-fill-begin')&&!day.includes('steps-wall-fill'),'the fill cut in the night program only');}
 finally{glow.setLevel(0);glow.dispose();}
});

test('wave 14 pass 2 (the w14 steps p1 scorer): newel glass tinted with a bright edge, the trees falling off by night, the head\'s pool discs one tone a slab, the trunks\' tops rounded',async()=>{
 const {STEPS_TREE_FILL,stepsTreeFill}=await import('../src/waverley-night.ts'),{TREE_NIGHT,TREE_CROWN}=await import('../src/waverley-frontage-steps.ts');
 const st=steps(),f=st.frame,S=mesh('waverley-steps-wall').geometry,P=S.getAttribute('position'),C=S.getAttribute('color'),G=mesh('waverley-steps-canopy').geometry.getAttribute('position');
 // each newel: its glass twice (two faces 12 mm apart), and a bright edge up its end from the plinth, in the wall's mesh (lit by night)
 for(const fl of st.flights as {s0:number;y0:number}[])for(const t of ESC_BALUSTRADES){const c=f.at(fl.s0-ESC_HEAD-.45,t);let edge=0,glass=0;
  for(let i=0;i<P.count;i++){const h=P.getY(i)-fl.y0;if(Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<.3&&same(C,i,STEPS_COLOURS.fixing)&&h>=NEWEL_PLINTH-.01&&h<=.85)edge++;}
  for(let i=0;i<G.count;i++)if(Math.hypot(G.getX(i)-c[0],G.getZ(i)-c[1])<.3&&G.getY(i)-fl.y0>NEWEL_PLINTH-.01)glass++;
  assert.ok(edge>=8,`a bright edge at s ${fl.s0.toFixed(1)}, t ${t.toFixed(2)}`);assert.ok(glass>=32,`${glass} glass vertices: two faces (one face reads 16 inside 0.3 m)`);}
 // by night: every tree vertex flagged; the near tree keeps the most of the scene's light, the farthest the least, and its pools are deeper
 const W=mesh('waverley-steps-wall').geometry,WP=W.getAttribute('position'),WC=W.getAttribute('color'),sp=W.getAttribute('stepsPool');
 const all=[st.nearTree,...(st.trees as {x:number;z:number}[])] as {x:number;z:number}[],fill=all.map(()=>[Infinity,-Infinity]),gain=all.map(()=>0);
 for(let i=0;i<WC.count;i++){if(!same(WC,i,STEPS_COLOURS.tree))continue;const k=all.findIndex(t=>Math.hypot(WP.getX(i)-t.x,WP.getZ(i)-t.z)<.5);if(k<0)continue;
  const q=stepsTreeFill(sp.getX(i));assert.ok(sp.getX(i)< -STEPS_TREE_FILL.flag/2,'a tree vertex flagged');fill[k]=[Math.min(fill[k]![0]!,q),Math.max(fill[k]![1]!,q)];gain[k]=Math.max(gain[k]!,stepsPoolGain(sp.getX(i),sp.getY(i)));}
 assert.ok(Math.abs(fill[0]![0]!-TREE_NIGHT.fill[0])<.03&&fill[0]![0]===fill[0]![1],`near tree fill ${fill[0]}`);
 assert.ok(fill.at(-1)![1]!<=TREE_NIGHT.fill[0]-.2&&gain.at(-1)!<gain[0]!*.9,`farthest tree fill ${fill.at(-1)}, gain ${gain.at(-1)!.toFixed(2)} vs ${gain[0]!.toFixed(2)}`);
 assert.equal(stepsTreeFill(2),1,'other wall vertices keep the full share');assert.equal(stepsTreeFill(102),1,'the lobby flag is not a tree');
 // the head's pool discs: every triangle on the head floor one tone (no colours blended across a joint)
 const head=st.treads[0],I=W.index!;let tris=0;for(let k=0;k+2<I.count;k+=3){const [a,b,c]=[I.getX(k),I.getX(k+1),I.getX(k+2)];
  if([a,b,c].some(i=>Math.abs(WP.getY(i)-head.y-.002)>.0015||!STEPS_COLOURS.slabs.some(h=>same(WC,i,h))))continue;tris++;
  for(const j of [b,c])assert.ok(Math.abs(WC.getX(j)-WC.getX(a))<1e-6&&Math.abs(WC.getZ(j)-WC.getZ(a))<1e-6,'a disc triangle in one slab tone');}
 assert.ok(tris>=100,`${tris} head floor triangles`);
 // the trunks' tops: tree vertices over each trunk's top, near its axis, with normals tipped up
 assert.ok(TREE_CROWN.at(-1)![1]<=.2);const N=W.getAttribute('normal');
 for(const t of all){let crown=0;for(let i=0;i<WC.count;i++)if(same(WC,i,STEPS_COLOURS.tree)&&Math.hypot(WP.getX(i)-t.x,WP.getZ(i)-t.z)<WAVERLEY_STEPS.tree*.6&&N.getY(i)>.5)crown++;
  assert.ok(crown>=10,`a rounded top on the trunk at ${t.x.toFixed(1)}, ${t.z.toFixed(1)}`);}
});
