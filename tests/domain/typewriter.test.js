// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { initialTypeState, nextTypeStep, TYPE_TIMING } from '../../src/scripts/domain/typewriter.js';

test('types, holds, erases and cycles through phrases', () => {
  const phrases = ['Hi', 'Go'];
  let state = initialTypeState();
  const texts = [];
  const delays = [];
  for (let i = 0; i < 10; i++) {
    const step = nextTypeStep(state, phrases);
    state = step.state;
    texts.push(step.text);
    delays.push(step.delay);
  }
  assert.deepEqual(texts, ['H', 'Hi', 'Hi', 'H', '', 'G', 'Go', 'Go', 'G', '']);
  assert.equal(delays[1], TYPE_TIMING.hold);
  assert.equal(delays[4], TYPE_TIMING.between);
  assert.equal(state.phrase, 0);
  assert.throws(() => nextTypeStep(initialTypeState(), []));
});
