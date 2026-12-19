// @ts-check

export const PHYSICS = Object.freeze({
  gravity: 10900,
  minGravity: 18,
  maxGravity: 36,
  damping: 2.2,
  airDrag: 0.55,
  substeps: 4,
  maxFrame: 0.04,
  pullLimit: 0.9,
  softZone: 0.16,
  dragSpring: 380,
  dragDamping: 36,
  clipSpring: 70,
  clipDamping: 6,
  clipCoupling: 0.44,
  clipReferenceGravity: 24,
  clipCouplingMin: 0.75,
  clipLimit: 0.35,
  dropSpring: 115,
  dropDamping: 15,
  dropDistance: 44,
  initialAngle: 0.09,
  introDamping: 7,
  introDuration: 1,
  pushAngle: 13 * Math.PI / 180,
  pushGain: 1.55,
  maxSpeed: 8,
  restAngle: 0.006,
  restSpeed: 0.035,
  restDrop: 0.1,
  restDropSpeed: 0.5,
  tapDuration: 450,
  tapDistance: 6
});

/** @typedef {{angle: number, speed: number, clip: number, clipSpeed: number, drop: number, dropSpeed: number, intro: number, target: number | null}} Pendulum */

/** @returns {Pendulum} */
export function createPendulum() {
  return { angle: PHYSICS.initialAngle, speed: 0, clip: 0, clipSpeed: 0,
    drop: -PHYSICS.dropDistance, dropSpeed: 0, intro: PHYSICS.introDuration, target: null };
}

/** @param {number} value @param {number} min @param {number} max */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** @param {number} length */
export function gravityForLength(length) {
  return clamp(PHYSICS.gravity / Math.max(1, length), PHYSICS.minGravity, PHYSICS.maxGravity);
}

/** Smoothly approach the pull limit. @param {number} angle */
export function resistPull(angle) {
  const threshold = PHYSICS.pullLimit - PHYSICS.softZone;
  const magnitude = Math.abs(angle);
  if (magnitude <= threshold) return angle;
  return Math.sign(angle) * (threshold + PHYSICS.softZone *
    Math.tanh((magnitude - threshold) / PHYSICS.softZone));
}

/** @param {Pendulum} state @param {number} direction @param {number} length */
export function pushPendulum(state, direction, length) {
  state.intro = 0;
  state.target = null;
  const speed = PHYSICS.pushGain * PHYSICS.pushAngle * Math.sqrt(gravityForLength(length));
  state.speed = clamp(state.speed + direction * speed, -PHYSICS.maxSpeed, PHYSICS.maxSpeed);
}

/** Semi-implicit Euler integration. @param {Pendulum} state @param {number} seconds @param {number} length */
export function stepPendulum(state, seconds, length) {
  const dt = clamp(seconds, 0, PHYSICS.maxFrame) / PHYSICS.substeps;
  const gravity = gravityForLength(length);
  for (let i = 0; i < PHYSICS.substeps; i++) {
    const dragForce = state.target === null ? 0 :
      PHYSICS.dragSpring * (state.target - state.angle) - PHYSICS.dragDamping * state.speed;
    const acceleration = -gravity * Math.sin(state.angle) -
      (PHYSICS.damping + (state.intro > 0 ? PHYSICS.introDamping : 0)) * state.speed -
      PHYSICS.airDrag * state.speed * Math.abs(state.speed) + dragForce;
    state.speed = clamp(state.speed + acceleration * dt, -PHYSICS.maxSpeed, PHYSICS.maxSpeed);
    const bound = PHYSICS.pullLimit + PHYSICS.softZone;
    state.angle = clamp(state.angle + state.speed * dt, -bound, bound);
    if (Math.abs(state.angle) >= bound && state.speed * state.angle > 0) state.speed = 0;
    const clipAcceleration = -PHYSICS.clipSpring * state.clip -
      PHYSICS.clipDamping * state.clipSpeed -
      PHYSICS.clipCoupling * clamp(PHYSICS.clipReferenceGravity / gravity, PHYSICS.clipCouplingMin, 1) * acceleration;
    state.clipSpeed += clipAcceleration * dt;
    state.clip = clamp(state.clip + state.clipSpeed * dt, -PHYSICS.clipLimit, PHYSICS.clipLimit);
    state.dropSpeed += (-PHYSICS.dropSpring * state.drop - PHYSICS.dropDamping * state.dropSpeed) * dt;
    state.drop += state.dropSpeed * dt;
    state.intro = Math.max(0, state.intro - dt);
  }
  return state;
}

/** @param {Pendulum} state */
export function isSettled(state) {
  return state.target === null && Math.abs(state.angle) < PHYSICS.restAngle &&
    Math.abs(state.speed) < PHYSICS.restSpeed && Math.abs(state.clip) < PHYSICS.restAngle &&
    Math.abs(state.clipSpeed) < PHYSICS.restSpeed && Math.abs(state.drop) < PHYSICS.restDrop &&
    Math.abs(state.dropSpeed) < PHYSICS.restDropSpeed;
}

/** @param {Pendulum} state */
export function settlePendulum(state) {
  Object.assign(state, { angle: 0, speed: 0, clip: 0, clipSpeed: 0, drop: 0, dropSpeed: 0,
    intro: 0, target: null });
}

/** @param {number} duration @param {number} distance */
export function isTap(duration, distance) {
  return duration >= 0 && duration < PHYSICS.tapDuration && distance < PHYSICS.tapDistance;
}
