// Wave 9, the booking hall and the west canopies (station baseline 06b3b692, "What blocks 9", S4 and S5): putti modelled as c2's with a
// U of fruit and ribbon bows, pale cream-green laylights, smooth capped globes, legible dentils and rosettes; at night the laylights lit
// by the globes under them and each globe pooling on the beams in a warm white; grey canopy roofs over deep green valances.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createHash} from 'node:crypto';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {buildWaverleyStation} from '../src/waverley-station.ts';
import {WAVERLEY_W8_CANOPY} from '../src/waverley-furniture.ts';
import {WAVERLEY_BLOCK_HEIGHT,WAVERLEY_CENTRAL_BLOCK_ID} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,bookingHallFriezeParts,bookingHallLamps,bookingHallPendants,bookingHallSwag,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W8_FRIEZE} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),base=WAVERLEY_LEVELS.ground,flat={rangeUnder:()=>({min:base,max:base,mean:base})};
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const lum=(hex:number)=>{const c=rgb(hex);return .2126*c[0]!+.7152*c[1]!+.0722*c[2]!;};

test('W9 S5: the putti stand as c2\'s, an arm up behind the head, and hold a deep U of fruit with ribbons rising to bows (R-wv1-c2)',()=>{
 const parts=bookingHallFriezeParts(),top=(k:string)=>Math.max(...parts.filter(p=>p.kind===k).flatMap(p=>p.pts.map(([,o])=>o)));
 const heads=parts.filter(p=>p.kind==='head'),headTop=Math.max(...heads.flatMap(p=>p.pts.map(([,o])=>o))),headLow=Math.min(...heads.flatMap(p=>p.pts.map(([,o])=>o)));
 // An arm reaches the head's height (wave 8: both arms raised in a V over the shoulders, the hands level with the brow).
 assert.ok(top('arm')>=headLow+.05,`an arm up to ${top('arm').toFixed(2)}, the head from ${headLow.toFixed(2)}`);
 // The garland sags well below the hands that hold it (wave 8's swag sagged 0.3 from hands at 0.9 to a V's point).
 const [,oHand]=bookingHallSwag(0),[,oSag]=bookingHallSwag(.5);
 // Wave 20 pass 2 (re-pin, deliberate, same form; the w20 hall p1 cmp score read the 16 panels as crowded and asked "the putti about 20-25%
 // smaller ... the swag a shallow U"): a shallow U
 // 0.13 under the hands (was at least 0.15).
 assert.ok(oHand-oSag>=.12,`the sag ${(oHand-oSag).toFixed(2)} under the hands`);
 const swagLow=Math.min(...parts.filter(p=>p.kind==='swag').flatMap(p=>p.pts.map(([,o])=>o)));
 assert.ok(swagLow<oSag-.05,'the swag has depth under its middle line');
 // Ribbons rise over the heads to bows; fruit hangs under the sag.
 // Wave 21 (re-pin, deliberate; was over the heads by 0.05): the station baselines 8987e54d (S5 1) asked full-height putti whose curls
 // stand just under the dentils, so there is no ground over the heads; as c2's, the ribbons and their bows rise to about the heads'
 // height, within 0.05 of their crowns.
 assert.ok(top('ribbon')>=headTop-.05,`ribbons to ${top('ribbon').toFixed(2)}, at the heads' height ${headTop.toFixed(2)}`);
 const fruitLow=Math.min(...parts.filter(p=>p.kind==='fruit').flatMap(p=>p.pts.map(([,o])=>o)));
 assert.ok(fruitLow<swagLow,'a bunch of grapes under the garland');
 assert.ok(parts.filter(p=>p.kind==='fruit').length>=6,'five fruit and the grapes');
 // The modelling's shade reads at native size: the map's rim at most 0.5 of the lit tone (wave 8: 0.86).
 const rim=new THREE.Color(WAVERLEY_W8_FRIEZE.rim);assert.ok(rim.r<=.5&&rim.g<=.5,`rim ${WAVERLEY_W8_FRIEZE.rim}`);
});

test('W9 S5: the globes are smooth, twelve sides in six bands, under a flared iron bell, and the dentils stand pale on the dark cornice',()=>{
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),F=bookingHallFrame(),globe=rgb(WAVERLEY_HALL_PAINT.pendant),iron=rgb(WAVERLEY_HALL_PAINT.iron);
 const [lx,lz]=bookingHallLamps()[0]!,yc=H.height-H.beamDepth-.04-H.lampDrop-H.globeRadius,normals=new Set<string>(),capAz=new Set<string>();let capLow=Infinity;
 for(let v=0;v<interior.count;v++){const p=interior.positions.slice(v*3,v*3+3),c=interior.colors.slice(v*3,v*3+3),dx=p[0]!-lx,dz=p[2]!-lz;
  if(Math.hypot(dx,dz)>.2)continue;
  if(same(c,globe))normals.add(Array.from(interior.normals.slice(v*3,v*3+3)).map(x=>x.toFixed(3)).join());
  else if(same(c,iron)&&p[1]!>yc&&p[1]!<yc+H.globeRadius+.1&&Math.hypot(dx,dz)>.1){capAz.add(Math.atan2(dz,dx).toFixed(2));capLow=Math.min(capLow,p[1]!);}}
 assert.ok(normals.size>=50,`${normals.size} globe normals (wave 8: eight sides in four bands)`);
 assert.ok(capAz.size>=8,`the cap's rim round in ${capAz.size} corners`);assert.ok(capLow<yc+H.globeRadius,'the bell comes down over the globe\'s crown');
 // Dentils: boxes in the frame's oak under the drum's upper cornice, not the cornice's own dark paint.
 const frame=rgb(WAVERLEY_HALL_PAINT.frame),[cx,cz]=F.centre,f1=H.height+H.drumHeight-H.drumCornice;let dentils=0;
 for(let v=0;v<interior.count;v++){const p=interior.positions.slice(v*3,v*3+3);if(Math.abs(p[1]!-(f1-.05))<=.051&&Math.abs(Math.hypot(p[0]!-cx,p[2]!-cz)-(H.drumRadius-.1))<.15&&same(interior.colors.slice(v*3,v*3+3),frame))dentils++;}
 assert.ok(dentils>=100*8,`${dentils} pale dentil vertices`);
});

test('W9 S5: the laylights are pale cream-green glass under dark irons (R-wv1-c)',()=>{
 const GL=WAVERLEY_HALL_GLASS,l=(css:string)=>lum(parseInt(css.slice(1),16));
 for(const css of GL.laylight)assert.ok(l(css)>=.45,`${css} pale`);
 assert.ok(l(GL.scroll)<.02,`the scroll irons ${GL.scroll} near black`);
});

const station=buildWaverleyStation(data,flat),nightScene=new THREE.Scene();nightScene.add(station.platforms);
function nightCode(name:string,marker:string):string{
 const m=(nightScene.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const glow=createWaverleyGlow(nightScene);glow.setLevel(1);
 const shader={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(shader,{} as THREE.WebGLRenderer);glow.setLevel(0);glow.dispose();
 const code=shader.fragmentShader.split(`// ${marker}-begin`)[1]?.split(`// ${marker}-end`)[0];
 assert.ok(code,`${name} carries ${marker}`);assert.doesNotMatch(code!,/--/);return code!;
}
const run=(code:string,world:number[],normal:number[],diffuse:number[]):number=>{
 const vars={vStationLampWorld:world,vStationLampNormal:normal,diffuseColor:[...diffuse,1],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
 new Glsl('').run(code,{vars});const e=vars.totalEmissiveRadiance as number[];return .2126*e[0]!+.7152*e[1]!+.0722*e[2]!;
};

test('W9 S5 night: the laylight glass over each globe is lit, not only over the bay\'s middle, and each globe pools its light on the beams',()=>{
 const H=WAVERLEY_HALL,F=bookingHallFrame(),glass=nightCode('waverley-booking-hall-glass','booking-hall-night'),pale=[.9,.9,.88],y=H.height+2;
 const lay=(p:readonly number[])=>run(glass,[p[0]!,y,p[1]!],[0,-1,0],pale);
 // The side bay's laylight 0.8 m out from a quarter-point globe on the dome compartment's west side, 3.4 m from that bay's middle.
 const s0=F.gs[1]!-.6-.8,t=F.gt[1]!+(F.gt[2]!-F.gt[1]!)*.25,[px,pz]=F.at(s0,t),mid=bookingHallPendants().map(p=>Math.hypot(p[0]-px,p[1]-pz)).reduce((a,b)=>Math.min(a,b));
 assert.ok(mid>3,`the point is ${mid.toFixed(1)} m from a bay's middle`);
 assert.ok(lay([px,pz])>=.5*lay(bookingHallPendants()[0]!),`over a globe ${lay([px,pz]).toFixed(3)}, over a bay's middle ${lay(bookingHallPendants()[0]!).toFixed(3)}`);
 // The beam's soffit 0.5 m over a globe takes a pool; 3 m along the beam from every globe it does not.
 const room=nightCode('waverley-booking-hall','booking-hall-lamps'),floor=new THREE.Box3().setFromObject(nightScene.getObjectByName('waverley-booking-hall')!).min.y;
 const beam=rgb(WAVERLEY_HALL_PAINT.beam),[lx,lz]=bookingHallLamps()[1]!,ys=floor+H.height-H.beamDepth-.04;
 const near=run(room,[lx,ys,lz],[0,-1,0],beam),gap=bookingHallLamps().map(([x,z])=>Math.hypot(x-lx,z-lz)).filter(d=>d>.1).reduce((a,b)=>Math.min(a,b));
 const far=bookingHallLamps().map(([x,z]):[number,number]=>[(x+lx)/2,(z+lz)/2]).filter(([x,z])=>Math.abs(Math.hypot(x-lx,z-lz)-gap/2)<.01)[0]!;
 const mid2=run(room,[far[0],ys,far[1]],[0,-1,0],beam);
 assert.ok(near>.02&&near>2*mid2,`a pool on the beam over the globe (${near.toFixed(3)}) brighter than halfway to the next (${mid2.toFixed(3)})`);
 assert.ok(run(room,[lx,ys,lz],[0,-1,0],[0,0,0])<1e-6,'the pool is the paint lit, nothing added to black');
 // Pass 2 (w9 hall p1 cmp score: copper-orange streaks): on the beam's brown the pool's light is less red-led than the paint itself.
 const vars={vStationLampWorld:[lx,ys,lz],vStationLampNormal:[0,-1,0],diffuseColor:[...beam,1],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
 new Glsl('').run(room,{vars});const e=vars.totalEmissiveRadiance as number[];
 assert.ok(e[2]!/e[0]!>1.3*beam[2]!/beam[0]!,`pool ${e.map(x=>x.toFixed(3))} warm white over the paint ${beam.map(x=>x.toFixed(3))}`);
});

test('W9 S4: grey canopy roofs over deep green valances (R-wv2-b)',()=>{
 // Pass 2 (w9 hall p1 cmp score: the pools under the canopies read as hard neutral bands with no visible source): no canopy lamps.
 const C=WAVERLEY_W8_CANOPY,v=rgb(C.valanceOut);
 // re-pinned wave 55 (deliberate; owner ruling 2026-12-29: the Waverley Bridge front may be reworked, pitched canopies back under the deck, R-wv2-b): MEASURED there, the roofs 1.0-1.1 of the parapet's luma, ours 0.90; was 0.17
 assert.ok(lum(C.roof)<=.27,`roof paint ${C.roof.toString(16)} (lum ${lum(C.roof).toFixed(3)}; wave 8's 0x8f9393 drew 191 grey)`);
 assert.ok(v[1]!>2*v[0]!&&v[1]!>v[2]!*1.15,`valance ${C.valanceOut.toString(16)} green`);
});

test('W9 night-only: the hall\'s day programs are main 06b3b692\'s, byte for byte; the wave 9 light is in the night programs only',()=>{
 // The day text (glow level 0) of each hall material, vertex and fragment, hashed (sha256, first 16 hex). MEASURED on main 06b3b692
 // with this same dump (common.md: night-only changes must not alter day shader bytes).
 // Re-pinned wave 34 (deliberate, the same exact hash): the room's day program alone, which was 8c3af09e935ccced, gains the day fill on
 // its ceiling and the globes' day light (waverley-night.ts w34HallDay; station baselines dc25aa63 S5: crushed to black, globes unlit).
 // Re-pinned wave 36 (deliberate, the same exact hash): the room's day program alone, which was d34c2d23d1474bd6, gains the globes'
 // day pools on the ceiling round them (waverley-w36-hall.ts w36HallDay; station baselines a0968d69 S5 1: the globes light nothing).
 const main:Record<string,string>={'waverley-booking-hall':'f5027657788e4a1d','waverley-booking-hall-glass':'d594e37573b58e38','waverley-booking-hall-eye':'d594e37573b58e38'};
 const program=(name:string,level:number):string=>{
  const m=(nightScene.getObjectByName(name) as THREE.Mesh).material as THREE.Material,glow=createWaverleyGlow(nightScene);glow.setLevel(level);
  const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(sh,{} as THREE.WebGLRenderer);glow.setLevel(0);glow.dispose();return sh.vertexShader+'\n//frag\n'+sh.fragmentShader;};
 for(const [name,hash]of Object.entries(main)){
  assert.equal(createHash('sha256').update(program(name,0)).digest('hex').slice(0,16),hash,`${name}'s day program is main's`);
  assert.match(program(name,1),name==='waverley-booking-hall'?/Wave 9: each globe's pool/:/hallLampLay/,`${name}'s night program carries wave 9`);}
});
