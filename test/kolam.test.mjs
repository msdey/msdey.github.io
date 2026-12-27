import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kolam, SHAPES } from '../src/lib/kolam.mjs';

const seeds = ['on evals that lie', 'small models, big claims', 'advisory', 'a', '', 'নোট'];

for (const [name, shape] of Object.entries(SHAPES)) {
  test(`${name}: one unbroken line that is its own mirror image`, () => {
    for (const seed of seeds) {
      const k = kolam(seed, shape);
      assert.equal(k.strokes, 1, `${name} "${seed}" has ${k.strokes} strokes`);
      const width = Number(k.viewBox.split(' ')[2]);
      const points = [...k.d.matchAll(/Q([\d.]+) ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      const seen = new Set(points.map((p) => p.join()));
      for (const [x, y] of points) assert.ok(seen.has([+(width - x).toFixed(1), y].join()), `${name} is not mirrored`);
    }
  });
}

test('the same title always draws the same kolam, different titles differ', () => {
  assert.equal(kolam('evals', SHAPES.square).d, kolam('evals', SHAPES.square).d);
  assert.notEqual(kolam('evals', SHAPES.square).d, kolam('tokens', SHAPES.square).d);
});
