// Wave 8 frontage (F6, F3, F4, F2 and night): a weathered grey-buff Balmoral stone in place of the saturated mustard; North Bridge's
// frieze as dark panels with low-contrast ornament, a springing course on the piers; Waverley Bridge's columns slim, the stiffeners
// stronger; larger bartizans under taller ogee caps; the North Bridge corner turret's night envelope at half strength.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {NIGHT_EXPOSURE} from '../../core/daylight.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {NORTH_BRIDGE,NORTH_IRONWORK,NORTH_PIER,WAVERLEY_BRIDGE} from '../src/waverley-frontage-bridges.ts';
import {rgb} from '../src/materials.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {acesFilmic,toSrgb,type V3} from './aces.ts';
import {Glsl} from './glsl.ts';

type Pt=[number,number];
const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const T=BALMORAL_LEVELS.tower,{centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as Pt));
type V={x:number;y:number;z:number;c:number[]};
const verts=(name:string):V[]=>{const m=built.group.getObjectByName(name) as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),out:V[]=[];const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
const paint=verts('waverley-frontage-structure');
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};
const srgb=(h:number)=>[h>>16&255,h>>8&255,h&255];
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;

test('wave 8 F6: the Balmoral walling a weathered grey-buff, not saturated mustard, under paler dressings (R-wv2-b)',()=>{
 // R-wv2-b MEASURED (in memory): the sunlit west face about (160,139,118), the north face (144,129,113): saturation about 0.25
 const [r,g,b]=srgb(BALMORAL_COLOURS.stone);
 assert.ok((r!-b!)/r!<=.3,`saturation ${((r!-b!)/r!).toFixed(2)} (main's 0xb2966c: 0.39)`);
 assert.ok(g!/r!>=.85&&g!/r!<=.92&&b!/r!>=.7&&b!/r!<=.8,`g/r ${(g!/r!).toFixed(2)}, b/r ${(b!/r!).toFixed(2)}`);
 // Re-pinned (wave 10, F1/F6, the frontage baseline 9ae434f3: the pale grey freestone dressings, 1.3x or more, read as painted trim on
 // brick; R-wv2-a2, R-wv2-b: the same sandstone, at most slightly lighter): the dressings 1.05-1.25x the walling's sRGB luma, their
 // saturation within 0.05 of the walling's
 const d=srgb(BALMORAL_COLOURS.cornice),sat=(c:number[])=>(c[0]!-c[2]!)/c[0]!;
 assert.ok(luma(d)>=1.05*luma([r!,g!,b!])&&luma(d)<=1.25*luma([r!,g!,b!])&&Math.abs(sat(d)-sat([r!,g!,b!]))<=.05,'dressings in the walling sandstone, slightly lighter');
});

test('wave 8 F3: North Bridge\'s frieze is dark panels framed by stiles, its lozenges a low-contrast step over the panel (R-wv1-a)',()=>{
 const band=rgb(NORTH_IRONWORK.band),loz=rgb(NORTH_IRONWORK.lozengeColour),stile=rgb(NORTH_IRONWORK.stileColour);
 assert.ok(luma(band)<.035,`a dark panel, linear luma ${luma(band).toFixed(3)}`);
 assert.ok(luma(loz)>luma(band)&&luma(loz)<3*luma(band)&&luma(loz)<.12,`the lozenges ${luma(loz).toFixed(3)} over the panel's ${luma(band).toFixed(3)} (main's cream: 0.43)`);
 assert.ok(luma(stile)>luma(band)&&luma(stile)<.1,'stiles a step over the panel');
 const nb=frontage.northBridge,stiles=paint.slice(0,nb.archEnd).filter(q=>is(q,NORTH_IRONWORK.stileColour)).length,bays=Math.round(2*nb.frame.length/2.65);
 assert.ok(stiles>=8*bays*.9,`${stiles} stile vertices for about ${bays} bays`);
});

test('wave 8 F3: every pier carries a pale springing course under the outer rib\'s springing, prouder than the shaft',()=>{
 const nb=frontage.northBridge;
 for(const [k,pier] of (nb.piers as {vertices:readonly [number,number];caps:{deck:number}[]}[]).entries()){
  for(const c of pier.caps){const ys=c.deck-NORTH_BRIDGE.deckDepth-NORTH_BRIDGE.rise;
   const course=paint.slice(pier.vertices[0],pier.vertices[1]).filter(q=>is(q,NORTH_PIER.springCourse));
   assert.ok(course.some(q=>Math.abs(q.y-ys)<.3)&&course.some(q=>Math.abs(q.y-(ys-NORTH_PIER.springDepth))<.3),`pier ${k}: a course at ${ys.toFixed(1)}`);}
 }
 assert.ok(luma(rgb(NORTH_PIER.springCourse))>luma(rgb(NORTH_PIER.dressing)),'paler than the impost dressing');
});

test('wave 8 F4: Waverley Bridge\'s columns slim (front 0.165 m, rear 0.1 m to the facets on the shaft); stiffeners 0.28 m wide',()=>{
 const wb=frontage.waverleyBridge,f=wb.frame,cols=wb.columns as {x:number;z:number;bottom:number;top:number}[];
 const p=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry.getAttribute('position');
 const w0=f.at(0,0),w1=f.at(0,1),ax=[w1[0]-w0[0],w1[1]-w0[1]],l=Math.hypot(ax[0]!,ax[1]!);
 let front=0,rear=0;
 for(const cl of cols){let r=0;
  // the shaft's own vertices: its foot and neck rings, between the base mouldings and the cap (as the wave-4 facet test)
  for(let i=0;i<p.count;i++){if(p.getY(i)<=cl.bottom+.9||p.getY(i)>=cl.top-.42)continue;const d=Math.hypot(p.getX(i)-cl.x,p.getZ(i)-cl.z);if(d<.5)r=Math.max(r,d);}
  if(r>.11)front++;else rear++;
  assert.ok(r>0&&r<=.165,`a shaft ${r.toFixed(2)} m to its facets (main's 0.25)`);}
 assert.ok(front>=6&&rear>=2*front,`${front} front and ${rear} slimmer rear columns`);void l;
 assert.ok(WAVERLEY_BRIDGE.stiffener.half>=.14&&WAVERLEY_BRIDGE.stiffener.proud>=.1,'wider, prouder stiffeners');
});

test('wave 8 F2: the bartizans under ogee caps 2.35 m tall, the points still a metre under the bell',()=>{
 for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const ax=[centre[0]+along[0]*s!*(half[0]-.3)+back[0]*t!*(half[1]-.3),centre[1]+along[2]*s!*(half[0]-.3)+back[2]*t!*(half[1]-.3)];
  const cap=paint.filter(q=>is(q,BALMORAL_COLOURS.stone)&&Math.hypot(q.x-ax[0]!,q.z-ax[1]!)<1.2&&q.y>=P+T.turret-1e-3);
  const tall=Math.max(...cap.map(q=>q.y))-(P+T.turret);
  // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the points under the dome's mid-height (were a metre under the old bell's foot)
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): small stone caps, about the clock heads' height, for the lead onions; 1.7 m or more (was 2.95 m)
  assert.ok(tall>=1.7&&P+T.turret+tall<=P+T.cornice+.5*(T.dome-T.cornice)+1e-6,`a cap ${tall.toFixed(2)} m tall with its point`);
 }
});

const display=(c:number[])=>toSrgb(acesFilmic(c as unknown as V3,NIGHT_EXPOSURE)).map(v=>v*255);
const block=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;
test('wave 8 night: the North Bridge corner turret\'s drum no longer outshines the floodlit wall (luma at most 150, main\'s 177)',()=>{
 const undo=lightWaverleyNight(built.group,.60),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const m=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).material as THREE.Material;
  const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);
  const run=new Glsl('').snippet(block(s.fragmentShader,'balmoral-trim')),stone=rgb(BALMORAL_COLOURS.stone);
  // night-lighting-round37's eastDrum sample: the drum's face at 27.45 m
  const vars:Record<string,any>={vStationLampWorld:[74,P+27.45,-136],vStationLampNormal:[.96,0,-.27],diffuseColor:[...stone,1],vColor:[...stone],
   vBalmoralTrimUv:[.5,.5],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};run({vars});
  const l=luma(display((vars.totalEmissiveRadiance as number[]).map((c,i)=>c+stone[i]!*.025)));
  assert.ok(l<=150,`the drum at luma ${l.toFixed(0)}`);
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

test('wave 8 fix F6: the facade soot is drawn per bay in the day program (hashed on the bay index), not repeated in the one-bay tile',()=>{
 const m=(built.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh).material as THREE.Material;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);
 const w=block(s.fragmentShader,'balmoral-weathering');
 assert.ok(s.fragmentShader.indexOf('balmoral-weathering-begin')>s.fragmentShader.indexOf('#include <map_fragment>'),'after the map is sampled');
 assert.match(w,/floor\(vMapUv\.x\)/,'keyed on the bay');
 assert.match(m.customProgramCacheKey(),/waverley-balmoral-weathering/);
});
