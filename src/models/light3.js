// Light3: brass wall light with two loops of clear acrylic, engraved with a diamond pattern that lights up.
import * as THREE from 'three';
import { Kit, box, canvasTexture, cyl, finish, litPair, mats, radialGlow, wallGlow } from './_shared.js';

export const meta = {
  id: 'light3',
  folder: 'Light3',
  name: 'Brass wall light with engraved acrylic loops',
  kind: 'light',
  mount: 'wall',
  origin: 'Centre of the round back plate, on the wall surface',
  defaultOn: true,
  tone: 'cool',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.22,
  metresPerBuildUnit: 0.22 / 310,
  estimateBasis: 'Height compared with the 1.40 m tall windows and the bar light (estimated 0.33 m) on the same wall in Room1/room1 (5).jpg',
  sourcePhotos: ['Light3/light3.jpg'],
  placement: [
    { status: 'inferred', room: 'Room1', surface: 'wall', count: 1, position: 'Dark green wall between the two teak windows, above the bar light', photo: 'Room1/room1 (5).jpg' },
    { status: 'inferred', room: 'stairs2', surface: 'wall', count: 1, position: 'Above the white window near the top landing', photo: 'stairs2/stairs2 (2).jpg' },
  ],
};

const W = 98; // width of the acrylic band
const DEPTH = 104; // front to back size of the loops
const HALF = 155; // half of the total height

/** Upright oval ring, extruded sideways. The brass box hides its middle, leaving a loop above and below. */
function loopGeometry() {
  const r = DEPTH / 2;
  const straight = HALF - r;
  const steps = 14;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI;
    pts.push([Math.cos(a) * r, straight + Math.sin(a) * r]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + (i / steps) * Math.PI;
    pts.push([Math.cos(a) * r, -straight + Math.sin(a) * r]);
  }
  pts.push(pts[0]);
  const pos = [];
  const uv = [];
  const index = [];
  let run = 0;
  pts.forEach(([z, y], i) => {
    if (i) run += Math.hypot(z - pts[i - 1][0], y - pts[i - 1][1]);
    pos.push(-W / 2, y, z, W / 2, y, z);
    uv.push(0, run / W, 1, run / W);
    if (i) {
      const a = (i - 1) * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function engraving() {
  return canvasTexture('light3-engraving', 256, 256, (c, w, h) => {
    c.fillStyle = 'rgba(232,246,240,0.5)';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.95)';
    c.lineWidth = 3;
    const n = 8;
    for (let i = -n; i <= n * 2; i++) {
      const x = (i / n) * w;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + w / 2, h);
      c.moveTo(x, 0);
      c.lineTo(x - w / 2, h);
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 4, h);
    c.fillRect(w - 4, 0, 4, h);
  }, { repeat: [1, 1] });
}

export function create(options = {}) {
  const kit = new Kit();
  const gold = mats.darkGold();
  const map = engraving();
  const acrylic = litPair('light3-acrylic',
    { map, transparent: true, side: THREE.DoubleSide, roughness: 0.15, opacity: 0.8, depthWrite: false },
    { emissive: 0xf4fff6, emissiveMap: map, emissiveIntensity: 1.05, opacity: 1 });
  const led = litPair('light3-led',
    { color: 0xe8e8dc, roughness: 0.5 },
    { emissive: 0xffffff, emissiveIntensity: 2 });

  const z = 60 + DEPTH / 2;
  kit.add(gold, cyl(76, 76, 34, 32), { p: [0, 0, 17], r: [Math.PI / 2, 0, 0] });
  kit.add(gold, box(38, 34, 40), { p: [0, 0, 50] });
  kit.add(gold, box(W + 8, 62, DEPTH + 10), { p: [0, 0, z] });
  // Two pressed lines on each side of the box.
  for (const x of [-1, 1]) {
    for (const y of [-9, 9]) kit.add(gold, box(3, 5, 62), { p: [x * (W / 2 + 5), y, z] });
  }
  // Pale plates in the open ends of the box, each with six small LEDs.
  for (const side of [-1, 1]) {
    kit.add(mats.innerBoard(), box(W - 14, 2, DEPTH - 22), { p: [0, side * 31, z] });
    for (const x of [-28, 0, 28]) {
      for (const d of [-26, 26]) kit.addLit(led, box(11, 2, 8), { p: [x, side * 33, z + d] });
    }
  }
  kit.addLit(acrylic, loopGeometry(), { p: [0, 0, z] });

  return finish(meta, kit.build(), options, {
    light: { colour: 0xf2fff0, intensity: 1.1, p: [0, 0, z + 90] },
    glow: () => wallGlow('light3', 0xe6ffd8, 620, 900, radialGlow, { p: [0, 0, 1], opacity: 0.4 }),
  });
}
