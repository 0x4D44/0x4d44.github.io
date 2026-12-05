// Wave 12 frontage (F3, F4, F5): Waverley Bridge's north abutment, raised parapet panels and shaded girder plate; no huts on the mall's
// roof; North Bridge's lighter piers; the mall face's darker, varied cladding; the head fan's recessive frame.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {NORTH_PIER,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_ABUTMENT,WAVERLEY_BRIDGE_END,WAVERLEY_BRIDGE_GARDEN,WAVERLEY_GIRDER_PLATE,WAVERLEY_PARAPET,WAVERLEY_PARAPET_SKIN} from '../src/waverley-frontage-bridges.ts';
import {MALL_COLOURS} from '../src/waverley-frontage-mall.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene,waverleyTrackSegments} from '../src/waverley-scene.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

type Pt=[number,number];
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage;
const mesh=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,g=mesh.geometry;
const P=g.getAttribute('position'),C=g.getAttribute('color'),SUN=g.getAttribute('bridgeSun');
const is=(i:number,hex:number)=>{const c=rgb(hex);return Math.abs(C.getX(i)-c[0]!)<1e-3&&Math.abs(C.getY(i)-c[1]!)<1e-3&&Math.abs(C.getZ(i)-c[2]!)<1e-3;};
const all=(hex:number)=>Array.from({length:P.count},(_,i)=>i).filter(i=>is(i,hex));
const luma=(h:number)=>{const [r,gg,b]=rgb(h);return .2126*r!+.7152*gg!+.0722*b!;};
const segDist=(x:number,z:number,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};

test('wave 12 F4: Waverley Bridge lands on a stone abutment north of its end, from the ground to the deck, clear of every track',()=>{
 const wb=frontage.waverleyBridge,f=wb.frame,A=WAVERLEY_BRIDGE_ABUTMENT,ab=wb.abutment as {abutment:[number,number];foot:number;top:number};
 assert.ok(ab,'an abutment');
 const north=f.at(0,.5),back=f.at(1,.5),nx=north[0]-back[0],nz=north[1]-back[1];
 const v=A.stone.flatMap(h=>all(h)).filter(i=>(P.getX(i)-north[0])*nx+(P.getZ(i)-north[1])*nz>.5);
 assert.ok(v.length>=200,`${v.length} abutment stone vertices north of the end`);
 const ys=v.map(i=>P.getY(i)),deck=wb.deck(north) as number;
 assert.ok(Math.max(...ys)>=deck-.1,'up to the deck');
 // pass 2: the plinth stands at the foot, the coursed stone on it
 const plinth=all(A.plinthColour).filter(i=>(P.getX(i)-north[0])*nx+(P.getZ(i)-north[1])*nz>.5).map(i=>P.getY(i));
 assert.ok(Math.min(...ys,...plinth)<=ab.foot+.01,'down to its foot');
 assert.ok(ab.foot<deck-8,`its foot ${ab.foot.toFixed(1)} m on the ground at rail level, 8 m or more under the deck`);
 const tracks=waverleyTrackSegments(unpackWaverleyScene(sceneFile as never));
 for(const i of v){const x=P.getX(i),z=P.getZ(i);if(P.getY(i)<5)assert.ok(tracks.every(s=>segDist(x,z,[s[0],s[1]],[s[2],s[3]])>=3.2),`abutment at ${x.toFixed(1)},${z.toFixed(1)} within 3.2 m of a track under 5 m`);}
});

test('wave 12 pass 2 F4: the abutment reads as stone into the bank: battered, a plinth and string course, no dark joints, a garden tree in front',()=>{
 const wb=frontage.waverleyBridge,f=wb.frame,A=WAVERLEY_BRIDGE_ABUTMENT,north=f.at(0,.5),back=f.at(1,.5),nx=north[0]-back[0],nz=north[1]-back[1],L=Math.hypot(nx,nz);
 const k=(i:number)=>((P.getX(i)-north[0])*nx+(P.getZ(i)-north[1])*nz)/L;
 // (the end is skewed, so on the east side the end pier's own joints, s 0-1.3, project past k 0.5: check the west half, the Mound's)
 const w0=f.at(0,0),e0=f.at(0,1),west=(i:number)=>(P.getX(i)-north[0])*(e0[0]-w0[0])+(P.getZ(i)-north[1])*(e0[1]-w0[1])<0;
 // near the abutment only (the half-plane north of the end holds the whole city)
 const near=(i:number)=>k(i)>.5&&k(i)<A.gap+A.length+5&&Math.hypot(P.getX(i)-north[0],P.getZ(i)-north[1])<f.width(0)/2+A.gap+A.length+6;
 assert.equal(all(WAVERLEY_BRIDGE_END.jointColour).filter(i=>near(i)&&west(i)).length,0,'no joint lines on the abutment\'s west face');
 // wave 21 re-pin (F4, both frontage baselines 8987e54d: the 0.35 m courses read as brick from the Mound; R-wv2-b shows larger blond stone):
 // the course band moved up, the same 0.1 m width (was 0.3-0.4)
 assert.ok(A.course>=.7&&A.course<=.8,'0.7-0.8 m courses');
 const [a,c]=A.stone.map(rgb);assert.ok(a!.every((v,j)=>Math.abs(v-c![j]!)<.03),'two near tones');
 const st=A.stone.flatMap(h=>all(h)).filter(near),ab=wb.abutment as {foot:number;top:number};
 const reachAt=(lo:number,hi:number)=>Math.max(...st.filter(i=>P.getY(i)>=lo&&P.getY(i)<=hi).map(k));
 assert.ok(reachAt(ab.foot,ab.foot+2)-reachAt(ab.top-2,ab.top)>=A.batter*.6,`battered: the foot further out than the top (${reachAt(ab.foot,ab.foot+2).toFixed(2)} against ${reachAt(ab.top-2,ab.top).toFixed(2)})`);
 assert.ok(all(A.plinthColour).filter(near).length>=16,'a plinth');
 const [tx,tz]=WAVERLEY_BRIDGE_GARDEN.trees[5]!,w=f.at(0,0),e=f.at(0,1),across=[e[0]-w[0],e[1]-w[1]];
 assert.ok(((tx-w[0])*across[0]!+(tz-w[1])*across[1]!)<0&&((tx-w[0])*nx+(tz-w[1])*nz)/L>A.gap,'the sixth tree west of the bridge line and north of its end, in front of the abutment');
});

test('wave 12 F4: the parapet is taller, two raised panels a bay standing proud of shaded, unlit recesses',()=>{
 const W=WAVERLEY_PARAPET,wb=frontage.waverleyBridge,count=Math.round(wb.frame.length/2.2);
 assert.ok(WAVERLEY_BRIDGE.parapet>=1.1,'chest high');
 assert.ok(W.panelHalf-W.recessHalf>=.08,'panels 8 cm or more proud of the recess');
 // wave 13: the prisms keep this relief on the deck side only (three sides and a top, 16 vertices: their outward faces are behind the
 // skin, WAVERLEY_PARAPET_SKIN, and their bottoms on what they stand on), so 16 a prism where wave 12 counted 24; the skin's panels share
 // W.panel's tone, so they are counted apart
 const skinPanel=(WAVERLEY_PARAPET_SKIN.panel as number)===W.panel?count*2*4:0;
 const panel=all(W.panel),recess=all(W.recess);
 assert.ok(panel.length-skinPanel>=2*W.perBay*count*16-48,`${panel.length} panel vertices`);
 assert.ok(recess.length>=2*W.perBay*count*16-48&&recess.every(i=>SUN.getX(i)===0),'every recess in shade (no extra sun)');
 assert.ok(luma(W.recess)<.75*luma(W.panel)&&luma(W.recess)>.3*luma(W.panel),'a shade, not a black line');
 // pass 2: relief in the frame's tones, the recess's top and north margins lit with the stone's extra sun
 const lit=all(W.lit);assert.ok(lit.length>=2*2*W.perBay*count*16-96&&lit.some(i=>SUN.getX(i)===Math.fround(WAVERLEY_BRIDGE.lean.stone)),`${lit.length} lit margin vertices`);
 assert.ok(luma(W.lit)>luma(W.panel),'the lit margin brighter than the panel');
});

test('wave 12 F4: a solid plate under each edge girder, its foot clear of the trains',()=>{
 const G=WAVERLEY_GIRDER_PLATE,wb=frontage.waverleyBridge,v=all(G.colour);
 const count=Math.round(wb.frame.length/2.2);
 assert.ok(v.length>=2*24*(count-1),`${v.length} plate vertices`);
 // re-pinned wave 25 (deliberate; F4, both frontage baselines 023634bf: the plate read as a thin dark band under the girder, Mound y 455-478,
 // where R-wv2-b shows a deeper, lighter plate-girder face): the plate is now the girder's lower web, its outward faces lit as the web's
 // (was: no extra sun on any face); the rest of the box still takes none
 assert.ok(v.some(i=>SUN.getX(i)===Math.fround(WAVERLEY_BRIDGE.lean.girder))&&v.every(i=>SUN.getX(i)===0||SUN.getX(i)===Math.fround(WAVERLEY_BRIDGE.lean.girder)),'lit as the web');
 const drop=v.map(i=>wb.deck([P.getX(i),P.getZ(i)])-P.getY(i));
 // (the plate is drawn level per 2.2 m bay while the deck grades about 0.012 m a metre, so 0.03 m of slack)
 assert.ok(Math.min(...drop)>=WAVERLEY_BRIDGE.girder-.03&&Math.max(...drop)<=WAVERLEY_BRIDGE.girder+G.drop+.03,'from the girder\'s foot down drop m');
 assert.ok(Math.min(...v.map(i=>P.getY(i)))>5.5,'5.5 m or more over the rails');
});

test('wave 12 F4: no beach huts on the mall\'s roof (they read as buses from the Mound)',()=>{
 for(const h of MALL_COLOURS.huts)assert.equal(all(h).length,0,`hut colour ${h.toString(16)}`);
 assert.equal(all(MALL_COLOURS.hutTrim).length,0);
 assert.equal((frontage.mall.pavilions as unknown[]).length,1,'the marquee only');
});

test('wave 12 F3: the piers\' outward faces take enough extra sun to read weathered stone, their courses still grey',()=>{
 assert.ok(NORTH_PIER.lean>=.5,`lean ${NORTH_PIER.lean}`);
 for(const h of NORTH_PIER.stone){const [r,gg,b]=[h>>16,h>>8&255,h&255];assert.ok(r-b<=.1*Math.max(r,gg,b)&&Math.max(r,gg,b)>=0x60&&Math.max(r,gg,b)<=0x80,`${h.toString(16)}`);}
});

test('wave 12 F5: the mall face is darker grey in four tones, panel by panel',()=>{
 const tones=[MALL_COLOURS.cladding,MALL_COLOURS.claddingAlt,...MALL_COLOURS.claddingVar];
 for(const h of tones)assert.ok(luma(h)<luma(0x7b7f83),`${h.toString(16)} darker than wave 10's`);
 for(const h of tones)assert.ok(all(h).length>=4*6,`${h.toString(16)} used`);
});

test('wave 12 F5: the head fan\'s piers and ribs recede (dark stainless, glass-green), so the blades and wavy fascia carry the read',()=>{
 assert.ok(luma(STEPS_COLOURS.portalStone)<.5*luma(STEPS_COLOURS.fanFascia),'piers darker than the fascia');
 const [r,gg,b]=rgb(STEPS_COLOURS.fin);assert.ok(gg>r*1.1&&b>r*1.1,'ribs glass-green, not pale steel');
});
