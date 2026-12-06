// Wave 35 city fabric and Calton buildings (C5, C4): the mid hips lifted and leaded (MID_ROOFS.slate, ROOF_LEAD), the right-centre boxes
// hipped and Register House domed (REGISTER_DOME), St Andrew's House dark and stepped (SAH), the Governor's House coursed and sashed, and
// the near lit windows barred (waverley-night.ts WAVERLEY_SASH_LIGHT).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,MID_ROOFS,REGISTER_DOME,ROOF_LEAD,SAH,sahPart} from '../src/waverley-city.ts';
import {governorsHouse,GOVERNORS_HOUSE} from '../src/waverley-city-monuments.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Batch,FACADE_GLASS} from '../src/materials.ts';
import {Glsl} from './glsl.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile),block=(id:string)=>data.buildings.find(b=>b.id===id)!;
const mesh=(g:THREE.Group,n:string)=>g.getObjectByName(`waverley-building-${n}`) as THREE.Mesh;

test('W35 C5: the mid hips\' slopes are lifted, the more turned from the sun, and carry lead and rooflights',()=>{
 for(const [id,M] of Object.entries(MID_ROOFS)){assert.ok(M.slate&&M.slate[0]>1.3&&M.slate[1]>=M.slate[0],id);
  if(!M.lead)continue;const c=buildWaverleyCity({buildings:[block(id)]},T);try{
   const g=mesh(c.group,'tops').geometry,N=g.getAttribute('normal'),C=g.getAttribute('color');let slope=Infinity,level=0;
   for(let i=0;i<N.count;i++)if(N.getY(i)>.95)level=C.getX(i);else slope=Math.min(slope,C.getX(i));
   assert.ok(slope>=level*M.slate[0]-1e-6,`${id}: slopes ${slope} over the platform's ${level}`);
   const a=mesh(c.group,'ashlar').geometry.getAttribute('color'),n=(t:readonly number[])=>{let k=0;for(let i=0;i<a.count;i++)if(Math.abs(a.getX(i)-t[0])+Math.abs(a.getY(i)-t[1])+Math.abs(a.getZ(i)-t[2])<1e-5)k++;return k;};
   assert.ok(n(ROOF_LEAD.tone)>=16,`${id} lead`);assert.ok(n(ROOF_LEAD.light.tone)>=12,`${id} rooflights`);}finally{c.dispose();}}
});

test('W35 C5: the right-centre boxes stand under pitched roofs, Register House under its dome',()=>{
 for(const id of ['relation/963741','way/289077671','way/313578857','way/289203051']){const c=buildWaverleyCity({buildings:[block(id)]},T);try{
  const N=mesh(c.group,'tops').geometry.getAttribute('normal');let s=0;for(let i=0;i<N.count;i++)if(N.getY(i)<.95&&N.getY(i)>.3)s++;assert.ok(s>=16,`${id}: ${s} slope corners`);
  if(id===REGISTER_DOME.id){let top=-Infinity,dome=-Infinity;const P=mesh(c.group,'tops').geometry.getAttribute('position'),A=mesh(c.group,'ashlar').geometry.getAttribute('position');
   for(let i=0;i<P.count;i++)top=Math.max(top,P.getY(i));for(let i=0;i<A.count;i++)if(Math.hypot(A.getX(i)-REGISTER_DOME.at[0],A.getZ(i)-REGISTER_DOME.at[1])<1)dome=Math.max(dome,A.getY(i));
   assert.ok(dome>top+5,`the dome ${dome} over the roof ${top}`);}}finally{c.dispose();}}
});

test('W35 C4: St Andrew\'s House is dark and its attic stages tall and windowed; the Governor\'s House towers white-sashed and coursed',()=>{
 assert.ok(sahPart('way/938128684')&&!sahPart('way/938128694')&&!sahPart('relation/938128684'));assert.ok(SAH.attic<SAH.tone&&SAH.tone<.7);
 for(const id of SAH.attics){const c=buildWaverleyCity({buildings:[block(id)]},T);try{const w=mesh(c.group,'walls').geometry;assert.ok(w.getAttribute('position').count>=16,'windowed walls');
  let hi=-Infinity;const P=mesh(c.group,'tops').geometry.getAttribute('position');for(let i=0;i<P.count;i++)hi=Math.max(hi,P.getY(i));assert.ok(hi>T.rangeUnder(block(id).outer,4).min+SAH.height-.5,`${id} ${hi}`);}finally{c.dispose();}}
 const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})},b=new Batch({colored:true});governorsHouse(b,block(GOVERNORS_HOUSE.id),17,flat);
 const W=GOVERNORS_HOUSE.windows,n=(t:number)=>b.colors.filter((c,i)=>i%3===0&&Math.abs(c-t)<1e-9).length;
 assert.ok(n(W.sash.tone)>=12,'white sashes toward d2');assert.equal(n(W.band.tone),2*W.band.at.length*16*4);
});

test('W35 night: a near lit window fills its sash behind dark bars; a far one is as it was',()=>{
 const c=buildWaverleyCity({buildings:[block('way/62065007')]},T),undo=lightWaverleyNight(c.group);try{
  const s={uniforms:{},vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader};
  (mesh(c.group,'walls').material as THREE.Material).onBeforeCompile(s as never,undefined as never);
  const f=s.fragmentShader,p=new Glsl(f.slice(f.indexOf('float winHash('),f.indexOf('\n}',f.indexOf('vec3 waverleyWindowLight('))+2));
  const at=(cell:number,x:number,y:number,d:number)=>(p.call('waverleyWindowLight',[[cell+x,2+y],[.004,.004],[.37,2],d,1],{vars:{}}) as number[]).reduce((a,v)=>a+v,0);
  const g=FACADE_GLASS.stone,gx=(t:number)=>g[0]+(g[1]-g[0])*t,gy=(t:number)=>g[2]+(g[3]-g[2])*t;let lit=0;
  for(let k=0;k<40;k++){const pane=at(k,gx(.5),gy(.12),60);if(pane<.02)continue;lit++;
   assert.ok(at(k,gx(1/3),gy(.12),60)<.4*pane,'a bar');assert.ok(at(k,gx(.06),gy(.12),60)>.8*pane,'lit to the sash\'s edge');
   assert.ok(Math.abs(at(k,gx(1/3)+.04,gy(.5),300)/at(k,gx(.5),gy(.5),300)-1)<.01,'no bars far off');}
  assert.ok(lit>=8,`${lit} lit`);}finally{undo();c.dispose();}
});
