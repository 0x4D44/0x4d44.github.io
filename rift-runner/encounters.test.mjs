import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh } from './worlds.mjs';
import { course } from './voyage.mjs';
import { encounters } from './encounters.mjs';

test('encounters move on the score, reproducibly and clear of the player', () => {
  const mesh = new Mesh();
  for (const act of [0,1,2]) {
    let active = 0;
    for (let beat = 0; beat <= 128; beat += .5) {
      mesh.count = 0;
      encounters(mesh,act,beat);
      if (!mesh.count) continue;
      active++;
      const [x,y,z] = course(beat,act);
      for (let j=0;j<mesh.count;j+=10) {
        const a=mesh.vertices[j], b=mesh.vertices[j+1], c=mesh.vertices[j+2];
        assert.ok(Number.isFinite(a+b+c));
        assert.ok(Math.abs(c-z)>2 || Math.abs(a-x)>8.3 || Math.abs(b-y)>4.5);
      }
      const first = mesh.vertices.slice(0,30);
      mesh.count = 0;
      encounters(mesh,act,beat);
      assert.deepEqual(mesh.vertices.slice(0,30),first);
    }
    assert.ok(active>16);
  }
});
