// Long carved teak screen above the TV unit, after hall1 (2) and hall1 (10): one panel with real cut-outs, set back in a
// mitred frame with a stepped inner edge. It can be seen from the hall and from the stairs behind it.
import * as THREE from 'three';

// One half of the repeat, measured from hall1 (2) in metres: across from column A, and up from the middle line.
// Everything is mirrored at the middle line, at column A and at column B, which is HALF further along.
const HALF = 0.1527;
const SQUARE = [[0.0889, 0.0936], [0.0462, 0.0775], [0.0653, 0.041], [0.1063, 0.0577]], TRI = [[0.0174, 0.133], [0.0329, 0.1035], [0.1024, 0.133]];
const MID = [[0.0395, 0], [0.12, -0.0315], [0.1365, 0], [0.12, 0.0315]], AT_A = [[0, 0.0145], [0.0358, 0.0305], [0, 0.0978], [-0.0358, 0.0305]], AT_B = [[0, 0.0365], [0.035, 0.1055], [0, 0.1198], [-0.035, 0.1055]];
const SU = 0.6, SV = 1.2;   // one repeat of the teak
const WOOD = [0.95, 1.24, 2.6], FRAME = [0.42, 0.62, 1.5];   // turn the orange stair teak into the browner teak of this screen
const clip = (p, side) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], x = side(a), y = side(b), out = x >= 0 ? [a] : []; if (x >= 0 !== y >= 0) { const t = x / (x - y); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return out; });

// at: lower left corner as seen from the hall. r: to the right on the page. n: out of the wall on the page. halves: number of half repeats
// stop: on the back the frame ends this far from the lower left corner, where a wall pier covers the rest of the panel
export function carvedScreen(B, { at, r, n, w, h, halves = 14, frame = 0.0375, stop = 0 }) {
  const P = ([u, v, d]) => [at[0] + r[0] * u + n[0] * d, at[1] + r[1] * u + n[1] * d, at[2] + v];
  const face = (tint, q, out, grain, tone) => {
    const p = q.map(P), e = (i) => [p[i][0] - p[0][0], p[i][2] - p[0][2], p[i][1] - p[0][1]], a = e(1), b = e(2);
    const m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], o = [r[0] * out[0] + n[0] * out[2], out[1], r[1] * out[0] + n[1] * out[2]];
    const k = m[0] * o[0] + m[1] * o[1] + m[2] * o[2] >= 0 ? [0, 1, 2, 3] : [0, 3, 2, 1];
    B.quad('goldTeak', ...k.map((i) => p[i]), { uv: k.map((i) => (grain === 'x' ? [(q[i][1] + q[i][2]) / SU, q[i][0] / SV] : [(q[i][0] + q[i][2]) / SU, q[i][1] / SV])), colors: Array(4).fill(tint.map((k) => k * tone)) });
  };
  // Panel: B columns stand just inside the frame at both ends, so the kites there are cut in half
  const F = -0.016, K = -0.028, i0 = frame - 0.004, L = w - i0, T = h - i0, lo = 0.012, edge = 0.0083, s = (w - 2 * (frame + edge)) / (halves * HALF), mid = 0.162, holes = [];
  const add = (p, x, sx, sy) => { const q = clip(clip(p.map(([a, b]) => [x + a * sx * s, mid + b * sy]), ([u]) => u - frame - edge - 0.006), ([u]) => w - frame - edge - 0.006 - u); if (q.length > 2) holes.push(sx * sy > 0 ? q : q.reverse()); };
  for (let i = 0; i <= halves; i++) {
    const x = frame + edge + i * HALF * s, isA = i % 2;
    for (const sy of [1, -1]) add(isA ? AT_A : AT_B, x, 1, sy);
    if (isA) for (const sx of [1, -1]) { add(MID, x, sx, 1); for (const sy of [1, -1]) { add(SQUARE, x, sx, sy); add(TRI, x, sx, sy); } }
  }
  const outer = [[i0, lo], [L, lo], [L, T], [i0, T]], all = [outer, ...holes].flat(), V = (p) => p.map((z) => new THREE.Vector2(...z)), tris = THREE.ShapeUtils.triangulateShape(V(outer), holes.map(V));
  for (const [d, o] of [[F, 1], [K, -1]]) for (const t of tris) face(WOOD, [...t, t[2]].map((i) => [...all[i], d]), [0, 0, o], 'x', 0.9);
  for (const p of holes) { const mx = p.reduce((k, z) => k + z[0], 0) / p.length, my = p.reduce((k, z) => k + z[1], 0) / p.length; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; face(WOOD, [[...a, F], [...b, F], [...b, K], [...a, K]], [mx - (a[0] + b[0]) / 2, my - (a[1] + b[1]) / 2, 0], Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? 'x' : 'y', 0.42); }); }
  // Frame: [distance from the outer edge, depth, tone], the same steps on the hall side and on the stairs side
  const steps = [[0, 0.004, 1], [0.021, 0.004, 1], [0.0225, 0, 0.45], [0.031, -0.001, 0.92], [frame, F, 0.55]], c = (F + K) / 2, low = 0.42;   // the lower rail is slimmer, because the TV wall hides part of it from the hall. The stairs side shows more of it
  const ring = (k, u = 0, l = low) => [[u + k, k * l], [w - k, k * l], [w - k, h - k], [u + k, h - k]], way = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  for (const back of [0, 1]) for (let j = 0; j < steps.length - 1; j++) {
    const [k0, d0] = steps[j], [k1, d1, tone] = steps[j + 1], D = (d) => (back ? 2 * c - d : d), R0 = back ? ring(k0, stop, 0.75) : ring(k0), R1 = back ? ring(k1, stop, 0.75) : ring(k1), z = back ? -1 : 1;
    for (let i = 0; i < 4; i++) { const m = (i + 1) % 4; face(FRAME, [[...R0[i], D(d0)], [...R0[m], D(d0)], [...R1[m], D(d1)], [...R1[i], D(d1)]], [way[i][0] * (d0 - d1), way[i][1] * (d0 - d1), z * (k1 - k0)], i % 2 ? 'y' : 'x', tone); }
  }
  // The end piece on the back has a back of its own, seen through the cut-outs from the hall
  if (stop) { const e = K - 0.0012, z = 2 * c - steps[0][1]; face(FRAME, [[stop, 0, e], [stop + frame, 0, e], [stop + frame, h, e], [stop, h, e]], [0, 0, 1], 'y', 0.5); face(FRAME, [[stop, 0, e], [stop, h, e], [stop, h, z], [stop, 0, z]], [-1, 0, 0], 'y', 0.5); }
  const R = ring(0), f = steps[0][1]; for (let i = 0; i < 4; i++) { const m = (i + 1) % 4; face(FRAME, [[...R[i], f], [...R[m], f], [...R[m], 2 * c - f], [...R[i], 2 * c - f]], [-way[i][0], -way[i][1], 0], i % 2 ? 'y' : 'x', 0.85); }
}
