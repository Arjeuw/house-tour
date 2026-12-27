// Ground floor. All sizes are estimates in metres from the sketch and photos. See LAYOUT.md.
const CREAM = '#dcd5c9', GREY = '#d3cec4', OLIVE = '#716850', LEAF = '#c8d0b0', GREEN = '#778a62', TAUPE = '#9b8b7e', OUT = '#a89789', BATH = '#b5ad9f', CLAD = '#87847e';
const W = { reveal: '#eceae5' };
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// Open shelf, as in hall1 dinning area (5) and (8): black backing, light lining, and a cream or brown frame on both faces.
// cells: [from, to, bottom, top, frame], along x (axis x) or y (axis y).
const FRAME = { cream: '#ddd6c9', brown: '#82543a' }, LINING = '#cbc4b9';
function shelf(axis, x, y, d, z0, cells, gap = 0.014) {
  const out = [];
  const put = (s0, s1, d0, d1, z, h, look) => out.push({ ...(axis === 'x' ? { x: x + s0, y: y + d0, w: s1 - s0, d: d1 - d0 } : { x: x + d0, y: y + s0, w: d1 - d0, d: s1 - s0 }), z: z0 + z, h, ...(look[0] === '#' ? { color: look } : { mat: look }) });
  const ring = (a, b, lo, hi, t, d0, d1, look) => { put(a, b, d0, d1, lo, t, look); put(a, b, d0, d1, hi - t, t, look); put(a, a + t, d0, d1, lo + t, hi - lo - 2 * t, look); put(b - t, b, d0, d1, lo + t, hi - lo - 2 * t, look); };
  for (const [a, b, lo, hi, frame] of cells) {
    ring(a - gap, b + gap, lo - gap, hi + gap, gap + 0.004, 0.014, d - 0.014, 'black');
    ring(a, b, lo, hi, 0.014, 0.004, d - 0.004, LINING);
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
    { id: 'work', name: 'Work area', poly: rect(-5.05, 0, -3.65, 2.7), floor: 'plankTile', photos: ['Hall1/Work area'] },
    { id: 'room1', name: 'Bedroom 1', poly: [[4.5, 1.42], [7.55, 1.42], [8, 2.1], [8, 5], [5, 5], [5, 2.58], [4.5, 2.58]], ceiling: 3.05, ceilingColor: '#eceae0', floor: 'tile', photos: ['Room1'] },
    { id: 'bath1', name: 'Bathroom 1', poly: rect(3.5, 2.58, 4.85, 5), floor: 'darkTile', wallTile: { mat: 'bathMarble', h: 2.1 }, dado: { mat: 'darkTile', h: 0.32 }, photos: ['Room1/Bathroom1'] },
    { id: 'entryrecess', name: 'Hall', poly: rect(4.35, 0.04, 4.6, 1.28), floor: 'tile', photos: ['Hall1'] },
  ],
  walls: [
    // UP outer wall
    { a: [-5.25, -0.1], b: [-3.575, -0.1], t: 0.2, left: OUT, right: TAUPE, openings: [{ kind: 'door', at: 0.8, w: 0.74, z0: 0, h: 2.1, style: 'grilleMetal', open: false }] },
    { a: [-3.575, -0.1], b: [-0.075, -0.1], t: 0.2, left: OUT, right: CREAM, ...W, openings: [{ kind: 'window', at: 0.985, w: 1.95, z0: 1.0, h: 0.5, style: 'wood4' }] },
    { a: [-0.075, -0.1], b: [4.8, -0.1], t: 0.2, left: OUT, right: CREAM, ...W, openings: [{ kind: 'window', at: 0.215, w: 0.54, z0: 0.68, h: 1.42, style: 'wood1' }, { kind: 'window', at: 2.835, w: 0.52, z0: 0.68, h: 1.42, style: 'wood1' }] },
    // Work area
    { a: [-5.15, -0.2], b: [-5.15, 2.9], t: 0.2, left: TAUPE, right: OUT },
    { a: [-5.25, 2.8], b: [-3.575, 2.8], t: 0.2, left: TAUPE, right: OUT, openings: [{ kind: 'door', at: 0.8, w: 0.74, z0: 0, h: 2.1, style: 'grilleMetal', hinge: 'b', swing: 'right', angle: 88 }] },
    { a: [-3.575, -0.1], b: [-3.575, 2.475], t: 0.15, left: CREAM, right: TAUPE, openings: [{ kind: 'door', at: 1.55, w: 0.82, z0: 0, h: 2.1, style: 'white', hinge: 'b', swing: 'left', angle: 84 }] },
    { a: [-3.575, 2.475], b: [-3.575, 2.9], t: 0.15, left: GREY, right: TAUPE },
    { a: [-3.6, 2.9], b: [-3.6, 5.2], t: 0.2, left: GREY, right: OUT, ...W, openings: [{ kind: 'window', at: 0.65, w: 1.0, z0: 0.7, h: 1.4, style: 'white2' }] },
    // Kitchen to dining, with the lit shelf in the top of the opening
    { a: [-3.5, 2.475], b: [0, 2.475], t: 0.15, left: CREAM, right: GREY, openings: [{ kind: 'gap', at: 0.69, w: 2.02, z0: 0, h: 2.93 }] },
    { a: [-0.075, 0], b: [-0.075, 2.4], t: 0.15, left: CREAM, right: CREAM },
    // Main door recess and wall
    { a: [4.7, -0.2], b: [4.7, 1.42], t: 0.2, left: '#4d5140', right: CREAM, openings: [{ kind: 'door', at: 0.25, w: 1.15, z0: 0, h: 2.1, style: 'teakDouble', swing: 'right', angle: 86, open: true, sillMat: 'teak' }] },
    { a: [4.475, 1.28], b: [4.475, 1.42], t: 0.25, left: CREAM, right: CREAM },
    { a: [4.425, 1.42], b: [4.425, 2.505], t: 0.15, left: LEAF, right: CREAM, openings: [{ kind: 'door', at: 0.09, w: 0.9, z0: 0, h: 2.1, style: 'white', hinge: 'a', swing: 'left', angle: 88 }] },
    { a: [4.36, 1.4], b: [4.6, 1.4], t: 0.04, left: CREAM, right: LEAF },
    { a: [3.35, 2.505], b: [4.425, 2.505], t: 0.15, left: CREAM, right: BATH },
    { a: [4.425, 2.505], b: [5, 2.505], t: 0.15, left: LEAF, right: BATH },
    { a: [3.425, 2.43], b: [3.425, 3.0], t: 0.15, left: BATH, right: CREAM },
    // Under the short flight this wall stops below the steps, and a thin face closes the hall side. See stairs1 (3).
    { a: [3.43, 3.0], b: [3.43, 3.35], t: 0.14, h: 2.79, left: BATH, right: CREAM }, { a: [3.43, 3.35], b: [3.43, 4.1], t: 0.14, h: 2.34, left: BATH, right: CREAM },
    { a: [3.355, 3.0], b: [3.355, 4.1], t: 0.01, left: '#e4dfd4', right: CREAM },
    { a: [3.425, 4.1], b: [3.425, 5], t: 0.15, h: 2.34, left: BATH, right: '#4a443c' },
    // TV wall, stairs behind it
    { a: [1.14, 4.02], b: [3.35, 4.02], t: 0.14, h: 2.62, left: '#efece6', right: OLIVE },
    // Bedroom 1
    { a: [4.6, 1.32], b: [7.58, 1.32], t: 0.2, left: CLAD, leftMat: 'cladding', right: LEAF },
    { a: [7.58, 1.32], b: [8.1, 2.1], t: 0.2, left: CLAD, leftMat: 'cladding', right: GREEN },
    { a: [8.1, 2.1], b: [8.1, 5.2], t: 0.2, left: CLAD, leftMat: 'cladding', right: GREEN, ...W, openings: [{ kind: 'window', at: 0.16, w: 0.54, z0: 0.7, h: 1.4, style: 'wood1' }, { kind: 'window', at: 2.2, w: 0.5, z0: 0.7, h: 1.4, style: 'wood1' }] },
    { a: [4.925, 2.43], b: [4.925, 5], t: 0.15, left: LEAF, right: BATH, openings: [{ kind: 'door', at: 0.2, w: 0.74, z0: 0, h: 2.08, style: 'slat', hinge: 'a', swing: 'right', angle: 88 }] },
    // DOWN outer wall
    { a: [-3.7, 5.1], b: [3.5, 5.1], t: 0.2, left: OLIVE, right: OUT, ...W, openings: [
      { kind: 'window', at: 0.62, w: 1.0, z0: 0.7, h: 1.4, style: 'white2' }, { kind: 'window', at: 2.59, w: 1.0, z0: 0.7, h: 1.4, style: 'white2' },
      { kind: 'door', at: 6.4, w: 0.72, z0: 0, h: 2.03, style: 'grilleMetal', open: false }] },
    { a: [3.5, 5.1], b: [4.925, 5.1], t: 0.2, left: BATH, right: OUT, ...W, h: 2.4, openings: [{ kind: 'window', at: 0.42, w: 0.6, z0: 1.55, h: 0.5, style: 'bath' }] },
    { a: [3.5, 5.1], b: [4.4, 5.1], t: 0.2, left: OLIVE, right: OUT, z0: 2.4, h: 0.904 },
    { a: [4.4, 5.1], b: [4.925, 5.1], t: 0.2, left: BATH, right: OUT, z0: 2.4, h: 0.904 },
    { a: [4.925, 5.1], b: [8.2, 5.1], t: 0.2, left: LEAF, right: OUT, ...W, openings: [{ kind: 'window', at: 1.12, w: 1.34, z0: 0.72, h: 1.38, style: 'white3' }] },
    // Side of the short stair flight, above the bathroom
    { a: [4.325, 3.35], b: [4.325, 5], t: 0.15, z0: 2.32, h: 0.98, left: LEAF, right: '#dedfc8' }, { a: [4.325, 3.0], b: [4.325, 3.35], t: 0.15, z0: 2.76, h: 0.54, left: LEAF, right: '#dedfc8' },
  ],
  ceilings: [
    { poly: [[-3.5, 2.55], [0, 2.55], [0, 3.95], [0, 5], [-3.5, 5]], z: 3.05 },
    { poly: [[-1.77, 3.0], [-0.99, 3.78], [-1.77, 4.56], [-2.55, 3.78]], z: 2.97, top: 3.05, color: '#e9e6e0' },
    { poly: rect(1.4, 1.35, 1.401, 1.351), z: 3.05 },
    { poly: rect(0.82, 0.8, 2.66, 3.22), z: 2.99, top: 3.05, color: '#dcd9d3' },
    { poly: rect(1.25, 1.25, 2.28, 2.83), z: 2.985, color: '#f1dd9c' },
    { poly: rect(-3.5, 1.65, -0.9, 2.4), z: 3.046, color: '#e2c88f' },
    { poly: rect(-3.5, 0, -0.15, 1.65), z: 2.92, top: 3.05, color: '#dfdfdd' },
    { poly: [[5, 3.69], [8, 3.69], [8, 5], [5, 5]], z: 2.9, top: 3.05, color: '#e4e4d2' },
    { poly: rect(3.5, 2.58, 4.85, 3.35), z: 2.75, color: '#e9e8e5' }, { poly: rect(3.5, 3.35, 4.85, 5), z: 2.3, color: '#ece5d9' },
    { poly: rect(-5.05, 0, -4.5, 2.7), z: 2.25, color: '#c4bdb4', top: 3.2 }, { poly: rect(-4.5, 0, -3.65, 2.7), z: 3.05, color: '#efe6da' },
    { poly: rect(4.35, 0, 4.6, 1.28), z: 2.164, color: CREAM },
  ],
  coves: [
    { pts: rect(0.36, 0.37, 3.1, 3.6), closed: true, z: 3.05, tone: 'warm', width: 0.42 },
    { pts: rect(0.82, 0.8, 2.66, 3.22), closed: true, z: 3.05, tone: 'warm', width: 0.26, glow: 'out', k: 0.5 },
    { pts: rect(1.25, 1.25, 2.28, 2.83), closed: true, z: 2.983, tone: 'warm', width: 0.4 },
    { pts: rect(3.5, 0.47, 4.1, 2.17), closed: true, z: 3.05, tone: 'warm', width: 0.28 },
    { pts: rect(-3.08, 2.98, -0.46, 4.58), closed: true, z: 3.05, tone: 'warm', width: 0.38 },
    { pts: [[-1.77, 3.0], [-0.99, 3.78], [-1.77, 4.56], [-2.55, 3.78]], closed: true, z: 3.05, tone: 'cool', width: 0.2, glow: 'out', k: 0.5 },
    { pts: [[-3.5, 1.66], [-0.9, 1.66]], z: 3.045, tone: 'amber', width: 0.6 },
    { pts: [[7.72, 2.2], [7.33, 1.75], [5.76, 1.67], [5.3, 2.07], [5.27, 3.28], [5.8, 3.3], [5.82, 2.44], [7.11, 2.48], [7.12, 3.34], [7.68, 3.35]], closed: true, z: 3.05, tone: 'warm', width: 0.22 },
  ],
  stairs: [
    { x: -0.41, y: 4.1, w: 3.76, d: 0.9, dir: '+x', z0: 0, risers: 15, rise: 0.165, mat: 'granite', skirt: 'b' },
    { x: 3.35, y: 4.1, w: 0.9, d: 0.9, dir: '+x', z0: 2.31, risers: 1, rise: 0.165, mat: 'granite' },
    { x: 3.36, y: 3.0, w: 0.89, d: 1.1, dir: '-y', z0: 2.475, risers: 5, rise: 0.165, mat: 'granite', skirt: 'ab', skirtTrim: 'a' },
  ],
  railings: [{ pts: [[-0.38, 4.12, 0.05], [1.14, 4.12, 1.0]], h: 0.95, panels: true, posts: [[-0.38, 4.12, 0]] }],
  panels: [
    { a: [1.14, 4.0], b: [3.35, 4.0], z0: 2.62, h: 0.4, kind: 'lattice', repeat: 0.4 },
    { a: [4.345, 0.05], b: [4.345, 0.46], z0: 2.24, h: 0.66, kind: 'lattice', repeat: 0.3 }, { a: [4.345, 0.46], b: [4.345, 0.87], z0: 2.24, h: 0.66, kind: 'lattice', repeat: 0.3 }, { a: [4.345, 0.87], b: [4.345, 1.28], z0: 2.24, h: 0.66, kind: 'lattice', repeat: 0.3 },
    { a: [-3.49, 3.05], b: [-3.49, 2.56], z0: 1.15, h: 0.62, kind: 'mirror' },
    { a: [3.51, 3.5], b: [3.51, 3.05], z0: 1.15, h: 0.62, kind: 'mirror' },
  ],
  fans: [
    { x: 1.76, y: 2.04, z: 2.68, color: '#2e2320', r: 0.62 }, { x: -1.77, y: 3.78, z: 2.65, color: '#26221f', r: 0.62 },
    { x: -1.57, y: 1.25, z: 2.62, color: '#e8e2d2', r: 0.45, top: 2.92 }, { x: 6.48, y: 3.3, z: 2.7, color: '#4a5a42', r: 0.62 },
  ],
  boxes: [
    // Loft over the main door
    { x: 4.35, y: 0.0, z: 2.17, w: 0.25, d: 1.28, h: 0.8, mat: 'black' }, { x: 4.35, y: 0, z: 2.97, w: 0.25, d: 1.28, h: 0.08, color: CREAM },
    // Two framed niches, distribution panel and small wall shelves on the hall side of the kitchen wall
    ...[[0.42, 0.93], [1.55, 2.06]].flatMap(([a, b]) => [
      { x: 0, y: a, z: 1.18, w: 0.03, d: b - a, h: 0.07, mat: 'teak' }, { x: 0, y: a, z: 2.06, w: 0.03, d: b - a, h: 0.07, mat: 'teak' }, { x: 0, y: a, z: 1.18, w: 0.03, d: 0.07, h: 0.95, mat: 'teak' }, { x: 0, y: b - 0.07, z: 1.18, w: 0.03, d: 0.07, h: 0.95, mat: 'teak' }, { x: 0, y: a + 0.07, z: 1.25, w: 0.006, d: b - a - 0.14, h: 0.81, color: '#f3e6cf' }]),
    { x: 0, y: 1.05, z: 1.42, w: 0.015, d: 0.4, h: 0.34, mat: 'white' },
    // TV unit
    { x: 1.14, y: 3.78, z: 0, w: 0.13, d: 0.17, h: 2.62, color: '#efece6', solid: true }, { x: 1.14, y: 3.78, z: 2.47, w: 2.21, d: 0.17, h: 0.15, color: '#efece6' },
    { x: 2.3, y: 3.935, z: 0.55, w: 1.05, d: 0.015, h: 1.92, mat: 'plankTile' }, { x: 1.27, y: 3.76, z: 2.07, w: 2.08, d: 0.18, h: 0.045, mat: 'darkwood' },
    { x: 1.48, y: 3.86, z: 0.78, w: 1.65, d: 0.07, h: 1.0, mat: 'woodH' },
    { x: 1.2, y: 3.56, z: 0.5, w: 2.12, d: 0.38, h: 0.035, mat: 'wood' }, { x: 1.2, y: 3.57, z: 0.12, w: 2.12, d: 0.37, h: 0.03, mat: 'white' }, { x: 1.2, y: 3.58, z: 0.15, w: 0.52, d: 0.35, h: 0.35, mat: 'wood' }, { x: 2.8, y: 3.58, z: 0.15, w: 0.52, d: 0.35, h: 0.35, mat: 'wood' }, { x: 1.72, y: 3.9, z: 0.15, w: 1.08, d: 0.04, h: 0.35, mat: 'white' },
    { x: 1.2, y: 3.56, z: 0, w: 2.12, d: 0.4, h: 0.1, color: '#8d8478', solid: true }, { x: 1.7, y: 3.56, z: 0.32, w: 0.0, d: 0.0, h: 0, mat: 'white' },
    // Cupboards under the stairs
    ...[2, 3, 4, 5, 6].map((i) => ({ x: -0.41 + i * 0.2507, y: 4.03, z: 0.12, w: i === 6 ? 0.045 : 0.2507, d: 0.06, h: 0.165 * i - 0.11, mat: 'teak' })),
    ...[0.36, 0.72].map((x) => ({ x, y: 4.026, z: 0.12, w: 0.006, d: 0.006, h: x > 0.5 ? 0.55 : 0.38, mat: 'black' })),
    { x: -0.41, y: 4.04, z: 0, w: 1.55, d: 0.06, h: 0.12, mat: 'black' },
    // Lit shelf above the kitchen opening
    { x: -2.81, y: 2.36, z: 2.2, w: 2.02, d: 0.24, h: 0.026, mat: 'darkwood' },
    ...shelf('x', -2.81, 2.38, 0.2, 2.24, [[0.014, 0.312, 0, 0.66, 'cream'], [0.34, 0.826, 0.344, 0.66, 'brown'], [0.34, 0.826, 0, 0.316, 'brown'], [0.854, 1.152, 0, 0.66, 'cream'], [1.18, 1.68, 0.344, 0.66, 'brown'], [1.18, 1.68, 0, 0.316, 'brown'], [1.708, 2.006, 0, 0.66, 'cream']]),
    // Hanging cube shelf between hall and dining: two on top, one below, with brown boards on the open sides
    ...shelf('y', -0.2, 2.553, 0.2, 2.2, [[0.014, 0.35, 0.378, 0.714, 'brown'], [0.378, 0.714, 0.378, 0.714, 'cream'], [0.014, 0.35, 0.014, 0.35, 'cream']]),
    { x: -0.205, y: 2.55, z: 2.176, w: 0.21, d: 0.386, h: 0.024, mat: 'darkwood' }, { x: -0.205, y: 2.914, z: 2.2, w: 0.21, d: 0.022, h: 0.34, mat: 'darkwood' },
    { x: -0.205, y: 2.914, z: 2.54, w: 0.21, d: 0.386, h: 0.024, mat: 'darkwood' }, { x: -0.205, y: 3.278, z: 2.564, w: 0.21, d: 0.022, h: 0.364, mat: 'darkwood' },
    // Beam between hall and dining
    { x: -0.15, y: 2.55, z: 2.95, w: 0.2, d: 2.45, h: 0.1, color: '#e6e1d8' }, { x: 0.05, y: 3.95, z: 2.95, w: 3.3, d: 0.15, h: 0.1, color: '#e6e1d8' },
    // Kitchen: lower cabinets in an L, counter, sink, hob, wall cabinets, hood
    { x: -3.5, y: 0.0, z: 0.1, w: 3.35, d: 0.56, h: 0.72, mat: 'wood', solid: true }, { x: -0.71, y: 0.56, z: 0.1, w: 0.56, d: 1.84, h: 0.72, mat: 'wood', solid: true },
    { x: -3.5, y: 0, z: 0.82, w: 3.35, d: 0.6, h: 0.04, mat: 'granite' }, { x: -0.75, y: 0.6, z: 0.82, w: 0.6, d: 1.8, h: 0.04, mat: 'granite' },
    { x: -3.5, y: 0.555, z: 0.78, w: 2.78, d: 0.012, h: 0.035, mat: 'black' }, { x: -0.722, y: 0.6, z: 0.78, w: 0.012, d: 1.8, h: 0.035, mat: 'black' },
    ...[-3.02, -2.54, -2.07, -1.6, -1.35, -0.85].map((x) => ({ x, y: 0.558, z: 0.1, w: 0.006, d: 0.005, h: 0.7, mat: 'black' })),
    ...[0.42, 0.62].map((z) => ({ x: -1.34, y: 0.558, z, w: 0.48, d: 0.012, h: 0.03, mat: 'black' })),
    ...[1.0, 1.42, 1.9].map((y) => ({ x: -0.715, y, z: 0.1, w: 0.006, d: 0.006, h: 0.7, mat: 'black' })), ...[0.42, 0.62].map((z) => ({ x: -0.722, y: 1.02, z, w: 0.012, d: 0.38, h: 0.03, mat: 'black' })),
    { x: -3.49, y: 0.0, z: 0.86, w: 0.88, d: 0.012, h: 0.62, mat: 'marbleWall' }, { x: -0.62, y: 0, z: 0.86, w: 0.47, d: 0.012, h: 0.62, mat: 'marbleWall' }, { x: -2.61, y: 0, z: 0.86, w: 2.0, d: 0.012, h: 0.14, mat: 'marbleWall' },
    { x: -0.162, y: 0, z: 0.86, w: 0.012, d: 2.4, h: 0.66, mat: 'marbleWall' }, { x: -3.5, y: 0, z: 0.86, w: 0.012, d: 0.6, h: 0.62, mat: 'marbleWall' },
    { x: -3.36, y: 0.1, z: 0.862, w: 0.75, d: 0.42, h: 0.008, mat: 'black' }, { x: -2.84, y: 0.09, z: 0.87, w: 0.025, d: 0.025, h: 0.36, mat: 'black' }, { x: -2.84, y: 0.09, z: 1.21, w: 0.025, d: 0.17, h: 0.025, mat: 'black' }, { x: -2.84, y: 0.24, z: 1.1, w: 0.03, d: 0.03, h: 0.12, mat: 'black' },
    { x: -0.7, y: 0.95, z: 0.862, w: 0.48, d: 0.78, h: 0.012, mat: 'black' }, ...[[-0.42, 1.1], [-0.36, 1.34], [-0.42, 1.58]].map(([x, y]) => ({ x: x - 0.06, y: y - 0.06, z: 0.874, w: 0.12, d: 0.12, h: 0.025, mat: 'steel' })),
    { x: -2.66, y: 0, z: 1.52, w: 2.51, d: 0.32, h: 0.66, mat: 'wood' }, { x: -3.5, y: 0, z: 2.18, w: 3.35, d: 0.34, h: 0.03, mat: 'darkwood' }, { x: -0.47, y: 0.32, z: 1.52, w: 0.32, d: 0.55, h: 0.66, mat: 'wood' }, { x: -0.47, y: 1.8, z: 1.52, w: 0.32, d: 0.56, h: 0.66, mat: 'wood' }, { x: -2.66, y: 0, z: 1.5, w: 2.51, d: 0.325, h: 0.025, mat: 'black' },
    ...[-2.32, -1.98, -1.64, -1.3, -0.96, -0.62].map((x) => ({ x, y: 0.321, z: 1.52, w: 0.005, d: 0.004, h: 0.66, mat: 'black' })),
    { x: -0.4, y: 1.12, z: 1.62, w: 0.25, d: 0.42, h: 0.52, mat: 'black' }, { x: -0.62, y: 0.95, z: 1.56, w: 0.47, d: 0.76, h: 0.06, mat: 'black' }, { x: -0.36, y: 1.24, z: 2.14, w: 0.17, d: 0.17, h: 0.42, mat: 'steel' }, { x: -0.36, y: 1.24, z: 2.45, w: 0.21, d: 0.17, h: 0.17, mat: 'steel' },
    { x: -0.36, y: 1.95, z: 1.2, w: 0.2, d: 0.42, h: 0.035, mat: 'wood' },
    // Wash counter in the dining room
    { x: -3.5, y: 2.55, z: 0.3, w: 0.48, d: 0.62, h: 0.5, mat: 'wood', solid: true }, { x: -3.5, y: 2.55, z: 0.8, w: 0.52, d: 0.66, h: 0.035, mat: 'granite' }, { x: -3.5, y: 2.55, z: 0.835, w: 0.012, d: 0.66, h: 0.3, mat: 'darkwood' }, { x: -3.5, y: 2.55, z: 0.835, w: 0.5, d: 0.012, h: 0.3, mat: 'darkwood' },
    { x: -3.45, y: 2.63, z: 0.835, w: 0.38, d: 0.47, h: 0.14, mat: 'goldMarble', round: true, hollow: true, taper: 0.72 }, { x: -3.46, y: 3.12, z: 0.835, w: 0.03, d: 0.03, h: 0.26, mat: 'steel' }, { x: -3.46, y: 3.0, z: 1.07, w: 0.03, d: 0.15, h: 0.02, mat: 'steel' },
    // Work area counter
    { x: -5.05, y: 0.62, z: 0.72, w: 0.56, d: 2.08, h: 0.07, mat: 'stone', solid: true }, { x: -5.05, y: 0.55, z: 0, w: 0.6, d: 0.08, h: 1.12, mat: 'marbleWall', solid: true }, { x: -5.05, y: 0.63, z: 0.79, w: 0.012, d: 2.07, h: 0.42, mat: 'marbleWall' }, { x: -5.05, y: 2.69, z: 0.79, w: 0.6, d: 0.012, h: 0.42, mat: 'marbleWall' },
    { x: -4.95, y: 1.95, z: 0.785, w: 0.38, d: 0.55, h: 0.01, mat: 'steel' }, { x: -4.91, y: 1.99, z: 0.79, w: 0.3, d: 0.47, h: 0.008, mat: 'black' }, { x: -5.04, y: 2.1, z: 1.0, w: 0.12, d: 0.03, h: 0.03, mat: 'steel' }, { x: -5.04, y: 2.3, z: 1.0, w: 0.12, d: 0.03, h: 0.03, mat: 'steel' },
    // Bedroom 1: wardrobe, dressing ledge, bedside drawer
    { x: 7.62, y: 4.42, z: 0.2, w: 0.38, d: 0.56, h: 0.3, mat: 'white' }, { x: 7.61, y: 4.45, z: 0.23, w: 0.012, d: 0.5, h: 0.24, mat: 'wood' }, { x: 7.61, y: 4.41, z: 0.5, w: 0.39, d: 0.58, h: 0.02, mat: 'wood', solid: true },
    { x: 3.5, y: 3.35, z: 2.3, w: 1.35, d: 0.02, h: 0.45, color: '#ece5d9' },
    // Black border along the landing walls
    { x: 3.35, y: 4.988, z: 2.475, w: 0.9, d: 0.012, h: 0.1, mat: 'black' }, { x: 4.238, y: 4.1, z: 2.475, w: 0.012, d: 0.9, h: 0.1, mat: 'black' },
    // Bathroom 1: toilet, basin, shower, towel rack
    { x: 3.52, y: 4.2, z: 0, w: 0.64, d: 0.38, h: 0.4, mat: 'ceramic', round: true, taper: 0.75, square: 0.7, solid: true }, { x: 3.52, y: 4.2, z: 0.4, w: 0.2, d: 0.38, h: 0.38, mat: 'ceramic' }, { x: 3.7, y: 4.19, z: 0.4, w: 0.47, d: 0.4, h: 0.035, mat: 'white', round: true, taper: 1, square: 0.7 },
    { x: 3.49, y: 3.05, z: 0.7, w: 0.4, d: 0.46, h: 0.15, mat: 'ceramic', round: true, hollow: true, taper: 0.7, solid: true }, { x: 3.56, y: 3.25, z: 0.45, w: 0.05, d: 0.05, h: 0.27, mat: 'ceramic' }, { x: 3.52, y: 3.25, z: 0.86, w: 0.12, d: 0.03, h: 0.08, mat: 'steel' },
    { x: 3.5, y: 3.78, z: 2.12, w: 0.42, d: 0.03, h: 0.03, mat: 'steel' }, { x: 3.78, y: 3.68, z: 2.09, w: 0.24, d: 0.24, h: 0.015, mat: 'steel' }, { x: 3.5, y: 3.74, z: 1.05, w: 0.05, d: 0.12, h: 0.2, mat: 'black' },
    ...[0, 1, 2, 3].map((i) => ({ x: 4.76 - i * 0.02, y: 4.4, z: 1.62 + i * 0.08, w: 0.02, d: 0.55, h: 0.015, mat: 'steel' })),
  ],
  lights: [
    ...[[0.19, 2.05], [1.8, 0.2], [1.6, 3.75], [3.25, 2.07], [4.2, 1.35]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'cool' })),
    ...[[1.04, 1.02], [2.45, 1.02], [1.04, 3.03], [2.45, 3.03]].map(([x, y]) => ({ kind: 'spot', x, y, z: 2.99, tone: 'warm' })),
    { kind: 'Light1', x: 2.18, y: 0.02, z: 2.55, tone: 'warm', src: 'Hall1/hall1 (13).jpg' }, { kind: 'Light2', x: 1.71, y: 0.02, z: 2.13, tone: 'warm', src: 'Hall1/hall1 (13).jpg' },
    { kind: 'Light2', x: 0.02, y: 0.67, z: 2.2, tone: 'warm', src: 'Hall1/hall1 (8).jpg' }, { kind: 'Light2', x: 0.02, y: 1.8, z: 2.2, tone: 'warm', src: 'Hall1/hall1 (8).jpg' },
    { kind: 'tube', x: 0.04, y: 1.25, z: 2.48, tone: 'cool' },
    { kind: 'spot', x: 1.72, y: 3.85, z: 2.47, tone: 'warm' }, { kind: 'spot', x: 2.92, y: 3.85, z: 2.47, tone: 'warm' }, ...[1.5, 2.3, 3.1].map((x) => ({ kind: 'spot', x, y: 3.82, z: 2.07, tone: 'warm' })),
    { kind: 'spot', x: -0.1, y: 2.74, z: 2.174, tone: 'warm' }, { kind: 'spot', x: -0.1, y: 3.1, z: 2.538, tone: 'warm' },
    ...[[-1.77, 2.76], [-1.77, 4.8], [-3.28, 3.78], [-0.28, 3.78]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'warm' })),
    { kind: 'Light1', x: -1.79, y: 4.98, z: 2.62, tone: 'warm', src: 'Hall1 Dinning area (6).jpg' }, { kind: 'Light2', x: -1.57, y: 4.98, z: 2.13, tone: 'warm', src: 'Hall1 Dinning area (6).jpg' },
    { kind: 'tube', x: -3.46, y: 3.72, z: 2.48, tone: 'cool' }, { kind: 'Light2', x: -3.48, y: 2.8, z: 1.85, tone: 'warm', src: 'Hall1 Dinning area (7).jpg' },
    ...[-2.65, -1.81, -0.96].flatMap((x) => [{ kind: 'spot', x, y: 2.48, z: 2.885, tone: 'warm' }, { kind: 'spot', x, y: 2.48, z: 2.198, tone: 'warm' }]),
    { kind: 'downlight', x: -2.76, y: 1.32, z: 2.92, tone: 'warm' }, { kind: 'downlight', x: -0.66, y: 1.32, z: 2.92, tone: 'warm' }, { kind: 'tube', x: -3.46, y: 1.2, z: 2.55, tone: 'cool' },
    { kind: 'tube', x: -3.69, y: 1.3, z: 2.62, tone: 'cool' },
    ...[[7.66, 1.85], [5.43, 1.71], [7.83, 3.53], [5.12, 3.45]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'cool' })), ...[[6.47, 2.64], [6.96, 3.04], [5.96, 3.04]].map(([x, y]) => ({ kind: 'spot', x, y, z: 3.05, tone: 'warm' })),
    { kind: 'Light3', x: 7.98, y: 3.42, z: 2.5, tone: 'cool', src: 'Room1/room1 (5).jpg' }, { kind: 'Light2', x: 7.98, y: 3.66, z: 2.13, tone: 'warm', src: 'Room1/room1 (5).jpg' }, { kind: 'tube', x: 6.1, y: 1.46, z: 2.47, tone: 'cool' },
    { kind: 'tube', x: 3.54, y: 3.75, z: 2.2, tone: 'cool' }, { kind: 'bar', x: 3.52, y: 3.27, z: 1.88, tone: 'cool', len: 0.3 },
  ],
  items: [
    { id: 'object1', x: 0.004, y: 0.24, z: 1.58, face: [1, 0] }, { id: 'object1', x: 0.004, y: 2.27, z: 1.58, face: [1, 0] },
    { id: 'cupboard', x: 5.005, y: 4.04, z: 0, face: [1, 0], options: { nicheWidth: 0.11, sideMirror: true }, solid: [5, 3.36, 5.58, 5] },
  ],
  plates: [
    { x: 3.55, y: 0.02, z: 1.36, w: 0.19, h: 0.2 }, { x: 3.33, y: 3.3, z: 1.2, w: 0.09 }, { x: -0.4, y: 2.57, z: 1.3, w: 0.24, h: 0.18 }, { x: -2.98, y: 2.57, z: 1.2, w: 0.16 }, { x: -0.62, y: 4.98, z: 1.2, w: 0.12 },
    { x: -3.48, y: 0.95, z: 1.28 }, { x: -2.78, y: 0.02, z: 1.36, w: 0.2 }, { x: -0.4, y: 0.02, z: 1.12, w: 0.2 }, { x: -3.67, y: 0.8, z: 1.25, w: 0.18 }, { x: -5.03, y: 0.9, z: 1.5, w: 0.2 },
    { x: 4.6, y: 2.5, z: 1.25, w: 0.24 }, { x: 7.98, y: 4.6, z: 0.6, w: 0.22 }, { x: 7.1, y: 1.44, z: 1.1, w: 0.2 }, { x: 6.9, y: 4.98, z: 2.45, w: 0.09 }, { x: 4.05, y: 2.6, z: 1.2, w: 0.15 },
    { x: -1.85, y: 0.02, z: 2.6, w: 0.17, h: 0.17 }, { x: 4.22, y: 4.98, z: 2.2, w: 0.17, h: 0.17 },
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
