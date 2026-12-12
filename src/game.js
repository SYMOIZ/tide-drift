import { createDive, step, BOUND_X, BOUND_Y } from './logic.js';

export function createGame(ctx) {
  const { THREE, scene, camera, mesh, box, keys } = ctx;
  scene.fog = new THREE.Fog('#0b5f86', 14, 45);
  box(60, 1, 120, '#d8c38a', scene, 0, -6, -40);
  const weeds = [];
  for (let i = 0; i < 40; i++) {
    const h = 1 + Math.random() * 3;
    const weed = mesh(new THREE.ConeGeometry(0.3, h, 5), i % 3 ? '#1f9e6e' : '#e0708a', scene, (i % 2 ? 1 : -1) * (5.5 + Math.random() * 5), -5.5 + h / 2, -Math.random() * 60);
    weeds.push(weed);
  }
  const fish = new THREE.Group();
  mesh(new THREE.SphereGeometry(0.5, 12, 10), '#ffcf33', fish).scale.set(0.7, 0.85, 1.3);
  const tail = mesh(new THREE.ConeGeometry(0.4, 0.55, 4), '#ff8a1f', fish, 0, 0, 0.85);
  tail.rotation.x = -Math.PI / 2;
  tail.scale.x = 0.2;
  for (const x of [-0.3, 0.3]) mesh(new THREE.SphereGeometry(0.08, 8, 6), '#111111', fish, x, 0.12, -0.4);
  scene.add(fish);
  const views = new Map();
  let dive = createDive();
  let drag = null;
  let time = 0;

  function makeView(item) {
    const group = new THREE.Group();
    if (item.kind === 'ring') mesh(new THREE.TorusGeometry(1.05, 0.12, 8, 28), '#c8fbff', group);
    else {
      mesh(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#ff7ac3', group);
      for (let i = 0; i < 5; i++) box(0.07, 0.9, 0.07, '#ffb0dc', group, -0.4 + i * 0.2, -0.45, 0);
    }
    scene.add(group);
    return group;
  }
  function draw() {
    fish.position.set(dive.x, dive.y, 0);
    fish.visible = !dive.safe || Math.floor(dive.safe * 10) % 2 === 0;
    const live = new Set(dive.items.map((i) => i.id));
    for (const [id, view] of views) if (!live.has(id)) { scene.remove(view); views.delete(id); }
    for (const item of dive.items) {
      if (!views.has(item.id)) views.set(item.id, makeView(item));
      const view = views.get(item.id);
      view.position.set(item.x, item.y + (item.kind === 'jelly' ? Math.sin(time * 3 + item.id) * 0.1 : 0), item.z);
      view.visible = !(item.done && item.kind === 'ring');
    }
    ctx.score(dive.score);
    ctx.status(`Lives ${dive.lives} · combo x${Math.min(dive.combo, 5)}`);
  }

  return {
    reset() { dive = createDive(); drag = null; draw(); },
    resize(aspect) {
      const d = Math.max(1, 1.1 / aspect);
      camera.position.set(0, 1.2, 9 * d);
      camera.lookAt(0, 0, -4);
    },
    pointer(type, x, y) {
      if (type === 'down') drag = { x, y };
      else if (type === 'move' && drag) {
        const scale = 12 / Math.min(innerWidth, innerHeight);
        dive.x = Math.max(-BOUND_X, Math.min(BOUND_X, dive.x + (x - drag.x) * scale));
        dive.y = Math.max(-BOUND_Y, Math.min(BOUND_Y, dive.y - (y - drag.y) * scale));
        drag = { x, y };
      } else if (type !== 'move') drag = null;
    },
    update(dt) {
      time += dt;
      tail.rotation.z = Math.sin(time * 12) * 0.35;
      for (const weed of weeds) { weed.position.z += dt * 7; if (weed.position.z > 8) weed.position.z -= 60; }
      const dx = (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA'));
      const dy = (keys.has('ArrowUp') || keys.has('KeyW')) - (keys.has('ArrowDown') || keys.has('KeyS'));
      for (const event of step(dive, dt, dx, dy)) {
        if (event === 'ring') ctx.tone(600 + Math.min(dive.combo, 5) * 90, 0.18, 'sine');
        if (event === 'sting') ctx.tone(120, 0.35, 'sawtooth');
        if (event === 'over') { draw(); ctx.over('Stung out', `You swam ${Math.round(dive.travelled)} metres.`); return; }
      }
      draw();
    },
    info() {
      const ahead = (kind) => {
        const item = dive.items.filter((i) => i.kind === kind && !i.done && i.z < 0).sort((a, b) => b.z - a.z)[0];
        return item ? [item.x - dive.x, item.y - dive.y] : null;
      };
      return { lives: dive.lives, target: ahead('ring'), hazard: ahead('jelly') };
    },
  };
}
