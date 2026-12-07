// Waverley wave 40, city (C2; both b3b73706 city baselines, wv-scott-monument against R-wv3-b and R-wv2-a): the upper stages' pale
// ribs and string courses read as stacked frames where the photos show near-black clustered buttresses (gap 1); the near pier's
// streaked slabs (gap 2).
import type {Pt} from '../../core/geo.ts';
import type {Batch,V3} from './materials.ts';

/** W40 C2, gap 1 (x 597-668 y 225-425). By day over the canopy walk (SCOTT_W33.top), the pale members that drew the frames, each by
 *  its own vertex-colour mark, `k` times on top of the earlier grades: the lancets' marked tracery and pointed heads (SCOTT_FACES.lit
 *  with SCOTT_W34.mark; W34 lit them 1.45 and up to 1.7), the corner shafts' lit outer arris (SCOTT_W26.arris, marked; W34's 1.35), the
 *  walks' cornices and parapet bands (SCOTT_W26.cornice), the gablets' rakes (SCOTT_W26.coping) and the lancets' transoms
 *  (SCOTT_W26.transom.tone), so the stages read as dark clustered piers with the openings between them. The needle and the
 *  crockets (SCOTT_FACES.lit unmarked) as before. ASSUMED factors. Own capture p1 (x 597-668 y 225-425, sky out): median 48 to 43, p90 80 to 71, the lower stone's box
 *  (x 575-735 y 450-600) 52 as BASE; the sunlit west arrises still pale lines: `edge` .5 to .4. */
export const SCOTT_W40={upper:{tracery:.5,edge:.4,cornice:.55,coping:.7,transom:.55}} as const;

/** The marks the block keys on, given by the caller (waverley-city.ts) so this module imports nothing from it. */
export interface ScottW40Marks {top:readonly [number,number];lit:number;arris:number;cornice:number;coping:number;transom:number;mark:number}

/** GLSL for the fragment shader after W37 (needs vColor, vScottW, uScottNight); `base` the monument's base height. */
export function scottW40Upper(base:number,M:ScottW40Marks):string{const U=SCOTT_W40.upper,f=(v:number)=>v.toFixed(3),is=(v:number)=>`( 1.0 - smoothstep( 0.010, 0.020, abs( vColor.g - ${f(v)} ) ) )`;
 return `#ifdef USE_COLOR
{ float w40 = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) ) * smoothstep( ${f(base+M.top[0])}, ${f(base+M.top[1])}, vScottW.y );
 float w40e = clamp( ( vColor.b - vColor.g ) / ${M.mark.toFixed(4)}, 0.0, 1.0 );
 diffuseColor.rgb *= mix( 1.0, ${f(U.tracery)}, w40 * w40e * ${is(M.lit)} );
 diffuseColor.rgb *= mix( 1.0, ${f(U.edge)}, w40 * w40e * ${is(M.arris)} );
 diffuseColor.rgb *= mix( 1.0, ${f(U.cornice)}, w40 * ${is(M.cornice)} );
 diffuseColor.rgb *= mix( 1.0, ${f(U.coping)}, w40 * ${is(M.coping)} );
 diffuseColor.rgb *= mix( 1.0, ${f(U.transom)}, w40 * ${is(M.transom)} ); }
#endif
`;}

/** W40 C2, gap 2 (the near pier, x 640-690 y 450-610: "streaked slabs, not niches"; R-wv3-b's buttresses carry canopied statue
 *  niches). MEASURED by projection from the frozen eye: the pier there is the south-west buttress, its face-on surfaces the outer faces
 *  of OSM's slim shafts: the 7 m shaft way/1354065064 (x 666-679, from the 3 m base's top at y ~587 to y ~553; over it the 10 m shaft
 *  way/1354065061 stands behind the 7 m shaft's 4.3 m pinnacle, so a niche there hid). On it, on its ring's longest edge turned most away from the monument's middle, a
 *  canopied niche (canopiedNiche: framed jambs, a dark back, shaded reveals, a pale figure and a lit canopy gablet) `w` m wide, its sill,
 *  springing and point at `y` m over the monument's base, `deep` times SCOTT_NICHE's depths (a recess that reads at native size).
 *  The other buttresses keep their faces (the triangle budget). 54 triangles. ASSUMED sizes, after R-wv3-b. */
export const SCOTT_W40_NICHES={deep:1.4,at:[{id:'way/1354065064',w:.72,y:[3.45,5.55,5.95]}]} as const;

type NicheFn=(b:Batch,Q:(s:number,o:number,y:number)=>V3,n:Pt,ax:Pt,s:number,w:number,y0:number,ysp:number,yt:number,dp?:number)=>void;
/** The SCOTT_W40_NICHES niches on the parts named, `base` the monument's base, `mid` its middle in plan. */
export function scottW40Niches(b:Batch,parts:readonly {id:string;ring:readonly Pt[]}[],base:number,mid:Pt,niche:NicheFn):void{
 for(const A of SCOTT_W40_NICHES.at){const p=parts.find(q=>q.id===A.id);if(!p)continue;const r=p.ring,c:Pt=[r.reduce((s,q)=>s+q[0],0)/r.length,r.reduce((s,q)=>s+q[1],0)/r.length];
  const dl=Math.hypot(c[0]-mid[0],c[1]-mid[1])||1,away:Pt=[(c[0]-mid[0])/dl,(c[1]-mid[1])/dl];
  let best:{m:Pt;t:Pt;n:Pt;dot:number}|undefined;
  for(let i=0;i<r.length;i++){const a=r[i],q=r[(i+1)%r.length],L=Math.hypot(q[0]-a[0],q[1]-a[1]);if(L<A.w+.3)continue;
   const t:Pt=[(q[0]-a[0])/L,(q[1]-a[1])/L],m:Pt=[(a[0]+q[0])/2,(a[1]+q[1])/2];let n:Pt=[t[1],-t[0]];if(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])<0)n=[-n[0],-n[1]];
   const dot=n[0]*away[0]+n[1]*away[1];if(!best||dot>best.dot)best={m,t,n,dot};}
  if(!best)continue;const {m,t,n}=best,Q=(s:number,o:number,y:number):V3=>[m[0]+t[0]*s+n[0]*o,y,m[1]+t[1]*s+n[1]*o];
  niche(b,Q,n,t,0,A.w,base+A.y[0],base+A.y[1],base+A.y[2],SCOTT_W40_NICHES.deep);}
}

/* W40 C2, gap 3 (the statue, x 610-628 y 572-600: "a pale block"): not changed. MEASURED, raycast from the frozen eye: through the
 * arch only the figure's west side shows, the torso's west face (x 620-624) over the chair (x 616-620); the head and lap stand behind
 * the near arch's jamb (x 624 on), as W37 found. Pass 2 hung Scott's plaid (SOURCED: Canmore's record of the statue) from the shoulder
 * to the chair's edge (3 triangles); own capture p2: its edge drew a pale spike over the torso (x 622-625 y 566-576), so withdrawn. */
