// Wave 40 North Bridge (F3, F6; the w39 p3 HOLD score): the parapet's posts whole at F3's range and one box close up, the rib's rows a
// pixel deep (waverley-bridges-w39.ts).
import assert from 'node:assert/strict';
import test from 'node:test';
import {NORTH_PARAPET} from '../src/waverley-frontage-bridges.ts';
import {NORTH_PANELS_W39,NORTH_RIB_RIVETS_W39,northParapetW39,northRibW39} from '../src/waverley-bridges-w39.ts';
import {NORTH_BRIDGE} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
import {NB_DECK_POOLS_W40,northBridgeDeckPools} from '../src/waverley-northbridge-w40.ts';
import {NB_STANDARD_SELECT} from '../src/waverley-bridge-lamps.ts';
import type {LampSpot} from '../../core/streetlights.ts';
const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
/** Run a chunk on one fragment at world `p`, normal `nrm`, seen from `eye`, a pixel `width` m. */
const run=(glsl:string,p:number[],nrm:number[],eye:number[],ps:number[],c:readonly number[],width:number)=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=width;
 try{const vars={vPaintStone:ps,vColor:[...c],vNormal:nrm,vViewPosition:eye.map((v,k)=>v-p[k]!),cameraPosition:eye,viewMatrix:I,diffuseColor:[...c,1]};
  new Glsl('').run(glsl,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
const P=NORTH_PARAPET,K=NORTH_PANELS_W39,g=northParapetW39(P,[0,1]);
// a parapet fragment `u` m along a 3 m bay (the bridge runs +z), 0.5 m over the deck, on the west face (normal -x) of layer `hex`
const at=(hex:number,u:number,w:number,eye:[number,number]=[-1,0])=>{const p=[0,.5,u],d=Math.hypot(...eye);
 return run(g,p,[-1,0,0],[p[0]!+10*eye[0]/d,.5,p[2]!+10*eye[1]/d],[-.1-.1*u,1000+10*300+.5],rgb(hex),w);};
// the shader carries its colours to four decimals
const same=(x:number[],y:readonly number[])=>x.every((v,k)=>Math.abs(v-y[k]!)<1e-4);

test('wave 40 F3: at F3\'s range every post is painted whole in the frame\'s colour, at least two pixels wide, the bay\'s ends too',()=>{
 for(const w of [.06,.1,.15]){
  for(const hex of [P.panel,P.red,P.border])assert.ok(same(at(hex,1.0,w),rgb(P.frame))&&same(at(hex,2.0,w),rgb(P.frame)),`a whole post at each third, ${w} m a pixel`);
  assert.ok(same(at(P.panel,1.0+.65*w,w),rgb(P.frame))&&same(at(P.panel,1.0-.65*w,w),rgb(P.frame)),`whole for a pixel and more across, ${w} m a pixel`);
  assert.ok(same(at(P.panel,1.5,w),rgb(P.panel)),`the panel between posts untouched, ${w} m a pixel`);
 }
 assert.ok(same(at(P.panel,.05,.15),rgb(P.frame)),'the bay\'s own end post as wide');
 assert.ok(same(at(P.panel,1.0,.4),rgb(P.panel)),'far off, where a third of a bay is under 3.5 px, nothing');
 assert.ok(same(at(0xeee8d6,1.0,.1),rgb(0xeee8d6)),'never the coping');
 // the lit tops of the ledges are not painted at range (no slab on the coping or frame-band tops)
 const top=run(g,[0,.81,1.0],[0,1,0],[-5,8,1.0],[-.2,1000+10*300+.81],rgb(P.frame),.1);
 assert.ok(same(top,rgb(P.frame)),'a ledge top untouched');
});

test('wave 40 F3: close up a post is one box standing at the panel\'s face: a recessed layer seen obliquely shows the post where the ray meets it',()=>{
 const w=.005;
 // the border (0.045 m behind the front plane) at 1.15 m: straight on it is the border; seen at a slant the ray meets the front
 // plane at the post (1.0 m), so it is the post's face
 assert.ok(same(at(P.border,1.15,w),rgb(P.border)),'straight on, the border');
 assert.ok(same(at(P.border,1.15,w,[-.29,-.96]),rgb(P.frame)),'at a slant, the post\'s face');
 // the panel's own face is the front plane: no shift
 assert.ok(same(at(P.panel,1.5,w,[-.29,-.96]),rgb(P.panel)),'the panel\'s face unmoved');
 // the ray passes through the post's side (from 1.2 m on the border to about 0.8 m on the front plane): the side, a step darker
 const side=at(P.border,1.2,w,[-.112,-.994]);
 assert.ok(same(side,rgb(P.frame).map(v=>v*K.side)),'the post\'s side');
 assert.ok(luma(side)<luma(rgb(P.frame)),'darker than its face');
});

test('wave 40 F6: at range each rivet row is a single pixel deep, so the web between rows keeps its tone',()=>{
 const rib=northRibW39(),cream=rgb(0xe4dcc4),R=NORTH_RIB_RIVETS_W39,web=NORTH_BRIDGE.rib.depth-2*NORTH_BRIDGE.rib.flangeDepth;
 const atr=(v:number,w:number)=>luma(run(rib,[0,0,0],[-1,0,0],[-10,0,0],[-.1-.3*v/web,100+.3],cream,w));
 const F=.15,row=R.inset*F,plain=luma(cream);
 assert.ok(Math.abs(atr(row,F)/plain-R.line)<.02,'the row dark');
 assert.ok(Math.abs(atr(row+F,F)-plain)<1e-6&&Math.abs(atr(row-F,F)-plain)<1e-6,'a pixel either side, the plate');
 // over the web, sampled every tenth of a pixel: each row's darkening a pixel and a half wide at most, its edges soft (two pixels' rows, 2.5)
 let dark=0,n=0;for(let v=.0;v<=web;v+=F/10,n++)dark+=1-atr(v,F)/plain;
 assert.ok(dark/n*web/F<2*1.5*(1-R.line)*1.05,`a pixel a row: ${(dark/n*web/F).toFixed(2)}`);
});

test('wave 40 F3 night: each lamp on North Bridge\'s deck pools under itself, a small pool; every other lamp keeps its own radius',()=>{
 const frame={length:100,at:(s:number,t:number):[number,number]=>[20*(t-.5),s]};
 const spot=(x:number,z:number,y:number)=>({x,z,y,yaw:0,height:8,kind:0,slope:[0,0]}) as unknown as LampSpot;
 const on=spot(8,40,18),off=spot(30,40,18),under=spot(2,40,NB_STANDARD_SELECT.floor-6);
 const r=northBridgeDeckPools([on,off,under],frame);
 assert.equal(r(on,8),NB_DECK_POOLS_W40.radius,'on the deck, the small pool');
 assert.ok(NB_DECK_POOLS_W40.radius<=5,'under 5 m to its edge, so 30 m apart the pools leave dark deck between');
 assert.equal(r(off,8),8,'off the bridge, its own radius');
 assert.equal(r(under,3.2),3.2,'the street under the bridge, its own');
});
