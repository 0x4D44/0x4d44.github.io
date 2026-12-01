// Wave 18 city (C2): the 7a84404b baseline scorers' ranked gaps on wv-scott-monument: the sooted stone a step darker by day, the
// pale highlights toward the body, crockets up the piers' and buttresses' outer arrises, string courses across their faces (tracery
// panels, not stripes), and the gallery parapets pierced by pointed lights seen through, not black holes. Written against names that
// may not exist before the change (read through the module namespace), so it runs (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS,SCOTT_GALLERY} from '../src/waverley-city.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]];
type F18={lit:number;crocket?:number;crocketPitch?:number;courses?:readonly number[];course?:number;courseOut?:number;foot:number;head:number};

test('W18 C2: the day stone a step darker (the floodlit stone unchanged), the lit highlights nearer the body',()=>{
 const S=City.SCOTT_SOOT,F=Mon.SCOTT_FACES as unknown as F18;
 assert.ok(S.lift<=.95&&S.lift>=.85,`day lift ${S.lift}`);
 assert.ok(F.lit>1.1&&F.lit<=1.2,`lit ${F.lit}`);
});

test('W18 C2: each outward face carries string courses over its shafts (with their soffits), and crockets climb every arris of its outward faces (W19)',()=>{
 const F=Mon.SCOTT_FACES as unknown as F18;assert.ok(F.crocket&&F.crocketPitch&&F.courses&&F.course&&F.courseOut,'SCOTT_FACES crockets and courses');
 const b=new Batch({colored:true});Mon.scottFaces(b,[{ring:sq,minHeight:0,top:20}],0,[0,-10]);
 const P=b.positions,N=b.normals,y0=F.foot,y1=20-F.head;
 // courses: an upward face at each share's height, out to courseOut past the +x face (x 11.2), spanning the face's whole width
 for(const sh of F.courses){const yc=y0+(y1-y0)*sh;let lo=Infinity,hi=-Infinity,out=0;
  for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-yc)<1e-6&&N[i+1]>.99&&P[i]>11.2){lo=Math.min(lo,P[i+2]);hi=Math.max(hi,P[i+2]);out=Math.max(out,P[i]-11.2);}
  assert.ok(lo<=-1.2+1e-6&&hi>=1.2-1e-6&&Math.abs(out-F.courseOut)<1e-6,`course at ${yc.toFixed(2)}: z ${lo} to ${hi}, out ${out}`);}
 // crockets: apexes standing out past a corner of the plan, diagonally, under the shafts' caps (whose own knobs stand past the face); the middle is at z -10, so the middle is at (0, -10), so the plan's
 // corner farthest from it is (+x, +z): its arris alone carries them (pass 2: on the others they read as dark flecks over lit faces)
 const apex=(x:number,z:number)=>{let n=0;for(let i=0;i<P.length;i+=3)if(P[i+1]<y1&&Math.sign(P[i]-10)===x&&Math.sign(P[i+2])===z&&Math.abs(P[i]-10)>1.2&&Math.abs(P[i+2])>1.2)n++;return n;};
 const per=Math.floor((y1-y0-.3-F.crocketPitch*.6)/F.crocketPitch)+1;
 assert.ok(apex(1,1)>=per*3,`outermost corner: ${apex(1,1)} crocket vertices out past it`);
 // W19 re-pin (deliberate: the w18 p2 landing scorer names crockets on the one outer edge alone as a gap; W19 runs them up every arris
 // of an outward face, waverley-city-w19-scott.test.ts): the corners of the outward faces (+x, +z) carry them; the inward corner none
 for(const [x,z]of [[1,-1],[-1,1]])assert.ok(apex(x,z)>=per*3,`outward-face corner ${x},${z}: ${apex(x,z)} crocket vertices`);
 assert.equal(apex(-1,-1),0,'none on the inward corner -1,-1');
 // each course's soffit, under it at the face (shaded as the face: pass 3, a downward normal rendered it a black bar)
 for(const sh of F.courses){const yb:number=y0+(y1-y0)*sh-F.course!;let k=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-yb)<1e-6&&N[i]>.99&&Math.abs(P[i]-11.18)<1e-6)k++;assert.ok(k>=2,`soffit at ${yb.toFixed(2)}: ${k}`);}
 // p6 (a black dash on the base's left edge: the lower course on a due-west face, in the shade): there that course's front takes courseShade
 // of the lit stone; on the east (+x) and south (+z) faces the lit stone
 const Fs=F as F18&{courseShade?:number;courseWest?:number};assert.ok((Fs.courseShade??0)>1.5&&(Fs.courseWest??0)>.9,`courseShade ${Fs.courseShade}, courseWest ${Fs.courseWest}`);
 const w=new Batch({colored:true});Mon.scottFaces(w,[{ring:sq,minHeight:0,top:20}],0,[20,0]);
 // (its top edge, at yc: the soffit below, in the stone and shaded as the face, shares the front's lower edge)
 const front=(B:Batch,nx:number,nz:number,yc:number,at:(i:number)=>boolean)=>{const P2=B.positions,N2=B.normals,C2=B.colors,t=new Set<string>();for(let i=0;i<P2.length;i+=3)if(N2[i]*nx+N2[i+2]*nz>.99&&Math.abs(P2[i+1]-yc)<1e-6&&at(i))t.add(C2[i].toFixed(4));return [...t];};
 for(const sh of F.courses){const yc=y0+(y1-y0)*sh;
  // (p9: the lower course alone, its front alone: the upper course on that face stands in the sun)
  assert.deepEqual(front(w,-1,0,yc,i=>Math.abs(w.positions[i]-(8.8-F.courseOut!))<1e-6),[(sh===F.courses[0]?F.lit*Fs.courseShade!:F.lit).toFixed(4)],`west course at ${yc.toFixed(2)}`);
  assert.deepEqual(front(b,1,0,yc,i=>Math.abs(P[i]-(11.2+F.courseOut!))<1e-6),[F.lit.toFixed(4)],`east course at ${yc.toFixed(2)}`);
  assert.deepEqual(front(b,0,1,yc,i=>Math.abs(P[i+2]-(1.2+F.courseOut!))<1e-6),[F.lit.toFixed(4)],`south course at ${yc.toFixed(2)}`);}
 // and none drawn on the face turned to the middle (-z): no course over that face
 let inner=0;for(let i=0;i<P.length;i+=3)if(P[i+2]<-1.2-.05&&Math.abs(P[i]-10)<1.1&&N[i+1]>.99)inner++;
 assert.equal(inner,0,'no course on the inner face');
});

test('W18 C2: the gallery parapets are pierced by pointed lights in a seen-through tone, not black slots',()=>{
 const W=City.SCOTT_GALLERY_WALK as typeof City.SCOTT_GALLERY_WALK&{through?:number;point?:number};
 assert.ok(W.through!==undefined&&W.through>=SCOTT_GALLERY.tone*4&&W.through<.6,`through ${W.through}`);
 assert.ok(W.openings>=8&&(W.point??0)>0,`openings ${W.openings}, point ${W.point}`);
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color');
  // each walk (the canopy's top and every tier's but the last) has its lights in the through tone; a pointed light has three heights
  // (sill, springing, apex) where a square slot had two
  const ys=new Set<string>();let n=0;
  for(let i=0;i<p.count;i++)if(Math.abs(c.getX(i)-W.through!)<1e-6){ys.add(p.getY(i).toFixed(3));n++;}
  const walks=SCOTT_TIERS.length;// the canopy's walk and the first three tiers'
  assert.ok(ys.size>=3*walks,`${ys.size} light heights over ${walks} walks`);
  assert.ok(n>=walks*4*W.openings*5,`${n} through-toned vertices`);
 }finally{built.dispose();}
});
