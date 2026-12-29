// Wave 24, platforms and furniture (station baselines 915006f2 s1 and s2, S3 and S4; the s2 file's guidance-strip break).
import {WAVERLEY_W55_EDGE} from '../src/waverley-lineside-w55.ts';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import * as THREE from 'three';
import {addFlagWear,waverleyBenchesClearOfGuide,waverleyBinsAndHelpPoints,waverleyCessGrime,waverleyCessMaterial,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W5_COLOURS,WAVERLEY_W8_GUIDE,WAVERLEY_W24_FURNITURE,WAVERLEY_W24_PLATFORM,WAVERLEY_W26_PAVING} from '../src/waverley-station-structure.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
type P2=[number,number];
const inQuad=(p:P2,q:P2[])=>{let s=0;for(let i=0;i<q.length;i++){const a=q[i]!,b=q[(i+1)%q.length]!,c=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);if(Math.abs(c)<1e-9)continue;if(s===0)s=Math.sign(c);else if(Math.sign(c)!==s)return false;}return true;};

test('W24 S3: the guidance strip runs on unbroken round a corner of its edge; a column far down the old line does not cut its end',()=>{
 // s2 (915006f2, section "guidance strip break"): wv-platform-5-west x 752-822, y 718-748, the strip stopped 0.27 m short of the
 // corner at (286.7, -49.1) and the next piece began on it, so it read as a break and a jog. The cut came from a column 23 m on down the
 // first edge's line (263.83, -46.28), which the second edge bends away from: a column past a piece's end was measured to the line run on.
 const g=waverleyStructureBatches(plan,{detail:true}).guide,P=g.positions,quads:P2[][]=[];
 for(let i=0;i+3<g.count;i+=4)quads.push([0,1,2,3].map(j=>[P[3*(i+j)]!,P[3*(i+j)+2]!] as P2));
 const G=WAVERLEY_W8_GUIDE,mid=(G.band[0]+G.band[1])/2,c:P2=[286.7,-49.1],e1:P2=[334.8,-59.2],e2:P2=[216.2,-30.9];
 const n=(a:P2,b:P2):P2=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l];},n1=n(e1,c),n2=n(c,e2);
 const inward=n1[1]<0?1:-1;// platform 5's track edge here faces north; the strip lies south of it (z falls)
 for(const [a,b,nn]of [[e1,c,n1],[c,e2,n2]] as [P2,P2,P2][]){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u:P2=[(b[0]-a[0])/l,(b[1]-a[1])/l];
  for(const s of [-.6,-.3,-.15,-.05,.05,.15,.3,.6]){const base=s<0?b:a;if((s<0)!==(base===b))continue;
   const p:P2=[base[0]+u[0]*s+nn[0]*mid*inward,base[1]+u[1]*s+nn[1]*mid*inward];
   assert.ok(quads.some(q=>inQuad(p,q)),`strip covers ${p.map(v=>v.toFixed(2))} (${s} m from the corner)`);}}
});

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};

test('W24 S3: the coper\'s top and the nosing\'s top one crisp pale tone; the nosing\'s face stays dark (W5)',()=>{
 const {edges,lip}=waverleyStructureBatches(plan,{detail:true}),c=new THREE.Color(WAVERLEY_W24_PLATFORM.coper),nose=new THREE.Color(WAVERLEY_W5_COLOURS.nosing);
 const is=(b:{colors:number[]},i:number,k:THREE.Color)=>Math.abs(b.colors[i*3]!-k.r)<1e-6&&Math.abs(b.colors[i*3+1]!-k.g)<1e-6&&Math.abs(b.colors[i*3+2]!-k.b)<1e-6;
 // re-pinned 2026-12-29 (Waverley wave 55, the owner's photo-wins ruling: ramp tone): copers on the open west and down the ramps
 // are worn stone, so a corner is the pale tone exactly, or that tone worn by WAVERLEY_W55_EDGE's own factors and nothing else
 const E=WAVERLEY_W55_EDGE,[lo,hi]=E.piece.tone,worn=(i:number)=>{const at=(k:readonly number[])=>[0,1,2].map(j=>edges.colors[i*3+j]!/([c.r,c.g,c.b][j]!*k[j]!)),
  one=(t:number[],a:number,b:number)=>t.every(v=>Math.abs(v-t[0]!)<1e-5)&&t[0]!>a-1e-5&&t[0]!<b+1e-5;return one(at(E.stone.level),1,1)||one(at(E.stone.ramp),Math.min(lo,1),Math.max(hi,1));};
 // the covered station (x from E.west to the east ramps at 250) keeps every coper the one pale tone
 let top=0,old=0,other=0,covered=0;for(let i=0;i<edges.colors.length/3;i++)if(is(edges,i,c))top++;else{const x=edges.positions[i*3]!;if(x>=E.west&&x<250)covered++;if(worn(i))old++;else other++;}
 assert.ok(top>300&&covered===0&&other===0,`${top} coper corners the one pale tone, ${old} worn (${covered} of them in the covered station, ${other} others)`);
 let lipTop=0,lipNose=0;for(let i=0;i<lip.colors.length/3;i++){if(is(lip,i,c))lipTop++;else if(is(lip,i,nose))lipNose++;}
 assert.ok(lipTop>0&&lipNose===2*lipTop,`the lip: ${lipTop} pale top corners, ${lipNose} dark`);
 assert.ok(c.getHSL({h:0,s:0,l:0}).l>new THREE.Color(0xbebdb7).getHSL({h:0,s:0,l:0}).l,'paler than wave 7\'s grey coper');
});

test('W24 S3: a brake-dusted cess along every platform face, from the wall\'s foot across the near rail, over the sleepers',()=>{
 const C=WAVERLEY_W24_PLATFORM.cess,tracks=waverleyRailPieces(data),b=waverleyCessGrime(plan,tracks),P=b.positions;
 assert.ok(b.triangles>200&&b.triangles<900,`${b.triangles} triangles`);
 const segD=(p:P2,a:P2,c:P2)=>{const dx=c[0]-a[0],dz=c[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 for(let v=0;v<b.count;v++){assert.ok(Math.abs(P[3*v+1]!-(WAVERLEY_LEVELS.ground+C.lift))<1e-9);assert.ok(P[3*v+1]!>-.1&&P[3*v+1]!<0,'over the sleepers, under the rail heads');}
 // the outer corners (the quads' third and fourth) stop `inside` short of every track's centre line, within the piece fit
 let worst=Infinity;for(let q=0;q<b.count;q+=8)for(const k of [6,7]){const p:P2=[P[3*(q+k)]!,P[3*(q+k)+2]!];worst=Math.min(worst,Math.min(...tracks.map(([a,c])=>segD(p,a,c))));}
 assert.ok(worst>=C.inside-C.fit-1e-6,`nearest track centre ${worst.toFixed(3)} m from the band`);
 // brown and dark at the wall, lighter at the rail
 // pass 2: multiply factors, brown, darker at the wall, white (no change) at the outer line, so the trackbed shows through with no edge
 const f=new THREE.Color(C.face),o=new THREE.Color(C.out),g=new THREE.Color(C.edge);assert.ok(f.r>f.b&&o.r>o.b&&f.r<o.r&&g.r===1&&g.g===1&&g.b===1&&f.g>.15,'brown factors, none black, white at the edge');
 const mt=waverleyCessMaterial();assert.equal(mt.blending,THREE.CustomBlending);assert.equal(mt.blendSrc,THREE.ZeroFactor);assert.equal(mt.blendDst,THREE.SrcColorFactor);
 assert.ok(mt.transparent&&!mt.depthWrite&&!mt.fog&&!mt.toneMapped&&mt.vertexColors,'a multiply over the drawn trackbed, so lit as it is');
 // and it is drawn: wv-platform-5-west's near trackbed (x 250-640, y 440-800) at (286.5, -48.8), 0.3 m off the face
 let hit=false;for(let q=0;q<b.count;q+=4)if(inQuad([286.2,-48.6],[0,1,2,3].map(j=>[P[3*(q+j)]!,P[3*(q+j)+2]!] as P2)))hit=true;assert.ok(hit,'under the coper by the platform-5-west eye');
});

test('W24 S3 p2: wear along the walking line as an even darkening plus worn whole flags; no world-noise mottle (it read as cloud blotches)',()=>{
 const K=WAVERLEY_W24_PLATFORM.walk,m=new THREE.MeshLambertMaterial();addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader;
 // Re-pinned wave 26 (deliberately; station baselines f3184577, S3 item 1: the worn whole flags read as "large flags alternate light and
 // dark"; R-wv1-b2: a darker worn line 1-2 m in from the tactile strip): the walking line is WAVERLEY_W26_PAVING.walk, one narrower,
 // darker even band (1.9-3.5 m, .2 since w26 pass 5: "a clear darker band") and the worn whole flags in it are withdrawn (waverley-w26-platforms.test.ts pins both); same tolerances.
 const W26=WAVERLEY_W26_PAVING.walk;
 // Re-pinned wave 27 (deliberately; station baselines 1abe832f, S3 item 1: the band beside the guidance strip "a hard-edged painted
 // stripe with pale streaks beside it"; R-wv1-b2: a soft, narrow, irregular scuff): the line is WAVERLEY_W27_PAVING.walk, centred on
 // the strip and broken along it (waverley-w27-platforms.test.ts pins it); the even soft band and its darkness bound kept, same tolerance.
 assert.match(fs,/float walkBand = smoothstep\(1\.7000, 2\.1000, walkD\) \* \(1\.0 - smoothstep\(2\.5000, 3\.0000, walkD\)\);/);
 assert.match(fs,/diffuseColor\.rgb \*= \(1\.0 - 0\.1800 \* walkWear\)/);
 assert.ok(!/walkN\b|141\.7/.test(fs),'the p1 mottle noise is gone');
 assert.doesNotMatch(fs,/\* slabWorn\)[^\n]*slabNear \* waverleyWalk\);/,'no worn whole flags (wave 26)');
 assert.ok(K.dark<=.1&&K.flag<=.15&&W26.dark<=.22&&W26.flag===0);
 const n=new THREE.MeshLambertMaterial();addFlagWear(n);const fn=compile(n).fragmentShader;assert.ok(!fn.includes('walkWear')&&fn.includes('float waverleyWalk = 0.0;'),'no walking line without edges');
});

test('W24 S4: litter bins and help points beside the benches, clear of columns and the train envelope; benches slatted',()=>{
 const F=WAVERLEY_W24_FURNITURE,S=WAVERLEY_STRUCTURE,benches=waverleyBenchesClearOfGuide(plan),items=waverleyBinsAndHelpPoints(plan,benches);
 const bins=items.filter(i=>i.kind==='bin'),help=items.filter(i=>i.kind==='help');
 assert.ok(bins.length>=8&&help.length>=4,`${bins.length} bins, ${help.length} help points`);
 const tracks=plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='track'&&e.length>1e-6));
 const segD=(p:P2,a:P2,c:P2)=>{const dx=c[0]-a[0],dz=c[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
 for(const i of items){const p:P2=[i.x,i.z];assert.ok(Math.min(...tracks.map(e=>segD(p,e.a,e.b)))>=F.envelope,'outside the envelope');
  assert.ok(plan.columns.filter(c=>!c.ghost).every(c=>Math.hypot(c.x-i.x,c.z-i.z)>=S.pedestalRadius+S.plinthOut+F.clear),'clear of the pedestals');
  assert.ok(benches.some(b=>Math.hypot(b.x-i.x,b.z-i.z)<S.benchLength/2+1.4),'by a bench');
  assert.ok(F.eyes.every(e=>Math.hypot(e[0]-i.x,e[1]-i.z)>=F.eyeClear),'out of every frozen platform eye\'s near field (p2: a bin under wv-roof-underside)');
  assert.ok(benches.every(b=>Math.hypot(b.x-i.x,b.z-i.z)>=S.benchLength/2+.6),'a clear gap to the bench end');}
 // the keep-out eyes are the frozen cameras' own
 const cams=JSON.parse(readFileSync(new URL('../../tools/tests/frozen-waverley-cameras.json',import.meta.url),'utf8')) as Record<string,{pos:number[]}>;
 for(const [k,e]of ['wv-platform-11-east','wv-platform-5-west','wv-roof-underside','wv-north-bridge-side','wv-platform-signal','wv-footbridge-p11'].entries())assert.deepEqual([cams[e]!.pos[0],cams[e]!.pos[2]],[...F.eyes[k]!]);
 // drawn: the bins' green body and the help points' blue panel in the fittings
 const {fittings}=waverleyStructureBatches(plan,{detail:true}),has=(hex:number)=>{const k=new THREE.Color(hex);let n=0;for(let i=0;i<fittings.colors.length/3;i++)if(Math.abs(fittings.colors[i*3]!-k.r)<1e-6&&Math.abs(fittings.colors[i*3+1]!-k.g)<1e-6&&Math.abs(fittings.colors[i*3+2]!-k.b)<1e-6)n++;return n;};
 assert.ok(has(F.help.face)>=help.length*8,'help panels');
 // the bench: six slats or more across the seat with a gap of 3 cm or more between, five back slats raking back
 const B=F.bench;assert.ok(B.seat>=6&&(S.benchDepth-B.seat*B.slat)/(B.seat-1)>=.03&&B.back>=5&&B.rake>0);
});
