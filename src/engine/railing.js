// Stair and balcony railings, after hall1 (10) and stairs1 (1), (3), (5): black square bars between two black rails, carved
// teak panels with real holes, a moulded teak handrail, and square posts with teak blocks at the top and the foot.
import * as THREE from 'three';

const SU = 0.6, SV = 1.2;   // one repeat of the teak
// Cut-outs of the panels, traced from hall1 (4) and hall1 (10): one side, in pixels. They repeat every 200 pixels.
const SIDE = [[[-47, 525], [-28, 536], [-39, 566], [-66, 553]], [[-73, 571], [-26, 595], [-73, 615]], [[-62, 632], [-38, 627], [-30, 655], [-56, 665]], [[-70, 695], [-22, 674], [-12, 696], [-25, 720]]];
const MID = [[[0, 526], [23, 573], [0, 588], [-23, 573]], [[-22, 619], [0, 609], [22, 619], [0, 670]]];
const UNIT = [...SIDE, ...SIDE.map((p) => p.map(([x, y]) => [-x, y]).reverse()), ...MID].map((p) => p.map(([x, y]) => [x, y - 510]));

export function face(B, mat, q, out, uv, k = 1) {
  const e = (i) => [q[i][0] - q[0][0], q[i][2] - q[0][2], q[i][1] - q[0][1]], a = e(1), b = e(2), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const o = n[0] * out[0] + n[1] * out[2] + n[2] * out[1] >= 0 ? [0, 1, 2, 3] : [0, 3, 2, 1];
  B.quad(mat, ...o.map((i) => q[i]), { uv: o.map((i) => uv[i]), colors: Array(4).fill([k, k, k]) });
}
const areaOf = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
// Keeps the part of a convex outline where side(point) is above 0
const cut = (p, side) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], x = side(a), y = side(b), out = x >= 0 ? [a] : []; if (x >= 0 !== y >= 0) { const t = x / (x - y); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return out; });

// at(u, v, d): u along the railing, v height, d sideways. The panel runs from u0 to u1, between the heights lo(u) and hi(u).
export function carved(B, at, dirU, dirD, u0, u1, lo, hi, seed) {
  const w = u1 - u0, k = (w * 0.86) / 146, T = 0.0075, m = 0.016, c = (u0 + u1) / 2, base = lo(c) + 0.01, holes = [];
  for (let r = -2; r < 8; r++) for (const p of UNIT) {
    let q = p.map(([x, y]) => [c + x * k, base + (y + r * 200) * k]);
    q = cut(cut(q, ([u, v]) => v - lo(u) - m), ([u, v]) => hi(u) - m - v);
    if (q.length > 2 && Math.abs(areaOf(q)) > 0.00012) holes.push(q);
  }
  const outer = [[u0, lo(u0)], [u1, lo(u1)], [u1, hi(u1)], [u0, hi(u0)]], all = [outer, ...holes].flat(), uv = ([u, v]) => [(u + seed) / SU, (v + seed * 1.7) / SV], V = (p) => p.map((z) => new THREE.Vector2(...z)), tris = THREE.ShapeUtils.triangulateShape(V(outer), holes.map(V));
  for (const s of [1, -1]) for (const t of tris) { const q = [...t, t[2]].map((i) => all[i]); face(B, 'goldTeak', q.map((z) => at(...z, s * T)), dirD.map((x) => x * s), q.map(uv), 0.82); }
  const wall = (p, sign, tone) => { const x = p.reduce((s, z) => s + z[0], 0) / p.length, y = p.reduce((s, z) => s + z[1], 0) / p.length; p.forEach((a, i) => { const b = p[(i + 1) % p.length], mu = ((a[0] + b[0]) / 2 - x) * sign, mv = ((a[1] + b[1]) / 2 - y) * sign; face(B, 'goldTeak', [at(...a, T), at(...b, T), at(...b, -T), at(...a, -T)], [dirU[0] * mu, dirU[1] * mu, mv], [uv(a), uv(b), [uv(b)[0] + 0.02, uv(b)[1]], [uv(a)[0] + 0.02, uv(a)[1]]], tone); }); };
  holes.forEach((h) => wall(h, -1, 0.5)); wall(outer, 1, 0.7);
}

// Half of the handrail's cross-section: sideways, upwards from its underside
const RAIL = [[0.031, 0], [0.036, 0.007], [0.036, 0.02], [0.029, 0.026], [0.031, 0.035], [0.022, 0.048], [0, 0.053]];

// a, b: [x, y, z] ends, z on the line of the step edges or the floor. o: foot (height of the lower rail), H, layout
// layout.rail: height of the two black rails where they are square tubes, the upper one close under the handrail
export function railing(B, a, b, Z, o) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, za = Z + (a[2] || 0), slope = ((b[2] || 0) - (a[2] || 0)) / L, H = o.H, foot = o.foot ?? 0.1, bm = o.bar || 'blackMetal';
  const at = (u, v, d = 0) => [a[0] + ux * u - uy * d, a[1] + uy * u + ux * d, v], line = (u, h) => za + slope * u + h, D = [-uy, ux, 0], top = H - 0.053;
  // Handrail, with the grain along it
  const len = L * Math.hypot(1, slope), full = [...RAIL, ...RAIL.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; let run = 0;
  for (let i = 0; i < full.length - 1; i++) { const [p, q] = [full[i], full[i + 1]], w = Math.hypot(q[0] - p[0], q[1] - p[1]), n = q[1] - p[1], m = -(q[0] - p[0]); face(B, 'goldTeak', [at(0, line(0, top + p[1]), p[0]), at(L, line(L, top + p[1]), p[0]), at(L, line(L, top + q[1]), q[0]), at(0, line(0, top + q[1]), q[0])], [D[0] * n, D[1] * n, m], [[run / SU, 0], [run / SU, len / SV], [(run + w) / SU, len / SV], [(run + w) / SU, 0]], 1.06); run += w; }
  face(B, 'goldTeak', [at(0, line(0, top), 0.031), at(L, line(L, top), 0.031), at(L, line(L, top), -0.031), at(0, line(0, top), -0.031)], [0, 0, -1], [[0, 0], [0, len / SV], [0.1, len / SV], [0.1, 0]], 0.7);
  for (const [u, s] of [[0, -1], [L, 1]]) for (let i = 1; i < full.length - 1; i++) { const q = [full[0], full[i], full[i + 1], full[i + 1]]; face(B, 'goldTeak', q.map(([d, v]) => at(u, line(u, top + v), d)), [ux * s, uy * s, 0], q.map(([d, v]) => [d / SU, v / SV]), 0.8); }
  // Upper and lower black rails
  const tube = o.layout?.rail, up = tube ? top - tube / 2 - 0.001 : top - 0.022; for (const h of [up, foot]) B.bar(bm, at(0, line(0, h)), at(L, line(L, h)), 0.034, tube || 0.018);
  const bar = (u, h0 = foot, h1 = up) => { const [x, y] = at(u, 0); B.box(bm, x - 0.0105, y - 0.0105, line(u, h0), 0.021, 0.021, h1 - h0, { skip: 'tb' }); };
  // Bars and panels: given for the main flight, otherwise a panel after every four bars
  let bars = o.layout?.bars, panels = o.layout?.panels;
  if (!bars) {
    bars = []; panels = []; const n = Math.max(1, Math.round(L / 0.125)), s = L / n;
    for (let j = 0; j <= n; j++) { if (o.panels && n > 6 && j % 7 === 3 && j + 2 <= n) { panels.push([j * s, (j + 2) * s]); bars.push(j * s, (j + 2) * s); j += 2; } else bars.push(j * s); }
  }
  bars.forEach((u) => bar(Math.min(L - 0.012, Math.max(0.012, u))));
  (panels || []).forEach(([p, q], i) => carved(B, at, [ux, uy], D, p + 0.0115, q - 0.0115, (u) => line(u, foot + 0.01), (u) => line(u, up - 0.01), a[0] * 0.31 + a[1] * 0.17 + i * 0.37));
  // Legs that stand beside the steps, each fixed to the side of a step with a small plate. reach: how far the step is away.
  for (const [u, h, reach] of o.layout?.legs || []) { bar(u, h, foot); if (reach) { const [x, y] = at(u, 0); B.box(bm, x - 0.016, y, line(u, h) + 0.004, 0.032, reach, 0.045); } }
}

// Square post: teak foot, black shaft, teak head with a collar and a stepped cap. top: height of the cap above z. foot: height of the teak foot.
export function newel(B, x, y, z, top, bm = 'blackMetal', foot = 0.186) {
  const box = (m, w, z0, h) => B.box(m, x - w / 2, y - w / 2, z + z0, w, w, h);
  box('goldTeak', 0.128, 0.002, 0.02); box('goldTeak', 0.106, 0.022, foot - 0.036); box('goldTeak', 0.118, foot - 0.014, 0.014); box(bm, 0.078, foot, top - foot - 0.27);
  box('goldTeak', 0.124, top - 0.27, 0.016); box('goldTeak', 0.104, top - 0.254, 0.214); box('goldTeak', 0.116, top - 0.04, 0.012); box('goldTeak', 0.134, top - 0.028, 0.016); box('goldTeak', 0.112, top - 0.012, 0.012);
}
