// Twenty levels: each one swims faster and asks for more rings.
export const LEVELS = Array.from({ length: 20 }, (_, i) => ({
  number: i + 1,
  speed: 9 + i * 0.7,
  goal: 5 + Math.floor(i / 2),
  gap: 11 - Math.min(i * 0.2, 3),
  twinEvery: i < 5 ? 0 : i < 12 ? 4 : 2,
  sway: i < 8 ? 0 : Math.min((i - 7) * 0.12, 1.2),
}));

export const BOUND_X = 4;
export const BOUND_Y = 3;
export const SPAWN_Z = -40;
const SWIM = 7;

export const clampX = (x) => Math.max(-BOUND_X, Math.min(BOUND_X, x));
export const clampY = (y) => Math.max(-BOUND_Y, Math.min(BOUND_Y, y));

export function createDive(level, random = Math.random) {
  return { level, x: 0, y: 0, lives: 3, score: 0, rings: 0, combo: 0, safe: 0, travelled: 0, nextAt: 0, count: 0, nextId: 1, items: [], result: null, random };
}

/** 3 stars for no stings, 2 for one, 1 for two. */
export const starsFor = (dive) => (dive.result === 'won' ? dive.lives : 0);

function spawn(dive) {
  const { level, random } = dive;
  const kind = dive.count++ % 2 === 0 ? 'ring' : 'jelly';
  const x = (random() * 2 - 1) * (BOUND_X - 0.5);
  const y = (random() * 2 - 1) * (BOUND_Y - 0.5);
  dive.items.push({ kind, x, y, baseX: x, z: SPAWN_Z, done: false, id: dive.nextId++ });
  if (kind === 'ring' && level.twinEvery && dive.count % level.twinEvery === 1) {
    const side = x > 0 ? -1 : 1;
    const jx = clampX(x + side * 2.8);
    dive.items.push({ kind: 'jelly', x: jx, y, baseX: jx, z: SPAWN_Z, done: false, id: dive.nextId++ });
  }
}

/** Carries the swim straight into the next level: same spot, fresh lives, unique item ids. */
export function advance(dive, level) {
  return { ...createDive(level, dive.random), x: dive.x, y: dive.y, nextId: dive.nextId };
}

export function step(dive, dt, dx, dy) {
  const events = [];
  if (dive.result) return events;
  dive.x = clampX(dive.x + dx * SWIM * dt);
  dive.y = clampY(dive.y + dy * SWIM * dt);
  dive.safe = Math.max(0, dive.safe - dt);
  const move = dive.level.speed * dt;
  dive.travelled += move;
  if (dive.travelled >= dive.nextAt) {
    spawn(dive);
    dive.nextAt = dive.travelled + dive.level.gap;
  }
  for (const item of dive.items) {
    item.z += move;
    if (item.done) continue;
    if (item.kind === 'jelly') {
      if (dive.level.sway) item.x = clampX(item.baseX + Math.sin(item.z * 0.25 + item.id) * dive.level.sway);
      if (Math.abs(item.z) < 0.8 && Math.hypot(item.x - dive.x, item.y - dive.y) < 1.1 && !dive.safe) {
        item.done = true;
        dive.lives -= 1;
        dive.combo = 0;
        dive.safe = 1.5;
        events.push('sting');
        if (dive.lives === 0) {
          dive.result = 'lost';
          events.push('lost');
          return events;
        }
      }
    } else if (item.z >= 0) {
      item.done = true;
      if (Math.hypot(item.x - dive.x, item.y - dive.y) < 1.2) {
        dive.combo += 1;
        dive.rings += 1;
        dive.score += 10 * Math.min(dive.combo, 5);
        events.push('ring');
        if (dive.rings >= dive.level.goal) {
          dive.result = 'won';
          events.push('won');
          return events;
        }
      } else dive.combo = 0;
    }
  }
  dive.items = dive.items.filter((i) => i.z < 6);
  return events;
}
