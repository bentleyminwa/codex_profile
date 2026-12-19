// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme, oppositeTheme } from '../../src/scripts/domain/theme.js';

test('saved theme takes precedence and invalid values use the system preference', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('invalid', true), 'dark');
  assert.equal(resolveTheme(null, false), 'light');
  assert.equal(oppositeTheme('dark'), 'light');
  assert.equal(oppositeTheme('light'), 'dark');
});
