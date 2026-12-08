// Wave 48 North Bridge pier faces (frontage baseline f3d31027, F3): the piers' grey checker replaced by channelled, sooted
// rustication by day (waverley-pierface-w48.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {NORTH_BRIDGE,NORTH_PIER,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {northPierW39} from '../src/waverley-bridges-w39.ts';
import {northPierW41} from '../src/waverley-nbpiers-w41.ts';
import {northPierW42} from '../src/waverley-nbridge-w42.ts';
import {NB_PIERFACE_W48,northPierFaceW48} from '../src/waverley-pierface-w48.ts';
import {rgb} from '../src/materials.ts';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const run=(glsl:string,p:number[],nrm:number[],ps:number[],c:readonly number[],width=.01)=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=width;
 try{const vars={vPaintStone:ps,vColor:[...c],vNormal:nrm,vViewPosition:nrm.map(v=>10*v),cameraPosition:p.map((v,k)=>v+10*nrm[k]!),viewMatrix:I,diffuseColor:[...c,1]};
  new Glsl('').run(glsl,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
const CAP=20,box={c:[0,0] as [number,number],along:10,across:10,cap:[CAP,CAP] as [number,number]};
const base=northPierW39([box],[0,1],[-1,0])+northPierW41([box],[0,1],[-1,0])+northPierW42([box],[0,1],[-1,0]),w48=base+northPierFaceW48([box],[0,1],[-1,0]);
const stone=rgb(NORTH_PIER.stone[0]!),F=NORTH_PIER.fine,B=NORTH_PIER.block;
// a west face (normal -x, along it world z: the shader's along-face coordinate is -z), at `w` m a pixel (the near pier about 0.065)
const at=(g:string,z:number,y:number,w=.065,c=stone)=>luma(run(g,[-9,y,z],[-1,0,0],[F,0],c,w));
// the middle of stone (row, k): rows from datum 0, staggered half a block on odd rows
const mid=(row:number,k:number):[number,number]=>[-((k+.5-.5*(row%2))*B),(row+.5)*F];
const stdRel=(a:number[])=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)/m;};

test('wave 48 F3: no checker: across every perpend and bed joint the stone keeps its tone, where BASE stepped stone to stone',()=>{
 // 0.2 m either side of each perpend (rows 20-29, the box's stones) and of each bed joint (a quarter block off the stone middle, so the staggered course above is mid-stone too): a checker steps there, a streak does not
 const steps=(g:string)=>{const a:number[]=[];for(let r=20;r<29;r++)for(let k=1;k<7;k++){const [z,y]=mid(r,k),zp=z-B/2;
  a.push(Math.abs(at(g,zp+.2,y)/at(g,zp-.2,y)-1),Math.abs(at(g,z-B/4,(r+1)*F+.2)/at(g,z-B/4,(r+1)*F-.2)-1));}return a;};
 const max=(a:number[])=>Math.max(...a),mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length;
 assert.ok(mean(steps(base))>.1,`BASE's stones checkered: mean step ${mean(steps(base)).toFixed(3)}`);
 // a streak's soft slope moves a 0.4 m span a little (under 0.1); a checker's stone-edge steps moved BASE's by 0.3 on average
 assert.ok(mean(steps(w48))<.04&&max(steps(w48))<.12,`wave 48's stones even: mean step ${mean(steps(w48)).toFixed(3)}, largest ${max(steps(w48)).toFixed(3)}`);
});

test('wave 48 F3: channelled rustication: a dark channel at every bed joint, the stone over it shaded, the stone under it lit',()=>{
 const row=26,[z,y]=mid(row,2),face=at(w48,z,y),j=(row+1)*F;
 assert.ok(at(w48,z,j)<.5*face,`the channel's root ${(at(w48,z,j)/face).toFixed(2)} of the face`);
 assert.ok(at(w48,z,j+.065)<.8*face,`the upper stone's arris shaded ${(at(w48,z,j+.065)/face).toFixed(2)}`);
 assert.ok(at(w48,z,j-.065)>1.2*face,`the lower stone's arris lit ${(at(w48,z,j-.065)/face).toFixed(2)}`);
 const [zp]=mid(row,3),perp=-((3-.5*(row%2))*B);
 assert.ok(at(w48,perp,y)<.85*face&&at(w48,perp,y)>at(w48,z,j),'the perpend a finer line than the channel');
 assert.ok(Math.abs(at(w48,zp,y)/face-1)<.05,'the next stone the same tone');
 // at the far pier (0.13 m a pixel) the relief eased, so 5 px courses part without striping
 const near=at(w48,z,j)/face,far=at(w48,z,j,.13)/at(w48,z,y,.13);
 assert.ok(far>near+.15&&far<.85,`far root ${far.toFixed(2)} against near ${near.toFixed(2)}`);
});

test('wave 48 F3: soot darkens the face downward from the cap, in long soft streaks with no square edges',()=>{
 // eight stones a course, all inside the pier's box (|z| < 10)
 const down=(d:number)=>{const ys=CAP-d,row=Math.floor(ys/F);let s=0;for(let k=0;k<8;k++){const [z,y]=mid(row,k);s+=at(w48,z,y);}return s/8;};
 assert.ok(down(.6)>down(3)&&down(3)>down(8),`falling: ${[.6,3,8].map(d=>down(d).toFixed(3)).join(' > ')}`);
 assert.ok(down(8)<.88*down(.6),`the foot ${(down(8)/down(.6)).toFixed(2)} of the head`);
 // streaks: deep under the cap, stone middles vary along the face (and not without the streaks), but smoothly: 5 cm apart never steps
 // more than 3%
 const row=Math.floor((CAP-6)/F),y=(row+.5)*F,still=base+northPierFaceW48([box],[0,1],[-1,0],{...NB_PIERFACE_W48,amp:0});
 const along=(g:string)=>stdRel(Array.from({length:8},(_,k)=>at(g,mid(row,k)[0],y)));
 assert.ok(along(w48)>.04&&along(still)<.01,`streaks along the face ${along(w48).toFixed(3)} (without them ${along(still).toFixed(3)})`);
 for(const [z] of [mid(row,1),mid(row,4),mid(row,7)])for(let d=-.5;d<.5;d+=.05){
  const a=at(w48,z+d,y),b=at(w48,z+d+.05,y);assert.ok(Math.abs(a/b-1)<.03,`no step at z ${(z+d).toFixed(2)}`);}
});

test('wave 48 F3: the face\'s median at R-wv1-a\'s level; nothing outside the pier, over the cap\'s shadow or unmarked changes',()=>{
 // pass 2: MEASURED on the p1 capture the near pier's median rose 36 to 50 luma (R-wv1-a 37-41) at this model's 1.07 of the
 // face level (waves 41-42's: NB_PIERFACE_W48.level of the stone), so its top 4 m now sit at 0.75-0.95 of it (0.88)
 const med=(g:string)=>{const a:number[]=[];for(let i=0;i<24;i++)for(let r=0;r<24;r++)a.push(at(g,-(i*.37+.1),CAP-4+r*F/4));a.sort((x,y)=>x-y);return a[a.length/2|0]!;};
 const lv=luma(stone)*NB_PIERFACE_W48.level;
 assert.ok(med(w48)/lv>.75&&med(w48)/lv<.95,`the median ${(med(w48)/lv).toFixed(2)} of the face level`);
 const pt=(g:string,p:number[],ps=[F,0],c=stone)=>run(g,p,[-1,0,0],ps,c);
 assert.deepEqual(pt(w48,[-30,2,0]),pt(base,[-30,2,0]),'outside the pier\'s box');
 assert.deepEqual(pt(w48,[-9,19.9,0]),pt(base,[-9,19.9,0]),'in the cap\'s shadow');
 assert.deepEqual(pt(w48,[-9,2,0],[0,0]),pt(base,[-9,2,0],[0,0]),'not the shaft\'s coursing');
 assert.deepEqual(run(w48,[-9,2,0],[0,1,0],[F,0],stone),run(base,[-9,2,0],[0,1,0],[F,0],stone),'the course tops');
 assert.ok(NB_PIERFACE_W48.head>NB_PIERFACE_W48.foot,'soot by depth: the head lighter than the foot');
});

test('wave 48 F3: in the day program only, after wave 42, a box for every pier; no triangle added',()=>{
 const m=mesh.material as THREE.Material,compile=()=>{const lib=THREE.ShaderLib.lambert!,s={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 const day=compile();
 assert.ok(day.includes('// north-pierface-w48-begin'),'in the day program');
 const block=day.slice(day.indexOf('// north-pierface-w48-begin'),day.indexOf('// north-pierface-w48-end'));
 assert.equal(block.split('float p48Cap').length-1,NORTH_BRIDGE.piers.length,'one box a pier');
 assert.ok(day.indexOf('// north-pierface-w48-begin')>day.indexOf('// north-piers-w42-end'),'after wave 42');
 WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;try{const night=compile();assert.ok(!night.includes('north-pierface-w48'),'not in the night program');}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}
});
