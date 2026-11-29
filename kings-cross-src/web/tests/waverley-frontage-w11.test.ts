// Wave 11 frontage (F3, F4): North Bridge's dark asphalt deck, lighter pier faces and the impost's shadow line; Waverley Bridge's coursed
// and capped end pier and its greyer girder face.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BRIDGE_DECK_TONE,NORTH_BRIDGE,NORTH_IMPOST,NORTH_PIER,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_END} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

type Pt=[number,number];
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,g=mesh.geometry;
const P=g.getAttribute('position'),C=g.getAttribute('color'),N=g.getAttribute('normal'),SUN=g.getAttribute('bridgeSun');
const is=(i:number,hex:number)=>{const c=rgb(hex);return Math.abs(C.getX(i)-c[0]!)<1e-3&&Math.abs(C.getY(i)-c[1]!)<1e-3&&Math.abs(C.getZ(i)-c[2]!)<1e-3;};
const all=(hex:number)=>Array.from({length:P.count},(_,i)=>i).filter(i=>is(i,hex));
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const sat=(hex:number)=>{const h={h:0,s:0,l:0};new THREE.Color(hex).getHSL(h,THREE.SRGBColorSpace);return h.s;};

test('wave 11 F3: the bridge decks are dark asphalt (R-wv2-a2), not the pale grey of the bare texture',()=>{
 const deck=built.group.getObjectByName('waverley-bridge-decks') as THREE.Mesh,m=deck.material as THREE.MeshLambertMaterial;
 assert.ok(BRIDGE_DECK_TONE<=.4&&Math.max(m.color.r,m.color.g,m.color.b)<=BRIDGE_DECK_TONE+1e-6,`deck tone ${m.color.toArray().map(v=>v.toFixed(3))}`);
});

test('wave 11 F3: the piers\' outward faces take a little extra sun, so they read weathered stone rather than black',()=>{
 // re-pinned wave 12 (F3, both frontage scorers on 90b121cd: the piers still near-black, sRGB 45 against R-wv1-a's weathered 80-90):
 // the lean may rise to 0.8 (was <= 0.12); the lit-vertex count below is unchanged
 assert.ok(NORTH_PIER.lean>0&&NORTH_PIER.lean<=.8);
 const nb=frontage.northBridge,f=nb.frame,m=f.at(f.length/2,.5),a=f.at(f.length/2,0),c=f.at(f.length/2,1),ax=[c[0]-a[0],c[1]-a[1]];
 for(const [k,pier] of (nb.piers as {vertices:readonly [number,number]}[]).entries()){let lit=0;
  for(let i=pier.vertices[0];i<pier.vertices[1];i++){if(!NORTH_PIER.stone.some(h=>is(i,h)))continue;
   const west=(P.getX(i)-m[0])*ax[0]!+(P.getZ(i)-m[1])*ax[1]!<0,o=(N.getX(i)*ax[0]!+N.getZ(i)*ax[1]!)*(west?-1:1)/Math.hypot(ax[0]!,ax[1]!);
   if(o>.9&&SUN.getX(i)===Math.fround(NORTH_PIER.lean))lit++;}
  assert.ok(lit>=40,`pier ${k}: ${lit} outward stone vertices lit`);}
});

test('wave 11 F3: each pier\'s impost carries a dark shadow line under its lip, facing out, on the pier\'s footprint',()=>{
 const nb=frontage.northBridge,I=NORTH_IMPOST,f=nb.frame,dark=all(I.shadowColour);
 const side=(x:number,z:number)=>Math.min(...[f.west,f.east].map((l:Pt[])=>Math.min(...l.slice(1).map((q,k)=>{const p=l[k]!,dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-p[0]-t*dx,z-p[1]-t*dz);}))));
 for(const [k,pier] of (nb.piers as {vertices:readonly [number,number];caps:{deck:number}[]}[]).entries())for(const c of pier.caps){
  const y=c.deck-NORTH_BRIDGE.deckDepth-I.drop,v=dark.filter(i=>i>=pier.vertices[0]&&i<pier.vertices[1]&&Math.abs(P.getY(i)-y)<.5);
  assert.ok(v.some(i=>Math.abs(P.getY(i)-(y-I.depth/2))<1e-3)&&v.some(i=>Math.abs(P.getY(i)-(y-I.depth/2+I.shadow))<1e-3),`pier ${k}: a shadow line under the impost about ${y.toFixed(2)}`);
  for(const i of v){const d=side(P.getX(i),P.getZ(i));assert.ok(Math.abs(d-(.7+I.proud+I.shadowProud))<.02&&d<=.8+1e-3,`pier ${k}: shadow line ${d.toFixed(3)} m out`);}
 }
 assert.ok(luma(rgb(I.shadowColour))<.3*luma(rgb(I.colour)),'dark against the pale course');
});

// Rewritten in wave 13 (frontage baseline 30f13284, both scorers: the 0.45 m courses in two tones with dark bed joints read as 6 px
// stripes at Mound x 188-204, y 426-472, the defect named): the end pier is coursed as the abutment it stands on, in its two near tones,
// with no bed joints; the cap and its shadow line are kept, same checks as before.
test('wave 11 F4 (wave 13): Waverley Bridge\'s north end pier is coursed as the abutment, two near tones and no bed joints, under a projecting cap with a shadow line',()=>{
 const E=WAVERLEY_BRIDGE_END,wb=frontage.waverleyBridge,f=wb.frame,end=wb.end as {low:number;high:number},c0=f.at(0,.5),b0=f.at(1.3,.5);
 // the end pier only: on the bridge side of its north end (the abutment north of it shares the tones)
 const near=(i:number)=>Math.hypot(P.getX(i)-c0[0],P.getZ(i)-c0[1])<f.width(0)/2+3&&(P.getX(i)-c0[0])*(b0[0]-c0[0])+(P.getZ(i)-c0[1])*(b0[1]-c0[1])>-1e-3;
 const a=all(E.stone).filter(near),b=all(E.stone2).filter(near),j=all(E.jointColour).filter(near);
 assert.ok(a.length>=48&&b.length>=48,`${a.length} and ${b.length} vertices of the two stones`);
 assert.ok(rgb(E.stone).every((v,k)=>Math.abs(v-rgb(E.stone2)[k]!)<.03),'two near tones, not stripes');
 const capLow=Math.min(...all(E.cap).filter(near).map(i=>P.getY(i)));
 assert.equal(j.filter(i=>P.getY(i)<capLow-E.capShadow-.01).length,0,'no bed joints under the cap\'s shadow line');
 assert.ok(j.length>=4,'the cap\'s shadow line');
 const cap=all(E.cap).filter(near),capYs=cap.map(i=>P.getY(i));
 assert.ok(Math.max(...capYs)-Math.min(...capYs)>=E.capDepth-.02,'a cap at least capDepth deep');
 assert.ok(Math.max(...capYs)<=end.high+1e-6,'nothing over the coping (wave-3 rule)');
});

test('wave 11 F4: the Waverley Bridge girder face is a grey-cream, less saturated than wave 10\'s tan',()=>{
 const W=WAVERLEY_BRIDGE.colour;
 for(const [now,was] of [[W.girder,0xd8bb9e],[W.flange,0xc4aa8c],[W.stiffener,0x927a62]] as [number,number][])
  assert.ok(sat(now)<.75*sat(was)&&Math.abs(luma(rgb(now))-luma(rgb(was)))<.08,`${now.toString(16)} greyer than ${was.toString(16)} at about its lightness`);
});
