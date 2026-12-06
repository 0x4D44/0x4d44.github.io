// Wave 22 city C3 (Princes Street Gardens): the path shrubs grounded, fewer and more varied belt crowns, slimmer darker trunks, the
// undergrowth painted a texel a patch, and the Castle's floating part left out (waverley-city-ground.ts, waverley-city-trees.ts, waverley-city.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as G from '../src/waverley-city-ground.ts';
import * as TR from '../src/waverley-city-trees.ts';
import * as C from '../src/waverley-city.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
test.after(()=>scene.dispose());
const trees=G.placeTrees(T,new G.Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const inBox=(t:{x:number;z:number},b:readonly number[])=>t.x>=b[0]&&t.x<=b[1]&&t.z>=b[2]&&t.z<=b[3];
const castle=()=>{const c=new THREE.PerspectiveCamera(45,1280/800,.1,5000);c.position.set(-600,12.4,30);c.lookAt(-595,80,372);c.updateMatrixWorld();return c;};
const px=(c:THREE.Camera,x:number,y:number,z:number)=>{const v=new THREE.Vector3(x,y,z).project(c);return [(v.x+1)*640,(1-v.y)*400];};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W22 C3: no path-band shrubs hang over the rock-foot bank (castle view x 735-880, y 585-605); the rest are foliage to the ground',()=>{
 const cam=castle(),band=trees.filter(t=>t.kind==='scrub'&&!t.hung&&!t.tone);
 // MEASURED on d2579a64: eight path-band shrubs (SHRUB_BAND) on ground 7.9-8.8 m at z 258 stood in this box
 const row=band.filter(t=>{const [sx,sy]=px(cam,t.x,t.y+t.height/2,t.z);return sx>=735&&sx<=880&&sy>=585&&sy<=605;});
 assert.equal(row.length,0,`${row.length} path shrubs in the box`);
 const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
 const ring=G.LANDUSE.areas.grass.find(rs=>pip(...G.GARDEN_BANK.at,rs[0]))![0],onBank=band.filter(t=>pip(t.x,t.z,ring)&&t.height>=G.SHRUB_BAND.size[0]&&t.crown>t.height*(G.SHRUB_BAND.spread+G.CROWN_SPREAD.scrub)/2); // the band's broad shrubs (SHRUB_BAND.spread), not the bank's gorse fill
 assert.ok(onBank.length>=20,`${onBank.length} band shrubs kept on the bank`);assert.ok(onBank.every(t=>t.full),'every one full to the ground');
});

test('W22 C3: the belt thinner and varied on the left and in the foreground; before the crag it keeps its cover',()=>{
 const H=(G as unknown as {ROCK_FOOT_THIN?:typeof G.ROCK_FOOT_THIN}).ROCK_FOOT_THIN;assert.ok(H,'ROCK_FOOT_THIN');
 const belt=trees.filter(t=>t.kind==='wood'&&t.hung&&inBox(t,G.ROCK_FOOT.box)),open=belt.filter(t=>t.x>H.west||t.y<H.low);
 // MEASURED (Node) with the thinning off: 198 belt trees, 93 of them on the left or the low ground
 // re-pinned W31 (deliberate): 40-62 to 20-62, the open belt's crowns gathered into park trees (BELT_CANOPY; MEASURED, Node: 25 left)
 assert.ok(open.length>=20&&open.length<=62,`${open.length} belt trees left on the left and low ground`);
 const hs=open.map(t=>t.height),mean=hs.reduce((s,h)=>s+h,0)/hs.length,sd=Math.sqrt(hs.reduce((s,h)=>s+(h-mean)**2,0)/hs.length);
 assert.ok(sd>=2,`height spread ${sd.toFixed(2)} m`);
 // pass 2 (landing scorer, G/scores/waverley-w22-gardens-p1-cmp-score.md: the thinning bared the crag, C1 and C6 down): the crowns'
 // share of the scorer's boxes, sight lines from the castle eye, at BASE's or over (MEASURED on d2579a64: 0.58, 0.42, 0.62)
 const depth=(t:G.Tree)=>(t.full?G.CALTON_CREST.depth:G.crownDepth(t.kind))*t.height,near=trees.filter(t=>t.x>-780&&t.x<-500&&t.z>150&&t.z<360),cam=castle();cam.updateProjectionMatrix();
 const screened=(box:readonly number[])=>{let hit=0,n=0;for(let y=box[2];y<=box[3];y+=10)for(let x=box[0];x<=box[1];x+=10){const d=new THREE.Vector3(x/640-1,1-y/400,.5).unproject(cam).sub(cam.position).normalize();
  let ground=false,met=false;for(let s=150;s<400;s+=.5){const q=cam.position.clone().addScaledVector(d,s);if(T.heightAt(q.x,q.z)>q.y){ground=true;break;}if(near.some(t=>{const ch=depth(t),cy=t.y+t.height-ch;return ((q.x-t.x)/(.8*t.crown))**2+((q.z-t.z)/(.8*t.crown))**2+((q.y-cy)/(.8*ch))**2<1;})){met=true;break;}}
  if(ground||met){n++;if(met)hit++;}}return hit/n;};
 for(const [box,base] of [[[960,1180,460,545],.58],[[600,1000,420,520],.42],[[860,1000,460,540],.62]] as const){const s=screened(box);assert.ok(s>=base-.015,`${s.toFixed(2)} of x ${box[0]}-${box[1]}, y ${box[2]}-${box[3]} screened`);}
});

test('W22 C3: the trunks slimmer and darker',()=>{
 assert.ok(2*TR.trunkRadius(10)>=.5&&2*TR.trunkRadius(14)<=.75,`${(2*TR.trunkRadius(14)).toFixed(2)} m at 14 m`);
 // the two common barks under their wave-8 tones (.34,.3,.26 and .46,.43,.38, sRGB)
 assert.ok(lum(TR.BARK_PALETTE[0].rgb)<lum([.34,.3,.26])-.05&&lum(TR.BARK_PALETTE[1].rgb)<lum([.46,.43,.38])-.05,'darker');
 assert.ok(TR.BARK_PALETTE.slice(0,2).every(b=>b.rgb[0]>b.rgb[2]),'warm, not violet');
});

test('W22 C3: the undergrowth paint is a texel a patch, so no 2 m grid',()=>{
 const U=G.BANK_UNDERGROWTH as unknown as {cell?:number};
 const ext=G.LANDUSE.extent,texel=(ext.x1-ext.x0)/G.CANVAS_WIDTH;
 assert.ok(U.cell&&U.cell<=texel*1.05,`${U.cell} m patch on a ${texel.toFixed(3)} m texel`);
 // and the shrub masses in full on the bank's 34-36 degrees (normal y 0.81-0.83), none on the lawn under 26
 const D=G.BANK_UNDERGROWTH.detail as unknown as {gate?:readonly number[]};assert.ok(D.gate&&D.gate[0]<=Math.cos(38*Math.PI/180)+.01&&D.gate[1]<=Math.cos(26*Math.PI/180)+.01&&D.gate[1]>D.gate[0],'the gate');
});

test('W22 C1 check: the Castle part that hung over its carrier is left out, and only it',()=>{
 const ids=(C as unknown as {FLOATING_PART_IDS?:readonly string[]}).FLOATING_PART_IDS;assert.ok(ids,'FLOATING_PART_IDS');
 assert.ok(C.WAVERLEY_CITY_OMIT_IDS.includes('way/934778543'));
 const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
 const ctr=(r:readonly (readonly number[])[])=>[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length] as [number,number];
 // a raised Castle part whose foot (its own lowest ground + min_height) stands over 5 m above the top of every part that carries it
 const floating=data.buildings.filter(b=>b.minHeight>0&&C.inCastle(ctr(b.outer))).filter(b=>{const c=ctr(b.outer),foot=T.rangeUnder(b.outer,4).min+b.minHeight;
  const carriers=data.buildings.filter(q=>q!==b&&q.minHeight<b.minHeight&&pip(c[0],c[1],q.outer));
  return carriers.length>0&&carriers.every(q=>T.rangeUnder(q.outer,4).min+q.height<foot-5);}).map(b=>b.id);
 assert.deepEqual(floating,[...ids]);
});

test('W22 C3: the East gardens\' paths are drawn from their mapped lines, narrow and dark, in the cover\'s program',()=>{
 const P=(G as unknown as {GARDEN_PATHS?:typeof G.GARDEN_PATHS}).GARDEN_PATHS;assert.ok(P,'GARDEN_PATHS');
 const segs=G.gardenPathSegments();
 // MEASURED (Node raycast from the Scott eye): the near band, x 0-1000, y 640-770, is the mapped path from (-308, 22) to (-204, -4)
 // re-pinned W27 (deliberately; both city baselines on 1abe832f: the near path's "hard angular kink", R-wv3-b's smooth curve): the
 // joints near the Scott eye are rounded (GARDEN_PATH_CURVE), so the near path's segment runs from (-308, 22) toward (-204, -4) and
 // stops short of it by at most the curve's radius; same mapped line otherwise
 // W35 re-pin (deliberate; both city baselines on 27fa62cf: the Scott path "ends in a point" at the lawn's crest): the branch now leaves
 // the near path on this same mapped line at SCOTT_PATH_BRANCH.from, 13 m short of (-204, -4), so the segment may end there instead
 assert.ok(segs.some(([ax,az,bx,bz])=>ax===-308&&az===22&&(Math.hypot(bx+204,bz+4)<=G.GARDEN_PATH_CURVE.radius+1e-6||Math.hypot(bx-G.SCOTT_PATH_BRANCH.from[0],bz-G.SCOTT_PATH_BRANCH.from[1])<1e-6)&&Math.abs((bz-az)*(-204-ax)-(bx-ax)*(-4-az))<1e-6*Math.hypot(104,26)*Math.hypot(bx-ax,bz-az)+1e-6),'the near path');
 // re-pinned W27 pass 2 (deliberate): 64 to 96, the far corner by the Scott view rounded (GARDEN_PATH_CURVE reach 115, steps 3: 84);
 // the program's loop now runs only inside the segments' own box, so the cost is the gardens' pixels alone
 // W31 re-pin (deliberate): 96 to 100, the Scott view's path branch (SCOTT_PATH_BRANCH, 4 pieces) so the near path curves on out of the frame
 assert.ok(segs.length>=30&&segs.length<=100,`${segs.length} segments`);
 assert.ok(2*P.half<P.width,'narrower than the painted band');
 const path=new THREE.Color(G.GROUND_COLOURS.path).convertLinearToSRGB();assert.ok(lum(P.tone)<lum([path.r,path.g,path.b])-.03,'darker than the painted path (both sRGB)');
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,m=cover.material as THREE.Material;
 const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{} as Record<string,{value:unknown}>};m.onBeforeCompile(sh as never,undefined as never);
 assert.ok(sh.fragmentShader.includes(`uniform vec4 uGardenPaths[ ${segs.length} ];`)&&(sh.uniforms.uGardenPaths?.value as unknown[]).length===segs.length,'the segments in the program');
 assert.ok(sh.fragmentShader.includes(`smoothstep( ${P.half.toFixed(3)} - gpW, ${P.half.toFixed(3)} + gpW, gpD )`),'the edge a pixel wide');
 assert.ok(sh.fragmentShader.includes('crispLawn *= 1.0 - gpOn;'),'no lawn stripes on the path');
});
