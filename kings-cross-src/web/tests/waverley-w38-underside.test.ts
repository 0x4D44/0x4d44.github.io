// Wave 38, S2 (both 37a7706a station baselines): the roof's edge at North Bridge's cut closed by a valance and struts, the gutter
// girders' ends housed in stone piers on the gable wall, and the plate girders' bearing shoes in the girder's paint, not a pale block.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {gableWallBatches,roofHeight,w38PierNight,WAVERLEY_W11_ARCADE_RELIEF,WAVERLEY_W35_CORBEL,WAVERLEY_W38_PIER} from '../src/waverley-roof.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyRailPieces,waverleyStationPlan,waverleyW35GirderEnd,waverleyW38Shoe,WAVERLEY_STRUCTURE,WAVERLEY_W8_IRON_UV,WAVERLEY_W29_CUT_SCREEN,WAVERLEY_W38_CUT_VALANCE,WAVERLEY_W39_VALANCE} from '../src/waverley-station-structure.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {rgb} from '../src/materials.ts';

const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
const roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID))!;
let built:ReturnType<typeof buildWaverleyScene>|null=null;
const scene=()=>{if(!built){built=buildWaverleyScene({lighting:false} as never);built.group.updateMatrixWorld(true);}return built;};
test.after(()=>built?.dispose());
const camera=(pos:[number,number,number],target:[number,number,number],fov:number)=>{const c=new THREE.PerspectiveCamera(fov,1280/800,.1,5000);c.position.set(...pos);c.lookAt(...target);c.updateMatrixWorld(true);return c;};
/** The first mesh a ray from `cam` through (x, y) of 1280 x 800 meets, and its vertex colour there. */
const hitAt=(cam:THREE.Camera,x:number,y:number)=>{const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(x/640-1,1-y/400),cam);
 const h=rc.intersectObject(scene().group,true).find(h=>(h.object as THREE.Mesh).isMesh)!;const col=(h.object as THREE.Mesh).geometry.getAttribute('color');
 return {name:h.object.name,color:col&&h.face?[col.getX(h.face.a),col.getY(h.face.a),col.getZ(h.face.a)]:null,point:h.point,uv:h.uv};};
const near=(c:number[]|null,w:readonly number[])=>!!c&&c.every((v,i)=>Math.abs(v-w[i]!)<1e-3);

test('W38 S2 item 1: from wv-platform-signal, under the glass edge east of North Bridge\'s cut, the eye meets the valance, not the glass',()=>{
 const cam=camera([119,2.515,5],[141.29,3.5,4.47],45),paint=rgb(0xd8e3f4),V=WAVERLEY_W38_CUT_VALANCE;
 // points on the cut edge itself (W33's verge line is 0.09 m inside it), half the valance's depth under the glass, on the slope x 139-143
 const edge=WAVERLEY_ROOF_CUTOUTS.flatMap(c=>c.map((a,i)=>[a,c[(i+1)%c.length]!] as const)).find(([a,b])=>Math.min(a[0],b[0])<139&&Math.max(a[0],b[0])>143&&(b[1]-a[1])/(b[0]-a[0])>0)!;
 assert.ok(edge,'the bridge\'s east flank');
 let n=0;for(const x of [139.2,140,141,142,142.8]){const [a,b]=edge,z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]),y=Math.max(WAVERLEY_W29_CUT_SCREEN.top,roofHeight(x)-V.depth)/2+roofHeight(x)/2;
  const s=new THREE.Vector3(x-.05,y,z).project(cam),px=(s.x+1)*640,py=(1-s.y)*400;if(px<0||px>1280||py<0||py>800)continue;n++;
  const h=hitAt(cam,px,py);assert.equal(h.name,'waverley-roof-ironwork',`(${px.toFixed(0)}, ${py.toFixed(0)}) meets ${h.name}`);assert.ok(near(h.color,paint),`(${px.toFixed(0)}, ${py.toFixed(0)}) the valance's paint (the white iron, pass 2), ${h.color}`);
  // Re-pinned wave 39 (deliberately: both 0cbce0ad baselines name the web shading's grime and soot on this plate as a smeared, streaky
  // texture, so the valance takes its own class, WAVERLEY_W39_VALANCE: plain paint with crisp joints, still the ironwork's draw and paint).
  assert.ok(h.uv&&Math.floor(h.uv.y)===WAVERLEY_W39_VALANCE.cls&&(WAVERLEY_W39_VALANCE.cls as number)!==WAVERLEY_W8_IRON_UV.web,`the valance's own plate UV (wave 39), ${h.uv?.toArray()}`);}
 assert.ok(n>=4,`${n} points in frame`);
 assert.ok(V.depth>=.8&&V.depth<=1.2&&V.post>=3,'a deep plate, sparse struts');
});

test('W38 S2 item 2: every corbel under a girder on the gable wall rises as a pier to the girders\' top, under the glass and the coping',()=>{
 const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),c=gableWallBatches(roof.outer,waverleyRailPieces(data),WAVERLEY_ROOF_CUTOUTS).corbels.positions;
 const top=WAVERLEY_W38_PIER.top,S=WAVERLEY_STRUCTURE;
 assert.ok(Math.abs(top-S.gutterGirderTop)<1e-9&&top<roofHeight(0),'the girder\'s whole depth, the glass clear');
 const foot:number[]=[],head:number[]=[];for(let i=0;i<c.length;i+=3){if(Math.abs(c[i+1]!-WAVERLEY_W35_CORBEL.profile[0][1])<1e-9)foot.push(c[i]!);if(Math.abs(c[i+1]!-top)<1e-9)head.push(c[i]!);}
 // six head corners a pier (its front's two, two each side), on the W35 corbels and on the plain piers of the hung runs (x 72-108)
 assert.ok(foot.length>=32&&head.length%6===0&&head.length>foot.length/4*6,`${foot.length} corbel foot vertices, ${head.length} pier head vertices`);
 let seated=0;for(const [x,,z1]of plan.gutters)if(waverleyW35GirderEnd(plan,x,z1)!==z1){seated++;assert.ok(head.some(h=>Math.abs(h-x)<WAVERLEY_W35_CORBEL.half+.2),`a pier under the girder at x ${x}`);}
 assert.equal(seated,14);
});

test('W38 S2 item 3: in wv-platform-11-east the bearing over the capital is the girder\'s shoe paint, not white iron',()=>{
 const cam=camera([20,2.515,35.3],[65,6,23.44],60),shoe=waverleyW38Shoe(),iron=rgb(0xd8e3f4);
 for(const [x,y]of [[1140,240],[1150,245],[1140,250]]){const h=hitAt(cam,x,y);
  assert.equal(h.name,'waverley-columns-and-furniture',`(${x}, ${y}) ${h.name}`);assert.ok(near(h.color,shoe)&&!near(h.color,iron),`(${x}, ${y}) ${h.color}`);}
 assert.ok(Math.max(...shoe)<.6,'darker than the white iron');
});

test('W38 pass 2: the corbels and piers carry their own stone, a hair off the relief\'s, which only the night program dims to the wall\'s tone',()=>{
 const g=gableWallBatches(roof.outer,waverleyRailPieces(data),WAVERLEY_ROOF_CUTOUTS),P=WAVERLEY_W38_PIER,R=WAVERLEY_W11_ARCADE_RELIEF.stone;
 const near=(c:ArrayLike<number>,i:number,w:readonly number[])=>w.every((v,k)=>Math.abs(c[i+k]!-v)<1e-6);
 for(let i=0;i<g.corbels.colors.length;i+=3)assert.ok(near(g.corbels.colors,i,P.stone),'every corbel and pier vertex');
 for(let i=0;i<g.relief.colors.length;i+=3)assert.ok(!near(g.relief.colors,i,P.stone),'no relief vertex');
 // The day reference is the tone the corbels carried before (the relief stone up to wave 38 roofglass). That pass greyed
 // WAVERLEY_W11_ARCADE_RELIEF.stone, but the relief sits only on the wall's outer face; the corbels and piers stand on the
 // station face, against the wall itself, which it left as it was. So they keep this tone, and stay clear of the new relief stone.
 const was=[.77,.64,.44] as const;
 assert.ok(P.stone.every((v,k)=>Math.abs(v-was[k]!)<.006&&Math.abs(v-was[k]!)>.002),'no visible change by day, yet apart by more than the match');
 assert.ok(P.stone.some((v,k)=>Math.abs(v-R[k]!)>.02),'not mistaken for the outer face\'s relief');
 const chunk=w38PierNight();assert.ok(chunk.includes('uW22ValleyLevel')&&chunk.includes(P.stone[0].toFixed(4))&&chunk.includes(P.night.toFixed(4)),'scaled after dark only');
 assert.ok(P.night>.05&&P.night<.6,"dimmed, the u4 capture: 12,16,23 against the wall's 10-12,13-15,20-22");
});
