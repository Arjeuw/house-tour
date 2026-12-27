// Light6: cluster of three pendants. Tapered black shades with a cut-out forest and deer scene, gold inside.
// The clear plastic in the photos is packing film, so it is left out.
import * as THREE from 'three';
import { Kit, ball, canvasTexture, cyl, finish, litPair, mats, once, seeded } from './_shared.js';

export const meta = {
  id: 'light6',
  folder: 'Light6',
  name: 'Three-shade forest and deer pendant',
  kind: 'light',
  mount: 'ceiling',
  origin: 'Centre of the round ceiling plate, on the ceiling surface. The shades hang down along -Y.',
  defaultOn: true,
  tone: 'warm',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 0.95,
  metresPerBuildUnit: 0.95 / 346,
  estimateBasis: 'Low confidence. Compared with the main door (head 2.10 m) in Entrance/Entrance.jpg, where the pendant hangs nearer the camera than the door',
  sourcePhotos: ['Light6/light6 (1).jpg', 'Light6/light6 (2).jpg'],
  placement: [
    { status: 'inferred', room: 'Entrance', surface: 'ceiling', count: 1, position: 'Over the entrance steps, in front of the main door', photo: 'Entrance/Entrance.jpg' },
  ],
};

/** Forest scene. Painted areas are metal and unpainted areas are holes. It repeats twice around each shade. */
function forest() {
  return canvasTexture('light6-forest', 512, 512, (c, w, h) => {
    const rnd = seeded(77);
    c.fillStyle = c.strokeStyle = '#fff';
    c.lineCap = 'round';
    c.lineJoin = 'round';

    const wrapLine = (x0, y0, x1, y1, width) => {
      c.lineWidth = width;
      for (const o of [-w, 0, w]) {
        c.beginPath();
        c.moveTo(x0 + o, y0);
        c.lineTo(x1 + o, y1);
        c.stroke();
      }
    };
    const branch = (x, y, angle, len, width, depth) => {
      if (depth === 0 || y < 6) return;
      const x1 = x + Math.cos(angle) * len;
      const y1 = y + Math.sin(angle) * len;
      wrapLine(x, y, x1, y1, Math.max(4, width));
      const forks = depth > 3 ? 3 : 2;
      for (let i = 0; i < forks; i++) {
        const spread = (i - (forks - 1) / 2) * 0.72 + (rnd() - 0.5) * 0.4;
        branch(x1, y1, angle + spread, len * (0.74 + rnd() * 0.14), width * 0.6, depth - 1);
      }
    };
    const tree = (x, width) => {
      c.beginPath();
      c.moveTo(x - width * 0.95, h);
      c.quadraticCurveTo(x - width * 0.45, h * 0.8, x - width * 0.5, h * 0.42);
      c.lineTo(x + width * 0.5, h * 0.42);
      c.quadraticCurveTo(x + width * 0.45, h * 0.8, x + width * 0.95, h);
      c.fill();
      // A few bare lower branches under the leafy part.
      for (const a of [-2.8, -2.35, -0.8, -0.34]) branch(x, h * (0.56 - rnd() * 0.08), a, 58, width * 0.3, 4);
    };

    // Leafy top: solid metal with long narrow holes that fan out from the nearest trunk.
    const trunks = [118, 395];
    c.fillRect(0, 0, w, h * 0.44);
    c.globalCompositeOperation = 'destination-out';
    const step = 23;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 22; col++) {
        const x = (col + (row % 2) / 2 + 0.5) * (w / 22) + (rnd() - 0.5) * 7;
        const y = h * 0.075 + row * step + (rnd() - 0.5) * 6;
        let dx = 1e9;
        for (const t of trunks) for (const o of [-w, 0, w]) if (Math.abs(x - t - o) < Math.abs(dx)) dx = x - t - o;
        const angle = Math.atan2(y - h * 0.52, dx) + (rnd() - 0.5) * 0.5;
        const long = 11 + rnd() * 6;
        const wide = 5.8 + rnd() * 3.2;
        for (const o of [-w, 0, w]) {
          c.save();
          c.translate(x + o, y);
          c.rotate(angle);
          c.beginPath();
          c.moveTo(-long, 0);
          c.lineTo(-long * 0.2, -wide);
          c.lineTo(long * 0.8, -wide * 0.7);
          c.lineTo(long, wide * 0.3);
          c.lineTo(0, wide);
          c.closePath();
          c.fill();
          c.restore();
        }
      }
    }
    c.globalCompositeOperation = 'source-over';
    tree(118, 50);
    tree(395, 26);

    // Rims and ground.
    c.fillRect(0, 0, w, h * 0.045);
    c.fillRect(0, h * 0.91, w, h * 0.09);
    for (let x = 0; x < w; x += 9) {
      const tall = 14 + rnd() * 34;
      c.beginPath();
      c.moveTo(x - 7, h * 0.92);
      c.lineTo(x + (rnd() - 0.5) * 12, h * 0.91 - tall);
      c.lineTo(x + 7, h * 0.92);
      c.fill();
    }

    // Deer, drawn as a silhouette. `f` is 1 facing right and -1 facing left.
    const deer = (ox, oy, k, f, headDown) => {
      c.save();
      c.translate(ox, oy);
      c.scale(k * f, k);
      const fill = (pts) => {
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
        c.fill();
      };
      c.beginPath();
      c.ellipse(0, 0, 50, 22, -0.05, 0, Math.PI * 2);
      c.fill();
      fill([[-50, -8], [-60, 2], [-52, 8], [-40, 0]]);
      fill([[-46, 0], [-50, 38], [-42, 58], [-46, 88], [-36, 88], [-32, 56], [-22, 16]]);
      fill([[-32, 8], [-30, 36], [-20, 56], [-20, 88], [-11, 88], [-10, 54], [-8, 12]]);
      fill([[24, 8], [22, 50], [16, 88], [25, 88], [32, 50], [38, 10]]);
      fill([[34, 4], [40, 46], [46, 88], [55, 88], [50, 44], [50, 2]]);
      if (headDown) {
        fill([[34, -18], [70, 12], [84, 34], [96, 40], [98, 32], [84, 12], [56, -16]]);
      } else {
        fill([[30, -16], [56, -46], [62, -60], [90, -50], [90, -43], [70, -42], [54, -2]]);
        c.lineWidth = 5;
        for (const run of [[[62, -58], [52, -78], [58, -100]], [[54, -80], [40, -92]], [[66, -58], [78, -76], [76, -98]], [[77, -80], [92, -90]]]) {
          c.beginPath();
          run.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.stroke();
        }
      }
      c.restore();
    };
    deer(262, 378, 1.02, -1, false);
    deer(478, 392, 0.78, 1, true);
    deer(478 - w, 392, 0.78, 1, true);
  }, { repeat: [2, 1] });
}

const H = 88;
const R_TOP = 29;
const R_BOTTOM = 33.5;
// Cord lengths read from the entrance photo, spaced evenly around the ceiling plate.
const SHADES = [
  { angle: 0.5, drop: 152, turn: 0.4 },
  { angle: 0.5 + (Math.PI * 2) / 3, drop: 212, turn: 2.2 },
  { angle: 0.5 + (Math.PI * 4) / 3, drop: 256, turn: 4.4 },
];

export function create(options = {}) {
  const kit = new Kit();
  const black = mats.black();
  const map = forest();
  const outer = once('mat:light6-outer', () => new THREE.MeshStandardMaterial({
    name: 'light6-outer', map, color: 0x151515, alphaTest: 0.45, roughness: 0.6, metalness: 0.2,
  }));
  const inner = litPair('light6-inner',
    { map, color: 0xb07c26, alphaTest: 0.45, roughness: 0.5, metalness: 0.35, side: THREE.BackSide },
    { emissive: 0xe08410, emissiveIntensity: 0.65 });
  const bulb = litPair('light6-bulb',
    { color: 0xf1e6cf, roughness: 0.4 },
    { emissive: 0xffedc0, emissiveIntensity: 2.2 });

  kit.add(black, cyl(50, 50, 7, 32), { p: [0, -3.5, 0] });
  for (const { angle, drop, turn } of SHADES) {
    const x = Math.cos(angle) * 36;
    const z = Math.sin(angle) * 36;
    kit.add(black, cyl(1.2, 1.2, drop - 7, 6), { p: [x, -(drop + 7) / 2, z] });
    kit.add(outer, cyl(R_TOP, R_BOTTOM, H, 28, true), { p: [x, -drop - H / 2, z], r: [0, turn, 0] });
    kit.addLit(inner, cyl(R_TOP - 0.4, R_BOTTOM - 0.4, H, 28, true), { p: [x, -drop - H / 2, z], r: [0, turn, 0] });
    kit.add(black, cyl(R_TOP, R_TOP, 1.6, 28), { p: [x, -drop, z] });
    kit.add(black, cyl(6, 6, 18, 10), { p: [x, -drop - 9, z] });
    kit.addLit(bulb, ball(11, 12, 8), { p: [x, -drop - 40, z], s: [1, 1.25, 1] });
  }

  return finish(meta, kit.build(), options, {
    light: { colour: 0xffc574, intensity: 2.4, p: [0, -300, 0] },
  });
}
