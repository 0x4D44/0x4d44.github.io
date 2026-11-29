// Waverley wave 6, city (C1, C4): the crags' jointed-rock map, Nelson's corbelled parapets and dark crown, St Giles' heavier crown and
// the paler Castle ranges (web/src/waverley-city-monuments.ts, waverley-city.ts); and the near window that lit the night castle view's
// foreground wall as one cream panel (web/src/waverley-night.ts, waverleyWindowLight).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {buildWaverleyCity,buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {cragJointTexels,castleCrag,CRAG_JOINTS,CASTLE_CRAG,NELSON,NELSON_FORM,ST_GILES,ST_GILES_CROWN} from '../src/waverley-city-monuments.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {WAVERLEY_NEAR_WINDOW} from '../src/waverley-night.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Glsl} from './glsl.ts';

type RGB=[number,number,number];
const data=unpackWaverleyScene(sceneFile);
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const luma=([r,g,b]:RGB)=>.2126*r+.7152*g+.0722*b;
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());

test('a lit window at arm’s length dims (the night castle view’s near wall, way/311099112, 1.9 m from the eye)',()=>{
 const part=buildWaverleyCity({buildings:data.buildings.filter(b=>b.id==='way/311099112')},{heightAt:()=>10.7,rangeUnder:()=>({min:10.7,max:10.7,mean:10.7})});
 const undo=lightWaverleyNight(part.group);
 try{
  const walls=part.group.getObjectByName('waverley-building-walls') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
  const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,s={vertexShader,fragmentShader,uniforms:{}};walls.material.onBeforeCompile(s as never,undefined as never);
  const start=s.fragmentShader.indexOf('float winHash('),end=s.fragmentShader.indexOf('\n}',s.fragmentShader.indexOf('vec3 waverleyWindowLight('))+2;
  const program=new Glsl(s.fragmentShader.slice(start,end));
  // the brightest pane centre over a run of cells, at each distance (a cell's pane centre is at (x+.5, y+.56))
  const peak=(d:number)=>{let m=0;for(let x=0;x<40;x++)for(let y=0;y<4;y++)m=Math.max(m,luma(program.call('waverleyWindowLight',[[x+.5,y+.56],[.02,.02],[.37,0],d,1],{vars:{}}) as RGB));return m;};
  const far=peak(60),near=peak(1.9),mid=peak(WAVERLEY_NEAR_WINDOW.to+1);
  assert.ok(far>.05,`panes lit at 60 m (${far.toFixed(3)})`);
  assert.ok(near<.2*far,`at 1.9 m the pane is dim (${near.toFixed(3)} against ${far.toFixed(3)})`);
  assert.ok(Math.abs(mid-far)<1e-9,'beyond the near range the windows are as before');
 }finally{undo();part.dispose();}
});

test('the crags’ jointed-rock map: mean 1, vertical joints across every row, ledges up every column, scrub tufts on some lips',()=>{
 const f=cragJointTexels(),n=CRAG_JOINTS.px,at=(i:number,j:number):RGB=>[f[3*(j*n+i)],f[3*(j*n+i)+1],f[3*(j*n+i)+2]];
 let sum=0;for(const v of f)sum+=v;assert.ok(Math.abs(sum/f.length-1)<1e-6,'mean 1: the vertex tones the scorers judged are kept');
 // joints: along a row, dips under 0.8 of the row's median, counted as runs; every 24 m row crosses at least five
 const dips=(vals:number[])=>{const med=[...vals].sort((a,b)=>a-b)[vals.length>>1];let runs=0,inside=false;for(const v of vals){const d=v<.8*med;if(d&&!inside)runs++;inside=d;}return runs;};
 for(let j=0;j<n;j+=37){const row=Array.from({length:n},(_,i)=>luma(at(i,j)));assert.ok(dips(row)>=5,`row ${j}: ${dips(row)} joints`);}
 // ledges: up a column, at least three lit lips over shadows per tile (a step of 1.3: the soft lips, 1.08 over a .7 shadow; at 1.5 the
 // count leaned on the tufts' edges, which are now near the rock's tone)
 for(let i=5;i<n;i+=41){const col=Array.from({length:n},(_,j)=>luma(at(i,j)));let steps=0;for(let j=1;j<n;j++)if(col[j]>col[j-1]*1.3)steps++;assert.ok(steps>=3,`column ${i}: ${steps} ledges`);}
 // scrub tufts: green texels, a few per cent of the tile, not a wash
 let green=0;for(let k=0;k<n*n;k++){const [r,g,b]=at(k%n,Math.floor(k/n));if(g>r*1.15&&g>b*1.15)green++;}
 assert.ok(green>.01*n*n&&green<.12*n*n,`tufts on ${(green/n/n*100).toFixed(1)}% of the tile`);
});

test('the crag surface carries the map in metres: u along the run, v down its profile (the height on the face); both crag meshes wear it',()=>{
 const crag={heightAt:(_x:number,z:number)=>100+(z>0?Math.max(-60,-3*z):0)},pts:Pt[]=Array.from({length:30},(_,i)=>[i*3,0] as Pt);
 const b=new Batch({colored:true});castleCrag(b,pts,pts.map(()=>[0,1] as Pt),crag,{...CASTLE_CRAG,box:[-1e4,1e4,-1e4,1e4]});
 let maxU=0,face=0,steep=0;for(let k=0;k<b.count;k++){maxU=Math.max(maxU,b.uvs[2*k]);assert.ok(b.uvs[2*k+1]<=b.positions[3*k+1]+1e-9,'v never above the height');}
 // v runs down the profile in metres: down a steep profile edge (under 0.3 run per rise) it falls as the height does, within 5%; on a
 // ledge it falls by the slope's length
 for(let t=0;t<b.count;t+=3){const P=(j:number)=>new THREE.Vector3(b.positions[3*(t+j)],b.positions[3*(t+j)+1],b.positions[3*(t+j)+2]);const nn=P(1).sub(P(0)).cross(P(2).sub(P(0))).normalize();
  if(Math.abs(nn.y)<.3){face++;for(const j of [1,2])for(const i of [0,1,2])if(i!==j){const dv=b.uvs[2*(t+j)+1]-b.uvs[2*(t+i)+1],dy=b.positions[3*(t+j)+1]-b.positions[3*(t+i)+1];const dh=Math.hypot(b.positions[3*(t+j)]-b.positions[3*(t+i)],b.positions[3*(t+j)+2]-b.positions[3*(t+i)+2]);if(Math.abs(dy)>2&&dh<.3*Math.abs(dy)&&b.uvs[2*(t+j)]===b.uvs[2*(t+i)]){steep++;assert.ok(Math.abs(dv/dy-1)<.05,`v follows the height on the face (${(dv/dy).toFixed(3)})`);}}}}
 assert.ok(face>20&&steep>20,`${steep} steep profile edges checked`);
 assert.ok(maxU>80&&maxU<100,`u runs the length of the run in metres (${maxU.toFixed(1)})`);
 for(const name of ['waverley-castle-crag','waverley-calton-crag']){const m=scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
  assert.ok(m.material.map?.name==='waverley-crag-joints',`${name} wears the joint map`);
  const uv=m.geometry.getAttribute('uv');let moving=0;for(let k=0;k<uv.count;k++)if(uv.getX(k)!==0)moving++;assert.ok(moving>.9*uv.count,`${name}: UVs set`);}
});

test('Nelson: corbelled parapets stand out over the fifth and sixth stages, the sixth stage and its parapet the dark crown',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-city-monuments') as THREE.Mesh,P=m.geometry.getAttribute('position'),C=m.geometry.getAttribute('color');
  const drum=data.buildings.find(b=>b.id===NELSON.drum)!,tower=data.buildings.find(b=>b.id===NELSON.tower)!,c=drum.outer.reduce((a,v)=>[a[0]+v[0]/drum.outer.length,a[1]+v[1]/drum.outer.length],[0,0]);
  const widest=(y0:number,y1:number,tone?:number)=>{let r=0;for(let i=0;i<P.count;i++){const y=P.getY(i),d=Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1]);if(d<6&&y>y0&&y<y1&&(tone===undefined||Math.abs(C.getX(i)-tone)<1e-6))r=Math.max(r,d);}return r;};
  const area=Math.abs(drum.outer.reduce((s,p,i)=>{const q=drum.outer[(i+1)%drum.outer.length];return s+p[0]*q[1]-q[0]*p[1];},0))/2;
  const r5=Math.sqrt(area/Math.PI)*(1-4*NELSON_FORM.step),p5=widest(drum.height-1,drum.height+1e-6,NELSON_FORM.tone);
  assert.ok(p5-r5>=1,`the fifth stage's parapet ${p5.toFixed(2)} m over its ${r5.toFixed(2)} m shaft`);
  const r6=widest(drum.height-1e-6,drum.height+1e-6,NELSON_FORM.crown),p6=widest(tower.height-NELSON_FORM.battlement.height-1,tower.height-NELSON_FORM.battlement.height+1e-6,NELSON_FORM.crown);
  assert.ok(r6>0&&p6-r6>=.6,`the sixth stage's parapet ${p6.toFixed(2)} m over its ${r6.toFixed(2)} m shaft, in the crown tone`);
  assert.ok(NELSON_FORM.crown<NELSON_FORM.tone*.7,'the crown reads darker than the drum');
  let top=0;for(let i=0;i<P.count;i++){const d=Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1]);if(d>1&&d<6&&P.getY(i)<tower.height+1)top=Math.max(top,P.getY(i));}
  assert.ok(Math.abs(top-tower.height)<1e-6,`the merlons' tops at the OSM ${tower.height} m (${top.toFixed(2)})`);
 }finally{built.dispose();}
});

test('St Giles’ crown is drawn heavy enough to read from Calton Hill (690 m: about 1.2 px a metre)',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-city-monuments') as THREE.Mesh,P=m.geometry.getAttribute('position');
  const t=data.buildings.find(b=>b.id===ST_GILES.id)!,c=t.outer.reduce((a,v)=>[a[0]+v[0]/t.outer.length,a[1]+v[1]/t.outer.length],[0,0]),eave=t.height-ST_GILES.crown;
  // a rib's section at mid-height: the vertices of one rib (the +x-most direction) span at least 0.8 m across it
  const ys:number[]=[];for(let i=0;i<P.count;i++){const y=P.getY(i),dx=P.getX(i)-c[0],dz=P.getZ(i)-c[1];if(y>eave+2&&y<eave+5&&Math.hypot(dx,dz)>2.2&&Math.abs(Math.atan2(dz,dx)-Math.atan2(t.outer[0][1]-c[1],t.outer[0][0]-c[0]))<.25)ys.push(Math.hypot(dx,dz)*Math.sin(Math.atan2(dz,dx)-Math.atan2(t.outer[0][1]-c[1],t.outer[0][0]-c[0])));}
  assert.ok(ys.length>0&&Math.max(...ys)-Math.min(...ys)>=.8*.99,`a rib ${(Math.max(...ys)-Math.min(...ys)).toFixed(2)} m across`);
  assert.ok(ST_GILES_CROWN.rib>=.8);
 }finally{built.dispose();}
});
