// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail } from '../../src/scripts/domain/email.js';

test('email validation rejects missing parts and whitespace', () => {
  assert.equal(isValidEmail('bentleyminwa@gmail.com'), true);
  for (const email of ['', 'a@b', 'a b@example.com', '@example.com', 'a@@example.com']) {
    assert.equal(isValidEmail(email), false);
  }
});
