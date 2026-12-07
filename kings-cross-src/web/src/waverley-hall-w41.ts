// Wave 41, S5 (station baselines 9aad319c s1/s2, both scorers, wv-booking-hall vs R-wv1-c). Everything here is ASSUMED, set against
// R-wv1-c and the captures, unless marked MEASURED.

/** Gap 1 (both: "the laylights are bright lime (x 0-270 and x 1020-1280, y 220-490); c's are dull straw"). MEASURED in memory on R-wv1-c
 *  (its near laylights, x 0-160 y 0-160 and x 520-640 y 10-180): the glass's mid-tones (luma p70-85) about 170,160,120, hue 48-50
 *  degrees, saturation 0.15-0.30; on the 9aad319c capture the same tones were 164-170,154-160,94-99, hue 52 and saturation 0.42 - a
 *  greener, stronger yellow. As a ratio to the coffer field round them (R-wv1-c luma 16-24, the capture's 27) the near glass is already
 *  no brighter than the photo's (MEASURED 5.5x against c's ~8x), so the fix is hue and saturation, not value: the painted glass turned
 *  to hue 48 (middle) and 49 (edge), from 54.5 and 49.7, and its saturation cut (blue 0.63 of red at the middle, was 0.55). The pinned
 *  limits hold: the middle's luma >= 230 (waverley-w11/w12-hall), green >= 0.92 of red and blue <= wave 11's less 0.05 of red
 *  (waverley-w12-hall), so the edge cannot go below hue ~48.7 nor its saturation below ~0.43. */
export const WAVERLEY_W41_HALL={laylight:['#ffeca0','#d0c077'] as const,
 /** Gap 2 (both: "the walls are plain panels with grid windows", x 190-1090, y 660-800): every window's small-paned sashes (wave 39's)
  *  under a top light of three tall lights over a heavy transom at `transom` of the height (drawW41TopLight).
  *  Pass 3 (w41 hall p2 score): pass 1-2's second, margin-glazed treatment for the middle window of three (1.7 m wide) is dropped - by
  *  day its bars read as a floating hash on a flat pane, at night as a black slab; every window takes the sash treatment, 1.3 m.
  *  Each window's surround moulded: a lit bead (`bead`, a step over the panels' moulding paint) `beadWidth` m wide just outside the
  *  dark sash frame, 5 mm proud of it (`beadOff`), so frame, bead and architrave read as a stepped moulding (two triangles a window). */
 transom:.375,transomWidth:28,
 bead:0xa07a52,beadWidth:.07,beadOff:.025,
 /** Pass 2 (w41 hall p1 score; kept in pass 3):
  *  - "the panels between windows are plain flat rectangles": each panel's groove widened to a `bevel` round a raised field, its top
  *    corners in a lit paint (`bevelTop`) and its foot keeping the groove's dark, so the head of the field catches light and its foot is
  *    in shade; the field graded the same way (`fieldTop` at its head, the panel paint at its foot). No triangles: vertex colours. */
 bevel:.1,bevelTop:0xb08a60,fieldTop:0x86664a} as const;

/** Over the dim window already drawn (sashCell, in its own 512 x 512 units): a top light of three tall lights (the small-pane bars
 *  painted out above the transom) and its heavy transom. */
export function drawW41TopLight(g:CanvasRenderingContext2D,x0:number,w:number,glass:readonly string[],sash:string,bars:number):void{
 const C=WAVERLEY_W41_HALL,ty=512*C.transom;
 g.save();g.translate(1024+x0,0);g.scale(w/512,2);
 {const day=g.createLinearGradient(0,0,0,512);day.addColorStop(0,glass[0]!);day.addColorStop(1,glass[1]!);g.fillStyle=day;g.fillRect(22,22,468,ty-22);
  g.fillStyle='rgba(0,0,0,.12)';g.fillRect(22+468/3,22,468/3,ty-22);
  g.strokeStyle=sash;g.lineWidth=bars;for(const f of [1/3,2/3]){g.beginPath();g.moveTo(512*f,0);g.lineTo(512*f,ty);g.stroke();}}
 g.strokeStyle=sash;g.lineWidth=C.transomWidth;g.beginPath();g.moveTo(0,ty);g.lineTo(512,ty);g.stroke();
 g.restore();
}

/** The quad (or polygon) drawn from vertex `from` on: its top corners (the highest y) take `top`; the rest keep their paint. */
export function w41TopTint(b:{count:number;positions:number[];colors:number[]},from:number,top:readonly number[]):void{
 let y=-Infinity;for(let v=from;v<b.count;v++)y=Math.max(y,b.positions[v*3+1]!);
 for(let v=from;v<b.count;v++)if(Math.abs(b.positions[v*3+1]!-y)<1e-9)for(let i=0;i<3;i++)b.colors[v*3+i]=top[i]!;
}
