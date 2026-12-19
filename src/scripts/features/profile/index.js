// @ts-check
import { siteConfig } from '../../config/site.config.js';
import { byId } from '../../shared/dom.js';

export function startProfile() {
  const name = byId('profile-name', HTMLHeadingElement);
  const parts = name.querySelectorAll('span');
  if (parts.length !== 2) throw new Error('Profile name requires two spans.');
  parts[0].textContent = siteConfig.givenName;
  parts[1].textContent = siteConfig.familyName;
  byId('card-given', HTMLSpanElement).textContent = siteConfig.givenName;
  byId('card-family', HTMLSpanElement).textContent = siteConfig.familyName;
  byId('card-role', HTMLDivElement).textContent = siteConfig.role.toUpperCase();
  byId('card-signature', HTMLSpanElement).textContent = `${siteConfig.familyName[0]}. ${siteConfig.givenName}`;
  byId('back-email', HTMLSpanElement).textContent = siteConfig.email;
  byId('profile-role', HTMLParagraphElement).textContent = `· ${siteConfig.role} ·`;
  for (const brand of document.querySelectorAll('.card-brand')) {
    if (!(brand instanceof HTMLElement)) throw new Error('Card brand must be an HTML element.');
    brand.textContent = siteConfig.givenName.toUpperCase();
  }
  document.title = `${siteConfig.givenName} ${siteConfig.familyName} — Personal identity`;
  const photo = byId('portrait', HTMLImageElement);
  const fallback = byId('portrait-fallback', HTMLSpanElement);
  function showFallback() { photo.hidden = true; fallback.hidden = false; }
  photo.addEventListener('error', showFallback);
  photo.alt = `Portrait of ${siteConfig.givenName} ${siteConfig.familyName}`;
  photo.src = siteConfig.portrait;
  if (photo.complete && !photo.naturalWidth) showFallback();
  byId('copyright', HTMLSpanElement).textContent = `© ${new Date().getFullYear()} Bentley Minwa — one of one`;
}
