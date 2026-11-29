// Wave 10 Balmoral (F1, F6, F2; the frontage baseline 9ae434f3): dressings in the walling sandstone, a tone range and cornice soot in the
// facade's day shader, stepped and scrolled Dutch gables with finials, a heavier clock-stage corona.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,balmoralWeathering,dutchGable} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS;
type V={x:number;y:number;z:number;c:number[]};
const paint:V[]=(()=>{const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),out:V[]=[],v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:[c.getX(i),c.getY(i),c.getZ(i)]});}return out;})();
const is=(q:V,hex:number)=>{const c=rgb(hex);return q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);};

test('wave 10 F1: a Dutch gable steps in at least three times, each step a ledge and a scroll, to its apex',()=>{
 const {half,ledges}=dutchGable(0,[[2.8,3.6],[2.0,5.0],[1.2,6.2]],7.9);
 assert.deepEqual(half[0],[2.8,0]);assert.deepEqual(half[half.length-1],[0,7.9]);
 assert.equal(ledges.length,3);
 // widths held over a vertical cheek: one per tier
 const cheeks=new Set<number>();for(let i=1;i<half.length;i++)if(Math.abs(half[i]![0]-half[i-1]![0])<1e-9&&half[i]![1]>half[i-1]![1])cheeks.add(half[i]![0]);
 assert.ok(cheeks.size>=3,`${cheeks.size} cheeks`);
 for(let i=1;i<half.length;i++)assert.ok(half[i]![1]>=half[i-1]![1]-1e-9&&half[i]![0]<=half[i-1]![0]+1e-9,'the outline only steps in and up');
 assert.throws(()=>dutchGable(0,[[2.8,3.6],[2.6,3.7]],5),/step in and up/);
});

test('wave 10 F1: the street-front Dutch gables carry finials on their steps and apex, in the dressing stone',()=>{
 const gables=(frontage.hotel.features as {kind:string;x:number;z:number}[]).filter(f=>f.kind==='gable');
 assert.ok(gables.length>=3);
 // the finials' needles: dressing-stone vertices standing over the cornice within 3.2 m of a gable's centre on its wall line
 const withFinials=gables.filter(g=>paint.some(q=>is(q,BALMORAL_COLOURS.cornice)&&q.y>P+L.cornice+3.5&&Math.hypot(q.x-g.x,q.z-g.z)<3.2)).length;
 assert.ok(withFinials>=Math.ceil(gables.length/2),`${withFinials} of ${gables.length} gables with finials`);
});

test('wave 10 F6: the facade day shader moves stretches between a clean honey and a weathered red, and soots under the cornice',()=>{
 const w=balmoralWeathering();
 assert.match(w,/wTone = mix\(vec3\(1\.07,1\.06,0\.99\),vec3\(0\.84,0\.73,0\.69\)/,'honey to weathered red');
 assert.match(w,/float wTop = /,'the cornice-shadow band');
 const stone=BALMORAL_COLOURS.stone,s=[stone>>16&255,stone>>8&255,stone&255];
 assert.ok(s[1]!/s[0]!>=.88,`a honey walling, g/r ${(s[1]!/s[0]!).toFixed(3)} (main 0.86)`);
});
