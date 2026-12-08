// Wave 50, platform deck repair (station baseline 9fbd9a3b s2, S3: "some near flags are now hard dark rectangles", "the face grime is
// blocky, low-resolution dark smears"): the dark tail clipped and graded within the flag and the dark repairs, the face's block soot graded
// (web/src/waverley-deckfix-w50.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W50_DECKFIX,WAVERLEY_W50_FACEFIX,waverleyW50Clip,waverleyW50GradeMean} from '../src/waverley-deckfix-w50.ts';
import {WAVERLEY_W49_FACEWEAR} from '../src/waverley-deckwear-w49.ts';

test('W50 S3 1: the flags\' dark tail clipped and graded within the flag, inside wave 49\'s block, day and night',()=>{
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 for(const level of [0,1]){glow.setLevel(level);
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);glow.setLevel(0);const fs=t.fragmentShader;
  const d=fs.indexOf('float w49Dev ='),a=fs.indexOf('waverley-w50-deckfix-begin'),e=fs.indexOf('waverley-w50-deckfix-end'),u=fs.indexOf('+ w49Dev;'),s=fs.indexOf('w48T = w49Tone');
  assert.ok(d>0&&d<a&&a<e&&e<u&&u<s,`after the deviation is formed, before the tone and stains use it (level ${level})`);
  assert.equal(fs.split('waverley-w50-deckfix-begin').length,2,'laid once');
  const blk=fs.slice(a,e);
  assert.ok(blk.includes('w49Dev *= w49Dev < 0.0 ? w50G : 1.0;'),'only the darker side graded');
  assert.ok(blk.includes('w49Gs *= w50G;'),'the stains graded too');
  // wave 42's dark repairs graded across, after their tone is drawn and before it is laid
  const r0=fs.indexOf('float w42T ='),ra=fs.indexOf('waverley-w50-repair-begin'),re=fs.indexOf('waverley-w50-repair-end'),r1=fs.indexOf('w42K *= mix(1.0, w42T, w42In)');
  assert.ok(r0>0&&r0<ra&&ra<re&&re<r1,`inside wave 42's repair (level ${level})`);
  const rb=fs.slice(ra,re);
  assert.ok(rb.includes('if (w42Dark)')&&rb.includes('w42T = 1.0 - (1.0 - w42T) * mix('),'only the dark repairs, their darkening scaled');
 }
 // the darkest flags (wave 49's deviation reached about -.45) come back past the knee, the lighter side untouched
 const D=WAVERLEY_W50_DECKFIX;
 assert.ok(waverleyW50Clip(-.45)>=-(D.knee+D.soft)&&waverleyW50Clip(-.45)>-.2,`the darkest ${waverleyW50Clip(-.45).toFixed(3)} (was -.45)`);
 assert.equal(waverleyW50Clip(.3),.3);assert.equal(waverleyW50Clip(-D.knee/2),-D.knee/2);
 for(let x=-.6;x<0;x+=.01)assert.ok(waverleyW50Clip(x+.01)>=waverleyW50Clip(x)-1e-12,'still in order: a darker flag stays darker');
 // graded across the flag: the joints darker than the middle, the flag's level near kept
 assert.ok(D.grade[1]>=1.8*D.grade[0],'darker at the joints than along the trodden middle');
 const g=waverleyW50GradeMean();assert.ok(g>.9&&g<1.05,`the grade's mean ${g.toFixed(3)}`);
});

type Rect={style:string;a:[number,number,number,number]};
const paint=async()=>{
 const rects:Rect[]=[],grads:{y:[number,number];stops:[number,string][]}[]=[];let style='';
 const ctx=new Proxy({},{get:(_,k:string)=>/^create/.test(k)?(...a:number[])=>{const gr={y:[a[1]??0,a[3]??0] as [number,number],stops:[] as [number,string][],addColorStop:(o:number,c:string)=>gr.stops.push([o,c])};grads.push(gr);return gr;}:(...a:number[])=>{if(k==='fillRect')rects.push({style,a:[a[0]??0,a[1]??0,a[2]??0,a[3]??0]});},
  set:(_,k:string,v)=>{if(k==='fillStyle')style=typeof v==='string'?v:`grad${grads.indexOf(v)}`;return true;}});
 const d=globalThis as {document?:unknown},had=d.document;d.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
 try{const {stationTexture}=await import('../src/waverley-station-textures.ts'+'?w50') as typeof import('../src/waverley-station-textures.ts');assert.ok(stationTexture('coursing'));}
 finally{d.document=had;}
 return {rects,grads};
};

test('W50 S3 2: each sooted block partly flat, the rest graded to its foot',async()=>{
 assert.ok(WAVERLEY_W50_FACEFIX.flat<=.5,'at least half the soot graded (d5a4b8d6 s2: "blocky ... pixel blocks")');
 const {rects,grads}=await paint(),F=WAVERLEY_W49_FACEWEAR,rgb=`rgba(${F.rgb},`;
 const flat=rects.filter(r=>r.style.startsWith(rgb));
 assert.ok(flat.length>=26,`${flat.length} sooted blocks`);
 let n=0;
 for(const r of flat){const i=rects.indexOf(r),next=rects[i+1]!,gr=grads[Number(next.style.replace('grad',''))];
  assert.ok(next.style.startsWith('grad')&&gr,'a gradient follows each flat soot');
  assert.deepEqual(next.a,r.a,'over the same block');
  assert.equal(gr!.y[0],r.a[1],'from the block\'s foot');assert.equal(gr!.y[1],r.a[1]+r.a[3],'to its top');
  const af=Number(r.style.match(/,([\d.]+)\)$/)![1]),a0=Number(gr!.stops.find(([o])=>o===0)![1].match(/,([\d.]+)\)$/)![1]),a1=Number(gr!.stops.find(([o])=>o===1)![1].match(/,([\d.]+)\)$/)![1]);
  assert.ok(Math.abs(a0-2*af*(1-WAVERLEY_W50_FACEFIX.flat)/WAVERLEY_W50_FACEFIX.flat)<=.0005*(1+2*(1-WAVERLEY_W50_FACEFIX.flat)/WAVERLEY_W50_FACEFIX.flat)+1e-9&&a1===0,`graded ${a0} at the foot to none (flat ${af})`);
  assert.ok(a0>af||a0===0,'the foot darker than the flat part (a faint blot may round to none)');
  assert.ok(af<=.6*WAVERLEY_W50_FACEFIX.soot*WAVERLEY_W50_FACEFIX.flat+1e-9,'soot, not paint');n++;}
 assert.equal(n,flat.length);
});
