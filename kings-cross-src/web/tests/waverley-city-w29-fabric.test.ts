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
const at=(u:number,v:number,far:number,on=1,z=.37)=>atc.call('atc',[[u,v],[1,1,1],[6.1*3.6,.5,z],on],{vars:{vViewPosition:[0,0,-far],diffuse:[.3,.32,.38],vColor:[.9,.8,.6]}}) as number[];
test('W29 C5: far off a marked face\'s top storey is slate but for its dormers; below it, near the eye or unmarked, nothing changes',()=>{
 assert.equal(at(.02,5.5,1000)[0],1,'the top storey\'s stone is slate');
 assert.equal(at(.02,6.05,1000)[0],1,'and the head over it');
 assert.equal(at(.02,4.5,1000)[0],0,'the storey under it is not');
 assert.equal(at(.02,5.5,100)[0],0,'near the eye it is not');
 assert.equal(at(.02,5.5,1000,0)[0],0,'an unmarked face is not');
 // dormers: a share of the bays keep their window and surround
 const B=FACADE_WINDOWS.block;let kept=0;
 for(let k=0;k<200;k++){const s=at(k+.5,5.6,1000)[0];if(s===0)kept++;assert.equal(at(k+(B.x[0]/2),5.6,1000)[0],1,'the pier beside a dormer is slate');}
 assert.ok(Math.abs(kept/200-ATTIC.dormer)<.1,`${kept} of 200 bays keep a dormer`);
 // the slate takes the block's brightness but not its sandstone hue: after the vertex colour it is the tint's hue
 const c=at(.02,5.5,1000).slice(1),col=[.9,.8,.6].map((v,i)=>c[i]*v),t=ATTIC.tint,dif=[.3,.32,.38];
 const avg=new THREE.Color(CITY_TEXTURES.stone.average).toArray(),r=col.map((v,i)=>v/(dif[i]*avg[i]*t[i]));assert.ok(Math.max(...r)-Math.min(...r)<1e-3*Math.max(...r),`hue ${col} ratio ${r}`);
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

test('W29 C5 pass 3: the right group\'s New Town blocks take the attic too (ATTIC.rightGroup); a chosen New Town block outside it does not',()=>{
 const marked=(id:string)=>{const b=data.buildings.find(q=>q.id===id)!,one=buildWaverleyCity({buildings:[b]},flat);
  try{const a=(one.group.getObjectByName('waverley-building-walls') as THREE.Mesh).geometry.getAttribute('fabricAttic');let n=0;for(let i=0;i<a.count;i++)n+=a.getX(i);return n;}finally{one.dispose();}};
 for(const id of ['way/82411846','way/188190503'])assert.ok(atticBlock(id)&&!inOldTown(centre([...data.buildings.find(q=>q.id===id)!.outer])),id);
 assert.ok(marked('way/82411846')>0,'Leith Street, in the right group');
 assert.equal(marked('way/188190503'),0,'a New Town block west of it');
});
