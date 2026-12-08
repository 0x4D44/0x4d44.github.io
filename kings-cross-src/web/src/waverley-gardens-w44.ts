// Wave 44, gardens (C3; city baselines d9e12bbb s1 and s2, wv-castle-from-princes-st against R-wv3-a):
//  1. Both: "the crowns (x 260-1250, y 430-640) still about one size of rounded blob, near-identical clones in a lime-to-olive palette,
//     brighter and more uniform than wv3-a". Every castle-side broadleaf crown takes its own scale (WAVERLEY_W44_CROWNS.scale), the small
//     ones drawn in toward the top of their place so more bole shows under them; three back-row trees stand clearly above the belt
//     (WAVERLEY_W44_CROWNS.emerge); the palette is drawn from lime toward wv3-a's grey-greens, each tree its own value, some a cool dark
//     green (WAVERLEY_W44_TONE); and each crown's centre clump is shaded, so where its outer clumps break the canopy shows a dark void.
//  2. Both: "the white-flowering shrub bank (x 60-1000, y 565-610) reads as a band laid on the lawn": each shrub of the bank its own
//     height and width (an irregular top edge, varied depth), its clumps' tops staggered, its foot shaded into the ground and each shrub
//     its own leaf value (WAVERLEY_W44_BANK).
// Shader only (the leaf clumps' programs, waverley-city-trees.ts leafSprites and leafBloom): no triangles, no draws. Tone by day only (the
// species tint, applied by day; the bank's terms ride on bloomDay); the crowns' and shrubs' sizes are day and night alike, as W42's.
// (3. The birch's warmth: not taken. Its red is at W43's pinned ceiling, waverley-gardens-w43.test.ts, r/g <= .85.)

const f=(x:number)=>x.toFixed(3);

/** Castle-side broadleaf crowns (not the near tall tree, the birch or a conifer). `scale`: each crown drawn at a scale on its own seed,
 *  about a point `anchor` of its half-height above its centre when smaller (it rises off its bole) and about its foot when larger.
 *  `emerge`: three back-row trees (instance centres, MEASURED from the scene: view x 447, 603 and 1200, y 493-522, 250-305 m out,
 *  crowns 11.5-19.2 m tall) drawn `emerge[i][2]` times about their foot, so each stands some 20-35 px clear of the belt (R-wv3-a: a
 *  poplar and two limes over the rest), each at its own value `emerge[i][3]` and `emerge[i][4]` of its width (own capture g1: the 603 tree
 *  at a high value read a pale olive egg; g2 at .82 still pale). Landing scorer p2 (abf69759b): the x 603 tree (x 590-640, y 410-560)
 *  still the brightest object in the belt, MEASURED median luma 115 against its right neighbours' 75 (x 660-900, y 470-560): .34 of its
 *  value ((75/115)^2.2 at .68 before), .8 of its width. `west`: the right-edge trees (instance x under `west.x`, view x 1110-1250,
 *  y 400-560) were drawn dark cool columns by the dark group (p2: wv3-a shows bright yellow-green broadleaf there): never dark, each at
 *  `west.value`, the x 1200 emergent with them. Own capture p3a: at 1.12 still grey-green (median 74 against BASE's 85): 1.2, and
 *  not greyed but tinted `west.tint` (yellow-green, as the lit flank).
 *  Own capture g1: at .66-1.12 the belt thinned and the crag showed bare between crowns: .74-1.18. ASSUMED. */
export const WAVERLEY_W44_CROWNS={scale:[.74,1.18] as const,anchor:.4,emerge:[[-586.8,281.6,1.4,.34,.8],[-748.6,296.6,1.45,1.2,1],[-547.5,274.6,1.65,.68,1]] as const,west:{x:-735,value:1.2,tint:[1.04,1.03,.8] as const}} as const;
/** The palette by day, over the species and W43 depth tones (linear multipliers on the leaf colour). MEASURED (sRGB, R-wv3-a crowns
 *  x 0-1600, y 460-800: median luma 94, saturation .44, hue 80 degrees; its dark right group x 1000-1300, y 540-780: luma 68, hue 103,
 *  saturation .41; the crag x 480-620, y 380-470, 97: crowns 0.97 of the crag). d9e12bbb's belt (x 260-1250, y 430-560): luma 69,
 *  saturation .59 (.67 in its lower half), hue 83; its crag (x 700-900, y 410-470) 66: crowns 1.05 of the crag. So every crown is drawn
 *  toward grey (`grey`: red and blue up against green, saturation about .59 to .46), a share `dark` of trees (more in the back rows,
 *  `darkBack`) a cool dark green (`cool`, hue toward 100 degrees), the rest each its own value in `value`; the centre clump `core`
 *  (the void under a broken canopy). ASSUMED to those ratios. Landing scorer p1 (d963356de: a faint teal-grey cast on a few left
 *  crowns, x 250-330, y 420-470): the dark trees' blue under their green (was .86 over .74), cool by their red alone. */
export const WAVERLEY_W44_TONE={grey:[1.16,1,1.55] as const,dark:.18,darkBack:.34,cool:[.6,.74,.68] as const,value:[.8,1.08] as const,core:.66} as const;
/** The bank (the bloom draw's shrubs): each shrub `tall` of its height on its own seed (lowered only: the bank-shrub cap stands) and
 *  `wide` of its width; a clump above the shrub's centre lifted or dropped by up to `stagger` of its half-height (a ragged top); by day
 *  the shrub's leaves `value` of their tone on its own seed, and its lowest `footH` of the height shaded to `foot` (contact shade, no
 *  paint on the lawn, which is pinned). MEASURED (R-wv3-a bank x 60-500, y 740-830: p10 28, median 84, p90 195; d9e12bbb x 85-1000,
 *  y 565-610: p10 22, median 54, p90 115). ASSUMED tones. Own capture g1: lowered to .62 the shrubs read as flat pills: .82, the
 *  top more ragged and the widths wider, so neighbours run together. Landing scorer p1 (d963356de: "still a row of rounded pill
 *  clumps with a level top"; wv3-a a dense continuous hedge with a rising-and-falling top): each shrub's height now follows a value
 *  noise along the bank (`run` m cells), so the top rises and falls over several shrubs, not shrub by shrub; and every shrub `wide`
 *  1.15-1.6 of its width, so neighbours on the 3 m band overlap into one hedge. Own capture p2a: lowered only (.7-1) the hedge read as
 *  a low level strip: `tall` .85-1.4, each shrub held to `cap` m over its foot (its drawn height, 1.8 of the instance's half-height, plus at most half `stagger` of it on a top clump,
 *  as leafBloom's bloomH reads it), under the 3.4 m bank-shrub cap (waverley-city-fabric.test.ts). Own capture p2b: most shrubs
 *  already stand near the cap drawn, so the cap lowered them and the hedge read lower and level: a shrub is grown only up to the cap,
 *  never cut below its own height by it (only by `tall[0]`). Landing scorer p2 (abf69759b: the right part, x 700-1000, y 580-610,
 *  still separate flat-bottomed discs floating over dark ground; its shrubs MEASURED from the scene 1.0-1.2 m in crown, 4-6 m apart):
 *  every shrub reaching at least `reach` m out across the view, so the small shrubs too run into one mass. (Own captures p3a, p3b:
 *  sinking the lower clumps .45-.9 of the half-height drew the bank's shaded foot as a near-black band along the lawn, x 85-600,
 *  y 595-615, p10 luma 30 to 5; withdrawn.) */
export const WAVERLEY_W44_BANK={tall:[.85,1.4] as const,cap:2.9,reach:3.2,wide:[1.15,1.6] as const,stagger:.5,run:7,value:[.72,1.12] as const,foot:.5,footH:.16} as const;

/** The vertex lines, inside leafSprites' castle-side block after W43's (leafO, leafC, leafK, leafS, leafSy, leafMI, leafWide, leafNearC,
 *  vLeafTint, vLeafCastle, vLeafTall in scope). In the bloom draw, the bank's lines. */
export function w44GardensGlsl(bloom:boolean):string{
 if(bloom){const K=WAVERLEY_W44_BANK;
  return `   // W44 C3: each bank shrub its own height and width, its top ragged (waverley-gardens-w44.ts)
   { float w44S = leafNoiseV( vec3( leafO.xz / ${f(K.run)}, 4.5 ) ), w44Hy = length( leafMI[ 1 ].xyz ), w44Foot = leafO.y - w44Hy;
    float w44T = min( mix( ${f(K.tall[0])}, ${f(K.tall[1])}, w44S ), max( 1.0, ${f(K.cap)} / max( 1.8 * w44Hy, 0.1 ) ) );
    leafC.y += step( leafO.y, leafC.y ) * ${f(K.stagger)} * w44Hy * ( leafHashV( floor( position * 13.0 ) + floor( leafO ) + 2.5 ) - 0.5 );
    leafC.y = w44Foot + ( leafC.y - w44Foot ) * w44T; leafSy *= w44T;
    leafWide = max( leafWide, ${f(K.reach)} / max( leafS, 0.1 ) ) * mix( ${f(K.wide[0])}, ${f(K.wide[1])}, leafHashV( floor( leafO ) + 17.5 ) ); }
`;}
 const C=WAVERLEY_W44_CROWNS,T=WAVERLEY_W44_TONE;
 return `   // W44 C3: castle-side crowns each their own scale, three standing above the belt; the palette greyed toward wv3-a, each tree its own value (waverley-gardens-w44.ts)
   { float w44Birch = step( length( leafO.xz - vec2( -602.6, 72.0 ) ), 0.5 );
    float w44Tree = vLeafCastle * ( 1.0 - leafCone ) * ( 1.0 - w44Birch ) * ( 1.0 - vLeafTall * leafNearC * step( 2.6, leafS ) );
    float w44S = leafHashV( floor( leafO ) + 21.5 ), w44Hy = 0.5 * length( leafMI[ 1 ].xyz );
    float w44E = 0.0, w44EV = 0.0, w44EN = 0.0;
${C.emerge.map(([x,z,s,v,n])=>`    { float w44I = step( length( leafO.xz - vec2( ${f(x)}, ${f(z)} ) ), 0.5 ); w44E += w44I * ${f(s)}; w44EV += w44I * ${f(v)}; w44EN += w44I * ${f(n)}; }`).join('\n')}
    float w44Em = step( 0.5, w44E ) * w44Tree, w44West = step( leafO.x, ${f(C.west.x)} );
    float w44K = mix( 1.0, mix( mix( ${f(C.scale[0])}, ${f(C.scale[1])}, w44S ), w44E, step( 0.5, w44E ) ), w44Tree );
    float w44A = leafO.y + w44Hy * mix( ${f(C.anchor)}, -1.0, step( 1.0, w44K ) );
    leafC = vec3( leafO.x, w44A, leafO.z ) + ( leafC - vec3( leafO.x, w44A, leafO.z ) ) * w44K;
    leafS *= w44K; leafSy *= w44K;
    leafC.xz = leafO.xz + ( leafC.xz - leafO.xz ) * mix( 1.0, w44EN, w44Em ); leafS *= mix( 1.0, w44EN, w44Em );
    float w44Back = smoothstep( 230.0, 285.0, length( leafO.xz - vec2( -600.0, 30.0 ) ) ), w44Dk = step( leafHashV( floor( leafO ) + 25.5 ), mix( ${f(T.dark)}, ${f(T.darkBack)}, w44Back ) ) * ( 1.0 - w44West ) * ( 1.0 - w44Em );
    vec3 w44Tone = mix( vec3( ${T.grey.map(f).join(', ')} ) / ${f(.2126*T.grey[0]+.7152*T.grey[1]+.0722*T.grey[2])}, vec3( ${C.west.tint.map(f).join(', ')} ), w44West ) * mix( vec3( mix( mix( mix( ${f(T.value[0])}, ${f(T.value[1])}, leafHashV( floor( leafO ) + 29.5 ) ), ${f(C.west.value)}, w44West ), w44EV, step( 0.5, w44E ) ) ), vec3( ${T.cool.map(f).join(', ')} ), w44Dk );
    vLeafTint.rgb *= mix( vec3( 1.0 ), w44Tone * mix( ${f(T.core)}, 1.0, step( 0.25, length( position ) ) ), w44Tree ); }
`;
}

/** The bloom draw's fragment lines, after W43's (bloomDay, bloomH, vBloomFoot in scope). */
/** Landing scorer p1 (d963356de, the C3 blocker): "crowns still rounded ball clusters; wv3-a shows sun-lit and shadowed lobes on each
 *  crown, brighter sunlit yellow-green on the lit sides; the lit-versus-shade contrast inside each crown is what's missing". R-wv3-a's
 *  light comes from the viewer's left and above (the crowns' left flanks lit, their right flanks and undersides in shade; the lawn's
 *  shadows fall to the right). A castle-side crown, by day, is lit across its own ellipsoid (leafNc, the crown's normal as the eye sees
 *  it) from `dir` (view space, up and to the left): toward it `lit` times, tinted `tint` (yellow-green), away from it `shade`, eased over
 *  `at`. The sun-direction halves (CROWN_HALVES) stay under it. MEASURED (R-wv3-a, sRGB luma, the left crowns x 150-650, y 470-700: p10
 *  55, p90 197, 3.6:1; d9e12bbb's belt p10 31, p90 127, 4.1:1 but spread across the belt, not inside a crown). ASSUMED tones.
 *  Own capture p2a: at tint .74 blue the belt's saturation rose back to .56 (p1 .51, wv3-a .44): blue .84. */
export const WAVERLEY_W44_FLANK={dir:[-.62,.78] as const,lit:1.3,tint:[1.05,1.05,.84] as const,shade:.56,at:[-.45,.55] as const} as const;

/** The leaf clumps' fragment lines, inside leafSprites' castle-side block after the CROWN_HALVES (leafNc, uLeafNight in scope). */
export function w44CrownFlankGlsl():string{
 const F=WAVERLEY_W44_FLANK;
 return `   // W44 C3: each castle-side crown lit on its left flank, shaded on its right, by day only (waverley-gardens-w44.ts WAVERLEY_W44_FLANK)
   { float w44F = smoothstep( ${f(F.at[0])}, ${f(F.at[1])}, dot( leafNc.xy, vec2( ${F.dir.map(f).join(', ')} ) ) );
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ${f(F.shade)} ), ${f(F.lit)} * vec3( ${F.tint.map(f).join(', ')} ), w44F ), 1.0 - clamp( uLeafNight, 0.0, 1.0 ) ); }
`;
}

export function w44BankGlsl():string{
 const K=WAVERLEY_W44_BANK;
 return `  // W44 C3: each bank shrub its own leaf value, its foot shaded into the ground (waverley-gardens-w44.ts)
  { float w44V = mix( ${f(K.value[0])}, ${f(K.value[1])}, fract( sin( vBloomFoot.x * 91.7 + vBloomFoot.y * 47.3 ) * 43758.5 ) );
   diffuseColor.rgb *= mix( 1.0, w44V * mix( ${f(K.foot)}, 1.0, smoothstep( 0.0, ${f(K.footH)}, bloomH ) ), bloomDay ); }
`;
}
