// Wave 19 Balmoral weathering (F6; the w18 weathering p1 score): the gables, stacks and tower banded and streaked under their ledges, not
// one flat soot; the facade's per-bay weights feathered across the bay joints (no hard rectangular patches); the west face's lit stone
// more saturated against deeper recesses from the Mound; the Waverley Bridge parapet's red just over its green.
import assert from 'node:assert/strict';
import test from 'node:test';
import {BALMORAL_LEVELS,BALMORAL_W18_PAINT_SOOT,BALMORAL_W19_FEATHER,BALMORAL_W19_PAINT,BALMORAL_W19_WEST,balmoralPaintSoot,balmoralWeathering} from '../src/waverley-frontage-balmoral.ts';
import {BRIDGE_COLOURS,WAVERLEY_PARAPET,WAVERLEY_PARAPET_SKIN} from '../src/waverley-frontage-bridges.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const luma=([r,g,b]:readonly number[])=>.2126*r!+.7152*g!+.0722*b!;
const srgb=(c:number)=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;
const hsl=(c:readonly number[])=>{const [r,g,b]=c.map(srgb) as [number,number,number],hi=Math.max(r,g,b),lo=Math.min(r,g,b);return (hi-lo)/(hi+lo);};
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);

test('wave 19 F6: above the main cornice the paint stone is banded and streaked about the walls\' mean, not one flat soot',()=>{
 const P=20,code=block(balmoralPaintSoot('1.0',P,'tw'),'balmoral-paint-soot').replaceAll('hemisphereLights[0].skyColor','sky'),stone=[.3,.2,.1];
 const at=(x:number,h:number,tower:number,normal=[0,0,-1],sky=.7)=>{const vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:normal,viewMatrix:I,sky:[sky,sky,sky],
  cameraPosition:[0,0,0],vViewPosition:[-x,-(P+h),0],tw:tower};glsl.run(code,{vars});return luma((vars.diffuseColor as number[]).slice(0,3))/luma(stone);};
 for(const tower of [0,1]){
  const r:number[]=[];
  for(let x=0;x<30;x+=.53)for(let h=BALMORAL_LEVELS.cornice+.3;h<(tower?48:36.3);h+=.41)r.push(at(x,h,tower));
  const mean=r.reduce((a,b)=>a+b)/r.length,lo=Math.min(...r),hi=Math.max(...r);
  assert.ok(Math.abs(mean-BALMORAL_W18_PAINT_SOOT)<.06,`mean ${mean.toFixed(3)} near the walls' ${BALMORAL_W18_PAINT_SOOT}`);
  assert.ok(hi-lo>.25,`varied: ${lo.toFixed(2)}-${hi.toFixed(2)}`);
  // darker just under a ledge than 2-3 m under it, on the mean along the wall
  const L=tower?BALMORAL_W19_PAINT.tower[4]:BALMORAL_W19_PAINT.hotel[3],row=(h:number)=>{let s=0,n=0;for(let x=0;x<45;x+=.31){s+=at(x,h,tower);n++;}return s/n;};
  assert.ok(row(L-.15)<row(L-2.6)-.04,`under the ledge ${row(L-.15).toFixed(3)} against ${row(L-2.6).toFixed(3)}`);
 }
 // under the cornice wave 18's flat share; south faces and night untouched
 assert.ok(Math.abs(at(3,10,0)-BALMORAL_W18_PAINT_SOOT)<1e-6);
 assert.ok(Math.abs(at(3,30,0,[0,0,1])-1)<1e-9&&Math.abs(at(3,30,0,[0,0,-1],.05)-1)<1e-9);
 // at a dim sky (luma 0.25, under the full-day gate) the stone over the cornice keeps wave 18's share exactly
 const d18=1-(1-BALMORAL_W18_PAINT_SOOT)*((t:number)=>t*t*(3-2*t))((.25-.15)/.3);
 for(const x of [1,4,9])assert.ok(Math.abs(at(x,31,0,[0,0,-1],.25)-d18)<1e-6&&Math.abs(at(x,40,1,[0,0,-1],.25)-d18)<1e-6,'dim sky: wave 18');
});

test('wave 19 F6: the facade\'s per-bay weights meet at the bay joint, no hard vertical edge',()=>{
 const w=balmoralWeathering(),lines=w.split('\n'),pick=(re:RegExp)=>lines.filter(l=>re.test(l)).join('\n');
 // the feather's lines: wNb, wE, the course hashes (their one declaration split for the test interpreter) and the day feather after them
 const feather=(day:boolean)=>{const i=lines.findIndex(l=>l.includes('float wC = fract('));
  const tail=lines.slice(i+1,i+5).join('\n');assert.ok(tail.includes('if (wE > 0.0)')&&tail.trim().endsWith('}'));
  return pick(day?/float wNb = |float wE = | wE = 0\.5/:/float wNb = |float wE = /).replaceAll('hemisphereLights[0].skyColor','sky')+'\n'+lines[i]!.replace(', wG = ',';\n float wG = ')+'\n'+tail;};
 const code=feather(true);
 const run=(bay:number,u:number)=>{const vars:Record<string,Value>={wBay:bay,wU:u,wCourse:7,oC:0,oG:0,sky:[.7,.7,.7]};glsl.run(code+'\noC = wC;\noG = wG;',{vars});return [vars.oC as number,vars.oG as number];};
 for(const bay of [3,8,11]){
  const [c0,g0]=run(bay,1-1e-6),[c1,g1]=run(bay+1,1e-6);
  assert.ok(Math.abs(c0-c1)<1e-4&&Math.abs(g0-g1)<1e-4,`bay ${bay}: course ${c0.toFixed(3)}/${c1.toFixed(3)} grey ${g0.toFixed(3)}/${g1.toFixed(3)}`);
  // mid-bay each keeps its own
  const [cm]=run(bay,.5);assert.ok(Math.abs(cm-((Math.sin(bay*37.17+7*11.71)*19731.3)%1+1)%1)<1e-3);
 }
 assert.ok(BALMORAL_W19_FEATHER>0&&BALMORAL_W19_FEATHER<=.25);
 // the night programs (no hemisphere light: the #if block drops out) keep each bay's own hash at the joint
 {const night=feather(false);const vars:Record<string,Value>={wBay:3,wU:1-1e-6,wCourse:7,oC:0};glsl.run(night+'\noC = wC;',{vars});
  assert.ok(Math.abs((vars.oC as number)-((Math.sin(3*37.17+7*11.71)*19731.3)%1+1)%1)<1e-3,'night: own bay');
  assert.ok(/float wE = 0\.0;\n#if NUM_HEMI_LIGHTS > 0\n wE = 0\.5/.test(w),'the feather only inside the hemisphere block');}
 // the night program's own hash statements are wave 18's, verbatim (a GPU's fract(sin()) hash flips with any change in how it is compiled)
 assert.ok(w.includes('float wC = fract(sin(wBay*37.17+wCourse*11.71)*19731.3), wG = fract(sin(wBay*53.91+floor(wCourse/3.0)*7.31)*27449.1);'));
 assert.ok(w.includes('float deep = 0.4+1.6*fract(sin(wBay*7.13+fi*31.7)*27183.1);'));
 for(const re of [/wNb\*7\.13/,/wNb\*12\.99\+fi/,/wNb\*91\.7/,/wNb\*19\.31/])assert.ok(lines.some(l=>re.test(l)&&l.includes('mix(')&&l.includes('wE')),`${re} feathered`);
});

test('wave 19 F6: by day the west face\'s lit stone is more saturated and its recesses deeper; other faces keep their tone',()=>{
 const w=balmoralWeathering(),code=w.split('\n').filter(l=>/float wFull = |float wRec = |vec3 wY = |\*\(1\.0-wRec\)\)/.test(l)).join('\n').replaceAll('hemisphereLights[0].skyColor','sky');
 const run=(col:number[],sampled:number[],wWest:number)=>{const vars:Record<string,Value>={diffuseColor:[...col,1],sampledDiffuseColor:[...sampled,1],wWest,sky:[.7,.7,.7]};glsl.run(code,{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const stone=[.16,.13,.095],lit=run(stone,[.42,.33,.2],1),rec=run(stone,[.03,.03,.03],1);
 assert.ok(hsl(lit)>hsl(stone)*1.08,`sat ${hsl(stone).toFixed(3)} -> ${hsl(lit).toFixed(3)}`);
 assert.ok(luma(lit)>=luma(stone),'lit stone not darker');
 assert.ok(luma(rec)<=(1-BALMORAL_W19_WEST.recess+1e-6)*luma(stone),'recess darker');
 assert.deepEqual(run(stone,[.42,.33,.2],0),stone,'not on other faces (wWest 0: street fronts, south, night)');
});

test('wave 19 F6: the Waverley Bridge parapet\'s red sits just over its green (R-wv2-b hue 48)',()=>{
 for(const h of [BRIDGE_COLOURS.balustrade,WAVERLEY_PARAPET.lit,WAVERLEY_PARAPET_SKIN.panel]){
  const [r,g,b]=[(h>>16)&255,(h>>8)&255,h&255],hue=60*(g-b)/(r-b);
  assert.ok(hue>=38&&hue<=56,`0x${h.toString(16)} hue ${hue.toFixed(1)}`);
 }
});

test('wave 19 F6 night: the facade\'s night program text carries none of wave 19 (the per-bay hashes compile as on main)',()=>{
 const night=balmoralWeathering(false),day=balmoralWeathering();
 for(const t of ['wNb','wE','wFull','wRec','wBayTone','wSt ','bW'])assert.ok(!new RegExp(`\\b${t.trim()}\\b`).test(night),`${t} at night`);
 assert.ok(night.includes('wSoot = max(wSoot,(0.08+0.24*fract(sin(wBay*12.99+fi*78.23)*43758.55))*(i == 5 ? 2.6 : 1.0)*exp(-d/deep));'));
 assert.ok(night.includes('(0.95+0.1*fract(sin(wBay*91.7)*15731.7));'));
 assert.ok(day.includes('wNb')&&day.length>night.length);
});
