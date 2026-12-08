// Waverley wave 46, gardens shrubs, crowns and trunks (C3; both city baselines on 39c3e14a): the castle bank's shrubs each a rounded
// mass of its own height with its blossom on some shrubs only; the East gardens' crowns lit toward the sun and up, warmer on their lit
// tops; the common barks broad and dark or slender and pale (web/src/waverley-shrubs-w46.ts, in waverley-city-trees.ts leafSprites and
// leafBloom, and the trunks' program in waverley-city-ground.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as S from '../src/waverley-shrubs-w46.ts';
import {BIRCH_MOTTLE,BARK_PALETTE} from '../src/waverley-city-trees.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.InstancedMesh|undefined;assert.ok(m,name);return m;};
const program=(m:THREE.Material,defines='')=>{const sh={vertexShader:defines+THREE.ShaderLib.lambert.vertexShader,fragmentShader:defines+THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh;};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const lin=(c:readonly number[])=>c.map(v=>Math.pow(v,2.2));

test('W46 C3: the bank and its blossom as BASE (the rounded-shrub item withdrawn: it held the white under BASE, p1 and p2)',()=>{
 const sh=program(mesh('waverley-bloom-shrubs').material as THREE.Material);
 assert.ok(!sh.fragmentShader.includes('W46 C3: each shrub')&&!/vBloomFoot\.y \*=/.test(sh.vertexShader)&&!sh.vertexShader.includes('W46 C3: each bank shrub'),'no W46 term in the bloom draw\'s colour or height');
 assert.ok(sh.vertexShader.includes('vW46Row = 0.0;'),'its shrubs never the Scott row');
 assert.ok(!/w46Bl|w46Foot|leafCalm \*=/.test(sh.vertexShader+sh.fragmentShader),'no lowering, blossom share or calm');
});

test('W46 C3: an East gardens crown lit toward the sun and up, its lit top warmer and greyer, its shade lifted, by day only',()=>{
 const E=S.WAVERLEY_W46_EAST;
 assert.ok(E.lit>1&&E.shade<=.6,'p2: lit tops brighter, the interior shade deeper than BASE');
 assert.ok(E.tint[0]>E.tint[1]&&E.tint[2]<E.tint[1],'p2: the sun side yellow-green, red up and blue down (no grey cast; saturation kept)');
 assert.ok(E.sun>0&&E.up>0);
 // p1 (HOLD): only the Scott view's bank crowns; the Mound view's near-left tree and the Scott view's right-hand trees as BASE
 const inBox=(x:number,z:number)=>x>=E.box[0]&&x<=E.box[1]&&z>=E.box[2]&&z<=E.box[3];
 assert.ok(!inBox(-104,-22)&&!inBox(-104,-32)&&!inBox(-184,-20)&&!inBox(-144,-30),'the Mound tree and the right-hand trees left out');
 const crowns=mesh('waverley-tree-crowns'),M=new THREE.Matrix4(),q=new THREE.Vector3();let n=0;
 for(let i=0;i<crowns.count;i++){crowns.getMatrixAt(i,M);q.setFromMatrixPosition(M);if(inBox(q.x,q.z))n++;}
 assert.ok(n>=15&&n<=40,`${n} Scott bank crowns in the box`);
 const vs=program(crowns.material as THREE.Material).vertexShader;assert.ok(vs.includes('vW46Row = step( ')&&!vs.includes('vW46Row = 0.0;'),'the crowns\' draw sets the box flag');
 assert.ok(program(mesh('waverley-bloom-shrubs').material as THREE.Material).vertexShader.includes('vW46Row = 0.0;'),'never the bank shrubs');
 for(const nm of ['waverley-tree-crowns','waverley-garden-crowns']){const fs=program(mesh(nm).material as THREE.Material).fragmentShader,a=fs.indexOf('W46 C3: an East gardens crown');
  assert.ok(a>0&&a<fs.indexOf('W34 C3: the crown\'s boughs, sprays and leaves'),`${nm}: before the sprays`);
  const block=fs.slice(a,fs.indexOf('#endif',a));
  assert.ok(block.includes('if ( vLeafEast * vW46Row > 0.5 )')&&block.includes('1.0 - clamp( uLeafNight, 0.0, 1.0 )'),'East crowns only, by day only');}
});

test('W46 C3: the common barks broad and dark or slender and pale along a smooth noise, the tone by day only; birch and specimen bark untouched',()=>{
 const B=S.WAVERLEY_W46_BARK;
 assert.ok(B.width[0]>1.15&&B.width[1]<.75,'broad and slender');
 assert.ok(B.dark<1&&lum(lin(B.pale))>lum(lin(BARK_PALETTE[1].rgb))*2&&lum(lin(B.pale))<BIRCH_MOTTLE.from,'pale, but not mottled as the specimen birch');
 assert.ok(BARK_PALETTE.slice(0,2).every(b=>lum(lin(b.rgb))<B.from)&&lum(lin(BARK_PALETTE[2].rgb))>B.from,'the two grey-browns only');
 const trunks=mesh('waverley-tree-trunks'),c=new THREE.Color();let common=0;
 for(let i=0;i<trunks.count;i++){trunks.getColorAt(i,c);if(lum([c.r,c.g,c.b])<B.from)common++;}
 assert.ok(common>=50,`${common} common barks`);
 const p=program(trunks.material as THREE.Material,'#define USE_INSTANCING\n#define USE_INSTANCING_COLOR\n');
 const v=p.vertexShader.indexOf('W46 C3: a common bark\'s width'),f=p.fragmentShader.indexOf('W46 C3: a common bark\'s tone');
 assert.ok(v>0&&v<p.vertexShader.indexOf('vBarkW = ( modelMatrix * barkW ).xyz;'),'the width before the bark\'s world place');
 assert.ok(f>0&&f<p.fragmentShader.indexOf('W19 C3: the specimen birch\'s bark mottled'),'the tone before the mottle and the night grey');
 assert.ok(p.fragmentShader.slice(f).includes('diffuseColor.rgb = mix( w46C, diffuseColor.rgb, clamp( uBarkNight, 0.0, 1.0 ) );'),'by day only');
 // the noise as the program has it (float64 here): at the common trunks' places, some broad, some slender, a minority pale
 const fr=(x:number)=>x-Math.floor(x),H=(x:number,y:number)=>{const a=fr(x*.3183099+.1)*17,b=fr(y*.3183099+.1)*17;return fr(a*b*(a+b));};
 const N=(x:number,y:number)=>{const i=[Math.floor(x),Math.floor(y)],u=[x-i[0],y-i[1]].map(t=>t*t*(3-2*t)),m=(a:number,b:number,t:number)=>a+(b-a)*t;
  return m(m(H(i[0],i[1]),H(i[0]+1,i[1]),u[0]),m(H(i[0],i[1]+1),H(i[0]+1,i[1]+1),u[0]),u[1]);};
 const M=new THREE.Matrix4(),q=new THREE.Vector3();let broad=0,slender=0,pale=0;
 for(let i=0;i<trunks.count;i++){trunks.getColorAt(i,c);if(lum([c.r,c.g,c.b])>=B.from)continue;trunks.getMatrixAt(i,M);q.setFromMatrixPosition(M);const n=N(q.x/B.cell,q.z/B.cell);
  if(n<B.widthAt[0])broad++;if(n>B.widthAt[1])slender++;if(n>B.paleAt[1])pale++;}
 assert.ok(broad>=common*.1&&slender>=common*.05,`${broad} broad, ${slender} slender of ${common}`);
 assert.ok(pale>=common*.03&&pale<=common*.3,`${pale} pale of ${common}`);
});
