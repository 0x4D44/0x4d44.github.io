// Wave 43, S5 (station baselines 38ed197f s1/s2, both scorers, wv-booking-hall vs R-wv1-c / c2). Everything here is ASSUMED, set
// against R-wv1-c, c2 and the captures, unless marked MEASURED.
import {w39CofferRibs,WAVERLEY_W39_HALL} from './waverley-w39-hall.ts';

type Pt=[number,number];

/** Gap 1 (s1: "the ceiling is lighter and flatter than c's dark, deep coffers"; s2: "the ceiling is one flat brown"). The coffered
 *  field round the dome (WAVERLEY_W39_HALL) is ribs painted 1.2 cm under a flat field, so it reads as a drawn grid. Its paints are pinned
 *  (the field a third of the way to the ribs, waverley-w39-hall.test.ts:48; the ribs' contrast, waverley-w11/w13-hall), so the depth is
 *  built, not painted: every rib dropped `ribDrop` m under the field, and on its side towards the dome's axis (the camera's side, so
 *  each coffer's far wall faces the hall) a wall from the rib's soffit up to the field in a deep shadow paint `wall`. From the hall
 *  each coffer then reads as field, a dark far wall, then the lit rib soffit: a sunk panel, not a line. ASSUMED depth and tone (c's
 *  coffers near black between lit edges). Two triangles a rib segment; the field and rib paints unchanged. */
/** Pass 2 (w43 hall p1 score: "the far walls render as near-black slabs" on the near side, x 340-560 y 445-500, near-black share
 *  2.1% -> 11.4%; "about ten dark tabs, the hanging rib ends, poke out over the lit near beam", x 420-870 y 503-516): the wall a dark
 *  warm brown a step under the beams' oak (was 0x2c1f15), and every rib returns up to the field at the square fillet (w43RibDrop), so
 *  no end hangs past the coffered field. */
/** Pass 3 (own hall3 capture: at 0x44301f the walls still rendered under 20 luma on the far side, x 330-950 y 440-520, near-black
 *  share 8.1% against BASE's 2.2%, because the hall's day fill lights an upright face at only a few percent of a soffit; seen there
 *  nearly face-on, each wall read as a slab): each wall graded, its foot (the rib's lit lip) `wall`, near the frames' lit oak, its head
 *  where it meets the field `wallTop`, a deep warm brown, so it reads as a shaded side falling into the coffer's corner. */
/** Pass 3 (w43 hall p2 score): `ribRelief`, the dropped ribs' lit and shadow copies laid straight over them (the ceiling ornament's
 *  WAVERLEY_HALL.spandrelRelief shift showed them past the rib: a beaded lit line along the near rib heads, x 340-420 y 445-495, and
 *  a dark hairline inside the walls' grade, x 200-260 y 60-200); and each wall stops at the crossing ribs' edges (w43RibWalls), so
 *  the walls of crossing ribs meet in one corner instead of jogging past each other (x 410-445 y 468-480). */
export const WAVERLEY_W43_HALL={ribDrop:.16,ribRelief:0,wall:0x8b6f50,wallTop:0x3a2819,
 /** Gap 2 (both: "fat garlands fill each panel", x 380-900 y 330-475; c2's are slim on open blue ground). The garland's band depth
  *  factors (WAVERLEY_W30_GARLAND.depth, were 0.72 at the hands rising to 1.2 over the bunch) held at the pinned floor: 0.7 at the
  *  hands (waverley-w30-hall.test.ts:36,38) rising evenly to 1.2 x that, 0.84, over the bunch - the middle of the swag 30% slimmer, so
  *  the blue shows above and below it. The hands' and sag's half-depths (bookingHallSwag) stay at their pinned floors. */
 garland:[.7,.72,.74,.76,.78,.81,.84,.81,.78,.76,.74,.72,.7] as const,
 /** The lower edge's factors, wave 30's band depths: the swag's lower edge stays where it hung (waverley-w21-hall.test.ts:69, the
  *  sag nearly to the base), and the slimmer band sits on it, so the ground opens over the garland, under the streamers. */
 floor:[.72,.8,.88,.96,1.04,1.12,1.2,1.12,1.04,.96,.88,.8,.72] as const,
 /** The soft cast shadow the frieze map lays on the blue round every part (WAVERLEY_W8_FRIEZE.cast, 0.4 at a 7 px blur): a dark halo
  *  that read as each figure's bulk at native size and greyed the ground between them. Halved, so the ground reads open and clean. */
 cast:.2} as const;

/** At t along the swag (middle line o, half-depth h): its lower edge and the squeeze (the new depth over wave 30's) that takes a point
 *  of wave 30's band onto the slimmer one, measured up from that edge, so the fruit stay on the band. Factors read linearly between
 *  the band's 13 points. */
export function w43GarlandSqueeze(t:number,o:number,h:number):[number,number]{
 const W=WAVERLEY_W43_HALL,x=Math.min(1,Math.max(0,t))*(W.garland.length-1),i=Math.min(W.garland.length-2,Math.floor(x)),u=x-i;
 const at=(a:readonly number[]):number=>a[i]!*(1-u)+a[i+1]!*u,lo=at(W.floor),m=at(W.garland);
 return [o-h*lo,m/lo];
}

/** How far under the field a rib's point (s, t) hangs: ribDrop, but nothing at the square fillet, where the last segment rises
 *  back to the field, so no rib end shows past the coffered field. */
export function w43RibDrop([s,t]:Pt):number{return Math.abs(Math.max(Math.abs(s),Math.abs(t))-WAVERLEY_W39_HALL.square)<1e-6?0:WAVERLEY_W43_HALL.ribDrop;}

/** Pass 3b (the w43 station stack's suite: waverley-w10-hall / w12-hall pin the ceiling ornament, and wave 12's night subdual, to a band
 *  0.3-1.6 cm under the ceiling): the night program's ornament band (waverley-night.ts hallOrn), now also the same band under the sunk
 *  ribs' soffit (ribDrop lower), so the ribs and their relief copies lose wave 12's 30% after dark as they did at the field. A GLSL
 *  factor, 1 in either band; `top` is the ceiling's height in world space. */
export function w43OrnBand(top:number):string{
 const f=(n:number):string=>`(${n.toFixed(3)})`,band=(y:number):string=>`step(${f(y-.016)},vStationLampWorld.y)*(1.0-step(${f(y-.003)},vStationLampWorld.y))`;
 return `(${band(top)}+${band(top-WAVERLEY_W43_HALL.ribDrop)})`;
}

/** One wall of a dropped rib, in the hall's (s, t) about the dome's axis: its two ends on the rib's axis side, and its facing. */
export interface W43RibWall {ends:[Pt,Pt];facing:Pt}

/** The axis-side walls of the coffered field's ribs (w39CofferRibs): each rib's first two points are its edge nearer the axis,
 *  facing from its second (a crossing, so straight across the rib) back towards the axis. */
export function w43RibWalls():W43RibWall[]{
 const C=WAVERLEY_W39_HALL,w=C.rib/2;
 // An end on a crossing rib's centre line (not the ring, not the square fillet, which is no centred rib) moved w towards the other
 // end, to that rib's edge (pass 3).
 const trim=(p:Pt,q:Pt,k:0|1):Pt=>{const v=Math.abs(p[k]),j=Math.round(v/C.pitch);if(j<1||Math.abs(v-j*C.pitch)>1e-6||v>=C.square-1e-6)return p;
  const r:Pt=[p[0],p[1]];r[k]=p[k]+Math.sign(q[k]-p[k])*w;return r;};
 return w39CofferRibs().map(({pts}):W43RibWall=>{const [p0,p1,p2]=pts,dx=p1[0]-p2[0],dy=p1[1]-p2[1],l=Math.hypot(dx,dy)||1,k=Math.abs(dx)>Math.abs(dy)?1:0;
  return {ends:[trim(p0,p1,k),trim(p1,p0,k)],facing:[dx/l,dy/l]};});
}
