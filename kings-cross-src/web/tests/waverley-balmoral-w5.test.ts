// Wave 5 Balmoral (F2, F1): the crown a tall narrow ogee on an arcaded drum with an open lantern, in light lead, clear of the near corner
// turret from Princes Street; ogee spires on slim turrets; a tall steep slate mansard; more bays; dressed attic windows.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl,type Value} from './glsl.ts';
const glsl=new Glsl('');

type Pt=[number,number];
const data=JSON.parse(readFileSync(new URL('../src/data/waverley-frontage.json',import.meta.url),'utf8'));
const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number;
const T=BALMORAL_LEVELS.tower,{centre,along,back,half}=towerFrame(data.balmoral.ring.map((p:number[])=>[p[0],p[1]] as Pt));
const mesh=(name:string)=>built.group.getObjectByName(name) as THREE.Mesh;
type V={x:number;y:number;z:number;c:number[]};
const verts=(name:string):V[]=>{const m=mesh(name),p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),out:V[]=[];const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);out.push({x:v.x,y:v.y,z:v.z,c:c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]});}return out;};
// wave 23 (owner ruling 2026-12-02 20:11): the crown's vertices within 5.5 m of the axis (was 4 m), so the broad dome's 5 m shoulder
// counts; the clock hands stand on the faces, 5.6 m or more out
const spire=verts('waverley-balmoral-spire-and-hands').filter(q=>Math.hypot(q.x-centre[0],q.z-centre[1])<5.5);
const paint=verts('waverley-frontage-structure');
const rAt=(y0:number,y1:number)=>Math.max(...spire.filter(q=>q.y>=P+y0-1e-6&&q.y<=P+y1+1e-6).map(q=>Math.hypot(q.x-centre[0],q.z-centre[1])));
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('wave 5 F2: a tall ogee bell, taller than it is wide at the shoulder, pinched to a neck, then an open lantern with no core',()=>{
 const h=T.dome-T.cornice,shoulder=rAt(T.cornice,T.cornice+.3*h);
 // re-pinned pass 3 (coordinator ruling on the pass-2 score: a wider bell, the height going to clear the stage edge): 1.35 shoulder radii,
 // pass 1's figure (pass 2: 2)
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): a broad dome, at least as tall as its shoulder radius (was 1.35 shoulder radii, a tall narrow ogee)
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the bell gives way to a concave base under a tall lantern: base and lantern head together taller than the base is half wide (was the bell alone)
 assert.ok(h+2.8>=1.35*shoulder,`bell ${h.toFixed(1)} m tall on a ${shoulder.toFixed(2)} m shoulder`);
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the base carries a lantern 0.65 of its width, so it draws in to under 0.7 (was 0.5)
 // the ogee: by 60% of the way up the bell it has drawn in to under half the shoulder (a dome would still be ~80%)
 assert.ok(rAt(T.cornice+.6*h,T.cornice+.62*h)<.7*shoulder,'a concave base');
 // open: between the bell's neck and the lantern cap nothing stands inside the ring of posts
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): nothing within 2 m of the axis up to 2.7 m (was 0.55 m, 1 m)
 const inner=spire.filter(q=>q.y>P+T.dome+.05&&q.y<P+T.dome+2.7&&Math.hypot(q.x-centre[0],q.z-centre[1])<2);
 assert.equal(inner.length,0,'nothing inside the lantern: the sky shows through it');
 // pass 2: a lantern at least 1.5 m tall; re-pinned pass 3 (coordinator: take the height from the lantern so the bell clears the stage
 // edge): at least 1 m, its posts running that far over the neck before the cap
 // re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11, the crown rebuilt broad as R-wv2-b shows it: a 1.9 m lantern over the
 // broad dome): its posts' tops 1 to 2 m over the neck (were 1 to 1.12 m)
 assert.ok(spire.some(q=>q.y>=P+T.dome+2.75&&q.y<P+T.dome+2.85&&Math.hypot(q.x-centre[0],q.z-centre[1])<2.8&&Math.hypot(q.x-centre[0],q.z-centre[1])>2.4),'a 2.8 m lantern');// re-pinned wave 55, as above (was 1 m)
});

// pass 2 re-pin (coordinator ruling: lower the drum to give the bell room): at least 2.8 m, the wave-3 floor, piers now on a 1.95 m ring
// Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the arcaded drum gives way to a balustraded platform at least 2 m tall from the stage to the dome's foot, its pale rail and
// mouldings all round (was a 2.8 m drum of pale piers on a 1.95 m ring)
test('wave 5 F2: a balustraded platform at least 2 m tall, pale rail and mouldings all round, under the dome',()=>{
 const pale=rgb(BALMORAL_COLOURS.cornice),[l0,l1]=T.lantern;
 assert.ok(l1-l0>=2,'platform height');
 const rail=paint.filter(q=>{const r=Math.hypot(q.x-centre[0],q.z-centre[1]);return r>4.9&&r<5.6&&q.y>P+l0+.6&&q.y<=P+l1+1e-3&&q.c.every((v,i)=>Math.abs(v-pale[i]!)<1e-3);});
 const angles=new Set(rail.map(q=>Math.round(Math.atan2(q.z-centre[1],q.x-centre[0])/(Math.PI/4)*2)));
 assert.ok(angles.size>=8,`pale rail round the platform (${angles.size} directions)`);
});

// Re-pinned (wave 16, F2/F6, both frontage baselines 1e96ba5b: the light lead read pale grey where R-wv2-a and R-wv2-b show dark
// weathered lead): a dark lead grey, still not near-black (wave 4's read as a black dome), and still neutral. Was luma > .22
test('wave 5 F2: the crown and spires are a dark lead grey, not near-black, and still neutral',()=>{
 const lead=rgb(BALMORAL_COLOURS.lead);
 assert.ok(luma(lead)>.09&&luma(lead)<.2,`lead luma ${luma(lead).toFixed(3)}`);
 assert.ok(Math.abs(lead[2]!-lead[0]!)<.03,'neutral grey');
});

test('wave 5 F2: from the frozen wv-balmoral-east-end eye the near corner turret stands clear of the sight line to the crown axis',()=>{
 const eye=[70,-185];// tools/tests/frozen-waverley-cameras.json wv-balmoral-east-end
 const d=[centre[0]-eye[0]!,centre[1]-eye[1]!],l=Math.hypot(d[0]!,d[1]!);
 let worst=Infinity;
 for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  // the turret axis: find it from the paint batch, the cap's widest ring just over T.turret
  const guess=[centre[0]+along[0]*s*half[0]+back[0]*t*half[1],centre[1]+along[2]*s*half[0]+back[2]*t*half[1]];
  const cap=paint.filter(q=>Math.abs(q.y-(P+T.turret))<.01&&Math.hypot(q.x-guess[0]!,q.z-guess[1]!)<2);
  const cx=cap.reduce((a,q)=>a+q.x,0)/cap.length,cz=cap.reduce((a,q)=>a+q.z,0)/cap.length,capR=Math.max(...cap.map(q=>Math.hypot(q.x-cx,q.z-cz)));
  const along2=((cx-eye[0]!)*d[0]!+(cz-eye[1]!)*d[1]!)/l;if(along2>l)continue;// behind the axis
  const off=Math.abs((cx-eye[0]!)*d[1]!-(cz-eye[1]!)*d[0]!)/l;worst=Math.min(worst,off-capR);
 }
 assert.ok(worst>=.6,`the nearest turret cap clears the sight line by ${worst.toFixed(2)} m`);
});

test('wave 5 F1: a tall steep slate mansard between the gables, still dark-roofed at night (normal.y under 0.6)',()=>{
 const L=BALMORAL_LEVELS;
 // re-pinned (wave 6, F2: the attic came down 1.6 m so the tower clears the roofscape from the Mound, as in R-wv2-b; see
 // BALMORAL_LEVELS.mansard): at least 5.5 m of slate over the cornice (wave 5: 7), still a tall steep plane, not a strip
 assert.ok(L.mansard-(L.cornice+.6)>=5.5,'at least 5.5 m of slate over the cornice');
 const ny=L.mansardInset/Math.hypot(L.mansardInset,L.mansard-L.cornice-.6);assert.ok(ny<.6,`slope normal.y ${ny.toFixed(2)}`);
 const slate=rgb(BALMORAL_COLOURS.slate);
 assert.ok(paint.some(q=>Math.abs(q.y-(P+L.mansard))<1e-3&&q.c.every((v,i)=>Math.abs(v-slate[i]!)<1e-3)),'slate reaches the mansard top');
});

test('wave 5 F1: four projecting bays, two on Princes Street west of the tower, and every attic window in a pale frame',()=>{
 const bays=frontage.hotel.bayGables as {x:number;z:number}[];
 assert.ok(bays.length>=4,`${bays.length} bays`);
 assert.ok(bays.filter(b=>b.x<48&&b.z<-115).length>=2,'two west of the tower on Princes Street');
 const pane=rgb(BALMORAL_COLOURS.pane),pale=rgb(BALMORAL_COLOURS.cornice),is=(q:V,c:number[])=>q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);
 // the gable attic windows: the panes at P+cornice+2.7 (body gables) each sit on a pale frame wider than the glass
 const gables=(frontage.hotel.features as {kind:string;x:number;z:number}[]).filter(f=>f.kind==='gable');
 for(const g of gables){
  const near=paint.filter(q=>Math.hypot(q.x-g.x,q.z-g.z)<1.2&&Math.abs(q.y-(P+BALMORAL_LEVELS.cornice+2.7))<1.4);
  assert.ok(near.some(q=>is(q,pane))&&near.some(q=>is(q,pale)&&q.y>P+BALMORAL_LEVELS.cornice+2.7+1.15),`a framed attic window at ${g.x.toFixed(0)},${g.z.toFixed(0)}`);
 }
});

test('wave 5 pass 2 night: the west corner dome is a neutral dark lead grey with a warm spill low on it, not navy',()=>{
 const glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const m=mesh('waverley-frontage-structure'),src={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
  (m.material as THREE.Material).onBeforeCompile(src as never,undefined as never);
  const cut=(tag:string)=>{const a=src.fragmentShader.indexOf(`// ${tag}-begin`);assert.ok(a>=0,tag);return src.fragmentShader.slice(src.fragmentShader.indexOf('\n',a),src.fragmentShader.indexOf(`// ${tag}-end`,a));};
  const west=frontage.hotel.corners.west as number[],lead=rgb(BALMORAL_COLOURS.lead),L=BALMORAL_LEVELS;
  const at=(h:number)=>{const vars:Record<string,Value>={vStationLampWorld:[west[0]!+2,P+h,west[1]!],vColor:[...lead],trimHeight:h,trimRadiance:[.2,.08,.02],
   reflectedLight_directDiffuse:[.01,.02,.05],reflectedLight_indirectDiffuse:[.02,.03,.08]};
   glsl.run((cut('balmoral-west-dome')+cut('balmoral-west-dome-diffuse')).replaceAll('reflectedLight.','reflectedLight_'),{vars});return vars;};
  const low=at(L.westDome+.2),high=at(L.westDome+4.2);// the lead runs to P+35
  const tr=(v:Record<string,Value>)=>v.trimRadiance as number[],ind=(v:Record<string,Value>)=>v.reflectedLight_indirectDiffuse as number[];
  assert.ok(tr(low)[0]!>tr(low)[1]!&&tr(low)[1]!>tr(low)[2]!,`warm spill low ${tr(low)}`);
  assert.ok(luma(tr(high))<.3*luma(tr(low)),'fading upward');
  const hi=tr(high);assert.ok(Math.max(...hi)-Math.min(...hi)<.2*Math.max(...hi),`neutral high ${hi}`);
  const f=ind(high);assert.ok(Math.abs(f[2]!-f[0]!)<1e-6,`the night fill on it is grey, not blue ${f}`);
 }finally{glow.setLevel(0);glow.dispose();}
});

test('wave 5 pass 3 F2: from the frozen wv-balmoral-east-end eye the bell\'s shoulder clears the near stage edge',()=>{
 const eye=[70,17.86,-185];// tools/tests/frozen-waverley-cameras.json
 // the shoulder's nearest point to the eye, at its widest ring
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the broad dome's foot stands behind the stage edge from this close eye (R-wv2-a, from farther up Princes Street, shows it
 // whole); its widest ring at half its height must clear the edge, so the dome's upper half shows (was its widest ring in the bell's
 // lowest 1.2 m)
 const rings=spire.filter(q=>q.y>P+T.dome+2.9&&q.y<P+T.dome+3.21);
 // Re-pinned (wave 55, F2, the owner's ruling of 2026-12-29: keep the 58 m, lower the clock stage, enlarge the crown; R-wv2-b): the crown's broad ring that must clear the edge is now the lantern's cornice (was the dome at mid-height)
 const top=Math.max(...rings.map(q=>Math.hypot(q.x-centre[0],q.z-centre[1])));
 const sh=rings.filter(q=>Math.hypot(q.x-centre[0],q.z-centre[1])>top-1e-3);
 const shoulderY=sh[0]!.y;
 const toEye=[eye[0]!-centre[0],eye[2]!-centre[1]],l=Math.hypot(toEye[0]!,toEye[1]!);
 const q=[centre[0]+toEye[0]!/l*top,shoulderY,centre[1]+toEye[1]!/l*top];
 // where the sight line from the eye to it leaves the tower's square plan (the stage cornice stands 0.4 m proud of the faces)
 let lo=0,hi=1;const inside=(t:number)=>{const x=eye[0]!+(q[0]!-eye[0]!)*t,z=eye[2]!+(q[2]!-eye[2]!)*t,dx=x-centre[0],dz=z-centre[1];
  return Math.abs(dx*along[0]+dz*along[2])<=half[0]+.4&&Math.abs(dx*back[0]+dz*back[2])<=half[1]+.4;};
 for(let i=0;i<50;i++){const m=(lo+hi)/2;if(inside(m))hi=m;else lo=m;}
 const y=eye[1]!+(q[1]!-eye[1]!)*hi;
 assert.ok(y>P+T.stage+.05+.2,`the line to the shoulder (P+${(shoulderY-P).toFixed(2)}) passes the stage edge at P+${(y-P).toFixed(2)}`);
});

test('wave 5 pass 3 F2: the corner pinnacles stop over a metre under the bell, and the flagpole is stepped into the finial',()=>{
 const tips=paint.filter(q=>Math.hypot(q.x-centre[0],q.z-centre[1])>5&&Math.hypot(q.x-centre[0],q.z-centre[1])<9&&q.y>P+T.stage);
 const tip=Math.max(...tips.map(q=>q.y));
 // Re-pinned (wave 23, F2, the owner's ruling of 2026-12-02 20:11: the crown rebuilt broad as R-wv2-b shows it, a balustraded platform, a broad lead ogee dome about 55-60% of the stage's width, a lantern and finial, domed turret caps and Dutch-gabled clock heads; this test may be re-pinned deliberately to the new crown): the domed turret caps stand beside the dome's lower half, their points under its mid-height (were a metre under the old bell)
 assert.ok(tip<=P+T.cornice+.5*(T.dome-T.cornice)+1e-6,`pinnacle tips at P+${(tip-P).toFixed(2)}`);
 const pole=paint.filter(q=>Math.hypot(q.x-centre[0],q.z-centre[1])<.15&&q.y>P+T.top-1&&q.y<P+T.top-.5);
 assert.ok(pole.length>0,'the pole runs down into the finial');
});

test('wave 5 pass 3 F1: the gables stand at three or more heights, and the slate carries a second row of dormers',()=>{
 const L=BALMORAL_LEVELS,stone=rgb(BALMORAL_COLOURS.stone),is=(q:V,c:number[])=>q.c.every((v,i)=>Math.abs(v-c[i]!)<1e-3);
 const gables=(frontage.hotel.features as {kind:string;x:number;z:number}[]).filter(f=>f.kind==='gable');
 const apex=gables.map(g=>Math.round(10*Math.max(...paint.filter(q=>Math.hypot(q.x-g.x,q.z-g.z)<.4&&is(q,stone)).map(q=>q.y-P))));
 assert.ok(new Set(apex).size>=3,`gable apexes ${[...new Set(apex)].map(a=>a/10)}`);
 const dormers=(frontage.hotel.features as {kind:string}[]).filter(f=>f.kind==='dormer').length;
 const y1=L.cornice+.6,upper=paint.filter(q=>Math.abs(q.y-P-(y1+4.7+.6))<1e-3&&is(q,stone)).length;
 // each upper dormer box has its top face's four corners at yu + 0.6 (and its four side faces two each): 12 vertices a dormer
 assert.ok(upper>=12*dormers,`${upper/12} upper dormers for ${dormers} dormers`);
});
