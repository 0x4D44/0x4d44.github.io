// Waverley wave 51 overground (C5/C6; web/src/waverley-overground-w51.ts): from the landing view's height the city's ground reads as
// streets, pavements and courts, and the roofs part in value; every street-level view keeps BASE's output.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {GROUND_COLOURS,STREET_PAINT,LANDUSE} from '../src/waverley-city-ground.ts';
import {OVERGROUND,OVERROOFS,DAY_GLSL,overGate,multiplier,courtOf,courtFor,blockDraw,roofValue,roofDraw,overgroundGlsl,overroofsGlsl} from '../src/waverley-overground-w51.ts';
import {Glsl} from './glsl.ts';

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const strip=(s:string)=>s.replace(/^\s*\/\/.*$/gm,'').replace(/^\s*#.*$/gm,'');
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const program=(name:string)=>{const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const src={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(src as never,undefined as never);return src;};

test('W51: the grades act only by day and from the landing view\'s height; every other frozen eye (45 m and under, MEASURED) keeps BASE',()=>{
 assert.equal(overGate(398),1,'the landing view (wv-overview, 398 m up)');
 for(const y of [1,3,6,12,14,17.86,19,45.4])assert.equal(overGate(y),0,`an eye ${y} m up`);
 // the blocks themselves: at 45 m the colour is untouched, at 398 m it is multiplied
 const run=(glsl:string,camY:number,day=1)=>{const vars={cameraPosition:[0,camY,0],uDayTest:day,diffuseColor:[.2,.2,.2,1],vMapUv:[.5,.5],vW41Key:.37,uOvergroundW51:{}};
  new Glsl('').run(strip(glsl.split(DAY_GLSL).join('uDayTest')),{vars,fns:{texture2D:()=>[.3,.35,.25,1]}} as never);return (vars.diffuseColor as number[]).slice(0,3);};
 assert.deepEqual(run(overgroundGlsl(),45),[.2,.2,.2]);
 assert.deepEqual(run(overroofsGlsl(),45),[.2,.2,.2]);
 assert.ok(Math.abs(run(overgroundGlsl(),398)[0]!-.2*.6)<1e-6,'the ground map\'s stored multiplier (halved) applied in full');
 assert.notDeepEqual(run(overroofsGlsl(),398),[.2,.2,.2]);
 // by night (the key light down) both keep BASE: the night overview's mean must not fall
 assert.deepEqual(run(overgroundGlsl(),398,0),[.2,.2,.2]);
 assert.deepEqual(run(overroofsGlsl(),398,0),[.2,.2,.2]);
});

test('W51 C5/C6: streets darker, pavements cooler grey, courts that part from the tan paving',()=>{
 for(const [from,to]of Object.entries(OVERGROUND.road))assert.ok(luma(multiplier(from,to))<.8,`carriageway ${from} darker: ${luma(multiplier(from,to)).toFixed(3)}`);
 assert.equal(Object.keys(OVERGROUND.road).length,3,'all three street classes');
 const pave=multiplier(GROUND_COLOURS.paving,OVERGROUND.paveTone);assert.ok(pave[2]>pave[0],'pavement cooler than the tan paving');
 const foot=multiplier(STREET_PAINT.footway,OVERGROUND.paveTone);assert.ok(luma(foot)<1,'the wide streets\' footways a little darker');
 // the courts: every class drawn, their values spread well apart (the brief's tile spread at least doubled)
 const n=4000,seen=new Map<number,number>();for(let i=0;i<n;i++){const k=courtOf((i+.5)/n);seen.set(k,(seen.get(k)??0)+1);}
 assert.equal(seen.size,OVERGROUND.courts.length+1,'each court and the plain paving');
 const vals=OVERGROUND.courts.map(c=>luma(multiplier(GROUND_COLOURS.paving,c.tone)));
 assert.ok(Math.max(...vals)/Math.min(...vals)>1.8,`court values ${vals.map(v=>v.toFixed(2)).join(' ')}`);
 const green=multiplier(GROUND_COLOURS.paving,OVERGROUND.courts[0].tone);assert.ok(green[1]>green[0]&&green[1]>green[2],'the back green is green');
});

test('W51 C5: the roofs part in value roof to roof, every class drawn',()=>{
 assert.ok(Math.abs(OVERROOFS.reduce((a,o)=>a+o.share,0)-1)<1e-9);
 const ks=new Set<number>();for(let i=0;i<2000;i++)ks.add(luma(roofValue(roofDraw(i/2000))));
 assert.equal(ks.size,OVERROOFS.length);
 assert.ok(Math.max(...ks)/Math.min(...ks)>1.8,`roof values ${[...ks].map(v=>v.toFixed(2)).join(' ')}`);
});

test('W51: both blocks reach the drawn programs (the cover and the slates)',()=>{
 const cover=program('waverley-ground-cover'),tops=program('waverley-building-tops');
 assert.equal(cover.fragmentShader.match(/waverley-overground-w51-begin/g)?.length,1);
 assert.ok(cover.fragmentShader.includes('uniform sampler2D uOvergroundW51;'));
 assert.ok('uOvergroundW51' in cover.uniforms);
 assert.equal(tops.fragmentShader.match(/waverley-overroofs-w51-begin/g)?.length,1);
 assert.ok(tops.fragmentShader.indexOf('varying float vW41Key;')<tops.fragmentShader.indexOf('waverley-overroofs-w51-begin'),'the roof key is declared before it is read');
});

test('W51 pass 3: no back green on Parliament Square or by a pedestrian street (landing scorer, b3f34fd86: a lawn round St Giles)',()=>{
 // a block on the square whose draw is a back green takes flags; the same block well off it keeps its green
 const sq=(dx:number,dz:number)=>[[dx,dz],[dx+12,dz],[dx+12,dz+10],[dx,dz+10]] as [number,number][];
 let on=0,off=0;
 for(let i=0;i<400;i++){const a=sq(-100+i*.25,240+i*.1);if(courtOf(blockDraw(a))!==0)continue;on++;assert.equal(courtFor(a,{roads:[]}),2,'a green on the square becomes flags');}
 for(let i=0;i<400;i++){const a=sq(600+i*.25,-500+i*.1);if(courtOf(blockDraw(a))!==0)continue;off++;assert.equal(courtFor(a,{roads:[]}),0,'a green off the square stays');}
 assert.ok(on>10&&off>10,`greens drawn: ${on} on, ${off} off`);
 const walk=LANDUSE.roads.find(r=>r.width>=5&&r.width<6)!;assert.ok(walk,'a pedestrian street is mapped');
 const [px,pz]=walk.line[0]!;let near=0;
 for(let i=0;i<400;i++){const a=sq(px+5+i*.01,pz+5);if(courtOf(blockDraw(a))!==0)continue;near++;assert.equal(courtFor(a,LANDUSE),2,'a green by the walk becomes flags');}
 assert.ok(near>5,`greens by the walk: ${near}`);
 // the greens desaturated (pass 3): chroma under the pass 2 tone's
 const chroma=(h:string)=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return Math.max(...c)-Math.min(...c);};
 assert.ok(chroma(OVERGROUND.courts[0].tone)<=.82*chroma('#414d2b'),`green chroma ${chroma(OVERGROUND.courts[0].tone)}`);
});
