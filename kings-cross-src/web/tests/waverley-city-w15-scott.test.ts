// Wave 15 city (C2): the Scott Monument's piers modelled to read at native size from wv-scott-monument (lit shafts, figures in the
// niches, bolder crockets), its sunlit faces lifted, and Steell's statue on the canopy's axis. Written against exported names that
// exist on 55ec11cb, so it runs (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyCityLandmarks,scottSoot,SCOTT_SOOT,SCOTT_PINNACLE,SCOTT_SPIRE,SCOTT_OPEN} from '../src/waverley-city.ts';
import {scottFaces,SCOTT_FACES} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};

test('W15 C2: a pier\'s shafts stand in a lit tone with no back face, and each niche holds a pale figure standing proud on its sill',()=>{
 const F=SCOTT_FACES as typeof SCOTT_FACES&{lit?:number;figure?:readonly number[]},b=new Batch({colored:true}),fig=new Batch({colored:true}),sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]];
 (scottFaces as (...a:unknown[])=>void)(b,[{ring:sq,minHeight:0,top:20}],0,[0,0],fig);
 // pass 2: the figures are built into the monument's own batch (the caller passes it), so they take its sun and night flood
 assert.ok((F.lit??1)>1.1,'the shafts lighter than the face');
 const P=b.positions,C=b.colors,N=b.normals;let lit=0,back=0;
 for(let i=0;i<P.length;i+=3)if(Math.abs(C[i]-(F.lit??1))<1e-6){lit++;
  // a face of a shaft's body (under its cap, which keeps its four faces) pointing back into the pier (-x on the +x face) is never seen
  if(P[i]>11.2-.05&&P[i+1]<20-F.head-1e-6&&N[i]<-.9)back++;}
 assert.ok(lit>0,'lit shafts');assert.equal(back,0,'no shaft face turned into the pier');
 const Q=fig.positions;assert.ok(Q.length>0,'figures in the niches');
 let lo=Infinity,hi=-Infinity,out=0;for(let i=0;i<Q.length;i+=3){lo=Math.min(lo,Q[i+1]);hi=Math.max(hi,Q[i+1]);out=Math.max(out,Q[i]-11.2);}
 // the niche band: SCOTT_FACES.niche shares of the exposed height (foot 0.3 m over the part's foot, head 0.35 m under its top)
 const y0=F.foot,y1=20-F.head;assert.ok(lo>=y0+(y1-y0)*F.niche[0]-1e-6&&hi<=y0+(y1-y0)*F.niche[1]+1e-6,`within the niche band (${lo.toFixed(2)}-${hi.toFixed(2)})`);
 assert.ok(out>.1&&out<=.3,`standing proud of the face (${out.toFixed(2)} m)`);
 // paler than the stone (1) and warm, never blue; modelled in four blocks (base, robe, torso, head): four tops per figure
 const Fg=F.figure!;assert.ok(Fg[0]>1&&Fg[0]>Fg[2],'pale, warm');for(let i=0;i<fig.colors.length;i+=3)assert.deepEqual([fig.colors[i],fig.colors[i+1],fig.colors[i+2]],[...Fg]);
 const tops=new Set<string>();for(let i=0;i<Q.length;i+=3)if(fig.normals[i+1]>.99)tops.add(Q[i+1].toFixed(3));assert.equal(tops.size,4,`${tops.size} levels of figure`);
});

test('W15 C2: the sunlit stone stands out from the shade, the pinnacles\' crockets break their outline, and the statue is on the canopy\'s axis',()=>{
 assert.ok(SCOTT_SOOT.sun>=2,`sun ${SCOTT_SOOT.sun}`);
 assert.ok(SCOTT_PINNACLE.crocket>=.25&&SCOTT_PINNACLE.crocketOut>=.1,'crockets that read');
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const spire=cityData.scott.parts.find(p=>p.id===SCOTT_SPIRE)!.ring,c=spire.reduce((a,q)=>[a[0]+q[0]/spire.length,a[1]+q[1]/spire.length],[0,0]);
  // pass 2: the statue is in the monument's own mesh, in SCOTT_FACES.marble
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),col=m.geometry.getAttribute('color'),mb=(SCOTT_FACES as unknown as {marble:readonly number[]}).marble;
  const marble=(i:number)=>Math.abs(col.getX(i)-mb[0])<1e-4;
  // the statue's head: the pale stone's highest point within 3 m of the plinth's middle, under the 15 m canopy
  let best=-1;for(let i=0;i<p.count;i++){const y=p.getY(i);if(marble(i)&&Math.hypot(p.getX(i)-c[0],p.getZ(i)-c[1])<3&&y<14)best=Math.max(best,y);}
  assert.ok(best>8,'the statue');
  let hx=0,hz=0,n=0;for(let i=0;i<p.count;i++)if(marble(i)&&Math.abs(p.getY(i)-best)<1e-4&&Math.hypot(p.getX(i)-c[0],p.getZ(i)-c[1])<3){hx+=p.getX(i);hz+=p.getZ(i);n++;}
  // the head block (0.6 m square) is set 0.3 m back over the lap: its middle within 0.6 m of the axis (on 55ec11cb, 1.3 m)
  const d=Math.hypot(hx/n-c[0],hz/n-c[1]);assert.ok(d<.6,`head ${d.toFixed(2)} m off the canopy's axis`);
 }finally{built.dispose();}
});

test('W15 C2: the open stages\' inside is a step lighter than the soot, short of a lit lozenge',()=>{
 assert.ok(SCOTT_OPEN.inside>.12&&SCOTT_OPEN.inside<.3,`inside ${SCOTT_OPEN.inside}`);
});

test('W15 C2: by day the shaded stone takes more of the sky (falling to 1 after dark)',()=>{
 const S=SCOTT_SOOT as typeof SCOTT_SOOT&{sky?:number};assert.ok((S.sky??1)>1.15&&(S.sky??1)<1.6,`sky ${S.sky}`);
 const m=scottSoot(new THREE.MeshLambertMaterial()),sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);
 assert.ok(sh.fragmentShader.includes(`reflectedLight.indirectDiffuse *= mix( ${(S.sky??1).toFixed(3)}, 1.0, clamp( uScottNight, 0.0, 1.0 ) );`),'gated on the night level');
});

test('W15 C2 p3: the niches are shadowed stone, not voids; a pier\'s canopy lining stops short of its corners; the statue is warm marble',()=>{
 const F=SCOTT_FACES as typeof SCOTT_FACES&{clear?:number;marble?:readonly number[]};
 assert.ok(F.tone>=.4,`niche tone ${F.tone} (0.07 rendered (0,0,0))`);
 const b=new Batch({colored:true}),sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]];
 (scottFaces as (...a:unknown[])=>void)(b,[{ring:sq,minHeight:0,top:20,lining:15}],0,[0,-5]);
 // the -x face (into the middle) carries the lining, clear of both its corners (z = -1.2 and +1.2)
 let lo=Infinity,hi=-Infinity;for(let i=0;i<b.positions.length;i+=3)if(b.positions[i]<8.8-.005&&b.normals[i]<-.99&&b.colors[i]<.6){lo=Math.min(lo,b.positions[i+2]);hi=Math.max(hi,b.positions[i+2]);}
 assert.ok(lo>=-1.2+(F.clear??0)-1e-6&&hi<=1.2-(F.clear??0)+1e-6&&(F.clear??0)>=.3,`lining z ${lo.toFixed(2)} to ${hi.toFixed(2)}`);
 const m=F.marble!;assert.ok(m[0]>=2.5&&m[0]>m[2]*1.2,'a light, warm marble');
});
