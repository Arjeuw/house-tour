// LED tube light, matched to room1 (1), bathroom1 (1) and bathroom1 (5): a slim white body against the wall, a rounded
// glowing front, two end caps, and a short wire that loops into a small white box above the middle.
// Every tube and mirror light of the house is drawn here, straight into the merged floor meshes.
import * as THREE from 'three';

// O: centre at the wall. D: along the tube. N: away from the wall. U: sideways, up for a wall light. All in page axes.
export function tubeLight(B, { O, D, N, U, len, size = 1, lit = true, warm = false, body = true, base = 0, box = null }) {
  const P = (s, o, u) => [0, 1, 2].map((i) => O[i] + D[i] * s + N[i] * o + U[i] * u), dir = (o, u, s = 0) => [0, 1, 2].map((i) => D[i] * s + N[i] * o + U[i] * u);
  // Draws a face so that it shows towards `out`, whichever way round the corners are given
  const face = (mat, q, out, colors) => {
    const e = (i) => [q[i][0] - q[0][0], q[i][2] - q[0][2], q[i][1] - q[0][1]], a = e(1), b = e(q[3] === q[2] ? 2 : 3);
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ok = n[0] * out[0] + n[1] * out[2] + n[2] * out[1] >= 0;
    const o = ok ? [0, 1, 2, 3] : [0, 3, 2, 1]; B.quad(mat, ...o.map((i) => q[i]), colors ? { colors: o.map((i) => colors[i]) } : {});
  };
  const k = size, H = 0.018 * k, back = base, front = base + 0.02 * k, bulge = 0.019 * k, L = len / 2, cap = 0.008;
  // Extruded outline [o, u] between two points along the tube, closed at both ends
  const extrude = (mat, line, s0, s1) => {
    const n = line.length, co = line.reduce((t, p) => t + p[0], 0) / n, cu = line.reduce((t, p) => t + p[1], 0) / n;
    line.forEach((p, i) => { const q = line[(i + 1) % n]; let o = q[1] - p[1], u = p[0] - q[0]; if (o * ((p[0] + q[0]) / 2 - co) + u * ((p[1] + q[1]) / 2 - cu) < 0) { o = -o; u = -u; } if (Math.max(p[0], q[0]) > 0.001) face(mat, [P(s0, ...p), P(s1, ...p), P(s1, ...q), P(s0, ...q)], dir(o, u)); });
    for (const [s, w] of [[s0, -1], [s1, 1]]) for (let i = 1; i < n - 1; i++) { const a = P(s, ...line[0]), b = P(s, ...line[i]), c = P(s, ...line[i + 1]); face(mat, [a, b, c, c], dir(0, 0, w)); }
  };
  const arc = (r, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = -Math.PI / 2 + (i * Math.PI) / n; return [front + Math.cos(t) * d, Math.sin(t) * r]; });
  if (body) {
    extrude('white', [[back, -H], [front, -H], [front, H], [back, H]], -L + cap * 0.5, L - cap * 0.5);
    const lid = [[back, -H * 1.12], ...arc(H * 1.12, bulge * 1.12, 6), [back, H * 1.12]];
    extrude('white', lid, -L, -L + cap); extrude('white', lid, L - cap, L);
  }
  // Glowing front: brightest along the middle, a little softer at the edges and right beside the caps
  const line = arc(H * 0.93, bulge, 8), glow = lit ? (warm ? 'tubeWarm' : 'tubeCool') : 'white', ends = [-L + cap, -L + cap + 0.03, L - cap - 0.03, L - cap];
  const tint = (i, j) => { const t = 0.42 + 0.58 * Math.cos(-Math.PI / 2 + (i * Math.PI) / 8) ** 0.8, e = j === 0 || j === 3 ? 0.72 : 1; return [t * e, t * e, t * e]; };
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
    const p = line[i], q = line[i + 1], m = -Math.PI / 2 + ((i + 0.5) * Math.PI) / 8;
    face(glow, [P(ends[j], ...p), P(ends[j + 1], ...p), P(ends[j + 1], ...q), P(ends[j], ...q)], dir(Math.cos(m), Math.sin(m)), [tint(i, j), tint(i, j + 1), tint(i + 1, j + 1), tint(i + 1, j)]);
  }
  if (!box) return;
  // Small box on the wall with the wire that feeds the tube
  const square = box === 'square', at = square ? 0.062 : 0.052, r = square ? 0.026 : 0.021, m = square ? 4 : 14, turn = square ? Math.PI / 4 : 0, R = square ? r * Math.SQRT2 : r;
  const plate = Array.from({ length: m }, (_, i) => { const t = turn + (i * 2 * Math.PI) / m; return [R * Math.cos(t), at + R * Math.sin(t)]; });
  for (let i = 0; i < m; i++) { const p = plate[i], q = plate[(i + 1) % m]; face('white', [P(p[0], 0.001, p[1]), P(q[0], 0.001, q[1]), P(q[0], 0.011, q[1]), P(p[0], 0.011, p[1])], dir(0, (p[1] + q[1]) / 2 - at, (p[0] + q[0]) / 2)); }
  for (let i = 1; i < m - 1; i++) { const [a, b, c] = [plate[0], plate[i], plate[i + 1]].map((p) => P(p[0], 0.011, p[1])); face('white', [a, b, c, c], dir(1, 0)); }
  const side = square ? 0.034 : 0.004, wire = new THREE.CatmullRomCurve3([P(square ? 0.01 : 0, 0.01, at), P(side * 0.8, 0.024, at - 0.004), P(side, 0.026, at - 0.024), P(side * 0.5, 0.014, H)].map((p) => new THREE.Vector3(...p))).getPoints(square ? 7 : 4);
  for (let i = 0; i < wire.length - 1; i++) B.rod('white', wire[i].toArray(), wire[i + 1].toArray(), 0.0026, { n: 5 });
}
