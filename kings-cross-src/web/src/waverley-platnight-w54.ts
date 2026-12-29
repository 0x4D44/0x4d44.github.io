// Waverley wave 54 "platnight" (station baselines 540e195d s1/s2 and frontage s1, night lists; no night photos, judged for plausibility):
// 1. wv-platform-5-west x 560-1000 y 480-650: the deck a broad soft wash with weak pools under the lamps;
// 2. wv-footbridge-p11 x 100-1280 y 180-250: the balustrade an even amber band, like an emissive strip;
// 3. wv-waverley-steps x 300-780 y 0-300: the Steps' overhead glazing a flat mid-blue (MEASURED on BASE: median 42,63,98, luma 62),
//    brighter than the night sky (MEASURED 7,12,25 in wv-scott-monument and wv-balmoral-east-end).
// Night programs only (each hook adds its text only while the night layer is lit, with its own cache-key suffix), so no day shader text
// changes; the pool decals' footprint is the one geometry change, and they are drawn only after dark. No triangles, no draws.
import * as THREE from 'three';
import {rgb} from './materials.ts';
import {atMarkW46} from './waverley-frontnight-w46.ts';
import {WAVERLEY_BRIDGE_NIGHT,WAVERLEY_FOOTBRIDGE,WAVERLEY_W35_LAMPLIGHT} from './waverley-footbridges.ts';
import {ROOF_STEEL_W45} from './waverley-steps-w45.ts';
import {WAVERLEY_W38_NIGHT} from './waverley-w38-night.ts';
import {WAVERLEY_W32_PAVING_LIFT} from './waverley-night.ts';

const f=(x:number)=>x.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join(', ')})`;

/** Item 1, the platform decks. `decal`: the pendants' pool decals (station-lamps.ts createPlatformLamps, about 7 m in radius, so each
 *  read as a broad soft wash running into the next span's) drawn at this share of their radius, so each is a pool round its own lamps.
 *  `gain`: on the paving under the shed, the pendants' baked pool map (waverley-furniture.ts lightClusterPools, one 0.85 m pool a globe)
 *  added again at this gain, to its `power`, in the globes' colour (WAVERLEY_W38_NIGHT.lamp), so each lamp has a bright pool on the deck;
 *  `between`: the paving's emitted night light (its warm fill and lift) kept at this share where the map is under `edge`, so the deck
 *  between pools is darker than under them. ASSUMED, set from captures. */
export const W54_DECK={decal:.6,gain:1.3,power:2,between:.9,edge:.3} as const;
// pass 2 (own capture p1: the view's night mean 33.5 -> 32.4 against BASE, the deck pools p90 ~90 against ~30 between): gain 0.9 -> 1.3, between 0.8 -> 0.9, so the mean holds
/** Item 2, the footbridge balustrade. The wave-35 grading (WAVERLEY_W35_LAMPLIGHT: `floor` 0.2 plus `peak` 1.25 / (1 + d^2 / 0.6), d m from
 *  the deck lamp) is replaced after dark by `floor` plus `peak` exp(-d^2 / 2 sigma^2): bright round each bracketed globe, nearly dark half
 *  way between them (the lamps are WAVERLEY_FOOTBRIDGE.deckLampEvery, 5.1 m, apart). ASSUMED. */
export const W54_BALUSTRADE={floor:.06,peak:1.6,sigma:1.0} as const;
/** Item 3, the Steps' canopy. `glass`: the roof panes seen from below (shading normal up, the face turned to the eye below) keep this
 *  share of their lit colour after dark, so the glazing reads darker than the sky behind it. `bar`: the pane bars (the same test, in the
 *  wall's mesh, in the roof steel's paint ROOF_STEEL_W45) lose the moon and sky and the lit steel's fill and take only this, linear, of
 *  their paint in the lamps' warm colour, so they read as dark bars catching a little light from below. ASSUMED. */
export const W54_STEPS={glass:.04,bar:[.010,.0072,.0045] as readonly number[]} as const;

/** The decals' footprint: scale each pendant pool decal's x and z by W54_DECK.decal about its centre (called once, by day or night). */
export function w54PoolDecals(group:THREE.Object3D):void{
 const pools=group.getObjectByName('street-lamp-pools') as THREE.InstancedMesh|undefined;
 if(!pools?.isInstancedMesh)return;
 const m=new THREE.Matrix4(),k=W54_DECK.decal;
 for(let i=0;i<pools.count;i++){pools.getMatrixAt(i,m);const e=m.elements;for(const j of [0,1,2,8,9,10])e[j]!*=k;pools.setMatrixAt(i,m);}
 pools.instanceMatrix.needsUpdate=true;
}

const shedGlsl=(p:string)=>{const L=WAVERLEY_W32_PAVING_LIFT,x=(e:readonly number[])=>`(${f(e[0]!)}+${f(e[1]!)}*${p}.z)`;
 return `smoothstep(${x(L.west)},${x(L.west)}+${f(L.feather)},${p}.x)*(1.0-smoothstep(${x(L.east)}-${f(L.feather)},${x(L.east)},${p}.x))`;};

/** The paving's night block, before outgoingLight: reads the cluster pools' uniforms (uClusterPoolMap, uClusterPoolRect) and uW54Level. */
export function w54DeckGlsl():string{
 const D=W54_DECK;
 return `// waverley-w54-deck-begin (W54_DECK)
{
 vec3 w54W = cameraPosition - vViewPosition * mat3(viewMatrix);
 vec2 w54Uv = (w54W.xz - uClusterPoolRect.xy) * uClusterPoolRect.zw;
 float w54In = step(0.0, w54Uv.x) * step(w54Uv.x, 1.0) * step(0.0, w54Uv.y) * step(w54Uv.y, 1.0);
 float w54Pool = texture2D(uClusterPoolMap, w54Uv).r * w54In;
 float w54Shed = uW54Level * ${shedGlsl('w54W')};
 totalEmissiveRadiance *= mix(1.0, mix(${f(D.between)}, 1.0, smoothstep(0.0, ${f(D.edge)}, w54Pool)), w54Shed);
 totalEmissiveRadiance += w54Shed * ${f(D.gain)} * pow(w54Pool, ${f(D.power)}) * ${v3(WAVERLEY_W38_NIGHT.lamp)} * diffuseColor.rgb;
}
// waverley-w54-deck-end`;
}

/** The balustrade's night block, before outgoingLight: the wave-35 lamp term (w35Lamp, in scope) swapped for W54_BALUSTRADE's. */
export function w54BalustradeGlsl():string{
 const F=WAVERLEY_FOOTBRIDGE,L=WAVERLEY_W35_LAMPLIGHT,B=W54_BALUSTRADE;
 return `// waverley-w54-balustrade-begin (W54_BALUSTRADE)
#ifdef USE_MAP
if ( vMapUv.x >= 0.0 ) {
  vec2 w54D = vec2( ( fract( vMapUv.x * ${f(F.bay)} / ${f(F.deckLampEvery)} ) - 0.5 ) * ${f(F.deckLampEvery)}, vMapUv.y * ${f(F.balustrade)} - ${f(L.lampY)} );
  float w54Lamp = ${f(B.floor)} + ${f(B.peak)} * exp( -dot( w54D, w54D ) / ${f(2*B.sigma*B.sigma)} );
  totalEmissiveRadiance += ${v3(WAVERLEY_BRIDGE_NIGHT.balustrade)} * uWinNight * ( w54Lamp - w35Lamp );
}
#endif
// waverley-w54-balustrade-end`;
}

/** A canopy pane or pane bar seen from below: its shading normal up or down (lit through the glass; a two-sided pane's flips), its face not
 *  turned up to the eye (pass 2, own capture p1: the sky-facing first bay and the gable's layers, faces level, stayed mid-blue). */
const UNDER=(either:boolean)=>`float w54Up = dot( normal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );
 float w54Face = dot( normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ), normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );
 float w54Under = ${either?'step( 0.95, abs( w54Up ) ) * step( w54Face, 0.3 )':'step( 0.95, w54Up ) * step( w54Face, -0.5 )'};`; // the bars: shading normal up and face down only, so a beam's underside (both down) keeps its light
export function w54GlassGlsl():string{
 return `// waverley-w54-glass-begin (W54_STEPS.glass)
{
 ${UNDER(true)}
 float w54K = mix( 1.0, ${f(W54_STEPS.glass)}, w54Under );
 reflectedLight.directDiffuse *= w54K; reflectedLight.indirectDiffuse *= w54K; totalEmissiveRadiance *= w54K;
}
// waverley-w54-glass-end`;
}
export function w54BarGlsl():string{
 const c=rgb(ROOF_STEEL_W45);
 return `// waverley-w54-bar-begin (W54_STEPS.bar)
#if defined( USE_COLOR )
{
 ${UNDER(false)}
 w54Under *= step( max( max( abs( vColor.r - ${f(c[0])} ), abs( vColor.g - ${f(c[1])} ) ), abs( vColor.b - ${f(c[2])} ) ), 0.003 );
 if ( w54Under > 0.5 ) {
  reflectedLight.directDiffuse = vec3( 0.0 ); reflectedLight.indirectDiffuse = vec3( 0.0 );
  totalEmissiveRadiance = diffuseColor.rgb * ${v3(W54_STEPS.bar)};
 }
}
#endif
// waverley-w54-bar-end`;
}

/** Hook `code` before outgoingLight in mesh `name`'s material after dark, with uW54Level bound to `level`. */
function hook(scene:THREE.Object3D,name:string,suffix:string,code:()=>string,level:{value:number},hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[]):void{
 const m=(scene.getObjectByName(name) as THREE.Mesh|undefined)?.material as THREE.Material|undefined;
 if(!m||Array.isArray(m))return;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(shader,renderer)=>{before.call(m,shader,renderer);if(!hasNight())return;
  shader.uniforms.uW54Level=level;
  shader.fragmentShader=atMarkW46(atMarkW46(shader.fragmentShader,'#include <common>','uniform float uW54Level;'),'vec3 outgoingLight',code(),true);};
 m.customProgramCacheKey=()=>key.call(m)+(hasNight()?suffix:'');
 nightPrograms.push(m);m.needsUpdate=true;
 undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;});
}

/** Wave 54's night programs: the paving's pools, the footbridge balustrade's grading, the Steps' canopy glass and pane bars. */
export function nightW54Platnight(scene:THREE.Object3D,level:{value:number},hasNight:()=>boolean,nightPrograms:THREE.Material[],undo:(()=>void)[]):void{
 hook(scene,'waverley-platform-surfaces','-w54-deck',w54DeckGlsl,level,hasNight,nightPrograms,undo);
 hook(scene,'waverley-footbridge-balustrade','-w54-balustrade',w54BalustradeGlsl,level,hasNight,nightPrograms,undo);
 hook(scene,'waverley-steps-canopy','-w54-glass',w54GlassGlsl,level,hasNight,nightPrograms,undo);
 hook(scene,'waverley-steps-wall','-w54-bar',w54BarGlsl,level,hasNight,nightPrograms,undo);
}
