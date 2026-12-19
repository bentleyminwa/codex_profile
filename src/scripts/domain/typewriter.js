// @ts-check

export const TYPE_TIMING = Object.freeze({ type: 75, hold: 1700, erase: 38, between: 350 });

/** @typedef {{phrase: number, count: number, phase: 'type' | 'hold' | 'erase'}} TypeState */
/** @returns {TypeState} */
export function initialTypeState() {
  return { phrase: 0, count: 0, phase: 'type' };
}

/** @param {TypeState} state @param {readonly string[]} phrases */
export function nextTypeStep(state, phrases) {
  if (!phrases.length) throw new Error('At least one tagline is required.');
  const phrase = phrases[state.phrase] ?? '';
  let next = { ...state };
  /** @type {number} */
  let delay = TYPE_TIMING.type;
  if (state.phase === 'type') {
    next.count = Math.min(state.count + 1, phrase.length);
    if (next.count === phrase.length) {
      next.phase = 'hold';
      delay = TYPE_TIMING.hold;
    }
  } else if (state.phase === 'hold') {
    next.phase = 'erase';
    delay = TYPE_TIMING.erase;
  } else {
    next.count = Math.max(0, state.count - 1);
    delay = TYPE_TIMING.erase;
    if (next.count === 0) {
      next.phrase = (state.phrase + 1) % phrases.length;
      next.phase = 'type';
      delay = TYPE_TIMING.between;
    }
  }
  return { state: next, text: (phrases[next.phrase] ?? '').slice(0, next.count), delay };
}
