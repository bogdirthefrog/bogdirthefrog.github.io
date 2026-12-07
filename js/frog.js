// Bogdir himself: the faceted papercraft frog, his hats and accessories, and his poses.
// Shared by the pond view and the desktop companion.
import * as THREE from 'three';
import { lam, flat, add, facet, strut, V } from './kit.js';

const UP = V(0, 1, 0);

export function buildFrog() {
  // ---- Bogdir ----
  // Faceted papercraft frog: low-segment shapes with jittered vertices and flat shading,
  // lime skin, pale throat and belly, ringed eyes, chunky blocky feet. Sits upright.
  const frog = new THREE.Group();
  const LIME = 0x8ed64a, PALE = 0xd2eea0, EYE_DARK = 0x3d8a2a, RING = 0xdcf2b0;
  const lime = flat(LIME), pale = flat(PALE);
  function paw(parent, at, s, len, wide) {                 // block foot with three toes
    const sole = add(new THREE.BoxGeometry(len, 0.09, wide), lime, at.x + len * 0.3, at.y, at.z, parent);
    sole.rotation.y = -s * 0.15;
    for (let k = -1; k <= 1; k++) {
      const toe = add(new THREE.BoxGeometry(len * 0.55, 0.075, wide * 0.3), k ? lime : pale, at.x + len * 0.85, at.y - 0.005, at.z + k * wide * 0.36 + s * 0.02, parent);
      toe.rotation.y = -k * 0.35 - s * 0.15;
    }
  }
  const body = add(facet(0.55, 8, 7), lime, 0, 0.66, 0, frog);
  body.scale.set(0.85, 1.12, 0.95); body.rotation.z = 0.35;
  const BODY_SY = 1.12;
  const chest = add(facet(0.42, 7, 6, 0.06), pale, 0.31, 0.74, 0, frog);
  chest.scale.set(0.56, 1.08, 0.8); chest.rotation.z = 0.32;
  const head = new THREE.Group(); head.position.set(0.14, 1.26, 0); head.rotation.z = 0.12; frog.add(head);
  const HEAD_Y = 1.26;
  add(facet(0.45, 8, 6), lime, 0.05, 0, 0, head).scale.set(1.1, 0.58, 0.95);
  add(facet(0.38, 7, 5, 0.06), pale, 0.16, -0.1, 0, head).scale.set(0.92, 0.42, 0.85);
  const lids = [], eyeAnchors = [];
  for (const s of [-1, 1]) {
    add(facet(0.17, 6, 5, 0.06), lime, 0.02, 0.2, s * 0.27, head);
    const dir = V(0.55, 0.35, s * 0.78).normalize();
    const c = V(0.02, 0.2, s * 0.27).addScaledVector(dir, 0.14);
    const ring = add(new THREE.CylinderGeometry(0.13, 0.15, 0.05, 7), flat(RING), c.x, c.y, c.z, head);
    ring.quaternion.setFromUnitVectors(UP, dir);
    const pc = c.clone().addScaledVector(dir, 0.03);
    const pupil = add(new THREE.CylinderGeometry(0.075, 0.085, 0.04, 6), flat(EYE_DARK), pc.x, pc.y, pc.z, head);
    pupil.quaternion.copy(ring.quaternion);
    const lc = c.clone().addScaledVector(dir, 0.05);
    const lid = add(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 7), lime, lc.x, lc.y, lc.z, head);
    lid.quaternion.copy(ring.quaternion); lid.visible = false; lids.push(lid);
    eyeAnchors.push({ s, pos: c.clone().addScaledVector(dir, 0.08), dir });
  }
  const tongue = add(new THREE.BoxGeometry(1, 0.05, 0.09), flat(0xd8687a), 0.45, -0.1, 0, head);
  tongue.geometry.translate(0.5, 0, 0); tongue.scale.x = 0.01;
  for (const s of [-1, 1]) { // front legs: straight, angular
    const sh = V(0.28, 0.82, s * 0.3), el = V(0.34, 0.42, s * 0.33), wr = V(0.36, 0.07, s * 0.33);
    strut(frog, sh, el, 0.12, 0.1, lime); strut(frog, el, wr, 0.1, 0.075, lime);
    paw(frog, V(0.33, 0.045, s * 0.33), s, 0.28, 0.2);
  }
  const backLegs = [];
  for (const s of [-1, 1]) { // big haunches with long blocky feet
    const leg = new THREE.Group(); leg.position.set(-0.22, 0.42, s * 0.4); frog.add(leg);
    const thigh = add(facet(0.36, 7, 6, 0.07), lime, 0, 0, s * 0.04, leg); thigh.scale.set(1.25, 0.95, 0.72); thigh.rotation.z = -0.25;
    add(facet(0.2, 6, 5, 0.06), pale, 0.18, -0.08, s * 0.14, leg).scale.set(1, 0.9, 0.5);
    paw(leg, V(-0.05, -0.37, s * 0.08), s, 0.5, 0.24);
    backLegs.push(leg);
  }

  // ---- hats and accessories ----
  const ACC = {};
  const acc = (id, slot, build) => { ACC[id] = { slot, build }; };
  const hatAt = (g) => { g.position.set(-0.1, 0.3, 0); g.rotation.z = -0.12; return g; };
  const neckAt = (g) => { g.position.set(0.1, 1.1, 0); g.rotation.z = 0.25; return g; };
  acc('tophat', 'head', () => { const g = new THREE.Group();
    add(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 9), flat(0x1e1e24), 0, 0, 0, g);
    add(new THREE.CylinderGeometry(0.25, 0.23, 0.42, 9), flat(0x26262e), 0, 0.22, 0, g);
    add(new THREE.CylinderGeometry(0.235, 0.235, 0.07, 9), flat(0xb03030), 0, 0.06, 0, g); return hatAt(g); });
  acc('beanie', 'head', () => { const g = new THREE.Group();
    add(new THREE.SphereGeometry(0.34, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), flat(0xd8642c), 0, -0.02, 0, g).scale.y = 0.85;
    add(new THREE.CylinderGeometry(0.35, 0.36, 0.1, 9), flat(0xb84e20), 0, 0.02, 0, g);
    add(facet(0.08, 5, 4), flat(0xf4ead8), 0, 0.31, 0, g); return hatAt(g); });
  acc('cowboy', 'head', () => { const g = new THREE.Group();
    const brim = add(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 10), flat(0x9a6a3a), 0, 0, 0, g); brim.scale.z = 0.8;
    add(new THREE.CylinderGeometry(0.22, 0.27, 0.28, 8), flat(0xa8763e), 0, 0.15, 0, g);
    add(new THREE.CylinderGeometry(0.255, 0.27, 0.05, 8), flat(0x4a2e18), 0, 0.05, 0, g); return hatAt(g); });
  acc('crown', 'head', () => { const g = new THREE.Group(), gold = flat(0xe8c040);
    add(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 8, 1, true), lam(0xe8c040, { flatShading: true, side: THREE.DoubleSide }), 0, 0.07, 0, g);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(new THREE.ConeGeometry(0.05, 0.12, 4), gold, Math.cos(a) * 0.23, 0.19, Math.sin(a) * 0.23, g); }
    add(new THREE.OctahedronGeometry(0.045), flat(0xd02a4a), 0.24, 0.07, 0, g); return hatAt(g); });
  acc('party', 'head', () => { const g = new THREE.Group();
    add(new THREE.ConeGeometry(0.17, 0.42, 6), flat(0x4aa8e0), 0, 0.21, 0, g);
    add(facet(0.06, 5, 4), flat(0xf8e040), 0, 0.44, 0, g); g.rotation.x = 0.15; return hatAt(g); });
  acc('wizard', 'head', () => { const g = new THREE.Group();
    add(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 10), flat(0x3a3a9a), 0, 0, 0, g);
    const tip = add(new THREE.ConeGeometry(0.25, 0.75, 8), flat(0x4444b0), 0, 0.37, 0, g); tip.rotation.z = 0.15;
    add(new THREE.OctahedronGeometry(0.05), flat(0xf0e060), 0.2, 0.25, 0.1, g); return hatAt(g); });
  acc('strawhat', 'head', () => { const g = new THREE.Group();
    add(new THREE.CylinderGeometry(0.52, 0.55, 0.04, 11), flat(0xe0c070), 0, 0, 0, g);
    add(new THREE.CylinderGeometry(0.2, 0.25, 0.18, 9), flat(0xe8cc80), 0, 0.1, 0, g);
    add(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 9), flat(0x4a8ac0), 0, 0.04, 0, g); return hatAt(g); });
  acc('rainhat', 'head', () => { const g = new THREE.Group(), y = flat(0xf0c828);
    add(new THREE.SphereGeometry(0.33, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), y, 0, 0, 0, g).scale.y = 0.7;
    const brim = add(new THREE.CylinderGeometry(0.5, 0.48, 0.03, 10), y, -0.08, 0, 0, g); brim.scale.x = 1.15; return hatAt(g); });
  acc('flower', 'head', () => { const g = new THREE.Group();
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(facet(0.06, 5, 4), flat(0xf4f0e0), Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07, g).scale.y = 0.4; }
    add(facet(0.04, 4, 3), flat(0xf0c030), 0, 0.02, 0, g);
    g.position.set(0.02, 0.36, 0.2); g.rotation.x = 0.4; return g; });
  acc('headphones', 'ears', () => { const g = new THREE.Group(), dark = flat(0x2a2a30);
    const band = add(new THREE.TorusGeometry(0.42, 0.03, 4, 12, Math.PI), dark, 0, 0, 0, g); band.rotation.y = Math.PI / 2;
    for (const s of [-1, 1]) { const cup = add(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 7), flat(0xd84a4a), 0, 0, s * 0.42, g); cup.rotation.x = Math.PI / 2; }
    g.position.set(-0.12, 0.05, 0); return g; });
  const eyewear = (lens, frame, opacity) => () => { const g = new THREE.Group();
    for (const e of eyeAnchors) {
      const r = add(new THREE.TorusGeometry(0.14, 0.02, 4, 10), flat(frame), e.pos.x, e.pos.y, e.pos.z, g);
      r.quaternion.setFromUnitVectors(V(0, 0, 1), e.dir);
      if (lens !== null) { const l = add(new THREE.CircleGeometry(0.13, 10), lam(lens, { transparent: opacity < 1, opacity, side: THREE.DoubleSide }), e.pos.x, e.pos.y, e.pos.z, g); l.quaternion.copy(r.quaternion); }
    }
    const [a, b] = eyeAnchors.map(e => e.pos);
    strut(g, V(a.x + 0.03, a.y + 0.02, a.z + 0.12), V(b.x + 0.03, b.y + 0.02, b.z - 0.12), 0.015, 0.015, flat(frame), 4);
    return g; };
  acc('glasses', 'face', eyewear(0xdff4ff, 0x5a3a20, 0.25));
  acc('sunglasses', 'face', eyewear(0x101018, 0x101018, 0.95));
  acc('monocle', 'face', () => { const g = new THREE.Group(), e = eyeAnchors[1];
    const r = add(new THREE.TorusGeometry(0.14, 0.018, 4, 10), flat(0xe0b840), e.pos.x, e.pos.y, e.pos.z, g); r.quaternion.setFromUnitVectors(V(0, 0, 1), e.dir);
    strut(g, e.pos.clone().add(V(0, -0.14, 0)), V(0.2, -0.3, 0.3), 0.006, 0.006, flat(0xe0b840), 3); return g; });
  acc('bowtie', 'neck', () => { const g = new THREE.Group(), red = flat(0xc02838);
    for (const s of [-1, 1]) { const w = add(new THREE.ConeGeometry(0.1, 0.18, 4), red, 0, 0, s * 0.09, g); w.rotation.x = s * Math.PI / 2; }
    add(new THREE.BoxGeometry(0.06, 0.06, 0.06), red, 0, 0, 0, g);
    g.position.set(0.56, 1.0, 0); g.rotation.z = 0.3; return g; });
  acc('scarf', 'neck', () => { const g = new THREE.Group(), red = flat(0xb83a3a);
    const t = add(new THREE.TorusGeometry(0.4, 0.09, 5, 10), red, 0, 0, 0, g); t.rotation.x = Math.PI / 2; t.scale.set(1.05, 1.2, 1);
    const tail = add(new THREE.BoxGeometry(0.1, 0.42, 0.14), red, 0.42, -0.22, 0.2, g); tail.rotation.z = 0.2;
    for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.105, 0.04, 0.145), flat(0xf0e8d8), 0.4 + 0.02 * i, -0.08 - i * 0.12, 0.2, g);
    return neckAt(g); });
  acc('backpack', 'back', () => { const g = new THREE.Group();
    add(new THREE.BoxGeometry(0.22, 0.42, 0.4), flat(0x8a5a30), 0, 0, 0, g);
    add(new THREE.BoxGeometry(0.24, 0.16, 0.42), flat(0x6e4422), 0.01, 0.15, 0, g);
    add(new THREE.BoxGeometry(0.1, 0.16, 0.26), flat(0x9a6a3a), -0.14, -0.05, 0, g);
    g.position.set(-0.52, 0.8, 0); g.rotation.z = 0.35; return g; });
  acc('cape', 'back', () => { const g = new THREE.Group();
    const c = add(new THREE.CylinderGeometry(0.5, 0.95, 1.05, 9, 1, true, Math.PI * 0.55, Math.PI * 0.9), lam(0x8a1e2e, { flatShading: true, side: THREE.DoubleSide }), 0, -0.45, 0, g);
    c.rotation.y = Math.PI * 0.5;
    g.position.set(-0.08, 1.12, 0); g.rotation.z = 0.2; return g; });

  const worn = {};
  let wornKey = '';
  function applyOutfit(wearing = {}) {
    const key = JSON.stringify(wearing);
    if (key === wornKey) return;
    wornKey = key;
    for (const slot of Object.keys(worn)) { worn[slot].parent.remove(worn[slot]); delete worn[slot]; }
    for (const [slot, id] of Object.entries(wearing)) {
      const a = ACC[id];
      if (!a) continue;
      const g = a.build();
      (['head', 'ears', 'face'].includes(a.slot) ? head : frog).add(g);
      worn[slot] = g;
    }
  }

  return { frog, body, head, lids, tongue, backLegs, eyeAnchors, BODY_SY, HEAD_Y, applyOutfit };
}

// Pose him for this frame. act = his current action id (or 'hop'), hp = hop phase 0..1.
export function poseFrog(F, act, t, hp = 0) {
  const asleep = act === 'sleep' || act === 'nap';
  const stretch = act === 'hop' ? Math.sin(hp * Math.PI) : 0;
  F.backLegs.forEach(l => { l.rotation.z = -stretch * 1.1; });
  F.frog.scale.set(1 - stretch * 0.06, 1 + stretch * 0.08, 1);
  F.body.scale.y = F.BODY_SY * (asleep ? 0.9 + Math.sin(t * 1.5) * 0.025 : 1 + Math.sin(t * 2.5) * 0.012);
  F.head.position.y = asleep ? F.HEAD_Y - 0.1 : F.HEAD_Y;
  const blink = asleep || t % 3.7 < 0.12;
  F.lids.forEach(l => l.visible = blink);
  F.tongue.scale.x = act === 'eat' && (t % 1.6) < 0.18 ? 1.6 : 0.01;
  F.head.rotation.z = 0.12 + (act === 'browse' || act === 'think' ? 0.12 + Math.sin(t) * 0.05 : act === 'bask' ? 0.3 : 0);
  F.head.rotation.x = act === 'letter' || act === 'compose' ? Math.sin(t * 3) * 0.12 : 0;
  F.frog.rotation.z = act === 'draw' || act === 'write' ? Math.sin(t * 6) * 0.03 : 0;
  return { asleep, stretch };
}
