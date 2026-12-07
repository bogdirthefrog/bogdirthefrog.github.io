// Shared building blocks for Bogdir's look: PS1 vertex snapping, flat-shaded materials,
// faceted shapes. Used by the pond view, his home and the desktop companion.
import * as THREE from 'three';

export const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

export const snapU = { value: new THREE.Vector2(160, 120) };
export function ps1(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uSnap = snapU;
    sh.vertexShader = 'uniform vec2 uSnap;\n' + sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n  gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + 0.5) / uSnap * gl_Position.w;');
  };
  return m;
}
export const lam = (c, o = {}) => ps1(new THREE.MeshLambertMaterial(c && c.isTexture ? { map: c, ...o } : { color: c, ...o }));
export const basic = (c, o = {}) => ps1(new THREE.MeshBasicMaterial(c && c.isTexture ? { map: c, ...o } : { color: c, ...o }));
export const flat = (c, o = {}) => lam(c, { flatShading: true, ...o });
export const add = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); parent.add(o); return o; };
export const sph = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// Low-segment sphere with each corner pushed in or out a little: the papercraft look.
export function facet(r, ws = 8, hs = 6, j = 0.09, phiLen = Math.PI) {
  const g = new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, phiLen), p = g.attributes.position, seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!seen.has(k)) seen.set(k, 1 + (rng() - 0.5) * j * 2);
    const f = seen.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f);
  }
  g.computeVertexNormals();
  return g;
}

// A faceted limb (or rod) between two points.
export function strut(parent, a, b, r1, r2, m, sides = 5) {
  const d = new THREE.Vector3().subVectors(b, a);
  const c = add(new THREE.CylinderGeometry(r2, r1, d.length(), sides), m, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, parent);
  c.quaternion.setFromUnitVectors(UP, d.normalize());
  return c;
}

// Give every triangle of a geometry its own slightly varied colour (paper panels).
export function panelColours(geo, colourAt, vary = 0.06) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, cols = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    c.copy(colourAt(x, y, z));
    const k = 1 + (rng() - 0.5) * vary * 2;
    for (let v = 0; v < 3; v++) cols.push(c.r * k, c.g * k, c.b * k);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}
