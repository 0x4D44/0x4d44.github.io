import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {waverleyGround} from '../src/waverley-scene.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8'));
const data=unpackWaverleyScene(json('waverley-scene.json'));

test('S3 defect: no earth bank under North Bridge\'s south span (the DTM keeps the deck; the ground under it is what lies beside it)',()=>{
 const raw=createTerrain(json('waverley-terrain.json') as TerrainFile),ground=waverleyGround(data,raw);
 // Under the deck, south of the platforms (baseline 665140cd: 5.0, 10.9 and 17.6 m drawn here, the DTM's deck blended down).
 for(const [x,z,max]of [[148,56,2.5],[148,64,6],[140,72,8]] as const)assert.ok(ground.heightAt(x,z)<max,`ground ${ground.heightAt(x,z).toFixed(1)} m at ${x},${z}`);
 // Beside the bridge the ground is unchanged, and the station floor stays level.
 for(const [x,z]of [[196,64],[84,80]] as const)assert.equal(ground.heightAt(x,z),waverleyGround(data,raw,[]).heightAt(x,z));
 assert.ok(Math.abs(ground.heightAt(130,0)+.2)<1e-6);
});
