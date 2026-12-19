// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVCard, escapeVCard } from '../../src/scripts/domain/vcard.js';

const contact = { givenName: 'Minwa', familyName: 'Bentley', role: 'Software Engineer', email: 'bentleyminwa@gmail.com' };

test('vCard uses CRLF, required fields and HTTPS-only URLs', () => {
  const card = buildVCard(contact, 'https://example.com/');
  assert.ok(card.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'));
  assert.ok(card.includes('N:Bentley;Minwa;;;\r\n'));
  assert.ok(card.includes('FN:Minwa Bentley\r\n'));
  assert.ok(card.includes('TITLE:Software Engineer\r\n'));
  assert.ok(card.includes('EMAIL;TYPE=INTERNET:bentleyminwa@gmail.com\r\n'));
  assert.ok(card.includes('URL:https://example.com/\r\n'));
  assert.ok(card.endsWith('END:VCARD\r\n'));
  assert.ok(!buildVCard(contact, 'http://localhost/').includes('URL:'));
});

test('escapes vCard delimiters, backslashes and newlines', () => {
  assert.equal(escapeVCard('a,b;c\\d\r\ne'), 'a\\,b\\;c\\\\d\\ne');
});
