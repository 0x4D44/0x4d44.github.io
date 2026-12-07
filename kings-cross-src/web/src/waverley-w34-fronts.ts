// Wave 34, S4 (station baselines dc25aa63, both scorers: "the kiosk and huts are plain boxes", wv-roof-underside x 15-195, y 455-590 and
// x 362-455, y 480-540; "b has a glazed blue-framed office with a lamp and signs"): painted fronts on the kiosks and platform offices, one
// atlas and one draw. Each kiosk's long sides a lit shopfront (blue frame, stocked shelves, a counter) and its ends a glazed door under a
// sign; each office's long sides blue-framed glazing with pale blinds (R-wv1-b's office), its ends a glazed door under a navy sign, and a
// wall lantern on its west end. Generic lettering, no brand. Sizes and shades ASSUMED, read off R-wv1-b.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {Batch} from './materials.ts';
import type {V3} from './materials.ts';
import {WAVERLEY_LEVELS} from './waverley-mesh.ts';
import {WAVERLEY_FURNITURE,WAVERLEY_W12_KIOSK,WAVERLEY_W32_KIOSK} from './waverley-furniture.ts';
import {WAVERLEY_STRUCTURE} from './waverley-station-structure.ts';
import {w36SetBack,WAVERLEY_W36_KIOSKS} from './waverley-w36-kiosks.ts';

/** `cells` are the atlas's rectangles [x, y, w, h] in canvas px. Sizes in m: `door` a kiosk end's [width, head]; `front` an office's glazing
 *  [sill, head]; `end` an office end's [width, head, how far right of the middle it stands as you face it, clear of the column on the
 *  platform's middle line]; `lamp` the lantern's [width, foot, head, how far right]. `glow` is the warm tint the paint shines at, so the
 *  fronts read lit in the shade and after dark, `lantern` the lanterns' glass. */
export const WAVERLEY_W34_FRONTS={px:[1024,1024],cells:{shop:[0,0,512,440],door:[520,0,230,440],end:[760,0,180,440],lamp:[950,0,64,96],front:[0,450,1024,200],
  // wave 36 (waverley-w36-kiosks.ts): two posters in their cases, a cabinet's door face, and the cases' and cabinets' plain edges
  poster:[0,660,170,364],poster2:[180,660,170,364],cabinet:[360,660,250,352],caseEdge:[620,660,16,16],cabinetEdge:[640,660,16,16]},
 door:[1.1,2.24],front:[.75,2.4],end:[.95,2.6,.62],lamp:[.28,2.05,2.5,1.29],glow:'#7a6a4c',lantern:'#d2b075'} as const;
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
    face(sg*(o.length/2+.06),0,end,T.door[0],.02,T.door[1],'door');
   }
  }
  if(office){const [w,y0,y1,v]=T.lamp,u=-o.length/2;
   face(u-w,v,[-ax,-az],w,y0,y1,'lamp');for(const sg of [-1,1])face(u-w/2,v+sg*w/2,[-az*sg,ax*sg],w,y0,y1,'lamp');}
 }
 return b;
}
let cache:{paint:THREE.CanvasTexture;glow:THREE.CanvasTexture}|null|undefined;
/** The atlas, and its glow (the paint tinted warm and dim, the lanterns' glass bright); null in Node. */
export function w34FrontTextures():{paint:THREE.CanvasTexture;glow:THREE.CanvasTexture}|null{
 if(cache!==undefined)return cache;cache=null;
 if(typeof document==='undefined')return cache;
 const T=WAVERLEY_W34_FRONTS,c=document.createElement('canvas');[c.width,c.height]=T.px;const g=c.getContext('2d');if(!g)return cache;
 const blue='#2f5796',navy='#1d355f',white='#f4f2ea',R=(f:string|CanvasGradient,x:number,y:number,w:number,h:number):void=>{g.fillStyle=f;g.fillRect(x,y,w,h);};
 const sign=(text:string,x:number,y:number,w:number,h:number):void=>{R(navy,x,y,w,h);g.strokeStyle=white;g.lineWidth=4;g.strokeRect(x+5,y+5,w-10,h-10);g.fillStyle=white;g.textAlign='center';g.textBaseline='middle';
  g.font=`bold ${Math.round(h*.56)}px sans-serif`;g.fillText(text,x+w/2,y+h/2+2,w-26);};
 const cell=(k:Cell,paint:(w:number,h:number)=>void):void=>{const [x,y,w,h]=T.cells[k];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore();};
 // the shopfront: transom lights over three bays, lamps inside, shelves of goods, a counter
 cell('shop',(w,h)=>{
  R('#3a4a52',0,0,w,h);const back=g.createLinearGradient(0,0,0,h);back.addColorStop(0,'#d9cda6');back.addColorStop(.6,'#8f866e');back.addColorStop(1,'#3b3a36');R(back,0,100,w,h-100);
  R('#f3ecd2',0,0,w,92);
  const goods=['#8f4a3c','#a98b4e','#c9c2b0','#55735f','#5c7390','#77566a','#a3764c'];
  for(let r=0;r<3;r++){const y=118+r*66;for(let i=0;i<20;i++)R(goods[(i*5+r*3+(i*i)%4)%7]!,8+i*25,y+(i*7+r*5)%14,19,44-(i*7+r*5)%14);R('#4a3b2a',0,y+44,w,7);}
  R('#5c4630',0,h-112,w,16);R('#6f5638',0,h-96,w,96);for(let i=0;i<9;i++)R(i%2?'#e8e0cc':'#c9a94c',18+i*56,h-84,40,54);
  g.globalAlpha=.16;g.fillStyle='#dfeaf2';g.beginPath();g.moveTo(60,0);g.lineTo(190,0);g.lineTo(40,h);g.lineTo(-90,h);g.fill();g.beginPath();g.moveTo(330,0);g.lineTo(400,0);g.lineTo(250,h);g.lineTo(180,h);g.fill();g.globalAlpha=1;
  R(blue,0,90,w,16);R(blue,0,0,w,14);R(blue,0,h-16,w,16);for(const x of [0,(w-16)/3,2*(w-16)/3,w-16])R(blue,x,0,16,h);
 });
 // a kiosk's end: the sign, and a blue door, glazed, with a notice on it
 cell('door',(w,h)=>{
  R(blue,0,0,w,h);sign('KIOSK',6,6,w-12,84);R('#c8d2cc',30,112,w-60,200);const gl=g.createLinearGradient(0,112,0,312);gl.addColorStop(0,'#efe6c8');gl.addColorStop(1,'#7d847c');g.fillStyle=gl;g.fillRect(30,112,w-60,200);
  R(blue,w/2-5,112,10,200);R(white,42,180,56,76);R('#b5432f',42,180,56,20);R('#56606a',50,212,40,5);R('#56606a',50,226,40,5);R('#56606a',50,240,30,5);
  R(navy,30,336,w-60,80);R('#c9ccd0',w-26,250,10,60);R(navy,0,98,w,6);
 });
 // an office's end: a navy sign over a glazed blue door
 cell('end',(w,h)=>{
  R(blue,0,0,w,h);sign('OFFICE',0,0,w,88);R('#cfd6b8',24,108,w-48,180);for(let x=24;x<w-24;x+=14)R('#a9b596',x,108,4,180);R(blue,w/2-5,108,10,180);R(navy,24,316,w-48,100);R('#c9ccd0',w-20,236,8,56);
 });
 // an office's long side: blue-framed lights under transoms (R-wv1-b). Wave 36 (S4, both scorers: "a lit interior with depth"): behind
 // the glass a lit room, its ceiling receding to a back wall with a fluorescent row, desks and screens against the sill, a door and a
 // notice board on the back wall; pale green blinds part-drawn in two lights only, so the room shows through the rest.
 cell('front',(w,h)=>{
  const n=7,p=w/n,top=56,back=[top+34,h-58] as const;
  // the room: ceiling (lit, falling back to the wall), back wall, a dark band of desks along the sill
  const ceil=g.createLinearGradient(0,top,0,back[0]);ceil.addColorStop(0,'#cfcab4');ceil.addColorStop(1,'#f2ecd3');R(ceil,0,top,w,back[0]-top);
  const wall=g.createLinearGradient(0,back[0],0,back[1]);wall.addColorStop(0,'#d9d1b4');wall.addColorStop(1,'#a69d84');R(wall,0,back[0],w,back[1]-back[0]);
  for(let x=40;x<w;x+=150){R('#fffbe6',x,top+12,90,7);R('#fffbe6',x+20,top+26,60,5);}
  R('#7d6a4e',300,back[0]+8,70,back[1]-back[0]-8);R('#8a8f86',620,back[0]+14,120,44);R('#c8bfa2',630,back[0]+20,40,30);R('#b7a27a',684,back[0]+22,46,26);
  R('#4f4a40',0,back[1],w,h-back[1]);for(let x=30;x<w;x+=118){R('#262a2e',x,back[1]-26,46,30);R('#7fa0b4',x+5,back[1]-22,36,20);}
  R('#38352f',0,h-20,w,20);
  for(let i=0;i<n;i++){const x=i*p;R('#e6e6cf',x,0,p,46);const bw=[0,0,1,0,0,.55,0][i]!;if(bw){R('#bac6a4',x,50,p,(h-50)*bw);for(let q=x;q<x+p;q+=12)R('#96a484',q,50,3,(h-50)*bw);}}
  g.globalAlpha=.14;g.fillStyle='#e8f0f4';for(let i=0;i<n;i++){const x=i*p;g.beginPath();g.moveTo(x+20,50);g.lineTo(x+60,50);g.lineTo(x+20,h);g.lineTo(x-20,h);g.fill();}g.globalAlpha=1;
  R(blue,0,0,w,12);R(blue,0,42,w,14);R(blue,0,h-14,w,14);for(let i=0;i<=n;i++)R(blue,Math.min(w-18,Math.max(0,i*p-9)),0,18,h);
 });
 // wave 36: a poster case (dark green frame and base, a lit poster of plain blocks, no lettering) and a grey cabinet (two doors, louvres,
 // a yellow warning plate), and their edges
 const poster=(k:Cell,a:string,b2:string,c3:string):void=>cell(k,(w,h)=>{
  R('#22392c',0,0,w,h);const y0=16,y1=h-70;R('#f1ece0',12,y0,w-24,y1-y0);
  const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,a);gr.addColorStop(1,b2);R(gr,16,y0+4,w-32,(y1-y0)*.62);
  R(c3,16,y0+4+(y1-y0)*.62,w-32,(y1-y0)*.38-8);R('#f1ece0',28,y0+(y1-y0)*.7,w-56,10);R('#f1ece0',28,y0+(y1-y0)*.78,(w-56)*.7,8);
  g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(w*.55,y0+(y1-y0)*.3,w*.22,(y1-y0)*.14,0,0,Math.PI*2);g.fill();
  R('#2c4a3a',0,y1+8,w,6);R('#1b2a22',0,h-48,w,48);});
 poster('poster','#2f6f9a','#8fb8cf','#b3462f');poster('poster2','#c99a2e','#e8d7a0','#2d5a40');
 cell('cabinet',(w,h)=>{
  R('#8d9499',0,0,w,h);R('#7b8287',0,0,w,10);R('#6d7378',0,h-16,w,16);R('#5d6469',w/2-2,14,4,h-34);
  for(const x0 of [14,w/2+10]){g.strokeStyle='#6a7176';g.lineWidth=3;g.strokeRect(x0,18,w/2-24,h-42);for(let y=40;y<96;y+=10)R('#62696e',x0+16,y,w/2-56,4);R('#3f4448',x0+w/2-40,h/2-20,6,40);}
  R('#d9b52a',w/2+30,h-110,48,34);R('#1d1d1d',w/2+36,h-104,36,4);R('#1d1d1d',w/2+50,h-96,8,14);});
 cell('caseEdge',(w,h)=>R('#22392c',0,0,w,h));cell('cabinetEdge',(w,h)=>R('#7f868b',0,0,w,h));
 cell('lamp',(w,h)=>{R('#fff3cf',0,0,w,h);R('#1d2022',0,0,w,8);R('#1d2022',0,h-8,w,8);R('#1d2022',0,0,6,h);R('#1d2022',w-6,0,6,h);});
 const e=document.createElement('canvas');[e.width,e.height]=T.px;const ge=e.getContext('2d');if(!ge)return cache;
 ge.drawImage(c,0,0);ge.globalCompositeOperation='multiply';ge.fillStyle=T.glow;ge.fillRect(0,0,e.width,e.height);ge.globalCompositeOperation='source-over';
 {const [x,y,w,h]=T.cells.lamp;ge.fillStyle=T.lantern;ge.fillRect(x+6,y+8,w-12,h-16);}
 // wave 36: the cabinets and the cases' frames take no glow (only the posters are lit)
 for(const k of ['cabinet','caseEdge','cabinetEdge'] as const){const [x,y,w,h]=T.cells[k];ge.fillStyle='#000';ge.fillRect(x,y,w,h);}
 for(const k of ['poster','poster2'] as const){const [x,y,w,h]=T.cells[k];ge.fillStyle='#000';ge.fillRect(x,y,w,16);ge.fillRect(x,y+h-70,w,70);ge.fillRect(x,y,12,h);ge.fillRect(x+w-12,y,12,h);}
 const tex=(k:HTMLCanvasElement):THREE.CanvasTexture=>{const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
 cache={paint:tex(c),glow:tex(e)};return cache;
}
export function w34FrontMaterial():THREE.MeshLambertMaterial{
 const t=w34FrontTextures();return new THREE.MeshLambertMaterial({map:t?.paint??null,color:t?0xffffff:0x56707c,emissive:t?0xffffff:0x000000,emissiveMap:t?.glow??null});
}
