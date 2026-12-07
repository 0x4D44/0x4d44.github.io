// Wave 39, S5 (station baselines 0cbce0ad s1/s2, both scorers, wv-booking-hall vs R-wv1-c / c2). Everything here is ASSUMED, set
// against R-wv1-c and the captures, unless marked MEASURED.

type Pt=[number,number];

/** Gaps 1-2 (both: "a ring of diamond lozenges/studs around the dome (x 260-1010, y 0-210) does not appear in c"; s2: "the ceiling
 *  around the dome is plain dark brown (x 100-1180, y 0-120); c shows patterned coffers"): the chain of 96 lozenges (WAVERLEY_HALL.spandrel)
 *  is left out, and the dark field between the dome's fillet ring and the square fillet is coffered instead - raised ribs in the
 *  ornament's quiet paint (and its lit and shadow copies) dividing each corner into a fan of sunk coffers:
 *  - `arcs`: ribs concentric with the dome at these radii (m, rib centre), each running between the square's sides;
 *  - `rays`: ribs radiating from the fillet ring (`from`, its outer edge) to the square at these angles (degrees off each axis, mirrored
 *    about both axes and the diagonals), so the coffers are about 0.55-0.75 m across;
 *  - `rib`: the ribs' width (about 4 px at the far corners of the frozen view), `square` the square fillet's inner edge they meet.
 *  The narrow band along each axis (0.2-0.35 m between ring and square) stays plain, so no ring of small studs comes back. ASSUMED. */
export const WAVERLEY_W39_HALL={coffers:true,arcs:[5.3,5.9,6.5] as const,rays:[15,22.5,30,37.5,45,52.5,60,67.5,75] as const,
 from:4.71,square:4.9,rib:.09} as const;

/** One rib of the coffered field, in the hall's (s, t) about the dome's axis: its quad, and the way its lit copy shifts (unit, in the
 *  ceiling's plane; null: towards the dome, as the rest of the ornament). */
export interface W39Rib {pts:[Pt,Pt,Pt,Pt];lit:Pt|null}

/** The coffered field's ribs (WAVERLEY_W39_HALL): mirror-symmetric about both axes and both diagonals. */
export function w39CofferRibs():W39Rib[]{
 const C=WAVERLEY_W39_HALL,w=C.rib/2,deg=Math.PI/180,out:W39Rib[]=[];
 // The radius at which the ray at angle a (one quadrant, 0-90 degrees) meets the square.
 const toSquare=(a:number):number=>C.square/Math.max(Math.cos(a),Math.sin(a));
 for(const [sx,sz]of [[1,1],[-1,1],[-1,-1],[1,-1]] as const){
  const at=(r:number,a:number):Pt=>[sx*r*Math.cos(a),sz*r*Math.sin(a)];
  // Rays: a straight rib from the ring to the square, its lit copy shifted across it towards the quadrant's diagonal.
  for(const d of C.rays){const a=d*deg,u:Pt=[Math.cos(a),Math.sin(a)],v:Pt=[-u[1],u[0]],r1=toSquare(a)-.001;
   const p=(r:number,e:number):Pt=>[sx*(u[0]*r+v[0]*e),sz*(u[1]*r+v[1]*e)];
   const towards=Math.sign(45-d);
   out.push({pts:[p(C.from,-w),p(r1,-w),p(r1,w),p(C.from,w)],lit:towards?[sx*v[0]*towards,sz*v[1]*towards]:null});}
  // Arcs: from where the arc's outer edge meets the square to the mirrored point, broken at every ray they cross.
  for(const r of C.arcs){const a0=Math.acos(C.square/(r+w)),a1=Math.PI/2-a0;
   const cuts=[a0,...C.rays.map(d=>d*deg).filter(a=>a>a0&&a<a1),a1];
   for(let k=0;k+1<cuts.length;k++){const p=cuts[k]!,q=cuts[k+1]!;out.push({pts:[at(r-w,p),at(r-w,q),at(r+w,q),at(r+w,p)],lit:null});}}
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
export const WAVERLEY_W39_WALLS={side:0x82603f,
 cols:[.2,.4,.6,.8] as readonly number[],rows:[1/8,1/4,3/8,5/8,3/4,7/8] as readonly number[],
 glass:['#4a391e','#42331b'] as const} as const;
