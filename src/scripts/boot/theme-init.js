// @ts-check
(() => {
  /** @type {'light' | 'dark' | null} */
  let saved = null;
  try {
    const value = localStorage.getItem('minwa-theme');
    if (value === 'light' || value === 'dark') saved = value;
  } catch {
    // Storage can be unavailable in private browsing.
  }
  const theme = saved ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
})();
