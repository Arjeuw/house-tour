// The teak main door, after hall1 (4), hall1 (12) and Entrance: a dark frame with a raised bottom rail, two leaves of golden
// teak with six panels each, steel bolts at the top and bottom, and a white rim lock. The room side is plain. The street
// side has raised panels with cut corners, and a fluted post along the meeting edge. Each leaf is its own small group,
// so the door stands closed as in the photos and main.js swings it open when a visitor comes near.
import * as THREE from 'three';
import { Batch } from './geometry.js';

const FW = 0.07, STEP = 0.014, OUT = 0.012, TH = 0.042, GAP = 0.003, RAIL = 0.05;
const SU = 0.6, SV = 1.2;   // metres of teak in one repeat
// Parts of the leaf width and height, read off hall1 (12): stile, panel, middle bar, panel, stile, and the three panel rows
const STILE = 0.178, PANEL = 0.25, ROWS = [[0.068, 0.326], [0.392, 0.649], [0.686, 0.942]];
const TONES = [1, 0.86, 1.08, 0.94, 1.12, 0.8, 1.02, 0.9];

function face(B, mat, q, out, { uv, k = 1 } = {}) {
  const e = (i) => [q[i][0] - q[0][0], q[i][2] - q[0][2], q[i][1] - q[0][1]], a = e(1), b = e(2);
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], o = n[0] * out[0] + n[1] * out[2] + n[2] * out[1] >= 0 ? [0, 1, 2, 3] : [0, 3, 2, 1];
  B.quad(mat, ...o.map((i) => q[i]), { ...(uv && { uv: o.map((i) => uv[i]) }), colors: Array(4).fill([k, k, k]) });
}

// Returns { leaves: [{ group, open }], at: [x, y] } for the builder. B is the floor batch, for the parts that never move.
export function mainDoor(B, f, t, o, s0, s1, z0, z1) {
  const side = o.swing === 'left' ? 1 : -1, F = t / 2 + OUT, at = (s, v, z) => [...f.at(s, side * v), z], S = [f.dx, f.dy], V = [f.nx * side, f.ny * side], vec = (a, b, c) => [S[0] * a + V[0] * b, S[1] * a + V[1] * b, c];

  // ---------- frame ----------
  const sec = [[-0.01, t / 2 - 0.002], [-0.01, F - 0.004], [-0.006, F], [FW - STEP - 0.004, F], [FW - STEP, F - 0.004], [FW - STEP, F - TH - 0.004], [FW, F - TH - 0.004], [FW, 0.018 - F], [FW - 0.006, 0.01 - F], [FW - 0.018, 0.006 - F], [FW - 0.022, -F], [-0.006, -F], [-0.01, 0.004 - F], [-0.01, 0.002 - t / 2]];
  let run = 0;
  for (let i = 0; i < sec.length - 1; i++) {
    const [p, q] = [sec[i], sec[i + 1]], du = q[0] - p[0], dv = q[1] - p[1], w = Math.hypot(du, dv), nu = -dv / w, nv = du / w, a = run / SU, b = (run + w) / SU, k = i === 5 ? 0.6 : 1; run += w;
    for (const [s, m] of [[s0, 1], [s1, -1]]) face(B, 'teakFrame', [at(s + m * p[0], p[1], z0), at(s + m * q[0], q[1], z0), at(s + m * q[0], q[1], z1 - q[0]), at(s + m * p[0], p[1], z1 - p[0])], vec(m * nu, nv, 0), { uv: [[a, 0], [b, 0], [b, (z1 - z0) / SV], [a, (z1 - z0) / SV]], k });
    face(B, 'teakFrame', [at(s0 + p[0], p[1], z1 - p[0]), at(s0 + q[0], q[1], z1 - q[0]), at(s1 - q[0], q[1], z1 - q[0]), at(s1 - p[0], p[1], z1 - p[0])], vec(0, nv, -nu), { uv: [[a, 0.3], [b, 0.3], [b, 0.3 + (s1 - s0) / SV], [a, 0.3 + (s1 - s0) / SV]], k });
  }

  // ---------- leaves ----------
  const lo = z0 + RAIL + 0.003, hi = z1 - (FW - STEP) - GAP, H = hi - lo, W = (s1 - s0) / 2 - (FW - STEP) - GAP, h = TH / 2, leaves = [];
  const leaf = (hinge, dir) => {
    const L = new Batch(), pin = at(hinge, F + 0.004, 0), mid = -0.004 - h - 0.001;
    const P = (r, v, z) => [S[0] * dir * (r + GAP / 2) + V[0] * (v + mid), S[1] * dir * (r + GAP / 2) + V[1] * (v + mid), z - z0], way = (r, v, z) => [S[0] * dir * r + V[0] * v, S[1] * dir * r + V[1] * v, z];
    let seed = dir > 0 ? 0.13 : 0.57;
    const wood = (pts, out, grain, k = 1, sd = seed) => face(L, 'goldTeak', pts.map((p) => P(...p)), way(...out), { k, uv: pts.map(([r, , z]) => (grain === 'r' ? [(z + sd) / SU, (r + sd * 2.3) / SV] : [(r + sd * 1.7) / SU, (z + sd * 3.1) / SV])) });
    const plate = (r0, r1, a, b, v, grain, k, sd) => wood([[r0, v, a], [r1, v, a], [r1, v, b], [r0, v, b]], [0, Math.sign(v), 0], grain, k, sd);
    const part = (mat, pts, v0, v1) => {   // flat piece of any convex outline [r, z] lying on the door
      const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]), up = Math.sign(v1 - v0);
      for (let i = 1; i < pts.length - 1; i++) { const q = [pts[0], pts[i], pts[i + 1], pts[i + 1]].map(([r, z]) => P(r, v1, z)); face(L, mat, q, way(0, up, 0)); }
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; face(L, mat, [P(p[0], v0, p[1]), P(q[0], v0, q[1]), P(q[0], v1, q[1]), P(p[0], v1, p[1])], way((p[0] + q[0]) / 2 - c[0], 0, (p[1] + q[1]) / 2 - c[1])); });
    };
    const rect = (r, z, w, a) => [[r - w / 2, z - a / 2], [r + w / 2, z - a / 2], [r + w / 2, z + a / 2], [r - w / 2, z + a / 2]], bar = (mat, r, v, a, b, rad, n = 10) => L.rod(mat, P(r, v, a), P(r, v, b), rad, { n });
    const x = [0, STILE * W, (STILE + PANEL) * W, (1 - STILE - PANEL) * W, (1 - STILE) * W, W], zs = ROWS.map(([a, b]) => [lo + a * H, lo + b * H]), rails = [[lo, zs[0][0]], [zs[0][1], zs[1][0]], [zs[1][1], zs[2][0]], [zs[2][1], hi]];

    for (const s of [1, -1]) {
      const v = s * h, sd = seed + (s > 0 ? 0 : 0.31);
      plate(x[0], x[1], lo, hi, v, 'z', 0.97, sd); plate(x[4], x[5], lo, hi, v, 'z', 1.04, sd + 0.21);
      rails.forEach(([a, b], i) => plate(x[1], x[4], a, b, v, 'r', [1.06, 1.12, 1, 0.95][i], sd + 0.17 * i));
      zs.forEach(([a, b], i) => plate(x[2], x[3], a, b, v, 'z', [1.1, 1.05, 1.14][i], sd + 0.4 + 0.13 * i));
      // Fine joint lines and the wooden pins that hold the rails
      const line = (r0, r1, a, b) => face(L, 'doorDark', [[r0, a], [r1, a], [r1, b], [r0, b]].map(([r, z]) => P(r, v + s * 0.0004, z)), way(0, s, 0));
      for (const [a, b] of rails) { for (const r of [x[1], x[4]]) line(r - 0.0005, r + 0.0005, a, b); for (const r of [x[1] - 0.03, x[4] + 0.03]) line(r - 0.003, r + 0.003, (a + b) / 2 - 0.003, (a + b) / 2 + 0.003); }
      for (const [r0, r1, c] of [[x[1], x[2], 0], [x[3], x[4], 1]]) zs.forEach(([a, b], i) => {
        const ring = (d, e, cut = 0) => (cut ? [[r0 + d + cut, a + d], [r1 - d - cut, a + d], [r1 - d, a + d + cut], [r1 - d, b - d - cut], [r1 - d - cut, b - d], [r0 + d + cut, b - d], [r0 + d, b - d - cut], [r0 + d, a + d + cut]] : [[r0 + d, a + d], [r1 - d, a + d], [r1 - d, b - d], [r0 + d, b - d]]).map(([r, z]) => [r, s * (h - e), z]);
        const deep = s > 0 ? 0.01 : 0.013, A = ring(0, 0), E = ring(0, deep), tone = TONES[(i * 2 + c + (dir > 0 ? 0 : 3)) % 8], ps = sd + 0.23 * (i * 2 + c + 1);
        for (let j = 0; j < 4; j++) { const m = (j + 1) % 4; wood([A[j], A[m], E[m], E[j]], [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]][j], j % 2 ? 'z' : 'r', [0.7, 0.36, 0.24, 0.36][j], ps); }
        wood(E, [0, s, 0], 'z', s > 0 ? tone : 0.5, ps);
        // Soft shadow where the panel meets its frame
        if (s > 0) for (const [w, k] of [[0.0065, 0.62], [0.0025, 0.36]]) { const y = h - deep + (w < 0.005 ? 0.0007 : 0.0004), I = [[r0, r1, b - w, b], [r0, r0 + w, a, b - w], [r1 - w, r1, a, b - w], [r0 + w, r1 - w, a, a + w * 0.6]]; for (const [p, q, c0, c1] of I) wood([[p, y, c0], [q, y, c0], [q, y, c1], [p, y, c1]], [0, 1, 0], 'z', k * tone, ps); }
        if (s > 0) return;
        // Street side: a raised field with cut corners. The top and bottom rows are scored across into blocks.
        const lowR = ring(0.012, deep - 0.0004, 0.014), topR = ring(0.02, 0.003, 0.012);
        for (let j = 0; j < 8; j++) { const m = (j + 1) % 8, dr = (lowR[j][0] + lowR[m][0]) / 2 - (r0 + r1) / 2, dz = (lowR[j][2] + lowR[m][2]) / 2 - (a + b) / 2, l = Math.hypot(dr, dz); wood([lowR[j], lowR[m], topR[m], topR[j]], [dr / l, -1, dz / l], 'z', dz > 0 ? 1.1 : 0.85, ps); }
        for (const q of [[0, 1, 2, 7], [7, 2, 3, 6], [6, 3, 4, 5]]) wood(q.map((j) => topR[j]), [0, -1, 0], 'z', tone, ps);
        if (i !== 1) for (let z = a + 0.095; z < b - 0.05; z += 0.075) face(L, 'doorDark', [[r0 + 0.021, z], [r1 - 0.021, z], [r1 - 0.021, z + 0.0016], [r0 + 0.021, z + 0.0016]].map(([r, y]) => P(r, -(h - 0.0026), y)), way(0, -1, 0));
      });
    }
    for (const [r, d] of [[0, -1], [W, 1]]) wood([[r, -h, lo], [r, h, lo], [r, h, hi], [r, -h, hi]], [d, 0, 0], 'z', 0.9);
    for (const [z, d] of [[lo, -1], [hi, 1]]) wood([[0, -h, z], [W, -h, z], [W, h, z], [0, h, z]], [0, 0, d], 'r', 0.9);

    // Keeps the light from showing between the two leaves
    if (dir > 0) part('doorDark', [[W - 0.001, lo], [W + GAP - 0.0003, lo], [W + GAP - 0.0003, hi], [W - 0.001, hi]], -h * 0.6, h * 0.5);

    // Four hinges: the pin on the room side, a screwed flap on the edge of the leaf
    for (const k of [0.09, 0.365, 0.64, 0.91]) { const z = lo + H * k; L.rod('satin', [0, 0, z - 0.05 - z0], [0, 0, z + 0.05 - z0], 0.0062, { n: 8 }); face(L, 'satin', [[-h * 0.7, -0.045], [h, -0.045], [h, 0.045], [-h * 0.7, 0.045]].map(([v, q]) => P(-0.0008, v, z + q)), way(-1, 0, 0)); }
    // Steel bolts at the top and bottom, near the meeting edge
    const br = W - 0.047, bv = h + 0.013;
    for (const [a, b, e] of [[hi - 0.205, hi - 0.012, 1], [lo + 0.012, lo + 0.175, -1]]) {
      bar('satin', br, bv, a, b, 0.0092, 12); for (const z of [a + 0.012, a + 0.034, b - 0.012]) { bar('chrome2', br, bv, z - 0.006, z + 0.006, 0.0112, 12); part('satin', rect(br, z, 0.034, 0.012), h, h + 0.004); }
      const z = e > 0 ? a + 0.024 : b - 0.024; L.rod('chrome2', P(br, bv, z), P(br, bv + 0.019, z), 0.0055, { n: 8 });
    }
    // White rim lock: the body with its brass cylinder on one leaf, the keeper on the other
    const lz = z0 + 1.0, half = 0.044;
    if (dir > 0) {
      const c = W - 0.048, pts = [[W - 0.003, lz - half], [W - 0.003, lz + half], ...Array.from({ length: 9 }, (_, i) => { const q = Math.PI / 2 + (i * Math.PI) / 8; return [c + Math.cos(q) * half, lz + Math.sin(q) * half]; })];
      part('white', pts, h, h + 0.022); L.rod('gold', P(c - 0.006, h + 0.02, lz), P(c - 0.006, h + 0.0265, lz), 0.0175, { n: 18 }); part('doorDark', rect(c - 0.006, lz, 0.0022, 0.012), h + 0.0265, h + 0.0268);
      for (const [r, z] of [[c, 0.034], [c + 0.026, 0.034], [c, -0.034], [c + 0.026, -0.034]]) L.rod('satin', P(r, h + 0.021, lz + z), P(r, h + 0.0232, lz + z), 0.0034, { n: 8 });
    } else {
      part('white', rect(W - 0.0365, lz, 0.026, 0.1), h, h + 0.022); part('white', rect(W - 0.013, lz, 0.021, 0.088), h, h + 0.02);
      for (const z of [-0.019, 0.019]) part('doorDark', rect(W - 0.013, lz + z, 0.019, 0.011), h + 0.02, h + 0.0203);
      for (const z of [-0.036, 0, 0.036]) L.rod('satin', P(W - 0.0365, h + 0.021, lz + z), P(W - 0.0365, h + 0.0232, lz + z), 0.0034, { n: 8 });
      // Fluted post on the street side, with a carved block at the top, the middle and the bottom
      const c = W - 0.03, y0 = -h, tb = (z, w, a, d) => { const q = rect(c, z, w, a), v = y0 - d; plate(c - w / 2, c + w / 2, z - a / 2, z + a / 2, v, 'z', 0.95, 0.9); q.forEach((p, i) => { const n = q[(i + 1) % 4]; wood([[p[0], y0, p[1]], [n[0], y0, n[1]], [n[0], v, n[1]], [p[0], v, p[1]]], [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]][i], 'z', 0.7, 0.9); }); };
      const a = lo + 0.1, b = hi - 0.05; tb((a + b) / 2, 0.07, b - a, 0.012);
      for (const r of [-0.022, 0, 0.022]) L.rod('goldTeak', P(c + r, y0 - 0.011, a), P(c + r, y0 - 0.011, b), 0.0095, { n: 8 });
      for (const z of [a + 0.03, (a + b) / 2, b - 0.03]) { tb(z, 0.086, 0.06, 0.03); tb(z, 0.062, 0.036, 0.042); }
    }
    const g = new THREE.Group(); L.meshes().forEach((m) => { m.userData.moving = true; g.add(m); }); g.position.set(pin[0], z0, pin[1]);
    // Turning by +90 degrees carries page direction (x, y) to (y, -x)
    const a = [S[0] * dir, S[1] * dir], turn = a[1] * V[0] - a[0] * V[1] > 0 ? 1 : -1; leaves.push({ group: g, open: (turn * (o.angle ?? 86) * Math.PI) / 180 });
    // What stays on the frame: the sockets of the bolts
    const sr = hinge + dir * (br + GAP / 2), sv = F + 0.012;
    for (const [z, y] of [[hi + 0.02, 0], [z0 + 0.03, 0]]) B.rod('chrome2', at(sr, sv, z - 0.011), at(sr, sv, z + 0.011), 0.0112, { n: 12 });
  };
  leaf(s0 + FW - STEP, 1); leaf(s1 - FW + STEP, -1);
  return { leaves, at: f.at((s0 + s1) / 2, 0), z: z0 };
}
