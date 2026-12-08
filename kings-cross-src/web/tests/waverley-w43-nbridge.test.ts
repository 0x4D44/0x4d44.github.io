// Wave 43 North Bridge (frontage baselines 38ed197f, F3): the spandrel arcade finer and stockier (waverley-nbarcade-w43.ts), the rib
// web's light-to-shadow fall by day and the deck's lamp pools round at night (waverley-nbridge-w43.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {NORTH_BRIDGE,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {NB_ARCADE_W43,northArcadeHeadsW43} from '../src/waverley-nbarcade-w43.ts';
import {NB_DECK_POOLS_W43,NB_RIB_W43,northBridgeDeckPoolSizeW43,northRibW43} from '../src/waverley-nbridge-w43.ts';
import {NB_RIB_W42,northRibW42} from '../src/waverley-nbridge-w42.ts';
import {NB_RIB_W41} from '../src/waverley-nbpiers-w41.ts';
import {NB_STANDARD_SELECT} from '../src/waverley-bridge-lamps.ts';
import type {LampSpot} from '../../core/streetlights.ts';
import {Batch,rgb,type V3} from '../src/materials.ts';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh;
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;

test('wave 43 F3: the outer arcade 24 bays a span, posts about 0.3 of a bay, each head springing from its posts\' faces',()=>{
 const K=NB_ARCADE_W43,pitch=NORTH_BRIDGE.spanLength/K.bays;
 // R-wv1-a: about 17-18 px a bay at 1280 wide over the centre span (38ed197f drew 20 bays, about 20 px)
 assert.ok(K.bays>20&&pitch>=2&&pitch<=2.4,`${K.bays} bays, ${pitch.toFixed(2)} m a bay`);
 // pass 4 (the p1 LAND score: still slender; R-wv1-a's posts near the void's width): 0.4 m of a 2.2 m bay
 assert.ok(2*K.postHalf>=.38&&2*K.postHalf/pitch>=.17,`posts ${(2*K.postHalf/pitch).toFixed(2)} of a bay (were 0.08)`);
 // a straight girder along z, its west face (t 0), deck soffit 10 m up and rib top 7 m up, so every bay takes a full head
 const b=new Batch({colored:true}),arcade=rgb(0xe4dcc4),fill=rgb(0x7a898a),out:V3=[-1,0,0],sa=3,length=NORTH_BRIDGE.spanLength;
 northArcadeHeadsW43(b,{f:{at:(s,t)=>[20*(t-.5),s],width:()=>20},t:0,sa,length,halfDepth:.2,springDrop:.87,soffit:()=>10,ribTop:()=>7,arcade,fill,outward:out,lean:.3});
 const v=Array.from({length:b.count},(_,i)=>({z:b.positions[3*i+2]!,y:b.positions[3*i+1]!,c:b.colors.slice(3*i,3*i+3)}));
 const heads=v.filter(p=>p.c.every((x,k)=>Math.abs(x-arcade[k]!)<1e-6)),fills=v.filter(p=>p.c.every((x,k)=>Math.abs(x-fill[k]!)<1e-6));
 assert.equal(heads.length,K.bays*K.segments*24,'one head a bay, `segments` boxes each');
 assert.equal(fills.length,K.bays*K.segments*4,'and its plate');
 // no head reaches into a post: the springing at the post's face, not its centre (only the chord box's own thickness inside)
 const off=(z:number)=>{const u=((z-sa)%pitch+pitch)%pitch;return Math.min(u,pitch-u);};
 assert.ok(Math.min(...heads.map(p=>off(p.z)))>=K.postHalf-.08,`a head ${Math.min(...heads.map(p=>off(p.z))).toFixed(3)} m from a post's station`);
 assert.ok(Math.min(...fills.map(p=>off(p.z)))>=K.postHalf-1e-6,'the plate from the post\'s face');
 // the crown under the soffit
 assert.ok(Math.max(...heads.map(p=>p.y))<10&&Math.max(...heads.map(p=>p.y))>10-.87+K.headRise-.01,'the crown under the deck soffit');
 // no head where there is no depth for one
 const c=new Batch({colored:true});
 northArcadeHeadsW43(c,{f:{at:(s,t)=>[20*(t-.5),s],width:()=>20},t:0,sa,length,halfDepth:.2,springDrop:.87,soffit:()=>10,ribTop:()=>9.5,arcade,fill,outward:out,lean:.3});
 assert.equal(c.count,0,'no head over the crown');
});

const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const run=(glsl:string,ps:number[],c:readonly number[],width=1/10)=>{
 const was=DERIVATIVES.width;DERIVATIVES.width=width;const nrm=[-1,0,0];
 try{const vars={vPaintStone:ps,vColor:[...c],vNormal:nrm,vViewPosition:nrm.map(x=>10*x),cameraPosition:nrm.map(x=>10*x),viewMatrix:I,diffuseColor:[...c,1]};
  new Glsl('').run(glsl,{vars} as never);return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};

test('wave 43 F3: the rib web falls from lit over the lip to shade under the top flange, a step every pixel at native size',()=>{
 const cream=rgb(0xe4dcc4),w42=northRibW42(),w43=w42+northRibW43();
 // after wave 41's foot shade (the web as wave 42 receives it) the factor wave 43 leaves, on a 10 px web (v a tenth a pixel)
 const foot=(v:number)=>{const x=Math.min(1,Math.max(0,v/NB_RIB_W41.rise));return NB_RIB_W41.foot+(1-NB_RIB_W41.foot)*x*x*(3-2*x);};
 const at=(v:number,u=100.4)=>luma(run(w43,[-.1-.3*v,u],cream.map(x=>x*foot(v))))/luma(cream);
 const vs=[.12,.2,.28,.36,.44,.52,.6,.68,.76];
 const ls=vs.map(v=>at(v));
 for(let i=1;i<ls.length;i++)assert.ok(ls[i]!<ls[i-1]!-.03,`falling at v ${vs[i]}: ${ls.map(x=>x.toFixed(2)).join(' ')}`);
 assert.ok(ls[0]!>=1.05&&at(.95)<=.42,`lit ${ls[0]!.toFixed(2)} over the lip to shade ${at(.95).toFixed(2)} under the flange`);
 // wave 42's flat steps gone: its lit plate at v 0.42 and its shade from 0.55 up were each flat
 const old=(v:number)=>luma(run(w42,[-.1-.3*v,100.4],cream.map(x=>x*foot(v))))/luma(cream);
 assert.ok(Math.abs(old(.6)-old(.9))<.02,'wave 42 flat in its shade');
 assert.ok(at(.6)-at(.8)>.12,`wave 43 falls across it: ${at(.6).toFixed(2)} to ${at(.8).toFixed(2)}`);
 assert.ok(Math.abs(at(.02)-NB_RIB_W42.lip[1]!)<.02,`the lit lip kept: ${at(.02).toFixed(3)}`);
 assert.ok(Math.abs(at(.5,300)-at(.5))<1e-6,'across a strap too');
 // the web's mean held within 12 % of wave 42's (a fall, not a darkening; pass 2: 0.9)
 const mean=(f:(v:number)=>number)=>{let s=0;for(let i=0;i<50;i++)s+=f((i+.5)/50);return s/50;};
 assert.ok(Math.abs(mean(at)/mean(old)-1)<.12,`mean ${(mean(at)/mean(old)).toFixed(2)} of wave 42's`);
 assert.deepEqual(run(w43,[.64,10],cream),run(w42,[.64,10],cream),'unmarked: untouched');
 assert.ok(NB_RIB_W43.lit>NB_RIB_W43.shade);
});

test('wave 43 F3: in the day program only, after wave 42\'s rib chunk',()=>{
 const m=mesh.material as THREE.Material,compile=()=>{const lib=THREE.ShaderLib.lambert!,s={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 const day=compile();
 assert.ok(day.includes('// north-rib-w43-begin'),'in the day program');
 assert.ok(day.indexOf('// north-rib-w43-begin')>day.indexOf('// north-rib-w42-end'),'after wave 42');
 WAVERLEY_REAR_COLUMN_NIGHT.level.value=1;try{assert.ok(!compile().includes('w43'),'not in the night program');}finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}
});

test('wave 43 F3 night: each lamp on North Bridge\'s deck pools round and 4 m; every other lamp keeps its own',()=>{
 const frame={length:100,at:(s:number,t:number):[number,number]=>[20*(t-.5),s]};
 const spot=(x:number,z:number,y:number)=>({x,z,y,yaw:0,height:8,kind:0,slope:[0,0]}) as unknown as LampSpot;
 const on=spot(8,40,18),off=spot(30,40,18),under=spot(2,40,NB_STANDARD_SELECT.floor-6);
 const size=northBridgeDeckPoolSizeW43([on,off,under],frame,(s)=>s===under?[12,2.8]:undefined);
 const [a,c]=size(on,0)!;
 assert.equal(a,c,'round from above (night wv-overview)');
 assert.ok(a<=4.6&&a===NB_DECK_POOLS_W43.size,`${a} m: no longer than wave 42's along and a third under its 6.6 m across`);
 assert.equal(size(off,1),undefined,'off the bridge, the default');
 assert.deepEqual(size(under,2),[12,2.8],'the fallback kept');
});
