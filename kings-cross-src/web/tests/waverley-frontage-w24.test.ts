// Wave 24 frontage (F1, F5, F6; both frontage baselines 915006f2, R-wv2-a2, R-wv2-b, R-wv2-b3, R-wv1-d2, R-wv2-b2): the Balmoral's soffits
// in shade by day, its gable heads varied with taller corner pavilions, the head fan's glass clean, the head timber orange-tan, and the
// near Waverley Bridge parapet's deck side lifted toward its coping.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
import {WAVERLEY_PARAPET,WAVERLEY_PARAPET_SKIN,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_LEVELS} from '../src/waverley-frontage-balmoral.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const mesh=(n:string)=>scene().group.getObjectByName(n) as THREE.Mesh;
const frontage=()=>scene().group.getObjectByName('waverley-frontage')!.userData.frontage;
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

const compileOf=(m:THREE.Material)=>(level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
 const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
 m.onBeforeCompile(sh as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return sh.fragmentShader;};

test('wave 24 F1: the street fronts\' cast shadows in the facade\'s day program, and in none of its night programs',()=>{
 const compile=compileOf(mesh('waverley-balmoral-facade').material as THREE.Material),day=compile(0);
 assert.ok(day.includes('// balmoral-facade-24-begin'),'the day program takes the cast shadows');
 assert.ok(!compile(.5).includes('balmoral-facade-24'),'the night program does not');
 const rule=day.slice(day.indexOf('// balmoral-facade-24-begin'),day.indexOf('// balmoral-facade-24-end'));
 assert.ok(rule.includes('smoothstep(0.45,0.8,-cN.z),smoothstep(0.45,0.8,cN.x)'),'the street fronts only (not the Mound face)');
 assert.ok(!/float \w+ = [^;]*, \w+ =/.test(rule),'one declaration per statement');
});

test('wave 24 F1: the hotel stone\'s soffits shade in the paint\'s day program, and in none of its night programs',()=>{
 const m=mesh('waverley-frontage-structure').material as THREE.Material;
 const compile=(level:number)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;
  const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert!.vertexShader,fragmentShader:THREE.ShaderLib.lambert!.fragmentShader};
  m.onBeforeCompile(sh as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return sh.fragmentShader;};
 const day=compile(0);
 assert.ok(day.includes('// frontage-relief-24-begin'),'the day program takes the soffit rule');
 assert.ok(!compile(.5).includes('frontage-relief-24'),'the night program does not');
 const rule=day.slice(day.indexOf('// frontage-relief-24-begin'),day.indexOf('// frontage-relief-24-end'));
 assert.ok(rule.includes('step(vPaintStone.x,-0.5)*(1.0-step(1.5,vPaintStone.y))'),'the hotel\'s own stone only (not the tower, not the bridges)');
 assert.ok(rule.includes('smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor'),'by full day only');
 assert.ok(!/float \w+ = [^;]*, \w+ =/.test(rule),'one declaration per statement');
});

test('wave 24 F1: the bay gables\' heads vary, the Mound face\'s three at three heights',()=>{
 const fr=frontage(),P=fr.P as number,L=BALMORAL_LEVELS;
 const gables=fr.hotel.bayGables as {apex:number;canted:boolean}[];
 const street=gables.filter(g=>!g.canted).map(g=>(g.apex-P).toFixed(1));
 // main 915006f2: every street bay's head at P+35.0 but the one under the Mound's sight line (MEASURED: two heights)
 assert.ok(new Set(street).size>=4,`street heads at ${[...new Set(street)]}`);
 const canted=gables.filter(g=>g.canted).map(g=>g.apex-P).sort((a,b)=>b-a);
 // main 915006f2: 34.30, 34.30, 33.49 over P (MEASURED). Pass 2 (the w24 relief p1 HOLD score): the south-west one keeps main's height
 assert.ok(canted.length>=3&&new Set(canted.map(a=>a.toFixed(1))).size>=3,`the Mound face's heads ${canted.map(a=>a.toFixed(2))}`);
 assert.ok(canted.every(a=>a>L.gable),'every Mound face gable still over the roofline gables');
});

test('wave 24 F5: the head fan\'s point fixings in the ribs\' steel, its slots glazed, and the head timber orange-tan',()=>{
 const st=frontage().steps,head=st.frame.at(0,.5),top=st.canopy[1].y as number;
 const S=mesh('waverley-frontage-structure').geometry,P=S.getAttribute('position'),C=S.getAttribute('color');
 let pale=0;for(let i=0;i<P.count;i++)if(same(C,i,STEPS_COLOURS.fixing)&&P.getY(i)>top-3&&Math.hypot(P.getX(i)-head[0],P.getZ(i)-head[1])<8)pale++;
 assert.equal(pale,0,'no pale fixings or polished bands on the fan');
 const G=mesh('waverley-steps-canopy').geometry.getAttribute('position');let slots=0;
 for(let i=0;i<G.count;i++)if(Math.hypot(G.getX(i)-head[0],G.getZ(i)-head[1])<8&&G.getY(i)<top+.5)slots++;
 assert.ok(slots>=st.fan.ribs*4,`${slots} glass vertices glazing the fan's slots`);
 const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
 for(const h of STEPS_COLOURS.headTimber){const c=hsl(h);assert.ok(c.s>=.4&&c.h>=25/360&&c.h<=35/360,`${h.toString(16)} orange-tan (h ${(c.h*360).toFixed(0)} s ${c.s.toFixed(2)})`);}
});

test('wave 24 F6: the Waverley Bridge parapet\'s deck-side panels take the warm sun\'s extra light, its recesses still none',()=>{
 const g=mesh('waverley-frontage-structure').geometry,C=g.getAttribute('color'),S=g.getAttribute('bridgeSun'),W=WAVERLEY_PARAPET;
 const count=Math.round(frontage().waverleyBridge.frame.length/2.2),skin=(WAVERLEY_PARAPET_SKIN.panel as number)===W.panel?count*2*4:0;
 let lit=0,recess=0;for(let i=0;i<C.count;i++){if(same(C,i,W.panel)&&S.getX(i)!==0)lit++;if(same(C,i,W.recess)&&S.getX(i)!==0)recess++;}
 // main 915006f2: only the outward skin's panels lit (MEASURED); now each raised panel's deck-side face (4 vertices) as well
 assert.ok(lit-skin>=2*W.perBay*count*4-48,`${lit} lit panel vertices, ${skin} of them the skin's`);
 assert.equal(recess,0,'every recess in shade');
});
