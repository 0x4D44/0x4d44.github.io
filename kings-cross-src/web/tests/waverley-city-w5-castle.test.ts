// Waverley wave 5, city (C1, C4): the Castle's long curtains crenellated and graded more steeply, its crag jointed in crisp strips with
// scrub on the ledges, the Calton crag's ledges in the ground's scrub colour (the wv-overview stripe), the National Monument's
// entablature and Doric shafts, and Nelson's thicker time-ball mast (web/src/waverley-city-monuments.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {castleWalls,castleCrag,offsetRing,BATTLEMENT,CASTLE_WALL,CASTLE_COURSE,CASTLE_FACE,CASTLE_CRAG,CALTON_CRAG,NATIONAL_COLUMNS,NATIONAL_FORM,NELSON,NELSON_FORM} from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile);
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(name:string)=>scene.group.getObjectByName(name) as THREE.Mesh;
const cliff={heightAt:(_x:number,z:number)=>z>0?-1.2*z:0,rangeUnder:()=>({min:0,max:0,mean:0})};
const summit={heightAt:(x:number,z:number)=>75+cliff.heightAt(x,z),rangeUnder:cliff.rangeUnder};

test('a long curtain on the summit carries a crenellated parapet on its coping, on the outer face, in the graded top tone',()=>{
 const b=new Batch({colored:true});castleWalls(b,[{curtain:true,line:[[0,0],[60,0]]}],summit);
 const P=b.positions,C=b.colors,top=75+CASTLE_WALL.curtain+.06;
 // merlon tops: BATTLEMENT.height over the coping top, every BATTLEMENT.merlon+gap along the run, on the outer (+z, lower) side only
 const marks=new Set<number>();let inner=0,pale=0;
 for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-(top+BATTLEMENT.height))<1e-6){marks.add(Math.round(P[i]/(BATTLEMENT.merlon+BATTLEMENT.gap)));if(P[i+2]<0)inner++;if(Math.abs(C[i]-CASTLE_COURSE.top)>1e-6)pale++;}
 assert.ok(marks.size>=40,`merlons along the 60 m run (${marks.size} pitches)`);
 assert.equal(inner,0,'none on the inner face');assert.equal(pale,0,'the merlons take the wall top’s graded tone');
 // the parapet's foot sits on the coping: no merlon point between the coping top and the wall top is below it
 for(let i=0;i<P.length;i+=3)if(P[i+1]>75+CASTLE_WALL.curtain+.1)assert.ok(P[i+1]>=top-.05-1e-6,'no merlon sinks into the coping');
 assert.ok(CASTLE_COURSE.top<=.62,`the floodlit grade falls about 40% from foot to coping (top ${CASTLE_COURSE.top})`);
 assert.ok(CASTLE_FACE.crenelMax>0);
});

test('a ramped curtain’s merlons follow its coping: each stands on the coping top under it, none floating',()=>{
 const ramp={heightAt:(x:number,z:number)=>75+(z>0?-1.2*z:0)+x*.2,rangeUnder:()=>({min:0,max:0,mean:0})};
 const b=new Batch({colored:true});castleWalls(b,[{curtain:true,line:[[0,0],[40,0]]}],ramp);const P=b.positions;let n=0;
 for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(z<=0)continue;const coping=75+CASTLE_WALL.curtain+x*.2+.06;
  if(Math.abs(y-(coping+BATTLEMENT.height))<.25){n++;}}
 assert.ok(n>=4*20,`${n} merlon top corners at the ramped coping plus ${BATTLEMENT.height} m`);
});

test('the Castle crag is jointed, not striped: strips of irregular width, some edges blended, the run ends shaded, scrub on its ledges',()=>{
 const m=mesh('waverley-castle-crag'),g=m.geometry.toNonIndexed(),C=g.getAttribute('color'),P=g.getAttribute('position');
 let one=0,n=0;for(let i=0;i<C.count;i+=3){n++;if([1,2].every(k=>Math.abs(C.getX(i)-C.getX(i+k))+Math.abs(C.getY(i)-C.getY(i+k))+Math.abs(C.getZ(i)-C.getZ(i+k))<1e-6))one++;}
 assert.ok(one>.6*n&&one<n,`most cells one colour (${one} of ${n} triangles), some strip edges blended`);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let up=0,scrub=0;
 for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);const nn=b.clone().sub(a).cross(c.clone().sub(a)),area=nn.length()/2;if(!area||nn.y/(2*area)<.6)continue;
  up+=area;if(C.getY(i)>C.getX(i)*1.02&&C.getY(i)>C.getZ(i))scrub+=area;}
 assert.ok(scrub>.08*up,`scrub on ${(scrub/up*100).toFixed(0)}% of the up-facing ledges`);
 g.dispose();
 // a straight cliff: the face's tone changes along the run at irregular spacings (strips 3 to 9 m), the face leaning both ways
 const crag={heightAt:(_x:number,z:number)=>100+(z>0?Math.max(-60,-3*z):0)};const pts:Pt[]=Array.from({length:40},(_,i)=>[i*3,0] as Pt);
 const out=new Batch({colored:true});castleCrag(out,pts,pts.map(()=>[0,1] as Pt),crag,{...CASTLE_CRAG,box:[-1e4,1e4,-1e4,1e4],bump:0});
 // per section column, the colour of the first face cell's far corner (row 4 of the profile), in run order
 const col=new Map<number,string>();for(let i=0;i<out.positions.length;i+=3){const x=out.positions[i],y=out.positions[i+1];if(y<80&&y>60&&Math.abs(x/3-Math.round(x/3))<1e-6&&x>0&&x<117)col.set(Math.round(x/3),out.colors.slice(i,i+3).map(v=>v.toFixed(4)).join());}
 const runs:number[]=[];let len=1;const xs=[...col.keys()].sort((p,q)=>p-q);for(let k=1;k<xs.length;k++){if(col.get(xs[k])===col.get(xs[k-1]))len++;else{runs.push(len);len=1;}}
 assert.ok(new Set(runs).size>=2,`strips of more than one width (${runs.join(' ')} sections)`);
 let left=0,right=0;for(let i=0;i<out.normals.length;i+=3)if(Math.abs(out.normals[i+1])<.5){if(out.normals[i]>.1)right++;else if(out.normals[i]<-.1)left++;}
 assert.ok(left>10&&right>10,`face normals lean both ways along the run (${left} left, ${right} right)`);
 assert.ok(CASTLE_CRAG.endShade<1&&CASTLE_CRAG.tones.every(t=>{const h=parseInt(t.slice(1),16),r=(h>>16)&255,gr=(h>>8)&255;return r<=gr+2;}),'grey-green basalt: no tone redder than it is green');
});

// W13 re-pin (deliberate, same 0.8 and 0.5 shares): the ledge's scrub is mottled in CALTON_CRAG.scrubMottle's greens, the ground's scrub
// among them (both city scorers, 30f13284: "smooth tilted panels" in wv-calton-hill-d2), so an up-facing cell matches any of those tones
test('the Calton crag’s up-facing ledges are the ground’s scrub, so no brown ribbon shows from above (wv-overview); its face stays red-brown',()=>{
 const m=mesh('waverley-calton-crag'),g=m.geometry.toNonIndexed(),C=g.getAttribute('color'),P=g.getAttribute('position');
 const lin=(c:number)=>Math.pow(c/255,2.2),wants=(CALTON_CRAG.scrubMottle??[CALTON_CRAG.scrubTone]).map(t=>{const h=parseInt(t.slice(1),16);return [lin((h>>16)&255),lin((h>>8)&255),lin(h&255)];});
 assert.ok(wants.some(w=>{const h=parseInt(CALTON_CRAG.scrubTone.slice(1),16);return Math.abs(w[0]-lin((h>>16)&255))<1e-9;}),'the ground’s scrub among the mottle');
 assert.ok(wants.every(w=>w[1]>w[0]&&w[1]>w[2]),'every mottle tone green');
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let up=0,green=0,face=0,red=0;
 for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);const n=b.clone().sub(a).cross(c.clone().sub(a)),area=n.length()/2;if(!area)continue;
  const ny=n.y/(2*area);if(ny>.7){up+=area;if(wants.some(want=>Math.abs(C.getX(i)-want[0])+Math.abs(C.getY(i)-want[1])+Math.abs(C.getZ(i)-want[2])<1e-6))green+=area;}
  else if(ny<.4){face+=area;if(C.getX(i)>C.getY(i)*1.15)red+=area;}}
 g.dispose();
 assert.ok(green>.8*up,`the ground’s scrub on ${(green/up*100).toFixed(0)}% of the up-facing area`);
 assert.ok(red>.5*face,`red-brown rock on ${(red/face*100).toFixed(0)}% of the steep face`);
});

test('the National Monument: Doric shafts no slimmer than 5.5 diameters, a frieze and a proud cornice over the OSM architrave',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const q=(built.group.getObjectByName('waverley-city-monuments') as THREE.Mesh).geometry.getAttribute('position');
  for(const id of NATIONAL_COLUMNS){const b=data.buildings.find(x=>x.id===id)!,k=b.outer.reduce((a,v)=>[a[0]+v[0]/b.outer.length,a[1]+v[1]/b.outer.length],[0,0]);
   let r=0;for(let i=0;i<q.count;i++)if(Math.abs(q.getY(i)-b.minHeight)<1e-6){const d=Math.hypot(q.getX(i)-k[0],q.getZ(i)-k[1]);if(d<1.5)r=Math.max(r,d);}
   assert.ok(r*2>=(b.height-b.minHeight)/NATIONAL_FORM.slender-1e-3,`${id}: base diameter ${(r*2).toFixed(2)} m`);}
  const a=data.buildings.find(x=>x.id===NATIONAL_FORM.architrave)!,y1=a.height+NATIONAL_FORM.frieze,cornice=offsetRing(a.outer,NATIONAL_FORM.proud);
  const near=(y:number,ring:readonly Pt[])=>ring.filter(p=>{for(let i=0;i<q.count;i++)if(Math.abs(q.getY(i)-y)<1e-6&&Math.hypot(q.getX(i)-p[0],q.getZ(i)-p[1])<1e-3)return true;return false;}).length;
  assert.equal(near(y1,a.outer),a.outer.length,'the frieze top on the architrave’s outline');
  assert.equal(near(y1+NATIONAL_FORM.cornice,cornice),a.outer.length,'the cornice top on the outline offset outward');
  // the offset ring stands outside the architrave by the cornice's projection: its west front at x 531.6 - 0.35
  assert.ok(Math.min(...cornice.map(p=>p[0]))<Math.min(...a.outer.map(p=>p[0]))-NATIONAL_FORM.proud+1e-6);
  // Nelson's mast: 0.3 m radius at its foot, under the time ball
  const t=data.buildings.find(x=>x.id===NELSON.tower)!,c=t.outer.reduce((s,v)=>[s[0]+v[0]/t.outer.length,s[1]+v[1]/t.outer.length],[0,0]),y6=t.height-NELSON_FORM.battlement.height;
  // re-pinned W6 (same tolerance): the sixth stage's merlons are Nelson's own, taller ones (NELSON_FORM.battlement), so its top, the mast's foot, is lower
  let mast=0;for(let i=0;i<q.count;i++)if(Math.abs(q.getY(i)-y6)<1e-6){const d=Math.hypot(q.getX(i)-c[0],q.getZ(i)-c[1]);if(d<.5)mast=Math.max(mast,d);}
  assert.ok(mast>=.29,`Nelson’s mast ${mast.toFixed(2)} m at its foot`);
 }finally{built.dispose();}
});
