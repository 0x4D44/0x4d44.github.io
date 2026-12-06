// Waverley wave 31, city (C4, wv-calton-hill-d2): the Calton crag's face shaded smoothly and its tones closer and darker
// (CALTON_CRAG.facet, .bump, .jointTilt, .tones), and the Calton Road block a darker, less saturated grey-brown
// (CALTON_ROAD_BLOCK.stone). waverley-city-monuments.ts, waverley-city.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import {CALTON_CRAG,CASTLE_CRAG} from '../src/waverley-city-monuments.ts';
import {CALTON_ROAD_BLOCK} from '../src/waverley-city.ts';

test('W31 C4: the Calton crag\'s face shades smoothly, its tones closer and its blocks kept',()=>{
 assert.ok(CALTON_CRAG.facet<=.25&&CALTON_CRAG.bump<=.12&&CALTON_CRAG.jointTilt<=.1,'facet, normal jitter and strip lean eased');
 assert.equal(CASTLE_CRAG.bump,.35,'the Castle crag untouched');
 const lum=(h:string)=>{const v=parseInt(h.slice(1),16);return .2126*((v>>16)&255)+.7152*((v>>8)&255)+.0722*(v&255);},L=CALTON_CRAG.tones.map(lum);
 assert.ok(Math.max(...L)-Math.min(...L)<=12,`the strips' tones within 12 of each other (${(Math.max(...L)-Math.min(...L)).toFixed(1)}; 26 on 9f1ab05b)`);
 assert.ok(L.reduce((a,b)=>a+b,0)/L.length<=86,'darker than 9f1ab05b\'s mean of 94');
 assert.ok(CALTON_CRAG.steps>=4&&CALTON_CRAG.recess>=3,'the W15 blocks and recesses stand');
});

test('W31 C4: the Calton Road block is a darker, less saturated grey-brown',()=>{
 const [r,g,b]=CALTON_ROAD_BLOCK.stone,l=.2126*r+.7152*g+.0722*b;
 assert.ok(l<=.82,`luminance ${l.toFixed(2)} (0.97 on 9f1ab05b)`);
 assert.ok(r>g&&g>b&&r/b<1.1,`still warm, but a grey-brown: red ${(r/b).toFixed(2)} of blue (1.32 on 9f1ab05b)`);
});
