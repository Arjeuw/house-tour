// Light2: slim black picture / mirror light. Copper end caps, two copper arms, oval base, light strip facing down.
import * as THREE from 'three';
import { Kit, cyl, finish, litPair, mats, roundedRect, slab, wallGlow } from './_shared.js';

export const meta = {
  id: 'light2',
  folder: 'Light2',
  name: 'Black and copper bar light',
  kind: 'light',
  mount: 'wall',
  origin: 'Centre of the oval base, on the wall surface',
  defaultOn: true,
  tone: 'warm',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.33,
  metresPerBuildUnit: 0.33 / 1000,
  estimateBasis: 'Width compared with the 1.40 m tall windows on the same wall in Hall1/hall1 (13).jpg and Hall1/Hall1 Dinning area/hall1 dinning area (6).jpg',
  sourcePhotos: ['Light2/light2 (1).jpg', 'Light2/light2 (2).jpg'],
  placement: [
    { status: 'inferred', room: 'Hall1', surface: 'wall', count: 1, position: 'Between the two teak windows, below the torch light', photo: 'Hall1/hall1 (13).jpg' },
    { status: 'inferred', room: 'Hall1', surface: 'wall', count: 2, position: 'One above each of the two wood-framed wall niches', photo: 'Hall1/hall1 (1).jpg' },
    { status: 'inferred', room: 'Hall1 Dinning area', surface: 'wall', count: 1, position: 'Olive wall between the two white windows, below the torch light', photo: 'Hall1/Hall1 Dinning area/hall1 dinning area (6).jpg' },
    { status: 'inferred', room: 'Hall1 Dinning area', surface: 'wall', count: 1, position: 'Above the mirror over the wash basin', photo: 'Hall1/Hall1 Dinning area/hall1 dinning area (7).jpg' },
    { status: 'inferred', room: 'Room1', surface: 'wall', count: 1, position: 'Dark green wall between the two teak windows', photo: 'Room1/room1 (5).jpg' },
    { status: 'inferred', room: 'Room2', surface: 'wall', count: 1, position: 'Dark blue wall', photo: 'Room2/room2 (2).jpg' },
    { status: 'inferred', room: 'Room2', surface: 'wall', count: 1, position: 'Above the dressing mirror', photo: 'Room2/room2 (6).jpg' },
    { status: 'inferred', room: 'Room3', surface: 'wall', count: 1, position: 'Orange wall between the two narrow windows', photo: 'Room3/room3 (6).jpg' },
    { status: 'inferred', room: 'Room3', surface: 'wall', count: 1, position: 'Above the dressing mirror', photo: 'Room3/room3 (11).jpg' },
    { status: 'inferred', room: 'hall2', surface: 'wall', count: 1, position: 'Pale green end wall beside the three slit windows, over stairs1', photo: 'hall2/hall2 (3).jpg' },
  ],
};

/** Half-round bar section: domed top, flat bottom. Drawn in the Y/Z plane and stretched along X. */
function barSection(depth, height) {
  const s = new THREE.Shape();
  s.moveTo(-depth / 2, -height / 2);
  s.lineTo(depth / 2, -height / 2);
  s.quadraticCurveTo(depth / 2, height / 2, 0, height / 2);
  s.quadraticCurveTo(-depth / 2, height / 2, -depth / 2, -height / 2);
  return s;
}

// Dull black paint. A glossier one turns pale where the room lamp mirrors in the flat base.
const matt = new THREE.MeshStandardMaterial({ name: 'lampBlack', color: 0x17181a, roughness: 0.9, metalness: 0 });

export function create(options = {}) {
  const kit = new Kit();
  const black = matt;
  const copper = mats.copper();
  const strip = litPair('light2-strip',
    { color: 0xf2efe8, roughness: 0.5 },
    { emissive: 0xffe6bd, emissiveIntensity: 3 });

  // Oval base in two steps.
  kit.add(black, slab(roundedRect(290, 125, 62), 92, 8));
  kit.add(black, slab(roundedRect(262, 100, 50), 12, 8), { p: [0, 0, 92] });

  // The two arms lean down a little, so the bar hangs just below the middle of the base
  const barZ = 258;
  const barY = -66;
  const lean = Math.atan2(-barY, barZ - 100);
  // The strip is turned towards the wall, so from the room the bar looks black, as in the photos
  const turn = 0.42;
  for (const x of [-34, 34]) {
    kit.add(copper, cyl(11, 11, 168, 10), { p: [x, barY * 0.46, 176], r: [Math.PI / 2 + lean, 0, 0] });
    kit.add(copper, cyl(17, 17, 8, 12), { p: [x, 0, 107], r: [Math.PI / 2, 0, 0] });
  }
  kit.add(copper, cyl(15, 15, 118, 12), { p: [0, barY * 0.8, barZ - 32], r: [0, 0, Math.PI / 2] });

  const depth = 62;
  const height = 30;
  const length = 924;
  kit.add(black, slab(barSection(depth, height), length, 6), { p: [-length / 2, barY, barZ], r: [turn, Math.PI / 2, 0] });
  kit.addLit(strip, new THREE.BoxGeometry(length - 4, 4, depth * 0.52), { p: [0, barY - (height / 2 + 1) * Math.cos(turn), barZ - (height / 2 + 1) * Math.sin(turn)], r: [turn, 0, 0] });
  for (const side of [-1, 1]) {
    const cap = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI).rotateY(Math.PI / 2);
    if (side < 0) cap.rotateY(Math.PI);
    kit.add(copper, cap, { p: [side * (length / 2), barY, barZ], s: [38, height * 0.56, depth * 0.52] });
  }

  return finish(meta, kit.build(), options, {
    light: { colour: 0xffe0b0, intensity: 1.2, p: [0, -90, barZ + 40] },
    glow: () => wallGlow('light2', 0xffdca0, 1900, 900, (c, w, h) => {
      // Light falls below the bar only, brightest just under it.
      c.fillStyle = '#000';
      c.fillRect(0, 0, w, h);
      const image = c.getImageData(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const v = y / h;
          const u = (x / w - 0.5) / (0.19 + v * 0.05);
          const edge = 1 - Math.min(1, Math.abs(x / w - 0.5) * 2) ** 4;
          const a = Math.exp(-u * u) * edge * Math.min(1, v * 9) * (1 - v) ** 1.8;
          const i = (y * w + x) * 4;
          image.data[i] = image.data[i + 1] = image.data[i + 2] = 255 * a;
        }
      }
      c.putImageData(image, 0, 0);
    }, { p: [0, -470, 2], opacity: 0.6 }),
  });
}
