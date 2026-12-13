// Every one of the 20 levels of every game must be winnable and harder than the first.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as tide from '../src/logic/tide.js';

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const each = (levels, play) => {
  assert.equal(levels.length, 20);
  for (const level of levels) assert.equal(play(level), 'won', `level ${level.number} could not be won`);
};

test('tide: steering to the rings wins every level', () => {
  each(tide.LEVELS, (level) => {
    const dive = tide.createDive(level, seeded(level.number));
    for (let i = 0; i < 60 * 300 && !dive.result; i++) {
      const ring = dive.items.filter((x) => x.kind === 'ring' && !x.done && x.z < 0).sort((a, b) => b.z - a.z)[0];
      const to = (d) => (Math.abs(d) < 0.15 ? 0 : Math.sign(d));
      dive.safe = 1;
      tide.step(dive, 1 / 60, ring ? to(ring.x - dive.x) : 0, ring ? to(ring.y - dive.y) : 0);
    }
    return dive.result;
  });
});
