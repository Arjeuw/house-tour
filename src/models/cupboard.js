// Cupboard: four-door walnut wardrobe with a small dressing niche and drawer on its left side.
import * as THREE from 'three';
import { Kit, box, cyl, finish, mats, rod, turnGrain } from './_shared.js';

export const meta = {
  id: 'cupboard',
  folder: 'Cupboard',
  name: 'Four-door walnut wardrobe with dressing niche',
  kind: 'furniture',
  mount: 'floor',
  origin: 'Floor level, at the back (wall side) and centred on the four doors. The niche extends to the left (-X).',
  label: null,
  realSizeMetres: null,
  estimatedSizeMetres: 2.13,
  metresPerBuildUnit: 2.13 / 0.992,
  estimateBasis: 'Height worked out in Room2/room2 (4).jpg from the 1.40 m tall window on the same wall, allowing for the doors standing nearer the camera. The depth is not visible, so a normal 0.58 m is assumed.',
  sourcePhotos: ['Cupboard/cupboard (1).jpg', 'Cupboard/cupboard (2).jpg'],
  options: {
    nicheWidth: 'Niche width as a fraction of the height. Default 0.11, as in Room1. Room2 and Room3 look like 0.22.',
    sideMirror: 'Default false. Adds the mirror and ledge that Room1 has on the side wall at the left of the niche.',
    open: 'Door opening from 0 (closed, default) to 1.',
  },
  placement: [
    { status: 'inferred', room: 'Room1', surface: 'floor', count: 1, position: 'Beside the bathroom door. Both folder photos match this room.', photo: 'Room1/room1 (7).jpg' },
    { status: 'inferred', room: 'Room2', surface: 'floor', count: 1, position: 'To the left of the two-sash window', photo: 'Room2/room2 (4).jpg' },
    { status: 'inferred', room: 'Room3', surface: 'floor', count: 1, position: 'To the left of the white door', photo: 'Room3/room3 (4).jpg' },
  ],
};

export function create(options = {}) {
  const walnut = mats.walnut();
  const board = mats.greyBoard();
  const steel = mats.steel();
  const niche = options.nicheWidth ?? 0.11;

  const W = 0.76;
  const D = 0.27;
  const T = 0.009;
  const plinth = 0.022;
  const topY = 0.978;
  const bodyH = topY - plinth;
  const midY = plinth + bodyH / 2;

  const model = new THREE.Group();
  const body = new Kit();

  // Carcass, back boards and plinth.
  for (const x of [-W / 2 + T / 2, 0, W / 2 - T / 2]) body.add(mats.innerBoard(), box(T, bodyH, D - 0.012), { p: [x, midY, (D - 0.012) / 2] });
  body.add(mats.innerBoard(), box(W, bodyH, 0.004), { p: [0, midY, 0.003] });
  body.add(board, box(W - 0.02, plinth, D - 0.04), { p: [0, plinth / 2, (D - 0.04) / 2] });
  body.add(board, box(W - 0.003, T, D - 0.012), { p: [0, topY - T / 2, (D - 0.012) / 2] });
  body.add(walnut, turnGrain(box(W + niche + 0.012, 0.014, D + 0.02)), { p: [-niche / 2, topY + 0.007, (D + 0.02) / 2] });

  // Shelves. Fractions are measured from the top, from the two photos.
  const half = W / 2 - T * 1.5;
  const shelf = (centre, t) => body.add(board, box(half, T, D - 0.03), { p: [centre, topY - t * bodyH, (D - 0.03) / 2] });
  for (const t of [0.63, 0.825, 0.995]) shelf(-W / 4, t);
  for (const t of [0.3, 0.575, 0.795, 0.995]) shelf(W / 4, t);
  body.add(steel, cyl(0.007, 0.007, half, 8), { p: [-W / 4, topY - 0.06, D * 0.5], r: [0, 0, Math.PI / 2] });

  // Dressing niche: open shelf space with one locked drawer. The space below it is open.
  const nx = -W / 2 - niche / 2;
  const drawerTop = 0.505;
  body.add(steel, cyl(0.005, 0.005, niche, 8), { p: [nx, topY - 0.055, D * 0.5], r: [0, 0, Math.PI / 2] });
  body.add(board, box(niche, T, D), { p: [nx, drawerTop, D / 2] });
  body.add(board, box(niche, T, D), { p: [nx, drawerTop - 0.095, D / 2] });
  body.add(board, box(T, 0.095, D), { p: [-W / 2 - niche + T / 2, drawerTop - 0.047, D / 2] });
  body.add(walnut, turnGrain(box(niche - T, 0.08, 0.01)), { p: [nx + T / 2, drawerTop - 0.0475, D - 0.004] });
  body.add(steel, cyl(0.007, 0.007, 0.008, 10), { p: [nx, drawerTop - 0.035, D + 0.004], r: [Math.PI / 2, 0, 0] });
  body.add(steel, box(0.004, 0.022, 0.003), { p: [nx, drawerTop - 0.052, D + 0.007] });

  if (options.sideMirror) {
    const x = -W / 2 - niche;
    body.add(mats.mirror(), box(0.004, 0.52, 0.2), { p: [x + 0.002, 0.7, D + 0.12] });
    body.add(walnut, box(0.02, 0.03, 0.24), { p: [x + 0.01, 0.42, D + 0.12] });
  }
  model.add(body.build());

  // Four doors in two pairs, hinged on the outer edge of each pair.
  const gap = 0.0012;
  const doorW = W / 4 - gap;
  const doors = [];
  for (let i = 0; i < 4; i++) {
    const hingeLeft = i % 2 === 0;
    const dir = hingeLeft ? 1 : -1;
    const door = new Kit();
    const front = box(doorW, bodyH - 0.004, T);
    const uv = front.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + i * 1.37) / 1.6);
    door.add(walnut, front, { p: [(dir * doorW) / 2, 0, T / 2] });
    door.add(board, box(doorW - 0.004, bodyH - 0.01, 0.001), { p: [(dir * doorW) / 2, 0, -0.0006] });
    const hx = dir * (doorW - 0.026);
    door.add(steel, rod([[hx, 0.06, T], [hx, 0.058, T + 0.013], [hx, 0, T + 0.015], [hx, -0.045, T + 0.013], [hx, -0.047, T]], 0.0042, 14, 6));
    for (const y of [0.42, 0.17, -0.12, -0.4]) door.add(steel, box(0.024, 0.02, 0.012), { p: [dir * 0.016, y, -0.007] });
    const leaf = door.build();
    leaf.position.set(-W / 2 + (hingeLeft ? i : i + 1) * (W / 4), midY, D - 0.011);
    doors.push({ leaf, dir });
    model.add(leaf);
  }

  /** Opens all doors together. 0 is closed and 1 is about 95 degrees. */
  const setOpen = (amount = 0) => {
    for (const { leaf, dir } of doors) leaf.rotation.y = -dir * amount * 1.66;
  };

  const result = finish(meta, model, options, { api: { setOpen } });
  setOpen(options.open);
  return result;
}
