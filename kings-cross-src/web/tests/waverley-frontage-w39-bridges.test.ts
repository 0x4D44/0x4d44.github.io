// Wave 39 bridge (F4, frontage baselines 0cbce0ad s1/s2): Waverley Bridge from the Mound banded as R-wv2-b (a plain pale band over the tan
// girder, the rust a strip at the foot), its spans parted over their supports, its abutment coursed under the end pier's deeper cap, its girder at night.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import extraFile from '../src/data/waverley-frontage-extra.json' with {type:'json'};
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {BRIDGE_COLOURS,WAVERLEY_BRIDGE,WAVERLEY_BRIDGE_ABUTMENT,WAVERLEY_BRIDGE_END,WAVERLEY_GIRDER_PLATE,WAVERLEY_PARAPET_SKIN,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {WAVERLEY_FRONT_COLUMN,bridgeWeatherW34} from '../src/waverley-bridges-w34.ts';
import {WB_ABUTMENT_W39,WB_BAND_W39,WB_COURSE_W39,bandDayW39,courseFaceW39,WB_GIRDER_NIGHT_W39,WB_SPANS_W39,abutmentW39,girderNightW39,spanJointsW39,spanStationsW39} from '../src/waverley-wbridge-w39.ts';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BRIDGE_PARAPET} from '../src/waverley-night.ts';
import {Glsl,Mat} from './glsl.ts';
type Pt=[number,number];
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at(s:number,t:number):Pt;width(s:number):number};deck:(p:Pt)=>number;abutment:{lintel:[number,number]}};
const P=mesh.geometry.getAttribute('position'),COL=mesh.geometry.getAttribute('color');
const all=(hex:number)=>{const c=rgb(hex),out:number[]=[];for(let i=0;i<COL.count;i++)if([0,1,2].every(k=>Math.abs(COL.getComponent(i,k)-c[k]!)<1e-5))out.push(i);return out;};
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
// a girder face's colour after a chunk, at height h over the deck and s m from the north end (WAVERLEY_BRIDGE w34 marks)
const paint=(code:string,h:number,s:number,mark=true)=>{const vars={vPaintStone:mark?[-(h+3)/10,-(10+s)]:[0,0],vViewPosition:[0,0,0],cameraPosition:[s,10+h,0],viewMatrix:I4(),vNormal:[1,0,0],diffuseColor:[.5,.5,.5,1]};
 new Glsl('').run(code,{vars} as never);return (vars.diffuseColor as number[])[2]!/.5;};

test('wave 39 F4: a plain stone band shows under the parapet\'s panels, down to the shadow line over the tan girder',()=>{
 const W=WAVERLEY_BRIDGE,B=WB_BAND_W39,deck=wb.deck;
 assert.equal(W.cornice,B.cornice,'the stone cornice runs down to the band\'s foot');
 assert.ok(B.cornice-B.skin>=.7&&B.cornice-B.skin<=1,`a ${(B.cornice-B.skin).toFixed(2)} m plain band (R-wv2-b: about 0.55 of the parapet's panelled depth)`);
 // the panelled skin keeps its foot at B.skin under the deck
 const skin=[WAVERLEY_PARAPET_SKIN.stone,WAVERLEY_PARAPET_SKIN.lit,WAVERLEY_PARAPET_SKIN.panel,WAVERLEY_PARAPET_SKIN.shade].flatMap(all).map(i=>P.getY(i)-deck([P.getX(i),P.getZ(i)]));
 assert.ok(skin.length>1000&&Math.min(...skin)>-B.skin-.03,`the skin from ${Math.min(...skin).toFixed(2)} m`);
 // the cornice's stone reaches the band's foot, and the tan girder stays at least 1.1 m deep under it
 const stone=all(BRIDGE_COLOURS.panel).map(i=>P.getY(i)-deck([P.getX(i),P.getZ(i)])).filter(h=>h<-.3&&h>-2);
 assert.ok(stone.length>100&&Math.min(...stone)<-B.cornice+.03,`the stone to ${Math.min(...stone).toFixed(2)} m`);
 assert.ok(W.girder+WAVERLEY_GIRDER_PLATE.drop-B.cornice>=1.1,'the tan band under it');
});

test('wave 39 F4: the rust a strip along the plate\'s foot; the plate above it and the band\'s middle clean, the runs faint',()=>{
 const code=bridgeWeatherW34(wb.frame.length),mid:number[]=[];
 for(let s=1.1;s<100;s+=.37)mid.push(paint(code,-2.0,s));
 mid.sort((a,b)=>a-b);
 assert.ok(mid[Math.floor(mid.length*.1)]!>.85,`the band\'s middle (2.0 m under the deck) 10th percentile ${mid[Math.floor(mid.length*.1)]!.toFixed(2)}`);
});

test('wave 39 F4: a span joint over each support, one per support line, each span\'s girder its own tone, by day',()=>{
 const lines=extraFile.waverleyBridgeColumns,st=spanStationsW39(lines,WAVERLEY_FRONT_COLUMN.s);
 assert.equal(st.length,6,'seven spans');
 st.forEach((s,i)=>{assert.ok(Math.abs(s-lines[i]!.s)<=WB_SPANS_W39.near,'at its line');if(WAVERLEY_FRONT_COLUMN.s.some(f=>Math.abs(f-lines[i]!.s)<=WB_SPANS_W39.near))assert.ok(WAVERLEY_FRONT_COLUMN.s.includes(s),'over its pale column');});
 const code=spanJointsW39(st);
 for(const s of st){const j=paint(code,-2.2,s),off=paint(code,-2.2,s+1);assert.ok(j<.45*off,`a dark joint at ${s}: ${j.toFixed(2)} against ${off.toFixed(2)}`);}
 const tones=[...st,wb.frame.length].map((s,i)=>paint(code,-2.2,(i?st[i-1]!:0)+(s-(i?st[i-1]!:0))/2));
 assert.ok(tones.every(t=>Math.abs(t-1)<=WB_SPANS_W39.tone+1e-9)&&Math.max(...tones)-Math.min(...tones)>.03,`span tones ${tones.map(t=>t.toFixed(3))}`);
 assert.equal(paint(code,-1,st[0]!),1,'not on the pale band');assert.equal(paint(code,-2.2,st[0]!,false),1,'not on other paint');
});

test('wave 39 F4: the abutment\'s joints and blocks read at the Mound\'s range, by day; other coursing untouched',()=>{
 const A=WAVERLEY_BRIDGE_ABUTMENT,C=A.course,code=abutmentW39();
 const at=(y:number,x:number,course:number=C)=>{const vars={vPaintStone:[course,0],vViewPosition:[0,0,0],cameraPosition:[x,y,-5],viewMatrix:I4(),vNormal:[0,0,1],diffuseColor:[.5,.5,.5,1]};new Glsl('').run(code,{vars} as never);return (vars.diffuseColor as number[])[0]!/.5;};
 const joint=at(C*3,.7),face=at(C*3.5,.7);
 assert.ok(joint<.75*face,`a bed joint ${joint.toFixed(2)} against its block ${face.toFixed(2)}`);
 const blocks=Array.from({length:12},(_,k)=>at(C*(k+.5),.5));assert.ok(Math.max(...blocks)-Math.min(...blocks)>.06,'blocks in their own tones');
 assert.equal(at(C*3,.7,.64),1,'North Bridge\'s fine coursing keeps its own');
});

test('wave 39 F4: the end pier over the abutment under a deeper cap and shadow line, the Mound\'s only cap there',()=>{
 const E=WAVERLEY_BRIDGE_END,K=WB_ABUTMENT_W39;
 assert.equal(E.capDepth,K.capDepth);
 assert.ok(E.capDepth>=.4,'about 5 px of cap at the Mound\'s 13 px a metre');
 const f=wb.frame,[x0,z0]=f.at(0,0),near=(i:number)=>Math.hypot(P.getX(i)-x0,P.getZ(i)-z0)<4;
 const cap=all(E.cap).filter(near).map(i=>P.getY(i)),shade=all(E.jointColour).filter(near).map(i=>P.getY(i));
 // (the abutment's coping and the bridge's share the cap's stone; the cap's foot is its lowest vertex over the deck, cambered: pass 2)
 const y0=wb.deck(f.at(0,.5)),capLow=Math.min(...cap.filter(y=>y>y0+.5));
 assert.ok(cap.filter(y=>y>y0+.5).some(y=>y>capLow+E.capDepth-.03),'the cap its depth');
 // the shadow line straddles the cap's foot, at least capShadow showing under it
 assert.ok(shade.length>0&&capLow-Math.min(...shade)>=E.capShadow-.02&&Math.max(...shade)>capLow,`its shadow line under it, ${Math.min(...shade).toFixed(2)}-${Math.max(...shade).toFixed(2)} under ${capLow.toFixed(2)}`);
});

test('wave 39 F4: the day chunks in the day program only; the night girder greyed, its lamps\' light down the face, in the night block',()=>{
 const compile=(level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
  const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  (mesh.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return sh.fragmentShader;};
 for(const b of ['waverley-bridge-w39-spans','waverley-abutment-w39','waverley-band-w39']){assert.ok(compile(0).includes(`// ${b}-begin`),`${b} by day`);assert.ok(!compile(.5).includes(`// ${b}-begin`),`${b} not after dark`);}
 const lamp:Pt=[3,4],N=WB_GIRDER_NIGHT_W39;
 const run=(h:number,x:number,level:number,mark=true)=>{const vars={vPaintStone:mark?[-(h+3)/10,-20]:[0,0],uStationLampLevel:level,vStationLampWorld:[x,0,lamp[1]],diffuseColor:[.4,.3,.25,1],direct:[.1,.1,.16],indirect:[.05,.05,.08],totalEmissiveRadiance:[0,0,0]};
  new Glsl('').run(girderNightW39([lamp]).replaceAll('reflectedLight.directDiffuse','direct').replaceAll('reflectedLight.indirectDiffuse','indirect'),{vars} as never);return vars;};
 const lit=run(-1.6,lamp[0],1),far=run(-1.6,lamp[0]+20,1);
 const d=lit.direct as number[];assert.ok(d[2]!<.16*N.moon&&d[2]!<=d[0]!,`less moon, not lavender: ${d.map(v=>v.toFixed(4))}`);
 const e=(v:Record<string,unknown>)=>(v.totalEmissiveRadiance as number[])[0]!;
 assert.ok(e(lit)>.02&&e(far)<.001,`a pool under the lamp (${e(lit).toFixed(3)}), none between (${e(far).toFixed(4)})`);
 // pass 2 (the p1 LAND score: the web's pool 150,110,71, brighter and more orange than the parapet's 124,98,77 over it): no stronger
 // than the parapet's own pool (WAVERLEY_BRIDGE_PARAPET) and greyer than it
 const Q=WAVERLEY_BRIDGE_PARAPET,sat=(c:readonly number[])=>1-Math.min(...c)/Math.max(...c);
 assert.ok(N.gain*Math.max(...N.colour)<=Q.gain*Math.max(...Q.colour),`the web's pool ${N.gain} under the parapet's ${Q.gain}`);
 assert.ok(sat(N.colour)<.6*sat(Q.colour),`a warm grey pool (saturation ${sat(N.colour).toFixed(2)} against ${sat(Q.colour).toFixed(2)})`);
 assert.ok(e(run(-2.7,lamp[0],1))<.6*e(lit),'fading down the face');
 assert.deepEqual(run(-1.6,lamp[0],0).direct,[.1,.1,.16],'by day nothing');assert.deepEqual(run(-1.6,lamp[0],1,false).direct,[.1,.1,.16],'other paint nothing');
});

test('wave 39 F4 pass 2: the pale band a darker, warmer stone than the parapet by day; the whole cornice marked, nothing else',()=>{
 // R-wv2-b MEASURED (pass 2 brief): the band about 165,155,135 under a parapet about 167,163,152: darker, and warmer (blue lowest)
 const t=WB_BAND_W39.tint;assert.ok(t[0]!<1&&t[0]!>t[1]!&&t[1]!>t[2]!,`a darker, warmer tint ${t}`);
 const A=mesh.geometry.getAttribute('paintStone'),flag=WB_BAND_W39.flag,on=(v:number)=>A.getX(v)===0&&Math.abs(A.getY(v)-flag)<1e-6,cornice=rgb(BRIDGE_COLOURS.panel);
 const idx=mesh.geometry.index!;let full=0,mixed=0;
 for(let t3=0;t3<idx.count;t3+=3){const k=[0,1,2].filter(j=>on(idx.getX(t3+j))).length;if(k===3)full++;else if(k)mixed++;}
 assert.ok(full>500&&mixed===0,`${full} whole cornice faces marked, ${mixed} split`);
 for(let v=0;v<A.count;v++)if(on(v))assert.ok([0,1,2].every(k=>Math.abs(COL.getComponent(v,k)-cornice[k]!)<1e-5),'only the cornice\'s stone');
 const vars={vPaintStone:[0,flag],diffuseColor:[.5,.5,.5,1]};new Glsl('').run(bandDayW39(),{vars} as never);
 assert.deepEqual((vars.diffuseColor as number[]).slice(0,3).map(v=>+(v/.5).toFixed(4)),t.map(v=>+v.toFixed(4)),'the band takes the tint');
 const off={vPaintStone:[0,3],diffuseColor:[.5,.5,.5,1]};new Glsl('').run(bandDayW39(),{vars:off} as never);assert.deepEqual(off.diffuseColor,[.5,.5,.5,1],'the day-lift flag untouched');
});

test('wave 39 F4 pass 2: a pale cap course proud along the abutment\'s west face over a dark shadow course, under the deck',()=>{
 const K=WB_COURSE_W39,f=wb.frame,y0=wb.deck(f.at(0,.5)),F=courseFaceW39(f),p0=F.at(0);
 // metres out of the face (square to it: the bridge is skewed to its abutment) and along it from the north end
 const out=(i:number)=>(P.getX(i)-p0[0])*F.out[0]+(P.getZ(i)-p0[1])*F.out[2],along=(i:number)=>(P.getX(i)-p0[0])*F.ax[0]+(P.getZ(i)-p0[1])*F.ax[2];
 // the face itself: the abutment's string course stands on it, 0.12 m proud
 const str=all(BRIDGE_COLOURS.coping).filter(i=>{const h=y0-P.getY(i);return h>.3&&h<.62&&Math.abs(along(i)+3)<1.6;});
 assert.ok(str.length&&Math.abs(Math.max(...str.map(out))-WAVERLEY_BRIDGE_ABUTMENT.string[2]!)<.03,`the string course ${Math.max(...str.map(out)).toFixed(2)} m out of the face`);
 const course=(hex:number,top:number,bot:number,proud:number)=>{const vs=all(hex);
  assert.ok(vs.length===8*3&&vs.every(i=>{const h=y0-P.getY(i);return h>top-.01&&h<bot+.01;}),`the ${hex.toString(16)} course, ${vs.length} vertices, ${top}-${bot} m under the deck`);
  assert.ok(Math.abs(Math.max(...vs.map(out))-proud)<.01&&Math.abs(Math.min(...vs.map(out))+.05)<.01,`${Math.max(...vs.map(out)).toFixed(2)} m out, ${proud} past the face`);
  const len=Math.hypot(F.at(1)[0]-p0[0],F.at(1)[1]-p0[1]),al=vs.map(along);
  assert.ok(Math.abs(Math.min(...al)-K.along[0]!*len)<.02&&Math.abs(Math.max(...al)-K.along[1]!*len)<.02,`along ${Math.min(...al).toFixed(2)} to ${Math.max(...al).toFixed(2)} m`);};
 course(K.colour,K.lip[0]!,K.lip[1]!,K.proud);course(K.shadow,K.shade[0]!,K.shade[1]!,K.shadeProud);
 assert.ok(K.lip[1]!<K.shade[0]!&&K.proud>K.shadeProud&&K.proud>WAVERLEY_BRIDGE_ABUTMENT.string[2]!,'the lip over the shadow, the furthest out');
 assert.ok(rgb(K.colour)[0]!>3*rgb(K.shadow)[0]!,'a pale lip, a dark shadow');
});
