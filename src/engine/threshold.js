// What lies on the floor inside a doorway, read off the owner's photos:
//   floor    the room's own tiles run on to the door, closed by one thin joint: hall1 (3), (4), (12), room1 (7), hall1 kichen area (7)
//   plank    one wood-look tile across the doorway, grain along it, between two dark joints: hall2 tile (1)
//   granite  a black granite slab, in the doors that lead outside: room3 balcony (2), work area (1)
//   teak     the raised bottom rail of the main door frame: Entrance
//   grey     one plain grey tile on the raised step to the terrace: top floor (3)
// Everything here is only a few millimetres high, apart from the main door rail, and does not affect walking.
import { rgb } from './geometry.js';

const BY_STYLE = { slat: 'floor', white: 'plank', teak: 'granite', teakDouble: 'teak', grilleMetal: 'granite' };
// h: height. edge: size of the softened edge. uv: one uncut piece of the material, from (s along, o across) in metres
const PIECES = {
  plank: { mat: 'plankTile', h: 0.005, edge: 0.003, uv: (s, o) => [(0.1 + o) / 0.8, 0.06 + s / 1.2] },
  granite: { mat: 'granite', h: 0.009, edge: 0.005 },
  grey: { mat: 'greyTile', h: 0.005, edge: 0.004, uv: (s, o) => [0.05 + s / 1.2, (0.3 + o) / 0.6] },
  teak: { mat: 'teakFrame', h: 0.05, edge: 0.007, uv: (s, o) => [(0.2 + o) / 0.6, s / 1.2] },
};

// f: wall frame. t: wall thickness. z: floor level. roomFloor(o): floor material beside the wall, on side o. off: tile offset of this floor.
export function threshold(B, f, t, o, s0, s1, z, roomFloor, off) {
  const want = o.threshold || BY_STYLE[o.style] || 'plank', q = typeof want === 'string' ? { kind: want } : want, into = o.swing === 'left' ? 1 : -1;
  const strip = (mat, a, b, h, c) => B.flat(mat, [f.at(s0, a), f.at(s1, a), f.at(s1, b), f.at(s0, b)], z + h, true, c, off);
  if (q.kind === 'floor') {
    // The tiles belong to the room the door does not open into, unless a material is named
    strip(q.mat || roomFloor(-into) || 'tile', t / 2, -t / 2, 0.002);
    const e = (q.joint === 'out' ? -into : into) * (t / 2), w = 0.0018;
    strip('wall', e + w, e - w, 0.0035, rgb('#5a524a'));
    return;
  }
  const p = PIECES[q.kind], e = p.edge, P = (s, a, h) => [...f.at(s, a + mid), z + h];
  // deep: the slab lies only under the door, on the outside, and the room's tiles run on to it: work area (2), (5)
  const R = roomFloor(1) ? 1 : -1, half = q.deep ? q.deep / 2 : t / 2, mid = q.deep ? -R * (t / 2 - half) : 0;
  if (q.deep) strip(roomFloor(R), (R * t) / 2, mid + R * (half + 0.003), 0.002);
  strip('black', mid + half + 0.003, mid - half - 0.003, 0.002);
  // Long faces from side to side: soft edge, top, soft edge. The ends stand inside the door frame.
  const line = [[half, 0.002], [half, p.h - e * 0.7], [half - e * 0.35, p.h - e * 0.2], [half - e, p.h]].filter(([, h], i) => i === 0 || h > 0.0021);
  const all = [...line, ...line.map(([a, h]) => [-a, h]).reverse()];
  for (let i = 0; i < all.length - 1; i++) {
    const [a, h] = all[i], [b, g] = all[i + 1], c = [P(s0, a, h), P(s1, a, h), P(s1, b, g), P(s0, b, g)];
    const u = p.uv ? [p.uv(0, a), p.uv(s1 - s0, a), p.uv(s1 - s0, b), p.uv(0, b)] : null;
    // Same rule as Batch.quad for the way a face looks; turn it round if it would look down
    const x = [c[1][0] - c[0][0], c[1][2] - c[0][2], c[1][1] - c[0][1]], y = [c[3][0] - c[0][0], c[3][2] - c[0][2], c[3][1] - c[0][1]];
    const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], up = a - b;
    const ok = n[1] * up + (n[0] * f.nx + n[2] * f.ny) * (g - h) >= 0, k = ok ? [0, 1, 2, 3] : [0, 3, 2, 1];
    B.quad(p.mat, ...k.map((j) => c[j]), u ? { uv: k.map((j) => u[j]) } : {});
  }
}
