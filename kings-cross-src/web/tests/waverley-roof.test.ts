import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ridgeRoofBatches,roofHeight,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_PURLINS,WAVERLEY_ROOF_RAILS} from '../src/waverley-roof.ts';
import type {Pt} from '../../core/geo.ts';
const outer:Pt[]=[[0,0],[36,0],[36,24],[0,24]],hole:Pt[]=[[13,6],[23,6],[23,18],[13,18]];
test('Waverley glazed roof is a symmetric transverse ridge-and-furrow profile below the reported height limit',()=>{
 const {glass,ribs}=ridgeRoofBatches(outer,[hole]);const ys=glass.positions.filter((_,i)=>i%3===1);
 assert.ok(Math.abs(Math.min(...ys)-8)<1e-6);assert.ok(Math.abs(Math.max(...ys)-10.4)<1e-6,'ASSUMED rise is geometric, not a flat texture');
 assert.ok(WAVERLEY_ROOF_PROFILE.gutter+WAVERLEY_ROOF_PROFILE.rise<12.8,'12.8 m is the reported limit, not the actual ridge height');
 assert.ok(ribs.triangles>0&&ribs.triangles<2000);
 for(let i=0;i<glass.positions.length;i+=3){const [x,y]=glass.positions.slice(i,i+3),phase=(x%12+12)%12;assert.ok(Math.abs(y-(8+2.4*(1-Math.abs(phase-6)/6)))<1e-5,'ridge is N–S; symmetric profile repeats along east–west');}
});
test('Waverley profiled glazing preserves the polygon area and hole, with no face bridging a gutter or ridge',()=>{
 for(const reverse of [false,true]){
  const {glass}=ridgeRoofBatches(reverse?[...outer].reverse():outer,[reverse?[...hole].reverse():hole]);let projectedArea=0;
  for(let i=0;i<glass.indices.length;i+=3){const vs=glass.indices.slice(i,i+3).map(n=>glass.positions.slice(n*3,n*3+3));const [a,b,c]=vs;projectedArea+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2;assert.ok(Math.max(...vs.map(v=>v[0]))-Math.min(...vs.map(v=>v[0]))<=6+1e-6,'each face stays inside one roof pitch');}
  assert.ok(Math.abs(projectedArea-(36*24-10*12))<1e-5,'clipping retains exactly the OSM footprint minus its hole');
  const mesh=new THREE.Mesh(glass.build(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));mesh.updateMatrixWorld();
  assert.equal(new THREE.Raycaster(new THREE.Vector3(18,100,12),new THREE.Vector3(0,-1,0)).intersectObject(mesh).length,0);
  assert.ok(new THREE.Raycaster(new THREE.Vector3(6,100,12),new THREE.Vector3(0,-1,0)).intersectObject(mesh).length>0);
  mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();
 }
});
test('Waverley roof S1/S2: purlins between the fold rafters under the glass, furrow handrails and ribbed gables on top',()=>{
 const {ribs,rails}=ridgeRoofBatches(outer,[hole]),U=WAVERLEY_ROOF_PURLINS,R=WAVERLEY_ROOF_RAILS,P=WAVERLEY_ROOF_PROFILE;
 // Every purlin corner is under the glazing (the fold rafters, centred on the fold, are hidden under the strips there).
 const xs=new Set<number>(),fold=(x:number)=>{const t=((x-P.phase)%(P.pitch/2)+P.pitch/2)%(P.pitch/2);return Math.min(t,P.pitch/2-t)<.1;};
 for(let i=0;i<ribs.positions.length;i+=3){const [x,y]=ribs.positions.slice(i,i+2);if(!fold(x))assert.ok(y<=roofHeight(x)-U.gap/2,`purlin corner ${y.toFixed(3)} at the glass at x ${x}`);xs.add(Math.round(x*100)/100);}
 const step=P.pitch/2/U.perSlope,between=[...xs].filter(x=>{const t=((x-P.phase)%(P.pitch/2)+P.pitch/2)%(P.pitch/2);return t>.5&&t<P.pitch/2-.5;});
 assert.ok(between.length>=2*(U.perSlope-1),`purlins between the folds: ${between.length} faces' x`);
 // Re-pinned wave 13 roof B (deliberately; station baseline 30f13284, both scorers, S2: the deck is sparser than R-wv1-b3's layered
 // purlins; WAVERLEY_ROOF_PURLINS perSlope 4 -> 6): was a purlin every 1.5 m; now every metre, same exactness.
 assert.ok(Math.abs(step-1)<1e-9,'a purlin every metre up each 6 m slope');
 // Rails: everything over the glazing; rail tops at the handrail height; all of it inside the outline, none over the hole.
 let top=0,over=0;
 for(let i=0;i<rails.positions.length;i+=3){const [x,y,z]=rails.positions.slice(i,i+3);if(x>0&&x<36&&z>0&&z<24)top=Math.max(top,y);if(y>roofHeight(x)+.5&&x>13+.01&&x<23-.01&&z>6+.01&&z<18-.01)over++;}
 assert.ok(Math.abs(top-(P.gutter+R.height))<1e-6,`handrail top ${top}`);assert.equal(over,0,'no rail over the hole');
 // Gable ribs stand just outside the outline, ribOut proud of it.
 const out=[];for(let i=0;i<rails.positions.length;i+=3){const [x,,z]=rails.positions.slice(i,i+3);if(x<0||z<0||x>36||z>24)out.push(Math.max(-x,-z,x-36,z-24));}
 assert.ok(out.length>100&&Math.max(...out)<=R.ribOut+1e-6,`${out.length} rib corners outside the outline, at most ${Math.max(...out)} m`);
 assert.ok(rails.triangles<6000,`${rails.triangles} rail triangles on a 36 x 24 m fixture`);
});
test('Waverley roof S1/S2 round 2: purlins and rails stop clear of a slanting edge, not only of a square one (wv-waverley-bridge-east)',()=>{
 // A footprint whose west edge leans 15 degrees off north-south, as the roof's west extension and the bridges' flanks do.
 const lean:Pt[]=[[0,0],[48,0],[48,30],[8,30]],{ribs,rails}=ridgeRoofBatches(lean,[]),U=WAVERLEY_ROOF_PURLINS,P=WAVERLEY_ROOF_PROFILE;
 const segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 const clearance=(p:Pt)=>Math.min(...lean.map((a,i)=>segDist(p,a,lean[(i+1)%lean.length])));
 const inside=(p:Pt)=>p[1]>0&&p[1]<30&&p[0]<48&&p[0]>8*p[1]/30;
 let n=0;
 for(const [b,isPurlin]of [[ribs,true],[rails,false]] as const)for(let i=0;i<b.positions.length;i+=3){
  const x=b.positions[i],z=b.positions[i+2],t=((x-P.phase)%(P.pitch/2)+P.pitch/2)%(P.pitch/2);
  if(isPurlin&&Math.min(t,P.pitch/2-t)<.1)continue;if(!isPurlin&&!inside([x,z]))continue; // fold rafters and the gable ribs outside the outline
  n++;assert.ok(clearance([x,z])>=U.edge-.06,`${isPurlin?'purlin':'rail'} corner (${x.toFixed(2)}, ${z.toFixed(2)}) only ${clearance([x,z]).toFixed(2)} m from an edge`);
 }
 assert.ok(n>300,`${n} corners checked`); // round 4: members are fewer faces (plates; purlins without top and ends)
});
test('Waverley roof wave 3: silver sky sheen from above that fades at night, bright ridges over dark gutter walkways, night light in pools',async()=>{
 const roof=await import('../src/waverley-roof.ts'),night=await import('../src/waverley-night.ts');
 // Strips: every gutter band darker than every ridge band (R-wv1-a), by vertex colour, not extra geometry.
 const {solid}=roof.ridgeRoofBatches(outer,[hole]);assert.ok(solid.colored&&solid.colors.length===solid.positions.length,'the strips carry a tone per vertex');
 // Re-pinned in wave 4 (same exactness): the walkway is now grated strips and each band carries a flashing strip next to the glass
 // (WAVERLEY_ROOF_GUTTER), so a face is checked against the strip its centre lies in, by its distance from the nearest furrow, not
 // against one gutter tone; every walkway tone stays under a third of the ridge capping's.
 let gutter=0,ridge=0;const walkTones=roof.WAVERLEY_ROOF_GUTTER.strips.filter(([,to])=>to<=roof.WAVERLEY_ROOF_GUTTER.walkway+1e-9).map(([,,c])=>c[0]);
 for(let i=0;i<solid.indices.length;i+=3){const f=[0,1,2].map(j=>solid.indices[i+j]!*3),x=f.reduce((s,n)=>s+solid.positions[n]!,0)/3,t=((x%12)+12)%12,d=Math.min(t,12-t),c=solid.colors[f[0]!]!;
  assert.ok(f.every(n=>solid.colors[n]===c),'one tone a face');
  if(d<=roof.WAVERLEY_ROOF_GUTTER.walkway){gutter++;assert.ok(walkTones.some(w=>Math.abs(c-w)<1e-9),`walkway tone ${c}`);}
  else if(6-d<=.35){ridge++;assert.ok(Math.abs(c-roof.WAVERLEY_ROOF_TONES.ridge[0])<1e-9);}}
 assert.ok(gutter>0&&ridge>0&&walkTones.every(w=>roof.WAVERLEY_ROOF_TONES.ridge[0]>3*w));
 // Sheen: added to the cassettes' program from the hemisphere's sky after the lights, scaled by WAVERLEY_SHEEN_DAY.
 const m=new THREE.MeshLambertMaterial();roof.addRoofSheen(m);
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(s,{} as THREE.WebGLRenderer);
 assert.match(s.fragmentShader,/#include <lights_fragment_end>\n\/\/ waverley-roof-sheen-begin[\s\S]*hemisphereLights\[0\]\.skyColor[\s\S]*WAVERLEY_SHEEN_DAY/);
 // At night the top's sheen is switched off by the lamps' level, and the underside closes up.
 const scene=new THREE.Scene();for(const name of ['waverley-mapped-roofs','waverley-roof-underside']){const mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());mesh.name=name;scene.add(mesh);}
 const glow=night.createWaverleyGlow(scene);
 const shaderOf=(name:string)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;((scene.getObjectByName(name) as THREE.Mesh).material as THREE.Material).onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
 assert.match(shaderOf('waverley-mapped-roofs'),/#define WAVERLEY_SHEEN_DAY \(1\.0-uStationLampLevel\)/);
 assert.match(shaderOf('waverley-roof-underside'),/diffuseColor\.a = mix\(diffuseColor\.a,0\.97,uStationLampLevel\);/);
 glow.dispose();
 // Pools: with lamps 12 m apart the interior light falls to nothing half way between them, so the glazing from above is lit in pools.
 assert.ok(night.WAVERLEY_ROOF_POOL_REACH<=6,`pool reach ${night.WAVERLEY_ROOF_POOL_REACH} m`);
});
test('Waverley roof wave 4 (S1): grated recessed walkways, flashing at the foot and head of every glazed field, solid slopes, sun glare, soft night pane glow',async()=>{
 const roof=await import('../src/waverley-roof.ts'),night=await import('../src/waverley-night.ts'),{Glsl,Sampler}=await import('./glsl.ts');
 const G=roof.WAVERLEY_ROOF_GUTTER,T=roof.WAVERLEY_ROOF_TONES,P=WAVERLEY_ROOF_PROFILE;
 // A fixture from x 36 to 60 holds the furrow at 48, whose east-facing slope [42, 48] is solid (WAVERLEY_ROOF_SOLID_SLOPES).
 const box:Pt[]=[[36,0],[60,0],[60,24],[36,24]],{solid,rails}=ridgeRoofBatches(box,[]);
 const faces:{x:number;c:number;area:number}[]=[];
 for(let i=0;i<solid.indices.length;i+=3){const v=[0,1,2].map(j=>solid.positions.slice(solid.indices[i+j]!*3,solid.indices[i+j]!*3+3));
  faces.push({x:(v[0]![0]!+v[1]![0]!+v[2]![0]!)/3,c:solid.colors[solid.indices[i]!*3]!,area:Math.abs((v[1]![0]!-v[0]![0]!)*(v[2]![2]!-v[0]![2]!)-(v[1]![2]!-v[0]![2]!)*(v[2]![0]!-v[0]![0]!))/2});}
 // The walkway beside the furrow at 60 (its west half, [59.1, 60]): a dark channel, then slats alternately lit and shaded, mean 0.07-0.12.
 const walk=faces.filter(f=>f.x>60-G.walkway&&f.x<60),tones=[...new Set(walk.sort((a,b)=>b.x-a.x).map(f=>f.c))];
 const mean=walk.reduce((s,f)=>s+f.c*f.area,0)/walk.reduce((s,f)=>s+f.area,0);
 assert.ok(mean>=.07&&mean<=.12,`walkway mean tone ${mean}`);
 let flips=0;const seq=walk.map(f=>f.c).filter((c,i,a)=>i===0||c!==a[i-1]);for(let i=2;i<seq.length;i++)if((seq[i]!-seq[i-1]!)*(seq[i-1]!-seq[i-2]!)<0)flips++;
 assert.ok(flips>=4&&tones.length>=3,`grating: ${flips} light/dark alternations over ${tones.length} tones`);
 // Flashing on both ends of each glazed field (the slope [48, 54] rises from the furrow at 48 to the ridge at 54).
 const tonesIn=(a:number,b:number)=>faces.filter(f=>f.x>a&&f.x<b).map(f=>f.c);
 for(const [a,b]of [[48+G.walkway,48+1.25],[54-.6,54-.35]])assert.ok(tonesIn(a,b).length>0&&tonesIn(a,b).every(c=>c===T.flashing[0]),`flashing in x ${a}-${b}`);
 assert.equal(tonesIn(48+1.25,54-.6).length,0,'the glazed field between the flashings is open glass');
 // The solid slope [42, 48] is sheeted from its gutter flashing up to its ridge flashing: no glass shows on it.
 const covered=faces.filter(f=>f.x>42&&f.x<48).reduce((s,f)=>s+f.area,0);
 assert.ok(Math.abs(covered-6*24)<1e-6,`solid slope covers ${covered} of ${6*24} m2`);assert.ok(tonesIn(42+.6,48-1.25).length>0&&tonesIn(42+.6,48-1.25).every(c=>c===T.solid[0]));
 // The handrails stand at the walkway's edges, not the flashing's.
 const railXs=new Set<number>();for(let i=0;i<rails.positions.length;i+=3){const x=rails.positions[i]!,z=rails.positions[i+2]!;if(z>0&&z<24&&x>36&&x<60)railXs.add(Math.round(x*100)/100);}
 assert.ok([48-(G.walkway-roof.WAVERLEY_ROOF_RAILS.inset),48+(G.walkway-roof.WAVERLEY_ROOF_RAILS.inset)].every(x=>railXs.has(Math.round(x*100)/100)),`rails at ${[...railXs].slice(0,8)}`);
 // Pass 2: the solid slope carries standing seams every 0.6 m, each a lit strip beside a shaded one, standing on the sheet.
 const M=roof.WAVERLEY_ROOF_SEAMS,litZ=new Set<number>(),shadedZ=new Set<number>(),r3=(z:number)=>Math.round(z*1000)/1000;
 for(let i=0;i<rails.positions.length;i+=3){const x=rails.positions[i]!,y=rails.positions[i+1]!,z=rails.positions[i+2]!;
  if(x>42&&x<48&&Math.abs(y-roofHeight(x)-roof.WAVERLEY_ROOF_STRIP_LIFT-M.lift)<1e-6)(rails.colors[i]===M.light?litZ:shadedZ).add(r3(z));}
 // Each seam: a lit strip [z, z + w] and a shaded one [z + w, z + 2w]; seams 0.6 m apart.
 const starts=[...litZ].filter(z=>litZ.has(r3(z+M.width))&&shadedZ.has(r3(z+M.width))&&shadedZ.has(r3(z+2*M.width))).sort((a,b)=>a-b);
 assert.ok(starts.length>=30,`${starts.length} seams on a 24 m slope`);
 assert.ok(starts.slice(1).every((z,i)=>Math.abs(z-starts[i]!-M.pitch)<1e-3),'seams at the cassette pitch');
 assert.ok(M.light>3*M.dark&&Math.abs(M.pitch-.6)<1e-9);
 // Glare (pass 2): one smooth Blinn lobe on the sun (first directional light), no per-cassette tone, scaled by WAVERLEY_SHEEN_DAY so night switches it off.
 const m=new THREE.MeshLambertMaterial();roof.addRoofSheen(m);
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(s,{} as THREE.WebGLRenderer);
 assert.match(s.fragmentShader,/waverley-roof-sheen-begin[\s\S]*directionalLights\[0\]\.direction[\s\S]*directionalLights\[0\]\.color[^\n]*WAVERLEY_SHEEN_DAY[\s\S]*waverley-roof-sheen-end/);
 const sheenBlock=s.fragmentShader.split('waverley-roof-sheen-begin')[1]!.split('waverley-roof-sheen-end')[0]!;
 assert.ok(!/vMapUv|fract\(sin/.test(sheenBlock),'no per-cassette tone in the glare');
 assert.ok(roof.WAVERLEY_ROOF_GLARE.power>=100,'a narrow lobe: one spot, not a wash');
 // Night: the five North Bridge pane glows were soft bells inside their cassettes. Re-pinned wave 12 roof p2 (deliberately; w12 roof p1 score, HOLD: these five pane cores were the yellow diagonal streaks at x 1040-1140, y 470-525 in wv-roof-from-north-bridge night, and the full-strength glow round them the white lobe at x 900-1000; the owner's scorer asks for an even band, waverley-night.ts WAVERLEY_ROOF_NIGHT_GAIN): no warm core at all, no rim.
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[92,7,10];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  top.material.onBeforeCompile(t,{} as THREE.WebGLRenderer);
  const src=t.fragmentShader.split('// waverley-roof-transmission-begin')[1]!.split('// waverley-roof-transmission-end')[0]!.replace(/^\s*#.*$/gm,'');
  const code=new Glsl('').snippet(src),u=t.uniforms as Record<string,THREE.IUniform>,rect=(u.uWaverleyRoofRect!.value as THREE.Vector4).toArray();
  // Pane [37, 7] of the 2.4 x 0.6 m tile: x 88.8-91.2, z 4.2-4.8; the warm core's red-blue step against the cool glass, by v across it.
  const warm=(v:number)=>{const vars:Record<string,unknown>={vStationLampWorld:[90,P.gutter+1.2,4.2+.6*v],vStationLampNormal:[.37,.93,0],cameraPosition:[115,25,30],
   diffuseColor:[.062,.062,.062,1],sampledDiffuseColor:[.2,.2,.2,1],uStationLampLevel:1,uStationLampSnow:0,uStationLampFog:0,uWaverleyRoofWet:0,uWaverleyRoofRect:rect,
   uWaverleyRoofLight:new Sampler(null),totalEmissiveRadiance:[0,0,0]};
   code({vars:vars as never,fns:{texture2D:()=>[.5,0,0,1]}});const e=vars.totalEmissiveRadiance as number[];return e[0]!-e[2]!;};
  const centre=warm(.5),edge=warm(.03),outside=warm(-.03),quarter=warm(.25);
  assert.ok(Math.abs(centre-outside)<1e-6,`no warm core: ${centre} against ${outside} beyond the bar`);
  assert.ok(Math.abs(edge-outside)<1e-6&&Math.abs(quarter-outside)<1e-6,`no rim: ${edge} at the bar, ${quarter} a quarter in, against ${outside}`);
 }finally{glow.dispose();}
});
test('Waverley roof wave 5 (S1): railed gantries climb over the ridges and plant boxes stand in the furrows, all clear of every edge and hole',async()=>{
 const roof=await import('../src/waverley-roof.ts'),G=roof.WAVERLEY_ROOF_GANTRIES,Pl=roof.WAVERLEY_ROOF_PLANT,P=WAVERLEY_ROOF_PROFILE,edge=WAVERLEY_ROOF_PURLINS.edge;
 // A fixture holding every gantry line and box, with a hole across the first gantry's line.
 const big:Pt[]=[[-80,-80],[320,-80],[320,80],[-80,80]],gap:Pt[]=[[20,0],[32,0],[32,12],[20,12]],b=roof.roofFurnitureBatch(big,[gap]);
 const vs:number[][]=[];for(let i=0;i<b.positions.length;i+=3)vs.push([b.positions[i]!,b.positions[i+1]!,b.positions[i+2]!,b.colors[i]!]);
 assert.ok(b.triangles>0&&b.triangles<4000,`${b.triangles} furniture triangles`);
 // Decks: lift over the glazing, following its profile, so each climbs over the ridges it crosses.
 const deck=vs.filter(v=>Math.abs(v[3]!-G.deck[0])<1e-9);
 assert.ok(deck.length>0&&deck.every(([x,y])=>Math.abs(y!-roofHeight(x!)-G.lift)<1e-6),'every deck corner stands lift over the roof');
 for(const [z,x0,x1]of G.lines){
  const on=deck.filter(v=>Math.abs(Math.abs(v[2]!-z)-G.width/2)<1e-6),ridges=new Set(on.filter(([x])=>Math.abs(roofHeight(x!)-P.gutter-P.rise)<1e-6).map(([x])=>x));
  assert.ok(ridges.size>=Math.floor((x1-x0)/P.pitch)-3,`gantry at z ${z} crosses ${ridges.size} ridges`);
  assert.ok(on.every(([x])=>x!>=x0-1e-6&&x!<=x1+1e-6));
 }
 // Handrails: the highest corners are the rails, rail over the deck.
 const tops=vs.filter(v=>Math.abs(v[3]!-G.handrail[0])<1e-9&&v[1]!>roofHeight(v[0]!)+G.lift+G.rail/2+1e-6);
 // (a post is bar wide, so its top corners sit within bar/2 x the 0.4 slope of the deck's line)
 assert.ok(tops.length>0&&tops.every(([x,y])=>Math.abs(y!-roofHeight(x!)-G.lift-G.rail)<.011||Math.abs(y!-roofHeight(x!)-G.lift-G.rail+G.bar)<1e-6),'rails at rail and rail - bar over the deck');
 // Nothing in the hole or within the edge margin of it or the outline.
 assert.equal(vs.filter(([x,,z])=>x!>20-edge+1e-6&&x!<32+edge-1e-6&&z!>-edge+1e-6&&z!<12+edge-1e-6).length,0,'clear of the hole');
 assert.ok(vs.every(([x,,z])=>x!>=-80+edge&&x!<=320-edge&&Math.abs(z!)<=80-edge));
 // Plant boxes: one per place, centred on a furrow, standing on the gutter.
 const boxTops=new Set(vs.filter(v=>Math.abs(v[3]!-Pl.tone[0])<1e-9&&Math.abs(v[1]!-P.gutter-Pl.size[1])<1e-6).map(([x,,z])=>`${Math.round(x!)},${Math.round(z!)}`));
 assert.equal(boxTops.size,4*Pl.boxes.length,'four top corners a box');
 assert.ok(Pl.boxes.every(([x])=>Math.abs(roofHeight(x)-P.gutter)<1e-9),'every box sits at a furrow');
 // On the real roof the first gantry crosses the west roof (wv-roof-from-north-bridge) over at least eight ridges.
 const {readFileSync}=await import('node:fs'),{unpackWaverleyScene}=await import('../../core/waverley-data.ts'),st=await import('../src/waverley-station.ts');
 const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8'))),r=data.roofs.find(r=>r.id===st.WAVERLEY_STATION_ROOF_ID)!;
 const real=roof.roofFurnitureBatch(st.waverleyStationRoof(r)!.outer,r.holes,st.WAVERLEY_ROOF_CUTOUTS),ridgeXs=new Set<number>();
 for(let i=0;i<real.positions.length;i+=3){const x=real.positions[i]!,z=real.positions[i+2]!;if(Math.abs(z-G.lines[0][0])<G.width&&Math.abs(roofHeight(x)-P.gutter-P.rise)<1e-6&&x<90)ridgeXs.add(x);}
 assert.ok(ridgeXs.size>=8,`${ridgeXs.size} ridges crossed by the first gantry on the real roof`);
});
test('Waverley roof wave 5 (S1 night): the glazing glows between the pools, and the North Bridge panes are a warm hint, not amber dashes',async()=>{
 const night=await import('../src/waverley-night.ts'),{Glsl,Sampler}=await import('./glsl.ts'),P=WAVERLEY_ROOF_PROFILE;
 // Two lamps 12 m apart on a row, as the pendants are.
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[80,7,10,92,7,10];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  top.material.onBeforeCompile(t,{} as THREE.WebGLRenderer);
  const u=t.uniforms as Record<string,THREE.IUniform>,map=u.uWaverleyRoofLight!.value as THREE.DataTexture,rect=(u.uWaverleyRoofRect!.value as THREE.Vector4);
  const {data,width}=map.image as {data:Uint8Array;width:number},at=(x:number,z:number)=>data[Math.floor((z-rect.y))*width+Math.floor(x-rect.x)]!/255;
  // A pool's core is full; half way between the lamps, and 9 m off the row, the glass still glows (was nothing past 6 m); 17 m off, none.
  assert.ok(at(80,10)>.95&&at(86,10)>=.2&&at(86,10)<=night.WAVERLEY_ROOF_GLOW_FLOOR.level,`core ${at(80,10)}, between ${at(86,10)}`);
  assert.ok(at(80,19)>.1&&at(80,19)<.3,`off the row ${at(80,19)}`);assert.equal(at(80,26.5),0);
  // The pane glint's warm step (red - blue) at its core over the glass beside it: a third of wave 4's 0.18 or so.
  const src=t.fragmentShader.split('// waverley-roof-transmission-begin')[1]!.split('// waverley-roof-transmission-end')[0]!.replace(/^\s*#.*$/gm,'');
  const code=new Glsl('').snippet(src),warm=(v:number)=>{const vars:Record<string,unknown>={vStationLampWorld:[90,P.gutter+1.2,4.2+.6*v],vStationLampNormal:[.37,.93,0],cameraPosition:[115,25,30],
   diffuseColor:[.062,.062,.062,1],sampledDiffuseColor:[.2,.2,.2,1],uStationLampLevel:1,uStationLampSnow:0,uStationLampFog:0,uWaverleyRoofWet:0,uWaverleyRoofRect:rect.toArray(),
   uWaverleyRoofLight:new Sampler(null),totalEmissiveRadiance:[0,0,0]};
   code({vars:vars as never,fns:{texture2D:()=>[.5,0,0,1]}});const e=vars.totalEmissiveRadiance as number[];return e[0]!-e[2]!;};
  // Re-pinned wave 12 roof p2 (deliberately; w12 roof p1 score, HOLD: these five pane cores were the yellow diagonal streaks at x 1040-1140, y 470-525 in wv-roof-from-north-bridge night, and the full-strength glow round them the white lobe at x 900-1000; the owner's scorer asks for an even band, waverley-night.ts WAVERLEY_ROOF_NIGHT_GAIN): was a step of .05-.1; the pane is the band's colour.
  const step=warm(.5)-warm(-.03);assert.ok(Math.abs(step)<1e-6,`warm step ${step}`);
 }finally{glow.dispose();}
});
test('Waverley roof wave 6 (S1): thin bright ridges over a dark flashing, a third sheeted slope with quiet seams, Perth keeps the old look',async()=>{
 const roof=await import('../src/waverley-roof.ts'),L=roof.WAVERLEY_STATION_ROOF_LOOK,T=roof.WAVERLEY_ROOF_TONES;
 // A fixture from x 36 to 72: ridges at 42, 54 and 66, furrows at 48 and 60 (both sheeted on their east-facing slope in the station look).
 const box:Pt[]=[[36,0],[72,0],[72,24],[36,24]];
 const faces=(b:ReturnType<typeof ridgeRoofBatches>['solid'])=>{const out:{x:number;c:number;area:number}[]=[];
  for(let i=0;i<b.indices.length;i+=3){const v=[0,1,2].map(j=>b.positions.slice(b.indices[i+j]!*3,b.indices[i+j]!*3+3));
   out.push({x:(v[0]![0]!+v[1]![0]!+v[2]![0]!)/3,c:b.colors[b.indices[i]!*3]!,area:Math.abs((v[1]![0]!-v[0]![0]!)*(v[2]![2]!-v[0]![2]!)-(v[1]![2]!-v[0]![2]!)*(v[2]![0]!-v[0]![0]!))/2});}
  return out;};
 const station=ridgeRoofBatches(box,[],undefined,undefined,[],L),f=faces(station.solid),near=(x:number)=>{const t=((x%12)+12)%12;return Math.abs(t-6);};
 // From the ridge line: the bright capping to 0.12 m, then a flashing at most a fifth of the walkway's mean tone x 2 (dark, ~60-80 sRGB by day).
 const cap=f.filter(q=>near(q.x)<.12),flash=f.filter(q=>near(q.x)>.12&&near(q.x)<.6);
 assert.ok(cap.length>0&&cap.every(q=>q.c===T.ridge[0]),'a thin bright capping on every ridge');
 // Re-pinned wave 25 roof (deliberately; station baselines 023634bf s1 and s2, S1 item 2: "the ridge vent strips are a uniform dark dotted
 // band; in wv1-a they are fine louvres, lighter than the glass"): was every slat at most 0.1 and the capping over 7x the darkest-but-one;
 // now the slats are waverley-roof.ts WAVERLEY_W25_RIDGE_LOUVRE's two pale tones (still at least two, so the strip reads as fine lines)
 // and the capping is still the brightest line beside them.
 assert.ok(flash.length>0&&flash.every(q=>roof.WAVERLEY_W25_RIDGE_LOUVRE.louvre.includes(q.c as never))&&new Set(flash.map(q=>q.c)).size>=2,`a louvred vent beside it: ${[...new Set(flash.map(q=>q.c))]}`);
 assert.ok(T.ridge[0]>Math.max(...flash.map(q=>q.c)),'the capping reads as a line against its vent');
 // Both furrows' east-facing slopes [42, 48] and [54, 60] are sheeted whole, between the gutter and ridge flashings.
 for(const [a,b]of [[42,48],[54,60]]){const cov=f.filter(q=>q.x>a&&q.x<b).reduce((s,q)=>s+q.area,0);assert.ok(Math.abs(cov-6*24)<1e-6,`slope [${a}, ${b}] sheeted: ${cov} m2`);}
 assert.ok(L.solidSlopes.includes(60)&&L.solidSlopes.includes(84)&&L.solidSlopes.includes(48));
 // Quiet seams: the lit and the shaded strip both within 0.15 of the sheet, so the sheet reads plain against the cassettes' bars.
 // Re-pinned in wave 7 (same 0.15 tolerance): the station's sheet is now its own paler tone (L.solidTone, WAVERLEY_STATION_SOLID), so the
 // seams are measured against that sheet, not the default look's WAVERLEY_ROOF_TONES.solid, which Perth keeps.
 const sheet=(L.solidTone??T.solid)[0];
 assert.ok(Math.abs(L.seams.light-sheet)<=.15&&Math.abs(L.seams.dark-sheet)<=.15&&L.seams.light>L.seams.dark,`seams ${L.seams.light}/${L.seams.dark} on ${sheet}`);
 const seamTones=new Set<number>();for(let i=0;i<station.rails.positions.length;i+=3){const x=station.rails.positions[i]!,z=station.rails.positions[i+2]!;if(x>54.5&&x<58.8&&z>.5&&z<23.5)seamTones.add(station.rails.colors[i]!);}
 assert.deepEqual([...seamTones].sort(),[L.seams.dark,L.seams.light].sort(),'the seams on [54, 60] carry the quiet tones');
 // The default look (Perth's roofs draw with it) is unchanged: the 0.35 m capping at the ridge tone, and the slope at 60 still glazed.
 const old=faces(ridgeRoofBatches(box,[]).solid);
 assert.ok(old.filter(q=>near(q.x)>.12&&near(q.x)<.35).every(q=>q.c===T.ridge[0])&&old.some(q=>near(q.x)>.12&&near(q.x)<.35));
 assert.equal(old.filter(q=>q.x>54.6&&q.x<58.75).length,0,'no sheet on [54, 60] in the default look');
});
test('Waverley roof wave 6 (S1): the transoms glint along their length, filtered at distance, off at night',async()=>{
 const roof=await import('../src/waverley-roof.ts'),{Glsl,DERIVATIVES,Mat}=await import('./glsl.ts'),T=roof.WAVERLEY_ROOF_TRANSOM_GLINT;
 const m=new THREE.MeshLambertMaterial();roof.addRoofSheen(m);
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(s,{} as THREE.WebGLRenderer);
 const block=s.fragmentShader.split('// waverley-roof-transom-begin')[1]!.split('// waverley-roof-transom-end')[0]!;
 assert.match(block,/#if NUM_DIR_LIGHTS > 0 && defined\(USE_MAP\)/,'only where the cassette map (and its uv) exists');
 const src=block.replace(/^\s*#.*$/gm,'').replace(/directionalLights\[0\]\.direction/g,'sunDir').replace(/directionalLights\[0\]\.color/g,'sunColor').replace(/reflectedLight\.indirectDiffuse/g,'indirectDiffuse');
 const code=new Glsl('').snippet(src),I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 // World = view (identity view matrix). The S1 capture's sun, an east-facing slope, and the eye to the east: south (left) and north (right).
 const sun=[.293,.816,.497],n=[.371,.928,0];
 const run=(x:number,eye:number[],day=1,width=.02)=>{DERIVATIVES.width=width;
  const vars:Record<string,unknown>={viewMatrix:new Mat(4,I),sunDir:sun,sunColor:[1,1,1],normal:n,vViewPosition:eye,vMapUv:[x/2.4,0],indirectDiffuse:[0,0,0],WAVERLEY_SHEEN_DAY:day};
  try{code({vars:vars as never});return (vars.indirectDiffuse as number[])[0]!;}finally{DERIVATIVES.width=.002;}};
 const south=[.991,.116,.076],north=[.707,.083,.702],u=1.2/T.spacing;
 // At S1's nearest rows (a pixel ~a twentieth of a bar spacing): on a transom it lights, on the pane between it does not.
 const mid=.05,on=run(12+.5*T.width,south,1,mid),off=run(12+.6,south,1,mid);
 // Re-pinned wave 12 roof (deliberately; S1 item 1, the white grid halved: the cap 0.18 -> 0.09): the line is over 0.55 of the cap, the
 // ratio the old floor 0.1 was of the old cap 0.18.
 assert.ok(on>.55*T.cap,`a bright line on the transom: ${on}`);assert.equal(off,0,'no glint on the glass between');
 // Pass 3: never more than `cap` x the sun, and much softer where the slope is close (a pixel a hundred-and-twentieth of a spacing).
 assert.ok(on<=T.cap+1e-9&&run(12+.5*T.width,south,1,.005)<.5*on,`near ${run(12+.5*T.width,south,1,.005)} against ${on}`);
 // The secondary transom at half the 2.4 m tile glints too (a line every spacing m).
 assert.ok(run(13.2+.5*T.width,south,1,mid)>.55*T.cap&&Math.abs(u-1)<1e-9); // re-pinned wave 12 roof, as above (was > 0.1)
 // Along the ridges the half vector turns toward the bar's axis on the north side: the lines fade there.
 assert.ok(run(12+.5*T.width,north,1,mid)<.25*on,`fades to the north: ${run(12+.5*T.width,north,1,mid)} against ${on}`);
 // Far (a pixel spans several spacings): the bars' share of the pixel, a faint even sheen, not full-strength speckle.
 const far=[12.1,12.7,13.3,14].map(x=>run(x,south,1,5));
 assert.ok(far.every(v=>Math.abs(v-far[0]!)<1e-6&&v<.1*on&&v>0),`far: ${far}`);
 // Night: off with the sky sheen.
 assert.equal(run(12+.5*T.width,south,0),0);
});
test('Waverley roof wave 7 (S1): paler close-seamed matte sheeted slopes and cross-barred dark gratings',async()=>{
 const roof=await import('../src/waverley-roof.ts'),{Glsl,DERIVATIVES}=await import('./glsl.ts'),L=roof.WAVERLEY_STATION_ROOF_LOOK,T=roof.WAVERLEY_ROOF_TONES;
 // Item 3: the station's sheeted slope [42, 48] is a paler sheet than the default look's, with seams every 0.3 m (half the cassettes' 0.6 m).
 const box:Pt[]=[[36,0],[60,0],[60,24],[36,24]],st=ridgeRoofBatches(box,[],undefined,undefined,[],L);
 const sheet=new Set<number>();for(let i=0;i<st.solid.indices.length;i+=3){const n=st.solid.indices[i]!*3,x=[0,1,2].reduce((a,j)=>a+st.solid.positions[st.solid.indices[i+j]!*3]!,0)/3;if(x>43&&x<46.5)sheet.add(st.solid.colors[n]!);}
 assert.deepEqual([...sheet],[L.solidTone![0]],'one sheet tone on the slope');
 // Re-pinned wave 8 (station baseline 8b85c035, S1 item 2: the pale 0.62 sheet rendered blank near-white, 209 sRGB, where R-wv1-a's solid
 // slopes are matte mid-grey): the sheet is now under the wave-4 default (was: at least 0.12 paler than it), and its seams stand at least
 // 0.15 apart either side of it so they read (the wave-7 seams within 0.15 of the sheet vanished).
 assert.ok(L.solidTone![0]<=T.solid[0]&&L.solidTone![0]>=.2,`sheet ${L.solidTone![0]} against ${T.solid[0]}`);
 assert.ok(L.seams.light-L.seams.dark>=.15&&L.seams.light>L.solidTone![0]&&L.seams.dark<L.solidTone![0],`seams ${L.seams.light}/${L.seams.dark}`);
 const lit=new Set<number>();for(let i=0;i<st.rails.positions.length;i+=3){const x=st.rails.positions[i]!,z=st.rails.positions[i+2]!;if(x>42&&x<48&&z>1&&z<23&&st.rails.colors[i]===L.seams.light)lit.add(Math.round(z*1000)/1000);}
 const starts=[...lit].filter(z=>!lit.has(Math.round((z-L.seams.width)*1000)/1000)).sort((a,b)=>a-b);
 assert.ok(starts.length>=60&&starts.slice(1).every((z,i)=>Math.abs(z-starts[i]!-.3)<1e-3),`${starts.length} seams 0.3 m apart`);
 // Item 4: the strips' program lifts a dark grating strip by a filtered cross-bar every 1.2 m along z, and leaves pale strips alone.
 const sm=new THREE.MeshLambertMaterial({vertexColors:true});roof.addStripGrating(sm);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 sm.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 assert.match(t.vertexShader,/vRoofGrateZ = \(modelMatrix\*vec4\(transformed,1\.0\)\)\.z;/);
 const block=t.fragmentShader.split('// waverley-roof-grate-begin')[1]!.split('// waverley-roof-grate-end')[0]!.replace(/^\s*#.*$/gm,'');
 const code=new Glsl('').snippet(block),R=roof.WAVERLEY_ROOF_GRATE;
 const run=(tone:number,z:number,width=.02)=>{DERIVATIVES.width=width;const vars:Record<string,unknown>={vColor:[tone,tone,tone],vRoofGrateZ:z,vRoofGrateX:.15,diffuseColor:[1,1,1,1]};// wave 8: x .15 is between the longitudinal seams
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=.002;}};
 assert.ok(run(.07,2.4+.5*R.width)>=R.gain-.01,'on a bar the grating is lifted');assert.equal(run(.07,2.4+.6*R.spacing),1,'between the bars it is not');// re-pinned wave 8: 0.6 m was between 0.4 m bars; at 0.2 m it is on one, so the point is 0.6 of a spacing
 assert.equal(run(.4,2.4+.5*R.width),1,'pale strips (flashing, capping) carry no bars');
 const far=[0,.3,.7].map(z=>run(.07,z,6));assert.ok(far.every(v=>Math.abs(v-far[0]!)<1e-6&&v>1.3&&v<1.8),`far rows average: ${far}`);
 // The station draws its strips with it.
 const {buildWaverleyStation}=await import('../src/waverley-station.ts'),{unpackWaverleyScene}=await import('../../core/waverley-data.ts'),{default:data}=await import('../src/data/waverley-scene.json',{with:{type:'json'}});
 const flat={rangeUnder:()=>({min:0,max:0,mean:0})},built=buildWaverleyStation(unpackWaverleyScene(data as never),flat as never);
 try{const strips=built.roof.getObjectByName('waverley-roof-strips') as THREE.Mesh;assert.match((strips.material as THREE.Material).customProgramCacheKey(),/waverley-roof-grate/);}finally{built.dispose();}
});
test('Waverley roof wave 7 pass 2 (S1): the gable-edge masonry wall (R-wv1-a2) clears every track, a sky Fresnel on the glazing, solid gantry sides',async()=>{
 const roof=await import('../src/waverley-roof.ts'),W=roof.WAVERLEY_GABLE_WALL,st=await import('../src/waverley-station.ts'),{waverleyRailPieces}=await import('../src/waverley-station-structure.ts');
 const {unpackWaverleyScene}=await import('../../core/waverley-data.ts'),{default:raw}=await import('../src/data/waverley-scene.json',{with:{type:'json'}});
 const data=unpackWaverleyScene(raw as never),r=data.roofs.find(q=>q.id===st.WAVERLEY_STATION_ROOF_ID)!,outer=st.waverleyStationRoof(r)!.outer,tracks=waverleyRailPieces(data);
 const {wall,rail}=roof.gableWallBatches(outer,tracks,st.WAVERLEY_ROOF_CUTOUTS);
 assert.ok(wall.triangles>0&&wall.triangles+rail.triangles<1500,`${wall.triangles} wall and ${rail.triangles} rail triangles`);
 const seg=(p:Pt,[a,b]:readonly [Pt,Pt])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 const vs:number[][]=[];for(let i=0;i<wall.positions.length;i+=3)vs.push(wall.positions.slice(i,i+3));
 // Along the whole gable edge: x from -55 to North Bridge's cut-out (about 122), top at the coping; feet at the ground or carried over the trains.
 // Clear of North Bridge's cut-out, and reaching it (within a metre) from the west.
 for(const [x,,z]of vs)assert.ok(!st.WAVERLEY_ROOF_CUTOUTS.some(c=>{let y=false;for(let i=0,j=c.length-1;i<c.length;j=i++)if((c[i][1]>z!)!==(c[j][1]>z!)&&x!<(c[j][0]-c[i][0])*(z!-c[i][1])/(c[j][1]-c[i][1])+c[i][0])y=!y;return y;}),`wall corner ${x},${z} under a bridge`);
 const xs=vs.map(v=>v[0]!);assert.ok(Math.min(...xs)<-54&&Math.max(...xs)>115&&Math.max(...xs)<130,`wall from x ${Math.min(...xs)} to ${Math.max(...xs)}`);
 assert.ok(vs.every(([,y])=>y===0||Math.abs(y!-W.hungFoot)<1e-9||Math.abs(y!-W.top)<1e-9),'feet at 0 or the hung foot, tops at the coping');
 // Every ground-level corner keeps the train envelope from every track centreline; some of it stands on the ground.
 const ground=vs.filter(([,y])=>y===0);assert.ok(ground.length>=4,`${ground.length} ground corners`);
 for(const [x,,z]of ground)assert.ok(tracks.every(t=>seg([x!,z!],t)>=W.envelope-1e-6),`ground corner ${x},${z} inside the train envelope`);
 // The carried part's foot is over the trains and under the edge girder's bottom (7.7 - 1.15 m), so it hides that girder.
 assert.ok(W.hungFoot>=5.5&&W.hungFoot<=7.7-1.15);
 // It stands outside the roof's outline (the roof footprint is unchanged), within out + thick/2 of it.
 const inR=(p:Pt)=>{let y=false;for(let i=0,j=outer.length-1;i<outer.length;j=i++)if((outer[i][1]>p[1])!==(outer[j][1]>p[1])&&p[0]<(outer[j][0]-outer[i][0])*(p[1]-outer[i][1])/(outer[j][1]-outer[i][1])+outer[i][0])y=!y;return y;};
 assert.ok(vs.filter(([,y])=>y!<W.top-1e-9).every(([x,,z])=>!inR([x!,z!])),'the wall itself stands outside the outline');
 // The railing on the coping: rail tops at coping + rail.
 const ry=rail.positions.filter((_,i)=>i%3===1);assert.ok(Math.abs(Math.max(...ry)-W.top-W.rail)<1e-9&&Math.min(...ry)>=W.top-1e-9);
 // The station draws it, one draw, textured.
 const flat={rangeUnder:()=>({min:0,max:0,mean:0})},built=st.buildWaverleyStation(data,flat as never);
 try{const m=built.platforms.getObjectByName('waverley-gable-wall') as THREE.Mesh;assert.ok(m&&(m.geometry.index!.count/3)===wall.triangles);}finally{built.dispose();}
 // The sky Fresnel: (1 - N.V)^5 in the sheen, scaled by WAVERLEY_SHEEN_DAY.
 const mm=new THREE.MeshLambertMaterial();roof.addRoofSheen(mm);
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 mm.onBeforeCompile(s,{} as THREE.WebGLRenderer);
 assert.match(s.fragmentShader,new RegExp(`\\+${roof.WAVERLEY_ROOF_SHEEN.fresnel.toFixed(3)}\\*sheenFresnel\\)\\*\\(WAVERLEY_SHEEN_DAY\\)`));
 // Gantry sides: one solid panel each side from the stringer to the handrail, no open knee rail.
 const G=roof.WAVERLEY_ROOF_GANTRIES,big:Pt[]=[[-80,-80],[320,-80],[320,80],[-80,80]],b=roof.roofFurnitureBatch(big,[]);
 const side:number[]=[];for(let i=0;i<b.positions.length;i+=3)if(b.colors[i]===G.sheet[0])side.push(b.positions[i+1]!-roofHeight(b.positions[i]!)-G.lift);
 assert.ok(side.some(d=>Math.abs(d-G.rail/2)<1e-6)&&side.some(d=>Math.abs(d+G.stringer)<1e-6)&&side.every(d=>d<=G.rail/2+1e-6),'side panels from the stringer to knee height');
 // Re-pinned pass 3 (deliberately; the dark panels read as dark gables): the panel is pale aluminium, as the gable faces.
 assert.ok(G.sheet[0]>=.5,'a pale panel');
});
test('Waverley roof wave 7 fix (p3 score, defect 2): only the gable edge takes the pale infill; the east end and the bridges keep the grey ribbed screens',async()=>{
 const roof=await import('../src/waverley-roof.ts'),st=await import('../src/waverley-station.ts');
 const {unpackWaverleyScene}=await import('../../core/waverley-data.ts'),{default:raw}=await import('../src/data/waverley-scene.json',{with:{type:'json'}});
 const data=unpackWaverleyScene(raw as never),r=data.roofs.find(q=>q.id===st.WAVERLEY_STATION_ROOF_ID)!,outer=st.waverleyStationRoof(r)!.outer;
 const path=roof.gableEdgePath(outer),[east,west]=roof.WAVERLEY_GABLE_WALL.ends;
 assert.ok(path.length>=2&&Math.hypot(path[0]![0]-west[0],path[0]![1]-west[1])<1&&Math.hypot(path.at(-1)![0]-east[0],path.at(-1)![1]-east[1])<1);
 const flat={rangeUnder:()=>({min:0,max:0,mean:0})},built=st.buildWaverleyStation(data,flat as never);
 try{
  const xz=(name:string)=>{const m=built.roof.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);const p=m.geometry.getAttribute('position'),o:Pt[]=[];for(let i=0;i<p.count;i++)o.push([p.getX(i),p.getZ(i)]);return o;};
  const pale=xz('waverley-gable-cladding'),grey=xz('waverley-roof-cladding');
  // The pale infills lie on the gable edge, between its ends; the east end's screen, the outline edge from about (288, -100) up to the
  // gable edge's east end (307.8, -25.9) that wv-north-bridge-side looks at, is grey.
  const onPath=(q:Pt)=>path.slice(1).some((b,k)=>{const a=path[k]!,dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dz)<.06;});
  // Re-pinned wave 12 roof (deliberately; station baseline 90b121cd, S1 item 4: a2's second row of pale gables): the west extension's two
  // cross edges (waverley-station-structure.ts WAVERLEY_W12_PALE_GABLES) are pale too; every other edge as before, same 0.06 m tolerance.
  // Re-pinned wave 13 roof (deliberately; station baseline 30f13284, S1 item 1: a2's second row): the west slot's south side and the
  // notch's last edge (WAVERLEY_W13_PALE_GABLES), whose ridge ends face North Bridge, are pale too; same 0.06 m tolerance.
  const {WAVERLEY_W12_PALE_GABLES,WAVERLEY_W13_PALE_GABLES}=await import('../src/waverley-station-structure.ts');
  const onPale=(q:Pt)=>[...WAVERLEY_W12_PALE_GABLES,...WAVERLEY_W13_PALE_GABLES].some(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dz)<.06;});
  assert.ok(pale.length>0&&pale.every(q=>onPath(q)||onPale(q)),'pale only on the gable edge, the west extension\'s two cross edges and the west slot\'s');
  assert.ok(pale.some(q=>onPath(q)),'the gable edge pale');
  assert.ok(grey.some(([x,z])=>x>290&&z<-40&&z>-95),'the east end screen stays grey');
  assert.ok(!pale.some(([x,z])=>x>280&&z<east[1]-.1),'no pale on the east end');
 }finally{built.dispose();}
});
test('Waverley roof wave 7 fix (p3 score, defect 3): the coping ledge is closed from below, so no sky shows between the gables\' foot and the wall head',async()=>{
 const roof=await import('../src/waverley-roof.ts'),W=roof.WAVERLEY_GABLE_WALL,st=await import('../src/waverley-station.ts'),{waverleyRailPieces}=await import('../src/waverley-station-structure.ts');
 const {unpackWaverleyScene}=await import('../../core/waverley-data.ts'),{default:raw}=await import('../src/data/waverley-scene.json',{with:{type:'json'}});
 const data=unpackWaverleyScene(raw as never),r=data.roofs.find(q=>q.id===st.WAVERLEY_STATION_ROOF_ID)!,outer=st.waverleyStationRoof(r)!.outer;
 const {wall}=roof.gableWallBatches(outer,waverleyRailPieces(data),st.WAVERLEY_ROOF_CUTOUTS);
 // Downward-facing area at the coping's height: at least the edge's length times the outline-to-inner-face width.
 let area=0;
 for(let i=0;i<wall.indices.length;i+=3){
  const v=[0,1,2].map(k=>wall.positions.slice(3*wall.indices[i+k]!,3*wall.indices[i+k]!+3));
  if(!v.every(p=>Math.abs(p[1]!-W.top)<1e-9))continue;
  const ax=v[1]![0]!-v[0]![0]!,az=v[1]![2]!-v[0]![2]!,bx=v[2]![0]!-v[0]![0]!,bz=v[2]![2]!-v[0]![2]!,ny=az*bx-ax*bz;
  if(ny<0)area+=-ny/2;
 }
 assert.ok(area>100*(W.out-W.thick/2),`${area.toFixed(1)} m2 of ledge underside`);
});
