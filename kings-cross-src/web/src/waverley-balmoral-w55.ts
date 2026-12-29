// Wave 55 Balmoral clock tower (F2; owner ruling 2026-12-29: "keep the 58 m total height; lower the clock stage and enlarge the crown").
// Both frontage baselines b6eca342 read a smooth squat onion with a tiny lantern (Mound x 120-180 y 0-55) that all but vanished from the
// east end. R-wv2-b MEASURED (in memory, 10 px/m on the 3.2 m dial): the clock stage 85 px across its face; over its parapet a concave
// lead base about 50 px across drawing in to 36 px in 20 px; an open lantern 40 px across and, with its ornate domed head, 45 px tall; a
// 12 px finial: the crown 0.9 of the stage's width. R-wv2-a agrees. Scaled to the modelled 12.8 m face; heights ASSUMED from those ratios.
import type {Rgb,V3,Batch} from './materials.ts';
import {obox,prism,revolve,slab} from './waverley-frontage-mesh.ts';

/** How far (m) the corbel table, clock stage and dials came down. The after-dark programs were tuned with the stage at P+`stage` and the
 *  corbel table at P+`corbel`, so they read the tower at its height before the drop (balmoralNightHeightW55). `clear` holds the roofline
 *  before the tower where it stood: the shaft shows 2.76 m under the corbel table on the Mound's sight line (R-wv2-b: 0.46 of the stage). */
export const BALMORAL_W55={drop:1.2,stage:47.6,corbel:41,clear:2.76/6.6} as const;

/** GLSL: the height over P the night programs see on the tower. `marked` is 1 on the tower's own fragments; everything over 39.6 m is. */
export function balmoralNightHeightW55(h:string,marked:string):string{
 return `(${h}+${BALMORAL_W55.drop.toFixed(2)}*smoothstep(33.0,36.6,${h})*max(${marked},step(39.6,${h})))`;
}

/** The dial surround's face, m off the clock stage's wall: over two depth steps at the Mound (0.11 m each at 430 m), inside the pilasters' 0.34 m. ASSUMED. */
export const DIAL_RING_W55=.3;

/** The lantern (m): `sill` its floor ring over the lead base, posts on a ring `r`, `head` the top of its arches over the base, `open` half an opening. */
export const LANTERN_W55={r:2.45,post:.2,sill:.35,head:2.8,open:.7,spring:.8} as const;

/** The lead crown over the platform: the concave base c..d, the open eight-sided lantern with arched heads, gablets and corner pinnacles,
 *  its dome, and the finial to `top` (world y). */
export function balmoralCrownW55(b:Batch,x:number,z:number,c:number,d:number,top:number,lead:Rgb):void{
 const ph=Math.PI/8,L=LANTERN_W55,e=d+L.head,rev=(p:[number,number][])=>revolve(b,x,z,p,8,lead,ph);
 rev([[3.84,c],[3.84,c+.32],[3.58,c+.5],[3.2,c+.95],[2.86,c+1.5],[2.64,c+1.9],[2.53,c+2.5],[2.5,d]]);
 rev([[2.5,d-.12],[3,d+.08],[3,d+L.sill],[2.3,d+L.sill],[2.3,d+.04],[0,d+.04]]);
 rev([[0,e],[2.5,e],[2.95,e+.12],[2.95,e+.4],[2.6,e+.45],[2.55,e+.8],[2.38,e+1.2],[2.02,e+1.6],[1.52,e+1.95],[1.02,e+2.25],[.68,e+2.52],
  [.62,e+2.66],[.84,e+2.7],[.84,e+2.82],[.45,e+2.88],[.28,e+3.05],[.14,top-.52],[.28,top-.38],[.28,top-.24],[.07,top-.1],[0,top]]);
 for(let i=0;i<8;i++){
  const a=ph+i*Math.PI/4,px=x+L.r*Math.cos(a),pz=z+L.r*Math.sin(a);
  prism(b,px,pz,L.post*Math.SQRT2,d+L.sill,e,4,lead,a+Math.PI/4,false);
  revolve(b,x+2.78*Math.cos(a),z+2.78*Math.sin(a),[[.2,e+.4],[.2,e+1],[.27,e+1.05],[0,e+1.65]],4,lead,a);
  // the bay from this post to the next: an arched head and low rail between them, a gablet over the cornice
  const m=a+ph,n:V3=[Math.cos(m),0,Math.sin(m)],r:V3=[n[2],0,-n[0]],q=L.r*Math.cos(ph),w=L.r*Math.sin(ph),s=e-L.spring,at=(o:number):V3=>[x+n[0]*o,0,z+n[2]*o];
  const arch:[number,number][]=[[-w,e],[-w,s]];
  for(let k=0;k<=6;k++){const t=Math.PI*(1-k/6);arch.push([L.open*Math.cos(t),s+(L.spring-.12)*Math.sin(t)]);}
  slab(b,[...arch,[w,s],[w,e]],at(q+.1),r,n,.2,lead);
  obox(b,[x+n[0]*q,d+1,z+n[2]*q],r,[0,1,0],n,[w,.08,.06],lead);
  slab(b,[[-.72,e+.4],[.72,e+.4],[0,e+1.4]],at(2.68),r,n,.4,lead);
 }
}

/** A corner turret's cap (R-wv2-b, R-wv2-a: small domed stone caps under a ball, about the clock gables' height), from the drum's top `y`, `r` the drum. */
export const turretCapW55=(y:number,r:number,tip:number):[number,number][]=>[[0,y],[r+.08,y],[r+.08,y+.14],[r-.04,y+.2],[r-.1,y+.48],[r-.3,y+.76],[.3,y+.98],[.15,y+1.08],[.15,y+1.18],[.25,y+1.28],[.25,y+1.4],[.08,y+1.52],[0,tip]];
