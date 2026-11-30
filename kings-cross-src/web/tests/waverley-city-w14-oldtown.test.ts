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

// re-written deliberately in pass 3 (landing scorer p2: the pass-2 slide fixed the eave but pushed bottom rows into the pavement and the
// shopfront fascia): the eave rule is kept at the same tolerance and a sill rule added
test('W14 pass 3: every windowed face fits its storeys between a sill anchor and its eave: stone over the top glass, a sill over the anchor',async()=>{
 const {faceGrid,EAVE_HEAD,FACE_GRID}=await import('../src/waverley-city.ts');const {FACADE_GLASS}=await import('../src/materials.ts');
 let fitted=0;
 for(const span of [5.5,7.3,12,18.65,33.1])for(const st of [2.8,3.1,3.5,4.4]){const rv=3.6/st,g=faceGrid(span,rv),t=(span*g.v+g.shift)/3.6;
  assert.ok(Math.abs(t-Math.floor(t)-EAVE_HEAD.at)<1e-9,`eave at span ${span}, storey ${st}: ${t}`);
  const storey=3.6/g.v;assert.ok((1+EAVE_HEAD.at-FACADE_GLASS.stone[3])*storey>=EAVE_HEAD.head-1e-9,'stone over the top glass');
  if(g.shift===0){fitted++;assert.ok(FACADE_GLASS.stone[2]*storey>=.5,`the lowest glass ${(FACADE_GLASS.stone[2]*storey).toFixed(2)} m over the anchor`);
   assert.ok(storey>=st*FACE_GRID.stretch[0]-1e-9&&storey<=st*FACE_GRID.stretch[1]+1e-9);}}
 assert.ok(fitted>=12,`${fitted} of 20 faces fitted`);
});

test('W14 pass 2: the Old Calton Burial Ground has grass, walls and stones; its vaults stand over their highest ground',async()=>{
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const {BURIAL}=await import('../src/waverley-city-burial.ts');
 const scene=buildWaverleyScene({lighting:false});
 try{const grass=scene.group.getObjectByName('waverley-burial-grass') as THREE.Mesh;assert.ok(grass&&tris(grass)>=100,'the grass');
  const ashlar=scene.parts.buildings.getObjectByName('waverley-building-ashlar') as THREE.Mesh,p=ashlar.geometry.getAttribute('position');
  // stones and walls stand in the plots' box
  let n=0;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(x>236&&x<347&&z>-221&&z<-134)n++;}assert.ok(n>2000,`${n} stone vertices in the burial ground`);
  for(const id of ['way/322216473','way/322216474']){const b=block(id),xs=b.outer.map(q=>q[0]),zs=b.outer.map(q=>q[1]);let top=-Infinity;
   for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(x>=Math.min(...xs)-.01&&x<=Math.max(...xs)+.01&&z>=Math.min(...zs)-.01&&z<=Math.max(...zs)+.01)top=Math.max(top,p.getY(i));}
   const hi=Math.max(...b.outer.map(([x,z])=>scene.terrain.heightAt(x,z)));assert.ok(top>=hi+CALTON_TOMBS.vault-.6,`${id}: top ${top.toFixed(1)} over its high ground ${hi.toFixed(1)}`);}
  assert.ok(BURIAL.wall.height>=2);
 }finally{scene.dispose();}
});

test('W14 pass 2 fix: the burial grass stands over the ground cover\'s drape (0.25 m) across every cell',async()=>{
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const {BURIAL_PLOTS,BURIAL}=await import('../src/waverley-city-burial.ts');
 const s=buildWaverleyScene({lighting:false});
 try{const H=(x:number,z:number)=>s.terrain.heightAt(x,z),cell=3,pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
  let worst=-Infinity;for(const plot of BURIAL_PLOTS){const xs=plot.map(p=>p[0]),zs=plot.map(p=>p[1]);
   for(let x=Math.floor(Math.min(...xs)/cell)*cell;x<Math.max(...xs);x+=cell)for(let z=Math.floor(Math.min(...zs)/cell)*cell;z<Math.max(...zs);z+=cell){if(!pip(x+cell/2,z+cell/2,plot))continue;
    for(let a=0;a<=1;a+=.25)for(let b=0;b<=1;b+=.25){const h00=H(x,z),h10=H(x+cell,z),h11=H(x+cell,z+cell),h01=H(x,z+cell),y=(a>=b?h00+(h10-h00)*a+(h11-h10)*b:h00+(h11-h01)*a+(h01-h00)*b)+BURIAL.lift;
     worst=Math.max(worst,H(x+cell*a,z+cell*b)+.25-y);}}}
  assert.ok(worst<0,`the cover stands ${worst.toFixed(2)} m over the grass somewhere`);
 }finally{s.dispose();}
});

test('W14 pass 3: the burial lawn stays inside its walled plots (inset), toned toward the hill grass',async()=>{
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const {BURIAL_PLOTS,BURIAL}=await import('../src/waverley-city-burial.ts');
 const s=buildWaverleyScene({lighting:false});
 try{const g=s.group.getObjectByName('waverley-burial-grass') as THREE.Mesh,p=g.geometry.getAttribute('position'),c=g.geometry.getAttribute('color');
  const pip=(x:number,z:number,r:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])y=!y;return y;};
  const d=(x:number,z:number,r:readonly (readonly number[])[])=>Math.min(...r.map((a,i)=>{const b=r[(i+1)%r.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}));
  let out=0;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(!BURIAL_PLOTS.some(r=>pip(x,z,r)&&d(x,z,r)>=BURIAL.inset*.6))out++;}
  assert.equal(out,0,`${out} lawn vertices past a plot's inset edge`);
  // the bank north of the eastern plot (Regent Road side) has none
  // re-pinned deliberately in W15: the western plot now runs on to wall 184237436's line, (304.4,-215)-(307,-180.8), so the bank is east of
  // that wall's inner face, z -214 to -185 (it was the box x 305-315, which now cuts into the plot); the same rule, no lawn on the bank
  const wallX=(z:number)=>304.4+(307-304.4)*(z+215)/(-180.8+215);
  for(let i=0;i<p.count;i++)assert.ok(!(p.getX(i)>wallX(p.getZ(i))&&p.getX(i)<315&&p.getZ(i)<-185&&p.getZ(i)>-214),'no lawn on the bank');
  let g1=0;for(let i=0;i<c.count;i++)g1+=c.getY(i)/c.count;assert.ok(g1<.7,`lawn green tone ${g1.toFixed(2)}`);
 }finally{s.dispose();}
});

// W15 (landing scorer, w14 p3): a wall stub ending open in bare bank (panorama x 311-357, y 592-614) and a ribbon of ground cover between
// the lawn and the wall (x 366-436, y 546-572): every burial wall bounds lawn on one side (its plot reaches the wall's line), and every
// run's end meets another run
test('W15: every burial wall bounds a plot on one side, and every run ends on another run',async()=>{
 const {BURIAL_PLOTS,BURIAL_WALLS}=await import('../src/waverley-city-burial.ts');
 const pip=(x:number,z:number,r:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])y=!y;return y;};
 for(const run of BURIAL_WALLS)for(let i=0;i+1<run.length;i++){const a=run[i],b=run[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5)continue;const n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];
  // no wall stands off in bare bank: a plot within 6 m on one side (the relation's ring keeps a few metres off some walls; OSM, SOURCED)
  for(const t of [.25,.5,.75]){const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   assert.ok([1,-1].some(s=>[.7,2,4,6].some(d=>BURIAL_PLOTS.some(p=>pip(x+s*n[0]*d,z+s*n[1]*d,p)))),`wall ${JSON.stringify(a)}-${JSON.stringify(b)} bounds no plot at ${t}`);}}
 // the named wall (184237436, the panorama's near east wall) has the lawn up to its inner face
 for(let t=.05;t<1;t+=.1){const x=304.4+(307-304.4)*t,z=-215.1+(-180.8+215.1)*t;assert.ok(BURIAL_PLOTS.some(p=>pip(x-.7,z,p)),`no lawn by the east wall at z ${z.toFixed(1)}`);}
 // the one gap OSM maps in the walls, (297.2,-137.9)-(307,-136.9), is the gateway on Waterloo Place (SOURCED gap): its two piers count as met
 const gate=[[297.2,-137.9],[307,-136.9]],atGate=(e:readonly number[])=>gate.some(g=>Math.hypot(g[0]-e[0],g[1]-e[1])<.5);
 for(const [k,run] of BURIAL_WALLS.entries())for(const e of [run[0],run[run.length-1]])
  // an inner wall's end standing in the lawn (the run ending at (248.3,-184.7)) is a wall end inside the ground, not a stub in bare bank
  if(!atGate(e)&&!BURIAL_PLOTS.some(p=>[[.7,0],[-.7,0],[0,.7],[0,-.7]].every(([dx,dz])=>pip(e[0]+dx,e[1]+dz,p))))assert.ok(BURIAL_WALLS.some((r,j)=>j!==k&&r.some(p=>Math.hypot(p[0]-e[0],p[1]-e[1])<.5))||Math.hypot(run[0][0]-run[run.length-1][0],run[0][1]-run[run.length-1][1])<.5,`run ${k} ends open at ${JSON.stringify(e)}`);
});

// W15 (landing scorer, w14 p3: wv-roof-from-north-bridge x 26-116, y 377-384, top windows squashed to ~5 px under the eave of way/70826506,
// a LiDAR-planes roof whose walls stand to plan.at, over plan.eave): every level-topped wall face's top falls EAVE_HEAD.at past a storey's foot
test('W15: no level-topped wall face cuts its top window: the face top lands EAVE_HEAD.at past a storey foot',async()=>{
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const {EAVE_HEAD}=await import('../src/waverley-city.ts');
 const s=buildWaverleyScene({lighting:false});
 try{const m=s.parts.buildings.getObjectByName('waverley-building-walls') as THREE.Mesh,P=m.geometry.getAttribute('position'),U=m.geometry.getAttribute('uv');
  const same=(a:number,b:number)=>Math.abs(P.getX(a)-P.getX(b))<1e-4&&Math.abs(P.getZ(a)-P.getZ(b))<1e-4;let level=0;const cut:string[]=[];
  for(let i=0;i+3<P.count;i++){if(!(same(i+1,i+2)&&same(i,i+3)&&P.getY(i+2)>P.getY(i+1)))continue;
   if(Math.abs(P.getY(i+2)-P.getY(i+3))<=.01&&P.getY(i+2)-P.getY(i+1)>=4){level++;const t=U.getY(i+2)/3.6,f=t-Math.floor(t);if(Math.abs(f-EAVE_HEAD.at)>.02)cut.push(`${P.getX(i).toFixed(1)},${P.getZ(i).toFixed(1)}: ${f.toFixed(3)}`);}
   i+=3;}
  assert.ok(level>5000,`${level} level faces`);assert.equal(cut.length,0,`${cut.length} faces: ${cut.slice(0,5).join('; ')}`);
 }finally{s.dispose();}
});

// W15 pass 2 (landing scorer, w15 p1: wv-calton-hill-panorama x 164-169, y 553-579, a window cut in half at a wall's corner): every wall
// face starts and ends on stone, clear of a window's glass and surround (FACE_COLS)
test('W15 pass 2: no wall face ends inside a window: faceCols fits whole bays, or one centred window, or a pier',async()=>{
 const {faceCols,FACE_COLS,FACADE_RHYTHM,CALTON_ROAD_BLOCK}=await import('../src/waverley-city.ts');const {FACADE_GLASS}=await import('../src/materials.ts');
 const M=FACADE_RHYTHM.map[0],g=FACADE_GLASS.stone,lo=g[0]*M-FACE_COLS.frame,hi=g[1]*M+FACE_COLS.frame,inWin=(m:number)=>{const f=((m%M)+M)%M;return f>lo+1e-9&&f<hi-1e-9;};
 for(const len of [.6,1.2,1.9,2.5,3.3,4.1,5,7.7,12.3,30])for(const bay of [2,2.6,3.4,4.4]){const c=faceCols(len,M/bay);
  assert.ok(!inWin(c.shift)&&!inWin(c.shift+len*c.u),`len ${len}, bay ${bay}: ends at ${c.shift.toFixed(2)}, ${(c.shift+len*c.u).toFixed(2)}`);}
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const s=buildWaverleyScene({lighting:false});
 try{const m=s.parts.buildings.getObjectByName('waverley-building-walls') as THREE.Mesh,P=m.geometry.getAttribute('position'),U=m.geometry.getAttribute('uv');
  const same=(a:number,b:number)=>Math.abs(P.getX(a)-P.getX(b))<1e-4&&Math.abs(P.getZ(a)-P.getZ(b))<1e-4;let faces=0;const cut:string[]=[];
  for(let i=0;i+3<P.count;i++){if(!(same(i+1,i+2)&&same(i,i+3)&&P.getY(i+2)>P.getY(i+1)))continue;faces++;
   // W16: the Calton turret's top-storey facets are taken in pairs, each pair's window over their shared corner (a round shaft)
   const onT=[i,i+1].every(k=>Math.abs(Math.hypot(P.getX(k)-CALTON_ROAD_BLOCK.at[0],P.getZ(k)-CALTON_ROAD_BLOCK.at[1])-CALTON_ROAD_BLOCK.r)<1e-3);
   if(!onT)for(const k of [i,i+1])if(inWin(U.getX(k)+(k===i?1e-6:-1e-6))){cut.push(`${P.getX(k).toFixed(1)},${P.getZ(k).toFixed(1)}`);break;}
   i+=3;}
  assert.ok(faces>20000,`${faces} faces`);assert.equal(cut.length,0,`${cut.length} face ends in a window: ${cut.slice(0,5).join('; ')}`);
 }finally{s.dispose();}
});

// W15 pass 3 (landing scorer, w15 p2: pass 2 blanked the 1.6 m chamfer in wv-balmoral-east-end, x 1085-1150, and the Calton turret): a
// face of FACE_COLS.minFace m or more keeps a whole window; the Calton Road turret is blind but for its top storey (R-wv3-d2)
test('W15 pass 3: every face of minFace m or more holds a whole window; the Calton turret has windows in its top storey only, none against its roof',async()=>{
 const {faceCols,FACE_COLS,FACADE_RHYTHM,CALTON_ROAD_BLOCK}=await import('../src/waverley-city.ts');const {FACADE_GLASS}=await import('../src/materials.ts');
 const M=FACADE_RHYTHM.map[0],g=FACADE_GLASS.stone;
 for(const len of [FACE_COLS.minFace,1.6,1.9,2.5,4.1,12.3])for(const bay of [2,2.6,3.4,4.4]){const c=faceCols(len,M/bay),a=c.shift,b=c.shift+len*c.u;
  let whole=false;for(let k=Math.floor(a/M)-1;k<=Math.ceil(b/M);k++)if(a<=g[0]*M+k*M&&b>=g[1]*M+k*M)whole=true;
  assert.ok(whole,`len ${len}, bay ${bay}: no whole window in ${a.toFixed(2)}..${b.toFixed(2)}`);
  // the narrow rule (a face under FACE_COLS.narrow of a bay) narrows its one window to no less than 0.6 m of glass
  if(len<bay*FACE_COLS.narrow)assert.ok((g[1]-g[0])*M/c.u>=.6-1e-9,`len ${len}: glass ${((g[1]-g[0])*M/c.u).toFixed(2)} m`);}
 const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const s=buildWaverleyScene({lighting:false});
 try{const m=s.parts.buildings.getObjectByName('waverley-building-walls') as THREE.Mesh,P=m.geometry.getAttribute('position'),U=m.geometry.getAttribute('uv'),T=CALTON_ROAD_BLOCK;
  // re-written deliberately in W16: main's Calton pass draws the blind shaft in the ashlar batch (CALTON_ROAD_BLOCK.windowed, .blind), so
  // only the top storey stands in the walls mesh; a facet against the block's roof (its outward points all inside the outline) is stone
  const blk=data.buildings.find(q=>q.id===T.id)!,pip=(x:number,z:number)=>{let y=false;const r=blk.outer;for(let a=0,c=r.length-1;a<r.length;c=a++)if((r[a][1]>z)!==(r[c][1]>z)&&x<(r[c][0]-r[a][0])*(z-r[a][1])/(r[c][1]-r[a][1])+r[a][0])y=!y;return y;};
  const same=(a:number,b:number)=>Math.abs(P.getX(a)-P.getX(b))<1e-4&&Math.abs(P.getZ(a)-P.getZ(b))<1e-4;let shaft=0,band=0,lit=0,against=0;
  for(let i=0;i+3<P.count;i++){if(!(same(i+1,i+2)&&same(i,i+3)&&P.getY(i+2)>P.getY(i+1)))continue;
   const on=[i,i+1].every(k=>Math.abs(Math.hypot(P.getX(k)-T.at[0],P.getZ(k)-T.at[1])-T.r)<1e-3);
   if(on){let u0=U.getX(i),u1=U.getX(i+1);if(u0>u1)[u0,u1]=[u1,u0];let glass=0;for(let k=Math.floor(u0/M)-1;k<=Math.ceil(u1/M);k++)glass+=Math.max(0,Math.min(u1,g[1]*M+k*M)-Math.max(u0,g[0]*M+k*M));
    const rows=(U.getY(i+2)-U.getY(i+1))/3.6;if(rows>1.5){shaft++;continue;}band++;if(glass>0)lit++;
    const outPt=(x:number,z:number):[number,number]=>{const dx=x-T.at[0],dz=z-T.at[1],l=Math.hypot(dx,dz);return [x+dx/l*.3,z+dz/l*.3];};
    if([[P.getX(i),P.getZ(i)],[P.getX(i+1),P.getZ(i+1)],[(P.getX(i)+P.getX(i+1))/2,(P.getZ(i)+P.getZ(i+1))/2]].every(([x,z])=>pip(...outPt(x,z)))){against++;assert.equal(glass,0,'a facet against the roof is stone');}}
   i+=3;}
  assert.equal(shaft,0,'the shaft is not in the windowed walls');assert.equal(band,T.sides);assert.ok(lit>=6,`${lit} lit facets`);assert.ok(against>=2,`${against} facets against the roof`);
 }finally{s.dispose();}
});

// re-written deliberately in W16 p2 (landing scorer, w16 oldtown p1: wv-north-bridge-west x 1215-1270, y 60-72, a tower row over a deep
// lower block read half height): the pass-1 re-fit of a face's storeys over a neighbour's roof is gone, so a face keeps its ground anchor
// beside a neighbour; and no wall face's storey is squeezed under 0.85 of the shortest rhythm storey (FACADE_RHYTHM), nor stretched past
// the tallest by more than FACE_GRID allows
test('W16 p2: a face beside a lower neighbour keeps its storeys on its ground; no storey is squeezed',async()=>{
 const t=data.buildings.find(b=>!b.minHeight&&b.outer.length===4&&(b.tags.building??'')==='yes'&&!b.tags['building:part'])!;
 const tall={...t,id:'syn/tall',outer:[[1000,-400],[1000,-412],[1012,-412],[1012,-400]] as [number,number][],holes:[],height:24,tags:{building:'yes','building:levels':'7'}};
 const low={...t,id:'syn/low',outer:[[1012,-400],[1012,-412],[1022,-412],[1022,-400]] as [number,number][],holes:[],height:9,tags:{building:'yes','roof:shape':'gabled'}};
 const foot=(set:readonly unknown[])=>{const part=buildWaverleyCity({buildings:set as never},flat);
  try{const w=part.group.getObjectByName('waverley-building-walls') as THREE.Mesh,P=w.geometry.getAttribute('position'),U=w.geometry.getAttribute('uv');
   for(let i=0;i<P.count;i+=4)if(P.getY(i+2)>20&&Math.abs(P.getX(i)-1012)<1e-3&&Math.abs(P.getX(i+1)-1012)<1e-3){const y0=P.getY(i),y1=P.getY(i+2),v0=U.getY(i),v1=U.getY(i+2);return y0-v0*(y1-y0)/(v1-v0);}
   return NaN;}finally{part.dispose();}};
 const alone=foot([tall]),beside=foot([tall,low]);
 assert.ok(Math.abs(alone-beside)<1e-6,`beside the low block the storeys start where they do alone (${alone.toFixed(2)}, ${beside.toFixed(2)})`);
 const {FACE_GRID}=await import('../src/waverley-city.ts');const {buildWaverleyScene}=await import('../src/waverley-scene.ts');const s=buildWaverleyScene({lighting:false});
 try{const m=s.parts.buildings.getObjectByName('waverley-building-walls') as THREE.Mesh,P=m.geometry.getAttribute('position'),U=m.geometry.getAttribute('uv');
  const lo=.85*Math.min(FACADE_RHYTHM.old.storey[0],FACADE_RHYTHM.new.storey[0]),hi=FACE_GRID.stretch[1]*Math.max(FACADE_RHYTHM.old.storey[1],FACADE_RHYTHM.new.storey[1]);
  const same=(a:number,b:number)=>Math.abs(P.getX(a)-P.getX(b))<1e-4&&Math.abs(P.getZ(a)-P.getZ(b))<1e-4;const bad:string[]=[];let n=0;
  for(let i=0;i+3<P.count;i++){if(!(same(i+1,i+2)&&same(i,i+3)&&P.getY(i+2)>P.getY(i+1)+1))continue;n++;
   const st=3.6*(P.getY(i+2)-P.getY(i+1))/(U.getY(i+2)-U.getY(i+1));if(st<lo||st>hi)bad.push(`${P.getX(i).toFixed(1)},${P.getZ(i).toFixed(1)}: ${st.toFixed(2)} m`);i+=3;}
  assert.ok(n>20000);assert.equal(bad.length,0,`${bad.length} faces' storeys outside ${lo.toFixed(2)}-${hi.toFixed(2)} m: ${bad.slice(0,5).join('; ')}`);
 }finally{s.dispose();}
});
