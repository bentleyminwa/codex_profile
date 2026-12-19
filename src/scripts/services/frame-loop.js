// @ts-check

/** @param {(seconds: number) => boolean} update */
export function createFrameLoop(update) {
  let frame = 0;
  let previous = 0;
  function tick(/** @type {number} */ now) {
    frame = 0;
    const seconds = previous ? (now - previous) / 1000 : 0;
    previous = now;
    if (update(seconds)) frame = requestAnimationFrame(tick);
    else previous = 0;
  }
  return {
    start() { if (!frame) { previous = 0; frame = requestAnimationFrame(tick); } },
    stop() { if (frame) cancelAnimationFrame(frame); frame = 0; previous = 0; }
  };
}
