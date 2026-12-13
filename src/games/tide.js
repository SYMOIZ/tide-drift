import { LEVELS, createDive, advance, step, starsFor, clampX, clampY } from '../logic/tide.js';

export default {
  id: 'tide', name: 'Tide Drift', icon: '🐠', levels: LEVELS,
  about: 'Swim through rings, dodge jellyfish',
  describe: (l) => `${l.goal} rings`,
  mount(s) {
    const { THREE, paint, mesh } = s;
    const scene = s.scene([16, 48]);
    const camera = s.camera(48);
    const floor = new THREE.PlaneGeometry(70, 130, 36, 70);
    floor.rotateX(-Math.PI / 2);
    const points = floor.attributes.position;
    for (let i = 0; i < points.count; i++) points.setY(i, Math.sin(points.getX(i) * 0.6) * Math.cos(points.getZ(i) * 0.4) * 0.7);
    floor.computeVertexNormals();
    mesh(floor, paint.sand, scene, 0, -6, -45);
    const scenery = [];
    for (let i = 0; i < 70; i++) {
      const clump = new THREE.Group();
      const side = i % 2 ? 1 : -1;
      for (let j = 0; j < 3; j++) {
        const height = 0.8 + Math.random() * 3;
        mesh(new THREE.ConeGeometry(0.22, height, 5), i % 3 ? paint.weedA : paint.weedB, clump, (j - 1) * 0.45, height / 2, Math.random() * 0.4);
      }
      if (i % 5 === 0) mesh(new THREE.DodecahedronGeometry(0.9), paint.weedB, clump, side, 0.3, 0);
      clump.position.set(side * (5.5 + Math.random() * 8), -6, -Math.random() * 80);
      scene.add(clump);
      scenery.push(clump);
    }
    const bubbles = Array.from({ length: 60 }, () => mesh(new THREE.SphereGeometry(0.04 + Math.random() * 0.07, 8, 6), paint.bubble, scene, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12, -Math.random() * 30));

    const fish = new THREE.Group();
    mesh(new THREE.SphereGeometry(0.5, 18, 14), paint.fish, fish).scale.set(0.72, 0.9, 1.35);
    const tail = new THREE.Group();
    tail.position.z = 0.62;
    const blade = mesh(new THREE.ConeGeometry(0.42, 0.6, 4), paint.fin, tail, 0, 0, 0.25);
    blade.rotation.x = -Math.PI / 2;
    blade.scale.x = 0.2;
    fish.add(tail);
    mesh(new THREE.ConeGeometry(0.2, 0.45, 4), paint.fin, fish, 0, 0.55, 0.05).scale.x = 0.25;
    for (const side of [-1, 1]) {
      mesh(new THREE.ConeGeometry(0.13, 0.4, 4), paint.fin, fish, side * 0.45, -0.12, 0).rotation.z = side * 2;
      mesh(new THREE.SphereGeometry(0.11, 10, 8), paint.white, fish, side * 0.27, 0.13, -0.45);
      mesh(new THREE.SphereGeometry(0.06, 8, 6), paint.dark, fish, side * 0.34, 0.13, -0.5);
    }
    scene.add(fish);

    const ringGeo = new THREE.TorusGeometry(1.05, 0.13, 10, 32);
    const capGeo = new THREE.SphereGeometry(0.72, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const armGeo = new THREE.CylinderGeometry(0.035, 0.02, 1, 5);
    const views = new Map();
    const makeItem = (kind) => {
      const group = new THREE.Group();
      if (kind === 'ring') mesh(ringGeo, paint.ring, group);
      else {
        mesh(capGeo, paint.jelly, group);
        for (let i = 0; i < 6; i++) mesh(armGeo, paint.jelly, group, Math.cos(i) * 0.42, -0.45, Math.sin(i) * 0.42);
      }
      scene.add(group);
      return group;
    };
    let dive = null;
    let drag = null;
    let speed = 3;

    return {
      scene,
      camera,
      resize() {},
      preview() { dive = null; },
      start(level) { dive = createDive(level); drag = null; },
      advance(level) { dive = advance(dive, level); },
      update(dt, keys) {
        const dx = (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA'));
        const dy = (keys.has('ArrowUp') || keys.has('KeyW')) - (keys.has('ArrowDown') || keys.has('KeyS'));
        return step(dive, dt, dx, dy).map((e) => ({ ring: 'good', sting: 'bad' })[e] ?? e);
      },
      pointer(type, x, y) {
        if (type === 'down') drag = { x, y };
        else if (type === 'move' && drag) {
          const scale = 12 / Math.min(innerWidth, innerHeight);
          dive.x = clampX(dive.x + (x - drag.x) * scale);
          dive.y = clampY(dive.y - (y - drag.y) * scale);
          drag = { x, y };
        } else if (type !== 'move') drag = null;
      },
      draw(time, dt) {
        speed = dive ? dive.level.speed : 3;
        const aspect = camera.aspect;
        if (dive) {
          camera.position.set(dive.x * 0.25, 1.2 + dive.y * 0.2, 9 * Math.max(1, 1.1 / aspect));
          camera.lookAt(dive.x * 0.15, dive.y * 0.1, -4);
          fish.position.set(dive.x, dive.y, 0);
          fish.rotation.set(0, 0, 0);
          fish.scale.setScalar(1);
          fish.visible = !dive.safe || Math.floor(dive.safe * 10) % 2 === 0;
        } else {
          camera.position.set(0, 0.5, 9);
          camera.lookAt(0, 0, 0);
          fish.visible = true;
          fish.position.set(Math.sin(time * 0.5) * 1.2, (aspect < 1 ? 2.7 : 2.3) + Math.sin(time * 1.3) * 0.15, 0);
          fish.rotation.set(0, -Math.PI / 2 + Math.cos(time * 0.5) * 0.9, 0);
          fish.scale.setScalar(aspect < 1 ? 0.9 : 1);
        }
        tail.rotation.y = Math.sin(time * (8 + speed * 0.4)) * 0.45;
        for (const clump of scenery) { clump.position.z += dt * speed * 0.7; if (clump.position.z > 10) clump.position.z -= 80; }
        for (const b of bubbles) { b.position.y += dt * 0.8; b.position.z += dt * speed * 0.5; if (b.position.y > 7) b.position.y -= 13; if (b.position.z > 6) b.position.z -= 34; }
        const items = dive ? dive.items : [];
        const live = new Set(items.map((i) => i.id));
        for (const [id, view] of views) if (!live.has(id)) { scene.remove(view); views.delete(id); }
        for (const item of items) {
          if (!views.has(item.id)) views.set(item.id, makeItem(item.kind));
          const view = views.get(item.id);
          view.position.set(item.x, item.y + (item.kind === 'jelly' ? Math.sin(time * 3 + item.id) * 0.1 : 0), item.z);
          view.visible = !(item.kind === 'ring' && item.done);
        }
      },
      hud: () => ({ goal: `○ ${dive.rings}/${dive.level.goal}`, extra: '♥'.repeat(dive.lives) || '—', progress: dive.rings / dive.level.goal, hint: dive.level.number === 1 && dive.rings === 0 ? 'Drag to swim' : '' }),
      stars: () => starsFor(dive),
      score: () => dive.score,
      info() {
        if (!dive) return {};
        const ahead = (kind) => {
          const item = dive.items.filter((i) => i.kind === kind && !i.done && i.z < 0).sort((a, b) => b.z - a.z)[0];
          return item ? [item.x - dive.x, item.y - dive.y] : null;
        };
        return { target: ahead('ring'), hazard: ahead('jelly') };
      },
    };
  },
};
