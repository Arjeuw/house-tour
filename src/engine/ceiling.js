// Stepped ceilings with hidden strip light, and the round lamps set into them. Matched to hall1 ceiling, hall1 (10),
// hall1 dinning area ceiling (1), room2 ceiling (5) and hall2 ceiling (5): a raised part above a clean white edge, brightest
// right behind the edge, then a soft fade; flat round lamps in a slim white ring with a faint halo around them.
import * as THREE from 'three';
import { rgb } from './geometry.js';

// hot: right behind the edge. soft: the wide fade. Each as [colour, brightness].
const TONES = {
  warm: { hot: ['#ffca57', 1.75], soft: ['#f3bb5c', 1.05], lip: '#f5ead6' },
  pale: { hot: ['#ffe5a8', 1.8], soft: ['#f2d79c', 1.05], lip: '#f4ecdc' },
  peach: { hot: ['#ffca7c', 1.75], soft: ['#f2c78f', 1.0], lip: '#f4eadd' },
  cool: { hot: ['#e4fff8', 1.6], soft: ['#dbeee9', 0.95], lip: '#eef2ef' },
};
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Fade from the edge (v = 0) into the ceiling. Left half of the picture: the tight bright band. Right half: the wide soft one.
export function trayGlowMaterial() {
  const W = 8, H = 128, px = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v = j / (H - 1), a = (i < W / 2 ? Math.exp(-Math.pow(v * 2.6, 1.35)) * 0.96 : Math.exp(-Math.pow(v * 1.75, 1.5)) * 0.62) * (1 - smooth(0.7, 1, v)), k = (j * W + i) * 4;
    px[k] = px[k + 1] = px[k + 2] = 255; px[k + 3] = Math.round(a * 255);
  }
  const map = new THREE.DataTexture(px, W, H); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  return new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
}

const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const inside = ([x, y], p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };

// Raised parts that are cut out of a flat ceiling at height z
export const openings = (data, poly, z) => (data.coves || []).filter((v) => v.up && v.glow !== 'out' && Math.abs(v.z - z) < 0.02 && [0, 1, 2].every((i) => inside(v.pts[i], poly))).map((v) => v.pts);

// v.pts: outline. v.z: height of the ceiling around it. v.up: how much higher the raised part is.
// glow 'out': pts is the outline of a lower panel, whose strip lights the raised ceiling around it.
export function tray(B, v, Z) {
  const T = TONES[v.tone] || TONES.warm, out = v.glow === 'out', pts = area(v.pts) > 0 ? v.pts : [...v.pts].reverse(), n = pts.length, top = Z + v.z + v.up, W = v.width || 0.42, k = v.k || 1, sd = out ? -1 : 1;
  if (!out) {
    B.flat('wall', pts, top, false, rgb(v.color || '#e9e4d8'));
    // The white edge, a little warmer towards the light
    const lo = rgb(T.lip, 0.97), hi = rgb(T.lip, 1.06); pts.forEach((a, i) => { const b = pts[(i + 1) % n]; B.quad('wall', [a[0], a[1], Z + v.z], [b[0], b[1], Z + v.z], [b[0], b[1], top], [a[0], a[1], top], { colors: [lo, lo, hi, hi] }); });
  }
  const dir = (i) => { const p = pts[(i + n) % n], q = pts[(i + 1 + n) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
  for (const [w, z, [c, b], half] of [[W, top - 0.004, T.soft, 0.75], [W * 0.42, top - 0.0065, T.hot, 0.25]]) {
    const q = rgb(c, b * k), quad = (...p) => B.quad('glowTray', ...p, { uv: [[half, 0], [half, 0], [half, 1], [half, 1]], colors: [q, q, q, q] });
    // At each corner: the end of the fade of the edge before it and of the edge after it. In an inner corner both end on the
    // bisector. Around an outer corner each ends square, and a fan in between carries the fade round.
    const ends = pts.map((p, i) => { const a = dir(i - 1), d = dir(i), n1 = [-a[1] * sd, a[0] * sd], n2 = [-d[1] * sd, d[0] * sd], at = (m, f) => [p[0] + m[0] * f, p[1] + m[1] * f, z], turn = (a[0] * d[1] - a[1] * d[0]) * sd;
      if (turn >= -1e-6) { const m = at([n1[0] + n2[0], n1[1] + n2[1]], w / Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1])); return { before: m, after: m, p: [p[0], p[1], z] }; }
      const o = { before: at(n1, w), after: at(n2, w), p: [p[0], p[1], z], arc: [] }, a0 = Math.atan2(n1[1], n1[0]); let da = Math.atan2(n2[1], n2[0]) - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      for (let s = 0; s <= 6; s++) o.arc.push(at([Math.cos(a0 + (da * s) / 6), Math.sin(a0 + (da * s) / 6)], w)); return o; });
    ends.forEach((e, i) => { const f = ends[(i + 1) % n]; quad(e.p, f.p, f.before, e.after); if (e.arc) for (let s = 0; s < 6; s++) quad(e.p, e.p, e.arc[s + 1], e.arc[s]); });
  }
}

// Round lamp set flush into a ceiling: slim white ring with a rounded outer edge, and an evenly lit disc set back in it
export function roundLamp(B, { x, y, z, r, mat, spot }) {
  const n = spot ? 14 : 20, R = r + (spot ? 0.011 : 0.014), at = (i, q, h) => { const a = (i * 2 * Math.PI) / n; return [x + q * Math.cos(a), y + q * Math.sin(a), z - h]; }, WHITE = rgb('#f6f4ee'), SIDE = rgb('#e2ded5'), IN = rgb('#fff9ec');
  B.flat(mat, Array.from({ length: n }, (_, i) => at(i, r, 0).slice(0, 2)), z - 0.003, false);
  // Rings from the ceiling down, across, and back up to the disc. Seen from below.
  for (const [q0, h0, q1, h1, c] of [[R, 0, R - 0.002, 0.005, SIDE], [R - 0.002, 0.005, r + 0.003, 0.0065, WHITE], [r + 0.003, 0.0065, r, 0.003, IN]]) for (let i = 0; i < n; i++) B.quad('wall', at(i, q0, h0), at(i, q1, h1), at(i + 1, q1, h1), at(i + 1, q0, h0), { colors: [c, c, c, c] });
}
