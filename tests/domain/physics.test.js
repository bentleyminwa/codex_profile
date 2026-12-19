// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPendulum, stepPendulum, isSettled, settlePendulum, pushPendulum, resistPull, gravityForLength, isTap, PHYSICS } from '../../src/scripts/domain/physics.js';

/** @param {ReturnType<typeof createPendulum>} state @param {number} length */
function simulate(state, length) {
  let peak = 0;
  let clipPeak = 0;
  let frames = 0;
  do {
    stepPendulum(state, 1 / 60, length);
    peak = Math.max(peak, Math.abs(state.angle));
    clipPeak = Math.max(clipPeak, Math.abs(state.clip));
    frames++;
  } while (!isSettled(state) && frames < 1200);
  return { peak, clipPeak, seconds: frames / 60 };
}

test('entrance drops from above and settles near one second', () => {
  const state = createPendulum();
  assert.equal(state.drop, -44);
  assert.equal(state.angle, 0.09);
  const result = simulate(state, 600);
  assert.ok(result.seconds >= 0.7 && result.seconds <= 1.5);
  assert.ok(isSettled(state));
});

test('a push peaks near 13 degrees and settles in about three seconds', () => {
  for (const length of [440, 600, 700]) {
    const state = createPendulum();
    settlePendulum(state);
    pushPendulum(state, 1, length);
    const result = simulate(state, length);
    assert.ok(result.peak * 180 / Math.PI >= 12 && result.peak * 180 / Math.PI <= 14);
    assert.ok(result.seconds >= 2.5 && result.seconds <= 3.5);
    assert.ok(result.clipPeak > 0.03 && result.clipPeak <= PHYSICS.clipLimit);
  }
});

test('released drag settles with the shared damping', () => {
  const state = createPendulum();
  settlePendulum(state);
  state.angle = 27 * Math.PI / 180;
  const result = simulate(state, 600);
  assert.ok(result.seconds >= 2.5 && result.seconds <= 4);
});

test('soft pull and stiff drag remain bounded', () => {
  assert.equal(resistPull(0.4), 0.4);
  assert.ok(resistPull(10) <= PHYSICS.pullLimit);
  assert.equal(resistPull(-10), -resistPull(10));
  const state = createPendulum();
  settlePendulum(state);
  state.target = resistPull(1);
  for (let i = 0; i < 120; i++) {
    stepPendulum(state, 1 / 60, 600);
    assert.ok(Math.abs(state.angle) <= PHYSICS.pullLimit + PHYSICS.softZone);
    assert.ok(Math.abs(state.clip) <= PHYSICS.clipLimit);
  }
  assert.ok(state.angle > 0.7);
  assert.equal(isSettled(state), false);
  assert.equal(gravityForLength(1), PHYSICS.maxGravity);
  assert.equal(gravityForLength(10000), PHYSICS.minGravity);
});

test('tap requires both short duration and small movement', () => {
  assert.equal(isTap(449, 5.9), true);
  assert.equal(isTap(450, 0), false);
  assert.equal(isTap(10, 6), false);
  assert.equal(isTap(-1, 0), false);
});
