// Ceiling fans, drawn after the owner's photos. All sizes are metres. y = 0 is the height of the blades.
//   drum   round body with a dark glossy disc below and a long flared cover on the rod: room1 (5), (6), (8), hall1 (2),
//          hall1 ceiling, hall2 ceiling (1), room2 ceiling (1), room3 (6)
//   flat   flat round hub, straight blades on brackets with four screws each: hall1 dinning area ceiling (2)
//   small  short stepped hub of the kitchen fan: hall1 kichen area (9)
// Everything except the blades is round, so the whole fan can turn as one group.
import * as THREE from 'three';
import { rgb } from './geometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Adds one triangle that shows towards its normals, whichever way round the corners are given
function tri(s, P, N, col) {
  const a = P[1].clone().sub(P[0]), n = a.cross(P[2].clone().sub(P[0])); if (n.lengthSq() < 1e-14) return;
  const k = s.p.length / 3, m = N[0].clone().add(N[1]).add(N[2]);
  P.forEach((p, i) => { s.p.push(p.x, p.y, p.z); s.n.push(N[i].x, N[i].y, N[i].z); s.u.push(0, 0); s.c.push(...col); });
  s.i.push(...(n.dot(m) >= 0 ? [k, k + 1, k + 2] : [k, k + 2, k + 1]));
}
const four = (s, P, N, col) => { tri(s, [P[0], P[1], P[2]], [N[0], N[1], N[2]], col); tri(s, [P[0], P[2], P[3]], [N[0], N[2], N[3]], col); };

// Turned shape. line lists [radius, height] with the outside on the right when walking along it. Gentle bends are smooth.
function turn(B, mat, line, color, n = 24) {
  const s = B.set(mat), col = rgb(color), dir = [];
  for (let i = 0; i < line.length - 1; i++) { const dr = line[i + 1][0] - line[i][0], dy = line[i + 1][1] - line[i][1], l = Math.hypot(dr, dy) || 1; dir.push([dy / l, -dr / l]); }
  const soft = (i, j) => { const a = dir[i], b = dir[j]; if (!b || a[0] * b[0] + a[1] * b[1] < 0.72) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
  const at = (q, t) => V(q[0] * Math.cos(t), q[1], q[0] * Math.sin(t)), out = (d, t) => V(d[0] * Math.cos(t), d[1], d[0] * Math.sin(t));
  for (let i = 0; i < line.length - 1; i++) for (let k = 0; k < n; k++) {
    const t0 = (k * 2 * Math.PI) / n, t1 = ((k + 1) * 2 * Math.PI) / n, a = soft(i, i - 1), b = soft(i, i + 1);
    four(s, [at(line[i], t0), at(line[i], t1), at(line[i + 1], t1), at(line[i + 1], t0)], [out(a, t0), out(a, t1), out(b, t1), out(b, t0)], col);
  }
}

// One blade: thin in the middle, closed to an edge all round. rows lists [distance from the hub axis, width, thickness 0..1].
// It leans so that its front edge is higher, the way the fan turns.
function blade(B, mat, angle, color, { rows, y = 0, thick = 0.0032, lean = [11, 8], rise = 0.02, sweep = 0, slant = 0, curl = 0 }) {
  const s = B.set(mat), col = rgb(color), D = V(Math.cos(angle), 0, Math.sin(angle)), T = V(-Math.sin(angle), 0, Math.cos(angle)), across = [-1, -0.72, 0, 0.72, 1];
  const r0 = rows[0][0], r1 = rows[rows.length - 1][0];
  const point = (i, w, side) => {
    const [r, width, k] = rows[i], u = (r - r0) / (r1 - r0), a = ((lean[0] + (lean[1] - lean[0]) * u) * Math.PI) / 180, h = (w * width) / 2;
    const camber = 0.05 * width * (1 - w * w), t = side * thick * k * Math.sqrt(Math.max(0, 1 - w * w));
    return D.clone().multiplyScalar(r - slant * u ** 3 * (1 - w) * 0.5).addScaledVector(T, h * Math.cos(a) + sweep * u * u).add(V(0, y + h * Math.sin(a) + rise * u + curl * Math.max(0, (u - 0.86) / 0.14) ** 2 + camber + t, 0));
  };
  for (const side of [1, -1]) {
    const P = rows.map((_, i) => across.map((w) => point(i, w, side)));
    const N = P.map((row, i) => row.map((_, j) => { const du = P[Math.min(i + 1, P.length - 1)][j].clone().sub(P[Math.max(i - 1, 0)][j]), dw = row[Math.min(j + 1, 4)].clone().sub(row[Math.max(j - 1, 0)]), n = du.cross(dw).normalize(); return n.y * side < 0 ? n.negate() : n; }));
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 4; j++) four(s, [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]], [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]], col);
  }
  return point;
}

// f: the fan entry of the floor. top: distance from the blades up to the ceiling. B: a Batch that turns with the fan.
export function ceilingFan(B, f, top) {
  const R = f.r || 0.6, body = f.color || '#2b2522', wing = f.blade || body, cover = f.cover || wing, type = f.type || 'drum', turnTo = f.turn ?? 0.45, angles = [0, 1, 2].map((i) => turnTo + (i * 2 * Math.PI) / 3);

  if (type === 'flat') {
    turn(B, 'fanSatin', [[0, -0.047], [0.056, -0.0455], [0.0605, -0.0475], [0.071, -0.041], [0.0725, -0.034], [0.0725, 0.006], [0.066, 0.018], [0.03, 0.026], [0.0155, 0.03], [0.0155, top - 0.075]], body);
    turn(B, 'fanSatin', [[0.0155, top - 0.075], [0.036, top - 0.068], [0.05, top - 0.05], [0.054, top - 0.02], [0.054, top]], body, 20);
    for (const a of angles) {
      const at = blade(B, 'fanSatin', a, wing, { rows: [[0.098, 0.07, 0], [0.104, 0.094, 0.8], [0.13, 0.104, 1], [0.3, 0.108, 1], [R - 0.13, 0.112, 1], [R - 0.05, 0.112, 1], [R - 0.012, 0.1, 0.8], [R, 0.066, 0]], y: -0.012, lean: [9, 9], rise: 0.004, slant: 0.022, curl: 0.012 });
      // Bracket from the hub to the blade, and its screw heads on the underside
      blade(B, 'fanSatin', a, wing, { rows: [[0.06, 0.046, 1], [0.105, 0.05, 1], [0.165, 0.052, 1], [0.172, 0.04, 0]], y: -0.0065, lean: [2, 9], rise: 0.002, thick: 0.003 });
      const s = B.set('fanSatin'), c = rgb('#303134');
      for (const [i, w] of [[2, -0.34], [2, 0.34]]) for (const go of [0, 0.045]) {
        const o = at(i, w, -1), d = V(Math.cos(a), 0, Math.sin(a)), t = V(-Math.sin(a), 0, Math.cos(a)); o.addScaledVector(d, go + 0.006); o.y -= 0.0004;
        const rim = [0, 1, 2, 3, 4].map((k) => { const q = (k * 2 * Math.PI) / 5; return o.clone().addScaledVector(d, Math.cos(q) * 0.0042).addScaledVector(t, Math.sin(q) * 0.0042); }), tip = o.clone().add(V(0, -0.0026, 0)), down = V(0, -1, 0);
        rim.forEach((p, k) => tri(s, [p, rim[(k + 1) % 5], tip], [p.clone().sub(o).setLength(0.7).add(down).normalize(), rim[(k + 1) % 5].clone().sub(o).setLength(0.7).add(down).normalize(), down], c));
      }
    }
    return;
  }

  if (type === 'small') {
    turn(B, 'fanSatin', [[0, -0.058], [0.03, -0.0565], [0.04, -0.05], [0.0415, -0.038], [0.052, -0.036], [0.056, -0.03], [0.0565, -0.02], [0.066, -0.017], [0.069, -0.008], [0.069, 0.012], [0.058, 0.026], [0.024, 0.033], [0.014, 0.036], [0.014, top - 0.06]], body);
    turn(B, 'fanSatin', [[0.014, top - 0.06], [0.03, top - 0.054], [0.04, top - 0.034], [0.044, top - 0.008], [0.044, top]], body, 20);
    for (const a of angles) blade(B, 'fanSatin', a, wing, { rows: [[0.055, 0.055, 1], [0.09, 0.062, 1], [0.14, 0.092, 1], [0.24, 0.112, 1], [R - 0.09, 0.122, 1], [R - 0.03, 0.118, 0.9], [R - 0.008, 0.098, 0.6], [R, 0.066, 0]], y: 0.002, lean: [12, 10], rise: 0.006, slant: 0.012 });
    return;
  }

  // Drum: glossy dark disc set into the rim, body, dark slit, then the cover that flares out again at the ceiling
  const r = f.hub || 0.073, h = f.deep || 0.094, dome = f.dome ? 0.008 : 0.0012, low = 0.006 - h, trim = f.trim;
  turn(B, 'fanGloss', [[0, low + 0.003 - dome], [r * 0.5, low + 0.003 - dome * 0.78], [r * 0.84, low + 0.003]], f.disc || '#1d1e1e');
  if (trim) turn(B, 'satin', [[r * 0.84, low + 0.003], [r * 0.88, low - 0.0012], [r * 0.945, low], [r * 0.985, low + 0.005]], '#ffffff');
  turn(B, f.gloss ? 'fanGloss' : 'fanSatin', [...(trim ? [[r * 0.985, low + 0.005]] : [[r * 0.84, low + 0.003], [r * 0.86, low], [r * 0.94, low]]), [r, low + 0.007], [r * 1.01, low + h * 0.5], [r, -0.001], [r * 0.95, 0.006], [r * 0.84, 0.006]], body);
  turn(B, 'fanSatin', [[r * 0.84, 0.006], [r * 0.84, 0.014]], '#151515');
  const lip = r * 0.93, neck = f.neck || 0.03;
  turn(B, 'fanSatin', [[r * 0.84, 0.014], [lip, 0.014], [lip, 0.021], [lip * 0.86, 0.045], [neck + 0.011, 0.082], [neck + 0.002, 0.13], [neck, top - 0.085], [neck + 0.005, top - 0.045], [neck + 0.0145, top - 0.014], [neck + 0.017, top]], cover, 18);
  for (const a of angles) blade(B, 'fanSatin', a, wing, { rows: [[r * 0.72, 0.056, 1], [r + 0.03, 0.064, 1], [R * 0.36, 0.084, 1], [R * 0.56, 0.104, 1], [R * 0.76, 0.12, 1], [R * 0.92, 0.13, 1], [R - 0.012, 0.127, 0.8], [R, 0.112, 0]], y: 0.001, lean: [13, 8], rise: 0.022, sweep: 0.028, slant: 0.045 });
}
