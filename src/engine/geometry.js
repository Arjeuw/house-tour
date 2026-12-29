// Collects faces per material, so each floor ends up as a handful of merged meshes.
// Page coordinates: x right, y down the page, z up. Three.js: X = x, Y = z, Z = y.
import * as THREE from 'three';
import { material, textureSize, alongY } from './materials.js';

const WHITE = [1, 1, 1];
const tmp = new THREE.Color();
export const rgb = (c, k = 1) => { tmp.set(c); return [tmp.r * k, tmp.g * k, tmp.b * k]; };

export class Batch {
  constructor() { this.sets = new Map(); }

  set(name) {
    if (!this.sets.has(name)) this.sets.set(name, { p: [], n: [], u: [], c: [], i: [] });
    return this.sets.get(name);
  }

  // Corners run counter-clockwise as seen from the side that shows. uv is optional and in repeats.
  quad(mat, a, b, c, d, { uv, colors } = {}) {
    const s = this.set(mat), k = s.p.length / 3;
    const P = [a, b, c, d];
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    // Normal in Three.js axes, from page axes (x, y, z) -> (x, z, y)
    const A = [e1[0], e1[2], e1[1]], B = [e2[0], e2[2], e2[1]];
    let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
    const l = Math.hypot(...n) || 1; n = n.map((v) => v / l);
    const [su, sv] = textureSize(mat);
    P.forEach((q, j) => {
      s.p.push(q[0], q[2], q[1]); s.n.push(...n);
      if (uv) s.u.push(uv[j][0], uv[j][1]);
      else if (Math.abs(n[1]) > 0.7) s.u.push(q[0] / su, -q[1] / sv);
      else if (Math.abs(n[0]) > Math.abs(n[2])) s.u.push(q[1] / su, q[2] / sv);
      else s.u.push(q[0] / su, q[2] / sv);
      s.c.push(...(colors ? colors[j] : WHITE));
    });
    s.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }

  // Upright face from page point a to b. It shows on the LEFT when walking a -> b on the page.
  upright(mat, a, b, z0, z1, opt) {
    this.quad(mat, [b[0], b[1], z0], [a[0], a[1], z0], [a[0], a[1], z1], [b[0], b[1], z1], opt);
  }

  // Flat polygon facing up or down.
  flat(mat, poly, z, up = true, color, offset = [0, 0], holes = []) {
    const s = this.set(mat), k = s.p.length / 3, [su, sv] = textureSize(mat);
    const V = (p) => p.map((q) => new THREE.Vector2(q[0], q[1])), tri = THREE.ShapeUtils.triangulateShape(V(poly), holes.map(V)); poly = [poly, ...holes].flat();   // holes: outlines that stay open
    poly.forEach((q) => { s.p.push(q[0], z, q[1]); s.n.push(0, up ? 1 : -1, 0); alongY(mat) ? s.u.push((q[1] - offset[1]) / su, (q[0] - offset[0]) / sv) : s.u.push((q[0] - offset[0]) / su, -(q[1] - offset[1]) / sv); s.c.push(...(color || WHITE)); });
    tri.forEach(([a, b, c]) => {
      const cr = (poly[b][0] - poly[a][0]) * (poly[c][1] - poly[a][1]) - (poly[b][1] - poly[a][1]) * (poly[c][0] - poly[a][0]);
      const facesUp = cr < 0;
      s.i.push(...(facesUp === up ? [k + a, k + b, k + c] : [k + a, k + c, k + b]));
    });
  }

  box(mat, x, y, z, w, d, h, { colors, skip = '' } = {}) {
    const X = x + w, Y = y + d, Z = z + h, o = colors ? { colors: [colors, colors, colors, colors] } : {};
    if (!skip.includes('u')) this.upright(mat, [x, y], [X, y], z, Z, o);      // faces up the page
    if (!skip.includes('d')) this.upright(mat, [X, Y], [x, Y], z, Z, o);      // faces down the page
    if (!skip.includes('r')) this.upright(mat, [X, y], [X, Y], z, Z, o);      // faces right
    if (!skip.includes('l')) this.upright(mat, [x, Y], [x, y], z, Z, o);      // faces left
    if (!skip.includes('t')) this.quad(mat, [x, Y, Z], [X, Y, Z], [X, y, Z], [x, y, Z], o);
    if (!skip.includes('b')) this.quad(mat, [x, y, z], [X, y, z], [X, Y, z], [x, Y, z], o);
  }

  // Box along a page line from a to b, centred on the line. side shifts it to the left of the line.
  beam(mat, a, b, t, z0, z1, side = 0, opt) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L;
    const nx = dy, ny = -dx, o1 = side + t / 2, o2 = side - t / 2;
    const p = (q, o) => [q[0] + nx * o, q[1] + ny * o];
    const a1 = p(a, o1), b1 = p(b, o1), a2 = p(a, o2), b2 = p(b, o2);
    this.upright(mat, a1, b1, z0, z1, opt); this.upright(mat, b2, a2, z0, z1, opt);
    this.upright(mat, b1, b2, z0, z1, opt); this.upright(mat, a2, a1, z0, z1, opt);
    this.quad(mat, [...a2, z1], [...b2, z1], [...b1, z1], [...a1, z1], opt);
    this.quad(mat, [...a1, z0], [...b1, z0], [...b2, z0], [...a2, z0], opt);
  }

  // Board standing across the page: any outline of [x, z] points, front face at y, thickness d behind it.
  // turn lays the grain across instead of up. Round knobs are boards with a circle as outline.
  slab(mat, outline, y, d, { turn, colors } = {}) {
    let a2 = 0; outline.forEach((p, i) => { const q = outline[(i + 1) % outline.length]; a2 += p[0] * q[1] - q[0] * p[1]; });
    const P = a2 > 0 ? [...outline].reverse() : outline, [su, sv] = textureSize(mat), uv = (p) => (turn ? [p[1] / su, p[0] / sv] : [p[0] / su, p[1] / sv]), c = colors ? Array(4).fill(colors) : undefined;
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(P.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const [A, B, C] = [P[i], P[j], P[k]], cw = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0, t = cw ? [A, B, C, C] : [A, C, B, B];
      this.quad(mat, ...t.map((p) => [p[0], y, p[1]]), { uv: t.map(uv), colors: c });
    }
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; this.quad(mat, [q[0], y, q[1]], [p[0], y, p[1]], [p[0], y + d, p[1]], [q[0], y + d, q[1]], { colors: c }); });
  }

  // Round bar between two 3D page points, with smooth shading and closed ends. n is the number of sides.
  // flat below 1 makes it an oval that is thinner sideways than upwards.
  rod(mat, from, to, r, { n = 10, flat = 1 } = {}) {
    const s = this.set(mat), [su, sv] = textureSize(mat), V = (q) => new THREE.Vector3(q[0], q[2], q[1]), a = V(from), b = V(to), d = b.clone().sub(a), L = d.length(); d.normalize();
    const u = new THREE.Vector3(0, 1, 0); if (Math.abs(d.y) > 0.9) u.set(1, 0, 0); u.addScaledVector(d, -u.dot(d)).normalize(); const v = d.clone().cross(u);
    const put = (p, q, l, i) => { s.p.push(p.x, p.y, p.z); s.n.push(q.x, q.y, q.z); s.u.push((i * 2 * r) / su, l / sv); s.c.push(...WHITE); };
    const ring = (i, c) => { const t = (i * 2 * Math.PI) / n; return c.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(v, Math.sin(t) * r * flat); };
    let k = s.p.length / 3;
    for (let i = 0; i <= n; i++) { const t = (i * 2 * Math.PI) / n, q = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t) / flat).normalize(); put(ring(i, a), q, 0, i); put(ring(i, b), q, L, i); }
    for (let i = 0; i < n; i++) { const j = k + i * 2; s.i.push(j, j + 2, j + 3, j, j + 3, j + 1); }
    for (const [c, q, near] of [[a, d.clone().negate(), true], [b, d, false]]) {
      k = s.p.length / 3; for (let i = 0; i < n; i++) put(ring(i, c), q, 0, i);
      for (let i = 1; i < n - 1; i++) s.i.push(k, ...(near ? [k + i + 1, k + i] : [k + i, k + i + 1]));
    }
  }

  // Sloping bar between two 3D page points, square section.
  bar(mat, a, b, t, h = t) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, nx = ((b[1] - a[1]) / L) * (t / 2), ny = (-(b[0] - a[0]) / L) * (t / 2);
    const v = (q, s, k) => [q[0] + nx * s, q[1] + ny * s, q[2] + (k * h) / 2];
    const f = (p, q, r, s) => this.quad(mat, p, q, r, s);
    f(v(b, 1, -1), v(a, 1, -1), v(a, 1, 1), v(b, 1, 1)); f(v(a, -1, -1), v(b, -1, -1), v(b, -1, 1), v(a, -1, 1));
    f(v(a, -1, 1), v(b, -1, 1), v(b, 1, 1), v(a, 1, 1)); f(v(a, 1, -1), v(b, 1, -1), v(b, -1, -1), v(a, -1, -1));
    f(v(a, 1, -1), v(a, -1, -1), v(a, -1, 1), v(a, 1, 1)); f(v(b, -1, -1), v(b, 1, -1), v(b, 1, 1), v(b, -1, 1));
  }

  meshes() {
    const out = [];
    for (const [name, s] of this.sets) {
      const g = new THREE.BufferGeometry(), m = material(name);
      g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3));
      if (m.map || m.alphaMap) g.setAttribute('uv', new THREE.Float32BufferAttribute(s.u, 2));
      if (m.vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(s.c, 3));
      g.setIndex(s.i);
      const mesh = new THREE.Mesh(g, m);
      mesh.name = name; mesh.matrixAutoUpdate = false; mesh.renderOrder = m.transparent ? (name.startsWith('glow') ? 3 : 2) : 0;
      out.push(mesh);
    }
    return out;
  }
}
