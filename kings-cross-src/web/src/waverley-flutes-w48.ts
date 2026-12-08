// Wave 48, S2 finer column flutes (station baselines f3d31027 s1: "the new flutes barely read at platform eye; the near shaft looks plain
// (wv-platform-11-east x 505-550, y 0-520)"; the w47 fluting p3 score: "8 flutes show only 3-4 lines on the shaded half, and on the lit
// half the shaft is close to flat; more flutes (16 or more)". R-wv1-b3, read in memory: dense fine fluting, thin bright arrises).
// No triangle is added: the shaft keeps wave 47's 48 triangles (8 flat-faced flutes, waverley-fluting-w47.ts), whose corners now carry
// radial normals, so the interpolated normal gives each pixel its angle round the shaft's axis. From that angle the fittings' program draws
// `flutes` flutes a turn, each a narrow lit fillet (`fillet` of the pitch, `lit` of the paint) then a concave groove: its normal turned
// up to `tilt` radians toward the groove's middle (so one wall takes the light and the other turns from it, on the lit half as on the
// shaded half), its paint falling from `edge` at the arris to `floor` at the middle (the groove's occlusion). The fillet's edges are
// smoothed over one pixel (its width in flutes a pixel), so a 1-2 px fillet on a leaning shaft does not stair-step (pass 2: the
// wv-roof-underside shaft's crisp 1 px fillets stepped; pass 1's lit half still near flat, so a darker floor and steeper walls;
// pass 3: the arris 1.12, as the night shaft mean x 512-548 y 0-520 sat 1 level under BASE's 73.0). Every second fillet falls on
// one of wave 47's 8. Faded out to wave 47's own paint where a flute covers fewer than about 1/fade[1] .. 1/fade[0] pixels (the far shafts,
// and every shaft's silhouette, where the flutes crowd), so far shafts do not alias and the silhouette keeps BASE's edge.
// Which fragments: those whose vertex colour is the column paint times a scalar in `match` (wave 47's fillet, wall and floor tones) to
// `eps`, with a near-level normal (a shaft's sides); waverley-flutes-w48.test.ts holds that no other corner in the draw passes.
// One loop-free block, a handful of ALU ops a pixel. Day and night alike (a surface's own paint and form). ASSUMED, tuned from captures.
import * as THREE from 'three';
import {rgb} from './materials.ts';
import {WAVERLEY_PAINT} from './waverley-station-structure.ts';

export const WAVERLEY_W48_FLUTES={
 /** flutes a turn (wave 47's geometry has 8; a multiple of it, so every second fillet is one of wave 47's) */
 flutes:16,
 /** the fillet's share of a flute's pitch: ~2 px on the near shaft in wv-platform-11-east (~8 px a flute) */
 fillet:.24,
 /** the fillet's paint over the column's (wave 47's fillet 1.15) */
 lit:1.18,
 /** the groove's paint at the arris and at its middle, over the column's */
 edge:1.12,floor:.8,
 /** the groove wall's greatest turn off the radial, radians, at the arris (0 at the groove's middle) */
 tilt:.7,
 /** flutes a pixel over which the flutes fade out to wave 47's paint (at .45, ~2.2 px a flute, none) */
 fade:[.2,.45] as const,
 /** the vertex colour's scale on the column paint that marks a shaft (wave 47: floor .9, wall 1, fillet 1.15), its off-axis tolerance,
  *  and the most |normal.y| (the shaft's sides are level) */
 match:[.85,1.2] as const,eps:.006,level:.15,
} as const;

/** The GLSL that tests the shaft and shades its paint: after `#include <color_fragment>`. Declares w48Fade, w48Tilt, w48Tan for
 *  w48NormalGlsl. */
export function w48ColorGlsl():string{
 const F=WAVERLEY_W48_FLUTES,f=(x:number)=>x.toFixed(4),P=rgb(WAVERLEY_PAINT.column).map(f).join(', '),k=F.flutes/(2*Math.PI);
 return `
// waverley-shaft-flutes-begin (wave 48, WAVERLEY_W48_FLUTES)
float w48Fade = 0.0; float w48Tilt = 0.0; vec3 w48Tan = vec3( 0.0 );
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
{
 vec3 w48P = vec3( ${P} );
 float w48K = dot( vColor.rgb, w48P ) / dot( w48P, w48P );
 vec3 w48N = normalize( ( vec4( vNormal, 0.0 ) * viewMatrix ).xyz );
 if ( w48K > ${f(F.match[0])} && w48K < ${f(F.match[1])} && length( vColor.rgb - w48K * w48P ) < ${f(F.eps)} && abs( w48N.y ) < ${f(F.level)} ) {
  vec2 w48R = normalize( w48N.xz );
  float w48U = fract( atan( w48R.y, w48R.x ) * ${f(k)} + 0.5 ) - 0.5;
  float w48Fw = length( fwidth( w48R ) ) * ${f(k)};
  w48Fade = 1.0 - smoothstep( ${f(F.fade[0])}, ${f(F.fade[1])}, w48Fw );
  float w48G = clamp( ( abs( w48U ) - ${f(F.fillet/2)} ) / ${f(.5-F.fillet/2)}, 0.0, 1.0 );
  float w48M = 1.0 - smoothstep( ${f(F.fillet/2)} - 0.5 * w48Fw, ${f(F.fillet/2)} + 0.5 * w48Fw, abs( w48U ) );
  float w48Paint = mix( mix( ${f(F.edge)}, ${f(F.floor)}, w48G ), ${f(F.lit)}, w48M );
  w48Tilt = ( 1.0 - w48M ) * sign( w48U ) * ( 1.0 - w48G ) * ${f(F.tilt)};
  w48Tan = normalize( ( viewMatrix * vec4( -w48R.y, 0.0, w48R.x, 0.0 ) ).xyz );
  diffuseColor.rgb = mix( diffuseColor.rgb, w48P * w48Paint, w48Fade );
 }
}
#endif
// waverley-shaft-flutes-end`;
}
/** The GLSL that turns the groove's normal: after `#include <normal_fragment_maps>`. */
export function w48NormalGlsl():string{
 return `
// waverley-shaft-flutes-normal-begin (wave 48)
if ( w48Fade > 0.0 ) normal = normalize( mix( normal, normal * cos( w48Tilt ) + w48Tan * sin( w48Tilt ), w48Fade ) );
// waverley-shaft-flutes-normal-end`;
}
/** Adds the flutes to the fittings' paint material (waverley-columns-and-furniture). */
export function addShaftFlutesW48(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>'+w48ColorGlsl())
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+w48NormalGlsl());
 };
 material.customProgramCacheKey=()=>key+'+waverley-shaft-flutes';
}
