// Wash counter of the dining room, drawn after Hall1 Dinning area (1), (2), (7), Wash (1), (2) and Towel Holder (1), (4).
// Units are metres. Origin: floor level at the back wall, in the middle of the counter. +Z points out of the wall and
// +X to the side wall. The glass of the mirror is a `mirror` panel in the floor data, so that it reflects.
import * as THREE from 'three';
import { Kit, ball, box, cyl, finish, lathe, mats, rod, slab } from './_shared.js';

const HALF = Math.PI / 2, out = [HALF, 0, 0], across = [0, 0, HALF];
export const meta = {
  id: 'washCounter', folder: null, name: 'Wash counter with black and gold basin', kind: 'furniture', mount: 'wall', origin: 'Floor level at the wall, centred on the counter.', label: null,
  realSizeMetres: null, estimatedSizeMetres: 1.77, metresPerBuildUnit: 1, estimateBasis: 'Widths read off the 0.2 m wide wall planks in Hall1 Dinning area (7).',
  sourcePhotos: ['Hall1/Hall1 Dinning area/hall1 dinning area (2).jpg', 'Hall1/Hall1 Dinning area/hall1 dinning area (7).jpg', 'Hall1/Hall1 Dinning area/Wash/wash (1).jpg'], options: {}, placement: [],
};

/** Box whose surface pattern keeps its true size. su, sv: metres in one repeat. at: start of the pattern on the front. */
function trueBox(w, h, d, su, sv, at = [0, 0]) {
  const g = box(w, h, d), uv = g.attributes.uv, size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) { const [a, b] = size[i >> 2]; uv.setXY(i, at[0] + (uv.getX(i) * a) / su, at[1] + (uv.getY(i) * b) / sv); }
  return g;
}

/** Points of a rounded rectangle w x d with corner radius r, with the direction that points outwards. */
function outline(w, d, r, k = 6) {
  const pts = [], h = w / 2, e = d / 2;
  for (const [sx, sz, from] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= k; i++) { const a = (from + i / k) * HALF, c = Math.cos(a), s = Math.sin(a); pts.push([sx * (h - r) + r * c, sz * (e - r) + r * s, c, s]); }
  return pts;
}

// Basin: [height, width, depth, corner]. Outside from the foot to the rim, then inside down to the waste.
const OUTER = [[0, 0.27, 0.15, 0.06], [0.005, 0.292, 0.17, 0.07], [0.03, 0.348, 0.214, 0.085], [0.065, 0.398, 0.258, 0.1], [0.1, 0.427, 0.287, 0.108], [0.124, 0.438, 0.298, 0.111], [0.13, 0.4375, 0.2975, 0.111]];
const INNER = [[0.1318, 0.434, 0.294, 0.109], [0.1312, 0.43, 0.29, 0.108], [0.126, 0.425, 0.285, 0.106], [0.1, 0.406, 0.266, 0.1], [0.062, 0.364, 0.226, 0.09], [0.034, 0.31, 0.176, 0.075], [0.02, 0.23, 0.116, 0.05], [0.0155, 0.12, 0.07, 0.03], [0.015, 0.03, 0.03, 0.0149]];

/** One skin. The gold branches are drawn as seen from above; the outside is folded out flat, so they run over the rim. */
function basin() {
  const rings = [...OUTER, ...INNER], rim = outline(...OUTER[OUTER.length - 1].slice(1)), n = rim.length, pos = [], uv = [], idx = [];
  const fold = OUTER.map((_, i) => { let s = 0; for (let j = i; j < OUTER.length - 1; j++) s += Math.hypot(OUTER[j + 1][0] - OUTER[j][0], (OUTER[j + 1][1] - OUTER[j][1]) / 2); return s; });
  rings.forEach(([y, w, d, r], j) => { const o = outline(w, d, r); for (let i = 0; i <= n; i++) { const q = o[i % n], e = rim[i % n], [x, z] = j < OUTER.length ? [e[0] + e[2] * fold[j], e[1] + e[3] * fold[j]] : q; pos.push(q[0], y, q[1]); uv.push(0.5 + x / 0.84, 0.5 + z / 0.7); } });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = g.attributes.normal; for (let j = 0; j < rings.length; j++) { const a = j * (n + 1), b = a + n, v = new THREE.Vector3(m.getX(a) + m.getX(b), m.getY(a) + m.getY(b), m.getZ(a) + m.getZ(b)).normalize(); m.setXYZ(a, v.x, v.y, v.z); m.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

export function create(options = {}) {
  const kit = new Kit(), walnut = mats.walnut(), chrome = mats.washChrome(), black = mats.black(), TOP = 0.835, L = -0.33, R = 0.33;

  // ---------- cabinet ----------
  const lo = 0.37, hi = 0.8, a = L + 0.008, D = 0.468;
  kit.add(walnut, trueBox(R - a, hi - lo, D, 0.7, 1.3, [0.21, 0.4]), { p: [(a + R) / 2, (lo + hi) / 2, D / 2] });
  kit.add(black, box(R - a - 0.004, hi - lo - 0.004, 0.002), { p: [(a + R) / 2, (lo + hi) / 2, D + 0.0005] });
  const W = (R - a) / 2;
  for (const i of [0, 1]) {
    const c = a + W * (i + 0.5), k = a + W + (i ? 1 : -1) * 0.072;
    kit.add(walnut, trueBox(W - 0.0035, hi - lo - 0.003, 0.018, 0.7, 1.3, [0.33 + i * 0.52, 0.1 + i * 0.3]), { p: [c, (lo + hi) / 2, D + 0.0105] });
    // Turned wooden knob on a short neck
    kit.add(mats.washKnob(), lathe([[0.0085, 0], [0.008, 0.007], [0.0138, 0.0095], [0.0155, 0.0125], [0.0155, 0.0175], [0.0138, 0.02], [0, 0.0205]], 16), { p: [k, hi - 0.095, D + 0.019], r: out });
  }

  // ---------- granite top and plank tiles behind ----------
  kit.add(mats.washGranite(), trueBox(R - L, TOP - hi, 0.502, 0.6, 0.45), { p: [0, (TOP + hi) / 2, 0.251] });
  const H = 0.455;
  kit.add(mats.washPlank(), trueBox(R - L, H, 0.01, 0.8, 1.2, [0.012, 0.03]), { p: [0, TOP + H / 2, 0.005] });
  kit.add(mats.washPlank(), trueBox(0.01, H, 0.476, 0.8, 1.2, [0.24, 0.33]), { p: [R - 0.005, TOP + H / 2, 0.248] });

  // ---------- basin ----------
  const bx = 0.02, bz = 0.285;
  kit.add(mats.goldVeins(), basin(), { p: [bx, TOP, bz] });
  kit.add(chrome, lathe([[0.029, -0.001], [0.029, 0.003], [0.026, 0.0045], [0.019, 0.002], [0.0175, 0.001], [0, 0.001]], 22), { p: [bx, TOP + 0.015, bz] });
  for (let i = 0; i < 7; i++) { const t = (i * Math.PI) / 3, r = i < 6 ? 0.0105 : 0; kit.add(black, new THREE.CircleGeometry(0.0027, 8), { p: [bx + Math.cos(t) * r, TOP + 0.0164, bz + Math.sin(t) * r], r: [-HALF, 0, 0] }); }

  // ---------- pillar tap ----------
  const tx = -0.212, tz = 0.105, turn = -0.62, dir = [Math.cos(turn), -Math.sin(turn)], put = (g, y = 0) => { g.applyMatrix4(new THREE.Matrix4().makeRotationY(turn)); kit.add(chrome, g, { p: [tx, TOP + y, tz] }); };
  put(lathe([[0.019, 0], [0.019, 0.004], [0.0145, 0.008], [0.0105, 0.0095], [0.0105, 0.206]], 18));
  const spout = new THREE.Shape(); spout.moveTo(-0.0125, 0.202); spout.lineTo(0.02, 0.202); spout.lineTo(0.147, 0.186); spout.lineTo(0.156, 0.19); spout.lineTo(0.152, 0.2); spout.lineTo(0.02, 0.23); spout.lineTo(-0.0125, 0.232); spout.closePath();
  const sg = slab(spout, 0.025, 1); sg.translate(0, 0, -0.0125); put(sg);
  put(box(0.023, 0.026, 0.023), 0.246); const lev = box(0.082, 0.0055, 0.0235); lev.translate(0.03, 0, 0); lev.rotateZ(0.05); put(lev, 0.2605);
  kit.add(chrome, cyl(0.0085, 0.008, 0.012, 12), { p: [tx + dir[0] * 0.139, TOP + 0.182, tz + dir[1] * 0.139] });

  // ---------- mirror: dark backing that shows as the glass edge, and four studs ----------
  const y0 = 1.297, y1 = 1.767, m0 = -0.352, m1 = 0.328;
  kit.add(black, box(m1 - m0 + 0.003, y1 - y0 + 0.003, 0.0105), { p: [(m0 + m1) / 2, (y0 + y1) / 2, 0.0053] });
  for (const x of [m0 + 0.047, m1 - 0.047]) for (const y of [y0 + 0.047, y1 - 0.047]) kit.add(chrome, cyl(0.0068, 0.0068, 0.0115, 12), { p: [x, y, 0.0165], r: out });

  // ---------- black towel holder on the wall beside it ----------
  const hx = -0.485, hy = 1.443, hz = 0.052;
  kit.add(black, lathe([[0.026, 0], [0.0265, 0.006], [0.0235, 0.013], [0.0165, 0.0175], [0.016, 0.026], [0.0125, 0.0305], [0.0085, 0.034], [0.0085, 0.046], [0, 0.046]], 20), { p: [hx, hy, 0], r: out });
  kit.add(black, ball(0.0105, 12, 8), { p: [hx, hy, hz] });
  kit.add(black, cyl(0.0052, 0.0052, 0.1, 10), { p: [hx - 0.016, hy, hz], r: across }); kit.add(black, cyl(0.0066, 0.0066, 0.012, 10), { p: [hx + 0.034, hy, hz], r: across }); kit.add(black, cyl(0.0082, 0.0082, 0.022, 10), { p: [hx, hy, hz], r: across });
  kit.add(black, cyl(0.0068, 0.0068, 0.088, 12), { p: [hx - 0.066, hy - 0.036, hz + 0.002] });
  kit.add(black, rod([[hx - 0.066, hy - 0.07, hz + 0.002], [hx, hy - 0.07, hz + 0.002], [hx + 0.068, hy - 0.07, hz + 0.002], [hx + 0.085, hy - 0.068, hz + 0.002], [hx + 0.099, hy - 0.06, hz + 0.002]], 0.0054, 16, 8)); kit.add(black, cyl(0.0066, 0.0066, 0.01, 10), { p: [hx + 0.1, hy - 0.0593, hz + 0.002], r: [0, 0, HALF + 0.5] });

  const model = new THREE.Group(); model.add(kit.build()); return finish(meta, model, options);
}
