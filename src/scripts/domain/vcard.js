// @ts-check

/** @typedef {{givenName: string, familyName: string, role: string, email: string}} Contact */

/** @param {string} value */
export function escapeVCard(value) {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

/** @param {Contact} contact @param {string} pageUrl */
export function buildVCard(contact, pageUrl) {
  const { givenName, familyName, role, email } = contact;
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${escapeVCard(familyName)};${escapeVCard(givenName)};;;`,
    `FN:${escapeVCard(`${givenName} ${familyName}`)}`,
    `TITLE:${escapeVCard(role)}`,
    `EMAIL;TYPE=INTERNET:${escapeVCard(email)}`
  ];
  if (pageUrl.startsWith('https://')) lines.push(`URL:${escapeVCard(pageUrl)}`);
  lines.push('END:VCARD', '');
  return lines.join('\r\n');
}
