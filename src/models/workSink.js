// Work area sink, drawn after Work area (5) and (6): a square steel bowl let into the stone counter, a hanging tray with black grips over
// its right half, two wall taps, and the hose and pipe below. Units are metres; the sizes were solved from photo (6) against the counter.
// +Z points out of the wall, +Y is up and +X is to the right for someone who faces the wall.
// Origin: top of the counter at the wall, in the middle of the sink. The counter needs a hole of x -0.207 to 0.207 and z 0.063 to 0.454.
import * as THREE from 'three';
import { Kit, box, canvasTexture, cyl, finish, lathe, mats, once, rod, roundedRect, seeded, slab } from './_shared.js';

const HALF = Math.PI / 2, up = [-HALF, 0, 0], out = [HALF, 0, 0];
const mat = (key, o) => once(`mat:${key}`, () => new THREE.MeshStandardMaterial({ name: key, ...(typeof o === 'function' ? o() : o) }));
const brushed = () => canvasTexture('workSteel', 256, 256, (c, w, h) => { const rnd = seeded(5); c.fillStyle = '#c6c5c1'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,252,.07)' : 'rgba(60,58,54,.07)'; c.fillRect(rnd() * w - 40, Math.floor(rnd() * h), 30 + rnd() * 160, 1); } }, { repeat: [5, 7] });
const M = {
  // Brushed steel: fine lines that run level around the bowl
  steel: () => mat('workSteel', () => ({ color: 0xc4c4c2, roughness: 0.36, metalness: 0.85, map: brushed() })),
  bowl: () => mat('workBowl', () => ({ color: 0x74767a, roughness: 0.34, metalness: 0.8, map: brushed() })),   // the deep bowl is much darker than its rim
  dark: () => mat('workRubber', { color: 0x191b1e, roughness: 0.5, metalness: 0.05 }),
  hose: () => mat('workHose', { color: 0x2b2e30, roughness: 0.55, metalness: 0.05 }),
  // Old grey pipe with splashes of cement
  pipe: () => mat('workPipe', () => ({ roughness: 0.75, map: canvasTexture('workPipe', 128, 128, (c, w, h) => { const rnd = seeded(9); c.fillStyle = '#a5a49c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.fillStyle = ['rgba(222,220,210,.5)', 'rgba(96,94,84,.4)', 'rgba(120,122,98,.35)'][i % 3]; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 3, 3 + rnd() * 11, (rnd() - 0.5) * 0.5, 0, 7); c.fill(); } }) })),
};
// Flat ring that lies level, its top at y = 0
const ring = (w, h, r, iw, ih, ir, depth) => { const s = roundedRect(w, h, r); s.holes.push(roundedRect(iw, ih, ir)); return slab(s, depth, 3); };

export const meta = {
  id: 'workSink', folder: null, name: 'Steel sink of the work area with two wall taps', kind: 'fitting', mount: 'wall', origin: 'See the comment above.', label: null,
  realSizeMetres: null, estimatedSizeMetres: 1.0, metresPerBuildUnit: 1, estimateBasis: 'Solved from Work area (6) with the counter 2.07 m long.', sourcePhotos: ['Hall1/Work area/work area (6).jpg', 'Hall1/Work area/work area (5).jpg'], options: {}, placement: [],
};

export function create(options = {}) {
  const kit = new Kit(), S = M.steel(), D = M.dark(), V = M.bowl(), C = mats.chrome();
  const W = 0.43, L = 0.407, cz = 0.2585, iw = 0.386, il = 0.363, deep = 0.21;
  // Dark joint around the rim, the flat rim, the bowl with tight corners, and its floor
  kit.add(D, ring(W + 0.007, L + 0.007, 0.004, W - 0.01, L - 0.01, 0.003, 0.0008), { p: [0, 0, cz], r: up });
  kit.add(S, ring(W, L, 0.003, iw, il, 0.012, 0.002), { p: [0, 0, cz], r: up });
  kit.add(V, ring(iw + 0.005, il + 0.005, 0.0145, iw, il, 0.012, deep), { p: [0, -deep, cz], r: up });
  kit.add(V, slab(roundedRect(iw + 0.004, il + 0.004, 0.014), 0.003, 3), { p: [0, -deep - 0.001, cz], r: up });
  // Waste in the middle of the floor, its nut below
  kit.add(S, lathe([[0.056, 0], [0.056, 0.002], [0.05, 0.003], [0.043, 0.0005]], 24), { p: [0, -deep + 0.002, cz] }); kit.add(D, cyl(0.043, 0.043, 0.001, 24), { p: [0, -deep + 0.0025, cz] });
  kit.add(D, cyl(0.034, 0.028, 0.04, 18), { p: [0, -deep - 0.02, cz] });

  // Tray over the right half: sloping sides, a rim, a floor with two rows of slots, and a black grip on the rim at either end
  const x0 = 0.014, x1 = 0.199, tx = (x0 + x1) / 2, tw = x1 - x0, tl = il - 0.004, td = 0.05, y = 0.004, k = 0.006;
  kit.add(S, ring(tw, tl, 0.004, tw - 0.02, tl - 0.006, 0.004, 0.0015), { p: [tx, y, cz], r: up });
  const side = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d, ...a, ...b, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 0.3, 0, 0.3, 0, 0, 1, 0, 1, 0.3, 0, 0.3], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 6, 5, 4, 7, 6, 4]); const n = new THREE.Vector3().subVectors(new THREE.Vector3(...b), new THREE.Vector3(...a)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...d), new THREE.Vector3(...a))).normalize(); g.setAttribute('normal', new THREE.Float32BufferAttribute([...Array(4).fill([n.x, n.y, n.z]).flat(), ...Array(4).fill([-n.x, -n.y, -n.z]).flat()], 3)); return g; };
  const hx = tw / 2 - 0.01, hz = tl / 2 - 0.003, P = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  P.forEach(([a, b], i) => { const [c, d] = P[(i + 1) % 4], at = (sx, sz, q, h) => [tx + sx * (hx - q), h, cz + sz * (hz - q)]; kit.add(S, side(at(a, b, k, y - td), at(c, d, k, y - td), at(c, d, 0, y + 0.001), at(a, b, 0, y + 0.001))); });
  const fy = y - td; kit.add(S, box(2 * (hx - k), 0.0015, 2 * (hz - k)), { p: [tx, fy, cz] });
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) kit.add(D, new THREE.PlaneGeometry(0.05, 0.0035), { p: [tx + s * 0.037, fy + 0.0014, cz + (i - 3.5) * 0.04], r: up });
  for (const z of [cz - L / 2 + 0.012, cz + L / 2 - 0.012]) { const g = slab(roundedRect(0.021, 0.013, 0.004), tw + 0.006, 3); g.rotateY(HALF); kit.add(D, g, { p: [x0 - 0.002, 0.0092, z] }); }
  // Steel strainer with its rubber ring, resting in the tray
  const q = [0.13, fy + 0.0008, 0.31];
  kit.add(D, lathe([[0, 0], [0.034, 0], [0.036, 0.009], [0, 0.009]], 20), { p: q });
  kit.add(S, lathe([[0.044, 0.011], [0.0455, 0.0125], [0.044, 0.0145], [0.036, 0.0135], [0.03, 0.0095], [0.012, 0.0095], [0.008, 0.012], [0.0075, 0.02], [0.0105, 0.022], [0.0105, 0.026], [0, 0.0275]], 24), { p: q });
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; kit.add(D, cyl(0.0032, 0.0032, 0.0008, 8), { p: [q[0] + 0.022 * Math.cos(a), q[1] + 0.0101, q[2] + 0.022 * Math.sin(a)] }); }

  // Two taps on the marble: round cover, body, flat spout with an angled nozzle, square stem and a flat lever
  for (const x of [-0.059, 0.08]) {
    const at = (Y, z, r = [0, 0, 0]) => ({ p: [x, 0.175 + Y, z], r });
    kit.add(C, lathe([[0.0285, 0], [0.0285, 0.002], [0.026, 0.0065], [0.019, 0.0115], [0.0115, 0.014]], 28), at(0, 0.0121, out));
    kit.add(C, cyl(0.0105, 0.0105, 0.05, 18, true), at(0, 0.046, out)); kit.add(C, cyl(0.0135, 0.0135, 0.03, 20), at(0, 0.071, out));
    kit.add(C, cyl(0.0125, 0.0135, 0.024, 20), at(0.008, 0.072)); kit.add(C, slab(roundedRect(0.021, 0.023, 0.005), 0.034, 3), at(0.018, 0.072, up));
    // Lever, thicker towards the wall, its edge falling at the front
    { const s = new THREE.Shape([[0.047, 0.05], [0.047, 0.056], [0.058, 0.0595], [0.092, 0.0595], [0.108, 0.057], [0.108, 0.0545], [0.092, 0.0535], [0.062, 0.05]].map(([a, b]) => new THREE.Vector2(-a, b))), g = slab(s, 0.034, 1); g.rotateY(HALF); g.translate(-0.017, 0, 0); kit.add(C, g, at(0, 0)); }
    // Spout: a flat bar that narrows, seen from the side it bends down at the end
    { const s = new THREE.Shape(); s.moveTo(-0.076, 0.0095); s.quadraticCurveTo(-0.1, 0.0075, -0.14, 0.0085); s.quadraticCurveTo(-0.158, 0.008, -0.16, -0.003); s.lineTo(-0.143, -0.0055); s.quadraticCurveTo(-0.11, -0.004, -0.076, -0.0095); s.closePath(); const g = slab(s, 0.021, 5); g.rotateY(HALF); g.translate(-0.0105, 0, 0); kit.add(C, g, at(0, 0)); }
    kit.add(C, cyl(0.0095, 0.0085, 0.013, 14), at(-0.009, 0.152, [-0.22, 0, 0])); kit.add(D, cyl(0.0066, 0.0066, 0.0006, 12), at(-0.0157, 0.1535, [-0.22, 0, 0]));
  }

  // Black hose from the waste, back and down into the open grey pipe that stands on the floor (0.79 m below the counter top)
  kit.add(M.hose(), rod([[0, -0.24, cz], [0, -0.3, cz - 0.006], [0.004, -0.37, cz - 0.04], [0.009, -0.455, cz - 0.09], [0.011, -0.525, cz - 0.108], [0.011, -0.6, cz - 0.108]], 0.0225, 24, 14));
  const pz = cz - 0.108; kit.add(M.pipe(), cyl(0.032, 0.032, 0.235, 20, true), { p: [0.011, -0.6725, pz] }); kit.add(M.pipe(), lathe([[0.032, 0], [0.0285, 0], [0.0285, -0.03]], 20), { p: [0.011, -0.555, pz] }); kit.add(D, cyl(0.0285, 0.0285, 0.001, 18), { p: [0.011, -0.582, pz] });

  const model = new THREE.Group(); model.add(kit.build()); return finish(meta, model, options);
}
