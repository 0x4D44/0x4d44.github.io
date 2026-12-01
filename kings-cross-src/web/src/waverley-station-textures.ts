// W1 station: the element's own canvas textures (procedural, no image assets; each canvas is at most 512 px). In Node, where there is no
// document, each is null and its material keeps its plain colour, as materials.ts `texture` does.
//  cassettes  the roof's aluminium glazing cassettes seen from above (HES LB30270: "aluminium cassette system with laminated glass"):
//             grey-silver panes between bright bars, as R-wv1-a and R-wv1-a3 show. Module 2.4 m up the slope by 0.6 m across it, ASSUMED
//             (about 28,000 panes over 34,000 m2 is 1.2 m2 a pane, Network Rail 2011; 2.4 x 0.6 = 1.44 m2 is the nearest even split).
//             Wave 4: a secondary bar halves each cassette both ways (R-wv1-a's dense bars).
//  blister    the platform-edge warning strip: buff-yellow with raised dots (DfT, Guidance on the use of tactile paving surfaces: blister
//             paving, dots in a square grid at about 66 mm); R-wv1-b and R-wv1-b2.
//  flags      the platform paving: long narrow pale warm-grey flags (wave 6: 1.2 x 0.4 m; were 0.96 x 0.48 m), laid along the platform (u, world x) in a third bond, a little
//             varied in tone, fine darker joints, no stains (R-wv1-b, R-wv1-b2: long flags along the edge; sizes ASSUMED from them). Round 5
//             took out the round stain blobs, which repeated down the platform.
//  ashlar     the station's south retaining wall (waverley-south-wall.ts): buff sandstone in 0.45 m courses of 1.2 m blocks, staggered
//             (wave 20: three narrow blind arches a 7.2 m bay, WAVERLEY_W20_ARCADE, on a 28.8 m tall tile),
//             fine darker joints and a little tone in each block, and a slender pilaster every 2.4 m, painted with a lit and a shaded
//             edge (R-wv1-b2, b3: the buff coursed walls divided into bays). Sizes ASSUMED from R-wv1-b2.
//  coursing   the platform wall under the coper: weathered grey-brown sandstone (wave 6: was dark grey brick-like courses) in 0.36 m
//             courses of 0.9-1.5 m blocks, sooted towards the ballast, with the coper's shadow line along the top (R-wv1-b: the coursed
//             face and the dark band under the overhanging coper). u along the face, v down from the coper (metres); sizes ASSUMED from
//             R-wv1-b against the 0.915 m platform.
//  cladding   wave 6: the roof's gable and flank cladding seen from inside, vertical ribbed aluminium (R-wv1-a), seams every 0.3 m.
//  gableCladding  wave 7: the pale stone-grey gable infills along the ruled gable edge (the outline only; the rest keep `cladding`)
//  glazing    wave 6: the roof's glazing bars seen from below (R-wv1-b, b3), panes in the KX tint the milky material divides out; wave 7:
//             white bars and a light criss-cross over pale panes (WAVERLEY_W7_GLAZING), on a 2.4 m square tile.
import * as THREE from 'three';
import {rng} from './materials.ts';

export interface StationTextureSpec {tile:[number,number];px:[number,number]}
export const WAVERLEY_STATION_TEXTURES={
 cassettes:{tile:[2.4,.6],px:[256,64]},
 blister:{tile:[.4,.4],px:[96,96]},
 flags:{tile:[4.8,4.8],px:[512,512]},
 coursing:{tile:[3.6,1.2],px:[384,128]},
 glazing:{tile:[2.4,2.4],px:[256,256]},
 cladding:{tile:[2.4,2.4],px:[128,128]},
 gableCladding:{tile:[2.4,2.4],px:[128,128]},
 ashlar:{tile:[7.2,28.8],px:[256,1024]},
 arcade:{tile:[3,8.4],px:[192,512]},
} as const satisfies Record<string,StationTextureSpec>;
export type StationTextureName=keyof typeof WAVERLEY_STATION_TEXTURES;
/** Wave 7 (station baseline 8965d8d0, S2 item 1 two waves running: "the glazing bars render dark on pale glass, where b3 shows a white
 *  riveted mesh"; item 2: "no secondary lattice ... b3's upper half has a deep criss-cross of light members"). Tones as fractions of the
 *  KX pane tint (the `glazing` paint below): the panes a little under it, the bars and the criss-cross brighter than the panes, so from
 *  below the mesh reads white on pale glass. `gain` is the glazing's emissive intensity (waverley-station.ts), lifting the milky panes
 *  toward R-wv1-b/b3's bright glass. Pass 4 (the w7 p1 blind score, S2 d: "milky and flat; b3 is bright with strong glass/bar
 *  contrast"): the panes keep `sky` x the tint's blue (a sky cast through the glass, against the neutral white bars), and each bar has a
 *  thin shaded edge, `edge` of the tint, on its far side (b3's bars are drawn by their shadow lines). ASSUMED values, set against those photos in wv-platform-5-west and wv-roof-underside. */
/** Wave 13 roof B (station baseline 30f13284, both scorers, S2: "the deck is a sparse thin white grid on large panes; b3 shows dense
 *  parallel glazing bars and purlins, layered and slightly weathered"): the glazing map gains a thinner bar (`barWidth` m, `bar` x the
 *  tint) half way between each two of wave 7's, so a bar every 0.3 m across the slope and a transom every 0.6 m up it, each with its
 *  shadow line; each pane `paneSpread` either side of its tone, and a grey grime (`grime`, sRGB) drifting `drift` m up from the foot of
 *  every transom at `grimeAlpha`. ASSUMED, read off R-wv1-b3. Map only: no shader text and no triangles. */
export const WAVERLEY_W13_DECK={barWidth:.025,bar:1.06,paneSpread:.05,drift:.12,grime:'96,98,96',grimeAlpha:.22} as const;
/** Wave 18, S2 item 1 (station baseline 7a84404b s2: "the glazing bars read sparse and blue-grey, where b and b3 show dense, bright
 *  cassette bars dominating the glazed field", wv-platform-5-west y 0-150, wv-roof-underside y 0-120): the panes neutral (`sky` 1.08 -> 1,
 *  no blue cast) and darker against the bars (`pane` .95 -> .76, the bars at the tint's cap, so bar over pane 1.17 -> 1.46), the glow
 *  raised to keep the panes' own light (`gain` 2.8 -> 3.5, about .95/.76), and a fine bar (`quarter` m) between every two, so a bar every
 *  0.15 m across the slope and a transom every 0.3 m up it. ASSUMED, read off R-wv1-b, b3. Map and one constant: no shader text, no triangles. */
// Pass 2 (p1 capture, wv-platform-5-west x 300-620, y 0-130 at 3x: the added bars read, but the bars only just stood off the panes at
// native size): pane .82 -> .76, glow 3.25 -> 3.5 (the product kept, 2.66), the fine bars .022 -> .028 m.
export const WAVERLEY_W18_GLAZING={quarter:.028} as const;
export const WAVERLEY_W7_GLAZING={pane:.76,bar:1.108,lattice:1.08,barWidth:.05,transomWidth:.04,latticeWidth:.07,gain:3.5,sky:1,edge:.62} as const;
/** Wave 7, S3 (station baseline 8965d8d0): the flags near uniform in tone with faint joints (item 1, R-wv1-b2: "not a patchwork"), a
 *  muted ochre warning strip (item 2: b2's is ~198,189,171 against the model's saturated 205,184,93), and the face's coursing holding at
 *  distance under a crisp coper shadow (item 3): pale mortar beds ~3 cm. `flagSpread` is +- levels per flag; `joint` how many levels
 *  under the flag mean; the blister's base, dot and dot-shadow colours; `bed` the mortar beds (m); `coperShadow` how far under the deck
 *  the coper's shadow is solid (m). ASSUMED values, read off R-wv1-b and R-wv1-b2. */
/** Wave 7, S2 item 3 (the station baseline: the south wall "plain buff with pilaster strips, where b2 shows a tall wall of blind arches",
 *  under the 20:10 ruling's sandstone wall): two blind arches a 7.2 m bay, `span` m wide, from a plinth at `sill` to the springing at
 *  `spring` m above the wall's foot level (world y; the ground is -0.2), round heads, an arch ring `ring` m wide, and the strip between
 *  them carried to `top`; the stone (sRGB, before light) a shade paler than wave 6's 176,168,152. ASSUMED, read off R-wv1-b2. */
/** Wave 20, S3 (station baselines 318381d5 s2 item 3: "Platform 10's wall in wv-roof-underside (x 620-1280, y 100-640) has a few large
 *  round-headed panels. b2 shows a dense run of narrow tall arches with pilasters"): `bays` blind arches a 7.2 m tile (one every 2.4 m),
 *  each `span` m wide from the plinth course at `sill` to the springing at `spring` (heights above the wall's foot level), an arch ring
 *  `ring` m wide; a pilaster `pilaster` m wide between every two, its capital `cap` m deep at the springing; a string course at `string`
 *  over the heads; the recess's shade (lighter than wave 7's: b2's arches are shallow, the stone shows through). ASSUMED sizes, read off
 *  R-wv1-b2 (form only). Map only: no triangles. */
export const WAVERLEY_W20_ARCADE={bays:3,span:1.4,sill:1,spring:6.1,ring:.2,pilaster:.44,cap:.24,string:7.4,recessShade:[70,58,44,.24] as const} as const;
export const WAVERLEY_W7_ARCADE={span:2.2,sill:.6,spring:5.2,ring:.28,top:7.2,stone:[214,202,178] as const,ringTone:'#d3c9b2',recessShade:[70,58,44,.32] as const} as const;
/** Wave 9, S1: the gable infills' outward face, seen from above (waverley-roof.ts addGableFaces): one plain near-white `plain` (sRGB) in
 *  place of the ribbed map, which only the face toward the station keeps. `out` is the ruled gable edge's outward normal in plan (x, z),
 *  from its ends (-55, 73.4) and (307.8, -25.9) (waverley-roof.ts WAVERLEY_GABLE_WALL), toward +z, away from the roof. ASSUMED tone, R-wv1-a2. */
export const WAVERLEY_GABLE_FACE={plain:0xe1e0da,out:[.2641,.9645] as const} as const;
/** Wave 8, S1 item 4 (the gable-edge arcade, R-wv1-a2: a long run of small moulded bays): a pilaster `pilaster` m wide between bays, a
 *  sill course at `sill` m, the springing course and the sill course `course` m deep, the archivolt's outer ring `ring` m out from the
 *  opening and `ringWidth` m wide (the inner ring 0.45 / 0.6 of that), a keystone `key` [w, h] m, and dentils every `dentil` m in the
 *  cornice. ASSUMED sizes, read off R-wv1-a2 (form only). */
export const WAVERLEY_W8_ARCADE={pilaster:.36,sill:4.1,course:.14,ring:.16,ringWidth:.14,key:[.22,.32] as const,dentil:.25} as const;
/** Wave 12 (station baseline 90b121cd, S3: "the flags are a cool blue-grey; b and b2 show a warmer, paler, worn concrete"; they rendered
 *  about 142,142,137 in wv-platform-5-west, MEASURED, against R-wv1-b's sunlit flags at about 212,212,202 and its shaded ones 173,178,173):
 *  the flags' mean level 132 -> `base`, and the channel skew (R-6, B+6 before) to `red`, `blue`, so they render paler and a shade warm
 *  (wave 6's R+5, B-7 rendered tan: this stays inside it). ASSUMED, read off R-wv1-b and R-wv1-b2. */
export const WAVERLEY_W12_FLAGS={base:150,red:-4,blue:4} as const;
export const WAVERLEY_W7_PAVING={flagSpread:2,joint:10,blister:['#ada27f','#c0b693','#837a5d'] as const,bed:.03,coperShadow:.21} as const;
type Ctx=CanvasRenderingContext2D;
const PAINT:Record<StationTextureName,(g:Ctx,w:number,h:number)=>void>={
 cassettes(g,w,h){
  // u runs up the slope (x), v across it (z): mid-grey panes with a soft sheen (R-wv1-a: grey on grey, the shaded slope darker), paler bars.
  // Wave 4 pass 2: the panes darker (were #6f7478/#83888c/#73787c) so the glass reads mid-dark between bright bars, as in R-wv1-a
  // (scorer: glass median ~103-118 there; wv-north-bridge-west's near roof was 149 at main). ASSUMED tones, set against that view.
  const grad=g.createLinearGradient(0,0,w,0);grad.addColorStop(0,'#53585c');grad.addColorStop(.5,'#62676b');grad.addColorStop(1,'#565b5f');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  // The bars are kept close to the panes in tone: brighter bars alias to salt-and-pepper speckle at overview distance (round 1 score).
  g.fillStyle='#a9adb0';g.fillRect(0,0,w,Math.max(2,h*.09));g.fillRect(0,0,Math.max(3,w*.02),h);
  g.fillStyle='#464b4f';g.fillRect(0,h*.09,w,1);
  // Wave 4 (S1 item 2, R-wv1-a: narrow lights between dense bars): a lighter secondary bar halves each cassette both ways, so the lights
  // read 1.2 m up the slope by 0.3 m across it. ASSUMED from that photo; the 2.4 x 0.6 m module (and every tile index) is unchanged.
  g.fillStyle='#9a9ea1';g.fillRect(0,h*.5,w,Math.max(2,h*.05));g.fillRect(w*.5,0,Math.max(2,w*.012),h);
 },
 blister(g,w,h){
  const [base,dot,shade]=WAVERLEY_W7_PAVING.blister;
  g.fillStyle=base;g.fillRect(0,0,w,h);
  const n=6,step=w/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=(i+.5)*step,y=(j+.5)*step,r=step*.28;
   g.fillStyle=dot;g.beginPath();g.arc(x-1,y-1,r,0,Math.PI*2);g.fill();
   g.fillStyle=shade;g.beginPath();g.arc(x+1,y+1,r*.85,0,Math.PI*.9);g.fill();
  }
 },
 flags(g,w,h){
  // Wave 6 (S3, the station baseline: "large square tiles, lighter and bluer than b2's long flags"): long narrow flags, 1.2 x 0.4 m, four
  // along by twelve across the tile, each course shifted a third of a flag; a pale grey, ASSUMED 132 +-7 with R-6 and B+6, which renders
  // near neutral, a shade warm (pass 1's R+5 B-7 rendered tan, R-B +30 in wv-platform-5-west, against R-wv1-b2's paving at about
  // 153,155,159 and R-wv1-b's at 141,142,132); joints 2 px (about 2 cm) and only about 16 levels darker, so the long lines
  // read along the platform and the pattern never turns to a grid at distance. A faint grain, no stains.
  // Wave 12 (WAVERLEY_W12_FLAGS): paler and a shade warmer.
  const random=rng(4170),nu=4,nv=12,su=w/nu,sv=h/nv,F=WAVERLEY_W12_FLAGS,tone=(t:number)=>`rgb(${t+F.red},${t},${t+F.blue})`;
  for(let j=0;j<nv;j++)for(let i=-1;i<nu;i++){const x=i*su+((j%3)*su/3),t=F.base+Math.round((random()*2-1)*WAVERLEY_W7_PAVING.flagSpread);g.fillStyle=tone(t);g.fillRect(x,j*sv,su,sv);}
  for(let k=0;k<1400;k++){const t=random()<.5?0:255;g.fillStyle=`rgba(${t},${t},${t},0.05)`;g.fillRect(random()*w,random()*h,1,1);}
  // Wave 7: the joints WAVERLEY_W7_PAVING.joint levels under the flags' mean (were ~22), the flags +- flagSpread (were 7).
  const jt=F.base-WAVERLEY_W7_PAVING.joint;g.strokeStyle=tone(jt);g.lineWidth=2;
  for(let j=0;j<=nv;j++){g.beginPath();g.moveTo(0,j*sv);g.lineTo(w,j*sv);g.stroke();}
  for(let j=0;j<nv;j++)for(let i=0;i<=nu;i++){const x=i*su+((j%3)*su/3);g.beginPath();g.moveTo(x,j*sv);g.lineTo(x,(j+1)*sv);g.stroke();}
 },
 ashlar(g,w,h){
  // Six 1.2 m blocks a course across the 7.2 m tile in 0.45 m courses. Wave 7 (S2 item 3, the station baseline: "a flat buff south wall
  // with no arcade, where b2 shows a tall wall of blind arches"): the tile is 28.8 m tall (taller than the wall anywhere) so its v (world
  // height, from the ground at -0.2) runs once from the foot; the stone a shade paler (the north-facing wall rendered ~80 against b2's
  // ~144). Wave 20 (WAVERLEY_W20_ARCADE, S3: "a few large round-headed panels; b2 shows a dense run of narrow tall arches with
  // pilasters"): three narrow, tall blind arches a 7.2 m bay, a slender pilaster between every two with a capital at the springing, a
  // plinth course under them and a string course over the heads. R-wv1-b2. ASSUMED sizes and tones, read off that photo.
  const A=WAVERLEY_W7_ARCADE,N=WAVERLEY_W20_ARCADE,random=rng(7310),m=w/WAVERLEY_STATION_TEXTURES.ashlar.tile[0],Y=(v:number):number=>h-v*m;// canvas row of height v (flipY)
  const ch=.45*m,cw=1.2*m,rows=Math.ceil(h/ch),bay=w/N.bays;
  g.fillStyle='#9d9482';g.fillRect(0,0,w,h);
  for(let r=0;r<rows;r++)for(let c=-1;c<=6;c++){const x=c*cw+(r%2?cw/2:0),y=h-(r+1)*ch,t=random()*14-7;
   g.fillStyle=`rgb(${Math.round(A.stone[0]+t)},${Math.round(A.stone[1]+t)},${Math.round(A.stone[2]+t)})`;g.fillRect(x+1,y+1,cw-2,ch-2);
   g.fillStyle='rgba(120,110,95,0.10)';g.fillRect(x+1,y+ch*.6,cw-2,ch*.4-1);}
  // The blind arches: a shallow recess in shade (its head and left jamb darkest, under the arch ring and the light from the right), a
  // pale arch ring of voussoirs round it.
  for(let k=0;k<N.bays;k++){
   const cx=bay*(k+.5),a=N.span/2*m,y0=Y(N.sill),ys=Y(N.spring),ring=N.ring*m;
   const recess=(grow:number):void=>{g.beginPath();g.moveTo(cx-a-grow,y0);g.lineTo(cx-a-grow,ys);g.arc(cx,ys,a+grow,Math.PI,0);g.lineTo(cx+a+grow,y0);g.closePath();};
   g.fillStyle=A.ringTone;recess(ring);g.fill();
   g.fillStyle='rgba(70,58,42,0.30)';recess(ring);g.save();g.clip();g.fillRect(cx+a,0,ring,h);g.restore();// the ring's shaded right flank
   g.save();recess(0);g.clip();
   g.fillStyle=`rgba(${N.recessShade.join(',')})`;g.fillRect(0,0,w,h);
   const lip=g.createLinearGradient(0,Y(N.spring+N.span/2),0,Y(N.spring-1));lip.addColorStop(0,'rgba(40,32,24,0.40)');lip.addColorStop(1,'rgba(40,32,24,0)');
   g.fillStyle=lip;g.fillRect(0,0,w,h);g.fillStyle='rgba(40,32,24,0.24)';g.fillRect(cx-a,0,.12*m,h);
   g.restore();
   g.strokeStyle='rgba(110,98,80,0.55)';g.lineWidth=1;for(let i=1;i<7;i++){const t=Math.PI+Math.PI*i/7,c=Math.cos(t),s=Math.sin(t);g.beginPath();g.moveTo(cx+c*a,ys+s*a);g.lineTo(cx+c*(a+ring),ys+s*(a+ring));g.stroke();}
  }
  // The plinth course under the arches and the string course over their heads, each a lit top edge over a shadow line.
  for(const [v,d]of [[N.sill,.25],[N.string,.2]] as const){g.fillStyle=A.ringTone;g.fillRect(0,Y(v),w,d*m);g.fillStyle='rgba(255,248,232,0.35)';g.fillRect(0,Y(v),w,2);g.fillStyle='rgba(50,42,30,0.40)';g.fillRect(0,Y(v)+d*m,w,3);}
  // The pilasters, one between every two arches (half at each tile edge), from the foot to the string course: a lit left arris, a shaded
  // right flank and its shadow on the wall (full height, as b2's rise to the wall head), and a capital at the springing a little wider than the shaft.
  const pw=N.pilaster*m;
  for(let k=0;k<=N.bays;k++){const x=bay*k-pw/2;
   g.fillStyle='#c4baa3';g.fillRect(x,0,pw,h);g.fillStyle='#d8cfba';g.fillRect(x,0,2,h);
   g.fillStyle='#7a705f';g.fillRect(x+pw-3,0,3,h);g.fillStyle='rgba(60,52,40,0.32)';g.fillRect(x+pw,0,4,h);
   g.fillStyle='#a59c89';for(let r=0;r<=rows;r++)g.fillRect(x,h-r*ch-1,pw,2);
   const cap=N.cap*m,cx0=x-.06*m;g.fillStyle=A.ringTone;g.fillRect(cx0,Y(N.spring)-cap,pw+.12*m,cap);g.fillStyle='rgba(255,248,232,0.4)';g.fillRect(cx0,Y(N.spring)-cap,pw+.12*m,2);
   g.fillStyle='rgba(50,42,30,0.45)';g.fillRect(cx0,Y(N.spring),pw+.12*m,3);}
 },
 arcade(g,w,h){
  // Wave 7: the masonry wall under the roof's gable edge (R-wv1-a2, form only: buff ashlar, a blind arcade along its upper part, a plain
  // coping), u along the wall (one 3 m bay a tile), v the height above rail (m, 0 to 8.4: the canvas's bottom row is 0). Coursing every
  // 0.35 m; a plinth to 1 m; a string course at 3.9 m; arches 2.1 m wide from 4.1 m, round heads springing at 6.3 m, recessed and shadowed;
  // a cornice band from 7.6 m and the coping to 8.05 m. ASSUMED sizes and tones (pale buff, as a2 and the station's sandstone).
  const Y=(m:number)=>h*(1-m/8.4),X=(m:number)=>w*m/3,random=rng(7330);
  g.fillStyle='#b9ad93';g.fillRect(0,0,w,h);
  for(let m=0;m<8.4;m+=.35){const t=random()*12-6;g.fillStyle=`rgb(${Math.round(186+t)},${Math.round(174+t)},${Math.round(148+t)})`;g.fillRect(0,Y(m+.35)+1,w,Y(m)-Y(m+.35)-1);
   g.fillStyle='rgba(110,98,78,0.35)';g.fillRect(0,Y(m)-1,w,1);g.fillRect(((m*7)%3)/3*w,Y(m+.35),1,Y(m)-Y(m+.35));}
  g.fillStyle='rgba(95,84,66,0.25)';g.fillRect(0,Y(1),w,Y(0)-Y(1));
  const band=(a:number,b:number,c:string)=>{g.fillStyle=c;g.fillRect(0,Y(b),w,Y(a)-Y(b));g.fillStyle='rgba(70,60,45,0.45)';g.fillRect(0,Y(a)-2,w,2);};
  band(3.75,3.95,'#cbbfa6');
  // The blind arch: a recess 2.1 m wide (bay centre at 1.5 m), jambs to 6.3 m, a round head, its top and left in shadow (sun from the south-east).
  const cx=X(1.5),rx=X(1.05),ry=Y(6.3)-Y(7.35);
  // Wave 8 (station baseline 8b85c035, S1 item 4: "the wall arches are uniform buff with no springing course or mouldings; a2 shows a long
  // run of small moulded bays"; WAVERLEY_W8_ARCADE): a pilaster between bays with a capital at the springing, a sill course under the
  // arches, the springing (impost) course carried across the bay, a moulded archivolt of two rings with a keystone, and a dentil cornice.
  const A8=WAVERLEY_W8_ARCADE,lit='rgba(255,247,228,0.55)',dark='rgba(52,44,32,0.55)';
  // the pilaster, half at each tile edge, so one stands between every two arches; its shaded flank toward the sun's far side
  for(const x0 of [0,w]){const half=X(A8.pilaster/2);g.fillStyle='#c6baa0';g.fillRect(x0-half,Y(7.6),2*half,Y(A8.sill)-Y(7.6));g.fillStyle=dark;g.fillRect(x0+half-2,Y(7.6),2,Y(A8.sill)-Y(7.6));g.fillStyle=lit;g.fillRect(x0-half,Y(7.6),2,Y(A8.sill)-Y(7.6));}
  g.beginPath();g.moveTo(cx-rx,Y(4.1));g.lineTo(cx-rx,Y(6.3));g.ellipse(cx,Y(6.3),rx,ry,0,Math.PI,0);g.lineTo(cx+rx,Y(4.1));g.closePath();
  g.fillStyle='#7f735c';g.fill();
  g.save();g.clip();g.fillStyle='rgba(50,42,30,0.40)';g.fillRect(cx-rx,Y(7.4),2*rx,ry*.9);g.fillRect(cx-rx,Y(7.4),X(.22),Y(4.1)-Y(7.4));g.restore();
  // the archivolt: an outer and an inner ring, each a lit band over a shadow line, and the keystone
  for(const [grow,width,tone]of [[A8.ring,X(A8.ringWidth),'#d9cfb7'],[A8.ring*.45,X(A8.ringWidth*.6),'#cfc4aa']] as const){
   g.strokeStyle=tone;g.lineWidth=width;g.beginPath();g.ellipse(cx,Y(6.3),rx+X(grow),ry+X(grow),0,Math.PI,0);g.stroke();
   g.strokeStyle=dark;g.lineWidth=1.5;g.beginPath();g.ellipse(cx,Y(6.3),rx+X(grow)-width/2,ry+X(grow)-width/2,0,Math.PI,0);g.stroke();}
  {const kw=X(A8.key[0]),kh=X(A8.key[1]),ky=Y(6.3)-ry-X(A8.ring);g.fillStyle='#ddd3bb';g.fillRect(cx-kw/2,ky-kh/2,kw,kh);g.fillStyle=dark;g.fillRect(cx+kw/2-2,ky-kh/2,2,kh);g.fillRect(cx-kw/2,ky+kh/2-2,kw,2);}
  // the springing course across the bay at the arch's springing (broken by the opening), and the sill course under the arches
  // (pass 2: the springing course's lit and shadow lines stop at the opening too; across it they read as a wire over the arch)
  for(const [v,d]of [[6.3,A8.course],[A8.sill,A8.course]] as const)for(const [x0,x1]of v===6.3?[[0,cx-rx],[cx+rx,w]]:[[0,w]]){
   g.fillStyle='#d4c9ae';g.fillRect(x0,Y(v),x1-x0,X(d));g.fillStyle=lit;g.fillRect(x0,Y(v),x1-x0,2);g.fillStyle=dark;g.fillRect(x0,Y(v)+X(d),x1-x0,3);}
  // the cornice: a band, a row of dentils with shadowed gaps, and the coping
  band(7.6,7.85,'#cdc1a7');
  {const n=Math.round(3/A8.dentil),dw=w/n,top=Y(7.82),hgt=Y(7.66)-Y(7.82);for(let i=0;i<n;i++){g.fillStyle='#ddd2b9';g.fillRect(i*dw+1,top,dw*.55,hgt);g.fillStyle=dark;g.fillRect(i*dw+1+dw*.55,top,dw*.45-1,hgt);}}
  band(7.85,8.05,'#ddd3bc');g.fillStyle=dark;g.fillRect(0,Y(7.85),w,3);
 },
 coursing(g,w,h){
  // Wave 6 (S3, the station baseline: "uniform dark brick" where R-wv1-b shows a weathered stone face): v = 0 (the canvas's bottom row,
  // flipY) is the coper's underside. The shadow band, then three courses of squared rubble-faced sandstone, 0.36 m tall, of blocks 0.9 to
  // 1.5 m long, a grey-brown, each block its own tone and a little lighter at its top edge (the light from above); dark mortar joints;
  // then soot from the trains darkening the face towards the ballast (the canvas's top) and a few damp streaks down from the coper.
  // Tones ASSUMED, read off R-wv1-b's left platform wall (mid grey-brown, darker low down); sizes ASSUMED against the 0.915 m platform.
  // Wave 7 (S3 item 3, "the coper lacks a shadow line, so the face coursing fades at distance"): pale mortar beds (WAVERLEY_W7_PAVING.bed,
  // were dark joints that averaged into the stone at distance), and the shadow under the coper solid to coperShadow below the deck, so
  // ~6 cm of it shows under the 0.15 m nosing (v = 0 is the deck's level: the wave-6 band was mostly hidden behind the nosing).
  const random=rng(5150),mh=h/1.2,course=.36*mh,shadow=.1*mh,px=w/3.6,bed=Math.max(2,WAVERLEY_W7_PAVING.bed*mh)/2;
  g.fillStyle='#a39a88';g.fillRect(0,0,w,h);
  for(let c=0;c<3;c++){const top=h-shadow-(c+1)*course;let x=-random()*px;
   while(x<w){const len=(.9+random()*.6)*px,t=random(),r=100+Math.floor(t*26),gg=95+Math.floor(t*22),b=87+Math.floor(t*18);
    g.fillStyle=`rgb(${r},${gg},${b})`;g.fillRect(x+1,top+bed,len-2,course-2*bed);
    g.fillStyle='rgba(255,246,228,0.10)';g.fillRect(x+1,top+bed,len-2,3);
    g.fillStyle='rgba(30,26,22,0.22)';g.fillRect(x+1,top+course-bed-4,len-2,4);
    x+=len;}}
  // Soot rising from the ballast (the canvas's top rows are the foot of the wall).
  const soot=g.createLinearGradient(0,0,0,h*.75);soot.addColorStop(0,'rgba(22,20,18,0.78)');soot.addColorStop(.45,'rgba(26,23,20,0.32)');soot.addColorStop(1,'rgba(30,26,22,0)');
  g.fillStyle=soot;g.fillRect(0,0,w,h*.75);
  for(let k=0;k<12;k++){const x=random()*w,sw=2+random()*5;g.fillStyle=`rgba(24,22,20,${(.10+random()*.14).toFixed(2)})`;const len=h*(.3+random()*.5);g.fillRect(x,h-len,sw,len);} // damp streaks from the coper down
  const solid=WAVERLEY_W7_PAVING.coperShadow*mh,fade=solid+.08*mh;
  const grad=g.createLinearGradient(0,h,0,h-fade);grad.addColorStop(0,'rgba(12,10,9,1)');grad.addColorStop(solid/fade,'rgba(12,10,9,0.95)');grad.addColorStop(1,'rgba(20,17,15,0)');
  g.fillStyle=grad;g.fillRect(0,h-fade,w,fade);
 },
 cladding(g,w,h){
  // Wave 6: the roof's gable and flank cladding (R-wv1-a: vertical aluminium cladding closes each ridge), u along the edge, v up (metres):
  // standing seams every 0.3 m, each a lit edge and a shadow, on a pale aluminium a little darker towards its foot. ASSUMED sizes and tones.
  // Wave 7 fix (p3 score, defect 2): back to this grey ribbed metal for every screen off the gable edge (the east end, the bridges' flanks).
  const grad=g.createLinearGradient(0,h,0,0);grad.addColorStop(0,'#8e9398');grad.addColorStop(1,'#b9bec2');g.fillStyle=grad;g.fillRect(0,0,w,h);
  const n=8,sw=w/n;
  for(let i=0;i<n;i++){const x=i*sw;g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(x,0,2,h);g.fillStyle='rgba(40,44,48,0.45)';g.fillRect(x+2,0,2,h);g.fillStyle='rgba(40,44,48,0.12)';g.fillRect(x+sw*.55,0,sw*.45,h);}
 },
 gableCladding(g,w,h){
  // Wave 7, S1 item 1 (station baseline 8965d8d0: the gable teeth over the south edge read paper-white, where R-wv1-a2 shows them a pale
  // stone-grey over the buff wall). Pass 3 (w7 roof p2 score: the gables read translucent tan with stripes; a2's are opaque, pale stone or
  // white-grey): a pale stone-grey, the seams' lit edge and shadow faint, so the face reads solid with a fine rib. Only the outline's edges
  // along the ruled gable edge take it (fix, defect 2). ASSUMED tones.
  // Wave 9 fix (w9 fixes p1 score, item 1: the plain map lightened the slope seen from below, wv-roof-underside x 880-960, y 140-220,
  // edge contrast 5.9 -> 3.4): the map is the ribbed stone-grey again, the face seen from inside the station; the outward face (seen from
  // above, S1) is made plain in the shader (waverley-roof.ts addGableFaces, WAVERLEY_GABLE_FACE).
  const grad=g.createLinearGradient(0,h,0,0);grad.addColorStop(0,'#c4bfb4');grad.addColorStop(1,'#d8d4ca');g.fillStyle=grad;g.fillRect(0,0,w,h);
  const n=8,sw=w/n;
  for(let i=0;i<n;i++){const x=i*sw;g.fillStyle='rgba(255,252,245,0.12)';g.fillRect(x,0,2,h);g.fillStyle='rgba(60,62,64,0.2)';g.fillRect(x+2,0,2,h);g.fillStyle='rgba(60,62,64,0.05)';g.fillRect(x+sw*.55,0,sw*.45,h);}
 },
 glazing(g,w,h){
  // Wave 6 (S2, two scorers running: "the mesh is much sparser than b3's"): the cassette glazing seen from below (R-wv1-b, b3: a close
  // grid of glazing bars under the glass): the long bar up the slope every 0.6 m (across v), a transom every 1.2 m up the slope (u), the
  // cassette module of `cassettes` (u up the slope, v across it, metres).
  // Every shade carries the KX pane's blue tint (materials.ts paintShedGlass, 178,208,230), which the milky material divides out
  // (waverley-roof.ts WAVERLEY_GLAZING_MILK), so the pane comes out neutral (pass 1 painted the panes white, and the glass went pink).
  // Wave 7 (WAVERLEY_W7_GLAZING): the bars brighter than the panes, not darker (b3's white mesh), and a criss-cross of light secondary
  // members, a diagonal each way across every 2.4 m square of the tile (R-wv1-b3's upper half), continuous from tile to tile.
  const W7=WAVERLEY_W7_GLAZING,tint=(k:number):string=>`rgb(${Math.min(255,Math.round(178*k))},${Math.min(255,Math.round(208*k))},${Math.min(255,Math.round(230*k))})`;
  const mu=w/WAVERLEY_STATION_TEXTURES.glazing.tile[0],mv=h/WAVERLEY_STATION_TEXTURES.glazing.tile[1];
  g.fillStyle=`rgb(${Math.round(178*W7.pane/W7.sky)},${Math.round(208*W7.pane)},${Math.min(255,Math.round(230*W7.pane*W7.sky))})`;g.fillRect(0,0,w,h);
  g.strokeStyle=tint(W7.lattice);g.lineWidth=W7.latticeWidth*mu;g.lineCap='butt';
  for(const [dx,dy]of [[0,0],[-w,0],[w,0],[0,-h],[0,h]]){g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+w,dy+h);g.moveTo(dx+w,dy);g.lineTo(dx,dy+h);g.stroke();}
  const bar=Math.max(3,Math.round(W7.barWidth*mv)),tr=Math.max(3,Math.round(W7.transomWidth*mu));
  g.fillStyle=tint(W7.bar);
  for(let k=0;k<4;k++)g.fillRect(0,Math.round(k*h/4),w,bar);
  for(let k=0;k<2;k++)g.fillRect(Math.round(k*w/2),0,tr,h);
  g.fillStyle=tint(W7.edge);
  for(let k=0;k<4;k++)g.fillRect(0,Math.round(k*h/4)+bar,w,2);
  for(let k=0;k<2;k++)g.fillRect(Math.round(k*w/2)+tr,0,2,h);
  // Wave 13 roof B (WAVERLEY_W13_DECK): a thinner bar between each two, a transom between each two, each with its shadow line, and a
  // little grime: each pane a shade of its own and a grey drift along the foot of every transom (u up the slope: the downhill side).
  const D=WAVERLEY_W13_DECK,random=rng(1313),thin=Math.max(2,Math.round(D.barWidth*mv)),thinTr=Math.max(2,Math.round(D.barWidth*mu));
  for(let k=0;k<4;k++){const y=Math.round((k+.5)*h/4);g.fillStyle=tint(D.bar);g.fillRect(0,y,w,thin);g.fillStyle=tint(W7.edge);g.fillRect(0,y+thin,w,1);}
  for(let k=0;k<2;k++){const x=Math.round((k+.5)*w/2);g.fillStyle=tint(D.bar);g.fillRect(x,0,thinTr,h);g.fillStyle=tint(W7.edge);g.fillRect(x+thinTr,0,1,h);}
  // Wave 18 (WAVERLEY_W18_GLAZING): a fine bar between every two bars and every two transoms, light, with no shadow line.
  {const q=Math.max(2,Math.round(WAVERLEY_W18_GLAZING.quarter*mv)),qt=Math.max(2,Math.round(WAVERLEY_W18_GLAZING.quarter*mu));g.fillStyle=tint(D.bar);
   for(let k=0;k<8;k++)g.fillRect(0,Math.round((k+.5)*h/8),w,q);
   for(let k=0;k<4;k++)g.fillRect(Math.round((k+.5)*w/4),0,qt,h);}
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){const t=(random()*2-1)*D.paneSpread;g.fillStyle=t<0?`rgba(70,74,78,${-t})`:`rgba(255,255,255,${t})`;g.fillRect(i*w/4,j*h/8,w/4,h/8);}
  for(let i=0;i<4;i++){const x=Math.round(i*w/4),grime=g.createLinearGradient(x,0,x+D.drift*mu,0);grime.addColorStop(0,`rgba(${D.grime},${D.grimeAlpha})`);grime.addColorStop(1,`rgba(${D.grime},0)`);
   g.fillStyle=grime;g.fillRect(x,0,D.drift*mu,h);}
 },
};
const cache=new Map<StationTextureName,THREE.CanvasTexture|null>();
/** The repeating canvas texture for `name`, UVs in metres; null in Node. Cached (one per page). */
export function stationTexture(name:StationTextureName):THREE.CanvasTexture|null{
 if(cache.has(name))return cache.get(name)!;
 let t:THREE.CanvasTexture|null=null;
 if(typeof document!=='undefined'){
  const spec=WAVERLEY_STATION_TEXTURES[name],c=document.createElement('canvas');[c.width,c.height]=spec.px;const g=c.getContext('2d');
  if(g){PAINT[name](g,c.width,c.height);t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/spec.tile[0],1/spec.tile[1]);}
 }
 cache.set(name,t);return t;
}

/**
 * Wave 3, S4: the screens' and signs' faces, one atlas (1024 x 512, not repeated). Top: a departure board, amber text on black in five
 * lines (R-wv1-b: the screens are dark with amber lines). The text is generic and synthetic (times and places made up, no timetable).
 * Below: platform numbers 1-20, white on Network blue in a white keyline (R-wv1-b: the "19" sign), ten to a row.
 * `board` is the board's rectangle and `cell` a number's, in canvas pixels from the top left.
 */
export const BOARD_ATLAS={px:[1024,512],board:[0,0,1024,300],cell:[102.4,102],cellsTop:300,numbers:20} as const;
/** The (u0, v0, u1, v1) of the board, or of platform `n`'s number, in the atlas (flipY: v up from the canvas's bottom). */
export function boardAtlasUV(n?:number):[number,number,number,number]{
 const A=BOARD_ATLAS,[W,H]=A.px;
 if(n===undefined)return [A.board[0]/W,1-(A.board[1]+A.board[3])/H,(A.board[0]+A.board[2])/W,1-A.board[1]/H];
 const i=n-1,x=(i%10)*A.cell[0],y=A.cellsTop+Math.floor(i/10)*A.cell[1];
 return [x/W,1-(y+A.cell[1])/H,(x+A.cell[0])/W,1-y/H];
}
let boardCache:THREE.CanvasTexture|null|undefined;
/** The atlas as a texture; null in Node. Cached (one per page). */
export function boardTexture():THREE.CanvasTexture|null{
 if(boardCache!==undefined)return boardCache;
 boardCache=null;
 if(typeof document==='undefined')return null;
 const A=BOARD_ATLAS,c=document.createElement('canvas');[c.width,c.height]=A.px;const g=c.getContext('2d');if(!g)return null;
 const [bx,by,bw,bh]=A.board;g.fillStyle='#0b0c0d';g.fillRect(bx,by,bw,bh);
 // Synthetic departures (no real data): time, destination, platform, status.
 const rows=[['10:04','Glasgow','12','On time'],['10:12','Aberdeen','7','On time'],['10:21','North Berwick','3','Exp 10:24'],['10:30','London','5','On time'],['10:36','Dundee','19','On time']];
 g.textBaseline='middle';const lh=bh/(rows.length+.6);
 g.fillStyle='#f39a2c';g.font=`bold ${Math.round(lh*.62)}px monospace`;
 rows.forEach((r,i)=>{const y=by+lh*(i+.8);g.fillText(r[0],bx+24,y);g.fillText(r[1],bx+190,y);g.fillText(r[2],bx+700,y);g.fillText(r[3],bx+790,y);});
 g.fillStyle='rgba(243,154,44,0.35)';g.fillRect(bx+16,by+lh*.3,bw-32,3);
 for(let n=1;n<=A.numbers;n++){
  const i=n-1,x=(i%10)*A.cell[0],y=A.cellsTop+Math.floor(i/10)*A.cell[1],[w,h]=A.cell;
  g.fillStyle='#1f4a96';g.fillRect(x,y,w,h);g.strokeStyle='#f4f4f0';g.lineWidth=5;g.strokeRect(x+7,y+7,w-14,h-14);
  g.fillStyle='#f4f4f0';g.font=`bold ${Math.round(h*.58)}px sans-serif`;g.textAlign='center';g.fillText(String(n),x+w/2,y+h*.54);g.textAlign='start';
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;boardCache=t;return t;
}
