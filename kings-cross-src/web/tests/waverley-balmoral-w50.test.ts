// Wave 50 Balmoral course soot that reads (waverley-balmoral-w50.ts; F6, F1; frontage baselines 9fbd9a3b and the W49 balmorsoot p2
// score): the probe (the facade's v is height), the street fronts' drip band re-profiled under every course with the face's mean held,
// the tower shaft patterned at mean 1, the Mound faces mottled and sooted at mean 1, and the Steps' skin lit as ashlar at night only.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_LEVELS as L,BALMORAL_SILL_COURSES,balmoralWeathering} from '../src/waverley-frontage-balmoral.ts';
import {BALMORAL_W22_FACADE,BALMORAL_W28} from '../src/waverley-frontage-tone.ts';
import {BALMORAL_W49_SOOT} from '../src/waverley-balmoral-w49.ts';
import {BALMORAL_W50 as B,balmoralCourseW50,balmoralShaftW50,moundMeanW50,moundRawW50,stepsSkinNightW50,towerMeanW50,towerRawW50} from '../src/waverley-balmoral-w50.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const strip=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'').replaceAll('hemisphereLights[0].skyColor','sky');
const I4=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),H=L.below+L.cornice,AT=BALMORAL_W49_SOOT.soot.at;
const wall=strip(balmoralCourseW50('1.0',{below:L.below,cornice:L.cornice,bay:L.bay}),'balmoral-course-50');
/** the facade block's factor at `u` m along, `y` m over the street, world normal `n` */
/** the facade block's factor at `u` m along, `y` m over the street, world normal `n`; the camera `yc` m over the street, `dh` m off */
const run=(u:number,y:number,n:number[],o:{px?:number;sky?:number;yc?:number;dh?:number}={})=>{DERIVATIVES.width=(o.px??.11)/H;const s=o.sky??.7,P=40,yc=o.yc??1.7,dh=o.dh??40;
 const vars:Record<string,Value>={diffuseColor:[.4,.4,.4,1],vNormal:n,viewMatrix:I4,vMapUv:[u/L.bay,(y+L.below)/H],sky:[s,s,s],cameraPosition:[dh,P+yc,0],vViewPosition:[dh,yc-y,0]};
 try{new Glsl('').run(wall,{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[])[1]!/.4;};
const pier=(bay:number)=>bay*L.bay+.05;
const disp=(x:number)=>x**(1/2.2);

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});
const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('wave 50 probe: the facade\'s v is height over the street on every facade face, so the courses\' metres are right',()=>{
 const mesh=scene.group.getObjectByName('waverley-balmoral-facade') as THREE.Mesh,P=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
 mesh.updateWorldMatrix(true,false);
 const pos=mesh.geometry.getAttribute('position'),uv=mesh.geometry.getAttribute('uv'),v=new THREE.Vector3();let n=0,worst=0;
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);worst=Math.max(worst,Math.abs(uv.getY(i)*H-L.below-(v.y-P)));n++;}
 assert.ok(n>100,`${n} vertices`);assert.ok(worst<.02,`v off height by up to ${worst.toFixed(3)} m`);
});

test('wave 50 F6: by day the films, stains and soffit shadows under the storey courses sit at the courses\' own levels; the night keeps wave 7\'s',()=>{
 const courses=[...BALMORAL_SILL_COURSES];
 for(const c of courses){assert.ok(BALMORAL_W22_FACADE.stain.bands.includes(c as never),`the W22 stain under ${c}`);assert.ok(BALMORAL_W28.soffit.courses.includes(c as never),`the W28 soffit under ${c}`);}
 for(const old of [12.0,15.6,19.2]){assert.ok(!BALMORAL_W22_FACADE.stain.bands.includes(old as never)&&!BALMORAL_W28.soffit.courses.includes(old as never),`none left at wave 7's ${old}`);}
 const day=balmoralWeathering(true),night=balmoralWeathering(false);
 assert.ok(day.includes('float[6](4.3,8.2,12.78,16.48,20.08,23.6)'),'the day films at the courses');
 assert.ok(night.includes('float[6](4.3,8.2,12.0,15.6,19.2,23.6)'),'the night program keeps its bytes');
 const f=source('waverley-balmoral-facade',0);
 assert.ok(f.includes('float[6](4.3,8.2,12.78,16.48,20.08,23.6)')&&f.includes('16.4800-qH'),'the day facade program carries them');
});

test('wave 50: the Mound block leaves the street fronts, the night, far views and the openings alone',()=>{
 assert.equal(run(pier(3),12.3,[0,0,-1]),1,'the north front');assert.equal(run(pier(3),12.3,[1,0,0]),1,'the east front');
 assert.equal(run(7.7,12.5,[0,0,1],{px:3}),1,'far');
 assert.equal(run(10*L.bay+L.bay/2,14.2,[0,0,1]),1,'a window opening');
 assert.equal(run(pier(3),12.3,[0,1,0]),1,'a roof face');
});

test('wave 50 F6/F1: the Mound faces mottled and sooted under the courses, upper storeys heavier, the face\'s mean held',()=>{
 const mm=moundMeanW50(L.cornice);let n=0;
 for(const [u,y] of [[1.3,3.1],[7.7,12.5],[15.2,16.4],[33.3,20.0],[48.1,24.7]] as [number,number][]){
  const g=run(u,y,[0,0,1]),t=moundRawW50(u,y,L.cornice)/mm;assert.ok(Math.abs(g-t)<2e-3,`south (${u}, ${y}): ${g.toFixed(4)} against ${t.toFixed(4)}`);
  assert.ok(Math.abs(run(u,y,[-1,0,0])-t)<2e-3,'the west face alike');n++;}
 assert.equal(n,5);
 const vals:number[]=[];for(let u=.05;u<160;u+=.37)for(let y=.05;y<L.cornice;y+=.13)vals.push(moundRawW50(u,y,L.cornice)/mm);
 const mean=vals.reduce((a,b)=>a+b,0)/vals.length;vals.sort((a,b)=>a-b);
 assert.ok(Math.abs(mean-1)<.005,`mean ${mean.toFixed(4)}: the measured 148/131/111 held`);
 const p10=vals[Math.floor(vals.length*.1)]!,p90=vals[Math.floor(vals.length*.9)]!;
 assert.ok(p90-p10>.18&&p90-p10<.4&&p10>.7&&p90<1.2,`mottled, not patchwork: p10 ${p10.toFixed(3)} p90 ${p90.toFixed(3)}`);
 // a drip band under each course, upper courses heavier
 const under=(a:number)=>{let s=0,c=0;for(let u=.05;u<160;u+=.37){s+=moundRawW50(u,a-.1,L.cornice)/moundRawW50(u,a-1.6,L.cornice);c++;}return s/c;};
 for(const a of AT.slice(1))assert.ok(under(a)<.9,`under ${a} m: ${under(a).toFixed(3)}`);
 assert.ok(under(23.6)<under(12.78),'heavier with height');
 assert.equal(run(7.7,12.5,[0,0,1],{sky:.1}),1,'by night');
 assert.equal(run(7.7,-4,[0,0,1]),1,'below the street');
});

test('wave 50 F6: the tower shaft takes the profile under its own ledges at mean 1; the stage over it untouched',()=>{
 const P=40,tw=strip(balmoralShaftW50('1.0',P),'balmoral-shaft-50'),T=B.tower,m=towerMeanW50();
 const go=(x:number,y:number,n=[0,0,-1],sky=.7)=>{DERIVATIVES.width=.01;const vars:Record<string,Value>={diffuseColor:[.4,.4,.4,1],vNormal:n,viewMatrix:I4,cameraPosition:[x,P+y,0],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
  try{new Glsl('').run(tw,{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[])[1]!/.4;};
 let n=0;for(const [x,y] of [[3.3,30],[1.1,31.25],[5.9,35],[2.2,37.3]]/* wave 55: the shaft's top 1.2 m lower (was 38.5) */ as [number,number][]){
  assert.ok(Math.abs(go(x,y)-towerRawW50(x,y)/m)<2e-3,`the shaft at P+${y}: ${go(x,y).toFixed(4)}`);n++;}
 assert.equal(n,4);
 let s=0,c=0;for(let u=.05;u<40;u+=.11)for(let y=T.from+.05;y<T.top;y+=.1){s+=towerRawW50(u,y)/m;c++;}
 assert.ok(Math.abs(s/c-1)<.005,`mean ${(s/c).toFixed(4)}: the shaft's tone, so its step to the stage, held`);
 assert.ok(go(1.1,31.25)<.9*go(1.1,30.0),'darker under the ledge at 31.4 m');
 for(const y of [T.top+.05,L.tower.stage,L.tower.dial])assert.equal(go(3.3,y),1,`untouched at P+${y}`);
 assert.equal(go(3.3,30,[0,0,-1],.1),1,'by night');assert.equal(go(3.3,30,[-1,0,0]),1,'the Mound side');
});

test('wave 50 F5 night: the Steps\' skin lit as ashlar, its joints softened; the head pier, other colours and the day untouched',()=>{
 const night=source('waverley-steps-wall',1),day=source('waverley-steps-wall',0);
 assert.ok(!day.includes('steps-skin-night-50'),'the day program carries none of it');
 assert.equal(night.split('// steps-skin-night-50-begin').length,2);
 assert.ok(night.indexOf('// steps-skin-night-50-end')<night.indexOf('vec3 outgoingLight')&&night.indexOf('// steps-skin-night-50-begin')>night.indexOf('// w49-steps-spill-end'),'after W49\'s spill, before the output');
 const code=strip(stepsSkinNightW50(),'steps-skin-night-50').replaceAll('reflectedLight.directDiffuse','rd').replaceAll('reflectedLight.indirectDiffuse','ri');
 const lum=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 const at=(col:readonly number[],x=22,z=-112)=>{const light=col.map((v,i)=>v*[.13,.08,.045][i]!)/* a warm lamp: the skin then reads (50,38,23), MEASURED on 9fbd9a3b, wv-waverley-steps night x 250-520 y 100-450 median */,vars:Record<string,Value>={vColor:[...col],vStationLampWorld:[x,17,z],rd:[0,0,0],ri:[0,0,0],totalEmissiveRadiance:[...light]};
  new Glsl('').run(code,{vars});return {out:vars.totalEmissiveRadiance as number[],in:light};};
 const skin=rgb(STEPS_COLOURS.skin),joint=rgb(STEPS_COLOURS.skinJoint),s=at(skin),j=at(joint);
 assert.ok(lum(s.out)>1.4*lum(s.in),`the stone lifted: ${lum(s.out).toFixed(4)} from ${lum(s.in).toFixed(4)}`);
 const sat=(c:readonly number[])=>{const d=c.map(disp);return (Math.max(...d)-Math.min(...d))/Math.max(...d);};
 assert.ok(sat(s.out)<sat(s.in),`less brown: ${sat(s.out).toFixed(3)} from ${sat(s.in).toFixed(3)}`);
 assert.ok(lum(j.out)/lum(s.out)>.55&&lum(j.out)/lum(s.out)<.7,`the joints ${(lum(j.out)/lum(s.out)).toFixed(3)} of the stone (BASE ${(lum(joint)/lum(skin)).toFixed(3)})`);
 assert.deepEqual(at(skin,22,-122.5).out,at(skin,22,-122.5).in,'the head pier keeps W49\'s spill');
 assert.deepEqual(at([.738,.761,.761]).out,at([.738,.761,.761]).in,'the canopy column untouched');
 assert.deepEqual(at([.3,.2,.1]).out,at([.3,.2,.1]).in,'another colour untouched');
});

test('wave 50: the day facade and tower programs carry their block once, after W49\'s',()=>{
 const f=source('waverley-balmoral-facade',0),t=source('waverley-balmoral-tower',0);
 assert.equal(f.split('// balmoral-course-50-begin').length,2);assert.ok(f.indexOf('// balmoral-course-50-begin')>f.indexOf('// balmoral-soot-49-end'));
 assert.equal(t.split('// balmoral-shaft-50-begin').length,2);assert.ok(t.indexOf('// balmoral-shaft-50-begin')>t.indexOf('// balmoral-tower-soot-49-end'));
});
