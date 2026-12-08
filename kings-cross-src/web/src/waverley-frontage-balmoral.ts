// W2 frontage: the Balmoral Hotel (W Hamilton Beattie, 1896-1902; HES LB30315, Category B) and its clock tower.
// Plan: OSM body relation/15839904 (ODbL) and tower way/313744197, both unchanged. Published: the 58 m entrance tower and "5 storeys,
// mezzanine and attic" (HES LB30315); "Dutch gabled bays carrying large clock faces", "polygonal turrets and ogee crown spires" (HES); dial
// 3.2 m (Smith of Derby). Every other height below is ASSUMED, scaled from R-wv2-b (wv2-b-station-west-end-from-the-mound-2011.jpg, a near-
// orthographic view of the tower's west face at ~10.3 px/m, taking the 3.2 m dial as the scale bar and the HES 58 m as the top) and checked
// against R-wv2-a and R-wv2-a2; the storey rhythm and bay width are read from R-wv2-a2 and R-wv2-b. Heights are above P, the street at the
// tower's north (Princes Street) corner.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb,V2,V3} from './materials.ts';
import {rgb} from './materials.ts';
import {cap} from './waverley-mesh.ts';
import {ccw,insetRing,obox,prism,revolve,simplifyRing,slab,unit,wallBox} from './waverley-frontage-mesh.ts';
import {atticDomeAxis,atticMansardFoot,atticW35,BALMORAL_W35_ATTIC} from './waverley-frontage-w35.ts';
import {cantedGableW42} from './waverley-balmoral-w42.ts';
import {NE_CAP_W43} from './waverley-balmoral-w43.ts';
import {pedimentOutlinesW45,pedimentW45,BALMORAL_W45_PEDIMENT} from './waverley-balmoral-w45.ts';
import {BALMORAL_W46_SITES} from './waverley-balmoral-w46.ts';

/** Heights above P (m). ASSUMED unless marked: see the file header for the scaling. */
export const BALMORAL_LEVELS={
 cornice:25.5,// main cornice: R-wv2-b, 31.8 m under the finial
 mansard:31.9,// attic (HES "attic") behind the cornice, R-wv2-a2; wave 5 (F1): 2 m higher and set 2.9 m back (was 2.2), so a tall steep slate
 // plane stands between the gables as in R-wv2-a2 and R-wv2-b, not a strip under a row of teeth (ASSUMED; normal.y 0.37, the night rule's
 // dark-roof test is normal.y < 0.6). Wave 6 (F2): the whole attic 1.6-2.6 m lower. Through the frozen wv-waverley-bridge-mound camera
 // (solved from R-wv2-b on the dial and crown, so its projection matches the photo's) the stack pots at P+37.4 drew at y 122, level with
 // the clock stage's foot (y 120-125, MEASURED by projecting the built vertices), where R-wv2-b has a windowed stage of shaft clear above
 // the stacks: about 28 px at the photo's scale on that camera, ~3 m at the roof (ASSUMED reading). The tower keeps its published 58 m and
 // the dial its fitted P+45, so the roofscape is what comes down. LiDAR (Phase V DSM, waverley-city-heights.json) gives the body's 90th-
 // percentile surface 47 m over its lowest ground (MEASURED), about P+32 if that ground is the station floor under the south half (ASSUMED), which fits the lowered attic (gables and stacks to P+33-35.5)
 // better than the old one (P+36-37.6). Now normal.y 0.45
 mansardInset:2.9,
 westDome:33.2,// the west corner dome's springing (wave 5: its drum 2 m taller over the raised mansard; wave 12 (F1, the frontage baseline
 // 90b121cd s2: Mound x 35-75 y 140-180, R-wv2-b shows a prominent drum and dome): 2.5 m taller again, a windowed drum standing clear of the
 // mansard and the bay dormers before it; ASSUMED), its lead to P+37.4 under a lantern to P+38.9
 gable:33.4,// the Dutch gables' apex, R-wv2-b; wave 6: 2.6 m lower with the attic (see mansard)
 chimney:34.9,// stacks, R-wv2-a2; wave 9 (F1, the frontage baseline 06b3b692: R-wv2-b and R-wv2-a2 show massive stacks dominating the
 // skyline over the slate): 1.2 m taller again where the Mound's sight line to the tower allows (roofCap still caps those in front of it;
 // ASSUMED, read off R-wv2-b). Earlier: wave 4: 2 m lower (R-wv2-b puts their copes ~22 m under the finial), so the tower clears the roofscape;
 // wave 6: the lowest cope, 2.9 m lower again (see mansard); the stacks stand at three heights up to 0.9 m over it, with taller cans
 bay:4.2,// window bay, R-wv2-a2 (about 17 bays along Princes Street)
 below:18,// the facade texture's reach below P: the station side falls ~16 m to the platforms (OSM ground, DTM)
 tower:{shaft:39.6,corbel:41,stage:47.6,dial:45,turret:48.8,turretCap:51.2,gable:50.5,lantern:[47.6,50.5],cornice:50.5,dome:55.5,top:58,flag:61.5},// top: HES 58 m
 // wave 24 (F2; lead ruling 2026-12-03 03:15 under the owner's broad-crown ruling of 2026-12-02 20:11; both frontage baselines 915006f2:
 // the dome a squat onion; R-wv2-b): the dome 7.2 m across on a 3.6 m shoulder (56% of the 12.8 m stage face; was 10 m) and 5 m tall,
 // a full belly to 2.3 m up before its concave sweep, from P+50.5 (was 49.9) to a P+55.5 neck (was 55.1), so from wv-balmoral-east-end
 // more of its upper half clears the near clock head; a 1.4 m lantern (was 1.9) under the cap and finial at the published 58 m. Pass 2
 // (the crown p1 HOLD score): the clock heads keep wave 23's 2.9 m rise and outline, oculi whole (pass 1 lowered them to 1.4 m and the
 // balustrade read across them); the balustrade stands behind them, its rail level with their apex (ASSUMED proportions, R-wv2-b)
 // wave 23 (F2; owner ruling 2026-12-02 20:11, both frontage baselines d752f33c: "the crown is too small", R-wv2-b shows a balustraded
 // platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial; polygonal turrets with domed caps; a
 // Dutch-gabled head over each dial). ASSUMED proportions, read off R-wv2-b (and R-wv2-a for the clock bays): `lantern` is now the
 // balustraded platform on the stage (P+47.6 to the dome's foot), `cornice` the dome's foot, `dome` its neck under the open lantern
 // (a 5.2 m ogee dome, 10 m across at its shoulder, so about 56% of the stage's 16.8 m width as the Mound sees it), a 1.9 m open
 // lantern over it (R-wv2-b's lantern stands from about P+55.5 to the 58 m top), the cap and finial to the published 58 m as before. The corner turrets stand 1.2 m clear of the stage cornice (were 0.7) under domed ogee caps, their
 // points at P+51.8 (beside the dome's shoulder, as in R-wv2-b; they stood a metre under the old bell's foot). The clock gables are the
 // Dutch-gabled heads of framed clock bays, their apex 2.9 m over the stage (were 0.6). Everything older below is history
 // wave 7 (F2, the frontage baseline: from wv-balmoral-east-end the sight line over the near clock gable meets the axis at about P+53,
 // so the bell's wide lower half sat under it and only the lantern and neck showed; R-wv2-a has a dominant bell, the scorer asks for a
 // taller drum): the drum 5 m (was 4.4), so the bell stands from P+52.6, 3.75 m tall (was 3.6) on a 2.75 m shoulder (was 2.6), its
 // shoulder now over that line; the lantern 1 m (was 1.05), the cap and finial to the published top. The corner bartizans 0.85 m (were
 // 0.78) under ogee caps 1.7 m tall (were 1.2) swelling 0.3 m past the shaft, their points still a metre under the bell's cornice (ASSUMED)
 // wave 5 (F2; R-wv2-a at ~12.5 px/m on its 3.2 m dial, R-wv2-b at ~9.9 px/m; ASSUMED proportions read off both): the crown is a tall,
 // narrow ogee, not a dome. Its bell is about 45% of the ~12 m tower's width (5.5-6 m across, so a 2.9 m shoulder radius; wave 4's 3.4 m
 // read as a squat dark dome), on a 3.8 m arcaded drum of pale piers over a balustraded podium, the bell 4.2 m tall to an open lantern of
 // posts with no core (sky through it), its cap and finial at the published 58 m. The corner turrets drop 0.4 m and slim to 0.78 m, stand
 // 0.3 m in from the corners (wave 4: 0.5 m, which put the near one across the sight line to the crown from Princes Street) and carry
 // tall ogee spires. Pass 2 (coordinator, 2026-11-29): the drum 2.85 m, the bell 4.85 m on a 2.4 m shoulder, the lantern 1.6 m.
 // Pass 3 (coordinator, 2026-11-29, on the pass-2 score; R-wv2-b): the crown dominates. The bell widens to a 2.6 m shoulder (about 0.42 of
 // the ~12 m stage) and stands on a 4.4 m arcaded drum, so from the frozen wv-balmoral-east-end eye its shoulder clears the near stage
 // edge; the height comes from the lantern (1.05 m) and the bell (3.6 m). The corner spires become short ogee pinnacle caps whose tips
 // stand over a metre under the bell's cornice. The flagpole is stepped down into the finial
 // wave 4 (R-wv2-a, R-wv2-b, ASSUMED proportions): the crown is about 9 m from the stage to the finial and roughly 60% of the tower's width (a
 // ~6.8 m bell on a ~12 m tower), so the drum and bell widen to 3.4 m radius, the bell is a stretched 5.5 m ogee (R-wv2-b), the clock stage's top comes down 1.6 m (it
 // was 49.2: R-wv2-a puts the dial centre ~6.5 m under the crown's base) and the clock gables stop 0.6 m over it (they were 1.1 m): from
 // Princes Street the near stage edge no longer hides the bell, only its drum; the corner turrets come down 1 m with the stage
 // the crown (R-wv2-a at ~8.7 px/m on the 12 m tower; R-wv2-b): an arcaded octagonal drum 3 m tall standing clear of the clock gables
 // (which stop 1.1 m over the stage, so from the street the sight line over the near one meets the axis about
 // 2 m up the bell: the old 3 m gables hid all of it), an ogee bell about 5.2 m across and 4 m tall, an open lantern 0.8 m, its cap and finial to the top,
 // and a flagpole over that (R-wv2-a: about 3.5 m, ASSUMED; HES's 58 m is taken to the finial). Wave 3: the old crown stood on a 2.4 m
 // drum behind 3 m gables, so from Princes Street the near gable hid all but its tip (wv-balmoral-east-end)
} as const;
// wave 9 (F2, the frontage baseline 06b3b692: the corner turrets read small, their caps short): the turret shaft stops 0.3 m lower (turret
// 48.3, was 48.6) so its ogee cap and point stand 3.25 m (were 2.95) to the same tip, still a metre under the bell's cornice (ASSUMED,
// R-wv2-a). The crown itself cannot rise: from the frozen wv-balmoral-east-end eye the near stage edge (P+47.6) hides the axis to P+54.6
// (MEASURED by projecting the built frame), and the published 58 m top with a lantern and finial over the bell (HES; waverley-frontage
// tests) leaves the bell no room above that line
/** Wave 9 (F2 dial, the frontage baseline 06b3b692: the Mound-facing dial, x 128-140 y 85-97 of wv-waverley-bridge-mound, read (59,53,50),
 *  the shaded stone's tone, while the sunlit one read (216,214,205); R-wv2-b shows both pale). Cause (MEASURED): that dial lost the depth
 *  test to the wall it stands 0.06 m proud of. The frozen camera's near plane is 0.1 m, so 430 m out a 24-bit depth step is about 0.11 m
 *  and the wall, drawn first at an equal or nearer quantised depth, won; the hands, pulled forward by their polygon offset, still drew.
 *  Fix: the dial material takes a polygon offset (BALMORAL_DIAL_OFFSET units, under the hands' -4, so they stay over it). And as an opal
 *  dial reads pale in shade, its emissive is this fraction of its own colour, a floor that leaves the sunlit dial near white (ASSUMED). */
export const BALMORAL_DIAL_OFFSET=-2;
export const BALMORAL_DIAL_SKY=.38;
// stone: warmer and pinker than the first cut (R-wv2-a2: about (153,135,118) in daylight); sooted masses darker, dressings lighter (ASSUMED)
// wave 4 (F6): a buff-honey sandstone, less pink and less saturated than the first cut, with lighter dressings and the soot in the
// texture (R-wv2-b at noon; R-wv2-a2 is a dusk view; ASSUMED values);
// the lead a neutral dark grey, not blue (R-wv2-b)
// wave 5 (F2): the lead a weathered light grey, as the crown and spires read at noon in R-wv2-b (wave 4's dark grey read as a black dome); ASSUMED
// wave 7 (F6, F1: from the Mound the shaded west face read grey-brown, like brick, (54,47,42) against R-wv2-b's sunlit (162,145,93),
// whose honey is yellower than ours): the walling a little yellower and lighter, still darker than the old salmon; pass 2: 0xb49860 read
// mustard from Princes Street, so less saturated (ASSUMED)
// wave 8 (F6, the frontage baseline 8b85c035: one saturated mustard-buff, no weathering; R-wv2-b MEASURED in memory: the sunlit west face
// about (160,139,118), the north face (144,129,113), saturation ~0.25 against our rendered (111,89,59), ~0.47): a weathered grey-buff
// walling, g/r 0.86 and b/r 0.71 (pass 1's 0xa08e7b, b/r 0.77, read mauve-grey in the Mound's sky-lit shade), a little darker than the
// dressings' pale grey freestone (ASSUMED values tuned from captures; the dressings 0xd8c8a8 -> 0xd6ccb8, the surround with them)
// wave 10 (F1, F6, the frontage baseline 9ae434f3: every surround and string course read bright off-white against brown walls, so the
// hotel read as painted brick; R-wv2-a2, R-wv2-b: the dressings are carved from the same sandstone, at most slightly lighter, with deep
// shadowed heads; and the body read one even pink-brown where R-wv2-b's sunlit stone is honey, MEASURED in memory at about (147,129,107)
// mid-tone, g/r 0.88, b/r 0.73): the walling a lighter honey, g/r 0.89 (was 0.86), and the dressings the same stone about 12% lighter in
// sRGB luma (were 1.4x), a touch less saturated (ASSUMED values)
// wave 12 (F1): headShade, the shadow line under the relief window heads (ASSUMED, a sooted near-black)
// wave 13 (F6): frieze, the band under the main cornice in its shade, the walling about 0.6 of its tone (pass 2: 0x8a7a62 measured lighter
// than the wall below it); ledge, the sooted tops of the window heads (ASSUMED)
// wave 16 (F2/F6, both frontage baselines 1e96ba5b: the crown, the corner-turret caps and the west dome read pale grey, east end x 565-730
// y 140-250 and Mound x 30-80 y 120-160; R-wv2-a and R-wv2-b show dark weathered lead): the lead a dark neutral grey, 0x62666a (was the
// wave-5 light 0x8e9193; wave 4's 0x6f7880 was bluer). ASSUMED, read off the photos
/** Wave 18 (F6 night): the clock tower's crown flood on its lead (the pinnacle caps, the roof, the bell and lantern) as a share of the
 *  stone's, so lead reads darker than the lit stone (waverley-night.ts balmoral-crown). ASSUMED. */
/** Wave 25 (F6 night): the crown lead's flood in a cool lead grey (linear multipliers of its luma; waverley-night.ts balmoral-lead-grey). ASSUMED. */
export const BALMORAL_LEAD_GREY=[.82,.9,1.08] as const;
/** Wave 26 night (waverley-night.ts balmoral-night-26): `lead` the least emissive light (linear) of the lead outside the crown, about the
 *  crown's floodlit lead (70,77,98) less the night fill; `spill` a cool fill (linear, added) on the unlit stack shafts, aimed at about
 *  (50,48,55) but held at least 15 luma under the floodlit gable heads, which wins (pass 2, the w26 frontage p1 HOLD: p1's warm spill on
 *  all the stone over the cornice, of its albedo, matched the stacks to the gables). MEASURED at Mound x 440-500 y 120-180: heads p90 luma
 *  58, stacks 43 unfilled, 54 at a fill of (.007,.006,.006), so the room is a few luma. ASSUMED, tuned from captures. */
export const BALMORAL_NIGHT_26={lead:[.027,.032,.048],spill:[.0005,.0006,.0011]} as const;
/** Wave 27 night (waverley-night.ts balmoral-night-27; both frontage baselines 1abe832f night). ASSUMED, tuned from captures.
 *  - `lead`: the lead outside the crown (wave 26's floor) graded up each dome, `base` (linear multipliers) at its foot, warmer and
 *    lighter where the floodlight below reaches, to `top` at its tip, cooler and darker; the North Bridge corner onion (s1, s2: one flat
 *    tone, east end x 395-450 y 255-320, MEASURED (67,75,95) from y 275 to 315) over `onion` m over P, the west dome over `dome`.
 *  - `stackDark` (s2: from wv-waverley-bridge-east the stacks behind the gables, x 615-725 y 248-290, flat pale cut-outs, MEASURED
 *    median luma 45 against the sky's 15): wave 26's unlit stack shafts take this share of the moon and sky light, so they stand darker
 *    than the sky, still shaded face to face, and well under the floodlit gables.
 *  Pass 2 (score p1: the onion's foot pale warm stone, x 395-450 y 280-330; pass 1 base 2.3,1.45,.62, top .55,.6,.72): a lead grey
 *  a little warm at the foot, and green kept over red through the grade, so no mauve mid-band. */
export const BALMORAL_NIGHT_27={lead:{base:[1.7,1.3,.76] as const,top:[.5,.62,.72] as const,onion:[27.6,33.2] as const,dome:[33.6,38.0] as const},stackDark:.07} as const;
/** Wave 35 (F2, both frontage baselines 27fa62cf: "thin corners", Mound x 88-210 y 55-125; R-wv2-b: full-height polygonal shafts): the clock
 *  stage's corner turrets, `r` m to their corners from the corbel (`foot` m over the shaft's top) past the stage cornice to a shoulder `neck`
 *  m over it, where the old 0.9 m drum carries the cap; `cap` m the cap's bulb swells past that drum. ASSUMED, read off R-wv2-b. */
export const BALMORAL_TURRET_35={r:1.5,foot:.5,neck:.6,cap:.42} as const;
/** Wave 35 night (waverley-night.ts balmoral-night-35; both frontage baselines 27fa62cf, wv-balmoral-east-end x 370-545 y 215-390: the gables
 *  and turrets one flat orange mass; x 448-537 y 318-353: the bow roofs slate-blue). ASSUMED, tuned from captures.
 *  - `stone` (linear luma): the body's trim over P+19 glows by its own albedo against this, from `dark` (panes, shadow lines) to 1.2, where
 *    the older wash lit every colour alike; by the side it turns to the street lamps (`side` away from them, `side`+`key` toward); most at
 *    the cornice, `high` of it at the gables' heads; in a less saturated hue (`hue`).
 *  - `bow`: the bow roofs' share of the hotel stone's albedo (they are stone by day, wave 34); `bowGlow` their glow (linear) at the eaves. */
export const BALMORAL_NIGHT_35={stone:.33,dark:.12,side:.5,key:.65,high:.7,foot:.7,hue:[1,1.12,1.4],bow:.42,bowGlow:[.032,.016,.0068]} as const;
export const BALMORAL_LEAD_NIGHT=.3;// p1's .45 MEASURED: the bell darker, the pinnacle caps still near the stone
// wave 24 (F6, the frontage baseline 915006f2 s2: the crown lead reads dark slate, Mound x 115-185 y 25-60 MEASURED (123,127,131), where
// R-wv2-b shows a paler grey lead): the lead lifted to 0x686c70, linear luma 0.149, as far as the night tower-foot flood allows (it
// lights stone over luma 0.15, waverley-night.ts balmoral-tower-foot; waverley-frontage-w16 'lead stays dark'; the day limit there is
// 0.16); still neutral. ASSUMED
export const BALMORAL_COLOURS={stone:0xae9a7c,cornice:0xc0ad8f,slate:0x4a4e53,lead:0x686c70,pane:0x262b32,surround:0xcfc4ae,headShade:0x2e2721,frieze:0x6e604e,ledge:0x6a5d4c} as const;

/** The tower's own frame: corners of OSM way/313744197 (a rectangle to 0.1 m), `along` Princes Street, `back` into the hotel. */
export function towerFrame(ring:readonly Pt[]){
 const r=ccw(ring);let best=0,corners:Pt[]=[];
 // the four corners: the vertices where the ring turns by more than 45 degrees
 for(let i=0;i<r.length;i++){const a=r[(i+r.length-1)%r.length],p=r[i],c=r[(i+1)%r.length];
  const t=Math.abs(Math.atan2((p[0]-a[0])*(c[1]-p[1])-(p[1]-a[1])*(c[0]-p[0]),(p[0]-a[0])*(c[0]-p[0])+(p[1]-a[1])*(c[1]-p[1])));if(t>Math.PI/4)corners.push(p);}
 if(corners.length!==4)throw Error(`Balmoral tower: ${corners.length} corners`);
 const centre:Pt=[corners.reduce((s,p)=>s+p[0],0)/4,corners.reduce((s,p)=>s+p[1],0)/4];
 // the north face is the edge whose midpoint lies furthest north (smallest z)
 const edges=corners.map((p,i)=>[p,corners[(i+1)%4]] as const);
 for(let i=1;i<4;i++)if(edges[i][0][1]+edges[i][1][1]<edges[best][0][1]+edges[best][1][1])best=i;
 const [p,q]=edges[best],w=Math.hypot(q[0]-p[0],q[1]-p[1]);
 let along:V3=unit([q[0]-p[0],0,q[1]-p[1]]);if(along[0]<0)along=[-along[0],0,-along[2]];
 const back:V3=[-along[2],0,along[0]];// along x back = up: back points south, into the hotel
 const side=edges[(best+1)%4],d=Math.hypot(side[1][0]-side[0][0],side[1][1]-side[0][1]);
 return {centre,along,back,half:[w/2,d/2] as [number,number]};
}

function ashlarCanvas(w:number,h:number,paint:(g:CanvasRenderingContext2D)=>void):THREE.CanvasTexture|null{
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)return null;
 paint(g);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
// wave 6 (F6: the stone read as one flat tone; R-wv2-a2, R-wv2-b): the dressings (frames, heads, sills, bands) a paler, greyer freestone
// against the warmer walling, so they separate at the frozen views' distance (ASSUMED values; the walling and its mean unchanged)
// wave 8 (F6): the walling from BALMORAL_COLOURS, the dressings a cooler pale freestone, the soot a cold grey-brown (ASSUMED)
// wave 10 (F1, F6): the dressings the walling's sandstone, a little lighter (BALMORAL_COLOURS.cornice), not a pale freestone
const STONE=`#${BALMORAL_COLOURS.stone.toString(16).padStart(6,'0')}`,LIGHT='#c4b294',SHADE='#4e463e',HEADSHADE='#2a231d',GLASS='#262b32',FRAME='#c0ad8f',SOOT='rgba(50,42,34,';
/** The frozen wv-waverley-bridge-mound eye (MEASURED fit to R-wv2-b, tools/tests/frozen-waverley-cameras.json) and the roofline rule
 *  under the tower from it (balmoralBody): ASSUMED, read off R-wv2-b. The radius is the tower's half-diagonal (8.5 m) plus a metre. */
export const MOUND_EYE=[-296.39,8.62,122.87] as const,MOUND_TOWER_RADIUS=9.5,MOUND_SHAFT_CLEAR=.6;
/** Wave 15 (F1, the frontage baseline 55ec11cb s1: from the east end the west corner dome's lead bell was pierced by the sloping coping
 *  of the street bay gable 4.7 m in front of it, wv-balmoral-east-end x 849-877 y 365-395, MEASURED by projecting the bell to x 838-898
 *  y 349-402): the frozen wv-balmoral-east-end eye (tools/tests/frozen-waverley-cameras.json), and a street bay gable within
 *  `DOME_CLEAR_RADIUS` m of the dome's axis is drawn down (its outline, attic windows and finials with it) until its apex stands
 *  `DOME_CLEAR_MARGIN` m under the sight line from that eye to the bell's foot, so the bell shows whole over it. ASSUMED rule. */
/** Wave 20 pass 2: the frozen wv-waverley-bridge-east camera's eye (tools/tests/frozen-waverley-cameras.json; MEASURED there). */
export const WBE_EYE=[-57.42,10.47,70] as const;
export const EAST_END_EYE=[70,17.86,-185] as const,DOME_CLEAR_RADIUS=8,DOME_CLEAR_MARGIN=.3;
/**
 * Wave 8 fix (F6, the wave-8 LAND score: the weathering in the one-bay facade tile read as evenly spaced vertical stripes, corduroy): soot
 * drawn in the facade's day shader, varied per bay by a hash of the bay index (floor of the facade u, which runs on round the building),
 * so no 4.2 m repeat: under each projecting course, sill line and the cornice a film and up to two streaks at hashed places, widths,
 * lengths and weights, fading downward; the pale dressings (bright texels) take little of it; and a +/-5% tone per bay (ASSUMED weights,
 * R-wv2-a2, R-wv2-b). Heights are the texture's: v = (h + below) / (below + cornice).
 */
/** Wave 14 (F6): the facade's storey-by-bay tone (+/- share), and its day tints by face (linear multipliers): the west face toward honey,
 *  (pass 2: the street fronts' darker, redder tint is gone: on the facade alone it parted the walls from the gables, stacks and
 *  bays' stone, a seam at the cornice from the east end). ASSUMED, set against R-wv2-b and R-wv2-a2 on the frozen views. */
/** Wave 15 (F6, both frontage baselines 55ec11cb: from the east end, x 300-940 y 200-700, one clean light fawn, its lit stone MEASURED
 *  median sRGB 116,100,80; R-wv2-a2 and R-wv1-a: darker, redder sandstone): the storey tone stays +/-6% (wave 14's pin). */
// wave 18 (F6, frontage baseline 7a84404b s2: the Mound's west face (113,100,82) at x 150-165 y 300-312 darker than R-wv2-b's (165,140,117)):
// the west tint a tenth lighter and a little redder (was 2.3,2.05,1.45; ASSUMED)
export const BALMORAL_W14_TONE={storey:.06,west:[2.55,2.24,1.58] as const} as const;
/** Wave 15 (F6): by day the street fronts (north to Princes Street, east to North Bridge) a darker, redder sandstone, `tint` (linear
 *  multipliers; aimed at R-wv2-a2's wall, about sRGB 99,77,56, MEASURED in wave 14). Wave 14 pass 2 dropped this tint because it was on the
 *  facade alone and parted the walls from the gables, stacks and bay stone at the cornice: now one rule (balmoralStreetTint) is applied to
 *  the facade and to the body's stone in the shared paint (waverley-frontage.ts, paintStone -1), so they take it together. By day only
 *  (the sky light's weight, as the west tint), so the night's floodlit stone is unchanged. ASSUMED, tuned from captures. */
// pass 1's .74,.62,.54 MEASURED (92,68,48) median lit stone, darker than the aim
/** Wave 16 (F6, both frontage baselines 1e96ba5b, wv-balmoral-east-end x 300-940 y 200-700: one even orange-brown, MEASURED median
 *  (83,58,39), hue 26, HSV saturation 0.53, where R-wv2-a2 and R-wv2-a read 0.15-0.29, a cool sooted grey-brown; the Mound's sunlit honey
 *  is 0.24): the street fronts first go `grey` of the way to their own luma, then take `tint` (linear), so they stay darker and a
 *  little redder than wave 14's fawn (94,76,59) but in the photos' saturation (ASSUMED, tuned from captures; was tint .82,.68,.58 alone). */
// pass 2: pass 1's grey .45 and tint .77,.67,.66 MEASURED (84,69,62), hue 19, saturation 0.26 on the lit stone, a mauve-brown: warmer (blue down)
// wave 18 (F6, both frontage baselines 7a84404b: from the east end the street fronts read rosy taupe, MEASURED (67,53,46) hue 20, while the
// Mound's west face reads honey (113,100,82) hue 36 and R-wv2-b's stone (149,132,110) hue 34): the tint's green up and blue down, so the
// street fronts take the Mound's honey hue in their own shade (was .77,.67,.61; ASSUMED, aimed at hue about 30 on the lit wall)
export const BALMORAL_STREET={grey:.5,tint:[.82,.77,.64] as const} as const;
/** The street fronts' day tint (BALMORAL_STREET) as GLSL: needs `vNormal` and the hemisphere light; `gate` (a GLSL float) limits it. */
export function balmoralStreetTint(gate='1.0'):string{
 const f=(v:number)=>v.toFixed(3);
 return `
// balmoral-street-tint-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float sDay = smoothstep(0.15,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 sN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float sStreet = max(smoothstep(0.45,0.8,-sN.z),smoothstep(0.45,0.8,sN.x))*sDay*(${gate});
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${f(BALMORAL_STREET.grey)}*sStreet);
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${BALMORAL_STREET.tint.map(f).join(',')}),sStreet);
 }
#endif
// balmoral-street-tint-end`;
}
/** Wave 18 p3 (F6): by day the hotel's own stone in the paint (gables, stacks, turrets, the tower's shaft) on the street fronts takes the
 *  facade's mean soot, `paint` (linear), so the sooted walls (p2 MEASURED wall median (60,52,42) from (70,61,49)) do not stand under clean
 *  gables at the cornice. ASSUMED, the walls' mean drop. */
export const BALMORAL_W18_PAINT_SOOT=.8;
/** Wave 19 (F6, the w18 weathering p1 score, wv-balmoral-east-end gables and stacks x 400-520 y 200-330, tower x 560-730 y 150-380: one
 *  flat average soot, flatter than the banded, streaked walls; R-wv2-a2 shows soot under every coping and cornice): above the main cornice
 *  (and on the tower) the street fronts' paint stone takes the walls' kind of soot about the same mean. Each ledge (`hotel`: the gables'
 *  tiers, apexes and the stack copes; `tower`: its string course, the two window pairs' heads, balcony, corbel table and stage cornice, m over P) lays a band under
 *  it whose weight and depth follow a smooth noise along the wall, and streaks run down from it at hashed places in 0.7 m cells, soft
 *  edged; a broad patch noise scales the soot; each 0.45 m course takes its own tone, feathered along the course. `base` is the clean
 *  stone's share (`baseTower` on the tower, whose ledges stand further apart), the soot `soot` further to at most `cap`. ASSUMED weights and ledge heights (BALMORAL_LEVELS, the gable tiers). */
export const BALMORAL_W19_PAINT={base:.92,baseTower:.88,course:.13,soot:1.7,cap:.6,
 hotel:[29.1,30.6,31.9,33.4,35.2,36.3],tower:[26.4,31.4,32.6,38.7,39.55,47.6]} as const;
/** BALMORAL_W18_PAINT_SOOT as GLSL, after balmoralStreetTint; `gate` (a GLSL float) limits it to the hotel's stone. Wave 19: above the
 *  main cornice (P, the hotel's street level, m) the soot is banded and streaked (BALMORAL_W19_PAINT); `tower` (a GLSL float, 1 on the
 *  tower's stone) picks the tower's ledges. */
export function balmoralPaintSoot(gate:string,P=0,tower='0.0'):string{
 const S=BALMORAL_W19_PAINT,f=(v:number)=>v.toFixed(3),hash=(x:string,k:number)=>`fract(sin((${x})*${f(k)})*43758.55)`;
 // a value noise along the wall at x (cells of 1), seeded
 const n1=(x:string,seed:number)=>`mix(${hash(`floor(${x})+${f(seed)}`,12.99)},${hash(`floor(${x})+${f(seed+1)}`,12.99)},smoothstep(0.0,1.0,fract(${x})))`;
 const ledges=S.hotel.map((h,i)=>`
   {
    d = mix(${f(h)},${f(S.tower[i]!)},pTower)-pH;
    if (d > 0.0 && d < 4.5) {
     bN = ${n1('pA/1.8',i*7+3)};
     pSoot = max(pSoot,(0.1+0.22*bN)*exp(-d/(0.35+1.2*${n1('pA/2.3',i*5+41)})));
     s = floor(pA/0.7)*3.71+${f(i*11.3)};
     u = fract(pA/0.7);
     w = 0.08+0.15*${hash('s',2.9)};
     st = (0.12+0.26*${hash('s',4.3)})*step(0.4,${hash('s',1.3)})*(1.0-smoothstep(0.4*w,w,abs(u-0.3-0.4*${hash('s',2.1)})));
     pSoot = max(pSoot,st*clamp(1.0-d/(0.8+3.0*${hash('s',3.7)}),0.0,1.0));
    }
   }`).join('');
 return `
// balmoral-paint-soot-begin
#if NUM_HEMI_LIGHTS > 0
 {
  float pDay = smoothstep(0.15,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 pN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float pStreet = max(smoothstep(0.45,0.8,-pN.z),smoothstep(0.45,0.8,pN.x))*pDay*(${gate});
  float pMul = ${BALMORAL_W18_PAINT_SOOT.toFixed(3)};
  if (pStreet > 0.0) {
   // wave 19: above the main cornice, the walls' banded, streaked soot about the same mean (BALMORAL_W19_PAINT)
   vec3 pW = cameraPosition - vViewPosition*mat3(viewMatrix);
   float pH = pW.y-${f(P)};
   float pTower = ${tower};
   float pA = dot(pW.xz,normalize(vec2(-pN.z,pN.x)+vec2(0.00001,0.0)));
   float pSoot = 0.0;
   float d = 0.0;
   float bN = 0.0;
   float s = 0.0;
   float u = 0.0;
   float w = 0.0;
   float st = 0.0;${ledges}
   vec2 pP = vec2(pA/5.0,pH/4.5);
   vec2 pI = floor(pP);
   vec2 pF = smoothstep(0.0,1.0,fract(pP));
   float pPatch = 0.4+1.2*mix(mix(${hash('dot(pI,vec2(1.0,57.0))',1.0)},${hash('dot(pI+vec2(1.0,0.0),vec2(1.0,57.0))',1.0)},pF.x),
    mix(${hash('dot(pI+vec2(0.0,1.0),vec2(1.0,57.0))',1.0)},${hash('dot(pI+vec2(1.0,1.0),vec2(1.0,57.0))',1.0)},pF.x),pF.y);
   float pCourse = mix(${hash('floor(pA/2.2)+floor(pH/0.45)*7.31',19.73)},${hash('floor(pA/2.2)+1.0+floor(pH/0.45)*7.31',19.73)},smoothstep(0.0,1.0,fract(pA/2.2)));
   float pBanded = mix(${f(S.base)},${f(S.baseTower)},pTower)*(1.0+${f(S.course)}*(2.0*pCourse-1.0))*(1.0-min(${f(S.soot)}*pSoot*pPatch,${f(S.cap)}));
   // by full day only (none under sky luma 0.3), so the night keeps wave 18's stone exactly
   pMul = mix(pMul,pBanded,max(step(${f(BALMORAL_LEVELS.cornice)},pH),pTower)*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722))));
  }
  diffuseColor.rgb *= mix(1.0,pMul,pStreet);
 }
#endif
// balmoral-paint-soot-end`;
}
/** Wave 16 (F6): the street fronts' course-by-course tone (+/- share) on the facade's 0.45 m courses, and the greying share by bay and
 *  three-course lift (ASSUMED, R-wv2-a2). */
export const BALMORAL_W16_COURSE={course:.45,tone:.07,grey:.3} as const;
/** Wave 18 (F6, both frontage baselines 7a84404b, wv-balmoral-east-end x 300-940 y 380-700: one even tint; R-wv2-a2: soot varying course
 *  by course, dark bands under the cornices and sills, darker bay returns): by day on the street fronts the facade's soot (the bands under
 *  each course, the sill washes, the cornice shadow and their streaks) taken `soot` further, to at most `cap`; the course tone at `course`
 *  (wave 16's 0.07 per 0.45 m course was not seen at the frozen view's 4-5 px a course); and the bows' shoulders (the facets tipped down,
 *  BAY_BOW.tip) a sooted `ret` darker where they turn back to the wall. Day only (the sky light's weight). ASSUMED weights. */
// p1 (soot 1.1, no patch term) MEASURED on the east end: the hue honey (hue 34 against the Mound's 36) but the walls still near one even tone;
// p2: the soot doubled and the broad patch field (wPatch, about 2.6 bays by 5.5 m) darkens its dirtiest stretches up to `patch`
/** Wave 19 (F6): the share of a bay, each side, over which its per-bay weights feather into the neighbour's (balmoralWeathering). ASSUMED. */
export const BALMORAL_W19_FEATHER=.2;
/** Wave 19 (F6): the west face's day contrast (balmoralWeathering): its lit stone's saturation and value, the luma range (linear,
 *  the texture's) read as recess, and how much darker the recesses go. ASSUMED, aimed at R-wv2-b's saturation 0.16. */
export const BALMORAL_W19_WEST={sat:1.1,lift:1.07,dark:[.1,.2] as const,recess:.3} as const;
/** Wave 20 (F6, the frontage baseline 318381d5 s2: the Mound's west face about 30% too dark, HSL lightness 0.35 against R-wv2-b's 0.51,
 *  MEASURED on wall pixels at x 40-420 y 215-420: luma 97 against about 130; s1: an even buff, where R-wv2-b is mottled with darker sooted
 *  recesses): by day the west face's lit stone `lift` times as light again (over wave 19's), `sat` times as saturated (a touch over wave
 *  19's 1.1, so the lightened stone keeps wave 19's 8% saturation gain), and the facade's soot field taken `soot` further, to at most `cap`, the dressings taking less. ASSUMED, tuned from captures. */
export const BALMORAL_W20_WEST={lift:1.85,sat:1.12,soot:1.0,cap:.4} as const;
/** Wave 20 (F6, the frontage baseline 318381d5 s2 and the w19 weathering p1 score: from the east end the street fronts' stone a grey-brown,
 *  MEASURED median (74,64,52) hue 32 at x 300-940 y 380-700; R-wv2-a2 keeps a reddish warmth on the lower floors): by full day the street
 *  fronts' facade under `fade` (m over P, faded out over that span) takes `low` (linear), a little redder, the upper storeys keeping their
 *  soot. ASSUMED, kept short of wave 16's orange (hue 26, saturation 0.53); p1's 1.1,.96,.9 MEASURED hue 29 from 32 on x 300-940 y 560-700. */
export const BALMORAL_W20_STREET={low:[1.22,.95,.84] as const,fade:[6,14] as const} as const;
export const BALMORAL_W18_SOOT={soot:2,cap:.6,course:.1,ret:.35,patch:.3} as const;
/** The facade's weathering GLSL. `w19` false (the night programs, waverley-frontage.ts) emits wave 18's text exactly: the per-bay
 *  fract(sin()) hashes flip with any change in how the GPU compiles the program around them (MEASURED, wave 19: 3115 px of night course
 *  blocks moved with every wave-19 term weighted to zero), so the night program keeps main's bytes and pixels. */
export function balmoralWeathering(w19=true):string{
 const L=BALMORAL_LEVELS,W=BALMORAL_W14_TONE,C=BALMORAL_W16_COURSE,S=BALMORAL_W18_SOOT,WV=BALMORAL_W19_WEST,W20=BALMORAL_W20_WEST,f=(v:number)=>v.toFixed(3);
 // wave 9 (F6, the frontage baseline 06b3b692, wv-balmoral-east-end x 300-940 y 380-700: the soot still read as evenly spaced stripes,
 // repeating per storey): every weight is now keyed on the bay and the storey together, and scaled by a broad patch field, a smooth
 // value noise over about 2.6 bays by 5.5 m, so whole stretches of the facade run cleaner or dirtier (0.25-1.75 of the mean); the film
 // under each course reaches a hashed depth; a grey wash runs from the sills of a hashed half of the windows, its length hashed; the
 // cornice's soot is the heaviest (ASSUMED weights, R-wv2-a2, R-wv2-b)
 return `
#ifdef USE_MAP
// balmoral-weathering-begin
{
 float wBay = floor(vMapUv.x), wU = fract(vMapUv.x), wH = vMapUv.y*${f(L.below+L.cornice)}-${f(L.below)};
${w19?` // wave 19 (F6, the w18 weathering p1 score: soot patches with hard rectangular edges, wv-balmoral-east-end x 620-700 y 400-470): every
 // per-bay weight is feathered into its neighbour's over the last ${f(BALMORAL_W19_FEATHER*100)}% of the bay each side (half and half at the joint), so
 // a band, a course tone or a storey tone changes along the wall over about 1.5 m, not at a hard vertical edge; it still follows the coursing
 float wNb = wBay+(wU < 0.5 ? -1.0 : 1.0);
 // by full day only (none under sky luma 0.3, none without the hemisphere light, as in the night programs): the night's facade kept
 float wE = 0.0;
#if NUM_HEMI_LIGHTS > 0
 wE = 0.5*(1.0-smoothstep(0.0,${f(BALMORAL_W19_FEATHER)},min(wU,1.0-wU)))*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
#endif
`:''} vec2 wP = vec2(vMapUv.x/2.6,wH/5.5), wI = floor(wP), wF = fract(wP);
 wF = wF*wF*(3.0-2.0*wF);
 float wPatch = mix(mix(fract(sin(dot(wI,vec2(12.99,78.23)))*43758.55),fract(sin(dot(wI+vec2(1.0,0.0),vec2(12.99,78.23)))*43758.55),wF.x),
  mix(fract(sin(dot(wI+vec2(0.0,1.0),vec2(12.99,78.23)))*43758.55),fract(sin(dot(wI+vec2(1.0,1.0),vec2(12.99,78.23)))*43758.55),wF.x),wF.y);
 wPatch = 0.2+1.6*wPatch;
 float wSoot = 0.0;
 const float wBands[6] = float[6](${w19?'4.3,8.2,12.78,16.48,20.08,23.6':'4.3,8.2,12.0,15.6,19.2,23.6'});// wave 50 balmorcourse: by day the films under the storey courses at the courses' own levels (BALMORAL_SILL_COURSES; wave 7's 12.0/15.6/19.2 left a detached band ~0.8 m under each); the night program keeps its bytes
 for (int i = 0; i < 6; i++) {
  float d = wBands[i]-wH;
  if (d < 0.0 || d > 4.5) continue;
  float fi = float(i);
  float deep = 0.4+1.6*fract(sin(wBay*7.13+fi*31.7)*27183.1);
${w19?`  float bW = 0.08+0.24*fract(sin(wBay*12.99+fi*78.23)*43758.55);
  if (wE > 0.0) {// wave 19: feathered into the neighbour bay's (by day)
   deep = mix(deep,0.4+1.6*fract(sin(wNb*7.13+fi*31.7)*27183.1),wE);
   bW = mix(bW,0.08+0.24*fract(sin(wNb*12.99+fi*78.23)*43758.55),wE);
  }
  wSoot = max(wSoot,bW*(i == 5 ? 2.6 : 1.0)*exp(-d/deep));`:`  wSoot = max(wSoot,(0.08+0.24*fract(sin(wBay*12.99+fi*78.23)*43758.55))*(i == 5 ? 2.6 : 1.0)*exp(-d/deep));`}
  for (int k = 0; k < 2; k++) {
   float s = wBay*3.71+fi*11.3+float(k)*5.17;
   float on = step(0.35,fract(sin(s*1.3)*24634.6));
   float x = fract(sin(s*2.1)*35172.9), w = (0.06+0.18*fract(sin(s*2.9)*19387.3))/${f(L.bay)}, len = 0.8+3.2*fract(sin(s*3.7)*28471.1);
   float a = (0.12+0.26*fract(sin(s*4.3)*41723.5))*on;
   wSoot = max(wSoot,a*(1.0-smoothstep(0.4*w,w,abs(wU-x)))*clamp(1.0-d/len,0.0,1.0));
  }
 }
 // the sill washes: under the windows at 5.3, 9.2, 13.0, 16.7 and 20.3 m, about half of them, each its own length and weight
 const float wSills[5] = float[5](5.3,9.2,13.0,16.7,20.3);
 for (int i = 0; i < 5; i++) {
  float d = wSills[i]-0.22-wH;
  if (d < 0.0 || d > 3.2) continue;
  float h = fract(sin(wBay*5.31+float(i)*17.9)*31337.7);
  float wSill = step(0.3,h)*(0.18+0.32*fract(h*7.0))*(1.0-smoothstep(0.12,0.19,abs(wU-0.5)))*clamp(1.0-d/(0.8+2.4*fract(h*13.0)),0.0,1.0);
  wSoot = max(wSoot,wSill);
 }
 // wave 10 (F6): the heaviest soot in the cornice's shadow, a band whose depth varies by bay
 float wTop = ${f(L.cornice-1.6)}-wH;
 // wave 10 pass 2 (the LAND score: on the east-end view's right-hand block, x 773-940 y 430-450, the band read as a regular rectangle):
 // its weight and depth follow a smooth noise along the facade (about 1.3 bays), not a constant per bay, and up to three streaks per bay
 // run down from the cornice at hashed places, widths and lengths (ASSUMED weights)
 if (wTop > 0.0 && wTop < 5.0) {
  float cU = vMapUv.x/1.3, cI = floor(cU), cF = fract(cU);
  cF = cF*cF*(3.0-2.0*cF);
  float cN = mix(fract(sin(cI*17.31)*28713.7),fract(sin((cI+1.0)*17.31)*28713.7),cF);
  float cBand = (0.18+0.3*cN)*exp(-wTop/(0.35+1.1*cN));
  for (int k = 0; k < 3; k++) {
   float s = wBay*5.83+float(k)*9.71;
   float x = fract(sin(s*1.9)*31415.9), w = (0.08+0.22*fract(sin(s*2.7)*27182.8))/${f(L.bay)}, len = 0.8+3.4*fract(sin(s*3.3)*16180.3);
   cBand = max(cBand,(0.14+0.24*fract(sin(s*4.1)*14142.1))*step(0.3,fract(sin(s*5.3)*17320.5))*(1.0-smoothstep(0.35*w,w,abs(wU-x)))*clamp(1.0-wTop/len,0.0,1.0));
  }
  wSoot = max(wSoot,cBand);
 }
 wSoot = min(wSoot*wPatch,0.7);
 // the dressings (the lighter sandstone of BALMORAL_COLOURS.cornice in the texture) take less of it
 float wPale = smoothstep(0.37,0.42,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
 // wave 10 (F6, the frontage baseline 9ae434f3: one even pink-brown; R-wv2-b honey where clean, R-wv2-a2 a dark weathered red): a second,
 // broader value noise (about 4 bays by 9 m) moves whole stretches between a clean honey and a darker weathered red (ASSUMED tints)
 vec2 tP = vec2(vMapUv.x/4.3+0.37,wH/9.0+0.61), tI = floor(tP), tF = fract(tP);
 tF = tF*tF*(3.0-2.0*tF);
 float tN = mix(mix(fract(sin(dot(tI,vec2(41.3,17.9)))*29871.3),fract(sin(dot(tI+vec2(1.0,0.0),vec2(41.3,17.9)))*29871.3),tF.x),
  mix(fract(sin(dot(tI+vec2(0.0,1.0),vec2(41.3,17.9)))*29871.3),fract(sin(dot(tI+vec2(1.0,1.0),vec2(41.3,17.9)))*29871.3),tF.x),tF.y);
${w19?` float wBayTone = fract(sin(wBay*91.7)*15731.7);
 if (wE > 0.0) wBayTone = mix(wBayTone,fract(sin(wNb*91.7)*15731.7),wE);
`:''} vec3 wTone = mix(vec3(1.07,1.06,0.99),vec3(0.84,0.73,0.69),smoothstep(0.2,0.8,tN));
 diffuseColor.rgb *= wTone*(1.0-wSoot*(1.0-0.75*wPale))*(0.95+0.1*${w19?'wBayTone':'fract(sin(wBay*91.7)*15731.7)'});
 // wave 12 (F6, the frontage baseline 90b121cd: the honey is flat, without R-wv2-b's and R-wv1-a's grey weathering): a third value noise
 // (about 3 bays by 7 m, offset from the other two) draws whole patches toward a weathered grey-buff, the sandstone's own luma with a
 // little warmth kept (pass 2: a cool grey read lavender in the Mound's sky-lit shade), up to 0.45 of the way (ASSUMED weights)
 vec2 gP = vec2(vMapUv.x/3.1+0.71,wH/7.0+0.23), gI = floor(gP), gF = fract(gP);
 gF = gF*gF*(3.0-2.0*gF);
 float gN = mix(mix(fract(sin(dot(gI,vec2(27.1,63.7)))*35791.1),fract(sin(dot(gI+vec2(1.0,0.0),vec2(27.1,63.7)))*35791.1),gF.x),
  mix(fract(sin(dot(gI+vec2(0.0,1.0),vec2(27.1,63.7)))*35791.1),fract(sin(dot(gI+vec2(1.0,1.0),vec2(27.1,63.7)))*35791.1),gF.x),gF.y);
 float wGrey = 0.45*smoothstep(0.35,0.85,gN);
 diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(1.03,0.98,0.89),wGrey);
 // wave 14 (F6, both frontage baselines 7f37b527: one flat light fawn; R-wv2-a2: the stone varies storey by storey and bay by bay): each
 // storey of each bay its own tone, +/-${f(W.storey*100)}% (ASSUMED); the storeys split at the band courses
 float wStorey = wH < 4.3 ? 0.0 : wH < 8.2 ? 1.0 : wH < 12.0 ? 2.0 : wH < 15.6 ? 3.0 : wH < 19.2 ? 4.0 : 5.0;
${w19?` float wSt = fract(sin(wBay*19.31+wStorey*47.7)*24157.3);
 if (wE > 0.0) wSt = mix(wSt,fract(sin(wNb*19.31+wStorey*47.7)*24157.3),wE);
 diffuseColor.rgb *= 1.0+${f(W.storey)}*(2.0*wSt-1.0);`:` diffuseColor.rgb *= 1.0+${f(W.storey)}*(2.0*fract(sin(wBay*19.31+wStorey*47.7)*24157.3)-1.0);`}
 // wave 14 (F6): by day, the shaded west face to the Mound warmed toward R-wv2-b's honey (x 40-520 y 180-340 of wv-waverley-bridge-mound
 // read a grey-brown (59,55,53) against the photo's (138,124,103), MEASURED; pass 1's tint (83,75,64)); the south face, the one the
 // Mound sees sunlit, and the street fronts keep their tone. The
 // day weight is the sky light's (the hemisphere's sky luma, about 0.7 at noon and 0.05 at 22:00), so the night's floodlit stone is
 // unchanged; the west tint holds above the street only, so the steps' walls below keep theirs (ASSUMED tints)
#if NUM_HEMI_LIGHTS > 0
 {
  float wDay = smoothstep(0.15,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  vec3 wN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float wWest = smoothstep(0.45,0.8,-wN.x)*smoothstep(-1.0,1.0,wH)*wDay;
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${W.west.map(f).join(',')}),wWest);
${w19?`  // wave 19 (F6, the w18 weathering p1 score: from the Mound the hotel flatter than R-wv2-b's bright honey faces against dark recesses;
  // x 150-165 y 300-312 MEASURED saturation 0.12 against the photo's 0.16): on the west face by day its lit stone ${f(WV.sat)} times as
  // saturated and ${f(WV.lift)} as light, and the texture's dark recesses (heads, reveals, the frieze: luma under ${f(WV.dark[1])}) ${f(WV.recess)} darker
  float wFull = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));// none under sky luma 0.3
  float wRec = 1.0-smoothstep(${f(WV.dark[0])},${f(WV.dark[1])},dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
  vec3 wY = vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)));
  diffuseColor.rgb = mix(diffuseColor.rgb,mix(wY,diffuseColor.rgb,${f(W20.sat)})*${f(WV.lift*W20.lift)},wWest*wFull*(1.0-wRec))*(1.0-${f(WV.recess)}*wRec*wWest*wFull);
  // wave 20 (BALMORAL_W20_WEST): lighter by ${f(W20.lift)}, the soot mottling it ${f(W20.soot)} further
  diffuseColor.rgb *= 1.0-min(${f(W20.soot)}*wSoot,${f(W20.cap)})*(1.0-0.6*wPale)*wWest*wFull;
`:''}  // wave 16 (F6, both frontage baselines 1e96ba5b: from the east end the street fronts are one even tint; R-wv2-a2 varies course by course
  // and bay by bay): on the street fronts each 0.45 m course of each bay its own tone, +/-${f(C.tone*100)}% (wave 18: by day ${f(S.course*100)}%), and up to ${f(C.grey)} of the way to a
  // sooted grey-brown (the stone's own luma, a little warm), so stones and whole bays part in value and hue (ASSUMED weights)
  float wCourse = floor((wH+${f(L.below)})/${f(C.course)});
  float wStreet = max(smoothstep(0.45,0.8,-wN.z),smoothstep(0.45,0.8,wN.x));
  float wC = fract(sin(wBay*37.17+wCourse*11.71)*19731.3), wG = fract(sin(wBay*53.91+floor(wCourse/3.0)*7.31)*27449.1);
${w19?`  if (wE > 0.0) {// wave 19: feathered (by day only, after the original hashes, so the night program's own are untouched)
   wC = mix(wC,fract(sin(wNb*37.17+wCourse*11.71)*19731.3),wE);
   wG = mix(wG,fract(sin(wNb*53.91+floor(wCourse/3.0)*7.31)*27449.1),wE);
  }
`:''}  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*vec3(1.03,0.99,0.94),${f(C.grey)}*wG*wStreet);
  diffuseColor.rgb *= 1.0+mix(${f(C.tone)},${f(S.course)},wDay)*(2.0*wC-1.0)*wStreet;// wave 18: the day's at S.course, the night's kept
  // wave 18 (F6): the street fronts' soot taken further by day, the pale dressings taking less; the bows' shoulders sooted (BALMORAL_W18_SOOT)
  float wRet = smoothstep(0.1,0.45,-wN.y);
  diffuseColor.rgb *= (1.0-min(${f(S.soot)}*wSoot*(1.0-0.6*wPale),${f(S.cap)})*wStreet*wDay)*(1.0-${f(S.ret)}*wRet*wDay)*(1.0-${f(S.patch)}*smoothstep(0.7,1.6,wPatch)*wStreet*wDay);
${w19?`  // wave 20 (BALMORAL_W20_STREET): by full day the street fronts' lower floors warmer, toward R-wv2-a2's reddish sandstone
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${BALMORAL_W20_STREET.low.map(f).join(',')}),wStreet*wFull*(1.0-smoothstep(${f(BALMORAL_W20_STREET.fade[0])},${f(BALMORAL_W20_STREET.fade[1])},wH)));
`:''} }
#endif
${balmoralStreetTint()}
}
// balmoral-weathering-end
#endif`;
}
/** Wave 18 (F1): off the street fronts, the sill courses' projection (m), the shade strip under each (m) and the cornice's shade band
 *  under the frieze (m). ASSUMED, read off R-wv2-b. */
export const RELIEF_W18={course:.5,shade:.22,frieze:.6} as const;
/** Wave 19 (F1, the w18 balmoral p1 score, its four named gaps; R-wv2-a2, R-wv2-b). ASSUMED sizes throughout.
 *  - `upper`: on the street fronts a second, steeper slate stage of the attic roof stands on the mansard's top, from its inner edge
 *    (mansardInset in, P+mansard) up to a ridge `run` m further in at P+`ridge` and down again behind it, so a broad slate plane, not
 *    the gables' stone, fills the roofscape between the gables and stacks (wv-balmoral-east-end x 300-940 y 210-440). Its slopes face
 *    normal.y ~0.47, under the night rule's 0.6 dark-roof test, as the mansard's. Not within `dome` m of the west dome's axis.
 *  - `bow`: each street bow is carried up over its cornice in a stone blocking course to the mansard's foot (cornice + 0.6, as the body's
 *    cornice), and capped in slate: a conical roof from the blocking's edge `run` m in and `rise` m up to the bay gable's face, the
 *    gable's face now `gable` m out from the wall (was on the bow's 1.4 m crown), so the bow reads roofed, not cut off flat, and a
 *    broad slate cone fronts every bay head (rise/run keeps normal.y under 0.6). The gable's attic window and oculus rise to
 *    cornice + `window` and + `oculus` (were 2.6 and 5.3), over the roof.
 *  - `course`: off the street fronts (the faces the Mound sees) each sill course is `h` m tall (was 0.22), its foot dropped, with a
 *    weathered top `wash` m tall sloping back to the wall at 45 degrees, so the course reads as a projecting stone lit on top over its
 *    shade, not a drawn line. Pass 2 (the w19 p1 score: every storey a crisp pale line from Waverley Bridge east): the top only on the
 *    highest course, under the cornice, in the pale dressing `pale`; on the lower courses in the walling stone, their fronts in `lower`,
 *    midway between the walling and the dressing (pass 2c). */
/** Wave 19 pass 3 (the w19 p2 score, night: the bow roofs read (13,13,23) against the sky's (7,13,25), so the lit gables looked cut out
 *  over dark notches): the bow roofs' slate, a vertex colour 2/255 off the mansard's (the same slate by day), which the night program's
 *  roofline rule lifts to a faint cool sky glow `night` (linear radiance) in place of the mansard's near-black, so the roof masses read
 *  against the sky (ASSUMED; pass 3b: half the first try, which read (53,58,75), lighter than the slate around it). */
export const BALMORAL_BOW_SLATE={colour:0x4c5055,night:[.011,.012,.016] as const} as const;
export const BALMORAL_W19={upper:{run:1.4,ridge:35.2,dome:4.2},bow:{gable:.65,run:.95,rise:2.4,window:4.0,oculus:6.4},course:{h:.5,wash:.25,pale:0xd2c3a6,lower:0xb7a385}} as const;
/** Wave 20 (F1, both frontage baselines 318381d5; R-wv2-a2, R-wv2-b). ASSUMED sizes throughout, read off the photos.
 *  - `ridge`: the street fronts' upper slate stage rises to this (m over P; wave 19's 35.2), so a continuous slate mass stands behind and
 *    between the gables from the east end, and over the North Bridge front's raking skyline (east end x 300-420 y 210-340), as R-wv2-a2's
 *    slate mansards between the gables; under the Mound's sight line to the tower (roofCap) and the east end's to the west dome (domeCap).
 *  - `domeRise`: the dome-side bow's slate roof face (wave 19 drew it 0.5 m tall, a thin dark lens at east end x 878-907 y 433-441), m.
 *  - `stack`: off the street fronts (the faces the Mound sees, Mound x 315-500 y 120-175: short, blocky pairs; R-wv2-b: tall, slender
 *    stacks) the paired shafts' half width and half depth (wave 9: 0.7 and 0.9), their offset either side, and `lift` m taller.
 *  - the south front (the Mound's east return, x 420-530 y 170-230: a row of identical small dormers; R-wv2-b: a varied run of gables and
 *    stacks) takes a Dutch gable and its stack every third bay, as the street fronts do.
 *  - `westHead`: the west face's window heads (pediments, hoods, shelves) in a pale dressing, as the wall is lifted (BALMORAL_W20_WEST);
 *    pass 2 (the w20 p1 score: the pediments still read as darker triangles, Mound x 40-520 y 215-420): paler (was 0xc0ad8f), and the
 *    west paint lift `westPaint` 1.6 (was 1.5) with the walls' `lift` 1.85 (was 1.7; the score MEASURED HSL lightness 0.41 against ~0.48).
 *  - `southEnd`: no south-front gable within this many metres of the front's ends (pass 2: the end one read as a pinnacle edge-on). */
export const BALMORAL_W20={ridge:36.6,domeRise:.85,stack:{hw:.5,deep:.6,off:.85,lift:1.2},westHead:0xd6c6a4,westPaint:1.6,southEnd:6} as const;
/** Wave 21 (F1, both frontage baselines 8987e54d and the w20 p2 score; R-wv2-a2, R-wv2-b). ASSUMED sizes and tones, read off the photos.
 *  - `mansard`: from wv-balmoral-east-end the North Bridge front is seen nearly edge-on (the eye 7.5 m outside its plane, MEASURED), so
 *    wave 20's raised upper stage, 4.3 m in, stood behind the gables on the wall line and the skyline at x 300-560 y 210-350 read as stone
 *    gables and stacks. On a street-front edge whose upper stage stands whole (no sight-line cap, clear of the west dome) the mansard's
 *    lower slope rises from the cornice on the wall line to P+`top` `inset` m in (normal.y ~0.31, under the night rule's 0.6 dark-roof
 *    test), so a steep slate face stands up between the gables to their shoulders (p2: 34.0 at 2.6 m, was 32.6 at 2.2, which
 *    left the stone dormer and stacks between the North Bridge corner gables), as R-wv2-a2's, and runs on behind the bows' slate
 *    roofs as one band; a flat slate deck at P+`top` meets the upper stage, and where the next edge keeps the old slope an upright slate
 *    end closes the step.
 *  - `dormer`: on those edges the street dormers stand forward with the steeper slate: the lower one's face on the wall line (`lower` m
 *    from its centre, was 1.3), the upper one's centre `upper` m in (was 2.15), its sill on the slope.
 *  - `westHead`: from the Mound (x 40-520 y 215-420) the west face's pediments, hoods and pilasters read grey, MEASURED (132,129,121)
 *    against the wall's (161-175,143-155,109-113): the wall takes the west tint (BALMORAL_W14_TONE.west) by day and the paint did not.
 *    By day the west face's dressings (the vertex colour BALMORAL_W20.westHead) take this further linear tint, so they read a pale
 *    stone over the wall (balmoralPaintWest); the night program is unchanged. */
export const BALMORAL_W21={mansard:{top:34.0,inset:2.6},dormer:{lower:1.0,upper:1.9},westHead:[2.2,1.98,1.6] as const} as const;
/** Wave 22 (F1, both frontage baselines d2579a64: east end x 300-560 y 210-350, the stacks fewer and shorter than R-wv2-a2's dense row
 *  of tall stacks): on the street fronts each stack's cope rises to P+`cope` less `step` by bay (k mod 3), so with its cans it ends
 *  under the night roofline rule's P+39.4 (waverley-night.ts BALMORAL_ROOFLINE); a single stack becomes a slender pair of shafts `hw` m
 *  in half width, `off` m either side, `deep` m in half depth, on a shared base. Not in the east end's or Waverley Bridge's column to the
 *  tower (towerColumn), and still under the Mound's sight line (roofCap). ASSUMED sizes, read off R-wv2-a2. */
/** Wave 24 (F1, both frontage baselines 915006f2: from the Mound, x 60-525 y 120-215, identical Dutch gables at a steady pitch; R-wv2-b:
 *  gables of mixed heights, the corner pavilions taller): each bay gable's head lifted (m; its tiers with it, the top tier the most),
 *  still under every sight-line cap (roofCap, domeCap). `canted`: the Mound face's three bays by their order from the south-west
 *  corner (its corner pavilion first; pass 2, the w24 relief p1 HOLD score: its +2.6 m head stood in front of the clock stage from
 *  wv-waverley-bridge-east, x 570-610 y 245-280, and at night rose past the floodlit stone as a grey-blue cap, Mound x 345-370 y 117-130,
 *  so it keeps main's height; the middle one +0.8, as +1.0 put its finial 0.4 px into the
 *  Mound's column to the tower, waverley-balmoral-w7; the north one, by the west dome, under the Mound's sight-line cap); `street`: the street bays by their order round the outline;
 *  `corner`: a further lift for a street bay within `reach` m of the North Bridge corner turret's axis (the North Bridge corner pavilion, R-wv2-a2).
 *  A street lift is at most `max`, so the pair of stacks on the gable (its copes 3.3 m over the apex, held under P+BALMORAL_W22_STACK.cope
 *  so every can stays under the night roofline rule's P+39.4) still stands 1.5 m over the head. ASSUMED, read off R-wv2-b and R-wv2-a2. */
export const BALMORAL_W24_GABLES={canted:[0,.8,0] as readonly number[],street:[0,1.1,-.6,.6,-.4,1.3] as readonly number[],corner:1.0,reach:12,max:1.6} as const;
/** Wave 26 (F1, both frontage baselines f3184577: from the Mound, x 50-525 y 120-215, the roofscape a steady rhythm of near-identical
 *  gables and stacks; R-wv2-b: mixed gable heights and heads, stacks of several heights). Off the street fronts only (the street fronts'
 *  run is wave 22/24's): `pair` the paired stacks' extra height over wave 9's base by turn (was [.9,.2,1.3] by thirds), `behind` the south
 *  gables' stacks' change from wave 12's 2.4 m over the apex, `south` the south gables' lifts (were wave 6's [0,1.0,-.7]), runs of five so
 *  the pattern does not repeat along a front; every cope at most `ceiling` m over P, so its cans (1.05 m) end under the night roofline
 *  rule's P+39.4 (waverley-night.ts BALMORAL_ROOFLINE), and still under every sight-line cap (the south lift 1.3, not 1.4: at 1.4 a step's
 *  obelisk tip fell at a bartizan's tip height, P+32.9, and waverley-balmoral-w14 counted it as a bartizan). `canted`: the Mound face's three bay heads by
 *  their order from the south-west corner (BALMORAL_W24_GABLES.canted), each a different outline under the same apex: [tiers, first
 *  tier's top, second's] over the cornice, a two-tier head being a tall cheek under a broad segmental top. ASSUMED, read off R-wv2-b. */
export const BALMORAL_W26_ROOF={pair:[1.3,-.6,.6,0,1.1] as readonly number[],behind:[.5,-.9,1.0,-.4,.2] as readonly number[],south:[.9,-.7,1.3,0,-.4] as readonly number[],ceiling:38.3,
 canted:[[3,5.0,6.6],[2,5.8,0],[3,4.2,6.9]] as readonly (readonly [number,number,number])[]} as const;
export const BALMORAL_W22_STACK={cope:38.3,step:[.9,0,.45] as readonly number[],hw:.55,off:.9,deep:.6} as const;
/** Wave 20 (BALMORAL_W20.westPaint): by full day the hotel's own stone in the paint (gables, dormers, stacks, heads, courses; not the
 *  tower's) on the west face, lifted with the walls (BALMORAL_W20_WEST), so the attic and the dressings do not stand dark over the
 *  lighter walls from the Mound. `gate` (a GLSL float) limits it; the day program only (waverley-frontage.ts), so the night's paint
 *  program keeps main's bytes. Needs `vNormal` and the hemisphere light. ASSUMED. */
export function balmoralPaintWest(gate:string):string{
 return `
// balmoral-paint-west-begin
#if NUM_HEMI_LIGHTS > 0
 {
  vec3 qN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float qWest = smoothstep(0.45,0.8,-qN.x)*smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  diffuseColor.rgb *= mix(1.0,${BALMORAL_W20.westPaint.toFixed(3)},qWest);
#ifdef USE_COLOR
  // wave 21 (BALMORAL_W21.westHead): the west face's dressings, picked by their vertex colour, a pale stone over the tinted wall
  diffuseColor.rgb *= mix(vec3(1.0),vec3(${BALMORAL_W21.westHead.map(v=>v.toFixed(3)).join(',')}),qWest*(1.0-step(0.004,length(vColor.rgb-vec3(${rgb(BALMORAL_W20.westHead).map(v=>v.toFixed(4)).join(',')})))));
#endif
 }
#endif
// balmoral-paint-west-end`;
}
/** Wave 9: the sill courses' feet over P (m), under the second-, third- and fourth-floor windows (at 13.0, 16.7, 20.3). ASSUMED. */
export const BALMORAL_SILL_COURSES=[12.78,16.48,20.08] as const;
/** Wave 14 (F1): the sashes painted into the facade tile: frame and bar widths (m), the meeting rail's height up the opening (share), the
 *  painted off-white, and the sky reflection's alpha at the head of the upper and lower sash (ASSUMED, R-wv2-a2). */
export const BALMORAL_SASH={frame:.07,bar:.1,rail:.55,paint:'rgba(214,206,190,.92)',sky:[.42,.26] as const} as const;
/** One window bay of the hotel facade, `bay` m wide, from P-below to P+cornice: storeys and window sizes ASSUMED from R-wv2-a2 and R-wv2-b. */
export function balmoralFacadeTexture():THREE.CanvasTexture|null{
 const L=BALMORAL_LEVELS,W=192,H=2048,span=L.below+L.cornice,ky=H/span,kx=W/L.bay,Y=(m:number)=>H-(m+L.below)*ky;
 return ashlarCanvas(W,H,g=>{
  g.fillStyle=STONE;g.fillRect(0,0,W,H);
  // ashlar courses, 0.45 m; rusticated (deeper joints) below the first-floor balcony band
  // wave 7 (F1: from the Mound the courses at 0.45 m and the sooted drifts read as a dark brick wall): over the balcony the joints are
  // fine and faint, as tooled ashlar's are at a distance (ASSUMED); the rustication below keeps its deep joints
  for(let m=-L.below;m<L.cornice;m+=.45){g.fillStyle=m<8.2?'rgba(58,48,38,.45)':'rgba(58,48,38,.07)';g.fillRect(0,Y(m),W,m<8.2?3:1);}
  const win=(cx:number,y0:number,w:number,h:number,arch=false,pediment:'triangle'|'segment'|'hood'|null=null)=>{
   const x=cx*kx-w*kx/2,top=Y(y0+h),bottom=Y(y0);
   // wave 7 (F6: the dressings vanished into the walling at the frozen views' distance): the architrave 0.28 m (was 0.18)
   // wave 9 (F1: still thin flat frames from the east end; R-wv2-a2): a 0.34 m lugged architrave, its ears stepping out at the head, and
   // a shadow line along its outer right and lower edges as a 0.12 m projection under the frozen sun would throw (ASSUMED)
   g.fillStyle='rgba(30,24,20,.5)';g.fillRect(x+w*kx+.34*kx,top-.2*ky,.08*kx,bottom-top+.62*ky);g.fillRect(x-.26*kx,bottom+.34*ky,w*kx+.68*kx,.07*ky);
   // wave 14 (F6, the brief's item 4: R-wv2-a2's soot gathers in the recesses): a soft sooted halo round each architrave, as soot lodges in
   // the angle between the dressing and the wall (ASSUMED, about 0.25 m)
   g.shadowColor='rgba(38,30,24,.6)';g.shadowBlur=.25*kx;
   g.fillStyle=FRAME;g.fillRect(x-.34*kx,top-.34*ky,w*kx+.68*kx,bottom-top+.68*ky);g.fillRect(x-.5*kx,top-.34*ky,w*kx+kx,.42*ky);
   g.shadowBlur=0;g.shadowColor='rgba(0,0,0,0)';
   const pane=()=>{g.beginPath();if(arch){g.moveTo(x,bottom);g.lineTo(x,top+w*kx/2);g.arc(x+w*kx/2,top+w*kx/2,w*kx/2,Math.PI,0);g.lineTo(x+w*kx,bottom);}else g.rect(x,top,w*kx,bottom-top);};
   g.fillStyle=GLASS;pane();g.fill();
   // wave 14 (F1, both frontage baselines 7f37b527: east-end x 380-940 y 380-700, every pane flat black; R-wv2-a2: sashes with glazing bars
   // and some sky in the glass): the sky's reflection, strongest at the head of each sash and fading down it, then the sashes' frames,
   // meeting rail and centre bar in a painted off-white, 0.07-0.1 m, so they hold a pixel at the east end's ~8 px/m (BALMORAL_SASH; ASSUMED)
   {const S=BALMORAL_SASH,mr=bottom-(bottom-top)*S.rail;g.save();pane();g.clip();
    for(const [y0,y1,a] of [[top,mr,S.sky[0]],[mr,bottom,S.sky[1]]] as [number,number,number][]){const sk=g.createLinearGradient(0,y0,0,y1);
     sk.addColorStop(0,`rgba(128,146,170,${a})`);sk.addColorStop(.6,'rgba(128,146,170,0)');g.fillStyle=sk;g.fillRect(x,y0,w*kx,y1-y0);}
    g.fillStyle=S.paint;const f=S.frame*kx,c=S.bar*kx;
    g.fillRect(x+w*kx/2-c/2,top,c,bottom-top);g.fillRect(x,mr-S.bar*ky/2,w*kx,S.bar*ky);
    g.fillRect(x,top,f,bottom-top);g.fillRect(x+w*kx-f,top,f,bottom-top);g.fillRect(x,bottom-S.frame*ky,w*kx,S.frame*ky);if(!arch)g.fillRect(x,top,w*kx,S.frame*ky);
    g.restore();}
   // wave 6 (F1: the windows read as holes punched in a flat sheet): the reveal's shadow, the head's soffit and one jamb in shade
   // inside the dressed frame, as a 0.15 m-deep reveal under a high sun from the south-east would throw it (ASSUMED)
   // wave 12 (F6: darker recesses, R-wv2-a2, R-wv2-b): the reveal's shade deeper (0.72, was 0.55) and the head's soffit 0.22 m (was 0.16)
   g.fillStyle='rgba(28,22,18,.72)';g.fillRect(x,top,w*kx,.22*ky);g.fillRect(x+w*kx-.14*kx,top,.14*kx,bottom-top);
   // wave 9 (F6, the frontage baseline 06b3b692: the soot read as evenly spaced stripes, repeating per storey): the grey wash from each
   // sill is no longer drawn in this one-bay tile, where every window carried the same one; balmoralWeathering draws it per window
   // window heads (R-wv2-a2): a triangular pediment, a segmental one or a flat hood, each with its shadow under it
   // wave 10 (F1, R-wv2-a2: deep shadowed heads): the shadow under each head 0.2 m (was 0.1) over a 0.12 m soffit shade on the frame's
   // head, so the head reads cut proud of the opening, not drawn on (ASSUMED depths)
   if(pediment){g.fillStyle='rgba(28,22,18,.45)';g.fillRect(x-.34*kx,top-.34*ky,w*kx+.68*kx,.12*ky);}
   // wave 12 (F1, the frontage baseline 90b121cd: the heads read as flat caps at native size; R-wv2-a2: projecting heads with a shadow
   // line beneath): the shade under each head 0.3 m (was 0.2) in a near-black, so at the east end's ~8 px/m it draws 2-3 px (ASSUMED)
   if(pediment==='triangle'||pediment==='segment'){g.fillStyle=HEADSHADE;g.fillRect(x-.4*kx,top-.3*ky,w*kx+.8*kx,.3*ky);g.fillStyle=LIGHT;g.beginPath();g.moveTo(x-.4*kx,top-.32*ky);
    if(pediment==='triangle')g.lineTo(x+w*kx/2,top-1.06*ky);else g.quadraticCurveTo(x+w*kx/2,top-1.31*ky,x+w*kx+.4*kx,top-.32*ky);g.lineTo(x+w*kx+.4*kx,top-.32*ky);g.fill();}
   else if(pediment==='hood'){g.fillStyle=HEADSHADE;g.fillRect(x-.3*kx,top-.3*ky,w*kx+.6*kx,.3*ky);g.fillStyle=LIGHT;g.fillRect(x-.3*kx,top-.52*ky,w*kx+.6*kx,.24*ky);}
   g.fillStyle=LIGHT;g.fillRect(x-.3*kx,bottom,w*kx+.6*kx,.22*ky);
  };
  // block-to-block tone (a fixed pseudo-random walk, so every build draws the same stones), ±6%
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let m=-L.below;m<L.cornice;m+=.45)for(let x=(Math.round(m/.45)%2)*.6;x<L.bay;x+=1.2){const t=rnd();g.fillStyle=t<.5?`rgba(60,48,36,${(.5-t)*.14})`:`rgba(235,225,205,${(t-.5)*.14})`;g.fillRect(x*kx,Y(m+.45),1.2*kx,.45*ky);}
  // the base: darker and weathered toward the station floor, and a dark plinth course on the street
  const base=g.createLinearGradient(0,Y(0),0,Y(-L.below));base.addColorStop(0,'rgba(50,42,34,0)');base.addColorStop(1,'rgba(50,42,34,.38)');g.fillStyle=base;g.fillRect(0,Y(0),W,Y(-L.below)-Y(0));
  g.fillStyle='rgba(45,38,30,.45)';g.fillRect(0,Y(.6),W,.6*ky);g.fillRect(0,Y(-L.below+1.2),W,1.2*ky);
  // weathering (R-wv2-a2, R-wv2-b): wave 7 drops wave 6's sooted drifts down the bay edges (repeated every 4.2 m they read as dark piers
  // between the windows, a brick-like grid from the Mound). The soot gathers instead under each projecting band, fading down a storey,
  // and the stone between is the honey walling (ASSUMED weights)
  // wave 9 (F6): a third of the weight (was 0.26); the varied soot is balmoralWeathering's
  // wave 10 (F6, the frontage baseline 9ae434f3: even banding): the tile's even band and cornice gradients are gone; balmoralWeathering
  // stains under every course, sill and the cornice, varied per bay and storey
  // wave 8 (F6, R-wv2-a2, R-wv2-b): a grey film over the upper storeys, heaviest under the cornice, so the dressings stand pale against a
  // darker walling (ASSUMED weight). Fix (wave-8 LAND score: streaks drawn here repeated every 4.2 m bay and read as corduroy): the soot
  // streaks are no longer in this one-bay tile; balmoralWeathering varies them per bay in the facade's shader
  {const film=g.createLinearGradient(0,Y(23.6),0,Y(9));film.addColorStop(0,'rgba(62,54,44,.12)');film.addColorStop(1,'rgba(62,54,44,0)');g.fillStyle=film;g.fillRect(0,Y(23.6),W,Y(9)-Y(23.6));}
  // below the street, on the station side: plain storeys of 3.6 m
  for(let m=-L.below+1;m<-1;m+=3.6)win(L.bay/2,m,1.3,2.0);
  win(L.bay/2,.6,2.4,3.7,true);// ground floor: tall round-headed openings (R-wv2-a2)
  // wave 6 (the steps scorer: from wv-waverley-steps this arch filled the frame as a flat lightbox at night): a glazed screen of four
  // lights under a transom at the springing, the fanlight split by radiating bars (ASSUMED pattern), 0.09 m bars
  {const cx=L.bay/2*kx,x0=cx-1.2*kx,sp=Y(.6+3.7-1.2),bw=.09*kx,r=1.2*kx;g.fillStyle=FRAME;
   for(const f of [.25,.75])g.fillRect(x0+f*2.4*kx-bw/2,sp,bw,Y(.6)-sp);
   g.fillRect(x0,sp-bw/2,2.4*kx,bw);g.fillRect(x0,Y(.6+1.4)-bw/2,2.4*kx,bw);
   g.strokeStyle=FRAME;g.lineWidth=bw;for(const a of [Math.PI*.25,Math.PI*.5,Math.PI*.75]){g.beginPath();g.moveTo(cx,sp);g.lineTo(cx+Math.cos(a)*r,sp-Math.sin(a)*r);g.stroke();}
   g.beginPath();g.arc(cx,sp,r*.45,Math.PI,0);g.stroke();}
  win(L.bay/2,5.3,1.5,1.9);// mezzanine (HES)
  g.fillStyle=LIGHT;g.fillRect(0,Y(8.6),W,.4*ky);g.fillStyle=SHADE;g.fillRect(0,Y(8.2),W,.12*ky);// first-floor balcony band
  // wave 39 (F1, both frontage baselines 0cbce0ad: the Mound's window rows near-identical, x 20-425 y 230-400; R-wv2-b: a broad first
  // floor, the storeys smaller upward to a small attic): the first floor 1.7 m wide (was 1.5), the second 1.5 by 2.45 (1.45 by 2.4), the
  // third 1.4 by 2.1 (2.2), the top 1.32 by 1.9 (1.35 by 2.0). The sizes stay inside the night grid's one lit rectangle (station-weather.ts
  // BALMORAL_WINDOWS: sill 0.2 m, head 0.3 m, sides 0.1 m), so the lit glass still fits each window (ASSUMED sizes)
  win(L.bay/2,9.2,1.7,2.6,false,'triangle');win(L.bay/2,13.0,1.5,2.45,false,'segment');win(L.bay/2,16.7,1.4,2.1,false,'hood');win(L.bay/2,20.3,1.32,1.9,true);
  // wave 9 (F1, R-wv2-a2): the fourth-floor windows round-headed under a keystone, and the sill courses (BALMORAL_SILL_COURSES) in the
  // pale dressing with a shadow line under each (ASSUMED)
  g.fillStyle=LIGHT;g.fillRect(L.bay/2*kx-.17*kx,Y(22.5),.34*kx,.6*ky);// wave 39: on the lower arch's crown (22.2 m)
  for(const y of BALMORAL_SILL_COURSES){g.fillStyle=LIGHT;g.fillRect(0,Y(y+.22),W,.22*ky);g.fillStyle='rgba(30,24,20,.55)';g.fillRect(0,Y(y),W,.14*ky);}
  g.fillStyle=SHADE;g.fillRect(0,Y(23.6),W,.25*ky);g.fillStyle=LIGHT;g.fillRect(0,Y(24.1),W,.5*ky);// frieze under the main cornice
 });
}
/** One face of the tower shaft, 0..stage m: quoins and paired round-headed windows (R-wv2-a, R-wv2-b). */
export function balmoralTowerTexture(faceWidth:number):THREE.CanvasTexture|null{
 const T=BALMORAL_LEVELS.tower,W=256,H=1024,ky=H/T.stage,kx=W/faceWidth,Y=(m:number)=>H-m*ky;
 return ashlarCanvas(W,H,g=>{
  g.fillStyle=STONE;g.fillRect(0,0,W,H);
  // wave 8 fix (LAND score: the shaft read a warmer tan than the body): the body's grey film over it and the body's faint grey joints
  // (were warm brown), so the shaft is the same weathered stone (ASSUMED weights, the body's)
  g.fillStyle='rgba(62,54,44,.14)';g.fillRect(0,0,W,H);
  for(let m=0;m<T.stage;m+=.5){g.fillStyle='rgba(58,48,38,.1)';g.fillRect(0,Y(m),W,1);
   const q=(Math.round(m*2)%2)?.9:.55;g.fillStyle=LIGHT;g.fillRect(0,Y(m+.5)+1,q*kx,.5*ky-2);g.fillRect(W-q*kx,Y(m+.5)+1,q*kx,.5*ky-2);}// quoins
  const pair=(y0:number,h:number)=>{for(const cx of [faceWidth/2-1.15,faceWidth/2+1.15]){const w=1.3,x=cx*kx-w*kx/2,top=Y(y0+h),bottom=Y(y0);
   g.fillStyle=FRAME;g.fillRect(x-.2*kx,top-.2*ky,w*kx+.4*kx,bottom-top+.4*ky);g.fillStyle=GLASS;g.beginPath();g.moveTo(x,bottom);g.lineTo(x,top+w*kx/2);g.arc(x+w*kx/2,top+w*kx/2,w*kx/2,Math.PI,0);g.lineTo(x+w*kx,bottom);g.fill();}};
  // wave 6 (F2): the upper pair 0.8 m higher (was 33.4-38.0), so over the lowered attic a windowed stage of shaft shows from the Mound
  // under the corbel table, as in R-wv2-b (ASSUMED)
  pair(27,4.4);pair(34.2,4.5);
  g.fillStyle=LIGHT;g.fillRect(0,Y(32.6),W,.45*ky);g.fillRect(0,Y(26.4),W,.35*ky);// balcony and string courses
  // wave 35 (F2, both frontage baselines 27fa62cf: the clock stage flat, Mound x 88-210 y 55-125; R-wv2-b: deep relief): the shade
  // between the corbels, the clock bay sunk between its pilasters, a tall blind niche each side, and the shade under the stage cornice
  // and against the corner turrets. ASSUMED sizes and weights, read off R-wv2-b
  const mid=faceWidth/2;
  g.fillStyle='rgba(30,23,17,.7)';g.fillRect(0,Y(T.corbel),W,(T.corbel-T.shaft)*ky);
  g.fillStyle=STONE;g.fillRect(0,Y(T.stage),W,(T.stage-T.corbel)*ky);
  g.fillStyle='rgba(48,38,29,.4)';g.fillRect((mid-2.1)*kx,Y(T.stage),4.2*kx,(T.stage-T.corbel)*ky);
  g.fillStyle=LIGHT;g.fillRect(0,Y(43),W,.28*ky);
  for(const k of [-1,1]){const w=1.1,x=(mid+k*3.55-w/2)*kx,top=Y(46.5),bottom=Y(43.3),r=w*kx/2;
   const arch=(e:number)=>{g.beginPath();g.moveTo(x-e,bottom);g.lineTo(x-e,top+r);g.arc(x+r,top+r,r+e,Math.PI,0);g.lineTo(x+2*r+e,bottom);g.fill();};
   g.fillStyle=LIGHT;arch(.2*kx);g.fillStyle='#4e4337';arch(0);
   const edge=(mid+k*4.75)*kx;
   const s=g.createLinearGradient(edge,0,edge-k*.9*kx,0);s.addColorStop(0,'rgba(30,23,17,.6)');s.addColorStop(1,'rgba(30,23,17,0)');g.fillStyle=s;g.fillRect(Math.min(edge,edge-k*.9*kx),Y(T.stage),.9*kx,(T.stage-T.corbel)*ky);}
  {const s=g.createLinearGradient(0,Y(T.stage),0,Y(T.stage-1.1));s.addColorStop(0,'rgba(30,23,17,.75)');s.addColorStop(1,'rgba(30,23,17,0)');g.fillStyle=s;g.fillRect(0,Y(T.stage),W,1.1*ky);}
 });
}

export interface BalmoralBatches {facade:Batch;tower:Batch;paint:Batch;spire:Batch;dial:Batch}
export interface BalmoralInput {towerRing:Pt[];bodyRing:Pt[];P:number;foot:number}
const C=(hex:number):Rgb=>rgb(hex);

/** The tower: shaft, corbel table, clock stage with four Dutch-gabled dials and corner turrets, octagonal lantern and ogee dome to P+58. */
export function balmoralTower(b:BalmoralBatches,input:BalmoralInput,dialRadius:number){
 const T=BALMORAL_LEVELS.tower,P=input.P,{centre,along,back,half}=towerFrame(input.towerRing);
 const at=(s:number,t:number,y:number):V3=>[centre[0]+along[0]*s+back[0]*t,y,centre[1]+along[2]*s+back[2]*t];
 const up:V3=[0,1,0],stone=C(BALMORAL_COLOURS.stone),cornice=C(BALMORAL_COLOURS.cornice),lead=C(BALMORAL_COLOURS.lead);
 // the four faces: [outward normal, in-plane right as seen from outside, half width, distance from the centre]
 const faces:[V3,V3,number,number][]=[[[-back[0],0,-back[2]],along,half[0],half[1]],[back,[-along[0],0,-along[2]],half[0],half[1]],[[-along[0],0,-along[2]],[-back[0],0,-back[2]],half[1],half[0]],[along,back,half[1],half[0]]];
 // shaft and clock stage walls in the tower texture (u across the face, v up to the stage top)
 const y0=P+BALMORAL_LEVELS.cornice;// below the main cornice the tower stands inside the body walls
 for(const [n,right,hw,dist]of faces){
  const o:V3=[centre[0]+n[0]*dist,0,centre[1]+n[2]*dist],p=(s:number,y:number):V3=>[o[0]+right[0]*s,y,o[2]+right[2]*s];
  const v=(y:number)=>(y-P)/T.stage;
  b.tower.poly([p(-hw,y0),p(hw,y0),p(hw,P+T.corbel),p(-hw,P+T.corbel)],[[0,v(y0)],[1,v(y0)],[1,v(P+T.corbel)],[0,v(P+T.corbel)]],{normal:n});// wave 35: to the corbel table (it stopped at the shaft's top, and sky showed between the corbels, Mound x 100-210 y 127-130)
  b.tower.poly([p(-hw,P+T.corbel),p(hw,P+T.corbel),p(hw,P+T.stage),p(-hw,P+T.stage)],[[0,v(P+T.corbel)],[1,v(P+T.corbel)],[1,1],[0,1]] as V2[],{normal:n});
  // corbel table: a projecting band with a row of corbels under it (R-wv2-b)
  obox(b.paint,[o[0]+n[0]*.3,P+T.corbel-.45,o[2]+n[2]*.3],right,up,n,[hw+.3,.45,.3],cornice);
  for(let s=-hw+.6;s<=hw-.5;s+=.9)obox(b.paint,[o[0]+n[0]*.2+right[0]*s,P+T.shaft+.25,o[2]+n[2]*.2+right[2]*s],right,up,n,[.18,.3,.2],stone);
  // the gallery round the dials on the corbel table (R-wv2-b): a slab 0.9 m proud, balusters (front faces only) and a rail
  obox(b.paint,[o[0]+n[0]*.45,P+T.corbel+.12,o[2]+n[2]*.45],right,up,n,[hw-.85,.12,.45],cornice);// wave 35: the gallery ends inside the corner turrets
  obox(b.paint,[o[0]+n[0]*.82,P+T.corbel+1.02,o[2]+n[2]*.82],right,up,n,[hw-.85,.07,.08],cornice);
  for(let s=-hw+.9;s<=hw-.9;s+=.4){const q:V3=[o[0]+n[0]*.86+right[0]*s,0,o[2]+n[2]*.86+right[2]*s];
   b.paint.poly([[q[0]-right[0]*.06,P+T.corbel+.24,q[2]-right[2]*.06],[q[0]+right[0]*.06,P+T.corbel+.24,q[2]+right[2]*.06],[q[0]+right[0]*.06,P+T.corbel+.95,q[2]+right[2]*.06],[q[0]-right[0]*.06,P+T.corbel+.95,q[2]-right[2]*.06]],undefined,{normal:n,color:stone});}
  // clock-stage cornice and the Dutch gable over the dial (HES "Dutch gabled bays"; outline ASSUMED from R-wv2-b)
  obox(b.paint,[o[0]+n[0]*.15,P+T.stage-.2,o[2]+n[2]*.15],right,up,n,[hw+.15,.25,.25],cornice);
  // wave 10 (F2, the frontage baseline 9ae434f3: R-wv2-b's clock stage ends in a cornice and balustrade, then a distinct step up to the
  // crown): a heavier corona 0.5 m proud over the stage cornice, its soffit in shade (ASSUMED sizes; the stage top and the crown unmoved)
  obox(b.paint,[o[0]+n[0]*.25,P+T.stage+.02,o[2]+n[2]*.25],right,up,n,[hw+.5,.12,.5],cornice);
  // wave 23 (F2, owner ruling 2026-12-02 20:11; R-wv2-a, HES LB30315 "Dutch gabled bays carrying large clock faces"): each dial stands
  // in a framed bay, pilasters each side from the gallery to the stage cornice with pale caps, under a Dutch-gabled head: straight
  // shoulders with pinnacles, a concave sweep in to a neck and a segmental top with a finial, a pale coping round it and a blind oculus
  // (ASSUMED outline and sizes, read off R-wv2-a and R-wv2-b)
  for(const k of [-1,1]){
   obox(b.paint,[o[0]+n[0]*.17+right[0]*k*2.3,(P+T.corbel+1.1+P+T.stage-.4)/2,o[2]+n[2]*.17+right[2]*k*2.3],right,up,n,[.22,(T.stage-.4-T.corbel-1.1)/2,.17],stone);
   obox(b.paint,[o[0]+n[0]*.2+right[0]*k*2.3,P+T.stage-.5,o[2]+n[2]*.2+right[2]*k*2.3],right,up,n,[.28,.12,.2],cornice);
  }
  const g=[[2.45,T.stage-.25],[2.45,T.stage+.75],[2.0,T.stage+.75],[2.0,T.stage+.95],[1.82,T.stage+1.02],[1.62,T.stage+1.15],[1.46,T.stage+1.35],[1.35,T.stage+1.55],[1.3,T.stage+1.75],[1.3,T.gable-.8],[1.18,T.gable-.52],[.95,T.gable-.28],[.55,T.gable-.09],[0,T.gable]] as [number,number][];
  const mirror=(h:[number,number][])=>[...h.map(([s,y])=>[s,P+y] as [number,number]),...h.slice(0,-1).reverse().map(([s,y])=>[-s,P+y] as [number,number])];
  slab(b.paint,mirror(g),[o[0]+n[0]*.32,0,o[2]+n[2]*.32],right,n,1.3,stone);
  slab(b.paint,mirror(g.map(([s,y])=>[s+.12,y>T.stage?y+.12:y] as [number,number])),[o[0]+n[0]*.26,0,o[2]+n[2]*.26],right,n,1.2,cornice);// the coping
  obox(b.paint,[o[0]+n[0]*.2,P+T.gable+.25,o[2]+n[2]*.2],right,up,n,[.17,.3,.17],cornice);// apex finial
  for(const k of [-1,1])obox(b.paint,[o[0]+n[0]*.2+right[0]*k*2.25,P+T.stage+.98,o[2]+n[2]*.2+right[2]*k*2.25],right,up,n,[.12,.25,.12],cornice);// shoulder pinnacles
  {const c0:V3=[o[0]+n[0]*.335,P+T.gable-1.05,o[2]+n[2]*.335];// the blind oculus
   for(let i=0;i<10;i++){const a=i*Math.PI/5,e=(i+1)*Math.PI/5,q=(t:number):V3=>[c0[0]+right[0]*.38*Math.cos(t),c0[1]+.38*Math.sin(t),c0[2]+right[2]*.38*Math.cos(t)];
    b.paint.poly([c0,q(a),q(e)],undefined,{normal:n,color:C(BALMORAL_COLOURS.pane)});}}
  // the dial (3.2 m, Smith of Derby) with a stone surround, on the stage face
  const c:V3=[o[0]+n[0]*.06,P+T.dial,o[2]+n[2]*.06],ring=24;
  for(let i=0;i<32;i++){const a=i*Math.PI/16,e=(i+1)*Math.PI/16,pt=(r:number,q:number,out=0):V3=>[c[0]+right[0]*r*Math.cos(q)+n[0]*out,c[1]+r*Math.sin(q),c[2]+right[2]*r*Math.cos(q)+n[2]*out];
   b.dial.tri(c,pt(dialRadius,a),pt(dialRadius,e),undefined,n);
   b.paint.poly([pt(dialRadius,a,.02),pt(dialRadius+.32,a,.02),pt(dialRadius+.32,e,.02),pt(dialRadius,e,.02)],undefined,{normal:n,color:C(BALMORAL_COLOURS.surround)});
  }
 }
 // corner turrets: octagonal, on the corners, ogee caps (HES "polygonal turrets and ogee crown spires")
 for(const [s,t]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  // wave 8 (F2, frontage baseline 8b85c035: the corner turrets read as small grey domes; R-wv2-a: polygonal turrets under tall ogee caps):
  // the cap 2.35 m tall (was 1.7) to P+turretCap, a longer waist and neck, its point still a metre under the bell's cornice; the shaft
  // stays 0.85 m so the near one keeps clear of the sight line to the crown (ASSUMED, R-wv2-a, R-wv2-b)
  const p=at(s*(half[0]-.3),t*(half[1]-.3),0),r=.9;// wave 5: 0.3 m in; wave 7: 0.85 m (see BALMORAL_LEVELS); wave 9 (F2): 0.9 m, as large as the near cap's clearance of the sight line to the crown allows (w5; ASSUMED, R-wv2-a)
  // wave 35 (BALMORAL_TURRET_35): the broad shaft through the gallery to the stage cornice, then the old drum under the cap
  const R=BALMORAL_TURRET_35,neck=P+T.stage+R.neck;
  prism(b.paint,p[0],p[2],R.r,P+T.shaft+R.foot,P+T.stage,8,stone,Math.PI/8,false);
  prism(b.paint,p[0],p[2],R.r+.12,P+42.72,P+43.02,8,cornice,Math.PI/8,false);// the stage's string course (balmoralTowerTexture) round the shaft
  prism(b.paint,p[0],p[2],r,neck,P+T.turret,8,stone,Math.PI/8,false);
  // wave 6 (F2, HES "polygonal turrets"; R-wv2-a, R-wv2-b): bartizans, not posts. Each is carried on a corbelled cone of three stepped
  // rings under the shaft's corbel table, out over the corner (ASSUMED sizes: 1.5 m deep, to 0.25 m wider than the turret)
  revolve(b.paint,p[0],p[2],[[0,P+T.shaft-1.5],[.4,P+T.shaft-1.2],[.6,P+T.shaft-.95],[.75,P+T.shaft-.95],[.85,P+T.shaft-.6],[r+.25,P+T.shaft-.2],[R.r+.1,P+T.shaft+R.foot]],8,cornice,Math.PI/8);
  // pale bands at the stage cornice and under the cap, so the shaft reads as a turret of its own (R-wv2-b)
  revolve(b.paint,p[0],p[2],[[R.r+.16,P+T.stage-.4],[R.r+.16,P+T.stage+.15],[r,neck]],8,cornice,Math.PI/8);
  revolve(b.paint,p[0],p[2],[[r,P+T.turret-.3],[r+.09,P+T.turret-.3],[r+.09,P+T.turret],[r,P+T.turret]],8,cornice,Math.PI/8);// wave 9: 0.09 proud (was 0.14) on the larger shaft
  // polygonal: a dark arched slit on every other face of the top stage, so the eight faces read (R-wv2-b)
  for(let i=0;i<8;i+=2){const a=i*Math.PI/4,nn:V3=[Math.cos(a),0,Math.sin(a)],rr=R.r*Math.cos(Math.PI/8)+.13,hw=.2,y0=P+T.stage-2.55,y1=P+T.stage-.85;// wave 35: on the broad shaft, proud of it by more than a depth step at the Mound (0.11 m, BALMORAL_DIAL_OFFSET)
   b.paint.poly([[p[0]+nn[0]*rr-nn[2]*hw,y0,p[2]+nn[2]*rr+nn[0]*hw],[p[0]+nn[0]*rr+nn[2]*hw,y0,p[2]+nn[2]*rr-nn[0]*hw],[p[0]+nn[0]*rr+nn[2]*hw,y1,p[2]+nn[2]*rr-nn[0]*hw],[p[0]+nn[0]*rr-nn[2]*hw,y1,p[2]+nn[2]*rr+nn[0]*hw]],undefined,{normal:nn,color:C(BALMORAL_COLOURS.pane)});}
  // the ogee crown spire (R-wv2-a, R-wv2-b; ASSUMED): a convex foot, a long concave waist and a needle, eight-sided like the shaft
  const y=P+T.turret;// pass 3: a short ogee cap to P+turretCap and a 0.6 m point
  // wave 6 (F2): an ogee that reads as one: a convex bulb swelling past the turret's face, a concave waist to a slim neck and a ball under
  // the point (it was a short cone at the frozen views' distance; ASSUMED profile, same height)
  // wave 7: the bulb swells 0.3 m past the turret's face and the waist runs longer (ASSUMED)
  // wave 9: the bulb swells 0.2 m past the larger shaft, to 1.1 m (w7); the cap's foot at the shaft top keeps the near turret's clearance of
  // the sight line to the crown from Princes Street (w5)
  // wave 23 (F2, owner ruling 2026-12-02 20:11; both frontage baselines d752f33c: "slate cones on square posts", the photos show
  // polygonal turrets with domed ogee caps): a full dome swelling 0.25 m past the shaft and rounding over to a short concave neck, then
  // a ball and point (ASSUMED profile, R-wv2-b); the foot ring at the shaft top is unchanged, so the near cap's clearance of the sight
  // line to the crown from Princes Street (w5) holds
  revolve(b.paint,p[0],p[2],[[0,y],[r+.08,y],[r+.08,y+.1],[r+.3,y+.3],[r+R.cap,y+.6],[r+.32,y+.95],[r+.04,y+1.25],[r-.35,y+1.5],[.32,y+1.75],[.17,y+1.92],[.13,P+T.turretCap-.25],[.13,P+T.turretCap],[.2,P+T.turretCap+.1],[.2,P+T.turretCap+.2],[.08,P+T.turretCap+.3],[0,P+T.turretCap+.6]],8,lead,Math.PI/8);
 }
 // the roof behind the gables and the octagonal lantern on it; wave 5: lead, not the batch's bare white (it read as a pale slab under the drum
 // from the Mound)
 const sq=[at(-half[0],-half[1],0),at(half[0],-half[1],0),at(half[0],half[1],0),at(-half[0],half[1],0)];
 // wave 23: a low lead deck round the platform (it was a 2.4 m pyramid under the old drum)
 for(let i=0;i<4;i++){const a=sq[i],e=sq[(i+1)%4],m=[(a[0]+e[0])/2-centre[0],0,(a[2]+e[2])/2-centre[1]] as V3;b.paint.poly([[a[0],P+T.stage,a[2]],[e[0],P+T.stage,e[2]],[centre[0],P+T.stage+.6,centre[1]]],undefined,{facing:m,color:lead});}
 const [l0,l1]=T.lantern,pale=cornice;
 // wave 23 (F2, owner ruling 2026-12-02 20:11; R-wv2-b): the crown rebuilt broad. The old arcaded drum and narrow bell give way to a
 // balustraded platform on the stage (an octagonal plinth, a pale moulding, 32 balusters and a rail), then a broad ogee dome of lead
 // from a pale foot ring: a full convex shoulder 5 m out (to its facet corners), the lower 40% of its height, sweeping concave to a
 // neck under the open lantern. ASSUMED sizes read off R-wv2-b
 prism(b.paint,centre[0],centre[1],5.35,P+l0,P+l0+1.7,8,stone,Math.PI/8);// wave 24: 1.7 m (was 1.2), so the balusters keep their height under the raised rail
 revolve(b.paint,centre[0],centre[1],[[5.35,P+l0+1.7],[5.5,P+l0+1.7],[5.5,P+l0+1.85],[4.9,P+l0+1.85]],8,pale,Math.PI/8);
 for(let i=0;i<32;i++){const a=(i+.5)*Math.PI/16;prism(b.paint,centre[0]+5.15*Math.cos(a),centre[1]+5.15*Math.sin(a),.11,P+l0+1.85,P+l1-.15,4,stone,Math.PI/4,false);}
 revolve(b.paint,centre[0],centre[1],[[4.95,P+l1-.15],[5.35,P+l1-.15],[5.35,P+l1],[4.95,P+l1]],8,pale,Math.PI/8);
 const c=P+T.cornice,d=P+T.dome,lh=1.4;// wave 24: 1.4 m (was 1.9) under the 58 m top
 revolve(b.spire,centre[0],centre[1],[[.95,d],[.95,d+.12],[.7,d+.12]],8,pale,Math.PI/8);// wave 24: a pale sill ring at the lantern's foot over the neck, open in the middle (ASSUMED)
 revolve(b.paint,centre[0],centre[1],[[3.2,P+l0+1.7],[4.65,P+l0+1.7],[4.65,c+.05],[3.3,c+.05]],8,pale,Math.PI/8);// the dome's foot ring, down to the plinth so no sky shows through the balusters (wave 24 pass 2b: still 4.65 m round, a pale deck at the rail's height round the narrower dome; at 3.5 m round the p2 capture showed dark sky specks through the balusters, wv-north-bridge-side night x 1160-1195 y 175-185)
 // wave 24: a taller ogee, a full belly to 2.1 m up, 3.84 m round at the shoulder so the east end shows at least wave 23's lead beside the clock heads (p1 HOLD pass 2), then a concave sweep to a 0.8 m neck (ASSUMED profile, R-wv2-b)
 revolve(b.spire,centre[0],centre[1],[[3.45,c],[3.65,c+.32],[3.79,c+.75],[3.84,c+1.2],[3.78,c+1.67],[3.55,c+2.13],[3.1,c+2.5],[2.25,c+2.87],[1.5,c+3.29],[1.1,c+3.7],[.95,c+4.17],[.85,c+4.6],[.8,d],[0,d]],8,lead,Math.PI/8);
 for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,x=centre[0]+.85*Math.cos(a),z=centre[1]+.85*Math.sin(a);prism(b.spire,x,z,.12,d,d+lh,4,stone,0,false);}// the lantern's posts (wave 23: 1.9 m tall on a 0.85 m ring, were 1 m on 0.72, under a 1.05 m cap, was 0.9, to suit the broad dome)
 revolve(b.spire,centre[0],centre[1],[[0,d+lh],[1.05,d+lh],[.95,d+lh+.12],[.5,d+lh+.25],[.2,d+lh+.4],[.11,d+lh+.5],[.17,d+lh+.56],[.05,P+T.top-.08],[0,P+T.top]],8,lead);
 // the flagpole (R-wv2-a, R-wv2-b), in the painted batch: HES's 58 m is the tower's, not the pole's. Pass 3: mounted on the finial, a
 // dark pole stepped 0.9 m down into it from a ball at its tip (it was a thin white pole standing on the point and read as floating)
 prism(b.paint,centre[0],centre[1],.11,P+T.top-.9,P+T.flag,6,C(0x4f5355),0,false);
 revolve(b.paint,centre[0],centre[1],[[0,P+T.top-.4],[.14,P+T.top-.35],[.2,P+T.top-.2],[.14,P+T.top-.05],[0,P+T.top]],6,C(BALMORAL_COLOURS.lead));
 // and its flag (R-wv2-a, R-wv2-b fly one), 1.8 x 1.1 m, ASSUMED, both faces, streaming along Princes Street, off the pole's face
 const fl=(s0:number,y:number):V3=>[centre[0]+along[0]*s0,y,centre[1]+along[2]*s0],flag:V3[]=[fl(.1,P+T.flag-.15),fl(1.9,P+T.flag-.3),fl(1.9,P+T.flag-1.4),fl(.1,P+T.flag-1.25)];
 b.paint.poly(flag,undefined,{normal:[-back[0],0,-back[2]],color:C(0x1f3f8a)});b.paint.poly([...flag].reverse(),undefined,{normal:back,color:C(0x1f3f8a)});
 return {centre,along,back,half};
}

/** Wave 12 (F1): a segmental head's outline in its face's plane, (x along, y up) from its springing: half width hw, rise h, a convex
 *  fan of 8 segments, counter-clockwise from the right springing (ASSUMED segment: the chord's circle). */
export function segHead(hw:number,h:number):[number,number][]{
 const r=(hw*hw+h*h)/(2*h),a0=Math.asin(hw/r),out:[number,number][]=[];
 for(let k=0;k<=8;k++){const a=-a0+2*a0*k/8;out.push([r*Math.sin(a),h-r+r*Math.cos(a)]);}
 return out.reverse();
}
/** An attic window on a gable face o m proud of plan point m: a pale stone frame round the glass, a mullion and a sill (wave 5, F1: the
 *  gables' windows were bare black squares; R-wv2-a2, R-wv2-b; ASSUMED 0.15 m frame). */
/** Wave 33 (F6/F1, both frontage baselines fe31e32c: torn panes from the Mound, x 75-92 y 185-205 and x 210-225 y 180-202): z-fighting. The
 *  captures' near plane is 0.1 m, so a 24-bit depth step at the Mound eye's 330 m is about 6.5 cm, and the panes stood 2-3 cm before their
 *  faces. On the faces the Mound sees (moundFace) a pane lies flush in a hole in its frame's front (framedPane), so nothing overlaps it
 *  and it keeps to its frame from every eye (pass 1's panes 30 cm off slid out of theirs): the attic window's frame `attic` m proud with
 *  its returns (`west` on the west bays, clear of the ledge course 0.26 m proud across them), its bar `bar` m; a dormer's stone front on returns `dormer` m before its box. ASSUMED sizes. */
export const PANE_W33={attic:.2,west:.4,bar:.12,dormer:.3} as const;
const moundFace=(n:V3)=>n[0]<-.5||n[2]>.5;
/** A frame half `w` by `h` about c (its front's plane, facing n) with returns `d` back, round panes flush in it: the opening half `pw` by
 *  `ph`, `py` over c, parted by a bar `bar` m wide (a dormer's 0: no bar, and its head
 *  and foot returns left out, under its roof and in the slate). */
function framedPane(b:BalmoralBatches,c:V3,along:V3,n:V3,w:number,h:number,d:number,pw:number,ph:number,py:number,bar:number,color:Rgb){
 const q=(x:number,y:number,o=0):V3=>[c[0]+along[0]*x+n[0]*o,c[1]+y,c[2]+along[2]*x+n[2]*o];
 const face=(x0:number,x1:number,y0:number,y1:number,col:Rgb)=>b.paint.poly([q(x0,y0),q(x1,y0),q(x1,y1),q(x0,y1)],undefined,{normal:n,color:col});
 const y0=py-ph,y1=py+ph,pane=C(BALMORAL_COLOURS.pane);
 face(-w,w,-h,y0,color);face(-w,w,y1,h,color);face(-w,-pw,y0,y1,color);face(pw,w,y0,y1,color);
 if(bar){face(-bar/2,bar/2,y0,y1,color);face(-pw,-bar/2,y0,y1,pane);face(bar/2,pw,y0,y1,pane);}else face(-pw,pw,y0,y1,pane);
 for(const sd of [-1,1])b.paint.poly([q(sd*w,-h),q(sd*w,-h,-d),q(sd*w,h,-d),q(sd*w,h)],undefined,{normal:[along[0]*sd,0,along[2]*sd],color});
 if(bar)for(const sd of [-1,1])b.paint.poly([q(-w,sd*h),q(w,sd*h),q(w,sd*h,-d),q(-w,sd*h,-d)],undefined,{normal:[0,sd,0],color});
}
function atticWindow(b:BalmoralBatches,m:V3,along:V3,n:V3,o:number,y:number,hw:number,hh:number){
 const q=(x:number,oo:number,yy:number):V3=>[m[0]+along[0]*x+n[0]*oo,yy,m[2]+along[2]*x+n[2]*oo],up:V3=[0,1,0],dress=C(BALMORAL_COLOURS.cornice);
 if(moundFace(n)){const d=n[0]<-.5?PANE_W33.west:PANE_W33.attic;framedPane(b,q(0,o-.02+d,y),along,n,hw+.15,hh+.15,d,hw,hh,0,PANE_W33.bar,dress);}
 else{obox(b.paint,q(0,o,y),along,up,n,[hw+.15,hh+.15,.02],dress);
  obox(b.paint,q(0,o+.03,y),along,up,n,[hw,hh,.02],C(BALMORAL_COLOURS.pane));
  obox(b.paint,q(0,o+.06,y),along,up,n,[.05,hh,.02],dress);}
 obox(b.paint,q(0,o+.08,y-hh-.12),along,up,n,[hw+.25,.08,.1],dress);
}
/** Wave 14 (F1, both frontage baselines 7f37b527: wv-balmoral-east-end x 275-300 y 450-610, on the North Bridge front the window heads, 0.8 m
 *  proud, poked past the far bays' and the wall's outline as square blocks against the sky, the front seen almost edge-on from that eye):
 *  on the east-facing front every head's projection is this share of the street front's (ASSUMED). */
export const RELIEF_EAST=.45;
/** The window dressings in relief over one window centred at plan point m on a face `o` m proud of it (outward normal n), its widths
 *  scaled by sx (a canted bay's front carries the facade tile narrowed): see balmoralBody. */
function reliefHeads(b:BalmoralBatches,P:number,m:Pt,along:V3,n:V3,o:number,sx:number,k=1,arched=false,headHex:number=BALMORAL_COLOURS.stone,swap=false){
 // pass 2b (F1, the w13 p1 score, wv-balmoral-east-end: the pale heads read as awnings on the right bays, x 812-934 y 524-584, and as floating
 // cubes on the far bays, x 285-340 y 470-595, where their lit sides show): the heads, shelves and hood in the walling's sandstone
 // (BALMORAL_COLOURS.stone; wave 10's ruling: the dressings are the same stone), so they read by their soffits and shadow, not as pale blocks;
 // the pilasters and keystone keep the dressing (ASSUMED)
 const cornice=C(BALMORAL_COLOURS.cornice),head=C(headHex),headShade=C(BALMORAL_COLOURS.headShade),up:V3=[0,1,0];
 const q=(oo:number,y:number,x=0):V3=>[m[0]+along[0]*x+n[0]*(o+oo*k),y,m[1]+along[2]*x+n[2]*(o+oo*k)];
 // wave 7 (F1, the frontage baseline: on the east-end front the surrounds read as thin flat frames; R-wv2-a2 has deep sculpted heads):
 // each head stands on an entablature shelf 0.45 m proud, the pediments 0.45 m deep (were 0.3), the hoods 0.3 (ASSUMED depths)
 // wave 9 (F1, the frontage baseline 06b3b692: the heads still read thin from the east end; R-wv2-a2): the pediments 2.9 m wide (were
 // 2.4) and 0.55 m deep, on a deeper shelf (ASSUMED)
 // wave 13 (F1, both frontage baselines 30f13284: "projecting hoods or pediments with depth, not only a shadow line", R-wv2-a2): the
 // shelves 0.8 m proud and the pediments 0.75 m deep (were 0.56 and 0.55), the hood 0.6 m (was 0.44), each with a soffit in the sooted
 // shade 2 cm under it, so from the street below a head reads as a lit block over its dark underside (ASSUMED depths)
 // pass 2 (F1, the w13 p1 score: the pediments' and hoods' lit pale tops read as awnings on the right bays, x 812-934 y 524-584, and as
 // floating cubes on the far bays, x 285-340 y 470-595): every upward face of a head carries a sooted weathering skin 12 mm over it, the
 // stone's dirty top as on R-wv2-a2, so a head reads as a pale front under a dark sloped top, not a lit block (ASSUMED tone, BALMORAL_COLOURS.ledge)
 const ledge=C(BALMORAL_COLOURS.ledge),skin=(outline:[number,number][],deep:number)=>{for(let i=0;i<outline.length;i++){const [x0,y0]=outline[i]!,[x1,y1]=outline[(i+1)%outline.length]!,l=Math.hypot(x1-x0,y1-y0),nx=(y1-y0)/l,ny=-(x1-x0)/l;
  if(ny<.2)continue;const e=.012,a:[number,number]=[x0+nx*e,y0+ny*e],c:[number,number]=[x1+nx*e,y1+ny*e];
  b.paint.poly([q(.02,a[1],a[0]),q(.02,c[1],c[0]),q(deep+.01,c[1],c[0]),q(deep+.01,a[1],a[0])],undefined,{facing:[along[0]*nx,ny,along[2]*nx],color:ledge});}};
 // wave 45 (waverley-balmoral-w45.ts BALMORAL_W45_PEDIMENT): every other bay swaps the first floor's triangle and the second's segment
 // and only on the street fronts: the Mound face's pale heads (BALMORAL_W20.westHead) stay one tone, as wave 20 ruled (its dark triangles)
 const west=headHex===BALMORAL_W20.westHead,{first:tri,second:seg}=pedimentOutlinesW45(sx,P,swap&&!west&&BALMORAL_W45_PEDIMENT.alternate);
 // wave 17 (F1, both frontage baselines 1e96ba5b: the bay heads are square; R-wv2-a2: arched heads on the bays' upper storeys): on a
 // bowed bay (arched) the third-floor hood is a segmental arch 0.55 m high over the window, and the fourth-floor arch carries a moulded
 // archivolt round its head in the dressing stone (ASSUMED sizes; the window's own arch springs at P+21.625, radius 0.675: the tile's)
 const hood:[number,number][]=arched?segHead(1.15*sx,.55).map(([x,y])=>[x,P+19.08+y]):[[-1.15*sx,P+19.08],[1.15*sx,P+19.08],[1.15*sx,P+19.4],[-1.15*sx,P+19.4]];
 skin(tri,.75);skin(seg,.75);skin(hood,.6);
 // wave 6 (F1, R-wv2-a2: aedicule surrounds on the main storeys): a pilaster strip 0.12 m proud each side of the first- and second-
 // floor windows, from the sill to the head's pediment, so each window is framed in relief, not only painted (ASSUMED sizes)
 // wave 7: 0.3 m proud (were 0.24), to stand out under the deeper heads
 // wave 21 (BALMORAL_W21.westHead): on the west face the pilasters in the heads' pale dressing too
 const pil=headHex===BALMORAL_W20.westHead?head:cornice,ped={border:west?head:cornice,tympanum:west?head:C(BALMORAL_W45_PEDIMENT.tympanum),edge:head};
 for(const sd of [-1,1]){obox(b.paint,q(.15,P+10.55,sd*1.02*sx),along,up,n,[.12,1.45,.15*k],pil);obox(b.paint,q(.15,P+14.3,sd*1.0*sx),along,up,n,[.12,1.35,.15*k],pil);}
 // wave 45: the front a pale raking cornice over a shaded tympanum (BALMORAL_W45_PEDIMENT), the back face on the wall not drawn
 pedimentW45(b.paint,tri,q(.75,0),along,n,.75*k,ped);obox(b.paint,q(.4,P+11.93),along,up,n,[1.5*sx,.08,.4*k],head);
 pedimentW45(b.paint,seg,q(.75,0),along,n,.75*k,ped);obox(b.paint,q(.4,P+15.55),along,up,n,[1.4*sx,.08,.4*k],head);
 // the third-floor hood heavier, and a keystone over each fourth-floor arch (wave 9, R-wv2-a2; ASSUMED sizes); the upper sills are now
 // the sill courses (BALMORAL_SILL_COURSES), so only the first floor keeps its own
 if(arched){slab(b.paint,hood,q(.6,0),along,n,.6*k,head);
  const ring:[number,number][]=[];for(let i=0;i<=8;i++){const t=Math.PI*i/8;ring.push([Math.cos(t)*.95,P+21.625+Math.sin(t)*.95]);}
  for(let i=8;i>=0;i--){const t=Math.PI*i/8;ring.push([Math.cos(t)*.74,P+21.625+Math.sin(t)*.74]);}
  slab(b.paint,ring,q(.2,0),along,n,.2*k,cornice);}
 else obox(b.paint,q(.3,P+19.24),along,up,n,[1.15*sx,.16,.3*k],head);
 // wave 12 (F1, the frontage baseline 90b121cd s2: east-end x 300-940 y 380-700, the heads read as flat caps; R-wv2-a2: projecting heads
 // with a shadow line beneath): the shadow each head throws on the wall under it, a 0.24 m strip just proud of the wall under the
 // first- and second-floor shelves and the third-floor hood, so the head reads cut proud at native size (ASSUMED depth of shadow)
 for(const [y,hw,deep] of [[11.85,1.45,.8],[15.47,1.35,.8],[19.08,1.1,.6]] as [number,number,number][]){obox(b.paint,q(.03,P+y-.12),along,up,n,[hw*sx,.12,.03*k],headShade);
  b.paint.poly([q(.06,P+y-.02,-hw*sx),q(.06,P+y-.02,hw*sx),q(deep-.02,P+y-.02,hw*sx),q(deep-.02,P+y-.02,-hw*sx)],undefined,{facing:[0,-1,0],color:headShade});}
 obox(b.paint,q(.12,P+22.35),along,up,n,[.17,.3,.12*k],cornice);
 obox(b.paint,q(.08,P+9.09),along,up,n,[.88*sx,.07,.08*k],cornice);
}
/** Wave 12 (F1): a moulded band round a canted bay's plan (half width w at the wall, wf at its front d m out), g m proud of its faces;
 *  k is the front corners' mitre (tan of half the splay's turn: 0.41 for 45 degrees). ASSUMED sizes. */
function cantedBand(b:BalmoralBatches,pt:(x:number,o:number,y:number)=>V3,w:number,wf:number,d:number,n:V3,k:number){
 return (g:number,ya:number,yb:number,colour:Rgb)=>{const q=[pt(-w-g,0,0),pt(-wf-g*k,d+g,0),pt(wf+g*k,d+g,0),pt(w+g,0,0)];
  b.paint.poly(q.map(p=>[p[0],yb,p[2]] as V3),undefined,{facing:[0,1,0],color:colour});
  b.paint.poly([...q].reverse().map(p=>[p[0],ya,p[2]] as V3),undefined,{facing:[0,-1,0],color:colour});
  for(let i=0;i<3;i++){const p0=q[i]!,p1=q[i+1]!,f:V3=unit([p1[2]-p0[2],0,-(p1[0]-p0[0])]),o=f[0]*n[0]+f[2]*n[2]<0?[-f[0],0,-f[2]] as V3:f;
   b.paint.poly([[p0[0],ya,p0[2]],[p1[0],ya,p1[2]],[p1[0],yb,p1[2]],[p0[0],yb,p0[2]]],undefined,{normal:o,color:colour});}};
}
/** Wave 17 (F1, both frontage baselines 1e96ba5b: the street bays are flat-fronted boxes; R-wv2-a2: bowed fronts): a street bay's plan is a
 *  superellipse |x/w|^p + (o/d)^p = 1 from the wall at x = +/-w to its crown d m out, p over 2 so the front runs broad and the shoulders
 *  turn round to the wall; `facets` facets to each of its three lights; `tip` the downward tip (share of the horizontal) of a facet's
 *  normal turned toward the wall, as wave 13's splays (ASSUMED shape, read off R-wv2-a2). */
export const BAY_BOW={p:2.5,facets:3,tip:.8} as const;
const smooth=(a:number,c:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(c-a)));return t*t*(3-2*t);};
/** The bow of a street bay of half width w and depth d: its girth A each side of the crown, the facet corners (x along the wall, o out of
 *  it) at equal girth from wall to wall, each facet's outward plan normal fn(j) ([along, out]), the corners offset g m outward on their
 *  mitres (plan), and the bow's depth at x (oAt). */
export function bayBow(w:number,d:number){
 const N=480,pts:{x:number;o:number;s:number}[]=[];let s=0;
 for(let i=0;i<=N;i++){const f=-Math.PI/2+Math.PI*i/N,sn=Math.sin(f),x=w*Math.sign(sn)*Math.abs(sn)**(2/BAY_BOW.p),o=d*Math.abs(Math.cos(f))**(2/BAY_BOW.p);
  if(i)s+=Math.hypot(x-pts[i-1]!.x,o-pts[i-1]!.o);pts.push({x,o,s});}
 const A=s/2,K=3*BAY_BOW.facets;
 const at=(t:number)=>{let i=1;while(i<N&&pts[i]!.s<t)i++;const a=pts[i-1]!,c=pts[i]!,f=Math.max(0,Math.min(1,(t-a.s)/((c.s-a.s)||1)));return {x:a.x+(c.x-a.x)*f,o:a.o+(c.o-a.o)*f};};
 const verts=Array.from({length:K+1},(_,j)=>at(j*2*A/K));verts[0]={x:-w,o:0};verts[K]={x:w,o:0};
 const fn=(j:number):[number,number]=>{const p=verts[j]!,q=verts[j+1]!,l=Math.hypot(q.x-p.x,q.o-p.o);return [-(q.o-p.o)/l,(q.x-p.x)/l];};
 const plan=(g:number)=>verts.map((p,j):[number,number]=>{const a=j>0?fn(j-1):[-1,0],c=j<K?fn(j):[1,0],h=Math.sqrt(Math.max(.25,(1+a[0]*c[0]+a[1]*c[1])/2));
  const mx=a[0]+c[0],mo=a[1]+c[1],l=Math.hypot(mx,mo)||1;return [p.x+mx/l*g/h,p.o+mo/l*g/h];});
 const oAt=(x:number)=>{let i=1;while(i<N&&pts[i]!.x<x)i++;const a=pts[i-1]!,c=pts[i]!,f=Math.max(0,Math.min(1,(x-a.x)/((c.x-a.x)||1)));return a.o+(c.o-a.o)*f;};
 return {A,verts,fn,plan,oAt};
}
/** Wave 13 (F1, both frontage baselines 30f13284: "ogee-capped turrets or pinnacle clusters at the bay heads", R-wv2-a2; HES "polygonal
 *  turrets"): an octagonal bartizan on a street bay's front corner, from the bay's cap to a moulded ring, under an ogee cap of lead with a
 *  ball finial, its tip `h` m over the cornice (ASSUMED sizes: 0.55 m to the corners, read off R-wv2-a2). */
// pass 2 (F1, the w13 p1 score: "small pointed onions on thin shafts"): 0.8 m to the corners (was 0.55), the ring at 3.4 m and the tip
// 7.8 m over the cornice (were 2.6 and 5.8), a fuller ogee bell, a ball and a finial (ASSUMED)
// wave 14 (F1, both frontage baselines 7f37b527: from wv-balmoral-east-end, x 300-940 y 225-440, about ten grey slate onions on thin shafts
// carried the skyline, three overlapping at x 365-450 y 225-270; R-wv2-a2: the bay heads carry stone cupolas): a fatter drum, 1.05 m to the
// corners (was 0.8) and 4.2 m tall to its ring (was 3.4), under a domed cap of the same sandstone (not lead) swelling past the drum, a
// necking and a ball finial with a short point, the tip 7.4 m over the cornice (was 7.8); one per bay (balmoralBody), so none overlap. ASSUMED
export const BAY_TURRET={r:1.05,ring:4.2,tip:7.4} as const;
/** Wave 26 (bayTurret): the necking's radius and the ball's rings ([radius, m over the ring]), its widest 0.36 m round. ASSUMED sizes. */
export const BAY_TURRET_BALL={neck:.12,ball:[[.3,2.0],[.36,2.2],[.24,2.44],[.06,2.56]] as readonly (readonly [number,number])[]} as const;
function bayTurret(b:BalmoralBatches,x:number,z:number,top:number){
 const T=BAY_TURRET,r=T.r,y=top+T.ring,stone=C(BALMORAL_COLOURS.stone),cornice=C(BALMORAL_COLOURS.cornice);
 prism(b.paint,x,z,r,top-.1,y,8,stone,Math.PI/8,false);
 revolve(b.paint,x,z,[[r,y],[r+.15,y],[r+.15,y+.25]],8,cornice,Math.PI/8);
 // the dome: a convex stone cap from the ring to a necking, the ball and point in the dressing stone over it
 // wave 26 (F1, the f3184577 frontage baseline s2: from wv-balmoral-east-end, x 782-787 y 360-365, the ball read half sunk, its lower
 // half a 0.2 m cone off a 0.4 m necking, seen from under it as part of the dome): a slim necking (BAY_TURRET_BALL) and a full ball over
 // it, the same rings and the same tip
 const BB=BAY_TURRET_BALL;
 revolve(b.paint,x,z,[[r+.15,y+.25],[r+.12,y+.75],[r*.8,y+1.3],[r*.42,y+1.7],[BB.neck,y+1.85]],8,stone,Math.PI/8);
 revolve(b.paint,x,z,[[BB.neck,y+1.85],...BB.ball.map(([rr,yy])=>[rr,y+yy] as [number,number]),[0,top+T.tip]],8,cornice,Math.PI/8);
}
/** A canted two-storey oriel at plan point m on a wall (outward normal n), standing d m proud of it: see balmoralBody. */
function oriel(b:BalmoralBatches,P:number,m:Pt,along:V3,n:V3,d:number,v:(y:number)=>number,uo=0){
 const L=BALMORAL_LEVELS,stone=C(BALMORAL_COLOURS.stone),cornice=C(BALMORAL_COLOURS.cornice);
 const pt=(x:number,o:number,y:number):V3=>[m[0]+along[0]*x+n[0]*o,y,m[1]+along[2]*x+n[2]*o],dot=(p:V3,q:V3)=>p[0]*q[0]+p[2]*q[2];
 // a canted two-storey oriel in the bay's middle (R-wv2-a2), from a corbelled base at the second floor to a balustraded cap at the fourth.
 // Wave 4: its three faces carry the facade texture (the second- and third-floor windows with their frames, glazing bars and heads, and
 // so the facade's night room glow and street-pool grade), each face's window centred on it; stepped corbels under it, a cornice and a
 // balustrade over it. Sizes ASSUMED from R-wv2-a2
 const oy0=P+12.6,oy1=P+19.6,ow=1.9,oc=.55,od=.8;
 const plan=(g:number):[number,number][]=>[[-ow-g,d],[-ow+oc-g*.4,d+od+g],[ow-oc+g*.4,d+od+g],[ow+g,d]];
 const ext=(q:[number,number][],ya:number,yb:number,colour:Rgb)=>{
  b.paint.poly(q.map(([x,o])=>pt(x,o,yb)),undefined,{facing:[0,1,0],color:colour});
  b.paint.poly([...q].reverse().map(([x,o])=>pt(x,o,ya)),undefined,{facing:[0,-1,0],color:colour});
  for(let k=0;k+1<q.length;k++){const [x0,o0]=q[k],[x1,o1]=q[k+1],p0=pt(x0,o0,ya),p1=pt(x1,o1,ya),nn=unit([p1[2]-p0[2],0,-(p1[0]-p0[0])]),face=dot(nn,n)<0?[-nn[0],0,-nn[2]] as V3:nn;
   b.paint.poly([pt(x0,o0,ya),pt(x1,o1,ya),pt(x1,o1,yb),pt(x0,o0,yb)],undefined,{normal:face,color:colour});}
 };
 const q=plan(0);
 for(let k=0;k<3;k++){const [x0,o0]=q[k],[x1,o1]=q[k+1],w0=Math.hypot(x1-x0,o1-o0),p0=pt(x0,o0,oy0),p1=pt(x1,o1,oy0);
  const nn=unit([p1[2]-p0[2],0,-(p1[0]-p0[0])]),face=dot(nn,n)<0?[-nn[0],0,-nn[2]] as V3:nn,du=w0/2/L.bay;
  b.facade.poly([pt(x0,o0,oy0),pt(x1,o1,oy0),pt(x1,o1,oy1),pt(x0,o0,oy1)],[[uo+.5-du,v(oy0)],[uo+.5+du,v(oy0)],[uo+.5+du,v(oy1)],[uo+.5-du,v(oy1)]],{normal:face});}
 // the corbelled base: three courses stepping back to the wall, and the cap: a cornice and a balustrade
 for(let k=0;k<3;k++)ext(plan(-.28*k),oy0-.32*(k+1),oy0-.32*k,k?stone:cornice);
 ext(plan(.14),oy1,oy1+.28,cornice);
 const capPlan=plan(.06);
 for(let k=0;k<3;k++){const [x0,o0]=capPlan[k],[x1,o1]=capPlan[k+1],len=Math.hypot(x1-x0,o1-o0),nb=Math.max(2,Math.round(len/.32));
  for(let j=0;j<=nb;j++){const f=j/nb,x=x0+(x1-x0)*f,o=o0+(o1-o0)*f;obox(b.paint,pt(x,o,oy1+.62),along,[0,1,0],n,[.06,.34,.06],stone);}}
 ext(plan(.1),oy1+.96,oy1+1.08,cornice);
}

/** Wave 10 (F1, the frontage baseline 9ae434f3: the north-face Dutch gables, wv-balmoral-east-end x 380-540 and 780-910 y 245-440, read
 *  as smooth flat cut-outs; R-wv2-a2: stepped and scrolled, with finials): a Dutch gable's half outline (x >= 0), from (tiers[0][0], y0)
 *  to the apex (0, apex). Each tier is a straight cheek [half width, top]; between tiers a 0.25 m ledge, then a quarter-round scroll up and
 *  in to the next, narrower cheek; over the top tier a segmental head to the apex. `ledges` are the indices of each tier's outer top corner
 *  (where the finials stand). ASSUMED proportions read off R-wv2-a2. */
export function dutchGable(y0:number,tiers:readonly [number,number][],apex:number){
 const half:[number,number][]=[[tiers[0]![0],y0]],ledges:number[]=[];
 for(let i=0;i<tiers.length;i++){const [x,y]=tiers[i]!,next=tiers[i+1];ledges.push(half.length);half.push([x,y]);
  const x1=x-(next?.25:.15);half.push([x1,y]);
  if(next){const r=x1-next[0];if(r<=0||next[1]<=y+r)throw Error('dutchGable: tiers must step in and up');
   for(let k=1;k<=4;k++){const a=k*Math.PI/8;half.push([next[0]+r*Math.cos(a),y+r*Math.sin(a)]);}}
  else for(let k=1;k<=5;k++){const a=k*Math.PI/10;half.push([x1*Math.cos(a),y+(apex-y)*Math.sin(a)]);}}
 half[half.length-1]=[0,apex];
 return {half,ledges};
}
/** A gable's finials (wave 10, F1, R-wv2-a2): an obelisk on each tier's outer top corner, both sides, and a ball and point on the apex; in
 *  the dressing stone, `back` m behind the face. ASSUMED sizes. */
/** Wave 25 (F1, both frontage baselines 023634bf: from the Mound, x 50-525 y 120-215, the gable heads plain flat cut-outs with no finials;
 *  R-wv2-b: obelisk finials on every step and a ball on the apex): the finials at a scale that reads at the frozen views' 7-8 px/m (wave
 *  10's 0.26 m obelisks drew 2 px): each step's obelisk on a `base` [half width, height] block, `obelisk` [foot and neck half widths,
 *  height over the step, wave 10's, so no sight line moves] tapering to a point; the apex's pedestal `pedestal` m round (to 0.35 m up) under a ball `ball` ([radius, m over
 *  the apex]), its top still at the apex + 0.9 m (wave 10's needle), so no sight line moves. ASSUMED sizes, read off R-wv2-b. */
export const GABLE_FINIALS_W25={base:[.3,.35] as const,obelisk:[.22,.16,1.0] as const,pedestal:.3,ball:[[0,.35],[.24,.43],[.28,.57],[.22,.7],[.07,.78],[0,.9]] as readonly (readonly [number,number])[]} as const;
function gableFinials(b:BalmoralBatches,half:readonly [number,number][],ledges:readonly number[],m:Pt,along:V3,n:V3,P:number,back:number,sides:readonly number[]=[-1,1]){
 const G=GABLE_FINIALS_W25,cornice=C(BALMORAL_COLOURS.cornice),at=(x:number):Pt=>[m[0]+along[0]*x-n[0]*back,m[1]+along[2]*x-n[2]*back];
 for(const i of ledges)for(const sd of sides){const [x,y]=half[i]!,q=at(sd*(x-.18));
  prism(b.paint,q[0],q[1],G.base[0],P+y,P+y+G.base[1],4,cornice,Math.PI/4,false);revolve(b.paint,q[0],q[1],[[G.obelisk[0],P+y+G.base[1]],[G.obelisk[1],P+y+G.obelisk[2]-.25],[0,P+y+G.obelisk[2]]],4,cornice,Math.PI/4);}
 const apex=half[half.length-1]![1],q=at(0);
 prism(b.paint,q[0],q[1],G.pedestal,P+apex-.05,P+apex+.35,6,cornice,0,false);revolve(b.paint,q[0],q[1],G.ball.map(([r,y])=>[r,P+apex+y] as [number,number]),6,cornice);
}
/** Wave 26 (F1, both frontage baselines f3184577: from wv-balmoral-east-end, x 380-620 y 220-360, the street gables and dormers evenly
 *  toned slabs; R-wv2-a2: heavy dormer pediments, moulded gable heads and deep cornice shadows): a string course across a street gable at a
 *  tier's top, and a shelf under a street dormer's pediment, `h` m tall, `proud` m proud of the face and `over` m past it each side, in
 *  the dressing stone, and its shadow on the face under it, `shadow` m deep, in the frieze's shade (the cornice's own shadow tone, not a
 *  black line). ASSUMED sizes, read off R-wv2-a2: about 2 px of course over 3 px of shadow at the east end's 9 px/m. */
export const GABLE_BAND_W26={h:.24,proud:.3,over:.12,shadow:.34} as const;
function gableBand(b:BalmoralBatches,face:(x:number,o:number,y:number)=>V3,along:V3,n:V3,hw:number,y:number,shadowHw=hw){
 const G=GABLE_BAND_W26;
 obox(b.paint,face(0,G.proud/2,y-G.h/2),along,[0,1,0],n,[hw+G.over,G.h/2,G.proud/2],C(BALMORAL_COLOURS.cornice));
 b.paint.poly([face(-shadowHw,.012,y-G.h-G.shadow),face(shadowHw,.012,y-G.h-G.shadow),face(shadowHw,.012,y-G.h),face(-shadowHw,.012,y-G.h)],undefined,{normal:n,color:C(BALMORAL_COLOURS.frieze)});
}
/** Wave 27 (F1, both frontage baselines 1abe832f: the east end's gable heads plain bells, x 380-620 y 220-360, and the Mound's middle bay
 *  head a smooth bell, x 290-430 y 125-160; R-wv2-a2 and R-wv2-b: scrolled, carved Dutch heads): a volute at the foot of each scroll of a
 *  stepped gable (dutchGable), both sides, and on the bay gables' plain shoulders: a boss `proud` m off the gable's face, its radius
 *  `share` of the scroll's (between `r[0]` and `r[1]` m), seated `seat` m over its ledge. Pass 2 (score p1: the
 *  six-sided bosses read as flat discs at 3x): `curl` a C in the dressing stone, `edges` degrees from outboard, the band's inner edge
 *  `band` of the radius in from it, sweeping in over the top and out and under into a dark sunk eye `eye` of the radius, its lowest
 *  turn's underside in shade; 10 triangles a volute. ASSUMED sizes, read off R-wv2-a2. */
/** Wave 27 (F1, both frontage baselines 1abe832f: the east end's dormer pediments light, x 380-620 y 220-360; R-wv2-a2: heavy pediments
 *  with finials): a street dormer's segmental pediment `head` [half width, rise] m (was 1.45, 0.95), and a four-sided spike finial on
 *  its crown, [foot half width, height] m. ASSUMED sizes, read off R-wv2-a2. */
export const DORMER_PEDIMENT_W27={head:[1.6,1.2] as const,finial:[.2,.8] as const} as const;
// wave 28 (F1, frontage baseline b415d3d0 s1: the volutes 3-4 px dark specks at native size, east end about (469,303), (520,289),
// (524,318), where a scroll needs 6-8 px with a lit upper curl): larger, `r` [.34,.5] m and `share` .8 (were .24-.4 and .6), about 6-9 px
// across at the east end's 9 px/m, and the upper turn (`lit`) in the pale surround stone, its normal tipped `tip` up toward the sky.
// pass 4 (the p3 score: the pale surround stone read as white flecks far off from the Mound, about (66,180), (200,161), (240,161), and at
// night): the upper turn in the dressing stone, lit by its tipped normal alone.
// pass 4b: the curls in their own dressing colour (`colour`, BALMORAL_COLOURS.cornice's sRGB less 3 in blue, the same stone to the eye),
// so the day paint program (balmoralStone28) can take them, on the Mound's faces, to the gables' tone: in the dressing's own colour they
// stood pale on the darkened gables, as white flecks from the Mound.
export const GABLE_SCROLL_W27={proud:.16,share:.8,r:[.34,.5] as const,seat:.03,curl:{edges:[165,75,-15,-105] as const,band:[.45,.55,.62,.7] as const,eye:.3},lit:{tip:.8},colour:0xc0ad8c} as const;
/** Wave 30 (F1, both frontage baselines 4a847bfc: the volutes read as blocks or knots, east end x 470-525 y 285-330, Mound x 60-520
 *  y 130-200): each of the curl's three band quarters split in `split` (its outline round at 6-9 px, not a square), and the sunk eye a
 *  `eyeSides`-gon `eye` of the radius (was a 0.3 diamond, a 1 px dash), so the curl reads as a lit ring round a dark eye. ASSUMED. */
export const VOLUTE_W30={split:2,eye:.4,eyeSides:6} as const;
/** Wave 32 (F1, both frontage baselines 8c4c42f5: the volutes still read as round discs with an eye, east end x 440-560 y 270-350;
 *  R-wv2-a2: scrolls): the curl's band winds inward, its outer edge `spiral` of the radius in by the end of its 270-degree sweep, so
 *  the outline is a snail with the open quarter notched in under it, not a disc; the eye `eye` of wave 30's, so the last turn shows
 *  round it. No new triangles. ASSUMED. */
export const VOLUTE_W32={spiral:.45,eye:.75} as const;
/** Wave 33 (F1, both frontage baselines fe31e32c: the volutes read as discs, east end x 440-560 y 270-350): on the street fronts the
 *  curl's band `band` of its width, over an octagon `back` of the radius in a sooted `ground` behind it (pass 2's near-black read as
 *  black coils), so a pale spiral stands on shade. ASSUMED. */
export const VOLUTE_W33={back:1.06,band:.65,proud:.3,ground:0x786a57} as const;
/** The volutes of a stepped outline (dutchGable's half and ledges, relative heights): [centre across, centre height, radius] each, at
 *  the foot of each scroll, none where a sight-line cap has cut the tier above. */
function scrollsOf(half:readonly [number,number][],ledges:readonly number[]):[number,number,number][]{
 const G=GABLE_SCROLL_W27,out:[number,number,number][]=[];
 for(let i=0;i+1<ledges.length;i++){const [x,y]=half[ledges[i]!]!,[nx,ny]=half[ledges[i+1]!]!,r=x-.25-nx;
  if(!(r>.2)||ny<y+r)continue;
  const rs=Math.min(G.r[1],Math.max(G.r[0],r*G.share));out.push([x-.25-rs,y+rs+G.seat,rs]);}
 return out;
}
/** The volutes on a plain shouldered outline (the bay gables' `old` half, relative heights): on each shoulder's step, `step` [outer
 *  index, inner index, index of the tier above] into the half, where the tier above still stands clear of it. */
function scrollsOnSteps(half:readonly [number,number][],steps:readonly (readonly [number,number,number])[]):[number,number,number][]{
 const G=GABLE_SCROLL_W27,out:[number,number,number][]=[];
 for(const [o,i,up] of steps){const [x0]=half[o]!,[x,y]=half[i]!,rs=G.r[1]*.9;if(!(half[up]![1]>y+2*rs+.1)||!(x0-x>.3))continue;out.push([x-rs,y+rs+G.seat,rs]);}
 return out;
}
function gableScrolls(b:BalmoralBatches,scrolls:readonly [number,number,number][],face:(x:number,o:number,y:number)=>V3,n:V3,P:number,sides:readonly number[]=[-1,1]){
 const G=GABLE_SCROLL_W27,dress=C(G.colour),shade=C(BALMORAL_COLOURS.headShade),d=Math.PI/180;
 for(const [cx,y,rs] of scrolls){const cy=P+y;
  for(const sd of sides){const at=(a:number,rr:number,o:number)=>face(sd*(cx+rr*Math.cos(a*d)),o,cy+rr*Math.sin(a*d));
   // pass 2: three quads of band, the eye, and the underside of its lowest turn (normal 60 degrees down); open inboard and under
   const A=G.curl.edges,street=n[2]<-.8||n[0]>.8,w=street?G.curl.band.map(v=>v*VOLUTE_W33.band):G.curl.band,V=VOLUTE_W30;
   // wave 30 (VOLUTE_W30): each quarter of the band split in `split`, so the curl's outline reads round, not square
   // wave 32 (VOLUTE_W32): the band winds in, its outer edge `spiral` of the radius smaller at its end than at its start
   const R=(k:number,t:number)=>rs*(1-VOLUTE_W32.spiral*(k+t)/3);
   for(let k=0;k<3;k++)for(let j=0;j<V.split;j++){const t0=j/V.split,t1=(j+1)/V.split,a0=A[k]!+(A[k+1]!-A[k]!)*t0,a1=A[k]!+(A[k+1]!-A[k]!)*t1,w0=w[k]!+(w[k+1]!-w[k]!)*t0,w1=w[k]!+(w[k+1]!-w[k]!)*t1,r0=R(k,t0),r1=R(k,t1);
    b.paint.poly([at(a0,r0*(1-w0),G.proud),at(a1,r1*(1-w1),G.proud),at(a1,r1,G.proud),at(a0,r0,G.proud)],undefined,k===0?{normal:unit([n[0],n[1]+G.lit.tip,n[2]]),color:dress}:{normal:n,color:dress});}
   const e=rs*V.eye*VOLUTE_W32.eye;b.paint.poly(Array.from({length:V.eyeSides},(_,i)=>at(90+i*360/V.eyeSides,e,G.proud*.4)),undefined,{normal:n,color:shade});
   if(street)b.paint.poly(Array.from({length:8},(_,i)=>at(22.5+i*45,rs*VOLUTE_W33.back,G.proud*VOLUTE_W33.proud)),undefined,{normal:n,color:C(VOLUTE_W33.ground)});
   {const ru=R(2,.5);b.paint.poly([at(A[2]!,ru,0),at(A[3]!,ru,0),at(A[3]!,ru,G.proud),at(A[2]!,ru,G.proud)],undefined,{facing:[0,-1,0],color:shade});}}}// the underside on one radius, its last turn's middle, so it stays turned 60 degrees down
}
/** Wave 17 (F1, both frontage baselines 1e96ba5b: from wv-balmoral-east-end, x 300-940 y 210-440, the gables read as stepped stone slabs,
 *  3.2 m (body) and 2.6 m (bay) of solid stone behind every step; R-wv2-a2: thin shaped gable walls fronting steep slate roofs): a street
 *  gable is a stone wall `wall` m thick on its face, and behind it a wing: stone cheeks up to the eaves and a steep hipped slate roof
 *  whose ridge stays `clear` m under the gable's outline, so from in front the gable shows whole as before. The roof's slopes face
 *  normal.y `ny` (under the night rule's 0.6 dark-roof test, as the mansard's), the hip as steep, the ridge running `ridge` m back
 *  from the gable wall. ASSUMED sizes, read off R-wv2-a2. */
export const GABLE_WING={wall:.6,ny:.58,clear:.15,ridge:1.0} as const;
/** The wing behind a gable whose right and left half outlines ([x, absolute y], from (x0, foot) to (0, apex)) stand on
 *  the plane through `origin` facing n, and returns the ridge's height and the slopes' pitch (rise over run); returns null (drawing nothing) where the outline is too low for a roof over the eaves. */
function gableWing(b:BalmoralBatches,right:readonly [number,number][],left:readonly [number,number][],origin:V3,along:V3,n:V3,hung=true,flat=false){
 const G=GABLE_WING,x0=right[0]![0],foot=right[0]![1],k=Math.sqrt(1-G.ny*G.ny)/G.ny;
 // the ridge: the highest line of slope k from the axis that stays `clear` under every outline point inboard of the cheeks
 const yr=Math.min(...[...right,...left].filter(([x])=>x<x0-1e-6).map(([x,y])=>y-G.clear+k*x)),ye=yr-k*x0;
 if(!(ye>foot+1))return null;
 const a=G.wall/2,De=G.ridge+x0,up:V3=[0,1,0],q=(x:number,dep:number,y:number):V3=>[origin[0]+along[0]*x-n[0]*dep,y,origin[2]+along[2]*x-n[2]*dep];
 const stone=C(BALMORAL_COLOURS.stone),slate=C(BALMORAL_COLOURS.slate);
 slab(b.paint,[...right,...left.slice(0,-1).reverse().map(([x,y])=>[-x,y] as [number,number])],origin,along,n,G.wall,stone,flat?n:undefined);
 // wave 18 (F1, both frontage baselines 7a84404b: from wv-balmoral-east-end, x 300-940 y 210-440, the wings' stone cheeks read as stepped
 // gable slabs; R-wv2-a2: slate mansards between the gables): the wing's cheeks and back are hung in slate, the mansard's lower slope
 // behind the gable wall, shaded as that steep slope (MANSARD_CHEEK; the faces stay upright, so no eave overhangs them)
 // pass 2 (the p1 capture: a body gable drawn down beside a bay gable (nearBay) bared a 5x6 px slate fleck in the valley, east end x 842-846
 // y 400-405): those keep main's stone cheeks
 if(hung)mansardCheeks(b,q,x0,a,De,foot,ye,n,along);
 else obox(b.paint,q(0,(a+De)/2,(foot+ye)/2),along,up,n,[x0,(ye-foot)/2,(De-a)/2],stone);
 for(const sd of [-1,1])b.paint.poly([q(sd*x0,a,ye),q(sd*x0,De,ye),q(0,De-x0,yr),q(0,a,yr)],undefined,{normal:unit([along[0]*sd*k,1,along[2]*sd*k]),color:slate});
 b.paint.poly([q(x0,De,ye),q(-x0,De,ye),q(0,De-x0,yr)],undefined,{normal:unit([-n[0]*k,1,-n[2]*k]),color:slate});
 return {yr,k};
}
/** Wave 18 (F1): a slate-hung mansard face's stored normal, the outward plan normal tipped up to this normal.y, so an upright cheek
 *  shades as R-wv2-a2's steep lower slope (ASSUMED; under the night rule's 0.6 dark-roof test, as the mansard's 0.45). */
export const MANSARD_CHEEK={ny:.45} as const;
const tipUp=(h:V3):V3=>{const c=Math.sqrt(1-MANSARD_CHEEK.ny**2);return [h[0]*c,MANSARD_CHEEK.ny,h[2]*c];};
/** The slate-hung cheeks and back of a box behind a stone face: q(x across, depth back, y) is the face's frame, the box +/-x0 across,
 *  depth a..De, y0..y1 (wave 18, F1; its front stays inside the stone in front of it). */
function mansardCheeks(b:BalmoralBatches,q:(x:number,dep:number,y:number)=>V3,x0:number,a:number,De:number,y0:number,y1:number,n:V3,along:V3){
 const slate=C(BALMORAL_COLOURS.slate);
 for(const sd of [-1,1])b.paint.poly([q(sd*x0,a,y0),q(sd*x0,De,y0),q(sd*x0,De,y1),q(sd*x0,a,y1)],undefined,{normal:tipUp([along[0]*sd,0,along[2]*sd]),color:slate});
 b.paint.poly([q(-x0,De,y0),q(x0,De,y0),q(x0,De,y1),q(-x0,De,y1)],undefined,{normal:tipUp([-n[0],0,-n[2]]),color:slate});
}
/** Wave 17 (F1, the frontage baseline 1e96ba5b s2: R-wv2-a2 shows oculus dormers): a street gable's upper attic light is an oculus, a round
 *  pane in a moulded ring of the dressing stone, o m proud of plan point m (ASSUMED: 12 sides, the ring 0.16 m wide). */
function oculus(b:BalmoralBatches,m:V3,along:V3,n:V3,o:number,y:number,r:number){
 const q=(x:number,yy:number,oo:number):V3=>[m[0]+along[0]*x+n[0]*oo,yy,m[2]+along[2]*x+n[2]*oo],N=12,ring=(rr:number,oo:number)=>Array.from({length:N},(_,i)=>{const t=i*2*Math.PI/N;return q(rr*Math.cos(t),y+rr*Math.sin(t),oo);});
 const outer=ring(r+.16,o+.04),inner=ring(r,o+.04),dress=C(BALMORAL_COLOURS.cornice);
 b.paint.poly(ring(r,o),undefined,{normal:n,color:C(BALMORAL_COLOURS.pane)});
 for(let i=0;i<N;i++){const j=(i+1)%N;b.paint.poly([inner[i]!,outer[i]!,outer[j]!,inner[j]!],undefined,{normal:n,color:dress});}
 // the ring's lower half in a sill's shade under it, so it reads cut proud at the east end's ~8 px/m
 obox(b.paint,q(0,y-r-.2,o+.02),along,[0,1,0],n,[r*.8,.05,.02],C(BALMORAL_COLOURS.headShade));
}
/** Wave 18 (F1): the North Bridge corner turret (octagonal, 1.9 m to its corners, P+19 to the cornice + 2): its windows' [sill, head] over P,
 *  half width and arched head; and its ogee cap, [radius, height over the cornice]: a bell swelling to 2.15 m, a long concave waist, a
 *  necking, a ball and a point. ASSUMED sizes read off R-wv2-a2 (the windows the wall's fourth-floor storey and an attic light). */
export const NE_TURRET={windows:[[20.3,22.3,.36,true],[26.3,27.25,.28,false]] as const,
 cap:[[2.0,2],[2.0,2.3],[2.12,2.75],[2.1,3.4],[1.8,4.2],[1.25,5.0],[.75,5.7],[.45,6.4],[.32,6.9],[.42,7.0],[.42,7.2],[.18,7.35],[.24,7.55],[.18,7.75],[.05,7.9],[0,8.3]] as const} as const;
function neTurretWindows(b:BalmoralBatches,c:Pt,P:number,ring:readonly Pt[]){
 const mid:Pt=[ring.reduce((s,p)=>s+p[0],0)/ring.length,ring.reduce((s,p)=>s+p[1],0)/ring.length],out=unit([c[0]-mid[0],0,c[1]-mid[1]]);
 const ap=1.9*Math.cos(Math.PI/8),dress=C(BALMORAL_COLOURS.cornice),pane=C(BALMORAL_COLOURS.pane),shade=C(BALMORAL_COLOURS.headShade);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,nn:V3=[Math.cos(a),0,Math.sin(a)];if(nn[0]*out[0]+nn[2]*out[2]<-.3)continue;
  const t:V3=[-nn[2],0,nn[0]],q=(x:number,y:number,o:number):V3=>[c[0]+nn[0]*(ap+o)+t[0]*x,y,c[1]+nn[2]*(ap+o)+t[2]*x];
  for(const [y0,y1,hw,arch] of NE_TURRET.windows){
   const outline=(w:number,top:number,o:number):V3[]=>arch?[q(-w,P+y0-(w-hw),o),q(w,P+y0-(w-hw),o),q(w,P+top-w,o),...Array.from({length:5},(_,k)=>{const th=Math.PI*(k+1)/6;return q(w*Math.cos(th),P+top-w+w*Math.sin(th),o);}),q(-w,P+top-w,o)]
    :[q(-w,P+y0-(w-hw),o),q(w,P+y0-(w-hw),o),q(w,P+top+(w-hw),o),q(-w,P+top+(w-hw),o)];
   b.paint.poly(outline(hw+.13,y1+.13,.02),undefined,{normal:nn,color:dress});
   b.paint.poly(outline(hw,y1,.04),undefined,{normal:nn,color:pane});
   b.paint.poly([q(-hw-.2,P+y0-.13,.02),q(hw+.2,P+y0-.13,.02),q(hw+.2,P+y0-.13,.14),q(-hw-.2,P+y0-.13,.14)],undefined,{facing:[0,1,0],color:dress});
   b.paint.poly([q(-hw-.2,P+y0-.13,.14),q(hw+.2,P+y0-.13,.14),q(hw+.2,P+y0-.25,.14),q(-hw-.2,P+y0-.25,.14)],undefined,{normal:nn,color:dress});
   b.paint.poly([q(-hw-.1,P+y0-.25,.03),q(hw+.1,P+y0-.25,.03),q(hw+.1,P+y0-.45,.03),q(-hw-.1,P+y0-.45,.03)],undefined,{normal:nn,color:shade});}}
}
/** Wave 18 (F1, both frontage baselines 7a84404b: from wv-balmoral-east-end, x 380-560 y 210-330, the stacks on the North Bridge gables,
 *  1.8-2 m deep and seen from the side, read as stepped stone slabs (MEASURED by raycasting the frozen view: the stone there is the stacks'
 *  side faces); R-wv2-a2: slender multi-flue stacks): the bay gables' paired stacks' half depth across their run of flues, 0.5 m (was 0.9;
 *  ASSUMED). Pass 3 (the p2 capture: thinned, an attic stack bared the mansard in the valley at east end x 842-846 y 400-405): the stacks
 *  on the attic and in the valleys keep 0.9 m, as their fronts close the slate behind them. */
export const STACK_DEEP=.5;
/** Wave 18 pass 4 (the p3 capture, night: the thinned pair on the North Bridge bay at x 77.3 no longer touched the lit stack group beside
 *  it (markStacks, waverley-frontage.ts), so it read navy, MEASURED (32,31,40) against (74,58,49) at wv-balmoral-east-end x 392-412
 *  y 235-290): the bay gables' paired stacks stand this far behind the gable's face (m; was 1.25), set back over the wing's slate, so the
 *  group still touches (ASSUMED; R-wv2-a2's set-back stacks). */
export const PAIR_BACK=1.55;
/** Whether plan point p lies inside ring r (even-odd). */
const inside=(r:readonly Pt[],p:Pt)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i]!,b=r[j]!;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
/** The hotel body on its OSM outline: walls in the facade texture to the main cornice, cornice, mansard attic, Dutch gables, dormers, stacks, corner domes. */
export function balmoralBody(b:BalmoralBatches,input:BalmoralInput,tower:{centre:Pt}){
 const L=BALMORAL_LEVELS,P=input.P,ring=ccw(input.bodyRing),stone=C(BALMORAL_COLOURS.stone),cornice=C(BALMORAL_COLOURS.cornice),slate=C(BALMORAL_COLOURS.slate),pane=C(BALMORAL_COLOURS.pane),lead=C(BALMORAL_COLOURS.lead),headShade=C(BALMORAL_COLOURS.headShade),frieze=C(BALMORAL_COLOURS.frieze);
 const top=P+L.cornice,v=(y:number)=>(y-P+L.below)/(L.below+L.cornice);
 // wave 7 (F2, the frontage baseline: from the Mound the shaft cleared the roofline by about 0.4 of the clock stage, R-wv2-b about 0.6):
 // the roof features standing between R-wv2-b's eye and the tower (in plan, within the tower's half-diagonal plus a metre of the line to
 // its axis, and nearer the eye) stay under the sight line from that eye to the shaft 0.6 of the clock stage under its corbel table. The
 // eye is the frozen wv-waverley-bridge-mound camera's, MEASURED by fitting R-wv2-b (tools/tests/frozen-waverley-cameras.json); the rule
 // is ASSUMED: in the photo the stacks stand clear of the tower's foot, not in front of it. A stack under it is left off; a gable is
 // drawn down to it, keeping its outline
 // wave 20 pass 2: whether plan point (x, z) stands between eye and the tower's axis, within MOUND_TOWER_RADIUS of the line
 const towerColumn=(eye:readonly number[],x:number,z:number)=>{const dx=x-eye[0]!,dz=z-eye[2]!,tx=tower.centre[0]-eye[0]!,tz=tower.centre[1]-eye[2]!,dt=Math.hypot(tx,tz);
  return Math.hypot(dx,dz)<dt&&Math.abs(dx*tz-dz*tx)/dt<=MOUND_TOWER_RADIUS;};
 // wave 22: whether plan point (x, z) lies within 15 m of the Mound eye's line through the tower's axis, before or behind it
 const moundLine=(x:number,z:number)=>{const [ex,,ez]=MOUND_EYE,tx=tower.centre[0]-ex,tz=tower.centre[1]-ez;return Math.abs((x-ex)*tz-(z-ez)*tx)/Math.hypot(tx,tz)<15;};
 const roofCap=(x:number,z:number)=>{const T=L.tower,[ex,ey,ez]=MOUND_EYE,dx=x-ex,dz=z-ez,d=Math.hypot(dx,dz),tx=tower.centre[0]-ex,tz=tower.centre[1]-ez,dt=Math.hypot(tx,tz);
  if(d>=dt||Math.abs(dx*tz-dz*tx)/dt>MOUND_TOWER_RADIUS)return Infinity;
  return ey+(P+T.corbel-MOUND_SHAFT_CLEAR*(T.stage-T.corbel)-ey)*d/dt;};
 // a gable outline (x, y over P) drawn down so its apex meets cap: heights over the cornice scaled
 const fit=(g:[number,number][],cap:number)=>{const apex=Math.max(...g.map(([,y])=>y)),k=Math.min(1,(cap-P-L.cornice)/(apex-L.cornice));return g.map(([x,y])=>[x,y>L.cornice?L.cornice+(y-L.cornice)*k:y] as [number,number]);};
 // wave 10 pass 2 (the LAND score: a hard vertical tint seam at x 773 of wv-balmoral-east-end, a bay redder than the wall beside it): the
 // facade shader's tone and soot fields run on the facade u, so a bay's or oriel's faces take whole-bay offsets (window positions keep their
 // fract) that bring their u to the wall's u at that point: uWall gives the wall's u (run round the outline over the bay) at plan point m
 const runs:number[]=[];{let r=0;for(let i=0;i<ring.length;i++){runs.push(r);r+=Math.hypot(ring[(i+1)%ring.length][0]-ring[i][0],ring[(i+1)%ring.length][1]-ring[i][1]);}}
 const uWall=(m:Pt)=>{let best=Infinity,u=0;for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<1e-6)continue;
  const t=Math.max(0,Math.min(len,((m[0]-a[0])*(c[0]-a[0])+(m[1]-a[1])*(c[1]-a[1]))/len)),d=Math.hypot(a[0]+(c[0]-a[0])*t/len-m[0],a[1]+(c[1]-a[1])*t/len-m[1]);
  if(d<best){best=d;u=(runs[i]!+t)/L.bay;}}return u;};
 const shift=(m:Pt,u:number)=>Math.round(uWall(m)-u);
 let run=0;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],c=ring[(i+1)%ring.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<1e-6)continue;
  const n:V3=[(c[1]-a[1])/len,0,-(c[0]-a[0])/len],u0=run/L.bay,u1=(run+len)/L.bay;run+=len;
  b.facade.poly([[a[0],input.foot,a[1]],[c[0],input.foot,c[1]],[c[0],top,c[1]],[a[0],top,a[1]]],[[u0,v(input.foot)],[u1,v(input.foot)],[u1,v(top)],[u0,v(top)]],{normal:n});
 }
 cap(b.paint,ring,()=>top);
 // the roofline on the outline with the OSM's sub-metre notches smoothed out (never the walls)
 const roof=ccw(simplifyRing(ring,1.2)),inner=insetRing(roof,L.mansardInset),y1=top+.6,y2=P+L.mansard;let gk=0;const gableDraws:[(nearBay:boolean)=>void,Pt][]=[],dormerDraws:[(toward:number)=>void,Pt,V3,boolean][]=[];const features:{kind:'gable'|'dormer'|'stack';x:number;z:number;n:[number,number];sx?:number;sz?:number;pair?:boolean}[]=[];
 // wave 15 (EAST_END_EYE): a street bay gable near the west dome stays under the east end's sight line to the dome bell's foot
 const domeAxis=(()=>{const k=roof.reduce((k,c,i)=>Math.hypot(c[0]-22.3,c[1]+122.4)<Math.hypot(roof[k]![0]-22.3,roof[k]![1]+122.4)?i:k,0);return insetRing(roof,3.4)[k]!;})();
 const domeCap=(x:number,z:number)=>{const [ex,ey,ez]=EAST_END_EYE,dg=Math.hypot(x-ex,z-ez),dd=Math.hypot(domeAxis[0]-ex,domeAxis[1]-ez);
  if(Math.hypot(x-domeAxis[0],z-domeAxis[1])>DOME_CLEAR_RADIUS||dg>=dd)return Infinity;
  return ey+(P+L.westDome+.35-ey)*dg/dd-DOME_CLEAR_MARGIN+.4;};// +0.4: the callers draw the apex 0.4 m under the cap
 // wave 19 (BALMORAL_W19.upper): the street fronts' upper slate stage's span on edge i (t0..t1 of the inner edge, clear of the west dome)
 // and its ridge, or null where none is drawn (wave 21: shared by the steep mansard, BALMORAL_W21)
 const U=BALMORAL_W19.upper,mid=insetRing(roof,L.mansardInset+U.run),back=insetRing(roof,L.mansardInset+2*U.run);
 const streetEdge=(i:number)=>{const a=roof[i]!,c=roof[(i+1)%roof.length]!,len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<.5)return false;const nx=(c[1]-a[1])/len,nz=-(c[0]-a[0])/len;return nz<-.8||nx>.8;};
 const lerp=(p:Pt,q:Pt,t:number):Pt=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
 const upperSpan=(i:number)=>{if(!streetEdge(i))return null;const j=(i+1)%roof.length;
  // the part of the edge clear of the west dome (its drum 3.6 m round the axis), as a span t0..t1 of the inner edge
  const ia=inner[i]!,ic=inner[j]!,L2=Math.hypot(ic[0]-ia[0],ic[1]-ia[1]);if(L2<.2)return null;
  let t0=0,t1=1;{const ux=(ic[0]-ia[0])/L2,uz=(ic[1]-ia[1])/L2,s=(domeAxis[0]-ia[0])*ux+(domeAxis[1]-ia[1])*uz,off=Math.abs((domeAxis[0]-ia[0])*uz-(domeAxis[1]-ia[1])*ux);
   if(off<U.dome){const h=Math.sqrt(U.dome*U.dome-off*off),a0=(s-h)/L2,a1=(s+h)/L2;if(a0<=0&&a1>=1)return null;if(a0<=0)t0=Math.max(t0,a1);else if(a1>=1)t1=Math.min(t1,a0);}}
  const yr=Math.min(P+BALMORAL_W20.ridge,...[0,.25,.5,.75,1].map(t=>{const q=lerp(mid[i]!,mid[j]!,t);return Math.min(roofCap(q[0],q[1]),domeCap(q[0],q[1]))-.2;}));if(yr<y2+.8)return null;
  return {t0,t1,yr};};
 // wave 21 (BALMORAL_W21.mansard): the street edges carrying the steep mansard, its top ring and the deck's inner ring (where the upper
 // stage's front slope reaches the mansard's top)
 // wave 21 (BALMORAL_W21.mansard): per street edge the steep mansard's span (the upper stage's, t0..t1), its top (under the sight-line
 // caps over its top ring, 0.3 m under the upper stage's ridge) and its deck's inner ring (where the upper stage's front slope reaches
 // that top), or null where it would not stand 0.5 m over the old mansard's top
 const W21=BALMORAL_W21.mansard,steepR=insetRing(roof,W21.inset);
 const steep=roof.map((_,i)=>{const s=upperSpan(i),j=(i+1)%roof.length;if(!s)return null;
  const cap=(t0:number,t1:number)=>Math.min(...[0,.25,.5,.75,1].map(t=>{const q=lerp(steepR[i]!,steepR[j]!,t0+(t1-t0)*t);return Math.min(roofCap(q[0],q[1]),domeCap(q[0],q[1]))-.2;}));
  // a span cut short by the west dome draws back from it, 2% of the edge at a time, until its caps clear the full top
  let {t0,t1}=s;while(t0>0&&t0<.5&&cap(t0,t1)<P+W21.top)t0+=.02;while(t1<1&&t1>.5&&cap(t0,t1)<P+W21.top)t1-=.02;
  const top=Math.min(P+W21.top,s.yr-.3,cap(t0,t1));
  if(top<y2+.5)return null;
  return {t0,t1,top,deck:insetRing(roof,L.mansardInset+U.run*(top-y2)/(s.yr-y2))};});
 // wave 13: a single stack on the attic at s0 (y ignored) to its cope ch: a shaft of half width hw from under the mansard top, a necking and a
 // corbelled cope, a row of cans (as wave 6-12's single stacks; ASSUMED sizes)
 // wave 16 (the w16 material p1 LAND score): each stack's paint vertex range, so the night's tower-foot flood can take the stacks round the
 // tower without the gables beside them (waverley-frontage.ts marks them in paintStone.y)
 const stacks:[number,number][]=[],pavilion=atticDomeAxis(roof),slateFoot=atticMansardFoot(roof,(y2-y1)/L.mansardInset);// wave 35: the south-west dome's axis (waverley-frontage-w35.ts)
 const chimney=(s0:V3,along:V3,n:V3,ch:number,hw:number,cans:readonly number[],from=y2-1,deep=STACK_DEEP)=>{
  const s0n=b.paint.count;
  obox(b.paint,[s0[0],(from+ch)/2,s0[2]],along,[0,1,0],n,[hw,(ch-from)/2,deep],stone);
  obox(b.paint,[s0[0],ch-.45,s0[2]],along,[0,1,0],n,[hw+.08,.08,deep+.08],cornice);
  obox(b.paint,[s0[0],ch+.12,s0[2]],along,[0,1,0],n,[hw+.16,.15,deep+.15],cornice);
  for(const d of cans)prism(b.paint,s0[0]+along[0]*d,s0[2]+along[2]*d,.17,ch+.27,ch+1.05,6,C(0x7a6a5c),0,true);
  stacks.push([s0n,b.paint.count]);};
 for(let i=0;i<roof.length;i++){
  const a=roof[i],c=roof[(i+1)%roof.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<.5)continue;
  const n:V3=[(c[1]-a[1])/len,0,-(c[0]-a[0])/len],along:V3=[(c[0]-a[0])/len,0,(c[1]-a[1])/len];
  // wave 13 pass 2 (F1, F6, the w13 p1 score: east-end x 773-940 y 425-450 still lighter than the wall below, (100,93,85) against
  // (75,64,53); R-wv2-a2: a deep cornice in its own shadow): the cornice's body in the frieze's shade, its crowning moulding (the top
  // 0.15 m, 1.3 m proud) the pale dressing, so the cornice reads as a lit lip over a shadowed mass (ASSUMED)
  wallBox(b.paint,[a[0]+n[0]*.45,a[1]+n[2]*.45],[c[0]+n[0]*.45,c[1]+n[2]*.45],top-.5,y1-.15,.8,frieze,.8);// main cornice, 1.25 m proud
  wallBox(b.paint,[a[0]+n[0]*.5,a[1]+n[2]*.5],[c[0]+n[0]*.5,c[1]+n[2]*.5],y1-.15,y1,.8,cornice,.8);
  // wave 13 (F6, the frontage baseline 30f13284 s2: from the street below, east-end x 773-940 y 425-450, the cornice's lit underside read as
  // a flat lighter band, (108,102,94) over the wall's (85,74,61)): its soffit in the frieze's shade, 2 cm under it (ASSUMED tone)
  b.paint.poly([[a[0]+n[0]*.3,top-.52,a[1]+n[2]*.3],[c[0]+n[0]*.3,top-.52,c[1]+n[2]*.3],[c[0]+n[0]*1.23,top-.52,c[1]+n[2]*1.23],[a[0]+n[0]*1.23,top-.52,a[1]+n[2]*1.23]],undefined,{facing:[0,-1,0],color:frieze});
  // wave 12 (F6, both baseline scorers: a rectangular darker band under the cornice, wv-balmoral-east-end x 773-940 y 425-450, MEASURED
  // (89,75,59) against the walling's (111,94,72) beside it): the untextured frieze was the walling's colour without the facade's light
  // texture, so it read as a dark strip; it is the dressing stone, one entablature with the cornice (ASSUMED, R-wv2-a2)
  // wave 13 (F6, the frontage baseline 30f13284 s2: that frieze, east-end x 773-940 y 425-450, read as a flat lighter strip, MEASURED
  // (108,102,94) against the wall's (85,74,61) under it; R-wv2-a2: a bracketed cornice): the frieze in the shade of the cornice over it
  // (BALMORAL_COLOURS.frieze), carrying a console in the dressing stone every 1.05 m (a quarter bay), each 0.28 m wide and 0.45 m proud, so
  // the band reads as brackets against shadow (ASSUMED sizes and tone)
  wallBox(b.paint,[a[0]+n[0]*.1,a[1]+n[2]*.1],[c[0]+n[0]*.1,c[1]+n[2]*.1],top-1.6,top-.5,.2,frieze,.2);// the frieze under it
  for(let s=.5;s<=len-.4;s+=L.bay/4)obox(b.paint,[a[0]+along[0]*s+n[0]*.32,top-1.05,a[1]+along[2]*s+n[2]*.32],along,[0,1,0],n,[.14,.55,.23],cornice);
  const ia=inner[i],ic=inner[(i+1)%roof.length];
  const st=steep[i],old=(t0:number,t1:number)=>{const a0=lerp(a,c,t0),c0=lerp(a,c,t1),i0=lerp(ia,ic,t0),i1=lerp(ia,ic,t1),w35=slateFoot(i);
   if(w35){const p=w35.foot[i]!,q=w35.foot[(i+1)%roof.length]!,y=y1+w35.h;b.paint.poly([[p[0],y,p[1]],[q[0],y,q[1]],[i1[0],y2,i1[1]],[i0[0],y2,i0[1]]],undefined,{facing:unit([n[0],.5,n[2]]),color:slate});return;}// wave 35: the Mound's slate from behind its attic wall
   b.paint.poly([[a0[0],y1,a0[1]],[c0[0],y1,c0[1]],[i1[0],y2,i1[1]],[i0[0],y2,i0[1]]],undefined,{facing:unit([n[0],.5,n[2]]),color:slate});};// mansard
  if(st){// wave 21 (BALMORAL_W21.mansard): the steep slope from the wall line over the upper stage's span, the deck to it, upright ends
   const j=(i+1)%roof.length,yM=st.top,k=(yM-y1)/W21.inset,at=(t:number)=>({w:lerp(a,c,t),s:lerp(steepR[i]!,steepR[j]!,t),d:lerp(st.deck[i]!,st.deck[j]!,t),n:lerp(ia,ic,t)});
   const A=at(st.t0),Z=at(st.t1);
   b.paint.poly([[A.w[0],y1,A.w[1]],[Z.w[0],y1,Z.w[1]],[Z.s[0],yM,Z.s[1]],[A.s[0],yM,A.s[1]]],undefined,{facing:unit([n[0]*k,1,n[2]*k]),color:slate});
   b.paint.poly([[A.s[0],yM,A.s[1]],[Z.s[0],yM,Z.s[1]],[Z.d[0],yM,Z.d[1]],[A.d[0],yM,A.d[1]]],undefined,{facing:[0,1,0],color:slate});
   // an end where the span stops short, or the next edge's mansard is not the same steep one
   const same=(e:typeof steep[number])=>!!e&&Math.abs(e.top-yM)<1e-6;
   if(st.t0>0||!same(steep[(i+roof.length-1)%roof.length]))b.paint.poly([[A.w[0],y1,A.w[1]],[A.s[0],yM,A.s[1]],[A.d[0],yM,A.d[1]],[A.n[0],y2,A.n[1]]],undefined,{normal:tipUp([-along[0],0,-along[2]]),color:slate});
   if(st.t1<1||!same(steep[j]))b.paint.poly([[Z.w[0],y1,Z.w[1]],[Z.s[0],yM,Z.s[1]],[Z.d[0],yM,Z.d[1]],[Z.n[0],y2,Z.n[1]]],undefined,{normal:tipUp(along),color:slate});
   if(st.t0>0)old(0,st.t0);if(st.t1<1)old(st.t1,1);
  }else old(0,1);
  // every edge of 3.5 m or more carries its bays, the pattern counted round the whole roofline (R-wv2-a: gables and stacks along the front)
  if(len<3.5)continue;
  const bays=Math.max(1,Math.floor(len/L.bay));
  for(let kk=0;kk<bays;kk++){
   const k=gk++,s=(kk+.5)*len/bays,m:Pt=[a[0]+along[0]*s,a[1]+along[2]*s];
   if(Math.hypot(m[0]-tower.centre[0],m[1]-tower.centre[1])<9)continue;
   // wave 9 (F1, the frontage baseline 06b3b692: from the Mound the attic, x 30-530 y 135-215, read as one repeated row of Dutch gables;
   // R-wv2-b and R-wv2-a2 show the faces off the streets as a dark slate mansard with big stone dormers between massive stacks): the
   // Dutch gables stand on the street fronts only (outward normal north or east, R-wv2-a2); the west and south faces take dormers there
   const street=n[2]<-.8||n[0]>.8,south=n[2]>.8;// wave 20 (BALMORAL_W20): the south front takes the street fronts' gables
   // pass 2 (the w20 p1 score: from the Mound, x 513-525 y 174-228, the south front's end gable, seen edge-on, read as a thin pinnacle):
   // none within BALMORAL_W20.southEnd m of the front's ends; that bay keeps its dormer and the gable's stack, so the run ends in a stack
   const southGable=south&&s>=BALMORAL_W20.southEnd&&len-s>=BALMORAL_W20.southEnd;
   if(k%3===1&&len>=7&&(street||southGable)){
    // a Dutch gable standing on the wall line (R-wv2-a2, R-wv2-b), with an attic window
    features.push({kind:'gable',x:m[0],z:m[1],n:[n[0],n[2]]});
    // varied (R-wv2-a2): the Dutch outline alternates with a taller shaped gable under a segmental pediment
    // pass 3 (F1): every third gable a step taller, the next lower, so the roofline is not one repeated tooth (ASSUMED, R-wv2-a2)
    // wave 6: lifts of +1.0 / -0.7 m (were +1.4 / -0.9) on the lowered attic, and a third outline (F1, R-wv2-a2: the gables vary in type,
    // not one stepped tooth): a straight-sided gable under a segmental pediment, with obelisk finials on the shoulders of the stepped ones
    // wave 26 (BALMORAL_W26_ROOF.south): the south front's gables on a longer, uneven run of lifts
    const lift=southGable&&!street?BALMORAL_W26_ROOF.south[Math.floor(k/3)%BALMORAL_W26_ROOF.south.length]!:[0,1.0,-.7][Math.floor(k/3)%3]!,type=(Math.floor(k/3)+2)%3;
    // wave 10 pass 2 (the LAND score: pale faceted slivers in the valley where a stepped body gable met a bay's stepped gable, wv-balmoral-
    // east-end x 845-880 y 380-415): the body gable is drawn once the bays are placed (gableDraws, below); one within a bay gable's half-width
    // plus its own and a metre keeps main's outline and shoulder finials, as the bay's taller gable stands over it
    gableDraws.push([nearBay=>{
    // wave 10 (F1): types 0 and 1 are stepped, scrolled Dutch gables (dutchGable) of three tiers, their tiers over the first and their apex
    // lifted as before, with finials on every step and the apex; the third type keeps its straight sides under a segmental pediment
    const dg=nearBay?null:type===0?dutchGable(L.cornice,[[2.8,L.cornice+3.6],[2.0,L.cornice+5.0+lift],[1.2,L.cornice+6.2+lift]],L.gable+lift)
     :type===1?dutchGable(L.cornice,[[2.8,L.cornice+4.4],[2.0,L.cornice+6.4+lift],[1.3,L.cornice+7.3+lift]],L.gable+1+lift):null;
    const g0=(dg?dg.half:nearBay&&type<2?(type===0?[[2.8,L.cornice],[2.8,L.cornice+3.6],[2.2,L.cornice+4.0],[1.9,L.cornice+5.6],[1.2,L.cornice+6.1],[1.2,L.gable-1.6],[.6,L.gable-.9],[0,L.gable]]
     :[[2.8,L.cornice],[2.8,L.cornice+4.4],[2.0,L.cornice+4.6],[2.0,L.cornice+6.4],[1.5,L.cornice+6.6],[1.2,L.gable+.4],[.6,L.gable+.85],[0,L.gable+1]]).map(([x,y])=>[x!,y!>L.cornice+4.5?y!+lift:y!])
     :[[2.8,L.cornice],[2.8,L.cornice+4.6],[2.4,L.cornice+4.8],[2.4,L.gable-1.5],[2.7,L.gable-1.3],[2.1,L.gable-.55],[1.1,L.gable-.12],[0,L.gable]].map(([x,y])=>[x!,y!>L.cornice+4.5?y!+lift:y!])) as [number,number][];
    const g=fit(g0,roofCap(m[0],m[1])),ga=g.map(([x,y])=>[x,P+y] as [number,number]),go:V3=[m[0]+n[0]*.05,0,m[1]+n[2]*.05];
    // wave 17 (GABLE_WING): a thin gable wall over a slate-roofed wing, where the outline leaves room for the roof
    if(!gableWing(b,ga,ga,go,along,n,!nearBay))slab(b.paint,[...ga,...ga.slice(0,-1).reverse().map(([x,y])=>[-x,y] as [number,number])],go,along,n,3.2,stone);
    // wave 26 (GABLE_BAND_W26): a course across a street gable's first tier where it clears the attic light and the oculus (types 1, 2)
    if(street&&type>0&&!nearBay)gableBand(b,(x,o,y)=>[go[0]+along[0]*x+n[0]*o,y,go[2]+along[2]*x+n[2]*o],along,n,g[1]![0],P+g[1]![1]);
    if(dg)gableFinials(b,g,dg.ledges,m,along,n,P,.3);
    if(dg&&street)gableScrolls(b,scrollsOf(g,dg.ledges),(x,o,y)=>[go[0]+along[0]*x+n[0]*o,y,go[2]+along[2]*x+n[2]*o],n,P);// wave 27 (GABLE_SCROLL_W27)
    else if(type<2)for(const sd of [-1,1]){const [x,y]=g[2]!,q:Pt=[m[0]+along[0]*sd*(x-.25)-n[0]*.3,m[1]+along[2]*sd*(x-.25)-n[2]*.3];
     prism(b.paint,q[0],q[1],.2,P+y,P+y+.25,4,cornice,Math.PI/4,false);prism(b.paint,q[0],q[1],.14,P+y+.25,P+y+1.0,4,cornice,Math.PI/4);}
    atticWindow(b,[m[0],0,m[1]],along,n,.08,P+L.cornice+2.7,.7,1.1);oculus(b,[m[0],0,m[1]],along,n,.08,P+L.cornice+5.2,.42);
    },[m[0],m[1]]]);
   }else{
    // a dormer on the mansard: stone cheeks, window, pitched cap
    features.push({kind:'dormer',x:m[0],z:m[1],n:[n[0],n[2]]});
    // wave 12 (the frontage baselines 90b121cd: a slate sliver in the valley beside the Princes Street bay gable, wv-balmoral-east-end x
    // 838-860 y 370-410, MEASURED by picking: the mansard at P+30.9 between this dormer and the bay gable): the dormer is drawn once the
    // bays are placed, its upper dormer on the side toward a bay gable within 7 m, so it fills that gap
    const st=!!steep[i];
    dormerDraws.push([toward=>{
    // wave 21 (BALMORAL_W21.dormer): on a steep mansard the dormers stand forward with the slate
    const c0:V3=[m[0]-n[0]*(st?BALMORAL_W21.dormer.lower:1.3),0,m[1]-n[2]*(st?BALMORAL_W21.dormer.lower:1.3)];
    // wave 7 (F1, R-wv2-a2: a band of large dormers, not a row of small ones): 2.4 m wide and 3 m tall (were 2 and 2.6), the window
    // with them, the roof and pediment over it raised to suit (ASSUMED sizes; the top at P+30.1, under the upper dormer's foot)
    // wave 18 (F1, both frontage baselines 7a84404b, east end x 300-940 y 210-440: the dormers' stone cheeks between the gables read as more
    // stone slabs; R-wv2-a2: stone-fronted dormers in slate): the dormer's face stays stone, its cheeks slate-hung (mansardCheeks)
    const dq=(c:V3,o:number)=>(x:number,dep:number,y:number):V3=>[c[0]+along[0]*x+n[0]*(o-dep),y,c[2]+along[2]*x+n[2]*(o-dep)];
    // pass 3 (the p2 capture: a west-face dormer's slate cheek showed through the valley by the west dome, east end x 842-846 y 400-405):
    // on the street fronts only; the faces the Mound sees keep main's stone dormers
    if(street){b.paint.poly([dq(c0,1.0)(-1.2,0,y1),dq(c0,1.0)(1.2,0,y1),dq(c0,1.0)(1.2,0,y1+3.0),dq(c0,1.0)(-1.2,0,y1+3.0)],undefined,{normal:n,color:stone});
     mansardCheeks(b,dq(c0,1.0),1.2,0,2.0,y1,y1+3.0,n,along);}
    // wave 33 (PANE_W33): on the Mound's faces the box stops short and a framed front carries the pane
    else{const d=moundFace(n)?PANE_W33.dormer:0;obox(b.paint,[c0[0]-n[0]*d/2,y1+1.5,c0[2]-n[2]*d/2],along,[0,1,0],n,[1.2,1.5,1-d/2],stone);}
    if(moundFace(n))framedPane(b,[c0[0]+n[0],y1+1.5,c0[2]+n[2]],along,n,1.2,1.5,PANE_W33.dormer,.75,1.0,-.05,0,stone);
    else obox(b.paint,[c0[0]+n[0]*1.01,y1+1.45,c0[2]+n[2]*1.01],along,[0,1,0],n,[.75,1.0,.01],pane);
    for(const side of [-1,1])b.paint.poly([[c0[0]+along[0]*side*1.35+n[0]*1.05,y1+3.0,c0[2]+along[2]*side*1.35+n[2]*1.05],[c0[0]+n[0]*1.05,y1+3.9,c0[2]+n[2]*1.05],[c0[0]-n[0]*1.0,y1+3.9,c0[2]-n[2]*1.0],[c0[0]+along[0]*side*1.35-n[0]*1.0,y1+3.0,c0[2]+along[2]*side*1.35-n[2]*1.0]],undefined,{facing:[along[0]*side,1,along[2]*side],color:slate});
    // a stone pediment over the dormer face (R-wv2-a2: pedimented dormers), a little wider than the cheeks and proud of them
    // wave 12 (F1, the frontage baseline 90b121cd s2: the Mound view's gables and dormers, x 60-530 y 140-215, are plain triangles; R-wv2-b:
    // curved heads and aedicule dormers): a segmental pediment, not a triangle, over a pilaster each side of the window (ASSUMED sizes)
    // wave 27 (DORMER_PEDIMENT_W27): on the street fronts a heavier pediment under a finial
    const [phw,ph]=street?DORMER_PEDIMENT_W27.head:[1.45,.95];
    b.paint.poly(segHead(phw,ph).map(([x,y])=>[c0[0]+along[0]*x+n[0]*1.08,y1+2.9+y,c0[2]+along[2]*x+n[2]*1.08] as V3),undefined,{normal:n,color:cornice});
    if(street){const F=DORMER_PEDIMENT_W27.finial;revolve(b.paint,c0[0]+n[0]*(1.08-F[0]),c0[2]+n[2]*(1.08-F[0]),[[F[0],y1+2.9+ph-.1],[0,y1+2.9+ph-.1+F[1]]],4,cornice,Math.PI/4);}
    // wave 26 (GABLE_BAND_W26): on the street fronts a shelf under the pediment and its shadow over the window, between the pilasters
    if(street)gableBand(b,(x,o,y)=>dq(c0,1.0)(x,-o,y),along,n,1.3,y1+2.9+.04,.85);
    for(const sd of [-1,1])obox(b.paint,[c0[0]+along[0]*sd*.98+n[0]*1.06,y1+1.45,c0[2]+along[2]*sd*.98+n[2]*1.06],along,[0,1,0],n,[.13,1.05,.06],cornice);
    // pass 3 (F1, R-wv2-a2, R-wv2-b): a second, smaller dormer high on the steep slate over the first, beside it, so the slate band is
    // broken in two rows (ASSUMED sizes; its foot on the slate 1.65 m in, its back buried in it)
    const side=toward||(k%2?1:-1),cu=st?BALMORAL_W21.dormer.upper:2.15,c1:V3=[m[0]-n[0]*cu+along[0]*side*.9,0,m[1]-n[2]*cu+along[2]*side*.9],yu=y1+4.7;
    if(Math.hypot(c1[0]-pavilion[0],c1[2]-pavilion[1])<BALMORAL_W35_ATTIC.dome.dormer)return;// wave 35: none through the south-west dome
    // wave 7: 1.2 m wide (was 1), its window with it (ASSUMED)
    if(street){b.paint.poly([dq(c1,.5)(-.6,0,yu-.6),dq(c1,.5)(.6,0,yu-.6),dq(c1,.5)(.6,0,yu+.6),dq(c1,.5)(-.6,0,yu+.6)],undefined,{normal:n,color:stone});
     mansardCheeks(b,dq(c1,.5),.6,0,1.0,yu-.6,yu+.6,n,along);}
    else{const d=moundFace(n)?PANE_W33.dormer:0;obox(b.paint,[c1[0]-n[0]*d/2,yu,c1[2]-n[2]*d/2],along,[0,1,0],n,[.6,.6,.5-d/2],stone);}
    if(moundFace(n))framedPane(b,[c1[0]+n[0]*.5,yu,c1[2]+n[2]*.5],along,n,.6,.6,PANE_W33.dormer,.36,.42,-.05,0,stone);
    else obox(b.paint,[c1[0]+n[0]*.51,yu-.05,c1[2]+n[2]*.51],along,[0,1,0],n,[.36,.42,.01],pane);
    for(const side of [-1,1])b.paint.poly([[c1[0]+along[0]*side*.7+n[0]*.55,yu+.6,c1[2]+along[2]*side*.7+n[2]*.55],[c1[0]+n[0]*.55,yu+1.15,c1[2]+n[2]*.55],[c1[0]-n[0]*.5,yu+1.15,c1[2]-n[2]*.5],[c1[0]+along[0]*side*.7-n[0]*.5,yu+.6,c1[2]+along[2]*side*.7-n[2]*.5]],undefined,{facing:[along[0]*side,1,along[2]*side],color:slate});
    b.paint.poly(segHead(.72,.5).map(([x,y])=>[c1[0]+along[0]*x+n[0]*.56,yu+.6+y,c1[2]+along[2]*x+n[2]*.56] as V3),undefined,{normal:n,color:cornice});
    },m,along,street]);
   }
   // wave 12 (F1, the frontage baseline 90b121cd: R-wv2-a2 shows more and heavier stacks over the street fronts, east-end x 380-930 y
   // 230-440): a stack also rises behind each street-front Dutch gable, 4.4 m in so it clears the gable's 3.2 m slab (ASSUMED)
   const behind=k%3===1&&(street||south&&len>=7),s0:Pt=behind?[m[0]-n[0]*4.4,m[1]-n[2]*4.4]:[m[0]-n[0]*3.4-along[0]*(k%3===2?1.2:-1.2),m[1]-n[2]*3.4-along[2]*(k%3===2?1.2:-1.2)];
   // wave 9 (the frontage baseline's Mound view: a stack at the south-east corner stood out past the slate, hung in the air): a stack
   // stands only where its centre line, 3.4 m in, is on the attic's flat top along its cans' span (inside the mansard's inner ring, 2.9 m
   // in: its front rises out of the slate, as before)
   const span=k%3===2||(behind&&south)?1.6:1.25,// wave 20: a south gable's stack's cans within the flat as well
   fits=(q:Pt)=>[-span,0,span].every(o=>inside(inner,[q[0]+along[0]*o,q[1]+along[2]*o]));
   // near a corner a stack slides up to 3 m along the edge onto the flat (the street fronts keep their stacks by the gables)
   const slide=[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3].find(o=>fits([s0[0]+along[0]*o,s0[1]+along[2]*o]));
   const onTop=slide!==undefined;if(onTop){s0[0]+=along[0]*slide;s0[1]+=along[2]*slide;}
   // wave 9 (F1): off the street fronts only the pairs, one every third bay with the dormers between (a stack in two bays of three read
   // as a comb of battlements from Waverley Bridge); the street fronts keep a stack by each gable (R-wv2-a2)
   if((k%3===2||(k%3===0&&k>0&&street)||behind)&&onTop&&roofCap(...s0)>=P+L.chimney+1.05&&Math.hypot(s0[0]-pavilion[0],s0[1]-pavilion[1])>BALMORAL_W35_ATTIC.dome.clear){
    // a chimney stack on the attic behind the bay, inboard of the mansard, with its cope and pots (R-wv2-b: a stack beside every gable)
    const pair=k%3===2;
    features.push({kind:'stack',x:m[0],z:m[1],n:[n[0],n[2]],sx:s0[0],sz:s0[1],pair});
    // wave 6 (F1, R-wv2-a2: tall stacks with rows of cans, not one height): three cope heights, a corbelled cope over a necking band, and
    // four taller cans (ASSUMED sizes). Wave 7 (F1, R-wv2-a2: massive stacks): 3 m by 1.5 m in plan (were 2.4 by 1.1), the cans spread
    // wave 12 (F1, R-wv2-a2: heavier stacks): every stack 0.8 m taller where the Mound's sight line to the tower allows, and one behind a
    // gable stands 2.4 m over the gables' apex, so it shows over its gable from the street (ASSUMED)
    // wave 20 (BALMORAL_W20.stack): off the street fronts the pairs taller and slimmer
    const slim=pair&&!street,S20=BALMORAL_W20.stack;
    // pass 2 (the w20 p1 score: from wv-waverley-bridge-east, x 553-562 y 250-275, the raised west-face pair crossed the west dial): none
    // raised in that view's column to the tower (WBE_EYE, as roofCap's for the Mound)
    const raise=slim&&!towerColumn(WBE_EYE,s0[0],s0[1]);
    // wave 22 (BALMORAL_W22_STACK): on the street fronts, outside the east end's and Waverley Bridge's columns to the tower, the stacks
    // rise to the roofline rule's ceiling, a step lower by turn, and a single becomes a slender pair. Pass 2 (the p1 capture: a raised
    // stack's cope crossed the west dome's bell from the east end, x 850-870 y 345-355): none under the east end's sight line to that dome
    // and none within 15 m of the Mound's line through the tower, before or behind it (waverley-balmoral-w7 holds that whole column)
    const tall=street&&!towerColumn(EAST_END_EYE,s0[0],s0[1])&&!towerColumn(WBE_EYE,s0[0],s0[1])&&domeCap(...s0)===Infinity&&!moundLine(s0[0],s0[1]),W22=BALMORAL_W22_STACK;
    // wave 26 (BALMORAL_W26_ROOF): off the street fronts the pairs and the south gables' stacks on longer, uneven runs of heights
    const R26=BALMORAL_W26_ROOF,offPair=pair&&!street,run=Math.floor(k/3);
    const ch=Math.min(tall?P+W22.cope-W22.step[k%3]!:behind?P+L.gable+2.4+(street?0:R26.behind[run%R26.behind.length]!):P+L.chimney+.8+(k%3===2?(offPair?R26.pair[run%R26.pair.length]!:[.9,.2,1.3][run%3]!):[0,.5,.9][k%3]!)+(raise?S20.lift:0),roofCap(...s0)-1.05,P+R26.ceiling);
    // wave 9 (F1, R-wv2-b, R-wv2-a2: massive paired stacks): every third stack is a pair of shafts 1.4 m wide, 0.7 m apart on a shared
    // base, each with its own cope and three cans (ASSUMED sizes); the others stay single
    // wave 12: the shafts 0.9 m deep in half (were 0.75) and the single ones 1.7 m wide in half (were 1.5), heavier (ASSUMED)
    const thin=tall&&!pair&&!behind;
    const shafts:[number,number,number[]][]=slim?[[-S20.off,S20.hw,[-.3,.3]],[S20.off,S20.hw,[-.3,.3]]]:thin?[[-W22.off,W22.hw,[-.3,.3]],[W22.off,W22.hw,[-.3,.3]]]:pair?[[-1.05,.7,[-.5,0,.5]],[1.05,.7,[-.5,0,.5]]]:[[0,1.7,[-1.2,-.4,.4,1.2]]];
    const st0=b.paint.count,dp=slim?S20.deep:thin?W22.deep:.9;
    if(thin)obox(b.paint,[s0[0],(y2-1+ch-1.8)/2,s0[1]],along,[0,1,0],n,[W22.off+W22.hw+.05,(ch-1.8-y2+1)/2,dp],stone);
    if(pair)obox(b.paint,[s0[0],(y2-1+ch-1.6)/2,s0[1]],along,[0,1,0],n,[slim?S20.off+S20.hw+.05:1.75,(ch-1.6-y2+1)/2,dp],stone);
    for(const [o,hw,cans] of shafts){const sx=s0[0]+along[0]*o,sz=s0[1]+along[2]*o;
     obox(b.paint,[sx,(y2-1+ch)/2,sz],along,[0,1,0],n,[hw,(ch-y2+1)/2,dp],stone);
     obox(b.paint,[sx,ch-.45,sz],along,[0,1,0],n,[hw+.08,.08,dp+.08],cornice);
     obox(b.paint,[sx,ch+.12,sz],along,[0,1,0],n,[hw+.16,.15,dp+.15],cornice);
     for(const d of cans)prism(b.paint,sx+along[0]*d,sz+along[2]*d,.17,ch+.27,ch+1.05,6,C(0x7a6a5c),0,true);}
    stacks.push([st0,b.paint.count]);
   }
  }
 }
 const attic=atticW35(b.paint,roof,y1,(y2-y1)/L.mansardInset,L.bay,stone,frieze);// wave 35: the Mound fronts' stone attic and dome
 // wave 33 (F1, s1 fe31e32c: from wv-overview the roof inside the mansard ring a near-white slab, x 593-655 y 258-295): the deck took
 // cap()'s default white; it is laid in the mansard's slate (one face, as before), its stored normal leaned as the gable wings' slates
 // (GABLE_WING.ny), so the night's slate rule (normal.y under 0.6) keeps the flood off it
 for(const f of THREE.ShapeUtils.triangulateShape(inner.map(p=>new THREE.Vector2(...p)),[]))b.paint.poly(f.map(i=>[inner[i]![0],y2,inner[i]![1]] as V3),undefined,{facing:[0,1,0],normal:[0,GABLE_WING.ny,Math.sqrt(1-GABLE_WING.ny**2)],color:slate});
 // wave 19 (BALMORAL_W19.upper): the street fronts' upper slate stage, a ridge over the mansard's top, run by run of street edges
 {for(let i=0;i<roof.length;i++){const span=upperSpan(i);if(!span)continue;const j=(i+1)%roof.length,ia=inner[i]!,ic=inner[j]!,{t0,t1,yr}=span;
   const I0=lerp(ia,ic,t0),I1=lerp(ia,ic,t1),M0=lerp(mid[i]!,mid[j]!,t0),M1=lerp(mid[i]!,mid[j]!,t1),B0=lerp(back[i]!,back[j]!,t0),B1=lerp(back[i]!,back[j]!,t1);
   const len=Math.hypot(roof[j]![0]-roof[i]![0],roof[j]![1]-roof[i]![1]),n:V3=[(roof[j]![1]-roof[i]![1])/len,0,-(roof[j]![0]-roof[i]![0])/len],al:V3=[-n[2],0,n[0]];
   const k=(yr-y2)/U.run,f=(h:V3)=>unit([h[0],1/k,h[2]]);
   b.paint.poly([[I0[0],y2,I0[1]],[I1[0],y2,I1[1]],[M1[0],yr,M1[1]],[M0[0],yr,M0[1]]],undefined,{facing:f(n),color:slate});
   b.paint.poly([[M0[0],yr,M0[1]],[M1[0],yr,M1[1]],[B1[0],y2,B1[1]],[B0[0],y2,B0[1]]],undefined,{facing:f([-n[0],0,-n[2]]),color:slate});
   // a hipped end where the run stops (at a non-street edge or the dome), shaded as the slopes
   if(t0>0||!streetEdge((i+roof.length-1)%roof.length))b.paint.poly([[I0[0],y2,I0[1]],[M0[0],yr,M0[1]],[B0[0],y2,B0[1]]],undefined,{normal:tipUp([-al[0],0,-al[2]]),color:slate});
   if(t1<1||!streetEdge(j))b.paint.poly([[I1[0],y2,I1[1]],[M1[0],yr,M1[1]],[B1[0],y2,B1[1]]],undefined,{normal:tipUp(al),color:slate});}}
 // the first-floor balcony band (R-wv2-a, R-wv2-b): a stone slab 0.7 m proud at P+8.2 with a balustrade, round the whole simplified outline
 for(let i=0;i<roof.length;i++){const a=roof[i],c=roof[(i+1)%roof.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<.5)continue;
  const n:V3=[(c[1]-a[1])/len,0,-(c[0]-a[0])/len],along:V3=[(c[0]-a[0])/len,0,(c[1]-a[1])/len];
  wallBox(b.paint,[a[0]+n[0]*.35,a[1]+n[2]*.35],[c[0]+n[0]*.35,c[1]+n[2]*.35],P+8.2,P+8.5,.35,cornice,.35);
  wallBox(b.paint,[a[0]+n[0]*.6,a[1]+n[2]*.6],[c[0]+n[0]*.6,c[1]+n[2]*.6],P+9.3,P+9.45,.1,cornice,.1);
  for(let s=.3;s<len-.2;s+=.45){const q:Pt=[a[0]+along[0]*s+n[0]*.6,a[1]+along[2]*s+n[2]*.6];obox(b.paint,[q[0],P+8.9,q[1]],along,[0,1,0],n,[.07,.4,.07],stone);}
  // wave 9 (F1, the frontage baseline 06b3b692: on the east-end front, x 300-940 y 380-700, the storeys read flat; R-wv2-a2 has string
  // courses with shadow lines): a sill course 0.22 m tall, 0.3 m proud, under the second-, third- and fourth-floor windows, on the same
  // simplified line as the balcony; the facade texture draws its shadow line under it (ASSUMED sizes)
  // wave 18 (F1, both frontage baselines 7a84404b: from the Mound, x 40-520 y 215-420, the string courses read shallow and the cornice
  // throws little shadow; R-wv2-b is deeply modelled): off the street fronts (the faces the Mound sees) each course stands RELIEF_W18.course
  // m proud over a sooted soffit and the shade it throws on the wall under it (in the frieze's shade, not a near-black line), and a band of the cornice's shade runs under its frieze
  // (ASSUMED depths; the street fronts keep wave 9's)
  const offStreet=!(n[2]<-.8||n[0]>.8),cd=offStreet?RELIEF_W18.course/2:.15,at=(o:number):[Pt,Pt]=>[[a[0]+n[0]*o,a[1]+n[2]*o],[c[0]+n[0]*o,c[1]+n[2]*o]];
  // wave 19 (BALMORAL_W19.course): off the street fronts the course is taller, its foot dropped (yb), under a lit weathered top
  const CW=BALMORAL_W19.course;
  for(const y of BALMORAL_SILL_COURSES){const yb=offStreet?P+y+.22-CW.h:P+y;wallBox(b.paint,...at(cd),yb,P+y+.22,cd,offStreet&&y!==BALMORAL_SILL_COURSES[2]?C(CW.lower):cornice,cd);
   if(offStreet){const [p0,p1]=at(2*cd-.02),[w0,w1]=at(.03);b.paint.poly([[w0[0],yb-.01,w0[1]],[w1[0],yb-.01,w1[1]],[p1[0],yb-.01,p1[1]],[p0[0],yb-.01,p0[1]]],undefined,{facing:[0,-1,0],color:headShade});
    wallBox(b.paint,...at(.02),yb-RELIEF_W18.shade,yb-.01,.02,frieze,.02);
    const [f0,f1]=at(2*cd-CW.wash),[k0,k1]=at(2*cd+.01);b.paint.poly([[k0[0],P+y+.22,k0[1]],[k1[0],P+y+.22,k1[1]],[f1[0],P+y+.22+CW.wash,f1[1]],[f0[0],P+y+.22+CW.wash,f0[1]]],undefined,{facing:unit([n[0],1,n[2]]),color:C(y===BALMORAL_SILL_COURSES[2]?CW.pale:BALMORAL_COLOURS.stone)});}}
  if(offStreet)wallBox(b.paint,...at(.04),top-1.6-RELIEF_W18.frieze,top-1.6,.04,frieze,.04);
 }
 // projecting bays, two storeys of the street fronts 0.6 m proud from the balcony to the cornice (R-wv2-a2: bays along the whole Princes Street
 // and North Bridge fronts; ASSUMED 8.4 m, two window bays, wide, narrowing to 6 m on a short edge). Wave 4: every street edge (normal north or
 // east) of the outline long enough for one carries a bay per ~14 m (ASSUMED; wave 5: per ~9 m, two on the long Princes Street front west of the tower), clear of the tower by 12 m, sliding (and narrowing to 3 m half-width) off the corner turrets; the
 // North Bridge front and the Princes Street front east of the tower had none
 const bays:[Pt,Pt,number,number,number][]=[],bayGables:{x:number;z:number;apex:number;stepped:boolean;canted:boolean;outline:[number,number][]}[]=[];
 const cornerTurrets:Pt[]=[[22.3,-122.4],[75.3,-138.5]];
 const turrets:Pt[]=[cornerTurrets[1]!];// wave 14: the bartizans placed so far, the North Bridge corner turret first
 for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<7)continue;
  const nz=-(c[0]-a[0])/len,nx=(c[1]-a[1])/len;if(!(nz<-.8||nx>.8||nx<-.8))continue;
  // wave 7 (F1, the frontage baseline: the west face to the Mound, the largest Balmoral area in any official view, was a flat window grid;
  // R-wv2-b models it in bays): the west face carries them too, one per ~18 m (ASSUMED rhythm, read off R-wv2-b)
  const k=Math.max(1,Math.floor(len/(nx<-.8?18:9))),u:Pt=[(c[0]-a[0])/len,(c[1]-a[1])/len];
  for(let j=0;j<k;j++)for(const w of [Math.min(4.2,(len-1)/2),3.6,3]){
   // slide the bay off a corner turret (its cheek 2.5 m clear of the turret's axis), narrowing it if the edge is short
   let s=(j+.5)*len/k;
   for(const q of cornerTurrets){const sq=(q[0]-a[0])*u[0]+(q[1]-a[1])*u[1],off=Math.abs((q[0]-a[0])*u[1]-(q[1]-a[1])*u[0]);
    if(off<3&&Math.abs(s-sq)<w+2.5)s=sq<s?sq+w+2.5:sq-w-2.5;}
   if(w<3||s-w<.5||len-s-w<.5)continue;bays.push([a,c,s/len,w,0]);break;}}
 // wave 6 (F1, the frontage baseline: the North Bridge front, x 300-450 of wv-balmoral-east-end, was flat; R-wv2-a2 has bays along its
 // whole length): the OSM outline there steps 0.4-0.6 m every 4-5 m, so no raw edge is long enough for a bay. On the roofline's simplified
 // edge a bay per ~12 m (ASSUMED rhythm), 3 m half-width (two windows), clear of the corner turrets, the tower and the bays already placed
 // by 2 m; it stands 0.6 m proud of the most forward stretch of wall it covers, its cheeks run back 1.2 m behind that into the wall
 for(let i=0;i<roof.length;i++){const a=roof[i],c=roof[(i+1)%roof.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<20)continue;
  const u:Pt=[(c[0]-a[0])/len,(c[1]-a[1])/len],nn:Pt=[u[1],-u[0]];if(nn[0]<.8)continue;
  const k=Math.floor(len/12),w=3;
  for(let j=0;j<k;j++){let s=(j+.5)*len/k;
   for(const q of cornerTurrets){const sq=(q[0]-a[0])*u[0]+(q[1]-a[1])*u[1],off=Math.abs((q[0]-a[0])*u[1]-(q[1]-a[1])*u[0]);
    if(off<3&&Math.abs(s-sq)<w+2.5)s=sq<s?sq+w+2.5:sq-w-2.5;}
   if(s-w<.5||len-s-w<.5)continue;
   const m:Pt=[a[0]+u[0]*s,a[1]+u[1]*s];
   if(Math.hypot(m[0]-tower.centre[0],m[1]-tower.centre[1])<12)continue;
   if(bays.some(([ba,bc,bt,bw])=>Math.hypot(m[0]-(ba[0]+(bc[0]-ba[0])*bt),m[1]-(ba[1]+(bc[1]-ba[1])*bt))<w+bw+2))continue;
   let o0=-Infinity;
   for(const q of ring){const t=(q[0]-a[0])*u[0]+(q[1]-a[1])*u[1],o=(q[0]-a[0])*nn[0]+(q[1]-a[1])*nn[1];if(Math.abs(t-s)<=w+.3&&Math.abs(o)<2)o0=Math.max(o0,o);}
   bays.push([a,c,s/len,w,Number.isFinite(o0)?o0:0]);}}
 // the window dressings in relief (wave 4, F1; R-wv2-a2, R-wv2-b): over the facade texture's window centres (bay-unit run + 0.5) a triangular
 // pediment on the first floor, a segmental one on the second, a hood on the third and a sill under each upper window, matching the
 // painted heads; 1 m clear of each wall edge and of the tower. Projections 0.08-0.3 m ASSUMED
 let runW=0,reliefSeqW46=0;const oriels:{x:number;z:number}[]=[];
 // wave 46 p2 (the p1 score: painted aedicules over the bow bays' relief heads): the plan sites [x, z, radius] the facade's painted
 // aedicules keep off (waverley-balmoral-w46.ts): every relief-headed window's bay, every oriel and every projecting bay
 const reliefW46:[number,number,number][]=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],c=ring[(i+1)%ring.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<1e-6)continue;
  const n:V3=[(c[1]-a[1])/len,0,-(c[0]-a[0])/len],along:V3=[(c[0]-a[0])/len,0,(c[1]-a[1])/len];
  for(let k=Math.ceil(runW/L.bay-.5);(k+.5)*L.bay<=runW+len;k++){
   const s=(k+.5)*L.bay-runW;if(s<1||len-s<1)continue;
   const m:Pt=[a[0]+along[0]*s,a[1]+along[2]*s];if(Math.hypot(m[0]-tower.centre[0],m[1]-tower.centre[1])<8)continue;
   // wave 5 (F1, R-wv2-a2: oriels along the whole street fronts, not only in the projecting bays): a window of a street edge (normal north
   // or east) carries a canted oriel flat on the wall in place of its relief heads, where the oriel's 2.05 m half-span (cap included) fits on the edge (the
   // OSM outline steps every 4-5 m on North Bridge, so few windows do), 10 m clear of the tower, 4.5 m of a corner turret, clear of a
   // projecting bay and 8 m from the last oriel (ASSUMED rhythm)
   if((n[2]<-.8||n[0]>.8)&&s>=2.05&&len-s>=2.05&&Math.hypot(m[0]-tower.centre[0],m[1]-tower.centre[1])>=10
    &&cornerTurrets.every(t=>Math.hypot(m[0]-t[0],m[1]-t[1])>=4.5)&&oriels.every(o=>Math.hypot(m[0]-o.x,m[1]-o.z)>=8)
    &&bays.every(([ba,bc,bt,bw])=>Math.hypot(m[0]-(ba[0]+(bc[0]-ba[0])*bt),m[1]-(ba[1]+(bc[1]-ba[1])*bt))>=bw+2.4)){
    oriel(b,P,m,along,n,0,v,shift(m,.5));oriels.push({x:m[0],z:m[1]});reliefW46.push([m[0],m[1],BALMORAL_W46_SITES.oriel]);continue;}
   // wave 6: none under or beside a projecting bay (its face hides them; a 1.15 m pediment beside it pokes out of its cheek)
   if(bays.some(([ba,bc,bt,bw])=>Math.hypot(m[0]-(ba[0]+(bc[0]-ba[0])*bt),m[1]-(ba[1]+(bc[1]-ba[1])*bt))<bw+1.2))continue;
   // wave 20 (F1, the frontage baseline 318381d5 s2: from the Mound, x 40-520 y 215-420, the windows read as plain dark openings; R-wv2-b:
   // pedimented heads): on the west face the heads in the pale dressing (BALMORAL_W20.westHead), so they read lit over their shadow
   // wave 46 (waverley-balmoral-w46.ts; the W45 p1 score and the brief: ten of the eleven relief pairs fell on even bays, so nearly every
   // relief head took the same pair): the street fronts' relief heads alternate in the order they are placed, not by bay parity, and the
   // projecting bays' heads below continue the count
   const street=n[2]<-.8||n[0]>.8,swap=street?(reliefSeqW46++&1)===1:(k&1)===1;
   reliefHeads(b,P,m,along,n,0,1,n[0]>.8?RELIEF_EAST:1,false,n[0]<-.8?BALMORAL_W20.westHead:BALMORAL_COLOURS.stone,swap);
   reliefW46.push([m[0],m[1],BALMORAL_W46_SITES.relief]);
  }
  runW+=len;
 }
 // the body gables (see gableDraws), now the bays are placed
 for(const [a,c,t,w] of bays)reliefW46.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,w+BALMORAL_W46_SITES.bay]);
 const bayAt=bays.map(([a,c,t,w,o0])=>{const len=Math.hypot(c[0]-a[0],c[1]-a[1]),al:Pt=[(c[0]-a[0])/len,(c[1]-a[1])/len],s=len*t;return {x:a[0]+al[0]*s+al[1]*o0,z:a[1]+al[1]*s-al[0]*o0,w};})
  .filter(q=>Math.hypot(q.x-tower.centre[0],q.z-tower.centre[1])>=12);
 for(const [draw,[gx,gz]] of gableDraws)draw(bayAt.some(q=>Math.hypot(q.x-gx,q.z-gz)<q.w+2.8+1));
 // wave 13 (F1, both frontage baselines 30f13284: wv-balmoral-east-end x 837-852 y 394-431, a pale nub and a dark slot in the valley
 // between the Princes Street bays at x 28.7 and 38.4, the edges of the dormer squeezed between their gables; R-wv2-a2: a stack between
 // the bays): a street dormer with a bay gable within 7 m on each side is a stack filling the valley instead, a metre narrower than the
 // gap between the gables, its cope 1.5 m over the bay gables' apex (ASSUMED)
 for(const [draw,[dx,dz],al,street] of dormerDraws){const q=street?bayAt.find(q=>Math.hypot(q.x-dx,q.z-dz)<7):undefined;
  const near=street?bayAt.filter(q=>Math.hypot(q.x-dx,q.z-dz)<7).map(q=>({off:(q.x-dx)*al[0]+(q.z-dz)*al[2],q})):[];
  if(near.some(e=>e.off>1)&&near.some(e=>e.off<-1)){
   const gap=Math.min(...near.map(e=>Math.abs(e.off)-(e.q.w-.3))),n:V3=[al[2],0,-al[0]],s0:V3=[dx-n[0]*1.8,0,dz-n[2]*1.8];
   const ch=Math.min(P+L.gable+1.6+1.5,roofCap(s0[0],s0[2])-1.05);
   // wave 18 pass 3 (the p2 capture: thinned, it bared the mansard behind it, east end x 842-846 y 400-405): a valley stack keeps its
   // 0.9 m half depth, as it fills the valley it stands in
   if(gap-.5>=.5&&ch>=y2+2)chimney(s0,al,n,ch,Math.min(1.2,gap-.5),[-.4,.4],y1,.9);
   features.splice(features.findIndex(f=>f.kind==='dormer'&&f.x===dx&&f.z===dz),1);continue;}
  draw(q?Math.sign((q.x-dx)*al[0]+(q.z-dz)*al[2]):0);}
 const dot=(p:V3,q:V3)=>p[0]*q[0]+p[2]*q[2];
 // wave 24 (BALMORAL_W24_GABLES): the Mound face's bays (outward normal west) ranked from the south-west corner (largest z first), and
 // the street bays counted in the loop's order
 const W24=BALMORAL_W24_GABLES,cantedZ=bays.filter(([a,c])=>(c[1]-a[1])/Math.hypot(c[0]-a[0],c[1]-a[1])<-.8).map(([a,c,t])=>a[1]+(c[1]-a[1])*t).sort((p,q)=>q-p);
 let streetBay=0;
 const splays={lit:[] as [number,number][],dark:[] as [number,number][],box:[Infinity,Infinity,-Infinity,-Infinity] as [number,number,number,number]};
 for(const [a,c,t,w,o0] of bays){const len=Math.hypot(c[0]-a[0],c[1]-a[1]);
  const along:V3=[(c[0]-a[0])/len,0,(c[1]-a[1])/len],n:V3=[along[2],0,-along[0]],s=len*t,m:Pt=[a[0]+along[0]*s+along[2]*o0,a[1]+along[2]*s-along[0]*o0];
  if(Math.hypot(m[0]-tower.centre[0],m[1]-tower.centre[1])<12)continue;
  // wave 7 (F1, the Mound face; R-wv2-b): the west face's bays are canted, 1.2 m proud on 45-degree splays of plain ashlar, so in the
  // frozen noon light the splay toward the sun and the one away from it read as two tones either side of the front (a 0.6 m cheek drew a
  // one-pixel line from the Mound); no oriel on them (ASSUMED form; R-wv2-a2 has canted bays on the street fronts)
  const canted=n[0]<-.8;
  // wave 9 (F1, the frontage baseline 06b3b692: from the Mound the bays, x 20-530 y 215-350, read as flat pilaster strips): 1.4 m proud
  // (was 1.2; the oriels' 1.4 m reach off the outline, the most the outline test allows) and glazed on their splays as well as the front, each splay a window column of the facade tile (u 0.30-0.70 round the
  // window centre at 0.5, where wave 7 mapped the plain seam), so they read as canted bays; an entablature caps the front under the
  // dormer. Over each, a big pedimented stone dormer of two attic storeys in place of the Dutch gable (R-wv2-b; ASSUMED sizes)
  if(canted){const d=1.4,wf=w-d,y0=P+8.5,y3=top,u0=s/L.bay+shift(m,s/L.bay),uw=wf/L.bay,us0=.5+shift(m,.5),pt=(x:number,o:number,y:number):V3=>[m[0]+along[0]*x+n[0]*o,y,m[1]+along[2]*x+n[2]*o];
   b.facade.poly([pt(-wf,d,y0),pt(wf,d,y0),pt(wf,d,y3),pt(-wf,d,y3)],[[u0-uw,v(y0)],[u0+uw,v(y0)],[u0+uw,v(y3)],[u0-uw,v(y3)]],{normal:n});
   const us=Math.hypot(d,d)/2/L.bay;
   // wave 30 (waverley-frontage-tone.ts BALMORAL_W30.splay): the splays' normals, the one facing more south (the noon sun's side) lit,
   // and the bay's plan box with a 3 m margin
   {const sp=[-1,1].map(sd=>{const u=unit([n[0]+along[0]*sd,0,n[2]+along[2]*sd]);return [u[0],u[2]] as [number,number];}).sort((p,q)=>q[1]-p[1]);
    splays.lit.push(sp[0]!);splays.dark.push(sp[1]!);
    for(const sd of [-1,1]){const q=pt(sd*(w+3),d+3,0),r=pt(sd*(w+3),-3,0);for(const z of [q,r]){splays.box[0]=Math.min(splays.box[0],z[0]);splays.box[1]=Math.min(splays.box[1],z[2]);splays.box[2]=Math.max(splays.box[2],z[0]);splays.box[3]=Math.max(splays.box[3],z[2]);}}}
   for(const sd of [-1,1]){const q=sd<0?[pt(-w,0,y0),pt(-wf,d,y0),pt(-wf,d,y3),pt(-w,0,y3)]:[pt(wf,d,y0),pt(w,0,y0),pt(w,0,y3),pt(wf,d,y3)];
    b.facade.poly(q,[[us0-us,v(y0)],[us0+us,v(y0)],[us0+us,v(y3)],[us0-us,v(y3)]],{normal:unit([n[0]+along[0]*sd,0,n[2]+along[2]*sd])});}
   b.paint.poly([pt(-w,0,y0),pt(w,0,y0),pt(wf,d,y0),pt(-wf,d,y0)],undefined,{facing:[0,-1,0],color:cornice});
   // the corbelled foot: two stepped courses under the bay's floor, so it reads as carried, not painted (ASSUMED)
   for(const [k2,dy] of [[.0,.3],[.45,.6]] as [number,number][])b.paint.poly([pt(-w+k2,0,y0-dy),pt(w-k2,0,y0-dy),pt(wf-k2*.5,d-k2,y0-dy),pt(-wf+k2*.5,d-k2,y0-dy)],undefined,{facing:[0,-1,0],color:k2?stone:cornice});
   // wave 12 (F1, the frontage baseline 90b121cd: the canted bays need more projection and shadow; R-wv2-b): moulded bands round the bay's
   // canted plan, standing 0.3 m proud of its faces: a deep cap under the dormer, with its shadow line under it, and a course at each
   // sill line, so the bay reads as a projecting mass (ASSUMED sizes; the 1.4 m reach itself is the outline test's limit)
   const band=cantedBand(b,pt,w,wf,d,n,.41);
   band(.32,top-.75,top-.1,cornice);band(.06,top-1.0,top-.75,headShade);
   // wave 19: the Mound face's bays carry the walls' taller course (BALMORAL_W19.course), so the courses run on across them
   for(const y of BALMORAL_SILL_COURSES)band(.12,P+y+.22-BALMORAL_W19.course.h,P+y+.22,cornice);
   // wave 12 (F1, both frontage baseline scorers on 90b121cd: from the Mound, x 60-530 y 140-215, these dormers' plain triangular
   // pediments are where R-wv2-b shows curved Dutch gables with finials and aedicule dormers): the east front's stepped, scrolled outline
   // (dutchGable) of three tiers, an entablature across the first tier's top, finials on every step and the apex, and an aedicule round the
   // main attic window: a pilaster each side under a segmental pediment (ASSUMED proportions, read off R-wv2-b)
   const dl=W24.canted[cantedZ.findIndex(z=>Math.abs(z-(a[1]+(c[1]-a[1])*t))<1e-6)]??0;// wave 24: this bay's head lift (BALMORAL_W24_GABLES)
   // wave 26 (BALMORAL_W26_ROOF.canted): each of the three a different head under the same apex
   const ci=cantedZ.findIndex(z=>Math.abs(z-(a[1]+(c[1]-a[1])*t))<1e-6),[nt,t1,t2]=BALMORAL_W26_ROOF.canted[ci]??[3,5.0,6.6];
   // wave 42 (waverley-balmoral-w42.ts BALMORAL_W42_GABLES): the centre gable dominant, the end gables broad
   const g42=cantedGableW42(ci,[nt,t1,t2],dl,wf,L.cornice),wg=g42.wg,dgc=dutchGable(L.cornice-.5,g42.tiers,g42.apex);
   const gc=fit(dgc.half,roofCap(m[0],m[1])-.4),bg=gc.map(([x,y])=>[x,P+y] as [number,number]);
   const apex=bg[bg.length-1]![1];
   slab(b.paint,[...bg,...bg.slice(0,-1).reverse().map(([x,y])=>[-x,y] as [number,number])],pt(0,d,0),along,n,d+1.2,stone);
   obox(b.paint,pt(0,d+.12,bg[dgc.ledges[0]!]![1]-.14),along,[0,1,0],n,[wg+.3,.16,.14],cornice);
   {const fm=pt(0,d-.3,0);gableFinials(b,gc,dgc.ledges,[fm[0],fm[2]],along,n,P,0);}
   gableScrolls(b,scrollsOf(gc,dgc.ledges),(x,o,y)=>pt(x,d+o,y),n,P);// wave 27 (GABLE_SCROLL_W27)
   atticWindow(b,pt(0,0,0),along,n,d+.06,top+2.6,.8,1.1);atticWindow(b,pt(0,0,0),along,n,d+.06,top+g42.oculus,.45,.45);
   if(g42.window[1]!==undefined)atticWindow(b,pt(0,0,0),along,n,d+.06,top+g42.window[1],.6,.8);// wave 42: the centre gable's upper light
   for(const sd of [-1,1])obox(b.paint,pt(sd*1.2,d+.1,top+2.55),along,[0,1,0],n,[.14,1.3,.1],cornice);
   b.paint.poly(segHead(1.45,.55).map(([x,y])=>pt(x,d+.12,top+3.9+y)),undefined,{normal:n,color:cornice});
   obox(b.paint,pt(0,d+.1,top+3.82),along,[0,1,0],n,[1.45,.1,.1],cornice);
   bayGables.push({x:m[0],z:m[1],apex,stepped:true,canted:true,outline:bg});
   continue;}
  // wave 13 (F1, both frontage baselines 30f13284: on wv-balmoral-east-end, x 300-940 y 380-700, the street bays "barely project"; R-wv2-a2:
  // canted bays standing well out with a shadowed side face): the street bays are canted from the balcony to the cornice, 1.4 m proud (was
  // a flat 0.6 m face carrying a 0.8 m oriel; 1.4 m is the outline test's reach) on splays running 0.8 m along the wall, so a splay turns
  // about 60 degrees off the front. The front carries the facade tile at its own 4.2 m scale (fix: a narrowed tile broke station-weather's u-is-metres pin) under relief
  // heads; each splay a window column, its normal tipped 0.8 down (pass 2; 0.35 read no darker than the front): a splay sees about half the sky the front does, between its bay's head
  // and the wall (ASSUMED, the sky-lit north fronts take no sun at the frozen noon). Bands round the canted plan as on the Mound bays
  const d=1.4,y0=P+8.5,y3=top,ob=o0?-1.2:0;// ob: where the cheeks start (behind a stepped wall on the simplified line)
  const pt=(x:number,o:number,y:number):V3=>[m[0]+along[0]*x+n[0]*o,y,m[1]+along[2]*x+n[2]*o];
  // wave 17 (F1, both frontage baselines 1e96ba5b, wv-balmoral-east-end x 280-940 y 380-700: the street bays are "plain canted boxes with
  // square heads"; R-wv2-a2: bowed fronts): the front is a bow (bayBow), in three lights of equal girth, each the facade tile's window column
  // centred on it at the tile's own 4.2 m scale (u runs in metres round the bow within a light; one whole-bay offset for the bay, so its tone
  // is one); a facet turned well off the front tips its normal down as wave 13's splays did, so the bow darkens round its shoulders under the
  // north fronts' sky (BAY_BOW.tip; ASSUMED shading). The moulded bands and the corbelled floor follow the bow; the balcony keeps the canted
  // plan before it (R-wv2-a2: a straight balustrade across the bay's foot)
  // (pass 2: u runs along the facets' chords, so a facet is its own length in metres of the tile; station-weather pins it)
  const bow=bayBow(w,d),uL=Math.floor(uWall(m))+.5,xs=[0],sx=1,F=BAY_BOW.facets,K=3*F;
  const chord=(j:number)=>Math.hypot(bow.verts[j+1]!.x-bow.verts[j]!.x,bow.verts[j+1]!.o-bow.verts[j]!.o);
  for(let j=0;j<K;j++){const p0=bow.verts[j]!,p1=bow.verts[j+1]!,[hx,ho]=bow.fn(j),l0=Math.floor(j/F)*F;
   let s0=0,lw=0;for(let i=l0;i<l0+F;i++){if(i<j)s0+=chord(i);lw+=chord(i);}
   const tip=BAY_BOW.tip*smooth(.5,.9,Math.abs(hx)),u0=uL+(s0-lw/2)/L.bay,u1=u0+chord(j)/L.bay;
   b.facade.poly([pt(p0.x,p0.o,y0),pt(p1.x,p1.o,y0),pt(p1.x,p1.o,y3),pt(p0.x,p0.o,y3)],[[u0,v(y0)],[u1,v(y0)],[u1,v(y3)],[u0,v(y3)]],{normal:unit([along[0]*hx+n[0]*ho,-tip,along[2]*hx+n[2]*ho])});}
  // a stepped bay's cheeks, plain walling 1.2 m back to the wall behind it
  if(ob)for(const sd of [-1,1])b.paint.poly([pt(sd*w,ob,y0),pt(sd*w,0,y0),pt(sd*w,0,y3),pt(sd*w,ob,y3)],undefined,{normal:[along[0]*sd,0,along[2]*sd],color:stone});
  const under=(g:number)=>[pt(-w-g,ob,0),pt(w+g,ob,0),...bow.plan(g).reverse().map(([x,o])=>pt(x,o,0))];
  b.paint.poly(under(0).map(p=>[p[0],y0,p[2]] as V3),undefined,{facing:[0,-1,0],color:cornice});
  for(const [k2,dy] of [[.0,.3],[.45,.6]] as [number,number][])b.paint.poly(under(-k2).map(p=>[p[0],y0-dy,p[2]] as V3),undefined,{facing:[0,-1,0],color:k2?stone:cornice});
  const bowBand=(g:number,ya:number,yb:number,colour:Rgb)=>{const q=bow.plan(g).map(([x,o])=>pt(x,o,0));
   b.paint.poly(q.map(p=>[p[0],yb,p[2]] as V3),undefined,{facing:[0,1,0],color:colour});
   b.paint.poly([...q].reverse().map(p=>[p[0],ya,p[2]] as V3),undefined,{facing:[0,-1,0],color:colour});
   for(let i=0;i+1<q.length;i++){const p0=q[i]!,p1=q[i+1]!,f:V3=unit([p1[2]-p0[2],0,-(p1[0]-p0[0])]),o=f[0]*n[0]+f[2]*n[2]<0?[-f[0],0,-f[2]] as V3:f;
    b.paint.poly([[p0[0],ya,p0[2]],[p1[0],ya,p1[2]],[p1[0],yb,p1[2]],[p0[0],yb,p0[2]]],undefined,{normal:o,color:colour});}};
  bowBand(.32,top-.75,top-.1,cornice);bowBand(.06,top-1.0,top-.75,headShade);
  for(const y of BALMORAL_SILL_COURSES)bowBand(.12,P+y,P+y+.22,cornice);
  // wave 19 (BALMORAL_W19.bow): the bow's blocking course to the mansard's foot, its coping, and the slate apron over it
  const BW=BALMORAL_W19.bow;bowBand(.2,top-.1,y1-.12,stone);bowBand(.26,y1-.12,y1,cornice);
  // pass 2 (the w19 p1 score: on the North Bridge front, seen edge-on from the east end, the roof read as a thin slate strip, x 372-386
  // y 337-358): the slate roof on the Princes Street bows only; the North Bridge bows keep the blocking and the set-back gable
  // pass 2b (the w19 p1 score: a window of the west dome's drum showed past the set-back gable's edge, east end x 895-899 y 385-403): the
  // gable drawn down under the east end's sight line to that dome keeps its plane on the bow's crown, as on main, its roof the same pitch
  const domeGable=domeCap(m[0],m[1])<roofCap(m[0],m[1]),og=domeGable?d:BW.gable;
  if(n[2]<-.8){const base=bow.plan(.2),ot=og,run=d+.2-ot,rise=domeGable?BALMORAL_W20.domeRise:BW.rise*run/BW.run,lift=(o:number)=>Math.max(0,Math.min(1,(o-ot)/run))*rise;
   for(let i=0;i+1<base.length;i++){const [x0,o0]=base[i]!,[x1,o1]=base[i+1]!;if(o0<=ot&&o1<=ot)continue;
    const q=[pt(x0,o0,y1),pt(x1,o1,y1),pt(x1,Math.min(o1,ot),y1+lift(o1)),pt(x0,Math.min(o0,ot),y1+lift(o0))].filter((p,k,a)=>k===0||Math.hypot(p[0]-a[k-1]![0],p[1]-a[k-1]![1],p[2]-a[k-1]![2])>1e-4);
    const p0=pt(x0,o0,0),p1=pt(x1,o1,0),out=unit([p1[2]-p0[2],0,-(p1[0]-p0[0])]),o2=out[0]*n[0]+out[2]*n[2]<0?[-out[0],0,-out[2]] as V3:out;
    if(q.length>=3)b.paint.poly(q,undefined,{facing:unit([o2[0],BW.run/BW.rise,o2[2]]),color:C(BALMORAL_BOW_SLATE.colour)});}}
  const cs=.8,wf=w-cs,kc=Math.tan(Math.atan2(d,cs)/2),band=cantedBand(b,pt,w,wf,d,n,kc);
  // wave 14 (F1, the brief's item 6; both frontage baselines 7f37b527 and the w13 p1/p2 scores: R-wv2-a2's bays carry balustraded balconies
  // at the first floor; wave 13 p1 dropped the one the street bays had when it canted them, as the body's balcony band now runs inside the
  // bay): a balcony round each street bay's canted plan at its floor, a slab 0.35 m proud of the bay on its corbels, balusters 0.45 m apart
  // and a rail at the first-floor sills (ASSUMED sizes, the body band's)
  band(.35,P+8.2,P+8.5,cornice);band(.3,P+9.3,P+9.45,cornice);
  {const g=.27,plan=[pt(-w-g,0,0),pt(-wf-g*kc,d+g,0),pt(wf+g*kc,d+g,0),pt(w+g,0,0)];
   for(let i=0;i<3;i++){const p0=plan[i]!,p1=plan[i+1]!,len=Math.hypot(p1[0]-p0[0],p1[2]-p0[2]),nb=Math.max(2,Math.round(len/.45));
    for(let j=i?1:0;j<=nb;j++){const f=j/nb;obox(b.paint,[p0[0]+(p1[0]-p0[0])*f,P+8.9,p0[2]+(p1[2]-p0[2])*f],along,[0,1,0],n,[.07,.4,.07],stone);}}}
  // wave 46: the bays' heads (one window each, so j never swapped: nine of the eleven relief pairs triangle-first) continue the street
  // fronts' placing order, so the pairs alternate bay by bay round the hotel
  xs.forEach(x=>reliefHeads(b,P,[m[0]+along[0]*x,m[1]+along[2]*x],along,n,d,sx,n[0]>.8?RELIEF_EAST:1,true,BALMORAL_COLOURS.stone,(reliefSeqW46++&1)===1));
  // the bay breaks the cornice and rises into its own gable (R-wv2-a2): a shaped gable on the bay's face, apex over the body's gables
  // wave 7: under the Mound's sight line to the tower (roofCap) the gable is drawn down, its finial with it
  // wave 10 (F1, R-wv2-a2): a stepped, scrolled Dutch gable of three tiers (dutchGable), same foot and apex, with finials on the steps
  // wave 13: the gable over the canted front, 0.5 m past it each side (was the bay's whole width), between two bartizans (bayTurret)
  // wave 24 (BALMORAL_W24_GABLES): the bay's head lifted by its turn round the outline, more by a corner turret; the tiers with it; none
  // raised within 15 m of the Mound's line through the tower (moundLine: its stacks would rise into the tower's column, waverley-balmoral-w7)
  const dl0=Math.min(W24.max,W24.street[streetBay++%W24.street.length]!+(Math.hypot(cornerTurrets[1]![0]-m[0],cornerTurrets[1]![1]-m[1])<W24.reach?W24.corner:0)),dl=moundLine(m[0],m[1])?Math.min(0,dl0):dl0;
  const wg=wf+.5,dgb=dutchGable(L.cornice-.5,[[wg,L.cornice+3.2],[wg-.9,L.cornice+5.6+.5*dl],[1.5,L.cornice+7.6+.85*dl]],L.gable+1.6+dl);
  // wave 10 pass 2 (the LAND score: pale faceted slivers in the valley, wv-balmoral-east-end x 845-880 y 380-415, where the steps' lit
  // top faces showed against the body gable beside the bay): on a side where a body gable stands out past the bay's (its centre over a
  // metre off the bay's axis, within both half-widths and a metre), the bay keeps main's plain shoulder; elsewhere the steps stand to the sky
  // Pass 3 (the same valley, between the Princes Street bays at x 28.7 and 38.4, 10 m apart: the steps of a bay gable facing another bay
  // gable along the front are seen against the roof between them, not the sky): also plain on a side with another bay gable within 12 m
  const off=(x:number,z:number)=>(x-m[0])*along[0]+(z-m[1])*along[2];
  const plain=(side:number)=>features.some(f=>f.kind==='gable'&&Math.hypot(f.x-m[0],f.z-m[1])<w+2.8+1&&side*off(f.x,f.z)>1)
   ||bayAt.some(q=>Math.hypot(q.x-m[0],q.z-m[1])>1&&Math.hypot(q.x-m[0],q.z-m[1])<12&&side*off(q.x,q.z)>1);
  // wave 15: under the east end's sight line to the west dome's bell as well (EAST_END_EYE). Pass 2 (the p1 LAND score: scaled down
  // whole, the gable's shoulders dropped and bared a 5x23 px sliver of the slate behind at x 847-852 y 405-428): its outline is clipped
  // flat at the cap instead, so the shoulders, tiers and attic windows keep their heights and only the top tier is cut
  const domed=domeCap(m[0],m[1])<roofCap(m[0],m[1]),gcap=Math.min(roofCap(m[0],m[1]),domeCap(m[0],m[1]));
  const fitG=(g:[number,number][],cap:number)=>domed?g.map(([x,y])=>[x,Math.min(y,cap-P)] as [number,number]):fit(g,cap);
  const old=fitG(([[wg,L.cornice-.5],[wg,L.cornice+3.2],[wg-.7,L.cornice+3.5],[wg-.7,L.cornice+5.6+.5*dl],[Math.min(2.2,wg-.9),L.cornice+6.0+.5*dl],[1.4,L.gable+.6+.85*dl],[.7,L.gable+1.3+.9*dl],[0,L.gable+1.6+dl]] as [number,number][]),gcap-.4);
  const stepped=fitG(dgb.half,gcap-.4),toP=(h:[number,number][])=>h.map(([x,y])=>[x,P+y] as [number,number]);
  const sides=[-1,1].filter(sd=>!plain(sd)),right=toP(plain(1)?old:stepped),left=toP(plain(-1)?old:stepped),bg=right;
  const apex=bg[bg.length-1]![1];
  // wave 17: the gable keeps its plane over the bow's crown, d out (pass 1 set it back to where the bow is at the gable's edge, and the
  // valley beside the west dome's bay opened on the slate behind, wv-balmoral-east-end x 836-848 y 402-430; it overhangs the bow's
  // shoulders less than it did the canted splays), as a thin wall fronting a slate-roofed wing (GABLE_WING)
  // wave 26 (the f3184577 frontage baseline s2: from wv-balmoral-east-end, x 796-806 y 344-357, a thin light rod across the stack on the
  // gable, MEASURED by raycasting: the plain shoulder's sloped edge faces, 0.6 m deep, sunlit against the stack's shaded front): a gable
  // with a plain side (seen against the roof or its stack, not the sky) shades its edges as its face
  const flat=sides.length<2;
  const wing=gableWing(b,right,left,pt(0,og,0),along,n,true,flat);
  if(!wing)slab(b.paint,[...right,...left.slice(0,-1).reverse().map(([x,y])=>[-x,y] as [number,number])],pt(0,og,0),along,n,og+1.2,stone,flat?n:undefined);
  // pass 3 (the w19 p2 score: the gable on the crown lost main's oculus at east end x 885-891 y 395-403, its window ~12 px higher):
  // the dome-side gable, with no tall roof in front of it, keeps main's attic light and oculus heights (cornice + 2.6 and + 5.3)
  if(domeGable){atticWindow(b,pt(0,0,0),along,n,og+.06,top+2.6,.8,1.1);oculus(b,pt(0,0,0),along,n,og+.06,top+5.3,.45);}
  else{atticWindow(b,pt(0,0,0),along,n,og+.06,top+BW.window,.8,1.1);// pass 2 (the w19 p1 score: on the gable clipped under the west dome's sight line the oculus sat ~1 px under the skyline, east end
  // x 895-899 y 385-403): its ring at least 1 m under the gable's top, and none where that would crowd the attic light
  {const oy=Math.min(top+BW.oculus,apex-1.6);if(oy>=top+BW.window+1.75)oculus(b,pt(0,0,0),along,n,og+.06,oy,.45);}}
  // wave 26 (GABLE_BAND_W26): a course across the bay gable at its second tier's top, over the attic light and under the oculus, the
  // width of the stepped tier (a plain side's shoulder is wider there, so the course stops inside it)
  if(!domeGable){const [hx,hy]=stepped[dgb.ledges[1]!]!;if(P+hy>top+BW.window+1.4&&P+hy<apex-.6)gableBand(b,(x,o,yy)=>pt(x,og+o,yy),along,n,hx,P+hy);}
  {const fm=pt(0,og-.3,0);gableFinials(b,stepped,dgb.ledges,[fm[0],fm[2]],along,n,P,0,sides);}
  // wave 27 (GABLE_SCROLL_W27): the volutes, on a plain side on its shoulders' steps (old's points 1-2 and 3-4)
  for(const sd of [-1,1])gableScrolls(b,plain(sd)?scrollsOnSteps(old,[[1,2,3],[3,4,5]]):scrollsOf(stepped,dgb.ledges),(x,o,yy)=>pt(x,og+o,yy),n,P,[sd]);
 bayGables.push({x:m[0],z:m[1],apex,stepped:o0!==0,canted:false,outline:bg});
  // wave 13 (F1, both frontage baselines 30f13284: east-end x 380-930 y 230-440, R-wv2-a2: turret caps at the bay heads and a tall stack
  // on every bay): a bartizan on each front corner, where the Mound's sight line to the tower leaves room for its cap; and a stack 3.6 m
  // behind the wall line (clear of the gable's 2.6 m slab), its cope 2.4 m over the gable's apex, where it stands on the attic's flat
  // pass 2b: none within 6 m of the west corner dome's axis (the night shader's lead-dome zone is 3.7 m round it; waverley-balmoral-w12)
  const wk=roof.reduce((k,c,i)=>Math.hypot(c[0]-22.3,c[1]+122.4)<Math.hypot(roof[k]![0]-22.3,roof[k]![1]+122.4)?i:k,0),westAxis=insetRing(roof,3.4)[wk]!;
  // wave 14 (F1, both frontage baselines 7f37b527: the two turrets of a bay overlap from the east end, and with their neighbours' and the
  // North Bridge corner turret's crowd the skyline, x 300-940 y 225-440): one bartizan a bay, on the front corner further from the turrets
  // already placed (the corner turret's first), and none within 9 m of another (ASSUMED spacing: at 8.4 m the two far North Bridge bays' caps overlapped from the east end, MEASURED by projection)
  if(roofCap(m[0],m[1])>=top+BAY_TURRET.tip+.4){
   const room=(q:V3)=>Math.min(...turrets.map(t=>Math.hypot(q[0]-t[0],q[2]-t[1])));
   const q=[-1,1].map(sd=>pt(sd*wf,bow.oAt(wf)-.15,0)).filter(q=>Math.hypot(q[0]-westAxis[0],q[2]-westAxis[1])>=6).sort((p,o)=>room(o)-room(p))[0];
   if(q&&room(q)>=9){bayTurret(b,q[0],q[2],top);turrets.push([q[0],q[2]]);}}
  // pass 2 (F1, the w13 p1 score: R-wv2-a2's massive paired stacks dominate the skyline, the model's small and sparse on the right half,
  // x 700-930 y 230-330): a pair of shafts 1.8 m wide on a shared base, 3.4 m across in all, their copes 4.6 m over the gable's apex
  // (were one 3 m shaft 2.4 m over it), where the Mound's sight line to the tower allows (ASSUMED sizes)
  // pass 2b (wv-waverley-bridge-mound: the pair behind the westmost Princes Street bay stood against the tower's shaft, just outside
  // roofCap's 9.5 m): within 15 m of the Mound's line through the tower, before or behind it (waverley-balmoral-w7's column), the pair keeps the old 2.4 m over the apex
  // wave 14 (F1, both frontage baselines 7f37b527: from wv-balmoral-east-end the pairs 3.6 m behind the wall were hidden by the gables or
  // showed as stubs, x 320-480 y 200-240 and x 700-930 y 270-320, MEASURED by projecting their copes to within 0-13 px over the apex;
  // R-wv2-a2: the stacks rise straight off the gables): the pair stands on the gable itself, its front 0.25 m behind the gable's face and
  // its back inside the gable's 2.6 m slab, its base from 2.5 m under the apex, so from the street it rises whole from the gable's head.
  // It fits inside the gable's top tier (2.9 m across, shafts 1.3 m wide), its copes 3.3 m over the apex, so the cans end under P+39.4
  // where the night roofline rule stops (waverley-night.ts BALMORAL_ROOFLINE; ASSUMED, R-wv2-a2), still 2.4 m
  // near the Mound's line (one behind the tower too: waverley-balmoral-w7 holds the whole column, hidden or not)
  // (the Mound's sight-line cap is taken at both ends of the pair, not only its axis: on the gable the pair's west shaft came into the
  // tower's column from the Mound, waverley-balmoral-w7)
  {const xz=(p:V3):[number,number]=>[p[0],p[2]],s0=pt(0,d-PAIR_BACK,0),[ex,,ez]=MOUND_EYE,tx=tower.centre[0]-ex,tz=tower.centre[1]-ez,dt=Math.hypot(tx,tz),dx=s0[0]-ex,dz=s0[2]-ez;
   const nearLine=Math.abs(dx*tz-dz*tx)/dt<15,ch=Math.min(apex+(nearLine?2.4:3.3),P+BALMORAL_W22_STACK.cope,...[-1.7,0,1.7].map(o=>roofCap(...xz(pt(o,d-PAIR_BACK,0)))-1.05)),y=Math.min(apex-2.5,wing?wing.yr-wing.k*1.45-.2:Infinity);
   if(ch>=apex+1.5){
    const sb=b.paint.count;
    obox(b.paint,[s0[0],(y+ch-1.8)/2,s0[2]],along,[0,1,0],n,[1.45,(ch-1.8-y)/2,STACK_DEEP+.05],stone);
     stacks.push([sb,b.paint.count]);// the pair's shared base, a stack too
     for(const o of [-.8,.8])chimney(pt(o,d-PAIR_BACK,0),along,n,ch,.65,[-.35,.35],y);}}
 }
 // the corner domes: the large one on the west (Waverley Steps) corner in R-wv2-b, a small turret on the North Bridge corner in R-wv2-a2
 const corner=(x:number,z:number)=>{let k=0;for(let i=1;i<roof.length;i++)if(Math.hypot(roof[i][0]-x,roof[i][1]-z)<Math.hypot(roof[k][0]-x,roof[k][1]-z))k=i;return k;};
 const west=insetRing(roof,3.4)[corner(22.3,-122.4)];
 // wave 5: the drum 2 m taller, so the dome still stands clear of the raised, steeper mansard (ASSUMED)
 // wave 12 (F1): the drum's top storey carries eight arched windows between pale pilasters under a moulded cornice, the dome is a taller
 // bell to a lantern of its own, its cap and finial (R-wv2-b; ASSUMED sizes, the radius kept inside the night shader's 3.7 m dome zone)
 const wy=P+L.westDome;
 prism(b.paint,west[0],west[1],3.3,top,wy,16,stone,0,false);
 revolve(b.paint,west[0],west[1],[[3.3,wy],[3.6,wy],[3.6,wy+.35],[3.4,wy+.35]],16,cornice);
 for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,nn:V3=[Math.cos(a),0,Math.sin(a)],t:V3=[-nn[2],0,nn[0]],r=3.3,c:Pt=[west[0]+nn[0]*r,west[1]+nn[2]*r];
  b.paint.poly(segHead(.32,.32).map(([x,y])=>[c[0]+t[0]*x*-1,wy-.55+y,c[1]+t[2]*x*-1] as V3).concat([[c[0]+t[0]*.32,wy-2.0,c[1]+t[2]*.32],[c[0]-t[0]*.32,wy-2.0,c[1]-t[2]*.32]] as V3[]),undefined,{normal:nn,color:pane});
  const q=Math.PI/4*i;prism(b.paint,west[0]+Math.cos(q)*3.3,west[1]+Math.sin(q)*3.3,.17,wy-2.4,wy,4,cornice,Math.PI/4,false);}
 revolve(b.paint,west[0],west[1],[[3.5,wy+.35],[3.5,wy+.6],[3.3,wy+1.4],[2.85,wy+2.4],[2.1,wy+3.3],[1.2,wy+3.9],[.55,wy+4.2]],16,lead);
 prism(b.paint,west[0],west[1],.55,wy+4.2,wy+5.0,8,stone,Math.PI/8,false);
 revolve(b.paint,west[0],west[1],[[0,wy+5.0],[.7,wy+5.0],[.6,wy+5.25],[.3,wy+5.5],[.1,wy+5.7],[0,wy+5.95]],8,lead,Math.PI/8);
 const ne=insetRing(roof,1.0)[corner(75.3,-138.5)];
 // wave 6 (F1; HES "polygonal turrets and ogee crown spires", R-wv2-a2): octagonal, not round, under an ogee cap (a bulb, a concave
 // waist, a finial), the same heights as before (the night rule's turret lamps are set to them)
 prism(b.paint,ne[0],ne[1],1.9,P+19,P+L.cornice+2,8,stone,Math.PI/8,false);
 // wave 18 (F1, both frontage baselines 7a84404b s2: from wv-balmoral-east-end, x 380-440 y 325-435, a plain faceted shaft with no windows
 // under a low pyramid; R-wv2-a2: the corner turret windowed on every storey under an ogee cap): a window on each outward face at the
 // fourth floor and the attic (NE_TURRET), and a tall ogee bell to a ball finial, within the night rule's 2.15 m turret envelope (the
 // shaft and its lamps keep their heights)
 neTurretWindows(b,ne,P,ring);
 // wave 43 (waverley-balmoral-w43.ts NE_CAP_W43): a slimmer pointed cap on the same heights
 revolve(b.paint,ne[0],ne[1],NE_CAP_W43.map(([r,y])=>[r,P+L.cornice+y] as [number,number]),8,lead,Math.PI/8);
 return {features,attic,corners:{west,ne},bayGables,oriels,reliefW46,stacks,splays,towerStacks:[] as {min:[number,number];max:[number,number]}[]};
}
