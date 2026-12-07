// Wave 43, fabric (C5; both 38ed197f city baselines, gap "context view wv-calton-hill-from-north-bridge (x 0-515, y 0-680): a tall
// slab whose repeated window grid reads as tiled"). The slab is the 8-storey office east of North Bridge, way/62065007 (EAST_STATION_OFFICE
// in waverley-city.ts), with its neighbour way/1321444013 (the same office, the same height) inside its footprint's box. MEASURED (Node ray
// cast from the frozen camera, own script): the frame's x 0-515 hits its south face 33-72 m off, every window the same glass, the same
// sash and no blind, so the face reads as one tile repeated. By day, near the eye, each window of those two blocks takes its own state:
// a roller blind drawn to its own depth in one of three fabric tones, or a lower sash raised (a dark slot at its foot), or bare glass at
// its own value; and each storey's stone its own value, so the face reads as storeys of differing windows rather than one tile.
// ASSUMED values (an office's blinds: pale cream, light grey and beige roller blinds, about two windows in five; a sash up on one in eight).
// Pass 2 (own capture p1: the blinds read near-white panels, luma ~190 against the stone's ~105, the sash bars gone over them, and the
// raised sashes black slots a quarter of the glass deep): the blind seen through the glass, `behind` of the way from the glass's own
// colour, at `tone` of the fabric's, the face's own sash bars (FACADE_AGE.panes) drawn over it; drops .15-.7; the slot shallower and
// a dark room, not black.
// Day only (night keeps BASE's: the lit panes are the night program's). Shader only: no triangles, no draws.

const f=(x:number)=>x.toFixed(4);
const v3=(c:readonly number[])=>`vec3( ${f(c[0]!)}, ${f(c[1]!)}, ${f(c[2]!)} )`;
/** sRGB 0-255 to linear 0-1. */
const lin=(c:readonly [number,number,number]):[number,number,number]=>c.map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;}) as [number,number,number];
const DAY='smoothstep( 0.50, 1.50, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) )';

/** `box` world [x0,x1,z0,z1]: way/62065007's footprint, MEASURED from waverley-scene.json (98.1-207.5, -163.2 to -89.9), 1 m out.
 *  `far` a pixel's span in bays (fwidth of the map's UV) over which it all fades out, so a far view (the overview, the panorama) keeps
 *  BASE's. `blind`: `share` of the windows, the blind's foot `drop` of the glass down from its head, `tones` sRGB (cream, light grey,
 *  beige) with `split` the draw's cut between them, a `rail` (the blind's bottom bar, of the glass's height) `railTone` times the blind.
 *  `open`: `share` of the unblinded windows with the lower sash raised, a dark slot `height` of the glass, `tone` (linear albedo).
 *  `glass` each bare window's value times BASE's; `storey` each storey's stone times BASE's. */
export const WAVERLEY_W43_SLAB={box:[97,208.5,-164.2,-88.9] as const,far:[.03,.07] as const,
 blind:{share:.42,drop:[.15,.7] as const,behind:.85,tone:.62,tones:[[214,206,188],[196,196,192],[186,168,138]] as const,split:[.5,.78] as const,rail:.035,railTone:.55,edge:.03},
 open:{share:.14,height:[.07,.14] as const,tone:.05},glass:[.72,1.25] as const,storey:[.92,1.08] as const} as const;

/** The grade on `diffuseColor` (after the map, the facade's own sashes and the soot), with `w43U` (the map's UV in bays), `w43G` (the
 *  gate 0-1: day, box, near), `vFabricAge` in scope; `glass` the glass's rect in a bay [x0,x1,y0,y1] (FACADE_GLASS.stone). */
export const waverleyW43SlabCore=(glass:readonly number[],panes:readonly (readonly number[])[]):string=>{const S=WAVERLEY_W43_SLAB,B=S.blind,O=S.open,[g0,g1,g2,g3]=glass as [number,number,number,number],
 t=B.tones.map(c=>lin(c).map(v=>v*B.tone));
 const pick=panes.map((p,k)=>`  if ( w43Pk == ${k}.0 ) w43Pn = vec2( ${p[0]!.toFixed(1)}, ${p[1]!.toFixed(1)} );`).join('\n');return `
 { vec2 w43C = floor( w43U );
  vec2 w43F = w43U - w43C;
  float w43In = step( ${f(g0)}, w43F.x ) * step( w43F.x, ${f(g1)} ) * step( ${f(g2)}, w43F.y ) * step( w43F.y, ${f(g3)} );
  vec2 w43Q = ( w43F - vec2( ${f(g0)}, ${f(g2)} ) ) / vec2( ${f(g1-g0)}, ${f(g3-g2)} );
  float w43E = step( ${f(B.edge)}, w43Q.x ) * step( w43Q.x, ${f(1-B.edge)} ) * step( ${f(B.edge)}, w43Q.y ) * step( w43Q.y, ${f(1-B.edge)} );
  float w43H = fract( sin( dot( w43C, vec2( 12.9898, 78.233 ) ) + vFabricAge.z * 41.3 ) * 43758.5453 );
  float w43Bd = step( ${f(1-B.share)}, fract( w43H * 3.31 + 0.17 ) );
  float w43Foot = 1.0 - mix( ${f(B.drop[0])}, ${f(B.drop[1])}, fract( w43H * 17.9 + 0.41 ) );
  float w43Bl = w43Bd * step( w43Foot, w43Q.y );
  float w43Rl = w43Bd * step( w43Foot, w43Q.y ) * step( w43Q.y, w43Foot + ${f(B.rail)} );
  float w43K = fract( w43H * 7.7 + 0.05 );
  vec3 w43T = w43K < ${f(B.split[0])} ? ${v3(t[0]!)} : w43K < ${f(B.split[1])} ? ${v3(t[1]!)} : ${v3(t[2]!)};
  w43T *= 1.0 - ${f(1-B.railTone)} * w43Rl;
  // the face's own sash bars over the blind (as FACADE_AGE_GLSL's: its panes by fract(fabricAge.z * 7.31), its bar widths)
  float w43Pk = floor( fract( vFabricAge.z * 7.31 ) * ${panes.length.toFixed(1)} );
  vec2 w43Pn = vec2( 2.0, 3.0 );
${pick}
  vec2 w43Qw = max( fwidth( w43Q ), vec2( 0.0005 ) );
  vec2 w43Pq = vec2( fract( w43Q.x * w43Pn.x ), fract( fract( w43Q.y * 2.0 ) * w43Pn.y ) );
  vec2 w43Pd = min( w43Pq, 1.0 - w43Pq ) / vec2( w43Pn.x, 2.0 * w43Pn.y );
  float w43Bar = max( max( 1.0 - smoothstep( 0.011, 0.011 + w43Qw.x, w43Pd.x ), 1.0 - smoothstep( 0.006, 0.006 + w43Qw.y, w43Pd.y ) ), 1.0 - smoothstep( 0.012, 0.012 + w43Qw.y, abs( w43Q.y - 0.5 ) ) );
  float w43Op = ( 1.0 - w43Bd ) * step( ${f(1-O.share)}, fract( w43H * 5.3 + 0.71 ) ) * step( w43Q.y, mix( ${f(O.height[0])}, ${f(O.height[1])}, fract( w43H * 29.1 ) ) );
  float w43V = mix( ${f(S.glass[0])}, ${f(S.glass[1])}, fract( w43H * 11.3 + 0.33 ) );
  float w43S = mix( ${f(S.storey[0])}, ${f(S.storey[1])}, fract( sin( w43C.y * 7.31 + vFabricAge.z * 13.1 ) * 43758.5453 ) );
  vec3 w43D = diffuseColor.rgb * mix( w43S, w43V, w43In );
  w43D = mix( w43D, mix( w43D, w43T, ${f(B.behind)} ), w43In * w43E * w43Bl * ( 1.0 - w43Bar ) );
  w43D = mix( w43D, vec3( ${f(O.tone)} ), w43In * w43E * w43Op );
  diffuseColor.rgb = mix( diffuseColor.rgb, w43D, w43G ); }
`;};

/** The chunk for the walls' program, after the facade's sashes and soot (FACADE_AGE_GLSL) and wave 39's walls, before the vertex colour;
 *  `vMapUv` is the facade's remapped UV there, `vBounceW` the world position. */
export const waverleyW43SlabGlsl=(glass:readonly number[],panes:readonly (readonly number[])[]):string=>{const S=WAVERLEY_W43_SLAB,b=S.box;return `
#if defined( FABRIC_LOT ) && NUM_DIR_LIGHTS > 0
// waverley-w43-slab-begin (WAVERLEY_W43_SLAB)
 { vec2 w43U = vMapUv;
  vec2 w43W = fwidth( w43U );
  float w43G = ${DAY} * step( 0.001, vFabricAge.y ) * ( 1.0 - smoothstep( ${f(S.far[0])}, ${f(S.far[1])}, max( w43W.x, w43W.y ) ) )
   * step( ${f(b[0])}, vBounceW.x ) * step( vBounceW.x, ${f(b[1])} ) * step( ${f(b[2])}, vBounceW.z ) * step( vBounceW.z, ${f(b[3])} );${waverleyW43SlabCore(glass,panes)} }
// waverley-w43-slab-end
#endif
`;};
