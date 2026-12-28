// Carved loft doors over the main door, drawn after hall1 (4) and hall1 (12): teak frames, a lighter panel set back in each,
// and one oval group of cut-outs with real depth in front of a dark board. They sit flat on the plain wall.
import * as THREE from 'three';

// Half of the cut-outs, in pixels of hall1 (4), from the middle of a door. The group repeats every 200 pixels.
const ONE = [[[-47, 525], [-28, 536], [-39, 566], [-66, 553]], [[-73, 571], [-26, 595], [-73, 615]], [[-62, 632], [-38, 627], [-30, 655], [-56, 665]]];
const WING = [[-70, 695], [-22, 674], [-12, 696], [-25, 720]], MID = [[[0, 526], [23, 573], [0, 588], [-23, 573]], [[-22, 619], [0, 609], [22, 619], [0, 670]]];
const flip = (p) => p.map(([x, y]) => [-x, y]).reverse(), down = (p, d) => p.map(([x, y]) => [x, y + d]);
const END = [[-41, 507], [-15, 508], [-20, 522]], LOW = [[-20, 876], [-15, 889], [-41, 890]];
const half = [END, ...ONE, WING, ...ONE.map((p) => down(p, 200)), LOW], CUTS = [...half, ...half.map(flip), ...MID, ...MID.map((p) => down(p, 200))].map((p) => p.map(([x, y]) => [x * 0.00112, (698.5 - y) * 0.00112]));

// at: lower left corner on the wall, as someone facing it sees it. r: to the right on the page. n: out of the wall on the page.
export function carvedDoors(B, { at, r, n, w, h, count = 3, knobs = [1, 1, -1] }) {
  const P = (u, v, d) => [at[0] + r[0] * u + n[0] * d, at[1] + r[1] * u + n[1] * d, at[2] + v], SU = 0.5, SV = 1;
  const face = (mat, q, out, grain) => {
    const p = q.map((c) => P(...c)), e = (i) => [p[i][0] - p[0][0], p[i][2] - p[0][2], p[i][1] - p[0][1]], a = e(1), b = e(2);
    const m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], o = [r[0] * out[0] + n[0] * out[2], out[1], r[1] * out[0] + n[1] * out[2]];
    const k = m[0] * o[0] + m[1] * o[1] + m[2] * o[2] >= 0 ? [0, 1, 2, 3] : [0, 3, 2, 1];
    B.quad(mat, ...k.map((i) => p[i]), { uv: k.map((i) => (grain === 'x' ? [q[i][1] / SU, q[i][0] / SV] : [q[i][0] / SU, q[i][1] / SV])) });
  };
  const box = (mat, u0, v0, u1, v1, d0, d1, grain) => {
    face(mat, [[u0, v0, d1], [u1, v0, d1], [u1, v1, d1], [u0, v1, d1]], [0, 0, 1], grain);
    for (const [a, b, o] of [[[u0, v0], [u1, v0], [0, -1, 0]], [[u0, v1], [u1, v1], [0, 1, 0]], [[u0, v0], [u0, v1], [-1, 0, 0]], [[u1, v0], [u1, v1], [1, 0, 0]]]) face(mat, [[...a, d0], [...b, d0], [...b, d1], [...a, d1]], o, grain);
  };
  const T = 0.024, IN = 0.013, W = w / count, gap = 0.0035, S = 0.09, TOP = 0.085, LOWER = 0.095;
  for (let i = 0; i < count; i++) {
    const a = i * W + gap / 2, b = (i + 1) * W - gap / 2, c = (a + b) / 2, l = a + S, q = b - S, lo = LOWER, hi = h - TOP;
    // Frame: upright stiles run through, rails sit between them, with a small slope down to the panel
    box('loftTeak', a, 0, l, h, 0, T, 'y'); box('loftTeak', q, 0, b, h, 0, T, 'y'); box('loftTeak', l, 0, q, lo, 0, T, 'x'); box('loftTeak', l, hi, q, h, 0, T, 'x');
    const s = 0.005;
    face('loftTeak', [[l, lo, T], [l, hi, T], [l + s, hi - s, IN], [l + s, lo + s, IN]], [1, 0, 1]); face('loftTeak', [[q, lo, T], [q, hi, T], [q - s, hi - s, IN], [q - s, lo + s, IN]], [-1, 0, 1]);
    face('loftTeak', [[l, lo, T], [q, lo, T], [q - s, lo + s, IN], [l + s, lo + s, IN]], [0, 1, 1], 'x'); face('loftTeak', [[l, hi, T], [q, hi, T], [q - s, hi - s, IN], [l + s, hi - s, IN]], [0, -1, 1], 'x');
    // Dark joints of the rails, the wooden pins in the corners
    for (const x of [l, q]) for (const [y0, y1] of [[0, lo], [hi, h]]) face('doorDark', [[x - 0.0005, y0, T + 0.0003], [x + 0.0005, y0, T + 0.0003], [x + 0.0005, y1, T + 0.0003], [x - 0.0005, y1, T + 0.0003]], [0, 0, 1]);
    for (const [x, y] of [[a + 0.03, h - 0.03], [a + 0.055, h - 0.055], [b - 0.03, h - 0.03], [b - 0.055, h - 0.055], [a + 0.03, 0.03], [a + 0.055, 0.06], [b - 0.03, 0.03], [b - 0.055, 0.06]]) face('doorDark', [[x - 0.0035, y - 0.0035, T + 0.0004], [x + 0.0035, y - 0.0035, T + 0.0004], [x + 0.0035, y + 0.0035, T + 0.0004], [x - 0.0035, y + 0.0035, T + 0.0004]], [0, 0, 1]);
    // Panel with real holes, their inner edges, and the dark board behind
    const v = (lo + hi) / 2, outer = [[l, lo], [q, lo], [q, hi], [l, hi]], holes = CUTS.map((p) => p.map(([x, y]) => [c + x, v + y])), all = [outer, ...holes].flat();
    for (const t of THREE.ShapeUtils.triangulateShape(outer.map((p) => new THREE.Vector2(...p)), holes.map((p) => p.map((z) => new THREE.Vector2(...z))))) { const [x, y, z] = t.map((k) => [...all[k], IN]); face('honey', [x, y, z, z], [0, 0, 1]); }
    for (const p of holes) { const mx = p.reduce((k, z) => k + z[0], 0) / p.length, my = p.reduce((k, z) => k + z[1], 0) / p.length; p.forEach((z, k) => { const e = p[(k + 1) % p.length]; face('honey', [[...z, IN], [...e, IN], [...e, 0.003], [...z, 0.003]], [mx - (z[0] + e[0]) / 2, my - (z[1] + e[1]) / 2, 0]); }); }
    face('doorDark', [[l, lo, 0.003], [q, lo, 0.003], [q, hi, 0.003], [l, hi, 0.003]], [0, 0, 1]);
    if (i) face('doorDark', [[a - gap, 0, 0.002], [a, 0, 0.002], [a, h, 0.002], [a - gap, h, 0.002]], [0, 0, 1]);
    // Round wooden knob near the lower corner
    const kx = knobs[i] > 0 ? b - 0.047 : a + 0.047, ky = 0.095;
    B.rod('honey', P(kx, ky, T - 0.001), P(kx, ky, T + 0.013), 0.006, { n: 10 }); B.rod('honey', P(kx, ky, T + 0.012), P(kx, ky, T + 0.024), 0.0145, { n: 16 });
  }
}
