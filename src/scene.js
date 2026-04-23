/**
 * scene.js
 * Builds all Three.js geometry: stars, earth, moon, colony,
 * enemy Zakus, cockpit frame, joystick, and lighting.
 */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

// ── Materials (shared) ─────────────────────────────────────
const MATS = {
  frame: new THREE.MeshStandardMaterial({ color: 0x0a1825, metalness: 0.9, roughness: 0.3 }),
  frameGlow: new THREE.MeshStandardMaterial({
    color: 0x001833, emissive: 0x0044aa, emissiveIntensity: 1,
  }),
  zakulGreen: new THREE.MeshStandardMaterial({ color: 0x556633, metalness: 0.7, roughness: 0.4 }),
  zakuHead:   new THREE.MeshStandardMaterial({ color: 0x445522, metalness: 0.6 }),
  zakuEye:    new THREE.MeshStandardMaterial({ color: 0xff2200, emissive: 0xff1100, emissiveIntensity: 2 }),
  joystickGrip: new THREE.MeshStandardMaterial({ color: 0xcc0000, emissive: 0x660000, emissiveIntensity: 0.8 }),
};

// ── Stars ──────────────────────────────────────────────────
export function buildStarfield(scene) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(5000 * 3);
  for (let i = 0; i < positions.length; i++) {
    positions[i] = (Math.random() - 0.5) * 600;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xaaddff, size: 0.5, transparent: true, opacity: 0.85,
  })));
}

// ── Earth ──────────────────────────────────────────────────
export function buildEarth(scene) {
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(30, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x1a4477, emissive: 0x051525, emissiveIntensity: 0.3, roughness: 0.7,
    }),
  );
  earth.position.set(50, -20, -200);

  // Cloud layer
  earth.add(new THREE.Mesh(
    new THREE.SphereGeometry(30.7, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0x88bbdd, transparent: true, opacity: 0.15, roughness: 1 }),
  ));

  scene.add(earth);
  return earth;
}

// ── Moon ───────────────────────────────────────────────────
export function buildMoon(scene) {
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(8, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0x888878, roughness: 0.95 }),
  );
  moon.position.set(-150, 40, -350);
  scene.add(moon);
  return moon;
}

// ── Space Colony ───────────────────────────────────────────
export function buildColony(scene) {
  const col = new THREE.Mesh(
    new THREE.CylinderGeometry(8, 8, 60, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x2a3d50, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }),
  );
  col.position.set(-100, 15, -280);
  col.rotation.z = Math.PI / 4;
  scene.add(col);

  // End caps
  [-1, 1].forEach((s) => {
    const cap = new THREE.Mesh(
      new THREE.CircleGeometry(8, 16),
      new THREE.MeshStandardMaterial({ color: 0x1a2d3a, metalness: 0.9 }),
    );
    cap.position.set(-100, 15 + s * 30, -280);
    cap.rotation.set(Math.PI / 2, 0, Math.PI / 4);
    scene.add(cap);
  });

  return col;
}

// ── Enemy Zakus ────────────────────────────────────────────
const ENEMY_POSITIONS = [
  [-30, 8, -90],
  [25, 12, -110],
  [-15, -8, -140],
  [40, -15, -120],
];

export function buildEnemies(scene) {
  return ENEMY_POSITIONS.map((pos, i) => {
    const group = new THREE.Group();

    // Torso
    group.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 1.0), MATS.zakulGreen));

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), MATS.zakuHead);
    head.position.y = 1.5;
    group.add(head);

    // Mono-eye
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), MATS.zakuEye);
    eye.position.set(0, 1.5, 0.5);
    group.add(eye);

    // Shoulders
    [-1.2, 1.2].forEach((sx) => {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 8), MATS.zakuHead);
      sh.position.set(sx, 0.7, 0);
      group.add(sh);
    });

    // Legs
    [-0.5, 0.5].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.55), MATS.zakulGreen);
      leg.position.set(lx, -1.7, 0);
      group.add(leg);
    });

    // Lock ring (hidden until locked)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.0, 24),
      new THREE.MeshBasicMaterial({ color: 0xff3300, side: THREE.DoubleSide, transparent: true, opacity: 0 }),
    );
    group.add(ring);

    group.position.set(...pos);
    scene.add(group);

    return {
      mesh:    group,
      baseY:   pos[1],
      phase:   (i / ENEMY_POSITIONS.length) * Math.PI * 2,
      ring,
      locked:  false,
    };
  });
}

// ── Cockpit Frame ──────────────────────────────────────────
export function buildCockpitFrame(scene) {
  const frameGroup = new THREE.Group();

  // Side ribs
  [-1.7, 1.7].forEach((x) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.5, 0.05), MATS.frame);
    rib.position.set(x, 0, 0.6);
    frameGroup.add(rib);
  });

  // Top bar
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.05, 0.05), MATS.frame);
  top.position.set(0, 1.2, 0.6);
  frameGroup.add(top);

  // Console glow strip
  const strip = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 0.04), MATS.frameGlow);
  strip.position.set(0, -0.75, 0.45);
  frameGroup.add(strip);

  // Indicator dots
  for (let i = 0; i < 5; i++) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0x00aaff, emissive: 0x0066ff, emissiveIntensity: 1.5 }),
    );
    dot.position.set(-1.0 + i * 0.5, -0.78, 0.44);
    frameGroup.add(dot);
  }

  scene.add(frameGroup);
  return frameGroup;
}

// ── Joystick ───────────────────────────────────────────────
export function buildJoystick(scene) {
  // Base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.05, 8), MATS.frame);
  base.position.set(1.1, -1.0, 0.3);
  scene.add(base);

  // Stick
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 8), MATS.frame);
  stick.position.set(1.12, -0.88, 0.27);
  stick.rotation.z = 0.15;
  scene.add(stick);

  // Grip top
  const grip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), MATS.joystickGrip);
  grip.position.set(1.16, -0.76, 0.24);
  scene.add(grip);
}

// ── Lighting ───────────────────────────────────────────────
export function buildLighting(scene) {
  scene.add(new THREE.AmbientLight(0x112233, 0.5));

  const sun = new THREE.DirectionalLight(0xffeedd, 1.2);
  sun.position.set(100, 60, -50);
  scene.add(sun);

  const cockpitLight = new THREE.PointLight(0x0088ff, 0.8, 12);
  cockpitLight.position.set(0, 0, 1);
  scene.add(cockpitLight);

  return { cockpitLight };
}
