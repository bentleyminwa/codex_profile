// @ts-check
import { siteConfig } from '../../config/site.config.js';
import { buildVCard } from '../../domain/vcard.js';
import { copyText } from '../../services/clipboard.js';
import { downloadFile } from '../../services/download.js';
import { byId } from '../../shared/dom.js';

export function startContact() {
  const copy = byId('copy-email', HTMLButtonElement);
  const label = byId('copy-label', HTMLSpanElement);
  const icon = byId('copy-icon', HTMLSpanElement);
  const save = byId('save-contact', HTMLButtonElement);
  const status = byId('contact-status', HTMLParagraphElement);
  const email = byId('email-link', HTMLAnchorElement);
  email.textContent = siteConfig.email;
  email.href = `mailto:${siteConfig.email}`;
  let reset = 0;
  function resetCopy() {
    window.clearTimeout(reset);
    label.textContent = 'Copy email';
    icon.textContent = '';
  }
  copy.addEventListener('click', async () => {
    resetCopy();
    try {
      await copyText(siteConfig.email);
      label.textContent = 'Copied';
      icon.textContent = '✓';
      status.textContent = 'On your clipboard.';
    } catch {
      status.textContent = 'Could not copy. Please select the email address to copy it.';
    }
    reset = window.setTimeout(() => { resetCopy(); status.textContent = ''; }, 2400);
  });
  save.addEventListener('click', () => {
    resetCopy();
    try {
      downloadFile(buildVCard({ ...siteConfig }, location.href), 'Bentley-Minwa.vcf', 'text/vcard;charset=utf-8');
      status.textContent = 'Contact download started.';
    } catch {
      status.textContent = 'Could not download the contact.';
    }
  });
}
