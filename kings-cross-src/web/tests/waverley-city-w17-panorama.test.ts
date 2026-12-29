// Wave 17 city panorama (C5): the ridge's north slope east of North Bridge is drawn as Old Town (pitched slate, stacks, crow steps,
// the Old Town's bays), and the Old Town's stone is mostly grey-brown, not cleaned cream.
import test from 'node:test';
import {oldTownLotsW55} from '../src/waverley-oldtown-w55.ts';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Roofs from '../src/waverley-city-roofs.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile);
const flat={rangeUnder:()=>({min:0,max:0}),heightAt:()=>0} as never;
const block=(id:string)=>{const b=data.buildings.find(q=>q.id===id);assert.ok(b,id);return b!;};
const topYs=(g:THREE.Object3D)=>{const m=g.getObjectByName('waverley-building-tops') as THREE.Mesh,p=m.geometry.getAttribute('position'),out:number[]=[];for(let i=0;i<p.count;i++)out.push(p.getY(i));return out;};

test('W17 C5: the Market Street and Jeffrey Street blocks in front of the panorama ridge stand under pitched Old Town roofs',()=>{
 // MEASURED (raycast from the panorama eye): way/294344731 and way/289728726 face the panorama at x 130-330, y 410-470
 for(const id of ['way/294344731','way/289728726']){const b=block(id),h=City.waverleyHeight(b).height,part=City.buildWaverleyCity({buildings:[b]},flat);
  try{const y=topYs(part.group),lo=Math.min(...y),hi=Math.max(...y);
   assert.ok(hi-lo>=City.OLD_TOWN_ROOF.rise[0]-1e-6,`${id}: a pitched roof (${(hi-lo).toFixed(1)} m from eave to ridge under ${h} m)`);
   // re-pinned wave 55 (owner's ruling 2026-12-29: the Old Town skyline stepped to match the photos): was hi = h; the block is a row of tenements, the tallest its own step off the LiDAR height
   const top=h+Math.max(...oldTownLotsW55(b)!.map(l=>l.step));assert.ok(Math.abs(hi-top)<1e-3,`${id}: its tallest ridge at its step from the LiDAR height`);
  }finally{part.dispose();}}
});

test('W17 C5: the Old Town slope box stays east of North Bridge and west of New Waverley, north of OLD_TOWN_Z only to its own edge',()=>{
 assert.ok(City.inOldTown([185,99])&&City.inOldTown([120,93]),'the two panorama blocks');
 assert.ok(!City.inOldTown([20,99]),'west of North Bridge (the Market Street wet-road view) keeps the New Town');
 assert.ok(!City.inOldTown([530,-50])&&!City.inOldTown([530,90]),'New Waverley keeps its modern stone');
 assert.ok(!City.inOldTown([185,40]),'north of the slope box is New Town');
 assert.ok(!City.inOldTown([410,74]),'the East Market Street hotel (way/402060030) in d2 keeps its modern look');
 assert.ok(City.inOldTown([-300,City.OLD_TOWN_Z+1]),'the ridge itself everywhere');
});

test('W17 C5: most Old Town blocks that drew the cleaned cream band take grey-brown; the New Town keeps its bands',()=>{
 const cleaned=City.CITY_BANDS.tones.find(t=>t.name==='cleaned')!.rgb,gb=City.CITY_BANDS.tones.find(t=>t.name==='grey-brown')!.rgb;
 const ids=data.buildings.map(b=>b.id).filter(id=>City.cityBandTone(id)===cleaned);assert.ok(ids.length>500,`${ids.length} cleaned blocks`);
 const old=ids.map(id=>City.oldTownBand(id,cleaned,true)),kept=old.filter(t=>t===cleaned).length/ids.length;
 assert.ok(old.every(t=>t===cleaned||t===gb),'only cleaned to grey-brown');
 assert.ok(Math.abs(kept-City.OLD_TOWN_SOOT.keep)<.06,`${kept.toFixed(2)} of the Old Town's cleaned blocks stay cleaned`);
 assert.ok(ids.every(id=>City.oldTownBand(id,cleaned,false)===cleaned),'the New Town unchanged');
 for(const t of City.CITY_BANDS.tones)if(t.rgb!==cleaned)assert.equal(City.oldTownBand('way/1',t.rgb,true),t.rgb,`${t.name} unchanged`);
});

test('W17 C5: the near attic houses under the panorama eye carry windowed dormers; their roofs had none',()=>{
 for(const id of City.NEAR_DORMERS.ids){const b=block(id),h=City.waverleyHeight(b).height;
  assert.equal(Roofs.roofPlan({...b,height:h},0).dormers?.length??0,0,`${id}: no dormers under DORMER's own rule`);
  const part=City.buildWaverleyCity({buildings:[b]},flat);
  try{const m=part.group.getObjectByName('waverley-building-ashlar') as THREE.Mesh,col=m.geometry.getAttribute('color');
   // a pane is DORMER_PANE.tone (about a quarter) of the stone its dormer and stacks wear; pots are 0.55-1.05 of it
   const lum=(i:number)=>.2126*col.getX(i)+.7152*col.getY(i)+.0722*col.getZ(i);let top=0;for(let i=0;i<col.count;i++)top=Math.max(top,lum(i));
   let pane=0;for(let i=0;i<col.count;i++)if(lum(i)<.4*top)pane++;
   assert.ok(pane>=8,`${id}: ${pane/4} dark dormer panes`);
  }finally{part.dispose();}}
 assert.equal(Roofs.roofPlan({...block('way/320807239'),height:9},0,{pitchDeg:40,maxRise:4.5,chimneySpacing:18,stack:Roofs.CHIMNEY,dormer:City.NEAR_DORMERS.dormer}).dormers?.length,6,'the rule: three a slope on an 11 m attic house');
});
