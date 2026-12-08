// Waverley wave 44 calton (C4, C6; wv-calton-hill-panorama, wv-calton-hill-d2): the panorama path softer, darker and tapered, the burial
// ground's east wall dark from the west, the Salisbury Crags' band in rock columns (web/src/waverley-calton-w44.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {WAVERLEY_W44_PATH,w44Taper,WAVERLEY_W43_SOFT,WAVERLEY_W44_CROWNS,w44CrownVary,w44CrownSize,WAVERLEY_W44_WALL,w44WallShade,WAVERLEY_W44_CRAG,w44CragGlsl} from '../src/waverley-calton-w44.ts';
import {WAVERLEY_W43_TURF,w43PathAt,w43TurfGlsl} from '../src/waverley-hillside-w43.ts';
import {WAVERLEY_W42_FAR} from '../src/waverley-hills-w42.ts';
import {buildBurialGround,BURIAL_WALLS} from '../src/waverley-city-burial.ts';
import {Batch} from '../src/materials.ts';
import {Glsl} from './glsl.ts';
import {readFileSync} from 'node:fs';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const fragment=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const luma=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W44 C6: the path\'s earth darker, rutted and damp at its margins, its edge softer, its far end tapered out',()=>{
 const P=WAVERLEY_W44_PATH,T=WAVERLEY_W43_TURF.path,c=(x:number)=>T.a+T.b*x+T.c*Math.sin(T.d*x);
 // the taper: the path whole to q.x taper[1], gone past taper[0] (before the slope's edge, frame x ~930)
 assert.equal(WAVERLEY_W43_SOFT,T.soft,'the soft edge twin');assert.equal(w44Taper(P.taper[1]),1);assert.equal(w44Taper(P.taper[0]),0);
 assert.equal(w43PathAt(-6,c(-6)),1,'the path on');assert.equal(w43PathAt(P.taper[0]-.2,c(P.taper[0]-.2)),0,'the far end gone');
 const src=w43TurfGlsl(WAVERLEY_W42_FAR.look).replace(/#ifdef W43_PATH_NIGHT\n[^\n]*\n#endif\n/,''),tn=(z:number)=>`float tuftNoise( vec2 p ) { return ${z.toFixed(3)}; }\n`;
 const g=new Glsl(tn(.5)+src),earth=(s:number)=>luma(g.call('w44Earth',[[0,0],[.36,.3,.19],s],{vars:{}}) as number[]),e0=luma([.36,.3,.19]);
 // the earth's level: MEASURED target 1.25-1.35 of the turf beside it from 1.58 on BASE: ~.65 of the old earth's linear value, within .1
 assert.ok(Math.abs(earth(0)/e0-P.earth)<1e-6&&P.earth>=.6&&P.earth<=.75,`centre ${(earth(0)/e0).toFixed(3)}`);
 assert.ok(earth(P.rut.at)<.85*earth(.2)&&earth(P.rut.at)>.75*earth(.2),'a rut, darker but not a black line');
 assert.ok(earth(1)<.8*earth(.2),'damp margins');
 // pass 2: the tail before the taper a little darker (MEASURED c3: x 750-825 at 143 against 136-142)
 const at=(x:number)=>luma(g.call('w44Earth',[[x,0],[.36,.3,.19],0],{vars:{}}) as number[]);
 assert.ok(Math.abs(at(P.tail[1])/at(0)-P.tail[0])<1e-6&&P.tail[0]<.95&&P.tail[0]>.8,`the tail ${(at(P.tail[1])/at(0)).toFixed(3)}`);
 // after dark the day darkening is undone (own capture c1: the night path 0.86 of the turf, a dark rut; BASE 1.41)
 assert.ok(w43TurfGlsl(WAVERLEY_W42_FAR.look).includes(`#ifdef W43_PATH_NIGHT\n w43E *= ${(.55/P.earth).toFixed(4)};`),'the night earth as BASE\'s');
 assert.equal(g.call('w44PathS',[[0,c(0)]],{vars:{}}),0,'s 0 on the centre line');
 // the softer edge: the fine (0.25 m) break's share cut from W43's .7, and the edge's smoothstep wider than W43's .3-.7
 assert.ok(P.breakAmp<=.35&&P.edge[1]-P.edge[0]>=.6,'a soft edge');
 assert.ok(src.includes(`float w43Edge( vec2 q, float p ) { return smoothstep( ${P.edge[0].toFixed(4)}, ${P.edge[1].toFixed(4)}, p + ${P.breakAmp.toFixed(4)} * ( tuftNoise( q / ${T.breakCell.toFixed(4)}`),'the edge in the GLSL');
 // drawn: the hill grass program tones the path through w44Earth
 const fs=fragment('waverley-ground-cover');
 assert.ok(fs.includes('vec3 w44Earth( vec2 q, vec3 e, float s )')&&fs.includes('w44Earth( q, w43E, w44PathS( q ) )'),'in the ground cover program');
});

test('W44 C4: the burial ground\'s walls darker on their south-west faces only; the south wall\'s south-west face is the d2 band',()=>{
 const b=new Batch({colored:true});b.poly([[0,0,0],[1,0,0],[1,1,0],[0,1,0]],undefined,{facing:[-.31,0,.95],color:[1,1,1]});const k=b.colors.length;
 b.poly([[1,0,0],[1,0,1],[1,1,1],[1,1,0]],undefined,{facing:[1,0,0],color:[1,1,1]});b.poly([[0,0,2],[1,0,2],[1,1,2],[0,1,2]],undefined,{facing:[.31,0,-.95],color:[1,1,1]});w44WallShade(b,0);
 assert.ok(b.colors.slice(0,k).every(v=>Math.abs(v-WAVERLEY_W44_WALL.shade)<1e-9),'south-west face shaded');assert.ok(b.colors.slice(k).every(v=>v===1),'east and north faces (the panorama\'s) as they were');
 // in the built ground: on the south wall (BURIAL_WALLS[2], MEASURED by raycast: the pale band at d2 x 100-240, y 340-350), its south-west face (+z south) against its north-east
 const stone=new Batch({colored:true});buildBurialGround(stone,()=>0,[],[1,1,1]);
 const line=BURIAL_WALLS[2]!,near=(x:number,z:number)=>line.some((a,i)=>{const e=line[i+1];if(!e)return false;const dx=e[0]-a[0],dz=e[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<.5;});
 const side={w:[] as number[],e:[] as number[]},P=stone.positions,N=stone.normals,C=stone.colors;
 for(let i=0;i<P.length;i+=3)if(near(P[i]!,P[i+2]!)&&Math.abs(N[i+1]!)<.1){if(N[i+2]!>.85)side.w.push(luma([C[i]!,C[i+1]!,C[i+2]!]));else if(N[i+2]!<-.85)side.e.push(luma([C[i]!,C[i+1]!,C[i+2]!]));}
 const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
 assert.ok(side.w.length>=40&&side.e.length>=40,`${side.w.length} south-west, ${side.e.length} north-east`);
 assert.ok(Math.abs(mean(side.w)/mean(side.e)-WAVERLEY_W44_WALL.shade)<.1,`south-west ${(mean(side.w)/mean(side.e)).toFixed(3)} of north-east`);
});

test('W44 C4: the Salisbury band in narrow rock columns, in both grounds\' programs',()=>{
 const C=WAVERLEY_W44_CRAG,col=(n:number)=>new Glsl(`float nz( vec3 p ) { return ${n.toFixed(3)}; }\n`+w44CragGlsl('nz')).call('w44CragColumns',[[0,0,0]],{vars:{}}) as number;
 assert.ok(Math.abs(col(0)-C.tone[0])<1e-9&&Math.abs(col(1)-C.tone[1])<1e-9,'low to high');
 assert.ok(C.tone[1]/C.tone[0]>=1.8,'columns that read pixel to pixel');assert.ok((C.tone[0]+C.tone[1])/2>=1&&(C.tone[0]+C.tone[1])/2<=1.12,'the mean a little over 1');
 assert.ok(C.cell[0]<=2.5&&C.cell[1]>=6*C.cell[0],'about two pixels across at 1.1 km, tall: columns, not blotches');
 for(const name of ['waverley-backdrop-ground','waverley-ground-cover']){const fs=fragment(name);
  assert.ok(fs.includes('float w44CragColumns( vec3 p )')&&fs.includes(') * w44CragColumns( p ), clamp( band * 1.1, 0.0, 1.0 ) );'),name);}
});

test('W44 pass 2 C4: the hill crowns vary in saturation, hue, value and size, never larger, none at the panorama eye',()=>{
 const C=WAVERLEY_W44_CROWNS,base={r:.1,g:.22,b:.04},l=(c:{r:number;g:number;b:number})=>.2126*c.r+.7152*c.g+.0722*c.b,sat=(c:{r:number;g:number;b:number})=>(Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b))/Math.max(c.r,c.g,c.b);
 const v=(r:[number,number,number],w=1)=>{const c={...base};w44CrownVary(c,r,w);return c;};
 assert.deepEqual(v([.1,.1,.1],0),base,'none at the eye');
 assert.ok(sat(v([.99,.5,.5]))<sat(base)&&sat(v([0,.5,.5]))<sat(v([.99,.5,.5])),'less saturated, by degrees');
 const warm=v([.5,.01,.5]),cool=v([.5,.99,.5]),mid=v([.5,.5,.5]);
 assert.ok(warm.r/warm.g>mid.r/mid.g&&warm.r<=warm.g*C.redCap+1e-9,'a share yellower, under the W6 cap');assert.ok(cool.b/cool.g>mid.b/mid.g&&cool.r<cool.g,'a share bluer');
 // pass 3 (landing scorer p2: a near-black neutral crown, a greyish-cream one): never darker than it came, never greyed past .8 of its
 // saturation, the warm share lime (blue down against green), not cream
 for(let i=0;i<200;i++){const k=(i+.5)/200,c=v([k,(k*7.3)%1,(k*3.1)%1]);assert.ok(l(c)>=.95*l(base),`never darker ${(l(c)/l(base)).toFixed(3)}`);assert.ok(sat(c)>=.8*sat(base),`never grey ${(sat(c)/sat(base)).toFixed(3)}`);}
 assert.ok(warm.b/warm.g<.85*mid.b/mid.g,'the warm share lime, not cream');
 // own capture c5: the named crowns were W36 straw (red at green, luminance kept), one shaded dark: each ends green and over the floor
 for(const s0 of [{r:.03,g:.031,b:.016},{r:.008,g:.0085,b:.0045}]){for(const k of [0,.5,.99]){const c={...s0};w44CrownVary(c,[k,k,k],1);
  // fixed bounds, not the constants: red under .9 of green and blue under half (R-wv3-d2's lime ~.75, .1; W36 straw ~1, .5), luma over .05
  assert.ok(c.r<=c.g*Math.min(.9,C.green[0])+1e-9&&c.b<=c.g*Math.min(.5,C.green[1])+1e-9,`green, not straw or grey: ${JSON.stringify(c)}`);assert.ok(l(c)>=Math.max(.05,C.floor)-1e-9,`over the floor ${l(c).toFixed(4)}`);}}
 assert.ok(l(v([.5,.5,.99]))/l(v([.5,.5,0]))>1.25,'value spread'); // pass 3: 1.4 to 1.25, the dark end lifted (no darkening past W43's shade)
 assert.ok((C.value[0]+C.value[1])/2>1&&(C.value[0]+C.value[1])/2<1.15,'the mean value a little over 1 (the photo\'s crowns lighter)');
 for(const r of [0,.3,.7,1]){const [a,h]=w44CrownSize([1.2,.9],r,1);assert.ok(a<=1.2+1e-12&&h<=.9+1e-12&&a>=1.2*C.size[0]-1e-9,'never larger');}
 assert.deepEqual(w44CrownSize([1.2,.9],0,0),[1.2,.9],'none at the eye');
 const g=readFileSync(new URL('../src/waverley-city-ground.ts',import.meta.url),'utf8');assert.ok(g.includes('w44CrownVary(col,')&&g.includes('w44CrownSize(w43CrownAspect('),'applied to the hill crowns');
});

test('W44 pass 2 C4: the crag columns warped and of two widths, so their spacing and width vary',()=>{
 const C=WAVERLEY_W44_CRAG,src=w44CragGlsl('nz');
 assert.ok(src.includes(`float x = p.x / ${C.cell[0].toFixed(4)} + ${C.warp.toFixed(4)} * nz(`)&&src.includes(`nz( vec3( x / ${C.wide.toFixed(4)},`),'warped, two widths');
 assert.ok(C.warp>=1&&C.wide>=2&&C.mix>=.3&&C.mix<=.5);
 // with a noise that rises along x, the column edges (crossings of 0.5) come at uneven spacing
 const g=new Glsl(`float nz( vec3 p ) { return fract( sin( p.x * 1.7 + p.y * 0.3 ) * 43.1 ) ; }\n`+src),xs:number[]=[];let prev=0;
 for(let i=0;i<400;i++){const v=g.call('w44CragColumns',[[i*.1,0,0]],{vars:{}}) as number,u=v>(C.tone[0]+C.tone[1])/2?1:0;if(i&&u!==prev)xs.push(i*.1);prev=u;}
 const gaps=xs.slice(1).map((x,i)=>x-xs[i]!);assert.ok(gaps.length>5&&Math.max(...gaps)>2*Math.min(...gaps),`uneven: ${gaps.map(v=>v.toFixed(1)).join(' ')}`);
});
