// Wave 43, gardens (C3; city baselines 38ed197f s1 and s2, wv-castle-from-princes-st against R-wv3-a):
//  1. Both: "the crowns along the castle side (x 260-1250, y 430-640) mostly closed rounded clones with no sky gaps". A castle-side
//     crown's upper outer clumps stand out from it by a share drawn per clump, each a little smaller (a ragged top with sky or rock
//     between its leaf masses), and every crown takes a tone by its depth in the belt: the front rows sunlit yellow-green, the rows
//     behind them, against the crag, darker and cooler, each tree its own value (WAVERLEY_W43_CROWNS).
//  2. s1: "the tall tree (x 130-300, y 300-650) a dense closed mass, its trunk detached from the crown": its lower clumps drawn round
//     to the eye's side of the bole, so the bole runs up into the leaves, and its inner clumps shaded, the hollow of an open crown
//     (WAVERLEY_W43_TALL). s2: "the birch (x 698-736, y 490-640) a pale ghostly column": its leaves a fresh mid-green, not the pale
//     budding tint (WAVERLEY_W43_BIRCH).
//  3. Both: "the white-flowering shrub bank (x 85-1000, y 565-610) sits on the lawn like a band": by day its leaves are shaded into
//     rounded dark-green masses with deep shade between them, the blossom gathered on the masses' lit tops (WAVERLEY_W43_BANK).
// Shader only (the leaf clumps' programs, waverley-city-trees.ts leafSprites and leafBloom): no triangles, no draws. Day only where it
// is tone (the species tint is the day's, the bank's terms ride on bloomDay); the clump moves are day and night alike, as W42's.

const f=(x:number)=>x.toFixed(3);

/** Depth from the castle view's eye (-600, 30), horizontal m: a castle-side tree crown nearer than `front[0]` takes `lit` (linear,
 *  over its species tint), one past `front[1]` `back`, eased between; near trees (closer than `near`) only `nearLit`. Each tree's value
 *  then `vary` either way on its own seed. MEASURED (R-wv3-a, sRGB luminance over the lawn x 300-1200, y 880-1000, 117): the sunlit left
 *  crowns x 150-650, y 470-700 median 0.85 of the lawn, p90 1.68; the darker right group x 1000-1300, y 540-780, 0.58. On 38ed197f the
 *  belt x 260-560, y 440-560 reads 0.68 of the lawn and x 800-1250, y 480-600 0.64, p90 1.2: one tone. MEASURED (Node projection from the
 *  frozen eye): own capture g1 at lit 1.32 (linear; about 1.12 in sRGB) moved the belt's median 60 to 61, g2 at 1.62 to 64 (p90 107 to
 *  121, against the photo's ratio of about 75 and 148): lit 1.75.
 *  The belt's front crowns stand 210-240 m out (view y 510-560), the rows against the crag 265-310 m (y 440-500).
 *  `upper`: an outer clump above `upper.from` of the unit crown stands `upper.out` further out (a share per clump, its seed), `upper.size`
 *  of its size, so the crown's top breaks into leaf masses with sky or rock between. ASSUMED. */
export const WAVERLEY_W43_CROWNS={eye:[-600,30] as const,front:[230,285] as const,near:120,lit:[1.75,1.7,1.2] as const,nearLit:1.1,back:[.74,.8,.96] as const,vary:.2,upper:{from:.1,out:[.1,.32] as const,size:.82}} as const;
/** The near tall tree (W42's open crown, the same gate): its clumps below `low` of the unit crown drawn `pull` m further toward the eye
 *  and `close` of the way in across the view toward the bole (own capture g1: pulled only, its skirt still parted round the bole, which
 *  ran on over the leaves to y 485): the bole, 38 m out, runs up behind its own lower leaves, not over them; and its inner clumps (W42's `outer` radius) shaded to
 *  `core`: the dark hollow under an open crown. ASSUMED. */
/** Landing scorer p2 (4a3b2ccff: the belt's crowns, x 260-1250, y 430-640, and the tall tree, x 130-300, y 300-650, still closed cloned
 *  lumps; gaps from clump placement, not alpha, city-w4:29 pending): every outer clump (W42's `outer` radius) of a castle-side broadleaf
 *  crown stands `spread` times as far out and `size` of its size, the tall tree's `tallSpread` and `tallSize` (gentler: W42 p1 read it
 *  parted as floating lumps), and each takes its own width across the view in `wide`. MEASURED from spriteCrownGeometry: the 13 outer
 *  clumps stand .34-.52 of the unit crown out, .29-.38 from their nearest neighbour, each some .45-.58 in half-width: spread alone
 *  cannot part them, so `drop` more of the outer clumps are left out (zero-size quads, as W42's), on a seed per clump, the tall tree
 *  `tallDrop`: where two neighbours go the sky or rock shows through, every clump left still overlapping the centre one. ASSUMED. */
export const WAVERLEY_W43_OPEN={spread:1.14,size:.85,drop:.28,tallSpread:1.08,tallSize:.9,tallDrop:.12,wide:[.78,1.22] as const} as const;
export const WAVERLEY_W43_TALL={low:-.05,pull:1.6,close:.45,core:.62} as const;
/** The specimen birch (at WAVERLEY_W42_BIRCH.at): its species tint `tint` (linear, over the leaf family's lime): R-wv3-a's birch
 *  leaves MEASURED 119,135,76 sRGB, a fresh mid-green, where the budding tint (LEAF_SPECIES' last kind, 1.2,1.02,2.7) drew it a pale
 *  grey column. Own capture g1: at .92,1.02,.62 it stayed a pale mint column (the tall form's desaturation, TAPER.desat, under it): a deeper,
 *  yellower green. Own capture g2: its hue hardly moved (the family's hue under it is near that already), and the column stayed pale
 *  for want of shade inside it: its centre clump `inner` of its tone and its lower clumps `low` (gently: W42's landing scorer named a
 *  near-black lower lobe), so it reads as leaf masses round a shaded middle. ASSUMED.
 *  Landing scorer p1 (c74eb530e: still pale, median 99; R-wv3-a a slim tree of darker green leaves on a white stem): the tint a deep,
 *  saturated green `tint` (red and blue well under green, so it carries colour through the tall form's grey, TAPER.desat), and each clump
 *  its own tone in `leaf` (leaf-level contrast). The stem is the trunks' (BIRCH_SPECIMEN.bark), untouched. ASSUMED.
 *  Landing scorer p2 (4a3b2ccff: hue 95 degrees, cooler than its neighbours' HSV 0.22-0.24, 79-86 degrees): red up, its value kept
 *  (the tint's luminance .69 as before). ASSUMED. */
export const WAVERLEY_W43_BIRCH={at:[-602.6,72] as const,tint:[.64,.78,.1] as const,inner:.72,low:.88,leaf:[.68,1.18] as const} as const;
/** The flowering bank by day: a value noise `cell` m across (about 30 px at the bank's 100-250 m) parts it into masses, a fragment in
 *  a hollow (`at`, eased) shaded to `hollow` and on a mass up to `mass`; the shade also deepens toward the bank's foot (`foot`, under
 *  `footH` of its height). The blossom (W32, W37) is shaded with its leaves, and white `heads` (`head` m noise past `headCut`) gather on the
 *  masses' tops, `headPeak` of the way to `headTone`. MEASURED (R-wv3-a, sRGB luminance, the bank x 60-500, y 740-830, against the lawn
 *  117): median 0.72, p10 0.24, p90 1.67 of the lawn; on 38ed197f (x 230-400, y 568-605 against the lawn x 230-440, y 615-640, 88):
 *  median 0.98, p10 0.50, p90 1.61: as bright as its lawn, an even band. ASSUMED cell and tones, to that ratio.
 *  Landing scorer p1 (c74eb530e: a few heads near x 600, y 565 flat white smears): a pale fragment (linear luminance over `breakFrom`)
 *  is darkened to `breakDark` where a `breakCell` m noise (about 4 px at the bank) falls under `breakAt`: small clusters. ASSUMED. */
export const WAVERLEY_W43_BANK={cell:2.6,at:[.3,.68] as const,hollow:.3,mass:.86,foot:.55,footH:.45,head:.75,headCut:.62,headPeak:.9,headTone:[.96,.96,.92] as const,breakCell:.4,breakAt:[.42,.56] as const,breakDark:.4,breakFrom:[.3,.6] as const} as const;

/** The vertex lines, inside leafSprites' castle-side block after the species tint (leafO, leafC, leafK, leafS, leafNearC, leafRight,
 *  vLeafTint, vLeafCastle, vLeafTall in scope). Not the bloom draw. */
export function w43GardensGlsl(bloom:boolean):string{
 if(bloom)return '';
 const C=WAVERLEY_W43_CROWNS,T=WAVERLEY_W43_TALL,B=WAVERLEY_W43_BIRCH,O=WAVERLEY_W43_OPEN;
 return `   // W43 C3: castle-side crowns toned by their depth in the belt, their tops broken; the tall tree's bole under its leaves; the birch green (waverley-gardens-w43.ts)
   { float w43Tree = vLeafCastle * ( 1.0 - leafCone ), w43Seed = leafHashV( floor( leafO ) + 6.5 ), w43Clump = leafHashV( floor( position * 11.0 ) + floor( leafO ) + 7.5 );
    float w43Birch = w43Tree * step( length( leafO.xz - vec2( ${f(B.at[0])}, ${f(B.at[1])} ) ), 0.5 );
    float w43Tall = w43Tree * vLeafTall * leafNearC * step( 2.6, leafS ) * ( 1.0 - w43Birch );
    float w43Crown = w43Tree * ( 1.0 - w43Tall ) * ( 1.0 - w43Birch ), w43Outer = step( 0.25, length( position ) );
    float w43D = length( leafO.xz - vec2( ${f(C.eye[0])}, ${f(C.eye[1])} ) ), w43Back = smoothstep( ${f(C.front[0])}, ${f(C.front[1])}, w43D );
    vec3 w43Tone = mix( mix( vec3( ${f(C.nearLit)} ), vec3( ${C.lit.map(f).join(', ')} ), step( ${f(C.near)}, w43D ) ), vec3( ${C.back.map(f).join(', ')} ), w43Back );
    vLeafTint.rgb *= mix( vec3( 1.0 ), w43Tone * ( 1.0 + ${f(C.vary)} * ( 2.0 * w43Seed - 1.0 ) ), w43Tree * ( 1.0 - w43Birch ) );
    float w43Up = w43Crown * w43Outer * step( ${f(C.upper.from)}, position.y ) * mix( ${f(C.upper.out[0])}, ${f(C.upper.out[1])}, w43Clump );
    leafC = leafO + ( leafC - leafO ) * ( 1.0 + w43Up );
    leafK *= mix( 1.0, ${f(C.upper.size)}, step( 0.001, w43Up ) );
    // pass 5 (landing scorer p2: still closed cloned lumps; the tall tree too): every outer clump of a crown, and of the tall tree, stands
    // further out and smaller, sky or rock between them, each clump its own width (WAVERLEY_W43_OPEN)
    float w43Open = w43Crown * w43Outer, w43OpenT = w43Tall * w43Outer;
    leafC = leafO + ( leafC - leafO ) * ( 1.0 + ${f(O.spread-1)} * w43Open + ${f(O.tallSpread-1)} * w43OpenT );
    leafK *= mix( 1.0, ${f(O.size)}, w43Open ) * mix( 1.0, ${f(O.tallSize)}, w43OpenT );
    float w43Gone = leafHashV( floor( position * 17.0 ) + floor( leafO ) + 11.5 );
    leafK *= 1.0 - w43Open * step( w43Gone, ${f(O.drop)} ) - w43OpenT * step( w43Gone, ${f(O.tallDrop)} );
    leafWide *= mix( 1.0, mix( ${f(O.wide[0])}, ${f(O.wide[1])}, leafHashV( floor( position * 7.0 ) + floor( leafO ) + 9.5 ) ), w43Open + w43OpenT );
    leafC += w43Tall * step( position.y, ${f(T.low)} ) * ( ${f(T.pull)} * normalize( cameraPosition - leafO ) - ${f(T.close)} * leafRight * dot( leafC - leafO, leafRight ) );
    vLeafTint.rgb *= mix( 1.0, ${f(T.core)}, w43Tall * ( 1.0 - w43Outer ) );
    vLeafTint.rgb = mix( vLeafTint.rgb, vec3( ${B.tint.map(f).join(', ')} ) * mix( ${f(B.inner)}, 1.0, w43Outer ) * mix( ${f(B.low)}, 1.0, step( 0.0, position.y ) ) * mix( ${f(B.leaf[0])}, ${f(B.leaf[1])}, w43Clump ), w43Birch ); }
`;
}

/** The bloom draw's fragment lines, at the end of leafBloom's block (bloomDay, bloomH, vLeafW in scope). */
export function w43BankGlsl():string{
 const K=WAVERLEY_W43_BANK;
 return `  // W43 C3: the bank parted into dark-green masses, deep shade between, blossom heads on their tops (waverley-gardens-w43.ts)
  { float w43M = smoothstep( ${f(K.at[0])}, ${f(K.at[1])}, 0.7 * leafNoise( vLeafW / ${f(K.cell)} + 3.9 ) + 0.3 * leafNoise( vLeafW / ${f(K.cell*.45)} + 1.3 ) );
   float w43Foot = mix( ${f(K.foot)}, 1.0, smoothstep( 0.0, ${f(K.footH)}, bloomH ) );
   diffuseColor.rgb *= mix( 1.0, mix( ${f(K.hollow)}, ${f(K.mass)}, w43M ) * w43Foot, bloomDay );
   float w43Head = ${f(K.headPeak)} * smoothstep( ${f(K.headCut)}, ${f(K.headCut+.1)}, leafNoise( vLeafW / ${f(K.head)} + 5.5 ) ) * smoothstep( 0.55, 0.9, w43M ) * smoothstep( 0.35, 0.7, bloomH ) * bloomDay;
   diffuseColor.rgb = mix( diffuseColor.rgb, pow( vec3( ${K.headTone.map(f).join(', ')} ), vec3( 2.2 ) ), w43Head );
   // pass 4: every white patch (W32 bloom, W37 trusses, the heads) broken into small clusters, dark leaf between (WAVERLEY_W43_BANK.break*)
   float w43Bright = smoothstep( ${f(K.breakFrom[0])}, ${f(K.breakFrom[1])}, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
   diffuseColor.rgb *= mix( 1.0, mix( ${f(K.breakDark)}, 1.0, smoothstep( ${f(K.breakAt[0])}, ${f(K.breakAt[1])}, leafNoise( vLeafW / ${f(K.breakCell)} + 9.1 ) ) ), w43Bright * bloomDay ); }
`;
}
