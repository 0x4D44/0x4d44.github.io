// Wave 18 city C3 (Princes Street Gardens): the castle-side crowns lighter, varied and open; an open lawn and a rhododendron bank at
// the castle bank's foot; the mown lawns lit as one even sheet (web/src/waverley-city-trees.ts, waverley-city-ground.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {placeTrees,Footprints,inWestGardens,ROCK_FOOT,GARDEN_BANK,GARDEN_FOOT,LAWN_EVEN,LANDUSE} from '../src/waverley-city-ground.ts';
import {castleCanopyTone,CASTLE_CANOPY,CANOPY_OPEN} from '../src/waverley-city-trees.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const scene=buildWaverleyScene({lighting:false}),data=unpackWaverleyScene(sceneFile),T=scene.terrain;
test.after(()=>scene.dispose());
const trees=placeTrees(T,new Footprints([...data.buildings,...data.roofs].map(b=>b.outer)));
const inBox=(t:{x:number;z:number},b:readonly number[])=>t.x>=b[0]&&t.x<=b[1]&&t.z>=b[2]&&t.z<=b[3];
const program=(m:THREE.Material)=>{const {vertexShader,fragmentShader}=THREE.ShaderLib.lambert!,sh={vertexShader,fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};
const castleSide=(p:{x:number;z:number})=>inBox(p,ROCK_FOOT.box)||inWestGardens(p.x,p.z);
const lum=(c:THREE.Color)=>.2126*c.r+.7152*c.g+.0722*c.b;
const sat=(c:THREE.Color)=>{const hi=Math.max(c.r,c.g,c.b),lo=Math.min(c.r,c.g,c.b);return hi>0?(hi-lo)/hi:0;};

test('W18 C3: castleCanopyTone lifts and greys a leaf colour, by a seed, toward a yellow lime or a blue-green',()=>{
 const base=new THREE.Color().setRGB(.04,.1,.017);
 const lo=castleCanopyTone(base.clone(),0,.5),hi=castleCanopyTone(base.clone(),1,.5);
 assert.ok(lum(lo)>lum(base)*1.4&&lum(hi)>lum(lo)*1.6,'brighter, and varied tree by tree');
 assert.ok(sat(lo)<sat(base)-.1,'less saturated');
 const yellow=castleCanopyTone(base.clone(),.5,1),blue=castleCanopyTone(base.clone(),.5,0);
 assert.ok(yellow.r/yellow.g>blue.r/blue.g&&blue.b/blue.g>yellow.b/yellow.g,'two hues');
 assert.ok(CASTLE_CANOPY.desat>0&&CASTLE_CANOPY.desat<.5);
});

test('W18 C3: the castle-side crowns are drawn in the lifted tones (MEASURED: main 7a84404b mean linear luminance 0.07)',()=>{
 const m=new THREE.Matrix4(),p=new THREE.Vector3(),c=new THREE.Color(),L:number[]=[];
 for(const name of ['waverley-garden-crowns','waverley-tree-crowns','waverley-wood-crowns']){const im=scene.group.getObjectByName(name) as THREE.InstancedMesh;
  for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);p.setFromMatrixPosition(m);if(!castleSide(p))continue;im.getColorAt(i,c);
   // the shrubs in their own tones (the bank and the rock-foot shrub bank) are not crowns of the canopy
   if([GARDEN_FOOT.band.tone,ROCK_FOOT.bank.tone].some(t=>Math.abs(c.r-t[0]*.85)<1e-4&&Math.abs(c.g-t[1]*.85)<1e-4))continue;L.push(lum(c));}}
 const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
 assert.ok(L.length>300,`${L.length} castle-side crowns`);
 assert.ok(mean(L)>.1,`mean luminance ${mean(L).toFixed(3)}`);
 // the spread tree to tree: the brightest tenth at least twice the darkest tenth
 const s=[...L].sort((a,b)=>a-b);assert.ok(s[Math.floor(s.length*.9)]>2*s[Math.floor(s.length*.1)],'varied');
});

test('W18 C3: a castle-side crown\'s leaf clumps open by a seed per tree, in the crowns\' program only',()=>{
 const g=scene.group.getObjectByName('waverley-garden-crowns') as THREE.Mesh,vs=program(g.material as THREE.Material).vertexShader;
 assert.ok(vs.includes('W18 C3: a castle-side crown'),'in the program');
 for(const v of [...CANOPY_OPEN.box,...CANOPY_OPEN.open,CANOPY_OPEN.from])assert.ok(vs.includes(v.toFixed(3)),`${v}`);
 assert.ok(CANOPY_OPEN.open[0]>=.6&&CANOPY_OPEN.open[1]===1,'never closed up, never thinned to specks');
 // every castle-side tree inside the box (so the rule reaches them all), and the box clear of the Scott view's East Gardens
 assert.ok(trees.filter(castleSide).every(t=>inBox(t,CANOPY_OPEN.box)));
 assert.ok(CANOPY_OPEN.box[1]<-300,'west of the Mound');
});

test('W18 C3: the lawn at the castle bank\'s foot is open, a rhododendron bank along the tree foot',()=>{
 const F=GARDEN_FOOT;
 // no bank fill tree (the woodland-sized trees GARDEN_BANK places) on the low lawn in the box; the OSM-mapped wood there keeps its
 // trees (SOURCED: 8 of them, x -627 to -585, z 214-239, MEASURED)
 const pip=(x:number,z:number,p:readonly (readonly number[])[])=>{let y=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])y=!y;return y;};
 const mappedWood=(x:number,z:number)=>LANDUSE.areas.wood.some(rs=>pip(x,z,rs[0])&&!rs.slice(1).some(h=>pip(x,z,h)));
 const low=trees.filter(t=>t.kind==='wood'&&!t.full&&inBox(t,F.box)&&T.heightAt(t.x,t.z)<F.lawnTop&&t.height>=GARDEN_BANK.size[0]&&!mappedWood(t.x,t.z));
 assert.equal(low.length,0,`${low.length} bank trees on the lawn`);
 const band=trees.filter(t=>t.tone===F.band.tone);
 assert.ok(band.length>=60,`${band.length} shrubs in the bank`);
 for(const t of band){assert.ok(t.kind==='scrub'&&t.full,'a shrub, foliage to the ground');assert.ok(inBox(t,F.box));
  assert.ok(t.height>=2.2-1e-6&&t.height<=F.band.size[1]+1e-6,'rhododendron height (gorse-sized off the lawn ring)');}
 // a band, not scattered: most have a neighbour within two steps
 const near=band.filter(s=>band.some(o=>o!==s&&Math.hypot(o.x-s.x,o.z-s.z)<2*F.band.step)).length;assert.ok(near/band.length>.85,`${near} of ${band.length}`);
});

test('W18 C3: a mown lawn near the eye is lit as one even sheet, its light patches green',()=>{
 const cover=scene.group.getObjectByName('waverley-ground-cover') as THREE.Mesh,fs=program(cover.material as THREE.Material).fragmentShader;
 assert.ok(fs.includes('W18 C3: a mown lawn lit as one even sheet'),'in the cover\'s program');
 assert.ok(fs.includes(`${LAWN_EVEN.even.toFixed(3)} * crispLawn`));
 assert.ok(LAWN_EVEN.even>=.4&&LAWN_EVEN.even<1,'the slope still reads');
 const [r,g,b]=LAWN_EVEN.patch;assert.ok(g>r*1.2&&g>b*1.8,'a green, not a pale yellow');
});
