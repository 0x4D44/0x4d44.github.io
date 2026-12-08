// Wave 47, the Waverley Steps doors, shadows and shop row (F5; both frontage baselines on 8095ac11, wv-waverley-steps against
// R-wv1-d2): the struts' sun shadows on the floor and the stone by day, framed door leaves, and the gallery shopfronts under fascias
// with glazing bars.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {DOOR_PULL_W46} from '../src/waverley-stepsfit-w46.ts';
import {ROOF_STEEL_W45} from '../src/waverley-steps-w45.ts';
import {DOOR_LEAF_W47,SHOP_ROW_W47,STRUT_SHADE_W47,bakeStrutShadeW47,strutCastersW47,strutFootW47,strutShadeAtW47} from '../src/waverley-stepsdoor-w47.ts';
import type {Strut} from '../src/waverley-stepsdoor-w47.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const steps=()=>scene.parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene.parts.buildings.getObjectByName(name) as THREE.Mesh;
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r!)<1e-4&&Math.abs(c.getY(i)-g!)<1e-4&&Math.abs(c.getZ(i)-b!)<1e-4;};
const luma=(h:number)=>{const [r,g,b]=rgb(h);return .2126*r!+.7152*g!+.0722*b!;};

test('wave 47 F5: a strut shades the point whose sun ray it crosses, not a point beside it, and not its own lit face',()=>{
 const L=[.3,.8,.52].map((v,_,a)=>v/Math.hypot(...a)) as [number,number,number];
 // a 0.1 m arm, 6 m over the floor, running along x
 const arm:Strut=[[-3,6,0],[3,6,0],.1],shade=(p:number[])=>strutShadeAtW47(p as [number,number,number],L,arm)[0];
 const under=(x:number)=>[x-6*L[0]/L[1],0,-6*L[2]/L[1]];
 assert.ok(shade(under(0))>.99,`on its shadow line: ${shade(under(0)).toFixed(3)}`);
 const off=under(0);off[2]!+=.6;assert.equal(shade(off),0,'0.6 m aside: full sun');
 assert.equal(shade(under(5)),0,'past its end: full sun');
 assert.equal(shade([.1*L[0],6+.1*L[1],.1*L[2]]),0,'its own sunlit face');
 // the edge is soft, about the sun's disc a metre of ray, not a blur
 const edge=under(0);edge[2]!+=.1;const s=shade(edge);assert.ok(s>.1&&s<.9,`a soft edge ${s.toFixed(2)}`);
});

test('wave 47 F5 (coordinator: no per-pixel loops): the shadow baked on the CPU into a map on the head\'s plane, read once a pixel, exact on the floor and only under casters above the point',()=>{
 const S=STRUT_SHADE_W47,N=S.texels,px=S.size/N,L=[.3,.8,.52].map((v,_,a)=>v/Math.hypot(...a)) as [number,number,number];
 const arm:Strut=[[-3,6,0],[3,6,0],.1],plane={x:0,z:0,y:0},data=bakeStrutShadeW47([arm],L,plane);
 // a point P takes the texel where its sun ray crosses the plane, and the shade only where the caster stands further up the ray
 const at=(p:number[])=>{const t=(p[1]!-plane.y)/L[1],qx=p[0]!-L[0]*t,qz=p[2]!-L[2]*t,i=Math.floor((qx+S.size/2)/px),j=Math.floor((qz+S.size/2)/px),n=4*(j*N+i);
  const far=data[n+1]!/255*S.tMax,k=Math.min(1,Math.max(0,(far-t-S.over[0])/(S.over[1]-S.over[0])));return data[n]!/255*k*k*(3-2*k);};
 let n=0;for(const x of [-2,-1,0,1,2])for(const dz of [-.3,-.2,0,.2,.3]){const p=[x-6*L[0]/L[1],0,-6*L[2]/L[1]+dz];
  assert.ok(Math.abs(at(p)-strutShadeAtW47(p as [number,number,number],L,arm)[0])<.1,`floor ${p.map(v=>v.toFixed(2))}: baked ${at(p).toFixed(2)}`);n++;}
 assert.equal(n,25);
 assert.ok(at([-6*L[0]/L[1]+3*L[0],3*L[1],-6*L[2]/L[1]+3*L[2]])>.9,'a wall point half way up the ray, under the arm: shaded');
 assert.equal(at([-6*L[0]/L[1]+8*L[0],8*L[1],-6*L[2]/L[1]+8*L[2]]),0,'a point on the same ray above the arm: lit');
 // pass 3b: a lower caster on the same ray does not hide the higher one from a wall point between them
 {const k=-4/L[1],low:Strut=[[-3+L[0]*k,2,L[2]*k],[3+L[0]*k,2,L[2]*k],.1],two=bakeStrutShadeW47([low,arm],L,plane),y=4,p=[L[0]*(y-6)/L[1],y,L[2]*(y-6)/L[1]];
  const t=(p[1]!-plane.y)/L[1],i=Math.floor((p[0]!-L[0]*t+S.size/2)/px),j=Math.floor((p[2]!-L[2]*t+S.size/2)/px),n=4*(j*N+i);
  assert.ok(two[n]!>200&&two[n+1]!/255*S.tMax>t+S.over[1],`the arm 6 m up still over the point 4 m up: far ${(two[n+1]!/255*S.tMax).toFixed(1)} m, the point ${t.toFixed(1)} m`);}
 // the day program: one texture read, no loop in the block
 const mat=mesh('waverley-steps-wall').material as THREE.Material;
 const compile=()=>{const s={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};mat.onBeforeCompile(s as never,undefined as never);return s;};
 const day=compile(),block=day.fragmentShader.split('// steps-strut-shade-w47-begin')[1]!.split('// steps-strut-shade-w47-end')[0]!;
 assert.ok(!/\bfor\s*\(|\bwhile\b/.test(block)&&!day.fragmentShader.includes('uW47Struts'),'no loop, no caster array');
 assert.equal(block.match(/texture2D\(/g)?.length,1,'one read of the baked map');
 assert.ok(day.uniforms.uW47Shadow?.value instanceof THREE.DataTexture&&(day.uniforms.uW47Shadow.value as THREE.DataTexture).image.width===N,'the baked map bound');
});

test('wave 47 F5: the casters are the near trees\' trunks and arms, the framing tubes and the ties; the day program shades by them, the night\'s does not',()=>{
 const st=steps(),all=st.struts as [number[],number[],number][];
 assert.ok(all.length>=60,`${all.length} struts logged`);
 assert.ok(all.some(s=>Math.abs(s[2]-STRUT_SHADE_W47.tie)<1e-9)&&all.some(s=>Math.abs(s[0][0]-s[1][0])<1e-9&&Math.abs(s[0][2]-s[1][2])<1e-9&&s[1][1]-s[0][1]>2),'ties and upright trunks');
 const mat=mesh('waverley-steps-wall').material as THREE.Material;
 const compile=()=>{const s={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};mat.onBeforeCompile(s as never,undefined as never);return s;};
 const day=compile();
 assert.ok(day.fragmentShader.includes('// steps-strut-shade-w47-begin')&&day.fragmentShader.includes('// steps-skin-relief-begin'),'by day, with the skin relief');
 {const apply=day.fragmentShader.split('// steps-strut-shade-w47-begin')[1]!;for(const h of [STEPS_COLOURS.tree,ROOF_STEEL_W45])assert.ok(apply.includes(`vec3(${rgb(h).map(v=>v!.toFixed(4)).join(', ')})`),`${h.toString(16)} faces exempt (pass 2: the dapple read as stains)`);}
 assert.ok(day.fragmentShader.indexOf('steps-strut-shade-w47-begin')>day.fragmentShader.indexOf('#include <lights_fragment_end>'),'on the direct light');
 // the scene's casters baked for a noon sun shade part of the head's floor
 const sd=(mat.userData.strutShadeW47 as {plane:{x:number;z:number;y:number}}),L=[.3,.8,.52].map((v,_,a)=>v/Math.hypot(...a)) as [number,number,number];
 const cast=steps().struts.length&&bakeStrutShadeW47(strutCastersW47(steps().struts,[sd.plane.x,sd.plane.z]),L,sd.plane);let dark=0;for(let n=0;n<(cast as Uint8Array).length;n+=4)if((cast as Uint8Array)[n]!>200)dark++;
 assert.ok(dark>2000,`${dark} shaded texels`);
 const level=WAVERLEY_REAR_COLUMN_NIGHT.level.value;WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;
 try{const night=compile();assert.ok(!night.fragmentShader.includes('w47')&&!('uW47Shadow' in night.uniforms),'not at night');}
 finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;}
});

test('wave 47 pass 3 F5 (the p2 scorer): no cans or trunk foot cast (the blobs), crisp thin tie shadows, and the near trunk\'s foot takes no shade (the seam)',()=>{
 const S=STRUT_SHADE_W47,all=steps().struts as Strut[],cs=strutCastersW47(all,[0,0].map((_,k)=>all[0]![0][k===0?0:2]) as [number,number]);
 // re-pinned wave 48 (waverley-stepsshade-w48.ts, STEPS_FOOT_W48: the trunk's short upright foot segment casts, so its shadow meets the
 // foot, the w47 p2 scorer's lit crescent at x ~218-232 y ~512-524); every other member under minLength (the floodlight cans) still casts nothing
 const upright=(c:Strut)=>Math.abs(c[0][0]-c[1][0])<1e-9&&Math.abs(c[0][2]-c[1][2])<1e-9;
 assert.ok(cs.every(c=>upright(c)||Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1],c[1][2]-c[0][2])>=S.minLength),'no member under minLength casts');
 assert.ok(all.some(c=>Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1],c[1][2]-c[0][2])<S.minLength),'(there are short members to leave out)');
 assert.ok(S.tie<=.11&&S.soft[0]<=.015&&S.soft[1]<=.003,'thin, crisp');
 const foot=strutFootW47(all);assert.ok(foot,'the near trunk\'s foot found');
 const near=steps().nearTree as {x:number;z:number;y0:number};
 assert.ok(Math.hypot(near.x-foot![0],near.z-foot![1])<1e-6&&foot![3]>near.y0+.3&&foot![3]<near.y0+.5,'at the near tree, its top just over the foot segment');
 const mat=mesh('waverley-steps-wall').material as THREE.Material,s0={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};mat.onBeforeCompile(s0 as never,undefined as never);
 assert.ok(s0.fragmentShader.includes('uW47Foot.w')&&(s0.uniforms.uW47Foot!.value as THREE.Vector4).w===foot![3],'the shader leaves the foot out');
 assert.ok(s0.fragmentShader.includes('reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3('),'the shade a touch cooler');
});

test('wave 47 F5: each mall door leaf framed, stiles and a bottom rail in a mid bronze between the jambs and the pulls',()=>{
 assert.ok(luma(DOOR_LEAF_W47.tone)>luma(STEPS_COLOURS.doorFrame)&&luma(DOOR_LEAF_W47.tone)<luma(DOOR_PULL_W46),'apart from the jambs');
 const st=steps(),e=st.entrance as {s0:number;s1:number;y:number},f=st.frame,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 const a=f.at(e.s0,0),b=f.at(e.s1,0);let leaf=0,far=0;
 for(let i=0;i<P.count;i++)if(same(C,i,DOOR_LEAF_W47.tone)){const y=P.getY(i)-e.y;if(y>=.28-1e-6&&y<=2.6&&Math.min(Math.hypot(P.getX(i)-a[0],P.getZ(i)-a[1]),Math.hypot(P.getX(i)-b[0],P.getZ(i)-b[1]))<1.6)leaf++;else far++;}
 assert.equal(leaf,2*3*24,'two stiles and a bottom rail on each of two leaves');assert.equal(far,0,'nowhere else');
 assert.equal(st.doorLeafFrames,2);
});

test('wave 47 F5: every gallery shopfront under a blue fascia, its glass split by glazing bars over a stall rail',()=>{
 const lin=steps().lining as {gallery:number;fascias:number};
 assert.ok(lin.gallery>=6&&lin.fascias===lin.gallery,`${lin.fascias} fascias over ${lin.gallery} gallery shopfronts`);
 const S=mesh('waverley-frontage-structure').geometry.getAttribute('color');let panel=0;for(let i=0;i<S.count;i++)if(same(S,i,STEPS_COLOURS.signPanel))panel++;
 const shop=steps().lining.shopfronts as number;
 assert.ok(panel>=4*(shop+lin.fascias),`${panel} sign panel vertices for ${shop} shopfronts and ${lin.fascias} fascias`);
 assert.ok(SHOP_ROW_W47.lights>=3&&SHOP_ROW_W47.fascia>=.4&&SHOP_ROW_W47.bar*2>=.08,'bars and a fascia that read at the walk\'s 20 m');
});
