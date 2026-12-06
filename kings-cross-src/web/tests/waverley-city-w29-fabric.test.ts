// Wave 29 city fabric (C5): a slate attic storey on about half the Old Town's blocks far off (web/src/waverley-city.ts ATTIC).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ATTIC,ATTIC_GLSL,atticBlock,FACADE_WINDOWS,FACADE_WINDOWS_GLSL,facadeWindowMaterial,buildWaverleyCity,inOldTown} from '../src/waverley-city.ts';
import {centre} from '../src/waverley-mesh.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl} from './glsl.ts';
import {CITY_TEXTURES} from '../src/materials.ts';

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const data=unpackWaverleyScene(sceneFile);

test('W29 C5: about ATTIC.share of the Old Town\'s blocks are chosen, by block',()=>{
 const old=data.buildings.filter(b=>inOldTown(centre([...b.outer])));
 const share=old.filter(b=>atticBlock(b.id)).length/old.length;
 assert.ok(old.length>300&&Math.abs(share-ATTIC.share)<.06,`${old.length} Old Town blocks, ${share.toFixed(3)} chosen`);
});

test('W29 C5: a chosen tall Old Town block\'s level faces carry fabricAttic; an unchosen block\'s none',()=>{
 const tall=(b:typeof data.buildings[number])=>inOldTown(centre([...b.outer]))&&b.height>=18&&!b.minHeight&&!b.tags['roof:shape'];
 const on=data.buildings.filter(b=>tall(b)&&atticBlock(b.id)).slice(0,4),off=data.buildings.filter(b=>tall(b)&&!atticBlock(b.id)).slice(0,4);
 assert.ok(on.length===4&&off.length===4);
 const marks=(bs:typeof on)=>{const one=buildWaverleyCity({buildings:bs},flat);
  try{const g=(one.group.getObjectByName('waverley-building-walls') as THREE.Mesh).geometry,a=g.getAttribute('fabricAttic');
   assert.ok(a,'the walls carry fabricAttic');assert.equal(a.count,g.getAttribute('position').count,'one value a vertex');
   let n=0;for(let i=0;i<a.count;i++)n+=a.getX(i);return n;}finally{one.dispose();}};
 assert.ok(marks(on)>=16,'chosen blocks\' faces are marked');
 assert.equal(marks(off),0,'unchosen blocks are not');
});

// the band, run: [slate share, r, g, b] of the pixel; the face's top (fabricAge.x) in the walls' UV, metres over the map's 3.6 m tile,
// the map's UV (vMapUv) in tiles, as in the browser (own capture f1: a top read as storeys put the band above every face, and nothing changed)
const atc=new Glsl(`vec4 atc( vec2 vMapUv, vec3 vFabricLot, vec3 vFabricAge, float vFabricAttic ) { vec4 diffuseColor = vec4( 0.6, 0.55, 0.45, 1.0 );${(FACADE_WINDOWS_GLSL+ATTIC_GLSL).replace(/#.*\n/g,'')} return vec4( fabAtticSlate, diffuseColor.rgb ); }`);
const at=(u:number,v:number,far:number,on=1,z=.37,fw=.05)=>atc.call('atc',[[u,v],[1,1,1],[6.1*3.6,.5,z],on],{vars:{vViewPosition:[0,0,-far],diffuse:[.3,.32,.38],vColor:[.9,.8,.6]},fns:{fwidth:(x)=>(x as number[]).map(()=>fw)}}) as number[];
const lum=(c:number[])=>.2126*c[1]+.7152*c[2]+.0722*c[3];
test('W29 C5: far off a marked face\'s top storey is slate; below it, near the eye or unmarked, nothing changes',()=>{
 assert.equal(at(.02,5.5,1000)[0],1,'the top storey\'s stone is slate');
 assert.equal(at(.02,6.05,1000)[0],1,'and the head over it');
 assert.equal(at(.02,4.5,1000)[0],0,'the storey under it is not');
 assert.equal(at(.02,5.5,300)[0],0,'pass 2: in the mid-ground (300 m) it is not');
 assert.equal(at(.02,5.5,1000,0)[0],0,'an unmarked face is not');
 // the slate takes the block's brightness but not its sandstone hue: after the vertex colour it is the tint's hue
 const c=at(.02,5.5,1000).slice(1),col=[.9,.8,.6].map((v,i)=>c[i]*v),t=ATTIC.tint,dif=[.3,.32,.38];
 const avg=new THREE.Color(CITY_TEXTURES.stone.average).toArray(),r=col.map((v,i)=>v/(dif[i]*avg[i]*t[i]));assert.ok(Math.max(...r)-Math.min(...r)<1e-3*Math.max(...r),`hue ${col} ratio ${r}`);
 // pass 2b: a pale block's band is no paler than ATTIC.blockLum's top allows: the slate keeps the block's brightness only within it
 const pale=atc.call('atc',[[.02,5.5],[1,1,1],[6.1*3.6,.5,.37],1],{vars:{vViewPosition:[0,0,-1000],diffuse:[.3,.32,.38],vColor:[1.8,1.7,1.5]},fns:{fwidth:(x)=>(x as number[]).map(()=>.05)}}) as number[];
 const mid=at(.02,5.5,1000),pl=[1.8,1.7,1.5].map((v,i)=>pale[i+1]*v),ml=[.9,.8,.6].map((v,i)=>mid[i+1]*v),lm=(c:number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
 assert.ok(lm(pl)<=lm(ml)*ATTIC.blockLum[1]/ATTIC.blockLum[0]+1e-9,`pale ${lm(pl)} against ${lm(ml)}`);
});
test('W29 C5 pass 2: the band shades as a slope over a dark gutter, and its dormers keep a regular rhythm only where they read',()=>{
 assert.ok(lum(at(.02,5.01,1000))<lum(at(.02,5.5,1000))*.7,'a dark gutter at the band\'s foot');
 assert.ok(lum(at(.02,5.3,1000))<lum(at(.02,5.95,1000)),'lighter toward its head, a slope leaning back');
 // big enough (a bay 20 px): every other bay a dormer, a dark window in a lighter cheek; the pier beside it slate
 const B=FACADE_WINDOWS.block,cx=(B.x[0]+B.x[1])/2,cheek=B.x[0]+.03;
 for(let k=0;k<12;k++){const win=at(k+cx,5.6,1000),odd=k%2===1;
  assert.equal(win[0],odd?0:1,`bay ${k}: ${odd?'a dormer\'s window (lit at night)':'plain slate'}`);
  if(odd){assert.ok(lum(at(k+cheek,5.6,1000))>lum(at(k-1+cheek,5.6,1000)),'the cheek lighter than the slate beside it');
   assert.ok(lum(win)<lum(at(k+cheek,5.6,1000)),'the window darker than its cheek');}
  assert.equal(at(k+B.x[0]/2,5.6,1000)[0],1,'the pier is slate');}
 // too small to read (a bay about 3 px): no dormers, plain slate
 for(let k=0;k<6;k++)assert.equal(at(k+cx,5.6,1000,1,.37,.33)[0],1,`bay ${k} at 3 px a bay is plain slate`);
});

test('W29 C5: the walls\' program cuts the band\'s night light and declares the attribute',()=>{
 const m=facadeWindowMaterial(new THREE.MeshLambertMaterial());
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);
 assert.match(sh.vertexShader,/attribute float fabricAttic;/);
 assert.match(sh.fragmentShader,/fabAtticSlate = atOn \* atBand/);
 const e=sh.fragmentShader.indexOf('totalEmissiveRadiance *= 1.0 - fabAtticSlate'),l=sh.fragmentShader.indexOf('#include <lights_fragment_begin>');
 assert.ok(e>0&&e<l&&sh.fragmentShader.indexOf('#include <emissivemap_fragment>')<e,'cut after the emission is gathered, before the light sums');
});

test('W29 C5 pass 2: a flat-roofed block (its parapet over the walls) never takes the attic',()=>{
 const flatRoofed=data.buildings.filter(b=>inOldTown(centre([...b.outer]))&&atticBlock(b.id)&&b.tags['roof:shape']==='flat'&&!b.minHeight).slice(0,4);
 assert.ok(flatRoofed.length>0);
 const one=buildWaverleyCity({buildings:flatRoofed},flat);
 try{const a=(one.group.getObjectByName('waverley-building-walls') as THREE.Mesh).geometry.getAttribute('fabricAttic');for(let i=0;i<a.count;i++)assert.equal(a.getX(i),0);}finally{one.dispose();}
});
