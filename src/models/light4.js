// Light4: black diamond frame lit from its inner edge, with a gold deer and blossom antlers in the middle.
import * as THREE from 'three';
import { Kit, cyl, finish, litPair, mats, poly, radialGlow, roundedRect, slab, wallGlow } from './_shared.js';

export const meta = {
  id: 'light4',
  folder: 'Light4',
  name: 'Black diamond wall light with gold deer',
  kind: 'light',
  mount: 'wall',
  origin: 'Centre of the diamond frame, on the wall surface. The mounting plate sits lower.',
  defaultOn: true,
  tone: 'cool',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.3,
  metresPerBuildUnit: 0.3 / 545,
  estimateBasis: 'Height compared with the 1.40 m tall white window on the same wall in Room2/room2 (4).jpg',
  sourcePhotos: ['Light4/light4 (1).jpg', 'Light4/light4 (2).jpg', 'Light4/light4 (3).jpg'],
  placement: [
    { status: 'inferred', room: 'Room2', surface: 'wall', count: 1, position: 'Above the wardrobe, near its right end', photo: 'Room2/room2 (4).jpg' },
    { status: 'inferred', room: 'Room3', surface: 'wall', count: 1, position: 'Cream wall between the dressing area and the wardrobe', photo: 'Room3/room3 (7).jpg' },
    { status: 'inferred', room: 'hall2', surface: 'wall', count: 1, position: 'Pale green wall, high up beside the stair opening', photo: 'hall2/hall2 (11).jpg' },
  ],
};

// The deer was traced from Light4/light4 (1).jpg on a 1200 x 1200 grid.
const gx = (x) => (x / 5 - 103) * 0.861;
const gy = (y) => (75 - y / 5) * 0.861;
const G = 0.861 / 5;

const BODY = [
  [435, 505], [500, 495], [590, 505], [650, 545], [680, 580], [740, 606], [800, 620], [850, 612], [890, 610],
  [930, 580], [955, 530], [958, 470], [945, 420], [920, 385], [890, 398], [865, 385], [870, 340], [900, 312],
  [945, 290], [1000, 290], [1040, 275], [1085, 250], [1102, 265], [1098, 300], [1040, 330], [1005, 352],
  [1012, 400], [1045, 450], [1066, 520], [1060, 590], [1030, 650], [985, 700], [925, 768], [900, 790],
  [770, 800], [700, 782], [620, 742], [560, 692], [500, 720], [440, 785], [398, 792], [388, 700], [384, 620], [400, 555],
];

// Limbs and branches: runs of [x, y, width].
const STROKES = [
  [[850, 740, 130], [905, 900, 60], [925, 1000, 44]],
  [[925, 1000, 44], [670, 937, 42]],
  [[790, 790, 70], [650, 890, 48]],
  [[650, 900, 48], [500, 1062, 42]],
  [[428, 770, 90], [398, 830, 92], [432, 930, 58], [455, 1050, 48]],
  [[440, 512, 28], [430, 465, 22], [462, 450, 18]],
  [[890, 332, 62], [800, 326, 48], [700, 330, 40], [550, 300, 34], [420, 282, 28], [270, 302, 26], [120, 262, 22]],
  [[870, 296, 34], [760, 276, 34], [665, 236, 32], [620, 190, 30], [520, 176, 28], [435, 150, 26], [400, 105, 22]],
  [[470, 192, 24], [380, 216, 22], [330, 235, 20]],
  [[640, 192, 20], [655, 140, 34]],
  [[540, 172, 18], [528, 100, 16]],
  [[868, 300, 22], [872, 225, 20]],
  [[826, 210, 16], [812, 98, 14]],
  [[670, 350, 44], [556, 386, 30]],
];
const FLOWERS = [[112, 258, 48], [330, 236, 46], [398, 104, 48], [526, 98, 38], [578, 282, 56], [714, 336, 62], [872, 226, 52], [810, 98, 36]];
const BUDS = [[490, 240, 22], [800, 200, 20], [436, 312, 18]];

function strokeShape(run) {
  const left = [];
  const right = [];
  run.forEach(([x, y, w], i) => {
    const a = run[Math.max(0, i - 1)];
    const b = run[Math.min(run.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * (w / 2);
    const ny = (dx / l) * (w / 2);
    left.push([gx(x + nx), gy(y + ny)]);
    right.unshift([gx(x - nx), gy(y - ny)]);
  });
  return poly([...left, ...right]);
}

function flowerShape(x, y, r) {
  const pts = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + 0.3;
    const k = r * G * (i % 3 === 0 ? 0.68 : 1.02);
    pts.push([gx(x) + Math.cos(a) * k, gy(y) + Math.sin(a) * k]);
  }
  return poly(pts);
}

const quarter = Math.PI / 4;
const ring = (side, r, thickness) => {
  const s = roundedRect(side, side, r);
  s.holes.push(roundedRect(side - thickness * 2, side - thickness * 2, r - thickness));
  return s;
};

export function create(options = {}) {
  const kit = new Kit();
  const black = mats.black();
  const gold = mats.gold();
  const diffuser = litPair('light4-diffuser',
    { color: 0xe6e8e8, roughness: 0.5 },
    { emissive: 0xf4faff, emissiveIntensity: 1.8 });

  // Round wall mount, then the lower diamond plate, then the lit frame in front.
  kit.add(black, cyl(72, 72, 42, 24), { p: [0, -160, 21], r: [Math.PI / 2, 0, 0] });
  kit.add(black, slab(roundedRect(236, 236, 28), 16, 4), { p: [0, -160, 42], r: [0, 0, quarter] });
  kit.add(black, slab(ring(369, 63, 15), 58, 6), { p: [0, 0, 58], r: [0, 0, quarter] });
  kit.addLit(diffuser, slab(ring(340, 48.5, 12), 50, 6), { p: [0, 0, 62], r: [0, 0, quarter] });

  const z = 80;
  kit.add(gold, slab(poly(BODY.map(([x, y]) => [gx(x), gy(y)])), 9), { p: [0, 0, z] });
  for (const run of STROKES) kit.add(gold, slab(strokeShape(run), 7), { p: [0, 0, z + 1] });
  for (const [x, y, r] of FLOWERS) {
    kit.add(gold, slab(flowerShape(x, y, r), 5), { p: [0, 0, z + 7] });
    kit.add(gold, cyl(r * G * 0.28, r * G * 0.28, 4, 6), { p: [gx(x), gy(y), z + 13], r: [Math.PI / 2, 0, 0] });
  }
  for (const [x, y, r] of BUDS) kit.add(gold, cyl(r * G, r * G, 9, 7), { p: [gx(x), gy(y), z + 5], r: [Math.PI / 2, 0, 0] });
  // Hooves, and the pin that carries the deer from the plate.
  kit.add(gold, cyl(11, 11, 11, 10), { p: [gx(482), gy(1098), z + 5], r: [Math.PI / 2, 0, 0], s: [1.05, 1, 0.66] });
  kit.add(gold, cyl(3, 3, 26, 6), { p: [gx(482), gy(1090), 69], r: [Math.PI / 2, 0, 0] });

  return finish(meta, kit.build(), options, {
    light: { colour: 0xf0f6ff, intensity: 1.3, p: [0, 0, 160] },
    glow: () => wallGlow('light4', 0xdfeaff, 900, 900, radialGlow, { p: [0, 0, 1], opacity: 0.5 }),
  });
}
