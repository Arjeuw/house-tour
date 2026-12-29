// Bathroom fittings, drawn after Room1/Bathroom1/bathroom1 (2), (4) and (5).
// Units are metres. Every size is an estimate, set against the 2.1 m high wall tiling in the photos.
// Origin: the mounting point on the wall. +Z points out of the wall and +Y is up.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, box, cyl, finish, lathe, mats, rod, roundedRect, slab } from './_shared.js';

const HALF = Math.PI / 2;
const info = (id, name, size, estimateBasis, sourcePhotos, options = {}) => ({
  id, folder: null, name, kind: 'fitting', mount: 'wall', origin: 'On the wall. See the comment above the model.', label: null,
  realSizeMetres: null, estimatedSizeMetres: size, metresPerBuildUnit: 1, estimateBasis, sourcePhotos, options, placement: [],
});

// ---------------------------------------------------------------- shapes

/** Level outline at height y: w wide, from z0 (wall side) to z1 (front), with its own corner radius front and back. */
function ring(y, w, z0, z1, front, back = 0.02, k = 5) {
  const pts = [], corner = (cx, cz, r, from) => { for (let i = 0; i <= k; i++) { const a = from + (i / k) * HALF; pts.push([cx + r * Math.cos(a), y, cz + r * Math.sin(a)]); } };
  const h = w / 2; front = Math.min(front, h, (z1 - z0) * 0.9); back = Math.min(back, h, (z1 - z0) - front * 0.99);
  corner(h - front, z1 - front, front, 0); corner(-h + front, z1 - front, front, HALF);
  corner(-h + back, z0 + back, back, 2 * HALF); corner(h - back, z0 + back, back, 3 * HALF);
  return pts;
}

/** Skin over a stack of outlines, closed at both ends. Soft where it bends gently, sharp above the crease angle. */
function loft(rings, crease = 0.75) {
  const n = rings[0].length, p = [], tri = (a, b, c) => p.push(...a, ...b, ...c);
  const middle = (r) => [0, 1, 2].map((q) => r.reduce((s, v) => s + v[q], 0) / n);
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = rings[j][i], b = rings[j][(i + 1) % n], c = rings[j + 1][(i + 1) % n], d = rings[j + 1][i];
    tri(a, d, c); tri(a, c, b);
  }
  const first = rings[0], last = rings[rings.length - 1], c0 = middle(first), c1 = middle(last);
  for (let i = 0; i < n; i++) { tri(c0, first[i], first[(i + 1) % n]); tri(c1, last[(i + 1) % n], last[i]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  return toCreasedNormals(g, crease);
}

/** Ribbed flexible pipe through 3D points: a round tube whose rings are a little fatter every second step. */
export function ribbed(points, radius, segments, radial, swell = 0.05) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), g = new THREE.TubeGeometry(curve, segments, radius, radial, false), pos = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) { curve.getPointAt(i / segments, c); const k = i % 2 ? 1 + swell : 1; for (let j = 0; j <= radial; j++) { const q = i * (radial + 1) + j; v.fromBufferAttribute(pos, q).sub(c).multiplyScalar(k).add(c); pos.setXYZ(q, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g;
}

const out = [HALF, 0, 0];   // lays a cylinder along Z, out of the wall
const across = [0, 0, HALF];   // lays a cylinder along X, along the wall
const make = (meta, kit, options) => { const model = new THREE.Group(); model.add(kit.build()); return finish(meta, model, options); };

// ---------------------------------------------------------------- folding towel rack
// Origin: centre of the lowest rail. The shelf is folded up, as in the photos, with swivel hooks below.
const rackMeta = info('bathroomTowelRack', 'Folding chrome towel rack with hooks', 0.56, 'Rails read off the tile rows in bathroom1 (4).', ['Room1/Bathroom1/bathroom1 (4).jpg', 'Room1/Bathroom1/bathroom1 (5).jpg']);
export const bathroomTowelRack = { meta: rackMeta, create(options = {}) {
  const kit = new Kit(), chrome = mats.chrome(), W = options.width ?? 0.56, x = W / 2;
  // Side arm: a flat strip bent over at the top, front leg and wall leg
  const arm = (y0, y1, zBack, zFront) => {
    const t = 0.011, r = Math.min(0.02, (zFront - zBack) / 2), s = new THREE.Shape();
    s.moveTo(zFront, y0); s.lineTo(zFront, y1 - r); s.absarc(zFront - r, y1 - r, r, 0, HALF); s.lineTo(zBack + r, y1); s.absarc(zBack + r, y1 - r, r, HALF, Math.PI); s.lineTo(zBack, y0);
    s.lineTo(zBack + t, y0); s.lineTo(zBack + t, y1 - r); s.absarc(zBack + r, y1 - r, r - t, Math.PI, HALF, true); s.lineTo(zFront - r, y1 - t); s.absarc(zFront - r, y1 - r, r - t, HALF, 0, true); s.lineTo(zFront - t, y0);
    return slab(s, 0.014, 4);
  };
  for (const side of [-1, 1]) {
    const at = side * x - 0.007;   // slab runs along +Z, so a quarter turn puts its thickness along X
    kit.add(chrome, arm(0.135, 0.4, 0.022, 0.066), { p: [at + 0.014, 0, 0], r: [0, -HALF, 0] });
    kit.add(chrome, arm(0.0, 0.122, 0.018, 0.072), { p: [at + 0.014, 0, 0], r: [0, -HALF, 0] });
    for (const y of [0.152, 0.014]) {
      kit.add(chrome, box(0.02, 0.042, 0.062), { p: [side * x, y, 0.031] });
      kit.add(chrome, box(0.034, 0.05, 0.006), { p: [side * x, y, 0.003] });
      kit.add(mats.black(), cyl(0.003, 0.003, 0.022, 6), { p: [side * x, y + 0.006, 0.05], r: across });
    }
  }
  kit.add(chrome, box(W, 0.02, 0.02), { p: [0, 0.389, 0.045] });
  for (const y of [0.325, 0.262, 0.198]) kit.add(chrome, cyl(0.0075, 0.0075, W, 10), { p: [0, y, 0.056], r: across });
  kit.add(chrome, box(W, 0.017, 0.017), { p: [0, 0.111, 0.058] });
  kit.add(chrome, cyl(0.0065, 0.0065, W, 10), { p: [0, 0.006, 0.05], r: across });
  for (const k of [-0.42, -0.24, -0.05, 0.18, 0.42]) {
    kit.add(chrome, rod([[k * W, 0.016, 0.05], [k * W, -0.03, 0.053], [k * W, -0.052, 0.062], [k * W, -0.056, 0.078], [k * W, -0.043, 0.088]], 0.0032, 9, 5));
    kit.add(chrome, cyl(0.011, 0.011, 0.009, 10), { p: [k * W, 0.006, 0.05], r: across });
  }
  return make(rackMeta, kit, options);
} };

// ---------------------------------------------------------------- one-piece toilet
// Origin: floor level at the wall, centred. The same toilet stands in all three bathrooms. The bowl and body are read off
// room2 bathroom (1) and (5), where it is unwrapped, the tank and closed lid off bathroom1 (4).
const toiletMeta = { ...info('bathroomToilet', 'One-piece toilet with closed lid', 0.73, 'Tank top read as 0.73 m in bathroom1 (4).', ['Room1/Bathroom1/bathroom1 (4).jpg', 'Room2/room2 bathroom/room2 bathroom (1).jpg', 'Room2/room2 bathroom/room2 bathroom (5).jpg']), mount: 'floor' };
export const bathroomToilet = { meta: toiletMeta, create(options = {}) {
  const kit = new Kit(), white = mats.sanitary(), chrome = mats.chrome(), K = 8, r = (y, w, z0, z1, front, back = 0.02) => ring(y, w, z0, z1, front, back, K);
  // Straight-sided body that sweeps out under the bowl, then a thick upright rim band with a soft top edge
  kit.add(white, loft([
    r(0, 0.236, 0.09, 0.545, 0.05), r(0.006, 0.24, 0.088, 0.548, 0.052), r(0.13, 0.242, 0.088, 0.552, 0.055), r(0.21, 0.25, 0.086, 0.56, 0.06), r(0.26, 0.27, 0.08, 0.578, 0.07),
    r(0.3, 0.303, 0.07, 0.61, 0.082), r(0.328, 0.336, 0.05, 0.648, 0.09), r(0.345, 0.356, 0.03, 0.676, 0.095), r(0.352, 0.365, 0.03, 0.686, 0.097),
    r(0.36, 0.369, 0.03, 0.69, 0.098), r(0.392, 0.37, 0.03, 0.691, 0.098), r(0.401, 0.367, 0.03, 0.689, 0.097), r(0.406, 0.358, 0.03, 0.683, 0.093), r(0.4075, 0.345, 0.03, 0.675, 0.088),
  ]));
  // Column at the back: stands clear of the wall at the floor, curves back to it, and runs up into the tank without a joint
  kit.add(white, loft([
    r(0, 0.256, 0.068, 0.205, 0.016), r(0.006, 0.26, 0.066, 0.207, 0.016), r(0.17, 0.268, 0.066, 0.208, 0.016), r(0.23, 0.284, 0.058, 0.21, 0.018), r(0.28, 0.31, 0.04, 0.214, 0.02), r(0.32, 0.338, 0.02, 0.218, 0.022), r(0.352, 0.358, 0.008, 0.222, 0.024),
    r(0.38, 0.366, 0.004, 0.225, 0.026), r(0.407, 0.367, 0.004, 0.225, 0.028), r(0.413, 0.366, 0.004, 0.212, 0.03), r(0.428, 0.364, 0.004, 0.202, 0.03), r(0.46, 0.361, 0.004, 0.196, 0.03), r(0.56, 0.356, 0.004, 0.19, 0.03), r(0.685, 0.352, 0.004, 0.186, 0.03), r(0.687, 0.349, 0.005, 0.1845, 0.029),
  ]));
  // Tank lid over a thin shadow line, with rounded top edges and a two-part button in a chrome ring
  kit.add(mats.black(), loft([r(0.686, 0.3475, 0.006, 0.1835, 0.0285), r(0.6935, 0.3475, 0.006, 0.1835, 0.0285)]));
  kit.add(white, loft([r(0.692, 0.35, 0.005, 0.185, 0.03), r(0.694, 0.355, 0.003, 0.1885, 0.032), r(0.713, 0.355, 0.003, 0.1885, 0.032), r(0.721, 0.352, 0.005, 0.187, 0.031), r(0.727, 0.342, 0.01, 0.181, 0.029), r(0.7295, 0.318, 0.022, 0.169, 0.025)], 1));
  kit.add(chrome, lathe([[0.031, 0], [0.0292, 0.0045], [0.0262, 0.0052], [0.0245, 0.0025], [0.0235, 0.0025], [0.0225, 0.0045], [0, 0.0045]], 28), { p: [0, 0.7285, 0.1] });
  kit.add(mats.black(), box(0.0014, 0.0008, 0.045), { p: [0, 0.7332, 0.1], r: [0, 0.35, 0] });
  // Seat, shadow line, and the flat squared lid. Its back corners are tight, the front ones follow the bowl.
  const D = 0.262, seat = (y, w, z0, z1, f, b = 0.022) => r(y, w, z0, z1, f, b);
  kit.add(white, loft([seat(0.4115, 0.345, D, 0.6765, 0.09), seat(0.413, 0.348, D - 0.002, 0.678, 0.0915), seat(0.4225, 0.348, D - 0.002, 0.678, 0.0915), seat(0.424, 0.345, D, 0.6765, 0.09)]));
  kit.add(mats.black(), loft([seat(0.407, 0.343, D + 0.002, 0.6755, 0.0895), seat(0.4125, 0.343, D + 0.002, 0.6755, 0.0895)]));
  kit.add(mats.black(), loft([seat(0.4235, 0.3425, D + 0.002, 0.675, 0.089), seat(0.4295, 0.3425, D + 0.002, 0.675, 0.089)]));
  kit.add(white, loft([seat(0.4285, 0.345, D - 0.004, 0.6765, 0.09), seat(0.43, 0.348, D - 0.006, 0.678, 0.0915), seat(0.439, 0.348, D - 0.006, 0.678, 0.0915), seat(0.443, 0.343, D - 0.003, 0.6755, 0.0895), seat(0.446, 0.327, D + 0.005, 0.667, 0.083), seat(0.4485, 0.24, D + 0.05, 0.62, 0.06)], 1));
  // Hinge: two covers on the deck behind the lid, joined by the pin
  for (const x of [-0.075, 0.075]) kit.add(white, slab(roundedRect(0.05, 0.026, 0.008), 0.022, 3), { p: [x, 0.408, 0.243], r: [-HALF, 0, 0] });
  kit.add(white, cyl(0.0065, 0.0065, 0.21, 10), { p: [0, 0.4265, 0.25], r: [0, 0, HALF] });
  return make(toiletMeta, kit, options);
} };

// ---------------------------------------------------------------- wall basin with tap and waste pipe
// Origin: rim height at the wall, centred.
const basinMeta = info('bathroomBasin', 'Small wall basin with tap', 0.45, 'Rim read as about 0.88 m in bathroom1 (2).', ['Room1/Bathroom1/bathroom1 (2).jpg']);
export const bathroomBasin = { meta: basinMeta, create(options = {}) {
  const kit = new Kit(), white = mats.sanitary(), chrome = mats.chrome();
  // Deep, nearly upright sides with a soft lower edge, then the inner bowl behind a thin rim. Flat tap deck at the wall.
  // The corners at the wall stay sharp, so the sides shade evenly right up to the tiles
  kit.add(white, loft([
    ring(-0.166, 0.29, 0.001, 0.19, 0.075, 0), ring(-0.16, 0.345, 0.001, 0.222, 0.09, 0), ring(-0.142, 0.385, 0.001, 0.253, 0.105, 0), ring(-0.1, 0.416, 0.001, 0.287, 0.118, 0), ring(-0.05, 0.438, 0.001, 0.318, 0.126, 0),
    ring(-0.01, 0.45, 0.001, 0.337, 0.13, 0), ring(-0.003, 0.449, 0.001, 0.336, 0.13, 0), ring(0, 0.441, 0.004, 0.331, 0.127, 0),
    ring(-0.001, 0.42, 0.1, 0.319, 0.118, 0.03), ring(-0.01, 0.408, 0.104, 0.312, 0.114, 0.035), ring(-0.06, 0.375, 0.112, 0.29, 0.108, 0.045), ring(-0.105, 0.315, 0.125, 0.258, 0.08, 0.055), ring(-0.128, 0.21, 0.145, 0.228, 0.04, 0.04), ring(-0.133, 0.09, 0.165, 0.21, 0.02, 0.02),
  ], 0.8));
  kit.add(chrome, lathe([[0.022, -0.004], [0.022, 0.001], [0.019, 0.004], [0.012, 0.003], [0, 0.003]], 18), { p: [0, -0.131, 0.186] });
  kit.add(chrome, cyl(0.0105, 0.0105, 0.004, 14), { p: [0, -0.034, 0.108], r: [HALF - 0.17, 0, 0] }); kit.add(mats.black(), cyl(0.007, 0.007, 0.005, 12), { p: [0, -0.034, 0.108], r: [HALF - 0.17, 0, 0] });
  // Pillar tap: round body on a foot ring, flat lever tilted up, slim level spout with a round nozzle at its end
  kit.add(chrome, lathe([[0, 0], [0.0255, 0], [0.0255, 0.005], [0.021, 0.009], [0.0185, 0.014], [0.0185, 0.092], [0.0174, 0.0935], [0.0174, 0.0955], [0.0185, 0.097], [0.0185, 0.116], [0.016, 0.121], [0, 0.122]], 18), { p: [0, 0, 0.052] });
  kit.add(chrome, slab(roundedRect(0.025, 0.098, 0.009), 0.0075, 3), { p: [0, 0.139, 0.077], r: [HALF - 0.36, 0, 0] });
  kit.add(chrome, rod([[0, 0.068, 0.058], [0, 0.078, 0.09], [0, 0.083, 0.13], [0, 0.081, 0.16]], 0.0088, 8, 10));
  kit.add(chrome, cyl(0.0125, 0.0125, 0.032, 14), { p: [0, 0.074, 0.166], r: [0.28, 0, 0] }); kit.add(mats.black(), cyl(0.0095, 0.0095, 0.002, 12), { p: [0, 0.0582, 0.1616], r: [0.28, 0, 0] });
  // Ribbed white waste pipe: straight down, then back to the wall. Braided hose and its angle valve
  kit.add(white, cyl(0.03, 0.028, 0.022, 14), { p: [0, -0.174, 0.176] });
  kit.add(white, ribbed([[0, -0.176, 0.176], [0, -0.225, 0.176], [-0.002, -0.262, 0.168], [-0.008, -0.3, 0.13], [-0.014, -0.335, 0.075], [-0.018, -0.36, 0.022], [-0.019, -0.366, 0]], 0.0238, 34, 10));
  kit.add(white, cyl(0.036, 0.036, 0.005, 16), { p: [-0.019, -0.366, 0.0025], r: out });
  kit.add(mats.hose(), rod([[-0.07, -0.155, 0.07], [-0.076, -0.25, 0.066], [-0.084, -0.35, 0.05], [-0.086, -0.392, 0.046]], 0.0068, 10, 7));
  const vx = -0.086, vy = -0.432;
  kit.add(chrome, lathe([[0, 0], [0.021, 0], [0.021, 0.003], [0.013, 0.008], [0.0115, 0.012], [0.0115, 0.062], [0, 0.063]], 14), { p: [vx, vy, 0], r: out });
  kit.add(chrome, cyl(0.0085, 0.0105, 0.034, 10), { p: [vx, vy + 0.024, 0.046] });
  kit.add(chrome, slab(roundedRect(0.021, 0.05, 0.005), 0.012, 2), { p: [vx, vy + 0.006, 0.09], r: [HALF, 0, 0] });
  return make(basinMeta, kit, options);
} };

// ---------------------------------------------------------------- mirror edge
// Origin: centre of the glass at the wall. The glass itself is a `mirror` panel in the floor data, so that it reflects.
// This is the dark backing and the pale cut edge that show at the side of the glass.
const mirrorMeta = info('bathroomMirror', 'Backing and glass edge of the frameless mirror', 0.46, 'Read off the tile rows in bathroom1 (2).', ['Room1/Bathroom1/bathroom1 (2).jpg']);
export const bathroomMirror = { meta: mirrorMeta, create(options = {}) {
  const kit = new Kit(), w = options.width ?? 0.42, h = options.height ?? 0.455;
  kit.add(mats.black(), box(w - 0.001, h - 0.001, 0.0065), { p: [0, 0, 0.0035] });
  kit.add(mats.dish(), box(w + 0.003, h + 0.003, 0.0045), { p: [0, 0, 0.0092] });
  return make(mirrorMeta, kit, options);
} };

// ---------------------------------------------------------------- light bar body
// Origin: centre of the back plate. The glowing strip is the `bar` light in the floor data, 0.023 to 0.041 off the wall.
const barMeta = info('bathroomMirrorLight', 'Body of the light bar above the mirror', 0.36, 'Read off bathroom1 (2).', ['Room1/Bathroom1/bathroom1 (2).jpg']);
export const bathroomMirrorLight = { meta: barMeta, create(options = {}) {
  const kit = new Kit(), L = options.length ?? 0.36, white = mats.white();
  kit.add(white, box(L - 0.01, 0.034, 0.024), { p: [0, 0, 0.0125] });
  for (const x of [-1, 1]) kit.add(white, slab(roundedRect(0.046, 0.038, 0.004), 0.011, 2), { p: [x * (L / 2 - 0.0055) - 0.0055, 0, 0.0235], r: [0, HALF, 0] });
  return make(barMeta, kit, options);
} };

// ---------------------------------------------------------------- rain shower on a straight arm
// Origin: centre of the wall flange.
const showerMeta = info('bathroomShower', 'Square rain shower on a wall arm', 0.7, 'Head worked out as 0.30 m in bathroom1 (4).', ['Room1/Bathroom1/bathroom1 (4).jpg', 'Room1/Bathroom1/bathroom1 (5).jpg']);
export const bathroomShower = { meta: showerMeta, create(options = {}) {
  const kit = new Kit(), chrome = mats.chrome(), S = options.head ?? 0.3, z = options.arm ?? 0.55;   // 0.2 m head on a 0.5 m arm upstairs
  kit.add(chrome, lathe([[0, 0], [0.034, 0], [0.034, 0.004], [0.027, 0.016], [0.018, 0.024], [0, 0.024]], 20), { r: out });
  kit.add(chrome, box(0.024, 0.024, z), { p: [0, 0, z / 2] });
  kit.add(chrome, cyl(0.014, 0.014, 0.022, 12), { p: [0, -0.02, z - 0.02] });
  kit.add(chrome, slab(roundedRect(S, S, 0.008), 0.007, 2), { p: [0, -0.03, z], r: [HALF, 0, 0] });
  const face = new THREE.PlaneGeometry(S - 0.006, S - 0.006);
  kit.add(mats.showerFace(), face, { p: [0, -0.0378, z], r: [HALF, 0, 0] });
  return make(showerMeta, kit, options);
} };

// ---------------------------------------------------------------- shower mixer with diverter, spout below
// Origin: centre of the mixer plate.
const mixerMeta = info('bathroomMixer', 'Wall mixer with diverter and bath spout', 0.45, 'Plate and spout heights read off bathroom1 (4).', ['Room1/Bathroom1/bathroom1 (4).jpg']);
export const bathroomMixer = { meta: mixerMeta, create(options = {}) {
  const kit = new Kit(), chrome = mats.chrome();
  kit.add(chrome, slab(roundedRect(0.122, 0.2, 0.005), 0.009, 3));
  // Diverter: a round knob between two upright fins
  kit.add(chrome, lathe([[0.0155, 0], [0.0155, 0.036], [0.013, 0.041], [0, 0.042]], 16), { p: [0, 0.058, 0.008], r: out });
  for (const x of [-0.0225, 0.0165]) kit.add(chrome, slab(roundedRect(0.036, 0.052, 0.006), 0.006, 2), { p: [x, 0.058, 0.0265], r: [0, HALF, 0] });
  // Round body with two joint rings, ending in the lever cap
  const y0 = -0.014;
  kit.add(chrome, lathe([[0.037, 0.008], [0.037, 0.044], [0.0345, 0.0455], [0.0345, 0.0485], [0.037, 0.05], [0.037, 0.071], [0.0352, 0.0722], [0.0352, 0.0745], [0.037, 0.0757], [0.037, 0.103], [0.034, 0.109], [0.026, 0.111], [0, 0.111]], 26), { p: [0, y0, 0], r: out });
  // Lever blade: starts at the cap front, thins out and sweeps back a little at the tip
  const s = new THREE.Shape(); s.moveTo(0.084, -0.012); s.lineTo(0.111, -0.012); s.quadraticCurveTo(0.112, -0.055, 0.106, -0.082); s.quadraticCurveTo(0.1, -0.106, 0.09, -0.122); s.lineTo(0.0866, -0.12); s.quadraticCurveTo(0.097, -0.09, 0.096, -0.062); s.quadraticCurveTo(0.094, -0.042, 0.084, -0.034); s.closePath();
  kit.add(chrome, slab(s, 0.042, 8), { p: [0.021, y0, 0], r: [0, -HALF, 0] });
  // Spout: square wall plate, round neck that is slimmest in the middle, open end
  const y = -0.325;
  kit.add(chrome, slab(roundedRect(0.082, 0.1, 0.004), 0.008, 2), { p: [0, y, 0] });
  kit.add(chrome, lathe([[0.029, 0], [0.026, 0.012], [0.0205, 0.045], [0.0195, 0.09], [0.0215, 0.125], [0.0245, 0.143], [0.0245, 0.157], [0.0225, 0.161], [0.0185, 0.161], [0.0175, 0.154], [0, 0.154]], 18), { p: [0, y, 0.007], r: [HALF + 0.07, 0, 0] });
  kit.add(mats.black(), new THREE.CircleGeometry(0.0172, 16), { p: [0, y - 0.0109, 0.1617], r: [0.07, 0, 0] });
  return make(mixerMeta, kit, options);
} };

// ---------------------------------------------------------------- exposed two-handle mixer of the upstairs bathrooms
// Origin: middle of the body, at the wall. A pipe climbs from the body and bends back into the wall for the shower.
const wallMixerMeta = info('bathroomWallMixer', 'Exposed wall mixer with two handles and riser pipe', 0.3, 'Set against the usual 0.15 m between the two wall connections.', ['Room2/room2 bathroom/room2 bathroom (2).jpg', 'Room2/room2 bathroom/room2 bathroom (4).jpg', 'Room3/room3 bathroom/room3 bathroom (3).jpg']);
export const bathroomWallMixer = { meta: wallMixerMeta, create(options = {}) {
  const kit = new Kit(), chrome = mats.chrome(), X = 0.075, Z = 0.068;
  for (const x of [-X, X]) {
    kit.add(chrome, lathe([[0.034, 0], [0.034, 0.003], [0.03, 0.013], [0.021, 0.027], [0.0155, 0.035], [0.0155, 0.098], [0.013, 0.102], [0, 0.102]], 20), { p: [x, 0, 0], r: out });
    // Handle: a flat blade across the front, bowed inwards, a little longer below than above
    const h = new THREE.Shape(); h.moveTo(0.1, -0.01); h.lineTo(0.106, 0.018); h.lineTo(0.112, 0.02); h.quadraticCurveTo(0.105, -0.018, 0.114, -0.056); h.lineTo(0.109, -0.058); h.quadraticCurveTo(0.099, -0.03, 0.1, -0.01);
    kit.add(chrome, slab(h, 0.036, 6), { p: [x + 0.018, 0, 0], r: [0, -HALF, 0] });
  }
  kit.add(chrome, cyl(0.0125, 0.0125, X * 2, 14), { p: [0, 0, Z], r: [0, 0, HALF] });
  // Middle block with the round diverter knob and its short lever
  kit.add(chrome, lathe([[0.017, -0.032], [0.019, -0.028], [0.019, 0.026], [0.0155, 0.031], [0, 0.031]], 18), { p: [0, 0, Z] });
  kit.add(chrome, lathe([[0.0165, 0], [0.0165, 0.044], [0.0145, 0.049], [0, 0.05]], 18), { p: [0, 0.002, Z], r: out });
  kit.add(chrome, slab(roundedRect(0.034, 0.013, 0.005), 0.006, 3), { p: [-0.016, 0.003, Z + 0.042] });
  // Riser: nut, pipe, bend, nut and wall plate
  kit.add(chrome, cyl(0.0145, 0.0145, 0.015, 6), { p: [0, 0.038, Z] });
  kit.add(chrome, rod([[0, 0.034, Z], [0, 0.1, Z], [0, 0.158, Z], [0, 0.184, Z - 0.008], [0, 0.197, Z - 0.028], [0, 0.2, 0.004]], 0.0085, 26, 10));
  kit.add(chrome, cyl(0.0145, 0.0145, 0.013, 6), { p: [0, 0.2, 0.021], r: out });
  kit.add(chrome, lathe([[0.037, 0], [0.037, 0.003], [0.032, 0.008], [0.018, 0.013], [0, 0.013]], 22), { p: [0, 0.2, 0], r: out });
  // Flat spout, bending down to a small nozzle
  const s = new THREE.Shape(); s.moveTo(0.066, -0.012); s.quadraticCurveTo(0.14, -0.008, 0.204, -0.036); s.lineTo(0.212, -0.046); s.lineTo(0.206, -0.057); s.lineTo(0.189, -0.056); s.quadraticCurveTo(0.13, -0.034, 0.066, -0.035); s.closePath();
  kit.add(chrome, slab(s, 0.031, 8), { p: [0.0155, 0, 0], r: [0, -HALF, 0] });
  kit.add(chrome, cyl(0.009, 0.009, 0.014, 12), { p: [0, -0.061, 0.197] });
  return make(wallMixerMeta, kit, options);
} };

// ---------------------------------------------------------------- capped water outlet, for a heater that is not fitted
const outletMeta = info('bathroomOutlet', 'Capped water outlet', 0.056, 'Two of them sit above the mirror in room2 bathroom (2).', ['Room2/room2 bathroom/room2 bathroom (2).jpg']);
export const bathroomOutlet = { meta: outletMeta, create(options = {}) {
  const kit = new Kit();
  kit.add(mats.chrome(), lathe([[0.028, 0], [0.028, 0.002], [0.023, 0.006], [0.012, 0.008], [0.0105, 0.01], [0.0105, 0.026], [0.009, 0.029], [0, 0.029]], 18), { r: out });
  return make(outletMeta, kit, options);
} };

// ---------------------------------------------------------------- hand spray (health faucet) with hose and valve
// Origin: the spray holder. The valve sits 0.115 to the right (+X) and 0.33 lower.
const sprayMeta = info('bathroomSpray', 'Hand spray with hose and angle valve', 0.75, 'Positions read off bathroom1 (4).', ['Room1/Bathroom1/bathroom1 (4).jpg']);
export const bathroomSpray = { meta: sprayMeta, create(options = {}) {
  const kit = new Kit(), chrome = mats.chrome(), vx = 0.115, vy = -0.33;
  kit.add(chrome, cyl(0.017, 0.017, 0.006, 14), { p: [0, 0, 0.003], r: out }); kit.add(chrome, box(0.02, 0.022, 0.03), { p: [0, 0, 0.019] });
  kit.add(chrome, cyl(0.011, 0.0085, 0.085, 12), { p: [0, -0.016, 0.04] }); kit.add(chrome, cyl(0.0155, 0.0125, 0.028, 14), { p: [0, 0.036, 0.047], r: [1.15, 0, 0] });
  kit.add(chrome, box(0.007, 0.042, 0.006), { p: [0, 0.004, 0.054], r: [0.16, 0, 0] });
  kit.add(mats.hose(), rod([[0, -0.056, 0.04], [-0.006, -0.2, 0.045], [-0.02, -0.42, 0.055], [-0.012, -0.64, 0.06], [0.04, -0.72, 0.06], [0.095, -0.64, 0.055], [vx, -0.48, 0.048], [vx, vy - 0.03, 0.042]], 0.0055, 34, 6));
  kit.add(chrome, cyl(0.018, 0.018, 0.005, 14), { p: [vx, vy + 0.02, 0.0025], r: out }); kit.add(chrome, cyl(0.009, 0.009, 0.042, 10), { p: [vx, vy + 0.02, 0.023], r: out });
  kit.add(chrome, cyl(0.0095, 0.0095, 0.062, 10), { p: [vx, vy, 0.042] }); kit.add(chrome, cyl(0.0075, 0.0075, 0.024, 8), { p: [vx - 0.017, vy + 0.004, 0.042], r: across }); kit.add(chrome, cyl(0.0115, 0.0115, 0.014, 10), { p: [vx - 0.034, vy + 0.004, 0.042], r: across });
  return make(sprayMeta, kit, options);
} };

// ---------------------------------------------------------------- exhaust fan grille
// Origin: centre of the plate at the wall. Daylight shows through the rings, as in the photos.
const fanMeta = info('bathroomFan', 'Exhaust fan grille', 0.17, 'Read off bathroom1 (4).', ['Room1/Bathroom1/bathroom1 (4).jpg']);
export const bathroomFan = { meta: fanMeta, create(options = {}) {
  const kit = new Kit(), S = options.size ?? 0.17, R = S * 0.42;
  kit.add(mats.white(), slab(roundedRect(S, S, S * 0.05), 0.012, 3));
  kit.add(mats.daylight(), new THREE.CircleGeometry(R, 28), { p: [0, 0, 0.0128] });
  const bar = mats.grille();
  for (const r of [1, 0.84, 0.69, 0.54]) kit.add(bar, new THREE.RingGeometry(R * r - 0.0032, R * r, 28), { p: [0, 0, 0.0142] });
  kit.add(mats.white(), new THREE.CircleGeometry(R * 0.4, 20), { p: [0, 0, 0.0146] });
  for (const a of [0, HALF]) kit.add(bar, box(R * 2, 0.0022, 0.001), { p: [0, 0, 0.0141], r: [0, 0, a] });
  return make(fanMeta, kit, options);
} };

// ---------------------------------------------------------------- soap dish
// Origin: centre of the wall disc.
const soapMeta = info('bathroomSoapDish', 'Soap dish', 0.13, 'Read off bathroom1 (2).', ['Room1/Bathroom1/bathroom1 (2).jpg']);
export const bathroomSoapDish = { meta: soapMeta, create(options = {}) {
  const kit = new Kit(), chrome = mats.chrome();
  kit.add(chrome, lathe([[0, 0], [0.026, 0], [0.026, 0.006], [0.019, 0.014], [0.012, 0.03], [0, 0.031]], 18), { r: out });
  kit.add(mats.dish(), lathe([[0, -0.003], [0.04, -0.001], [0.058, 0.008], [0.064, 0.017], [0.061, 0.017], [0.052, 0.008], [0.036, 0.004], [0, 0.003]], 22), { p: [0, -0.008, 0.078], s: [1, 1, 0.8] });
  return make(soapMeta, kit, options);
} };

export const bathroomModels = [bathroomTowelRack, bathroomToilet, bathroomBasin, bathroomMirror, bathroomMirrorLight, bathroomShower, bathroomMixer, bathroomWallMixer, bathroomOutlet, bathroomSpray, bathroomFan, bathroomSoapDish];
