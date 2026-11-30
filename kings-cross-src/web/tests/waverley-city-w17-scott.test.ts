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
type Facing={west:number;top:number;east:number;walk:readonly number[];course:number;reach:readonly number[];evenness?:number;even?:readonly number[]};
const program=(m:THREE.Material)=>{const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s;};
const spireCentre=()=>{const r=cityData.scott.parts.find(p=>p.id===SCOTT_SPIRE)!.ring;return r.reduce((a,q)=>[a[0]+q[0]/r.length,a[1]+q[1]/r.length],[0,0]);};

test('W17 C2: by day the stone over the canopy takes more sky and bounce on every upright face not turned east; the last walk\'s tops and east faces down; 1 after dark',()=>{
 const F=(City as unknown as {SCOTT_FACING?:Facing}).SCOTT_FACING;assert.ok(F,'SCOTT_FACING');
 // p5 (w17 p2 scorer: the west face lit brighter than the sunlit south, the light flipped at the gallery line): the same lift on west
 // and south faces, so the sun keeps the south the lighter; no `south` share any more
 assert.ok(F.west>1&&F.west<3&&!('south' in F)&&F.top<1&&F.east<1,JSON.stringify(F));
 const plain=program(scottSoot(new THREE.MeshLambertMaterial()));
 assert.ok(!plain.vertexShader.includes('vScottN')&&!plain.fragmentShader.includes('vScottN'),'no facing lift without the canopy range');
 const s=program((scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:15,to:38,fade:46,tip:52})),f=(v:number)=>v.toFixed(3);
 assert.match(s.vertexShader,/vScottN = normalize\( mat3\( modelMatrix \) \* objectNormal \);/);
 const F2=F as Facing&{bounce:readonly number[]};assert.ok(F2.bounce[0]>=F2.bounce[2],'a warm bounce');
 assert.ok(s.fragmentShader.includes(`float scottDay = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) ) * smoothstep( 15.000, 38.000, vScottW.y ), scottHi = smoothstep( 38.000, 46.000, vScottW.y ) * ( 1.0 - smoothstep( ${f(46+F.walk[0])}, ${f(46+F.walk[1])}, vScottW.y ) );`),'over the canopy, gated on the night level; the darkening from the second tier\'s top round the last walk only (p5: the spire tip a black cap from the roof view)');
 assert.ok(s.fragmentShader.includes(`mix( 1.0, ${f(F.top)}, scottHi * clamp( scottN.y, 0.0, 1.0 ) ) * mix( 1.0, ${f(F.east)}, scottHi * clamp( scottN.x, 0.0, 1.0 ) ), scottDay )`),'tops and east faces over the last stages');
 assert.ok(s.fragmentShader.includes(`vec3( ${F2.bounce.map(v=>f(v*F.west)).join(', ')} ), scottDay * clamp( 1.0 - scottN.x, 0.0, 1.0 ) * ( 1.0 - clamp( scottN.y, 0.0, 1.0 ) ) )`),'sky and bounce on the upright faces not turned east');
 // the lift is on the sky and bounce light only, after the stone's own sky gain; the sun on the face is left as it was
 const tail=s.fragmentShader.slice(s.fragmentShader.indexOf('#include <lights_fragment_end>'));
 // pass 4 (w17 p1 scorer: the first open stage a dark band): with the open stages' foot given, the west lift is whole from there up,
 // over the stone's own height lift (SCOTT_UPPER), so every stage's west face takes the same light
 const U=City.SCOTT_UPPER,g=program((scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:15,to:38,fade:46,tip:52,foot:21.11,axis:[-176.5,-51.25]})).fragmentShader,FF=F;
 // (4b: the spire column's alone, within `reach` of its axis, not the buttress towers from 7.3 m; p5: from the canopy's top, 15 m, the
 // black collar under the first gallery lifted too)
 assert.ok((FF as Facing&{below?:number}).below!>0&&FF.reach[0]>=6.2&&FF.reach[1]<=7.3&&FF.course>0&&FF.course<1.5,JSON.stringify(FF));
 assert.ok(g.includes(`* smoothstep( ${f(15-(FF as Facing&{below:number}).below)}, ${f(15+FF.course)}, vScottW.y ) * smoothstep( ${f(FF.reach[1])}, ${f(FF.reach[0])}, length( vScottW.xz - vec2( -176.500, -51.250 ) ) ), scottHi = smoothstep( 38.000, 46.000, vScottW.y ) * ( 1.0 - smoothstep( ${f(46+FF.walk[0])}, ${f(46+FF.walk[1])}, vScottW.y ) );`),'from the canopy top, on the spire column');
 assert.ok(g.includes(`float scottLift = mix( 1.0, mix( ${f(U.up)}, ${f(U.tip)}, smoothstep( 46.000, 52.000, vScottW.y ) ), smoothstep( 15.000, 38.000, vScottW.y ) );`)&&g.includes(` * ( ${f(U.up)} / scottLift ), scottDay`),'over the height lift');
 // p5b: on the faces the lift reaches, the soot's broad patches drawn toward one shade, so no stage reads a band
 const E=F as Facing&{evenness:number;even:readonly number[]};assert.ok(E.evenness>0&&E.evenness<1,`evenness ${E.evenness}`);
 assert.ok(g.includes(`diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( ${E.even.map(f).join(', ')} ) * ( ${f(City.SCOTT_SOOT.lift)} * scottLift ) / max( scottSoot( vScottW ), vec3( 0.01 ) ), ${f(E.evenness)} * scottUp );`),'the soot evened on the lifted faces');
 assert.ok(tail.includes('reflectedLight.indirectDiffuse *= scottSky;')&&!/\.directDiffuse \*= scottSky/.test(tail),'indirect only');
});

test('W17 C2: the spire rises slimmer off a pinnacled ledge on the last tier, its finial collared near the OSM top; the head pinnacles slender',()=>{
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
  // the side pinnacles (SCOTT_PINNACLES.along) now stand on the last tier's ledge too, round the spire's foot: their shafts' tops,
  // 0.3 m over the tier's top (crocketedPinnacle from 0.1 under it, a 0.4 m shaft)
  const yt=SCOTT_TIERS.at(-1)!.top;let side=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-(yt+.3))<1e-4)side++;
  assert.ok(side>=8*12,`${side} side-pinnacle corners on the last ledge`);
 }finally{built.dispose();}
});

test('W17 C2: Steell\'s statue sits: its lap overhangs its shins and reaches south of the torso; its tops and sunward faces are shaded marble',()=>{
 const S=(Mon as unknown as {SCOTT_STATUE?:{face:readonly number[];stone:number}}).SCOTT_STATUE;assert.ok(S,'SCOTT_STATUE');
 assert.ok(S.face[0]<=.5&&S.face[1]<1&&S.face[3]===1&&S.face[4]>=1&&S.stone<1,JSON.stringify(S));
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),k=spireCentre(),mb=SCOTT_FACES.marble[0];
  // the figure's upright faces (not the grey pedestal, nor the toned-down east faces): its southernmost reach by height band over the plinth
  const n=m.geometry.getAttribute('normal'),plinth=cityData.scott.parts.find(q=>q.id==='way/445166835')!.height;
  const reach=(y0:number,y1:number)=>{let z=-Infinity;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>y0&&y<y1&&Math.abs(n.getY(i))<.01&&c.getX(i)>mb*.7&&Math.hypot(p.getX(i)-k[0],p.getZ(i)-k[1])<2.5)z=Math.max(z,p.getZ(i)-k[1]);}return z;};
  const ys=plinth+2.45;
  assert.ok(reach(ys+.65,ys+1.15)>reach(ys+.05,ys+.55)+.1,'the knees overhang the shins');
  assert.ok(reach(ys+.65,ys+1.15)>reach(ys+1.3,ys+2.6)+.5,'the lap reaches well south of the torso');
  // its tops are at most half the marble's tone (no sunlit white speck from the overview)
  let tops=0,bright=0;
  for(let i=0;i<p.count;i++)if(n.getY(i)>.99&&p.getY(i)>ys&&p.getY(i)<ys+3.5&&Math.hypot(p.getX(i)-k[0],p.getZ(i)-k[1])<2){tops++;if(c.getX(i)>mb*.5)bright++;}
  assert.ok(tops>=4*5&&bright===0,`${tops} top corners, ${bright} at over half the marble`);
 }finally{built.dispose();}
});
