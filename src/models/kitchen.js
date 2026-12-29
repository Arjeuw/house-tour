// Kitchen fittings, drawn after Hall1/hall1 kichen area (2), (3), (4), (6), Kichen sink, 3-burner build-in glass gas hob and
// Wall-mounted kitchen chimney (1), (2), (3). Units are metres; every size is an estimate read off those photos.
// +Z points out of the wall, +Y is up and +X is to the right for someone who faces the wall. Stickers and the plastic wrap are left out.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, box, canvasTexture, cyl, finish, lathe, mats, once, rod, roundedRect, slab } from './_shared.js';
import { ribbed } from './bathroom.js';

const HALF = Math.PI / 2, up = [-HALF, 0, 0], out = [HALF, 0, 0], across = [0, 0, HALF];
const info = (id, name, size, estimateBasis, sourcePhotos) => ({
  id, folder: null, name, kind: 'fitting', mount: 'wall', origin: 'See the comment above the model.', label: null,
  realSizeMetres: null, estimatedSizeMetres: size, metresPerBuildUnit: 1, estimateBasis, sourcePhotos, options: {}, placement: [],
});
const make = (meta, kit, options) => { const model = new THREE.Group(); model.add(kit.build()); return finish(meta, model, options); };
const mat = (key, o) => once(`mat:${key}`, () => new THREE.MeshStandardMaterial({ name: key, ...(typeof o === 'function' ? o() : o) }));
const K = {
  sink: () => mat('sinkBlack', { color: 0x1b1a1a, roughness: 0.36, metalness: 0.35 }),
  gun: () => mat('gunmetal', { color: 0x47433f, roughness: 0.3, metalness: 0.75 }),
  matt: () => mat('mattBlack', { color: 0x161616, roughness: 0.5, metalness: 0.1 }),
  knurl: () => mat('knurl', () => ({ roughness: 0.45, metalness: 0.5, color: 0xffffff, map: canvasTexture('knurl', 128, 32, (c, w, h) => { c.fillStyle = '#4a4745'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7d7975'; c.lineWidth = 1; for (let i = -8; i < 40; i++) { c.beginPath(); c.moveTo(i * 4, 0); c.lineTo(i * 4 + h, h); c.moveTo(i * 4 + h, 0); c.lineTo(i * 4, h); c.stroke(); } }, { repeat: [2, 1] }) })),
  board: () => mat('chopBoard', () => ({ roughness: 0.6, map: canvasTexture('chopBoard', 128, 256, (c, w, h) => { c.fillStyle = '#c99570'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(235,190,150,.12)' : 'rgba(140,90,58,.12)'; c.fillRect((i * 37) % w, 0, 1 + (i % 4), h); } }) })),
  strip: () => mat('sinkOutlet', () => ({ roughness: 0.4, map: canvasTexture('sinkOutlet', 256, 24, (c, w, h) => { c.fillStyle = '#121212'; c.fillRect(0, 0, w, h); c.fillStyle = '#d4d6c9'; for (let j = 0; j < 3; j++) for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(6 + i * 9.7 + (j % 2) * 4.8, 5 + j * 7, 2.7, 0, 7); c.fill(); } }) })),
  glass: () => mat('hobGlass', { color: 0x070707, roughness: 0.1, metalness: 0, envMapIntensity: 0.45 }),
  edge: () => mat('hobEdge', { color: 0x77797a, roughness: 0.3, metalness: 0.4 }),
  iron: () => mat('castIron', { color: 0x3a3a3b, roughness: 0.62, metalness: 0.25 }),
  bright: () => mat('hobSteel', { color: 0x96938e, roughness: 0.24, metalness: 0.9 }),
  hood: () => mat('hoodBlack', { color: 0x202124, roughness: 0.55, metalness: 0.15 }),
  panel: () => mat('hoodPanel', { color: 0x0b0b0d, roughness: 0.08, metalness: 0.1 }),
  // One rib of the foil: a bright ridge, fine lines and a dark groove. The pattern runs along the duct.
  duct: () => mat('ductFoil', () => ({ roughness: 0.3, metalness: 0.55, map: canvasTexture('ductFoil', 32, 8, (c, w, h) => { for (let x = 0; x < w; x++) { const t = x / w, v = t < 0.2 ? 235 : t > 0.86 ? 70 : 150 + (x % 3) * 22; c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect(x, 0, 1, h); } }, { repeat: [26, 1] }) })),
  bars: () => mat('kitchenBars', { color: 0x85888b, roughness: 0.25, metalness: 0.85 }),
  teak: () => once('mat:kitchenTeak', () => { const m = mats.teak().clone(); m.name = 'kitchenTeak'; m.color.setRGB(1.3, 1.6, 1.6); return m; }),
  plaster: () => mat('cowlPlaster', { color: 0xeee9de, roughness: 0.8 }),
  hollow: () => mat('cowlHollow', { color: 0x1a1918, roughness: 0.9, side: THREE.DoubleSide }),
  signs: () => once('mat:hoodSigns', () => new THREE.MeshBasicMaterial({ name: 'hoodSigns', transparent: true, map: canvasTexture('hoodSigns', 512, 40, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = c.strokeStyle = '#d8dadd'; c.font = 'bold 20px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 2;
    c.fillText('S', 20, 20); c.fillText('+', 100, 20); c.fillText('−', 162, 20); c.fillText('S', 492, 20);
    c.globalAlpha = 0.3; c.fillRect(44, 4, 28, 32); c.fillRect(440, 4, 28, 32); c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(222 + 5 * Math.cos(i * HALF), 20 + 5 * Math.sin(i * HALF), 6, 3, i * HALF + 0.6, 0, 7); c.fill(); }
    c.fillStyle = '#f4f2dc'; c.font = 'bold 34px Arial'; c.fillText('8', 270, 21); c.fillStyle = '#d8dadd';
    c.beginPath(); c.arc(318, 17, 5, 0, 7); c.stroke(); c.fillRect(315, 24, 6, 4); c.beginPath(); c.arc(366, 20, 7, 2.4, 7); c.stroke(); c.beginPath(); c.arc(414, 21, 8, -1, 4.2); c.stroke(); c.fillRect(413, 9, 2, 10);
  }) })),
};

// ---------------------------------------------------------------- window over the counter
// Origin: middle of the window, frame front at z = 0. Four fixed teak shutters with striped glass behind three bars each.
const windowMeta = info('kitchenWindow', 'Low kitchen window with four teak shutters', 1.95, 'Read off hall1 kichen area (4) and (6), 536 px to the metre.', ['Hall1/hall1 kichen area/hall1 kichen area (4).jpg', 'Hall1/hall1 kichen area/hall1 kichen area (6).jpg']);
export const kitchenWindow = { meta: windowMeta, create(options = {}) {
  const kit = new Kit(), W = 1.95, H = 0.5, n = 4, side = 0.062, mull = 0.062, bot = 0.064, top = 0.03, w = (W - 2 * side - (n - 1) * mull) / n, white = mats.white(), teak = K.teak(), steel = K.bars(), D = 0.085;
  const y0 = -H / 2 + bot, y1 = H / 2 - top, h = y1 - y0, cy = (y0 + y1) / 2;
  const glass = once('mat:kitchenStripes', () => { const map = canvasTexture('kitchenStripes', 16, 512, (c, a, b) => { c.fillStyle = 'rgba(120,140,140,0.28)'; c.fillRect(0, 0, a, b); c.fillStyle = 'rgba(232,238,242,0.96)'; for (let i = 0; i < 15; i++) c.fillRect(0, ((i + 0.2) / 15) * b, a, (b / 15) * 0.58); }); return new THREE.MeshStandardMaterial({ name: 'kitchenStripes', map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.18, transparent: true, roughness: 0.35, side: THREE.DoubleSide }); });
  kit.add(white, box(W, bot, D), { p: [0, -H / 2 + bot / 2, -D / 2] }); kit.add(white, box(W, top, D), { p: [0, H / 2 - top / 2, -D / 2] });
  for (let i = 0; i <= n; i++) { const t = i % n ? mull : side, x = i === 0 ? -W / 2 + side / 2 : i === n ? W / 2 - side / 2 : -W / 2 + side + i * w + (i - 0.5) * mull; kit.add(white, box(t, h, D), { p: [x, cy, -D / 2] }); }
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + side + w / 2 + i * (w + mull), z = -0.055, t = 0.028, st = 0.066, gw = w - 2 * st, rt = 0.07, rb = 0.066;
    for (const s of [-1, 1]) kit.add(teak, box(st, h, t), { p: [x + (s * (w - st)) / 2, cy, z] });
    kit.add(teak, turn(box(gw, rt, t)), { p: [x, y1 - rt / 2, z] }); kit.add(teak, turn(box(gw, rb, t)), { p: [x, y0 + rb / 2, z] });
    // Small rounded bead around the glass, wooden pins in the corners
    for (const s of [-1, 1]) kit.add(teak, box(0.007, h - rt - rb, 0.008), { p: [x + s * (gw / 2 - 0.0035), (y0 + rb + y1 - rt) / 2, z + 0.005] });
    kit.add(glass, new THREE.PlaneGeometry(gw, h - rt - rb), { p: [x, (y0 + rb + y1 - rt) / 2, z] });
    for (const sx of [-1, 1]) for (const [px, py] of [[0.034, 0.02], [0.034, 0.045]]) { kit.add(mats.iron(), box(0.006, 0.006, 0.001), { p: [x + sx * (w / 2 - px), y1 - py, z + t / 2 + 0.0004] }); kit.add(mats.iron(), box(0.006, 0.006, 0.001), { p: [x + sx * (w / 2 - px), y0 + py, z + t / 2 + 0.0004] }); }
    for (const f of [0.264, 0.513, 0.756]) kit.add(steel, cyl(0.0095, 0.0095, w + 0.004, 12, true), { p: [x, y1 - f * h, -0.018], r: across });
    // Hook of the shutter resting on the frame, and the catch on its stile
    const dir = i === 0 ? -1 : 1, hx = x + (i === 0 ? -0.03 : i === 1 ? -0.13 : i === 2 ? 0.11 : 0.09);
    kit.add(steel, rod(i === 3 ? [[hx + 0.02, y0 + 0.012, -0.036], [hx + 0.01, y0 + 0.004, -0.03], [hx - 0.09, y0 + 0.004, -0.02], [hx - 0.1, y0 + 0.004, -0.014]] : [[hx, y0 + 0.014, -0.038], [hx + dir * 0.012, y0 + 0.006, -0.02], [hx + dir * 0.05, y0 - 0.022, 0.006], [hx + dir * 0.052, y0 - 0.031, 0.01], [hx + dir * 0.042, y0 - 0.031, 0.01]], 0.0022, 12, 5));
    const cx = x + (i < 2 ? 1 : -1) * (w / 2 - 0.02); kit.add(steel, rod([[cx - 0.012, cy - 0.03, -0.038], [cx, cy - 0.036, -0.03], [cx + 0.011, cy - 0.044, -0.036]], 0.0026, 8, 5));
  }
  return make(windowMeta, kit, options);
} };
function turn(g) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); return g; }

// ---------------------------------------------------------------- sink with both taps
// Origin: top of the counter at the wall, in the middle of the sink. The counter needs a hole from SINK.x0 to SINK.x1 and SINK.z0 to SINK.z1.
const sinkMeta = info('kitchenSink', 'Black sink with pull-out tap, water tap and chopping board', 0.73, 'Widths read off Kichen sink.jpg between the corner and the window frame.', ['Hall1/hall1 kichen area/Kichen sink/Kichen sink.jpg', 'Hall1/hall1 kichen area/hall1 kichen area (4).jpg']);
export const kitchenSink = { meta: sinkMeta, create(options = {}) {
  const kit = new Kit(), S = K.sink(), M = K.matt(), G = K.gun(), T = 0.004, x0 = -0.365, x1 = 0.365, z0 = 0.045, z1 = 0.505, ix0 = -0.327, ix1 = 0.327, iz0 = 0.132, iz1 = 0.472, deep = 0.205;
  const flat = (a, b, c, d) => kit.add(S, box(b - a, T, d - c), { p: [(a + b) / 2, T / 2, (c + d) / 2] });
  flat(x0, x1, z0, iz0); flat(x0, x1, iz1, z1); flat(x0, ix0, iz0, iz1); flat(ix1, x1, iz0, iz1);
  // Basin: thin walls and a floor, with a step along the back that carries the boards, and the waste
  for (const [a, b, c, d] of [[ix0 - 0.004, ix0, iz0, iz1], [ix1, ix1 + 0.004, iz0, iz1], [ix0 - 0.004, ix1 + 0.004, iz0 - 0.004, iz0], [ix0 - 0.004, ix1 + 0.004, iz1, iz1 + 0.004]]) kit.add(S, box(b - a, deep, d - c), { p: [(a + b) / 2, -deep / 2 + 0.001, (c + d) / 2] });
  kit.add(S, box(ix1 - ix0 + 0.008, 0.004, iz1 - iz0 + 0.008), { p: [0, -deep, (iz0 + iz1) / 2] });
  for (const z of [iz0 + 0.006, iz1 - 0.006]) kit.add(S, box(ix1 - ix0, 0.004, 0.012), { p: [0, -0.034, z] });
  kit.add(G, lathe([[0, 0], [0.04, 0], [0.045, 0.002], [0.045, 0.004], [0.038, 0.004], [0.034, 0.002], [0, 0.002]], 20), { p: [-0.02, -deep + 0.002, 0.25] });
  // Black tray that hangs in the right half
  const tx = 0.205, tw = 0.225, tz = (iz0 + iz1) / 2, td = iz1 - iz0 - 0.012;
  kit.add(M, box(tw, 0.004, td), { p: [tx, -0.125, tz] }); for (const s of [-1, 1]) { kit.add(M, box(0.004, 0.1, td), { p: [tx + (s * tw) / 2, -0.076, tz] }); kit.add(M, box(tw, 0.1, 0.004), { p: [tx, -0.076, tz + (s * (td - 0.004)) / 2] }); }
  // Chopping board over the left half
  kit.add(K.board(), slab(roundedRect(0.243, 0.36, 0.008), 0.02, 3), { p: [-0.219, T + 0.0005, 0.307], r: up });
  // Raised ledge with the outlet strip below the tap
  kit.add(S, box(0.222, 0.026, 0.068), { p: [0.159, T + 0.001, 0.104] }); kit.add(K.strip(), new THREE.PlaneGeometry(0.19, 0.0165), { p: [0.159, T, 0.1384] });
  // Pull-out tap: tall bow towards the user, a hose sleeve and the spray head with two buttons
  const bx = 0.087, bz = 0.098, a = -0.2, R = 0.082, y0 = 0.018, yb = 0.303, dx = Math.sin(a), dz = Math.cos(a), arc = [];
  for (let i = 0; i <= 14; i++) { const q = Math.PI * (1 - i / 14); arc.push([bx + dx * (R + R * Math.cos(q)), yb + R * Math.sin(q), bz + dz * (R + R * Math.cos(q))]); }
  const ex = bx + dx * 2 * R, ez = bz + dz * 2 * R;
  kit.add(G, cyl(0.0135, 0.0135, yb - y0, 18, true), { p: [bx, (y0 + yb) / 2, bz] }); kit.add(G, rod(arc, 0.0135, 30, 18));
  kit.add(G, cyl(0.0135, 0.0135, 0.026, 18, true), { p: [ex, yb - 0.013, ez] });
  kit.add(G, lathe([[0, 0.0], [0.027, 0], [0.0295, 0.002], [0.0288, 0.018], [0.024, 0.05], [0.0185, 0.082], [0.016, 0.108], [0.0152, 0.115], [0, 0.115]], 22), { p: [ex, yb - 0.143, ez] });
  kit.add(M, cyl(0.0157, 0.0157, 0.0015, 18), { p: [ex, yb - 0.0272, ez] }); kit.add(M, cyl(0.022, 0.022, 0.001, 18), { p: [ex, yb - 0.1434, ez] });
  const bt = new THREE.Vector3(dx, 0, dz), at = (r, y) => [ex + bt.x * r, y, ez + bt.z * r];
  kit.add(M, cyl(0.0062, 0.0062, 0.008, 12), { p: at(0.0175, yb - 0.058), r: [HALF - 0.12, 0, -a] }); kit.add(M, slab(roundedRect(0.0125, 0.032, 0.006), 0.006, 4), { p: at(0.0205, yb - 0.088), r: [-0.13, a, 0] });
  // Knurled control knob
  kit.add(K.knurl(), cyl(0.0225, 0.0225, 0.043, 28), { p: [0.231, T + 0.041, 0.1] }); kit.add(G, cyl(0.0215, 0.0225, 0.002, 28), { p: [0.231, T + 0.0635, 0.1] }); kit.add(M, cyl(0.0205, 0.0205, 0.01, 24), { p: [0.231, T + 0.0165, 0.1] });
  // Thin tap for drinking water, bowed to the left, with a side handle
  const px = 0.32, pz = 0.09, r = 0.034, py = 0.226, bow = []; for (let i = 0; i <= 12; i++) { const q = i / 12 * 2.85; bow.push([px - r + r * Math.cos(q), py + r * 1.15 * Math.sin(q), pz + 0.012 * (1 - Math.cos(q)) / 2]); }
  kit.add(M, cyl(0.021, 0.0215, 0.007, 22), { p: [px, T + 0.0035, pz] }); kit.add(M, cyl(0.0135, 0.0135, 0.058, 18), { p: [px, T + 0.035, pz] }); kit.add(M, cyl(0.0052, 0.0052, py - 0.05, 10, true), { p: [px, (py + 0.05) / 2 + 0.002, pz] });
  kit.add(M, rod(bow, 0.0052, 20, 10)); { const e = bow[12], d = bow[11], v = [e[0] - d[0], e[1] - d[1], e[2] - d[2]], l = Math.hypot(...v); kit.add(M, rod([e, [e[0] + (v[0] / l) * 0.03, e[1] + (v[1] / l) * 0.03, e[2] + (v[2] / l) * 0.03]], 0.0056, 2, 10)); }
  kit.add(M, cyl(0.0145, 0.0145, 0.03, 18), { p: [px - 0.007, T + 0.026, pz + 0.014], r: out }); kit.add(M, cyl(0.0035, 0.0035, 0.045, 8), { p: [px - 0.017, T + 0.055, pz + 0.018] });
  // Soap dispenser on the left
  kit.add(M, lathe([[0, 0], [0.0195, 0], [0.0195, 0.003], [0.012, 0.0045], [0.011, 0.02], [0.0125, 0.021], [0.0145, 0.023], [0.0145, 0.052], [0.013, 0.054], [0, 0.054]], 20), { p: [-0.302, T, 0.085] }); kit.add(M, rod([[-0.302, 0.05, 0.095], [-0.306, 0.049, 0.112], [-0.309, 0.03, 0.122]], 0.0038, 8, 8));
  // Glass rinser: round dish with a star grid and an open lip over the basin
  const cx = -0.007, cz = 0.099, rr = 0.056;
  kit.add(M, lathe([[0, 0], [rr - 0.006, 0], [rr, 0.004], [rr, 0.024], [rr - 0.004, 0.024], [rr - 0.005, 0.008], [0, 0.007]], 32), { p: [cx, T, cz] });
  for (const [q, y] of [[0.044, 0.022], [0.026, 0.023]]) kit.add(M, new THREE.TorusGeometry(q, 0.002, 6, 28), { p: [cx, T + y, cz], r: out });
  for (let i = 0; i < 6; i++) { const q = (i * Math.PI) / 3; kit.add(M, box(0.05, 0.004, 0.0035), { p: [cx + 0.027 * Math.cos(q), T + 0.022, cz + 0.027 * Math.sin(q)], r: [0, -q, 0] }); } kit.add(M, cyl(0.009, 0.011, 0.018, 14), { p: [cx, T + 0.017, cz] });
  kit.add(M, box(0.05, 0.004, 0.05), { p: [cx, T + 0.003, 0.168], r: [0.12, 0, 0] }); for (const s of [-1, 1]) kit.add(M, box(0.003, 0.016, 0.05), { p: [cx + s * 0.0245, T + 0.009, 0.166], r: [0.12, 0, 0] });
  // Two closed water points on the wall
  for (const x of [-0.345, -0.232]) { kit.add(mats.chrome(), cyl(0.0125, 0.0125, 0.004, 16), { p: [x, 0.5, 0.0145], r: out }); kit.add(mats.chrome(), cyl(0.0085, 0.0085, 0.012, 6), { p: [x, 0.5, 0.02], r: out }); }
  return make(sinkMeta, kit, options);
} };

// ---------------------------------------------------------------- gas hob
// Origin: top of the counter at the back edge of the glass, in the middle. Positions solved from the photo taken from above.
const hobMeta = info('kitchenHob', 'Built-in glass gas hob with three burners', 0.78, 'Glass 0.78 m wide against the cabinets in hall1 kichen area (2).', ['Hall1/hall1 kichen area/3-burner build-in glass gas hob/3-burner build-in glass gas hob.jpg', 'Hall1/hall1 kichen area/hall1 kichen area (3).jpg']);
export const kitchenHob = { meta: hobMeta, create(options = {}) {
  const kit = new Kit(), I = K.iron(), B = K.bright(), W = 0.78, D = 0.445, T = 0.012;
  kit.add(K.matt(), box(W - 0.05, 0.004, D - 0.05), { p: [0, 0.002, D / 2] });
  kit.add(K.edge(), slab(roundedRect(W, D, 0.012), 0.0072, 4), { p: [0, 0.004, D / 2], r: up }); kit.add(K.glass(), slab(roundedRect(W - 0.005, D - 0.005, 0.01), 0.001, 4), { p: [0, 0.011, D / 2], r: up });
  for (const [x, z, k] of [[-0.264, 0.204, 1], [0, 0.117, 0.92], [0.264, 0.204, 1]]) {
    const add = (m, g, y) => kit.add(m, g, { p: [x, T + y, z], s: [k, 1, k] });
    add(I, lathe([[0.066, 0.004], [0.066, 0.0], [0.092, 0.0], [0.0935, 0.003], [0.092, 0.0085], [0.07, 0.0085], [0.066, 0.004]], 28), 0);   // pan support ring
    add(I, lathe([[0.064, 0.0005], [0.062, 0.003], [0.045, 0.0015], [0.04, 0.0015]], 22), 0);   // drip bowl
    add(B, lathe([[0.046, 0.002], [0.0505, 0.003], [0.0515, 0.012], [0.049, 0.0165], [0.043, 0.0165]], 24), 0); // bright burner body
    add(K.matt(), lathe([[0.049, 0.0165], [0.0495, 0.023], [0.046, 0.0285], [0.036, 0.0305], [0.0265, 0.029], [0.022, 0.024], [0.021, 0.006]], 24), 0);   // black cap
    add(B, lathe([[0.0195, 0.004], [0.0195, 0.02], [0.0182, 0.02], [0.0182, 0.004]], 16), 0); add(K.matt(), cyl(0.0205, 0.0205, 0.002, 20), 0.004);
    for (const s of [-1, 1]) kit.add(B, cyl(0.0032, 0.0032, 0.016, 8), { p: [x + s * 0.012, T + 0.012, z + 0.007] });
    for (let i = 0; i < 24; i++) { const q = (i * Math.PI) / 12; kit.add(I, box(0.0028, 0.003, 0.002), { p: [x + 0.0496 * k * Math.cos(q), T + 0.0205, z + 0.0496 * k * Math.sin(q)], r: [0, HALF - q, 0] }); }
    // Four arms: a leg on the ring and a level finger above it
    for (let i = 0; i < 4; i++) {
      const q = Math.PI / 4 + i * HALF, c = Math.cos(q), s = Math.sin(q), shape = new THREE.Shape([[0.044, 0.043], [0.124, 0.043], [0.124, 0.034], [0.098, 0.031], [0.0925, 0.022], [0.092, 0.002], [0.076, 0.002], [0.077, 0.022], [0.073, 0.034], [0.044, 0.037]].map(([a, b]) => new THREE.Vector2(a * k, b)));
      const g = toCreasedNormals(new THREE.ExtrudeGeometry(shape, { depth: 0.0085, bevelEnabled: false }), 0.5); g.translate(0, 0, -0.00425);
      kit.add(I, g, { p: [x, T, z], r: [0, -q, 0] });
    }
  }
  for (const x of [-0.065, 0, 0.065]) { kit.add(K.matt(), cyl(0.0135, 0.0165, 0.013, 20), { p: [x, T + 0.0065, 0.366] }); kit.add(B, lathe([[0.0, 0.011], [0.0165, 0.011], [0.0185, 0.013], [0.0195, 0.034], [0.0185, 0.0355], [0, 0.0355]], 28), { p: [x, T, 0.366] }); }
  return make(hobMeta, kit, options);
} };

// ---------------------------------------------------------------- chimney
// Origin: on the wall, in the middle, at the lower edge of the black box. The curved glass runs through at that height.
const hoodMeta = info('kitchenHood', 'Black chimney with curved glass and foil duct', 0.86, 'Sizes solved from hall1 kichen area (2); the box is 0.34 m wide.', ['Hall1/hall1 kichen area/Wall-mounted kitchen chimney/Wall-mounted kitchen chimney (1).jpg', 'Hall1/hall1 kichen area/Wall-mounted kitchen chimney/Wall-mounted kitchen chimney (2).jpg', 'Hall1/hall1 kichen area/Wall-mounted kitchen chimney/Wall-mounted kitchen chimney (3).jpg']);
export const kitchenHood = { meta: hoodMeta, create(options = {}) {
  const kit = new Kit(), H = K.hood(), W = 0.34, D = 0.285, top = 0.385, GW = 0.62, GD = 0.475, rise = 0.045;
  // Box with softly rounded front edges
  const s = new THREE.Shape(), r = 0.013; s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, -D + r); s.absarc(W / 2 - r, -D + r, r, 0, -HALF, true); s.lineTo(-W / 2 + r, -D); s.absarc(-W / 2 + r, -D + r, r, -HALF, -Math.PI, true); s.closePath();
  kit.add(H, slab(s, top + 0.03, 5), { p: [0, -0.03, 0], r: up });
  // Curved glass: a thin bow, highest in the middle
  const y = (x) => rise * (1 - (x / (GW / 2)) ** 2) - rise, n = 20, bow = (d, w) => Array.from({ length: n + 1 }, (_, i) => { const x = -w / 2 + (i * w) / n; return new THREE.Vector2(x, y(x) + d); });
  const strip = (lo, hi, depth) => toCreasedNormals(new THREE.ExtrudeGeometry(new THREE.Shape([...lo, ...hi.reverse()]), { depth, bevelEnabled: false }), 0.5);
  kit.add(K.panel(), strip(bow(0.002, GW), bow(0.008, GW), GD), {});
  // Body below: glossy control panel in front, sides that taper towards the bottom
  const BW = 0.54, bh = -0.082, z = GD - 0.05, front = [new THREE.Vector2(-BW / 2 + 0.036, bh), new THREE.Vector2(BW / 2 - 0.036, bh), ...bow(0.0015, BW).reverse()];
  kit.add(K.panel(), toCreasedNormals(new THREE.ExtrudeGeometry(new THREE.Shape(front), { depth: 0.006, bevelEnabled: false }), 0.5), { p: [0, 0, z] });
  kit.add(H, toCreasedNormals(new THREE.ExtrudeGeometry(new THREE.Shape(front.map((q) => new THREE.Vector2(q.x * 0.995, q.y - 0.0005))), { depth: z, bevelEnabled: false }), 0.5), {});
  kit.add(H, box(0.4, 0.018, 0.3), { p: [0, bh - 0.009, 0.17] }); kit.add(mats.steel(), box(0.32, 0.002, 0.22), { p: [0, bh - 0.019, 0.17] });
  for (const x of [-0.165, 0.165]) kit.add(K.matt(), cyl(0.0045, 0.0045, 0.013, 8), { p: [x, bh - 0.006, z - 0.02] });
  for (const x of [-0.19, 0.19]) { kit.add(K.matt(), cyl(0.0085, 0.0085, 0.006, 18), { p: [x, -0.05, z + 0.0085], r: out }); kit.add(mats.steel(), box(0.007, 0.0012, 0.0005), { p: [x, -0.05, z + 0.0118], r: [0, 0, 0.6] }); kit.add(mats.steel(), box(0.007, 0.0012, 0.0005), { p: [x, -0.05, z + 0.0118], r: [0, 0, 0.6 + HALF] }); }
  for (const x of [-0.235, 0.235]) for (const q of [0.11, 0.4]) kit.add(K.matt(), cyl(0.0085, 0.0085, 0.005, 12), { p: [x, y(x) + 0.009, q] });
  kit.add(K.signs(), new THREE.PlaneGeometry(0.205, 0.016), { p: [0, -0.045, z + 0.0064] });
  // Ribbed foil duct that rises into a plaster elbow on the wall
  kit.add(K.duct(), ribbed([[-0.035, top - 0.01, 0.15], [-0.034, top + 0.09, 0.15], [-0.02, top + 0.17, 0.135], [-0.004, top + 0.245, 0.104], [0.002, top + 0.31, 0.076], [0.002, top + 0.345, 0.03]], 0.068, 78, 14, 0.05));
  const from = 0.12, elbow = (r) => { const g = new THREE.TorusGeometry(0.102, r, 18, 9, HALF - from); g.rotateZ(from); g.rotateY(-HALF); return g; };
  kit.add(K.plaster(), elbow(0.092), { p: [0.002, 0.63, 0] }); kit.add(K.hollow(), elbow(0.082), { p: [0.002, 0.63, 0] });
  { const rim = new THREE.RingGeometry(0.082, 0.092, 26); rim.rotateX(HALF); rim.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0.102)); rim.rotateX(-from); kit.add(K.plaster(), rim, { p: [0.002, 0.63, 0] }); }
  kit.add(K.matt(), new THREE.CircleGeometry(0.083, 24), { p: [0.004, 0.726, 0.002] });
  // Socket with its plug and cable
  const sx = 0.253, sy = 0.75;
  kit.add(mats.iron(), box(0.098, 0.098, 0.006), { p: [sx, sy, 0.003] }); kit.add(mats.sanitary(), box(0.094, 0.094, 0.004), { p: [sx, sy, 0.0065] }); kit.add(mats.white(), box(0.048, 0.048, 0.0015), { p: [sx, sy, 0.009] });
  const plug = new THREE.Shape(); plug.moveTo(-0.02, -0.016); plug.quadraticCurveTo(-0.022, -0.02, -0.014, -0.021); plug.lineTo(0.014, -0.021); plug.quadraticCurveTo(0.022, -0.02, 0.02, -0.012); plug.lineTo(0.007, 0.018); plug.quadraticCurveTo(0, 0.026, -0.007, 0.018); plug.closePath();
  kit.add(K.matt(), slab(plug, 0.03, 4), { p: [sx + 0.002, sy + 0.002, 0.009] }); kit.add(K.matt(), cyl(0.0055, 0.0045, 0.022, 10), { p: [sx + 0.002, sy - 0.029, 0.025] });
  kit.add(K.matt(), rod([[sx + 0.002, sy - 0.036, 0.025], [sx + 0.003, sy - 0.09, 0.02], [sx - 0.012, sy - 0.15, 0.012], [sx - 0.06, sy - 0.22, 0.009], [sx - 0.093, sy - 0.285, 0.012], [sx - 0.096, sy - 0.33, 0.03], [sx - 0.092, top - 0.005, 0.05]], 0.0038, 32, 8));
  return make(hoodMeta, kit, options);
} };

export const kitchenModels = [kitchenWindow, kitchenSink, kitchenHob, kitchenHood];
