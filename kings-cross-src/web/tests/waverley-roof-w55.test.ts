// Wave 55, station roof from above (S1; owner rulings of 2026-12-29): the second gable row on the longer slot, the glazed walkway out,
// raised bars over greenish glass by day, pale distinct far rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {addRoofSheen,addStripGrating,footprintRuns,roofHeight,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {w55EdgeZ,waverleyW55Lamps,waverleyW55Slot,waverleyW55Verge,WAVERLEY_W55_STEEL,WAVERLEY_W55_GLASS,WAVERLEY_W55_SLOT,WAVERLEY_W55_STRIP,WAVERLEY_W55_VERGE} from '../src/waverley-roof-w55.ts';
import {waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {buildWaverleyStation,waverleyStationRoof,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID} from '../src/waverley-station.ts';
import {WAVERLEY_ENCLOSED_SPAN,WAVERLEY_FOOTBRIDGE} from '../src/waverley-footbridges.ts';
import {DERIVATIVES,Glsl,toValue} from './glsl.ts';

const P=WAVERLEY_ROOF_PROFILE,data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
const raw=data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!,roof=waverleyStationRoof(raw)!;
const inRing=(p:readonly number[],r:readonly (readonly number[])[])=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i]![1]!>p[1]!)!==(r[j]![1]!>p[1]!)&&p[0]!<(r[j]![0]!-r[i]![0]!)*(p[1]!-r[i]![1]!)/(r[j]![1]!-r[i]![1]!)+r[i]![0]!)yes=!yes;return yes;};
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W55 S1: the slot runs on to x 72 and four more ridges end in full pale gables facing south across it, seen from North Bridge',()=>{
 const built=buildWaverleyStation(data,{rangeUnder:()=>({min:0,max:0,mean:0})} as never);
 try{
  const g=(built.roof.getObjectByName('waverley-gable-cladding') as THREE.Mesh).geometry.getAttribute('position');
  const [a,b]=[WAVERLEY_W55_SLOT.ring[2]!,WAVERLEY_W55_SLOT.ring[1]!],eye=new THREE.Vector3(125.47,16.73,35);
  for(const ridge of [30,42,54,66]){
   const z=a[1]+(b[1]-a[1])*(ridge-a[0])/(b[0]-a[0]);let apex=-Infinity,foot=Infinity;
   for(let i=0;i<g.count;i++)if(Math.abs(g.getX(i)-ridge)<1e-3&&Math.abs(g.getZ(i)-z)<.05){apex=Math.max(apex,g.getY(i));foot=Math.min(foot,g.getY(i));}
   assert.ok(Math.abs(apex-P.gutter-P.rise)<1e-3&&foot<P.gutter,`ridge ${ridge}: a gable from ${foot} to ${apex}`);
   // open sky in front of it, roof behind; and the sight line to its upper half clears every ridge between (the hut stands off it too)
   assert.ok(!inRing([ridge,z+.5],roof.outer)&&!inRing([ridge,z+6],roof.outer)&&inRing([ridge,z-.5],roof.outer),`ridge ${ridge}: a slot in front`);
   for(let t=.02;t<.98;t+=.01){const q=new THREE.Vector3(ridge,P.gutter+P.rise/2+.1,z+.05).lerp(eye,t);if(inRing([q.x,q.z],roof.outer))assert.ok(q.y>roofHeight(q.x),`ridge ${ridge} hidden at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);}
  }
 }finally{built.dispose();}
 // the concourse unit under it (way/70084903) stays roofed, and an outline without OSM's corners is unchanged
 const unit=data.buildings.find(q=>q.id==='way/70084903')!;assert.ok(unit.outer.length>4);
 for(const p of unit.outer)assert.ok(footprintRuns(roof.outer,raw.holes,p[0]).some(([u,v])=>p[1]>=u&&p[1]<=v-.2),`unit corner ${p} roofed`);
 const other:[number,number][]=[[0,0],[9,0],[9,9]];assert.equal(waverleyW55Slot(other),other);
});

test('W55 S1: the glazed walkway is out: nothing of the footbridges stands over its ring',()=>{
 const built=buildWaverleyStation(data,{rangeUnder:()=>({min:0,max:0,mean:0})} as never);
 try{
  const R=WAVERLEY_ENCLOSED_SPAN.ring,cx=R.reduce((s,p)=>s+p[0],0)/R.length,cz=R.reduce((s,p)=>s+p[1],0)/R.length,inner=R.map(p=>[cx+(p[0]-cx)*.8,cz+(p[1]-cz)*.8]);let inside=0,all=0;
  built.platforms.getObjectByName('waverley-footbridges')!.traverse(o=>{if(!(o instanceof THREE.Mesh))return;const p=o.geometry.getAttribute('position');
   for(let i=0;i<p.count;i++)if(p.getY(i)>WAVERLEY_FOOTBRIDGE.soffit-.5){all++;if(inRing([p.getX(i),p.getZ(i)],inner))inside++;}});
  assert.ok(all>5000&&inside===0,`${inside} of ${all} high corners over the ring`);
 }finally{built.dispose();}
});

test('W55 S1: the ground it hid is surfaced from the southmost track out, on the drawn ground',()=>{
 const V=WAVERLEY_W55_VERGE,b=waverleyW55Verge({heightAt:(x:number,z:number)=>.01*x+.02*z},[[[-60,50],[100,50]],[[-60,20],[100,20]]]);
 assert.equal(b.triangles,2*(V.x[1]-V.x[0])/V.step*V.reach/V.step);
 for(let i=0;i<b.positions.length;i+=3){const [x,y,z]=b.positions.slice(i,i+3) as [number,number,number];assert.ok(z>=50+V.clear-1e-6&&z<=50+V.clear+V.reach+1e-6&&Math.abs(y-(.01*x+.02*z)-V.lift[z<50+V.clear+1e-6?0:1])<1e-6);}
});

test('W55 S1 day: raised silver bars over greenish glass, darker cross-bars, a sheen by angle; night, glare, low eyes and the overview kept',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m),G=WAVERLEY_W55_GLASS;
 assert.ok(fs.indexOf('waverley-roof-w55-glass-begin')>fs.indexOf('waverley-roof-w45-far-end'),'last, after the haze');
 const bar=(u:number,w:number,fw:number)=>{const a=u-.5*fw,b=u+.5*fw,F=(v:number)=>Math.floor(v)*w+Math.min(v-Math.floor(v),w);return Math.max(0,Math.min(1,(F(b)-F(a))/fw));};
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w55-glass')).replace('directionalLights[0].direction','w55Sun')),n=new THREE.Vector3(P.rise,P.pitch/2,0).normalize();
 // the fragment at plan (x, z) on an east slope; the eye `to` from it
 const run=(x:number,z:number,{to=[25,9,0],fw=.01,day=1,c=[.4,.4,.4],sun=[-1,0,0]}:{to?:number[];fw?:number;day?:number;c?:number[];sun?:number[]}={})=>withWidth(fw,()=>{
  const vars:Record<string,unknown>={gl_FragColor:[...c,1],vViewPosition:to,viewMatrix:toValue(new THREE.Matrix4()),cameraPosition:[x+to[0]!,9+to[1]!,z+to[2]!],normal:n.toArray(),WAVERLEY_SHEEN_DAY:day,w55Sun:sun};
  code({vars:vars as never,fns:{waverleyRoofBarFw:(u:unknown,w:unknown,f:unknown)=>bar(u as number,w as number,f as number)}});return (vars.gl_FragColor as number[]).slice(0,3);});
 const pane=run(9,.3),cap=run(9,0),cross=run(6+G.cross.at[0],.3),sky=172/255;
 assert.ok(pane[1]!>pane[0]!*1.03&&pane[1]!<pane[0]!*1.15,`greenish, R-wv1-a 115/107: ${pane.map(v=>v.toFixed(3))}`);
 assert.ok(luma(pane)/sky>.5&&luma(pane)/sky<.72,`pane ${(luma(pane)/sky).toFixed(2)} of the sky (R-wv1-a ~.55)`);
 assert.ok(luma(cap)>1.4*luma(pane)&&luma(cross)<.8*luma(pane),`cap ${luma(cap).toFixed(2)}, pane ${luma(pane).toFixed(2)}, cross-bar ${luma(cross).toFixed(2)}`);
 // seen along the ridge a bar shows its darker side too, and more of the slope is metal
 const metal=(to:number[])=>{let k=0;const g=luma(run(9,.3,{to}));for(let i=0;i<200;i++)if(Math.abs(luma(run(9,i*G.bar.period/200,{to}))-g)>.03)k++;return k/200;};
 assert.ok(metal([12,9,30])>metal([25,9,0])+.1,'raised: the bars close up along the ridge');
 assert.ok(luma(run(9,.3,{to:[60,1,0]}))>luma(run(9,.3,{to:[12,20,0]}))+.1,'silvery sky at a glance');
 const view=new THREE.Vector3(25,9,0).normalize(),mirror=n.clone().multiplyScalar(2*n.dot(view)).sub(view).toArray();
 assert.ok(luma(run(9,.3,{sun:mirror}))>.8,'the sun\'s sheen where the glass mirrors it');
 // far off, no pattern (nothing to alias): one tone along the ridge
 const far=Array.from({length:12},(_,i)=>luma(run(9,i*.05,{to:[180,9,0],fw:.4})));assert.ok(Math.max(...far)-Math.min(...far)<1e-6,'far off its mean');
 const c=[.4,.4,.4];
 for(const o of [{day:0},{to:[25,-3,0]},{to:[400,60,0]}])assert.deepEqual(run(9,0,{...o,c}).map(v=>+v.toFixed(9)),c,JSON.stringify(o));
 assert.ok(run(9,.3,{c:[.98,.98,.98]}).every(v=>Math.abs(v-.98)<1e-6),'the glare');
});

test('W55 S1 day: the far rows a pale slope under a pale cap and a dark line; near rows, night and walls kept; the near vent as the glass below it',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addStripGrating(m);const fs=compile(m),S=WAVERLEY_W55_STRIP;
 assert.ok(fs.indexOf('waverley-roof-w55-strips-begin')>fs.indexOf('waverley-roof-w45-far-end'));
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w55-strips'))),n=new THREE.Vector3(P.rise,P.pitch/2,0).normalize().toArray();
 const run=(x:number,{dist=110,day=1,normal=n,eye=17,z=.3}:{dist?:number;day?:number;normal?:number[];eye?:number;z?:number}={})=>withWidth(.01,()=>{
  const vars:Record<string,unknown>={gl_FragColor:[.2,.2,.2,1],vViewPosition:[dist,eye-10,0],viewMatrix:toValue(new THREE.Matrix4()),cameraPosition:[x+dist,eye,z],normal,vRoofGrateX:x,vRoofGrateZ:z,WAVERLEY_W39_STRIP_DAY:day};
  code({vars:vars as never});return luma((vars.gl_FragColor as number[]).slice(0,3));});
 const cap=run(6.1),line=run(6.4),slope=run(9);
 assert.ok(cap>slope*1.2&&line<slope*.7&&slope>.5,`cap ${cap.toFixed(2)}, line ${line.toFixed(2)}, slope ${slope.toFixed(2)}`);
 assert.ok(Math.abs(run(8,{normal:[1,0,0]})-slope)<1e-9,'a far rail melts into the slope');
 for(const o of [{dist:30},{day:0},{normal:[.26,0,.966]},{dist:500}])assert.ok(Math.abs(run(9,o)-.2)<1e-9,JSON.stringify(o));
 const seam=Array.from({length:60},(_,i)=>run(9,{z:i*.01}));assert.ok(Math.min(...seam)<.85*Math.max(...seam),'standing seams on the far slopes');
 // pass 2 (the p1 score: "the glass changes tone at a hard line ... the bars lose their shaded side"): the vent is the glass block's own colour
 const G=WAVERLEY_W55_GLASS,cosV=new THREE.Vector3(...n as [number,number,number]).dot(new THREE.Vector3(6,.47,0).normalize()),k=Math.min(1,G.gain*(1-cosV)**G.power);
 assert.ok(Math.abs(run(6.4,{dist:6,eye:10.47})-luma(G.pane.map((v,i)=>v+(G.sheen[i]!-v)*k)))<1e-6&&Math.abs(run(6.4,{dist:30})-.2)<1e-9,'the near vent, from its own height only');
});

test('W55 S1 pass 2: at the slot no purlin ends short of the verge truss, a girder stands under both gable rows, columns and road lamps on the north side',()=>{
 const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),K=WAVERLEY_W55_STEEL,S=WAVERLEY_STRUCTURE;
 const {secondary,ironwork,capitalAt}=waverleyStructureBatches(plan,{detail:true});
 for(const s of K.sides)for(const x0 of s.bays.filter(x=>x>=24))for(const f of [S.plateLow,1-S.plateLow]){
  const x=x0+S.chordWidth/2+(P.pitch-S.chordWidth)*f,ze=w55EdgeZ(s,x)+s.into*K.inset;let best=Infinity;
  for(let i=0;i<secondary.positions.length;i+=3)if(Math.abs(Math.abs(secondary.positions[i]!-x)-S.purlinWidth/2)<1e-3)best=Math.min(best,Math.abs(secondary.positions[i+2]!-ze));
  assert.ok(best<.05,`purlin at x ${x.toFixed(1)} ends ${best.toFixed(2)} m from the verge`);}
 // the bay past the slot's end keeps every truss (it lost three in pass 1)
 const past=plan.purlins.filter(([x0])=>x0>72&&x0<73).map(q=>q[2]);for(const z of [3,6,9])assert.ok(past.includes(z),`the pair at z ${z}`);
 for(const s of K.sides)for(const x of [30,42,54,66]){let n=0;for(let i=0;i<ironwork.positions.length;i+=3){const [X,Y,Z]=ironwork.positions.slice(i,i+3) as [number,number,number];if(Math.abs(X-x)<1.5&&Math.abs(Z-w55EdgeZ(s,X))<.2&&Y>K.girderTop-S.platformGirderDepth-.01&&Y<K.girderTop+.01)n++;}assert.ok(n>8,`edge girder at x ${x}: ${n}`);}
 const tracks=waverleyRailPieces(data),off=(p:readonly number[])=>Math.min(...tracks.map(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]!-a[0])*dx+(p[1]!-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]!-a[0]-t*dx,p[1]!-a[1]-t*dz);}));
 for(const x of K.columns){const z=w55EdgeZ(K.sides[0],x);assert.ok(capitalAt.some(c=>Math.hypot(c[0]-x,c[2]-z)<.01),`column at ${x}`);assert.ok(off([x,z])>S.pedestalRadius+1.7);}
 const lamps=waverleyW55Lamps(plan.outline);assert.equal(lamps.length,4);for(const p of lamps)assert.ok(!inRing(p,roof.outer),'over the open road');
 assert.deepEqual(waverleyW55Lamps([[0,0],[9,0],[9,9]]),[]);
});
