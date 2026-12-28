// Top floor: covered terrace. No sketch exists, so the WHOLE layout is unconfirmed.
// Sizes are estimates in metres, solved from 11 terrace photos together, then fitted to stairs2 in first.js.
const IN = '#a3978a', OUT = '#a89789', STAIR = '#dedfc8', GREENW = '#4d5140', WHITE = '#e9e6df';
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// Inside of the stair block. Matches stairs2 in first.js, which draws the top landing (x 0 to 2.53) and its railings.
const SX1 = 4.25, SY1 = 1.98, LAND_X = 2.53, LAND_Y = 1.1;

const H = 2.72, LOW = 2.14, PAR = 0.86;
const vents = (x, ys) => ys.map((y) => ({ x: x - 0.079, y: y - 0.035, z: 2.41, w: 0.158, d: 0.07, h: 0.07, mat: 'black' }));
const row = (from, step, n) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(3));

export default {
  id: 'top', name: 'Top floor terrace', z: 6.60, ceiling: H,
  unconfirmed: true,
  spawn: { x: 0.6, y: 3.1, yaw: 90 },
  tileOffset: [0.33, 0.33],
  rooms: [
    { id: 'rearbay', name: 'Terrace, rear bay', poly: [[-3.5, 0], [-0.15, 0], [-0.15, 2.13], [1.03, 2.13], [1.03, 5], [-3.5, 5]], ceiling: H, ceilingColor: WHITE, floor: 'greyTile', photos: ['top floor'] },
    { id: 'passage', name: 'Terrace, covered passage', poly: rect(1.03, 2.13, 3.07, 5), floor: 'greyTile', photos: ['top floor'] },
    { id: 'frontbay', name: 'Terrace, front bay', poly: [[3.07, 2.13], [4.4, 2.13], [4.4, 0], [7.28, 0], [7.28, 5], [3.07, 5]], ceiling: H, ceilingColor: WHITE, floor: 'greyTile', photos: ['top floor'] },
    { id: 'topbalcony', name: 'Front balcony', poly: rect(7.48, -0.05, 8.12, 4.75), floor: 'greyTile', outdoor: true, photos: ['top floor'] },
    // No floor here: first.js draws the landing as the last step of stairs2.
    { id: 'stairhead', name: 'Stair top', poly: rect(0, LAND_Y, LAND_X, SY1), floor: null, photos: ['stairs2'] },
  ],
  walls: [
    // UP (entrance) side: two unglazed openings in each bay
    { a: [-3.7, -0.1], b: [-0.075, -0.1], t: 0.2, left: OUT, right: IN, openings: [
      { kind: 'gap', at: 0.44, w: 0.8, z0: 0.94, h: 1.17 }, { kind: 'gap', at: 1.85, w: 0.8, z0: 0.94, h: 1.17 }] },
    { a: [-0.075, -0.1], b: [4.325, -0.1], t: 0.2, left: OUT, right: STAIR },
    { a: [4.325, -0.1], b: [7.48, -0.1], t: 0.2, left: OUT, right: IN, openings: [
      { kind: 'gap', at: 0.355, w: 0.84, z0: 0.94, h: 1.19 }, { kind: 'gap', at: 1.855, w: 0.84, z0: 0.94, h: 1.19 }] },
    // Stair block
    { a: [-0.075, 0], b: [-0.075, 2.13], t: 0.15, left: STAIR, right: IN },
    { a: [0, 2.055], b: [4.25, 2.055], t: 0.15, left: STAIR, right: IN, openings: [
      { kind: 'door', at: 0.04, w: 0.9, z0: 0.1, h: 2.03, style: 'white', hinge: 'a', swing: 'left', angle: 86, open: true, threshold: 'grey' },
      { kind: 'window', at: 1.65, w: 0.96, z0: 0.72, h: 1.41, style: 'white2' }] },
    { a: [4.325, 0], b: [4.325, 2.13], t: 0.15, left: IN, right: STAIR },
    // RIGHT side: doorway to the front balcony, no door leaf
    { a: [7.38, 0], b: [7.38, 5.2], t: 0.2, left: OUT, right: IN, openings: [{ kind: 'gap', at: 2.13, w: 1.31, z0: 0.1, h: 2.03, sillMat: 'greyTile' }] },
    // DOWN side: parapets under the netting, solid panel between them
    { a: [6.81, 5.1], b: [7.28, 5.1], t: 0.2, left: IN, right: OUT },
    { a: [3.07, 5.1], b: [6.81, 5.1], t: 0.2, h: PAR, left: IN, right: OUT },
    { a: [1.03, 5.1], b: [3.07, 5.1], t: 0.2, left: IN, right: OUT },
    { a: [-3.5, 5.1], b: [1.03, 5.1], t: 0.2, h: PAR, left: IN, right: OUT },
    // LEFT (rear) side
    { a: [-3.6, 0], b: [-3.6, 0.55], t: 0.2, left: IN, right: OUT },
    { a: [-3.6, 0.55], b: [-3.6, 5.2], t: 0.2, h: 0.84, left: IN, right: OUT },
    // Beams each side of the low ceiling
    { a: [1.13, 2.13], b: [1.13, 5], t: 0.2, z0: LOW, h: H - LOW, left: IN, right: IN },
    { a: [2.97, 2.13], b: [2.97, 5], t: 0.2, z0: LOW, h: H - LOW, left: IN, right: IN },
    // Front balcony: solid parapet, then the green end wall
    { a: [8.2, 1.53], b: [8.2, 4.75], t: 0.16, h: 1.07, left: OUT, right: OUT },
    { a: [7.48, 4.85], b: [8.5, 4.85], t: 0.2, left: GREENW, right: GREENW },
  ],
  ceilings: [
    { poly: rect(1.23, 2.13, 2.87, 5), z: LOW, color: '#e4dfd3' },
    // Wood boards inside a white border
    { poly: [[-3.5, 0.53], [-0.4, 0.53], [-0.4, 2.44], [1.03, 2.44], [1.03, 5], [-3.5, 5]], z: 2.71, mat: 'woodCeiling' },
    { poly: [[3.07, 2.44], [4.72, 2.44], [4.72, 0.62], [6.54, 0.62], [6.54, 5], [3.07, 5]], z: 2.71, mat: 'woodCeiling' },
    { poly: rect(0, 0, SX1, SY1), z: H, color: '#e6e8d8' },
  ],
  railings: [
    // Corner of the front balcony. The stair railings are in first.js.
    { pts: [[7.52, -0.13, 0.12], [8.2, -0.13, 0.12], [8.2, 1.53, 0.12]], h: 0.86, posts: false },
  ],
  panels: [
    { a: [3.07, 5.12], b: [6.81, 5.12], z0: PAR, h: H - PAR, kind: 'net' },
    { a: [-3.5, 5.12], b: [1.03, 5.12], z0: PAR, h: H - PAR, kind: 'net' },
  ],
  boxes: [
    // Pillars at the ends of the solid panel
    { x: 2.87, y: 4.72, z: 0, w: 0.2, d: 0.28, h: LOW, color: IN, solid: true, name: 'pillar' },
    { x: 1.03, y: 4.72, z: 0, w: 0.2, d: 0.28, h: LOW, color: IN, solid: true, name: 'pillar' },
    // Parapet piers, black posts, mid rails and head beams at the netting
    { x: 4.88, y: 4.86, z: 0, w: 0.45, d: 0.14, h: PAR, color: IN, solid: true }, { x: -1.71, y: 4.86, z: 0, w: 0.56, d: 0.14, h: PAR, color: IN, solid: true },
    { x: 4.8, y: 5.0, z: 0.8, w: 0.09, d: 0.09, h: 1.92, mat: 'blackMetal' }, { x: -1.66, y: 5.0, z: 0.8, w: 0.09, d: 0.09, h: 1.92, mat: 'blackMetal' }, { x: -3.61, y: 5.0, z: 0.8, w: 0.1, d: 0.1, h: 1.92, mat: 'blackMetal' },
    { x: 3.07, y: 5.03, z: 1.11, w: 3.74, d: 0.04, h: 0.05, mat: 'blackMetal' }, { x: -3.52, y: 5.03, z: 1.11, w: 4.55, d: 0.04, h: 0.05, mat: 'blackMetal' },
    { x: 3.07, y: 5.0, z: 2.65, w: 3.74, d: 0.06, h: 0.06, mat: 'blackMetal' }, { x: -3.52, y: 5.0, z: 2.65, w: 4.55, d: 0.06, h: 0.06, mat: 'blackMetal' },
    // Rear end: pier, post and the pale panels under the ceiling
    { x: -3.5, y: 2.4, z: 0, w: 0.14, d: 0.54, h: 0.84, color: IN, solid: true }, { x: -3.6, y: 2.83, z: 0.8, w: 0.09, d: 0.09, h: 1.92, mat: 'blackMetal' },
    { x: -3.59, y: 0.8, z: 1.8, w: 0.02, d: 4.16, h: 0.86, color: '#c6bfb4' },
    ...[0.8, 1.56, 2.31, 3.05, 3.96, 4.93].map((y) => ({ x: -3.6, y: y - 0.02, z: 1.77, w: 0.045, d: 0.04, h: 0.92, mat: 'blackMetal' })),
    { x: -3.6, y: 0.78, z: 1.77, w: 0.045, d: 4.19, h: 0.04, mat: 'blackMetal' }, { x: -3.6, y: 0.55, z: 2.65, w: 0.06, d: 4.45, h: 0.06, mat: 'blackMetal' },
    // Basin with its tile, between the rear bay openings
    { x: -2.46, y: 0, z: 0.82, w: 0.61, d: 0.012, h: 0.66, mat: 'greyTile' },
    { x: -2.42, y: 0, z: 0.68, w: 0.5, d: 0.4, h: 0.14, mat: 'ceramic', solid: true }, { x: -2.37, y: 0.09, z: 0.821, w: 0.4, d: 0.27, h: 0.005, color: '#cfd3d3' },
    { x: -2.2, y: 0.02, z: 0.0, w: 0.06, d: 0.06, h: 0.68, color: '#b9b0a4' }, { x: -2.185, y: 0.03, z: 0.82, w: 0.03, d: 0.03, h: 0.11, mat: 'steel' }, { x: -2.185, y: 0.03, z: 0.91, w: 0.03, d: 0.12, h: 0.02, mat: 'steel' },
    // Black linear fittings: balcony wall and low-ceiling beam. Never seen lit, so shown as plain housings.
    { x: 7.2, y: 3.86, z: 2.25, w: 0.08, d: 0.91, h: 0.07, mat: 'blackMetal' }, { x: 3.07, y: 3.97, z: 2.23, w: 0.08, d: 0.93, h: 0.07, mat: 'blackMetal' },
    // Ceiling hatch frame in the front bay
    { x: 3.11, y: 2.48, z: 2.695, w: 0.92, d: 0.04, h: 0.014, mat: 'teak' }, { x: 3.11, y: 3.48, z: 2.695, w: 0.92, d: 0.04, h: 0.014, mat: 'teak' }, { x: 3.99, y: 2.52, z: 2.695, w: 0.04, d: 0.96, h: 0.014, mat: 'teak' }, { x: 3.11, y: 2.52, z: 2.695, w: 0.04, d: 0.96, h: 0.014, mat: 'teak' },
    // Round vent holes through both ends of the stair block
    ...vents(-0.075, row(0.47, 0.173, 8)), ...vents(4.325, row(0.53, 0.17, 8)),
    // Low kerb under the balcony railing
    { x: 7.48, y: -0.2, z: 0, w: 0.8, d: 0.15, h: 0.12, color: WHITE, solid: true }, { x: 8.12, y: -0.05, z: 0, w: 0.16, d: 1.58, h: 0.12, color: WHITE, solid: true },
  ],
  lights: [
    ...[[-2.95, 1.6], [-0.86, 1.6], [-2.95, 3.6], [-0.86, 3.6]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 2.71, tone: 'cool', src: 'top floor (11).jpg, (12).jpg, (13).jpg' })),
    ...[[3.8, 3.75], [5.75, 3.67], [5.75, 1.21]].map(([x, y]) => ({ kind: 'downlight', x, y, z: 2.71, tone: 'cool', src: 'top floor (9).jpg, (5).jpg, (15).jpg' })),
    { kind: 'tube', x: -1.78, y: 0.03, z: 2.23, len: 1.1, tone: 'cool', src: 'top floor (13).jpg' },
    { kind: 'tube', x: 2.05, y: 4.97, z: 1.96, len: 1.1, tone: 'cool', src: 'top floor (10).jpg' },
    { kind: 'tube', x: 7.25, y: 2.52, z: 2.31, len: 1.1, axis: 'y', tone: 'cool', src: 'top floor (8).jpg' },
    // Small lights in the heads of the openings
    ...[-2.86, -1.45].map((x) => ({ kind: 'spot', x, y: -0.1, z: 2.1, tone: 'cool', src: 'top floor (13).jpg' })), ...[5.1, 6.6].map((x) => ({ kind: 'spot', x, y: -0.1, z: 2.12, tone: 'cool', src: 'top floor (7).jpg' })),
    { kind: 'spot', x: 7.38, y: 2.78, z: 2.12, tone: 'warm', src: 'top floor video, 54 s' },
  ],
  // The whole stair block is open below. first.js supplies the stairs and the top landing inside it.
  voids: [rect(0, 0, SX1, SY1)],
  notes: [
    'UNCONFIRMED: there is no sketch of this floor. The owner must check the whole layout.',
    'Scale: inside width 5.0 m is taken from the floors below. Floor tiles then come out at 1.2 x 0.6 m, which supports it. Photos (3) to (14) fit one model to about 4 px at 1500 px.',
    'The photos give 11.04 m from the rear parapet to the front wall. Drawn 10.78 m: the rear bay is 5 percent and the stair block 2 percent shorter, so they meet the walls and stairs2 in first.js.',
    'The front wall at x 7.38 stands about 0.7 m back from the wall of Bedroom 3 below. The balcony strip lies over Bedroom 3. Outside (1), (2), (4) and (5) show the same step.',
    'Ceiling 2.72 m, low ceiling 2.14 m, openings 0.94 to 2.12 m: solved from photos (3), (4), (7), (8), (13), (14).',
    'Stair block, door and window: photos (3), (4), (5), (14). The top landing and stair railings are in first.js.',
    'Four ceiling lights in the rear bay: no photo shows all four, but (11), (12), (13) and (14) give the same 2 x 2 grid. Front bay: three seen, a fourth is unknown.',
    'The two black bars, (8) and (10), are assumed to be light fittings. They are off in every photo.',
    'Front balcony is 0.64 m wide, estimated from photo (1) and outside (2), (4). A small notch in its parapet, photo (2), is left out.',
    'The pale rear panels, (12) and video 8 s, are shown fixed and vertical.',
    'Left out: ladder, loose wires, water pipes, wall tap, the rough hole in the solid panel (10), the small high opening over the low ceiling (5) and all switches.',
    'The boards over both bays stop at a white border about 0.55 m wide: photos (5), (7), (14).',
  ],
};
