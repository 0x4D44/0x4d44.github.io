// Wave 38, S5 (station baselines 37a7706a s1/s2, both scorers, wv-booking-hall vs R-wv1-c / c2). Everything here is ASSUMED, set
// against R-wv1-c and the captures, unless marked MEASURED.

/** Gap 3 (s2: "the large star rosettes in the corners (x 110-250 and x 1030-1170, y 0-120) do not appear in c"; s1: "the rosette ...
 *  ornament around the dome does not show in c"): the four corner paterae of the ceiling ornament (WAVERLEY_HALL.spandrel.patera) are
 *  left out; the fillet ring, the lozenge chain and the square fillet stay, quiet as wave 13 set them.
 *
 *  Gap 2 (both: "the walls are plain panels with flat grey windows", x 190-1090, y 660-800). R-wv1-c's lower windows MEASURED (in
 *  memory, two boxes) at median about 26,22,10 (hue 45-48, saturation about 0.6) against its walls' 18,14,7: warm amber-brown glass about
 *  1.5x the wall, where BASE's panes rendered a neutral grey (56,54,50, saturation 0.11). So:
 *  - `glass`: the dim window's paint (WAVERLEY_HALL_GLASS.window, top and foot) warm, graded lighter at the head (daylight through the
 *    upper panes) to darker at the sill; the same luma band as before (the wave 14/15 limits: no more than 65.6, warm, over the sash by 20).
 *    (Pass 1b, own hall1 capture: at ['#4b3c22','#3a2d18'] the panes rendered 1.3x the wall, under c's 1.5x, and went near black at
 *    night: lifted to near the 65.6 cap, the foot closer to the head.)
 *  - `architrave`: a lit moulding round each window's dark frame, `architrave` m wide, 1.5 cm proud of the wall (the frame is at 2 cm, so
 *    it shows only outside the frame), in the panels' moulding paint, so a window reads as set in a moulded surround.
 *  - `hood`: a projecting head over each window [height of its front face, depth out of the wall, overhang each side past the
 *    architrave]: its front lit (the moulding paint), its soffit, which the floor camera sees, in the dado's dark, so the head throws a
 *    band of shade over the window and the opening reads as recessed under it.
 *  - Panels: each moulding drawn as four mitred strips, the top and sides in the moulding's lit paint, the foot in the pilaster's darker
 *    paint (the moulding's lower edge, turned from the light above), so the panel reads raised by tone; same paints as the walls already
 *    use, so wave 27's night swap (waverley-night.ts w27HallWallsNight) takes them back after dark. */
export const WAVERLEY_W38_HALL={paterae:false,glass:['#4e3f24','#46371f'] as const,architrave:.08,hood:[.1,.16,.06] as const} as const;
