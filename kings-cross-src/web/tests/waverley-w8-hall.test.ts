// Wave 8, the booking hall and platforms (station baseline 8b85c035, "What blocks 9", S3 S4 S5): hipped canopies over the open platforms
// west of Waverley Bridge; a yellow-buff warning strip under open sky and b2's ribbed guidance strip set back; the frieze's figures on a
// shading map; the far laylight row nearly flush; sunk grooves in the hall's panels.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Batch,rgb} from '../src/materials.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {WAVERLEY_W55_EDGE} from '../src/waverley-lineside-w55.ts';
import {waverleyBenchesClearOfGuide,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W7_MEMBERS,WAVERLEY_W8_GUIDE,WAVERLEY_W8_OPEN_TACTILE,guideTexture} from '../src/waverley-station-structure.ts';
import {waverleyFurniturePlan,waverleyWestCanopies,westCanopyBatch,westCanopyLamps,WAVERLEY_W8_CANOPY,WAVERLEY_W28_CANOPY_LAMPS} from '../src/waverley-furniture.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {BOOKING_HALL_FRIEZE_WHITE_UV,bookingHallBatches,bookingHallFriezeParts,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never);
const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const inRing=(p:readonly number[],r:readonly (readonly number[])[]):boolean=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i]![1]!>p[1]!)!==(r[j]![1]!>p[1]!)&&p[0]!<(r[j]![0]!-r[i]![0]!)*(p[1]!-r[i]![1]!)/(r[j]![1]!-r[i]![1]!)+r[i]![0]!)y=!y;return y;};
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);

test('W8 S4: hipped, valanced canopies over the islands west of Waverley Bridge (R-wv2-b, R-wv1-a3)',()=>{
 const C=WAVERLEY_W8_CANOPY,list=waverleyWestCanopies(plan),bridge=WAVERLEY_ROOF_CUTOUTS.find(r=>r.some(p=>p[0]<-90))!;
 assert.ok(list.length>=4,`${list.length} canopies (R-wv2-b: four or more)`);
 for(const c of list){
  const L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]),u=[(c.b[0]-c.a[0])/L,(c.b[1]-c.a[1])/L],n=[-u[1]!,u[0]!];
  // Re-pinned wave 15 (deliberately; station baseline 55ec11cb, S4 item 1: the canopies run on east under the deck toward its east face,
  // their west ends held): at most `length` plus the run past the wave-11 `under`, same 0.6 m tolerance.
  assert.ok(L>=C.minLength&&L<=C.length+((c.under??C.under)-C.under)+.6,`${L.toFixed(1)} m long`);assert.ok(2*c.halfWidth>=C.minWidth,'wide enough to be a canopy');
  assert.ok(Math.min(c.a[0],c.b[0])<-100,'west of Waverley Bridge');assert.ok(inRing(c.b,bridge),'its east end in under the bridge (R-wv2-b)');
  // Every eaves corner and the middle line stand over a platform, none over the bridge's deck.
  for(const s of [0,.25,.5,.75,1])for(const t of [-1,0,1]){const p=[c.a[0]+u[0]!*L*s+n[0]!*t*c.halfWidth,c.a[1]+u[1]!*L*s+n[1]!*t*c.halfWidth];
   assert.ok(plan.frames.some(f=>inRing(p,f.pts)),`(${p.map(v=>v.toFixed(1))}) over a platform`);}
 }
 // Drawn: a pale hipped roof over a green valance, posts on the middle line, all in the fittings' colours.
 const b=new Batch({colored:true,uv:false});westCanopyBatch(b,list);
 const has=(hex:number)=>{const c=rgb(hex);for(let i=0;i<b.colors.length;i+=3)if(same(b.colors.slice(i,i+3),c))return true;return false;};
 assert.ok(has(C.roof)&&has(C.valanceOut)&&has(C.postColor),'roof, valance and posts');
 const ys=b.positions.filter((_,i)=>i%3===1);assert.ok(Math.abs(Math.max(...ys)-(WAVERLEY_LEVELS.platform+C.eaves+C.rise+.01))<.02,'the ridge over the eaves');
 // Re-pinned wave 28 platforms (deliberate, same 160 a canopy): plus the lanterns under them, 4 triangles each (WAVERLEY_W28_CANOPY_LAMPS).
 const K=WAVERLEY_W28_CANOPY_LAMPS,lanterns=westCanopyLamps(list).reduce((n,c)=>n+c.heads.filter((_,i)=>i%K.every===K.at).length,0);
 // re-pinned wave 55 (deliberate; owner ruling 2026-12-29: the Waverley Bridge front may be reworked, pitched canopies back under the deck, R-wv2-b): ribs, bays and boards; was 160 a canopy
 assert.ok(b.triangles<=400*list.length+4*lanterns,`${b.triangles} triangles`);
});

test('W8 S3: the warning strip under open sky is tinted yellow-buff; under the roof it keeps the plain map (R-wv2-b, R-wv1-b2)',()=>{
 const s=waverleyStructureBatches(plan,{detail:true}),tint=rgb(WAVERLEY_W8_OPEN_TACTILE),white=[1,1,1];let open=0,covered=0;
 // re-pinned wave 55 (the owner's ruling of 2026-12-29: the photo wins on the yellow strips): each worn piece the tint times its own tone
 const [t0,t1]=WAVERLEY_W55_EDGE.yellow.tone,worn=(c:number[])=>{const k=c[0]!/tint[0]!;return k>=t0-1e-6&&k<=t1+1e-6&&same(c,tint.map(x=>x*k) as [number,number,number]);};
 for(let v=0;v<s.tactile.count;v++){const c=s.tactile.colors.slice(v*3,v*3+3);
  if(worn(c))open++;else if(same(c,white)){covered++;}
  else assert.fail('only the two tints');}
 assert.ok(open>=40&&covered>=100,`${open} open-sky and ${covered} covered tactile vertices`);
 // The tinted ones lie off the roof (a strip segment straddling its edge may carry one or two corners under it).
 let inside=0;for(let v=0;v<s.tactile.count;v++)if(worn(s.tactile.colors.slice(v*3,v*3+3))&&inRing([s.tactile.positions[v*3]!,s.tactile.positions[v*3+2]!],plan.outline))inside++;
 assert.ok(inside<=.2*open,`${inside} of ${open} tinted vertices under the roof`);
 const c=new THREE.Color(WAVERLEY_W8_OPEN_TACTILE),hsl={h:0,s:0,l:0};c.getHSL(hsl,THREE.SRGBColorSpace);assert.ok(hsl.h>=40/360&&hsl.h<=55/360&&c.b<c.g&&c.g<c.r+1e-9,'a yellow tint');
});

test('W8 S3: b2\'s guidance strip laid along every track edge, set back about 2.1-2.4 m or nearer where the platform narrows, straight, breaking at each pedestal (R-wv1-b2)',()=>{
 const G=WAVERLEY_W8_GUIDE,s=waverleyStructureBatches(plan,{detail:true}),g=s.guide;
 assert.ok(G.band[0]>=2&&G.band[1]<=2.5&&G.min>=1.1,'set back, never onto the warning strip');
 // Continuous (w8 hall p1 score: dropped where platforms narrowed): its length is at least the track edges' less the pedestal breaks.
 const trackEdges=plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='track'&&e.length>1e-6)),edgeLen=trackEdges.reduce((t,e)=>t+e.length,0);
 // Each quad's along-length: the longest side between two corners of one u (one edge of the band).
 let len=0;for(let v=0;v+3<g.count;v+=4){let m=0;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(Math.abs(g.uvs[2*(v+i)]!-g.uvs[2*(v+j)]!)<1e-9)m=Math.max(m,Math.hypot(g.positions[(v+i)*3]!-g.positions[(v+j)*3]!,g.positions[(v+i)*3+2]!-g.positions[(v+j)*3+2]!));len+=m;}
 assert.ok(len>=.85*edgeLen,`guidance ${len.toFixed(0)} m against ${edgeLen.toFixed(0)} m of track edge`);
 const segDist=(p:number[],a:readonly number[],b:readonly number[])=>{const dx=b[0]!-a[0]!,dz=b[1]!-a[1]!,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]!-a[0]!)*dx+(p[1]!-a[1]!)*dz)/l)):0;return Math.hypot(p[0]!-a[0]!-t*dx,p[1]!-a[1]!-t*dz);};
 // Off the warning strips, except where it runs on a narrow platform's middle line (both edges about as near) or tapers to nothing at a
 // platform's tip (a corner where the band has no width, within 3 m of an end or open edge, or of a corner sharper than 30 degrees).
 const ends=plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='end'||e.kind==='open'));
 const tips=plan.frames.flatMap(f=>f.pts.filter((q,i)=>{const a=f.pts[(i+f.pts.length-1)%f.pts.length]!,b=f.pts[(i+1)%f.pts.length]!,u=[a[0]-q[0],a[1]-q[1]],w=[b[0]-q[0],b[1]-q[1]];
  return Math.acos(Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1])/(Math.hypot(u[0],u[1])*Math.hypot(w[0],w[1])||1))))<Math.PI/6;}));
 for(let v=0;v<g.count;v++){if((g.uvs[2*v]??0)===0)continue;const p=[g.positions[v*3]!,g.positions[v*3+2]!];if([0,1,2,3].map(i=>v-v%4+i).some(q=>g.uvs[2*q]!!==g.uvs[2*v]!&&Math.hypot(p[0]!-g.positions[q*3]!,p[1]!-g.positions[q*3+2]!)<1e-3))continue;const ds=trackEdges.map(e=>segDist(p,e.a,e.b)).sort((x,y)=>x-y);
  assert.ok(ds[0]!>=G.min-.35||ds[1]!-ds[0]!<=.4||ends.some(e=>segDist(p,e.a,e.b)<3)||tips.some(q=>Math.hypot(p[0]!-q[0],p[1]!-q[1])<3),`a guidance vertex ${ds[0]!.toFixed(2)} m from the nearest edge, off the middle line and away from a tip`);}
 // Never under a column's pedestal (w8 hall p1 capture): points sampled over every guidance triangle keep clear of each pedestal.
 const cols=plan.columns.filter(c=>!c.ghost);let near=0;
 for(let i=0;i<g.indices.length;i+=3){const v=g.indices.slice(i,i+3);if(v.every(k=>(g.uvs[2*k]??0)===0))continue;const P=v.map(k=>[g.positions[k*3]!,g.positions[k*3+2]!]);
  for(let a=0;a<=20;a++)for(let b=0;a+b<=20;b++){const x=(P[0]![0]!*(20-a-b)+P[1]![0]!*a+P[2]![0]!*b)/20,z=(P[0]![1]!*(20-a-b)+P[1]![1]!*a+P[2]![1]!*b)/20;
   for(const col of cols)if(Math.hypot(col.x-x,col.z-z)<WAVERLEY_STRUCTURE.pedestalRadius+.05)near++;}}
 assert.equal(near,0,'no guidance stripe under a pedestal');
 // Clear of every bench (w8 hall p2 score: a seat's end over its rib in wv-footbridge-p11): no strip triangle under a bench's footprint,
 // the seat and its back (local u along the bench, v across; waverley-station-structure.ts draws it so), as the station builds them.
 const fit=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const benches=waverleyBenchesClearOfGuide({...plan,benches:[...plan.benches,...fit.benches]}),gb=waverleyStructureBatches({...plan,benches:[...plan.benches,...fit.benches]},{detail:true}).guide,S=WAVERLEY_STRUCTURE;
 const inTri=(p:number[],a:number[],b:number[],c:number[])=>{const d=(u:number[],v:number[],w:number[])=>(v[0]!-u[0]!)*(w[1]!-u[1]!)-(v[1]!-u[1]!)*(w[0]!-u[0]!),x=d(a,b,p),y=d(b,c,p),z=d(c,a,p);return (x>=0&&y>=0&&z>=0)||(x<=0&&y<=0&&z<=0);};
 const tris:number[][][]=[];for(let i=0;i<gb.indices.length;i+=3){const v=gb.indices.slice(i,i+3);if(v.every(k=>(gb.uvs[2*k]??0)===0))continue;tris.push(v.map(k=>[gb.positions[k*3]!,gb.positions[k*3+2]!]));}
 let under=0;for(const bn of benches){const ax=Math.cos(bn.rotY),az=-Math.sin(bn.rotY),ux=-az,uz=ax;
  for(let i=0;i<=8;i++)for(let j=0;j<=4;j++){const u=(i/8-.5)*S.benchLength,v=-S.benchDepth/2-.08+j/4*(S.benchDepth+.08),p=[bn.x+ux*u+ax*v,bn.z+uz*u+az*v];
   if(tris.some(t=>Math.abs(t[0]![0]!-p[0]!)<300&&inTri(p,t[0]!,t[1]!,t[2]!)))under++;}}
 assert.equal(under,0,'no guidance strip under a bench');
 // Straight (w8 hall p2 score: it dog-legged at each pedestal): on a wide platform every corner of it lies at `band` from the edge
 // (but where it tapers out within 3 m of a platform's end).
 // Re-pinned wave 11 (deliberately; station baseline 50760dd3, S3 item 2: the strip ran into the pedestal bases where R-wv1-b2's passes
 // them on the track side): a run of edges with a pedestal on the band's line sets its whole strip nearer the edge, never nearer than
 // `passMin`, so a corner lies between `passMin` and the band's back (same 0.05 m tolerance); each quad's long sides stay parallel to the edge
 // (waverley-w11-platforms.test.ts checks it passes the pedestals).
 for(let v=0;v<g.count;v++){if((g.uvs[2*v]??0)===0)continue;const p=[g.positions[v*3]!,g.positions[v*3+2]!],ds=trackEdges.map(e=>segDist(p,e.a,e.b)).sort((x,y)=>x-y);
  if(ds[1]!>=6&&!ends.some(e=>segDist(p,e.a,e.b)<3))assert.ok(ds[0]!>=G.passMin-.05&&ds[0]!<=G.band[1]+.05,`a guidance corner ${ds[0]!.toFixed(2)} m from the edge on a wide platform, off its line`);}
 // and its width is the band's there: straight, not tapering toward a pedestal
 for(let v=0;v+3<g.count;v+=4){if((g.uvs[2*v]??0)===0)continue;const q=[0,1,2,3].map(i=>[g.positions[(v+i)*3]!,g.positions[(v+i)*3+2]!]),ds=q.map(p=>trackEdges.map(e=>segDist(p,e.a,e.b)).sort((x,y)=>x-y));
  if(ds.every(d=>d[1]!>=6)&&!q.some(p=>ends.some(e=>segDist(p,e.a,e.b)<3)))assert.ok(Math.abs(Math.max(...ds.map(d=>d[0]!))-Math.min(...ds.map(d=>d[0]!))-(G.band[1]-G.band[0]))<.05,`a wide-platform quad ${ds.map(d=>d[0]!.toFixed(2))} not the band's width`);}
 // No white fringe (w8 hall p5 capture): the texel the filter blends in beside the band's first texel is that texel's colour.
 const tex=guideTexture(),d=tex.image.data as Uint8Array,W=tex.image.width,u0=Math.min(...Array.from({length:g.count},(_,v)=>g.uvs[2*v]!).filter(u=>u>0)),k=Math.floor(u0*W+1e-6);
 assert.deepEqual([...d.slice((k-1)*4,k*4)],[...d.slice(k*4,(k+1)*4)],'the texel beside the band\'s edge matches it');tex.dispose();
});

test('W8 S5: the frieze\'s faces map the panel half of the room\'s map, every other face its white half',()=>{
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),[gilt,ground]=[WAVERLEY_HALL_PAINT.gilt,WAVERLEY_HALL_PAINT.drumFrieze].map(rgb);
 assert.ok(interior.textured,'the room carries UVs');
 let onPanel=0;
 for(let v=0;v<interior.count;v++){const u=interior.uvs[2*v]!,w=interior.uvs[2*v+1]!,c=interior.colors.slice(v*3,v*3+3);
  if(u===BOOKING_HALL_FRIEZE_WHITE_UV[0]&&w===BOOKING_HALL_FRIEZE_WHITE_UV[1])continue;
  onPanel++;assert.ok(u>=0&&u<=1&&w>=.5&&w<=1,`frieze uv (${u.toFixed(3)}, ${w.toFixed(3)}) on the panel half`);
  assert.ok(interior.positions[v*3+1]!>H.height,'only the drum carries the panel map');}
 // The ground (one quad a ring segment) and every figure part with its darker copy.
 const parts=bookingHallFriezeParts(),relief=parts.filter(p=>p.layer==='relief');
 assert.ok(onPanel>=H.drumPanels*(relief.length*2+(parts.length-relief.length))*3,`${onPanel} mapped vertices`);
 let g=0,f=0;for(let v=0;v<interior.count;v++){if(interior.uvs[2*v+1]!<.5)continue;const c=interior.colors.slice(v*3,v*3+3);if(same(c,gilt))g++;if(same(c,ground))f++;}
 assert.ok(g>0&&f>=H.ringSegments*4,'the gilt and the ground both on the map');
 assert.ok(new Set(parts.map(p=>p.kind)).size>=8,'putti (legs, arms, body, head), plinth, ribbon, swag and fruit');
});

test('W8 S5: the far laylight row reaches nearer the far wall, and every laylight is shallow, so the far row shows under the near beam (R-wv1-c)',()=>{
 const H=WAVERLEY_HALL,F=bookingHallFrame(),{glass}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT);
 assert.ok(H.farBand<H.cofferBand&&H.laylightRecess<=.15,'a narrower far band; a shallow recess (0.35 m before wave 8)');
 // The laylights' glass (atlas cell 2, at the recess): those beyond the dome (t > gt[2]) reach to lv - beam/2 - farBand.
 let reach=0,far=0;
 for(let v=0;v<glass.count;v++){const u=glass.uvs[2*v]!,y=glass.positions[v*3+1]!;if(u<.25||u>.5||Math.abs(y-(H.height+H.laylightRecess))>1e-6)continue;
  const x=glass.positions[v*3]!-F.origin[0],z=glass.positions[v*3+2]!-F.origin[1],t=x*F.n[0]+z*F.n[1];if(t>F.gt[2]!){far++;reach=Math.max(reach,t);}}
 assert.ok(far>=12,`${far} far-row glass vertices`);
 assert.ok(Math.abs(reach-(F.lv-H.beamWidth/2-H.farBand))<1e-6,`far glass reaches ${reach.toFixed(2)} m`);
});

test('W8 S5: a dark sunk groove inside every wall panel\'s moulding and a sunk field in the drum pilasters\' panels (R-wv1-c, c2)',()=>{
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),[groove,field]=[WAVERLEY_HALL_PAINT.flute,WAVERLEY_HALL_PAINT.wallPanel].map(rgb);
 let low=0,drum=0;
 for(let i=0;i<interior.indices.length;i+=3){const v=interior.indices[i]!,y=interior.positions[v*3+1]!,c=interior.colors.slice(v*3,v*3+3);
  if(y<H.height-H.entablature&&same(c,groove))low++;if(y>H.height&&same(c,field))drum++;}
 // Wall panels: at least 4 walls x 3 bays x 3 panels, two triangles each, besides the pilasters' flutes (4 a pilaster, 16 pilasters).
 assert.ok(low>=4*3*3*2+16*4*2,`${low} groove and flute triangles`);
 assert.ok(drum>=H.drumPanels*2*2,`${drum} sunk drum-pilaster panel triangles`);
 assert.ok(H.panelGroove>0&&H.panelGroove<H.panelMould,'a groove narrower than the moulding');
});
