// Wave 24, platforms and furniture (station baselines 915006f2 s1 and s2, S3 and S4; the s2 file's guidance-strip break).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,waverleyStructureBatches,WAVERLEY_W8_GUIDE} from '../src/waverley-station-structure.ts';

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
