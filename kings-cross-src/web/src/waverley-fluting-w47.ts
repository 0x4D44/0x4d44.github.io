// Wave 47, S2 column fluting (station baselines 8095ac11 s1: "the shafts are plain (wv-platform-11-east x 505-550, y 0-520), where b3's
// are fluted").
// Since wave 1 the shaft has been a 24-sided zig-zag (12 flutes, their bottoms at 0.88 of the radius), each face flat-shaded on its own
// winding: two facets a flute, about 26 degrees off the radial, so at native size it read as a faceted white tube, not a fluted one
// (MEASURED, 8095ac11 wv-platform-11-east y 300: the near shaft steps 100 / 128 / 125 / 96 / 186 / 112 / 205 / 178 across, a few flat bands).
// A fluted column reads as a concave groove shading across each flute (lit on the side that faces the light, dark on the other) with a
// crisp arris between grooves, and a soft shadow down the groove's floor (R-wv1-b, b3, read in memory, never copied).
// p1-p2 turned each facet's normals into a smooth hollow: the p2 score (a82b60c7) found the shaded half merged into one dull band and the
// shaft darker (x 512-548 y 0-520 mean 134 -> 128), no gain at native size over BASE's crisp facets.
// p3: crisp flat facets again (BASE's light and dark stripes), plus a narrow lit fillet between flutes, as on a real fluted shaft (the
// thin bright lines of R-wv1-b3): `flutes` flutes, each a flat fillet `fillet` of the flute's pitch wide at the full radius, in `lit` of
// the paint, then two flat walls down to the floor at `depth` of the radius, the floor `floor` of the paint (the groove's occlusion, kept
// light: a sub-pixel grazing floor at 0.62 beaded into dashes down the silhouette in p1-p2). Three quads a flute: 8 flutes are the 48
// triangles the 12-flute zig-zag drew, so no triangle is added; fewer, wider flutes, so each reads at 1280x800 (the near shaft ~40 px
// across: ~8 px a flute, the fillet ~3 px at the centre). ASSUMED, tuned from captures.
import type {Batch,Rgb} from './materials.ts';

export const WAVERLEY_W47_FLUTING={
 /** flutes round the shaft (was 12, no fillets): 3 quads each, the shaft's 48 triangles */
 flutes:8,
 /** the fillet's share of a flute's pitch (one arc of 2*PI / flutes) */
 fillet:.26,
 /** the fillet's paint over the column's: the lit arris line */
 lit:1.15,
 /** the flute floor's paint over the column's (p1 .72, p2 .62, p3 .78; .9 now that the fillet carries the contrast) */
 floor:.9,
} as const;

/** The fluted shaft round (cx, cz) from y1 to y2: WAVERLEY_W47_FLUTING.flutes flutes, the fillets at `r`, the floors at `r * depth`;
 *  6 * flutes triangles, every face flat-shaded on its own winding. */
export function w47FlutedShaft(b:Batch,cx:number,cz:number,r:number,depth:number,y1:number,y2:number,paint:Rgb):void{
 const F=WAVERLEY_W47_FLUTING,pitch=Math.PI*2/F.flutes,tone=(k:number):Rgb=>[paint[0]*k,paint[1]*k,paint[2]*k],lit=tone(F.lit),floor=tone(F.floor);
 const p=(a:number,f:number):[number,number]=>[cx+r*f*Math.cos(a),cz+r*f*Math.sin(a)];
 const face=(a0:number,f0:number,c0:Rgb,a1:number,f1:number,c1:Rgb):void=>{const A=p(a0,f0),B=p(a1,f1),m=(a0+a1)/2;
  // wave 48: each corner's normal radial (n), so the fittings' program reads the angle round the axis (waverley-flutes-w48.ts)
  const n=(a:number):[number,number,number]=>[Math.cos(a),0,Math.sin(a)];
  b.poly([[A[0],y1,A[1]],[B[0],y1,B[1]],[B[0],y2,B[1]],[A[0],y2,A[1]]],undefined,{facing:[Math.cos(m),0,Math.sin(m)],normals:[n(a0),n(a1),n(a1),n(a0)],colors:[c0,c1,c1,c0],color:paint});};
 for(let k=0;k<F.flutes;k++){
  const a=k*pitch,h=F.fillet*pitch/2,mid=a+pitch/2,next=a+pitch-h;
  face(a-h,1,lit,a+h,1,lit); // the fillet
  face(a+h,1,paint,mid,depth,floor);face(mid,depth,floor,next,1,paint); // the flute's two walls
 }
}
