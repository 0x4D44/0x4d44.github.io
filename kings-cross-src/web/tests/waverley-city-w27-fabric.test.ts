// Wave 27 city fabric (C5): string courses, a ground-floor band and a lit cornice on the windowed faces; Dutch heads among the
// wall-head gables and crow-stepped ends on the crest; cleaned blocks a warm buff against cold soot; lead platforms and paler
// slates (web/src/waverley-city.ts STRING_COURSES, OLD_TOWN_GRIME, OLD_TOWN_ROOF_TONES, CREST_CROW; waverley-city-roofs.ts DUTCH_HEAD).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FACADE_WINDOWS_GLSL,WINDOW_GROUPS_GLSL,WINDOW_GROUPS,CREST_DORMERS,facadeAge,buildWaverleyCity,FACADE_AGE_GLSL,STRING_COURSES,OLD_TOWN_GRIME,oldTownGrime,oldTownRoofTone,OLD_TOWN_ROOF_TONES,oldTownGablets,OLD_TOWN_GABLETS,waverleyHeight,roofVariety,CREST_CROW} from '../src/waverley-city.ts';
import {roofPlan,withCreases,gablet,DUTCH_HEAD} from '../src/waverley-city-roofs.ts';
import {Batch} from '../src/materials.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {CITY_TEXTURES} from '../src/materials.ts';
import {Glsl,DERIVATIVES} from './glsl.ts';

const age=new Glsl(`vec3 age( vec2 vMapUv, vec3 vFabricAge, vec3 sampled ) { vec4 diffuseColor = vec4( sampled, 1.0 ); vec4 sampledDiffuseColor = vec4( sampled, 1.0 );${FACADE_AGE_GLSL.replace(/#.*\n/g,'')} return diffuseColor.rgb; }`);
// W39 (lead ruling, the ageTop units fix): `a`'s top is given in storeys, and the walls carry it in raw UV (the 3.6 m tile's metres), so it is passed as the geometry stores it
const run=(u:number,v:number,a:readonly number[],w:number)=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;try{return age.call('age',[[u,v],[a[0]!*CITY_TEXTURES.stone.tile[1],a[1]!,a[2]!],[.5,.45,.36]],{vars:{}}) as number[];}finally{DERIVATIVES.width=was;}};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const NEAR=.002,FAR=.5,S=STRING_COURSES;
// a face id picking each dressing (scS = fract(z * 5.13))
const faceFor=(lo:number,hi:number)=>{for(let i=0;i<1000;i++){const z=i/1000,s=(z*5.13)%1;if(s>lo+.01&&s<hi-.01)return z;}throw new Error('no face');};
const zA=faceFor(0,S.share[0]),zB=faceFor(S.share[0],S.share[0]+S.share[1]),zC=faceFor(S.share[0]+S.share[1],1);

test('W27 C5: faces differ in dressing: a cill course under every storey, a lintel course and a ground-floor band, or courses on alternate storeys',()=>{
 const u=2.05,band=(z:number,v:number,ref:number)=>lum(run(u,v,[8,.4,z],NEAR))/lum(run(u,ref,[8,.4,z],NEAR));
 const cill=(S.cill.band[0]+S.cill.band[1])/2,lintel=(S.lintel.band[0]+1)/2,floor=1+S.floor.band[0]+.03; // low in the band, clear of a cill course's shadow
 assert.ok(band(zA,3+cill,3.5)>1.2&&band(zA,4+cill,4.5)>1.2,`cill course ${band(zA,3+cill,3.5)}`);
 assert.ok(band(zA,3+S.cill.band[0]-S.cill.shadow/2,3.5)<.75,'its shadow under it');
 assert.ok(Math.abs(band(zA,3+lintel,3.5)-1)<.05&&Math.abs(band(zA,floor,1.5)-1)<.05,'no lintel course or ground band on a cill-coursed face');
 assert.ok(band(zB,3+lintel,3.5)>1.2&&Math.abs(band(zB,3+cill,3.5)-1)<.05,`lintel course ${band(zB,3+lintel,3.5)}`);
 assert.ok(band(zB,floor,1.5)>1.2&&band(zC,floor,1.5)>1.2,'the ground storey\'s band');
 assert.ok(band(zC,3+cill,3.5)>1.2&&Math.abs(band(zC,4+cill,4.5)-1)<.05,'alternate storeys');
 // channelled ashlar under the band: a joint darker than the course between
 const r=S.rustic,j=(z:number)=>lum(run(.05,.5+r.width/r.lines/2,[8,.4,z],NEAR))/lum(run(.05,.5+1/r.lines/2,[8,.4,z],NEAR));
 assert.ok(j(zB)<.85&&Math.abs(j(zA)-1)<.03,`rustic joint ${j(zB)}`);
});

test('W27 C5: every dressed face a lit cornice in its head; far off a band fades to its mean (box-filtered, no beading)',()=>{
 for(const z of [zA,zB,zC]){const head=lum(run(2.05,8-S.cornice.band/2,[8,.4,z],NEAR)),under=lum(run(2.05,8-S.cornice.band-S.cornice.shadow/2,[8,.4,z],NEAR));
  assert.ok(head>under*1.4,`cornice ${head} over its shadow ${under}`);}
 // over a pixel spanning half a storey, the cill course's and its shadow's net is within a few per cent of the wall's (the same face
 // half a storey up, clear of the band)
 const vals=Array.from({length:10},(_,i)=>lum(run(2.05,3.1+i*.01,[8,.4,zA],FAR))/lum(run(2.05,3.6,[8,.4,zA],FAR)));
 assert.ok(Math.max(...vals)<1.08&&Math.min(...vals)>.94,`far ${Math.min(...vals)}-${Math.max(...vals)}`);
 // a face without fabricAge is untouched
 assert.deepEqual(run(2.05,3.13,[1e4,0,0],NEAR).map(x=>+x.toFixed(9)),[.5,.45,.36]);
});

test('W27 C5: cleaned blocks a warm buff, grimed blocks a dull black-brown',()=>{
 assert.ok(OLD_TOWN_GRIME.cream>=1.35,'cleaned lighter');
 const B=OLD_TOWN_GRIME.buff,C=OLD_TOWN_GRIME.cold;assert.ok(B[2]/B[0]<.85&&C[2]/C[0]>B[2]/B[0]+.05&&C[1]/C[0]<1,'buff warm, soot a duller black-brown'); // pass 3: soot black-brown (was cold grey)
 const ks=Array.from({length:200},(_,i)=>oldTownGrime(`way/${i}`,[1,1,1]));assert.ok(ks.some(k=>k===OLD_TOWN_GRIME.cream)&&ks.some(k=>k<1));
});

test('W27 C5: Old Town roofs vary: paler slates on some blocks, lead on a platform\'s level top',()=>{
 const ts=Array.from({length:1000},(_,i)=>oldTownRoofTone(`way/${i}`)),pale=ts.filter(t=>t>1).length/ts.length;
 assert.ok(pale>.25&&pale<.5,`paler share ${pale}`);assert.ok(Math.max(...ts)>=1.15);
 // pass 3 (landing scorer, w27 p1: a pale bluish roof in wv-overview): the lead stays in the slates' hue
 const L=OLD_TOWN_ROOF_TONES.lead;assert.ok(Math.max(...L)/Math.min(...L)<1.03,`lead ${L}`);
 // re-pinned wave 55 (owner's ruling 2026-12-29: the Old Town skyline stepped to match the photos): way/42261851 is now cut into sharp-ridged tenements
 // a platform roof (way/42861306, w 17 m): its level top lighter than its slopes, face by face
 const data=unpackWaverleyScene(sceneFile),flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})},b=data.buildings.find(x=>x.id==='way/42861306')!,one=buildWaverleyCity({buildings:[b]},flat);
 try{const t=one.group.getObjectByName('waverley-building-tops') as THREE.Mesh,n=t.geometry.getAttribute('normal'),c=t.geometry.getAttribute('color');let lv=0,nl=0,sl=0,ns=0;
  for(let i=0;i<n.count;i++){const l=lum([c.getX(i),c.getY(i),c.getZ(i)]);if(n.getY(i)>OLD_TOWN_ROOF_TONES.level){lv+=l;nl++;}else if(n.getY(i)>.3){sl+=l;ns++;}}
  assert.ok(nl&&ns&&lv/nl>1.15*sl/ns,`lead ${lv/nl} against slate ${sl/ns}`);}finally{one.dispose();}
});

test('W27 C5: a Dutch head stands shouldered past the straight rake; some crest heads are Dutch; the crest crow-steps',()=>{
 assert.ok(CREST_CROW);
 const data=unpackWaverleyScene(sceneFile),T=createTerrain(terrainFile as unknown as TerrainFile);let dutch=0,plain=0;
 for(const id of OLD_TOWN_GABLETS.ids){const b=data.buildings.find(q=>q.id===id);if(!b)continue;const base=T.rangeUnder(b.outer,4).min,plan=roofPlan({...b,height:waverleyHeight(b).height},base,roofVariety(id));
  const outer=plan.shape==='planes'?withCreases(b.outer,plan.creases):b.outer;
  for(const g of oldTownGablets(id,plan,outer,b.holes,undefined)){if(g.dutch){dutch++;assert.ok(!g.steps);
    const f=new Batch({colored:true}),r=new Batch({colored:true});gablet(f,r,g,plan.at,[1,1,1],[1,1,1]);
    // at the shoulder's top the head is full width, where a straight rake has narrowed to (1 - shoulder) of it
    const t=[-g.n[1],g.n[0]];let ws=0;const ys=g.y+g.height+g.gable*DUTCH_HEAD.shoulder;for(let i=0;i<f.positions.length;i+=3)if(Math.abs(f.positions[i+1]-ys)<1e-6)ws=Math.max(ws,Math.abs((f.positions[i]-g.x)*t[0]+(f.positions[i+2]-g.z)*t[1]));
    assert.ok(ws>g.hw*(1-DUTCH_HEAD.shoulder)+.1,`shoulder ${ws} past the rake ${g.hw*(1-DUTCH_HEAD.shoulder)}`);}
   else if(!g.steps)plain++;}}
 assert.ok(dutch>=3,`${dutch} Dutch heads, ${plain} plain`);
});

test('W27 pass 3: a block\'s faces share one dressing, so its courses run round its corners and across its lots; faces still vary',()=>{
 const pick=(z:number)=>{const s=(z*S.pick)%1;return s<S.share[0]?0:s<S.share[0]+S.share[1]?1:2;};const seen=new Set<number>();
 for(let b=0;b<60;b++){const zs=Array.from({length:12},(_,f)=>facadeAge(`way/${b}`,`way/${b}#${f}`,6)[2]);
  for(const z of zs)assert.ok(z>=0&&z<1);assert.equal(new Set(zs.map(pick)).size,1,`way/${b} one dressing`);seen.add(pick(zs[0]));
  assert.ok(new Set(zs.map(z=>z.toFixed(4))).size>=2,'face ids still differ within a block');}
 assert.equal(seen.size,3,'blocks differ');
});

// pass 4: the window groups (WINDOW_GROUPS) after the far remap
const grp=new Glsl(`vec2 grp( vec2 vMapUv, vec3 vFabricLot, vec3 vFabricAge ) {${(FACADE_WINDOWS_GLSL+WINDOW_GROUPS_GLSL).replace(/#.*\n/g,'')} return fabUv; }`);
const gAt=(u:number,z:number,far:number,y=.5)=>(grp.call('grp',[[u,3.5],[1,1,1],[8,y,z]],{vars:{vViewPosition:[0,0,-far]}}) as number[])[0];
test('W27 pass 4: far off, some blocks set their windows in pairs or threes (WINDOW_GROUPS); near walls and unaged faces keep the map',()=>{
 const kind=new Map<number,number>();
 for(let b=0;b<80;b++){const z=facadeAge(`way/${b}`,`way/${b}#1`,6)[2];
  // the window's centre in each of six bays: where the displayed glass's middle maps back to the map's bay middle (u .5)
  const centres=Array.from({length:6},(_,c)=>{let best=0,d=9;for(let i=0;i<=200;i++){const x=c+i/200,m=gAt(x,z,1000);const e=Math.abs(m-(Math.floor(m)+.5));if(e<d&&Math.floor(m)===c){d=e;best=i/200;}}return best;});
  const gaps=centres.slice(1).map((x,i)=>x+1-centres[i]).map(g=>+g.toFixed(2));kind.set(new Set(gaps).size,(kind.get(new Set(gaps).size)??0)+1);
  for(const u of [.1,2.4,5.7])assert.equal(gAt(u,z,50),u,'a near wall keeps the map');
  assert.equal(gAt(2.4,z,1000,0),2.4,'an unaged face keeps the map');}
 // single blocks: one gap; paired or tripled: two (a narrow gap in the group, a broad pier between groups)
 assert.ok((kind.get(1)??0)>=20&&(kind.get(2)??0)>=20,`blocks by gap count ${[...kind]}`);
 assert.ok(WINDOW_GROUPS.shift<=.15,'the window stays within its bay');
});
test('W27 pass 4: the crest blocks carry attic dormers on the slope toward the panorama (CREST_DORMERS)',()=>{
 const data=unpackWaverleyScene(sceneFile);let n=0;
 for(const id of OLD_TOWN_GABLETS.ids){const b=data.buildings.find(q=>q.id===id);if(!b)continue;const p=roofPlan({...b,height:waverleyHeight(b).height},0,roofVariety(id));
  for(const d of p.frame&&p.frame.w<=.01?p.dormers??[]:[]){n++;const t=CREST_DORMERS.dormer.toward;assert.ok(d.n[0]*t[0]+d.n[1]*t[1]>=CREST_DORMERS.dormer.cos);}}
 assert.ok(n>=8,`${n} crest dormers on sharp ridges`);
});
