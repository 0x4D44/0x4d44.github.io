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
//  ashlar     the station's south retaining wall (waverley-south-wall.ts): buff sandstone in 0.45 m courses of 1.2 m blocks, staggered,
//             fine darker joints and a little tone in each block, and a 0.8 m pilaster every 7.2 m, painted with a lit and a shaded
//             edge (R-wv1-b2, b3: the buff coursed walls divided into bays). Sizes ASSUMED from R-wv1-b2.
//  coursing   the platform wall under the coper: weathered grey-brown sandstone (wave 6: was dark grey brick-like courses) in 0.36 m
//             courses of 0.9-1.5 m blocks, sooted towards the ballast, with the coper's shadow line along the top (R-wv1-b: the coursed
//             face and the dark band under the overhanging coper). u along the face, v down from the coper (metres); sizes ASSUMED from
//             R-wv1-b against the 0.915 m platform.
//  cladding   wave 6: the roof's gable and flank cladding seen from inside, vertical ribbed aluminium (R-wv1-a), seams every 0.3 m.
//  glazing    wave 6: the roof's glazing bars seen from below (R-wv1-b, b3), panes in the KX tint the milky material divides out, between grey bars.
import * as THREE from 'three';
import {rng} from './materials.ts';

export interface StationTextureSpec {tile:[number,number];px:[number,number]}
export const WAVERLEY_STATION_TEXTURES={
 cassettes:{tile:[2.4,.6],px:[256,64]},
 blister:{tile:[.4,.4],px:[96,96]},
 flags:{tile:[4.8,4.8],px:[512,512]},
 coursing:{tile:[3.6,1.2],px:[384,128]},
 glazing:{tile:[2.4,.6],px:[256,64]},
 cladding:{tile:[2.4,2.4],px:[128,128]},
 ashlar:{tile:[7.2,.9],px:[768,96]},
} as const satisfies Record<string,StationTextureSpec>;
export type StationTextureName=keyof typeof WAVERLEY_STATION_TEXTURES;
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
  g.fillStyle='#cfae3a';g.fillRect(0,0,w,h);
  const n=6,step=w/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=(i+.5)*step,y=(j+.5)*step,r=step*.28;
   g.fillStyle='#e6c955';g.beginPath();g.arc(x-1,y-1,r,0,Math.PI*2);g.fill();
   g.fillStyle='#9f8428';g.beginPath();g.arc(x+1,y+1,r*.85,0,Math.PI*.9);g.fill();
  }
 },
 flags(g,w,h){
  // Wave 6 (S3, the station baseline: "large square tiles, lighter and bluer than b2's long flags"): long narrow flags, 1.2 x 0.4 m, four
  // along by twelve across the tile, each course shifted a third of a flag; a pale grey, ASSUMED 132 +-7 with R-6 and B+6, which renders
  // near neutral, a shade warm (pass 1's R+5 B-7 rendered tan, R-B +30 in wv-platform-5-west, against R-wv1-b2's paving at about
  // 153,155,159 and R-wv1-b's at 141,142,132); joints 2 px (about 2 cm) and only about 16 levels darker, so the long lines
  // read along the platform and the pattern never turns to a grid at distance. A faint grain, no stains.
  const random=rng(4170),nu=4,nv=12,su=w/nu,sv=h/nv;
  for(let j=0;j<nv;j++)for(let i=-1;i<nu;i++){const x=i*su+((j%3)*su/3),t=132+Math.round((random()*2-1)*7);g.fillStyle=`rgb(${t-6},${t},${t+6})`;g.fillRect(x,j*sv,su,sv);}
  for(let k=0;k<1400;k++){const t=random()<.5?0:255;g.fillStyle=`rgba(${t},${t},${t},0.05)`;g.fillRect(random()*w,random()*h,1,1);}
  g.strokeStyle='rgb(110,116,122)';g.lineWidth=2;
  for(let j=0;j<=nv;j++){g.beginPath();g.moveTo(0,j*sv);g.lineTo(w,j*sv);g.stroke();}
  for(let j=0;j<nv;j++)for(let i=0;i<=nu;i++){const x=i*su+((j%3)*su/3);g.beginPath();g.moveTo(x,j*sv);g.lineTo(x,(j+1)*sv);g.stroke();}
 },
 ashlar(g,w,h){
  // Six 1.2 m blocks a course across the 7.2 m tile, two courses; then the pilaster, 0.8 m, on the tile's left edge.
  const random=rng(7310),rows=2,cols=6,ch=h/rows,cw=w/cols,pw=w*.8/7.2;
  g.fillStyle='#8f8675';g.fillRect(0,0,w,h);
  for(let r=0;r<rows;r++)for(let c=-1;c<=cols;c++){const x=c*cw+(r%2?cw/2:0),t=random()*14-7;
   g.fillStyle=`rgb(${Math.round(176+t)},${Math.round(168+t)},${Math.round(152+t)})`;g.fillRect(x+1.5,r*ch+1.5,cw-3,ch-3);
   g.fillStyle='rgba(120,110,95,0.10)';g.fillRect(x+1.5,r*ch+ch*.6,cw-3,ch*.4-1.5);}
  g.fillStyle='#bdb39d';g.fillRect(0,0,pw,h);g.fillStyle='#d2c9b4';g.fillRect(0,0,3,h);g.fillStyle='#6f6656';g.fillRect(pw-4,0,4,h);
  g.fillStyle='rgba(60,52,40,0.35)';g.fillRect(pw,0,6,h);
  g.fillStyle='#9a917f';for(let r=0;r<=rows;r++)g.fillRect(0,r*ch-1,pw,2);
 },
 coursing(g,w,h){
  // Wave 6 (S3, the station baseline: "uniform dark brick" where R-wv1-b shows a weathered stone face): v = 0 (the canvas's bottom row,
  // flipY) is the coper's underside. The shadow band, then three courses of squared rubble-faced sandstone, 0.36 m tall, of blocks 0.9 to
  // 1.5 m long, a grey-brown, each block its own tone and a little lighter at its top edge (the light from above); dark mortar joints;
  // then soot from the trains darkening the face towards the ballast (the canvas's top) and a few damp streaks down from the coper.
  // Tones ASSUMED, read off R-wv1-b's left platform wall (mid grey-brown, darker low down); sizes ASSUMED against the 0.915 m platform.
  const random=rng(5150),mh=h/1.2,course=.36*mh,shadow=.1*mh,px=w/3.6;
  g.fillStyle='#3a342d';g.fillRect(0,0,w,h);
  for(let c=0;c<3;c++){const top=h-shadow-(c+1)*course;let x=-random()*px;
   while(x<w){const len=(.9+random()*.6)*px,t=random(),r=100+Math.floor(t*26),gg=95+Math.floor(t*22),b=87+Math.floor(t*18);
    g.fillStyle=`rgb(${r},${gg},${b})`;g.fillRect(x+1.5,top+1.5,len-3,course-3);
    g.fillStyle='rgba(255,246,228,0.10)';g.fillRect(x+1.5,top+1.5,len-3,3);
    g.fillStyle='rgba(30,26,22,0.16)';g.fillRect(x+1.5,top+course-5,len-3,3.5);
    x+=len;}}
  // Soot rising from the ballast (the canvas's top rows are the foot of the wall).
  const soot=g.createLinearGradient(0,0,0,h*.75);soot.addColorStop(0,'rgba(22,20,18,0.78)');soot.addColorStop(.45,'rgba(26,23,20,0.32)');soot.addColorStop(1,'rgba(30,26,22,0)');
  g.fillStyle=soot;g.fillRect(0,0,w,h*.75);
  for(let k=0;k<12;k++){const x=random()*w,sw=2+random()*5;g.fillStyle=`rgba(24,22,20,${(.10+random()*.14).toFixed(2)})`;const len=h*(.3+random()*.5);g.fillRect(x,h-len,sw,len);} // damp streaks from the coper down
  const grad=g.createLinearGradient(0,h,0,h-shadow*2.2);grad.addColorStop(0,'rgba(12,10,9,1)');grad.addColorStop(.5,'rgba(12,10,9,0.85)');grad.addColorStop(1,'rgba(20,17,15,0)');
  g.fillStyle=grad;g.fillRect(0,h-shadow*2.2,w,shadow*2.2);
 },
 cladding(g,w,h){
  // Wave 6: the roof's gable and flank cladding (R-wv1-a: vertical aluminium cladding closes each ridge), u along the edge, v up (metres):
  // standing seams every 0.3 m, each a lit edge and a shadow, on a pale aluminium a little darker towards its foot. ASSUMED sizes and tones.
  const grad=g.createLinearGradient(0,h,0,0);grad.addColorStop(0,'#8e9398');grad.addColorStop(1,'#b9bec2');g.fillStyle=grad;g.fillRect(0,0,w,h);
  const n=8,sw=w/n;
  for(let i=0;i<n;i++){const x=i*sw;g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(x,0,2,h);g.fillStyle='rgba(40,44,48,0.45)';g.fillRect(x+2,0,2,h);g.fillStyle='rgba(40,44,48,0.12)';g.fillRect(x+sw*.55,0,sw*.45,h);}
 },
 glazing(g,w,h){
  // Wave 6 (S2, two scorers running: "the mesh is much sparser than b3's"): the cassette glazing seen from below (R-wv1-b, b3: a close
  // grid of glazing bars under the glass). The panes the KX pane's tint (below), the bars a light steel grey with a darker
  // shadowed edge: the long bar up the slope every 0.6 m (across this tile's v), a transom every 1.2 m up the slope (u), the cassette
  // module of `cassettes` (u up the slope, v across it, metres). Bar widths ASSUMED, about 5 and 4 cm.
  // Every shade carries the KX pane's blue tint (materials.ts paintShedGlass, 178,208,230), which the milky material divides out
  // (waverley-roof.ts WAVERLEY_GLAZING_MILK), so the pane comes out neutral as before and the bars a neutral grey (pass 1 painted the
  // panes white, and the glass went pink).
  const tint=(k:number):string=>`rgb(${Math.round(178*k)},${Math.round(208*k)},${Math.round(230*k)})`;
  g.fillStyle=tint(1);g.fillRect(0,0,w,h);
  const bar=Math.max(3,Math.round(h*.085)),tr=Math.max(3,Math.round(w*.018));
  g.fillStyle=tint(.7);g.fillRect(0,0,w,bar);g.fillRect(0,0,tr,h);g.fillRect(w/2,0,tr,h);
  g.fillStyle=tint(.52);g.fillRect(0,bar,w,1);g.fillRect(tr,0,1,h);g.fillRect(w/2+tr,0,1,h);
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
