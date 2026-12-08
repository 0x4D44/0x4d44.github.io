// Wave 51 Balmoral shopfronts (F1, F5 night; both frontage baselines 53eef0fc): each shop framed in its own paint with a recessed door bay,
// a sign panel and consoles by day; after dark its fascia a warm lamp-lit board (not a saturated strip) and its glass warm, never cool.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W37,balmoralStone37} from '../src/waverley-frontage-w37.ts';
import {BALMORAL_W51_SHOP as S} from '../src/waverley-shopfronts-w51.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const ne=(frontage.hotel as {corners:{ne:number[]}}).corners.ne,shops=frontage.shops as number[];
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const T=BALMORAL_LEVELS,span=T.below+T.cornice,W=BALMORAL_W37.shop,h=W.half,fy=(W.fascia[0]+W.fascia[1])/2;
const day=balmoralStone37('1.0','facade',{P,ne,tile:T,lead:rgb(BALMORAL_COLOURS.lead),shops}).split('// balmoral-stone-37-begin')[1]!.split('// balmoral-stone-37-end')[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const at=[ne[0]!-8,P+2,ne[1]!],stone=[.2,.16,.12],em0=[.1,.12,.15];
/** the day block at `u` m across bay `bay` (from its centre), `y` m over the street: [albedo, emission] */
const runDay=(u:number,y:number,bay=shops[0]!)=>{DERIVATIVES.width=.002;
 const vars:Record<string,Value>={diffuseColor:[...stone,1],totalEmissiveRadiance:[...em0],vColor:[...stone],vMapUv:[bay+.5+u/T.bay,(y+T.below)/span],vNormal:[0,0,-1],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[...at],vViewPosition:[0,0,0],sky:[.7,.7,.7]};
 new Glsl('').run(day,{vars});return [(vars.diffuseColor as number[]).slice(0,3),vars.totalEmissiveRadiance as number[]] as const;};

/** a bay's layout (BALMORAL_W51_SHOP.side): the door's centre (m from the bay's centre), a display point and its mullion, the transom */
const layout=(b:number)=>{const lay=(b+1)%3,side=lay===0?0:lay===2?1:-1;
 return {side,dc:side*S.side,gu:side?-side*.95:.81,mu:side?-side*S.split:(S.door+S.reveal+h-S.pilaster)/2,rev:side*S.side+(side?-side:1)*(S.door+S.reveal/2),tr:S.transom[side?1:0]};};

test('wave 51 F1: each shop framed - painted pilasters, a recessed door bay, mullions, a raised stallriser, a sign panel, pale consoles',()=>{
 assert.ok(shops.length>=4,`shops (${shops})`);
 for(const bay of shops){const L=layout(bay);
  const [pil,pilE]=runDay(h-.1,2.2,bay),[glass,glassE]=runDay(L.gu,2.2,bay),[mul]=runDay(L.mu,2.2,bay),[bar]=runDay(L.gu,L.tr,bay);
  assert.ok(luma(pil)>1.5*luma(glass)&&luma(pilE)===0,`bay ${bay}: a painted pilaster beside the glass (${luma(pil).toFixed(3)} vs ${luma(glass).toFixed(3)})`);
  assert.deepEqual(mul,pil,`bay ${bay}: the mullion in the shop's paint`);
  assert.deepEqual(bar,pil,`bay ${bay}: the transom bar at ${L.tr} m in the shop's paint`);
  assert.ok(luma(glassE)>.02,`bay ${bay}: the display glass still glazed`);
  const [ris,risE]=runDay(L.gu,1.6,bay);
  assert.ok(luma(ris)<.06&&luma(ris)>0&&luma(risE)===0,`bay ${bay}: the stallriser raised over the street the view sees`);
  const [rev,revE]=runDay(L.rev,2.0,bay),[,doorE]=runDay(L.dc,2.2,bay),[kick]=runDay(L.dc,.3,bay);
  assert.ok(luma(rev)<.015&&luma(revE)===0,`bay ${bay}: a dark reveal at the door bay`);
  assert.ok(luma(doorE)>0&&luma(doorE)<.7*luma(glassE),`bay ${bay}: the door's glass dimmer, set back`);
  assert.ok(luma(kick)<.06&&luma(kick)>0,`bay ${bay}: the door's kick panel`);
  const [border]=runDay(0,W.fascia[0]+.08,bay),[panel]=runDay(0,fy,bay),[con]=runDay(h-.1,fy,bay);
  assert.ok(luma(panel)<.4*luma(border)&&luma(panel)<.08,`bay ${bay}: a darker sign panel in the painted fascia`);
  for(const u of [-1.2,-.4,.3,1.2])assert.deepEqual(runDay(u,fy,bay)[0],panel,`bay ${bay}: the panel blank, no lettering`);
  assert.ok(luma(con)>1.4*luma(border),`bay ${bay}: a pale console closing the fascia`);
 }
 // the shops' doors in at least two places, found from the glass (the dimmest of the three door places is the door)
 const doors=new Set(shops.map(b=>[-S.side,0,S.side].map(u=>luma(runDay(u,2.2,b)[1])).reduce((k,v,i,a)=>v<a[k]!?i:k,0)));
 assert.ok(doors.size>=2,`doors in ${doors.size} places`);
 assert.ok(new Set(shops.map(b=>runDay(h-.1,2.2,b)[0].map(v=>v.toFixed(3)).join())).size>=3,'the shops in at least three paints');
 assert.deepEqual(runDay(.81,2.2,shops[0]!-3)[1],em0,'not in another bay');
});

const programs=(name:string)=>{const m=(built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 return (level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  try{m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}};};

test('wave 51 night: the fascias warm lamp-lit boards with a lit sign panel, the display glass warm in every shop, the door dimmer',()=>{
 const undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const code=programs('waverley-balmoral-facade')(0).split('// balmoral-shop-37-night-begin')[1]!.split('// balmoral-shop-37-night-end')[0]!.replace(/^\s*#.*$/gm,'');
  const wall=[.02,.015,.012];
  const run=(u:number,y:number,b:number,level=1)=>{DERIVATIVES.width=.002;const vars:Record<string,Value>={diffuseColor:[.2,.16,.12,1],totalEmissiveRadiance:[...wall],vMapUv:[b+.5+u/T.bay,(y+T.below)/span],vNormal:[0,0,-1],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),uStationLampLevel:level};
   new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
  const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
  for(const b of shops){
   const Lb=layout(b),border=run(0,W.fascia[0]+.08,b),panel=run(0,fy,b),door=run(Lb.dc,2.2,b);
   assert.ok(border[0]!>=border[1]!&&border[1]!>=border[2]!&&sat(border)<.65&&luma(border)>.015&&luma(border)<.05,`bay ${b}: the fascia a warm dim board, not a paint strip (${border.map(v=>v.toFixed(3))})`);
   assert.ok(luma(panel)>1.4*luma(border),`bay ${b}: its sign panel lit`);
   // the sign body lit in its own day paint's colour (the day fascia border is that paint times BALMORAL_W51_SHOP.panel.border)
   const [paint]=runDay(0,W.fascia[0]+.08,b),dir=(c:readonly number[])=>c.map(v=>v/luma(c));
   dir(panel).forEach((v,i)=>assert.ok(Math.abs(v-dir(paint)[i]!)<.05,`bay ${b}: the sign its paint's colour (${dir(panel).map(x=>x.toFixed(2))} vs ${dir(paint).map(x=>x.toFixed(2))})`));
   const pHi=W.fascia[1]-S.panel.inset[1]-.03,pLo=W.fascia[0]+S.panel.inset[0]+.03;
   assert.ok(luma(run(0,pHi,b))>1.5*luma(run(0,pLo,b)),`bay ${b}: the sign lit from a trough at its head`);
   // the interior's stands (shopInterior38) shade some points: every lit point warm, the brightest bright
   const lights=[-1.3,-1.22,-.8,-.72,-.4,.4,.72,.8,1.22,1.3].filter(u=>Math.abs(u-Lb.dc)>.72&&Math.abs(Math.abs(u)-Math.abs(Lb.mu))>.15).flatMap(u=>[2.0,2.2,2.4].map(y=>run(u,y,b)));
   assert.ok(lights.length>=12,'display points sampled');
   for(const g of lights)assert.ok(g[0]!>2*g[2]!,`bay ${b}: the display glass warm, never cool (${g.map(v=>v.toFixed(3))})`);
   assert.ok(Math.max(...lights.map(luma))>.1,`bay ${b}: the display lit`);
   assert.ok(luma(door)>0&&luma(door)<.7*Math.max(...lights.map(luma)),`bay ${b}: the door's glass dimmer`);
   assert.ok(luma(run(h-.1,1.5,b))<.005,`bay ${b}: the pilaster dark`);
  }
  assert.ok(luma(run(h-.1,fy,shops[0]!))>=luma(wall)-1e-6,'the consoles keep the stone\'s light');
  assert.deepEqual(run(0,fy,shops[0]!,0),wall,'not before dark');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});
