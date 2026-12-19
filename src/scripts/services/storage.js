// @ts-check

/** @param {string} key */
export function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

/** @param {string} key @param {string} value */
export function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage may be disabled. */ }
}
