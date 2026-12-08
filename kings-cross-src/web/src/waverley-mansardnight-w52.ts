// Wave 52 mansardnight (F1/F6 night; both frontage baselines 18d8ca11, wv-balmoral-east-end at night): s1 "the mansard slate is about
// the same value as the night sky, so the lit chimney stacks (x 395-420 y 235-280, x 470-520 y 215-260) read as floating"; s2 "the mansard
// slopes behind and right of the tower read as flat pale lavender-grey patches, a flat-wash leak (x 545-615 y 280-335, x 735-800 y 335-400)".
// MEASURED on 18d8ca11 night: the sky (7,13,25) sRGB, the slate a flat (24,27,39) on every plane (wave 38's even fill over one normal.y).
// Pass 2 (own capture mn1: a sheen squared over each stage left most of the slate near black, (3-11) under the tower, the same value as the
// sky again): the sheen linear up each stage and about 1.35x, so the slate reads a grey well over the sky's value with a dark foot.

/** Night only (the paint program's night lights-end hook, after balmoral-night-38; never in a day program). ASSUMED values, tuned from
 *  captures; linear colour.
 *  - `foot`: the slate's own dark, near-neutral (about (8,8,10) sRGB, a little under the sky's luma and well off its blue), where a slope
 *    meets the cornice or the stage below it.
 *  - `sheen`: a faint cool sky sheen at the top of a slope facing up and toward `key` (the facade's own key, BALMORAL_NIGHT_35's first
 *    direction), about (35,38,44) sRGB at most, graded over each of the two slate stages (`stages`, m over the street: the mansard from the
 *    cornice to the attic top, the upper stage from there to the ridge), so each plane has a dark foot and a lit brow and planes facing
 *    other ways part from each other (`side` of the sheen where a plane faces away; `upright` where it stands near vertical).
 *  - `stack`: the stone stack shafts over the attic's foot (lit by the tower's flood or not; never the tower's own stone) darkened toward
 *    where they meet the slate: times `dark` at `from` m over the attic top, to whole at `to`, so their light falls off downward.
 *  Pass 3 (the coordinator's p1 score of 4b4f5b670, night): (1) the stack tops lit as evenly as the shafts, (74,58,49) at east end (495,240)
 *  and (410,250), so they read as cut-outs: the flood from below falls off up the stack, times `stack.top` from `to` to `stack.cap` m over
 *  the attic top, and the copes and pots over `to` (the hotel's cornice stone and pot colours on UV-mapped trim) take the same; (2) the
 *  slate's upper edge against the sky by hue only: the brow reaches its top earlier on each stage (`stages`) and a little brighter; (3) the
 *  flat slate deck (geometric normal.y over `deck.flat`) seen from wv-overview x 600-650 y 255-290 one near-black (13,16,22): it takes `deck.tone`
 *  graded over `deck.span` m along the key from `deck.at` (the tower's plan, ASSUMED) by `deck.vary`, so it reads as lit by the sky.
 *  Pass 4 (the coordinator's p2 HOLD of 592a03a80: each upper stage's foot fell to (3,3,4), under the sky (8,13,26), against the lower
 *  stage's ~40-luma brow, a black sawtooth crease at east end x 430-470 y 275-287 and x 550-600 y 300-312): `foot` lifted to about 17
 *  luma with a little of the flood's warmth below it (about (21,19,18) sRGB, over the sky), and the upper stage starts at `upperFrom` of
 *  its brow, so where it meets the lower stage's brow the two sit within ~10 luma. */
export const MANSARD_NIGHT_52={
 foot:[.0058,.0051,.0047] as const,
 sheen:[.0155,.0178,.0232] as const,
 key:[-.34,-.94] as const,side:.5,upright:.55,
 stages:[[26.0,31.0],[31.9,34.4]] as const,upperFrom:.72,
 stack:{dark:.42,from:.3,to:3.2,top:.42,cap:6.0},
 deck:{flat:.95,tone:[.0085,.0098,.0128] as const,at:[55,-126] as const,span:40,vary:.35}} as const;

/** The stacks' cans' colour (waverley-frontage-balmoral.ts chimney and the paired shafts, C(0x7a6a5c)). */
export const STACK_POT_52=0x7a6a5c;

const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;

/** MANSARD_NIGHT_52 as GLSL for the hotel paint's night lights-end hook. `colours` the slate and stone vertex colours (linear), `cornice`
 *  and `mansard` (m over the street); `colours.cornice`/`pot` the stacks' copes and cans. Needs reflectedLight, totalEmissiveRadiance, uStationLampLevel, trimZone, trimHeight, vColor,
 *  vPaintStone, vBalmoralTrimUv, vStationLampNormal and vStationLampWorld. */
export function mansardNight52(o:{colours:{slate:readonly number[];stone:readonly number[];cornice:readonly number[];pot:readonly number[]};cornice:number;mansard:number}):string{
 const N=MANSARD_NIGHT_52,[a,b]=N.stages;
 const is=(c:readonly number[])=>`(1.0-step(0.003,length(vColor.rgb-${v3(c)})))`;
 return `
// mansard-night-52-begin
if (trimZone > 0.0 && uStationLampLevel > 0.0) {
  vec3 qO = reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
  // the slate: a dark foot to a faint cool brow on each stage, more facing up and toward the key, so planes part from the sky and each other
  float qSlate = ${is(o.colours.slate)}*step(${f(o.cornice)},trimHeight);
  vec3 qN = normalize(vStationLampNormal);
  // each stage its own grade from a dark foot to a full brow, so its upper edge stands off the sky (pass 3; was half a brow per stage)
  float qG = mix(smoothstep(${f(a[0])},${f(a[1])},trimHeight),mix(${f(N.upperFrom)},1.0,smoothstep(${f(b[0])},${f(b[1])},trimHeight)),step(${f(b[0])},trimHeight));
  vec2 qXZ = qN.xz/max(length(qN.xz),0.0001);
  float qFace = mix(${f(N.side)},1.0,0.5+0.5*dot(qXZ,vec2(${f(N.key[0])},${f(N.key[1])})));
  float qUp = mix(${f(N.upright)},1.0,clamp(qN.y*2.2,0.0,1.0));
  vec3 qT = ${v3(N.foot)}+${v3(N.sheen)}*qG*qFace*qUp;
  // the flat deck: one plane, so a soft sky grade along the key instead of one value
  // keyed to the GEOMETRIC normal (screen derivatives): the deck's stored normal is tipped like the slopes' (mn3: it took the upper
  // stage's dark foot, (4,6,9) in wv-overview, under the shading-normal gate)
  float qDeck = step(${f(N.deck.flat)},abs(normalize(cross(dFdx(vStationLampWorld),dFdy(vStationLampWorld))).y));
  float qAlong = clamp(0.5+dot(vStationLampWorld.xz-vec2(${f(N.deck.at[0])},${f(N.deck.at[1])}),vec2(${f(N.key[0])},${f(N.key[1])}))/${f(N.deck.span)},0.0,1.0);
  qT = mix(qT,${v3(N.deck.tone)}*(1.0+${f(N.deck.vary)}*(qAlong-0.5)*2.0),qDeck);
  // the stacks' stone grounded: dark where they meet the slate, whole up the shaft
  float qStack = step(${f(o.mansard-1.05)},trimHeight)*step(0.00001,length(vBalmoralTrimUv))*${is(o.colours.stone)}*(1.0-step(1.5,vPaintStone.y));
  float qTop = mix(1.0,${f(N.stack.top)},smoothstep(${f(o.mansard+N.stack.to)},${f(o.mansard+N.stack.cap)},trimHeight));
  float qK = mix(${f(N.stack.dark)},1.0,smoothstep(${f(o.mansard+N.stack.from)},${f(o.mansard+N.stack.to)},trimHeight))*qTop;
  // the copes and pots over the lit band: as dark as the stack's top
  float qCap = step(${f(o.mansard+N.stack.to)},trimHeight)*(step(0.00001,length(vBalmoralTrimUv))*${is(o.colours.cornice)}+${is(o.colours.pot)})*(1.0-step(1.5,vPaintStone.y));
  qStack = max(qStack,min(qCap,1.0));
  // the lit colour handed whole to the emission where either rule holds, so nothing goes below zero
  float qM = max(qSlate,qStack)*uStationLampLevel;
  vec3 qW = mix(qO*qK,qT,qSlate);
  reflectedLight.directDiffuse *= 1.0-qM;
  reflectedLight.indirectDiffuse *= 1.0-qM;
  totalEmissiveRadiance = mix(totalEmissiveRadiance,qW,qM);
}
// mansard-night-52-end`;
}
