// Wave 40 fabric (C5; both b3b73706 city baselines, wv-calton-hill-panorama and wv-overview): the far stone's block-by-block sandstone
// hue and the far slates' per-roof value (web/src/waverley-fabric-w40.ts), each run through the GLSL evaluator, and each in its program.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {OLD_TOWN_Z} from '../src/waverley-city.ts';
import {CASTLE_CRAG} from '../src/waverley-city-monuments.ts';
import {WAVERLEY_W40_ROOFS,waverleyW40RoofsCore,WAVERLEY_W40_STONE,waverleyW40StoneCore} from '../src/waverley-fabric-w40.ts';
import {Glsl} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=(c:readonly number[])=>(Math.atan2(Math.sqrt(3)*(c[1]!-c[2]!),2*c[0]!-c[1]!-c[2]!)*180/Math.PI+360)%360;
/** The stone grade on a lit colour `rgb` (its `fill` share from the sky, all of it by default) of a stone `albedo` at world (x, z), `dist`
 *  m off, the block's draw `r`, by day or night. */
function stone(o:{rgb:readonly number[];fill?:number;albedo?:readonly number[];r:number;dist:number;z?:number;x?:number;day?:number;on?:number}):number[]{
 const vars:Record<string,unknown>={w40D:[...o.rgb],w40I:o.rgb.map(v=>v*(o.fill??1)),diffuseColor:[...(o.albedo??[.4,.36,.3]),1],w40Day:o.day??1,w40R:o.r,w40On:o.on??1,vBounceW:[o.x??0,10,o.z??0],vViewPosition:[0,0,o.dist]};
 new Glsl('').run(waverleyW40StoneCore(OLD_TOWN_Z,CASTLE_CRAG.box),{vars:vars as never});
 return vars.w40D as number[];
}
const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
const roofK=(o:{r:number;dist:number;up:number;day?:number;x?:number;z?:number}):number=>{
 const vars:Record<string,unknown>={w40K:1,w40Day:o.day??1,w40R:o.r,vSlateUp:o.up,vSlateW:[o.x??0,10,o.z??0],vViewPosition:[0,0,o.dist]};
 new Glsl('').run(waverleyW40RoofsCore(CASTLE_CRAG.box),{vars:vars as never});return vars.w40K as number;};

test('W40 C5: far stone in shade (BASE rose-grey, hue ~0, all sky fill) takes a sandstone hue at its own light; the blocks spread along the photo\'s line, none past the cap',()=>{
 const shade=[.235,.21,.21],albedo=[.4,.36,.3]; // BASE's commonest shaded wall colour (60,54,54)/255; a buff stone, hue 36
 assert.ok(hue(shade)<5);
 const out=Array.from({length:40},(_,i)=>stone({rgb:shade,albedo,r:(i+.5)/40,dist:600,z:OLD_TOWN_Z-100}));
 for(const c of out)assert.ok(Math.abs(luma(c)-luma(shade))<.002,`New Town keeps its light: ${luma(c).toFixed(4)}`);
 const hues=out.map(hue).sort((a,b)=>a-b),sats=out.map(sat).sort((a,b)=>a-b),p=(a:number[],q:number)=>a[Math.floor(q*(a.length-1))]!;
 assert.ok(p(hues,.1)>=WAVERLEY_W40_STONE.cap[0]-.01&&p(hues,.9)<=WAVERLEY_W40_STONE.cap[1]+.01&&p(hues,.9)-p(hues,.1)>=4,`hue p10/90 ${p(hues,.1).toFixed(1)}/${p(hues,.9).toFixed(1)} about the stone's ${hue(albedo).toFixed(1)}`);
 assert.ok(p(sats,.1)>.95*sat(albedo)&&p(sats,.9)>1.3*sat(albedo)&&p(sats,.9)>1.3*p(sats,.1),`saturation p10/90 ${p(sats,.1).toFixed(3)}/${p(sats,.9).toFixed(3)} about the stone's ${sat(albedo).toFixed(3)}`);
});

test('W40 C5: a warm cleaned block keeps its warmth, its hue on the photo\'s line, never khaki (passes 5, 7, 8); a sooted cold-grey stone takes the floor\'s brown-grey; a grey or blue one no floor',()=>{
 const lit=[.45,.37,.27],stoneA=[.36,.33,.29]; // the wv-north-bridge-west block lit warm by the sun (BASE: hue 31, saturation .22 on screen) over a paler stone
 const w=[.1,.3,.5,.7,.9].map(r=>stone({rgb:lit,fill:.25,albedo:stoneA,r,dist:600,z:OLD_TOWN_Z-100}));
 assert.ok(w.every(c=>sat(c)>.9*sat(lit)&&hue(c)>=WAVERLEY_W40_STONE.cap[0]-.01&&hue(c)<=WAVERLEY_W40_STONE.cap[1]+.01),w.map(c=>`${hue(c).toFixed(0)}/${sat(c).toFixed(2)}`).join(' '));
 const soot=stone({rgb:[.2,.18,.18],albedo:[.21,.205,.2],r:.5,dist:600,z:OLD_TOWN_Z+100});
 assert.ok(sat(soot)>=WAVERLEY_W40_STONE.keep*WAVERLEY_W40_STONE.floor-.002&&hue(soot)>15&&hue(soot)<50,`sooted ${hue(soot).toFixed(0)}/${sat(soot).toFixed(3)}`);
 const blue=stone({rgb:[.2,.22,.26],albedo:[.2,.22,.27],r:.5,dist:600,z:OLD_TOWN_Z-100});
 assert.ok(sat(blue)<.3&&hue(blue)>180&&hue(blue)<260,`a blue glass or modern stone stays blue, unfloored: ${hue(blue).toFixed(0)}/${sat(blue).toFixed(3)}`);
});

test('W40 C5: the Old Town stone darker and browner-grey than the New Town\'s; near walls, night and the Castle as they were',()=>{
 const lit=[.33,.31,.28];
 const nw=stone({rgb:lit,r:.5,dist:600,z:OLD_TOWN_Z-100}),old=stone({rgb:lit,r:.5,dist:600,z:OLD_TOWN_Z+100});
 assert.ok(luma(old)<.93*luma(nw),`Old ${luma(old).toFixed(3)} under New ${luma(nw).toFixed(3)}`);
 assert.ok(hue(old)<hue(nw),`Old hue ${hue(old).toFixed(1)} under New ${hue(nw).toFixed(1)}`);
 const same=(c:readonly number[])=>c.map(v=>+v.toFixed(6));
 assert.deepEqual(same(stone({rgb:lit,r:.5,dist:WAVERLEY_W40_STONE.near[0]-1,z:OLD_TOWN_Z+100})),same(lit),'near');
 assert.deepEqual(same(stone({rgb:lit,r:.5,dist:600,day:0})),same(lit),'night');
 assert.deepEqual(same(stone({rgb:lit,r:.5,dist:600,on:0})),same(lit),'off the fabric');
 const [x0,x1,z0,z1]=CASTLE_CRAG.box;assert.deepEqual(same(stone({rgb:lit,r:.5,dist:600,x:(x0+x1)/2,z:(z0+z1)/2})),same(lit),'the Castle');
});

test('W40 C5: far slates take a per-roof value, mean above 1, spread (flat roofs a narrower lift); near and night roofs keep theirs',()=>{
 const ks=Array.from({length:100},(_,i)=>roofK({r:(i+.5)/100,dist:600,up:.6}));
 const mean=ks.reduce((a,b)=>a+b,0)/ks.length,sd=Math.sqrt(ks.reduce((a,k)=>a+(k-mean)**2,0)/ks.length);
 assert.ok(mean>1.05&&mean<1.3&&sd/mean>.15,`mean ${mean.toFixed(3)}, s.d. ${(sd/mean).toFixed(3)} of it`);
 const flat=Array.from({length:100},(_,i)=>roofK({r:(i+.5)/100,dist:600,up:.99}));
 assert.ok(Math.min(...flat)>=WAVERLEY_W40_ROOFS.flatK[0]-1e-6&&Math.max(...flat)<=WAVERLEY_W40_ROOFS.flatK[1]+1e-6&&Math.max(...flat)<Math.max(...ks),'flat: the narrower lift');
 assert.equal(roofK({r:.9,dist:WAVERLEY_W40_ROOFS.near[0]-1,up:.6}),1,'near');
 assert.equal(roofK({r:.9,dist:600,up:.6,day:0}),1,'night');
 const [x0,x1,z0,z1]=CASTLE_CRAG.box;assert.equal(roofK({r:.9,dist:600,up:.6,x:(x0+x1)/2,z:(z0+z1)/2}),1,'the Castle');
});

test('W40 C5: the grade is in the walls\' and ashlar\'s programs, the value in the slates\'',()=>{
 const built=buildWaverleyScene({lighting:false});
 const shaderOf=(m:THREE.Material)=>{const lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 try{const of=(name:string)=>shaderOf((built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material);
  for(const name of ['waverley-building-walls','waverley-building-ashlar']){const s=of(name);assert.ok(s.includes('waverley-w40-stone-begin')&&s.includes('varying vec3 vBounceW'),name);}
  const t=of('waverley-building-tops');assert.ok(t.includes('waverley-w40-roofs-begin')&&t.includes('varying float vSlateUp'));}
 finally{built.dispose();}
});
