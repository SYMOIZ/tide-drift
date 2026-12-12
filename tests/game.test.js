import test from 'node:test';
import assert from 'node:assert/strict';
import { createDive, step, BOUND_X } from '../src/logic.js';

test('passing through rings builds a combo', () => {
  const dive = createDive(() => 0.5);
  dive.items.push({ kind: 'ring', x: 0, y: 0, z: -0.01, done: false, id: 99 });
  dive.nextAt = 1e9;
  assert.deepEqual(step(dive, 0.05, 0, 0), ['ring']);
  assert.equal(dive.score, 10);
});

test('three stings end the dive', () => {
  const dive = createDive();
  dive.nextAt = 1e9;
  for (let i = 0; i < 3; i++) {
    dive.safe = 0;
    dive.items.push({ kind: 'jelly', x: 0, y: 0, z: -0.1, done: false, id: i });
    step(dive, 0.01, 0, 0);
  }
  assert.equal(dive.lives, 0);
});

test('the fish stays inside the channel', () => {
  const dive = createDive();
  step(dive, 10, 1, 0);
  assert.equal(dive.x, BOUND_X);
});
