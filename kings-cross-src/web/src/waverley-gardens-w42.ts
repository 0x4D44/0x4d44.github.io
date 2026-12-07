// Wave 42, gardens (C3; city baselines e20b453b s1 and s2, wv-castle-from-princes-st against R-wv3-a):
//  1. Both: "tree crowns (x 260-1250, y 430-640) closed, rounded clones with no sky gaps". Each castle-side crown loses a few of its
//     outer leaf clumps (a notch in its outline, sky or the crowns behind showing through), and takes its own proportions and size
//     (WAVERLEY_W42_CROWNS).
//  2. Both: "the tall tree (x 123-300, y 257-650) a dense cone": its clumps drawn to a broad head, a few left out (small light gaps
//     inside one joined crown), an open broadleaf crown (WAVERLEY_W42_OPEN). "The birch (x 711-720, y 575-642) a bare pale post":
//     its lower clumps hang down inside its placed crown, a weeping birch's fringe, and it is lacier (WAVERLEY_W42_BIRCH).
//  (3. s2's shrub bank broken into clumps: withdrawn, landing scorer p1: "a row of small dark round blobs with lawn between", where
//     BASE's continuous flowered bank matches R-wv3-a. The bank is BASE's.)
// Shader only (the leaf clumps' own vertex program, waverley-city-trees.ts leafSprites): no triangles, no draws. Every clump keeps its
// quad; a dropped clump is a zero-size quad. Castle-side trees only (CANOPY_OPEN.box, vLeafCastle).

const f=(x:number)=>x.toFixed(3);

/** A castle-side broadleaf crown (not the tall tree below, not the birch, not a conifer): an outer clump (its centre `outer` or more
 *  from the crown's centre, unit crown) is dropped on a seed per clump under a share drawn per tree between `drop[0]` and `drop[1]`;
 *  the crown's clump centres are drawn in `wide` (across) and `tall` (up) of their reach and its clumps `size` of theirs, each per tree:
 *  no two crowns of one shape or size, none wider than placed. ASSUMED (R-wv3-a: limes, sycamores and beeches of mixed size, their
 *  outlines broken). */
export const WAVERLEY_W42_CROWNS={outer:.25,drop:[.12,.32] as const,wide:[.84,1] as const,tall:[.82,1] as const,size:[.86,1] as const} as const;
/** The near tall castle-side crown (the skirt's trees, waverley-city-trees.ts LEAF_MASS.skirt): its clumps drawn across the view from
 *  `head[0]` of their reach low in the crown to `head[1]` high (a broad head, a lime's or sycamore's outline, not a cone), `drop` of its
 *  outer clumps left out and its centre clump `core` of its size: small light gaps inside one joined crown, its skirt down the bole
 *  as BASE's. ASSUMED. Landing scorer p1 (0789a81e6): parted into rounded masses (round clumps, a stagger) it read as three floating
 *  lumps over a bare trunk: one crown, the clumps BASE's shape. */
export const WAVERLEY_W42_OPEN={head:[.95,1.2] as const,drop:.15,core:.8} as const;
/** The specimen birch (waverley-city-ground.ts BIRCH_SPECIMEN, at `at`: held equal by the wave-42 test, not imported, as the ground
 *  imports this module's caller): its clumps below `from` (unit crown height) hang `hang` of the crown's half-height per unit
 *  below it (the lowest about 0.2 of the half-height, still inside the placed crown, so the bare trunk below it is kept:
 *  waverley-city-w21-gardens.test.ts), its clumps below `from` `thin` of their size, and `drop` of its outer clumps are left out. ASSUMED. */
export const WAVERLEY_W42_BIRCH={at:[-602.6,72] as const,from:.2,hang:.55,thin:.8,lift:.5,drop:.25} as const;
// Landing scorer p1 (0789a81e6: the birch's lower lobe near-black, castle view x 690-705, y 573-603): the crown's under-shading reads a
// clump's height in the crown, so a hung clump is shaded at the height it hangs from (w42Hung, in the shading's unit height), and the
// hung fringe is thinner: `hang` .75 to .55, its clumps `thin` of their size. Own capture q-f: shaded where they hung from they still
// measured 62 against the upper crown's 106 (BASE's own lower crown is 61), so they are shaded up to `lift` higher again
// (in full at the lowest; q-g: in full on every clump under `from` the upper crown went pale, 106 to 122).

/** The vertex lines, inside leafSprites' castle-side block (leafO, leafC, leafK, leafS, leafSy, leafNearC, w42Hung in scope). The bloom
 *  draw (the flowering bank) is BASE's. */
export function w42GardensGlsl(bloom:boolean):string{
 const C=WAVERLEY_W42_CROWNS,O=WAVERLEY_W42_OPEN,B=WAVERLEY_W42_BIRCH,[bx,bz]=WAVERLEY_W42_BIRCH.at;
 if(bloom)return '';
 return `   // W42 C3: castle-side crowns of their own shape, notched; the tall tree open; the birch hung (waverley-gardens-w42.ts)
   { float w42Seed = leafHashV( floor( leafO ) + 0.5 ), w42Clump = leafHashV( floor( position * 13.0 ) + floor( leafO ) + 3.5 );
    float w42Outer = step( ${f(C.outer)}, length( position ) ), w42Tree = vLeafCastle * ( 1.0 - leafCone );
    float w42Birch = w42Tree * step( length( leafO.xz - vec2( ${f(bx)}, ${f(bz)} ) ), 0.5 );
    float w42Tall = w42Tree * vLeafTall * leafNearC * step( 2.6, leafS ) * ( 1.0 - w42Birch );
    float w42Crown = w42Tree * ( 1.0 - w42Tall ) * ( 1.0 - w42Birch );
    vec3 w42H = vec3( leafHashV( floor( leafO ) + 1.5 ), leafHashV( floor( leafO ) + 2.5 ), leafHashV( floor( leafO ) + 4.5 ) );
    leafC = leafO + ( leafC - leafO ) * mix( vec3( 1.0 ), vec3( mix( ${f(C.wide[0])}, 1.0, w42H.x ), mix( ${f(C.tall[0])}, 1.0, w42H.y ), mix( ${f(C.wide[0])}, 1.0, w42H.x ) ), w42Crown );
    leafK *= mix( 1.0, mix( ${f(C.size[0])}, 1.0, w42H.z ), w42Crown );
    leafK *= 1.0 - w42Crown * w42Outer * step( w42Clump, mix( ${f(C.drop[0])}, ${f(C.drop[1])}, w42Seed ) );
    leafC += w42Tall * leafRight * dot( leafC - leafO, leafRight ) * ( mix( ${f(O.head[0])}, ${f(O.head[1])}, smoothstep( -0.2, 0.35, position.y ) ) - 1.0 );
    leafK *= 1.0 - w42Tall * w42Outer * step( w42Clump, ${f(O.drop)} );
    leafK *= mix( 1.0, ${f(O.core)}, w42Tall * ( 1.0 - w42Outer ) );
    float w42HangM = w42Birch * ${f(B.hang)} * length( leafMI[ 1 ].xyz ) * max( 0.0, ${f(B.from)} - position.y );
    leafC.y -= w42HangM;
    w42Hung = w42HangM / max( 0.5 * length( leafMI[ 1 ].xyz ) + 0.55 * leafSy, 1e-3 ) + w42Birch * ${f(B.lift)} * clamp( ( ${f(B.from)} - position.y ) / 0.4, 0.0, 1.0 );
    leafK *= mix( 1.0, ${f(B.thin)}, w42Birch * step( position.y, ${f(B.from)} ) );
    leafK *= 1.0 - w42Birch * w42Outer * step( w42Clump, ${f(B.drop)} ); }
`;
}
