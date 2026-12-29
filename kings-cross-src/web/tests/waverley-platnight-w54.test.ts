// Wave 54 platnight (waverley-platnight-w54.ts; S3, S6, F5 night; station baselines 540e195d s1/s2, frontage s1): distinct deck pools,
// the footbridge balustrade lit round its globes, the Steps' roof glazing darker than the sky with dark pane bars. Night programs only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {W54_BALUSTRADE,W54_DECK,W54_STEPS,w54BalustradeGlsl,w54BarGlsl,w54DeckGlsl,w54GlassGlsl,w54PoolDecals} from '../src/waverley-platnight-w54.ts';
import {WAVERLEY_BRIDGE_NIGHT,WAVERLEY_FOOTBRIDGE,WAVERLEY_W35_LAMPLIGHT} from '../src/waverley-footbridges.ts';
import {ROOF_STEEL_W45} from '../src/waverley-steps-w45.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl,Mat,Sampler,type Value} from './glsl.ts';

const strip=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'').replace(/^ \(W54_[A-Z.a-z]+\)/,'')
 .replaceAll('reflectedLight.directDiffuse','rd').replaceAll('reflectedLight.indirectDiffuse','ri');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const cross=(a:Value,b:Value)=>{const [x,y,z]=a as number[],[u,v,w]=b as number[];return [y!*w!-z!*v!,z!*u!-x!*w!,x!*v!-y!*u!];};

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,unknown>};
 m.onBeforeCompile(sh as never,undefined as never);return {text:sh.fragmentShader,key:m.customProgramCacheKey(),uniforms:sh.uniforms};};

const HOOKS=[['waverley-platform-surfaces','waverley-w54-deck'],['waverley-footbridge-balustrade','waverley-w54-balustrade'],
 ['waverley-steps-canopy','waverley-w54-glass'],['waverley-steps-wall','waverley-w54-bar']] as const;

test('wave 54: by day the four programs carry none of it; after dark each carries its block before outgoingLight',()=>{
 for(const [name,tag] of HOOKS){
  const day=source(name,0);assert.ok(!day.text.includes('w54'),`${name}: no w54 text by day`);assert.ok(!day.key.includes('w54'),`${name}: the day cache key`);
  const night=source(name,1),at=night.text.indexOf(`// ${tag}-begin`);
  assert.ok(at>0&&at<night.text.indexOf('vec3 outgoingLight'),`${name}: the block, before the light is summed`);
  assert.ok(night.text.includes('uniform float uW54Level;')&&night.uniforms.uW54Level,`${name}: its level`);
  assert.ok(night.key.endsWith(tag.replace('waverley','')),`${name}: its own night key`);
 }
 glow.setLevel(0);
});

test('wave 54 S3: the pendants\' pool decals are drawn at W54_DECK.decal of their radius, about the same centres',()=>{
 const g=new THREE.Group(),mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial(),2),m=new THREE.Matrix4();mesh.name='street-lamp-pools';g.add(mesh);
 mesh.setMatrixAt(0,new THREE.Matrix4().set(14,0,0,5, .1*14,1,.2*14,2, 0,0,14,-7, 0,0,0,1));mesh.setMatrixAt(1,new THREE.Matrix4().makeScale(10,1,10).setPosition(1,2,3));
 try{
  w54PoolDecals(g);
  mesh.getMatrixAt(0,m);const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
  assert.ok(Math.abs(m.elements[0]!-14*W54_DECK.decal)<1e-5&&Math.abs(m.elements[10]!-14*W54_DECK.decal)<1e-5,'x and z');
  assert.ok(Math.abs(m.elements[1]!-.1*14*W54_DECK.decal)<1e-5&&Math.abs(m.elements[9]!-.2*14*W54_DECK.decal)<1e-5,'its slope shear with it');
  assert.deepEqual([m.elements[12],m.elements[13],m.elements[14],m.elements[5]],[5,2,-7,1],'the centre and height kept');
  mesh.getMatrixAt(1,m);m.decompose(p,q,s);assert.ok(Math.abs(s.x-10*W54_DECK.decal)<1e-5&&s.y===1&&p.x===1&&p.z===3);
  assert.ok(W54_DECK.decal<.75&&W54_DECK.decal>.4,'tighter, not gone');
 }finally{mesh.dispose();}
});

test('wave 54 S3: on the deck the pool adds light at a globe, and between pools the paving\'s own night light is cut to W54_DECK.between',()=>{
 const code=strip(w54DeckGlsl(),'waverley-w54-deck'),lit=(pool:number,x:number)=>{
  const vars:Record<string,Value>={diffuseColor:[.5,.5,.5,1],totalEmissiveRadiance:[.1,.1,.1],uW54Level:1,cameraPosition:[x,10,0],vViewPosition:[0,0,0],viewMatrix:I4,
   uClusterPoolRect:[x-1,-1,.5,.5],uClusterPoolMap:new Sampler(null)};
  new Glsl('').run(code,{vars,fns:{texture2D:()=>[pool,pool,pool,1]}});return (vars.totalEmissiveRadiance as number[])[0]!;};
 const shed=100;// under the roof: between the shed's west and east lines at z 0
 assert.ok(Math.abs(lit(0,shed)-.1*W54_DECK.between)<1e-6,`between pools ${lit(0,shed)}`);
 assert.ok(lit(1,shed)>.1+.5*W54_DECK.gain*.9,`at a globe ${lit(1,shed)}`);
 assert.ok(lit(1,shed)/lit(0,shed)>4,'a pool well over the deck between');
 assert.ok(Math.abs(lit(1,400)-.1)<1e-6&&Math.abs(lit(0,400)-.1)<1e-6,'beyond the shed: untouched');
});

test('wave 54 S6: the balustrade is bright round each bracketed globe and nearly dark half way between (wave 35 kept it 4.7x)',()=>{
 const F=WAVERLEY_FOOTBRIDGE,L=WAVERLEY_W35_LAMPLIGHT,code=strip(w54BalustradeGlsl(),'waverley-w54-balustrade');
 const old=(along:number,up:number)=>{const d2=along*along+(up-L.lampY)**2;return L.floor+L.peak/(1+d2/L.reach);};
 const lit=(along:number,up:number)=>{// the railing `along` m from a lamp, `up` m over the deck
  const u=(F.deckLampEvery/2+along)/F.bay,w35Lamp=old(along,up);
  const vars:Record<string,Value>={vMapUv:[u,up/F.balustrade],uWinNight:1,w35Lamp,totalEmissiveRadiance:[0,0,0]};
  new Glsl('').run(code,{vars});return (vars.totalEmissiveRadiance as number[])[0]!/WAVERLEY_BRIDGE_NIGHT.balustrade[0]+w35Lamp;};
 const top=Math.min(F.balustrade,Math.max(0,L.lampY)),peak=lit(0,top),mid=lit(F.deckLampEvery/2,top),near=lit(.5,top);
 assert.ok(Math.abs(peak-(W54_BALUSTRADE.floor+W54_BALUSTRADE.peak*Math.exp(-((top-L.lampY)**2)/(2*W54_BALUSTRADE.sigma**2))))<1e-6,`at the lamp ${peak}`);
 assert.ok(peak/mid>8,`the globe ${peak.toFixed(3)} against half way ${mid.toFixed(3)}`);
 assert.ok(old(0,top)/old(F.deckLampEvery/2,top)<5,'wave 35\'s grading was the flat band');
 assert.ok(near>.6*peak&&mid<.2,'a pool round the globe, falling off between');
 // a spur's railing (negative u: no lamps) keeps wave 35's
 const vars:Record<string,Value>={vMapUv:[-.3,.5],uWinNight:1,w35Lamp:.2,totalEmissiveRadiance:[0,0,0]};new Glsl('').run(code,{vars});
 assert.deepEqual(vars.totalEmissiveRadiance,[0,0,0]);
});

test('wave 54 F5: the Steps\' roof panes seen from below keep W54_STEPS.glass of their light; the pane bars dark with a little warm light',()=>{
 const run=(code:string,n:number[],face:number[],colour:number[]=[.5,.5,.5])=>{const [a,b]=face[1]!<0?[[1,0,0],[0,0,1]]:face[1]!>0?[[0,0,1],[1,0,0]]:[[1,0,0],[0,1,0]];
  const vars:Record<string,Value>={normal:n,viewMatrix:I4,vViewPosition:[0,-3,0],vColor:colour,diffuseColor:[...colour,1],rd:[.2,.3,.5],ri:[.1,.1,.2],totalEmissiveRadiance:[.05,.05,.05]};
  new Glsl('').run(code,{vars,fns:{dFdx:()=>a,dFdy:()=>b,cross}});return vars;};
 const glass=strip(w54GlassGlsl(),'waverley-w54-glass'),under=run(glass,[0,1,0],[0,-1,0]);
 assert.ok(Math.abs((under.rd as number[])[2]!-.5*W54_STEPS.glass)<1e-9&&Math.abs((under.ri as number[])[0]!-.1*W54_STEPS.glass)<1e-9,'a roof pane from below');
 assert.deepEqual(run(glass,[1,0,0],[1,0,0]).rd,[.2,.3,.5],'the escalators\' upright glass untouched');
 assert.deepEqual(run(glass,[0,-1,0],[0,1,0]).rd,[.2,.3,.5],'a pane seen from above untouched');
 assert.ok((run(glass,[0,-1,0],[0,-1,0]).rd as number[])[2]!<.5*W54_STEPS.glass+1e-9,'a sky-facing pane from below (its normal flipped)');
 assert.ok((run(glass,[0,1,0],[1,0,0]).rd as number[])[2]!<.5*W54_STEPS.glass+1e-9,'the gable\'s layers, faces level, lit through the glass');
 const steel=rgb(ROOF_STEEL_W45),bar=strip(w54BarGlsl(),'waverley-w54-bar'),b=run(bar,[0,1,0],[0,-1,0],steel);
 assert.deepEqual(b.rd,[0,0,0]);const e=b.totalEmissiveRadiance as number[];
 assert.ok(e[0]!>e[2]!*1.5&&e[0]!<.02,`warm and dim ${e.map(v=>v.toFixed(4))}`);
 assert.deepEqual(run(bar,[0,1,0],[0,-1,0],[.5,.5,.5]).rd,[.2,.3,.5],'another paint untouched');
 assert.deepEqual(run(bar,[0,-1,0],[0,-1,0],steel).rd,[.2,.3,.5],'a beam\'s underside untouched');
 assert.deepEqual(run(bar,[1,0,0],[1,0,0],steel).rd,[.2,.3,.5],'a beam\'s side untouched');
});
