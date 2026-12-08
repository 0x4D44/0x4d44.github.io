// Wave 51 Balmoral shopfronts (F1, F5 night; both frontage baselines 53eef0fc s1/s2: "the ground-floor shopfronts are plain glazed boxes",
// wv-balmoral-east-end x 355-665 y 665-715; after dark "the awnings are saturated red, green and blue strips", x 360-665 y 665-690).
// Shader only: no triangle, no draw. Two GLSL chunks spliced into wave 37's shop37 (waverley-frontage-w37.ts), inside its shop test, so
// they reach only the shop bays (BALMORAL_W37.shop) and reuse its locals (qU, qA, qY, qPu, qPy, qIn, qGl, qSt, qHd, qFa, qMo, qMu, qR,
// qPaint, qCol; qGlass in the second).
//  - Each shop framed as a Victorian shopfront set in its arch (R-wv2-a2): painted pilasters at its sides, a recessed central door bay
//    (dark reveals either side of a half-glazed door with a kick panel), one mullion either side of the door, a transom bar, a stallriser
//    raised to `riser` m (the pavement at the face is MEASURED 0.4-0.8 m over P along these bays, so wave 37's 0.62 m one sat under it;
//    note the frozen east-end view sees these bays only above ~1.45 m over P, MEASURED by raycast, the street rising between camera and
//    hotel, so its stallrisers and kick panels stay hidden there)
//    and head in the shop's paint; a fascia in its paint holding a darker blank sign panel (no lettering), and pale console brackets over the
//    pilasters closing the fascia at each end, so the row reads as separate shops, not one strip of glass. Each shop its own paint.
//  - After dark (the night program; gated on the lamps' level by shop37's own gate): the fascia a dark board lit by the street lamps,
//    warm and only a little of its paint's hue (was its full paint, so red, green and blue strips), the sign panel lit warm; the display
//    glass warm like the hotel's lit rooms (BALMORAL_NIGHT_37.room) and never cool; the door glass dimmer, set back in its recess.
// Geometry in metres on the bay (BALMORAL_LEVELS.bay 4.2 m; the shop BALMORAL_W37.shop.half 1.62 m either side of the bay's centre); at the
// east end's ~13-17 px/m every member is at least ~3 px wide (pilaster 0.22 m, reveal 0.12 m each side of a 1.0 m door). ASSUMED values,
// tuned from captures; the paints are linear albedo; the sign panel (where the wave-37 fascia pin samples) under luma 0.08, the fascia's
// border `border` times the paint around it, and the stallriser's under 0.05.
import {BALMORAL_NIGHT_37,BALMORAL_W37} from './waverley-frontage-w37.ts';

export const BALMORAL_W51_SHOP={
 pilaster:.22, door:.5, reveal:.12, kick:1.0, stile:.07, mullion:.07, bar:.06,
 /** pass 3 (sf2 score: the glass ran to the ground line): the stallriser's top over P; the frozen east-end view sees these bays only above
  *  ~1.45 m (MEASURED by raycast, the street rising between camera and hotel), so ~0.4 m of it shows there */
 riser:1.85,
 /** pass 3 (sf2 score: all six shops one layout): by the bay (mod(bay+1, 3)) the door central, or at one side (`side` m off centre, the
  *  display one wide light parted at `split` m out from the centre); the transom bar `transom[0]` m in the central-door shops (a taller clerestory over door and
  *  display), `transom[1]` in the others */
 side:.78, transom:[2.65,2.85] as const, split:.62,
 /** pass 3 (sf2 score: a W-shaped mottle in shop 1's sign panel, a face whose uv derivatives jump between triangles): the edges' pixel
  *  size held under `px` m, in shop37's masks too) */
 px:.1,
 panel:{inset:[.18,.15] as const, gap:.03, border:2.2, dark:.45}, console:{width:.26},
 /** linear albedo: bottle green, oxblood, navy, charcoal, dark teal (pass 5, the p3 score: the fifth was umber, whose lit sign
  *  matched the floodlit stone's ~31 degree hue, east end x 440-475 y 669-677) */
 paint:[[.028,.08,.05],[.13,.035,.03],[.03,.05,.11],[.055,.055,.058],[.02,.075,.08]] as const,
 stall:.8, frame:.55, revealColour:[.012,.01,.009] as const,
 /** after dark; pass 3: the sign panel lit from a trough at its top (`trough`: its foot's and head's share of `panel`), each shop's display
  *  its own level (`level`) and warmth (up to `creamShare` toward cream), keyed on the bay */
 night:{warm:[1.0,.75,.5] as const, hue:.2, fascia:.02, panel:.045, trough:[.5,1.35] as const, glass:1.15, level:[.82,1.22] as const, door:.55, cream:[.753,.610,.376] as const, creamShare:.5},
} as const;

const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;
const lw='vec3(0.2126,0.7152,0.0722)';
/** antialiased 1 inside [lo, hi] of `x` (pixel size `px`) */
const band=(x:string,lo:string,hi:string,px:string)=>`clamp(0.5-((${lo})-(${x}))/${px},0.0,1.0)*clamp(0.5-((${x})-(${hi}))/${px},0.0,1.0)`;
const over=(x:string,lo:string,px:string)=>`clamp(0.5-((${lo})-(${x}))/${px},0.0,1.0)`;

/** The frame, door bay, fascia panel and consoles (after shop37's colours, before its diffuse mix). `night` reassigns qPaint to the lamp-lit
 *  fascia and keeps the consoles' stone flood. */
export function shopFrameW51(mode:'day'|'night'):string{
 const S=BALMORAL_W51_SHOP,W=BALMORAL_W37.shop,N=S.night,P=S.paint,h=W.half;
 const pick=P.map((c,i)=>i?`mix(sP,${v3(c)},step(${f(i/P.length)},sK))`:v3(c));
 const mid=(S.door+S.reveal+h-S.pilaster)/2,m=S.mullion,pLo=W.fascia[0]+S.panel.inset[0],pHi=W.fascia[1]-S.panel.inset[1];
 return `
   // wave 51 (BALMORAL_W51_SHOP): each shop framed in its own paint, a recessed door bay, a sign panel and consoles
   float sPu = min(qPu,${f(S.px)});
   float sPy = min(qPy,${f(S.px)});
   // shop37's own masks again with the held pixel sizes (its fascia faded part-way on those triangles, letting the stone's flood through)
   qIn = clamp(0.5-(qA-${f(h)})/sPu,0.0,1.0);
   qGl = qIn*${band('qY',f(W.glass[0]),f(W.glass[1]),'sPy')};
   qSt = qIn*clamp(0.5-(qY-${f(W.glass[0])})/sPy,0.0,1.0);
   qHd = qIn*step(${f(W.glass[1])},qY)*step(qY,${f(W.fascia[0])});
   qFa = qIn*${band('qY',f(W.fascia[0]),f(W.fascia[1]),'sPy')};
   qMo = qIn*step(${f(W.moulding[0])},qY);
   qCol = mix(diffuseColor.rgb,${v3(W.stall)},max(max(qSt,qHd),qGl));
   qCol = mix(qCol,qPaint,qFa);
   qCol = mix(qCol,${v3(W.dress)},qMo);
   float sK = fract(qR*7.13+0.37);
   vec3 sP = ${pick[0]};${pick.slice(1).map(p=>`\n   sP = ${p};`).join('')}
   // the layout by the bay: 0 the door central, 1 and 2 the door at one side
   float sLay = floor(vMapUv.x)+1.0;
   sLay -= 3.0*floor(sLay/3.0+0.001);
   float sSide = step(0.5,sLay)*(step(1.5,sLay)*2.0-1.0);
   float sUd = abs(qU-sSide*${f(S.side)});
   float sV = -qU*sSide;
   float sTr = mix(${f(S.transom[0])},${f(S.transom[1])},step(0.5,sLay));
   float sPil = qIn*${over('qA',f(h-S.pilaster),'sPu')}*step(qY,${f(W.glass[1])});
   float sCon = qIn*${over('qA',f(h-S.console.width),'sPu')}*step(${f(W.glass[1])},qY);
   float sMul = qGl*mix(${band('qA',f(mid-m),f(mid+m),'sPu')},${band('sV',f(S.split-m),f(S.split+m),'sPu')},step(0.5,sLay));
   float sBar = qGl*${band('qY','sTr-'+f(S.bar),'sTr+'+f(S.bar),'sPy')};
   float sWay = qIn*${band('sUd','-1.0',f(S.door+S.reveal),'sPu')}*step(qY,${f(W.glass[1])});
   float sRev = sWay*${over('sUd',f(S.door),'sPu')};
   float sLeaf = sWay*(1.0-sRev)*${over('sTr','qY','sPy')};
   float sDoorFr = sLeaf*max(max(${over('sUd',f(S.door-S.stile),'sPu')},${over(f(S.kick),'qY','sPy')}),${over('qY','sTr-'+f(S.stile),'sPy')});
   float sDoorGl = sLeaf*(1.0-sDoorFr);
   float sRis = qGl*(1.0-sWay)*${over(f(S.riser),'qY','sPy')};
   float sPan = qFa*(1.0-${over('qA',f(h-S.console.width-S.panel.gap),'sPu')})*${band('qY',f(pLo),f(pHi),'sPy')};
   qCol = mix(qCol,sP*${f(S.stall)},max(max(qSt,sRis),qHd)*(1.0-sWay));
   qCol = mix(qCol,sP,max(sPil,max(sMul,sBar)));
   qCol = mix(qCol,sP*mix(${f(S.panel.border)},${f(S.panel.dark)},sPan),qFa);
   qCol = mix(qCol,${v3(S.revealColour)},sRev);
   qCol = mix(qCol,sP*${f(S.frame)},sDoorFr);
   qCol = mix(qCol,${v3(W.dress)},sCon);
   qMu = clamp(max(max(max(sMul,sBar),sRis),max(sPil,sWay*(1.0-sDoorGl)))*qIn,0.0,1.0);${mode==='night'?`
   // after dark: the fascia a dark board in the lamps' warm light, a little of its paint's hue; its sign panel lit from a trough at its
   // head in its own day paint's colour (pass 4, the p2 HOLD: a cream sign body read as the floodlit stone); the consoles keep the
   // stone's flood
   vec3 sWarm = ${v3(N.warm.map(v=>v/(.2126*N.warm[0]+.7152*N.warm[1]+.0722*N.warm[2])))};
   vec3 sHue = sP/max(dot(sP,${lw}),0.0001);
   float sTrough = mix(${f(N.trough[0])},${f(N.trough[1])},smoothstep(${f(pLo)},${f(pHi)},qY));
   qPaint = mix(mix(sWarm,sHue*sWarm/max(dot(sHue*sWarm,${lw}),0.0001),${f(N.hue)})*${f(N.fascia)},sHue*${f(N.panel)}*sTrough,sPan)/${f(BALMORAL_NIGHT_37.fascia)};
   qFa *= 1.0-sCon; qHd *= 1.0-sCon;
   // pass 3c (sf4: shop 1's panel still mottled, x 366-412 y 667-680, the lamps' light on its paint differing triangle by triangle on
   // that face): after dark the panel's paint takes no light, so the sign is its trough light alone
   qCol = mix(qCol,vec3(0.0),sPan);`:''}`;
}

/** The glass (after shop37 sets qGlass): the door's glass dimmer in its recess; after dark the display warm like the hotel's rooms. */
export function shopGlassW51(mode:'day'|'night'):string{
 const S=BALMORAL_W51_SHOP,N=S.night,W=BALMORAL_W37.shop,NN=BALMORAL_NIGHT_37,R=NN.room,n=(c:readonly number[])=>c.map(v=>v/(.2126*c[0]!+.7152*c[1]!+.0722*c[2]!));
 return mode==='day'?`
   // wave 51 (BALMORAL_W51_SHOP): the glass graded over the glazing above the stallriser, the sky in the lights over this shop's
   // transom; the door's glass set back
   float sUp = clamp((qY-${f(S.riser)})/${f(W.glass[1]-S.riser)},0.0,1.0);
   qGlass = mix(${v3(W.shopLight)}*(0.7+0.6*qR),${v3(W.sky)}*(0.8+0.3*fract(qR*7.0)),max(smoothstep(0.35,0.9,sUp),step(sTr,qY)));
   qGlass *= mix(1.0,${f(N.door)},sDoorGl);`:`
   // wave 51 (BALMORAL_W51_SHOP): the display lit warm, as the hotel's rooms, each shop its own warmth and level; the transom lights
   // dimmed over this shop's own bar (not wave 37's); the door's glass set back
   qGlass *= mix(1.0,${f(NN.transom)},step(sTr,qY))/mix(1.0,${f(NN.transom)},step(${f(W.transom)},qY));
   qGlass = dot(qGlass,${lw})*mix(${v3(n(R))},${v3(n(N.cream))},fract(floor(vMapUv.x)*0.382+0.1)*${f(N.creamShare)})*${f(N.glass)}*mix(${f(N.level[0])},${f(N.level[1])},fract(floor(vMapUv.x)*0.618+0.3));
   qGlass *= mix(1.0,${f(N.door)},sDoorGl);`;
}
