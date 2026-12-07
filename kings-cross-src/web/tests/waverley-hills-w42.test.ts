// Waverley wave 42, hills (C4, C6; wv-calton-hill-panorama, wv-calton-hill-d2): the far hills' fields as patches, not streaks; the near
// turf yellower and less saturated with bleached patches; Arthur's Seat's gorse in larger masses (web/src/waverley-hills-w42.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W42_FAR_COLOURS,WAVERLEY_W42_FAR,WAVERLEY_W42_TURF,WAVERLEY_W42_GORSE} from '../src/waverley-hills-w42.ts';
import {HILL_GRASS} from '../src/waverley-hill-grass.ts';
import {HILL_COVER,salisburyGlsl} from '../src/waverley-salisbury.ts';
import {WAVERLEY_W40_CROWNS} from '../src/waverley-calton-w40.ts';
import {WAVERLEY_W41_GORSE} from '../src/waverley-calton-w41.ts';
import {FAR_AIR} from '../src/waverley-backdrop.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const srgb=(c:readonly number[])=>c.map(v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055));
const hsv=(c:readonly number[])=>{const [r,g,b]=c as [number,number,number],mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 let h=d===0?0:mx===r?60*(((g-b)/d)%6):mx===g?60*((b-r)/d+2):60*((r-g)/d+4);if(h<0)h+=360;return {h,s:mx?d/mx:0};};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W42 C6: the far hills\' field and wood noise squeezed along the panorama\'s line of sight, not laid in plan',()=>{
 const fs=compile('waverley-backdrop-ground');
 assert.ok(fs.includes('vec3 w42FarW( vec3 w )'),'declared');
 const uses=fs.match(/cragNoise\( w42FarW\( vCragW \)/g)??[];assert.equal(uses.length,3,'the fields at two sizes and the woods');
 const far=fs.slice(fs.indexOf('float bkFar ='),fs.indexOf('bkFarVeil = mix'));assert.ok(far.length>0,'the far hills\' block');
 assert.ok(!far.includes('vec3( vCragW.x, 0.0, vCragW.z )'),'no plan noise left on the far hills');
 // the look: the panorama's own (MEASURED, WAVERLEY_W40_CROWNS eye to look), a unit vector
 const [ex,ez]=WAVERLEY_W40_CROWNS.eye,[lx,lz]=WAVERLEY_W40_CROWNS.look,n=Math.hypot(lx-ex,lz-ez),[dx,dz]=WAVERLEY_W42_FAR.look;
 assert.ok(Math.abs(dx-(lx-ex)/n)<.01&&Math.abs(dz-(lz-ez)/n)<.01,`look ${dx}, ${dz}`);
 assert.ok(WAVERLEY_W42_FAR.along>=3&&WAVERLEY_W42_FAR.up>0,'the along-sight axis stretched, the height axis in');
});

test('W42 C6: the near turf yellower and less saturated, its luma held, with bleached patches',()=>{
 assert.equal(HILL_GRASS.grass,WAVERLEY_W42_TURF.grass);assert.equal(HILL_GRASS.dry,WAVERLEY_W42_TURF.dry);
 const was={grass:[.05,.088,.02],dry:[.085,.105,.032]};
 for(const k of ['grass','dry'] as const){const a=hsv(srgb(was[k])),b=hsv(srgb(WAVERLEY_W42_TURF[k]));
  // landing pass 2 (w42 p1 scorer: the slope hue fell 78 to 68): the hue back within 5 degrees of BASE's, the saturation still lower
  assert.ok(b.s<=a.s-.07,`${k} saturation ${b.s.toFixed(2)} against ${a.s.toFixed(2)}`);assert.ok(Math.abs(b.h-a.h)<=5,`${k} hue ${b.h.toFixed(1)} against ${a.h.toFixed(1)}`);
  assert.ok(Math.abs(luma(WAVERLEY_W42_TURF[k])/luma(was[k])-1)<=.08,`${k} luma held`);}
 const st=hsv(srgb(WAVERLEY_W42_TURF.straw));assert.ok(st.h>=60&&st.h<=75&&st.s<.4,`straw hue ${st.h.toFixed(1)}, sat ${st.s.toFixed(2)}`);
 const fs=compile('waverley-ground-cover');
 assert.ok(fs.includes('vec3 w42TurfGreen( vec2 q, vec3 grass )')&&fs.includes('vec3 turf = mix( w42TurfGreen( q, '),'the turf\'s green through the patches');
 assert.ok(fs.indexOf('vec3 w42TurfGreen')<fs.indexOf('hill-grass-begin'),'declared before use');
});

test('W42 C4: the gorse\'s patch cells larger, so the bloom runs in masses',()=>{
 const was=[75,24,10,5.5],c=HILL_COVER.seat.cells;assert.equal(c,WAVERLEY_W42_GORSE.cells);
 c.forEach((v,i)=>assert.ok(v>=1.5*was[i]!&&v<=2*was[i]!,`cell ${i} ${v}`));
 // MEASURED: Arthur's Seat 1.6-1.9 km from the d2 eye, 1.6 m a pixel; the finest cell now at least 5 px
 assert.ok(c[3]!/1.9>=5,'the finest cell 5 px across');
 assert.ok(salisburyGlsl('n').includes(`n( p / ${c[3]!.toFixed(3)} + 8.3 )`),'the seat cover reads them');
});

test('W42 C6 pass 2: the far hills\' own colours bluer than W41\'s, the woods near the fields, the haze lighter (FAR_AIR\'s cap pinned at .6)',()=>{
 const w41={far:[.045,.063,.095],farWood:[.033,.045,.068]};
 // landing pass 2 (w42 p1 scorer: the hill sat .21 against the photo's .12-.14, luma .71 of the sky against .87): bluer than W41's, less
 // than pass 1's .52; the woods' luma at least .75 of the fields' (spread); the veil's shade lighter, the cap as pinned
 for(const k of ['far','farWood'] as const){const c=WAVERLEY_W42_FAR_COLOURS[k],{h,s}=hsv(srgb(c)),b=hsv(srgb(w41[k]));
  assert.ok(s>b.s&&s<=.45&&h>=210&&h<=220,`${k} hue ${h.toFixed(1)}, sat ${s.toFixed(2)} against ${b.s.toFixed(2)}`);}
 assert.ok(luma(WAVERLEY_W42_FAR_COLOURS.farWood)>=.75*luma(WAVERLEY_W42_FAR_COLOURS.far),'the woods near the fields');
 assert.ok(FAR_AIR.cap===.6&&FAR_AIR.shade>=.93&&FAR_AIR.shade<1,`FAR_AIR ${JSON.stringify(FAR_AIR)}`);
 assert.ok(WAVERLEY_W42_FAR.scale>1&&compile('waverley-backdrop-ground').includes(`/ ${WAVERLEY_W42_FAR.scale.toFixed(4)}; }`),'the far domain coarser');
 const g=WAVERLEY_W42_FAR_COLOURS.farGold;assert.ok(g[2]>g[1]&&g[1]>g[0],'the gold only a blue lean');
});

test('W42 C4 pass 2: the gorse brighter and cleaner, the share lifted, the outcrops a dark green-brown shade',()=>{
 const G=WAVERLEY_W42_GORSE,g=HILL_COVER.seat.gold,{h,s}=hsv(srgb(g));assert.equal(g,G.gold);
 assert.ok(h>=41.5&&h<=44&&s>=.9&&luma(g)>=1.15*luma([.47,.215,.003]),`gold hue ${h.toFixed(1)}, luma ${luma(g).toFixed(3)}`);
 assert.ok(G.mottle[0]>=.85&&G.mottle[1]<=1.2,'the mottle narrower than .7-1.25');
 const src=salisburyGlsl('n');assert.ok(src.includes(`* mix( ${G.mottle[0].toFixed(3)}, ${G.mottle[1].toFixed(3)}, n( p / 4.0 + 6.1 ) )`),'the seat cover reads it');
 const r=HILL_COVER.seat.rock;assert.equal(r,G.rock);const t=hsv(srgb(r));
 assert.ok(t.h>=50&&t.h<=90&&r[1]>=r[0]&&luma(r)<luma([.07,.06,.047]),`rock hue ${t.h.toFixed(1)}: green-brown, darker than W41's brown`);
 assert.equal(WAVERLEY_W41_GORSE.lift,.16);
});
