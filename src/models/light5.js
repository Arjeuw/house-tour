// Light5: black teardrop pendant with a gold inside, hexagon slots cut through the shade and a pale wood neck.
import * as THREE from 'three';
import { Kit, ball, canvasTexture, cyl, finish, lathe, litPair, mats, once } from './_shared.js';

export const meta = {
  id: 'light5',
  folder: 'Light5',
  name: 'Black and gold teardrop pendant',
  kind: 'light',
  mount: 'ceiling',
  origin: 'Centre of the ceiling cup, on the ceiling surface. The pendant hangs down along -Y.',
  defaultOn: true,
  tone: 'warm',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.65,
  metresPerBuildUnit: 0.65 / 945,
  estimateBasis: 'Low confidence. No photo shows this light beside a known size, so a shade about 0.21 m wide is assumed. Proportions are from Light5/light5 (2).jpg',
  sourcePhotos: ['Light5/light5 (1).jpg', 'Light5/light5 (2).jpg', 'Light5/light5 (3).jpg'],
  placement: [
    { status: 'inferred', room: 'stairs2', surface: 'ceiling', count: 3, position: 'In a row over the stairwell', photo: 'stairs2/stairs2 (2).jpg' },
  ],
};

// Shade outline read from Light5/light5 (2).jpg as [radius, y], from the neck to the rim.
const NECK = [[20, -545], [22, -570], [27, -605], [38, -640], [62, -678], [84, -702]];
const BODY = [[84, -702], [101, -722], [126, -760], [142, -800], [151, -850], [153, -895], [149, -925], [141, -945]];

/** One hexagon made of six separate slots. The slots are transparent holes. */
function slots() {
  return canvasTexture('light5-slots', 128, 128, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-out';
    c.lineCap = 'round';
    c.lineWidth = 10;
    const line = (x0, y0, x1, y1) => {
      c.beginPath();
      c.moveTo(x0 * w, y0 * h);
      c.lineTo(x1 * w, y1 * h);
      c.stroke();
    };
    line(0.36, 0.1, 0.64, 0.1);
    line(0.36, 0.9, 0.64, 0.9);
    line(0.23, 0.19, 0.09, 0.4);
    line(0.77, 0.19, 0.91, 0.4);
    line(0.23, 0.81, 0.09, 0.6);
    line(0.77, 0.81, 0.91, 0.6);
  }, { repeat: [12, 4] });
}

export function create(options = {}) {
  const kit = new Kit();
  const black = mats.black();
  const map = slots();
  const shade = once('mat:light5-shade', () => new THREE.MeshStandardMaterial({
    name: 'light5-shade', map, color: 0x17181a, alphaTest: 0.5, roughness: 0.55, metalness: 0.2,
  }));
  const inside = litPair('light5-inside',
    { map, color: 0xa87420, alphaTest: 0.5, roughness: 0.5, metalness: 0.4, side: THREE.BackSide },
    { emissive: 0xd87400, emissiveIntensity: 0.6 });
  const insideNeck = litPair('light5-inside-neck',
    { color: 0xa87420, roughness: 0.5, metalness: 0.4, side: THREE.BackSide },
    { emissive: 0xd87400, emissiveIntensity: 0.6 });
  const bulb = litPair('light5-bulb',
    { color: 0xe9c88a, roughness: 0.1 },
    { emissive: 0xffd488, emissiveIntensity: 1.5 });

  kit.add(black, cyl(86, 86, 30, 28), { p: [0, -15, 0] });
  kit.add(black, cyl(7, 13, 24, 8), { p: [0, -40, 0], r: [Math.PI, 0, 0] });
  kit.add(black, cyl(4.5, 4.5, 360, 6), { p: [0, -210, 0] });
  kit.add(mats.palewood(), lathe([[21, -546], [21, -500], [20, -410], [16, -392], [5, -384], [0, -383]], 14));
  kit.add(black, lathe([...NECK].reverse(), 28));
  kit.addLit(insideNeck, lathe([...NECK].reverse().map(([x, y]) => [x - 1.5, y]), 20));

  // The slotted part needs the slot tiles spread evenly along the curve, so its V runs by arc length.
  const pts = [...BODY].reverse();
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const even = curve.getSpacedPoints(10).map((p) => [p.x, p.y]);
  kit.add(shade, lathe(even, 36));
  kit.addLit(inside, lathe(even.map(([x, y]) => [x - 1.5, y]), 36));
  kit.add(black, new THREE.TorusGeometry(141, 2, 4, 36), { p: [0, -945, 0], r: [Math.PI / 2, 0, 0] });

  kit.add(black, cyl(20, 20, 70, 10), { p: [0, -735, 0] });
  kit.addLit(bulb, ball(44, 14, 10), { p: [0, -815, 0] });

  return finish(meta, kit.build(), options, {
    light: { colour: 0xffc36a, intensity: 2, p: [0, -930, 0] },
  });
}
