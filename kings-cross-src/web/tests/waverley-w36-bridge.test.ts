// Wave 36 bridge (frontage baselines a0968d69, F3): North Bridge's ribs a continuous pale plate, its paint less saturated, festoons on
// its frieze, the near parapet worn and riveted and the far parapet resolved to its mean (waverley-bridges-w36.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {BRIDGE_COLOURS,NORTH_ARCADE_BACK,NORTH_IRONWORK,NORTH_PARAPET} from '../src/waverley-frontage-bridges.ts';
import {NORTH_RIB_PLATES} from '../src/waverley-bridges-w29.ts';
import {NORTH_LAYOUT_W36,NORTH_PARAPET_W36,NORTH_SWAG_W36,northBridgeW36} from '../src/waverley-bridges-w36.ts';
import {rgb} from '../src/materials.ts';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const hls=(hex:number)=>{const c=new THREE.Color(hex),o={h:0,s:0,l:0};c.getHSL(o,THREE.SRGBColorSpace);return o;};
const C={...NORTH_PARAPET,coping:0xeee8d6,band:NORTH_IRONWORK.band};
const glsl=northBridgeW36(C);
/** Run the chunk on one fragment: a vertex of `hex` at `u` m along a bay of `bay` m, `h` m over the deck, a pixel `width` m wide. */
const shade=(hex:number,u:number,h:number,width:number,bay=3,normal=[1,0,0])=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=width;
 try{const c=rgb(hex),vars={vPaintStone:[-.1-.1*u,1000+10*Math.round(bay*100)+h],vColor:c,vNormal:normal,vViewPosition:[0,0,0],cameraPosition:[u,h,0],
  viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),diffuseColor:[...c,1]};
  new Glsl('').run(glsl,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};

test('wave 36 F3: the ribs a continuous pale plate, the parapet blue, frieze and arcade backs less saturated',()=>{
 assert.ok(luma(rgb(NORTH_RIB_PLATES.alt))>.95*luma(rgb(BRIDGE_COLOURS.cream)),'the alternate plates within 5 % of the web');
 assert.ok(luma(rgb(NORTH_RIB_PLATES.strap))>.55*luma(rgb(NORTH_RIB_PLATES.alt)),'the straps a soft joint, not a dark band');
 const f=hls(NORTH_PARAPET.frame);assert.ok(f.s<.32&&Math.abs(f.h*360-212)<4,`the frame hue ${(f.h*360).toFixed(0)}, saturation ${f.s.toFixed(2)} (R-wv1-a 212)`);
 assert.ok(hls(NORTH_IRONWORK.band).s<.12&&hls(NORTH_ARCADE_BACK.colour).s<.12,'the frieze and arcade backs grey-blue, not navy');
});

test('wave 36 F3: every frieze band and parapet vertex carries its bay mark; nothing else does',()=>{
 const g=mesh.geometry,a=g.getAttribute('paintStone'),c=g.getAttribute('color'),band=rgb(NORTH_IRONWORK.band);
 let frieze=0,parapet=0;
 for(let i=0;i<a.count;i++){if(a.getY(i)<=500)continue;
  const u=-10*(a.getX(i)+.1),cm=Math.floor((a.getY(i)-995)/10),bay=cm/100,h=a.getY(i)-1000-10*cm;
  assert.ok(a.getX(i)<-.099&&a.getX(i)>-.5,'clear of the other marks');
  assert.ok(u>=-1e-3&&u<=bay+.006&&bay>2.5&&bay<3.2,`${u} along a ${bay} m bay`);
  if(h<-.1){frieze++;assert.ok([c.getX(i),c.getY(i),c.getZ(i)].every((v,k)=>Math.abs(v-band[k]!)<1e-6),'only the band');}else{parapet++;assert.ok(h<=1.11,'within the parapet');}}
 assert.ok(frieze>=4*120&&parapet>15000,`${frieze} frieze, ${parapet} parapet vertices`);
});

test('wave 36 F3: festoons hang between the paterae on the frieze band, resolved to their mean far off',()=>{
 const b=NORTH_IRONWORK.band,W=NORTH_SWAG_W36,swag=luma(rgb(W.colour)),plain=luma(rgb(b));
 const mid=shade(b,.5*2.65,W.top-W.sag,.002,2.65),edge=shade(b,.5*2.65,W.top-W.sag+.15,.002,2.65),ends=shade(b,.25*2.65,W.top-W.sag,.002,2.65);
 assert.ok(Math.abs(luma(mid)-swag)<1e-3,'the festoon at its lowest, mid-bay');
 assert.ok(Math.abs(luma(edge)-plain)<1e-3&&Math.abs(luma(ends)-plain)<1e-3,'the band above it, and under the patera');
 const far=[0,.3,.6,.9,1.2].map(u=>luma(shade(b,u,W.top-W.sag,.2,2.65)));
 assert.ok(far.every(v=>Math.abs(v-far[0]!)<1e-6)&&far[0]!>plain&&far[0]!<swag,'far off an even mean');
});

test('wave 36 F3: far off the parapet\'s layers take one mean, so no red, white or blue specks; close up they keep their paint',()=>{
 const layers=[NORTH_PARAPET.frame,NORTH_PARAPET.border,NORTH_PARAPET.red,NORTH_PARAPET.panel];
 const far=layers.map(hex=>shade(hex,1.5,.5,.15));
 for(const v of far)assert.ok(v.every((x,k)=>Math.abs(x-far[0]![k]!)<1e-6),'one colour');
 const near=layers.map(hex=>shade(hex,1.5,.5,.03));
 for(const [i,v] of near.entries())assert.ok(v.every((x,k)=>Math.abs(x-rgb(layers[i]!)[k]!)<.02),'their own at F3\'s near parapet');
 assert.deepEqual(shade(0xeee8d6,1.0,1.05,.15),rgb(0xeee8d6),'the coping keeps its cream');
});

test('wave 36 F3: the near parapet: a sunk panel, rivets, chips, a jointed coping and grime, none of it far off',()=>{
 const L=NORTH_LAYOUT_W36,K=NORTH_PARAPET_W36,P=NORTH_PARAPET,fine=.002;
 assert.ok(luma(shade(P.panel,L.panel+.005,.5,fine))<.8*luma(shade(P.panel,1.5,.5,fine)),'the panel\'s edge in shadow');
 const row=K.rivetRows[0]!,at=6*K.rivetPitch+K.rivetPitch/2;
 assert.ok(luma(shade(P.frame,at,row+.006,fine))>1.1*luma(rgb(P.frame))&&luma(shade(P.frame,at,row-.006,fine))<.9*luma(rgb(P.frame)),'a rivet lit on top');
 let chips=0;for(let u=.2;u<2.8;u+=.026)for(let h=.46;h<.78;h+=.026)if(luma(shade(P.frame,u,h,fine))<.97*luma(rgb(P.frame))&&Math.abs(h-row)>.02&&Math.abs(h-K.rivetRows[1]!)>.02)chips++;
 assert.ok(chips>4&&chips<120,`${chips} chipped samples of about 1250: a few crisp chips`);
 {const c=[...Array(4000).keys()].map(i=>shade(P.frame,.2+(i%80)*.0325,.46+Math.floor(i/80)*.0058,fine)).filter(v=>luma(v)<.97*luma(rgb(P.frame)));assert.ok(c.length>0&&c.every(v=>luma(v)<.6*luma(rgb(P.frame))),`${c.length} chip samples, dark primer, not pale blots`);}
 assert.ok(luma(shade(0xeee8d6,1.5,1.05,fine))<.7*luma(rgb(0xeee8d6)),'the coping jointed mid-bay');
 assert.ok(Math.abs(luma(shade(0xeee8d6,.9,1.05,fine))/luma(rgb(0xeee8d6))-1)<=NORTH_PARAPET_W36.copeTone+1e-6,'not between, only its stone\'s tone');
 assert.notEqual(luma(shade(0xeee8d6,.9,1.05,fine)).toFixed(4),luma(shade(0xeee8d6,2.2,1.05,fine)).toFixed(4),'each coping stone its own tone');
 assert.ok(luma(shade(P.frame,.08,.15,fine))<.9*luma(shade(P.frame,.08,.6,fine)),'grime at the foot');
 for(const [u,h] of [[L.panel+.005,.5],[at,row+.006],[1.5,.15]] as const)assert.deepEqual(shade(P.frame,u,h,.04).map(v=>+v.toFixed(5)),rgb(P.frame).map(v=>+v.toFixed(5)),'none of it at F3 distance');
});

test('wave 36 F3: the frontage paint\'s day program carries the chunk',()=>{
 const m=mesh.material as THREE.MeshLambertMaterial,s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(s as never,undefined as never);
 assert.ok(s.fragmentShader.includes('north-bridge-w36-begin'),'by day');
});
