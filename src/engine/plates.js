// Switch and socket boards, drawn after the owner's modular white plates. They are only shown, not clickable.
// One module is 22.5 x 45 mm. A layout lists the modules from left to right, with '/' between rows:
//   s switch   o the same, pressed the other way   S and O double width   f switch with up and down marks
//   P round-pin socket   U universal socket   b blank   X round exhaust fan (alone on its plate)
import { rgb } from './geometry.js';

const M = 0.0225, H = 0.045, ROW = 0.064, SPAN = { S: 2, O: 2, P: 2, U: 2 };
const LINE = rgb('#77756f'), PIN = rgb('#1d1c1b'), MARK = rgb('#8e8b85'), SHADE = rgb('#8f8c86'), GRILLE = rgb('#b9bcbd'), RIM = rgb('#efeeea'), BASE = rgb('#6d6a63'), ARROW = rgb('#55524d');
const HOLES = { P: [[0, 0.0092, 0.0037], [-0.0094, -0.011, 0.003], [0.0094, -0.011, 0.003]], U: [[0, 0.0092, 0.0036, 0.0058, 0], [-0.0098, -0.0105, 0.005, 0.0034, -0.5], [0.0098, -0.0105, 0.005, 0.0034, 0.5]] };
const span = (row) => [...row].reduce((n, k) => n + (SPAN[k] || 1), 0);

// A believable board when only the plate size is known
function guess(w, h) {
  const n = Math.max(2, Math.round((w - 0.06) / M)), rows = Math.max(1, Math.round((h - 0.03) / ROW)), all = 's'.repeat(n);
  return rows > 1 ? Array(rows).fill(all).join('/') : n === 2 ? 'S' : n === 3 ? 'sso' : 's'.repeat(n - 2) + 'P';
}

// at: centre on the wall face [x, y, z]. n: direction out of the wall on the page.
export function plate(B, at, n, q) {
  const fan = q.layout === 'X', rows = (q.layout || guess(q.w || 0.15, q.h || 0.09)).split('/');
  const w = fan ? q.w : q.layout ? Math.max(...rows.map(span)) * M + 0.06 : q.w || 0.15, h = fan ? q.h : 0.093 + (rows.length - 1) * ROW;
  const r = [n[1], -n[0]], off = q.off || 0;                       // r points to the right for someone facing the board
  const P = (u, v, d) => [at[0] + r[0] * u + n[0] * (d + off), at[1] + r[1] * u + n[1] * (d + off), at[2] + v];
  const face = (m, pts, c) => B.quad(m, ...pts, c ? { colors: [c, c, c, c] } : {});
  const rect = (m, u0, v0, u1, v1, d, c) => face(m, [P(u0, v0, d), P(u1, v0, d), P(u1, v1, d), P(u0, v1, d)], c);
  const disc = (u, v, a, b, turn, d, c, k = 10) => { const C = Math.cos(turn), S = Math.sin(turn), e = (i) => { const t = (i * 2 * Math.PI) / k, x = Math.cos(t) * a, y = Math.sin(t) * b; return P(u + x * C - y * S, v + x * S + y * C, d); }; for (let i = 1; i < k - 1; i += 2) face('wall', [e(0), e(i), e(i + 1), e(Math.min(k, i + 2) % k)], c); };

  // Grey base that shows as a fine shadow line, also in the simplest look without soft shadows, then the white plate with cut corners and a bevelled edge
  const ring = (a, b, c) => { const x = w / 2 - a, y = h / 2 - a; return [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]].map(([u, v]) => P(u, v, b)); };
  const band = (m, A, C, c) => { for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; face(m, [A[i], A[j], C[j], C[i]], c); } };
  band('wall', ring(-0.0009, 0, 0.0035), ring(-0.0009, 0.003, 0.0035), BASE);
  const edge = ring(-0.0009, 0.003, 0.0035), low = ring(0, 0.003, 0.0035), top = ring(0, 0.0082, 0.0035), front = ring(0.0014, 0.0096, 0.003);
  band('wall', edge, low, BASE); band('white', low, top); band('white', top, front);
  face('white', [front[0], front[1], front[2], front[7]]); face('white', [front[7], front[2], front[3], front[6]]); face('white', [front[6], front[3], front[4], front[5]]);

  if (fan) {
    const R = Math.min(w, h) * 0.42;
    disc(0, 0.004, R, R, 0, 0.0102, GRILLE, 24);
    for (const [k, t] of [[1, 0.08], [0.76, 0.07], [0.54, 0.07], [0.32, 0.07]]) for (let i = 0; i < 20; i++) { const e = (j, q2) => P(Math.cos((j * Math.PI) / 10) * R * q2, 0.004 + Math.sin((j * Math.PI) / 10) * R * q2, 0.0116); face('wall', [e(i, k - t), e(i, k), e(i + 1, k), e(i + 1, k - t)], RIM); }
    return;
  }
  rows.forEach((row, i) => {
    const W = span(row) * M, v = ((rows.length - 1) / 2 - i) * ROW, g = 0.0005; let u = -W / 2;
    rect('wall', u - 0.0008, v - H / 2 - 0.0008, -u + 0.0008, v + H / 2 + 0.0008, 0.0102, LINE);   // seen as the fine line around and between modules
    // Shadow line on the plate below or above the end of the rockers that stands proud, one strip per run
    for (const m of row.matchAll(/[sSf]+|[oO]+/g)) { const a = -W / 2 + span(row.slice(0, m.index)) * M, b = a + span(m[0]) * M, up = !'oO'.includes(m[0][0]); rect('wall', a, up ? v + H / 2 : v - H / 2 - 0.003, b, up ? v + H / 2 + 0.003 : v - H / 2, 0.0106, SHADE); }
    for (const k of row) {
      const a = u + g, b = u + (SPAN[k] || 1) * M - g, lo = v - H / 2 + g, hi = v + H / 2 - g, m = (a + b) / 2; u = b + g;
      if ('sSoOf'.includes(k)) {
        // Rocker: one end stands proud, the other is pressed in
        const up = k !== 'o' && k !== 'O', d0 = 0.0109, d1 = 0.0156, dl = up ? d0 : d1, dh = up ? d1 : d0;
        face('white', [P(a, lo, dl), P(b, lo, dl), P(b, hi, dh), P(a, hi, dh)]);
        face('white', up ? [P(b, hi, d0), P(a, hi, d0), P(a, hi, d1), P(b, hi, d1)] : [P(a, lo, d0), P(b, lo, d0), P(b, lo, d1), P(a, lo, d1)]);
        const e = up ? hi : lo, f = up ? lo : hi;
        for (const [x, s] of [[a, 1], [b, -1]]) { const T = [P(x, f, d0), P(x, e, d1), P(x, e, d0)]; if ((s > 0) !== up) T.reverse(); face('white', [T[0], T[1], T[2], T[2]]); }
        const D = (y) => dl + ((dh - dl) * (y - lo)) / (hi - lo) + 0.0005, dash = (y) => face('wall', [P(m - 0.0022, y - 0.0005, D(y - 0.0005)), P(m + 0.0022, y - 0.0005, D(y - 0.0005)), P(m + 0.0022, y + 0.0005, D(y + 0.0005)), P(m - 0.0022, y + 0.0005, D(y + 0.0005))], MARK);
        // Fan modules carry a small arrow head at each end
        const arrow = (y, q3) => { for (const sg of [-1, 1]) { const o = [[0, q3 * 0.0013], [sg * 0.0029, -q3 * 0.0009], [sg * 0.0029, -q3 * 0.0021], [0, q3 * 0.0001]].map(([x, v2]) => P(m + x, y + v2, D(y + v2))); if (sg * q3 > 0) o.reverse(); face('wall', o, ARROW); } };
        if (k === 'f') { arrow(hi - 0.0065, 1); arrow(lo + 0.0065, -1); } else if (SPAN[k]) dash(up ? hi - 0.006 : lo + 0.006);
      } else {
        rect('white', a, lo, b, hi, 0.0109);
        for (const [x, y, p, q2 = p, t = 0] of HOLES[k] || []) disc(m + x, v + y, p, q2, t, 0.0114, PIN);
      }
    }
  });
}
