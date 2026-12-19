// @ts-check
import { initialTypeState, nextTypeStep } from '../../domain/typewriter.js';
import { siteConfig } from '../../config/site.config.js';
import { mediaQuery } from '../../services/media.js';
import { byId } from '../../shared/dom.js';

export function startTagline() {
  const text = byId('tagline-text', HTMLSpanElement);
  byId('tagline-accessible', HTMLSpanElement).textContent = siteConfig.taglines.join(' ');
  const motion = mediaQuery('(prefers-reduced-motion: reduce)');
  let state = initialTypeState();
  let timer = 0;
  function stop() { window.clearTimeout(timer); timer = 0; }
  function tick() {
    if (document.hidden || motion.matches) return;
    const next = nextTypeStep(state, siteConfig.taglines);
    state = next.state;
    text.textContent = next.text;
    timer = window.setTimeout(tick, next.delay);
  }
  function sync() {
    stop();
    if (motion.matches) text.textContent = siteConfig.taglines.join(' / ');
    else if (!document.hidden) tick();
  }
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  sync();
}
