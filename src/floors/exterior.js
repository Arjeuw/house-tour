// Outside of the house. Heights are from the ground floor surface; the paving is about 0.48 lower.
// Sizes are estimates in metres, solved from outside (1), (2), (4), (5) together (see notes and LAYOUT.md).
const OUT = '#a89789', WHITE = '#e6e8e6', GREEN = '#4d5140', PLASTER = '#b3a593';
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const G = -0.48;                                   // paving level
const bx = (x0, y0, z0, x1, y1, z1, look, extra = {}) => ({ x: x0, y: y0, z: z0, w: +(x1 - x0).toFixed(3), d: +(y1 - y0).toFixed(3), h: +(z1 - z0).toFixed(3), ...(look[0] === '#' ? { color: look } : { mat: look }), ...extra });
// Wall strips that follow the outer walls: plinth below the ground floor.
const plinth = (a, b, mat) => ({ a, b, t: 0.2, z0: G, h: -G, left: OUT, right: OUT, ...(mat ? { leftMat: mat } : {}) });

export default {
  id: 'exterior', name: 'Outside', z: 0, ceiling: 3.05,
  spawn: { x: 10.2, y: 0.2, yaw: 285 },
  rooms: [
    { id: 'entrance', name: 'Entrance', poly: [[4.8, -1.25], [8.2, -1.25], [8.2, 2.07], [7.63, 1.22], [4.8, 1.22]], z: G, floor: 'paving', outdoor: true, photos: ['Entrance'] },
    { id: 'porch', name: 'Car porch', poly: rect(8.2, -1.25, 12.5, 6.2), z: G, floor: 'paving', outdoor: true, photos: ['Outside ( Final )'] },
    { id: 'uppath', name: 'Path, entrance side', poly: rect(-5.25, -1.25, 4.8, -0.2), z: G, floor: 'paving', outdoor: true, photos: ['Outside ( Final )'] },
    { id: 'downpath', name: 'Side passage', poly: rect(-3.7, 5.2, 8.2, 6.2), z: G, floor: 'paving', outdoor: true, photos: ['Outside ( Final )'] },
    { id: 'rearyard', name: 'Rear yard', poly: rect(-5.1, 2.9, -3.7, 6.2), z: G, floor: 'paving', outdoor: true, photos: ['Outside ( Final )'] },
  ],
  walls: [
    plinth([-5.25, -0.1], [4.8, -0.1]), plinth([4.7, 0], [4.7, 1.22]), plinth([4.6, 1.32], [7.58, 1.32], 'cladding'), plinth([7.58, 1.32], [8.1, 2.1], 'cladding'), plinth([8.1, 2.1], [8.1, 5.2], 'cladding'),
    plinth([8, 5.1], [-3.7, 5.1]), plinth([-3.6, 5], [-3.6, 2.9]), plinth([-3.7, 2.8], [-5.25, 2.8]), plinth([-5.15, 2.7], [-5.15, 0]),
    // Boundary walls
    { a: [-5.35, -1.35], b: [8.1, -1.35], t: 0.2, z0: G, h: 1.7, left: '#8e8a82', right: PLASTER },
    { a: [12.6, -1.25], b: [12.6, 6.4], t: 0.2, z0: G, h: 1.5, left: PLASTER, right: PLASTER },
    { a: [12.5, 6.3], b: [-5.2, 6.3], t: 0.2, z0: G, h: 1.4, left: PLASTER, right: PLASTER },
    { a: [-5.2, 6.2], b: [-5.2, 2.9], t: 0.2, z0: G, h: 1.4, left: PLASTER, right: PLASTER },
    { a: [-5.35, -0.2], b: [-5.35, -1.25], t: 0.2, z0: 0.62, h: 0.6, left: PLASTER, right: PLASTER },
  ],
  ceilings: [{ poly: [[4.8, -0.2], [8.2, -0.2], [8.2, 2.07], [7.63, 1.22], [4.8, 1.22]], z: 3.05, color: '#e4e4e0' }],
  stairs: [
    // Entrance: landing at door level, then two steps down to the paving
    { room: 'entrance', x: 4.8, y: -0.2, w: 0.5, d: 1.42, dir: '-x', z0: G, risers: 1, rise: 0.48, mat: 'granite', riserMat: 'greyTile' },
    { room: 'entrance', x: 5.3, y: -0.2, w: 0.6, d: 1.42, dir: '-x', z0: G, risers: 2, rise: 0.16, mat: 'granite', riserMat: 'greyTile' },
    // Work area door
    // Raised tiled path to the door, one step down at its far end, and the dark washing area beside it: outside (8)
    { room: 'rearyard', x: -4.57, y: 2.9, w: 0.87, d: 2.1, dir: '-y', z0: G, risers: 1, rise: 0.32, mat: 'paving', sideMat: 'paving' },
    { room: 'rearyard', x: -4.57, y: 5.0, w: 0.87, d: 0.3, dir: '-y', z0: G, risers: 1, rise: 0.16, mat: 'paving', sideMat: 'paving' },
    { room: 'rearyard', x: -5.1, y: 2.9, w: 0.53, d: 2.1, dir: '-y', z0: G, risers: 1, rise: 0.26, mat: 'wetFloor', riserMat: 'paving', sideMat: 'paving' },
  ],
  panels: [
    // Patterned vertical screen in the corner pier. The balcony screen is in first.js.
    { a: [7.72, -0.2], b: [7.9, -0.2], z0: 3.73, h: 2.15, kind: 'grille', repeat: 0.18 },
    // Gate, and the low grille doors at the end of the entrance side path
    { a: [8.4, -1.35], b: [12.5, -1.35], z0: G + 0.05, h: 1.6, kind: 'grille', repeat: 0.32, solid: true },
    { a: [-5.35, -0.2], b: [-5.35, -1.25], z0: G + 0.02, h: 1.06, kind: 'grille', repeat: 0.2, solid: true },
  ],
  boxes: [
    // Washing area by the work area door: tile strip along the walls, and the tap on the boundary wall
    bx(-5.1, 2.9, -0.22, -4.57, 2.914, -0.11, 'paving'), bx(-5.1, 2.914, -0.22, -5.086, 5.0, -0.11, 'paving'), bx(-4.57, 2.9, -0.16, -3.7, 2.914, -0.05, 'paving'),
    bx(-5.1, 3.215, 0.525, -5.09, 3.285, 0.595, 'steel'), bx(-5.09, 3.235, 0.545, -4.99, 3.265, 0.575, 'white'), bx(-5.012, 3.237, 0.49, -4.985, 3.263, 0.55, 'white'), bx(-5.05, 3.242, 0.575, -5.03, 3.258, 0.6, 'white'), bx(-5.075, 3.24, 0.6, -5.005, 3.26, 0.612, '#d8622a'),
    // Land around the plot and the drive at the gate
    bx(-14, -12, -0.7, 24, 16, -0.5, 'grass'), bx(8.2, -7, -0.6, 12.6, -1.45, -0.49, '#8f8a82'),
    // White frame round the first floor window
    bx(3.34, -0.9, 2.8, 7.38, -0.2, 2.92, WHITE), bx(3.34, -0.9, 5.42, 7.38, -0.2, 5.54, WHITE), bx(7.25, -0.9, 2.92, 7.38, -0.2, 5.42, WHITE), bx(4.8, -0.2, 2.8, 8.2, 0.2, 3.04, WHITE),
    // Green frame round the stair slits, with its white cap
    bx(3.16, -1.04, 2.34, 3.34, -0.2, 6.47, GREEN), bx(-0.05, -1.04, 2.34, 0.13, -0.2, 6.47, GREEN), bx(0.13, -1.04, 5.43, 3.16, -0.2, 6.47, GREEN), bx(-0.17, -1.15, 6.47, 3.47, -0.2, 6.57, WHITE),
    // Green band over the ground floor windows, the tall green pier at the rear, and a small ledge
    bx(0.13, -0.95, 2.34, 3.16, -0.2, 2.5, GREEN), bx(-3.5, -0.95, 2.34, -0.05, -0.2, 2.5, GREEN), bx(-3.7, -0.95, 2.34, -3.5, -0.2, 9.33, GREEN), bx(-1.34, -0.7, 5.6, -0.05, -0.2, 5.7, WHITE),
    // Plank cladding on the front corner, cut round the bedroom window and the terrace opening
    bx(6.38, -0.225, 2.92, 7.25, -0.2, 3.96, 'cladding', { name: 'cladding' }), bx(6.75, -0.225, 3.96, 7.25, -0.2, 5.42, 'cladding'), bx(6.38, -0.225, 5.54, 7.505, -0.2, 7.54, 'cladding'),
    bx(7.02, -0.225, 7.54, 7.505, -0.2, 8.73, 'cladding'), bx(6.38, -0.225, 8.73, 7.505, -0.2, 9.32, 'cladding'), bx(7.48, -0.2, 6.6, 7.505, 0.95, 9.32, 'cladding'),
    // Corner pier with its screen, in front of the cut corner of Bedroom 3
    bx(7.47, -0.28, 2.785, 7.72, -0.1, 6.42, OUT), bx(7.9, -0.28, 2.785, 8.2, -0.1, 6.42, OUT), bx(7.72, -0.28, 2.785, 7.9, -0.1, 3.73, OUT), bx(7.72, -0.28, 5.88, 7.9, -0.1, 6.42, OUT), bx(7.47, -0.1, 2.785, 8.2, 0.6, 3.29, OUT),
    // Bedroom 3 balcony: green face on the end wall of first.js, roof, and the green fin up to the terrace
    bx(8.2, 0.59, 3.28, 8.59, 0.608, 5.76, GREEN), bx(8.89, 0.59, 3.28, 9.15, 0.608, 5.76, GREEN), bx(8.59, 0.59, 3.28, 8.89, 0.608, 3.54, GREEN), bx(8.59, 0.59, 5.49, 8.89, 0.608, 5.76, GREEN),
    bx(8.03, 0.59, 5.76, 9.17, 5.62, 5.96, GREEN), bx(8.2, 4.75, 5.96, 8.5, 4.95, 6.6, GREEN),
    // Bedroom 2 balcony roof, and the flat roof of the work area under it
    bx(-4.5, -0.2, 5.56, -3.7, 3.45, 5.7, OUT), bx(-5.23, -0.18, 3.06, -3.72, 2.88, 3.29, OUT), bx(-5.28, -0.23, 3.297, -3.7, 2.93, 3.33, OUT), bx(-4.5, 2.9, 3.1, -3.7, 3.45, 3.29, OUT),
    // Edge of the top balcony, over Bedroom 3
    bx(7.48, -0.28, 6.42, 8.3, 1.55, 6.59, WHITE), bx(7.48, 1.55, 6.42, 8.28, 5.2, 6.59, OUT),
    // Roof slab with its wide eave, the small roof room, and the sheet eave over the netting
    bx(-3.7, -0.96, 9.33, 8.5, 5.2, 9.48, GREEN), bx(5.87, 0, 9.48, 7.57, 1.4, 10.05, OUT), bx(5.77, -0.1, 10.05, 7.67, 1.5, 10.13, WHITE),
    bx(2.9, 5.2, 9.2, 7.4, 5.85, 9.24, 'steel'), bx(-3.7, 5.2, 9.2, 1.2, 5.85, 9.24, 'steel'), bx(2.9, 5.85, 9.12, 7.4, 5.95, 9.24, WHITE), bx(-3.7, 5.85, 9.12, 1.2, 5.95, 9.24, WHITE),
    // Sun shades over the ground and first floor windows, side passage and rear
    bx(-4.4, 5.2, 2.45, 8.2, 5.95, 2.57, WHITE), bx(-4.4, 2.9, 2.45, -3.7, 5.2, 2.57, WHITE), bx(-3.7, 5.2, 5.75, 7.9, 5.95, 5.87, WHITE),
    // Car porch roof: board lining, ribbed metal edge, slim posts
    bx(8.2, -0.15, 2.83, 12.45, 5.9, 2.87, 'darkwood', { name: 'porch' }), bx(8.2, -0.15, 3.18, 12.45, 5.9, 3.24, 'blackMetal'),
    bx(8.2, -0.2, 2.82, 12.5, -0.15, 3.26, 'blackMetal'), bx(12.45, -0.15, 2.82, 12.5, 5.9, 3.26, 'blackMetal'), bx(8.2, 5.9, 2.82, 12.5, 5.95, 3.26, 'blackMetal'),
    ...Array.from({ length: 21 }, (_, i) => bx(+(8.3 + i * 0.2).toFixed(2), -0.212, 2.84, +(8.32 + i * 0.2).toFixed(2), -0.2, 3.24, 'black')),
    ...[-0.05, 1.9, 3.85, 5.8].map((y) => bx(12.33, y, G, 12.41, y + 0.08, 2.83, 'blackMetal', { solid: true, name: 'porch post' })),
    // Gate pillars
    bx(8.1, -1.5, G, 8.4, -1.25, 1.3, PLASTER, { solid: true }), bx(12.5, -1.5, G, 12.8, -1.25, 1.3, PLASTER, { solid: true }),
    // Electricity meter box
    bx(3.64, -0.3, 1.08, 4.1, -0.2, 1.72, '#c9cdce', { name: 'meter' }),
    // Up and down wall light on the cut corner, oval lights, gate lamp, floodlight
    bx(7.88, 1.6, 1.2, 7.96, 1.68, 1.32, 'black'), bx(7.895, 1.615, 1.32, 7.945, 1.665, 1.325, 'lampWarm'), bx(7.895, 1.615, 1.195, 7.945, 1.665, 1.2, 'lampWarm'),
    bx(-3.76, 4.72, 1.42, -3.7, 4.84, 1.68, 'lampCool'), bx(0.12, 5.2, 1.42, 0.24, 5.26, 1.68, 'lampCool'),
    bx(12.56, -1.54, 0.3, 12.68, -1.5, 0.52, 'lampCool'), bx(8.19, -0.72, 9.2, 8.39, -0.56, 9.33, 'black'), bx(8.21, -0.7, 9.19, 8.37, -0.58, 9.2, 'lampCool'),
  ],
  lights: [
    { kind: 'Light6', x: 6.46, y: 0.54, z: 3.05, tone: 'warm', src: 'Entrance/Entrance.jpg, outside (1), (2), (5)' },
    { kind: 'tube', x: 6.15, y: 1.18, z: 2.5, len: 1.1, axis: 'x', tone: 'cool', src: 'Entrance/Entrance.jpg' },
    // Roof eave, about every 1.9 m
    ...[6.29, 4.38, 2.49, 0.68, -1.21, -3.02].map((x) => ({ kind: 'downlight', x, y: -0.57, z: 9.33, tone: 'warm', src: 'outside (1), (4), (5)' })),
    ...[-0.6, 1.13, 2.83, 4.45].map((y) => ({ kind: 'downlight', x: 8.09, y, z: 9.33, tone: 'warm', src: 'outside (1), (2), (4)' })),
    // White and green frames
    ...[7.09, 5.37, 3.58].map((x) => ({ kind: 'downlight', x, y: -0.62, z: 5.42, tone: 'warm', src: 'outside (1), (4), (5)' })), { kind: 'downlight', x: 1.65, y: -0.57, z: 5.43, tone: 'warm', src: 'outside (1), (4), (5)' },
    ...[6.73, 5.21, 3.74].map((x) => ({ kind: 'downlight', x, y: -0.6, z: 2.8, tone: 'warm', src: 'outside (1), (4), (5)' })), ...[2.98, 0.52, -1.84].map((x) => ({ kind: 'downlight', x, y: -0.6, z: 2.34, tone: 'warm', src: 'outside (1), (9)' })),
    ...[[7.59, -0.02], [8.07, 0.3]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 2.8, tone: 'cool', src: 'outside (2), (4)' })),
    // Car porch
    ...[9.4, 11.5].flatMap((x) => [0.4, 2.5, 4.6].map((y) => ({ kind: 'downlight', x, y, z: 2.83, tone: 'cool', src: 'outside (2), (3)' }))),
    { kind: 'downlight', x: 7.95, y: 5.6, z: 2.45, tone: 'cool', src: 'outside video, 15 s' },
  ],
  notes: [
    'Washing area, tap and raised path by the work area door: outside (8). The far end of both is not in any photo, so the step down there is assumed. The loose board is left out.',
    'Scale: outside (1), (2), (4) and (5) were solved together from the four terrace openings, to about 3 px. The plot plan was not used.',
    'The solve gave heights about 0.18 m above LAYOUT.md, so all of them were moved down to match the terrace at 6.60.',
    'Paving 0.48 below the ground floor: three risers in Entrance.jpg, taken as 0.16 each. One level is used everywhere.',
    'The real paving at the work area door looks higher, outside (8). Two small steps join the levels here.',
    'The black grille door to the store under the stairs is already in ground.js (DOWN wall), closed, so it is not repeated.',
    'Facade cladding, screens and frames: outside (1), (4), (5). The ground floor cladding is in ground.js.',
    'In the photo solve the facade sits about 0.7 m further RIGHT than in first.js. The windows, stair slits and balcony edge agree on that shift, so it was removed here.',
    'The end wall, screen, railings and lights of the Bedroom 3 balcony are in first.js. Only its green face and roof are here.',
    'The work area roof is drawn flat. Its high light strip is left out, and Bedroom 2 balcony has a plain roof.',
    'Porch depth and its posts are inferred: outside (2), (3) and video 16 to 18 s. The far edge is the least certain size.',
    'Side passage width 1.0 m and path on the entrance side 1.05 m are judged by eye: video 0 to 14 s, outside (1), (9).',
    'Boundary walls, gate position, drive and grass are simplified. The gate is seen only at video 19 s and is shown closed.',
    'Sun shade heights, side passage: outside (6), (7), judged from the window heads.',
    'The third light under the green band is inferred from its glow in outside (1) and the fitting in (9).',
    'The roof room position is approximate: only its top shows in outside (1) and (5).',
    'Up and down light, oval lights, gate lamp and floodlight have no supplied model, so simple lit boxes are used.',
    'Left out: car, people, neighbouring houses, pole and cables, pipes, hose, loose soffit wires, shoes and mat, all switches.',
  ],
};
