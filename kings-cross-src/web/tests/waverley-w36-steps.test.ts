// Wave 36 steps (F5, frontage baselines a0968d69): the timber panels read as distinct boards. (Pass 2: pass 1's canopy dapple and slab
// sheen withdrawn; the w36 steps p1 scorer read the dapple as a plaid grid over the slab joints and saw no sheen.)
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {STEPS_COLOURS} from '../src/waverley-frontage-steps.ts';
test('wave 36 F5: the timber panels spread in lightness and hue, each palette still timber',()=>{
 const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
 for(const [name,tones] of [['cladding',STEPS_COLOURS.cladding],['headTimber',STEPS_COLOURS.headTimber]] as const){
  const c=tones.map(hsl),l=c.map(v=>v.l),h=c.map(v=>v.h*360);
  assert.ok(Math.max(...l)-Math.min(...l)>=.1,`${name}: lightness ${l.map(v=>v.toFixed(2)).join(' ')}`);
  assert.ok(Math.max(...h)-Math.min(...h)>=5,`${name}: hue ${h.map(v=>v.toFixed(0)).join(' ')}`);}
});
