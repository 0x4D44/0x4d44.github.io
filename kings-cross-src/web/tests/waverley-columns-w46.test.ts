// Wave 46, S2 column bases (station baseline 39c3e14a s2: "a chunky octagon, heavier than b's slender ornate bases"): the turned
// pedestal's mouldings drawn in toward its die, no triangle added.
import assert from 'node:assert/strict';
import test from 'node:test';
import {WAVERLEY_STRUCTURE,WAVERLEY_W14_PEDESTAL} from '../src/waverley-station-structure.ts';
import {WAVERLEY_W46_BASE_SPREAD} from '../src/waverley-columns-w46.ts';

test('W46 S2: the pedestal spreads under 1.95 shaft widths (R-wv1-b about 1.9; 39c3e14a 2.4), its die and heights kept',()=>{
 const S=WAVERLEY_STRUCTURE,P=WAVERLEY_W14_PEDESTAL.profile,shaft=2*S.shaftRadius,widest=Math.max(...P.map(p=>p[1]));
 assert.ok(2*widest/shaft<=WAVERLEY_W46_BASE_SPREAD,`base ${(2*widest/shaft).toFixed(2)} shaft widths across`);
 // every moulding still stands proud of the die (a moulded base, not a plain drum): plinth, collar and cornice 0.02 m or more out
 const die=P.find(p=>p[2]==='g'&&p[0]>.5)!;
 assert.ok(2*die[1]/shaft>=1.5,'the die kept');
 for(const y of [0,.9,1.2]){const r=P.find(p=>Math.abs(p[0]-y)<1e-9)![1];assert.ok(r>=die[1]+.02,`the moulding at ${y} m stands ${(r-die[1]).toFixed(3)} m proud`);}
 assert.deepEqual(P.map(p=>p[0]),[0,.16,.27,.36,.82,.9,.95,1.16,1.2],'every height kept, so the panel map and roundels stay put');
});
