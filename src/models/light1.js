// Light1: flaming-torch wall light. Bronze cone with a strip basket and "fingers" holding an amber glass globe.
import * as THREE from 'three';
import { Kit, ball, box, cyl, finish, litPair, mats, radialGlow, wallGlow } from './_shared.js';

export const meta = {
  id: 'light1',
  folder: 'Light1',
  name: 'Torch wall light with glass globe',
  kind: 'light',
  mount: 'wall',
  origin: 'Centre of the back plate, on the wall surface',
  defaultOn: true,
  tone: 'warm',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.49,
  metresPerBuildUnit: 0.49 / 811,
  estimateBasis: 'Height compared with the 1.40 m tall windows on the same wall in Hall1/hall1 (13).jpg and Hall1/Hall1 Dinning area/hall1 dinning area (6).jpg',
  sourcePhotos: ['Light1/light1 (1).jpg', 'Light1/light1 (2).jpg', 'Light1/light1 (3).jpg', 'Light1/light1 (4).jpg'],
  placement: [
    { status: 'inferred', room: 'Hall1', surface: 'wall', count: 1, position: 'High on the wall between the two teak windows, above and to the right of the bar light', photo: 'Hall1/hall1 (13).jpg' },
    { status: 'inferred', room: 'Hall1 Dinning area', surface: 'wall', count: 1, position: 'High on the olive wall between the two white windows, above the bar light', photo: 'Hall1/Hall1 Dinning area/hall1 dinning area (6).jpg' },
  ],
};

const GLOBE_Y = 400;
const GLOBE_R = 131;

/** Metal strip that follows the globe from the band up to `end` (angle from straight down), rounded at the tip. */
function finger(azimuth, end, width) {
  const start = THREE.MathUtils.degToRad(35);
  const steps = 7;
  const pos = [];
  const uv = [];
  const index = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = start + (THREE.MathUtils.degToRad(end) - start) * t;
    const flare = 1 + 0.07 * t * t;
    const half = (width / 2) * (i === steps ? 0.45 : i === steps - 1 ? 0.95 : 1);
    for (const r of [GLOBE_R + 8, GLOBE_R + 2]) {
      for (const side of [-1, 1]) {
        pos.push(side * half, GLOBE_Y - Math.cos(a) * r * flare, Math.sin(a) * r * flare);
        uv.push(0.5 + side * 0.08, t);
      }
    }
  }
  const quad = (a, b, c, d) => index.push(a, b, c, a, c, d);
  for (let i = 0; i < steps; i++) {
    const a = i * 4;
    const b = a + 4;
    quad(a, a + 1, b + 1, b);
    quad(a + 3, a + 2, b + 2, b + 3);
    quad(a + 2, a, b, b + 2);
    quad(a + 1, a + 3, b + 3, b + 1);
  }
  const e = steps * 4;
  quad(e, e + 1, e + 3, e + 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g.rotateY(azimuth);
}

export function create(options = {}) {
  const bronze = mats.bronze();
  const globe = litPair('light1-globe',
    { color: 0xd8b98a, transparent: true, opacity: 0.32, roughness: 0.08, depthWrite: false },
    { color: 0xffe9c4, emissive: 0xffdca0, emissiveIntensity: 1, opacity: 0.86 });
  const bulb = litPair('light1-bulb',
    { color: 0xf3ead8, roughness: 0.4 },
    { emissive: 0xfff0d0, emissiveIntensity: 2.2 });

  // The torch leans slightly away from the wall, as in the side photos.
  const torch = new Kit();
  torch.addLit(globe, ball(GLOBE_R, 24, 16), { p: [0, GLOBE_Y, 0] });
  torch.addLit(bulb, ball(40, 12, 8), { p: [0, GLOBE_Y - 5, 0] });
  torch.add(bronze, cyl(27, 30, 60, 12), { p: [0, 312, 0] });
  torch.add(bronze, cyl(80, 77, 22, 24, true), { p: [0, 300, 0] });
  torch.add(bronze, cyl(74, 70, 6, 24), { p: [0, 288, 0] });

  const strips = 12;
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  for (let i = 0; i < strips; i++) {
    const a = (i / strips) * Math.PI * 2;
    // Basket strips, in two pieces so they bow outwards.
    const profile = [[48, 155], [69, 225], [77, 300]];
    for (let j = 0; j < 2; j++) {
      const [r0, y0] = profile[j];
      const [r1, y1] = profile[j + 1];
      from.set(0, y0, r0);
      to.set(0, y1, r1);
      const len = from.distanceTo(to) + 2;
      const g = box(24, len, 5).rotateX(Math.atan2(r1 - r0, y1 - y0)).translate(0, (y0 + y1) / 2, (r0 + r1) / 2).rotateY(a);
      torch.add(bronze, g);
    }
    torch.add(bronze, finger(a, i % 2 ? 97 : 70, 23));
  }

  torch.add(bronze, new THREE.TorusGeometry(54, 9, 6, 24), { p: [0, 156, 0], r: [Math.PI / 2, 0, 0] });
  torch.add(bronze, cyl(48, 19, 300, 20), { p: [0, 2, 0] });
  torch.add(bronze, cyl(16, 7, 105, 12), { p: [0, -198, 0] });
  torch.add(bronze, ball(18, 12, 8), { p: [0, -262, 0] });
  torch.add(bronze, new THREE.TorusGeometry(56, 7.5, 6, 24), { p: [0, -106, 0], r: [Math.PI / 2 + 0.9, 0, 0] });

  const model = new THREE.Group();
  const lean = torch.build();
  lean.position.z = 116;
  lean.rotation.x = 0.115;
  model.add(lean);

  const base = new Kit();
  base.add(bronze, box(190, 265, 34), { p: [0, 0, 17] });
  for (const y of [28, -28]) base.add(bronze, cyl(10, 10, 60, 8), { p: [0, y, 62], r: [Math.PI / 2, 0, 0] });
  for (const x of [-76, 76]) base.add(mats.steel(), ball(9, 8, 6), { p: [x, 18, 36] });
  model.add(base.build());

  return finish(meta, model, options, {
    light: { colour: 0xffd9a0, intensity: 2.2, p: [0, GLOBE_Y, 170] },
    glow: () => wallGlow('light1', 0xffd79a, 1000, 1000, radialGlow, { p: [0, GLOBE_Y, 2], opacity: 0.55 }),
  });
}
