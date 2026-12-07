// Wave 34, S4 (station baselines dc25aa63, both scorers: "the kiosk and huts are plain boxes", wv-roof-underside x 15-195, y 455-590 and
// x 362-455, y 480-540; "b has a glazed blue-framed office with a lamp and signs"): painted fronts on the kiosks and platform offices, one
// atlas and one draw. Each kiosk's long sides a lit shopfront (blue frame, stocked shelves, a counter) and its ends a glazed door under a
// sign; each office's long sides blue-framed glazing with pale blinds (R-wv1-b's office), its ends a glazed door under a navy sign, and a
// wall lantern on its west end. Generic lettering, no brand. Sizes and shades ASSUMED, read off R-wv1-b.
// Wave 38 (WAVERLEY_W38_FRONTS): no lettering; dark glass with a faint room by day, lit from inside after dark; green frames; the kiosks'
// doors are real openings and their bars real (waverley-furniture.ts WAVERLEY_W38_KIOSK), so their ends carry no painted door.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch} from './materials.ts';
import type {V3} from './materials.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {WAVERLEY_FURNITURE,WAVERLEY_W12_KIOSK,WAVERLEY_W32_KIOSK,WAVERLEY_W38_KIOSK} from './waverley-furniture.ts';
import {WAVERLEY_STRUCTURE} from './waverley-station-structure.ts';
import {w36SetBack,WAVERLEY_W36_KIOSKS} from './waverley-w36-kiosks.ts';

/** `cells` are the atlas's rectangles [x, y, w, h] in canvas px. Sizes in m: `front` an office's glazing
 *  [sill, head]; `end` an office end's [width, head, how far right of the middle it stands as you face it, clear of the column on the
 *  platform's middle line]; `lamp` the lantern's [width, foot, head, how far right]. `glow` is the warm tint the paint shines at, so the
 *  fronts read lit in the shade and after dark, `lantern` the lanterns' glass. */
export const WAVERLEY_W34_FRONTS={px:[1024,1024],cells:{shop:[0,0,512,440],door:[520,0,230,440],end:[760,0,180,440],lamp:[950,0,64,96],front:[0,450,1024,200],
  // wave 36 (waverley-w36-kiosks.ts): two posters in their cases, a cabinet's door face, and the cases' and cabinets' plain edges
  poster:[0,660,170,364],poster2:[180,660,170,364],cabinet:[360,660,250,352],caseEdge:[620,660,16,16],cabinetEdge:[640,660,16,16]},
 front:[.75,2.4],end:[.95,2.6,.62],lamp:[.28,2.05,2.5,1.29],glow:'#7a6a4c',lantern:'#d2b075'} as const;
type Cell=keyof typeof WAVERLEY_W34_FRONTS.cells;
/** A cell's (u0, v0, u1, v1), half a pixel in. */
export function w34FrontUV(c:Cell):[number,number,number,number]{
 const [W,H]=WAVERLEY_W34_FRONTS.px,[x,y,w,h]=WAVERLEY_W34_FRONTS.cells[c];
 return [(x+.5)/W,1-(y+h-.5)/H,(x+w-.5)/W,1-(y+.5)/H];
}
type Box={x:number;z:number;rotY:number;length:number};
export function waverleyW34Fronts(kiosks:readonly Box[],offices:readonly Box[]):Batch{
 const T=WAVERLEY_W34_FRONTS,F=WAVERLEY_FURNITURE,S=WAVERLEY_STRUCTURE,K=WAVERLEY_W12_KIOSK,b=new Batch(),deck=WAVERLEY_LEVELS.platform;
 for(const [list,office]of [[kiosks,false],[offices,true]] as const)for(const o of list){
  const along=o.rotY+Math.PI/2,ax=Math.cos(along),az=-Math.sin(along),D=office?S.buildingDepth:F.kioskDepth;
  // a face w wide from y0 to y1, its middle (u along, v across), looking out along m; u of the map runs to the viewer's right
  const face=(u:number,v:number,m:Pt,w:number,y0:number,y1:number,c:Cell):void=>{
   const x=o.x+ax*u-az*v,z=o.z+az*u+ax*v,rx=m[1]*w/2,rz=-m[0]*w/2,[u0,v0,u1,v1]=w34FrontUV(c),P=(k:number,y:number):V3=>[x+k*rx,deck+y,z+k*rz];
   b.poly([P(-1,y0),P(1,y0),P(1,y1),P(-1,y1)],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],{facing:[m[0],0,m[1]]});};
  for(const sg of [-1,1]){
   const side:Pt=[-az*sg,ax*sg],end:Pt=[ax*sg,az*sg];
   if(office){
    face(S.doorBay/2,sg*(w36SetBack(true)+WAVERLEY_W36_KIOSKS.front),side,o.length-S.doorBay-.4,T.front[0],T.front[1],'front');// wave 36: on the set-back face
    face(sg*(o.length/2+.04),-sg*T.end[2],end,T.end[0],.02,T.end[1],'end');
   }else{
    face(0,sg*(w36SetBack(false)+WAVERLEY_W36_KIOSKS.front),side,o.length-2*K.pier,K.stall+WAVERLEY_W32_KIOSK.ledge[1],K.head,'shop');// wave 36: on the set-back face
    // wave 38 pass 2: the door's leaf, set back in its opening (waverley-furniture.ts WAVERLEY_W38_KIOSK), from the deck to its rail
    {const [dw,,rd]=WAVERLEY_W38_KIOSK.door;face(sg*(o.length/2-rd),0,end,dw,.002,WAVERLEY_W38_KIOSK.leaf[2],'door');}
   }
  }
  if(office){const [w,y0,y1,v]=T.lamp,u=-o.length/2;
   face(u-w,v,[-ax,-az],w,y0,y1,'lamp');for(const sg of [-1,1])face(u-w/2,v+sg*w/2,[-az*sg,ax*sg],w,y0,y1,'lamp');}
 }
 return b;
}
type FrontMaps={paint:THREE.CanvasTexture;glow:THREE.CanvasTexture;night:THREE.CanvasTexture};
let cache:FrontMaps|null|undefined;
/** Wave 38, S4 (station baselines 37a7706a, both scorers: "kiosks and offices are boxes with printed fronts", wv-roof-underside x 15-195,
 *  y 455-590): the glass dark by day with a faint room behind it (R-wv1-b MEASURED, its office's clear lights ~0.4 of the wall's luma,
 *  its blinded lights about the wall's), no lettering anywhere, the frames and fascias in the station's green; after dark the glass lit
 *  from inside (`night`), graded from a bright ceiling to a dimmer floor, under clipping. `glass` [top, bottom] the day glass, `lit` [top,
 *  bottom] the night glass (sRGB), `frame` the green. ASSUMED tones. */
export const WAVERLEY_W38_FRONTS={glass:['#5b6567','#3d474b'] as const,lit:['#d2b27c','#8c6e46'] as const,frame:'#2c5a3f',fascia:'#24493a',
 /** the night glass's top (its brightest channel, linear), the lamps' strips over it at half strength: lit, kept under clipping */
 litMax:.7} as const;
/** The atlas, its glow (the paint tinted warm and dim, the lanterns' glass bright) and its night map (wave 38: the glass lit from inside,
 *  black elsewhere; waverley-night.ts adds it after dark); null in Node. */
export function w34FrontTextures():FrontMaps|null{
 if(cache!==undefined)return cache;cache=null;
 if(typeof document==='undefined')return cache;
 const T=WAVERLEY_W34_FRONTS,W=WAVERLEY_W38_FRONTS,c=document.createElement('canvas'),n=document.createElement('canvas');[c.width,c.height]=T.px;[n.width,n.height]=T.px;
 const g0=c.getContext('2d'),gn=n.getContext('2d');if(!g0||!gn)return cache;let g=g0;
 const T36=WAVERLEY_W36_KIOSKS.paint,R=(f:string|CanvasGradient,x:number,y:number,w:number,h:number):void=>{g.fillStyle=f;g.fillRect(x,y,w,h);};
 const cell=(k:Cell,paint:(w:number,h:number)=>void):void=>{const [x,y,w,h]=T.cells[k];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore();};
 const grad=(y0:number,y1:number,a:string,b:string):CanvasGradient=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q;};
 // A light of glass x,y,w,h: by day dark, the room behind it faint (a ceiling lamp, shelves or desks, a counter); lit after dark. `room`
 // the interior: 'shop' rows of goods, 'office' a desk band and a back-wall door, 'top' a transom light (the lamps only).
 const light=(lit:boolean,x:number,y:number,w:number,h:number,room:'shop'|'office'|'top'):void=>{
  const [a,b]=lit?W.lit:W.glass;R(grad(y,y+h,a,b),x,y,w,h);
  g.globalAlpha=lit?.55:.22;
  if(room==='top'){for(let q=x+w*.12;q<x+w-20;q+=w*.42)R(lit?'#f4dfad':'#8a8a7e',q,y+h*.45,w*.26,Math.max(4,h*.12));}
  else if(room==='shop'){const goods=['#8f4a3c','#a98b4e','#c9c2b0','#55735f','#5c7390','#77566a'];
   for(let r=0;r<3;r++){const yy=y+h*(.1+r*.24);for(let i=0;x+6+i*22<x+w;i++)R(goods[(i*5+r*3+(i*i)%4)%6]!,x+6+i*22,yy+(i*7+r*5)%10,16,h*.14-(i*7+r*5)%10);R(lit?'#3c2e1e':'#262a2b',x,yy+h*.14,w,4);}
   g.globalAlpha=lit?.8:.5;R(lit?'#4a3a28':'#2b3133',x,y+h*.8,w,h*.2);}
  else{R(lit?'#f6e7b8':'#7d7e74',x+w*.2,y+4,w*.6,5);g.globalAlpha=lit?.75:.45;R(lit?'#3e3426':'#2a3032',x,y+h*.72,w,h*.28);R(lit?'#6a5a40':'#384043',x+w*.55,y+h*.25,w*.2,h*.47);}
  g.globalAlpha=lit?0:.09;g.fillStyle='#e6eef2';g.beginPath();g.moveTo(x+w*.15,y);g.lineTo(x+w*.45,y);g.lineTo(x+w*.1,y+h);g.lineTo(x-w*.2,y+h);g.fill();g.globalAlpha=1;};
 // A bar of the frame: the green by day (a lit edge on its left, its shadow on the glass to its right, so it reads standing proud), black
 // after dark (the lit glass shows round it).
 const bar=(lit:boolean,x:number,y:number,w:number,h:number):void=>{if(lit){R('#000',x,y,w,h);return;}R(W.frame,x,y,w,h);if(w<h){R('#4f7c61',x,y,3,h);g.globalAlpha=.35;R('#000',x+w,y,6,h);g.globalAlpha=1;}};
 for(const lit of [false,true]){
  g=lit?gn:g0;if(lit)R('#000',0,0,T.px[0],T.px[1]);
  // the shopfront (WAVERLEY_W12_KIOSK, 0.53 m to 2.25 m; 256 px a metre): the transom lights over the transom at 1.85 m, three lights
  // below; the mullions and the transom stand in front (waverley-furniture.ts W38_KIOSK), the painted bars are their shadows' ground
  cell('shop',(w,h)=>{const t=102,f=8;
   light(lit,0,0,w,t,'top');light(lit,0,t,w,h-t,'shop');
   for(const x of [w/3,2*w/3])bar(lit,x-9,0,18,h);bar(lit,0,t-9,w,18);bar(lit,0,0,w,f);bar(lit,0,h-f,w,f);bar(lit,0,0,f,h);bar(lit,w-f,0,f,h);});
  // wave 38 pass 2 (w38 office p1 cmp score: "the leaf a blank slab, its glass dark at night"): a kiosk's door, 0.9 m by 1.78 m (247 px a
  // metre): green stiles and rails, a glazed light (the side windows' dark glass and room, lit at night like them), a lock rail with a
  // handle bar, a fielded panel and a kick plate (R-wv1-b's framed glazed doors)
  cell('door',(w,h)=>{const s=26,[p1,g1,r1]=WAVERLEY_W38_KIOSK.leaf,y=(m:number)=>(r1-m)*h/r1,gt=y(g1),gb=y(p1)-30;
   if(!lit){R('#3f7356',0,0,w,h);R('#4f8466',0,0,4,h);R('#2c5a3f',w-4,0,4,h);}
   light(lit,s,gt,w-2*s,gb-gt,'shop');
   // pass 2b (own p2 capture: the door's lit glass mean 183 against the side lights' 124, wv-roof-underside x 52-85, y 505-540): the
   // night glass a shade dimmer, as the side lights read (the end face takes more of the lamps' fill)
   if(lit){g.globalAlpha=.3;R('#000',s,gt,w-2*s,gb-gt);g.globalAlpha=1;}
   if(!lit){g.globalAlpha=.35;R('#000',s,gt,w-2*s,5);R('#000',s,gt,5,gb-gt);g.globalAlpha=1;
    const pt=gb+30,pb=h-26;R('#335f47',s,pt,w-2*s,pb-pt-6);R('#5a8d70',s,pt,w-2*s,3);R('#5a8d70',s,pt,3,pb-pt-6);R('#24493a',s+12,pt+12,w-2*s-24,pb-pt-30);R('#46795b',s+16,pt+16,w-2*s-32,pb-pt-38);
    R('#4a4f53',0,h-26,w,26);R('#6b7175',0,h-26,w,3);
    R('#1d2a24',w-54,gb-70,12,150);R('#d4d7d9',w-58,gb-74,8,150);R('#9ea4a8',w-52,gb-74,2,150);}});
  // an office's end: a plain green fascia panel (no lettering) over a green door, glazed
  cell('end',(w,h)=>{
   if(!lit){R(W.frame,0,0,w,h);R(W.fascia,0,0,w,88);R('#2f5a45',8,8,w-16,72);R(W.fascia,14,14,w-28,60);R(W.fascia,24,316,w-48,100);R('#c9ccd0',w-20,236,8,56);}
   light(lit,24,108,w-48,180,'top');bar(lit,w/2-5,108,10,180);});
  // an office's long side: seven lights under transom lights (R-wv1-b), green bars; blinds part-drawn in two lights
  cell('front',(w,h)=>{const k=7,p=w/k;
   for(let i=0;i<k;i++){const x=i*p;light(lit,x,12,p,30,'top');light(lit,x,56,p,h-70,'office');
    const bw=[0,0,1,0,0,.55,0][i]!;if(bw){R(lit?'#cfc495':'#aab497',x,56,p,(h-70)*bw);for(let q=x;q<x+p;q+=12)R(lit?'#a99f74':'#8e9a7e',q,56,3,(h-70)*bw);}}
   bar(lit,0,0,w,12);bar(lit,0,42,w,14);bar(lit,0,h-14,w,14);for(let i=0;i<=k;i++)bar(lit,Math.min(w-18,Math.max(0,i*p-9)),0,18,h);});
 }
 g=g0;
 // wave 36: a poster case (dark green frame and base, a lit poster of plain blocks, no lettering) and a grey cabinet (two doors, louvres,
 // a yellow warning plate), and their edges
 const poster=(k:Cell,a:string,b2:string,c3:string):void=>cell(k,(w,h)=>{
  R(T36.frame,0,0,w,h);const y0=16,y1=h-70;R('#f1ece0',12,y0,w-24,y1-y0);
  const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,a);gr.addColorStop(1,b2);R(gr,16,y0+4,w-32,(y1-y0)*.62);
  R(c3,16,y0+4+(y1-y0)*.62,w-32,(y1-y0)*.38-8);R('#f1ece0',28,y0+(y1-y0)*.7,w-56,10);R('#f1ece0',28,y0+(y1-y0)*.78,(w-56)*.7,8);
  g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(w*.55,y0+(y1-y0)*.3,w*.22,(y1-y0)*.14,0,0,Math.PI*2);g.fill();
  R('#56625c',0,y1+8,w,6);R(T36.base,0,h-48,w,48);});
 poster('poster','#2f6f9a','#8fb8cf','#b3462f');poster('poster2','#c99a2e','#e8d7a0','#2d5a40');
 cell('cabinet',(w,h)=>{
  R('#8d9499',0,0,w,h);R('#7b8287',0,0,w,10);R('#6d7378',0,h-16,w,16);R('#5d6469',w/2-2,14,4,h-34);
  for(const x0 of [14,w/2+10]){g.strokeStyle='#6a7176';g.lineWidth=3;g.strokeRect(x0,18,w/2-24,h-42);for(let y=40;y<96;y+=10)R('#62696e',x0+16,y,w/2-56,4);R('#3f4448',x0+w/2-40,h/2-20,6,40);}
  R('#d9b52a',w/2+30,h-110,48,34);R('#1d1d1d',w/2+36,h-104,36,4);R('#1d1d1d',w/2+50,h-96,8,14);});
 cell('caseEdge',(w,h)=>R(T36.frame,0,0,w,h));cell('cabinetEdge',(w,h)=>R('#7f868b',0,0,w,h));
 cell('lamp',(w,h)=>{R('#fff3cf',0,0,w,h);R('#1d2022',0,0,w,8);R('#1d2022',0,h-8,w,8);R('#1d2022',0,0,6,h);R('#1d2022',w-6,0,6,h);});
 const e=document.createElement('canvas');[e.width,e.height]=T.px;const ge=e.getContext('2d');if(!ge)return cache;
 ge.drawImage(c,0,0);ge.globalCompositeOperation='multiply';ge.fillStyle=T.glow;ge.fillRect(0,0,e.width,e.height);ge.globalCompositeOperation='source-over';
 {const [x,y,w,h]=T.cells.lamp;ge.fillStyle=T.lantern;ge.fillRect(x+6,y+8,w-12,h-16);}
 // wave 36: the cases and cabinets keep the fronts' glow like the kiosks, so a face turned from the light stays a shaded dark grey, not
 // black (w36 kiosks p1 cmp score: the frames read RGB ~(0,2,1), wv-footbridge-p11 x 652-659, y 455-540)
 const tex=(k:HTMLCanvasElement):THREE.CanvasTexture=>{const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
 cache={paint:tex(c),glow:tex(e),night:tex(n)};return cache;
}
export function w34FrontMaterial():THREE.MeshLambertMaterial{
 const t=w34FrontTextures();return new THREE.MeshLambertMaterial({map:t?.paint??null,color:t?0xffffff:0x56707c,emissive:t?0xffffff:0x000000,emissiveMap:t?.glow??null});
}
/** Wave 38: after dark the fronts' program adds the night map at the night level (`level`), the glass lit from inside; by day its program
 *  is unchanged. Returns the undo. */
export function w38FrontsNight(m:THREE.MeshLambertMaterial,level:THREE.IUniform<number>,night:()=>boolean,map:THREE.Texture|undefined=w34FrontTextures()?.night):(()=>void)|undefined{
 if(!map||!m.emissiveMap)return undefined;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey,u={value:map};
 m.onBeforeCompile=(shader,renderer)=>{
  before.call(m,shader,renderer);if(!night())return;
  shader.uniforms.uW38FrontLevel=level;shader.uniforms.uW38FrontNight=u;
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uW38FrontLevel;\nuniform sampler2D uW38FrontNight;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += uW38FrontLevel * texture2D( uW38FrontNight, vEmissiveMapUv ).rgb;');
 };
 m.customProgramCacheKey=()=>key.call(m)+(night()?'-w38-fronts-night':'');m.needsUpdate=true;
 return ()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key;m.needsUpdate=true;};
}
