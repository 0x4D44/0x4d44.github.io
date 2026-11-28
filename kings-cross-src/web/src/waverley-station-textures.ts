// W1 station: the element's own canvas textures (procedural, no image assets; each canvas is at most 512 px). In Node, where there is no
// document, each is null and its material keeps its plain colour, as materials.ts `texture` does.
//  cassettes  the roof's aluminium glazing cassettes seen from above (HES LB30270: "aluminium cassette system with laminated glass"):
//             grey-silver panes between bright bars, as R-wv1-a and R-wv1-a3 show. Module 2.4 m up the slope by 0.6 m across it, ASSUMED
//             (about 28,000 panes over 34,000 m2 is 1.2 m2 a pane, Network Rail 2011; 2.4 x 0.6 = 1.44 m2 is the nearest even split).
//  blister    the platform-edge warning strip: buff-yellow with raised dots (DfT, Guidance on the use of tactile paving surfaces: blister
//             paving, dots in a square grid at about 66 mm); R-wv1-b and R-wv1-b2.
//  flags      the platform paving: smooth light-grey slabs 0.6 m square, a little varied in tone, fine pale joints, no stains (R-wv1-b,
//             R-wv1-b2: pale, even slabs; 600 mm flag ASSUMED). Round 5 took out the round stain blobs, which repeated down the platform.
//  coursing   the platform wall under the coper: dark grey-brown weathered sandstone in 0.3 m courses of 0.9 m blocks, staggered, with the coper's
//             shadow line along the top (R-wv1-b: the coursed face and the dark band under the overhanging coper). u along the face, v down
//             from the coper (metres); course and block sizes ASSUMED from R-wv1-b against the 0.915 m platform.
import * as THREE from 'three';
import {rng} from './materials.ts';

export interface StationTextureSpec {tile:[number,number];px:[number,number]}
export const WAVERLEY_STATION_TEXTURES={
 cassettes:{tile:[2.4,.6],px:[256,64]},
 blister:{tile:[.4,.4],px:[96,96]},
 flags:{tile:[2.4,2.4],px:[256,256]},
 coursing:{tile:[1.8,1.2],px:[192,128]},
} as const satisfies Record<string,StationTextureSpec>;
export type StationTextureName=keyof typeof WAVERLEY_STATION_TEXTURES;
type Ctx=CanvasRenderingContext2D;
const PAINT:Record<StationTextureName,(g:Ctx,w:number,h:number)=>void>={
 cassettes(g,w,h){
  // u runs up the slope (x), v across it (z): mid-grey panes with a soft sheen (R-wv1-a: grey on grey, the shaded slope darker), paler bars.
  const grad=g.createLinearGradient(0,0,w,0);grad.addColorStop(0,'#6f7478');grad.addColorStop(.5,'#83888c');grad.addColorStop(1,'#73787c');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  // The bars are kept close to the panes in tone: brighter bars alias to salt-and-pepper speckle at overview distance (round 1 score).
  g.fillStyle='#a9adb0';g.fillRect(0,0,w,Math.max(2,h*.09));g.fillRect(0,0,Math.max(3,w*.02),h);
  g.fillStyle='#62676b';g.fillRect(0,h*.09,w,1);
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
  // Light-grey slabs of slightly varied tone with a faint fine grain (R-wv1-b, b2), four to the 2.4 m tile, thin pale-grey joints.
  const random=rng(4170),n=4,s=w/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const t=192+Math.floor(random()*14);g.fillStyle=`rgb(${t},${t},${t-3})`;g.fillRect(i*s,j*s,s,s);}
  for(let k=0;k<900;k++){const t=random()<.5?0:255;g.fillStyle=`rgba(${t},${t},${t},0.05)`;g.fillRect(random()*w,random()*h,1,1);}
  g.strokeStyle='#adaeac';g.lineWidth=1;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,h);g.stroke();g.beginPath();g.moveTo(0,i*s);g.lineTo(w,i*s);g.stroke();}
 },
 coursing(g,w,h){
  // v = 0 (the canvas's bottom row, flipY) is the coper's underside: the shadow band first, then four 0.3 m courses of staggered 0.9 m
  // blocks, each a little varied in tone, with dark recessed joints.
  const random=rng(5150),mh=h/1.2,course=.3*mh,block=w/2,shadow=.07*mh;
  g.fillStyle='#3e3b37';g.fillRect(0,0,w,h);
  for(let c=0;c<4;c++){const top=h-shadow-(c+1)*course;
   for(let b=-1;b<3;b++){const x=b*block+(c%2?block/2:0),t=random();g.fillStyle=`rgb(${84+Math.floor(t*18)},${80+Math.floor(t*16)},${74+Math.floor(t*14)})`;g.fillRect(x+1.5,top+1.5,block-3,course-3);}}
  const grad=g.createLinearGradient(0,h,0,h-shadow*2.2);grad.addColorStop(0,'rgba(20,17,15,0.95)');grad.addColorStop(.45,'rgba(20,17,15,0.75)');grad.addColorStop(1,'rgba(20,17,15,0)');
  g.fillStyle=grad;g.fillRect(0,h-shadow*2.2,w,shadow*2.2);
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
