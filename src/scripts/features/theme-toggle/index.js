// @ts-check
import { oppositeTheme, resolveTheme } from '../../domain/theme.js';
import { readStorage, writeStorage } from '../../services/storage.js';
import { mediaQuery } from '../../services/media.js';
import { byId } from '../../shared/dom.js';

const KEY = 'minwa-theme';

export function startThemeToggle() {
  const button = byId('theme-toggle', HTMLButtonElement);
  const label = byId('theme-label', HTMLSpanElement);
  const preference = mediaQuery('(prefers-color-scheme: dark)');
  let saved = readStorage(KEY);
  let theme = resolveTheme(saved, preference.matches);
  function apply() {
    document.documentElement.dataset.theme = theme;
    button.setAttribute('aria-checked', String(theme === 'dark'));
    label.textContent = theme.toUpperCase();
  }
  apply();
  button.addEventListener('click', () => {
    theme = oppositeTheme(theme);
    saved = theme;
    writeStorage(KEY, theme);
    apply();
  });
  preference.addEventListener('change', () => {
    if (!saved) { theme = resolveTheme(null, preference.matches); apply(); }
  });
}
