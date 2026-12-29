// Ground floor. All sizes are estimates in metres from the sketch and photos. See LAYOUT.md.
import { hangingCubes } from './cubes.js';
const CREAM = '#dcd5c9', GREY = '#d3cec4', OLIVE = '#716850', LEAF = '#c8d0b0', GREEN = '#778a62', TAUPE = '#9b8b7e', OUT = '#a89789', BATH = '#b5ad9f', CLAD = '#87847e';
const STEP = 3.76 / 15, slope = (x) => 0.1 + 0.655 * x;   // stair tread, and the line above the cupboards under the stairs
const disc = (x, z, r, n = 16) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * 2 * Math.PI) / n), z + r * Math.sin((i * 2 * Math.PI) / n)]);
// Door with a mitred frame around a set-back panel. pts runs counter-clockwise as [x, z] and must not bend inwards.
function framedDoor(pts, { y = 4.048, t = 0.036, frame = 0.062, mat = 'honey' } = {}) {
  const n = pts.length, inset = (k) => {
    const L = pts.map((p, i) => { const q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l; return { p: [p[0] - dz * k, p[1] + dx * k], d: [dx, dz] }; });
    return L.map((b, i) => { const a = L[(i + n - 1) % n], c = a.d[0] * b.d[1] - a.d[1] * b.d[0], s = ((b.p[0] - a.p[0]) * b.d[1] - (b.p[1] - a.p[1]) * b.d[0]) / c; return [a.p[0] + a.d[0] * s, a.p[1] + a.d[1] * s]; });
  };
  const I = inset(frame), out = [{ outline: pts, y: y + t * 0.6, d: t * 0.4, mat: 'walnut' }, { outline: inset(frame + 0.006), y: y + t * 0.3, d: t * 0.3, mat }];
  pts.forEach((p, i) => { const j = (i + 1) % n, q = pts[j]; out.push({ outline: [p, q, I[j], I[i]], y, d: t * 0.6, mat, turn: Math.abs(q[0] - p[0]) > 0.02 }); });
  return out;
}
const SIDE = '#e4dfd4';   // the wall beside the stairs, one colour from the steps up to the granite edge
const W = { reveal: '#eceae5' };
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// Open shelf, as in hall1 dinning area (5) and (8): black backing, light lining, and a cream or brown frame on both faces.
// cells: [from, to, bottom, top, frame], along x (axis x) or y (axis y).
const FRAME = { cream: '#ddd6c9', brown: '#69503c' }, LINING = '#cbc4b9';
function shelf(axis, x, y, d, z0, cells, gap = 0.014) {
  const out = [];
  const put = (s0, s1, d0, d1, z, h, look) => out.push({ ...(axis === 'x' ? { x: x + s0, y: y + d0, w: s1 - s0, d: d1 - d0 } : { x: x + d0, y: y + s0, w: d1 - d0, d: s1 - s0 }), z: z0 + z, h, ...(look[0] === '#' ? { color: look } : { mat: look }) });
  const ring = (a, b, lo, hi, t, d0, d1, look) => { put(a, b, d0, d1, lo, t, look); put(a, b, d0, d1, hi - t, t, look); put(a, a + t, d0, d1, lo + t, hi - lo - 2 * t, look); put(b - t, b, d0, d1, lo + t, hi - lo - 2 * t, look); };
  for (const [a, b, lo, hi, frame] of cells) {
    ring(a - gap, b + gap, lo - gap, hi + gap, gap + 0.004, 0.014, d - 0.014, 'black');
    ring(a + 0.0012, b - 0.0012, lo + 0.0012, hi - 0.0012, 0.0128, 0.004, d - 0.004, LINING);
    ring(a, b, lo, hi, 0.024, -0.004, 0.006, FRAME[frame]); ring(a, b, lo, hi, 0.024, d - 0.006, d + 0.004, FRAME[frame]);
  }
  return out;
}

export default {
  id: 'ground', name: 'Ground floor', z: 0, ceiling: 3.05,
  spawn: { x: 3.75, y: 0.75, yaw: 250 },
  tileOffset: [0, 1.2],
  rooms: [
    { id: 'hall1', name: 'Hall', poly: [[0, 0], [4.35, 0], [4.35, 2.43], [3.35, 2.43], [3.35, 3.95], [0, 3.95]], ceiling: 3.05, floor: 'tile', photos: ['Hall1', 'Hall1/hall1 ceiling'] },
    { id: 'dining', name: 'Dining', poly: [[-3.5, 2.55], [0, 2.55], [0, 3.95], [1.14, 3.95], [1.14, 4.1], [-0.41, 4.1], [-0.41, 5], [-3.5, 5]], floor: 'tile', photos: ['Hall1/Hall1 Dinning area', 'Hall1/Hall1 Dinning area/hall1 dinning area ceiling', 'Hall1/Hall1 Dinning area/Wash'] },
    { id: 'kitchen', name: 'Kitchen', poly: rect(-3.5, 0, -0.15, 2.4), ceiling: 3.05, ceilingColor: '#e3e2df', floor: 'tile', photos: ['Hall1/hall1 kichen area', 'Hall1/hall1 kichen area/Kichen sink', 'Hall1/hall1 kichen area/Kichen cabinet', 'Hall1/hall1 kichen area/3-burner build-in glass gas hob', 'Hall1/hall1 kichen area/Wall-mounted kitchen chimney'] },
    { id: 'work', name: 'Work area', poly: rect(-5.05, 0, -3.65, 2.7), floor: 'workPlank', dado: { mat: 'workPlank', h: 0.09, lie: -0.02, top: '#b3a797' }, photos: ['Hall1/Work area'] },
    { id: 'room1', name: 'Bedroom 1', lamp: [6.9, 2.45, 2.28], poly: [[4.5, 1.42], [7.55, 1.42], [8, 2.1], [8, 5], [5, 5], [5, 2.58], [4.5, 2.58]], ceiling: 3.05, ceilingColor: '#eceae0', floor: 'tile', photos: ['Room1'] },
    { id: 'bath1', name: 'Bathroom 1', poly: rect(3.5, 2.58, 4.85, 5), ceiling: 3.05, ceilingStyle: 'open', lamp: [4.1, 3.35, 1.72], floor: 'darkTile', wallTile: { mat: 'bathMarble', h: 2.1 }, dado: { mat: 'darkTile', h: 0.6 }, photos: ['Room1/Bathroom1'] },
    { id: 'entryrecess', name: 'Hall', poly: rect(4.35, 0.04, 4.6, 1.28), floor: 'tile', photos: ['Hall1'] },
  ],
  walls: [
    // UP outer wall
    { a: [-5.25, -0.1], b: [-3.575, -0.1], t: 0.2, left: OUT, right: TAUPE, openings: [{ kind: 'door', at: 0.8, w: 0.74, z0: 0, h: 2.1, style: 'grilleMetal', hinge: 'b', swing: 'left', open: false, threshold: { kind: 'granite', deep: 0.075 } }] },
    { a: [-3.575, -0.1], b: [-0.075, -0.1], t: 0.2, left: OUT, right: CREAM, ...W, openings: [{ kind: 'window', at: 0.985, w: 1.95, z0: 1.0, h: 0.5, style: 'wood4' }] },
    { a: [-0.075, -0.1], b: [4.8, -0.1], t: 0.2, left: OUT, right: CREAM, ...W, openings: [{ kind: 'window', at: 0.215, w: 0.54, z0: 0.68, h: 1.42, style: 'wood1' }, { kind: 'window', at: 2.835, w: 0.52, z0: 0.68, h: 1.42, style: 'wood1' }] },
    // Work area
    { a: [-5.15, -0.2], b: [-5.15, 2.9], t: 0.2, left: TAUPE, right: OUT },
    { a: [-5.25, 2.8], b: [-3.575, 2.8], t: 0.2, left: TAUPE, right: OUT, reveal: TAUPE, openings: [{ kind: 'door', at: 0.8, w: 0.74, z0: 0, h: 2.1, style: 'grilleMetal', hinge: 'b', swing: 'right', angle: 88, threshold: { kind: 'granite', deep: 0.075 } }] },
    { a: [-3.575, -0.1], b: [-3.575, 2.475], t: 0.15, left: CREAM, right: TAUPE, openings: [{ kind: 'door', at: 1.55, w: 0.82, z0: 0, h: 2.1, style: 'white', hinge: 'b', swing: 'left', angle: 84, auto: true, threshold: { kind: 'floor', mat: 'tile', joint: 'out' } }] },
    { a: [-3.575, 2.475], b: [-3.575, 2.9], t: 0.15, left: GREY, right: TAUPE },
    { a: [-3.6, 2.9], b: [-3.6, 5.2], t: 0.2, left: GREY, right: OUT, ...W, openings: [{ kind: 'window', at: 0.65, w: 1.0, z0: 0.7, h: 1.4, style: 'white2' }] },
    // Kitchen to dining, with the lit shelf in the top of the opening
    { a: [-3.5, 2.475], b: [-0.15, 2.475], t: 0.15, left: CREAM, right: GREY, openings: [{ kind: 'gap', at: 0.69, w: 2.02, z0: 0, h: 2.93 }] },
    { a: [-0.075, 0], b: [-0.075, 2.55], t: 0.15, left: CREAM, right: CREAM, endB: GREY, openings: [0.45, 1.63].map((at) => ({ kind: 'gap', at, w: 0.38, z0: 1.265, h: 0.8 })) },   // two niches, see niches below
    // Beams that carry on from the wall end: between hall and dining, and from there along the stairs
    { a: [-0.075, 2.55], b: [-0.075, 4.1], t: 0.15, z0: 2.93, h: 0.12, left: CREAM, right: GREY }, { a: [0, 4.025], b: [3.35, 4.025], t: 0.15, z0: 2.93, h: 0.12, left: CREAM, right: SIDE },
    // Over the stairs the green wall of the floor above comes down to the lower edge of the beam, see stairs1 (4)
    { a: [-0.075, 4.1], b: [-0.075, 5], t: 0.15, z0: 2.93, h: 0.374, left: '#dedfc8', right: GREY },
    // Main door recess and wall
    { a: [4.7, -0.2], b: [4.7, 1.42], t: 0.2, left: '#4d5140', right: CREAM, openings: [{ kind: 'door', at: 0.215, w: 1.25, z0: 0, h: 2.1, style: 'teakDouble', swing: 'right', angle: 86, open: true }] },
    // Loft over the main door, in one plane with the wall beside it
    { a: [4.475, 0], b: [4.475, 1.28], t: 0.25, z0: 2.104, h: 0.946, left: CREAM, right: CREAM }, { a: [4.475, 1.28], b: [4.475, 1.42], t: 0.25, left: CREAM, right: CREAM },
    { a: [4.425, 1.42], b: [4.425, 2.505], t: 0.15, left: LEAF, right: CREAM, openings: [{ kind: 'door', at: 0.09, w: 0.9, z0: 0, h: 2.1, style: 'white', hinge: 'a', swing: 'left', angle: 88, threshold: { kind: 'floor', joint: 'out' } }] },
    { a: [4.36, 1.4], b: [4.6, 1.4], t: 0.04, left: CREAM, right: LEAF },
    { a: [3.35, 2.505], b: [4.425, 2.505], t: 0.15, left: CREAM, right: BATH },
    { a: [4.425, 2.505], b: [5, 2.505], t: 0.15, left: LEAF, right: BATH },
    { a: [3.425, 2.43], b: [3.425, 3.0], t: 0.15, left: BATH, right: CREAM },
    // Under the short flight this wall stops below the steps, and a thin face closes the hall side. See stairs1 (3).
    { a: [3.436, 3.0], b: [3.436, 3.35], t: 0.128, h: 2.79, left: BATH, right: CREAM }, { a: [3.436, 3.35], b: [3.436, 4.1], t: 0.128, h: 2.34, left: BATH, right: CREAM },
    { a: [3.355, 3.0], b: [3.355, 4.1], t: 0.01, left: SIDE, right: SIDE },
    { a: [3.425, 4.1], b: [3.425, 5], t: 0.15, h: 2.34, left: BATH, right: '#4a443c' },
    // TV wall, stairs behind it
    { a: [1.14, 4.025], b: [3.35, 4.025], t: 0.15, h: 2.584, left: '#efece6', right: SIDE },
    // Bedroom 1
    { a: [4.6, 1.32], b: [7.58, 1.32], t: 0.2, left: CLAD, leftMat: 'cladding', right: LEAF },
    { a: [7.58, 1.32], b: [8.1, 2.1], t: 0.2, left: CLAD, leftMat: 'cladding', right: GREEN },
    { a: [8.1, 2.1], b: [8.1, 5.2], t: 0.2, left: CLAD, leftMat: 'cladding', right: GREEN, ...W, openings: [{ kind: 'window', at: 0.16, w: 0.54, z0: 0.7, h: 1.4, style: 'wood1' }, { kind: 'window', at: 2.2, w: 0.5, z0: 0.7, h: 1.4, style: 'wood1' }] },
    { a: [4.925, 2.43], b: [4.925, 5], t: 0.15, left: LEAF, right: BATH, openings: [{ kind: 'door', at: 0.17, w: 0.68, z0: 0, h: 2.08, style: 'slat', hinge: 'a', swing: 'right', angle: 88 }] },
    // DOWN outer wall
    { a: [-3.7, 5.1], b: [3.5, 5.1], t: 0.2, left: OLIVE, right: OUT, ...W, openings: [
      { kind: 'window', at: 0.62, w: 1.0, z0: 0.7, h: 1.4, style: 'white2' }, { kind: 'window', at: 2.59, w: 1.0, z0: 0.7, h: 1.4, style: 'white2' },
      { kind: 'door', at: 6.4, w: 0.72, z0: 0, h: 2.03, style: 'grilleMetal', open: false }] },
    { a: [3.5, 5.1], b: [4.925, 5.1], t: 0.2, left: BATH, right: OUT, ...W, h: 2.4, openings: [{ kind: 'window', at: 0.42, w: 0.6, z0: 1.55, h: 0.5, style: 'bath' }] },
    { a: [3.5, 5.1], b: [4.4, 5.1], t: 0.2, left: OLIVE, right: OUT, z0: 2.4, h: 0.904 },
    { a: [4.4, 5.1], b: [4.925, 5.1], t: 0.2, left: BATH, right: OUT, z0: 2.4, h: 0.904 },
    { a: [4.925, 5.1], b: [8.2, 5.1], t: 0.2, left: LEAF, right: OUT, ...W, openings: [{ kind: 'window', at: 1.12, w: 1.34, z0: 0.72, h: 1.38, style: 'white3' }] },
    // Side of the short stair flight, above the bathroom
    // Starts just above the sloped bathroom ceiling and just below the treads beside it
    ...[[3.0, 3.22, 3.06], [3.22, 3.66, 2.91], [3.66, 4.1, 2.61], [4.1, 5, 2.32]].map(([a, b, z0]) => ({ a: [4.325, a], b: [4.325, b], t: 0.15, z0, h: 3.3 - z0, left: LEAF, right: '#dedfc8' })),
  ],
  ceilings: [
    // Trim rings of the small lamps in and below the lit shelf
    ...[-2.647, -1.807, -0.953].map((x) => ({ poly: disc(x, 2.475, 0.046), z: 2.899, color: '#e2ded5' })), ...[-2.47, -1.81, -1.14].map((x) => ({ poly: disc(x, 2.475, 0.046), z: 2.1975, color: '#d6d1c7' })),
    { poly: [[-3.5, 2.55], [0, 2.55], [0, 3.95], [0, 5], [-3.5, 5]], z: 3.05 },
    { poly: [[-1.77, 3.0], [-0.99, 3.78], [-1.77, 4.56], [-2.55, 3.78]], z: 2.97, top: 3.05, color: '#e9e6e0' },
    { poly: rect(1.4, 1.35, 1.401, 1.351), z: 3.05 },
    { poly: rect(0.82, 0.8, 2.66, 3.22), z: 2.99, top: 3.05, color: '#dcd9d3' },
    { poly: rect(1.25, 1.25, 2.28, 2.83), z: 2.985, color: '#f1dd9c' },
    { poly: rect(-3.5, 0, -0.15, 1.65), z: 2.92, top: 3.05, color: '#dfdfdd' },
    { poly: [[5, 3.69], [8, 3.69], [8, 5], [5, 5]], z: 2.9, top: 3.05, color: '#e4e4d2' },
    // Bedroom 1: green square around the fan, up to the lower ceiling, with the shade of its edge. See room1 (2) and (5).
    { poly: rect(6.1, 2.73, 6.84, 3.69), z: 3.046, color: '#b4bd9b' }, { poly: rect(6.1, 2.73, 6.84, 2.775), z: 3.043, color: '#9da686' }, { poly: rect(6.1, 2.775, 6.125, 3.69), z: 3.043, color: '#a6af8f' }, { poly: rect(6.815, 2.775, 6.84, 3.69), z: 3.043, color: '#a6af8f' },
    // Bathroom 1 has its full height only beside the door. The rest lies below the short flight, see faces.
    { poly: rect(3.5, 2.58, 4.85, 3.0), z: 3.05, color: '#cbccca' }, { poly: rect(3.5, 4.1, 4.85, 5), z: 2.3, color: '#dcd1c3' },
    { poly: rect(-5.05, 0, -4.5, 2.7), z: 2.25, color: '#c4bdb4', top: 3.2 }, { poly: rect(-4.5, 0, -3.65, 2.7), z: 3.05, color: '#efe6da' },
    { poly: rect(4.35, 0, 4.6, 1.385), z: 2.103, color: CREAM },
  ],
  // Bathroom 1 below the short flight: one smooth slope between the low and the high ceiling, and the wall beside it. See Bathroom1 (1), (3), (5).
  faces: [
    { pts: [[3.5, 3.0, 3.05], [4.85, 3.0, 3.05], [4.85, 4.1, 2.3], [3.5, 4.1, 2.3]], color: '#cbccca' },
    { pts: [[3.504, 4.1, 2.25], [3.504, 3.0, 2.25], [3.504, 3.0, 3.05], [3.504, 4.1, 2.3]], color: BATH },
    // End of the wall opening beside the stairs: its side, the wall surface next to it, the strip at the corner of the short flight, and a dark back
    // that shows through the carved screen like the wall behind the stairs. See stairs1 (3) and (4), hall1 (2)
    ...[[[3.2, 3.978, 2.584], [3.2, 4.1, 2.584], [3.2, 4.1, 2.93], [3.2, 3.978, 2.93]], [[3.2, 4.1, 2.584], [3.35, 4.1, 2.584], [3.35, 4.1, 2.93], [3.2, 4.1, 2.93]], [[3.35, 4.1, 2.4], [3.36, 4.1, 2.4], [3.36, 4.1, 3.299], [3.35, 4.1, 3.299]]].map((pts) => ({ pts, color: SIDE })),
    { pts: [[3.35, 4, 2.586], [3.2, 4, 2.586], [3.2, 4, 2.93], [3.35, 4, 2.93]], color: OLIVE },
  ],
  coves: [
    { pts: rect(0.36, 0.37, 3.1, 3.6), closed: true, z: 3.05, tone: 'warm', width: 0.42 },
    { pts: rect(0.82, 0.8, 2.66, 3.22), closed: true, z: 3.05, tone: 'warm', width: 0.26, glow: 'out', k: 0.5 },
    { pts: rect(1.25, 1.25, 2.28, 2.83), closed: true, z: 2.983, tone: 'warm', width: 0.4 },
    { pts: rect(3.5, 0.47, 4.1, 2.17), closed: true, z: 3.05, tone: 'warm', width: 0.28 },
    { pts: rect(-3.08, 2.98, -0.46, 4.58), closed: true, z: 3.05, tone: 'warm', width: 0.38 },
    { pts: [[-1.77, 3.0], [-0.99, 3.78], [-1.77, 4.56], [-2.55, 3.78]], closed: true, z: 3.05, tone: 'cool', width: 0.2, glow: 'out', k: 0.5 },
    { pts: [[-3.5, 1.65], [-0.15, 1.65]], to: [0, 1], z: 3.05, low: 2.92, reach: 0.75, over: 0.13 },
    { pts: [[7.72, 2.2], [7.33, 1.75], [5.76, 1.67], [5.3, 2.07], [5.27, 3.28], [5.8, 3.3], [5.82, 2.44], [7.11, 2.48], [7.12, 3.34], [7.68, 3.35]], closed: true, z: 3.05, tone: 'warm', width: 0.22 },
  ],
  stairs: [
    { x: -0.41, y: 4.1, w: 3.76, d: 0.9, dir: '+x', z0: 0, risers: 15, rise: 0.165, mat: 'granite', skirt: 'ab', skirtFrom: { a: 1.137 }, skirtWrap: { a: 0.024 }, wider: { to: 1.137, by: 0.07, lip: 0.01, cap: 0.027, under: 0 }, arris: true },
    { x: 3.35, y: 4.1, w: 0.9, d: 0.9, dir: '+x', z0: 2.31, risers: 1, rise: 0.165, mat: 'granite' },
    { x: 3.36, y: 3.0, w: 0.89, d: 1.1, dir: '-y', z0: 2.475, risers: 5, rise: 0.165, mat: 'granite', under: 0, skirt: 'ab', skirtFrom: { a: 4.122 }, skirtTrim: 'a', head: [3.235, 2.96, 1.015, 0.28], arris: true },
  ],
  // It stands beside the lower steps, in line with the end of the TV wall, and runs into that wall. See stairs1 (1) and (5).
  // Heights follow the line of the step edges. Bars and panels are read off hall1 (2) and hall1 (10).
  // The post stands against the side of the first step, level with its riser. See hall1 dinning area (4) and (9). A fourth number in posts: height of its teak foot.
  railings: [{ pts: [[-0.32, 3.974, 0.2244], [1.14, 4.002, 1.185]], h: 0.965, foot: 0.075, posts: [[-0.353, 3.974, 0, 0.225]], postTop: 1.265, layout: { rail: 0.034, bars: [0.085, 0.205, 0.505, 0.635, 0.78, 0.925, 1.23, 1.355], panels: [[0.205, 0.505], [0.925, 1.23]], legs: [[0.635, -0.24, 0.045]] } }],
  panels: [
    { a: [-3.489, 3.232], b: [-3.489, 2.552], z0: 1.297, h: 0.47, kind: 'mirror' },
    { a: [3.51, 3.05], b: [3.51, 2.63], z0: 1.34, h: 0.455, kind: 'mirror' },
    // Bedroom 1: tall mirror between the window and the cupboard. See room1 (6) and room1 (7).
    { a: [5.688, 4.988], b: [5.978, 4.988], z0: 0.8885, h: 1.2115, kind: 'mirror' },
  ],
  fans: [
    { x: 1.76, y: 2.04, z: 2.68, r: 0.62, color: '#77716b', blade: '#2c1e18', disc: '#101011', dome: true, trim: true }, { x: -1.77, y: 3.78, z: 2.65, r: 0.62, type: 'flat', color: '#191a1d', turn: 0.35 },
    { x: -1.57, y: 1.25, z: 2.62, r: 0.45, type: 'small', color: '#ddd8cc', top: 2.92 }, { x: 6.48, y: 3.3, z: 2.7, r: 0.62, color: '#82967f', blade: '#607963', disc: '#161717' },
  ],
  // Two framed niches and the electrical panel on the hall side of the kitchen wall. Sizes and spacing read off hall1 (8).
  niches: [2.075, 0.895].map((y, i) => ({ at: [0, y, 1.2], r: [0, -1], n: [1, 0], w: 0.51, h: 0.93, back: CREAM, seed: i * 0.43 })),
  panelBoxes: [{ at: [0, 1.429, 1.448], r: [0, -1], n: [1, 0], w: 0.413, h: 0.341 }],
  // Round vents: open in the Kitchen, see hall1 kichen area (7), and in Bedroom 1, see room1 (5). Capped in the Dining room, see hall1 dinning area (6).
  vents: [
    ...[2.12, 1.97, 1.82, 1.67].map((y) => ({ at: [-3.5, y, 2.79], n: [1, 0] })), ...[2.44, 2.59, 2.74, 4.38, 4.54, 4.7].map((y) => ({ at: [8, y, 2.69], n: [-1, 0] })),
    ...[-0.28, -0.46, -0.64, -0.81, -0.99, -2.31, -2.48, -2.65, -2.83, -3.0].map((x) => ({ at: [x, 5, 2.9], n: [0, -1], cap: true })),
  ],
  // Three carved doors of the loft, flat on the wall above the recess of the main door
  carved: [{ at: [4.35, 0.008, 2.212], r: [0, 1], n: [-1, 0], w: 1.365, h: 0.712 }],
  // Carved teak screen between the TV unit and the beam
  screens: [{ at: [3.35, 3.95, 2.586], r: [-1, 0], n: [0, -1], w: 2.21, h: 0.344, stop: 0.15 }],
  slabs: [
    // Bedroom 1 mirror: dark glass edge on a thin backing board, six round studs, and the two screws in the ledge
    ...[[5.6862, 5.6879, 0.8885], [5.9781, 5.9798, 0.8885], [5.6862, 5.9798, 2.1001]].map(([x0, x1, z]) => ({ outline: [[x0, z], [x1, z], [x1, 2.1018], [x0, 2.1018]], y: 4.9852, d: 0.0063, mat: 'doorDark' })), { outline: [[5.6885, 0.8885], [5.9775, 0.8885], [5.9775, 2.0995], [5.6885, 2.0995]], y: 4.9915, d: 0.0085, mat: 'honey' }, ...[5.737, 5.934].flatMap((x) => [0.944, 1.496, 2.045].map((z) => ({ outline: disc(x, z, 0.0063, 12), y: 4.9775, d: 0.008, mat: 'satin' }))), ...[5.67, 5.965].map((x) => ({ outline: disc(x, 0.857, 0.0028, 8), y: 4.9774, d: 0.001, mat: 'satin' })),
    ...[1.5435, 3.0905].flatMap((x) => [0.335, 0.528].map((z) => ({ outline: disc(x, z, 0.018), y: 3.528, d: 0.022, mat: 'honey' }))),
    // Under the stairs: black stepped side, then three framed teak doors below one sloping line
    { outline: [[-0.41, 0.1], ...[0, 1, 2, 3, 4, 5].flatMap((i) => [[-0.41 + i * STEP, 0.165 * (i + 1) - 0.024], [-0.41 + (i + 1) * STEP, 0.165 * (i + 1) - 0.024]]), [-0.41 + 6 * STEP, 1.131], [1.14, 1.131], [1.14, slope(1.14) - 0.002], [0.004, 0.1]], y: 4.025, d: 0.005, mat: 'black' },
    // Its lower edge along the doors, which are set back behind it, and a dark board behind the joints between the doors. See hall1 (9) and hall1 (10)
    { outline: [[0.004, 0.1], [1.14, slope(1.14) - 0.002], [1.14, slope(1.14) + 0.02], [0.004, 0.122]], y: 4.03, d: 0.025, mat: 'black' }, { outline: [[0.46, 0.1], [0.86, 0.1], [0.86, slope(0.85)], [0.46, slope(0.45)]], y: 4.086, d: 0.004, mat: 'black' },
    ...framedDoor([[0.843, 0.1], [1.138, 0.1], [1.138, slope(1.138)], [0.843, slope(0.843)]]), ...framedDoor([[0.483, 0.1], [0.837, 0.1], [0.837, slope(0.837)], [0.483, slope(0.483)]]), ...framedDoor([[0.006, 0.1], [0.477, 0.1], [0.477, slope(0.477)]]),
    ...[[0.873, 0.56], [0.807, 0.56]].map(([x, z]) => ({ outline: disc(x, z, 0.0155), y: 4.02, d: 0.03, mat: 'loftTeak' })),
  ],
  boxes: [
    // Solid pier between the carved screen and the corner of the stairs, up to the granite. It also closes the joints of that corner. See stairs1 (3) and (4)
    // The box only backs the painted faces in `faces`, which lie in one plane with the wall above and below
    { x: 3.2005, y: 4.002, z: 2.4, w: 0.159, d: 0.0965, h: 0.899, color: SIDE }, { x: 3.2, y: 3.839, z: 2.584, w: 0.15, d: 0.163, h: 0.002, color: '#e6e1d7' },
    // TV unit. Sizes solved from hall1 (2) and hall1 (10) together: slim wall end, low band above, deep recess
    { x: 1.136, y: 3.84, z: 0, w: 0.139, d: 0.258, h: 2.584, color: '#efece6', solid: true }, { x: 1.135, y: 3.839, z: 2.584, w: 2.065, d: 0.262, h: 0.002, color: '#e6e1d7' }, { x: 1.131, y: 3.834, z: 0, w: 0.149, d: 0.19, h: 0.097, mat: 'tile' }, { x: 1.275, y: 3.84, z: 2.463, w: 2.075, d: 0.11, h: 0.121, color: '#efece6' },
    { x: 2.271, y: 3.935, z: 0.097, w: 1.079, d: 0.015, h: 2.366, mat: 'slats' }, { x: 1.27, y: 3.755, z: 2.114, w: 2.08, d: 0.195, h: 0.041, mat: 'walnutH' },
    { x: 1.5, y: 3.872, z: 0.785, w: 1.635, d: 0.063, h: 0.952, mat: 'walnutH' },
    // The console hangs clear of the floor and ends in line with the inner side of the wall end: white frame, walnut top, two drawers with round knobs on each side
    { x: 1.283, y: 3.55, z: 0.62, w: 2.067, d: 0.385, h: 0.008, mat: 'walnutH' }, { x: 1.283, y: 3.545, z: 0.602, w: 2.067, d: 0.39, h: 0.018, mat: 'white', solid: true }, { x: 1.283, y: 3.545, z: 0.206, w: 2.067, d: 0.39, h: 0.018, mat: 'white' },
    ...[1.283, 1.784, 2.826, 3.332].map((x) => ({ x, y: 3.545, z: 0.224, w: 0.018, d: 0.39, h: 0.378, mat: 'white' })), { x: 1.802, y: 3.915, z: 0.224, w: 1.024, d: 0.02, h: 0.378, mat: 'white' },
    ...[1.303, 2.846].flatMap((x) => [0.226, 0.414].map((z) => ({ x, y: 3.55, z, w: 0.479, d: 0.3, h: 0.1855, mat: 'walnut' }))), ...[1.301, 2.844].map((x) => ({ x, y: 3.556, z: 0.224, w: x < 2 ? 0.483 : 0.488, d: 0.02, h: 0.378, mat: 'black' })),
    // Tile skirting below the cupboards under the stairs: set back under the doors, and a solid block up to the post that is level with the black side
    { x: -0.36, y: 4.021, z: 0, w: 0.358, d: 0.079, h: 0.1, mat: 'tile' }, { x: -0.002, y: 4.084, z: 0, w: 1.142, d: 0.016, h: 0.1, mat: 'tile' },
    // Lit shelf above the kitchen opening
    // Walnut board with its grain along it: as deep as the wall, with a front edge that stands out and laps over both sides, as in hall1 dinning area (8)
    { x: -2.81, y: 2.393, z: 2.2, w: 2.02, d: 0.16, h: 0.026, mat: 'walnutH' }, { x: -2.822, y: 2.5525, z: 2.2, w: 2.044, d: 0.022, h: 0.027, mat: 'walnutH' },
    ...shelf('x', -2.81, 2.396, 0.158, 2.24, [[0.014, 0.312, 0, 0.676, 'cream'], [0.34, 0.826, 0.352, 0.676, 'brown'], [0.34, 0.826, 0, 0.324, 'brown'], [0.854, 1.152, 0, 0.676, 'cream'], [1.18, 1.68, 0.352, 0.676, 'brown'], [1.18, 1.68, 0, 0.324, 'brown'], [1.708, 2.006, 0, 0.676, 'cream']]),
    // Hanging cube shelf between hall and dining: two on top, one below, with brown boards on the open sides
    ...hangingCubes(),
    // Kitchen: lower cabinets in an L, counter, sink, hob, wall cabinets, hood
    // The counter has a hole for the sink, so the cabinet below it is lower, with only its front at full height
    { x: -3.5, y: 0.0, z: 0.1, w: 0.8, d: 0.56, h: 0.53, mat: 'wood', solid: true }, { x: -3.5, y: 0.53, z: 0.63, w: 0.8, d: 0.03, h: 0.19, mat: 'wood', solid: true }, { x: -2.7, y: 0.0, z: 0.1, w: 2.55, d: 0.56, h: 0.72, mat: 'wood', solid: true }, { x: -0.71, y: 0.56, z: 0.1, w: 0.56, d: 1.84, h: 0.72, mat: 'wood', solid: true },
    { x: -3.5, y: 0, z: 0.82, w: 0.065, d: 0.6, h: 0.04, mat: 'granite' }, { x: -3.435, y: 0, z: 0.82, w: 0.71, d: 0.055, h: 0.04, mat: 'granite' }, { x: -3.435, y: 0.495, z: 0.82, w: 0.71, d: 0.105, h: 0.04, mat: 'granite' }, { x: -2.725, y: 0, z: 0.82, w: 2.575, d: 0.6, h: 0.04, mat: 'granite' }, { x: -0.75, y: 0.6, z: 0.82, w: 0.6, d: 1.8, h: 0.04, mat: 'granite' },
    { x: -3.5, y: 0.555, z: 0.78, w: 2.78, d: 0.012, h: 0.035, mat: 'black' }, { x: -0.722, y: 0.6, z: 0.78, w: 0.012, d: 1.8, h: 0.035, mat: 'black' },
    ...[-3.02, -2.54, -2.07, -1.6, -1.35, -0.85].map((x) => ({ x, y: 0.558, z: 0.1, w: 0.006, d: 0.005, h: 0.7, mat: 'black' })),
    ...[0.42, 0.62].map((z) => ({ x: -1.34, y: 0.558, z, w: 0.48, d: 0.012, h: 0.03, mat: 'black' })),
    ...[1.0, 1.42, 1.9].map((y) => ({ x: -0.715, y, z: 0.1, w: 0.006, d: 0.006, h: 0.7, mat: 'black' })), ...[0.42, 0.62].map((z) => ({ x: -0.722, y: 1.02, z, w: 0.012, d: 0.38, h: 0.03, mat: 'black' })),
    { x: -3.49, y: 0.0, z: 0.86, w: 0.88, d: 0.012, h: 0.62, mat: 'marbleSink' }, { x: -0.62, y: 0, z: 0.86, w: 0.47, d: 0.012, h: 0.62, mat: 'marbleSink' }, { x: -2.61, y: 0, z: 0.86, w: 2.0, d: 0.012, h: 0.14, mat: 'marbleSink' },
    { x: -0.162, y: 0, z: 0.86, w: 0.012, d: 2.4, h: 0.66, mat: 'marbleHob' }, { x: -3.5, y: 0, z: 0.86, w: 0.012, d: 0.6, h: 0.62, mat: 'marbleWall' },
    { x: -2.66, y: 0, z: 1.52, w: 2.51, d: 0.32, h: 0.66, mat: 'wood' }, { x: -3.5, y: 0, z: 2.18, w: 3.35, d: 0.34, h: 0.03, mat: 'darkwood' }, { x: -0.47, y: 0.32, z: 1.52, w: 0.32, d: 0.4, h: 0.66, mat: 'wood' }, { x: -0.47, y: 1.65, z: 1.52, w: 0.32, d: 0.74, h: 0.66, mat: 'wood' },
    // Cap boards that stand over the cabinets on the chimney wall, their black lower edges, and the joint between the two doors
    { x: -0.51, y: 0.34, z: 2.18, w: 0.36, d: 0.41, h: 0.03, mat: 'darkwood' }, { x: -0.51, y: 1.62, z: 2.18, w: 0.36, d: 0.78, h: 0.03, mat: 'darkwood' }, { x: -0.475, y: 0.325, z: 1.5, w: 0.325, d: 0.395, h: 0.02, mat: 'black' }, { x: -0.475, y: 1.65, z: 1.5, w: 0.325, d: 0.74, h: 0.02, mat: 'black' }, { x: -0.474, y: 2.018, z: 1.525, w: 0.004, d: 0.005, h: 0.655, mat: 'black' }, { x: -2.66, y: 0, z: 1.5, w: 2.51, d: 0.325, h: 0.02, mat: 'black' },
    ...[-2.32, -1.98, -1.64, -1.3, -0.96, -0.62].map((x) => ({ x, y: 0.321, z: 1.52, w: 0.005, d: 0.004, h: 0.66, mat: 'black' })),
    { x: -0.36, y: 1.95, z: 1.2, w: 0.2, d: 0.42, h: 0.035, mat: 'wood' },
    // The wash counter in the dining room is the item 'washCounter'
    // Work area counter
    // The counter is in four pieces around the hole for the sink, see models/workSink.js
    { x: -5.05, y: 0.62, z: 0.72, w: 0.56, d: 1.411, h: 0.07, mat: 'stone', solid: true }, { x: -5.05, y: 2.445, z: 0.72, w: 0.56, d: 0.255, h: 0.07, mat: 'stone', solid: true }, { x: -5.05, y: 2.031, z: 0.72, w: 0.063, d: 0.414, h: 0.07, mat: 'stone', solid: true }, { x: -4.596, y: 2.031, z: 0.72, w: 0.106, d: 0.414, h: 0.07, mat: 'stone', solid: true },
    { x: -5.05, y: 0.63, z: 0.79, w: 0.012, d: 2.07, h: 0.47, mat: 'marbleWorkSink' }, { x: -5.05, y: 2.69, z: 0.79, w: 0.56, d: 0.012, h: 0.47, mat: 'marbleWorkSink' },
    // Inside both walls behind the counter: stops the sun, which shone through as a bright dotted line along the marble
    { x: -5.17, y: 0.6, z: 0.6, w: 0.06, d: 2.2, h: 0.5, mat: 'shade' }, { x: -5.17, y: 2.76, z: 0.6, w: 0.72, d: 0.06, h: 0.5, mat: 'shade' },
    // Low wall at its far end, see work area (2), (6), (7): plastered, tile skirting, marble only above the counter, stone cap over a grey joint
    { x: -5.05, y: 0.51, z: 0, w: 0.563, d: 0.12, h: 1.257, color: TAUPE, solid: true }, { x: -5.05, y: 0.628, z: 0.79, w: 0.562, d: 0.01, h: 0.467, mat: 'marbleWorkEnd' }, { x: -5.05, y: 0.506, z: 1.257, w: 0.567, d: 0.134, h: 0.005, color: '#7f776d' }, { x: -5.05, y: 0.503, z: 1.262, w: 0.57, d: 0.14, h: 0.01, color: '#bdb3a6' },
    { x: -5.05, y: 0.498, z: 0, w: 0.575, d: 0.144, h: 0.088, mat: 'workPlank' }, { x: -5.05, y: 0.4985, z: 0.088, w: 0.5745, d: 0.143, h: 0.002, color: '#b3a797' },
    // Unseen, inside the wall: keeps a thin line of sun out of the corners behind it
    { x: -5.16, y: -0.19, z: 0, w: 0.02, d: 3.08, h: 3.2, mat: 'shade' },
    // Metal strip along the front edge of the counter, and the thicker plaster above the marble
    { x: -4.493, y: 0.63, z: 0.782, w: 0.005, d: 2.07, h: 0.0095, color: '#8d877e' }, { x: -5.05, y: 0.51, z: 1.26, w: 0.01, d: 2.19, h: 0.64, color: '#a6978a' },
    // Bedroom 1: bedside drawer. The ledge below the mirror is part of the cupboard model.
    { x: 7.62, y: 4.42, z: 0.2, w: 0.38, d: 0.56, h: 0.3, mat: 'white' }, { x: 7.61, y: 4.45, z: 0.23, w: 0.012, d: 0.5, h: 0.24, mat: 'wood' }, { x: 7.61, y: 4.41, z: 0.5, w: 0.39, d: 0.58, h: 0.02, mat: 'wood', solid: true },
    // Black border along the landing walls
    { x: 3.35, y: 4.988, z: 2.475, w: 0.9, d: 0.012, h: 0.1, mat: 'black' }, { x: 4.238, y: 4.1, z: 2.475, w: 0.012, d: 0.9, h: 0.1, mat: 'black' },
    // Bathroom 1: beam along the door wall, running into the slope
    { x: 4.43, y: 2.58, z: 2.88, w: 0.42, d: 0.68, h: 0.168, color: '#cbccca' },
  ],
  lights: [
    ...[[0.19, 2.05], [1.8, 0.2], [1.6, 3.75], [3.25, 2.07], [4.2, 1.35]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'cool' })),
    ...[[1.04, 1.02], [2.45, 1.02], [1.04, 3.03], [2.45, 3.03]].map(([x, y]) => ({ kind: 'spot', x, y, z: 2.99, tone: 'warm' })),
    { kind: 'Light1', x: 2.18, y: 0.02, z: 2.55, tone: 'warm', src: 'Hall1/hall1 (13).jpg' }, { kind: 'Light2', x: 1.71, y: 0.02, z: 2.13, tone: 'warm', src: 'Hall1/hall1 (13).jpg' },
    { kind: 'Light2', x: 0.02, y: 0.64, z: 2.158, tone: 'warm', src: 'Hall1/hall1 (8).jpg' }, { kind: 'Light2', x: 0.02, y: 1.82, z: 2.158, tone: 'warm', src: 'Hall1/hall1 (8).jpg' },
    { kind: 'tube', x: 0.04, y: 1.25, z: 2.48, tone: 'cool' },
    ...[1.5975, 2.998].map((x) => ({ kind: 'spot', x, y: 3.893, z: 2.463, r: 0.031, trim: true, tone: 'warm' })), ...[1.47, 2.32, 3.148].map((x) => ({ kind: 'spot', x, y: 3.8, z: 2.114, r: 0.018, trim: true, tone: 'warm' })),
    { kind: 'spot', x: -0.075, y: 2.736, z: 2.168, tone: 'warm' }, { kind: 'spot', x: -0.075, y: 3.112, z: 2.536, tone: 'warm' },
    ...[[-1.77, 2.76], [-1.77, 4.8], [-3.28, 3.78], [-0.28, 3.78]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'warm' })),
    { kind: 'Light1', x: -1.79, y: 4.98, z: 2.62, tone: 'warm', src: 'Hall1 Dinning area (6).jpg' }, { kind: 'Light2', x: -1.57, y: 4.98, z: 2.13, tone: 'warm', src: 'Hall1 Dinning area (6).jpg' },
    { kind: 'tube', x: -3.46, y: 3.72, z: 2.48, tone: 'cool' }, { kind: 'Light2', x: -3.48, y: 2.853, z: 1.835, tone: 'warm', src: 'Hall1 Dinning area (7).jpg' },
    ...[-2.647, -1.807, -0.953].map((x) => ({ kind: 'spot', x, y: 2.475, z: 2.8965, tone: 'warm' })), ...[-2.47, -1.81, -1.14].map((x) => ({ kind: 'spot', x, y: 2.475, z: 2.195, tone: 'warm' })),
    { kind: 'downlight', x: -2.76, y: 1.32, z: 2.92, tone: 'warm' }, { kind: 'downlight', x: -0.66, y: 1.32, z: 2.92, tone: 'warm' }, { kind: 'tube', x: -3.46, y: 1.2, z: 2.55, tone: 'cool' },
    { kind: 'tube', x: -3.69, y: 1.3, z: 2.62, tone: 'cool' },
    ...[[7.66, 1.85], [5.43, 1.71], [7.83, 3.53], [5.12, 3.45]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'cool' })), ...[[6.47, 2.64], [6.96, 3.04], [5.96, 3.04]].map(([x, y]) => ({ kind: 'spot', x, y, z: 3.05, tone: 'warm' })),
    { kind: 'Light3', x: 7.98, y: 3.3, z: 2.55, tone: 'cool', src: 'Room1/room1 (5).jpg' }, { kind: 'Light2', x: 7.98, y: 3.565, z: 2.1, tone: 'warm', src: 'Room1/room1 (5).jpg' }, { kind: 'tube', x: 6.1, y: 1.46, z: 2.47, tone: 'cool' },
    { kind: 'tube', x: 3.54, y: 3.42, z: 2.42, tone: 'cool', len: 0.8, glowTop: 2.46 }, { kind: 'bar', x: 3.532, y: 2.855, z: 1.905, tone: 'cool', len: 0.34, body: false, base: 0.007 },
  ],
  items: [
    { id: 'object1', x: 0.004, y: 0.24, z: 1.58, face: [1, 0] }, { id: 'object1', x: 0.004, y: 2.27, z: 1.58, face: [1, 0] },
    { id: 'cupboard', x: 5.005, y: 4.045, z: 0, face: [1, 0], options: { width: 0.7036, nicheWidth: 0.093 }, solid: [5, 3.29, 5.6, 5] },
    { id: 'washCounter', x: -3.5, y: 2.88, z: 0, face: [1, 0], solid: [-3.5, 2.55, -3.0, 3.21] },
    // Kitchen, see models/kitchen.js. The window comes with its opening in the wall.
    { id: 'kitchenSink', x: -3.08, y: 0, z: 0.86, face: [0, 1] }, { id: 'kitchenHob', x: -0.19, y: 1.19, z: 0.86, face: [-1, 0] }, { id: 'kitchenHood', x: -0.15, y: 1.19, z: 1.86, face: [-1, 0] },
    { id: 'workSink', x: -5.05, y: 2.238, z: 0.79, face: [1, 0] },
    // Bathroom 1. face [1, 0] is on the x 3.5 wall, [-1, 0] on the x 4.85 wall, [0, -1] on the window wall
    { id: 'bathroomTowelRack', x: 4.847, y: 4.62, z: 1.65, face: [-1, 0] }, { id: 'bathroomToilet', x: 3.5, y: 4.5, z: 0, face: [1, 0], solid: [3.5, 4.32, 4.18, 4.68] },
    { id: 'bathroomMirror', x: 3.5, y: 2.84, z: 1.5675, face: [1, 0] }, { id: 'bathroomMirrorLight', x: 3.5, y: 2.855, z: 1.905, face: [1, 0] },
    { id: 'bathroomBasin', x: 3.5, y: 2.815, z: 0.88, face: [1, 0], solid: [3.5, 2.59, 3.84, 3.04] }, { id: 'bathroomShower', x: 3.5, y: 3.78, z: 2.25, face: [1, 0] }, { id: 'bathroomMixer', x: 3.5, y: 3.81, z: 1.15, face: [1, 0] },
    { id: 'bathroomSpray', x: 4.16, y: 5, z: 0.83, face: [0, -1] }, { id: 'bathroomFan', x: 4.2, y: 5, z: 2.2, face: [0, -1] }, { id: 'bathroomSoapDish', x: 3.5, y: 3.49, z: 1.24, face: [1, 0] },
  ],
  plates: [
    // Layout letters are explained in engine/plates.js. off lifts a board onto the marble behind the counter.
    { x: 3.55, y: 0.02, z: 1.36, layout: 'ssss/ssss/ssss' }, { x: 3.33, y: 3.3, z: 1.2, layout: 'S' }, { x: -0.4, y: 2.57, z: 1.3, layout: 'ssssss/ssssos' }, { x: -2.93, y: 2.57, z: 1.355, layout: 'Pos' }, { x: 0.11, y: 4.98, z: 1.33, layout: 'obbs' },
    { x: -3.48, y: 0.95, z: 1.28, layout: 'obU' }, { x: -2.78, y: 0.02, z: 1.36, layout: 'PsoP', off: 0.012 }, { x: -0.4, y: 0.02, z: 1.12, layout: 'ssPbUf', off: 0.012 }, { x: -3.67, y: 0.8, z: 1.25, layout: 'Psos' }, { x: -5.03, y: 0.9, z: 1.5, w: 0.2, off: 0.01 },
    { x: 4.73, y: 2.43, z: 1.3, layout: 'sssffsss' }, { x: 7.98, y: 4.6, z: 0.6, layout: 'ssSosP' }, { x: 7.1, y: 1.44, z: 1.1, w: 0.2 }, { x: 6.9, y: 4.98, z: 2.45, layout: 'U' },
    // Bathroom 1, see bathroom1 (2): socket and one wide switch above the second tile joint
    { x: 4.015, y: 2.6, z: 1.41, layout: 'PO' },
    // Kitchen exhaust fan above the wall cabinets, see hall1 kichen area (6)
    { x: -1.85, y: 0.02, z: 2.6, w: 0.17, h: 0.17, layout: 'X' },
  ],
  notes: [
    'Scale: tile seams in hall1 (13), (1), (11), (12) assume 1.2 x 1.8 m tiles. Window heads then solve to about 2.1 m.',
    'Kitchen opening, wash and shelf positions: hall1 dinning area (1), (7), (8). Kitchen depth 2.4 m follows the hall partition length.',
    'Work area width 1.4 m is the least certain size: no full-width photo exists.',
    'The work area black door to the side passage opens outward, as corrected by the owner.',
    'Bathroom 1 depth to the outer wall follows its daylight window in bathroom1 (4) and the stepped ceiling.',
    'Stairs1: 15 + 5 steps, 165 mm high. The photos show about 14 to 15 and 4 to 5.',
    'The store under the stairs has a closed door only, as the owner said it is storage.',
  ],
};
