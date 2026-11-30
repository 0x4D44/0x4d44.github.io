// Wave 12 city (C2, C4): the Scott Monument's shafts, crockets and niches, its canopy arches moulded in orders with a lit inside, and
// the trees round Calton Hill's summit that hide the National Monument from the d2 standpoint, as R-wv3-d2 does.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {placeTrees,Footprints,crownDepth,CALTON_CREST,TREE_SIZE} from '../src/waverley-city-ground.ts';
import {scottFaces,SCOTT_FACES,SCOTT_ARCH,NATIONAL_COLUMNS,NATIONAL_FORM} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile);
test.after(()=>scene.dispose());

test('W12 C2: a pier carries shafts and dark niches on its outer faces only, and a lining in the inside tone on its inner faces',()=>{
 const b=new Batch({colored:true}),sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]];
 scottFaces(b,[{ring:sq,minHeight:0,top:20,lining:15}],0,[0,0]);
 const P=b.positions,C=b.colors;let outer=0,inner=0,dark=0,lined=0;
 for(let i=0;i<P.length;i+=3){if(P[i]>11.2+.01)outer++;if(P[i]<8.8-.02)inner++;
  // W16 re-pin (deliberate, same exactness): a niche on a face turned from the noon sun takes SCOTT_FACES.shade, not .tone (landing
  // scorer, w15 p3: the shaded west face's niche heads rendered darker than main's plain stone); this pier's one outer face is east
  if(Math.abs(C[i]-SCOTT_FACES.tone)<1e-6||Math.abs(C[i]-SCOTT_FACES.shade)<1e-6)dark++;if(Math.abs(C[i]-SCOTT_ARCH.inner[0])<1e-6||Math.abs(C[i]-SCOTT_ARCH.crown[0])<1e-6)lined++;}
 assert.ok(outer>0,'shafts stand proud of the face turned away from the middle');
 assert.equal(inner,0,'nothing stands proud into the canopy');
 assert.ok(dark>0,'niches in the gallery soot');assert.ok(lined>0,'the inner faces lined in the canopy\'s lit tone');
 // a short part (a plinth) carries none
 const p=new Batch({colored:true});scottFaces(p,[{ring:sq,minHeight:0,top:3}],0,[0,0]);assert.equal(p.positions.length,0);
});

test('W12 C2: the built monument has the moulded faces, the arches\' lit reveals and their lit insides',()=>{
 const m=scene.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,c=m.geometry.getAttribute('color');
 const n=(v:number)=>{let k=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-v)<1e-4)k++;return k;};
 assert.ok(n(SCOTT_ARCH.reveal)>200,`reveals: ${n(SCOTT_ARCH.reveal)}`);
 assert.ok(n(SCOTT_ARCH.crown[0])>100,`inside: ${n(SCOTT_ARCH.crown[0])}`);
 // landing scorer (p1): the inside a shadowed vault, under half the face's tone and warm, its crown darker than its walls' foot
 const A=SCOTT_ARCH;assert.ok(A.reveal<1&&A.inner[0]<=.5&&A.crown[0]<A.inner[0]&&A.inner[0]>A.inner[2]&&A.crown[0]>A.crown[2],'a warm, shadowed vault');
 // W16 re-pin (deliberate, same bound): the niches in either tone (SCOTT_FACES.tone sunward, .shade on the faces turned from the sun)
 assert.ok(n(SCOTT_FACES.tone)+n(SCOTT_FACES.shade)>100,`niches: ${n(SCOTT_FACES.tone)+n(SCOTT_FACES.shade)}`);
});

test('W12 C4: from the d2 eye (R-wv3-d2), the crest trees hide the National Monument\'s colonnade, as the photo does',()=>{
 const eye=new THREE.Vector3(122,19,-54),T=scene.terrain;
 const fp=new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)),trees=placeTrees(T,fp);
 assert.ok(trees.filter(t=>t.kind==='wood'&&t.x>=CALTON_CREST.box[0]&&t.x<=CALTON_CREST.box[1]&&t.z>=CALTON_CREST.box[2]&&t.z<=CALTON_CREST.box[3]&&t.height>=TREE_SIZE.wood[0]).length>=20,'a wood on the crest');
 const near=trees.filter(t=>t.x>300&&t.x<560&&t.z>-340&&t.z<-120);
 const blocked=(p:THREE.Vector3)=>{const d=p.clone().sub(eye),L=d.length();d.normalize();
  for(let s=10;s<L-12;s+=1){const q=eye.clone().addScaledVector(d,s);if(T.heightAt(q.x,q.z)>q.y)return true;
   for(const t of near){const ch=crownDepth(t.kind)*t.height,cy=t.y+t.height-ch/2;
    if(((q.x-t.x)/t.crown)**2+((q.z-t.z)/t.crown)**2+((q.y-cy)/(ch/2))**2<1)return true;}}
  return false;};
 const cols=NATIONAL_COLUMNS.map(id=>data.buildings.find(b=>b.id===id)!);let seen=0;
 for(const b of cols){const c=b.outer.reduce((a,v)=>[a[0]+v[0]/b.outer.length,a[1]+v[1]/b.outer.length],[0,0]),y0=T.rangeUnder(b.outer,4).min;
  // the top of the entablature over the column (OSM architrave 14.5 m, the ASSUMED frieze and cornice)
  if(!blocked(new THREE.Vector3(c[0],y0+14.5+NATIONAL_FORM.frieze+NATIONAL_FORM.cornice-.3,c[1])))seen++;}
 assert.ok(seen<=1,`${seen} of ${cols.length} column heads seen over the crest`);
});
