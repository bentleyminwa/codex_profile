// @ts-check

/** @param {string} value */
export async function copyText(value) {
  try {
    if (!navigator.clipboard) throw new Error('Clipboard API unavailable.');
    await navigator.clipboard.writeText(value);
    return;
  } catch {
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.className = 'clipboard-field';
    const focused = document.activeElement;
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } finally {
      field.remove();
      if (focused instanceof HTMLElement) focused.focus();
    }
    if (!copied) throw new Error('Clipboard copy failed.');
  }
}
