// Wave 39, S5 (station baselines 0cbce0ad s1/s2, both scorers, wv-booking-hall vs R-wv1-c / c2). Everything here is ASSUMED, set
// against R-wv1-c and the captures, unless marked MEASURED.

type Pt=[number,number];

/** Gaps 1-2 (both: "a ring of diamond lozenges/studs around the dome (x 260-1010, y 0-210) does not appear in c"; s2: "the ceiling
 *  around the dome is plain dark brown (x 100-1180, y 0-120); c shows patterned coffers"): the chain of 96 lozenges (WAVERLEY_HALL.spandrel)
 *  is left out, and the dark field between the dome's fillet ring and the square fillet is coffered instead - raised ribs in the
 *  ornament's quiet paint (and its lit and shadow copies) on a square grid aligned to the compartment's beams.
 *  Pass 2 (w39 hall p1 cmp score: "a radial web, rings plus rays from the dome, where c shows low-contrast squares following the square
 *  compartment ... cut the rib-to-panel contrast to about half"; pass 1 laid rings at 5.3/5.9/6.5 m and rays every 7.5 degrees):
 *  - `pitch`: the grid's lines `pitch` m apart from the dome's axes, the last on the square fillet (six to a half-side), so the coffers
 *    are about 0.73 m square; each line runs from the dome's ring (`from`, its outer edge) to the square, in segments between crossings;
 *  - `rib`: the ribs' width, `square` the square fillet's inner edge they meet;
 *  - `field`: the field under them (the ceiling between the ring and the square) in a paint halfway, in linear light, between the
 *    ceiling's and the ornament's, so a rib stands about half as far over its coffer as pass 1's (the ornament's paint itself is
 *    pinned, waverley-w11/w13-hall). Pass 3 (w39 hall p2 cmp score: "trim the day field 3-5 luma, to about 26-30, at or below the
 *    moulding ring's 27"; pass 2's halfway, 0x725637, MEASURED 33 median in x 100-1180 y 0-120): a third of the way (0x6c5135), and only
 *    inside the square fillet (bookingHallBatches). ASSUMED. */
export const WAVERLEY_W39_HALL={coffers:true,pitch:4.9/6,from:4.71,square:4.9,rib:.09,field:0x6c5135} as const;

/** One rib of the coffered field, in the hall's (s, t) about the dome's axis. */
export interface W39Rib {pts:[Pt,Pt,Pt,Pt]}

/** The coffered field's ribs (WAVERLEY_W39_HALL): mirror-symmetric about both axes and both diagonals. */
export function w39CofferRibs():W39Rib[]{
 const C=WAVERLEY_W39_HALL,w=C.rib/2,n=Math.round(C.square/C.pitch),out:W39Rib[]=[];
 // Where the line s = a meets the ring (its t), for one edge of a rib.
 const ring=(a:number):number=>Math.sqrt(C.from*C.from-a*a);
 for(const [sx,sz]of [[1,1],[-1,1],[-1,-1],[1,-1]] as const)for(const swap of [false,true])for(let k=1;k<n;k++){
  const a=k*C.pitch,cuts=Array.from({length:n-1},(_,j)=>(j+1)*C.pitch).filter(t=>t>ring(a-w));
  // Segment ends along the line: the ring (each edge where it meets the ring), every crossing line, the square.
  const ends:([number,number])[]=[[ring(a-w),ring(a+w)],...cuts.map(t=>[t,t] as [number,number]),[C.square,C.square]];
  const P=(a:number,t:number):Pt=>swap?[sx*t,sz*a]:[sx*a,sz*t];
  for(let e=0;e+1<ends.length;e++){const [p0,p1]=ends[e]!,[q0,q1]=ends[e+1]!;out.push({pts:[P(a-w,p0),P(a-w,q0),P(a+w,q1),P(a+w,p1)]});}
 }
 return out;
}

/** Gap 3 (both: "the wall panels read as single flat frames with grid windows", x 190-1090, y 660-800). MEASURED on the 0cbce0ad
 *  capture: each panel's moulding drew about 2 px (0.1 m at about 20 px/m) and its groove 1 px, so it read as an outline, not a raised
 *  frame. So:
 *  - The moulding 0.2 m wide (WAVERLEY_HALL.panelMould, about 4 px), mitred at its four corners, its top lit (the panels' moulding
 *    paint), its sides `side` (a step under the top, so the top corners' mitres read) and its foot in the pilaster's dark as wave 38
 *    set it; the sunk groove inside it 0.05 m (WAVERLEY_HALL.panelGroove, was 0.035, under a pixel), so the moulding stands proud of a
 *    shadowed edge round the field.
 *  - Windows: R-wv1-c's lower windows read as many small dark panes. The 0cbce0ad panes MEASURED median 52 luma against the wall's
 *    33 (1.6x) in 4 x 6 lights of about 15 x 14 px; c's MEASURED (wave 38, in memory) at about 1.5x its wall. `cols`/`rows`: five
 *    lights across and four up each sash (twenty over twenty, about 12 x 10 px), and `glass` 0.92 of wave 38's (head and foot), so
 *    the panes read small and dark at about c's 1.5x (the added bars take the window's mean lower still), still over their sash by
 *    the wave 14/15 margin. */
/** Pass 2 (w39 hall p1 cmp score: "at night the window panes (x 190-270, y 680-760) lost BASE's faint pane grid and read near-black"):
 *  `nightWindow`, the hall windows' night glow in the lit (night) program (bookingHallGlassNight; WAVERLEY_HALL_NIGHT.window, 0.04,
 *  stays in the day program's text, so its bytes are main's, waverley-w9-hall), 1.6 times wave 38's, so the darker, smaller panes
 *  glow over their unlit bars as BASE's did (MEASURED: BASE's middle window mean 1.6 luma at night, pass 1's 1.0); still under the
 *  0.06 that waverley-s5-wave3 pins for "the hall windows are dark". */
export const WAVERLEY_W39_WALLS={side:0x82603f,nightWindow:.065,
 cols:[.2,.4,.6,.8] as readonly number[],rows:[1/8,1/4,3/8,5/8,3/4,7/8] as readonly number[],
 glass:['#4a391e','#42331b'] as const} as const;
