// The second staircase, from the first floor up to the terrace. It is one folded plate: treads and risers of the same thickness, so the
// underside repeats the steps. After stairs2 (1) to (9), hall2 (1), (2), (11), (12), (13) and hall2 ceiling (4).
// Sizes in metres from the page origin and the first floor. The walking surfaces stay in the `stairs` list, marked `own`.
import { rgb } from './geometry.js';
import { face, carved } from './railing.js';

const R = 3.3 / 19, G = 0.24;              // riser, tread depth of the two long flights
const T = 0.13, K = 0.1;                   // thickness of the plate: under a tread, behind a riser
const TILE = 0.012, NOSE = 0.008, LIP = 0.003;
const W = 0.87, X5 = 0.87, X13 = X5 + 8 * G, XP = 3.25, X19 = XP - 3 * G, END = 4.25, Y15 = 1.1, YW = 1.98, YO = 2.0, BEAM = 2.9;
const PLASTER = '#f4f1eb', EDGE = '#bdb6ad', LEAD = 0.05, BORDER = 0.1;

export function stairs2(B, Z, wallColor, colliders) {
  const lift = (q) => q.map(([x, y, z]) => [x, y, Z + z]);
  const put = (mat, q, out, uv, color) => face(B, mat, lift(q), out, uv || q.map(([x, y, z]) => (Math.abs(out[2]) > 0.7 ? [x / 0.9, -y / 0.9] : [(Math.abs(out[0]) > Math.abs(out[1]) ? y : x) / 0.9, (Z + z) / 0.9])), color);
  // Upright face over the page line a to b
  const up = (mat, a, b, z0, z1, out, uv, color) => put(mat, [[...a, z0], [...b, z0], [...b, z1], [...a, z1]], out, uv, color);
  const painted = (q, out, c = PLASTER) => { const k = rgb(c); B.quad('wall', ...turn(lift(q), out), { colors: Array(4).fill(k) }); };
  // Points in the order that shows from `out`
  const turn = (q, out) => { const e = (i) => [q[i][0] - q[0][0], q[i][2] - q[0][2], q[i][1] - q[0][1]], a = e(1), b = e(2), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return n[0] * out[0] + n[1] * out[2] + n[2] * out[1] >= 0 ? q : [q[0], q[3], q[2], q[1]]; };
  const wall = (a, b, z0, z1, out, c) => painted([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], out, c);
  const black = (a, b, z0, z1, out) => up('stairBlack', a, b, z0, z1, out);

  // ---------- tiles ----------
  // Every tread and riser is cut from one tile, so no joint falls on it. `long` is the page axis the tile lies along.
  let piece = 0;
  const single = (q, long, other) => { piece++; const m = (k) => { const v = q.map((p) => p[k]); return [Math.min(...v), Math.max(...v)]; }, [a, b] = m(long), [c, d] = m(other), su = Math.max(1.2, (b - a) / 0.96), sv = Math.max(0.6, (d - c) / 0.94), free = (l, s) => Math.max(0, 0.47 - l / s / 2), f = (n) => ((piece * n) % 1) * 2 - 1; return q.map((p) => [0.5 + free(b - a, su) * f(0.618) + (p[long] - (a + b) / 2) / su, 0.5 + free(d - c, sv) * f(0.382) + (p[other] - (c + d) / 2) / sv]); };
  // Only the top landing is laid with whole tiles, from its edge inwards: stairs2 (1) and (9)
  const tread = (poly, z, long, edges, laid) => {
    const top = poly.map((p) => [...p, z]), uv = laid ? top.map(([x, y]) => [(x - 1.33) / 1.2, (1.7 - y) / 0.6]) : single(top, long, 1 - long);
    for (let i = 1; i < poly.length - 1; i += 2) { const j = [0, i, i + 1, Math.min(i + 2, poly.length - 1)]; put('greyTile', j.map((k) => top[k]), [0, 0, 1], j.map((k) => uv[k])); }
    for (const [i, out] of edges) { const a = poly[i], b = poly[(i + 1) % poly.length]; wall(a, b, z - TILE, z, out, EDGE); }
  };
  const lipUnder = (x0, y0, x1, y1, z) => painted([[x0, y0, z - TILE], [x1, y0, z - TILE], [x1, y1, z - TILE], [x0, y1, z - TILE]], [0, 0, -1], EDGE);
  const riser = (a, b, i, out) => { const z0 = (i - 1) * R, z1 = i * R - TILE, q = [[...a, z0], [...b, z0], [...b, z1], [...a, z1]], long = Math.abs(a[0] - b[0]) > 0.3 ? 0 : 1; up('greyTile', a, b, z0, z1, out, single(q, long, 2)); };

  // First flight: two straight steps and two triangular ones
  const F = 1.3, S = 0.215;
  for (const i of [1, 2]) {
    const y1 = F - (i - 1) * S, y0 = y1 - S;
    tread([[0, y0], [W + LIP, y0], [W + LIP, y1 + NOSE], [0, y1 + NOSE]], i * R, 0, [[1, [1, 0, 0]], [2, [0, 1, 0]]]);
    riser([0, y1], [W, y1], i, [0, 1, 0]); lipUnder(0, y1, W + LIP, y1 + NOSE, i * R);
  }
  tread([[0, 0], [W, W], [W, W + NOSE], [0, W + NOSE]], 3 * R, 0, [[1, [1, 0, 0]], [2, [0, 1, 0]]]); riser([0, W], [W, W], 3, [0, 1, 0]); lipUnder(0, W, W, W + NOSE, 3 * R);
  const d = NOSE * Math.SQRT2;
  tread([[0, 0], [W, 0], [W, W], [W - d, W], [0, d]], 4 * R, 1, [[3, [-1, 1, 0]]]); riser([0, 0], [W, W], 4, [-1, 1, 0]);
  // Along the wall, then the corner landing
  for (let i = 5; i <= 13; i++) {
    const x0 = X5 + (i - 5) * G, x1 = i === 13 ? END : x0 + G;
    tread([[x0 - NOSE, 0], [x1, 0], [x1, W + LIP], [x0 - NOSE, W + LIP]], i * R, i === 13 ? 0 : 1, [[2, [0, 1, 0]], [3, [-1, 0, 0]]]);
    riser([x0, 0], [x0, W], i, [-1, 0, 0]); lipUnder(x0 - NOSE, 0, x0, W + LIP, i * R);
  }
  // One step and the second platform
  for (const [i, y0, y1] of [[14, W, Y15], [15, Y15, YW]]) { tread([[XP - (i === 14 ? LIP : 0), y0 - NOSE], [END, y0 - NOSE], [END, y1], [XP - (i === 14 ? LIP : 0), y1]], i * R, 0, [[0, [0, -1, 0]], [3, [-1, 0, 0]]]); riser([XP, y0], [END, y0], i, [0, -1, 0]); lipUnder(XP - LIP, y0 - NOSE, END, y0, i * R); }
  // Back to the left and onto the top landing
  for (let i = 16; i <= 19; i++) {
    const x1 = XP - (i - 16) * G, x0 = i === 19 ? 0 : x1 - G;
    tread([[x0, Y15 - LIP], [x1 + NOSE, Y15 - LIP], [x1 + NOSE, YW], [x0, YW]], i * R, 1, [[0, [0, -1, 0]], [1, [1, 0, 0]]], i === 19);
    riser([x1, Y15], [x1, YW], i, [1, 0, 0]); lipUnder(x1, Y15 - LIP, x1 + NOSE, YW, i * R);
  }

  // ---------- plaster underneath ----------
  const soffit = (poly, z) => { const k = rgb(PLASTER); B.flat('wall', poly, Z + z, false, k); }, back = (a, b, i, out) => wall(a, b, (i - 1) * R - T, i * R - T, out);
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], C = W - K, XB = X5 + K;
  wall([0, F - S - K], [W, F - S - K], 0, 2 * R - T, [0, -1, 0]);
  soffit(rect(0, C, W, F - S - K), 2 * R - T); back([0, C], [W, C], 3, [0, -1, 0]);
  soffit([[0, 0], [K, 0], [W, C], [0, C]], 3 * R - T); back([K, 0], [W, C], 4, [1, -1, 0]);
  soffit([[K, 0], [XB, 0], [XB, W], [W, W], [W, C]], 4 * R - T);
  for (let i = 5; i <= 13; i++) { const x = XB + (i - 5) * G; back([x, 0], [x, W], i, [1, 0, 0]); if (i < 13) soffit(rect(x, 0, x + G, W), i * R - T); }
  soffit([[X13 + K, 0], [END, 0], [END, W + K], [XP, W + K], [XP, W], [X13 + K, W]], 13 * R - T); back([XP, W + K], [END, W + K], 14, [0, 1, 0]);
  soffit(rect(XP, W + K, END, Y15 + K), 14 * R - T); back([XP, Y15 + K], [END, Y15 + K], 15, [0, 1, 0]);
  soffit([[XP, Y15 + K], [END, Y15 + K], [END, YO], [XP - K, YO], [XP - K, Y15], [XP, Y15]], 15 * R - T);
  for (let i = 16; i <= 18; i++) { const x = XP - K - (i - 16) * G; back([x, Y15], [x, YO], i, [-1, 0, 0]); soffit(rect(x - G, Y15, x, YO), i * R - T); }
  wall([X19 - K, Y15], [X19 - K, YO], 18 * R - T, 18 * R, [-1, 0, 0]); soffit(rect(0, Y15, X19 - K, YO), 18 * R);
  // Wall beside the upper flight: painted like the hall above the steps, white on the outside, where it follows the underside up to the beam
  for (const [x0, x1, i] of [[XP - K, END, 15], [XP - K - G, XP - K, 16], [XP - K - 2 * G, XP - K - G, 17]]) { wall([x0, YO], [x1, YO], i * R - T, BEAM, [0, 1, 0]); wall([x0, YW], [x1, YW], i * R - T, BEAM, [0, -1, 0], wallColor); }

  // ---------- black side faces ----------
  const RT = [1, 0, 0], DN = [0, 1, 0], LF = [-1, 0, 0], UP = [0, -1, 0], top = (i) => i * R - TILE, low = (i) => i * R - T;
  black([W, F], [W, F - S], BORDER, top(1), RT); black([W, F - S], [W, F - S - K], BORDER, top(2), RT); black([W, F - S - K], [W, W], low(2), top(2), RT); black([W, W], [W, C], low(2), low(4), RT);
  for (let i = 5; i <= 13; i++) { const x = X5 + (i - 5) * G; black([x, W], [x + K, W], low(i - 1), top(i), DN); black([x + K, W], [i === 13 ? XP : x + G, W], low(i), top(i), DN); }
  black([XP, W], [XP, W + K], low(13), top(14), LF); black([XP, W + K], [XP, Y15], low(14), top(14), LF); black([XP, Y15], [XP, Y15 + K], low(14), low(15), LF);
  for (let i = 16; i <= 19; i++) { const x = XP - (i - 16) * G; black([x, Y15], [x - K, Y15], low(i - 1), top(i), UP); black([x - K, Y15], [i === 19 ? 0 : x - G, Y15], i === 19 ? 18 * R : low(i), top(i), UP); }
  // Floor skirting carried along the side of the first step
  B.box('marble', W, F - S - K - 0.02, Z, 0.012, S + K + 0.02, BORDER, { skip: 'lb' });

  // ---------- tile border on the walls. Each piece starts a little before its riser: stairs2 (6) ----------
  // from a to b along a wall whose room side is n. Only the part ahead of the riser reaches down to the step below.
  const strip = (a, b, n, i, lead = LEAD) => {
    const z0 = (i - 1) * R, zm = i * R - 0.03, z1 = i * R + BORDER, h = 0.012, o = (p) => [p[0] + n[0] * h, p[1] + n[1] * h], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], c = [a[0] + u[0] * Math.min(lead, L), a[1] + u[1] * Math.min(lead, L)], long = Math.abs(u[0]) > 0.5 ? 0 : 1;
    const uv = single([[...o(a), z0], [...o(b), z0], [...o(b), z1], [...o(a), z1]], long, 2), at = (p, z) => { const t = L ? Math.hypot(p[0] - a[0], p[1] - a[1]) / L : 0, k = (z - z0) / (z1 - z0); return [uv[0][0] + (uv[1][0] - uv[0][0]) * t, uv[0][1] + (uv[3][1] - uv[0][1]) * k]; };
    const front = (p, q, l) => put('greyTile', [[...o(p), l], [...o(q), l], [...o(q), z1], [...o(p), z1]], [...n, 0], [at(p, l), at(q, l), at(q, z1), at(p, z1)]);
    if (lead > 0) front(a, c, z0); if (L - lead > 0.001) front(c, b, zm);
    put('greyTile', [[...a, z1], [...b, z1], [...o(b), z1], [...o(a), z1]], [0, 0, 1], [at(a, z1), at(b, z1), at(b, z1), at(a, z1)]);
    put('greyTile', [[...a, z0], [...o(a), z0], [...o(a), z1], [...a, z1]], [-u[0], -u[1], 0], [at(a, z0), at(a, z0), at(a, z1), at(a, z1)]); put('greyTile', [[...b, zm], [...o(b), zm], [...o(b), z1], [...b, z1]], [...u, 0], [at(b, zm), at(b, zm), at(b, z1), at(b, z1)]);
  };
  strip([0, F], [0, F - S + LEAD], RT, 1, 0.3); strip([0, F - S + LEAD], [0, W + LEAD], RT, 2); strip([0, W + LEAD], [0, LEAD], RT, 3); strip([0, LEAD], [0, 0], RT, 4);
  strip([0, 0], [X5 - LEAD, 0], DN, 4, 0); for (let i = 5; i <= 13; i++) { const x = X5 + (i - 5) * G - LEAD; strip([x, 0], [i === 13 ? END : x + G, 0], DN, i); }
  strip([END, 0], [END, W - LEAD], LF, 13, 0); strip([END, W - LEAD], [END, Y15 - LEAD], LF, 14); strip([END, Y15 - LEAD], [END, YW], LF, 15);
  strip([END, YW], [XP + LEAD, YW], UP, 15, 0); for (let i = 16; i <= 19; i++) { const x = XP - (i - 16) * G + LEAD; strip([x, YW], [i === 19 ? 0.99 : x - G, YW], UP, i); }
  strip([0, Y15], [0, YW], RT, 19, 0);

  // ---------- railing ----------
  // Black bars between two black rails; the teak handrail rests a finger above them on small blocks. Heights are above the line of the step edges.
  const TOP = 0.94, HAND = 0.076, HIGH = 0.82, LOW = 0.045, BAR = 0.025, MAT = 'blackMetal';
  const HALF = [[0.026, 0], [0.033, 0.006], [0.033, 0.024], [0.027, 0.03], [0.031, 0.04], [0.03, 0.054], [0.02, 0.07], [0, 0.076]], full = [...HALF, ...HALF.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  // pts: [x, y, height of the step line]. All points of one railing lie on one straight line of the plan.
  const railing = (pts, { bars = [], panels = [], legs = [], pads = [] }) => {
    const a = pts[0], z = pts[pts.length - 1], L = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (z[0] - a[0]) / L, uy = (z[1] - a[1]) / L, D = [-uy, ux, 0], us = pts.map((p) => Math.hypot(p[0] - a[0], p[1] - a[1]));
    const line = (u, h = 0) => { let i = 0; while (i < us.length - 2 && u > us[i + 1]) i++; return Z + pts[i][2] + ((u - us[i]) / (us[i + 1] - us[i])) * (pts[i + 1][2] - pts[i][2]) + h; }, at = (u, v, s = 0) => [a[0] + ux * u - uy * s, a[1] + uy * u + ux * s, v];
    for (let i = 0; i < us.length - 1; i++) {
      const [p, q] = [us[i], us[i + 1]], len = Math.hypot(q - p, pts[i + 1][2] - pts[i][2]); let run = 0;
      for (let j = 0; j < full.length; j++) { const e = full[j], f = full[(j + 1) % full.length], w = Math.hypot(f[0] - e[0], f[1] - e[1]), n = f[1] - e[1], m = e[0] - f[0], b = TOP - HAND; face(B, 'goldTeak', [at(p, line(p, b + e[1]), e[0]), at(q, line(q, b + e[1]), e[0]), at(q, line(q, b + f[1]), f[0]), at(p, line(p, b + f[1]), f[0])], [D[0] * n, D[1] * n, m], [[run / 0.6, p / 1.2], [run / 0.6, (p + len) / 1.2], [(run + w) / 0.6, (p + len) / 1.2], [(run + w) / 0.6, p / 1.2]], 1.06); run += w; }
      for (const h of [HIGH, LOW]) B.bar(MAT, at(p, line(p, h)), at(q, line(q, h)), 0.028, 0.03);
      colliders.push({ a: pts[i].slice(0, 2), b: pts[i + 1].slice(0, 2), t: 0.05, z0: Z + Math.min(pts[i][2], pts[i + 1][2]), z1: Z + Math.max(pts[i][2], pts[i + 1][2]) + 0.975 });
    }
    const post = (u, h0, h1, w = BAR) => { const [x, y] = at(u, 0); B.box(MAT, x - w / 2, y - w / 2, h0, w, w, h1 - h0, { skip: 't' }); };
    for (const u of [...bars, ...panels.flat()]) post(u, line(u, LOW), line(u, HIGH));
    panels.forEach(([p, q], i) => carved(B, at, [ux, uy], D, p + BAR / 2, q - BAR / 2, (u) => line(u, LOW + 0.012), (u) => line(u, HIGH - 0.012), a[0] * 0.31 + a[1] * 0.17 + i * 0.37));
    for (const u of pads) post(u, line(u, HIGH), line(u, TOP - HAND + 0.004), 0.024);
    for (const [u, h] of legs) post(u, Z + h, line(u, LOW));
  };
  // Railings end at the faces of the posts BX and CX. The black side is at W. The bars stand just outside it, and their legs run down over it.
  const yL = 0.862, yU = 1.1, first = (y) => R + ((F - y) * R) / S, PA = [0.805, 1.225], PB = [0.805, 0.83], PC = [3.3, 0.825], PD = [3.3, 1.063], BX = 0.845, CX = 3.252, xl = (...q) => q.map((x) => x - BX), xu = (...q) => q.map((x) => CX - x);
  railing([[0.815, PA[1], first(PA[1])], [0.815, PB[1], first(PB[1])]], { bars: [0.147, 0.242], pads: [0.195] });
  railing([[BX, yL, 5 * R + ((BX - X5) * R) / G], [X13, yL, 13 * R], [CX, yL, 13 * R]], { bars: xl(0.958, 1.073, 1.193, 1.662, 1.78, 2.267, 2.394, 2.916, 3.036, 3.156), panels: [xl(1.309, 1.542), xl(1.905, 2.145), xl(2.519, 2.79)], pads: xl(1.43, 2.03, 2.66), legs: [[1.459, 7], [2.045, 9], [2.676, 12]].map(([x, i]) => [x - BX, i * R - 0.085]) });
  railing([[PC[0], PC[1], 14 * R + ((PC[1] - W) * R) / (Y15 - W)], [PD[0], PD[1], 14 * R + ((PD[1] - W) * R) / (Y15 - W)]], { bars: [0.118], pads: [0.118] });
  const flat = [2.41, 2.29, 1.805, 1.685, 1.565, 1.08, 0.96, 0.84, 0.355, 0.235, 0.115, 0.02];
  railing([[CX, yU, 16 * R + ((XP - CX) * R) / G], [X19, yU, 19 * R], [0.002, yU, 19 * R]], { bars: xu(3.155, 3.035, 2.915, ...flat), panels: [xu(2.795, 2.53), xu(2.17, 1.925), xu(1.445, 1.2), xu(0.72, 0.475)], pads: xu(2.66, 2.05, 1.32, 0.6), legs: [[2.65, 18], [2.05, 19], [1.32, 19], [0.6, 19]].map(([x, i]) => [CX - x, i * R - 0.085]) });

  // Posts: black shaft with teak blocks. Two railings meet at the later ones, so they are taller: stairs2 (5), (8), (9)
  const post = ([x, y], z, foot, head, H, mid) => {
    const box = (m, w, z0, z1) => B.box(m, x - w / 2, y - w / 2, Z + z + z0, w, w, z1 - z0), t = 'goldTeak';
    box(MAT, 0.08, 0.1, H - 0.1);
    box(t, 0.124, 0, 0.018); box(t, 0.104, 0.018, foot - 0.014); box(t, 0.118, foot - 0.014, foot);
    if (mid) { box(t, 0.118, mid[0], mid[0] + 0.014); box(t, 0.104, mid[0] + 0.014, mid[1] - 0.014); box(t, 0.118, mid[1] - 0.014, mid[1]); }
    box(t, 0.12, head, head + 0.014); box(t, 0.104, head + 0.014, H - 0.026); box(t, 0.122, H - 0.044, H - 0.032); box(t, 0.12, H - 0.026, H - 0.006); box(t, 0.108, H - 0.006, H);
  };
  post(PA, R, 0.22, 0.82, 1.08); post(PB, 3 * R, 0.19, 1.112, 1.365, [0.8, 1.013]); post(PC, 13 * R, 0.36, 0.79, 1.17); post(PD, 14 * R, 0.41, 0.895, 1.325);

  // ---------- laptop cupboard hanging under the flight: hall2 (2) and hall laptop plus cupboard (1). Two doors over a drop-down desk ----------
  const x0 = X5 + K + 5 * G + 0.002, x1 = x0 + G - 0.022, zt = 10 * R - T, zb = zt - 0.79, y1 = W - 0.008, q = 0.003, split = zt - 0.437, half = y1 / 2;
  B.box('walnut', x0, 0, Z + zb, x1 - x0, y1, zt - zb - 0.001, { skip: 'tru' }); B.box('doorDark', x1 - 0.004, 0, Z + zb + 0.0015, 0.008, y1 - 0.0015, zt - zb - 0.004, { skip: 'l' });
  for (const [a, b, z0, z1] of [[0.004, half - q / 2, split + q, zt - 0.002], [half + q / 2, y1, split + q, zt - 0.002], [0.004, y1, zb, split]]) B.box('walnut', x1 + 0.002, a, Z + z0, 0.018, b - a, z1 - z0);
  B.box('doorDark', x1, 0.006, Z + split - 0.002, 0.0165, y1 - 0.012, q + 0.004, { skip: 'l' }); B.box('doorDark', x1, half - q, Z + split + 0.006, 0.0165, 2 * q, zt - split - 0.012, { skip: 'l' });
  const knob = (p, n) => { const s = (k) => [p[0] + n[0] * k, p[1] + n[1] * k, Z + p[2]]; B.rod('knob', s(0), s(0.02), 0.007, { n: 8 }); B.rod('knob', s(0.018), s(0.026), 0.016, { n: 14 }); };
  for (const [y, z] of [[half - 0.055, zt - 0.235], [half + 0.055, zt - 0.235], [half, split - 0.085]]) knob([x1 + 0.02, y, z], RT);
  colliders.push({ box: [x0, 0, x1 + 0.02, y1], z0: Z + zb, z1: Z + zt });
  // Knobs of the four-door cupboard above the stairs: stairs2 (6), hall2 (12)
  for (const x of [0.978, 1.125, 1.848, 1.995]) knob([x, 0.035, 2.645], DN);
}
