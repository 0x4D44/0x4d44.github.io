// Wave 14 city (C5): the Calton tombs stand low under an entablature, slivers wear windows, the Old Town's flat roofs have parapets, its
// platform roofs carry dormers on their north-looking slopes, and the facade rhythm spreads wider.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCity,waverleyHeight,caltonTomb,sliverBlock,plainBlock,CALTON_TOMBS,PARAPET,SLIVER,OLD_TOWN_DORMERS,FACADE_RHYTHM,roofVariety,OLD_TOWN_Z} from '../src/waverley-city.ts';
import {roofPlan} from '../src/waverley-city-roofs.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile);
const flat={rangeUnder:()=>({min:0,max:0}),heightAt:()=>0} as never;
const block=(id:string)=>{const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);return b!;};
const ys=(m:THREE.Mesh|undefined)=>{if(!m)return [] as number[];const p=m.geometry.getAttribute('position'),i=m.geometry.index!,out:number[]=[];for(let k=0;k<i.count;k++)out.push(p.getY(i.getX(k)));return out;};
const tris=(m:THREE.Mesh|undefined)=>m?m.geometry.index!.count/3:0;

test('W14 C5: the Calton tombs stand 8 m (Hume) and 5 m under a frieze and cornice, with no slates and no stacks',()=>{
 for(const id of CALTON_TOMBS.ids){const b=block(id),h=waverleyHeight(b);assert.ok(caltonTomb(b));
  assert.deepEqual(h,{height:id===CALTON_TOMBS.hume?CALTON_TOMBS.height:CALTON_TOMBS.vault,basis:'ASSUMED'},id);
  const part=buildWaverleyCity({buildings:[b]},flat);
  try{const g=part.group,tops=g.getObjectByName('waverley-building-tops') as THREE.Mesh|undefined,ashlar=g.getObjectByName('waverley-building-ashlar') as THREE.Mesh;
   assert.equal(tris(tops),0,`${id}: no slates`);
   const y=ys(ashlar);assert.ok(Math.max(...y)<=h.height+1e-6,`${id}: nothing over its top (no stack), ${Math.max(...y)}`);
   // the entablature: the cornice's faces stand proud of the outline
   const p=ashlar.geometry.getAttribute('position');let out=0;const r=b.outer;
   const inside=(x:number,z:number)=>{let s=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])s=!s;return s;};
   const d=(x:number,z:number)=>Math.min(...r.map((a,i)=>{const q=r[(i+1)%r.length],dx=q[0]-a[0],dz=q[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}));
   for(let i=0;i<p.count;i++)if(!inside(p.getX(i),p.getZ(i))&&d(p.getX(i),p.getZ(i))>CALTON_TOMBS.corniceOut*.5)out++;
   assert.ok(out>=8,`${id}: ${out} cornice corners proud of the outline`);
  }finally{part.dispose();}}
});

test('W14 C5: a small block with a measured height of 9 m or more is a windowed sliver; a small unmeasured block stays plain',()=>{
 const s=block('way/293750129'),h=waverleyHeight(s);assert.equal(h.basis,'LiDAR');assert.ok(h.height>=SLIVER.minHeight);
 assert.ok(sliverBlock(s,h)&&!plainBlock(s,h),'the Market Street sliver is windowed');
 const part=buildWaverleyCity({buildings:[s]},flat);
 try{assert.ok(tris(part.group.getObjectByName('waverley-building-walls') as THREE.Mesh)>=8,'its walls are in the windowed batch');}finally{part.dispose();}
 const kiosk=data.buildings.find(b=>{const hh=waverleyHeight(b);let a=0;for(let i=0;i<b.outer.length;i++){const p=b.outer[i],q=b.outer[(i+1)%b.outer.length];a+=p[0]*q[1]-q[0]*p[1];}return Math.abs(a)/2<40&&hh.basis==='ASSUMED'&&!b.minHeight&&!caltonTomb(b);})!;
 assert.ok(plainBlock(kiosk,waverleyHeight(kiosk)),'an unmeasured small block stays plain');
});

test('W14 C5: an Old Town flat roof stands behind a parapet; a New Town one has none',()=>{
 const isFlat=(b:typeof data.buildings[number])=>{const old=b.outer.reduce((s,q)=>s+q[1],0)/b.outer.length>OLD_TOWN_Z;return roofPlan({...b,height:waverleyHeight(b).height},0,old?roofVariety(b.id):undefined).shape==='flat';};
 const area=(r:readonly (readonly number[])[])=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1];}return Math.abs(a)/2;};
 const pick=(old:boolean)=>data.buildings.find(b=>!b.minHeight&&!b.tags['building:part']&&area(b.outer)>=PARAPET.minArea&&(b.outer.reduce((s,q)=>s+q[1],0)/b.outer.length>OLD_TOWN_Z+50)===old&&(old||b.outer.reduce((s,q)=>s+q[1],0)/b.outer.length<OLD_TOWN_Z-50)&&b.tags['roof:shape']==='flat'&&isFlat(b))!;
 for(const old of [true,false]){const b=pick(old);assert.ok(b,`a flat ${old?'Old':'New'} Town block`);const part=buildWaverleyCity({buildings:[b]},flat);
  try{const top=waverleyHeight(b).height,y=ys(part.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh|undefined);
   const over=y.filter(v=>v>top+.5).length;
   if(old)assert.ok(over>=6*b.outer.length-12&&Math.abs(Math.max(...y)-(top+PARAPET.height))<1e-4,`${b.id}: a ${PARAPET.height} m parapet round it (${over} corners up there)`);
   else assert.equal(over,0,`${b.id}: no parapet in the New Town`);
  }finally{part.dispose();}}
});

test('W14 C5: an Old Town platform roof carries dormers on its north-looking slopes only',()=>{
 let platforms=0,north=0;
 for(const b of data.buildings){const c=b.outer.reduce((s,q)=>[s[0]+q[0]/b.outer.length,s[1]+q[1]/b.outer.length],[0,0]);if(c[1]<=OLD_TOWN_Z||b.tags['building:part'])continue;
  const p=roofPlan({...b,height:waverleyHeight(b).height},0,roofVariety(b.id));if(!p.frame||p.frame.w<=.01)continue;
  for(const d of p.dormers??[]){platforms++;assert.ok(d.n[0]*OLD_TOWN_DORMERS.toward[0]+d.n[1]*OLD_TOWN_DORMERS.toward[1]>=OLD_TOWN_DORMERS.cos-1e-9,`${b.id}: a dormer looking ${d.n}`);north++;}}
 assert.ok(platforms>=150,`${platforms} dormers on the Old Town's platform roofs`);assert.equal(north,platforms);
 // the New Town's platform roofs keep none
 const nt=data.buildings.filter(b=>b.outer.reduce((s,q)=>s+q[1]/b.outer.length,0)<OLD_TOWN_Z).map(b=>roofPlan({...b,height:waverleyHeight(b).height},0)).filter(p=>p.frame&&p.frame.w>.01);
 assert.ok(nt.length>50&&nt.every(p=>!(p.dormers?.length)),'no dormers on a New Town platform');
});

test('W14 C5: the facade rhythm spreads wider, the Old Town still narrower and lower',()=>{
 assert.deepEqual(FACADE_RHYTHM.old,{bay:[2,3.4],storey:[2.8,3.5]});assert.deepEqual(FACADE_RHYTHM.new,{bay:[2.6,4.4],storey:[3.5,4.5]});
 assert.ok(FACADE_RHYTHM.old.storey[1]<=FACADE_RHYTHM.new.storey[0]);
});

test('W14 C5 p2: a sliver takes the one middling SLIVER.stone, not its hashed soot',()=>{
 const s=block('way/293750129'),part=buildWaverleyCity({buildings:[s]},flat);
 try{const w=part.group.getObjectByName('waverley-building-walls') as THREE.Mesh,c=w.geometry.getAttribute('color');
  const lum=(.2126*c.getX(0)+.7152*c.getY(0)+.0722*c.getZ(0)),ref=.2126*SLIVER.stone[0]+.7152*SLIVER.stone[1]+.0722*SLIVER.stone[2];
  assert.ok(lum>.6*ref,`the sliver's wall luminance ${lum.toFixed(3)} against SLIVER.stone ${ref.toFixed(3)}`);}finally{part.dispose();}
});
