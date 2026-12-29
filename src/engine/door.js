// Panel doors: the white bedroom doors, after room1 (7), room2 (4) and room3 (4), and the teak doors, after hall1 (4).
// Every leaf is a 38 mm board with six panels that are truly set back on both faces. It sits in a stepped frame and
// turns on its hinge pins, so an open leaf hangs beside the frame. Drawn straight into the merged floor meshes.
// A door marked auto: true gets its leaf as a small group of its own instead, and main.js swings it like the main door.
import * as THREE from 'three';
import { Batch, rgb } from './geometry.js';
import { textureSize } from './materials.js';

const FW = 0.055, STEP = 0.013, OUT = 0.01, TH = 0.038, GAP = 0.003, PIN = 0.004;   // frame face, rebate, frame proud of the wall, leaf, gap around it, pin proud of the frame
// White paint with a little shade built in, so the steps still read on slow phones, which draw no soft shadows
const paint = (k) => rgb('#f3f1ec', k), SHADE = paint(0.5);
// Panel rows as parts of the leaf height, from the photos: two small pairs with a tall pair above
const ROWS = { white: [[0.055, 0.228], [0.274, 0.443], [0.489, 0.953]], teak: [[0.045, 0.35], [0.405, 0.655], [0.71, 0.95]] };

// Draws a face so that it shows towards `out`, whichever way round the corners are given. All in page axes.
function face(B, mat, q, out, uv, colors) {
  const e = (i) => [q[i][0] - q[0][0], q[i][2] - q[0][2], q[i][1] - q[0][1]], a = e(1), b = e(3);
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ok = n[0] * out[0] + n[1] * out[2] + n[2] * out[1] >= 0, o = ok ? [0, 1, 2, 3] : [0, 3, 2, 1];
  B.quad(mat, ...o.map((i) => q[i]), { ...(uv && { uv: o.map((i) => uv[i]) }), ...(colors && { colors: Array(4).fill(colors) }) });
}

// Lever handle on both faces: slim plate, round neck, rounded lever towards the hinge, keyhole below.
// P(r, off) gives the page point at r from the hinge edge and off from the middle of the leaf.
export function lever(B, P, hr, hz, th) {
  const Q = (r, off, z) => [...P(r, off), z];
  for (const s of [1, -1]) {
    const o = (k) => s * (th / 2 + k);
    B.beam('satin', P(hr - 0.023, o(0.0035)), P(hr + 0.023, o(0.0035)), 0.007, hz - 0.1, hz + 0.06); B.rod('satin', Q(hr, o(0.007), hz), Q(hr, o(0.05), hz), 0.01, { n: 8 });
    B.rod('satin', Q(hr + 0.01, o(0.048), hz), Q(hr - 0.115, o(0.048), hz), 0.0105, { n: 10, flat: 0.7 }); B.rod('doorDark', Q(hr, o(0.007), hz - 0.065), Q(hr, o(0.0085), hz - 0.065), 0.007, { n: 6 });
  }
}

// f, t: wall frame and thickness. s0, s1, z0, z1: the opening. o: door entry of the floor data.
// An automatic door returns the same kind of record as mainDoor. near: it opens within the first distance on the side it swings to, where
// the leaf must be out of the way in time, and within the second on the other side. into: the direction it swings.
export function panelDoor(B, f, t, o, s0, s1, z0, z1) {
  const teak = o.style === 'teak' || o.style === 'teakDouble', mat = teak ? 'teakDoor' : 'white', [su, sv] = textureSize(mat);
  const side = o.swing === 'left' ? 1 : -1, F = t / 2 + OUT, at = (s, v, z) => [...f.at(s, side * v), z];       // v runs through the wall, towards the room the door opens into
  const dirS = [f.dx, f.dy], dirV = [f.nx * side, f.ny * side], vec = (a, b, c) => [dirS[0] * a + dirV[0] * b, dirS[1] * a + dirV[1] * b, c];

  // ---------- frame ----------
  // Cross-section [u, v]: u from the edge of the opening inwards. A thin lip covers the joint to the wall on both sides.
  const sec = [[-0.012, t / 2 - 0.002], [-0.012, F - 0.004], [-0.008, F], [FW - STEP - 0.003, F], [FW - STEP, F - 0.003], [FW - STEP, F - TH - 0.004], [FW, F - TH - 0.004], [FW, 0.014 - F], [FW - 0.003, 0.011 - F], [FW - 0.012, 0.011 - F], [FW - 0.015, -F], [-0.008, -F], [-0.012, 0.004 - F], [-0.012, 0.002 - t / 2]];
  let run = 0;
  for (let i = 0; i < sec.length - 1; i++) {
    const [p, q] = [sec[i], sec[i + 1]], du = q[0] - p[0], dv = q[1] - p[1], w = Math.hypot(du, dv), nu = -dv / w, nv = du / w, a = run / su, b = (run + w) / su; run += w;   // out of the section, into the opening
    const dim = !teak && { 5: 0.72, 8: 0.7, 9: 0.72 }[i], M = dim ? 'wall' : mat, tone = dim ? paint(dim) : undefined;   // foot of the rebate and of the bead
    for (const [s, k] of [[s0, 1], [s1, -1]]) face(B, M, [at(s + k * p[0], p[1], z0), at(s + k * q[0], q[1], z0), at(s + k * q[0], q[1], z1 - q[0]), at(s + k * p[0], p[1], z1 - p[0])], vec(k * nu, nv, 0), [[a, z0 / sv], [b, z0 / sv], [b, (z1 - q[0]) / sv], [a, (z1 - p[0]) / sv]], tone);
    face(B, M, [at(s0 + p[0], p[1], z1 - p[0]), at(s0 + q[0], q[1], z1 - q[0]), at(s1 - q[0], q[1], z1 - q[0]), at(s1 - p[0], p[1], z1 - p[0])], vec(0, nv, -nu), [[a, (s0 + p[0]) / sv], [b, (s0 + q[0]) / sv], [b, (s1 - q[0]) / sv], [a, (s1 - p[0]) / sv]], tone);
  }

  // ---------- leaves ----------
  const lo = z0 + 0.008, hi = z1 - (FW - STEP) - GAP, inner = s1 - s0 - 2 * (FW - STEP), ang = o.open === false || o.auto ? 0 : ((o.angle ?? 86) * Math.PI) / 180, C = Math.cos(ang), S = Math.sin(ang), leaves = [];
  const leaf = (hinge, dir, W) => {
    // r: from the hinge edge. off: from the middle of the leaf, above 0 on the face towards the room it opens into
    const V = F + PIN, mid = -PIN - 0.001 - TH / 2, pin = f.at(hinge, side * V), D = o.auto ? new Batch() : B, [ox, oy] = o.auto ? pin : [0, 0];   // D takes everything that turns, seen from the pin when it moves
    const P = (r, off = 0) => { const a = r + GAP * 0.5, q = mid + off, [x, y] = f.at(hinge + dir * (a * C - q * S), side * (V + a * S + q * C)); return [x - ox, y - oy]; };
    const way = (r, off, z) => { const a = P(0, 0), b = P(r, off); return [b[0] - a[0], b[1] - a[1], z]; }, seed = s0 * 0.37 + z0 * 0.21 + (dir > 0 ? 0 : 0.6);
    const quad = (m, pts, out, turn, col) => face(D, m, pts.map(([r, k, z]) => [...P(r, k), z]), out, teak && m === mat ? pts.map(([r, , z]) => (turn ? [(z + seed) / su, r / sv] : [(r + seed) / su, z / sv])) : undefined, col);
    const H = hi - lo, st = Math.min(0.105, W * 0.13), bar = teak && W < 0.7 ? 0.07 : 0.095, pw = (W - 2 * st - bar) / 2, xs = [[st, st + pw], [W - st - pw, W - st]], zs = ROWS[teak ? 'teak' : 'white'].map(([a, b]) => [lo + H * a, lo + H * b]);
    const DEEP = 0.011, lip = 0.0015, cut = 0.0035, bev = 0.012;
    for (const s of [1, -1]) {
      const h = (s * TH) / 2, out = way(0, s, 0), R = (m, r0, r1, a, b, k, turn) => quad(m, [[r0, k, a], [r1, k, a], [r1, k, b], [r0, k, b]], out, turn);
      R(mat, 0, st, lo, hi, h); R(mat, xs[0][1], xs[1][0], lo, hi, h); R(mat, W - st, W, lo, hi, h);
      for (const [x0, x1] of xs) {
        [lo, ...zs.map((z) => z[1])].forEach((a, i) => R(mat, x0, x1, a, i < 3 ? zs[i][0] : hi, h, true));
        for (const [a, b] of zs) {
          // A small sharp drop that holds the shadow line, a sloped moulding, then the flat panel
          const ring = (d, k) => [[x0 + d, s * (TH / 2 - k), a + d], [x1 - d, s * (TH / 2 - k), a + d], [x1 - d, s * (TH / 2 - k), b - d], [x0 + d, s * (TH / 2 - k), b - d]], A = ring(0, 0), M = ring(lip, cut), E = ring(lip + bev, DEEP);
          for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = [way(0, s, 1), way(-1, s, 0), way(0, s, -1), way(1, s, 0)][i]; quad(teak ? 'darkwood' : 'wall', [A[i], A[j], M[j], M[i]], n, false, teak ? undefined : SHADE); if (teak) quad(mat, [M[i], M[j], E[j], E[i]], n, i % 2 === 0); else quad('wall', [M[i], M[j], E[j], E[i]], n, false, paint([0.98, 0.8, 0.66, 0.8][i])); }
          R(mat, x0 + lip + bev, x1 - lip - bev, a + lip + bev, b - lip - bev, s * (TH / 2 - DEEP));
        }
      }
    }
    const h = TH / 2; quad(mat, [[0, -h, lo], [0, h, lo], [0, h, hi], [0, -h, hi]], way(-1, 0, 0)); quad(mat, [[W, -h, lo], [W, h, lo], [W, h, hi], [W, -h, hi]], way(1, 0, 0));
    quad(mat, [[0, -h, hi], [W, -h, hi], [W, h, hi], [0, h, hi]], [0, 0, 1], true); quad(mat, [[0, -h, lo], [W, -h, lo], [W, h, lo], [0, h, lo]], [0, 0, -1], true);

    // Four butt hinges: the pin, one flap on the edge of the leaf and one in the rebate of the frame
    for (const k of [0.085, 0.37, 0.65, 0.93]) {
      const z = lo + H * k, a = z - 0.045, b = z + 0.045;
      D.rod('satin', [pin[0] - ox, pin[1] - oy, a], [pin[0] - ox, pin[1] - oy, b], 0.0055, { n: 6 });
      quad('satin', [[-0.0006, -0.01, a], [-0.0006, h, a], [-0.0006, h, b], [-0.0006, -0.01, b]], way(-1, 0, 0));
      face(B, 'satin', [at(hinge + dir * 0.0006, F - 0.03, a), at(hinge + dir * 0.0006, F - 0.001, a), at(hinge + dir * 0.0006, F - 0.001, b), at(hinge + dir * 0.0006, F - 0.03, b)], vec(dir, 0, 0));
    }
    const hz = lo + 1.0; if (o.style !== 'teakDouble') lever(D, P, W - 0.062, hz, TH);   // the main door has bolts only, see hall1 (4)
    quad('satin', [[W + 0.0006, -0.011, hz - 0.11], [W + 0.0006, 0.011, hz - 0.11], [W + 0.0006, 0.011, hz + 0.07], [W + 0.0006, -0.011, hz + 0.07]], way(1, 0, 0));
    // Bolts on the room side: upright at the top, and a sliding one low on the lock side of the white doors
    const r0 = W - 0.05, k = h + 0.002; D.beam('satin', P(r0 - 0.013, k), P(r0 + 0.013, k), 0.004, hi - 0.17, hi - 0.01); D.rod('satin', [...P(r0, h + 0.009), hi - 0.15], [...P(r0, h + 0.009), hi - 0.004], 0.005, { n: 6 });
    if (!teak) { const z = lo + H * 0.25; D.beam('satin', P(W - 0.13, k), P(W - 0.004, k), 0.004, z - 0.014, z + 0.014); D.rod('satin', [...P(W - 0.12, h + 0.01), z], [...P(W - 0.002, h + 0.01), z], 0.006, { n: 6 }); }
    if (!o.auto) return;
    const g = new THREE.Group(); D.meshes().forEach((m) => g.add(m)); g.position.set(pin[0], 0, pin[1]);
    // Turning by +90 degrees carries page direction (x, y) to (y, -x)
    const turn = dir * (dirS[1] * dirV[0] - dirS[0] * dirV[1]) > 0 ? 1 : -1; leaves.push({ group: g, open: (turn * (o.angle ?? 86) * Math.PI) / 180 });
  };
  const a = s0 + FW - STEP, b = s1 - FW + STEP;
  if (o.style === 'teakDouble') { leaf(a, 1, inner / 2 - GAP); leaf(b, -1, inner / 2 - GAP); } else if (o.hinge === 'b') leaf(b, -1, inner - GAP); else leaf(a, 1, inner - GAP);
  // The balcony doors stand in the sun, so unlike the main door these leaves throw a shadow, and main.js renews it while they turn
  if (o.auto) return { leaves, at: f.at((s0 + s1) / 2, 0), z: z0, into: dirV, near: [2.1, 1.2], shadow: true };
}
