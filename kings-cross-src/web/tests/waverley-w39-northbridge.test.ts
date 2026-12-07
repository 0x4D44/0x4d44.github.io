// Wave 39 bridge (frontage baselines 0cbce0ad, F3): North Bridge's piers rock-faced under moulded caps and its rib webs riveted, by day
// (waverley-bridges-w39.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {NORTH_BRIDGE,NORTH_PARAPET,NORTH_PIER,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {NORTH_CAP_W39,NORTH_PANELS_W39,NORTH_PIER_ROCK_W39,NORTH_RIB_RIVETS_W39,northParapetW39,northPierW39,northRibW39} from '../src/waverley-bridges-w39.ts';
import {rgb} from '../src/materials.ts';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
/** Run a chunk on one fragment at world `p` with normal `nrm`, paintStone `ps`, colour `c`, a pixel `width` m wide. */
// wave 40: the eye 10 m out along the face's normal (the parapet chunk now reads the view ray), not at the fragment itself
const run=(glsl:string,p:number[],nrm:number[],ps:number[],c:readonly number[],width=.01)=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=width;
 try{const vars={vPaintStone:ps,vColor:[...c],vNormal:nrm,vViewPosition:nrm.map(v=>10*v),cameraPosition:p.map((v,k)=>v+10*nrm[k]!),viewMatrix:I,diffuseColor:[...c,1]};
  new Glsl('').run(glsl,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
const box={c:[0,0] as [number,number],along:3,across:10,cap:[20,20] as [number,number]};
const pier=northPierW39([box],[0,1],[-1,0]);
const stone=rgb(NORTH_PIER.stone[0]!);

test('wave 39 F3: the pier shafts\' lit course tops darkened, so the courses no longer read as bands',()=>{
 const top=run(pier,[-9,10.3,0],[0,1,0],[NORTH_PIER.fine,0],stone),under=run(pier,[-9,10.3,0],[0,-1,0],[NORTH_PIER.fine,0],stone);
 assert.ok(Math.abs(luma(top)/(NORTH_PIER_ROCK_W39.tops*luma(stone))-1)<.01,'the tops at `tops` of the stone');
 assert.ok(Math.abs(luma(under)/(NORTH_PIER_ROCK_W39.under*luma(stone))-1)<.01,'the undersides lifted `under`');
 // far off (detail under a pixel) the face keeps about its stone's level on average
 const far=Array.from({length:60},(_,k)=>luma(run(pier,[-9,.3+.64*(k%12),.37*k],[-1,0,0],[NORTH_PIER.fine,0],stone,.5))),m=far.reduce((a,b)=>a+b,0)/far.length;
 assert.ok(m>.8*luma(stone)&&m<1.2*luma(stone),`a face far off near its own stone on average: ${(m/luma(stone)).toFixed(2)}`);
});

test('wave 39 F3: each block a rock face, its pitched margins and foot darker than its upper face; the stone neutral grey',()=>{
 const B=NORTH_PIER_ROCK_W39.block,F=NORTH_PIER.fine;
 // a fragment on the west face (normal -x): along the face runs world z
 const at=(z:number,y:number)=>luma(run(pier,[-9,y,z],[-1,0,0],[F,0],stone,.005));
 // over 40 blocks (rows 0-9, blocks 0-3; the face runs along -z), the middle of each block's upper face against its foot and its end margin
 const blocks:[number,number][]=[];for(let r=0;r<10;r++)for(let k=0;k<4;k++)blocks.push([r,k]);
 const mean=(f:(r:number,k:number)=>number)=>blocks.reduce((s,[r,k])=>s+f(r,k),0)/blocks.length;
 const z=(r:number,k:number,u:number)=>-B*(k+u-.5*(r%2));
 const mid=mean((r,k)=>at(z(r,k,.5),r*F+.7*F)),foot=mean((r,k)=>at(z(r,k,.5),r*F+.03*F)),end=mean((r,k)=>at(z(r,k,.02),r*F+.7*F));
 assert.ok(foot<.9*mid,`the foot ${foot.toFixed(4)} under the upper face ${mid.toFixed(4)}`);
 assert.ok(end<.85*mid,`the margin ${end.toFixed(4)} under the face ${mid.toFixed(4)}`);
 const c=run(pier,[-9,3*F+.7*F,.5*B],[-1,0,0],[F,0],stone,.005);
 assert.ok(c[2]!>c[0]!,'a touch cool, not brown');
 // across the face the tone varies block to block and streak to streak, not only course to course
 const cols=Array.from({length:24},(_,k)=>{let s=0;for(let r=0;r<12;r++)s+=at(k*.43+.2,r*F+.5*F);return s/12;});
 const rows=Array.from({length:12},(_,r)=>{let s=0;for(let k=0;k<24;k++)s+=at(k*.43+.2,r*F+.5*F);return s/24;});
 const sd=(a:number[])=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)/m;};
 assert.ok(sd(cols)>.04,`column means vary ${sd(cols).toFixed(3)}`);
});

test('wave 39 F3: the cap profile reads light-dark-light-dark; the night program has none of it',()=>{
 const cap=rgb(NORTH_PIER.capStone),P=NORTH_PIER;
 const at=(h:number)=>luma(run(pier,[-9,20+h,0],[-1,0,0],[0,0],cap));
 assert.ok(at(.04)>at(P.lip-.04),'the cyma lit at its foot, shadowed under the corona');
 assert.ok(Math.abs(at(P.lip+.05)-NORTH_CAP_W39.corona*luma(cap))<1e-6,'the corona lit');
 assert.ok(Math.abs(at(P.cornice+.15)-NORTH_CAP_W39.blocking*luma(cap))<1e-6,'the blocking recessive');
 assert.deepEqual(run(pier,[-30,20.4,0],[-1,0,0],[0,0],cap),cap,'nothing outside the pier\'s box');
 const m=mesh.material as THREE.Material,compile=()=>{const lib=THREE.ShaderLib.lambert!,s={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 const day=compile();assert.ok(day.includes('// north-bridge-w39-begin')&&day.includes('// north-rib-w39-begin'),'in the day program');
 WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;try{const night=compile();assert.ok(!night.includes('w39'),'not in the night program');}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}
});

test('wave 39 F3: every outer west rib web and strap vertex marked, clear of the other marks',()=>{
 const g=mesh.geometry,a=g.getAttribute('paintStone');let web=0,strap=0;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);if(!(y>99&&y<302&&x<-.09&&x>-.41))continue;
  assert.ok(x>=-.4-1e-6&&x<=-.1+1e-6,'v in [0,1]');if(y>298)strap++;else{web++;assert.ok(y-100<=NORTH_BRIDGE.spanLength+2,'u along a span');}}
 // three spans' west outer ribs, 24 segments a rib, 4 vertices a web face; 23 straps a rib
 assert.equal(web,3*24*4,'the webs');assert.equal(strap,3*23*4,'the straps');
});

test('wave 39 F3: rivet rows bead a lit head over its shadow near each flange close up; at range a line clear of the flange (wave 40: one pixel)',()=>{
 const rib=northRibW39(),cream=rgb(0xe4dcc4),K=NORTH_RIB_RIVETS_W39,web=NORTH_BRIDGE.rib.depth-2*NORTH_BRIDGE.rib.flangeDepth;
 const at=(u:number,v:number,w:number)=>luma(run(rib,[0,0,0],[-1,0,0],[-.1-.3*v/web,100+u],cream,w));
 const plain=luma(cream),R=K.size;
 assert.ok(at(K.pitch*1.0,K.row+.5*R,.005)>1.1*plain,'the head lit over the row');
 assert.ok(at(K.pitch*1.0,K.row-.5*R,.005)<.8*plain,'its shadow under it');
 assert.ok(Math.abs(at(K.pitch*1.5,K.row+.5*R,.005)-plain)<1e-6,'between rivets, close up, the plate');
 assert.ok(Math.abs(at(K.pitch*1.5,web/2,.005)-plain)<1e-6&&Math.abs(at(K.pitch*1.5,web/2,.15)-plain)<1e-6,'the middle of the web plain, near and far');
 // F3's ribs: about 0.15 m a pixel
 const F=.15,row=K.inset*F;
 assert.ok(Math.abs(at(.3,row,F)/plain-K.line)<.02&&Math.abs(at(.3,web-row,F)/plain-K.line)<.02,'a dark line at each row');
 assert.ok(row>=F,'at least a pixel in from the flange');
 assert.ok(Math.abs(at(.3,row+1.5*F,F)-plain)<1e-6,'a pixel and a half on, the plate');
 // the straps: dark joint lines at both edges at range
 const strap=(w:number,px:number)=>luma(run(rib,[0,0,0],[-1,0,0],[-.25,300+w],cream,px));
 assert.ok(strap(-.97,F)<.8*plain&&strap(.97,F)<.8*plain&&strap(0,F)>1.2*strap(.97,F),'a joint line at each edge, the strap lighter between');
 assert.ok(Math.abs(strap(0,.05)-plain)<1e-6,'nearer, the strap plain between its edges');
});

test('wave 39 F3: close up, each 3 m parapet panel parted into three by framed posts; far off, as wave 36 left it',()=>{
 const g=northParapetW39(NORTH_PARAPET),K=NORTH_PANELS_W39,P=NORTH_PARAPET;
 // a parapet fragment `u` m along a 3 m bay, 0.5 m over the deck, on layer `hex`, a pixel `w` m
 const at=(hex:number,u:number,w:number)=>run(g,[0,.5,u],[-1,0,0],[-.1-.1*u,1000+10*300+.5],rgb(hex),w);
 const near=(v:number[],hex:number)=>v.every((x,k)=>Math.abs(x-rgb(hex)[k]!)<1e-3);
 assert.ok(near(at(P.panel,1.0,.005),P.frame)&&near(at(P.panel,2.0,.005),P.frame),'a post at each third');
 assert.ok(near(at(P.panel,1.0+K.post/2+.025,.005),P.border)&&near(at(P.panel,1.0+K.post/2+K.ring[0]!+.02,.005),P.red),'ringed dark, then red');
 assert.ok(luma(at(P.panel,1.0+K.post/2+K.ring[0]!+K.ring[1]!+.01,.005))<.85*luma(rgb(P.panel)),'the panel shadowed in from the ring');
 assert.deepEqual(at(P.panel,1.5,.005),rgb(P.panel),'the panel between posts untouched');
 assert.ok(near(at(P.border,1.0+K.post/2+.08,.005),P.border),'the border layer keeps its border outside the post');
 assert.deepEqual(at(P.panel,.4,.005),rgb(P.panel),'no post at the bay\'s own ends');
 // wave 40 (deliberately changed: the w39 p3 HOLD score named the posts fading out with the close-up detail as ghost smears in F3's
 // official view): at F3's range the post is painted whole (waverley-w40-northbridge.test.ts); only far past it is nothing drawn
 assert.ok(near(at(P.panel,1.0,.06),P.frame),'at F3\'s range a whole post');
 assert.deepEqual(at(P.panel,1.0,.4),rgb(P.panel),'far off (a third of a bay under 3.5 px) nothing');
 // wave 40: the post pass now writes the frame's own colour (at the shader's four decimals) over the frame layer's post width
 assert.ok(near(at(P.frame,1.0,.005),P.frame),'the frame itself keeps its colour');
 // pass 2: a lit top face stops at the posts, the bay's ends included, so the panels' top edges do not run on as one line
 const top=(hex:number,u:number,w:number,h=.5)=>run(g,[0,h,u],[0,1,0],[-.1-.1*u,1000+10*300+h],rgb(hex),w);
 const same=(x:number[],y:number[])=>x.every((v,k)=>Math.abs(v-y[k]!)<1e-6);
 assert.ok(same(top(P.panel,1.0,.005),at(P.panel,1.0,.005).map(v=>v*K.top))&&same(top(P.red,.02,.005),rgb(P.red).map(v=>v*K.top))/* wave 40: against the red's own paint, as the upright face there now takes the bay's end post */,'a ledge shaded over a post and at the bay\'s end');
 assert.deepEqual(top(P.panel,1.5,.005),rgb(P.panel),'and plain between posts');
 assert.deepEqual(top(P.panel,1.0,.06),rgb(P.panel),'and far off');
 // pass 3: no wider than the post; never the frame band's top or the coping (broad lit ledges seen from above)
 // wave 40 (the w40 p1 score: the top highlight showed red-orange through the rings beside each post): the shade spans the post and its
 // rings, and stops at the panel
 const ringOut=K.post/2+K.ring[0]!+K.ring[1]!;
 assert.ok(same(top(P.panel,1.0+K.post/2+.02,.005),at(P.panel,1.0+K.post/2+.02,.005).map(v=>v*K.top)),'over the ring beside the post, shaded');
 assert.ok(same(top(P.panel,1.0+ringOut+.02,.005),at(P.panel,1.0+ringOut+.02,.005)),'past the rings, only the panel\'s paint');
 assert.deepEqual(top(P.frame,1.0,.02),rgb(P.frame),'the frame band\'s top plain over a post');
 assert.deepEqual(top(P.frame,1.0,.005,1.02),rgb(P.frame),'the coping\'s top plain over a post');
});
