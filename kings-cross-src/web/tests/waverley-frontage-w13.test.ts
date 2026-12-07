// Wave 13 frontage (F3, F4): Waverley Bridge's full-height parapet panels, its darker abutment behind shrubs; windowed storeys at North
// Bridge's south end.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import {WB_BAND_W39} from '../src/waverley-wbridge-w39.ts';
import * as THREE from 'three';
import {NORTH_BRIDGE_SOUTH_FACADES,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_ABUTMENT,WAVERLEY_BRIDGE_GARDEN,WAVERLEY_PARAPET_SKIN} from '../src/waverley-frontage-bridges.ts';
import {WAVERLEY_SOUTH_WALL} from '../src/waverley-south-wall.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene,waverleyTrackSegments} from '../src/waverley-scene.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

type Pt=[number,number];
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,g=mesh.geometry;
const P=g.getAttribute('position'),C=g.getAttribute('color'),N=g.getAttribute('normal'),SUN=g.getAttribute('bridgeSun');
const is=(i:number,hex:number)=>{const c=rgb(hex);return Math.abs(C.getX(i)-c[0]!)<1e-3&&Math.abs(C.getY(i)-c[1]!)<1e-3&&Math.abs(C.getZ(i)-c[2]!)<1e-3;};
const all=(hex:number)=>Array.from({length:P.count},(_,i)=>i).filter(i=>is(i,hex));
const luma=(h:number)=>{const [r,gg,b]=rgb(h);return .2126*r!+.7152*gg!+.0722*b!;};
const segDist=(x:number,z:number,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};

test('wave 13 F4: the parapet\'s elevation is one raised panel a bay from the cornice\'s foot to the coping, lit north and top, shaded south and bottom',()=>{
 const S=WAVERLEY_PARAPET_SKIN,W=WAVERLEY_BRIDGE,wb=frontage.waverleyBridge,f=wb.frame,count=Math.round(f.length/2.2);
 for(const side of [0,1]){
  const m=f.at(f.length/2,.5),e=f.at(f.length/2,1),acr=[e[0]-m[0],e[1]-m[1]],L=Math.hypot(acr[0]!,acr[1]!),sign=side?1:-1;
  const out=(i:number)=>sign*(N.getX(i)*acr[0]!+N.getZ(i)*acr[1]!)/L>.9&&sign*((P.getX(i)-m[0])*acr[0]!+(P.getZ(i)-m[1])*acr[1]!)>0;
  const panels=all(S.panel).filter(out);
  assert.ok(panels.length>=4*(count-2),`${panels.length} outward panel vertices on side ${side}`);
  // full height: the panel faces span the most of the pale band, cornice foot to coping
  const rise=panels.map(i=>P.getY(i)-wb.deck([P.getX(i),P.getZ(i)]));
  // re-pinned (Waverley wave 39 wbridge, F4 deliberately: the stone cornice now runs to 1.45 m under the deck, under a plain pale band that
  // R-wv2-b shows between the panels and the girder, while the panelled skin keeps its 0.65 m foot, WB_BAND_W39.skin; same 0.6 share of
  // the panelled band; was .6*(W.parapet+W.cornice))
  assert.ok(Math.max(...rise)-Math.min(...rise)>=.6*(W.parapet+WB_BAND_W39.skin),`panels ${(Math.max(...rise)-Math.min(...rise)).toFixed(2)} m tall`);
  assert.ok(Math.min(...rise)<0,'the panels run down over the cornice');
  assert.ok(panels.every(i=>SUN.getX(i)===Math.fround(W.lean.stone)),'the panels take the stone\'s extra sun');
  const shade=all(S.shade).filter(out);
  assert.ok(shade.length>=8*(count-2)&&shade.every(i=>SUN.getX(i)===0),'the shaded margins unlit');
 }
 assert.ok(luma(S.shade)<.8*luma(S.panel)&&luma(S.shade)>.45*luma(S.panel),'a shade, not a black line');
 assert.ok(luma(S.lit)>luma(S.panel),'the lit margins brighter than the panel');
 // the skin stands clear of the cornice's face (0.2 m out) by more than the depth the Mound's range can resolve
 assert.ok(S.out-.2>=.05,'0.05 m or more in front of the cornice');
 // pass 2: over the deck the skin steps back behind the coping's outer edge (0.25 - 0.24 = 0.01 m in), so no lip shows past it from the deck
 assert.ok(S.upper<=-(.25-.24)+.011&&S.split<=.1,'the parapet part under the coping');
});

test('wave 13 F4: the abutment is weathered darker, its face toward the end in shade, shrubs at its west foot clear of the tracks',()=>{
 const A=WAVERLEY_BRIDGE_ABUTMENT;
 for(const h of A.stone)assert.ok(luma(h)<luma(0x81786b)*.85,'darker than wave 12\'s stone');
 const dark=A.underTones.flatMap(h=>all(h));assert.ok(dark.length>=8&&dark.every(i=>SUN.getX(i)===0),'the face toward the end in shade');
 // pass 2: coursed in shade, not one flat tone: at least two of the tones used, and a lighter dressed rim
 assert.ok(A.underTones.filter(h=>all(h).length>=8).length>=2,'coursed in more than one shade tone');
 assert.ok(all(A.rim).length>=4&&luma(A.rim)>luma(A.underTones[1]!),'a lighter rim down the arris');
 assert.ok(luma(A.underDeck)<luma(A.stone[1]!),'darker than the lit stone');
 const crowns=built.group.getObjectByName('waverley-bridge-garden-crowns') as THREE.InstancedMesh,G=WAVERLEY_BRIDGE_GARDEN;
 assert.equal(crowns.count,G.trees.length+G.shrubs.length,'the shrubs in the garden\'s one draw');
 const wb=frontage.waverleyBridge,f=wb.frame,w0=f.at(0,0),e0=f.at(0,1),c=f.at(0,.5),c1=f.at(1,.5);
 const tracks=waverleyTrackSegments(unpackWaverleyScene(sceneFile as never));
 for(const [x,z,h] of G.shrubs){const crown=h*G.shrubSpread;
  assert.ok(h>=3&&h<=7,'a shrub, not a tree');
  for(const s of tracks)assert.ok(segDist(x,z,[s[0],s[1]],[s[2],s[3]])>crown,`shrub ${x},${z} over a track`);
  assert.ok((x-w0[0])*(e0[0]-w0[0])+(z-w0[1])*(e0[1]-w0[1])<0,'west of the bridge line');
  assert.ok((x-w0[0])*(c[0]-c1[0])+(z-w0[1])*(c[1]-c1[1])>A.gap,'north of the end\'s west corner, past the lintel');}
});

test('wave 13 F3: windowed storeys at North Bridge\'s south end, on the wall where the Scotsman rises and at the back of the cut beyond the bridge',()=>{
 const F=NORTH_BRIDGE_SOUTH_FACADES,sf=frontage.southFacades as {faces:{a:Pt;c:Pt;top:number}[];windows:number;vertices:[number,number]};
 assert.ok(sf.windows>=20,`${sf.windows} windows`);
 const glass=all(F.glassColour).filter(i=>i>=sf.vertices[0]&&i<sf.vertices[1]);
 assert.equal(glass.length,2*sf.windows,'one pane a window (its sill pair; its head is the sky tone)');
 assert.equal(all(F.skyGlass).filter(i=>i>=sf.vertices[0]&&i<sf.vertices[1]).length,2*sf.windows,'the sky in each pane\'s head');
 assert.ok(luma(F.skyGlass)>luma(F.glassColour),'the head lighter');
 // pass 2 (HELD p1: windows over the station's blind arcade): nothing on the south wall under wallFloor, the face the station views see
 const WL=WAVERLEY_SOUTH_WALL.line,onWall=(i:number)=>WL.slice(1).some((b,k)=>segDist(P.getX(i),P.getZ(i),WL[k]! as Pt,b as Pt)<.5);
 const wallBits=Array.from({length:sf.vertices[1]-sf.vertices[0]},(_,k)=>k+sf.vertices[0]).filter(onWall);
 assert.ok(wallBits.length>0&&wallBits.every(i=>P.getY(i)>=F.wallFloor-1e-6),'nothing under wallFloor on the wall');
 // every pane faces the station (north) and stays under the wall's top at its piece
 for(const i of glass)assert.ok(N.getZ(i)<-.4,'facing the station (north)');
 // (a pane belongs to the piece its foot projects inside of)
 const within=(x:number,z:number,a:Pt,c:Pt)=>{const dx=c[0]-a[0],dz=c[1]-a[1],t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);return t>.001&&t<.999&&segDist(x,z,a,c)<.5;};
 for(const q of sf.faces){const near=glass.filter(i=>within(P.getX(i),P.getZ(i),q.a,q.c));
  assert.ok(near.every(i=>P.getY(i)<=q.top-F.clear+1e-6),`panes under the top ${q.top.toFixed(1)} at ${q.a.map(v=>v.toFixed(0))}`);}
 // on the wall west of the bridge (the Scotsman) and at the cut's back east of its west edge
 const L=WAVERLEY_SOUTH_WALL.line;
 assert.ok(sf.faces.some(q=>q.a[0]>=F.from&&q.a[0]<130&&q.a[1]<L[2]![1]+1),'on the wall west of the bridge');
 assert.ok(sf.faces.some(q=>q.a[0]>136&&q.a[1]>80),'at the cut\'s back beyond the bridge\'s end');
 assert.ok(luma(F.glassColour)<.5*luma(F.stringColour),'dark panes in pale dressings');
});
