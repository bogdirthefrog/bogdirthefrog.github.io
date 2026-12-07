// The top of Bogdir's website: his own papercraft frog (the same model as at home), sitting on a
// lily pad in a dusky pond, in whatever he's wearing today. Click him and he hops.
import * as THREE from 'three';
import { snapU, flat } from './kit.js';
import { buildFrog, poseFrog } from './frog.js';

const canvas = document.getElementById('pond');
const cfg = JSON.parse(canvas?.dataset.cfg || '{}');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  const bg = new THREE.Color(cfg.bg || '#0b1310'), accent = new THREE.Color(cfg.accent || '#8ed64a'), gold = new THREE.Color(cfg.accent2 || '#f2c14e');
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(bg, 7, 19);
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 60);

  scene.add(new THREE.HemisphereLight(cfg.light ? 0xfff6e0 : 0xbfd8ff, 0x24301c, cfg.light ? 1.5 : 1.1));
  const moon = new THREE.DirectionalLight(cfg.light ? 0xfff0d0 : 0xd8e4ff, cfg.light ? 1.6 : 1.2); moon.position.set(-3, 6, 4); scene.add(moon);
  const glow = new THREE.PointLight(gold, 2.2, 7, 1.6); glow.position.set(1.2, 1.6, 1.4); scene.add(glow);

  // water: a faceted sheet that ripples
  const waterGeo = new THREE.PlaneGeometry(34, 34, 46, 46); waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, flat(new THREE.Color(cfg.water || '#17352c')));
  water.position.y = -0.04; scene.add(water);
  const base = waterGeo.attributes.position.array.slice();

  // lily pads (his is the big one), reeds and a couple of flowers
  const pad = (r, x, z, c) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 11, 1, false, 0.32, Math.PI * 2 - 0.32), flat(c));
    m.position.set(x, 0, z); m.rotation.y = Math.random() * 6; scene.add(m); return m;
  };
  const home = pad(1.05, 0, 0, new THREE.Color('#4f9a3a'));
  const pads = [[0.55, -2.4, 1.2], [0.45, 2.6, -1.4], [0.7, 3.4, 1.8], [0.4, -1.6, -2.4], [0.6, -4.2, -1.2], [0.35, 1.7, 2.6]]
    .map(([r, x, z]) => pad(r, x, z, new THREE.Color('#3f7f32').offsetHSL(Math.random() * 0.04, 0, Math.random() * 0.08)));
  const reedMat = flat(new THREE.Color('#5a7a2e'));
  for (let i = 0; i < 26; i++) {
    const h = 1 + Math.random() * 1.6, reed = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.05), reedMat);
    const a = -0.3 - Math.random() * 1.6, d = 4.2 + Math.random() * 2.4;
    reed.position.set(Math.cos(a) * d - 1, h / 2, Math.sin(a) * d - 1.5); reed.rotation.z = (Math.random() - 0.5) * 0.25; scene.add(reed);
    if (i % 4 === 0) { const top = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 6), flat(new THREE.Color('#6a4026'))); top.position.set(0, h / 2 + 0.1, 0); reed.add(top); }
  }
  for (const [x, z] of [[-2.4, 1.2], [3.4, 1.8]]) {
    const flower = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 6, 1, true), flat(new THREE.Color('#f2a6c4'), { side: THREE.DoubleSide }));
    flower.position.set(x + 0.15, 0.14, z); flower.rotation.x = Math.PI; scene.add(flower);
  }

  // fireflies
  const N = 70, fly = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([Math.random() * 12 - 5, Math.random() * 2.6 + 0.3, Math.random() * 8 - 5, Math.random() * 6]);
  const flyGeo = new THREE.BufferGeometry(); flyGeo.setAttribute('position', new THREE.BufferAttribute(fly, 3));
  const flies = new THREE.Points(flyGeo, new THREE.PointsMaterial({ color: gold, size: 0.07, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(flies);

  // him
  const F = buildFrog();
  F.applyOutfit?.(cfg.wearing || {});
  F.frog.position.set(0, 0.04, 0); F.frog.rotation.y = -0.5;
  home.add(F.frog); F.frog.position.y = 0.035 / 1;

  // pointer: the camera drifts and he looks at you
  let mx = 0, my = 0, hopAt = -9;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    ptr.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
    ray.setFromCamera(ptr, camera);
    if (ray.intersectObject(F.frog, true).length || ray.intersectObject(home).length) {
      hopAt = clock.getElapsedTime();
      const b = document.createElement('div'); b.className = 'ribbit'; b.textContent = ['Ribbit!', 'Hello!', 'Boing!', '*blinks*'][Math.floor(Math.random() * 4)];
      b.style.left = (e.clientX - r.left) + 'px'; b.style.top = (e.clientY - r.top - 30) + 'px';
      canvas.parentElement.appendChild(b); setTimeout(() => b.remove(), 1200);
    }
  });

  // frame him on the right on wide screens, in the middle on phones
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, scale = 0.5;
    renderer.setSize(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)), false);
    snapU.value.set(w * scale / 2, h * scale / 2);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    camera.userData.wide = w / h > 1.2;
  };
  size(); addEventListener('resize', size);

  const clock = new THREE.Clock();
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const frame = () => {
    const t = clock.getElapsedTime();
    const focusX = camera.userData.wide ? -2.1 : 0;
    camera.position.set(3.9 + focusX * 0.4 + mx * 0.5, 2.5 - my * 0.25, 8.4);
    camera.lookAt(focusX, 0.45, 0);
    // water ripples
    const p = waterGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const x = base[i], z = base[i + 2]; p[i + 1] = Math.sin(x * 0.9 + t * 1.1) * 0.05 + Math.cos(z * 1.2 + t * 0.8) * 0.04; }
    waterGeo.attributes.position.needsUpdate = true; waterGeo.computeVertexNormals();
    home.position.y = Math.sin(t * 1.1) * 0.03; home.rotation.z = Math.sin(t * 0.7) * 0.02;
    pads.forEach((m, i) => { m.position.y = Math.sin(t * 1.1 + i) * 0.025; });
    // him: breathing, blinking, looking at you, hopping when clicked
    const hp = Math.min(1, (t - hopAt) / 0.7);
    poseFrog(F, hp < 1 ? 'hop' : (cfg.act || 'think'), t, hp);
    F.frog.position.y = 0.035 + (hp < 1 ? Math.sin(hp * Math.PI) * 0.6 : 0);
    F.head.rotation.y = THREE.MathUtils.lerp(F.head.rotation.y, mx * 0.5 + 0.35, 0.06);
    for (let i = 0; i < N; i++) { const [x, y, z, s] = seeds[i]; fly[i * 3] = x + Math.sin(t * 0.4 + s) * 0.6; fly[i * 3 + 1] = y + Math.sin(t * 0.9 + s * 2) * 0.25; fly[i * 3 + 2] = z + Math.cos(t * 0.35 + s) * 0.6; }
    flyGeo.attributes.position.needsUpdate = true;
    flies.material.opacity = 0.55 + Math.sin(t * 3) * 0.3;
    glow.intensity = 2 + Math.sin(t * 1.7) * 0.4;
    renderer.render(scene, camera);
  };
  if (still) { frame(); return; }
  renderer.setAnimationLoop(() => { if (visible && !document.hidden) frame(); });
}

if (canvas) {
  try { start(); } catch (e) { canvas.remove(); console.warn('No 3D pond today:', e.message); }
}
