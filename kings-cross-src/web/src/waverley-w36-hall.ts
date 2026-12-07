// Wave 36, S5 (station baselines a0968d69 s1/s2, both scorers, wv-booking-hall): the booking hall's day light round its globes, and
// its windows' panes. Everything here is ASSUMED, set against R-wv1-c / c2 and the captures.
import {bookingHallLamps,WAVERLEY_HALL} from './waverley-booking-hall.ts';

const glsl=(n:number):string=>`(${n.toFixed(3)})`;

/** Gap 1 (both scorers: "by day the globes light nothing around them, and the coffers are near black", x 0-380 and 900-1280, y 60-560):
 *  by day each of the 16 lit globes round the dome compartment (bookingHallLamps) throws warm light on the timber round it - the
 *  coffers, beams and soffits over `from` m above the floor - a Gaussian in 3-D `sigma` m wide about the globe, `gain` over the paint
 *  (`grey` of it neutral, as wave 34's fill, so the wood lightens more than it reddens) in a warm lamp white `colour`. So the ceiling
 *  is graded: lit near each globe, falling to wave 34's dark fill between them. It goes with the daylight (1 - the night level): after
 *  dark wave 32's pools (waverley-night.ts w32HallCeiling) carry it. Not on the globes themselves. ASSUMED. */
export const WAVERLEY_W36_HALL_DAY={from:5.8,sigma:1.15,gain:.42,grey:.35,colour:[1,.84,.62] as const} as const;
/** The globes' centres (x, y, z) in world space, for a hall whose floor is at world y `floor`. */
export function w36GlobeCentres(floor:number):[number,number,number][]{
 const H=WAVERLEY_HALL,y=floor+H.height-H.beamDepth-.04-H.lampDrop-H.globeRadius;
 return bookingHallLamps().map(([x,z])=>[x,y,z]);
}
/** The day pools' GLSL, appended to the hall room's patch (waverley-night.ts, after w34HallDay). */
export function w36HallDay(floor:number):string{
 const D=WAVERLEY_W36_HALL_DAY,k=glsl(1/(2*D.sigma*D.sigma));
 const near=w36GlobeCentres(floor).map(([x,y,z])=>{const d=`(vStationLampWorld-vec3(${glsl(x)},${glsl(y)},${glsl(z)}))`;return `exp(-dot(${d},${d})*${k})`;}).join('+');
 return `
// waverley-w36-hall-day-begin
{
float w36Day = (1.0-uStationLampLevel)*(1.0-step(0.75,diffuseColor.r))*step(${glsl(floor+D.from)},vStationLampWorld.y);
float w36Near = min(1.0,${near});
vec3 w36Paint = mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))),${glsl(D.grey)});
totalEmissiveRadiance += w36Day*w36Near*${glsl(D.gain)}*vec3(${D.colour.map(glsl).join(',')})*w36Paint;
}
// waverley-w36-hall-day-end`;
}

/** Gap 3 (both scorers: "walls are plain panels with flat grey windows, dead black at night", x 190-1090, y 660-800; R-wv1-c's lower
 *  windows MEASURED in memory as panes from about 8 to 65 luma, warm, against the capture's even 66): each pane of the dim window
 *  (the atlas's third cell) a tone of its own, `tones` x the glass's paint as seen, picked per pane by a fixed hash, so the sash reads
 *  as many panes catching different light, none lighter than the glass's paint (`tones` at most 1). After dark the windows glow
 *  `night` (was WAVERLEY_HALL_NIGHT.window, 0.04: the room's light caught in the glass) - night program only. ASSUMED. */
export const WAVERLEY_W36_WINDOW={tones:[1,.62,.84,.5,.94,.72] as const,night:.34} as const;
/** The tone of pane (column c, row r) of the dim window, from WAVERLEY_W36_WINDOW.tones. */
export function w36PaneTone(c:number,r:number):number{const T=WAVERLEY_W36_WINDOW.tones;return T[(c*7+r*3+((c*r)%4))%T.length]!;}
/** A CSS colour `css` (#rrggbb) scaled by `k` as seen. */
export function w36Scale(css:string,k:number):string{const n=parseInt(css.slice(1),16);return '#'+[16,8,0].map(s=>Math.round(((n>>s)&255)*k).toString(16).padStart(2,'0')).join('');}
