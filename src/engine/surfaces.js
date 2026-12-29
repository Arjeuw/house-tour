// Procedural surfaces. Each one is computed once at start-up and gives three matching maps:
// colour, normal (from a height field) and roughness. No image files are used.
// Patterns and colours are matched by eye to the owner's photos named beside each surface.
import * as THREE from 'three';

const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ridge = (t) => { const f = t - Math.floor(t); return 1 - Math.abs(f * 2 - 1); };   // 1 on each line, 0 between
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

class Surface {
  constructor(W, H, seed) {
    Object.assign(this, { W, H, r: rng(seed), rgb: new Uint8ClampedArray(W * H * 4), h: new Float32Array(W * H), ro: new Float32Array(W * H).fill(0.6), c: [0, 0, 0] });
  }

  // Seamless layered noise, 0..1. cx and cy are the number of blobs across and up.
  noise(cx, cy = cx, oct = 4, gain = 0.5) {
    const { W, H, r } = this, out = new Float32Array(W * H), x0 = new Int32Array(W), x1 = new Int32Array(W), tx = new Float32Array(W); let amp = 1, tot = 0;
    for (let o = 0; o < oct; o++) {
      const gx = Math.min(W, cx << o), gy = Math.min(H, cy << o), grid = new Float32Array(gx * gy); for (let i = 0; i < grid.length; i++) grid[i] = r();
      for (let x = 0; x < W; x++) { const f = (x / W) * gx, i = Math.floor(f), t = f - i; x0[x] = i % gx; x1[x] = (i + 1) % gx; tx[x] = t * t * (3 - 2 * t); }
      for (let y = 0; y < H; y++) {
        const f = (y / H) * gy, j = Math.floor(f), t = f - j, ty = t * t * (3 - 2 * t), a = (j % gy) * gx, b = ((j + 1) % gy) * gx;
        for (let x = 0, p = y * W; x < W; x++, p++) { const u = tx[x], l = x0[x], q = x1[x], top = grid[a + l] + (grid[a + q] - grid[a + l]) * u, bot = grid[b + l] + (grid[b + q] - grid[b + l]) * u; out[p] += amp * (top + (bot - top) * ty); }
      }
      tot += amp; amp *= gain;
    }
    for (let i = 0; i < out.length; i++) out[i] = clamp((out[i] / tot - 0.5) * 1.9 + 0.5);
    return out;
  }

  // White drawing on black, read back as a 0..1 mask
  mask(paint, blur = 0) {
    const { W, H } = this, k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; paint(g, W, H, this.r);
    if (blur) { g.globalAlpha = 1; g.filter = `blur(${blur}px)`; g.globalCompositeOperation = 'copy'; g.drawImage(k, 0, 0); }   // one blur at the end is far quicker than one per line
    const d = g.getImageData(0, 0, W, H).data, m = new Float32Array(W * H); for (let i = 0; i < m.length; i++) m[i] = d[i * 4] / 255; return m;
  }

  // Branching hairline cracks. angle is the main direction, wander how much it strays.
  cracks(count, { angle = 0.9, wander = 0.7, len = 26, reach = 0.016, width = 1.4, branch = 0.08, blur = 0 } = {}) {
    return this.mask((g, W, H, r) => {
      const k = W / 512, go = (x, y, a, n, w, main) => {
        let px = x, py = y;
        for (let i = 0; i < n; i++) {
          a += (r() - 0.5) * wander + (main - a) * 0.12; x += Math.cos(a) * reach * W * (0.5 + r()); y += Math.sin(a) * reach * W * (0.5 + r());
          g.globalAlpha = 0.35 + r() * 0.65; g.lineWidth = Math.max(0.5, w * k * (0.5 + r() * 0.8)); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y;
          if (n > 7 && r() < branch) { const t = a + (r() > 0.5 ? 1 : -1) * (0.5 + r() * 0.8); go(x, y, t, Math.round(n * 0.4), w * 0.6, t); }
        }
      };
      for (let i = 0; i < count; i++) { const a = angle + (r() - 0.5) * 0.9; go(r() * W, r() * H, a, len * (0.4 + r()), width * (0.5 + r()), a); }
    }, blur);
  }

  each(fn) { const { W, H } = this; for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) fn(p, x / W, y / H, x, y); }
  put(p, c, k = 1) { const i = p * 4; this.rgb[i] = c[0] * k; this.rgb[i + 1] = c[1] * k; this.rgb[i + 2] = c[2] * k; this.rgb[i + 3] = 255; }
  mix(a, b, t) { const c = this.c; c[0] = a[0] + (b[0] - a[0]) * t; c[1] = a[1] + (b[1] - a[1]) * t; c[2] = a[2] + (b[2] - a[2]) * t; return c; }
  over(b, t) { return this.mix(this.c, b, t); }

  // Dark joint around one tile
  grout(color, px = 1.6, rough = 0.85) {
    const { W, H } = this, g = hex(color), n = Math.max(1, Math.round((px * W) / 512));
    this.each((p, u, v, x, y) => { if (x < n || y < n || x >= W - n || y >= H - n) { this.put(p, g); this.h[p] = -0.5; this.ro[p] = rough; } });
  }
}

// Nested arches of flat-sawn timber: k = 0..1 darkness of the growth lines
const cathedral = (u, v, warp, rings, arch) => ridge(v * rings + u * u * arch + warp);

// ---------- veins of the kitchen marble, traced from the photos ----------
// thin: [strength, x, y, x, y, ...]. band: feathered streaks, [strength, x, y, width, ...]. Metres from the left corner and from the counter up.
const hobX = (x) => (x - 75) / 620, hobY = (y) => (440 - y) / 614, on = (fx, fy, k, n = 2) => ([a, ...q]) => [a, ...q.map((v, i) => (i % n === 0 ? fx(v) : i % n === 1 ? fy(v) : v / k))];
const HOB = {
  thin: [
    [0.9, 530, 20, 525, 50, 512, 80, 530, 125, 525, 165, 490, 195, 455, 230, 400, 268, 340, 295, 285, 325, 250, 350, 185, 370], [0.35, 520, 112, 565, 107, 610, 95],
    [0.8, 953, 65, 950, 90, 925, 85, 900, 100, 845, 110, 790, 135, 740, 145, 690, 170, 620, 195, 595, 230, 555, 270], [0.5, 950, 88, 962, 103, 975, 122],
    [0.55, 530, 288, 470, 305, 430, 325, 410, 360, 370, 390, 335, 430, 312, 455], [0.7, 1312, 15, 1305, 48, 1290, 90, 1305, 130, 1295, 180, 1280, 225, 1240, 270, 1220, 310, 1210, 350, 1180, 375, 1135, 395, 1120, 425, 1100, 450],
    [0.7, 435, 398, 500, 385, 528, 410, 540, 445], [0.75, 800, 198, 740, 225, 690, 250, 640, 280, 580, 290], [0.75, 75, 110, 120, 122, 160, 125, 195, 138], [0.4, 905, 178, 935, 184, 958, 182], [0.45, 1310, 395, 1325, 415, 1318, 440],
  ].map(on(hobX, hobY)),
  band: [
    [1, 1150, 25, 16, 1110, 50, 22, 1060, 75, 20, 1010, 110, 18, 950, 135, 22, 900, 165, 36, 860, 200, 46, 815, 235, 50, 750, 265, 60, 690, 290, 75, 620, 330, 62, 560, 360, 46, 500, 385, 30, 435, 402, 12],
    [0.9, 365, 25, 16, 340, 52, 25, 300, 90, 32, 250, 120, 40, 200, 150, 50, 140, 185, 50, 75, 225, 40], [0.6, 1580, 135, 45, 1555, 150, 40, 1500, 175, 34, 1450, 200, 20, 1415, 222, 6], [0.5, 1420, 322, 10, 1330, 360, 30, 1250, 375, 34, 1180, 400, 34, 1110, 430, 20],
  ].map(on(hobX, hobY, 620, 3)),
  joints: [1.258],
};
const leftX = (x) => (x - 560) / 1005, leftY = (y) => (700 - y) / 1005, lowX = (x) => 0.91 + (x - 60) / 742, lowY = (y) => (540 - y) / 742;
const SINK = {
  thin: [
    ...[[0.85, 1062, 60, 1045, 90, 1020, 125, 985, 120, 960, 145, 900, 180, 860, 210, 790, 235, 720, 262, 630, 292], [0.6, 745, 65, 730, 95, 690, 140, 630, 190, 590, 225, 545, 255],
      [0.85, 1335, 265, 1300, 305, 1240, 340, 1190, 345, 1120, 365, 1060, 380, 940, 383, 850, 392, 740, 402, 650, 415, 555, 430], [0.45, 700, 410, 640, 460, 590, 485], [0.7, 930, 390, 895, 425, 850, 460, 830, 490, 775, 515, 770, 570, 800, 600, 815, 640, 790, 700],
      [0.6, 1490, 590, 1440, 608, 1380, 590, 1320, 575], [0.35, 1240, 590, 1180, 630, 1110, 690]].map(on(leftX, leftY)),
    ...[[0.45, 835, 440, 815, 455, 750, 475, 690, 500, 640, 535], [0.5, 1640, 370, 1600, 395, 1550, 430, 1510, 470, 1470, 520], [0.4, 640, 330, 560, 372, 500, 385, 430, 430]].map(on(lowX, lowY)),
  ],
  band: [
    ...[[0.8, 1500, 405, 50, 1450, 430, 60, 1370, 470, 70, 1280, 500, 60, 1200, 530, 45, 1140, 570, 30, 1095, 610, 10]].map(on(leftX, leftY, 1005, 3)),
    ...[[0.7, 1560, 415, 30, 1480, 455, 45, 1400, 470, 45, 1330, 490, 40, 1290, 515, 30, 1245, 545, 14], [0.4, 815, 455, 18, 750, 478, 24, 690, 502, 20, 640, 540, 10], [0.7, 1700, 215, 22, 1640, 270, 28, 1600, 300, 30, 1570, 322, 28, 1545, 350, 22, 1510, 390, 8]].map(on(lowX, lowY, 742, 3)),
  ],
  joints: [0.915, 2.86],
};
// Work area, low end wall of the counter, metres from the outer wall and from the counter up: work area (2)
const WORK_END = { thin: [[0.5, 0.396, 0.37, 0.446, 0.283, 0.496, 0.217, 0.521, 0.162, 0.54, 0.107, 0.559, 0.079], [0.3, 0.102, 0.142, 0.098, 0.099, 0.106, 0.054], [0.4, 0.397, 0.435, 0.429, 0.446, 0.454, 0.414]], band: [[0.9, 0.001, 0.219, 0.018, 0.027, 0.154, 0.033, 0.063, 0.088, 0.038, 0.112, 0.038, 0.035, 0.162, -.001, 0.023], [0.7, 0.41, 0.47, 0.018, 0.448, 0.414, 0.03, 0.485, 0.365, 0.025, 0.523, 0.332, 0.018, 0.563, 0.294, 0.013]], joints: [0.391] };
// Work area, traced from work area (6). One strip holds both walls: the long splash (1000 px to the metre) and the end piece beside the
// door (2000 px to the metre). It repeats after 2.57 m, so the first 0.12 m of the splash lies at the far end of the strip, next to the corner.
const workY = (y) => (470 - y) / 1000, workX = [(x) => x / 1000 - 0.12, (x) => x / 1000 + 2.45], endX = (x) => 1.92 + x / 2000, endY = (y) => (940 - y) / 2000;
const WORK_SINK = {
  thin: [
    ...workX.flatMap((X) => [[0.6, 0, 215, 60, 190, 130, 165, 230, 125, 330, 70, 430, 45, 560, 22, 690, 8], [0.5, 0, 275, 70, 250, 150, 215, 220, 185, 300, 150, 400, 110, 500, 60, 600, 35], [0.7, 0, 385, 60, 345, 110, 325, 160, 305, 215, 305], [0.45, 95, 325, 140, 270, 220, 245, 300, 215]].map(on(X, workY))),
    ...[[0.7, 600, 35, 580, 75, 555, 130, 530, 185, 495, 225, 482, 300, 490, 400, 460, 440, 440, 468], [0.65, 1460, 100, 1530, 72, 1570, 65, 1620, 42, 1665, 30, 1710, 3], [0.85, 1325, 225, 1470, 210, 1600, 188, 1710, 185, 1800, 188, 1880, 165, 1945, 145, 2000, 130, 2040, 113],
      [0.7, 1710, 185, 1660, 230, 1610, 270, 1555, 300, 1545, 340, 1560, 385, 1575, 420, 1560, 460], [0.6, 1450, 220, 1400, 260, 1340, 290, 1250, 325, 1170, 340, 1110, 375, 1040, 392, 985, 415, 950, 408, 920, 380], [0.6, 922, 362, 950, 408, 948, 440], [0.35, 945, 285, 985, 280, 1020, 288], [0.5, 2040, 355, 2000, 360, 1930, 390, 1870, 430, 1830, 468]].map(on(workX[0], workY)),
    ...[[0.85, 0, 20, 60, 60, 105, 85, 150, 150, 180, 205, 250, 240, 290, 270, 370, 275, 430, 245, 490, 225, 600, 210, 680, 190, 690, 150, 780, 130, 860, 125, 960, 100, 1040, 70, 1115, 12], [0.65, 290, 270, 285, 320, 255, 380, 235, 420], [0.45, 370, 225, 440, 222, 490, 228], [0.35, 0, 522, 70, 510],
      [0.6, 50, 830, 160, 780, 280, 700, 380, 635, 440, 625, 520, 590, 590, 540, 615, 478, 700, 500, 720, 470, 830, 410, 900, 400], [0.7, 110, 860, 230, 810, 310, 760, 370, 725, 435, 740, 445, 660, 490, 670, 550, 610, 620, 600, 720, 550, 800, 480, 900, 440, 1000, 410, 1115, 370], [0.6, 1115, 232, 990, 285, 1045, 325]].map(on(endX, endY)),
  ],
  band: [
    ...workX.flatMap((X) => [[0.55, 0, 240, 60, 70, 215, 55, 140, 185, 50, 220, 150, 40, 300, 120, 30, 400, 80, 30, 500, 45, 30, 600, 25, 20], [0.3, 40, 250, 30, 90, 285, 26, 130, 310, 24, 180, 306, 10]].map(on(X, workY, 1000, 3))),
    ...[[0.9, 1475, 3, 14, 1420, 45, 20, 1350, 85, 36, 1280, 125, 48, 1210, 170, 46, 1140, 205, 50, 1080, 245, 72, 1030, 290, 40, 970, 325, 40, 900, 360, 30, 840, 390, 28, 780, 425, 34, 715, 465, 40], [0.7, 1060, 235, 40, 1140, 255, 30, 1200, 258, 16, 1260, 235, 36, 1330, 225, 20, 1470, 210, 8], [0.7, 2035, 262, 60, 1990, 290, 70, 1930, 315, 60, 1890, 345, 30, 1840, 410, 16]].map(on(workX[0], workY, 1000, 3)),
    ...[[0.9, 60, 900, 60, 130, 830, 80, 230, 765, 90, 330, 705, 90, 420, 680, 100, 500, 630, 60, 600, 560, 70, 670, 520, 90, 760, 480, 50, 850, 430, 50, 950, 400, 60, 1040, 350, 90, 1115, 310, 130]].map(on(endX, endY, 2000, 3)),
  ],
  joints: [0.972, 1.285],
};
function veined(s, wide, { thin, band, joints }, flip = false) {
  const { W, H } = s, k = W / wide, X = (x) => (flip ? wide - x : x) * k, Y = (y) => y * k;
  // Splits a line again and again and moves the new points, so it breaks like a real vein but keeps its course
  const rough = (p, amount, r) => { for (let i = 0; i < 4; i++) p = p.flatMap((a, j) => { const b = p[j + 1]; if (!b) return [a]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * amount; return [a, a.map((v, q) => (v + b[q]) / 2 + (q < 2 ? (r() - 0.5) * l : 0))]; }); return p; };
  const line = (g, r, p, w, alpha) => { for (let i = 1; i < p.length; i++) { g.globalAlpha = Math.min(1, alpha * (0.35 + r() * 0.8)); g.lineWidth = Math.max(0.55, w * (0.5 + r() * 0.9)); g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke(); } };
  const pts = (q, n) => Array.from({ length: q.length / n }, (_, i) => [X(q[i * n]), Y(q[i * n + 1]), n > 2 ? q[i * n + 2] * k : 0]);
  const u = k / 427, sharp = s.mask((g, _, __, r) => {
    for (const [a, ...q] of thin) { const p = rough(pts(q, 2), 0.27, r); line(g, r, p, 1.5 * u, a); for (let i = 6; i < p.length - 4; i += 7 + Math.floor(r() * 9)) { const b = p.slice(i, i + 4).map((c, j) => [c[0] + (r() - 0.5) * 5 * u, c[1] + (j + 1) * 1.6 * u * (r() > 0.5 ? 1 : -1)]); line(g, r, b, 0.8 * u, a * 0.6); } }
    // Streaks inside the feathered bands, close together along both edges
    for (const [a, ...q] of band) { const p = pts(q, 3); for (let i = 0; i < 13; i++) { const e = i < 5 ? (i % 2 ? 0.46 : -0.46) + (r() - 0.5) * 0.14 : r() - 0.5, from = i < 5 ? 0 : Math.floor(r() * (p.length - 3)), to = i < 5 ? p.length : from + 3 + Math.floor(r() * 3); const l = p.slice(from, to).map((c, j, all) => { const m = all[Math.min(j + 1, all.length - 1)], n = all[Math.max(j - 1, 0)], d = Math.hypot(m[0] - n[0], m[1] - n[1]) || 1; return [c[0] - ((m[1] - n[1]) / d) * c[2] * e, c[1] + ((m[0] - n[0]) / d) * c[2] * e]; }); if (l.length > 1) line(g, r, rough(l, 0.22, r), (i < 5 ? 1.2 : 0.8) * u, a * (i < 5 ? 0.6 : 0.42)); } }
  });
  const halo = s.mask((g, _, __, r) => { for (const [a, ...q] of thin) line(g, r, rough(pts(q, 2), 0.2, r), 7 * u, a * 0.5); }, 3 * u);
  const cloud = s.mask((g, _, __, r) => { for (const [a, ...q] of band) { const p = rough(pts(q, 3), 0.12, r); for (let i = 1; i < p.length; i++) { g.globalAlpha = a; g.lineWidth = Math.max(1, (p[i][2] + p[i - 1][2]) * 0.42); g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke(); } } }, 4 * u);
  const n = s.noise(Math.round(wide * 3), 3, 4), f = s.noise(Math.round(wide * 16), 14, 3), A = hex('#e2e5e7'), B = hex('#eff1f1'), G = hex('#a9adb0'), S = hex('#beb09a'), K = hex('#89837d');
  s.each((p) => { s.mix(A, B, n[p]); s.over(G, clamp(cloud[p] * step(0.15, 0.8, f[p]) * 0.6 + halo[p] * 0.4)); s.over(S, clamp(cloud[p] * step(0.45, 0.9, n[p] * 0.5 + f[p] * 0.5) * 0.42 + halo[p] * step(0.5, 0.85, f[p]) * 0.35)); s.over(K, sharp[p] * 0.8); s.put(p, s.c); s.h[p] = 0; s.ro[p] = 0.08 + n[p] * 0.04; });
  for (const j of joints) { const x = Math.round(X(j)); for (let y = 0; y < H; y++) for (let c = 0; c < 3; c++) s.rgb[(y * W + x) * 4 + c] *= 0.93; }
}

const recipes = {
  // ---------- stone and tile ----------
  tile(s) {                                                        // Hall1 Tile/tile.jpg
    const n = s.noise(5, 3, 5), w = s.noise(3, 2, 3), f = s.noise(90, 60, 2), k = s.cracks(34, { len: 20, reach: 0.011, width: 1.1, wander: 1.1, branch: 0.16 }), pale = s.cracks(16, { angle: 2.4, width: 2, blur: 1 });
    const A = hex('#a4998c'), B = hex('#cbc3b9'), S = hex('#94836f'), K = hex('#86705c'), P = hex('#ddd7ce');
    s.each((p, u, v) => {
      const vein = step(0.9, 1, ridge((u * 0.8 + v * 1.1) * 1.4 + w[p] * 1.6)) * step(0.4, 0.7, n[p]);
      s.mix(A, B, n[p]); s.over(S, vein * 0.55); s.over(P, pale[p] * 0.45); s.over(K, k[p] * 0.42); s.put(p, s.c, 0.97 + f[p] * 0.06);
      s.h[p] = n[p] * 0.05 + f[p] * 0.05 - k[p] * 0.16; s.ro[p] = 0.15 + n[p] * 0.08 + f[p] * 0.05 + k[p] * 0.2;
    });
    s.grout('#6a6157', 0.9);
  },
  marble(s) {                                                      // hall2 tile (1) and (2): polished, broad smears and a few brown veins on a slant
    const n = s.noise(4, 3, 5), w = s.noise(3, 2, 4), q = s.noise(18, 5, 4), k = s.cracks(4, { angle: 0.75, len: 30, reach: 0.014, width: 2, wander: 0.55, branch: 0.05 }), kb = s.cracks(7, { angle: 0.75, len: 30, reach: 0.02, width: 16, wander: 0.4, branch: 0, blur: 11 }), fine = s.cracks(9, { angle: 0.75, len: 24, reach: 0.02, width: 4, wander: 0.35, branch: 0, blur: 3 });
    const A = hex('#c3bdb5'), B = hex('#dfdbd5'), S = hex('#94897e'), K = hex('#6a5443');
    s.each((p, u, v) => {
      const t = u * 1.2 - v * 1.35 + w[p] * 0.35, smear = step(0.35, 1, ridge(t * 2.6 + q[p] * 0.35)) * step(0.3, 0.8, n[p]);
      s.mix(A, B, n[p]); s.over(S, clamp(smear * 0.3 + kb[p] * 0.75 * (0.5 + q[p] * 0.6) + fine[p] * 0.35)); s.over(K, clamp(k[p] * 0.75 + step(0.55, 1, kb[p]) * step(0.55, 0.85, q[p]) * 0.35)); s.put(p, s.c);
      s.h[p] = n[p] * 0.02; s.ro[p] = 0.06 + n[p] * 0.04 + k[p] * 0.06;
    });
    s.grout('#756e66', 0.8, 0.7);
  },
  // The kitchen wall tiles. Hob wall: hall1 kichen area (2). Sink wall: (4) and (6). Other pieces use the hob pattern mirrored.
  marbleHob(s) { veined(s, 2.4, HOB); },
  marbleWall(s) { veined(s, 2.4, HOB, true); },
  marbleSink(s) { veined(s, 3.5, SINK); },
  marbleWorkEnd(s) { veined(s, 0.63125, WORK_END); },
  marbleWorkSink(s) { veined(s, 2.57, WORK_SINK, true); },
  bathMarble(s) {                                                  // bathroom1 (2): pale grey with black cracks
    const n = s.noise(6, 3, 5), f = s.noise(40, 20, 3), k = s.cracks(15, { angle: 0.95, len: 34, reach: 0.014, width: 1.4, wander: 0.75, branch: 0.05 }), kb = s.cracks(8, { angle: 1, width: 7, blur: 5 }), A = hex('#bdbdb8'), B = hex('#dcdcd7'), K = hex('#2c2d30'), G = hex('#8f908e');
    s.each((p) => { s.mix(A, B, n[p]); s.over(G, step(0.5, 1, f[p]) * 0.16 + kb[p] * 0.28); s.over(K, k[p] * 0.85); s.put(p, s.c); s.h[p] = 0; s.ro[p] = 0.09 + n[p] * 0.05; });
    s.grout('#33342f', 1.3, 0.7);
  },
  cloudTile(s, a, b, dark, joint, rough) {
    const n = s.noise(4, 2, 5), w = s.noise(3, 2, 4), f = s.noise(70, 35, 2), k = s.cracks(4, { angle: 2.3, len: 26, width: 1.3, wander: 0.8 }), A = hex(a), B = hex(b), D = hex(dark);
    s.each((p, u, v) => { s.mix(A, B, n[p]); s.over(D, step(0.75, 1, ridge(u - v * 0.7 + w[p] * 1.2)) * step(0.35, 0.8, w[p]) * 0.4); s.over(B, k[p] * 0.5); s.put(p, s.c, 0.98 + f[p] * 0.04); s.h[p] = n[p] * 0.06 + f[p] * 0.08; s.ro[p] = rough + n[p] * 0.12 + f[p] * 0.06; });
    s.grout(joint, 1.3);
  },
  greyWall(s) { recipes.cloudTile(s, '#8d8b87', '#b0ada9', '#75736f', '#3f3e3d', 0.16); },       // room2 bathroom (5)
  brownWall(s) { recipes.cloudTile(s, '#83776d', '#a3978c', '#6b6058', '#3a3430', 0.2); },       // room3 bathroom (1)
  darkTile(s) { recipes.cloudTile(s, '#1d2625', '#3d4a48', '#141a1a', '#101414', 0.38); },       // bathroom1 floor
  greyTile(s) {                                                    // stairs2 (9) and top floor (14)
    const n = s.noise(3, 9, 4), b = s.noise(5, 3, 4), f = s.noise(110, 55, 2), A = hex('#7f7972'), B = hex('#9f9991'), D = hex('#6f6962');
    s.each((p) => { s.mix(A, B, n[p] * 0.6 + b[p] * 0.4); s.over(D, step(0.7, 0.95, b[p]) * 0.25); s.put(p, s.c, 0.965 + f[p] * 0.07); s.h[p] = n[p] * 0.1 + f[p] * 0.22; s.ro[p] = 0.5 + n[p] * 0.14 + f[p] * 0.1; });
    s.grout('#56524c', 1.3);
  },
  goldMarble(s) {                                                  // Wash/wash (1): black basin with gold branches
    const n = s.noise(4, 4, 3), k = s.cracks(9, { angle: 1.4, len: 26, width: 4.5, wander: 0.9, branch: 0.2 }), A = hex('#121215'), B = hex('#232327'), G = hex('#d1a13e');
    s.each((p) => { s.mix(A, B, n[p]); s.over(G, step(0.2, 0.7, k[p])); s.put(p, s.c); s.h[p] = k[p] * 0.1; s.ro[p] = 0.08 + k[p] * 0.2; });
  },
  goldVeins(s) {                                                   // Wash/wash (1): the gold branches of the basin, traced from above. Covers 0.84 x 0.70 m
    // [x, y, width] in pixels of the photo, 1630 to a metre, with the middle of the basin at 1961, 400
    const V = [[1935, 470, 18, 1915, 520, 30, 1880, 575, 32, 1850, 610, 26, 1800, 640, 34, 1790, 700, 52, 1800, 760, 46, 1830, 805, 14], [1975, 385, 44, 1970, 350, 32, 1965, 300, 23, 1980, 250, 21, 1985, 200, 15, 1965, 158, 11, 1950, 90, 9, 1970, 40, 5], [2010, 400, 32, 2010, 350, 27, 2030, 320, 15, 2045, 250, 25, 2035, 200, 28, 2020, 158, 32, 2030, 100, 20, 2015, 60, 8],
      [2010, 330, 15, 2060, 285, 13, 2105, 250, 15, 2095, 215, 17, 2140, 212, 20, 2165, 180, 36, 2175, 158, 42, 2190, 90, 22, 2160, 50, 8], [2010, 430, 22, 2040, 370, 20, 2060, 335, 7], [2095, 250, 9, 2080, 310, 7, 2080, 380, 6, 2050, 430, 7, 2050, 545, 7], [2015, 440, 8, 2018, 520, 4],
      [1800, 90, 6, 1825, 160, 7, 1840, 215, 11, 1810, 300, 7, 1805, 350, 9, 1775, 410, 7], [1840, 215, 7, 1860, 270, 7, 1890, 320, 7, 1910, 405, 7], [1470, 330, 5, 1520, 350, 6, 1605, 335, 5, 1660, 270, 5, 1700, 240, 4], [1540, 430, 5, 1612, 395, 4, 1660, 435, 6, 1740, 385, 4], [1680, 440, 4, 1695, 510, 5],
      [1775, 430, 5, 1735, 510, 6, 1710, 545, 7, 1725, 600, 9, 1735, 640, 11, 1740, 700, 7, 1700, 760, 8, 1660, 740, 5], [1730, 570, 11, 1760, 540, 15, 1805, 540, 8], [2165, 240, 9, 2180, 310, 6], [2190, 320, 7, 2200, 370, 15, 2185, 430, 13, 2190, 520, 8, 2175, 610, 8, 2180, 660, 9], [2190, 430, 9, 2165, 490, 10, 2110, 560, 7, 2040, 600, 5, 1990, 640, 7, 1970, 700, 9, 1950, 765, 6],
      [2255, 120, 4, 2255, 180, 4, 2280, 250, 5, 2270, 330, 5, 2270, 430, 5, 2290, 480, 4], [2270, 450, 5, 2245, 540, 5, 2245, 605, 12, 2250, 680, 7, 2200, 740, 6], [2080, 628, 22, 2100, 690, 15, 2140, 740, 13, 2100, 785, 6], [1860, 645, 38, 1890, 690, 42, 1870, 740, 32, 1885, 795, 14], [2140, 700, 7, 2230, 695, 5], [1620, 560, 5, 1560, 640, 7, 1520, 700, 5], [2318, 420, 6, 2400, 440, 7, 2440, 400, 5], [2300, 560, 5, 2370, 610, 8, 2420, 600, 4]];
    const k = s.mask((g, W, H, r) => {
      const at = (x, y) => [(0.5 + (x - 1961) / 1630 / 0.84) * W, (0.5 + (y - 400) / 1630 / 0.7) * H], w = W / 0.84 / 1630;
      for (const v of V) for (let i = 0; i + 5 < v.length; i += 3) {
        const [x0, y0, a, x1, y1, b] = v.slice(i, i + 6), n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 11)); let [px, py] = at(x0, y0);
        for (let j = 1; j <= n; j++) { const t = j / n, e = j < n ? 2.4 : 0, [x, y] = at(x0 + (x1 - x0) * t + (r() - 0.5) * e * 2, y0 + (y1 - y0) * t + (r() - 0.5) * e * 2); g.lineWidth = Math.max(1, (a + (b - a) * t) * w * (0.85 + r() * 0.3)); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y; }
      }
      for (let i = 0; i < 26; i++) { const [x, y] = at(1500 + r() * 920, 60 + r() * 700); g.beginPath(); g.arc(x, y, (2 + r() * 4) * w, 0, 7); g.fill(); }
    });
    const n = s.noise(3, 3, 3), f = s.noise(12, 12, 3), A = hex('#0b0b0d'), B = hex('#17171a'), G = hex('#bd8c33'), Y = hex('#e0b85c');
    s.each((p) => { s.mix(A, B, n[p]); const c = [...s.c], e = step(0.35, 0.65, k[p]); s.mix(G, Y, f[p]); const q = [...s.c]; s.mix(c, q, e); s.put(p, s.c); s.h[p] = e * 0.1; s.ro[p] = 0.07 + e * 0.2; });
  },
  stone(s) {                                                       // work area (6): sand coloured counter
    const n = s.noise(5, 5, 5), f = s.noise(60, 60, 2), q = s.noise(6, 6, 3), k = s.cracks(230, { angle: 2.5, len: 7, width: 0.8, wander: 1, branch: 0, reach: 0.008 }), l = s.cracks(5, { angle: 2.2, len: 30, width: 1, wander: 0.8 }), w = s.cracks(9, { angle: 1.4, len: 5, width: 5, blur: 2 }), A = hex('#ab9b84'), B = hex('#c6b7a0'), K = hex('#80603f'), P = hex('#e2d8c3');
    s.each((p) => { s.mix(A, B, n[p]); s.over(P, w[p] * 0.35); s.over(K, clamp(k[p] * step(0.2, 0.7, q[p]) * 0.65 + l[p] * 0.3)); s.put(p, s.c, 0.97 + f[p] * 0.06); s.h[p] = f[p] * 0.06; s.ro[p] = 0.24 + n[p] * 0.12; });
  },
  granite(s) {                                                     // stair tile (2), stairs1 (3): near-black, pale flakes, leathered
    const n = s.noise(9, 7, 3), f = s.noise(120, 90, 2), { W, H } = s;
    const flakes = s.mask((g, w, h, r) => { for (let i = 0; i < 95; i++) { const L = (4 + r() * 20) * (w / 512); g.globalAlpha = 0.25 + r() * 0.65; g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 3.14); g.beginPath(); for (let k = 0; k < 10; k++) { const t = k * 0.628, q = 0.7 + r() * 0.5; g[k ? 'lineTo' : 'moveTo'](Math.cos(t) * L * q, Math.sin(t) * L * 0.42 * q); } g.fill(); g.restore(); } }, 0.5 * (W / 512));
    const A = hex('#1f1f22'), B = hex('#3b3b40'), P = hex('#a2a6ae'), Q = hex('#6e6a69');
    s.each((p) => { s.mix(A, B, n[p] * 0.5 + f[p] * 0.5); const k = flakes[p] * step(0.18, 0.5, f[p]); s.over(n[p] > 0.55 ? P : Q, k * 0.85); if (f[p] > 0.93) s.over(P, 0.5); s.put(p, s.c); s.h[p] = f[p] * 0.2 + n[p] * 0.25 + k * 0.05; s.ro[p] = 0.2 + f[p] * 0.18 - k * 0.05; });
  },
  wetFloor(s) {                                                    // outside (8): dark cement, still damp in patches
    const n = s.noise(4, 4, 5), f = s.noise(80, 80, 2), A = hex('#241d1a'), B = hex('#4b3f39');
    s.each((p) => { s.mix(A, B, n[p]); s.put(p, s.c, 0.88 + f[p] * 0.24); s.h[p] = f[p] * 0.4 + n[p] * 0.2; s.ro[p] = 0.35 + step(0.35, 0.65, n[p]) * 0.5; });
  },
  cladding(s) {                                                    // Entrance.jpg: long travertine planks with black joints
    const { W, H } = s, w = s.noise(4, 10, 4), n = s.noise(5, 6, 4), f = s.noise(60, 50, 3), A = hex('#6f6d69'), B = hex('#9c9994'), L = hex('#bab7b1'), J = hex('#1f1e1d'), cut = [0.3, 0.72], j = 3 / 256;
    s.each((p, u, v) => {
      const row = v < 0.5 ? 0 : 1, vv = (v * 2) % 1, line = step(0.55, 1, ridge(v * 16 + w[p] * 4.5)), seam = Math.abs(u - cut[row]) < 1.1 / W, joint = vv < j * 2 || vv > 1 - j;
      s.mix(A, B, n[p]); s.over(L, line * step(0.35, 0.9, f[p]) * 0.38); s.put(p, joint ? J : s.c, joint ? 1 : (seam ? 0.6 : 1) * (0.94 + f[p] * 0.12) * (row ? 0.97 : 1.03));
      s.h[p] = joint ? -1.6 : line * 0.35 + f[p] * 0.35 - (seam ? 0.5 : 0); s.ro[p] = joint ? 1 : 0.72 + f[p] * 0.2;
    });
  },
  paving(s) {                                                      // outside (8): slate blocks, rust stains, pale mortar
    const { W, H, r } = s, N = 10, id = new Int16Array(N * N).fill(-1), blocks = [], sizes = [[2, 2], [2, 2], [2, 1], [1, 2], [2, 1], [1, 1]];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (id[j * N + i] >= 0) continue; let [a, b] = sizes[(r() * sizes.length) | 0];
      while ((a > 1 || b > 1) && ![...Array(a * b)].every((_, k) => { const x = i + (k % a), y = j + ((k / a) | 0); return x < N && y < N && id[y * N + x] < 0; })) { if (a > 1) a--; else b--; }
      for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) id[(j + y) * N + i + x] = blocks.length;
      blocks.push({ x: i / N, y: j / N, X: (i + a) / N, Y: (j + b) / N, c: hex(['#3a5164', '#5a6c77', '#66757c', '#475d6c', '#71797a', '#556570'][(r() * 6) | 0]), k: 0.9 + r() * 0.2, tilt: r() * 0.3 });
    }
    const n = s.noise(12, 12, 4), f = s.noise(70, 70, 3), rust = s.noise(7, 7, 4), R = hex('#7b553f'), M = hex('#8b9091'), m = 0.006;
    s.each((p, u, v) => {
      const b = blocks[id[Math.min(N - 1, (v * N) | 0) * N + Math.min(N - 1, (u * N) | 0)]], e = Math.min(u - b.x, b.X - u, v - b.y, b.Y - v) + (f[p] - 0.5) * 0.003;
      if (e < m) { s.put(p, M, 0.85 + f[p] * 0.2); s.h[p] = -0.5 + f[p] * 0.2; s.ro[p] = 0.95; return; }
      s.mix(b.c, b.c, 0); s.over(R, step(0.63, 0.8, rust[p]) * 0.7); s.put(p, s.c, b.k * (0.78 + n[p] * 0.3 + f[p] * 0.16)); s.h[p] = b.tilt + n[p] * 0.9 + f[p] * 0.45 + step(m, m * 3, e) * 0.5; s.ro[p] = 0.62 + f[p] * 0.25;
    });
  },
  grass(s) { const n = s.noise(6, 6, 4), f = s.noise(90, 90, 2), A = hex('#456331'), B = hex('#7f9a56'); s.each((p) => { s.mix(A, B, n[p] * 0.45 + f[p] * 0.55); s.put(p, s.c); s.h[p] = f[p]; s.ro[p] = 1; }); },

  // ---------- timber ----------
  plankTile(s) {                                                   // work area (2): wood-look tile with raised pale grain
    const w = s.noise(8, 4, 4), n = s.noise(6, 2, 4), f = s.noise(120, 14, 2), A = hex('#5b493c'), B = hex('#7d6858'), L = hex('#a48e78'), J = hex('#221b17');
    s.each((p, u, v, x) => {
      const i = (u * 4) | 0, lu = u * 4 - i - 0.5, g = step(0.45, 1, cathedral(lu, v + i * 0.37, w[p] * 1.5, 7, 9 + i * 2)), j = Math.abs(lu) > 0.488 || v < 0.004;
      s.mix(A, B, n[p]); s.over(L, g * (0.3 + f[p] * 0.4)); s.put(p, j ? J : s.c, 0.92 + ((i * 7) % 4) * 0.05); s.h[p] = j ? -0.8 : g * 0.5 + f[p] * 0.25; s.ro[p] = j ? 0.9 : 0.5 + g * 0.15 + f[p] * 0.1;
    });
  },
  workPlank(s) {                                                   // work area (1), (2), (5): grey-brown wood-look tiles of 0.6 x 1.2 m, each printed as three planks. Twelve planks, 1.2 x 2.4 m
    const w = s.noise(12, 6, 3, 0.35), n = s.noise(14, 7, 4), d = s.noise(18, 5, 4), f = s.noise(190, 26, 2), A = hex('#574b40'), B = hex('#7c6d5e'), L = hex('#a59583'), D = hex('#453b32'), J = hex('#241e1a');
    const planks = Array.from({ length: 12 }, (_, i) => { const c = (s.r() - 0.5) * (i % 3 === 1 ? 1.3 : 0.5); return { c, a: 21 / (0.5 + Math.abs(c)), r: (16 + s.r() * 12) * (s.r() < 0.5 ? -1 : 1), k: 0.92 + s.r() * 0.16, g: 0.75 + s.r() * 0.5 }; });
    s.each((p, u, v) => {
      // The joints fall on the right wall and just in front of the low wall at the counter
      const U = ((u + 0.05 / 1.2) % 1) * 6, V = ((v + 0.7 / 2.4) % 1) * 2, i = U | 0, j = V | 0, lu = U - i - 0.5, lv = V - j, q = planks[j * 6 + i], c = lu - q.c;
      const g = step(0.4, 0.95, ridge(q.a * c * c + q.r * lv + w[p] * 2.6)) * q.g, side = (0.5 - Math.abs(lu)) * 0.2, edge = i % 3 === (lu < 0 ? 0 : 2), end = Math.min(lv, 1 - lv) * 1.2 < 0.0018;
      s.mix(A, B, n[p] * 0.6 + f[p] * 0.4); s.over(D, step(0.6, 0.95, d[p]) * 0.5); s.over(L, g * (0.08 + n[p] * 0.18 + f[p] * 0.14)); s.c[0] *= q.k; s.c[1] *= q.k; s.c[2] *= q.k;
      const J0 = end || (edge && side < 0.0022) ? 1 : side < 0.0012 ? 0.62 : 0; if (J0) s.over(J, J0);
      s.put(p, s.c); s.h[p] = J0 ? -0.9 * J0 : g * 0.3 + f[p] * 0.2; s.ro[p] = J0 ? 0.85 : 0.5 + f[p] * 0.12 + g * 0.06;
    });
  },
  cabinet(s) {                                                     // Kichen cabinet (1): walnut veneer, straight fine grain
    const band = s.noise(6, 1, 3), fib = s.noise(110, 3, 3), w = s.noise(3, 3, 3), rip = s.noise(5, 34, 2), A = hex('#7d6652'), B = hex('#b39b80'), D = hex('#4b3a2e');
    s.each((p, u, v) => { const dark = step(0.9, 1, ridge(u * 5 + w[p] * 0.3)) * step(0.4, 0.8, band[p]); s.mix(A, B, band[p] * 0.55 + fib[p] * 0.45); s.over(D, dark * 0.45); s.put(p, s.c, 0.96 + rip[p] * 0.08); s.h[p] = fib[p] * 0.22 - dark * 0.1; s.ro[p] = 0.36 + fib[p] * 0.14 + dark * 0.1; });
  },
  walnut(s) {                                                      // hall1 (2) TV unit, room1 (7) cupboard: walnut with broad soft bands and a few faint dark streaks
    const band = s.noise(4, 1, 3), wide = s.noise(9, 1, 3), fib = s.noise(100, 4, 3), curl = s.noise(4, 20, 3), k = s.noise(14, 1, 3), w = s.noise(3, 3, 3), A = hex('#48301f'), B = hex('#7a583c'), D = hex('#2b1c12');
    s.each((p, u, v) => { const g = step(0.72, 1, cathedral(u - 0.4, v, w[p] * 1.5, 2, 12)), dark = step(0.62, 0.95, k[p]); s.mix(A, B, band[p] * 0.4 + wide[p] * 0.35 + fib[p] * 0.25); s.over(D, dark * 0.4 + g * 0.16); s.put(p, s.c, 0.95 + curl[p] * 0.1); s.h[p] = fib[p] * 0.12 - dark * 0.05; s.ro[p] = 0.44 + fib[p] * 0.14; });
  },
  honey(s) {                                                       // hall1 (10) doors under the stairs: plain honey teak, quiet grain
    const w = s.noise(3, 3, 3), band = s.noise(5, 1, 3), fib = s.noise(80, 4, 3), A = hex('#7d5231'), B = hex('#a87a4d'), D = hex('#5f3b20');
    s.each((p, u, v) => { const g = step(0.66, 1, cathedral(u - 0.5, v, w[p] * 1.4, 2.4, 12)); s.mix(A, B, band[p] * 0.55 + fib[p] * 0.45); s.over(D, g * 0.22); s.put(p, s.c); s.h[p] = fib[p] * 0.14; s.ro[p] = 0.42 + fib[p] * 0.14; });
  },
  slatWood(s) {                                                    // room1 (7) bathroom door: smooth red-brown boards, very fine straight grain
    const band = s.noise(12, 1, 3), fib = s.noise(120, 3, 3), A = hex('#6c452f'), B = hex('#8e6243');
    s.each((p) => { s.mix(A, B, band[p] * 0.4 + fib[p] * 0.6); s.put(p, s.c); s.h[p] = fib[p] * 0.1; s.ro[p] = 0.44 + fib[p] * 0.12; });
  },
  goldTeak(s) {                                                    // hall1 (4) main door: golden teak with dark growth lines and a few knots
    const w = s.noise(4, 3, 4), band = s.noise(5, 1, 3), fib = s.noise(90, 4, 3), k = s.noise(9, 1, 3), A = hex('#7e5023'), B = hex('#a87237'), D = hex('#53300f'), knots = Array.from({ length: 3 }, () => [s.r(), s.r(), 0.006 + s.r() * 0.007]);
    s.each((p, u, v) => {
      let near = 0, core = 0; for (const [a, b, r] of knots) { const du = Math.abs(u - a), dv = Math.abs(v - b), d = Math.hypot(Math.min(du, 1 - du) * 0.6, Math.min(dv, 1 - dv) * 0.8); near += Math.exp(-d / 0.03); core = Math.max(core, Math.exp(-((d / r) ** 2))); }
      const g = step(0.45, 1, cathedral(u - 0.5, v, w[p] * 0.75 + near * 1.3, 1, 26)), streak = step(0.72, 0.98, k[p]);
      s.mix(A, B, band[p] * 0.55 + fib[p] * 0.45); s.over(D, clamp(g * 0.17 + streak * 0.2 + core * 0.6)); s.put(p, s.c); s.h[p] = fib[p] * 0.12 - g * 0.06 - core * 0.2; s.ro[p] = 0.3 + fib[p] * 0.12 + g * 0.06;
    });
  },
  slats(s) {                                                       // hall1 (10) TV wall: weathered grey-brown boards, dark gaps, five to a repeat
    const n = s.noise(10, 2, 4), f = s.noise(150, 10, 3), w = s.noise(10, 4, 3), A = hex('#5d4f44'), B = hex('#8d7b6b'), L = hex('#a59483'), J = hex('#1f1814');
    s.each((p, u, v) => {
      const i = (u * 5) | 0, lu = u * 5 - i - 0.5, e = Math.abs(lu), j = e > 0.47, g = step(0.6, 1, cathedral(lu * 0.7, v + i * 0.31, w[p] * 1.3, 4, 8));
      s.mix(A, B, n[p] * 0.45 + f[p] * 0.55); s.over(L, g * 0.18); s.put(p, j ? J : s.c, j ? 1 : 0.9 + ((i * 3) % 5) * 0.045); s.h[p] = j ? -1.6 : f[p] * 0.45 - step(0.44, 0.47, e) * 0.5; s.ro[p] = j ? 0.95 : 0.7 + f[p] * 0.15;
    });
  },
  teak(s) {                                                        // hall1 (12) main door: golden teak, dark arches, varnish
    const w = s.noise(4, 3, 4), band = s.noise(5, 1, 3), fib = s.noise(80, 4, 3), A = hex('#74481f'), B = hex('#a6733a'), D = hex('#3d2510');
    s.each((p, u, v) => { const lu = u - 0.45, g = step(0.6, 1, cathedral(lu, v, w[p] * 1.7, 3.2, 20)); s.mix(A, B, band[p] * 0.5 + fib[p] * 0.5); s.over(D, g * (0.22 + band[p] * 0.4)); s.put(p, s.c); s.h[p] = fib[p] * 0.16 - g * 0.12; s.ro[p] = 0.26 + fib[p] * 0.12 + g * 0.08; });
  },
  woodCeiling(s) {                                                 // top floor (15): red-brown boards with bold grain
    const w = s.noise(8, 3, 4), band = s.noise(8, 1, 3), fib = s.noise(120, 5, 2), A = hex('#4d2b17'), B = hex('#7f5030'), D = hex('#28150b');
    s.each((p, u, v) => { const i = (u * 4) | 0, lu = u * 4 - i - 0.5, g = step(0.5, 1, cathedral(lu + 0.1 * (i % 2), v + i * 0.29, w[p] * 1.6, 4, 12)), j = Math.abs(lu) > 0.485; s.mix(A, B, band[p] * 0.55 + fib[p] * 0.45); s.over(D, j ? 0.9 : g * 0.55); s.put(p, s.c); s.h[p] = j ? -1 : fib[p] * 0.15 - g * 0.1; s.ro[p] = j ? 0.8 : 0.3 + fib[p] * 0.12; });
  },

  // ---------- paint, metal and fittings: near-white maps, tinted by the material colour ----------
  plaster(s) { const n = s.noise(5, 5, 3), f = s.noise(64, 64, 3), W = [255, 255, 255]; s.each((p) => { s.put(p, W, 0.955 + n[p] * 0.025 + f[p] * 0.02); s.h[p] = f[p] * 0.55 + n[p] * 0.2; s.ro[p] = 0.8 + f[p] * 0.14; }); },
  paint(s) { const n = s.noise(3, 60, 3), f = s.noise(50, 50, 2), W = [255, 255, 255]; s.each((p) => { s.put(p, W, 0.985 + n[p] * 0.015); s.h[p] = n[p] * 0.14 + f[p] * 0.08; s.ro[p] = 0.34 + n[p] * 0.14; }); },
  powder(s) { const f = s.noise(100, 100, 2), n = s.noise(4, 4, 3), W = [255, 255, 255]; s.each((p) => { s.put(p, W, 0.9 + f[p] * 0.1); s.h[p] = f[p] * 0.4; s.ro[p] = 0.42 + f[p] * 0.16 + n[p] * 0.08; }); },
  brushed(s) { const n = s.noise(2, 120, 2), W = [255, 255, 255]; s.each((p) => { s.put(p, W, 0.9 + n[p] * 0.1); s.h[p] = n[p] * 0.1; s.ro[p] = 0.2 + n[p] * 0.18; }); },
  laminate(s) { const n = s.noise(3, 6, 4), f = s.noise(90, 12, 2), W = [255, 255, 255]; s.each((p) => { s.put(p, W, 0.86 + n[p] * 0.1 + f[p] * 0.04); s.h[p] = f[p] * 0.1; s.ro[p] = 0.28 + n[p] * 0.14; }); },
  frosted(s) { const f = s.noise(60, 60, 2), n = s.noise(3, 3, 3), W = [255, 255, 255]; s.each((p) => { s.put(p, W, 0.93 + n[p] * 0.04 + f[p] * 0.03); s.h[p] = f[p] * 0.5; s.ro[p] = 0.6; }); },
};

function texture(data, W, H, srgb) {
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}

export function normalFrom(h, W, H, strength) {
  const out = new Uint8Array(W * H * 4), k = strength * (W / 512);
  for (let y = 0, p = 0; y < H; y++) {
    const up = ((y + 1) % H) * W, dn = ((y + H - 1) % H) * W, row = y * W;
    for (let x = 0; x < W; x++, p++) {
      const nx = (h[row + ((x + W - 1) % W)] - h[row + ((x + 1) % W)]) * k, ny = (h[dn + x] - h[up + x]) * k, l = 1 / Math.sqrt(nx * nx + ny * ny + 1), i = p * 4;
      out[i] = (nx * l * 0.5 + 0.5) * 255; out[i + 1] = (ny * l * 0.5 + 0.5) * 255; out[i + 2] = (l * 0.5 + 0.5) * 255; out[i + 3] = 255;
    }
  }
  return out;
}

const made = new Map();
// Returns { map, normalMap, roughnessMap } for a recipe. Results are shared between materials.
export function surface(name, W, H, { relief = 1, scale = 1 } = {}) {
  if (made.has(name)) return made.get(name);
  W = Math.max(64, Math.round(W * scale)); H = Math.max(64, Math.round(H * scale));
  let seed = 7; for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const t0 = performance.now(), s = new Surface(W, H, seed); recipes[name](s); (surface.times ??= {})[name] = Math.round(performance.now() - t0);
  const rough = new Uint8Array(W * H * 4); for (let p = 0; p < W * H; p++) { const i = p * 4; rough[i] = 255; rough[i + 1] = clamp(s.ro[p], 0.03, 1) * 255; rough[i + 2] = 255; rough[i + 3] = 255; }
  const out = { map: texture(new Uint8Array(s.rgb.buffer), W, H, true), normalMap: texture(normalFrom(s.h, W, H, relief * 2.2), W, H), roughnessMap: texture(rough, W, H) };
  made.set(name, out); return out;
}
export const recipeNames = Object.keys(recipes).filter((k) => k !== 'cloudTile');
export { texture as dataTexture };
