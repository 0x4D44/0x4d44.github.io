// Waverley wave 51, Castle crag broken into stepped rock (C6, C1): the w50 columns bunched to different widths, the face in buttresses and
// recesses with stepped ledges at their own heights, massive unjointed stretches, the w35 relief's horizontal coursing averaged out of the
// steep faces, and scrub cushions on the ledges (web/src/waverley-cragbreak-w51.ts). No triangle, no draw.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {cragScrubGlsl} from '../src/waverley-cragscrub-w49.ts';
import {CRAG_BREAK_W51,cragBreakGlsl,cragBreakTreadLift} from '../src/waverley-cragbreak-w51.ts';
import {CRAG_RELIEF} from '../src/waverley-w35-crag.ts';
import {CASTLE_CRAG} from '../src/waverley-city-monuments.ts';
import {Glsl,DERIVATIVES} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
// the program's own hash and noise (w49, w50), their one two-name declaration split for the interpreter, then the w51 functions
const own=cragScrubGlsl(),line=(name:string)=>own.split('\n').find(l=>l.startsWith(`float ${name}(`))!,at=own.indexOf('float cragScrubNoise(');
const src=[line('cragUpperHash'),line('cragScrubHash'),own.slice(at,own.indexOf('q.z ); }',at)+8).replace('vec3 i = floor( x ), q = fract( x );','vec3 i = floor( x ); vec3 q = fract( x );')].join('\n')+'\n'+cragBreakGlsl();
const g=new Glsl(src),env={vars:{cragBreakRelief:1}};DERIVATIVES.width=.01;
const [X0,X1]=CASTLE_CRAG.box;
const groups=(()=>{const o:number[]=[];for(let u=X0;u<X1;u+=1){const i=Math.floor(g.call('cragBreakGroupU',[u],env) as number);if(!o.includes(i))o.push(i);}return o;})();

test('W51 C6: both rock programs bunch w50\'s columns, break the face in groups and ledges, ease the thin treads and grow cushions',()=>{
 for(const [name,W] of [['waverley-castle-crag','vCastleBasaltW'],['waverley-ground-cover','vCastleRockW']] as const){const fs=compile(name);
  const relief=fs.indexOf('// crag-break-w51 ('),joint=fs.indexOf('crag-upper-w50 (');
  assert.ok(fs.slice(fs.lastIndexOf('cragBreakDay = cragScrubDay;',relief),relief).includes(`vec2 q = vec2( ${W}.x`),`${name}: the massive groups' relief on its own world point`);
  assert.match(fs,/texture2D\( cragReliefMap, q, 2\.500 \)/,name);
  assert.ok(relief>0&&joint>relief,`${name}: the relief's average before the jointing`);
  assert.match(fs,/float c = cragBreakColW51\( u, w\.y, 3\.000, 0\.350 \);/,name);
  assert.match(fs,/vec2 br = cragBreakW51\( u, w\.y \);/,name);
  assert.match(fs,/rock = mix\( rock, cush\.rgb, cush\.a \);/,name);
  assert.match(fs,/cragScrubM = max\( m \* k, cragScrubM \);/,name);}
});

test('W51 C6: the columns run about 2-5 m wide in bunches, not all 3 m (the palisade)',()=>{
 const w:number[]=[];let prev=Math.floor(g.call('cragBreakColW51',[X0,45,3,.35],env) as number),last=NaN;
 for(let u=X0;u<X1;u+=.05){const c=Math.floor(g.call('cragBreakColW51',[u,45,3,.35],env) as number);if(c!==prev){if(!Number.isNaN(last))w.push(u-last);last=u;prev=c;}}
 w.sort((a,b)=>a-b);const q=(p:number)=>w[Math.floor(p*(w.length-1))]!;
 assert.ok(w.length>40,`${w.length} columns`);
 assert.ok(q(.05)>=1.5&&q(.95)<=6,`widths ${q(.05).toFixed(1)}-${q(.95).toFixed(1)} m`);
 assert.ok(q(.9)-q(.1)>=1.2,`spread ${q(.1).toFixed(1)}-${q(.9).toFixed(1)} m (53eef0fc: about 3 m throughout)`);
});

test('W51 C6: buttresses, recesses and massive stretches; stepped ledges at their own heights, a lit lip over a dark undercut',()=>{
 const stands=groups.map(i=>g.call('cragBreakStand',[i],env) as number);
 assert.ok(groups.length>=10,`${groups.length} groups`);
 assert.ok(stands.includes(1)&&stands.includes(-1)&&stands.includes(0),'buttresses, recesses and plain stretches');
 const ledged=groups.filter(i=>g.call('cragBreakHasLedge',[i],env) as number>.5),ys=ledged.map(i=>g.call('cragBreakLedgeY',[i,.5,0],env) as number);
 assert.ok(ledged.length>=4&&ledged.length<groups.length,`${ledged.length} ledges of ${groups.length} groups`);
 assert.ok(Math.max(...ys)-Math.min(...ys)>=6,`ledge heights ${Math.min(...ys).toFixed(1)}-${Math.max(...ys).toFixed(1)} m: stepped, not one course`);
 let massive=0,lo=9,hi=0,s=0,n=0;const vals:number[]=[];
 for(let u=X0;u<X1;u+=.7)for(let y=30;y<56;y+=.5){const r=g.call('cragBreakW51',[u,y],env) as number[];if(r[1]===0)massive++;vals.push(r[0]!);s+=r[0]!;n++;lo=Math.min(lo,r[0]!);hi=Math.max(hi,r[0]!);}
 vals.sort((a,b)=>a-b);
 assert.ok(massive>.1*n&&massive<.5*n,`massive ${(massive/n).toFixed(2)}`);
 // the lit faces held at about BASE (the scorers' p90); the mean lower only by the recesses' shade and the undercuts (own capture cb1:
 // recesses at .86 moved the face's tone by a few per cent and read as nothing at 1x)
 assert.ok(vals[Math.floor(.9*n)]!<=1.1&&vals[Math.floor(.5*n)]!>=.88&&s/n>=.82,`p90 ${vals[Math.floor(.9*n)]!.toFixed(2)}, p50 ${vals[Math.floor(.5*n)]!.toFixed(2)}, mean ${(s/n).toFixed(2)}`);
 assert.ok(hi-lo>=.4,`tone ${lo.toFixed(2)}-${hi.toFixed(2)}`);
 // across one ledge: the undercut darker than the rock well below it, the lip lighter than the rock just above it
 const i=ledged[0]!;let u=X0;while(Math.floor(g.call('cragBreakGroupU',[u],env) as number)!==i)u+=.25;u+=CRAG_BREAK_W51.group.len*.5;
 const gf=(g.call('cragBreakGroupU',[u],env) as number)-i,yl=g.call('cragBreakLedgeY',[i,gf,u],env) as number,t=(y:number)=>(g.call('cragBreakW51',[u,y],env) as number[])[0]!;
 assert.ok(t(yl-.3)<.75*t(yl-5),`undercut ${t(yl-.3).toFixed(2)} against ${t(yl-5).toFixed(2)}`);
 assert.ok(t(yl+.4)>t(yl+3),`lip ${t(yl+.4).toFixed(2)} against ${t(yl+3).toFixed(2)}`);
 assert.ok((g.call('cragBreakW51',[u,yl+3],env) as number[])[1]!<=CRAG_BREAK_W51.ledge.aboveJ+1e-6,'the rock above the ledge mostly unjointed');
});

test('W51 C6: the w35 tread dim undone on a step tread seen edge-on from below, kept on a shelf seen square on and on the faces',()=>{
 // MEASURED (Node raycast from the frozen eye): the line at x 555-590 y 432-434 is a tread, normal y .90, at |n.v| about .3
 assert.ok(cragBreakTreadLift(.9,.27)>=.95/CRAG_RELIEF.tread,`thin tread ${cragBreakTreadLift(.9,.27).toFixed(2)}`);
 assert.equal(cragBreakTreadLift(.9,.8),1,'a shelf seen square on keeps its dim');
 assert.equal(cragBreakTreadLift(.1,.2),1,'a face is untouched');
});

test('W51 C6: the middle face (x 640-800) two set-back recesses either side of a massive block, the first with a ledge (pass 3)',()=>{
 const M=CRAG_BREAK_W51.middle;
 // MEASURED: the raycast puts x 800 and x 640 at world x -640 and -596; those groups are the middle's
 const seen=new Set<number>();for(let u=-640;u<=-596;u+=1)seen.add(Math.floor(g.call('cragBreakGroupU',[u],env) as number));
 assert.deepEqual([...seen].sort((a,b)=>a-b),[...M.groups],'the middle groups');
 assert.deepEqual(M.groups.map(i=>g.call('cragBreakStand',[i],env)),[-1,1,-1],'recess, block, recess');
 assert.ok((g.call('cragBreakW51',[-620,40],env) as number[])[1]===0,'the block unjointed');
 assert.equal(g.call('cragBreakHasLedge',[M.groups[0]],env),1,'a ledge on the first recess');
 let hi=0;for(let u=X0;u<X1;u+=.5)for(let y=30;y<56;y+=1)hi=Math.max(hi,(g.call('cragBreakW51',[u,y],env) as number[])[0]!/(1+CRAG_BREAK_W51.ledge.lipK));
 assert.ok(hi<=CRAG_BREAK_W51.tone.max+1e-6,`group tone at most ${CRAG_BREAK_W51.tone.max} (3b6dad19: a leaning buttress 1.34): ${hi.toFixed(2)}`);
});

test('W51 C6: broad scrub cushions on the ledges, lit on top, none where there is no ledge or on the slopes and far views',()=>{
 const dark=[.02,.03,.011],light=[.1,.11,.03];let on=0,n=0,offLedge=0,topLit=0,tops=0;
 for(let u=X0;u<X1;u+=.5){const gu=g.call('cragBreakGroupU',[u],env) as number,i=Math.floor(gu),has=(g.call('cragBreakHasLedge',[i],env) as number)>.5,yl=g.call('cragBreakLedgeY',[i,gu-i,u],env) as number;
  for(let y=36;y<56;y+=.25){const c=g.call('cragBreakCushionW51',[[u,y,300],1,dark,light,1],env) as number[];n++;if(c[3]!>.5){on++;if(!has)offLedge++;if(y>yl+.6&&c[1]!>light[1]!*.8)topLit++;if(y>yl+.6)tops++;}}
  assert.equal((g.call('cragBreakCushionW51',[[u,yl+.2,300],0,dark,light,1],env) as number[])[3],0,'not on a slope or far off');}
 assert.equal(offLedge,0,'only on ledges');
 assert.ok(on>.01*n,`cushions ${(on/n).toFixed(3)} of the upper face`);
 assert.ok(topLit>.2*tops,`lit tops ${topLit}/${tops}`);
 // pass 3 (landing scorer on 3b6dad19: thin strips along the ledges): domes 8 px or more tall at their crowns (about 0.37 m a pixel up
 // the face, MEASURED), none longer than about 32 px along the ledge
 let tall=0,longest=0,run=0;
 for(let u=X0;u<X1;u+=.25){const gu=g.call('cragBreakGroupU',[u],env) as number,i=Math.floor(gu);if((g.call('cragBreakHasLedge',[i],env) as number)<.5){run=0;continue;}
  const yl=g.call('cragBreakLedgeY',[i,gu-i,u],env) as number;let h=0;for(let y=yl-1;y<yl+5;y+=.1)if((g.call('cragBreakCushionW51',[[u,y,300],1,dark,light,1],env) as number[])[3]!>.5)h+=.1;
  tall=Math.max(tall,h);run=h>0?run+.25:0;longest=Math.max(longest,run);}
 assert.ok(tall/.37>=8,`tallest ${(tall/.37).toFixed(1)} px`);
 assert.ok(longest/.29<=32,`longest ${(longest/.29).toFixed(0)} px along a ledge`);
 // 10-25 px clumps from the castle view (about 0.29 m a pixel, MEASURED in w50)
 const px=CRAG_BREAK_W51.cushion.cell/.29;assert.ok(px>=10&&px<=25,`cushions ${px.toFixed(1)} px apart`);
});
