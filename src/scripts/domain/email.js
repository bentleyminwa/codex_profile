// @ts-check

/** @param {string} email */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) && email.length <= 254;
}
