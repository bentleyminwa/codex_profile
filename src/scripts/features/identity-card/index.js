// @ts-check
import { createPendulum, pushPendulum, stepPendulum, isSettled, settlePendulum, resistPull, isTap, PHYSICS } from '../../domain/physics.js';
import { createFrameLoop } from '../../services/frame-loop.js';
import { mediaQuery } from '../../services/media.js';
import { byId } from '../../shared/dom.js';

export function startIdentityCard() {
  const pin = byId('pin', HTMLDivElement);
  const pendulum = byId('pendulum', HTMLDivElement);
  const grip = byId('card-grip', HTMLDivElement);
  const flipper = byId('card-flipper', HTMLDivElement);
  const front = byId('card-front', HTMLDivElement);
  const back = byId('card-back', HTMLDivElement);
  const turn = byId('turn-card', HTMLButtonElement);
  const swing = byId('swing-card', HTMLButtonElement);
  const read = byId('read-back', HTMLButtonElement);
  const status = byId('card-status', HTMLSpanElement);
  const motion = mediaQuery('(prefers-reduced-motion: reduce)');
  const state = createPendulum();
  const stage = byId('object-stage', HTMLDivElement);
  let length = 0;
  function measure() {
    const scale = Number(getComputedStyle(stage).getPropertyValue('--s')) || 1;
    length = (pendulum.offsetHeight - grip.offsetHeight / 2) * scale;
  }
  measure();
  window.addEventListener('resize', measure);
  let flipped = false;
  /** @type {{id: number, x: number, y: number, time: number, offset: number, distance: number, dragging: boolean} | null} */
  let press = null;

  function render() {
    pendulum.style.setProperty('--angle', `${-state.angle}rad`);
    grip.style.setProperty('--clip-angle', `${-state.clip}rad`);
    pendulum.style.setProperty('--drop', `${state.drop}px`);
  }

  const loop = createFrameLoop(seconds => {
    if (motion.matches) { settlePendulum(state); render(); return false; }
    stepPendulum(state, seconds, length);
    if (isSettled(state)) { settlePendulum(state); render(); return false; }
    render();
    return true;
  });

  function flip() {
    flipped = !flipped;
    flipper.classList.toggle('is-flipped', flipped);
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
    const label = turn.querySelector('.control-label');
    if (!label) throw new Error('Card turn button needs a label.');
    label.textContent = flipped ? 'Show the front' : 'Turn it over';
    read.textContent = flipped ? '← Front of the card' : 'Read the back of the card →';
    status.textContent = flipped ? 'Back of the card showing.' : 'Front of the card showing.';
  }

  /** @param {number} x @param {number} y */
  function pointerAngle(x, y) {
    const rect = pin.getBoundingClientRect();
    return Math.atan2(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
  }

  /** @param {number} direction */
  function push(direction) {
    if (motion.matches) { status.textContent = 'Swing disabled by reduced motion preference.'; return; }
    pushPendulum(state, direction, length);
    loop.start();
  }

  grip.tabIndex = 0;
  grip.setAttribute('aria-label', 'Identity card. Press Enter or Space to turn it over.');
  grip.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); flip(); }
  });
  grip.addEventListener('pointerdown', event => {
    if (press || event.button !== 0) return;
    const angle = pointerAngle(event.clientX, event.clientY);
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp,
      offset: angle - state.angle, distance: 0, dragging: false };
    loop.stop();
    state.intro = 0;
    grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener('pointermove', event => {
    if (!press || event.pointerId !== press.id) return;
    press.distance = Math.max(press.distance, Math.hypot(event.clientX - press.x, event.clientY - press.y));
    if (press.distance >= PHYSICS.tapDistance) press.dragging = true;
    if (!press.dragging || motion.matches) return;
    state.target = resistPull(pointerAngle(event.clientX, event.clientY) - press.offset);
    state.intro = 0;
    state.drop = 0;
    state.dropSpeed = 0;
    loop.start();
  });

  /** @param {PointerEvent} event @param {boolean} cancelled */
  function release(event, cancelled) {
    if (!press || event.pointerId !== press.id) return;
    const current = press;
    press = null;
    const distance = Math.max(current.distance, Math.hypot(event.clientX - current.x, event.clientY - current.y));
    if (!cancelled && isTap(event.timeStamp - current.time, distance)) flip();
    state.target = null;
    if (cancelled || !current.dragging) state.speed = 0;
    if (!motion.matches) loop.start();
  }
  grip.addEventListener('pointerup', event => release(event, false));
  grip.addEventListener('pointercancel', event => release(event, true));
  grip.addEventListener('lostpointercapture', event => release(event, true));
  turn.addEventListener('click', flip);
  read.addEventListener('click', flip);
  swing.addEventListener('click', () => push(state.angle > 0 ? 1 : -1));
  swing.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      push(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  motion.addEventListener('change', () => {
    loop.stop();
    if (motion.matches) { settlePendulum(state); render(); }
  });
  render();
  if (motion.matches) { settlePendulum(state); render(); }
  else loop.start();
}
