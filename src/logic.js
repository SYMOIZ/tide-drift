export const BOUND_X = 4;
export const BOUND_Y = 3;
export const SPAWN_Z = -40;
const SWIM = 6;

export function createDive(random = Math.random) {
  return { x: 0, y: 0, lives: 3, score: 0, combo: 0, safe: 0, travelled: 0, nextAt: 0, count: 0, items: [], random };
}

export const speedFor = (travelled) => Math.min(9 + travelled / 60, 18);

export function step(dive, dt, dx, dy) {
  const events = [];
  if (dive.lives <= 0) return events;
  dive.x = Math.max(-BOUND_X, Math.min(BOUND_X, dive.x + dx * SWIM * dt));
  dive.y = Math.max(-BOUND_Y, Math.min(BOUND_Y, dive.y + dy * SWIM * dt));
  dive.safe = Math.max(0, dive.safe - dt);
  const move = speedFor(dive.travelled) * dt;
  dive.travelled += move;
  if (dive.travelled >= dive.nextAt) {
    const kind = dive.count++ % 2 === 0 ? 'ring' : 'jelly';
    dive.items.push({ kind, x: (dive.random() * 2 - 1) * (BOUND_X - 0.5), y: (dive.random() * 2 - 1) * (BOUND_Y - 0.5), z: SPAWN_Z, done: false, id: dive.count });
    dive.nextAt = dive.travelled + 11;
  }
  for (const item of dive.items) {
    item.z += move;
    if (item.done) continue;
    const distance = Math.hypot(item.x - dive.x, item.y - dive.y);
    if (item.kind === 'jelly') {
      if (Math.abs(item.z) < 0.8 && distance < 1.1 && !dive.safe) {
        item.done = true;
        dive.lives -= 1;
        dive.combo = 0;
        dive.safe = 1.5;
        events.push('sting');
        if (dive.lives === 0) events.push('over');
      }
    } else if (item.z >= 0) {
      item.done = true;
      if (distance < 1.2) {
        dive.combo += 1;
        dive.score += 10 * Math.min(dive.combo, 5);
        events.push('ring');
      } else dive.combo = 0;
    }
  }
  dive.items = dive.items.filter((i) => i.z < 6);
  return events;
}
