// @ts-check

/** @typedef {'light' | 'dark'} Theme */
/** @param {string | null} value @returns {value is Theme} */
export function isTheme(value) {
  return value === 'light' || value === 'dark';
}

/** @param {string | null} saved @param {boolean} prefersDark @returns {Theme} */
export function resolveTheme(saved, prefersDark) {
  return isTheme(saved) ? saved : prefersDark ? 'dark' : 'light';
}

/** @param {Theme} theme @returns {Theme} */
export function oppositeTheme(theme) {
  return theme === 'dark' ? 'light' : 'dark';
}
