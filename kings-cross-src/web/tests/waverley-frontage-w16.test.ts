// Wave 16 Balmoral material (F6, F2 tones; both frontage baselines 1e96ba5b): the street fronts' stone in the photos' saturation with
// course and bay tones, dark lead, the body's night flood in the shaft's buff-brown, and the stonework at the tower's foot lit at night.
import assert from 'node:assert/strict';
import test, {after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_STREET,BALMORAL_W16_COURSE,balmoralStreetTint,balmoralWeathering} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const srgb=(c:number)=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;
const sat=(c:readonly number[])=>{const s=c.map(srgb),hi=Math.max(...s),lo=Math.min(...s);return (hi-lo)/hi;};
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};

test('wave 16 F6: by day the street fronts\' rule brings a saturated orange-brown into the photos\' saturation, darker and still warm',()=>{
 const code=block(balmoralStreetTint(),'balmoral-street-tint').replaceAll('hemisphereLights[0].skyColor','sky');
 const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 // the wave-15 east end's lit stone before the rule, about sRGB (102,83,63)
 const stone=[.1335,.0875,.0510];
 const run=(normal:number[],skyLuma:number)=>{const vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:normal,viewMatrix:I,sky:[skyLuma,skyLuma,skyLuma]};
  glsl.run(code,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const north=run([0,0,-1],.7),east=run([1,0,0],.7);
 for(const c of [north,east]){
  assert.ok(sat(c)>=.15&&sat(c)<=.33,`saturation ${sat(c).toFixed(2)} in the photos' range`);
  assert.ok(luma(c)<luma(stone),'darker');
  assert.ok(c[0]!>c[1]!&&c[1]!>c[2]!,'still a warm brown');
 }
 assert.deepEqual(run([0,0,1],.7),stone,'the south face, the Mound\'s, keeps its tone');
 assert.deepEqual(run([0,0,-1],.05),stone,'by night the floodlit stone keeps its tone');
 assert.ok(BALMORAL_STREET.grey>0&&BALMORAL_STREET.grey<.6);
});

test('wave 16 F6: the street fronts vary course by course and bay by bay',()=>{
 const C=BALMORAL_W16_COURSE,w=balmoralWeathering();
 assert.ok(C.course===.45,'the facade texture\'s courses');assert.ok(C.tone>=.04&&C.tone<=.1&&C.grey>0&&C.grey<=.4);
 assert.match(w,/float wCourse = floor\(\(wH\+18\.000\)\/0\.450\);/);
 // re-pinned (Waverley wave 19 weathering, deliberately: by day the bay's hash feathers into its neighbour's at the bay joints; still keyed on
 // the bay and the course; same assertion)
 assert.match(w,/wC = mix\(fract\(sin\(wBay\*37\.17\+wCourse\*11\.71\)/,'keyed on the bay and the course');
 // re-pinned (Waverley wave 18 weathering, deliberately: the course tone is wave 16's 0.07 by night and BALMORAL_W18_SOOT.course by day; same assertion)
 assert.match(w,/\*wStreet\)?;\n[\s\S]*1\.0\+mix\(0\.070,0\.100,wDay\)\*\(2\.0\*wC-1\.0\)\*wStreet/,'on the street fronts only');
});

test('wave 16 F2/F6: the lead is dark and neutral',()=>{
 const lead=rgb(BALMORAL_COLOURS.lead);
 assert.ok(luma(lead)<.16,`lead luma ${luma(lead).toFixed(3)}`);
 assert.ok(Math.abs(lead[2]!-lead[0]!)<.03);
});

const built=buildWaverleyScene({lighting:false});
const undo=lightWaverleyNight(built.group,.60);
const glow=createWaverleyGlow(built.group);
glow.setLevel(1);
after(()=>{glow.dispose();undo();built.dispose();});
const P=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const frag=(name:string)=>{const m=built.group.getObjectByName(name) as THREE.Mesh;const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};

test('wave 16 night: the body\'s uplight is the shaft\'s buff-brown, not a saturated orange',()=>{
 const code=['balmoral-facade-wash','balmoral-bands','balmoral-body-uplight'].map(t=>block(frag('waverley-balmoral-facade'),t)).join('\n');
 const albedo=[.41,.30,.21];
 for(const h of [4,12,20]){
  const vars:Record<string,Value>={vStationLampWorld:[70,P+h,-136],diffuseColor:[...albedo,1],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
  glsl.run(code,{vars});const e=vars.totalEmissiveRadiance as number[];
  assert.ok(luma(e)>0);
  assert.ok(e[1]!/e[0]!>.3&&e[2]!/e[0]!>.09,`buff-brown at ${h} m: ${e.map(v=>v.toFixed(4))}`);
 }
});

test('wave 16 night: the stone at the tower\'s foot (the stack, the gallery corbels) is lit; slate, lead and stone away from the tower are not',()=>{
 const code=block(frag('waverley-frontage-structure'),'balmoral-tower-foot');
 const stone=rgb(BALMORAL_COLOURS.stone),slate=rgb(BALMORAL_COLOURS.slate),lead=rgb(BALMORAL_COLOURS.lead);
 // world points MEASURED by casting the frozen wv-balmoral-east-end eye through the named pixels: the stack (x 580 y 300), a corbel's underside (x 625 y 252)
 const at=(x:number,z:number,h:number,n:number[],c:readonly number[],stack=0)=>{const vars:Record<string,Value>={vStationLampWorld:[x,P+h,z],vStationLampNormal:n,trimHeight:h,diffuseColor:[...c,1],trimRadiance:[0,0,0],vPaintStone:[-1,stack]};
  glsl.run(code,{vars});return vars.trimRadiance as number[];};
 // wave 17: the foot stack is a marked stack (1) and the corbel the tower's own stone (2); the 3 m reach no longer takes unmarked stone
 const stack=at(62.26,-132.35,34.22,[-.5,0,-.87],stone,1),corbel=at(58.52,-133.51,39.05,[0,-1,0],stone,2);
 // pass 2 (the p1 LAND score): the stacks behind and round the tower, MEASURED by the same cast through x 750 y 355, x 500 y 230, x 790 y 330
 // wave 18 re-pin (the Balmoral roofscape: the bay gables' paired stacks 1 m deep and set 1.55 m back, waverley-frontage-balmoral STACK_DEEP,
 // PAIR_BACK): the west stack re-cast through the same pixel, x 500 y 230 (was 69.66, -137.83 at 36.43 m, now outside the moved stack)
 const behind=at(43.77,-126.15,33.96,[.96,0,-.28],stone,1),west=at(69.65,-137.18,36.89,[-.3,0,-.95],stone,1),east=at(39.79,-127.53,36.62,[.96,0,-.29],stone,1);
 // the gables beside them (cast through x 500 y 300 and x 770 y 385) keep their own graded light
 assert.equal(luma(at(69.19,-138.05,30.0,[-.3,0,-.95],stone)),0,'not the gable beside the west stack');
 assert.equal(luma(at(42.99,-128.59,29.71,[-.28,0,-.96],stone)),0,'not the gable beside the stacks behind the tower');
 // the stacks are marked in the paint (paintStone.y 1)
 const g=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,ps=g.getAttribute('paintStone');
 const stacks=(built.group.getObjectByName('waverley-frontage')!.userData.frontage.hotel.stacks as [number,number][]);
 assert.ok(stacks.length>10,`${stacks.length} stacks`);
 // rewritten (pass 3, the p2 HOLD score: a stack split lit and unlit): only the stacks near the tower are marked, each one whole (was: every
 // stack marked, the reach cut per fragment in the shader)
 const marked=stacks.map(([s0,s1])=>{const v=new Set<number>();for(let i=s0;i<s1;i++)v.add(ps.getY(i));assert.equal(v.size,1,'one mark per stack range');return [...v][0]===1;});
 // wave 17 (the w16 material p3 score gap 2, then the w17 p1 HOLD score's panorama band): the stacks by the tower and the west group by it
 // marked, the far fronts' stacks not (pass 1 marked every stack)
 assert.ok(marked.some(m=>m)&&marked.some(m=>!m),'some stacks marked, the rest not');
 // the west group by the tower (the Mound view's x 67-87 y 127-167, the east end's x 827-850 y 357-372), cast through those pixels: stack
 // boxes round (27-33, -125..-118) all marked; the far front's stacks round (76-89, -122..-76) none
 const sb=(i:number)=>{let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;const [a,b]=stacks[i]!;for(let k=a;k<b;k++){x0=Math.min(x0,g.getAttribute('position').getX(k));x1=Math.max(x1,g.getAttribute('position').getX(k));z0=Math.min(z0,g.getAttribute('position').getZ(k));z1=Math.max(z1,g.getAttribute('position').getZ(k));}return [(x0+x1)/2,(z0+z1)/2];};
 const centres=stacks.map((_,i)=>sb(i));
 const westGroup=centres.map((c,i)=>[c,marked[i]] as const).filter(([[x,z]])=>x>26&&x<34&&z>-126&&z<-117);
 assert.ok(westGroup.length>=4&&westGroup.every(([,m])=>m),`the west group marked ${JSON.stringify(westGroup)}`);
 const farFront=centres.map((c,i)=>[c,marked[i]] as const).filter(([[x,z]])=>x>75&&z>-123);
 assert.ok(farFront.length>=10&&farFront.every(([,m])=>!m),`the far front unmarked ${JSON.stringify(farFront)}`);
 // wave 17 pass 2 (the w17 material p1 HOLD score: the stacks a paler buff than the gables, a pale crown): stacks at half the corbels' light
 for(const c of [stack,behind,west,east])assert.ok(Math.abs(luma(c)/luma(corbel)-.5)<.01,`stack at half the corbel's light ${luma(c)} ${luma(corbel)}`);
 for(const c of [stack,corbel,behind,west,east]){assert.ok(luma(c)>.015,`lit ${c}`);assert.ok(c[1]!/c[0]!>.6&&c[2]!/c[0]!>.35,`buff-brown by the lead's ruling ${c}`);}
 // wave 17: on a marked stack (1), so the rules are not met trivially by an unmarked vertex
 assert.equal(luma(at(62.26,-132.35,34.22,[-.5,0,-.87],slate,1)),0,'slate stays dark');
 assert.equal(luma(at(62.26,-132.35,34.22,[-.5,0,-.87],lead,1)),0,'lead stays dark');
 assert.equal(luma(at(62.26,-132.35,34.22,[0,1,0],stone,1)),0,'not the tops');
 assert.equal(luma(at(90,-140,34.22,[-.5,0,-.87],stone)),0,'not the gables away from the tower');
 assert.equal(luma(at(62.26,-132.35,25,[-.5,0,-.87],stone)),0,'not the body below the attic');
});

// pass 3 (the p2 HOLD score, night x 783-820 y 315-355: one stack lit on its front face and navy on its side, a seam at x 803): the night
// block run at every vertex of every stack, stacks whose ranges touch counted as one object, lit everywhere or nowhere (vertical stone faces)
test('wave 16 night: no stack is split: each stack is lit on every wall face or on none',()=>{
 const code=block(frag('waverley-frontage-structure'),'balmoral-tower-foot');
 const g=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry;
 const pos=g.getAttribute('position'),nor=g.getAttribute('normal'),col=g.getAttribute('color'),ps=g.getAttribute('paintStone');
 const ranges=built.group.getObjectByName('waverley-frontage')!.userData.frontage.hotel.stacks as [number,number][];
 const boxOf=([s0,s1]:[number,number])=>{let a=[Infinity,Infinity],b=[-Infinity,-Infinity];for(let i=s0;i<s1;i++){a=[Math.min(a[0]!,pos.getX(i)),Math.min(a[1]!,pos.getZ(i))];b=[Math.max(b[0]!,pos.getX(i)),Math.max(b[1]!,pos.getZ(i))];}return [a,b] as const;};
 const boxes=ranges.map(boxOf),touch=(p:number,q:number)=>[0,1].every(k=>boxes[p]![0][k]!<=boxes[q]![1][k]!+.25&&boxes[q]![0][k]!<=boxes[p]![1][k]!+.25);
 const group=ranges.map((_,i)=>i);const find=(i:number):number=>group[i]===i?i:(group[i]=find(group[i]!));
 for(let p=0;p<ranges.length;p++)for(let q=p+1;q<ranges.length;q++)if(touch(p,q))group[find(p)]=find(q);
 const lit=new Map<number,Set<boolean>>();let walls=0;
 for(let r=0;r<ranges.length;r++)for(let i=ranges[r]![0];i<ranges[r]![1];i++){
  const c=[col.getX(i),col.getY(i),col.getZ(i)];if(Math.abs(nor.getY(i))>.5||luma(c)<.15)continue;
  const vars:Record<string,Value>={vStationLampWorld:[pos.getX(i),pos.getY(i),pos.getZ(i)],vStationLampNormal:[nor.getX(i),nor.getY(i),nor.getZ(i)],trimHeight:pos.getY(i)-P,
   diffuseColor:[...c,1],trimRadiance:[0,0,0],vPaintStone:[ps.getX(i),ps.getY(i)]};
  glsl.run(code,{vars});walls++;
  const k=find(r);if(!lit.has(k))lit.set(k,new Set());lit.get(k)!.add(luma(vars.trimRadiance as number[])>0);
 }
 const split=[...lit].filter(([,s])=>s.size>1).map(([k])=>k);
 assert.ok(walls>1000,`${walls} stack wall vertices`);
 assert.deepEqual(split,[],`stacks split between lit and unlit: ${split.map(k=>boxes[k]!.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' to ')).join('; ')}`);
 assert.ok([...lit.values()].filter(s=>s.has(true)).length>=4,'the stacks round the tower are lit');
});

// wave 17 (the w16 material p3 HOLD score, night wv-balmoral-east-end x 737-753 y 380-398: the dormer hood under the x 728-761 stack lit
// on its left slope, its right slope in main's flood, a seam at x 753): the 3 m reach round the tower was read per fragment and caught the
// hood. Now only the marked stacks and the tower's own stonework take the tower-foot flood: no other hotel vertex (dormer, hood, gable,
// wall, roof) is lit by it, wherever it stands
test('wave 17 night: the tower-foot flood reaches the stacks and the tower only, never a dormer, hood, gable or roof',()=>{
 const code=block(frag('waverley-frontage-structure'),'balmoral-tower-foot');
 const g=(built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry;
 const pos=g.getAttribute('position'),nor=g.getAttribute('normal'),col=g.getAttribute('color'),ps=g.getAttribute('paintStone');
 const fr=built.group.getObjectByName('waverley-frontage')!.userData.frontage;
 const [h0,h1]=fr.hotelPaint as [number,number],inStack=new Uint8Array(h1);
 for(const [s0,s1] of fr.hotel.stacks as [number,number][])for(let i=s0;i<s1;i++)inStack[i]=1;
 let probed=0;const lit:string[]=[];
 for(let i=h0;i<h1;i++){if(inStack[i])continue;
  const c=[col.getX(i),col.getY(i),col.getZ(i)];
  const vars:Record<string,Value>={vStationLampWorld:[pos.getX(i),pos.getY(i),pos.getZ(i)],vStationLampNormal:[nor.getX(i),nor.getY(i),nor.getZ(i)],trimHeight:pos.getY(i)-P,
   diffuseColor:[...c,1],trimRadiance:[0,0,0],vPaintStone:[ps.getX(i),ps.getY(i)]};
  glsl.run(code,{vars});probed++;
  if(luma(vars.trimRadiance as number[])>0&&lit.length<5)lit.push([pos.getX(i),pos.getY(i)-P,pos.getZ(i)].map(v=>v.toFixed(1)).join(','));
 }
 assert.ok(probed>10000,`${probed} hotel vertices`);
 assert.deepEqual(lit,[],'hotel vertices outside the stacks lit by the tower-foot flood');
});
