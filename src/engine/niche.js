// Framed wall niches and the electrical panel in the hall, drawn after hall1 (1) and hall1 (8). A niche is a real recess:
// the wall data holds the opening, and this file adds the lining, the closed back and a mitred dark teak frame. The light of
// the picture lamp above it is painted into the frame and the recess, so it also shows on phones without bloom.
import { rgb } from './geometry.js';

const SU = 0.6, SV = 1.2;                          // one repeat of the teak
const TEAK = [0.33, 0.41, 0.42];                   // turns the golden door teak into the dark brown of the frames
const PROFILE = [[0, 0], [0, 0.011], [0.004, 0.015], [0.022, 0.015], [0.042, 0.015], [0.0645, 0.015], [0.0695, 0.0105], [0.0695, -0.004]];   // inwards from the outer edge, out of the wall
const clamp = (v) => Math.max(0, v);

// at: lower left corner on the wall, as someone facing it sees it. r: to the right on the page. n: out of the wall.
const frameOf = (B, { at, r, n }) => {
  const P = (u, v, d) => [at[0] + r[0] * u + n[0] * d, at[1] + r[1] * u + n[1] * d, at[2] + v];
  // q: corners [u, v, d]. out: direction it shows to, in the same axes. colors: one tint or one per corner
  const face = (mat, q, out, colors, uv) => {
    const p = q.map((c) => P(...c)), e = (i) => [p[i][0] - p[0][0], p[i][2] - p[0][2], p[i][1] - p[0][1]], a = e(1), b = e(2);
    const m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], o = [r[0] * out[0] + n[0] * out[2], out[1], r[1] * out[0] + n[1] * out[2]];
    const k = m[0] * o[0] + m[1] * o[1] + m[2] * o[2] >= 0 ? [0, 1, 2, 3] : [0, 3, 2, 1], c = colors && (Array.isArray(colors[0]) ? colors : Array(4).fill(colors));
    B.quad(mat, ...k.map((i) => p[i]), { ...(uv && { uv: k.map((i) => uv[i]) }), ...(c && { colors: k.map((i) => c[i]) }) });
  };
  return { P, face };
};

// w, h: outside of the frame. deep: depth of the recess. wall: thickness of the wall. back: paint on its other side.
export function wallNiche(B, { w, h, deep = 0.09, wall = 0.15, back, seed = 0, ...place }) {
  const { face } = frameOf(B, place), mid = w / 2;
  // Light of the lamp: strongest right under the 0.3 m bar, gone after about 0.2 m
  const lit = (u, v) => { const x = clamp(Math.abs(u - mid) - 0.12), y = clamp(h - v); return 4.2 * Math.exp(-((x / 0.06) ** 2)) * Math.exp(-y / 0.05) + 0.9 * Math.exp(-((x / 0.12) ** 2)) * Math.exp(-y / 0.15); };
  const tint = (u, v, k) => { const g = 1 + lit(u, v); return [TEAK[0] * g * k, TEAK[1] * g * k, TEAK[2] * (1 + (g - 1) * 0.7) * k]; };

  // Frame: four sides that meet in mitred corners, grain along each side
  const sides = [
    { len: w, p: (s, t) => [s, h - t], out: [0, 1], n: 12, k: 1 }, { len: w, p: (s, t) => [s, t], out: [0, -1], n: 1, k: 0.92 },
    { len: h, p: (s, t) => [t, s], out: [-1, 0], n: 8, k: 0.97 }, { len: h, p: (s, t) => [w - t, s], out: [1, 0], n: 8, k: 0.97 },
  ];
  sides.forEach(({ len, p, out, n, k }, side) => {
    const sd = seed + side * 0.29;
    for (let j = 0; j < PROFILE.length - 1; j++) {
      const [t0, d0] = PROFILE[j], [t1, d1] = PROFILE[j + 1], dt = t1 - t0, dd = d1 - d0, l = Math.hypot(dt, dd), o = [(out[0] * dd) / l, (out[1] * dd) / l, dt / l], edge = j === 0 || j === 6 ? 0.55 : j === 1 || j === 5 ? 1.12 : 1;
      for (let i = 0; i < n; i++) {
        // The upper parts of the uprights get finer steps, because the light falls there
        const q = (a) => (side > 1 ? 1 - (1 - a) ** 2 : a), at = (a, t, d) => { const s = t + (len - 2 * t) * q(a); return { c: [...p(s, t), d], uv: [(t + sd * 1.7) / SU, (s + sd * 3.1) / SV] }; };
        const c = [at(i / n, t0, d0), at((i + 1) / n, t0, d0), at((i + 1) / n, t1, d1), at(i / n, t1, d1)];
        face('goldTeak', c.map((x) => x.c), o, c.map((x) => tint(x.c[0], x.c[1], k * edge)), c.map((x) => x.uv));
      }
    }
  });
  // The strip of the lamp mirrors in the varnish as a thin warm line
  const m = rgb('#ffdca2', 0.75); face('glowRound', [[mid - 0.17, h - 0.03, 0.0164], [mid + 0.17, h - 0.03, 0.0164], [mid + 0.17, h - 0.006, 0.0164], [mid - 0.17, h - 0.006, 0.0164]], [0, 0, 1], m, [[0, 0], [1, 0], [1, 1], [0, 1]]);

  // Recess: lining, back with the light falling down it, and the plain face towards the next room
  const a = 0.067, b = w - a, lo = 0.067, hi = h - a, cream = (k) => rgb('#f3e9da', k);
  const glow = (u, v) => { const x = (u - mid) / 0.17, y = (hi - v) / 0.3; return 0.84 + 0.3 * Math.exp(-x * x * 0.7) * Math.exp(-y); };
  const rows = [0, 0.3, 0.55, 0.72, 0.85, 0.94, 1], cols = [0, 0.25, 0.5, 0.75, 1];
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cols.length - 1; j++) {
    const q = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]].map(([x, y]) => [a + (b - a) * cols[x], lo + (hi - lo) * rows[y], -deep]);
    face('wall', q, [0, 0, 1], q.map(([u, v]) => cream(glow(u, v))));
  }
  face('wall', [[a, hi, 0], [b, hi, 0], [b, hi, -deep], [a, hi, -deep]], [0, -1, 0], rgb('#d9d2c7', 0.66));
  face('wall', [[a, lo, 0], [b, lo, 0], [b, lo, -deep], [a, lo, -deep]], [0, 1, 0], cream(0.95));
  for (const [u, s] of [[a, 1], [b, -1]]) face('wall', [[u, lo, 0], [u, hi, 0], [u, hi, -deep], [u, lo, -deep]], [s, 0, 0], [cream(0.9), cream(0.98), cream(0.9), cream(0.82)]);
  const e = a - 0.002; face('wall', [[e, e, -wall], [w - e, e, -wall], [w - e, h - e, -wall], [e, h - e, -wall]], [0, 0, -1], rgb(back));
}

// Electrical panel: a thin door with rounded corners, a fine shadow line around it, and a small square latch
export function panelBox(B, { w, h, ...place }) {
  const { face } = frameOf(B, place);
  const outline = (u0, v0, u1, v1, r) => [[u1 - r, v0 + r, -90], [u1 - r, v1 - r, 0], [u0 + r, v1 - r, 90], [u0 + r, v0 + r, 180]].flatMap(([x, y, s]) => [0, 1, 2, 3].map((i) => { const t = ((s + i * 30) * Math.PI) / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }));
  const plate = (mat, p, d, c) => { for (let i = 1; i < p.length - 1; i++) { const q = [p[0], p[i], p[i + 1], p[i + 1]].map((x) => [...x, d]); face(mat, q, [0, 0, 1], c); } };
  const skirt = (mat, p, d0, q, d1, c) => p.forEach((x, i) => { const j = (i + 1) % p.length, out = [p[j][1] - x[1], x[0] - p[j][0]]; face(mat, [[...x, d0], [...p[j], d0], [...q[j], d1], [...q[i], d1]], [...out, 0.3 * Math.hypot(...out)], c); });
  const paint = '#eeebe3', o = outline(0, 0, w, h, 0.011), i = outline(0.0022, 0.0022, w - 0.0022, h - 0.0022, 0.009);
  plate('wall', outline(-0.0022, -0.0028, w + 0.0022, h + 0.0012, 0.012), 0.0016, rgb('#8f8778'));
  skirt('wall', o, 0, o, 0.012, rgb(paint, 0.72)); skirt('wall', o, 0.012, i, 0.0145, rgb(paint, 1.05)); plate('wall', i, 0.0145, rgb(paint));
  // Latch, 34 mm from the right edge at half height, with its square finger hole
  const u = w - 0.063, v = h / 2, a = outline(u - 0.03, v - 0.02, u + 0.03, v + 0.02, 0.003), b = outline(u - 0.029, v - 0.019, u + 0.029, v + 0.019, 0.0025);
  skirt('wall', a, 0.0145, b, 0.0172, rgb(paint, 0.7)); plate('wall', b, 0.0172, rgb(paint, 1.03));
  plate('wall', outline(u + 0.0015, v - 0.0095, u + 0.0205, v + 0.0095, 0.002), 0.0186, rgb('#7d766a')); plate('wall', outline(u + 0.0065, v - 0.008, u + 0.0195, v + 0.0055, 0.0015), 0.0198, rgb('#c9c3b7'));
}
