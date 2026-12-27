// Object1: small wall shelf. Burnt-wood half-round top on scrolled black iron, with a ringed wooden disc.
import * as THREE from 'three';
import { Kit, ball, box, canvasTexture, cyl, finish, mats, once, rod, slab, turnGrain } from './_shared.js';

export const meta = {
  id: 'object1',
  folder: 'Object1',
  name: 'Wood and iron scroll wall shelf',
  kind: 'object',
  mount: 'wall',
  origin: 'Back edge of the shelf top, centred, on the wall surface. The bracket hangs down along -Y.',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.27,
  metresPerBuildUnit: 0.27 / 772,
  estimateBasis: 'Height compared with the tube light (about 1.15 m) on the same wall in Hall1/hall1 (8).jpg',
  sourcePhotos: ['Object1/object1 (1).jpg', 'Object1/object1 (2).jpg', 'Object1/object1 (3).jpg'],
  placement: [
    { status: 'inferred', room: 'Hall1', surface: 'wall', count: 2, position: 'One on the outer side of each wood-framed wall niche', photo: 'Hall1/hall1 (1).jpg' },
  ],
};

// Points read from object1 (1).jpg (front) and object1 (2).jpg (side).
const front = (z, sign = 1) => ([x, y]) => [sign * (x - 413), 268 - y, z];
const side = ([x, y]) => [0, (150 - y) * 0.813, (x - 165) * 0.813];

const SCROLL = [[205, 440], [168, 446], [138, 420], [146, 392], [190, 378], [250, 408], [300, 470], [345, 545], [388, 612], [403, 665], [396, 720], [362, 750], [332, 735], [328, 702], [354, 682]];
const HEART = [[350, 422], [364, 393], [386, 385], [400, 405], [384, 440], [332, 498]];
const TAIL = [[340, 880], [346, 926], [382, 966], [405, 1006], [396, 1032], [372, 1030], [359, 998]];
const ARM_TOP = [[490, 320], [545, 320], [570, 285], [552, 250], [505, 240], [440, 272], [390, 340], [340, 440], [296, 535], [270, 620], [276, 700], [310, 745], [350, 746], [370, 712], [336, 662]];
const ARM_LOW = [[308, 532], [368, 432], [440, 360], [510, 332], [560, 345], [577, 380], [548, 408], [488, 406]];
const CLIP = [[182, 600], [238, 598], [255, 640], [250, 690], [182, 697]];

function rings() {
  return canvasTexture('object1-rings', 128, 128, (c, w, h) => {
    c.fillStyle = '#5a3a22';
    c.fillRect(0, 0, w, h);
    const circle = (r, fill) => {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(w / 2, h / 2, r * w * 0.5, 0, Math.PI * 2);
      c.fill();
    };
    circle(1, '#4a2f1c');
    circle(0.8, '#c09058');
    circle(0.76, '#5f3d25');
    circle(0.6, '#c09058');
    circle(0.56, '#573722');
    circle(0.36, '#c79a62');
    circle(0.24, '#5b3a22');
  });
}

export function create(options = {}) {
  const kit = new Kit();
  const iron = mats.iron();
  const wood = mats.burntWood();
  const disc = once('mat:object1-disc', () => new THREE.MeshStandardMaterial({ name: 'object1-disc', map: rings(), roughness: 0.6 }));

  // Half-round top with short straight sides.
  const top = new THREE.Shape();
  top.moveTo(-315, 0);
  top.lineTo(315, 0);
  top.lineTo(315, 90);
  top.bezierCurveTo(300, 270, 150, 375, 0, 375);
  top.bezierCurveTo(-150, 375, -300, 270, -315, 90);
  top.lineTo(-315, 0);
  const wooden = slab(top, 46, 18);
  const uv = wooden.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 630, uv.getY(i) / 900);
  kit.add(wood, turnGrain(wooden), { r: [Math.PI / 2, 0, 0] });

  const r = 8.5;
  // Iron hoop under the top.
  kit.add(iron, rod([[-298, -58, 14], [0, -58, 12], [298, -58, 14]], r, 4));
  kit.add(iron, rod([[-298, -58, 14], [-285, -58, 130], [-160, -58, 270], [0, -58, 320], [160, -58, 270], [285, -58, 130], [298, -58, 14]], r, 20));
  // Straight bar on the wall, with its two hangers and round bolts.
  kit.add(iron, box(484, 15, 15), { p: [-7, -104, 14] });
  for (const x of [-170, 159]) {
    kit.add(iron, box(17, 44, 20), { p: [x, -88, 16] });
  }
  for (const x of [-133, 120]) {
    kit.add(iron, cyl(22, 22, 12, 12), { p: [x, -133, 8], r: [Math.PI / 2, 0, 0] });
    kit.add(iron, ball(12, 8, 6), { p: [x, -133, 14] });
  }

  for (const sign of [1, -1]) {
    kit.add(iron, rod(SCROLL.map(front(12, sign)), r, 54));
    kit.add(iron, rod(HEART.map(front(12, sign)), r, 16));
    kit.add(iron, rod(TAIL.map(front(12, sign)), r, 26));
  }
  kit.add(iron, rod(ARM_TOP.map(side), r, 56));
  kit.add(iron, rod(ARM_LOW.map(side), r, 30));
  kit.add(iron, rod(CLIP.map(side), r, 12));
  kit.add(iron, rod([[0, -58, 264], [0, -76, 264]], r, 1));

  // Ringed disc: iron cup behind, wooden face in front.
  kit.add(iron, cyl(90, 90, 26, 28), { p: [0, -562, 14], r: [Math.PI / 2, 0, 0] });
  kit.add(wood, cyl(82, 86, 32, 28, true), { p: [0, -562, 43], r: [Math.PI / 2, 0, 0] });
  kit.add(disc, new THREE.CircleGeometry(82, 28), { p: [0, -562, 59] });

  return finish(meta, kit.build(), options);
}
