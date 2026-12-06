// Wave 28 city (C2): the b415d3d0 baselines' gaps on wv-scott-monument against R-wv3-b: crockets up the stages' corner piers out on
// the outline, larger rake and canopy crockets, by day lit arrises and broad weathering, a blind arcade on the lower stage's plain
// faces, a lit coping edge on the flyers. Read through the module namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS,SCOTT_SPIRE,scottSoot} from '../src/waverley-city.ts';
import {rectangleOf} from '../src/waverley-city-roofs.ts';
import {SCOTT_FACES} from '../src/waverley-city-monuments.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import type {Pt} from '../../core/geo.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

type W28={sun:number;weather:readonly number[];pierKnob:number;pierPitch:number;pierOut:number;rakeCrocket:number;hoodKnob:number;
 relief:{from:number;to:number;bay:number;tier:number;recess:number};flyerBand:number;flyerEdge:number};
const w28=()=>{const W=(City as unknown as {SCOTT_W28?:W28}).SCOTT_W28;assert.ok(W,'SCOTT_W28');return W;};
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const spire=()=>cityData.scott.parts.find(p=>p.id===SCOTT_SPIRE)!;
const scaled=(k:number):Pt[]=>{const r=spire().ring as Pt[],c=r.reduce((a,q)=>[a[0]+q[0]/r.length,a[1]+q[1]/r.length],[0,0]);return r.map(q=>[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k] as Pt);};
const mesh=<T>(fn:(p:THREE.BufferAttribute,c:THREE.BufferAttribute,n:THREE.BufferAttribute)=>T):T=>{const built=buildWaverleyCityLandmarks(flat);
 try{const g=(built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry;return fn(g.getAttribute('position') as THREE.BufferAttribute,g.getAttribute('color') as THREE.BufferAttribute,g.getAttribute('normal') as THREE.BufferAttribute);}finally{built.dispose();}};
const frag=(base?:number)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[0,0],...base===undefined?{}:{base}}),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};

test('W28 C2 silhouette: crockets 0.35 m or more up each stage\'s corner piers from low in the stage, standing out past the pier on the diagonal',()=>{
 const W=w28(),Pr=City.SCOTT_W25.pier;assert.ok(W.pierKnob>=.35&&W.pierPitch<=1.2,`knob ${W.pierKnob}, pitch ${W.pierPitch}`);
 assert.ok(W.rakeCrocket>=.34&&W.hoodKnob>=.32,`rake ${W.rakeCrocket}, hood ${W.hoodKnob} (3 px at native size)`);
 mesh((p,c)=>{let lo=spire().height-spire().roofHeight;
  for(const t of SCOTT_TIERS.slice(0,-1)){const R=rectangleOf(scaled(t.scale)),v:Pt=[-R.u[1],R.u[0]],y0=lo;lo=t.top;
   // the pier's front corner on the diagonal: `out` proud of one face, `set` back from the other; a crocket's base corner past it
   const pierDiag=Pr.out-Pr.set,lit=SCOTT_FACES.lit,corners=new Set<string>();
   for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0+1||y>t.top-3.1||Math.abs(c.getX(i)-lit)>1e-6)continue;
    const dx=p.getX(i)-R.c[0],dz=p.getZ(i)-R.c[1],a=Math.abs(dx*R.u[0]+dz*R.u[1])-R.L,b=Math.abs(dx*v[0]+dz*v[1])-R.W;
    if(a+b>pierDiag+.25&&Math.min(a,b)>-.5)corners.add(`${Math.sign(dx*R.u[0]+dz*R.u[1])},${Math.sign(dx*v[0]+dz*v[1])},${y.toFixed(2)}`);}
   // at each of the four corners, two piers, three crockets or more each under the w7 band
   assert.ok(corners.size>=4*3,`stage to ${t.top} m: ${corners.size} crocket levels out on the corners`);}
 });
});

test('W28 C2 stone: by day the sun on the stone lifted and a broad weathering, both 1 after dark; nothing without the base',()=>{
 const W=w28(),f=(v:number)=>v.toFixed(3);assert.ok(W.sun>1.1&&W.sun<2,`sun ${W.sun}`); // pass 3b: 1.9 to 1.2 (the front pier's sunlit strips read as pale flecks)assert.ok(W.weather[0]>=.8&&W.weather[1]<=1.2,`weather ${W.weather}`);
 const s=frag(0),plain=frag();
 assert.ok(s.includes(`reflectedLight.directDiffuse *= mix( ${f(W.sun)}, 1.0, clamp( uScottNight, 0.0, 1.0 ) );`),'the day sun, gated on the night level');
 assert.ok(s.includes(`mix( ${f(W.weather[0])}, ${f(W.weather[1])}, smoothstep( 0.25, 0.75, scottNoise(`)&&s.includes('), 1.0, clamp( uScottNight, 0.0, 1.0 ) );\n#ifdef USE_COLOR'),'the weathering, 1 after dark');
 assert.ok(!plain.includes(f(W.sun)+', 1.0')&&!plain.includes('#ifdef USE_COLOR\n{\n vec3 rn'),'no W28 lines without a base (other callers unchanged)');
});

test('W28 C2 lower stage: a blind arcade on the plain stone faces only, in its height band, faded where a pixel spans too much',()=>{
 const W=w28(),R=W.relief,f=(v:number)=>v.toFixed(3),s=frag(2);
 assert.ok(R.from>=2&&R.to<=21.11-1&&R.recess>=.5&&R.recess<.85&&R.bay>=.8,`relief ${JSON.stringify(R)}`);
 const block=s.slice(s.indexOf('#ifdef USE_COLOR\n{\n vec3 rn'));assert.ok(block.length>0,'the arcade block');
 assert.ok(block.includes('all( lessThan( abs( vColor.rgb - vec3( 1.0 ) ), vec3( 0.0002 ) ) )'),'only on the plain stone (not the narrow faces\' marker)');
 // pass 2: whole tiers only (a cut last tier read as a row of dark slots)
 const tiers=Math.floor((R.to-R.from)/R.tier);assert.ok(tiers>=4,`${tiers} tiers`);
 assert.ok(block.includes(`float rh = vScottW.y - ${f(2)};`)&&block.includes(`rh > ${f(R.from)} && rh < ${f(R.from+tiers*R.tier)}`),'from the base, in whole tiers');
 assert.ok(block.includes('max( fwidth( rs ), fwidth( rh ) )'),'faded with the pixel footprint');
 assert.ok(!/\bfloat \w+ = [^;]+, \w+ =/.test(block),'one declaration a statement');
});

test('W28 C2 flyers: a lit coping edge along the top of each flyer\'s sides',()=>{
 const W=w28();assert.ok(W.flyerEdge>1.6&&W.flyerBand>=.15&&W.flyerBand<=.3,`edge ${W.flyerEdge}, band ${W.flyerBand}`);
 mesh((p,c)=>{let n=0;for(let i=0;i<p.count;i++)if(Math.abs(c.getX(i)-W.flyerEdge)<1e-6&&p.getY(i)>19&&p.getY(i)<25)n++;
  // four flyers, two sides, three segments, a quad's corners each
  assert.ok(n>=4*2*3*4,`${n} lit coping-edge corners`);});
});

test('W28 C2: the monument inside the wave\'s +400 triangles over b415d3d0 (23,372, MEASURED)',()=>{
 const b=buildWaverleyCityLandmarks(flat);try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,t=(g.index?.count??g.getAttribute('position').count)/3;
  // W30 re-pin (deliberate): plus the wave-30 brief's +300 for the angle pinnacles (SCOTT_W30.angle); waverley-city-w30-scott.test.ts
  // pins the tighter ceiling over 4a847bfc (23,740 MEASURED).
  // W31 re-pin (deliberate): plus the wave-31 brief's +400 (SCOTT_W31); waverley-city-w31-scott.test.ts pins it over 9f1ab05b.
  // W32 re-pin (deliberate): plus the wave-32 brief's +300 (SCOTT_W32.walk); waverley-city-w32-scott.test.ts pins it over 8c4c42f5.
  assert.ok(t<=23372+400+300+400+300,`${t} triangles`);}finally{b.dispose();}
});

test('W28 C2 pass 2: no arcade in an arch gablet\'s field nor on a narrow face; the pier crockets off the outline band in the body\'s stone',()=>{
 const W=w28() as W28&{relief:{minWidth:number;marker:number};pierTone:number};
 assert.ok(W.relief.minWidth>=1&&Math.abs(W.relief.marker-1)<.001&&W.relief.marker!==1,`narrow ${W.relief.minWidth}, marker ${W.relief.marker}`);
 assert.ok(W.pierTone<SCOTT_FACES.lit&&W.pierTone>=.7,`pier crocket tone ${W.pierTone}`);
 const g={a:[0,5,0],b:[4,5,0],z:[2,9,0],n:[0,0,1]},m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[0,0],base:0,gables:[g]}),
  s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);
 assert.ok(s.fragmentShader.includes('vec3 gd = vScottW - vec3( 0.000, 5.000, 0.000 ); float gh = gd.y / 4.000;')&&s.fragmentShader.includes('if ( !rg && abs( rn.y ) < 0.3'),'the gable clipped');
 mesh((p,c,nm)=>{let marked=0,crock=0;for(let i=0;i<p.count;i++){if(Math.abs(c.getX(i)-W.relief.marker)<1e-6)marked++;if(Math.abs(c.getX(i)-W.pierTone)<1e-6&&p.getY(i)>22)crock++;}
  assert.ok(marked>0,`${marked} narrow-face corners marked`);
  // pass 3: the pier crockets shaded as their pier face (horizontal normals): their up-tilted faces caught the sky as pale flecks
  let tilted=0;for(let i=0;i<p.count;i++)if(Math.abs(c.getX(i)-W.pierTone)<1e-6&&Math.abs(nm.getY(i))>1e-6)tilted++;assert.equal(tilted,0,`${tilted} pier crocket corners turned to the sky`);
  const G=(Mon as unknown as {SCOTT_GABLES?:unknown[]}).SCOTT_GABLES;assert.ok((G?.length??0)>=4,`${G?.length} arch gablets recorded`);assert.ok(crock>=4*2*3*4,`${crock} pier crocket corners in the body's stone`);});
});
