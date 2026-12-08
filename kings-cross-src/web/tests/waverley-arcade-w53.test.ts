// Wave 53, S2 and S1: the gable wall's taller courses, even sooting in place of the vertical streaks, and its outer face coursed
// (waverley-arcade-w53.ts), R-wv1-b2, R-wv1-a2.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill,WAVERLEY_W12_ARCADE_INNER,WAVERLEY_W11_ARCADE_RELIEF} from '../src/waverley-roof.ts';
import {addWallW42,WAVERLEY_W42_WALL} from '../src/waverley-wall-w42.ts';
import {addWallW44} from '../src/waverley-ole-w44.ts';
import {addWallW45} from '../src/waverley-tray-w45.ts';
import {addArcadeW52} from '../src/waverley-arcade-w52.ts';
import {addArcadeW53,WAVERLEY_ARCADE_W53} from '../src/waverley-arcade-w53.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
const material=(w53:boolean)=>{const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);addWallW44(m);addWallW45(m);addArcadeW52(m);if(w53)addArcadeW53(m);return m;};
/** The wall's day colour at world x and height y (on the station face, or the outer face) with a pixel `px` m across, the colour in
 *  `base` (grey), with or without the wave-53 block. */
function wall(w53:boolean,outer=false):(x:number,y:number,px:number,base?:number,dist?:number)=>number[]{
 const fs=compile(material(w53)).fragmentShader,blk=fs.slice(fs.indexOf('// waverley-wall-w42-begin'),fs.indexOf(w53?'// waverley-arcade-w53-end':'// waverley-arcade-w52-end'));
 assert.ok(!w53||fs.includes('// waverley-arcade-w53-begin'),'the block is in the program');
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(blk.split('\n').filter(l=>!l.trim().startsWith('#')&&!l.trim().startsWith('//')).join('\n')
  .replace(/vec3 w(4[245]|5[23])N = [^\n]*/g,'').replace(/vec3 w(4[245]|5[23])World = [^\n]*/g,'').replace(/float w44Soot = 1\.0;/,''));
 return (x,y,px,base=9,dist=10)=>{const was=DERIVATIVES.width;DERIVATIVES.width=px;
  const n=outer?[.2641,0,.9645]:[-.2641,0,-.9645],p=[x,y,0],vars:Record<string,unknown>={w42N:n,w44N:n,w45N:n,w52N:n,w53N:n,w42World:p,w44World:p,w45World:p,w52World:p,w53World:p,vMapUv:[x/3,y/8.4],diffuseColor:[base,base,base,1],w44Soot:1,vViewPosition:[0,0,dist]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
}
const L=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const mean=(v:number[])=>v.reduce((p,q)=>p+q,0)/v.length;
const cv=(v:number[])=>{const m=mean(v);return Math.sqrt(mean(v.map(q=>(q-m)**2)))/m;};
const A=WAVERLEY_W42_WALL,W=WAVERLEY_ARCADE_W53,before=wall(false),after=wall(true);
// down the middle of a blind recess (an arch's centre sits at .75 m along world x), between the plinth band and the springing
const xs=[.75,.75+2*A.pitch,.75+5*A.pitch];

// wave 52's courses, .15 m (WAVERLEY_W42_WALL.course before wave 53)
const OLD=.15;

test('W53 S2 wall: taller courses (w52 p1: ~1.5x, blocks ~2.5:1), the beds at the new courses and none left at the old',()=>{
 assert.ok(A.course>=1.4*OLD&&A.course<=1.6*OLD,`course ${A.course} m against ${OLD}`);
 assert.ok(A.block/A.course>=2.2&&A.block/A.course<=2.8,'blocks about 2.5:1');
 const px=.02,ys:number[]=[];for(let y=A.plinth[1]+.4;y<A.spring-.4;y+=.006)ys.push(y);
 const at=(fn:typeof before,c:number,old:boolean)=>{let j=0,nj=0,m=0,nm=0;
  for(const x of xs)for(const y of ys){const d=Math.min(y%c,c-y%c),dn=Math.min(y%A.course,A.course-y%A.course);if(old&&dn<.03)continue;
   const l=L(fn(x,y,px));if(d<.003){j+=l;nj++;}else if(d>.04){m+=l;nm++;}}
  assert.ok(nj>10&&nm>10,`${nj} joint and ${nm} course samples`);return 1-(j/nj)/(m/nm);};
 assert.ok(at(after,A.course,false)>=.15,`the new beds ${(100*at(after,A.course,false)).toFixed(1)}% darker`);
 const now=at(after,OLD,true);
 assert.ok(now<.03,`none at the old courses only: ${(100*now).toFixed(1)}%`);
});

test('W53 S2 wall: the vertical streaks evened out into an overall soot, the recess mean held against the wall without it',()=>{
 // in each recess, the spread of its column means (the streaks) against BASE's, and the mean
 const px=.02;let s0=0,s1=0,m0=0,m1=0;
 for(let k=0;k<6;k++){const c=.75+k*A.pitch,c0:number[]=[],c1:number[]=[];
  for(let dx=-.36;dx<=.36;dx+=.06){const x=c+dx*A.pitch/A.across,l0:number[]=[],l1:number[]=[];
   for(let y=2.6;y<5.6;y+=.083){l0.push(L(before(x,y,px)));l1.push(L(after(x,y,px)));}c0.push(mean(l0));c1.push(mean(l1));}
  s0+=cv(c0);s1+=cv(c1);m0+=mean(c0);m1+=mean(c1);}
 // MEASURED with the runs at full strength (b772c898): .094; with waves 42-45's runs kept at a third, about .061
 assert.ok(s1/6<.075,`the recesses' column spread ${(s1/6).toFixed(3)} (b772c898: .094)`);
 assert.ok(Math.abs(m1/m0-1)<.03,`the recess mean ${(m1/m0).toFixed(3)} of BASE's`);
 // the soot even and graded: the wall over the string course and the soffit darker than the low panel, by more than BASE
 const r=(fn:typeof before)=>{let hi=0,lo=0;for(const x of xs){hi+=L(fn(x,A.spring+.3,px));lo+=L(fn(x,3,px));}return hi/lo;};
 assert.ok(r(after)<r(before)-.08,`the soffit to the low panel ${r(after).toFixed(3)} (BASE ${r(before).toFixed(3)})`);
});

test('W53 S2 wall: each block its own tone and hue (w52 p1: +-7-8%), wider than BASE',()=>{
 const px=.02,y=A.plinth[1]+3.5*A.course,v0:number[]=[],v1:number[]=[],h:number[]=[];
 for(let x=.5;x<1.0;x+=.008)for(const k of [0,4,8]){const c=after(x+k*A.pitch,y,px);v0.push(L(before(x+k*A.pitch,y,px)));v1.push(L(c));h.push(c[2]!/c[0]!);}
 assert.ok(cv(v1)>1.3*cv(v0),`block tones ${cv(v1).toFixed(3)} against ${cv(v0).toFixed(3)}`);
 assert.ok(Math.max(...h)-Math.min(...h)>.06,'some blocks warmer, some greyer');
});

test('W53 S2 wall: the shafts coursed with the wall, the plinth band cut by perpends',()=>{
 const px=.02,o=A.half+A.chamfer,k=A.across/A.pitch,shaft=.75-(o+A.shaft/2)/k;let j=0,m=0,nj=0,nm=0;
 for(let y=A.plinth[1]+.5;y<A.spring-A.capital-.3;y+=.005){const d=Math.min(y%A.course,A.course-y%A.course),l0=L(before(shaft,y,px)),l1=L(after(shaft,y,px));
  if(d<.003){j+=l1/l0;nj++;}else if(d>.05){m+=l1/l0;nm++;}}
 assert.ok(nj>5&&nm>5);assert.ok((j/nj)<.88*(m/nm),`the shaft's beds ${(j/nj/(m/nm)).toFixed(3)} of its courses`);
 const y=(A.plinth[0]+A.plinth[1])/2,ratio:number[]=[];for(let u=0;u<2*W.plinthPerp;u+=.01)ratio.push(L(after(u,y,px))/L(before(u,y,px)));
 assert.ok(Math.min(...ratio)<.85&&ratio.filter(r=>r<.9).length<.15*ratio.length,'thin perpends on the plinth band');
});

test('W53 S1 outer face: courses and shaded arch reveals where they span pixels, the face\'s mean within ~5 luma, faded at distance',()=>{
 const I=WAVERLEY_W12_ARCADE_INNER,R=WAVERLEY_W11_ARCADE_RELIEF,ob=wall(false,true),oa=wall(true,true),stone=.45;
 // a near bay (~10 px a bay): the plain stone under the sill shows bed joints .45 m apart
 const px=.1;let j=0,m=0,nj=0,nm=0;
 for(let y=.6;y<3.6;y+=.01){const d=Math.min(y%W.outer.course,W.outer.course-y%W.outer.course),l=L(oa(.2,y,px,stone))/L(ob(.2,y,px,stone));if(d<.03){j+=l;nj++;}else if(d>.12){m+=l;nm++;}}
 assert.ok(nj>5&&nm>5&&j/nj<.9*(m/nm),`the outer beds ${(j/nj/(m/nm)).toFixed(3)} of the courses`);
 // the arch's opening from the sill up (wave 13 lifted it to stone) shaded where a bay spans 10 px, not where it spans 2 px
 const xa=I.centre,ya=(I.sill+I.spring)/2;
 assert.ok(L(oa(xa,ya,.3,stone))<.85*L(ob(xa,ya,.3,stone)),'a shaded reveal at 10 px a bay');
 assert.ok(Math.abs(L(oa(xa,ya,1.5,stone))/L(ob(xa,ya,1.5,stone))-W.outer.lift)<.02,'no reveal at 2 px a bay');
 // a shadow under the sill course
 assert.ok(L(oa(.2,R.sill[0]-.05,.1,stone))<.8*L(oa(.2,R.sill[0]-.66,.1,stone)),'shade under the sill course');
 // the mean over five bays, the arch heads dark as wave 13 leaves them
 for(const p of [.1,.3]){let s0=0,s1=0;for(let x=0;x<15;x+=.11)for(let y=0;y<R.cornice[0];y+=.09){
  const ax=(x/I.bay%1)*I.bay-I.centre,head=y>5&&y<I.spring+Math.sqrt(Math.max(0,I.half**2-ax*ax))&&Math.abs(ax)<I.half,v=head?.2:stone;s0+=L(ob(x,y,p,v));s1+=L(oa(x,y,p,v));}
  assert.ok(s1/s0>.965&&s1/s0<1.035,`the outer face's mean ${(s1/s0).toFixed(3)} of BASE's at ${p} m a pixel`);}
 // the outer face as pass 1 left it: the cornice's band over it untouched
 assert.deepEqual(oa(.2,R.cornice[0]+.1,.1,stone),ob(.2,R.cornice[0]+.1,.1,stone),'the outer cornice as it was');
});

// displayed (sRGB-like) luma of a grey, so 'luma' differences read as on screen
const shown=(c:number[])=>Math.pow(L(c),1/2.2);
test('W53 pass 2 S2 wall: the top 1.5-2 m and the cornice\'s foot sooted ~15-20 luma under mid-wall, which holds (p1 score)',()=>{
 const px=.02,band=(fn:typeof before,y0:number,y1:number)=>{const v:number[]=[];for(let x=0;x<6;x+=.11)for(let y=y0;y<y1;y+=.077)v.push(shown(fn(x,y,px,.45)));return mean(v);};
 const mid0=band(before,3,5),mid1=band(after,3,5),top=band(after,A.top-1.8,A.top),cor=band(after,A.top,A.top+.4);
 assert.ok(Math.abs(mid1/mid0-1)<.03,`mid-wall ${(mid1/mid0).toFixed(3)} of its level without the block`);
 // at a mid-wall of ~115 luma, 15-20 luma is 13-17%
 assert.ok(top<.87*mid1&&top>.78*mid1,`the head band ${(top/mid1).toFixed(3)} of mid-wall`);
 assert.ok(cor<.87*mid1,`the cornice's foot ${(cor/mid1).toFixed(3)} of mid-wall`);
 assert.ok(band(before,A.top-1.8,A.top)>.95*mid0,'without the block the head band is no darker');
});

test('W53 pass 2 S2 wall: blocks +-~10%, a few distinctly lighter',()=>{
 const px=.02,y=A.plinth[1]+3.5*A.course,r:number[]=[];
 for(let x=.5;x<1.0;x+=.01)for(let k=0;k<16;k++)r.push(L(after(x+k*A.pitch,y,px))/L(before(x+k*A.pitch,y,px)));
 const m=mean(r);assert.ok(cv(r)>.05,`the blocks' own spread ${cv(r).toFixed(3)}`);
 assert.ok(r.filter(v=>v>m*1.12).length>0,'some blocks distinctly lighter');
});

test('W53 pass 2 S2 wall: far bays keep their rhythm, the recesses and gaps darker against the shafts with distance',()=>{
 const o=A.half+A.chamfer,k=A.across/A.pitch,shaft=.75-(o+A.shaft/2)/k,gap=A.pitch*(1-.03/A.across),px=.08,y=3.5;
 const c=(fn:typeof before,d:number)=>L(fn(shaft,y,px,9,d))/((L(fn(.75,y,px,9,d))+L(fn(gap,y,px,9,d)))/2);
 assert.ok(c(after,60)>1.25*c(before,60),`at 60 m shaft to recess ${c(after,60).toFixed(3)} (without ${c(before,60).toFixed(3)})`);
 assert.ok(Math.abs(c(after,10)/c(before,10)-1)<.08,'near, as pass 1');
});
