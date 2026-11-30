// Wave 17 city (C2): the w16 p2 landing scorer's ranked gaps on the Scott Monument: the upper stages lifted by the way each face
// turns (the official view's shaded west faces up, the roof view's lit top tier down), a slimmer spire with its finial, slender head
// pinnacles, and Steell's statue seated with its shaded faces toned. Written against names that may not exist before the change
// (read through the module namespace), so it runs (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks,scottSoot,SCOTT_TIERS,SCOTT_SPIRE,SCOTT_PINNACLE} from '../src/waverley-city.ts';
import {SCOTT_FACES} from '../src/waverley-city-monuments.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
type Facing={west:number;south:number;top:number;east:number};
const program=(m:THREE.Material)=>{const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s;};
const spireCentre=()=>{const r=cityData.scott.parts.find(p=>p.id===SCOTT_SPIRE)!.ring;return r.reduce((a,q)=>[a[0]+q[0]/r.length,a[1]+q[1]/r.length],[0,0]);};

test('W17 C2: by day the stone over the canopy is lifted by its facing: west (and a little south) up, the last stages\' tops and east faces down; 1 after dark',()=>{
 const F=(City as unknown as {SCOTT_FACING?:Facing}).SCOTT_FACING;assert.ok(F,'SCOTT_FACING');
 assert.ok(F.west>=3&&F.south>0&&F.south<.5&&F.top<1&&F.east<1,JSON.stringify(F));
 const plain=program(scottSoot(new THREE.MeshLambertMaterial()));
 assert.ok(!plain.vertexShader.includes('vScottN')&&!plain.fragmentShader.includes('vScottN'),'no facing lift without the canopy range');
 const s=program((scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:15,to:38,fade:46,tip:52})),f=(v:number)=>v.toFixed(3);
 assert.match(s.vertexShader,/vScottN = normalize\( mat3\( modelMatrix \) \* objectNormal \);/);
 assert.ok(s.fragmentShader.includes(`mix( 1.0, ${f(F.west)}, clamp( - n.x + ${f(F.south)} * n.z, 0.0, 1.0 ) )`),'west-facing lift');
 assert.ok(s.fragmentShader.includes(`mix( 1.0, ${f(F.top)}, hi * clamp( n.y, 0.0, 1.0 ) ) * mix( 1.0, ${f(F.east)}, hi * clamp( n.x, 0.0, 1.0 ) )`),'tops and east faces over the last stages');
 assert.ok(s.fragmentShader.includes('float hi = smoothstep( 38.000, 46.000, vScottW.y );'),'from the second tier\'s top to the third\'s');
 assert.ok(s.fragmentShader.includes('diffuseColor.rgb *= mix( mix( 1.0, k, smoothstep( 15.000, 38.000, vScottW.y ) ), 1.0, clamp( uScottNight, 0.0, 1.0 ) );'),'over the canopy, gated on the night level');
});

test('W17 C2: the spire rises slimmer off a ledge on the last tier, its finial collared near the OSM top; the head pinnacles slender',()=>{
 const T=(City as unknown as {SCOTT_TIP?:{scale:number;collars:readonly (readonly [number,number,number])[]}}).SCOTT_TIP;assert.ok(T,'SCOTT_TIP');
 assert.ok(T.scale<=SCOTT_TIERS.at(-1)!.scale*.8,`spire scale ${T.scale}`);
 assert.ok(SCOTT_PINNACLE.side<=.65&&SCOTT_PINNACLE.height/SCOTT_PINNACLE.side>=9,`head pinnacle ${SCOTT_PINNACLE.side} x ${SCOTT_PINNACLE.height}`);
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),k=spireCentre(),top=61.11;
  // each collar: lit-stone corners at its top, out past the pyramid's own half-width there, within a metre of the axis
  for(const [d,w,h]of T.collars){let n=0;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i)-k[0],p.getZ(i)-k[1]);
   if(Math.abs(p.getY(i)-(top-d+h))<1e-4&&Math.abs(c.getX(i)-SCOTT_FACES.lit)<1e-6&&r<1&&r>w/2)n++;}
   assert.ok(n>=4,`collar ${d} m under the top: ${n} corners`);}
  // the lesser pinnacles now stand on the last tier's ledge too: corners just over its top, between the spire's foot and the tier's edge
  const yt=SCOTT_TIERS.at(-1)!.top;let lesser=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-(yt+.4))<1e-4)lesser++;
  assert.ok(lesser>=8*4,`${lesser} lesser-pinnacle corners on the last ledge`);
 }finally{built.dispose();}
});

test('W17 C2: Steell\'s statue sits: its lap overhangs its shins and reaches south of the torso; its tops and sunward faces are shaded marble',()=>{
 const S=(Mon as unknown as {SCOTT_STATUE?:{face:readonly number[];stone:number}}).SCOTT_STATUE;assert.ok(S,'SCOTT_STATUE');
 assert.ok(S.face[0]<=.5&&S.face[1]<1&&S.face[3]===1&&S.stone<1,JSON.stringify(S));
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),k=spireCentre(),mb=SCOTT_FACES.marble[0];
  // the figure's full-tone marble (west and north faces): its southernmost reach by height band over the plinth
  const plinth=cityData.scott.parts.find(q=>q.id==='way/445166835')!.height;
  const reach=(y0:number,y1:number)=>{let z=-Infinity;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>y0&&y<y1&&Math.abs(c.getX(i)-mb)<1e-4&&Math.hypot(p.getX(i)-k[0],p.getZ(i)-k[1])<2.5)z=Math.max(z,p.getZ(i)-k[1]);}return z;};
  const ys=plinth+2.45;
  assert.ok(reach(ys+.65,ys+1.15)>reach(ys+.05,ys+.55)+.1,'the knees overhang the shins');
  assert.ok(reach(ys+.65,ys+1.15)>reach(ys+1.3,ys+2.6)+.5,'the lap reaches well south of the torso');
  // its tops are at most half the marble's tone (no sunlit white speck from the overview)
  let tops=0,bright=0;const n=m.geometry.getAttribute('normal');
  for(let i=0;i<p.count;i++)if(n.getY(i)>.99&&p.getY(i)>ys&&p.getY(i)<ys+3.5&&Math.hypot(p.getX(i)-k[0],p.getZ(i)-k[1])<2){tops++;if(c.getX(i)>mb*.5)bright++;}
  assert.ok(tops>=4*5&&bright===0,`${tops} top corners, ${bright} at over half the marble`);
 }finally{built.dispose();}
});
