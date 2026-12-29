// Wave 55, the Waverley Bridge front (F4, S4; owner ruling 2026-12-29): the platform canopies pitched, ribbed and tucked under the deck,
// their boarded end valances, the west parapet's posts and double frames, the mall's plain wall over the station.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};
import {Batch,rgb} from '../src/materials.ts';
import {buildWaverleyScene,waverleyTrackSegments} from '../src/waverley-scene.ts';
import {mallWallToneW55,WAVERLEY_MALL_WALL_W55,endLampsW55,frontColumnAxesW55,hipRibsW55,boardedValanceW55,WAVERLEY_CANOPY_W55,WAVERLEY_PARAPET_W55} from '../src/waverley-bridgefront-w55.ts';
import {waverleyWestCanopies,westCanopyBatch,WAVERLEY_W8_CANOPY} from '../src/waverley-furniture.ts';
import {WAVERLEY_BRIDGE,WAVERLEY_GIRDER_PLATE} from '../src/waverley-frontage-bridges.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan} from '../src/waverley-station-structure.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {MALL_COLOURS,MALL_EDGE,MALL_FACE} from '../src/waverley-frontage-mall.ts';
type Pt=[number,number];
const data=unpackWaverleyScene(sceneFile as never),scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),list=waverleyWestCanopies(plan);
const frontage=scene.group.getObjectByName('waverley-frontage')!.userData.frontage,wb=frontage.waverleyBridge as {frame:{length:number;at(s:number,t:number):Pt};deck:(p:Pt)=>number;front:{x:number;z:number}[]};
const g=(scene.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,P=g.getAttribute('position'),C=g.getAttribute('color'),N=g.getAttribute('normal');
const all=(hex:number)=>{const c=rgb(hex);return Array.from({length:P.count},(_,i)=>i).filter(i=>Math.abs(C.getX(i)-c[0]!)<1e-5&&Math.abs(C.getY(i)-c[1]!)<1e-5&&Math.abs(C.getZ(i)-c[2]!)<1e-5);};
const luma=(h:number)=>{const [r,gg,b]=rgb(h);return .2126*r!+.7152*gg!+.0722*b!;};
const segDist=(p:Pt,a:Pt,b:Pt)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};

test('W55 S4: five steep canopies, each its own reach out from the deck and under its girders, clear of the train envelope and the front columns',()=>{
 const K=WAVERLEY_W8_CANOPY,tracks=waverleyTrackSegments(data).map(([a,b,c,d])=>[[a,b],[c,d]] as [Pt,Pt]),axes=frontColumnAxesW55(),outs:[number,number][]=[];
 assert.equal(list.length,5);assert.equal(axes.length,wb.front.length);
 axes.forEach((q,i)=>assert.ok(Math.hypot(q[0]-wb.front[i]!.x,q[1]-wb.front[i]!.z)<1e-6,'the drawn columns'));
 for(const {a,b,halfWidth:h,under} of list){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],out=L-under!;
  outs.push([a[1]+u[1]!*out,out]);
  const pitch=Math.atan2(K.rise,h)*180/Math.PI;assert.ok(pitch>=30&&pitch<=50,`pitch ${pitch.toFixed(1)}`);
  for(let s=0;s<=L;s+=.5)for(const t of [-h,h]){const p:Pt=[a[0]+u[0]!*s-u[1]!*t,a[1]+u[1]!*s+u[0]!*t];
   // a 2.9 m body's half width and 0.35 m of sway (ASSUMED) from every track centre
   for(const [q,r] of tracks)assert.ok(segDist(p,q,r)>=1.8,`eaves ${segDist(p,q,r).toFixed(2)} m from a track centre`);}
  for(let s=out;s<=L;s+=.5){const p:Pt=[a[0]+u[0]!*s,a[1]+u[1]!*s],foot=wb.deck(p)-WAVERLEY_BRIDGE.girder-WAVERLEY_GIRDER_PLATE.drop;
   assert.ok(WAVERLEY_LEVELS.platform+K.eaves+K.rise+.01<foot,`the ridge under the girders' foot, ${foot.toFixed(2)}`);}
  for(const q of axes){const s=(q[0]-a[0])*u[0]!+(q[1]-a[1])*u[1]!,t=Math.abs((q[1]-a[1])*u[0]!-(q[0]-a[0])*u[1]!);assert.ok(s<-.47||s>L+.47||t-h>=.47,`a column ${(t-h).toFixed(2)} m off`);}}
 // pass 2 (the p1 LAND score): north to south, the first the longest, the second the shortest, the rest alike
 const reach=outs.sort((p,q)=>p[0]-q[0]).map(q=>q[1]);[59,16,30,30,30].forEach((w,i)=>assert.ok(Math.abs(reach[i]!-w)<=1.5,`canopy ${i+1}: ${reach[i]!.toFixed(1)} m out`));
 // head room under the valance's points
 assert.ok(K.eaves-K.valance>=2.4);
});

test('W55 S4: ribs up the west hip and pointed boards under it, exactly covering the old faces; the long sides\' valances darker',()=>{
 const K=WAVERLEY_CANOPY_W55,W=WAVERLEY_W8_CANOPY,h=2,run=2,rise=1.5,paint=[1,1,1] as [number,number,number],Pp=(s:number,t:number,y:number):[number,number,number]=>[s,y,t];
 const area=(b:Batch,want?:(c:number)=>boolean)=>{let a=0;for(let i=0;i<b.indices.length;i+=3){const v=[0,1,2].map(k=>b.indices[i+k]!);if(want&&!want(b.colors[3*v[0]!]!))continue;const p=v.map(k=>new THREE.Vector3(b.positions[3*k]!,b.positions[3*k+1]!,b.positions[3*k+2]!));a+=p[1]!.sub(p[0]!).cross(p[2]!.sub(p[0]!)).length()/2;}return a;};
 const hip=new Batch({colored:true,uv:false});hipRibsW55(hip,Pp,h,run,rise,paint);
 assert.ok(Math.abs(area(hip)-h*Math.hypot(run,rise))<1e-6,'no gap, no overlap');
 const ribs=area(hip,c=>Math.abs(c-K.ribTone)<1e-9)/area(hip);assert.ok(ribs>.1&&ribs<.35,`ribs ${ribs.toFixed(2)} of the hip`);
 const v=new Batch({colored:true,uv:false}),inside=new Batch({colored:true,uv:false});boardedValanceW55(v,inside,Pp,h,W.valance,[-1,0,0],paint,paint);
 const n=Math.round(2*h/K.board);assert.ok(Math.abs(area(v)-2*h*(W.valance-K.tooth/2))<1e-6&&Math.abs(area(inside)-area(v))<1e-6);
 assert.equal(Array.from(v.positions).filter((y,i)=>i%3===1&&Math.abs(y+W.valance)<1e-9).length,n,'a point a board');
 assert.ok(luma(W.valanceSide)<.45*luma(0x1e6a4c),'the sunlit sides darker than wave 9\'s green');
 for(const c of list){const b=new Batch({colored:true,uv:false});westCanopyBatch(b,[c]);assert.ok(b.triangles<=420,`${b.triangles} triangles`);}
});

test('W55 S4 night: lamp posts on the uncovered platform ends, clear of the trains, their lanterns in the soffits\' draw',()=>{
 const lamps=endLampsW55(list,plan.frames).flat(),tracks=waverleyTrackSegments(data);assert.ok(lamps.length>=5,`${lamps.length} lamps`);
 for(const p of lamps)for(const [a,b,c,d] of tracks)assert.ok(segDist(p,[a,b],[c,d])>=2.5,'outside the envelope');
 const m=scene.group.getObjectByName('waverley-guidance-strip-and-canopy-soffits') as THREE.Mesh,q=m.geometry.getAttribute('position');
 for(const [x,z] of lamps){let n=0;for(let i=0;i<q.count;i++)if(Math.hypot(q.getX(i)-x,q.getZ(i)-z)<.3&&q.getY(i)>WAVERLEY_LEVELS.platform+3.9)n++;assert.equal(n,16,'four lit sides');}
});

test('W55 F4: a post at every bay line of the west parapet, proud of its panels, each panel in a second frame, dark lines between',()=>{
 const K=WAVERLEY_PARAPET_W55,f=wb.frame,count=Math.round(f.length/2.2),w=f.at(f.length/2,0),e=f.at(f.length/2,1),L=Math.hypot(e[0]-w[0],e[1]-w[1]),o=[(w[0]-e[0])/L,(w[1]-e[1])/L];
 const facing=(i:number)=>N.getX(i)*o[0]!+N.getZ(i)*o[1]!>.9&&(P.getX(i)-w[0])*o[0]!+(P.getZ(i)-w[1])*o[1]!>-5;
 assert.equal(all(K.postColour).filter(facing).length,4*(count-1),'a post face a bay line, on the west side');
 for(const [c,n] of [[K.lit,3],[K.inner,3],[K.deep,2],[K.joint,3]] as const)assert.ok(all(c).filter(facing).length>=4*n*(count-2),`${c.toString(16)}`);
 assert.ok(K.postOut-(.27+K.lift)>=.05-1e-9,'the posts stand clear of the frames for the depth buffer');assert.ok(K.lift>=.05);
 assert.ok(luma(K.deep)<luma(K.joint)&&luma(K.joint)<luma(K.inner)&&luma(K.inner)<luma(K.lit));
});

test('W55 F4: the mall\'s south wall over the station is plain in its top two storeys: no arches over the roof or the bridge',()=>{
 const top=frontage.mall.roof+MALL_EDGE.coping[0],low=top-MALL_FACE.stationBlank*MALL_FACE.storey,south=(i:number)=>N.getZ(i)>.9&&P.getX(i)>-84&&P.getX(i)<31&&P.getZ(i)>-69&&P.getZ(i)<-37;
 // pass 2: concrete panels in one stone, its tone drifting smoothly, thin joints, nothing darker
 const [r0,g0,b0]=rgb(MALL_COLOURS.stationWall),W=WAVERLEY_MALL_WALL_W55,wall=Array.from({length:P.count},(_,i)=>i).filter(i=>south(i)&&Math.abs(C.getX(i)/C.getY(i)-r0/g0)<1e-4&&Math.abs(C.getZ(i)/C.getY(i)-b0/g0)<1e-4&&P.getY(i)>=low-1e-3);
 const tones=wall.map(i=>C.getY(i)/g0);assert.ok(wall.length>=4*(W.cols*W.rows+W.cols-1)*2*10&&wall.every(i=>P.getY(i)<=top+1e-3),`${wall.length} wall vertices`);
 assert.ok(Math.max(...tones)<=1+W.drift+1e-6&&Math.min(...tones)>=W.jointTone*W.foot*(1-W.drift)-1e-6&&Math.max(...tones)-Math.min(...tones)>.2,'restrained');
 for(let s=0;s<110;s+=.5)assert.ok(Math.abs(mallWallToneW55(s+.5,3)-mallWallToneW55(s,3))<.025,'smooth along the wall');
 for(const c of [MALL_COLOURS.opening,MALL_COLOURS.archPane,MALL_COLOURS.openingHead])assert.equal(all(c).filter(i=>south(i)&&P.getY(i)>low+.3).length,0,c.toString(16));
});
