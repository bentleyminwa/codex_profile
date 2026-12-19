// @ts-check
import { isValidEmail } from '../domain/email.js';

/** @typedef {{givenName: string, familyName: string, role: string, email: string, portrait: string, taglines: readonly string[]}} SiteConfig */

/** @type {SiteConfig} */
const details = {
  givenName: 'Minwa',
  familyName: 'Bentley',
  role: 'Software Engineer',
  email: 'bentleyminwa@gmail.com',
  portrait: './assets/images/portrait.jpg',
  taglines: Object.freeze(['Curious by nature.', 'Creative by instinct.', 'Engineer by practice.'])
};

/** @param {SiteConfig} config */
function validateConfig(config) {
  if (![config.givenName, config.familyName, config.role, config.portrait].every(value => value.trim()) ||
      !isValidEmail(config.email) || !config.taglines.length || !config.taglines.every(value => value.trim())) {
    throw new Error('Invalid site configuration. Check the name, role, portrait, email and taglines.');
  }
}

validateConfig(details);
export const siteConfig = Object.freeze(details);
