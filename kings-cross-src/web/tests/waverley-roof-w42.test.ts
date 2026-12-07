// Wave 42, station roof seen from above (both e20b453b station baselines, S1): the east views' navy glass greyed and lifted toward
// R-wv1-a's silver, the near ridge vent's zebra ribs held near their mean from the ridges' own height, and railed walkways on the near ridges.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {addRoofSheen,addStripGrating,footprintRuns,roofHeight,WAVERLEY_ROOF_PROFILE,WAVERLEY_W22_ROOF_KIT,WAVERLEY_W35_ROOF_KIT,WAVERLEY_W25_RIDGE_LOUVRE} from '../src/waverley-roof.ts';
import {w42RidgeWalkways,w42WalkwayNight,WAVERLEY_W42_GANTRY,WAVERLEY_W42_EAST_GLASS,WAVERLEY_W42_VENT,WAVERLEY_W42_WALKWAY,WAVERLEY_W42_WALKWAY_NIGHT} from '../src/waverley-roof-w42.ts';
import {WAVERLEY_ROOF_GUTTER,WAVERLEY_ROOF_TONES} from '../src/waverley-roof.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {DERIVATIVES,Glsl,Sampler,toValue} from './glsl.ts';
const withWidth=<T>(w:number,f:()=>T):T=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return f();}finally{DERIVATIVES.width=was;}};

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t.fragmentShader;};
const between=(s:string,tag:string)=>{const a=s.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return s.slice(s.indexOf('\n',a),s.indexOf(`// ${tag}-end`,a));};
const plain=(b:string)=>b.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n');
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const P=WAVERLEY_ROOF_PROFILE;

test('W42 S1 day: looking east the navy panes grey and lift toward R-wv1-a\'s ~.6 of the sky; bars, glare, west views, night and low eyes kept',()=>{
 const fs=compile((()=>{const m=new THREE.MeshLambertMaterial();addRoofSheen(m);return m;})());
 assert.ok(fs.indexOf('waverley-roof-w42-east-begin')>fs.indexOf('waverley-roofglass-w41-day-end'),'after wave 41, after the haze');
 const code=new Glsl('').snippet(plain(between(fs,'waverley-roof-w42-east')));
 // the eye 20 m off, `up` m over the glass, east of it (look 1: looking west) or west of it (look -1: looking east)
 const B=WAVERLEY_W42_EAST_GLASS.bars;
 // plan x 3 m (mid-slope), z mid-pane; fw: the 0.3 m column's span per pixel (default: far, no bars)
 const run=(c:number[],{look=-1,up=1.4,day=1,x=3,z=.15,fw=1}:{look?:number;up?:number;day?:number;x?:number;z?:number;fw?:number}={})=>withWidth(fw,()=>{
  // the fragment at world (x, 8, z): the eye at it plus vViewPosition (identity view)
  const vars:Record<string,unknown>={gl_FragColor:[...c,1],vViewPosition:[20*look,up,-5],viewMatrix:toValue(new THREE.Matrix4()),WAVERLEY_SHEEN_DAY:day,cameraPosition:[x+20*look,8+up,z-5]};
  code({vars:vars as never});return (vars.gl_FragColor as number[]).slice(0,3);});
 // MEASURED, BASE e20b453b wv-waverley-bridge-east: the panes rgb 77,82,93 (mean luma 82, p50 64) under a sky of 168: a pane at the median
 const navy=[77,82,93].map(c=>c*64/81.5/255),out=run(navy),sky=168/255;
 const r0=luma(navy)/sky,r1=luma(out)/sky;
 assert.ok(r0<.5&&r1>.55&&r1<.72,`panes ${r0.toFixed(2)} -> ${r1.toFixed(2)} of the sky (R-wv1-a ~.56-.65)`);
 const blue=(c:number[])=>(c[2]!-c[0]!)/luma(c);
 assert.ok(blue(out)<.6*blue(navy)&&(out[2]!-out[0]!)*255<=8,`greyer: blue over red ${blue(navy).toFixed(3)} -> ${blue(out).toFixed(3)} (pass 4: B - R <= 8 of 255)`);
 // monotonic in luma, and the bright bars and glare keep about BASE's level, so the bars stay over the panes (~2x, were ~3.3x)
 let last=0;for(let v=.02;v<1;v+=.02){const l=luma(run([v,v,v]));assert.ok(l>=last-1e-9,`monotonic at ${v.toFixed(2)}`);last=l;}
 const bar=213/255;assert.ok(luma(run([bar,bar,bar]))<=bar*1.02,'bars not lifted');
 assert.ok(luma(run([bar,bar,bar]))/luma(out)>1.7,'bars still well over the panes');
 assert.ok(run([.95,.95,.95]).every(c=>Math.abs(c-.95)<1e-6),'glare');
 const same=(c:number[])=>c.every((v,i)=>Math.abs(v-navy[i]!)<1e-9);
 assert.ok(same(run(navy,{look:1})),'looking west (waves 40-41, the official view) keeps BASE');
 assert.ok(same(run(navy,{day:0})),'night');
 assert.ok(same(run(navy,{up:-2})),'from under the glass');
 assert.ok(WAVERLEY_W42_EAST_GLASS.chroma>0,'some blue kept (R-wv3-d2 reads blue-silver looking east)');
 // pass 5 (w42 roof p2 score: the near east glass one flat sheet): close up a fine bar every 0.15 m (twice the 0.3 m mullions), brighter than the pane
 // (waverley-w26-roof.test.ts:67's rule from above), at most ~width px wide; none far off; and the panes graded up each slope
 const near=1/12,pane=luma(run(navy,{fw:near,z:B.period*2.5})),nbar=luma(run(navy,{fw:near,z:B.period*3+.008}));
 assert.ok(B.period<=.15&&nbar>pane*1.2,`a near bar ${nbar.toFixed(3)} over its pane ${pane.toFixed(3)}`);
 let lit=0;for(let i=0;i<120;i++)if(luma(run(navy,{fw:near,z:B.period*2+i*B.period/120}))>pane*1.05)lit++;
 assert.ok(lit>0&&lit/120<=B.width*near*2.2,`fine: ${lit}/120 of a column lit`);
 assert.ok(Math.abs(luma(run(navy,{fw:1,z:B.period*3+.008}))-luma(run(navy,{fw:1,z:B.period*2.5})))<1e-9,'far off no bar');
 assert.ok(luma(run(navy,{x:5.8}))>luma(run(navy,{x:.2}))*1.15,'brighter toward the ridge than at the gutter');
 assert.ok(luma(run(navy,{x:6.2}))>luma(run(navy,{x:11.8}))*1.15,'on the falling slope too');
});

test('W42 S1: from near the crest\'s height the near vent\'s louvre ribs are held near their mean; the official and platform eyes keep wave 25/35',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addStripGrating(m);
 const code=new Glsl('').snippet(plain(between(compile(m),'waverley-roof-grate')).replaceAll('reflectedLight.directDiffuse','rlD').replaceAll('reflectedLight.indirectDiffuse','rlI'));
 const t=WAVERLEY_W25_RIDGE_LOUVRE.louvre[0],crest=P.gutter+P.rise;
 // on the west side of a ridge (the side wv-waverley-bridge-east looks at), across the ribs along world z, 3.5 m off
 const run=(z:number,eye:number)=>{const was=DERIVATIVES.width;DERIVATIVES.width=.01;
  const vars:Record<string,unknown>={vColor:[t,t,t],vRoofGrateX:102-.3,vRoofGrateZ:z,diffuseColor:[1,1,1,1],vViewPosition:[0,0,3.5],cameraPosition:[0,eye,0],viewMatrix:toValue(new THREE.Matrix4())};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=was;}};
 const zs=Array.from({length:30},(_,i)=>3+i*.15/30);
 const span=(eye:number)=>{const v=zs.map(z=>run(z,eye));return {lo:Math.min(...v),hi:Math.max(...v),mean:v.reduce((a,b)=>a+b,0)/v.length};};
 const base=span(crest-3),near=span(10.47),top=span(16.7);
 assert.ok(base.hi/base.lo>2,`the ribs at BASE contrast from the platforms' eye (${base.lo.toFixed(3)}-${base.hi.toFixed(3)})`);
 assert.ok(near.hi-near.lo<=.2*(base.hi-base.lo)&&near.hi>near.lo&&WAVERLEY_W42_VENT.keep<=.2,`held to a fine rib (${near.lo.toFixed(3)}-${near.hi.toFixed(3)})`);
 assert.ok(Math.abs(near.mean-base.mean)<.1*base.mean,`the vent's mean kept (${base.mean.toFixed(3)} -> ${near.mean.toFixed(3)})`);
 assert.ok(zs.every(z=>Math.abs(run(z,16.7)-run(z,crest+WAVERLEY_W42_VENT.eye[1][1]+.01))<1e-9)&&top.hi>0,'the official view\'s eye untouched');
 assert.ok(zs.every(z=>Math.abs(run(z,3)-run(z,crest+WAVERLEY_W42_VENT.eye[0][0]-.01))<1e-9),'the platforms\' eye untouched');
});

test('W42 S1: railed walkways along the near ridges, on the glass east of each crest, inside the roof and clear of the wave 22 gantry, within 3,000 triangles',()=>{
 const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
 const raw=data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!,roof=waverleyStationRoof(raw)!,K=WAVERLEY_W42_WALKWAY,G=WAVERLEY_W22_ROOF_KIT.gantry;
 const b=w42RidgeWalkways(roof.outer,raw.holes,WAVERLEY_ROOF_CUTOUTS);
 assert.ok(b.triangles>200&&b.triangles<=3000,`${b.triangles} triangles (allocation 3,000)`);
 const vs:number[][]=[];for(let i=0;i<b.positions.length;i+=3)vs.push([b.positions[i]!,b.positions[i+1]!,b.positions[i+2]!,b.colors[i]!]);
 const blocked=[...raw.holes,...WAVERLEY_ROOF_CUTOUTS];
 for(const ridge of K.at){
  const own=vs.filter(v=>v[0]!>=ridge+K.from-1e-6&&v[0]!<=ridge+K.to+1e-6&&[K.deck,K.fascia,K.handrail].some(t=>Math.abs(v[3]!-t[0])<1e-9));
  const deck=own.filter(v=>Math.abs(v[3]!-K.deck[0])<1e-9),rails=own.filter(v=>Math.abs(v[3]!-K.handrail[0])<1e-9);
  assert.ok(deck.length>=4&&rails.length>=8,`ridge ${ridge}: a deck and its rails`);
  assert.ok(deck.every(([x,y])=>Math.abs(y!-roofHeight(x!)-K.lift)<1e-6),`ridge ${ridge}: the deck lift over the glass`);
  const x1=ridge+K.to,top=roofHeight(x1)+K.lift+K.rail;
  assert.ok(rails.some(([,y])=>Math.abs(y!-top)<1e-6)&&rails.every(([x,y])=>Math.abs(x!-x1)<1e-6&&y!<=top+1e-6),`ridge ${ridge}: the handrail on the deck's outer edge`);
  assert.ok(own.every(([x,y])=>y!>=roofHeight(x!)-1e-6&&y!<=P.gutter+P.rise+K.rail+.2),'stands on the glass, under the statutory 12.8 m');
 }
 // every vertex over the roof (the footprint runs at its x hold its z), none in the gantry's clearance
 for(const [x,,z]of vs)assert.ok(footprintRuns(roof.outer,blocked,x!).some(([a,c])=>z!>=a-1e-6&&z!<=c+1e-6),`(${x!.toFixed(2)}, ${z!.toFixed(2)}) over the roof`);
 assert.ok(vs.every(([,,z])=>Math.abs(z!-G.z)>=G.width/2+K.clear-1e-6),'clear of the wave 22 gantry');
 // the caps (wave 35, pinned) untouched: nothing within the ridge band
 const walk=vs.filter(v=>[K.deck,K.fascia,K.handrail,K.hatch.tone].some(t=>Math.abs(v[3]!-t[0])<1e-9));
 assert.ok(walk.every(([x])=>K.at.every(r=>Math.abs(x!-r)>=.6)),'off the ridge band');
 // pass 5 (w42 roof p2 score: "walkways too uniform; add one or two lattice access gantries crossing between ridges and break the runs at
 // hatches"): hatches every ~13 m (a raised box in a gap of the deck), and a lattice gantry over the near ridges, its deck over wave 35's ridge
 // rails, a diagonal in each panel, clear of the walkways, under the statutory 12.8 m
 const Q=WAVERLEY_W42_GANTRY,H=K.hatch;
 const hatch=vs.filter(v=>Math.abs(v[3]!-H.tone[0])<1e-9);
 assert.ok(hatch.length/20>=K.at.length,`${hatch.length/20} hatches`);
 for(const [x,y,z]of hatch)assert.ok(y!<=roofHeight(x!)+H.height+.6&&!vs.some(v=>Math.abs(v[3]!-K.deck[0])<1e-9&&Math.abs(v[0]!-x!)<1&&Math.abs(v[2]!-z!)<.1),'in a gap of the deck');
 const truss=vs.filter(v=>Math.abs(v[3]!-Q.truss[0])<1e-9),gdeck=vs.filter(v=>Math.abs(v[3]!-Q.deck[0])<1e-9&&Math.abs(v[2]!-Q.z)<=Q.width/2+1e-6&&v[1]!>roofHeight(v[0]!)+.1); // the deck, not its skirt
 const crests=K.at.filter(r=>gdeck.some(([x])=>Math.abs(x!-r)<1e-6));
 assert.ok(crests.length>=2,`over ${crests.length} near ridges`);
 for(const r of crests){const y=gdeck.find(([x])=>Math.abs(x!-r)<1e-6)![1]!;assert.ok(y>P.gutter+P.rise+WAVERLEY_W35_ROOF_KIT.ridge.height,'over wave 35\'s ridge rail');}
 assert.ok(truss.every(([,y])=>y!<12.8)&&truss.every(([,,z])=>Math.abs(Math.abs(z!-Q.z)-Q.width/2)<1e-6),'two lattice sides, under 12.8 m');
 // a diagonal: some truss quad whose top and bottom x differ by a panel
 let diag=0;for(let i=0;i+3<truss.length;i+=4){const q=truss.slice(i,i+4),xs=q.map(v=>v[0]!);const dx=Math.max(...xs)-Math.min(...xs);if(dx>Q.post*.5&&dx<Q.post*1.5&&Math.max(...q.map(v=>v[1]!))-Math.min(...q.map(v=>v[1]!))>Q.rail*.8)diag++;}
 assert.ok(diag>=crests.length*2,`${diag} diagonals`);
 assert.ok(vs.filter(v=>Math.abs(v[3]!-K.deck[0])<1e-9).every(([,,z])=>Math.abs(z!-Q.z)>=Q.width/2+K.clear-1e-6),'the walkways clear of the gantry');
});

test('W42 S1 night: the walkway deck passes the glow of the glass under it after dark (the view\'s mean held); no other strip tone, no day',()=>{
 assert.ok(readFileSync(new URL('../src/waverley-night.ts',import.meta.url),'utf8').includes('${w42WalkwayNight()}'),'in the strips\' night program');
 const code=new Glsl('').snippet(plain(between(w42WalkwayNight(),'waverley-roof-w42-walkway-night')));
 const N=WAVERLEY_W42_WALKWAY_NIGHT,d=WAVERLEY_W42_WALKWAY.deck,g=N.glow;
 const run=(tone:readonly number[],level=1,{z=.05,light=1,fw=.002}={})=>{const was=DERIVATIVES.width;DERIVATIVES.width=fw;
  const vars:Record<string,unknown>={vColor:[...tone],uW22ValleyLevel:level,totalEmissiveRadiance:[0,0,0],vW22ValleyWorld:[90,10,z],uW22ValleyRect:[0,0,1,1],uW22ValleyLight:new Sampler(light)};
  try{code({vars:vars as never,fns:{texture2D:(s:unknown,_uv:unknown)=>[((s as Sampler).data as number),0,0,1]}});return vars.totalEmissiveRadiance as number[];}finally{DERIVATIVES.width=was;}};
 // pass 4 (w42 roof p1 HOLD: the deck a flat band brighter than the glass under it, ~115 against 52-95): never over pass 3's glow (r3: the
 // near deck ~90 displayed at its full value), broken by dark slats, dimmer away from the lamps
 const gap=run(d,1,{z:N.slat*(N.cover+.3)}),dark=run(d,1,{z:N.slat*N.cover*.5});
 assert.ok(gap.every((c,i)=>Math.abs(c-g[i]!)<1e-9)&&luma(g)>.02&&luma(g)<=.035,'between the slats the glow, at most pass 3\'s (~.6 of the glass under the ridge, MEASURED ~80,72,60 at night)');
 assert.ok(dark.every(c=>c===0),'a dark slat');
 const far=run(d,1,{fw:3});assert.ok(far.every((c,i)=>Math.abs(c-g[i]!*(1-N.cover))<1e-6)&&N.cover>=.3,'far off the slats average, no speckle');
 assert.ok(luma(run(d,1,{z:N.slat*(N.cover+.3),light:0}))<.5*luma(gap),'fading away from the interior light');
 assert.ok(g[0]>g[2],'warm');
 for(const t of [WAVERLEY_ROOF_TONES.gutter,...WAVERLEY_ROOF_GUTTER.strips.map(s=>s[2]),WAVERLEY_W42_WALKWAY.fascia,WAVERLEY_W42_WALKWAY.handrail,WAVERLEY_W22_ROOF_KIT.gantry.deck])
  assert.deepEqual(run(t,1,{z:N.slat*(N.cover+.3)}),[0,0,0],`tone ${t} unlit`);
 assert.deepEqual(run(d,0,{z:N.slat*(N.cover+.3)}),[0,0,0],'by day');
});
