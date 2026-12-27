// First floor. All sizes are estimates in metres from the sketch and photos. See LAYOUT.md.
const HALL = '#dedfc8', BROWN = '#716850', PALE = '#c6d3df', BLUE = '#4a76b2', PEACH = '#e6cfb0', RUST = '#b08c69', VEST3 = '#ead6bd';
const BATH2 = '#c4bfb4', BATH3 = '#c3c4bb', OUT = '#a89789', OUT3 = '#c7c5c1', MOSS = '#746d58', MOSS_CEIL = '#625f4c', WHITE = '#e9e8e5';
const W = { reveal: '#eceae5' };
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const R = 3.3 / 19; // stairs2 riser: 19 risers from this floor to the second floor

const EDGE = { h: 3.05 }; // outer walls stop here: exterior.js draws the slab band above them

// Openings below are written with house coordinates; this turns them into a distance from the wall's `a` end.
const wall = (a, b, t, left, right, openings = [], extra = {}) => ({
  a, b, t, h: 3.3, left, right, ...W, ...extra,
  openings: openings.map(({ from, to, ...o }) => {
    const i = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 0 : 1;
    return { ...o, at: +Math.min(Math.abs(from - a[i]), Math.abs(to - a[i])).toFixed(3), w: +Math.abs(to - from).toFixed(3) };
  }),
});
const win = (from, to, style, z0 = 0.7, top = 2.1) => ({ kind: 'window', from, to, z0, h: +(top - z0).toFixed(3), style });
const slit = (from, to, z0, top) => win(from, to, 'slit', z0, top);
const door = (from, to, style, hinge, swing, angle = 86) => ({ kind: 'door', from, to, z0: 0, h: 2.1, style, hinge, swing, angle, open: true });

// Wardrobe on a wall that faces +x: four doors, top board that runs on over a hanging nook, and a locked drawer.
const wardrobe = (x, y0, y1, nook) => {
  const [n0, n1] = nook, q = (y1 - y0) / 4;
  return [
    { x, y: y0, z: 0.08, w: 0.37, d: y1 - y0, h: 2.14, mat: 'wood', solid: true, name: 'Wardrobe' },
    { x, y: y0 + 0.03, z: 0, w: 0.32, d: y1 - y0 - 0.06, h: 0.08, mat: 'white' },
    { x, y: y0 - 0.02, z: 2.22, w: 0.4, d: n1 - y0 + 0.02, h: 0.03, mat: 'darkwood' },
    ...[1, 2, 3].map((i) => ({ x: x + 0.369, y: y0 + i * q, z: 0.09, w: 0.004, d: 0.005, h: 2.12, mat: 'black' })),
    ...[q - 0.07, q + 0.05, 3 * q - 0.07, 3 * q + 0.05].map((o) => ({ x: x + 0.37, y: y0 + o, z: 1.1, w: 0.03, d: 0.018, h: 0.22, mat: 'steel' })),
    { x: x + 0.17, y: n0, z: 2.06, w: 0.025, d: n1 - n0, h: 0.025, mat: 'steel' },
    { x, y: n0, z: 0.86, w: 0.37, d: n1 - n0, h: 0.2, mat: 'wood', solid: true }, { x, y: n0, z: 1.06, w: 0.38, d: n1 - n0, h: 0.02, mat: 'white' }, { x, y: n0, z: 0.84, w: 0.38, d: n1 - n0, h: 0.02, mat: 'white' },
  ];
};

// Floating unit with three doors under the vestibule mirror. `front` is +1 when it faces +y, -1 when it faces -y.
const vanity = (x0, x1, yWall, front) => {
  const d = 0.33, y = front > 0 ? yWall : yWall - d, yf = front > 0 ? yWall + d : yWall - d - 0.02, s = (x1 - x0) / 3;
  return [
    { x: x0, y, z: 0.3, w: x1 - x0, d, h: 0.365, mat: 'darkwood', solid: true, name: 'Dressing unit' },
    ...[1, 2].map((i) => ({ x: x0 + i * s, y: front > 0 ? yf : yf + 0.017, z: 0.31, w: 0.005, d: 0.004, h: 0.345, mat: 'black' })),
    ...[0.8 * s, 1.8 * s, 2.2 * s].map((o) => ({ x: x0 + o, y: yf, z: 0.54, w: 0.03, d: 0.02, h: 0.03, mat: 'steel' })),
  ];
};

export default {
  id: 'first', name: 'First floor', z: 3.30, ceiling: 3.05,
  spawn: { x: 1.1, y: 2.55, yaw: 120 },
  tileOffset: [0.13, 0.32], tileSize: [0.83, 1.67],
  rooms: [
    { id: 'hall2', name: 'Hall 2', poly: rect(0, 2.18, 4.25, 5), ceiling: 3.05, ceilingColor: '#dcd9d0', floor: 'marble', photos: ['hall2', 'hall2/hall2 ceiling'] },
    { id: 'stairs2', name: 'Stairs 2', poly: rect(0, 0, 4.25, 2.18), ceiling: null, floor: 'marble', photos: ['stairs2', 'hall2/hall laptop plus cupboard'] },
    { id: 'room2', name: 'Bedroom 2', poly: rect(-3.5, 1.3, -0.15, 5), ceiling: 3.05, ceilingColor: '#dfe3e6', floor: 'marble', photos: ['Room2', 'Room2/room2 ceiling'] },
    { id: 'vest2', name: 'Bedroom 2 dressing', poly: rect(-3.5, 0, -2.6, 1.3), ceiling: 2.114, ceilingColor: WHITE, floor: 'marble', photos: ['Room2'] },
    { id: 'bath2', name: 'Bathroom 2', poly: rect(-2.48, 0, -0.15, 1.18), ceiling: 3.05, floor: 'darkTile', wallTile: { mat: 'greyWall', h: 2.1 }, dado: { mat: 'darkTile', h: 0.56 }, photos: ['Room2/room2 bathroom'] },
    { id: 'balcony2', name: 'Bedroom 2 balcony', poly: rect(-4.48, -0.2, -3.7, 3.43), ceiling: 2.25, ceilingColor: '#d9cfb9', floor: 'marble', outdoor: true, photos: ['Room2/room2 balcony'] },
    { id: 'room3', name: 'Bedroom 3', poly: [[4.4, 0], [7.26, 0], [8, 0.81], [8, 3.7], [4.4, 3.7]], ceiling: 3.05, ceilingColor: '#ebe6da', floor: 'marble', photos: ['Room3'] },
    { id: 'vest3', name: 'Bedroom 3 dressing', poly: rect(6.89, 3.7, 8, 5), ceiling: 2.114, ceilingColor: WHITE, floor: 'marble', photos: ['Room3'] },
    { id: 'bath3', name: 'Bathroom 3', poly: rect(4.4, 3.82, 6.77, 5), ceiling: 3.05, floor: 'darkTile', wallTile: { mat: 'taupe', h: 2.1 }, dado: { mat: 'darkTile', h: 0.56 }, photos: ['Room3/room3 bathroom'] },
    { id: 'balcony3', name: 'Bedroom 3 balcony', poly: [[8.2, 0.81], [9.1, 0.81], [9.1, 5.55], [8, 5.55], [8, 5.2], [8.2, 5.2]], ceiling: 2.45, ceilingColor: MOSS_CEIL, floor: 'marble', outdoor: true, photos: ['Room3/room3 balcony'] },
  ],
  walls: [
    // UP outer wall
    wall([-3.7, -0.1], [-2.54, -0.1], 0.2, OUT, PALE, [], EDGE),
    wall([-2.54, -0.1], [-0.075, -0.1], 0.2, OUT, BATH2, [win(-0.82, -0.22, 'bath', 1.62)], EDGE),
    wall([-0.075, -0.1], [4.325, -0.1], 0.2, OUT, HALL, [slit(0.19, 0.32, 1.18, 2.05), slit(0.56, 0.69, 1.18, 2.05), slit(0.93, 1.06, 1.18, 2.05), win(3.33, 3.84, 'wood1', 0.68)], EDGE),
    wall([4.325, -0.1], [7.304, -0.1], 0.2, OUT, PEACH, [win(5.29, 6.73, 'wood3', 0.68)], EDGE),
    // Cut corner and RIGHT outer wall
    wall([7.304, -0.1], [8.1, 0.771], 0.2, OUT, RUST, [], EDGE),
    wall([8.1, 0.771], [8.1, 3.76], 0.2, OUT3, RUST, [win(0.87, 1.41, 'wood1', 0.68), win(2.89, 3.43, 'wood1', 0.68)], EDGE),
    wall([8.1, 3.76], [8.1, 5.2], 0.2, OUT3, VEST3, [door(3.91, 4.67, 'teak', 'b', 'right')], EDGE),
    // DOWN outer wall
    wall([-3.7, 5.1], [-0.075, 5.1], 0.2, PALE, OUT, [win(-2.58, -1.1, 'white3')], EDGE),
    wall([-0.075, 5.1], [4.325, 5.1], 0.2, BROWN, OUT, [[0.155, 0.3], [0.53, 0.67], [0.89, 1.03], [3.31, 3.44], [3.66, 3.79], [4.0, 4.14]].map(([a, b]) => slit(a, b, 0.4, 2.08)), EDGE),
    wall([4.325, 5.1], [6.83, 5.1], 0.2, BATH3, OUT, [win(4.47, 5.07, 'bath', 1.62)], EDGE),
    wall([6.83, 5.1], [8.2, 5.1], 0.2, VEST3, OUT, [], EDGE),
    // LEFT outer wall
    wall([-3.6, -0.2], [-3.6, 1.24], 0.2, PALE, OUT, [door(0.34, 1.1, 'white', 'a', 'left')], EDGE),
    wall([-3.6, 1.24], [-3.6, 5.2], 0.2, PALE, OUT, [win(1.61, 2.62, 'white2')], EDGE),
    // Bedroom 2: hall wall, bathroom wall, dressing partition
    wall([-0.075, 0], [-0.075, 1.24], 0.15, HALL, BATH2),
    wall([-0.075, 1.24], [-0.075, 5], 0.15, HALL, BLUE, [door(1.41, 2.24, 'white', 'a', 'right', 84)]),
    wall([-3.5, 1.24], [-2.54, 1.24], 0.12, PALE, PALE, [{ kind: 'gap', from: -3.5, to: -2.6, z0: 0, h: 2.12 }]),
    wall([-2.54, 1.24], [-0.075, 1.24], 0.12, BATH2, PALE),
    wall([-2.54, 0], [-2.54, 1.18], 0.12, BATH2, PALE, [door(0.38, 1.14, 'slat', 'b', 'left', 88)]),
    // Bedroom 3: hall wall, bathroom wall, dressing partition
    wall([4.325, 0], [4.325, 3.76], 0.15, PEACH, HALL, [door(0.05, 0.88, 'white', 'a', 'left', 88)]),
    wall([4.325, 3.76], [4.325, 5], 0.15, BATH3, HALL),
    wall([4.4, 3.76], [6.83, 3.76], 0.12, PEACH, BATH3),
    wall([6.83, 3.76], [8, 3.76], 0.12, PEACH, VEST3, [{ kind: 'gap', from: 6.89, to: 8, z0: 0, h: 2.12 }]),
    wall([6.83, 3.82], [6.83, 5], 0.12, VEST3, BATH3, [door(3.86, 4.62, 'slat', 'a', 'right', 88)]),
    // Bedroom 3 balcony: end wall with the perforated panel, and the two piers at the side return
    { a: [8.1, 0.71], b: [9.15, 0.71], t: 0.2, h: 2.45, left: OUT, right: MOSS, openings: [{ kind: 'gap', at: 0.49, w: 0.3, z0: 0.24, h: 1.95 }] },
    { a: [8.2, 5.125], b: [8.48, 5.125], t: 0.15, h: 2.45, left: MOSS, right: MOSS },
    { a: [9.0, 5.15], b: [9.15, 5.15], t: 0.2, h: 2.45, left: MOSS, right: MOSS },
  ],
  ceilings: [
    // Hall 2: stepped tray with the fan panel in the middle
    { poly: rect(0.6, 2.85, 3.67, 4.4), z: 2.99, top: 3.05, color: '#c4bfb4' },
    { poly: rect(0.99, 3.25, 3.3, 3.98), z: 2.985, color: '#f1e6b4' },
    // Lowered dressing areas, balconies
    { poly: rect(-3.5, 0, -2.6, 1.18), z: 2.12, top: 3.05, color: WHITE }, { poly: rect(6.89, 3.82, 8, 5), z: 2.12, top: 3.05, color: WHITE },
    { poly: rect(-4.48, -0.2, -3.7, 3.43), z: 2.25, color: '#d9cfb9' },
    { poly: [[8.2, 0.61], [9.15, 0.61], [9.15, 5.6], [8, 5.6], [8, 5.2], [8.2, 5.2]], z: 2.45, color: MOSS_CEIL },
  ],
  coves: [
    { pts: rect(0.29, 2.53, 3.96, 4.7), closed: true, z: 3.05, tone: 'warm', width: 0.32 },
    { pts: rect(0.6, 2.85, 3.67, 4.4), closed: true, z: 3.05, tone: 'warm', width: 0.22, glow: 'out', k: 0.5 },
    { pts: rect(0.99, 3.25, 3.3, 3.98), closed: true, z: 2.983, tone: 'warm', width: 0.3 },
    { pts: [[-0.44, 1.64], [-3.17, 1.64], [-3.17, 4.68], [-0.44, 4.68], [-0.44, 3.8], [-2.23, 3.8], [-2.23, 2.55], [-0.44, 2.55]], closed: true, z: 3.05, tone: 'warm', width: 0.22 },
    { pts: [[7.69, 0.92], [7.12, 0.31], [4.73, 0.31], [4.73, 3.43], [7.05, 3.43], [7.67, 2.85], [7.67, 2.5], [5.9, 2.5], [5.9, 1.21], [7.69, 1.21]], closed: true, z: 3.05, tone: 'warm', width: 0.22 },
  ],
  stairs: [
    // Stairs 2: two straight steps, two triangular steps in the corner, eight steps along the UP wall
    { x: 0, y: 0.87, w: 0.87, d: 0.43, dir: '-y', z0: 0, risers: 2, rise: R, mat: 'greyTile', skirt: 'a', skirtMat: 'greyTile' },
    { x: 0, y: 0, w: 0.87, d: 0.87, dir: '-y', z0: 2 * R, risers: 1, rise: R, mat: 'greyTile', poly: [[0, 0], [0.87, 0.87], [0, 0.87]] },
    { x: 0, y: 0, w: 0.87, d: 0.87, dir: '+x', z0: 3 * R, risers: 1, rise: R, mat: 'greyTile', poly: [[0, 0], [0.87, 0], [0.87, 0.87]] },
    { x: 0.87, y: 0, w: 1.92, d: 0.87, dir: '+x', z0: 4 * R, risers: 8, rise: R, mat: 'greyTile', skirt: 'a', skirtMat: 'greyTile' },
    // Corner landing, one step, second corner platform, then back to the LEFT and up to the top landing
    { x: 2.79, y: 0, w: 1.46, d: 0.87, dir: '+x', z0: 12 * R, risers: 1, rise: R, mat: 'greyTile', skirt: 'a', skirtMat: 'greyTile' },
    { x: 3.25, y: 0.87, w: 1.0, d: 0.25, dir: '+y', z0: 13 * R, risers: 1, rise: R, mat: 'greyTile', skirt: 'b', skirtMat: 'greyTile' },
    { x: 3.25, y: 1.12, w: 1.0, d: 0.86, dir: '+y', z0: 14 * R, risers: 1, rise: R, mat: 'greyTile', skirt: 'b', skirtMat: 'greyTile' },
    { x: 2.53, y: 1.1, w: 0.72, d: 0.88, dir: '-x', z0: 15 * R, risers: 3, rise: R, mat: 'greyTile', skirt: 'b', skirtMat: 'greyTile' },
    { x: 0, y: 1.1, w: 2.53, d: 0.88, dir: '-x', z0: 18 * R, risers: 1, rise: R, mat: 'greyTile' },
  ],
  railings: [
    // Around the opening over stairs 1; open at the head of the short flight
    { pts: [[0, 4.06, 0], [3.31, 4.06, 0], [3.31, 3.0, 0]], h: 0.95, panels: true, posts: [[3.31, 4.06, 0], [3.31, 3.0, 0]] },
    // Stairs 2, lower and upper runs
    { pts: [[0.85, 1.28, R], [0.85, 0.87, 3 * R], [2.79, 0.85, 13 * R], [3.23, 0.85, 13 * R]], h: 0.95, panels: true, posts: [[0.85, 1.28, 0], [0.85, 0.87, 2 * R], [3.23, 0.85, 13 * R]] },
    { pts: [[3.23, 0.85, 13 * R], [3.23, 1.12, 15 * R]], h: 0.95, panels: false },
    { pts: [[3.23, 1.12, 15 * R], [2.53, 1.12, 19 * R], [0, 1.12, 19 * R]], h: 0.95, panels: true, posts: [[3.23, 1.12, 15 * R]] },
    // Balconies
    { pts: [[-3.7, -0.16, 0], [-4.44, -0.16, 0], [-4.44, 3.39, 0], [-3.7, 3.39, 0]], h: 0.97, panels: false },
    { pts: [[9.07, 0.81, 0], [9.07, 5.05, 0]], h: 0.97, panels: false },
    { pts: [[9.07, 5.25, 0], [9.07, 5.52, 0], [8.03, 5.52, 0], [8.03, 5.2, 0]], h: 0.97, panels: false },
  ],
  panels: [
    { a: [8.59, 0.71], b: [8.89, 0.71], z0: 0.24, h: 1.95, kind: 'grille', mat: 'blackMetal' },
    { a: [-2.85, 0.012], b: [-3.25, 0.012], z0: 0.67, h: 1.24, kind: 'mirror' },
    { a: [7.25, 4.988], b: [7.65, 4.988], z0: 0.67, h: 1.24, kind: 'mirror' },
    { a: [-1.95, 0.012], b: [-2.4, 0.012], z0: 1.18, h: 0.7, kind: 'mirror' },
    { a: [6.22, 4.988], b: [6.67, 4.988], z0: 1.18, h: 0.7, kind: 'mirror' },
  ],
  fans: [
    { x: 2.13, y: 3.61, z: 2.68, color: '#241f1d', r: 0.62 }, { x: -2.0, y: 3.17, z: 2.75, color: '#5f93b0', r: 0.62 }, { x: 6.32, y: 1.86, z: 2.7, color: '#6f7a66', r: 0.62 },
  ],
  boxes: [
    // Black granite ledge under the stairwell railing, and the edge of the top step: stairs1 (3)
    { x: 0, y: 3.96, z: 0, w: 3.37, d: 0.15, h: 0.02, mat: 'granite', name: 'Railing ledge' }, { x: 3.2, y: 3.0, z: 0, w: 0.17, d: 0.96, h: 0.02, mat: 'granite', name: 'Railing ledge' }, { x: 3.36, y: 2.8, z: 0, w: 0.89, d: 0.2, h: 0.004, mat: 'granite', name: 'Top step edge' },
    // Hall 2: beam, lit shelf on the brown wall, distribution panel
    { x: 0, y: 1.98, z: 2.9, w: 4.25, d: 0.14, h: 0.4, color: HALL, name: 'Beam' }, { x: 0, y: 2.12, z: 2.9, w: 4.25, d: 0.06, h: 0.39, color: HALL, name: 'Beam' },
    // Solid wall beside the upper flight, following its underside: stairs2 (9) and hall2 ceiling (4)
    ...[[3.25, 4.25, 14 * R - 0.12], [3.01, 3.25, 15 * R - 0.13], [2.77, 3.01, 16 * R - 0.13], [2.53, 2.77, 17 * R - 0.13]].map(([a, b, z]) => ({ x: a, y: 1.98, z, w: b - a, d: 0.07, h: 2.9 - z, color: HALL, name: 'Wall beside stairs 2' })),
    // Grey tile border where the landings and corner steps meet the walls: stairs2 (1) and (9)
    ...[[0, 0, 2, 0.012, 0.87, R], [0, 0, 3, 0.87, 0.012, R], [4.238, 0, 13, 0.012, 0.87, 0], [3.25, 1.968, 15, 1, 0.012, 0], [0, 1.1, 19, 0.012, 0.88, 0], [0.99, 1.968, 19, 1.54, 0.012, 0]].map(([x, y, n, w, d, up]) => ({ x, y, z: n * R, w, d, h: 0.1 + up, mat: 'greyTile', name: 'Stair border' })),
    { x: 1.19, y: 4.82, z: 2.13, w: 1.97, d: 0.18, h: 0.05, mat: 'darkwood', name: 'Shelf' },
    { x: 0, y: 2.93, z: 1.42, w: 0.015, d: 0.4, h: 0.3, mat: 'white', name: 'Distribution panel' },
    // Laptop cupboard under stairs 2: two doors over a drop-down desk flap, facing RIGHT
    { x: 2.2, y: 0, z: 0.78, w: 0.3, d: 0.62, h: 0.88, mat: 'wood', solid: true, name: 'Laptop cupboard' },
    { x: 2.5, y: 0.01, z: 1.14, w: 0.003, d: 0.6, h: 0.006, mat: 'black' }, { x: 2.5, y: 0.307, z: 1.146, w: 0.003, d: 0.006, h: 0.51, mat: 'black' },
    ...[[0.25, 1.4], [0.36, 1.4], [0.3, 1.07]].map(([y, z]) => ({ x: 2.5, y, z, w: 0.025, d: 0.03, h: 0.03, mat: 'steel' })),
    // Four-door cupboard on the UP wall above the stairs
    { x: 0.61, y: 0, z: 2.22, w: 1.75, d: 0.035, h: 0.85, mat: 'darkwood', name: 'Stair cupboard' },
    ...[1.05, 1.485, 1.92].map((x) => ({ x, y: 0.035, z: 2.23, w: 0.005, d: 0.003, h: 0.83, mat: 'black' })), ...[0.99, 1.1, 1.86, 1.97].map((x) => ({ x, y: 0.035, z: 2.6, w: 0.03, d: 0.025, h: 0.03, mat: 'steel' })),
    // Bedroom 2
    ...wardrobe(-3.5, 2.97, 4.6, [4.6, 5]),
    { x: -0.46, y: 4.55, z: 0.18, w: 0.31, d: 0.45, h: 0.33, mat: 'white' }, { x: -0.472, y: 4.58, z: 0.21, w: 0.012, d: 0.39, h: 0.27, mat: 'darkwood' }, { x: -0.47, y: 4.54, z: 0.51, w: 0.32, d: 0.46, h: 0.02, mat: 'darkwood', solid: true, name: 'Bedside drawer' },
    { x: -3.5, y: 1.3, z: 2.21, w: 0.93, d: 0.02, h: 0.81, mat: 'darkwood', name: 'Loft cupboard' }, { x: -3.035, y: 1.32, z: 2.22, w: 0.005, d: 0.003, h: 0.79, mat: 'black' },
    ...vanity(-3.5, -2.6, 0, 1),
    // Bedroom 3
    ...wardrobe(4.4, 1.62, 3.28, [3.28, 3.7]),
    { x: 6.87, y: 3.68, z: 2.21, w: 1.13, d: 0.02, h: 0.81, mat: 'darkwood', name: 'Loft cupboard' }, { x: 7.435, y: 3.677, z: 2.22, w: 0.005, d: 0.003, h: 0.79, mat: 'black' },
    ...vanity(6.89, 8, 5, -1),
    // Bathroom 2: toilet, basin, rain shower, mixer, towel rack
    { x: -0.92, y: 0.56, z: 0, w: 0.38, d: 0.6, h: 0.4, mat: 'ceramic', solid: true, name: 'Toilet' }, { x: -0.92, y: 0.98, z: 0.4, w: 0.38, d: 0.2, h: 0.38, mat: 'ceramic' }, { x: -0.94, y: 0.54, z: 0.4, w: 0.42, d: 0.46, h: 0.035, mat: 'white' },
    { x: -2.42, y: 0, z: 0.72, w: 0.44, d: 0.36, h: 0.13, mat: 'ceramic', solid: true, name: 'Basin' }, { x: -2.38, y: 0.06, z: 0.845, w: 0.36, d: 0.26, h: 0.008, color: '#dfe2e2' }, { x: -2.22, y: 0.06, z: 0.42, w: 0.05, d: 0.05, h: 0.3, mat: 'ceramic' }, { x: -2.215, y: 0.02, z: 0.85, w: 0.03, d: 0.13, h: 0.09, mat: 'steel' },
    { x: -1.35, y: 0, z: 2.2, w: 0.03, d: 0.42, h: 0.03, mat: 'steel' }, { x: -1.445, y: 0.3, z: 2.17, w: 0.22, d: 0.22, h: 0.015, mat: 'steel' }, { x: -1.44, y: 0, z: 0.95, w: 0.22, d: 0.09, h: 0.06, mat: 'steel' }, { x: -1.35, y: 0, z: 0.8, w: 0.03, d: 0.16, h: 0.03, mat: 'steel' },
    ...[0, 1, 2, 3].map((i) => ({ x: -0.2 - i * 0.05, y: 0.12, z: 1.66 + i * 0.05, w: 0.02, d: 0.52, h: 0.015, mat: 'steel' })),
    // Bathroom 3
    { x: 4.82, y: 3.84, z: 0, w: 0.38, d: 0.6, h: 0.4, mat: 'ceramic', solid: true, name: 'Toilet' }, { x: 4.82, y: 3.82, z: 0.4, w: 0.38, d: 0.2, h: 0.38, mat: 'ceramic' }, { x: 4.8, y: 4.0, z: 0.4, w: 0.42, d: 0.46, h: 0.035, mat: 'white' },
    { x: 6.24, y: 4.64, z: 0.72, w: 0.44, d: 0.36, h: 0.13, mat: 'ceramic', solid: true, name: 'Basin' }, { x: 6.28, y: 4.68, z: 0.845, w: 0.36, d: 0.26, h: 0.008, color: '#dfe2e2' }, { x: 6.44, y: 4.89, z: 0.42, w: 0.05, d: 0.05, h: 0.3, mat: 'ceramic' }, { x: 6.445, y: 4.85, z: 0.85, w: 0.03, d: 0.13, h: 0.09, mat: 'steel' },
    { x: 5.62, y: 4.58, z: 2.2, w: 0.03, d: 0.42, h: 0.03, mat: 'steel' }, { x: 5.525, y: 4.48, z: 2.17, w: 0.22, d: 0.22, h: 0.015, mat: 'steel' }, { x: 5.53, y: 4.91, z: 0.95, w: 0.22, d: 0.09, h: 0.06, mat: 'steel' }, { x: 5.62, y: 4.84, z: 0.8, w: 0.03, d: 0.16, h: 0.03, mat: 'steel' },
    ...[0, 1, 2, 3].map((i) => ({ x: 4.43 + i * 0.05, y: 4.36, z: 1.66 + i * 0.05, w: 0.02, d: 0.52, h: 0.015, mat: 'steel' })),
    // Bedroom 3 balcony: up and down wall light body
    { x: 8.2, y: 2.1, z: 1.54, w: 0.07, d: 0.08, h: 0.12, mat: 'blackMetal', name: 'Balcony wall light' },
  ],
  lights: [
    // Hall 2
    ...[[0.78, 3.04], [3.42, 3.04], [0.78, 4.2], [3.46, 4.2]].map(([x, y]) => ({ kind: 'spot', x, y, z: 2.99, tone: 'warm', src: 'hall2/hall2 ceiling/hall2 ceiling (5).jpg' })),
    ...[[2.12, 2.36], [2.12, 4.85], [0.15, 3.6], [4.1, 3.6]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'cool', src: 'hall2/hall2 ceiling/hall2 ceiling (1).jpg' })),
    { kind: 'Light4', x: 4.24, y: 3.46, z: 2.57, normal: [-1, 0, 0], tone: 'cool', src: 'hall2/hall2 (11).jpg' },
    { kind: 'Light2', x: 4.23, y: 4.56, z: 2.27, normal: [-1, 0, 0], tone: 'warm', src: 'hall2/hall2 (11).jpg' },
    { kind: 'tube', x: 0.04, y: 2.48, z: 2.48, normal: [1, 0, 0], len: 1.13, tone: 'cool', src: 'hall2/hall2 (10).jpg' },
    ...[1.45, 2.16, 2.88].map((x) => ({ kind: 'spot', x, y: 4.91, z: 2.125, tone: 'warm', src: 'hall2/hall2 (5).jpg' })),
    ...[0.228, 0.6, 0.96, 3.375, 3.725, 4.07].map((x) => ({ kind: 'spot', x, y: 5.08, z: 2.07, normal: [0, 0, -1], tone: 'cool', src: 'hall2/hall2 (4).jpg' })),
    { kind: 'downlight', x: 3.75, y: 1.54, z: 14 * R - 0.005, tone: 'warm', src: 'hall2/hall2 (11).jpg' },
    { kind: 'downlight', x: 3.61, y: 0.37, z: 12 * R - 0.005, tone: 'warm', src: 'hall2/hall2 ceiling/hall2 ceiling (4).jpg' },
    // Stairs 2. The pendants, wall light and tube hang above the second floor surface.
    ...[0.255, 0.625, 0.995].map((x) => ({ kind: 'spot', x, y: -0.08, z: 2.04, normal: [0, 0, -1], tone: 'cool', src: 'stairs2/stairs2 (6).jpg' })),
    ...[0.9, 2.1, 3.3].map((x) => ({ kind: 'Light5', x, y: 0.95, z: 6.02, normal: [0, 0, -1], tone: 'warm', src: 'stairs2/stairs2 (2).jpg' })),
    { kind: 'Light3', x: 2.12, y: 1.96, z: 5.72, normal: [0, -1, 0], tone: 'cool', src: 'stairs2/stairs2 (2).jpg' },
    { kind: 'tube', x: 2.2, y: 0.04, z: 5.6, normal: [0, 1, 0], len: 1.13, tone: 'cool', src: 'stairs2/stairs2 (2).jpg' },
    // Bedroom 2
    ...[[-0.3, 3.15], [-3.34, 3.17], [-1.83, 1.48], [-1.83, 4.85]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'cool', src: 'Room2/room2 ceiling/room2 ceiling (5).jpg' })),
    ...[2.81, 3.11, 3.41].map((y) => ({ kind: 'spot', x: -0.82, y, z: 3.05, tone: 'warm', src: 'Room2/room2 ceiling/room2 ceiling (5).jpg' })),
    { kind: 'Light2', x: -0.17, y: 3.77, z: 2.17, normal: [-1, 0, 0], tone: 'warm', src: 'Room2/room2 (2).jpg' },
    { kind: 'Light4', x: -3.49, y: 3.19, z: 2.65, normal: [1, 0, 0], tone: 'cool', src: 'Room2/room2 (4).jpg' },
    { kind: 'tube', x: -1.84, y: 1.34, z: 2.47, normal: [0, 1, 0], len: 1.1, tone: 'cool', src: 'Room2/room2 (3).jpg' },
    { kind: 'downlight', x: -3.05, y: 0.42, z: 2.12, tone: 'cool', src: 'Room2/room2 (6).jpg' }, { kind: 'Light2', x: -3.05, y: 0.02, z: 2.04, normal: [0, 1, 0], tone: 'warm', src: 'Room2/room2 (6).jpg' },
    { kind: 'tube', x: -1.3, y: 1.14, z: 2.62, normal: [0, -1, 0], len: 0.6, tone: 'cool', src: 'Room2/room2 bathroom/room2 bathroom (3).jpg' }, { kind: 'bar', x: -2.17, y: 0.03, z: 1.98, normal: [0, 1, 0], len: 0.3, tone: 'cool', src: 'Room2/room2 bathroom/room2 bathroom (2).jpg' },
    ...[1.73, 3.24].map((y) => ({ kind: 'downlight', x: -4.25, y, z: 2.25, tone: 'warm', src: 'Room2/room2 balcony/room2 balcony (1).jpg' })),
    // Bedroom 3
    ...[[4.55, 0.14], [7.52, 0.51], [7.47, 3.24], [4.58, 3.53]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 3.05, tone: 'cool', src: 'Room3/room3 (6).jpg' })),
    ...[1.53, 1.86, 2.18].map((y) => ({ kind: 'spot', x: 7.37, y, z: 3.05, tone: 'warm', src: 'Room3/room3 (6).jpg' })),
    { kind: 'Light2', x: 7.98, y: 2.13, z: 2.16, normal: [-1, 0, 0], tone: 'warm', src: 'Room3/room3 (6).jpg' },
    { kind: 'Light4', x: 6.2, y: 3.69, z: 2.55, normal: [0, -1, 0], tone: 'cool', src: 'Room3/room3 (7).jpg' },
    { kind: 'tube', x: 4.44, y: 1.88, z: 2.71, normal: [1, 0, 0], len: 1.12, tone: 'cool', src: 'Room3/room3 (4).jpg' },
    { kind: 'downlight', x: 7.45, y: 4.58, z: 2.12, tone: 'cool', src: 'Room3/room3 (13).jpg' }, { kind: 'Light2', x: 7.45, y: 4.98, z: 2.04, normal: [0, -1, 0], tone: 'warm', src: 'Room3/room3 (13).jpg' },
    { kind: 'tube', x: 5.6, y: 3.86, z: 2.62, normal: [0, 1, 0], len: 0.6, tone: 'cool', src: 'Room3/room3 bathroom/room3 bathroom (5).jpg' }, { kind: 'bar', x: 6.44, y: 4.97, z: 1.98, normal: [0, -1, 0], len: 0.3, tone: 'cool', src: 'Room3/room3 bathroom/room3 bathroom (4).jpg' },
    ...[[8.74, 1.2], [8.74, 2.71], [8.74, 5.36]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 2.45, tone: 'cool', src: 'Room3/room3 balcony/room3 balcony (3).jpg' })),
    { kind: 'spot', x: 8.24, y: 2.14, z: 1.67, normal: [0, 0, 1], tone: 'warm', src: 'Room3/room3 balcony/room3 balcony (3).jpg' }, { kind: 'spot', x: 8.24, y: 2.14, z: 1.53, normal: [0, 0, -1], tone: 'warm', src: 'Room3/room3 balcony/room3 balcony (3).jpg' },
  ],
  voids: [[[0, 4.1], [3.35, 4.1], [3.35, 3.0], [4.25, 3.0], [4.25, 5], [0, 5]]],
  notes: [
    'Scale: ceiling height is assumed 3.05 m. Window and door heads then solve to 2.10 to 2.13 m in room2 (1) to (4), room3 (4) to (7) and hall2 (5), (10), (11), (12).',
    'Upstairs floor tiles solve to about 0.83 x 1.67 m, a 2 to 1 shape: room2 (1), (2), (3) and room3 (5), (7). If they are 0.80 x 1.60 m tiles, the real rooms are about 4 percent smaller than drawn.',
    'Bedroom 2 solves to 3.44 x 3.67 m from room2 (1) to (4). Drawn 3.35 x 3.70 so its LEFT wall stands on the ground floor wall.',
    'Bedroom 3 solves to 3.71 x 3.74 m with a corner cut of 0.76 x 0.81 m from room3 (4) to (7). Drawn 3.60 x 3.70 so its RIGHT wall stands on the ground floor wall.',
    'Hall 2 solves to 4.4 m wide from hall2 (5), (10), (11), (12). Drawn 4.25 to meet the wall beside stairs 1.',
    'Both bathrooms measure about 1.10 m wide in room2 bathroom (1), (2) and room3 bathroom (2). Drawn 1.18 m, the space left inside the outer walls.',
    'Bathroom lengths are not measured directly. They fill the space between the hall wall and the dressing partition.',
    'Bathroom doors measure about 0.69 m in room2 bathroom (2) and room3 bathroom (2). Drawn 0.76 m so visitors can walk through easily.',
    'Bathroom door faces: slatted wood on the dressing side in room2 (6) and room3 (14), plain gold-brown inside in room2 bathroom (2). Only the slatted face is drawn.',
    'Stairs 2 step count: 2 straight, 2 triangular, 8 along the wall, a corner landing, 1 step, a second platform, then 4 more. That is 19 risers in stairs2 (1), (5), (6), (9), hall2 (12) and hall2 ceiling (4). 20 is possible, because the newel post hides part of the first flight.',
    'Stairs 2 riser is 3.30 / 19 = 0.174 m. The photos give about 0.163 to 0.171 m.',
    'The top landing of stairs 2 is part of the stairs list here, with its surface at 3.30 above this floor.',
    'Pendants, wall light and tube over stairs 2 are placed by eye from stairs2 (2). Their heights use the 2.72 m ceiling in top.js.',
    'Balcony 2 is about 0.78 m wide and ends 3.43 m down the wall: room2 balcony (1). Its UP end is assumed level with the house corner.',
    'Balcony 3 solves to 0.82 m clear width with an end wall of 0.92 m in room3 balcony (3). It has a short side return past the house corner: room3 balcony (2), (6). The gap between the two piers is about 0.5 m, as photographed.',
    'The balcony 3 panel solves to 0.22 to 0.30 m wide and 1.72 to 1.95 m tall. The upper values are drawn, to match exterior.js.',
    'Balcony ceilings solve to about 2.1 to 2.25 m (balcony 2) and 2.36 to 2.45 m (balcony 3) against the window heads.',
    'Fittings that are off in the photos are drawn lit: four round fittings around the hall 2 ceiling, the hall 2 tube, the bedroom 3 tube, one bedroom 3 downlight, the light by the bedroom 3 door and the bathroom 2 mirror light.',
    'The four round fittings around the hall 2 ceiling are assumed to be cool downlights like the matching ones in the ground floor hall.',
    'The bedroom 3 wall light is assumed to be the same model as Light4. Glare hides its middle in room3 (7).',
    'Two bare wiring points in the hall 2 ceiling, all switchboards and all sockets are left out.',
    'The UP side of the house has white and green projecting frames in the outside photos. They are not drawn here.',
    'Wall colours are matched by eye to daylight photos.',
  ],
};
