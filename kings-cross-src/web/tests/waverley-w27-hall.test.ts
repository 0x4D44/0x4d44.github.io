// Wave 27, the booking hall and the footbridge lift glass (station baselines 1abe832f s1/s2 S5 1-3, S6 2; the w26 hall p2 cmp score;
// R-wv1-c, R-wv1-c2): the dome's middle ring the brightest glass, the lower walls a lighter warm brown with many-paned windows, round
// elbows and copyless streamers on the putti, and the lift panes shaded with a soft cab edge after dark.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_BLOCK_HEIGHT} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFriezeParts,WAVERLEY_HALL,WAVERLEY_HALL_PAINT,WAVERLEY_W26_DOME,WAVERLEY_W27_PUTTI,WAVERLEY_W27_WALLS} from '../src/waverley-booking-hall.ts';
import {caseGlassMaterial,WAVERLEY_CASE_INTERIOR,WAVERLEY_W27_CASE_NIGHT} from '../src/waverley-footbridges.ts';

const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const lum=(n:number)=>.2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255);

test('W27 S5 2: the dome\'s middle ring near opaque white over its lace, clear at the crown and past the petals, the rim deeper',()=>{
 const D=WAVERLEY_W26_DOME,peak=Math.max(...D.band.map(([,a])=>a)),cover=1-(1-D.veil)*(1-peak);
 // Across at least 300 px of the strip's middle the white covers 85% or more of what lies under it (the lace a trace).
 const wide=D.band.filter(([,a])=>1-(1-D.veil)*(1-a)>=.85).map(([y])=>y);
 assert.ok(cover>=.88&&cover<=.92,`the band's cover ${cover.toFixed(2)}: near opaque, a trace of lace left`);
 assert.ok(wide.length>=2&&Math.max(...wide)-Math.min(...wide)>=300,`the bright ring spans ${Math.max(...wide)-Math.min(...wide)} px`);
 assert.ok(D.band[0]![0]===0&&D.band[0]![1]===0&&D.band[D.band.length-1]![1]===0,'nothing at the crown or out past the tips');
 assert.ok(lum(parseInt(D.rim.slice(1),16))<=lum(0x9db1bb)-10,'the rim a step deeper than wave 26\'s');
});

test('W27 S5 3: the hall\'s walls a lighter, browner paint than wave 26\'s; the drum keeps its own',()=>{
 const P=WAVERLEY_HALL_PAINT,K=WAVERLEY_W27_WALLS;
 for(const k of ['wall','wallPanel','dado'] as const)assert.ok(lum(K[k])>=lum(P[k])*1.12,`${k} lighter: ${lum(K[k]).toFixed(0)} over ${lum(P[k]).toFixed(0)}`);
 // Browner, less red: blue at least half of red (wave 26's wall 0.49), green at least 0.85 of it.
 for(const k of ['wall','wallPanel','pilaster'] as const){const r=K[k]>>16,g=K[k]>>8&255,b=K[k]&255;assert.ok(g>=.85*r&&b>=.6*r&&b<g,`${k} 0x${K[k].toString(16)}`);}
 assert.ok(lum(K.wallPanel)>lum(K.wall)&&lum(K.panel)>lum(K.wallPanel),'the panel field over the wall, the moulding over the field');
 const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),count=(c:number)=>{const x=rgb(c);let n=0;for(let i=0;i<interior.indices.length;i+=3)if(same(interior.colors.slice(interior.indices[i]!*3,interior.indices[i]!*3+3),x))n++;return n;};
 assert.ok(count(K.wallPanel)>=4*3*3*2&&count(K.wall)>=8,'the walls and their panel fields in the new paint');
 assert.ok(count(P.wallPanel)>0&&count(P.pilaster)>0,'the drum\'s pilasters keep wave 26\'s paint');
 // Twelve over twelve: three bars across and four up besides the meeting rail.
 assert.ok(K.cols.length===3&&K.rows.length===4&&K.bars<18,'many-paned windows, the bars a little lighter');
});

test('W27 S5 1: a round elbow on every bent arm; the streamers drawn without their hard darker copy',()=>{
 const parts=bookingHallFriezeParts(),round=parts.filter(p=>p.kind==='arm'&&p.pts.length===6);
 // Wave 26 had one round hand or elbow end on each of the four arms of the pair (the hands and the raised elbow): now three more.
 assert.ok(round.length>=7,`${round.length} round arm joints a panel`);
 assert.ok(WAVERLEY_W27_PUTTI.copyless.includes('ribbon'));
 const H=WAVERLEY_HALL,{interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT),shade=rgb(WAVERLEY_HALL_PAINT.giltShade);let n=0;
 for(let i=0;i<interior.indices.length;i+=3){const v=interior.indices[i]!;if(interior.positions[v*3+1]!>H.height&&same(interior.colors.slice(v*3,v*3+3),shade))n++;}
 // One shade triangle a triangle of every part with a copy (fans: n - 2 a part), on each panel, and none for the ribbons.
 const copied=parts.filter(p=>p.layer==='relief'&&!WAVERLEY_W27_PUTTI.copyless.includes(p.kind)).reduce((s,p)=>s+p.pts.length-2,0);
 assert.equal(n,H.drumPanels*copied,`${n} shade triangles on the drum`);
});

test('W27 S6 night: the cab\'s light fades under its roof and each pane shades from foot to head, inside the night gate',()=>{
 const N=WAVERLEY_W27_CASE_NIGHT;
 assert.ok(N.cabSoft>=.3&&N.roofSoft>=.08,'soft edges, not a 0.1 m step');
 assert.ok(N.pane[0]!>1&&N.pane[1]!<1&&N.pane[0]!-N.pane[1]!<=.3&&(N.pane[0]!+N.pane[1]!)/2>=.98,'a faint gradient that keeps the glass\'s mean');
 const m=caseGlassMaterial();
 try{const sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>\n#include <uv_vertex>'};
  m.onBeforeCompile(sh as never,undefined as never);
  const I=WAVERLEY_CASE_INTERIOR,gate=sh.fragmentShader.slice(sh.fragmentShader.indexOf('if ( uWinNight > 0.003 ) {'),sh.fragmentShader.indexOf('// waverley-case-interior-end'));
  assert.ok(gate.includes(`float inCab = 1.0 - smoothstep( ${(I.cab-N.cabSoft).toFixed(3)}, `),'the cab fades from cabSoft under its roof');
  assert.match(gate,/float casePaneT = [^\n]*\n  diffuseColor\.rgb \*= mix\( 1\.0, mix\( 1\.140, 0\.920, casePaneT \), uWinNight \);\n  totalEmissiveRadiance/);
 }finally{m.dispose();}
});
