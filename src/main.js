/**
 * main.js
 * Entry point for the RX-78-2 Gundam VR Cockpit.
 *
 * Orchestrates:
 *   - Three.js renderer + scene
 *   - LookControls  (mouse / touch / gyro)
 *   - LaunchSequence
 *   - HARO AI chat
 *   - Beam-fire & exhaust particle systems
 *   - Animation loop
 */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

import {
  buildStarfield,
  buildEarth,
  buildMoon,
  buildColony,
  buildEnemies,
  buildCockpitFrame,
  buildJoystick,
  buildLighting,
} from './scene.js';

import { LookControls }  from './controls.js';
import { LaunchSequence } from './launch.js';
import { Haro }          from './haro.js';

// ── Renderer ────────────────────────────────────────────────
const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('gc'));

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x00010a);

// ── Scene ───────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.fog   = new THREE.FogExp2(0x000010, 0.008);

// ── Camera ──────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.01, 1000);
camera.position.set(0, 0, 0);
camera.rotation.order = 'YXZ';

// ── Build Scene ─────────────────────────────────────────────
buildStarfield(scene);
const earth        = buildEarth(scene);
const moon         = buildMoon(scene);
const colony       = buildColony(scene);
const enemies      = buildEnemies(scene);
const frameGroup   = buildCockpitFrame(scene);
buildJoystick(scene);
const { cockpitLight } = buildLighting(scene);

// ── Controls ────────────────────────────────────────────────
const controls = new LookControls(canvas);

// ── State ───────────────────────────────────────────────────
let launched   = false;
let speed      = 0;       // km/s (visual only)
let shakeAmt   = 0;

// ── Beam Shots ──────────────────────────────────────────────
const beamMat = new THREE.MeshStandardMaterial({
  color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 3,
});
const beamGeo = new THREE.CylinderGeometry(0.04, 0.04, 6, 6);
const activeBeams = [];

function fireBeam() {
  const beam = new THREE.Mesh(beamGeo, beamMat);
  const dir  = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  beam.position.copy(camera.position);
  beam.quaternion.copy(camera.quaternion);
  beam.rotateX(Math.PI / 2);
  beam.userData.dir = dir;
  scene.add(beam);
  activeBeams.push(beam);
  setTimeout(() => { scene.remove(beam); activeBeams.splice(activeBeams.indexOf(beam), 1); }, 500);
}

canvas.addEventListener('click', () => { if (launched) fireBeam(); });

// ── Exhaust Particles ───────────────────────────────────────
const exhaust = [];

function spawnExhaust() {
  const p = new THREE.Mesh(
    new THREE.SphereGeometry(0.1 + Math.random() * 0.15, 5, 5),
    new THREE.MeshStandardMaterial({
      color:             new THREE.Color().setHSL(0.07, 1, 0.6),
      emissive:          new THREE.Color().setHSL(0.08, 1, 0.5),
      emissiveIntensity: 2,
      transparent:       true,
      opacity:           0.9,
    }),
  );
  p.position.set((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 1.2);
  scene.add(p);
  exhaust.push({
    mesh: p,
    life: 1,
    vel:  new THREE.Vector3(
      (Math.random() - 0.5) * 0.06,
      (Math.random() - 0.5) * 0.06,
      0.15 + Math.random() * 0.1,
    ),
  });
}

// ── HUD Helpers ─────────────────────────────────────────────
function setHud(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// ── HARO AI ─────────────────────────────────────────────────
const haro = new Haro({
  onCommand(cmd) {
    if (cmd.includes('fire') || cmd.includes('shoot')) fireBeam();
    if (cmd.includes('boost') || cmd.includes('thrust')) {
      speed     = Math.min(200, speed + 25);
      shakeAmt  = 0.02;
    }
    if (cmd.includes('evade') || cmd.includes('dodge')) {
      controls._tYaw += Math.random() > 0.5 ? 0.5 : -0.5;
      shakeAmt = 0.018;
    }
  },
});

// ── Launch Sequence ──────────────────────────────────────────
const launch = new LaunchSequence({
  onStep({ reactor, thrust, vel, heat }) {
    setHud('h-spd', `SPD: ${vel} km/s`);
    setHud('h-thr', `THR: ${thrust > 0 ? thrust + ' kN' : 'IDLE'}`);
    setHud('h-heat', `HEAT: ${heat}%`);
    if (thrust > 100) shakeAmt = 0.015;
  },
  onLaunch() {
    launched = true;
    speed    = 95;
    setHud('h-spd', 'SPD: 95 km/s');
    setHud('h-thr', 'THR: FULL');

    // Lock enemies
    enemies.forEach((e) => {
      e.locked              = true;
      e.ring.material.opacity = 0.6;
    });

    // HARO post-launch briefing
    haro.briefing(
      "We're clear of the catapult. Minovsky density nominal. " +
      "4 Zaku IIs locked — closest at 90 klicks. " +
      "Drag to scan the sector. Click to fire."
    );
  },
});

launch.start();

// ── Clock ────────────────────────────────────────────────────
const clock = new THREE.Clock();

// ── Animation Loop ───────────────────────────────────────────
renderer.setAnimationLoop(() => {
  const elapsed = clock.getElapsedTime();
  clock.getDelta(); // consume delta to keep clock accurate

  // Camera look
  controls.update();
  const shakeX = launched ? (Math.random() - 0.5) * shakeAmt : 0;
  const shakeY = launched ? (Math.random() - 0.5) * shakeAmt : 0;
  camera.rotation.y = controls.yaw   + shakeX;
  camera.rotation.x = controls.pitch + shakeY;

  // Forward movement
  if (launched && speed > 0) {
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, controls.yaw, 0, 'YXZ'))
    );
    camera.position.addScaledVector(fwd, speed * 0.0003);
    shakeAmt = Math.max(0.003, shakeAmt * 0.9995);
  }

  // Exhaust
  if (launched && Math.random() < 0.35) spawnExhaust();
  for (let i = exhaust.length - 1; i >= 0; i--) {
    const p = exhaust[i];
    p.life -= 0.05;
    p.mesh.position.addScaledVector(p.vel, 1);
    p.mesh.material.opacity = p.life * 0.8;
    if (p.life <= 0) { scene.remove(p.mesh); exhaust.splice(i, 1); }
  }

  // Beam shots
  activeBeams.forEach((b) => b.position.addScaledVector(b.userData.dir, 1.8));

  // Enemy animation
  enemies.forEach((e) => {
    e.mesh.position.y  = e.baseY + Math.sin(elapsed * 0.5 + e.phase) * 0.4;
    e.mesh.rotation.y += 0.006;
    if (e.locked) {
      e.ring.material.opacity = 0.4 + Math.sin(elapsed * 4 + e.phase) * 0.25;
      e.ring.rotation.z      += 0.015;
    }
  });

  // Passive rotations
  earth.rotation.y  += 0.0001;
  moon.rotation.y   += 0.00005;
  colony.rotation.y += 0.0002;

  // Cockpit light pulse
  cockpitLight.intensity = 0.7 + Math.sin(elapsed * 2.1) * 0.15;

  // Frame anchored to camera
  frameGroup.position.copy(camera.position);
  frameGroup.rotation.copy(camera.rotation);
  frameGroup.rotation.y -= controls.yaw * 0.05;

  renderer.render(scene, camera);
});

// ── Resize ───────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
