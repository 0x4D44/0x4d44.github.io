// Wave 7 fit-out and footbridges (S4, S6; station baseline 8965d8d0 section 2): globes traced as true spheres under a dark metal cap, a
// row of five pendants a span, the trays' second run and risers in a darker galvanised grey, and the footbridges' squarer 2 m X panels
// with larger, rounder deck lamps.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_PAINT,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {clusterPoolAt,globeMaterial,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT,WAVERLEY_GLOBE} from '../src/waverley-furniture.ts';
import {waverleyFootbridges,WAVERLEY_FOOTBRIDGE} from '../src/waverley-footbridges.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8'));
const data=unpackWaverleyScene(json('waverley-scene.json'));
const stationRoof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),tracks=waverleyRailPieces(data);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS),tracks),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const F=WAVERLEY_FURNITURE,G=WAVERLEY_GLOBE,B=WAVERLEY_FOOTBRIDGE,S2=WAVERLEY_STRUCTURE;
const none={trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]};

test('S4 wave 7: each globe is a sphere traced in a box, its outline round at any size, its normal and depth the sphere\'s',()=>{
 const b=waverleyFurnitureBatches({...fp,...none}),gl=b.globes,heads=fp.clusters.flatMap(c=>c.heads);
 assert.equal(gl.triangles,heads.length*12,'a box a globe');
 // each box encloses its sphere (so every eye ray that meets the sphere enters a front face) and carries the centre's x, z in its uv
 const cy=WAVERLEY_LEVELS.platform+F.globeBottom+G.equator,h=G.ball*G.proxy;assert.ok(G.proxy>1&&G.proxy<1.1);
 for(let v=0;v<gl.positions.length/3;v++){const [x,y,z]=gl.positions.slice(v*3,v*3+3),[u,w]=gl.uvs.slice(v*2,v*2+2);
  assert.ok(Math.abs(Math.abs(x-u)-h)<1e-9&&Math.abs(Math.abs(y-cy)-h)<1e-9&&Math.abs(Math.abs(z-w)-h)<1e-9,'a corner of the box round its centre');}
 // the shader: centre to view space per vertex, the ray against the sphere per pixel, a miss discarded, the hit's normal and depth
 const m=globeMaterial(),sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <normal_fragment_maps>\n#include <emissivemap_fragment>',vertexShader:'#include <common>\n#include <project_vertex>'};
 try{
  m.onBeforeCompile(sh as never,undefined as never);
  assert.ok(sh.vertexShader.includes(`vGlobeC = ( modelViewMatrix * vec4( uv.x, ${cy.toFixed(4)}, uv.y, 1.0 ) ).xyz;`));
  assert.ok(sh.fragmentShader.includes(`+ ${(G.ball*G.ball).toFixed(5)};`)&&sh.fragmentShader.includes('if ( globeH < 0.0 ) discard;'));
  assert.match(sh.fragmentShader,/normal = normalize\( globeHit - vGlobeC \);/);assert.match(sh.fragmentShader,/gl_FragDepth = /);
  // the fragment shader declares the projection it uses (the first capture's compile error: 'projectionMatrix' undeclared)
  assert.ok(sh.fragmentShader.indexOf('uniform mat4 projectionMatrix;')<sh.fragmentShader.indexOf('projectionMatrix * vec4( globeHit'));
  assert.ok(sh.fragmentShader.indexOf('float globeShoulder')<sh.fragmentShader.indexOf('mix( 1.0, '+G.nightTop.toFixed(2)+', globeShoulder )'),'graded by the hit\'s height');
 }finally{m.dispose();}
});

test('S4 wave 7: a dark metal cap over each globe, narrower than the globe, round the rod (R-wv1-b2)',()=>{
 const o=waverleyFurnitureBatches({...fp,...none}).overhead,top=WAVERLEY_LEVELS.platform+F.globeBottom+G.equator+G.ball,dark=(c:number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2]<.1;
 const [hx,hz]=fp.clusters[0].heads[0];let rim=0,crown=0;
 for(let v=0;v<o.positions.length/3;v++){const [x,y,z]=o.positions.slice(v*3,v*3+3),r=Math.hypot(x-hx,z-hz);if(r>.3)continue;
  if(Math.abs(y-(top-G.capDrop))<1e-9&&Math.abs(r-G.capRim)<1e-9){rim++;assert.ok(dark(o.colors.slice(v*3,v*3+3)),'dark metal');}
  if(Math.abs(y-(top+G.capRise))<1e-9&&Math.abs(r-G.capTop)<1e-9)crown++;}
 assert.ok(rim>=G.capSides&&crown>=G.capSides,`${rim} rim and ${crown} crown corners`);
 // the skirt sits on the glass: just proud of the sphere at its rim's height, and narrower than the globe
 const r=Math.sqrt(G.ball**2-(G.ball-G.capDrop)**2);assert.ok(G.capRim>=r&&G.capRim<r+.01&&G.capRim<G.ball);
});

test('S4 wave 7: a row of pendants spaced along each span\'s tray (R-wv1-b2), the old cluster only by a footbridge',()=>{
 const S=WAVERLEY_STRUCTURE;let rows=0;
 for(const c of fp.clusters){
  assert.equal(c.heads.length,F.clusterCount);const d:Pt=[Math.sin(c.rotY),Math.cos(c.rotY)],s=c.heads.map(h=>(h[0]-c.x)*d[0]+(h[1]-c.z)*d[1]).sort((p,q)=>p-q);
  if(Math.abs(s[1]-s[0]-F.rowGap)>1e-9)continue;rows++;
  s.forEach((v,k)=>assert.ok(Math.abs(v-(k-(F.clusterCount-1)/2)*F.rowGap)<1e-9,`pendant ${k} at ${v.toFixed(2)} m along`));
  // inside the tray: the span less the capitals and the tray's end gap
  const span=plan.spans.find(([a,b])=>Math.hypot((a[0]+b[0])/2-c.x,(a[1]+b[1])/2-c.z)<.01);
  if(span)assert.ok((F.clusterCount-1)/2*F.rowGap+S.capitalRadius+F.trayEnd<Math.hypot(span[1][0]-span[0][0],span[1][1]-span[0][1])/2);
 }
 // pass 2 (fit-out p1 score: "dense strings of identical white balls"): no more than three a span, at least 3 m apart
 assert.ok(F.clusterCount<=3&&F.rowGap>=3);
 assert.ok(rows>=.85*fp.clusters.length,`${rows} rows of ${fp.clusters.length}`);
 // its pools: one under each globe, dimmer between two, dark beside the row
 const c=fp.clusters.find(q=>q.heads.length===F.clusterCount)!,[h0,h1]=[c.heads[0],c.heads[1]],mid:Pt=[(h0[0]+h1[0])/2,(h0[1]+h1[1])/2];
 assert.ok(clusterPoolAt(fp.clusters,mid[0],mid[1])<.8*clusterPoolAt(fp.clusters,h1[0],h1[1]),'a pool a globe, not one strip');
});

test('S4 wave 7: a second, narrower tray run beside each tray, turning up in light risers to the girder, in a darker galvanised grey (R-wv1-b3)',()=>{
 // pass 4 (fit-out p3 score): straight (the jog read as a floating cranked drop), clear of the column heads, its ends meeting steel in
 // slim light risers (the dark-mapped risers read as black open boxes)
 const {trays,overhead}=waverleyFurnitureBatches({...fp,clusters:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]});
 // a tray shorter than run2Min has none (on a 2 m tray it ended beside the capitals)
 const n=fp.trays.filter(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])>=F.run2Min).length,P=trays.positions,N=trays.normals,O=overhead.positions,ON=overhead.normals,underGirder=WAVERLEY_STRUCTURE.platformGirderTop-WAVERLEY_STRUCTURE.platformGirderDepth;
 const clear=(x:number,z:number)=>Math.min(...plan.columns.map(c=>Math.hypot(c.x-x,c.z-z)))>=S2.capitalRadius+1.2;
 let second=0;
 // Re-pinned wave 8 pass 3: the risers' ladder skins (4 quads a second run) follow the second runs in the batch; stop before them.
 for(let v=fp.trays.length*4;v<fp.trays.length*4+n*4;v+=4){second++;for(let j=0;j<4;j++){assert.ok(Math.abs(P[(v+j)*3+1]-F.trayBottom-F.run2Rise)<1e-9);assert.ok(clear(P[(v+j)*3],P[(v+j)*3+2]),'second run clear of a capital');}assert.equal(N[v*3+1],1);}
 assert.equal(second,n,'one straight piece a tray');
 // risers in the ironwork's draw, light galvanised by vertex colour, lit from above, both faces, from the run's lip to the girder's underside
 // Re-pinned wave 14 (deliberately; station baseline 7f37b527, S4 item 2, both scorers: the riser read as a perforated square panel beside
 // the run in wv-platform-11-east, x 600-628, y 70-125): no riser panel; each end of the run hangs on a stay rod from its inner lip
 // (half the lip up) to the girder's underside, clear of the capitals.
 let top=0,stay=0;const rc=WAVERLEY_FURNITURE_PAINT.riser,lum=.2126*(rc>>16)+.7152*((rc>>8)&255)+.0722*(rc&255),tc=WAVERLEY_FURNITURE_PAINT.tray;
 for(let i=0;i<O.length;i+=3)if(Math.abs(O[i+1]-underGirder)<1e-9&&ON[i+1]===1)top++;
 assert.equal(top,0,'no riser panel at the girder');
 for(let i=0;i<O.length;i+=3)if(Math.abs(O[i+1]-(F.trayBottom+F.run2Rise+F.trayLip/2))<1e-9){stay++;assert.ok(clear(O[i],O[i+2]),'stay clear of a capital');}
 assert.equal(stay,n*2*4*2,'two stays a run, four faces, two corners at the foot');
 assert.ok(lum>=.2126*(tc>>16)+.7152*((tc>>8)&255)+.0722*(tc&255),'the tray\'s tone or lighter');
 assert.ok(F.trayBottom+F.run2Rise+F.trayLip<underGirder&&F.run2Offset-F.run2Width/2>=F.trayWidth/2-1e-9,'beside the first, under the girder');
 let lip=0;for(let i=0;i<O.length;i+=3)if(Math.abs(O[i+1]-(F.trayBottom+F.run2Rise+F.trayLip))<1e-9&&ON[i+1]!==1)lip++;assert.equal(lip,2*second,'its outer lip');
 // Re-pinned wave 11 (deliberately; station baseline 50760dd3, S4 item 2: the darker grey rendered near-black ladders where R-wv1-b3's
 // trays are pale galvanised mesh): paler than the wave-6 0xaa, still under the white steel (waverley-fitout-w5.test.ts: under 0xc0).
 assert.ok((WAVERLEY_FURNITURE_PAINT.tray>>16)>=0xaa,'paler than the wave-6 0xaa');
});

test('S6 wave 7: near-square X panels (R-wv1-d), the deck lamps a pendant\'s size, outside the lattice, one every three panels',()=>{
 // pass 2 (fit-out p1 score, S6 item 3: "deepen the X-panel proportion"): 1.7 m panels to the 1.6 m girder
 assert.ok(B.panel/B.girder<=1.1&&B.panel/B.girder>=.95,`panel ${B.panel} m to a ${B.girder} m girder`);
 assert.ok(Math.abs(B.deckLampEvery-3*B.panel)<1e-9&&B.globe>=G.ball&&B.lampSides>=6);
 // each globe clear of the chord's inner face and of the balustrade
 // pass 2: each globe hangs outside the girder line, clear of the chord, so a platform eye sees all of it
 assert.ok(B.lampOut-B.globe>=B.chord/2-1e-9);
 const fb=waverleyFootbridges({data,ground:{rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})}} as never).plan;
 assert.ok(fb.deckLamps.length>=30,`${fb.deckLamps.length} deck lamps`);
});

test('S4 wave 7 pass 2: the benches are dark metal (R-wv1-b2), not pale slats',()=>{
 const c=WAVERLEY_PAINT.bench,l=.2126*(c>>16)+.7152*((c>>8)&255)+.0722*(c&255);assert.ok(l<110,`bench luma ${l.toFixed(0)}`);
 assert.ok(WAVERLEY_PAINT.screen<0x303030,'the frames\' near-black');
});
