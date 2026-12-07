// Wave 39 frontage (F6, F1; both frontage baselines 0cbce0ad; R-wv2-b, R-wv2-a2): by day the Balmoral's sandstone a sooted grey-buff,
// greyer storey by storey up to the gables, the south face sooted as the front; the window rows sized by storey.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import {BALMORAL_W39 as B,balmoralStone39} from '../src/waverley-frontage-w39.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const P=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const sRGB=(c:readonly number[])=>c.map(v=>Math.pow(Math.max(v,0),1/2.2));
const sat=(c:readonly number[])=>{const s=sRGB(c);return (Math.max(...s)-Math.min(...s))/Math.max(...s);};
const strip=(t:string,tag:string)=>t.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');
const day=(kind:'paint'|'facade'|'tower',albedo:readonly number[],n:readonly number[],at:readonly number[],sky=.7)=>{DERIVATIVES.width=.002;
 const vars:Record<string,Value>={diffuseColor:[...albedo,1],vNormal:[...n],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),cameraPosition:[...at],vViewPosition:[0,0,0],sky:[sky,sky,sky]};
 new Glsl('').run(strip(balmoralStone39('1.0',kind,{P}),'balmoral-stone-39').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
const tan=[.2,.15,.1];
const west=[-1,0,0],north=[0,0,-1],south=[0,0,1];
const at=(h:number,x=10)=>[x,P+h,-130];

test('wave 39 F6: the stone greyer by day, most on the street fronts, and greyer storey by storey up to the gables',()=>{
 for(const kind of ['facade','paint','tower'] as const){
  const lo=day(kind,tan,west,at(10)),up=day(kind,tan,west,at(21)),gable=day(kind,tan,west,at(28)),street=day(kind,tan,north,at(10));
  assert.ok(sat(lo)<.97*sat(tan)&&sat(lo)>.8*sat(tan),`${kind}: the Mound's first floor a little greyer (${sat(tan).toFixed(3)} -> ${sat(lo).toFixed(3)})`);
  assert.ok(sat(up)<.88*sat(lo),`${kind}: the top storey greyer than the first floor (${sat(up).toFixed(3)})`);
  assert.ok(sat(gable)<sat(up),`${kind}: the gables greyer again (${sat(gable).toFixed(3)})`);
  assert.ok(sat(street)<.85*sat(lo),`${kind}: the street fronts greyer than the Mound's (${sat(street).toFixed(3)})`);
  assert.ok(Math.abs(luma(lo)/luma(tan)-1)<.06,`${kind}: about its value (${(luma(lo)/luma(tan)).toFixed(3)})`);
  for(const g of [[.02,.02,.025],[.6,.58,.52],[.08,.09,.1]])assert.deepEqual(day(kind,g,west,at(10)),g,`${kind}: glass, sash and slate ${g} kept`);
  assert.deepEqual(day(kind,tan,west,at(10),.05),tan,`${kind}: not at night`);
 }
});

test('wave 39 F6: the south face sooted up its storeys as the front, the stone darker under the cornice, each storey and bay its own',()=>{
 // means along 40 m of wall, so the storey-and-bay soot averages out
 const mean=(n:readonly number[],h:number)=>{let t=0;for(let i=0;i<40;i++)t+=luma(day('facade',tan,n,[i+.5,P+h,-130+i*.7]));return t/40;};
 const s=(h:number)=>mean(south,h)/mean(west,h);
 assert.ok(s(11)>.97,`the south face's lower storeys as the front's (${s(11).toFixed(3)})`);
 assert.ok(s(23)<.9,`its top storeys darker (${s(23).toFixed(3)})`);
 const row=(h:number)=>[0,1,2,3,4,5,6,7].map(i=>luma(day('facade',tan,south,[i*B.bay*.5,P+h,-130])));
 const r=row(17);assert.ok(Math.max(...r)/Math.min(...r)>1.02,'bays vary along the wall');
 // eased: two points a centimetre apart differ by under half a percent anywhere along the wall
 for(let x=0;x<12;x+=.37){const a=luma(day('facade',tan,south,[x,P+17,-130])),b=luma(day('facade',tan,south,[x+.01,P+17,-130]));assert.ok(Math.abs(a/b-1)<.005,`no hard bay edge at ${x}`);}
 const fr=mean(west,24.5)/mean(west,22.3);
 assert.ok(fr<.97,`under the cornice sooted (${fr.toFixed(3)})`);
});

test('wave 39 F1: the window rows sized by storey, the first floor broadest and the top smallest, in the night grid\'s tolerance',()=>{
 const source=readFileSync(new URL('../src/waverley-frontage-balmoral.ts',import.meta.url),'utf8');
 const w=[...source.matchAll(/win\(L\.bay\/2,([\d.]+),([\d.]+),([\d.]+)/g)].map(m=>({sill:+m[1]!,width:+m[2]!,height:+m[3]!})).filter(x=>x.sill>8.6);
 assert.equal(w.length,4);
 for(let i=1;i<4;i++)assert.ok(w[i]!.width*w[i]!.height<.9*w[i-1]!.width*w[i-1]!.height,`storey ${i} smaller than the one under it`);
 assert.ok(w[0]!.width/w[3]!.width>1.25,'the first floor at least a quarter broader than the top');
});
