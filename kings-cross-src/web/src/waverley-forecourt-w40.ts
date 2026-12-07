// Waverley wave 40 forecourt (F1, F6; both frontage baselines on b3b73706): the ground across the bottom of wv-balmoral-east-end,
// x 0-1280, y 715-800, "a smeared brown, with no kerb or markings" by day and "near-black despite the lamps" by night.
// MEASURED, Node raycast from the frozen eye (70, 17.86, -185): every pixel there is the city ground cover (waverley-ground-cover),
// 11-50 m out: Register House's footway under the eye (y 750-800), Princes Street's two mapped 8.5 m carriageways (y 720-750, SOURCED
// OSM: (-60,-110)-(64,-150) and (-60,-116)-(46,-152)-(82,-162)), the Balmoral's footway (y 712-720) and, at the frame's left, the mouth
// of North Bridge (its mapped 11 m line (84,-156)-(102,-86)). The cover's map is a texel a metre, so all of that was one tan smear.
// As W37 did for the Castle view (waverley-city-ground.ts PRINCES_ROAD), the cover's program draws the street from its axis near this
// eye instead. Nothing here is Network Rail data.
import type {Pt} from '../../core/geo.ts';

/** W40 F6/F1: Princes Street's east end, drawn from its axis `a` to `b` (MEASURED: the midline of the two mapped carriageways, SOURCED
 *  OSM lines above, moved .6 m north so the mapped lamps stand at its kerbs: the north kerb's at u 7.75, the south's at -8.39) only while the camera stands within `near` m of the east-end eye (`eye`, the frozen camera: no other frozen view is
 *  within 79 m) and `reach` m either way along the street from it (faded over the last `fade`). Across the street, the eye's (north)
 *  side positive: tarmac `half` m either side (its gutters `gutter.tone` darker over `gutter.width` m), a granite kerb `kerb` m wide each
 *  side (the far kerb's `face` m vertical face shown where it stands in the view, `faceTone` of the kerb), flagged footways (`flags` m in
 *  stretcher bond, `joint` darker, faded as a pixel spans `flagFade` m; own capture p2: .9 x .6 m flags faded at .12 m drew none at native size, so Caithness-size
 *  1.2 x .9 m flags, 4 cm joints `joint` darker, out to .45 m a pixel) `foot` m out under the Balmoral's front and `back` m behind the
 *  eye on Register House's side. North Bridge's mouth (`nb`, its mapped line, `half` m either side) is tarmac on the hotel's side, kerbed.
 *  White markings (`line`): a dashed centre line and a dashed lane line each side, and at `cross` (ASSUMED: before the hotel's north
 *  front, x 66, mid-frame) a signal crossing `cross.half` m either side of its line, its edges broken (`cross.mark`) and a stop line
 *  `stop.width` m wide `stop.gap` m before it on each side's approach (traffic keeps left: eastbound on the north half). ASSUMED widths,
 *  tones and markings (UK diagrams 1001, 1004, 1005, 1055.1 style); the tones set as ratios to the hotel's lit stone in the same frame:
 *  R-wv2-a2 MEASURED, the road's median luminance .85 of the hotel front's (38.7 against 44.7, x 0-1600 y 960-1150 and x 700-1500 y
 *  300-700), so the tarmac is W37's (rendered about 80 against the hotel's 95 at noon, BASE b3b73706). */
export const FORECOURT={a:[-60.18,-113.57] as Pt,b:[81.82,-159.47] as Pt,eye:[70,-185] as Pt,near:[40,60] as const,reach:60,fade:15,back:6,half:7.4,kerb:.3,face:.15,faceTone:.55,
 gutter:{width:.4,tone:.8},foot:12,nb:{a:[84,-156] as Pt,b:[102,-86] as Pt,half:5.5},
 tarmac:[.3,.305,.315] as const,kerbTone:[.47,.465,.44] as const,footway:[.34,.335,.325] as const,flags:[1.2,.9] as const,flagFade:.45,joint:.3,
 line:{width:.15,tone:[.8,.8,.77] as const,lanes:4.05,lane:[3,12] as const,centre:[6,9] as const},stop:{width:.3,gap:1.7},cross:{at:66,half:2,width:.2,mark:[.6,1.2] as const},
 grain:{cells:[.18,.6,5] as const,amp:[.06,.06,.1] as const},even:.9} as const;

/** The street's frame: its unit direction `t` along `a` to `b` (east), the normal `n` toward the eye's side (north), where the eye and the
 *  crossing fall along it. */
export const forecourtFrame=()=>{const R=FORECOURT,l=Math.hypot(R.b[0]-R.a[0],R.b[1]-R.a[1]),t:Pt=[(R.b[0]-R.a[0])/l,(R.b[1]-R.a[1])/l];let n:Pt=[-t[1],t[0]];
 const ex=R.eye[0]-R.a[0],ez=R.eye[1]-R.a[1];if(ex*n[0]+ez*n[1]<0)n=[-n[0],-n[1]];
 const along=(p:Pt)=>(p[0]-R.a[0])*t[0]+(p[1]-R.a[1])*t[1],across=(p:Pt)=>(p[0]-R.a[0])*n[0]+(p[1]-R.a[1])*n[1];
 return {t,n,eyeV:along(R.eye),eyeU:across(R.eye),crossV:along([R.cross.at,R.a[1]+(R.cross.at-R.a[0])*(R.b[1]-R.a[1])/(R.b[0]-R.a[0])]),along,across};};

const f=(v:number)=>v.toFixed(4),lin=(c:readonly number[])=>`vec3( ${c.map(v=>f(Math.pow(v,2.2))).join(', ')} )`,v2=(p:readonly number[])=>`vec2( ${f(p[0]!)}, ${f(p[1]!)} )`;
/** The fragment's place on the street (fcU across, fcV along) and how far it is drawn (fcIn); `w` is the world position's varying. */
const placeGlsl=(w:string)=>{const R=FORECOURT,{t,n,eyeV,eyeU}=forecourtFrame();
 return `vec2 fcP = ${w}.xz - ${v2(R.a)};
  float fcU = dot( fcP, ${v2(n)} ), fcV = dot( fcP, ${v2(t)} );
  float fcIn = ( 1.0 - smoothstep( ${f(R.near[0])}, ${f(R.near[1])}, distance( cameraPosition.xz, ${v2(R.eye)} ) ) ) * ( 1.0 - smoothstep( ${f(R.reach-R.fade)}, ${f(R.reach)}, abs( fcV - ${f(eyeV)} ) ) )
   * step( ${f(-(R.half+R.kerb+R.foot))}, fcU ) * step( fcU, ${f(eyeU+R.back)} );`;};

/** The cover program's block (waverley-city-ground.ts groundCrisp, after Princes Street's), in the map fragment: it uses that program's
 *  prBand, tuftNoise, vCrispW, crispLawn and prRoad. */
export function forecourtGlsl():string{const R=FORECOURT,{crossV}=forecourtFrame(),nbAB=[R.nb.b[0]-R.nb.a[0],R.nb.b[1]-R.nb.a[1]];
 const dash=(x:string,w:string,[m,p]:readonly number[])=>`( prBand( mod( ${x}, ${f(p!)} ), 0.0, ${f(m!)}, ${w} ) + prBand( mod( ${x}, ${f(p!)} ) - ${f(p!)}, 0.0, ${f(m!)}, ${w} ) )`;
 return ` // W40 F6: Princes Street's east end drawn from its axis before the Balmoral (waverley-forecourt-w40.ts FORECOURT)
 { ${placeGlsl('vCrispW')}
  if ( fcIn > 0.0 ) {
   float wu = max( fwidth( fcU ), 1e-4 ), wv = max( fwidth( fcV ), 1e-4 ), fcPx = wu + wv;
   float fcCu = dot( cameraPosition.xz - ${v2(R.a)}, ${v2(forecourtFrame().n)} );
   // the far (hotel side) kerb's face shows to an eye on the north side, standing over the street
   float fcH = max( cameraPosition.y - vCrispW.y, 0.3 ), fcS = ${f(R.face)} * max( fcCu - fcU, 0.0 ) / fcH * step( ${f(R.half)}, fcCu );
   float road = prBand( fcU, ${f(-R.half)}, ${f(R.half)}, wu );
   float kerbN = prBand( fcU, ${f(R.half)}, ${f(R.half+R.kerb)}, wu );
   float faceS = prBand( fcU, ${f(-R.half)} - fcS, ${f(-R.half)}, wu );
   float kerbS = prBand( fcU, ${f(-R.half-R.kerb)} - fcS, ${f(-R.half)} - fcS, wu );
   float footS = prBand( fcU, ${f(-R.half-R.kerb-R.foot)}, ${f(-R.half-R.kerb)} - fcS, wu );
   float footN = prBand( fcU, ${f(R.half+R.kerb)}, 1e4, wu );
   // North Bridge's mouth on the hotel's side: tarmac within nb.half of its line, kerbed
   vec2 nbAB = ${v2(nbAB)};
   vec2 nbQ = vCrispW.xz - ${v2(R.nb.a)} - nbAB * clamp( dot( vCrispW.xz - ${v2(R.nb.a)}, nbAB ) / ${f(nbAB[0]!*nbAB[0]!+nbAB[1]!*nbAB[1]!)}, 0.0, 1.0 );
   float nbD = length( nbQ ), nbW = max( fwidth( nbD ), 1e-4 ), nbSide = 1.0 - prBand( fcU, ${f(-R.half)} - fcS, 1e4, wu );
   float nbRoad = prBand( nbD, -1.0, ${f(R.nb.half)}, nbW ) * nbSide, nbKerb = prBand( nbD, ${f(R.nb.half)}, ${f(R.nb.half+R.kerb)}, nbW ) * nbSide;
   float nbOff = clamp( nbRoad + nbKerb, 0.0, 1.0 );
   faceS *= 1.0 - nbOff; kerbS *= 1.0 - nbOff; footS *= 1.0 - nbOff;
   float fcCov = road + nbRoad + kerbN + kerbS + nbKerb + faceS + footS + footN;
   // the tarmac: grained, its gutters darker, its white lines
   float fcG = 1.0 ${R.grain.cells.map((c,i)=>`+ ${f(R.grain.amp[i]!)} * ( 2.0 * tuftNoise( vec2( fcU, fcV ) / ${f(c)} + ${f(13.1+i*4.7)} ) - 1.0 ) * ( 1.0 - smoothstep( ${f(c*.25)}, ${f(c)}, fcPx ) )`).join(' ')};
   vec3 tar = ${lin(R.tarmac)} * fcG * mix( 1.0, ${f(R.gutter.tone)}, ( 1.0 - prBand( abs( fcU ), -1.0, ${f(R.half-R.gutter.width)}, wu ) ) * ( 1.0 - nbRoad ) );
   float lines = prBand( abs( fcU ), 0.0, ${f(R.line.width/2)}, wu ) * ${dash('fcV','wv',R.line.centre)}
    + prBand( abs( fcU ), ${f(R.line.lanes-R.line.width/2)}, ${f(R.line.lanes+R.line.width/2)}, wu ) * ${dash('fcV','wv',R.line.lane)};
   float fcX = fcV - ${f(crossV)};
   // the crossing: no running lines across it; its broken edges, and each approach's stop line (eastbound on the north half)
   lines *= 1.0 - prBand( fcX, ${f(-R.cross.half-R.stop.gap-R.stop.width)}, ${f(R.cross.half+R.stop.gap+R.stop.width)}, wv );
   lines += ( prBand( abs( fcX ), ${f(R.cross.half-R.cross.width)}, ${f(R.cross.half)}, wv ) * ${dash(`fcU + ${f(R.half)}`,'wu',R.cross.mark)}
    + prBand( fcX, ${f(-R.cross.half-R.stop.gap-R.stop.width)}, ${f(-R.cross.half-R.stop.gap)}, wv ) * prBand( fcU, 0.1, ${f(R.half-.2)}, wu )
    + prBand( fcX, ${f(R.cross.half+R.stop.gap)}, ${f(R.cross.half+R.stop.gap+R.stop.width)}, wv ) * prBand( fcU, ${f(-R.half+.2)}, -0.1, wu ) ) * prBand( fcU, ${f(-R.half)}, ${f(R.half)}, wu );
   tar = mix( tar, ${lin(R.line.tone)} * ( 0.92 + 0.08 * fcG ), clamp( lines, 0.0, 1.0 ) * road );
   // the flags in stretcher bond, their joints faint near the eye
   float jt = 1.0 - smoothstep( ${f(R.flagFade*.5)}, ${f(R.flagFade)}, fcPx );
   float jU = ${dash('fcU','wu',[.04,R.flags[0]])};
   float jW = fcV + 0.5 * ${f(R.flags[1])} * mod( floor( fcU / ${f(R.flags[0])} ), 2.0 );
   float jV = ${dash('jW','wv',[.04,R.flags[1]])};
   vec3 foot = ${lin(R.footway)} * ( 1.0 + 0.05 * ( 2.0 * tuftNoise( vec2( fcU, fcV ) / 0.35 + 2.7 ) - 1.0 ) * ( 1.0 - smoothstep( 0.1, 0.35, fcPx ) ) + 0.04 * ( 2.0 * tuftNoise( vec2( fcU, fcV ) / 9.0 + 6.9 ) - 1.0 ) ) * ( 1.0 - ${f(R.joint)} * jt * clamp( jU + jV, 0.0, 1.0 ) );
   vec3 kerbC = ${lin(R.kerbTone)} * ( 0.94 + 0.12 * tuftNoise( vec2( fcU, fcV ) / 0.5 ) );
   vec3 fcTone = tar * ( road + nbRoad ) + kerbC * ( kerbN + kerbS + nbKerb ) + kerbC * ${f(R.faceTone)} * faceS + foot * ( footS + footN );
   float fcOn = fcIn * clamp( fcCov, 0.0, 1.0 );
   diffuseColor.rgb = mix( diffuseColor.rgb, fcTone / max( fcCov, 1e-4 ), fcOn );
   prRoad = max( prRoad, fcOn ); // lit as one even surface, as Princes Street's west end (PRINCES_ROAD.even)
   crispLawn *= 1.0 - fcOn;
  } }`;}

/** W40 F6 night (both frontage baselines, b3b73706: wv-balmoral-east-end x 0-1280, y 715-800 "near-black despite the lamps", MEASURED
 *  BASE luminance median 10.9, (7, 11, 21)): on the street drawn above, a warm pool round the foot of each street lamp that lights it
 *  (`lamps`, x z: MEASURED, Node, waverley-lamps.ts waverleyLampSpots, the five within 62 m of the eye that stand in or just off the
 *  frame), `gain` at its core falling as a gaussian over `core` m, and a broad spill `fill` over `spread` m that keeps the ground between
 *  the pools off black, over a floor `floor`; in the lamps' colour (`colour`, after the city's sodium-amber street lighting). Emissive over
 *  the surface's own colour, so tarmac stays darker than kerb and flags; every pool's core stays under the strip's noon value (checked in
 *  the capture). Night program only, and only where the day block draws (FORECOURT's place and the camera's reach). ASSUMED amounts; own capture p2: gain 1.1, core 3.6, fill .3 over 12 m lit the north footway
 *  as one band brighter than noon (p90 105-112 against 96-97 in x 768-1152), so gain .55 over 3 m, fill .18 over 9 m. */
export const FORECOURT_NIGHT={lamps:[[56.4,-159.4],[46.1,-162],[47.3,-139.5],[92.1,-147.7],[85.7,-125.6]] as readonly Pt[],colour:[1,.74,.46] as const,gain:.55,core:3,fill:.18,spread:9,floor:.06} as const;
/** The ground cover's night block (waverley-night.ts, with LAWN_NIGHT's, in the emissive part of the night program only). */
export function forecourtNight():string{const N=FORECOURT_NIGHT;
 return `
// W40 F6 night: lamp pools on Princes Street's east end (waverley-forecourt-w40.ts FORECOURT_NIGHT)
{ ${placeGlsl('vStationLampWorld')}
  if ( fcIn > 0.0 && uStationLampLevel > 0.0 ) {
   float fcL = ${f(N.floor)};
${N.lamps.map(p=>`   { vec2 fcD = vStationLampWorld.xz - ${v2(p)}; float fcQ = dot( fcD, fcD ); fcL += ${f(N.gain)} * exp( -fcQ / ${f(N.core*N.core)} ) + ${f(N.fill)} * exp( -fcQ / ${f(N.spread*N.spread)} ); }`).join('\n')}
   totalEmissiveRadiance += uStationLampLevel * fcIn * vec3( ${N.colour.map(f).join(', ')} ) * diffuseColor.rgb * fcL;
  } }`;}
